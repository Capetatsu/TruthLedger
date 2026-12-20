interface RegisterToggleProps {
  online: boolean;
  registerId: string;
  entryCount: number;
  onChange: (online: boolean) => void;
}

/**
 * Simulates the exception register being online or offline. Toggling this is a
 * verified-fact switch, not a wording change: offline makes extension claims
 * impossible to verify, so the engine asks for information instead.
 */
export default function RegisterToggle({
  online,
  registerId,
  entryCount,
  onChange,
}: RegisterToggleProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-200">Exception register</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                online
                  ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-400/30 bg-rose-500/10 text-rose-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${online ? "bg-emerald-400" : "bg-rose-400"}`}
              />
              {online ? "Online" : "Offline"}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            {online
              ? `Register ${registerId} is verified with ${entryCount} recorded ${
                  entryCount === 1 ? "entry" : "entries"
                }.`
              : `Simulated outage for ${registerId}. Extension entries are kept but cannot be verified until the register is online.`}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={online}
          aria-label="Toggle exception register online status"
          onClick={() => onChange(!online)}
          className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400/50 ${
            online ? "border-indigo-400/40 bg-indigo-500" : "border-white/10 bg-slate-700"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              online ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
