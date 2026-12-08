# STATE · 项目当前状态

> 每轮迭代前先读本文，迭代后必须更新。字段：轮次 / 交付物 / 已知问题 / 环境。

## 迭代记录

### 第 100 轮（GitHub Pages 上线 + README 在线入口）

- 站点已上线：<https://liudengxing.github.io/xiyou-map/>，Pages Source = `gh-pages` 分支根目录（`build_type: legacy`），仓库 Homepage 也指到这个地址。
- 发布范围按用户选择走 **main**（不是 `optimization/roadmap`）：`index.html`、`assets/`、`pic/`、`scenes/`、`README.md`；`docs/` 与 `角色详设/` 不上线，站点子集体积 4.25 MB（main）。
- 踩到的坑：**Pages 的 Jekyll 产出不发布以 `_` 开头的目录**。实测把场景改名 `_scenes/`、甚至另建一个 `_smoke/` 都是 404，而 `scenes/` 正常；加上空的 `.nojekyll` 之后 `_scenes/` 也立刻 200。最终保留 `scenes/` 原名（`app.js` 不用改路径，`scenes/_template/` 也能访问），发布根目录带 `.nojekyll`。
- 新增 `scripts/build-pages.mjs`：从 `origin/main` 的 git 对象生成 `_pages/`（已 gitignore），只取运行所需文件，逐个核对主站与各场景页引用的资源；`scenes/shared/boot.js` 在 main 上缺失（来自后续分支）时从工作区补齐。`_pages/` 与线上 `gh-pages` 逐文件一致（`.gitignore`、`README.md` 因工作区改动暂停不同步）。
- README：标题下加在线入口与一句话说明；新增「在线版（GitHub Pages）」一节（发布来源、`.nojekyll`、`boot.js` 补齐、更新流程）；文件结构补 `scripts/build-pages.mjs` 与 `pic/` 子目录；宣传图下面加一枚 shields 徽章按钮直达在线版；`main` 已快进到 `a303f04`（`optimization/roadmap` 是它的祖先），仓库首页显示新 README。
- 线上站点已用新 main 重建（`gh-pages` `bb1498a`，Pages `built`）：九座纸模场景全部 200，线上 `app.js`/`data.js`/`style.css` 与 main 的 blob 逐一相同（`app.js` 105660 字节）。`scenes/haoshan/` 在 main 上本就不存在（第 96 轮的场景没进 git），线上没有它也一致。
- 发布踩坑：本机 git 系统配置 `core.autocrlf=true`，把目录复制进分支工作树再 `git add` 会把 CRLF 文件转成 LF 入库（`app.js` 变 103299 字节、比仓库少 2361 个 `\r`），Pages 构建照常 `built`，肉眼看不出来。正确做法是按字节入库：`git hash-object --no-filters` + `git update-index --cacheinfo`，或先给该工作树 `git config core.autocrlf false`。`scripts/build-pages.mjs` 已把这条写进注释。
- 已知不足：`scenes/shared/boot.js` 仍是脚本从工作区补进去的，等它进 main 后自动不再补。详见 `docs/ITERATIONS/100-github-pages.md`。

### 第 99 轮（首页进场动画修复 + 引导直达大闹天宫）

- 用户报「从首页进去只看到披风」。实测根因：第 98 轮「披风一边落一边等构建」的前提在 iframe 里不成立 —— 17 秒的构建只把 `document.timeline.currentTime` 推进 1.8 秒，动画时间线基本冻住；叠加 `sessionStorage` 同源共享（直接打开过一次，首页再进就走短版）与首页 `.scene-veil` 盖住开头 0.58 秒。
- 改法：幕布改为「先播完、再构建」—— 披风盖满后才放行场景模块（`window.__curtainHold` + `__curtain.whenReleased`），`boot.js` 的 12 秒超时也等放行；短版判定改为仅 `navigation.type === 'reload'`；开场向父页发 `xy-curtain-start`，父页立刻撤掉宣纸遮罩。
- 新手指引加第 4 步「先看大闹天宫」，末步右下角主按钮直接就是入口「进入大闹天宫纸模」（点了收引导并开天庭）；`TOUR_KEY` 升 `xy-tour-2`（老用户会重看一次）；「重看三步引导」改为「重看新手指引」。
- 验收：首页 iframe 三个动画全部播完（walk 950 / look 2130 / drop 2900），`veil false`，终态 `state off` / 幕布移除 / 中心 `CANVAS` / `cards 102` / `clips []`；直接打开 `cards 100 clips []`；`?test` 立刻放行 `cards 92 clips []`；窄屏 390×844 正常；引导 4/4、末步主按钮在卡内不折行、上一步后文案回「下一步」、Esc 收起、重看回 `1 / 4`；重打包后 `check-all` 五项全通过。详见 `docs/ITERATIONS/099-curtain-embed-and-tour.md`。
- 已知不足：披风展开时是一块圆角矩形红板，边缘是直的（`clip-path` 形状动画不走合成器）。

### 第 98 轮（天庭入场幕布）

- 新增 `scenes/shared/curtain.js`：一层独立 DOM 幕布，不动 `harness.js`、不动各景 `scene.js`。悟空从画面下方走上来（背身、红披风、两根翎子）→ 纸卡翻面回头看屏幕一眼 → 红披风从肩头抖开落下盖满全屏 → hold 到 `__papercraft.ready` → 披风整块下滑出画面，落到纸模。
- 能成立的关键：印花是同步阻塞主线程的，而 `transform` / `opacity` 动画走合成器线程，所以披风在构建期间照常下落，顺带把「空白 + 卡片一张张立起来」遮在幕后。
- 只接了天庭（`scenes/tianting/index.html` 在 `boot.js` 前挂一行）。其余九景各加一行即可，但号山先别接——它印花 58 秒，幕布会让人对着红屏等一分钟。
- 开关：点任意处 / Esc / 空格 / 回车跳过；`?curtain=0` 与 `?test` 不播；`file://` 不播；「减少动态效果」整层不显示；同一次会话二次进入走短版；闸门报错立刻让路，另有 20 秒兜底自撤；`?curtain=毫秒` 定帧调试。
- 验收：关键帧四张（进场 / 回头 / 披风长大 / 盖满）+ 揭开中途一张；揭开后 `state off`、DOM 移除、画面中心回到 `CANVAS`、`cards 100`、`clips 0`、✦ 提示 4 个；390×844 正常；重打包后 `check-all` 五项全通过。详见 `docs/ITERATIONS/098-curtain.md`。

### 第 97 轮（天庭「一人对十万」构图）

- 按两张参考图重做天庭主画面：悟空背对镜头立在云岩上，红披风与两根翎子迎风，对面是旗阵与一排金甲天将。殿前两翼各一层朱红旗阵，前景八名金甲天将、中军十名亲兵，殿后三层青灰旗阵在殿顶两侧一直顶到画面上缘。
- 机位压低到 26°、距离 52、FOV 30，出生点挪到近侧；仍可在 `walkArea` 内走动，兵阵全部在可走范围外且不挡线索。四处 ✦ 提示、对话、3/3 进度照旧。
- `buildWukong` 新增可选 `cape`（双面印披风、后脑、翎子），默认关闭，其余八景不受影响。
- 修蟠桃树冠印花缺陷（轮廓半截埋地、桃子半径写成 7 个形状单位）。验收：pieces 82 / cards 100 / clips 0 / printMs 1082；窄屏 390×844 cards 65 clips 0；重打交付包后 `check-all` 五项全通过。
- 验收取帧改用 `__papercraft.restart()` + `step(秒)` 定帧：直接等真实时间会取到升起途中的帧（`step()` 的 dt 夹在 50 ms，软件渲染下升起被拉长几十倍），本轮第一次验收就因此写错了构图结论，已在迭代文档里更正。详见 `docs/ITERATIONS/097-tianting-army.md`。

### 第 96 轮（号山纸模场景 · 补记）

- 新增 `scenes/haoshan`（第 40–42 回「大战红孩儿」：焦红山 + 枯松 + 火云洞红土路，三处可看点为枯松上的孩童、三昧真火、落伽山莲台；红孩儿站洞口，走近自动开口），主站 `SCENE_STATIONS`/`SCENE_LABEL`/`SCENE_API` 已注册，清单增至 48 项。
- 本轮当时只更新了 `西游记时序图-小米 vibeCoding 大赛/校验摘要.md`，没有写迭代文档，也没有登记 CHANGELOG 与本文件；第 97 轮核账时发现并在此补齐。`scenes/haoshan/` 至今未提交 git。
- 该场景第 97 轮补验（无头 Edge，1280×800）：`ready true`、`pieces 162`、`cards() 216`、`clips 0`、✦ 提示 4 个，画面正常渲染。
- **未解决的真缺陷：印花极慢。** `printMs 58291`、`buildMs 64522`（项目预算是构建 < 5 s）。`printStats` 指到 `ridge scene.js:182`：4 张印花共 56 s、单张 14 s，而像素量只有 2.09 Mpx——不是画布大，是慢在别处。该处用了 `P.innerShade(..., { blurPx: 10 })` 加 `P.marks('dot', { density: 0.5 })`，怀疑 `blurPx` 按形状单位算、在 100 单位宽的山脊卡上等于上百像素的模糊；控制台同时报 `getImageData` 多次回读。修法待定，先记在这里。

### 第 95 轮（舆图取经队伍行走动画）

- 主舆图队伍改为五款分层侧身纸偶。人物交替迈步，白龙马四蹄分别转动。画面只出现一队，队伍沿现有西行曲线移动，地图缩放时保留屏幕尺寸。
- 播放即开始向下一站走，抵达后按回目更新人物。保留逐回入队、暂离和归队规则。启用减少动态效果时以静态纸偶显示。验收及交付见 `docs/ITERATIONS/095-paper-party-walk.md`。

### 第 94 轮（场景互动提示与时间轴入口）

- 九座纸模的线索与人物对话加了可点、可触摸、可键盘聚焦的 ✦ 纸签，继续复用各景的原有对话和计数。
- 新增两界山「心猿归正」纸模，可从时间轴、图钉、详情卡或深链进入，包含山下的悟空、六字真言帖、师徒上路三处线索。
- 底部八枚书签使用两种颜色。朱红签打开纸模，蓝灰签展开相应回目；窄屏签扩大目标区域并避开相邻签。打包与验收见 `docs/ITERATIONS/094-scene-hotspots-timeline.md`。

### 第 93 轮（八景叙事构图）

- 天庭改为第七回灵霄殿外合围。悟空居中，王灵官把守殿前，两翼排 18 张雷将纸片，代表原著的三十六员雷将。保留从两翼绕到蟠桃园、八卦炉和灵霄殿的路线。
- 花果山突出水帘后的洞口，黑风山用深松夹出寻袈裟的洞径，白虎岭让三座坟各在读线索时显出一款剪影，通天河用裂纹和翘冰把视线引向黑水破口，火焰山强化夹道火线，盘丝洞强化挡在洞口的亮色蛛丝，狮驼岭堆高白骨并区分三面王旗。
- 天庭殿前台阶纳入 E 键触发范围；首次导览更新为八景；各子页脚本与主站 app 缓存版本同步更新。交付包 43 文件，ZIP 1,243,233 B，SHA-256 `74e8afb13e3f284de4f958a400373e946e6347ad7f9ab45f7d0cddead740f903`。验收与回滚见 `docs/ITERATIONS/093-scene-visual-revision.md`。

### 第 92 轮（补做三座纸模场景：花果山 / 天庭 / 通天河）

- 新增 `scenes/huaguo`（第 1 回，109 卡，水帘 + 仙石 2/2，NPC 老猴）、`scenes/tianting`（4–7 回，99 卡，灵霄殿 + 蟠桃园 + 八卦炉 3/3，NPC 太白金星）、`scenes/tongtian`（47–49 回，103 卡，陈家庄 + 冰面 + 老鼋 3/3，NPC 陈清）；结构照既有五景，点击走动各写一份。
- 主站：`app.js` 四表加 `huaguo/tianting/tongtian`，详情卡按钮文案改「3D · 需 WebGL 2」，`app.js?v=99`；图钉点开即进场景（天庭 `#s=4`、通天河 `#s=24`）。
- 修两个真缺陷：通天河碎冰函数漏 `return` → `hinges.ice` 为 `undefined`，点画面即抛 `TypeError`（改给黑水卡具名）；通天河 E 键先判 spot 导致站在陈清跟前读到「陈家庄」（改先比人距）。
- 清单：`scripts/pack-manifest.json` 36 → 42 项；重打 43 文件 / 解压 4,467,566 B / ZIP 1,239,484 B / SHA-256 `74c1772d…`；`check-all` 5 项、负向 6 例通过。
- 复验：解压干净目录八景全 200，包内三景 `ready true / clips 0`；三景嵌入两层 Esc、390×844 无横向溢出；`file://` 双击 48 图钉 + 引导自动出现。
- 文档：README 与 `PAPERCRAFT-IMPLEMENTATION.md` 改八景，包内 README 模板同步；`校验摘要.md` 更新包值与第 92 轮小节。
- 未覆盖：真机触屏、旧 Android WebView、目标条读屏播报；三景只做 Pillow 量化，没有人眼判读。
### 第 91 轮（`file://` 降级弹窗焦点闭环）

- 问题：双击打开后降级弹窗里，从「返回舆图」Tab 两次会落到空白 iframe（反向同）；原因是 `about:blank` 的 iframe 默认仍在 Tab 顺序里，第 90 轮的 Tab 分支只接管了两个具体落点。
- 改法：`showSceneFileGate()` 给 iframe `tabindex="-1"` + `aria-hidden="true"`；`openScene()` 正常路径清掉这两个属性；Tab 分支降级态无条件 `preventDefault`，只在「返回舆图 ⇄ 关闭」间循环。`app.js?v=97`。
- 复验（包内副本 `file://`）：Tab/Shift+Tab 正反各两下都在两按钮间；Esc 关幕回焦原站点；HTTP 正常场景 Tab 仍能进 iframe、`ready true`。
- 包：37 文件 / 4,381,699 B / ZIP 1,209,237 B / SHA-256 `ecec15dc…`；`check-all` 5 项、负向 6 例通过。
- 未覆盖：Firefox/Safari 的焦点顺序、真实读屏、真机与旧 WebView。
### 第 90 轮（Codex 统一验收后的五项返工）

