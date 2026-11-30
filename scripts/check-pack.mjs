#!/usr/bin/env node
/**
 * 交付包是否还是「当前代码」的（只读，不打包）。
 *
 * 小米交付包（`西游记时序图-小米 vibeCoding 大赛/`）在 .gitignore 里，不该进仓库，但也就没有
 * 任何东西会提醒它已经过时——第 52 轮那次就是因为没人比对，包里缺了 `print.js` 与
 * `geo-inline.js` 还没被发现。这里做四件事：
 *
 *   1. dist/ 里每个文件与仓库同名文件比 SHA-256（比大小弱，等长改动也抓得到）；
 *   2. zip 条目名与 dist 一一对应；
 *   3. 解开 zip 每个条目，比 SHA-256 与内记录的 CRC-32；
 *   4. 入口与安全（README/index、绝对路径、禁用扩展名）；
 *   5. 必需文件清单（scripts/pack-manifest.json）：仓库、dist、zip 三处都得齐，
 *      多一个少一个都算失败。第 89 轮白名单漏了 scenes/shared/quest.js、包里黑风山 404，
 *      而当时只比「包与仓库一致」，两边同时缺件就查不出来（第 90 轮返工）。
 *
 * 目录不存在时输出 SKIP 并以 0 退出：交付包是本地产物，克隆下来的仓库本来就没有它。
 * 负向用例由 `scripts/check-pack-negative.py` 用 PACK_ROOT 指到隔离副本上跑。
 *
 * 用法：node scripts/check-pack.mjs
 *      PACK_ROOT=<绝对路径或仓库相对路径> node scripts/check-pack.mjs
 */

import { readFileSync, statSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { dirname, join, relative, resolve, isAbsolute } from "node:path";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const DEFAULT_OUT = join(ROOT, "西游记时序图-小米 vibeCoding 大赛");
const OUT = process.env.PACK_ROOT
  ? (isAbsolute(process.env.PACK_ROOT) ? process.env.PACK_ROOT : resolve(ROOT, process.env.PACK_ROOT))
  : DEFAULT_OUT;
const DIST = join(OUT, "dist");
const ZIP = join(OUT, "西游时序-取经路线交互舆图.zip");

const problems = [];
const note = (msg) => problems.push(msg);

if (!existsSync(DIST) || !existsSync(ZIP)) {
  console.log("SKIP 交付包不存在（本地产物，未随仓库分发）");
  process.exit(0);
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

/* CRC-32（zip 的校验值）：查表算，不引依赖 */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** @returns {{name:string,size:number,crc:number,method:number,compSize:number,localOffset:number}[]} */
function zipEntries(path) {
  const buf = readFileSync(path);
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error("no end-of-central-directory record");
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const out = [];
  for (let i = 0; i < count; i += 1) {
    if (buf.readUInt32LE(off) !== 0x02014b50) throw new Error("bad central directory entry");
    const method = buf.readUInt16LE(off + 10);
    const crc = buf.readUInt32LE(off + 16);
    const compSize = buf.readUInt32LE(off + 20);
    const size = buf.readUInt32LE(off + 24);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const commentLen = buf.readUInt16LE(off + 32);
    const localOffset = buf.readUInt32LE(off + 42);
    const name = buf.toString("utf8", off + 46, off + 46 + nameLen);
    out.push({ name, size, crc, method, compSize, localOffset });
    off += 46 + nameLen + extraLen + commentLen;
  }
  return { buf, entries: out };
}

/** 从 zip 里真正解出一条条目的内容 */
function readEntry(buf, e) {
  if (buf.readUInt32LE(e.localOffset) !== 0x04034b50) throw new Error(`bad local header: ${e.name}`);
  const nameLen = buf.readUInt16LE(e.localOffset + 26);
  const extraLen = buf.readUInt16LE(e.localOffset + 28);
  const start = e.localOffset + 30 + nameLen + extraLen;
  const raw = buf.subarray(start, start + e.compSize);
  if (e.method === 0) return Buffer.from(raw);
  if (e.method === 8) return inflateRawSync(raw);
  throw new Error(`unsupported compression method ${e.method}: ${e.name}`);
}

function walk(dir, base = dir) {
  const files = [];
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory()) files.push(...walk(full, base));
    else files.push(relative(base, full).split("\\").join("/"));
  }
  return files;
}

