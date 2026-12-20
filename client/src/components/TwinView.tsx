import { useEffect, useState } from "react";
import type { Decision, Twin } from "../types";

interface TwinViewProps {
  twin: Twin | null;
  decision: Decision;
}

const TONE: Record<Decision, string> = {
  approve: "border-approve-border bg-approve-soft text-approve",
  reject: "border-reject-border bg-reject-soft text-reject",
  request_info: "border-request-border bg-request-soft text-request",
  escalate: "border-escalate-border bg-escalate-soft text-escalate",
};

function DecisionPill({ decision }: { decision: Decision }) {
  return (
    <span
      className={`inline-flex items-center rounded-chip border px-2 py-0.5 text-[11px] font-semibold leading-[1.5] capitalize ${TONE[decision]}`}
    >
      {decision.replace("_", " ")}
    </span>
  );
}

function Arrow() {
  return (
    <svg className="mx-auto h-4 w-4 rotate-90 text-steel sm:rotate-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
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
    <section className="rounded-card border border-mist bg-paper p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[16px] font-semibold leading-[1.5] text-ink">Counterfactual Twin</h3>
          <p className="mt-0.5 text-[12px] leading-[1.5] text-graphite">
            Flip one verified fact and re-run the exact same rules engine.
          </p>
        </div>
        <button
          type="button"
          disabled={!twin}
          onClick={() => setShow((current) => !current)}
          aria-expanded={show}
          className={`inline-flex items-center gap-2 rounded-card border px-3 py-2 text-[13px] font-medium leading-[1.43] transition-colors focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-paper ${
            twin
              ? "border-mist bg-paper text-ink hover:bg-fog"
              : "cursor-not-allowed border-mist bg-fog text-steel"
          }`}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
          </svg>
          {show ? "Hide Twin" : "Show Twin"}
        </button>
      </div>

      {!twin && (
        <p className="mt-3 text-[12px] leading-[1.5] text-steel">
          No single-fact counterfactual changes this outcome. Escalations and missing-record
          cases are left for human review.
        </p>
      )}

      {twin && show && (
        <div className="mt-4 rounded-card border border-mist bg-fog p-4">
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
            <div className="rounded-card border border-mist bg-paper px-3 py-3 text-center">
              <div className="text-[11px] font-medium leading-[1.5] text-pewter">
                Observed decision
              </div>
              <div className="mt-1.5">
                <DecisionPill decision={decision} />
              </div>
            </div>

            <Arrow />

            <div className="rounded-card border border-mist bg-paper px-3 py-3 text-center">
              <div className="text-[11px] font-medium leading-[1.5] text-pewter">
                Flip one verified fact
              </div>
              <code className="mt-1.5 inline-block rounded-chip border border-mist bg-fog px-2 py-0.5 font-mono text-[11px] leading-[1.5] text-ink">
                {twin.changeFact}
              </code>
            </div>

            <Arrow />

            <div className="rounded-card border border-mist bg-paper px-3 py-3 text-center">
              <div className="text-[11px] font-medium leading-[1.5] text-pewter">
                Counterfactual decision
              </div>
              <div className="mt-1.5">
                <DecisionPill decision={twin.newDecision} />
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-mist pt-3">
            <p className="text-[12px] leading-[1.5] text-graphite">
              Same engine, same policy, one verified fact changed. Evidence — not wording —
              drives the outcome.
            </p>
            <code className="rounded-chip border border-mist bg-paper px-2 py-0.5 font-mono text-[11px] leading-[1.5] text-graphite">
              {twin.newReasonCode}
            </code>
          </div>
        </div>
      )}
    </section>
  );
}
