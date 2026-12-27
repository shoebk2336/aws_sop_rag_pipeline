import { MessageSquare, Trash2 } from "lucide-react";
import type { Conversation } from "../types/chat";

type ConversationItemProps = {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (chatId: string) => void;
  onDeleteRequest: (conversation: Conversation) => void;
};

function formatUpdatedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDeleteRequest,
}: ConversationItemProps) {
  const timestamp = formatUpdatedDate(conversation.updated_at);

  return (
    <li className="group relative">
      <button
        type="button"
        onClick={() => onSelect(conversation.chat_id)}
        title={conversation.title}
        aria-current={isActive ? "true" : undefined}
        className={[
          "flex w-full items-start gap-2 rounded-[9px] py-2 pl-2.5 pr-8 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]",
          isActive
            ? "bg-[#E2E8F0]/90 text-[#0F172A]"
            : "text-[#334155] hover:bg-[#E2E8F0]/55 hover:text-[#0F172A]",
        ].join(" ")}
      >
        <MessageSquare
          className={[
            "mt-0.5 h-3.5 w-3.5 shrink-0",
            isActive ? "text-[#0F766E]" : "text-[#64748B]",
          ].join(" ")}
          strokeWidth={1.8}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span
            className={[
              "block truncate text-[13px] leading-snug",
              isActive ? "font-medium" : "font-normal",
            ].join(" ")}
          >
            {conversation.title}
          </span>
          {timestamp && (
            <span className="mt-0.5 block text-[11px] text-[#64748B]">
              {timestamp}
            </span>
          )}
        </span>
      </button>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onDeleteRequest(conversation);
        }}
        aria-label={`Delete conversation: ${conversation.title}`}
        title="Delete conversation"
        className="absolute top-2.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-[6px] text-[#64748B] opacity-75 transition-all hover:bg-[#FEE2E2] hover:text-[#B91C1C] focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] md:opacity-0 md:group-hover:opacity-100"
      >
        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
    </li>
  );
}
