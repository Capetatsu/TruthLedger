import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

interface MagneticLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  onNavigate?: (path: "/app") => void;
}

export default function MagneticLink({ href, children, className = "", onNavigate }: MagneticLinkProps) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  function handlePointerMove(event: PointerEvent<HTMLAnchorElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * 0.22);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.22);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!onNavigate) return;
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onNavigate("/app");
  }

  return (
    <motion.a
      href={href}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      style={reduced ? undefined : { x: springX, y: springY }}
      className={className}
    >
      {children}
    </motion.a>
  );
}
