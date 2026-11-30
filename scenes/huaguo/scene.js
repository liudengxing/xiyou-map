// 花果山 · 水帘洞纸模场景（P7-1）
//
// 回目：第一回「灵根育孕源流出　心性修持大道生」，兼第三回「四海千山皆拱伏」。
// 这一站的关键画面不是打斗，是「那块石头 + 那道水帘」：山顶仙石迸裂产石猴，
// 石猴闭眼纵身跳进瀑布，水帘后面天造地设一个石洞，铁板桥、石锅石灶石碗石盆俱全。
// 所以场景做三样东西：崖上一道水帘、帘后一个石洞、坡上一块仙石。
//
// 台词据第一、三回情节改写，非原著原文；徽标写明「据第 1 回改写」那一类。

import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#f3e7cd', deep: '#e4d8ba', ochre: '#cfb994', ochreD: '#b19672',
  moss: '#6d8a5f', jade: '#4a6b5e', pine: '#2f4a3f', pineD: '#24382f',
  silk: '#efe9dc', silkD: '#cfc9ba', azurite: '#3f6b8a',
  ember: '#b03a2e', gold: '#b8934a', stone: '#a8977a', ink: '#2a241c',
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);

const fail = (err) => {
  const box = document.getElementById('fallback');
  if (box) {
    box.hidden = false;
    box.textContent = '纸模场景起不来（' + (err && err.message ? err.message : err) + '）：换一个支持 WebGL 2 的浏览器，或在主站里继续看舆图。';
  }
  window.__hgsErr = String((err && err.stack) || err);
  console.error(err);
};

