"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

function prefersReduced(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Scroll reveal and pointer spotlight for every `.reveal` / `.spot` element on the page. */
export function PageFx() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.classList.add("js");
    const reduced = prefersReduced();
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".px .reveal"));
    // stagger among siblings in the same grid
    const seen = new Map<Element, number>();
    for (const n of nodes) {
      const p = n.parentElement;
      if (!p) continue;
      const i = seen.get(p) ?? 0;
      n.style.setProperty("--si", String(Math.min(i, 8)));
      seen.set(p, i + 1);
    }
    let io: IntersectionObserver | null = null;
    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("in"));
    } else {
      io = new IntersectionObserver(
        (es) => {
          for (const e of es) {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io?.unobserve(e.target);
            }
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
      );
      nodes.forEach((n) => io!.observe(n));
    }

    // pointer spotlight on cards
    const canHover = window.matchMedia?.("(hover:hover)").matches;
    let onMove: ((e: PointerEvent) => void) | null = null;
    if (canHover && !reduced) {
      document.querySelectorAll<HTMLElement>(".px .kpi,.px .cap,.px .plan,.px .pn").forEach((n) => n.classList.add("spot"));
      let queued = false;
      let target: HTMLElement | null = null;
      let x = 0;
      let y = 0;
      onMove = (e: PointerEvent) => {
        const t = (e.target as Element | null)?.closest?.(".spot") as HTMLElement | null;
        if (!t) return;
        target = t;
        x = e.clientX;
        y = e.clientY;
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          if (!target) return;
          const r = target.getBoundingClientRect();
          target.style.setProperty("--mx", x - r.left + "px");
          target.style.setProperty("--my", y - r.top + "px");
        });
      };
      document.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      io?.disconnect();
      if (onMove) document.removeEventListener("pointermove", onMove);
    };
  }, [pathname]);
  return null;
}

/** Number that counts up on first view and eases to new values when the data changes. */
export function Count({ value, className }: { value: number; className?: string }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  const started = useRef(false);
  const host = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (prefersReduced()) {
      setShown(value);
      from.current = value;
      return;
    }
    let raf = 0;
    let cancelled = false;
    const run = () => {
      const start = from.current;
      const delta = value - start;
      const t0 = performance.now();
      const dur = started.current ? 500 : 1200;
      started.current = true;
      const step = (t: number) => {
        if (cancelled) return;
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        const v = Math.round(start + delta * e);
        setShown(v);
        from.current = v;
        if (k < 1) raf = requestAnimationFrame(step);
        else {
          from.current = value;
          setShown(value);
        }
      };
      raf = requestAnimationFrame(step);
    };
    if (!started.current && host.current && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        if (es[0]?.isIntersecting) {
          io.disconnect();
          run();
        }
      });
      io.observe(host.current);
      return () => {
        cancelled = true;
        io.disconnect();
        cancelAnimationFrame(raf);
      };
    }
    run();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <b className={className} ref={(el) => { host.current = el; }}>
      {shown.toLocaleString("en-US")}
    </b>
  );
}

/** Falling-code background, same renderer as the homepage hero. Fills its positioned parent. */
export function Rain() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current;
    const host = cv?.parentElement;
    if (!cv || !host) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduced = prefersReduced();
    const CH = "0123456789abcdef";
    const TOK = ["0x", "fn", "::", "=>", "{}", "&&", "!=", "//"];
    type Col = { x: number; y: number; sp: number; len: number; gold: boolean; glyphs: string[] };
    let W = 1;
    let H = 1;
    let fs = 14;
    let cols: Col[] = [];
    let handle = 0;
    let last = 0;
    let visible = true;
    const glyph = () => (Math.random() < 0.12 ? TOK[(Math.random() * TOK.length) | 0] : CH[(Math.random() * 16) | 0]);
    const maskV = (v: number) => (v < 0.75 ? 1 : v > 1 ? 0 : (1 - v) / 0.25);
    const size = () => {
      const r = host.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      cv.width = W;
      cv.height = H;
      fs = W < 700 ? 12 : 14;
      const n = Math.floor(W / (fs * 1.9));
      cols = [];
      for (let i = 0; i < n; i++) {
        cols.push({ x: i * fs * 1.9 + fs * 0.5, y: Math.random() * H - H * 0.3, sp: 0.6 + Math.random() * 1.6, len: 12 + Math.floor(Math.random() * 22), gold: Math.random() < 0.12, glyphs: [] });
      }
    };
    const draw = (step: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.font = "500 " + fs + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      for (const c of cols) {
        if (step) {
          c.y += c.sp * step;
          if (Math.random() < 0.08) c.glyphs[(Math.random() * c.len) | 0] = glyph();
        }
        for (let k = 0; k < c.len; k++) {
          const gy = c.y - k * fs * 1.15;
          if (gy < -fs || gy > H + fs) continue;
          const g = c.glyphs[k] || (c.glyphs[k] = glyph());
          const a = 1 - k / c.len;
          if (k === 0) ctx.fillStyle = c.gold ? "rgba(255,226,150,0.95)" : "rgba(197,212,255,0.9)";
          else ctx.fillStyle = c.gold ? "rgba(231,196,138," + a * 0.7 + ")" : k % 3 ? "rgba(91,140,255," + a * 0.7 + ")" : "rgba(44,98,224," + a * 0.8 + ")";
          ctx.globalAlpha = maskV(gy / H);
          ctx.fillText(g, c.x, gy);
        }
        if (c.y - c.len * fs * 1.15 > H) {
          c.y = Math.random() * -H * 0.4;
          c.sp = 0.6 + Math.random() * 1.6;
          c.glyphs = [];
        }
      }
      ctx.globalAlpha = 1;
    };
    const loop = (t: number) => {
      handle = requestAnimationFrame(loop);
      if (last && t - last < 30) return;
      const dt = last ? Math.min(66, t - last) : 16;
      last = t;
      if (visible && !document.hidden) draw(dt / 16);
    };
    size();
    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((e) => {
        visible = !!e[0]?.isIntersecting;
        if (!visible) {
          cancelAnimationFrame(handle);
          handle = 0;
          last = 0;
        } else if (!handle && !reduced) handle = requestAnimationFrame(loop);
      });
      io.observe(host);
    }
    let rt: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        size();
        if (reduced) draw(0);
      }, 150);
    };
    window.addEventListener("resize", onResize, { passive: true });
    if (reduced) {
      for (const c of cols) c.y = Math.random() * H;
      draw(0);
    } else handle = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(handle);
      clearTimeout(rt);
      io?.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return <canvas ref={canvas} className="rain" aria-hidden="true" />;
}
