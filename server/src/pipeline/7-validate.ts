import { DecideResponseSchema } from "../../../shared/schema";
import type { DecideResponse } from "../../../shared/types";

/**
 * Stage 7 - schema validation with a safe fallback.
 * If the pipeline produces anything invalid (or throws), the caller returns
 * safeFallback(): a schema-valid "escalate" response instead of broken JSON.
 */

export function safeFallback(caseId: string, reason?: string): DecideResponse {
  const detail = reason?.trim();
  return {
    caseId: caseId || "UNKNOWN",
    decision: "escalate",
    reasonCode: "VALIDATION_FALLBACK",
    evidenceIds: [],
    missingFields: ["pipeline"],
    flaggedInconsistency: null,
    ledger: { verified: [], claimed: [], missing: [] },
    twin: null,
    explanation: detail
      ? `Escalated: the decision pipeline could not produce a validated result (${detail}). A human reviewer must inspect this case before any action is taken.`
      : "Escalated: the decision pipeline could not produce a validated result. A human reviewer must inspect this case before any action is taken.",
    simulatedActions: [],
  };
}

export function validateDecisionResponse(
  candidate: unknown,
  fallbackCaseId = "UNKNOWN",
): DecideResponse {
  const parsed = DecideResponseSchema.safeParse(candidate);
  if (parsed.success) return parsed.data;
  const firstIssue = parsed.error.issues[0];
  const detail = firstIssue
    ? `${firstIssue.path.join(".") || "response"}: ${firstIssue.message}`
    : "schema validation failed";
  return safeFallback(fallbackCaseId, detail);
}
