import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { mountRegister } from "./register.js";

gsap.registerPlugin(ScrollTrigger);

const reduced = document.documentElement.classList.contains("reduced");
const mark = document.querySelector("#mark");
const photo = document.querySelector("#origin-photo");
const field = document.querySelector("#field");
const track = document.querySelector("#field-track");
const viewport = document.querySelector("#field-viewport");

mountRegister();

const topbar = document.querySelector("#top");
function syncHeader() {
  const hero = document.querySelector(".hero");
  if (!hero || !topbar) return;
  topbar.classList.toggle("on-paper", hero.getBoundingClientRect().bottom < 72);
}
window.addEventListener("scroll", syncHeader, { passive: true });
syncHeader();

function place(x, y, scale, paper) {
  gsap.set(mark, { x, y, scale });
  mark.classList.toggle("on-paper", paper);
}

function heroSpot() {
  const photo = document.querySelector(".hero-photo");
  const box = photo.getBoundingClientRect();
  if (window.innerWidth < 901) {
    return { x: Math.max(12, box.right - 86), y: Math.max(12, box.top + 10), scale: 0.55 };
  }
  return { x: Math.max(24, box.left - 110), y: window.innerHeight * 0.36, scale: 0.9 };
}

function cornerSpot(scale) {
  const width = window.innerWidth;
  if (width < 901) return { x: 16, y: 168, scale: 0.4 };
  return { x: width - 108, y: 156, scale };
}

let lenis = null;

function scrollToId(id, immediate) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  if (lenis && !reduced) lenis.scrollTo(top, { immediate: !!immediate, force: true });
  else window.scrollTo(0, top);
}

if (reduced) {
  const spot = heroSpot();
  place(spot.x, spot.y, spot.scale, false);
} else {
  lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const spot = heroSpot();
  place(spot.x, spot.y, spot.scale, false);

  const heroMotion = { shift: 0 };
  gsap.to(heroMotion, {
    shift: 1,
    ease: "none",
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
    },
    onUpdate: () => {
      const base = heroSpot();
      place(base.x, base.y - heroMotion.shift * 36, base.scale, false);
    },
  });

  if (photo) {
    gsap.fromTo(
      photo,
      { yPercent: -8 },
      {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: "#origin",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  const chapters = [
    ["#offer", 0.42],
    ["#origin", 0.48],
    ["#register", 0.4],
  ];
  for (const [selector, scale] of chapters) {
    const section = document.querySelector(selector);
    if (!section) continue;
    ScrollTrigger.create({
      trigger: section,
      start: "top 70%",
      end: "bottom 30%",
      onToggle: (self) => {
        if (!self.isActive) return;
        const next = cornerSpot(scale);
        gsap.to(mark, {
          x: next.x,
          y: next.y,
          scale: next.scale,
          duration: 0.7,
          ease: "power2.out",
          overwrite: "auto",
          onStart: () => mark.classList.add("on-paper"),
        });
      },
    });
  }

  const wideField = () => window.matchMedia("(min-width: 901px)").matches;

  function fieldDistance() {
    if (!wideField()) return 0;
    return Math.max(0, track.scrollWidth - viewport.clientWidth);
  }

  function sizeField() {
    if (!wideField()) {
      field.style.height = "auto";
      gsap.set(track, { x: 0 });
      return;
    }
    const distance = fieldDistance();
    field.style.height = `${window.innerHeight + distance}px`;
  }

  sizeField();
  window.addEventListener("resize", () => {
    sizeField();
    ScrollTrigger.refresh();
  });

  ScrollTrigger.create({
    trigger: field,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onToggle: (self) => {
      if (self.isActive) mark.classList.add("on-paper");
    },
    onUpdate: (self) => {
      const distance = fieldDistance();
      const start = field.offsetTop;
      const span = Math.max(1, field.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, (window.scrollY - start) / span));
      gsap.set(track, { x: -distance * progress });
      if (!self.isActive) return;
      const x = 36 + (window.innerWidth - 160) * self.progress;
      gsap.set(mark, { x, y: 118, scale: 0.46 });
    },
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href").slice(1);
      if (!document.getElementById(id)) return;
      event.preventDefault();
      scrollToId(id, false);
    });
  });
}

const frame = new URLSearchParams(location.search).get("at");
if (frame) {
  window.addEventListener("load", () => {
    ScrollTrigger.refresh();
    scrollToId(frame, true);
  });
}
