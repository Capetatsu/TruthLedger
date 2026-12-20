import type { MouseEvent } from "react";

interface LandingProps {
  onNavigate?: (path: "/app") => void;
}

const STEPS = [
  { number: "01", title: "Ingest", line: "Policy + records + customer message" },
  { number: "02", title: "Extract", line: "LLM structures customer claims only" },
  { number: "03", title: "Build Ledger", line: "Mark facts: verified / claimed / missing" },
  { number: "04", title: "Decide", line: "Rules engine uses verified facts only" },
  { number: "05", title: "Explain", line: "Return evidence, reason and safe action" },
];

const FEATURES = [
  {
    title: "Evidence IDs on every decision",
    body: "Every outcome cites the policy, transaction, and register records it relied on — with stable evidence IDs and a templated reviewer note.",
  },
  {
    title: "Verified vs claimed ledger",
    body: "Customer claims are tagged in their own column. Only the Verified column reaches the deterministic rules engine.",
  },
  {
    title: "Human escalation for conflicts",
    body: "Contradictory records, missing facts, and failed validation return a safe escalate or request-info outcome for human review.",
  },
];

const STACK = [
  "React",
  "Vite",
  "Tailwind CSS",
  "Express",
  "TypeScript",
  "Zod",
  "Claude (claim extraction)",
  "Vitest",
];

function ArrowRight({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0-6-6m6 6-6 6" />
    </svg>
  );
}

function ArrowDown({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m0 0 6-6m-6 6-6-6" />
    </svg>
  );
}

