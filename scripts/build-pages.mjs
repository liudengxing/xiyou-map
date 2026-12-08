#!/usr/bin/env node
/* 生成 GitHub Pages 分支（gh-pages）的文件树，并做一次自检。
 *
 * 为什么要有这个脚本：
 *   ① 站点只需要运行所需文件：`角色详设/`（约 9 MB 设计稿）和 `docs/` 不进站点，其余原样发布。
 *   ② 有人从仓库刚克隆时就跑过，产物得跟线上一致，所以内容一律取自 git 对象（默认 origin/main），
 *      不看工作区里正在改的东西。
 *   ③ 发布目录里要带一个空文件 `.nojekyll`：GitHub 要等这个文件存在才按「静态文件原样发布」处理。
 *      在那之前它会先按 Jekyll 跑一遍，而 Jekyll 不发布以 `_` 开头的目录——`scenes/_template/`
 *      只是其中一部分；带 .nojekyll 之后 scenes/ 整个原样上线。
 *   ④ 用完就删的产物容易漂，所以脚本自己把运行时引用的文件逐个核一遍。
 *
 * 用法（仓库任意分支、工作区改没改都可以跑）：
 *   node scripts/build-pages.mjs [ref]     # 默认 ref = origin/main
 *
 * 产出：仓库根下 `_pages/`（已 gitignore）。发布方式见 README「在线版（GitHub Pages）」。
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync, existsSync, copyFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const ROOT = process.cwd();
const OUT = join(ROOT, "_pages");
const ref = process.argv[2] || "origin/main";

const git = (...args) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "buffer", maxBuffer: 256 * 1024 * 1024 });
const gitText = (...args) => git(...args).toString("utf8");

// —— 1. 清场 ——
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// —— 2. 按 ref 的树展开：只取站点运行需要的文件 ——
const SITE = [/^index\.html$/, /^assets\//, /^scenes\//, /^pic\//, /^README\.md$/, /^\.gitignore$/];

const tracked = gitText("ls-tree", "-r", "-z", "--name-only", ref).split("\0").filter(Boolean);
let copied = 0;
let skipped = 0;
for (const path of tracked) {
  if (!SITE.some((re) => re.test(path))) {
    skipped++;
    continue;
  }
  const dest = join(OUT, path);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, git("show", `${ref}:${path}`));
  copied++;
}

// 发布时的一个坑（第 100 轮踩过一次）：本机 git 系统配置是 core.autocrlf=true，
// 走「复制到分支工作树再 git add」的路子，CRLF 文件会被静默转成 LF 入库，
// 线上 app.js 每个 \r 都消失（103299 字节 vs 仓库的 105660）。发布请用
//   git hash-object --no-filters + git update-index --cacheinfo
// 按字节直接入库，或先在这个工作树里 `git config core.autocrlf false`。
// 本脚本写出的是 `git show` 的原始字节，不含工作区转换。

// main 上 scenes/shared/ 只有 dialog.js 与 paper-ui.css；场景页里的 boot.js 引用是后续分支加进来的。
// ref 上缺它时从工作区补一份，免得线上场景页 404、连兜底提示都没有。
if (!existsSync(join(OUT, "scenes/shared/boot.js")) && existsSync(join(ROOT, "scenes/shared/boot.js"))) {
  mkdirSync(join(OUT, "scenes/shared"), { recursive: true });
  copyFileSync(join(ROOT, "scenes/shared/boot.js"), join(OUT, "scenes/shared/boot.js"));
  console.log(`note         : scenes/shared/boot.js 不在 ${ref} 上，已从工作区补齐`);
  copied++;
}

// —— 3. 发布标记 ——
writeFileSync(join(OUT, ".nojekyll"), "");

// —— 4. 自检：主站与各场景页引用的文件都得在 ——
const served = new Set();
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else served.add(relative(OUT, p).replace(/\\/g, "/"));
  }
})(OUT);

const bad = [];
if (!served.has(".nojekyll")) bad.push(".nojekyll");
for (const p of ["index.html", "assets/css/style.css", "assets/js/app.js", "assets/js/data.js"]) {
  if (!served.has(p)) bad.push(p);
}

const mainHtml = readFileSync(join(OUT, "index.html"), "utf8");
for (const m of mainHtml.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const p = m[1].split("?")[0];
  if (/^(https?:|data:|#)/.test(p)) continue;
  if (!served.has(p)) bad.push(`index.html -> ${p}`);
}

const sceneRoot = join(OUT, "scenes");
if (existsSync(sceneRoot)) {
  for (const d of readdirSync(sceneRoot, { withFileTypes: true })) {
    if (!d.isDirectory() || ["shared", "vendor"].includes(d.name)) continue;
    const dir = join(sceneRoot, d.name);
    const page = join(dir, "index.html");
    if (!existsSync(page)) continue;
    const html = readFileSync(page, "utf8");
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"|"(?:three|papercraft\/)":\s*"([^"]+)"/g)]
      .map((m) => m[1] || m[2])
      .filter((r) => r && !/^(https?:|data:|#)/.test(r));
    for (const r of refs) {
      const p = r.split("?")[0];
      if (!existsSync(join(dir, p))) bad.push(`scenes/${d.name} -> ${p}`);
    }
  }
}

console.log(`ref          : ${ref}`);
console.log(`copied       : ${copied}（跳过 ${skipped} 个非站点文件：docs/、角色详设/、scripts/ 等）`);
console.log(`served files : ${served.size}`);
console.log(`output       : ${OUT}`);
if (bad.length) {
  console.error("MISSING:\n  " + bad.join("\n  "));
  process.exit(1);
}
console.log("self-check   : OK —— 运行时引用的文件全部存在");