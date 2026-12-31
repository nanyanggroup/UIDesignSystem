# 叠图：清单核对和图上配对

用户退回的图里，左右两栏的 06 都贴着底色。`craft-05/proof.mjs` 另写了一张没有行内距的表，实装组件通过检查也保护不了校样。保留原图 `craft-06/e598b1f3-image.png` 和旧脚本追因，撤回旧图作为视觉依据的资格。以下是作者自查，两个方向都未获批准。

## 同一图纸的三种读法

`craft-06/sheet.html` 是退稿对照。旧图能靠实心和虚线分出 06、07，底栏也写了保留号。问题在于普通号、漏标和操作对象都围圈，图上只能看出两处有关，读到保留号要离开图纸。右栏补充零件身份，不能断言每个人都要读完三处才知道后果。

[Dilum Sanjaya 的仓库演示](https://x.com/DilumSanjaya/status/2106426962738880879) 第 54 秒，蓝车角框、TRK-2603 和侧栏编号相互指认，虚线另表路径。[发动机演示](https://x.com/DilumSanjaya/status/2054968280864133585) 第 20–29 秒，逐件选择时说明贴近部件，也挡住部分形状。31–35 秒旋转时，33 秒入口字样撞上标题，尾端几个号拥挤。这里取同号联动，放弃浮卡和旋转。沿用下表 Figma、Adobe 的固定参照，Shapr3D 的局部选区，Linear 和 Things 的行内分组，Raycast 的边侧索引和 Apple 的图外工具。右站有空白才走外沿连线，不能推广成自动避碰。

[Apple 焦点与选择](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection) 要求尊重平台行为，避免无故移动焦点。[作者 Lens 3](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md) 提倡明确视觉主张、删去无关配件。[作者令牌表](https://github.com/dickwu/apple-design-skill/blob/main/references/tokens.md) 的间距和 0.3–0.4 秒建议不能当作 Apple 规定。以下都是项目试值，三稿都是浏览器实现。

|稿件|去色后的识别依据|代价和推翻条件|
|---|---|---|
|instrument 精密仪器|纸边、对中线、切角号、等宽数列，先看上下同轴再对列。|技术线最多。若频繁把纸边和基准线看作引线，减线。|
|desktop 现代桌面|以明暗分面读形状，索引先看缩略图和名称，再看第二行站位与投影。|同型销轴缩略图相同，不能代替站位。若跨行找号慢，换回数字列。|
|studio 创意工具|选区角点、紧凑图层、底部并列显示实际选区轮廓。|给轮廓留空间减少可见行，暗底细线在小图偏弱。若预览被误认成另一件，撤掉缩略对照。|

先定 `intent.md`，用实际组件裁右站。首轮填色吞孔内圈，主俯换行，见 `rejected/`；修正后见 `study/`。全屏复查时，悬停未选的 07 也会亮成 06 的实心底，改成浅底虚框。预览后同时点亮主视端面、俯视两端，保留号靠近图，件数、备注合并和重核靠近确认。撤销恢复两个号。重做后补 08，交接单为七件，不重排旧号。

在项目根用 PowerShell 设置 `$p='.amp/in/artifacts/craft-07'`，依次运行 `node $p/build.mjs`、`node $p/check.mjs`、`py $p/compare.py`。需项目 Playwright、Edge、Pillow 和原对照图。三稿在隔离环境从 B 版开始。`comparison.png` 左上为旧稿，`gray.png` 是去掉应用标题的右站裁片，`*-fragment.png` 保留原像素。`audit.json` 记录实际字体、行边距、反向取样与完整流程。中文为 Microsoft YaHei UI，工业和创意稿号码用 Consolas，桌面稿用 Segoe UI。100、160、130 ms 只用于局部提示。将端点动画定位到半程再反向，比较瞬间比例，连续切换六轮后查终值和写入数。录像不调整播放速度。960 窄窗与 125% CSS 缩放分开测；未测系统 DPI、真实工程识图、独立评图或真人任务。三稿同时改变多项变量，不能据此归因或排名。

## 七段原作改变了什么

时间从各自媒体开头算。每项先记画面，再写本次取舍和失效条件。只取演示中的产品画面。原片的操作间隔、剪辑和播放速度不能定出产品的动画参数。抽帧文件在本机证据目录 `sources/`。

|原作和取样位置|画面所见|本次决定和边界|
|---|---|---|
|[Apple WWDC25 356](https://developer.apple.com/videos/play/wwdc2025/356/) [原片](https://devstreaming-cdn.apple.com/videos/wwdc/2025/356/6/689577bd-34c7-48cb-ba66-22d13d7aca5a/downloads/wwdc2025-356_sd.mp4) 669–677、682–686 秒，safari、wwdc6|Safari 底部地址文字和线形工具分开，搜索时两侧圆控件留在前景，后方文字接近边缘时淡出。|图纸版把工具放在纸外，文字和图形各有位置。工程标注不容淡出，用不透明底栏留出实地，不照搬玻璃。|
|[Linear 更新记录](https://linear.app/changelog/page/10) [提及操作](https://webassets.linear.app/files/ornj730p/production/050d13645670b6d63bc2f4eeeef768fdcfdb8732.mp4) 4.44、8.89、13.33 秒，ls212|输入 @ 后候选缩小，底色包住图标和编号，最终正文插入 M-492。|给编号和末列留内距，当前项和已提交项分开。提及可以立即插入，合并会改件数，必须另行确认。|
|[Figma 选择图层](https://help.figma.com/hc/en-us/articles/360040449873-Select-layers-and-objects) [原图](https://help.figma.com/hc/article_attachments/31672085673751) 与[演示](https://d33v4339jhl8k0.cloudfront.net/docs/assets/5aa962fe2c7d3a2c4983093d/images/5c803ff204286350d088b9d2/file-BqvCdNDvUc.gif) 3.96、7.93、11.90 秒，fig43、fig42|Select Layer 菜单列出对象，选框换对象，画布内图形留在原位。|图上点号，清单同步。密集引线会让命中含糊，保留键盘和清单路径，不靠自动移动画布找对象。|
|[Adobe XD 组件状态](https://helpx.adobe.com/xd/desktop/help/create-component-states.html) [演示](https://helpx.adobe.com/content/dam/help/en/xd/help/create-component-states/jcr_content/main-pars/multi_column/col-50-50-c2/image_1323606399/ScreenRecorderProject46.gif) 4.13、8.27 秒，ad73|右侧 Hover 和 Default 切换，画布控点位置固定。|预览改轮廓，不换参照系。悬停不能替代勾选；触屏和减动仍要看见候选及结果。|
|[Things 功能实演](https://culturedcode.com/things/features/) [原片](https://static.culturedcode.com/things/videos/2017-05-18-website-videos/1-design-hotels-3-mac-2.mp4) 8.62、17.24、25.87 秒，things33|Book hotels 标题和清单用缩进分层，内容增长时底部图标让位。|阅读备注允许换行增高；跨行找不同投影时保留列锚点。内容增高后重新检查末行和工具，不用固定行高裁字。|
|[Raycast Windows](https://www.raycast.com/windows) [文件搜索](https://misc-assets.raycast.com/x-onboarding/file-search.mp4) 0、9.36、18.72 秒，ray712|列表与右侧预览并排，动作在底部，删除只在局部用红色。|清单版让选中行带动右图，预览、撤销用次级样式。若先看形状才知道对象，宽清单会抢图纸空间。|
|[Shapr3D](https://www.shapr3d.com/) [官方剪辑](https://cdn.prod.website-files.com/5fcde6f56fdac5769934eead%2F6a69b5a7c6a7716b55469f5f_homepage-hero_2026-07-28-comp_mp4.mp4) 23、25、27、28 秒，sh45|手写笔操作中青色部件与灰色结构可分，工具靠边，模型转动。帮助中心 Items Manager 返回 403。|保留邻件作参照，颜色再配实虚轮廓。不能从剪辑推断笔延迟、原生过渡或撤销行为，也不把三维旋转搬给二维图纸。|

## 同一件，先读哪一边

两版都从 ZL-24 B 版的右站 06 主视开始。先点 07 再回 06。进入合并，选择 07，检查预告的 7 件变 6 件，再点一次反悔，按 Esc 返回。重新选定并合并后两处都应为 06。撤销再重做，补标中站滚轮 08，逐件核对，生成本机交接单，从右站返回草稿。未联网发送。编号、同站、同名都不能单独证明真实工程件相同。

- `list.html` 先读左表的站位和投影，再看右图同号引线。选中底色铺满，短竖线不推字，末列靠右。灰底操作区换内容，不盖图。适合逐件扫查；960 宽时图纸细字偏小，需要放大。
- `sheet.html` 先在纸上找对应形状，点虚线号配对，底栏确认。右边窄索引补上零件名，避免同站两个部件只剩相同文字。比早期横排索引多留出图纸高度，牺牲跨行比较和长名的可见条数。若必须频繁回表找站位，就推翻图纸优先的选择。
- `same.png` 与 `distinct.png` 每张左边强调名称，右边强调站位和投影。两侧取同一组件、同一数据，只切换字重归属。重复名称时右侧能突出主俯差异；站位和投影恒定时右侧浪费强调。异名组只测排版，不作图纸事实。两版整页同时改变了布局和路径，不能拿来归因某一个变量。
- 清单版实测中文 Microsoft YaHei UI，标题 24、字标 17、行文 15 px，字重 400 和 700。26 px 标志的空心线条和竖隔线让图名先读。白纸与灰工作区靠明度和纸边分开，绿色连当前对象，蓝环表示键盘焦点，未配对另有文字。净空下限 8 CSS px 仅为这份试稿的报警线；宽屏选中行扣去竖线仍有 20 px。不能据此批准其他项目。

## 返工与复验

窄窗初稿的 06 没被挡，但前一行被表头切字，07 在面板下方。现按可见行重算滚动末端，打开配对时兼顾候选和当前项。图纸放大后允许用户把局部拖出视口；检验时主动把两个号移入视口，退出不替用户复位。补齐漏件后撤掉「未标记」图例。

输入立即改选中、候选和按钮；只有同一标记的辅助轮廓做透明度和缩放过渡。120、180 ms 是试定值，来自本地令牌。中途反向比较前后透明度，连续六轮后查实际编号、图上标记和操作日志；减动检查静态对应和零动画。不能据此声称速度连续、真机流畅或使用者看得懂。

在项目根目录以 PowerShell 设置 `$p='.amp/in/artifacts/craft-06'`。按顺序运行 `node $p/run.mjs`、`node $p/edge.mjs`、`py $p/pixels.py`，需要本机浏览器、项目 Playwright 和 Pillow。会重建两份离线 HTML、原速 WebM 和截图；MP4 为原时间轴转码。看 `audit.json`、`run.log`、`edge.log`、`pixels.log`。PNG 检查仅针对本试稿的纯色留白带、尺寸和无损拼接，弹窗另看完整截图。长名 50 行只施压排版，125% 是 CSS 缩放。验证规范用 `node tools/design-spec.mjs check --spec $p/app/design-spec.json --root $p/app`，排版用 `node verification/evaluation/verify-typography.mjs --root $p/app --page index.html --out <新目录>`。规范与字体探针范围为清单版，不把图纸索引伪装成表格。
