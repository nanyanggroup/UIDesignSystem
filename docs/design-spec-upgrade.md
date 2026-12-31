# 设计规范升级与验证

本轮在 Windows 本地仓库 `D:\Projects\UIDesignSystem` 落实设计规范升级：把上一轮审计发现的「新页面跳过产品定义与审美研究、每页各写一套样式、规范值无法检查、评估题面把原型控件带进交付页」转成可版本控制的规范、可运行示例、可执行检查与缺陷副本回归。工作区仍为未提交、未推送、未安装到业务项目的本地候选；没有修改外部仓库、业务项目或全局配置，没有新开线程/子代理，也没有运行新的模型盲评。

> 后续产品级修订（`1.1.0-preview.3`：修正首屏/底栏遮挡、主题队列、失败与完成态、正常速度录屏及通用验收）见 [设计规范产品级修订](design-spec-revision.md)；本页保留上一候选 `1.1.0-preview.2` 的事实与证据，不覆盖历史结果。

## 升级前基线与版本

- 起始 HEAD 仍为 `586a37b6fb2fc2f17dc51e2088a6c35be984f5cb`；更早的六个入口全文、资源哈希与完整快照保存在 [evolution-baseline.json](evolution-baseline.json) 与 `.amp/in/artifacts/evolution-20261228/`，35 份原件哈希由校验持续核对，未改动。
- 本轮开始前的工作区包含上一轮未提交单入口/工程流程升级及两个未测试的新文件（`tools/design-spec.mjs`、`verification/design-system/design-spec.json`）。编辑前保存了 20 个关键文件的 SHA-256 到 [design-spec-baseline.json](design-spec-baseline.json) 与 `.amp/in/artifacts/design-spec-20261229/before/file-hashes.json`；`before/check.log` 为 111 文件、139 链接、41 个共享资源引用、0 错误（exit 0），`before/test.log` 为 22/22 通过（exit 0）。上一轮 `candidate-before.zip` 与封存的 12 会话评估材料未改动。
- 版本从 `1.1.0-preview.1` 升到 `1.1.0-preview.2`；`docs/productcraft-implementation.md` 等上轮记录保留为历史，不重写。

## 改动内容

### 1. 项目设计规范、生成器与检查器

- 新增 [design-spec.json 示例](../verification/design-system/design-spec.json) 与 [templates/design-spec.md](../templates/design-spec.md)：先写用户、任务、可观察成功结果、未验证假设与设计表达；记录平台标准/真实案例/本地证据以及它改变了哪些取舍；再写分层决定（`universal` / `platform` / `product` / `experimental`，每条必须有 `appliesWhen`、`doesNotApplyWhen`、`status`、证据；实验决定只能是 `trial`）；语义令牌覆盖颜色、中英文字体栈、字阶（字号/字重/行高/等宽数字）、间距与密度、圆角/阴影/z-index、图标、按钮（放置与 `default/hover/active/focus-visible/disabled/busy`）、焦点/命中与动效；例外必须精确到 `file + selector + property + value` 并写原因、范围与复核时机。模板明确「新页面继承、已有页面只重开变化决定、不把某一产品审美固化为通用默认」。
- 修正并补强 [tools/design-spec.mjs](../tools/design-spec.mjs)：`emit` 从规范生成唯一共享 `tokens.css`；`check` 验证 schema、拒绝过期 CSS、缺失/重复声明页、页面未加载共享样式、未解析字体、缺失必要令牌/按钮状态与不安全 CSS 值；扫描共享 CSS 与声明页面内联 `<style>`/`style=` 中的原始颜色、字体简写/族/字号/字重/行高/字距/数字变体、间距/密度（含逻辑属性与 scroll margin/padding）、圆角、阴影、z-index、动效时间/缓动、图标尺寸/描边与焦点偏移；例外必须精确命中，未使用或不匹配同样失败。开发中发现并修复了一个真实缺陷：`flattenTokens` 对 `layout`/`motion` 等对象组输出 `[object Object]`，导致 37 个伪令牌；修复为 90 个令牌后，两页计算样式才正确。
- 校验脚本 [scripts/validate.mjs](../scripts/validate.mjs) 在源与安装布局中检查新增共享资源、入口必须路由 `templates/design-spec.md` 与 `tools/design-spec.mjs`，并对分发/安装中的示例运行设计规范检查（过期 CSS 或原始值会使安装前校验失败）。

