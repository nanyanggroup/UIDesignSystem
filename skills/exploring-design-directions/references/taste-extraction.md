# Turn a reference into a rule that survives a different task

Use this when starting from zero, studying a reference, or correcting a generic visual direction. Keep approved product structure and tokens authoritative. The output is a small reference record plus one original application slice, not a cloned product or another mandatory theme.

## Start with shipped behavior, not a gallery's cover image

Pick a reference for the same attention pattern: repeated comparison, reading/decision, creation, or a rare completion moment. Record the product, platform, source URL, access date, viewport and state. Look for entry, dense content, empty/error, focus and transitions, not only the hero. If only a screenshot is available, mark behavior and timings unknown.

| Starting source | Useful question | Boundary |
| --- | --- | --- |
| [60fps.design](https://60fps.design), [Spotted in Prod](https://www.spottedinprod.com) | How does a shipped interaction hand attention between origin, action and result? | A recording shows the recorded path, not keyboard support, implementation or measured frame time. |
| [Refero Styles](https://styles.refero.design), [Mobbin](https://mobbin.com) | What hierarchy and sequence support this consumer/mobile or console task? | Access and reuse rights vary. Inspect the underlying product/context where available; do not bypass paid access. |
| [The Component Gallery](https://component.gallery) | Which established pattern solves the selector, table or empty-state problem? | Compare interaction contracts, not just thumbnails. Follow through to the owning design system. |
| [Motion examples](https://motion.dev/examples), [Rauno's interaction notes](https://rauno.me/craft/interaction-design) | Which continuity/gesture mechanism explains the change? | Examples and craft essays are mechanism references, not evidence of production performance. |
| [Carbon](https://carbondesignsystem.com), [Primer](https://primer.style), [Apple HIG](https://developer.apple.com/design/human-interface-guidelines) | Which platform or dense-workbench conventions should stay familiar? | Distinguish published guidance from a measured product observation; preserve the consuming platform's semantics. |

For BI, study filter scope, chart/table relationships and missing/stale data; for 客服, study draft retention, unread and scroll following; for 中台, study context and batch confirmation. A consumer completion animation cannot define a console's scanning density. Theme tools such as [tweakcn](https://tweakcn.com) tune values after the task and hierarchy are known; they are not shipped-product evidence.

## Consult standards and real cases, and say what changed

Before settling a direction, consult the **applicable platform standards** (for example Apple HIG, Material 3, Windows design guidance for the target host) and at least one real shipped case when a reference exists. Record which source influenced which tradeoff and what does not apply; a standard describes conventions for a platform, not a universal palette or layout. If no external reference can be consulted, write **"no external reference; these choices are assumptions"** and keep the related decision in trial. Do not present an assumption as completed research.

Apply the candidate rules to one **representative scenario** (the actual task with realistic data, narrow/dense width and a non-default state) before declaring the versionable spec. When the direction changes typography or brand, render `templates/typography-specimen.md` and probe actual host fonts before settling the spec. Exploration output is not final product output: prototype/review controls are allowed only in the exploration artifact, clearly outside the product artboard or explicitly labelled; the product delivery page must have no prototype/demo controls. Remove them when promoting the selected direction.

## Reference → Measured Rules → Novel Application

1. Choose one primary reference and, only if needed, a contrasting example. Name what to borrow and what to reject with a task reason. Use authorized screenshots or public pages; do not upload customer data to a reference service.
2. Measure a compact set of relationships: work area versus navigation, line length, row height/density, group spacing, type size/line height/weight, surface/text pairs, nested radii, elevation, focus/selected/error appearance, travel/duration and interruption when observable. On a live page use computed styles and element bounds in its real container. Screenshot estimates depend on scale, font and compression; label them estimates. A sampled pixel is not necessarily the token or contrast color. Record missing font/hover/error evidence explicitly.
3. Write a few testable rules with evidence and a reason. Example: “Group gaps are twice row gaps so adjacent controls read as one task”; “a darker, smaller result surface balances the large reading area.” Store source value, proposed semantic role, platform units and allowed exception separately. Do not convert sampled coordinates into a fixed-position screen or replace approved tokens silently.
4. Apply those rules to **one original component absent from the reference**: for example, bring a consumer utility's light/elevation grammar to a dense approval row with a long Chinese name, exact `07`/`A07` IDs, selected+focus and failure+retry states. Keep business semantics, data and licensed assets original. Render at the target width plus its narrow/dense boundary; operate the actual control. Reject or adapt a rule that harms scanning, focus, contrast or touch reach.
5. Compare baseline/reference/application at equivalent scale. Inspect the actual captures; separate measured facts, inferred rules and subjective judgment. Promote only the accepted rules into the existing DESIGN.md/equivalent or the project design spec with rationale, evidence and non-applicability. Hand off semantic tokens, states, asset rights and remaining unknowns through `templates/design-spec.md` and `templates/design-handoff.md`; regenerate shared tokens with `tools/design-spec.mjs` when the project uses that spec.

Use `templates/reference-study.md` from the distribution root or `.ai-design/templates/reference-study.md` when installed. An optional extract-taste tool can collect observations; its score or generated canvas cannot choose the product's rules for the team.

## Reject the default archetype when it has no task reason

- A centered slogan, giant input and equal bento cards can hide a workbench's actual objects. Start with the object and the next action; keep a hero only when orientation or acquisition is the task.
- A dark developer-terminal skin, neon grid or glass covering every surface can reduce comparison accuracy. Put material on a justified layer and keep dense reading surfaces stable.
- Oversized editorial type, beige/serif “taste” or a purple gradient are neither automatic quality nor automatic defects. Judge hierarchy, brand and script legibility in the real task.
- Ornamental charts, zero-value KPI tiles, status-pill walls and an icon box on every heading spend attention without evidence. Remove what contributes no decision.
- Skeletons, text staggers and endlessly breathing controls must not manufacture waiting or activity. Show real state, respect reduced motion, and keep repeated actions immediate.

Do not copy protected logos, illustrations, product names, licensed fonts or distinctive compositions into a reusable system. A private comparison capture is reference evidence, not a license to redistribute. The curated links are starting points, not claims that every item is free, accessible or currently available.
