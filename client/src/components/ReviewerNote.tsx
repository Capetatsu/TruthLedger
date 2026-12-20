import { useState } from "react";

interface ReviewerNoteProps {
  explanation: string;
}

/** Concise, templated explanation written for a human reviewer. */
export default function ReviewerNote({ explanation }: ReviewerNoteProps) {
  const [copied, setCopied] = useState(false);

  async function copyNote() {
    try {
      await navigator.clipboard.writeText(explanation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="rounded-card border border-mist bg-paper p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-card border border-mist bg-fog text-graphite">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
            </svg>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[16px] font-semibold leading-[1.5] text-ink">Reviewer note</h3>
              <span className="rounded-chip border border-mist bg-fog px-2 py-0.5 text-[11px] font-medium leading-[1.5] text-graphite">
                Templated · not LLM-written
              </span>
            </div>
            <p className="mt-2 text-[14px] leading-[1.5] text-ink">{explanation}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={copyNote}
          aria-label="Copy reviewer note"
          className="shrink-0 rounded-card border border-mist bg-paper px-3 py-1.5 text-[12px] font-medium leading-[1.5] text-ink transition-colors hover:bg-fog focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-paper"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </section>
  );
}
