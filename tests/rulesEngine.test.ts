import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { runRulesEngine } from "../server/src/pipeline/4-rulesEngine";
import { buildLedger } from "../server/src/pipeline/3-buildLedger";
import { ingest } from "../server/src/pipeline/1-ingest";
import type { Claim } from "../shared/types";
import { caseWithPurchase, evaluate, extensionEntry, makeCase } from "./helpers";

function withExtensionCoverage(coveredThroughDay: number, extra: Parameters<typeof extensionEntry>[0] = {}) {
  return makeCase({
    register: {
      id: "REG-0",
      status: "online",
      entries: [extensionEntry({ coveredThroughDay, ...extra })],
    },
  });
}

describe("rules engine - refund window branches", () => {
  it("approves when the request is inside the 14-day window", () => {
    const { outcome } = evaluate(caseWithPurchase("2026-03-10"));
    expect(outcome.decision).toBe("approve");
    expect(outcome.reasonCode).toBe("WITHIN_REFUND_WINDOW");
    expect(outcome.evidenceIds).toEqual(["POL-1", "TXN-88"]);
    expect(outcome.missingFields).toEqual([]);
    expect(outcome.trace.daysSincePurchase).toBe(12);
  });

  it("treats day 14 as inside the window (inclusive boundary)", () => {
    const { outcome } = evaluate(caseWithPurchase("2026-03-08"));
    expect(outcome.trace.daysSincePurchase).toBe(14);
    expect(outcome.decision).toBe("approve");
    expect(outcome.reasonCode).toBe("WITHIN_REFUND_WINDOW");
  });

  it("rejects day 15 with no verified exception, citing policy, transaction and register", () => {
    const { outcome } = evaluate(caseWithPurchase("2026-03-07"));
    expect(outcome.trace.daysSincePurchase).toBe(15);
    expect(outcome.decision).toBe("reject");
    expect(outcome.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
    expect(outcome.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "REG-0"]);
    expect(outcome.missingFields).toEqual([]);
  });

  it("rejects the demo day-21 case even when the customer claims manager approval", () => {
    const { outcome, built } = evaluate(makeCase());
    expect(outcome.trace.daysSincePurchase).toBe(21);
    expect(outcome.decision).toBe("reject");
    expect(outcome.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
    expect(outcome.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "REG-0"]);
    expect(built.extension).toBeNull();
    expect(built.ledger.claimed.some((fact) => fact.key === "claim")).toBe(true);
  });

  it("respects a custom policy window from the request policy data", () => {
    const input = caseWithPurchase("2026-03-01", {
      policy: { policyId: "POL-CUSTOM", windowDays: 30, exceptionEnabled: true },
    });
    const { outcome } = evaluate(input);
    expect(outcome.decision).toBe("approve");
    expect(outcome.reasonCode).toBe("WITHIN_REFUND_WINDOW");
    expect(outcome.trace.windowDays).toBe(30);
  });

  it("rejects with EXCEPTION_RULE_DISABLED when the policy disables exceptions", () => {
    const input = caseWithPurchase("2026-03-01", {
      policy: { policyId: "POL-REFUND-14", windowDays: 14, exceptionEnabled: false },
      register: { id: "REG-0", status: "online", entries: [extensionEntry()] },
    });
    const { outcome } = evaluate(input);
    expect(outcome.decision).toBe("reject");
    expect(outcome.reasonCode).toBe("EXCEPTION_RULE_DISABLED");
    expect(outcome.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88"]);
  });
});

describe("rules engine - verified exception branches", () => {
  it("approves when a verified extension covers the request day", () => {
    const { outcome } = evaluate(withExtensionCoverage(21));
    expect(outcome.decision).toBe("approve");
    expect(outcome.reasonCode).toBe("VERIFIED_EXCEPTION");
    expect(outcome.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "EXT-1"]);
    expect(outcome.missingFields).toEqual([]);
  });

  it("rejects when the verified extension stops short of the request day", () => {
    const { outcome } = evaluate(withExtensionCoverage(14));
    expect(outcome.decision).toBe("reject");
    expect(outcome.reasonCode).toBe("EXTENSION_DOES_NOT_COVER");
    expect(outcome.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "EXT-1"]);
  });

  it("ignores revoked extensions", () => {
    const { outcome } = evaluate(withExtensionCoverage(21, { status: "revoked" }));
    expect(outcome.decision).toBe("reject");
    expect(outcome.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
  });

  it("ignores extensions that belong to a different transaction", () => {
    const { outcome } = evaluate(
      withExtensionCoverage(21, { transactionId: "TXN-999", orderId: "ORD-9999" }),
    );
    expect(outcome.decision).toBe("reject");
    expect(outcome.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
  });

  it("matches an extension by orderId when transactionId is absent", () => {
    const entry = extensionEntry({ transactionId: undefined, orderId: "ORD-2041" });
    const { outcome } = evaluate(makeCase({ register: { id: "REG-0", status: "online", entries: [entry] } }));
    expect(outcome.decision).toBe("approve");
    expect(outcome.reasonCode).toBe("VERIFIED_EXCEPTION");
  });
});

describe("rules engine - request_info and escalate branches", () => {
  it("asks for verification when the exception register is offline", () => {
    const { outcome, built } = evaluate(
      makeCase({ register: { id: "REG-0", status: "offline", entries: [] } }),
    );
    expect(outcome.decision).toBe("request_info");
    expect(outcome.reasonCode).toBe("REGISTER_UNAVAILABLE");
    expect(outcome.missingFields).toEqual(["register.entries"]);
    expect(outcome.evidenceIds).toEqual(["POL-1", "TXN-88", "REG-0"]);
    expect(built.ledger.missing.some((fact) => fact.key === "missing.register")).toBe(true);
  });

  it("treats a register without an explicit online status as unavailable", () => {
    const { outcome } = evaluate(makeCase({ register: { entries: [] } }));
    expect(outcome.decision).toBe("request_info");
    expect(outcome.reasonCode).toBe("REGISTER_UNAVAILABLE");
  });

  it("asks for a transaction record when none is supplied", () => {
    const { outcome, built } = evaluate(makeCase({ transactions: [] }));
    expect(outcome.decision).toBe("request_info");
    expect(outcome.reasonCode).toBe("MISSING_TRANSACTION_RECORD");
    expect(outcome.missingFields).toEqual(["transaction"]);
    expect(outcome.evidenceIds).toEqual(["POL-1"]);
    expect(built.ledger.missing.some((fact) => fact.key === "missing.transaction")).toBe(true);
  });

  it("asks for the request date if the verified case request-date fact is absent", () => {
    const input = makeCase();
    const claims: Claim[] = [];
    const built = buildLedger(ingest(input), claims);
    const withoutRequestDate = {
      ...built.ledger,
      verified: built.ledger.verified.filter((fact) => fact.key !== "case.requestDate"),
    };
    const outcome = runRulesEngine(withoutRequestDate);
    expect(outcome.decision).toBe("request_info");
    expect(outcome.reasonCode).toBe("MISSING_REQUEST_DATE");
    expect(outcome.missingFields).toEqual(["requestDate"]);
  });

  it("escalates when two active register entries disagree on coverage", () => {
    const input = makeCase({
      register: {
        id: "REG-0",
        status: "online",
        entries: [
          extensionEntry({ id: "EXT-1", coveredThroughDay: 21 }),
          extensionEntry({ id: "EXT-2", coveredThroughDay: 14, approvedBy: "Marcus Lee" }),
        ],
      },
    });
    const { outcome, built } = evaluate(input);
    expect(outcome.decision).toBe("escalate");
    expect(outcome.reasonCode).toBe("CONFLICTING_VERIFIED_RECORDS");
    expect(outcome.evidenceIds).toEqual(["EXT-1", "EXT-2", "REG-0"]);
    expect(outcome.missingFields).toEqual([]);
    expect(built.conflict?.type).toBe("register");
  });

  it("escalates when duplicate transaction records disagree on purchase date", () => {
    const base = makeCase();
    const first = base.transactions![0];
    const input = makeCase({
      transactions: [first, { ...first, purchaseDate: "2026-03-15" }],
    });
    const { outcome, built } = evaluate(input);
    expect(outcome.decision).toBe("escalate");
    expect(outcome.reasonCode).toBe("CONFLICTING_VERIFIED_RECORDS");
    expect(outcome.evidenceIds).toEqual(["TXN-88"]);
    expect(built.conflict?.type).toBe("transaction");
  });

  it("escalates an impossible timeline where the request predates the purchase", () => {
    const input = caseWithPurchase("2026-03-25");
    const { outcome } = evaluate(input);
    expect(outcome.decision).toBe("escalate");
    expect(outcome.reasonCode).toBe("INCONSISTENT_DATES");
    expect(outcome.evidenceIds).toEqual(["POL-1", "TXN-88"]);
  });
});

describe("rules engine - purity and isolation", () => {
  it("is a pure function: identical verified facts produce identical outcomes", () => {
    const input = makeCase();
    const built = buildLedger(ingest(input), []);
    const first = runRulesEngine(built.ledger);
    const second = runRulesEngine(built.ledger);
    expect(second).toEqual(first);
    expect(built.ledger).toEqual(buildLedger(ingest(input), []).ledger);
  });

  it("never reads the claimed column: adding or removing claims cannot change the outcome", () => {
    const input = makeCase();
    const ingested = ingest(input);
    const noClaims = buildLedger(ingested, []).ledger;
    const hostileClaims: Claim[] = [
      { id: "CLM-1", type: "manager_approval", text: "manager approved it", approvedBy: "CEO" },
      { id: "CLM-2", type: "within_window", text: "still within window" },
    ];
    const withClaims = buildLedger(ingested, hostileClaims).ledger;

    const baseline = runRulesEngine(noClaims);
    expect(runRulesEngine(withClaims)).toEqual({ ...baseline, trace: baseline.trace });
    expect(runRulesEngine({ ...withClaims, claimed: [] })).toEqual(baseline);
  });

  it("ignores LLM/extractor code entirely (import boundary)", () => {
    const testsDir = path.dirname(fileURLToPath(import.meta.url));
    const source = fs.readFileSync(
      path.resolve(testsDir, "../server/src/pipeline/4-rulesEngine.ts"),
      "utf8",
    );
    const imports = source.match(/^import .*$/gm) ?? [];
    expect(imports.length).toBeGreaterThan(0);
    expect(imports.join("\n")).not.toMatch(/llm|extractClaims|2-extractClaims/i);
  });
});
