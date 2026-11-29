# 062 · 盘丝洞纸模场景（Q15 / P6-3）

## 做了什么

新建 `scenes/pansi/`（第 72 回，第 59 难，七个蜘蛛精）：

- `index.html`：标题「盘丝洞 · 纸模场景」，`paper-ui.css?v=3`、本地 importmap、提示「点蜘蛛精（或按 E）听她说话 · WASD 走动」、`scene.js?v=1`。
- `scene.js`：`createHarness({ view:{pitch:43,dist:60,target:[0,1.7,-7]}, walkArea:{x0:-13,x1:13,z0:-15,z1:8}, heroHeight:3.6, play:true })`。
- 画面：两层远山（`ochreD` / 石青绿）→ 洞口三层收口（0.66/0.84/0.98）+ 立面挖 `arch(0.9)` + `arch(0.99)` 挖出的墨环 → **蛛网一张**（17 根细丝卡 + 6 圈弧丝卡，网心在洞口前 4.6 单位高）→ 濯垢泉（石青水面卡 + 两小片反光 + 卡面涟漪）→ 四组石 19 片、三棵树 9 卡、十四丛草 28 片 → 蜘蛛精 6 卡。
- 地面印花：`washes([deep, jade])` + 260 条湿泥短划 + 200 块苔斑（泉边更密）。
- 蜘蛛精 `SPIDER = { id:'zhizhujing', name:'蜘蛛精', role:'盘丝洞 · 蜘蛛精', badge:'据第72回改写，非原文', x:1.6, z:-14.6, scale:1.05 }`，六卡（裙 / 身 / 头 / 双臂 / 丝囊），`res 2.2`；四句台词据第七十二回情节改写。
- 主角复用 `../huoyan/wukong.js?v=3`；点人用 `Raycaster`，`E` 键 6.5 单位内可开；名牌 `.pd-tag.npc` 逐帧投影定位。

## 为什么这样分卡

- **不画八条腿**：纸模里八条细腿必然互穿（`clips()` 会报），改成「人形 + 背后丝囊 + 丝囊上的横纹」，用形不靠腿数。
- 蛛丝用 0.035 宽的细长卡（`res 1.1`），远景才不糊；弧丝用上下两排点围成的窄条，靠 `Math.sin` 起拱，避免直线多边形。
- 泉水是唯一的大块石青：全书之前的场景（火焰山/黑风山/白虎岭）都没有水，这一站把「水」做成识别点。

## 验收（1256×774）

| 项 | 值 | 门槛 | 判定 |
| --- | --- | --- | --- |
| `ready` | true | true | ✅ |
| `cards()` | 100（`?test` 取景框内 83） | 100–250 | ✅ |
| `clips()` | [] | [] | ✅ |
| `buildMs` | 2207（复测 2484） | < 5000 | ✅（未达 2000，见遗留） |
| `walkPath` | `place(0,3)` → `walkPath([[0,-8.8]])` 后 hero `(0.00,-8.67)` | 不被挡 | ✅ |
| 对话 | `openSpider()` → `dialogOpen() true`、抬头「蜘蛛精」、徽标「据第72回改写，非原文」，`closeDialog()` → false | 可开可关 | ✅ |
| 主站登记 | `#s=35`（盘丝洞 第 59 难）按钮「进入盘丝洞纸模场景」→ iframe `scenes/pansi/index.html?embed=1`，子页 `ready true / cards 100 / clips []` | 可进入 | ✅ |
| `measure.py --compact` | `lumaP50 0.602 / toothRms 0.0124 / flatPct 81.6 / printDetail 0.021 / localContrast 0.039 / barePct 83.5` | — | 4 WARN |

截图：`.tmp/r62-pansi.png`（默认机位 1256×774）。像素判读仍不可用，以上数字全部来自 DOM/`__papercraft`/`measure.py`。

## 改动文件

- `scenes/pansi/index.html`（新增）、`scenes/pansi/scene.js`（新增）
- `assets/js/app.js`：`SCENE_STATIONS` 加 `pansi`、`SCENE_LABEL` 加 `pansi: "盘丝洞"`
- `index.html`：`assets/js/app.js?v=64 → 65`
- `scripts/pack-delivery.py`：白名单补 `scenes/pansi/{index.html,scene.js}`
- 交付包重打：**33 文件 / 4,295,467 B 解压 / 1,178,071 B zip / sha256 `7a39c28931d5614f77a9e47c6b5858786d137286e0887db62fd877adf096cfb8`**
- `docs/ITERATIONS/062-pansi-scene.md`、`docs/CHANGELOG.md`、`docs/STATE.md`、`docs/BACKLOG.md`、`docs/PLAN.md`

## 遗留

1. `buildMs` 2207–2484：蛛网 23 张卡各带 `innerShade`，细长卡的模糊在小画布上重复了 23 次；若要压到 2000 以内，可把蛛丝卡的 `res` 从 1.1 降到 0.8。
2. `flatPct 81.6 / barePct 83.5` 比黑风山（55.9 / 87.3）更「平」：水面与远山都是大块平色，`printDetail 0.021` 偏低；下轮若要抬，可在水面卡上加密涟漪而不仅是描边。
3. 蜘蛛精同样没有独立转轴（六卡挂同一 group，只整体 `sway`）。
4. 观感（蛛网密度、泉的比例、丝囊是否像）**没有肉眼判读**。

## 前向回滚

1. `assets/js/app.js` 删 `SCENE_STATIONS.pansi` 与 `SCENE_LABEL.pansi`（版本号继续前进）。
2. `index.html`：`app.js?v=65 → 66`。
3. `scripts/pack-delivery.py` 白名单删两行后重跑打包。
4. `scenes/pansi/` 保留不删。
