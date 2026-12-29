import {
  useEffect,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { AlertCircle, ArrowUp, Loader2, RotateCcw } from "lucide-react";

type ChatComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onRetry?: () => void;
  isLoading: boolean;
  error: string | null;
  inputRef: RefObject<HTMLTextAreaElement | null>;
};

const MAX_TEXTAREA_HEIGHT = 180;

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onRetry,
  isLoading,
  error,
  inputRef,
}: ChatComposerProps) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const resolvedRef = inputRef ?? internalRef;

  useEffect(() => {
    const el = resolvedRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [value, resolvedRef]);

  const canSend = value.trim().length > 0 && !isLoading;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSend) {
      onSubmit();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) {
        onSubmit();
      }
    }
  };

  return (
    <div className="bg-[#FFFFFF] px-4 pt-2 pb-2 sm:px-6">
      <div className="mx-auto w-full max-w-[780px]">
        {error && (
          <div
            role="alert"
            className="mb-2.5 flex items-center justify-between gap-3 rounded-[12px] border border-[#B91C1C]/20 bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]"
          >
            <div className="flex min-w-0 items-start gap-2">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                disabled={isLoading}
                className="inline-flex shrink-0 items-center gap-1 rounded-[8px] border border-[#B91C1C]/25 bg-[#FFFFFF] px-2.5 py-1 text-[12px] font-medium text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] disabled:opacity-50"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 rounded-[24px] border border-[#E2E8F0] bg-[#FFFFFF] p-2 pl-4 shadow-[0_2px_12px_rgba(15,23,42,0.06)] transition-all focus-within:border-[#0F766E]/60 focus-within:shadow-[0_4px_16px_rgba(15,118,110,0.08)]"
        >
          <textarea
            ref={resolvedRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={isLoading}
            placeholder="Ask a question about the SOPs..."
            aria-label="Ask a question about the SOPs"
            className="max-h-[180px] min-h-[38px] flex-1 resize-none bg-transparent py-2 text-[15px] leading-snug text-[#0F172A] placeholder:text-[#64748B] focus:outline-none disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={!canSend}
            aria-label={isLoading ? "Sending question" : "Send question"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-[#FFFFFF] transition-colors hover:bg-[#115E59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
            ) : (
              <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.3} />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
