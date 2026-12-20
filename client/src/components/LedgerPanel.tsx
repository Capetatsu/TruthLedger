import type { Fact, Ledger } from "../types";

interface LedgerPanelProps {
  ledger: Ledger;
}

type ColumnKey = "verified" | "claimed" | "missing";

const COLUMNS: Array<{
  key: ColumnKey;
  title: string;
  subtitle: string;
  chip: string;
  dot: string;
  empty: string;
}> = [
  {
    key: "verified",
    title: "Verified",
    subtitle: "Policy, transaction and register records",
    chip: "border-approve-border bg-approve-soft text-approve",
    dot: "bg-approve",
    empty: "No verified facts.",
  },
  {
    key: "claimed",
    title: "Claimed",
    subtitle: "Extracted from the customer message",
    chip: "border-request-border bg-request-soft text-request",
    dot: "bg-request",
    empty: "No customer claims extracted.",
  },
  {
    key: "missing",
    title: "Missing",
    subtitle: "Needed but unavailable for verification",
    chip: "border-reject-border bg-reject-soft text-reject",
    dot: "bg-reject",
    empty: "Nothing missing.",
  },
];

function FactCard({ fact }: { fact: Fact }) {
  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-medium leading-[1.5] text-ink">{fact.label}</span>
        {fact.evidenceId && (
          <span className="shrink-0 rounded-chip border border-mist bg-fog px-1.5 py-0.5 font-mono text-[10px] leading-none text-graphite">
            {fact.evidenceId}
          </span>
        )}
      </div>
      <p className="mt-1 text-[12px] leading-[1.5] text-graphite">{fact.statement}</p>
    </li>
  );
}

export default function LedgerPanel({ ledger }: LedgerPanelProps) {
  return (
    <section className="rounded-card border border-mist bg-paper p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[16px] font-semibold leading-[1.5] text-ink">Evidence ledger</h3>
        <p className="text-[12px] leading-[1.5] text-graphite">
          Every fact is tagged. Only Verified is read by the rules engine.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((column) => {
          const facts = ledger[column.key];
          return (
            <div
              key={column.key}
              className="flex min-h-[140px] flex-col overflow-hidden rounded-card border border-mist bg-paper"
            >
              <div className="border-b border-mist bg-fog px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-chip border px-2 py-0.5 text-[12px] font-semibold leading-[1.5] ${column.chip}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-chip ${column.dot}`} />
                    {column.title}
                  </span>
                  <span className="rounded-chip border border-mist bg-paper px-1.5 py-0.5 font-mono text-[10px] leading-none text-pewter">
                    {facts.length}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-[1.5] text-graphite">{column.subtitle}</p>
              </div>

              {facts.length > 0 ? (
                <ul className="divide-y divide-mist">
                  {facts.map((fact) => (
                    <FactCard key={`${column.key}-${fact.id}`} fact={fact} />
                  ))}
                </ul>
              ) : (
                <div className="flex flex-1 items-center justify-center px-4 py-6 text-center text-[12px] leading-[1.5] text-steel">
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
