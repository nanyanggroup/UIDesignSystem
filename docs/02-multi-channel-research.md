AI 做出“一眼假”的界面和反人类 UX，单靠“禁止废话”和“套组件库”永远解决不了。把全网一线大牛、大厂工程实践以及你补充的 8 篇精选来源全部啃透后，真正能跑通的不是某一条神奇 Prompt，而是一套 **5 阶段闭环工程体系**：

**参考实测提取（Reference → Measured Rules） → 新场景迁移验证（Novel Application） → 交互/状态/文案先定型（Task / State / Copy） → 真实渲染与打断验收（Rendered Critique & Interruption Tests） → 独立会话去味评审**。

本指南整合了两轮全渠道一手调研结果（已核验原文与仓库源码）：覆盖 **Vercel / Linear / Anthropic 官方设计工程体系**、**Emil Kowalski / Jakub Krehel / Benji Taylor / Rauno Freiberg 等一线设计工程师实战技能**、**NN/g 与 UX Collective 实证研究**、**Hacker News 反例警示**，以及你提供的 **7 篇 X 精选长文/合集与** **`dinggao.design`****（原输入** **`dingdao.design`** **无法解析，核实为** **`dinggao.design`****）**。

> 核验与边界说明：本指南不把 GitHub 星标排名、宣传视频、60fps 口号或单一模型吹捧当作实证；所有技能、工具、MCP 均已核对源码或官方文档，并标明适用边界与未验证项（例如 `dinggao.design` 的远程 MCP 在文档中完整披露，但实际协议请求返回 HTTP 403，运行态未实测；`dickwu/apple-design-skill` 为非官方社区技能而非 MCP；`extract-taste` 是 Skill 而非 MCP）。

---

## 一、先对症下药：为什么你那张“财务归档台”截图还是一眼 AI 味？

你标出的 4 个红箭头非常精准，直接暴露了比“紫色渐变”更隐蔽的两类深层 AI 味：

1. **原型脚手架与“教学旁白”泄漏进正式界面** 顶部两行说明（`同一批 6 张演示单据。切换结构会保留勾选……`、`单据和模板占满工作区……`）、底部手把手教程（`试同一组动作：改 07 套打模板……`）以及 `演示批次，不连接金蝶`、`保存到：财务归档台演示`，本质上是 AI 把“向你汇报方案的元信息（Brief Metadata）”直接渲染成了 UI。**真实软件从不站在屏幕外教你“请试着做这组动作”。**
  - 行业正解：参考 `jakubkrehel/skills` 的 **`variant`** **技能** 和 `zarazhangrui/frontend-slides` 的硬禁令——做布局对比时，用 URL 参数切换器（如 `?__variant=queue`）把 3 个差异化方案挂在真实页面里，使用真实业务形态数据，**绝不把“预览/模板/选项/演示说明”写进页面正文中**；拍板后直接删掉切换脚手架。
2. **只做“减法去 AI 味”，没做“实测审美提取 + 跨品类转译”** 你用文字给 AI 提“参考 Mole / CleanMyMac / 苹果设计”，AI 无法把模糊印象转译成 B 端高密度表格的材质、层次和自定义控件，结果退回“白底 + 灰线 + 满屏原生 `<select>` 下拉框 + 底部一排裸复选框”的素颜线框。

---

## 二、打破“一眼假”UI：把“审美参考”变成 AI 可照抄的实测代码画布

这是你补充的几篇长文里最关键的范式升级：**不要再靠形容词（“苹果风、高级、丝滑”）跟 AI 沟通，改用“实测采样 → 量化规则 → 代码画布 → 新组件迁移验证”的硬流程。**

### 1. 用 `ibelick/skills`（`extract-taste` + `refine-taste`）把任何参考拆成真实代码画布

