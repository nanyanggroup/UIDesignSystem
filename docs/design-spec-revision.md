# 设计规范示例产品级修订与验收方法

本轮把上一版「拾页」示例从教学式演示修成可检查的产品界面，并把导致漏检的验收方式补成通用规则。工作区仍是未提交、未推送、未安装到业务项目的本地候选，版本从 `1.1.0-preview.2` 升到 `1.1.0-preview.3`；没有重跑模型或盲评，没有修改对外仓库、业务项目或全局配置，也没有覆盖上一版的 `final-*` 证据与封存评估材料。上一轮范围与结果见 [设计规范升级与验证](design-spec-upgrade.md)。

> 后续排版、品牌与真实渲染修订（`1.1.0-preview.4`：整屏宋体、字重/字阶坍缩、标志与标题主次、等权描边卡片与渲染核验）见 [排版、品牌与渲染核验](typography-brand-revision.md)；本页保留 preview.3 的事实与证据，不覆盖历史结果。

## 修订前基线

上一候选的证据保留在 `.amp/in/artifacts/design-spec-20261229/final-*`，并原样复制到 `round2/before/` 以便同尺寸对照；原始目录、`before/` 哈希清单、[design-spec-baseline.json](design-spec-baseline.json) 与上一轮报告均未改写。35 份原件仍由校验逐份核对 SHA-256。

| 上一版实际表现 | 为什么不是产品级 | 本轮改法 |
| --- | --- | --- |
| 核对页使用固定底部操作栏；1280×800 首屏只有 2 条完整记录，960×640 只剩 1 条记录区域，底栏从 y≈562 起压住列表与后续滚动内容 | 首屏看不到任务对象，固定栏遮挡不是「紧凑」而是布局失败；用户会点到底栏下方的资料 | 核对页改为应用壳布局：紧凑顶部、中央内部滚动列表、底栏回到正常文档流；1280×800 完整显示 10/10 条，960×640 完整显示 8/10 条，首条从 y≈144 开始且不被底栏覆盖 |
| 页面顶部有「归档任务 / 逐项核对，再批量归档」大标题与教学线说明，页脚重复解释交互 | 占掉首屏记录空间，像说明书而非资料工具；产品页不需要解释自身布局 | 删除教学式大标题、lede 与页脚说明，改为「待核对资料」、范围、筛选与添加组成的紧凑工具栏 |
| 浏览页主题只作为标题/装饰链接，进入核对页后仍显示同一份 4 项队列 | 入口没有带入语义范围，用户还要重新寻找同一主题资料 | 主题链接携带 `review.html?topic=<id>`；5 个主题各对应 2 份资料，核对页显示 `主题：<名称>（N 项）` 与「查看全部」，只改变范围不自动勾选 |
| 局部失败时结果框占据大块空间，只剩底栏编号 `08`，看不到失败名称与原因 | 用户不知道哪份文件失败、为何失败，也不知道重试会处理什么 | 结果条压缩为单行摘要加警告明细；失败行留在原位并显示 `08 九月报销单`、`失败：文件被占用 · 可重试`；底栏显示待重试数量、名称与原因、成功项不重放，按钮为「重试未完成项（1）」 |
| 全部完成后结果框仍沿用红棕色警示边框，底栏回到「已选 0 项 / 归档包：尚未选择资料」 | 完成态被画成错误提示，还重新显示空选择占位；未消除的警告只留在摘要中 | 完成态结果条使用中性边框和成功色标题，单独保留 `有警告：A07 差旅补充凭证（缺少盖章页）`；底栏显示「已归档 2 项」「未消除警告：…」与禁用「全部完成」，不出现重试文案、重试控件或空占位 |
| 上一版动效录屏在局部失败出现后约 43ms 就点击重试 | 人眼无法看清失败摘要与警告，不能用来审查正常速度反馈 | 新增 `record-demo.mjs` 生成浏览器正常速度 WebM：失败出现后停留约 3.2 秒、完成出现后停留约 2.6 秒再继续；停顿只在录制脚本，产品仍只有明确标注的 560ms/阶段本地模拟，没有人为延迟 |
| 旧验证器只检查宽度溢出、200% 文字和状态文字，不测量首屏完整记录或底栏遮挡 | 固定底栏、空白首屏、长名称挤压、完成态空占位都能在旧检查下通过 | 验证器新增真实几何测量与完成态文案/样式断言；Web 测试加入 10 个缺陷副本，逐一证明正确检查会拒绝 |

## 示例与通用验收的实际改动

### 产品级示例：拾页

