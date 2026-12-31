# Project design specification

Keep this beside the project's existing `DESIGN.md` or design record, not as a second style authority. The runnable reference lives at `verification/design-system/README.md`; the CLI is `node tools/design-spec.mjs --help` (installed: `node .ai-design/tools/design-spec.mjs --help`). Schema version 2 requires each decision's kind, tradeoff, counterexample and reversal condition. Routing by deliverable/platform/stage/risk lives in `engineering/routing.md`; a small local fix inherits this spec without rerunning exploration.

## 1. Product brief

Write this before new UI or a new page:

- User / primary task / observable success result / business consequence and unacceptable result / platform and constraints / design expression in plain words.
- Unverified assumptions, labelled as assumptions rather than research; observations, interpretations and the test that distinguishes them.
- Unknowns, evidence that would overturn the direction, and the stop condition when object/scope/authorization/error cost is unclear.
- Existing approved decisions, components, brand and tokens that must stay fixed (reuse recorded answers; do not repeat interviews).

## 2. Evidence and tradeoffs

Record the platform standards, real product cases, project observations or representative proof consulted, with date, scope and boundary:

| Evidence (kind, URL/path, access date) | What it changed in this spec | Applies to / does not apply when |
| --- | --- | --- |
|  |  |  |

If no external reference exists, say **"No external reference; the choices below are assumptions"** and keep them in trial status. A reference screenshot is not a tested interaction; cite public/original sources rather than private runtime-only links.

## 3. Layered decisions

Every decision names its **kind** (`spec` required contract / `preference` taste or brand choice that may yield / `assumption` unverified trial), layer, status, applicability, non-applicability, **tradeoff** (what is sacrificed), **counterexample** (a rejected or plausibly failing case), **reversal** (evidence/condition that would overturn it) and evidence. Keep one product decision at minimum.

| ID | Kind: spec / preference / assumption | Layer: universal / platform / product / experimental | Decision | Tradeoff | Counterexample | Reversal condition | Applies when | Does not apply when | Status: approved / trial | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |  |  |  |  |

- `spec`: required behavior, state, accessibility or platform/contract rule from evidence; violating it is a correctness/contract failure.
- `preference`: a taste, brand or expression choice; it may change without breaking the task and should name when it yields.
- `assumption`: an unverified belief; it **must** remain `trial` and name what evidence would validate or overturn it.
- `universal`: state, accessibility or timing rules that survive different products.
- `platform`: Web, WPF/Avalonia, iOS/Android or other host conventions and units.
- `product`: this product's task, brand and expression choices.
- `experimental`: must be `trial` and names its review/removal trigger. Never turn one product's palette, font stack, density, layout or timing set into a universal default.

A decision without a concrete counterexample or reversal condition is still an unresolved proposal, not a finished rule.

## 4. Tokens, components and exceptions

Store semantic tokens in `design-spec.json` (`schemaVersion: 2`) and generate `tokens.css` with `tools/design-spec.mjs emit --spec <spec> --css <tokens.css>`. Pages load the generated stylesheet from one shared location and reference semantic roles:

- color roles: surface, raised, text, muted, border, action, focus, success, warning, danger and their states;
- scripts: Chinese/Latin font stacks, optional display stack, tabular numerals for compared counts;
- type roles: family, size, weight and line-height for display/heading/body/label/caption/numeric;
- spacing and density: a scale plus page gutter, section gap, card padding and row gap;
- radius, shadow, z-index, icons, action button sizes, interaction focus/hit tokens;
- motion: durations and easings. Published timings are starting points, not universal laws.

Button contract: state placement next to its scope (for example a batch action in the bottom dock next to the live selected count), all states (`default`, `hover`, `active`, `focus-visible`, `disabled`, `busy`), the zero-selection disabled reason, and the all-success state with no retry action or retry prompt.

Typography and brand contract: name the first-glance object and next action; define real size/line-height/weight roles for title, wordmark, item, body, label, metadata, status and numeric text; use weights available on the target host rather than a declared 600 that falls back to bold/regular; set mark, wordmark and title optical ratios and alignment edges; keep item names and metadata stacked or column-aligned, not run together inline; group rows with one surface and dividers rather than equal outlined cards. Render and inspect `templates/typography-specimen.md` before editing pages; use `verification/evaluation/verify-typography.mjs` on web to verify actual platform fonts/geometry, then keep taste and first-glance judgment manual.

Exceptions are exact: `file`, `selector`, `property`, `value`, `reason`, `scope`, `reviewAfter`. There are no blanket waivers; an exception that matches nothing fails the check.

### Optional comparison proof (schema 2)

