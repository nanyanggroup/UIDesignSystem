# 叠图组件校样：列表和弹窗各漏了什么

2026-12-30。用户退回的是整套工作台的工艺。图纸改得再细，也无法修复列表里四次加粗的同名项，或者补标时被遮住的原图。以下为作者复核，七张生成图均未批准。

来源：[组件工艺校样 v1](https://ampcode.com/artifacts/design-kb/508b8bd4-0bd4-46d8-a55d-b4620b50dcae?version=1)、[设计语言 v1 修订 3](https://ampcode.com/artifacts/design-kb/productcraft-bf6e8d4e-4154-41df-9324-3cbd3f9606f0?version=1)、[原会话](https://ampcode.com/threads/T-01a26eb3-2461-7196-ade1-47f1fe0ce2c4) 16:13:21 UTC 用户纠正及 16:19–16:26 七次出图。按生成顺序保存原文件，未重绘或缩放。十个附件均可读。[校验表](media.sha256) 记录实际文件哈希，附件 URL 中的标识不能替代哈希。日常使用只读[设计规则](../../skills/building-interface-systems/references/visual-craft.md)和[验收要求](../../skills/verifying-product-interfaces/references/evidence.md)。

## 先看原件，再决定退回哪一步

|原件|有用的关系|退回理由或限制|
|---|---|---|
|[1 图形列表](1.png)|把类别提到组头，站位进入行内|点和勾可能表示未读和完成，未明确保留、并入。金属外观和孔位没有实物依据。|
|[2 短确认](2.png)|外轮廓、贴边影和下方柔影分工，操作区与正文分开，两按钮共基线|画面没有可核对的完整中站。只能研究外观，不能据此决定使用模态框。|
|[3 首次整窗](3.png)|能看到 06、07 和保留号、件数|漏了合并备注和重新核对。1586 × 992，与 6、7 宽度差一像素，不能直接逐像素归因。|
|[4 补标侧栏](4.png)|1＋2＋3＝6，08 待补，提交才是第七件；两投影可见|底板和销轴被收起。待补只在侧栏说明，图上两个 08 像正式编号。保留展开、滚动与原焦点，图上也区分预览。|
|[5 文字列表](5.png)|保留和并入各占尾列，共底只包住相邻两行|与 1 同为 1122 × 1402，但同时改了图标、状态、列和选区。不能据此评出图标优劣。跨组、不相邻时不要圈入旁人。|
|[6 返修整窗](6.png)|补回备注合并、需要重核|前五行没有尾列动作，投影起点随之右移。底栏不再写保留号，需回左栏看。|
|[7 限改投影列](7.png)|七行近似对齐，尾列前五行留空，06 保留、07 并入|未保持其他像素不动。仅接受列关系作为提案，不能接收整张图为规范。|

[8 旧桌面预览](8.png)和录像 10（仅原机保留）分别与 `craft-07/desktop-preview.png`、`desktop.mp4` 字节相同。[9 附件交接单](9.png)实际与 `craft-06/list-record.png` 字节相同，不能代替 [craft-07 桌面交接单](desktop-record.png)。两张都是教学样稿，七行按 01–06、08 排列，各有定位入口。按类复核时 08 可随滚轮排在 03 后，按交接编号返查时必须排在 06 后。不能把两种顺序混成一个默认排序。

## 两次漏判发生在决策之前

在 `.amp/in/artifacts/craft-07/desktop.html` 用无头 Edge、1440 × 900、空存储复测。旧 `intent.md` 把双行缩略索引当作桌面方向的特征，`app/work.js` 的 `render` 把名称固定放在 `strong`，站位、投影放在第二行。`fragment.css` 给普通名称 600、当前项 700。用 CDP 的 `CSS.getPlatformFontsForNode` 查 04–07，四个名称均为 MicrosoftYaHeiUI-Bold，15 CSS px；投影是 MicrosoftYaHeiUI 常规，13 px。04、05 的投影从 x＝1359 开始，06、07 从 1372 开始。核对 04 后，原来显示「主、俯」的位置变成「已核」。

旧规则已有「强调差异」，验收模板却要求名称与元数据上下排。旧 `check.mjs` 比较的是每行编号相对自身有没有移动，只探选中项的字面，没查决定字段跨行位置或完成后是否消失。06、07 甚至站位相同，光强调右站也不够。新版[验收模板](../../templates/acceptance.md)按阅读或比较任务判定，实测差异字段和状态共存。字号、位置检查不能代替辨认实验。

`add` 与 `record` 都调用 `modal`，后者只是多传了 `wide`，仍走 `showModal()`。旧脚本点补标后直接提交，截图已是补完的 08；交接则核对行号和返查。此前即使查看录像，也没有以「按确认前还要对着哪两块证据」作为退回条件。[第 281 帧，11.24 秒](occlusion.png)可见遮挡。按 06 合并 07 后打开补标，弹窗 x＝425–1015、y≈334–566，中站主视外接框 y≈212–407、俯视 y≈558–632，横向都落在弹窗内。纵向分别重叠约 73 和 8 px，不能换算成零件被遮面积。窄窗即使改成侧栏，也要重查图面缩小后是否还能核对。只需暂停做一次独立决定时可保留模态；来回查图时先试并排与定位。

## 哪些尺寸算得出，哪些仍是候选

|依据|复算与限制|
|---|---|
|旧桌面实测|宽 266 − 2×12 − 2×14 − 40 − 2×10＝154，两个轨道实际分成 115＋39 或 128＋26。每行各自算 `auto`，没有共用尾列。|
|旧桌面最小高度|外层 `#rail` 是高 688 的容器，标题与七个按钮共八个可见子项。54＋7×62＋7×4＋2×4＝**524**，原算式 520 少了标题到首行的间隔。容器顶 y＝72，标题 y＝76–130，首行从 134 开始，末行到 592，另留底距 4。|
|列表提案，CSS px|48＋3×44＋7×32＋2×16＋2×8＝452；每行多一行 20 则 592。前提是组间线含在间隔中，无额外行间距，20＋2×6 能满足内容和目标输入方式。触控、长中文和字号放大另测。|
|弹窗提案，CSS px|2×24＋40＋16＋280＋2＝386，仅算正文横向需求。还要与按钮组、标题、宿主最小宽及可用窗口比较。不是图 2 量值。|

## 单改投影列也会重画别处

第 7 稿仅要求把 01–05 的投影向左移约 40 个图像像素，保留 06、07 以及其余全部内容。两张 1585 × 992 原图左上为零点。在 y＝273、445、495、667、716、768、817 各取上下 16 像素，查 x＝210 到 309 内 RGB 均值小于 120 的首列。第 6 稿为 270、270、270、270、270、229、229，第 7 稿均为 228。阈值降至 90 时末行是 229。只可说接近同轴。墨迹左缘不是布局锚点。

排除前五行 x∈[210,350)、y∈[中心−18,中心＋18) 后，剩余 1,547,120 个像素中，61,004 个至少一个 RGB 通道绝对差大于 32。图面区 x∈[400,1585)、y∈[70,810) 有 43,788 个，06、07 区 x∈[0,390)、y∈[746,840) 有 2,427 个。轮廓、标题和按钮字边也有变化。两稿操作条蓝通道按 x∈[615,1295) 求行均值，超过 200 的下缘从 y＝927 到 928。不能据此断言按钮真实移动或业务数据改变。两稿均保留 7→6、备注和重核；与图 8 相比，仍缺普通编号、漏标提示、主俯视标题、复核进度、图注、教学限制及保存状态，另有搜索、缩放等概念控件。不得从生成图推导删改功能或重建工程几何。

## 原作给的是依据，不是组件配方

- [Things 展开任务](https://static.culturedcode.com/things/videos/2017-05-18-website-videos/5-checklists-mac-2.png)的底板向外伸，复选框和标题仍对齐。[快速查找](https://static.culturedcode.com/things/videos/2017-05-18-website-videos/7-quickfind-mac.png)的高亮在 Today，勾在 Prepare Presentation，不能把勾当成通用候选态。
- [Linear 复盘](https://linear.app/now/behind-the-latest-design-refresh)的侧栏对照同时调了图标、非活动文字和竖向间距，不能只归功于少画线。[Zed 源码](https://github.com/zed-industries/zed/blob/main/crates/ui/src/components/list/list_item.rs)区分常显、悬停和替换尾槽；[固定祖先目录](https://zed.dev/docs/project-panel#sticky-scroll)保留长列表上下文，短平列表无需照搬。
- [Windows 层次](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/layering)和[弹窗示图](https://raw.githubusercontent.com/MicrosoftDocs/windows-dev-docs/main/hub/apps/design/signature-experiences/images/layering_elevation_dialog_940.png)区分背景遮罩、窗边与操作区。[WinUI 源码](https://github.com/microsoft/microsoft-ui-xaml/blob/main/controls/dev/CommonStyles/ContentDialog_themeresources.xaml#L5-L36)本次所见默认边宽 1、高对比 2，内距 24、标题下距 12、按钮间距 8、宽度 320–548，均为该实现逻辑单位。[Radix 弹窗](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/_internal/base-dialog.css#L38-L56)引用[复合阴影 6](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/shadow.css#L21-L35)，包括外描边和多层阴影，不能把 6 当模糊半径。
- Apple [列表](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)、[材料](https://developer.apple.com/design/human-interface-guidelines/materials)、[面板](https://developer.apple.com/design/human-interface-guidelines/sheets)分别用于核查列含义、内容层与操作层、需要持续操作父视图时的非模态选择。不是 Windows 的像素表。
- OpenAI [图像提示指南](https://developers.openai.com/api/docs/guides/image-prompting)要求分开写改动与保留项；[概念到原型](https://developers.openai.com/codex/use-cases/idea-to-proof-of-concept)区分图像探索和后续实装验证。本轮只核对已有图像，不进入原型。外部网页与主分支会更新，以上为本次查阅记录。

## 换业务后必须改变选择

客服队列按首次响应时限排，工单 41、43 是同一客户的不同订单，42 是更紧急的另一客户。找错单时比较订单尾号、渠道和时间；不能按客户聚拢或用共底把 42 包进去。两个渠道相同时改用订单号。若都相同，先找能区分的原始流水。核退款时原对话与金额必须可见，窄窗不能用悬浮确认条盖住末条凭证。独立的「放弃未保存草稿」无需对照原对话，可打断确认。这是方法推演，未运行客服产品或真人试验。
