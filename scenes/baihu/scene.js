// 白虎岭纸模场景（P6-2，第 61 轮）
//
// 回目：第二十七回「尸魔三戏唐三藏　圣僧恨逐美猴王」。这一站只有一回，是全书第一个
// 「师父把悟空赶走」的地方，所以画面要读得出：峻岭、三座坟冢（白骨精三变的三次伪装）、
// 白骨夫人站在岭上。例：白骨在纸面上不能是白的（纸本身就白），改用「骨灰青 + 朱砂」压住。
//
// 台词据第二十七回情节改写，非原著原文；徽标写明「据第27回改写」。

import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#f3e7cd', deep: '#e6d6b6', ochre: '#cfb994', ochreD: '#b19672',
  bone: '#c9c2b0', boneD: '#a49c88', burnt: '#8c2b22', ember: '#b03a2e',
  shadow: '#8a7a58', gold: '#b8934a', jade: '#4a6b5e', ink: '#2a241c',
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);

const fail = (err) => {
  const box = document.getElementById('fallback');
  if (box) {
    box.hidden = false;
    box.textContent = '纸模场景起不来（' + (err && err.message ? err.message : err) + '）：换一个支持 WebGL 的浏览器，或在主站里继续看舆图。';
  }
  window.__bhErr = String((err && err.stack) || err);
  console.error(err);
};

