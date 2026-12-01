export interface SafeGeminiError {
  status: number;
  code: string;
  message: string;
  retryAfter?: string;
}

export function mapGeminiError(error: unknown): SafeGeminiError {
  const status = typeof error === "object" && error !== null && "status" in error ? Number(error.status) : 0;
  const name = error instanceof Error ? error.name : "";
  if (status === 429) return { status: 429, code: "RATE_LIMITED", message: "Gemini is busy or rate limited. Please wait and retry.", retryAfter: "60" };
  if (status === 408 || status === 504 || name === "TimeoutError" || name === "AbortError") {
    return { status: 504, code: "TIMEOUT", message: "Gemini took too long to respond. Please retry." };
  }
  if (status === 401 || status === 403) return { status: 503, code: "CONFIGURATION_ERROR", message: "Live AI is not permitted for this API key." };
  return { status: 502, code: "AI_UNAVAILABLE", message: "Live AI could not process this question. Please retry." };
}
