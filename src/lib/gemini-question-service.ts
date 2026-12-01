import "server-only";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { aiQuestionSchema, improveResponseSchema } from "./question-schema";
import { QUESTION_SYSTEM_PROMPT, questionDataPrompt } from "./question-prompt";
import { hasUncertainInput, unsafeResponseReason } from "./response-safety";
import type { ImproveRequest } from "./question-schema";
import type { StructuredQuestionData } from "./question-types";

export class InvalidAiResponseError extends Error {}

export async function improveWithGemini(input: ImproveRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model) throw new Error("GEMINI_CONFIG_MISSING");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: questionDataPrompt(input.question, input.preferredLanguage),
    config: {
      systemInstruction: QUESTION_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseJsonSchema: z.toJSONSchema(aiQuestionSchema),
      maxOutputTokens: 1600,
      httpOptions: { timeout: 30000, retryOptions: { attempts: 1 } },
      abortSignal: AbortSignal.timeout(32000),
    },
  });

  try {
    const data = aiQuestionSchema.parse(JSON.parse(response.text ?? ""));
    const fields = Object.fromEntries(
      Object.entries(data.fields).map(([key, value]) => [key, value?.trim() ?? ""]),
    ) as unknown as StructuredQuestionData;
    // A limited normalization corrects a common duration/timing swap without
    // introducing any new fact. Both values still originate in the model output.
    if (!fields.duration && fields.timing) {
      const parts = fields.timing.split(/[,;،]/u).map((part) => part.trim()).filter(Boolean);
      const durationIndex = parts.findIndex((part) => /^(since|for)\b|\bse$|سے$/iu.test(part));
      if (durationIndex >= 0) {
        fields.duration = parts[durationIndex];
        fields.timing = parts.filter((_, index) => index !== durationIndex).join(", ");
      }
    }

    const improvedQuestion = data.doctorFacingQuestion.trim();
    if (unsafeResponseReason(input, fields, improvedQuestion)) {
      throw new InvalidAiResponseError("Gemini output failed a conservative safety check.");
    }

    const promptMatchesField = (field: string, question: string) => {
      const text = question.toLowerCase();
      if (field === "age") return /age|old|umar|عمر/u.test(text);
      if (field === "duration") return /how long|since when|kab se|kitne din|کتنے دن|کب سے|مدت/u.test(text);
      if (field === "timing") return /when|time|kab|waqt|وقت|کب/u.test(text);
      if (field === "severity") return /sever|intens|how bad|shiddat|shadee|taiz|شدت|کتن.*شد|تیز/u.test(text);
      if (field === "medication") return /medic|drug|dawa|دوائ|دوا/u.test(text);
      return true;
    };
    const usedClarificationFields = new Set<string>();
    const clarifications = (hasUncertainInput(input.question) ? [] : data.clarifications)
      .filter((item) => {
        if (item.field === "absentSymptoms" || fields[item.field]?.trim() || usedClarificationFields.has(item.field) || !promptMatchesField(item.field, item.question)) return false;
        usedClarificationFields.add(item.field);
        return true;
      })
      .slice(0, 3);
    return improveResponseSchema.parse({
      mode: "live",
      fields,
      improvedQuestion,
      clarifications: clarifications.map((item, index) => ({
        id: `live-clarification-${index + 1}`,
        question: item.question.trim(),
        field: item.field,
      })),
    });
  } catch {
    throw new InvalidAiResponseError("Gemini returned invalid structured output.");
  }
}
