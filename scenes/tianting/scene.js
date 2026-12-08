// 天庭 · 大闹天宫纸模场景（P7-2）
//
// 回目：第四回「官封弼马心何足　名注齐天意未宁」、第五回「乱蟠桃大圣偷丹」、
// 第七回「八卦炉中逃大圣　五行山下定心猿」。
// 开场取第七回灵霄殿外的一幕：王灵官拦殿，雷将从两翼围住悟空。
// 殿、蟠桃园和八卦炉继续作为可独立探索的三处线索。
//
// 台词据第四、五、七回情节改写，非原著原文；徽标写明「据第 4–5 回改写」那一类。

import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#f3e7cd', deep: '#e6dcc4', ochre: '#cfb994', ochreD: '#b19672',
  silk: '#efe9dc', silkD: '#d3cbb8', cloud: '#eae3d2',
  cinnabar: '#b03a2e', vermilion: '#8c2b22', gold: '#b8934a', goldD: '#96753a',
  jade: '#4a6b5e', azurite: '#3f6b8a', ember: '#c05038', ink: '#2a241c',
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);

const fail = (err) => {
  const box = document.getElementById('fallback');
  if (box) {
    box.hidden = false;
    box.textContent = '纸模场景起不来（' + (err && err.message ? err.message : err) + '）：换一个支持 WebGL 2 的浏览器，或在主站里继续看舆图。';
  }
  window.__ttErr = String((err && err.stack) || err);
  console.error(err);
};

