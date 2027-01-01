# Evidence supports one claim at a time

For every case record: requirement, setup, user actions, independently expected result, actual result, assertions, capture/trace/log path, inspected-by and limitation. Mark unrun cases blocked, not passed. Never add `inspected: true` automatically when saving a screenshot.

Keep three separate evidence lanes as described in [review and validation](review-and-validation.md): design review (human judgement of hierarchy, brand fit, composition, normal-speed motion), user task validation (real users/domain people complete an unlabelled task with unseen equivalent samples) and engineering automation (repeatable behavior/state/readback/regression checks). A green automation run does not prove aesthetics or user understanding, and a pleasant review cannot waive a wrong object, missed warning or unverified write. State each lane's status, evidence and gaps separately.

Example: search `07` must return only account `07`, not `A07`; check the real result IDs. For four batch items (two successes including one warning, one failure, one pending), assert three processed and successful writes not repeated on retry. Include an asymmetric case, not just all-success.

For visual changes, capture default and changed non-default states in the actual host at supported widths/DPI/themes. Use sanitized fixtures; recordings, auth sessions and logs may contain secrets or customer data. Keep evidence outside the production build and out of Git by default. Redact before sharing and retain only what the team needs.

For a controlled comparison, capture the shipped component twice with the same data, viewport, scale and state. Change only the relationship under test. Reject substitute markup even if the production component passed. Run the applicable checks on both variants and the final build, then open the exported images at native size. Check the whole frame and each crop boundary, including the first and last visible rows after scrolling. A passing DOM rectangle cannot detect a bad crop. Keep a negative control that fails even when all columns align, such as removing both outer insets from headings and rows together.

For comparison tasks, inspect every deciding field before and after a status change, including rows with no end action. Test a negative where the ID stays aligned but status displaces or replaces the only distinguishing value. Check both directions of lookup and a nonadjacent pair. A repeated label passing a font probe says nothing about its relevance.

For a panel, dialog or action bar, stop **after opening and before applying**. Capture the whole window. Compare the required evidence regions with the foreground and backdrop; inspect intersecting glyphs, leaders, dimming and clipping, not just bounding boxes. If the task requires interaction behind the panel, check pointer and keyboard access too. A readable dialog can still fail. Repeat for the long document, return from a late row, cancel and confirm separately. Record focus, scroll, expansion, totals and pending versus saved changes. A post-commit screenshot cannot pass the pre-commit check.

An in-process UI harness exercises events/bindings/layout but may bypass OS hit testing and accessibility. Add OS-level automation/manual checks for native dialogs, IME, screen readers, title bars and DPI. A headless browser cannot prove touch feel; a simulator cannot prove low-end-device performance. State those boundaries explicitly.

Independent review is optional when available and authorized. A same-agent second look is self-review. An upstream tool's readability score cannot establish task correctness, accessibility compliance or a real user's satisfaction.

## An independent oracle decides what belongs in the result

For affected choices, stop before confirming. Check the eligible set, excluded lookalikes, initial selection, affected identities and consequence. Where choosing the wrong object changes a record, require an explicit choice even for one candidate. Change the source while the choice is open; stale input must not commit. Cancel and verify the object, viewport, draft and focus owner, then commit and check undo where offered.

Replay the input sequence behind a focus report. Compare cold start, pointer selection, then an arrow key on the focused row. Verify visible keyboard focus independently of selection. Repeat in an editor or native picker: the same key must not navigate the underlying list. For a handoff, reopen the exported file independently and return from an older snapshot after changing the draft. Verify version, identity, risk and delivery status in both places.

Before running the candidate, list must-include, must-exclude and unresolved items from the user's task, approved domain rules or independently reviewed source data. Existing tests, historical outputs, MEMORY.md and the implementation's own helper are not independent business authority. For ambiguous relationships distinguish evidence of a link from permission or reason to include the linked object; do not invent business policy to make tests pass.

For generated documents/exports, map source identity and original ranges → expected output position → actual content. Check organization/tenant, values, order, orientation, last row/column and final page, not only count, filename or a matching hash. Compare the same authorized source snapshot and record any legitimate source changes. Transformed files need semantic/content checks; they need not have byte-identical hashes. Preserve originals and separately identify output copies.

Record the actual executable/process path, source revision, build/artifact hash, runtime, launch method, language, account mode and relevant service versions. A window's version string can match a different binary. Source/demo, packaged install, real external service and physical output each need their own result; a virtual PDF driver does not prove paper delivery. Verify the shipped dependency closure, not only the files listed in a solution/project.

Keep **first attempt** failures, timings and counts intact; a later successful retry gets a separate record. A test skipped for missing conversion tools is not a passing release check. For performance compare like conditions, distinguish cold/warm, queue/service/local work, repeat measurements and retain failures/cancellations. Report input latency and frame-time distribution with collection tool and interval when actually measured; recording playback cannot supply frame-performance numbers.
