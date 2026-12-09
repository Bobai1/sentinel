/* Perseus homepage preview. Only infinite animation: the hero code rain (about 30 fps, paused off-screen / hidden tab). */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(mq && mq.matches); }

  /* Falling code lines: reused from perseus-live.js createRain (perf version) */
  function createRain(host, canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var CH = "0123456789abcdef", TOK = ["0x","fn","::","=>","{}","&&","!=","//"];
    var W = 0, H = 0, fs = 14, cols = [], handle = 0, last = 0, visible = true;
    function size() {
      var r = host.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = W; canvas.height = H; /* perf: dpr 1, faint rain does not need hi-dpi */
      fs = W < 700 ? 12 : 14;
      var n = Math.floor(W / (fs * 1.9));
      cols = [];
      for (var i = 0; i < n; i++) cols.push({ x: i * fs * 1.9 + fs * 0.5, y: Math.random() * H - H * 0.3, sp: 0.6 + Math.random() * 1.6, len: 12 + Math.floor(Math.random() * 22), gold: Math.random() < 0.12, glyphs: [] });
    }
    function glyph() { return Math.random() < 0.12 ? TOK[(Math.random() * TOK.length) | 0] : CH[(Math.random() * 16) | 0]; }
    function maskV(v) { return v < 0.75 ? 1 : v > 1 ? 0 : (1 - v) / 0.25; }
    function draw(step) {
      ctx.clearRect(0, 0, W, H);
      ctx.font = "500 " + fs + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      for (var i = 0; i < cols.length; i++) {
        var c = cols[i];
        if (step) { c.y += c.sp * step; if (Math.random() < 0.08) c.glyphs[(Math.random() * c.len) | 0] = glyph(); }
        for (var k = 0; k < c.len; k++) {
          var gy = c.y - k * fs * 1.15;
          if (gy < -fs || gy > H + fs) continue;
          var g = c.glyphs[k] || (c.glyphs[k] = glyph());
          var a = 1 - k / c.len;
          if (k === 0) ctx.fillStyle = c.gold ? "rgba(255,226,150,0.95)" : "rgba(197,212,255,0.9)";
          else ctx.fillStyle = c.gold ? "rgba(231,196,138," + (a * 0.7) + ")" : (k % 3 ? "rgba(91,140,255," + (a * 0.7) + ")" : "rgba(44,98,224," + (a * 0.8) + ")");
          ctx.globalAlpha = maskV(gy / H);
          ctx.fillText(g, c.x, gy);
        }
        if (c.y - c.len * fs * 1.15 > H) { c.y = Math.random() * -H * 0.4; c.sp = 0.6 + Math.random() * 1.6; c.glyphs = []; }
      }
      ctx.globalAlpha = 1;
    }
    function loop(t) {
      handle = requestAnimationFrame(loop);
      if (last && t - last < 30) return; /* perf: ~30 fps */
      var dt = last ? Math.min(66, t - last) : 16; last = t;
      if (visible && !document.hidden) draw(dt / 16);
    }
    size();
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
      visible = e[0] && e[0].isIntersecting;
      if (!visible) { cancelAnimationFrame(handle); handle = 0; last = 0; } /* fully stop off-screen */
      else if (!handle && !reduced()) handle = requestAnimationFrame(loop);
    }).observe(host);
    var rt = 0;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduced()) draw(0); }, 150); }, { passive: true });
    if (reduced()) { for (var w = 0; w < cols.length; w++) cols[w].y = Math.random() * H; draw(0); }
    else handle = requestAnimationFrame(loop);
  }

  function init() {
    var hero = document.querySelector(".hero"), canvas = document.querySelector(".rain");
    if (hero && canvas) createRain(hero, canvas);

    var nav = document.getElementById("nav");
    var btn = document.querySelector("[data-menu]");
    if (btn && nav) {
      btn.addEventListener("click", function () { var o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o ? "true" : "false"); });
      nav.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }); });
    }

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach(function (n) { n.classList.add("in"); });
      document.querySelectorAll("[data-step]").forEach(function (n) { n.classList.add("active"); });
    } else {
      /* nav border once the hero top has scrolled away */
      if (nav && hero) {
        var s = document.createElement("div"); s.style.cssText = "position:absolute;top:0;height:1px;width:1px"; hero.appendChild(s);
        new IntersectionObserver(function (e) { nav.classList.toggle("scrolled", !e[0].isIntersecting); }).observe(s);
      }
      /* one-shot reveal */
      var rio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      document.querySelectorAll(".reveal").forEach(function (n) { rio.observe(n); });
      /* sticky flow: highlight the step in the middle band of the viewport */
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle("active", e.isIntersecting); });
      }, { rootMargin: "-40% 0px -40% 0px", threshold: 0 });
      document.querySelectorAll("[data-step]").forEach(function (n) { sio.observe(n); });
    }

    /* Live Hackenomics count (static JSON, no rate limit). Leave the dash if it fails. */
    var el = document.querySelector("[data-live-count]");
    if (el && window.fetch) fetch("/hacks/live.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && typeof d.count === "number") el.textContent = d.count.toLocaleString("en-US");
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
