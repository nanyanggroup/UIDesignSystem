---
name: shaping-products
description: "Shapes product tasks, information hierarchy, and state contracts before UI implementation. Use for new screens, workflow changes, consumer apps, or dense workbenches."
---

# Shape the task before the surface

Read the project's AGENTS.md, product decisions, existing screen and data/write boundaries. Keep the approved layout unless the task requires a new one. Do not load the whole system: use only the next skill that the task needs.

For BI dashboards, enterprise consoles/中台, customer service/客服端 or mobile/H5, read only the matching [scenario playbook](references/scenario-playbooks.md) before defining acceptance cases.

1. State the user, task, success result, platform and constraints in five lines. Find facts in code and ask only for consequential missing decisions.
2. Walk the reachable path: entry → action → business mutation → dependent feedback → persistence/readback → recovery. For each step name the object ID, enabled controls and observable result. Read [state contracts](references/state-contracts.md) when selection, async work or batch operations exist.
3. Choose the density from the task. A consumer/desktop tool can give the main object space and an expressive completion moment. A dense workbench prioritizes scan paths, aligned columns, stable actions, batch scope and efficient keyboard navigation. Neither choice requires gray cards or a hero.
4. Define empty, unconfigured, unselected, loading, partial, error, cancelled and complete separately where reachable. Specify what is retained on back/retry/reload. Keep selection, keyboard focus and the viewed object separate.
5. Write the independent acceptance cases **before** editing. Include the successful path, one meaningful failure/recovery path and the most likely wrong interpretation. Use `.ai-design/templates/acceptance.md` if installed.

If the layout or taste is undecided, continue with `exploring-design-directions`. If the shape is approved, build in the real stack and use `building-interface-systems`. Use `verifying-product-interfaces` for the edit-and-test loop. Deliver a small task/state contract, not a slide deck for an obvious local fix.
