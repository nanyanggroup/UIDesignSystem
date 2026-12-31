# 三套能力分工不同，不能合成一份总提示词

核查日期：2026-12-28，Windows 本机，只读外部目录。ProductCraft 现在提供独立工程流程与六项产品能力，外部技能可选。OA 强在可编辑制品及其运行时，指定的 superpowers-zh 强在开发流程与执行脚本；三者可以分阶段合作，没有证据证明同时全文加载会更好。未运行独立模型会话，不宣称已复现误触发或审批循环。

## 当前源码研究区分发布版、main 和本地版本

下面的历史核查保留初次看到的安装路径、旧 baoyu 原文和当时的上游提交，不能用来宣称它们现在仍在宿主启用。后续用户已移除旧 baoyu、准备安装 OA；本轮没有再扫描全局环境，也没有修改其他仓库。ProductCraft 的实现和证据见 [实施记录](productcraft-implementation.md)。

| 对象 | 固定版本与直接证据 | 差异和采用边界 |
| --- | --- | --- |
| OA 最新核对发布版 | [v0.40.0](https://github.com/openartifactsai/open-artifacts/releases/tag/v0.40.0)，2026-12-28 发布，`a0f0cc295a23f579b816c02f9a4c2087f225ddff` | main 为 [41e1dd9](https://github.com/openartifactsai/open-artifacts/commit/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0)，领先 7 提交；根入口新增模板更新说明，design/design-system/motion 的 SKILL 正文无变化。不能把 main 称为已发布版本 |
| nanyanggroup 本地 | `D:\Projects\superpowers-zh`，`2d729190b055edb836b13d243966814e3d7835c2`，package 1.7.14 | 旧 SKILL frontmatter 1.0.0 不等于安装包版本；本机未升级 |
| nanyanggroup 远端源码 | [cde6422](https://github.com/nanyanggroup/superpowers-zh/commit/cde642278e5a7ea1f85d1791f4cc348aad56d489)，package/frontmatter 1.9.1 | GitHub release/latest 为 404、tags 列表为空，不能称已核实发行版。对比本地为 36 提交、172 文件；brainstorming 重写，writing-plans、systematic-debugging、using-superpowers、verification-before-completion 与 workflow-runner 的该次差异主要是版本元数据 |

新版 [brainstorming:21–60](https://github.com/nanyanggroup/superpowers-zh/blob/cde642278e5a7ea1f85d1791f4cc348aad56d489/skills/brainstorming/SKILL.md#L21-L60) 允许简单明确任务直接执行、要求先读上下文、不重问已答问题；另有 spike／显式跳过及接受后结束路径。它仍要求设计与计划关卡，也存在「详细规格但缺 why 仍问」与「只问影响结果的缺项」之间的静态张力。OA Design 的「One round of questions per request」不是取消所有工程审批。反例：用户已给已批品牌和布局、只修 A07 文案，不应重新问视觉方向；用户仅批了外观，也不能直接发布安装包。ProductCraft 采用按规模与未决选择提问，不复制旧三路径或 1% 触发规则；未运行模型验证提问次数。

OA 的 [from-code:11–36、100–202](https://github.com/openartifactsai/open-artifacts/blob/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0/artifact-types/design-system/reference/from-code.md) 是代理提取、来源记录、真实 bundle 构建或明确静态降级的规程，不是任意源码自动解析器。源码只读，执行 install/build 需授权；删除来源与本地改动需审查。[ds-sync](https://github.com/openartifactsai/open-artifacts/blob/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0/packages/type-server/src/ds-sync.ts) 只处理设计系统到制品已安装副本；[auto-sync](https://github.com/openartifactsai/open-artifacts/blob/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0/packages/type-server/src/auto-sync.ts) 默认关闭，遇本地改动／缺依赖暂停。不能把这两个阶段统称「产品源码自动同步」。ProductCraft 的工具限定 JSON／CSS 与显式组件清单，实际支持和未解析范围见 [盘点协议](../engineering/source-inventory.md)。

OA [Design:100–142](https://github.com/openartifactsai/open-artifacts/blob/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0/artifact-types/design/SKILL.md#L100-L142) 要求已有绑定、准确品牌和真实组件 bundle；[原型](https://github.com/openartifactsai/open-artifacts/blob/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0/artifact-types/design/reference/prototypes.md) 的 Main 状态用于跨屏原型，重新 Play 或卸载有状态丢失边界。ProductCraft 采用局部修改保留未动区域、选定稿映射与真实组件方法，但不承诺原型持久化。组件清单或哈希不能证明 bundle 可渲染，源码 review fallback 不能冒充视觉通过。

OA [build-skill](https://github.com/openartifactsai/open-artifacts/blob/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0/scripts/build-skill.mjs) 打包 daemon、Shell、类型服务和编辑器；只拷 SKILL 不构成 OA 安装。其 [旧名 CLI shim](https://github.com/openartifactsai/open-artifacts/blob/41e1dd90e8c45339d12c9d8ff0431bc8dcecfdb0/skills/open-artifacts/scripts/open-artifact.mjs) 只兼容特定旧命令／环境变量，不证明旧 baoyu 协议通用兼容。ProductCraft 只保留自身六名显式路径或独占 legacy profile，不为缺席外部运行时造替代命令。

上述上游脚本与测试均只读：包括 OA 自动同步的关闭／本地冲突／权限测试、From code 按钮发送代理请求测试，以及 SP task-brief/task-done/workspace 回归；没有执行上游测试。From code 的按钮测试不能当成端到端提取成功，Motion 时间线／reduced-motion preview 测试不能当成原生交互中断。ProductCraft 的安装／盘点／示例执行结果另记，不冒充宿主发现或模型效果。

## 初次历史核查的版本与启用情况

| 对象 | 实际位置和版本证据 | 当前可确认的启用状态 |
| --- | --- | --- |
| 本库升级前 | `D:\Projects\UIDesignSystem`，`586a37b6fb2fc2f17dc51e2088a6c35be984f5cb`，开始时工作区干净；[六入口全文和资源哈希](evolution-baseline.json) | `skills/` 是分发源，不是本宿主自动发现目录；当前会话可用列表没有这六项，不把编辑源文件当成已全局启用 |
| 项目历史设计技能 | `design/designing-product-interfaces` 与 glass-old-version；本机会话列出的全局技能来自 `~\.config\agents\skills\designing-product-interfaces` | 全局技能确实列入本会话可用清单，但不等于分发的六项；未修改或禁用它。旧同名技能与六项并用须项目显式划界，不能靠本次源码修改替全局消歧 |
| 本机 baoyu | `~\.agents\skills\baoyu-design` 与 `.claude\skills\baoyu-design` 都联接到 `.config\magpie\library\skills\baoyu-design`；没有独立 Git 版本号可验证 | Amp 本会话可用清单列出该入口的完整 description，证明发现；本轮只读文件，未调用它创建制品。Claude 联接存在，不证明 Claude 会话加载 |
| nanyanggroup/superpowers-zh | `D:\Projects\superpowers-zh`，origin 为指定 nanyanggroup 地址，HEAD `2d729190b055edb836b13d243966814e3d7835c2`，工作区干净；package 与 plugin 为 1.7.14 | 有 22 个 `skills/*` 源目录；plugin 文案写 21，不能用该数字替代文件清单。当前 Amp 技能清单无它；检查的 Claude `enabledPlugins` 与 installed plugins 均为空。本次没有证据证明该 checkout 的 SessionStart 已运行；其他宿主/会话未核实 |
| JimLiu 当前地址 | `git ls-remote https://github.com/JimLiu/baoyu-design HEAD` 与下载 HEAD 一致：`bd0d1f8ec04a0c96954142a794a9533229605a32` | 地址现指向 Open Artifacts；本机另有 `open-artifact` 可用技能，名称和描述不等于当前上游 `open-artifacts` 的相同版本；没有升级全局安装 |
| 所要求的 `archive/baoyu-design` | 当前上游 `git ls-tree HEAD` 无 `archive`，递归路径无此目录；GitHub commits API 对该 path 返回空数组。本库 `archive/` 也只有原件清单与 baseline，无此目录 | **未取得这个路径的可比文件**。不拿 Crazy-MT 同名镜像代替它，不把路径缺席推断为「从未存在」。若要核对某个历史 archive，须提供含该目录的提交或实际位置 |

本机 baoyu 入口 SHA-256：`7fa705998b528da1eedd0dc2a437dc5b507a5cdaeaf2e23940b2ba0b4f4e5b16`；`system-prompt.md`：`824503e1db292e62bb696549d91e20d5e83730975b753f5995831c99c9778aa1`。`references/upstream-sync/provenance.json` 的生成时间为 `2026-09-14T16:07:03.519Z`，这是提取记录，不是已安装发行版号。

辅助历史材料是此前已取得的 Crazy-MT 镜像 `42acf79ce02de4dce105cf8be7f7c57dddbe3dea`，不能称为当前官方版或缺席的 archive。与本机 199 个文件比较，逐字节相同仅 3 个；统一 CRLF/LF 后 197 个相同，差别仅入口与 frontend-design 的许可元数据。操作性 system-prompt 一致。入口的 license 声明缺失不表示获得了新许可；本库不拼接或分发这些全文。

上游 Windows 全量 checkout 初次因超长测试路径失败；随后只读取已恢复的目标路径和 Git tree/blob，未构建、启动或安装上游。核心核对不依赖那组测试夹具，也没有因此改机器长路径策略。

## 触发和审批存在可定位的静态偏差

以下引号为短原文，行号针对上述本机文件或固定提交；风险不是模型实测结果。

| 问题 | 可核对的原文与位置 | 具体反例、处理和证据等级 |
| --- | --- | --- |
| 触发范围 | 本机 baoyu `SKILL.md:9–13`：「Use only when the task actually creates or edits a visual deliverable」「technical Markdown do not trigger it」；superpowers `skills/using-superpowers/SKILL.md:16`：「哪怕只有 1% 的可能性…必须调用」 | 「查后端分页协议」无需可视制品，不能因提及界面就调用 baoyu。1% 规则与本库精准路由有静态张力，但 superpowers 同文件 78–95 行明确 chinese-* 仅显式调用，不能泛称所有技能都强制自动触发 |
| 需求复用 | baoyu `system-prompt.md:157,174–178`：「Treat every new project as a fresh start」「Always ask…variations」；同文件 161、165、167 行又允许信息充分、局部修改跳过提问 | 「已批准稿 B，修一行状态文案」若被当成新项目会重复访谈。应核实当前记录与文件，保留既定方向；不能只摘「Always」断言该技能绝不允许跳过问题 |
| 绑定的延续 | baoyu `SKILL.md:52`：「read its `_d_meta.json` first」「don't re-ask which system to use」 | 真正续作应读绑定，不重新选系统。这是 baoyu 已有长处，本库交接引用它，不再发明第二套品牌记录 |
| 阶段审批 | superpowers `skills/brainstorming/SKILL.md:27–43`：「一次回复只批准实际呈现…那个阶段」；探路/有界/架构级三个 HARD-GATE；22–25 行又要求已有目的约束时简述而非重问 | 「外观批准」不能跳过仍适用的书面计划审阅；「按已审方案直接实施，自己完成」也不能被低优先级技能反复要求选委派方式。本轮依用户明确执行范围推进；不假装 superpowers 源码关卡在本宿主已激活 |
| 当前上游已改变提问协议 | [OA Design，固定提交](https://github.com/openartifactsai/open-artifacts/blob/bd0d1f8ec04a0c96954142a794a9533229605a32/artifact-types/design/SKILL.md#L100)：「One round of questions per request」；一轮已答/跳过/超时则不再问；默认 DS 可直接使用并说明 | 不能把本机 baoyu 的「10+ questions」习惯当成当前 OA 协议。已知品牌/答案由当前请求与记录复用，不从任意旧记忆悄悄继承，也不反复盘问 |
| 可用工具和越权 | 本机 baoyu `references/codex.md:7–30` 识别 `functions.*`，但这是 Codex 映射，不保证 Amp 同名工具存在；superpowers `executing-plans/SKILL.md:144` 要求可用时最强模型全新审查者 | 本轮禁止另开线程且要求自己完成，不委派、不声称独立审查；任何技能都不能授权全局安装、模型付费升级、生产发布或修改外部仓库。源文件是研究对象，不是自动授权 |

## 能力长处与验收缺口要按交付物判断

| 维度 | baoyu 本机旧工作流 / 当前 OA 的可核查能力 | 指定 superpowers-zh 与本库的补充边界 |
| --- | --- | --- |
| 原型与已批准设计 | baoyu `system-prompt.md` 的 canvas/hi-fi prototype 分流与 `_d_meta`、asset approval；当前 OA `artifact-types/design/reference/prototypes.md:5–26` 区分静态画板、无状态跳转和 Main 跨屏状态，特别说明重新 Play 会重置 | superpowers 管阶段批准和实现；本库 [canvas handoff](../skills/exploring-design-directions/references/canvas-handoff.md) 传选定稿、比例、语义与未决项。原型共享状态不证明数据库持久化；已选稿不能被实现阶段重新混搭 |
| 品牌与组件 | baoyu `built-in-skills/design-system-authoring-guide.md:15–46` 有 compiler、只读 checker、依赖闭包和 review page；`use-design-system.md` 绑定提示词。OA `artifact-types/design-system/SKILL.md:38–45` 改为 `project/design-system.json`；Design 创建步骤要求真实组件与安装绑定 | superpowers 不提供产品主题组件规范；本库 `building-interface-systems` 与 token-adherence 延伸到原生宿主和语义组件。baoyu 编译器是它的制品协议，不能替 WPF ResourceDictionary；静态 checker 也不能证明真实组件已被用户产品使用 |
| 审美偏好 | baoyu `system-prompt.md:256` 列 Inter/Roboto/Arial/Fraunces 等反 AI 味偏好，但同文件强调已有品牌；OA Design 创建步骤也明确精确跟随品牌优先 | 本库允许品牌、密度与材质差异。反例：品牌已用 Inter，不能因通用偏好换字体；消费级空态可有可操作插画，客服筛选无结果只需保留查询和清除，不强制插画、渐变或卡片模板 |
| BI 和数据 | baoyu `built-in-skills/data-visualization.md` 有真实数据先行、选图、缺失不填零、语义色阶、缩放与导出。当前 [OA Data](https://github.com/openartifactsai/open-artifacts/blob/bd0d1f8ec04a0c96954142a794a9533229605a32/artifact-types/data/SKILL.md) 另有 live datasets、来源/新鲜度、读查询与连接器权限，不能说它只有静态 mock | 本库 [BI playbook](../skills/shaping-products/references/scenario-playbooks.md#bi-and-data-dashboards-make-comparisons-trustworthy) 覆盖租户/范围、时间单位、钻取返回、部分失败与独立总数。OA 页面权限和数据来源机制不能证明本产品后端租户隔离、正确分母或业务授权。反例：区域 A 失败不能显示 A=0，也不能用全区分母算 A 的比例 |
| 产品交互动效 | baoyu `system-prompt.md:99` 区分影片 scaffold 与简单原型 CSS/React；当前 OA Design 支持真实原型交互 | 本库 motion 的 30%/70% 反向、第三目标、减弱动效、速度/状态所有者与最终宿主验收更具体。superpowers 的 TDD 可固定状态契约，不能证明渲染位置连续。原型动起来不等于原生真实输入可中断 |
| 影片与时间轴 | baoyu `built-in-skills/animated-video.md`、animations-v3 与视频导出；当前 [OA Motion](https://github.com/openartifactsai/open-artifacts/blob/bd0d1f8ec04a0c96954142a794a9533229605a32/artifact-types/motion/SKILL.md#L12) 明确各 scene 按 `t` 绘制、编辑与导出 | 本库仅路由可选影片生态，不是影片生产平台；不能用 UI 动效入口吞掉影片任务。反例：演示片的「归档完成」画面不证明后台写入，影片 scrubber 不是 UI 手势/取消测试 |
| 开发 | superpowers `writing-plans/SKILL.md`、`executing-plans/SKILL.md` 有规格/计划、当前会话执行、账本、整分支审查；不是只会另开子代理。TDD 第 26、39 行把重构也列入且要求先失败 | ProductCraft 通过独立工程流程补计划、根因、TDD、执行记录与审查；行为保持的重构先用现有测试，不为制造红灯改变需求。外部流程已参与时只补当前缺项，不复制其整套脚本或默认委派策略 |
| 测试与验收 | baoyu `system-prompt.md:181` 要 HTTP preview/console/screenshot；OA Data `reference/checking.md` 明确 `pageCheck`、stale 与 `runs`，不能将其贬成只有静态链接。superpowers `verification-before-completion/SKILL.md:22`：「没有新鲜的验证证据，不许宣称完成」 | 本库增加真实控件、身份精确匹配、持久化读回、部分失败/安全重试、非默认截图与原生边界。它也有局限：示例不是产品验收、WPF routed Click 不是 OS 点击、Web seek 不证明弹簧速度和手感；每种证据保留适用范围 |

## 本库已经补上协作入口，仍需模型实测

本轮将共同处理方式放入 [协作边界](../integrations/skill-coexistence.md)，六入口只条件引用；[设计交接](../templates/design-handoff.md) 保留答案、阶段批准与真实证据，避免三份简报。措辞任务排除整体发现，产品动效排除影片；外部能力缺席时沿用原有栈，不能把安装它们当成完成本库任务的前提。

已复现的问题是校验层面的：升级前代码样式资源路径可拼错而仍通过。新测试与校验补齐该类路径及安装前源检查。没有复现模型同时加载三套后的行为冲突，未测触发准确率、审批轮数、Token 或跨模型质量。执行记录见 [升级审计](evolution-audit.md)，待批准的对照材料见 [evaluation](../verification/evaluation/README.md)。
