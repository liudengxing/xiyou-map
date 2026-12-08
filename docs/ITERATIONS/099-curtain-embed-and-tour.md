# 第 99 轮 · 首页进场动画修复 + 新手指引直达大闹天宫

## 起因

用户报：「从首页进去，点进去只能首先看到披风，看不到前面的那个小动画」；并要求「新手指引里面直接指引一下到大闹天宫这个页面」。

## 根因（两个，都实测确认）

第 98 轮把入场动画设计成「披风一边落一边等构建」，前提是「CSS 动画走合成器线程，主线程堵着也照常动」。**这个前提在 iframe 里不成立**：

| 量 | 构建前 | 构建后 |
| --- | --- | --- |
| `performance.now()` | 2255 ms | 19278 ms |
| `document.timeline.currentTime` | 2245 ms | 4051 ms |

17 秒的构建只把动画时间线推进了 1.8 秒 —— 时间线基本是冻住的。加上两条叠加因素，用户看到的第一帧就是披风盖满：

1. **短版判定用了 `sessionStorage`**。`sessionStorage` 同源共享：直接打开过一次天庭页，标记就留下，从首页 iframe 再进来命中 `seen`，走 `xyc-quick`（只有披风）。
2. **首页的宣纸遮罩**（`.scene-veil`，0.58 s，z-index 61）盖在场景弹窗上，把进场动画的开头也遮掉。

## 改法

**幕布改为「先播完、再构建」**：披风盖满之后才放行场景模块，构建多久都无所谓（反正披风已经盖住），揭开仍然等 `__papercraft.ready`。

| 单元 | 文件 | 改动 |
| --- | --- | --- |
| U-099-01 | `scenes/shared/curtain.js` | 新增放行闸：`window.__curtainHold` + `__curtain.whenReleased(fn)`，`cover()` / `drop()` / 跳过 / 不播时放行。短版判定从 `sessionStorage` 改为 `performance.getEntriesByType('navigation')[0].type === 'reload'`（只有刷新当前页才短版）。开场向父页发 `xy-curtain-start`，盖满发 `xy-curtain-covered`。 |
| U-099-02 | `scenes/shared/boot.js` | `start()` 在 `__curtainHold` 为真时先等放行，12 秒超时从放行之后才起算（否则播着动画就被判超时）。没有幕布的页面这个标记是 `undefined`，行为不变。 |
| U-099-03 | `scenes/tianting/index.html` | 场景模块从静态 `<script type="module">` 改为由 `whenReleased` 动态插入；`onerror` 仍接 `__boot.fail('module')`。 |
| U-099-04 | `assets/js/app.js` | 消息通道加 `xy-curtain-start`：立刻撤掉 `.scene-veil` 与 `.opening`，别让宣纸挡在悟空前头。 |
| U-099-05 | `index.html`、`assets/js/app.js`、`assets/css/style.css` | 引导加第 4 步「先看大闹天宫」；`TOUR_KEY` 升到 `xy-tour-2`（老用户会重看一次）；「重看三步引导」改为「重看新手指引」。 |
| U-099-06 | `index.html`、`assets/js/app.js`、`assets/css/style.css` | 按用户要求把末步右下角主按钮本身改成入口：去掉上一版另摆的 `#tour-go` / `data-tour="go"` 按钮，`[data-tour='next']` 在带 `go` 的一步显示「进入大闹天宫纸模」，点击走 `tourClose()` + `openScene('tianting')`；`.tour-btn` 加 `white-space: nowrap` 防窄屏折行。版本号 `app.js?v=106`、`style.css?v=70`。 |

## 实测

**首页 iframe 进场**（1280×800）：

| 时刻 | 画面 |
| --- | --- |
| 0.3 s | 悟空背身红披风 + 两根翎子，从画面下方走上来 |
| 1.5 s | 纸卡翻到正面，回头看屏幕一眼 |
| 2.3 s | 红披风从肩头抖开、落下（此时 `hold` 仍为真，模块未加载） |
| 盖满后 | 放行 → 构建 → `ready` → 揭开 → 幕布移除 |

