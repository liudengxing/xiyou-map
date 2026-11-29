# 060 P6-1 黑风山纸模场景（Q13）

- 日期：2026-11-29
- 回目：第十六回「观音院僧谋宝贝　黑风山怪窃袈裟」、第十七回「孙行者大闹黑风山　观世音收伏熊罴怪」
- 改动单元：U-060-01（新场景文件）、U-060-02（主站入口）、U-060-03（D-01/04/07 收口）、U-060-04（目录名与 id 对齐）

## 做了什么

1. **新建 `scenes/heifeng/`**（`index.html` + `scene.js`，约 16.4 KB），照火焰山的 harness 契约搭：
   - `createHarness({ heroHeight: 3.6, view:{pitch:44,dist:62,target:[0,1.6,-8]}, bounds:{x0:-52,x1:52,z0:-44,z1:32}, walkArea:{x0:-13,x1:13,z0:-14,z1:8}, subject:[0,3] })`。
   - 地面：`washes([deep, ochre])` 两层洗色 + 210 块苔痕（石青 `jade`）+ 260 条落叶弧（`burnt`）+ 190 块硬边碎石。林间不是戈壁，所以赭只留一点点。
   - 两层山影（`ochreD` z −38 / `jade` z −32）。
   - **黑风洞**照第 52 轮芭蕉洞的箱折做法：三层收口（0.66 / 0.84 / 0.98）+ 立面挖 0.92 + `1.09` 挖 `0.99` 的墨环；洞里先立供台与袈裟（金底 + 朱砂横纹），只从洞口露出一角。
   - 洞两侧 14 块乱石垛把门挤进山壁；四棵枯树（干 + 两枝）、五组乱石 21 片、12 丛杂草（每丛 3 片）、14 根断枝。
   - 熊罴怪 6 张卡（身 / 头 / 吻 / 两臂 / 禅杖，`res 2.6`、`sway 0.014`），每张卡 `userData.personId = 'xiongpi'`；点人（`Raycaster`）或 6 步内按 `E` 说话；头顶名牌 `.pd-tag` 每帧投影定位。
   - 主角复用 `../huoyan/wukong.js?v=3` 的 18 卡铰链纸偶，`H.setHero(wk.handle, { stride: wk.stride })`。
2. **主站入口登记**（`assets/js/app.js`）：`SCENE_STATIONS` 加 `heifeng`，新增 `SCENE_LABEL = { huoyan: "火焰山", heifeng: "黑风山" }`，详情卡按钮文案改成「进入<站名>纸模场景」；`index.html` 抬 `app.js?v=63`。
3. **目录名与站 id 对齐**：初建目录名 `scenes/heifengshan/`，而 `openScene()` 是按**站 id** 拼路径（`"scenes/" + id + "/index.html?embed=1"`），站 id 是 `heifeng` → 深链里 iframe 404。改为 `scenes/heifeng/` 后正常（PLAN 里 Q13 的路径也跟着改）。
4. **三个决策收口**（用户 m09203）：D-01 悟空保持现状、D-04 按默认顺序、D-07 放宽为 ≥12。

## 为什么这么做

- 黑风山要跟火焰山「看形状就分得开」：火是横的、黑风山是竖的。所以山影压成两层脊、树是竖的、洞是往深处收的口袋，地面改成「苔 + 落叶」的林地而不是焦土。
- 洞里的袈裟只露一角：它才是这两回的核心（观音院僧谋宝贝），全挡住等于把情节藏了。
- 台词全部标回目并挂徽标「据第16–17回改写，非原文」——不冒充原文，和前四个人物同口径。

## 验收（1256×774）

| 项 | 结果 |
| --- | --- |
| `ready` | `true` |
| `cards()` | **111**（目标 100–250；首版 61，补杂草/断枝 50 片后达标） |
| `clips()` | `[]` |
| `buildMs` | 525 → **640** |
| `walkPath` 三条 | `[[0,-8.8]]`、`[[5.8,-1.9]]`、`[[-7.8,-5.8]]` 全 `reached 1 / of 1 / blockedBy null` |
| `?test` 对话 | `openBear()` → `dialogOpen() true`、`hidden false`、`1 / 4`、徽标「据第16–17回改写，非原文」；`closeDialog()` → `false` |
| `measure.py` | 4 WARN：`printDetail 0.028`、`localContrast 0.053`、`barePct 87.3`、另一项（`flatPct 55.9` PASS）；`lumaP50 0.649`、`toothRms 0.0146` |
| 主站 | `#s=12` 详情卡出现「进入黑风山纸模场景」；`#s=12&scene=heifeng` 深链 → `body.scene-open`、iframe `ready true / cards 111 / clips []` |

## 遗留

1. `measure.py` 比火焰山多一条 WARN（`barePct 87.3` 偏高）：林地洗色淡、清晰带里立卡还不够密，下一轮可再补 20–30 片石/草。
2. 小米交付包（第 59 轮）里**没有**这个新场景——要重跑 `scripts/pack-delivery.py` 并补进白名单，属于 Q12 的后续。
3. 熊罴怪的六张卡没有肘/膝转轴，走动时是整身 `sway`；要做双铰链得另开一轮（和悟空 v3 同法）。
4. 观感（洞口的层次、树影是否压住主角）**没有肉眼判读**——截图只回元数据，本轮只给了量化值与 DOM/几何断言。

## 前向回滚

1. `assets/js/app.js` 的 `SCENE_STATIONS` / `SCENE_LABEL` 删掉 `heifeng` 两项（详情卡按钮自动消失，深链被白名单挡掉）。
2. `index.html` 保持 `app.js?v=63` 不回退（版本只前进）。
3. `scenes/heifeng/` 可整目录保留不用，不影响主站与火焰山。
4. 若要连火焰山入口的文案一起退回，把 `sceneBtn` 那一行还原成硬写 `huoyan` 的三行版本（见本轮 diff）。

## 验证命令

```bash
node --input-type=module --check < scenes/heifeng/scene.js
node --check assets/js/app.js
node scripts/check-all.mjs            # 5 项
# 观感
PYTHONIOENCODING=utf-8 <python> scripts/papercraft/measure.py .tmp/r60-heifeng.png --compact
```