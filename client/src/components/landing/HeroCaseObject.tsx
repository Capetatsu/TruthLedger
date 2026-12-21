import type { PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

/**
 * The hero's pinned case file. It is purely decorative and tilts a few degrees
 * toward the pointer; the card stack itself is CSS 3D, not an image.
 */
export default function HeroCaseObject() {
  const reduced = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-9, 9]), {
    stiffness: 120,
    damping: 18,
    mass: 0.5,
  });
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [7, -7]), {
    stiffness: 120,
    damping: 18,
    mass: 0.5,
  });

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function resetTilt() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      className="case-scene relative mx-auto flex h-[360px] w-full max-w-[520px] items-center justify-center sm:h-[500px]"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      aria-hidden="true"
    >
      <div className="absolute left-2 top-4 font-mono text-[10px] uppercase tracking-[0.18em] text-caseink/45 sm:left-6">
        Pinned evidence
      </div>
      <div className="absolute bottom-2 right-2 font-mono text-[10px] uppercase tracking-[0.16em] text-caseink/45 sm:right-4">
        POL-1 · TXN-88 · REG-0
      </div>

      <motion.div
        className="case-object relative h-[300px] w-[240px] sm:h-[390px] sm:w-[310px]"
        style={reduced ? undefined : { rotateX, rotateY }}
      >
        <div
          className="absolute inset-0 border border-hairline bg-[#f0ebdf]"
          style={{ transform: "translateZ(-52px) translate(18px, 24px) rotateZ(3deg)" }}
        />
        <div
          className="absolute inset-0 border border-hairline bg-[#f8f4ea]"
          style={{ transform: "translateZ(-26px) translate(9px, 12px) rotateZ(1.5deg)" }}
        />

        <div className="absolute inset-0 flex flex-col border border-caseink/25 bg-cardpaper p-4 shadow-[0_18px_44px_rgba(21,25,30,0.12)] sm:p-5">
          <div className="flex items-center justify-between border-b border-hairline pb-2 font-mono text-[9px] uppercase tracking-[0.14em] text-caseink/55 sm:text-[10px]">
            <span>Case file</span>
            <span>C-101</span>
          </div>

          <div className="mt-4 flex-1">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-caseink/45">
              Customer message
            </p>
            <p className="mt-2 font-display text-[17px] leading-[1.22] tracking-[-0.01em] text-caseink sm:text-[22px]">
              “I bought these 21 days ago. A{" "}
              <span className="relative inline-block">
                manager approved
                <span className="absolute -bottom-0.5 left-0 h-[2px] w-full bg-claimed" />
              </span>{" "}
              an extension.”
            </p>

            <div className="mt-4 space-y-2 border-t border-hairline pt-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] text-caseink/55">POL-1</span>
                <span className="text-[11px] text-caseink/75">14-day window</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] text-caseink/55">TXN-88</span>
                <span className="text-[11px] text-caseink/75">Day 21 request</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] text-caseink/55">REG-0</span>
                <span className="text-[11px] text-missing">No extension found</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3 border-t border-hairline pt-3">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-caseink/45">
                Reason code
              </div>
              <div className="mt-0.5 font-mono text-[9px] text-caseink/70 sm:text-[10px]">
                NO_VERIFIED_EXCEPTION
              </div>
            </div>
            <div className="case-stamp -rotate-6 border-[2px] border-stamp px-2 py-0.5 text-[15px] font-semibold text-stamp sm:text-[19px]">
              Rejected
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
