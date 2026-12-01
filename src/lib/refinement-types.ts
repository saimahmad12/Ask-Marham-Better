import type { StructuredQuestionData } from "./question-types";

export const relationshipOptions = ["not-specified", "myself", "mother", "father", "child", "spouse", "sibling", "other"] as const;
export type PatientRelationship = (typeof relationshipOptions)[number];
export const medicationOptions = ["not-specified", "none", "taken"] as const;
export type MedicationStatus = (typeof medicationOptions)[number];

export interface RefinementControls {
  relationship: PatientRelationship;
  otherRelationship: string;
  maritalStatus: string;
  medicationStatus: MedicationStatus;
  medicationDetails: string;
}

export const relationshipLabels: Record<PatientRelationship, string> = {
  "not-specified": "Not specified", myself: "Myself", mother: "Mother", father: "Father",
  child: "Child", spouse: "Spouse", sibling: "Sibling", other: "Other",
};

export const medicationLabels: Record<MedicationStatus, string> = {
  "not-specified": "Not specified", none: "No medication taken", taken: "Medication taken",
};

const maritalWords = /^(unmarried|single|married|divorced|widowed|غیر شادی شدہ|شادی شدہ)$/iu;
const noMedicationWords = /^(no|none|no medication taken|not taken|koi dawa nahi li|koi dawa nahi li hai|کوئی دوا نہیں لی)$/iu;
const firstPerson = /\b(i|my|me|mujhe|mere|meri|main)\b|مجھے|میرے|میری|میں/iu;

export const isMaritalStatusValue = (value: string) => maritalWords.test(value.trim());
export const isNoMedicationValue = (value: string) => noMedicationWords.test(value.trim());

export function inferRefinementControls(fields: StructuredQuestionData, originalQuestion: string): RefinementControls {
  const rawRelationship = fields.patientRelationship.trim();
  const relationshipText = rawRelationship.toLowerCase();
  const relationship = ((): PatientRelationship => {
    if (isMaritalStatusValue(rawRelationship)) return firstPerson.test(originalQuestion) ? "myself" : "not-specified";
    if (!rawRelationship) return firstPerson.test(originalQuestion) ? "myself" : "not-specified";
    if (/^(self|myself|me|i)$/iu.test(relationshipText)) return "myself";
    if (/\b(mother|mom|mum|ammi|ami)\b|ماں|امی/u.test(relationshipText)) return "mother";
    if (/\b(father|dad|abu|abba)\b|والد|ابو/u.test(relationshipText)) return "father";
    if (/\b(child|son|daughter|beta|beti)\b|بچہ|بیٹا|بیٹی/u.test(relationshipText)) return "child";
    if (/\b(spouse|husband|wife)\b|شوہر|بیوی/u.test(relationshipText)) return "spouse";
    if (/\b(sibling|brother|sister|bhai|behen)\b|بھائی|بہن/u.test(relationshipText)) return "sibling";
    return "other";
  })();

  const rawMedication = fields.medication.trim();
  const noMedication = isNoMedicationValue(rawMedication);
  return {
    relationship,
    otherRelationship: relationship === "other" ? rawRelationship : "",
    maritalStatus: isMaritalStatusValue(rawRelationship) ? rawRelationship : "",
    medicationStatus: !rawMedication ? "not-specified" : noMedication ? "none" : "taken",
    medicationDetails: rawMedication && !noMedication ? rawMedication : "",
  };
}

export function confirmedFields(fields: StructuredQuestionData, controls: RefinementControls): StructuredQuestionData {
  return {
    ...fields,
    patientRelationship: controls.relationship === "other" ? controls.otherRelationship.trim()
      : controls.relationship === "myself" || controls.relationship === "not-specified" ? "" : controls.relationship,
    medication: controls.medicationStatus === "none" ? "No medication taken"
      : controls.medicationStatus === "taken" ? controls.medicationDetails.trim() : "",
  };
}
