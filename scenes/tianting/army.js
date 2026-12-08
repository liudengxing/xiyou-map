// 天庭 · 十万天兵：云阵带（印出来的兵阵）+ 前景天将
//
// 「十万」不是摆出来的。纸模的硬约束是每帧 100–250 张卡、构建 < 5 秒，
// 真摆一万张兵做不到，也不像纸。这里改成「印」：
//   · 每一层兵阵是一张宽卡，轮廓顶边剪出一排旗与枪（真剪形，不是印上去的）；
//   · 卡面里再印几排小旗与盔影，近层旗大而稀、远层旗小而密；
//   · 排与排之间压一道云雾，带与带之间拉开 3–6 个单位，读作「云海里的阵」。
// 色调近暖远冷：近层朱红旗，远层青灰剪影，悟空的红披风因此是画面里最跳的一块。
//
// 轮廓与印纹都用确定性随机（同一个 seed 得到同一张卡），方便 A/B 与回退。

// 线性同余：与 paperkit 的 rng 无关，位置可复现
const rng = (seed) => {
  let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
};

/**
 * 一条云阵带的轮廓（y 向上，原点在底边中点）。
 * 底边平；顶边从右往左走：云头上立着一排旗（杆 + 三角旗）与枪（细尖）。
 * 相邻两件之间压一个凹点，顶边读作云头而不是一条直线。
 */
export function rankOutline(w, h, { top = 0.5, flags = 18, spikes = 10, scale = 1, seed = 1 } = {}) {
  const r = rng(seed);
  const yb = h * top;
  const n = flags + spikes;
  const span = w * 2 - 0.8 * scale;
  const step = span / n;
  const items = [];
  for (let i = 0; i < n; i++) {
    const cx = -w + 0.4 * scale + step * (i + 0.5) + (r() - 0.5) * step * 0.34;
    items.push({ cx, flag: i < flags, dir: r() < 0.5 ? 1 : -1, k: 0.8 + r() * 0.4 });
  }
  items.sort((a, b) => b.cx - a.cx);            // 顶边从右往左

  const pw = 0.045 * scale;                     // 旗杆半宽
  const fw = 0.72 * scale, fh = 0.62 * scale;  // 三角旗
  const ph = (h - yb) * 0.84;                   // 杆高
  const sw = 0.055 * scale;                     // 枪尖半宽

  const pts = [[-w, 0], [w, 0], [w, yb * 0.5]];
  let prevX = w;
  for (const it of items) {
    const y0 = yb - 0.07 * scale;
    if (prevX - it.cx > step * 1.25) pts.push([(prevX + it.cx) / 2, yb - 0.2 * scale]);
    const yt = yb + ph * it.k;
    if (it.flag) {
      if (it.dir > 0) {
        // 旗面朝右：先碰到旗尖，再沿旗的上缘回到杆顶，再沿杆左缘下来
        pts.push([it.cx + pw + fw, y0], [it.cx + pw + fw, yt - fh * 0.55],
          [it.cx + pw, yt], [it.cx - pw, yt], [it.cx - pw, y0]);
      } else {
        // 旗面朝左：沿杆右缘上去，绕过旗尖，再沿旗下缘回到杆左缘
        pts.push([it.cx + pw, y0], [it.cx + pw, yt], [it.cx - pw, yt],
          [it.cx - pw - fw, yt - fh * 0.55], [it.cx - pw, yt - fh], [it.cx - pw, y0]);
      }
    } else {
      pts.push([it.cx + sw, y0], [it.cx, yt], [it.cx - sw, y0]);
    }
    prevX = it.cx - (it.flag ? fw + pw : sw);
  }
  pts.push([-w, yb * 0.5]);
  return pts;
}

/**
 * 云阵带的印纹：云带本体一个色，顶边剪出来的旗与枪一个色，
 * 带里印几排小旗 + 盔影当兵，排与排之间压云雾，底部再压一层浅云把兵脚吃掉。
 */