- ① 三景主角虚化：根因是景深 `focus` 对准中景地标（`harness.js:467` 的 `focusBand 0.3`），主角在虚化带里；删 `focus` + `lens.focusBand 0.9 / ramp 0.55 / maxBlur 12`。边缘能量：黑风山 6.4→31.2、白虎岭 6.8→33.7、狮驼岭 6.0→30.2（盘丝洞参照 32.6）。
- ② 搜索残留：`doSearch()` 回目分支补 `declutter()`；包内 `.pinlabel.hit` 2→0→0。
- ③ 焦点：主文档 Esc 先 `closeDialog()` 再关幕；Tab 自行排序（关闭按钮 ⇄ iframe）；`sceneFocusGuard` 250ms 轮询兜 body/documentElement。
- ④ 必需文件：`scripts/pack-manifest.json`（36 项）成为打包与校验的唯一清单，`check-pack` 查仓库/dist/zip 三处；负向用例 6 例全命中。
- ⑤ WebGL 2 文案（README 两处 + 包内模板）、`data.js?v=57`、`app.js?v=96`；重打 37 文件 / 4,380,914 B / ZIP 1,208,952 B / SHA `6cedb05d34fd436d49cbf278957b2d7832e80154a212d5f417ff17bc330e4731`。
- 复验：包内 HTTP 五景 ready（190/129/126/118/200，clips 0）、`file://` 双击 48 钉 81 格、引导自动出现、`check-all` 5 项。
- 未覆盖：中景地标只量化未人眼看、Safari 焦点、真机与旧 WebView。
_（新的在上；第 99 轮为最新）_
### 第 89 轮（最终发布复验）

- 重打交付包：37 文件 / 解压 4,376,188 B / ZIP 1,207,130 B / SHA-256 `881e3391…`；解压到 `.tmp/release-check2/` 复验。
- 发现并修掉交付级缺陷：`pack-delivery.py` 白名单缺 `scenes/shared/quest.js`，四景在包内 404 → 模块求值失败 → 白屏且 `#fallback` 不弹。
- 复验：`file://` 双击主站正常（48 钉 / 81 格 / 首次引导）；HTTP 五景全部 ready、任务条正常；主站嵌入 `#scene=pansi` 正常；`check-all` 5 项。
- 未覆盖：`check-pack` 抓不到「仓库有、包里没有」；真机与旧 WebView 未验。
### 第 88 轮（P3-05 狮驼岭三位大王）

- `scenes/shituo/scene.js`：`flagAt()` 返回旗面卡入 `flagHinges`（挂 `userData.kingIndex`）；`KINGS` 三条（青狮 / 白象 / 大鹏，各 3 句、badge「据第74–77回改写，非原文」）、`kingQuest 3/3`、`openKing(i)` 首次才计数、`pickKing` 射线 + **40px 锚点兜底**、`E` 键「青狮 < 3.4 → 旗 < 3.6 → 青狮 < 6.5」。
- 修真缺陷：青狮 `(1.4,-14.8)` 距红旗 `(0.4,-14.4)` 仅 1.9，首版旗优先把原有青狮对话吞了；改「先判贴身的人」后恢复。
- `scenes/shituo/index.html` 抬 `paper-ui.css?v=8`、`scene.js?v=7`，提示条改「点三面妖旗认三位大王」。
- 实测：`cards 200`；青旗 1/3、白旗 2/3、红旗 E 3/3 `done` + 第 4 行收束；重复点不重复计；青狮 E 未回归；嵌入 `#scene=shituo` 两层 Esc 与回焦正常；390 quest `273×32`、`scrollWidth 390`。
### 第 87 轮（P3-04 盘丝洞两处发现点）

- `scenes/pansi/scene.js`：辐丝/弧丝入 `webHinges`、泉具名 `poolHinge`；`SPOTS` 两条（网 / 泉，各 3 句、badge「据第72回改写，非原文」）、`spotQuest 2/2`、`openSpot(key)` 首次才计数、`pickSpot` 射线 + **屏幕 36px 兜底**（丝太细打不中）、`E` 键「泉 < 4.2 → 网 < 5.5 → 蜘蛛精」。
- `scenes/pansi/index.html` 抬 `paper-ui.css?v=8`、`scene.js?v=7`，提示条补「点蛛网或泉水看故事」。
- 实测：`cards 118`；点网 1/2、点泉 2/2 `done` + 第 4 行收束；重复点仍 2/2；蜘蛛精 E 未回归；嵌入 `#scene=pansi` 两层 Esc 与回焦正常；390 quest `297×32`、`scrollWidth 390`。
### 第 86 轮（P3-03 白虎岭三坟）

- `scenes/baihu/scene.js`：`grave()` 返回具名 `mound` 并入 `graveHinges`（`userData.graveIndex`）；新增 `GRAVE_CLUES` 三条（各 2 句、badge「据第27回改写，非原文」）、`graveQuest = createQuest('看完岭下三座坟冢', 3, '完成 · 白骨精三变都看清了（3 / 3）')`、`graveSeen`。
- `openGrave(i)` 首次才计数（重复不重复计），集齐补收束句；`pickGrave` 射线打土丘 + `pointerdown` 捕获；`E` 键先开 3.6 内最近的坟，否则回原「白骨夫人」。
- `scenes/baihu/index.html` 抬 `paper-ui.css?v=8`、`scene.js?v=6`，提示条补「点坟冢看白骨精三变」。
- 实测：`cards 126`，左→右→中乱序 1/3→2/3→3/3、`hop 3/3` 有收束句、重复点仍 3/3、白骨夫人对话未回归；嵌入 `#scene=baihu` 两层 Esc 与回焦正常；390 quest `261×32`、640×360 与 `.hint` 不重叠。
### 第 85 轮（P3-02 黑风山袈裟）

- 新增 `scenes/shared/quest.js`（v1）：五景共用的「本场目标」条，`createQuest(goal, total?, doneText?)` → `{el,count,done,read(),reset()}`；单步「本场目标：…」，多步「… · 已读 N / N」，满了转 `doneText` 并加 `.done`。
- `scenes/heifeng/scene.js`：袈裟卡改具名 `cashaHinge`（`name='casha'`）；新增 `CASHA` 四句（徽标「据第16–17回改写，非原文」）；`openCasha()` + `pickCasha()` 射线 + `pointerdown` 捕获命中；`E` 键分流（熊罴怪 < 3.2 先说话，否则洞口 `|x|<3.2 && z<-11 && 距洞口<9` 看袈裟）；调试钩子加 `openCasha/questCount/questDone`。
- `scenes/shared/paper-ui.css` 复用第 84 轮的 `.pd-quest`，未新增样式；`scenes/heifeng/index.html` 抬 `paper-ui.css?v=8`、`scene.js?v=10`，提示条补「走近洞口按 E 看袈裟」。
- 实测：独立页 `cards 129`、E 发现 → 1 / 1 完成、重复不计数、刷新归零；点投影 `(729,163)` 同开；熊罴怪对话未回归；嵌入 `#scene=heifeng` 两层 Esc 与回焦正常；390 quest `189×32`、640×360 与 `.hint` 不重叠。
### 第 84 轮（P3-01 火焰山探索试点）

- `scenes/huoyan/scene.js`：芭蕉扇 12 点扇面 + 七根扇骨线，落位洞口左侧；点扇（射线打扇面）/ `E` 键（无人且距 < 3.6）/ 名牌 `芭蕉扇` 三档。
- `FAN_STEPS` 三段（badge 依次「据第 59 回」「第 59–60 回」「第 60–61 回」改写，非原文）；`.pd-quest` 目标条 `已读 N / 3` → `完成 · 三调芭蕉扇已读完（3 / 3）`；重复触发不计数，刷新回 0。
- `scenes/shared/paper-ui.css` 加 `.pd-quest`（`pointer-events:none`）；`scenes/huoyan/index.html` 抬 `paper-ui.css?v=8`、`scene.js?v=73`。
- 主站嵌入修两个真 bug：关场景后焦点被 `about:blank` 的 load 抢走（v88 `if (!S.scene) return;`）；两层 Esc 失效（v89 主文档先问子页 `dialogOpen()`、v90 子文档监听改捕获、v91 `sceneEscAt` 500 ms 窗口）。`index.html` 抬 `app.js?v=91`。
- 实测：三层读 1/3→3/3、重复不计数、走动 `(0,3)→(2.2,4.6)`、NPC 对话开/关、窄屏 390 嵌入 quest `261×32`、640×360 quest 与 `.hint` 不重叠。
- 记录：`docs/ITERATIONS/084-p3-01-huoyan-explore.md`。

### 第 83 轮（2026-11-30）：P2-06 运行包与发布复验

- `scripts/pack-delivery.py`：包内 README 由三景改五景（`huoyan/heifeng/baihu/pansi/shituo` + `scenes/shared/`），启动指引同步。
- 重打：36 文件 / 4,351,352 B 解压 / 1,198,455 B ZIP / SHA-256 `fdd5cb6a…`；解压到 `.tmp/release-check/` 逐文件 0 处不一致。
- 干净目录复验：`file://` 双击主站 48 图钉 + 内联地理可用；HTTP 五景全部 `ready true / clips [] / wukong-torso 在场景树`；主站 `#scene=huoyan`、`#scene=shituo` 弹窗与标题一致。
- `西游记时序图-小米 vibeCoding 大赛/校验摘要.md`：体积、SHA-256、五项自检、五景依赖链同步，并追加复验小节。
- 验收：`check-all` 5 项通过，干净包 `check-pack` 通过。未验证：小米真机安装、iOS `file://`、旧 Android WebView 的 WebGL2。
### 第 82 轮（2026-11-30）：P2-05 根文档与实际状态一致

- `README.md`：`check-all` 由「三条」改「五条」并新增「交付包」条目；文件结构补 `check-china.mjs`/`check-pack.mjs`/`pack-delivery.py` 与 `scenes/`、`docs/`、`pic/`。
- `docs/PAPERCRAFT-IMPLEMENTATION.md`：标题改「v2 · 已执行」，状态行改成五景清单 + 共用运行时位置 + 轮次区间；「不做其它四个场景」加删除线与实际结果说明。
- `docs/PLAN.md`：「须 OK：4 项」→「5 项」并列出五项，新增路线图指引。
- `docs/STATE.md`：「迭代记录」36 个小节按轮次倒序排列。
- 验收：`check-all` 5 项通过；grep 无「三条校验 / 4 项 / 尚未执行」残留。
- 提交：`P2-05 根文档与实际状态一致…`。

### 第 81 轮（2026-11-30）：P2-04 ZIP 内容完整性

- `scripts/check-pack.mjs` 由「只比大小」升级为：dist 与仓库逐文件 SHA-256、zip 逐条目解压后比长度/CRC-32/SHA-256、归档损坏不抛栈、支持 `PACK_ROOT`。
- 新增 `scripts/check-pack-negative.py`：等长内容变更、等长 ZIP 条目替换、归档损坏、CRC 篡改、CRC 单独不符五个负向用例，各在 `.tmp/pack-negative/<case>/` 隔离副本上跑，另有干净包对照。
- 实测：干净包 `dist 36 文件 / zip 36 条目 / SHA-256 与 CRC-32 均对上`；负向 5/5 命中；`check-all` 5 项通过（第 5 项即本项）。
- 未并入 `check-all`（需 Python，单独在发布流程跑）。
- 提交：`P2-04 ZIP 内容完整性…`。

### 第 80 轮（2026-11-30）：P2-03b 场景弹窗焦点

- 打开：正常路径先焦点 `#scene-close`，iframe load 后交给场景；`file://` 降级焦点落 `.sg-back-btn`，且闸门可见时 load 不再抢焦点。
- 陷阱：`trapSceneFocus` 挂 `focusin` 捕获，焦点跑出弹层/iframe 即拉回关闭按钮。
- 回焦：`sceneReturn` 为空/body/已脱离文档时，按 `.d-scene-btn[data-scene]` 找同一枚按钮，再退 `.pin.active`（深链路径）。
- 实测：详情打开→IFFRAME 焦点、聚焦 `#q` 被拉回、Esc 回焦到场景按钮；深链关闭回 `.pin.active`；连开两次 src 正常；两层 Esc 用 `dialogOpen` 桩验证；file 降级焦点在闸门按钮；390 弹层宽 390 焦点在 IFRAME。
- 未验证：五景内部 Tab 正反向整圈、真实两层 Esc 端到端、AX 树与读屏。
- 提交：`P2-03b 场景弹窗焦点…`。

### 第 79 轮（2026-11-30）：P2-03a 地图与时间轴无障碍

- 地图 `<svg id="map">` 由 `role="img"` 改 `role="group"`（48 个站点按钮不再被当装饰），`.timeline` 加 `role="group"`。
- `#tl-handle` 改 `<button role="slider" tabindex="0">`，补 `aria-valuemin/max/now/valuetext`；`syncTimeline()` 随站同步「第 N 站 · 站名」。
- 把手键盘：方向键 ±1 站、PageUp/Down ±10、Home/End 首末站，`stopPropagation` 避免与全局 ← → 重复。
- 实测：End → 第 48 站灵山、Home → 第 1 站花果山、PageUp → 第 12 站鹰愁涧；图钉 48 枚 roving（1 枚 tabindex=0）、`aria-current="true"`；聚焦图钉按方向键可沿线移动并跟焦点。
- 未验证：AX 树（本机 CDP 句柄不跨调用）、读屏播报。
- 提交：`P2-03a 地图与时间轴无障碍…`。

### 第 78 轮（2026-11-30）：P2-02 首次使用三步引导

- 第 77 轮已交 P2-01（标签三档）；本轮做三步引导：时间轴 / 站点与难号 / 五个纸模场景及前置条件。
- 卡片 `#tour` 定在底部，`min(400px, 100vw-24px)`；「关于」里 `#tour-replay` 重看。
- 关键修复：`init()` 的 `writeHash()` 会把 `#s=5` 写进地址栏，引导原先拿它当深链 → 每次都不弹；改为文件头记 `DEEP_AT_LOAD`。
- 实测：首次直开自动弹、三步走完写 `localStorage["xy-tour-1"]="1"`、二次不弹、`#s=20` 不弹不写、Esc 收起、390×844 卡片 `[12,591,366,130]` 不压时间轴。
- 版本：`app.js?v=82`、`style.css?v=65`。文档 `docs/ITERATIONS/078-p2-02-onboarding.md`。

### 第 77 轮（2026-11-30）：P2-01 地图标签密度三档

- 按缩放分档：全图抽样每四站、中度每两站、近距全部参与；当前站、搜索命中、重点站与人物行迹优先。
- 1256×774：全图 16 条、中度 22 条、近距 16/9 条；390 可见 26 重叠 0；640×360 可见 10 重叠 0（与 D-07 的 12 差 2，原因见 077）。
- 版本：`app.js?v=78`、`style.css?v=64`。

### 第 75 轮（2026-11-30）：批次 2 返工（四景纸偶挂载／黑风洞供台层次／近距名牌）

