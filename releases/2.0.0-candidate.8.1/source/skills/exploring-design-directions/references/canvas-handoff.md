# A canvas is a decision surface

Keep the exploration under the project's ignored scratch directory unless the team wants a maintained design artifact. Preserve user-authored originals; remove only scratch files you created. Use existing preview tooling and bind local servers to loopback unless a device test needs LAN access.

Record for each candidate: name, axis, target viewport, entry URL/file, baseline, fixed content, strengths, cost, selected/not selected. Compare meaningful differences in layout, type, density, image/hero treatment or interaction. Do not add three candidates by habit.

oil-ui's offline explorer suits portable visual comparisons. Its candidate sandbox intentionally does not execute interactions. Use its `shoot.mjs --help` for capture options instead of guessing flags. baoyu-design's artboards suit spatial comparison; a full-size prototype suits testing a task. Its portable design-system pipeline distinguishes checking, compilation and copying a dependency closure. Do not copy its mixed-license prompts or assume its preview runtime is a production stack.

For a local revision, open the maintained artifact and its bound brand/components, preserve untouched regions and change only the requested axis. Reuse recorded answers instead of asking variant count or brand again. Native project previews come first; OA is optional for a separately maintained editable artifact. Name its maintainer and source revision. Use real source components when available; a lookalike drawn from a screenshot is not the real component. A source-only fallback must be labeled and cannot receive a rendered pass.

## Handoff record

Keep one record using source `templates/design-handoff.md` or installed `.ai-design/templates/design-handoff.md`, or the project's existing equivalent. Name the selected candidate, exact revision, approval stage/evidence and rejected tradeoffs. Map each visual element to an existing or new component, semantic token, state and action. List local fonts/images with provenance and licenses, responsive changes, keyboard/touch equivalents, reduced-motion behavior and unresolved questions. A new component needs its states and content constraints, not just a screenshot. Resume from that record instead of mixing rejected directions or repeating answered questions.

When a prototype uses CDN React/Babel or an in-memory operation, name that limitation. Integrate through the project's build, dependencies and persistence boundary. A prototype's smooth animation does not establish performance in an Avalonia, WPF or React Native host.
