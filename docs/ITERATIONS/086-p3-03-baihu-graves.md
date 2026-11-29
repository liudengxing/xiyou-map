# 086 · P3-03 白虎岭 · 三座坟冢

## 为什么做

路线图 `### P3-03 · 白虎岭 · 三座坟冢` 要求「发现三座坟冢，了解白骨精三变」，验收口径是「三处线索任意顺序均可发现，集齐后呈现三变及完成反馈，并通过共用验收」。

现场本来就有三座坟（土丘 + 碑 + 纸幡），但它们只是布景：走过去没有任何可读的东西，白骨精三变全压在「白骨夫人」一个人物的四句台词里。第 27 回的三变是三个不同的化身（送饭的女子、寻女的老妇、寻妻女的老翁），正好一一对应三座坟，于是不用新增道具。

## 做了什么

- `scenes/baihu/scene.js`：`grave()` 里的土丘卡改具名 `const mound = H.popup(...)`，并把 `mound.group.userData.graveIndex = graveHinges.length` 后 `push` 进 `graveHinges`（三座坟从此可被射线打中，也能按序号取坐标）。
- 新增 `GRAVE_CLUES` 三条，各 2 句、各带 `badge:「据第27回改写，非原文」`：坟一「送饭的女子」、坟二「寻女的老妇」、坟三「寻妻女的老翁」。
- 新增 `graveQuest = createQuest('看完岭下三座坟冢', 3, '完成 · 白骨精三变都看清了（3 / 3）')` 与 `graveSeen` 三个 false；`createQuest` 是第 85 轮抽出的共用模块 `scenes/shared/quest.js`，本次直接复用、没有新样式。
- `openGrave(i)`：`frozen` 防重入；**首次**打开才 `graveSeen[i]=true; graveQuest.read()`，保证重复触发不重复计数；集齐三座时给最后打开的那条补一句收束（「三座坟里都是假尸首…白虎岭上从此三冢并立」）。
- `pickGrave(ev)` 射线只打三座土丘，命中后按 `userData.graveIndex` 回溯到组；`pointerdown` 捕获阶段命中即开，不再把这次点击交给「点地面走过去」。
- `E` 键分流：先找 3.6 内最近的坟 → 开那座；都不在范围内才走原来的「白骨夫人 < 6.5 说话」。原交互未改。
- 调试钩子（仅 `?test`）加 `api.graves`（i/x/z/name 三行）、`api.openGrave`、`api.graveQuest()`。
- `scenes/baihu/index.html`：`paper-ui.css?v=7 → 8`（`.pd-quest` 是第 84 轮加的，本景此前没引）+ `scene.js?v=5 → 6`；提示条改「点坟冢看白骨精三变 · 点白骨夫人（或按 E）听她说话 · WASD 走动」。

## 验收实测（1256×774，`?walk`）

| 项 | 结果 |
| --- | --- |
| 入场目标条 | 「本场目标：看完岭下三座坟冢 · 已读 0 / 3」 |
| 任意顺序 | 左坟 →右坟→（走动）E 开中坟，`1/3 → 2/3 → 3/3` |
| 完成反馈 | 「完成 · 白骨精三变都看清了（3 / 3）」+ `.done` |
| 收束句 | 第三条 `hop 3 / 3` 出现「三座坟里都是假尸首…从此三冢并立」 |
| 重复触发 | 再点第一座：对话重开，计数仍 3 / 3 |
| 原交互 | `place(-1.2,-13.6)` + `E` → 「白骨夫人」四句如旧 |
| 主站嵌入 | `#scene=baihu` 标题「白虎岭 · 三打白骨精（27 回）纸模场景 · 示例」、`ready true / cards 126`、子页 quest 0/3 |
| 两层 Esc | 点坟 → 一 Esc 只关对话（`modalHidden false`、`src` 仍 `?embed=1`）；二 Esc 关整幕、`src=about:blank`、焦点回 `g.pin.journey.active`（`aria-label="长安，西行第 1 站，第 12 – 13 回"`） |
| 窄屏 390 | `ready true / cards 118`、quest `261×32 @(10,10)`、`scrollWidth 390` |
| 640×360 | `ready true / cards 126`、quest `(14,14,290,36)`、`.hint` 顶 290 高 52，不重叠 |

## 踩到的坑

- `userData.graveIndex` 可能是 **0**，回溯写 `while (o && !o.userData.graveIndex)` 会把第一座坟当「没有」；必须 `=== undefined`。
- 主角被 `place()` 挪走后相机跟着动，坟的屏幕投影会变（`(475,380)` → `(588,373)`）；复测重复点击前要重算投影，否则点空。

## 未验证

- 小米真机触屏点坟（本机只有桌面浏览器）。
- `.pd-quest` 的读屏播报（无障碍树取样仍未做，与第 84/85 轮同一处空白）。
- 640×360 下三座坟同时进画面时的点击命中率（只验了 0/3 与目标条位置）。

## 回滚

1. `scenes/baihu/index.html` 版本回退 `paper-ui.css?v=8 → 7`、`scene.js?v=6 → 5`。
2. 删除 `GRAVE_CLUES / graveQuest / graveSeen / openGrave / pickGrave / pointerdown` 与 `graveHinges` 三行，恢复 `grave()` 为不具名调用。
3. `E` 键恢复「白骨夫人 < 6.5 说话」单分支，删除 `api.graves / openGrave / graveQuest` 三个钩子。
4. 以上四步都要记成 `U-086-01（回退 U-085-xx 之外的 U-086-xx）` 的前向回退说明，不删历史。
