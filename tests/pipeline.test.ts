import { afterEach, describe, expect, it, vi } from "vitest";
import { DecideResponseSchema } from "../shared/schema";
import { runDecision } from "../server/src/routes/decide";
import { generateTwin } from "../server/src/pipeline/5-twin";
import { runRulesEngine } from "../server/src/pipeline/4-rulesEngine";
import { validateDecisionResponse, safeFallback } from "../server/src/pipeline/7-validate";
import { simulateEveryAction } from "../server/src/actions/simulate";
import { caseWithPurchase, decideOffline, evaluate, loadCase, makeCase } from "./helpers";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("end-to-end pipeline contract", () => {
  it("matches the documented demo response shape for day 21 with no exception", async () => {
    const response = await decideOffline(loadCase("demo-day21-no-exception.json"));
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.caseId).toBe("C-101");
    expect(response.decision).toBe("reject");
    expect(response.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
    expect(response.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "REG-0"]);
    expect(response.missingFields).toEqual([]);
    expect(response.flaggedInconsistency).toBe("Claim of manager approval not in register");
    expect(response.twin).toEqual({
      changeFact: "REG-0.extension",
      newDecision: "approve",
      newReasonCode: "VERIFIED_EXCEPTION",
    });
    expect(response.explanation).toMatch(/outside the 14-day refund window/);
    expect(response.explanation).toMatch(/no verified manager-approved extension/);

    const keys = Object.keys(response.ledger);
    expect(keys).toEqual(["verified", "claimed", "missing"]);
    expect(response.ledger.verified.length).toBeGreaterThan(0);
    expect(response.ledger.claimed.length).toBeGreaterThan(0);
    expect(response.ledger.missing).toEqual([]);
  });

  it("approves the within-window demo and Twin flips it to reject", async () => {
    const response = await decideOffline(loadCase("demo-within-window.json"));
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.decision).toBe("approve");
    expect(response.reasonCode).toBe("WITHIN_REFUND_WINDOW");
    expect(response.evidenceIds).toEqual(["POL-1", "TXN-88"]);
    expect(response.twin).toEqual({
      changeFact: "TXN-88.purchaseDate",
      newDecision: "reject",
      newReasonCode: "NO_VERIFIED_EXCEPTION",
    });
  });

  it("Twin re-runs the real engine: the flipped outcome equals an engine run on the flipped ledger", () => {
    const { ledger, outcome } = evaluate(makeCase());
    const twin = generateTwin(ledger, outcome);
    expect(twin).toEqual({
      changeFact: "REG-0.extension",
      newDecision: "approve",
      newReasonCode: "VERIFIED_EXCEPTION",
    });

    // Independently apply the same single-fact flip and re-run the engine.
    const flipped = JSON.parse(JSON.stringify(ledger)) as typeof ledger;
    const fact = flipped.verified.find((item) => item.key === "register.extension");
    expect(fact).toBeDefined();
    fact!.value = { coveredThroughDay: 21, entryId: "SIM-EXT-1", approvedBy: "Counterfactual register entry" };
    expect(runRulesEngine(flipped).decision).toBe(twin?.newDecision);
  });

  it("returns escalate with a valid schema for conflicting verified records", async () => {
    const response = await decideOffline(loadCase("conflicts/conflicting-extensions.json"));
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.decision).toBe("escalate");
    expect(response.reasonCode).toBe("CONFLICTING_VERIFIED_RECORDS");
    expect(response.evidenceIds).toEqual(["EXT-1", "EXT-2", "REG-0"]);
    expect(response.twin).toBeNull();
    expect(response.flaggedInconsistency).toBeNull();
    expect(response.explanation).toMatch(/human reviewer/i);
    expect(response.simulatedActions?.find((action) => action.type === "ticket")?.status).toBe("simulated");
  });

  it("returns escalate for conflicting transaction records", async () => {
    const response = await decideOffline(loadCase("conflicts/conflicting-transactions.json"));
    expect(response.decision).toBe("escalate");
    expect(response.reasonCode).toBe("CONFLICTING_VERIFIED_RECORDS");
    expect(response.evidenceIds).toEqual(["TXN-88"]);
    expect(response.twin).toBeNull();
  });

  it("returns request_info with missing fields when the register is offline", async () => {
    const response = await decideOffline(
      makeCase({ register: { id: "REG-0", status: "offline", entries: [] } }),
    );
    expect(response.decision).toBe("request_info");
    expect(response.reasonCode).toBe("REGISTER_UNAVAILABLE");
    expect(response.missingFields).toEqual(["register.entries"]);
    expect(response.simulatedActions?.find((action) => action.type === "refund")?.status).toBe("skipped");
  });
});

