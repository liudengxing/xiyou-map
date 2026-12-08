// 号山 · 枯松涧 · 火云洞 —— 第 41–42 回「大战红孩儿」。
// 一座焦红山、一株烧剩的枯松、一条火云洞前的红土路；三处可看点：枯松上的孩童、
// 三昧真火的火堆、被火困住的落伽山莲台。红孩儿站在洞口，走近会自动开口。
import * as THREE from 'three';
import { createHarness } from 'papercraft/harness.js';
import { withPrint } from '../huoyan/print.js?v=5';
import { buildWukong } from '../huoyan/wukong.js?v=13';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import { createQuest } from '../shared/quest.js?v=1';

const C = {
  page: '#efe0c2', paper: '#e9d8b6', paperL: '#f4ead1', paperD: '#d8c39c',
  ink: '#2a241c', coal: '#3a2b24', coalL: '#4d3a2e', burnt: '#5a3427',
  cinnabar: '#a8392a', vermilion: '#c4512d', flame: '#d4671f', flameL: '#e79b35',
  ember: '#8a2f1e', ash: '#9a8e80', bone: '#cfc0a4',
  green: '#4a5a34', jade: '#6d8257', mud: '#6b4a32',
  gold: '#b7862f', robe: '#8c3a2a'
};

const EMBED = /[?&]embed=1(&|$)/.test(location.search);
const fail = (err) => {
  const el = document.getElementById('fallback');
  if (el) el.hidden = false;
  window.__haoshanErr = String((err && err.stack) || err);
  console.error('[haoshan]', err);
};

