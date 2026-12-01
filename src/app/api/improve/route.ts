import { improveWithGemini, InvalidAiResponseError } from "@/lib/gemini-question-service";
import { mapGeminiError } from "@/lib/gemini-error-response";
import { improveRequestSchema } from "@/lib/question-schema";
import { allowAiRequest } from "@/lib/ai-rate-limit";
import { liveAiAvailable } from "@/lib/live-ai-config";

const MAX_BODY_CHARS = 8000;

function json(body: object, status: number, extraHeaders?: Record<string, string>) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extraHeaders },
  });
}

export async function POST(request: Request) {
  if (!liveAiAvailable()) {
    return json({ code: "LIVE_AI_DISABLED", message: "Live AI is available only in a configured local development session." }, 503);
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return json({ code: "INVALID_REQUEST", message: "Send a JSON request." }, 415);
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_CHARS) return json({ code: "INVALID_REQUEST", message: "The request is too large." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ code: "INVALID_REQUEST", message: "The request must contain valid JSON." }, 400);
  }

  const parsed = improveRequestSchema.safeParse(body);
  if (!parsed.success) {
    return json({ code: "INVALID_REQUEST", message: "Enter a question of 1–1500 characters, choose a valid language, and confirm that the text is synthetic." }, 400);
  }

  if (!allowAiRequest()) {
    return json({ code: "RATE_LIMITED", message: "Too many live requests. Please wait about a minute before retrying." }, 429, { "Retry-After": "60" });
  }

  try {
    const result = await improveWithGemini(parsed.data);
    return json(result, 200);
  } catch (error) {
    if (error instanceof InvalidAiResponseError) {
      return json({ code: "INVALID_AI_RESPONSE", message: "The AI response could not be safely displayed. Please retry." }, 502);
    }
    const safe = mapGeminiError(error);
    return json({ code: safe.code, message: safe.message }, safe.status,
      safe.retryAfter ? { "Retry-After": safe.retryAfter } : undefined);
  }
}
