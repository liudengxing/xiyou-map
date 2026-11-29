# 061 · 白虎岭纸模场景（Q14 / P6-2）

## 做了什么

按 `scenes/_template/` 与黑风山的结构，新建 `scenes/baihu/`：

- `index.html`：标题「白虎岭 · 纸模场景」，`paper-ui.css?v=3`、本地 importmap（three / papercraft）、提示条「点白骨夫人（或按 E）听她说话 · WASD 走动」、`scene.js?v=1`。
- `scene.js`（LF）：`createHarness({ view:{pitch:42,dist:60,target:[0,1.8,-8]}, bounds:{x0:-50,x1:50,z0:-42,z1:30}, walkArea:{x0:-13,x1:13,z0:-14,z1:8}, heroHeight:3.6, subject:[0,3], play:true })`。
- 画面分层：两层远脊（`ochreD` / `boneD`）→ 三座尖峰（峰顶一抹骨色，不纯白）→ 三座坟冢（土丘 + 刻横纹的碑 + 杆 + 朱砂横纹的纸幡）→ 枯树 4 组 × 3 卡 → 五组乱石 21 片 → 骨片 32 片 → 十丛枯草 20 片 → 白骨夫人 6 卡。
- 地面印花 `printGround`：`washes([deep, bone])` + 300 条两折干裂纹 + 230 片骨白碎屑（有三处更密，正对三座坟）。
- 白骨夫人 `BONE = { id:'baigufuren', name:'白骨夫人', role:'白虎岭 · 白骨夫人', badge:'据第27回改写，非原文', x:-1.2, z:-15.0, scale:1.05 }`，六张卡（裙 / 身 / 头 / 两臂 / 提篮），`res 2.4`、`sway 0.012`；四句台词据第二十七回情节改写（村姑送饭 / 老妇寻女 / 老翁寻妻女 / 三变被识破脱壳），不是原文。
- 主角复用 `../huoyan/wukong.js?v=3`，`H.setHero(wk.handle, { stride: wk.stride })`；点人用 `Raycaster` 打 `boneHinges`，`E` 键在 6.5 单位内可开对话；头顶名牌 `.pd-tag.npc` 每帧按 `project(H.camera)` 定位。
- 生产钩子只暴露 `{ dialogOpen, closeDialog }`；`?test` 下才挂 `bone / openBone / dialog / isFrozen / pickAt`。

## 为什么这样分卡

- 白骨不能是白的：纸本身就白，靠「骨灰青 `#c9c2b0` + 朱砂衣 `#b03a2e`」拉开，画面才不会糊成一片。
- 三座坟是「三变」的现场：第 27 回白骨精变了村姑、老妇、老翁，每变一次都被悟空打杀，坟与幡是这三场的落点。
- 峰顶用一抹骨色而不是纯白：纯白在纸面上和纸底同色，`measure.py` 的 `barePct` 会更高。

## 验收（1256×774）

| 项 | 值 | 门槛 | 判定 |
| --- | --- | --- | --- |
| `ready` | true | true | ✅ |
| `cards()` | 108（`?test` 取景框内 84） | 100–250 | ✅ |
| `clips()` | [] | [] | ✅ |
| `buildMs` | 2176（复测 2637） | < 5000 | ✅（未达 2000 的理想值，见遗留） |
| `walkPath` | `place(0,3)` → `walkPath([[0,-8.8]])` 后 hero `(0.00,-8.67)` | 不被挡 | ✅ |
| 对话 | `openBone()` → `dialogOpen() true`、`.paper-dialog` 可见、徽标「据第27回改写，非原文」、抬头「白骨夫人」，`closeDialog()` → false | 可开可关 | ✅ |
| 主站登记 | `#s=17` 详情卡出现「进入白虎岭纸模场景」，点击后 iframe `scenes/baihu/index.html?embed=1`，子页 `ready true / cards 108 / clips []` | 可进入 | ✅ |
| `measure.py --compact` | `lumaP50 0.74 / toothRms 0.0126 / flatPct 67.5 / printDetail 0.023 / localContrast 0.044 / barePct 80.2` | — | 4 WARN |

## 改动文件

- `scenes/baihu/index.html`（新增）、`scenes/baihu/scene.js`（新增）
- `assets/js/app.js`：`SCENE_STATIONS` 加 `baihu`、`SCENE_LABEL` 加 `baihu: "白虎岭"`
- `index.html`：`assets/js/app.js?v=63 → 64`
- `scripts/pack-delivery.py`：白名单补 `scenes/baihu/{index.html,scene.js}`
- 交付包重打：**31 文件 / 4,278,354 B 解压 / 1,171,132 B zip / sha256 `6cf5d1516defafb8f98595c736ef222d6c7601acf956cc2946fd5ba43c3d657b`**，`校验摘要.md` 三值同步
- `docs/ITERATIONS/061-baihu-scene.md`（本文）、`docs/CHANGELOG.md`、`docs/STATE.md`、`docs/BACKLOG.md`、`docs/PLAN.md`

## 遗留

1. `buildMs` 2176–2637，比黑风山（640）慢：三座尖峰与三座坟的 `innerShade` 模糊在较大卡面上跑得久；若要压到 2000 以内，可把峰卡再降到 `res 0.36`、坟丘降到 `0.55`（本轮已从 0.9 降到 0.65）。
2. `printDetail 0.023 / localContrast 0.044 / barePct 80.2` 仍偏「空」：白虎岭本身是秃岭，纸件已到 108 片；没有继续加，是怕和「岭上空旷」的叙事冲突。
3. 白骨夫人的六张卡未做独立转轴（裙/身/头/两臂/篮都挂在同一 group 上，只整体 `sway`），走动步态仍是悟空的。
4. 观感（脸色、坟的比例、幡的位置）**没有肉眼判读**——`bcdp_screenshot` / `read_image` 在本环境只回元数据。

## 前向回滚

1. `assets/js/app.js`：删 `SCENE_STATIONS` 的 `baihu` 项与 `SCENE_LABEL` 的 `baihu` 项（版本号继续前进）。
2. `index.html`：`app.js?v=64 → 65`（不回退版本号）。
3. `scripts/pack-delivery.py`：白名单删两项后重跑重打包。
4. `scenes/baihu/` 目录保留不删（前向回滚只改登记，不删历史文件）。
