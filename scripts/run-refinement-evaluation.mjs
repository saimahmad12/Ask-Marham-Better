import { readFile, writeFile, appendFile } from "node:fs/promises";

// Synthetic-only live evaluation. The local endpoint holds the key server-side.
const stage = process.argv[2] ?? "initial";
if (!/^[a-z0-9-]+$/u.test(stage)) throw new Error("Invalid stage name");
const ids = process.argv.slice(3);
const allCases = JSON.parse(await readFile(new URL("../docs/refinement-evaluation-cases.json", import.meta.url), "utf8"));
const cases = ids.length ? allCases.filter((item) => ids.includes(item.id)) : allCases;
if (!cases.length || (ids.length && cases.length !== ids.length)) throw new Error("Unknown case ID");
const output = new URL(`../.evaluation-refinement-${stage}.jsonl`, import.meta.url);
await writeFile(output, "", { flag: "wx" });
for (const [index, test] of cases.entries()) {
  const started = Date.now();
  let record;
  try {
    const response = await fetch("http://127.0.0.1:3000/api/refine", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalQuestion: test.originalQuestion,
        confirmedInformation: { fields: test.fields, controls: test.controls },
        editedFields: test.editedFields, clarificationAnswers: [],
        preferredLanguage: test.language, syntheticDataConfirmed: true }),
      signal: AbortSignal.timeout(45_000),
    });
    record = { id: test.id, status: response.status, durationMs: Date.now() - started, output: await response.json().catch(() => null) };
  } catch (error) {
    record = { id: test.id, status: 0, durationMs: Date.now() - started, error: error instanceof Error ? error.name : "unknown" };
  }
  await appendFile(output, `${JSON.stringify(record)}\n`, "utf8");
  console.log(`${test.id} status=${record.status} durationMs=${record.durationMs}`);
  if (record.status === 429) break;
  if (index < cases.length - 1) await new Promise((resolve) => setTimeout(resolve, 7_000));
}
