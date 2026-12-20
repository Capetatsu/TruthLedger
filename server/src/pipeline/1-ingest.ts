import { DecideRequestSchema } from "../../../shared/schema";
import type { RegisterEntry, Transaction } from "../../../shared/types";
import { mergePolicy, type EffectivePolicy } from "../policy/refundPolicy";

export interface NormalizedRegister {
  id: string;
  status: "online" | "offline";
  entries: RegisterEntry[];
}

export interface IngestedCase {
  caseId: string;
  policy: EffectivePolicy;
  transactions: Transaction[];
  register: NormalizedRegister;
  message: string;
  requestDate: string;
}

export class IngestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IngestError";
  }
}

/**
 * Stage 1 - parse and normalize the policy, transaction records, exception
 * register and customer message. Structural errors are raised to the router,
 * which returns the validator's safe fallback.
 */
export function ingest(raw: unknown): IngestedCase {
  const parsed = DecideRequestSchema.safeParse(raw);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`)
      .join("; ");
    throw new IngestError(`Invalid case input: ${detail}`);
  }

  const data = parsed.data;
  const requestDate = data.requestDate ?? new Date().toISOString();

  const register: NormalizedRegister = {
    id: data.register.id ?? "REG-0",
    // A register without an explicit "online" status is treated as unavailable.
    status: data.register.status === "online" ? "online" : "offline",
    entries: data.register.entries ?? [],
  };

  return {
    caseId: data.caseId,
    policy: mergePolicy(data.policy),
    transactions: data.transactions,
    register,
    message: data.message,
    requestDate,
  };
}
