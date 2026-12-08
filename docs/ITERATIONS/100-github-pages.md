# 第 100 轮 · GitHub Pages 上线与 README 在线入口

## 需求

用户问「项目能不能做成 GitHub Page」，要求若能就生成站点，并在 README 里加入口。经确认走 main、场景路径保持 `/scenes/`、只发布运行所需文件。

## 结论

能，已经上线：**<https://liudengxing.github.io/xiyou-map/>**

站点是纯静态的（three 与 papercraft 都在 `scenes/vendor/`，底图走内联包，运行时无后端、无 CDN），main 上站点子集 4.25 MB，远低于 Pages 的 1 GB 上限，不需要任何构建步骤。

## 关键发现：Jekyll 不发布 `_` 开头的目录

第一次把场景发布成 `_scenes/` 时，Pages 构建显示 `built`，但 `_scenes/baihu/index.html`、甚至另一种写法的路径都 404。逐个实验：

| 实验 | 结果 |
| --- | --- |
| 发布根只有 `_scenes/`（改名自 `scenes/`） | `_scenes/baihu/index.html` 404 |
| 同时放 `_scenes/` 与 `scenes/` 两个新目录 | 只有 `scenes/baihu/index.html` 200，`_scenes/` 仍 404 |
| 再加一个空的 `.nojekyll` | `_smoke/baihu/index.html` 立刻 200 |

也就是说：**加不加 `.nojekyll` 决定 Pages 走不走 Jekyll，而 Jekyll 的产出会把 `_` 开头的文件与目录整个丢掉**（不是只跳过处理 `scenes/index.html` 那种无主页面）。

所以最终做法：场景保持 `scenes/` 原名（`app.js:1303` 的 iframe 路径不用改，`scenes/_template/` 也照样能访问），发布根目录带一个空的 `.nojekyll`。实验用的 `_scenes/`、`_smoke/` 两个目录已从 `gh-pages` 移除。

## 发布流程

1. `gh-pages` 分支由 `scripts/build-pages.mjs` 从 **`origin/main` 的 git 对象**生成到 `_pages/`（已 gitignore），只收 `index.html`、`assets/`、`scenes/`、`pic/`、`README.md`、`.gitignore`，`docs/` 与 `角色详设/` 不上线。
2. 脚本最后自检：主站 `index.html` 与每座场景页的 `src`/`href`/importmap 引用逐个对照磁盘，缺件非零退出。
3. `scenes/shared/boot.js` 在 main 上不存在（它随后续分支加入，场景页却已经引用它），脚本发现 ref 上缺这一项就从工作区补一份，免得线上场景页 404 后连兜底提示都没有。
4. `gh-pages` 以一条**无父提交**的根提交开头（`b18124d`），之后每次生成都叠在它上面；`_pages/` 覆盖进 `gh-pages` 的工作树后提交推送，Pages 自动重新构建。

## 验收

- Pages：`status: built`，`source: gh-pages /`，`build_type: legacy`。
- `/` 200、`/scenes/baihu/index.html` 200、`/scenes/_template/index.html` 200、`/scenes/vendor/three.core.js` 200、`assets/js/app.js` 200。
- `docs/` 与 `角色详设/` 不在发布内容里；`pic/` 下 main 平铺的四张宣传图随站点发布。
- 本地 `check-all` 五项全通过（交付包与仓库一致）。
- 宣传图：`pic/` 拆成 `参考图/`、`宣传图/` 只在工作区，任何分支都没有提交过这两个子目录（`git log --all -- pic/宣传图/*` 为空）。README 顶部那张图仍指平铺路径 `pic/西游时序：取经互动舆图 横屏宣传图.png`，与仓库里的实际位置一致、图片能正常渲染；等 `pic/` 重组真正提交后再改 README 路径。
- 第 100 轮续：README 在宣传图下面加了一枚 shields 徽章按钮（`img.shields.io/badge/…`，朱砂/纸黄配色），点击直达在线版；`main` 已从 `e44fb42` 快进到 `a303f04`（`optimization/roadmap` 是其祖先、0 个反向提交），所以仓库首页显示的就是带按钮的新 README。

## 涉及文件

- `scripts/build-pages.mjs`（新增）
- `README.md`：在线入口、在线版一节、文件结构、宣传图路径
- `.gitignore`：`_pages/`
- 远端 `gh-pages` 分支、仓库 Pages 设置与 Homepage

## 第 100 轮续：线上重建与一个入库坑

- `main` 快进到 `a303f04`（`optimization/roadmap` 是其祖先，0 个反向提交），仓库首页显示带按钮的 README；README 顶图回到平铺路径 `pic/西游时序：取经互动舆图 横屏宣传图.png`（`pic/宣传图/` 只存在于本地工作区，从未入库）。
- `gh-pages` 重建到 `bb1498a`：九座纸模场景（huoyan / heifeng / baihu / pansi / shituo / huaguo / tianting / tongtian / liangjie）全部 200，线上 `app.js`、`data.js`、`style.css`、`paper-party.js` 与 `origin/main` 的 blob 逐字节相同。
- **踩坑**：本机 git 系统配置 `core.autocrlf=true`，发布时「复制进分支工作树 → `git add`」会把 CRLF 转成 LF 入库，`app.js` 从 105660 字节变成 103299 字节，Pages 依然显示 `built`，只能靠对比 blob 才发现。解法：`git hash-object --no-filters` 写对象 + `git update-index --cacheinfo` 建索引，或先给该工作树 `git config core.autocrlf false`。脚本注释里已记录。
- `scenes/haoshan/`：第 96 轮号称新增的号山场景在 `main` 上并不存在（`git ls-tree origin/main -- scenes` 没有它），线上没有它属于一致，不是漏发布。