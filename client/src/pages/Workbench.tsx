import { useEffect, useRef, useState } from "react";
import { decideCase, fetchCases } from "../api/client";
import CaseInput from "../components/CaseInput";
import DecisionCard from "../components/DecisionCard";
import LedgerPanel from "../components/LedgerPanel";
import ReviewerNote from "../components/ReviewerNote";
import TwinView from "../components/TwinView";
import type { CaseFile, DecideRequest, DecideResponse } from "../types";

const FALLBACK_CASE: DecideRequest = {
  caseId: "C-101",
  policy: { policyId: "POL-REFUND-14", windowDays: 14, exceptionEnabled: true },
  requestDate: "2026-03-22",
  transactions: [
    {
      id: "TXN-88",
      orderId: "ORD-2041",
      customerId: "CUST-17",
      item: "Trailhead Hiking Boots",
      amount: 148,
      currency: "USD",
      purchaseDate: "2026-03-01",
    },
  ],
  register: { id: "REG-0", status: "online", entries: [] },
  message:
    "Hi, I'd like a refund for order TXN-88. I bought the boots 21 days ago. I know the refund window is 14 days, but a manager approved an extension for me — Dana Whitfield said it was fine. Please process the refund.",
};

function cloneCase(input: DecideRequest): DecideRequest {
  return JSON.parse(JSON.stringify(input)) as DecideRequest;
}

function LoadingPanel() {
  return (
    <div className="space-y-5" aria-live="polite" aria-busy="true">
      <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-xl">
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <svg className="h-4 w-4 animate-spin text-indigo-300" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
          </svg>
          Extracting claims, building the ledger, and running the rules engine…
        </div>
        <div className="mt-5 space-y-3">
          <div className="h-3 w-1/3 animate-pulse rounded bg-white/10" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-white/5" />
          <div className="h-24 animate-pulse rounded-xl bg-white/5" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-44 animate-pulse rounded-2xl border border-white/10 bg-slate-900/40" />
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-slate-900/30 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
        </svg>
      </div>
      <h2 className="mt-4 text-base font-medium text-slate-200">No decision yet</h2>
      <p className="mt-1 max-w-sm text-sm text-slate-400">
        Edit the case or choose a sample, then <span className="text-slate-200">Run decision</span>{" "}
        to build the evidence ledger and get a cited outcome.
      </p>
    </div>
  );
}

export default function Workbench() {
  const [cases, setCases] = useState<CaseFile[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [caseInput, setCaseInput] = useState<DecideRequest | null>(null);
  const [response, setResponse] = useState<DecideResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const booted = useRef(false);
  const requestSeq = useRef(0);

  async function runInput(input: DecideRequest) {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const result = await decideCase(input);
      if (seq !== requestSeq.current) return;
      setResponse(result);
    } catch (err) {
      if (seq !== requestSeq.current) return;
      setResponse(null);
      setError(err instanceof Error ? err.message : "The decision request failed.");
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;

    void (async () => {
      try {
        const list = await fetchCases();
        setCases(list);
        const initial = list.find((item) => item.key === "demo-day21-no-exception") ?? list[0];
        if (initial) {
          const data = cloneCase(initial.data);
          setSelectedKey(initial.key);
          setCaseInput(data);
          await runInput(data);
          return;
        }
        setCaseInput(cloneCase(FALLBACK_CASE));
        setLoading(false);
      } catch {
        setCaseInput(cloneCase(FALLBACK_CASE));
        setError("Could not reach the TruthLedger API. Make sure the server is running on port 3001.");
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelectCase(key: string) {
    const found = cases.find((item) => item.key === key);
    if (!found) return;
    const data = cloneCase(found.data);
    setSelectedKey(key);
    setCaseInput(data);
    setResponse(null);
    setError(null);
    void runInput(data);
  }

  function handleInputChange(next: DecideRequest) {
    setCaseInput(next);
    setResponse(null);
    setError(null);
  }

  function handleSubmit() {
    if (caseInput && !loading) void runInput(caseInput);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-0">
        <div className="absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute right-[-120px] top-1/3 h-[320px] w-[320px] rounded-full bg-sky-500/10 blur-[100px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at top, black 20%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at top, black 20%, transparent 70%)",
          }}
        />
      </div>

      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/30 bg-gradient-to-br from-indigo-500/30 to-sky-500/10 text-indigo-200 shadow-glow">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4.5 6v5.25c0 4.35 3.1 8.4 7.5 9.75 4.4-1.35 7.5-5.4 7.5-9.75V6L12 3Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2.1 2.1L15.3 9.9" />
              </svg>
            </div>
            <div>
              <div className="text-base font-semibold tracking-tight text-white">TruthLedger</div>
              <div className="text-[11px] text-slate-400">Evidence-first decisions</div>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-[11px] font-medium text-slate-400 sm:flex">
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
              LLM extracts claims
            </span>
            <svg className="h-3.5 w-3.5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
            <span className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-indigo-200">
              Rules decide
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1400px] px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            Evidence-first decision engine
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Case in. Verified evidence. <span className="text-indigo-300">Decision out.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            TruthLedger separates what the customer claims from what official records prove. A
            deterministic rules engine decides from verified facts only — then the Twin flips one
            fact to show what would change the outcome.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] xl:grid-cols-[440px_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-[76px]">
            {caseInput ? (
              <CaseInput
                cases={cases}
                selectedKey={selectedKey}
                value={caseInput}
                loading={loading}
                onChange={handleInputChange}
                onSelectCase={handleSelectCase}
                onSubmit={handleSubmit}
              />
            ) : (
              <div className="h-[760px] animate-pulse rounded-2xl border border-white/10 bg-slate-900/60" />
            )}
          </div>

          <div className="min-w-0 space-y-5" aria-live="polite">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9.303 3.376c.866 1.5-.217 3.374-1.948 3.374H4.697c-1.73 0-2.814-1.874-1.948-3.374L10.051 3.378c.866-1.5 3.032-1.5 3.898 0l7.354 12.748ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                <div>
                  <div className="font-medium">Request failed</div>
                  <div className="mt-0.5 text-rose-200/80">{error}</div>
                </div>
              </div>
            )}

            {loading && !response ? (
              <LoadingPanel />
            ) : response ? (
              <div className={`space-y-5 transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
                <DecisionCard response={response} />
                <TwinView twin={response.twin} decision={response.decision} />
                <LedgerPanel ledger={response.ledger} />
                <ReviewerNote explanation={response.explanation} />
              </div>
            ) : (
              <EmptyState />
            )}
          </div>
        </div>

        <footer className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-white/5 pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center">
          <span>TruthLedger — verified facts in, deterministic decision out.</span>
          <span className="font-mono">LLM = claim extraction · Rules = decision · Validator = safe fallback</span>
        </footer>
      </main>
    </div>
  );
}
