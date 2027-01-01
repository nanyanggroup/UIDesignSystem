---
name: crafting-interface-motion
description: "Implements interruptible product motion, state-first feedback and performance-aware diagnosis. Use for UI transitions, gestures, async progress, interruption or reduced motion; not standalone timeline films, video export or copy-only fixes."
---

# Motion follows state and input

## Required

Read the project's design spec/motion tokens, state owner, runtime/library version and route classification. Name the motion purpose and frequency before adding it. Business state (selection, counts, labels, stages, recovery actions, object identity) updates immediately on input or a real stage result; motion explains the change and never delays the fast path or waits for an animation-end callback. Decide who moves, who stays stable and which timing owner controls the effect (input, business event or authored film); keep product controls independent of authored film time. Published timings are starting points, not universal laws.

## Conditional

For a transfer or reorder, move an unrelated item between the source and target. Verify its identity and position after commit and undo. Sample the moving content itself, not just a resizing container. Pause where the paths cross: can a divider cut through the moving label or make it belong to the wrong row? Keep a readable foreground and preserve the timing of each moving property when changing layers. Disable only that transition: the process check should now fail while the result still passes; reduced motion should pass without intermediate frames.

If baoyu-design/Open Artifacts or superpowers-zh participates, read `integrations/skill-coexistence.md` (installed `.ai-design/integrations/skill-coexistence.md`). A standalone film uses the available film workflow; its timeline cannot replace input-driven interruption. This capability stays independently usable without external skills.

For selection, async waits, staged/unknown progress, failure recovery, completion feedback, preview scope or undo read [action feedback](references/action-feedback.md): causal links, object continuity, real stages, no fake percentage, no retry after all success. For multi-track timing, overlap, reversal velocity and handoff read [motion choreography](references/motion-choreography.md). For container/page/shared-element transitions read [spatial continuity](references/spatial-continuity.md); for interruption, focus/Escape and render cost read [interruption and performance](references/interruption-performance.md). For effect/stack lookup open `cheatsheets/motion-patterns.md` (installed `.ai-design/cheatsheets/motion-patterns.md`) and, for the 40 numbered categories, `cheatsheets/motion-index-40.md` — on-demand lookups, not an install requirement. For React Radix/Base UI/React Aria primitives read `integrations/animate-ui.md` only when relevant; keep one semantic/state owner, one animation owner per property and project styling.

## Work

For each microinteraction separate input acknowledgement, business completion and directed playback. Press may depress immediately; release outside cancels, and a saved mark waits for confirmation. Match a shared element by object, source instance and role; if the source disappeared, restore context at a stable neighbour instead of animating to a lookalike. Test A → B → A with the first A arriving last: compare request generations, and reconcile uncertain writes by operation ID before retrying. Teaching durations are not defaults.

1. Specify trigger → immediate state → linked visual values → cancel/settle and recovery. Keep one progress source per object; derive subparts from it. Update selection, count, preview, label and action availability synchronously from one state; rapid input applies the last intent without queuing or replaying old values. For previews, show affected scope before commit and invalidate on scope/version change.
2. Direct drag follows the pointer 1:1, captures the active pointer and ignores extras; preserve stable object identity and return origin (ID + origin/role) after reorder/filter. On release use actual velocity/distance, deliberate snap targets and boundary resistance; retarget from the current presentation position and velocity, never from zero. Support cancel/undo and a non-gesture route.
3. Use CSS/native transitions for simple states and an installed spring/animation system for continuous input; keyframes suit predetermined playback, not assumed interruptible gestures. Keep functional data still while read; never animate comparison-critical numbers on every live tick. Real stages for waits; unknown progress has no percentage; label local simulation as simulation and do not treat it as latency evidence.
4. Under reduced motion remove nonessential travel/scale/bounce/loops/delayed staging while preserving state, stage text, source/focus and a static equivalent. Handle preference changes during a running animation; do not wait for a completion event that may not fire. Losing/cancelling a request or object removes stale visuals without erasing newer state.
5. Verify immediate state before a later animation/stage boundary, stage progression, failure retaining only unfinished work, all-success removing retry controls/prompts, late/superseded results, third-target rapid switching and reduced motion. Record state/timing assertions plus normal-speed and slow-motion inspection in the final host; report untested physical input, GPU/performance and cross-platform feel separately.

Use `verifying-product-interfaces` for durable outcome/readback assertions and `templates/acceptance.md` when present. Report the motion intent kept/removed, measured cost and hardware/OS boundaries not tested.

## Provenance

Distribution `docs/` and `archive/` retain source opinions, rejected defaults and case evidence; read only for investigation or rule changes. Links do not require recursive reading. Stop when the affected motion, interruption/recovery and host checks have evidence.
