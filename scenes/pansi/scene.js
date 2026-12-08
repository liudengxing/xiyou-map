// 盘丝洞纸模场景（P6-3，第 62 轮）
//
// 回目：第七十二回「盘丝洞七情迷本　濯垢泉八戒忘形」。这一站的关键画面不是打斗，是
// 「泉 + 丝」：七个蜘蛛精在濯垢泉洗澡，八戒变鲇鱼下水；洞里挂满蛛网，师徒被丝缠住。
// 所以场景做三样东西：一泓石青的泉、洞口一张蛛网、一个坐在网下的蜘蛛精。
//
// 台词据第七十二回情节改写，非原著原文；徽标写明「据第72回改写」。

import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#f3e7cd', deep: '#e4d8ba', ochre: '#cfb994', ochreD: '#b19672',
  azurite: '#3f6b8a', jade: '#4a6b5e', silk: '#efe9dc', silkD: '#cfc9ba',
  ember: '#b03a2e', gold: '#b8934a', shadow: '#8a7a58', ink: '#2a241c',
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);

const fail = (err) => {
  const box = document.getElementById('fallback');
  if (box) {
    box.hidden = false;
    box.textContent = '纸模场景起不来（' + (err && err.message ? err.message : err) + '）：换一个支持 WebGL 的浏览器，或在主站里继续看舆图。';
  }
  window.__psErr = String((err && err.stack) || err);
  console.error(err);
};

