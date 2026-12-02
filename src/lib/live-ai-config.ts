import "server-only";
import { redisRestConfig } from "./redis-rest-config";

export type LiveAiAccess = "off" | "local" | "reviewer";

/** Production is fail-closed: a key alone never enables public AI requests. */
export function liveAiAccessMode(): LiveAiAccess {
  const configuredModel = process.env.GEMINI_MODEL === "gemini-3.5-flash-lite";
  if (!process.env.GEMINI_API_KEY || !configuredModel) return "off";

  if (process.env.LIVE_AI_ACCESS === "reviewer") {
    const hashes = process.env.REVIEWER_ACCESS_CODE_HASHES?.split(",").map((value) => value.trim()) ?? [];
    if (!hashes.length || hashes.length > 20 || hashes.some((value) => !/^[a-f\d]{64}$/iu.test(value))) return "off";
    if (!redisRestConfig()) return "off";
    return "reviewer";
  }

  if (process.env.NODE_ENV === "development" && process.env.LIVE_AI_ACCESS !== "off") return "local";
  return "off";
}

export function liveAiAvailable(): boolean {
  return liveAiAccessMode() !== "off";
}