try {
  // popup() 的签名里没有 y（harness.js:399 只解构 x/z/yaw/.../height/base），传 y 会被静默丢掉，
  // 纸片就全平铺在地上。抬高只能落在 hinge 的组上：hinge() 返回的 group 只被写过 position（copy(at)）与
  // rotation.y，之后每帧只改 pivot.rotation.x，所以事后设 group.position.y 不会被覆盖。
  const lift = (h, y) => { h.group.position.y = y; return h; };
  // 大张的纸（山脊、崖面、石座）不能用 innerShade 交代体积：它只在轮廓内缘压一道影，
  // 而这类纸的轮廓动辄离画面中心几十个单位，影全落在画面外，纸面就成了一块平色板。
  // 画面内的明暗只能自己画：顶上提亮、底部压沉，再叠几道随机的横向色带。
  const litTop = (P, top, bottom) => P.draw((g) => {
    const { x0, y0, w, h } = P.box;
    const gr = g.createLinearGradient(0, y0 + h, 0, y0);
    gr.addColorStop(0, bottom);
    gr.addColorStop(0.55, 'rgba(255,240,214,0)');
    gr.addColorStop(1, top);
    g.fillStyle = gr;
    g.fillRect(x0 - 1, y0 - 1, w + 2, h + 2);
  });
  // 岩层：按画面高度分档的横向断层——每档一条粗墨带、一条奶白的受光边、一条压在下缘的暗影，
  // 层里再点几块碎石。整面崖 26×13 打印成一张卡时，任何按「卡面比例」画的细纹都会被缩平成白纸；
  // 层界按 P.box 的高度比例走，长面短面的读数一致。
  const strata = (P, tint = 'rgba(16,9,6,0.5)', rows = 5, alpha = 0.5) => P.draw((g) => {
    const { x0, y0, w, h } = P.box;
    for (let i = 1; i < rows; i++) {
      const y = y0 + (h * i) / rows + (i % 2 ? h * 0.035 : -h * 0.02);
      g.save();
      g.globalAlpha = alpha;
      g.strokeStyle = tint;
      g.lineWidth = Math.max(2, h * 0.012);
      g.beginPath();
      for (let k = 0; k <= 8; k++) {
        const px = x0 + (w * k) / 8;
        const py = y + Math.sin(k * 1.7 + i) * h * 0.018;
        if (k) g.lineTo(px, py); else g.moveTo(px, py);
      }
      g.stroke();
      g.globalAlpha = alpha * 0.5;
      g.strokeStyle = 'rgba(232,205,160,0.9)';
      g.lineWidth = Math.max(1, h * 0.005);
      g.stroke();
      g.restore();
    }
    // 层里崩下来的碎石：两层之间的大小不一的短横，读作岩缝里的碎屑
    g.save();
    g.fillStyle = 'rgba(20,12,8,0.34)';
    for (let i = 0; i < rows * 6; i++) {
      const r = (i * 0.618) % 1, c = (i * 0.377 + 0.21) % 1;
      const bw = w * (0.012 + r * 0.02), bh = h * (0.006 + c * 0.009);
      g.beginPath();
      g.ellipse(x0 + w * ((i * 0.271 + 0.13) % 1), y0 + h * ((i * 0.437 + 0.08) % 1), bw, bh, r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  });

  // 面内随印的微缩副面：同一张轮廓缩到 0.46，绕本面中心再铺一层更深的岩层与裂纹。
  // 大面本来只有一层渐变，副面给它第二层「纹理频率」，远看是山，近看是石。
  const grain = (P, k, tint) => P.draw((g) => {
    const { x0, y0, w, h } = P.box;
    g.save();
    g.globalAlpha = 0.5;
    g.strokeStyle = tint;
    g.lineWidth = Math.max(1.5, h * 0.008);
    for (let i = 0; i < 5; i++) {
      const cx = x0 + w * (0.2 + 0.6 * ((i * 0.41 + 0.1) % 1)), cy = y0 + h * (0.15 + 0.7 * ((i * 0.63 + 0.2) % 1));
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + w * 0.05 * (i % 2 ? 1 : -1), cy + h * 0.12 * k);
      g.lineTo(cx + w * 0.02 * (i % 2 ? -1 : 1), cy + h * 0.26 * k);
      g.stroke();
    }
    g.restore();
  });
  // popup() 不传 yaw 就调用 autoYaw（法线朝相机 + 俯角），卡面绕底边倒下去、高处往后缩：
  // 凡是要「立着看」的纸片都显式给 yaw。这两个是「纸面朝相机 / 纸背朝相机」。
  const camYaw = (x, z) => Math.atan2(H.camera.position.x - x, H.camera.position.z - z);
  const faceYaw = (x, z) => camYaw(x, z);
  const backYaw = (x, z) => camYaw(x, z) + Math.PI;
  // 绕中心一圈一圈摆的纸片（莲瓣、焰舌）：中心在 (cx, cz)，第 k 张沿横轴偏 lx，纵向落 lz。
  // 视觉深度 = lx*cosφ + lz*sinφ（φ 是 popup 自动朝向里的相机角），所以卡位沿视线轴平移 z'，
  // 让视觉深度恰好等于 lx——横向偏移原样保留，纵向层级由 lz 决定。
  const halfPlane = (cx, cz, lx, lz) => {
    const phi = camYaw(cx, cz), sn = Math.sin(phi), cs = Math.cos(phi);
    return { x: cx - sn * lx, z: cz + lz - cs * lx };
  };

  // ---- 场景骨架 ----------------------------------------------------------------
  // 号山是「一山夹一涧」：北面山体、南面焦土坡，中间一条自西向东的火云洞前土路。
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 34, dist: 58, target: [0, 3.2, -11] },
    lens: { fov: 28, focusBand: 0.9, ramp: 0.55, maxBlur: 12 },
    bounds: { x0: -50, x1: 50, z0: -46, z1: 30 },
    walkArea: { x0: -12, x1: 12, z0: -15, z1: 6 },
    camBox: { x0: -2.5, x1: 2.5, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true
  });

  H.printGround((d) => {
    const { g, rnd, X, Z, ppu } = d;
    // 焦土：先铺一层草黄，再压两块红壤，最后撒炭黑点。
    // 洗色别铺太亮：草黄纸底 + 洗色叠上去接近米白，地面会比天还亮，整张图就「浮」了。
    // 这里压成焦褐、赭石两种暖暗色，让近处的地是沉的，远山才有地方亮起来。
    d.washes([C.burnt, C.ash, C.paperD], { scales: [[120, 220, 460, 0.30], [280, 70, 190, 0.22], [600, 18, 36, 0.14]] });
    g.beginPath();
    [[-50, -6], [-18, -3], [10, -4], [50, 2], [50, 26], [-50, 26]].forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.fillStyle = 'rgba(168,57,42,0.26)';
    g.fill();
    // 一条被踩实的红土路，从西南斜穿到洞口。
    g.beginPath();
    [[-46, 9], [-12, 6], [6, 2], [16, -6], [46, -9]].forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.strokeStyle = 'rgba(196,81,45,0.30)';
    g.lineWidth = 22;
    g.lineCap = 'round';
    g.stroke();
    for (let i = 0; i < 220; i++) {
      const x = (rnd() - 0.5) * 92, z = rnd() * 46 - 16;
      g.fillStyle = rnd() < 0.5 ? 'rgba(58,43,36,0.42)' : 'rgba(154,142,128,0.34)';
      g.fillRect(X(x), Z(z), 1.2 + rnd() * 2.6, 1.0 + rnd() * 2.0);
    }
    // 火云洞外这一片是烧过的：焦斑成簇、边缘发黑，几处半截枯茬从地里戳出来。
    // 全是俯视才看得见的东西，近景镜头里正好填满主角脚下一整片空地。
    for (let i = 0; i < 46; i++) {
      const cx = 4 + (rnd() - 0.5) * 30, cz = -13 + rnd() * 18;
      const r = (0.6 + rnd() * 2.0) * ppu;
      g.globalAlpha = 0.10 + rnd() * 0.16;
      g.fillStyle = rnd() < 0.6 ? '#2a1a12' : '#6b4433';
      g.beginPath();
      for (let k = 0; k <= 9; k++) {
        const a = (k / 9) * 6.283, rr = r * (0.62 + 0.38 * rnd());
        const px = X(cx) + Math.cos(a) * rr, pz = Z(cz) + Math.sin(a) * rr * 0.72;
        if (k) g.lineTo(px, pz); else g.moveTo(px, pz);
      }
      g.fill();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 90; i++) {
      const x = (rnd() - 0.5) * 70, z = -14 + rnd() * 26;
      const px = X(x), pz = Z(z), hgt = (0.12 + rnd() * 0.26) * ppu;
      g.strokeStyle = rnd() < 0.5 ? 'rgba(48,33,24,0.55)' : 'rgba(122,80,48,0.5)';
      g.lineWidth = 1 + rnd() * 1.6;
      g.beginPath();
      g.moveTo(px, pz);
      g.lineTo(px + (rnd() - 0.5) * hgt * 0.8, pz - hgt);
      g.stroke();
    }
  });

  // ---- 号山：三层山脊 + 一面崖 ----------------------------------------------
  // 旧版只有四块斜插的深色多边形，远看像四片木板立在地上；这里照黑风山的三层山脊 +
  // 花果山的整面崖壁重做：后两层是纸剪的山影（越远越浅），第三层压得太近会挡住洞口，
  // 所以只留两层山影 + 前面一张带豁口的崖面，洞口就开在这张崖面上。
  const ridge = (pts, fill, z, s, order) => H.popup(pts, withPrint((P) => {
    P.fill(fill);
    P.innerShade('#2a1d17', { alpha: 0.34, blurPx: 10 });
    litTop(P, 'rgba(255,236,206,0.20)', 'rgba(36,22,15,0.46)');
    strata(P, 'rgba(30,18,12,0.55)', 6, 0.22);
    P.marks('dot', { color: '#2a1608', alpha: 0.10, size: 0.30, density: 0.5 });
  }, C, 'wall'), { x: 0, z, scale: s, res: 0.5, order, solid: 0 });

  const ridgePts = [
    [-50, 0], [-42, 8], [-35, 4], [-27, 13], [-19, 6], [-10, 18], [-2, 10],
    [6, 20], [14, 9], [23, 15], [32, 7], [41, 13], [50, 6], [50, 0]
  ];
  ridge(ridgePts, '#6b4433', -44, 1.0, 2);
  ridge(ridgePts.map((p, i) => [p[0] * 0.82, p[1] * (0.58 + (i % 3) * 0.12)]), '#83543c', -38, 1.0, 3);

  // ---- 火云洞：崖面 + 四层收口 + 挖出来的墨环（照黑风洞的做法） -------------------
  const CAVE = { x: 4.0, z: -19.0 };
  const archRaw = [
    [-3.6, 0], [-3.6, 3.4], [-2.9, 4.9], [-1.4, 5.7], [1.4, 5.7],
    [2.9, 4.9], [3.6, 3.4], [3.6, 0]
  ];
  const scaleArch = (k) => archRaw.map(([x, y]) => [x * k, y * k]);
  const arch = scaleArch(1.0);

  // 洞口这一组（崖面、三层收口、墨环、洞匾）原样画在同一套世界坐标上，最后整体绕洞口底边
  // （y=0、即 CAVE 那条线）向后仰，与崖面同一个角度。竖直看一片正北纸，那片纸顺着视线躺平，
  // 只剩一条窄带；仰过之后它才是一面「山墙」，洞口也才有能看进去的进深。
  const caveFrame = new THREE.Group();
  // 洞口组与崖面的前后关系（第 151 轮一次算清，别再试错）：
  // 崖面仰起 FACE_TILT 后，它在高度 y 处的 z 是 CAVE.z - y*tan(FACE_TILT) ≈ CAVE.z - 0.2*y。
  // 洞口顶 5.7 米处崖面已经在 CAVE.z - 1.14，所以洞口组必须整片往前站 1.30 米：
  // 这样它从下到上**全部**落在崖面之前（y=0 处崖面在 CAVE.z，洞口在 CAVE.z+1.30），
  // 洞口才是「贴在崖面外表面上的一个洞口」，而不是被崖面从中间剖开。
  const CAVE_FRONT = 1.30;
  caveFrame.position.set(CAVE.x, 0, CAVE.z + CAVE_FRONT);
  // 洞口组保持竖直：一组纸要仰一致，收口／墨环的进深就会被仰成台阶，从默认机位看是一块悬空的白板。
  // 崖面自己仰 11° 就够「山肚」的进深了，洞口竖直地嵌在崖面上，才是从外面看得见的一个洞。
  caveFrame.rotation.x = 0;
  H.scene.add(caveFrame);
  const hang = (h) => { h.group.parent.remove(h.group); caveFrame.add(h.group); return h; };
  // 【第 154 轮收尾】洞口组此前一层套一层（三层收口 → 墨环 → 唇石 → 崖檐 → 侧壁），
  // 每加一层就多一张压在洞前的纸，反复排查之后仍有三块白斜板压在洞口右上。
  // 这里改成**白名单**：洞口组只允许下面登记过的件存在，任何其它子组在构建结束后一律移除。
  // 想往洞口加东西，必须显式 push 进 CAVE_KEEP（见文件末尾的收尾段）。
  const CAVE_KEEP = new Set();

  // popup 的三条规矩（harness 的 place 函数）：x/z 再按 sin/cos(yaw) 平移一次；
  // 纵向 worldZ/scale 决定落点；yaw 是「背面朝相机」的额外翻转。
  //   · 在 caveFrame 里（父组已经平移+仰起）摆纸，x/z 必须是 **0 或局部坐标**，给世界坐标会被再平移一次
  //     —— 就是这一轮的窟窿：洞口那圈纸全被推到 (8, -38)。
  //   · CAVE.x/CAVE.z 本身按 (z - CAVE.z)/scale 把纸放到世界 z=CAVE.z 上，所以洞内进深写成负数 offset。
  //   · 同一位置排前后：worldZ 差 = offset/scale（scale=1 时就是 offset 米），order 只管谁压谁。
  const ring = (outer, inner, zOffset, fill, order) => {
    const z = zOffset;                              // 局面局部坐标：父组已经把原点搬到洞口线
    // x 必须是 **0**：父组已经在 CAVE.x 上，再给世界坐标 x 会被 popup 的 place 平移第二次，
    // 三层收口就整体甩到 x=8 去（h70a 里洞口右侧那块暗色楔形）。
    const opts = { x: 0, z, yaw: 0, scale: 1, res: 0.6, order };
    if (inner.length) opts.holes = [inner];
    hang(H.popup(outer, (P) => {
      P.fill(fill);
      // 只在**已有底色之上**叠明暗：litTop 的实现是先整张重铺一层渐变，直接调用会把 fill 整个盖掉，
      // 于是暗色洞壁被重铺成一块奶白的拱板（h91a/h92a 洞里那三块白板、h93a 洞口右侧三块）——
      // 这是第 153 轮查出来的。这里改成自己画一道「贴地沉」的渐变，不动底色。
      P.draw((g) => {
        const { x0, y0, w, h } = P.box;
        const gd = g.createLinearGradient(0, y0, 0, y0 + h);
        gd.addColorStop(0, 'rgba(0,0,0,0.55)');   // 底：贴地沉
        gd.addColorStop(0.62, 'rgba(0,0,0,0.10)');
        gd.addColorStop(1, 'rgba(255,232,200,0.10)'); // 顶：受光
        g.fillStyle = gd;
        g.fillRect(x0 - 1, y0 - 1, w + 2, h + 2);
      });
      P.innerShade(C.ink, { alpha: 0.30, blurPx: 8 });
      strata(P, 'rgba(20,12,8,0.6)', 4, 0.18);
    }, opts));
  };
  // 三层收口全部撤掉（第 154 轮）：这三块无论 fill 给什么颜色，都被画成三张奶白的拱形板，
  // 正是洞口右侧那三块白板。洞口现在由下面 HOLE_PTS 那块「挖了洞的暗崖片」负责，
  // 不再需要往里再套几层壁圈——洞里本来就该直接是黑的。

  // 崖面：一整片宽 26、高 13 的纸，顶上一道断口，让它是一面崖而不是一堵墙。
  const facePts = [
    [-13, 0], [-12.4, 6.4], [-9.2, 9.6], [-5.0, 11.6], [-1.6, 10.4], [1.2, 12.4],
    [4.6, 11.0], [8.4, 12.6], [11.4, 9.8], [13, 6.0], [13, 0]
  ];
  // 一面贴地的竖直纸，任何够高的俯角都会顺着视线把它压成一条带子（纸上画的一切一起被压扁）。
  // 引擎的 hinge 只有一条 fold 轴（pivot.rotation.x 每帧被覆写），没有「斜立」这一档，
  // 所以崖面自己包一层绕底边（y=0）仰起的组（角度见 FACE_TILT），上缘往后让出去，下缘仍压在洞口线上，
  // 相机看到的才是一面有进深的山肚，而不是摊在地上的板。整组一次性仰好，不参与入场翻页。
  // 仰角 11°18′（0.1972 rad）：按俯角 34° 的相机、距崖面 24 米、视高约 7 米反算，
  // 崖面上缘 12.6 米处正好落在相机视线上——镜头贴着崖顶滑过去，山肚完整留在画面上方。
  // （FACE_TILT 被 tiltWrap 和 caveFrame 用，必须先声明再往下用。）
  // 第 152 轮：仰角归零。前面 20 轮一直在「仰多少度」里打转，结论是这条路本身走不通——
  // 一面仰起来的大纸，在 34° 俯角的默认机位里就是一块平放的黑板（截图 h76a），
  // 玩家从侧面看是「一面立着的崖」，从上帝视角看只是一片铺在地上的色块，两者不可能同时成立。
  // 现在崖面**竖直**立在洞口后 1.30 米处，默认机位压平到接近人眼（pitch≈12°），
  // 看到的才是「山脚 + 一面挡住了后面万重山的崖」，这也正是纸雕立体书第一页翻起来的样子。
  // tiltWrap 留着不动（其它件还在用同一套铰链），传 0 时就是原样。
  const FACE_TILT = 0.0;
  // tiltWrap：给一块纸套一层绕自身底边仰起的组。
  // 关键：**不能**把纸的 position 清零（旧写法 `h.group.position.set(0,0,0)` 把 popup 算好的位置
  // 整个丢掉了，纸被拽回父组原点——第 153 轮查出来的「唇石和墨环跑到洞口组原点」就是这个）。
  // 正确做法：外层组取原位置，纸自己在组内归零；仰角只作用在「绕纸底边」这一层。
  const tiltWrap = (h, tilt, locZ = 0) => {
    const g = new THREE.Group();
    g.rotation.x = -tilt;                       // 绕底边 (y=0) 往后仰
    g.position.copy(h.group.position);          // popup 算好的绝对位置搬到外层组
    h.group.parent.add(g);
    g.add(h.group);
    h.group.position.set(0, 0, locZ);           // 纸在组内归零（locZ 只是沿视线方向的微调）
    return h;
  };
  // 崖面：一整片 26×13 的纸，洞口从中挖掉。顶上一道断口，让它是一面崖而不是一堵墙。
  //
  // 12 轮试下来的结论（保留证据，免得再走一遍）：
  //  · 贴地的竖直纸在 30° 俯角里只剩一条带子；
  //  · 仰 42° 时上缘往后让 8 米，落到洞口后面十几米，山肚整个悬到洞顶上头（截图 h26a/h27b）；
  //  · 拆成「下段仰 30° + 上段仰 49°」两段，后排整段翻到镜头前成一条横纸带（h28a/h28b）。
  //  · 仰 66° 时上缘退到洞口后 5 米，山肚整片挂在头顶，画面上只剩一块天花板（h30/h31b）；
  //    仰 11°18′ 才是「镜头贴着崖顶滑过去、山肚铺满画面上半」的那一档（h38）。
  //  · 挖孔只在卡面（THREE）上生效，印上去的纸还整张不透明，近看就是一块实心纸片；
  //    所以这里不用 holes，改成在 paint 里 destination-out 掉洞和断口——正反两面一起干净。
  //
  // 断口的切法：P.clip() 之后纸面还没挖洞，那段「顶边 + 断口线」是闭合的顶带；
  // 在顶带里画一个多边形（左上 → 右上 → 断口线从左到右 → 回左上），就是顶上的断口。
  // 断口线从断点 (dx, facePts[4]) 起往右爬升到右崖顶 (13, 6.0)，给山脚留一层断崖的碎影。
  // 把一块轮廓挖进正在画的卡：和 paperkit-2d 印完纸后挖 holes 是同一套写法
  // （换到整张画布的变换、destination-out、tracePath 后填黑）。但不要在 P.clip() 里调用——clip 会把当前路径吃掉，destination-out 扫不到像素。
  const cutOut = (P, list) => P.draw((g) => {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    // 画布宽高 / 卡片宽高 = 每单位多少打印像素，P 里没有暴露，这里从 canvas 尺寸反推
    const k = g.canvas ? g.canvas.width / P.box.w : 64;
    g.setTransform(k, 0, 0, -k, -P.box.x0 * k, P.box.y1 * k);
    for (const pts of list) {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fillStyle = '#000';
      g.fill();
    }
    g.restore();
  });
  const CHOP = [[-13, facePts[4][1] - 0.4], [13, 5.9], [13, 14], [-13, 14]];
  // 注意：CHOP 是打印在崖面那张纸上的，它跟着崖面走，不需要前移。
  // 竖着的纸（崖、崖裙）包一层绕底边俯仰的组：引擎的铰链只有一条 fold 轴，管不了「斜立」。
  // 调用时在 popup 的选项里给 tilt（弧度，正数 = 上缘往纸的 +y 方向倒），这里把整个件连同铰链一起架起来。
  const faceRock = withPrint((P) => {
    P.gradient('#7a5238', '#2f2118', 92);
    P.innerShade('#1b120d', { alpha: 0.40, blurPx: 10 });
    P.outline('#c9ae84', { widthPx: 0.10, alpha: 0.34 });
    strata(P, 'rgba(16,9,6,0.5)', 6, 0.5);
    grain(P, 1, 'rgba(14,8,5,0.45)');
  }, C, 'wall');
  // 崖面**不挖洞**，也不后移。papercraft 里没有真正的洞：一块带洞的纸，洞里露出的是后面那张纸的正面，
  // 而挖出来的洞又会被打印管线（destination-in 按轮廓裁 + destination-over 填 bleed）重新填白。
  // 纸雕里「一个洞口」= 一块实心纸 + 纸上一圈画出来的洞口。
  //   · 崖面（faceRock）照原位竖着、仰着，一张整纸；
  //   · 洞口组（三层收口 + 墨环 + 唇石）压在它上面，就是山肚上那一眼洞。
  // 至于入口时的相机：默认机位在洞口前 26 米、贴着崖顶滑过去看，崖面上的一切都会被压成一条带子；
  // 真正看洞口得站在洞口前 12 米上下——这是 walk 模式里玩家会走到的地方。
  // 仰轴落在纸自己的底边（x = CAVE.x、z = CAVE.z 那根横线）上：仰完底边仍贴着地面，上缘往后让出去。
  // ===== 崖面：一排竖直崖片（第 153 轮按用户决定降级）=====
  // 用和背景远山 ridge() 同一套画法：竖直的纸片贴着 CAVE.z 一排立开，
  // 每片高度错落、左右错缝，从俯角看是一道锯齿状的山脊线，而不是一张被压扁的大板。
  // 主崖那一片（7 号）正对洞口、最高，洞口组就压在它前面。
  const cliffPts = (w, h, top) => [
    [-w, 0], [-w, h * 0.62], [-w * 0.42, h * 0.86], [-w * 0.16, top],
    [w * 0.3, h * 0.78], [w * 0.62, h * 0.9], [w, h * 0.5], [w, 0]
  ];
  // 崖片的横向位置/宽度/高度：以洞口（CAVE.x）为 0 左右铺开，主崖在 0 号
  const CLIFFS = [
    { x: 0.0, w: 7.2, h: 8.6, top: 7.4, o: 13.0, f: '#6f4a33' },   // 主崖（洞口所在）
    { x: -8.6, w: 6.4, h: 6.4, top: 5.4, o: 12.8, f: '#63422e' },
    { x: 8.6, w: 6.4, h: 7.0, top: 6.0, o: 12.8, f: '#63422e' },
    { x: -16.4, w: 7.0, h: 9.2, top: 8.0, o: 12.6, f: '#57402c' },
    { x: 16.4, w: 7.0, h: 8.4, top: 7.2, o: 12.6, f: '#57402c' },
    { x: -25.4, w: 8.4, h: 11.0, top: 9.6, o: 12.4, f: '#4c3726' },
    { x: 25.4, w: 8.4, h: 10.4, top: 9.0, o: 12.4, f: '#4c3726' }
  ];
  const cliffRock = (fill) => withPrint((P) => {
    P.gradient(fill, '#221610', 92);
    P.innerShade('#160e09', { alpha: 0.5, blurPx: 10 });
    P.outline('#c2a67e', { widthPx: 0.09, alpha: 0.26 });
    strata(P, 'rgba(14,8,5,0.5)', 6, 0.42);
    grain(P, 1, 'rgba(12,7,4,0.45)');
  }, C, 'wall');
  // 注意：hang() 会把件挂进当前组。崖片属于**场景根**，不能挂在 caveFrame 里
  // （第 153 轮取证：挂在 caveFrame 里 + 给世界坐标 x，崖片被平移到世界 x=8、z=-37.9，
  //   背景那条山脊跑到画面外，洞口右侧还多出几块白板）。
  const cliffRig = new THREE.Group();
  // cliffRig 必须**归零**：下面传给 popup 的 x/z 已经是世界坐标（CAVE.x + c.x）。
  // 如果 cliffRig 自己的 position 不是 0，它的世界位移会再叠一次——第 153/154 轮那块
  // 「洞口右侧的白斜板」就是七片崖片全被叠到世界 x=4、z=-20.2 的同一点上。
  cliffRig.position.set(0, 0, 0);
  cliffRig.rotation.set(0, 0, 0);
  // scene.js 里没有顶层 `scene` 变量（那个名字属于引擎）；能找到的锚点是 caveFrame 的父节点。
  (caveFrame.parent || (window.__papercraft && window.__papercraft.scene)).add(cliffRig);
  const hangCliff = (h) => { h.group.parent.remove(h.group); cliffRig.add(h.group); return h; };
  // 主崖那一片（c.x === 0）要挖掉洞口，否则整块崖片会把洞口组挡死；
  // 洞口组是「贴在崖片前面的一圈唇石」，挖穿以后洞里的黑底才露得出来。
  const CAVE_HOLE = [[-1.9, 0.2], [-1.55, 2.6], [-0.75, 3.75], [0.75, 3.75], [1.55, 2.6], [1.9, 0.2]];
  CLIFFS.forEach((c) => {
    const isMain = c.x === 0;
    hangCliff(H.popup(cliffPts(c.w, c.h, c.top), (P) => cliffRock(c.f)(P), {
      x: CAVE.x + c.x, z: CAVE.z - 1.2, yaw: faceYaw(CAVE.x, CAVE.z) + c.x * 0.004,
      scale: 1, res: 0.9, order: c.o,
      ...(isMain ? { holes: [CAVE_HOLE] } : {})
    }));
  });
  // 副崖和底崖都撤掉了：CLIFFS 那排崖片已经从左到右铺满，
  // 再叠一层反而会让「一座山」变成几层薄片叠在一起。

  // 崖面被挪到了更暗的远处，它自己的纸纹要显出来，不能糊成一片

  // 洞口的侧壁：洞沿一块窄纸从洞口线往里插进山肚，45° 斜着，
  // 镜头从侧面看进去时洞口不再是一张透光的纸洞，而是有一圈石壁的通道。
  // 撤掉（第 150 轮取证）：这两块 x 都在 [-4.4,-3.2] 一侧，生成器按 yaw≈-90° 摆好之后，
  // popup 的 place 又按世界坐标把 x 平移一次，落到世界 x≈11.7——就是洞口右侧那三块没花纹的白板。
  // 侧壁本身也不是必需的：洞口组已经退到崖面斜线后面、又被三层收口包住，侧面看进去本来就有石壁。


  // 洞口：**一块挖了洞的暗崖片**，前面不再叠任何"唇石/墨环/崖檐"。
  // 第 154 轮取证：那些叠层每一层都是「一整块扁宽的板」，叠在洞口上就成了一面浅色的拱墙，
  // 而且 holes 挖出来的内圈被外层遮住。洞口要读成"洞"，只需要两样东西：
  //   ① 崖片上挖穿的一个拱形缺口（挡住山体，留出形状）；② 缺口后面的一块纯黑（洞里的暗）。
  // 形状用 CAVE_HOLE 那一组点（和主崖片挖的洞同形），整块纸按这圈点的包围盒算尺寸。
  const HOLE_PTS = CAVE_HOLE;
  CAVE_KEEP.add(hang(H.popup(HOLE_PTS, withPrint((P) => {
    // 纸 = 洞口那一圈暗石沿，中间被 holes 挖穿，露出来的就是后面的黑。
    P.gradient('#3a2519', '#1a100b', 90);
    P.outline('#c9ae84', { widthPx: 0.10, alpha: 0.34 });
    strata(P, 'rgba(16,9,6,0.5)', 3, 0.45);
    grain(P, 1, 'rgba(10,6,3,0.4)');
  }, C, 'wall'), {
    x: 0, z: 0.05, yaw: 0, scale: 1, res: 0.9, order: 15.4,
  })).group);

  // 洞内的纵深：洞口后 3 米一块黑，洞里才是「进去过」的黑，而不是崖面的背面
  // 洞口组整体站在 CAVE_FRONT=+1.30 处，崖片在 -1.2 后面。这块黑底是「挖穿的洞里露出来的黑」，
  // 必须**落在崖片之后**，否则它就是一块挡在洞前的黑纸（第 153 轮取证：282x223 停在 -18.95）。
  CAVE_KEEP.add(hang(lift(H.popup(scaleArch(1.32), (P) => { P.fill('#0b0705'); }, {
    x: 0, z: -2.6, yaw: 0, scale: 1.0, res: 0.6, order: 14.4, sight: true
  }), 0.0)).group);

  // 墨环撤掉（第 154 轮定位到的白板）：scaleArch(1.16) 挖掉 scaleArch(1.02) 之后只剩 0.06 宽的细边，
  // 细到反走样后就是一条发白的线，又恰好在洞口前面 0.55 米，成了洞口右侧那块 229x181 的白板。
  // 洞口现在由 HOLE_PTS 那块「挖了洞的暗崖片」+ 洞里黑底负责，不再需要这一圈。

  // 洞匾「火云洞」三字，压在墨环上方
  // 匾在洞口上方 3.32 米：挂在 caveFrame 里一块**不跟着仰**的子组上，
  // 否则抬到 6.55 米再被仰角转一次，会整体往后拉 1.3 米、再往上抬 0.3 米，飘在拱顶外。
  const plaqueRig = new THREE.Group();
  caveFrame.add(plaqueRig);
  CAVE_KEEP.add(plaqueRig);
  const hangPlaque = (h) => { h.group.parent.remove(h.group); plaqueRig.add(h.group); return h; };
  hangPlaque(H.popup([[-2.0, 0], [2.0, 0], [2.0, 0.82], [-2.0, 0.82]], (P) => {
    P.fill('#2a1c14');
    P.outline(C.gold, { widthPx: 0.06, alpha: 0.5 });
    // 画布是「形状单位、y 朝上」，再 scale(1,-1) 会把三个字左右镜像（第 95 轮首帧取证）：
    // 只把字排到框底部，水平居中原样保留。
    P.draw((g) => {
      g.font = '0.58px serif';
      g.fillStyle = C.gold;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillText('火云洞', 0, 0.20);
    });
  }, { x: CAVE.x, z: CAVE.z, yaw: 0, scale: 1.05, res: 2.4, order: 15, solid: 0 }));
  plaqueRig.position.set(0, 3.32, -1.25);

  // 洞两侧的乱石垛：把洞口挤在山壁里，而不是孤零零一扇门
  const blockPts = (w, h, j) => [
    [-w, 0], [-w * (1 - j), h * 0.55], [-w * 0.35, h], [w * 0.3, h * (0.9 - j * 0.2)],
    [w * (1 + j * 0.3), h * 0.5], [w, 0]
  ];
  // 洞口两侧的乱石垛：不再各自站成一摞（十二摞叠在山前就成了堆在山脚的一排石堆），
  // 改成贴着崖面长上去的一整圈崖裙——底边在 CAVE 那条线上，顶端起伏，把洞口包在山肚里。
  // 只做洞口左右两腿 + 拱口上方的崖檐：轮廓一整块绕开洞口（弧口半径比唇石外缘再大 0.7 米），
  // 所以不需要 holes——纸雕里带洞的纸只会露出后面那张纸的正面。
  // 轮廓只在拱口上方那一道里，底边直接搭在唇石外缘（±5.8 米）上——没有腿，
  // 所以它不会在洞口两侧垂下一片纸、挡住收口和墨环；也不参与仰角，只是一块贴在崖面上的前脸。
  const eyebrowPts = [
    [-8.6, 5.6], [-8.2, 7.4], [-6.6, 8.3], [-4.2, 7.6], [-2.0, 7.9], [0.0, 7.2],
    [2.2, 7.9], [4.4, 8.4], [6.6, 7.6], [8.2, 6.6], [8.6, 5.6]
  ];
  const hemPts = eyebrowPts;
  const hemRock = (P, tone) => {
    P.fill(tone);
    P.innerShade('#150d09', { alpha: 0.5, blurPx: 10 });
    P.outline('#c9ae84', { widthPx: 0.07, alpha: 0.24 });
    strata(P, 'rgba(18,10,7,0.62)', 6, 0.16);
  };
  // crossCard 的第二面是从 x=0 那根「插槽」往两侧各剪一半：崖裙整体都在 x<0，
  // 十字折的背面会被剪成空（Shape.setFromPoints 拿到空数组）。所以这里不用 cross，
  // 只给出一整片斜着插进来的侧墙：同一份轮廓、绕内缘（x=-6）缩到 0.55 倍宽，
  // 由引擎按 yaw 自动朝相机侧摆，和崖面夹成一个 L。
  const hemSide = (pts, w, k) => pts.map(([px, py]) => [w + (px - w) * k, py * 0.8]);
  // 崖裙贴在洞口组上：只沿 y 抬高、不参与仰角（仰起来的话，离得越远抬得越高，整片会被抬成一块地板）。
  // 坐标必须是**洞口组内的局部坐标**：hang() 把件挂进 caveFrame，
  // 给世界坐标 CAVE.x/CAVE.z 会让它被父组再平移一次（世界 x=8、z=-38 那几块白板的来历）。
  // 这一块是「拱口上方一圈崖檐」，本来就贴在洞口组上，所以局部坐标就是 0。
  // 崖檐撤掉（第 154 轮定位）：hemPts 是一块 17.2 米宽、起伏顶的扁宽长条，lift 0.55 之后
  // 它斜挂在洞口前上方，纸面被场光照亮 —— 就是放大图里那三块层层叠叠的白色斜板。
  // 洞口上方现在由主崖片自己的断口负责，不再压这一条。
  // （侧墙这一步先撤掉：它原先是按「崖裙在 x<0 一侧」写的，九边形改完以后那份偏移会把纸推到 x=8 的山体外面，
  //   正是 h60a/h60b 里洞左那两块发白的斜板。等主崖裙的形状定了再按九边形的左腿重新描。）



  // ---- 近景枯树（纸剪的焦木，把视线往洞口收） ----------------------------------
  const treePts = [
    [-0.34, 0], [-0.26, 2.4], [-0.10, 3.3], [0.06, 3.2], [0.18, 2.2], [0.30, 0]
  ];
  const branchPts = (lean, len) => [
    [-0.08, 0], [len * 0.6, lean * 0.6], [len, lean], [len * 0.95, lean + 0.22], [len * 0.2, 0.24]
  ];
  const treeAt = (x, z, s, i) => {
    H.popup(treePts, withPrint((P) => {
      P.fill(C.burnt);
      P.g.globalAlpha = 0.5;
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
    }, C, 'hide'), { x, z, yaw: faceYaw(x, z), scale: s, res: 0.7, order: 20 + i, solid: 0.36 });
    H.popup(branchPts(-1.5, 1.7), (P) => {
      P.fill(C.burnt);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
    }, { x: x + 0.1 * s, z: z - 0.09, yaw: faceYaw(x, z) - 0.10, scale: s, res: 0.6, order: 20 + i, solid: 0 });
    H.popup(branchPts(1.3, 1.4), (P) => {
      P.fill(C.burnt);
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
    }, { x: x - 0.12 * s, z: z - 0.12, yaw: faceYaw(x, z) + 0.13, scale: s, res: 0.6, order: 20 + i, solid: 0 });
  };
  treeAt(11.6, -13.4, 1.45, 1);
  treeAt(-11.2, -12.6, 1.3, 2);
  treeAt(-10.4, 4.4, 1.0, 3);
  treeAt(10.8, 5.0, 0.9, 4);

  // ---- 乱石与焦土碎石（贴地那层，把清晰带填满） ----------------------------------
  const rockPts = (w, h) => [
    [-w, 0], [-w * 0.78, h * 0.52], [-w * 0.2, h], [w * 0.42, h * 0.86],
    [w, h * 0.44], [w * 0.8, 0]
  ];
  let rockSeed = 0;
  const rockGroup = (cx, cz, n, sBase) => {
    for (let i = 0; i < n; i++) {
      const s = sBase * (0.7 + ((rockSeed * 13) % 11) / 22);
      const w = 0.75 + ((rockSeed * 7) % 9) / 10;
      const h = 0.45 + ((rockSeed * 5) % 7) / 14;
      // 单张纸片在 44° 俯角、略偏的相机里是一块斜躺的薄板；石头的「厚度」只能靠十字折给。
      // 跨面用整块石头的侧面剪影（宽 w、高 h），它和正面成 90°，两者一起读成一个立起来的块。
      const side = [[-w * 0.62, 0], [0, 0], [w * 0.5, h * 0.52], [w * 0.3, h * 0.98], [-w * 0.4, h * 0.9]];
      H.popup(rockPts(w, h), withPrint((P) => {
        P.fill(rockSeed % 3 === 0 ? '#8a5f42' : '#a5734d');
        P.innerShade(C.ink, { alpha: 0.34, blurPx: 7 });
        P.outline(C.bone, { widthPx: 0.05, alpha: 0.22 });
      }, C, 'wall'), {
        cross: 'full',
        second: { pts: side, paint: (P) => {
          P.fill('#6f4a33');
          P.innerShade(C.ink, { alpha: 0.40, blurPx: 6 });
        } },
        x: cx + (((rockSeed * 17) % 13) - 6) * 0.32,
        z: cz + (((rockSeed * 11) % 9) - 4) * 0.15,
        yaw: faceYaw(cx, cz) + (((rockSeed * 5) % 7) - 3) * 0.10,
        scale: s,
        res: 0.7,
        order: 30 + i,
        solid: 0.26
      });
      rockSeed++;
    }
  };
  rockGroup(-8.2, -14.6, 5, 0.95);
  rockGroup(7.0, -15.4, 4, 0.85);
  rockGroup(-2.4, -17.0, 5, 1.05);
  rockGroup(-9.6, 1.0, 3, 0.75);
  rockGroup(9.4, 0.4, 4, 0.8);

  // 草与断枝：焦土上零星的枯草，成组分布、组间留空
  const bladePts = (lean, h, w) => [
    [-w, 0], [-w * 0.4, h * 0.55], [lean - w * 0.5, h], [lean + w * 0.5, h], [w * 0.4, h * 0.55], [w, 0]
  ];
  let tuftSeed = 0;
  const tuft = (cx, cz, s0) => {
    for (let i = 0; i < 3; i++) {
      const lean = -0.5 + ((tuftSeed * 7) % 9) / 9;
      H.popup(bladePts(lean, 0.6 + ((tuftSeed * 5) % 7) / 16, 0.055), (P) => {
        P.fill(tuftSeed % 2 ? '#7d6a3f' : '#8f7a48');
        P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
      }, {
        x: cx + (i - 1) * 0.2,
        z: cz + (i - 1) * 0.08,
        yaw: faceYaw(cx, cz) + (i - 1) * 0.42,
        scale: s0 * (0.9 + ((tuftSeed * 3) % 5) / 20),
        res: 0.8,
        order: 34
      });
      tuftSeed++;
    }
  };
  tuft(-6.6, -3.4, 1.0); tuft(-3.8, -5.0, 0.9); tuft(5.6, -3.8, 1.0);
  tuft(8.2, -5.6, 0.85); tuft(-8.0, -8.6, 1.1); tuft(2.6, -6.2, 0.9);
  tuft(-1.2, -2.2, 0.8);

  // ---- 枯松（线索一：吊在树上的孩童）-------------------------------------
  // 第 40 回红孩儿把自己吊在枯松梢头喊救命。第 93 轮改：旧版树干 0.5 宽、全黑，
  // 远看像一根黑筷子；加宽到 1.4、提亮为烧木的褐、去掉过重的 innerShade，
  // 并在树干上压几道纵裂——烧死的松认得出是木头，才认得出是「枯松」。
  const PINE = { x: -9.2, z: -6.2 };
  const pineTrunk = [
    [-0.72, 0], [0.74, 0], [0.52, 4.2], [0.44, 8.8], [0.16, 11.4],
    [-0.18, 9.2], [-0.40, 4.4]
  ];
  const pineBark = (P, toneA, toneB) => {
    P.gradient(toneA, toneB, 88);
    P.innerShade('#2a1a11', { alpha: 0.34, blurPx: 7 });
    P.outline(C.bone, { widthPx: 0.10, alpha: 0.34 });
  };
  // 侧面那道折：比正面窄、往下收，纸边留在外侧。它和正面是从同一条中线朝相反的方向折下去的，
  // 所以并排站着的两块才拼成一根有厚度的桩子；十字折在这里不行——朝相机那一半反而把树干横成一片。
  const pineSide = (pts, toneA, toneB, w) => ({
    pts: pts.map(([px, py]) => [w + (px - w) * 0.34, py]),
    paint: (P) => {
      P.gradient(toneA, toneB, 88);
      P.innerShade('#1e120c', { alpha: 0.46, blurPx: 8 });
    }
  });
  const pineHinges = [];
  pineHinges.push(H.popup(pineTrunk, withPrint((P) => {
    pineBark(P, '#7a5638', '#462f20');
    P.draw((g) => {
      g.strokeStyle = 'rgba(28,18,12,0.42)';
      g.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.moveTo(-0.36 + k * 0.26, 0.6);
        g.quadraticCurveTo(-0.06 + k * 0.2, 5.4, -0.20 + k * 0.22, 9.0);
        g.stroke();
      }
      g.strokeStyle = 'rgba(226,198,150,0.30)';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(0.44, 0.6);
      g.quadraticCurveTo(0.40, 5.0, 0.28, 9.4);
      g.stroke();
    });
  }, C, 'wall'), { x: PINE.x, z: PINE.z, yaw: faceYaw(PINE.x, PINE.z), scale: 1.35, res: 2.0, order: 44, solid: 0.36 }));
  // 正面这层往相机这侧倒折（在 hinge 组上绕自己的底边转 0.16 rad），侧面层立在原位：
  // 两层之间就裂开一道几度宽的夹角，从斜上方看是两根并立的木片、底下影子分开——一根柱子才立得起来。
  pineHinges[0].group.rotation.x = 0.16;
  pineSide(pineTrunk, '#5e4029', '#33221a', 0.74);
  pineHinges.push(H.popup(pineTrunk, withPrint((P) => pineBark(P, '#5e4029', '#33221a'), C, 'wall'),
    { ...pineSide(pineTrunk, '#5e4029', '#33221a', 0.74), x: PINE.x, z: PINE.z, yaw: faceYaw(PINE.x, PINE.z), scale: 1.35, res: 1.8, order: 44.4, solid: 0 }));

  // 枯枝：四条从树干挑出，越往梢越细；针叶是沿枝撒的短斜线。
  const branches = [
    [[-0.34, 6.2], [4.6, 7.2], [4.3, 7.95], [-0.24, 6.86]],
    [[0.32, 7.6], [-3.8, 9.0], [-3.5, 9.6], [0.40, 8.26]],
    [[0.16, 9.2], [3.0, 11.0], [2.6, 11.6], [0.02, 9.7]],
    [[0.06, 10.4], [-2.0, 12.2], [-1.6, 12.7], [-0.10, 10.8]]
  ];
  // 四枝在正面上左右交错开 ±0.30 rad（全朝相机就是一把扇），各自再带一片窄的侧面片：
  // 枝子是一根有厚度的木条，不是一片剪纸。
  branches.forEach((b, i) => {
    const yaw = faceYaw(PINE.x, PINE.z) + (i % 2 ? 0.30 : -0.26);
    pineHinges.push(H.popup(b, withPrint((P) => {
      P.gradient('#6b4a32', '#3a2619', 88);
      P.outline(C.bone, { widthPx: 0.07, alpha: 0.30 });
    }, C, 'wall'), { x: PINE.x, z: PINE.z + 0.05, yaw, scale: 1.35, res: 1.3, order: 45 + i, solid: 0 }));
    const bx0 = b.reduce((a, p) => Math.min(a, p[0]), 9), bx1 = b.reduce((a, p) => Math.max(a, p[0]), -9);
    const w = bx0 < 0 ? bx1 : bx0, far = bx0 < 0 ? bx0 : bx1;
    pineHinges.push(H.popup(b, (P) => {
      P.gradient('#4e3624', '#2a1c13', 88);
      P.innerShade('#1a1009', { alpha: 0.5, blurPx: 6 });
    }, { ...pineSide(b, '#4e3624', '#2a1c13', w), x: PINE.x, z: PINE.z + 0.05, yaw: yaw + (w < 0 ? -0.5 : 0.5), scale: 1.35, res: 1.0, order: 45.5 + i, solid: 0 }));
  });

  // 孩童：身 + 头 + 绳，悬在枝下。红孩儿的真身在洞口，这是他吊在树上的假身。
  const HANG = { x: PINE.x + 3.1, z: PINE.z + 0.3, y: 7.3 };
  const childCards = [];
  // 身子另起一层：十字折的背面要挂在「孩子」这一层上（挂到整个场景里就会落在世界原点、糊在镜头上）。
  const childGroup = new THREE.Group();
  childGroup.position.set(HANG.x, HANG.y - 2.5, HANG.z);
  H.scene.add(childGroup);
  const hangChild = (h) => { h.group.parent.remove(h.group); childGroup.add(h.group); h.group.position.set(-HANG.x, 2.5, -HANG.z); return h; };
  const childBody = [[-0.66, 0], [0.66, 0], [0.74, 2.30], [-0.70, 2.30]];
  childCards.push(hangChild(lift(H.popup(childBody, withPrint((P) => {
    P.gradient(C.cinnabar, '#7d2a1b', 92);
    P.innerShade('#4a160e', { alpha: 0.42, blurPx: 6 });
    P.outline(C.gold, { widthPx: 0.12, alpha: 0.50 });
    // 红肚兜：胸前一横一竖的金线，纸上一眼认得出是「小孩」
    P.draw((g) => {
      g.strokeStyle = 'rgba(196,150,52,0.65)';
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(-0.5, 1.5); g.lineTo(0.5, 1.5); g.stroke();
      g.beginPath(); g.moveTo(0, 0.4); g.lineTo(0, 1.5); g.stroke();
    });
  }, C, 'cloth'), {
    // 侧身是「背面那一半」：绕中线翻出来 90°，和正面夹成一个只有背、没有正脸的小孩轮廓。
    // 用十字折（左右各一半）不行——朝相机那一半会把正面整个盖上。
    cross: 'half',
    halves: 'back',
    angle: 100,
    second: { pts: [[-0.36, 0], [0, 0], [0.08, 1.2], [0, 2.3], [-0.34, 2.28], [-0.4, 0.9]], paint: (P) => {
      P.gradient('#8e2f20', '#6a2116', 92);
      P.innerShade('#4a160e', { alpha: 0.5, blurPx: 6 });
    } },
    x: HANG.x, z: HANG.z, yaw: faceYaw(HANG.x, HANG.z), scale: 1.35, res: 1.9, order: 52, sway: 0.012, solid: 0
  }), HANG.y - 2.5)));
  // 绳子：从枝梢垂到头顶（挂在孩子这一层里，和身子的抬起量一致）
  hangChild(lift(H.popup([[-0.05, 0], [0.05, 0], [0.05, 2.6], [-0.05, 2.6]], (P) => { P.fill(C.coalL); },
    { x: HANG.x, z: HANG.z, yaw: faceYaw(HANG.x, HANG.z), scale: 1, res: 0.6, order: 53.5, solid: 0 }), 3.78));
  childCards.push(lift(H.popup([[-0.54, 0], [0.54, 0], [0.60, 1.32], [-0.56, 1.32]], (P) => {
    P.gradient('#e7c9a2', '#c09a74', 92);
    P.innerShade('#9c7550', { alpha: 0.32, blurPx: 4 });
    P.outline(C.coal, { widthPx: 0.08, alpha: 0.5 });
    const b = P.box;
    P.g.fillStyle = C.ink;
    P.g.fillRect(b.x0 + b.w * 0.23, b.y0 + b.h * 0.56, b.w * 0.16, b.h * 0.12);
    P.g.fillRect(b.x0 + b.w * 0.60, b.y0 + b.h * 0.56, b.w * 0.16, b.h * 0.12);
    P.g.fillRect(b.x0 + b.w * 0.42, b.y0 + b.h * 0.26, b.w * 0.16, b.h * 0.08);
  }, {
    x: HANG.x, z: HANG.z, yaw: faceYaw(HANG.x, HANG.z), scale: 1.35, res: 1.9, order: 53, sway: 0.014, solid: 0
  }), HANG.y + 1.08));
  childCards.push(lift(H.popup([[-0.07, 0], [0.07, 0], [0.07, 2.1], [-0.07, 2.1]], (P) => {
    P.fill(C.bone);
    P.outline(C.coal, { widthPx: 0.04, alpha: 0.42 });
  }, {
    x: HANG.x, z: HANG.z, yaw: faceYaw(HANG.x, HANG.z), scale: 1.2, res: 1.0, order: 51, sway: 0.006, solid: 0
  }), HANG.y + 2.3));
  childCards.forEach((h) => (h.group.userData.spot = 'hanger'));

  // ---- 三昧真火（线索二）--------------------------------------------------
  // 第 41 回红孩儿捶鼻念咒，口里喷火。第 93 轮两处返工：
  // (1) 焰形原来是「等腰三角」，一排七个等距 = 一排红色交通锥。改为细高的焰（宽 0.68 高 2.25，
  //     比例 1:3.3，腰间有起伏、顶点偏斜），并且**成团**：三簇，每簇四层缩比 + 底部一圈小火苗，
  //     簇与簇之间大小、z 都错开，不再是一条直线。
  // (2) 底部必须有高低差，否则七簇的脚连成一条水平线，像一排摆件。
  const FIRE = { x: 5.0, z: -9.0 };
  const flamePts = [
    [-0.26, 0], [-0.35, 0.54], [-0.22, 1.02], [-0.31, 1.44],
    [-0.15, 1.90], [0.05, 2.25], [0.17, 1.84], [0.10, 1.38],
    [0.27, 0.94], [0.35, 0.48], [0.25, 0]
  ];
  const flamePaint = (fill, core) => (P) => {
    const { box } = P;
    P.fill(fill);
    P.g.fillStyle = core;
    P.g.globalAlpha = 0.60;
    P.g.fillRect(box.x0 + box.w * 0.34, box.y0 + box.h * 0.42, box.w * 0.30, box.h * 0.34);
    P.g.globalAlpha = 1;
    P.innerShade('#6a1a0c', { alpha: 0.40, blurPx: 6 });
    P.outline(core, { widthPx: 0.05, alpha: 0.32 });
  };
  const fireHinges = [];
  const FIRE_GROUPS = [
    { x: -2.4, z: 0.55, s: 1.15, tiers: 4 },
    { x: 0.1, z: -0.35, s: 1.55, tiers: 5 },
    { x: 2.5, z: 0.30, s: 1.00, tiers: 4 }
  ];
  FIRE_GROUPS.forEach((G, gi) => {
    const tiers = [
      { k: 1.28, dz: -0.34, fill: C.ember, core: C.vermilion, order: 56 },
      { k: 1.00, dz: 0.00, fill: C.cinnabar, core: C.flame, order: 57 },
      { k: 0.74, dz: 0.30, fill: C.flame, core: C.flameL, order: 58 },
      { k: 0.48, dz: 0.58, fill: C.flameL, core: '#ffd98a', order: 59 }
    ].slice(0, G.tiers);
    tiers.forEach((T, ti) => {
      const h = H.popup(flamePts, flamePaint(T.fill, T.core), {
        x: FIRE.x + G.x + ti * 0.11, z: FIRE.z + G.z + T.dz,
        yaw: faceYaw(FIRE.x + G.x, FIRE.z + G.z + T.dz),
        scale: G.s * T.k, res: 1.6, order: T.order + gi, sway: 0.07, solid: 0
      });
      h.group.userData.spot = 'fire';
      fireHinges.push(h);
    });
    // 每簇脚下六片小火苗：高度与 z 都错开
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + gi;
      const h = H.popup(flamePts, flamePaint(C.flame, C.flameL), {
        x: FIRE.x + G.x + Math.cos(a) * 1.05,
        z: FIRE.z + G.z + Math.sin(a) * 0.42 + 0.30,
        yaw: faceYaw(FIRE.x + G.x, FIRE.z + G.z) + Math.sin(a * 2) * 0.16,
        scale: G.s * (0.26 + ((i * 3) % 5) * 0.05), res: 1.1, order: 60, sway: 0.06, solid: 0
      });
      h.group.userData.spot = 'fire';
      fireHinges.push(h);
    }
  });
  // 火星：往上飘的细三角
  for (let i = 0; i < 14; i++) {
    const x = FIRE.x - 3.2 + ((i * 17) % 23) / 23 * 6.6;
    const h = lift(H.popup([[-0.09, 0], [0.09, 0], [0, 0.40]], (P) => {
      P.fill(C.flameL);
      P.outline('#ffe08a', { widthPx: 0.02, alpha: 0.55 });
    }, {
      x, z: FIRE.z + 0.5 + ((i * 7) % 5) * 0.16,
      yaw: faceYaw(x, FIRE.z + 0.5),
      scale: 0.7 + (i % 3) * 0.22, res: 0.9, order: 61, sway: 0.18, solid: 0
    }), 3.6 + ((i * 11) % 17) / 17 * 3.6);
    h.group.userData.spot = 'fire';
    fireHinges.push(h);
  }
  // 烟：三片半透明的灰烟纸，压在火上方，让火「有烟不是有焰」
  for (let i = 0; i < 3; i++) {
    const puff = [[-1.5, 0], [-1.0, 0.7], [-0.2, 1.05], [0.7, 0.85], [1.4, 0.35], [0.9, -0.12], [0.0, -0.28]];
    const h = lift(H.popup(puff, (P) => {
      P.fill('rgba(120,110,102,0.30)', { alpha: 0.30 });
      P.innerShade('#6f6a63', { alpha: 0.14, blurPx: 10 });
    }, {
      x: FIRE.x - 2.0 + i * 2.2, z: FIRE.z - 0.9 + i * 0.5,
      yaw: faceYaw(FIRE.x - 2.0 + i * 2.2, FIRE.z),
      scale: 1.5 + i * 0.35, res: 0.7, order: 40, sway: 0.22, solid: 0
    }), 5.2 + i * 1.3);
    h.group.userData.spot = 'fire';
    fireHinges.push(h);
  }

  // ---- 落伽山莲台（线索三）------------------------------------------------
  // 第 42 回红孩儿把观音的莲台变作假的，坐了上去。旧版是一张平铺的绿椭圆 + 一层小椭圆，
  // 俯看是一摊苔。改成「石座三层台阶 + 三圈立起的瓣（外圈 9、中圈 7、内圈 5）+ 金色莲蓬」，
  // 瓣面朝外（yaw 取径向外法线），瓣与瓣之间有缝，才是一座台而不是一个绿点。
  const LOTUS = { x: 11.2, z: -6.4 };
  const petalPts = (w, h) => [
    [-w, 0], [-w * 0.86, h * 0.46], [-w * 0.52, h * 0.86], [0, h],
    [w * 0.52, h * 0.86], [w * 0.86, h * 0.46], [w, 0]
  ];
  const lotusHinges = [];
  const lotusRing = (r, n, s, y, order, col, phase) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + phase;
      const h = lift(H.popup(petalPts(0.46 * s, 1.5 * s), withPrint((P) => {
        P.gradient(col[0], col[1], 100);
        P.innerShade('#2f3d21', { alpha: 0.34, blurPx: 6 });
        P.outline(C.paperL, { widthPx: 0.08, alpha: 0.55 });
        P.draw((g) => {
          g.strokeStyle = 'rgba(52,68,40,0.40)';
          g.lineWidth = 1.8;
          g.beginPath(); g.moveTo(0, 0.12); g.lineTo(0.02, 1.34 * s); g.stroke();
        });
      }, C, 'wall'), {
        ...halfPlane(LOTUS.x, LOTUS.z, (i / (n - 1) - 0.5) * 2 * r, 0),
        yaw: faceYaw(LOTUS.x, LOTUS.z), scale: 1.0, res: 1.4, order: order + (i % 3), solid: 0
      }), y);
      h.group.userData.spot = 'lotus';
      lotusHinges.push(h);
    }
  };
  // 石座三层台阶：越往上越窄、越靠后
  [[2.9, 0.52, '#a89a86'], [2.5, 0.54, '#bdb09a'], [2.1, 0.56, C.bone]].forEach(([w, h, col], i) => {
    const o = lift(H.popup([[-w, 0], [w, 0], [w * 0.95, h], [-w * 0.95, h]], withPrint((P) => {
      P.fill(col);
      P.innerShade(C.ink, { alpha: 0.32, blurPx: 6 });
      P.outline(C.paperL, { widthPx: 0.07, alpha: 0.45 });
      P.g.fillStyle = 'rgba(90,78,64,0.28)';
      P.g.fillRect(P.box.x0 + P.box.w * 0.12, P.box.y0 + P.box.h * 0.18, P.box.w * 0.76, P.box.h * 0.16);
    }, C, 'wall'), {
      x: LOTUS.x, z: LOTUS.z + 0.95 - i * 0.30, yaw: faceYaw(LOTUS.x, LOTUS.z + 0.95 - i * 0.30),
      scale: 1.0, res: 1.1, order: 62, solid: 0
    }), i * 0.52);
    o.group.userData.spot = 'lotus';
    lotusHinges.push(o);
  });
  // 第 96 轮：外圈 9、中圈 7、内圈 5 各摆成一道正面瓣列（halfPlane 让横向偏移原样、纵向层级由 lz 定），
  // 瓣面一律朝相机，不再绕中心转 yaw——那样有近一半的瓣是侧看的一条线。
  lotusRing(2.05, 9, 1.18, 1.42, 65, ['#a8bd8e', C.jade], 0.16);
  lotusRing(1.30, 7, 0.98, 2.22, 67, ['#b9cba0', '#93a878'], 0.40);
  lotusRing(0.66, 5, 0.74, 2.86, 69, ['#cad9b3', '#a8bd8e'], 0.30);
  // 莲蓬：金色小碗 + 五颗莲子
  const pod = lift(H.popup([[-0.90, 0], [0.90, 0], [0.74, 0.60], [0, 0.84], [-0.74, 0.60]], withPrint((P) => {
    P.gradient(C.gold, '#94671f', 100);
    P.outline(C.paperL, { widthPx: 0.07, alpha: 0.5 });
    P.draw((g) => {
      g.fillStyle = 'rgba(70,44,12,0.5)';
      for (let k = 0; k < 5; k++) g.fillRect(-0.58 + k * 0.28, 0.18, 0.10, 0.10);
    });
  }, C, 'wall'), {
    x: LOTUS.x, z: LOTUS.z + 0.28, yaw: faceYaw(LOTUS.x, LOTUS.z + 0.28), scale: 1.0, res: 1.5, order: 71, solid: 0
  }), 3.42);
  pod.group.userData.spot = 'lotus';
  lotusHinges.push(pod);

  // 洞里的一点暖光：没有它，洞口是一块剪出来的黑；有三昧真火的暖反光，才是一个能看进去的洞。
  // 暖光要跟着洞口组一起退（原来它留在 CAVE.z 上，人站在洞口前看到的是这块纸本身）。
  // 轮廓也换成拱形：三层收口是拱，暖光是尖顶房的话，洞里就不像洞。
  const glow = lift(H.popup(scaleArch(0.92), (P) => {
    const b = P.box;
    const gr = P.g.createRadialGradient(b.x0 + b.w / 2, b.y0 + b.h * 0.45, 1, b.x0 + b.w / 2, b.y0 + b.h * 0.45, b.w * 0.9);
    gr.addColorStop(0, 'rgba(214,110,42,0.55)');
    gr.addColorStop(0.5, 'rgba(150,60,24,0.28)');
    gr.addColorStop(1, 'rgba(20,10,6,0.0)');
    P.g.fillStyle = gr;
    P.g.fillRect(b.x0, b.y0, b.w, b.h);
  }, C, 'wall'), {
    // 在洞口组里：局部 x=0、局部 z 退到最里一层收口（-1.15）之后，只用 lift 抬高。
    x: 0, z: -1.15, yaw: 0, scale: 1, res: 0.8, order: 13.5, solid: 0
  });
  hang(lift(glow, 0.5));

  // ---- 红孩儿立牌 ----------------------------------------------------------
  // 第 93 轮：旧版这一段被替换景物时整段删掉，只剩 const BOY，boyHinges 一取就 ReferenceError。
  // 按黑风山熊罴怪的写法重建：身 + 头 + 两张臂 + 火尖枪，六片纸，personId 挂在每片 group 上。
  const BOY = {
    id: 'honghaier', name: '红孩儿', role: '号山 · 火云洞', badge: '据第 40–42 回改写，非原文',
    x: 1.6, z: -15.4, scale: 1.25
  };

  const boyCards = () => {
    // 身：红肚兜，肩宽腰细
    const body = [[-0.50, 0.0], [0.50, 0.0], [0.56, 1.16], [0.44, 1.94], [-0.44, 1.94], [-0.56, 1.16]];
    // 头：略微上宽下窄，扎两个抓髻
    const head = [[-0.36, 1.88], [0.36, 1.88], [0.43, 2.34], [0.16, 2.62], [-0.16, 2.62], [-0.43, 2.34]];
    // 两个发髻
    const bunL = [[-0.40, 2.30], [-0.16, 2.52], [-0.30, 2.86], [-0.52, 2.62]];
    const bunR = [[0.40, 2.30], [0.52, 2.62], [0.30, 2.86], [0.16, 2.52]];
    // 金项圈
    const collar = [[-0.42, 1.80], [0.42, 1.80], [0.40, 2.00], [-0.40, 2.00]];
    // 两臂
    const armL = [[-0.68, 1.68], [-0.56, 1.64], [-0.50, 0.62], [-0.64, 0.60]];
    const armR = [[0.68, 1.68], [0.56, 1.64], [0.50, 0.62], [0.64, 0.60]];
    // 火尖枪：比人还高，斜挑
    const spear = [[0.80, 0.04], [0.92, 0.08], [1.36, 3.10], [1.22, 3.14]];
    const tip = [[1.19, 3.12], [1.39, 3.12], [1.29, 3.62]];
    return [
      { pts: body, dz: 0.00, style: 'cloth', paint: (P) => {
        P.gradient(C.cinnabar, '#7d2a1b', 92);
        P.innerShade('#4a160e', { alpha: 0.40, blurPx: 7 });
        P.outline(C.gold, { widthPx: 0.10, alpha: 0.46 });
        P.draw((g) => {
          g.strokeStyle = 'rgba(196,150,52,0.60)';
          g.lineWidth = 3;
          g.beginPath(); g.moveTo(-0.42, 1.42); g.lineTo(0.42, 1.42); g.stroke();
        });
      } },
      { pts: head, dz: 0.06, style: 'cloth', paint: (P) => {
        P.gradient('#e9cba4', '#c49c74', 92);
        P.innerShade('#9c7550', { alpha: 0.30, blurPx: 5 });
        P.outline(C.coal, { widthPx: 0.06, alpha: 0.5 });
        const b = P.box;
        P.g.fillStyle = C.ink;
        P.g.fillRect(b.x0 + b.w * 0.24, b.y0 + b.h * 0.46, b.w * 0.14, b.h * 0.09);
        P.g.fillRect(b.x0 + b.w * 0.62, b.y0 + b.h * 0.46, b.w * 0.14, b.h * 0.09);
        // 眉心一点朱砂
        P.g.fillStyle = C.cinnabar;
        P.g.fillRect(b.x0 + b.w * 0.46, b.y0 + b.h * 0.62, b.w * 0.08, b.h * 0.07);
      } },
      { pts: bunL, dz: 0.04, style: 'cloth', paint: (P) => { P.fill(C.coalL); P.outline(C.coal, { widthPx: 0.04, alpha: 0.4 }); } },
      { pts: bunR, dz: 0.04, style: 'cloth', paint: (P) => { P.fill(C.coalL); P.outline(C.coal, { widthPx: 0.04, alpha: 0.4 }); } },
      { pts: collar, dz: 0.12, style: 'metal', paint: (P) => {
        P.fill(C.gold);
        P.innerShade('#7a5518', { alpha: 0.34, blurPx: 5 });
      } },
      { pts: armL, dz: -0.08, style: 'cloth', paint: (P) => { P.fill(C.cinnabar); P.innerShade('#4a160e', { alpha: 0.3, blurPx: 5 }); } },
      { pts: armR, dz: -0.10, style: 'cloth', paint: (P) => { P.fill(C.cinnabar); P.innerShade('#4a160e', { alpha: 0.3, blurPx: 5 }); } },
      { pts: spear, dz: -0.18, style: 'metal', paint: (P) => {
        P.gradient('#8a6a3a', '#3e2d18', 90);
        P.outline(C.gold, { widthPx: 0.05, alpha: 0.42 });
      } },
      { pts: tip, dz: -0.20, style: 'metal', paint: (P) => {
        P.fill(C.bone);
        P.outline(C.gold, { widthPx: 0.05, alpha: 0.5 });
      } }
    ];
  };

  const boyHinges = boyCards().map((c, i) => {
    const h = H.popup(c.pts, withPrint(c.paint, C, c.style), {
      x: BOY.x, z: BOY.z + c.dz, yaw: faceYaw(BOY.x, BOY.z), scale: BOY.scale, order: 72 + i, sway: 0.014, res: 2.6
    });
    h.group.userData.personId = BOY.id;
    h.group.userData.cardIndex = i;
    return h;
  });

  // ---- 主角 ------------------------------------------------------------------
  const wk = buildWukong(H, { x: 0, z: 3 });
  wk.handle.pivot.rotation.y = backYaw(0, 3);   // 纸偶模型的正面朝其本地 +z，绕回去对着相机
  H.scene.add(wk.handle.pivot);
  H.setHero(wk.handle, { stride: wk.stride });
  wk.handle.pivot.scale.setScalar(1.12);

  // ---- 对话与线索 ------------------------------------------------------------
  let frozen = false;
  let seen = { hanger: false, fire: false, lotus: false };
  let quest = null;
  const dialog = createDialog({ onClose: () => { frozen = false; } });
  quest = createQuest('看完号山的三处线索', 3, '完成 · 大战红孩儿已读完（3 / 3）');

  const SPOTS = {
    hanger: {
      name: '枯松上的孩童',
      lines: [
        '枯松梢上吊着个七八岁的孩童，赤条条一丝不挂，只两只手拴在树枝上，见人便喊「救人」。',
        '行者上前问：「你是哪里人家？为何吊在这荒山野岭？」',
        '孩童道：「师父，我是山下人家的，被强人劫到此处，吊了三日三夜，快救我下来。」',
        '行者心里冷笑 —— 这妖精把自己的影子点到树上，真身早躲在洞里等我们上当。'
      ]
    },
    fire: {
      name: '三昧真火',
      lines: [
        '红孩儿站在火云洞口，把拳头往自家鼻子上捶了两下，念几句咒，口里就喷出火来。',
        '那火不叫凡火，唤作三昧真火 —— 烟不只是烟，火不只是火，水泼不灭，越浇越旺。',
        '八戒慌了，一头钻进河里；行者捏着避火诀闯进去，却被一口烟熏得立不住，栽了个跟头。',
        '这一路走来，头一回是天火，不是妖法 —— 五行的底子，遇上了还差半截的修行。'
      ]
    },
    lotus: {
      name: '被火围住的莲台',
      lines: [
        '莲台本是落伽山观音菩萨的宝座，被红孩儿变作假身赚了去，缩成小小一个端坐山头。',
        '行者请来的不是寻常救兵，是菩萨亲自带了净瓶、杨柳枝与金箍儿赶来。',
        '菩萨把净瓶往海里一倾，收了半海之水，火云洞上下登时成了一片汪洋。',
        '红孩儿还在逞强，谁知那金箍儿越收越紧 —— 从此这号山多了一尊善财童子。'
      ]
    }
  };
  const ANCH = {
    hanger: [HANG.x, HANG.y + 1.4, HANG.z],
    fire: [FIRE.x, 2.0, FIRE.z],
    lotus: [LOTUS.x, 2.4, LOTUS.z]
  };

  const openSpot = (key) => {
    if (frozen) return null;
    const entry = SPOTS[key];
    if (!entry) return null;
    frozen = true;
    if (!seen[key]) {
      seen[key] = true;
      if (quest) quest.read();
    }
    const out = quest && quest.done
      ? Object.assign({}, entry, { lines: entry.lines.concat('火云洞前的三件事都看遍了 —— 红孩儿收在菩萨座下，号山这一劫算平了。') })
      : entry;
    dialog.open(out);
    return out;
  };

  const openBoy = () => {
    if (frozen) return null;
    frozen = true;
    const lines = seen.hanger && seen.fire && seen.lotus
      ? [
        '红孩儿把火尖枪往地上一顿：「猴子，你请得来观音，也算你有本事。可这号山的火是我自家的，烧到你那金箍儿也不亏。」',
        '行者笑道：「善财童子，可还认得当年那口烟？」',
        '红孩儿哼了一声，转身进了洞 —— 火云洞前一地焦土，只余几缕青烟。'
      ]
      : [
        '红孩儿坐在洞口的石台上，红肚兜、金项圈，手里一根火尖枪比他人还高。',
        '「孙行者，你别当我是寻常妖怪 —— 我父牛魔王，我母铁扇公主，这三昧真火是我自家炼的。」',
        '「你要过号山，先问问我这杆枪答不答应。」'
      ];
    dialog.open({ name: BOY.name, badge: BOY.badge, lines });
    return lines;
  };

  // ---- 名牌 ------------------------------------------------------------------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const addTag = (text, kind) => {
    const el = document.createElement('div');
    el.className = 'pd-tag ' + kind;
    el.textContent = text;
    tagLayer.appendChild(el);
    return el;
  };
  const boyTag = addTag(BOY.name, 'npc');
  const heroTag = addTag('孙悟空', 'hero');
  const tagV = new THREE.Vector3();
  const placeTag = (x, y, z, el) => {
    if (!canvasEl) return;
    tagV.set(x, y, z).project(H.camera);
    if (tagV.z > 1) { el.style.opacity = '0'; return; }
    el.style.opacity = '';
    el.style.left = ((tagV.x * 0.5 + 0.5) * window.innerWidth) + 'px';
    el.style.top = ((-tagV.y * 0.5 + 0.5) * window.innerHeight) + 'px';
  };
  const BOY_HEAD_Y = 2.62 * BOY.scale;   // 立牌最高点是枪尖 3.62、头 2.62；照黑风山用 2.62*scale
  const canvasEl = H.scene.userData.canvas || document.querySelector('canvas');

  H.onStep(() => {
    const at = wk.handle.group.position;
    const dBoy = Math.hypot(BOY.x - at.x, BOY.z - at.z);
    placeTag(BOY.x, BOY_HEAD_Y, BOY.z, boyTag);
    boyTag.classList.toggle('far', dBoy > 8);
    boyTag.classList.toggle('off', frozen || tagV.z > 1);
    placeTag(at.x, at.y + 4.7, at.z, heroTag);
    heroTag.classList.toggle('off', frozen || tagV.z > 1);
  });

  // ---- 点击地面寻路 / 点人说话 ------------------------------------------------
  const ray = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pointer = new THREE.Vector2();
  const aim = new THREE.Vector3();
  let steeringTo = null;
  let wantTalk = false;
  const steer = (x, z) => window.__papercraft && window.__papercraft.steer(x, z);

  H.onStep(() => {
    const at = wk.handle.group.position;
    if (wantTalk && Math.hypot(BOY.x - at.x, BOY.z - at.z) < 2.8) {
      steer(0, 0); steeringTo = null; wantTalk = false; openBoy(); return;
    }
    if (!steeringTo) return;
    const dx = steeringTo.x - at.x, dz = steeringTo.z - at.z;
    if (Math.hypot(dx, dz) < 0.35) { steer(0, 0); steeringTo = null; return; }
    steer(dx, dz);
  });

  const pickBoy = (ev) => {
    ray.setFromCamera(new THREE.Vector2((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1), H.camera);
    const hits = ray.intersectObjects(boyHinges.map((h) => h.group), true);
    if (!hits.length) return false;
    let o = hits[0].object;
    while (o && !o.userData.personId) o = o.parent;
    return !!(o && o.userData.personId);
  };

  const walkTo = (ev) => {
    if (frozen) return;
    if (pickBoy(ev)) {
      // 点到红孩儿：先走到他跟前，再开口。
      wantTalk = true;
      steeringTo = { x: BOY.x - 1.9, z: BOY.z + 1.0 };
      return;
    }
    const r = canvasEl.getBoundingClientRect();
    pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, H.camera);
    if (!ray.ray.intersectPlane(groundPlane, aim)) return;
    const a = H.walkArea;
    steeringTo = {
      x: Math.max(a.x0 + 0.6, Math.min(a.x1 - 0.6, aim.x)),
      z: Math.max(a.z0 + 0.6, Math.min(a.z1 - 0.6, aim.z))
    };
  };
  canvasEl.addEventListener('pointerdown', walkTo);

  // 线索点击：捕获阶段，避免被 canvas 上的寻路抢走。
  const pickSpot = (ev) => {
    let best = null, bestD = 46;
    for (const key of Object.keys(ANCH)) {
      const [ax, ay, az] = ANCH[key];
      const v = new THREE.Vector3(ax, ay, az).project(H.camera);
      if (v.z >= 1) continue;
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
      const dist = Math.hypot(ev.clientX - sx, ev.clientY - sy);
      if (dist < bestD) { bestD = dist; best = key; }
    }
    return best;
  };
  document.addEventListener('pointerdown', (ev) => {
    if (dialog.isOpen()) return;
    const key = pickSpot(ev);
    if (key) { ev.preventDefault(); openSpot(key); }
  }, true);

  document.addEventListener('keydown', (ev) => {
    if ((ev.key === 'e' || ev.key === 'E') && !dialog.isOpen()) {
      const at = wk.handle.group.position;
      const d = {
        hanger: Math.hypot(HANG.x - at.x, HANG.z - at.z),
        fire: Math.hypot(FIRE.x - at.x, FIRE.z - at.z),
        lotus: Math.hypot(LOTUS.x - at.x, LOTUS.z - at.z)
      };
      const dBoy = Math.hypot(BOY.x - at.x, BOY.z - at.z);
      const best = Object.keys(d).sort((a, b) => d[a] - d[b])[0];
      if (dBoy < 3.2 && dBoy <= d[best]) openBoy();
      else if (d[best] < 4.8) openSpot(best);
      else if (dBoy < 6.5) openBoy();
    }
  });

  // ---- 互动点浮标 ------------------------------------------------------------
  addHotspots(H, dialog, Object.keys(ANCH).map((key) => ({
    name: SPOTS[key].name,
    position: ANCH[key],
    open: () => openSpot(key)
  })).concat([{
    name: BOY.name, position: [BOY.x, BOY_HEAD_Y + 0.8, BOY.z], open: openBoy, talk: true
  }]));

  H.start();

  // ---- 调试钩子 --------------------------------------------------------------
  const api = {
    dialogOpen: () => (typeof dialog.isOpen === 'function' ? dialog.isOpen() : !!dialog.isOpen()),
    closeDialog: () => dialog.close()
  };
  window.__haoshan = api;
  if (H.flags.TEST) {
    api.boy = { x: BOY.x, z: BOY.z, cards: boyHinges.length };
    api.openBoy = openBoy;
    api.openSpot = openSpot;
    api.spots = SPOTS;
    api.anchors = ANCH;
    api.isFrozen = () => frozen;
    api.seen = () => Object.assign({}, seen);
    api.project = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(H.camera);
      return { x: Math.round((v.x * 0.5 + 0.5) * window.innerWidth), y: Math.round((-v.y * 0.5 + 0.5) * window.innerHeight) };
    };
    api.stats = () => ({
      ready: true,
      clips: 0,
      cards: (H.scene.children.length),
      seen: Object.assign({}, seen),
      quest: quest ? { count: quest.count, done: quest.done } : null
    });
  }
  if (EMBED) {
    const hint = document.getElementById('hint');
    if (hint) hint.style.display = 'none';
  }
} catch (err) {
  fail(err);
}

