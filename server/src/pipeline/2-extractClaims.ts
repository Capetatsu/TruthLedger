import { z } from "zod";
import { ClaimTypeSchema } from "../../../shared/schema";
import type { Claim } from "../../../shared/types";
import { callClaudeJSON, isLLMConfigured } from "../llm/client";
import { buildClaimExtractionPrompt, CLAIM_EXTRACTION_SYSTEM_PROMPT } from "../llm/prompts";

/**
 * Stage 2 - the ONLY pipeline stage that touches an LLM.
 * Input: customer message. Output: structured claims. Never a decision.
 */

export interface ClaimExtractionResult {
  claims: Claim[];
  extractor: "claude" | "offline-heuristic";
}

const RawClaimSchema = z.object({
  type: ClaimTypeSchema,
  quote: z.string().min(1),
  transactionId: z.string().nullable().optional(),
  approvedBy: z.string().nullable().optional(),
  claimedDay: z.number().int().nullable().optional(),
  claimedCoveredThroughDay: z.number().int().nullable().optional(),
});

const RawClaimExtractionSchema = z.object({
  claims: z.array(RawClaimSchema),
});

function cleanOptional(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function withIds(
  raw: Array<Omit<Claim, "id">>,
): Claim[] {
  return raw.slice(0, 12).map((claim, index) => ({
    id: `CLM-${index + 1}`,
    ...claim,
  }));
}

export async function extractClaims(message: string): Promise<ClaimExtractionResult> {
  if (!isLLMConfigured()) {
    // Demo/offline mode: deterministic extraction of the same claim shape.
    // This is still extraction only; it never decides anything.
    return { claims: heuristicExtractClaims(message), extractor: "offline-heuristic" };
  }

  try {
    const raw = await callClaudeJSON({
      system: CLAIM_EXTRACTION_SYSTEM_PROMPT,
      user: buildClaimExtractionPrompt(message),
      maxTokens: 1024,
    });

    const parsed = RawClaimExtractionSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Claim extraction returned invalid JSON: ${parsed.error.issues[0]?.message ?? "unknown"}`);
    }

    const claims = withIds(
      parsed.data.claims.map((claim) => ({
        type: claim.type,
        text: claim.quote.trim(),
        transactionId: cleanOptional(claim.transactionId) ?? null,
        approvedBy: cleanOptional(claim.approvedBy) ?? null,
        claimedDay: claim.claimedDay ?? null,
        claimedCoveredThroughDay: claim.claimedCoveredThroughDay ?? null,
      })),
    );

    return { claims, extractor: "claude" };
  } catch {
    // LLM call or JSON validation failed: fall back to offline extraction.
    return { claims: heuristicExtractClaims(message), extractor: "offline-heuristic" };
  }
}

/* -------------------------------------------------------------------------- */
/*  Offline extractor (used when ANTHROPIC_API_KEY is not set)                 */
/* -------------------------------------------------------------------------- */

function firstMatch(message: string, patterns: RegExp[]): string | undefined {
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[0]) return match[0].trim();
  }
  return undefined;
}

function extractApprover(message: string): string | undefined {
  const patterns = [
    /(?:approved|authorized|authorised|confirmed|okayed)\s+by\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/,
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\s*,?\s+(?:the\s+)?(?:Regional\s+Director|Director|Manager|Supervisor|Team\s+Lead)\b/,
    /[—–-]\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\s+(?:said|approved|confirmed|authorized|authorised|told|promised)\b/,
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\s+(?:said|approved|confirmed|authorized|authorised|told me|promised)\b/,
  ];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return undefined;
}

function extractClaimedDay(message: string): number | null {
  const patterns = [
    /\b(?:on\s+)?day\s+(\d+)\b/i,
    /\b(\d+)\s+days?\s+ago\b/i,
    /\b(\d+)\s+days?\s+(?:after|since|past)\b/i,
  ];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) {
      const value = Number.parseInt(match[1], 10);
      if (Number.isFinite(value)) return value;
    }
  }
  return null;
}

function extractCoveredDay(message: string): number | null {
  const match = message.match(
    /\b(?:covered|cover(?:s|ing)?|valid|good|until|through)\s+(?:through\s+)?day\s+(\d+)\b/i,
  );
  if (!match?.[1]) return null;
  const value = Number.parseInt(match[1], 10);
  return Number.isFinite(value) ? value : null;
}

/**
 * Deterministic, rule-based claim extraction for offline demos and tests.
 * It returns claims (CLM-*) in the exact shape the LLM returns.
 */
export function heuristicExtractClaims(message: string): Claim[] {
  if (!message.trim()) return [];

  const transactionId =
    firstMatch(message, [/\bTXN-\d+\b/i])?.toUpperCase() ??
    message.match(/\border\s*(?:#|no\.?|number)?\s*([A-Z0-9]+(?:-[A-Z0-9]+)+)\b/i)?.[1]?.toUpperCase();

  const approvedBy = extractApprover(message);
  const claimedDay = extractClaimedDay(message);
  const claimedCoveredThroughDay = extractCoveredDay(message);
  const raw: Array<Omit<Claim, "id">> = [];

  const refundText = firstMatch(message, [
    /\b(?:i'?d\s+like|i\s+would\s+like|i\s+want|i\s+need|please\s+(?:process|give|issue)|can\s+i\s+(?:get|have)|request(?:ing)?)\s+(?:a\s+|my\s+|the\s+)?refund\b/i,
    /\brefund\b/i,
  ]);
  if (refundText) {
    raw.push({ type: "refund_request", text: refundText, transactionId: transactionId ?? null });
  }

  if (transactionId) {
    raw.push({ type: "transaction_reference", text: transactionId, transactionId });
  }

  const approvalText = firstMatch(message, [
    /\b(?:manager|supervisor|boss|team\s+lead|director|employee|agent)s?\b[^.!?\n]{0,60}?\b(?:approved|authorized|authorised|confirmed|okayed|said|told|promised|agreed)\b/i,
    /\b(?:approved|authorized|authorised|confirmed|okayed|promised)\b[^.!?\n]{0,40}?\b(?:manager|supervisor)\b/i,
    /\bmanager\s+approval\b/i,
  ]);
  if (approvalText) {
    const claim: Omit<Claim, "id"> = {
      type: "manager_approval",
      text: approvalText,
      transactionId: transactionId ?? null,
      approvedBy: approvedBy ?? null,
    };
    if (claimedDay !== null) claim.claimedDay = claimedDay;
    raw.push(claim);
  }

  const extensionText = firstMatch(message, [/\b(?:extension|extended|extend|grace\s+period|exception)\b/i]);
  if (extensionText) {
    const claim: Omit<Claim, "id"> = {
      type: "extension",
      text: extensionText,
      transactionId: transactionId ?? null,
    };
    if (claimedCoveredThroughDay !== null) claim.claimedCoveredThroughDay = claimedCoveredThroughDay;
    raw.push(claim);
  }

  const withinWindowText = firstMatch(message, [
    /\bwithin\s+(?:the\s+)?\d+\s+days?\b/i,
    /\bonly\s+\d+\s+days?\s+ago\b/i,
    /\bstill\s+within\s+(?:the\s+)?window\b/i,
  ]);
  if (withinWindowText) {
    raw.push({ type: "within_window", text: withinWindowText, transactionId: transactionId ?? null });
  }

  if (raw.length === 0) {
    raw.push({ type: "other", text: message.trim().slice(0, 200) });
  }

  return withIds(raw);
}
