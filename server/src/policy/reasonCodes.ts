import type { ReasonCode } from "../../../shared/types";

export const REASON_CODES = {
  WITHIN_REFUND_WINDOW: "WITHIN_REFUND_WINDOW",
  VERIFIED_EXCEPTION: "VERIFIED_EXCEPTION",
  NO_VERIFIED_EXCEPTION: "NO_VERIFIED_EXCEPTION",
  EXTENSION_DOES_NOT_COVER: "EXTENSION_DOES_NOT_COVER",
  REGISTER_UNAVAILABLE: "REGISTER_UNAVAILABLE",
  MISSING_TRANSACTION_RECORD: "MISSING_TRANSACTION_RECORD",
  MISSING_REQUEST_DATE: "MISSING_REQUEST_DATE",
  CONFLICTING_VERIFIED_RECORDS: "CONFLICTING_VERIFIED_RECORDS",
  INCONSISTENT_DATES: "INCONSISTENT_DATES",
  EXCEPTION_RULE_DISABLED: "EXCEPTION_RULE_DISABLED",
  VALIDATION_FALLBACK: "VALIDATION_FALLBACK",
} as const satisfies Record<string, ReasonCode>;

export type { ReasonCode };

export const REASON_DESCRIPTIONS: Record<ReasonCode, string> = {
  WITHIN_REFUND_WINDOW: "Purchase is inside the refund window stated by policy.",
  VERIFIED_EXCEPTION: "A verified register entry grants a manager-approved extension covering the request day.",
  NO_VERIFIED_EXCEPTION: "Outside the refund window and no verified extension exists in the register.",
  EXTENSION_DOES_NOT_COVER: "A verified extension exists but does not cover the day of the request.",
  REGISTER_UNAVAILABLE: "The exception register is offline, so a claimed extension cannot be verified.",
  MISSING_TRANSACTION_RECORD: "No verified transaction record was supplied.",
  MISSING_REQUEST_DATE: "The request date needed to compute the refund window is missing.",
  CONFLICTING_VERIFIED_RECORDS: "Verified records disagree and need human review.",
  INCONSISTENT_DATES: "The verified purchase date and request date form an impossible timeline.",
  EXCEPTION_RULE_DISABLED: "Outside the refund window and the policy exception rule is disabled.",
  VALIDATION_FALLBACK: "The pipeline could not produce a validated response; escalated safely.",
};
