这是结合**跨平台一线调研**与你们 AutoMatePro 项目[**金蝶单据与附件归档验证**](https://ampcode.com/threads/T-01a26fae-ca17-7681-a803-3726309a921c) 真实落地复盘后，沉淀而成的团队设计库总纲。你可以直接把它当作团队后续所有商用 C 端桌面端与 B 端工作台的**设计思想、参考来源、工程规范与提示词模板库**。

---

## 一、先回答核心疑问：那次质变，到底是靠“换模型”还是靠“提示词”？

查阅了 `T-01a26fae-ca17-7681-a803-3726309a921c` 的完整日志与模型切换记录后，结论非常清晰：**两者同时发力，且分工极其明确——提示词定了“方向、材质和硬边界”，高阶模型（从** **`gpt-6.2-sol`** **切换至** **`openai/gpt-6.3-astra`****\*\***）补齐了“工程架构自洽、跨技术栈转译和边界状态自觉”。\*\*

| 维度 | 明显来自「提示词硬约束」的功劳 | 明显来自「高阶模型（gpt-6.3-astra）」的自主补全 |
| --- | --- | --- |
| **视觉与材质** | 深松绿浅灰渐变画布、同色相描边与双层柔影、同心圆角、右侧归档包深松绿径向光晕与顶部内高光、无框绿色行内模板胶囊 + 磨砂浮层、清理“演示模式”杂音 | 提示词给的是 Web/CSS/Framer Motion 语法，模型自主在 **Avalonia 11 (.NET 8)** 中用 `VisualBrush` 低分辨率一次性快照模拟静态磨砂（避免掉帧），手写 `LayoutUpdated` + 幽灵节点实现 FLIP 重排 |
| **动效与交互** | 按压 75–80ms 回弹、SVG 描边复选框、数字滚动、进度流光、封箱+光环扩散（410ms）、失败行抖动+行内重试、不锁点击、浮层穿透、接入系统减弱动效 | 自主抽象出 `ArchiveWindow.Motion.cs`（`_frames` 字典 + `RequestAnimationFrame`），实现**单节点单时间线、反向操作直接从当前显示值无缝接管**，彻底消灭动画打架 |
| **空白态与边界态** | 提示词只提醒了覆盖多状态与不留死胡同 | 在你只说“再优化一下空白状态”和“加点灵动动效”的情况下，模型自主拆出了 **未配置 / 空队列 / 已有队列但零选中 / 打包项全关** 4 种易混状态；纯代码手绘分层矢量文件夹插画（可点、可悬停开合、4.2s 待机呼吸、隐藏即停）；右侧做成随底栏勾选项实时联动的“三类文件预览” |
| **验收闭环** | 提示词要求真机检查 5 个关键态、基线对齐与可打断 | 自主搭了独立 Windows 测试宿主，驱动真实鼠标与快捷键、`PrintWindow` 抓帧、ffmpeg 合成 `flow.mp4` / `hover.gif` / `idle.gif`、统计帧间隔（中位 17.1ms / P95 33.4ms），并诚实标注未实测边界 |

**一句话复盘结论**：

- **好模型 + 烂提示词（或没视觉靶子）** → 依然会做出结构合理但审美平庸、满屏教学旁白的界面。
- **弱模型 + 好提示词** → 写不出可打断的单一时间线动效引擎，也想不到把空状态做成“品牌插画 + 快捷键入口 + 实时结果预览”的五合一设计。
- **黄金组合** = **先定骨架与视觉靶子 + 给足量化材质与动效约束提示词 + 用高阶模型实现复杂交互/原生跨栈转译 + 实机截图/录屏验收**。

---

## 二、团队设计思想（6 条第一性原则）

结合 Vercel、Linear、Emil Kowalski、Rauno Freiberg、Impeccable 与你们「财务归档台」的踩坑复盘，沉淀为团队 6 条铁律：

1. **交互的第一性原则是“连锁反应”（跨区域反馈）** 交互不是加特效，而是“**我在这里点一下，别的地方跟着动**”。每个动作都应写成 `操作 → 数据变化 → 别处的可见反馈`（例如：勾选单据 → 行变浅绿 + 右侧计数滚动 + 目录 FLIP 重排 + 归档盒微动）。去掉动画后用户依然能清晰感知变化，才值得加动画。
2. **先定产品双轨，绝不混用审美**
  - **商用 C 端 / 专业桌面软件**（如财务归档台、CleanMyMac 方向）：目标是“第一眼愿意付费 + 每天顺手”，必须有**同色相品牌画布、物理微高光厚度、一个核心视觉焦点（Signature Focal Point）**，以及完成态的情绪反馈。
  - **内部 B 端高密度操作台**：目标是“工具隐身于任务中”（Impeccable `Operate` 模式），视觉只贡献字体、色板、密度和一个克制的亮点，严禁破坏标准控件和扫描效率。
3. **单页即工作对象，把空白态做成“五合一”体验** 不要一上来放一个巨大空输入框或冷冰冰的空表格。直接进入主工作台：
  - 队列为空时隐藏空表头和 `0 / 0` 荒凉计数；
  - 用一个品牌插画同时承担**品牌识别、空白填充、点击/快捷键引导（如** **`Ctrl+N`** **键帽）、结果预期预览（底部选项即点即看右侧产物）、克制的呼吸与悬停情绪反馈**。
4. **全状态拆解，严禁把边界态混为一谈** 每个核心界面必须独立设计并验收 7 种状态：**未配置连接 / 空队列 / 已有队列但零选中 / 选项全关 / 进行中 / 混合警告或失败 / 中途取消**。绝不用“全成功封箱”掩盖单条失败，也绝不把“取消全选”退回“清空队列”。
5. **保留已认可的骨架，禁止随意推倒重来** 方向未定时，用同一批真实脱敏数据做 2–3 个低成本结构对比（且对比脚手架绝不污染页面正文）；一旦有了用户认可的视觉截图，立刻锁定“**保留什么、只改什么**”，在原骨架上逐层精修。
6. **编译通过 ≠ 界面合格，必须走实机视觉闭环** 新界面统一按七步推进：**研究参考 → 确定旅程 → 确定结构 → 状态联动 → 视觉体系 → 动效情绪 → 实机截图/录屏验收**。核心页面必须在干净的新会话做独立评审，不在写代码的同一上下文里自夸自查。

---

## 三、经核验的外部参考、开源工具与学习来源库

### 1. 必读方法论与实证来源（已核验原文）

- **大厂工程体系**：
  - Vercel：[Teaching agents product design at Vercel](https://vercel.com/blog/teaching-agents-product-design-at-vercel)（5 模式隔离：`Shape / Implement / Copy / Review / Harden` + 仓库级产品判断资产）
  - Vercel：[Web Interface Guidelines](https://vercel.com/design/guidelines) & [vercel.com/design.md](https://vercel.com/design.md)（反模板构图、眯眼/遮字测试、键盘与表单硬指标）
  - Linear：[Design is more than code](https://linear.app/now/design-is-more-than-code)（先定概念实体，再写生产代码）
  - Anthropic：[frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)（直接点名 5 种新一代 AI 审美套路）
- **一线设计工程师工艺**：
  - Emil Kowalski：[Agents with Taste](https://aiforui.dev/agents-with-taste)（动效时长、曲线、排版硬数值）
  - Rauno Freiberg：[Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design)（高频操作去入场动画、破坏性手势松手确认）
  - Jakub Krehel：[Using AI as a design engineer](https://jakub.kr/work/using-ai-as-a-design-engineer)（短精准规则 + Figma MCP + `/deslop`）
  - Benji Taylor：[Agentation](https://benji.org/agentation)（真机渲染定点批注 + 几十轮小步微调）
- **实证研究与反例警示**：
  - NN/g：[Can AI Generate Good Designs from Raw User Data?](https://www.nngroup.com/articles/raw-data-vs-synthesized-data/)（喂提炼后的洞察+建议比喂原始评论达标率高 `+8.4 pp`）
  - NN/g：[10 条可用性启发式](https://www.nngroup.com/articles/ten-usability-heuristics/) & [PACED 框架](https://www.nngroup.com/articles/disclose-ai-paced/)（满屏宣示“AI/受控”反而降低专业信任）
  - Hacker News 反例：[HN #46587284](https://news.ycombinator.com/item?id=46587284)（盲目去 AI 味导致看板和表单功能退化的真实警示）

### 2. 推荐接入的开源 Skill / 工具链

- **`ibelick/skills`****\*\***（\*\***`extract-taste`** **&** **`refine-taste`****\*\***）\*\*：[github.com/ibelick/skills](https://github.com/ibelick/skills) — 用无头浏览器实测提取参考图/网站的色板占比、字体、圆角与动效，生成 Shadow DOM 代码画布并强制画一个“跨品类新组件切片”验证迁移。
- **`pbakaus/impeccable`**：[github.com/pbakaus/impeccable](https://github.com/pbakaus/impeccable) — 24 条精准设计指令 + 63 条 Rust 静态 AI Slop 检测 Hook + 双盲独立子代理评审 + B 端 `operate.md`。
- **`emilkowalski/skills`**：[github.com/emilkowalski/skills](https://github.com/emilkowalski/skills) — `interrupt-ui`（7 项打断测试协议）+ `review-animations` + `learn-taste`。
- **`jakubkrehel/skills`**：[github.com/jakubkrehel/skills](https://github.com/jakubkrehel/skills) — `better-writing`（UX 文案清洗）+ `variant`（真实页面 `?__variant` 三方案对比）+ `state-machine`。
- **`Vercel Web Interface Guidelines`**：`npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`。
- **代码架构去味**：[deterministic-machines/deslop-please](https://github.com/deterministic-machines/deslop-please)（浅封装/字段泄漏检测）与 [peteromallet/desloppify](https://github.com/peteromallet/desloppify)。
- **可选参考（标明边界）**：[dinggao.design](https://dinggao.design)（同心圆角与弹簧参数指南可参考；其远程 MCP 本次测试返回 403 未验通，开源组件缺 ARIA/降动效不可直抄）；[dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)（非官方 HIG 抓取技能）。

### 3. 日常审美训练高频站点（优先看真实上线产品录屏）

- 真实流程与动效录屏：[60fps.design](https://60fps.design)、[Spotted in Prod](https://www.spottedinprod.com)、[Refero Styles](https://styles.refero.design)
- 组件模式与微交互：[The Component Gallery](https://component.gallery)、[Motion Examples](https://motion.dev/examples)、[Rauno Craft](https://rauno.me/craft/interaction-design)
- 规范与主题精调：[Vercel Guidelines](https://vercel.com/design/guidelines)、[tweakcn.com](https://tweakcn.com)

---

## 四、团队可直接复用的 4 套实战提示词模板

把这 4 套提示词存为团队常用模板，按阶段调用（**切记每次只跑一个阶段，不要混在一起**）：

### 模板 1：新界面立项与交互定型（Shape 阶段）

```markdown
现在处于 Shape 阶段，先不要写最终样式代码。
请基于这个业务场景，输出极简的交互与状态规格：
1. 核心工作对象是什么？如何做到启动即进入工作台（不做丑陋的独立大输入框首屏）？
2. 列出核心的「操作 → 数据变化 → 跨区域可见反馈」连锁反应表。
3. 拆解 7 种边界态的处理方式：未配置、空队列、已有队列但零选中、选项全关、进行中、混合警告/失败、中途取消。
4. 明确哪些高频操作放首屏（同一行主按钮 ≤ 3 个），哪些低频操作收进二级菜单或锚定浮层。
请先与我确认这份规格，确认后再进入视觉与实现。
```

### 模板 2：商用 C 端桌面软件材质 + 全链路连贯动效精修（已验证的高效模板）

```markdown
请保留当前截图已确认的整体布局骨架与核心业务功能（不要推倒重来，不要改成灰白 B 端后台风），按商用 C 端桌面软件标准做视觉材质精修与全链路连贯动效升级：

1. 品牌材质与排版：
   - 用带极微弱品牌色相的浅色渐变画布托起纯白卡片，配低透明度同色相描边与双层柔影；严格遵守同心圆角公式 R_outer = R_inner + Padding。
   - 核心视觉焦点卡加入径向柔光与顶部物理内高光；主按钮与品牌图标加细腻微立体渐变。
   - 表格行内选择器去原生灰框，默认无边框品牌色文本 + 淡箭头，悬停显柔色胶囊，点击弹出锚定磨砂浮层；数字/日期/单号开启 tabular-nums；所有列共享垂直基线。
   - 清理界面内所有教学旁白、原型切换说明与非正式演示杂音。

2. 全链路连贯动效与点击反馈：
   - 按压回弹 75–80ms（scale 0.96–0.97）；复选框矢量描边绘制；核心计数做数字滚动补间；列表与标签增删做 FLIP 布局重排；核心视觉焦点在状态变化时给一次克制的弹簧微动。
   - 处理中：主按钮原位切为流光进度条 + 可点击取消入口；当前处理行高亮推进 + 旋转环；右侧/焦点区同步动态进度与逐条点亮。
   - 完成与失败：纯成功触发封箱/完成成就动效（320–450ms 弹簧回弹）并切换主按钮为结果动作；单条失败触发轻抖（±4px）+ 行内重试，绝不用全成功动画掩盖部分失败。

3. 动效工程底线（原生/Web 通用）：
   - 业务状态点击瞬间生效，绝不写 isAnimating 锁死按钮；单节点单时间线，反向或连点 5 次必须从当前显示值无缝接管。
   - 只动画 transform / opacity / clip-path / SVG 描边，严禁 transition: all 和 linear；浮层退场立即释放命中并归还焦点；完整接入系统减弱动效（prefers-reduced-motion / Windows ClientAreaAnimation）。

4. 实机验收：
   - 运行真实窗口，提供默认态、浮层展开态、处理中、完成态、失败/取消态截图与关键动效录屏/拼图，验证列对齐与连点打断。
```

### 模板 3：空白状态页五合一精修（来自本次实战提炼）

```markdown
请把当前页面的空白状态页按商用桌面软件标准精修，做到“品牌感 + 引导操作 + 结果预期 + 灵动微交互”五合一：
1. 队列/列表为空时，隐藏空表头和“共 0 条”等荒凉计数，不留死板空表格。
2. 中央放置一个与品牌视觉体系一致的分层矢量插画，并做成可直接点击的交互控件：
   - 点击直接触发核心导入/添加动作，下方配可点击的快捷键键帽提示（如 Ctrl + N）。
   - 悬停或键盘聚焦时执行分层轻盈展开（如封面微启、纸张探出，约 300–340ms；移开约 240ms 收回）。
   - 待机时加极克制的呼吸动效（约 4s 周期、≤ 3px 微幅起伏，底座与文字纹丝不动，悬停时无缝接管，页面隐藏即停，且遵守系统减弱动效）。
3. 右侧/预览区在空态下不要只写“暂无数据”，改为随配置选项实时联动的“结果产物预览”，让用户点击底部选项时立刻看到最终会生成什么。
4. 严格区分「未配置连接」「空队列」「已有队列但零选中」「选项全关」四种状态，不要互相串态。
```

### 模板 4：独立会话去 AI 味与文案/交互冷启动评审（Review / Copy 阶段）

```markdown
你现在是一名第一次使用该软件的挑剔产品总监，请只看渲染截图和当前代码，不要维护之前的实现理由，做一次冷启动走查（只输出分级问题 P0–P3 和具体改法，先不要改代码）：
1. 抓 AI 味废话：找出所有教学旁白、免责声明、Prompt/架构黑话（如“受控/核心铁律/演示不连库”）、省略号按钮、重复前缀和自说自话的副标题，直接给出删除或替换后的短文案。
2. 抓视觉假与对齐破绽：检查是否有裸原生表单控件、同心圆角失调、列基线缩进错位、零散无意义的 0 值卡片、窄屏裁切或按钮换行。
3. 抓交互卡点与可打断问题：检查同一行主按钮是否超过 3 个、单决策点选项是否超过 4 个、是否存在动画锁点击、空态/报错态是否给死胡同而没给恢复动作。
```

---

## 五、全端通用“边改边测”自动化视觉与动效验收体系（桌面端 / Web / 手机 App）

本次在 `AutoMatePro` 跑通的“**改代码 → 起真实界面 → 自动点/悬停/连点打断 → 截多态图与录 GIF/MP4 →** **`ffmpeg`** **抽关键帧拼图 →** **`view_media`** **自检并立刻修错**”闭环，本质上是平台无关的工程能力。把它固化进团队规范后，**普通模型也能直接照方抓药**，并且可以无缝复制到 Web 端与手机 App 端：

| 平台 | 真实界面驱动器 | 截图与录屏采集 | 交互与动效硬指标采集 | 适用特点 |
| --- | --- | --- | --- | --- |
| **Web 端**（React / Vue / Next.js 等） | Playwright（首选）或 Chrome DevTools Protocol | `page.screenshot()` + Playwright `recordVideo` / 序列帧 + `ffmpeg` 压 GIF 与多宫格拼图 | 多视口（`1440×900` / `390×844`）、零 console 报错、连点 5 次打断、Esc 焦点归还、`requestAnimationFrame` 帧间隔 | **最成熟、搭建成本最低**，几分钟即可接入任何前端仓库 |
| **桌面端**（Avalonia / WPF / Electron / Tauri） | Electron 直接用 Playwright `_electron.launch()`；Avalonia / WPF 用**同进程白盒测试宿主**（`InternalsVisibleTo` + 反射 + `PostMessage` / `Cursor.Position`） | Win32 `PrintWindow(h, dc, 3)` 抓客户区帧，经管道喂给便携 `ffmpeg`（`npm @ffmpeg-installer/win32-x64`）输出 MP4 / GIF / 拼图 | 同进程直接读控件坐标、打断后真实状态、挂帧回调统计中位/P95 帧间隔 | 彻底摆脱外部 UIA 慢速黑盒，1 轮对话可连续闭环自修 3–4 次 |
| **手机 App 端**（iOS / Android / RN / Expo / Flutter） | **Maestro**（一套 YAML 驱动 iOS + Android，最适合 AI 编写）、Expo Automation、Detox 或 Flutter `integration_test` | iOS 模拟器用 `xcrun simctl io booted screenshot / recordVideo`；Android 用 `adb shell screencap / screenrecord`；再用 `ffmpeg` 抽关键帧拼图与局部 GIF | 安全区与刘海避让、≥44px 触控热区、键盘弹起遮挡、手势滑动与中途松手打断、不同屏幕尺寸适配 | iOS 需在 macOS Runner 或云端 Mac Satellite 运行；Android 模拟器可在常规环境运行 |

### 固化成团队基础设施的 3 条经验

1. **给每个产品留一份离线脱敏样例（Demo Fixture）**：像财务归档台的 6 张覆盖全场景虚构单据一样，让自动化验收永远能在无网络、无生产账号风险的环境下秒级复现所有状态（空态、警告、失败、慢任务取消）。
2. **用“多宫格关键帧拼图 + 局部 GIF”解决 AI 看不清长视频的问题**：当多模态视频分析受限或太慢时，直接用 `ffmpeg` 把 2–5 秒交互录屏抽成 `3×5` 或 `5×6` 关键帧拼图，让 Agent 用看图工具逐帧核对中间态是否穿帮、文字是否重叠。
3. **临时验收脚本测完即清，核心样例与验收清单入库**：临时驱动宿主放 `.amp/in/` 测完删除，避免污染业务代码；把验收命令与通过标准写进仓库 `AGENTS.md`，形成团队默认的工程肌肉记忆。

---

## 六、配套工程落地文件索引

本次调研与实战沉淀已全部归档为以下三份可直接使用的文档，按需直接复制到你们的仓库：

1. **本总纲（设计思想 + 来源 + 实战复盘 + 4 套提示词库）**：当前文档。
2. **仓库级** **`AGENTS.md`** **硬规范模板**：[商用 C 端桌面软件与工作台 UI AGENTS.md 模板](../templates/AGENTS.md)（含 4 条开源 Skill 安装命令）。
3. **AutoMatePro 项目内实机踩坑复盘**：该线程已在本地工作区生成 [财务归档台设计复盘](../case-studies/finance-archive-retrospective.md)（含 Avalonia 实机抓帧/录屏验收脚本思路与 6 张固定脱敏样例标准）。