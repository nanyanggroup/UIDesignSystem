# Evidence supports one claim at a time

For every case record: requirement, setup, user actions, independently expected result, actual result, assertions, capture/trace/log path, inspected-by and limitation. Mark unrun cases blocked, not passed. Never add `inspected: true` automatically when saving a screenshot.

Example: search `07` must return only account `07`, not `A07`; check the real result IDs. For four batch items (two successes including one warning, one failure, one pending), assert three processed and successful writes not repeated on retry. Include an asymmetric case, not just all-success.

For visual changes, capture default and changed non-default states in the actual host at supported widths/DPI/themes. Use sanitized fixtures; recordings, auth sessions and logs may contain secrets or customer data. Keep evidence outside the production build and out of Git by default. Redact before sharing and retain only what the team needs.

An in-process UI harness exercises events/bindings/layout but may bypass OS hit testing and accessibility. Add OS-level automation/manual checks for native dialogs, IME, screen readers, title bars and DPI. A headless browser cannot prove touch feel; a simulator cannot prove low-end-device performance. State those boundaries explicitly.

Independent review is optional when available and authorized. A same-agent second look is self-review. An upstream tool's readability score cannot establish task correctness, accessibility compliance or a real user's satisfaction.

## An independent oracle decides what belongs in the result

Before running the candidate, list must-include, must-exclude and unresolved items from the user's task, approved domain rules or independently reviewed source data. Existing tests, historical outputs, MEMORY.md and the implementation's own helper are not independent business authority. For ambiguous relationships distinguish evidence of a link from permission or reason to include the linked object; do not invent business policy to make tests pass.

For generated documents/exports, map source identity and original ranges → expected output position → actual content. Check organization/tenant, values, order, orientation, last row/column and final page, not only count, filename or a matching hash. Compare the same authorized source snapshot and record any legitimate source changes. Transformed files need semantic/content checks; they need not have byte-identical hashes. Preserve originals and separately identify output copies.

Record the actual executable/process path, source revision, build/artifact hash, runtime, launch method, language, account mode and relevant service versions. A window's version string can match a different binary. Source/demo, packaged install, real external service and physical output each need their own result; a virtual PDF driver does not prove paper delivery. Verify the shipped dependency closure, not only the files listed in a solution/project.

Keep **first attempt** failures, timings and counts intact; a later successful retry gets a separate record. A test skipped for missing conversion tools is not a passing release check. For performance compare like conditions, distinguish cold/warm, queue/service/local work, repeat measurements and retain failures/cancellations. Report input latency and frame-time distribution with collection tool and interval when actually measured; recording playback cannot supply frame-performance numbers.
