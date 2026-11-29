# 069 · P1-03a 火焰山视觉试点（共用拍摄视角与判据）

## 本轮目标

路线图 P1-03a：让火墙、洞府、悟空和主要 NPC 在同一套探索视角下可读；并给其余四景留下可复用的机位与判据。

## 复现（本轮开工时的表现）

`scenes/huoyan/index.html`（HTTP，`python -m http.server 8123`）：
- 主角剪影能被找到，但卡面主色 #56260c / #ae3712 与戈壁 #8c2b22、火墙 #b03a2e 同族；第 64 轮给主角加了浅纸裁切边，三位 NPC 没有，近看时 NPC 的轮廓与地面糊在一起。
- 桌面入场 `measure.py` 3 WARN；挨近 NPC 后 4 WARN（`flatPct 78.4 / printDetail 0.023 / localContrast 0.049 / barePct 81.3`），近景大面积平色。

## 实际改动

| 文件 | 改动 |
| --- | --- |
| `scenes/huoyan/people.js` | 新增 `litCard(paint)`：画完原 `paint` 后 `P.outline(C.face, { widthPx: 2.2, misregPx: [0.6, -0.8], alpha: 0.5 })`；`buildPeople()` 的 `H.popup` 由 `withPrint(c.paint, …)` 改为 `withPrint(litCard(c.paint), …)`。只影响火焰山三位 NPC。 |
| `scenes/huoyan/scene.js` | import 抬 `./people.js?v=5`。 |
| `scenes/huoyan/index.html` | `scene.js?v=66 → 67`。 |

不动共用 `scenes/huoyan/wukong.js`（其余四景也 import 它），不动渲染器，不统一放大角色。

## 共用拍摄视角（其余四景沿用）

| 档位 | 做法 |
| --- | --- |
| 桌面入场 | 默认机位，1256×774，不改 `view` / `target` |
| 桌面接近 NPC | `__papercraft.place(x, z)` 把主角挪到主要 NPC 旁约 2.2 单位处，机位不动；火焰山用 `place(-7.4, -10.4)`（罗刹女在 −9.2 / −12.0） |
| 窄屏入场 | CDP `Emulation.setDeviceMetricsOverride` 设 390×844，机位不动；截完 `Emulation.clearDeviceMetricsOverride` |

## 共用判据（其余四景逐条对照）

1. 主角投影高 ≥ 70 px 且占画面高 ≥ 9%；
2. NPC 卡面「边界亮边比」≥ 60%（沿不透明边界 2 px 内、亮度 > 0.62 的像素占比）；
3. 名牌互不覆盖别人锚点：把每个 NPC 的 hinge 世界坐标投影成屏幕点，检查是否有别的名牌矩形盖住它（`crossHits` 必须为空）；
4. `measure.py --compact` 的 `flatPct / printDetail / localContrast / barePct` 不劣于改前（容差 ±0.02，纸纹随机）；
5. `ready true`、`clips []`、`cards` 在 100–250、`buildMs < 5000`。

## 验收证据（ego，Chromium，1256×774；窄屏 390×844）

| 项 | 改前 | 改后 |
| --- | --- | --- |
| 入场 `measure.py` | `printDetail 0.053 / localContrast 0.064 / flatPct 58.4 / barePct 68.6`，3 WARN | `0.053 / 0.063 / 58.8 / 68.6`，3 WARN |
| 接近罗刹女 | `0.023 / 0.049 / 78.4 / 81.3`，4 WARN | `0.023 / 0.049 / 78.4 / 81.6`，4 WARN |
| 窄屏入场（390×844） | 未拍（改前版本未留 390 帧） | `0.02 / 0.044 / 82.5 / 86.3`，4 WARN |
| 罗刹女卡面（160×296） | — | 不透明 47,360 px；边界像素 1,808 px 中亮度 > 0.62 的 1,333 px（**73.7%**） |
| 主角投影 | — | 79 px，占画面高 9.3%（脚 403 / 头 325） |
| 名牌不挡 | — | 罗刹女 (254,354)、牛魔王 (381,312)、猪八戒 (660,448) 三个锚点都没有被别人的名牌盖住（`crossHits []`） |

全幅指标几乎不动，是**因为 NPC 只占画面 1% 左右**——这与第 50 轮「18 张人物卡推不动全幅 `printDetail`」是同一件事。所以本轮的判据落在「卡面」与「投影」两个尺度上，而不是全幅。

## 回归

- 入场 `ready true / cards 187 / clips [] / buildMs 737`；`?t` 重载后 `cards 187`。
- 移动：`place(0,3)` → `walkPath([[0,-8.8]])` → 落点 `(0.00, -8.67)`，未被纸件挡住。
- 靠近触发：`place(-8.4,-10.6)` 后 `__huoyan.dialogOpen() === true`、`.paper-dialog.hidden === false`。
- Esc：派发 `keydown Escape` → `dialogOpen() false`、`.paper-dialog.hidden true`。
- 五景未受影响（只改 `people.js` 与 `scene.js` 的 import 与版本号）。
- `node --input-type=module --check < scenes/huoyan/people.js` → OK。

## 未验证

- 观感（裁切边是否真的更好看）需要人眼；本会话截图只回元数据，我只量到了像素与占比。
- 窄屏「改前」帧没留，故窄屏前后不可对比，只记了改后读数。
- 其余四景的真机（无 WebGL）环境同 P1-02 的未验证项。

## 遗留

1. 近景 `flatPct 78.4` / `barePct 81.3` 仍偏高：火墙与戈壁都是大块平色纸，要再降得靠「近景加第二层碎片纸」而不是给 NPC 加边——留给 P1-03b 起逐景处理。
2. NPC 裁切边的颜色用了 `C.face`（面容色），若以后给 NPC 换冷色衣装，需要改成与衣装同族的浅色。
3. 判据 1 的 70 px 门限是按 1256×774 定的；390×844 下主角会更大，窄屏只记读数不套门限。

## 回滚

1. `git revert <本轮提交>`；2. 或手工把 `people.js` 的 `withPrint(litCard(c.paint), …)` 改回 `withPrint(c.paint, …)`、删掉 `litCard` 定义；3. `scene.js` 的 import 回 `people.js?v=4`、`index.html` 回 `scene.js?v=66`。
