import type { ReactNode } from "react";
import type { MotionValue } from "motion/react";
import { motion, useTransform } from "motion/react";
import { CheckIcon, LockIcon } from "./Icons";

const STOPS = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1];

interface SheetSpec {
  x: number[];
  y: number[];
  z: number[];
  rotate: number[];
  scale: number[];
  opacity: number[];
}

// Scene states: ingest, extract, ledger, decide, explain, twin. The message
// card sits on top of the stack, then the record cards beneath it.
const SHEETS: SheetSpec[] = [
  {
    x: [0, 0, 128, 220, 220, 220, 220],
    y: [0, 0, -100, -100, -100, -100, -100],
    z: [48, 58, 30, 30, 30, 30, 30],
    rotate: [0, 0, -1, -1, -1, -1, -1],
    scale: [1, 1.02, 0.82, 0.8, 0.8, 0.8, 0.8],
    opacity: [1, 1, 1, 0, 0, 0, 0],
  },
  {
    x: [3, 3, -118, -118, -118, -118, -118],
    y: [6, 6, -95, -95, -95, -95, -95],
    z: [36, 36, 30, 30, 30, 30, 30],
    rotate: [0.4, 0.4, -1, -1, -1, -1, -1],
    scale: [1, 1, 0.82, 0.82, 0.82, 0.82, 0.82],
    opacity: [1, 1, 1, 1, 0, 0, 0],
  },
  {
    x: [6, 6, -118, -118, -118, -118, -118],
    y: [12, 12, 95, 95, 95, 95, 95],
    z: [24, 24, 32, 32, 32, 32, 32],
    rotate: [0.8, 0.8, 1, 1, 1, 1, 1],
    scale: [1, 1, 0.82, 0.82, 0.82, 0.82, 0.82],
    opacity: [1, 1, 1, 1, 0, 0, 0],
  },
  {
    x: [9, 9, 128, 220, 220, 220, 220],
    y: [18, 18, 145, 145, 145, 145, 145],
    z: [12, 12, 32, 32, 32, 32, 32],
    rotate: [1.2, 1.2, 1, 1, 1, 1, 1],
    scale: [1, 1, 0.82, 0.8, 0.8, 0.8, 0.8],
    opacity: [1, 1, 1, 0, 0, 0, 0],
  },
  {
    x: [0, 0, 0, 0, 0, 0, 0],
    y: [0, 0, 0, 0, 0, 0, 0],
    z: [0, 0, 0, 0, 54, 54, 54],
    rotate: [0, 0, 0, 0, 0, 0, 0],
    scale: [1, 1, 1, 1, 1, 1, 1],
    opacity: [0, 0, 0, 0, 1, 1, 1],
  },
];

interface CaseSheetProps {
  index: number;
  progress: MotionValue<number>;
  children: ReactNode;
}

function CaseSheet({ index, progress, children }: CaseSheetProps) {
  const spec = SHEETS[index];
  const x = useTransform(progress, STOPS, spec.x);
  const y = useTransform(progress, STOPS, spec.y);
  const z = useTransform(progress, STOPS, spec.z);
  const rotateZ = useTransform(progress, STOPS, spec.rotate);
  const scale = useTransform(progress, STOPS, spec.scale);
  const opacity = useTransform(progress, STOPS, spec.opacity);

  return (
    <div className="case-layer absolute inset-0 flex items-center justify-center">
      <motion.div
        className="case-sheet pointer-events-none absolute h-[300px] w-[240px] border border-caseink/25 bg-cardpaper p-4 text-caseink"
        style={{ x, y, z, rotateZ, scale, opacity }}
      >
        {children}
      </motion.div>
    </div>
  );
}

function CardHeader({ label, id }: { label: string; id: string }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
      <span>{label}</span>
      <span>{id}</span>
    </div>
  );
}

