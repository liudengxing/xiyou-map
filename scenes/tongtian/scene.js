// 通天河 · 落水纸模场景（P7-3）
//
// 回目：第四十七回「圣僧夜阻通天水　金木垂慈救小童」、第四十八回「魔弄寒风飘大雪　僧思拜佛履层冰」、
// 第四十九回「三藏有灾沉水宅　观音救难现鱼篮」。回程老鼋沉水在第 99 回，只作尾声一提。
// 这一站的画面是三样东西：庄子里的供桌（祭赛）、冻住的河面（踏冰落水）、驮人过河的老鼋。
//
// 台词据第四十七、四十八、四十九回情节改写，非原著原文；徽标写明「据第 47–48 回改写」那一类。

import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#f3e7cd', deep: '#e2dccb', ochre: '#cfb994', ochreD: '#b19672',
  ice: '#c9d6d8', iceD: '#9fb4b9', iceS: '#e8eff0',
  water: '#3f6b8a', waterD: '#2b4c63',
  silk: '#efe9dc', silkD: '#d3cbb8', moss: '#6d8a5f', pine: '#2f4a3f',
  cinnabar: '#b03a2e', gold: '#b8934a', stone: '#a8977a', ink: '#2a241c',
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);

const fail = (err) => {
  const box = document.getElementById('fallback');
  if (box) {
    box.hidden = false;
    box.textContent = '纸模场景起不来（' + (err && err.message ? err.message : err) + '）：换一个支持 WebGL 2 的浏览器，或在主站里继续看舆图。';
  }
  window.__ttnErr = String((err && err.stack) || err);
  console.error(err);
};

