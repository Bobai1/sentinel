
;/* perseus structured data */
(function () {
  function addLD(id, obj) {
    if (document.getElementById(id)) return;
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.id = id;
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  }
  setTimeout(function () {
    var host = 'https://perseus.ltd';
    addLD('ld-org', {
      '@context': 'https://schema.org', '@type': 'Organization',
      name: 'Perseus Ltd', url: host, logo: host + '/logo.png',
      email: 'security@perseus.ltd',
      sameAs: [
        'https://x.com/PerseusLtdSec',
        'https://www.linkedin.com/company/perseusltd',
        'https://www.facebook.com/profile.php?id=61597085260025'
      ]
    });
    addLD('ld-site', { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Perseus', url: host });

    var path = (location.pathname || '').replace(/\/$/, '');
    var isService = /^\/services\//.test(path);
    var isCase = /^\/case-studies\//.test(path);
    if (isService || isCase) {
      var parts = path.split('/').filter(Boolean);
      var crumbs = [{ name: 'Home', item: host + '/' }];
      var acc = '';
      parts.forEach(function (p) {
        acc += '/' + p;
        crumbs.push({
          name: p.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }),
          item: host + acc
        });
      });
      addLD('ld-crumbs', {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(function (c, i) {
          return { '@type': 'ListItem', position: i + 1, name: c.name, item: c.item };
        })
      });
    }
    if (isService) {
      var name = (document.title || '').split(' —')[0].trim() || 'Security service';
      addLD('ld-service', {
        '@context': 'https://schema.org', '@type': 'Service', name: name,
        serviceType: name,
        provider: { '@type': 'Organization', name: 'Perseus Ltd', url: host },
        url: location.href
      });
    }
  }, 2500);
})();

