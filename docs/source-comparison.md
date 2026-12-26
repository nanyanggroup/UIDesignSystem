# Source contributions stay separate from product authority

## Current hardening: AichaFolio and Animate UI

Read-only snapshot: **2026-12-26**. The original five-input research and later motion survey below retain their original dates. This pass adds current local engineering evidence and Animate UI without rewriting preserved originals or importing upstream code.

### AichaFolio contributes acceptance methods, not another design tree

Compared `D:\Projects\AichaFolio` read-only, including AGENTS.md/CLAUDE.md/MEMORY.md, its active `.agents/skills/` and updated design, cross-machine acceptance, audit handoff, release/testing, maintenance and recovery docs. Active skills were `designing-product-interfaces`, `diagnosing-kingdee` and `releasing-aicha-folio`; no active root `skills/` or `.claude/skills/` was found. Historical copies in ignored scratch trees were not treated as current guidance. The source worktree contains pre-existing uncommitted changes; the comparison includes current working docs as well as committed documentation.

The design skill has **12 files: 10 byte-identical** to this system's preserved optimized tree. Only `SKILL.md` and `reference/verification.md` differ. The entrypoint adds project-specific document routing/read-only boundaries; verification adds work-area/client-size/DPI checks and long-result/hit/scroll acceptance. None warrants overwriting the 35 preserved originals.

Reusable changes were independently summarized into canonical references:

- Record monitor work area, outer versus client bounds, actual OS/design minimums, fractional-DPI transitions, longest error rows, button-center hit tests and final-item reachability. Check language/window rebuild retains context.
- Pause queue following when the user scrolls/selects/types/filters; resume explicitly. Keep query identity, display sort, execution order and output order separate.
- State override precedence for batch settings, separate this-batch choices from saved defaults, and hold only the ambiguous row while the rest continue.
- Treat unknown writes as reconciliation work, not automatic retry. Inspect preview boundaries because some previews mutate shared state. Preserve operation identity through cancellation and late callbacks.
- Establish must-include, must-exclude and unresolved business rules independently. Historical PDFs, tests and code may agree and still be wrong. Check source identity/range → expected position → actual output content, including exclusions and final pages/rows.
- Record executable path/hash, launch method, service/dependency versions and packaged startup. Keep first-attempt failures and retry timings separate; a displayed version or a later success cannot erase the original result.
- Bound shared caches by context/identity/version and lifetime, recheck permissions and compare each output alone versus a mixed batch. Shared reads cannot leak one output's ordering or exclusions into another.
- Keep source builds, packaged installs, external services and physical printing as separate claims. Preserve an old installation for upgrade/rollback tests; build/upload/release approvals remain distinct.

No project identifiers, production access, account rules, private infrastructure or Kingdee/release automation were copied. AichaFolio was not built, tested or modified in this audit. The current system's six skills own the reusable process; the consuming project's domain docs remain authoritative.

### Animate UI v2 packages primitives and retains selective registry distribution

