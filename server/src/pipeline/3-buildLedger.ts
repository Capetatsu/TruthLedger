import type { Claim, Fact, Ledger, RegisterEntry, Transaction } from "../../../shared/types";
import type { IngestedCase } from "./1-ingest";

export interface ConflictInfo {
  type: "transaction" | "register";
  statement: string;
  evidenceIds: string[];
}

export interface VerifiedExtension {
  coveredThroughDay: number;
  entryId: string;
  approvedBy?: string;
}

export interface BuildLedgerResult {
  ledger: Ledger;
  flaggedInconsistency: string | null;
  conflict: ConflictInfo | null;
  extension: VerifiedExtension | null;
}

function utcDay(iso: string): number {
  const date = new Date(iso);
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000);
}

function daysBetween(purchaseDate: string, requestDate: string): number {
  return utcDay(requestDate) - utcDay(purchaseDate);
}

function activeMatchingExtensions(
  entries: RegisterEntry[],
  transaction: Transaction,
): RegisterEntry[] {
  return entries.filter((entry) => {
    if (entry.type !== "refund_extension") return false;
    if ((entry.status ?? "active") !== "active") return false;
    if (entry.transactionId && entry.transactionId === transaction.id) return true;
    if (entry.orderId && transaction.orderId && entry.orderId === transaction.orderId) return true;
    return false;
  });
}

function claimLabel(type: Claim["type"]): string {
  switch (type) {
    case "refund_request":
      return "Customer requests a refund";
    case "manager_approval":
      return "Claim: manager approval";
    case "extension":
      return "Claim: refund extension";
    case "within_window":
      return "Claim: within refund window";
    case "transaction_reference":
      return "Claim: transaction reference";
    default:
      return "Customer statement";
  }
}

function claimStatement(claim: Claim): string {
  let statement = `Customer claims: "${claim.text}"`;
  if (claim.approvedBy) statement += ` (named approver: ${claim.approvedBy})`;
  if (claim.claimedDay !== null && claim.claimedDay !== undefined) {
    statement += ` (claimed day: ${claim.claimedDay})`;
  }
  if (claim.claimedCoveredThroughDay !== null && claim.claimedCoveredThroughDay !== undefined) {
    statement += ` (claimed coverage through day: ${claim.claimedCoveredThroughDay})`;
  }
  return statement;
}

function transactionConflict(transactions: Transaction[]): ConflictInfo | null {
  const groups = new Map<string, Transaction[]>();
  for (const transaction of transactions) {
    const group = groups.get(transaction.id) ?? [];
    group.push(transaction);
    groups.set(transaction.id, group);
  }

  for (const [id, group] of groups) {
    if (group.length < 2) continue;
    const first = group[0];
    const dateDisagrees = group.some((txn) => utcDay(txn.purchaseDate) !== utcDay(first.purchaseDate));
    const amountDisagrees = group.some((txn) => txn.amount !== first.amount);
    if (dateDisagrees || amountDisagrees) {
      const field = dateDisagrees ? "purchase date" : "amount";
      const values = Array.from(
        new Set(
          group.map((txn) =>
            dateDisagrees ? txn.purchaseDate : String(txn.amount ?? "unspecified"),
          ),
        ),
      );
      return {
        type: "transaction",
        statement: `Verified transaction records for ${id} disagree on ${field} (${values.join(" vs ")}).`,
        evidenceIds: [id],
      };
    }
  }
  return null;
}

function flaggedInconsistencyFor(params: {
  claims: Claim[];
  transaction: Transaction | null;
  requestDate: string;
  register: IngestedCase["register"];
  extension: VerifiedExtension | null;
  conflict: ConflictInfo | null;
  windowDays: number;
}): string | null {
  const { claims, transaction, requestDate, register, extension, conflict, windowDays } = params;
  if (conflict) {
    // The verified records themselves disagree; the explanation escalates on
    // that conflict rather than labelling the customer's claim inconsistent.
    return null;
  }
  const parts: string[] = [];

  const approvalClaim = claims.find(
    (claim) => claim.type === "manager_approval" || claim.type === "extension",
  );
  if (approvalClaim) {
    if (!transaction) {
      parts.push("Claim of manager approval cannot be checked without a transaction record");
    } else if (register.status === "online" && !extension) {
      parts.push("Claim of manager approval not in register");
    } else if (approvalClaim.approvedBy && extension?.approvedBy) {
      const claimed = approvalClaim.approvedBy.trim().toLowerCase();
      const recorded = extension.approvedBy.trim().toLowerCase();
      if (claimed !== recorded) {
        parts.push(
          `Claimed approver "${approvalClaim.approvedBy}" does not match register entry ${extension.entryId}`,
        );
      }
    }
  }

  if (
    transaction &&
    claims.some((claim) => claim.type === "within_window") &&
    daysBetween(transaction.purchaseDate, requestDate) > windowDays
  ) {
    parts.push("Claim of purchase within the refund window contradicts the transaction record");
  }

  return parts.length > 0 ? parts.join("; ") : null;
}

