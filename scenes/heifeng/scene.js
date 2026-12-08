// 黑风山纸模场景（P6-1，第 60 轮）
//
// 回目：第十六回「观音院僧谋宝贝　黑风山怪窃袈裟」、第十七回「孙行者大闹黑风山　观世音收伏熊罴怪」。
// 画面上要能读出来的三件事：① 黑风山的林与石（不是戈壁）；② 黑风洞的门（洞里有那领袈裟）；
// ③ 熊罴怪站在洞门口，点他能说话。主角是孙悟空（复用火焰山那 18 张卡的铰链纸偶）。
//
// 与火焰山不同的地方：没有火墙、没有 NPC 队列，只有一个人；地面要"林间"而不是"焦土"，
// 所以 washes 里只留一点点赭，主体靠苔痕（石青）+ 落叶（深赭）+ 碎石（墨）印出来。
//
// 台词据第十六、十七回情节改写，非原著原文；每句末尾标回目，对话卡徽标写明「据回目改写」。

import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#f3e7cd', deep: '#ead8b6', ochre: '#d7bd93', ochreD: '#bfa072',
  burnt: '#8c2b22', ember: '#b03a2e', shadow: '#8a7a58', gold: '#b8934a',
  jade: '#3f6b4a', ink: '#2a241c',
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);

const fail = (err) => {
  const box = document.getElementById('fallback');
  if (box) {
    box.hidden = false;
    box.textContent = '纸模场景起不来（' + (err && err.message ? err.message : err) + '）：换一个支持 WebGL 的浏览器，或在主站里继续看舆图。';
  }
  window.__hfErr = String(err && err.stack || err);
  console.error(err);
};

