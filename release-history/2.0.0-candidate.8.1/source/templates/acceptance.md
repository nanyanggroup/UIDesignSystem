# Acceptance slice

- Requirement and user task:
- Deliverable / platform / stage / risk / change scope (see `engineering/routing.md`):
- Prior route plan and answered questions reused (no duplicate interview):
- Project design spec revision / page inheritance scope:
- Decision kinds confirmed: spec / preference / assumption; counterexamples and reversal conditions:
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
| Spec inheritance / propagation | Reuse a page or change one shared token and regenerate | New page loads shared tokens and passes check; computed/captured result changes on every declared affected page | Not run | None | Not inspected |
| Unseen-page spec test | Another designer/session gets only the spec and one unseen page/state | Preserves object identity, state rules, hierarchy and exceptions without copying a finished page | Not run | None | Not inspected |
| Layout clearance and first screen | Open the task at supported narrow and wide widths, with long names and 200% text | Working records are visible in the first viewport; the bottom action bar/dock never overlaps the list or covers records | Not run | None | Not inspected |
| Typography and brand hierarchy | Inspect original-size specimen and full window, including a failure; probe actual host glyphs and weights | Approved script, mark proportions and hierarchy hold. Stack context for reading one record only when appropriate. For comparison, the deciding fields stay distinct and aligned even when status appears. | Not run | None | Not inspected |
| Component and window, when affected | Record confusable pair, decisive fields, order and required visible evidence. Capture the component and the open decision before applying. Compare edits outside the requested area. | No necessary evidence hidden or replaced. Check pending versus saved totals, return focus and scroll. Separate source, platform measurements, proposal and image drift. Stills cannot pass runtime checks. | Not run | None | Not inspected |
| Result and warning state | Trigger a partial failure and then all-success (including a warning above) | Failure keeps file name, reason and retry visible; completion shows result and remaining warning detail, has no retry prompt/control, no empty-selection placeholder and no alert/action-colored result border | Not run | None | Not inspected |
| Filtered no-results state | Filter a list to zero matches, then clear the filter | The no-results message and clear action are visible; the empty list container renders no residual frame or border; clearing restores the list and empties the input | Not run | None | Not inspected |
| Regression control | A neighboring case that must not change | Derive independently of implementation | Not run | None | Not inspected |

Record before/after with the same fixture and driver. For visuals include default and each changed non-default state. For motion inspect normal-speed playback and key frames; a contact sheet alone does not establish feel. Mark blocked cases with the missing dependency/device. Keep user-visible evidence free of credentials and private records.

Keep first-attempt result/counts/timing separate from each retry. For documents/exports record source identity/range → expected output position → actual content, including exclusions and final page/row. Test per-item output alone and in a mixed batch when caching or shared work changes.

## Three evidence lanes are recorded separately

Do not merge these columns into one score. A failure in any lane is reported as a failure, not averaged away.

| Lane | Question | Recorded evidence / who | Not proven |
| --- | --- | --- | --- |
| Design review | What do people see first; is hierarchy, brand fit, rhythm and composition right? | Same-size full artifacts, original-scale crops, normal-speed motion, independent notes before author explanation, rejected alternatives, reviewer/date | User task completion, business correctness, permissions, durable writes |
| User task validation | Can a real user/domain person complete the task and predict consequences without coaching? | Unlabelled outcome-based prompt, unseen equivalent samples, mixed good/defective cases, role, actions/errors/help/recovery, final artifact, session note | Universal taste, all edge cases, cross-model or long-term impact |
| Engineering automation | Does the implementation preserve identity, state, layout, readback, export and regression contracts? | Real controls/headless checks, assertions, command/exit code/revision/fixture, boundaries and reduced motion | Aesthetics, brand fit, user understanding, untested physical device feel |

- Never put condition/skill/model names or the expected design answer into a user task prompt.
- If a required lane was not run, write **not run / unverified** and state what decision is blocked; do not infer it from another lane.
- For review calibration, mix unchanged good work, intentional rule-breaking good work, known defects and overall-failing-but-locally-valid work with labels hidden; report misses, false rejections, location/reason correctness and damage to good choices.

| Evidence category | Actual result and scope | Remaining boundary |
| --- | --- | --- |
| Automated assertions / durable readback | Not run | Not verified |
| Personal design review, by whom / which captures | Not inspected | Not verified |
| User task validation, who / which unseen samples | Not run | Not verified |
| Normal-speed motion inspection | Not inspected | Not verified |
| Measured performance, tool / interval / cold or warm / repetitions | Not measured | No frame-time claim |
| Packaged host / external service / physical output | Not run | Fixture is not product acceptance |

Delivery state (local edits / committed / installed / released), rollback path and approval still needed:
