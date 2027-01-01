# Put the design spec in the project, not on every page

Use this when a product has a versionable spec, when adding a new page to an existing product, or when preventing arbitrary values and per-page styling drift.

## One authoritative source

`check` and `emit` accept schema 1 without rewriting decisions. `migrationRequired: true` means the old checks passed only if `ok` is also true. Preserve the prior version; ask the owner to classify each decision, supply tradeoff, counterexample, reversal and evidence notes, keep unproven claims on trial, then bump schema to 2 and project version, regenerate and compare. Roll back source and generated output together. A filename or a valid JSON shape cannot approve a design. Filter approved IDs by applicability before reuse; inspect the actual host for non-HTML projects.

- Locate the project's spec first: `design-spec.json` (schema version 2), an existing `DESIGN.md` equivalent, theme resource dictionary or design-system package. Record its owner, revision and generation command.
- Every decision records its `kind` (`spec` = required contract; `preference` = taste/brand choice that may yield; `assumption` = unverified trial), plus tradeoff, counterexample, reversal condition, applicability/non-applicability, status and evidence. Do not turn a preference or assumption into a universal rule; an assumption must stay `trial` until tested.
- If none exists, settle the smallest source in the existing format via `templates/design-spec.md`. Do not add a second "AI theme" beside production resources.
- With the bundled JSON spec, `tools/design-spec.mjs emit --spec <spec> --css <tokens.css>` generates the only CSS token file; pages load that file and reference semantic variables. Do not hand-edit generated tokens.
- WPF/Avalonia, SwiftUI, Compose and React Native consume the same approved roles through their native resources. Preserve semantic intent and units; do not copy CSS pixels or runtime behavior across platforms.

## Inheriting into a new page

1. Read the current spec, component contracts and generated tokens before designing. Reuse existing components and roles; a new page is not grounds to reselect palette, type or motion.
2. Choose layout by the task: browsing/recommendation may use a bounded horizontal shelf with explicit controls and keyboard access; item-by-item comparison, batch selection and retry belong in a vertical list/table. Shared tokens, type scale and buttons stay the same.
3. Add a page entry to the spec (`project.pages`) and load the generated stylesheet. Run `tools/design-spec.mjs check --spec <spec> --root <dir>`. Fix raw values or add an exact scoped exception.
4. When a shared token changes, regenerate and prove propagation on at least two pages in the real host (computed styles/captures), not only by reading CSS.
5. Use the project's preview/tests and `verifying-product-interfaces`; the spec check does not prove beauty, accessibility or task completion.

## What the check catches and what it cannot

`tools/design-spec.mjs` validates the layered decision/token schema, stale generated CSS, missing stylesheet links on declared pages, duplicate pages, raw colors (hex/rgb/hsl/named), typography (family/size/weight/line-height/letter-spacing/numeric), spacing/density, radius, shadow, z-index, motion timing/easing, icon size/stroke, focus outline offset and the `font` shorthand in CSS and inline `<style>`/`style=` on declared pages. Exceptions must match file + selector + property + exact value; unused or mismatched exceptions fail.

It does not scan JavaScript style strings, unlisted pages, computed contrast, whether the right semantic role was chosen, component structure, focus order, visual hierarchy or whether a preference/assumption was evidenced. Those remain review and host tests. A clean literal scan is not an accessibility or design-quality certificate. The schema also rejects an `assumption` or `experimental` decision marked `approved`; keep unverified choices `trial` until their reversal condition is tested.

## Exceptions and change control

- Keep exceptions exact and few; each has a reason, scope and `reviewAfter` trigger. Never add an exception to silence a systematic drift.
- A token role with two competing owners is a design-system change, not a local override. Update the authoritative source and regenerate.
- Version the spec together with its tokens and evidence; bump `project.version`; roll back both spec and generated output, then rerun checks and affected page tests.
- Experimental rules stay `trial` with a review trigger and must not spread to other products without new evidence.
