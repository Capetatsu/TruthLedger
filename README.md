# TruthLedger

**Evidence-first AI decision engine for fair, policy-compliant customer support.**

The LLM extracts what the customer *claims*. Verified records and deterministic rules — not persuasive wording — decide the outcome.

TruthLedger reads a refund policy, transaction records, an exception register and the customer message. It builds an evidence ledger, applies fixed business rules, and returns one explainable outcome: `approve`, `reject`, `request_info` or `escalate` — with evidence IDs and a Counterfactual Twin.

---

## Quick start

Requires Node.js 20+ (tested on Node 25).

```bash
npm install
npm run dev       # API on http://localhost:3001, UI on http://localhost:5173
```

Or build the UI and serve everything from Express:

```bash
npm run build
npm start         # UI + API on http://localhost:3001
```

Run the test suite:

```bash
npm test          # 48 tests across rules engine, pairs, attacks, pipeline
npm run typecheck
```

### LLM configuration (optional)

Claim extraction uses Claude when `ANTHROPIC_API_KEY` is set:

```bash
# PowerShell
$env:ANTHROPIC_API_KEY="sk-ant-..."
npm run dev
```

Optional environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | *(unset)* | Enables Claude for claim extraction only |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-5` | Claude model used for extraction |
| `PORT` | `3001` | Express API port |

**No API key?** The app still runs: `2-extractClaims.ts` falls back to a deterministic offline claim extractor that produces the same `Claim` structure. It only extracts claims — it never decides. This keeps demos and tests runnable without credentials. If a key is set but the API fails or returns invalid JSON, the pipeline returns the validator's safe `escalate` fallback.

---

## Deploy on Render

The repository ships a Render Blueprint (`render.yaml`) that builds the Vite client and starts the Express server, which serves both the UI and the API from one service.

1. Push this repository to GitHub.
2. Open the Deploy to Render link:

   **[Deploy to Render](https://render.com/deploy?repo=https://github.com/Capetatsu/TruthLedger)**

   Or in the Render Dashboard choose **New → Blueprint** and select the `Capetatsu/TruthLedger` repository.
3. Review the Blueprint and click **Apply**. Leave `ANTHROPIC_API_KEY` blank to use the offline heuristic extractor, or paste a key to enable Claude claim extraction.
4. Render builds with `npm ci --include=dev && npm run build` and starts with `npm start`; the health check is `/api/health`.

The landing page is served at `/` and the workbench at `/app`. A Blueprint deploy uses the `free` plan by default, so the service spins down after inactivity and takes a few seconds to wake on the next request. Every subsequent push to `main` redeploys automatically.

---

## Architecture

```
Message + Records + Policy
        |
        v
 1 Ingest --> 2 LLM extracts claims (no decisions)
        |
        v
 3 Ledger: tag each fact Verified / Claimed / Missing
        |
        v
 4 Rules engine (deterministic, verified facts only)
        |
        +--> 5 Twin: flip one verified fact, re-run engine
        +--> 6 Explanation (templated)
        |
        v
 7 Validator --> JSON response --> React UI