- 根因：`scenes/{heifeng,baihu,pansi,shituo}/scene.js` 都调了 `H.setHero(...)`，却都少了火焰山 `scenes/huoyan/scene.js:224` 那行 `H.scene.add(wk.handle.pivot);` —— 纸偶 Group 没进场景图，屏幕上只剩投影出来的名牌。已在四景各补该行（`heifeng v=8`、`baihu v=5`、`pansi v=5`、`shituo v=5`）。
- 证据（隐藏纸偶同机位 A/B，胸口 100×100 取样）：暗像素 黑风山 18.3%→0、白虎岭 18.6%→0（4276/10000 px 变化）、盘丝洞 32.3%→6.8（4926/10000）、狮驼岭 16.9%→0（4237/10000）；`wukong-torso` 父链可到 `__papercraft.scene`。
- 黑风洞：供台 `z` 由 `CAVE_Z - 3.4` 提到 `CAVE_Z - 0.74`、袈裟 `- 3.2 → - 0.66`（洞底实心卡在 `- 0.9`），尺寸各收一档并加金色裁切边；洞口多边形内平均亮度 56.4 → 69.6（+23%）。
- 名牌：正对熊罴怪机位横向间隔 5px → 14px（近距 `dx 60` + 抬高 `16px`）。
- 截图：`.tmp/p135-{heifeng,baihu,pansi,shituo}-{entry,near}.png`（桌面）、`-390.png`（窄屏入场）。
- 未验证：供台「从洞口读出来」的观感、窄屏靠近帧、四景 390 的 measure 差值（重采样不可比）。

### 第 74 轮（2026-11-30）：P1-03e 狮驼岭视觉 + 批次 2 收口

- `focus: [0, 2.2, -14]`；新增 `crest()` 给三层山脊各压一条窄纸（骨白 1.1 / 石青 0.9 / 赭 0.8 单位）；骷髅加 `P.outline(C.ink, α0.34)` 剪影边；名牌 `dLion > 8` 隐去。
- **坑**：窄条带 `withPrint` 时 `buildMs 850 → 48286 ms`（三条 96×22 单位的大卡按面积铺印花）；改纯 `P.fill()` 后 995 ms。
- 验收：入场 `dofSpread 5.97 → 4.44`、`flatPct 75.1 → 71.1`、`printDetail 0.017 → 0.020`，WARN 5 持平；窄屏 `11.10 → 8.02`；`cards 184 / clips [] / buildMs 877`。
- 批次 2 五景（黑风山 `f14e226`、白虎岭 `c2d2b83`、盘丝洞 `ae53912`、狮驼岭本轮）全部完成，对照表见 `docs/ITERATIONS/074-p1-03e-shituo.md`。

### 第 73 轮（2026-11-30）：P1-03d 盘丝洞视觉

- 蛛丝 `spoke(a, 6.4, 0.035 → 0.058)`、弧丝 0.05 → 0.075：68 单位远处由 0.8 屏幕像素变 1.3，网才「看得见」。
- 名牌 `dSpider > 8` 挂 `.far`；走近 4.6 单位内主角名牌右移 64px。
- 焦点 `focus: [0, 2.6, -10]` 试过：1256 入场 `dofSpread 5.50 → 5.59`、窄屏 `6.58 → 9.61`（更糊），**已删**。
- 验收：入场 4 WARN 持平（`printDetail 0.011 / localContrast 0.039 / flatPct 80.8`）；`cards 100 / clips [] / buildMs 2276`；`walkPath 1/1`、`E` 开对话、`Escape` 收。

### 第 72 轮（2026-11-30）：P1-03c 白虎岭视觉

- `scenes/baihu/scene.js` 加 `focus: [0, 1.8, -11]`，主角 52 / 坟冢 62 / 白骨夫人 65 同进清晰带；坟冢位置未动。
- 土丘 `innerShade` α 0.36 → 0.44，加骨色裁切边 `P.outline(C.bone, {widthPx:2.0, alpha:0.42})`。
- 名牌 `dBone > 8` 隐去；走近 4.6 单位内主角名牌右移 64px（原先 52px 会与 64px 宽的「白骨夫人」右缘叠 4px）。
- 验收 1256：入场 `dofSpread 6.84 → 4.88`、`flatPct 70.4 → 65.9`、`printDetail 0.022 → 0.025`、`localContrast 0.044 → 0.046`，WARN 6 → 4；窄屏 `dofSpread 11.00 → 6.02`。`buildMs 2055 → 2002`，`cards 108 / clips []`。
- 回归：`walkPath 1/1`、`E` 开对话、`Escape` 收、390 入场 `cards 100`。

### 第 71 轮（2026-11-30）：P1-03b 黑风山视觉

- `scenes/heifeng/scene.js` 加 `focus: [0, 2.4, -12]`，让主角（约 54）与黑风洞（约 71）同时落进 ±30% 的可读清晰带（45–84）；不加 `focus` 时洞口在带外，是这轮「洞口发糊」的真正原因。
- 熊罴怪名牌 `dBear > 8` 挂 `.far`（隐去），走近 2.8 单位时出现；两张名牌在 4.6 单位内错开 52px，不再叠成一团。
- 验收 1256：入场 `focusHeight 0.508 → 0.599`、`printDetail 0.024 → 0.027`、`localContrast 0.050 → 0.052`，WARN 4 → 3；接近帧持平；窄屏 7 WARN 前后一致（重采样分辨率问题）。
- 回归：`cards 111 / clips []`、`walkPath 1/1`、`E` 开对话、`Escape` 收对话、390 入场 `cards 100`。
- `scenes/heifeng/index.html` 抬 `scene.js?v=6`。

### 第 70 轮（2026-11-29）：批次 1 返工（P1-01 / P1-02 / P1-03a）

- P1-01：第 81 难补 `note`（归途原文式摘要），`showNanInfo()` 摘要优先取 `note`，并把 `.nan-cell` 的 `cur` 类收敛到当前格。实测点 81 → `#s=47`、格子 81 唯一 `cur`、摘要为归途文本；点 36/80 各自高亮且摘要不变。
- P1-02：`boot.js` 回链改为按脚本自身位置算的 `../../index.html`；嵌入时按钮改为「关闭场景」并发 `xy-scene-close`，主站 `initSceneGateChannel()` 校验 origin/type/source 后 `closeScene()`；能力检测改 `hasWebGL2()`（three r187 只支持 WebGL 2）。实测 `file://` 子页回链不再落 `scenes/index.html`；主站嵌入下 postMessage 后 300 ms 弹窗收掉。WebGL2 分支仅代码证据。
- P1-03a：名牌按距离加 `far`（>8 单位隐去）；洞府从 `(22,-18.6)` 移到 `(9.6,-2.1)`、`scale 1.35`、立面加 `solid`，窄屏自动改 `x 4.8`；`view.dist 66 → 50`。洞府到相机 35 单位（主角 29，比值 1.21 → 进焦点带）。`measure.py` 1256：`focusHeight 0.541 → 0.673`、`dofSpread 5.27 → 5.47`、`flatPct 58.4 → 56.4`，WARN 仍 3（printDetail / localContrast / barePct）。
- 交付包按当前代码重打，`check-all` 5 项通过。
- 推送：`89d46cf`、`8072159` 两个返工提交**待推**（2026-11-29 22:20 试推：`Recv failure: Connection was reset`）。

### 第 69 轮（2026-11-29）：P1-03a 火焰山视觉试点

- 三位 NPC 卡面加浅纸裁切边（`people.js` 的 `litCard`，`P.outline(C.face,{widthPx:2.2,alpha:.5})`），与主角同一套裁切语言；`people.js?v=5`、`scene.js?v=67`。
- 定下其余四景沿用的机位（桌面入场 / 桌面接近 NPC / 窄屏 390×844）与五条判据（主角 ≥70 px 且 ≥9%、NPC 边界亮边比 ≥60%、名牌不覆盖他人锚点、measure 四项不劣化、ready/clips/cards/buildMs）。
- 读数：罗刹女卡面边界亮边比 **73.7%**（1808 边界像素中 1333 亮）；主角 79 px / 9.3%；`crossHits []`；入场 3 WARN、近 NPC 4 WARN 与改前同（NPC 只占画面 1%，全幅指标推不动）。
- 回归：`ready true / cards 187 / clips []`、`walkPath (0,0)→(0,-8.67)`、走近自动弹对话、Esc 收起。

### 第 68 轮（2026-11-29）：P1-02 五景启动与失败降级

- 新增 `scenes/shared/boot.js`（普通脚本，不依赖 three/papercraft）：双击打开、无 WebGL、模块请求失败、12 秒未就绪四类文案，均带命令、访问地址与返回舆图；就绪后不出现。
- 五个子页接入 `boot.js?v=2` + module 标签 `onerror`；`paper-ui.css?v=5` 提供闸门样式。
- 主站 `openScene()` 在 `file://` 下改走 `showSceneFileGate()`：不白跑模块请求，弹窗里直接给命令与「返回舆图」。
- README 补「五座纸模场景要 HTTP + WebGL」，与「双击即开主站」并列。
- 验收：五景 HTTP `ready true`（cards 187/111/108/100/180、clips 0）；`file://` 主站与直开子页均出闸门；夹具验证 `module` 与 `webgl` 两类；切场景标题/aria 正确；进入场景前 `scenes/`、`three.*`、`papercraft` 请求均为 0。
- 版本 `app.js?v=70` / `style.css?v=61` / `paper-ui.css?v=5` / `boot.js?v=2`；路线图 P1-02 完成。

### 第 67 轮（2026-11-29）：P1-01 第 81 难归途导航

- 第 81 难在第 99 回的回程上，原先点难簿按 `station` 跳到通天河去程站（第 47–49 回）。改为 `anchor: "lingshan"`：导航落灵山、`station` 仍是通天河（发生地）。
- 难簿小字与详情卡各加一段归途说明；灵山的图钉 `aria-label` 补「也是取经归途事件的地图锚点」。
- 验收：81 → `#s=47` / 时间轴 100%；36–38 → `#s=24`；80 → `#s=47`；`#s=5`/`24`/`47` 深链正常；`check-stations.mjs` OK。
- 版本 `data.js?v=56` / `app.js?v=69` / `style.css?v=60`；路线图 P1-01 完成（批次 1 第 1 轮）。

### 第 66 轮（2026-11-29）：五场景排查（标题 / Esc / 回退文案）

- 弹窗标题写死火焰山：新增 `SCENE_TITLE`（五站副题）与 `SCENE_API`（五站钩子名），`openScene()` 填 `.scene-title`、`.scene-sheet[aria-label]`、iframe `title`。
- Esc 只读 `__huoyan`：改成按 `SCENE_API[S.scene]` 取，非火焰山场景里「先收对话再收场景」恢复。
- `scenes/{baihu,pansi,shituo}/index.html` 的 `#fallback` 是空 div 且无样式：补齐 `.fallback` 样式与文案。
- 验收：`#scene=baihu` 标题「白虎岭 · 三打白骨精（27 回）」、aria/title 一致、`__baihuling` 生产 2 键、`ready true`；`check-all` 5 项通过。
- 版本 `app.js?v=67`；交付包 35 文件 / 4,318,744 B / zip 1,187,033 B / sha256 `241d5274…c5acd61`；README 补五座纸模站与四个深链 id。

### 第 65 轮（2026-11-29）：四个场景套用主角可见性三件

- 黑风山 / 白虎岭 / 盘丝洞 / 狮驼岭的 `import` 由 `../huoyan/wukong.js?v=3` 抬到 `v=13`（带第 64 轮裁切亮边），
  `setHero` 后加 `pivot.scale.setScalar(1.12)`，名牌层补 `.pd-tag.hero`「孙悟空」并在各自 `clock()` 里每帧投影。
- 验收 1256×774：黑风山 `111 / [] / 822ms / 72px`、白虎岭 `108 / [] / 2558ms / 78px`、盘丝洞 `100 / [] / 1915ms / 77px`、狮驼岭 `181 / [] / 614ms / 76px`；
  四张名牌 computed `opacity .95`；`measure.py` 与套用前同一组 WARN（4 / 6 / 4 / 6，远山与水面为大块平色卡）。
- 版本：四个场景 `index.html` 的 `scene.js?v=1 → 2`。交付包重打 35 文件 / 4,316,472 B / zip 1,186,133 B / sha256 `854c821f…9abca2dd`。

### 第 64 轮（2026-11-29）：火焰山主角可见性（用户报「没看到主角」）

- 诊断：主角 30 个节点全在、`heroPos (0,0,3)`、卡片 198 片；把 `wukong` 组隐藏再截图，差 6109 px、聚集区 x 541–725 / y 511–655
  → 人画在画面正中偏下（184×144 px），是**认不出**不是没渲染。原因三条：赭红纸偶与戈壁/火墙同族（框内暗部 32%，地面 16–18%）、
  77 片前景碎岩更浅更大、主角名牌被 `.off` 常置 opacity .18。遮挡排查 `hits 0`。
- 改动四件：镜头 `dist 66 → 56`、`pitch 46 → 44`、`target [0,1.5,-6] → [0,1.2,-4.5]`；主角 `scale 1.12`；名牌常亮（纸色底 + 朱砂细框）；
  每张卡加 `P.outline(C.paperL, { widthPx: 2.4, misregPx: [0.7,-0.9], alpha: 0.52 })` 裁切亮边。
- 验收 1256×774：`ready true / cards 187 / clips [] / buildMs 696`；主角屏幕高 **61 → 81 px（画面高 10.5%）**；名牌 opacity 0.95 在 (629,480)；
  躯干卡面 135×216 中浅纸色描边 685 px（2.3%）；`measure.py` **4 WARN → 3 WARN**（`printDetail 0.052 / localContrast 0.063 / barePct 67.7`）。
- 决策：D-02（不动站点坐标，今图已有真实参照）、D-03（不做周边政权注记）、D-05（包已重打）三条结案；新开 D-08（主角 81 px 是否够，默认保持）。
- 交付包随本轮再重打：35 文件 / 4,313,511 B / zip 1,185,290 B / sha256 `1de89272…b8f1fd96`。版本 `scene.js?v=66`、`wukong.js?v=13`、`paper-ui.css?v=4`。

### 第 63 轮（2026-11-29）：狮驼岭纸模场景（Q16 / P6-4）

- 新建 `scenes/shituo/index.html` + `scene.js`：三层远山、三处骨堆（骷髅卡四层递减）、三面妖旗（青狮/白象/大鹏）、石 6 组 28 片、枯树 4 棵、枯草 16 丛、近景深色岩 6 片、青毛狮子怪 6 卡。
- 实测 `ready true / cards 180 / clips [] / buildMs 723`；`?test` 下 `openLion()` 与 `closeDialog()` 可开可关；主站 `#s=37`（狮驼国 第 61–64 难）→ iframe `scenes/shituo/index.html?embed=1`，子页 `cards 181 / clips []`。
- `measure.py`：`lumaP5 0.377 / flatPct 75.5 / printDetail 0.016 / localContrast 0.043 / barePct 88.4`，6 WARN（远山为大片平色卡）。
- 交付包重打 35 文件 / 4,312,819 B / zip 1,184,995 B / sha256 `6eaa517f…ca20043`。

### 第 62 轮（2026-11-29）：盘丝洞纸模场景（Q15 / P6-3）

