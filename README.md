# AI Design & Engineering System

An installable, task-scoped skill system for teams designing and coding consumer products, commercial desktop apps and dense B-end workbenches with AI. It connects product decisions and visual exploration to component engineering, motion, copy and tested outcomes across Web, Windows Desktop and Mobile.

**Start with the installer and one real acceptance slice.** Do not paste the research library into an agent's context or install both historical skills.

## Install into an existing project

Requires Node.js 22+; the installer has no npm dependencies. Run from this directory in Windows PowerShell. These examples assume the project directories already exist and do not modify their application code:

```powershell
node scripts/install.mjs --target D:\Projects\AutoMatePro --dry-run
node scripts/install.mjs --target D:\Projects\AutoMatePro
node scripts/install.mjs --target D:\Projects\AichaNexus --dry-run
node scripts/install.mjs --target D:\Projects\AichaNexus
```

Copy is the portable team default: it writes six directories into `.agents/skills/` and supporting recipes into `.ai-design/`. It excludes node_modules, test evidence and build outputs. Review and commit those copies in the consuming repository when ready. It refuses differing destinations before writing; it never silently overwrites project edits. Repeating an unchanged installation is safe.

- For Claude Code, add `--host claude` to use `.claude/skills/`.
- For a **new project with no AGENTS.md**, add `--agents` to install the short policy. For an existing project, merge [templates/AGENTS.md](templates/AGENTS.md) manually and retain its rules and commands. Claude projects may need a CLAUDE.md pointer to AGENTS.md.
- For local system authors, add `--mode link` to create Windows directory junctions. Changes follow this checkout immediately. Junctions are not portable Git content; teams should use copy mode.
- `--help` prints the CLI contract. Updates/uninstall and activation are covered in [project setup](templates/project-setup.md).

Installation does not configure MCP, install platform test dependencies or prove that your host discovered skills. Reload the agent and confirm it lists all six skills. No real AutoMatePro/AichaNexus installation was performed during this upgrade.

## Choose the skill for the current decision

| Task | Skill | Output / gate |
| --- | --- | --- |
| Define user task, flow, identity, async/batch behavior | [shaping-products](skills/shaping-products/SKILL.md) | Small product/state contract and independent acceptance cases |
| Find from-zero inspiration, extract taste and compare directions | [exploring-design-directions](skills/exploring-design-directions/SKILL.md) | Reference → Measured Rules → Novel Application; one direction by default |
| Build components, tokens and platform UI | [building-interface-systems](skills/building-interface-systems/SKILL.md) | Reused semantic system, accessible states and real-host layout |
| Implement motion, gestures and performance | [crafting-interface-motion](skills/crafting-interface-motion/SKILL.md) | Interruptible transitions and measured expensive paths |
| Remove redundant copy and visual noise | [refining-interface-copy](skills/refining-interface-copy/SKILL.md) | Clear actions, consequences and recovery without repeated scaffolding |
| Verify an actual edit | [verifying-product-interfaces](skills/verifying-product-interfaces/SKILL.md) | Real controls, assertions/readback, inspected captures and rerun |

Each entrypoint is short and loads focused references only when relevant. Project facts and approved design tokens stay authoritative. Consumer personality does not require decorative glass, and workbench density does not excuse unreadable text or inaccessible controls.

## Six pillars have an actionable home

| Pillar | Operational resource | Acceptance boundary |
| --- | --- | --- |
| 设计 / Design | [Consumer, BI, 中台, 客服 and H5/App playbooks](skills/shaping-products/references/scenario-playbooks.md) | Task, context, commercial consequence and cross-area behavior before decoration |
| 灵感 / Inspiration | [Curated shipped references and taste extraction](skills/exploring-design-directions/references/taste-extraction.md), [study template](templates/reference-study.md) | Measured facts versus inferred rules; apply to an original component absent from the source |
| UI | [Visual craft](skills/building-interface-systems/references/visual-craft.md), [token adherence](skills/building-interface-systems/references/token-adherence.md) | Geometry, elevation, Chinese/Latin type and accessible states in the real container |
| UX | [State and chain-reaction contracts](skills/shaping-products/references/state-contracts.md), [Chinese microcopy](skills/refining-interface-copy/references/chinese-microcopy.md) | Five distinct empty/boundary states, exact batch counts, safe retry, no prototype-copy leakage |
| 动效 / Motion | [Stack selector](cheatsheets/motion-patterns.md), [spatial continuity](skills/crafting-interface-motion/references/spatial-continuity.md), [Animate UI](integrations/animate-ui.md) | One property owner, interruption, live reduced motion and measured host costs |
| 验收 / Verification | [Real-host recipes](verification/README.md), [acceptance slice](templates/acceptance.md) | Independent business inclusion/exclusion; assertions, personal inspection and unrun boundaries recorded separately |

