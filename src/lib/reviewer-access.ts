import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { liveAiAccessMode, type LiveAiAccess } from "./live-ai-config";

type ReviewerAccessResult =
  | { mode: "off" }
  | { mode: "local" }
  | { mode: "reviewer"; reviewerId: string }
  | { mode: "unauthorized" };

export function checkReviewerAccess(request: Request): ReviewerAccessResult {
  const mode: LiveAiAccess = liveAiAccessMode();
  if (mode === "off") return { mode };
  if (mode === "local") return { mode };

  const code = request.headers.get("x-reviewer-code") ?? "";
  if (!/^[A-Za-z0-9_-]{24,128}$/u.test(code)) return { mode: "unauthorized" };
  const digest = createHash("sha256").update(code, "utf8").digest();
  const hashes = process.env.REVIEWER_ACCESS_CODE_HASHES!.split(",").map((value) => value.trim());
  let matched = false;
  for (const hash of hashes) matched = timingSafeEqual(digest, Buffer.from(hash, "hex")) || matched;
  return matched ? { mode: "reviewer", reviewerId: digest.toString("hex") } : { mode: "unauthorized" };
}
