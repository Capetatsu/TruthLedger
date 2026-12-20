import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decideRouter } from "./routes/decide";
import { isLLMConfigured } from "./llm/client";
import { safeFallback } from "./pipeline/7-validate";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "../..");
const casesDir = path.join(rootDir, "cases");
const clientDist = path.join(rootDir, "client", "dist");

interface CaseFile {
  key: string;
  name: string;
  category: string;
  data: unknown;
}

function listCaseFiles(): CaseFile[] {
  const found: CaseFile[] = [];

  const walk = (directory: string) => {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".json")) {
        try {
          const relative = path.relative(casesDir, fullPath).split(path.sep).join("/");
          const key = relative.replace(/\.json$/i, "");
          const parts = key.split("/");
          const data = JSON.parse(fs.readFileSync(fullPath, "utf8")) as unknown;
          found.push({
            key,
            name: entry.name.replace(/\.json$/i, ""),
            category: parts.length > 1 ? parts[0] : "demo",
            data,
          });
        } catch (error) {
          console.error(`[TruthLedger] could not parse case ${fullPath}:`, error);
        }
      }
    }
  };

  walk(casesDir);
  const order: Record<string, number> = { demo: 0, pairs: 1, attacks: 2, conflicts: 3 };
  return found.sort((a, b) => {
    const categoryDiff = (order[a.category] ?? 99) - (order[b.category] ?? 99);
    return categoryDiff !== 0 ? categoryDiff : a.key.localeCompare(b.key);
  });
}

export const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "truthledger",
    claimExtractor: isLLMConfigured() ? "claude" : "offline-heuristic",
  });
});

app.get("/api/cases", (_req, res) => {
  res.json({ cases: listCaseFiles() });
});

app.use("/api", decideRouter);

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
}

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  const indexFile = path.join(clientDist, "index.html");
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.json({
    service: "TruthLedger API",
    hint: "Start the UI with `npm run dev` (Vite on :5173) or build it first.",
  });
});

app.use((req, res) => {
  res.status(404).json({ error: `Not found: ${req.method} ${req.path}` });
});

// Body-parser and middleware failures still return the safe, schema-valid
// escalate response instead of an HTML error page.
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[TruthLedger] request middleware failed:", err);
  res.status(200).json(safeFallback("UNKNOWN", err instanceof Error ? err.message : "Invalid request body"));
});

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  const port = Number(process.env.PORT) || 3001;
  app.listen(port, () => {
    console.log(`[TruthLedger] API listening on http://localhost:${port}`);
    console.log(
      `[TruthLedger] claim extractor: ${
        isLLMConfigured() ? "Claude API" : "offline heuristic (set ANTHROPIC_API_KEY for Claude)"
      }`,
    );
  });
}
