# Connect ProductCraft to one project

The shortest path is install → reload → invoke `using-productcraft` with the real task. Default installation adds one discoverable entry and `.ai-design` resources, not application code, dependencies, MCP, servers or global settings. Record the actual build/launch/test/reset commands from the project; the installer cannot invent them.

Keep approved requirements, theme sources, selected design and answered questions in existing project records (PRODUCT.md/DESIGN.md only if the project uses them). Use the [handoff](design-handoff.md), [execution record](execution-record.md) and [acceptance slice](acceptance.md) when no equivalent exists. Native components and the project's previews come first. Name the maintainer of each source, inventory, prototype and final product; declare simulations and read-only copies.

## Design spec and page inheritance

Settle a versionable project spec for new products/pages with [design-spec.md](design-spec.md): brief and unverified assumptions, evidence and tradeoffs, layered decisions (`universal` / `platform` / `product` / `experimental` with applies/does-not-apply), semantic tokens, button states, exceptions and change/rollback rules. Store the machine-readable spec beside the project's existing design source (`design-spec.json`, `design-spec.example` at `verification/design-system/design-spec.json` in the distribution) and generate one shared `tokens.css` with `node .ai-design/tools/design-spec.mjs emit --spec <spec> --css <tokens.css>` (source: `node tools/design-spec.mjs`).

Every new page reads and inherits the current spec/tokens/components; it does not reselect style, and only a real task difference adds a decision. Register declared pages in the spec, load the generated stylesheet, run `node .ai-design/tools/design-spec.mjs check --spec <spec> --root <project-dir>`, and use only exact scoped exceptions (file + selector + property + value + reason + scope + reviewAfter). A shared token change requires regeneration, a passing check and rendered/test propagation on at least two pages. Before new or redesigned UI, render the pre-design specimen using `templates/typography-specimen.md` and the host's actual fonts; on web run `node .ai-design/verification/evaluation/verify-typography.mjs --root <dir> --page <page.html> --out <new-dir>` and inspect original-scale crops. Token counts and visible row counts are not design acceptance. The runnable example and its evidence boundaries are documented in `verification/design-system/README.md`; adapt it as a teaching fixture, not as your product's acceptance. For human-viewable motion evidence, `node .ai-design/verification/design-system/record-demo.mjs --out <new-dir>` records a normal-speed browser walkthrough with script-only reading pauses; do not add waits to the product itself.

## Activation and old names

Default resources include `.ai-design/skills/<name>/SKILL.md` for all six previous names. Ask the agent to read that path for an explicit old-name request. They are not additional auto-discovered skills. `--profile legacy` is an opt-in alternative for hosts needing six discovered skills; it never installs the router simultaneously. It does not restore an old baoyu protocol or alias arbitrary external names.

Use `--host claude` for `.claude/skills`; add a project-local CLAUDE.md pointer manually only when needed. Merge the short [AGENTS template](AGENTS.md) into existing policy; `--agents` only works for an absent or byte-identical file. Reload and confirm discovery, then record actual body reads separately from static presence. This distribution does not modify or disable globally active skills.

## Copied installation upgrades refuse local conflicts

The installer records owned directory hashes in `.ai-design/install-manifest.json`. A new version can be previewed with `--upgrade --dry-run`, then applied with `--upgrade`. It updates or removes only verified owned paths, refuses modified/missing copies and retains changed old trees plus the old manifest under `.productcraft-backups/install-*`. Unrelated external skill directories are untouched. Directory-level protection is deliberately conservative: even an extra local file in an owned tree needs manual reconciliation. Build/dependency caches are excluded from source distribution and may need reinstalling after an upgrade; backups retain the old tree.

A pre-ProductCraft installation has no manifest. Retain or extract its exact old distribution into a separate directory, then run the new installer with `--target <project> --upgrade-from <old-distribution> --dry-run`, inspect, and repeat without `--dry-run`. This compares all six legacy skill trees and old shared resource trees against that source before replacing anything. A missing/mismatched old tree blocks the entire operation. Do not substitute today's source for the old source or delete local edits to force an update.

Link/junction installations are live views of source; automatic upgrade is refused. Compare and switch them manually after retaining local work. Never combine default and legacy profiles by hand.

## Rollback and removal stay scoped

Before upgrade, retain a full project backup or version-control snapshot, including the install manifest and product edits. The retained installer backup contains only changed/removed owned trees, not the full product. To roll back, compare the current manifest with the saved one: restore the changed old trees and old manifest, remove newly added ProductCraft-owned paths only after checking for edits, and leave unchanged paths and all unrelated skills/data alone. A manifestless migration needs the retained old distribution as the ownership list. Re-run the product slice after rollback. A crashed process or disk failure may require this manual recovery; the installer is not a cross-process transactional package manager.

To uninstall, review the manifest's exact paths for local changes, remove only those owned paths, and merge out project policy manually. Do not delete all `.agents`, `.claude` or `.ai-design`. There is no background updater or telemetry. New knowledge follows source `docs/knowledge-lifecycle.md` and [knowledge-change.md](knowledge-change.md), not automatic policy from new examples.

## Optional external tools keep one phase owner

If OA or superpowers actually participates, use [coexistence](../integrations/skill-coexistence.md). Reuse the existing selected revision and stage approvals. ProductCraft provides engineering itself when external skills are absent. An OA editable artifact does not replace the native application, a source inventory does not prove a real component renders, and a tested example does not establish business-project acceptance.
