// 狮驼岭纸模场景（P6-4，第 63 轮）
//
// 回目：第七十四回「长庚传报魔头狠　行者施为变化能」至第七十七回「群魔欺本性　一体拜真如」。
// 这一站的画面不是打斗，是「岭」本身：八百里狮驼岭，三魔分据——青毛狮子怪、黄牙老象、
// 云程万里鹏。第七十五回原句「骷髅若岭，骸骨如林」，所以岭上堆骨，三面妖旗各写一位大王。
//
// 台词据第七十四至七十七回情节改写，非原著原文；徽标写明「据第74–77回改写」。

import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#f3e7cd', deep: '#e2d6b6', ochre: '#cdb894', ochreD: '#a98f6c',
  bone: '#cdc6b2', boneD: '#a89e88', jade: '#4c6b58', jadeD: '#33503f',
  ember: '#b03a2e', gold: '#b8934a', shadow: '#8d7b5c', ink: '#2a241c',
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);

const fail = (err) => {
  const box = document.getElementById('fallback');
  if (box) {
    box.hidden = false;
    box.textContent = '纸模场景起不来（' + (err && err.message ? err.message : err) + '）：换一个支持 WebGL 的浏览器，或在主站里继续看舆图。';
  }
  window.__stErr = String((err && err.stack) || err);
  console.error(err);
};