- 数据扩为 10 份真实感资料（`07、A07、08…15`，含长名称 `10 房屋租赁合同（含补充协议与交接清单）`），5 个主题映射为：差旅票据 `07/A07`、报销单据 `08/09`、租房合同与押金 `10/11`、家电保修与发票 `12/13`、体检与就诊记录 `14/15`。完整说明见 [verification/design-system/README.md](../verification/design-system/README.md)。
- 浏览页改为紧凑的推荐架 + 最近资料列表；核对页改为应用壳与正常流底栏；两页继续共享同一份 `design-spec.json` 生成的 `tokens.css`、共享组件与既有语义令牌，没有把拾页的暖纸配色、字体或布局写进通用默认。
- 局部失败与完成态使用两款不同结果条：失败摘要 `data-state="partial"`，完成摘要 `data-state="complete"`；完成条边框计算值 `rgb(215, 204, 185)`（`--color-border`），主动作色为 `rgb(158, 67, 39)`，自动化断言两者不相等。A07 的警告在行内、结果条、底栏与完成提示中始终作为成功的子集出现，不重复计为独立失败项。
- 只选两项 `A07` 与 `08` 的主流程：选择即时派生「已选 2 项 / 归档所选（2）」；归档后立即进入阶段 1，约 560ms 递进一次，无百分比；`08` 首次失败时 `A07` 保留成功与警告，底栏只剩失败项；重试只处理 `08`（`attempts 1 → 2`，`A07` 保持 `1`）；随后全成功显示 2 项完成与未消除警告。
- 布局实测：默认核对页 1280×800 为 10/10 条完整记录，960×640 为 8/10 条，底栏 `top` 分别为 731 与 571 且不覆盖滚动容器；局部失败态 1280×800 为 9/10 条、960×640 为 6/10 条，失败行 `08` 完整可见；完成态 960×640 为 6/10 条；200% 文字下根字号与正文实际放大、无页面横向溢出，长名称自然换行，首屏仍有完整记录可见。浏览页完整记录为 1280×800 5/10 条、960×640 2/10 条。

### 通用验收方法与测试

- `verification/evaluation/browser.mjs` 新增 `measureRecordLayout`：按记录、列表滚动容器、底栏的真实边界计算完整可见记录数、底栏是否与任一记录或滚动容器重叠、列表是否横向溢出；同时修正静态测试服务器的 keep-alive 关闭与 Chromium 不安全端口选择，避免检查器自身挂起或误选端口。
- `verification/evaluation/checks.mjs` 新增 `checkCompletionCopy`，拒绝完成态出现「尚未选择/未选择资料/请选择资料」等空占位，并要求已存在警告明细被保留；保留 `checkBatchSummary` 与 `checkRetryPrompt` 的独立纯检查。
- `verification/evaluation/verify-product.mjs` 的产品页检查从 8 项增到 10 项：新增 `dock-overlap` 与 `first-screen-records`（1280×800 至少 3 条、960×640 至少 1 条完整记录，长名称与 200% 文字下也不得横向溢出）。
- `verification/evaluation/verify-batch.mjs` 改为 22 项检查：以 `A07 + 08` 两项驱动，覆盖初始布局、零选禁用、即时选择派生、即时归档反馈、无百分比、阶段推进、局部失败摘要与嵌套警告、失败名称/原因/重试可见、失败布局留白、只重试失败项、完成摘要、全成功无重试、完成文案与警告、完成样式、960×640 完成布局、减弱动效即时与完成保留警告、页面/console/外部请求错误。
- 通用文档同步：`templates/design-spec.md`、`templates/acceptance.md` 与四个相关能力入口（`building-interface-systems`、`crafting-interface-motion`、`refining-interface-copy`、`verifying-product-interfaces`）写入首屏记录、底栏不遮挡、主题带入范围、失败显示名称与恢复、完成状态与警告、录制脚本停顿边界；对应参考文件、`verification/evaluation/README.md`、`verification/web/README.md`、`README.md` 与 `docs/knowledge-lifecycle.md` 同步更新检查数量、版本和录制说明。入口仍保持短预算与分层读取，没有拼接三套技能全文，也没有新增默认技能或外部依赖。
- 脚本与分发校验：`scripts/validate.mjs` 把 `record-demo.mjs` 列为必需分发资源；`verification/design-system/record-demo.mjs` 输出 1280×800 的 `review-partial-retry-complete.webm`、`browse-topic-scope.webm`、`timeline.json` 与关键截图。安装模板 [templates/project-setup.md](../templates/project-setup.md) 说明用录制脚本取得人工可读动效证据，不要求在产品里加入等待。

## 正反例与测试结果

缺陷副本测试继续在临时副本中只注入一个缺陷，同时要求干净副本通过，防止检查器一刀切误杀。`verification/web/design-system.spec.mjs` 当前 16 项测试包含 10 个缺陷副本：

