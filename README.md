# Vibe Learning

想学什么，写一句话。AI 回答你的时候，会一边讲一边把背后的道理画成一张图：有哪几样东西、它们怎么连、背后是哪条规律。看懂了图，你就能自己往下推。

它在你自己的电脑上运行，用你自己的 AI（Claude Code、Pi 或 Codex，有哪个用哪个）。

![首页：写一句想学的](docs/images/home.png)

![一步步翻的图：每页出一个变化，讲它的话就画在旁边](docs/images/step.png)

![翻到最后，整张图连起来](docs/images/answer.png)

## 能做什么

- **每个回答一张 AI 自己画的图**。图上写真名字（术语），每个跟一句大白话。讲的是有先后的事，图会一页一页翻：每页出一个变化，讲它的那句话就画在旁边，像老师在白板上边讲边画。
- **哪段没看懂，选中它接着问**。问答挂在旁边的备注里，备注还能展开成一整页，里面再选中再问。
- **记着你一路是怎么问下来的**。左边的目录、顶上的地图，重点的页可以标颜色。
- **复述**：想看看自己是不是真懂了，用自己的话讲一遍。AI 把你讲的画出来，和正确的对比，改掉想错的地方。改好的图可以收进首页的「思维模型」。
- **都在你自己的电脑上**：学习记录存在本机，提问用的是你自己 AI 的登录和额度。

## 安装

