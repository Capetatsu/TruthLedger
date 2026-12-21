import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { useLenis } from "lenis/react";

type SmoothAnchorProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: `#${string}`;
};

const ANCHOR_OFFSET = -80;

/** In-page anchor that glides through Lenis, with a reduced-motion jump fallback. */
export default function SmoothAnchor({
  href,
  onClick,
  children,
  ...props
}: SmoothAnchorProps) {
  const lenis = useLenis();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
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

    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;

    event.preventDefault();

    if (lenis) {
      lenis.scrollTo(target, { offset: ANCHOR_OFFSET, duration: 1.2 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY + ANCHOR_OFFSET;
      window.scrollTo(0, Math.max(0, top));
    }

    window.history.replaceState(window.history.state, "", href);
  }

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