### 2. 可运行的跨页面继承示例（拾页）

`verification/design-system/` 是一个两页产品示例，完整说明见 [verification/design-system/README.md](../verification/design-system/README.md)：

- **同一来源**：`browse.html`（推荐浏览）与 `review.html`（逐项核对与归档）都只加载 `design-spec.json` 生成的 `tokens.css` 与共享 `app.css`，使用同一组语义色、中文/拉丁字体栈、字阶、4px 基准 rem 间距、密度、圆角/阴影、图标、按钮与动效令牌，以及同一个添加资料弹窗组件。规范内 6 条决定区分通用/平台/产品/实验层并写明不适用条件。
- **按任务选布局**：浏览页用被容器包住的横向推荐架（卡片露出下一张边缘作线索，配两侧按钮、方向键与 `Home`/`End`，960×640 下页面根部不横向溢出）；核对页用纵向列表对齐编号/状态/备注，并在 `?topic=travel` 等入口带入浏览页的范围选择。
- **按钮减少操作**：批量主操作固定在底部操作栏右侧，紧邻实时已选计数与归档包预览；零选中禁用并在旁说明前提；行项不重复放主按钮；成功后移除已完成项的选择，主按钮变成「重试未完成项（N）」只处理未完成项；全成功后按钮与页脚不再出现任何重试控件或「从上次结果继续」提示。
- **一个完整任务与可打断动效**：勾选即时更新计数/预览/按钮标签（连点 5 次同步落在最后意图）；归档点击后同步进入忙碌并显示第一个真实阶段；本地模拟服务每阶段真实等待 560ms（`读取本地文件 → 校验附件完整性 → 写入归档包`），使用不定性动画线与阶段名、不显示百分比；`08` 首次归档失败时保留失败项和原因，成功项不变；重试只再次处理 `08`（行 `data-attempts` 0→1→2，其余保持 1）；全成功后摘要为「本次归档 4 项：成功 4 项（含 1 项有警告）。」，警告始终是成功的子集。减弱动效下过渡/进度线动画为 `none`、不产生位移动画，但阶段文字与即时状态仍按真实计时更新。
- **精确例外**：`X-01` 只允许 `app.css` 中 `.browse-shelf__hint` 的 `margin-block-start: 0.125rem`，说明光学微调、作用范围与复核时机；放入其它选择器/值或删除该声明都会使检查失败。
- **真实与模拟分开**：浏览器中的点击、键盘、输入、焦点、弹窗与计时器是真实交互；归档服务、560ms 阶段、`08` 首次失败与「不连接真实云盘」是页面与文档明确标注的本地模拟。模拟结果不当作生产延迟或性能结论。

### 3. 入口、技能、模板与知识生命周期

