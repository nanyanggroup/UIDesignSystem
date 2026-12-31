---
name: verifying-product-interfaces
description: "Verifies UI changes through real controls, independent outcomes, durable readback and personally inspected evidence. Use after editing web, desktop or mobile interfaces, specs, motion or copy; keeps design review, user task validation and automation separate."
---

# Prove the reachable task in the final host

## Required

Follow the route classification and define three evidence lanes before editing: **design review** (human inspection of hierarchy/brand/composition/rhythm), **user task validation** (real users/domain people complete an unlabelled task with unseen equivalent samples) and **engineering automation** (repeatable behavior/state/readback/regression). Before editing write independent expected outcomes: must-include, must-exclude and unresolved business facts; prompts state outcomes, never the intended UI path or condition labels. Include acceptance for new-page inheritance, shared-spec propagation, an unseen page/state from the spec and the platform boundaries that apply. Reuse prior evidence only for unchanged scope; record revision, fixture, host, first attempts separately from retries and source/demo checks separate from packaged product.

## Conditional

For lookup use `templates/lookup-proof.md`. Check suffixes, locations and keyboard access at minimum width. For keyboard writes run `node verification/evaluation/verify-input.mjs scenario.json` (installed: prefix `.ai-design/`) or its host tool. Hold Enter through lookup: zero writes until release and separate consent, then one correct ID. Test double-click and repeated confirmation separately. Escape each layer. Check next Tab. After correction, commit, undo and switch use `page.evaluate(checkTransition, {focus, expired})` from `verification/evaluation/checks.mjs` with a focus selector and stale `{selector,text}` pairs. DOM is not speech.

For component, overlay or image-revision reviews use `skills/building-interface-systems/references/visual-craft.md` and [evidence](references/evidence.md). Inspect the local component and the full decision frame **before** applying. For stills alone report visual findings and drift; skip runtime steps and leave behavior unverified.

If baoyu-design/Open Artifacts or superpowers-zh participates, read `integrations/skill-coexistence.md`; reuse development test results with their scope, add missing real-host/state/visual/user checks rather than repeating ceremonies or treating preview as product acceptance.

Read [evidence rules](references/evidence.md) for per-case recording and [review and validation](references/review-and-validation.md) for visual, user or high-risk claims. For JSON/CSS projects run `node tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir>` (installed `.ai-design/tools/design-spec.mjs`) when decisions/pages change. For Web typography changes use `verification/evaluation/verify-typography.mjs` with compatible hooks from `verification/evaluation/README.md` and inspect original-scale crops. For native UI check actual glyph fallback and weight in the host, not Edge CDP. Use only the relevant recipe from `verification/web/README.md`, `verification/desktop/README.md` or `verification/mobile/README.md`.

## Work

Test first-glance recognition without narration. Give reviewers task constraints and procedures before judging business consequences. Separately ask a representative user to achieve the outcome on an unseen equivalent case without naming the control, count or expected result. Record first wrong turn, help, recovery and independent final readback. A missing lane stays unverified. A screenshot of two blue outlines proves competing emphasis, not autofocus: inspect the active element and keyboard path before diagnosing it.

1. Reproduce the failing/primary scenario on unchanged code where practical; record revision, fixture, runtime, viewport/DPI and result. Use isolated/headless data and output directories. By default run only headless or isolated checks; do not pop desktop windows, steal focus or drive the user's mouse unless explicitly authorized.
2. Run the same scenario through real controls. For object choices inspect the initial candidate and exclusions before confirming, then cancel and verify the return point. Replay the reported key sequence in the list and editor. Assert affected data, dependent feedback and readback after reload/restart. Cover affected failure/retry, identity (`07` vs `A07`), rapid interruption, superseded results, IME, reduced motion and offline/reconnect where relevant. Preview/dry-run does not prove a write.
3. Capture default and each changed non-default state in the actual host at target widths, 200% text, real content incl. long names/IDs/amounts; open and inspect every capture used for a visual claim at original scale. Check working records visible in first viewport, bottom bars not covering records, failure name/reason/recovery visible, completion showing result/warnings without retry prompts/empty placeholders or alert-colored borders. Inspect motion at normal speed and key frames; never insert product-side artificial delays to make a recording readable.
4. Run design review separately from automation: same-size full artifacts/crops, reviewers state observations before intent, compare approved revision vs implementation, record who/which captures and what remains subjective. When user task validation is required, use an outcome-only prompt, mixed unseen equivalent samples and domain/user roles; if it was not run, write **unverified**, not passed.
5. After fixing a finding, rerun its full path and nearby regression controls. Separate automated assertions, visual inspection, user/domain validation and blocked checks (missing tools/devices/permissions). A green test, clean token report or fixture pass never proves aesthetics, brand fit or real-user understanding. Report delivery state and unverified boundaries; do not open another thread or claim independent review unless a separate reviewer actually ran.

## Provenance

Read distribution `docs/` or `archive/` only for source investigation or rule changes. Static links/sample passes do not prove model reads, triggers or user understanding; model/blind evaluation needs separate approval and prepared non-leaking materials. Stop reading when the changed contract, three evidence lanes and acceptance have evidence.
