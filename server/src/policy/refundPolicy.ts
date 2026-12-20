import type { PolicyInput } from "../../../shared/types";

/**
 * Policy as data. The rules engine reads these values; nothing about the
 * refund window or exception rule is hard-coded inside the engine.
 */
export const REFUND_POLICY = {
  policyId: "POL-REFUND-14",
  title: "14-Day Refund Window with Verifiable Exception",
  windowDays: 14,
  exception: {
    enabled: true,
    requiresRegisterEntry: true,
  },
  evidenceIds: {
    windowRule: "POL-1",
    exceptionRule: "POL-2",
  },
} as const;

export interface EffectivePolicy {
  policyId: string;
  windowDays: number;
  exceptionEnabled: boolean;
}

/** Merge a (possibly empty) request policy with the vetted defaults. */
export function mergePolicy(input?: PolicyInput): EffectivePolicy {
  return {
    policyId: input?.policyId ?? REFUND_POLICY.policyId,
    windowDays: input?.windowDays ?? REFUND_POLICY.windowDays,
    exceptionEnabled: input?.exceptionEnabled ?? REFUND_POLICY.exception.enabled,
  };
}
