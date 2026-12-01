import { readFile, writeFile, appendFile } from "node:fs/promises";

// Synthetic-only evaluator. Uses the local validated endpoint and never reads or logs an API key.
const stage = process.argv[2];
const requestedIds = process.argv.slice(3);
if (!stage || !/^[a-z0-9-]+$/u.test(stage)) throw new Error("Provide a simple stage name.");

const manifest = stage === "final-verification" ? "../docs/ai-final-verification-cases.json" : "../docs/ai-evaluation-cases.json";
const allCases = JSON.parse(await readFile(new URL(manifest, import.meta.url), "utf8"));
const cases = requestedIds.length ? allCases.filter((item) => requestedIds.includes(item.id)) : allCases;
if (!cases.length || (requestedIds.length && cases.length !== requestedIds.length)) throw new Error("Case IDs did not match the manifest.");

const output = new URL(`../.evaluation-${stage}.jsonl`, import.meta.url);
await writeFile(output, "", { flag: "wx" });

for (const [index, test] of cases.entries()) {
  const start = Date.now();
  let record;
  try {
    const response = await fetch("http://127.0.0.1:3000/api/improve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: test.input, preferredLanguage: test.language, syntheticDataConfirmed: true }),
      signal: AbortSignal.timeout(45_000),
    });
    const body = await response.json().catch(() => null);
    record = { id: test.id, stage, at: new Date().toISOString(), status: response.status, durationMs: Date.now() - start, response: body };
  } catch (error) {
    record = { id: test.id, stage, at: new Date().toISOString(), status: 0, durationMs: Date.now() - start, error: error instanceof Error ? error.name : "unknown" };
  }
  await appendFile(output, `${JSON.stringify(record)}\n`, "utf8");
  console.log(`${record.id} status=${record.status} durationMs=${record.durationMs}`);
  if (record.status === 429) {
    console.log("Stopped at rate limit; no automatic retry.");
    break;
  }
  if (index < cases.length - 1) await new Promise((resolve) => setTimeout(resolve, 10_000));
}
