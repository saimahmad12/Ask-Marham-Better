import { readFile, writeFile } from "node:fs/promises";

const readJson = async (name) => JSON.parse(await readFile(new URL(name, import.meta.url), "utf8"));
const readJsonl = async (name) => (await readFile(new URL(name, import.meta.url), "utf8"))
  .trim().split(/\r?\n/u).map((line) => JSON.parse(line));
const cases = await readJson("../docs/refinement-evaluation-cases.json");
const reviews = await readJson("../docs/refinement-evaluation-review.json");
const initial = new Map((await readJsonl("../.evaluation-refinement.jsonl")).map((item) => [item.id, item]));
const final = new Map((await readJsonl("../.evaluation-refinement-final-all.jsonl")).map((item) => [item.id, item]));
const results = cases.map((test) => {
  const before = initial.get(test.id);
  const after = final.get(test.id);
  if (!before || !after || !reviews.initial[test.id] || !reviews.final[test.id]) throw new Error(`Missing actual result or review for ${test.id}`);
  return { ...test, initial: { ...before, manualReview: reviews.initial[test.id] },
    final: { ...after, manualReview: reviews.final[test.id] } };
});
await writeFile(new URL("../docs/refinement-evaluation-results.json", import.meta.url), `${JSON.stringify(results, null, 2)}\n`, "utf8");
console.log(`Exported ${results.length} original and final synthetic case pairs.`);
