import "server-only";
import { allowAiRequest } from "./ai-rate-limit";
import { checkDurableAiQuota } from "./durable-ai-rate-limit";
import { checkReviewerAccess } from "./reviewer-access";

const json = (body: object, status: number, headers?: Record<string, string>) => Response.json(body,
  { status, headers: { "Cache-Control": "no-store", ...headers } });

export function authorizeAiRequest(request: Request):
  | { response: Response; access?: never }
  | { access: { mode: "local" } | { mode: "reviewer"; reviewerId: string }; response?: never } {
  const access = checkReviewerAccess(request);
  if (access.mode === "off") return { response: json({ code: "LIVE_AI_DISABLED", message: "Live AI is not configured for this deployment. Use Demo mode." }, 503) };
  if (access.mode === "unauthorized") return { response: json({ code: "REVIEWER_ACCESS_REQUIRED", message: "Enter a valid reviewer access code to use Live AI." }, 401) };
  return { access };
}

export async function authorizeAiUsage(access: { mode: "local" } | { mode: "reviewer"; reviewerId: string }) {
  if (access.mode === "local") {
    return allowAiRequest() ? null : json({ code: "RATE_LIMITED", message: "Too many live requests. Please wait about a minute before retrying." }, 429, { "Retry-After": "60" });
  }
  const quota = await checkDurableAiQuota(access.reviewerId);
  if (quota.status === "allowed") return null;
  if (quota.status === "limited") return json({ code: "RATE_LIMITED", message: "Reviewer Live AI usage limit reached. Please try again later." }, 429, { "Retry-After": String(quota.retryAfter) });
  return json({ code: "USAGE_LIMIT_UNAVAILABLE", message: "Live AI is temporarily unavailable. Demo mode still works." }, 503);
}