1. 共享样式中加入 `min-width: 1000px` → `narrow-clipping` 拒绝；
2. 注入固定 `14px` 字号 → `text-scaling` 拒绝；
3. 产品页插入演示/方向控件 → `demo-controls` 拒绝；
4. 提交添加只关弹窗不新增 → `add-cancel-and-complete` 拒绝；
5. 清除筛选只清空输入不重渲染 → `filter-recovery` 拒绝；
6. 把底栏改成固定定位并覆盖列表 → `dock-overlap` 拒绝，首屏数量由 `first-screen-records` 检查；
7. 摘要把警告与成功并列计数 → `checkBatchSummary` 拒绝；
8. 全成功后仍保留重试提示 → `retry-prompt-after-success` 拒绝；
9. 完成态仍显示「已选 0 项 / 尚未选择资料」 → `checkCompletionCopy` 以 `empty-selection-placeholder-after-completion` 拒绝；
10. 完成态沿用 action 红棕边框 → `completion-style` 拒绝。

正例同时验证：干净两页与批次通过；修改 `color.action` 后重新生成令牌，两页真实计算样式同时从 `rgb(158, 67, 39)` 变为 `rgb(18, 52, 86)`；横向架按钮、方向键与 `Home`/`End` 生效；差旅与报销主题进入不同资料队列且「查看全部」恢复 10 项；长名称、200% 文字与紧凑窗口下首屏记录可见且底栏不遮挡；快速点击与减弱动效保持最后意图和可读阶段。

| 检查 | 本轮实际结果 | 可读证据 |
| --- | --- | --- |
| 分发、链接、语法与 35 份原件 | `npm.cmd run check` exit 0；134 文件、217 链接、54 个共享资源引用、0 错误 | `round2/after/check.log` |
| Node 安装／规范／批次／保全回归 | `npm.cmd test` exit 0；30/30 通过（8 项 design-spec + 22 项安装与工程回归） | `round2/after/node-test.log` |
| 规范自身检查 | `node tools/design-spec.mjs check ...` ok=true，91 令牌，2 页面，例外 `X-01` 命中 | `round2/after/spec-check.log` |
| 产品验证器：浏览页 | ok=true，10/10 检查，0 错误；完整记录 1280×800 5/10、960×640 2/10；输出 5 张截图与报告 | `round2/after/verify-browse/`、`round2/after/verify-browse.log` |
| 产品验证器：核对页 | ok=true，10/10 检查，0 错误；完整记录 1280×800 10/10、960×640 8/10；底栏不重叠 | `round2/after/verify-review/`、`round2/after/verify-review.log` |
| 批次验证器 | ok=true，22/22 检查，0 错误；失败/重试/完成/警告/样式/减弱动效全部通过 | `round2/after/verify-batch/`、`round2/after/verify-batch.log` |
| Web 正反例（Edge headless） | `npm.cmd test`（`verification/web`）exit 0；34/34 通过（18 项三项目契约 + 16 项设计规范与缺陷副本） | `round2/after/web.log`、`round2/after/web/` |
| 正常速度演示录制 | `record-demo.mjs` exit 0；生成 2 段 WebM、11 个时间线节点与 5 张关键截图；失败后人工阅读停顿 3200ms、完成后 2600ms | `round2/after/demo/`、`round2/after/demo.log` |
| WPF 示例回归 | 重新运行 `Harness.csproj` exit 0，精确断言 `Saved 07` 与 `Saved A07`，输出 3 张截图与 `result.json` | `round2/after/wpf/`、`round2/after/wpf.log` |

说明：以上结果由本轮最终代码与文档状态下的命令生成；证据日志位于忽略目录 `.amp/in/artifacts/design-spec-20261229/round2/after/`，没有改写 `final-*` 历史日志。

## 改前改后对照

所有对照图均为同尺寸、同一驱动生成；改前位于 `round2/before/`，改后位于 `round2/after/`，原始目录仍保留于 `.amp/in/artifacts/design-spec-20261229/final-*`。

