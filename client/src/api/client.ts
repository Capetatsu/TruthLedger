import type { CaseFile, CaseListResponse, DecideRequest, DecideResponse } from "../types";

/** Calls POST /api/decide and returns the structured decision response. */
export async function decideCase(input: DecideRequest): Promise<DecideResponse> {
  const response = await fetch("/api/decide", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Decision request failed (${response.status})${detail ? `: ${detail.slice(0, 160)}` : ""}`);
  }

  return (await response.json()) as DecideResponse;
}

/** Loads the demo, paired, attack and conflict cases exposed by the server. */
export async function fetchCases(): Promise<CaseFile[]> {
  const response = await fetch("/api/cases");
  if (!response.ok) {
    throw new Error(`Could not load sample cases (${response.status})`);
  }
  const payload = (await response.json()) as CaseListResponse;
  return payload.cases ?? [];
}
