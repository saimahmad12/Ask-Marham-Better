import "server-only";

/** Prefer an explicit Upstash pair, then Vercel's KV aliases. Never mix pairs. */
export function redisRestConfig(): { url: string; token: string } | null {
  const pairs = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];
  for (const [url, token] of pairs) {
    if (!url || !token) continue;
    try {
      const endpoint = new URL(url);
      if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) continue;
      return { url: endpoint.toString(), token };
    } catch {
      continue;
    }
  }
  return null;
}
