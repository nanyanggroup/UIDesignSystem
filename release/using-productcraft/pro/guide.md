# ProductCraft: route from the deliverable to evidence

## Required

以本指南所在目录为资源根。先读项目约束，再从项目工作目录执行 `node "<资源根>/tools/route.mjs" --check` 查看可用参数，按任务运行路由。把所有包内命令的脚本路径补成带引号的绝对路径，项目、输出和回执仍相对工作目录。路由返回的文件从资源根读取，文内 Markdown 链接相对所在文档。六份 guide.md 是按需阅读的能力说明，不是其他技能。无 Node 时按 `engineering/routing.md` 手动选路，注明未运行的检查。不要把依赖、证据或项目文件写进安装目录；需要浏览器依赖时在独立副本运行验收。

仅在产品界面的探索阶段执行以下检索和试用。先区分只读、个人标记与授权操作，不能从逐件查看推断允许写入。把业务原句传给 `node tools/look.mjs`。这是本地文本检索。涉及写入且样例与实际权限相符时，在隔离环境中创建首稿前亲自运行 component.run，依次操作 component.try。宿主允许 `node preview.cjs` 预览本地 HTML 时，直接执行 component.preview，再用 component.receipt 核对时间与每步存储。无图只限制看图，不妨碍获准的文本回读。禁止执行或未取得回执，标「首稿前实操缺证」并写原因，读源码和事后补跑不算。

仍限产品探索：漏检时个人记号用 `design/atlas/mark.html`，独立授权用 `design/atlas/action.html`。能看图再对照 proof.image、proof.other 和 proof.run；无图写明视觉未验。记录改变的决定到 DESIGN.md。按 `design/atlas/charter.md` 核对证据。校样、验收与小修不重开探索。

让领域关系决定构图、字形、色彩与反馈，示例只约束操作后果。从原物找结果，再反查来源。遮住备注，能否指出同名的另一件、同一件的不同入口、撤销会影响哪里？让来源、范围计数和对象能交叉核对。分清总数、符合条件数与已办数，没有差异就不重复。窄屏保留成对线索，检查最难状态的文字边界和首屏能否操作，页面不溢出仍可能相撞。

按后果选控件：个人标记点一次，按 ID 单向设为已记，另处明确撤销。实物交接先对照差异再确认，取消不写入。写入后原坐标二击不能反转或误办别项，明确的撤销和旁项立即可用，不用透明层或定时锁吞输入。个人标记在新页面分别试原坐标两击、记后立即撤、记后立即点旁项。刷新应依次只留甲、全空、甲乙都在。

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
- 追查设计样本、适用条件和反例时读 `design/atlas/ledger.md`。

## Provenance

ProductCraft is the working name; this directory contains all runtime resources. Six old capability names are explicit paths, not six additional auto-discovered skills. Source comparisons, artifact synthesis and lifecycle decisions live in distribution `docs/`; they are not runtime dependencies. Stop when the current route and acceptance have evidence.
