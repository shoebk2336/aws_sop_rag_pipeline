import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import type { Conversation } from "../types/chat";

type DeleteConversationDialogProps = {
  conversation: Conversation | null;
  isDeleting: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteConversationDialog({
  conversation,
  isDeleting,
  error,
  onCancel,
  onConfirm,
}: DeleteConversationDialogProps) {
  useEffect(() => {
    if (!conversation) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [conversation, isDeleting, onCancel]);

  if (!conversation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-conversation-title"
      aria-describedby="delete-conversation-desc"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        className="w-full max-w-[420px] rounded-[14px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id="delete-conversation-title"
          className="text-[16px] font-semibold text-[#0F172A]"
        >
          Delete conversation
        </h2>
        <p
          id="delete-conversation-desc"
          className="mt-1.5 text-[14px] leading-relaxed text-[#64748B]"
        >
          Delete this conversation? This will permanently remove its saved
          messages.
        </p>
        <p className="mt-2 truncate rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-[13px] font-medium text-[#334155]">
          {conversation.title}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-[8px] border border-[#B91C1C]/20 bg-[#FEF2F2] px-3 py-2 text-[12.5px] text-[#B91C1C]"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="rounded-[10px] border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-[13.5px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#B91C1C] px-3.5 py-2 text-[13.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#991B1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {isDeleting && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            )}
            <span>{error ? "Retry delete" : "Delete"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
