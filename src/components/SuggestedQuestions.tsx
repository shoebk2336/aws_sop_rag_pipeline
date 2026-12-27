import { ArrowUpRight, BookOpen } from "lucide-react";

const SAMPLE_QUESTIONS = [
  "How do I investigate missing FBA inventory?",
  "How do I resolve stranded inventory?",
  "When should a catalog correction be escalated?",
  "What should I do if account verification is pending?",
] as const;

type SuggestedQuestionsProps = {
  onSelect: (question: string) => void;
};

export function SuggestedQuestions({ onSelect }: SuggestedQuestionsProps) {
  return (
    <div className="mx-auto flex w-full max-w-[740px] flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#0F766E]/20 bg-[#F0FDFA] text-[#0F766E] shadow-[0_1px_2px_rgba(15,118,110,0.08)]"
        aria-hidden="true"
      >
        <BookOpen className="h-6 w-6" strokeWidth={1.9} />
      </div>

      <h2 className="text-center text-[24px] font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-[28px]">
        How can I help with SOPs today?
      </h2>

      <p className="mt-2 mb-8 max-w-[500px] text-center text-[14.5px] leading-relaxed text-[#64748B] sm:text-[15px]">
        Ask a question about seller support procedures, inventory, listings, or
        account verification.
      </p>

      <div
        className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2"
        role="list"
        aria-label="Sample questions"
      >
        {SAMPLE_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            role="listitem"
            onClick={() => onSelect(question)}
            className="group flex items-start justify-between gap-3 rounded-[14px] border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3.5 text-left text-[13.5px] leading-snug text-[#1E293B] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-[#0F766E]/40 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
          >
            <span className="font-medium group-hover:text-[#0F172A]">
              {question}
            </span>
            <ArrowUpRight
              className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8] transition-colors group-hover:text-[#0F766E]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
