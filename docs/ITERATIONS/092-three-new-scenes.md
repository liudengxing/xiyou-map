# 092 · 补做三座纸模场景（花果山 / 天庭 / 通天河）

## 为什么做

第 91 轮之后用户问「场景做了哪些、还有哪些没做」，答完又补一句「把这几个场景都做了吧」。当时 `docs/PAPERCRAFT-IMPLEMENTATION.md` 里被划掉、明确列为不做的三个是：大闹天宫、通天河落水、花果山水帘洞。本轮把这三座按已有五景的结构补上，站 id 沿用「目录名 = 站点 id」的约定：

| 场景 | 站 id | 回目 | 主景 |
| --- | --- | --- | --- |
| 花果山 · 水帘洞 | `huaguo` | 第 1 回 | 崖上水帘 + 坡上仙石 |
| 天庭 · 大闹天宫 | `tianting` | 第 4–7 回 | 灵霄殿 + 蟠桃园 + 八卦炉 |
| 通天河 · 落水 | `tongtian` | 第 47–49 回 | 陈家庄祭赛 + 冰上破口 + 老鼋 |

## 做了什么

### 共用结构

三景都照 `scenes/pansi/scene.js` 的骨架写：`createHarness({ground, heroHeight:3.6, view, lens:{fov:28}, bounds, walkArea, camBox, subject:[0,3], play:true})` → `printGround` 印花地面 → 远山 / 云山 → 主景卡（具名 hinge，带 `userData` 供射线回溯）→ `SPOTS` + `createQuest` → 石 / 树 / 草装饰 → NPC 6 卡 → `buildWukong` + `H.scene.add(wk.handle.pivot)` + `setHero` + `scale 1.12` → `createDialog` → 点击 / E 键分流 → `.pd-tag` 名牌 → `H.start()`。纸质约束不变：直边多边形、四肢在躯干轮廓之外、每卡 z 唯一、`clips` 为空。

点击走动在每景里各写一份（harness 只提供 `steer`，`scenes/huoyan/scene.js:367` 是唯一已有实现）：`groundPlane/rayW/pointerW/aimW` + `H.onStep` 里 `steer(dx,dz)` + 走到 0.35 内松杆；点人时停在其外 2.2 单位、走近 2.6 自动开口。

### 各景内容

- **花果山**：草地印花（320 草叶 + 180 苔斑）、崖面挖洞 + 洞口三层暗卡 + 墨环、水帘卡（22 根竖水线 + 帘脚碎沫）、潭、铁板桥、洞中石桌石碗石盆、仙石（九窍八孔 + 苔纹）、石 / 树 / 藤 / 草；`SPOTS = {fall, stone}`（各 3 句，badge「据第1回改写，非原文」）、`createQuest('看过崖上的水帘和坡上的仙石', 2, …)`；NPC 老猴（通背猿猴，`(-5.2,-8.6)`，四句，badge「据第1、3回改写，非原文」）。
- **天庭**：云海地面（云纹 260 道 + 浅坑 120）、三层云山、灵霄殿（台基 + 三级台阶 + 三间格子门窗 + 四根朱柱 + 檐 + 金匾）、蟠桃园（三株，中间印 8 颗桃）、八卦炉（炉身八卦八短划 + 炉盖 + 两簇火 + 丹药）、两面长幡、云头 16、栏板 6、金丸 3、天兵 4 组（甲/盔/戟各一卡）；`SPOTS = {hall, peach, furnace}`（badge 分别据第 4–5、5、7 回）、`createQuest('看灵霄殿、蟠桃园和八卦炉', 3, …)`；NPC 太白金星（`(-2.4,-8.4)`，四句，据第 4、5、6 回）。
- **通天河**：冰面印花（22 条主冰裂 + 220 条短茬 + 140 处雪坑）、三层雪岭、陈家庄（门楼楣 + 朱柱 + 供桌 + 香炉 + 两盏灯 + 童男陈关保 + 童女一秤金 + 祭赛碑）、冰上裂口（黑水卡 + 三片翘冰 + 落水包袱）、老鼋（龟背六格纹 + 头 + 四足）、岸线、芦苇 20、雪堆 6、枯树 3、补景（冰棱 10 / 雪丘 6 / 供品 3 + 一炷香 / 木筏 2）；`SPOTS = {village, ice, ao}`（badge 据第 47–48、48–49、49+99 回）、`createQuest('看陈家庄祭赛、冰上破口和老鼋', 3, …)`；NPC 陈清（`(-6.0,-7.2)`，六卡）。

