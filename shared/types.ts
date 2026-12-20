import type { z } from "zod";
import type {
  ClaimSchema,
  ClaimTypeSchema,
  DecideRequestSchema,
  DecideResponseSchema,
  DecisionSchema,
  FactSchema,
  LedgerSchema,
  PolicyInputSchema,
  ReasonCodeSchema,
  RegisterEntrySchema,
  RegisterSchema,
  SimulatedActionSchema,
  TransactionSchema,
  TwinSchema,
} from "./schema";

export type Decision = z.infer<typeof DecisionSchema>;
export type ReasonCode = z.infer<typeof ReasonCodeSchema>;
export type ClaimType = z.infer<typeof ClaimTypeSchema>;
export type Claim = z.infer<typeof ClaimSchema>;
export type Transaction = z.infer<typeof TransactionSchema>;
export type RegisterEntry = z.infer<typeof RegisterEntrySchema>;
export type Register = z.infer<typeof RegisterSchema>;
export type PolicyInput = z.infer<typeof PolicyInputSchema>;
export type DecideRequest = z.infer<typeof DecideRequestSchema>;
export type Fact = z.infer<typeof FactSchema>;
export type Ledger = z.infer<typeof LedgerSchema>;
export type Twin = z.infer<typeof TwinSchema>;
export type SimulatedAction = z.infer<typeof SimulatedActionSchema>;
export type DecideResponse = z.infer<typeof DecideResponseSchema>;

export interface RulesDecision {
  decision: Decision;
  reasonCode: ReasonCode;
  evidenceIds: string[];
  missingFields: string[];
}
