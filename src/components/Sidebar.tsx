import {
  BookOpen,
  MessageSquare,
  PanelLeftClose,
  SquarePen,
  Trash2,
} from "lucide-react";
import type { ChatSession } from "../types/chat";

type SidebarProps = {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
};

type GroupedSessions = {
  label: string;
  items: ChatSession[];
};

function groupSessionsByDate(sessions: ChatSession[]): GroupedSessions[] {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  const today: ChatSession[] = [];
  const yesterday: ChatSession[] = [];
  const last7Days: ChatSession[] = [];
  const older: ChatSession[] = [];

  for (const session of [...sessions].sort(
    (a, b) => b.updatedAt - a.updatedAt,
  )) {
    if (session.updatedAt >= startOfToday) {
      today.push(session);
    } else if (session.updatedAt >= startOfToday - oneDay) {
      yesterday.push(session);
    } else if (session.updatedAt >= startOfToday - 7 * oneDay) {
      last7Days.push(session);
    } else {
      older.push(session);
    }
  }

  return [
    { label: "Today", items: today },
    { label: "Yesterday", items: yesterday },
    { label: "Previous 7 days", items: last7Days },
    { label: "Older", items: older },
  ].filter((group) => group.items.length > 0);
}

export function Sidebar({
  sessions,
  activeSessionId,
  isOpen,
  onClose,
  onNewChat,
  onSelectSession,
  onDeleteSession,
}: SidebarProps) {
  const groups = groupSessionsByDate(sessions);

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
        aria-label="Chat history"
        className={[
          "fixed inset-y-0 left-0 z-40 flex h-dvh w-[268px] shrink-0 flex-col border-r border-[#E2E8F0] bg-[#F1F5F9] transition-[transform,width] duration-200 ease-out md:static md:z-auto",
          isOpen
            ? "translate-x-0 md:w-[268px]"
            : "-translate-x-full md:w-0 md:overflow-hidden md:border-r-0",
        ].join(" ")}
      >
        <div className="flex h-full w-[268px] flex-col">
          {/* Sidebar top controls */}
          <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
            <div className="flex min-w-0 items-center gap-2 px-1">
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#0F766E] text-[#FFFFFF]"
                aria-hidden="true"
              >
                <BookOpen className="h-3.5 w-3.5" strokeWidth={2} />
              </div>
              <span className="truncate text-[13.5px] font-semibold text-[#0F172A]">
                SPS Assistant
              </span>
            </div>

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

          {/* New chat button */}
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
              <span>New chat</span>
            </button>
          </div>

          {/* History list */}
          <nav
            aria-label="Conversation history"
            className="chat-scroll flex-1 overflow-y-auto px-2 pb-4"
          >
            {groups.length === 0 ? (
              <div className="px-3 py-6 text-center">
                <p className="text-[12.5px] font-medium text-[#64748B]">
                  No saved chats yet
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-[#94A3B8]">
                  Your questions and answers will appear here for quick access.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map((group) => (
                  <div key={group.label}>
                    <p className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#64748B]">
                      {group.label}
                    </p>
                    <ul className="space-y-0.5">
                      {group.items.map((session) => {
                        const isActive = session.id === activeSessionId;
                        return (
                          <li key={session.id} className="group relative">
                            <button
                              type="button"
                              onClick={() => onSelectSession(session.id)}
                              title={session.title}
                              className={[
                                "flex w-full items-center gap-2 rounded-[9px] py-2 pl-2.5 pr-8 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]",
                                isActive
                                  ? "bg-[#E2E8F0]/90 font-medium text-[#0F172A]"
                                  : "text-[#334155] hover:bg-[#E2E8F0]/55 hover:text-[#0F172A]",
                              ].join(" ")}
                            >
                              <MessageSquare
                                className={[
                                  "h-3.5 w-3.5 shrink-0",
                                  isActive ? "text-[#0F766E]" : "text-[#64748B]",
                                ].join(" ")}
                                strokeWidth={1.8}
                                aria-hidden="true"
                              />
                              <span className="truncate">{session.title}</span>
                            </button>

                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                onDeleteSession(session.id);
                              }}
                              aria-label={`Delete conversation: ${session.title}`}
                              title="Delete chat"
                              className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-[6px] text-[#64748B] opacity-70 transition-all hover:bg-[#FEE2E2] hover:text-[#B91C1C] focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] md:opacity-0 md:group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </nav>

          {/* Subtle sidebar footer note */}
          <div className="border-t border-[#E2E8F0] px-4 py-2.5">
            <p className="text-[11px] leading-snug text-[#64748B]">
              History is saved locally in your browser.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