try {
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 43, dist: 58, target: [0, 1.9, -7] },
    lens: { fov: 28, focusBand: 0.76, ramp: 0.55, maxBlur: 12 },
    bounds: { x0: -52, x1: 52, z0: -44, z1: 32 },
    walkArea: { x0: -12, x1: 12, z0: -14, z1: 6 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
  }

  const HOLE = { x: 1.0, z: -8.2 };
  // ---- 地面：冻住的河 ----------------------------------------------------------
  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    d.washes([C.ice, C.deep], {
      scales: [[120, 220, 560, 0.12], [280, 70, 170, 0.08], [700, 12, 32, 0.05]],
    });

    // 冷色冰带横过画面，裂口所在的中心比两岸更深。
    g.beginPath();
    [[-52, -16], [-21, -12], [-8, -11.2], [2, -12.7], [18, -13.2], [52, -17],
      [52, -6], [19, -2.5], [2, -4.9], [-9, -4.4], [-22, -7], [-52, -8]]
      .forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
    g.closePath();
    g.fillStyle = 'rgba(84,132,151,0.36)';
    g.fill();

    const cracks = [
      [[-14, -6.0], [-9, -7.8], [-5, -7.2], [-2.6, -8.5], [0, 0]],
      [[0, 0], [3.0, -1.5], [5.0, -1.1], [8.1, -3.5], [13.0, -4.2]],
      [[0, 0], [2.2, 1.1], [4.3, 0.7], [7.3, 2.7], [11.2, 2.1]],
      [[0, 0], [-0.5, 2.4], [1.8, 3.7], [0.6, 5.8]],
      [[0, 0], [-3.3, 0.9], [-5.4, 3.1], [-8.2, 2.7]],
    ];
    for (const [shade, width, shift] of [['rgba(40,76,96,0.78)', 0.13, 0],
      ['rgba(232,239,240,0.84)', 0.075, 0.14]]) {
      g.strokeStyle = shade;
      g.lineWidth = width * ppu;
      for (const branch of cracks) {
        g.beginPath();
        branch.forEach(([x, z], i) => i
          ? g.lineTo(X(HOLE.x + x), Z(HOLE.z + z + shift))
          : g.moveTo(X(HOLE.x + x), Z(HOLE.z + z + shift)));
        g.stroke();
      }
    }

    // 细碎冰裂在主裂纹之外零散铺开
    g.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      let x = X(-40 + rnd() * 80), z = Z(-28 + rnd() * 52);
      g.strokeStyle = rnd() < 0.5 ? 'rgba(43,76,99,0.24)' : 'rgba(232,239,240,0.6)';
      g.beginPath();
      g.moveTo(x, z);
      for (let k = 0; k < 3; k++) {
        x += (rnd() - 0.5) * 9 * ppu;
        z += (rnd() - 0.5) * 7 * ppu;
        g.lineTo(x, z);
      }
      g.stroke();
    }
    g.lineWidth = 1.4;
    for (let i = 0; i < 220; i++) {
      const x = X(-44 + rnd() * 88), z = Z(-30 + rnd() * 58);
      const len = (0.6 + rnd() * 2.2) * ppu;
      g.strokeStyle = 'rgba(159,180,185,' + (0.2 + rnd() * 0.3).toFixed(2) + ')';
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(x + len * (rnd() - 0.5), z + len * (rnd() - 0.5));
      g.stroke();
    }

    // 雪压的浅坑
    for (let i = 0; i < 140; i++) {
      const x = X(-40 + rnd() * 80), z = Z(-26 + rnd() * 52);
      const r = (0.5 + rnd() * 1.5) * ppu;
      g.fillStyle = 'rgba(232,239,240,' + (0.16 + rnd() * 0.24).toFixed(2) + ')';
      g.beginPath();
      g.ellipse(x, z, r, r * 0.66, rnd() * 3.14, 0, 6.2832);
      g.fill();
    }
  });

  // ---- 远山：三层雪岭 ----------------------------------------------------------
  const ridge = (pts, fill, z, order, res) => H.popup(pts, (P) => {
    P.fill(fill);
    P.innerShade(C.ink, { alpha: 0.24, blurPx: 9 });
  }, { x: 0, z, scale: 1, res: res || 0.5, order });

  const peak = (w, h, n, jag) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const y = h * (0.34 + 0.66 * Math.abs(Math.sin(t * Math.PI * 1.9 + 0.3)));
      p.push([-w + t * w * 2, y * (1 - (i % 2) * jag)]);
    }
    p.push([w, 0], [-w, 0]);
    return p;
  };
  ridge(peak(50, 16, 20, 0.18), C.iceD, -38, 2, 0.45);
  ridge(peak(40, 11, 16, 0.22), C.iceS, -31, 3, 0.5);
  ridge(peak(30, 7, 12, 0.26), C.pine, -25, 4, 0.55);

  // ---- 陈家庄：门楼、供桌、童男童女 -------------------------------------------
  const VIL = { x: -8.4, z: -9.6 };

  // 门楼：两根柱 + 一道楣
  H.popup([[-3.4, 3.0], [-3.4, 6.2], [3.4, 6.2], [3.4, 3.0]], (P) => {
    P.fill(C.ink);
    P.innerShade(C.ochreD, { alpha: 0.2, blurPx: 6 });
    P.g.strokeStyle = 'rgba(184,147,74,0.7)';
    P.g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const x = P.box.x0 + P.box.w * ((i + 0.5) / 10);
      P.g.beginPath();
      P.g.moveTo(x, P.box.y0 + 3);
      P.g.lineTo(x, P.box.y1 - 3);
      P.g.stroke();
    }
  }, { x: VIL.x, z: VIL.z + 0.6, scale: 1, res: 0.85, order: 6 });
  H.popup([[-3.0, 0], [-3.0, 3.2], [-2.5, 3.2], [-2.5, 0]], (P) => {
    P.fill(C.cinnabar);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
  }, { x: VIL.x, z: VIL.z + 0.5, scale: 1, res: 0.9, order: 7 });
  H.popup([[2.5, 0], [2.5, 3.2], [3.0, 3.2], [3.0, 0]], (P) => {
    P.fill(C.cinnabar);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
  }, { x: VIL.x, z: VIL.z + 0.5, scale: 1, res: 0.9, order: 8 });

  // 供桌 + 香炉 + 两盏灯
  const altar = H.popup([[-2.2, 0], [-2.0, 1.15], [2.0, 1.15], [2.2, 0]], (P) => {
    P.fill(C.ochreD);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
    P.g.strokeStyle = 'rgba(176,58,46,0.72)';
    P.g.lineWidth = 3;
    P.g.strokeRect(P.box.x0 + 4, P.box.y0 + 4, P.box.w - 8, P.box.h - 10);
  }, { x: VIL.x, z: VIL.z + 3.0, scale: 1, res: 1.0, order: 10 });

  H.popup([[-0.5, 0], [-0.4, 0.4], [0.4, 0.4], [0.5, 0]], (P) => {
    P.fill(C.gold);
    P.innerShade(C.ink, { alpha: 0.4, blurPx: 4 });
  }, { x: VIL.x, z: VIL.z + 3.1, scale: 1, res: 1.0, order: 11 });

  const lamp = (x, z, order) => {
    H.popup([[0, 0], [0.1, 1.5], [0.3, 1.5], [-0.02, 0]], (P) => {
      P.fill(C.ochreD);
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
    }, { x, z, scale: 1, res: 0.9, order });
    H.popup([[-0.22, 0], [-0.18, 0.5], [0.18, 0.5], [0.22, 0], [0, -0.12]], (P) => {
      P.fill(C.cinnabar);
      P.innerShade(C.gold, { alpha: 0.4, blurPx: 4 });
    }, { x, z: z - 0.02, scale: 1, res: 1.0, order: order + 1 });
  };
  lamp(VIL.x - 2.9, VIL.z + 2.6, 12);
  lamp(VIL.x + 2.9, VIL.z + 2.6, 14);

  // 童男童女：两块小立牌，红绿各一
  const child = (x, z, fill, order) => {
    H.popup([[-0.3, 0], [-0.26, 1.0], [0.26, 1.0], [0.3, 0]], (P) => {
      P.fill(fill);
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
      P.g.fillStyle = 'rgba(42,36,28,0.5)';
      P.g.fillRect(P.box.x0 + P.box.w * 0.3, P.box.y0 + 4, 3, 3);
      P.g.fillRect(P.box.x0 + P.box.w * 0.62, P.box.y0 + 4, 3, 3);
    }, { x, z, scale: 1, res: 1.2, order });
    H.popup([[-0.26, 0.96], [0.26, 0.96], [0.22, 1.5], [-0.06, 1.62], [-0.22, 1.5]], (P) => {
      P.fill(C.deep);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
    }, { x, z: z - 0.05, scale: 1, res: 1.2, order: order + 1 });
  };
  const childBoys = child(VIL.x - 1.0, VIL.z + 3.3, C.moss, 16);   // 童男 · 陈关保
  child(VIL.x + 1.0, VIL.z + 3.3, C.cinnabar, 18);                  // 童女 · 一秤金

  // 祭赛碑
  H.popup([[-0.7, 0], [-0.7, 1.9], [0.7, 1.9], [0.7, 0]], (P) => {
    P.fill(C.stone);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
    P.g.fillStyle = 'rgba(42,36,28,0.5)';
    for (let i = 0; i < 4; i++) P.g.fillRect(P.box.x0 + 6, P.box.y0 + 8 + i * 10, P.box.w - 12, 3);
  }, { x: VIL.x - 4.2, z: VIL.z + 2.4, scale: 1, res: 1.0, order: 20 });

  // ---- 补景：冰棱、雪丘、供品、木筏 --------------------------------------------
  // 只印三处主景画面偏空（首发 81 卡），河面再撒一层冰棱与雪丘，供桌上补三件供品。
  let icicle = 0;
  [[-9.2, -12.6], [-4.4, -13.4], [4.0, -12.8], [7.6, -13.6], [11.6, -12.4],
   [-11.8, -10.6], [12.8, -9.8], [-2.0, -11.8], [6.0, -10.4], [10.2, -15.2]].forEach(([x, z]) => {
    const tall = 0.6 + (icicle % 3) * 0.28;
    H.popup([[-0.22, 0], [0, tall], [0.24, 0]], (P) => {
      P.fill(C.iceS);
      P.innerShade(C.iceD, { alpha: 0.5, blurPx: 4 });
    }, { x, z, scale: 1.2, res: 0.8, order: 66 + (icicle % 4) });
    icicle++;
  });

  let hump = 0;
  const humpPts = [[-1.3, 0], [-0.9, 0.55], [0, 0.78], [0.9, 0.6], [1.3, 0]];
  [[-6.2, -16.8], [0.6, -17.6], [7.2, -16.2], [12.4, -15.0], [-11.6, -15.4], [4.4, -18.4]].forEach(([x, z]) => {
    H.popup(humpPts, withPrint((P) => {
      P.fill(C.iceS);
      P.innerShade(C.iceD, { alpha: 0.42, blurPx: 6 });
    }, C, 'wall'), { x, z, scale: 1.0 + (hump % 3) * 0.2, res: 0.7, order: 58 + (hump % 4) });
    hump++;
  });

  // 供桌上的三件供品：两枚果、一炷香
  [[-0.9, C.cinnabar], [-0.4, C.gold], [0.5, C.moss]].forEach(([dx, fill], i) => {
    H.popup([[-0.22, 0], [-0.2, 0.34], [0.2, 0.36], [0.22, 0.02]], (P) => {
      P.fill(fill);
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
    }, { x: VIL.x + dx, z: VIL.z + 3.12, scale: 1, res: 1.1, order: 21 + i });
  });
  H.popup([[-0.03, 0], [-0.03, 0.9], [0.03, 0.9], [0.03, 0]], (P) => {
    P.fill(C.ink);
  }, { x: VIL.x, z: VIL.z + 3.2, scale: 1, res: 1.1, order: 24 });

  // 河岸的木筏：两支断桅、三块板
  H.popup([[-2.2, 0], [-1.6, 0.3], [1.8, 0.34], [2.4, 0.06], [1.4, -0.2], [-1.8, -0.18]], (P) => {
    P.fill(C.ochreD);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
    P.g.strokeStyle = 'rgba(42,36,28,0.4)';
    P.g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = P.box.x0 + P.box.w * (0.16 + i * 0.22);
      P.g.beginPath();
      P.g.moveTo(x, P.box.y0 + 2);
      P.g.lineTo(x, P.box.y1 - 2);
      P.g.stroke();
    }
  }, { x: 6.6, z: 5.2, scale: 1, res: 0.9, order: 46 });
  H.popup([[-0.06, 0], [-0.04, 2.6], [0.04, 2.6], [0.06, 0]], (P) => {
    P.fill(C.ochreD);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 4 });
  }, { x: 7.4, z: 5.0, scale: 1, res: 0.8, order: 47 });

  // ---- 冰上裂口：唐僧落水处 ----------------------------------------------------
  // 破冰：几块翘起的冰片围着一汪黑水
  const holeCard = H.popup([[-3.2, 0], [-2.4, 0.73], [-0.48, 0.86], [1.4, 1.02], [3.1, 0.24],
    [2.22, -0.43], [0.87, -0.51], [-0.4, -0.69], [-2.09, -0.62]], (P) => {
    P.fill('#18394b');
    P.outline('#e8eff0', { widthPx: 0.095, alpha: 0.88 });
    P.innerShade(C.ink, { alpha: 0.4, blurPx: 7 });
  }, { x: HOLE.x, z: HOLE.z, yaw: 0, scale: 1, res: 1.05, order: 24, solid: 0 });

  const shard = (dx, dz, w, h, rot, order) => {
    H.popup([[-w, 0], [-w * 0.4, h], [w * 0.5, h * 0.86], [w, 0]], (P) => {
      P.fill(C.iceS);
      P.innerShade(C.iceD, { alpha: 0.5, blurPx: 4 });
    }, { x: HOLE.x + dx, z: HOLE.z + dz, yaw: rot, scale: 1, res: 0.9, order });
  };
  shard(-2.8, -0.42, 1.02, 1.36, -0.38, 25);
  shard(2.65, -0.48, 0.92, 1.35, 0.43, 26);
  shard(0.4, 0.84, 0.57, 0.57, 0.2, 27);
  shard(-1.35, -1.12, 0.46, 0.93, -0.21, 26);
  shard(1.38, -0.95, 0.55, 0.83, 0.37, 26);

  // 落水的包袱：一小卷湿纸
  H.popup([[-0.4, 0], [-0.34, 0.4], [0.34, 0.44], [0.4, 0.04]], (P) => {
    P.fill(C.ochreD);
    P.innerShade(C.waterD, { alpha: 0.4, blurPx: 4 });
  }, { x: HOLE.x + 1.5, z: HOLE.z + 0.9, scale: 1, res: 1.0, order: 28 });

  // ---- 老鼋：驮人过河的那只 ------------------------------------------------
  const AO = { x: 9.4, y: 1.4, z: -7.4 };
  // 龟背
  const shell = H.popup([[-1.9, 0], [-1.6, 0.7], [-0.8, 1.15], [0.4, 1.2], [1.4, 0.9], [1.9, 0.25], [1.5, -0.1], [-0.4, -0.2], [-1.6, -0.05]], (P) => {
    P.fill(C.pine);
    P.innerShade(C.ink, { alpha: 0.36, blurPx: 7 });
    // 背甲纹：三圈六格
    P.g.strokeStyle = 'rgba(239,233,220,0.4)';
    P.g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const cx = P.box.x0 + P.box.w * (0.16 + (i % 3) * 0.34);
      const cy = P.box.y0 + P.box.h * (0.26 + Math.floor(i / 3) * 0.42);
      P.g.beginPath();
      P.g.ellipse(cx, cy, P.box.w * 0.12, P.box.h * 0.16, 0, 0, 6.2832);
      P.g.stroke();
    }
  }, { x: AO.x, z: AO.z, scale: 1, res: 1.1, order: 32, solid: 0.12 });
  // 头与四足
  H.popup([[-0.5, 0], [-0.3, 0.5], [0.3, 0.6], [0.7, 0.3], [0.4, -0.1], [-0.4, -0.12]], (P) => {
    P.fill(C.moss);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 5 });
    P.g.fillStyle = C.ink;
    P.g.fillRect(P.box.x0 + P.box.w * 0.66, P.box.y0 + P.box.h * 0.34, 4, 4);
  }, { x: AO.x - 2.1, z: AO.z + 0.15, scale: 1, res: 1.1, order: 33 });
  for (let i = 0; i < 4; i++) {
    H.popup([[-0.4, 0], [-0.3, 0.5], [0.3, 0.44], [0.4, 0]], (P) => {
      P.fill(C.moss);
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
    }, { x: AO.x - 1.4 + (i % 2) * 2.6, z: AO.z + (i < 2 ? 0.8 : -0.9), scale: 1, res: 0.9, order: 34 + i });
  }

  // ---- 岸、芦苇、残雪 ----------------------------------------------------------
  const bankPts = [[-46, 0], [-40, 2.6], [-30, 1.4], [-18, 3.2], [-6, 1.6], [6, 2.8], [18, 1.2], [30, 2.4], [40, 1.0], [46, 0]];
  H.popup(bankPts, withPrint((P) => {
    P.fill(C.iceD);
    P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
  }, C, 'wall'), { x: 0, z: -20.5, scale: 1, res: 0.7, order: 40 });

  let reed = 0;
  const reedPts = [[-0.07, 0], [-0.04, 2.4], [0.02, 2.6], [0.06, 2.2], [0.09, 0]];
  [[-12.6, -13.4], [-11.4, -12.2], [-10.2, -14.6], [12.4, -13.0], [11.2, -14.2], [13.4, -11.8],
   [-13.2, 2.6], [13.0, 3.2], [-9.8, 4.4], [9.6, 4.8]].forEach(([x, z]) => {
    for (let k = 0; k < 2; k++) {
      H.popup(reedPts, withPrint((P) => {
        P.fill(C.moss);
        P.innerShade(C.ink, { alpha: 0.26, blurPx: 4 });
      }, C, 'hide'), { x: x + k * 0.26, z: z + k * 0.08, scale: 0.8 + (reed % 3) * 0.12, res: 0.8, order: 44 + (reed % 5) });
      reed++;
    }
  });

  // 岸边的雪堆：几块圆头浅色纸
  const drift = [[-1.9, 0], [-1.4, 0.7], [-0.4, 1.0], [0.8, 0.9], [1.7, 0.4], [1.9, 0]];
  let dr = 0;
  [[-7.6, -16.2], [-2.2, -17.4], [3.4, -16.6], [8.8, -15.8], [13.0, -17.0], [-13.4, -16.0]].forEach(([x, z]) => {
    H.popup(drift, withPrint((P) => {
      P.fill(C.iceS);
      P.innerShade(C.iceD, { alpha: 0.4, blurPx: 6 });
    }, C, 'wall'), { x, z, scale: 1.1 + (dr % 3) * 0.24, res: 0.7, order: 50 + (dr % 4) });
    dr++;
  });

  // 枯树三株
  const trunkPts = [[-0.3, 0], [-0.2, 2.6], [-0.5, 3.8], [0.2, 3.2], [0.1, 4.2], [0.36, 3.1], [0.3, 0]];
  [[-12.4, -6.4], [12.6, -3.2], [-11.8, 3.8]].forEach(([x, z], i) => {
    H.popup(trunkPts, withPrint((P) => {
      P.fill(C.ochreD);
      P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
    }, C, 'hide'), { x, z, scale: 1.1, res: 0.8, order: 56 + i, solid: 0.14 });
  });

  // ---- 陈家庄老者 --------------------------------------------------------------
  const ELDER = {
    id: 'chenqing',
    name: '陈清',
    role: '通天河 · 陈家庄',
    badge: '据第47、48回改写，非原文',
    x: -6.0,
    z: -7.2,
    scale: 1.0,
    lines: [
      '这八百里河，年年要一对童男童女；今年轮到我哥哥家，他兄弟二人哭得饭都吃不下。（第47回）',
      '那孩子一个叫陈关保，一个叫一秤金，才七岁八岁，就要往供桌上送。（第47回）',
      '大雪下了整夜，河面冻得像镜子——师父若执意踏冰，我们拦不住。（第48回）',
      '等他回来，我们陈家再供一天斋，把这一场谢了。（第49回）',
    ],
  };

  const elderCards = () => {
    const robe = [[-0.44, 0], [0.44, 0], [0.36, 1.6], [-0.36, 1.6]];
    const torso = [[-0.3, 1.56], [0.3, 1.56], [0.34, 2.1], [-0.34, 2.1]];
    const head = [[-0.22, 2.06], [0.22, 2.06], [0.26, 2.4], [0.08, 2.58], [-0.08, 2.58], [-0.26, 2.4]];
    const armL = [[-0.5, 2.06], [-0.36, 2.0], [-0.3, 1.1], [-0.44, 1.06]];
    const armR = [[0.5, 2.06], [0.36, 2.0], [0.3, 1.1], [0.44, 1.06]];
    const beard = [[-0.16, 2.06], [0.16, 2.06], [0.1, 1.7], [-0.1, 1.7]];
    return [
      { pts: robe, dz: 0.0, style: 'cloth', paint: (P) => { P.fill(C.ochreD); P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 }); } },
      { pts: torso, dz: 0.05, style: 'cloth', paint: (P) => { P.fill(C.silkD); P.innerShade(C.ink, { alpha: 0.24, blurPx: 6 }); } },
      { pts: head, dz: 0.1, style: 'hide', paint: (P) => {
        P.fill(C.deep);
        P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
        P.g.fillStyle = C.ink;
        P.g.fillRect(P.box.x0 + P.box.w * 0.32, P.box.y0 + P.box.h * 0.42, 3, 3);
        P.g.fillRect(P.box.x0 + P.box.w * 0.6, P.box.y0 + P.box.h * 0.42, 3, 3);
      } },
      { pts: beard, dz: 0.14, style: 'hide', paint: (P) => { P.fill(C.silk); } },
      { pts: armL, dz: -0.07, style: 'cloth', paint: (P) => { P.fill(C.silkD); } },
      { pts: armR, dz: -0.09, style: 'cloth', paint: (P) => { P.fill(C.silkD); } },
    ];
  };

  const elderHinges = elderCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: ELDER.x,
      z: ELDER.z + c.dz,
      scale: ELDER.scale,
      order: 62 + i,
      sway: 0.01,
      res: 2.2,
    });
    h.group.userData.personId = ELDER.id;
    return h;
  });

  // ---- 主角 ------------------------------------------------------------------
  const wk = buildWukong(H, { x: 0, z: 3 });
  H.scene.add(wk.handle.pivot);
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);

  // ---- 对话与三处发现点 --------------------------------------------------------
  let frozen = false;
  const dialog = createDialog({ onClose: () => { frozen = false; } });

  const SPOTS = {
    village: {
      name: '陈家庄',
      role: '通天河 · 陈家庄',
      badge: '据第47–48回改写，非原文',
      lines: [
        '供桌上摆的是童男童女：一个叫陈关保，一个叫一秤金，年年一对，献给河里的灵感大王。（第47回）',
        '悟空变作童男，八戒变作童女，坐在供桌上等那妖来吃——先吃他，再救那两家的孩子。',
        '那妖来了，见童男童女不怕他，反被问得一愣，转身便走。',
      ],
    },
    ice: {
      name: '冰面',
      role: '通天河 · 八百里冰',
      badge: '据第48–49回改写，非原文',
      lines: [
        '大雪一夜，八百里河面冻成一块，走人走马都不响。（第48回）',
        '师父听见冰上有马蹄声，当是有人过河，执意要踏冰过去——他先上了冰，冰就裂了。（第49回）',
        '八戒、沙僧把他从水里扯上来，包袱全湿；河底下，那妖早等在水宅里。',
      ],
    },
    ao: {
      name: '老鼋',
      role: '通天河 · 老鼋',
      badge: '据第49、99回改写，非原文',
      lines: [
        '观音收了灵感大王，河里没了妖，师徒却过不了这八百里。老鼋浮上来，说：坐我背上。（第49回）',
        '它驮着人过河，只托一件事：见了佛祖，替我问问，我几时脱得这本壳，得个人身。',
        '师父应了。可到了灵山，这句问话被忘在脑后——回程再上鼋背，老鼋一沉，经卷尽湿。（第99回）',
      ],
    },
  };
  const quest = createQuest('看陈家庄祭赛、冰上破口和老鼋', 3, '完成 · 祭赛、破冰、老鼋都看过了（3 / 3）');
  const seen = { village: false, ice: false, ao: false };
  // 冰上那一汪黑水就是「冰面」这张卡的实体；翘起的碎冰只是陪衬，不进命中。
  const hinges = { village: altar, ice: holeCard, ao: shell };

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
      ? Object.assign({}, entry, { lines: entry.lines.concat('供桌、冰面、鼋背——这一站过的不是河，是一句没有问出口的话。') })
      : entry;
    dialog.open(out);
    return out;
  };

  const openElder = () => {
    if (frozen) return null;
    frozen = true;
    dialog.open(ELDER);
    return ELDER;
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
    if (wantTalk && Math.hypot(ELDER.x - at.x, ELDER.z - at.z) < 2.6) {
      steer(0, 0);
      steeringTo = null;
      wantTalk = false;
      openElder();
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
    const hits = ray.intersectObjects(elderHinges.map((h) => h.group), true);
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
      const dx = at.x - ELDER.x, dz = at.z - ELDER.z;
      const len = Math.max(0.001, Math.hypot(dx, dz));
      wantTalk = true;
      steeringTo = {
        x: Math.max(a.x0 + 0.6, Math.min(a.x1 - 0.6, ELDER.x + (dx / len) * 2.2)),
        z: Math.max(a.z0 + 0.6, Math.min(a.z1 - 0.6, ELDER.z + (dz / len) * 2.2)),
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

  // ---- 点击三处 ----------------------------------------------------------------
  const ANCH = { village: [VIL.x, 1.6, VIL.z + 3.0], ice: [HOLE.x, 0.4, HOLE.z], ao: [AO.x, AO.y, AO.z] };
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
    for (const key of ['village', 'ice', 'ao']) {
      if (ray.intersectObjects([hinges[key].group], true).length) return key;
    }
    const near = (ax, ay, az) => {
      const v = new THREE.Vector3(ax, ay, az).project(H.camera);
      if (v.z >= 1) return false;
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
      return Math.hypot(ev.clientX - sx, ev.clientY - sy) < 38;
    };
    for (const key of ['village', 'ice', 'ao']) {
      if (near(ANCH[key][0], ANCH[key][1], ANCH[key][2])) return key;
    }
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
        village: Math.hypot(VIL.x - at.x, VIL.z - at.z),
        ice: Math.hypot(HOLE.x - at.x, HOLE.z - at.z),
        ao: Math.hypot(AO.x - at.x, AO.z - at.z),
      };
      const best = Object.keys(d).sort((a, b) => d[a] - d[b])[0];
      const dElder = Math.hypot(ELDER.x - at.x, ELDER.z - at.z);
      // 老者就站在供桌旁边，不先判人，站在他跟前按 E 读到的是供桌（第 91 轮实测）。
      if (dElder < 3.2 && dElder <= d[best]) {
        ev.preventDefault();
        openElder();
      } else if (d[best] < 4.8) {
        ev.preventDefault();
        openSpot(best);
      } else if (dElder < 6.5) {
        ev.preventDefault();
        openElder();
      }
    }
  });

  // ---- 头顶名牌 ----------------------------------------------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tag = document.createElement('span');
  tag.className = 'pd-tag npc';
  tag.textContent = ELDER.name;
  tagLayer.appendChild(tag);
  const heroTag = document.createElement('span');
  heroTag.className = 'pd-tag hero';
  heroTag.textContent = '孙悟空';
  tagLayer.appendChild(heroTag);
  const tagV = new THREE.Vector3();
  const HEAD_Y = 2.56 * ELDER.scale;

  addHotspots(H, dialog, [
    ...Object.keys(ANCH).map((key) => ({
      name: SPOTS[key].name, position: ANCH[key], open: () => openSpot(key),
    })),
    { name: ELDER.name, position: [ELDER.x, HEAD_Y + 0.8, ELDER.z], open: openElder, talk: true },
  ]);
  H.start();

  const tick = () => {
    tagV.set(ELDER.x, HEAD_Y, ELDER.z).project(H.camera);
    const sx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    tag.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    tag.classList.toggle('off', tagV.z >= 1);
    const heroAt = wk.handle.group.position;
    const dElder = Math.hypot(ELDER.x - heroAt.x, ELDER.z - heroAt.z);
    tag.classList.toggle('far', dElder > 8);
    tagV.set(heroAt.x, heroAt.y + 4.7, heroAt.z).project(H.camera);
    const hx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const hy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    const hdx = dElder < 4.6 ? 64 : 0;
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
    api.elder = { id: ELDER.id, name: ELDER.name, x: ELDER.x, z: ELDER.z, cards: elderHinges.length };
    api.openElder = openElder;
    api.dialog = dialog;
    api.isFrozen = () => frozen;
    api.spots = { village: { x: VIL.x, z: VIL.z }, ice: { x: HOLE.x, z: HOLE.z }, ao: { x: AO.x, z: AO.z } };
    api.openSpot = openSpot;
    api.quest = () => ({ seen: Object.assign({}, seen), count: quest.count, done: quest.done });
    api.anchors = ANCH;
    api.pickSpot = pickSpot;
    api.log = [];
    document.addEventListener('pointerdown', (ev) => {
      api.log.push({ x: Math.round(ev.clientX), y: Math.round(ev.clientY), hit: pickSpot(ev), frozen });
    }, true);
    api.project = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(H.camera);
      return { x: Math.round((v.x * 0.5 + 0.5) * window.innerWidth), y: Math.round((-v.y * 0.5 + 0.5) * window.innerHeight) };
    };
  }
  window.__tongtianhe = api;
} catch (err) {
  fail(err);
}