来自 [@ai\_suxiaole 推荐](https://x.com/ai_suxiaole/status/2132083128072348150)，对应开源仓库 [**ibelick/skills**](https://github.com/ibelick/skills)（注：这是 Agent Skill，不是 MCP；安装命令 `npx skills add ibelick/skills --skill extract-taste`）。精读其 `measure.mjs` 和 `SKILL.md` 源码后，它之所以比普通 `DESIGN.md` 管用得多，是因为强制走了 4 步：

- **全格式实测采样（不靠猜）**：直接喂网址、App 截图、视频甚至实物图，脚本调无头 Chrome/CDP 或像素网格量出真实字体、字号行高、色板占比、圆角阴影、首屏 Hover 态和动效时长。
- **极简量化规则（省上下文、零废话）**：把测量结果浓缩成 `4–12` 个 `:root` CSS 变量 + `3–6` 条带精确数值的单行规则（`Feels / Rules / Swaps / Avoid`），严禁写死绝对坐标，必须表达比例与关系。
- **Shadow DOM 真实交互代码画布 + 强制“跨品类迁移验证”**：在 `taste/<slug>/` 下生成包含 `6–14` 个真实可交互切片的画布，强制包含：色板占比条、字体样本、完整字号层级、`Signature`（用纯 CSS/SVG/Canvas 1:1 复原参考最具辨识度的视觉，禁止灰色占位框），以及最关键的 **`Application`** **切片——用提取出的同一套审美，生成一个原参考里“原本没有”的新组件**（例如把 CleanMyMac 的光影与控件语言，迁移验证到你们的“财务归档行内选择器 + 状态胶囊”上）。
- **自动化** **`CHECK`** **质检门禁 +** **`refine-taste`** **版本演进**：自动检测字体是否回退、文字是否贴边（`< 2px`）、是否缺 `:focus-visible` 和 `prefers-reduced-motion`、是否存在灰色假占位框，并输出 2× DPR 单切片截图 1:1 对比原图；后续用 `refine-taste` 做 `v1/v2/v3` 不可变版本迭代，并将人工确认的取舍写入 `decisions.md` 约束未来所有页面。

### 2. 用数值和“删什么”调出苹果级动效与材质，而不是写“丝滑”

结合 [@vaneailab 长文《怎么让 Gemini 4 Neon 做出苹果风的 UI 动效》](https://x.com/vaneailab/status/2130228591401251178)（[文章原文](https://x.com/i/article/2129993990032195586)）与 [**dinggao.design**](https://dinggao.design) 的设计工程指南（Guide 004 / Guide 014）：

- **五步实战法**：`给参考 → 写成数字 → 说清楚不要什么 → 先看 5–6 张关键帧截图 → 短反馈迭代`（作者实测：告诉模型**删什么**比告诉它加什么更重要——删掉深色单元格、霓虹发光、背景网格线、十字准星和无意义数据读数，改用纯白 `#FFFFFF` 与浅灰 `#EFEFF4` 交替画布后，苹果质感立刻成立）。
- **一个组件只做一件事（One component, one verb）**：按钮只做按压、分段只做滑动、开关只做翻转、滑块按住变放大镜、搜索框有字时“捏出”清除键。
- **可直接抄作业的量化参考配方**（注：属作者与社区实测经验值，非苹果官方 Token）：
  - **同心圆角公式（Dinggao Guide 014）**：`R_outer = R_inner + Padding`（如外层 `24px`、内边距 `8px`，内层卡片必须是 `16px`，视觉立刻协调；内边距超过外圆角时内圆角保底 `4–6px`）。
  - **克制按压与弹簧参数（Emil Kowalski & Dinggao Guide 004）**：按压反馈 `scale(0.97)`（`80ms` 内响应）；常规控件 `150–260ms`（绝不超过 `300ms`）；只动画 `transform` 和 `opacity`，**严禁** **`transition: all`** **和** **`linear`**；若做液态/弹性微交互，可用非对称 X/Y 频率防止呆板橡胶弹跳，但**高密度 B 端数据表格、电子表格和代码光标严禁加弹跳（Bounce）**。

### 3. 真正决定“交互丝滑度”的硬标准：打断测试（Interruption Tests）

[@guanmo\_ai 转发的丝滑交互合集](https://x.com/guanmo_ai/status/2130566869258010817)（原作者 [@dev\_ya](https://x.com/dev_ya/status/2130190432432996539)，基于 [motion.dev/examples](https://motion.dev/examples)）展示了极高完成度的微交互（OTP 报错恢复、批量删除撤销、复制反馈等），但评论区也提醒了一句大实话：并非所有动画都必要。

真正把“炫技 Demo”和“顶级软件丝滑感”区分开的，是 **Emil Kowalski 的** [**`interrupt-ui`**](https://github.com/emilkowalski/skills) [**技能**](https://github.com/emilkowalski/skills) 和 **Rauno Freiberg 的** [**Invisible Details of Interaction Design**](https://rauno.me/craft/interaction-design)：

- **状态改变发生在点击/输入瞬间，绝不等动画播完**；严禁写 `isAnimating` 锁死按钮让用户干等。
- **7 项可打断验收测试**：在动画播到 **30% 和 70%** 时中途反向打断（必须从当前位置/速度平滑接续，不能瞬移）；1 秒内连续切换 **5 次**（最终必须落在最后一次点击的状态）；第二个 Tab 还没落稳就点**第三个 Tab**；打开一半按 **Escape**（立即关闭并把焦点还给触发按钮）；关闭动画过程中点击背后页面（通过关闭态 `pointer-events: none` 让点击穿透，不吞用户操作）。
- **技术修法**：用 CSS Transition + `@starting-style` 替代不可打断的 `@keyframes`；用 Motion 的 `AnimatePresence mode="popLayout"` 或 `"sync"` 替代会卡住用户的 `mode="wait"`。
- **高频操作零入场动画（Rauno 铁律）**：命令面板、右键菜单、频繁刷新的 B 端列表，入场动画越少越显快、越像顶级原生工具。

---

## 三、根治“反人类 UX”与“AI 废话文案”的工程化闭环

光有视觉和动效，如果交互逻辑和文案还是从后端表结构和 System Prompt 倒推出来的，软件依然会显得“不是正常人做的”。跨渠道最扎实的一套组合拳来自 **Vercel + Linear + Impeccable（Operate 模式）+ Jakub Krehel + NN/g**：

### 1. 模式隔离 + 先定任务与概念实体（Vercel & Linear）

- **Vercel 5 模式路由（**[**Teaching agents product design at Vercel**](https://vercel.com/blog/teaching-agents-product-design-at-vercel)**）**：把日常对话拆成 `Shape`（定交互与信息架构）、`Implement`（写代码）、`Copy`（只洗文案）、`Review`（只评审不改代码）、`Harden`（补边界态和无障碍）。严格遵守 **“Decide before decorating（先定决策，再做装饰）”**。
- **Linear 概念先行（**[**Design is more than code**](https://linear.app/now/design-is-more-than-code)**）**：动生产代码前先确定概念实体（对象是一级实体还是属性），避免在错误的信息架构上精修 CSS。
- **喂提炼后的设计建议，不喂原始数据/原始抱怨（NN/g 实证）**：[NN/g 2026 年 11 月受控实验](https://www.nngroup.com/articles/raw-data-vs-synthesized-data/)证明，喂给 AI 提炼后的洞察与设计建议，界面可用性达标率比直接喂原始反馈高出 **+8.4 个百分点**（`77.9% vs 69.5%`, `p < 0.001`）。

### 2. B 端操作台专用规则：Earned Familiarity（Impeccable `operate.md`）

[pbakaus/impeccable](https://github.com/pbakaus/impeccable) 的 `operate.md` 专门为 B 端工具定下了铁律，同时结合了 [HN #46587284](https://news.ycombinator.com/item?id=46587284) 的血泪教训（早期为了去 AI 味把数据看板和表单改残，作者公开承认功能变差）：

- **工具应当“隐身”于任务中**：用过同类工具的人，在注意到你的风格前，就应该知道所有控件在哪里。
- **视觉风格只贡献 4 样东西**：字体（单一无衬线族 + 固定 `rem` 阶梯 + 紧凑 `1.125–1.2` 字号比）、色板（标准化 `default / hover / focus / active / disabled / loading / error` 语义状态）、信息密度，以及**唯一一个克制的标志性亮点**；严禁接管布局和标准控件。
- **细节底线**：用骨架屏（Skeleton）替代转圈 Spinner；浮层通过 `<dialog>` / Popover API / Portal 逃离 `overflow: hidden`；**禁止整页编排式加载入场动画**；不要动不动就弹 Modal；单决策点可见选项不超过 4 个（否则直接折叠进二级菜单/抽屉）。

### 3. 文案清洗硬标准（`jakubkrehel/skills` `better-writing` + `impeccable` `clarify` + Vercel Guidelines）

直接治理你在截图和《关于去AI味》文档里痛斥的“说明书废话、免责声明、Prompt 黑话”：

- **严禁脚手架与元信息泄漏**：界面里不准出现“演示批次、试同一组动作、切换会保留勾选、核心铁律、物理隐藏、仅代表已覆盖范围”等内部或教学旁白。
- **一物一名、一事一动**：全产品建立极简术语表，同一个对象只用一个名词，同一个动作只用一个动词（按钮写“归档”，Toast 就写“已归档”）。
- **按钮动词开头 + 具体对象**：写 `开始归档 (4)`、`保存 API Key`，不写 `继续 / 确定 / 提交`，不带 `...` 省略号。
- **开关用正向开启态命名**：写“自动包含附件”，绝不写“不要包含附件”。
- **按风险分级定语气**：引导/空态可温和，设置页保持中性，报错与破坏性操作必须冷静直白、零玩笑，直接给“什么失败了 + 真实原因 + 下一步怎么恢复”，绝不甩内部错误码或编造原因。
- **受控复用与 AI 提示克制**：NN/g [PACED 框架](https://www.nngroup.com/articles/disclose-ai-paced/)表明，在需要专业信赖的场景里满屏强调“AI / 受控 AI”反而削弱信任。

---

## 四、精选工具、Skill、MCP 与审美参考网站全景核验表

把你提供的 8 个来源和上一轮 GitHub 调研去伪存真，按实际用途分类，避开“看起来很火但并不适合你们 B 端业务”的坑：

### 1. 最推荐直接接入的工程 Skill / 工具链（按优先级）

| 工具 / 来源 | 类型 | 核心价值 | 适用边界与注意事项 |
| --- | --- | --- | --- |
| [**ibelick/skills (**](https://github.com/ibelick/skills)[**`extract-taste`**](https://github.com/ibelick/skills) [**&**](https://github.com/ibelick/skills) [**`refine-taste`**](https://github.com/ibelick/skills)[**)**](https://github.com/ibelick/skills) | Agent Skill（非 MCP） | **解决“参考了苹果/CleanMyMac 还是画不像”的头号武器**：CDP 实测采样 → 量化规则 → Shadow DOM 真实代码画布 → 强制 `Application` 跨品类迁移验证 + `CHECK` 质检 | 生成的是文件夹（含 `canvas.js`），不是单文件；`CHECK` 是结构质检，不替代可用性测试 |
| [**pbakaus/impeccable**](https://github.com/pbakaus/impeccable) | Agent Skill + Rust CLI/Hook | 24 条精确指令（`shape` / `clarify` / `critique` / `distill` / `polish` / `live`）+ **63 条确定性 AI Slop 静态检测** + 双盲独立子代理评审 + 专门的 B 端 `operate.md` | 切勿为了“去 AI 味”牺牲数据可读性和操作效率（谨记 HN 反例） |
| [**emilkowalski/skills**](https://github.com/emilkowalski/skills) | Agent Skill | `emil-design-eng` + `interrupt-ui`（7 项打断测试协议）+ `review-animations` + `learn-taste`（把人工纠偏沉淀为永久规则） | 专门治交互生硬、卡顿、点击被吞 |
| [**jakubkrehel/skills**](https://github.com/jakubkrehel/skills) | Agent Skill | `better-writing`（UX 文案清洗）+ `variant`（真实页面 `?__variant` 三方案单轴对比）+ `state-machine`（完整状态机测试）+ `better-interface` | 专门治“演示感旁白泄漏”和“换汤不换药的伪多方案对比” |
| [**Vercel Web Interface Guidelines**](https://vercel.com/design/guidelines) | 官方 Skill / 规范 | 表单、键盘无障碍、触控热区、URL 状态、阴影圆角、文案的逐行硬检清单（`npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`） | 适合做所有前端 PR 的底线审查 |
| [**Nutlope/hallmark**](https://github.com/Nutlope/hallmark) & [**lliyplliuk/ux-ldesign**](https://github.com/lliyplliuk/ux-ldesign) | Agent Skill | `hallmark` 提供 `sloplint` 静态/渲染双层检查；`ux-ldesign` 整合尼尔森启发式、WCAG 2.2、GOV.UK/NN/g 报错公式与 Microsoft HAX / Google PAIR AI UX 规范 | 按需取用，切忌把十几个冲突的 Skill 全装进同一个项目 |
| [**dickwu/apple-design-skill**](https://github.com/dickwu/apple-design-skill) | 社区非官方 Skill（非 MCP） | 124 份抓取自 `developer.apple.com` 的 HIG 文档 + Web 构建轨道 + WCAG 对比度脚本 + `What / Why / Source / Fix` 审查格式 | **非苹果官方**；系统色值等在 `NOTICE.md` 中标注未核验；注意完整仓库含苹果原文版权声明（Claude plugin 版为改写版） |
| [**dinggao.design**](https://dinggao.design)（非 `dingdao.design`） | 设计成品库 + 远程 MCP | 434 套成品（12 套免费 MIT + 422 套 Pro）+ 20 篇设计工程指南（含弹簧与同心圆角公式）+ 远程 HTTP MCP（`https://dinggao.design/api/mcp`，`get_design_spec` 与检索免费） | **实测限制**：本次测试中 MCP 协议请求返回 HTTP 403，运行态未核验；开源组件（如 `09-fluid-toggle`）缺 ARIA/键盘/降动效，仅作视觉物理参考，不可直接丢进生产 B 端 |
| [**deterministic-machines/deslop-please**](https://github.com/deterministic-machines/deslop-please) & [**peteromallet/desloppify**](https://github.com/peteromallet/desloppify) | CLI / Harness | 代码与架构层去 AI 味（查浅封装、字段泄漏、防刷分瘦身循环） | 治代码工程腐化 |

> **合集里的其他高星项目区分**：`Leonxlnx/taste-skill`、`nextlevelbuilder/ui-ux-pro-max-skill`、`VoltAgent/awesome-design-md`、`JCodesMore/ai-website-cloner-template` 更偏官网/落地页或通用模板参考；`frontend-slides` 仅限 PPT、`archify`/`diagram-design`（54 种图表）仅限原理图、`scroll-world` 依赖付费视频生成，**不要把展示页/PPT 技能硬套进 B 端软件**。

### 2. 提升审美的日常参考网站与训练法（来自 `@eianlu` 100 网站大赏核验）

[@eianlu 的 100 个设计网站文章](https://x.com/i/article/2121110864367661056) 给了一个非常实用的日常训练法：**每天花 15 分钟只看 1 个站点，说清 1 个细节为什么成立，动手量出它的数值并复刻一次**——而且**优先看真实上线产品的完整录屏，少看 Dribbble 概念飞机稿**，因为只有真实产品才有空态、报错、高密度表格和完整流程。

针对做软件/B 端产品的团队，最值得收藏的 8 个已核验高频站点：

- **真实产品流程与动效录屏**：[60fps.design](https://60fps.design)、[Spotted in Prod](https://www.spottedinprod.com)、[Refero Styles](https://styles.refero.design)（及 Mobbin）。
- **组件模式与交互细节**：[The Component Gallery](https://component.gallery)、[Motion Examples](https://motion.dev/examples)、[Rauno Interaction Design](https://rauno.me/craft/interaction-design)。
- **工程化规范与主题调试**：[Vercel Web Interface Guidelines](https://vercel.com/design/guidelines)、[tweakcn.com](https://tweakcn.com)（shadcn 主题精调）。

---

## 五、给你们团队的新版 5 步落地执行清单

结合你那张“财务归档台”截图暴露的问题，建议团队从下一个需求开始，按下面 5 步走完一整个页面闭环：

- [ ] **第 1 步：用** **`extract-taste`** **建你们自己的“高质感代码画布”** 不要再口头说“参考苹果/CleanMyMac/Mole”。把你最认可的 2–3 张真实界面截图喂给 `ibelick/skills` 的 `extract-taste`，生成你们团队专属的 `taste/<brand>/` 代码画布，并**强制做一张 B 端表格/工作台的** **`Application`** **迁移切片**（把自定义无框行内下拉、账套徽章、同心圆角面板、底栏胶囊切换器全部用真实代码定型）。
- [ ] **第 2 步：写代码前只跑** **`Shape`****，绝不把演示旁白写进 UI** 先对齐任务流、概念实体和 6 个可达状态（空、稀疏、密集、加载、报错、权限受限）。需要比选 A/B 布局时，按 `jakubkrehel/skills` 的 `variant` 方式挂 `?__variant=...` 切换，页面正文里**零教学旁白、零“演示不连库”免责废话**。
- [ ] **第 3 步：按 B 端** **`Operate`** **模式实现 + 套用硬工艺参数** 遵循同心圆角、无边框表格控件（悬停才浮现底色）、`tabular-nums` 等宽数字对齐、骨架屏优先、高频操作去入场动画；在提交前用 `impeccable detect` 和 `web-design-guidelines` 跑一遍底线扫描。
- [ ] **第 4 步：真机渲染截图 + 7 项打断测试 + 专项文案清洗** 严禁“看代码宣布完工”。在真实浏览器截桌面/移动端图逐列查对齐，按 Emil 的 `interrupt-ui` 清单狂点打断测一遍交互丝滑度；然后专门开一轮 `Copy` / `better-writing` / `clarify` 清洗所有按钮、表头、报错和空态文案。
- [ ] **第 5 步：把团队每次人工挑出的刺写进** **`decisions.md`** **/** **`AGENTS.md`** 借鉴 `learn-taste` 和 `refine-taste` 的思路，每次你一眼觉得“假”或“别扭”的改动（比如“表格里禁止裸 `<select>`”“禁止把切换说明印在页面上”），都用一条带理由的硬规则沉淀到仓库里，让 AI 以后永不再犯。