需要一台 Mac 或 Linux，装好并登录了 [Claude Code](https://claude.com/claude-code)、[Pi](https://github.com/earendil-works/pi) 或 [Codex](https://github.com/openai/codex) 中的一个（有 Pi 用 Pi，没有再找 Codex、Claude Code）。

**方法一（推荐）**：打开你的 AI 工具（Claude Code、Pi 或 Codex），把这句话发给它：

```
帮我安装 Vibe Learning：https://github.com/richtowndx/vibe-learning
```

一两分钟就装好。装好后浏览器会自己打开首页，桌面上多一个「Vibe Learning」图标（Mac 上），AI 会告诉你怎么用。

**方法二**：打开「终端」，粘贴这一行，按回车（装到 `~/.claude/skills/vibe-learning/`）：

```
git clone https://github.com/richtowndx/vibe-learning ~/.claude/skills/vibe-learning && bash ~/.claude/skills/vibe-learning/install.sh
```

主要用 Pi 的话装到 `~/.agents/skills/vibe-learning/`（Pi 从这里读技能）：

```
git clone https://github.com/richtowndx/vibe-learning ~/.agents/skills/vibe-learning && bash ~/.agents/skills/vibe-learning/install.sh
```

电脑上没有 `git`（新 Mac 会弹窗让你装），用这一行，不用 git：

```
curl -fsSL https://raw.githubusercontent.com/richtowndx/vibe-learning/main/install.sh | bash
```

有的网络连不上 `raw.githubusercontent.com`（报 `Failed to connect`），那就用上面的 `git clone`。主要用 Pi 的话，在最后那个 `bash` 前面加上 `VIBE_LEARNING_DIR="$HOME/.agents/skills/vibe-learning" `。

### 给 AI 看：帮用户安装时照这个做

1. 在终端运行 `curl -fsSL https://raw.githubusercontent.com/richtowndx/vibe-learning/main/install.sh | bash`；连不上 raw.githubusercontent.com 的话，改成先 `git clone https://github.com/richtowndx/vibe-learning <安装目录>`，再运行 `<安装目录>/install.sh`（用户主要用 Pi，安装目录用 `~/.agents/skills/vibe-learning`）。它会确认这台电脑上有 pi、codex 或 claude 中的一个，把程序放到 `~/.claude/skills/vibe-learning/`（同时是一个 skill，以后用户打 `/vibe-learning` 就能用；装到 `~/.agents/skills/` 的话，Pi 里打 `/skill:vibe-learning`），没有 18 版以上的 Node 就下载一份只给它用的（放在 `~/.vibe-learning/_node/`），再在「应用程序」里做图标、桌面放快捷方式（这两步只在 Mac 上）、打开首页。不需要管理员密码。
2. 中途出错，照报错的话处理。多半是网络：上 GitHub 或 nodejs.org 要开代理的，请用户打开代理再运行一次。
3. 跑完，把最后「装好了」那一段原样转告用户。

## 怎么用

- **打开**：点桌面上的「Vibe Learning」（Mac 上；「应用程序」里也有，可以拖到程序坞），或者在你的 AI 工具里打开 Vibe Learning（Claude Code 里打 `/vibe-learning`，Pi 里打 `/skill:vibe-learning`），或者运行 `node ~/.claude/skills/vibe-learning/serve.mjs`（装在别处就换成那个路径）。
- **学**：在首页写一句想学的东西，按回车。有先后的事，图会分几页，点「下一步」往下翻。
- **追问**：哪一段没看懂，用鼠标选中它，点「问 Claude」。
- **复述**：鼠标移到回答上，点右上角的复述图标，用自己的话讲一遍。

## 要知道的

- **花的是你自己 AI 的额度**。每个回答都认真想，一个回答一般要一两分钟（模型慢的话要几分钟），比平时聊天花得多。
- **学习记录**存在 `~/.vibe-learning/`，只在你的电脑上。
- **AI 能碰什么**：能上网查资料（用 Pi 时要先把联网工具配好，见下面「换一个 AI」）；只读得到每个学习项目自己的文件夹；只能往项目的 `files/` 里存东西；不能运行命令。想让它讲你电脑上的代码、软件，在你的 AI 工具里说「让 Vibe Learning 能读我电脑上的文件」（会先跟你说清楚风险）。
- 目前支持 Mac 和 Linux，页面和回答都是中文。

## 更新和卸载

- **更新**：在你的 AI 工具里说「更新 Vibe Learning」，或者再运行一次上面那行安装命令。学习记录不动。
- **卸载**：在你的 AI 工具里说「卸载 Vibe Learning」。

## 换一个 AI

支持 Claude Code、Pi 和 Codex。页面上的 AI 用哪个，`serve.mjs` 自己检测：按 pi、codex、claude 的顺序找，有哪个用哪个；环境变量 `VIBE_LEARNING_AGENT=pi|codex|claude` 可以指定。现在用的是哪个，`curl -s http://127.0.0.1:4178/__vl` 回答里的 `agent` 就是。

- **Pi**：它没有自带的联网工具，要把它能用的联网 MCP 写在 `~/.vibe-learning/pi-mcp.json` 里（和 Pi 自己的 `mcp.json` 一个格式，每个服务器加一行 `"exposure": "direct"`），下一次提问起生效。模型用 `VIBE_LEARNING_PI_MODEL` 指定，不设就用 Pi 自己的默认模型。
- **Codex**：只读沙箱，能上网查，但存不了 `files/`。
- **Claude Code**：能上网查，也能存 `files/`。

想换成别的命令行 AI，把这个仓库交给你的 AI，让它先读 `AGENTS.md` 的「换成别的 AI」，在 `serve.mjs` 里加一条和 `startPi`、`startCodex` 并列的路就行。

## 它是怎么运转的

```
浏览器里的页面  ⇄  serve.mjs（本机的小服务，127.0.0.1:4178）  ⇄  命令行 AI（pi / codex / claude，自动检测）
                         │
                  ~/.vibe-learning/<项目>/：问答、资料
```

页面把问题和这一页的来龙去脉发给本机的小服务，小服务调用你电脑上的 AI（pi、codex 或 claude），回答边写边传回页面，页面边收边画。回答的格式和画图的规矩在 `answer-spec.md`，设计为什么是现在这样在 `docs/design.md`，改它之前先读 `AGENTS.md`。

## 来历

Fork 自 [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning)，在它的基础上加了 Pi、Codex 和 Linux 的支持。

## 协议

[MIT](LICENSE)。页面用到的开源库（marked、DOMPurify、KaTeX）和它们的协议见 [`vendor/`](vendor/README.md)。
