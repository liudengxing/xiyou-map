# 083 · P2-06 运行包、包内 README 与发布复验

> 轮次：第 83 轮｜日期：2026-11-30｜分支：`optimization/roadmap`
> 结论：P2-06 通过自检。交付包 36 文件 / 解压 4,351,352 B / ZIP 1,198,455 B / SHA-256 `fdd5cb6a1eb270178b7a6f4e7bd7755455aa975c4515af100680db93d1eeac7f`。

## 为什么做

P2-04 与 P2-05 之后交付包与仓库内容一致、根文档也一致了，但**包内那份 README** 还停在旧版：它只列了
「火焰山 / 黑风山 / 白虎岭」三景，第 60–63 轮补上的盘丝洞、狮驼岭没有出现；同一目录下的
`校验摘要.md` 也还写着上一版的 SHA-256（`1d0748fc…`）、旧体积、「四项」自检和只含火焰山的依赖链。
对整个包做 SHA-256 的人会拿摘要里的值去比，比出来的不一致看起来像包坏了，其实是摘要过期。

## 做了什么

1. `scripts/pack-delivery.py` 的包内 README 模板：三景 → 五景，说明改「五座纸模场景」，目录清单列
   `scenes/huoyan|heifeng|baihu|pansi|shituo` 与 `scenes/shared/`，并把启动指引写成「点时间轴上的五座场景或详情卡入口」。
2. 重打包 `python scripts/pack-delivery.py`：36 文件、解压 4,351,352 B、ZIP 1,198,455 B、SHA-256 `fdd5cb6a…`。
3. 解压到干净目录 `.tmp/release-check/` 后逐文件比对：36 条目 → 36 文件，与仓库 **0 处不一致**，
   无 `__MACOSX`、无绝对路径、无 `../`。
4. 干净目录两种打开方式都验：`file://` 双击主站、`http://127.0.0.1:8124/` 下五景与主站弹窗集成。
5. 同步包外 `西游记时序图-小米 vibeCoding 大赛/校验摘要.md`：构建时间改 2026-11-30、ZIP 与解压体积、
   SHA-256、自检「四项」→「五项」、依赖链改五景 + `scenes/shared/`，并追加「第 83 轮发布复验」一节。

版本核对（`index.html`）：`app.js?v=87`、`data.js?v=56`、`style.css?v=66`、`inline.js?v=1`。
`data.js` 自 Q7（`6647d76`）之后没有改动，`v=56` 即当前最新，本轮没有补升。

## 验收

| 项目 | 结果 |
| --- | --- |
| `node scripts/check-all.mjs` | `OK：5 项全通过` |
| 干净包 `node scripts/check-pack.mjs` | `OK 交付包与仓库一致：dist 36 文件，zip 36 条目，逐条目 SHA-256 与 CRC-32 均对上` |
| 解压比对 | 36 条目 / 36 文件 / 0 处不一致 |
| 双击主站（`file://`） | 48 枚图钉、`window.__XIYOU_GEO` 内联生效、`#tl-handle` 在、详情卡「长安 · 第 1 – 4 难」 |
| HTTP 五景（干净目录） | 火焰山 `cards 173`、黑风山 129、白虎岭 126、盘丝洞 118、狮驼岭 200，全部 `ready true`、`clips []`、`wukong-torso` 在场景树、`#fallback` 未显示 |
| 主站弹窗 | `#scene=huoyan` 标题「火焰山 · 三调芭蕉扇纸模场景 · 示例」、子页 `cards 188`；`#scene=shituo` 标题「狮驼岭 · 八百里骷髅（74–77 回）纸模场景 · 示例」、`ready true` |

## 未验证

- 小米真机安装与运行未测（仅桌面 Chromium）；本轮只保证包内容与本地静态站一致。
- 两类浏览器行为未覆盖：iOS Safari 的 `file://`（默认禁用 module 与部分存储）、旧版 Android WebView 的 WebGL2。
- `PHPicker`/`FSA` 同类交互不存在于此站，不涉及。

## 回滚

- `U-083-01`：还原 `scripts/pack-delivery.py` 的 README 模板（五景 → 三景）并重打包。
- `U-083-02`：还原包外 `校验摘要.md` 的体积、SHA-256 与「四项」表述（不删除已追加的复验小节）。
