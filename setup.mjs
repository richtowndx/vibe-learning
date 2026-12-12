#!/usr/bin/env node
// 装好以后做的事：install.sh 最后运行它。图标坏了、程序挪了地方，也可以单独运行：node setup.mjs
//   1. 确认这台电脑上有能用的 AI 命令（pi、codex 或 claude，有一个就行；页面上的 AI 用哪个由 serve.mjs 自己检测）
//   2. 在「应用程序」里做「Vibe Learning」图标（mac/make-app.mjs），桌面上放一个指向它的快捷方式（只在 Mac 上）
//   3. 打开它：服务在后台开起来，浏览器打开首页
//   4. 打印几句用法
// 测试用的环境变量：VIBE_LEARNING_APP_DIR（图标放哪）、VIBE_LEARNING_DESKTOP（快捷方式放哪）、VIBE_LEARNING_NO_OPEN（不打开）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NAME = 'Vibe Learning';
const DATA = process.env.VIBE_LEARNING_HOME || process.env.VISUAL_LEARNING_HOME || path.join(os.homedir(), '.vibe-learning');
const PORT = Number(process.env.VIBE_LEARNING_PORT || process.env.VISUAL_LEARNING_PORT) || 4178;
const MAC = process.platform === 'darwin';
const APP_DIR = process.env.VIBE_LEARNING_APP_DIR || (writable('/Applications') ? '/Applications' : path.join(os.homedir(), 'Applications'));
const DESKTOP = process.env.VIBE_LEARNING_DESKTOP || path.join(os.homedir(), 'Desktop');
const APP = path.join(APP_DIR, NAME + '.app');
const notes = [];
// 页面上的 AI 用哪个命令：和 serve.mjs 一样，按 pi、codex、claude 的顺序找（VIBE_LEARNING_AGENT 指定的排在最前）
const AGENTS = ['pi', 'codex', 'claude'];
const LABEL = { pi: 'Pi', codex: 'Codex', claude: 'Claude Code' };

if (!MAC && process.platform !== 'linux') {
  console.error('Vibe Learning 目前只支持 Mac 和 Linux。');
  process.exit(1);
}

// 1. AI 命令
const which = (name) => { try { return execFileSync('/bin/sh', ['-c', `command -v ${name}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const found = [...(process.env.VIBE_LEARNING_AGENT ? [process.env.VIBE_LEARNING_AGENT] : []), ...AGENTS].map((a) => ({ a, bin: which(a) })).filter((x, i, all) => x.bin && all.findIndex((y) => y.a === x.a) === i);
if (!found.length) {
  console.error('找不到 pi、codex 或 claude。先装好其中一个并登录（Claude Code：https://claude.com/claude-code），再运行一次。');
  process.exit(1);
}
const agent = found[0].a;
if (found.some((x) => x.a === 'claude')) {
  try {
    const st = JSON.parse(execFileSync(found.find((x) => x.a === 'claude').bin, ['auth', 'status'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 }));
    if (agent === 'claude' && st && st.loggedIn === false) notes.push('Claude Code 还没登录：在终端运行 claude，照提示登录一次，再回来用。');
  } catch { /* 老版本没有这条命令，不管它 */ }
}

// 2. 图标（只在 Mac 上）
fs.mkdirSync(DATA, { recursive: true });
if (MAC) {
  fs.mkdirSync(APP_DIR, { recursive: true });
  execFileSync(process.execPath, [path.join(HERE, 'mac', 'make-app.mjs'), APP_DIR], { stdio: 'inherit' });

  // 桌面上放一个指向图标的链接；那里已经有别的同名东西就不动
  const link = path.join(DESKTOP, NAME);
  try {
    let st = null;
    try { st = fs.lstatSync(link); } catch { /* 没有 */ }
    if (st && st.isSymbolicLink()) fs.unlinkSync(link);
    if (!st || st.isSymbolicLink()) {
      fs.symlinkSync(APP, link);
      console.log(`桌面上放了快捷方式：${link}`);
    } else console.log(`桌面上已经有一个「${NAME}」，没有动它。`);
  } catch {
    notes.push(`桌面上的快捷方式没放上（没有权限）。可以在「应用程序」里找到 ${NAME}，把它拖到桌面或程序坞。`);
  }
}

// 3. 打开：Mac 上图标会把服务开起来（代码更新过就重启）再打开浏览器；别的系统直接运行 serve.mjs，它做的是同一件事
let up = false;
try {
  execFileSync(process.execPath, [path.join(HERE, 'serve.mjs')], { stdio: 'inherit' });
  for (let i = 0; i < 60 && !up; i++) {
    await new Promise((r) => setTimeout(r, 250));
    try { up = (await (await fetch(`http://127.0.0.1:${PORT}/__vl`, { signal: AbortSignal.timeout(500) })).json()).app === 'vibe-learning'; } catch { /* 还没起来 */ }
  }
} catch { /* 下面说 */ }
if (!up) notes.push(`首页没能自动打开。${MAC ? `点一下「${NAME}」图标试试；` : '运行 node "${HERE}/serve.mjs" 试试；'}还不行，看日志 ${path.join(DATA, 'server.log')}。`);

// 4. 用法
console.log(`
✓ Vibe Learning 装好了。${up ? '浏览器里已经打开了首页。' : ''}

以后怎么打开
${MAC ? `  · 点桌面上的「${NAME}」（「应用程序」里也有，可以拖到程序坞）
  · 或者在你的 AI 工具里打开 Vibe Learning` : `  · 运行 ${path.join(HERE, 'serve.mjs').replace(os.homedir(), '~')}（用 node 运行；服务开着的话直接打开浏览器）
  · 或者在你的 AI 工具里打开 Vibe Learning`}

怎么用
  1. 在首页写一句想学的东西，按回车。AI 一边讲一边画图；有先后的事，图会分几页，点「下一步」往下翻。
  2. 哪一段没看懂，用鼠标选中它，点「问 Claude」，问答会挂在旁边。
  3. 想看看自己懂没懂：鼠标移到回答上，点右上角的复述图标，用自己的话讲一遍，AI 会把你讲的画出来，帮你改对。

要知道的
  · 用的是你自己 AI 的额度，现在是 ${LABEL[agent]}。每个回答都认真想，比平时聊天花得多。
  · 学习记录只存在这台电脑上（${DATA.replace(os.homedir(), '~')}）。
  · AI 只读得到每个学习项目自己的文件夹。想让它讲你电脑上的代码、软件，在你的 AI 工具里说「让 Vibe Learning 能读我电脑上的文件」。
  · 更新：在你的 AI 工具里说「更新 Vibe Learning」。
${notes.length ? '\n还要注意\n' + notes.map((n) => '  · ' + n).join('\n') + '\n' : ''}`);

function writable(dir) {
  try { fs.accessSync(dir, fs.constants.W_OK); return true; } catch { return false; }
}
