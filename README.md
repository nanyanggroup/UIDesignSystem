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
| Explore taste, canvas and alternatives | [exploring-design-directions](skills/exploring-design-directions/SKILL.md) | One direction by default; selected candidate and explicit handoff |
| Build components, tokens and platform UI | [building-interface-systems](skills/building-interface-systems/SKILL.md) | Reused semantic system, accessible states and real-host layout |
| Implement motion, gestures and performance | [crafting-interface-motion](skills/crafting-interface-motion/SKILL.md) | Interruptible transitions and measured expensive paths |
| Remove redundant copy and visual noise | [refining-interface-copy](skills/refining-interface-copy/SKILL.md) | Clear actions, consequences and recovery without repeated scaffolding |
| Verify an actual edit | [verifying-product-interfaces](skills/verifying-product-interfaces/SKILL.md) | Real controls, assertions/readback, inspected captures and rerun |

Each entrypoint is short and loads focused references only when relevant. Project facts and approved design tokens stay authoritative. Consumer personality does not require decorative glass, and workbench density does not excuse unreadable text or inaccessible controls.

Use the [motion-pattern lookup](cheatsheets/motion-patterns.md) for twelve product effects, six stack choices and production restraint rules. Load [spatial continuity](skills/crafting-interface-motion/references/spatial-continuity.md) for shared-element/container navigation, the matching [scenario playbook](skills/shaping-products/references/scenario-playbooks.md) for BI/中台/客服/mobile tasks, and [token adherence](skills/building-interface-systems/references/token-adherence.md) for theme handoffs or style drift. Installation includes these resources automatically; the motion entrypoint names both source and installed lookup paths because the two directory layouts differ.

For the first AutoMatePro task, invoke `shaping-products`, read the actual solution/platform and define the archive slice: exact IDs `07` versus `A07`, two successes (one warning), one failure, one pending, retry without repeating successful writes. Use the [desktop adapter](verification/desktop/README.md) with the real window and isolated output files.

For the first AichaNexus task, inspect its actual framework rather than assuming it is Web or Expo. Define the current task and, if it includes AI generation, draft/queued/streaming/cancel/reconnect ownership. Choose the matching [verification recipe](verification/README.md), connect real locators/fixtures and assert durable readback. The bundled Web fixture is only a tested starting point.

## Repository map

```text
skills/
  shaping-products/                 SKILL.md + state contracts + scenario playbooks
  exploring-design-directions/      SKILL.md + references/canvas-handoff.md
  building-interface-systems/       SKILL.md + platform/token references + contrast CLI
  crafting-interface-motion/        SKILL.md + interruption/performance + spatial continuity
  refining-interface-copy/          SKILL.md
  verifying-product-interfaces/     SKILL.md + references/evidence.md
scripts/                            install.mjs, validate.mjs
tests/                              distribution/installer regression tests
templates/                          AGENTS.md, project-setup.md, acceptance.md
cheatsheets/                        ui.md, performance.md, motion-patterns.md
integrations/                       ecosystem guide, live Dinggao probe
verification/
  web/                              locked Playwright fixture and adapter
  desktop/                          WPF harness, Avalonia recipe, ffmpeg helper
  mobile/                           Maestro flow and Expo/device recipe
docs/                               current audit, comparison, verification results
archive/                            original-file manifest and replaced baselines
design/                             untouched optimized and old local skill trees
case-studies/, prompts/, prototypes/ historical material, excluded from install
```

The original three numbered docs also remain as historical research. [Preservation and history](archive/README.md) explains their status; they are not another policy layer. The [system audit](docs/system-audit.md) records weak spots, and the [source comparison](docs/source-comparison.md) explains adoption/rejection decisions for all five inputs. The [integration guide](integrations/README.md) divides work among our skills, oil-ui, baoyu/Open Artifacts, Emil, Dinggao, extract-taste and Impeccable.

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

`check` verifies strict UTF-8/nonempty text, JSON/JS syntax, current-file whitespace, canonical skill contracts, internal relative links/anchors and all 35 original SHA-256 hashes. Tests include negative controls for invalid encoding, missing links, unsafe installer destinations, collisions and changed project files. Read a screenshot after taking it; no script can automatically certify visual judgment.

This repository is private/unpublished source material, not an npm package release. No upstream mixed-license prompt corpus, paid source, credentials, telemetry or background updater is bundled. Review original/upstream licensing before redistributing material; provenance is documented rather than replaced by a blanket license assertion.