- 新建 `scenes/pansi/index.html` + `scene.js`：两层远山、洞口三层收口 + 墨环、蛛网（17 丝 + 6 弧）、濯垢泉（石青水面 + 涟漪）、四组石 19 片、三棵树 9 卡、十四丛草 28 片、蜘蛛精 6 卡。
- 实测 `ready true / cards 100 / clips [] / buildMs 2207`；`?test` 下 `openSpider()` 与 `closeDialog()` 可开可关；主站 `#s=35`（盘丝洞 第 59 难）→ iframe `scenes/pansi/index.html?embed=1`，子页 `cards 100 / clips []`。
- `measure.py --compact`：`lumaP50 0.602 / flatPct 81.6 / printDetail 0.021 / localContrast 0.039 / barePct 83.5`，4 WARN。
- 交付包重打 33 文件 / 4,295,467 B / zip 1,178,071 B / sha256 `7a39c289…f096cfb8`。

### 第 61 轮（2026-11-29）：白虎岭纸模场景（Q14 / P6-2）

- 新建 `scenes/baihu/index.html` + `scene.js`：两层远脊、三座尖峰、三座坟冢（土丘 + 碑 + 幡）、枯树 4×3、乱石 21、骨片 32、枯草 20、白骨夫人 6 卡；地面 300 干裂 + 230 骨屑。
- 实测 `ready true / cards 108 / clips [] / buildMs 2176`；`?test` 下 `openBone()` 与 `closeDialog()` 可开可关；主站 `#s=17` → iframe `scenes/baihu/index.html?embed=1`、子页 `cards 108 / clips []`。
- `measure.py --compact`：`lumaP50 0.74 / flatPct 67.5 / printDetail 0.023 / localContrast 0.044 / barePct 80.2`，4 WARN。
- 交付包重打 31 文件 / 4,278,354 B / zip 1,171,132 B / sha256 `6cf5d151…3c3d657b`。

### 第 60 轮（2026-11-29）：P6-1 黑风山纸模场景（Q13）

- 新场景 `scenes/heifeng/`（目录名必须等于站 id，`openScene()` 按 id 拼路径）：林地印花（苔/落叶/碎石）、两层山影、黑风洞三层收口 + 挖出来的墨环、洞里供台与袈裟、熊罴怪六卡（点人 / E 说话，四句据 16–17 回改写）。
- 主站：`app.js` 的 `SCENE_STATIONS` 加 `heifeng`，新增 `SCENE_LABEL`（火焰山 / 黑风山），详情卡按钮文案随站走；`index.html` 抬 `app.js?v=63`。
- 实测：`ready true / cards 111 / clips [] / buildMs 640`、`walkPath 3/3`、`?test` 对话开合正常（徽标「据第16–17回改写，非原文」）；主站 `#s=12&scene=heifeng` → iframe `ready true / cards 111`。
- `measure.py` 4 WARN（`printDetail 0.028 / localContrast 0.053 / barePct 87.3`）。
- 决策收口：D-01 悟空保持现状、D-04 顺序照默认、D-07 放宽为 ≥12（Q9 标 ✅）。
- 推送：`090c312` 已提交；`git push` 报 `Recv failure: Connection was reset` → **待推**（下轮末尾再试一次）。

### 第 59 轮（2026-11-27）：小米交付包按当前代码重打（Q12）

- 旧包 24 文件、`921,394 B`，缺 `scenes/huoyan/print.js`（第 50 轮）与 `assets/vendor/geo-inline.js`（第 57 轮）——包里其实是第 52 轮左右的代码。
- 新增 `scripts/pack-delivery.py`（白名单 26 项 + 固定时间戳 + 断言 + 逐文件清单）与包内 `README.md`（1,658 B，写清双击与服务两种打开方式）；新增 `scripts/check-pack.mjs` 并并入 `check-all`（现 **5 项**）：dist↔仓库同大小、zip↔dist 一一对应、根有 `index.html`/`README.md`、无越界与禁用扩展名；交付目录不存在时 `SKIP`。
- 新包：**27 文件 / 4,241,430 B 解压 / 1,155,864 B zip / sha256 `ce5488eb…aea0`**（连跑两次一致）；`zipfile.testzip()` → `zip ok`。
- 运行期：`http://127.0.0.1:8124/dist/index.html` `pins 48`、三图层各 1、`geo true`、`jsonReqs 0`；`#scene=huoyan` 子页 `ready true / cards 203 / clips 0 / buildMs 590`。`file://` 双击主站同样 `pins 48`、`jsonReqs 0`；但 `file://…/scenes/huoyan/index.html` 下 `__papercraft` 不存在（模块被 CORS 拦，`#fallback` 都来不及显示）→ 场景仍须本地服务，已写进包内 README 与校验摘要。
- `校验摘要.md` 数值与「本地启动方式」「已知限制 1」同步改写；负向测试：`dist/assets/js/app.js` 截短 1 字节 → `check-pack` 退出码 1 并指名该文件，复原后 OK。
- 遗留：`file://` 进场景白屏未给「请用服务打开」的引导文案；白名单手写、加文件要同步；未做「从 zip 解压后再启服务」的复核。见 `docs/ITERATIONS/059-micromi-pack.md`。

### 第 58 轮（2026-11-27）：`capture.py --from-dir`（Q11）

- `scripts/papercraft/capture.py` 加 `--from-dir` / `--sheet` / `--cols` / `--cell-height` 与 `sheet_from_dir()`；
  先处理 `--from-dir` 再 import playwright，无 Playwright 也能用；无 Pillow 回退 HTML 拼版。
- 实测：两张 1233×760 截图 → `q11-sheet.png`（**2502×802**），两格均非纯色、底色为纸色；系统 python 出 `fallback.html`。

### 第 57 轮（2026-11-27）：`file://` 双击即开（Q10）

- 新增 `scripts/build-geo-inline.mjs` → `assets/vendor/geo-inline.js`（638041 B，`window.__XIYOU_GEO = {land, china}`）；
  `index.html` 在 `topojson-client` 之后引入，`loadGeodata()` 优先用内联、缺失时回退 `fetch`。
- 实测 `file://` 与 `http://` 都是：图钉 48、`.land/.province/.nine-dash` 各 1 条、`.border` 0、json 请求 0；
  `#base=modern` 下省界 `display:inline`。README 改回「双击即开」。

### 第 56 轮（2026-11-27）：手机横屏地图带（Q9）

- `buildProjection()` 加短屏档（`top 74 / bottom 100`），矮屏详情卡改 292×108 竖卡，`.pin-label` 字号变量化（矮屏 9.6px），
  `declutter()` 盒模型改读实测字号，新增 `CAND_EXTRA` 十二位与 `pinR` 分档（矮屏 4.6U）。
- 640×360：地图带 215px、浮层重叠 0、可见标签 **9 → 12**；1440 可见 44、390 可见 13，均无出屏。
- 「可见标签 ≥20」实测不可达（图钉障碍设为 0 时上限 26，真实规则下 12），已登记 `D-07` 待用户拍板。

### 第 55 轮（2026-11-27）：中文排版（Q8）

- 纸片 UI 两处字族把平台楷/宋提到 `"Noto Serif SC"` 之前（新增 `--pd-serif` / `--pd-kai`），对话正文改用楷体、名牌仍用宋体；主站 `--serif` 同步调整，3 处硬写字族改 `var(--serif)`。
- 修 `.paper-dialog` 缺 `box-sizing: border-box`：390 视口原先 408 px、左移 −9 px 出屏，现在 370 px、左右各 10。
- 名牌加 `max-width: min(46vw, 220px)` + `text-overflow: ellipsis`；窄屏 `.pd-head` 允许换行、`.pd-sample` 不再 `nowrap`。
- 实测：1256 `[318,620,938]`、390 `[10,370,380]`、1440 `[410,620,1030]`，正文与头部 `scrollWidth ≤ clientWidth`；主站 48 枚 `.pin`；纸模三次 `ready true`。
- 版本：`paper-ui.css?v=3`、`scene.js?v=64`、`style.css?v=56`。文档 `docs/ITERATIONS/055-chinese-typography.md`。

### 第 54 轮（2026-11-27）：逐回在场名单做到回内粒度（Q7）

- `assets/js/data.js`：`away` 支持 `chapter`（单回）与 `chapters: [a,b]`（连回）；新增「第 56–57 回悟空被逐（真身去落伽山）」「第 43 回八戒与唐僧同被鼍龙摄走」两条；`away` 14 条。
- `assets/js/app.js`：`awayChapters()`、`awayAt()` 改「任一回落在站内」；新增 `charStatus(n,cid)` 返回 `null / {kind:"away"} / {kind:"part", back}`；`partyOf()` 带 `away/part/back`；纸人三档 `fig / fig-away / fig-part`（`.62` 透明度 + 点线）；分期行连回写「第 56 – 57 回」、部分离队补「（第 58 回归队）」。回归回号取「最后一个离队回之后的第一个在队回」（首版取站内第一个在队回，把沙僧误标成第 56 回归队，已修）。
- 实测：`#s=28` 真假美猴王 → 两条分期行（沙僧第 57 回、悟空第 56–57 回，都标「第 58 回归队」）、同行只剩唐僧/白龙马/八戒、纸人 `fig-part`；`#s=22` 黑水河 → 唐僧与八戒两条 `fig-away`（整站）；`#s=40` 灭法国 → 无分期行、五人全实。
- 第 76 回「八戒/沙僧是否同被擒」：回目只能读出「木母（八戒）在这一回有戏」，**依据不足，标存疑不写入**。
- 版本：`data.js?v=55`、`app.js?v=56`、`style.css?v=54`。`check-all` 4 项通过。

### 第 53 轮（2026-11-27）：场景小坑收口（Q6）

- `scenes/huoyan/scene.js`：`const EMBED = /[?&]embed=1(&|$)/.test(location.search)` → 命中即把 `#hint` 设 `hidden`；`window.__huoyan` 生产入口只留 `{ dialogOpen(), closeDialog() }`，`people/openPerson/dialog/isFrozen/props` 移进 `if (H.flags.TEST)`。
- `assets/js/app.js`：新增 `isSceneId(id)`（遍历 `SCENE_STATIONS` 的值）；`readHash` 的 `q.scene` 与 `openScene(id)` 首行都过白名单；Esc 改读 `api.dialogOpen()`（不再直接摸 `api.dialog.isOpen()`）。
- 验收：`?embed=1` 下 `hint.hidden true`、钩子 2 个键、`cards 198 / clips 0`；`?test` 下提示条可见、钩子 7 个键、`openPerson` 开后 `dialogOpen() true`、`closeDialog()` 后 `false`；主站 `#scene=nosuch` 不建 iframe（hash 回落 `#s=5`）；`#scene=huoyan` 开在 `scenes/huoyan/index.html?embed=1`、子页 `ready true`，派发 `Escape` 后场景收起、`body.scene-open` 撤掉。
- 版本：`scene.js?v=63`、`app.js?v=54`。`check-all` 4 项通过。

### 第 52 轮（2026-11-27）：芭蕉洞箱折 + 切口描边（Q5）

- 洞口由「暗纸 + 挖洞立面 + 顶边」三层平卡，改成**往洞里退的四层收口**：`arch × 0.66` 实心暗纸（z −19.9）→ `× 0.84` 挖 `× 0.66`（z −19.45）→ `× 0.98` 挖 `× 0.84`（z −19.05）→ 立面 `caveFace` 挖 `arch`（z −18.6）。
- 切口内缘描边同样是「挖」出来的：`arch × 1.09` 挖掉 `arch`，剩下的 0.12 宽深墨环贴在 z −18.63（不是 `stroke` 一条线，宽度按形状单位不外扩）。
- 验收：`cards 199 → 198`（洞里三层被立面挡住）、`clips []`、`buildMs 629 → 608`、`printDetail 0.047 → 0.043`（**原因未判定**：可能是挡地面，也可能是纸纹噪声）、`flatPct 60.7 → 63.8`、`barePct 72.3 → 74.0`、`measure.py` 仍 3 WARN。版本 `scene.js?v=62`。

### 第 51 轮（2026-11-27）：火墙降密 + 焦痕按距取概率（Q4）

- 近层火墙 44 → **26** 片（`flameRows` 第三行）：原间距约 1.2 单位比焰纸自身还窄，糊成实心色带；26 片间距约 2.0，露出焰尖与裁切边。远/中两层 36/40 不动。
- 焦痕重写为拒绝采样：`WALL_Z = -22`，60 个候选点撒在 `x ∈ [-50,50] / z ∈ [-44,-6]`，`d = min(1, |z-WALL_Z|/18)`，`rnd() < d²` 丢弃；`near = 1-d` 决定半径（`2.0+4.2·near+rnd·4.0`）与芯色 alpha，于是贴墙焦黑、远处置零。
- 验收：`cards 217 → 199`（目标 180–230）、`clips []`、`buildMs 629`、`printDetail 0.043 → 0.047`、`localContrast 0.058 → 0.060`、`flatPct 63.9 → 60.7`、`barePct 75.2 → 72.3`；三条 `walkPath` 各 `reached 1/1`；`?test` `cards 95`、`props {77, 16}`。
- 观感（26 片是否过疏）**无法肉眼判读**，回退只需把 `n` 改回 36；版本 `scene.js?v=61`。

### 第 50 轮（2026-11-27）：纸件印纹样（Q2）

- 新建 `scenes/huoyan/print.js?v=5`：`printCard(P, C, style)` / `withPrint(paint, C, style)`，五类母题走 paperkit-2d 的 `P.marks()` —— `cloth`（hatch+dot，悟空躯干/战裙）、`hide`（leaf+tick，头面鬓毛）、`metal`（rivet+stripe，金箍/腰带/棒）、`wall`（dab+wave，洞壁/芭蕉叶/纸灯）、`flame`（wave+dab，火墙三层）。
- 接入：`wukong.js` 的 `card()`（按部件名选样式）、`people.js` 三人卡、`scene.js` 火墙与芭蕉洞四处。
- 关键教训：卡面是 234 打印像素/单位、屏幕只有约 41 像素/单位，`size: 0.05U` 与 `width: 2`（打印像素）到屏幕不足 1 px，全被抹平（三轮试验全无效）。改用 `units: true` 给形状单位（0.09–0.11，≈4 屏幕像素）、线宽 6，才读得出。
- 验收：卡面边缘密度 `0.0734 → 0.1870`（`wukong-torso` 正面 115×183）；`?test` 主角裁框 0.1746 → 0.1760（屏幕只涨 0.0014）；全幅 `printDetail 0.043 / localContrast 0.058` 不变（主角占全幅 <2%）；`clips []`、`cards 217`、`buildMs 586`。
- 结论：全幅 `printDetail` 推不动人物小卡，Q2 按「卡面密度 + 局部裁框」判，理由写进 `docs/ITERATIONS/050-print-motifs.md`。
- 版本：`print.js?v=5`、`scene.js?v=60`；`?print=0` 为 A/B 调试开关。