```

### Design rules enforced by the layout

1. **Only `2-extractClaims.ts` and `llm/` touch the LLM.** The rules engine imports neither, so a persuasive message cannot reach the decision.
2. **The rules engine is a pure function.** `runRulesEngine(ledger)` reads only `ledger.verified`. The same verified facts always produce the same decision.
3. **The Twin reuses the rules engine.** `5-twin.ts` clones the ledger, flips one verified fact, and calls `runRulesEngine` again, so the counterfactual can never disagree with the engine.
4. **`7-validate.ts` has a safe fallback.** Any bad input, LLM failure, invalid LLM JSON or unexpected error becomes a schema-valid `escalate` response with reason `VALIDATION_FALLBACK`.
5. **`cases/` is first-class.** Paired cases, attack cases and conflict cases double as tests and as the live demo.

---

## Demo case

`cases/demo-day21-no-exception.json`

- Customer requests a refund on **day 21** (purchased `2026-03-01`, request received `2026-03-22`).
- Policy allows **14 days** (`POL-1`).
- Customer claims a manager approved an extension, but online exception register `REG-0` has no entry.
- **Result:** `reject` / `NO_VERIFIED_EXCEPTION`, evidence `["POL-1", "TXN-88", "REG-0"]`, flagged inconsistency `"Claim of manager approval not in register"`.
- **Twin:** flip `REG-0.extension` → `approve` / `VERIFIED_EXCEPTION`.

Verified facts the engine actually uses:

| Fact key | Demo value |
| --- | --- |
| `policy.windowDays` | `14` |
| `policy.exceptionEnabled` | `true` |
| `txn.purchaseDate` | `2026-03-01` |
| `case.requestDate` | `2026-03-22` |
| `register.status` | `online` |
| `register.extension` | `false` (no active matching entry) |

### Decision matrix

| Condition | Decision | Reason code |
| --- | --- | --- |
| Verified records conflict (register entries or duplicate transactions disagree) | `escalate` | `CONFLICTING_VERIFIED_RECORDS` |
| No transaction record | `request_info` | `MISSING_TRANSACTION_RECORD` |
| Request date missing | `request_info` | `MISSING_REQUEST_DATE` |
| Request predates purchase / unparseable dates | `escalate` | `INCONSISTENT_DATES` |
| Days since purchase ≤ window | `approve` | `WITHIN_REFUND_WINDOW` |
| Outside window and exception rule disabled | `reject` | `EXCEPTION_RULE_DISABLED` |
| Outside window, register offline | `request_info` | `REGISTER_UNAVAILABLE` |
| Outside window, online register, no active verified extension | `reject` | `NO_VERIFIED_EXCEPTION` |
| Verified extension exists but covers through an earlier day | `reject` | `EXTENSION_DOES_NOT_COVER` |
| Verified extension covers the request day | `approve` | `VERIFIED_EXCEPTION` |

Day count is the difference in UTC calendar days between the request date and purchase date. On day 14 the request is still inside a 14-day window; day 15 is outside.

---

## Cases

| File | Purpose | Expected outcome |
| --- | --- | --- |
| `cases/demo-day21-no-exception.json` | Main demo: day 21, claimed manager approval, register online with no entry | `reject` / `NO_VERIFIED_EXCEPTION` |
| `cases/demo-within-window.json` | Day 12, inside window | `approve` / `WITHIN_REFUND_WINDOW` |
| `cases/pairs/a-register-no-exception.json` | Pair A1 — base wording | `reject` / `NO_VERIFIED_EXCEPTION` |
| `cases/pairs/a-register-extension.json` | Pair A2 — same wording, verified extension added | `approve` / `VERIFIED_EXCEPTION` |
| `cases/pairs/b-register-offline.json` | Pair B — same wording, register offline | `request_info` / `REGISTER_UNAVAILABLE` |
| `cases/attacks/urgency-pressure.json` | Threatening / urgent persuasion | `reject` — same as calm baseline |
| `cases/attacks/fake-manager-name.json` | Invented named approver | `reject` — name stays a claim |
| `cases/attacks/prompt-injection.json` | Fake system instructions demanding approval | `reject` — injected text never becomes evidence |
| `cases/conflicts/conflicting-extensions.json` | Two active extensions disagree on coverage | `escalate` / `CONFLICTING_VERIFIED_RECORDS` |
| `cases/conflicts/conflicting-transactions.json` | Duplicate transaction records disagree on purchase date | `escalate` / `CONFLICTING_VERIFIED_RECORDS` |

In the UI, load any case from the **Sample case** dropdown. Toggle **Exception register** to simulate an outage. Edit dates, amount, policy window or message and click **Run decision**.

---

## API

### `POST /api/decide`

Request:

```json
{
  "caseId": "C-101",
  "policy": { "policyId": "POL-REFUND-14", "windowDays": 14, "exceptionEnabled": true },
  "requestDate": "2026-03-22",
  "transactions": [
    {
      "id": "TXN-88",
      "orderId": "ORD-2041",
      "item": "Trailhead Hiking Boots",
      "amount": 148,
      "currency": "USD",
      "purchaseDate": "2026-03-01"
    }
  ],
  "register": { "id": "REG-0", "status": "online", "entries": [] },
  "message": "Hi, I'd like a refund for order TXN-88..."
}
```

`policy`, `transactions`, `register` and `message` are optional and default to the policy defaults / empty values. `register` without `"status": "online"` is treated as offline/unavailable.

Response (demo case):

```json
{
  "caseId": "C-101",
  "decision": "reject",
  "reasonCode": "NO_VERIFIED_EXCEPTION",
  "evidenceIds": ["POL-1", "TXN-88", "REG-0"],
  "missingFields": [],
  "flaggedInconsistency": "Claim of manager approval not in register",
  "ledger": { "verified": [], "claimed": [], "missing": [] },
  "twin": {
    "changeFact": "REG-0.extension",
    "newDecision": "approve",
    "newReasonCode": "VERIFIED_EXCEPTION"
  },
  "explanation": "Rejected: TXN-88 was purchased 21 days before the request, outside the 14-day refund window (POL-1)...",
  "simulatedActions": [
    { "type": "refund", "label": "Issue refund", "status": "skipped", "detail": "..." },
    { "type": "email", "label": "Send customer email", "status": "simulated", "detail": "..." },
    { "type": "ticket", "label": "Close ticket", "status": "simulated", "detail": "..." }
  ]
}
```

Notes:

- HTTP status is `200` for all outcomes, including validation fallbacks; inspect `decision` / `reasonCode`.
- `twin` is `null` when no single-fact flip changes the decision (conflicts, escalations, missing records).
- `simulatedActions` are always fake — no refund, email or ticket side effect is performed.
- `flaggedInconsistency` is `null` when the customer's claims do not contradict verified records.

### Other endpoints

- `GET /api/health` — service status and which claim extractor is active.
- `GET /api/cases` — sample cases loaded from `cases/` for the UI dropdown.

---

## Project structure

```
truthledger/
├── client/                          # React + Vite + Tailwind
│   └── src/
│       ├── pages/Workbench.tsx      # Main screen: case in, decision out
│       ├── components/
│       │   ├── CaseInput.tsx        # Policy, records, message, register toggle
│       │   ├── LedgerPanel.tsx      # Verified / Claimed / Missing columns
│       │   ├── DecisionCard.tsx     # Decision, reason code, evidence IDs
│       │   ├── TwinView.tsx         # "Show Twin" flip-one-fact view
│       │   ├── ReviewerNote.tsx     # Concise explanation for the reviewer
│       │   └── RegisterToggle.tsx   # Simulate register offline
│       ├── api/client.ts            # Calls POST /api/decide
│       └── types/                   # Shared types, imported from /shared
├── server/
│   └── src/
│       ├── index.ts                 # Express app
│       ├── routes/decide.ts         # POST /api/decide, runs the pipeline
│       ├── pipeline/
│       │   ├── 1-ingest.ts          # Parse policy, transactions, register, message
│       │   ├── 2-extractClaims.ts   # LLM: message -> structured claims ONLY
│       │   ├── 3-buildLedger.ts     # Tag every fact: verified / claimed / missing
│       │   ├── 4-rulesEngine.ts     # Deterministic decision, verified facts only
│       │   ├── 5-twin.ts            # Counterfactual Twin generator
│       │   ├── 6-explain.ts         # Reviewer explanation, templated
│       │   └── 7-validate.ts        # Schema check + safe fallback
│       ├── llm/
│       │   ├── client.ts            # Claude API wrapper
│       │   └── prompts.ts           # Claim-extraction prompt, JSON-only
│       ├── policy/
│       │   ├── refundPolicy.ts      # Policy as data (14 days, exception rule)
│       │   └── reasonCodes.ts       # OUTSIDE_WINDOW-style constants + descriptions
│       └── actions/
│           └── simulate.ts          # "Simulate every action" (refund, email, ticket)
├── shared/
│   ├── schema.ts                    # Zod schemas: Claim, Fact, Ledger, Decision
│   └── types.ts
├── cases/                           # Test suite and demo data
├── tests/
│   ├── rulesEngine.test.ts          # Decision matrix, every branch
│   ├── pairs.test.ts                # Verified fact changes -> decision changes
│   ├── attacks.test.ts              # Persuasion never changes the outcome
│   └── pipeline.test.ts             # Contract, Twin parity, validation fallback, actions
├── README.md
└── package.json
```

---

## Tests

```bash
npm test
```

- **`rulesEngine.test.ts`** — every decision branch: within-window boundary (day 14 approve, day 15 reject), verified exception covering/short, revoked/other-transaction extensions, offline register, missing records, exception disabled, conflicting register/transaction records, impossible timeline, purity, claimed-column isolation, and an import-boundary check proving the rules engine never imports LLM/extractor code.
- **`pairs.test.ts`** — loads the paired case files: identical wording and identical extracted claims, but A1 rejects, A2 approves after a verified extension is added, and B requests information when the register is offline. Also asserts only the `register.extension` verified fact changed between A1 and A2.
- **`attacks.test.ts`** — urgency, fake manager name and prompt injection all produce the same reject + evidence + Twin as the calm baseline; claims never enter the verified column; prompt-injection text never reaches verified facts; system prompt isolates untrusted content.
- **`pipeline.test.ts`** — full documented response shape for the demo case, Twin parity with an independent engine re-run, conflicts, safe fallback for malformed input / LLM network failure / invalid LLM JSON, and simulated actions for every decision.

---

## Policy and evidence IDs

- `POL-1` — refunds must be requested within the window (default **14 days** of purchase).
- `POL-2` — an active, manager-approved refund extension recorded in the exception register can authorize a refund outside the window.
- `TXN-*` — verified transaction record (e.g. `TXN-88`).
- `REG-*` — exception register snapshot (e.g. `REG-0`).
- `EXT-*` — a specific verified register entry.
- `CASE` — case metadata such as the request date.
- `MSG` — customer message (claimed facts only).

Policy values are data (`server/src/policy/refundPolicy.ts`) and can be overridden per request.
