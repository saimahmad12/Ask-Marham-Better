import { z } from "zod";
import { languageSchema } from "./question-schema";
import { isMaritalStatusValue, isNoMedicationValue, medicationOptions, relationshipOptions } from "./refinement-types";

const detail = z.string().trim().max(500);
export const confirmedFieldsSchema = z.strictObject({
  age: detail, patientRelationship: detail, mainConcern: detail, symptoms: detail,
  absentSymptoms: detail, duration: detail, timing: detail, severity: detail,
  medication: detail, relevantInformation: detail, doctorQuestion: detail,
});

export const refinementControlsSchema = z.strictObject({
  relationship: z.enum(relationshipOptions),
  otherRelationship: z.string().trim().max(100),
  maritalStatus: z.string().trim().max(100),
  medicationStatus: z.enum(medicationOptions),
  medicationDetails: z.string().trim().max(300),
}).refine((value) => value.relationship !== "other" || !!value.otherRelationship,
  "Describe the relationship when Other is selected.")
  .refine((value) => value.relationship !== "other" || !isMaritalStatusValue(value.otherRelationship),
    "Use the marital status field for unmarried or married.")
  .refine((value) => value.medicationStatus !== "taken" || !!value.medicationDetails,
    "Add details when Medication taken is selected.")
  .refine((value) => value.medicationStatus !== "taken" || !isNoMedicationValue(value.medicationDetails),
    "Choose No medication taken instead of entering no as a medicine.");

const editedFieldSchema = z.enum([
  "age", "patientRelationship", "mainConcern", "symptoms", "absentSymptoms", "duration",
  "timing", "severity", "medication", "relevantInformation", "doctorQuestion",
  "relationship", "otherRelationship", "maritalStatus", "medicationStatus", "medicationDetails",
]);
const clarificationFieldSchema = z.enum([
  "age", "patientRelationship", "mainConcern", "symptoms", "absentSymptoms", "duration",
  "timing", "severity", "medication", "relevantInformation", "doctorQuestion",
]);

export const refineRequestSchema = z.strictObject({
  originalQuestion: z.string().trim().min(1).max(1500),
  confirmedInformation: z.strictObject({ fields: confirmedFieldsSchema, controls: refinementControlsSchema }),
  editedFields: z.array(editedFieldSchema).max(16),
  clarificationAnswers: z.array(z.strictObject({
    field: clarificationFieldSchema,
    question: z.string().trim().max(250),
    answer: z.string().trim().max(500),
    skipped: z.boolean(),
  })).max(3),
  preferredLanguage: languageSchema,
  syntheticDataConfirmed: z.literal(true),
});

export const refineAiSchema = z.object({ finalQuestion: z.string().trim().min(1).max(2500) });
export const refineResponseSchema = z.strictObject({ mode: z.literal("live"), finalQuestion: z.string().trim().min(1).max(2500) });
export type RefineRequest = z.infer<typeof refineRequestSchema>;
