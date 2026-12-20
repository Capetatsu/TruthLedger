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
    <div className="space-y-6" aria-live="polite" aria-busy="true">
      <div className="rounded-card border border-mist bg-paper p-6 sm:p-8">
        <div className="flex items-center gap-3 text-[14px] leading-[1.5] text-graphite">
          <svg className="h-4 w-4 animate-spin text-ink" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
          </svg>
          Extracting claims, building the ledger, and running the rules engine…
        </div>
        <div className="mt-5 space-y-3">
          <div className="h-3 w-1/3 animate-pulse rounded-chip bg-fog" />
          <div className="h-3 w-2/3 animate-pulse rounded-chip bg-fog" />
          <div className="h-24 animate-pulse rounded-card border border-mist bg-fog" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-44 animate-pulse rounded-card border border-mist bg-fog" />
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-card border border-dashed border-mist bg-paper px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-card border border-mist bg-fog text-graphite">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
        </svg>
      </div>
      <h2 className="mt-4 text-[16px] font-semibold leading-[1.5] text-ink">No decision yet</h2>
      <p className="mt-1 max-w-sm text-[13px] leading-[1.5] text-graphite">
        Edit the case or choose a sample, then <span className="font-medium text-ink">Run decision</span>{" "}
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

  const activeCaseId = caseInput?.caseId || response?.caseId || "—";

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-20 border-b border-mist bg-paper">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="text-[18px] font-semibold leading-none tracking-[-0.02em] text-ink">
              TruthLedger
            </span>
            <span className="hidden text-[13px] font-medium leading-[1.43] text-graphite sm:inline">
              Evidence-first decisions
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="text-[12px] font-medium leading-[1.5] text-pewter">Case ID</span>
            <span className="inline-flex items-center rounded-chip border border-mist bg-fog px-2.5 py-1 font-mono text-[12px] font-medium leading-none text-ink">
              {activeCaseId}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-[720px]">
          <p className="text-[12px] font-medium leading-[1.5] text-graphite">
            Evidence-first decision engine
          </p>
          <h1 className="mt-2 text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink sm:text-[36px]">
            Case in. Verified evidence. Decision out.
          </h1>
          <p className="mt-3 max-w-[640px] text-[14px] leading-[1.5] text-graphite sm:text-[16px]">
            TruthLedger separates what the customer claims from what official records prove. A
            deterministic rules engine decides from verified facts only — then the Twin flips one
            fact to show what would change the outcome.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-[88px]">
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
              <div className="h-[760px] animate-pulse rounded-card border border-mist bg-fog" />
            )}
          </div>

          <div className="min-w-0 space-y-6" aria-live="polite">
            {error && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-card border border-mist bg-fog px-4 py-3 sm:flex-row sm:items-start sm:gap-3"
              >
                <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-chip border border-reject-border bg-reject-soft px-2 py-0.5 text-[11px] font-semibold leading-[1.5] text-reject">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9.303 3.376c.866 1.5-.217 3.374-1.948 3.374H4.697c-1.73 0-2.814-1.874-1.948-3.374L10.051 3.378c.866-1.5 3.032-1.5 3.898 0l7.354 12.748ZM12 15.75h.007v.008H12v-.008Z" />
                  </svg>
                  Request failed
                </span>
                <p className="text-[13px] leading-[1.5] text-ink sm:pt-0.5">{error}</p>
              </div>
            )}

            {loading && !response ? (
              <LoadingPanel />
            ) : response ? (
              <div className={`space-y-6 transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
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

        <footer className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-mist pt-6 text-[12px] leading-[1.5] text-pewter sm:flex-row sm:items-center">
          <span>TruthLedger — verified facts in, deterministic decision out.</span>
          <span className="font-mono text-[11px]">LLM = claim extraction · Rules = decision · Validator = safe fallback</span>
        </footer>
      </main>
    </div>
  );
}
