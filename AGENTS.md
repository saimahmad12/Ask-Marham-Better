# Ask Marham Better: project guidance

## Purpose

Build an unofficial healthcare communication prototype for an AI product development internship application. The intended future product will help people in Pakistan turn unstructured health questions in Roman Urdu, Urdu, or English into clear questions for doctors.

## Current scope: restricted reviewer deployment preparation

- Next.js App Router, TypeScript, Tailwind CSS, and Lucide React.
- Responsive landing page and a three-step, mobile-first question improvement demo at `/improve`.
- Client-side question entry and editing for synthetic examples only. No diagnosis or treatment suggestions.
- Explicit Demo mode retains four predefined responses, including the exact synthetic edited-headache regression input. Local Live AI mode uses a server-side Gemini route with Zod validation and the configured `GEMINI_MODEL`; never silently fall back to demo output.
- Live requests require synthetic-data confirmation and a disclosure that Google Gemini processes the text. Keep credentials on the server only.
- Keep `/experiment` separate from `/improve`: fixed synthetic, previously generated AI comparisons; blinded A/B order; role-specific questions; explicit in-memory responses and local-only export. No live AI call or automatic feedback collection on that route.
- Edited Live AI previews use `/api/refine` only after an explicit Generate final question click. Confirmed edits, deletions, and clarification answers are authoritative. Demo edits use only the local fallback and never require a key.
- Patient relationship is a constrained choice; marital status is separate. Medication status and details are separate. Preserve first-person wording for the patient describing themself.
- Preserve negations, uncertainty, and missing information. Never invent symptoms, medication, or other patient facts.
- Questions remain in React memory only. Do not add analytics, persistence, or localStorage.
- No account authentication, patient database, paid billing, or real patient data. The public site has been deployed; reviewer mode is being prepared separately.
- Production Live AI is off unless `LIVE_AI_ACCESS=reviewer`, the selected Gemini model and key, reviewer code hashes, and shared quota storage are all configured. Both API routes must validate the code and consume the same durable quota before calling Gemini. Demo and Experiment must remain available without those settings.
- Keep the 20-case original evaluation results and later regressions distinct. Treat JSON validity and HTTP 200 separately from factual accuracy. Document all failed or blocked tests.
- Clearly identify the application as an unofficial prototype that is not affiliated with Marham.

## Coding guidelines

- Keep route files in `src/app` and put reusable UI in `src/components` when it becomes useful.
- Prefer server components. Add `"use client"` only for actual browser interaction.
- Keep TypeScript strict. Use semantic HTML, descriptive link text, keyboard-visible focus states, and responsive layouts.
- Keep copy plain and medically cautious. The product helps prepare questions; clinicians provide medical advice.
- Use synthetic examples in source, tests, and screenshots. Never commit patient information or API keys.
- Do not log question text, reviewer codes, or API errors that may contain credentials. Keep AI routes bounded by a timeout and rate limits; production must fail closed when its shared quota store is unavailable.
- Validate both request and model output with Zod. Treat patient text as untrusted data in the Gemini prompt and preserve stated negation, uncertainty, numbers, medication, and relationship.
- Keep experiment criteria distinct from observed results. Do not invent participant findings. Review stored AI output against original synthetic facts before using it in a comparison.
- Store secrets only in local `.env.local`, never in source code or public environment variables. A public demo deployment needs no Gemini key.
- Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before shipping changes.

## Later phases

Participant testing and a broader privacy and safety review remain later work. Do not enable unrestricted public live AI based on the current synthetic evaluation. Reviewer access codes and quotas reduce exposure but do not make the prototype suitable for real patient information.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
