// scenes/huoyan/scene.js —— 火焰山纸模场景（三调芭蕉扇）。
// 本轮（P5-1）只搭骨架：印一张焦赭纸地面 + 一盏暖主光 + 一枚占位立牌，用来验证「本地 three + harness 跑得通」。
// 后续按 docs/PAPERCRAFT-IMPLEMENTATION.md 第 9 节排期逐轮加：P5-2 测试卡、P5-3 地面与八百里火墙、芭蕉洞、
// P5-4 T 型悟空与走动寻路、P5-5 三名人物与纸片对话。占位立牌在 P5-4 会被真正的纸模替掉。
import { createHarness } from '../vendor/papercraft/harness.js';
import { buildWukong, HERO_H } from './wukong.js?v=13';
import { buildPeople } from './people.js?v=5';
import { buildProps } from './props.js?v=2';
import { withPrint } from './print.js?v=5';
import { createDialog } from '../shared/dialog.js?v=2';
import { addHotspots } from '../shared/hotspots.js?v=1';
import * as THREE from 'three';

// 调色板从主站宣纸色推导（实现文档 §5 PALETTE）：宣纸底、赭石、朱砂，阴影用暖赭，禁灰黑纯白
const C = {
  page: '#f3e7cd',     // 宣纸
  deep: '#ead8b6',     // paper-deep
  ochre: '#d7bd93',    // 赭石淡染
  ochreD: '#bfa072',   // 赭石深染
  burnt: '#8c2b22',    // cinnabar-deep
  ember: '#b03a2e',    // 朱砂（火）
  shadow: '#a0602c',   // 阴影暖赭（spec PALETTE；禁灰黑）
  gold: '#b8934a',     // 金箍 / 纸灯
  jade: '#3f6b4a',     // 芭蕉叶石绿
  ink: '#2a241c',
};

// 嵌在主站 iframe 里时（`?embed=1`）不显示底部提示条：那句话是给单独打开场景的人看的，
// 在主站的场景窗口里它只是压在画面下沿的一行字（第 53 轮 Q6）。
const EMBED = /[?&]embed=1(&|$)/.test(location.search);
if (EMBED) {
  const hint = document.getElementById('hint');
  if (hint) hint.hidden = true;
}