- 核对页默认 1280×800：改前 `round2/before/verify-review/default-1280x800.png`，改后 `round2/after/verify-review/default-1280x800.png`。改前固定底栏压住列表，只完整露出 2 条；改后 10 条完整可见，底栏在正常流底部。
- 核对页窄窗 960×640：改前 `round2/before/verify-review/narrow-960x640.png`，改后 `round2/after/verify-review/narrow-960x640.png`。改前底栏压住首条记录底部与后续列表，首屏仅能看到 1 条记录；改后显示 8 条完整记录与底栏，无重叠。
- 局部失败 1280×800：改前 `round2/before/verify-batch/partial-1280x800.png`，改后 `round2/after/verify-batch/partial-1280x800.png`。改前大结果框之下看不到失败详情；改后单行摘要、A07 警告、08 失败原因与可重试动作都在画面内。
- 全部完成 1280×800：改前 `round2/before/verify-batch/complete-1280x800.png`，改后 `round2/after/verify-batch/complete-1280x800.png`。改前红棕边框与「尚未选择资料」占位仍在；改后中性边框、成功标题、保留的警告、底栏「已归档 2 项 / 未消除警告」与禁用「全部完成」。
- 主题范围 1280×800：改后 `round2/after/demo/topic-travel-1280x800.png` 只显示 `07/A07`，`round2/after/demo/topic-reimbursement-1280x800.png` 只显示 `08/09`；上一版没有对应主题队列截图，旧截图只能证明相同队列。
- 200% 文字与长名称：`round2/after/verify-review/text-200-1280x800.png`、`round2/after/verify-batch/complete-960x640.png`；改前对照在 `round2/before/verify-review/text-200-1280x800.png`。
- 正常速度录屏：改前 `round2/before/demo/review-partial-retry-complete.webm`（失败到重试约 43ms）与改后 `round2/after/demo/review-partial-retry-complete.webm`（失败后约 3.2 秒、完成后约 2.6 秒）；改后另有 `browse-topic-scope.webm` 与 `timeline.json` 记录 11 个状态点。产品自身没有增加阅读等待。

### 已实际查看的画面

本轮用媒体查看逐张检查了：`round2/before/verify-review/default-1280x800.png`、`round2/after/verify-review/default-1280x800.png`、改前/改后 `verify-review/narrow-960x640.png`、改前/改后 `verify-batch/partial-1280x800.png`、改前/改后 `verify-batch/complete-1280x800.png`、改后 `verify-review/text-200-1280x800.png`、改后 `verify-batch/complete-960x640.png`、改后 `demo/topic-travel-1280x800.png` 与 `demo/topic-reimbursement-1280x800.png`、改后 `wpf/prefixed.png`（A07 与 Saved A07 可见），并抽查改后正常速度录屏。观察与自动断言分开记录：画面确认紧凑产品布局、首屏记录、底栏不遮挡、失败/警告/完成文案与中性完成边框；审美、信息层级、品牌契合和真实用户是否读懂仍不由截图或断言自动判定。

## 未验证项与边界

- **没有重跑模型或盲评**：上一批封存的 12 会话评估证据（`.amp/in/artifacts/evaluation-20261228/`）保持未改，其结论只属于旧候选与旧题面；新版 4 条件 × 4 任务（16 个独立会话）的盲评材料仍只准备，见 [verification/evaluation/README.md](../verification/evaluation/README.md)，需要另行批准后执行。本轮自动化通过不能当作模型实测、触发准确率或审美改善结论。
- **正常速度视频是浏览器渲染录制**：`record-demo.mjs` 使用 headless Edge 生成 WebM，不是 OS 级屏幕录制、物理设备性能或输入延迟基准；阅读停顿由脚本制造，只用于人眼审查反馈是否可读。真实桌面录屏、触控/物理键盘与 120Hz 手感未验证。
- **归档与延迟是本地模拟**：560ms/阶段、`08` 首次失败与“未连接真实云盘”是明确标注的测试模拟；没有接真实云存储、网络抖动、权限冲突或大批量性能测试。
- **平台与缩放边界**：Web 仅在 Windows Edge headless Chromium 下验证；960×640 与 200% 根字号是仿真，不等于所有系统文字缩放、DPI 切换或移动设备；WPF 仅复跑既有夹具，未把设计规范映射到 WPF/Avalonia 新界面。
- **静态与语义边界**：`tools/design-spec.mjs` 不扫描 JavaScript 内联样式、连接后的对比度或语义角色是否用对；`verify-*` 只检查可观察契约，不判断视觉层级、品牌表达或真实用户理解。
- **交付状态**：本地未提交、未推送、未安装到业务项目；没有改外部仓库或全局设置。回退时按 [knowledge-lifecycle.md](knowledge-lifecycle.md) 与 [project-setup.md](../templates/project-setup.md) 一起恢复规范/生成物/示例/测试与证据，不单独回退规范而保留过期 CSS。

## 继续与证据路径

若评审通过，下一步是由用户另行批准后运行 16 会话盲评，或在真实业务项目中按 [project-setup.md](../templates/project-setup.md) 安装并从现有设计记录继承；本轮不自行启动模型会话、不安装到业务项目、不推送。可读证据从 `round2/after/` 与 `round2/before/` 对照，封存原件在 `.amp/in/artifacts/design-spec-20261229/final-*` 与 `.amp/in/artifacts/evaluation-20261228/`。
