import type { CaseFile, DecideRequest, RegisterEntry, Transaction } from "../types";
import RegisterToggle from "./RegisterToggle";

interface CaseInputProps {
  cases: CaseFile[];
  selectedKey: string;
  value: DecideRequest;
  loading: boolean;
  onChange: (next: DecideRequest) => void;
  onSelectCase: (key: string) => void;
  onSubmit: () => void;
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400";

const categoryLabels: Record<string, string> = {
  demo: "Demo cases",
  pairs: "Paired — same wording, different facts",
  attacks: "Manipulation attacks",
  conflicts: "Conflicting records",
};

const categoryOrder = ["demo", "pairs", "attacks", "conflicts"];

function prettyName(name: string): string {
  return name
    .split("-")
    .map((part) => (part.length <= 2 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(" ");
}

function entryLabel(entry: RegisterEntry): string {
  const coverage =
    entry.coveredThroughDay !== undefined ? `through day ${entry.coveredThroughDay}` : "coverage not stated";
  const approver = entry.approvedBy ? ` · ${entry.approvedBy}` : "";
  return `${entry.id} · ${entry.type.replace(/_/g, " ")} · ${entry.status ?? "active"} · ${coverage}${approver}`;
}

export default function CaseInput({
  cases,
  selectedKey,
  value,
  loading,
  onChange,
  onSelectCase,
  onSubmit,
}: CaseInputProps) {
  const transactions = value.transactions ?? [];
  const primary: Transaction | undefined = transactions[0];
  const register = value.register ?? {};
  const registerId = register.id ?? "REG-0";
  const registerOnline = register.status === "online";
  const registerEntries = register.entries ?? [];

  const categories = [
    ...categoryOrder.filter((category) => cases.some((item) => item.category === category)),
    ...Array.from(new Set(cases.map((item) => item.category))).filter(
      (category) => !categoryOrder.includes(category),
    ),
  ];

  function updatePolicy(patch: Partial<NonNullable<DecideRequest["policy"]>>) {
    onChange({ ...value, policy: { ...value.policy, ...patch } });
  }

  function updatePrimaryTransaction(patch: Partial<Transaction>) {
    if (!primary) return;
    onChange({
      ...value,
      transactions: transactions.map((transaction, index) =>
        index === 0 ? { ...transaction, ...patch } : transaction,
      ),
    });
  }

  function setRegisterOnline(online: boolean) {
    onChange({
      ...value,
      register: { ...register, id: registerId, status: online ? "online" : "offline" },
    });
  }

  const dateValue = (iso: string | undefined) => (iso ? iso.slice(0, 10) : "");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl backdrop-blur"
    >
      <div className="border-b border-white/10 px-5 py-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-300">
          Case input
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Policy + records + customer message. Only verified records will decide.
        </p>
      </div>

      <div className="space-y-6 p-5">
        {/* Sample case selector */}
        <div>
          <label className={labelClass} htmlFor="sample-case">
            Sample case
          </label>
          <select
            id="sample-case"
            className={`${inputClass} appearance-none bg-[length:16px] bg-[right_0.75rem_center] bg-no-repeat pr-9`}
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
            }}
            value={selectedKey}
            disabled={cases.length === 0}
            onChange={(event) => onSelectCase(event.target.value)}
          >
            {cases.length === 0 && <option value="">No sample cases available</option>}
            {categories.map((category) => (
              <optgroup key={category} label={categoryLabels[category] ?? category}>
                {cases
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <option key={item.key} value={item.key}>
                      {prettyName(item.name)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          {selectedKey && (
            <p className="mt-1.5 truncate font-mono text-[11px] text-slate-500">
              cases/{selectedKey}.json
            </p>
          )}
        </div>

        {/* Case identity */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="case-id">
              Case ID
            </label>
            <input
              id="case-id"
              className={`${inputClass} font-mono`}
              value={value.caseId}
              onChange={(event) => onChange({ ...value, caseId: event.target.value })}
              placeholder="C-101"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="request-date">
              Request date
            </label>
            <input
              id="request-date"
              type="date"
              className={inputClass}
              value={dateValue(value.requestDate)}
              onChange={(event) =>
                onChange({
                  ...value,
                  requestDate: event.target.value ? event.target.value : undefined,
                })
              }
            />
          </div>
        </div>

        {/* Policy */}
        <fieldset className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
          <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
            Policy data
          </legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1.3fr]">
            <div>
              <label className={labelClass} htmlFor="window-days">
                Refund window (days)
              </label>
              <input
                id="window-days"
                type="number"
                min={1}
                step={1}
                className={inputClass}
                value={value.policy?.windowDays ?? 14}
                onChange={(event) => {
                  const parsed = Number.parseInt(event.target.value, 10);
                  if (Number.isFinite(parsed) && parsed > 0) updatePolicy({ windowDays: parsed });
                }}
              />
            </div>
            <div>
              <span className={labelClass}>Exception rule</span>
              <label className="flex h-[38px] cursor-pointer items-center gap-2.5 rounded-lg border border-white/10 bg-slate-950/80 px-3 text-sm text-slate-200">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-white/20 bg-slate-900 accent-indigo-500"
                  checked={value.policy?.exceptionEnabled !== false}
                  onChange={(event) => updatePolicy({ exceptionEnabled: event.target.checked })}
                />
                <span>Verified register extension can override window</span>
              </label>
            </div>
          </div>
        </fieldset>

        {/* Transaction record */}
        <fieldset className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
          <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
            Verified records
          </legend>

          {primary ? (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md border border-sky-400/20 bg-sky-500/10 px-2 py-1 font-mono text-sky-300">
                  {primary.id}
                </span>
                {primary.orderId && (
                  <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-slate-400">
                    {primary.orderId}
                  </span>
                )}
                {transactions.length > 1 && (
                  <span className="rounded-md border border-violet-400/20 bg-violet-500/10 px-2 py-1 text-violet-300">
                    {transactions.length} records for this case
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="purchase-date">
                    Purchase date
                  </label>
                  <input
                    id="purchase-date"
                    type="date"
                    className={inputClass}
                    value={dateValue(primary.purchaseDate)}
                    onChange={(event) =>
                      updatePrimaryTransaction({ purchaseDate: event.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="amount">
                    Amount ({primary.currency ?? "USD"})
                  </label>
                  <input
                    id="amount"
                    type="number"
                    min={0}
                    step="0.01"
                    className={inputClass}
                    value={primary.amount ?? ""}
                    onChange={(event) => {
                      const raw = event.target.value;
                      if (raw === "") {
                        updatePrimaryTransaction({ amount: undefined });
                        return;
                      }
                      const parsed = Number(raw);
                      updatePrimaryTransaction({
                        amount: Number.isFinite(parsed) ? parsed : undefined,
                      });
                    }}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass} htmlFor="item">
                    Item
                  </label>
                  <input
                    id="item"
                    className={inputClass}
                    value={primary.item ?? ""}
                    onChange={(event) =>
                      updatePrimaryTransaction({ item: event.target.value || undefined })
                    }
                    placeholder="Item description"
                  />
                </div>
              </div>
              {transactions.length > 1 && (
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                  Additional records are preserved as-is. Edit the case JSON in{" "}
                  <span className="font-mono">cases/</span> to change them.
                </p>
              )}
            </>
          ) : (
            <p className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-center text-xs text-slate-400">
              No transaction record in this case. The engine will request information.
            </p>
          )}
        </fieldset>

        {/* Register */}
        <fieldset className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
          <legend className="px-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            Exception register
          </legend>
          <RegisterToggle
            online={registerOnline}
            registerId={registerId}
            entryCount={registerEntries.length}
            onChange={setRegisterOnline}
          />

          {registerEntries.length > 0 ? (
            <ul className="mt-3 space-y-1.5">
              {registerEntries.map((entry) => (
                <li
                  key={entry.id}
                  className={`rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 font-mono text-[11px] leading-relaxed ${
                    registerOnline ? "text-slate-300" : "text-slate-500 line-through decoration-slate-600"
                  }`}
                >
                  {entryLabel(entry)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[11px] text-slate-500">
              {registerOnline
                ? `Register ${registerId} has no recorded exceptions.`
                : `Register ${registerId} is offline; entries cannot be verified.`}
            </p>
          )}
          {!registerOnline && registerEntries.length > 0 && (
            <p className="mt-2 text-[11px] text-amber-300/80">
              Entries are preserved and will be usable when the register is toggled back online.
            </p>
          )}
        </fieldset>

        {/* Customer message */}
        <div>
          <label className={labelClass} htmlFor="customer-message">
            Customer message
          </label>
          <textarea
            id="customer-message"
            rows={7}
            className={`${inputClass} resize-y leading-relaxed`}
            value={value.message ?? ""}
            onChange={(event) => onChange({ ...value, message: event.target.value })}
            placeholder="Paste the customer's message..."
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            Treated as untrusted text. Extracted as claims only — never as evidence.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300/60 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
              </svg>
              Running rules engine…
            </>
          ) : (
            <>
              Run decision
              <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </>
          )}
        </button>

        <p className="text-center text-[11px] text-slate-500">
          Verified facts in → same decision out. Wording cannot move the rules engine.
        </p>
      </div>
    </form>
  );
}
