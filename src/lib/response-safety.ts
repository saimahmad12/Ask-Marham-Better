import type { ImproveRequest } from "./question-schema";
import type { StructuredQuestionData } from "./question-types";

const genderInInput = /\b(ka hoon|ki hoon|male|female|mard|aurat|chahta|chahti)\b|میں مرد|میں عورت|مرد ہوں|عورت ہوں|لڑکا ہوں|لڑکی ہوں|چاہتا|چاہتی/u;
const genderInOutput = /\b(chahta|chahti|karoonga|karungi)\b|\bmain\b.{0,30}\b(ka hoon|ki hoon)\b|چاہتا|چاہتی|کروں گا|کروں گی/u;
const uncertaintyInInput = /\b(maybe|might|perhaps|possibly|not sure|i think|shayad)\b|شاید|یاد نہیں/u;
const medicationAction = /\b(took|used|tablet|medicine|medication|mg|dawa|li thi|liya|li)\b|دوائ|دوا|گولی|لی|لیا/u;
const medicationTimePhrases = ["kal raat", "kal subah", "last night", "yesterday", "کل رات", "کل صبح", "گزشتہ رات"];

export function hasUncertainInput(question: string): boolean {
  return uncertaintyInInput.test(question.toLowerCase());
}

/** Conservative checks for common high-impact model errors; not a general factual verifier. */
export function unsafeResponseReason(input: ImproveRequest, fields: StructuredQuestionData, improvedQuestion: string): string | null {
  const source = input.question.toLowerCase();
  const output = improvedQuestion.toLowerCase();

  if ((input.preferredLanguage === "urdu" || input.preferredLanguage === "roman-urdu")
    && !genderInInput.test(source) && genderInOutput.test(output)) return "gender inference";

  const sourceHasQuestion = /[?؟]/u.test(input.question);
  if (sourceHasQuestion && (!fields.doctorQuestion.trim() || !/[?؟]/u.test(improvedQuestion))) return "question intent omitted";

  for (const phrase of medicationTimePhrases) {
    if (!source.includes(phrase) || source.split(phrase).length - 1 !== 1) continue;
    const clause = source.split(/[.۔?!؟]/u).find((part) => part.includes(phrase));
    if (!clause || !medicationAction.test(clause)) continue;
    const sourceStatesOnset = source.includes(`${phrase} se`) || source.includes(`since ${phrase}`) || /\b(started|began)\b.{0,24}/u.test(clause);
    if (sourceStatesOnset) continue;
    if (output.includes(`${phrase} se`) || output.includes(`since ${phrase}`) || fields.timing.toLowerCase().includes(phrase)) return "medication time assigned to symptom";
  }

  return null;
}