try {
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 44, dist: 62, target: [0, 1.6, -8] },
    // 入场帧的第一要件是看清主角：createHarness 的 focus 会把清晰面对准地标，
    // 站在 z=3 的悟空离它十几步，恰好落进 PaperPost 的虚化带（第 90 轮返工）。
    // 不给 focus，镜头从第一帧就跟着他；中景地标靠 target 与 haze 兜住。
    // 清晰带（focusBand）放宽到 0.9、过渡拉到 0.55：主角在焦平面（零虚化），
    // 十几步外的洞口只吃到九分之一，远景丘峦仍虚。只压 maxBlur 不够（洞口的边缘能量只有原来的四分之一）。
    lens: { fov: 28, focusBand: 0.9, ramp: 0.55, maxBlur: 12 },
    bounds: { x0: -52, x1: 52, z0: -44, z1: 32 },
    walkArea: { x0: -13, x1: 13, z0: -14, z1: 8 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
  }

  // ---- 地面：林间土坡 ------------------------------------------------------------
  // 苔是石青、落叶是深赭、碎石是墨；只印到清晰带（z −14…16），远处留给洗色与山影。
  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    d.washes([C.deep, C.ochre], {
      scales: [[70, 200, 520, 0.14], [230, 60, 160, 0.09], [640, 12, 36, 0.05]],
    });

    // 苔痕：成簇的小块，越靠林深处越密
    for (let i = 0; i < 210; i++) {
      const z = -30 + rnd() * 46;
      const near = Math.max(0, Math.min(1, (16 - z) / 44));
      const x = X(-46 + rnd() * 92);
      const zz = Z(z);
      const r = (0.5 + rnd() * 1.7) * ppu;
      g.globalAlpha = 0.14 + rnd() * 0.16 + near * 0.06;
      g.fillStyle = C.jade;
      g.beginPath();
      g.ellipse(x, zz, r * (1 + rnd() * 0.6), r * (0.5 + rnd() * 0.4), rnd() * 3.14, 0, 6.283);
      g.fill();
    }
    g.globalAlpha = 1;

    // 落叶：短弧 + 叶脉，别铺满
    g.lineWidth = 1.6;
    for (let i = 0; i < 260; i++) {
      const x = X(-44 + rnd() * 88);
      const z = Z(-28 + rnd() * 44);
      const len = (0.5 + rnd() * 1.5) * ppu;
      g.strokeStyle = rnd() < 0.55 ? 'rgba(140,43,34,0.34)' : 'rgba(110,74,44,0.30)';
      g.beginPath();
      g.moveTo(x, z);
      g.quadraticCurveTo(x + len * 0.5, z - len * 0.45, x + len, z + len * 0.1);
      g.stroke();
    }

    // 碎石：硬边小多边形，贴在清晰带
    for (let i = 0; i < 190; i++) {
      const x = X(-42 + rnd() * 84);
      const z = Z(-16 + rnd() * 30);
      const s = (1.2 + rnd() * 2.6) * ppu;
      g.fillStyle = 'rgba(160,120,74,0.26)';
      g.strokeStyle = 'rgba(42,36,28,0.34)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(x - s, z + s * 0.2);
      g.lineTo(x - s * 0.2, z - s * 0.8);
      g.lineTo(x + s, z - s * 0.1);
      g.lineTo(x + s * 0.3, z + s * 0.9);
      g.closePath();
      g.fill();
      g.stroke();
    }
  });

  // ---- 山影：两层黑风山脊（远、中） ---------------------------------------------
  const ridge = (pts, fill, z, s, order) => H.popup(pts, (P) => {
    P.fill(fill);
    P.innerShade(C.ink, { alpha: 0.30, blurPx: 10 });
  }, { x: 0, z, scale: s, res: 0.5, order });

  const ridgePts = [
    [-46, 0], [-38, 9], [-31, 5], [-24, 15], [-16, 7], [-8, 19], [2, 9],
    [12, 17], [21, 8], [30, 14], [38, 6], [46, 11], [46, 0],
  ];
  ridge(ridgePts, C.ochreD, -38, 1.0, 2);
  ridge(ridgePts.map((p, i) => [p[0] * 0.72, p[1] * (0.62 + (i % 3) * 0.1)]), C.jade, -32, 1.0, 3);

  // ---- 黑风洞：四层收口 + 挖出来的描边环（照火焰山芭蕉洞的做法） -------------------
  const archRaw = [
    [-3.4, 0], [-3.4, 3.0], [-2.6, 4.4], [-1.1, 5.1], [1.1, 5.1],
    [2.6, 4.4], [3.4, 3.0], [3.4, 0],
  ];
  const scaleArch = (k) => archRaw.map(([x, y]) => [x * k, y * k]);
  const arch = scaleArch(1.0);
  const CAVE_X = 0, CAVE_Z = -21;

  // 洞里：袈裟供台（先立，会被立面挡住一半，只从洞里露出来）
  H.popup([[-1.95, 0], [1.95, 0], [1.95, 0.46], [-1.95, 0.46]], withPrint((P) => {
    P.fill(C.ochreD);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 8 });
    P.outline(C.gold, { widthPx: 1.8, misregPx: [0.5, -0.6], alpha: 0.4 });
  }, C, 'wall'), { x: CAVE_X, z: CAVE_Z - 0.74, scale: 1, res: 0.9, order: 15, solid: 0 });
  const cashaHinge = H.popup([[-0.95, 0.46], [0.95, 0.46], [0.78, 3.05], [-0.78, 3.05]], withPrint((P) => {
    P.fill(C.gold);
    P.g.globalAlpha = 0.5;
    P.g.strokeStyle = C.ember;
    P.g.lineWidth = 2;
    for (let i = 1; i < 5; i++) {
      P.g.beginPath();
      P.g.moveTo(P.box.x0 + 4, P.box.y0 + (P.box.h * i) / 5);
      P.g.lineTo(P.box.x1 - 4, P.box.y0 + (P.box.h * i) / 5);
      P.g.stroke();
    }
    P.g.globalAlpha = 1;
    P.innerShade(C.burnt, { alpha: 0.28, blurPx: 6 });
  }, C, 'cloth'), { x: CAVE_X, z: CAVE_Z - 0.66, scale: 1, res: 0.9, order: 16, solid: 0 });
  cashaHinge.group.name = 'casha';

  // 洞里收口：hole 传空数组会让 makeCard 的 Path 崩（Path.setFromPoints 读 undefined.x），
  // 所以「实心那块」走 noHoles 分支。
  const ring = (outer, inner, z, fill, order) => {
    const opts = { x: CAVE_X, z, scale: 1, res: 0.6, order };
    if (inner.length) opts.holes = [inner];
    H.popup(outer, (P) => {
      P.fill(fill);
      P.innerShade(C.ink, { alpha: 0.26, blurPx: 6 });
    }, opts);
  };

  ring(scaleArch(0.66), [], CAVE_Z - 0.9, C.ink, 10);                     // 洞底那块暗
  ring(scaleArch(0.84), scaleArch(0.66), CAVE_Z - 0.45, '#2a1b13', 11);   // 第一圈收口
  ring(scaleArch(0.98), scaleArch(0.84), CAVE_Z - 0.05, '#40291c', 12);   // 第二圈收口
  // 洞门立面（挖空）+ 洞口的墨环：环是「挖出来」的，不用 stroke（stroke 的宽度按形状单位算，会外扩）
  H.popup(arch, withPrint((P) => {
    P.fill(C.ochreD);
    P.innerShade(C.ink, { alpha: 0.20, blurPx: 8 });
  }, C, 'wall'), { x: CAVE_X, z: CAVE_Z + 0.5, scale: 1, res: 0.7, order: 13, holes: [scaleArch(0.92)] });
  H.popup(scaleArch(1.09), (P) => {
    P.fill(C.ink);
  }, { x: CAVE_X, z: CAVE_Z + 0.53, scale: 1, res: 0.6, order: 14, holes: [scaleArch(0.99)] });

  // 洞两侧的乱石垛，把洞口挤在山壁里，而不是孤零零一扇门
  const blockPts = (w, h, j) => [
    [-w, 0], [-w * (1 - j), h * 0.55], [-w * 0.35, h], [w * 0.3, h * (0.9 - j * 0.2)],
    [w * (1 + j * 0.3), h * 0.5], [w, 0],
  ];
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    const d = 1.4 + (i >> 1) * 1.9;
    const s = 0.9 + ((i * 7) % 5) * 0.14;
    H.popup(blockPts(2.1 + (i % 3) * 0.5, 2.6 + ((i * 5) % 4) * 0.7, (i % 4) * 0.06), withPrint((P) => {
      P.fill(i % 3 === 0 ? C.jade : C.ochreD);
      P.innerShade(C.ink, { alpha: 0.32, blurPx: 9 });
    }, C, 'wall'), {
      x: CAVE_X + side * (4.2 + d), z: CAVE_Z - (i % 3) * 0.7, scale: s, res: 0.6, order: 8,
    });
  }

  // 近树把视线向洞口收拢，洞前中心留给袈裟、熊罴怪和走动路线。
  const pineScreen = [[-0.90, 0], [-0.50, 1.65], [-0.63, 2.65], [-2.42, 3.22],
    [-1.02, 3.63], [-2.68, 4.48], [-0.85, 4.58], [-1.34, 5.50], [-0.10, 5.28],
    [0.48, 6.18], [0.69, 4.88], [2.50, 4.55], [1.25, 4.18], [2.65, 3.72],
    [0.75, 3.28], [0.55, 1.9], [0.65, 0]];
  for (const [x, z, scale, yaw, fill] of [[-8.7, -1.4, 1.42, 0.32, '#263e36'],
    [9.1, -2.55, 1.56, -0.24, '#2c4438'], [-11.0, -9.2, 1.33, -0.14, '#385044'],
    [10.5, -11.0, 1.20, 0.16, '#3a5042']]) {
    H.popup(pineScreen, (P) => {
      P.fill(fill);
      P.innerShade(C.ink, { alpha: 0.43, blurPx: 7 });
      P.outline('#647663', { widthPx: 0.11, alpha: 0.55 });
    }, { x, z, yaw, scale, res: 0.9, order: 45 });
  }

  // ---- 山上的枯树与乱石（近中景，站在清晰带里） ----------------------------------
  const treePts = [
    [-0.34, 0], [-0.26, 2.4], [-0.10, 3.3], [0.06, 3.2], [0.18, 2.2], [0.30, 0],
  ];
  const branchPts = (lean, len) => [
    [-0.08, 0], [len * 0.6, lean * 0.6], [len, lean], [len * 0.95, lean + 0.22], [len * 0.2, 0.24],
  ];
  const treeAt = (x, z, s, i) => {
    H.popup(treePts, withPrint((P) => {
      P.fill(C.burnt);
      P.g.globalAlpha = 0.55;
      P.g.strokeStyle = C.ink;
      P.g.lineWidth = 2;
      for (let k = 1; k < 4; k++) {
        P.g.beginPath();
        P.g.moveTo(P.box.x0 + P.box.w * 0.2, P.box.y0 + (P.box.h * k) / 4);
        P.g.lineTo(P.box.x0 + P.box.w * 0.8, P.box.y0 + (P.box.h * k) / 4 - 6);
        P.g.stroke();
      }
      P.g.globalAlpha = 1;
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
    }, C, 'hide'), { x, z, scale: s, res: 0.7, order: 20 + i, solid: 0.18 });
    H.popup(branchPts(-1.5, 1.7), (P) => {
      P.fill(C.burnt);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
    }, { x: x + 0.1 * s, z: z - 0.09, yaw: 0.4, scale: s, res: 0.6, order: 20 + i, parent: null, solid: 0 });
    H.popup(branchPts(1.3, 1.4), (P) => {
      P.fill(C.burnt);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
    }, { x: x - 0.12 * s, z: z - 0.12, yaw: -0.5, scale: s, res: 0.6, order: 20 + i, solid: 0 });
  };
  treeAt(-8.6, -11.4, 1.5, 1);
  treeAt(9.4, -12.2, 1.35, 2);
  treeAt(-5.2, 4.6, 1.15, 3);
  treeAt(6.2, 6.4, 0.95, 4);

  // 乱石：三组，每组 3–5 块，z 各差一层（不叠在同一深度）
  const rockPts = (w, h) => [
    [-w, 0], [-w * 0.78, h * 0.52], [-w * 0.2, h], [w * 0.42, h * 0.86],
    [w, h * 0.44], [w * 0.8, 0],
  ];
  let rockSeed = 0;
  const rockGroup = (cx, cz, n, sBase) => {
    for (let i = 0; i < n; i++) {
      const s = sBase * (0.7 + ((rockSeed * 13) % 11) / 22);
      const w = 0.8 + ((rockSeed * 7) % 9) / 10;
      const h = 0.5 + ((rockSeed * 5) % 7) / 14;
      H.popup(rockPts(w, h), withPrint((P) => {
        P.fill(rockSeed % 3 === 0 ? C.jade : C.ochreD);
        P.innerShade(C.ink, { alpha: 0.34, blurPx: 7 });
      }, C, 'wall'), {
        x: cx + (((rockSeed * 17) % 13) - 6) * 0.34,
        z: cz + (((rockSeed * 11) % 9) - 4) * 0.16,
        scale: s,
        res: 0.7,
        order: 30 + i,
      });
      rockSeed++;
    }
  };
  rockGroup(-6.4, -8.2, 5, 1.0);
  rockGroup(7.0, -6.4, 4, 0.9);
  rockGroup(1.8, -13.0, 5, 1.1);
  rockGroup(-10.4, 1.2, 3, 0.8);
  rockGroup(10.8, 0.6, 4, 0.85);

  // ---- 杂草与断枝：林下那层碎东西，把清晰带填满 ----------------------------------
  // 12 丛草（每丛 3 片斜刃）+ 14 根断枝 = 50 片，成组分布、组间留空。
  const bladePts = (lean, h, w) => [
    [-w, 0], [-w * 0.4, h * 0.55], [lean - w * 0.5, h], [lean + w * 0.5, h], [w * 0.4, h * 0.55], [w, 0],
  ];
  const twigPts = (len, thick) => [
    [-len * 0.5, -thick], [len * 0.5, -thick * 0.6], [len * 0.54, thick * 0.5], [-len * 0.46, thick],
  ];
  let tuftSeed = 0;
  const tuft = (cx, cz, s0) => {
    for (let i = 0; i < 3; i++) {
      const lean = -0.5 + ((tuftSeed * 7) % 9) / 9;
      H.popup(bladePts(lean, 0.7 + ((tuftSeed * 5) % 7) / 16, 0.06), withPrint((P) => {
        P.fill(tuftSeed % 2 ? C.jade : C.ochreD);
        P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
      }, C, 'hide'), {
        x: cx + (i - 1) * 0.22,
        z: cz + (i - 1) * 0.09,
        scale: s0 * (0.9 + ((tuftSeed * 3) % 5) / 20),
        res: 0.8,
        order: 50 + i,
      });
      tuftSeed++;
    }
  };
  const tuftSpots = [
    [-9.8, -5.4], [-7.8, 2.6], [-3.2, -6.4], [-1.4, 6.8], [2.6, 5.2], [4.4, -3.6],
    [8.2, 1.4], [9.8, -8.6], [-11.2, -9.2], [11.6, 7.2], [-6.2, 7.4], [6.8, -10.8],
  ];
  tuftSpots.forEach(([x, z], i) => tuft(x, z, 1.0 + (i % 3) * 0.16));

  let twigSeed = 0;
  const twigSpots = [
    [-5.2, -3.2], [-4.4, 4.2], [-1.8, -9.4], [1.2, 1.6], [3.4, -8.2], [5.6, 2.8],
    [7.4, -5.2], [8.8, 4.6], [-8.8, 0.4], [-10.2, -7.2], [10.4, -2.4], [11.2, 2.2],
    [-2.6, -11.6], [4.2, 7.2],
  ];
  twigSpots.forEach(([x, z], i) => {
    H.popup(twigPts(0.9 + ((twigSeed * 5) % 7) / 8, 0.05), withPrint((P) => {
      P.fill(C.burnt);
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 });
    }, C, 'hide'), {
      x,
      z,
      yaw: ((twigSeed * 37) % 180) * 0.0175,
      scale: 0.9 + (i % 3) * 0.18,
      res: 0.8,
      order: 56 + (i % 6),
    });
    twigSeed++;
  });

  // ---- 熊罴怪：洞门口站着的纸人 ------------------------------------------------
  const BEAR = {
    id: 'xiongpi',
    name: '熊罴怪',
    role: '黑风洞主 · 熊罴怪',
    badge: '据第16–17回改写，非原文',
    x: 4.6,
    z: -14.2,
    scale: 1.0,
    lines: [
      '我自小儿在这黑风山修行，烧火守洞，你打上门来做甚。（第16回）',
      '那领袈裟，是老院主自己放的火，我不过趁乱收了来。（第16回）',
      '要斗便斗——进我洞里来，看我手段。（第17回）',
      '菩萨变作凌虚子送仙丹，我着了道；这箍儿套上，取不下来了。（第17回）',
    ],
  };

  const bearCards = () => {
    const body = [
      [-0.46, 0.0], [0.46, 0.0], [0.52, 1.10], [0.40, 1.86], [-0.40, 1.86], [-0.52, 1.10],
    ];
    const head = [
      [-0.34, 1.80], [0.34, 1.80], [0.40, 2.28], [0.14, 2.56], [-0.14, 2.56], [-0.40, 2.28],
    ];
    const muzzle = [
      [-0.16, 1.94], [0.16, 1.94], [0.18, 2.16], [-0.18, 2.16],
    ];
    const armL = [[-0.62, 1.56], [-0.50, 1.52], [-0.44, 0.52], [-0.58, 0.50]];
    const armR = [[0.62, 1.56], [0.50, 1.52], [0.44, 0.52], [0.58, 0.50]];
    const staff = [[0.74, 0.06], [0.86, 0.10], [1.16, 2.42], [1.04, 2.44]];
    return [
      { pts: body, dz: 0.00, style: 'hide', paint: (P) => {
        P.fill(C.ink);
        P.innerShade(C.jade, { alpha: 0.24, blurPx: 8 });
      } },
      { pts: head, dz: 0.06, style: 'hide', paint: (P) => {
        P.fill(C.ink);
        P.innerShade(C.ink, { alpha: 0.2, blurPx: 6 });
      } },
      { pts: muzzle, dz: 0.10, style: 'hide', paint: (P) => {
        P.fill(C.ochre);
        P.g.fillStyle = C.ink;
        P.g.beginPath();
        P.g.arc(P.box.x0 + P.box.w / 2, P.box.y0 + P.box.h * 0.42, 2.2, 0, 6.283);
        P.g.fill();
      } },
      { pts: armL, dz: -0.08, style: 'hide', paint: (P) => { P.fill(C.ink); } },
      { pts: armR, dz: -0.10, style: 'hide', paint: (P) => { P.fill(C.ink); } },
      { pts: staff, dz: -0.16, style: 'metal', paint: (P) => {
        P.fill(C.gold);
        P.innerShade(C.ink, { alpha: 0.26, blurPx: 5 });
      } },
    ];
  };

  const bearHinges = bearCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: BEAR.x,
      z: BEAR.z + c.dz,
      scale: BEAR.scale,
      order: 40 + i,
      sway: 0.014,
      res: 2.6,
    });
    h.group.userData.personId = BEAR.id;
    h.group.userData.cardIndex = i;
    return h;
  });

  // ---- 主角 ------------------------------------------------------------------
  const wk = buildWukong(H, { x: 0, z: 3 });
  H.scene.add(wk.handle.pivot);      // 少了这行纸偶只是画在画布外，屏幕上只剩名牌
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);   // 同火焰山：纸偶略放大，远看才认得出

  // ---- 对话：点人 / 按 E -------------------------------------------------------
  let frozen = false;
  const dialog = createDialog({ onClose: () => { frozen = false; } });

  const openBear = () => {
    if (frozen) return null;
    frozen = true;
    dialog.open(BEAR);
    return BEAR;
  };

  // ---- P3-02：供台上的袈裟（本场探索线索） ---------------------------------------
  // 文案按第 16–17 回改写，不是原文；badge 与另外四景同一口径。
  const CASHA = {
    name: '袈裟',
    role: '黑风洞 · 供台',
    badge: '据第16–17回改写，非原文',
    lines: [
      '那领袈裟是观音院的宝贝，老院主怕留不住，夜里竟自己放起火来。',
      '黑熊精看见火光，不救火，趁乱把那领袈裟收了，回洞供在石台上。（第16回）',
      '后来孙悟空请来观音，才把这位黑风洞主收作守山大神，袈裟原样还了回来。（第17回）',
      '现在它就在洞里石台上：一块金线绣的方布，边角还带着烟痕。',
    ],
  };
  const quest = createQuest('看清黑风洞里的袈裟');

  const openCasha = () => {
    if (frozen) return null;
    frozen = true;
    quest.read();
    dialog.open(CASHA);
    return CASHA;
  };

  // 点到石台上的袈裟就开对话：射线只打袈裟那一组卡，不误伤人。
  const pickCasha = (ev) => {
    const canvas = H.scene.userData.canvas || document.querySelector('canvas');
    if (!canvas || !cashaHinge) return false;
    const r = canvas.getBoundingClientRect();
    const p = new THREE.Vector2(
      ((ev.clientX - r.left) / r.width) * 2 - 1,
      -((ev.clientY - r.top) / r.height) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p, H.camera);
    return ray.intersectObjects([cashaHinge.group], true).length > 0;
  };
  document.addEventListener('pointerdown', (ev) => {
    if (dialog.isOpen()) return;
    if (pickCasha(ev)) {
      ev.preventDefault();
      openCasha();
    }
  }, true);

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
    const hits = ray.intersectObjects(bearHinges.map((h) => h.group), true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && !o.userData.personId) o = o.parent;
      if (o && o.userData.personId) return o.userData.personId;
    }
    return null;
  };

  document.addEventListener('keydown', (ev) => {
    if ((ev.key === 'e' || ev.key === 'E') && !dialog.isOpen()) {
      const at = wk.handle.group.position;
      const dBear = Math.hypot(BEAR.x - at.x, BEAR.z - at.z);
      // 熊罴怪就在洞口边上：贴到他身上时 E 先说话；站在洞门正中（x 在洞口宽度内）时 E 看袈裟。
      const caveAhead = Math.abs(at.x - CAVE_X) < 3.2 && at.z < -11 &&
        Math.hypot(CAVE_X - at.x, CAVE_Z + 1.5 - at.z) < 9;
      if (dBear < 3.2) {
        ev.preventDefault();
        openBear();
      } else if (caveAhead) {
        ev.preventDefault();
        openCasha();
      }
    }
  });

  // ---- 头顶名牌：世界坐标投到屏幕，字是真 DOM，不随纸片糊 ------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tag = document.createElement('span');
  tag.className = 'pd-tag npc';
  tag.textContent = BEAR.name;
  tagLayer.appendChild(tag);
  // 主角名牌：与火焰山同口径（纸色底 + 朱砂细框），是画面里第一眼锚点
  const heroTag = document.createElement('span');
  heroTag.className = 'pd-tag hero';
  heroTag.textContent = '孙悟空';
  tagLayer.appendChild(heroTag);
  const tagV = new THREE.Vector3();
  const HEAD_Y = 2.62 * BEAR.scale;

  addHotspots(H, dialog, [
    { name: CASHA.name, position: [CAVE_X, 3.6, CAVE_Z - 0.66], open: openCasha },
    { name: BEAR.name, position: [BEAR.x, HEAD_Y + 0.8, BEAR.z], open: openBear, talk: true },
  ]);
  H.start();

  const clock = () => {
    if (!H.frame && !H.renderer) return;
    tagV.set(BEAR.x, HEAD_Y, BEAR.z).project(H.camera);
    const sx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    const inFront = tagV.z < 1;
    const heroAt = wk.handle.group.position;
    const dBear = Math.hypot(BEAR.x - heroAt.x, BEAR.z - heroAt.z);
    const farNpc = dBear > 8;
    tag.classList.toggle('far', farNpc);
    tag.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    tagV.set(heroAt.x, heroAt.y + 4.7, heroAt.z).project(H.camera);
    const hx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const hy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    // 走到熊罴怪身边时两张名牌会挤在一起：主角名往右挪开、并抬高一行，两块字互不压边
    const near = !farNpc && dBear < 4.6;
    const dx = near ? 60 : 0;
    const dy = near ? -16 : 0;
    heroTag.style.transform = 'translate(-50%,-100%) translate(' + (hx + dx).toFixed(1) + 'px,' + (hy + dy).toFixed(1) + 'px)';
    heroTag.classList.toggle('off', tagV.z >= 1);
    requestAnimationFrame(clock);
  };
  requestAnimationFrame(clock);

  // ---- 调试钩子：生产只留对话开关（与火焰山同口径） ------------------------------
  const api = { dialogOpen: () => (typeof dialog.isOpen === 'function' ? dialog.isOpen() : !!dialog.isOpen), closeDialog: () => dialog.close() };
  if (H.flags.TEST) {
    api.bear = { id: BEAR.id, name: BEAR.name, x: BEAR.x, z: BEAR.z, cards: bearHinges.length };
    api.openBear = openBear;
    api.dialog = dialog;
    api.isFrozen = () => frozen;
    api.pickAt = pickPerson;
    api.casha = { name: CASHA.name, x: CAVE_X, z: CAVE_Z - 0.66 };
    api.openCasha = openCasha;
    api.questCount = () => quest.count;
    api.questDone = () => quest.done;
  }
  window.__heifengshan = api;
} catch (err) {
  fail(err);
}
