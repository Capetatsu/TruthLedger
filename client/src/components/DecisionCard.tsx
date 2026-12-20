import type { Decision, DecideResponse } from "../types";

interface DecisionCardProps {
  response: DecideResponse;
}

const META: Record<Decision, { title: string; chip: string; strip: string }> = {
  approve: {
    title: "Refund approved",
    chip: "border-approve-border bg-approve-soft text-approve",
    strip: "bg-approve",
  },
  reject: {
    title: "Refund rejected",
    chip: "border-reject-border bg-reject-soft text-reject",
    strip: "bg-reject",
  },
  request_info: {
    title: "Information requested",
    chip: "border-request-border bg-request-soft text-request",
    strip: "bg-request",
  },
  escalate: {
    title: "Escalated to reviewer",
    chip: "border-escalate-border bg-escalate-soft text-escalate",
    strip: "bg-escalate",
  },
};

function DecisionIcon({ decision, className = "h-4 w-4" }: { decision: Decision; className?: string }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    "aria-hidden": true,
  } as const;
  if (decision === "approve") {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m9 12.75 2.25 2.25L15 9.75m6-3.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    );
  }
  if (decision === "reject") {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    );
  }
  if (decision === "request_info") {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
    </svg>
  );
}

function ActionTypeIcon({ type }: { type: "refund" | "email" | "ticket" }) {
  const common = { className: "h-4 w-4", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true } as const;
  if (type === "refund") {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
      </svg>
    );
  }
  if (type === "email") {
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
    </svg>
  );
}

export default function DecisionCard({ response }: DecisionCardProps) {
  const meta = META[response.decision];
  const actions = response.simulatedActions ?? [];

  return (
    <section className="overflow-hidden rounded-card border border-mist bg-paper">
      <div className={`h-1.5 w-full ${meta.strip}`} aria-hidden="true" />

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[12px] font-medium leading-[1.5] text-pewter">Decision</div>
            <h2 className="mt-1 text-[24px] font-semibold leading-[1.33] tracking-[-0.01em] text-ink sm:text-[28px]">
              {meta.title}
            </h2>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-chip border px-2 py-0.5 text-[11px] font-semibold leading-[1.5] capitalize ${meta.chip}`}
              >
                <DecisionIcon decision={response.decision} className="h-3.5 w-3.5" />
                {response.decision.replace("_", " ")}
              </span>
              <span className="inline-flex items-center rounded-chip border border-mist bg-fog px-2 py-0.5 font-mono text-[11px] font-medium leading-[1.5] text-graphite">
                {response.caseId}
              </span>
            </div>
          </div>

          <div className="rounded-chip border border-mist bg-fog px-3 py-2 text-right">
            <div className="text-[11px] font-medium leading-[1.5] text-pewter">Reason code</div>
            <div className="mt-0.5 font-mono text-[12px] font-medium leading-[1.5] text-ink">
              {response.reasonCode}
            </div>
          </div>
        </div>

        {response.flaggedInconsistency && (
          <div className="mt-6 flex flex-col gap-2 rounded-card border border-mist bg-fog px-4 py-3 sm:flex-row sm:items-start sm:gap-3">
            <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-chip border border-request-border bg-request-soft px-2 py-0.5 text-[11px] font-semibold leading-[1.5] text-request">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9.303 3.376c.866 1.5-.217 3.374-1.948 3.374H4.697c-1.73 0-2.814-1.874-1.948-3.374L10.051 3.378c.866-1.5 3.032-1.5 3.898 0l7.354 12.748ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
              Flagged inconsistency
            </span>
            <p className="text-[13px] leading-[1.5] text-ink sm:pt-0.5">
              {response.flaggedInconsistency}
            </p>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <div className="text-[12px] font-medium leading-[1.5] text-pewter">Evidence IDs</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {response.evidenceIds.length > 0 ? (
                response.evidenceIds.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center rounded-chip border border-mist bg-fog px-2.5 py-1 font-mono text-[11px] leading-none text-ink"
                  >
                    {id}
                  </span>
                ))
              ) : (
                <span className="text-[12px] leading-[1.5] text-steel">No evidence cited.</span>
              )}
            </div>
          </div>

          <div>
            <div className="text-[12px] font-medium leading-[1.5] text-pewter">Missing fields</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {response.missingFields.length > 0 ? (
                response.missingFields.map((field) => (
                  <span
                    key={field}
                    className="inline-flex items-center rounded-chip border border-mist bg-fog px-2.5 py-1 font-mono text-[11px] leading-none text-ink"
                  >
                    {field}
                  </span>
                ))
              ) : (
                <span className="text-[12px] leading-[1.5] text-steel">None.</span>
              )}
            </div>
          </div>
        </div>

        {actions.length > 0 && (
          <div className="mt-6 border-t border-mist pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] font-semibold leading-[1.5] text-ink">Actions log</h3>
              <span className="rounded-chip border border-mist bg-fog px-2 py-0.5 text-[11px] font-medium leading-[1.5] text-graphite">
                Simulated · no real side effects
              </span>
            </div>
            <ul className="mt-3 divide-y divide-mist overflow-hidden rounded-card border border-mist">
              {actions.map((action) => (
                <li
                  key={action.type}
                  className="flex flex-col gap-2 bg-paper px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span className="mt-0.5 shrink-0 text-graphite">
                      <ActionTypeIcon type={action.type} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium leading-[1.43] text-ink">
                        {action.label}
                      </div>
                      <p className="mt-0.5 text-[12px] leading-[1.5] text-graphite">
                        {action.detail}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 self-start rounded-chip border px-2 py-0.5 text-[10px] font-semibold leading-[1.5] ${
                      action.status === "simulated"
                        ? "border-mist bg-fog text-graphite"
                        : "border-mist bg-paper text-steel"
                    }`}
                  >
                    {action.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