export function rankPaint(C, {
  h, top = 0.5, cloud, cloudLit, flag, helm, rows = 3, size = 0.3, seed = 1, mist = 0.6,
}) {
  return (P) => {
    const { g, box } = P;
    const yb = h * top;
    const r = rng(seed * 13 + 5);
    P.fill(cloud);
    g.fillStyle = flag;
    g.fillRect(box.x0 - 1, yb - 0.02, box.w + 2, box.y1 - yb + 1);   // 顶边的剪旗

    const rowGap = (yb - h * 0.12) / rows;
    for (let row = 0; row < rows; row++) {
      const y = yb - rowGap * (row + 0.62);
      const k = 1 - row / (rows + 1);
      const step = size * 2.2;
      for (let x = box.x0 + step * (0.15 + r() * 0.7); x < box.x1; x += step * (0.78 + r() * 0.44)) {
        const ph = size * (1.5 + r() * 0.6);
        g.fillStyle = flag;
        g.globalAlpha = 0.5 + 0.45 * k;
        g.fillRect(x - size * 0.05, y, size * 0.1, ph);
        g.beginPath();
        g.moveTo(x, y + ph);
        g.lineTo(x + size * 0.66, y + ph * 0.74);
        g.lineTo(x, y + ph * 0.46);
        g.closePath();
        g.fill();
        g.fillStyle = helm;
        g.beginPath();
        g.ellipse(x + size * 0.1, y - size * 0.08, size * 0.3, size * 0.26, 0, 0, 6.2832);
        g.fill();
        g.fillRect(x - size * 0.34, y - size * 0.6, size * 0.88, size * 0.5);
      }
      g.fillStyle = cloudLit;
      g.globalAlpha = mist * (0.5 + 0.3 * (1 - k));
      g.fillRect(box.x0 - 1, y - rowGap * 0.7, box.w + 2, rowGap * 0.52);
    }
    g.globalAlpha = 1;

    // 云脚：底部几团浅云 + 一条浅带
    g.fillStyle = cloudLit;
    for (let x = box.x0 - size; x < box.x1 + size; x += size * (1.5 + r() * 1.3)) {
      g.globalAlpha = mist * (0.7 + r() * 0.3);
      g.beginPath();
      g.ellipse(x, size * (0.45 + r() * 0.7), size * (1.4 + r() * 1.0), size * (0.7 + r() * 0.4), 0, 0, 6.2832);
      g.fill();
    }
    g.globalAlpha = mist * 0.85;
    g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, h * 0.13);
    g.globalAlpha = 1;
    P.innerShade(C.ink, { alpha: 0.2, blurPx: 8 });
  };
}

// 近层（朱红旗）与远层（青灰剪影）的色
export const ARMY = {
  warm: { cloud: '#dccfb2', cloudLit: '#f0e7d3', flag: '#a8392b', helm: '#6a5544' },
  cool: { cloud: '#a9b7b4', cloudLit: '#dfe4db', flag: '#3f5d6b', helm: '#2f4753' },
};

/** 摆一层兵阵：把一条带子按 x 切成若干张卡（宽卡的印花受 2048px 上限约束，切开才够细）。 */
export function tier(H, C, {
  z, x0, x1, h, top = 0.5, flags = 18, spikes = 10, scale = 1, rows = 3, size = 0.3,
  warm = false, pieces = 2, seed = 1, yaw = 0, res = 1, order = null,
}) {
  const pal = warm ? ARMY.warm : ARMY.cool;
  const out = [];
  const span = x1 - x0;
  for (let i = 0; i < pieces; i++) {
    const a = x0 + (span * i) / pieces, b = x0 + (span * (i + 1)) / pieces;
    const w = (b - a) / 2 - 0.12;
    const cx = (a + b) / 2;
    const pts = rankOutline(w, h, {
      top, flags: Math.round(flags / pieces), spikes: Math.round(spikes / pieces), scale, seed: seed * 31 + i,
    });
    out.push(H.popup(pts, rankPaint(C, {
      h, top, cloud: pal.cloud, cloudLit: pal.cloudLit, flag: pal.flag, helm: pal.helm,
      rows, size, seed: seed * 17 + i,
    }), { x: cx, z: z - i * 0.14, yaw: yaw + (i % 2 ? 0.05 : -0.05), res, order, solid: 0 }));
  }
  return out;
}

// ---- 云雾带：横在兵阵与天将脚前，把纸脚吃掉 -----------------------------------
export function mistOutline(w, h, seed = 1) {
  const r = rng(seed);
  const pts = [[-w, 0], [w, 0]];
  const n = Math.max(10, Math.round(w * 4));
  const bumps = 6 + (seed % 3);
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = w - t * w * 2;
    const edge = Math.min(1, Math.min(t, 1 - t) * 6);
    pts.push([x, h * edge * (0.45 + 0.55 * Math.abs(Math.sin(t * Math.PI * bumps + r() * 0.6)))]);
  }
  return pts;
}
export function mistPaint(C, { cloud = '#efe7d6', shade = 0.16 } = {}) {
  return (P) => {
    P.fill(cloud);
    P.innerShade(C.ink, { alpha: shade, blurPx: 7 });
  };
}