### 第 49 轮（2026-11-27）：卡面纹理分辨率（Q3，提前到 Q2 之前）

- 原状：悟空 `H.cardOpts(x, z)` 默认 `res=1`、`scale=1` → 40 px/单位，0.84 单位的躯干只有 28×35 px；三人 `scale 0.86–0.95` + `res 0.8` 同样约 28 px。Q2 要求「印花线宽 ≥2 px」，在这个画布上画不出来，故先做 Q3。
- `wukong.js` 新增 `const CARD_RES = 3.4;`、`H.cardOpts(x, z, 1, null, CARD_RES)` → 136 px/单位；`people.js` 的 `res: 0.8 → 2.8` → 约 124 px/单位。版本 `wukong.js?v=12`、`people.js?v=4`、`scene.js?v=55`。
- 实测（1256×774）：躯干 28×35 → **115×183 px**、头 99×120、三人 136×251 / 189×263 / 143×250；`buildMs 464 → 649`（< 2000）、`cards 217` 不降、`clips []`。`measure.py` 3 WARN 不变（印花内容尚未加，Q2 才加）。
- 未肉眼判读（截图只回元数据）。见 `docs/ITERATIONS/049-card-print-res.md`。

### 第 48 轮（2026-11-27）：三个 NPC 的九句台词按回目改写（Q1）

- 用户已授权按回目改写（m07937）。`scenes/huoyan/people.js` 十二行台词段整体重写：罗刹女（第59回记恨借扇 / 第59回扇子功效 / 第60回假扇越扇越旺）、牛魔王（第60回碧波潭赴宴 / 第60回被骗扇 / 第61回被哪吒穿鼻擒住）、八戒（第59回路阻火焰山 / 第61回助力败魔王 / 第61回扇熄过山），**每句句末标回目号**；每人新增 `badge`。
- `scenes/shared/dialog.js`：右上徽标改为 `entry.badge || "示例，待用户确认"`（缺省行为不变，其他场景与模板不受影响）。
- 版本：`scene.js` 的 import 抬 `people.js?v=2` 与 `../shared/dialog.js?v=2`；`scenes/huoyan/index.html` 抬 `scene.js?v=52`。
- 实测：`ready true / cards 217 / clips 0 / buildMs 594ms`；三人徽标分别为「据第59–60回改写，非原文」「据第60–61回改写，非原文」「据第59、61回改写，非原文」；罗刹女 1/3→2/3→3/3（末句按钮变「收起」）→ 收起 `hidden true`；`?test` 仍可开（`buildMs 687 / props 77 片`），`scene.js` diff 仅两行 import。`check-all` 4 项通过。
- 仍无肉眼判读（截图只回元数据）。见 `docs/ITERATIONS/048-npc-lines-by-chapter.md`。

### 第 47 轮（2026-11-27）：时间轴场景签 5 → 8（补空隙）

- 用户说时间轴上的场景签显得空，要再挑三个时间让分布均匀。
- `assets/js/data.js` 的 `keyScenes` 增至 8 条：新增 两界山「心猿归正」（第 14 回，21.3%）、号山「大战红孩儿」（第 40–42 回，44.7%）、狮驼国「狮驼岭」（第 74–77 回，78.7%）；原有五签位置不动，55.3/59.6/61.7 那一簇保持（那三回本身挨着）。
- 间隔由 `8.5 | 27.7 | 19.1 | 4.3 | 2.1 | 38.3` 变成 `8.5 | 12.8 | 14.9 | 8.5 | 10.6 | 4.3 | 2.1 | 17.0 | 21.3`，最大空档 38.3 → 21.3。
- 验证：1256（轴宽 790）/1440（974）/390（312）三档都是 8 签、两两 rect 同行重叠 0；390 下收起为 8.5px 圆点，火焰山落第二行；点击 `data-order=10/21/37` 分别跳到 `#s=10`「第 14 回　心猿归正 · 六贼无踪」、`#s=21`「第 40 – 42 回」、`#s=37`「第 74 – 77 回」，`.tl-key.active` 正确。
- `node --check data.js` 通过、`check-all` 4 项通过；`data.js?v=54`。仍无肉眼判读。见 `docs/ITERATIONS/047-timeline-keys.md`。

### 第 46 轮（2026-11-27）：P5-9 前景纸件（77 片 + 近地印刷）

- 新建 `scenes/huoyan/props.js`：16 组、77 片纸件（岩石/枯草/断旗杆/骨片干柴）+ 10 粒碎纸砾，全部落在清晰带 `z ∈ [-16.4, 14.2]`，同簇 z 间隔 0.09、每片 z 唯一，`res 0.8–1.0`、`order 39–53`，不设 solid（不挡走位）。
- `scene.js` 的 `printGround` 追加近地印刷：240 块露石面（硬边 + 淡填）、340 簇砾石、320 条干裂短划，母题线宽按 `nearPx = (ppu/22) * 1.15` 缩放，保证在 1256 宽截图里不被 measure 的重采样糊掉。
- 指标（基线 → 终值）：`printDetail 0.008 → 0.044`、`flatPct 92.5 → 63.4`（PASS）、`barePct 93.2 → 72.9`、`localContrast 0.026 → 0.059`；**17 PASS / 3 WARN**（余 printDetail、localContrast、barePct 三项，书面结论已写进 046）。
- 失败实验并已回退：在近地再加 90 块「深赭第三色阶斑」→ `printDetail` 反跌到 0.013、`flatPct` 升到 85.7；原因是内部纯色、边缘梯度不到 `>0.10` 门限，对 measure 只是更大片平色。删该段后版本抬回 51 复测。
- 不回退：`cards 217`（目标 180–250）、`clips []`、`buildMs 464ms`、`walkPath 3/3`；版本 `props.js?v=2`、`scene.js?v=51`。
- 仍**无肉眼判读**（`bcdp_screenshot`/`read_image` 只回元数据），未做 A/B 盲评。见 `docs/ITERATIONS/046-foreground-props.md`。

### 第 45 轮（2026-11-27）：孙悟空纸偶 v3（铰链版 18 卡）

- `scenes/huoyan/wukong.js` 重写：18 张卡、肩→肘与髋→膝两级转轴（8 个 Group）、配色改用铰链设计图那族。
- 验收：`cards 158`、`clips []`、`buildMs 443–480ms`、脚底 `y=0.000`、髋反相 0.358/−0.438、膝 0.213/0.535、肘静止 −0.10。
- 版本：`wukong.js?v=9`、`scene.js?v=45`。
- 人物观感（像不像参考图）需人工判读，截图 `.tmp/r45-wukong-v3-scene.png` / `-test2.png`。

## 第 44 轮（U-044-01/02/03）国界：从数据层绕开
- 删 `assets/vendor/countries-110m.json` 与它的 `topojson.mesh` 用法；新增 `china-provinces.json`（DataV，582522 B，35 feature = 34 省级 + 1 条 `100000_JD` 九段线）。
- 今图层画 `.province` + `.nine-dash`；古图层只有 `.land` 海岸线，`.border` 节点数为 0。关于补「边界」段与「并非测绘成果」声明；README 补边界政策与校验说明。
- `scripts/check-china.mjs` 并入 `check-all`：feature 数 35 / 省级 34 / 九段线 1 / 台港澳必须在 / 省级地名不得含「国」/ 代码不得再出现 `countries-110m`、`geoBorders` / 必须真的画了 province 与 nine-dash。
- 实测：`check-all` 4 项全通过；页面 `.province 1 / .nine-dash 1 / .border 0 / .land 1`；切今图后 `data-base=modern`。观感未判读（无视觉通道）。
- 见 `docs/ITERATIONS/044-borders.md`。
### 第 43 轮（U-043-01/02/03）回退悟空 + 人物造型规范
- 用户 m07429 要求回退：`git checkout e831a5f -- scenes/huoyan/wukong.js`，import 前进到 `wukong.js?v=6`、`scene.js?v=42`（版本号只前进不后退，否则吃旧模块）。
- 实测：`ready true / cards 151 / clips [] / buildMs 367`；悟空 11 卡；脚底浮空 0.04（042 修过的髋枢轴调整一并回退）。
- 新增 `docs/PAPERCRAFT-CHARACTER-SPEC.md`：硬约束 13 条（T 结构、层距 ≥2T、肢体枢轴在躯干轮廓外、两腿不互叠、侧卡互不重叠、手持物不横穿手臂、每卡 z 唯一并命名等）、尺寸表、步态、用色、验收 7 步、做不到的部分。
- 见 `docs/ITERATIONS/043-revert-wukong-and-character-spec.md`。
### 第 42 轮（U-042-01/02/03）按设定图重做悟空纸偶：11 卡 → 16 卡
- 配色改设定图量化所得那族：`deep #6d2c15 / ember #b93d20 / emberLit #cf4423 / ochre #c17036 / ochreL #dc9a6e / gold #b8934a / face #f0d3ae`；设定图全无蓝绿，旧版石绿靛青已去。
- 结构 16 卡：躯干、躯干侧、头、头侧、冠、鬓毛×2、披膊×2、臂×2、腿×2、腰带、战裙、金箍棒；深度表 staff −0.54 … crown 0.26。
- `clips()` 首版 5 对互穿 → 头 z 0.16、披膊下移 y 2.14–2.40 与头 y 不相交、战裙顶 1.32 与腰带 y 分开 → `clips []`。
- 实测（1256×774）：`ready true / cards 156 / buildMs 438–473 / clips []`；脚底 0.000（髋枢轴 1.06→1.04）；按住 W 时 `hip-l −0.045 / hip-r 0.067 / shoulder-l −0.054 / shoulder-r 0.054`（反相）。`scene.js?v=41`、`wukong.js?v=5`。
- **未验证**：上色后实际颜色不可判读（截图与纹理采样都对不上 `P.fill` 的色，`material` 为 3 件数组且 `[0]` 只有 28×35 px），形体是否像设定图须用户看 `.tmp/r42-wukong-close.png`。见 `docs/ITERATIONS/042-wukong-sheet-v2.md`。
### 第 41 轮（U-041-01）三人核对：八戒 / 沙僧 / 白龙马
- 入队回核实：八戒第 19 回（云栈洞悟空收八戒）、沙僧第 22 回（木叉奉法收悟净）、白龙马第 15 回（鹰愁涧意马缰绳）；三人 present 各一段，无整段离队。
- 43 站逐站跑数：人数 1→5 严格随入队回递增，无「早于入队」出现。
- `away` 补四条：第 30 回白龙马（化宫女夜战黄袍怪）、第 89 回悟空/八戒/沙僧（同去豹头山计闹，玉华州站同行只剩唐僧与白马）。
- 实测 s18 白马与 s43 三人为 `.fig-away .38`；`data.js?v=53`。待核：第 43 回八戒是否同被摄、第 76 回八戒沙僧是否同被擒。
### 第 40 轮（U-040-01）逐回在场名单（续）：被摄走五条 + 纸人淡态
- `away` 3 → 8 条：第 40 回唐僧（红孩儿枯松涧）、43 回唐僧（黑水河）、49 回唐僧（灵感大王河底水宅）、65 回悟空（金铙）、82 回唐僧（地涌夫人无底洞）。
- `partyOf()` 带 `away` 标记 → `.fig-away`（opacity .38 + 虚线描边）；被摄者从「同行」剔除、在「分期」行点名。
- 实测 s24/s32/s39/s21/s22 各缺其人 + 淡态，s29 五人全实；`?v=52`（style/app）、`data.js?v=51`。
- 真话：仍无肉眼判读，淡度 0.38 未目视确认。

