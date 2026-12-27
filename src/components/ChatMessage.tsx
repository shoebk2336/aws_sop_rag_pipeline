import { useState, type ReactNode } from "react";
import { BookOpen, Check, Copy } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "../types/chat";
import { SourceDocuments } from "./SourceDocuments";

type ChatMessageProps = {
  message: ChatMessageType;
};

/**
 * Renders inline markdown (**bold**, *italic*, `code`) safely as React nodes.
 * Never parses or injects raw HTML.
 */
function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);

  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0F172A]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[0.9em] text-[#0F172A]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return token;
  });
}

/**
 * Renders plain text and basic markdown structure (headings, lists, paragraphs)
 * safely using React elements only.
 */
function FormattedContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      i += 1;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const headingClass =
        level === 1
          ? "mt-4 mb-1.5 text-[16.5px] font-semibold text-[#0F172A] first:mt-0"
          : level === 2
            ? "mt-4 mb-1.5 text-[15.5px] font-semibold text-[#0F172A] first:mt-0"
            : "mt-3 mb-1 text-[14.5px] font-semibold text-[#0F172A] first:mt-0";
      blocks.push(
        <p key={`h-${i}`} className={headingClass}>
          {renderInline(text)}
        </p>,
      );
      i += 1;
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="my-2 list-disc space-y-1.5 pl-5 text-[#1E293B] first:mt-0 last:mb-0"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-[1.65]">
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-2 list-decimal space-y-1.5 pl-5 text-[#1E293B] first:mt-0 last:mb-0"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-[1.65]">
              {renderInline(item)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Regular paragraph preserving explicit single line breaks
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${i}`}
        className="my-2 whitespace-pre-wrap leading-[1.65] text-[#1E293B] first:mt-0 last:mb-0"
      >
        {paraLines.map((pLine, idx) => (
          <span key={idx}>
            {idx > 0 && <br />}
            {renderInline(pLine)}
          </span>
        ))}
      </p>,
    );
  }

  return <div>{blocks}</div>;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in non-secure contexts
    }
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div
          className="max-w-[85%] rounded-[20px] bg-[#F1F5F9] px-4.5 py-3 text-[15px] leading-[1.6] text-[#0F172A] sm:max-w-[74%]"
          aria-label="Your question"
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <article
      className="flex items-start gap-3.5"
      aria-label="Assistant response"
    >
      <div
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0F766E]/20 bg-[#F0FDFA] text-[#0F766E]"
        aria-hidden="true"
      >
        <BookOpen className="h-4 w-4" strokeWidth={1.9} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-[15px] text-[#0F172A]">
          <FormattedContent content={message.content} />
        </div>

        {message.sources && message.sources.length > 0 && (
          <SourceDocuments sources={message.sources} />
        )}

        <div className="mt-2.5 flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Answer copied" : "Copy answer to clipboard"}
            className="inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-[12px] font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0F766E]" strokeWidth={2} />
                <span className="text-[#0F766E]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
