/* 场景启动前的「静态闸门」。
   这是普通脚本（不是 module），不依赖 three / papercraft：只要浏览器能执行 JS，它就跑得起来。
   目的：模块被拦（双击 file:// 打开、请求 404、被扩展拦）或浏览器没有 WebGL 2 时，
   用户看到的不是一片空白，而是一段能照着做的提示。就绪后自行收起。
   （路线图 P1-02。第 66 轮补过的 #fallback 只在模块执行到 catch 时才显示，覆盖不了「模块根本没跑」。）

   第 70 轮返工：①「返回舆图」原先写成 ../index.html，从 scenes/<id>/ 解析成 /scenes/index.html（404），
   改为按脚本自身位置算 ../../index.html；② 嵌在主站 iframe 里时改为「关闭场景」，向父页发消息让它收卡片，
   不再跳 404；③ 能力检测从 WebGL 1 改为 WebGL 2 —— three r187 只认 WebGL 2，
   只禁用 WebGL 2 的机器此前要等满 12 秒才报「未就绪」。 */

(function () {
  var el = null, done = false, embedded = false;

  function homeHref() {
    var s = document.currentScript;
    if (s && s.src) {
      try { return new URL("../../index.html", s.src).href; } catch (e) { /* 落到下面的相对路径 */ }
    }
    return "../../index.html";
  }

  function make() {
    if (el) return el;
    embedded = (function () { try { return window.parent !== window; } catch (e) { return true; } })();
    el = document.createElement("div");
    el.id = "scene-gate";
    el.className = "scene-gate";
    el.hidden = true;
    el.innerHTML = [
      '<div class="sg-card">',
      '<h2 class="sg-title"></h2>',
      '<p class="sg-body"></p>',
      '<pre class="sg-cmd">python -m http.server 8123 --bind 127.0.0.1</pre>',
      '<p class="sg-tip">在浏览器打开 <code>http://127.0.0.1:8123/index.html</code>，点进对应的站即可。',
      '纸模场景用到 WebGL 2，也需要一个支持 WebGL 2 的浏览器。</p>',
      '<p class="sg-back"></p>',
      "</div>"
    ].join("");
    var back = el.querySelector(".sg-back");
    if (embedded) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sg-back-btn";
      btn.textContent = "关闭场景";
      btn.addEventListener("click", function () {
        try { window.parent.postMessage({ type: "xy-scene-close" }, location.origin); } catch (e) { /* 父页不可达 */ }
      });
      back.appendChild(btn);
    } else {
      var a = document.createElement("a");
      a.href = homeHref();
      a.textContent = "返回舆图";
      back.appendChild(a);
    }
    document.body.appendChild(el);
    return el;
  }

  var MSG = {
    file: "你是直接双击打开的。浏览器会把页面里的 ES Module 请求当成跨域请求拦掉，纸模模块一个都执行不了——所以这一页只剩底纸。",
    webgl: "这个浏览器拿不到 WebGL 2 上下文（three r187 只支持 WebGL 2）。换一个浏览器，或打开硬件加速后再来。",
    module: "场景模块没有加载成功：文件缺失、请求被拦，或本地服务中途停了。",
    timeout: "场景模块开始加载了，但 12 秒内没有就绪（资源被拦或初始化失败）。"
  };

  function fail(kind) {
    if (done) return;
    // file:// 下先到的是模块的 onerror（模块先被解析、后到 DOMContentLoaded），
    // 但用户看到的原因应该是「双击打开」，不是「模块缺失」。
    if (location.protocol === "file:" && kind !== "webgl") kind = "file";
    done = true;
    var g = make();
    g.setAttribute("data-kind", kind || "module");
    g.querySelector(".sg-title").textContent = kind === "file" ? "双击打开看不到纸模" : "纸模场景没能起来";
    g.querySelector(".sg-body").textContent = MSG[kind] || MSG.module;
    g.hidden = false;
    var hint = document.getElementById("hint");
    if (hint) hint.hidden = true;
  }

  function ok() {
    done = true;
    if (el) el.hidden = true;
  }

  window.__boot = { fail: fail, ok: ok };

  function hasWebGL2() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGL2RenderingContext && c.getContext("webgl2"));
    } catch (e) { return false; }
  }

  function start() {
    if (location.protocol === "file:") { fail("file"); return; }
    if (!hasWebGL2()) { fail("webgl"); return; }
    // 入场幕布在播时（curtain.js 置了 __curtainHold），模块还没开始加载：12 秒从放行之后才起算，
    // 否则播着动画就被判成「超时」。没有幕布的页面这个标记是 undefined，直接往下走。
    if (window.__curtainHold) { setTimeout(start, 120); return; }
    var t0 = Date.now();
    (function poll() {
      if (done) return;
      var p = window.__papercraft;
      if (p && p.ready) { ok(); return; }
      if (Date.now() - t0 > 12000) { fail("timeout"); return; }
      setTimeout(poll, 200);
    })();
  }

  // 模块脚本请求失败时，浏览器只在 <script> 元素上报 error，不会进 window.onerror；
  // 五个子页的 module 标签上都挂了 onerror="window.__boot&&window.__boot.fail('module')"。
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();