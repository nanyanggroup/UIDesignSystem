# Acceptance slice

- Requirement and user task:
- Revision / build / OS / runtime:
- Isolated fixture and reset command:
- Launch and entry route/window:
- Supported viewport / DPI / device:
- Safety boundary (no production writes):
- Actual executable / process path / artifact hash / launch method:
- Language / client area / monitor work area / account mode and service versions:
- Independent business basis, must-include / must-exclude / unresolved:
- Mutation boundary (including preview), operation identity and unknown-outcome reconciliation:

| Case | Real user actions | Independent expected result | Actual / assertions | Capture or trace | Inspected by / remaining gap |
| --- | --- | --- | --- | --- | --- |
| Primary path | Entry → action → feedback → readback | Name the business object and durable change | Not run | None | Not inspected |
| Failure / retry | Cause one controlled failure, retry affected work | Successful writes stay single; failed work recovers | Not run | None | Not inspected |
| Cancellation / interruption | Cancel or reverse while active | Last intent wins; no stale write/status | Not run | None | Not inspected |
| Regression control | A neighboring case that must not change | Derive independently of implementation | Not run | None | Not inspected |

Record before/after with the same fixture and driver. For visuals include default and each changed non-default state. For motion inspect normal-speed playback and key frames; a contact sheet alone does not establish feel. Mark blocked cases with the missing dependency/device. Keep user-visible evidence free of credentials and private records.

Keep first-attempt result/counts/timing separate from each retry. For documents/exports record source identity/range → expected output position → actual content, including exclusions and final page/row. Test per-item output alone and in a mixed batch when caching or shared work changes.

| Evidence category | Actual result and scope | Remaining boundary |
| --- | --- | --- |
| Automated assertions / durable readback | Not run | Not verified |
| Personal visual inspection, by whom / which captures | Not inspected | Not verified |
| Normal-speed motion inspection | Not inspected | Not verified |
| Measured performance, tool / interval / cold or warm / repetitions | Not measured | No frame-time claim |
| Packaged host / external service / physical output | Not run | Fixture is not product acceptance |

Delivery state (local edits / committed / installed / released) and approval still needed:
