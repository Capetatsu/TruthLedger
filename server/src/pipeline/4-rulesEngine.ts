import type { Decision, Ledger, ReasonCode, RulesDecision } from "../../../shared/types";
import { REASON_CODES } from "../policy/reasonCodes";

/**
 * Stage 4 - deterministic rules engine.
 *
 * Pure function over the ledger's VERIFIED facts only. It never reads the
 * claimed column, never imports an LLM or extractor, and has no I/O.
 */

export interface EngineExtension {
  coveredThroughDay: number;
  entryId: string;
  approvedBy?: string;
}

export interface EngineConflict {
  type: string;
  statement: string;
  evidenceIds: string[];
}

export interface EngineFacts {
  windowDays: number;
  exceptionEnabled: boolean;
  transaction: { id: string; purchaseDate: string } | null;
  requestDate: string | null;
  register: {
    id: string;
    status: "online" | "offline";
    extension: EngineExtension | null;
  };
  conflict: EngineConflict | null;
}

export interface RulesTrace {
  daysSincePurchase?: number;
  windowDays?: number;
  transactionId?: string | null;
  registerId?: string | null;
  requestDate?: string | null;
  purchaseDate?: string | null;
  registerStatus?: "online" | "offline";
  extension?: EngineExtension | null;
  conflict?: EngineConflict | null;
}

export interface RulesOutcome extends RulesDecision {
  trace: RulesTrace;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function utcDay(iso: string): number {
  const date = new Date(iso);
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000);
}

function readExtension(value: unknown): EngineExtension | null {
  if (!isRecord(value)) return null;
  const covered = value.coveredThroughDay;
  const entryId = value.entryId;
  if (typeof covered !== "number" || typeof entryId !== "string") return null;
  return {
    coveredThroughDay: covered,
    entryId,
    approvedBy: typeof value.approvedBy === "string" ? value.approvedBy : undefined,
  };
}

function readConflict(value: unknown): EngineConflict | null {
  if (!isRecord(value)) return null;
  const statement = typeof value.statement === "string" ? value.statement : "Verified records conflict.";
  const type = typeof value.type === "string" ? value.type : "unknown";
  const evidenceIds = Array.isArray(value.evidenceIds)
    ? value.evidenceIds.filter((id): id is string => typeof id === "string")
    : [];
  return { type, statement, evidenceIds };
}

/** Build the decision view from the ledger's verified column only. */
export function deriveEngineFacts(ledger: Ledger): EngineFacts {
  const verified = ledger.verified;
  const byKey = (key: string) => verified.find((fact) => fact.key === key && fact.status === "verified");

  const windowFact = byKey("policy.windowDays");
  const exceptionFact = byKey("policy.exceptionEnabled");
  const purchaseFact = byKey("txn.purchaseDate");
  const requestFact = byKey("case.requestDate");
  const registerStatusFact = byKey("register.status");
  const extensionFact = byKey("register.extension");
  const conflictFact = byKey("case.conflict");

  const transaction =
    purchaseFact && typeof purchaseFact.value === "string"
      ? {
          id: purchaseFact.evidenceId ?? purchaseFact.id.replace(/\.purchaseDate$/, ""),
          purchaseDate: purchaseFact.value,
        }
      : null;

  const registerId =
    registerStatusFact?.evidenceId ??
    (registerStatusFact ? registerStatusFact.id.replace(/\.status$/, "") : "REG-0");

  return {
    windowDays: typeof windowFact?.value === "number" ? windowFact.value : Number.NaN,
    exceptionEnabled: exceptionFact?.value === true,
    transaction,
    requestDate: requestFact && typeof requestFact.value === "string" ? requestFact.value : null,
    register: {
      id: registerId,
      status: registerStatusFact?.value === "online" ? "online" : "offline",
      extension: readExtension(extensionFact?.value),
    },
    conflict: readConflict(conflictFact?.value),
  };
}

function makeOutcome(
  decision: Decision,
  reasonCode: ReasonCode,
  evidenceIds: string[],
  missingFields: string[],
  trace: RulesTrace,
): RulesOutcome {
  return { decision, reasonCode, evidenceIds, missingFields, trace };
}

