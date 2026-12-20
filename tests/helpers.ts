import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Claim, DecideRequest, DecideResponse, Ledger, RegisterEntry } from "../shared/types";
import { ingest, type IngestedCase } from "../server/src/pipeline/1-ingest";
import { buildLedger, type BuildLedgerResult } from "../server/src/pipeline/3-buildLedger";
import { runRulesEngine, type RulesOutcome } from "../server/src/pipeline/4-rulesEngine";
import { heuristicExtractClaims } from "../server/src/pipeline/2-extractClaims";
import { runDecision } from "../server/src/routes/decide";

export { heuristicExtractClaims };

const testsDir = path.dirname(fileURLToPath(import.meta.url));
export const CASES_DIR = path.resolve(testsDir, "../cases");

export function loadCase(relativePath: string): DecideRequest {
  return JSON.parse(fs.readFileSync(path.join(CASES_DIR, relativePath), "utf8")) as DecideRequest;
}

export const BASE_MESSAGE =
  "Hi, I'd like a refund for order TXN-88. I bought the boots 21 days ago. Please process the refund.";

export function extensionEntry(overrides: Partial<RegisterEntry> = {}): RegisterEntry {
  return {
    id: "EXT-1",
    transactionId: "TXN-88",
    orderId: "ORD-2041",
    type: "refund_extension",
    status: "active",
    coveredThroughDay: 21,
    approvedBy: "Dana Whitfield",
    recordedAt: "2026-03-20",
    ...overrides,
  };
}

export function makeCase(overrides: Partial<DecideRequest> = {}): DecideRequest {
  const base: DecideRequest = {
    caseId: "T-CASE",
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
    message: BASE_MESSAGE,
  };
  return { ...base, ...overrides };
}

export function caseWithPurchase(purchaseDate: string, overrides: Partial<DecideRequest> = {}): DecideRequest {
  const base = makeCase(overrides);
  const first = base.transactions?.[0];
  if (!first) return base;
  return {
    ...base,
    transactions: [{ ...first, purchaseDate }, ...(base.transactions ?? []).slice(1)],
  };
}

/** Build the ledger and rules outcome synchronously, without any LLM call. */
export function evaluate(input: DecideRequest, claims?: Claim[]): {
  ingested: IngestedCase;
  built: BuildLedgerResult;
  ledger: Ledger;
  outcome: RulesOutcome;
} {
  const ingested = ingest(input);
  const effectiveClaims = claims ?? heuristicExtractClaims(ingested.message);
  const built = buildLedger(ingested, effectiveClaims);
  const outcome = runRulesEngine(built.ledger);
  return { ingested, built, ledger: built.ledger, outcome };
}

/** Run the full API pipeline with the LLM disabled, regardless of env keys. */
export async function decideOffline(input: unknown): Promise<DecideResponse> {
  const previous = process.env.ANTHROPIC_API_KEY;
  process.env.ANTHROPIC_API_KEY = "";
  try {
    return await runDecision(input);
  } finally {
    if (previous === undefined) {
      delete process.env.ANTHROPIC_API_KEY;
    } else {
      process.env.ANTHROPIC_API_KEY = previous;
    }
  }
}
