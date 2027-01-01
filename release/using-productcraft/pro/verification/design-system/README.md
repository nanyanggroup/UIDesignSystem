# 拾页设计规范示例：渲染先行的排版、品牌与跨页面继承

这是「拾页 · 本地资料归档」的可运行设计规范示例。它演示先核验宿主真实字体、渲染中文排版与品牌样张并审过核对场景，再把同一套语义令牌与组件复用到资料库；也演示如何用检查器、真实浏览器、正常速度录制和缺陷副本证明约束生效。它是教学与验证夹具，不是拾页产品发布，也不是任何业务项目的验收结果。

## 规范、证据与三个可渲染文件

机器可读规范是 [design-spec.json](design-spec.json)（版本 `1.2.0`），生成的唯一令牌文件是 [tokens.css](tokens.css)，产品页面都先加载它，再加载共享的 [app.css](app.css)：

- [typography-specimen.html](typography-specimen.html) 与 [specimen.css](specimen.css)：设计前样张，展示候选核对场景、完整字阶、图形标/字标比例、云灰/白表面/深松绿色彩层级和真实长度内容。产品页不包含这些说明性注记。
- [browse.html](browse.html)（资料库）：主题侧栏直接进入对应资料的核对队列，右侧是全部资料的纵向列表；不再保留没有任务依据的横向推荐架。1280×800 完整可见 10/10 条，960×640 为 7/10 条。
- [review.html](review.html)（核对与归档）：同一页头、列表和底部归档栏；1280×800 完整显示 10/10 条，960×640 为 7/10 条；局部失败态 1280×800 为 9/10、960×640 为 6/10；长合同名与 200% 文字下仍保持可读且无根部横向溢出。产品框架外的 [demo-note](review.html) 才显示本地模拟说明，产品内部不放教学或模拟告示。

两页共享同一套语义色彩、真实可用字重、中英文字体栈、字阶/行高、4px 基准间距、圆角/阴影/z-index、图标、按钮、焦点、动效令牌和添加弹窗组件。

## 真实字体与品牌比例（以 CDP 实测为准）

2026-12-30 的本机 Edge CDP `CSS.getPlatformFontsForNode` 复核：Noto Sans SC 实际提供 `Regular / Medium / Bold`，`Microsoft YaHei UI` 只有 `Light / Regular / Bold`。上一版把标题、字标与弹窗标题放进 `Iowan Old Style / Palatino Linotype / Noto Serif SC`，中文字符实际落到 `Noto Serif SC`；`Microsoft YaHei UI` 的 `500/600` 实际落成 Regular/Bold，导致“满屏宋体、字重与字号不分、字标与页标题同级”。当前样张和两页使用：

| 角色 | 字号 / 行高 | 字重 | 实际渲染字体（本机） |
| --- | --- | --- | --- |
| 页标题 | 28 / 36 | 700 | Noto Sans SC Bold |
| 字标 | 18 / 24 | 700 | Noto Sans SC Bold；拉丁优先 Segoe UI Variable Display |
| 资料名 | 15 / 22 | 500 | Noto Sans SC Medium |
| 正文 / 输入 | 14 / 22 | 400 | Noto Sans SC Regular；拉丁 Segoe UI Variable Text |
| 标签 / 按钮 | 13 / 18 | 500；主按钮 700 | Noto Sans SC Medium / Bold |
| 辅助元数据 | 12 / 17 | 400 | Noto Sans SC Regular + Segoe UI Variable Text |
| 状态 | 12 / 17 | 500 | Noto Sans SC Medium |
| 编号 / 数字 | 13 / 18 | 500 | Segoe UI Variable Text SemiBold；中文回退 Noto Sans SC，启用 tabular-nums |

图形标 28×28 px（内形 17 px）、字标 18 px、间距 8 px、页标题 28 px；实测比例：图形标/字标 `1.56`、图形标/页标题 `1.00`、页标题/字标 `1.56`。品牌安静地待在页头，第一眼落在「待核对资料」和资料行，下一步由底栏主操作或行内选择给出。字体栈保留 `Microsoft YaHei UI / PingFang SC / sans-serif` 降级；换机器后必须重新用 CDP 核对实际字面，不能假定 Noto Sans SC 一定预装。

