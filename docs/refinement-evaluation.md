# Edited-question refinement evaluation

All questions and edits here are synthetic. The [11-case manifest](refinement-evaluation-cases.json) was defined before live calls. It includes the exact reported input plus ten additional edited-question scenarios across English, Urdu and Roman Urdu. Expected facts and prohibited changes were recorded first. The [results JSON](refinement-evaluation-results.json) contains every synthetic input, confirmed field, original endpoint response, final endpoint response, and manual review. The original failures are not overwritten by retests.

## Reproduction and root cause

The old local `composeDoctorQuestion` was run with the reported confirmed values and reproduced the reported output exactly:

> I am asking about unmarried. They are 22 years old. The concern is a headache. They also report sar me dard. This has been happening for 2 days. They took no.

The workflow passed unconstrained strings directly into a mechanical sentence composer when any field changed. It interpreted `unmarried` as another patient, switched to third person, treated `no` as a drug name, and appended the duplicate symptom separately. These were **user-entered values**, not Gemini hallucinations. The first Gemini response was being replaced by the local composer after edits.

The new relationship and medication controls prevent those category mistakes. Marital status is separate. Edited Live AI questions call `/api/refine` only when the user clicks **Generate final question**. Demo mode uses a corrected local fallback and makes no Gemini call.

## Actual live results

| Run | Cases | Passed manual content review | Failed content review | Rejected by server |
| --- | ---: | ---: | ---: | ---: |
| First run, before refinement prompt corrections | 11 | 5 | 4 | 2 |
| Final full run, one consistent prompt version | 11 | 11 | 0 | 0 |

In the first run, R00 and R03 returned `502 INVALID_AI_RESPONSE`. Separate direct synthetic Gemini diagnostic calls showed why the conservative server check rejected them: the R00 draft omitted age 22, unmarried status and no-medication confirmation; the R03 draft omitted age 22 and no medication. R04 changed a caregiver's first-person question into impersonal wording, R06 retained “daughter” after selecting neutral Child, R07 restored “wife” after the Spouse correction, and R08 omitted the corrected no-medication fact. These are content failures despite several HTTP 200 responses. Intermediate targeted retests are kept in ignored local `.evaluation-refinement-*.jsonl` files; they do not replace the original run.

For the reported case, the final full-run Gemini output was:

> I am an unmarried 22-year-old and I have had a headache for 2 days. I have not taken any medication. Could we discuss this?

The complete browser workflow separately generated this actual output from the same synthetic edits:

> I am an unmarried 22-year-old, and I have had a headache for 2 days. I have not taken any medication. Could we discuss this?

Both retain first person, age, marital status, duration, medication negation, and one mention of headache. The small punctuation difference illustrates model variability. The final full run also preserved an age deletion (R01), caregiver medication dose and timing (R02), Urdu negation and uncertainty (R03/R04/R09), Roman Urdu uncertainty and neutral child wording (R05/R06), a spouse correction (R07), a medication correction that removed ibuprofen (R08), and two distinct symptom durations (R10). No diagnosis, treatment recommendation or new medical fact was identified in the final 11 outputs on manual review.

After the final full run, the response guard was extended to reject gender-marked Urdu/Roman Urdu self-descriptions with no gender cue and medication timing transferred to symptom onset. Targeted live retests R02 and R03 both returned 200 and preserved their expected facts. The full 11-case set was run before that guard-only change; the two targeted checks are the actual post-change evidence.

## Validation and workflow checks

The new route actually rejected missing synthetic confirmation, invalid language, overlong original input, missing Other relationship detail, marital status entered as a relationship, missing taken-medication detail, “no” entered as a medication name, invalid edit fields, malformed JSON, wrong content type, and oversized bodies with the expected 400/413/415 statuses and `no-store` responses. The Live browser flow kept **Continue to review** disabled after edits until the explicit generation click, showed the confirmed final text, allowed editing it, and preserved that manual edit across back/forward navigation. An edited stored Demo example generated locally without Gemini. Production disabling of `/api/refine` is checked separately during build verification.

This is a small synthetic run of a stochastic model, not a guarantee of factual accuracy, prompt-injection resistance, or clinical safety. The server's numeric, relationship, medication-negation and question-intent checks are intentionally narrow; users must still review the editable final text.
