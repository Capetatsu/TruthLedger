import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import CaseFileVisual from "./CaseFileVisual";
import MobileScene from "./MobileScene";
import Reveal from "./Reveal";
import SmoothAnchor from "./SmoothAnchor";
import { ArrowDown } from "./Icons";

interface Step {
  number: string;
  title: string;
  line: string;
  body: string;
  tags: string[];
}

const STEPS: Step[] = [
  {
    number: "01",
    title: "Ingest",
    line: "Policy + records + customer message",
    body:
      "A refund request, the order record, the 14-day policy, and the exception register enter together. Nothing is trusted yet — the case file is just open.",
    tags: ["POL-1", "TXN-88", "REG-0"],
  },
  {
    number: "02",
    title: "Extract",
    line: "LLM structures customer claims only",
    body:
      "The model reads persuasive language and files it as claims. “Manager approved” becomes a tag to verify, never a fact to act on.",
    tags: ["CLAIM", "manager approved", "day 21"],
  },
  {
    number: "03",
    title: "Build ledger",
    line: "Mark facts: verified / claimed / missing",
    body:
      "Every fact gets a column and a stable ID. Verified records come from the policy, transaction, and register. Claimed facts stay separate. Missing evidence stays missing.",
    tags: ["POL-1", "TXN-88", "REG-0"],
  },
  {
    number: "04",
    title: "Decide",
    line: "Rules engine uses verified facts only",
    body:
      "Claimed cards fade and slide away. The deterministic rules engine reads the Verified column only — no LLM, no wording, no exceptions unless a register record proves one.",
    tags: ["POL-1", "POL-2", "TXN-88"],
  },
  {
    number: "05",
    title: "Explain",
    line: "Return evidence, reason and safe action",
    body:
      "Day 21 is outside the 14-day window and the register has no matching extension. The output cites every ID it relied on: NO_VERIFIED_EXCEPTION, rejected.",
    tags: ["REJECT", "NO_VERIFIED_EXCEPTION", "POL-2"],
  },
  {
    number: "06",
    title: "Counterfactual Twin",
    line: "Flip one verified fact and re-run the same engine",
    body:
      "Change one verified record — an active extension covering day 21 — and the exact same engine flips the stamp to APPROVED / VERIFIED_EXCEPTION. Evidence moved the outcome, not persuasion.",
    tags: ["REG-0.extension", "VERIFIED_EXCEPTION", "APPROVE"],
  },
];

const SCENE_BOUNDS = [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6];

function sceneFromProgress(progress: number): number {
  for (let index = 0; index < SCENE_BOUNDS.length; index += 1) {
    if (progress < SCENE_BOUNDS[index]) return index;
  }
  return STEPS.length - 1;
}

