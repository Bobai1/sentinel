import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { mountSpider } from "./spider.js";
import { mountWeb } from "./web.js";

gsap.registerPlugin(ScrollTrigger);

const reduced = document.documentElement.classList.contains("reduced");
const web = mountWeb(document.querySelector("#web"));
const spider = mountSpider(document.querySelector("#crawler"));

const motion = { pose: 0, zoom: 0.82 };

function renderMotion() {
  spider.pose(motion.pose);
  web.setZoom(motion.zoom);
}

renderMotion();

if (reduced) {
  spider.pose(0);
  web.setZoom(0.9);
} else {
  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  const hero = document.querySelector(".hero-copy");
  const origin = document.querySelector(".origin-copy");
  const hint = document.querySelector(".scroll-hint");
  const label01 = document.querySelector(".label-01");
  const label02 = document.querySelector(".label-02");
  const tremor = document.querySelector("#web .tremor");

  gsap.set(origin, { autoAlpha: 0, y: 36 });
  gsap.set(label02, { autoAlpha: 0 });

  const timeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#story",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.45,
    },
  });

  timeline.to(motion, { pose: 1, zoom: 1.78, duration: 1, onUpdate: renderMotion }, 0);
  timeline.to("#crawler", { scale: 0.5, yPercent: -14, duration: 1, transformOrigin: "50% 46%" }, 0);
  timeline.to(spider.mech, { opacity: 0.8, duration: 0.45 }, 0.5);
  timeline.to(hero, { autoAlpha: 0, y: -32, duration: 0.38 }, 0.22);
  timeline.to(hint, { autoAlpha: 0, duration: 0.2 }, 0.05);
  timeline.to(label01, { autoAlpha: 0, duration: 0.18 }, 0.38);
  timeline.to(label02, { autoAlpha: 1, duration: 0.22 }, 0.5);
  timeline.to(origin, { autoAlpha: 1, y: 0, duration: 0.42 }, 0.52);
  if (tremor) timeline.to(tremor, { opacity: 1, duration: 0.35 }, 0.6);

  const frame = new URLSearchParams(location.search).get("frame");
  if (frame === "origin") {
    const seek = () => {
      ScrollTrigger.refresh();
      const trigger = timeline.scrollTrigger;
      if (!trigger) return;
      lenis.scrollTo(trigger.end, { immediate: true, force: true });
      ScrollTrigger.update();
    };
    requestAnimationFrame(seek);
    window.addEventListener("load", seek, { once: true });
  }
}
