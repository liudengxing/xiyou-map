# 090 · Codex 统一验收后的五项返工

> 回退单元：U-090-01 … U-090-06。前向回退只写新编号，不删历史。
> 触发：Codex 统一验收（`3a26d28`）整体通过，列五项返工；用户要求「先返工，再发布」。

## 为什么做

验收把「能跑通」升级成「能交付」：五景探索任务的流程、重复计数、窄屏入场都过了，剩下的问题集中在四类——
看得出（三景主角糊）、切得干净（搜索高亮残留）、拿得到键盘（焦点在主站时 Esc/Tab 断掉）、查得出缺件（包内少文件仍报通过）。
第五项是说明与版本没跟上代码事实（WebGL 1 → 2、`data.js` 未抬版）。

## 做了什么

### ① 三景主角虚化（U-090-01）

- 根因不在 `wukong.js` 的卡面，而在景深：`scenes/vendor/papercraft/harness.js:467` 的 `PaperPost(..., { focusBand: 0.3, ramp: 0.3, maxBlur: 18, ...lens })`，`harness.js:710-714` 里 `if (focusAt) post.focus.copy(focusAt); else if (focus && !moved) post.focus.set(...focus); else { …跟随主角… }`。三景给了 `focus: [0, ·, -12/-11/-14]`（对准中景地标），主角站在 `z = 3`，正好落进虚化带；盘丝洞与火焰山没给 `focus`，所以一直清楚。
- 改法（三景一致，**不动 harness**）：删掉场景里的 `focus:` 行、留注释说明原因；`lens: { fov: 28, focusBand: 0.9, ramp: 0.55, maxBlur: 12 }` —— `lens` 会 `...lens` 展开进 post 选项，所以调参放在场景侧。
- 中间试过两版都不合格：只删 `focus`（主角清楚、地标崩）；只把 `maxBlur` 压到 9（地标边缘能量只剩原来四分之一）。最后靠放宽 `focusBand`（0.3 → 0.9）把「阶梯式判虚」变成缓坡，两端同时保住。
- 版本：`scenes/heifeng/scene.js?v=13`、`scenes/baihu/scene.js?v=9`、`scenes/shituo/scene.js?v=10`；`pansi` 未动。

### ② 搜索高亮残留（U-090-02）

- 根因：`assets/js/app.js` 的 `doSearch()` 里，回目分支（`第99回` 这类）只把 `S.searchOrders` 置 `null`，**没有调 `declutter()`**，`.pinlabel.hit` 留在 DOM 上；再清空输入时空串分支又判断 `S.searchOrders` 已为 null，跳过重绘 —— 于是残余一直挂到刷新。
- 改法：回目分支改成 `{ S.searchOrders = null; declutter(); }` 并写注释；空串分支的判断保持不变（本来就该重绘）。

### ③ 跨 iframe 的 Esc 与 Tab（U-090-03）

- 根因一：主文档 keydown 遇到「子页对话开着」只 `return`，既不收对话也不关幕 —— 因为这一下键盘根本没进子文档（焦点在主站「关闭场景」按钮上）。
- 改法：`ev.preventDefault(); apiIn.closeDialog();`（生产钩子就有 `closeDialog`）。
- 根因二：正向 Tab 从关闭按钮离开后落到主文档 `BODY`（iframe 抢不到焦点），继续 Tab 会离开页面。
- 改法：同层加 `else if (ev.key === "Tab")` 自己排焦点序：正常时 `#scene-close → iframe`，iframe 上 `Shift+Tab` 回关闭按钮；`file://` 降级时在「返回舆图 ⇄ 关闭」间来回。另有 `sceneFocusGuard()` 250ms 轮询兜底 —— 只兜 `document.body` / `document.documentElement`，**不能把 iframe 算进去**（iframe 本身是「键盘已交给场景」的正常状态）。先试过 `focusout` 监听，无效：焦点从 iframe 落回主文档 body 不触发焦点事件。
- 版本：`app.js?v=92 → 96`（逐版修：92 搜索、93 Esc/Tab、94-96 焦点兜底迭代）。

### ④ 必需文件清单（U-090-04）

- 根因：`check-pack.mjs` 只比「dist 与仓库同名文件」和「zip 与 dist 同名条目」，两边同时缺同一个文件时无从对照。
- 改法：新增 `scripts/pack-manifest.json`（36 项运行文件，打包与校验共用一份）；`pack-delivery.py` 改为读清单（去掉内联 `FILES`）；`check-pack.mjs` 新增「0. 必需文件清单」段，仓库 / dist / zip 三处各查一遍，`1b.` 段另查 dist 是否有清单外的文件。
- 负向：`check-pack-negative.py` 新增 `case_missing_required_file()`（复制包 → 删 `dist/scenes/shared/quest.js` → 重写 zip 去掉条目），断言命中「缺必需文件」。

