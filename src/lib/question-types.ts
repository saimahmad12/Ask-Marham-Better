export type QuestionLanguage = "roman-urdu" | "english" | "urdu";

export interface StructuredQuestionData {
  age: string;
  patientRelationship: string;
  mainConcern: string;
  symptoms: string;
  absentSymptoms: string;
  duration: string;
  timing: string;
  severity: string;
  medication: string;
  relevantInformation: string;
  doctorQuestion: string;
}

export type QuestionField = keyof StructuredQuestionData;

export interface ClarificationPrompt {
  id: string;
  question: string;
  field: QuestionField;
}

export interface ImprovementResult {
  mode: "live" | "demo";
  fields: StructuredQuestionData;
  clarifications: ClarificationPrompt[];
  improvedQuestion: string;
}

export interface ExampleQuestion {
  id: string;
  title: string;
  language: QuestionLanguage;
  text: string;
}

export type MockImprovementResult =
  | {
      status: "demo";
      fields: StructuredQuestionData;
      clarifications: ClarificationPrompt[];
      improvedQuestion: string;
    }
  | { status: "unavailable"; message: string };

export const fieldLabels: Record<QuestionField, string> = {
  age: "Age",
  patientRelationship: "Patient relationship",
  mainConcern: "Main concern",
  symptoms: "Symptoms",
  absentSymptoms: "Explicitly absent symptoms",
  duration: "Duration",
  timing: "Timing",
  severity: "Severity",
  medication: "Medication already taken",
  relevantInformation: "Other relevant information",
  doctorQuestion: "Question for the doctor",
};

export const fieldOrder: QuestionField[] = [
  "age", "patientRelationship", "mainConcern", "symptoms", "absentSymptoms", "duration",
  "timing", "severity", "medication", "relevantInformation", "doctorQuestion",
];

export function directionFor(language: QuestionLanguage): "rtl" | "ltr" {
  return language === "urdu" ? "rtl" : "ltr";
}

const urduLabels: Record<QuestionField, string> = {
  age: "عمر",
  patientRelationship: "مریض سے رشتہ",
  mainConcern: "بنیادی مسئلہ",
  symptoms: "علامات",
  absentSymptoms: "وہ علامات جو موجود نہیں",
  duration: "مدت",
  timing: "وقت",
  severity: "شدت",
  medication: "پہلے لی گئی دوا",
  relevantInformation: "دیگر متعلقہ معلومات",
  doctorQuestion: "ڈاکٹر سے سوال",
};

const romanUrduLabels: Record<QuestionField, string> = {
  age: "Umar",
  patientRelationship: "Mareez se rishta",
  mainConcern: "Bunyadi masla",
  symptoms: "Alamat",
  absentSymptoms: "Jo alamat nahi hain",
  duration: "Muddat",
  timing: "Waqt",
  severity: "Shiddat",
  medication: "Pehle li gayi dawa",
  relevantInformation: "Dusri mutaliqa maloomat",
  doctorQuestion: "Doctor se sawal",
};

export function formatDoctorQuestion(fields: StructuredQuestionData, language: QuestionLanguage = "english"): string {
  const labels = language === "urdu" ? urduLabels : language === "roman-urdu" ? romanUrduLabels : fieldLabels;
  return fieldOrder
    .filter((field) => fields[field].trim())
    .map((field) => `${labels[field]}: ${fields[field].trim()}`)
    .join("\n");
}
