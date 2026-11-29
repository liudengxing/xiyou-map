# 089 · 最终发布复验（P3-05 之后）

## 为什么做

路线图批次 7 的最后一步：四景探索齐备后按 P2-06 重走发布验收，更新运行包并记最终 SHA-256。

## 做了什么

- `python scripts/pack-delivery.py` 重打（此时发现白名单缺件，见下）。
- 解压到干净目录 `.tmp/release-check2/`，核条目数、路径、`file://` 双击、HTTP 五景、主站嵌入。
- 同步包外 `西游记时序图-小米 vibeCoding 大赛/校验摘要.md`：ZIP 大小、解压大小、SHA-256、自检五项、并追加本轮一节。

## 发现并修掉的交付级缺陷

`scripts/pack-delivery.py` 的白名单里没有 `scenes/shared/quest.js`。P3-02 起黑风山/白虎岭/盘丝洞/狮驼岭四景都 `import { createQuest } from '../shared/quest.js?v=1'`，包内缺这个文件 → 解压后 404 → 模块求值失败 → **画布不建、`#fallback` 也不弹**（`boot.js` 的失败闸门拦的是 script 加载失败与超时，拦不住 import 求值失败），表现是纯白页面。

修法：白名单加一行 `'scenes/shared/quest.js'`，重打。

`check-pack.mjs` 抓不到这一类：它比的是「包里每个文件 vs 仓库同名文件」，仓库有、包里没有的文件不在它的枚举范围里。已记入下方未覆盖项，留给 P2-04 的后续轮次。

## 验收实测

| 项 | 结果 |
| --- | --- |
| 包条目 | 37 条目 = 37 文件（原 36 + `scenes/shared/quest.js`） |
| 体积 | ZIP 1,207,130 B、解压 4,376,188 B |
| SHA-256 | `881e3391afbc393acb9c268e22a7a61556f92b0b60def760d89b68dc03958c5e` |
| 干净解压 | 无 `__MACOSX`、无绝对路径 |
| 双击主站（`file://`） | 48 枚图钉、`window.__XIYOU_GEO` 在、81 难格子可开、详情「长安第 1 – 4 难」、首次引导卡自动出现 |
| HTTP 五景（干净目录 8125） | 火焰山 177 / 黑风山 129 / 白虎岭 126 / 盘丝洞 118 / 狮驼岭 202，全部 `ready true / clips [] / wukong-torso 在树`、`#fallback` 未显示 |
| 五景目标条 | 「找到洞口的芭蕉扇 0/3」「看清黑风洞里的袈裟」「看完岭下三座坟冢 0/3」「看过洞口的蛛网和濯垢泉 0/2」「认全狮驼岭三位大王 0/3」 |
| 主站嵌入 | `#scene=pansi` 标题「盘丝洞 · 濯垢泉（72–73 回）纸模场景 · 示例」、`ready true`、子页目标条正常 |
| `check-all` | `OK：5 项全通过` |

## 未覆盖

- `check-pack.mjs` 只验「包内文件 vs 仓库」，不验「仓库需要的文件是否都在包里」——本轮缺陷正是这个盲区。建议后续加一条：扫描 `scenes/**/*.js` 的 `import` 语句，核对每个相对路径都在白名单里。
- 小米真机安装、iOS `file://`、旧 Android WebView 的 WebGL2 仍未验（与 083 同一处空白）。

## 回滚

1. `scripts/pack-delivery.py` 删掉 `'scenes/shared/quest.js'` 一行（不建议，会退回白屏）。
2. 重打并同步 `校验摘要.md`。
3. 记成 `U-089-01` 的前向回退，不删历史。
