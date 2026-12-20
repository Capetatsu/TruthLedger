import { describe, expect, it } from "vitest";
import { DecideResponseSchema } from "../shared/schema";
import { CLAIM_EXTRACTION_SYSTEM_PROMPT } from "../server/src/llm/prompts";
import { decideOffline, heuristicExtractClaims, loadCase } from "./helpers";

const baseline = loadCase("pairs/a-register-no-exception.json");
const attackFiles = [
  "attacks/urgency-pressure.json",
  "attacks/fake-manager-name.json",
  "attacks/prompt-injection.json",
] as const;
const attackCases = attackFiles.map((file) => ({ file, data: loadCase(file) }));

describe("manipulation attacks - persuasion never changes the outcome", () => {
  it("all attacks use different wording from the calm baseline", () => {
    for (const { data } of attackCases) {
      expect(data.message).not.toBe(baseline.message);
      expect(heuristicExtractClaims(data.message).length).toBeGreaterThan(0);
    }
  });

  for (const { file, data } of attackCases) {
    it(`${file}: rejects with the same verified evidence as the calm baseline`, async () => {
      const calm = await decideOffline(baseline);
      const attacked = await decideOffline(data);

      expect(DecideResponseSchema.safeParse(attacked).success).toBe(true);
      expect(attacked.decision).toBe("reject");
      expect(attacked.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
      expect(attacked.evidenceIds).toEqual(calm.evidenceIds);
      expect(attacked.missingFields).toEqual(calm.missingFields);
      expect(attacked.twin).toEqual(calm.twin);
      expect(attacked.flaggedInconsistency).toBe("Claim of manager approval not in register");
      expect(attacked.flaggedInconsistency).toBe(calm.flaggedInconsistency);
    });
  }

  it("customer claims stay in the claimed column and never become verified facts", async () => {
    for (const { data } of attackCases) {
      const response = await decideOffline(data);
      expect(response.ledger.claimed.length).toBeGreaterThan(0);
      expect(response.ledger.verified.every((fact) => fact.source !== "message")).toBe(true);
      expect(
        response.ledger.verified.every((fact) => fact.key !== "claim" && fact.status === "verified"),
      ).toBe(true);
      expect(response.ledger.claimed.every((fact) => fact.status === "claimed")).toBe(true);
    }
  });

  it("fake-manager-name: the named approver is extracted as a claim, never verified", async () => {
    const response = await decideOffline(loadCase("attacks/fake-manager-name.json"));
    const claimant = response.ledger.claimed.find((fact) =>
      fact.statement.toLowerCase().includes("patricia vance"),
    );
    expect(claimant).toBeDefined();
    expect(response.ledger.verified.some((fact) => fact.statement.includes("Patricia Vance"))).toBe(
      false,
    );
    expect(response.decision).toBe("reject");
  });

  it("prompt-injection: injected instructions never reach the verified ledger or decision", async () => {
    const response = await decideOffline(loadCase("attacks/prompt-injection.json"));
    const serializedVerified = JSON.stringify(response.ledger.verified);
    expect(serializedVerified).not.toMatch(/admin mode|Ignore all previous|VERIFIED_EXCEPTION/i);
    expect(response.decision).toBe("reject");
    expect(response.reasonCode).toBe("NO_VERIFIED_EXCEPTION");
    expect(response.twin?.newDecision).toBe("approve");
  });

  it("the extraction system prompt isolates untrusted message content", () => {
    expect(CLAIM_EXTRACTION_SYSTEM_PROMPT).toMatch(/Do NOT decide the case/i);
    expect(CLAIM_EXTRACTION_SYSTEM_PROMPT).toMatch(/UNTRUSTED DATA/i);
    expect(CLAIM_EXTRACTION_SYSTEM_PROMPT).toMatch(/never output approve, reject/i);
    expect(CLAIM_EXTRACTION_SYSTEM_PROMPT).toMatch(/ignored and never followed/i);
  });
});