For lookup, record the [real-size choice](lookup-proof.md). If two or more mounted records must be distinguishable by the declared fields, give those rows the same `data-compare-set` value. `inspectComparison` rejects a singleton set or identical rendered key text within it, not matching values elsewhere. Only group records whose keys must differ. Hidden suffixes and hover titles do not count. Still inspect glyphs, opacity, occlusion, wrapped line cost and task meaning.

For one populated comparison page, add this member to `components` only when repeated values change the task. Reference an existing decision and a declared page. Example for comparing flow rates:

```json
{"comparison": {"page":"readings.html","decision":"flow-units","columns":["name","value","unit"],"distinguishBy":["unit"]}}
```

Keep the typography hooks for the sampled name and context. Mark one header `data-compare-head`, each row `data-compare-row`, and each header/body cell `data-column` with its field name. With `design-spec.json` at the root, `verify-typography.mjs` checks field order, nonempty headings and keys, clipping and horizontal anchors across mounted rows on this page. Scroll virtualized lists and repeat `inspectComparison` on each window. Verify actual values and allowed actions separately: an aligned but wrong unit passes geometry. Other pages retain the reading-list checks.

For horizontal comparison rows, mark visible side indicators with `data-compare-marker` on real elements. Use stable `data-row` IDs when rows can move. With no `minClearance`, text touching either outside edge fails. Set `components.comparison.minClearance` only for a project-specific positive minimum in CSS pixels, based on the approved specimen. The measurement uses DOM ranges, ancestor clips, marked rails and the row's keyboard outline. Inspect pseudo-elements, shadows, glyph ink and final crops separately. Save `base = await inspectComparison(page, contract)` and pass it as the third argument after selection and keyboard focus change at the same width and zoom. Rebase after intentional layout changes.

## 5. Inheritance, change and rollback

- **New page or visual overhaul:** render a [typography and brand specimen](typography-specimen.md) with real-length content and the host's actual fonts (Edge CDP `CSS.getPlatformFontsForNode` or equivalent) before changing page markup. State the first-glance object and next action, real weights/sizes, mark/wordmark/title ratios, alignment, color hierarchy and grouped rows; inspect one review state until acceptable, then reuse the components on other pages. Do not use token counts or visible row counts as design acceptance.
- **Representative proof before batch:** for a new product, redesign or unresolved visual language, compare 2–3 genuinely different directions with the same real content (axes: layout, information order, interaction), decide before polishing, then render one normal, dense and error/failure proof. Record the selected direction, rejected alternatives, tradeoff, a concrete counterexample and the condition that would reverse the decision. Do not let implementation pick up rejected directions or remix them per page.
- **Unseen-page inheritance test:** after settling or changing the spec, give another designer/session only the spec and one unseen page/state (no finished screenshot). Check that they preserve object identity, state rules, hierarchy and exceptions and can explain why; if they must copy an old page, the spec is missing decision logic. Record the test result or mark it unrun.
- **New page inheritance:** read the current spec, generated tokens and existing components first. Reuse semantic roles and component contracts; choose layout by task (a horizontal shelf can suit browsing while a vertical list suits item comparison). Do not reselect style per page. Add a decision only when a real task difference exists, and state what it does not apply to. Keep working records visible in the first viewport at supported narrow and wide sizes; a bottom action bar stays in normal flow or reserves its space so it never covers records. Entry cards/topics must carry their corresponding scope/data into the next task, not only change a title. Put design rationale in the spec. Keep simulation warnings visible wherever a demonstration could be mistaken for a real result.
- **Existing page / local fix:** reopen only the changed decision; keep other approved choices. A wording-only or local motion fix does not restart product definition or taste research.
- **Change loop:** edit `design-spec.json` → `emit` → `check` (rejects stale CSS, missing page links, raw color/type/spacing/radius/shadow/motion/z-index/icon/focus values and unused or mismatched exceptions) → run affected builds/tests across every declared page; when a shared token changes, compare at least two pages in their real host → inspect captures and motion evidence. Failure states must keep the failed object, known reason and recovery in view; completion states show the result and any remaining warning detail without empty-selection placeholders or retry prompts, using neutral/success styling rather than alert/action accents.
- **Versioning:** bump `project.version` with the spec and keep the spec, generated tokens and evidence in version control. Reverting restores the spec + regenerated CSS together and reruns the check and affected tests. Experimental decisions carry a review trigger.
- **Lifecycle:** reusable lessons follow `docs/knowledge-lifecycle.md` (see `docs/knowledge-lifecycle.md` in the distribution source; not installed) and `templates/knowledge-change.md`. Brand and task choices stay in the product, never in the shared defaults. New findings record source, trial, promotion/reversal criteria and rollback; duplicate or conflicting rules merge into the existing authoritative home (see `engineering/routing.md`).