/**
 * Stage 3 - tag every fact as verified, claimed or missing.
 * Only verified facts are ever read by the rules engine.
 */
export function buildLedger(caseData: IngestedCase, claims: Claim[]): BuildLedgerResult {
  const { policy, transactions, register, requestDate } = caseData;
  const verified: Fact[] = [];
  const missing: Fact[] = [];
  const claimed: Fact[] = claims.map((claim) => ({
    id: claim.id,
    key: "claim",
    label: claimLabel(claim.type),
    value: claim.text,
    statement: claimStatement(claim),
    status: "claimed" as const,
    source: "message" as const,
    evidenceId: "MSG",
  }));

  // Policy facts are always verified.
  verified.push({
    id: "POL-1.windowDays",
    key: "policy.windowDays",
    label: "Refund window",
    value: policy.windowDays,
    statement: `Refunds must be requested within ${policy.windowDays} days of purchase (POL-1, ${policy.policyId}).`,
    status: "verified",
    source: "policy",
    evidenceId: "POL-1",
  });
  verified.push({
    id: "POL-2.exceptionEnabled",
    key: "policy.exceptionEnabled",
    label: "Exception rule",
    value: policy.exceptionEnabled,
    statement: policy.exceptionEnabled
      ? "An active, manager-approved refund extension recorded in the exception register can authorize a refund outside the refund window (POL-2)."
      : "The refund policy exception rule is disabled (POL-2).",
    status: "verified",
    source: "policy",
    evidenceId: "POL-2",
  });
  verified.push({
    id: "CASE.requestDate",
    key: "case.requestDate",
    label: "Request date",
    value: requestDate,
    statement: `This refund request was received on ${requestDate}.`,
    status: "verified",
    source: "case",
    evidenceId: "CASE",
  });

  if (transactions.length === 0) {
    missing.push({
      id: "MISSING.transaction",
      key: "missing.transaction",
      label: "Transaction record",
      value: null,
      statement: "No verified transaction record was supplied for this case.",
      status: "missing",
      source: "none",
      evidenceId: null,
    });
    return {
      ledger: { verified, claimed, missing },
      flaggedInconsistency: flaggedInconsistencyFor({
        claims,
        transaction: null,
        requestDate,
        register,
        extension: null,
        conflict: null,
        windowDays: policy.windowDays,
      }),
      conflict: null,
      extension: null,
    };
  }

  const transaction = transactions[0];
  verified.push({
    id: `${transaction.id}.purchaseDate`,
    key: "txn.purchaseDate",
    label: "Purchase date",
    value: transaction.purchaseDate,
    statement: `Verified purchase date for ${transaction.id} is ${transaction.purchaseDate}.`,
    status: "verified",
    source: "transaction",
    evidenceId: transaction.id,
  });
  if (transaction.orderId) {
    verified.push({
      id: `${transaction.id}.orderId`,
      key: "txn.orderId",
      label: "Order reference",
      value: transaction.orderId,
      statement: `${transaction.id} belongs to order ${transaction.orderId}.`,
      status: "verified",
      source: "transaction",
      evidenceId: transaction.id,
    });
  }
  if (transaction.item) {
    verified.push({
      id: `${transaction.id}.item`,
      key: "txn.item",
      label: "Item",
      value: transaction.item,
      statement: `${transaction.id} is for "${transaction.item}".`,
      status: "verified",
      source: "transaction",
      evidenceId: transaction.id,
    });
  }
  if (transaction.amount !== undefined) {
    verified.push({
      id: `${transaction.id}.amount`,
      key: "txn.amount",
      label: "Amount",
      value: transaction.amount,
      statement: `Verified amount for ${transaction.id} is ${transaction.amount} ${transaction.currency ?? ""}`.trim() + ".",
      status: "verified",
      source: "transaction",
      evidenceId: transaction.id,
    });
  }

  // Register status is always a verified fact when a transaction exists.
  verified.push({
    id: `${register.id}.status`,
    key: "register.status",
    label: "Exception register",
    value: register.status,
    statement:
      register.status === "online"
        ? `Exception register ${register.id} is online and verified.`
        : `Exception register ${register.id} is offline; extension entries cannot be verified.`,
    status: "verified",
    source: "register",
    evidenceId: register.id,
  });

  let conflict: ConflictInfo | null = transactionConflict(transactions);
  let extension: VerifiedExtension | null = null;

  if (register.status === "offline") {
    missing.push({
      id: "MISSING.register.entries",
      key: "missing.register",
      label: "Exception register entries",
      value: null,
      statement: `Register ${register.id} is offline. Extension entries for ${transaction.id} could not be checked.`,
      status: "missing",
      source: "register",
      evidenceId: register.id,
    });
  } else {
    const matching = activeMatchingExtensions(register.entries, transaction);

    if (!conflict) {
      const incomplete = matching.find((entry) => entry.coveredThroughDay === undefined);
      const distinctCoverage = new Set(
        matching
          .map((entry) => entry.coveredThroughDay)
          .filter((value): value is number => value !== undefined),
      );

      if (incomplete) {
        conflict = {
          type: "register",
          statement: `Register entry ${incomplete.id} is an active refund extension but does not record a coveredThroughDay.`,
          evidenceIds: [incomplete.id, register.id],
        };
      } else if (distinctCoverage.size > 1) {
        const sorted = [...matching].sort((a, b) => a.id.localeCompare(b.id));
        conflict = {
          type: "register",
          statement: `Active register entries for ${transaction.id} disagree on coverage: ${sorted
            .map((entry) => `${entry.id} covers through day ${entry.coveredThroughDay}`)
            .join(", ")}.`,
          evidenceIds: [...sorted.map((entry) => entry.id), register.id],
        };
      }
    }

    if (conflict) {
      // No single extension can be treated as verified while records disagree.
    } else if (matching.length > 0) {
      const chosen = [...matching].sort((a, b) => {
        const coverageDiff = (b.coveredThroughDay ?? 0) - (a.coveredThroughDay ?? 0);
        return coverageDiff !== 0 ? coverageDiff : a.id.localeCompare(b.id);
      })[0];
      const coveredThroughDay = chosen.coveredThroughDay as number;
      extension = {
        coveredThroughDay,
        entryId: chosen.id,
        approvedBy: chosen.approvedBy,
      };
      verified.push({
        id: `${register.id}.extension`,
        key: "register.extension",
        label: "Verified refund extension",
        value: {
          coveredThroughDay,
          entryId: chosen.id,
          approvedBy: chosen.approvedBy ?? null,
        },
        statement: `Register entry ${chosen.id} records a manager-approved refund extension for ${transaction.id}${
          chosen.approvedBy ? ` approved by ${chosen.approvedBy}` : ""
        }, covering through day ${coveredThroughDay}.`,
        status: "verified",
        source: "register",
        evidenceId: chosen.id,
      });
    } else {
      verified.push({
        id: `${register.id}.extension`,
        key: "register.extension",
        label: "No verified refund extension",
        value: false,
        statement: `Register ${register.id} contains no active manager-approved refund extension for ${transaction.id}.`,
        status: "verified",
        source: "register",
        evidenceId: register.id,
      });
    }
  }

  if (conflict) {
    const conflictInfo = conflict;
    verified.push({
      id: "CASE.conflict",
      key: "case.conflict",
      label: "Conflicting verified records",
      value: {
        type: conflictInfo.type,
        statement: conflictInfo.statement,
        evidenceIds: conflictInfo.evidenceIds,
      },
      statement: conflictInfo.statement,
      status: "verified",
      source: conflictInfo.type === "register" ? "register" : "transaction",
      evidenceId: conflictInfo.evidenceIds[0] ?? null,
    });
  }

  return {
    ledger: { verified, claimed, missing },
    flaggedInconsistency: flaggedInconsistencyFor({
      claims,
      transaction,
      requestDate,
      register,
      extension,
      conflict,
      windowDays: policy.windowDays,
    }),
    conflict,
    extension,
  };
}