try {
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 40, dist: 58, target: [0, 2.8, -7.1] },
    lens: { fov: 28, focusBand: 0.86, ramp: 0.56, maxBlur: 11 },
    bounds: { x0: -52, x1: 52, z0: -44, z1: 32 },
    walkArea: { x0: -13, x1: 13, z0: -15, z1: 8 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
  }

  // ---- 地面：山根下的草地，越靠崖越湿 ------------------------------------------
  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    d.washes([C.deep, C.moss], {
      scales: [[110, 210, 560, 0.12], [260, 70, 160, 0.07], [700, 12, 32, 0.04]],
    });

    // 草叶的短划：崖脚最密
    g.lineWidth = 1.6;
    for (let i = 0; i < 320; i++) {
      const nearCliff = i % 4 !== 0;
      const x = nearCliff ? X(-16 + rnd() * 32) : X(-40 + rnd() * 80);
      const z = nearCliff ? Z(-14 + rnd() * 9) : Z(-18 + rnd() * 34);
      const len = (0.8 + rnd() * 2.2) * ppu;
      g.strokeStyle = rnd() < 0.5 ? 'rgba(47,74,63,0.30)' : 'rgba(109,138,95,0.34)';
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(x + (rnd() - 0.5) * len * 0.7, z - len);
      g.stroke();
    }

    // 苔斑与石屑
    for (let i = 0; i < 180; i++) {
      const x = X(-34 + rnd() * 68);
      const z = Z(-16 + rnd() * 30);
      const r = (0.4 + rnd() * 1.3) * ppu;
      g.fillStyle = 'rgba(109,138,95,' + (0.12 + rnd() * 0.22).toFixed(2) + ')';
      g.beginPath();
      g.ellipse(x, z, r, r * 0.7, rnd() * 3.14, 0, 6.2832);
      g.fill();
    }
  });

  // ---- 远山 -------------------------------------------------------------------
  const ridge = (pts, fill, z, order, res) => H.popup(pts, (P) => {
    P.fill(fill);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 9 });
  }, { x: 0, z, scale: 1, res: res || 0.5, order });

  const skyPts = [
    [-50, 0], [-42, 15], [-34, 7], [-25, 20], [-16, 9], [-7, 17], [3, 8],
    [12, 19], [21, 8], [30, 14], [39, 6], [50, 11], [50, 0],
  ];
  ridge(skyPts, C.ochreD, -38, 2);
  ridge(skyPts.map((p, i) => [p[0] * 0.66, p[1] * (0.46 + (i % 3) * 0.16)]), C.jade, -31, 3);
  ridge(skyPts.map((p, i) => [p[0] * 0.42, p[1] * (0.3 + (i % 2) * 0.2)]), C.pine, -25, 4);

  // ---- 崖与石洞 ---------------------------------------------------------------
  const CAVE_Z = -17;
  const arch = (s) => {
    const w = 5.0 * s, h = 7.0 * s;
    const p = [];
    p.push([-w, 0]);
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * (i / 14);
      p.push([-Math.cos(a) * w, h * 0.48 + Math.sin(a) * h * 0.44]);
    }
    p.push([w, 0]);
    return p;
  };

  H.popup(arch(0.62), (P) => { P.fill(C.pineD); }, { x: 0, z: CAVE_Z - 1.4, scale: 1, res: 0.6, order: 5 });
  H.popup(arch(0.8), (P) => { P.fill('#33452f'); }, { x: 0, z: CAVE_Z - 0.9, scale: 1, res: 0.6, order: 6 });
  H.popup(arch(0.94), (P) => { P.fill('#3d5238'); }, { x: 0, z: CAVE_Z - 0.45, scale: 1, res: 0.6, order: 7 });

  const facePts = [[-14, 0], [-13, 9.2], [-7, 12.8], [0, 14.2], [7, 12.6], [13, 9.0], [14, 0]];
  H.popup(facePts, withPrint((P) => {
    P.fill(C.ochreD);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 11 });
  }, C, 'wall'), { x: 0, z: CAVE_Z, scale: 1, res: 0.7, order: 8, holes: [arch(0.86)] });

  // 洞口一圈墨（挖出来）+ 崖面的苔痕
  H.popup(arch(0.95), (P) => { P.fill(C.ink); }, {
    x: 0, z: CAVE_Z + 0.06, scale: 1, res: 0.9, order: 9, holes: [arch(0.86)],
  });

  // ---- 水帘：一道竖直的水，落在洞口之前 ---------------------------------------
  const FALL_Z = CAVE_Z + 0.85;
  const fallPts = [[-4.7, 0.7], [-4.2, 5.1], [-4.5, 12.1], [-1.9, 13.0], [1.9, 13.1],
    [2.2, 10.0], [0.9, 7.6], [-0.1, 5.0], [-0.7, 0.9], [-2.6, 0.45]];
  const fallHinge = H.popup(fallPts, (P) => {
    P.fill('#668ea0');
    P.outline('#e7edd2', { widthPx: 0.105, alpha: 0.82 });
    P.innerShade(C.pineD, { alpha: 0.30, blurPx: 6 });
    // 垂下来的水线：竖纹 + 帘脚的碎沫
    P.g.strokeStyle = 'rgba(239,233,220,0.5)';
    P.g.lineWidth = 0.055;
    for (let i = 0; i < 22; i++) {
      const x = P.box.x0 + (P.box.w * (i + 0.5)) / 22;
      P.g.beginPath();
      P.g.moveTo(x, P.box.y0);
      P.g.lineTo(x + (i % 3 - 1) * 0.16, P.box.y1);
      P.g.stroke();
    }
    P.g.fillStyle = 'rgba(239,233,220,0.55)';
    for (let i = 0; i < 16; i++) {
      const x = P.box.x0 + (P.box.w * (i + 0.5)) / 16;
      P.g.beginPath();
      P.g.ellipse(x, P.box.y1 - 0.26, 0.32, 0.20, 0, 0, 6.2832);
      P.g.fill();
    }
  }, { x: 0, z: FALL_Z, scale: 1, res: 0.9, order: 11, solid: 0 });

  // 第二折水从另一侧落下，两股之间露出洞口的暗部。
  const fallSide = H.popup([[2.2, 0.8], [3.0, 7.1], [2.8, 12.8], [4.7, 12.3],
    [4.5, 6.1], [4.2, 0.54]], (P) => {
    P.fill('#9cb7ac');
    P.outline('#e7edd2', { widthPx: 0.10, alpha: 0.9 });
    P.innerShade(C.azurite, { alpha: 0.38, blurPx: 5 });
  }, { x: 0, z: FALL_Z + 0.17, yaw: 0, res: 1.05, order: 12 });

  for (const [x, z, scale] of [[-2.6, 3.82, 1.18], [-0.5, 4.02, 0.9], [2.45, 3.74, 1.1]]) {
    H.popup([[-1.34, 0], [-1.05, 0.54], [-0.64, 0.29], [-0.12, 0.92],
      [0.3, 0.38], [0.7, 0.58], [1.3, 0]], (P) => {
      P.fill('#dce7cc');
      P.outline(C.azurite, { widthPx: 0.09, alpha: 0.76 });
    }, { x, z: CAVE_Z + z, yaw: 0, scale, res: 0.95, order: 13 });
  }

  // 水帘脚下的潭
  const poolPts = [[-6.4, 0], [-5.6, 1.6], [-2.4, 2.6], [1.8, 2.7], [5.2, 1.9], [6.4, 0.5], [-5.2, -0.5]];
  const poolHinge = H.popup(poolPts, withPrint((P) => {
    P.fill(C.azurite);
    P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
    P.g.strokeStyle = 'rgba(239,233,220,0.5)';
    P.g.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      P.g.beginPath();
      P.g.ellipse(P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.5, P.box.w * 0.1 * i, P.box.h * 0.1 * i, 0, 0, 6.2832);
      P.g.stroke();
    }
  }, C, 'wall'), { x: 0, z: CAVE_Z + 3.4, scale: 1, res: 0.9, order: 12, solid: 0 });

  // 铁板桥：横在潭上，往洞口里伸
  const bridgePts = [[-2.8, 0.03], [-2.8, 0.38], [2.8, 0.38], [2.8, 0.03]];
  H.popup(bridgePts, (P) => {
    P.fill(C.stone);
    P.innerShade(C.ink, { alpha: 0.36, blurPx: 5 });
    P.g.strokeStyle = 'rgba(42,36,28,0.5)';
    P.g.lineWidth = 0.04;
    for (let i = 0; i < 10; i++) {
      const x = P.box.x0 + P.box.w * (i + 0.5) / 10;
      P.g.beginPath();
      P.g.moveTo(x, P.box.y0);
      P.g.lineTo(x, P.box.y1);
      P.g.stroke();
    }
  }, { x: 0, z: CAVE_Z + 2.0, yaw: 0, res: 1.0, order: 13 });

  // ---- 洞里的石家当：石桌、石碗、石盆 ------------------------------------------
  const stoneTablePts = [[-1.7, 0], [-1.4, 0.9], [-0.2, 1.05], [1.4, 0.92], [1.7, 0], [-1.2, 0.14]];
  const stoneTable = H.popup(stoneTablePts, (P) => {
    P.fill(C.stone);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
  }, { x: -2.6, z: CAVE_Z + 0.4, scale: 1, res: 1.0, order: 14 });

  const bowl = (x, z, s, order) => H.popup([[-0.34, 0], [-0.28, 0.26], [0.28, 0.26], [0.34, 0]], (P) => {
    P.fill(C.silkD);
    P.innerShade(C.ink, { alpha: 0.4, blurPx: 4 });
  }, { x, z, scale: s, res: 1.0, order });

  bowl(-3.2, CAVE_Z + 0.6, 1.1, 15);
  bowl(-2.1, CAVE_Z + 0.62, 0.95, 16);
  bowl(-4.0, CAVE_Z + 0.58, 0.9, 17);

  H.popup([[-0.6, 0], [-0.5, 0.34], [0.5, 0.34], [0.6, 0]], (P) => {
    P.fill(C.stone);
    P.innerShade(C.ink, { alpha: 0.4, blurPx: 4 });
  }, { x: 2.2, z: CAVE_Z + 0.5, scale: 1.2, res: 1.0, order: 18 });

  // ---- 山顶仙石：三丈六尺五寸高的那块，坡上晒着 -------------------------------
  const STONE_X = 10.4, STONE_Z = -6.0;
  const xianPts = [[-1.15, 0], [-1.3, 1.5], [-0.9, 2.9], [-0.2, 3.5], [0.5, 3.3], [1.15, 2.2], [1.25, 0.8]];
  H.popup([[-2.4, 0], [-1.8, 0.9], [-0.6, 1.4], [0.8, 1.35], [2.2, 0.85], [2.6, 0]], (P) => {
    P.fill(C.moss);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
  }, { x: STONE_X, z: STONE_Z + 0.5, scale: 1, res: 0.8, order: 26, solid: 0 });
  const xianHinge = H.popup(xianPts, withPrint((P) => {
    P.fill(C.stone);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 8 });
    // 九窍八孔：石面上几处深孔，两侧苔纹
    P.g.fillStyle = 'rgba(42,36,28,0.55)';
    for (let i = 0; i < 6; i++) {
      const x = P.box.x0 + P.box.w * (0.24 + i * 0.11);
      const y = P.box.y0 + P.box.h * (0.3 + (i % 3) * 0.17);
      P.g.beginPath();
      P.g.ellipse(x, y, 3.2, 4.2, 0.3, 0, 6.2832);
      P.g.fill();
    }
    P.g.strokeStyle = 'rgba(109,138,95,0.65)';
    P.g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      P.g.beginPath();
      P.g.moveTo(P.box.x0 + 4, P.box.y0 + P.box.h * (0.55 + i * 0.11));
      P.g.lineTo(P.box.x0 + P.box.w * 0.36, P.box.y0 + P.box.h * (0.5 + i * 0.12));
      P.g.stroke();
    }
  }, C, 'wall'), { x: STONE_X, z: STONE_Z, scale: 1, res: 1.1, order: 27, solid: 0 });

  // ---- 石、树、草 -------------------------------------------------------------
  const rockPts = (w, h) => [[-w, 0], [-w * 0.76, h * 0.56], [-w * 0.2, h], [w * 0.44, h * 0.86], [w, h * 0.42], [w * 0.78, 0]];
  let seed = 0;
  const rocks = (cx, cz, n, sBase, order) => {
    for (let i = 0; i < n; i++) {
      H.popup(rockPts(0.7 + ((seed * 7) % 9) / 10, 0.4 + ((seed * 5) % 7) / 14), withPrint((P) => {
        P.fill(seed % 3 === 0 ? C.moss : C.stone);
        P.innerShade(C.ink, { alpha: 0.32, blurPx: 7 });
      }, C, 'wall'), {
        x: cx + (((seed * 17) % 13) - 6) * 0.34,
        z: cz + (((seed * 11) % 9) - 4) * 0.16,
        scale: sBase * (0.75 + ((seed * 13) % 11) / 24),
        res: 0.7,
        order,
      });
      seed++;
    }
  };
  rocks(-10.2, -13.4, 6, 1.1, 20);
  rocks(8.6, -14.0, 5, 1.0, 24);
  rocks(-8.4, 4.6, 4, 0.85, 28);
  rocks(7.8, 6.2, 4, 0.8, 31);
  rocks(-2.0, -17.2, 4, 0.95, 36);
  rocks(13.6, -2.4, 4, 0.9, 37);

  const trunkPts = [[-0.28, 0], [-0.22, 2.2], [-0.05, 3.2], [0.12, 3.0], [0.2, 2.0], [0.26, 0]];
  const crownPts = (r) => {
    const p = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rr = r * (0.72 + ((i * 7) % 5) / 12);
      p.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.7]);
    }
    return p;
  };
  const treeAt = (x, z, s, i) => {
    H.popup(trunkPts, withPrint((P) => {
      P.fill(C.ochreD);
      P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
    }, C, 'hide'), { x, z, scale: s, res: 0.7, order: 40 + i, solid: 0.16 });
    H.popup(crownPts(1.5), (P) => {
      P.fill(C.pine);
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 6 });
    }, { x, z: z - 0.12, scale: s, res: 0.7, order: 41 + i, solid: 0 });
  };
  treeAt(-12.2, -6.2, 1.25, 1);
  treeAt(12.8, -9.4, 1.1, 2);
  treeAt(-6.6, 9.2, 0.95, 3);

  // 崖前的藤：三条垂下来的长叶
  let vs = 0;
  [-7.4, 5.6, 8.8].forEach((vx) => {
    for (let k = 0; k < 3; k++) {
      H.popup([[-0.06, 0], [-0.05, 3.4 + (vs % 3) * 0.5], [0.08, 3.5], [0.09, 0]], (P) => {
        P.fill(C.moss);
        P.innerShade(C.ink, { alpha: 0.26, blurPx: 4 });
      }, { x: vx + k * 0.34, z: CAVE_Z + 0.5, scale: 1, res: 0.8, order: 45 + k });
      vs++;
    }
  });

  // 草叶
  const bladePts = (lean, h, w) => [[-w, 0], [-w * 0.4, h * 0.55], [lean - w * 0.5, h], [lean + w * 0.5, h], [w * 0.4, h * 0.55], [w, 0]];
  const tuftSpots = [[-7.4, -2.8], [6.4, -3.6], [-2.6, -7.2], [3.6, -8.0], [-9.8, 2.4], [10.2, 1.2], [-1.4, 6.6], [5.4, 5.8], [8.8, -9.2], [-6.2, -11.4], [-11.4, -3.6], [11.4, 3.4], [-4.4, -14.0], [4.8, -13.2]];
  let ts = 0;
  tuftSpots.forEach(([cx, cz], gi) => {
    for (let i = 0; i < 2; i++) {
      H.popup(bladePts(-0.4 + ((ts * 7) % 9) / 11, 0.6 + ((ts * 5) % 7) / 18, 0.05), withPrint((P) => {
        P.fill(C.moss);
        P.innerShade(C.ink, { alpha: 0.26, blurPx: 4 });
      }, C, 'hide'), {
        x: cx + (i - 0.5) * 0.2,
        z: cz + (i - 0.5) * 0.08,
        scale: 0.92 + (gi % 3) * 0.14,
        res: 0.9,
        order: 50 + i,
      });
      ts++;
    }
  });

  // ---- P7-1：水帘与仙石两处发现点（第 1 回） ----------------------------------
  const SPOTS = {
    fall: {
      name: '水帘',
      role: '花果山 · 水帘洞',
      badge: '据第1回改写，非原文',
      lines: [
        '那道水从崖顶垂下来，把洞口遮了个严实。众猴说：谁敢进去，就拜他为王。',
        '石猴闭着眼纵身一跳，落在水帘后面——里面没有水，只有一座铁板桥，桥那头是一座石洞。（第1回）',
        '石锅、石灶、石碗、石盆、石床、石凳，样样都有，像是天造地设留给他的。',
      ],
    },
    stone: {
      name: '仙石',
      role: '花果山 · 山顶',
      badge: '据第1回改写，非原文',
      lines: [
        '这块石有三丈六尺五寸高，按周天三百六十五度；有二丈四尺围圆，按政历二十四气。',
        '石上有九窍八孔，按九宫八卦，四面没有树木遮阴，只有芝兰在旁。（第1回）',
        '一日迸裂，产下一卵，见风化作一个石猴——花果山水帘洞的猴王，从这里开始。',
      ],
    },
  };
  const spotQuest = createQuest('看过崖上的水帘和坡上的仙石', 2, '完成 · 水帘与仙石都看过了（2 / 2）');
  const spotSeen = { fall: false, stone: false };

  // ---- 老猴（通背猿猴） --------------------------------------------------------
  const MONKEY = {
    id: 'tongbi',
    name: '老猴',
    role: '花果山 · 通背猿猴',
    badge: '据第1、3回改写，非原文',
    x: -5.2,
    z: -8.6,
    scale: 1.0,
    lines: [
      '大王跳进那道水帘的时候，我们还当你要被冲走了。（第1回）',
      '这洞是现成的：铁板桥下通着水，石屋里什么家当都有。（第1回）',
      '如今大王从祖师处学了大法回来，山里这些孩儿，都听你的。（第2回）',
      '东海龙宫有的是兵器，大王去讨一件趁手的？（第3回）',
    ],
  };

  const monkeyCards = () => {
    const skirt = [[-0.34, 0], [0.34, 0], [0.3, 1.0], [-0.3, 1.0]];
    const torso = [[-0.26, 0.96], [0.26, 0.96], [0.3, 1.66], [-0.3, 1.66]];
    const head = [[-0.2, 1.62], [0.2, 1.62], [0.24, 1.96], [0.08, 2.14], [-0.08, 2.14], [-0.24, 1.96]];
    const armL = [[-0.44, 1.62], [-0.32, 1.58], [-0.24, 0.92], [-0.38, 0.9]];
    const armR = [[0.44, 1.62], [0.32, 1.58], [0.24, 0.92], [0.38, 0.9]];
    const tail = [[0.2, 0.5], [0.62, 0.72], [0.82, 1.24], [0.66, 1.3], [0.5, 0.86], [0.26, 0.66]];
    return [
      { pts: skirt, dz: 0.0, style: 'cloth', paint: (P) => { P.fill(C.moss); P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 }); } },
      { pts: torso, dz: 0.05, style: 'hide', paint: (P) => { P.fill(C.deep); P.innerShade(C.ink, { alpha: 0.24, blurPx: 6 }); } },
      { pts: head, dz: 0.1, style: 'hide', paint: (P) => {
        P.fill(C.stone);
        P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
        P.g.fillStyle = C.ink;
        P.g.fillRect(P.box.x0 + P.box.w * 0.32, P.box.y0 + P.box.h * 0.44, 3, 3);
        P.g.fillRect(P.box.x0 + P.box.w * 0.6, P.box.y0 + P.box.h * 0.44, 3, 3);
      } },
      { pts: armL, dz: -0.07, style: 'hide', paint: (P) => { P.fill(C.stone); } },
      { pts: armR, dz: -0.09, style: 'hide', paint: (P) => { P.fill(C.stone); } },
      { pts: tail, dz: -0.14, style: 'hide', paint: (P) => { P.fill(C.stone); P.innerShade(C.ink, { alpha: 0.2, blurPx: 4 }); } },
    ];
  };

  const monkeyHinges = monkeyCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: MONKEY.x,
      z: MONKEY.z + c.dz,
      scale: MONKEY.scale,
      order: 60 + i,
      sway: 0.012,
      res: 2.2,
    });
    h.group.userData.personId = MONKEY.id;
    return h;
  });

  // ---- 主角 ------------------------------------------------------------------
  const wk = buildWukong(H, { x: 0, z: 3 });
  H.scene.add(wk.handle.pivot);      // 少了这行纸偶只是画在画布外，屏幕上只剩名牌
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);

  // ---- 对话 ------------------------------------------------------------------
  let frozen = false;
  const dialog = createDialog({ onClose: () => { frozen = false; } });

  const openMonkey = () => {
    if (frozen) return null;
    frozen = true;
    dialog.open(MONKEY);
    return MONKEY;
  };

  const openSpot = (key) => {
    if (frozen) return null;
    const entry = SPOTS[key];
    if (!entry) return null;
    frozen = true;
    if (!spotSeen[key]) {
      spotSeen[key] = true;
      spotQuest.read();
    }
    const out = spotQuest.done
      ? Object.assign({}, entry, { lines: entry.lines.concat('水在帘外，石在坡上：一处是他的路，一处是他的来处。') })
      : entry;
    dialog.open(out);
    return out;
  };

  // ---- 点击走动（同火焰山）：点到人就走过去，走近了再开口 ----------------------
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const rayW = new THREE.Raycaster();
  const pointerW = new THREE.Vector2();
  const aimW = new THREE.Vector3();
  let steeringTo = null, wantTalk = false;
  const steer = (x, z) => window.__papercraft && window.__papercraft.steer(x, z);
  H.onStep(() => {
    const at = wk.handle.group.position;
    if (wantTalk && Math.hypot(MONKEY.x - at.x, MONKEY.z - at.z) < 2.6) {
      steer(0, 0);
      steeringTo = null;
      wantTalk = false;
      openMonkey();
      return;
    }
    if (!steeringTo) return;
    const dx = steeringTo.x - at.x, dz = steeringTo.z - at.z;
    if (Math.hypot(dx, dz) < 0.35) { steer(0, 0); steeringTo = null; return; }
    steer(dx, dz);
  });
  const walkTo = (ev) => {
    if (frozen) return;
    if (pickPerson(ev)) {
      const at = wk.handle.group.position;
      const a = H.walkArea;
      wantTalk = true;
      // 停在老猴前面两步，别站进他身体里
      const dx = at.x - MONKEY.x, dz = at.z - MONKEY.z;
      const len = Math.max(0.001, Math.hypot(dx, dz));
      steeringTo = {
        x: Math.max(a.x0 + 0.6, Math.min(a.x1 - 0.6, MONKEY.x + (dx / len) * 2.2)),
        z: Math.max(a.z0 + 0.6, Math.min(a.z1 - 0.6, MONKEY.z + (dz / len) * 2.2)),
      };
      return;
    }
    const r = ev.target.getBoundingClientRect ? ev.target.getBoundingClientRect() : canvasEl.getBoundingClientRect();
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
  const canvasEl = H.scene.userData.canvas || document.querySelector('canvas');
  if (canvasEl) canvasEl.addEventListener('pointerdown', walkTo);

  // 点击：水帘、仙石各打一次射线，取先命中的那一处；打不中就按锚点屏幕位置兜底。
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
    if (ray.intersectObjects([fallHinge.group, fallSide.group, poolHinge.group], true).length) return 'fall';
    if (ray.intersectObjects([xianHinge.group], true).length) return 'stone';
    const near = (ax, ay, az) => {
      const v = new THREE.Vector3(ax, ay, az).project(H.camera);
      if (v.z >= 1) return false;
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
      return Math.hypot(ev.clientX - sx, ev.clientY - sy) < 36;
    };
    if (near(0, 6.4, FALL_Z)) return 'fall';
    if (near(STONE_X, 1.8, STONE_Z)) return 'stone';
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
    const hits = ray.intersectObjects(monkeyHinges.map((h) => h.group), true);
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
      const dFall = Math.hypot(0 - at.x, FALL_Z - at.z);
      const dStone = Math.hypot(STONE_X - at.x, STONE_Z - at.z);
      if (dFall < 4.6) {
        ev.preventDefault();
        openSpot('fall');
      } else if (dStone < 4.2) {
        ev.preventDefault();
        openSpot('stone');
      } else if (Math.hypot(MONKEY.x - at.x, MONKEY.z - at.z) < 6.5) {
        ev.preventDefault();
        openMonkey();
      }
    }
  });

  // ---- 头顶名牌 ----------------------------------------------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tag = document.createElement('span');
  tag.className = 'pd-tag npc';
  tag.textContent = MONKEY.name;
  tagLayer.appendChild(tag);
  const heroTag = document.createElement('span');
  heroTag.className = 'pd-tag hero';
  heroTag.textContent = '孙悟空';
  tagLayer.appendChild(heroTag);
  const tagV = new THREE.Vector3();
  const HEAD_Y = 2.3 * MONKEY.scale;

  addHotspots(H, dialog, [
    { name: SPOTS.fall.name, position: [0, 6.5, FALL_Z], open: () => openSpot('fall') },
    { name: SPOTS.stone.name, position: [STONE_X, 3.8, STONE_Z], open: () => openSpot('stone') },
    { name: MONKEY.name, position: [MONKEY.x, HEAD_Y + 0.8, MONKEY.z], open: openMonkey, talk: true },
  ]);
  H.start();

  const tick = () => {
    tagV.set(MONKEY.x, HEAD_Y, MONKEY.z).project(H.camera);
    const sx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    tag.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    tag.classList.toggle('off', tagV.z >= 1);
    const heroAt = wk.handle.group.position;
    const dMonkey = Math.hypot(MONKEY.x - heroAt.x, MONKEY.z - heroAt.z);
    tag.classList.toggle('far', dMonkey > 8);
    tagV.set(heroAt.x, heroAt.y + 4.7, heroAt.z).project(H.camera);
    const hx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const hy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    const hdx = dMonkey < 4.6 ? 64 : 0;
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
    api.monkey = { id: MONKEY.id, name: MONKEY.name, x: MONKEY.x, z: MONKEY.z, cards: monkeyHinges.length };
    api.openMonkey = openMonkey;
    api.dialog = dialog;
    api.isFrozen = () => frozen;
    api.pickAt = pickPerson;
    api.spots = { fall: { x: 0, z: FALL_Z, cards: 1 }, stone: { x: STONE_X, z: STONE_Z } };
    api.openSpot = openSpot;
    api.spotQuest = () => ({ fall: spotSeen.fall, stone: spotSeen.stone, count: spotQuest.count, done: spotQuest.done });
  }
  window.__huaguoshan = api;
} catch (err) {
  fail(err);
}
