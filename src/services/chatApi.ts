import type { ChatResponse } from "../types/chat";

export async function sendQuestion(
  question: string,
  signal?: AbortSignal,
  accessToken?: string,
): Promise<ChatResponse> {
  const apiUrl = import.meta.env.VITE_API_URL?.trim();

  if (!apiUrl) {
    throw new Error(
      "Chat API URL is not configured. Set VITE_API_URL in .env.local and restart the dev server.",
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;

  try {
    response = await fetch(apiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ question: question.trim() }),
      signal,
    });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new Error(
      "Unable to reach the chat API. Please check your connection and try again.",
    );
  }

  if (!response.ok) {
    let message = "Unable to retrieve an answer. Please try again.";
    try {
      const errorData: unknown = await response.json();
      if (
        typeof errorData === "object" &&
        errorData !== null &&
        "error" in errorData &&
        typeof errorData.error === "string" &&
        errorData.error.trim().length > 0
      ) {
        message = errorData.error.trim();
      }
    } catch {
      // Ignore non-JSON error bodies and keep the default message.
    }
    throw new Error(message);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response from the chat API.");
  }

  if (
    typeof data !== "object" ||
    data === null ||
    !("answer" in data) ||
    typeof data.answer !== "string" ||
    !("sources" in data) ||
    !Array.isArray(data.sources) ||
    !data.sources.every((source: unknown) => typeof source === "string")
  ) {
    throw new Error("Invalid response from the chat API.");
  }

  return {
    answer: data.answer,
    sources: data.sources,
  };
}
