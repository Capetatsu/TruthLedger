import type { Decision, DecideResponse } from "../types";

interface DecisionCardProps {
  response: DecideResponse;
}

const META: Record<
  Decision,
  { title: string; badge: string; iconWrap: string; accent: string }
> = {
  approve: {
    title: "Refund approved",
    badge: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
    iconWrap: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
    accent: "from-emerald-500/10",
  },
  reject: {
    title: "Refund rejected",
    badge: "border-rose-400/30 bg-rose-500/10 text-rose-300",
    iconWrap: "border-rose-400/30 bg-rose-500/10 text-rose-300",
    accent: "from-rose-500/10",
  },
  request_info: {
    title: "Information requested",
    badge: "border-amber-400/30 bg-amber-500/10 text-amber-300",
    iconWrap: "border-amber-400/30 bg-amber-500/10 text-amber-300",
    accent: "from-amber-500/10",
  },
  escalate: {
    title: "Escalated to reviewer",
    badge: "border-violet-400/30 bg-violet-500/10 text-violet-300",
    iconWrap: "border-violet-400/30 bg-violet-500/10 text-violet-300",
    accent: "from-violet-500/10",
  },
};

function DecisionIcon({ decision }: { decision: Decision }) {
  const common = { className: "h-6 w-6", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, "aria-hidden": true } as const;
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
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl backdrop-blur">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b ${meta.accent} to-transparent`}
      />

      <div className="relative p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${meta.iconWrap}`}>
              <DecisionIcon decision={response.decision} />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                Decision
              </div>
              <h2 className="mt-0.5 text-2xl font-semibold tracking-tight text-white">
                {meta.title}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${meta.badge}`}
                >
                  {response.decision.replace("_", " ")}
                </span>
                <span className="font-mono text-xs text-slate-400">{response.caseId}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-right">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Reason code
            </div>
            <div className="mt-0.5 font-mono text-xs font-medium text-slate-200">
              {response.reasonCode}
            </div>
          </div>
        </div>

        {response.flaggedInconsistency && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9.303 3.376c.866 1.5-.217 3.374-1.948 3.374H4.697c-1.73 0-2.814-1.874-1.948-3.374L10.051 3.378c.866-1.5 3.032-1.5 3.898 0l7.354 12.748ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                Flagged inconsistency
              </div>
              <p className="mt-0.5 text-sm text-amber-100/90">{response.flaggedInconsistency}</p>
            </div>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Evidence IDs
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {response.evidenceIds.length > 0 ? (
                response.evidenceIds.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center rounded-md border border-white/10 bg-slate-950/70 px-2 py-1 font-mono text-[11px] text-slate-200"
                  >
                    {id}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">No evidence cited.</span>
              )}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Missing fields
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {response.missingFields.length > 0 ? (
                response.missingFields.map((field) => (
                  <span
                    key={field}
                    className="inline-flex items-center rounded-md border border-amber-400/25 bg-amber-500/10 px-2 py-1 font-mono text-[11px] text-amber-200"
                  >
                    {field}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">None.</span>
              )}
            </div>
          </div>
        </div>

        {actions.length > 0 && (
          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                Simulate every action
              </h3>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Simulated · no real side effects
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-3">
              {actions.map((action) => (
                <div
                  key={action.type}
                  className="rounded-xl border border-white/10 bg-slate-950/50 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                      <ActionTypeIcon type={action.type} />
                      {action.label}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${
                        action.status === "simulated"
                          ? "bg-sky-500/15 text-sky-300"
                          : "bg-slate-700/60 text-slate-400"
                      }`}
                    >
                      {action.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{action.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
