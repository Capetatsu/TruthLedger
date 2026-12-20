import type { Fact, Ledger } from "../types";

interface LedgerPanelProps {
  ledger: Ledger;
}

type ColumnKey = "verified" | "claimed" | "missing";

const COLUMNS: Array<{
  key: ColumnKey;
  title: string;
  subtitle: string;
  dot: string;
  count: string;
  empty: string;
}> = [
  {
    key: "verified",
    title: "Verified",
    subtitle: "Policy, transaction and register records",
    dot: "bg-emerald-400",
    count: "border-emerald-400/25 bg-emerald-500/10 text-emerald-300",
    empty: "No verified facts.",
  },
  {
    key: "claimed",
    title: "Claimed",
    subtitle: "Extracted from the customer message",
    dot: "bg-amber-400",
    count: "border-amber-400/25 bg-amber-500/10 text-amber-300",
    empty: "No customer claims extracted.",
  },
  {
    key: "missing",
    title: "Missing",
    subtitle: "Needed but unavailable for verification",
    dot: "bg-rose-400",
    count: "border-rose-400/25 bg-rose-500/10 text-rose-300",
    empty: "Nothing missing.",
  },
];

function FactCard({ fact }: { fact: Fact }) {
  return (
    <li className="px-3.5 py-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium leading-snug text-slate-200">{fact.label}</span>
        {fact.evidenceId && (
          <span className="shrink-0 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] leading-none text-slate-400">
            {fact.evidenceId}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{fact.statement}</p>
    </li>
  );
}

export default function LedgerPanel({ ledger }: LedgerPanelProps) {
  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-lg backdrop-blur">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-200">Evidence ledger</h3>
        <p className="text-xs text-slate-500">Every fact is tagged. Only Verified is read by the rules engine.</p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {COLUMNS.map((column) => {
          const facts = ledger[column.key];
          return (
            <div
              key={column.key}
              className="flex min-h-[140px] flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-950/50"
            >
              <div className="border-b border-white/10 px-3.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
                    <span className={`h-2 w-2 rounded-full ${column.dot}`} />
                    {column.title}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${column.count}`}
                  >
                    {facts.length}
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-slate-500">{column.subtitle}</p>
              </div>

              {facts.length > 0 ? (
                <ul className="divide-y divide-white/5">
                  {facts.map((fact) => (
                    <FactCard key={`${column.key}-${fact.id}`} fact={fact} />
                  ))}
                </ul>
              ) : (
                <div className="flex flex-1 items-center justify-center px-4 py-5 text-center text-[11px] text-slate-600">
                  {column.empty}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
