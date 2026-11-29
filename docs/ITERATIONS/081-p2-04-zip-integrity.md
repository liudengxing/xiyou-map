# 081 · P2-04 ZIP 内容完整性

## 为什么

原来的 `scripts/check-pack.mjs` 只比**大小**：dist 与仓库同大小、zip 条目与 dist 同大小。等长改动（改一个字符、换一句文案）大小不变，它看不出来；zip 条目内容被替换（同样压缩、同样大小）也看不出来。路线图 P2-04 要求逐文件核对源码 / `dist` / ZIP 解压内容，做 SHA-256 对比与 CRC 校验，并用隔离副本跑三种负向用例。

## 做了什么

### `scripts/check-pack.mjs`（校验入口，仍是 `check-all` 的第 5 项）

1. **逐文件 SHA-256**：`dist/<rel>` 与仓库同名文件比内容哈希（`README.md` 是打包脚本生成的，仓库里没有，按原规则跳过）。出错信息带两侧字节数，仍指向「重跑 scripts/pack-delivery.py」。
2. **ZIP 逐条目解压**：读中央目录拿到 `method`/`compSize`/`crc`/`localOffset`，按本地头定位数据区，`method 8` 用 `zlib.inflateRawSync` 解开，`method 0` 直接取；然后比三样：长度、**CRC-32（查表自己算，不引依赖）**、**SHA-256 与 dist 同名文件**。
3. **归档损坏**：中央目录解析抛错时记「zip 无法解析（归档损坏？）」，不抛栈崩掉整个校验。
4. **`PACK_ROOT` 环境变量**：默认仍指真实交付包；负向用例指到隔离副本，代码不用复制一份。

### `scripts/check-pack-negative.py`（新增，五个负向用例 + 干净包对照）

每个用例都把自己的 `dist/` 与 zip 复制到 `.tmp/pack-negative/<case>/`（隔离副本，不动真包），改一处，然后 `PACK_ROOT=<副本> node scripts/check-pack.mjs`，断言退出码 1 且错误行里出现预期字样：

| 用例 | 改法 | 预期抓到的行 |
| --- | --- | --- |
| 等长内容变更 | `dist/index.html` 里 `<title>` 改一个字符，长度不变 | `dist/index.html 内容与仓库不一致（仓库 11116 B，包内 11116 B…）` |
| 等长 ZIP 条目替换 | 重写 zip，`index.html` 换成等长的另一份内容 | `zip 内 index.html 内容与 dist 不一致（SHA-256 …≠…）` |
| 归档损坏 | 把 EOCD 标记 `PK\x05\x06` 改坏 | `zip 无法解析（归档损坏？）：no end-of-central-directory record` |
| CRC 篡改 | 压缩数据区翻 1 字节，不更新 CRC | `zip 内 index.html 解不开：invalid literal/lengths set`（解压阶段即被挡） |
| CRC 单独不符 | 换内容后把本地头与中央目录的 CRC 改回旧值 | `zip 内 index.html CRC-32 不符：算出 392fe384，zip 记 5cb52660` |

## 验收

- 干净包：`node scripts/check-pack.mjs` → `OK 交付包与仓库一致：dist 36 文件，zip 36 条目，逐条目 SHA-256 与 CRC-32 均对上`，退出 0。
- 负向：`python scripts/check-pack-negative.py` → 5/5 命中预期、干净包对照通过，退出 0（见上表）。
- `node scripts/check-all.mjs` → `OK：5 项全通过`（第 5 项即本轮的 check-pack）。

## 未验证 / 遗留

1. 负向脚本依赖 Python（与 `pack-delivery.py` 同）；`check-all` 里**没有**并入它（并入会让每次自检多跑 3 秒，且需要 Python），P2-06 的发布流程里单独跑。
2. zip 条目若使用 zip64 或数据描述符（bit 3），本解析器不支持——当前 `pack-delivery.py` 用标准 `zipfile.write`，不会产生；写清楚免得将来误用。
3. 只校验「包 = 仓库」，不校验「包能跑」；能跑由 P2-06 的解压实测负责。

## 回滚（前向）

- `U-081-01（回退 U-081-01）`：`check-pack.mjs` 恢复为只比大小（删除 sha256/crc/inflate 段与 `PACK_ROOT`）。
- `U-081-02（回退 U-081-02）`：删除 `scripts/check-pack-negative.py`。

## 改动文件

- `scripts/check-pack.mjs`（SHA-256 / CRC-32 / 解压 / PACK_ROOT）
- `scripts/check-pack-negative.py`（新增：5 个负向用例 + 干净包对照）