The 2026-12-26 hardening incorporates a read-only comparison with AichaFolio's active skills and engineering docs. Its reusable lessons cover client-area/DPI limits, user-controlled queue following, uncertain-write reconciliation, output-content checks and packaged-build identity. No AichaFolio file was edited and no domain-specific operation was imported. Animate UI is optional: its v2 packages differ from old registry tutorials, and its **MIT plus Commons Clause** license is not plain MIT.

Use the [motion-pattern lookup](cheatsheets/motion-patterns.md) for twelve product effects, six stack choices and production restraint rules. Load [spatial continuity](skills/crafting-interface-motion/references/spatial-continuity.md) for shared-element/container navigation, the matching [scenario playbook](skills/shaping-products/references/scenario-playbooks.md) for BI/中台/客服/mobile tasks, and [token adherence](skills/building-interface-systems/references/token-adherence.md) for theme handoffs or style drift. Installation includes these resources automatically; the motion entrypoint names both source and installed lookup paths because the two directory layouts differ.

For the first AutoMatePro task, invoke `shaping-products`, read the actual solution/platform and define the archive slice: exact IDs `07` versus `A07`, two successes (one warning), one failure, one pending, retry without repeating successful writes. Use the [desktop adapter](verification/desktop/README.md) with the real window and isolated output files.

For the first AichaNexus task, inspect its actual framework rather than assuming it is Web or Expo. Define the current task and, if it includes AI generation, draft/queued/streaming/cancel/reconnect ownership. Choose the matching [verification recipe](verification/README.md), connect real locators/fixtures and assert durable readback. The bundled Web fixture is only a tested starting point.

## Repository map

```text
skills/
  shaping-products/                 SKILL.md + state contracts + scenario playbooks
  exploring-design-directions/      SKILL.md + taste extraction + canvas handoff
  building-interface-systems/       SKILL.md + visual/platform/token craft + contrast CLI
  crafting-interface-motion/        SKILL.md + interruption/performance + spatial continuity
  refining-interface-copy/          SKILL.md + Chinese C-end/B-end microcopy
  verifying-product-interfaces/     SKILL.md + references/evidence.md
scripts/                            install.mjs, validate.mjs
tests/                              distribution/installer regression tests
templates/                          AGENTS.md, project-setup.md, acceptance.md, reference-study.md
cheatsheets/                        ui.md, performance.md, motion-patterns.md
integrations/                       ecosystem + Animate UI guides, live Dinggao probe
verification/
  web/                              locked Playwright fixture and adapter
  desktop/                          WPF harness, Avalonia recipe, ffmpeg helper
  mobile/                           Maestro flow and Expo/device recipe
docs/                               current audit, comparison, verification results
archive/                            original-file manifest and replaced baselines
design/                             untouched optimized and old local skill trees
case-studies/, prompts/, prototypes/ historical material, excluded from install
```

The original three numbered docs also remain as historical research. [Preservation and history](archive/README.md) explains their status; they are not another policy layer. The [system audit](docs/system-audit.md) records weak spots, and the [source comparison](docs/source-comparison.md) explains the foundational inputs, motion ecosystem, AichaFolio delta and Animate UI decisions. The [integration guide](integrations/README.md) divides optional tools by responsibility instead of installing competing policies.

## Run checks before distribution

```powershell
npm.cmd run check
npm.cmd test
npm.cmd --prefix verification/web ci
npm.cmd --prefix verification/web test
dotnet run --project verification/desktop/wpf/Harness.csproj -- .amp/in/artifacts/wpf-run-01
node integrations/probe-dinggao.mjs
```

Choose a new WPF evidence directory on every run. Web defaults to installed Microsoft Edge; its package has a lockfile. WPF requires Windows, .NET 8 WindowsDesktop and an interactive session. ffmpeg and Maestro are optional platform tools, not hidden installer side effects. [Verification results](docs/verification-results.md) distinguish executed fixture checks from unrun Avalonia, native-mobile and consuming-product tests.

`check` verifies strict UTF-8/nonempty text, JSON/JS syntax, current-file whitespace, six complete skill/resource trees, bounded entrypoint frontmatter/triggers, internal relative links/anchors and all 35 original SHA-256 hashes plus the unchanged manifest. The canonical frontmatter intentionally permits only name and quoted description; it does not claim to parse arbitrary YAML or evaluate trigger relevance. Tests byte-compare both Agents and Claude copy installations in fresh temporary Git projects and reject missing recipes, malformed skills, changed originals, unsafe destinations and collisions. Read a screenshot after taking it; no script can automatically certify visual judgment.

This repository is private/unpublished source material, not an npm package release. No upstream mixed-license prompt corpus, paid source, credentials, telemetry or background updater is bundled. Review original/upstream licensing before redistributing material; provenance is documented rather than replaced by a blanket license assertion.
