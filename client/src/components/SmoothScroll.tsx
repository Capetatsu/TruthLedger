import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";

interface SmoothScrollProps {
  children: ReactNode;
}

/**
 * Lenis smooth scrolling for the whole app. It is never created when the
 * visitor prefers reduced motion, and it is torn down if that preference
 * changes while the page is open.
 */
export default function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    const start = () => {
      if (media.matches || lenis) return;
      lenis = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.2,
      });
    };

    const stop = () => {
      lenis?.destroy();
      lenis = null;
    };

    const onChange = () => {
      if (media.matches) stop();
      else start();
    };

    start();
    media.addEventListener("change", onChange);

    return () => {
      media.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return <>{children}</>;
}
