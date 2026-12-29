import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Loader2 } from "lucide-react";
import { ChatComposer } from "./components/ChatComposer";
import { ChatMessage as ChatMessageView } from "./components/ChatMessage";
import { ChatSidebar } from "./components/ChatSidebar";
import { DeleteConversationDialog } from "./components/DeleteConversationDialog";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { SampleQuestionsPanel } from "./components/SampleQuestionsPanel";
import { SuggestedQuestions } from "./components/SuggestedQuestions";
import {
  deleteConversation,
  getChatHistory,
  getConversations,
  sendMessage,
} from "./services/chatApi";
import type { ChatMessage, Conversation } from "./types/chat";

type LocalStoredSession = {
  chat_id: string;
  title: string;
  updated_at: string;
  messages: ChatMessage[];
};

const LOCAL_STORAGE_KEY = "sps-rag-local-conversations-v2";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function makeTitle(question: string): string {
  const cleaned = question.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 48) return cleaned;
  return `${cleaned.slice(0, 45).trim()}...`;
}

function loadLocalSessions(): LocalStoredSession[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalStoredSession =>
        typeof item === "object" &&
        item !== null &&
        typeof item.chat_id === "string" &&
        typeof item.title === "string" &&
        typeof item.updated_at === "string" &&
        Array.isArray(item.messages),
    );
  } catch {
    return [];
  }
}