// ---- 前景天将：金甲，一人一兵器 ----------------------------------------------
// 轮廓里把兵器杆并进身体右侧：杆从腰际起（不落地），靠一条手臂连回肩甲，
// 这样袍摆和杆之间留出空当，剪影才读得出是「人」而不是一块板。
const WEAPON = [
  // 0 枪：菱形枪尖
  [[1.02, 3.3], [0.93, 4.05], [0.84, 3.3]],
  // 1 戟：枪尖 + 一侧月牙
  [[1.04, 3.3], [1.26, 3.42], [1.26, 3.72], [1.04, 3.84], [0.93, 4.1], [0.82, 3.84], [0.7, 3.6], [0.82, 3.3]],
  // 2 钺：大斧
  [[1.04, 3.3], [1.32, 3.36], [1.32, 3.92], [1.04, 3.98], [0.93, 3.66], [0.82, 3.98], [0.66, 3.92], [0.66, 3.36], [0.82, 3.3]],
  // 3 锤：方锤
  [[1.04, 3.3], [1.18, 3.42], [1.18, 3.94], [0.68, 3.94], [0.68, 3.42], [0.82, 3.3]],
  // 4 剑：长剑
  [[1.02, 3.3], [1.01, 3.98], [0.93, 4.12], [0.85, 3.98], [0.84, 3.3]],
  // 5 幡：长幡
  [[1.04, 3.3], [1.04, 4.2], [1.52, 4.02], [1.36, 3.7], [1.52, 3.4], [1.04, 3.34], [0.84, 3.3]],
];
export const WEAPON_NAME = ['枪', '戟', '钺', '锤', '剑', '幡'];

export function generalOutline(kind = 0) {
  const head = WEAPON[kind % WEAPON.length];
  return [
    [-0.5, 0], [0.5, 0], [0.56, 0.9],
    [0.86, 1.15], [0.86, 0.9], [1.0, 0.9], [1.0, 3.28], ...head, [0.86, 3.28],
    [0.86, 1.75], [0.78, 2.05], [0.4, 2.3], [0.24, 2.4], [0.38, 2.55], [0.36, 2.95],
    [0.15, 3.12], [-0.15, 3.12], [-0.36, 2.95], [-0.38, 2.55], [-0.24, 2.4], [-0.4, 2.3],
    [-0.78, 2.05], [-0.56, 1.5], [-0.56, 0.9],
  ];
}

const ARMOR = [
  { body: '#b8934a', trim: '#8c2b22', helm: '#96753a' },
  { body: '#c9a25a', trim: '#3f6b8a', helm: '#a8853f' },
  { body: '#a87f3e', trim: '#b03a2e', helm: '#7d5f2e' },
  { body: '#bf9c52', trim: '#4a6b5e', helm: '#96753a' },
];

export function generalPaint(C, kind = 0, seed = 1) {
  const A = ARMOR[(kind + seed) % ARMOR.length];
  return (P) => {
    const { g } = P;
    P.fill(A.body);
    g.fillStyle = A.trim;
    g.globalAlpha = 0.85;
    g.fillRect(-0.6, 0, 1.2, 0.3);              // 下摆
    g.fillRect(-0.6, 1.38, 1.2, 0.18);          // 腰带
    g.globalAlpha = 0.45;
    for (let i = 0; i < 3; i++) g.fillRect(-0.44 + i * 0.34, 0.4, 0.2, 0.9);   // 甲片
    g.globalAlpha = 1;
    g.fillStyle = A.trim;
    g.fillRect(-0.82, 1.98, 1.64, 0.32);        // 肩甲
    g.fillStyle = A.helm;
    g.fillRect(-0.4, 2.5, 0.8, 0.66);           // 盔
    g.fillStyle = C.cinnabar;
    g.fillRect(-0.09, 3.1, 0.18, 0.3);          // 盔缨
    g.fillStyle = '#e9c9a2';
    g.fillRect(-0.2, 2.5, 0.4, 0.24);           // 脸
    g.fillStyle = C.ink;
    g.fillRect(-0.13, 2.6, 0.07, 0.05);
    g.fillRect(0.06, 2.6, 0.07, 0.05);
    g.fillRect(0.84, 0.9, 0.18, 2.4);           // 兵器杆
    g.fillStyle = kind % 6 === 5 ? C.cinnabar : '#9aa0a3';
    g.fillRect(0.6, 3.28, 1.0, 0.95);           // 兵器头
    g.fillStyle = C.gold;
    g.fillRect(0.82, 3.2, 0.22, 0.12);
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
    P.outline('#e1b970', { widthPx: 0.06, alpha: 0.7 });
  };
}

