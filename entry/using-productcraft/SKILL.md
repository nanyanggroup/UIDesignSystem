---
name: using-productcraft
description: "Routes work by deliverable, platform, stage and risk. Use for product UI, offline HTML prototypes, design systems, domain workflows, H5, websites, posters, illustrations, engineering drawings, UI copy, motion, code, bugs and tests. 设计或实现交互界面、查找比对与操作流程时使用。Excludes plain document typos, chat, standalone films and model evaluations."
---

# ProductCraft: route from the deliverable to evidence

## Required

交互页面先看第一步。未选时让人能开始，说明只留当下会改变决定的内容和必要警示。每一步应获得新信息、决定或授权。提示跟随实际输入方式，按键支持不等于常驻键位表。

找对象再操作时加 `objectLookup`，读 `.ai-design/templates/lookup-proof.md`；涉及提交加 `affectsState`，读 `.ai-design/skills/verifying-product-interfaces/SKILL.md`（源码库去掉 `.ai-design/`）。键盘查找后提交，运行连续输入检查，按写入结果判定。切换对象、撤销后查焦点与反馈，修后重走。缺场景标未验证。纯文字校对跳过。

Read the project's instructions, affected code, current design record, affected host and existing decisions before proposing work. Identify deliverable, platform, task stage, risk and change scope; `node tools/route.mjs --deliverable <id> --platform <id> --stage <id> --risk <low|medium|high> --change <id>` (installed: `node .ai-design/tools/route.mjs`; guide `engineering/routing.md`) returns ordered skills, required/conditional references and separate evidence lanes. Reuse recorded answers, selected revisions and stage approvals within their stated scope; a visual approval is not release permission. Small wording/typo/local fixes stay narrow and never trigger full product discovery or visual exploration. AutoMatePro is a business to redesign, never a design benchmark. No external skill, editor or service is required.

## Conditional

- Product component studies (lists, dialogs, actions, spacing or surface quality): use `skills/building-interface-systems/references/visual-craft.md` at exploration or proof and again for affected reviews. Judge the component and the full window separately. For image-only exploration stop at candidate images and discrepancies; later route steps do not authorize code.
- Resolve paths from the resource root (`.ai-design/` after installation). Read only the current step's requirements; later steps are a plan. Use `--project` to inspect records, `--approved-spec` only after matching the recorded approval to this task. Do not ask again when that evidence exists. Use `--flags affectsState,affectsBatch,affectsProgress,sharedElement` only for applicable concerns, even on local changes. `verify` audits existing work without reopening discovery.
- For `poster` or `illustration`, use the audience, composition and output checks instead of UI states or CSS. For `engineering-drawing`, follow controlled revision and authorised review, not the `industrial-vision` product workflow. Native hosts own their own components, build and permissions. Only JSON/CSS projects use the bundled stylesheet check below.

- New product, new page, redesign or unresolved visual language: `skills/shaping-products/SKILL.md` (user, task, business consequence, unknowns, reversal evidence, unlabelled acceptance), then `skills/exploring-design-directions/SKILL.md` (2–3 genuinely different directions; real content; representative normal/dense/error proof; typography/brand specimen and actual host font probe before page work), then `templates/design-spec.md` + `tools/design-spec.mjs` to settle the versionable project spec. Approved product/page/spec: inherit the spec, tokens and components first through `skills/building-interface-systems/SKILL.md`; reopen only the changed decision and never reselect style per page.
- Narrow changes: wording/state/recovery copy → `skills/refining-interface-copy/SKILL.md`; product transition, gesture, interruption or wait → `skills/crafting-interface-motion/SKILL.md`; approved layout/tokens/components/spec work → `skills/building-interface-systems/SKILL.md`; verification → `skills/verifying-product-interfaces/SKILL.md`. Code/tests/bugs without UI use `engineering/workflow.md` and its tests.
- Domain references from the route: multi-end consumer `skills/shaping-products/references/consumer-multi-surface.md`; BI/enterprise/customer service `skills/shaping-products/references/scenario-playbooks.md`; industrial vision/equipment training `skills/shaping-products/references/industrial-and-training.md`; websites/visual communication `skills/exploring-design-directions/references/web-and-visual-communication.md`. Practice probes: `skills/exploring-design-directions/references/design-exercises.md`.
- Every design decision records `kind` (`spec` required contract / `preference` taste that may yield / `assumption` trial until tested), tradeoff, concrete counterexample, reversal condition, applicability and evidence. Keep project brand/task rules in the project; shared methods stay in ProductCraft.
- Evidence lanes stay separate: design review (human, real size/host), user task validation (real users/domain people, unlabelled outcome task, unseen equivalent samples, no prompt clues), engineering automation (behavior/readback/regression). A script/token check or example pass never proves aesthetics or user understanding. See `skills/verifying-product-interfaces/references/review-and-validation.md`.
- If baoyu-design/Open Artifacts or superpowers-zh participates, read `integrations/skill-coexistence.md` (installed `.ai-design/integrations/skill-coexistence.md`): one phase owner, reuse answers/approvals, no second interview. Standalone film uses the available film workflow; product motion rules do not swallow film.

## Work

1. Start at the routed stage. Read required references at their listed stage, conditional ones only when triggered. A supplied direction starts at proof even for a new product; verification checks the supplied work. Ask only unanswered choices that change the next investment. Responsibilities are checks, not a request to launch agents. Stop when the current decision and acceptance have evidence.
2. For new work write the brief and independent acceptance before UI; resolve the expensive uncertainty first (object, scope, source, authorization, error cost, viewing/task condition). Record assumptions separately from facts and stop conditions.
3. Render a representative proof before batch production: real-length Chinese/Latin content, normal/dense/error states, actual host typography/brand specimen where relevant; inspect it at original scale; inspect real controls and states, not just mockups. Keep product pages free of prototype/demo/review controls; simulation notices sit outside the product frame.
4. Inherit or settle the project spec with `node tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir>` (stale CSS, raw values, exact exceptions and declared page links block completion). When shared tokens change, prove propagation on at least two pages and test an unseen page/state from the spec alone.
5. Implement in the existing stack; exercise the affected path and failure/recovery/interruption boundaries; inspect captures/motion in the final host. Report what passed, which evidence lanes ran, what remains unverified and delivery state. Headless/isolated checks only by default; do not open desktop windows, steal focus or drive the user's mouse unless separately authorized.

## Provenance

ProductCraft is the working name; physical checkout and `.ai-design` resource paths stay stable. Six old capability names are explicit paths, not six additional auto-discovered skills. Source comparisons, artifact synthesis and lifecycle decisions live in distribution `docs/`; they are not runtime dependencies. Stop when the current route and acceptance have evidence.
