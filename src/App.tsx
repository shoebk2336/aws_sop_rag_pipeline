import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Loader2 } from "lucide-react";
import { ChatComposer } from "./components/ChatComposer";
import { ChatMessage } from "./components/ChatMessage";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { SampleQuestionsPanel } from "./components/SampleQuestionsPanel";
import { Sidebar } from "./components/Sidebar";
import { SuggestedQuestions } from "./components/SuggestedQuestions";
import { sendQuestion } from "./services/chatApi";
import type {
  ChatMessage as ChatMessageType,
  ChatSession,
} from "./types/chat";

const STORAGE_KEY = "sps-rag-chat-history-v1";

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

function loadSessions(): ChatSession[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatSession =>
        typeof item === "object" &&
        item !== null &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.updatedAt === "number" &&
        Array.isArray(item.messages),
    );
  } catch {
    return [];
  }
}

export function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSessions());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  );
  const [isReferenceOpen, setIsReferenceOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true,
  );

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isNearBottomRef = useRef(true);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const messages = activeSession?.messages ?? [];

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [sessions]);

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
    if (messages.length > 0 || isLoading) {
      scrollToBottomIfAppropriate(false);
    }
  }, [messages.length, isLoading, scrollToBottomIfAppropriate]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setActiveSessionId(null);
    setDraft("");
    setError(null);
    setIsLoading(false);
    isNearBottomRef.current = true;
    closeSidebarOnMobile();
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSelectSession = (id: string) => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setActiveSessionId(id);
    setDraft("");
    setError(null);
    setIsLoading(false);
    isNearBottomRef.current = true;
    closeSidebarOnMobile();
    requestAnimationFrame(() => scrollToBottomIfAppropriate(true));
  };

  const handleDeleteSession = (id: string) => {
    if (id === activeSessionId) {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      setActiveSessionId(null);
      setIsLoading(false);
      setError(null);
    }
    setSessions((prev) => prev.filter((session) => session.id !== id));
  };

  const handleSelectSuggestion = (question: string) => {
    setDraft(question);
    setError(null);
    if (window.innerWidth < 1024) {
      setIsReferenceOpen(false);
    }
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(question.length, question.length);
      }
    });
  };

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const now = Date.now();
    const isNewSession = activeSessionId === null;
    const sessionId = activeSessionId ?? createId();

    const userMessage: ChatMessageType = {
      id: createId(),
      role: "user",
      content: trimmed,
    };

    setError(null);
    setIsLoading(true);
    setDraft("");
    setActiveSessionId(sessionId);
    isNearBottomRef.current = true;

    setSessions((prev) => {
      const existing = prev.find((s) => s.id === sessionId);
      if (existing) {
        return prev.map((s) =>
          s.id === sessionId
            ? { ...s, messages: [...s.messages, userMessage], updatedAt: now }
            : s,
        );
      }
      return [
        {
          id: sessionId,
          title: makeTitle(trimmed),
          messages: [userMessage],
          updatedAt: now,
        },
        ...prev,
      ];
    });

    requestAnimationFrame(() => scrollToBottomIfAppropriate(true));

    try {
      const result = await sendQuestion(trimmed, controller.signal);
      if (controller.signal.aborted) return;

      const assistantMessage: ChatMessageType = {
        id: createId(),
        role: "assistant",
        content: result.answer,
        sources: result.sources,
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                messages: [...s.messages, assistantMessage],
                updatedAt: Date.now(),
              }
            : s,
        ),
      );
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      // Remove unanswered user message (and drop empty session if newly created)
      setSessions((prev) => {
        if (isNewSession) {
          return prev.filter((s) => s.id !== sessionId);
        }
        return prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                messages: s.messages.filter((m) => m.id !== userMessage.id),
              }
            : s,
        );
      });

      if (isNewSession) {
        setActiveSessionId(null);
      }

      setDraft(trimmed);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve an answer. Please try again.",
      );
      requestAnimationFrame(() => inputRef.current?.focus());
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#FFFFFF] text-[#0F172A]">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-[#FFFFFF]">
        <Header
          isSidebarOpen={isSidebarOpen}
          isReferenceOpen={isReferenceOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenReference={() => setIsReferenceOpen(true)}
          onNewChat={handleNewChat}
          hasMessages={messages.length > 0 || isLoading}
        />

        <main
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="chat-scroll flex flex-1 flex-col overflow-y-auto"
          aria-label="Conversation"
        >
          {messages.length === 0 && !isLoading ? (
            <SuggestedQuestions onSelect={handleSelectSuggestion} />
          ) : (
            <div className="mx-auto w-full max-w-[780px] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}

              {isLoading && (
                <div
                  className="flex items-start gap-3.5"
                  aria-live="polite"
                >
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
            value={draft}
            onChange={(value) => {
              setDraft(value);
              if (error) setError(null);
            }}
            onSubmit={handleSend}
            isLoading={isLoading}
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
    </div>
  );
}

export default App;
