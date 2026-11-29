# 063 · 狮驼岭纸模场景（Q16 / P6-4）

## 做了什么

新建 `scenes/shituo/`（第 74–77 回，第 61–64 难）：

- `index.html`：标题「狮驼岭 · 纸模场景」，`paper-ui.css?v=3`、本地 importmap、提示「点青毛狮子怪（或按 E）听他说话 · WASD 走动」、`scene.js?v=1`。
- `scene.js`：`createHarness({ view:{pitch:42,dist:62,target:[0,1.8,-8]}, walkArea:{x0:-13,x1:13,z0:-15,z1:8}, heroHeight:3.6, play:true })`。
- 画面：三层远山（骨色 / 石青深 / 赭石）→ **岭上的骨堆三处**（每处四层、每层递减的骷髅卡，越靠洞口越密）→ 三面妖旗（青狮 / 白象 / 大鹏，分别 `jade` / `bone` / `ember`，旗面横纹）→ 石 6 组 28 片、枯树 4 棵 12 卡、枯草 16 丛 32 片、近景深色岩 6 片。
- 地面印花：`washes([deep, jadeD])` + 碎石 560 + 骨屑 420（岭上更密）+ 干裂硬线 320（把下半幅的边缘密度抬起来）。
- 青毛狮子怪 `LION = { id:'qingshizi', name:'青毛狮子怪', role:'狮驼岭 · 大大王', badge:'据第74–77回改写，非原文', x:1.4, z:-14.8, scale:1.12 }`，六卡（腿 / 身 / 臂 / 鬃 / 头 / 口鼻），`res 2.2`；四句台词据第七十四至七十七回改写（八百里狮驼岭「骷髅若岭，骸骨如林」出自第 75 回；吞十万天兵、二弟黄牙老象三弟云程万里鹏、文殊座下青毛狮子）。
- 主角复用 `../huoyan/wukong.js?v=3`；点人 `Raycaster`、`E` 键 6.5 单位内可开；名牌 `.pd-tag.npc` 逐帧投影。

## 验收（1256×774）

| 项 | 值 | 门槛 | 判定 |
| --- | --- | --- | --- |
| `ready` | true | true | ✅ |
| `cards()` | 179 → 180（补近景深色岩后；`?test` 取景框内 95） | 100–250 | ✅ |
| `clips()` | [] | [] | ✅ |
| `buildMs` | 723–772 | < 5000 | ✅ |
| `walkPath` | `place(0,3)` → `walkPath([[0,-8.8]])` 后 hero `(0.00,-8.67)`，`reached 1 / of 1 / blockedBy null` | 不被挡 | ✅ |
| 对话 | `openLion()` → `dialogOpen() true`、抬头「青毛狮子怪」、副题「狮驼岭 · 大大王」、徽标「据第74–77回改写，非原文」，`closeDialog()` → false | 可开可关 | ✅ |
| 主站登记 | `#s=37`（狮驼国 第 61–64 难）按钮「进入狮驼岭纸模场景」→ iframe `scenes/shituo/index.html?embed=1`，子页 `ready true / cards 181 / clips []` | 可进入 | ✅ |
| `measure.py` | `lumaP5 0.377 / lumaP50 0.555 / flatPct 75.5 / printDetail 0.016 / localContrast 0.043 / barePct 88.4 / focusCentre 0.752` | — | **6 WARN** |

三版读数（同一机位）：92 片 `flatPct 89 / printDetail 0.008 / barePct 92.7` → 加地面密度与骨堆、石、草 179 片 `76.2 / 0.015 / 90.2` → 加近景深色岩 180 片 `75.5 / 0.016 / 88.4`。截图：`.tmp/r63-shituo.png`（首版）、`.tmp/r63-shituo-2.png`（加密后）、`.tmp/r63-shituo-3.png`（终版）。

## 为什么还是 6 WARN（诚实结论）

- `printDetail 0.016`：这一站的三层远山都是**大面积平色卡**（山形不做内部分层，纸模里山就是一张纸），`lumaP5 0.377` 与 `barePct 88.4` 同源——远山占了画面上半幅，没有边缘可数。可选的下一步是给山脊加**第二张同形的窄条纸**（山脊线压一道深色），而不是继续堆地面纸件。
- `focusCentre 0.752`：清晰带落在画面下半（`view.pitch 42` + `dist 62`），与火焰山（0.649）、盘丝洞（0.602）相比，这一站的主体更靠下。调 `target` 从 `[0,1.8,-8]` 抬到 `[0,2.2,-9]` 会拉回一点，但会露出更多天空，未做。
- `flatPct 75.5` 与第 46 轮在火焰山遇到的同类问题一致：大块纯色卡对 `measure.py` 而言就是「平色」，加图案只能靠更细的母题（`print.js` 的五样式已用 `units:true`）。

## 改动文件

- `scenes/shituo/index.html`（新增）、`scenes/shituo/scene.js`（新增）
- `assets/js/app.js`：`SCENE_STATIONS` 加 `shituo`、`SCENE_LABEL` 加 `shituo: "狮驼岭"`
- `index.html`：`assets/js/app.js?v=65 → 66`
- `scripts/pack-delivery.py`：白名单补 `scenes/shituo/{index.html,scene.js}`
- 交付包重打：**35 文件 / 4,312,819 B 解压 / 1,184,995 B zip / sha256 `6eaa517f0b521ae41499e1e8cd0c7f40f7f93560966c45bd012f78c25ca20043`**
- `docs/ITERATIONS/063-shituo-scene.md`、`docs/CHANGELOG.md`、`docs/STATE.md`、`docs/BACKLOG.md`、`docs/PLAN.md`

## 遗留

1. 6 WARN（见上）：远山应加脊线窄条，`target` 可上抬 0.4。
2. 青毛狮子怪六卡同组，只整体 `sway`，四肢无独立转轴。
3. 骨堆用同一 `skullPts` 缩放四层，近看是「同一张骷髅卡叠四层」，若要更像需要两套不同轮廓。
4. 观感（旗面比例、骨堆位置、狮子是否压得住场面）**没有肉眼判读**。

## 前向回滚

1. `assets/js/app.js` 删 `SCENE_STATIONS.shituo` 与 `SCENE_LABEL.shituo`（版本号继续前进）。
2. `index.html`：`app.js?v=66 → 67`。
3. `scripts/pack-delivery.py` 白名单删两行后重跑打包。
4. `scenes/shituo/` 保留不删。
