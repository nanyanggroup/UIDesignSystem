# Acceptance slice

- Requirement and user task:
- Revision / build / OS / runtime:
- Isolated fixture and reset command:
- Launch and entry route/window:
- Supported viewport / DPI / device:
- Safety boundary (no production writes):

| Case | Real user actions | Independent expected result | Actual / assertions | Capture or trace | Inspected by / remaining gap |
| --- | --- | --- | --- | --- | --- |
| Primary path | Entry → action → feedback → readback | Name the business object and durable change | Not run | None | Not inspected |
| Failure / retry | Cause one controlled failure, retry affected work | Successful writes stay single; failed work recovers | Not run | None | Not inspected |
| Cancellation / interruption | Cancel or reverse while active | Last intent wins; no stale write/status | Not run | None | Not inspected |
| Regression control | A neighboring case that must not change | Derive independently of implementation | Not run | None | Not inspected |

Record before/after with the same fixture and driver. For visuals include default and each changed non-default state. For motion inspect normal-speed playback and key frames; a contact sheet alone does not establish feel. Mark blocked cases with the missing dependency/device. Keep user-visible evidence free of credentials and private records.
