import type { Fact, Ledger, Twin } from "../../../shared/types";
import { deriveEngineFacts, runRulesEngine, type RulesOutcome } from "./4-rulesEngine";

/**
 * Stage 5 - Counterfactual Twin.
 *
 * Copies the ledger, flips ONE verified fact, and re-runs the exact same
 * rules engine. It can never invent a decision the engine would not produce.
 */

function cloneLedger(ledger: Ledger): Ledger {
  return JSON.parse(JSON.stringify(ledger)) as Ledger;
}

function findVerified(ledger: Ledger, key: string): Fact | undefined {
  return ledger.verified.find((fact) => fact.key === key && fact.status === "verified");
}

function shiftDays(iso: string, deltaDays: number): string {
  const date = new Date(iso);
  const dayMs = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return new Date(dayMs + deltaDays * 86_400_000).toISOString().slice(0, 10);
}

export function generateTwin(ledger: Ledger, outcome: RulesOutcome): Twin | null {
  const trace = outcome.trace;
  const regId = trace.registerId;
  const txnId = trace.transactionId;

  const finish = (nextLedger: Ledger, changeFact: string): Twin | null => {
    const next = runRulesEngine(nextLedger);
    if (next.decision === outcome.decision) return null;
    return {
      changeFact,
      newDecision: next.decision,
      newReasonCode: next.reasonCode,
    };
  };

  switch (outcome.reasonCode) {
    case "WITHIN_REFUND_WINDOW": {
      // Move the verified purchase date just outside the window (and beyond
      // any extension coverage) so the same engine must reject.
      if (!trace.requestDate || !trace.windowDays || !txnId) return null;
      const coverage = trace.extension?.coveredThroughDay ?? 0;
      const targetDays = Math.max(trace.windowDays + 1, coverage + 1);
      const next = cloneLedger(ledger);
      const purchaseFact = findVerified(next, "txn.purchaseDate");
      if (!purchaseFact) return null;
      const newPurchaseDate = shiftDays(trace.requestDate, -targetDays);
      purchaseFact.value = newPurchaseDate;
      purchaseFact.statement = `Counterfactual verified purchase date for ${txnId} is ${newPurchaseDate} (day ${targetDays}).`;
      return finish(next, `${txnId}.purchaseDate`);
    }

    case "NO_VERIFIED_EXCEPTION": {
      // Add a verified register extension that covers the request day.
      if (!trace.extension && !regId) return null;
      const facts = deriveEngineFacts(ledger);
      if (!facts.exceptionEnabled) return null;
      const days = trace.daysSincePurchase;
      if (days === undefined) return null;

      const next = cloneLedger(ledger);
      const extensionFact = findVerified(next, "register.extension");
      if (!extensionFact) return null;
      extensionFact.value = {
        coveredThroughDay: days,
        entryId: "SIM-EXT-1",
        approvedBy: "Counterfactual register entry",
      };
      extensionFact.statement = `Counterfactual: register ${regId} records verified extension SIM-EXT-1 for ${txnId}, covering through day ${days}.`;
      extensionFact.evidenceId = "SIM-EXT-1";
      return finish(next, `${regId}.extension`);
    }

    case "EXTENSION_DOES_NOT_COVER": {
      // Extend the existing verified extension so it reaches the request day.
      const days = trace.daysSincePurchase;
      if (days === undefined) return null;
      const next = cloneLedger(ledger);
      const extensionFact = findVerified(next, "register.extension");
      if (!extensionFact || typeof extensionFact.value !== "object" || extensionFact.value === null) {
        return null;
      }
      const current = extensionFact.value as Record<string, unknown>;
      extensionFact.value = { ...current, coveredThroughDay: days };
      extensionFact.statement = `Counterfactual: register entry ${String(
        current.entryId ?? "SIM-EXT-1",
      )} covers through day ${days}.`;
      return finish(next, `${regId}.extension`);
    }

    case "VERIFIED_EXCEPTION": {
      // Remove the verified extension from the register snapshot.
      if (!regId) return null;
      const next = cloneLedger(ledger);
      const extensionFact = findVerified(next, "register.extension");
      if (!extensionFact) return null;
      extensionFact.value = false;
      extensionFact.statement = `Counterfactual: register ${regId} contains no active manager-approved refund extension for ${txnId}.`;
      extensionFact.evidenceId = regId;
      return finish(next, `${regId}.extension`);
    }

    case "REGISTER_UNAVAILABLE": {
      // Bring the register online. With no verified entry, the claim fails.
      if (!regId) return null;
      const next = cloneLedger(ledger);
      const statusFact = findVerified(next, "register.status");
      if (!statusFact) return null;
      statusFact.value = "online";
      statusFact.statement = `Counterfactual: register ${regId} is online and verified.`;
      return finish(next, `${regId}.status`);
    }

    default:
      return null;
  }
}