;
/* =====================================================================
   PERSEUS — Redesign Overlay v2 ("Aegis") — behaviour layer
   ---------------------------------------------------------------------
   Single idempotent IIFE, safe to append to a shared bundle.
   - State: ?redesign=1 → ON (persisted in localStorage 'perseus-redesign'),
            ?redesign=0 → OFF (key cleared), else localStorage (default OFF).
   - ON  → adds html.perseus-redesign, injects stylesheet + FX layers,
           restructures the hero (3D shield focal, kinetic headline,
           particle network, perspective grid), converts blocks to glass
           cards with tilt + cursor glow, scroll reveal, stat count-up,
           magnetic buttons, WebGL nebula background.
   - OFF → full teardown: every injected node removed, every class/var
           removed, original React-owned text nodes restored, all rAF
           loops/listeners/observers stopped, WebGL context released.
   - Enhancements run after hydration and re-run (idempotently) when
     Next.js swaps page content on client navigation.
   - prefers-reduced-motion: static nebula frame, static network, no
     tilt/parallax/magnetic/count-up animation.
   No external dependencies.
   ===================================================================== */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__perseusRedesignV2) return;
  window.__perseusRedesignV2 = true;

  var ROOT = document.documentElement;
  var KEY = "perseus-redesign";
  var CSS_HREF = "/perseus-redesign.css?v=14";
  var ON_CLASS = "perseus-redesign";
  var mqReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(mqReduce && mqReduce.matches); }
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* ------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------ */
  function $(sel, ctx) { try { return (ctx || document).querySelector(sel); } catch (e) { return null; } }
  function $$(sel, ctx) { try { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); } catch (e) { return []; } }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    n.setAttribute("data-psx-inj", "");
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function safe(fn) { try { fn(); } catch (e) { if (window.console && console.warn) console.warn("[psx]", e); } }

  /* Registry of everything we touch so teardown is exact */
  var S = {
    on: false,
    classed: [],        // [element, className]
    styled: [],         // [element, cssVarName]
    restores: [],       // functions restoring React-owned nodes
    listeners: [],      // [target, type, fn, opts]
    observers: [],      // IntersectionObservers / MutationObservers (page-scoped)
    raf: {},            // named rAF handles
    timers: [],
    bg: null,           // background renderer
    net: null,          // hero particle network
    magnets: [],
    enhancing: false
  };

  function addCls(n, c) { if (!n || n.classList.contains(c)) return; n.classList.add(c); S.classed.push([n, c]); }
  function setVar(n, k, v) { if (!n) return; n.style.setProperty(k, v); S.styled.push([n, k]); }
  function on(t, type, fn, opts) { t.addEventListener(type, fn, opts || false); S.listeners.push([t, type, fn, opts || false]); }
  function later(fn, ms) { var id = setTimeout(fn, ms); S.timers.push(id); return id; }

  /* ------------------------------------------------------------------
     State
     ------------------------------------------------------------------ */
  function initialOn() {
    try {
      var p = new URLSearchParams(window.location.search);
      if (p.has("redesign")) {
        var v = (p.get("redesign") || "").toLowerCase();
        if (v === "0" || v === "false" || v === "off") { try { localStorage.removeItem(KEY); } catch (e) {} return false; }
        try { localStorage.setItem(KEY, "1"); } catch (e) {}
        return true;
      }
    } catch (e) {}
    return true; /* default ON again since 9 Dec 2026 after perf fix; ?redesign=0 opts out */
  }

  function ensureCss() {
    if ($('link[data-psx="css"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = CSS_HREF; l.setAttribute("data-psx", "css");
    (document.head || ROOT).appendChild(l);
  }

  /* ------------------------------------------------------------------
     Toggle pill (always present, shows on/off state)
     ------------------------------------------------------------------ */
  var toggleBtn = null;
  function ensureToggle() {
    if (!document.body) return;
    if (toggleBtn && document.body.contains(toggleBtn)) { syncToggle(); return; }
    toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "psx-toggle";
    toggleBtn.setAttribute("data-psx-toggle", "");
    toggleBtn.innerHTML = '<span class="psx-toggle-dot" aria-hidden="true"></span><span>Preview</span><span class="psx-toggle-state"></span>';
    toggleBtn.addEventListener("click", function () {
      var next = !S.on;
      try { if (next) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch (e) {}
      setState(next);
    });
    document.body.appendChild(toggleBtn);
    syncToggle();
  }
  function syncToggle() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute("aria-pressed", S.on ? "true" : "false");
    toggleBtn.setAttribute("aria-label", "Redesign preview: " + (S.on ? "on" : "off"));
    var st = toggleBtn.querySelector(".psx-toggle-state");
    if (st) st.textContent = S.on ? "On" : "Off";
  }

  /* ------------------------------------------------------------------
     1. WebGL nebula background (fixed, full viewport)
     ------------------------------------------------------------------ */
  var FRAG = [
    "precision mediump float;",
    "uniform vec2 r; uniform float t; uniform vec2 m; uniform float s;",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);",
    " return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int k=0;k<4;k++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}",
    "float b(vec2 p,vec2 c,float k){vec2 d=p-c;return exp(-dot(d,d)/k);}",
    "void main(){",
    " vec2 uv=gl_FragCoord.xy/r; vec2 p=(gl_FragCoord.xy-.5*r)/r.y;",
    " p.y+=s*.35; float T=t*.045;",
    " vec2 q=vec2(fbm(p*1.3+T),fbm(p*1.3+vec2(5.2,1.3)-T));",
    " vec2 w=vec2(fbm(p*1.5+3.6*q+vec2(1.7,9.2)+T*1.4),fbm(p*1.5+3.6*q+vec2(8.3,2.8)-T));",
    " float f=fbm(p*1.15+3.2*w);",
    " vec3 base=vec3(.031,.039,.055), navy=vec3(.05,.075,.17);",
    " vec3 vio=vec3(.545,.424,1.), blu=vec3(.357,.549,1.), gold=vec3(.91,.753,.478);",
    " vec3 col=mix(base,navy,smoothstep(.25,.95,f));",
    " vec2 mm=m*.06;",
    " vec2 c1=vec2(.42+.10*sin(t*.07),.20+.07*cos(t*.05))+mm;",
    " vec2 c2=vec2(-.55+.08*cos(t*.06),-.05+.09*sin(t*.045))+mm*.6;",
    " vec2 c3=vec2(.62+.05*sin(t*.09),-.28+.05*cos(t*.08))-mm*.5;",
    " col+=vio*b(p,c1,.20)*(.30+.55*f);",
    " col+=blu*b(p,c2,.26)*(.22+.45*q.y);",
    " col+=gold*b(p,c3,.09)*(.16+.40*w.y);",
    " float fil=pow(max(0.,1.-abs(f-.56)*5.5),4.);",
    " col+=mix(blu,vio,uv.x)*fil*.10;",
    " col+=gold*pow(max(0.,1.-abs(w.x-.62)*7.),6.)*.05;",
    " col*=smoothstep(1.55,.15,length(p*vec2(.75,1.)));",
    " col=mix(col,base+navy*.25,clamp(s*.35,0.,.5));",
    " col+=(h(gl_FragCoord.xy+fract(t))-.5)*.012;",
    " gl_FragColor=vec4(col,1.);",
    "}"
  ].join("\n");
  var VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

  /* perf: pause hero animations + pointer vars while the hero is off screen */
  function watchHero(hero) {
    if (S.heroWatched === hero) return;
    S.heroWatched = hero; S.heroVisible = true;
    if (!("IntersectionObserver" in window)) return;
    if (S.heroIO) S.heroIO.disconnect();
    S.heroIO = new IntersectionObserver(function (es) {
      S.heroVisible = !!(es[0] && es[0].isIntersecting);
      hero.classList.toggle("psx-paused", !S.heroVisible);
    }, { threshold: 0 });
    S.heroIO.observe(hero);
    S.observers.push(S.heroIO);
  }

  function createBackground() {
    return; /* waves disabled */
    var canvas = el("canvas", "psx-bgfx");
    canvas.setAttribute("aria-hidden", "true");
    var grain = el("div", "psx-grain"); grain.setAttribute("aria-hidden", "true");
    document.body.insertBefore(grain, document.body.firstChild);
    document.body.insertBefore(canvas, document.body.firstChild);

    var gl = null;
    try { gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "low-power" }); } catch (e) {}
    var api = { canvas: canvas, grain: grain, stop: null, mouse: [0, 0], scroll: 0 };
    var running = true, handle = 0, last = 0, t0 = performance.now();
    var SCALE = 0.5 * DPR;               // nebula is soft; render below native res

    function size() {
      var w = Math.max(1, Math.floor(window.innerWidth * SCALE));
      var hh = Math.max(1, Math.floor(window.innerHeight * SCALE));
      var px = w * hh, cap = 900000;     // hard cap on fragment count
      if (px > cap) { var k = Math.sqrt(cap / px); w = Math.floor(w * k); hh = Math.floor(hh * k); }
      if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; }
    }

    if (gl) {
      var ok = true;
      function sh(type, src) {
        var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { ok = false; }
        return s;
      }
      var prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!ok || !gl.getProgramParameter(prog, gl.LINK_STATUS)) gl = null;
      else {
        gl.useProgram(prog);
        var buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, "a");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        var uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"),
            uM = gl.getUniformLocation(prog, "m"), uS = gl.getUniformLocation(prog, "s");
        var sm = [0, 0];
        var draw = function (time) {
          size();
          gl.viewport(0, 0, canvas.width, canvas.height);
          sm[0] += (api.mouse[0] - sm[0]) * 0.04; sm[1] += (api.mouse[1] - sm[1]) * 0.04;
          gl.uniform2f(uR, canvas.width, canvas.height);
          gl.uniform1f(uT, time);
          gl.uniform2f(uM, sm[0], -sm[1]);
          gl.uniform1f(uS, api.scroll);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        if (reduced()) { draw(22.0); }
        else {
          var loop = function (now) {
            if (!running) return;
            handle = requestAnimationFrame(loop);
            if (document.hidden) return;
            if (now - last < 33) return;   // ~30fps is plenty for a slow nebula
            last = now;
            draw(22.0 + (now - t0) / 1000);
          };
          handle = requestAnimationFrame(loop);
        }
        api.resize = function () { if (reduced()) draw(22.0); };
        api.stop = function () {
          running = false; cancelAnimationFrame(handle);
          try { var lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); } catch (e) {}
        };
      }
    }

    if (!gl) {
      /* 2D fallback: drifting radial blooms */
      var ctx = canvas.getContext("2d");
      var draw2d = function (time) {
        size();
        var w = canvas.width, hh = canvas.height;
        ctx.fillStyle = "#080a0e"; ctx.fillRect(0, 0, w, hh);
        var blooms = [
          [0.72 + 0.05 * Math.sin(time * 0.07), 0.28, 0.55, "139,108,255", 0.30],
          [0.18 + 0.04 * Math.cos(time * 0.06), 0.55, 0.60, "91,140,255", 0.22],
          [0.82, 0.78 + 0.03 * Math.sin(time * 0.08), 0.35, "232,192,122", 0.16]
        ];
        ctx.globalCompositeOperation = "lighter";
        blooms.forEach(function (bl) {
          var g = ctx.createRadialGradient(bl[0] * w, bl[1] * hh, 0, bl[0] * w, bl[1] * hh, bl[2] * Math.max(w, hh));
          g.addColorStop(0, "rgba(" + bl[3] + "," + bl[4] + ")"); g.addColorStop(1, "rgba(" + bl[3] + ",0)");
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh);
        });
        ctx.globalCompositeOperation = "source-over";
      };
      if (reduced()) draw2d(0);
      else {
        var loop2 = function (now) {
          if (!running) return;
          handle = requestAnimationFrame(loop2);
          if (document.hidden || now - last < 66) return;
          last = now; draw2d((now - t0) / 1000);
        };
        handle = requestAnimationFrame(loop2);
      }
      api.resize = function () { if (reduced()) draw2d(0); };
      api.stop = function () { running = false; cancelAnimationFrame(handle); };
    }
    requestAnimationFrame(function () { canvas.classList.add("psx-ready"); });
    return api;
  }

  /* ------------------------------------------------------------------
     2. Hero particle network (2D canvas, pauses when off-screen)
     ------------------------------------------------------------------ */
  function createNetwork(host, canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;
    var nodes = [], W = 0, H = 0, running = true, visible = true, handle = 0;
    var mouse = { x: -9999, y: -9999 };
    var COLORS = ["91,140,255", "139,108,255", "139,108,255", "232,192,122"];

    function resize() {
      var r = host.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      var nd = Math.min(DPR, 1.25); /* perf: cap canvas pixel ratio */
      canvas.width = Math.floor(W * nd); canvas.height = Math.floor(H * nd);
      ctx.setTransform(nd, 0, 0, nd, 0, 0);
      var target = clamp(Math.round((W * H) / 15000), 24, 95);
      while (nodes.length < target) nodes.push(mk());
      nodes.length = target;
      if (reduced()) frame(false);
    }
    function mk() {
      return {
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.4 + 0.6, c: COLORS[(Math.random() * COLORS.length) | 0],
        p: Math.random() * Math.PI * 2
      };
    }
    function frame(move) {
      ctx.clearRect(0, 0, W, H);
      var LINK = 132, LINK2 = LINK * LINK, i, j, a, b2, dx, dy, d2;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (move) {
          a.x += a.vx * 2; a.y += a.vy * 2; a.p += 0.04;
          if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
          if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
          dx = a.x - mouse.x; dy = a.y - mouse.y; d2 = dx * dx + dy * dy;
          if (d2 < 22000) { var f = (1 - d2 / 22000) * 0.6; a.x += dx * f * 0.02; a.y += dy * f * 0.02; }
        }
      }
      ctx.lineWidth = 0.7;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b2 = nodes[j]; dx = a.x - b2.x; dy = a.y - b2.y; d2 = dx * dx + dy * dy;
          if (d2 < LINK2) {
            ctx.strokeStyle = "rgba(" + a.c + "," + ((1 - d2 / LINK2) * 0.22).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
          }
        }
        dx = a.x - mouse.x; dy = a.y - mouse.y; d2 = dx * dx + dy * dy;
        if (d2 < 40000) {
          ctx.strokeStyle = "rgba(232,192,122," + ((1 - d2 / 40000) * 0.35).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        var tw = 0.55 + 0.45 * Math.sin(a.p);
        ctx.fillStyle = "rgba(" + a.c + "," + (0.5 + tw * 0.5).toFixed(3) + ")";
        var rr = a.r * (0.8 + tw * 0.4);
        ctx.beginPath(); ctx.arc(a.x, a.y, rr, 0, 6.2832); ctx.fill();
        /* perf: faux glow = one larger faint disc (shadowBlur is very slow on canvas) */
        ctx.fillStyle = "rgba(" + a.c + ",0.12)";
        ctx.beginPath(); ctx.arc(a.x, a.y, rr * 3.2, 0, 6.2832); ctx.fill();
      }
    }
    var lastT = 0;
    function loop(now) {
      if (!running) return;
      handle = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (now - lastT < 30) return;          /* perf: ~30fps is plenty for a slow particle drift */
      lastT = now;
      frame(true);
    }
    var io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (es) { visible = es[0] && es[0].isIntersecting; }, { threshold: 0 });
      io.observe(host);
    }
    function onMove(e) {
      var r = host.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }
    function onLeave() { mouse.x = mouse.y = -9999; }
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    resize();
    if (!reduced()) handle = requestAnimationFrame(loop); else frame(false);
    return {
      host: host, canvas: canvas, resize: resize,
      stop: function () {
        running = false; cancelAnimationFrame(handle);
        if (io) io.disconnect();
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
      }
    };
  }

  /* ------------------------------------------------------------------
     3. Focal element markup: layered 3D "Aegis" shield
     ------------------------------------------------------------------ */
  var SHIELD = "M100 10 L182 40 V112 C182 166 148 204 100 230 C52 204 18 166 18 112 V40 Z";
  function focalMarkup() {
    return '' +
      '<div class="psx-tiltwrap"><div class="psx-float">' +
        '<div class="psx-halo"></div>' +
        '<div class="psx-ring r3"></div><div class="psx-ring r1"></div>' +
        /* back plate: blurred violet silhouette for depth */
        '<div class="psx-layer psx-l-back"><svg viewBox="0 0 200 240"><defs><linearGradient id="psxB" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#8b6cff"/><stop offset="1" stop-color="#5b8cff"/></linearGradient></defs>' +
          '<path d="' + SHIELD + '" fill="url(#psxB)" opacity=".55"/></svg></div>' +
        /* glass body */
        '<div class="psx-layer psx-l-body"><svg viewBox="0 0 200 240"><defs>' +
          '<linearGradient id="psxG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2140" stop-opacity=".92"/>' +
          '<stop offset=".55" stop-color="#0e1328" stop-opacity=".88"/><stop offset="1" stop-color="#090c18" stop-opacity=".95"/></linearGradient>' +
          '<linearGradient id="psxE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dca4"/><stop offset=".45" stop-color="#e8c07a" stop-opacity=".5"/>' +
          '<stop offset=".7" stop-color="#8b6cff" stop-opacity=".5"/><stop offset="1" stop-color="#8b6cff"/></linearGradient>' +
          '<radialGradient id="psxH" cx=".35" cy=".18" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
          '<clipPath id="psxC"><path d="' + SHIELD + '"/></clipPath></defs>' +
          '<path d="' + SHIELD + '" fill="url(#psxG)" stroke="url(#psxE)" stroke-width="2"/>' +
          '<path d="' + SHIELD + '" fill="url(#psxH)"/>' +
          '<g clip-path="url(#psxC)" opacity=".5" stroke="#5b8cff" stroke-width=".6" fill="none">' +
            /* hex lattice */
            hexLattice() +
          '</g>' +
          '<g clip-path="url(#psxC)"><rect class="psx-scan" x="0" y="20" width="200" height="2" fill="#f6dca4" opacity=".9"/>' +
            '<rect class="psx-scan" x="0" y="6" width="200" height="16" fill="url(#psxScanG)" /></g>' +
          '<defs><linearGradient id="psxScanG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f6dca4" stop-opacity=".35"/><stop offset="1" stop-color="#f6dca4" stop-opacity="0"/></linearGradient></defs>' +
        '</svg></div>' +
        '<div class="psx-sheen"><i></i></div>' +
        /* front: inner rim + circuit traces + keyhole mark */
        '<div class="psx-layer psx-l-front"><svg viewBox="0 0 200 240" fill="none">' +
          '<defs><linearGradient id="psxF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dca4"/><stop offset=".5" stop-color="#e8c07a"/><stop offset="1" stop-color="#b98a3e"/></linearGradient></defs>' +
          '<path d="M100 30 L164 54 V112 C164 156 138 186 100 207 C62 186 36 156 36 112 V54 Z" stroke="url(#psxF)" stroke-width="1.6" opacity=".95"/>' +
          '<g class="psx-circuit" stroke="#e8c07a" stroke-width="1.1" opacity=".75">' +
            '<path d="M100 54 V78 M100 150 V182 M58 112 H76 M124 112 H142 M70 74 L84 88 M130 74 L116 88 M70 152 L84 138 M130 152 L116 138"/>' +
          '</g>' +
          '<circle cx="100" cy="112" r="36" stroke="#8b6cff" stroke-width="1.2" opacity=".8" stroke-dasharray="3 5"/>' +
          '<circle cx="100" cy="112" r="26" stroke="url(#psxF)" stroke-width="2"/>' +
          '<path d="M100 98 a9 9 0 0 1 5 16.5 L108 130 H92 L95 114.5 A9 9 0 0 1 100 98 Z" fill="url(#psxF)"/>' +
          '<g fill="#f6dca4"><circle cx="100" cy="54" r="2.4"/><circle cx="100" cy="182" r="2.4"/><circle cx="58" cy="112" r="2.4"/><circle cx="142" cy="112" r="2.4"/></g>' +
        '</svg></div>' +
        /* core glow, nearest the viewer */
        '<div class="psx-layer psx-l-core"><svg viewBox="0 0 200 240"><defs><radialGradient id="psxK"><stop offset="0" stop-color="#fff6dc" stop-opacity=".95"/>' +
          '<stop offset=".35" stop-color="#e8c07a" stop-opacity=".45"/><stop offset="1" stop-color="#8b6cff" stop-opacity="0"/></radialGradient></defs>' +
          '<circle class="psx-corepulse" cx="100" cy="112" r="34" fill="url(#psxK)"/></svg></div>' +
        '<div class="psx-ring r2"></div>' +
        '<span class="psx-chip c1"><b></b>Audit</span>' +
        '<span class="psx-chip c2"><b></b>Pentest</span>' +
        '<span class="psx-chip c3"><b></b>Response</span>' +
        '<span class="psx-chip c4"><b></b>Sentinel</span>' +
      '</div></div>';
  }
  function hexLattice() {
    var out = "", r = 12, w = r * Math.sqrt(3), x, y, row = 0, k, pts, a;
    for (y = 0; y < 250; y += r * 1.5, row++) {
      for (x = (row % 2) * (w / 2) - w; x < 220; x += w) {
        pts = [];
        for (k = 0; k < 6; k++) { a = Math.PI / 180 * (60 * k - 30); pts.push((x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1)); }
        out += '<polygon points="' + pts.join(" ") + '"/>';
      }
    }
    return out;
  }

  var ICONS = [
    '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M8.5 11h5M11 8.5v5"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 3v3M4.2 6.2l2.1 2.1M19.8 6.2l-2.1 2.1"/><path d="M6 20v-6a6 6 0 0112 0v6z"/><path d="M4 20h16"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="1"/></svg>'
  ];

  /* ------------------------------------------------------------------
     4. Page enhancement (idempotent; safe to call repeatedly)
     ------------------------------------------------------------------ */

  /* Falling hex/code streams (home hero) */
  function createRain(host, canvas) {
    var ctx = canvas.getContext("2d");
    var api = { canvas: canvas, stop: function(){}, resize: function(){} };
    if (!ctx) return api;
    var CH = "0123456789abcdef", TOK = ["0x","fn","::","=>","{}","&&","!=","//"];
    var dpr = 1, W = 0, H = 0, fs = 14, cols = [], handle = 0, alive = true, last = 0, visible = true;
    function size() {
      dpr = 1; /* perf: faint code rain does not need hi-dpi */
      var r = host.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fs = W < 700 ? 12 : 14;
      var n = Math.floor(W / (fs * 1.9));
      cols = [];
      for (var i = 0; i < n; i++) cols.push({ x: i * fs * 1.9 + fs * 0.5, y: Math.random() * H - H * 0.3, sp: 0.6 + Math.random() * 1.6, len: 12 + Math.floor(Math.random() * 22), gold: Math.random() < 0.18, glyphs: [] });
    }
    function glyph() { return Math.random() < 0.12 ? TOK[(Math.random() * TOK.length) | 0] : CH[(Math.random() * 16) | 0]; }
    function maskH(u) { return u < 0.38 ? 0.55 - (0.25 * u / 0.38) : u < 0.62 ? 0.3 + 0.55 * (u - 0.38) / 0.24 : 0.85 + 0.15 * (u - 0.62) / 0.38; }
    function maskV(v) { return v < 0.7 ? 1 : v > 1 ? 0 : (1 - v) / 0.3; }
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
          var a = (1 - k / c.len);
          if (k === 0) { ctx.fillStyle = c.gold ? "rgba(255,226,150," + 0.95 + ")" : "rgba(214,200,255,0.9)"; }
          else { ctx.shadowBlur = 0; ctx.fillStyle = c.gold ? "rgba(232,180,80," + (a * 0.8) + ")" : (k % 3 ? "rgba(139,108,255," + (a * 0.75) + ")" : "rgba(91,140,255," + (a * 0.7) + ")"); }
          ctx.globalAlpha = maskH(c.x / W) * maskV(gy / H); /* perf: CSS mask on the canvas baked into the draw */
          ctx.fillText(g, c.x, gy);
        }
        if (c.y - c.len * fs * 1.15 > H) { c.y = Math.random() * -H * 0.4; c.sp = 0.6 + Math.random() * 1.6; c.glyphs = []; }
      }
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    function loop(t) {
      if (!alive) return;
      handle = requestAnimationFrame(loop);
      if (last && t - last < 30) return;     /* perf: ~30fps */
      var dt = last ? Math.min(66, t - last) : 16; last = t;
      if (visible && !document.hidden) draw(dt / 16);
    }
    size();
    var io = null;
    if ("IntersectionObserver" in window) { io = new IntersectionObserver(function (e) { visible = e[0] && e[0].isIntersecting; }); io.observe(host); }
    if (reduced()) { for (var w = 0; w < cols.length; w++) cols[w].y = Math.random() * H; draw(0); }
    else handle = requestAnimationFrame(loop);
    api.resize = function () { size(); if (reduced()) draw(0); };
    api.stop = function () { alive = false; cancelAnimationFrame(handle); if (io) io.disconnect(); };
    return api;
  }

  var revealIO = null, statIO = null;

  function contentRoot() { return $("#content") || $("main") || document.body; }

  function enhanceHero() {
    var root = contentRoot();
    var h1 = $("h1", root) || $("h1.display");
    if (!h1) return;
    /* Home heroes are a <section>; inner pages use a full-width
       <header> inside #content (or article > header). Never fall
       back to the narrow max-w-3xl/6xl title wrapper — that boxed
       the FX and clipped the copy. Skip the sticky site nav. */
    var hero = h1.closest("section");
    if (!hero) {
      var pageHeader = h1.closest("header");
      if (pageHeader && !pageHeader.classList.contains("sticky") &&
          (pageHeader.closest("#content") || pageHeader.closest("main"))) {
        hero = pageHeader;
      } else {
        hero = h1.parentElement;
      }
    }
    if (!hero || hero === document.body) return;
    var isHome = !!$(".hero-grid", hero) || location.pathname === "/";
    addCls(hero, "psx-hero");
    S.heroEl = hero; watchHero(hero);
    if (!isHome) addCls(hero, "psx-hero-sub");

    /* FX stack: network canvas, perspective floor, beams, vignette */
    if (!$(".psx-hero-fx", hero)) {
      var fx = el("div", "psx-hero-fx");
      fx.setAttribute("aria-hidden", "true");
      fx.innerHTML = '<canvas class="psx-net"></canvas>' + (isHome ? '<canvas class="psx-rain"></canvas><div class="psx-floor"></div>' : "") +
        '<div class="psx-beams"><i></i><i></i><i></i></div><div class="psx-vignette"></div>';
      hero.insertBefore(fx, hero.firstChild);
    }
    var netCanvas = $(".psx-net", hero);
    if (netCanvas && (!S.net || S.net.canvas !== netCanvas)) {
      if (S.net) S.net.stop();
      S.net = createNetwork(hero, netCanvas);
    }
    var rainCanvas = $(".psx-rain", hero);
    if (rainCanvas && (!S.rain || S.rain.canvas !== rainCanvas)) {
      if (S.rain) S.rain.stop();
      S.rain = createRain(hero, rainCanvas);
    }

    /* Layout hooks */
    var copy = h1.parentElement && h1.parentElement !== hero ? h1.parentElement : null;
    var inner = copy ? copy.parentElement : null;
    if (inner && inner !== hero && hero.contains(inner)) addCls(inner, "psx-hero-inner");
    if (copy) addCls(copy, "psx-hero-copy");
    var aside = $("aside", hero);
    if (aside && isHome) { addCls(aside, "psx-rail"); addCls(aside, "psx-glass"); }

    /* Focal element (home hero only) */
    if (isHome && inner && !$(".psx-focal", inner)) {
      var focal = el("div", "psx-focal", focalMarkup());
      focal.setAttribute("aria-hidden", "true");
      inner.appendChild(focal);
    }

    /* Trust micro-row under CTAs (copy describes the existing services only) */
    if (isHome && copy && !$(".psx-trust", copy)) {
      var trust = el("div", "psx-trust", "<span>Smart contracts</span><span>Web3 &amp; web2 pentests</span><span>Incident response</span><span>Bounty readiness</span>");
      trust.setAttribute("aria-hidden", "true");
      copy.appendChild(trust);
    }

    /* Kinetic headline: split words, keep original nodes for restore */
    if (!h1.hasAttribute("data-psx-split")) {
      var text = h1.textContent || "";
      var words = text.trim().split(/\s+/);
      if (words.length && words.length < 30) {
        var originals = Array.prototype.slice.call(h1.childNodes);
        var frag = document.createDocumentFragment();
        var N = words.length;
        words.forEach(function (w, i) {
          var s = document.createElement("span");
          s.className = "psx-w";
          s.textContent = w + (i < N - 1 ? " " : "");
          s.style.setProperty("--psx-i", i);
          s.style.setProperty("--psx-bw", (N * 100) + "%");
          s.style.setProperty("--psx-bx", (N > 1 ? (i / (N - 1)) * 100 : 0) + "%");
          frag.appendChild(s);
        });
        h1.setAttribute("aria-label", text.trim());
        h1.setAttribute("data-psx-split", "");
        h1.textContent = "";
        h1.appendChild(frag);
        S.restores.push(function () {
          if (!h1.isConnected) return;
          while (h1.firstChild) h1.removeChild(h1.firstChild);
          originals.forEach(function (n) { h1.appendChild(n); });
          h1.removeAttribute("aria-label"); h1.removeAttribute("data-psx-split");
        });
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          addCls(h1, "psx-in"); addCls(hero, "psx-enter");
        }); });
      }
    }
  }

  function enhanceSections() {
    var root = contentRoot();
    var secs = $$(":scope > section", root);
    if (!secs.length) secs = $$("section", root);
    secs.forEach(function (sec, i) {
      if (sec.classList.contains("psx-hero")) return;
      addCls(sec, "psx-sec");
      addCls(sec, i % 2 ? "psx-bloom-r" : "psx-bloom-l");
    });

    /* Stats band */
    var statRe = /^\$?\d[\d,.]*\s*[KMB]?\+?$/;
    $$("p, span, strong, dd", root).forEach(function (p) {
      if (p.children.length || p.closest(".psx-hero-copy")) return;
      var t = (p.textContent || "").trim();
      if (!statRe.test(t) || !/[$+KMB]/.test(t) || p.classList.contains("psx-stat")) return;
      if (p.closest(".psx-hero, li, article, svg")) return;
      addCls(p, "psx-stat");
      var sec = p.closest("section");
      if (sec) addCls(sec, "psx-stats");
    });

    /* Service rows → glass cards (articles laid out as grid rows) */
    $$("article", root).forEach(function (a) {
      var parent = a.parentElement;
      if (!parent) return;
      var sibs = $$(":scope > article", parent);
      if (a.querySelector(".mark")) { addCls(a, "psx-glass"); addCls(a, "psx-work"); return; }
      if (sibs.length >= 2 && a.classList.contains("grid") && a.querySelector("h3")) {
        addCls(parent, "psx-svc-grid");
        addCls(a, "psx-svc"); addCls(a, "psx-glass");
        var num = a.firstElementChild;
        if (num && num.matches("p.font-mono") && !$(".psx-ico", a)) {
          var top = el("div", "psx-svc-top");
          var ico = el("span", "psx-ico", ICONS[sibs.indexOf(a) % ICONS.length]);
          ico.setAttribute("aria-hidden", "true");
          top.appendChild(ico);
          a.insertBefore(top, a.firstChild);
        }
      }
    });

    /* Panels everywhere → glass */
    $$(".panel", root).forEach(function (p) { addCls(p, "psx-glass"); });

    /* Divided tile lists ("Also offered") */
    $$("ul.bg-line, ul.gap-px", root).forEach(function (ul) {
      addCls(ul, "psx-tiles");
      $$(":scope > li", ul).forEach(function (li) { addCls(li, "psx-glass"); });
    });

    /* Team initials */
    $$("li.panel > p.font-mono:first-child", root).forEach(function (p) {
      if ((p.textContent || "").trim().length <= 3) addCls(p, "psx-team-ini");
    });

    /* Sentinel radar ornament */
    var sentinel = $("#sentinel", root);
    if (sentinel) {
      var col = $("h2", sentinel) && $("h2", sentinel).parentElement;
      if (col && !$(".psx-radar", col)) {
        var radar = el("div", "psx-radar", "<i></i><i></i><i></i>");
        radar.setAttribute("aria-hidden", "true");
        col.appendChild(radar);
      }
    }

    /* Closing CTA = last section with an h2 + primary button and no cards */
    var last = secs[secs.length - 1];
    if (last && !last.classList.contains("psx-hero") && $(".btn-primary", last) && $("h2", last) && !$(".panel, article", last)) {
      addCls(last, "psx-cta");
    }
  }

  /* Scroll reveal with per-group stagger */
  function setupReveal() {
    var root = contentRoot();
    var targets = $$(".psx-sec .kicker, .psx-sec h2, .psx-sec h2 + p, .psx-sec .text-lg, .psx-glass, .psx-stat, .psx-stats .text-accent, .psx-radar", root)
      .filter(function (n) { return !n.closest(".psx-hero") && !n.classList.contains("psx-rv"); });
    if (!targets.length) return;
    if (reduced() || !("IntersectionObserver" in window)) return;
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var n = e.target;
          addCls(n, "psx-vis");
          revealIO.unobserve(n);
          later(function () { addCls(n, "psx-settled"); n.style.removeProperty("--psx-d"); }, 1400);
        });
      }, { threshold: 0.08, rootMargin: "0px" });
      S.observers.push(revealIO);
    }
    targets.forEach(function (n) {
      var parent = n.parentElement, idx = 0;
      if (parent) idx = Array.prototype.indexOf.call(parent.children, n);
      setVar(n, "--psx-d", Math.min(idx, 6) * 90 + "ms");
      addCls(n, "psx-rv");
      revealIO.observe(n);
    });
  }

  /* Count-up: mutate the existing text node's value (keeps React's node) */
  function setupCounters() {
    $$(".psx-stat", contentRoot()).forEach(function (p) {
      if (p.hasAttribute("data-psx-count")) return;
      var tn = p.firstChild;
      if (!tn || tn.nodeType !== 3) return;
      var orig = tn.nodeValue;
      var m = orig.trim().match(/^(\$?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
      if (!m) return;
      p.setAttribute("data-psx-count", "");
      S.restores.push(function () { tn.nodeValue = orig; p.removeAttribute("data-psx-count"); });
      if (reduced() || !("IntersectionObserver" in window)) return;
      var target = parseFloat(m[2].replace(/,/g, "")), dec = (m[2].split(".")[1] || "").length;
      tn.nodeValue = m[1] + (0).toFixed(dec) + m[3];
      var run = function () {
        var t0 = performance.now(), D = 1800;
        var step = function (now) {
          if (!S.on || !tn.isConnected) return;
          var k = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - k, 4);
          var v = target * e;
          tn.nodeValue = m[1] + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US")) + m[3];
          if (k < 1) requestAnimationFrame(step); else tn.nodeValue = orig;
        };
        requestAnimationFrame(step);
      };
      if (!statIO) {
        statIO = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { statIO.unobserve(e.target); if (e.target.__psxRun) e.target.__psxRun(); } });
        }, { threshold: 0.4 });
        S.observers.push(statIO);
      }
      p.__psxRun = run;
      statIO.observe(p);
    });
  }

  /* Tilt + cursor glow on glass cards (per-card, once) */
  function setupTilt() {
    if (reduced()) return;
    var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    $$(".psx-glass").forEach(function (c) {
      if (c.__psxTilt) return;
      c.__psxTilt = true;
      var big = c.classList.contains("psx-rail");
      var max = big ? 2 : 7;
      var move = function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--psx-gx", (x * 100).toFixed(1) + "%");
        c.style.setProperty("--psx-gy", (y * 100).toFixed(1) + "%");
        if (fine) {
          c.classList.add("psx-tilting");
          c.style.setProperty("--psx-ry", ((x - 0.5) * max * 2).toFixed(2) + "deg");
          c.style.setProperty("--psx-rx", ((0.5 - y) * max * 2).toFixed(2) + "deg");
        }
      };
      var leave = function () {
        c.classList.remove("psx-tilting");
        c.style.removeProperty("--psx-rx"); c.style.removeProperty("--psx-ry");
      };
      on(c, "pointermove", move, { passive: true });
      on(c, "pointerleave", leave);
      S.restores.push(function () {
        c.__psxTilt = false; c.classList.remove("psx-tilting");
        ["--psx-gx", "--psx-gy", "--psx-rx", "--psx-ry"].forEach(function (k) { c.style.removeProperty(k); });
      });
    });
  }

  /* Magnetic buttons (one global pointer handler) */
  function setupMagnets() {
    if (reduced()) return;
    $$(".btn-primary, .btn-ghost").forEach(function (b) {
      if (b.__psxMag || b.offsetParent === null) return;
      b.__psxMag = true;
      S.magnets.push(b);
      if (b.classList.contains("btn-primary") && !$(".psx-arrow", b) && !b.closest("header")) {
        var ar = el("span", "psx-arrow", "&rarr;");
        ar.setAttribute("aria-hidden", "true");
        b.appendChild(ar);
      }
    });
  }
  var magPending = false, lastPtr = null;
  function onPointer(e) {
    lastPtr = e;
    if (magPending) return;
    magPending = true;
    S.raf.mag = requestAnimationFrame(function () {
      magPending = false;
      var ev = lastPtr; if (!ev) return;
      /* global pointer → hero parallax + nebula drift */
      var px = (ev.clientX / window.innerWidth) * 2 - 1, py = (ev.clientY / window.innerHeight) * 2 - 1;
      if (!reduced() && S.heroEl && S.heroVisible) { /* perf: set on the hero (not <html>) so only its subtree restyles, and only while it is on screen */ S.heroEl.style.setProperty("--psx-px", px.toFixed(3)); S.heroEl.style.setProperty("--psx-py", py.toFixed(3)); }
      if (S.bg) S.bg.mouse = [px, py];
      if (reduced()) return;
      S.magnets = S.magnets.filter(function (b) { return b.isConnected; });
      S.magnets.forEach(function (b) {
        var r = b.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = ev.clientX - cx, dy = ev.clientY - cy;
        var reach = Math.max(r.width, r.height) * 0.9 + 40;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < reach) {
          var f = (1 - d / reach) * 0.35;
          b.style.setProperty("--psx-mx", (dx * f).toFixed(1) + "px");
          b.style.setProperty("--psx-my", (dy * f).toFixed(1) + "px");
        } else if (b.style.getPropertyValue("--psx-mx")) {
          b.style.removeProperty("--psx-mx"); b.style.removeProperty("--psx-my");
        }
      });
    });
  }

  /* Scroll: hero parallax progress, header state, nebula scroll uniform */
  var scrollPending = false;
  function onScroll() {
    if (scrollPending) return;
    scrollPending = true;
    S.raf.scroll = requestAnimationFrame(function () {
      scrollPending = false;
      var y = window.scrollY || window.pageYOffset || 0, vh = window.innerHeight || 1;
      if (y > 12) ROOT.classList.add("psx-scrolled"); else ROOT.classList.remove("psx-scrolled");
      if (S.bg) S.bg.scroll = y / vh;
      if (reduced()) return;
      var sy = clamp(y / vh, 0, 1).toFixed(3);
      if (S.heroEl && sy !== S.lastSy) { S.lastSy = sy; S.heroEl.style.setProperty("--psx-sy", sy); } /* perf: scoped to hero, only when changed */
    });
  }
  function onResize() {
    if (S.net) S.net.resize();
    if (S.rain) S.rain.resize();
    if (S.bg && S.bg.resize) S.bg.resize();
  }

  /* Insert a Hackenomics link after Sentinel in the primary nav
     (desktop + mobile dialog). /hacks is a static nginx page, not
     a Next route, so it is not in the built nav. Idempotent, marked
     data-psx-inj so teardown removes it, and only called from
     enhance() after the post-hydration boot. */
  /* Insert a Hackenomics link after Sentinel, then a Research link
     after Hackenomics, in the primary nav (desktop header + mobile
     dialog). Both are static nginx pages, not Next routes, so they
     are not in the built nav. Idempotent, marked data-psx-inj so
     teardown removes them, and only called from enhance() after the
     post-hydration boot. Also adds a Research link to the footer
     "Security practice" column (post-hydration, idempotent). */
  function enhanceNav() {
    var href = "/hackenomics";
    function txt(n) { return (n.textContent || "").replace(/\s+/g, " ").trim(); }
    function findLink(nav, label, re) {
      var links = nav.querySelectorAll("a[href]");
      for (var i = 0; i < links.length; i++) {
        var h = links[i].getAttribute("href") || "";
        if (txt(links[i]) === label || re.test(h)) return links[i];
      }
      return null;
    }
    function inject(nav) {
      if (!nav) return;
      var hk = nav.querySelector('a[href="/hackenomics"], a[href="https://perseus.ltd/hackenomics"], a[href="/hacks"]');
      if (!hk) {
        var sentinel = findLink(nav, "Sentinel", /\/sentinel\/?$/);
        if (!sentinel || !sentinel.parentNode) return;
        hk = el("a", sentinel.className || "nav-link");
        hk.href = href;
        hk.textContent = "Hackenomics";
        var p0 = location.pathname || "";
        if (p0 === "/hackenomics" || p0.indexOf("/hackenomics/") === 0 || p0 === "/hacks") {
          hk.setAttribute("aria-current", "page");
          if ((" " + hk.className + " ").indexOf(" nav-link ") !== -1) addCls(hk, "nav-link-active");
        }
        sentinel.parentNode.insertBefore(hk, sentinel.nextSibling);
      }
      if (nav.querySelector('a[href="/research"], a[href="https://perseus.ltd/research"], a[href^="/research/"]')) return;
      if (!hk.parentNode) return;
      var a = el("a", hk.className || "nav-link");
      a.href = "/research";
      a.textContent = "Research";
      var path = location.pathname || "";
      if (path === "/research" || path.indexOf("/research/") === 0) {
        a.setAttribute("aria-current", "page");
        if ((" " + a.className + " ").indexOf(" nav-link ") !== -1) addCls(a, "nav-link-active");
      }
      hk.parentNode.insertBefore(a, hk.nextSibling);
    }
    var header = $("header.sticky");
    if (header) inject($("nav", header));
    var dialog = document.getElementById("nav-dialog");
    if (dialog) inject($("nav", dialog));
  }

  function enhanceFooter() {
    var footers = document.querySelectorAll("footer");
    for (var f = 0; f < footers.length; f++) {
      var footer = footers[f];
      if (footer.querySelector('a[href="/research"], a[href^="/research/"]')) continue;
      var heads = footer.querySelectorAll("h2, h3, h4");
      var col = null;
      for (var i = 0; i < heads.length; i++) {
        var t = (heads[i].textContent || "").replace(/\s+/g, " ").trim();
        if (t === "Security practice") { col = heads[i].parentNode; break; }
      }
      if (!col) continue;
      var ul = col.querySelector("ul");
      if (!ul) continue;
      var sample = ul.querySelector("li a");
      var li = document.createElement("li");
      li.setAttribute("data-psx-inj", "");
      var a = document.createElement("a");
      if (sample && sample.className) a.className = sample.className;
      a.href = "/research";
      a.textContent = "Research";
      li.appendChild(a);
      ul.appendChild(li);
    }
  }

  function enhance() {
    if (!S.on || !document.body) return;
    S.enhancing = true;
    safe(enhanceNav);
    safe(enhanceFooter);
    safe(enhanceHero);
    safe(enhanceSections);
    safe(setupReveal);
    safe(setupCounters);
    safe(setupTilt);
    safe(setupMagnets);
    safe(onScroll);
    S.enhancing = false;
    if (mo) mo.takeRecords();
  }

  /* Re-run enhancements when Next.js swaps page content */
  var mo = null, moTimer = 0;
  function watchDom() {
    if (mo || !("MutationObserver" in window)) return;
    mo = new MutationObserver(function (recs) {
      if (S.enhancing || !S.on) return;
      var relevant = recs.some(function (r) {
        for (var i = 0; i < r.addedNodes.length; i++) {
          var n = r.addedNodes[i];
          if (n.nodeType === 1 && !n.hasAttribute("data-psx-inj") && !n.hasAttribute("data-psx-toggle")) return true;
        }
        return false;
      });
      if (!relevant) return;
      clearTimeout(moTimer);
      moTimer = setTimeout(enhance, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------
     5. Activate / tear down
     ------------------------------------------------------------------ */
  function activate() {
    ensureCss();
    ROOT.classList.add(ON_CLASS);
    if (!document.body) return;
    if (!S.bg) safe(function () { S.bg = createBackground(); });
    on(window, "pointermove", onPointer, { passive: true });
    on(window, "scroll", onScroll, { passive: true });
    on(window, "resize", onResize, { passive: true });
    watchDom();
    enhance();
  }

  function teardown() {
    ROOT.classList.remove(ON_CLASS);
    ROOT.classList.remove("psx-scrolled");
    ["--psx-px", "--psx-py", "--psx-sy"].forEach(function (k) { ROOT.style.removeProperty(k); if (S.heroEl) S.heroEl.style.removeProperty(k); });
    S.lastSy = null;
    if (mo) { mo.disconnect(); mo = null; }
    clearTimeout(moTimer);
    S.timers.forEach(clearTimeout); S.timers = [];
    Object.keys(S.raf).forEach(function (k) { cancelAnimationFrame(S.raf[k]); }); S.raf = {};
    magPending = scrollPending = false;
    S.listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); }); S.listeners = [];
    S.observers.forEach(function (o) { o.disconnect(); }); S.observers = [];
    revealIO = statIO = null;
    if (S.net) { S.net.stop(); S.net = null; }
    if (S.rain) { S.rain.stop(); S.rain = null; }
    if (S.bg) { if (S.bg.stop) S.bg.stop(); S.bg = null; }
    S.restores.slice().reverse().forEach(function (fn) { safe(fn); }); S.restores = [];
    S.magnets.forEach(function (b) { b.__psxMag = false; b.style.removeProperty("--psx-mx"); b.style.removeProperty("--psx-my"); }); S.magnets = [];
    S.styled.forEach(function (p) { p[0].style.removeProperty(p[1]); }); S.styled = [];
    S.classed.forEach(function (p) { p[0].classList.remove(p[1]); }); S.classed = [];
    $$(".psx-in, .psx-enter, .psx-vis, .psx-settled, .psx-tilting").forEach(function (n) {
      n.classList.remove("psx-in", "psx-enter", "psx-vis", "psx-settled", "psx-tilting");
    });
    $$("[data-psx-inj]").forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    $$("[data-psx-count]").forEach(function (n) { n.removeAttribute("data-psx-count"); delete n.__psxRun; });
  }

  function setState(next) {
    if (next === S.on) { syncToggle(); return; }
    S.on = next;
    if (next) activate(); else teardown();
    syncToggle();
  }

  /* Live reaction to a reduced-motion preference change: rebuild */
  if (mqReduce) {
    var onMq = function () { if (S.on) { teardown(); S.on = false; setState(true); } };
    if (mqReduce.addEventListener) mqReduce.addEventListener("change", onMq);
    else if (mqReduce.addListener) mqReduce.addListener(onMq);
  }

  /* ------------------------------------------------------------------
     6. Boot. Class + CSS go on immediately (no flash of old styling);
        DOM work waits for load so React hydration is never disturbed.
     ------------------------------------------------------------------ */
  var want = initialOn();
  if (want) { ensureCss(); ROOT.classList.add(ON_CLASS); }
  var booted = false;
  function boot() {
    if (booted) return; booted = true;
    setTimeout(function () {
      /* ensureToggle(); Preview pill hidden in production */
      S.on = false;
      setState(want);
    }, 20);
  }
  /* Start as soon as React has hydrated the hero (fiber attached), never before. */
  function hydrated() {
    var h = document.querySelector("h1");
    if (!h) return false;
    for (var k in h) { if (k.indexOf("__reactFiber") === 0) return true; }
    return false;
  }
  if (document.readyState === "complete") boot();
  else {
    window.addEventListener("load", boot, { once: true });
    (function poll(n) {
      if (booted) return;
      if (hydrated()) { setTimeout(boot, 120); return; }
      if (n < 120) setTimeout(function () { poll(n + 1); }, 50);
    })(0);
  }
})();

