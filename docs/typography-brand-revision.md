# 排版、品牌与真实渲染修订

本轮响应用户对 `1.1.0-preview.3` 的否决：第一眼不对、整屏宋体、字重字号不分、等权描边卡片、说明性文案过多、标志与标题主次不清、页面缺少质感。工作区仍是未提交、未推送、未安装到业务项目的本地候选，版本升到 `1.1.0-preview.4`，示例设计规范升到 `1.2.0`；没有重跑模型或盲评，没有改动外部仓库、业务项目或全局设置，原有 `final-*`、`round2/` 证据、已封存评估材料与 35 份原件都保留。上一轮记录见 [设计规范产品级修订](design-spec-revision.md)。

收尾复查发现无结果画面里空 `<ul class="doc-list">` 仍渲染 2px 边框细线；已在共享 `app.css` 加 `.doc-list:empty { display: none; }`，`verify-product` 的 `filter-recovery` 新增「空列表不渲染空框」断言，并补一条缺陷副本；最终检查全部重跑到 `round3/after-fix/`，原 `round3/after/` 作为修正前证据保留。

## 先在 preview.3 上复现

2026-12-30 在未改页面前用 Edge CDP `CSS.getPlatformFontsForNode` 读取关键节点真实使用的字形字体及计算样式，保存为 `.amp/in/artifacts/design-spec-20261229/round3/before/font-render-probe.json`，并把 preview.3 源文件、截图与局部裁图保存到 `round3/before/`。本机安装的字体包含 Noto Sans SC（Regular/Medium/Bold/Light 等）与 Microsoft YaHei UI（Light/Regular/Bold），所以问题不是机器缺中文字体。

| 角色 | 计算字号 / 行高 / 字重 | preview.3 实际使用字体（CDP） | 观察 |
| --- | --- | --- | --- |
| 品牌图形标「拾」 | 13px / 18.85px / 600，40×40 盒 | Noto Serif SC SemiBold | 字形只占盒高约 32.5%，像小徽章，不是清晰图形标 |
| 字标「拾页」 | 24px / 30.72px / 600 | Noto Serif SC SemiBold | 与页标题、弹窗标题同字号同字重，主次消失 |
| 页标题「待核对资料」 | 24px / 30.72px / 600 | Noto Serif SC SemiBold | 与字标同号，首屏没有更高的显示层级 |
| 弹窗标题「添加资料」 | 24px / 30.72px / 600 | Noto Serif SC SemiBold | 同样落回衬线，层级与页标题相同 |
| 导航「核对」「资料库」 | 14px / 18.9px / 600 | Microsoft YaHei UI Bold | 只有 Regular/Bold 两个真实字重 |
| 资料编号 `07` | 14px / 18.9px / 600 | Microsoft YaHei UI Bold | 与资料名只差 2px，均显粗 |
| 资料名「七月差旅票据」 | 16px / 26.4px / 600 | Microsoft YaHei UI Bold | 所有文件名都加粗，和元数据挤在同一行 |
| 辅助元数据「票据 · 共 8 页」 | 13px / 18.85px / 500 | Microsoft YaHei UI Regular | 声明的 500 实际落到 Regular |
| 底栏计数 / 归档按钮 | 14px / 18.9px / 600 | Microsoft YaHei UI Bold | 与标签、行标题层级接近 |

**已证实的根因：**

1. **展示栈让中文回退到 Noto Serif SC。** 旧规范把标题/字标/图形标/弹窗标题设为 `"Iowan Old Style", "Palatino Linotype", "Noto Serif SC", serif`。Iowan 不在本机，Palatino Linotype 只有拉丁字形，中文字符因此落到 Noto Serif SC（系统已安装）。这不是“CSS 写错字体名”的表面问题，而是字体回退链把全部品牌与标题角色变成衬线；只检查 CSS 字体栈无法发现。
2. **声明的 500/600 在 Microsoft YaHei UI 上不存在。** 本机 CDP 探针（`round3/before/font-probe-results.json`）显示该字体 300/400 为 Light/Regular，500 落到 Regular，600/700 都落到 Bold。旧页面大量用 500/600，实际只剩 400 与 700 两级，却以 13/14/16/24 的近似字号承载全部层级，导致“字重、字号都不分”。
3. **品牌与页标题同层，图形标过小。** 字标、页标题、弹窗标题同为 24/600 衬线；图形标盒 40px 但内字只有 13px，图形标与字标、页标题的光学比例没有定义。
4. **等权描边卡片与单行混排。** 每条资料都有相同的 1px 边框、底色、圆角和阴影；名称与元数据在同一个基线上以 8px 间距拼接，长合同名和辅助信息挤成一串，十行没有主次和分组。
5. **产品界面混入说明与重复状态。** 页头有「本地示例 · 未连接真实云盘」，弹窗有说明，底栏同时出现失败摘要、已停止状态、「已成功的项不会重复处理」等重复文案；资料库的横向推荐架没有用户任务依据。

