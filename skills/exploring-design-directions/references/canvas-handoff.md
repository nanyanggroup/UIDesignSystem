# A canvas is a decision surface

Keep the exploration under the project's ignored scratch directory unless the team wants a maintained design artifact. Preserve user-authored originals; remove only scratch files you created. Use existing preview tooling and bind local servers to loopback unless a device test needs LAN access.

Record for each candidate: name, axis, target viewport, entry URL/file, baseline, fixed content, strengths, cost, selected/not selected. Compare meaningful differences in layout, type, density, image/hero treatment or interaction. Do not add three candidates by habit.

oil-ui's offline explorer suits portable visual comparisons. Its candidate sandbox intentionally does not execute interactions. Use its `shoot.mjs --help` for capture options instead of guessing flags. baoyu-design's artboards suit spatial comparison; a full-size prototype suits testing a task. Its portable design-system pipeline distinguishes checking, compilation and copying a dependency closure. Do not copy its mixed-license prompts or assume its preview runtime is a production stack.

## Handoff record

Name the selected candidate and the rejected tradeoffs. Map each visual element to an existing or new component, semantic token, state and action. List local fonts/images with provenance and licenses, responsive changes, keyboard/touch equivalents, reduced-motion behavior and unresolved questions. A new component needs its states and content constraints, not just a screenshot.

When a prototype uses CDN React/Babel or an in-memory operation, name that limitation. Integrate through the project's build, dependencies and persistence boundary. A prototype's smooth animation does not establish performance in an Avalonia, WPF or React Native host.
