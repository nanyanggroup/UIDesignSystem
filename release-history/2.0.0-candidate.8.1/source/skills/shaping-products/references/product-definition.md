# Define the product before its surface

Use this for a new product, a new page, or a task whose scope is genuinely uncertain. For an approved product with an existing design spec, inherit that spec and reopen only the changed decision. A typo, wording-only fix or local UI repair does not re-run this brief unless the meaning or risk changes.

## Minimum brief

Write in the project's existing record (an inline note is enough for a small page):

1. **User and situation**: who is doing the work, with what materials and constraints; what happens just before and after.
2. **Primary task**: the job to complete, not a screen list or field list. Separate first use, repeated use and interrupted return when they differ.
3. **Observable success result**: what the user hands over or can decide when done; what the system/readback must show.
4. **Business consequence and unacceptable result**: what a wrong object, wrong count, missed warning, false success or extra approval would cost. This precedes interaction choice.
5. **Platform, data/write boundaries**: target hosts and limits, authorized sources, permission/tenant/safety boundary, isolated test data.
6. **Design expression**: in plain words (density, pace, material, voice) with a reason from the task or brand; do not pick a palette or component kit yet.
7. **Unknowns and reversal conditions**: what must be observed, what evidence would overturn the brief, and what would justify stopping.

State the first-glance object and the next action explicitly. Brand chrome, navigation, help copy and decorative moments stay secondary to the working object. Keep real-length content (long names, IDs, amounts, dates and worst failure state) beside the brief so the representative proof can be judged against it.

## Observations, assumptions and approvals are different

- Record what was observed in the existing process/code/material separately from a possible explanation and from the test that would distinguish them. If no real user was observed, write assumptions as assumptions; do not present an inferred workflow as research findings.
- Reuse approved decisions from the project record and any selected design handoff. A visual approval is not permission to release, delete, write production data or change unrelated behaviour. Ask only for a missing choice that changes the next step; do not re-ask answers already in the record.
- AutoMatePro or any existing prototype is a business to assess, not a design benchmark or layout source. Similarity to it is not a success criterion; the new solution must stand on its own task evidence.
- Reference material is filtered by decision: it must explain a concrete choice, state what not to copy and where to validate it. A gallery screenshot cannot establish a tested interaction or another product's brand rule.

## Choosing the next step

- If visual language is unresolved, use `direction-exploration.md` (exploring capability): 2–3 genuinely different directions, same real content, review before polishing, then representative proof and typography/brand specimen before settling a project spec.
- If shape and visual language are approved, go to `building-interface-systems` and inherit the project spec; do not reopen taste exploration.
- If there are several domains (BI, industrial vision/training, multi-end consumer, website/visual communication), read only the matching domain reference before defining acceptance.

## Acceptance before UI

Write independent cases before editing: the successful path, one meaningful failure/recovery path, the most likely wrong interpretation and an equivalent unseen case. Use outcome statements that do not reveal the intended UI path (for example "prepare a list you would hand to the next shift and mark what is uncertain", not "click the merge button"). Assert the user's observable result (data, linked state, readback) rather than control presence alone. Add the platform boundary that applies: narrow window, 200% text, keyboard/IME, reduced motion, offline/reconnect, reduced motion or device.

Record design review, user task validation and engineering automation separately; automated checks never establish aesthetics or user understanding. Stop once the brief, the unresolved decision and the independent acceptance have evidence; leave unverified parts labelled, not implied passed.
