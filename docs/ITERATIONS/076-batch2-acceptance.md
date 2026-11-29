# 076 批次 2 返工验收复核（主站入口 · 1256 与 390）

- 日期：2026-11-30
- 范围：只复核与记录，不改场景代码
- 上一提交：`8454008`（返工本体）、`ba8de3f`（补窄屏靠近帧说明）

## 1. 复核口径

按「用户会点的路径」走：主站 `index.html#scene=<id>` → 弹窗标题 → iframe 子页 → 子页 `__papercraft` → 场景树里有没有 `wukong-torso`。

- 桌面 1256×774：直接开 `index.html#scene=<id>`。
- 窄屏 390×844：`.tmp/frame390.html` 包装页内再设 `f.src = "/index.html?t=…&#scene=<id>"`，读 `#scene-modal iframe` 的 `contentWindow`。

## 2. 结果（全部实测）

| 场景 | 1256 标题 | 1256 ready / torso | 1256 cards | 390 ready / torso | 390 截图 |
| --- | --- | --- | --- | --- | --- |
| 黑风山 | 黑风山 · 袈裟失窃（16–17 回）纸模场景 · 示例 | true / true | 129 | true / true | `.tmp/p136-390-heifeng.png` |
| 白虎岭 | 白虎岭 · 三打白骨精（27 回）纸模场景 · 示例 | true / true | 126 | true / true | `.tmp/p136-390-baihu.png` |
| 盘丝洞 | 盘丝洞 · 濯垢泉（72–73 回）纸模场景 · 示例 | true / true | 118 | true / true | `.tmp/p136-390-pansi.png` |
| 狮驼岭 | 狮驼岭 · 八百里骷髅（74–77 回）纸模场景 · 示例 | true / true | 200 | true / true | `.tmp/p136-390-shituo.png` |

黑风山的两层 Esc（在嵌入状态下实测）：

1. 纸偶 `place(4.4, -11.0)` → 子文档派发 `keydown e` → `__heifengshan.dialogOpen() === true`、`.paper-dialog.hidden === false`、抬头「熊罴怪」；
2. 子文档派发 `Escape` → `dialogOpen() === false`、**弹窗仍开**（`#scene-modal.hidden === false`）；
3. 主文档派发 `Escape` → `#scene-modal.hidden === true`、`body.className` 为空、hash 回落 `#s=5`。

## 3. 与验收口径的差异（如实记）

- 路线图要求「两项分别提交」：本轮返工把「四景挂载」与「洞内供台层次 + 近距名牌」合在 `8454008` 一个提交里。按「不改写历史」的约定没有拆分；如需分开验收，可按文件分组看 diff：`scenes/{heifeng,baihu,pansi,shituo}/scene.js` 的 `H.scene.add(...)` 行属挂载，`heifeng/scene.js` 的 `CAVE_Z - 0.74 / - 0.66` 与名牌 `dx/dy` 属第二项。
- 截图观感（供台是否「从洞口读出来」、纸偶大小是否合适）仍需人工判断；本轮只到「程序里在场景树、取样框有墨」。