# Engineering from a bounded decision to fresh evidence

Use the existing project commands, plan format and test framework. ProductCraft supplies this workflow when no external engineering system owns the phase. Record the phase owner once; an active external workflow may add gates but does not authorize installation, delegation, commits or releases.

## Size the decision, not the paperwork

- A specified local correction: inspect its caller and existing tests, restate only a surprising constraint, then implement and verify. A typo needs no plan document or test invention.
- A change across components or with async/data effects: write a short task list with file boundaries, observable result, independent expected value and verification command per task. Reuse an approved plan and update only the changed scope.
- A new architecture, public contract, destructive migration or competing costly direction: present the actual tradeoffs and obtain approval for the unresolved choice. Keep design, implementation scope and release approval separate. User-authorized direct execution covers only that scope.

Ask about missing facts only when code and existing decisions cannot answer them and different answers change the result. Do not re-ask why, platform, brand or variant count when the approved record already answers them. For visual exploration use the exploration capability, not a second engineering interview.

## Test-first changes and execution

For a bug or new behavior, first add or extend one public-contract regression. Run it on the unchanged implementation and confirm it fails for the intended missing behavior, not a broken fixture/import. Record that failure. Implement the smallest change, run the same check green, then refactor if useful and rerun. Derive expectations independently; asymmetric IDs, mixed outcomes and both sides of a boundary expose mistakes.

For a behavior-preserving refactor, first run existing coverage, keep behavior unchanged, then run it again. For untestable boundaries record why and use the strongest executable check; do not label source inspection TDD. Keep permanent tests for caller-visible contracts, remove scratch probes. Tests should not assert private call order or merely duplicate the implementation.

Complete one task with its targeted check before dependent tasks. Use the project's ledger or [execution record](../templates/execution-record.md); record actual command, exit code, revision, first failure, changed files and remaining gap. A zero exit from a vacuous command is not task acceptance. Unknown write outcomes require readback/reconciliation before retry; retry failed/unstarted items only, preserving operation identities and successful writes.

## Debug before fixing

Reproduce the reported case and inspect the exact executable, fixture, logs and recent changes. Trace inputs and outputs across the failing boundary; compare a working case. If it cannot be reproduced, gather evidence and label hypotheses rather than claiming a cause. Test one specific hypothesis with a distinguishing input and one changed variable. Reject it when evidence disagrees; do not stack speculative fixes. After repeated failed hypotheses, reconsider the model/ownership boundary before changing more code. Preserve first-attempt failures and do not expose secrets in diagnostics.

## Review and completion

Review the complete diff against the approved scope, error/cancel paths, data boundaries, dependency and accessibility impact. Run the regression, affected neighboring tests and build/type checks proportionate to the change. A separate reviewer is useful only when available and authorized; self-review remains self-review. No task requires launching another agent.

For product changes also use the verification capability and [acceptance record](../templates/acceptance.md): real controls, exact identities, durable readback and non-default states. UI appearance requires rendered captures personally inspected; motion needs interruption checks and normal-speed inspection before claiming feel. A film, static link, mocked backend or example fixture cannot establish production correctness.

For product UI work, new pages inherit the project design spec and generated tokens; run `node tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir>` (installed: `.ai-design/tools/design-spec.mjs`) and verify shared-token propagation when the spec changes. See [design spec](../templates/design-spec.md).

Report what changed, which executed results support it, blocked checks, who maintains each delivered artifact and whether work is local/committed/installed/released. Passing tests never authorize a production write, push to the default branch or release. Keep rollback to the preceding validated revision and its data boundary explicit.