- [入口 using-productcraft](../entry/using-productcraft/SKILL.md) 改为按决定状态推进：新产品的任务/表达未定先走 `shaping-products` → 视觉语言未定继续 `exploring-design-directions`（平台标准/真实案例/证据取舍/代表场景试验）→ 用 `templates/design-spec.md` 与 `tools/design-spec.mjs` 沉淀项目规范 → `building-interface-systems`；已有规范的产品/页面先继承规范、令牌与组件，只重开变化决定；文案、局部动效与验收仍走各自窄路径，避免误触发或重复访谈。入口 33 行/4088 字节，六个技能入口 31–35 行、3187–4265 字节，均在预算内；没有拼接三套技能全文。
- 六项能力与新增参考：`shaping-products` 增加 [product-definition.md](../skills/shaping-products/references/product-definition.md)；`exploring-design-directions` 强化 [taste-extraction.md](../skills/exploring-design-directions/references/taste-extraction.md) 的标准/案例/代表场景/探索控件边界；`building-interface-systems` 增加 [project-spec.md](../skills/building-interface-systems/references/project-spec.md) 并更新 [token-adherence.md](../skills/building-interface-systems/references/token-adherence.md)；`crafting-interface-motion` 增加 [action-feedback.md](../skills/crafting-interface-motion/references/action-feedback.md)；`refining-interface-copy` 明确警告是成功子集、全成功移除重试、无匹配保留查询与清除、生产路径不放演示控件；`verifying-product-interfaces` 要求规范传播/继承验收、即时状态/阶段/恢复/减弱动效与机器检查/人工判断分开。
- 模板更新：[project-setup.md](../templates/project-setup.md) 增加规范与页面继承步骤，[AGENTS.md](../templates/AGENTS.md) 增加继承/计数/规范检查规则，[design-handoff.md](../templates/design-handoff.md) 增加规范版本、继承范围与例外字段，[acceptance.md](../templates/acceptance.md) 增加规范继承/传播用例行，[knowledge-change.md](../templates/knowledge-change.md) 增加规范影响字段；[knowledge-lifecycle.md](knowledge-lifecycle.md) 增加「产品设计规范留在产品，方法留在分发」的准入、试验、退役、版本与回退规则。

### 4. 评估题面与验证器：方向探索与产品交付分开

- [verification/evaluation/README.md](../verification/evaluation/README.md) 与 [conditions.json](../verification/evaluation/conditions.json) 把首页拆成 **consumer-desktop-home-explore**（两方向、探索控件允许但须在画面外/明确标注）与 **consumer-desktop-home-delivery**（给定已批方向/规范、禁止演示控件、满足可操作/恢复/窄窗/200% 文字契约）。文案与动效题保留并补上机器可断言预期；总计划改为 4 条件 × 4 任务 = 16 个独立会话，状态仍是 `prepared-not-run`，真实运行需另行确认。[scorecard.md](../verification/evaluation/scorecard.md) 明确机器可断言项与人工判断项分开。
- 新增 [verify-product.mjs](../verification/evaluation/verify-product.mjs)：产品模式检查可见演示/场景控制、200% 文字是否实际放大（根字号与目标正文计算字号）且不溢出、960×640 无根部溢出/固定控件裁切、添加弹窗 Escape 取消焦点返回且提交后真实新增、筛选无结果保留查询并可清除恢复、页面/console/外部请求；探索模式检查 a/b 入口、无报错并允许探索控件，仅记录供人工判断。输出 1280/960/200%/添加/无结果截图与 `report.json`，`manualReview` 明确列出未自动判断的审美/层级/品牌/用户理解项。
- 新增 [verify-batch.mjs](../verification/evaluation/verify-batch.mjs) 与纯函数 [checks.mjs](../verification/evaluation/checks.mjs)：检查零选中禁用与原因、勾选后计数/按钮即时派生、点击归档立即进入阶段 1、无百分比、阶段名推进、局部失败摘要计数自洽（警告为成功子集）、重试只处理失败项且成功项 attempts 不变、全成功后摘要正确、无重试控件或提示、完成态，以及减弱动效下动画为 0、阶段仍推进；`checkBatchSummary`/`checkRetryPrompt` 可独立用于其他批次夹具（含审计 C4 摘要反例）。

### 5. 正反例与测试

- 新增 `tests/design-spec.test.mjs`（8 项）：令牌生成/90 令牌/语义值、规范修改 → 过期 CSS 拒绝 → 重新生成并两页共享链接、原始值与内联样式违规、精确例外（值/选择器不匹配或未使用失败）、schema 分层/不适用/实验 trial/按钮状态/字体引用、批次摘要与重试提示纯检查、原型控件模式真伪、安装后校验入口与示例新鲜度。
- 新增 `verification/web/design-system.spec.mjs`（12 项）：干净两页通过产品验证器、干净归档流程通过批次验证器、七个独立缺陷副本回归（窄窗裁切、200% 文字无效、产品页演示控件、添加不新增、清除筛选不恢复、警告并列重复计数、全成功后保留重试提示）、一个语义令牌变更通过重新生成传播到两页真实计算样式、横向架键盘/按钮/跨页范围、快速选择与减弱动效。

