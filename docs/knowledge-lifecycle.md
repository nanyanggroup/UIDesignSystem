# Knowledge growth is not default-rule growth

Universal methods live in this repository; product brand, task rules and local exceptions stay in the product's own record. The lightweight entry routes only the current deliverable/stage/risk. Six capabilities remain independent resources, with `engineering/routing.json` as the single machine-readable routing source and `engineering/routing.md` as its explanation. The entry getting longer does not prove quality; fewer reads do not excuse missing checks.

## Read only what the current decision needs

- `Required`: facts and minimum evidence every task hitting this capability needs; do not rewrite existing project records.
- `Conditional`: open the named reference only when its scenario appears (for example a domain reference for that deliverable, a motion reference for interruption/shared elements, WPF without React animated primitives). `Work` is the capability's own steps, not a condition switch.
- `Provenance`: `docs/`, `case-studies/`, `archive/` used only to investigate a source, revise a rule or review history. Private artifact/thread links may appear only in provenance docs, never as a runtime dependency of installed skills/tools.

Required and conditional references live beside the applicable route/skill. Shared coexistence rules stay in [skill-coexistence](../integrations/skill-coexistence.md) and are written once. Automated checks cover relative links, source paths, routing references and installed dependencies; they cannot judge whether a model understood a condition.

## How a new finding enters, conflicts and leaves

Record every proposal with [knowledge-change](../templates/knowledge-change.md): source/revision/license, reusable action and negative trigger, scope, kind (`spec` correctness / `preference` optional taste / `assumption` trial), evidence grade, trial design, version and rollback.

| Situation | Resolution |
| --- | --- |
| Two rules describe the same decision | Merge into the existing authoritative owner; keep all sources; do not add a second copy to another skill. |
| Same rule but different scope/condition | Split by the named condition (deliverable, platform, task stage, risk or project) and record where each does **not** apply. |
| Direct contradiction between local rule and external skill | One phase owner per task (see integration record); the project's explicit brand/task/contract wins unless a platform/a11y/safety requirement overrides; record the conflict and the decision instead of concatenating instructions. |
| External skill owns a phase (canvas, film, engineering gates) | ProductCraft supplies only its missing product-state/verification/domain rules; no duplicate protocol, no assumed installation, no global edit. |
| Product-specific taste or exception | Keep it in the product's `design-spec.json`/DESIGN record with exact scope/review trigger; never promote it to shared default. |
| Old rule becomes obsolete or unsafe | Move it out of default routes but retain the failure case, replacement and regression. Never delete history or the 35 originals. |
| Cannot validate yet | Keep collected/trial, label assumptions and missing evidence; do not claim effect. |

**Trial** needs at least one benefiting case and one control that should not change, with independent expected results, headless/isolated checks or real-host evidence where appropriate, and human review for aesthetics. Model-session trials require separate approval; before approval prepare non-leaking materials only. Static file reachability, actual read count, characters and measured tokens are different metrics.

## Promotion, versioning and rollback

- Move from trial to default only when evidence supports cross-project reuse and duplicate/conflict resolution is complete; a single successful round may update only its local project/scenario.
- Add a new Skill only when a task triggers independently, recurs, and existing entry/reference cannot carry it. Prefer extending the owning reference; never add a catch-all prompt layer.
- Every release records the version, changed routing/references/tools, tests run and rollback command. Products pin a validated revision; upgrades install to a temporary/verified copy and retain a backup, never overwrite local edits.
- Rollback restores the previous validated entry/skill/reference/spec set and reruns affected checks; invalidated rules move out of active routing while their counterexample and regression remain.
- `spec` changes may require migration (for example design-spec schema 2 adds `kind`, `tradeoff`, `counterexample`, `reversal`); record the migration and revalidate the spec rather than silently accepting incomplete records.

## Current candidate and evidence

ProductCraft `1.1.0-preview.6` adds a conditional lookup proof, not a global layout. The [lookup trial](lookup-trial.md) records its separate evaluation, frozen `1.1.0-preview.5` source and rollback. The earlier [comparison plan](blind/blind-comparison.md) stays sealed. Preview.5 used the `1.1.0-preview.4` working snapshot under `.amp/in/artifacts/productcraft-refactor-20261230/`, not HEAD. See [baseline](refactor-baseline.json), [coverage and limits](design-coverage.md) and [source map](design-kb-synthesis.md). Keep the 35 originals and prior evidence unchanged.
