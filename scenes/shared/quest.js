// 「本场目标」条：五景的探索线索共用这一条，样式在 paper-ui.css 的 .pd-quest（第 84 轮起）。
// 用法：
//   import { createQuest } from '../shared/quest.js?v=1';
//   const q = createQuest('看清黑风洞里的袈裟');          // 单步（total 省略 = 1）
//   const q3 = createQuest('找到洞口的芭蕉扇', 3, '完成 · 三调芭蕉扇已读完（3 / 3）');
//   q.read();   // 记一次发现，满了不再加；重复触发不计数
//   q.count / q.done
//
// 约定：完成状态只在本次访问里有效，不写 localStorage（路线图 P3 系列统一口径）。

export function createQuest(goal, total, doneText) {
  const need = Math.max(1, total || 1);
  const done = doneText || ('完成 · ' + goal + '（' + need + ' / ' + need + '）');
  const el = document.createElement('div');
  el.className = 'pd-quest';
  document.body.appendChild(el);
  let n = 0;

  function paint() {
    const ok = n >= need;
    el.classList.toggle('done', ok);
    if (ok) {
      el.textContent = done;
    } else if (need === 1) {
      el.textContent = '本场目标：' + goal;
    } else {
      el.textContent = '本场目标：' + goal + ' · 已读 ' + n + ' / ' + need;
    }
  }

  paint();

  return {
    el,
    get count() { return n; },
    get done() { return n >= need; },
    read() {
      if (n < need) { n += 1; paint(); }
      return n >= need;
    },
    reset() { n = 0; paint(); },
  };
}
