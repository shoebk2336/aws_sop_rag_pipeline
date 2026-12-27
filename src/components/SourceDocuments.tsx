import { FileText } from "lucide-react";

type SourceDocumentsProps = {
  sources: string[];
};

function extractFilename(source: string): string {
  const cleaned = source.trim().replace(/[?#].*$/, "");
  const parts = cleaned.split(/[\\/]/).filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : source.trim();
}

export function SourceDocuments({ sources }: SourceDocumentsProps) {
  const uniqueFilenames = Array.from(
    new Set(sources.map(extractFilename).filter(Boolean)),
  );

  if (uniqueFilenames.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 border-t border-[#E2E8F0] pt-3">
      <p className="mb-2 text-[12px] font-medium text-[#64748B]">
        Retrieved documents
      </p>
      <ul className="flex flex-wrap gap-2" aria-label="Retrieved source documents">
        {uniqueFilenames.map((filename) => (
          <li
            key={filename}
            className="inline-flex max-w-full items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[12px] text-[#475569]"
            title={filename}
          >
            <FileText
              className="h-3.5 w-3.5 shrink-0 text-[#64748B]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span className="truncate font-mono text-[11.5px]">{filename}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
