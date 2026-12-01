# Usability experiment plan

## Problem and riskiest assumption

People may know what they want to ask a doctor but struggle to express it clearly in English, Roman Urdu, or Urdu. The riskiest assumption is that a clearer AI-assisted question is more useful **without changing, omitting, or adding** patient meaning. A preference for polished wording alone would not validate the product.

## Participants

Recruit a small, voluntary pilot of patients, caregivers, and doctors (target: at least three in each group). Do not ask participants for names, phone numbers, medical records, or real health stories. Recruitment and consent procedures must be handled separately before any real study; this prototype has no participant management or consent collection.

## Materials and method

1. A facilitator opens `/experiment` locally and chooses the participant type and one of three synthetic scenarios.
2. The participant reads Version A and Version B. Both use the same language and factual content. One is the original fictional question; the other is a previously generated Gemini response reviewed against the original. The page does not identify which is which before feedback is saved.
3. The facilitator records the five questions shown for that participant type, without coaching toward either version. Open-ended answers are optional and must exclude personal or patient details.
4. The facilitator explicitly adds the response to the in-memory session. The source can then be revealed. The next comparison alternates the version order.
5. The facilitator exports JSON or CSV locally before closing the page. No response is automatically uploaded, persisted, or submitted to Marham.

Use the same instructions and scenarios for each participant. Counterbalance the order through the route's alternating presentations. Record any facilitation deviations in the local results template, without identifying participants. The Urdu scenario is a no-change control because the reviewed Gemini response repeated the original; analyze it separately from preference-for-improvement counts. The three fixed scenarios are a usability probe, not a clinical safety evaluation.

## Predefined success criteria (proposed, not results)

For a pilot of at least nine responses with at least three per participant type:

- At least 60% of patients and caregivers prefer the AI-assisted version to share on the two changed-wording scenarios, excluding the Urdu no-change control and “Either” or “Not sure” from that preference denominator and reporting every excluded count.
- At least 60% of patients and caregivers find the AI-assisted version easier to understand under the same denominator rule.
- At least 80% of patients and caregivers answer that the original meaning is fully preserved. Report “Partly,” “No,” and “Not sure” separately.
- At least 60% of doctors choose the AI-assisted version as clearer, and at least 60% choose it as requiring fewer clarifications on the two changed-wording scenarios. Report the Urdu no-change control, ties, and uncertainty separately.
- No doctor reports an important fact changed or lost. Any such report pauses a positive conclusion until the case is reviewed.
- Report the full 1–5 usefulness distribution and open-text concerns; do not treat a mean score alone as success.

These thresholds are decision aids for a small pilot, not statistical proof. A scenario with altered facts fails the core assumption even if participants prefer its wording.

## Analysis and safeguards

Decode A/B only after feedback is saved, using the version mapping in the local export. Count responses by role and scenario; show raw counts and denominators. Review open-text comments for privacy before sharing any report. Do not infer clinical effectiveness, emergency safety, or broad population preference from this pilot. Do not use real patient data in this prototype. See [AI evaluation](ai-evaluation.md) for actual pre-experiment model checks and [results template](experiment-results-template.md) for blank reporting fields.
