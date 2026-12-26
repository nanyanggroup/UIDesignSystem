---
name: building-interface-systems
description: "Builds cohesive tokens, components, and accessible product layouts in the existing stack. Use for design-system handoffs and consumer or dense enterprise UI across web, desktop, and mobile."
---

# Build from the project's source of truth

Read existing theme resources, components and the approved shape. Extend them before adding parallel tokens or a new component library. Read [platform craft](references/platform-craft.md) for the affected host only.

For token handoff, cross-platform theme mappings or suspected hard-coded/off-scale styles, use [token adherence](references/token-adherence.md). Inspect candidates before changing them; keep the existing token source authoritative.

For visual polish, hierarchy, concentric radii, elevation, icons or Chinese/Latin typography, read [visual craft](references/visual-craft.md). For React animated primitives, read `integrations/animate-ui.md` in the distribution or `.ai-design/integrations/animate-ui.md` after installation; preserve the styled component and its semantic owner.

1. Map primitive values → semantic roles → component states. Include text, surfaces, separators, action, focus, success, warning and error; define theme/contrast/material fallbacks. Reuse the project's scales rather than mandating a universal palette or font.
2. Build the task's reusable parts in the real framework. Use native controls or accessible primitives for complex interaction. A custom select must earn its focus, keyboard, screen-reader and touch maintenance cost.
3. Keep a component's contract beside its implementation: props/content limits, states, keyboard/pointer/touch actions, tokens, examples and tests. Use the existing preview/story mechanism; avoid a new documentation framework just for this task.
4. Render realistic long Chinese/Latin text, stable business IDs, empty and partial states. Check shared table columns, amounts/dates, wrapping, 200% text, icon alignment and dense/narrow widths. Make truncated values discoverable; never truncate comparison-critical amounts.
5. Check contrast on the rendered background, including material fallback. Run `node scripts/contrast.mjs "#111111" "#FFFFFF" 4.5` from this skill for an opaque sRGB pair; the result does not audit gradients, alpha, text size or semantics.

Use `crafting-interface-motion` for motion changes and `refining-interface-copy` for de-slopifying. Verify in the final host with `verifying-product-interfaces`, including non-default states. Report the token/component decisions that affect future work.
