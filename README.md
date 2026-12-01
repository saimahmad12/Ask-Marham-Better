# Ask Marham Better

**Ask Marham Better is an unofficial product experiment** inspired by the challenge of writing health questions for a doctor. It is not affiliated with Marham. The prototype explores how patients in Pakistan might turn thoughts in Roman Urdu, Urdu, or English into a clearer doctor-facing question.

The mobile-first workflow at `/improve` supports a stored demo and local, server-side Gemini processing. A separate facilitator-led comparison is at `/experiment`. The landing page remains at `/`. Public production builds expose only the stored demo and experiment; live AI is disabled server-side.

## What the demo does

1. **Describe:** Choose Demo or Live AI mode, enter up to 1,500 characters, select an output language, or choose one of four fictional examples. Urdu uses right-to-left text direction. Live mode requires explicit confirmation that the text is synthetic and discloses processing by Google Gemini.
2. **Improve:** Demo mode returns a stored response only for the four examples. Live mode calls the local `/api/improve` route for structured extraction. Review and edit the fields. Patient relationship is a dropdown; optional marital status is separate. Medication has Not specified, No medication taken, and Medication taken choices, with details for the last choice. Missing fields show “Not provided.” Answer or skip optional clarifications.
3. **Generate and review:** After edits, click **Generate final question**. Local Live mode makes one validated `/api/refine` Gemini request using the confirmed fields, edits and clarification answers; no request runs while typing. Demo mode composes a local draft without Gemini. Review the editable result, copy it, verify its meaning, and simulate submission. Nothing is sent to a doctor or Marham.

The demo examples cover a Roman Urdu headache, an English fever with explicitly absent symptoms and an uncertain medication dose, an Urdu stomach-pain question, and the exact synthetic edited-headache regression case (`mere sar me dard hai 2 din sy`). The fourth uses a previously observed initial response and local editing. Unmatched input in Demo mode gets a clear unavailable message; locally configured Live AI mode can process other **synthetic** text. A failed Gemini request never silently switches to a demo response.

## Usability experiment

Open `/experiment` for a facilitator-led comparison using three fixed synthetic scenarios. Version A and B contain the same facts and language, and the route alternates which version appears first. The source of each version stays hidden until feedback is saved. Patients, caregivers, and doctors see role-specific questions. Responses are added only by an explicit action and stay in React memory; copy JSON or download JSON/CSV locally before closing the page. The route makes **no live AI call** and does not collect or transmit participant feedback automatically.

See [experiment plan](docs/experiment-plan.md), [initial AI evaluation](docs/ai-evaluation.md), [edited-question evaluation](docs/refinement-evaluation.md), [known limitations](docs/known-limitations.md), [deployment guide](docs/deployment-guide.md), and [blank results template](docs/experiment-results-template.md). The identical Urdu pair is a no-change control excluded from the primary improvement preference metric. No participant findings are claimed.

## Stack

- Next.js App Router and React
- TypeScript
- Tailwind CSS
- Lucide React icons
- Local React state, a retained mock question service, and a server-side Gemini service
- Zod request and response validation

Live mode uses the Google Gen AI SDK and `gemini-3.5-flash-lite` configured in `.env.local`. No paid billing was enabled. Deployment has not been performed.

## Run locally

Requires Node.js 22 or later and npm. The Gemini SDK requires Node.js 22+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then visit [http://localhost:3000/improve](http://localhost:3000/improve) or [http://localhost:3000/experiment](http://localhost:3000/experiment).

For local Live AI mode, add `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-3.5-flash-lite` to the root `.env.local` file. Keep the key server-side; never use a `NEXT_PUBLIC_` prefix. `npm run dev` binds to `127.0.0.1`. Set `LIVE_AI_ACCESS=off` to disable Live AI even in development. Production builds always disable it and need no key. The key is never sent to the browser.

## Checks

```bash
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
```

## Project structure

```text
src/
  app/
    page.tsx                  Landing page
    improve/page.tsx          Interactive workflow route
    experiment/page.tsx       Local usability comparison route
    api/improve/route.ts       Local-only, validated Gemini POST endpoint
    api/refine/route.ts        Local-only, validated final-question endpoint
    layout.tsx                Root layout and metadata
    globals.css               Global styles and Tailwind import
    icon.svg                  Prototype favicon
  components/                 Reusable workflow and layout components
  lib/
    question-types.ts         Types, field labels, and preview formatting
    mock-question-service.ts  Four predefined synthetic responses
    gemini-question-service.ts Server-side Google Gen AI SDK call
    question-schema.ts        Zod request and response schemas
    question-prompt.ts        Multilingual extraction instructions
    request-rate-limit.ts     Process-local request limiter
    response-safety.ts        Conservative checks for observed model failures
    live-ai-config.ts         Local-only live AI gate
    gemini-error-response.ts  Safe client-facing error mapping
    experiment-scenarios.ts   Fixed, reviewed synthetic A/B pairs
    natural-question.ts       Demo-only local draft from edited fields
    refinement-types.ts       Relationship and medication controls
    refine-schema.ts          Validated refinement request and response
    refine-prompt.ts          Confirmed-edit-only Gemini instructions
    gemini-refine-service.ts  Server-side final-question generation
AGENTS.md                     Product scope and coding guidelines
docs/                         Experiment plan, case manifest, actual results, limitations, deployment guide
scripts/                      Synthetic evaluation runner and CSV exporter
```

## Privacy and safety

Use **synthetic information only**. Demo and experiment modes stay in the browser. Live mode sends confirmed synthetic text through the local server to Google Gemini; it does not save the text. The app has no database, authentication, analytics, or localStorage. The submission button is a simulation. The app does not diagnose, recommend treatment, or replace a clinician, and it is not intended for medical emergencies. Review all AI output and composed drafts carefully before copying them.

Environment files and key material are ignored by Git. Both local-only API routes validate input, share a limit of 20 requests per process per minute, time out Gemini calls after about 30 seconds, and return no-store responses. Limited response checks reject some observed errors; they cannot guarantee factual accuracy or prompt-injection resistance. The rate limit is process-local and is not a distributed production control. The earlier independent extraction evaluation passed 9/20 manual reviews. The edited-question evaluation passed 5/11 on its first run and 11/11 on one final-prompt run; read both records before interpreting live output.
