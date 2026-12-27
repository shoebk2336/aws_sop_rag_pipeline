import {
  HelpCircle,
  PanelLeftOpen,
  SquarePen,
} from "lucide-react";

type HeaderProps = {
  isSidebarOpen: boolean;
  isReferenceOpen: boolean;
  onOpenSidebar: () => void;
  onOpenReference: () => void;
  onNewChat: () => void;
  hasMessages: boolean;
};

export function Header({
  isSidebarOpen,
  isReferenceOpen,
  onOpenSidebar,
  onOpenReference,
  onNewChat,
  hasMessages,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-[#E2E8F0]/80 bg-[#FFFFFF]/95 px-3 backdrop-blur-xs sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        {!isSidebarOpen && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open chat history sidebar"
            title="Open sidebar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <PanelLeftOpen className="h-4.5 w-4.5" strokeWidth={1.8} />
          </button>
        )}

        <div className="flex min-w-0 items-baseline gap-2.5 pl-1">
          <h1 className="truncate text-[15.5px] font-semibold tracking-[-0.01em] text-[#0F172A]">
            SPS Knowledge Assistant
          </h1>
          <span className="hidden truncate text-[12.5px] text-[#64748B] sm:inline">
            AI-powered SOP retrieval
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {!isSidebarOpen && (
          <button
            type="button"
            onClick={onNewChat}
            disabled={!hasMessages}
            aria-label="Start a new chat"
            title="New chat"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[9px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <SquarePen className="h-3.5 w-3.5 text-[#0F766E]" strokeWidth={1.9} />
            <span className="hidden sm:inline">New chat</span>
          </button>
        )}

        {!isReferenceOpen && (
          <button
            type="button"
            onClick={onOpenReference}
            aria-label="Open sample questions panel"
            title="Sample questions"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[9px] border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <HelpCircle className="h-4 w-4 text-[#0F766E]" strokeWidth={1.9} />
            <span className="hidden sm:inline">Sample questions</span>
          </button>
        )}
      </div>
    </header>
  );
}
