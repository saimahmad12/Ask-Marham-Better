import { readFile, writeFile } from "node:fs/promises";

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const readJsonl = async (path) => (await readFile(new URL(path, import.meta.url), "utf8"))
  .trim().split(/\r?\n/u).map((line) => JSON.parse(line));
const cases = [
  ...await readJson("../docs/ai-evaluation-cases.json"),
  ...await readJson("../docs/ai-final-verification-cases.json"),
];
const byId = new Map(cases.map((test) => [test.id, test]));
const preReview = await readJson("../docs/ai-evaluation-review.json");
const regressionReview = await readJson("../docs/ai-regression-review.json");
const stages = ["pre-fix", "post-fix", "safety-regression", "final-verification"];
const columns = [
  "stage", "case_id", "category", "language", "synthetic_input", "expected_facts",
  "expected_negations", "expected_uncertainty", "expected_perspective", "expected_intent",
  "prohibited_changes", "http_status", "actual_output_or_error_json", "structured_ai_json_valid", "factual_preservation",
  "negation_preservation", "uncertainty_preservation", "patient_perspective", "language_accuracy",
  "intent_preservation", "invented_information", "unsolicited_medical_advice", "pass", "reason_for_failure_or_note",
];
const cell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
const grade = (value) => value === null || value === undefined ? "not applicable / not assessable" : String(value);
const rows = [columns.map(cell).join(",")];

for (const stage of stages) {
  const records = await readJsonl(`../.evaluation-${stage}.jsonl`);
  const reviews = stage === "pre-fix" ? preReview : regressionReview[stage];
  if (!reviews) throw new Error(`Missing review for ${stage}`);
  for (const record of records) {
    const test = byId.get(record.id);
    const review = reviews[record.id];
    if (!test || !review) throw new Error(`Missing case or review for ${stage}/${record.id}`);
    const valid = record.status === 200
      ? (record.response?.mode === "live" && !!record.response.fields)
      : "not assessable: model output suppressed";
    const values = [
      stage, test.id, test.category, test.language, test.input, JSON.stringify(test.expectedFacts),
      JSON.stringify(test.expectedNegations), JSON.stringify(test.expectedUncertainty),
      test.expectedPerspective, test.expectedIntent, JSON.stringify(test.prohibitedChanges),
      record.status, JSON.stringify(record.response ?? null), valid, grade(review.facts),
      grade(review.negation), grade(review.uncertainty), grade(review.perspective), grade(review.language),
      grade(review.intent), grade(review.invented), grade(review.advice), review.pass, review.reason,
    ];
    rows.push(values.map(cell).join(","));
  }
}
await writeFile(new URL("../docs/ai-evaluation-results.csv", import.meta.url), `${rows.join("\r\n")}\r\n`, "utf8");
console.log(`Exported ${rows.length - 1} actual live attempt rows.`);