- 第 1 轮（U-001-01）：建立 `docs/` 归档体系。见 `docs/ITERATIONS/001-docs-baseline.md`。
- 第 2 轮（U-002-01 失败 → U-002-02）：标签重叠归零。见 `docs/ITERATIONS/002-label-overlap-zero.md`。
- 第 3 轮（U-003-01）：回目直达（搜 `27` / `第二十七回` 按回目号跳站，空档给最近站）。见 `docs/ITERATIONS/003-chapter-jump.md`。
- 第 4 轮（U-004-01）：人物路线（点人走线）。见 `docs/ITERATIONS/004-character-route.md`。
- 第 5 轮（U-005-01）：窄屏详情卡与时间轴重叠 26 px 归零。见 `docs/ITERATIONS/005-mobile-detail-gap.md`。
- 第 6 轮（U-006-01）：图钉键盘可访问性（Tab / Enter / 空格 / aria-label / 焦点环）。见 `docs/ITERATIONS/006-pin-keyboard-a11y.md`。
- 第 7 轮（U-007-01）：收掉「选中站标签压邻站图钉」（两趟放置：先躲图钉与标签，退一步才压标签、永不压图钉）。见 `docs/ITERATIONS/007-selected-label-clear-pins.md`。
- 第 8 轮（U-008-01）：海洋纹样加密（20 → 32 簇，坐标经 `d3.geoContains` 水面校验）。见 `docs/ITERATIONS/008-sea-marks-denser.md`。
- 第 9 轮（U-009-01）：图钉 `aria-current` 与 roving tabindex（Tab 序列 48 → 1 个落点，读屏器可读当前站）。见 `docs/ITERATIONS/009-pin-roving-tabindex.md`。
- 第 10 轮（U-010-01）：标签候选位加「必须完整在屏内」守卫（`EDGE = 4`），390 宽下不再出现贴边半截字。见 `docs/ITERATIONS/010-label-onscreen-guard.md`。
- 第 11 轮（U-011-01 / 02 / 03）：浮层面板纳入标签避让（`declutter()` 量 7 处面板矩形作障碍，第一趟躲面板；详情卡开合与 Esc 后重排）。见 `docs/ITERATIONS/011-label-avoid-panels.md`。
- 第 12 轮（U-012-01）：海纹坐标的构建期校验 `scripts/check-seamarks.mjs`（落陆/点数/超范围非零退出，重复坐标只警告；坐标从 `app.js` 抠字面量，保持单一真相）。见 `docs/ITERATIONS/012-seamarks-check-script.md`。
- 第 13 轮（U-013-01）：「随行」按钮补 `aria-pressed`（`buildChars()` 给初值 `false`，`refreshFlags()` 与 `.on` 共用同一判断同步）。见 `docs/ITERATIONS/013-chars-aria-pressed.md`。
- 第 14 轮（U-014-01）：关于模态补「虚构地名比例」（按 `modern` 字段现算出今地可考 8 / 虚构 15 / 小说地名 24 / 灵山 1，虚构合计 81.3%，逐档列举站名）。见 `docs/ITERATIONS/014-about-fictional-ratio.md`。
- 第 15 轮（U-015-01）：标签在面板里无位可放时退化显示（`declutter()` 的 `MODES` 三档退让 + `.pinlabel.paneled` 纸底描边；第一版对所有站放开导致 900×420 下 35 条标签糊住详情卡正文，收窄为仅选中站）。见 `docs/ITERATIONS/015-label-paneled-fallback.md`。
- 第 16 轮（U-016-01）：窄屏详情卡改为默认收起（`S.detailExpanded` + 卡内「展开」小键；390×844 收起态高 77px，最大连续可用地图带 220 → 516px，可见标签 11–17 → 31；顺手修掉回目被关闭叉压住 7px）。见 `docs/ITERATIONS/016-mobile-detail-collapsed.md`。
- 第 17 轮（U-017-01）：窄屏展开态详情卡压到 34vh（`.detail.expanded { max-height: 34vh; }`，正文与翻页键改在卡内滚）。390×844 展开态 371 → 287px、地图可用带 273 → 305px，滚到底翻页键完整露出、`obscured=0`；1440 / 640 不受影响。见 `docs/ITERATIONS/017-mobile-detail-expanded-shorter.md`。
- 第 18 轮（U-018-01）：详情卡的收起边界从 620 放宽到 900（收起骨架上移到 `@media (max-width: 900px)`，620 只留尺寸收紧；`renderDetail()` 的 `narrow` 改 `sheet = W <= 900`）。640×844 收起态 388 → 73px、可用带 513px、可见标签 12 → 47；展开态仍 388px 卡内可滚；390 / 1200 / 1440 未受影响。见 `docs/ITERATIONS/018-sheet-collapse-to-900.md`。
- 第 19 轮（U-019-01）：收起态详情卡补「难号徽标」（`nanBadgeLabel()` 压成紧凑区间，徽标塞进 `h3.d-name`、只在 `.detail:not(.expanded)` 显示，站名 `aria-label` 带上难号；前传五站不出）。390×844 收起态仍 78px、徽标「第 47 – 49 难」右 259 vs 关闭叉 343 不交；640×844 仍 73px；1440 徽标 `display:none`、卡片仍 644px。见 `docs/ITERATIONS/019-detail-nan-badge.md`。
- 第 20 轮（U-020-01）：新增 `scripts/check-stations.mjs`，把「关于」里的 8/15/24 分类数字与 `data.js` 的 `modern` 现算结果逐项比对（不一致非零退出），并固化 48 站 / 100 回目 / 1–81 难无缺无重 / 回目沿站序单调等检查；三则反例（文案改数字、长安改分类、灵山漏一难）均 `exit=1` 且可还原。见 `docs/ITERATIONS/020-stations-check-script.md`。
- 第 21 轮（U-021-01、U-021-02）：窄屏展开态让「回目 + 站名」吸顶（`.detail.expanded .d-head{position:sticky;top:0}`，把 `.detail` 的 22px 上内边距挪给卡头，左右 -24px 撑满）；今地与站/妖标签拆进 `.d-meta` 随正文滚（整块吸顶时卡头高 194px、287px 的卡只剩 93px）；关闭叉与展开键移入 `.d-head`，否则绝对定位会跟着内容滚走（滚到底时从 y446 跑到 y149）。见 `docs/ITERATIONS/021-detail-head-sticky.md`。
- 第 22 轮（U-022-01、U-022-02）：621–900 段展开态由 46vh 压到 40vh（700 高 322 → 280px、844 高 388 → 338px），并把第 21 轮只作用于 ≤620 的卡头吸顶整段上移到 900 断点——抽屉的边界在哪，吸顶就跟到哪。1440 / 1256 / 390 均未受影响。见 `docs/ITERATIONS/022-sheet-expanded-40vh-sticky.md`。
- 第 23 轮（U-023-01）：收起态难号徽标的对比度量化，新增 `scripts/check-contrast.mjs`。文字本就达标（最差 4.91:1），边框 `rgba(176,58,46,.42)` 只有 1.87–1.92:1，提到 `.8` 后最差 3.63:1。见 `docs/ITERATIONS/023-nanbadge-contrast.md`。
- 第 24 轮（U-024-01）：三条构建期校验合成 `scripts/check-all.mjs`（一条命令跑完 + 汇总表 + 任一失败非零退出、不短路）。见 `docs/ITERATIONS/024-check-all.md`。
- 第 25 轮（U-025-01）：边框对比度**分级**（全站零 A 级——每个可点控件里都有文字或字形承担识别，`--rule` 的 1.47–1.49:1 属 B 级，不提亮以免毁掉淡墨基调）+ 81 难格子未行数字 `--ink-faint` 3.03:1 → `--ink-soft` 5.84:1；`check-contrast.mjs` 扩成两段（徽标 + 格子三态），把字色改回去会 `exit=1`。见 `docs/ITERATIONS/025-nan-grid-contrast.md`。
- 第 26 轮（U-026-01）：手机横屏（640×360）浮层叠在一起——「随行」条 `top:152` 与详情卡顶 `157` 叠 31px。新增 `@media (max-height: 480px)` 矮屏断点：时间轴 118→84px、卡片底边 130→96px、随行条挪到搜索框上方（`top:68`）、展开态压到 30vh（40vh 会压搜索框）。640×360 连续地图带 0→52px、可见标签 8→14；390 / 1440 不命中该断点、无回归。见 `docs/ITERATIONS/026-landscape-short-viewport.md`。
- 第 27 轮（U-027-01）：矮屏「八十一难」抽屉的可滚动性**结论为可用**，无代码改动——两次「矛盾数据」都是量错了容器：`document.querySelector(".drawer-body")` 取到的是行程表抽屉（1694/289），难抽屉另有自己的一份（657/289）。改用 `#drawer-nan .drawer-body` 后，`scrollTop` 0→368 时末格 `rect.top` 477→109，`.nan-foot` 停在 263，末格与进度条同屏；`scrollIntoView` + `elementFromPoint` 命中 `BUTTON.nan-cell.last`。见 `docs/ITERATIONS/027-drawer-scroll-verdict.md`。
- 第 28 轮（U-028-01）：矮屏抽屉表头**前提纠正 + 压缩**——P4-23 说「表头不吸顶」，实测表头是滚动区 `.drawer-body` 的兄弟、`position: static` 却恒定在 y0（`closeHit true`），根本不会滚走；真问题是它 71px 占了 360 高的五分之一。在 `@media (max-height: 480px)` 里把 `padding: 26px 26px 16px` 压成 `10px 18px 8px`、关闭叉内边距收窄：640×360 表头 71 → **45px**、正文 289 → **315px**，行程表需滚 1405 → 1379px，难簿末格与 `.nan-foot` 仍同屏；390×844 与 1440×900 不命中断点、表头仍 71px。见 `docs/ITERATIONS/028-drawer-head-compact-short.md`。
- 第 29 轮（U-029-01 / 02 / 03）：**主线转向 P5 纸模，P5-1 骨架跑通**。three r187（`three.module.js` + 必需的 `three.core.js`）与 papercraft 运行时（harness 原样未改 + 五个 lib + lights.json）本地化到 `scenes/vendor/`；`scenes/huoyan/{index.html,scene.js}` 印出焦赭纸地面（三层淡染 + 520 条龟裂纹 + 26 条风卷灰线）并立起一枚占位立牌，浏览器实测 `__papercraft.ready === true`、`cards() = 1`、`buildMs 168`、`clips()` 空、资源 host 只有 `127.0.0.1:8123`（无 CDN）。踩坑：只放 `three.module.js` 会整页白屏，因为 r187 里有 `import './three.core.js'`，且模块解析失败不触发 `try/catch`。地面 washes 由四色 0.3/0.2/0.12 调到两色 0.16/0.10/0.05，平均色 219,179,102 → 226,196,131（仍比宣纸深一档，是暖主光所致，P5-3 定色）。见 `docs/ITERATIONS/029-p5-1-paper-skeleton.md`。
- 第 30 轮（U-030-01）：**P5-2 定稿 paper spec 与测试卡**。`scenes/huoyan/README.md`（41 行）写入实现文档 §5 的 15 行 spec 原文，并附「已落地与 spec 的偏差表」（厚度 0.08 vs 0.072、占位立牌 vs 10–20 片等）与三种打开方式；`scene.js` 加 `if (H.flags.TEST)` 分支印三张小方卡（单色看哑光 / 双色看裁切接缝 / `holes` 挖孔看切口），实测 `?test` 下 `cards() = 4`、`pieces = 4`、`buildMs 224`、`clips()` 空、host 仅本地；普通入口仍 `cards() = 1`。首版把卡放 `z=6` 落在 `?test` 取景框外（`cards()` 只有 1），移到 `z=0` 才进框。Pillow 量化：纸面平均 221,188,124、暗部 5.98%、近纯白像素 0.00%。**视觉通道本轮不可用**（`read_image` 只回元数据），故厚度/裁切边的肉眼判读留待下轮，记录里已注明未杜撰。见 `docs/ITERATIONS/030-p5-2-paper-spec-test-cards.md`。
- 第 31 轮（U-031-01）：**P5-3 地面焦痕 + 八百里火墙 + 芭蕉洞**。`scene.js` 10951 B / 206 行：地面加 18 片径向渐变焦痕（`rgba(140,43,34,.10–.20)`，`z ∈ [-44,-18]`）；9 点纸焰轮廓 `flamePts` + `flamePaint`（`C.ember` 底、焰心 `C.shadow` 竖带、`innerShade(C.burnt,.5)`）按三层 × 36/40/44 片铺满 `x ∈ [-34,34]`（`z -28/-25/-22`，`res 0.5/0.55/0.6`）；芭蕉洞（拱门 `holes` 挖穿 + 背后暗纸 + 洞顶压边 + 两盏纸灯 + 两片石绿芭蕉叶）。调色板补 `shadow/gold/jade`。实测 `cards 123 / pieces 128 / buildMs 281 / clips []`、host 仅本地；Pillow 色带 y40 (117,51,20) → y240+ (226,198,132)、火色 11.07%、近纯白 0.00%。两轮参数纠偏都是取景问题（首版 `z=-42` 那排全出框，`cards` 仅 34）。遗留：火墙重叠率偏高有糊成「红幕」的风险（无肉眼结论）、焦痕未做密度加权、洞仍三层平卡未 boxFold。见 `docs/ITERATIONS/031-p5-3-firewall-cave.md`。
- 第 32 轮（U-032-01）：**P5-4 T 型纸偶悟空 + 点击寻路**。新建 `scenes/huoyan/wukong.js`（238 行 / 11581 B）——11 张卡（躯干/躯干侧/头/头侧/金箍/双臂/双腿/虎皮裙/金箍棒，每张 z 唯一）+ `stride(walked, gait)`（半步 1.044、摆幅上限 0.5 rad、支撑相线性/摆动相 smoothstep、臂反相 0.34、起伏 3.3% H）；`scene.js` 12577 B / 235 行接入纸偶、删占位立牌，并加点击寻路（`Raycaster` + 水平 `Plane` → 落点夹进 `walkArea` 内缩 0.6，`H.onStep` 每帧 `__papercraft.steer`，距离 < 0.35 松杆）。实测 `cards 133 / pieces 127 / buildMs 337 / clips []`、`walkPath` `reached 3 / of 3 / blockedBy null`、点击 (62%,72%) 后 `(0,3) → (4.54,3.39)` 停住、host 仅本地；走动三帧墨色占比 0.719 / 0.702 / 0.674%，帧间差 5.80% 与 5.70%（证明四肢在动）。`clips()` 初版 4 对互穿，靠「裙 z 0.06→0.14、裙 0.44→0.40、肩 0.56→0.60、棒 −0.34→−0.50」归零。三个坑：`setHero` 要句柄 `{group,pivot}` 不是 Group；`heroPos`/`steer` 只挂在 `window.__papercraft` 上、`H` 上没有；`play:false` 时 `flags.WALK` 为 false 导致点击与 WASD 都不动。见 `docs/ITERATIONS/032-p5-4-wukong-walk.md`。
- 第 33 轮（U-033-01）：**P5-5 三个人与纸片对话**。新建 `scenes/huoyan/people.js`（300 行 / 12009 B）——罗刹女（石绿长裙 + 朱砂腰带 + 墨髻 + 芭蕉扇）、牛魔王（赭石甲 + 朱砂披风 + 双角）、猪八戒（灰袍 + 大耳 + 九齿钉耙），各 6 张卡，`H.popup` 摆到 `(−9.2,−12) / (−3.4,−14.6) / (7.4,−6.2)`，每人躯干一张 `solid`（0.5–0.62）防穿模，每张卡 `group.userData.personId` 供拾取；新建 `scenes/shared/paper-ui.css`（3338 B，卡纸纤维 + 双细墨框 + 三条影子 + 从下方抽出 0.34s 动效）与 `scenes/shared/dialog.js`（4190 B / 121 行，逐字 26ms、点击/Enter/空格翻页、Esc 关闭、末句「收起」、`onClose` 恢复走动）；`scene.js`（15282 B / 303 行）接入拾取优先级（人物 > 地面）、`frozen` 截断走动（并 `steer(0,0)`）、`E` 键说最近的人（3.4 步内）、`window.__huoyan` 验收钩子；`index.html`（1764 B）引样式并改提示。实测 `cards 133 → 151 / pieces 145 / buildMs 372 / clips []`，点 `(816,383)` 命中猪八戒且主角未移动，对话开着点地面 `(0,3)` 不动、关后走到 `(9.8,3.17)`，`place(-8.6,-11.2)+E` 开罗刹女，翻页 1/3→2/3→3/3→关闭。三句台词均标「示例台词，待用户确认」并注原著回目。**视觉通道仍不可用**（`read_image` 只回元数据），无肉眼判读与 A/B 盲评。见 `docs/ITERATIONS/033-p5-5-people-dialog.md`。
- 第 34 轮（U-034-01）：**P5-6 主站集成**。火焰山详情卡多一个「进入纸模场景 / 3D · 需 WebGL」按钮（`renderDetail()` 里 `n.id === "huoyan"` 才拼）；点开是 96vw×90vh 的纸色模态（`.scene-modal` + `.scene-sheet`，40px 头 + iframe + 操作提示条），iframe 平时无 `src`、关闭写 `about:blank` 卸掉 WebGL；深链 `#s=29&scene=huoyan` 自动进场景；场景开着时父文档键盘只认 Esc，且 Esc 分两层（先收场景内纸片对话，再关模态）；关掉焦点交还按钮。实测 1440 sheet `[29,45,1382,810]`、canvas 1380×742、`ready true / cards 156 / buildMs 444 / clips []`；1200 `[24,37,1152,666]`；390 全屏 `[0,0,390,844]`；三档均 `pins 48 / tab0 1 / ariaCur 1 / seaPaths 64`、行程表 48 项、难簿 81 格、人物 5 条；点火前 `threeReqs []`；Pillow：sheet 头 (243,231,205)=纸色、遮罩 (113,102,86)、火墙带 (139,47,17)、近纯白 0.00%。**视觉通道仍不可用**，无肉眼判读与 A/B 盲评。见 `docs/ITERATIONS/034-p5-6-host-integration.md`。
- 第 35 轮（U-035-01）：**P5-7 全量验收 + 模板提炼**。§8 十条：**9 PASS / 1 FAIL**——第 10 条「主站 `file://` 双击打开」不成立：ego 打开 `file:///…/index.html` 直接落到 `chrome-error://chromewebdata/`，且 `assets/js/app.js:1432-1433` 用 `fetch()` 取 `land-110m.json` / `countries-110m.json`，`file://` 下会被浏览器拦，只剩空地图；P5-7 不许动 `assets/`，故只把 README 的「双击即开」改成「需要本地静态服务器」并写明修法建议（把两份 topojson 包成 `window.__LAND` / `__COUNTRIES` 的 js）。其余九条 PASS：`cards 151 / clips []`、`buildMs 322–444 < 5s`、`focusHeight 0.62 / 0.602`（0.55–0.75）、`shadowHex #81250A / #581002`（暖赭，方向未肉眼判）、`walkPath 3/3 blockedBy null`、走动三帧帧差 31.90% / 58.50%、三人对话与 Esc 两层、主站三档 48/1/1/64 无回归。`measure.py` 六项 WARN（`lumaP50 0.765`、`toothRms 0.0098`、`flatPct 98.5`、`printDetail 0.002`、`localContrast 0.019`、`barePct 98.4`）指向同一件事：**纸面上的印花几乎为零**，下一轮最该做的是给每片纸印纹样与压曝光，而不是再加纸片。新建 `scenes/_template/`（`index.html` 1724 B / `scene.js` 9.6 K / `README.md`）——四处「改这里」+ 十条验收清单 + 基线数字；模板实测 `ready true / cards 7 / buildMs 166 / clips []`、`walkPath 3/3`，首版手臂与躯干互穿（卡宽 ±0.14、肩 ±0.52），改 ±0.12 / ±0.60 / `dz -0.24` 后归零。`capture.py` 依赖 Playwright，本机没装，本轮截图走浏览器手工截；**`read_image` 仍只回元数据，无肉眼判读与 A/B 盲评**。见 `docs/ITERATIONS/035-p5-7-acceptance.md`。
- 第 36 轮（U-036-01）：**P5-8（半）地面印花 + 压曝光**。`H.printGround` 里 `washes` 由两色 0.16/0.10/0.05 改成三色 0.22/0.14/0.07（最粗档落赭石深染），并加四层印：140 片中尺度色斑（浅赭/深赭交替 α0.10–0.22）、200 处砾石簇（每簇 4–8 颗，径 1.0–2.9 px，α0.18–0.48）、760 条风蚀短划、1200 粒纸纤维。实测 `lumaP50 0.765→0.712`（回门限内）、`toothRms 0.0098→0.0106`（回门限内），WARN 6→4；`flatPct 98.5→95.9`、`printDetail 0.002→0.003`、`localContrast 0.019→0.022`、`barePct 98.4→98.3` 仍在外。**关键发现**：`measure.py:608-618` 的 `printDetail = mean(梯度>0.10)` 量的是**清晰带里的边缘密度**，不是印花浓度；荒漠这张纸下半部是空地面，靠印纹顶不到 6%，正路是「在清晰带里立更多不同的纸片」（转 BACKLOG P5-9）。中间版（1 px 细砂 α≤0.18）`printDetail` 一点没动——截图 1256 宽被 `measure` 重采样到 1600 反而糊掉，母题必须 ≥2 px 或按 1600 出图。无回退：`cards 151 / clips [] / buildMs 442`、`walkPath 3/3`、`E` 开牛魔王 `1/3` 且关后 `frozen false`。**仍无肉眼判读**（`read_image` 只回元数据），未做 A/B。见 `docs/ITERATIONS/036-p5-8-ground-print.md`。
- 第 37 轮（U-037-01~06）：**用户五条**。① 玄奘实路：`refreshFlags()` 补 `.classed("on", S.showReal)` 与 `.real-label` opacity（原来只有 `drawRoutes()` 挂 `.on`，`.route-real{opacity:0}` 故永不可见）；② 43 站 `lon/lat` 按回序重排为 1.2–3.5° 不等距走廊（含 27–29 站向东小回折）；③ 古/今底图切换：`#stage[data-base]` + `.modern-layer`（25 个 `modernCities` 点、境线/陆地换色、古图山形与海纹在今图隐藏）+ hash `base=modern`；④ 站上纸人：`partyOf(n)` 按 `characters.from` 累加，`.party` 每站一排剪影（长安 1 → 流沙河起 5），`declutter()` 图钉障碍加 `partyH = 15*U`；⑤ NPC 头顶名牌（`.pd-tags` DOM 纸签，每帧 `project` 定位）+ 走近 2.4 步自动开口、3.2 步重新上膛；进火焰山站自动摊开纸模（`enterSceneFor`/`SCENE_STATIONS`/`playSceneEnter`，`.scene-veil` 0.34s 铺开 0.24s 化开，图钉/行程表/已选中站三条路径传 `{enter:true}`，键盘与时间轴不触发）。实测：`app.js 65438 B`、`style.css 42165 B`、`data.js 38537 B`；pins 48 / party .fig 186 / tab0 1 / aria-current 1；今图 `.mcity 25`、`.regions` 隐藏；火焰山 `#s=29&scene=huoyan`、veil z61 后移除、`ready true / cards 156`；长安 `#s=5` 不开模态；ArrowLeft `#s=28` 不开模态。**仍无肉眼判读**（`read_image` 只回元数据），未做 A/B。见 `docs/ITERATIONS/037-user-five-requests.md`。**第 37 轮补充（U-037-07）**：按用户澄清，站上小人从「每站都摆」改成「只站在当前站」——`.pin .party{display:none}` + `.pin.active .party{display:inline}`，`declutter()` 的 `partyH` 也只对当前站计；另给 `partyOf()` 加 `absent` 回目区间，悟空 `[[27,30],[56,57]]`（第二十七回被逐/第三十一回归，第五十六回被逐/第五十八回归）。实测：白虎岭 4 人、平顶山 5 人、真假美猴王 4 人、火焰山 5 人，可见 party 组恒为 1。
- 第 38 轮（U-038-01）：**纪年层走 A+C**（用户确认「走 A + C」）。`S.showEra` 默认 true（关着才在 hash 写 `era=0`，`readHash` 只认 `era=0`）；`D.era.compare` 记小说「贞观十三年 → 二十七年 · 十四年」与史实「贞观三年 → 十九年 · 约十七年（629—645）」及 note「「贞观二十七年」史无此年：太宗崩于贞观二十三年。两轨不可互算。」；`buildTimeline()` 追加 `.tl-era-cap`（`right:0; top:-13px`，10px 朱砂短线前缀），末端锚点（`pct>=97`）加 `end` 类右对齐，免得居中压到对照行；`renderDetail()` 的 `.d-era` 只在 `showEra` 时输出，长安/灵山另加 `.d-era-note`。关于弹窗补「轴是回序轴，不是历法轴」一段，并把原句「往返十九年」订正为「约十七年（贞观三年出、十九年归）」。实测（1256）：锚点 `10.6383%` / `100%` 两枚，`.tl-era-cap` 358×11px 在 `[714,661]–[1072,672]`，与两锚点、五枚场景签零重叠；`#s=5&era=0` 硬载后 `era-on=false`、`.tl-era` opacity 0、`.d-era` 消失；390 视口 `.tl-era-cap` 计算样式 `display:none`、锚点 2 枚、pins 48、重点签 5。**仍无肉眼判读**（`read_image`/`bcdp_screenshot` 只回元数据）。见 `docs/ITERATIONS/038-era-dual-track.md`。
- 下一轮候选：**站点与真实地理对齐**（先问用户：逐站改坐标 vs 加真实参照副标注，30 min）/ 名牌中文字体栈确认（15 min）/ P5-9 前景纸件（25 min）/ 给 11 张悟空卡与 18 张人物卡印纹样 / 主站 `file://` 内联 topojson（P4-24）/ `capture.py` 无 Playwright 路径（P4-25）/ 深链场景 id 白名单 / `?embed=1` 行为化 / P4-22 640×360 地图带 / `check-all` 识别新增脚本 / 格子 10→11px。

