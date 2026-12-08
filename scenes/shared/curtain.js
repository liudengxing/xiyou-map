/* 入场幕布：悟空进场 → 回头看一眼屏幕 → 红披风向前落下盖满全屏 → 揭开落到纸模。
   普通脚本（不是 module），不依赖 three / papercraft：纸模还在构建时它已经能跑。

   第 98 轮的做法是「披风一边落一边等构建」，前提是 CSS 动画走合成器线程、主线程堵着也照常动。
   第 99 轮实测把这个前提推翻了：从首页 iframe 进天庭时，performance.now() 从 2.2 s 跳到 19.3 s，
   而 document.timeline.currentTime 只从 2.2 s 走到 4.0 s —— 构建期间动画时间线基本是冻住的，
   再加上首页那张宣纸遮罩盖住开头 0.58 s，用户看到的第一帧就是披风盖满。
   所以改成「先播完、再构建」：幕布把场景模块的加载挡在盖满之后，
   盖满之后构建多久都无所谓（反正披风已经盖住），揭开仍然等 __papercraft.ready。

   不改 harness.js，不改各景 scene.js：这一页只需要在 boot.js 之前多挂一个 script，
   并把场景模块改成由幕布放行（见 index.html 的 data-scene-src）。
   开关：?curtain=0 关掉；?test（自动化验收）自动关掉；系统开了「减少动态效果」直接不播；
   只有刷新当前页才走「披风直接盖上 → 揭开」的短版。点任意处或按 Esc / 空格跳过。

   第 99 轮。 */