## 实际验证结果

证据根目录：`.amp/in/artifacts/design-spec-20261229/`。

| 检查 | 实际结果 | 证据 |
| --- | --- | --- |
| 升级前基线 | `npm.cmd run check` exit 0（111 文件/139 链接/41 资源引用/0 错误）；`npm.cmd test` exit 0（22/22） | `before/check.log`、`before/test.log`、`before/exit-codes.txt`、`before/file-hashes.json` |
| 最终分发校验 | `npm.cmd run check` exit 0；132 文件、205 链接、54 个共享资源引用、0 错误；含示例规范新鲜度与入口路由检查 | `final-check.log` |
| 最终 Node 回归 | `npm.cmd test` exit 0；30/30 通过（原 22 项 + 新 8 项） | `final-node-test.log` |
| 规范检查 | `node tools/design-spec.mjs check --spec verification/design-system/design-spec.json --root verification/design-system` exit 0；ok=true，3 文件，90 令牌，2 页面，例外 `X-01` 命中 | `final-spec-check.log` |
| 产品验证器（浏览页） | `verify-product --page browse.html` ok=true，8/8 检查、0 错误；输出 1280/960/200% 文字/添加/无结果截图 | `final-product-browse/report.json` 与 PNG |
| 产品验证器（核对页） | `verify-product --page review.html` ok=true，8/8 检查、0 错误；同上截图 | `final-product-review/report.json` 与 PNG |
| 批次验证器 | `verify-batch --page review.html` ok=true，15/15 检查、0 错误；输出局部失败/全部完成/减弱动效截图 | `final-batch/report.json` 与 PNG |
| Web 正反例 | `npm.cmd test`（`verification/web`，Edge headless）exit 0；30/30 通过（原 18 项三项目夹具 + 新 12 项设计规范/缺陷副本） | `final-web.log`、`final-web/` |
| WPF 示例回归 | `dotnet run --project verification/desktop/wpf/Harness.csproj -- .../final-wpf` exit 0；断言 `Saved 07`/`Saved A07` 通过 | `final-wpf.log`、`final-wpf/result.json`、`final-wpf/prefixed.png` |
| 动效证据 | 浏览器正常速度录制 `review-partial-retry-complete.webm` 与时间线 `timeline.json`：点击后 33ms 内为阶段 1/忙碌，约 560ms 与 1120ms 进入阶段 2/3，局部失败后重试只处理 1 项，成功后 4 项完成；减弱动效即时 `animations=0`、`lineAnimation=none` | `final-motion/`、`final-motion.log` |

### 缺陷副本拦截（由自动化测试实际运行）

`verification/web/design-system.spec.mjs` 在临时副本上注入单一缺陷并断言对应验证器失败，正确副本同时通过（30/30 通过）：

1. 给 `app.css` 追加 `body { min-width: 1000px; }` → `narrow-clipping` 报根部 `scrollWidth` 超出 960。
2. 给 `browse.html` 注入固定 `14px` 字号 → `text-scaling` 报 `text 14px -> 14px`。
3. 在 `browse.html` 插入「演示场景」「方向 A」按钮 → `demo-controls` 命中并列出控件。
4. 让 `common.js` 提交只关弹窗不 `docs.push` → `add-cancel-and-complete` 报未新增（4→4）。
5. 让 `browse.js` 清除筛选只清空输入不重渲染 → `filter-recovery` 报列表未恢复。
6. 把摘要改成「成功 3 项 · 有警告 1 项」并列 → `checkBatchSummary` 报 `duplicate-warning-count`、`warning-must-be-subset-of-success`、`summary-counts-do-not-add-up`（另有审计 C4 纯文本反例测试）。
7. 全成功后保留「可以从上次结果继续处理。」 → `retry-prompt-after-success` 报可见重试提示。

