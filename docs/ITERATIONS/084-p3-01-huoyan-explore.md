# 第 84 轮 · P3-01 火焰山探索试点（芭蕉扇线索 / 三调提示 / 完成反馈）

时间：2026-11-30 05:20　分支：`optimization/roadmap`　改动单元：U-084-01 ~ U-084-04

## 为什么做这一轮

路线图批次 6 的 `P3-01`：五座纸模场景目前只有「看」和「跟人说话」，没有任何目标。用户进去走一圈，
除了好看之外不知道自己该干什么。这一轮先在火焰山试点：给一个可找的物件（芭蕉扇）、一段可读的故事（三调），
一个会变的完成反馈。做通了再照同一套推到另外四景（批次 7）。

## 做了什么

### U-084-01 扇子本身（`scenes/huoyan/scene.js`）

- 12 点扇面多边形 `fanPts`（上缘弧 + 扇柄缺口），`H.popup(fanPts, …)` 印赭石扇面、七根扇骨线（`lineWidth 0.055`、
  从 `(0,0.42)` 散到扇缘、`rgba(96,64,34,0.55)`）、深色包边。
- 落位 `{ x: CAVE_X - 2.6, z: -0.9, yaw: -0.28, scale: 1.35, order: 18, res: 1.4 }`，`group.name='bajiaoshan'`、
  `userData.fan=true`，在芭蕉洞口左侧。

### U-084-02 三种触发（点 / 键 / 走近）

- `pickFan(ev)` 用射线打 `fanHinge.group`，只有真打到扇面才开；
- `walkTo` 里次序是「点到人 → 说话」→「点到扇子 → 开扇」→ 其余点地面照常走；
- `E` 键在 `nearestPerson()` 为空且扇距 < 3.6 时开扇（有人在旁边时 E 仍然先说话）。
- 名牌层多挂一张 `addTag('fan','芭蕉扇','npc')`，`onStep` 里 `placeTag(fanHinge.x, 2.75, fanHinge.z + 0.12, fanTag)`，
  `near`（<3.4）/ `far`（>9）/ `off`（冻结）三档与人物名牌同一套规则。

### U-084-03 三调文案与完成反馈

- `FAN_STEPS` 三段，每段都带 `badge` 标明这是改写、不是原文：
  - 一调「据第 59 回改写，非原文」——罗刹女一扇扇出五万余里、灵吉菩萨给定风丹；
  - 二调「据第 59–60 回改写，非原文」——变小虫钻茶沫被吞、拿到假扇越扇火越旺；
  - 三调「据第 60–61 回改写，非原文」——变牛魔王骗真扇、又被变八戒骗回、众神围住罗刹女献扇。
- 完成反馈是一个独立的 `.pd-quest` 条（不挡点击，`pointer-events:none`）：
  「本场目标：找到洞口的芭蕉扇 · 已读 N / 3」→「完成 · 三调芭蕉扇已读完（3 / 3）」（`done` 类把左条改石青）。
- 重复触发不重复计数：`if (!done) { fanStep += 1; paintQuest(); }`；已读完后再点，对话框重开第三段并在末尾
  追加「三调已经读完…扇子比棒子更要紧」。
- 完成状态**不落盘**：刷新即回 `0 / 3`，与路线图「完成状态限于本次访问」一致。

### U-084-04 共用样式与版本

- `scenes/shared/paper-ui.css` 新增 `.pd-quest`（纸底 + 左朱砂条 + `--pd-serif` 13px + 硬阴影，`z-index:40`）、
  `.pd-quest.done`、`@media (max-width:480px)` 12px；
- `scenes/huoyan/index.html`：`paper-ui.css?v=8`、`scene.js?v=73`；
- `index.html`：`app.js?v=87 → 91`（下面两条 bug 各两版）。

## 主站嵌入里修掉的两个真 bug

这两条不是 P3-01 引入的，是「进纸模场景」这条路一直有的，直到这轮真按 Esc 才现形。

1. **关场景后焦点被空文档抢走**（`app.js?v=88`）：`closeScene()` 把 iframe 指到 `about:blank` 会再触发一次
   `load`，load 处理又把焦点交给 `contentWindow`，于是关完场景 `document.activeElement` 是 IFRAME ——
   「回焦」等于没做。修法：load 处理开头 `if (!S.scene) return;`。复测焦点回到 `.pin.active`。
