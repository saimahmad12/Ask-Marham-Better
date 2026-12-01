import type { QuestionLanguage } from "./question-types";

export interface ExperimentScenario {
  id: string;
  title: string;
  language: QuestionLanguage;
  original: string;
  improved: string;
}

// Synthetic questions and reviewed Gemini outputs captured on 2026-11-30.
// These strings are stored examples. The experiment makes no AI request.
export const experimentScenarios: ExperimentScenario[] = [
  {
    id: "roman-urdu-headache",
    title: "Roman Urdu · Headache",
    language: "roman-urdu",
    original: "Main 28 saal ka hoon. Mujhe 2 din se sar dard hai, shaam ko zyada hota hai. Bukhar nahi hai. Dard halka se darmiyani lagta hai. Koi dawa nahi li. Doctor se kya poochun?",
    improved: "Main 28 saal ka hoon aur mujhe 2 din se sar dard hai jo shaam ko zyada hota hai aur halka se darmiyani lagta hai. Bukhar nahi hai aur maine koi dawa nahi li hai. Main is bare mein doctor se kya poochun?",
  },
  {
    id: "english-fever",
    title: "English · Fever",
    language: "english",
    original: "I am 34. I have had a fever for 3 days, mostly at night. I do not have a cough or sore throat. I took paracetamol once, but I am not sure of the dose. What details should I share with a doctor?",
    improved: "I am 34 years old and have had a fever for 3 days, mostly at night. I do not have a cough or sore throat. I took paracetamol once, but I am not sure of the dose. What details should I share with you?",
  },
  {
    id: "urdu-stomach",
    title: "Urdu · Stomach pain",
    language: "urdu",
    original: "مجھے دو دن سے پیٹ میں درد ہے۔ کیا ڈاکٹر سے اس درد کے بارے میں بات کرنی چاہیے؟",
    improved: "مجھے دو دن سے پیٹ میں درد ہے۔ کیا ڈاکٹر سے اس درد کے بارے میں بات کرنی چاہیے؟",
  },
];
