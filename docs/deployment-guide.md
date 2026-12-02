# Deployment guide: restricted reviewer mode

## Intended public behavior

The deployed site is `https://ask-marham-better.vercel.app`. Public builds expose `/`, `/improve` in stored Demo mode, and `/experiment`. The four demo responses and three experiment pairs are previously generated or simulated synthetic content. The fourth Demo response covers the exact synthetic edited-headache regression case. With reviewer mode unconfigured, both AI routes return `503 LIVE_AI_DISABLED` and the Live AI choice is hidden. Demo and Experiment need no Gemini key or quota store.

`src/lib/live-ai-config.ts` enables local development Live AI with the existing key/model unless `LIVE_AI_ACCESS=off`. Production enables **reviewer-only** Live AI only when `LIVE_AI_ACCESS=reviewer`, `GEMINI_MODEL=gemini-3.5-flash-lite`, the server-side Gemini key, reviewer code hashes, and an HTTPS Redis REST URL/token are all present. It accepts either the `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` pair or Vercel's `KV_REST_API_URL`/`KV_REST_API_TOKEN` pair. A complete Upstash pair takes precedence; values from different pairs are never mixed. `KV_REST_API_READ_ONLY_TOKEN`, `KV_URL`, and `REDIS_URL` are not used. No configuration enables unrestricted public Live AI in production. Local development binds to `127.0.0.1` through `npm run dev`. Do not set a `NEXT_PUBLIC_` key.

Both `/api/improve` and `/api/refine` require a valid `X-Reviewer-Code` header in reviewer mode. Only SHA-256 hashes of randomly generated codes are stored in server configuration. The raw code is held in page memory and sent only to this application's same-origin API; the application does not write it to localStorage or logs. All existing synthetic confirmation, Zod validation, response checks, Gemini timeouts, and no-store responses remain. No account authentication or patient storage is added.

Production usage limits are shared by both routes: **2 requests per minute and 6 per 24 hours per code, plus 20 per 24 hours globally**. An atomic Redis script checks and increments all three counters before each Gemini call. Only code digests and counters are stored. Rejected or failed Gemini calls still consume a quota slot. Redis errors or timeouts reject the request with 503; there is no process-local fallback in production. This limits usage, but code sharing, model errors, and free-tier policy changes remain risks.

## Before a reviewer-mode redeployment

1. Run `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build`.
2. Review the [evaluation](ai-evaluation.md), [known limitations](known-limitations.md), and [experiment plan](experiment-plan.md). Keep the Urdu no-change control out of the primary AI improvement preference denominator.
3. Keep Demo and Experiment available without credentials. With reviewer mode unconfigured, verify both AI routes return 503. With reviewer mode configured, verify missing and invalid codes return 401 on both routes, valid codes obey the shared quota, and an unavailable quota store returns 503 before Gemini is called.
4. Keep `.env.local` local and Git-ignored. Do not commit, log, or screenshot the Gemini key, reviewer codes, or Redis token. Public variables must not contain any of them. A new reviewer code may be displayed once in a private terminal so it can be delivered securely.
5. Check the host's access logs, caching, security headers, and privacy policy before inviting participants. Do not enter real patient or participant identifying data in the prototype.

The process-local development limiter is insufficient for production and is never used in reviewer mode. Access codes and quotas do not make the application suitable for real patient data. This guide does not authorize paid billing.

### Server-side Vercel configuration

1. Verify that the existing Vercel project is on a free plan and that the Gemini API key has no paid billing enabled. Keep `GEMINI_MODEL=gemini-3.5-flash-lite`; do not rotate or replace the existing key as part of this change.
2. Link an **Upstash Redis Free** database. Confirm its plan before accepting any marketplace prompt. The linked project may already expose `KV_REST_API_URL` and `KV_REST_API_TOKEN` in Production; those are sufficient. Do not duplicate or replace them with another pair, and do not use the read-only token. No patient question text is written to Redis.
3. Generate a unique, high-entropy access code for each reviewer, at least 24 random bytes encoded as URL-safe base64. Compute its SHA-256 hex digest locally. Set the comma-separated digests in the server-side `REVIEWER_ACCESS_CODE_HASHES` Production variable. Send each raw code to its reviewer through a separate private channel; never put raw codes in Vercel settings, source files, URLs, or screenshots. Revoke a code by removing its hash and redeploying.
4. Set `LIVE_AI_ACCESS=reviewer` for Production only after the other variables are ready. Redeploy and test the gated routes. Any missing setting keeps Live AI off. To turn it off again, set `LIVE_AI_ACCESS=off` and redeploy; Demo and Experiment continue working.