function ToneChip({
  tone,
  children,
}: {
  tone: "verified" | "claimed" | "missing";
  children: ReactNode;
}) {
  const classes = {
    verified: "border-verified/35 bg-verified/10 text-verified",
    claimed: "border-claimed/35 bg-claimed/10 text-claimed",
    missing: "border-missing/35 bg-missing/10 text-missing",
  } as const;

  return (
    <span className={`inline-flex items-center border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] ${classes[tone]}`}>
      {children}
    </span>
  );
}

interface CaseFileVisualProps {
  progress: MotionValue<number>;
}

/**
 * The pinned "Case File" object. Every scene is driven by the same
 * scrollYProgress motion value; only transforms and opacity change.
 */
export default function CaseFileVisual({ progress }: CaseFileVisualProps) {
  const rotateY = useTransform(progress, STOPS, [0, -40, 0, 0, 0, 180, 180]);
  const rotateX = useTransform(progress, STOPS, [5, 7, 0, 0, -4, 0, 0]);
  const scale = useTransform(progress, STOPS, [0.94, 0.9, 0.9, 1, 1.02, 1, 1]);
  const y = useTransform(progress, STOPS, [10, 0, 0, 0, -6, 0, 0]);

  const underline = useTransform(progress, [0.02, 0.11], [0, 1]);

  const claimsOpacity = useTransform(progress, [0, 0.14, 0.18, 0.28, 0.33, 1], [0, 0, 1, 1, 0, 0]);
  const claimsX = useTransform(progress, [0, 0.18, 0.33], [0, 140, 190]);
  const claimOneY = useTransform(progress, [0, 0.18, 0.33], [0, -48, -54]);
  const claimTwoY = useTransform(progress, [0, 0.18, 0.33], [0, 8, 12]);
  const claimThreeY = useTransform(progress, [0, 0.18, 0.33], [0, 60, 68]);

  const llmOpacity = useTransform(progress, [0, 0.14, 0.18, 0.28, 0.33, 1], [0, 0, 1, 1, 0, 0]);

  const ledgerOpacity = useTransform(progress, [0, 0.3, 0.34, 0.47, 0.5, 1], [0, 0, 1, 1, 0, 0]);
  const lockOpacity = useTransform(progress, [0, 0.47, 0.5, 0.63, 0.667, 1], [0, 0, 1, 1, 0, 0]);
  const lockScale = useTransform(progress, [0, 0.47, 0.5, 0.63, 0.667, 1], [0.9, 0.9, 1, 1, 0.9, 0.9]);

  const stampOpacity = useTransform(progress, [0, 0.65, 0.68, 1], [0, 0, 1, 1]);
  const stampScale = useTransform(progress, [0, 0.66, 0.69, 0.72, 0.75, 0.8, 1], [1.6, 1.6, 1.05, 0.92, 1.04, 1, 1]);
  const stampRotate = useTransform(progress, [0, 0.66, 0.7, 0.74, 0.8, 1], [-14, -14, -7, -5, -8, -8]);

  const chipOne = useTransform(progress, [0, 0.7, 0.73, 1], [0, 0, 1, 1]);
  const chipTwo = useTransform(progress, [0, 0.72, 0.75, 1], [0, 0, 1, 1]);
  const chipThree = useTransform(progress, [0, 0.74, 0.77, 1], [0, 0, 1, 1]);
  const chipFour = useTransform(progress, [0, 0.76, 0.79, 1], [0, 0, 1, 1]);

  return (
    <div className="case-scene relative flex h-full w-full items-center justify-center" aria-hidden="true">
      <motion.div
        className="case-object case-file-object relative h-[470px] w-[350px]"
        style={{ rotateY, rotateX, scale, y }}
      >
        {/* FRONT */}
        <div className="case-face case-front absolute inset-0">
          <motion.div
            className="pointer-events-none absolute inset-x-0 -top-12 z-30 flex items-start justify-between px-2"
            style={{ opacity: ledgerOpacity, z: 120 }}
          >
            <span className="border border-verified/35 bg-verified/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-verified">
              Verified
            </span>
            <span className="border border-claimed/35 bg-claimed/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-claimed">
              Claimed
            </span>
            <span className="border border-missing/35 bg-missing/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-missing">
              Missing
            </span>
          </motion.div>

          <motion.div
            className="pointer-events-none absolute -top-12 right-0 z-30 border border-caseink/20 bg-cardpaper px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-caseink/70"
            style={{ opacity: llmOpacity, z: 120 }}
          >
            LLM: claims only
          </motion.div>

          <CaseSheet index={0} progress={progress}>
            <CardHeader label="Customer message" id="MSG-01" />
            <p className="mt-3 font-display text-[16px] leading-[1.25] tracking-[-0.01em] text-caseink">
              “I bought these 21 days ago. A{" "}
              <span className="relative inline-block">
                manager approved
                <motion.span
                  className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left bg-claimed"
                  style={{ scaleX: underline }}
                />
              </span>{" "}
              an extension.”
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-hairline pt-2">
              <ToneChip tone="claimed">Claim</ToneChip>
              <span className="font-mono text-[8px] text-caseink/45">DAY 21 / 14</span>
            </div>
            <p className="mt-3 text-[10px] leading-[1.45] text-caseink/55">
              A request is not evidence. The claim waits in the ledger until a record proves it.
            </p>
          </CaseSheet>

          <CaseSheet index={1} progress={progress}>
            <CardHeader label="Transaction" id="TXN-88" />
            <p className="mt-3 font-display text-[18px] leading-[1.15] text-caseink">
              Trailhead Hiking Boots
            </p>
            <dl className="mt-3 space-y-1.5 text-[10px] leading-[1.4] text-caseink/65">
              <div className="flex justify-between gap-2">
                <dt>Purchased</dt>
                <dd className="font-mono">2026-03-01</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Amount</dt>
                <dd className="font-mono">$148.00</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Order</dt>
                <dd className="font-mono">ORD-2041</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-hairline pt-2">
              <ToneChip tone="verified">Verified record</ToneChip>
            </div>
          </CaseSheet>

          <CaseSheet index={2} progress={progress}>
            <CardHeader label="Refund policy" id="POL-1" />
            <p className="mt-3 font-display text-[18px] leading-[1.15] text-caseink">
              14-day refund window
            </p>
            <p className="mt-2 text-[10px] leading-[1.45] text-caseink/60">
              Exception rule enabled. A verified register entry can extend coverage.
            </p>
            <div className="mt-4 border-t border-hairline pt-2">
              <ToneChip tone="verified">Verified policy</ToneChip>
            </div>
          </CaseSheet>

          <CaseSheet index={3} progress={progress}>
            <CardHeader label="Exception register" id="REG-0" />
            <p className="mt-3 font-display text-[18px] leading-[1.15] text-caseink">
              No matching extension
            </p>
            <p className="mt-2 text-[10px] leading-[1.45] text-caseink/60">
              The register is online. There is no active entry for TXN-88 covering day 21.
            </p>
            <div className="mt-4 border-t border-hairline pt-2">
              <ToneChip tone="missing">Missing evidence</ToneChip>
            </div>
          </CaseSheet>

          <CaseSheet index={4} progress={progress}>
            <CardHeader label="Decision sheet" id="D-01" />
            <p className="mt-3 font-mono text-[11px] leading-[1.4] text-caseink">
              NO_VERIFIED_EXCEPTION
            </p>
            <div className="mt-3 flex flex-wrap gap-1">
              {["POL-1", "POL-2", "TXN-88", "REG-0"].map((id) => (
                <span key={id} className="border border-caseink/20 bg-casepaper px-1.5 py-0.5 font-mono text-[8px] text-caseink/70">
                  {id}
                </span>
              ))}
            </div>
            <div className="mt-4 border-t border-hairline pt-2">
              <ToneChip tone="missing">Reject</ToneChip>
            </div>
          </CaseSheet>

          {/* Claim tags peel off during Extract */}
          <motion.span
            className="pointer-events-none absolute right-0 top-[28%] z-40 border border-claimed/35 bg-cardpaper px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-claimed"
            style={{ opacity: claimsOpacity, x: claimsX, y: claimOneY, z: 140 }}
          >
            claims refund
          </motion.span>
          <motion.span
            className="pointer-events-none absolute right-0 top-[46%] z-40 border border-claimed/35 bg-cardpaper px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-claimed"
            style={{ opacity: claimsOpacity, x: claimsX, y: claimTwoY, z: 140 }}
          >
            manager approved
          </motion.span>
          <motion.span
            className="pointer-events-none absolute right-0 top-[64%] z-40 border border-claimed/35 bg-cardpaper px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-claimed"
            style={{ opacity: claimsOpacity, x: claimsX, y: claimThreeY, z: 140 }}
          >
            21 days
          </motion.span>

          {/* Decide lock */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex justify-center"
            style={{ opacity: lockOpacity, scale: lockScale, z: 150 }}
          >
            <span className="inline-flex items-center gap-2 border border-caseink/25 bg-cardpaper px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-caseink">
              <LockIcon className="h-3.5 w-3.5" />
              Verified facts only
            </span>
          </motion.div>

          {/* Decision stamp */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-[56%] z-50 flex justify-center"
            style={{ opacity: stampOpacity, scale: stampScale, rotate: stampRotate, z: 160 }}
          >
            <span className="case-stamp border-[3px] border-stamp bg-cardpaper/85 px-4 py-1 text-[36px] font-semibold leading-none text-stamp">
              Rejected
            </span>
          </motion.div>

          <div className="pointer-events-none absolute inset-x-0 bottom-14 z-50 flex justify-center gap-1.5">
            {["POL-1", "POL-2", "TXN-88", "REG-0"].map((id, index) => {
              const opacity = [chipOne, chipTwo, chipThree, chipFour][index];
              return (
                <motion.span
                  key={id}
                  className="border border-caseink/20 bg-cardpaper px-1.5 py-0.5 font-mono text-[8px] text-caseink/70"
                  style={{ opacity, z: 150 }}
                >
                  {id}
                </motion.span>
              );
            })}
          </div>
        </div>

        {/* BACK: Counterfactual Twin */}
        <div className="case-face case-back absolute inset-0">
          <div className="absolute inset-0 flex flex-col border border-caseink/25 bg-cardpaper p-5 text-caseink shadow-[0_18px_44px_rgba(21,25,30,0.12)]">
            <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[8px] uppercase tracking-[0.12em] text-caseink/50">
              <span>Counterfactual Twin</span>
              <span>TWIN-01</span>
            </div>

            <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.14em] text-caseink/45">
              Flip one verified fact
            </p>
            <div className="mt-2 inline-flex w-fit items-center border border-caseink/20 bg-casepaper px-2 py-1 font-mono text-[10px] text-caseink">
              REG-0.extension
            </div>

            <div className="mt-5 border border-verified/30 bg-verified/5 p-3">
              <div className="flex items-center gap-2 text-verified">
                <CheckIcon className="h-4 w-4" />
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Extension: verified</span>
              </div>
              <p className="mt-2 text-[10px] leading-[1.45] text-caseink/60">
                Active register entry covers day 21. The same rules engine now returns approval.
              </p>
            </div>

            <div className="mt-auto flex items-end justify-between gap-3 border-t border-hairline pt-4">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-caseink/45">
                  New outcome
                </div>
                <div className="mt-0.5 font-mono text-[9px] text-caseink/70">VERIFIED_EXCEPTION</div>
              </div>
              <div className="case-stamp rotate-[-6deg] border-[3px] border-verified px-3 py-1 text-[24px] font-semibold leading-none text-verified">
                Approved
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