### ⑤ 说明文案与版本（U-090-05）

- `README.md`：「五座纸模场景要 HTTP + WebGL」→「HTTP + WebGL 2」；「浏览器没有 WebGL 时…」→「没有 WebGL 2 时…」。
- 包内 README 模板（`scripts/pack-delivery.py`）：「场景需要 WebGL；…」→「场景需要 WebGL 2（three r187 只支持 WebGL 2）；浏览器不支持时场景区给出降级提示，舆图部分不受影响。」
- 入口版本：`data.js?v=56 → 57`（`89d46cf` 之后一直没抬过，属于该抬没抬）、`app.js?v=96`、`style.css?v=66`。

## 验收

| 项 | 证据 | 结果 |
| --- | --- | --- |
| ① 主角清晰度（Pillow `FIND_EDGES` 均值，1256×774 入场帧） | 黑风山主角 6.4 → 31.2，洞口 28.0 → 29.6，中景 21.1 → 23.3，远景 10.3 → 14.9；白虎岭主角 6.8 → 33.7，地标 27.2 → 28.9；狮驼岭主角 6.0 → 30.2，地标 34.3 → 32.3（略降，属虚化解除后纸纹更实的可接受量）；参照盘丝洞主角 32.6 | 通过 |
| ② 搜索 | 包内：搜「通天河」`.pinlabel.hit` 2 → 搜「第99回」0 → 清空 0 | 通过 |
| ③ 焦点 | 包内：焦点在 `#scene-close` 按 Esc 直接关幕、`hash #s=5`、焦点回「长安，西行第 1 站，第 12 – 13 回」；Tab 在关闭按钮与 iframe 间循环、不落 body；子页对话开着时（焦点在主站）Esc 先收对话 | 通过 |
| ④ 清单 | `check-pack-negative.py`：6/6 命中（第 6 例正是「dist 与 zip 同时缺 quest.js」），干净包对照通过 | 通过 |
| ⑤ 包与说明 | 重打 37 文件 / 解压 4,380,914 B / ZIP 1,208,952 B / SHA-256 `6cedb05d34fd436d49cbf278957b2d7832e80154a212d5f417ff17bc330e4731`；`check-all` 5 项全通过 | 通过 |
| 包内五景 | `.tmp/release-check3` + HTTP 8126：火焰山 190 / 黑风山 129 / 白虎岭 126 / 盘丝洞 118 / 狮驼岭 200，全部 `ready true`、`clips 0`、目标条各自 0/N | 通过 |
| 包内双击 | `file://`：48 钉、81 难格、`__XIYOU_GEO` 内联、首次引导自动出现、`#tl-handle` 是 `BUTTON` | 通过 |

截图（仓库内，未随包发布）：`.tmp/rw1-{heifeng,baihu,shituo,pansi}-before.png`、`.tmp/rw1-{heifeng,baihu,shituo}-after.png`、`.tmp/rw1-heifeng-after2.png`、`.tmp/rw1-heifeng-after3.png`。

## 未验证（如实记）

1. 三景「中景地标是否还看得清」只做了边缘能量量化，没有逐帧人眼判读（`read_image`/截图在本机只回元数据，像素不进模型上下文）。
2. 焦点轮询只验了 Chrome/Edge；Safari 对 iframe 聚焦顺序与 `document.activeElement` 的行为未测。
3. 小米真机触屏、iOS `file://`、旧 Android WebView 的 WebGL 2 仍未验（沿用第 89 轮结论）。
4. `check-pack` 的清单只保证「该有的在」，不保证「包能跑」；能跑由解压复验覆盖。

## 回滚（前向）

- `U-090-06（回退 U-090-01）`：三景 `scene.js` 恢复 `focus:` 行与 `lens: { fov: 28 }`，主角回到虚化带。
- `U-090-07（回退 U-090-02）`：`doSearch()` 回目分支恢复为只置 `S.searchOrders = null`。
- `U-090-08（回退 U-090-03）`：主文档 Esc 分支恢复 `return`，去掉 Tab 排序与 `sceneFocusGuard` 轮询。
- `U-090-09（回退 U-090-04）`：`pack-manifest.json` 保留（历史文件不删），`check-pack.mjs` 的清单段可单独移除；负向第 6 例同时移除。
- `U-090-10（回退 U-090-05）`：README 两处与包内模板改回「WebGL」，入口版本回 `data.js?v=56`、`app.js?v=93`（抬版本本身不回退，只改文案时的最小回退面）。