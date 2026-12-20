import { useEffect, useState } from "react";
import type { Decision, Twin } from "../types";

interface TwinViewProps {
  twin: Twin | null;
  decision: Decision;
}

const TONE: Record<Decision, string> = {
  approve: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
  reject: "border-rose-400/30 bg-rose-500/10 text-rose-300",
  request_info: "border-amber-400/30 bg-amber-500/10 text-amber-300",
  escalate: "border-violet-400/30 bg-violet-500/10 text-violet-300",
};

function DecisionPill({ decision }: { decision: Decision }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${TONE[decision]}`}
    >
      {decision.replace("_", " ")}
    </span>
  );
}

function Arrow() {
  return (
    <svg className="mx-auto h-4 w-4 rotate-90 text-slate-600 sm:rotate-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
  );
}

/**
 * "Show Twin" - flips ONE verified fact and shows the outcome the same
 * deterministic rules engine would return for that counterfactual ledger.
 */
export default function TwinView({ twin, decision }: TwinViewProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(false);
  }, [twin, decision]);

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/60 px-5 py-4 shadow-lg backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Counterfactual Twin</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Flip one verified fact and re-run the exact same rules engine.
          </p>
        </div>
        <button
          type="button"
          disabled={!twin}
          onClick={() => setShow((current) => !current)}
          aria-expanded={show}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-400/50 ${
            twin
              ? "border-indigo-400/30 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20"
              : "cursor-not-allowed border-white/10 bg-white/5 text-slate-500"
          }`}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
          </svg>
          {show ? "Hide Twin" : "Show Twin"}
        </button>
      </div>

      {!twin && (
        <p className="mt-3 text-xs text-slate-500">
          No single-fact counterfactual changes this outcome. Escalations and missing-record
          cases are left for human review.
        </p>
      )}

      {twin && show && (
        <div className="mt-4 rounded-xl border border-indigo-400/20 bg-indigo-500/[0.06] p-4">
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
            <div className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Observed decision
              </div>
              <div className="mt-1.5">
                <DecisionPill decision={decision} />
              </div>
            </div>

            <Arrow />

            <div className="rounded-lg border border-indigo-400/20 bg-slate-950/60 px-3 py-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Flip one verified fact
              </div>
              <code className="mt-1.5 inline-block rounded bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-200">
                {twin.changeFact}
              </code>
            </div>

            <Arrow />

            <div className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Counterfactual decision
              </div>
              <div className="mt-1.5">
                <DecisionPill decision={twin.newDecision} />
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3">
            <p className="text-[11px] leading-relaxed text-slate-400">
              Same engine, same policy, one verified fact changed. Evidence — not wording —
              drives the outcome.
            </p>
            <code className="font-mono text-[11px] text-slate-400">{twin.newReasonCode}</code>
          </div>
        </div>
      )}
    </section>
  );
}
