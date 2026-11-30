# 091 · `file://` 降级弹窗的焦点闭环

> 回退单元：U-091-01、U-091-02（前向回退只写新编号）。
> 触发：Codex 复验 `78f8c20` — 五项里四项通过，剩「`file://` 降级弹窗 Tab 循环」一处，发布等这一项。

## 问题

在重新解压的 ZIP 里用 Edge 双击 `index.html`、打开黑风山降级弹窗：

- 从「返回舆图」连按两次 Tab，焦点依次到「关闭纸模场景」和那块 `about:blank` 的 iframe；
- 反向 Tab 同样能进空白 iframe。

降级弹窗里只有两个可操作控件（返回舆图、关闭），空白 iframe 是第三个落点：它是「没有任何内容却仍可聚焦」的隐形容器，进去以后没有可见焦点环，键盘看着像丢了。

## 原因

1. `showSceneFileGate()` 把 iframe 的 `src` 设成 `about:blank` 就不再管它。`iframe` 元素默认在 Tab 顺序里，空文档也不例外。
2. 第 90 轮加的 Tab 分支只处理了两个方向中的两个具体落点（「返回舆图 → 关闭」与「关闭 + Shift → 返回」），其余情况 `return` 交回原生 Tab —— 于是从关闭按钮正向 Tab 就落进空白 iframe；反向从 iframe 也同理。

## 改法

- `showSceneFileGate()`：给 iframe 挂 `tabindex="-1"` 与 `aria-hidden="true"`，让它彻底退出 Tab 顺序（它此时本来就没有可交互内容）。
- `openScene()` 正常路径：闸门收起后 `removeAttribute("tabindex")`、`removeAttribute("aria-hidden")`，iframe 重新成为键盘落点。
- 主文档 Tab 分支的降级态改成**无条件接管**：`ev.preventDefault()` 后，「返回舆图」→「关闭」，「关闭」/空白 iframe / body → 「返回舆图」；两个方向都只在这两个按钮之间循环，绝不交给原生 Tab。
- 版本：`assets/js/app.js?v=96 → 97`。

## 验收（包内副本，`file://`，Edge/Chromium）

打开 `.tmp/release-check4/`（从重打的 ZIP 解压）里的 `index.html#scene=heifeng`：

| 步骤 | 期望 | 实测 |
| --- | --- | --- |
| 打开后落点 | 返回舆图 | `sg-back-btn`，`iframe tabindex="-1"`、`aria-hidden="true"` |
| Tab ×1 | 关闭纸模场景 | `#scene-close` |
| Tab ×2 | 回到返回舆图（不落 iframe） | `sg-back-btn`，全程无 `IFRAME` |
| Shift+Tab ×1 | 关闭纸模场景 | `#scene-close` |
| Shift+Tab ×2 | 回到返回舆图 | `sg-back-btn` |
| Esc | 关幕并回焦原站点 | `modal hidden`、`hash #s=5`、焦点「长安，西行第 1 站，第 12 – 13 回」 |
| HTTP 正常场景（对照） | 关闭按钮 → iframe 仍可进 | `#scene=pansi`：`tabindex` 为 null、Tab 后落点是 `IFRAME`、`ready true` |

包：37 文件 / 解压 4,381,699 B / ZIP 1,209,237 B / SHA-256 `ecec15dc3ece7667f9b60232a280fe616241b4fc9b4c8705025fdb5d527afd2e`；`check-all` 5 项、负向 6 例全通过。

## 未验证

- 只在 Windows Edge / Chromium 内核上验过；Firefox 的 `iframe[tabindex=-1]` 行为、Safari 的焦点顺序未测。
- 真实读屏软件对 `aria-hidden` 空 iframe 的播报未测。
- 手机真机与旧 Android WebView 仍未验（沿用前几轮结论）。

## 回滚（前向）

- `U-091-03（回退 U-091-01）`：删掉 `showSceneFileGate()` 里的 `tabindex/aria-hidden` 两行与 `openScene()` 的 `removeAttribute`。
- `U-091-04（回退 U-091-02）`：Tab 分支降级态改回第 90 轮的两条具体判断（会重新允许落进空白 iframe）。