### 主站接入

`assets/js/app.js:1136-1147` 四张表各加三行：`SCENE_STATIONS`、`SCENE_LABEL`、`SCENE_TITLE`、`SCENE_API`（`__huaguoshan` / `__tianting` / `__tongtianhe`）。详情卡按钮由 `SCENE_LABEL` 决定，`isSceneId()` 由 `SCENE_STATIONS` 反查，`enterSceneFor()` 让「点图钉即开场景」自动覆盖这三站。顺手把详情卡按钮上的「3D · 需 WebGL」改成「3D · 需 WebGL 2」。`index.html` 抬 `app.js?v=98 → 99`。

### 交付包

`scripts/pack-manifest.json` 加三景各 2 文件（36 → 42 项），打包与 `check-pack` 共用同一份清单，所以缺文件会被两侧同时拦下。包内 README 模板与根 README 的「五座」改为「八座」，目录清单补齐。

## 验收

| 项 | 结果 |
| --- | --- |
| 场景本体 | 花果山 `ready true / cards 109 / clips 0 / buildMs 2370`；天庭 `99 / 0 / 558`（首发 62 偏空，补云头 16 + 栏板 6 + 丹 3 + 天兵 4 组后）；通天河 `103 / 0 / 1524` |
| 三处线索 | 花果山乱序点仙石 → 水帘 2/2 `done`；天庭蟠桃园 → 八卦炉 → 灵霄殿 3/3 `done`；通天河冰面 → 老鼋 → 陈家庄 3/3 `done`；三景重复点计数均不变 |
| 走动 | 花果山点地面 `(0,3) → (2.1,2.5)`；点老猴走到 `(-3.9,-6.6)` 并自动弹对话 |
| NPC | 老猴（通背猿猴）、太白金星、陈清均可用点击 / `E` 打开，role 与 badge 正确 |
| 主站入口 | `#scene=huaguo|tianting|tongtian` 标题正确；图钉点开自动开场景（天庭 `#s=24&scene=tianting`、通天河第 20 站） |
| 两层 Esc | 三景嵌入下「一 Esc 只收对话、二 Esc 收场景并回焦图钉、`hash` 回落 `#s=5`」 |
| 窄屏 390×844 | 三景 `ready true`（88 / 80 / 109 卡）、目标条 `(10,10,309|333|…,32)`、`scrollWidth 390` |
| 交付包 | 43 文件 / 解压 4,467,566 B / ZIP 1,239,484 B / SHA-256 `74c1772d…`；`check-all` 5 项、负向 6 例通过 |
| 解压复验 | 八景全 200；包内天庭 / 通天河 / 花果山 `ready true / clips 0`，目标条各自 0/N；`file://` 双击 48 图钉 + 引导自动出现 |

## 本轮修掉的两个真缺陷

1. **通天河点哪儿都报错**：碎冰生成写成 `const shard = (…) => { H.popup(…) }`，**漏了 `return`**，`hinges.ice = shard(…)` 拿到 `undefined`，`pickSpot` 一取 `.group` 就抛 `TypeError: Cannot read properties of undefined (reading 'group')`。改成给黑水卡具名 `holeCard`，碎冰只作陪衬不进命中表。
2. **通天河 E 键读错对象**：陈清就站在供桌旁，原逻辑先在 4.8 内找最近 `spot`，站在他跟前按 E 读到的是「陈家庄」。改成先比人距（`dElder < 3.2 && dElder <= d[best]` 先说话），再判 spot，最后远期青狮式兜底（`< 6.5`）。

## 未验证

- 三景在真机（小米 / iOS）上的触屏点击与滚动，仍只有桌面 Edge 与 390 模拟视口。
- 旧 Android WebView 的 WebGL 2 支持。
- 三景目标条的读屏播报语义（与既有五景同一处缺口）。
- 三景的视觉盲评只做了 Pillow 量化（通天河 `luma mean 168.4 / std 59.0 / dark% 12.44 / edge mean 10.54`），**没有人眼判读**；构图是否「像纸」仍需看一眼。

## 回滚

- U-092-01（花果山）：删 `scenes/huaguo/`，从 `app.js` 四表去掉 `huaguo` 三行，`pack-manifest.json` 去掉两项，重打。
- U-092-02（天庭）：同上换 `tianting` / `__tianting`。
- U-092-03（通天河）：同上换 `tongtian` / `__tongtianhe`。
- U-092-04（清单与文档）：`pack-manifest.json` 回 36 项，README 与包内模板回「五座」。

均前向回退，不删历史轮次。