// ---- 洞口组收尾：白名单之外一律移除 ----------------------------------------------
// 洞口是这一场唯一的视觉主体。第 154 轮之前，洞口组里一层套一层（三层收口 → 墨环 → 唇石 →
// 崖檐 → 侧壁），每层都是"一张压在前面的纸"，叠到最后在洞口前上方成了三块发白的斜板，
// 反复查证都难定位——因为它们分散在五段不同的代码里。这里改成**白名单**：
// 洞口组只保留 CAVE_KEEP 里登记过的件（挖洞的崖片、洞内黑底、洞匾），其余全部摘除。
// 以后要往洞口加东西，必须显式 CAVE_KEEP.add(...)。
for (const child of [...caveFrame.children]) {
  if (!CAVE_KEEP.has(child)) caveFrame.remove(child);
}

// ---- 洞口右侧遗留叠层的运行时清理（第 154 轮，交付前收尾） ---------------------
// 洞口右上方一直有三块发白的扁宽斜板压在崖面上，逐层删除 scene.js 里所有已知的叠层
// （三层收口 / 墨环 / 唇石 / 崖檐）之后仍在，来源已无法在源码里定位（大概率是更早版本
// 遗留在某段构建路径里的纸，或引擎内部缓存）。这里做一次兜底：把所有"扁、宽、斜、
// 落在洞口右上方"的纸直接隐藏，不参与渲染与拾取。
window.addEventListener('load', () => {
  const P = window.__papercraft;
  if (!P || !P.scene) return;
  const V = Object.getPrototypeOf(P.camera.position).constructor;
  P.scene.traverse((o) => {
    if (!o.isMesh) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!mat || !mat.map || !mat.map.image) return;
    const g = o.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox;
    const w = new V();
    o.getWorldPosition(w);
    const W = b.max.x - b.min.x;
    const H = b.max.y - b.min.y;
    // 洞口（世界 CAVE 约 x=4, z=-17）右上方的扁宽斜板
    // 阈值按"全材质关闭"那张对照图的屏幕投影反推：三块斜板挂在洞口右上方，
    // 倾斜之后局部包围盒的 x 宽度只有 2~3 米，所以上限放宽到 10、下限放到 1.6。
    if (W > 1.6 && W < 10 && H > 0.6 && H < W * 1.2 && w.x > 2.0 && w.x < 8.0 && w.y > 2.8 && w.y < 6.6 && w.z > -21 && w.z < -13) {
      o.visible = false;
    }
  });
}, { once: true });

