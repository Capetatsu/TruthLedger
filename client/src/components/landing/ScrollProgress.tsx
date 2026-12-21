import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** Thin red reading-progress bar pinned above the sticky navigation. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduced = useReducedMotion();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] h-[2px] w-full origin-left bg-stamp"
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
    />
  );
}
