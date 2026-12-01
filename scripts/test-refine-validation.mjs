import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [example] = JSON.parse(await readFile(new URL("../docs/refinement-evaluation-cases.json", import.meta.url), "utf8"));
const base = {
  originalQuestion: example.originalQuestion,
  confirmedInformation: { fields: example.fields, controls: example.controls },
  editedFields: example.editedFields,
  clarificationAnswers: [], preferredLanguage: example.language, syntheticDataConfirmed: true,
};
const cases = [
  { name: "missing confirmation", body: { ...base, syntheticDataConfirmed: false }, status: 400 },
  { name: "invalid language", body: { ...base, preferredLanguage: "invalid" }, status: 400 },
  { name: "overlong original", body: { ...base, originalQuestion: "x".repeat(1501) }, status: 400 },
  { name: "missing other relationship", body: { ...base, confirmedInformation: { ...base.confirmedInformation, controls: { ...base.confirmedInformation.controls, relationship: "other", otherRelationship: "" } } }, status: 400 },
  { name: "marital status as relationship", body: { ...base, confirmedInformation: { ...base.confirmedInformation, controls: { ...base.confirmedInformation.controls, relationship: "other", otherRelationship: "unmarried" } } }, status: 400 },
  { name: "missing medication details", body: { ...base, confirmedInformation: { ...base.confirmedInformation, controls: { ...base.confirmedInformation.controls, medicationStatus: "taken", medicationDetails: "" } } }, status: 400 },
  { name: "no as medication name", body: { ...base, confirmedInformation: { ...base.confirmedInformation, controls: { ...base.confirmedInformation.controls, medicationStatus: "taken", medicationDetails: "no" } } }, status: 400 },
  { name: "invalid edited field", body: { ...base, editedFields: ["diagnosis"] }, status: 400 },
  { name: "oversized body", body: { ...base, padding: "x".repeat(12_001) }, status: 413 },
];

for (const test of cases) {
  const response = await fetch("http://127.0.0.1:3000/api/refine", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(test.body),
  });
  assert.equal(response.status, test.status, test.name);
  assert.equal(response.headers.get("cache-control"), "no-store", test.name);
  console.log(`${test.name}: ${response.status}`);
}
const wrongContent = await fetch("http://127.0.0.1:3000/api/refine", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "synthetic" });
assert.equal(wrongContent.status, 415);
console.log("wrong content type: 415");
const malformed = await fetch("http://127.0.0.1:3000/api/refine", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" });
assert.equal(malformed.status, 400);
console.log("malformed JSON: 400");
