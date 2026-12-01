import type { ExampleQuestion, MockImprovementResult } from "./question-types";

export const exampleQuestions: ExampleQuestion[] = [
  {
    id: "headache",
    title: "Roman Urdu · Headache",
    language: "roman-urdu",
    text: "Main 28 saal ka hoon. Mujhe 2 din se sar dard hai, shaam ko zyada hota hai. Bukhar nahi hai. Dard halka se darmiyani lagta hai. Koi dawa nahi li. Doctor se kya poochun?",
  },
  {
    id: "fever",
    title: "English · Fever",
    language: "english",
    text: "I am 34. I have had a fever for 3 days, mostly at night. I do not have a cough or sore throat. I took paracetamol once, but I am not sure of the dose. What details should I share with a doctor?",
  },
  {
    id: "stomach",
    title: "اردو · پیٹ میں درد",
    language: "urdu",
    text: "مجھے دو دن سے پیٹ میں درد ہے۔ کیا ڈاکٹر سے اس درد کے بارے میں بات کرنی چاہیے؟",
  },
  {
    id: "edited-headache-regression",
    title: "Roman Urdu input · English question",
    language: "english",
    text: "mere sar me dard hai 2 din sy",
  },
];

// Every populated field below is taken directly from its matching fictional example.
const demoResponses: Record<string, Extract<MockImprovementResult, { status: "demo" }>> = {
  headache: {
    status: "demo",
    improvedQuestion: "Main 28 saal ka hoon aur mujhe 2 din se sar dard hai jo shaam ko zyada hota hai aur halka se darmiyani lagta hai. Bukhar nahi hai aur maine koi dawa nahi li hai. Main is bare mein doctor se kya poochun?",
    fields: {
      age: "28 saal",
      patientRelationship: "",
      mainConcern: "sar dard",
      symptoms: "sar dard",
      absentSymptoms: "bukhar nahi hai",
      duration: "2 din se",
      timing: "shaam ko zyada hota hai",
      severity: "halka se darmiyani",
      medication: "koi dawa nahi li",
      relevantInformation: "",
      doctorQuestion: "Doctor se kya poochun?",
    },
    clarifications: [
      { id: "headache-location", question: "Sar dard kis jagah hota hai, agar maloom ho?", field: "relevantInformation" },
    ],
  },
  fever: {
    status: "demo",
    improvedQuestion: "I am 34 years old and have had a fever for 3 days, mostly at night. I do not have a cough or sore throat. I took paracetamol once, but I am not sure of the dose. What details should I share with you?",
    fields: {
      age: "34 years",
      patientRelationship: "",
      mainConcern: "Fever",
      symptoms: "Fever",
      absentSymptoms: "No cough or sore throat",
      duration: "3 days",
      timing: "Mostly at night",
      severity: "",
      medication: "Paracetamol taken once; dose uncertain",
      relevantInformation: "",
      doctorQuestion: "What details should I share with a doctor?",
    },
    clarifications: [
      { id: "fever-temperature", question: "Do you know your highest measured temperature?", field: "relevantInformation" },
      { id: "fever-severity", question: "How severe does the fever feel to you?", field: "severity" },
    ],
  },
  stomach: {
    status: "demo",
    improvedQuestion: "مجھے دو دن سے پیٹ میں درد ہے، کیا مجھے اس درد کے بارے میں بات کرنی چاہیے؟",
    fields: {
      age: "",
      patientRelationship: "",
      mainConcern: "پیٹ میں درد",
      symptoms: "پیٹ میں درد",
      absentSymptoms: "",
      duration: "دو دن",
      timing: "",
      severity: "",
      medication: "",
      relevantInformation: "",
      doctorQuestion: "کیا ڈاکٹر سے اس درد کے بارے میں بات کرنی چاہیے؟",
    },
    clarifications: [
      { id: "stomach-age", question: "آپ کی عمر کیا ہے؟", field: "age" },
      { id: "stomach-timing", question: "درد کب زیادہ ہوتا ہے؟", field: "timing" },
      { id: "stomach-medication", question: "کیا آپ نے کوئی دوا لی ہے؟", field: "medication" },
    ],
  },
  "edited-headache-regression": {
    status: "demo",
    // Previously observed Live AI wording for this exact synthetic input; stored, not a live call.
    improvedQuestion: "Doctor, I have been experiencing a headache for 2 days. What should I discuss about this?",
    fields: {
      age: "",
      patientRelationship: "",
      mainConcern: "headache",
      symptoms: "sar me dard",
      absentSymptoms: "",
      duration: "2 days",
      timing: "",
      severity: "",
      medication: "",
      relevantInformation: "",
      doctorQuestion: "",
    },
    clarifications: [],
  },
};

function normalize(value: string): string {
  return value.trim().replace(/\s+/gu, " ").toLocaleLowerCase();
}

export async function improveQuestionMock(input: string): Promise<MockImprovementResult> {
  // Small delay makes the local demo loading state visible; no network request is made.
  await new Promise((resolve) => setTimeout(resolve, 550));
  const example = exampleQuestions.find((item) => normalize(item.text) === normalize(input));

  if (!example) {
    return {
      status: "unavailable",
      message: "Demo mode has stored responses only for the four fictional examples shown below. Choose an example to continue. Your text was not sent or stored.",
    };
  }

  const response = demoResponses[example.id];
  return {
    status: "demo",
    fields: { ...response.fields },
    clarifications: response.clarifications.map((item) => ({ ...item })),
    improvedQuestion: response.improvedQuestion,
  };
}