截图复核：`round3/before/review-1280x800.png`、`review-960x640.png`、`browse-1280x800.png` 与 `crop-brand-1x.png`、`crop-list-1x.png`。观察结果与 CDP 数值一致：第一眼先看到页头衬线字标和等权卡片，看不到明确的主对象。

## 对照依据与设计前样张

**可核实的平台与产品参考（2026-12-30 查阅）：**

- [Apple HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)：通过字重、字号与颜色建立层级，尽量减少字族混用，优先系统字体并支持文字缩放。
- [Apple HIG Lists and Tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)：文本密集内容用行式列表/表格扫描与比较，选择反馈要清楚。
- [Windows Typography](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography)：Windows 11 字阶 12/16 caption、14/20 body、28/36 title；默认左对齐；非拉丁脚本使用对应平台 UI 字体，并明确列出 `Microsoft YaHei UI` 只有 Regular/Bold/Light。
- [Fluent 2 Typography](https://fluent2.microsoft.design/typography)：Segoe UI Variable 的字阶、强弱角色与基线对齐。
- [Things](https://culturedcode.com/things/) 与 [Bear](https://bear.app/) 官方页面：作为成熟消费级桌面工具参考，前者强调克制列表与清晰主次，后者展示标签侧栏与不抢内容的简洁界面。没有复制其品牌、字体文件、插画或布局；只用于判断行式密度与界面克制程度。

**样张先于页面。** 在修改任何产品页前先建立 [typography-specimen.html](../verification/design-system/typography-specimen.html) 与 [specimen.css](../verification/design-system/specimen.css)，渲染真实长度的 10 条资料（含长合同名、金额、日期、编号 `A07`/`08`）、默认/部分完成状态、字阶、图形标与字标。样张首屏明确写出并演示：第一眼是「待核对资料」和资料行，下一步是重试未完成项、勾选资料或搜索/添加；品牌、导航与说明都退到次要层。先审过样张的核对场景，再把共享样式落到实际核对页，最后才复用到资料库页。样张最终截图：`round3/after/specimen/specimen-1280x800.png` 与 `specimen-full-1280.png`。

### 本项目确定的排版与品牌规则

- **字体栈**：`--font-ui: "Segoe UI Variable Text", "Segoe UI", "Noto Sans SC", "Microsoft YaHei UI", "PingFang SC", sans-serif`；`--font-display` 使用 Segoe UI Variable Display + Noto Sans SC；`--font-numeric` 同 UI 栈并启用 `tabular-nums`。不再包含 Noto Serif SC / Palatino / Iowan。
- **只使用宿主真实字重**：Noto Sans SC 的 Regular 400、Medium 500、Bold 700；规范中不出现 600，根回归测试静态拒绝任何 600 角色权重，CDP 再核对实际 postscript 名。
- **字阶（px / 行高 / 字重）**：页标题 28/36 700；分区与弹窗标题 20/28 700；字标 18/24 700；资料名 15/22 500；正文与输入 14/22 400；标签/按钮 13/18 500，主按钮 13/18 700；辅助元数据 12/17 400；状态 12/17 500；编号与计数 13/18 500（强调 700）并使用等宽数字。对照 Windows 11 的 14/20 正文、12/16 caption、28/36 title，并针对中文行高略放宽。
- **图形标与字标**：图形标为 28×28 px 圆角方形内的页面/折角线性图形，内形 17px；字标 18/24 700；锁定间距 8px；页标题 28/36 700。实测比例：图形标/字标 1.56，图形标/页标题 1.00，页标题/字标 1.56；字标不高于页标题的 80%，图形标不超过页标题的 115%（由 `verify-typography` 检查）。
- **色彩层级**：冷灰纸底 `#F4F6F3`、纯白表面 `#FFFFFF`、深墨正文 `#1B2521`、次要文字 `#56645E`、细边 `#E9EDE9`、常规边 `#DDE3DE`、强边 `#C5CEC8`、深松绿品牌 `#1D5B4E`、主操作 `#1F5A4E`、焦点 `#2B6F95`，状态色 success `#23684B` / warning `#84560F` / danger `#AF3C30` 与对应浅色状态底。大量文字组合在白色与浅色底上保持 4.5:1 以上；实际对比/透明度组合尚未全量审计。
- **分组与对齐**：所有资料放在一个白底、细边、轻阴影的列表表面，行间 1px 细分隔线；每行 52px 最小高度、16px 横向内边距，`勾选框 20px / 编号列 40px / 名称与元数据列 / 右侧状态列` 共用对齐线。资料名 15/22 500 在上，辅助信息 12/17 400 在下，状态 12/17 500 右对齐；长名称自然换行、元数据不与其挤在同一基线。
- **控件与主操作**：按钮 40px，次级/搜索 36px，圆角 6px（列表 10px、弹窗 14px），不再全站胶囊；每个视图仅底栏或工具栏一处主色实心主按钮。焦点环 2px、偏移 2px。
- **文案与模拟边界**：删除页头模拟告示、弹窗说明、底栏重复状态与「已成功的项不会重复处理」等解释；处理中行只显示简短「处理中」，阶段名只在底栏出现；完成态由结果条保留「未消除警告」细节，底栏只留「已归档 2 项 / 含 1 项警告」与禁用「全部完成」，可访问 live region 承担完成播报。模拟说明移到 `.app-frame` 之外的产品画面下方。
- **移除推荐架**：资料库改为「按主题核对」侧栏 + 全部资料纵向列表，主题链接仍把不同队列带入核对页（差旅 `07/A07`、报销 `08/09`，可查看全部）；没有任务依据的横向推荐架、卡片和横向键盘控制全部删除。

## 实际改动

- **示例与令牌**：`design-spec.json` 升级到 1.2.0（128 个令牌，0 例外），新增 U-02（先渲染排版/品牌样张并以真实渲染核验）、P-02（Windows 真实字重与 CDP 核验）、PR-03（字阶/品牌/色彩）、PR-04（单表面分组/对齐/图形标比例），改写 PR-01（资料库侧栏，无推荐架）与 PR-02（精简文案、模拟说明外移、完成与警告）；重新生成 `tokens.css`。
- **共享样式与页面**：重写 `app.css` 为真实字体栈、冷灰/白/深松绿表面、单表面列表、紧凑结果条、正常流底栏、无胶囊按钮与重新设计的添加弹窗；重写 `review.html`/`review.js`、`browse.html`/`browse.js`，保留所有原有操作（选择/计数/归档/失败只重试失败项/减弱动效/添加弹窗/筛选/清除/主题范围）与测试钩子；状态行拆到 label 外避免网格挤压，完成播报使用不占视觉的 live region。
- **设计前样张**：新增 `verification/design-system/typography-specimen.html` 与 `specimen.css`，声明进入 `design-spec.json` 的页面列表并加载同一 `tokens.css`/`app.css`。
- **可复用方法与模板**：新增 [typography-specimen 模板](../templates/typography-specimen.md) 与 [排版与品牌方法](../skills/building-interface-systems/references/typography-and-brand.md)；更新 `templates/design-spec.md`、`templates/acceptance.md`、`templates/AGENTS.md`、`templates/project-setup.md`、`templates/knowledge-change.md`、`templates/typography-specimen.md`、`skills/shaping-products` 产品定义参考、`skills/exploring-design-directions`、`skills/building-interface-systems`、`skills/refining-interface-copy`、`skills/verifying-product-interfaces` 与入口 `using-productcraft`；更新根 README、示例 README、validation README、web/evaluation README 与知识生命周期。入口仍保持 33 行/约 4.2KB，六技能入口均在预算内，没有拼接外部提示词。
- **真实渲染回归**：新增 `verification/evaluation/verify-typography.mjs`，用 Edge CDP 读取真实用于字形的字体，检查 `actual-cjk-fonts`（拒绝衬线/宋体回退）、`type-scale`（标题/字标/资料名/元数据层级）、`weight-tiers`（计算字重至少两级且标题强于元数据）、`brand-ratio`（图形标/字标/标题比例）、`row-stack`（名称与元数据上下分层且左对齐）、页面/console/外部请求，并保存原比例品牌/标题/列表局部截图。`verify-batch.mjs` 适配精简文案、live 状态和完成态警告；`record-demo.mjs` 改为从资料库主题侧栏进入范围；分发校验把新模板、方法参考、样张、样式与验证器列为必需资源。
- **无结果空列表修正**：共享 `app.css` 加 `.doc-list:empty { display: none; }`；`verify-product` 的 `filter-recovery` 测量空 `[data-doc-list]` 的实际渲染高度，大于 0.5px 即失败；`design-system.spec.mjs` 增加对应缺陷副本（追加 `.doc-list:empty { display: block; }`），干净页保持 10/10。
- **测试与反例**：`verification/web/design-system.spec.mjs` 现为 22 项，包含 15 个缺陷副本（原 10 个 + 字体回退、字阶/字重坍缩、标志/字标压标题、名称/元数据挤一行、无结果空列表残留边框）；`tests/design-spec.test.mjs` 增加无 Noto Serif、无 600 角色权重、新令牌与零例外断言。

## 实际验证结果

证据根目录：`.amp/in/artifacts/design-spec-20261229/round3/`。`before/` 保留 preview.3 源文件、完整字体探针、截图与裁图；`after/` 保留首轮修正前证据（无结果截图仍带空列表细线）；`after-fix/` 保留修正空列表后的最终重跑截图、报告、局部裁图、录屏与日志。原始 `round2/` 与 `final-*` 未改写。

| 检查 | 本轮实际结果 | 证据 |
| --- | --- | --- |
| 分发、链接、语法与 35 份原件 | `npm.cmd run check` exit 0；140 文件、240 链接、59 个共享资源引用、0 错误 | `round3/after-fix/check.log` |
| Node 回归 | `npm.cmd test` exit 0；30/30（design-spec 8 项 + 安装/工程 22 项） | `round3/after-fix/node-test.log` |
| 规范检查 | `node tools/design-spec.mjs check ...` ok=true；128 令牌、3 个声明页、0 例外 | `round3/after-fix/spec-check.log` |
| 排版/品牌 CDP 检查（核对页/资料库） | 各 8/8、0 错误；实际中文 Noto Sans SC（Regular/Medium/Bold）；标题 28/700、字标 18/700、资料名 15/500、元数据 12/400；图形标 28px；名称/元数据分层坐标通过 | `round3/after-fix/typography-review/`、`typography-browse/`、两份 `typography-report.json`、对应 `.log` |
| 产品验证器 | review 10/10、browse 10/10，0 错误；1280×800 均 10/10 完整记录，960×640 均 7/10；200% 文字实际放大且无根部横向溢出；无结果时 `filter-recovery` 确认空 `[data-doc-list]` 不渲染空框；添加/筛选恢复通过 | `round3/after-fix/verify-review/`、`verify-browse/` 与报告、`.log` |
| 批次验证器 | 22/22，0 错误；失败行 08 在 1280/960 完整可见；局部失败 1280 9/10、960 6/10；完成态 960 6/10；A07 attempts 1、08 1→2；完成边框 `rgb(233,237,233)` 与 action `rgb(31,90,78)` 不同；减弱动效 0 动画 | `round3/after-fix/verify-batch/`、`report.json`、`.log` |
| Web 正反例（Edge headless） | `npm.cmd test`（`verification/web`）exit 0；40/40 通过（18 项三项目契约 + 22 项 design-system；22 项中 15 个缺陷副本，含 5 个新增排版/空列表反例） | `round3/after-fix/web.log`、`round3/after-fix/web/` |
| 正常速度演示 | `record-demo.mjs` exit 0；2 段 WebM、11 个时间线节点、5 张关键截图；失败后阅读停顿 3200ms、完成后 2600ms；主题链接进入 `主题：差旅票据 · 2 项` / `主题：报销单据 · 2 项` | `round3/after-fix/demo/`、`timeline.json`、`round3/after-fix/demo.log` |
| WPF 示例回归 | `Harness.csproj` exit 0，精确断言 `Saved 07` / `Saved A07`，输出 3 张截图 | `round3/after-fix/wpf/`、`round3/after-fix/wpf.log` |

**新反例验证实际拦截：** 字体令牌改成 Noto Serif SC 并重新生成后，`actual-cjk-fonts` 报 `serif/legacy fallback Noto Serif SC`；标题/字标/名称/元数据强制 14px/400 后，`type-scale`、`weight-tiers`、`brand-ratio` 同时失败；图形标 64px、字标 32px 后，`brand-ratio` 报 `overshadows page title 28px`；名称/元数据改为横排后，`row-stack` 报元数据与名称重叠且左边缘不对齐。对应测试全部通过，干净页面同时保持通过。无结果时保留空列表边框（追加 `.doc-list:empty { display: block; }`）后，`filter-recovery` 报 `empty [data-doc-list] still renders a 2.0px frame when no rows match`；修正前页面在加入该断言时同样被拒绝（实测报告 2.0px 空框），修正后干净页 review/browse 均 10/10，对应缺陷副本通过。

**已实际查看的画面：** 改前 `round3/before/review-1280x800.png`、`review-960x640.png`、`crop-brand-1x.png`、`crop-list-1x.png`；改后 `round3/after/verify-review/default-1280x800.png`、`narrow-960x640.png`、`text-200-1280x800.png`、`verify-browse/default-1280x800.png`、`text-200-1280x800.png`、`verify-batch/partial-1280x800.png`、`partial-960x640.png`、`complete-1280x800.png`、`complete-960x640.png`、`review-dialog-1280x800.png`、`specimen/specimen-1280x800.png`、`specimen/specimen-full-1280.png`、`typography-review/crop-brand-1x.png`、`crop-list-1x.png`、`typography-browse/crop-title-controls-1x.png`、`wpf/prefixed.png`，并抽查了改后正常速度录屏 `demo/review-partial-retry-complete.webm`。观察：首屏不再满屏宋体，标题 28/700 与字标 18/700 主次清楚；列表是单表面细线分组，资料名与元数据分层，失败与警告状态色克制；200% 下标题/搜索/按钮/行按比例放大且无横向溢出；弹窗标题、标签、输入和按钮层级一致；录屏中失败摘要保留约 3.2 秒可读。修正空列表后的最终无结果画面 `round3/after-fix/verify-review/no-results-1280x800.png` 与 `round3/after-fix/verify-browse/no-results-1280x800.png` 已重新实际查看：空态条下方的 2px 残留细线已消失，空态文案与「清除筛选」保留，页面其余部分无变化。主观审美、品牌调性与真实用户理解仍不能由这些截图替代。

## 未验证项与边界

- **没有重跑模型或盲评。** 旧候选 12 会话封存证据（`.amp/in/artifacts/evaluation-20261228/`）未动且仅对应旧题面；新版 4 条件 × 4 任务 16 会话材料仍只准备，需另行批准。本轮自动化通过、介质查看与截图不能证明模型会产出同样质量的排版。
- **字体依赖宿主。** 本机有 Noto Sans SC；未打包字体文件。若目标机器缺少它，回退到 Microsoft YaHei UI 时 500 会变成 Regular、700 仍为 Bold，必须在该宿主机重新用 CDP 核对实际字体/字重，不能假定结果一致。WPF 仅回归既有夹具，未将新字阶映射到 WPF 控件或 Avalonia。
- **平台覆盖有限。** 只在 Windows Edge headless 与 1280×800/960×640/200% 根字号下验证；未测 Firefox/Safari、触控/物理键盘、IME、系统 DPI 缩放、移动设备、真实屏幕阅读器或 OS 级屏幕录制。正常速度 WebM 是浏览器渲染录制，560ms 阶段/首次失败是本地模拟。
- **视觉判断保留人工。** CDP 只能证明实际字体、字阶、权重、标志比例和行分层；色彩平衡、整体质感、品牌契合、第一眼主观吸引力、真实阅读速度和正常速度手感仍需人工审查；当前色彩对比仅做定点核算，未审计全部透明度/材质组合。
- **交付状态。** 本地未提交、未推送、未安装到业务项目；未修改外部仓库或全局安装。

## 继续与证据

完整证据从 `round3/after-fix/`、`round3/after/` 与 `round3/before/` 对照（`after-fix/` 为修正空列表后的最终重跑，`after/` 保留修正前首轮），原始件在 `.amp/in/artifacts/design-spec-20261229/final-*`、`round2/` 与 `.amp/in/artifacts/evaluation-20261228/`。新增知识已写入模板、Skills 与回归，但未提升为跨项目通用默认；若要把它用于真实业务项目，需按 `templates/project-setup.md` 接入并在目标宿主重新核对字体与视觉，再按 `docs/knowledge-lifecycle.md` 记录证据与回退。
