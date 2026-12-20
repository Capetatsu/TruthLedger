import type { RulesOutcome } from "./4-rulesEngine";

export interface ExplainInput {
  outcome: RulesOutcome;
  flaggedInconsistency: string | null;
}

/**
 * Stage 6 - reviewer explanation. Templated from the rules outcome, never
 * generated freely by an LLM.
 */
export function explainDecision({ outcome, flaggedInconsistency }: ExplainInput): string {
  const { reasonCode, trace } = outcome;
  const txn = trace.transactionId ?? "The transaction";
  const reg = trace.registerId ?? "REG-0";
  const days = trace.daysSincePurchase;
  const win = trace.windowDays;
  const ext = trace.extension;
  let text: string;

  switch (reasonCode) {
    case "WITHIN_REFUND_WINDOW":
      text = `Approved: ${txn} was purchased ${days} day${days === 1 ? "" : "s"} before the request, within the ${win}-day refund window (POL-1).`;
      break;

    case "NO_VERIFIED_EXCEPTION":
      text = `Rejected: ${txn} was purchased ${days} day${days === 1 ? "" : "s"} before the request, outside the ${win}-day refund window (POL-1). Exception register ${reg} contains no verified manager-approved extension for this transaction, so customer claims of approval do not change the outcome (POL-2).`;
      break;

    case "VERIFIED_EXCEPTION":
      text = `Approved: ${txn} is outside the ${win}-day refund window (day ${days}), but verified register entry ${ext?.entryId ?? "UNKNOWN"} grants a manager-approved extension covering through day ${ext?.coveredThroughDay ?? "?"} (POL-2).`;
      break;

    case "EXTENSION_DOES_NOT_COVER":
      text = `Rejected: ${txn} is on day ${days}, outside the ${win}-day refund window. Verified extension ${ext?.entryId ?? "UNKNOWN"} covers only through day ${ext?.coveredThroughDay ?? "?"}, so it does not authorize this refund (POL-2).`;
      break;

    case "REGISTER_UNAVAILABLE":
      text = `Verification required: ${txn} is on day ${days}, outside the ${win}-day refund window. Register ${reg} is offline, so a claimed extension cannot be verified. Obtain the register entry and re-run the case.`;
      break;

    case "MISSING_TRANSACTION_RECORD":
      text = "Verification required: no verified transaction record was supplied, so the purchase date and refund window cannot be evaluated (POL-1).";
      break;

    case "MISSING_REQUEST_DATE":
      text = "Verification required: the date the refund request was received is missing, so the refund window cannot be calculated (POL-1).";
      break;

    case "CONFLICTING_VERIFIED_RECORDS":
      text = `${trace.conflict?.statement ?? "Verified records conflict."} A human reviewer must resolve the conflict before a refund decision is made.`;
      break;

    case "INCONSISTENT_DATES":
      text = `Escalated: the verified purchase date for ${txn} (${trace.purchaseDate ?? "unknown"}) and the request date (${trace.requestDate ?? "unknown"}) form an inconsistent timeline. A human reviewer must check the records.`;
      break;

    case "EXCEPTION_RULE_DISABLED":
      text = `Rejected: ${txn} is on day ${days}, outside the ${win}-day refund window, and the exception rule is disabled by policy (POL-2).`;
      break;

    case "VALIDATION_FALLBACK":
    default:
      text = "Escalated: the decision pipeline could not produce a validated result. A human reviewer must inspect this case before any action is taken.";
      break;
  }

  if (flaggedInconsistency) {
    text += ` Flagged inconsistency: ${flaggedInconsistency}.`;
  }
  return text;
}
