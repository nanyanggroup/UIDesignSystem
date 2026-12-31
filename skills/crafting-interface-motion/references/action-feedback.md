# State first, motion explains the change

Use this for selection, filtering, async work and batch actions. Page and component motion still follows `crafting-interface-motion`; this reference keeps the user's task legible while time passes.

## Causal links and object continuity

- Name input → business state → every visual derived from it. Selection, selected count, archive-package preview, primary button label and disabled reason come from the same state and update synchronously on input. Never wait for a transition or animation `end` event to update business labels.
- Rapid toggles and retargets apply the last intent immediately. Do not queue timers or replay a previous value; keep one state owner and one progress source.
- The object the user is acting on stays recognizable: selected rows, failed rows and archived rows remain in place with distinct status; do not clear the list because selection became zero. Filtering keeps stable IDs and the query until the user clears it.
- Before commit, show the affected scope on the object when it changes what happens (for example which items a selection rule touches or which target context a write uses). If the scope, version or target changed, invalidate the preview and require a fresh check; an “are you sure” dialog that hides the difference is not preview.
- Undo is distinct from clearing selection or cancelling an in-flight read: name what undo restores and keep the source/version trace. A preview does not prove a write succeeded; read back the actual result.
- Zero selection disables the action and names the unmet prerequisite. Removing selection must not mean deleting the underlying data.

## Waiting: real stages, no fake progress

- Fast actions give immediate feedback without an animation delay. A slow service shows stages that correspond to real work. If the remaining time is unknown, use an indeterminate indicator plus the current stage name; never show an invented percentage, countdown or activity loop as evidence.
- When a local simulation stands in for a service, say so in the sandbox/product disclosure, make its stages deterministic, and keep the simulation boundary in evidence. A simulated delay is not measured production latency or a user-patience result.
- Keep the progress visual driven from one state: one stage owner updates labels, rows and the indeterminate indicator together. Do not give each subpart an independent timer.

## Failure, recovery and completion

- If reporting stops, show the last confirmed stage and whether leaving stops work, allows background continuation or leaves an unknown outcome. Reconcile on return before offering replay.
- On confirmed failure preserve unfinished selection and successful records. Keep the failed name, reason and retry scope near the affected row or persistent scope; use a bottom bar only if it keeps context without covering records. Verify retry never reprocesses successes.
- Distinguish processed from successful, failed and not-started. Count disjoint outcomes once; nest a warning only if the contract attaches it to success. A blocking review is not a success.
- After ALL work succeeds, remove every retry action and retry prompt (button, footer sentence, resumable hint). Replace empty-selection placeholders with the result summary and any unremoved warning detail, and use neutral/success styling for the result rather than an alert/action-colored border; a disabled retry control or an empty "no selection" card still reads like unfinished business.
- Cancel/interrupt stops new work, retains drafts/data per the contract, and does not claim the service did nothing.

## Reduced motion and evidence

- Under reduced motion, remove nonessential travel, scale, bounce and looping indicators while preserving immediate state and comprehensible stage text. Do not wait for an animation that will never fire.
- Check timing independently: labels/counts change immediately after input and before a later animation/stage boundary; stage names advance at real stage arrivals; failure retains only unfinished selection; all-success has no retry text/control; rapid inputs end in the last intent.
- Keep normal-speed recording and human inspection for feel and performance; controlled clock/seek checks prove state continuity, not physical smoothness. Leave human reading pauses in the recording script (for example a few seconds on the failure panel before clicking retry), never as artificial waits in the product; a 43ms gap between failure and retry is not human-reviewable. Never publish a simulated run or example fixture as product acceptance.