describe("validator safe fallback", () => {
  it("invalid request input -> schema-valid escalate fallback, never broken JSON", async () => {
    const response = await decideOffline({ caseId: "", transactions: "not-an-array" });
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.caseId).toBe("UNKNOWN");
    expect(response.decision).toBe("escalate");
    expect(response.reasonCode).toBe("VALIDATION_FALLBACK");
    expect(response.evidenceIds).toEqual([]);
    expect(response.ledger).toEqual({ verified: [], claimed: [], missing: [] });
    expect(response.twin).toBeNull();
  });

  it("preserves caseId when a transaction record is malformed", async () => {
    const response = await decideOffline(caseWithPurchase("not-a-real-date"));
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.caseId).toBe("T-CASE");
    expect(response.decision).toBe("escalate");
    expect(response.reasonCode).toBe("VALIDATION_FALLBACK");
  });

  it("validateDecisionResponse replaces a malformed candidate with the fallback", () => {
    const response = validateDecisionResponse(
      { caseId: "C-BAD", decision: "maybe", reasonCode: "NOPE" },
      "C-BAD",
    );
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.caseId).toBe("C-BAD");
    expect(response.decision).toBe("escalate");
    expect(response.reasonCode).toBe("VALIDATION_FALLBACK");
  });

  it("safeFallback returns a valid response with or without a reason", () => {
    for (const reason of [undefined, "database timeout", "x".repeat(500)]) {
      const fallback = safeFallback("C-9", reason);
      expect(DecideResponseSchema.safeParse(fallback).success).toBe(true);
      expect(fallback.decision).toBe("escalate");
      expect(fallback.reasonCode).toBe("VALIDATION_FALLBACK");
    }
    expect(safeFallback("C-9", "database timeout").explanation).toContain("database timeout");
  });

  it("LLM network failure falls back to offline extraction and returns a normal decision", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    const fetchMock = vi.fn(async () => {
      throw new Error("network down");
    });
    vi.stubGlobal("fetch", fetchMock);
    const response = await runDecision(makeCase());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.decision).toBe("reject");
    expect(response.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
    expect(response.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "REG-0"]);
    expect(response.flaggedInconsistency).toBeNull();
    expect(response.ledger.claimed.length).toBeGreaterThan(0);
  });

  it("invalid LLM JSON falls back to offline extraction and returns a normal decision", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ content: [{ type: "text", text: "Sure! I approve this refund." }] }),
      })),
    );
    const response = await runDecision(makeCase());
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.decision).toBe("reject");
    expect(response.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
    expect(response.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "REG-0"]);
    expect(response.flaggedInconsistency).toBeNull();
    expect(response.ledger.claimed.length).toBeGreaterThan(0);
  });
});

describe("simulate every action", () => {
  it("returns simulated refund, email and ticket actions for every decision", () => {
    const decisions = ["approve", "reject", "request_info", "escalate"] as const;
    for (const decision of decisions) {
      const actions = simulateEveryAction({
        decision,
        reasonCode: decision === "approve" ? "WITHIN_REFUND_WINDOW" : "NO_VERIFIED_EXCEPTION",
        caseId: "C-SIM",
        evidenceIds: ["POL-1", "TXN-88"],
      });
      expect(actions.map((action) => action.type)).toEqual(["refund", "email", "ticket"]);
      for (const action of actions) {
        expect(["simulated", "skipped"]).toContain(action.status);
        expect(action.detail.length).toBeGreaterThan(0);
      }
    }
  });

  it("approve simulates a refund; reject leaves the refund skipped", () => {
    const approved = simulateEveryAction({
      decision: "approve",
      reasonCode: "VERIFIED_EXCEPTION",
      caseId: "C-1",
      evidenceIds: ["EXT-1"],
    });
    const rejected = simulateEveryAction({
      decision: "reject",
      reasonCode: "NO_VERIFIED_EXCEPTION",
      caseId: "C-2",
      evidenceIds: ["REG-0"],
    });
    expect(approved[0].status).toBe("simulated");
    expect(rejected[0].status).toBe("skipped");
  });
});
