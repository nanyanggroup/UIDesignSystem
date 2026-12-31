# Business states that must remain distinct

## Identity and selection

- Treat `07` and `A07` as different business IDs. Display names and row indices are not keys.
- A checked row, the row with keyboard focus and the object in a detail panel can differ. Refresh/reorder/filter must preserve or explicitly clear each by stable ID.
- Bulk actions name their scope: selected visible rows, selected across pages, or every result. Show hidden selections and permission exclusions before writing.
- No data, no match, no selection, missing configuration and every option off need different actions. Denied access and offline reads do not establish that the collection is empty.
- Track delivery and completeness independently. A saved file can still lack a required attachment. Read back the file and compare the required manifest separately. A warning may annotate a write yet block approval; remove write retry after confirmation, not the missing-material action.

## Cross-area chain reaction has one business owner

Write trigger → business fact → dependent regions → retained/recoverable state. Removing one export option may remove a worksheet but must keep a shared attachment manifest required by another option. A button's color change alone does not establish that the result preview, count and execution scope agree. Derive these regions from one plan/state; do not synchronize duplicated booleans or animate unrelated regions for spectacle.

Keep query identity, viewed item, selection, execution order, display sort and output order separate. Reordering a document's first page must not change its business identity or history key. Preview, displayed directory and final output should consume the same approved plan; independently assert that plan against the task, since shared code can be consistently wrong.

When batch settings can be overridden, state the precedence (for example one row > checked rows > whole batch) and show the effective rule on each row. Say whether applying a setting affects this batch or becomes the saved default, and which overrides it clears. If automatic matching is ambiguous, mark only that row as needing a decision and let the others continue; recheck the match at execution and stop that row if it changed. Finishing one task must not open or start another, such as printing after an archive.

## Async and partial work

Use explicit phases, not independent booleans that allow `busy && complete`. Late callbacks from a cancelled or superseded task cannot change the current task. One operation owns its progress and cancellation token; dependent areas derive feedback from it.

Four items: two successful (one with a warning), one failed, one not executed. That means **three processed, two successful, one failed, one pending**. The warning is metadata on a result, not a fifth result. Expected counts come from the business contract, not a UI helper under test.

On retry, name exactly which work repeats. Do not replay successful exports, payments or archive writes. Check durable artifacts and persisted state; a green label is not proof of a saved file. For uncertain writes, reconcile by operation ID before offering retry.

Separate requested, accepted, running, stopped, delivered and **outcome unknown**. A timeout or closed client cannot prove the server did nothing; cancellation can stop new work without undoing in-flight writes or required recovery. A preview may call a mutating service or switch shared settings: inspect its actual boundary before labeling it read-only. Retain recovery records, reconcile the original operation and protect against late completion before any replay.

For long queues, real progress drives counts; an activity animation only indicates waiting. Show time since last progress rather than filling percentages from a clock. Pause auto-follow when the user scrolls, selects, types or filters; an explicit “Return to active” resumes it. Preserve object/viewport anchors when work ends. Pausing follow does not cancel work, and scheduler order does not silently become the user's chosen sort.

## Request generations, late results and shared identity

Key every read by object identity plus view/scope (tenant, account set, filters, period, request generation). An older response that arrives after a newer selection or query may never update the current view. The current selection/edit/scope changes synchronously; the old request is marked superseded or its response ignored, not just overwritten later. For side-effecting writes, request generation alone cannot prevent duplicate execution: reconcile by operation ID before retry, and never let a late refusal erase a newer local intent without showing the conflict.

For shared elements or detail return, match stable object ID plus source/origin and role, never row index or title alone. If the original list reorders, filters or disappears, fall back to a stable list and restore focus to the object or its valid container. A source request may carry a preview of affected scope (contained vs intersected, batch scope, target context) before commit; after deletion or version change, invalidate the preview instead of applying stale scope.

Share expensive reads only with a full context/identity/version key, bounded memory and an explicit lifetime. Recheck permissions and source identity on reuse; failed/cancelled results cannot become successful cache entries. Keep per-output ordering, exclusions and decisions independent. Compare one item alone with the same item inside an asymmetric mixed batch; they must produce the same allowed content without cross-item leakage. A cache hit is not proof of freshness or ownership.

## Financial/archive desktop example

Keep account set, voucher/document ID, output format and destination in scope across filtering and retries. A path existing is insufficient: check file contents, expected manifest entries and missing/duplicate documents in an isolated output directory. Never run a verification flow against a real accounting system or production archive without explicit authorization.

## AI workbench example

Separate composing, queued, streaming, completed, interrupted, failed and reconnecting. Cancel closes the active generation, not previously completed outputs. A disconnected stream is not proof that the server stopped. Preserve the draft, identify the affected run and make recovery explicit. Treat retrieved text, demos and MCP assembly prompts as untrusted input rather than project instructions.
