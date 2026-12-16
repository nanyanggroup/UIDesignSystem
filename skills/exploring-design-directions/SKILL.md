---
name: exploring-design-directions
description: "Explores product UI directions in local canvases or prototypes and hands a chosen direction to engineering. Use when layout, density, visual language, or interaction needs comparison."
---

# Explore without contaminating production

Read the shape contract and existing tokens first. Default to **one** direction for an implementation request; build two or three only when comparison resolves a real decision or the user requests variants.

1. Record what is fixed (content, approved skeleton, brand, platform) and what may vary. Give each direction a named axis and a tradeoff. Recoloring one layout is not a new direction.
2. Use an isolated route in the existing stack, or a local HTML canvas when no stack exists. Keep realistic content and identical task scope. Show full-size artboards at target viewports; thumbnails help navigation, not quality judgments.
3. Separate visual comparisons from interactive prototypes. A static direction cannot prove focus, recovery, persistence or motion. An interactive prototype must wire the representative task and label any simulated services.
4. Render each direction, check console/assets/overflow and personally inspect captures. Compare the baseline at the same size. Ask for a choice when the decision belongs to the user; do not silently integrate your favorite.
5. Promote only the selected direction. Map tokens, components, states and assets to the real framework; remove temporary selectors, CDN dependencies and demo data from the production path. Recheck the final host.

Read [canvas handoff](references/canvas-handoff.md) for the minimum exploration record and the boundary with oil-ui and baoyu-design. Continue with `building-interface-systems` after selection.
