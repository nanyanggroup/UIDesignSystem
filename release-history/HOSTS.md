# ProductCraft：各宿主的 Skills 目录与调用方式

2027-01-01 核对官方文档。下表针对本地文件安装；项目路径相对**使用技能的项目根目录**，`~` 指运行宿主的用户主目录，不代表云端账号。

Windows 临时项目实测：Amp CLI 只列出一个 ProductCraft 入口。两种模式使用同一个技能名；需要试用版时在任务中加“用 Pro 模式”。旧的独立 Pro 命令不再注册。未测试模型自动选择，Claude Code、Cursor 和 Gemini CLI 未实机验证，未更改真实全局配置。

## 已有 Git 检出时

复制 `release/using-productcraft` 到下表的父目录，或在外部源目录运行 `node manage.mjs install <skills父目录>`。只装一份，不要跨作用域重复。已有旧版请先看[迁移说明](README.md)。

| 宿主 | 项目级父目录 | 本机全局父目录 | 发现与调用 | 重载与限制 |
| --- | --- | --- | --- | --- |
| Amp | `.agents/skills/` | `~/.config/agents/skills/`；也读 `~/.agents/skills/`、`~/.config/amp/skills/` | `amp skills list` 查看；按名称和描述匹配，也可直接要求使用 `using-productcraft`。 | CLI 命令面板选 `thread: reload configuration`；仅列出不会刷新线程。左列三个用户目录均先于项目，同名只取首个。 |
| Codex CLI / IDE | `.agents/skills/` | `~/.agents/skills/` | 从工作目录逐级查到仓库根；可按名称匹配，或用 `/skills` 选择、输入 `$using-productcraft`。 | 自动检测，未出现则重启 Codex。同名项不合并，可能同时列出。 |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` | `/skills` 查看；按描述匹配或输入 `/using-productcraft`。 | 自动检测 `SKILL.md` 文本变化；未出现用 `/reload-skills`。同名时企业级优先于个人，个人优先于项目。 |
| Cursor（Agents Window） | `.cursor/skills/` 或 `.agents/skills/` | `~/.cursor/skills/` 或 `~/.agents/skills/` | 启动时扫描，按上下文匹配；在 Customize → Skills 查看，聊天中输入 `/` 搜索 `using-productcraft`。 | 未见专用重载命令，未出现可重启应用再查。手动选择默认只附于一条消息；终端界面的目录不同。 |
| Gemini CLI | `.gemini/skills/` 或 `.agents/skills/` | `~/.gemini/skills/` 或 `~/.agents/skills/` | 会话开始时扫描；`/skills list` 查看。点名请求或按描述匹配，模型调用 `activate_skill`，确认后加载。 | `/skills reload` 或 `/skills refresh`。项目优先于用户，同级 `.agents` 优先于 `.gemini`。 |

## Git 来源与在线边界

- **已有真实仓库地址时**，可先用 Git 检出含所选包的版本，再走上面的本地安装。Amp 的 `amp skill add <source>` 支持 Git 和本地路径；Codex 的 `$skill-installer` 可指定其他仓库及技能子目录；Gemini CLI 支持 `gemini skills install <Git地址> --path <包相对路径> --scope workspace`（省略作用域默认装到用户目录）。这些是宿主自带方式，不等于运行包内管理脚本。
- **Claude Code** 可将完整技能目录纳入目标项目的 `.claude/skills/` 并随 Git 分发。**Cursor** 也可随项目目录分发；其从 GitHub 导入市场的入口要求插件与 `.cursor-plugin/marketplace.json`，不能当作裸技能目录导入器。
- **在线宿主**只读得到其运行环境可访问的文件。本机安装不等于云端安装。Amp 托管技能仓库只接受文本；Cursor 的个人云同步仅覆盖 `~/.cursor/skills/`，需主动开启。Gemini CLI 文档提示免费层及 Google One 用户已转向 Antigravity CLI，本表不推断后者兼容。
- **纯文本对话**可粘贴入口正文和任务所需的引用材料作为上下文；不会因此注册技能、读取本地相对路径、执行脚本或获得工具权限。

## 官方原文

- Amp：<https://ampcode.com/docs/customize/skills>
- Codex：<https://developers.openai.com/codex/skills/>
- Claude Code：<https://code.claude.com/docs/en/skills>
- Cursor：<https://cursor.com/docs/context/skills>（当前页面使用 Grok Build 名称，表中取 Agents Window 一栏）
- Gemini CLI：<https://geminicli.com/docs/cli/skills/>