## 第一眼、分组与列表行

- 页头只保留品牌、两个文字导航项；导航当前项用轻背景而不是全站胶囊描边。页面层的模拟说明移出 `.app-frame`，放在产品画面下方。
- 核对页顶部先看到 28 px 页标题与范围（`全部资料 · 10 项`），右侧是搜索与添加资料；主体是一张白色列表表面，行间用 1 px 细分隔线，不再每条资料重复一张等权描边卡片。
- 每行从左到右对齐：勾选框、编号列、上下两行的名称/元数据、右对齐状态列。元数据独立成行，不再和长合同名挤在同一基线。状态色只用于状态：失败行浅红底与红色原因，警告行琥珀色，成功行绿色，选中行浅松绿底。
- 局部失败时结果条只占一行摘要与一行警告；失败行保留 `08 九月报销单` 与 `失败：文件被占用`，底栏只留「待重试 1 项 / 08 九月报销单 / 重试未完成项（1）」。不重复「已成功的项不会重复处理」「已停止：1 项未完成」等解释性状态。
- 全部完成后结果条使用中性边框、成功色标题与 `未消除警告：A07 差旅补充凭证（缺少盖章页）`；底栏只显示「已归档 2 项 / 含 1 项警告」与禁用「全部完成」，行内保留 A07 警告，不出现空选择占位或重试提示。
- 资料库页的「按主题核对」侧栏把五个主题不同队列带入核对页（差旅票据 `07/A07`、报销单据 `08/09`、租房合同与押金 `10/11`、家电保修与发票 `12/13`、体检与就诊记录 `14/15`）；「查看全部」恢复全部 10 项，且不自动勾选。

## 动效与真实/模拟边界

1. **立即输入反馈**：勾选/取消、计数、明细、主按钮标签同步更新；连点 5 次立即落在最后意图，不依赖定时器或过渡结束回调。
2. **对象连续**：资料始终留在列表原位；处理中行只显示简短的「处理中」，底栏显示 `读取本地文件 → 校验附件完整性 → 写入归档包` 阶段名与不定性线段，不显示百分比。
3. **失败与恢复**：`08` 首次模拟「文件被占用」失败；重试只处理 `08`（`data-attempts` 1 → 2），A07 保持 attempts 1 与警告。可访问 live region 宣布完成，不重复显示在视觉层。
4. **减弱动效**：`prefers-reduced-motion: reduce` 下过渡与进度线动画为 `none`，阶段文字与即时状态仍更新。

**真实与模拟**：点击、键盘、输入、焦点、弹窗和浏览器计时器是真实交互；归档服务、560ms 阶段、`08` 首次失败与不连接真实云盘是明确标注的本地模拟，说明放在产品画面外层。产品没有人为阅读延迟；演示录制的阅读停顿只在脚本里。

## 如何检查、录制与复现

在仓库根目录运行：

```powershell
node tools/design-spec.mjs check --spec verification/design-system/design-spec.json --root verification/design-system
node verification/evaluation/verify-typography.mjs --root verification/design-system --page review.html --out evidence/your-new-type-review
node verification/evaluation/verify-typography.mjs --root verification/design-system --page browse.html --out evidence/your-new-type-browse
node verification/evaluation/verify-product.mjs --root verification/design-system --page browse.html --out evidence/your-new-browse-dir
node verification/evaluation/verify-product.mjs --root verification/design-system --page review.html --out evidence/your-new-review-dir
node verification/evaluation/verify-batch.mjs --root verification/design-system --page review.html --out evidence/your-new-batch-dir
node verification/design-system/record-demo.mjs --out evidence/your-new-demo-dir
npm.cmd --prefix verification/web test
```

