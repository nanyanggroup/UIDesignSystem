# Evidence supports one claim at a time

For every case record: requirement, setup, user actions, independently expected result, actual result, assertions, capture/trace/log path, inspected-by and limitation. Mark unrun cases blocked, not passed. Never add `inspected: true` automatically when saving a screenshot.

Example: search `07` must return only account `07`, not `A07`; check the real result IDs. For four batch items (two successes including one warning, one failure, one pending), assert three processed and successful writes not repeated on retry. Include an asymmetric case, not just all-success.

For visual changes, capture default and changed non-default states in the actual host at supported widths/DPI/themes. Use sanitized fixtures; recordings, auth sessions and logs may contain secrets or customer data. Keep evidence outside the production build and out of Git by default. Redact before sharing and retain only what the team needs.

An in-process UI harness exercises events/bindings/layout but may bypass OS hit testing and accessibility. Add OS-level automation/manual checks for native dialogs, IME, screen readers, title bars and DPI. A headless browser cannot prove touch feel; a simulator cannot prove low-end-device performance. State those boundaries explicitly.

Independent review is optional when available and authorized. A same-agent second look is self-review. An upstream tool's readability score cannot establish task correctness, accessibility compliance or a real user's satisfaction.
