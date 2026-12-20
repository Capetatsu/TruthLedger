import type { Decision, ReasonCode, SimulatedAction } from "../../../shared/types";

/**
 * "Simulate every action" - returns what the support workflow WOULD do for a
 * decision (refund, email, ticket). Nothing here performs a real side effect.
 */
export function simulateEveryAction(params: {
  decision: Decision;
  reasonCode: ReasonCode;
  caseId: string;
  evidenceIds: string[];
}): SimulatedAction[] {
  const { decision, reasonCode, caseId, evidenceIds } = params;
  const citations = evidenceIds.length > 0 ? evidenceIds.join(", ") : "no evidence IDs";

  switch (decision) {
    case "approve":
      return [
        {
          type: "refund",
          label: "Issue refund",
          status: "simulated",
          detail: `Simulated refund for ${caseId} (no money moved).`,
        },
        {
          type: "email",
          label: "Send customer email",
          status: "simulated",
          detail: `Simulated approval email for ${caseId}, citing ${citations}.`,
        },
        {
          type: "ticket",
          label: "Close ticket",
          status: "simulated",
          detail: `Simulated ticket closure as approved (${reasonCode}).`,
        },
      ];

    case "reject":
      return [
        {
          type: "refund",
          label: "Issue refund",
          status: "skipped",
          detail: "No refund issued because the decision is reject.",
        },
        {
          type: "email",
          label: "Send customer email",
          status: "simulated",
          detail: `Simulated rejection email for ${caseId}, citing ${citations}.`,
        },
        {
          type: "ticket",
          label: "Close ticket",
          status: "simulated",
          detail: `Simulated ticket closure as rejected (${reasonCode}).`,
        },
      ];

    case "request_info":
      return [
        {
          type: "refund",
          label: "Issue refund",
          status: "skipped",
          detail: "Refund held until missing verification is supplied.",
        },
        {
          type: "email",
          label: "Send customer email",
          status: "simulated",
          detail: `Simulated information request for ${caseId} (${reasonCode}).`,
        },
        {
          type: "ticket",
          label: "Update ticket",
          status: "simulated",
          detail: "Simulated ticket marked pending verification.",
        },
      ];

    case "escalate":
    default:
      return [
        {
          type: "refund",
          label: "Issue refund",
          status: "skipped",
          detail: "Refund held for human review; no automated refund.",
        },
        {
          type: "email",
          label: "Send customer email",
          status: "skipped",
          detail: "No automated customer email until a human reviewer decides.",
        },
        {
          type: "ticket",
          label: "Escalate ticket",
          status: "simulated",
          detail: `Simulated ticket escalation to a human reviewer (${reasonCode}).`,
        },
      ];
  }
}
