import { Router } from "express";
import type { DecideResponse } from "../../../shared/types";
import { ingest } from "../pipeline/1-ingest";
import { extractClaims } from "../pipeline/2-extractClaims";
import { buildLedger } from "../pipeline/3-buildLedger";
import { runRulesEngine } from "../pipeline/4-rulesEngine";
import { generateTwin } from "../pipeline/5-twin";
import { explainDecision } from "../pipeline/6-explain";
import { safeFallback, validateDecisionResponse } from "../pipeline/7-validate";
import { simulateEveryAction } from "../actions/simulate";

function errorText(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/\s+/g, " ").slice(0, 240);
}

function caseIdFromRaw(input: unknown): string {
  if (typeof input === "object" && input !== null && "caseId" in input) {
    const value = (input as { caseId?: unknown }).caseId;
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "UNKNOWN";
}

/**
 * Run the complete TruthLedger pipeline for one case.
 *
 * Any thrown error (bad input, LLM failure, invalid LLM JSON, unexpected bug)
 * is converted into the validator's schema-valid escalate fallback.
 */
export async function runDecision(input: unknown): Promise<DecideResponse> {
  const fallbackCaseId = caseIdFromRaw(input);
  try {
    const caseData = ingest(input);
    const { claims } = await extractClaims(caseData.message);
    const built = buildLedger(caseData, claims);
    const outcome = runRulesEngine(built.ledger);
    const twin = generateTwin(built.ledger, outcome);
    const explanation = explainDecision({
      outcome,
      flaggedInconsistency: built.flaggedInconsistency,
    });
    const simulatedActions = simulateEveryAction({
      decision: outcome.decision,
      reasonCode: outcome.reasonCode,
      caseId: caseData.caseId,
      evidenceIds: outcome.evidenceIds,
    });

    const candidate = {
      caseId: caseData.caseId,
      decision: outcome.decision,
      reasonCode: outcome.reasonCode,
      evidenceIds: outcome.evidenceIds,
      missingFields: outcome.missingFields,
      flaggedInconsistency: built.flaggedInconsistency,
      ledger: built.ledger,
      twin,
      explanation,
      simulatedActions,
    };

    return validateDecisionResponse(candidate, caseData.caseId);
  } catch (error) {
    console.error("[TruthLedger] decision pipeline failed:", errorText(error));
    return safeFallback(fallbackCaseId, errorText(error));
  }
}

export const decideRouter = Router();

decideRouter.post("/decide", async (req, res) => {
  const response = await runDecision(req.body as unknown);
  res.status(200).json(response);
});
