import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLenis } from "lenis/react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import HeroCaseObject from "../components/landing/HeroCaseObject";
import MagneticLink from "../components/landing/MagneticLink";
import Preloader from "../components/landing/Preloader";
import Reveal from "../components/landing/Reveal";
import ScrollProgress from "../components/landing/ScrollProgress";
import ScrollySection from "../components/landing/ScrollySection";
import SmoothAnchor from "../components/landing/SmoothAnchor";
import { ArrowDown, ArrowRight } from "../components/landing/Icons";

interface LandingProps {
  onNavigate?: (path: "/app") => void;
}

// The intro plays once per page load, not every time the route comes back.
let introHasPlayed = false;

const PERSUASION_LINES = [
  "manager approved",
  "loyal customer",
  "please make an exception",
  "21 days is basically two weeks",
  "I'll never shop here again",
  "a friend said it was fine",
];

const STATS = [
  {
    value: 48,
    label: "tests",
    note: "Policy rules, extraction fallback, Twin comparisons, and API contracts.",
  },
  {
    value: 4,
    label: "outcomes",
    note: "Approve, reject, request info, or escalate — every one cited to evidence.",
  },
  {
    value: 0,
    label: "decisions made by the LLM",
    note: "The model extracts claims. The deterministic rules engine decides.",
  },
];

function useIntro() {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(() => !reduced && !introHasPlayed);
  const [withIntro] = useState(show);

  useEffect(() => {
    if (!show) return;
    introHasPlayed = true;
    const timer = window.setTimeout(() => setShow(false), 1200);
    return () => window.clearTimeout(timer);
  }, [show]);

  return { show, withIntro, reduced };
}

