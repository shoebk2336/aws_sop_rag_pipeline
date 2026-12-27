import type {
  ChatHistory,
  ChatMessage,
  ChatResponse,
  Conversation,
  ConversationList,
} from "../types/chat";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  "",
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    (value.role === "user" || value.role === "assistant") &&
    typeof value.content === "string" &&
    (value.sources === undefined || isStringArray(value.sources))
  );
}

function isConversation(value: unknown): value is Conversation {
  if (!isRecord(value)) return false;
  return (
    typeof value.chat_id === "string" &&
    typeof value.title === "string" &&
    typeof value.updated_at === "string"
  );
}

async function request<T>(
  path: string,
  accessToken: string | null,
  options: RequestInit = {},
  requireAuth = true,
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      "Chat API is not configured. Set VITE_API_BASE_URL in .env.local and restart the dev server.",
    );
  }

  if (requireAuth && !accessToken) {
    throw new Error("Please sign in to access cloud chat history.");
  }

  const headers = new Headers(options.headers);
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(
      "Unable to reach the chat API. Please check your connection and try again.",
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error("Your session is invalid or access is denied.");
  }

  if (!response.ok) {
    let message = `Chat request failed (${response.status}).`;
    try {
      const errorData: unknown = await response.json();
      if (
        isRecord(errorData) &&
        typeof errorData.error === "string" &&
        errorData.error.trim().length > 0
      ) {
        message = errorData.error.trim();
      }
    } catch {
      // Keep default status error message
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new Error("Invalid JSON response from the chat API.");
  }
}

export async function sendMessage(
  chatId: string,
  question: string,
  accessToken: string | null,
  signal?: AbortSignal,
): Promise<ChatResponse> {
  const text = question.trim();
  if (!text) {
    throw new Error("Enter a question.");
  }

  const data = await request<unknown>(
    "/chat",
    accessToken,
    {
      method: "POST",
      body: JSON.stringify({
        chat_id: chatId,
        question: text,
      }),
      signal,
    },
    // Allow unauthenticated POST /chat when Cognito isn't configured yet
    false,
  );

  if (
    !isRecord(data) ||
    typeof data.answer !== "string" ||
    !isStringArray(data.sources)
  ) {
    throw new Error("Invalid response from the chat API.");
  }

  return {
    chat_id: typeof data.chat_id === "string" ? data.chat_id : chatId,
    message_id:
      typeof data.message_id === "string"
        ? data.message_id
        : typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}`,
    answer: data.answer,
    sources: data.sources,
    created_at:
      typeof data.created_at === "string"
        ? data.created_at
        : new Date().toISOString(),
  };
}

export async function getChatHistory(
  chatId: string,
  accessToken: string,
  signal?: AbortSignal,
  nextToken?: string,
): Promise<ChatHistory> {
  const query = nextToken
    ? `?next_token=${encodeURIComponent(nextToken)}`
    : "";

  const data = await request<unknown>(
    `/history/${encodeURIComponent(chatId)}${query}`,
    accessToken,
    { method: "GET", signal },
    true,
  );

  if (
    !isRecord(data) ||
    typeof data.chat_id !== "string" ||
    !Array.isArray(data.messages) ||
    !data.messages.every(isChatMessage) ||
    (data.next_token !== undefined &&
      data.next_token !== null &&
      typeof data.next_token !== "string")
  ) {
    throw new Error("Invalid history response from the chat API.");
  }

  return {
    chat_id: data.chat_id,
    messages: data.messages,
    next_token: data.next_token ?? null,
  };
}

export async function getConversations(
  accessToken: string,
  signal?: AbortSignal,
  nextToken?: string,
): Promise<ConversationList> {
  const query = nextToken
    ? `?next_token=${encodeURIComponent(nextToken)}`
    : "";

  const data = await request<unknown>(
    `/chats${query}`,
    accessToken,
    { method: "GET", signal },
    true,
  );

  if (
    !isRecord(data) ||
    !Array.isArray(data.chats) ||
    !data.chats.every(isConversation) ||
    (data.next_token !== undefined &&
      data.next_token !== null &&
      typeof data.next_token !== "string")
  ) {
    throw new Error("Invalid conversation list response from the chat API.");
  }

  return {
    chats: data.chats,
    next_token: data.next_token ?? null,
  };
}

export async function deleteConversation(
  chatId: string,
  accessToken: string,
): Promise<void> {
  const result = await request<unknown>(
    `/chats/${encodeURIComponent(chatId)}`,
    accessToken,
    { method: "DELETE" },
    true,
  );

  if (result !== undefined) {
    if (!isRecord(result) || result.deleted !== true) {
      throw new Error("The conversation could not be deleted.");
    }
  }
}
