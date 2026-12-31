# Choreography: who moves, who stays, and what time means

Read this when a motion change involves several elements, reversal, authored sequences or a handoff package. It complements `action-feedback.md` (state and progress) and `spatial-continuity.md` (same-object origin/return).

## Three timing owners

1. **Input-driven**: direct manipulation, drags, toggles and reversals follow the user's current input. The business state updates immediately; the pointer remains 1:1; retarget from the current presentation position and, for springs, current velocity.
2. **Business-event-driven**: a real service stage, save, upload or job completion changes state when the fact arrives. Never let a timer fill a percentage or play to success; a failure/unknown result has its own stop and recovery.
3. **Authored**: only a film, page intro or explicitly narrative sequence uses a director's clock. Product controls must not wait for that clock; a film cannot stand in for input interruption.

The same visual ring or bar can belong to any of the three and must be implemented with the correct owner.

## Keep some elements still

For each motion name the active object, the stable reference and the readable information. Prefer moving the object from its origin while titles, prices, names or comparison columns stay readable, rather than moving every surface at once. A rare signature moment (for example a completion action) can be expressive; daily high-frequency actions use immediate state and optional short opacity/indicator changes.

When the user is checking a detail against a drawing, map or timeline, the current magnification and offset are part of the reference. Enter preview after panning. Keep navigation available while blocking conflicting writes. Cancel and confirm separately; compare the same landmark before and after, including any navigation during preview. Offer an explicit fit command instead of resetting the view. If the target is offscreen, provide a way to locate it and return.

Update identity, scope and action availability together on input. Animate only a redundant cue such as a contour on the same object. Reverse halfway, then repeat rapidly: the cue must continue from its rendered value, the last selection must win and the preview must leave no write. With motion reduced, verify the same distinction and focus return without waiting for animation events. Use normal-speed capture for legibility and an intermediate sample for continuity. A cut in a demo says nothing about response latency.

## Overlap tracks; compare what the user reads

Three teaching arrangements with fixed tracks of 280/160/140 ms:

- Serial: cup 0–280, name 280–440, note 440–580 (ends at 580 ms).
- Overlap: cup 0–280, name 120–280, note 180–320 (ends at 320 ms).
- Together: cup 0–280, name 0–160, note 0–140 (ends at 280 ms).

These offsets change total duration. Separately compare schedules within an equal time window, recording any changes to holds or track speeds. Staging splits operations (filter then rescale); staggering offsets peers within one operation. Neither guarantees easier tracking. Measure identity errors, time to read correctly, recall and comfort separately.

## Reversal and interruptions

- Position and velocity both matter for continuous motion. At a reversal point, compare zeroing velocity versus carrying it: zeroing can start from the same position yet feel like a stop and restart; carrying continues briefly forward before returning. State the intended feel, boundary/overshoot tolerance and the actual engine model.
- Fixed-start fades may use ease-out; continuous timers use linear when constant speed matters; authored multi-layer sequences use a timeline. Do not apply a spring to discrete business progress that could overshoot the true value.
- Same-named parameters are not portable between CSS, Motion, SwiftUI, Compose, Avalonia/WPF or JS spring libraries. Check units, velocity handling and `duration`/`visualDuration` semantics in the installed version; port only after measuring the trajectory and interruption.
- Direct drag with geometry precision must track the pointer; after release, snap targets and boundary resistance are explicit. Never lock navigation or state behind `isAnimating`.

## Event table for a multi-part change

Before implementation, write a table with trigger → immediate state → visual plan → interruption/late-result rule → static/reduced-motion equivalent. Example: select item A (state selected immediately; mark outline or move stable reference); evidence for A arrives after selecting B (check object/revision/request generation; if unrelated, discard A for B's view); A query fails (retain selection, show reason/retry); target deleted (stop pointing at stale position, return to valid list context); reduced motion (straight to destination, preserve ID, source, focus and static outline).

## Delivery package for motion

Record static start/end states and the most misleading intermediate frame, the trigger rules, parallel/overlapping tracks, interruption/cancel/retry rules, reduced-motion alternative, and normal-speed plus slow-motion recording. Keep the normal-speed recording for feel; use slow motion or event logs to locate jumps and wrong targets. A recording cannot prove input latency, dropped frames or native performance; report those only from the target host/tool. Never publish a simulated success or fixture as business proof.