try {
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 42, dist: 60, target: [0, 1.8, -8] },
    // 入场帧的第一要件是看清主角：createHarness 的 focus 会把清晰面对准地标，
    // 站在 z=3 的悟空离它十几步，恰好落进 PaperPost 的虚化带（第 90 轮返工）。
    // 不给 focus，镜头从第一帧就跟着他；中景地标靠 target 与 haze 兜住。
    // 清晰带（focusBand）放宽到 0.9、过渡拉到 0.55：主角在焦平面（零虚化），
    // 十几步外的地标只吃一点点，远景仍虚。只压 maxBlur 不够（地标边缘能量只剩四分之一）。
    lens: { fov: 28, focusBand: 0.9, ramp: 0.55, maxBlur: 12 },
    bounds: { x0: -50, x1: 50, z0: -42, z1: 30 },
    walkArea: { x0: -13, x1: 13, z0: -14, z1: 8 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
  }

  // ---- 地面：白虎岭是秃岭，土色偏灰，骨白碎屑撒在清晰带 ---------------------------
  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    d.washes([C.deep, C.bone], {
      scales: [[80, 210, 540, 0.13], [220, 60, 150, 0.08], [600, 12, 34, 0.05]],
    });

    // 岭上的干裂纹：比火焰山短、比黑风山硬
    g.lineWidth = 1.4;
    for (let i = 0; i < 300; i++) {
      const x = X(-42 + rnd() * 84);
      const z = Z(-18 + rnd() * 32);
      const len = (1.2 + rnd() * 3.6) * ppu;
      g.strokeStyle = rnd() < 0.6 ? 'rgba(42,36,28,0.30)' : 'rgba(120,110,92,0.34)';
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(x + len * (0.6 + rnd() * 0.4), z + (rnd() - 0.5) * len * 0.5);
      g.lineTo(x + len, z + (rnd() - 0.5) * len * 0.7);
      g.stroke();
    }

    // 骨白碎屑：小尖三角，散而不匀（有三处更密，正对三座坟）
    const graves = [[-5.6, -9.2], [2.4, -11.0], [8.8, -7.4]];
    for (let i = 0; i < 230; i++) {
      let x, z;
      if (i % 3 === 0) {
        const gr = graves[i % 3];
        x = X(gr[0] + (rnd() - 0.5) * 5);
        z = Z(gr[1] + (rnd() - 0.5) * 4);
      } else {
        x = X(-40 + rnd() * 80);
        z = Z(-16 + rnd() * 30);
      }
      const s = (1.2 + rnd() * 2.4) * ppu;
      g.fillStyle = rnd() < 0.5 ? 'rgba(201,194,176,0.42)' : 'rgba(164,156,136,0.36)';
      g.strokeStyle = 'rgba(42,36,28,0.22)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x - s, z + s * 0.4);
      g.lineTo(x + s * 0.1, z - s * 0.9);
      g.lineTo(x + s, z + s * 0.5);
      g.closePath();
      g.fill();
      g.stroke();
    }
  });

  // ---- 岭：两层远脊 + 三座尖峰 ---------------------------------------------------
  const ridge = (pts, fill, z, order) => H.popup(pts, (P) => {
    P.fill(fill);
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 11 });
  }, { x: 0, z, scale: 1, res: 0.5, order });

  const farPts = [
    [-46, 0], [-39, 14], [-33, 7], [-26, 19], [-19, 9], [-11, 22], [-3, 11],
    [5, 24], [13, 10], [21, 18], [29, 8], [37, 15], [46, 6], [46, 0],
  ];
  ridge(farPts, C.ochreD, -38, 2);
  ridge(farPts.map((p, i) => [p[0] * 0.74, p[1] * (0.54 + (i % 4) * 0.12)]), C.boneD, -32, 3);

  // 三座尖峰（白骨岭的「白」靠峰顶的一抹骨色，不靠纯白）
  const peak = (x, z, w, h, order) => {
    H.popup([[-w, 0], [-w * 0.34, h * 0.62], [-w * 0.06, h], [w * 0.22, h * 0.7], [w, 0]],
      withPrint((P) => {
        P.fill(C.ochreD);
        P.innerShade(C.ink, { alpha: 0.3, blurPx: 9 });
        P.g.globalAlpha = 0.5;
        P.g.fillStyle = C.bone;
        P.g.beginPath();
        P.g.moveTo(P.box.x0 + P.box.w * 0.36, P.box.y0 + P.box.h * 0.08);
        P.g.lineTo(P.box.x0 + P.box.w * 0.52, P.box.y0 + P.box.h * 0.62);
        P.g.lineTo(P.box.x0 + P.box.w * 0.7, P.box.y0 + P.box.h * 0.2);
        P.g.closePath();
        P.g.fill();
        P.g.globalAlpha = 1;
      }, C, 'wall'), { x, z, scale: 1, res: 0.42, order });
  };
  peak(-16, -26, 9, 15, 4);
  peak(2, -29, 12, 19, 5);
  peak(17, -25, 8.5, 13, 6);

  // ---- 三座坟冢：每座一个土丘 + 一块碑 + 一杆纸幡 --------------------------------
  const moundPts = [[-2.4, 0], [-1.9, 1.1], [-0.8, 1.75], [0.8, 1.75], [1.9, 1.1], [2.4, 0]];
  const stonePts = [[-0.42, 0], [-0.36, 1.25], [0.34, 1.3], [0.42, 0]];
  const flagPts = [[0, 0], [0, 2.5], [0.06, 2.5], [0.06, 0]];
  const bannerPts = [[0.06, 2.5], [0.9, 2.36], [1.0, 1.9], [0.06, 2.02]];
  const graveHinges = [];
  const grave = (x, z, s, order) => {
    const mound = H.popup(moundPts, withPrint((P) => {
      P.fill(C.ochre);
      P.innerShade(C.ink, { alpha: 0.44, blurPx: 8 });
      P.outline(C.bone, { widthPx: 2.0, misregPx: [0.6, -0.8], alpha: 0.42 });
    }, C, 'wall'), { x, z, scale: s, res: 0.65, order });
    mound.group.userData.graveIndex = graveHinges.length;
    graveHinges.push(mound);
    H.popup(stonePts, withPrint((P) => {
      P.fill(C.boneD);
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
      P.g.globalAlpha = 0.6;
      P.g.strokeStyle = C.ink;
      P.g.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        P.g.beginPath();
        P.g.moveTo(P.box.x0 + 4, P.box.y0 + (P.box.h * i) / 5);
        P.g.lineTo(P.box.x1 - 4, P.box.y0 + (P.box.h * i) / 5);
        P.g.stroke();
      }
      P.g.globalAlpha = 1;
    }, C, 'wall'), { x, z: z - 0.1, scale: s * 0.86, res: 1.0, order: order + 1 });
    H.popup(flagPts, (P) => { P.fill(C.ink); }, { x: x + 1.15 * s, z: z - 0.2, scale: s, res: 0.8, order: order + 2, solid: 0 });
    H.popup(bannerPts, withPrint((P) => {
      P.fill(C.bone);
      P.g.globalAlpha = 0.8;
      P.g.fillStyle = C.ember;
      P.g.fillRect(P.box.x0 + 3, P.box.y0 + 4, P.box.w * 0.3, 3);
      P.g.globalAlpha = 1;
    }, C, 'cloth'), { x: x + 1.15 * s, z: z - 0.26, scale: s, res: 0.9, order: order + 3, solid: 0 });
  };
  grave(-5.6, -9.2, 1.0, 10);
  grave(2.4, -11.0, 1.15, 14);
  grave(8.8, -7.4, 0.9, 18);

  // ---- P3-03：三座坟冢各承载白骨精的一次变化（第 27 回） ----------------------
  // 任意顺序可发现；每座只记一次，集齐三座转完成。文案按第 27 回改写，不是原文。
  const GRAVE_CLUES = [
    {
      name: '坟一 · 送饭的女子',
      role: '白虎岭 · 白骨精一变',
      badge: '据第27回改写，非原文',
      lines: [
        '第一变是个月貌花容的女儿，提着一罐子素饭，说是给师父送斋。',
        '孙悟空一眼看穿，举棒便打；她丢下一具假尸首，真身先走了。（第27回）',
      ],
    },
    {
      name: '坟二 · 寻女的老妇',
      role: '白虎岭 · 白骨精二变',
      badge: '据第27回改写，非原文',
      lines: [
        '第二变是个年满八旬的老妇人，一步一声哭，说是来寻女儿的。',
        '又是一棒下去，坟头多了一具老婆婆的尸首，真身还是走了。（第27回）',
      ],
    },
    {
      name: '坟三 · 寻妻女的老翁',
      role: '白虎岭 · 白骨精三变',
      badge: '据第27回改写，非原文',
      lines: [
        '第三变是个白头老翁，拄着拐杖念经，说来找妻子和女儿。',
        '第三棒落下，这回她不装了，脱了皮囊就走。（第27回）',
      ],
    },
  ];
  const graveQuest = createQuest('看完岭下三座坟冢', GRAVE_CLUES.length, '完成 · 白骨精三变都看清了（3 / 3）');
  const graveSeen = GRAVE_CLUES.map(() => false);
  const disguises = [
    // 提饭罐的女子、弯腰的老妇、白须拄杖的老翁。
    [[-0.63, 0], [-0.31, 1.26], [-0.64, 1.12], [-1.03, 0.99], [-1.19, 1.56],
      [-0.8, 1.7], [-0.58, 1.5], [-0.34, 1.75], [-0.21, 2.08], [-0.24, 2.37],
      [0.05, 2.52], [0.29, 2.27], [0.18, 2.0], [0.35, 1.67], [0.65, 0]],
    [[-0.58, 0], [-0.34, 1.2], [-0.13, 1.69], [0.28, 1.93], [0.4, 2.16],
      [0.78, 2.20], [0.94, 1.94], [0.69, 1.72], [0.50, 1.49], [0.64, 1.18],
      [1.01, 1.04], [1.09, 0], [0.95, 0], [0.87, 0.88], [0.40, 1.02], [0.47, 0]],
    [[-0.56, 0], [-0.43, 1.45], [-0.65, 1.87], [-0.28, 2.08], [-0.34, 2.36],
      [-0.17, 2.65], [0.24, 2.65], [0.38, 2.39], [0.31, 2.11], [0.57, 1.83],
      [0.86, 1.66], [0.94, 2.13], [1.07, 2.13], [1.01, 0], [0.88, 0],
      [0.89, 1.46], [0.50, 1.52], [0.58, 0]],
  ];
  const graveShadows = disguises.map((pts, i) => {
    const mound = graveHinges[i];
    const shadow = H.popup(pts, (P) => {
      P.fill(['#514b53', '#454d58', '#393e48'][i]);
      P.outline('#e1d7b0', { widthPx: 0.095, alpha: 0.82 });
      if (i === 2) {
        const { g, box } = P;
        g.fillStyle = '#e1d7b0';
        g.beginPath();
        g.moveTo(box.x0 + box.w * 0.35, box.y0 + box.h * 0.15);
        g.lineTo(box.x0 + box.w * 0.62, box.y0 + box.h * 0.15);
        g.lineTo(box.x0 + box.w * 0.51, box.y0 + box.h * 0.40);
        g.fill();
      }
    }, { x: mound.x - 0.75, z: mound.z - 0.49, yaw: 0, scale: 1.62, res: 1.3, order: 23 });
    shadow.group.name = 'grave-shadow-' + i;
    shadow.group.visible = false;
    return shadow.group;
  });

  // ---- 枯树、乱石、骨片 ---------------------------------------------------------
  const trunkPts = [[-0.3, 0], [-0.22, 2.2], [-0.05, 3.1], [0.1, 3.0], [0.2, 2.0], [0.28, 0]];
  const branchPts = (lean, len) => [
    [-0.07, 0], [len * 0.6, lean * 0.6], [len, lean], [len * 0.94, lean + 0.2], [len * 0.18, 0.22],
  ];
  const treeAt = (x, z, s, i) => {
    H.popup(trunkPts, withPrint((P) => {
      P.fill(C.boneD);
      P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
    }, C, 'hide'), { x, z, scale: s, res: 0.7, order: 22 + i, solid: 0.16 });
    H.popup(branchPts(-1.4, 1.6), (P) => { P.fill(C.boneD); P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 }); },
      { x, z: z - 0.1, scale: s, res: 0.6, order: 22 + i, solid: 0 });
    H.popup(branchPts(1.2, 1.3), (P) => { P.fill(C.boneD); P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 }); },
      { x, z: z - 0.14, yaw: 0.3, scale: s, res: 0.6, order: 22 + i, solid: 0 });
  };
  treeAt(-9.8, -12.6, 1.4, 1);
  treeAt(11.2, -11.4, 1.25, 2);
  treeAt(-6.2, 5.4, 1.0, 3);
  treeAt(7.4, 4.2, 0.9, 4);

  const rockPts = (w, h) => [
    [-w, 0], [-w * 0.8, h * 0.5], [-w * 0.24, h], [w * 0.4, h * 0.88],
    [w, h * 0.46], [w * 0.82, 0],
  ];
  let seed = 0;
  const rocks = (cx, cz, n, sBase) => {
    for (let i = 0; i < n; i++) {
      H.popup(rockPts(0.75 + ((seed * 7) % 9) / 10, 0.45 + ((seed * 5) % 7) / 14), withPrint((P) => {
        P.fill(seed % 3 === 0 ? C.boneD : C.ochreD);
        P.innerShade(C.ink, { alpha: 0.32, blurPx: 7 });
      }, C, 'wall'), {
        x: cx + (((seed * 17) % 13) - 6) * 0.32,
        z: cz + (((seed * 11) % 9) - 4) * 0.15,
        scale: sBase * (0.75 + ((seed * 13) % 11) / 24),
        res: 0.7,
        order: 30 + i,
      });
      seed++;
    }
  };
  rocks(-7.2, -4.6, 5, 1.0);
  rocks(6.6, -4.0, 4, 0.9);
  rocks(0.2, -13.6, 5, 1.05);
  rocks(-11.0, 1.8, 3, 0.8);
  rocks(10.4, 1.2, 4, 0.85);

  // 骨片：斜插在地上的小白片，只在不挡路的地方
  const shardPts = [[-0.14, 0], [-0.05, 0.62], [0.12, 0.58], [0.16, 0]];
  const shardSpots = [
    [-4.6, -6.6], [-3.4, -7.8], [-2.2, -5.4], [1.2, -8.4], [2.8, -6.2], [3.6, -9.6],
    [7.6, -5.0], [8.4, -8.6], [9.6, -6.4], [-8.4, -2.2], [-9.2, 0.6], [5.2, 2.4],
    [6.4, -1.2], [-1.6, 3.4], [-10.6, -5.4], [10.8, -3.4], [0.8, 3.8], [-5.2, 6.2],
    [9.2, 4.6], [-3.0, -12.2],
    [-6.8, -3.8], [2.2, -2.4], [4.8, -11.2], [-9.6, -10.2], [7.2, 3.2], [-1.8, -1.2],
    [5.6, -6.8], [-7.4, 1.4], [3.2, 6.2], [-2.6, -9.8], [10.2, -9.4], [-11.2, -2.6],
  ];
  shardSpots.forEach(([x, z], i) => {
    H.popup(shardPts, withPrint((P) => {
      P.fill(C.bone);
      P.innerShade(C.boneD, { alpha: 0.3, blurPx: 4 });
    }, C, 'hide'), { x, z, yaw: (i % 7) * 0.42, scale: 0.9 + (i % 4) * 0.16, res: 0.9, order: 42 + (i % 5) });
  });

  // 枯草：岭上草少，八丛就够
  const bladePts = (lean, h, w) => [
    [-w, 0], [-w * 0.4, h * 0.55], [lean - w * 0.5, h], [lean + w * 0.5, h], [w * 0.4, h * 0.55], [w, 0],
  ];
  const tuftSpots = [[-8.0, 3.6], [-1.2, 5.6], [3.6, 4.4], [8.8, 6.2], [-10.2, -7.6], [11.4, 2.8], [1.4, -4.2], [-4.4, -1.6], [6.8, -12.4], [-6.4, -13.2]];
  let ts = 0;
  tuftSpots.forEach(([cx, cz], gi) => {
    for (let i = 0; i < 2; i++) {
      H.popup(bladePts(-0.4 + ((ts * 7) % 9) / 11, 0.62 + ((ts * 5) % 7) / 18, 0.05), withPrint((P) => {
        P.fill(C.boneD);
        P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
      }, C, 'hide'), {
        x: cx + (i - 0.5) * 0.2,
        z: cz + (i - 0.5) * 0.08,
        scale: 0.95 + (gi % 3) * 0.14,
        res: 0.9,
        order: 48 + i,
      });
      ts++;
    }
  });

  // ---- 白骨夫人 -----------------------------------------------------------------
  // 骨白的身架 + 朱砂的衣，放在岭下正中偏左，正对三座坟。
  const BONE = {
    id: 'baigufuren',
    name: '白骨夫人',
    role: '白虎岭 · 白骨夫人',
    badge: '据第27回改写，非原文',
    x: -1.2,
    z: -15.0,
    scale: 1.05,
    lines: [
      '这岭上无人家，我提了饭来，是给师父吃的。（第27回）',
      '我老来丧女，只这一个女儿，你们打死了她。（第27回）',
      '我……我是来找妻子女儿的，你为何又打？（第27回）',
      '三变都被你识破——这一回，我脱了这皮囊走。（第27回）',
    ],
  };

  const boneCards = () => {
    const skirt = [[-0.42, 0.0], [0.42, 0.0], [0.34, 1.30], [-0.34, 1.30]];
    const torso = [[-0.30, 1.26], [0.30, 1.26], [0.34, 1.94], [-0.34, 1.94]];
    const head = [[-0.22, 1.90], [0.22, 1.90], [0.26, 2.30], [0.10, 2.50], [-0.10, 2.50], [-0.26, 2.30]];
    const armL = [[-0.50, 1.90], [-0.36, 1.86], [-0.28, 1.14], [-0.42, 1.10]];
    const armR = [[0.50, 1.90], [0.36, 1.86], [0.28, 1.14], [0.42, 1.10]];
    const basket = [[0.46, 0.86], [0.86, 0.92], [0.82, 1.20], [0.50, 1.16]];
    return [
      { pts: skirt, dz: 0.00, style: 'cloth', paint: (P) => {
        P.fill(C.ember);
        P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
      } },
      { pts: torso, dz: 0.05, style: 'cloth', paint: (P) => {
        P.fill(C.ember);
        P.innerShade(C.boneD, { alpha: 0.24, blurPx: 6 });
      } },
      { pts: head, dz: 0.10, style: 'hide', paint: (P) => {
        P.fill(C.bone);
        P.innerShade(C.boneD, { alpha: 0.34, blurPx: 6 });
        P.g.fillStyle = C.ink;
        P.g.fillRect(P.box.x0 + P.box.w * 0.3, P.box.y0 + P.box.h * 0.42, 3, 3);
        P.g.fillRect(P.box.x0 + P.box.w * 0.62, P.box.y0 + P.box.h * 0.42, 3, 3);
      } },
      { pts: armL, dz: -0.07, style: 'hide', paint: (P) => { P.fill(C.bone); } },
      { pts: armR, dz: -0.09, style: 'hide', paint: (P) => { P.fill(C.bone); } },
      { pts: basket, dz: -0.14, style: 'cloth', paint: (P) => {
        P.fill(C.ochre);
        P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
      } },
    ];
  };

  const boneHinges = boneCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: BONE.x,
      z: BONE.z + c.dz,
      scale: BONE.scale,
      order: 44 + i,
      sway: 0.012,
      res: 2.4,
    });
    h.group.userData.personId = BONE.id;
    return h;
  });

  // ---- 主角 ------------------------------------------------------------------
  const wk = buildWukong(H, { x: 0, z: 3 });
  H.scene.add(wk.handle.pivot);      // 少了这行纸偶只是画在画布外，屏幕上只剩名牌
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);   // 同火焰山：纸偶略放大，远看才认得出

  // ---- 对话 ------------------------------------------------------------------
  let frozen = false;
  let visibleShadow = null;
  const dialog = createDialog({ onClose: () => {
    frozen = false;
    if (visibleShadow) visibleShadow.visible = false;
    visibleShadow = null;
  } });

  const openBone = () => {
    if (frozen) return null;
    frozen = true;
    dialog.open(BONE);
    return BONE;
  };

  const openGrave = (i) => {
    if (frozen) return null;
    const clue = GRAVE_CLUES[i];
    if (!clue) return null;
    frozen = true;
    visibleShadow = graveShadows[i];
    visibleShadow.visible = true;
    if (!graveSeen[i]) {
      graveSeen[i] = true;
      graveQuest.read();
    }
    // 集齐三座时，最后打开的那座补一句总收束，免得「完成」只停在计数上。
    const entry = graveQuest.done
      ? Object.assign({}, clue, { lines: clue.lines.concat('三座坟里都是假尸首：她每回丢下一具，真身早已走了。白虎岭上从此三冢并立。') })
      : clue;
    dialog.open(entry);
    return entry;
  };

  // 点到哪座坟就开哪座：射线只打三座坟的土丘。
  const pickGrave = (ev) => {
    const canvas = H.scene.userData.canvas || document.querySelector('canvas');
    if (!canvas) return -1;
    const r = canvas.getBoundingClientRect();
    const p = new THREE.Vector2(
      ((ev.clientX - r.left) / r.width) * 2 - 1,
      -((ev.clientY - r.top) / r.height) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p, H.camera);
    const hits = ray.intersectObjects(graveHinges.map((h) => h.group), true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && o.userData.graveIndex === undefined) o = o.parent;
      if (o && o.userData.graveIndex !== undefined) return o.userData.graveIndex;
    }
    return -1;
  };
  document.addEventListener('pointerdown', (ev) => {
    if (dialog.isOpen()) return;
    const gi = pickGrave(ev);
    if (gi >= 0) {
      ev.preventDefault();
      openGrave(gi);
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
    const hits = ray.intersectObjects(boneHinges.map((h) => h.group), true);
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
      // 站到哪座坟前就开哪座；离坟都远时才轮到白骨夫人说话。
      let near = -1, nearD = 3.6;
      graveHinges.forEach((h, i) => {
        const d = Math.hypot(h.x - at.x, h.z - at.z);
        if (d < nearD) { nearD = d; near = i; }
      });
      if (near >= 0) {
        ev.preventDefault();
        openGrave(near);
      } else if (Math.hypot(BONE.x - at.x, BONE.z - at.z) < 6.5) {
        ev.preventDefault();
        openBone();
      }
    }
  });

  // ---- 头顶名牌 ----------------------------------------------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tag = document.createElement('span');
  tag.className = 'pd-tag npc';
  tag.textContent = BONE.name;
  tagLayer.appendChild(tag);
  // 主角名牌：与火焰山同口径（纸色底 + 朱砂细框），是画面里第一眼锚点
  const heroTag = document.createElement('span');
  heroTag.className = 'pd-tag hero';
  heroTag.textContent = '孙悟空';
  tagLayer.appendChild(heroTag);
  const tagV = new THREE.Vector3();
  const HEAD_Y = 2.58 * BONE.scale;

  addHotspots(H, dialog, [
    ...graveHinges.map((h, i) => ({
      name: GRAVE_CLUES[i].name, position: [h.x, 2.1, h.z], open: () => openGrave(i),
    })),
    { name: BONE.name, position: [BONE.x, HEAD_Y + 0.8, BONE.z], open: openBone, talk: true },
  ]);
  H.start();

  const tick = () => {
    tagV.set(BONE.x, HEAD_Y, BONE.z).project(H.camera);
    const sx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    tag.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    tag.classList.toggle('off', tagV.z >= 1);
    const heroAt = wk.handle.group.position;
    const dBone = Math.hypot(BONE.x - heroAt.x, BONE.z - heroAt.z);
    tag.classList.toggle('far', dBone > 8);
    tagV.set(heroAt.x, heroAt.y + 4.7, heroAt.z).project(H.camera);
    const hx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const hy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    const hdx = dBone <= 8 && dBone < 4.6 ? 64 : 0;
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
    api.bone = { id: BONE.id, name: BONE.name, x: BONE.x, z: BONE.z, cards: boneHinges.length };
    api.openBone = openBone;
    api.dialog = dialog;
    api.isFrozen = () => frozen;
    api.pickAt = pickPerson;
    api.graves = graveHinges.map((h, i) => ({ i, x: h.x, z: h.z, name: GRAVE_CLUES[i].name }));
    api.openGrave = openGrave;
    api.graveQuest = () => ({ count: graveQuest.count, done: graveQuest.done });
  }
  window.__baihuling = api;
} catch (err) {
  fail(err);
}
