# Design review, user task validation and automation are separate evidence

Use this when asking for a design decision, planning a study or calibrating a reviewer. Each lane answers a different question and keeps its own record. A high score or a green test in one lane never cancels an error in another. Use this with [evidence](evidence.md) for per-case recording.

## Three lanes

| Lane | Question | Typical evidence | Does not prove |
| --- | --- | --- | --- |
| Design review | What do people see first, understand and remember; is hierarchy, brand fit, rhythm and coherence right? | Same-size full artifact, original-scale crops, normal-speed motion, independent notes before author explanation, rejected alternatives and reasons | Task completion, business correctness, permissions, durable writes |
| User task validation | Can a real user/domain person complete the task and predict consequences without coaching? | Unlabelled task prompt, unseen equivalent samples, mixed known-good/defective cases, action/error/help/recovery record, business readback, role-specific confirmation | Universal preference, every edge case, cross-model or long-term effect |
| Engineering automation | Does the implementation preserve identity, state, layout, readback, export and regression contracts? | Real controls/headless host tests, assertions on outputs and persisted artifacts, boundary/narrow/200% text/reduced-motion checks, command + exit code + revision | Aesthetics, brand fit, user understanding, real-device feel when simulated |

## Design review that does not leak the answer

- For first-glance recognition, show the real size without narration and record independent readings before explaining intent. A secondary brand image may reward a second look. An alarm, amount or revision must be identifiable immediately.
- For a workflow decision, give reviewers the user, goal, constraints and authorised procedure first, without coaching a path. Ask where the proposal fails. Reviewers can reject every direction; for delivery compare against the approved revision and record regressions separately. The author alone provides self-review, not independent review.
- Review the whole artifact before deciding which part to change: poster + mobile crop + object; flow + key frames; original evidence + output. Then isolate one relationship and compare with/without it. A component passing the spec while the whole hides the object relationship is still a failure.
- For mid-process work, critique where the structure can still change; allow rejecting a direction entirely. Preserve unresolved ideas worth testing instead of forcing polish. For a final check, compare the approved revision with the real implementation and observed behavior; not yet tested states stay blank.
- Record each comment as: location/time, observed fact, likely impact, relationship to preserve, a revision or counterexample that would change the judgement, and retest result. Separate "screen is liked" from "task succeeded" and from "business rule is correct". Do not average away a failure.

## User task validation without giving away the design

- State the outcome, not the UI path: "Prepare a list you would hand to the next shift and mark what you are unsure about." Do not say "open the difference pane" or "merge duplicates". Keep the prompt short; hide condition labels, model names, skill names and automatic scores from participants and reviewers.
- Mix unseen equivalent items: known-good, subtly defective and ambiguous cases; alternate order and keep a reserve set. Test the same task with the existing process first where useful, then on equally difficult new samples; do not reuse the example shown during practice as the only test.
- Give different roles their own question: domain specialist confirms correctness; representative user tries to complete the task and predict consequences; design peer judges composition/identity; engineer checks implementation/readback. One group's approval cannot waive an error submitted by another.
- Record wrong object, wrong merge/submit, missed warning, need for help, recovery time and final artifact. If no real user is available, write **unvalidated**, not "passed by team review".

## Calibration and honest limits for AI/self review

A reviewer (human or automated) can find some visible problems without diagnosing the cause or the right tradeoff. Studies on AI UI critiques report that detecting a defective screen and fully diagnosing/repairing it are different skills; do not treat detection accuracy as proof of design judgement. Published model numbers are historical samples, not a score for the model you are using.

To calibrate reviewers or an AI checker, use mixed sets: unchanged good work, deliberately rule-breaking good work (for example expressive poster type vs values that must align), known defects (fallback font, wrong identity, late animation state, false success), overall-failing-but-locally-conforming work, and real work with no reference answer. Mix positions and do not reveal labels. Report misses, false rejections, damage to intentionally good choices and whether the location/reason is right. Aesthetic disagreement is recorded separately from a violated contract.

If testing whether author self-review is biased, first let the author review in the original session, then have a fresh session without author/change location review the same set, and compare with an independent human peer. Differences may come from context, not only bias; do not overclaim.

## Feedback to engineering and acceptance

Translate accepted direction/review decisions into exact component behavior, states, tokens, motion intent and non-applicable exceptions; the implementation keeps the same component contract rather than copying prototype warts. When fixing a finding, rerun its full path and nearby regression; if a failure repeats across pages, fix the shared rule; if a prototype is right but implementation drifts, fix implementation first. Keep design review, user validation and engineering automation artefacts linked to the exact revision, fixture and host, with unrun/blocked items listed separately.