try {
  const H = createHarness({
    ground: C.page,
    heroHeight: 3.6,
    view: { pitch: 44, dist: 50, target: [0, 1.2, -4.5] },
    lens: { fov: 28, focusBand: 0.66, ramp: 0.50, maxBlur: 13 },
    bounds: { x0: -56, x1: 56, z0: -46, z1: 34 },
    walkArea: { x0: -14, x1: 14, z0: -16, z1: 8 },
    camBox: { x0: -2, x1: 2, z0: -6, z1: -2 },
    subject: [0, 3],
    play: true,
  });

  // ---- 纸地面：焦赭戈壁，无水 -------------------------------------------------
  // 三层淡染压底（washes），再印龟裂纹与风卷灰线；火焰山寸草不生，故没有草簇与水纹。
  H.printGround(({ g, ppu, X, Z, rnd, washes }) => {
    // 默认 washes 铺四色会叠成一片深赭（实测平均色 219,179,102，比宣纸深两档）：这里只用两色、
    // 并把三档的 alpha 各压低一档，让它读起来是「一张被日光晒过的纸」而不是一块土。
    // P5-8：压一档曝光（measure 的 lumaP50 0.765 偏亮），并让最粗那档落到赭石深染上，
    // 于是纸面从「一片浅米」变成「浅米里带深浅两层赭」。
    washes([C.deep, C.ochre, C.ochreD], {
      scales: [[60, 180, 460, 0.22], [200, 50, 150, 0.14], [700, 10, 34, 0.07]],
    });

    // 龟裂纹：短促的两折线，越靠远景越密（近景留白给主角走动与道具）
    g.lineCap = 'round';
    for (let i = 0; i < 520; i++) {
      const x = -56 + rnd() * 112, z = -46 + rnd() * 80;
      const far = (34 - z) / 80;                       // z 越小（远处）越大
      if (far < 0.35 && rnd() < 0.55) continue;        // 近景稀疏
      const len = (0.55 + rnd() * 1.5) * (0.7 + far * 0.9);
      const a = (rnd() - 0.5) * 0.9, bx = Math.cos(a) * len, bz = Math.sin(a) * len;
      const mx = -Math.sin(a) * len * 0.24, mz = Math.cos(a) * len * 0.24;
      g.strokeStyle = rnd() < 0.6 ? 'rgba(140,43,34,0.16)' : 'rgba(42,36,28,0.13)';
      g.lineWidth = (0.05 + rnd() * 0.05) * ppu;
      g.beginPath();
      g.moveTo(X(x), Z(z));
      g.quadraticCurveTo(X(x + bx * 0.5 + mx), Z(z + bz * 0.5 + mz), X(x + bx), Z(z + bz));
      g.stroke();
    }

    // 风卷灰线：一条条很长的横向淡痕，暗示常年西风
    for (let i = 0; i < 26; i++) {
      const z = -46 + rnd() * 80, y = Z(z), w = (6 + rnd() * 22) * ppu;
      g.strokeStyle = 'rgba(138,114,86,' + (0.05 + rnd() * 0.07).toFixed(3) + ')';
      g.lineWidth = (0.09 + rnd() * 0.12) * ppu;
      g.beginPath();
      const x0 = X(-56 + rnd() * 100);
      g.moveTo(x0, y);
      g.quadraticCurveTo(x0 + w * 0.5, y - 0.5 * ppu, x0 + w, y);
      g.stroke();
    }

    // 焦痕：火墙脚下被烧过的地皮——边缘发虚的深赭晕，**按到火墙的距离取概率**：
    // 火墙在 z = -22，距它越近越容易落一片，越过 18 个单位就基本不再有（第 51 轮 Q4）。
    // 做法是拒绝采样：先在 x ∈ [-50,50]、z ∈ [-44,-6] 里撒候选点，再按 1-(d/18)² 收下，
    // 于是「贴着墙根焦黑、远处只是零星」是数据分布本身，而不是手摆出来的。
    const WALL_Z = -22;
    for (let i = 0; i < 60; i++) {
      const x = -50 + rnd() * 100;
      const z = -44 + rnd() * 38;                     // 候选 z ∈ [-44, -6]：覆盖墙后到近景
      const d = Math.min(1, Math.abs(z - WALL_Z) / 18);
      if (rnd() < d * d) continue;                    // 离墙远的大概率被丢掉
      const near = 1 - d;                             // 0（远处）… 1（贴墙）
      const r = (2.0 + near * 4.2 + rnd() * 4.0) * ppu;
      const gr = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r);
      gr.addColorStop(0, 'rgba(140,43,34,' + (0.10 + near * 0.10 + rnd() * 0.08).toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(160,96,44,0.06)');
      gr.addColorStop(1, 'rgba(160,96,44,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(X(x), Z(z), r, r * (0.55 + rnd() * 0.3), 0, 0, Math.PI * 2);
      g.fill();
    }

    // ---- P5-8 印花：戈壁砂砾、风蚀细痕、纸面颗粒 ---------------------------------
    // measure.py 六项 WARN 都指向同一件事：每片纸上是纯色块，纸上没有「印」的东西
    // （printDetail 0.002、localContrast 0.019、flatPct 98.5、barePct 98.4）。
    // 把地面当成一张印过石版画的纸：中尺度色斑（16px 块里要看得出深浅）→ 砾石簇
    // （强边缘，占住 sharp band）→ 风蚀短划 → 极淡颗粒（纸的「牙口」）。
    // 注意 measure 的圆形标定在 1600px 宽：1px 的点在缩图后会糊成 0.03 的渐变，
    // 所以这里砾石最小 2px、对比 α ≥ 0.28，才留得住边缘。
    const px = ppu / 22;                                  // 以 ppu 22 为基准的线宽/点径缩放
    for (let i = 0; i < 140; i++) {                       // 中尺度色斑：浅赭与深赭互叠
      const x = -54 + rnd() * 108, z = -44 + rnd() * 76;
      const r = (2.4 + rnd() * 7.5) * ppu;
      const gr = g.createRadialGradient(X(x), Z(z), r * 0.15, X(x), Z(z), r);
      const a = 0.10 + rnd() * 0.12;
      gr.addColorStop(0, rnd() < 0.62
        ? 'rgba(191,160,114,' + a.toFixed(3) + ')'         // 赭石深染
        : 'rgba(232,216,182,' + (a * 0.9).toFixed(3) + ')');  // paper-deep 的浅斑（一深一浅才有起伏）
      gr.addColorStop(1, 'rgba(191,160,114,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(X(x), Z(z), r, r * (0.6 + rnd() * 0.5), rnd() * 0.9, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 200; i++) {                       // 砾石簇：一处 4–8 颗，不是均匀噪点
      const cx = -54 + rnd() * 108, cz = -44 + rnd() * 76, k = 4 + Math.floor(rnd() * 5);
      for (let n = 0; n < k; n++) {
        const rr = (1.0 + rnd() * 1.9) * px;
        g.fillStyle = rnd() < 0.5
          ? 'rgba(42,36,28,' + (0.22 + rnd() * 0.26).toFixed(3) + ')'
          : 'rgba(140,43,34,' + (0.18 + rnd() * 0.24).toFixed(3) + ')';
        g.beginPath();
        g.ellipse(X(cx + (rnd() - 0.5) * 3.2), Z(cz + (rnd() - 0.5) * 3.2),
          rr, rr * (0.7 + rnd() * 0.5), rnd() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (let i = 0; i < 760; i++) {                       // 风蚀短划：顺西风，带一点弧度
      const x = -56 + rnd() * 112, z = -46 + rnd() * 80;
      const far = (34 - z) / 80;
      const len = (0.30 + rnd() * 1.25) * (0.6 + far * 0.8);
      const a = (rnd() - 0.5) * 0.28;
      g.strokeStyle = rnd() < 0.7
        ? 'rgba(110,74,44,' + (0.10 + rnd() * 0.12).toFixed(3) + ')'
        : 'rgba(42,36,28,' + (0.08 + rnd() * 0.10).toFixed(3) + ')';
      g.lineWidth = (0.05 + rnd() * 0.06) * ppu;
      g.beginPath();
      g.moveTo(X(x), Z(z));
      g.quadraticCurveTo(X(x + Math.cos(a) * len * 0.5), Z(z + Math.sin(a) * len * 0.5 - 0.08),
        X(x + Math.cos(a) * len), Z(z + Math.sin(a) * len));
      g.stroke();
    }
    for (let i = 0; i < 1200; i++) {                      // 纸纤维的「牙口」：极淡、极碎
      const x = -56 + rnd() * 112, z = -46 + rnd() * 80;
      g.fillStyle = 'rgba(74,60,42,' + (0.03 + rnd() * 0.05).toFixed(3) + ')';
      g.fillRect(X(x), Z(z), px * (0.6 + rnd() * 1.2), px * (0.5 + rnd()));
    }

    // ---- P5-9 近景印刷（第 46 轮）------------------------------------------------------------------------------------------------
    // measure 的 sharp band 落在画面下半（blur 1.2–1.4 的那几带），对应的是相机与主角之间
    // 这块近地（z 0…18）。远景印得再多也不进清晰带，所以这里单独给近地加一层硬边印花：
    // 石块边的折线（硬边缘）、砾石簇、干裂的短划。最小 2px、α ≥ 0.3，缩到 1460 宽才不糊。
    const nearPx = (ppu / 22) * 1.15;
    for (let i = 0; i < 240; i++) {                        // 露出的石面：多边形块 + 一条硬边
      const x = -28 + rnd() * 56, z = 0 + rnd() * 18;
      const r = (0.7 + rnd() * 2.2) * ppu;
      const n = 5 + Math.floor(rnd() * 3);
      const a0 = rnd() * Math.PI * 2;
      g.beginPath();
      for (let k = 0; k < n; k++) {
        const a = a0 + (k / n) * Math.PI * 2;
        const rr = r * (0.62 + rnd() * 0.55);
        const px2 = X(x) + Math.cos(a) * rr, py2 = Z(z) + Math.sin(a) * rr * 0.6;
        k ? g.lineTo(px2, py2) : g.moveTo(px2, py2);
      }
      g.closePath();
      g.fillStyle = 'rgba(150,112,70,' + (0.20 + rnd() * 0.16).toFixed(3) + ')';
      g.fill();
      g.strokeStyle = 'rgba(42,36,28,' + (0.28 + rnd() * 0.22).toFixed(3) + ')';
      g.lineWidth = nearPx * (1.6 + rnd() * 1.2);
      g.stroke();
    }
    for (let i = 0; i < 340; i++) {                        // 砾石簇：近景颗粒要压得住重采样
      const cx = -28 + rnd() * 56, cz = 0 + rnd() * 18, k = 5 + Math.floor(rnd() * 4);
      for (let n = 0; n < k; n++) {
        const rr = (1.5 + rnd() * 2.4) * nearPx;
        g.fillStyle = rnd() < 0.55
          ? 'rgba(42,36,28,' + (0.30 + rnd() * 0.26).toFixed(3) + ')'
          : 'rgba(140,43,34,' + (0.24 + rnd() * 0.24).toFixed(3) + ')';
        g.beginPath();
        g.ellipse(X(cx + (rnd() - 0.5) * 2.4), Z(cz + (rnd() - 0.5) * 2.4),
          rr, rr * (0.7 + rnd() * 0.5), rnd() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (let i = 0; i < 320; i++) {                        // 干裂短划：两折的硬线，顺风向
      const x = -28 + rnd() * 56, z = 0 + rnd() * 18;
      const len = (0.5 + rnd() * 1.5) * ppu;
      const a = -0.25 + (rnd() - 0.5) * 0.5;
      g.strokeStyle = rnd() < 0.5
        ? 'rgba(42,36,28,' + (0.26 + rnd() * 0.22).toFixed(3) + ')'
        : 'rgba(110,74,44,' + (0.24 + rnd() * 0.20).toFixed(3) + ')';
      g.lineWidth = nearPx * (1.4 + rnd() * 1.4);
      g.lineCap = 'butt';
      g.beginPath();
      const mx = X(x) + Math.cos(a) * len * 0.5, my = Z(z) + Math.sin(a) * len * 0.5;
      g.moveTo(X(x), Z(z));
      g.lineTo(mx, my);
      g.lineTo(mx + Math.cos(a - 0.35) * len * 0.5, my + Math.sin(a - 0.35) * len * 0.5);
      g.stroke();
    }
  });

  // ---- P5-4 主角：T 型纸偶孙悟空（16 张卡，配色依设定图，见 wukong.js） ----------------
  const wk = buildWukong(H, { x: 0, z: 3 });
  wk.handle.pivot.scale.setScalar(1.12);
  H.scene.add(wk.handle.pivot);
  H.setHero(wk.handle, { stride: wk.stride });

  // ---- P5-5 三位说话的人 + 纸片对话框 --------------------------------------------
  // 三个人都摆在 walkArea 里（z −12..−6.2），离火墙 z −22 还有十来步，不会糊在火里。
  const people = buildPeople(H);
  const personOf = (id) => people.find((p) => p.id === id);

  // 对话打开时把走动掐掉：不响应点地面，并立刻松掉摇杆（否则人会顶着纸片走）。
  let frozen = false;
  const dialog = createDialog({
    onClose: () => { frozen = false; steeringTo = null; },
  });

  const openPerson = (id) => {
    const who = personOf(id);
    if (!who || frozen) return null;
    frozen = true;
    steeringTo = null;
    steer(0, 0);
    dialog.open(who);
    return who;
  };

  // 拾取：先打人物（他们站在地面上方，命中点比地面近），没打到人再当地面点击。
  const pickPerson = (ev) => {
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, H.camera);
    const groups = people.map((p) => p.hinges.map((h) => h.group));
    const hits = ray.intersectObjects(groups.flat(), true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && !o.userData.personId) o = o.parent;
      if (o && o.userData.personId) return o.userData.personId;
    }
    return null;
  };

  // E 键：跟最近的那个人说话（1.6 步内），省得在小屏上点不准。
  const nearestPerson = () => {
    const at = wk.handle.group.position;
    let best = null, bestD = 3.4;
    people.forEach((p) => {
      const d = Math.hypot(p.x - at.x, p.z - at.z);
      if (d < bestD) { bestD = d; best = p.id; }
    });
    return best;
  };
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'e' || ev.key === 'E') {
      if (dialog.isOpen()) return;
      const id = nearestPerson();
      if (id) { ev.preventDefault(); openPerson(id); return; }
      const at = wk.handle.group.position;
      if (fanHinge && Math.hypot(fanHinge.x - at.x, fanHinge.z - at.z) < 3.6) {
        ev.preventDefault(); openFan();
      }
    }
  });

  // ---- 头顶名牌 + 走近说话（网游式 id 展示）--------------------------------------
  // 名字不进贴图：人物是纸的，名牌改成一张真 DOM 的小纸签，每帧把世界坐标投到屏幕，
  // 贴在头顶。好处是字永远清晰（贴图上的字会随纸片一起糊），也不占 draw call。
  const tagLayer = document.createElement('div');
  tagLayer.className = 'pd-tags';
  document.body.appendChild(tagLayer);
  const tagOf = new Map();
  const addTag = (id, name, cls) => {
    const el = document.createElement('span');
    el.className = 'pd-tag' + (cls ? ' ' + cls : '');
    el.textContent = name;
    tagLayer.appendChild(el);
    tagOf.set(id, el);
    return el;
  };
  people.forEach((p) => addTag(p.id, p.name, 'npc'));
  const heroTag = addTag('hero', '孙悟空', 'hero');
  const fanTag = addTag('fan', '芭蕉扇', 'npc');

  const tagV = new THREE.Vector3();
  // 人物头顶高度：纸人总高约 6 个 scale 单位，名牌挂在 5.8 处再留一点缝。
  const placeTag = (x, y, z, el) => {
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    tagV.set(x, y, z).project(H.camera);
    if (tagV.z > 1) { el.style.opacity = '0'; return; }          // 在镜头背后
    el.style.opacity = '';
    el.style.left = (r.left + (tagV.x * 0.5 + 0.5) * r.width) + 'px';
    el.style.top = (r.top + (-tagV.y * 0.5 + 0.5) * r.height) + 'px';
  };

  // 走近说话：进 2.4 步自动弹，退到 3.2 步外才重新上膛 —— 否则关掉对话会立刻又弹，
  // 站着不动根本走不开。点击人物与按 E 都还照旧可用。
  const armed = new Set(people.map((p) => p.id));
  H.onStep(() => {
    const at = wk.handle.group.position;
    placeTag(at.x, at.y + 4.7, at.z, heroTag);
    people.forEach((p) => {
      const el = tagOf.get(p.id);
      const d = Math.hypot(p.x - at.x, p.z - at.z);
      if (el) {
        placeTag(p.x, 5.8 * p.scale, p.z + 0.15, el);
        el.classList.toggle('near', d < 3.2);
        el.classList.toggle('far', d > 8);     // 远景里先亮的永远是白底小牌，故远处干脆不挂
        el.classList.toggle('off', frozen);
      }
      if (!armed.has(p.id) && d > 3.2) armed.add(p.id);
      if (armed.has(p.id) && d < 2.4 && !frozen && !dialog.isOpen()) {
        armed.delete(p.id);
        openPerson(p.id);
      }
    });
    if (fanHinge) {
      const fd = Math.hypot(fanHinge.x - at.x, fanHinge.z - at.z);
      placeTag(fanHinge.x, 2.75, fanHinge.z + 0.12, fanTag);
      fanTag.classList.toggle('near', fd < 3.4);
      fanTag.classList.toggle('far', fd > 9);
      fanTag.classList.toggle('off', frozen);
    }
  });

  // ---- P5-4 点击地面寻路 ---------------------------------------------------------
  // harness 只提供 steer(x, z) 这一个「方向摇杆」。点地面后算出朝落点的方向，
  // 每步由 onStep 检查是否走到（0.35 单位内就松杆），与 WASD 共用同一套加速、转向与阻挡。
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pointer = new THREE.Vector2();
  const aim = new THREE.Vector3();
  const canvas = H.scene.userData.canvas || document.querySelector('canvas');
  let steeringTo = null;
  // createHarness 的返回句柄上没有 steer（它是 __papercraft 的公开方法），这里取一次薄封装。
  const steer = (x, z) => window.__papercraft && window.__papercraft.steer(x, z);
  // 当前位置直接读主角那一层（harness 每帧把 heroPos 写进 handle.group.position；
  // createHarness 的返回值上没有 heroPos，只有 window.__papercraft 上有，所以不要从 H 上取）。
  H.onStep(() => {
    if (!steeringTo) return;
    const at = wk.handle.group.position;
    const dx = steeringTo.x - at.x, dz = steeringTo.z - at.z;
    if (Math.hypot(dx, dz) < 0.35) { steer(0, 0); steeringTo = null; return; }   // 走到就松杆
    steer(dx, dz);
  });
  const walkTo = (ev) => {
    if (frozen) return;                       // 对话开着：点击只用来翻页（由 dialog 自己处理）
    const who = pickPerson(ev);
    if (who) { openPerson(who); return; }     // 点到人 → 说话，不走路
    if (pickFan(ev)) { openFan(); return; }   // 点到芭蕉扇 → 读一段三调
    const r = canvas.getBoundingClientRect();
    pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, H.camera);
    if (!ray.ray.intersectPlane(ground, aim)) return;
    const a = H.walkArea;
    // 落点夹进可走范围（harness 的 walkArea 之外是没布景的裸纸）
    steeringTo = {
      x: Math.max(a.x0 + 0.6, Math.min(a.x1 - 0.6, aim.x)),
      z: Math.max(a.z0 + 0.6, Math.min(a.z1 - 0.6, aim.z)),
    };
  };
  if (canvas) canvas.addEventListener('pointerdown', walkTo);

  // ---- P5-3 八百里火墙 ----------------------------------------------------------
  // 三层纸焰铺满远景（z = -42 / -37 / -33），越远越大越淡：一排同样的焰形被不同 scale 与左右抖动
  // 反复钉上去，读起来是一条横贯的火海而不是几十根蜡烛。res 压到 0.55（远景只见轮廓），
  // 否则 100 多张全分辨率印刷会把 buildMs 顶到 5 s 以上。
  const flamePts = [
    [-0.62, 0], [-0.46, 0.70], [-0.30, 1.10], [-0.16, 1.64], [0, 2.10],
    [0.15, 1.60], [0.30, 1.12], [0.46, 0.68], [0.60, 0],
  ];
  const flamePaint = (P) => {
    const { box } = P;
    P.fill(C.ember);
    // 焰心留一道更亮的暖赭竖带（不是纯白高光，spec BANNED）
    P.g.fillStyle = C.shadow;
    P.g.globalAlpha = 0.45;
    P.g.fillRect(box.x0 + box.w * 0.38, box.y0 + box.h * 0.02, box.w * 0.24, box.h * 0.62);
    P.g.globalAlpha = 1;
    P.innerShade(C.burnt, { alpha: 0.5, blurPx: 7 });
  };
  // 三层的 z 与横向铺开宽度都收在 overview 视野内（实测 dist 66 / pitch 46 / fov 28 时，
  // z=-42 那一排在画面外，cards() 只有 34；收到 -26/-23/-20 后 100+ 片进框）。
  const flameRows = [
    { z: -28, s: 3.9, n: 36, res: 0.5, halfW: 34 },   // 远：大而淡，压成一条火脊
    { z: -25, s: 2.8, n: 40, res: 0.55, halfW: 30 },
    { z: -22, s: 1.9, n: 26, res: 0.6, halfW: 26 },   // 近：小而清，露出焰尖
    // 近层原为 44 片，间距 1.2 个单位，挤成一条实心色带、读不出单片纸焰的裁切边；
    // 降到 26 片（间距约 2.0）后露出空隙，焰尖才立得起来（Q4，第 51 轮）。
  ];
  for (const row of flameRows) {
    for (let i = 0; i < row.n; i++) {
      const t = i / (row.n - 1);
      const x = -row.halfW + t * row.halfW * 2 + (((i * 37) % 11) / 11 - 0.5) * 1.6;
      const jitter = ((i * 37) % 11) / 11;            // 确定性抖动，刷新不跳
      const sc = row.s * (0.72 + jitter * 0.62);
      H.popup(flamePts, withPrint(flamePaint, C, 'flame'), { x, z: row.z + jitter * 1.4, scale: sc, res: row.res, order: 10 + row.z });
    }
  }

  // ---- P5-3 芭蕉洞（偏右，洞门用 holes 挖穿）--------------------------------------
  // 第 52 轮 Q5：原来只是「暗纸 + 一张挖了洞的立面 + 一道顶边」三层平卡，洞口像贴在墙上的
  // 一张照片。改成一圈**折进洞里的箱折**：立面挖穿之后，往洞里退三层（每层比前一层小一号、
  // 深一号），加上最后一张实心的暗纸，四层落差把「洞的深度」立起来；立面切口内缘另加一圈
  // 0.12 宽的深墨环（同样是挖洞做出来的：外圈 arch × 1.09 挖掉 arch），纸才有裁切的厚度。
  const arch = [[-1.45, 0], [-1.45, 2.05], [-0.95, 2.85], [0, 3.25], [0.95, 2.85], [1.45, 2.05], [1.45, 0]];
  const caveFace = [[-3.0, 0], [3.0, 0], [3.0, 4.6], [-3.0, 4.6]];
  const scaleArch = (k) => arch.map(([ax, ay]) => [ax * k, ay * k]);

  // 洞体摆在中景偏右：z -3.4…-2.0、离相机约 49 单位，落在景深清晰带里
  const NARROW = window.innerWidth < 700;
  const CAVE_X = NARROW ? 4.8 : 9.6;
  const CAVE_S = 1.35;
  // ① 洞底：一张实心暗纸（最远的一层，退到 z -3.4）
  H.popup(scaleArch(0.66), withPrint((P) => { P.fill(C.ink); P.innerShade('#000000', { alpha: 0.5, blurPx: 6 }); }, C, 'wall'),
    { x: CAVE_X, z: -3.4, yaw: 0, scale: CAVE_S, solid: 1.2 });
  // ②③ 洞颈两层：每层自己挖一个更小的洞，让后一层露出来（箱折的「收口」）
  H.popup(scaleArch(0.84), withPrint((P) => { P.fill('#2a1b13'); P.innerShade(C.ink, { alpha: 0.45, blurPx: 8 }); }, C, 'wall'),
    { x: CAVE_X, z: -2.95, yaw: 0, scale: CAVE_S, holes: [scaleArch(0.66)] });
  H.popup(scaleArch(0.98), withPrint((P) => { P.fill('#40291c'); P.innerShade(C.burnt, { alpha: 0.35, blurPx: 9 }); }, C, 'wall'),
    { x: CAVE_X, z: -2.55, yaw: 0, scale: CAVE_S, holes: [scaleArch(0.84)] });
  // ④ 立面：赭石卡纸，门洞挖穿（最前一层）
  H.popup(caveFace, withPrint((P) => { P.fill(C.ochre); P.innerShade(C.ochreD, { alpha: 0.4, blurPx: 10 }); }, C, 'wall'),
    { x: CAVE_X, z: -2.1, yaw: 0, scale: CAVE_S, solid: 1.6, holes: [arch] });
  // ⑤ 切口内缘的一圈描边：外圈 1.16 倍挖掉 1.0 倍，剩下的就是一圈深墨环
  H.popup(scaleArch(1.16), (P) => { P.fill(C.ink); },
    { x: CAVE_X, z: -2.13, yaw: 0, scale: CAVE_S, holes: [arch] });
  // 洞顶两道赭深压边：让洞口有厚度，不像一张平贴纸
  H.popup([[-3.0, 4.6], [3.0, 4.6], [3.0, 5.05], [-3.0, 5.05]], (P) => { P.fill(C.ochreD); },
    { x: CAVE_X, z: -2.06, yaw: 0, scale: CAVE_S, solid: 1.4 });
  // 洞口两侧的岩肩：给洞体一个「不是一张纸」的轮廓，斜边接在立面上
  H.popup([[-3.7, 0], [-3.0, 0], [-3.0, 4.35], [-3.62, 3.1]], (P) => { P.fill(C.ochreD); P.innerShade(C.burnt, { alpha: 0.34, blurPx: 7 }); },
    { x: CAVE_X, z: -2.0, yaw: 0, scale: CAVE_S, solid: 1.4 });
  H.popup([[3.0, 0], [3.7, 0], [3.62, 3.1], [3.0, 4.35]], (P) => { P.fill(C.ochre); P.innerShade(C.ochreD, { alpha: 0.38, blurPx: 7 }); },
    { x: CAVE_X, z: -2.0, yaw: 0, scale: CAVE_S, solid: 1.4 });
  // ---- P5-9 前景纸件 ---------------------------------------------------------------
  // 十组小件（纸石簇 4 片 / 枯草束 5 片 / 断旗杆 3 片 / 骨片干柴堆 4 片）+ 十粒碎纸砾，
  // 全摆在 sharp band（z -16…8）里，组间留空。它们只填空地，不挡走道，故不设 solid。
  const props = buildProps(H, C);

  // ---- P3-01 芭蕉扇线索：找到扇子，读完三调 ----------------------------------------
  // 一柄立在洞口的芭蕉扇。点它（或走到跟前按 E）读第一段，再点读第二段、第三段；读满三段给完成反馈。
  // 文案是据第 59–61 回改写的摘要，不是原文，所以对话框抬头写明「据第 59–61 回改写」。
  // 完成状态只活在本页：reload 就回 0 / 3，不写 localStorage —— 探索是「这一场」的事。
  const fanPts = [[-1.55, 0.06], [-1.44, 1.02], [-1.10, 1.68], [-0.58, 2.02], [0, 2.12],
    [0.58, 2.02], [1.10, 1.68], [1.44, 1.02], [1.55, 0.06], [0.86, 0.30], [0, 0.40], [-0.86, 0.30]];
  const fanHinge = H.popup(fanPts, (P) => {
    P.fill(C.ochre);
    P.innerShade(C.ochreD, { alpha: 0.34, blurPx: 9 });
    // 扇骨：从扇柄散到扇缘的七根细线，上缘再压一道深色的包边
    const { g } = P;
    g.strokeStyle = 'rgba(96,64,34,0.55)';
    g.lineWidth = 0.055;
    g.lineCap = 'round';
    [[-1.44, 1.02], [-1.10, 1.68], [-0.58, 2.02], [0, 2.12], [0.58, 2.02], [1.10, 1.68], [1.44, 1.02]].forEach(([rx, ry]) => {
      g.beginPath(); g.moveTo(0, 0.42); g.lineTo(rx * 0.97, ry - 0.05); g.stroke();
    });
    g.strokeStyle = 'rgba(96,64,34,0.7)';
    g.lineWidth = 0.08;
    g.beginPath(); g.moveTo(-0.86, 0.30); g.lineTo(0.86, 0.30); g.stroke();
  }, { x: CAVE_X - 2.6, z: -0.9, yaw: -0.28, scale: 1.35, order: 18, res: 1.4 });
  fanHinge.group.name = 'bajiaoshan';
  fanHinge.group.userData.fan = true;

  // 从扇子的方向看过去，近层火焰向两侧倒伏，中间露出一段赭色通路。
  const fireBreak = CAVE_X - 4.1;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const distance = 2.6 + i * 1.22;
      const leaningFlame = flamePts.map(([x, y]) => [x + side * y * (0.52 - i * 0.047), y]);
      H.popup(leaningFlame, flamePaint, {
        x: fireBreak + side * distance, z: -7.0 - i * 1.05,
        yaw: side * 0.13, scale: 1.12 + i * 0.21, res: 0.86, order: 11 + i,
      });
    }
  }
  for (const [shift, depth, scale] of [[-0.54, -5.7, 1], [0.7, -6.9, 0.83]]) {
    H.popup([[-1.9, 0.05], [-0.8, 0.68], [0.2, 0.84], [1.82, 0.54],
      [0.45, 0.62], [-0.65, 0.47]], (P) => { P.fill('#edbf81'); }, {
      x: fireBreak + shift, z: depth, yaw: -0.37, scale, res: 0.8, order: 16,
    });
  }

  const pickFan = (ev) => {
    if (!canvas) return false;
    const r = canvas.getBoundingClientRect();
    pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, H.camera);
    return ray.intersectObject(fanHinge.group, true).length > 0;
  };

  const FAN_STEPS = [
    { badge: '据第 59 回改写，非原文',
      lines: ['悟空到翠云山芭蕉洞借扇。罗刹女记着红孩儿的仇，二话不说一扇把他扇出五万余里，落在小须弥山。',
        '灵吉菩萨送了他一粒定风丹——就是这一粒，让他第二回能站住脚。'] },
    { badge: '据第 59–60 回改写，非原文',
      lines: ['二调：他含了定风丹，变作小虫钻进茶沫里，被罗刹女吞进腹中，折腾得她只好把扇子拿出来。',
        '可这一把是假的：越扇火越旺，八百里火焰山差点把他也烧了。'] },
    { badge: '据第 60–61 回改写，非原文',
      lines: ['三调：牛魔王赴宴未归，悟空变作他的模样，从罗刹女手里骗到了真扇。',
        '牛魔王回来又变作八戒，把扇子骗了回去；最后还是众神围住，罗刹女献出真扇，火才灭了。'] },
  ];
  let fanStep = 0;
  const quest = document.createElement('div');
  quest.className = 'pd-quest';
  document.body.appendChild(quest);
  const paintQuest = () => {
    const done = fanStep >= FAN_STEPS.length;
    quest.classList.toggle('done', done);
    quest.textContent = done
      ? '完成 · 三调芭蕉扇已读完（3 / 3）'
      : '本场目标：找到洞口的芭蕉扇 · 已读 ' + fanStep + ' / 3';
  };
  paintQuest();
  const openFan = () => {
    if (frozen) return null;
    const done = fanStep >= FAN_STEPS.length;
    const idx = done ? FAN_STEPS.length - 1 : fanStep;
    if (!done) { fanStep += 1; paintQuest(); }
    frozen = true;
    steeringTo = null;
    steer(0, 0);
    dialog.open({
      name: '芭蕉扇',
      role: '翠云山 · 芭蕉洞',
      badge: FAN_STEPS[idx].badge,
      lines: done
        ? FAN_STEPS[idx].lines.concat(['三调已经读完：一调被扇飞、二调骗来假扇、三调才得真扇。火焰山这一段，扇子比棒子更要紧。'])
        : FAN_STEPS[idx].lines,
    });
    return idx + 1;
  };

  // ---- P5-2 测试卡（只在 ?test 下印）------------------------------------------------
  // 三张并排的小方卡（放在 ?test 取景中心 target [3,1.5,-6] 与主角之间），用来在近景里判四件事：厚度（0.08 的侧面是否有纸边）、裁切边（切口白线）、
  // 死哑光（没有高光斑）、暖光阴影（阴影偏赭而不是偏灰）。它们不是场景内容，正式构图不放。
  if (H.flags.TEST) {
    const square = (w, h) => [[-w, 0], [w, 0], [w, h], [-w, h]];
    // ① 单色卡：看纸纹与哑光
    H.popup(square(1.5, 2), (P) => { P.fill(C.deep); P.innerShade(C.ochreD, { alpha: 0.3, blurPx: 9 }); },
      { x: -5, z: 0, scale: 1.6 });
    // ② 双色分块：看裁切边与两种纸色的接缝
    H.popup(square(1.5, 2), (P) => {
      const { g, box } = P;
      P.fill(C.deep);
      g.fillStyle = C.ochre;
      g.fillRect(box.x0, box.y0 + box.h * 0.5, box.w, box.h * 0.5);
      P.innerShade(C.ochreD, { alpha: 0.3, blurPx: 9 });
    }, { x: 0, z: 0, scale: 1.6 });
    // ③ 挖孔卡：看 holes 的切口是否有纸厚与内缘
    H.popup(square(1.5, 2), (P) => { P.fill(C.ember); P.innerShade(C.burnt, { alpha: 0.35, blurPx: 8 }); },
      { x: 5, z: 0, scale: 1.6, holes: [[[-0.6, 0.5], [0.6, 0.5], [0.6, 1.5], [-0.6, 1.5]]] });
  }


  // 与主站的最小契约：主站只问一件事——纸片对话有没有开着（决定 Esc 先收对话还是先收场景）。
  // 调试用的（people / openPerson / dialog / isFrozen / props）只在 `?test` 下挂上去，
  // 正式入口的 window 上不留一堆能改状态的口子（第 53 轮 Q6）。
  window.__huoyan = {
    dialogOpen: () => (typeof dialog.isOpen === 'function' ? dialog.isOpen() : !!dialog.isOpen),
    closeDialog: () => dialog.close(),
  };
  if (H.flags.TEST) {
    Object.assign(window.__huoyan, {
      people: people.map((p) => ({ id: p.id, name: p.name, x: p.x, z: p.z, cards: p.hinges.length })),
      openPerson,
      dialog,
      isFrozen: () => frozen,
      props,
      openFan,
      fanStep: () => fanStep,
      questText: () => quest.textContent,
    });
  }

  addHotspots(H, dialog, [
    ...people.map((p) => ({
      name: p.name, position: [p.x, 5.8 * p.scale + 0.8, p.z], open: () => openPerson(p.id), talk: true,
    })),
    { name: '芭蕉扇', position: [fanHinge.x, 3.5, fanHinge.z], open: openFan },
  ]);
  H.start();
} catch (err) {
  // WebGL 不可用或运行时缺失：给出说明文字，不把控制台错误抛给用户
  const fb = document.getElementById('fallback');
  if (fb) {
    fb.hidden = false;
    // 兜底文案后面补一行原因：用户看不到控制台，开发时也能一眼读到
    const why = document.createElement('p');
    why.style.cssText = 'margin:10px 0 0;font-size:12px;opacity:.7';
    why.textContent = '原因：' + (err && err.message ? err.message : String(err));
    fb.appendChild(why);
  }
  console.error('papercraft scene failed:', err);
}
