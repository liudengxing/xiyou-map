# 070 · 批次 1 返工（P1-01 / P1-02 / P1-03a）

验收意见（m10237）：三项均可复测通过，但各有一条返工要求。本轮只修这三条，不改别的。

## P1-01（返工）

**要求**：点难簿第 81 格后，格子要进入「当前」高亮；难簿摘要不能再用去程的灵感大王情节。

**改法**
- `assets/js/data.js` 第 81 难补一句 `note`（归途再渡通天河、老鼋问寿数、经卷尽湿），作为该难自己的摘要来源。
- `assets/js/app.js` `showNanInfo()`：摘要优先取 `hit.note`；并在写 HTML 前把 `.nan-cell` 的 `cur` 类只留当前格。

**实测**（`http://127.0.0.1:8123/index.html?t=…`）

| 点 | hash | 格子 cur | 标题 | 摘要 |
| --- | --- | --- | --- | --- |
| 81 | `#s=47` | `81`（唯一） | 第 81 难 · 通天河遇鼋 | 归途再渡通天河……经卷尽湿 |
| 36 | `#s=24` | `36` | 第 36 难 | 沿用该难原文摘要（去程，未改） |
| 80 | `#s=47` | `80` | 第 80 难 | 沿用该难原文摘要（未改） |

## P1-02（返工）

**要求**：子页「返回舆图」不能指向 `scenes/index.html`；主站嵌入时应关闭弹窗；只禁 WebGL 2 时要先给能力提示，而不是等 12 秒超时。

**改法**
- `scenes/shared/boot.js`：回链用 `new URL("../../index.html", document.currentScript.src)` 由脚本自身位置算，不再依赖相对串；`window.parent !== window` 时改成 `<button class="sg-back-btn">关闭场景</button>`，点击 `parent.postMessage({type:"xy-scene-close"}, location.origin)`。
- `assets/js/app.js`：新增 `initSceneGateChannel()`，校验 `origin` + `type` + `ev.source === sceneIframe.contentWindow` 后 `closeScene()`。
- 能力检测改成 `hasWebGL2()`（`window.WebGL2RenderingContext` + `getContext("webgl2")`），文案写明「three r187 只支持 WebGL 2」。
- `scenes/shared/paper-ui.css` 补 `.scene-gate .sg-back button` 样式。

**实测**
- `file:///…/scenes/huoyan/index.html` → `data-kind="file"`，`.sg-back a` 的 `href` 解析为 `file:///F:/VibeCoding Project/西游记时序图/index.html`（不再落到 `scenes/index.html`），独立页无按钮。
- 主站 `#scene=huoyan` 打开后，在子页执行 `parent.postMessage({type:'xy-scene-close'}, location.origin)` → 300 ms 后 `#scene-modal.hidden true`、`body.scene-open` 撤掉。
- WebGL2 分支**只有代码证据**：需要预加载脚本把 `getContext('webgl2')` 打回 null 才能实机复现，本轮没有做。

## P1-03a（返工）

**要求**：入场时「名牌先于人物可辨」；洞府轮廓仍模糊；景深与中景可读性要到路线图标准。

**改法**
- 名牌：`onStep` 里按距离加 `far` 类（阈值 8 单位），`scenes/shared/paper-ui.css` 加 `.pd-tag.far { opacity: 0 }` 与 0.28s 过渡 —— 远处人物不显示名牌，走近才出现。
- 洞府：整组从 `(22, -18.6…)` 挪到 `(9.6, -2.1)`、`scale 1.35`，并给立面/压边/岩肩加 `solid`；窄屏（`innerWidth < 700`）自动改到 `x 4.8`，否则在 390 宽下会被右框切掉。
- 洞体形制：`caveFace` 加宽到 ±3.0、墨环 1.16 倍、洞顶压边 4.6–5.05、两侧加斜边「岩肩」。
- 镜头：`view.dist 66 → 50`、`pitch 44`、`target [0,1.2,-4.5]`。

**为什么原来模糊**（读数得来，不是猜）：`scenes/vendor/papercraft/harness.js` 的 `PaperPost` 固定 `focusBand 0.3 / maxBlur 18`，焦点跟主角；主角到相机约 29–45 单位，洞府原在 60 单位处，比值 1.35 落在带宽外 → 被当成虚焦。移到 `(9.6, -2.1)` 后到相机 35 单位，与主角比值 1.21 → 落在带内。

**实测**

| 指标 | 改前（1256×774） | 改后（1256×774） | 变化 |
| --- | --- | --- | --- |
| `focusHeight` | 0.541 | 0.673 | +24% |
| `dofSpread` | 5.27 | 5.47 | +4% |
| `flatPct` | 58.4 | 56.4 | 更少平色 |
| `printDetail` | 0.053 | 0.049 | −0.004（噪声级） |
| `localContrast` | 0.064 | 0.065 | +0.001 |
| `barePct` | 68.6 | 68.1 | 略降 |
| WARN | 3 | 3 | 未减少 |

- 洞府屏幕框：改前 `(913,57) 152×123`（贴着地平线）→ 改后 `(838,297) 256×174`，门洞顶 `(978,363)`；390 宽下 `(213,188) 176×127`，完整在框内。
- 入场名牌：1256 与 390 下罗刹女 / 牛魔王 / 猪八戒 三名牌 `opacity 0`（`far`），只有「孙悟空」`0.95`。
- 回归：`cards 175（1256）/ 83（390 取景框内）/ clips [] / buildMs 691`；`place(0,3) → walkPath([[0,-8.8]])` 两条视口都 `reached 1 / blockedBy null`，落点 `(0.00,−8.67)`；`openPerson('luocha') → dialogOpen true`、徽标「据第59–60回改写，非原文」；`closeDialog → false`；`openPerson('bajie')` 后派发 Escape → `false`。
- 390 的 `measure.py` 读数**不可比**：改前那张截图为 492×850，本轮两张是 390×844，重采样到 1600 后 `toothRms 0.0136 → 0.0047` 主要是分辨率差，不是画面退化。380 档只报几何与名牌，不报这几项。

## 改动文件

`assets/js/data.js`、`assets/js/app.js`、`index.html`、`scenes/shared/boot.js`、`scenes/shared/paper-ui.css`、`scenes/{huoyan,heifeng,baihu,pansi,shituo}/index.html`、`scenes/huoyan/scene.js`、交付包 `dist/` 与 zip、`docs/*`。

## 遗留

1. WebGL2 降级提示只有代码路径证据，没有真机（真浏览器禁 WebGL2）复现。
2. 洞府进了清晰带，但 `printDetail` 仍 0.049（门限 0.06）；景深标准之外还有「印纹密度」这一项没解决。
3. 其余四景的「名牌远景隐去 + 中景地标进清晰带」还没做（本轮只做火焰山试点）。

## 前向回滚

1. 名牌：删 `el.classList.toggle('far', …)` 与 `.pd-tag.far` 两条样式。
2. 洞府：`CAVE_X/CAVE_S` 改回 `x: 22, z: -18.6…-19.9, scale 1.0`，去掉 `solid`。
3. 镜头：`view.dist` 改回 66。
4. 版本号只前进（本轮 `scene.js?v=72`、`people.js?v=5`、`boot.js?v=3`、`paper-ui.css?v=7`、`app.js?v=71`）。

## 验证命令

```
node scripts/check-all.mjs          # 须 OK：5 项全通过
python scripts/papercraft/measure.py .tmp/p70-after-entry-v2.png
```