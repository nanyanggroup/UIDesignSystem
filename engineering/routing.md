# Route by deliverable, platform, stage and risk

Use `node tools/route.mjs` (installed: `node .ai-design/tools/route.mjs`) or this table before opening capabilities. The JSON in `routing.json` is the single machine-readable routing source; this page explains how to read its output and what it deliberately does not do. Routing is deterministic and read-only: it does not call models, open browsers or edit a project.

## Inputs

Add `--flags objectLookup` when people must find, distinguish or act on a particular object among similar records. Combine with `affectsState` for a write or `sharedElement` for a transfer. Read `templates/lookup-proof.md` at the first applicable exploration, proof, implementation or review. Use the arrival clue and near match during exploration; measure the selected direction at proof. For Web keyboard lookup followed by submission, run `verification/evaluation/verify-input.mjs` with the [scenario contract](../verification/web/README.md#keyboard-lookup-followed-by-a-write). No extra discovery for a local repair. Ordinary navigation, a standalone illustration and a spelling correction do not need this flag.

Scope and risk are separate. A medium- or high-risk product, copy or motion change still needs user or domain verification of the affected outcome. If unavailable, record that gap. A low-risk typo does not need a new user study.

`poster` and `illustration` have separate recognition and export checks. Use `engineering-drawing` for controlled sheets (independent sign-off), `industrial-vision` for recognition software, `equipment-training` for chip-equipment simulations. `h5` uses the Web recipe plus embedded-browser checks. Use `native-host` in `--external-skills` for overlapping host capabilities.

`--project` detects a record, not approval. Reuse existing approval without a new interview: check revision, scope and exclusions, then pass `--approved-spec`. Schema 2 also needs an approved product `spec`; trial and preference IDs do not qualify. Schema 1 remains readable pending human migration. Use `--visual-language unresolved` for a genuinely reopened direction. Read the current step first; later requirements apply when reached. `verify` never commissions new directions.

- **deliverable**: what the team actually hands over: `consumer-product`, `enterprise-console`, `bi`, `customer-service`, `industrial-vision`, `equipment-training`, `website`, `visual-communication`, `poster`, `illustration`, `engineering-drawing`, `design-system`, `copy-fix`, `motion`, `film`, `code`, `bug`.
- **platform**: `web`, `h5`, `windows-desktop`, `macos-desktop`, `ios`, `android`, `cross-platform`, `print`, `display`, `service`. Platform limits are read from the target host; a Web layout or CSS pixel is not a default for WPF, iOS or Android.
- **stage**: `brief`, `explore`, `proof`, `spec`, `build`, `verify`, or `change` for local wording/motion changes.
- **risk**: `low`, `medium`, `high`. High includes permissions, money, production writes, safety, regulated content, equipment/training assessment and irreversible actions. A small wording change can still be high risk when it changes consequences.
- **change**: `local-fix`, `bugfix`, `new-page`, `new-feature`, `new-product`, `redesign`, `refactor`.
- optional context: `--project <dir>` reads an existing `design-spec.json` or `DESIGN.md` without editing it; `--known user,task,business-consequence,unknowns` suppresses already answered questions; `--flags` names specific conditions (for example `sharedElement`, `affectsBatch`, `usesReference`); `--external-skills` records when baoyu-design/Open Artifacts/superpowers-zh participates.

Example:

```powershell
node tools/route.mjs --deliverable copy-fix --platform web --stage change --risk low --change local-fix --known task
node tools/route.mjs --deliverable consumer-product --platform cross-platform --stage brief --risk medium --change new-product
node tools/route.mjs --deliverable equipment-training --platform windows-desktop --stage proof --risk high --change new-feature
```

## What the output means

1. **skills and steps**: the ordered capabilities and stages for this task. A small copy or motion fix routes only to its narrow capability and verification; it never includes `shaping-products` full discovery, `exploring-design-directions` or a project re-spec. New products with unresolved visual language route `brief → explore → proof → spec → build → verify`. An existing approved spec is inherited and only the changed decision reopens.
2. **exploration**: whether directions are triggered, the required 2–3 differentiated directions, the axis test (not color-only), and representative proof rules (normal/dense/error, real content, typography/brand specimen before page work). A build request with unresolved visual language keeps the earlier stages instead of skipping them.
3. **inheritance**: whether a project spec was found (`--project`), its schema/version/pages, and the rule that an approved project is not redesigned per page.
4. **domain**: the deliverable's non-negotiable gate and acceptance focus. Each domain reference is conditional on its deliverable, not a universal screen recipe.
5. **references**: read `required` at the indicated `stage` of first use, `conditional` only when its condition occurs, and `provenance` only when investigating sources. The tool checks paths without loading reference bodies. After approval or a change of scope, reroute with current facts.
6. **evidence**: three separate lanes with `status` `required | advisory | not-required`:
   - `designReview`: human inspection of hierarchy, brand fit, composition and rhythm in the real size/host.
   - `userTaskValidation`: real users/domain people complete an unlabelled task with unseen equivalent samples; no answer is leaked in the prompt. Both `required` and `advisory` stay honest when not run.
   - `engineeringAutomation`: repeatable behavior, identity, readback, boundary and regression checks. It never proves aesthetics or user understanding.
7. **questions / askPolicy**: only unanswered choices that change the next investment are listed; already recorded answers and stage approvals are not re-asked. If the input is invalid or ambiguous, the CLI exits with code 2 and names the missing dimension.
8. **film**: a standalone film/timeline routes to the available film workflow; it does not trigger product-motion rules or pretend a film engine exists locally.

## Decision records and knowledge

Every project design decision names its `kind`:

- `spec`: required behavior/contract backed by evidence; falling below it breaks correctness or an agreed constraint.
- `preference`: a taste/brand expression choice; may change without breaking the task and must state when it yields.
- `assumption`: unverified belief; it stays `trial` until tested and names the evidence that would overturn it.

Each decision also records its `tradeoff`, a concrete `counterexample` (what was rejected or would look plausible but fail), and a `reversal` condition. Specifications, preferences and assumptions are not interchangeable; a preference never silently becomes a universal rule. See `templates/design-spec.md` and `templates/knowledge-change.md`.

New findings follow `docs/knowledge-lifecycle.md`: record source/provenance and license, test in a benefiting scenario and an unchanged control, promote only with cross-project evidence, keep version/rollback, and retire stale rules while retaining the failure example and regression. Duplicate rules merge into the existing authoritative owner. Conflicting external skills are resolved by phase owner and recorded scope in `integrations/skill-coexistence.md`, not by concatenating prompts or overwriting global settings. AutoMatePro is a business to redesign, never a design benchmark or style source.
