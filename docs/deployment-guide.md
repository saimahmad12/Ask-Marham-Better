# Deployment guide (preparation only; no deployment performed)

## Intended public behavior

Public builds expose `/`, `/improve` in stored Demo mode, and `/experiment`. The four demo responses and three experiment pairs are previously generated or simulated synthetic content. The fourth Demo response covers the exact synthetic edited-headache regression case. Both public `/api/improve` and `/api/refine` POST routes return `503 LIVE_AI_DISABLED` before reading a request body. The Live AI choice is hidden from the public workflow. This behavior does not require an API key.

`src/lib/live-ai-config.ts` enables live AI only when `NODE_ENV=development`, `LIVE_AI_ACCESS` is not `off`, and both `GEMINI_API_KEY` and `GEMINI_MODEL` exist. Production remains disabled even if someone supplies those variables. Local development binds to `127.0.0.1` through `npm run dev` to avoid sharing the live endpoint on the local network. Do not set a `NEXT_PUBLIC_` key.

## Before a future deployment

1. Run `npm.cmd run lint`, `npx.cmd tsc --noEmit`, and `npm.cmd run build`.
2. Review the [evaluation](ai-evaluation.md), [known limitations](known-limitations.md), and [experiment plan](experiment-plan.md). Keep the Urdu no-change control out of the primary AI improvement preference denominator.
3. Build in production mode and verify that `/api/improve` returns 503, `/improve` shows only Demo mode, and `/experiment` makes no network request to Gemini.
4. Do not configure a Gemini key in public hosting for the current release. Keep `.env.local` local and Git-ignored. Public demo and experiment modes use no secret.
5. Check the host's access logs, caching, security headers, and privacy policy before inviting participants. Do not enter real patient or participant identifying data in the prototype.

The current process-local rate limiter, prompt constraints, and pattern checks are insufficient for public live AI. Enabling it would require a separate decision and production-grade controls. This guide records readiness work only; it does not authorize or perform deployment or paid billing.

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

## Repository and hosting handoff

At this check, the local repository has no Git remote, no matching GitHub repository was visible to the connected account, and neither `gh` nor `vercel` CLI was installed. GitHub and Vercel status pages reported their services operational. This project has **not** been pushed, linked to Vercel, or deployed. Create an empty `Ask-Marham-Better` repository in the intended GitHub account before running the push commands. Do not add a README, license, or Git ignore file in the new remote repository.

From PowerShell in `D:\Ask-Marham-Better`, after explicitly authorizing publication:

```powershell
git remote add origin https://github.com/saimahmad12/Ask-Marham-Better.git
git push -u origin master
npx.cmd vercel@latest login
npx.cmd vercel@latest link
npx.cmd vercel@latest --prod
```

Select the free Hobby plan if eligible, and leave Gemini environment variables unset in Vercel. `vercel link` creates an ignored `.vercel` directory. The production deployment command publishes the application, so do not run it during preparation. If the GitHub owner or repository name differs, change only that URL. The linked Vercel project can alternatively import the GitHub repository; avoid deploying twice.
