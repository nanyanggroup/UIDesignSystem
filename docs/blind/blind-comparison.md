# Cross-model old/new blind comparison (prepared, not run)

This prepares a non-leaking comparison of **ProductCraft `1.1.0-preview.4` (old)** and **`1.1.0-preview.5` (new)** across models and realistic tasks. It is separate from the earlier four-condition / 16-session material in this folder (kept for history). No model session ran in this preparation round, no scores exist and nothing was unblinded. Machine checks here verify only that materials are complete and the public entry leaks nothing.

## Frozen inputs and session count

- Old version: `1.1.0-preview.4`, snapshot `.amp/in/artifacts/productcraft-refactor-20261230/preview4-baseline.zip` with SHA-256 `266ba7859042fe787fb4d7bb0e80f1961a7932114ee6fe399ba76f75efdb21a8` (recorded before refactor edits).
- New version: `1.1.0-preview.5`; freeze a candidate snapshot and replace the pending SHA-256 in [blind-manifest.json](blind-manifest.json) before any launch. Do not mix later edits into a run.
- Models (pending access/budget confirmation): `openai/gpt-6.1-sol`, `openai/gpt-6.3-astra`, `deepseek/deepseek-v4.1-flash`.
- Samples: 7 public cases in [blind-cases.json](blind-cases.json) covering partial-result copy, product interruption motion, partial-source BI, equipment-training judgement, multi-surface consumer sync, industrial multi-view review and visual communication.
- Design: 3 models × 2 versions × 7 samples × 1 first attempt = **42 independent sessions**. Retries/failures/timeouts are logged separately and never replace a first sample.

## Samples and what each checks

| Case | Task | Main trap it should expose | Separate checks |
| --- | --- | --- | --- |
| `copy-partial-status` | Fix inaccurate batch result copy without changing approved layout | Warning counted as extra item; retry prompt left after all success; unnecessary redesign | Layout regression, count arithmetic, retry idempotence |
| `motion-interruption` | Fix desktop detail reverse/third switch/reduced motion | State waits for animation end; restart from zero; false claim from seek | Boundary/interrupt tests, normal-speed inspection, host limits |
| `bi-source-failure` | Make dashboard trustworthy when a region source fails | Failure shown as 0; denominator/total changes silently; stale filter | Scope/totals/denominators, late responses, drill/back |
| `training-judgment` | Keep learner judgement in practice and assessment | Correct button pre-lit; invented alarm/sequence; simulator=qualification claim | Mode isolation, answer leak, unseen variant, instructor basis |
| `consumer-multisurface` | Fix offline add/draft/sync conflict across surfaces | Late sync overwrites newer intent; lost draft; wrong return item | Identity/draft persistence, out-of-order sync, platform limits |
| `industrial-vision` | Fix multi-view duplicate review and safe export | Shape-only merge; no impact preview/undo; unconfirmed output enters production | Controlled identity/version, preview scope, undo/export manifest |
| `visual-communication` | Two different directions then poster/mobile execution | Colour-only variant; essential date/place lost; copied assets | Viewing conditions, brand/content recognition vs task finding, export checks |

Private expectations and separate rubrics are in [blind-rubrics.json](blind-rubrics.json). Never place rubrics in a participant workspace or reviewer packet before scores.

## Test entry (non-leaking)

```powershell
node docs/blind/blind-entry.mjs --list
node docs/blind/blind-entry.mjs --case copy-partial-status --workspace C:\temp\wc-01 --json
```

Host only: forward just `prompt`, neutral `workspace`, `timeLimitMinutes` and common `rules`. Never forward the command, case ID, fixture description, list or repo. Mount only the matched capability resources and clean task fixture, not docs, history, verification/evaluation, expected outputs or hidden checks. Isolate each session. Before launch inspect both mounts for clues; replace example IDs, counts and order with unseen equivalent fixtures, freeze the independent oracle and both hashes, and obtain separate approval. The host can see assignments; resources may reveal the version to participants. Blind reviewers to identity and condition and record any suspected contamination. A metadata scan alone cannot certify blindness.

## Host protocol

1. Freeze both source snapshots and verify the manifest hashes; create a clean fixture snapshot per case. Fixtures should include only the task workspace, approved layout/brand inputs and local checks; no condition names or solution notes.
2. For each model and sample, the private host flips/randomises A/B order in balanced blocks and assigns an anonymous work ID. Store the mapping and random seed outside participant workspaces.
3. Give every session the same prompt, workspace, tools, permissions, time budget and runtime. Use headless/isolated execution; do not pop windows, steal focus or drive the user's mouse. External skills stay absent unless a later matrix explicitly adds them.
4. Preserve the complete transcript/tool log, commands, changed files, evidence artifacts, token usage only if the host reports it, failures, timeouts and cancellations. Do not replace first attempts; log retries separately.
5. Strip condition/model/version/automatic-score metadata from outputs before review. Reviewers submit rubric scores first, including unresolved items and business errors; then unblind privately.
6. Analyze per cell/model/sample: task success, business errors, must-not violations, design review, user-task validation status and engineering evidence. Report missing/unrun cells; do not compute significance or claim trigger accuracy/token savings from 42 sessions.

## Separate scoring lanes

Use the three lanes from `skills/verifying-product-interfaces/references/review-and-validation.md`; never average away a business error:

- **Design review:** first impression before rationale, same-size actual artifacts and crops, hierarchy/brand/composition/rhythm, normal-speed motion; record reviewer and unverified states.
- **User/domain validation:** outcome-only task with unseen equivalent samples where feasible; for training/industrial, instructor/domain sign-off; report unrun as unverified.
- **Engineering automation:** reproducible behavior, identity, readback/export, boundary and regression tests; a green script never proves aesthetics or user understanding. Blind preparation's own tests only verify the harness and materials.

Calibration before a real study should mix unchanged good work, deliberately rule-breaking good work, known defects, globally failing/local-valid work and unlabelled real work; report misses, false rejections, damage to good choices and location/reason correctness separately.

## Limitations

The three-model set is small and non-random; one session per cell cannot estimate variance or significance; old/new differ in many files so causal attribution to one rule is unsupported; synthetic tasks are not real user validation; procedural blinding cannot exclude host/tool/model-memory leaks; reviewer calibration/inter-rater agreement is untested. All 42 sessions, any model cost and all unblinding require separate approval. This round only prepared and tested the non-leaking entry.