For example, this PowerShell command **generates a new code and digest locally**. Run it only in your own terminal and keep its output private:

```powershell
$bytes = [byte[]]::new(24)
[Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
$code = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+','-').Replace('/','_')
$hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($code))).ToLowerInvariant()
Write-Output "Reviewer code (share privately): $code"
Write-Output "SHA-256 digest (Vercel variable): $hash"
```

## Verification performed on 2026-12-01

- `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build` completed without errors.
- A production server returned HTTP 503 `LIVE_AI_DISABLED` for a synthetic POST. It was restarted with blank `GEMINI_API_KEY` and `GEMINI_MODEL` process variables; the browser still completed the Roman Urdu stored demo and showed no Live AI mode.
- After adding `/api/refine`, a production server with blank key and model process variables returned HTTP 503 `LIVE_AI_DISABLED` for both AI endpoints. The browser completed an edited English stored Demo draft locally, and Urdu controls retained RTL text direction.
- The landing, `/improve`, and `/experiment` were inspected in the browser at 390 px and 1280 px viewport widths. No horizontal page overflow was observed. `/improve` empty-input validation, stored English and Roman Urdu flows, field and clarification editing, clipboard copy, confirmation, simulated submission, and reset were exercised.
- `/experiment` showed role-specific patient and doctor questions, kept both Urdu comparison texts RTL, hid source labels until a local response was saved, alternated the A/B order on the next comparison, copied JSON, and downloaded CSV locally. No participant responses were claimed; the entered response was test data in browser memory.
- Final production build: lint, TypeScript, and build passed. With both Gemini process variables blank, Next.js reported neither variable present. Synthetic POST requests to **both** `/api/improve` and `/api/refine` returned HTTP 503 `LIVE_AI_DISABLED`.
- The exact reported input, `mere sar me dard hai 2 din sy`, was selected in public Demo mode. After entering age `22`, optional marital status `unmarried`, and **No medication taken** (patient relationship **Myself**), the local final preview read: “I am 22 years old. I am unmarried. I have a headache for 2 days. I have not taken any medication. Could we discuss this?” No live request was made.
- The production landing, `/improve`, and `/experiment` rendered at 390 px and 1280 px. Their document widths did not exceed their viewport widths; mobile workflow and experiment screenshots were visually inspected.
- `.env.local` is ignored. A filename and content scan of all 68 candidate source files and the one existing Git commit found no key or credential patterns. Repeat the scan on the staged tree before pushing; pattern checks cannot prove absence of every possible secret.

## Reviewer-mode verification on 2026-12-02

- The **currently deployed** `/api/improve` and `/api/refine` each returned HTTP 503 `LIVE_AI_DISABLED` to synthetic, unauthenticated POSTs. The reviewer-mode code has not been pushed or deployed.
- A local production build with reviewer settings and a synthetic code hash returned HTTP 401 `REVIEWER_ACCESS_REQUIRED` on **both** routes for missing and invalid codes.
- A valid synthetic code with an unreachable quota store returned HTTP 503 `USAGE_LIMIT_UNAVAILABLE` on **both** routes; neither called Gemini. This tested the fail-closed path.
- With a **simulated Upstash response** and the existing local Gemini key, one synthetic `/api/improve` and one synthetic `/api/refine` request each returned HTTP 200. The refinement response kept the confirmed age, headache duration, no-medication statement, and patient perspective. A third request returned HTTP 429 `RATE_LIMITED` with `Retry-After: 60`, showing that the two routes share the quota path in this simulation.
- Browser checks showed reviewer mode and its code field on `/improve` at 390 px without horizontal overflow. Switching back to Demo completed the stored Roman Urdu regression example; `/experiment` remained available.
- **Not yet tested:** atomic counters against a real Upstash Redis database, the Vercel reviewer configuration, authorized requests after redeployment, and reviewer code delivery. Do not treat the simulated quota result as evidence of real durable storage.

## Repository and hosting handoff

The previous preparation record below predates the user's deployment. The current checkout has an `origin` GitHub remote and a local Vercel project link. This reviewer-mode change must be committed, pushed, and redeployed separately. Do not run deployment until the server-side quota store and reviewer hashes are ready.

From PowerShell in `D:\Ask-Marham-Better`, when ready to publish the committed reviewer-mode change:

```powershell
git push origin master
npx.cmd vercel@latest login
npx.cmd vercel@latest --prod
```

If the Vercel project is connected to GitHub, pushing may automatically deploy; in that case, do **not** also run the CLI deployment command. Confirm the environment variables and deployment settings first. The production deployment command publishes the application, so do not run it during preparation.
