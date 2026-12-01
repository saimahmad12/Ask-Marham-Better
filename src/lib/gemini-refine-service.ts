import "server-only";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { refineAiSchema, refineResponseSchema, type RefineRequest } from "./refine-schema";
import { REFINE_SYSTEM_PROMPT, refineDataPrompt } from "./refine-prompt";
import { confirmedFields } from "./refinement-types";
import { InvalidAiResponseError } from "./gemini-question-service";

function checkRefinedOutput(input: RefineRequest, output: string): boolean {
  const { controls } = input.confirmedInformation;
  const fields = confirmedFields(input.confirmedInformation.fields, controls);
  if (!/[?؟]\s*$/u.test(output)) return false;
  const numerals = new Set(Object.values(fields).concat(controls.maritalStatus).flatMap((value) => value.match(/\d+(?:[.,]\d+)?/gu) ?? []));
  if ([...numerals].some((number) => !output.includes(number))) return false;
  if ((output.match(/\d+(?:[.,]\d+)?/gu) ?? []).some((number) => !numerals.has(number))) return false;
  if (controls.relationship === "myself" && input.preferredLanguage === "english" && /\bthey (?:are|have|took|report)\b/iu.test(output)) return false;
  if (controls.relationship === "myself" && /asking about unmarried|سوال غیر شادی شدہ کے بارے/u.test(output)) return false;
  const genderInSource = /\b(ka hoon|ki hoon|male|female|mard|aurat|chahta|chahti)\b|میں مرد|میں عورت|لڑکا ہوں|لڑکی ہوں|چاہتا|چاہتی/iu.test(input.originalQuestion);
  if (!genderInSource && (input.preferredLanguage === "urdu" || input.preferredLanguage === "roman-urdu")
    && /\b(chahta|chahti|karoonga|karungi)\b|چاہتا|چاہتی|کروں گا|کروں گی/iu.test(output)) return false;
  if (controls.maritalStatus && !output.toLowerCase().includes(controls.maritalStatus.toLowerCase())) return false;
  if (controls.medicationStatus === "none" && /\btook no\b/iu.test(output)) return false;
  if (controls.medicationStatus === "none") {
    const negativeMedication = input.preferredLanguage === "urdu" ? /دوا.{0,15}نہیں|نہیں.{0,15}دوا/u
      : input.preferredLanguage === "roman-urdu" ? /dawa.{0,15}(?:nahi|nahin|nai)|(?:nahi|nahin|nai).{0,15}dawa/iu
        : /no (?:medication|medicine)|not taken (?:any )?(?:medication|medicine)|haven't taken (?:any )?(?:medication|medicine)/iu;
    if (!negativeMedication.test(output)) return false;
  }
  if (controls.relationship === "spouse" && input.preferredLanguage === "english" && /\b(wife|husband)\b/iu.test(output)) return false;
  if (controls.relationship === "child" && input.editedFields.some((field) => field === "relationship" || field === "patientRelationship")
    && /\b(daughter|son|beti|beta)\b|بیٹی|بیٹا/iu.test(output)) return false;
  if (fields.doctorQuestion.includes("پوچھوں") && !output.includes("پوچھوں")) return false;
  if (controls.medicationStatus === "taken") {
    for (const phrase of ["yesterday", "last night", "kal raat", "kal subah", "کل رات", "کل صبح"]) {
      if (!controls.medicationDetails.toLowerCase().includes(phrase) || fields.duration.toLowerCase().includes(phrase)) continue;
      if (output.toLowerCase().includes(`since ${phrase}`) || output.toLowerCase().includes(`${phrase} se`) || output.includes(`${phrase} سے`)) return false;
    }
  }
  if (fields.doctorQuestion && /[?؟]/u.test(fields.doctorQuestion) && !/[?؟]/u.test(output)) return false;
  if (/^\s*(?:you should|take\s+\w+|start\s+\w+|stop\s+\w+)/iu.test(output)) return false;
  return true;
}

export async function refineWithGemini(input: RefineRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model) throw new Error("GEMINI_CONFIG_MISSING");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: refineDataPrompt(input),
    config: {
      systemInstruction: REFINE_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseJsonSchema: z.toJSONSchema(refineAiSchema),
      maxOutputTokens: 1200,
      httpOptions: { timeout: 30000, retryOptions: { attempts: 1 } },
      abortSignal: AbortSignal.timeout(32000),
    },
  });

  try {
    const parsed = refineAiSchema.parse(JSON.parse(response.text ?? ""));
    if (!checkRefinedOutput(input, parsed.finalQuestion)) throw new InvalidAiResponseError("Refined output failed a conservative check.");
    return refineResponseSchema.parse({ mode: "live", finalQuestion: parsed.finalQuestion });
  } catch {
    throw new InvalidAiResponseError("Gemini returned an invalid final question.");
  }
}