export function general(H, C, { x, z, kind = 0, seed = 1, scale = 1, yaw = 0, order = 90 }) {
  return H.popup(generalOutline(kind), generalPaint(C, kind, seed), {
    x, z, yaw, scale, order, res: 1.5, solid: 0,
  });
}

/**
 * 整个兵阵：殿前两翼朱红旗、殿后三层青灰剪影（漫过殿顶）、前景八天将。
 * 兵阵都在 walkArea 之外，不挡走动，也不挡三处线索的点击（点击只测线索铰链）。
 */
export function buildArmy(H, C, { hallZ = -18.5 } = {}) {
  const tiers = [
    // 殿前两翼：朱红旗，旗大而稀
    ...tier(H, C, { z: hallZ + 0.9, x0: -27, x1: -11.8, h: 4.4, top: 0.46, flags: 15, spikes: 5, scale: 1.05, rows: 3, size: 0.3, warm: true, pieces: 1, seed: 11, order: 9.5 }),
    ...tier(H, C, { z: hallZ + 0.9, x0: 11.8, x1: 27, h: 4.4, top: 0.46, flags: 15, spikes: 5, scale: 1.05, rows: 3, size: 0.3, warm: true, pieces: 1, seed: 12, order: 9.5 }),
    // 殿后三层：一层比一层高，漫过殿顶；紧贴殿后的一层用朱红，往后两层才是青灰剪影（近暖远冷）
    ...tier(H, C, { z: -23.6, x0: -32, x1: 32, h: 6.8, top: 0.5, flags: 54, spikes: 16, scale: 0.7, rows: 3, size: 0.2, warm: true, pieces: 3, seed: 23, order: 5.2 }),
    ...tier(H, C, { z: -29.2, x0: -40, x1: 40, h: 9.2, top: 0.5, flags: 72, spikes: 22, scale: 0.62, rows: 3, size: 0.17, warm: false, pieces: 3, seed: 37, order: 4.7 }),
    ...tier(H, C, { z: -35, x0: -50, x1: 50, h: 11.8, top: 0.5, flags: 96, spikes: 30, scale: 0.52, rows: 4, size: 0.14, warm: false, pieces: 4, seed: 51, order: 4.3 }),
  ];

  // 前景八天将：两翼各四员，中间留给王灵官与殿门这条轴线
  const generals = [];
  [-10.4, -7.8, -5.2, -2.6, 2.6, 5.2, 7.8, 10.4].forEach((x, i) => {
    const kind = i % 6;
    generals.push(general(H, C, {
      x, z: -5.4 - (i % 2) * 0.5, kind, seed: i, scale: 1.12,
      yaw: x < 0 ? 0.22 : -0.22, order: 90 + i,
    }));
  });

  // 中军：八名小一号的亲兵站在天将与殿门之间（避开蟠桃园与八卦炉两处线索）
  const troopers = [];
  [-14.5, -12, -7, -4.6, -2.4, 2.4, 4.6, 7, 12, 14.5].forEach((x, i) => {
    troopers.push(general(H, C, {
      x, z: -9.4 - (i % 2) * 0.4, kind: i % 2 ? 4 : 0, seed: i + 2, scale: 0.74,
      yaw: x < 0 ? 0.16 : -0.16, order: 80 + i,
    }));
  });

  // 天将脚前的云雾
  const mist = H.popup(mistOutline(12.5, 0.9, 5), mistPaint(C), { x: 0, z: -4.5, res: 0.9, order: 98, solid: 0 });
  const mist2 = H.popup(mistOutline(13.5, 1.1, 9), mistPaint(C, { cloud: '#eae2d0' }), { x: 0, z: -6.8, res: 0.8, order: 89, solid: 0 });

  return { tiers, generals, troopers, mist: [mist, mist2] };
}
