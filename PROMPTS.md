# TruthLedger — AI Prompts

TruthLedger was built with AI coding agents (OpenCode running free models) from a written project-structure document and one-page product spec. The prompts below are the user messages from the OpenCode session associated with this project folder, copied verbatim in chronological order. Agent replies, tool output, and compaction summaries are omitted, and no API keys, tokens, passwords, emails, phone numbers, or `.env` contents were present in the prompts to redact.

## Prompt 1 — Initial build from the spec files

**Date/time:** 2026-12-20 18:17:59 IST (UTC+05:30)

```text
c:\Users\skuma\Desktop\temp1 read these files and make the project taking these as the base of the project and do exactly what they say
```

## Prompt 2 — Create the GitHub repository and push

**Date/time:** 2026-12-20 18:45:09 IST (UTC+05:30)

```text
make a new repo and with the project title and push everything in it in my capetatsu github id
```

## Prompt 3 — Harden the LLM fallback and cite POL-2 on rejections

**Date/time:** 2026-12-20 18:53:55 IST (UTC+05:30)

```text
Read AGENTS.md. Make two changes only, then run npm test and npm run typecheck:
1) In server/src/pipeline/2-extractClaims.ts, if the LLM call or its JSON validation throws for any reason, catch it and return heuristicExtractClaims(message) with extractor "offline-heuristic" instead of throwing. Update the tests in tests/pipeline.test.ts that expect the validator fallback on LLM failure so they expect a normal decision.
2) In server/src/pipeline/4-rulesEngine.ts, include POL-2 in evidenceIds for the NO_VERIFIED_EXCEPTION reject (and any extension-not-covering reject). Update affected test expectations. 
```

## Prompt 4 — Push the changes

**Date/time:** 2026-12-20 18:55:55 IST (UTC+05:30)

```text
push the changes
```

## Prompt 5 — Restyle the client UI to the Brex reference

**Date/time:** 2026-12-20 19:05:13 IST (UTC+05:30)

```text
d:\Things\Work\Projects\TruthLedger\ui\DESIGN.md d:\Things\Work\Projects\TruthLedger\ui\theme.css d:\Things\Work\Projects\TruthLedger\ui\tokens.json d:\Things\Work\Projects\TruthLedger\ui\variables.css Read DESIGN.md (Brex style) and restyle the client UI only. Do not touch server/ or shared/.
Rules:
- This project uses Tailwind 3.4, not v4. Do not use @theme. Put the DESIGN.md colour tokens into tailwind.config.js (theme.extend.colors) and CSS variables in index.css.
- Font: Inter only (Google Fonts). Skip Flecha. Apply the negative letter-spacing from DESIGN.md.
- Keep it flat: white canvas (#ffffff), Fog (#f3f3f7) for section contrast, 1px Mist (#b9bbc6) borders, 12px radius on cards/buttons/inputs, 6px on chips, no drop shadows, 24-32px card padding.
- Ember (#ff5900) only for the primary action ("Run decision") and active tab/link states. Never decorative.
- EXCEPTION to the single-accent rule: status colours are allowed ONLY on small chips and the decision banner strip: approve green, reject red, request_info amber, escalate purple. Verified = green chip, Claimed = amber chip, Missing = red chip.
- IDs (TXN-88, POL-1, REG-0, EXT-1) in a monospace font inside 6px-radius chips.
- Layout: top bar with "TruthLedger" and case ID; left column for inputs; right column with decision banner, flagged-inconsistency warning row, ledger in three bordered columns, Twin section, reviewer note, actions log.
- No gradients, glows, emoji or glass effects.
Keep every component, prop, and API call working; only change markup and classes. Run npm run build and fix any errors. 
```

## Prompt 6 — Add the landing page and move the workbench to /app

**Date/time:** 2026-12-20 19:20:23 IST (UTC+05:30)

```text
Add a landing page to the client at route "/" and move the existing Workbench to "/app" (use react-router-dom, or a simple state toggle if you want no new dependency). Follow DESIGN.md (Brex style) exactly: white canvas, Fog sections, 12px radius, hairline borders, no shadows, Inter only, Ember only for primary buttons.
Sections: (1) top bar with TruthLedger name and an "Open workbench" button linking to /app; (2) hero: headline "Evidence decides, not persuasion", subtext "The LLM extracts what the customer claims. Verified records and deterministic rules decide the outcome.", primary button "Try the demo" -> /app, ghost link "How it works"; (3) a 5-step row: Ingest, Extract, Build Ledger, Decide, Explain, each with one line from the one-pager; (4) "Counterfactual Twin" section showing a small static example: no verified extension = REJECT, verified extension covering day 21 = APPROVE; (5) three feature cards: Evidence IDs on every decision, Verified vs claimed ledger, Human escalation for conflicts; (6) tech stack strip and a footer. No gradients, emoji or fake testimonials. Keep the workbench and API untouched. Run npm run build and fix errors. 
```

## Prompt 7 — Deploy the project on Render

**Date/time:** 2026-12-20 19:23:31 IST (UTC+05:30)

```text
deploy this on render
```

## Prompt 8 — Document the AI prompts in PROMPTS.md

**Date/time:** 2026-12-20 19:47:31 IST (UTC+05:30)

```text
Create PROMPTS.md in the repo root documenting the AI prompts actually used to build TruthLedger.

Step 1 - Find the real history. Look for saved OpenCode sessions for this project: try `opencode session list` and `opencode export <sessionID>` if your version supports them; otherwise search the local OpenCode data directory (for example ~/.local/share/opencode/ on Linux/macOS, or %USERPROFILE%\.local\share\opencode\ on Windows) for session/message files belonging to this project folder. Tell me which sessions and how many user messages you found.

Step 2 - Extract. Take only the USER messages (my prompts), in chronological order, copied verbatim. Do not include agent replies, tool output, or file contents pasted into prompts longer than ~300 lines (truncate those with "[long pasted document omitted]"). Do not invent, reword, summarize or reconstruct any prompt. If you cannot find the history, STOP and tell me; do not write a plausible-looking file.

Step 3 - Redact. Remove API keys, tokens, passwords, emails, phone numbers and any .env contents from the prompts, replacing them with [REDACTED].

Step 4 - Write PROMPTS.md with: a title; a 2-3 sentence intro saying TruthLedger was built with AI coding agents (OpenCode with free models) from a written project-structure and spec; then each prompt as "Prompt N" with a short neutral label you infer from its content, the date/time if available, and the verbatim prompt in a fenced code block. Add a closing section "Human decisions and manual changes" with only what the git history or my notes show; if nothing is known, leave a TODO line for me.

Step 5 - Do not modify any other file. Run: git add PROMPTS.md && git commit -m "Add PROMPTS.md documenting the AI-agent prompts used" && git push. If push fails, show me the exact error; never force-push. 
```

## Human decisions and manual changes

- Repository: `https://github.com/Capetatsu/TruthLedger` (branch `main`).
- Commits recorded in git history before this file:
  - `d59eeae` — `Initial commit: TruthLedger evidence-first decision engine` (2026-12-20 18:48:01 +05:30)
  - `da71d87` — `Harden LLM claim extraction fallback and cite POL-2 on rejections` (2026-12-20 18:56:04 +05:30)
  - `8eab267` — `Add Brex-style landing page, client restyle, and Render blueprint` (2026-12-20 19:27:07 +05:30)
- Git history does not distinguish manual edits from agent-authored edits, and no other human changes are recorded in the commits above.
- TODO: add any manual changes or human decisions made outside these commits.