Inspected the live homepage, `llms.txt`, installation, MCP, accessibility and React docs, plus [source revision 43ac1f4](https://github.com/imskyleen/animate-ui/commit/43ac1f4d356eb0c2fd162a45d0b4e735a948a5fb). Source/npm metadata matched React package **2.5.2** and CLI **2.4.0**. Representative package exports, migration transforms, provider/media handling, control wrappers, icons/effects and reduced-motion tests were read; no upstream suite or migration was executed.

The current architecture separates animated headless Radix/Base UI/React Aria primitives from styled application components, icon files and own effects. React 19 and Motion 14/15 peers apply; Headless UI is v1, not the inspected v2 adapter set. Preserve existing Tailwind/shadcn styling and headless semantic ownership rather than importing another mandatory visual theme. The CLI's import/class migration reads `components.json` and tsconfig aliases, distinguishes Tailwind 3/4 centering, and should begin with one reviewed dry-run.

HTTP registry retrieval returned **200** for `icons-lucide-bell.json` and `buttons-liquid.json`, but **404** for legacy `radix-dialog.json`. MCP docs configure **shadcn MCP**, not a bespoke Animate UI HTTP endpoint. The [integration guide](../integrations/animate-ui.md) owns exact commands, namespace, compatibility and installation cautions; no MCP handshake/client setup was claimed.

The provider defaults to the user preference, responds to media changes and preserves enclosing forced reduction. That mechanism plus upstream accessibility claims does not certify our composed component. Host tests still need focus/closed-content, rapid interruption, touch/keyboard and live reduced-motion cases. Motion remains the general engine; Animate UI is an optional React animated-control layer; affectUI covers selected AI-run presentation. Native WPF/Avalonia/iOS/Android keep native controls and real-host verification; Electron's Web components still need packaged Electron tests.

The actual license is **MIT plus Commons Clause**, restricting sale/redistribution of original components themselves, alone or bundled, while allowing application use under its terms. No separate authenticated Animate UI Pro source tier was found in inspected current docs; future catalog/tier changes remain possible. Do not conflate it with Motion+ or affectUI Pro. No upstream code was vendored.

## Foundational comparison

Research snapshot: **2026-12-16**. Local files and live HTTP/JSON-RPC were inspected on Windows. External Git sources were cloned into ignored research storage and read there; no upstream prompt collection or paid component source is vendored. Revisions below identify the inspected source, not a recommendation to track mutable `main` in a team installation.

| Input | Inspected revision / evidence | Strongest contribution | Main constraint |
| --- | --- | --- | --- |
| User's old and optimized local skills | [35-file preservation manifest](../archive/originals.sha256.json) | Product/domain contracts and real-host verification | Same skill name; duplicated labs; broad entrypoint combines many roles |
| [oil-ui](https://github.com/oil-oil/oil-ui) | `e6df388c45ef294c1ef4cf01ef1ea2063cffab15`, v0.36.1 | Portable direction comparison and browser evidence machinery | Explorer sandbox is visual; optional external services and commercial workflow are separate |
| [JimLiu/baoyu-design](https://github.com/JimLiu/baoyu-design) and [historical mirror](https://github.com/Crazy-MT/baoyu-design) | Jim `5b14416ff3b8fdeff00bc0a595283d65d5cf15ff`; mirror `42acf79ce02de4dce105cf8be7f7c57dddbe3dea` | Canvas/prototype separation and portable design-system dependency handoff | Official project now migrates to Open Artifacts; mixed licensing |
| [aiforui skills](https://aiforui.dev/skills) / [Emil's repository](https://github.com/emilkowalski/skills) | Site HTTP 200; Git `8660acef2380863cd8a6f40febd208e4f396d0d2` | UI craft, interruption, physical gestures and measured performance | Opinionated Web/Apple preferences and version-dependent APIs |
| [Dinggao MCP](https://dinggao.design/mcp) | Docs/endpoint/initialize/list HTTP 200; server dinggao 1.0.0 | On-demand free specs/kits and visual source retrieval | Visual demos need accessibility and performance review; Pro source gated |

## 1. The optimized local skill improves evidence, not merely prose

Both local trees were inventoried and compared file-by-file. The older tree has 11 files, the optimized tree 12. Their composition, effects, motion, states, source references, HTML lab, HTML motion experiments and contrast CLI are byte-identical. SKILL.md, finish and interaction changed; the optimized version adds verification.md. The manifest preserves both copies, not only the changed files.

The important improvement is a sequence: find a reachable entry path → define an independent expected result → operate real controls → assert business state and dependent feedback → personally inspect evidence → fix/rerun → verify in the final host. The older finishing advice was easier to satisfy with visual polish and an attractive capture. The optimized version makes correct task completion the acceptance boundary.

### Wisdom retained in canonical references

- `07` must not accidentally select `A07`; stable business IDs beat row indices and display labels.
- Selection, keyboard focus and the viewed object are distinct states. Filtering, refresh and reordering must preserve or deliberately clear each.
- No data, no match, no selection, missing setup and all options off need different explanations and recovery actions.
- Four batch items with two successes (one warning), one failure and one unexecuted item mean three processed, not four or five. A warning annotates a result; it is not another item.
- Retry only affected work; do not repeat successful archive/export/payment writes. Check real output files and manifests, not a green status label.
- Cancellation and late callbacks need an operation owner. A closed stream does not prove the server stopped.
- Chinese/Latin typography, compared amounts, shared table columns, long identifiers and realistic dense workbenches need actual-layout checks.
- WPF/Avalonia UI dispatcher, routed events, templates, IME Enter, focus scopes, native dialogs and DPI cannot be established by a browser prototype.
- Glass/acrylic needs readable opaque fallback; moving surfaces resume from current presentation position and velocity where the interaction requires it.

The HTML labs contain executable experiments, including pointer-following material/refraction and motion controls. They are useful for investigation but are not real product components or a substitute for OS input and final-host measurements. The contrast CLI calculates opaque sRGB contrast; it cannot certify text rendered over translucent material or judge every WCAG requirement.

### Conflicts resolved

The duplicated skill name is removed from the install path without renaming or rewriting either original. Broad stylistic advice is split across task, components, motion and copy. Prompts/examples remain historical rather than becoming another mandatory rules layer. The canonical system does not demand glass, decorative gradients or a fixed quantity of animation in every interface.

## 2. oil-ui makes exploration inspectable

Read surfaces included README.zh-CN.md, root and child skills, workflow and design/viewport/motion references, UX/task-review material, explorer tooling, browser launcher/screenshot contracts, inline-JS checking, docs comparisons and representative tests. Its architecture is a small routing entrypoint plus focused references and runnable tooling, not one universal giant prompt.

The default is **one direction**, with multiple alternatives when requested, rather than spending a team's time on three obligatory mockups. Direction artifacts retain fixed comparison conditions and meaningful differences. The offline explorer has a sandbox boundary that intentionally prevents executing candidate interactions. That is good comparison hygiene, and also means a selected direction must move into an interactive prototype before it can validate a user task.

Its screenshot machinery uses installed Chrome/Edge with CDP and an isolated browser profile, plus helpers for screenshot/readability/overflow reports and review packages. Python tooling builds the explorer and checks inline-JS grammar. Candidate manifests, native viewport captures, baseline/reference records and reports make visual comparison traceable. Browser/profile/process lifecycle is part of the engineering, not just an instruction to "look carefully."

Adopted here: concise task routing, progressive reference loading, one-direction default, consistent candidate records, installed-browser testing and separate visual/functional evidence. The own Playwright fixture uses Edge instead of copying the CDP implementation. No oil-ui scripts are vendored, and its whole script/test suite was not executed in this audit. Its comparison/benchmark docs are first-party claims, not independent proof that it outperforms another system. Optional API, update and Pro workflows do not become this system's prerequisites. MIT tooling does not require adopting one mandatory palette or every motion recommendation.

## 3. baoyu separates the canvas, prototype and reusable system

The installed local skill and historical mirror provide the old Claude Design workflow. The current JimLiu repository explicitly redirects the project to Open Artifacts. Calling the old mirror "the latest official baoyu-design" would be inaccurate.

Read surfaces included SKILL.md, operative system prompt, high-fidelity and interactive-prototype guidance, design-system authoring/consumption references, and compiler/checker/import/preview script contracts. The entrypoint routes by deliverable and harness. HTML artboards compare composition spatially; a full-size interactive prototype exercises a task. Neither makes an HTML runtime a production replacement for WPF, Avalonia or native mobile.

Its reusable system is more than a screenshot or token essay:

- Semantic CSS tokens and components carry API/type intent through `.d.ts`, `.prompt.md` and `@dsCard` metadata.
- A **read-only checker** distinguishes inspection from transformation. A compiler emits `_ds_bundle.js`, `_ds_manifest.json` and `_adherence.oxlintrc.json`.
- Import copies the dependency closure of CSS, fonts and assets into `_ds/<slug>`, avoiding a handoff that works only on its author's machine.
- `_d_meta.json` binds a project to the chosen system and records assets. The project resumes from that binding instead of reselecting its style every time.
- Preview/build scripts make a reviewable artifact, separate from whether the actual application follows the system.

Adopted here: deliberate canvas/prototype boundary, explicit chosen-candidate handoff, semantic tokens/component ownership, asset provenance and self-contained installed skill resources. Not adopted: the whole canvas runtime/compiler, mandatory question rounds for already specified work, CDN prototype dependencies in production, or copying upstream system prompts. The mirror's own SKILL.md declares mixed licensing: its author's tooling is MIT, while extracted Claude Design prompts/components are not automatically MIT. This system uses independently written summaries and links.

## 4. Emil turns motion opinions into adversarial tests

The live skills page lists 21 entries; the inspected repository contains 22 skill entrypoints, including `write-swift`. This is a live-site/repository difference, not an installation failure. The inspected collection covers `animate`, `animate-expo`, `animation-performance`, `animation-vocabulary`, `apple-design`, `ask-emil`, `ask-sonner`, `break-ui`, `choreograph`, `emil-design-eng`, `find-animation-opportunities`, `fix-layout-shift`, `gestures`, `improve-animations`, `interrupt-ui`, `learn-taste`, `mobile-native`, `pick-ui-library`, `prototype`, `remove-animations`, `review-animations` and `write-swift`. The UI and performance cheatsheets were read alongside skill workflows.

Concrete craft: use credible worst-case data from schemas, not meaningless random strings; compare in the real container; fix min-width/shrink/wrapping and number alignment; test long/short/missing/pluralized/non-Latin content and large text. UI polish belongs to hierarchy, type, spacing, state and feedback before decoration.

Concrete motion: press feedback starts immediately; direct manipulation tracks 1:1 with the grab offset; release carries velocity. Springs must use the host's actual parameter units. State changes on intent rather than animation completion. Frequency matters: a rare expressive moment and a high-frequency workbench action deserve different motion budgets.

Concrete interruption: reverse at about 30% and 70%, toggle five times, choose a third tab mid-flight, Escape during entry and re-grab a moving surface. Check final intent and presentation continuity, not merely whether code threw. An old timeout, changing component key, entry keyframe replay or isAnimating lock can each create a different failure.

Concrete performance: 16.7ms at 60 Hz and 8.3ms at 120 Hz cover the whole pipeline. Avoid per-frame framework state and ancestor CSS-variable restyles when a child transform suffices; batch reads/writes, justify layers, trace actual hardware. Cold-cache throttled loading and post-input layout shifts need separate measurement; production/release device testing matters for Expo/native gestures.

Adopted here: craft gates, interruption matrix, plausible asymmetric fixtures and measured performance. Qualified/rejected: universal bans on linear motion/pure fades/fonts/native controls, always-on decorative animation, universal `networkidle` waits, and source-specific Motion/Reanimated/Swift availability statements as cross-platform facts. The source's overlay advice to immediately let clicks pass through closing UI is unsafe for some destructive surfaces; our rule consumes the dismissal gesture and tests against accidental activation. The collection's sample recipes were inspected as references, not all executed on this Windows host. Swift/iOS-specific claims require the consuming toolchain and were not independently compiled here.

## 5. Dinggao is live, useful and not an accessibility certification

The [integration guide](../integrations/README.md) records exact statuses, tool names and setup. Anonymous initialize/list/search/spec/kit/design calls succeeded over HTTP 200 on this machine. The free `liquid-glass-starter` assembly prompt and `motion-liquid-dock` source were inspected; Pro source was not fetched. Search reported 480 works, including 12 free and 468 Pro, while some tool descriptions lagged behind the current count.

Useful mechanisms include small on-demand retrieval, free craft specs, curated assembly prompts, deterministic motion loops, DPR caps and source-plus-rebuild notes. These can seed a deliberate material or interaction study without adding a permanent dependency.

The fetched dock HTML is a pointer-driven canvas/WebGL visual. It contains no reduced-motion query, keyboard handlers or ARIA attributes. The inspected MOTION_SPEC did not provide a reduced-motion clause either. Port the visual idea into real accessible controls, add an opaque/non-WebGL fallback where needed, validate messaging and measure on the target renderer. A demo's 60fps claim and zero-dependency HTML are not evidence of native-host performance or production interaction correctness. Free kit prompt access does not grant every referenced source or override its license.

## Two adjacent tools complete the ecosystem map

[ibelick/skills](https://github.com/ibelick/skills), revision `9cbc21ecaadc099e4ba6478b051b615cbe9d066a`, contains the actual `extract-taste` skill. Its measurement script supports installed Chromium/Edge and produces palette/type/transition evidence. Its canvas uses a small semantic values block, numbered rules, stateful elements, a signature and an application piece. It separates a private reference screenshot from original reusable content and explicitly checks focus/reduced motion. Adopt measurable visual grammar and licensing discipline; do not copy a site's protected assets. The incorrect `ibelick/extract-taste` repo could not be cloned.

[Impeccable](https://github.com/pbakaus/impeccable) provides critique/refinement skills and a documented `impeccable detect` CLI, including JSON/SARIF and distinct exit codes. It is an optional heuristic pass, not a business acceptance gate. Its documented optional hooks/downloads, telemetry and license terms need review before installation. No hook or upstream installer was enabled here.

## Research coverage and evidence limits

The local old/new file inventory and preservation hashes are exhaustive. External analysis inspected the specified architecture/workflow/reference surfaces and the mechanisms named above, with targeted source/script/test reads; it is **not** a line-by-line security audit of every upstream script, every test or every possible linked skill asset. No upstream full test suite, paid catalog, real phone or consuming AutoMatePro/AichaNexus integration was run. This distinction prevents a deep architectural comparison from being presented as a universal compatibility or security guarantee.

The resulting architecture keeps what the local experience proved useful, borrows independently described mechanisms and makes its own small executable path testable. Source preferences remain optional; product contracts and verified outcomes remain binding.

## The 14-repository motion post adds specialists, not a new core

Follow-up research snapshot: **2026-12-17**, from [the referenced X post](https://x.com/wuyi_ai/status/2133125731177598987). The expanded Note Tweet contains 14 GitHub links and a 30-second showcase. No separate Article was found; three visible replies were recovered against a displayed count of four. The inspected six-timepoint contact sheet establishes what the video shows, not its implementation or performance. Repository/source reads below are targeted architecture, API, license and lifecycle inspections, not execution of all 14 upstream test suites or a full security audit.

| Repository | Inspected revision | Adopt / decline |
| --- | --- | --- |
| [motiondivision/motion](https://github.com/motiondivision/motion) | `95c12c662dafdc03a923567d930a132b33e585f4` | Optional current Web animation API reference; no default engine migration. Documentation search does not prove installed-version compatibility or measured performance. |
| [flohoeller/affectui](https://github.com/flohoeller/affectui) | `df12def2ae3a1d9ac4078e19d58c5b6e9d8a4ab5` | Optional React 19 AI-tool disclosure/decision presentation; reject vendor-first/no-edit authority rules. Application owns real status, aggregation, redaction, permissions and safe retry. |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | `5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a` | Optional frame-based video authoring guidance, not a product gesture runtime. Teams above three people need a commercial license under inspected pricing; verify version-specific terms and rendering telemetry. |
| [juliangarnier/anime](https://github.com/juliangarnier/anime) | `271ec6787976305647d63cb4d406a8b3ca4fe447` | Optional coordinated Web/SVG sequences. Inspected branch is v5; do not apply its APIs to an existing v3/v4 app blindly. |
| [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | `bede03d25d232826e0c9dca1733d542d8a7754fb` | Optional licensed asset playback with renderer, loading, pause/fallback and destroy ownership. Player availability does not license the animation asset. |
| [ManimCommunity/manim](https://github.com/ManimCommunity/manim) | `637c86fd63af247eee6adde55fb9280a8e2ac422` | Optional mathematical video pipeline. Its Python/LaTeX/render dependencies do not belong in an ordinary UI install. |
| [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas) | `7b91435c301d530351dcf5ebb91dd139c002e405` | Optional generator/timeline explainers, separate from business state and real input. |
| [konvajs/konva](https://github.com/konvajs/konva) | `b836e3c6a0cdda3995e67a6f8a3acf62213e270b` | Optional canvas editor. Actual LICENSE is MIT despite an API metadata NOASSERTION result. Budget scene/hit graph work and provide keyboard/accessible alternatives. |
| [jonobr1/two.js](https://github.com/jonobr1/two.js) | `47dc4f43974fc439a5f74bb800362a17bd5779e4` | Optional 2D renderer. Main namespace tree shaking is incomplete; distinguish sanitized loading from trusted interpretation of SVG. |
| [mattdesl/gifenc](https://github.com/mattdesl/gifenc) | `27db5b982dba701ca440b55ea36fad3999040973` | Optional frame encoder/export. No built-in dithering or worker orchestration; not a replacement for desktop capture/contact-sheet tooling. |
| [jeremyckahn/shifty](https://github.com/jeremyckahn/shifty) | `cfef1157a8f9278e7ca4d4e5723c53faad8ed31e` | Optional low-level object tweening; no new wrapper or parallel engine in the canonical system. Caller owns rendering/lifecycle and interruption. |
| [lume/lume](https://github.com/lume/lume) | `6336e365f1c02af6316017bcd6d7f79bd2efe13b` | Optional 3D deliverables only; GPU fallbacks, cleanup and accessibility need host tests. |
| [CreateJS/TweenJS](https://github.com/CreateJS/TweenJS) | `6df2b9ce7e68d3d824cc490b67cab2bc3204810a` | Reference when maintaining an existing CreateJS pipeline. Do not introduce another ticker/property owner for new ordinary UI. |
| [franciscop/ola](https://github.com/franciscop/ola) | `b269059c570405421acfcc55c84b3347cbeb0674` | Optional lazy interpolation for numeric state. A smooth sampled value alone provides neither a renderer nor input/gesture correctness. |

### Live MCP discovery is useful without installing a vendor policy

The related [Motion AI Kit](https://github.com/motiondivision/ai-kit), revision `293de53a125d2f1626a5a315fe33d99b0b5349a6`, supplies hosted skills and an interactive installer. Its inspected implementation replaces destination skill directories with remove-and-copy, and its Amp mapping lacks an automatic MCP client adapter. Adopt optional docs retrieval and clear manual configuration; do not silently overwrite skills or promise Amp auto-setup. Motion's MIT library does not make Motion+ examples or audits free.

Anonymous Motion initialize/list/search/resource-read calls returned HTTP 200 from Windows at `https://mcp.motion.dev`, server `motion` 1.0.0, protocol `2025-06-18`. Tools: `search-motion-docs`, `insert-motion-component`. Anonymous affectUI initialize/list/search/component-doc calls returned HTTP 200 at `https://www.affectui.com/api/mcp`, server `affectui` 1.0.0, protocol `2025-03-26`. Tools: `search_components`, `list_components`, `get_component`, `get_source`. These were protocol/content tests, not installation, Pro authentication or a catalog-wide executable test.

affectUI's llms catalog advertised 75 free MIT and 238 Pro items. The free tool-call registry returned HTTP 200. Its inspected source uses real buttons, inert closed content, live announcements and reduced-motion CSS, but renders the entire payload string. Adopt the interaction anatomy with size limits/redaction and real application events; do not infer every item is free, accessible, native-compatible or safe for arbitrary customer data. Several agent-tree/trace/approval examples are paid. Project rules and approved tokens override vendor instructions to use affectUI everywhere or avoid all source edits.

Remotion's [pricing](https://www.remotion.dev/docs/license/pricing.md), [v4 terms](https://www.remotion.dev/docs/license/terms-4-0.md), [current terms page](https://www.remotion.dev/docs/license/terms.md) and [telemetry policy](https://www.remotion.dev/docs/telemetry.md) were read separately. The inspected docs distinguish current v4 and upcoming v5; a skill repository's license cannot replace commercial rendering terms. Client rendering can transmit events without a license key; server rendering generally reports when a key is set. Legal/privacy review remains the consuming team's job, not an automatic install side effect.

### Adopt an executable interruption contract instead of more core skills

The six canonical skills remain unchanged. The [integration guide](../integrations/motion-ecosystem.md) owns optional tool selection and setup caveats. The [Web fixture](../verification/web/README.md) now checks rendered-position continuity on 30%/70% reversal, mid-flight third-target ownership and reduced-motion cancellation/keyboard behavior. It uses the browser's real animation timeline and independent tab geometry, with a documented subpixel tolerance. Linear position continuity is intentionally narrower than spring velocity, drag capture, native-host performance or product acceptance. No new runtime dependency or upstream prompt corpus was added.
