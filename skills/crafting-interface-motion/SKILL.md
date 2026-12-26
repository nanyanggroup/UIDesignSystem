---
name: crafting-interface-motion
description: "Implements purposeful, interruptible motion and diagnoses rendering costs. Use for transitions, gestures, async feedback, animation jank, or reduced-motion behavior on web, desktop, and mobile."
---

# Motion follows state and input

Read existing motion tokens and the runtime/library versions. Name the motion's purpose and frequency before adding it. Repeated workbench navigation and keyboard actions need immediate results; rare consumer completion moments have more room. Treat published timings as starting points, not universal laws.

For container/page or shared-element changes, read [spatial continuity](references/spatial-continuity.md). For effect/stack selection, open `cheatsheets/motion-patterns.md` from the distribution root, or `.ai-design/cheatsheets/motion-patterns.md` from an installed project's root; it is an on-demand lookup, not another engine to install.

For React controls already built on Radix/Base UI/React Aria, read `integrations/animate-ui.md` (installed: `.ai-design/integrations/animate-ui.md`) before choosing animated primitives. Keep one semantic/state owner, one animation owner per property, the project's styling and the user's reduced-motion policy. A registry preview cannot authorize a new runtime or replace native controls.

1. Specify input → state → linked visual values → settle/cancel. Keep one progress source per visual object; derive overlay/content effects from it. Do not give each subpart an independent timer.
2. During direct drag, track the pointer 1:1, capture the active pointer and ignore extra pointers. On release, use the actual velocity and distance, deliberate snap targets and boundary resistance. Retarget from current position and velocity; do not restart from zero.
3. Use CSS/native transitions for simple states and the installed spring/animation system for continuous input. Keyframes suit predetermined playback, not an assumed interruptible gesture. Keep functional data still while people read it.
4. Under reduced motion, remove nonessential translation/scale/bounce and delay while retaining comprehensible state feedback. Keep direct manipulation and an accessible non-gesture route. Do not wait for an animation-end event that may never fire.
5. Run the [interruption and performance checks](references/interruption-performance.md). Record and inspect the transition in its final host, not only in a laboratory HTML file.

Deliver the behavior, the reason for motion kept/removed, the measured cost and the hardware cases still untested. Use `verifying-product-interfaces` for durable outcome assertions.
