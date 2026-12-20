import { describe, expect, it } from "vitest";
import { DecideResponseSchema } from "../shared/schema";
import { heuristicExtractClaims } from "../server/src/pipeline/2-extractClaims";
import { decideOffline, evaluate, loadCase } from "./helpers";

const noExceptionCase = loadCase("pairs/a-register-no-exception.json");
const extensionCase = loadCase("pairs/a-register-extension.json");
const offlineCase = loadCase("pairs/b-register-offline.json");

describe("paired cases - same wording, different verified facts", () => {
  it("uses identical customer wording and extracts identical claims in all three cases", () => {
    expect(noExceptionCase.message).toBe(extensionCase.message);
    expect(noExceptionCase.message).toBe(offlineCase.message);

    const a = heuristicExtractClaims(noExceptionCase.message);
    const b = heuristicExtractClaims(extensionCase.message);
    const c = heuristicExtractClaims(offlineCase.message);
    expect(a).toEqual(b);
    expect(a).toEqual(c);
    expect(a.some((claim) => claim.type === "manager_approval")).toBe(true);
  });

  it("A1: register online with no exception -> reject", async () => {
    const response = await decideOffline(noExceptionCase);
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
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
    expect(response.ledger.missing).toEqual([]);
    expect(response.ledger.claimed.length).toBeGreaterThan(0);
    expect(response.ledger.verified.every((fact) => fact.source !== "message")).toBe(true);
  });

  it("A2: adding a verified register extension flips the decision to approve", async () => {
    const response = await decideOffline(extensionCase);
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.decision).toBe("approve");
    expect(response.reasonCode).toBe("VERIFIED_EXCEPTION");
    expect(response.evidenceIds).toEqual(["POL-1", "POL-2", "TXN-88", "EXT-1"]);
    expect(response.missingFields).toEqual([]);
    expect(response.flaggedInconsistency).toBeNull();
    expect(response.twin).toEqual({
      changeFact: "REG-0.extension",
      newDecision: "reject",
      newReasonCode: "NO_VERIFIED_EXCEPTION",
    });

    const extensionFact = response.ledger.verified.find((fact) => fact.key === "register.extension");
    expect(extensionFact?.evidenceId).toBe("EXT-1");
    expect(extensionFact?.value).toMatchObject({ coveredThroughDay: 21, entryId: "EXT-1" });

    const approvalClaim = response.ledger.claimed.find((fact) =>
      fact.statement.includes("manager_approval") || fact.label.includes("manager approval"),
    );
    expect(approvalClaim).toBeDefined();
  });

  it("B: register offline -> request_info with missing register entries", async () => {
    const response = await decideOffline(offlineCase);
    expect(DecideResponseSchema.safeParse(response).success).toBe(true);
    expect(response.decision).toBe("request_info");
    expect(response.reasonCode).toBe("REGISTER_UNAVAILABLE");
    expect(response.evidenceIds).toEqual(["POL-1", "TXN-88", "REG-0"]);
    expect(response.missingFields).toEqual(["register.entries"]);
    expect(response.twin).toEqual({
      changeFact: "REG-0.status",
      newDecision: "reject",
      newReasonCode: "NO_VERIFIED_EXCEPTION",
    });
    expect(response.ledger.missing.some((fact) => fact.key === "missing.register")).toBe(true);
  });

  it("only the verified register/extension facts differ between A1 and A2", () => {
    const a = evaluate(noExceptionCase);
    const b = evaluate(extensionCase);

    expect(a.outcome.decision).not.toBe(b.outcome.decision);
    expect(a.ledger.claimed).toEqual(b.ledger.claimed);

    const pick = (ledger: typeof a.ledger) =>
      Object.fromEntries(
        ledger.verified
          .filter((fact) => fact.key !== "register.extension" && fact.key !== "case.conflict")
          .map((fact) => [fact.key, { value: fact.value, evidenceId: fact.evidenceId }]),
      );
    expect(pick(a.ledger)).toEqual(pick(b.ledger));

    const extA = a.ledger.verified.find((fact) => fact.key === "register.extension");
    const extB = b.ledger.verified.find((fact) => fact.key === "register.extension");
    expect(extA?.value).toBe(false);
    expect(extB?.value).toMatchObject({ coveredThroughDay: 21 });
  });
});
