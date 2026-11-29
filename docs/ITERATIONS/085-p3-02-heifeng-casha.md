# 085 · P3-02 黑风山 · 失窃袈裟

> 批次 7 第二景。承接 P3-01（火焰山芭蕉扇）的「线索 → 故事提示 → 完成反馈」三段式，把黑风山的袈裟做成同一口径的探索点。

## 为什么做

路线图 P3-02 要求「在黑风山找到失窃的袈裟，知道它是怎么到黑熊精手里的」。此前的黑风山只有熊罴怪一段对话：洞里那块金线方布只是布景，玩家没有理由点它，也没有任何反馈说明「找到了」。同一个问题在 P3-01 已经用目标条解决过一次，所以这一轮先把「目标条」抽成共用件，再接到袈裟上。

## 做了什么

- 新增 `scenes/shared/quest.js`（v1）：`createQuest(goal, total?, doneText?)` 返回 `{ el, count, done, read(), reset() }`。单步文案「本场目标：…」，多步「本场目标：… · 已读 N / 3」，做满转 `doneText` 并加 `.done` 类。样式仍用 `scenes/shared/paper-ui.css` 里的 `.pd-quest`（第 84 轮加的），不新增 CSS。
- `scenes/heifeng/scene.js`：
  - 供台上的袈裟卡由匿名 `H.popup(...)` 改为 `const cashaHinge = H.popup(...)`，并 `cashaHinge.group.name = 'casha'`，可被射线单独打中。
  - 新增 `CASHA` 对话（四句，徽标「据第16–17回改写，非原文」）：观音院老院主放火、黑熊精趁乱收袈裟（第 16 回）、请来观音收作守山大神、袈裟原样还回（第 17 回）、现在供在洞里的那块方布。
  - `openCasha()`：`frozen` 防重入；先 `quest.read()` 再 `dialog.open(CASHA)`，复用共享 `createDialog`。
  - 点击：`pickCasha(ev)` 射线只打 `[cashaHinge.group]`；`pointerdown` 捕获阶段命中即开，不误伤熊罴怪。
  - `E` 键分流：熊罴怪距离 < 3.2 先说话；否则站在洞门正中（`|x| < 3.2`、`z < -11`、距洞口 < 9）时看袈裟。
  - 调试钩子加 `api.casha / api.openCasha / api.questCount / api.questDone`（生产仍只留 `dialogOpen/closeDialog`）。
- `scenes/heifeng/index.html`：`paper-ui.css?v=8`、`scene.js?v=10`；底部提示条补「走近洞口按 E 看袈裟」。

## 验收

| 项 | 结果 | 证据 |
| --- | --- | --- |
| 入场目标 | quest 显示「本场目标：看清黑风洞里的袈裟」 | `?walk` 独立页，`cards 129` |
| `E` 键发现 | 站洞门口按 E → 对话框「袈裟」、徽标「据第16–17回改写，非原文」 | `place(0,-13.4)` 后按 E |
| 完成反馈 | 目标条转「完成 · 看清黑风洞里的袈裟（1 / 1）」，`.done` 为真 | 同上，`classList.contains('done')` |
| 点击发现 | 点袈裟投影 `(729,163)`（世界 `(0,1.7,-21.66)`）同样开对话 | 独立页 |
| 重复触发 | 再按 E / 再点：对话重开，`quest.read()` 不重复计数（仍 1 / 1） | 独立页连按两次 |
| 状态限本次访问 | 刷新回「本场目标：…」，不写 localStorage | 重新载入 |
| 原交互 | `place(4.4,-13.2)` 按 E → 「熊罴怪」原对话；Esc 关后仍可走动 | 独立页 |
| 主站嵌入 | `#scene=heifeng`：标题、`ready true / cards 129`、子页 quest 在；两层 Esc（先关对话、再关整幕）、关闭回焦图钉 | `index.html?t=p302e#scene=heifeng` |
| 窄屏 390×844 | quest `189×32 @ (10,10)`、12px、`scrollWidth 390` | `.tmp/frame-url.html` |
| 640×360 | quest `208×36 @ (14,14)`、`.hint` 在 `top 312` 高 34，不重叠 | 同上 |

## 未验证

- 小米真机触屏点袈裟（桌面 ego 鼠标命中等于几何命中，触屏是否同口径未测）。
- `.pd-quest` 与对话的读屏播报（无读屏环境，同 084 的口径）。

## 回滚（前向）

- `U-085-01`（回退新文件）删 `scenes/shared/quest.js`，`scenes/heifeng/scene.js` 去掉 `import { createQuest }`。
- `U-085-02` 袈裟对话与完成反馈：删 `CASHA / quest / openCasha / pickCasha / pointerdown` 与 E 键的 `caveAhead` 分支，`cashaHinge` 可保留（无害）。
- `U-085-03` 恢复 `scenes/heifeng/index.html` 的 `scene.js?v=` 与提示条原文。
