import type { QuestionLanguage, StructuredQuestionData } from "./question-types";
import { confirmedFields, type RefinementControls } from "./refinement-types";

const trim = (value: string) => value.trim().replace(/[.؟?!؛،,\s]+$/u, "");
const lowerStart = (value: string) => value.charAt(0).toLocaleLowerCase() + value.slice(1);
const finish = (value: string, language: QuestionLanguage) => {
  const text = value.trim();
  return !text ? "" : /[?؟]$/u.test(text) ? text : `${trim(text)}${language === "urdu" ? "۔" : "."}`;
};

function repeated(concern: string, symptom: string): boolean {
  const norm = (value: string) => trim(value).toLowerCase().replace(/\b(i have|mujhe|mere|meri)\b|مجھے|میرے|میری/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const a = norm(concern);
  const b = norm(symptom);
  if (!a || !b) return false;
  if (a === b) return true;
  const headache = /^(headache|sar(?: me)? dard|سر(?: میں)? درد)$/iu;
  const fever = /^(fever|bukhar|بخار)$/iu;
  return (headache.test(a) && headache.test(b)) || (fever.test(a) && fever.test(b));
}

function english(fields: StructuredQuestionData, controls: RefinementControls): string {
  const parts: string[] = [];
  const self = controls.relationship === "myself" || controls.relationship === "not-specified";
  const person = controls.relationship === "other" ? `my ${trim(controls.otherRelationship)}` : `my ${controls.relationship}`;
  const subject = self ? "I" : person;
  const age = trim(fields.age).replace(/\s+years?\s+old$/iu, "").replace(/\s+years?$/iu, "");
  const concern = lowerStart(trim(fields.mainConcern).replace(/^I have\s+/iu, ""));
  const duration = trim(fields.duration);
  if (age) parts.push(finish(self ? `I am ${age} years old` : `${person} is ${age} years old`, "english"));
  if (controls.maritalStatus.trim()) parts.push(finish(`${subject} ${self ? "am" : "is"} ${trim(controls.maritalStatus)}`, "english"));
  if (concern) {
    const article = /^(headache|fever|cough|rash|sore throat)$/iu.test(concern) ? "a " : "";
    const time = duration ? ` ${/^(for|since)\b/iu.test(duration) ? "" : "for "}${duration}` : "";
    parts.push(finish(`${subject} ${self ? "have" : "has"} ${article}${concern}${time}`, "english"));
  } else if (duration) parts.push(finish(`This has been happening ${/^(for|since)\b/iu.test(duration) ? "" : "for "}${duration}`, "english"));
  if (fields.symptoms.trim() && !repeated(concern, fields.symptoms)) parts.push(finish(`${subject} ${self ? "also have" : "also has"} ${trim(fields.symptoms)}`, "english"));
  if (fields.timing.trim()) parts.push(finish(`It is ${lowerStart(trim(fields.timing))}`, "english"));
  if (fields.severity.trim()) parts.push(finish(`The severity is ${trim(fields.severity)}`, "english"));
  if (fields.absentSymptoms.trim()) parts.push(finish(`${subject} ${self ? "have" : "has"} no ${trim(fields.absentSymptoms).replace(/^no\s+/iu, "")}`, "english"));
  if (controls.medicationStatus === "none") parts.push(finish(`${subject} ${self ? "have" : "has"} not taken any medication`, "english"));
  if (controls.medicationStatus === "taken" && controls.medicationDetails.trim()) {
    const detail = trim(controls.medicationDetails);
    const once = detail.match(/^(.+?) taken once(?:; dose uncertain)?$/iu);
    parts.push(finish(once ? `${subject} took ${once[1]} once${/dose uncertain/iu.test(detail) ? ", but the dose is uncertain" : ""}`
      : /^(i|my|they|he|she)\b/iu.test(detail) ? detail : `${subject} took ${detail}`, "english"));
  }
  if (fields.relevantInformation.trim()) parts.push(finish(fields.relevantInformation, "english"));
  parts.push(finish(fields.doctorQuestion.trim() || "Could we discuss this?", "english"));
  return parts.join(" ");
}

function romanUrdu(fields: StructuredQuestionData, controls: RefinementControls): string {
  const parts: string[] = [];
  const self = controls.relationship === "myself" || controls.relationship === "not-specified";
  const person = controls.relationship === "other" ? trim(controls.otherRelationship) : controls.relationship;
  const concern = trim(fields.mainConcern).replace(/^mujhe\s+/iu, "");
  const duration = trim(fields.duration);
  const time = duration ? `${duration}${/\b(se|sy)$/iu.test(duration) ? "" : " se"} ` : "";
  if (fields.age.trim()) parts.push(finish(self ? `Meri umar ${trim(fields.age)} hai` : `${person} ki umar ${trim(fields.age)} hai`, "roman-urdu"));
  if (controls.maritalStatus.trim()) parts.push(finish(self ? `Main ${trim(controls.maritalStatus)} hoon` : `${person} ${trim(controls.maritalStatus)} hain`, "roman-urdu"));
  if (concern) parts.push(finish(self ? `Mujhe ${time}${concern} hai` : `${person} ko ${time}${concern} hai`, "roman-urdu"));
  if (fields.symptoms.trim() && !repeated(concern, fields.symptoms)) parts.push(finish(fields.symptoms, "roman-urdu"));
  if (duration && !concern) parts.push(finish(`Yeh ${duration} hai`, "roman-urdu"));
  for (const value of [fields.timing, fields.severity, fields.absentSymptoms]) if (value.trim()) parts.push(finish(value, "roman-urdu"));
  if (controls.medicationStatus === "none") parts.push(finish(self ? "Maine koi dawa nahi li" : `${person} ne koi dawa nahi li`, "roman-urdu"));
  if (controls.medicationStatus === "taken" && controls.medicationDetails.trim()) parts.push(finish(controls.medicationDetails, "roman-urdu"));
  if (fields.relevantInformation.trim()) parts.push(finish(fields.relevantInformation, "roman-urdu"));
  parts.push(finish(fields.doctorQuestion.trim() || "Doctor se is bare mein kya baat karun?", "roman-urdu"));
  return parts.join(" ");
}

function urdu(fields: StructuredQuestionData, controls: RefinementControls): string {
  const parts: string[] = [];
  const self = controls.relationship === "myself" || controls.relationship === "not-specified";
  const names: Record<string, string> = { mother: "والدہ", father: "والد", child: "بچے", spouse: "شریک حیات", sibling: "بہن یا بھائی" };
  const person = controls.relationship === "other" ? trim(controls.otherRelationship) : names[controls.relationship];
  const concern = trim(fields.mainConcern).replace(/^مجھے\s*/u, "");
  const duration = trim(fields.duration);
  const time = duration ? `${duration}${duration.endsWith("سے") ? "" : " سے"} ` : "";
  if (fields.age.trim()) parts.push(finish(self ? `میری عمر ${trim(fields.age)} ہے` : `${person} کی عمر ${trim(fields.age)} ہے`, "urdu"));
  if (controls.maritalStatus.trim()) parts.push(finish(self ? `میری ازدواجی حیثیت ${trim(controls.maritalStatus)} ہے` : `${person} کی ازدواجی حیثیت ${trim(controls.maritalStatus)} ہے`, "urdu"));
  if (concern) parts.push(finish(self ? `مجھے ${time}${concern} ہے` : `${person} کو ${time}${concern} ہے`, "urdu"));
  if (fields.symptoms.trim() && !repeated(concern, fields.symptoms)) parts.push(finish(fields.symptoms, "urdu"));
  if (duration && !concern) parts.push(finish(`یہ ${duration} ہے`, "urdu"));
  for (const value of [fields.timing, fields.severity, fields.absentSymptoms]) if (value.trim()) parts.push(finish(value, "urdu"));
  if (controls.medicationStatus === "none") parts.push(finish(self ? "میں نے کوئی دوا نہیں لی" : `${person} نے کوئی دوا نہیں لی`, "urdu"));
  if (controls.medicationStatus === "taken" && controls.medicationDetails.trim()) parts.push(finish(controls.medicationDetails, "urdu"));
  if (fields.relevantInformation.trim()) parts.push(finish(fields.relevantInformation, "urdu"));
  parts.push(finish(fields.doctorQuestion.trim() || "کیا ہم اس بارے میں بات کر سکتے ہیں؟", "urdu"));
  return parts.join(" ");
}

/** Demo-only fallback. Live edited questions use /api/refine after an explicit click. */
export function composeDoctorQuestion(fields: StructuredQuestionData, language: QuestionLanguage, controls: RefinementControls): string {
  const safeFields = confirmedFields(fields, controls);
  return language === "urdu" ? urdu(safeFields, controls) : language === "roman-urdu" ? romanUrdu(safeFields, controls) : english(safeFields, controls);
}
