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
    <div className="rounded-card border border-mist bg-paper p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-medium leading-[1.43] text-ink">Exception register</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-chip border px-2 py-0.5 text-[11px] font-semibold leading-[1.5] ${
                online
                  ? "border-approve-border bg-approve-soft text-approve"
                  : "border-reject-border bg-reject-soft text-reject"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-chip ${online ? "bg-approve" : "bg-reject"}`} />
              {online ? "Online" : "Offline"}
            </span>
          </div>
          <p className="mt-1.5 text-[12px] leading-[1.5] text-graphite">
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
          className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-card border transition-colors focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-paper ${
            online ? "border-ink bg-ink" : "border-mist bg-fog"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-chip transition-transform ${
              online ? "translate-x-6 bg-paper" : "translate-x-1 bg-steel"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
