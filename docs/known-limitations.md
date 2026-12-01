# Known limitations and release decision

- **Live AI is not ready for unrestricted public use.** The independent synthetic set passed 9/20 manual factual and intent reviews. A critical medication timing error recurred after prompt revision. A narrow server check rejected its targeted retest, but it cannot verify all medical facts or temporal relationships.
- Urdu and Roman Urdu perspective improved in targeted retests, yet varied wording, dialects, mixed languages, gender cues, and spelling remain under-tested. The unseen caregiver case V03 still altered the purpose of the question.
- A valid JSON response can contain incorrect facts. The safety checks use conservative patterns and can reject a good response or miss a bad one. Prompt injection resistance is not guaranteed.
- Clarifications are suppressed for inputs with explicit uncertainty cues because an observed clarification introduced a fact. This reduces usefulness for those cases. Other clarifications may still be awkward or irrelevant.
- Edited Live AI drafts are generated only after a click and still require user review. A final 11-case synthetic run passed manual review, but an earlier run failed or rejected 6/11 and model outputs vary. The local Demo composer can still sound awkward, especially in Urdu and Roman Urdu. User-entered corrections are not independently verified as medical facts.
- The three `/experiment` comparisons are synthetic and fixed. The Urdu pair is an identical no-change control. No participants have been tested; no usability or clinical effectiveness claims follow from the AI evaluation.
- Rate limiting is in one server process. It is unsuitable as a distributed abuse control. Synthetic confirmation is self-attested; the app cannot identify or prevent a person from entering real patient information.
- The prototype is not for emergencies, diagnosis, treatment, testing, or medical risk assessment. Simulated submission sends nothing to a doctor or Marham.

**Readiness:** The landing page, stored demo, and local-only experiment are suitable for a supervised prototype review with fictional data. Public live AI processing is disabled. A broader bilingual and clinician review, stronger content verification, privacy and threat review, and production rate controls are required before considering public live processing.
