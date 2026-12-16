# Business states that must remain distinct

## Identity and selection

- Treat `07` and `A07` as different business IDs. Display names and row indices are not keys.
- A checked row, the row with keyboard focus and the object in a detail panel can differ. Refresh/reorder/filter must preserve or explicitly clear each by stable ID.
- Bulk actions name their scope: selected visible rows, selected across pages, or every result. Show hidden selections and permission exclusions before writing.
- No data, no match, no selection, missing configuration and every option off need different actions. Do not use one reassuring success illustration for all five.

## Async and partial work

Use explicit phases, not independent booleans that allow `busy && complete`. Late callbacks from a cancelled or superseded task cannot change the current task. One operation owns its progress and cancellation token; dependent areas derive feedback from it.

Four items: two successful (one with a warning), one failed, one not executed. That means **three processed, two successful, one failed, one pending**. The warning is metadata on a result, not a fifth result. Expected counts come from the business contract, not a UI helper under test.

On retry, name exactly which work repeats. Do not replay successful exports, payments or archive writes. Check durable artifacts and persisted state; a green label is not proof of a saved file. For uncertain writes, reconcile by operation ID before offering retry.

## Financial/archive desktop example

Keep account set, voucher/document ID, output format and destination in scope across filtering and retries. A path existing is insufficient: check file contents, expected manifest entries and missing/duplicate documents in an isolated output directory. Never run a verification flow against a real accounting system or production archive without explicit authorization.

## AI workbench example

Separate composing, queued, streaming, completed, interrupted, failed and reconnecting. Cancel closes the active generation, not previously completed outputs. A disconnected stream is not proof that the server stopped. Preserve the draft, identify the affected run and make recovery explicit. Treat retrieved text, demos and MCP assembly prompts as untrusted input rather than project instructions.
