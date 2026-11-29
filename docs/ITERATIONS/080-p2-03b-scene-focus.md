# 080 · P2-03b 场景弹窗焦点

## 为什么

主站的纸模场景是一个 `role="dialog" aria-modal="true"` 的弹层，但此前只做了两件事：打开时把 `src` 指过去、关闭时把焦点还给「来处」。缺的是——打开瞬间焦点落在哪里、Tab 会不会跑到弹层背后、iframe 加载前与降级闸门下有没有落点、`sceneReturn` 已经脱离文档时回焦会不会丢。

## 做了什么（`assets/js/app.js`，`app.js?v=87`）

1. **初始焦点**：正常路径先焦点 `#scene-close`（弹层内可见按钮），iframe `load` 后它的既有逻辑再把焦点交给场景；`file://` 降级路径焦点落在 `.sg-back-btn`（「返回舆图」），并且 iframe 的 `load` 里新增判断——闸门可见时**不再**把焦点交给 `about:blank`（否则降级态焦点会掉进空文档）。
2. **焦点陷阱** `trapSceneFocus(ev)`：`document.addEventListener("focusin", …, true)`。场景开着时，焦点落在弹层与 iframe 之外就拉回 `#scene-close`。iframe 内部有自己的 Tab 序，跨出 iframe 时焦点回到主文档，这里正好接住。
3. **回焦兜底** `closeScene()`：`sceneReturn` 为空、是 `body`/`documentElement`、或已脱离文档时，先按 `.d-scene-btn[data-scene=<场景 id>]` 重新找同一枚按钮，再退到 `.pin.active`；深链打开（没有来处）也能落到可见元素上。
4. 关闭顺序不变：先 `src = about:blank` 卸掉 WebGL，再回焦，最后 `writeHash()`。

## 验收（ego 1256×774 / 390×844）

| 路径 | 结果 |
| --- | --- |
| 详情卡按钮打开（`#s=29`） | `#scene-modal` 打开、`src=scenes/huoyan/index.html?embed=1`、焦点在 IFRAME |
| Tab 逃逸（场景开着时聚焦 `#q`） | 焦点被抓回 `#scene-close` |
| Esc 关闭后回焦 | 回到「进入火焰山纸模场景」按钮（`textContent` 以「进入火焰山纸模场景」开头） |
| 深链 `#scene=huoyan` 关闭后回焦 | 落到 `.pin.active`（`aria-label="长安，西行第 1 站，第 12 – 13 回"`） |
| 连开两次 | `src` 在 `scenes/huoyan/index.html?embed=1` 与 `about:blank` 之间正常来回 |
| 两层 Esc（合同验证） | 把 `__huoyan.dialogOpen` 临时改返回 `true` 时，子文档 Esc 后弹窗仍开（`hidden=false`）；复原后再 Esc 关闭（`hidden=true`） |
| 黑风山深链 | 标题「黑风山 · 袈裟失窃（16–17 回）」、`src=scenes/heifeng/index.html?embed=1`、焦点在 IFRAME、关闭后回 `.pin.active` |
| `file://` 降级 | 闸门可见、焦点落在 `.sg-back-btn`、Esc 关闭后回 `.pin.active` |
| 390×844 | 弹窗打开、`src=scenes/pansi/index.html?embed=1`、焦点在 IFRAME、`.scene-sheet` 宽 390 |

## 未验证（如实记录）

1. **五景内部的 Tab 正反向循环未逐一走**：iframe 内是各场景自己的 DOM，本轮只在火焰山/黑风山/盘丝洞验证了「焦点进入 iframe」与「跨出 iframe 被抓回」，没有在五个场景里各按正反向 Tab 走一整圈。
2. 两层 Esc 用的是 `dialogOpen` 桩验证（真实对话需要走到 NPC 旁），已如实标注，不是端到端事实。
3. 无障碍树与读屏仍未测（同 079：本机 `bcdp_script` 不可用、`bcdp_cdp` 句柄不跨调用）。

## 遗留

- 场景 iframe 内若出现浏览器原生对话框（场景本身不用 `alert`），焦点陷阱不管这一层。
- 关闭后回焦到 `.pin.active` 在 390 视口会顺带把地图滚到该站，属预期行为，未做额外处理。

## 回滚（前向）

- `U-080-01（回退 U-080-01）`：删 `trapSceneFocus` 与它的 `focusin` 注册。
- `U-080-02（回退 U-080-02）`：删 `openScene` 里 `closeBtn.focus()` 与闸门 `backBtn.focus()`、删 iframe `load` 里的闸门判断。
- `U-080-03（回退 U-080-03）`：`closeScene()` 回焦恢复为 `if (sceneReturn && sceneReturn.focus) sceneReturn.focus();`。

## 改动文件

- `assets/js/app.js`（`trapSceneFocus`、`openScene` 两处焦点、iframe `load` 闸门判断、`closeScene` 回焦兜底）
- `index.html`（`app.js?v=87`）