try {
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 42, dist: 62, target: [0, 1.8, -8] },
    // 入场帧的第一要件是看清主角：createHarness 的 focus 会把清晰面对准地标，
    // 站在 z=3 的悟空离它十几步，恰好落进 PaperPost 的虚化带（第 90 轮返工）。
    // 不给 focus，镜头从第一帧就跟着他；中景地标靠 target 与 haze 兜住。
    // 清晰带（focusBand）放宽到 0.9、过渡拉到 0.55：主角在焦平面（零虚化），
    // 十几步外的地标只吃一点点，远景仍虚。只压 maxBlur 不够（地标边缘能量只剩四分之一）。
    lens: { fov: 28, focusBand: 0.9, ramp: 0.55, maxBlur: 12 },
    bounds: { x0: -52, x1: 52, z0: -44, z1: 30 },
    walkArea: { x0: -13, x1: 13, z0: -15, z1: 8 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
  }

  // ---- 地面：岭下的碎石坡，越往上越冷（偏青灰） ------------------------------
  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    d.washes([C.deep, C.jadeD], {
      scales: [[90, 220, 520, 0.13], [240, 60, 140, 0.08], [640, 12, 30, 0.05]],
    });

    // 碎石：岭下遍地
    for (let i = 0; i < 560; i++) {
      const x = X(-44 + rnd() * 88);
      const z = Z(-20 + rnd() * 34);
      const r = (0.35 + rnd() * 1.1) * ppu;
      g.fillStyle = rnd() < 0.6 ? 'rgba(42,36,28,0.20)' : 'rgba(169,143,108,0.26)';
      g.beginPath();
      g.moveTo(x - r, z);
      g.lineTo(x - r * 0.2, z - r * 0.7);
      g.lineTo(x + r * 0.8, z - r * 0.2);
      g.lineTo(x + r * 0.5, z + r * 0.6);
      g.closePath();
      g.fill();
    }

    // 骨屑：靠近岭上骸骨一带更密
    for (let i = 0; i < 420; i++) {
      const nearBones = i % 2 === 0;
      const x = nearBones ? X(-12 + rnd() * 24) : X(-40 + rnd() * 80);
      const z = nearBones ? Z(-16 + rnd() * 10) : Z(-18 + rnd() * 30);
      const len = (0.6 + rnd() * 1.8) * ppu;
      g.strokeStyle = 'rgba(205,198,178,' + (0.22 + rnd() * 0.24).toFixed(2) + ')';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(x + len * (0.7 + rnd() * 0.4), z + (rnd() - 0.5) * 2);
      g.stroke();
    }

    // 干裂的硬线：让下半幅有边缘可数
    for (let i = 0; i < 320; i++) {
      const x = X(-44 + rnd() * 88);
      const z = Z(-20 + rnd() * 34);
      const len = (1.2 + rnd() * 3.4) * ppu;
      const a = rnd() * 6.2832;
      g.strokeStyle = rnd() < 0.6 ? 'rgba(42,36,28,0.30)' : 'rgba(76,107,88,0.26)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(x + Math.cos(a) * len, z + Math.sin(a) * len * 0.6);
      g.lineTo(x + Math.cos(a) * len * 1.7, z + Math.sin(a) * len * 1.1);
      g.stroke();
    }
  });

  // ---- 远山：三层，越远越淡 --------------------------------------------------
  const ridge = (pts, fill, z, order, res) => H.popup(pts, (P) => {
    P.fill(fill);
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 10 });
  }, { x: 0, z, scale: 1, res: res || 0.45, order });

  const skyPts = [
    [-48, 0], [-40, 18], [-33, 9], [-25, 23], [-17, 11], [-9, 19], [0, 10],
    [8, 22], [17, 10], [25, 17], [33, 8], [41, 14], [48, 0],
  ];
  // 山脊压一道窄条纸：山与天、山与山的界线靠它，不靠整块换色
  const crest = (pts, fill, z, order, deep) => {
    const top = pts.filter((q) => q[1] > 0.5);
    if (top.length < 2) return;
    const band = top.concat(top.slice().reverse().map(([x, y]) => [x, y - deep]));
    H.popup(band, (P) => { P.fill(fill); }, {
      x: 0, z, scale: 1, res: 0.6, order, solid: 0,
    });
  };

  ridge(skyPts, C.boneD, -40, 2);
  ridge(skyPts.map((p, i) => [p[0] * 0.82, p[1] * (0.62 + (i % 4) * 0.1)]), C.jadeD, -34, 3);
  ridge(skyPts.map((p, i) => [p[0] * 0.62, p[1] * (0.4 + (i % 3) * 0.12)]), C.ochreD, -27, 4);

  crest(skyPts, C.bone, -39.98, 5, 1.1);
  crest(skyPts.map((p, i) => [p[0] * 0.82, p[1] * (0.62 + (i % 4) * 0.1)]), C.jade, -33.98, 5, 0.9);
  crest(skyPts.map((p, i) => [p[0] * 0.62, p[1] * (0.4 + (i % 3) * 0.12)]), C.ochre, -26.98, 5, 0.8);

  // ---- 岭上的骨塔：骷髅若岭，骸骨如林 ----------------------------------------
  const skullPts = [[-0.34, 0], [-0.4, 0.42], [-0.22, 0.66], [0.22, 0.66], [0.4, 0.42], [0.34, 0]];
  const boneStack = (cx, cz, base, order, layers = 4) => {
    let s = 0;
    for (let L = 0; L < layers; L++) {
      const n = layers - L + 1;
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * 0.42;
        const scale = base * (1 - L * 0.065);
        const lift = L * 0.53 * base / scale;
        const stackedSkull = skullPts.map(([x, y]) => [x, y + lift]);
        H.popup(stackedSkull, withPrint((P) => {
          P.fill(s % 3 === 0 ? C.bone : C.boneD);
          P.innerShade(C.ink, { alpha: 0.4, blurPx: 5 });
          P.outline(C.ink, { widthPx: 0.05, misregPx: [0.01, -0.01], alpha: 0.72 });
          P.draw((g, { box }) => {
            g.fillStyle = '#382e25';
            for (const side of [-1, 1]) {
              g.beginPath();
              g.ellipse(side * 0.145, box.y0 + box.h * 0.61, 0.085, 0.074, side * 0.16, 0, Math.PI * 2);
              g.fill();
            }
            g.fillRect(-0.032, box.y0 + box.h * 0.36, 0.064, 0.072);
          });
        }, C, 'hide'), {
          x: cx + off * base,
          z: cz + L * 0.06 - s * 0.004,
          yaw: 0,
          scale,
          res: 0.9,
          order: order + L,
        });
        s++;
      }
    }
  };
  boneStack(-4.8, -12.8, 1.47, 18, 6);
  boneStack(7.2, -12.6, 0.95, 22);
  boneStack(-0.6, -16.4, 0.8, 26);
  boneStack(-10.8, -15.6, 1.0, 27);
  boneStack(10.4, -15.2, 0.85, 28);
  boneStack(3.4, -18.2, 0.95, 29);

  // ---- 三面妖旗：青狮 / 白象 / 大鹏 ------------------------------------------
  const polePts = [[-0.07, 0], [-0.05, 4.4], [0.05, 4.4], [0.07, 0]];
  const flagPts = [[0, 0], [1.5, 0.12], [1.34, 0.8], [1.1, 1.34], [0.1, 1.42]];
  const flagHinges = [];     // 三面旗的旗面卡：点它就是「认这位大王」
  const flagAt = (x, z, s, fill, order, cut = flagPts) => {
    H.popup(polePts, withPrint((P) => {
      P.fill(C.ochreD);
      P.innerShade(C.ink, { alpha: 0.36, blurPx: 5 });
    }, C, 'hide'), { x, z, scale: s, res: 0.8, order, solid: 0.14 });
    const banner = H.popup(cut.map(([px, py]) => [px, py + 3.0]), (P) => {
      P.fill(fill);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 5 });
      P.outline('#b39154', { widthPx: 0.06, misregPx: [0.02, -0.01], alpha: 0.65 });
      P.g.strokeStyle = 'rgba(243,231,205,0.6)';
      P.g.lineWidth = 0.05;
      P.g.beginPath();
      P.g.moveTo(P.box.x0 + 0.14, P.box.y0 + P.box.h * 0.7);
      P.g.lineTo(P.box.x1 - 0.34, P.box.y0 + P.box.h * 0.62);
      P.g.stroke();
    }, { x: x + 0.1 * s, z: z - 0.1, yaw: 0, scale: s, res: 0.9, order: order + 1, sway: 0.02 });
    flagHinges.push(banner);
    return banner;
  };
  flagAt(-9.4, -10.8, 1.24, '#33594b', 30);
  flagAt(9.6, -10.2, 1.07, '#e3d8b0', 33, [[0, 0], [1.7, 0.1], [1.11, 0.7], [1.72, 1.22], [0, 1.35]]);
  flagAt(0.4, -14.4, 1.42, C.ember, 36, [[0, 0], [1.72, 0.55], [1.89, 0.87], [1.24, 1.27], [0, 1.48]]);

  // ---- P3-05：三位大王各一面旗，点旗认人（第 74–77 回） -----------------------
  // 三面旗任意顺序可认；文案按第 74–77 回改写，不是原文。
  const KINGS = [
    {
      key: 'lion',
      flag: { x: -9.4, z: -10.8 },
      entry: {
        name: '大大王 · 青毛狮子怪',
        role: '狮驼岭 · 青狮',
        badge: '据第74–77回改写，非原文',
        lines: [
          '青旗的那位是大大王：青毛狮子怪，本是文殊菩萨座下的坐骑。',
          '他张口能吞十万天兵，在狮驼岭专管「吞」这一路。（第74–75回）',
          '后来文殊赶到，念一声，他便伏在地上现了原形。（第77回）',
        ],
      },
    },
    {
      key: 'elephant',
      flag: { x: 9.6, z: -10.2 },
      entry: {
        name: '二大王 · 黄牙老象',
        role: '狮驼岭 · 白象',
        badge: '据第74–77回改写，非原文',
        lines: [
          '白旗的那位是二大王：黄牙老象，本是普贤菩萨的坐骑。',
          '他的长鼻一卷，人和兵器一起卷走；岭下的骨堆有一半是他添的。（第76回）',
          '普贤菩萨一来，他也收了神通，伏在莲座旁边。（第77回）',
        ],
      },
    },
    {
      key: 'roc',
      flag: { x: 0.4, z: -14.4 },
      entry: {
        name: '三大王 · 云程万里鹏',
        role: '狮驼岭 · 大鹏',
        badge: '据第74–77回改写，非原文',
        lines: [
          '红旗的那位是三大王：云程万里鹏，飞得比行者还快。',
          '他一翅九万里，把狮驼国一国君臣都吞了，占了那座城做巢。（第74–75回）',
          '如来亲自到场，才把他收在光焰里；狮驼岭三位大王至此散尽。（第77回）',
        ],
      },
    },
  ];
  const kingQuest = createQuest('认全狮驼岭三位大王', KINGS.length, '完成 · 狮驼岭三位大王都认全了（3 / 3）');
  const kingSeen = KINGS.map(() => false);
  KINGS.forEach((k, i) => {
    flagHinges[i].group.userData.kingIndex = i;
  });

  // ---- 石与枯树 ---------------------------------------------------------------
  const rockPts = (w, h) => [[-w, 0], [-w * 0.76, h * 0.58], [-w * 0.18, h], [w * 0.44, h * 0.84], [w, h * 0.42], [w * 0.78, 0]];
  let seed = 0;
  const rocks = (cx, cz, n, sBase, order) => {
    for (let i = 0; i < n; i++) {
      H.popup(rockPts(0.7 + ((seed * 7) % 9) / 10, 0.45 + ((seed * 5) % 7) / 13), withPrint((P) => {
        P.fill(seed % 3 === 0 ? C.jade : C.ochreD);
        P.innerShade(C.ink, { alpha: 0.36, blurPx: 7 });
      }, C, 'wall'), {
        x: cx + (((seed * 17) % 13) - 6) * 0.34,
        z: cz + (((seed * 11) % 9) - 4) * 0.16,
        scale: sBase * (0.75 + ((seed * 13) % 11) / 24),
        res: 0.75,
        order,
      });
      seed++;
    }
  };
  rocks(-10.4, -13.6, 6, 1.15, 40);
  rocks(10.0, -13.0, 5, 1.05, 44);
  rocks(-9.2, 5.6, 4, 0.9, 47);
  rocks(8.8, 6.2, 4, 0.85, 49);
  rocks(2.2, -17.6, 5, 1.0, 51);
  rocks(-4.6, 4.4, 5, 0.95, 53);
  rocks(5.6, 3.2, 4, 0.9, 55);
  rocks(-13.0, 8.2, 4, 0.85, 57);

  const trunkPts = [[-0.26, 0], [-0.22, 2.2], [-0.05, 3.1], [0.1, 3.0], [0.2, 2.1], [0.24, 0]];
  const branchPts = (lean, len) => [[-0.07, 0], [len * 0.58, lean * 0.6], [len, lean], [len * 0.9, lean + 0.16], [len * 0.14, 0.18]];
  const treeAt = (x, z, s, i) => {
    H.popup(trunkPts, withPrint((P) => {
      P.fill(C.ochreD);
      P.innerShade(C.ink, { alpha: 0.4, blurPx: 6 });
    }, C, 'hide'), { x, z, scale: s, res: 0.8, order: 52 + i, solid: 0.18 });
    H.popup(branchPts(-1.1, 1.6), (P) => { P.fill(C.jadeD); P.innerShade(C.ink, { alpha: 0.26, blurPx: 4 }); },
      { x, z: z - 0.1, scale: s, res: 0.7, order: 52 + i, solid: 0 });
    H.popup(branchPts(1.2, 1.1), (P) => { P.fill(C.jadeD); P.innerShade(C.ink, { alpha: 0.26, blurPx: 4 }); },
      { x, z: z - 0.14, yaw: 0.32, scale: s, res: 0.7, order: 52 + i, solid: 0 });
  };
  treeAt(-12.2, -6.6, 1.35, 1);
  treeAt(12.4, -5.4, 1.25, 2);
  treeAt(-7.0, 8.8, 0.95, 3);
  treeAt(6.2, 8.2, 0.9, 4);

  // ---- 枯草 -------------------------------------------------------------------
  const bladePts = (lean, h, w) => [[-w, 0], [-w * 0.4, h * 0.55], [lean - w * 0.5, h], [lean + w * 0.5, h], [w * 0.4, h * 0.55], [w, 0]];
  const tuftSpots = [[-7.4, -2.6], [6.8, -3.4], [-2.6, -7.0], [3.6, -7.8], [-10.2, 2.4], [10.6, 1.2],
    [-1.4, 6.6], [5.4, 5.8], [8.8, -8.6], [-6.0, -10.8], [-11.4, -3.6], [11.8, 3.0],
    [-4.4, -13.8], [4.8, -13.0], [0.8, -9.4], [-8.4, 6.8],
    [-12.6, 1.6], [12.2, 6.4], [-3.0, 9.2], [7.4, 9.0], [-9.8, -16.8], [6.4, -17.4]];
  let ts = 0;
  tuftSpots.forEach(([cx, cz], gi) => {
    for (let i = 0; i < 2; i++) {
      H.popup(bladePts(-0.4 + ((ts * 7) % 9) / 11, 0.62 + ((ts * 5) % 7) / 17, 0.05), withPrint((P) => {
        P.fill(C.jadeD);
        P.innerShade(C.ink, { alpha: 0.28, blurPx: 4 });
      }, C, 'hide'), {
        x: cx + (i - 0.5) * 0.22,
        z: cz + (i - 0.5) * 0.08,
        scale: 0.9 + (gi % 3) * 0.14,
        res: 0.9,
        order: 60 + i,
      });
      ts++;
    }
  });

  // ---- 近景的深色：太亮的画面需要几块压得住的墨色 ------------------------------
  const darkRock = [[-0.9, 0], [-1.1, 0.6], [-0.5, 1.15], [0.35, 1.0], [0.95, 0.5], [0.8, 0]];
  [[-9.6, 10.4], [-3.2, 11.8], [4.4, 10.9], [10.2, 12.2], [-13.6, 6.6], [13.2, 7.4]].forEach(([x, z], i) => {
    H.popup(darkRock, withPrint((P) => {
      P.fill(i % 2 === 0 ? C.jadeD : C.ochreD);
      P.innerShade(C.ink, { alpha: 0.62, blurPx: 9 });
    }, C, 'wall'), { x, z, scale: 1.5 + (i % 3) * 0.22, res: 0.9, order: 80 + i, solid: 0.22 });
  });

  // ---- 青毛狮子怪 -------------------------------------------------------------
  const LION = {
    id: 'qingshizi',
    name: '青毛狮子怪',
    role: '狮驼岭 · 大大王',
    badge: '据第74–77回改写，非原文',
    x: 1.4,
    z: -14.8,
    scale: 1.12,
    lines: [
      '这岭八百里，骷髅若岭，骸骨如林——你也敢上？（第75回）',
      '我一口吞了那十万天兵，还吞不得你这猴子？（第74回）',
      '二弟是黄牙老象，三弟是云程万里鹏，这山三分。（第74回）',
      '你认得我？我本是文殊座下青毛狮子。（第77回）',
    ],
  };

  const lionCards = () => {
    const legs = [[-0.44, 0], [-0.16, 0], [-0.14, 1.02], [-0.36, 1.04]];
    const body = [[-0.52, 0.98], [0.44, 0.98], [0.5, 1.78], [-0.5, 1.8]];
    const mane = [[-0.66, 1.66], [-0.24, 1.56], [0.3, 1.6], [0.68, 1.78], [0.6, 2.5], [-0.66, 2.44]];
    const head = [[-0.3, 1.92], [0.26, 1.94], [0.3, 2.42], [-0.26, 2.4]];
    const muzzle = [[-0.16, 2.0], [0.18, 2.02], [0.14, 2.26], [-0.14, 2.24]];
    const arm = [[0.5, 1.72], [0.74, 1.6], [0.8, 1.04], [0.56, 1.02]];
    return [
      { pts: legs, dz: -0.1, style: 'hide', paint: (P) => { P.fill(C.ochreD); P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 }); } },
      { pts: body, dz: 0.0, style: 'cloth', paint: (P) => { P.fill(C.jade); P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 }); } },
      { pts: arm, dz: -0.12, style: 'cloth', paint: (P) => { P.fill(C.jadeD); P.innerShade(C.ink, { alpha: 0.24, blurPx: 5 }); } },
      { pts: mane, dz: 0.08, style: 'hide', paint: (P) => {
        P.fill(C.jadeD);
        P.innerShade(C.ink, { alpha: 0.34, blurPx: 7 });
        P.g.strokeStyle = 'rgba(243,231,205,0.28)';
        P.g.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          P.g.beginPath();
          P.g.moveTo(P.box.x0 + P.box.w * (0.1 + i * 0.15), P.box.y0 + P.box.h * 0.1);
          P.g.lineTo(P.box.x0 + P.box.w * (0.16 + i * 0.15), P.box.y1 - P.box.h * 0.12);
          P.g.stroke();
        }
      } },
      { pts: head, dz: 0.16, style: 'hide', paint: (P) => { P.fill(C.bone); P.innerShade(C.boneD, { alpha: 0.36, blurPx: 6 }); } },
      { pts: muzzle, dz: 0.22, style: 'hide', paint: (P) => {
        P.fill(C.boneD);
        P.g.fillStyle = C.ink;
        P.g.fillRect(P.box.x0 + P.box.w * 0.34, P.box.y0 + P.box.h * 0.1, 4, 4);
        P.g.fillRect(P.box.x0 + P.box.w * 0.56, P.box.y0 + P.box.h * 0.06, 4, 4);
      } },
    ];
  };

  const lionHinges = lionCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: LION.x,
      z: LION.z + c.dz,
      scale: LION.scale,
      order: 70 + i,
      sway: 0.012,
      res: 2.2,
    });
    h.group.userData.personId = LION.id;
    return h;
  });

  // ---- 主角 ------------------------------------------------------------------
  const wk = buildWukong(H, { x: 0, z: 3 });
  H.scene.add(wk.handle.pivot);      // 少了这行纸偶只是画在画布外，屏幕上只剩名牌
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);   // 同火焰山：纸偶略放大，远看才认得出

  // ---- 对话 ------------------------------------------------------------------
  let frozen = false;
  const dialog = createDialog({ onClose: () => { frozen = false; } });

  const openLion = () => {
    if (frozen) return null;
    frozen = true;
    dialog.open(LION);
    return LION;
  };

  const openKing = (i) => {
    if (frozen) return null;
    const k = KINGS[i];
    if (!k) return null;
    frozen = true;
    if (!kingSeen[i]) {
      kingSeen[i] = true;
      kingQuest.read();
    }
    const entry = kingQuest.done
      ? Object.assign({}, k.entry, { lines: k.entry.lines.concat('三面旗都认过了：青狮、白象、大鹏——狮驼岭的三分，原来都是坐骑与亲眷。') })
      : k.entry;
    dialog.open(entry);
    return entry;
  };

  const pickKing = (ev) => {
    const canvas = H.scene.userData.canvas || document.querySelector('canvas');
    if (!canvas) return -1;
    const r = canvas.getBoundingClientRect();
    const p = new THREE.Vector2(
      ((ev.clientX - r.left) / r.width) * 2 - 1,
      -((ev.clientY - r.top) / r.height) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p, H.camera);
    const hits = ray.intersectObjects(flagHinges.map((h) => h.group), true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && o.userData.kingIndex === undefined) o = o.parent;
      if (o && o.userData.kingIndex !== undefined) return o.userData.kingIndex;
    }
    // 旗面是薄纸片，斜着看容易打空：以旗面锚点屏幕坐标兜底（40 px 内算点到）。
    let best = -1, bestD = 40;
    KINGS.forEach((k, i) => {
      const v = new THREE.Vector3(k.flag.x, 3.6, k.flag.z).project(H.camera);
      if (v.z >= 1) return;
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
      const d = Math.hypot(ev.clientX - sx, ev.clientY - sy);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  };
  document.addEventListener('pointerdown', (ev) => {
    if (dialog.isOpen()) return;
    const ki = pickKing(ev);
    if (ki >= 0) {
      ev.preventDefault();
      openKing(ki);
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
    const hits = ray.intersectObjects(lionHinges.map((h) => h.group), true);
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
      // 三步分流：贴身到青狮身上 → 先说话（他就站在红旗底下，不先判人会永远被旗抢走）；
      // 其次是站在哪面旗前就认哪一位；最后才是远处的青狮。
      const dLion = Math.hypot(LION.x - at.x, LION.z - at.z);
      let near = -1, nearD = 3.6;
      KINGS.forEach((k, i) => {
        const d = Math.hypot(k.flag.x - at.x, k.flag.z - at.z);
        if (d < nearD) { nearD = d; near = i; }
      });
      if (dLion < 3.4) {
        ev.preventDefault();
        openLion();
      } else if (near >= 0) {
        ev.preventDefault();
        openKing(near);
      } else if (dLion < 6.5) {
        ev.preventDefault();
        openLion();
      }
    }
  });

  // ---- 头顶名牌 ----------------------------------------------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tag = document.createElement('span');
  tag.className = 'pd-tag npc';
  tag.textContent = LION.name;
  tagLayer.appendChild(tag);
  // 主角名牌：与火焰山同口径（纸色底 + 朱砂细框），是画面里第一眼锚点
  const heroTag = document.createElement('span');
  heroTag.className = 'pd-tag hero';
  heroTag.textContent = '孙悟空';
  tagLayer.appendChild(heroTag);
  const tagV = new THREE.Vector3();
  const HEAD_Y = 2.6 * LION.scale;

  addHotspots(H, dialog, [
    ...KINGS.map((king, i) => ({
      name: king.entry.name, position: [king.flag.x + 0.8, 4.7, king.flag.z], open: () => openKing(i),
    })),
    { name: LION.name, position: [LION.x, HEAD_Y + 0.8, LION.z], open: openLion, talk: true },
  ]);
  H.start();

  const tick = () => {
    tagV.set(LION.x, HEAD_Y, LION.z).project(H.camera);
    const sx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    tag.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    tag.classList.toggle('off', tagV.z >= 1);
    const heroAt = wk.handle.group.position;
    const dLion = Math.hypot(LION.x - heroAt.x, LION.z - heroAt.z);
    tag.classList.toggle('far', dLion > 8);
    tagV.set(heroAt.x, heroAt.y + 4.7, heroAt.z).project(H.camera);
    const hx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const hy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    const hdx = dLion < 4.6 ? 64 : 0;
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
    api.lion = { id: LION.id, name: LION.name, x: LION.x, z: LION.z, cards: lionHinges.length };
    api.openLion = openLion;
    api.dialog = dialog;
    api.isFrozen = () => frozen;
    api.pickAt = pickPerson;
    api.kings = KINGS.map((k, i) => ({ i, key: k.key, x: k.flag.x, z: k.flag.z, name: k.entry.name }));
    api.openKing = openKing;
    api.kingQuest = () => ({ seen: kingSeen.slice(), count: kingQuest.count, done: kingQuest.done });
  }
  window.__shituo = api;
} catch (err) {
  fail(err);
}