### 已查看的渲染证据

以下截图已实际通过媒体查看检查：`final-product-browse/default-1280x800.png`、`final-product-browse/narrow-960x640.png`、`final-product-browse/text-200-1280x800.png`、`final-product-browse/added-1280x800.png`、`final-product-review/narrow-960x640.png`、`final-product-review/text-200-1280x800.png`、`final-product-review/no-results-1280x800.png`、`final-batch/partial-1280x800.png`、`final-batch/complete-1280x800.png`、`final-batch/reduced-complete-1280x800.png`、`final-wpf/prefixed.png`；并用媒体工具查看了 `final-motion/review-partial-retry-complete.webm` 的录制内容。观察：浏览页 1280/960 下横向架在容器内露边且无页面横向溢出；核对页 200% 文字实际放大且页面不横向溢出，底部操作栏在 200% 时占据较大垂直空间但可滚动；无结果状态保留查询并显示「清除筛选」；局部失败摘要嵌套警告并只保留失败项重试；全成功显示「全部完成」与禁用按钮、无重试措辞；WPF 截图中 A07 与 Saved A07 可见。截图只照出界面，不替代自动断言。

## 未验证项与边界

- **没有运行独立模型会话或盲评**：16 会话的四条件/四任务材料仅准备并冻结计划，没有新模型实测、条件胜负、触发准确率或 Token 结论；静态验证器和示例通过不代表模型行为会改善。盲测需另行批准，本轮未解盲或改封存证据。
- **真实服务与性能未测**：归档服务、560ms 阶段延迟与 `08` 首次失败是明确标注的本地模拟；未接真实云盘/服务、未测真实网络延迟、正常速度物理设备性能或 OS 级录屏。`final-motion` WebM 是 headless Edge 的浏览器渲染录制，不是 OS 录屏或帧时间基准；无真实用户研究。
- **平台范围**：Web 只在 Windows Edge headless 的 Chromium 下验证，桌面 WPF 只回归既有夹具（未把新设计规范映射到 WPF/Avalonia），移动设备/Expo/Safari/Firefox 未验证。截图与输入为浏览器自动化，不等于物理鼠标/键盘、IME、OS 文字缩放或 DPI 切换。
- **静态检查边界**：`tools/design-spec.mjs` 不扫描 JavaScript 内联样式、未声明页面、计算后的对比度或语义角色是否用对，也不判断组件结构、焦点顺序与视觉层级；令牌色对比度只用捆绑 CLI 检查了若干不透明 sRGB 组合，未审计所有状态/材质/透明度。验证器断言仅覆盖可观察契约；审美、信息层级、品牌契合与用户理解留给人工评审。
- **未提交/未发布**：工作区仍是本地未提交改动，未安装到业务项目、未改全局配置或外部仓库；没有 commit/push/release。

## 回退与继续

- 规范、示例与检查的基线哈希在 [design-spec-baseline.json](design-spec-baseline.json)；回退时连同 `design-spec.json`、生成的 `tokens.css`、示例页面/脚本与相关文档一起恢复，再运行 `npm.cmd run check`、`npm.cmd test` 与 Web Playwright 回归；不要单独回退规范而保留过期 CSS。
- 新增知识是否进入分发方法仍按 [knowledge-lifecycle.md](knowledge-lifecycle.md) 的准入、试验（含不受影响对照）与淘汰执行；本轮只把产品示例与验证器留在分发作为教学/验证夹具，没有把示例的暖纸配色、字体、横向架布局或 560ms 阶段延迟设为通用默认。
- 证据与截图在 `.amp/in/artifacts/design-spec-20261229/`（忽略目录），以便复查后继续在独立批准下执行盲评或接入真实业务项目。
