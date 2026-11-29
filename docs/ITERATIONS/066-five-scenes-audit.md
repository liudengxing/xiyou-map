# 066 五场景排查：弹窗标题、Esc 交接、回退文案

## 怎么找到的

不看代码凭印象，而是按「用户会点到的路径」一条条走：主站 `#scene=<id>` 深链 → 子页 `__<场景>` 钩子 → 子页失败路径。

## 修掉的三件（都是真 bug）

1. **弹窗标题永远是火焰山**。`index.html` 里 `.scene-title` 写死「火焰山 · 三调芭蕉扇」，
   `openScene()` 从不改它；`#scene=pansi` 时 iframe 已经是 `scenes/pansi/index.html?embed=1`，标题却还写着火焰山。
   修：`assets/js/app.js` 新增 `SCENE_TITLE`（五站各自的副题与回目）与 `SCENE_API`（五站钩子名），
   `openScene()` 里填 `.scene-title`（保留「纸模场景 · 示例」小字）、`.scene-sheet` 的 `aria-label`、iframe 的 `title`。
2. **非火焰山场景里 Esc 抢层**。Esc 处理器只读 `contentWindow.__huoyan`；其余四个场景叫 `__heifengshan` / `__baihuling` / `__pansidong` / `__shituo`，
   于是「对话开着按 Esc」会直接收掉整个场景，而不是先收对话。修：按 `SCENE_API[S.scene]` 取钩子。
3. **三个场景失败时白屏**。`scenes/{baihu,pansi,shituo}/index.html` 的 `#fallback` 是空 div 且没有 `.fallback` 样式，
   WebGL 起不来或模块被拦（`file://` 双击）时，用户看到一片白。修：补 `.fallback` 样式与文案（同黑风山，写明「需要 WebGL 与本地静态服务」）。

## 验收

| 项 | 结果 |
| --- | --- |
| `#scene=baihu` 标题 | 「白虎岭 · 三打白骨精（27 回）」+ 小字「纸模场景 · 示例」 |
| `.scene-sheet` aria-label / iframe title | 「白虎岭纸模场景」二者一致 |
| 子页钩子 | 生产只暴露 `dialogOpen / closeDialog` 两个键，`__baihuling` 存在、`__papercraft.ready true` |
| 三个场景 `#fallback` | 有样式、有文案（`grep -c ".fallback"` 由 0 → 2） |
| `check-all` | 重打包后 5 项通过 |

交付包：35 文件 / 4,318,744 B / zip 1,187,033 B / sha256 `241d5274…c5acd61`。

## 同轮顺手的文档补漏

- `README.md` 的「点进火焰山站」一行改成五座纸模站与各自副题；深链说明补 `heifeng / baihu / pansi / shituo`。

## 遗留（已进 BACKLOG）

1. `scenes/{heifeng,baihu,pansi,shituo}` 的名牌仍各自手写 `clock()`，与火焰山的 `placeTag()` 重复。
2. 白虎岭 `buildMs 2558` 是五场景最慢。
3. 远山与濯垢泉是大块平色卡，`measure.py` 的 `flatPct / barePct / printDetail` 一直 WARN（第 63 轮已写书面原因）。

## 回滚（前进式）

`U-066-01`（回退 U-066-01）：删 `SCENE_TITLE`/`SCENE_API` 并在 `openScene()` 里去掉三处赋值，Esc 改回读 `__huoyan`；
`U-066-02`：三个 `index.html` 的 `#fallback` 改回空 div 并删 `.fallback` 样式；
`U-066-03`：README 那一行回退。各自抬 `app.js?v` / `scene.js?v`。
