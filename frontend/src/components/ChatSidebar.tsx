import {
  Loader2,
  PanelLeftClose,
  SquarePen,
} from "lucide-react";
import type { Conversation } from "../types/chat";
import { ConversationItem } from "./ConversationItem";

type ChatSidebarProps = {
  conversations: Conversation[];
  activeChatId: string | null;
  isOpen: boolean;
  isLoadingChats: boolean;
  isCloudMode: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteRequest: (conversation: Conversation) => void;
  onLoadMore: () => void;
};

export function ChatSidebar({
  conversations,
  activeChatId,
  isOpen,
  isLoadingChats,
  isCloudMode,
  hasMore,
  isLoadingMore,
  onClose,
  onNewChat,
  onSelectChat,
  onDeleteRequest,
  onLoadMore,
}: ChatSidebarProps) {
  const ordered = [...conversations].sort((a, b) => {
    const tA = new Date(a.updated_at).getTime();
    const tB = new Date(b.updated_at).getTime();
    if (Number.isNaN(tA) || Number.isNaN(tB)) return 0;
    return tB - tA;
  });

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0F172A]/35 md:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Conversations sidebar"
        className={[
          "fixed inset-y-0 left-0 z-40 flex h-dvh w-[268px] shrink-0 flex-col border-r border-[#E2E8F0] bg-[#F1F5F9] transition-[transform,width] duration-200 ease-out md:static md:z-auto",
          isOpen
            ? "translate-x-0 md:w-[268px]"
            : "-translate-x-full md:w-0 md:overflow-hidden md:border-r-0",
        ].join(" ")}
      >
        <div className="flex h-full w-[268px] flex-col">
          {/* Sidebar header */}
          <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-3.5">
            <h2 className="truncate text-[14px] font-semibold text-[#0F172A]">
              Conversations
            </h2>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              title="Close sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#475569] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <PanelLeftClose className="h-4.5 w-4.5" strokeWidth={1.8} />
            </button>
          </div>

          {/* New Chat button */}
          <div className="px-3 pb-3">
            <button
              type="button"
              onClick={onNewChat}
              className="flex w-full items-center gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-[13.5px] font-medium text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <SquarePen
                className="h-4 w-4 text-[#0F766E]"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span>New Chat</span>
            </button>
          </div>

          {/* Conversation list */}
          <nav
            aria-label="Saved conversations"
            className="chat-scroll flex-1 overflow-y-auto px-2 pb-4"
          >
            {isLoadingChats ? (
              <div className="flex items-center justify-center gap-2 py-8 text-[12.5px] text-[#64748B]">
                <Loader2
                  className="h-4 w-4 animate-spin text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>Loading conversations...</span>
              </div>
            ) : ordered.length === 0 ? (
              <div className="px-3 py-8 text-center">
                <p className="text-[12.5px] font-medium text-[#64748B]">
                  No conversations yet
                </p>
              </div>
            ) : (
              <>
                <ul className="space-y-0.5">
                  {ordered.map((conversation) => (
                    <ConversationItem
                      key={conversation.chat_id}
                      conversation={conversation}
                      isActive={conversation.chat_id === activeChatId}
                      onSelect={onSelectChat}
                      onDeleteRequest={onDeleteRequest}
                    />
                  ))}
                </ul>

                {hasMore && (
                  <div className="mt-3 px-1">
                    <button
                      type="button"
                      disabled={isLoadingMore}
                      onClick={onLoadMore}
                      className="flex w-full items-center justify-center gap-2 rounded-[9px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-[12.5px] font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:opacity-60"
                    >
                      {isLoadingMore && (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin text-[#0F766E]"
                          aria-hidden="true"
                        />
                      )}
                      <span>Load more</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </nav>

          {/* Storage mode notice */}
          <div className="border-t border-[#E2E8F0] px-4 py-2.5">
            <p className="text-[11px] leading-snug text-[#64748B]">
              {isCloudMode
                ? "Synced with AWS DynamoDB."
                : "Browser-local history (demo). Sign in with Cognito for cloud history."}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
