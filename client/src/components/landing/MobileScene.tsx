import { CheckIcon, LockIcon } from "./Icons";

interface MobileSceneProps {
  scene: number;
}

function Chip({ children, tone = "neutral" }: { children: string; tone?: "verified" | "claimed" | "missing" | "neutral" }) {
  const classes = {
    verified: "border-verified/35 bg-verified/10 text-verified",
    claimed: "border-claimed/35 bg-claimed/10 text-claimed",
    missing: "border-missing/35 bg-missing/10 text-missing",
    neutral: "border-caseink/20 bg-casepaper text-caseink/70",
  } as const;

  return (
    <span className={`inline-flex border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${classes[tone]}`}>
      {children}
    </span>
  );
}

/**
 * Simple 2D stand-in for the pinned 3D Case File. It is used below 768px and
 * whenever reduced motion is requested.
 */
export default function MobileScene({ scene }: MobileSceneProps) {
  if (scene === 0) {
    return (
      <div className="min-h-[230px] border border-hairline bg-cardpaper p-4" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
          <span>Customer message</span>
          <span>MSG-01</span>
        </div>
        <p className="mt-4 font-display text-[20px] leading-[1.2] text-caseink">
          “I bought these 21 days ago. A{" "}
          <span className="relative inline-block">
            manager approved
            <span className="absolute -bottom-0.5 left-0 h-[2px] w-full bg-claimed" />
          </span>{" "}
          an extension.”
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-hairline pt-2">
          <Chip tone="claimed">Claim</Chip>
          <span className="font-mono text-[9px] text-caseink/45">DAY 21 / 14</span>
        </div>
      </div>
    );
  }

  if (scene === 1) {
    return (
      <div className="min-h-[230px] border border-hairline bg-cardpaper p-4" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
          <span>Extraction</span>
          <span>CLAIMS-03</span>
        </div>
        <div className="mt-4 border border-caseink/20 bg-casepaper px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-caseink/70">
          LLM: claims only
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip tone="claimed">claims refund</Chip>
          <Chip tone="claimed">manager approved</Chip>
          <Chip tone="claimed">21 days</Chip>
        </div>
        <p className="mt-5 border-t border-hairline pt-3 text-[11px] leading-[1.5] text-caseink/55">
          The extractor never decides. It only labels what the customer said.
        </p>
      </div>
    );
  }

  if (scene === 2) {
    return (
      <div className="min-h-[230px] border border-hairline bg-cardpaper p-4" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
          <span>Evidence ledger</span>
          <span>3 COLUMNS</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="border border-verified/30 p-2">
            <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-verified">Verified</div>
            <div className="mt-2 space-y-1 font-mono text-[8px] text-caseink/70">
              <div>POL-1</div>
              <div>TXN-88</div>
            </div>
          </div>
          <div className="border border-claimed/30 p-2">
            <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-claimed">Claimed</div>
            <div className="mt-2 space-y-1 font-mono text-[8px] text-caseink/70">
              <div>MSG-01</div>
              <div>DAY-21</div>
            </div>
          </div>
          <div className="border border-missing/30 p-2">
            <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-missing">Missing</div>
            <div className="mt-2 space-y-1 font-mono text-[8px] text-caseink/70">
              <div>REG-0</div>
              <div>EXT-1</div>
            </div>
          </div>
        </div>
        <p className="mt-4 border-t border-hairline pt-3 text-[11px] leading-[1.5] text-caseink/55">
          Every fact gets a home. Only the Verified column reaches the engine.
        </p>
      </div>
    );
  }

  if (scene === 3) {
    return (
      <div className="min-h-[230px] border border-hairline bg-cardpaper p-4" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
          <span>Rules engine</span>
          <span>LOCKED</span>
        </div>
        <div className="mt-5 flex items-center gap-2 text-caseink">
          <LockIcon className="h-5 w-5" />
          <span className="font-display text-[20px] leading-none">Verified facts only</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip tone="verified">POL-1</Chip>
          <Chip tone="verified">TXN-88</Chip>
          <Chip tone="missing">REG-0 missing</Chip>
        </div>
        <p className="mt-5 border-t border-hairline pt-3 text-[11px] leading-[1.5] text-caseink/55">
          Claimed cards slide away. The engine cannot read them.
        </p>
      </div>
    );
  }

  if (scene === 4) {
    return (
      <div className="min-h-[230px] border border-hairline bg-cardpaper p-4" aria-hidden="true">
        <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
          <span>Decision</span>
          <span>D-01</span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] leading-[1.4] text-caseink">NO_VERIFIED_EXCEPTION</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {["POL-1", "POL-2", "TXN-88", "REG-0"].map((id) => (
                <Chip key={id}>{id}</Chip>
              ))}
            </div>
          </div>
          <div className="case-stamp -rotate-6 border-[2px] border-stamp px-2 py-0.5 text-[17px] font-semibold text-stamp">
            Rejected
          </div>
        </div>
        <p className="mt-5 border-t border-hairline pt-3 text-[11px] leading-[1.5] text-caseink/55">
          Evidence, reason code, and a templated reviewer note come back together.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[230px] border border-hairline bg-cardpaper p-4" aria-hidden="true">
      <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
        <span>Counterfactual Twin</span>
        <span>TWIN-01</span>
      </div>
      <div className="mt-4 inline-flex border border-caseink/20 bg-casepaper px-2 py-1 font-mono text-[9px] text-caseink">
        REG-0.extension
      </div>
      <div className="mt-3 flex items-center gap-2 text-verified">
        <CheckIcon className="h-4 w-4" />
        <span className="font-mono text-[9px] uppercase tracking-[0.1em]">Extension: verified</span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline pt-3">
        <span className="font-mono text-[9px] text-caseink/60">VERIFIED_EXCEPTION</span>
        <div className="case-stamp -rotate-3 border-[2px] border-verified px-2 py-0.5 text-[17px] font-semibold text-verified">
          Approved
        </div>
      </div>
    </div>
  );
}
