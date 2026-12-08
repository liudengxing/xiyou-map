import { Plane, Raycaster, Vector2, Vector3 } from 'three';
import { createHarness } from 'papercraft/harness.js';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { createQuest } from '../shared/quest.js?v=1';
import { addHotspots } from '../shared/hotspots.js?v=1';

try {
  const H = createHarness({
    ground: '#ded1b4',
    heroHeight: 3.6,
    view: { pitch: 31, dist: 46, target: [0, 4.5, -6] },
    lens: { fov: 29, focusBand: 0.9, ramp: 0.55, maxBlur: 10 },
    bounds: { x0: -37, x1: 37, z0: -36, z1: 23 },
    walkArea: { x0: -10, x1: 10, z0: -9, z1: 7 },
    camBox: { x0: -1, x1: 1, z0: -5, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  H.printGround(({ g, X, Z, rnd }) => {
    g.fillStyle = 'rgba(151, 120, 79, .28)';
    g.beginPath();
    g.moveTo(X(-2), Z(9));
    g.quadraticCurveTo(X(9), Z(-1), X(3), Z(-10));
    g.lineTo(X(0), Z(-10));
    g.quadraticCurveTo(X(4), Z(-1), X(-5), Z(9));
    g.fill();
    g.fillStyle = 'rgba(78, 81, 55, .36)';
    for (let i = 0; i < 34; i++) {
      const x = (i % 2 ? -1 : 1) * (5 + rnd() * 11);
      const z = -10 + rnd() * 17;
      const size = 3 + rnd() * 11;
      g.fillRect(X(x), Z(z), size, size / 2);
    }
  });

  const rock = (points, x, z, fill, order) => H.popup(points, (P) => {
    P.gradient(fill, '#302f2c');
    P.innerShade('#30271f', { alpha: 0.35, blurPx: 7 });
    P.outline('#e0cca3', { widthPx: 0.10, alpha: 0.6 });
  }, { x, z, order, solid: 0, res: 0.7 });

  rock([[-28, 0], [-28, 6], [-20, 13], [-14, 8], [-7, 12], [4, 8],
    [12, 12], [18, 6], [28, 10], [28, 0]], 0, -23, '#86806d', 1);
  rock([[-12, 0], [-11, 4], [-9, 5], [-8, 10], [-5, 9], [-4, 14],
    [-1, 12], [1, 16], [4, 13], [6, 11], [8, 12], [10, 7], [12, 4], [12, 0]],
  0, -13, '#9a7952', 4);
  rock([[-8, 0], [-7, 7], [-5, 10], [-3, 8], [-2, 5],
    [-3, 1], [-1, 0], [2, 0], [3, 3], [4, 7], [6, 10], [8, 6], [9, 0]],
  0, -11.9, '#a38b60', 6);
  rock([[-4.5, 0], [-4.1, 1.3], [-2.5, 2], [-1.7, 3.4], [-0.4, 3.6],
    [1.6, 3.1], [2.7, 1.6], [4.2, 1.1], [4.5, 0]], 0, -10.7, '#504230', 9);

  H.popup([[-0.8, 0], [0.8, 0], [0.76, 3.3], [-0.78, 3.2]].map(([x, y]) => [x, y + 6.3]), (P) => {
    P.fill('#dcca88');
    P.draw((g) => {
      g.fillStyle = '#852d25';
      g.font = '0.40px serif';
      g.textAlign = 'center';
      '唵嘛呢叭咪吽'.split('').forEach((glyph, i) => {
        g.save();
        g.translate(0, 9.05 - 0.41 * i);
        g.scale(1, -1);
        g.fillText(glyph, 0, 0);
        g.restore();
      });
    });
  }, { x: -1.0, z: -11.5, order: 12, solid: 0, res: 1.5 });

  rock([[-0.9, 0], [-0.75, 1.6], [-0.38, 3], [0.65, 2.65], [0.88, 0]], 6, -4, '#a18b62', 15);

  // 取经路的回望画面，沿近侧山径操作悟空，线索还原揭帖经过。
  const wk = buildWukong(H, { x: 0, z: 3 });
  H.scene.add(wk.handle.pivot);
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);

  const dialog = createDialog();
  const quest = createQuest('看完两界山三处线索', 3, '完成 · 看完悟空拜师的经过（3 / 3）');
  const seen = new Set();
  const clues = [
    { name: '山下的悟空', position: [0, 2.4, -10.4], approach: [0, -8], lines: [
      '山石底下传来喊声。被压在这里的悟空认出了取经人，请他上山揭帖。',
    ] },
    { name: '六字真言帖', position: [-1.0, 9.9, -11.5], approach: [-4.5, -8.4], lines: [
      '三藏登山，向石上的金字帖拜告。揭去真言帖后，山下的悟空终于得以脱身。',
    ] },
    { name: '师徒上路', position: [6, 3.35, -4], approach: [6, -4], lines: [
      '悟空从山下出来，拜三藏为师，跟他踏上西行路。',
    ] },
  ];

  const openClue = (clue) => {
    if (dialog.isOpen()) return;
    destination = null;
    window.__papercraft.steer(null);
    if (!seen.has(clue)) {
      seen.add(clue);
      quest.read();
    }
    dialog.open({ ...clue, role: '两界山 · 心猿归正', badge: '据第14回改写，非原文' });
  };
  const canvas = document.querySelector('canvas');
  const ground = new Plane(new Vector3(0, 1, 0), 0);
  const ray = new Raycaster();
  const pointer = new Vector2();
  const hit = new Vector3();
  let destination = null;
  canvas.addEventListener('click', (ev) => {
    if (dialog.isOpen()) return;
    const rect = canvas.getBoundingClientRect();
    pointer.set((ev.clientX - rect.left) * 2 / rect.width - 1,
      1 - (ev.clientY - rect.top) * 2 / rect.height);
    ray.setFromCamera(pointer, H.camera);
    if (!ray.ray.intersectPlane(ground, hit)) return;
    const { x0, x1, z0, z1 } = H.walkArea;
    destination = [Math.max(x0 + 0.5, Math.min(x1 - 0.5, hit.x)),
      Math.max(z0 + 0.5, Math.min(z1 - 0.5, hit.z))];
  });
  H.onStep(() => {
    if (!destination || !window.__papercraft) return;
    const { x, z } = wk.handle.group.position;
    const dx = destination[0] - x;
    const dz = destination[1] - z;
    if (Math.hypot(dx, dz) < 0.35) {
      destination = null;
      window.__papercraft.steer(null);
    } else {
      window.__papercraft.steer(dx, dz);
    }
  });
  addHotspots(H, dialog, clues.map((clue) => ({ ...clue, open: () => openClue(clue) })));
  document.addEventListener('keydown', (ev) => {
    if (/^(Arrow|Key[WASD]$)/.test(ev.code)) {
      destination = null;
      window.__papercraft.steer(null);
    }
    if (ev.key.toLowerCase() !== 'e' || dialog.isOpen()) return;
    const { x, z } = wk.handle.group.position;
    let closest = null;
    let distance = 4;
    for (const clue of clues) {
      const [cx, cz] = clue.approach;
      const d = Math.hypot(cx - x, cz - z);
      if (d < distance) { closest = clue; distance = d; }
    }
    if (closest) { ev.preventDefault(); openClue(closest); }
  });
  H.start();
  window.__liangjie = { dialogOpen: dialog.isOpen, closeDialog: dialog.close };
} catch (err) {
  window.__boot.fail('module');
  console.error(err);
}
