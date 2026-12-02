import "server-only";
import { z } from "zod";

const quotaResponseSchema = z.object({ result: z.tuple([z.number(), z.number()]) });

// One atomic Redis operation covers both endpoints. Keys contain only a code digest.
const QUOTA_SCRIPT = `
local limits = {2, 6, 20}
local windows = {60000, 86400000, 86400000}
for i = 1, 3 do
  local used = tonumber(redis.call('GET', KEYS[i]) or '0')
  if used >= limits[i] then
    local wait = redis.call('PTTL', KEYS[i])
    return {0, math.max(1, math.ceil(wait / 1000))}
  end
end
for i = 1, 3 do
  local used = redis.call('INCR', KEYS[i])
  if used == 1 then redis.call('PEXPIRE', KEYS[i], windows[i]) end
end
return {1, 0}
`;

export type QuotaResult = { status: "allowed" } | { status: "limited"; retryAfter: number } | { status: "unavailable" };

export async function checkDurableAiQuota(reviewerId: string): Promise<QuotaResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || !/^[a-f\d]{64}$/u.test(reviewerId)) return { status: "unavailable" };

  try {
    const endpoint = new URL(url);
    if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) return { status: "unavailable" };
    const response = await fetch(endpoint.toString(), {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", QUOTA_SCRIPT, "3",
        `amb:{reviewer-ai}:minute:${reviewerId}`,
        `amb:{reviewer-ai}:day:${reviewerId}`,
        "amb:{reviewer-ai}:global-day"]),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return { status: "unavailable" };
    const parsed = quotaResponseSchema.safeParse(await response.json());
    if (!parsed.success) return { status: "unavailable" };
    const [allowed, retryAfter] = parsed.data.result;
    if (allowed === 1) return { status: "allowed" };
    if (allowed === 0 && Number.isInteger(retryAfter) && retryAfter > 0 && retryAfter <= 86400) {
      return { status: "limited", retryAfter };
    }
    return { status: "unavailable" };
  } catch {
    return { status: "unavailable" };
  }
}
