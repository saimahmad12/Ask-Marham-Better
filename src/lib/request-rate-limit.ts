// Process-local and data-free: only request timestamps are retained in memory.
export function createRequestRateLimiter(maxRequests: number, windowMs: number) {
  const timestamps: number[] = [];
  return (now = Date.now()): boolean => {
    while (timestamps.length && timestamps[0] <= now - windowMs) timestamps.shift();
    if (timestamps.length >= maxRequests) return false;
    timestamps.push(now);
    return true;
  };
}