;/* constellation background for Next pages (canvas.rain inside .ap-head): load /preview/constellation.js only AFTER React has hydrated (inserting the SVG earlier causes a hydration error, React #418),
     and again after client-side navigation. Also fixes .px .ap-head>*:not(canvas){position:relative} turning the SVG into a block that pushes the hero content down. Added 2026-12-11. */
(function () {
  var SRC = "/preview/constellation.js?v=1";
  function css() {
    if (document.getElementById("pc-next-fix")) return;
    var s = document.createElement("style"); s.id = "pc-next-fix";
    s.textContent = ".px .ap-head>.pc-sky{position:absolute;z-index:0}";
    document.head.appendChild(s);
  }
  function need() {
    var cs = document.querySelectorAll("canvas.rain");
    for (var i = 0; i < cs.length; i++) { var h = cs[i].parentElement; if (h && !h.querySelector(".pc-sky")) return true; }
    return false;
  }
  var busy = false, timer = 0;
  function load() {
    if (busy || !need()) return;
    busy = true; css();
    var s = document.createElement("script"); s.src = SRC;
    var done = function () { busy = false; if (s.parentNode) s.parentNode.removeChild(s); };
    s.onload = done; s.onerror = done;
    document.body.appendChild(s);
  }
  function hydrated() {
    var h = document.querySelector("h1");
    if (!h) return false;
    for (var k in h) { if (k.indexOf("__reactFiber") === 0) return true; }
    return false;
  }
  function start() {
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(load, 300); }).observe(document.body, { childList: true, subtree: true });
    setTimeout(load, 300);
  }
  function whenReady() {
    var n = 0;
    (function poll() { if (hydrated() || n++ > 100) { setTimeout(start, 300); return; } setTimeout(poll, 50); })();
  }
  if (document.readyState === "complete") whenReady(); else window.addEventListener("load", whenReady, { once: true });
})();