function Header({ onNavigate }: LandingProps) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 24);
  });

  return (
    <header
      className={`sticky top-0 z-[80] border-b bg-casepaper ${
        scrolled ? "border-hairline" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <a
          href="/"
          className="group inline-flex items-center gap-2.5 text-caseink"
          aria-label="TruthLedger home"
        >
          <span className="block h-2.5 w-2.5 bg-stamp" aria-hidden="true" />
          <span className="font-display text-[21px] font-medium leading-none tracking-[-0.03em]">
            TruthLedger
          </span>
          <span className="hidden font-mono text-[9px] uppercase tracking-[0.16em] text-caseink/45 sm:inline">
            C-101
          </span>
        </a>

        <nav className="flex items-center gap-5 sm:gap-7" aria-label="Primary">
          <SmoothAnchor
            href="#case-file"
            className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-caseink/60 hover:text-caseink focus-visible:text-caseink sm:inline"
          >
            Case file
          </SmoothAnchor>
          <SmoothAnchor
            href="#stats"
            className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-caseink/60 hover:text-caseink focus-visible:text-caseink sm:inline"
          >
            Numbers
          </SmoothAnchor>
          <a
            href="/app"
            onClick={(event) => {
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
            }}
            className="inline-flex items-center gap-2 border border-caseink px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-caseink hover:bg-caseink hover:text-casepaper active:translate-y-px"
          >
            <span className="hidden sm:inline">Open workbench</span>
            <span className="sm:hidden">Workbench</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </nav>
      </div>
    </header>
  );
}

function HeroWord({
  children,
  index,
  withIntro,
  reduced,
  accent = false,
}: {
  children: ReactNode;
  index: number;
  withIntro: boolean;
  reduced: boolean;
  accent?: boolean;
}) {
  return (
    <span className="inline-flex overflow-hidden pb-[0.09em] -mb-[0.09em]">
      <motion.span
        className="relative inline-block text-caseink"
        initial={reduced ? false : { y: "112%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          delay: (withIntro ? 1.02 : 0.06) + index * 0.075,
          duration: 0.72,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
        {accent ? (
          <motion.span
            aria-hidden="true"
            className="absolute -bottom-[0.04em] left-0 h-[0.045em] w-full origin-left bg-stamp"
            initial={reduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              delay: (withIntro ? 1.02 : 0.06) + index * 0.075 + 0.32,
              duration: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        ) : null}
      </motion.span>
    </span>
  );
}

function Hero({
  onNavigate,
  withIntro,
  reduced,
}: LandingProps & { withIntro: boolean; reduced: boolean }) {
  const words = ["Evidence", "decides.", "Not", "persuasion."];

  return (
    <section className="relative overflow-hidden border-b border-hairline bg-casepaper">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-5 pb-14 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-4 lg:px-12 lg:pb-20 lg:pt-16">
        <div className="relative z-10">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-caseink/55">
            <span className="whitespace-nowrap text-stamp">Case file / 001</span>
            <span className="hidden h-px w-10 bg-hairline sm:block" />
            <span className="hidden sm:inline">Evidence-first decisions</span>
          </p>

          <h1 className="mt-6 font-display text-[clamp(3rem,8.6vw,7.4rem)] font-medium leading-[0.92] tracking-[-0.045em] text-caseink">
            <span className="flex flex-wrap gap-x-[0.22em]">
              {words.slice(0, 2).map((word, index) => (
                <HeroWord key={word} index={index} withIntro={withIntro} reduced={reduced}>
                  {word}
                </HeroWord>
              ))}
            </span>
            <span className="mt-[0.02em] flex flex-wrap gap-x-[0.22em]">
              {words.slice(2).map((word, index) => (
                <HeroWord
                  key={word}
                  index={index + 2}
                  withIntro={withIntro}
                  reduced={reduced}
                  accent={word === "persuasion."}
                >
                  {word}
                </HeroWord>
              ))}
            </span>
          </h1>

          <motion.p
            className="mt-7 max-w-[540px] text-[16px] leading-[1.6] text-caseink/65 sm:text-[18px] sm:leading-[1.55]"
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: withIntro ? 1.28 : 0.28,
              duration: 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            The model reads what the customer claims — and nothing more. Verified records and a
            deterministic rules engine decide the outcome, with every evidence ID on the record.
          </motion.p>

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4"
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: withIntro ? 1.4 : 0.38,
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <MagneticLink
              href="/app"
              onNavigate={onNavigate}
              className="inline-flex items-center gap-2.5 bg-stamp px-5 py-3 text-[14px] font-medium leading-none text-casepaper hover:bg-caseink active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-caseink"
            >
              Try the live demo
              <ArrowRight className="h-4 w-4" />
            </MagneticLink>

            <SmoothAnchor
              href="#case-file"
              className="group inline-flex items-center gap-2 border-b border-caseink/30 pb-1 text-[13px] font-medium leading-none text-caseink hover:border-caseink focus-visible:border-caseink"
            >
              Follow the case file
              <ArrowDown className="h-3.5 w-3.5 group-hover:translate-y-0.5" />
            </SmoothAnchor>
          </motion.div>

          <motion.p
            className="mt-8 font-mono text-[9px] uppercase tracking-[0.16em] text-caseink/45"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: withIntro ? 1.55 : 0.5, duration: 0.5 }}
          >
            LLM extracts claims · deterministic rules decide
          </motion.p>
        </div>

        <div className="relative -mx-2 sm:mx-0">
          <HeroCaseObject />
        </div>
      </div>
    </section>
  );
}

function PersuasionMarquee() {
  return (
    <section aria-label="Persuasion bounce" className="overflow-hidden border-b border-hairline bg-casepaper">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.18em] sm:px-8 lg:px-12">
        <span className="text-caseink/55">Persuasion bounce</span>
        <span className="text-stamp">Evidence stays</span>
      </div>

      <div className="persuasion-marquee-shell overflow-hidden border-y border-caseink bg-caseink py-4 text-casepaper">
        <p className="sr-only">
          Persuasive phrases bounce off the evidence ledger. Only verified records reach the
          decision.
        </p>
        <div className="persuasion-marquee-track" aria-hidden="true">
          {[false, true].map((clone) => (
            <div
              key={String(clone)}
              className="persuasion-marquee-group"
              data-clone={clone ? "true" : "false"}
            >
              {PERSUASION_LINES.map((line, index) => (
                <span key={`${line}-${clone}`} className="inline-flex shrink-0 items-center">
                  <span className="persuasion-bob mx-5 font-display text-[clamp(1.5rem,3.3vw,2.5rem)] font-medium italic leading-none tracking-[-0.02em] sm:mx-8">
                    “{line}”
                  </span>
                  <span
                    className={`mr-5 h-1.5 w-1.5 shrink-0 rotate-45 sm:mr-8 ${
                      index % 2 === 0 ? "bg-stamp" : "bg-casepaper/40"
                    }`}
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CountUp({ target, reduced }: { target: number; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const count = useMotionValue(reduced ? target : 0);
  const [display, setDisplay] = useState(reduced ? target : 0);

  useMotionValueEvent(count, "change", (latest) => {
    setDisplay(Math.round(latest));
  });

  useEffect(() => {
    if (reduced) {
      count.set(target);
      setDisplay(target);
      return;
    }
    if (!inView) return;

    const controls = animate(count, target, {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [count, inView, reduced, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

function Stats({ reduced }: { reduced: boolean }) {
  return (
    <section id="stats" className="border-b border-hairline bg-casepaper">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[620px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stamp">
              Measured, not marketed
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,5.4vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.04em] text-caseink">
              The numbers behind the case file.
            </h2>
          </div>
          <p className="max-w-[300px] text-[14px] leading-[1.6] text-caseink/60">
            A small, inspectable system: every rule covered by tests, every outcome cited, every
            decision outside the model.
          </p>
        </Reveal>

        <dl className="mt-12 grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-casepaper p-6 sm:p-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-caseink/50">
                {stat.label}
              </dt>
              <dd className="mt-5 font-display text-[clamp(3.5rem,7vw,5.5rem)] font-medium leading-[0.85] tracking-[-0.05em] text-caseink">
                <CountUp target={stat.value} reduced={reduced} />
              </dd>
              <p className="mt-5 border-t border-hairline pt-4 text-[12px] leading-[1.55] text-caseink/55">
                {stat.note}
              </p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function FinalCta({ onNavigate }: LandingProps) {
  return (
    <section className="border-b border-hairline bg-casepaper">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-28">
        <Reveal>
          <div className="relative overflow-hidden border border-caseink/25 bg-cardpaper p-6 sm:p-10 lg:p-16">
            <div
              className="pointer-events-none absolute right-4 top-4 hidden border border-stamp/50 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-stamp sm:block lg:right-8 lg:top-8"
              aria-hidden="true"
            >
              Case file / open
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stamp">
              Live demo
            </p>
            <h2 className="mt-4 max-w-[760px] font-display text-[clamp(2.5rem,6.4vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.045em] text-caseink">
              Cross-examine the evidence.
            </h2>
            <p className="mt-5 max-w-[560px] text-[15px] leading-[1.65] text-caseink/65 sm:text-[17px]">
              Open the workbench, run a case, and inspect the ledger, the reason code, and the
              Counterfactual Twin side by side. Then flip one verified fact and watch the same
              engine change its mind.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <MagneticLink
                href="/app"
                onNavigate={onNavigate}
                className="inline-flex items-center gap-2.5 bg-caseink px-5 py-3 text-[14px] font-medium leading-none text-casepaper hover:bg-stamp active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-caseink"
              >
                Try the live demo
                <ArrowRight className="h-4 w-4" />
              </MagneticLink>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-caseink/45">
                Ten case files · no signup
              </span>
            </div>

            <div
              className="pointer-events-none absolute -bottom-8 -right-2 hidden font-display text-[110px] font-semibold leading-none tracking-[-0.06em] text-caseink/[0.04] sm:block lg:right-6"
              aria-hidden="true"
            >
              C-101
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer({ onNavigate }: LandingProps) {
  return (
    <footer className="bg-caseink text-casepaper/70">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:items-start lg:justify-between lg:px-12 lg:py-16">
        <div className="max-w-[420px]">
          <div className="flex items-center gap-2.5 text-casepaper">
            <span className="block h-2.5 w-2.5 bg-stamp" aria-hidden="true" />
            <span className="font-display text-[21px] font-medium leading-none tracking-[-0.03em]">
              TruthLedger
            </span>
          </div>
          <p className="mt-4 text-[13px] leading-[1.6] text-casepaper/55">
            Evidence-first refund decisions for fair, policy-compliant customer support. Claims are
            extracted. Records are checked. Rules decide.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-12">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-casepaper/40">
              Build principle
            </div>
            <p className="mt-2 max-w-[280px] text-[12px] leading-[1.6] text-casepaper/60">
              LLM = claim extraction. Rules engine = decision. Validator = safe, structured
              response.
            </p>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-casepaper/40">
              Workbench
            </div>
            <a
              href="/app"
              onClick={(event) => {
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
              }}
              className="mt-2 inline-flex items-center gap-2 border-b border-casepaper/25 pb-0.5 text-[13px] font-medium leading-none text-casepaper/80 hover:border-casepaper hover:text-casepaper focus-visible:border-casepaper"
            >
              Open workbench
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-casepaper/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1.5 px-5 py-5 font-mono text-[9px] uppercase tracking-[0.14em] text-casepaper/40 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <span>Evidence decides, not persuasion</span>
          <span>LLM extracts claims · deterministic rules decide</span>
        </div>
      </div>
    </footer>
  );
}

export default function Landing({ onNavigate }: LandingProps) {
  const { show, withIntro, reduced } = useIntro();
  const isReduced = reduced ?? false;
  const lenis = useLenis();

  const navigate = useCallback(
    (next: "/app") => {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      onNavigate?.(next);
    },
    [lenis, onNavigate],
  );

  // Each route entry starts at the top immediately.
  useEffect(() => {
    if (!lenis) return;
    lenis.scrollTo(0, { immediate: true });
  }, [lenis]);

  // Pause scrolling while the intro preloader is on screen, release when it ends.
  useEffect(() => {
    if (!lenis) return;
    if (show) lenis.stop();
    else lenis.start();
  }, [lenis, show]);

  useEffect(() => {
    if (!lenis) return;
    return () => lenis.start();
  }, [lenis]);

  return (
    <div className="min-h-screen bg-casepaper font-sans text-caseink antialiased">
      <AnimatePresence>{show ? <Preloader /> : null}</AnimatePresence>
      <ScrollProgress />
      <Header onNavigate={navigate} />
      <main>
        <Hero onNavigate={navigate} withIntro={withIntro} reduced={isReduced} />
        <ScrollySection />
        <PersuasionMarquee />
        <Stats reduced={isReduced} />
        <FinalCta onNavigate={navigate} />
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}
