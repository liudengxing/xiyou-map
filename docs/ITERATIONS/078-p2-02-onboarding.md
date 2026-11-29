# 078 · P2-02 首次使用三步引导

## 做了什么

主站第一次打开时弹一张三步引导卡（可跳过），「关于」里留「重看三步引导」。

| 步 | 讲什么 | 高亮 |
| --- | --- | --- |
| 1 | 拖动时间轴看西行（轴按回目排，不按年月） | `.timeline` |
| 2 | 点击站点读回目与难号 | 当前图钉（`.pin.active`） |
| 3 | 五个纸模场景与它们的前置条件（HTTP + WebGL 2） | 当前图钉 |

- `index.html`：`#about` 之前加 `#tour`（`.tour-card` 里 `#tour-num / #tour-title / #tour-body` 与 `skip / prev / next` 三枚按钮）；`#about` 正文加 `#tour-replay`。
- `assets/css/style.css`：`.tour` 定在底部（`bottom: calc(150px*var(--u))`，矮屏 96px）、宽 `min(400px, 100vw - 24px)`、纸底细墨框；`.tour-btn` 三态；`.tour-spot` 朱砂虚线描边。
- `assets/js/app.js`：`TOUR_KEY = "xy-tour-1"`、`TOUR_STEPS`、`tourSeen / tourMarkSeen / tourPaint / tourClose / tourStart / tourStep / bindTour / maybeStartTour`；`init()` 里 `bindTour()`，`loadGeodata().then()` 末尾 `setTimeout(maybeStartTour, 700)`。

## 三个坑

1. `tourStart()` 第一版调了不存在的 `closeModal()` → `ReferenceError`；改成现成的 `toggleAbout(false); closeDrawers();`。
2. **自动弹出一直不触发**：`maybeStartTour` 里判 `location.hash`，但 `init()` 的 `select()` 早已 `writeHash()` 把 `#s=5` 写进地址栏，于是每次都被当成深链跳过。修法是在文件头记 `DEEP_AT_LOAD = !!(hash && /s=|scene=/.test(hash))`，判定只看载入时的 hash。
3. 存储不可用（`Storage.prototype.getItem` 抛错）时 `tourSeen()` 由 `try/catch` 兜住并在本页内存里记；`localStorage` 写失败同样不影响关闭。

## 实测

| 场景 | 结果 |
| --- | --- |
| 首次直开（无 hash） | 3.5 s 后自动弹，`1 / 3`「拖动时间轴看西行」，高亮 `.timeline` |
| 下一步 ×2 | 「点击站点，读回目与难号」→「进一个纸模场景看看」，末步按钮文案「知道了」 |
| 走完三步 | 卡片收起，`localStorage["xy-tour-1"] = "1"` |
| 二次访问 | 不再弹（`hidden true`） |
| Esc | 收起、写标记、`.tour-spot` 清零 |
| 深链 `#s=20` | 不弹、也不写标记 |
| 「关于」→ 重看 | 关于关闭、引导回到第 1 步 |
| 390×844 | 卡片 `[12, 591, 366, 130]`，右侧留 12，不压时间轴（轴顶 744） |
| 1256×774 | 卡片 `[428, 496, 400, 138]` |

键盘：`bindTour` 里 `Tab` 在卡片内循环、`Escape` 收起、按钮拿到焦点；未做「整个页面 focus trap」，因为引导卡不是模态。

## 改动文件

`index.html`、`assets/js/app.js`（`app.js?v=82`）、`assets/css/style.css`（`style.css?v=65`）、`docs/ITERATIONS/078-p2-02-onboarding.md`。

## 遗留

- 引导卡在 640×360 与卡片、抽屉同屏时未逐一复验（窄屏只验了 390×844）。
- 「重看」只从「关于」入口进，未在工具栏单列按钮（路线图未要求）。
- 截图 `.tmp/p202-tour-1.png`、`.tmp/p202-tour-390.png` 观感仍无人肉眼判读。

## 前向回滚

1. `assets/js/app.js` 删除 `TOUR_KEY … maybeStartTour` 整段与 `bindTour()`、`setTimeout(maybeStartTour, 700)`；
2. `index.html` 删 `#tour` 与 `#tour-replay`；
3. `assets/css/style.css` 删 `.tour*` 与 `.btn-line`；
4. 版本号只前进：`app.js?v=83`、`style.css?v=66`。