- 三个动画全部播完：`xyc-walk` 950 / `xyc-look` 2130 / `xyc-drop` 2900
- `veil: false`（遮罩已撤）、`hold: true → false`
- 终态：`state off` / 幕布 DOM 已移除 / 中心 `elementFromPoint` = `CANVAS` / `cards 102` / `clips []` / 无闸门

**其他路径**：

| 路径 | 结果 |
| --- | --- |
| 直接打开 `scenes/tianting/index.html` | `play` → 盖满 → 构建 → 揭开；`cards 100`、`clips []`、幕布已移除 |
| `?test=1` | 立刻放行（`state off`），`cards 92`、`clips []` |
| `?curtain=0` | 不播、立刻放行 |
| 跳过 | `skip()` → `covered`、`hold false`、`cards 100`、`clips []` |
| 窄屏 390×844（首页进） | `ready true`，无闸门 |

**引导**：

| 场景 | 结果 |
| --- | --- |
| 首次直开 | 弹 `1 / 4`，高亮 `.timeline`，主按钮「下一步」，卡片里只有 `skip / prev / next` 三个按钮 |
| 下一步 ×3 | 到 `4 / 4`「先看大闹天宫」，主按钮文案变「进入大闹天宫纸模」，`#tour-go` 已不存在 |
| 末步主按钮 | `nextRect [713,621,110,23]` 在卡片 `[440,518,400,139]` 内、贴 `.tour-acts` 右沿、不折行；点击后引导收起、`scene-modal` 打开、`localStorage["xy-tour-2"]="1"`、标题「天庭 · 大闹天宫（4–7 回）纸模场景 · 示例」 |
| 上一步 | 回到 `3 / 4`，主按钮文案回「下一步」；再下一步又是「进入大闹天宫纸模」 |
| Tab 序 | 末步 `skip / prev / next` |
| Esc | 收起、`.tour-spot` 清零 |
| 「关于」→ 重看 | 回到 `1 / 4` |
| 390×844 | 卡片 `[12,591,366,130]`，底边 721 < 时间轴顶 744，不压轴；主按钮 `[263,686,98,22]` 在卡内、无横向溢出 |

**自动检查**：重打包后 `check-all` 五项全通过（51 文件 / 解压 4,607,427 B / ZIP 1,305,387 B / SHA-256 `2875c104…920458c`）。

## 已知不足

- **披风展开时是一块圆角矩形红板**，边缘是直的。第 98 轮就记过（`clip-path` 形状动画不走合成器，构建期间会卡住），本轮在 2.3 s 定格帧里看得尤其明显。
- 取帧方式：无头 Edge 软件渲染下截图本身要几秒，过程帧必须先用 `getAnimations()` 把时间线 `pause()` + 定 `currentTime` 再截，否则截到的是几秒后的画面。
- 窄屏与 Esc 的首次实测是测法问题（eval 早于 iframe 就绪、CDP 的 key 事件没送到焦点元素），改用合成事件复验通过。

## 前向回滚

1. `scenes/tianting/index.html` 改回 `<script type="module" src="./scene.js?v=6" onerror="…">`，去掉 `curtain.js?v=1`、`boot.js?v=3`；
2. `scenes/shared/curtain.js` 删 `released / waiters / release() / whenReleased / isReload`，`start()` 恢复 `sessionStorage` 判定，去掉两处 `postMessage`；
3. `scenes/shared/boot.js` 删 `if (window.__curtainHold) { setTimeout(start, 120); return; }`；
4. `assets/js/app.js` 删 `xy-curtain-start` 分支、`TOUR_STEPS` 第 4 步与 `next` 分支里的 `st.go` 判定，主按钮文案恢复成「下一步 / 知道了」，`TOUR_KEY` 回 `xy-tour-1`；
5. `index.html` 把「重看新手指引」改回「重看三步引导」、`1 / 4` 回 `1 / 3`；
6. `assets/css/style.css` 删 `.tour-btn` 的 `white-space: nowrap`；
7. 版本号只前进：`curtain.js?v=3`、`boot.js?v=5`、`app.js?v=106`、`style.css?v=70`。