/**
 * The whole decision logic. Same verified facts in, same decision out.
 */
export function runRulesEngine(ledger: Ledger): RulesOutcome {
  const facts = deriveEngineFacts(ledger);
  const regId = facts.register.id;
  const txnId = facts.transaction?.id ?? null;

  const trace: RulesTrace = {
    windowDays: facts.windowDays,
    transactionId: txnId,
    registerId: regId,
    requestDate: facts.requestDate,
    purchaseDate: facts.transaction?.purchaseDate ?? null,
    registerStatus: facts.register.status,
    extension: facts.register.extension,
    conflict: facts.conflict,
  };

  // 0. Verified records disagree -> human review.
  if (facts.conflict) {
    return makeOutcome(
      "escalate",
      REASON_CODES.CONFLICTING_VERIFIED_RECORDS,
      [...new Set(facts.conflict.evidenceIds)],
      [],
      trace,
    );
  }

  // 1. Need a verified transaction record.
  if (!facts.transaction) {
    return makeOutcome(
      "request_info",
      REASON_CODES.MISSING_TRANSACTION_RECORD,
      ["POL-1"],
      ["transaction"],
      trace,
    );
  }

  // 2. Need the request date and a valid policy window.
  if (!facts.requestDate) {
    return makeOutcome(
      "request_info",
      REASON_CODES.MISSING_REQUEST_DATE,
      ["POL-1", facts.transaction.id],
      ["requestDate"],
      trace,
    );
  }

  const purchaseMs = Date.parse(facts.transaction.purchaseDate);
  const requestMs = Date.parse(facts.requestDate);
  if (Number.isNaN(purchaseMs) || Number.isNaN(requestMs) || !Number.isFinite(facts.windowDays)) {
    return makeOutcome(
      "escalate",
      REASON_CODES.INCONSISTENT_DATES,
      ["POL-1", facts.transaction.id],
      [],
      trace,
    );
  }

  const days = utcDay(facts.requestDate) - utcDay(facts.transaction.purchaseDate);
  trace.daysSincePurchase = days;

  // 3. Impossible timeline (request before purchase) -> human review.
  if (days < 0) {
    return makeOutcome(
      "escalate",
      REASON_CODES.INCONSISTENT_DATES,
      ["POL-1", facts.transaction.id],
      [],
      trace,
    );
  }

  // 4. Inside the refund window -> approve.
  if (days <= facts.windowDays) {
    return makeOutcome(
      "approve",
      REASON_CODES.WITHIN_REFUND_WINDOW,
      ["POL-1", facts.transaction.id],
      [],
      trace,
    );
  }

  // 5. Outside the window: exception rule must be enabled by policy.
  if (!facts.exceptionEnabled) {
    return makeOutcome(
      "reject",
      REASON_CODES.EXCEPTION_RULE_DISABLED,
      ["POL-1", "POL-2", facts.transaction.id],
      [],
      trace,
    );
  }

  // 6. Exception requires a verifiable register entry.
  if (facts.register.status !== "online") {
    return makeOutcome(
      "request_info",
      REASON_CODES.REGISTER_UNAVAILABLE,
      ["POL-1", facts.transaction.id, regId],
      ["register.entries"],
      trace,
    );
  }

  // 7. Register is online: no verified extension -> reject.
  if (!facts.register.extension) {
    return makeOutcome(
      "reject",
      REASON_CODES.NO_VERIFIED_EXCEPTION,
      ["POL-1", "POL-2", facts.transaction.id, regId],
      [],
      trace,
    );
  }

  // 8. Verified extension exists but does not reach the request day.
  if (facts.register.extension.coveredThroughDay < days) {
    return makeOutcome(
      "reject",
      REASON_CODES.EXTENSION_DOES_NOT_COVER,
      ["POL-1", "POL-2", facts.transaction.id, facts.register.extension.entryId],
      [],
      trace,
    );
  }

  // 9. Verified extension covers the request day -> approve.
  return makeOutcome(
    "approve",
    REASON_CODES.VERIFIED_EXCEPTION,
    ["POL-1", "POL-2", facts.transaction.id, facts.register.extension.entryId],
    [],
    trace,
  );
}