function ProgressRail({ active }: { active: number }) {
  return (
    <div
      className="pointer-events-none absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 border border-hairline bg-casepaper px-3 py-2"
      aria-hidden="true"
    >
      <div className="flex items-center gap-2">
        {STEPS.map((step, index) => (
          <motion.span
            key={step.number}
            className={`h-1.5 w-1.5 rounded-full ${index === active ? "bg-stamp" : "bg-caseink"}`}
            animate={{ scale: index === active ? 1.55 : 1, opacity: index === active ? 1 : 0.28 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>
      <span className="h-4 w-px bg-hairline" />
      <span className="font-mono text-[10px] tabular-nums tracking-[0.08em] text-caseink/70">
        {String(active + 1).padStart(2, "0")} / 06
      </span>
    </div>
  );
}

function DesktopStep({
  step,
  index,
  active,
}: {
  step: Step;
  index: number;
  active: boolean;
}) {
  return (
    <div id={`scene-${index + 1}`} className="flex min-h-[83.333vh] items-center px-6 py-14 lg:px-12 xl:px-20">
      <motion.div
        className="max-w-[520px] border-l-2 border-stamp/60 pl-6 sm:pl-8"
        animate={{ opacity: active ? 1 : 0.24, y: active ? 0 : 14 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-caseink/50">
          <span className="text-stamp">{step.number}</span>
          <span>Scene</span>
          <span className="h-px w-8 bg-hairline" />
          <span>06 total</span>
        </div>
        <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.4rem)] font-medium leading-[0.95] tracking-[-0.035em] text-caseink">
          {step.title}
        </h2>
        <p className="mt-4 font-display text-[22px] leading-[1.2] tracking-[-0.015em] text-caseink/80">
          {step.line}
        </p>
        <p className="mt-4 text-[15px] leading-[1.65] text-caseink/65">{step.body}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {step.tags.map((tag) => (
            <span
              key={tag}
              className="border border-caseink/20 bg-cardpaper px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-caseink/65"
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function StaticSteps({ className = "" }: { className?: string }) {
  return (
    <section className={`border-b border-hairline bg-casepaper py-16 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <Reveal className="max-w-[680px]">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-stamp">
            Case file walkthrough
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,6vw,4rem)] font-medium leading-[1] tracking-[-0.035em] text-caseink">
            Six scenes, one evidence chain.
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-caseink/65">
            Follow the customer message as it becomes claims, a ledger, a decision, and a
            counterfactual. Only verified records ever reach the engine.
          </p>
        </Reveal>

        <ol className="mt-10 space-y-6">
          {STEPS.map((step, index) => (
            <li key={step.number} id={`scene-mobile-${index + 1}`}>
              <Reveal>
                <article className="border border-hairline bg-[#f1ede4] p-4 sm:p-6">
                  <MobileScene scene={index} />
                  <div className="mt-6 border-l-2 border-stamp/60 pl-5 sm:pl-6">
                    <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-caseink/50">
                      <span className="text-stamp">{step.number}</span>
                      <span>Scene</span>
                    </div>
                    <h3 className="mt-3 font-display text-[30px] font-medium leading-[1] tracking-[-0.03em] text-caseink sm:text-[38px]">
                      {step.title}
                    </h3>
                    <p className="mt-2 font-display text-[19px] leading-[1.25] text-caseink/80">
                      {step.line}
                    </p>
                    <p className="mt-3 text-[14px] leading-[1.6] text-caseink/65">{step.body}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {step.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-caseink/20 bg-cardpaper px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-caseink/65"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * 600vh pinned Case File. The left column stays sticky for the entire
 * section; the right column scrolls six full-height text steps past it.
 */
export default function ScrollySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = sceneFromProgress(value);
    setActive((current) => (current === next ? current : next));
  });

  if (reduced) {
    return (
      <div id="case-file">
        <StaticSteps />
      </div>
    );
  }

  return (
    <div id="case-file">
      <section
        ref={sectionRef}
        className="relative hidden h-[600vh] bg-casepaper md:block"
        aria-label="The Case File: six-step evidence walkthrough"
      >
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start px-5 lg:px-10">
          <div className="sticky top-0 flex h-screen items-center justify-center">
            <div className="relative flex h-full w-full items-center justify-center">
              <CaseFileVisual progress={scrollYProgress} />
              <ProgressRail active={active} />
            </div>
          </div>

          <div className="relative">
            {STEPS.map((step, index) => (
              <DesktopStep
                key={step.number}
                step={step}
                index={index}
                active={active === index}
              />
            ))}

            <div className="flex h-screen items-center px-6 lg:px-12 xl:px-20">
              <div className="max-w-[520px] border-l-2 border-caseink/20 pl-6 sm:pl-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-caseink/50">
                  Case file / closed
                </p>
                <h2 className="mt-4 font-display text-[clamp(2.2rem,4.6vw,3.8rem)] font-medium leading-[0.98] tracking-[-0.035em] text-caseink">
                  The evidence stays on the record.
                </h2>
                <p className="mt-4 max-w-[440px] text-[14px] leading-[1.65] text-caseink/60">
                  Six scenes, one chain. Every outcome above cites the policy, transaction, and
                  register records behind it.
                </p>
                <SmoothAnchor
                  href="#stats"
                  className="mt-6 inline-flex items-center gap-2 border-b border-caseink/30 pb-1 text-[13px] font-medium leading-none text-caseink hover:border-caseink focus-visible:border-caseink"
                >
                  Continue to the numbers
                  <ArrowDown className="h-3.5 w-3.5" />
                </SmoothAnchor>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StaticSteps className="md:hidden" />
    </div>
  );
}
