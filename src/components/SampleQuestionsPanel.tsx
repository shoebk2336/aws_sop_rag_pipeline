import { ArrowUpRight, HelpCircle, PanelRightClose } from "lucide-react";

const REFERENCE_QUESTIONS = [
  "When should a pending trademark correction be escalated?",
  "How long does price synchronization take?",
  "What is the waiting period after an accepted catalog correction?",
  "How long should a seller wait after correcting stranded inventory?",
  "What documents are required to investigate an FBA shipment shortage?",
] as const;

type SampleQuestionsPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (question: string) => void;
};

export function SampleQuestionsPanel({
  isOpen,
  onClose,
  onSelect,
}: SampleQuestionsPanelProps) {
  return (
    <>
      {/* Mobile / tablet backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0F172A]/35 lg:hidden"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Sample questions reference"
        className={[
          "fixed inset-y-0 right-0 z-40 flex h-dvh w-[280px] shrink-0 flex-col border-l border-[#E2E8F0] bg-[#F8FAFC] transition-[transform,width] duration-200 ease-out lg:static lg:z-auto",
          isOpen
            ? "translate-x-0 lg:w-[280px]"
            : "translate-x-full lg:w-0 lg:overflow-hidden lg:border-l-0",
        ].join(" ")}
      >
        <div className="flex h-full w-[280px] flex-col">
          {/* Panel header */}
          <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#E2E8F0]/80 px-4">
            <div className="flex min-w-0 items-center gap-2">
              <HelpCircle
                className="h-4 w-4 shrink-0 text-[#0F766E]"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <h2 className="truncate text-[13.5px] font-semibold text-[#0F172A]">
                Sample Questions
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sample questions panel"
              title="Hide sample questions"
              className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#475569] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              <PanelRightClose className="h-4.5 w-4.5" strokeWidth={1.8} />
            </button>
          </div>

          {/* Question list */}
          <div className="chat-scroll flex-1 overflow-y-auto p-3">
            <p className="mb-3 px-1 text-[12px] leading-relaxed text-[#64748B]">
              Click any reference question to load it into the chat box.
            </p>

            <ul className="space-y-2" aria-label="Reference SOP questions">
              {REFERENCE_QUESTIONS.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => onSelect(question)}
                    className="group flex w-full items-start justify-between gap-2.5 rounded-[12px] border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-3 text-left text-[13px] leading-snug text-[#1E293B] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-[#0F766E]/45 hover:bg-[#F0FDFA]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                  >
                    <span className="font-medium group-hover:text-[#0F172A]">
                      {question}
                    </span>
                    <ArrowUpRight
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-colors group-hover:text-[#0F766E]"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
}