## 项目定位

《西游记》一百回读成一条时间线：底部回目刻度推进 → 朱砂取经路线随之生长 → 点站点展开回目、难数、妖怪、情节与原句。
纯静态站点，无构建、无后端、无 CDN（d3 v7 + topojson-client 与 Natural Earth 110m 均本地化）。

### 第 39 轮（U-039-01/02/03，2026-11-27 13:26）逐回在场名单：分期

- 用户「好，继续」之后接着做逐回名单。`present` 只能回答「在不在取经队伍」，粒度是整回；平顶山跨 32–35 回、
  八戒只在第 32 回单独去巡山，用一条整段区间说不清。另立 `away`：`{chapter, who, what, why}`。
- `assets/js/data.js` 新增 `away` 三条（32 八戒巡山被莲花洞拿、57 沙僧去花果山讨行李、72 唐僧独自化斋被拿），
  并在 `chapters` 上方补注「第 9 位是附录（陈光蕊/江流僧），难 1–4 出于此回；第 12 位起与通行本对齐」。
- `assets/js/app.js` 新增 `awayAt(n)`（回目区间取交集）；`renderDetail()` 出 `.d-away` 行（`title` 放「为什么」），
  并把分期者从「同行」里剔除。`assets/css/style.css` 新增 `.d-away`（左侧朱砂细线，10px×--u）。
- 实测（`?t=away3#s=35`）：平顶山「同行：唐僧 · 悟空 · 白龙马 · 沙僧」+「第 32 回 八戒 · 独自巡山，被莲花洞拿了」；
  真假美猴王同行无沙僧；盘丝洞同行无唐僧；长安、火焰山无「分期」行；详情卡 356×518 未溢出。
- `index.html` 资源版本抬到 `?v=48`（style.css/data.js）与 `app.js?v=50`；`node --check` 通过。
- 全程无肉眼判读（截图工具只回元数据），结论来自 DOM 与计算样式。

## 交付物清单（截至第 55 轮）

| 路径 | 内容 | 规模 |
| --- | --- | --- |
| `index.html` | 单页骨架：#stage > svg#map、纸纹 feTurbulence、印章标题、工具栏、搜索、人物条、图例、详情卡、时间轴、行程表抽屉、八十一难抽屉、关于模态（含 48 站虚构比例一段）、**纸模场景模态 `#scene-modal`（P5-6）** | 163 行 / 9935 B（含工具栏「今图」「纪年」按钮、时间轴场景签层、纸模场景模态） |
| `assets/js/data.js` | `window.XIYOU_DATA`：100 回目、81 难、5 站前传、43 站西行、`characters` 5 人入队站、玄奘实路 23 点、14 条地名注记、6 组山形折线 | 739 行 / 44649 B（含 `modernCities` 25 城、`away` 14 条分期（含连回与部分离队）、`era`、`keyScenes` 8 条） |
| `assets/js/app.js` | 投影、底图（含 32 簇海纹）、路线（含人物行迹层）、图钉（含键盘可达性）、标签避让（三档退让 + 在屏守卫 + 浮层面板障碍 + `.paneled` 退化）、时间轴、详情、搜索（含回目号直达）、人物过滤、抽屉、深链、缩放、图钉 roving tabindex 与 `aria-current`、「随行」按钮 `aria-pressed`、窄屏详情卡收起/展开（≤900 横铺时收起）、收起态难号徽标 `nanBadgeLabel()`、**纸模场景入口与 iframe 模态（`openScene/closeScene`、`#s=&scene=` 深链、Esc 两层、关闭卸 WebGL）** | 1812 行 / 78949 B（含古/今底图、站上纸人、进站开纸模、逐回在场名单与分期、回内粒度的 `charStatus`/`fig-part`） |
| `assets/css/style.css` | 宣纸设色（赭石/石青/石绿）、竖排宋楷注记、印章式标记、人物行迹石绿线、图钉焦点环、面板退化标签描边、详情卡收起骨架在 900 断点（收起 73–78px、展开 40vh 且卡头吸顶）、620 只收紧尺寸（展开 34vh）、收起态难号徽标（边框 alpha 0.8，对比度 3.54:1 起）、81 难格子未行字色 `--ink-soft`（5.84:1）、矮屏（≤480 高）断点（时间轴 84px、卡片底边 96px、随行条 top 68、展开 30vh、抽屉表头 45px）、**纸模场景模态（遮罩 blur、纸色 sheet 96vw×90vh、40px 头、提示条、`.d-scene-btn`、620px 全屏）** | 1613 行 / 48539 B（含今图层、纸幕转场、8 枚场景签、纪年锚点、`.d-away`/`.d-away-part`；`--serif` 平台字体优先） |
| `#scene-modal`（P5-6 新增） | 纸模场景模态：遮罩 + 纸色 sheet（96vw×90vh，620px 下全屏）+ 40px 标题栏 + iframe 视口 + 操作提示条；`.d-scene-btn` 入口按钮 | `index.html` + `style.css` 内 |
| `assets/vendor/` | d3.min.js 7.9.0、topojson-client.min.js 3.1.0、land-110m.json、china-provinces.json（DataV 省界，35 feature = 34 省级 + 九段线；原 `countries-110m.json` 已于第 44 轮删除） | — |
| `README.md` | 运行法、「西游记有地图吗」三问三答、快捷键表（含回目直达、人物行迹、窄屏收起、手机横屏）、数据来源（含三条构建期校验与 `check-all` 一把跑）、结构说明 | 76 行 / 7107 B |
| `scripts/check-seamarks.mjs` | 海纹坐标的构建期校验：从 `app.js` 抠 `seaMarks` 字面量，用 `land-110m.json` + `d3.geoContains` 判陆地，落陆/点数≠32/超范围非零退出 | 115 行 |
| `scripts/check-stations.mjs` | 站点一致性校验：48 站 / 100 回目 / 1–81 难无缺无重、回目沿站序单调、经纬度在图幅内，并把「关于」里的 8/15/24 分类数字与 `modern` 现算结果比对 | 156 行 / 8017 B |
| `scripts/check-contrast.mjs` | 对比度校验两段：① 徽标（从 `style.css` 现读 `--paper`、徽标色/边框 alpha、详情卡渐变两端与吸顶卡头实色，四种底色取最差，文字 < 4.5:1 或边框 < 3:1 非零退出）② 81 难格子三态（未行/已行/当前的字色与底色现读，抽屉渐变两端取更差） | 183 行 / 8326 B |
| `scripts/check-all.mjs` | 一次跑完上面三条校验：`spawnSync` 逐条执行、原样转印输出、末尾汇总表；任一失败 `exit 1`，但不短路（其余照跑） | 58 行 / 2650 B |
| `docs/` | STATE / BACKLOG / CHANGELOG / ITERATIONS 四件套 | 迭代协议要求的归档 |
| `scenes/vendor/` | three r187（`three.module.js` 658900 B + `three.core.js` 1474799 B）、papercraft 运行时 `papercraft/{harness.js(原样未改), lib/{paperkit-2d,paperkit-3d,paper-motion,paper-life,paper-sound}.js, lights.json}` | 全部本地，无 CDN |
| `scenes/huoyan/` | P5-1~P5-5：本地 importmap、纸色底、WebGL 失败兜底；`scene.js` 印焦赭戈壁（赭石淡染 + 520 条龟裂 + 26 条风卷灰线 + 18 片焦痕）、三层纸焰火墙（120 片）、芭蕉洞（`holes` 门洞/纸灯/芭蕉叶）、11 张卡 T 型纸偶悟空 + stride 步态 + 点击地面寻路、**三位纸人（罗刹女/牛魔王/八戒，各 6 卡）+ 点人或按 E 弹纸片对话**，`?test` 下印三张测试卡 | `index.html`（`scene.js?v=37`）/ `scene.js` 20858 B（含第 36 轮地面印花 + 第 37 轮 NPC 名牌与走近说话）/ `wukong.js` 11581 B（238 行）/ `people.js` 12226 B（303 行，第 48 轮台词按回目改写）/ `README.md`（15 行 spec + 偏差表 + §8 验收表） |
| `scenes/_template/` | **P5-7 提炼的场景模板**：`index.html`（本地 importmap、纸色底、WebGL 兜底）+ `scene.js`（四处「改这里」：PALETTE / `printGround` 地面印花 / T 型纸偶 HERO / `bounds·walkArea·camBox·view`；含 `onStep` 逐帧 steer 与 pointerdown 射线落点）+ `README.md`（复制步骤、改动表、十条验收清单、基线数字、互穿坑） | `index.html` 1724 B / `scene.js` 约 9.6 K / `README.md`；实测 `ready true / cards 7 / buildMs 166 / clips [] / walkPath 3/3` |
| `scenes/shared/` | 纸片 UI 与对话：`paper-ui.css`（纸色卡、双细墨框、`.pd-tag` 名牌）、`dialog.js`（逐字、Enter/空格翻页、Esc 收起） | `paper-ui.css` 5190 B / `dialog.js` 4326 B（第 48 轮徽标可配） |
| `scripts/papercraft/` | 纸模配套工具（原样取自 skill）：`capture.py` / `measure.py` / `ab_sheet.py` / `paper_textures.py`，P5-2 起接入验收 | — |
| `docs/papercraft-skill/` | skill 参考资料副本：`SKILL.md` + `references/` 15 篇（材料定律、光、结构、动效、格式等），供 P5-2~P5-5 查阅 | 508 K |

