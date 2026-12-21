import { motion } from "motion/react";

const LETTERS = "TruthLedger".split("");

/**
 * Full-screen case-file preloader. The parent removes it after ~1.2s; the
 * exit animation wipes the whole sheet upward to reveal the hero.
 */
export default function Preloader() {
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-casepaper"
      initial={{ y: 0 }}
      exit={{ y: "-100%" }}
      transition={{ duration: 0.68, ease: [0.76, 0, 0.24, 1] }}
      aria-hidden="true"
    >
      <div className="w-[min(82vw,560px)]">
        <div className="flex justify-center overflow-hidden pb-2">
          {LETTERS.map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              className="font-display text-[clamp(2.5rem,9vw,5.5rem)] font-medium leading-none tracking-[-0.04em] text-caseink"
              initial={{ y: "115%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                delay: index * 0.035,
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {letter}
            </motion.span>
          ))}
        </div>

        <motion.div
          className="mt-5 h-px w-full origin-left bg-caseink/70"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.58, duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
        />

        <motion.div
          className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-caseink/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.78, duration: 0.3 }}
        >
          <span>Evidence-first</span>
          <span>Case file / 001</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
