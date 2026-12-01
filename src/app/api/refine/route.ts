import { refineWithGemini } from "@/lib/gemini-refine-service";
import { InvalidAiResponseError } from "@/lib/gemini-question-service";
import { mapGeminiError } from "@/lib/gemini-error-response";
import { refineRequestSchema } from "@/lib/refine-schema";
import { confirmedFields } from "@/lib/refinement-types";
import { allowAiRequest } from "@/lib/ai-rate-limit";
import { liveAiAvailable } from "@/lib/live-ai-config";

const MAX_BODY_CHARS = 12_000;
const json = (body: object, status: number, headers?: Record<string, string>) => Response.json(body,
  { status, headers: { "Cache-Control": "no-store", ...headers } });

export async function POST(request: Request) {
  if (!liveAiAvailable()) return json({ code: "LIVE_AI_DISABLED", message: "Live AI is available only in a configured local development session." }, 503);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json({ code: "INVALID_REQUEST", message: "Send a JSON request." }, 415);

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_CHARS) return json({ code: "INVALID_REQUEST", message: "The request is too large." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ code: "INVALID_REQUEST", message: "The request must contain valid JSON." }, 400);
  }

  const parsed = refineRequestSchema.safeParse(body);
  if (!parsed.success) return json({ code: "INVALID_REQUEST", message: "Review the fields, select a relationship and medication status, and confirm synthetic information." }, 400);
  const { fields, controls } = parsed.data.confirmedInformation;
  if (controls.relationship === "other" && !controls.otherRelationship.trim()) return json({ code: "INVALID_REQUEST", message: "Describe the patient relationship." }, 400);
  if (controls.medicationStatus === "taken" && !controls.medicationDetails.trim()) return json({ code: "INVALID_REQUEST", message: "Add medication details or change the medication status." }, 400);
  const confirmed = confirmedFields(fields, controls);
  if (![confirmed.mainConcern, confirmed.symptoms, confirmed.relevantInformation, confirmed.doctorQuestion].some(Boolean)) {
    return json({ code: "INVALID_REQUEST", message: "Add at least one confirmed concern or question before generating." }, 400);
  }
  if (!allowAiRequest()) return json({ code: "RATE_LIMITED", message: "Too many live requests. Please wait about a minute before retrying." }, 429, { "Retry-After": "60" });

  try {
    return json(await refineWithGemini(parsed.data), 200);
  } catch (error) {
    if (error instanceof InvalidAiResponseError) return json({ code: "INVALID_AI_RESPONSE", message: "The final AI draft could not be safely displayed. Review your fields and retry." }, 502);
    const safe = mapGeminiError(error);
    return json({ code: safe.code, message: safe.message }, safe.status, safe.retryAfter ? { "Retry-After": safe.retryAfter } : undefined);
  }
}
