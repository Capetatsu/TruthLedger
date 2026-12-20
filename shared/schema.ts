import { z } from "zod";

/* -------------------------------------------------------------------------- */
/*  Decisions & reason codes                                                   */
/* -------------------------------------------------------------------------- */

export const DECISION_VALUES = ["reject", "approve", "request_info", "escalate"] as const;
export const DecisionSchema = z.enum(DECISION_VALUES);

export const REASON_CODE_VALUES = [
  "WITHIN_REFUND_WINDOW",
  "VERIFIED_EXCEPTION",
  "NO_VERIFIED_EXCEPTION",
  "EXTENSION_DOES_NOT_COVER",
  "REGISTER_UNAVAILABLE",
  "MISSING_TRANSACTION_RECORD",
  "MISSING_REQUEST_DATE",
  "CONFLICTING_VERIFIED_RECORDS",
  "INCONSISTENT_DATES",
  "EXCEPTION_RULE_DISABLED",
  "VALIDATION_FALLBACK",
] as const;
export const ReasonCodeSchema = z.enum(REASON_CODE_VALUES);

/* -------------------------------------------------------------------------- */
/*  Claims (LLM output contract: extraction only)                              */
/* -------------------------------------------------------------------------- */

export const CLAIM_TYPE_VALUES = [
  "refund_request",
  "manager_approval",
  "extension",
  "within_window",
  "transaction_reference",
  "other",
] as const;
export const ClaimTypeSchema = z.enum(CLAIM_TYPE_VALUES);

export const ClaimSchema = z.object({
  id: z.string().min(1),
  type: ClaimTypeSchema,
  text: z.string(),
  transactionId: z.string().nullable().optional(),
  approvedBy: z.string().nullable().optional(),
  claimedDay: z.number().int().nullable().optional(),
  claimedCoveredThroughDay: z.number().int().nullable().optional(),
});

/* -------------------------------------------------------------------------- */
/*  Case request                                                               */
/* -------------------------------------------------------------------------- */

const isoDateLike = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: "Must be a parseable date" });

export const TransactionSchema = z.object({
  id: z.string().min(1),
  orderId: z.string().optional(),
  customerId: z.string().optional(),
  item: z.string().optional(),
  amount: z.number().nonnegative().optional(),
  currency: z.string().optional(),
  purchaseDate: isoDateLike,
});

export const RegisterEntrySchema = z.object({
  id: z.string().min(1),
  transactionId: z.string().optional(),
  orderId: z.string().optional(),
  type: z.enum(["refund_extension", "manager_approval", "other"]),
  status: z.enum(["active", "revoked", "pending"]).optional(),
  coveredThroughDay: z.number().int().nonnegative().optional(),
  approvedBy: z.string().optional(),
  recordedAt: z.string().optional(),
  note: z.string().optional(),
});

export const RegisterSchema = z.object({
  id: z.string().optional(),
  status: z.enum(["online", "offline"]).optional(),
  entries: z.array(RegisterEntrySchema).optional(),
});

export const PolicyInputSchema = z.object({
  policyId: z.string().optional(),
  windowDays: z.number().int().positive().optional(),
  exceptionEnabled: z.boolean().optional(),
});

export const DecideRequestSchema = z.object({
  caseId: z.string().min(1),
  policy: PolicyInputSchema.optional().default({}),
  transactions: z.array(TransactionSchema).optional().default([]),
  register: RegisterSchema.optional().default({}),
  message: z.string().optional().default(""),
  requestDate: isoDateLike.optional(),
});

/* -------------------------------------------------------------------------- */
/*  Ledger, twin, simulated actions, response                                  */
/* -------------------------------------------------------------------------- */

export const FactValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.record(z.string(), z.unknown()),
]);

export const FactSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  label: z.string(),
  value: FactValueSchema,
  statement: z.string(),
  status: z.enum(["verified", "claimed", "missing"]),
  source: z.enum(["policy", "transaction", "register", "message", "case", "none"]),
  evidenceId: z.string().nullable().optional(),
});

export const LedgerSchema = z.object({
  verified: z.array(FactSchema),
  claimed: z.array(FactSchema),
  missing: z.array(FactSchema),
});

export const TwinSchema = z.object({
  changeFact: z.string().min(1),
  newDecision: DecisionSchema,
  newReasonCode: ReasonCodeSchema,
});

export const SimulatedActionSchema = z.object({
  type: z.enum(["refund", "email", "ticket"]),
  label: z.string(),
  status: z.enum(["simulated", "skipped"]),
  detail: z.string(),
});

export const DecideResponseSchema = z.object({
  caseId: z.string(),
  decision: DecisionSchema,
  reasonCode: ReasonCodeSchema,
  evidenceIds: z.array(z.string()),
  missingFields: z.array(z.string()),
  flaggedInconsistency: z.string().nullable(),
  ledger: LedgerSchema,
  twin: TwinSchema.nullable(),
  explanation: z.string(),
  simulatedActions: z.array(SimulatedActionSchema).optional(),
});