(function () {
  "use strict";

  var Q = new URLSearchParams(location.search);
  var root = null, state = "off", coveredAt = 0, revealed = false, frozen = false, timers = [];
  var released = false, waiters = [];

  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

  // 放行场景模块：盖满（或跳过、或幕布撤掉）之后才让 index.html 里那段去加载 scene.js。
  // boot.js 也在等这个标记（window.__curtainHold），所以它的 12 秒超时从放行之后才起算。
  function release() {
    if (released) return;
    released = true;
    window.__curtainHold = false;
    while (waiters.length) { try { waiters.shift()(); } catch (e) { /* 放行回调自己报错不该拦住幕布 */ } }
    try {
      if (window.parent !== window) window.parent.postMessage({ type: "xy-curtain-covered" }, location.origin);
    } catch (e) { /* 父页不可达：无所谓 */ }
  }

  function reduced() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }

  // 自动化验收（?test）与显式关闭（?curtain=0）都不播：截图与走位检查要的是干净的纸模。
  function disabled() { return Q.has("test") || Q.get("curtain") === "0" || reduced() || location.protocol === "file:"; }

  var CSS = [
    "#xy-curtain{position:fixed;inset:0;z-index:100;overflow:hidden;pointer-events:auto;cursor:pointer;",
    "font:13px/1.6 'Songti SC','SimSun',serif;color:#2a241c;user-select:none;-webkit-user-select:none}",
    "#xy-curtain .xyc-paper{position:absolute;inset:0;background:",
    "radial-gradient(120% 90% at 50% 78%,#f3e7cd 0%,#eee6cd 46%,#e2d6b6 100%)}",
    /* 悟空站在画面下缘正中：与纸模里出生点的位置一致，揭开后他还在原地。
       透视放在父层（.xyc-stage），翻面才有近大远小；进场和回头各自占一个元素，互不覆盖 transform。 */
    "#xy-curtain .xyc-stage{position:absolute;left:50%;bottom:6vh;width:min(46vh,62vw);margin-left:calc(min(46vh,62vw) / -2);",
    "perspective:900px;will-change:transform,opacity}",
    "#xy-curtain .xyc-wk{transform-style:preserve-3d;will-change:transform}",
    "#xy-curtain .xyc-wk svg{display:block;width:100%;height:auto;overflow:visible}",
    "#xy-curtain .xyc-face{backface-visibility:hidden;-webkit-backface-visibility:hidden}",
    "#xy-curtain .xyc-front{position:absolute;inset:0;transform:rotateY(180deg)}",
    /* 幕布就是视口大小：放大到 1 刚好盖满，所以整个落下过程都看得见它在长大；
       transform-origin 放在悟空肩头（约 58% 高度处），披风是从他肩上抖开的。
       揭开时整块向下滑 102vh 就能完全离开画面。 */
    "#xy-curtain .xyc-cape{position:absolute;left:0;top:0;width:100vw;height:100vh;",
    "border-radius:6vmax 5vmax 2vmax 3vmax;transform-origin:50% 58%;opacity:0;will-change:transform,opacity;",
    "background:",
    "repeating-linear-gradient(101deg,rgba(86,38,12,.00) 0,rgba(86,38,12,.00) 3.1vmax,rgba(86,38,12,.24) 3.8vmax,rgba(86,38,12,.00) 4.6vmax),",
    "repeating-linear-gradient(93deg,rgba(255,214,150,.00) 0,rgba(255,214,150,.00) 7.3vmax,rgba(255,214,150,.12) 8.4vmax,rgba(255,214,150,.00) 9.6vmax),",
    "repeating-linear-gradient(109deg,rgba(40,14,4,.00) 0,rgba(40,14,4,.00) 12.5vmax,rgba(40,14,4,.20) 14vmax,rgba(40,14,4,.00) 16vmax),",
    "radial-gradient(120% 100% at 50% 0%,#c8401a 0%,#ae3712 48%,#8a2a0c 100%)}",
    "#xy-curtain .xyc-sheen{position:absolute;inset:0;border-radius:inherit;opacity:.55;",
    "background:linear-gradient(100deg,rgba(255,236,206,0) 42%,rgba(255,236,206,.34) 50%,rgba(255,236,206,0) 58%);",
    "will-change:transform;animation:xyc-sheen 2.6s ease-in-out .2s infinite}",
    "#xy-curtain .xyc-tip{position:absolute;left:0;right:0;bottom:2.2vh;text-align:center;letter-spacing:.14em;",
    "color:rgba(42,36,28,.62);pointer-events:none;transition:opacity .25s}",
    /* 进场：从画面下方走上来，两步一颠 */
    "@keyframes xyc-walk{0%{transform:translateY(74vh) rotate(0deg);opacity:0}",
    "8%{opacity:1}26%{transform:translateY(47vh) rotate(-1.6deg)}50%{transform:translateY(25vh) rotate(1.3deg)}",
    "76%{transform:translateY(7vh) rotate(-.8deg)}100%{transform:translateY(0) rotate(0deg)}}",
    /* 回头：纸卡翻面（背 → 正 → 背），翻到正面时略凑近镜头 */
    "@keyframes xyc-look{0%{transform:rotateY(0deg) scale(1)}30%,60%{transform:rotateY(180deg) scale(1.07)}100%{transform:rotateY(360deg) scale(1)}}",
    /* 披风：从肩头向前甩开、落下、盖满全屏。先窄后宽（像布被抖开），带一点斜切，免得像一块板 */
    "@keyframes xyc-drop{0%{transform:scale(.03,.06) rotate(-9deg) skewX(-6deg);opacity:0}",
    "8%{opacity:1}55%{transform:scale(.5,.62) rotate(-4deg) skewX(-3deg)}",
    "100%{transform:scale(1,1) rotate(0deg) skewX(0deg);opacity:1}}",
    "@keyframes xyc-sheen{0%{transform:translateX(-60%)}100%{transform:translateX(60%)}}",
    "@keyframes xyc-fade{from{opacity:0}to{opacity:1}}",
    "@keyframes xyc-tip{0%{opacity:0}14%{opacity:1}78%{opacity:1}100%{opacity:0}}",
    /* 揭开：披风整体向下滑出画面，上缘先露出纸模。
       opacity 必须显式写回 1：xyc-lift 的关键帧不带 opacity，否则会回落到基础规则的 0，披风就凭空消失了。 */
    "@keyframes xyc-lift{from{transform:translate(0,0) rotate(0deg);opacity:1}",
    "to{transform:translate(0,102vh) rotate(1.6deg);opacity:1}}",
    "#xy-curtain.xyc-play .xyc-stage{animation:xyc-walk .95s cubic-bezier(.3,.7,.3,1) both}",
    "#xy-curtain.xyc-play .xyc-wk{animation:xyc-look 1.15s ease-in-out .98s both}",
    "#xy-curtain.xyc-play .xyc-cape{animation:xyc-drop 1.05s cubic-bezier(.5,0,.2,1) 1.85s both}",
    "#xy-curtain.xyc-play .xyc-tip{animation:xyc-tip 1.75s ease-out .45s both}",
    "#xy-curtain.xyc-quick .xyc-stage{display:none}",
    "#xy-curtain.xyc-quick .xyc-cape{animation:xyc-fade .28s ease-out both}",
    "#xy-curtain.xyc-quick .xyc-tip{opacity:0}",
    "#xy-curtain.xyc-skip .xyc-stage{display:none}",
    "#xy-curtain.xyc-skip .xyc-cape{animation:none;opacity:1;transform:none}",
    "#xy-curtain.xyc-skip .xyc-tip{opacity:0}",
    "#xy-curtain.xyc-reveal{pointer-events:none}",
    "#xy-curtain.xyc-reveal .xyc-paper,#xy-curtain.xyc-reveal .xyc-stage,#xy-curtain.xyc-reveal .xyc-tip{opacity:0;transition:opacity .18s linear}",
    "#xy-curtain.xyc-reveal .xyc-cape{animation:xyc-lift 1.05s cubic-bezier(.7,0,.25,1) .12s both;opacity:1}",
    "#xy-curtain.xyc-reveal .xyc-sheen{animation:none;opacity:0}",
    "@media (prefers-reduced-motion:reduce){#xy-curtain{display:none}}"
  ].join("");

  // 形状单位 → SVG：天庭 wukong.js 里那张披风的轮廓原样搬过来（x 右为正，y 上为正），
  // 80 px 一个单位、地面在 y=340，这样入场动画里的披风和纸模里那张是同一张。
  var U = 80, GX = 160, GY = 340;
  function pt(x, y) { return (GX + x * U).toFixed(1) + "," + (GY - y * U).toFixed(1); }
  function path(pts) { return "M" + pts.map(function (p) { return pt(p[0], p[1]); }).join(" L") + " Z"; }

  var CAPE = [[-0.54, 2.44], [0.54, 2.44], [0.78, 1.9], [0.96, 1.2], [1.02, 0.5], [0.9, 0.24], [0.6, 0.38], [0.28, 0.18],
    [-0.1, 0.36], [-0.5, 0.16], [-0.92, 0.34], [-1.38, 0.2], [-1.6, 0.56], [-1.36, 1.2], [-0.96, 1.9]];
  var HEAD_BACK = [[-0.38, 2.42], [0.38, 2.42], [0.4, 3.16], [0.22, 3.36], [-0.22, 3.36], [-0.4, 3.16]];
  var TORSO = [[-0.62, 2.36], [0.62, 2.36], [0.5, 1.5], [0.46, 0.6], [0.42, 0.16], [-0.42, 0.16], [-0.46, 0.6], [-0.5, 1.5]];
  var ARM_L = [[-0.62, 2.36], [-0.84, 2.2], [-0.9, 1.5], [-0.78, 1.08], [-0.62, 1.14], [-0.62, 1.7]];
  var ARM_R = [[0.62, 2.36], [0.84, 2.2], [0.9, 1.5], [0.78, 1.08], [0.62, 1.14], [0.62, 1.7]];

  var INK = "#2a241c", DEEP = "#56260c", EMBER = "#ae3712", EMBER_LIT = "#c8401a", OCHRE = "#d18634",
    OCHRE_L = "#f4b96d", FACE = "#f3c58c", FACE_D = "#dfa868", GOLD = "#b8934a";

  // 两根翎子：冠上向两侧上方弯出去（纸模里它们挂在冠上的铰链组上）
  function feathers() {
    return [
      '<path d="M164,88 Q198,36 250,16 Q214,46 176,94 Z" fill="' + OCHRE + '" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/>',
      '<path d="M156,88 Q122,36 70,16 Q106,46 144,94 Z" fill="' + OCHRE + '" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/>',
      '<g stroke="' + DEEP + '" stroke-width="1.6" stroke-linecap="round" opacity=".65">',
      '<path d="M186,70 L200,58 M204,54 L220,44 M224,38 L240,30 M180,74 L192,82"/>',
      '<path d="M134,70 L120,58 M116,54 L100,44 M96,38 L80,30 M140,74 L128,82"/>',
      "</g>"
    ].join("");
  }

  function backView() {
    return [
      '<svg viewBox="0 0 320 400" role="img" aria-label="孙悟空背对镜头">',
      // 靴子：披风下摆底下露出一点
      '<path d="' + path([[-0.34, 0.2], [-0.1, 0.2], [-0.08, 0], [-0.38, 0]]) + '" fill="' + DEEP + '"/>',
      '<path d="' + path([[0.1, 0.2], [0.34, 0.2], [0.38, 0], [0.08, 0]]) + '" fill="' + DEEP + '"/>',
      feathers(),
      '<path d="' + path(CAPE) + '" fill="' + EMBER + '" stroke="' + DEEP + '" stroke-width="2.6" stroke-linejoin="round"/>',
      // 褶：五道深褐斜笔，从肩往下摆散开
      '<g fill="none" stroke="' + DEEP + '" stroke-width="6" stroke-linecap="round" opacity=".42">',
      '<path d="M150,152 Q138,236 106,318"/><path d="M158,150 Q158,240 148,318"/><path d="M166,150 Q178,240 188,318"/>',
      '<path d="M174,152 Q198,236 216,312"/><path d="M142,156 Q112,232 66,306"/>',
      "</g>",
      // 下摆一道金边
      '<path d="M52,300 Q160,336 238,300" fill="none" stroke="' + GOLD + '" stroke-width="5" stroke-linecap="round" opacity=".85"/>',
      '<path d="' + path(HEAD_BACK) + '" fill="' + DEEP + '" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>',
      // 后脑的毛：四道赭色竖笔（照纸模里那张后脑卡）
      '<g fill="' + OCHRE + '" opacity=".4"><rect x="138" y="96" width="7" height="30" rx="2"/><rect x="152" y="94" width="7" height="32" rx="2"/>',
      '<rect x="166" y="94" width="7" height="32" rx="2"/><rect x="180" y="96" width="7" height="30" rx="2"/></g>',
      '<rect x="129" y="78" width="62" height="12" rx="2" fill="' + GOLD + '"/>',
      "</svg>"
    ].join("");
  }

  function frontView() {
    return [
      '<svg viewBox="0 0 320 400" role="img" aria-label="孙悟空回头看过来">',
      // 金箍棒斜在身后
      '<path d="M70,330 L252,58" stroke="' + GOLD + '" stroke-width="7" stroke-linecap="round"/>',
      '<path d="M70,330 L252,58" stroke="' + EMBER + '" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>',
      feathers(),
      '<path d="' + path(ARM_L) + '" fill="' + OCHRE + '" stroke="' + DEEP + '" stroke-width="2.2" stroke-linejoin="round"/>',
      '<path d="' + path(ARM_R) + '" fill="' + OCHRE + '" stroke="' + DEEP + '" stroke-width="2.2" stroke-linejoin="round"/>',
      '<path d="' + path(TORSO) + '" fill="' + EMBER + '" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/>',
      // 虎皮裙：腰以下一圈赭色 + 几道深褐虎纹（悟空的招牌）
      '<path d="' + path([[-0.47, 1.32], [0.47, 1.32], [0.5, 0.72], [0.44, 0.5], [-0.44, 0.5], [-0.5, 0.72]]) + '" fill="' + OCHRE + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/>',
      '<g stroke="' + DEEP + '" stroke-width="3.4" stroke-linecap="round" opacity=".75">',
      '<path d="M132,236 L138,254 M150,234 L152,256 M170,234 L168,256 M188,236 L182,254 M140,268 L146,282 M162,270 L162,284 M184,268 L178,282"/>',
      "</g>",
      // 腰带
      '<rect x="120" y="212" width="80" height="12" rx="3" fill="' + GOLD + '" stroke="' + DEEP + '" stroke-width="1.8"/>',
      // 披风领口：肩上一圈红
      '<path d="M112,152 Q160,176 208,152 L204,170 Q160,192 116,170 Z" fill="' + EMBER_LIT + '" stroke="' + DEEP + '" stroke-width="2"/>',
      // 肩甲：两片赭色
      '<path d="M108,150 Q122,138 138,150 L134,170 Q120,164 108,170 Z" fill="' + OCHRE_L + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/>',
      '<path d="M212,150 Q198,138 182,150 L186,170 Q200,164 212,170 Z" fill="' + OCHRE_L + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/>',
      // 甲片：两道横纹
      '<g stroke="' + GOLD + '" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M134,188 L186,188"/><path d="M136,202 L184,202"/></g>',
      '<path d="' + path([[-0.42, 0.2], [-0.1, 0.2], [-0.08, 0], [-0.38, 0]]) + '" fill="' + DEEP + '"/>',
      '<path d="' + path([[0.1, 0.2], [0.42, 0.2], [0.38, 0], [0.08, 0]]) + '" fill="' + DEEP + '"/>',
      // 头：脸 + 毛 + 金箍
      '<ellipse cx="160" cy="110" rx="31" ry="34" fill="' + FACE + '" stroke="' + DEEP + '" stroke-width="2.2"/>',
      '<path d="M129,104 Q132,66 160,66 Q188,66 191,104 Q176,88 160,90 Q144,88 129,104 Z" fill="' + DEEP + '"/>',
      '<rect x="128" y="92" width="64" height="9" rx="2" fill="' + GOLD + '"/>',
      '<ellipse cx="148" cy="112" rx="4.2" ry="5" fill="' + INK + '"/><ellipse cx="172" cy="112" rx="4.2" ry="5" fill="' + INK + '"/>',
      '<path d="M142,100 Q148,96 154,100 M166,100 Q172,96 178,100" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>',
      '<path d="M150,128 Q160,134 171,127" fill="none" stroke="' + DEEP + '" stroke-width="2.4" stroke-linecap="round"/>',
      '<path d="M136,120 Q140,126 146,124 M184,120 Q180,126 174,124" fill="none" stroke="' + FACE_D + '" stroke-width="2" stroke-linecap="round"/>',
      "</svg>"
    ].join("");
  }

  function build() {
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    root = document.createElement("div");
    root.id = "xy-curtain";
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = [
      '<div class="xyc-paper"></div>',
      '<div class="xyc-stage"><div class="xyc-wk"><div class="xyc-face xyc-back">' + backView() + '</div><div class="xyc-face xyc-front">' + frontView() + '</div></div></div>',
      '<div class="xyc-cape"><div class="xyc-sheen"></div></div>',
      '<div class="xyc-tip">点击任意处跳过</div>'
    ].join("");
    document.body.appendChild(root);
  }

  function drop() {
    if (!root) return;
    clearTimers();
    release();
    if (root.parentNode) root.parentNode.removeChild(root);
    root = null; state = "off";
  }

  function reveal() {
    if (revealed || !root) return;
    revealed = true; state = "reveal";
    clearTimers();
    root.classList.remove("xyc-play", "xyc-quick", "xyc-skip");
    root.classList.add("xyc-reveal");
    later(drop, 1400);
  }

  // 盖满之后才允许揭开；揭开的条件是纸模就绪（再留一点时间让近处的卡先立起来）
  var HOLD = 900;
  function gate() {
    if (revealed || !root) return;
    var g = document.getElementById("scene-gate");
    if (g && !g.hidden) { drop(); return; }             // 闸门报错时立刻让路，别把提示盖住
    if (frozen) { later(gate, 200); return; }          // 定帧调试：只盯着闸门，不揭开
    if (!coveredAt) { later(gate, 120); return; }
    var p = window.__papercraft;
    if (p && p.ready) { later(reveal, Math.max(0, HOLD - (performance.now() - coveredAt))); return; }
    later(gate, 120);
  }

  function cover() {
    if (coveredAt || !root) return;
    coveredAt = performance.now();
    state = "covered";
    release();
    gate();
  }

  function skip() {
    if (!root || revealed) return;
    root.classList.remove("xyc-play", "xyc-quick");
    root.classList.add("xyc-skip");
    cover();
  }

  // 只有刷新当前这一页才走短版：sessionStorage 是同源共享的，从首页 iframe 再进来也会命中，
  // 于是「第二次进同一景」把入场动画吞了（第 99 轮实测：首页进来第一帧就是披风盖满）。
  function isReload() {
    try {
      var n = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      if (n) return n.type === "reload";
      return !!(performance.navigation && performance.navigation.type === 1);
    } catch (e) { return false; }
  }

  function start() {
    if (disabled()) { state = "off"; release(); return; }
    if (!document.body) { document.addEventListener("DOMContentLoaded", start); return; }
    window.__curtainHold = true;              // boot.js 的 12 秒超时从放行之后才起算
    build();
    // 首页那张宣纸遮罩（.scene-veil，0.58 s）会盖住进场动画的开头：让父页立刻撤掉
    try {
      if (window.parent !== window) window.parent.postMessage({ type: "xy-curtain-start" }, location.origin);
    } catch (e) { /* 父页不可达：顶多少看 0.58 秒 */ }
    if (isReload()) { root.classList.add("xyc-quick"); state = "quick"; later(cover, 300); }
    else { root.classList.add("xyc-play"); state = "play"; later(cover, 2950); }
    // 调试：?curtain=毫秒 把时间线钉在那一刻（构建会堵住主线程，不钉住就取不到中间帧）
    var at = Q.get("curtain");
    if (at && /^\d+$/.test(at)) {
      frozen = true;
      var ms = +at;
      (document.getAnimations ? document.getAnimations() : []).forEach(function (a) { try { a.pause(); a.currentTime = ms; } catch (e) { /* 不是 CSS 动画 */ } });
    }
    root.addEventListener("pointerdown", skip);
    addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === " " || e.key === "Enter") skip(); });
    // 兜底：模块挂了、闸门没出来、也没 ready，20 秒后自己撤，别把人关在红幕里
    if (!frozen) later(drop, 20000);
  }

  window.__curtain = {
    get state() { return state; },
    skip: skip, reveal: reveal, drop: drop,
    // index.html 用它决定何时加载场景模块：幕布没在播就立刻放行
    whenReleased: function (fn) { if (released) fn(); else waiters.push(fn); }
  };

  start();
})();
