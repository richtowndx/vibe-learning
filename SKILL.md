---
name: vibe-learning
description: 打开 Vibe Learning：一个在本机网页里学东西的小程序，问一句，AI 边讲边画一张图讲给你听。用户说「/vibe-learning」「打开 Vibe Learning」「打开学习页」「我想学 X」「用 Vibe Learning 学 X」「Vibe Learning 怎么用」「更新 Vibe Learning」「让 Vibe Learning 能读我电脑上的文件」「Vibe Learning 打不开 / 报错」「Vibe Learning 换一个 AI」「卸载 Vibe Learning」时使用。
---

# Vibe Learning

这个 skill 所在的文件夹（上面写的 Base directory）就是整个程序。学是在浏览器的网页里学，你——不管是 Claude Code、Pi 还是 Codex——只负责打开、更新、修问题。跟用户说话用中文、用大白话，不讲技术细节，除非他问。

页面上的 AI 用哪个命令行，`serve.mjs` 自己检测：按 **pi、codex、claude** 的顺序找，有哪个用哪个；他设了环境变量 `VIBE_LEARNING_AGENT=pi|codex|claude` 就用他指定的。你不用替它选，只要这台电脑上至少装了其中一个并登录了（见下面「出问题」）。

下面的命令里，`$VL` 指这个文件夹；端口是环境变量 `VIBE_LEARNING_PORT`，他没设就是 4178——下面写成 `${VIBE_LEARNING_PORT:-4178}`，`node "$VL/serve.mjs"` 打开时打印的那一行就是首页地址。

## 打开

```
open -a "Vibe Learning"
```

这是 Mac 上的图标。别的系统，或者提示找不到这个应用，就用：

```
node "$VL/serve.mjs"
```

两者一样：服务没开就在后台开起来，再在浏览器里打开首页（`http://127.0.0.1:4178`，端口不一样时见上面）。没有 `node` 命令，就用 `~/.vibe-learning/_node/bin/node`。

打开以后，用一两句话告诉他首页在浏览器里开好了。他是第一次用、或者问怎么用，照下面「怎么用」讲给他。

## 我想学 X

先照「打开」把服务开起来，等 `curl -s --noproxy '*' http://127.0.0.1:${VIBE_LEARNING_PORT:-4178}/__vl` 有回应，再替他开一个项目（`<他的原话>` 照原样放进 JSON）：

```
curl -s --noproxy '*' -X POST -H 'Content-Type: application/json' -H "Origin: http://127.0.0.1:${VIBE_LEARNING_PORT:-4178}" -d '{"q":"<他的原话>"}' "http://127.0.0.1:${VIBE_LEARNING_PORT:-4178}/api/new"
```

拿到 `slug` 后运行 `open "http://127.0.0.1:${VIBE_LEARNING_PORT:-4178}/<slug>/?ask=<他的原话，URL 编码>"`（Linux 上把 `open` 换成 `xdg-open`），页面会自己开始回答这句话。告诉他回答在浏览器里。

## 怎么用（讲给他听）

- 在首页写一句想学的东西，按回车。AI 一边讲一边画图；有先后的事，图会分几页，点「下一步」往下翻。
- 哪一段没看懂，用鼠标选中它，点「问 Claude」，问答会挂在旁边；还能在旁边接着追问，或者点开成一整页。
- 想看看自己懂没懂：鼠标移到回答上，点右上角的复述图标，用自己的话讲一遍，AI 会把他讲的画出来、帮他改对。改好的图能收进首页的「思维模型」。
- 用的是他自己装的那个 AI（Pi、Codex 或 Claude Code）的额度，每个回答都认真想，比平时聊天花得多。学习记录只存在这台电脑的 `~/.vibe-learning/` 里。

## 更新

```
VIBE_LEARNING_DIR="$VL" bash "$VL/install.sh"
```

会下载最新版、重启服务（Mac 上再重做一次图标），学习记录不动。跑完把最后那段「装好了」的话照着告诉他。

## 让它能读电脑上的文件

页面上的 AI 默认只读得到每个学习项目自己的文件夹。他想让它讲自己电脑上的代码、软件、设置时，先用一句话说清：打开以后它能读这台电脑上的所有文件；它也会上网查资料，网页里万一藏着骗 AI 的话，可能被骗去读私人文件。他同意了，在 `~/.vibe-learning/settings.json` 里写 `{"readAnywhere": true}`（文件已经有别的内容就只加这一项），下一次提问起生效。想关掉，删掉这一项。

## 出问题

- **点图标没反应、首页打不开**：运行 `node "$VL/serve.mjs"` 看它说什么；日志在 `~/.vibe-learning/server.log`。端口被占了，告诉他是哪个程序占的。
- **页面上说「找不到可用的 AI 命令」**：运行 `command -v pi codex claude` 看哪个在。一个都没有，问他想用哪个：Pi（`npm install -g @earendil-works/pi-coding-agent`）、Codex（`npm install -g @openai/codex`）还是 Claude Code，装好、登录，再运行 `node "$VL/serve.mjs" stop`，然后照「打开」再来一次。他想指定用哪一个，在他的 shell 配置里（`~/.zshrc` 或 `~/.bashrc`）加一行 `export VIBE_LEARNING_AGENT=pi`（或 `codex`、`claude`），重开终端、先 `stop` 再打开；`curl -s --noproxy '*' http://127.0.0.1:${VIBE_LEARNING_PORT:-4178}/__vl` 里的 `agent` 就是现在用的那个。
- **页面上说「没有登录」**：让他打开终端，用现在那一个登录：Pi 是运行 `pi` 后 `/login`，Codex 是 `codex login`，Claude Code 是运行 `claude` 照提示登录。登录完再问一次。
- **用 Pi、回答说不能上网查**：Pi 没有自带联网工具，要写在 `~/.vibe-learning/pi-mcp.json` 里（和 Pi 自己的 `~/.pi/agent/mcp.json` 一个格式，每个服务器加一行 `"exposure": "direct"`）。他电脑上的 Pi 已经配了联网的 MCP 服务器，就照着写一份、只留联网的那几个进去；文件里密钥用 `${环境变量名}` 取，不要把密钥抄进去。写完 `node "$VL/serve.mjs" stop`，再打开。
- **想换 Pi 用的模型**：`export VIBE_LEARNING_PI_MODEL=提供方/模型名`（比如 `zhipu/glm-5.4`，和 Pi 里 `/model` 列出来的一样）；不设就用他在 Pi 里选的默认模型。改完先 `stop` 再打开。
- **页面上说「连不上 AI」**：先看终端里那个 AI 自己能不能用。他上网要开代理的话，让他打开代理；代理写在 `~/.zshrc` 里的，Mac 上图标每次打开会自己读到，改过代理要重新点一下图标（服务已经开着的，先运行 `node "$VL/serve.mjs" stop`）。
- **用量到上限**：等额度恢复再问。

## 卸载

先 `node "$VL/serve.mjs" stop`，再删掉「应用程序」里的 `Vibe Learning.app`、桌面上的「Vibe Learning」快捷方式（Mac 上）和 `$VL` 这个文件夹。学习记录在 `~/.vibe-learning/`，要不要删问他。

## 改它

想改页面、回答的样子，或者再换一个 AI，在 `$VL` 里开一个会话（Claude Code、Pi、Codex 都行），先读 `AGENTS.md`。
