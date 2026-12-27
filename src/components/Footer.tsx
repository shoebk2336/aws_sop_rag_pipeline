import { Layers } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#FFFFFF] px-4 pt-1 pb-3.5 text-center sm:px-6">
      <div className="mx-auto flex max-w-[780px] flex-col items-center gap-1.5">
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-[#0F766E]/25 bg-[#F0FDFA] px-3.5 py-1.5 text-[12px] shadow-[0_1px_2px_rgba(15,118,110,0.06)]">
          <Layers
            className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="font-semibold text-[#0F172A]">
            Designed by: Shoeb M Khan
          </span>
          <span className="text-[#0F766E]" aria-hidden="true">
            •
          </span>
          <span className="font-medium text-[#115E59]">
            AWS Data Engineer
          </span>
          <span className="hidden text-[#94A3B8] sm:inline" aria-hidden="true">
            |
          </span>
          <span className="text-[#475569]">
            AWS RAG Pipeline (S3 · Bedrock · Lambda · API Gateway)
          </span>
        </div>

        <p className="text-[11px] text-[#94A3B8]">
          Synthetic SOPs • Independent portfolio project
        </p>
      </div>
    </footer>
  );
}