## 已实现能力（逐条可验）

1. **时间线**：底部回目刻度 0→100% 扫描，拖动/点击/空格自动巡礼（2500 ms 一站），路线分「已行（朱砂实线）/ 未行（淡朱砂虚线）/ 归途（上拱）」三段生长。
2. **站点**：48 站（前传 5 + 西行 43），图钉反缩放保持屏幕尺寸，点选 → `diveTo` 放大居中，右详情卡展开回目、现代地名、标签、情节、引句与出处、此站之难、前后站翻页。
3. **八十一难**：9×9 难格，已渡朱砂、当前金框，进度条 + 已渡计数；难名悬挂到对应站点，`stationByNan` 反查。
4. **玄奘实路**：23 点真实西行线叠加对照，与小说路线在葱岭以西西分道。
5. **前传**：花果山 · 灵台方寸山 · 东海龙宫 · 幽冥界 · 天庭 五站虚线轨迹，可开关。
6. **搜索**：站名/别名/今地名/妖怪/回目名/难名，外加**回目号直达**（`27`、`第27回`、`第二十七回` 均认，`cnToNum` 转汉字数字，`stationByChapter` 按 `chapter` 区间反查，等距取靠后一站；该回无独立站点时提示「最近为某站」，越界给 1–100 提示），最多 8 条命中，回车跳站。
7. **深链**：`#s=<order>`、`&real=1`、`&pro=0` 可分享定位。
8. **键盘**：← → 换站、空格播放、/ 聚焦搜索、Esc 关闭层。
9. **响应式**：`U = clamp(0.82, 1.9, min(W/1340, H/800))` 写进 `--u`，全部尺寸随视口缩放；≤900 px 详情卡改横铺底部条并**默认收起**（只留回目 + 站名 73–78px，卡内「展开」升到 40vh，卡头 sticky 常驻）；≤620 px 再收紧（隐藏印章标题、工具栏横滚、展开态 34vh），下钻焦距 k=1.55 且抬到 y=236。
10. **标签避让**：图钉方框（`pinR = 7.2 * U`）先占位当障碍，12 个候选位贪心试放，全撞才隐藏，选中站强制显示。图钉障碍与标签障碍**分两个数组**，选中站只清标签框；`text-anchor` 必须用行内样式写（CSS 里有 `.pin-label { text-anchor: middle }`）。选中站走**两趟**：第一趟既不压图钉也不压标签，找不到才退到第二趟（允许压标签、永不允许压图钉 —— 图钉是唯一可点的靶心）。每趟还要过两道额外关：候选位必须**完整落在视口内**（四边各留 4px），且不能落进 7 处**浮层面板**（`.masthead` / `.toolbar` / `.search` / `.chars` / `.legend` / `#detail` / `.timeline`）。
11. **人物行迹**：图例上方「随行」一条 5 个按钮（唐僧 / 悟空 / 白龙马 / 八戒 / 沙僧）。点选后队伍外站点淡出（`.pin.off` 0.22、标签 0.16），自入队站起画石绿实线到灵山；悟空额外带前传五站虚线（`.route-char.pro`）；再点同一人取消。`characters` 只记可考入队站（14 / 15 / 19 / 22 回），不逐站标在场人物。深链 `&c=<id>` 可分享。
12. **海纹**：32 簇波浪线（黄海·东海 5 / 南海 10 / 孟加拉湾 8 / 阿拉伯海 5 / 补充 4），每簇两行 `q` 弧；弧宽与行距按序号微抖动避免排成网点。坐标经 `d3.geoContains` 对 Natural Earth 陆地轮廓逐点校验，全部落在水面上（校验法见 `docs/ITERATIONS/008-sea-marks-denser.md`）。

## 已知问题（实测数据）

- **手机横屏（≤480 高）已让开，但仍挤**：640×360 下五个浮层不再重叠、连续地图带 52px、可见标签 14（改前 8、且随行条压住卡片）。52px 仍是「一屏半条街」的量，搜索框并进工具栏才能再挤出一段（候选）。
- **矮屏「八十一难」抽屉：可用（第 27 轮实测纠正）**。可滚的是内部的 `.drawer-body`，而且有**两份**——`document.querySelector(".drawer-body")` 取到的是行程表那份（`1694/289`），难抽屉另有一份（`#drawer-nan .drawer-body`，`657/289`）；此前两次「矛盾数据」都是量错了容器。改用作用域选择器后 `scrollTop` 0→368、末格 `rect.top` 477→109、`.nan-foot` 停在 263（与末格同屏），`scrollIntoView` + `elementFromPoint` 命中 `BUTTON.nan-cell.last`。第 28 轮又把表头 71→45px，正文 289→315px。

- **标签重叠：已归零（第 2 轮）**。1440×900（`--u`=1.0746）、1200×740（`--u`=0.8955）、390×844（`--u`=0.82）三档实测 `overlapPairs=0`、`pinBite=0`，48 个标签全可见；放大态（`scale(1.85)`，37 在屏）同为 0/0。判据脚本见 `docs/ITERATIONS/002-label-overlap-zero.md`。
- **窄屏隐藏标签**：390 宽 k=1（全图）时 48 站挤在约 60 px 带内，只有 26 个标签能放下，其余隐藏。这是取舍不是 bug；下钻到 k=1.55 后当前站与周边站可读。
- **窄屏详情卡与时间轴重叠：已归零（第 5 轮）**。620px 断点下 `.detail` `bottom` 92→124px、`.timeline` 高 118→100px；390×844 实测卡底 720、时间轴从 744 起，间隙 24 px，滚到底「此站之难」与 `←/→` 翻页按钮完整落在卡内。1440 / 800 / 620 三档 `gap` 分别为 0 / 12 / 24，均无重叠。
- **无逐站在场人物表**：人物只区分「入队先后」，不区分谁在哪一站离队/单独行动（如悟空三次被逐回花果山）。要做这一层需 48 站 × 多人的可考依据，属新条目，未做。
- **可访问性（第 6 / 9 / 13 轮）**：图钉有 `role="button"`/`aria-label`，Tab 按叙事顺序聚焦、Enter 与空格选中、焦点环为朱砂双环；`tabindex` 走 roving（全图只 1 个 Tab 落点，落在当前站），当前站带 `aria-current="true"` 且换站后焦点跟随；「随行」五个按钮带 `aria-pressed`。未跑真实读屏器（NVDA / VoiceOver），标为待核。
- **选中站标签压邻站图钉：已归零（第 7 轮）**。`declutter()` 把 `hits()` 拆成 `pinHit` / `labelHit`，选中站两趟放置（第一趟全躲，第二趟才允许压标签、永不压图钉）。1440×900 / 1200×740 / 390×844 三档逐站遍历 48 站：标签缺失 0、`overlapPairs=0`、`pinBite=0`。复查顺带纠正旧口径：早先 `#s=29` 的 `pinBite=1` 样本是一条 `left=-60` 的**屏外**标签，不在可见区。
- **屏外标签仍占候选位：已归零（第 10 轮）**。候选位改为必须完整落在视口内（四边各留 4px `EDGE`），390 `#s=0` 的 `minLeft` 由 `-15.6` 收到 `6.9`。见 `docs/ITERATIONS/010-label-onscreen-guard.md`。
- **标签被浮层面板压住：已归零（第 11 轮）**。`declutter()` 把 `.masthead` / `.toolbar` / `.search` / `.chars` / `.legend` / `#detail` / `.timeline` 的矩形（外扩 3px）当障碍，第一趟放置躲面板；1440 / 1200 / 390 三档逐站实测 `obscured=0`、`pairs=0`、`offscreen=0`。详见 `docs/ITERATIONS/011-label-avoid-panels.md`（内含「临时短路 `panelHit` 时 `obscured` 立刻变 2」的直接证据，证明障碍确实生效）。踩坑记录：**动画过渡期的 `opacity` 不能用来判断元素是否可见**，`.detail` 刚加 `.open` 时 `opacity` 仍读到 `"0"`，导致面板被误判为不存在。
- **窄屏详情卡默认收起：已做（第 16 轮）**。390×844 点图钉后卡片只露「回目 + 站名」（高 77px，y 642–719），点卡内「展开」或键盘 Enter 才升到 371px；换站、关闭叉、Esc 都把展开状态复位。收起态最大连续可用地图带 220 → 516px、可见标签 11–17 → 31。详见 `docs/ITERATIONS/016-mobile-detail-collapsed.md`。
- **展开态仍占 287px（第 17 轮已压）**：390×844 展开态由 371px 压到 287px（`.detail.expanded { max-height: 34vh }`），可用带 273 → 305px，正文与翻页键在卡内滚、滚到底 `.d-nav` 完整露出。仍未做到「边看图边读情节」，再压会牺牲正文可读性。见 `docs/ITERATIONS/017-mobile-detail-expanded-shorter.md`。
- **620–900 段收起：已做（第 18 轮）**。收起骨架整体上移到 `@media (max-width: 900px)`（那是卡片 `left/right:12px` 横铺的起点），620 断点只把尺寸再收紧一档。640×844 收起态 388 → **73px**、地图可用带 513px、可见标签 12 → **47**；展开态原 46vh（388px），第 22 轮已压到 40vh（338px，卡内可滚）；800×700 收起 73px / 47 标签 / 可用带 369px；390 仍 78 / 31，1200 与 1440 仍是完整卡（`.expand` = `none`）。见 `docs/ITERATIONS/018-sheet-collapse-to-900.md`。
- **621–900 段展开态：已压到 40vh（第 22 轮）**。800×700 展开 322 → **280px**、卡内可滚（`scrollHeight 395 > clientHeight 278`）、`.d-nav` 底 551 ≤ 卡底 570；640×844 388 → 338px；两档的 `.d-head` 均为 `sticky`、滚到底与卡顶差 **1px**、关闭叉可用 `elementFromPoint` 命中（此前 621–900 段卡头不吸顶、按钮会随内容滚走）。1440 卡仍 644px、`.expand` 为 `none`、`.d-head` 为 `static`。遗留：640–900 展开态仍占近半屏，横屏 640×360 未测。见 `docs/ITERATIONS/022-sheet-expanded-40vh-sticky.md`。
- **对比度：徽标已补、格子已补（第 23 / 25 轮）**。文字 `#b03a2e` 对底最差 4.91:1（11px 常规字重需 4.5）；边框 `rgba(176,58,46,.42)` 只有 1.87–1.92:1，提到 `.8` 后最差 3.63:1（需 3:1）。四底色（纸底 / 卡顶渐变 / 卡底渐变 / 吸顶卡头）逐一算过，算法固化为 `scripts/check-contrast.mjs`（改样式不达标即 `exit 1`）。未量观感。全站其它 `.13–.45` 的次要边框已在第 25 轮分级：**没有一条是 A 级**（每个可点控件内都有文字或字形承担识别），故不强制 3:1、也不提亮；同轮把 81 难格子未行数字从 3.03:1 提到 5.84:1。见 `docs/ITERATIONS/023-nanbadge-contrast.md`、`docs/ITERATIONS/025-nan-grid-contrast.md`。
- **收起态难号徽标：已做（第 19 轮）**。收起态站名行右侧显示紧凑难号（`第 47 – 49 难`），展开态自动隐去；390×844 徽标 `[172,688,87,18]` 右界 259 vs 关闭叉左界 343，不交；640×844 徽标右 257 vs 叉 593；前传五站无难号不出徽标。读屏器靠 `h3[aria-label]`（「火焰山，第 47 – 49 难」）听到，未跑真实读屏器标待核。见 `docs/ITERATIONS/019-detail-nan-badge.md`。

## 环境约束（踩过的坑）

- 本项目已是 git 仓库（remote `https://github.com/liudengxing/xiyou-map.git`），回滚仍优先用 U-ID + 前向回退，`git checkout` 只作兜底。
- `ops_bash` 在本机 workspace-write 下必失败（`SetNamedSecurityInfoW failed (Win32 5)`），凡 bash 需按次 `danger-full-access`。
- 预览：`python -m http.server 8123 --bind 127.0.0.1`（后台 job，会吊住），页面 `http://127.0.0.1:8123/`。
- 浏览器 ego-browser 视口固定 2552×1274 不可改，只能靠 `.tmp/frame*.html` 的 iframe 包装造 1440/1200/390 等真实版式；截图用 `bcdp_screenshot({selector:"iframe"})`。