2. **两层 Esc 失效，一下就把整幕关了**（`app.js?v=89 → 91`）：插桩后拿到事件去向
   `["child:BODY:Escape","main:IFRAME:Escape"]` —— Chromium 先把 keydown 送进聚焦的 iframe 子文档，
   再以 iframe 元素为目标冒到主文档。子文档那一份看到对话开着就不管，`dialog.js` 自己把对话关掉；
   主文档这一份再问 `dialogOpen()` 已经是 false，于是把整幕也关了。
   修法：主文档先问子页 `dialogOpen()`（v89）+ 子文档监听改捕获阶段（v90）+ 子文档按下 Esc 时记 `sceneEscAt`、
   主文档 500 ms 内不重复处理（v91）。

## 验收（实测，非推断）

| 项 | 结果 |
| --- | --- |
| 独立页 `?test` | `ready true / cards 115 / clips 0 / fanStep 0` |
| 扇子命中 | 扇底 `(817,605)` 打不中（射线在扇面三角外）；扇面中部 `(817,560)` 中；生产机位 `(918,525)` 中 |
| 三调连读 | 1/3 → 2/3 → 3/3，badge 依次 59 回、59–60 回、60–61 回 |
| 完成反馈 | `.pd-quest` 变「完成 · 三调芭蕉扇已读完（3 / 3）」且 `done` 为真 |
| 重复触发 | `fanStep` 仍为 3，对话框重开第三段并追加完成句 |
| 刷新 | 回 `0 / 3`（状态不落盘） |
| 走动 | `?walk` 下点 `(2,-7)`：`(0,0,3) → (2,0,-6.9)`；主站嵌入里点 `(700,620)`：`(0,3) → (2.2,4.6)` |
| NPC 对话 | 独立页 `place(-8.2,-11.4)` 后按 `E` → 对话「罗刹女」开；Esc 关对话、场景仍在（`ready true / cards 172`） |
| 两层 Esc（主站嵌入） | 点扇子 → 第一次 Esc：`dialogOpen false`、弹窗仍开、`quest 1 / 3`；第二次 Esc：弹窗关、`about:blank`、焦点回 `.pin.active`、hash 回 `#s=5` |
| 窄屏嵌入 390×844 | 弹层 `390×844` 全屏，子页 `ready true`、quest `261×32 @(10,10)`、`scrollWidth 388`（无横向溢出） |
| 640×360 | 独立页 `cards 184`、quest `290×36 @(14,14)`、`.hint` 在 `top 312` 高 34（不重叠） |

## 未验证（如实标注）

- 小米真机（Android WebView）里的触屏点击命中面、软键盘是否影响 Esc 语义，**未测**；
- iOS Safari 的 `iframe` 键盘事件转发是否同样「先子后主」，**未测**（本轮只在 Windows Chromium 验证）；
- 读屏软件对 `.pd-quest` 的播报，**未测**（该条不在 `role=status` 的实时区域内，可能不播）。

## 回滚（前向）

1. `scenes/huoyan/scene.js` 删掉 P3-01 整块（`fanPts` … `paintQuest`），并把 `walkTo`/`E` 键/名牌三处的扇子分支去掉；
2. `scenes/shared/paper-ui.css` 删 `.pd-quest` 三条；
3. `scenes/huoyan/index.html` 版本回落（`scene.js?v=72`、`paper-ui.css?v=7`）；
4. `index.html` 把 `app.js?v=91` 抬回 `92` 并保留 v88~v91 的注释（**bug 1/2 的修复不要回退**，它们与本轮内容无关）。

## 下一步

批次 7：`P3-02` 黑风山找袈裟 → `P3-03` 白虎岭三座坟冢 → `P3-04` 盘丝洞蛛网与濁垢泉 → `P3-05` 狮驼岭三大妖王，
一景一轮，每景共用同一套验收（入场一句目标、完成反馈、重复不重复计数、状态限本次访问、原交互不回归）；
四景齐备后按 `P2-06` 重走发布验收并记最终 SHA-256。
