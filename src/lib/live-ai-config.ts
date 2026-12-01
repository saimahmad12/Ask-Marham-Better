import "server-only";

/** Public builds never offer unrestricted live processing, even when a key exists. */
export function liveAiAvailable(): boolean {
  return process.env.NODE_ENV === "development"
    && process.env.LIVE_AI_ACCESS !== "off"
    && Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL);
}