function handleAppLink(
  event: MouseEvent<HTMLAnchorElement>,
  onNavigate?: (path: "/app") => void,
) {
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

export default function Landing({ onNavigate }: LandingProps) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-mist bg-paper">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            className="rounded-chip text-[18px] font-semibold leading-none tracking-[-0.02em] text-ink focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-paper"
          >
            TruthLedger
          </a>
          <a
            href="/app"
            onClick={(event) => handleAppLink(event, onNavigate)}
            className="inline-flex items-center gap-2 rounded-card border border-mist bg-paper px-4 py-2 text-[14px] font-medium leading-[1.43] text-ink transition-colors hover:bg-fog focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-paper"
          >
            Open workbench
            <ArrowRight />
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="border-b border-mist bg-paper">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-[900px]">
              <p className="text-[12px] font-medium leading-[1.5] text-graphite">
                Evidence-first decision engine
              </p>
              <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] tracking-tight-md text-ink sm:text-[56px] lg:text-[72px] lg:leading-[1] lg:tracking-tight-lg">
                Evidence decides, not persuasion
              </h1>
              <p className="mt-5 max-w-[640px] text-[16px] leading-[1.5] text-graphite sm:text-[20px] sm:leading-[1.4]">
                The LLM extracts what the customer claims. Verified records and deterministic rules
                decide the outcome.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href="/app"
                  onClick={(event) => handleAppLink(event, onNavigate)}
                  className="inline-flex items-center gap-2 rounded-card bg-ember px-4 py-2 text-[16px] font-semibold leading-[1.2] text-paper transition-colors hover:bg-ember/90 focus:outline-none focus:ring-2 focus:ring-ember focus:ring-offset-2 focus:ring-offset-paper"
                >
                  Try the demo
                  <ArrowRight />
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 rounded-card px-1 py-2 text-[14px] font-medium leading-[1.43] text-ink transition-colors hover:text-graphite focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-paper"
                >
                  How it works
                  <ArrowDown />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Five-step row */}
        <section id="how-it-works" className="scroll-mt-16 border-b border-mist bg-fog">
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="max-w-[640px]">
              <p className="text-[12px] font-medium leading-[1.5] text-graphite">How it works</p>
              <h2 className="mt-2 text-[24px] font-semibold leading-[1.33] tracking-tight-xs text-ink sm:text-[36px] sm:leading-[1.21] sm:tracking-tight-sm">
                From customer message to cited decision
              </h2>
              <p className="mt-3 text-[14px] leading-[1.5] text-graphite sm:text-[16px]">
                Five fixed stages separate what the customer claims from what official records
                prove.
              </p>
            </div>

            <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {STEPS.map((step) => (
                <li key={step.title} className="flex flex-col rounded-card border border-mist bg-paper p-6">
                  <span className="inline-flex w-fit items-center rounded-chip border border-mist bg-fog px-2 py-0.5 text-[11px] font-medium leading-[1.5] text-pewter">
                    {step.number}
                  </span>
                  <h3 className="mt-5 text-[20px] font-semibold leading-[1.3] tracking-tight-xs text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.5] text-graphite">{step.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Counterfactual Twin */}
        <section className="border-b border-mist bg-paper">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12 lg:px-8 lg:py-20">
            <div>
              <p className="text-[12px] font-medium leading-[1.5] text-graphite">
                Counterfactual Twin
              </p>
              <h2 className="mt-2 text-[24px] font-semibold leading-[1.33] tracking-tight-xs text-ink sm:text-[36px] sm:leading-[1.21] sm:tracking-tight-sm">
                Flip one verified fact. Re-run the same engine.
              </h2>
              <p className="mt-3 max-w-[520px] text-[14px] leading-[1.5] text-graphite sm:text-[16px]">
                TruthLedger flips one verified fact and re-runs the exact same deterministic rules
                engine to show whether the decision changes. Evidence — not emotional pressure or
                persuasive wording — drives the result.
              </p>
            </div>

            <div className="rounded-card border border-mist bg-paper p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-medium leading-[1.5] text-pewter">
                  Static example
                </span>
                <span className="rounded-chip border border-mist bg-fog px-2 py-0.5 font-mono text-[11px] leading-[1.5] text-graphite">
                  REG-0.extension
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex flex-col gap-3 rounded-card border border-mist bg-fog px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-[14px] font-medium leading-[1.43] text-ink">
                      No verified extension
                    </div>
                    <div className="mt-1 text-[12px] leading-[1.5] text-graphite">
                      Day 21 request · no matching register entry
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                    <span className="inline-flex items-center rounded-chip border border-reject-border bg-reject-soft px-2 py-0.5 text-[11px] font-semibold leading-[1.5] text-reject">
                      REJECT
                    </span>
                    <span className="font-mono text-[10px] leading-[1.5] text-graphite">
                      NO_VERIFIED_EXCEPTION
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 py-0.5 text-[12px] leading-[1.5] text-pewter">
                  <ArrowDown className="h-3.5 w-3.5" />
                  Flip one verified fact
                </div>

                <div className="flex flex-col gap-3 rounded-card border border-mist bg-fog px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-[14px] font-medium leading-[1.43] text-ink">
                      Verified extension covering day 21
                    </div>
                    <div className="mt-1 text-[12px] leading-[1.5] text-graphite">
                      Day 21 request · active register entry
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                    <span className="inline-flex items-center rounded-chip border border-approve-border bg-approve-soft px-2 py-0.5 text-[11px] font-semibold leading-[1.5] text-approve">
                      APPROVE
                    </span>
                    <span className="font-mono text-[10px] leading-[1.5] text-graphite">
                      VERIFIED_EXCEPTION
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 border-t border-mist pt-4 text-[12px] leading-[1.5] text-graphite">
                One verified fact changed. Same policy, same rules engine.
              </p>
            </div>
          </div>
        </section>

        {/* Feature cards */}
        <section className="border-b border-mist bg-fog">
          <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="max-w-[640px]">
              <p className="text-[12px] font-medium leading-[1.5] text-graphite">Why TruthLedger</p>
              <h2 className="mt-2 text-[24px] font-semibold leading-[1.33] tracking-tight-xs text-ink sm:text-[36px] sm:leading-[1.21] sm:tracking-tight-sm">
                Evidence you can inspect at every step
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {FEATURES.map((feature) => (
                <article key={feature.title} className="rounded-card border border-mist bg-paper p-6 sm:p-8">
                  <h3 className="max-w-[260px] text-[20px] font-semibold leading-[1.4] tracking-tight-xs text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-[1.5] text-graphite">{feature.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Tech stack strip */}
        <section className="bg-paper">
          <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 rounded-card border border-mist bg-fog px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
              <span className="shrink-0 text-[12px] font-medium leading-[1.5] text-pewter">
                Tech stack
              </span>
              <ul className="flex flex-wrap gap-2">
                {STACK.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center rounded-chip border border-mist bg-paper px-2.5 py-1 text-[12px] font-medium leading-[1.5] text-graphite"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-abyss">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8 lg:py-16">
          <div className="max-w-[420px]">
            <div className="text-[18px] font-semibold leading-none tracking-[-0.02em] text-paper">
              TruthLedger
            </div>
            <p className="mt-3 text-[14px] leading-[1.5] text-mist">
              Evidence-first refund decision engine for fair, policy-compliant customer support.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-10">
            <div>
              <div className="text-[12px] font-semibold leading-[1.5] text-paper">
                Build principle
              </div>
              <p className="mt-1.5 max-w-[300px] text-[13px] leading-[1.5] text-mist">
                LLM = claim extraction. Rules engine = decision. Validator = safe, structured
                response.
              </p>
            </div>
            <div>
              <div className="text-[12px] font-semibold leading-[1.5] text-paper">Workbench</div>
              <a
                href="/app"
                onClick={(event) => handleAppLink(event, onNavigate)}
                className="mt-1.5 inline-flex items-center gap-2 rounded-chip text-[13px] font-medium leading-[1.5] text-mist underline underline-offset-4 transition-colors hover:text-paper focus:outline-none focus:ring-2 focus:ring-paper focus:ring-offset-2 focus:ring-offset-abyss"
              >
                Open workbench
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-mist/20">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-1.5 px-4 py-5 text-[12px] leading-[1.5] text-mist sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <span>Evidence decides, not persuasion</span>
            <span>LLM extracts claims · deterministic rules decide</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
