import { createRequestRateLimiter } from "./request-rate-limit";

// Shared across route bundles in one process; stores timestamps only, never question text.
const processState = globalThis as typeof globalThis & {
  __askMarhamAiRateLimiter?: ReturnType<typeof createRequestRateLimiter>;
};
export const allowAiRequest = processState.__askMarhamAiRateLimiter ??=
  createRequestRateLimiter(20, 60_000);
