# 068 · P1-02 五景启动与失败降级

## 现状与复现

双击 `index.html`（`file://`）打开主站，点火焰山站 → 点「进入火焰山纸模场景」：弹窗打开、里面是一块底纸，什么都不发生。
直接双击 `scenes/huoyan/index.html` 也一样。第 66 轮补的 `#fallback` 只在模块**执行到 catch** 时才显示，
遮不住「模块请求被浏览器拦在门外、一行代码都没跑」这一类；而主站这一层当时也没有任何说明。

另外两种失败也没有文案：本地服务在、但 `scene.js` 请求 404 / 被扩展拦；浏览器拿不到 WebGL。

## 改法

1. **子页的静态闸门** `scenes/shared/boot.js`（普通脚本，非 module，不依赖 three/papercraft）：
   - `location.protocol === "file:"` → 「双击打开看不到纸模」；
   - `WebGLRenderingContext` / `getContext("webgl")` 拿不到 → 「纸模场景没能起来 / 这个浏览器拿不到 WebGL」；
   - 每 200 ms 轮询 `window.__papercraft.ready`，12 s 超时 → 「模块开始加载但没就绪」；
   - module 标签上的 `onerror` → `fail("module")`（模块请求失败只在 `<script>` 元素上报 error，不进 `window.onerror`）；
   - 四条文案都带可复制的命令、访问地址与「返回舆图」链接；就绪后闸门不出现（`ok()` 不建节点）。
   - `file://` 下 module 的 `onerror` 会先到，`fail()` 里把非 WebGL 的失败归一为 `file`，用户看到的原因才是「双击打开」。
2. **五个子页接入**：`paper-ui.css?v=5`、`boot.js?v=2` 置于 module 前，module 标签挂 `onerror`。
3. **主站这一层**：`openScene()` 在 `file://` 下不再把 iframe 指向场景（那只会得到一块底纸），改调 `showSceneFileGate()`，
   在 `.scene-frame` 里铺一张纸卡说明同样的事，按钮「返回舆图」直接 `closeScene()`；切场景时标题/aria/frame title 与 Esc 交接沿用第 66 轮。
4. **README**：补一段「五座纸模场景要 HTTP + WebGL」，与「双击即开主站」并列，不再只写一种打开方式。

## 验收（ego，1256×774，`http://127.0.0.1:8123`）

| 路径 | 结果 |
| --- | --- |
| `file://` 主站 → `#s=29` → 进入场景 | 弹窗开、`.scene-gate` 可见、标题「双击打开看不到纸模」、含 `python -m http.server 8123` 命令、iframe 停在 `about:blank`（不白跑一次模块请求） |
| 点闸门「返回舆图」 | 场景收起、`#s=29` 保留、焦点回到「进入火焰山纸模场景」按钮 |
| `file://…/scenes/huoyan/index.html` | 闸门 `data-kind="file"`、标题「双击打开看不到纸模」、`#hint` 隐藏 |
| HTTP 五景（huoyan/heifeng/baihu/pansi/shituo） | `ready true`、`cards 187 / 111 / 108 / 100 / 180`、`clips 0`、闸门节点**不存在** |
| 模块缺失（夹具 `_p102-module.html`） | `data-kind="module"`、标题「纸模场景没能起来」、命令与返回链接在 |
| 无 WebGL（夹具 `_p102-nowebgl.html`） | `data-kind="webgl"`、「这个浏览器拿不到 WebGL 上下文」 |
| HTTP 主站 `#s=29` 进入场景 | iframe `scenes/huoyan/index.html?embed=1`、子页 `ready true / cards 200`、无闸门 |
| 切到 `#s=12` 黑风山 | 标题「黑风山 · 袈裟失窃（16–17 回）」、`aria-label`「黑风山纸模场景」、iframe title 同、无闸门 |
| 子文档派发 `Escape` | 场景收起（HTTP 下 Esc 交接未变） |
| 进入任何场景前 | `performance` 里 `scenes/` 0 条、`three.*` 0 条、`papercraft` 0 条（按需加载未破） |

两个夹具只用于本轮验证，验收后已删除；“无 WebGL”用手写 `WebGLRenderingContext = undefined` 的副本模拟（本机浏览器都有 WebGL）。
命令：`node --check assets/js/app.js`（0）、`node scripts/check-all.mjs`（5 项）。
版本：`app.js?v=70`、`style.css?v=61`、`paper-ui.css?v=5`、`boot.js?v=2`。

## 未验证

- 真实「浏览器没有 WebGL」的环境（本机两个浏览器都有），只验证了降级分支本身。
- 触屏设备上的闸门排版。

## 回滚范围

`U-068-01`（boot.js）、`U-068-02`（五个子页接入与 paper-ui 样式）、`U-068-03`（主站 file:// 闸门与样式）、`U-068-04`（README）。
删掉 boot.js 与五处 `<script src="../shared/boot.js">`、`showSceneFileGate()` 及其调用，即回到「一块底纸」。

## 打包

新增 `scenes/shared/boot.js` 后 `check-all` 先报 `check-pack.mjs` 失败（包内缺这个文件，36→35），把 `scripts/pack-delivery.py` 的白名单补上一行再重打：
**36 文件 / 4,330,232 B 解压 / 1,191,622 B zip / sha256 `139b7adc7e901de42650bf74db652881bdb60a7503cfe5646cdfa77259b74654`**，`校验摘要.md` 的 ZIP、解压、条目数、SHA 四处同步。
包内 `scenes/shared/boot.js` 3632 B。

## 未验证（补）

- 打包产物 `dist/` 下的场景闸门未单独跑一遍（`dist` 与仓库同源，实际发包验收按 P2-06 走）。