安装到项目后相应路径是 `tools/design-spec.mjs`、`verification/evaluation/...`、`verification/design-system/...`。`verify-typography` 用 Edge CDP 实际字体与几何检查 8 项（非衬线真实中文字体、字号层级、字重层级、标志/字标/标题比例、名称/元数据分层、页面/console/外部请求），并输出 1280×800 与品牌/标题/列表原比例局部截图；`verify-product` 输出 10 项检查（含无结果时显示空态并隐藏空列表容器，不残留空框）与 1280/960/200%/添加/无结果截图；`verify-batch` 输出 22 项状态检查；`record-demo.mjs` 输出 2 段正常速度 WebM、5 张关键截图与 `timeline.json`（失败后停留约 3.2 秒、完成后约 2.6 秒，停顿只在脚本）。独立模型会话或盲评仍需另行批准，这些运行结果不能当作模型实测。

## 如何继承、修改与检测违规

- **设计前样张**：新建或重设计界面时先按 [templates/typography-specimen.md](../../templates/typography-specimen.md) 渲染真实长度样张，用 CDP 核对实际字体、字面与尺寸，审过一个核对场景后再改页面并复用到资料库。不要把令牌数量或首屏行数当作设计验收。
- **继承与传播**：新页面只加载共享 `tokens.css` 与 `app.css`，不重选风格。测试中修改 `color.brand` 与 `color.action` 后重新 `emit`，断言资料库与核对页的品牌标颜色及核对页主按钮计算样式同时更新；只改规范不重新生成会被 `Generated stylesheet is stale` 拒绝。
- **精确例外**：当前示例没有例外；新增例外必须精确到文件、选择器、属性、值、原因、范围与复核时机，未命中或值不匹配都会失败。
- **静态与渲染检查**：检查器扫描共享 CSS 与声明页面的内联样式，拒绝原始颜色、字体/字号/字重/行高/字距、间距、圆角、阴影、z-index、动效、图标与焦点值；`verify-typography` 进一步读取真实用于字形的字体与实测尺寸。两者都不判断审美、品牌契合、真实用户理解或正常速度手感，仍需人工查看截图与录屏。
- **缺陷副本**：`verification/web/design-system.spec.mjs` 用 15 个缺陷副本分别拒绝窄窗裁切、200% 文字无效、演示控件、添加不新增、筛选清除不恢复、无结果时空列表残留边框、固定底栏遮挡、警告重复计数、全成功保留重试提示、完成态空占位、完成态复用主动作色边框、衬线字体回退、字阶/字重塌缩、标志/字标压过页标题、名称与元数据被强制并到同一行；正确副本同时通过，避免一刀切误杀。

自动化检查只断言可观察契约；审美、信息层级、品牌调性与真实用户理解仍留给人工评审。

## 历史记录摘要

以下文件名仅标识来源，原件不随包分发。请在目标环境重新实测。

- U-02（font-render-probe.json）：2026-12-30 实测：标题/字标实际为 Noto Serif SC；YaHei UI 500/600 实际落到 Regular/Bold
- P-02（font-probe-results.json）：2026-12-30 本机字体探针：families × 300/400/500/600/700 的实际 postscript 名与回退
- PR-01（review-1280x800.png）：2026-12-30 preview.3 复现：主题旁栏/推荐架与核对任务无直接关系，行内信息拥挤
- PR-02（finance-archive-retrospective.md）：队列、归档包与底部操作坞示例：取消全选不等于清空队列；错误/恢复保留在行内
- PR-02（review-1280x800.png）：2026-12-30 preview.3 复现：页头模拟说明与底栏重复解释文案占据视觉层级
- PR-03（font-render-probe.json）：2026-12-30 CDP 复现：标题/字标 Noto Serif SC；YaHei UI 500/600 落到 Regular/Bold；字标与页标题同为 24px 600
- PR-04（font-render-probe.json）：2026-12-30 CDP 复现：brand__mark 40px 盒内文字 13px；brand__name 与 section-title 均 24px/600 Noto Serif SC；行名称 16/600
