// Vibe Learning 给页面上的 AI（pi）用的扩展：pi 自己的文件工具不管路径，这里把它们圈在一个范围里，
// 照 serve.mjs 里 CLAUDE_TOOLS 的意思：读，只读得到这个学习项目的文件夹和材料里列出的资料路径（readAnywhere 时整台电脑都能读）；
// 写，只往这个项目的 files/ 里写。运行命令的工具不归这里管：serve.mjs 起 pi 时根本没把 bash 列进 --tools。
// 范围由 serve.mjs 用环境变量传进来：
//   VL_CWD            项目文件夹
//   VL_READ_ROOTS     JSON 数组，读得到哪些文件夹
//   VL_READ_ANYWHERE  为 1 时不限读
//   VL_WRITE_ROOT     只往这个文件夹里写
//   VL_CAN_WRITE      为 1 时写工具可用；不为 1 就把它收起来（注册成 hidden，模型看不到、也调不到）
// 用法（serve.mjs 会这么起）：pi -p --no-extensions -e pi/agent-tools.ts --tools read,grep,find,write …
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { createFindTool, createGrepTool, createLsTool, createReadTool, createWriteTool } from "@earendil-works/pi-coding-agent";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cwd = process.env.VL_CWD || process.cwd();
const readAnywhere = process.env.VL_READ_ANYWHERE === "1";
const readRoots: string[] = process.env.VL_READ_ROOTS ? JSON.parse(process.env.VL_READ_ROOTS) : [cwd];
const writeRoot = process.env.VL_WRITE_ROOT || path.join(cwd, "files");
const canWrite = process.env.VL_CAN_WRITE === "1";

const real = (p: string) => {
  try { return fs.realpathSync(p); } catch { return p; }
};
// 要写的文件常常还不存在，realpath 会失败：把它所在的、已经存在的那一层解析一下，免得用链接绕出去
const realish = (p: string) => {
  const r = real(p);
  return r === p ? path.join(real(path.dirname(p)), path.basename(p)) : r;
};
const resolve = (p: unknown) => path.resolve(cwd, String(p ?? "").replace(/^~(?=\/|$)/, os.homedir()));
const inside = (f: string, root: string) => f === root || f.startsWith(root + path.sep);
const canRead = (p: unknown) => readAnywhere || readRoots.some((root) => inside(realish(resolve(p)), real(root)));
// 看它所在的文件夹：files/../x 这样的也算在外面
const canWriteTo = (p: unknown) => inside(realish(path.dirname(resolve(p))), real(writeRoot));

const READ_DENIED = "读不到这个文件：这台电脑上你只读得到这个学习项目的文件夹，和材料里列出的资料路径，别处的文件读不到。";
const WRITE_DENIED = "存不了这个文件：你只能往这个项目的 files/ 里写。";

type Params = { path?: unknown };
type AnyTool = ReturnType<typeof createReadTool>;

export default function (pi: ExtensionAPI) {
  // 包一层：范围内的照原来的做，范围外的当成失败的调用交回去，模型就知道读（存）不了
  const guard = (tool: AnyTool, check: (p: Params) => boolean, denied: string): AnyTool => ({
    ...tool,
    execute: (id, params, signal, onUpdate) =>
      check(params as Params) ? tool.execute(id, params, signal, onUpdate) : Promise.resolve({ content: [{ type: "text", text: denied }], details: { blocked: true }, isError: true }),
  });
  const optional = (check: (p: unknown) => boolean) => (p: Params) => p.path == null || p.path === "" || check(p.path);
  const deniedRead = (tool: AnyTool) => guard(tool, optional(canRead), READ_DENIED);

  pi.registerTool(deniedRead(createReadTool(cwd)));
  pi.registerTool(deniedRead(createGrepTool(cwd)));
  pi.registerTool(deniedRead(createFindTool(cwd)));
  pi.registerTool(deniedRead(createLsTool(cwd)));
  const write = createWriteTool(cwd);
  if (canWrite) pi.registerTool(guard(write, (p) => p.path != null && canWriteTo(p.path), WRITE_DENIED));
  else pi.registerTool({ ...write, exposure: "hidden" });
}