try {
  const courtyard = { x: 0, z: -2.6 };
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 34, dist: 55, target: [0, 2.0, -7] },
    lens: { fov: 28, focusBand: 0.82, ramp: 0.56, maxBlur: 11 },
    bounds: { x0: -54, x1: 54, z0: -46, z1: 32 },
    walkArea: { x0: -12, x1: 12, z0: -14, z1: 6 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [courtyard.x, courtyard.z],
    play: true,
  });

  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
  }

  // ---- 地面：这一层是云，不是土 ------------------------------------------------
  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    d.washes([C.deep, C.cloud], {
      scales: [[130, 240, 620, 0.13], [300, 80, 190, 0.08], [720, 14, 36, 0.05]],
    });

    // 云纹：一串连着一串的卷勾，越远越密
    g.lineWidth = 2.2;
    for (let i = 0; i < 260; i++) {
      const x = X(-44 + rnd() * 88);
      const z = Z(-30 + rnd() * 58);
      const r = (0.8 + rnd() * 2.6) * ppu;
      g.strokeStyle = rnd() < 0.4 ? 'rgba(74,107,94,0.18)' : 'rgba(42,36,28,0.14)';
      g.beginPath();
      g.ellipse(x, z, r, r * 0.52, 0, Math.PI * 0.15, Math.PI * 1.35);
      g.stroke();
    }

    // 云头压出的浅坑
    for (let i = 0; i < 120; i++) {
      const x = X(-40 + rnd() * 80);
      const z = Z(-26 + rnd() * 50);
      const r = (0.6 + rnd() * 1.8) * ppu;
      g.fillStyle = 'rgba(211,203,184,' + (0.18 + rnd() * 0.26).toFixed(2) + ')';
      g.beginPath();
      g.ellipse(x, z, r, r * 0.62, rnd() * 3.14, 0, 6.2832);
      g.fill();
    }
  });

  // ---- 远山：三层云山 ----------------------------------------------------------
  const ridge = (pts, fill, z, order, res) => H.popup(pts, (P) => {
    P.fill(fill);
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 9 });
  }, { x: 0, z, scale: 1, res: res || 0.5, order });

  const cloudHill = (w, h, n) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      p.push([-w + t * w * 2, h * (0.36 + 0.64 * Math.abs(Math.sin(t * Math.PI * 2.2 + 0.4)))]);
    }
    p.push([w, 0], [-w, 0]);
    return p;
  };
  ridge(cloudHill(52, 15, 22), C.ochreD, -40, 2, 0.45);
  ridge(cloudHill(42, 11, 18), C.jade, -33, 3, 0.45);
  ridge(cloudHill(32, 8, 14), C.silkD, -27, 4, 0.55);

  // ---- 灵霄殿：台基、朱柱、金匾 ------------------------------------------------
  const HALL_Z = -18.5;
  H.popup([[-10, 0], [-9.2, 1.0], [9.2, 1.0], [10, 0]], withPrint((P) => {
    P.fill(C.silkD);
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 8 });
    P.g.strokeStyle = 'rgba(42,36,28,0.35)';
    P.g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = P.box.y0 + P.box.h * (0.2 + i * 0.26);
      P.g.beginPath();
      P.g.moveTo(P.box.x0 + 6, y);
      P.g.lineTo(P.box.x1 - 6, y);
      P.g.stroke();
    }
  }, C, 'wall'), { x: 0, z: HALL_Z + 1.6, scale: 1, res: 0.8, order: 6 });

  // 台阶
  for (let i = 0; i < 3; i++) {
    H.popup([[-3.4 + i * 0.24, 0], [3.4 - i * 0.24, 0], [3.4 - i * 0.24, 0.3], [-3.4 + i * 0.24, 0.3]], (P) => {
      P.fill(i % 2 ? C.silk : C.silkD);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
    }, { x: 0, z: HALL_Z + 2.2 - i * 0.42, scale: 1, res: 0.9, order: 7 + i });
  }

  // 殿身：白墙、朱柱
  H.popup([[-9.4, 0], [-9.4, 7.4], [9.4, 7.4], [9.4, 0]], (P) => {
    P.fill(C.silk);
    P.innerShade(C.k || C.ink, { alpha: 0.18, blurPx: 10 });
    // 门窗：三间格子
    P.g.strokeStyle = 'rgba(42,36,28,0.4)';
    P.g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const x0 = P.box.x0 + P.box.w * (0.16 + i * 0.26);
      const x1 = x0 + P.box.w * 0.18;
      P.g.strokeRect(x0, P.box.y0 + P.box.h * 0.16, x1 - x0, P.box.h * 0.62);
      for (let k = 1; k < 4; k++) {
        const y = P.box.y0 + P.box.h * (0.16 + k * 0.155);
        P.g.beginPath();
        P.g.moveTo(x0, y);
        P.g.lineTo(x1, y);
        P.g.stroke();
      }
    }
  }, { x: 0, z: HALL_Z, scale: 1, res: 0.85, order: 10 });

  // 朱柱（六根，前两根粗写）
  const column = (x, z, w, h, order) => H.popup([[-w, 0], [-w, h], [w, h], [w, 0]], (P) => {
    P.fill(C.cinnabar);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 7 });
    P.g.fillStyle = 'rgba(184,147,74,0.8)';
    P.g.fillRect(P.box.x0, P.box.y1 - 6, P.box.w, 6);
  }, { x, z, scale: 1, res: 1.0, order });

  column(-7.6, HALL_Z + 0.5, 0.34, 7.0, 12);
  column(7.6, HALL_Z + 0.5, 0.34, 7.0, 13);
  column(-3.0, HALL_Z + 0.5, 0.22, 6.6, 14);
  column(3.0, HALL_Z + 0.5, 0.22, 6.6, 15);

  // 两道上翘的屋檐以金线分层，让殿前的对峙有清楚的背景轮廓。
  const roof = [[-11.2, 8.0], [-9.6, 8.05], [-7.9, 9.0], [-5.2, 10.2],
    [0, 10.7], [5.2, 10.2], [7.9, 9.0], [9.6, 8.05], [11.2, 8.0],
    [10.2, 7.37], [6.6, 7.02], [0, 6.86], [-6.6, 7.02], [-10.2, 7.37]];
  for (const [scale, offset, depth, fill] of [[0.73, 4.4, -0.15, '#3d4551'], [1, 0, 0.72, '#253744']]) {
    H.popup(roof.map(([x, y]) => [x * scale, y * scale + offset]), (P) => {
      P.fill(fill);
      P.outline('#b98f51', { widthPx: 0.16, alpha: 0.85 });
    }, { x: 0, z: HALL_Z + depth, yaw: 0, res: 0.8, order: 16 });
  }

  // 金匾「齐天」的位置只给一块金底与两道墨线，不写字
  const hallHinge = H.popup([[-2.6, 0], [-2.6, 1.5], [2.6, 1.5], [2.6, 0]], (P) => {
    P.fill(C.gold);
    P.innerShade(C.goldD, { alpha: 0.4, blurPx: 6 });
    P.g.strokeStyle = 'rgba(42,36,28,0.6)';
    P.g.lineWidth = 3;
    P.g.strokeRect(P.box.x0 + 4, P.box.y0 + 4, P.box.w - 8, P.box.h - 8);
    P.g.fillStyle = 'rgba(42,36,28,0.72)';
    for (let i = 0; i < 2; i++) {
      P.g.fillRect(P.box.x0 + P.box.w * (0.3 + i * 0.3), P.box.y0 + P.box.h * 0.34, P.box.w * 0.16, P.box.h * 0.34);
    }
  }, { x: 0, z: HALL_Z - 0.1, scale: 1, res: 1.1, order: 17 });

  // ---- 蟠桃园：三株树，果压枝低 ------------------------------------------------
  const PEACH = { x: -9.4, y: 3.0, z: -12.4 };
  const trunkPts = [[-0.34, 0], [-0.24, 2.4], [-0.06, 3.4], [0.12, 3.2], [0.24, 2.2], [0.32, 0]];
  const crownPts = (r) => {
    const p = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const rr = r * (0.7 + ((i * 5) % 5) / 14);
      p.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.66]);
    }
    return p;
  };
  const peachTree = (x, z, s, order, detailed) => {
    H.popup(trunkPts, withPrint((P) => {
      P.fill(C.ochreD);
      P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
    }, C, 'hide'), { x, z, scale: s, res: 0.8, order, solid: 0.18 });
    return H.popup(crownPts(1.7), withPrint((P) => {
      P.fill(C.jade);
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
      if (detailed) {
        // 桃子：七八颗压在叶间
        P.g.fillStyle = C.cinnabar;
        for (let i = 0; i < 8; i++) {
          const px = P.box.x0 + P.box.w * (0.18 + (i % 4) * 0.2);
          const py = P.box.y0 + P.box.h * (0.32 + Math.floor(i / 4) * 0.26);
          P.g.beginPath();
          P.g.ellipse(px, py, 7, 8.4, 0.2, 0, 6.2832);
          P.g.fill();
          P.g.strokeStyle = 'rgba(42,36,28,0.4)';
          P.g.lineWidth = 1.6;
          P.g.beginPath();
          P.g.moveTo(px, py - 7);
          P.g.lineTo(px + 2, py - 11);
          P.g.stroke();
        }
      }
    }, C, 'wall'), { x, z: z - 0.14, scale: s, res: detailed ? 1.2 : 0.8, order: order + 1, solid: 0 });
  };
  const peachHinge = peachTree(PEACH.x, PEACH.z, 1.35, 22, true);
  peachTree(-5.2, -14.4, 1.1, 24, false);
  peachTree(-12.0, -9.0, 0.95, 26, false);

  // 园门：一道矮栏
  H.popup([[-6.4, 0], [-6.4, 1.1], [-2.4, 1.1], [-2.4, 0]], (P) => {
    P.fill(C.goldD);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
  }, { x: 0, z: -10.2, scale: 1, res: 0.8, order: 21 });

  // ---- 八卦炉 ------------------------------------------------------------------
  const FURNACE = { x: 9.0, y: 2.2, z: -11.2 };
  H.popup([[-1.9, 0], [-1.5, 2.4], [1.5, 2.4], [1.9, 0]], withPrint((P) => {
    P.fill(C.ink);
    P.innerShade(C.goldD, { alpha: 0.22, blurPx: 6 });
    // 八卦：八道短划绕着炉腹
    P.g.strokeStyle = 'rgba(184,147,74,0.7)';
    P.g.lineWidth = 3;
    const cx = P.box.x0 + P.box.w * 0.5;
    const cy = P.box.y0 + P.box.h * 0.56;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r0 = P.box.w * 0.3, r1 = P.box.w * 0.4;
      P.g.beginPath();
      P.g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.8);
      P.g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8);
      P.g.stroke();
    }
  }, C, 'hide'), { x: FURNACE.x, z: FURNACE.z, scale: 1, res: 1.0, order: 30, solid: 0.2 });

  // 炉盖与丹
  H.popup([[-1.7, 0], [-1.2, 0.6], [1.2, 0.6], [1.7, 0]], (P) => {
    P.fill(C.goldD);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 5 });
  }, { x: FURNACE.x, z: FURNACE.z + 0.1, scale: 1, res: 0.9, order: 31 });

  // 炉口的火：三簇
  const flame = [[-0.5, 0], [-0.3, 0.7], [-0.1, 1.2], [0.06, 0.7], [0.22, 1.05], [0.4, 0.6], [0.55, 0]];
  H.popup(flame, (P) => {
    P.fill(C.ember);
    P.innerShade(C.cinnabar, { alpha: 0.5, blurPx: 6 });
  }, { x: FURNACE.x - 0.2, z: FURNACE.z + 0.9, scale: 1.6, res: 0.9, order: 32, solid: 0, sway: 0.02 });
  H.popup(flame, (P) => {
    P.fill('#d98a2e');
    P.innerShade(C.ember, { alpha: 0.5, blurPx: 5 });
  }, { x: FURNACE.x + 0.9, z: FURNACE.z + 0.95, scale: 1.15, res: 0.9, order: 33, solid: 0, sway: 0.026 });

  const furnaceHinge = H.popup([[0, 0], [0.8, 0.2], [1.0, 0.9], [0.4, 1.1], [-0.4, 1.1], [-1.0, 0.9], [-0.8, 0.2]], (P) => {
    P.fill(C.gold);
    P.innerShade(C.goldD, { alpha: 0.5, blurPx: 8 });
  }, { x: FURNACE.x, z: FURNACE.z + 1.5, scale: 1.2, res: 1.4, order: 34, solid: 0 });

  // ---- 云头、旗、灯 ------------------------------------------------------------
  const cloudPuff = [[-1.8, 0], [-1.5, 0.9], [-0.7, 1.4], [0.2, 1.2], [1.0, 1.5], [1.7, 0.8], [1.8, 0]];
  let cs = 0;
  [[-11.6, 2.4], [11.6, 1.6], [-8.4, -2.0], [9.4, 3.6], [-2.6, -20.6], [4.6, -20.2], [-9.8, 4.2]].forEach(([x, z]) => {
    H.popup(cloudPuff, withPrint((P) => {
      P.fill(C.cloud);
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 6 });
    }, C, 'wall'), { x, z, scale: 1.2 + (cs % 3) * 0.3, res: 0.8, order: 40 + cs });
    cs++;
  });

  // 两面长幡
  const banner = (x, z, order) => H.popup([[-0.42, 0], [-0.42, 5.2], [0.34, 5.2], [0.5, 4.4], [0.34, 4.2], [0.42, 0]], (P) => {
    P.fill(C.cinnabar);
    P.innerShade(C.vermilion, { alpha: 0.36, blurPx: 6 });
    P.g.fillStyle = 'rgba(184,147,74,0.8)';
    P.g.fillRect(P.box.x0 + 4, P.box.y0 + 6, P.box.w - 8, 5);
  }, { x, z, scale: 1, res: 0.8, order, sway: 0.018 });
  banner(-4.4, HALL_Z + 2.4, 45);
  banner(4.4, HALL_Z + 2.4, 46);

  // 石栏
  let rail = 0;
  [-6, -2, 2, 6].forEach((x) => {
    H.popup([[-0.9, 0], [-0.9, 0.9], [0.9, 0.9], [0.9, 0]], (P) => {
      P.fill(C.silk);
      P.innerShade(C.ink, { alpha: 0.26, blurPx: 5 });
    }, { x, z: 3.4, scale: 1, res: 0.9, order: 50 + rail });
    rail++;
  });

  // ---- 补景：云头、栏板、丹丸 --------------------------------------------------
  // 只印这几件主景，画面会空（实测首发 62 卡），云海里再铺一层云头、殿前补栏板，
  // 炉边撒几粒丹，外围云件用低分辨率纸片。
  let puff = 0;
  for (let i = 0; i < 16; i++) {
    const x = -20 + ((i * 37) % 41);
    const z = -24 + ((i * 23) % 30);
    H.popup(cloudPuff, withPrint((P) => {
      P.fill(i % 3 ? C.cloud : C.silkD);
      P.innerShade(C.ink, { alpha: 0.16, blurPx: 5 });
    }, C, 'wall'), {
      x, z, scale: 0.7 + ((puff * 5) % 7) / 9, res: 0.6, order: 70 + (i % 6),
    });
    puff++;
  }

  let panel = 0;
  [-8, -5.2, -2.6, 2.6, 5.2, 8].forEach((x) => {
    H.popup([[-1.05, 0], [-1.05, 0.62], [1.05, 0.62], [1.05, 0]], (P) => {
      P.fill(C.silk);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
      P.g.strokeStyle = 'rgba(184,147,74,0.7)';
      P.g.lineWidth = 2;
      P.g.strokeRect(P.box.x0 + 3, P.box.y0 + 3, P.box.w - 6, P.box.h - 6);
    }, { x, z: 3.2, scale: 1, res: 0.7, order: 54 + panel });
    panel++;
  });

  // 炉边的丹：三粒金丸落在炉座上
  [[-1.2, -10.4], [0.9, -10.1], [2.1, -10.8]].forEach(([dx, dz], i) => {
    H.popup([[0, 0], [0.26, 0.12], [0.34, 0.36], [0.16, 0.5], [-0.1, 0.44], [-0.26, 0.2]], (P) => {
      P.fill(C.gold);
      P.innerShade(C.goldD, { alpha: 0.5, blurPx: 4 });
    }, { x: FURNACE.x + dx, z: FURNACE.z + dz, scale: 1, res: 1.0, order: 36 + i });
  });

  // 近侧留出口，两翼向中庭收紧。外圈纸将是布景，点击透过纸片落到原来的走动平面。
  const soldier = [[-0.48, 0], [-0.67, 0.82], [-0.82, 1.52], [-0.44, 1.82],
    [-0.29, 1.82], [-0.34, 2.13], [-0.18, 2.37], [0.16, 2.37], [0.33, 2.13],
    [0.25, 1.82], [0.48, 1.82], [0.85, 1.52], [0.66, 0.82], [0.48, 0]];
  const guardPrints = [false, true].map((rear) => H.printed(soldier, (P) => {
      P.fill(rear ? '#49636d' : '#294a60');
      P.outline(C.silkD, { widthPx: 0.07, alpha: 0.72 });
      const { g, box } = P;
      g.fillStyle = rear ? C.goldD : C.gold;
      g.fillRect(box.x0 + box.w * 0.27, box.y0 + box.h * 0.47, box.w * 0.46, 0.10);
      g.fillStyle = C.cinnabar;
      g.fillRect(box.x0 + box.w * 0.39, box.y0 + box.h * 0.12, box.w * 0.22, 0.14);
  }, { res: 0.92 }));
  const guard = (x, z, scale, rear = false) => {
    const inward = x < 0 ? 1 : -1;
    H.popup(soldier, null, { x, z, yaw: inward * 0.35, scale, order: 82, materials: guardPrints[rear ? 1 : 0] });
    H.popup([[0, 0.6], [0.72, 2.65], [0.62, 2.66], [0.95, 3.35], [1.04, 2.61],
      [0.86, 2.63], [0.16, 0.6]].map(([px, py]) => [px * inward, py]),
    (P) => { P.fill(rear ? C.ochreD : C.ink); }, {
      x: x + inward * 0.45, z: z + 0.16, yaw: inward * 0.21, scale, res: 0.65, order: 83,
    });
  };
  for (const side of [-1, 1]) {
    [[4.3, 0.5, 1.32], [5.45, -2.35, 1.35], [5.35, -5.25, 1.27], [4.55, -8, 1.22]]
      .forEach(([x, z, scale]) => guard(x * side, z, scale));
    [[2.6, -10.1], [4.2, -10.7], [6, -9.8], [7.25, -7.4], [7.5, -4.8]]
      .forEach(([x, z]) => guard(x * side, z, 1.02, true));
    H.popup([[-0.08, 0], [0.07, 0], [0.1, 5.15], [-0.08, 5.15]], (P) => { P.fill(C.ink); },
      { x: side * 5.8, z: -6.25, yaw: 0, res: 0.7, order: 84 });
    H.popup([[0, 4.9], [1.8, 4.64], [1.38, 4.13], [1.62, 3.7], [0, 3.9]]
      .map(([x, y]) => [-side * x, y]), (P) => {
      P.fill('#28536c');
      P.outline(C.gold, { widthPx: 0.11, alpha: 0.82 });
    }, { x: side * 5.8, z: -6.19, yaw: 0, res: 1, order: 85 });
  }

  // 王灵官立在殿门与悟空之间，朱甲、金边和独立的斜鞭把他从两翼分出来。
  const marshal = { x: 0.05, z: -8.7 };
  H.popup([[-0.88, 0], [-1, 1.02], [-1.12, 2.25], [-0.52, 2.52], [-0.43, 3.02],
    [-0.64, 3.37], [-0.26, 3.83], [0, 3.62], [0.26, 3.83], [0.64, 3.37],
    [0.43, 3.02], [0.52, 2.52], [1.12, 2.25], [1, 1.02], [0.88, 0]], (P) => {
    P.fill('#721e23');
    P.innerShade(C.ink, { alpha: 0.38, blurPx: 8 });
    P.outline('#e1b970', { widthPx: 0.11, alpha: 0.85 });
  }, { ...marshal, yaw: 0, scale: 1.24, res: 1.4, order: 87 });
  H.popup([[-0.43, 2.42], [-0.37, 3.17], [0.37, 3.17], [0.43, 2.42], [0, 2.23]], (P) => {
    P.fill(C.ember);
    const { g, box } = P;
    g.fillStyle = C.ink;
    g.fillRect(box.x0 + box.w * 0.16, box.y0 + box.h * 0.28, box.w * 0.68, 0.095);
    g.fillRect(box.x0 + box.w * 0.28, box.y0 + box.h * 0.63, box.w * 0.44, 0.075);
  }, { x: marshal.x, z: marshal.z + 0.14, yaw: 0, scale: 1.24, res: 1.3, order: 88 });
  H.popup([[0.54, 1.66], [1.14, 2.12], [2.42, 3.67], [2.6, 3.57], [1.42, 1.92], [0.73, 1.44]], (P) => {
    P.fill('#ba8636');
    P.outline(C.ink, { widthPx: 0.055, alpha: 0.7 });
  }, { x: marshal.x, z: marshal.z + 0.24, yaw: 0, scale: 1.24, res: 1.15, order: 89 });

  // ---- 太白金星 ----------------------------------------------------------------
  const STAR = {
    id: 'taibai',
    name: '太白金星',
    role: '天庭 · 太白金星',
    badge: '据第4、5、6回改写，非原文',
    x: -8.1,
    z: -4.1,
    scale: 1.0,
    lines: [
      '老臣两次下界，都是替玉帝传话：先封你弼马温，再封你齐天大圣。（第4、5回）',
      '「齐天大圣」四个字，有官无禄——蟠桃会上没有你的座次。（第5回）',
      '你若嫌官小，老臣也没别的法子：天兵天将已经在路上了。（第5、6回）',
      '大圣出炉打到灵霄殿外，王灵官拦住他，雷将这才从四面合围。（第7回）',
    ],
  };

  const starCards = () => {
    const robe = [[-0.42, 0], [0.42, 0], [0.34, 1.7], [-0.34, 1.7]];
    const torso = [[-0.3, 1.62], [0.3, 1.62], [0.34, 2.2], [-0.34, 2.2]];
    const head = [[-0.22, 2.16], [0.22, 2.16], [0.26, 2.5], [0.08, 2.68], [-0.08, 2.68], [-0.26, 2.5]];
    const hat = [[-0.36, 2.52], [0.36, 2.52], [0.32, 2.78], [-0.32, 2.78]];
    const armL = [[-0.5, 2.16], [-0.36, 2.1], [-0.3, 1.2], [-0.44, 1.16]];
    const armR = [[0.5, 2.16], [0.36, 2.1], [0.3, 1.2], [0.44, 1.16]];
    return [
      { pts: robe, dz: 0.0, style: 'cloth', paint: (P) => { P.fill(C.silk); P.innerShade(C.ink, { alpha: 0.26, blurPx: 7 }); } },
      { pts: torso, dz: 0.05, style: 'cloth', paint: (P) => { P.fill(C.silkD); P.innerShade(C.ink, { alpha: 0.24, blurPx: 6 }); } },
      { pts: head, dz: 0.1, style: 'hide', paint: (P) => {
        P.fill(C.deep);
        P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
        P.g.fillStyle = C.ink;
        P.g.fillRect(P.box.x0 + P.box.w * 0.32, P.box.y0 + P.box.h * 0.42, 3, 3);
        P.g.fillRect(P.box.x0 + P.box.w * 0.6, P.box.y0 + P.box.h * 0.42, 3, 3);
      } },
      { pts: hat, dz: 0.12, style: 'cloth', paint: (P) => { P.fill(C.ink); P.innerShade(C.goldD, { alpha: 0.4, blurPx: 4 }); } },
      { pts: armL, dz: -0.07, style: 'cloth', paint: (P) => { P.fill(C.silkD); } },
      { pts: armR, dz: -0.09, style: 'cloth', paint: (P) => { P.fill(C.silkD); } },
    ];
  };

  const starHinges = starCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: STAR.x,
      z: STAR.z + c.dz,
      scale: STAR.scale,
      order: 60 + i,
      sway: 0.01,
      res: 2.2,
    });
    h.group.userData.personId = STAR.id;
    return h;
  });

  // ---- 主角 ------------------------------------------------------------------
  const wk = buildWukong(H, courtyard);
  H.scene.add(wk.handle.pivot);
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);

  // ---- 对话与三处发现点 --------------------------------------------------------
  let frozen = false;
  const dialog = createDialog({ onClose: () => { frozen = false; } });

  const SPOTS = {
    hall: {
      name: '灵霄殿',
      role: '天庭 · 灵霄宝殿',
      badge: '据第4–5回改写，非原文',
      lines: [
        '第一次招安，封的是弼马温——他后来才知道，那是没品的小官。（第4回）',
        '第二次招安，殿上给了「齐天大圣」四个字，起一座齐天府；有官，无禄。（第5回）',
        '蟠桃会的帖子一张张发下去，唯独没有他那张。他站在殿前问：这官，算什么官？',
      ],
    },
    peach: {
      name: '蟠桃园',
      role: '天庭 · 蟠桃园',
      badge: '据第5回改写，非原文',
      lines: [
        '园里三千六百株：前一千二百株三千年一熟，中一千二百株六千年一熟，后一千二百株九千年一熟。（第5回）',
        '他支开管园的土地，一个人上了树，拣熟的吃，吃一颗丢一颗。',
        '桃子吃尽，会也没开——这一园的桃，反倒成了他闹天宫的由头。',
      ],
    },
    furnace: {
      name: '八卦炉',
      role: '天庭 · 兜率宫',
      badge: '据第7回改写，非原文',
      lines: [
        '老君把他推进八卦炉，文武火慢慢煅炼，只当能把丹炼出来。（第7回）',
        '他躲在巽位——那地方有风无火，烟熏得两眼流泪，倒把一双眼睛熏成了火眼金睛。',
        '四十九日炉开，他跳出来，一脚踢翻丹炉，一路打上灵霄殿。',
      ],
    },
  };
  const quest = createQuest('看灵霄殿、蟠桃园和八卦炉', 3, '完成 · 招安、偷桃、出炉都看过了（3 / 3）');
  const seen = { hall: false, peach: false, furnace: false };
  const hinges = { hall: hallHinge, peach: peachHinge, furnace: furnaceHinge };

  const openSpot = (key) => {
    if (frozen) return null;
    const entry = SPOTS[key];
    if (!entry) return null;
    frozen = true;
    if (!seen[key]) {
      seen[key] = true;
      quest.read();
    }
    const out = quest.done
      ? Object.assign({}, entry, { lines: entry.lines.concat('招安、偷桃、出炉——三处都走完，天庭再没有一张帖子能把他请回去。') })
      : entry;
    dialog.open(out);
    return out;
  };

  const openStar = () => {
    if (frozen) return null;
    frozen = true;
    dialog.open(STAR);
    return STAR;
  };

  // ---- 点击走动 ----------------------------------------------------------------
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const rayW = new THREE.Raycaster();
  const pointerW = new THREE.Vector2();
  const aimW = new THREE.Vector3();
  let steeringTo = null, wantTalk = false;
  const steer = (x, z) => window.__papercraft && window.__papercraft.steer(x, z);
  H.onStep(() => {
    const at = wk.handle.group.position;
    if (wantTalk && Math.hypot(STAR.x - at.x, STAR.z - at.z) < 2.6) {
      steer(0, 0);
      steeringTo = null;
      wantTalk = false;
      openStar();
      return;
    }
    if (!steeringTo) return;
    const dx = steeringTo.x - at.x, dz = steeringTo.z - at.z;
    if (Math.hypot(dx, dz) < 0.35) { steer(0, 0); steeringTo = null; return; }
    steer(dx, dz);
  });

  const pickPerson = (ev) => {
    const canvas = H.scene.userData.canvas || document.querySelector('canvas');
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    const p = new THREE.Vector2(
      ((ev.clientX - r.left) / r.width) * 2 - 1,
      -((ev.clientY - r.top) / r.height) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p, H.camera);
    const hits = ray.intersectObjects(starHinges.map((h) => h.group), true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && !o.userData.personId) o = o.parent;
      if (o && o.userData.personId) return o.userData.personId;
    }
    return null;
  };

  const canvasEl = H.scene.userData.canvas || document.querySelector('canvas');
  const walkTo = (ev) => {
    if (frozen) return;
    if (pickPerson(ev)) {
      const at = wk.handle.group.position;
      const a = H.walkArea;
      const dx = at.x - STAR.x, dz = at.z - STAR.z;
      const len = Math.max(0.001, Math.hypot(dx, dz));
      wantTalk = true;
      steeringTo = {
        x: Math.max(a.x0 + 0.6, Math.min(a.x1 - 0.6, STAR.x + (dx / len) * 2.2)),
        z: Math.max(a.z0 + 0.6, Math.min(a.z1 - 0.6, STAR.z + (dz / len) * 2.2)),
      };
      return;
    }
    const r = canvasEl.getBoundingClientRect();
    pointerW.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    rayW.setFromCamera(pointerW, H.camera);
    if (!rayW.ray.intersectPlane(groundPlane, aimW)) return;
    const a = H.walkArea;
    wantTalk = false;
    steeringTo = {
      x: Math.max(a.x0 + 0.6, Math.min(a.x1 - 0.6, aimW.x)),
      z: Math.max(a.z0 + 0.6, Math.min(a.z1 - 0.6, aimW.z)),
    };
  };
  if (canvasEl) canvasEl.addEventListener('pointerdown', walkTo);

  // ---- 点击三处（射线 + 锚点兜底） ---------------------------------------------
  const pickSpot = (ev) => {
    const canvas = H.scene.userData.canvas || document.querySelector('canvas');
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    const p = new THREE.Vector2(
      ((ev.clientX - r.left) / r.width) * 2 - 1,
      -((ev.clientY - r.top) / r.height) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p, H.camera);
    const order = [['hall', hinges.hall], ['peach', hinges.peach], ['furnace', hinges.furnace]];
    for (const [key, h] of order) {
      if (ray.intersectObjects([h.group], true).length) return key;
    }
    const near = (ax, ay, az) => {
      const v = new THREE.Vector3(ax, ay, az).project(H.camera);
      if (v.z >= 1) return false;
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
      return Math.hypot(ev.clientX - sx, ev.clientY - sy) < 38;
    };
    if (near(0, 6.2, HALL_Z - 0.1)) return 'hall';
    if (near(PEACH.x, PEACH.y, PEACH.z)) return 'peach';
    if (near(FURNACE.x, FURNACE.y, FURNACE.z + 0.9)) return 'furnace';
    return null;
  };
  document.addEventListener('pointerdown', (ev) => {
    if (dialog.isOpen()) return;
    const key = pickSpot(ev);
    if (key) {
      ev.preventDefault();
      openSpot(key);
    }
  }, true);

  document.addEventListener('keydown', (ev) => {
    if ((ev.key === 'e' || ev.key === 'E') && !dialog.isOpen()) {
      const at = wk.handle.group.position;
      const d = {
        // 距离按殿前台阶算，殿身本身在可行走边界外。
        hall: Math.hypot(at.x, HALL_Z + 2.2 - at.z),
        peach: Math.hypot(PEACH.x - at.x, PEACH.z - at.z),
        furnace: Math.hypot(FURNACE.x - at.x, FURNACE.z - at.z),
      };
      const best = Object.keys(d).sort((a, b) => d[a] - d[b])[0];
      if (d[best] < 4.6) {
        ev.preventDefault();
        openSpot(best);
      } else if (Math.hypot(STAR.x - at.x, STAR.z - at.z) < 6.5) {
        ev.preventDefault();
        openStar();
      }
    }
  });

  // ---- 头顶名牌 ----------------------------------------------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tag = document.createElement('span');
  tag.className = 'pd-tag npc';
  tag.textContent = STAR.name;
  tagLayer.appendChild(tag);
  const heroTag = document.createElement('span');
  heroTag.className = 'pd-tag hero';
  heroTag.textContent = '孙悟空';
  tagLayer.appendChild(heroTag);
  const tagV = new THREE.Vector3();
  const HEAD_Y = 2.62 * STAR.scale;

  addHotspots(H, dialog, [
    { name: SPOTS.hall.name, position: [0, 5, HALL_Z + 2.2], open: () => openSpot('hall') },
    { name: SPOTS.peach.name, position: [PEACH.x, PEACH.y + 1.2, PEACH.z], open: () => openSpot('peach') },
    { name: SPOTS.furnace.name, position: [FURNACE.x, FURNACE.y + 1.4, FURNACE.z], open: () => openSpot('furnace') },
    { name: STAR.name, position: [STAR.x, HEAD_Y + 0.8, STAR.z], open: openStar, talk: true },
  ]);
  H.start();

  const tick = () => {
    tagV.set(STAR.x, HEAD_Y, STAR.z).project(H.camera);
    const sx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    tag.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    tag.classList.toggle('off', tagV.z >= 1);
    const heroAt = wk.handle.group.position;
    const dStar = Math.hypot(STAR.x - heroAt.x, STAR.z - heroAt.z);
    tag.classList.toggle('far', dStar > 8);
    tagV.set(heroAt.x, heroAt.y + 4.7, heroAt.z).project(H.camera);
    const hx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const hy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    // 开场两人投影上下相接，悟空名牌略让开王灵官的甲片。
    const inCourtyard = Math.hypot(heroAt.x - courtyard.x, heroAt.z - courtyard.z) < 2.2;
    const hdx = dStar < 4.6 ? 64 : inCourtyard ? -44 : 0;
    heroTag.style.transform = 'translate(-50%,-100%) translate(' + (hx + hdx).toFixed(1) + 'px,' + hy.toFixed(1) + 'px)';
    heroTag.classList.toggle('off', tagV.z >= 1);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // ---- 调试钩子 ----------------------------------------------------------------
  const api = {
    dialogOpen: () => (typeof dialog.isOpen === 'function' ? dialog.isOpen() : !!dialog.isOpen),
    closeDialog: () => dialog.close(),
  };
  if (H.flags.TEST) {
    api.star = { id: STAR.id, name: STAR.name, x: STAR.x, z: STAR.z, cards: starHinges.length };
    api.openStar = openStar;
    api.dialog = dialog;
    api.isFrozen = () => frozen;
    api.spots = { hall: { x: 0, z: HALL_Z }, peach: { x: PEACH.x, z: PEACH.z }, furnace: { x: FURNACE.x, z: FURNACE.z } };
    api.openSpot = openSpot;
    api.quest = () => ({ seen: Object.assign({}, seen), count: quest.count, done: quest.done });
  }
  window.__tianting = api;
} catch (err) {
  fail(err);
}