try {
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 43, dist: 60, target: [0, 1.7, -7] },
    lens: { fov: 28, focusBand: 0.86, ramp: 0.56, maxBlur: 11 },
    bounds: { x0: -50, x1: 50, z0: -42, z1: 30 },
    walkArea: { x0: -13, x1: 13, z0: -15, z1: 8 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.hidden = true;
  }

  // ---- 地面：山坳里的湿土，靠近泉的一侧偏青 ------------------------------------
  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    d.washes([C.deep, C.jade], {
      scales: [[90, 220, 520, 0.12], [240, 60, 140, 0.07], [640, 12, 30, 0.04]],
    });

    // 湿泥的短划
    g.lineWidth = 1.5;
    for (let i = 0; i < 260; i++) {
      const x = X(-40 + rnd() * 80);
      const z = Z(-18 + rnd() * 32);
      const len = (1.0 + rnd() * 2.8) * ppu;
      g.strokeStyle = rnd() < 0.55 ? 'rgba(42,36,28,0.26)' : 'rgba(74,107,94,0.30)';
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(x + len * (0.6 + rnd() * 0.5), z + (rnd() - 0.5) * len * 0.4);
      g.stroke();
    }

    // 苔斑：泉边最密
    for (let i = 0; i < 200; i++) {
      const nearPool = i % 3 !== 0;
      const x = nearPool ? X(-10 + rnd() * 20) : X(-38 + rnd() * 76);
      const z = nearPool ? Z(-4 + rnd() * 12) : Z(-16 + rnd() * 28);
      const r = (0.5 + rnd() * 1.5) * ppu;
      g.fillStyle = 'rgba(74,107,94,' + (0.12 + rnd() * 0.24).toFixed(2) + ')';
      g.beginPath();
      g.ellipse(x, z, r, r * 0.66, rnd() * 3.14, 0, 6.2832);
      g.fill();
    }
  });

  // ---- 远山与洞口 -------------------------------------------------------------
  const ridge = (pts, fill, z, order, res) => H.popup(pts, (P) => {
    P.fill(fill);
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 10 });
  }, { x: 0, z, scale: 1, res: res || 0.5, order });

  const skyPts = [
    [-46, 0], [-38, 16], [-30, 8], [-22, 21], [-14, 10], [-6, 18], [2, 9],
    [10, 20], [18, 9], [26, 15], [34, 7], [46, 12], [46, 0],
  ];
  ridge(skyPts, C.ochreD, -38, 2);
  ridge(skyPts.map((p, i) => [p[0] * 0.7, p[1] * (0.5 + (i % 3) * 0.14)]), C.jade, -31, 3);

  // 洞口：三层收口 + 立面挖洞（照火焰山芭蕉洞的做法）
  const CAVE_Z = -17;
  const arch = (s) => {
    const w = 5.2 * s, h = 7.2 * s;
    const p = [];
    p.push([-w, 0]);
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * (i / 14);
      p.push([-Math.cos(a) * w, h * 0.5 + Math.sin(a) * h * 0.42]);
    }
    p.push([w, 0]);
    return p;
  };
  const scaleArch = (s) => arch(s).map(([x, y]) => [x, y]);

  H.popup(scaleArch(0.66), (P) => { P.fill('#2b2118'); }, { x: 0, z: CAVE_Z - 1.3, scale: 1, res: 0.6, order: 4 });
  H.popup(scaleArch(0.84), (P) => { P.fill('#3b2c1e'); }, { x: 0, z: CAVE_Z - 0.85, scale: 1, res: 0.6, order: 5 });
  H.popup(scaleArch(0.98), (P) => { P.fill('#4a3826'); }, { x: 0, z: CAVE_Z - 0.45, scale: 1, res: 0.6, order: 6 });

  const facePts = [[-12, 0], [-12, 8.4], [-6, 11.2], [0, 12.4], [6, 11.2], [12, 8.4], [12, 0]];
  H.popup(facePts, withPrint((P) => {
    P.fill(C.ochreD);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 10 });
  }, C, 'wall'), { x: 0, z: CAVE_Z, scale: 1, res: 0.7, order: 7, holes: [scaleArch(0.9)] });
  // 洞口的墨环（挖出来，不用 stroke）
  H.popup(scaleArch(0.99), (P) => { P.fill(C.ink); }, { x: 0, z: CAVE_Z + 0.06, scale: 1, res: 0.9, order: 8, holes: [scaleArch(0.9)] });

  // ---- 蛛网：一张网挂在洞口前，丝用极细的长卡 ----------------------------------
  const webZ = CAVE_Z + 0.9;
  const hub = [0, 4.6];
  const webHinges = [];      // 十七根辐丝 + 六圈弧丝：点得到的「蛛网」就是它们的合集
  const spoke = (a, len, w) => {
    const tx = hub[0] + Math.cos(a) * len;
    const ty = hub[1] + Math.sin(a) * len * 0.78;
    const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    return [[hub[0] - nx, hub[1] - ny], [tx - nx * 0.4, ty - ny * 0.4], [tx + nx * 0.4, ty + ny * 0.4], [hub[0] + nx, hub[1] + ny]];
  };
  for (let i = 0; i < 17; i++) {
    const a = Math.PI * (0.06 + (i / 16) * 0.88);
    webHinges.push(H.popup(spoke(a, 6.4, i % 4 === 0 ? 0.15 : 0.09), withPrint((P) => {
      P.fill('#f4e5af');
      P.outline('#8d694b', { widthPx: 0.029, alpha: 0.52 });
      P.innerShade(C.silkD, { alpha: 0.32, blurPx: 3 });
    }, C, 'cloth'), { x: 0, z: webZ + i * 0.02, scale: 1, res: 1.1, order: 9 }));
  }
  // 三层弧丝
  const arcCard = (r, sag) => {
    const pts = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (0.1 + (i / n) * 0.8);
      pts.push([hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r * 0.78 + Math.sin((i / n) * Math.PI) * sag]);
    }
    for (let i = n; i >= 0; i--) {
      const a = Math.PI * (0.1 + (i / n) * 0.8);
      pts.push([hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r * 0.78 + Math.sin((i / n) * Math.PI) * sag - (r > 4 ? 0.14 : 0.1)]);
    }
    return pts;
  };
  [1.2, 2.2, 3.2, 4.2, 5.2, 6.1].forEach((r, i) => {
    webHinges.push(H.popup(arcCard(r, 0.16), (P) => { P.fill('#e6d4a7'); }, {
      x: 0, z: webZ + 0.3 + i * 0.02, scale: 1, res: 1.1, order: 10,
    }));
  });

  // ---- 濯垢泉：一泓石青的水，边上压两圈涟漪 ------------------------------------
  const poolPts = [[-7.2, 0], [-6.4, 1.9], [-3.2, 3.1], [1.2, 3.3], [5.4, 2.4], [7.0, 0.9], [6.6, -0.4], [-5.8, -0.6]];
  const poolHinge = H.popup(poolPts, withPrint((P) => {
    P.fill(C.azurite);
    P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
    P.g.strokeStyle = 'rgba(239,233,220,0.55)';
    P.g.lineWidth = 2;
    for (let i = 1; i <= 4; i++) {
      P.g.beginPath();
      P.g.ellipse(P.box.x0 + P.box.w * 0.5, P.box.y0 + P.box.h * 0.55, P.box.w * 0.09 * i, P.box.h * 0.08 * i, 0, 0, 6.2832);
      P.g.stroke();
    }
  }, C, 'wall'), { x: 0, z: 2.2, yaw: 0, scale: 1, res: 0.9, order: 14, solid: 0 });
  // 水面反光的两小片
  [[-3.4, 2.8], [2.6, 1.2]].forEach(([x, z], i) => {
    H.popup([[-0.9, 0], [-0.3, 0.34], [0.9, 0.3], [0.8, -0.12]], (P) => {
      P.fill('rgba(239,233,220,0.42)');
    }, { x, z, scale: 1, res: 0.7, order: 15, solid: 0 });
  });

  // ---- P3-04：蛛网与濯垢泉两处发现点（第 72 回） ------------------------------
  // 两处互相独立、任意顺序；集齐才转完成。文案按第 72 回改写，不是原文。
  const SPOTS = {
    web: {
      name: '洞口的蛛网',
      role: '盘丝洞 · 七仙姑的丝',
      badge: '据第72回改写，非原文',
      lines: [
        '洞口的这张网不是一日织成：七个蜘蛛精把丝从洞里一直挂到门外，密密地拦着路。',
        '孙行者把毫毛变作七样物件引她们出洞，八戒却被丝缠住，躺在地上动不得。（第72回）',
        '后来毗蓝婆菩萨取出一根绣花针，破了金光，才把这一洞丝收拾干净。（第73回）',
      ],
    },
    spring: {
      name: '濯垢泉',
      role: '盘丝洞 · 濯垢泉',
      badge: '据第72回改写，非原文',
      lines: [
        '这泉水原是天上的七仙姑洗澡的地方，被蜘蛛精占了，日日在这里濯洗。',
        '八戒变作一条鲇鱼下水，被她们围住；行者变作老鹰，把岸边的衣裳一路叼走。（第72回）',
        '泉还是这泓泉：青得发暗，水面上浮着几片洗下来的丝。',
      ],
    },
  };
  const spotQuest = createQuest('看过洞口的蛛网和濯垢泉', 2, '完成 · 蛛丝与泉水都看过了（2 / 2）');
  const spotSeen = { web: false, spring: false };

  // ---- 石、树、草 -------------------------------------------------------------
  const rockPts = (w, h) => [[-w, 0], [-w * 0.78, h * 0.55], [-w * 0.2, h], [w * 0.42, h * 0.86], [w, h * 0.44], [w * 0.8, 0]];
  let seed = 0;
  const rocks = (cx, cz, n, sBase, order) => {
    for (let i = 0; i < n; i++) {
      H.popup(rockPts(0.7 + ((seed * 7) % 9) / 10, 0.4 + ((seed * 5) % 7) / 14), withPrint((P) => {
        P.fill(seed % 3 === 0 ? C.jade : C.ochreD);
        P.innerShade(C.ink, { alpha: 0.34, blurPx: 7 });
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
  rocks(-9.4, -13.2, 6, 1.1, 20);
  rocks(9.0, -12.4, 5, 1.0, 24);
  rocks(-8.6, 5.2, 4, 0.85, 28);
  rocks(8.2, 6.4, 4, 0.8, 31);
  rocks(-1.8, -16.6, 5, 0.95, 36);
  rocks(6.2, -16.2, 4, 0.9, 39);

  const trunkPts = [[-0.26, 0], [-0.2, 2.0], [-0.04, 2.9], [0.1, 2.8], [0.18, 1.9], [0.24, 0]];
  const branchPts = (lean, len) => [[-0.06, 0], [len * 0.6, lean * 0.6], [len, lean], [len * 0.92, lean + 0.18], [len * 0.16, 0.2]];
  const treeAt = (x, z, s, i) => {
    H.popup(trunkPts, withPrint((P) => {
      P.fill(C.ochreD);
      P.innerShade(C.ink, { alpha: 0.34, blurPx: 6 });
    }, C, 'hide'), { x, z, scale: s, res: 0.7, order: 34 + i, solid: 0.16 });
    H.popup(branchPts(-1.2, 1.5), (P) => { P.fill(C.jade); P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 }); },
      { x, z: z - 0.1, scale: s, res: 0.6, order: 34 + i, solid: 0 });
    H.popup(branchPts(1.0, 1.2), (P) => { P.fill(C.jade); P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 }); },
      { x, z: z - 0.14, yaw: 0.3, scale: s, res: 0.6, order: 34 + i, solid: 0 });
  };
  treeAt(-11.6, -6.4, 1.3, 1);
  treeAt(11.8, -5.2, 1.2, 2);
  treeAt(-6.4, 8.6, 0.95, 3);

  const bladePts = (lean, h, w) => [[-w, 0], [-w * 0.4, h * 0.55], [lean - w * 0.5, h], [lean + w * 0.5, h], [w * 0.4, h * 0.55], [w, 0]];
  const tuftSpots = [[-7.2, -2.4], [6.6, -3.2], [-2.4, -6.8], [3.4, -7.6], [-9.8, 2.6], [10.4, 1.4], [-1.2, 6.4], [5.2, 5.6], [8.6, -8.4], [-5.8, -10.6], [-11.2, -3.4], [11.6, 3.2], [-4.2, -13.6], [4.6, -12.8]];
  let ts = 0;
  tuftSpots.forEach(([cx, cz], gi) => {
    for (let i = 0; i < 2; i++) {
      H.popup(bladePts(-0.4 + ((ts * 7) % 9) / 11, 0.6 + ((ts * 5) % 7) / 18, 0.05), withPrint((P) => {
        P.fill(C.jade);
        P.innerShade(C.ink, { alpha: 0.26, blurPx: 4 });
      }, C, 'hide'), {
        x: cx + (i - 0.5) * 0.2,
        z: cz + (i - 0.5) * 0.08,
        scale: 0.92 + (gi % 3) * 0.14,
        res: 0.9,
        order: 40 + i,
      });
      ts++;
    }
  });

  // ---- 蜘蛛精 -----------------------------------------------------------------
  // 不画八条腿：纸模里八条细腿必然互穿，改成「人形 + 背后丝囊」+ 手里一团丝线。
  const SPIDER = {
    id: 'zhizhujing',
    name: '蜘蛛精',
    role: '盘丝洞 · 蜘蛛精',
    badge: '据第72回改写，非原文',
    x: 1.6,
    z: -14.6,
    scale: 1.05,
    lines: [
      '这泉水是我姊妹们的，谁也洗不得。（第72回）',
      '你那长嘴和尚变成鲇鱼下水，当我们看不见？（第72回）',
      '丝是从我肚里出的，缠你师徒三个也够。（第72回）',
      '洞里烧了，我们往师兄家去——黄花观认得路。（第73回）',
    ],
  };

  const spiderCards = () => {
    const skirt = [[-0.4, 0], [0.4, 0], [0.32, 1.24], [-0.32, 1.24]];
    const torso = [[-0.28, 1.2], [0.28, 1.2], [0.32, 1.88], [-0.32, 1.88]];
    const head = [[-0.21, 1.84], [0.21, 1.84], [0.25, 2.22], [0.09, 2.42], [-0.09, 2.42], [-0.25, 2.22]];
    const armL = [[-0.48, 1.84], [-0.34, 1.8], [-0.26, 1.1], [-0.4, 1.06]];
    const armR = [[0.48, 1.84], [0.34, 1.8], [0.26, 1.1], [0.4, 1.06]];
    const sac = [[0.34, 0.9], [0.86, 1.06], [0.94, 1.7], [0.42, 1.62]];
    return [
      { pts: skirt, dz: 0.0, style: 'cloth', paint: (P) => { P.fill(C.ember); P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 }); } },
      { pts: torso, dz: 0.05, style: 'cloth', paint: (P) => { P.fill(C.ember); P.innerShade(C.silkD, { alpha: 0.26, blurPx: 6 }); } },
      { pts: head, dz: 0.1, style: 'hide', paint: (P) => {
        P.fill(C.silk);
        P.innerShade(C.silkD, { alpha: 0.4, blurPx: 6 });
        P.g.fillStyle = C.ink;
        P.g.fillRect(P.box.x0 + P.box.w * 0.3, P.box.y0 + P.box.h * 0.42, 3, 3);
        P.g.fillRect(P.box.x0 + P.box.w * 0.62, P.box.y0 + P.box.h * 0.42, 3, 3);
      } },
      { pts: armL, dz: -0.07, style: 'cloth', paint: (P) => { P.fill(C.silk); } },
      { pts: armR, dz: -0.09, style: 'cloth', paint: (P) => { P.fill(C.silk); } },
      { pts: sac, dz: -0.14, style: 'cloth', paint: (P) => {
        P.fill(C.silkD);
        P.innerShade(C.ink, { alpha: 0.24, blurPx: 5 });
        P.g.strokeStyle = 'rgba(239,233,220,0.85)';
        P.g.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          P.g.beginPath();
          P.g.moveTo(P.box.x0 + 3, P.box.y0 + (P.box.h * (i + 1)) / 6);
          P.g.lineTo(P.box.x1 - 3, P.box.y0 + (P.box.h * (i + 1)) / 6 + 3);
          P.g.stroke();
        }
      } },
    ];
  };

  const spiderHinges = spiderCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: SPIDER.x,
      z: SPIDER.z + c.dz,
      scale: SPIDER.scale,
      order: 44 + i,
      sway: 0.012,
      res: 2.2,
    });
    h.group.userData.personId = SPIDER.id;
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

  const openSpider = () => {
    if (frozen) return null;
    frozen = true;
    dialog.open(SPIDER);
    return SPIDER;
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
    // 两处都看过以后，最后打开的那一处补一句收束
    const out = spotQuest.done
      ? Object.assign({}, entry, { lines: entry.lines.concat('丝和泉都在这里：洞是她们的，路是师父的——这一场还没完。') })
      : entry;
    dialog.open(out);
    return out;
  };

  // 点击：蛛网（合集）与泉各打一次射线，取先命中的那一处。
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
    if (ray.intersectObjects(webHinges.map((h) => h.group), true).length) return 'web';
    if (ray.intersectObjects([poolHinge.group], true).length) return 'spring';
    // 丝是极细的长卡，正对交叉点也常打不中；以锚点在屏幕上的位置兜底（36 px 内算点到）。
    const near = (ax, ay, az) => {
      const v = new THREE.Vector3(ax, ay, az).project(H.camera);
      if (v.z >= 1) return false;
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
      return Math.hypot(ev.clientX - sx, ev.clientY - sy) < 36;
    };
    if (near(0, hub[1], CAVE_Z + 0.9)) return 'web';
    if (near(0, 1.6, 2.2)) return 'spring';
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
    const hits = ray.intersectObjects(spiderHinges.map((h) => h.group), true);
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
      // 站在网前或泉边时 E 先读那两处；离得远才轮到蜘蛛精说话。
      const dWeb = Math.hypot(0 - at.x, CAVE_Z + 0.9 - at.z);
      const dSpring = Math.hypot(0 - at.x, 2.2 - at.z);
      if (dSpring < 4.2) {
        ev.preventDefault();
        openSpot('spring');
      } else if (dWeb < 5.5) {
        ev.preventDefault();
        openSpot('web');
      } else if (Math.hypot(SPIDER.x - at.x, SPIDER.z - at.z) < 6.5) {
        ev.preventDefault();
        openSpider();
      }
    }
  });

  // ---- 头顶名牌 ----------------------------------------------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tag = document.createElement('span');
  tag.className = 'pd-tag npc';
  tag.textContent = SPIDER.name;
  tagLayer.appendChild(tag);
  // 主角名牌：与火焰山同口径（纸色底 + 朱砂细框），是画面里第一眼锚点
  const heroTag = document.createElement('span');
  heroTag.className = 'pd-tag hero';
  heroTag.textContent = '孙悟空';
  tagLayer.appendChild(heroTag);
  const tagV = new THREE.Vector3();
  const HEAD_Y = 2.5 * SPIDER.scale;

  addHotspots(H, dialog, [
    { name: SPOTS.web.name, position: [0, 5.5, CAVE_Z + 0.9], open: () => openSpot('web') },
    { name: SPOTS.spring.name, position: [0, 1.1, 2.2], open: () => openSpot('spring') },
    { name: SPIDER.name, position: [SPIDER.x, HEAD_Y + 0.8, SPIDER.z], open: openSpider, talk: true },
  ]);
  H.start();

  const tick = () => {
    tagV.set(SPIDER.x, HEAD_Y, SPIDER.z).project(H.camera);
    const sx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    tag.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
    tag.classList.toggle('off', tagV.z >= 1);
    const heroAt = wk.handle.group.position;
    const dSpider = Math.hypot(SPIDER.x - heroAt.x, SPIDER.z - heroAt.z);
    tag.classList.toggle('far', dSpider > 8);
    tagV.set(heroAt.x, heroAt.y + 4.7, heroAt.z).project(H.camera);
    const hx = (tagV.x * 0.5 + 0.5) * window.innerWidth;
    const hy = (-tagV.y * 0.5 + 0.5) * window.innerHeight;
    const hdx = dSpider < 4.6 ? 64 : 0;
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
    api.spider = { id: SPIDER.id, name: SPIDER.name, x: SPIDER.x, z: SPIDER.z, cards: spiderHinges.length };
    api.openSpider = openSpider;
    api.dialog = dialog;
    api.isFrozen = () => frozen;
    api.pickAt = pickPerson;
    api.spots = { web: { x: 0, z: CAVE_Z + 0.9, cards: webHinges.length }, spring: { x: 0, z: 2.2 } };
    api.openSpot = openSpot;
    api.spotQuest = () => ({ web: spotSeen.web, spring: spotSeen.spring, count: spotQuest.count, done: spotQuest.done });
  }
  window.__pansidong = api;
} catch (err) {
  fail(err);
}