// 0. 必需文件清单：仓库、dist 三处先对齐（zip 那一段要等条目解析完）
const MANIFEST = JSON.parse(readFileSync(join(ROOT, "scripts/pack-manifest.json"), "utf8")).files;
for (const rel of MANIFEST) {
  if (!existsSync(join(ROOT, rel))) note(`仓库缺必需文件：${rel}（scripts/pack-manifest.json 里列着它）`);
  if (!existsSync(join(DIST, rel))) note(`dist 缺必需文件：${rel}（重跑 scripts/pack-delivery.py）`);
}

// 1. dist 里每个文件都得与仓库同名文件内容一致（README.md 是打包脚本生成的，仓库里没有）
const distFiles = walk(DIST).sort();
for (const rel of distFiles) {
  if (rel === "README.md") continue;
  const src = join(ROOT, rel);
  if (!existsSync(src)) {
    note(`dist 有仓库里没有的文件：${rel}`);
    continue;
  }
  const a = sha256(readFileSync(src));
  const b = sha256(readFileSync(join(DIST, rel)));
  if (a !== b) {
    note(`dist/${rel} 内容与仓库不一致（仓库 ${statSync(src).size} B，包内 ${statSync(join(DIST, rel)).size} B，重跑 scripts/pack-delivery.py）`);
  }
}

// 1b. dist 里不该有清单外的文件（README.md 是打包脚本生成的）
for (const rel of distFiles) {
  if (rel === "README.md") continue;
  if (!MANIFEST.includes(rel)) note(`dist 有清单外的文件：${rel}（scripts/pack-manifest.json 没列它）`);
}

// 2. zip 条目必须与 dist 一一对应（名称）
let zipNames = [];
let entries = [];
let buf = null;
try {
  const parsed = zipEntries(ZIP);
  buf = parsed.buf;
  entries = parsed.entries;
  zipNames = entries.map((e) => e.name).sort();
} catch (err) {
  note(`zip 无法解析（归档损坏？）：${err.message}`);
}
if (buf) {
  for (const rel of MANIFEST) {
    if (!zipNames.includes(rel)) note(`zip 缺必需文件：${rel}`);
  }
  if (zipNames.join("\n") !== distFiles.join("\n")) {
    const missing = distFiles.filter((n) => !zipNames.includes(n));
    const extra = zipNames.filter((n) => !distFiles.includes(n));
    if (missing.length) note(`zip 缺：${missing.join("、")}`);
    if (extra.length) note(`zip 多出：${extra.join("、")}`);
  }

  // 3. 逐条目解开：大小、CRC-32、SHA-256 都要与 dist 对上
  for (const e of entries) {
    let data;
    try {
      data = readEntry(buf, e);
    } catch (err) {
      note(`zip 内 ${e.name} 解不开：${err.message}`);
      continue;
    }
    if (data.length !== e.size) {
      note(`zip 内 ${e.name} 长度不符：解开 ${data.length} B，zip 记 ${e.size} B`);
      continue;
    }
    const gotCrc = crc32(data);
    if (gotCrc !== e.crc) {
      note(`zip 内 ${e.name} CRC-32 不符：算出 ${gotCrc.toString(16)}，zip 记 ${e.crc.toString(16)}`);
    }
    const distPath = join(DIST, e.name);
    if (existsSync(distPath)) {
      const want = sha256(readFileSync(distPath));
      const got = sha256(data);
      if (want !== got) note(`zip 内 ${e.name} 内容与 dist 不一致（SHA-256 ${got.slice(0, 12)}… ≠ ${want.slice(0, 12)}…）`);
    }
  }
}

// 4. 入口与安全
for (const must of ["index.html", "README.md"]) {
  if (!zipNames.includes(must)) note(`zip 根目录缺 ${must}`);
}
const BANNED = [".exe", ".sh", ".bat", ".cmd", ".php", ".jsp", ".py", ".map", ".env"];
for (const n of zipNames) {
  if (/^\/|\.\./.test(n)) note(`zip 有绝对路径或越界路径：${n}`);
  if (BANNED.some((ext) => n.toLowerCase().endsWith(ext))) note(`zip 不该包含：${n}`);
}

if (problems.length) {
  for (const p of problems) console.error(`❌ ${p}`);
  process.exit(1);
}
console.log(`OK 交付包与仓库一致：dist ${distFiles.length} 文件，zip ${entries.length} 条目，逐条目 SHA-256 与 CRC-32 均对上`);