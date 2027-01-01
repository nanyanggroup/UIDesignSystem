# ProductCraft: route from the deliverable to evidence

## Required

以本指南所在目录为资源根。先读项目约束，再从项目工作目录执行 `node "<资源根>/tools/route.mjs" --check` 查看可用参数，按任务运行路由。把所有包内命令的脚本路径补成带引号的绝对路径，项目、输出和回执仍相对工作目录。路由返回的文件从资源根读取，文内 Markdown 链接相对所在文档。六份 guide.md 是按需阅读的能力说明，不是其他技能。无 Node 时按 `engineering/routing.md` 手动选路，注明未运行的检查。不要把依赖、证据或项目文件写进安装目录；需要浏览器依赖时在独立副本运行验收。

交互页面先看第一步。未选时让人能开始，说明只留当下会改变决定的内容和必要警示。每一步应获得新信息、决定或授权。提示跟随实际输入方式，按键支持不等于常驻键位表。

找对象再操作时加 `objectLookup`，读 `templates/lookup-proof.md`；涉及提交加 `affectsState`，读 `skills/verifying-product-interfaces/guide.md`。键盘查找后提交，运行连续输入检查，按写入结果判定。切换对象、撤销后查焦点与反馈，修后重走。缺场景标未验证。纯文字校对跳过。

Read the project's instructions, affected code, current design record, affected host and existing decisions before proposing work. Identify deliverable, platform, task stage, risk and change scope; `node tools/route.mjs --deliverable <id> --platform <id> --stage <id> --risk <low|medium|high> --change <id>` (installed: `node tools/route.mjs`; guide `engineering/routing.md`) returns ordered skills, required/conditional references and separate evidence lanes. Reuse recorded answers, selected revisions and stage approvals within their stated scope; a visual approval is not release permission. Small wording/typo/local fixes stay narrow and never trigger full product discovery or visual exploration. AutoMatePro is a business to redesign, never a design benchmark. No external skill, editor or service is required.

## Conditional

- Product component studies (lists, dialogs, actions, spacing or surface quality): use `skills/building-interface-systems/references/visual-craft.md` at exploration or proof and again for affected reviews. Judge the component and the full window separately. For image-only exploration stop at candidate images and discrepancies; later route steps do not authorize code.
- Resolve paths from the resource root (the directory containing this entry). Read only the current step's requirements; later steps are a plan. Use `--project` to inspect records, `--approved-spec` only after matching the recorded approval to this task. Do not ask again when that evidence exists. Use `--flags affectsState,affectsBatch,affectsProgress,sharedElement` only for applicable concerns, even on local changes. `verify` audits existing work without reopening discovery.
- For `poster` or `illustration`, use the audience, composition and output checks instead of UI states or CSS. For `engineering-drawing`, follow controlled revision and authorised review, not the `industrial-vision` product workflow. Native hosts own their own components, build and permissions. Only JSON/CSS projects use the bundled stylesheet check below.

- Only for product routes that include exploration, at the listed stages: `skills/shaping-products/guide.md` (user, task, business consequence, unknowns, reversal evidence, unlabelled acceptance), then `skills/exploring-design-directions/guide.md` (2–3 genuinely different directions; real content; representative normal/dense/error proof; typography/brand specimen and actual host font probe before page work), then `templates/design-spec.md` + `tools/design-spec.mjs` to settle the versionable project spec. Approved product/page/spec: inherit the spec, tokens and components first through `skills/building-interface-systems/guide.md`; reopen only the changed decision and never reselect style per page.
- Narrow changes: wording/state/recovery copy → `skills/refining-interface-copy/guide.md`; product transition, gesture, interruption or wait → `skills/crafting-interface-motion/guide.md`; approved layout/tokens/components/spec work → `skills/building-interface-systems/guide.md`; verification → `skills/verifying-product-interfaces/guide.md`. Code/tests/bugs without UI use `engineering/workflow.md` and its tests.
- Domain references from the route: multi-end consumer `skills/shaping-products/references/consumer-multi-surface.md`; BI/enterprise/customer service `skills/shaping-products/references/scenario-playbooks.md`; industrial vision/equipment training `skills/shaping-products/references/industrial-and-training.md`; websites/visual communication `skills/exploring-design-directions/references/web-and-visual-communication.md`. Practice probes: `skills/exploring-design-directions/references/design-exercises.md`.
- Every design decision records `kind` (`spec` required contract / `preference` taste that may yield / `assumption` trial until tested), tradeoff, concrete counterexample, reversal condition, applicability and evidence. Keep project brand/task rules in the project; shared methods stay in ProductCraft.
- Evidence lanes stay separate: design review (human, real size/host), user task validation (real users/domain people, unlabelled outcome task, unseen equivalent samples, no prompt clues), engineering automation (behavior/readback/regression). A script/token check or example pass never proves aesthetics or user understanding. See `skills/verifying-product-interfaces/references/review-and-validation.md`.
- If baoyu-design/Open Artifacts or superpowers-zh participates, read `integrations/skill-coexistence.md` (installed `integrations/skill-coexistence.md`): one phase owner, reuse answers/approvals, no second interview. Standalone film uses the available film workflow; product motion rules do not swallow film.

## Work

1. Start at the routed stage. Read required references at their listed stage, conditional ones only when triggered. A supplied direction starts at proof even for a new product; verification checks the supplied work. Ask only unanswered choices that change the next investment. Responsibilities are checks, not a request to launch agents. Stop when the current decision and acceptance have evidence.
2. For new work write the brief and independent acceptance before UI; resolve the expensive uncertainty first (object, scope, source, authorization, error cost, viewing/task condition). Record assumptions separately from facts and stop conditions.
3. Render a representative proof before batch production: real-length Chinese/Latin content, normal/dense/error states, actual host typography/brand specimen where relevant; inspect it at original scale; inspect real controls and states, not just mockups. Keep product pages free of prototype/demo/review controls; simulation notices sit outside the product frame.
4. Inherit or settle the project spec with `node tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir>` (stale CSS, raw values, exact exceptions and declared page links block completion). When shared tokens change, prove propagation on at least two pages and test an unseen page/state from the spec alone.
5. Implement in the existing stack; exercise the affected path and failure/recovery/interruption boundaries; inspect captures/motion in the final host. Report what passed, which evidence lanes ran, what remains unverified and delivery state. Headless/isolated checks only by default; do not open desktop windows, steal focus or drive the user's mouse unless separately authorized.

## 按需读取

- 首次接入项目读 `templates/project-setup.md`；需要合并项目指引时才参考 `templates/AGENTS.md`。分配外部工具职责时读 `integrations/README.md`。
- 选择验收方法读 `verification/README.md`。桌面示例只适用于 Windows WPF；macOS 读 `skills/building-interface-systems/references/platform-craft.md` 的 macOS 节。批次部分失败或重试时读 `verification/batch/README.md`。
- 排查卡顿、加载或布局偏移时读 `cheatsheets/performance.md`。

## Provenance

ProductCraft is the working name; this directory contains all runtime resources. Six old capability names are explicit paths, not six additional auto-discovered skills. Source comparisons, artifact synthesis and lifecycle decisions live in distribution `docs/`; they are not runtime dependencies. Stop when the current route and acceptance have evidence.
