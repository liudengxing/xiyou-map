# 082 · P2-05 根文档与实际状态一致

## 发现的四处不一致

1. `README.md` 写「`check-all` 会把下面**三条**校验依次跑一遍」，实际已是**五条**（站点 / 海纹 / 对比度 / 省界 / 交付包）；「数据从哪来」里也缺「交付包」这一条。
2. `README.md` 的文件结构只列了三个校验脚本与 `check-all`，缺 `check-china.mjs`、`check-pack.mjs`、`pack-delivery.py`，也没有 `scenes/`、`docs/`、`pic/` 三个目录。
3. `docs/PAPERCRAFT-IMPLEMENTATION.md` 的标题还是「v1 · 待确认」，状态行写着「**设计稿，尚未执行任何安装或搭场景动作**」，而五景早已落地；「不做其它四个场景」也与第 60–63 轮的实际结果相反（实际做的是黑风山、白虎岭、盘丝洞、狮驼岭，原列的大闹天宫 / 通天河落水 / 花果山水帘洞仍未做）。
4. `docs/PLAN.md` 的「改完必做」写「须 OK：**4 项**全通过」；且 `docs/STATE.md` 的「迭代记录」是**乱序**（第 45/46/75/60/59… 交替），按「每轮先读 STATE」的协议读起来会先看到中段。

## 改法

- `README.md`：「三条」→「五条」；新增「交付包」条目（check-pack 比 SHA-256 与 CRC-32、无包 SKIP、重打与负向脚本命令）；文件结构补 `check-china.mjs`、`check-pack.mjs`、`pack-delivery.py`、`scenes/`、`docs/`、`pic/`。
- `docs/PAPERCRAFT-IMPLEMENTATION.md`：标题改「v2 · 已执行」，状态行改成「已执行 + 五景清单 + 共用运行时/共用部件位置 + 对应轮次区间」；「不做其它四个场景」改为已扩展说明（保留原文删除线，不抹历史）。
- `docs/PLAN.md`：「4 项」→「5 项」并列出五项；新增「优化路线图」一句指向 `docs/OPTIMIZATION-ROADMAP.md`。
- `docs/STATE.md`：把「迭代记录」内 36 个「### 第 N 轮」小节按轮次**从新到旧**重排，并在小节首加「（新的在上；第 81 轮为最新）」。

## 验收

- `node scripts/check-all.mjs` → `OK：5 项全通过`（其中 `check-stations.mjs` 仍校验「关于」里的分类数字与站点数据一致）。
- `grep` 复查：`README.md` 无「三条校验」「4 项」残留；`docs/PLAN.md` 无「4 项」；`docs/PAPERCRAFT-IMPLEMENTATION.md` 首屏不再出现「尚未执行」。
- 目录与命令对得上：`scenes/` 下五景目录名 = 站点 id（`huoyan/heifeng/baihu/pansi/shituo`），`scripts/` 下 5 个校验脚本 + 打包脚本 + 负向脚本均存在（README 所列命令逐条实跑通过）。

## 未验证 / 遗留

1. `docs/PAPERCRAFT-IMPLEMENTATION.md` 正文第 3–6 节仍是开工时的设计（例如「第一个场景做火焰山」的时态），按「保留设计原文作对照」处理，不逐句改写；读者以顶部状态行为准。
2. `docs/PLAN.md` 的队列表仍只到 Q16；P1/P2/P3 批次状态在路线图里，两处并存但不合并（合并会打乱历史行号引用）。

## 回滚（前向）

- `U-082-01（回退 U-082-01）`：`README.md` 三条/五条与文件结构恢复旧文（删掉新增的交付包条目）。
- `U-082-02（回退 U-082-02）`：`PAPERCRAFT-IMPLEMENTATION.md` 标题与状态行恢复 v1，删除线说明撤掉。
- `U-082-03（回退 U-082-03）`：`PLAN.md` 4 项恢复、路线图指引删掉。
- `U-082-04（回退 U-082-04）`：`STATE.md` 恢复原顺序（脚本按轮次倒排，反向排序即可复原）。

## 改动文件

- `README.md`、`docs/PLAN.md`、`docs/PAPERCRAFT-IMPLEMENTATION.md`、`docs/STATE.md`
