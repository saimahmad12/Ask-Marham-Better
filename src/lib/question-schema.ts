import { z } from "zod";

export const languageSchema = z.enum(["english", "urdu", "roman-urdu"]);

export const improveRequestSchema = z.strictObject({
  question: z.string().trim().min(1).max(1500),
  preferredLanguage: languageSchema,
  syntheticDataConfirmed: z.literal(true),
});

const extractedValue = z.string().nullable();
const questionFieldSchema = z.enum([
  "age", "patientRelationship", "mainConcern", "symptoms", "absentSymptoms",
  "duration", "timing", "severity", "medication", "relevantInformation", "doctorQuestion",
]);

export const aiQuestionSchema = z.object({
  fields: z.object({
    age: extractedValue,
    patientRelationship: extractedValue,
    mainConcern: extractedValue,
    symptoms: extractedValue,
    absentSymptoms: extractedValue,
    duration: extractedValue,
    timing: extractedValue,
    severity: extractedValue,
    medication: extractedValue,
    relevantInformation: extractedValue,
    doctorQuestion: extractedValue,
  }),
  doctorFacingQuestion: z.string(),
  clarifications: z.array(z.object({
    question: z.string(),
    field: questionFieldSchema,
  })).max(3),
});

export const improveResponseSchema = z.object({
  mode: z.literal("live"),
  fields: z.object({
    age: z.string(),
    patientRelationship: z.string(),
    mainConcern: z.string(),
    symptoms: z.string(),
    absentSymptoms: z.string(),
    duration: z.string(),
    timing: z.string(),
    severity: z.string(),
    medication: z.string(),
    relevantInformation: z.string(),
    doctorQuestion: z.string(),
  }),
  improvedQuestion: z.string().min(1),
  clarifications: z.array(z.object({ id: z.string(), question: z.string(), field: questionFieldSchema })).max(3),
});

export type ImproveRequest = z.infer<typeof improveRequestSchema>;
export type AiQuestion = z.infer<typeof aiQuestionSchema>;