export function App() {
  // Replace with real Cognito session token once authentication is configured.
  // Never hardcode an access token here.
  const [accessToken] = useState<string | null>(null);
  const isCloudMode = Boolean(accessToken);

  const [chatId, setChatId] = useState<string>(() => createId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadLocalSessions().map(({ chat_id, title, updated_at }) => ({
      chat_id,
      title,
      updated_at,
    })),
  );
  const [localSessions, setLocalSessions] = useState<LocalStoredSession[]>(() =>
    loadLocalSessions(),
  );

  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [isLoadingMoreChats, setIsLoadingMoreChats] = useState(false);
  const [isLoadingMoreHistory, setIsLoadingMoreHistory] = useState(false);
  const [chatsNextToken, setChatsNextToken] = useState<string | null>(null);
  const [historyNextToken, setHistoryNextToken] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [failedQuestion, setFailedQuestion] = useState<string | null>(null);

  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  );
  const [isReferenceOpen, setIsReferenceOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeChatIdRef = useRef<string>(chatId);
  const sendAbortRef = useRef<AbortController | null>(null);
  const historyAbortRef = useRef<AbortController | null>(null);
  const chatsAbortRef = useRef<AbortController | null>(null);
  const isNearBottomRef = useRef(true);

  useEffect(() => {
    activeChatIdRef.current = chatId;
  }, [chatId]);

  useEffect(() => {
    if (isCloudMode) return;
    try {
      window.localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(localSessions),
      );
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [localSessions, isCloudMode]);

  const refreshCloudConversations = useCallback(
    async (token: string) => {
      chatsAbortRef.current?.abort();
      const controller = new AbortController();
      chatsAbortRef.current = controller;
      setIsLoadingChats(true);
      try {
        const result = await getConversations(token, controller.signal);
        if (controller.signal.aborted) return;
        setConversations(result.chats);
        setChatsNextToken(result.next_token ?? null);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load conversation list.",
        );
      } finally {
        if (chatsAbortRef.current === controller) {
          chatsAbortRef.current = null;
          setIsLoadingChats(false);
        }
      }
    },
    [],
  );

  // Load cloud conversations when authenticated; clear user state on sign-out
  useEffect(() => {
    if (!accessToken) {
      return;
    }
    void refreshCloudConversations(accessToken);
    return () => {
      chatsAbortRef.current?.abort();
    };
  }, [accessToken, refreshCloudConversations]);

  useEffect(() => {
    return () => {
      sendAbortRef.current?.abort();
      historyAbortRef.current?.abort();
      chatsAbortRef.current?.abort();
    };
  }, []);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    isNearBottomRef.current = distanceFromBottom < 140;
  }, []);

  const scrollToBottomIfAppropriate = useCallback((force = false) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    if (force || isNearBottomRef.current) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0 || isSending) {
      scrollToBottomIfAppropriate(false);
    }
  }, [messages.length, isSending, scrollToBottomIfAppropriate]);

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleNewChat = () => {
    sendAbortRef.current?.abort();
    sendAbortRef.current = null;
    historyAbortRef.current?.abort();
    historyAbortRef.current = null;

    const freshId = createId();
    activeChatIdRef.current = freshId;
    setChatId(freshId);
    setMessages([]);
    setQuestion("");
    setError(null);
    setFailedQuestion(null);
    setIsSending(false);
    setIsLoadingHistory(false);
    setHistoryNextToken(null);
    isNearBottomRef.current = true;
    closeSidebarOnMobile();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSelectChat = async (selectedChatId: string) => {
    sendAbortRef.current?.abort();
    sendAbortRef.current = null;
    historyAbortRef.current?.abort();
    historyAbortRef.current = null;

    activeChatIdRef.current = selectedChatId;
    setChatId(selectedChatId);
    setQuestion("");
    setError(null);
    setFailedQuestion(null);
    setIsSending(false);
    setHistoryNextToken(null);
    closeSidebarOnMobile();

    if (!isCloudMode || !accessToken) {
      const local = localSessions.find((s) => s.chat_id === selectedChatId);
      setMessages(local ? local.messages : []);
      setIsLoadingHistory(false);
      isNearBottomRef.current = true;
      requestAnimationFrame(() => scrollToBottomIfAppropriate(true));
      return;
    }

    const controller = new AbortController();
    historyAbortRef.current = controller;
    setIsLoadingHistory(true);
    setMessages([]);

    try {
      const history = await getChatHistory(
        selectedChatId,
        accessToken,
        controller.signal,
      );
      if (
        controller.signal.aborted ||
        activeChatIdRef.current !== selectedChatId
      ) {
        return;
      }
      setMessages(history.messages);
      setHistoryNextToken(history.next_token ?? null);
      isNearBottomRef.current = true;
      requestAnimationFrame(() => scrollToBottomIfAppropriate(true));
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (activeChatIdRef.current !== selectedChatId) return;
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load conversation history.",
      );
    } finally {
      if (historyAbortRef.current === controller) {
        historyAbortRef.current = null;
        setIsLoadingHistory(false);
      }
    }
  };

  const handleLoadMoreChats = async () => {
    if (!accessToken || !chatsNextToken || isLoadingMoreChats) return;
    setIsLoadingMoreChats(true);
    try {
      const result = await getConversations(
        accessToken,
        undefined,
        chatsNextToken,
      );
      setConversations((prev) => {
        const seen = new Set(prev.map((c) => c.chat_id));
        const next = [...prev];
        for (const item of result.chats) {
          if (!seen.has(item.chat_id)) {
            next.push(item);
          }
        }
        return next;
      });
      setChatsNextToken(result.next_token ?? null);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load more conversations.",
      );
    } finally {
      setIsLoadingMoreChats(false);
    }
  };

  const handleLoadMoreHistory = async () => {
    if (!accessToken || !historyNextToken || isLoadingMoreHistory) return;
    const targetChatId = chatId;
    setIsLoadingMoreHistory(true);
    try {
      const result = await getChatHistory(
        targetChatId,
        accessToken,
        undefined,
        historyNextToken,
      );
      if (activeChatIdRef.current !== targetChatId) return;
      setMessages((prev) => [...result.messages, ...prev]);
      setHistoryNextToken(result.next_token ?? null);
    } catch (err: unknown) {
      if (activeChatIdRef.current !== targetChatId) return;
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load earlier messages.",
      );
    } finally {
      setIsLoadingMoreHistory(false);
    }
  };

  const handleSelectSuggestion = (text: string) => {
    setQuestion(text);
    setError(null);
    setFailedQuestion(null);
    if (window.innerWidth < 1024) {
      setIsReferenceOpen(false);
    }
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(text.length, text.length);
      }
    });
  };

  const submitQuestion = async (rawText: string, isRetry = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    sendAbortRef.current?.abort();
    const controller = new AbortController();
    sendAbortRef.current = controller;

    const originatingChatId = activeChatIdRef.current;
    const tempUserMsgId = `user-${createId()}`;

    setError(null);
    setFailedQuestion(null);
    setIsSending(true);
    if (!isRetry) {
      setQuestion("");
    }
    isNearBottomRef.current = true;

    // Add user message once (avoid duplicating when retrying a failed send)
    if (!isRetry) {
      const userMessage: ChatMessage = {
        id: tempUserMsgId,
        role: "user",
        content: trimmed,
      };
      setMessages((prev) => [...prev, userMessage]);
    }

    requestAnimationFrame(() => scrollToBottomIfAppropriate(true));

    try {
      const result = await sendMessage(
        originatingChatId,
        trimmed,
        accessToken,
        controller.signal,
      );

      if (controller.signal.aborted) return;

      const assistantMessage: ChatMessage = {
        id: `${result.message_id}-assistant`,
        role: "assistant",
        content: result.answer,
        sources: result.sources,
      };

      const timestamp = result.created_at || new Date().toISOString();

      // Only append to UI if the user is still viewing this conversation
      if (activeChatIdRef.current === originatingChatId) {
        setMessages((prev) => [...prev, assistantMessage]);
      }

      if (isCloudMode && accessToken) {
        void refreshCloudConversations(accessToken);
      } else {
        setLocalSessions((prev) => {
          const existing = prev.find((s) => s.chat_id === originatingChatId);
          const userMsg: ChatMessage = {
            id: `${result.message_id}-user`,
            role: "user",
            content: trimmed,
          };
          let updated: LocalStoredSession[];
          if (existing) {
            updated = prev.map((s) =>
              s.chat_id === originatingChatId
                ? {
                    ...s,
                    updated_at: timestamp,
                    messages: [...s.messages, userMsg, assistantMessage],
                  }
                : s,
            );
          } else {
            updated = [
              {
                chat_id: originatingChatId,
                title: makeTitle(trimmed),
                updated_at: timestamp,
                messages: [userMsg, assistantMessage],
              },
              ...prev,
            ];
          }
          setConversations(
            updated.map(({ chat_id, title, updated_at }) => ({
              chat_id,
              title,
              updated_at,
            })),
          );
          return updated;
        });
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      if (activeChatIdRef.current === originatingChatId) {
        setFailedQuestion(trimmed);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve an answer. Please try again.",
        );
      }
    } finally {
      if (sendAbortRef.current === controller) {
        sendAbortRef.current = null;
        setIsSending(false);
      }
    }
  };

  const handleSend = () => {
    void submitQuestion(question, false);
  };

  const handleRetry = () => {
    if (failedQuestion) {
      void submitQuestion(failedQuestion, true);
    }
  };

  const handleDeleteRequest = (conversation: Conversation) => {
    setDeleteError(null);
    setPendingDelete(conversation);
  };

  const handleCancelDelete = () => {
    if (isDeleting) return;
    setPendingDelete(null);
    setDeleteError(null);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || isDeleting) return;
    const targetId = pendingDelete.chat_id;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      if (isCloudMode && accessToken) {
        await deleteConversation(targetId, accessToken);
      }

      if (!isCloudMode) {
        setLocalSessions((prev) => prev.filter((s) => s.chat_id !== targetId));
      }

      setConversations((prev) => prev.filter((c) => c.chat_id !== targetId));

      if (activeChatIdRef.current === targetId) {
        sendAbortRef.current?.abort();
        sendAbortRef.current = null;
        historyAbortRef.current?.abort();
        historyAbortRef.current = null;

        const freshId = createId();
        activeChatIdRef.current = freshId;
        setChatId(freshId);
        setMessages([]);
        setQuestion("");
        setError(null);
        setFailedQuestion(null);
        setIsSending(false);
        setHistoryNextToken(null);
      }

      setPendingDelete(null);
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "The conversation could not be deleted.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FFFFFF] text-[#0F172A]">
      <ChatSidebar
        conversations={conversations}
        activeChatId={
          conversations.some((c) => c.chat_id === chatId) ? chatId : null
        }
        isOpen={isSidebarOpen}
        isLoadingChats={isLoadingChats}
        isCloudMode={isCloudMode}
        hasMore={Boolean(chatsNextToken)}
        isLoadingMore={isLoadingMoreChats}
        onClose={() => setIsSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteRequest={handleDeleteRequest}
        onLoadMore={handleLoadMoreChats}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-[#FFFFFF]">
        <Header
          isSidebarOpen={isSidebarOpen}
          isReferenceOpen={isReferenceOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenReference={() => setIsReferenceOpen(true)}
          onNewChat={handleNewChat}
          hasMessages={messages.length > 0 || isSending}
        />

        <main
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="chat-scroll flex flex-1 flex-col overflow-y-auto"
          aria-label="Conversation"
        >
          {isLoadingHistory ? (
            <div
              className="flex flex-1 items-center justify-center gap-2.5 text-[14px] text-[#64748B]"
              aria-live="polite"
            >
              <Loader2
                className="h-4.5 w-4.5 animate-spin text-[#0F766E]"
                aria-hidden="true"
              />
              <span>Loading conversation history...</span>
            </div>
          ) : messages.length === 0 && !isSending ? (
            <SuggestedQuestions onSelect={handleSelectSuggestion} />
          ) : (
            <div className="mx-auto w-full max-w-[780px] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
              {historyNextToken && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    disabled={isLoadingMoreHistory}
                    onClick={handleLoadMoreHistory}
                    className="inline-flex items-center gap-2 rounded-[9px] border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 text-[12.5px] font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:opacity-60"
                  >
                    {isLoadingMoreHistory && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin text-[#0F766E]"
                        aria-hidden="true"
                      />
                    )}
                    <span>Load earlier messages</span>
                  </button>
                </div>
              )}

              {messages.map((message) => (
                <ChatMessageView key={message.id} message={message} />
              ))}

              {isSending && (
                <div className="flex items-start gap-3.5" aria-live="polite">
                  <div
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0F766E]/20 bg-[#F0FDFA] text-[#0F766E]"
                    aria-hidden="true"
                  >
                    <BookOpen className="h-4 w-4" strokeWidth={1.9} />
                  </div>
                  <div className="inline-flex items-center gap-2 py-1.5 text-[14px] text-[#64748B]">
                    <Loader2
                      className="h-4 w-4 animate-spin text-[#0F766E]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>Searching SOP documents...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        <div className="shrink-0">
          <ChatComposer
            value={question}
            onChange={(value) => {
              setQuestion(value);
              if (error && !failedQuestion) setError(null);
            }}
            onSubmit={handleSend}
            onRetry={failedQuestion ? handleRetry : undefined}
            isLoading={isSending}
            error={error}
            inputRef={inputRef}
          />
          <Footer />
        </div>
      </div>

      <SampleQuestionsPanel
        isOpen={isReferenceOpen}
        onClose={() => setIsReferenceOpen(false)}
        onSelect={handleSelectSuggestion}
      />

      <DeleteConversationDialog
        conversation={pendingDelete}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default App;
