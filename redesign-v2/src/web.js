const NS = "http://www.w3.org/2000/svg";

function el(name, attrs = {}) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

/** Faint network web. Spokes and rings, scaled later with an SVG transform. */
export function mountWeb(svg) {
  const root = el("g", { id: "web-root" });
  svg.appendChild(root);

  const cx = 960;
  const cy = 540;
  const rings = [150, 280, 430, 600, 790];
  const counts = [10, 14, 18, 24, 28];

  const spokes = el("g", { class: "spokes" });
  const spokeCount = 12;
  for (let i = 0; i < spokeCount; i += 1) {
    const a = (i / spokeCount) * Math.PI * 2 - Math.PI / 2;
    spokes.appendChild(
      el("line", {
        x1: (cx + Math.cos(a) * 70).toFixed(1),
        y1: (cy + Math.sin(a) * 70).toFixed(1),
        x2: (cx + Math.cos(a) * 860).toFixed(1),
        y2: (cy + Math.sin(a) * 860).toFixed(1),
      }),
    );
  }
  root.appendChild(spokes);

  rings.forEach((radius, ringIndex) => {
    const count = counts[ringIndex];
    const ring = el("g", { class: "ring", "data-ring": String(ringIndex) });
    const points = [];
    for (let i = 0; i < count; i += 1) {
      const turn = ringIndex * 0.09;
      const a = (i / count) * Math.PI * 2 - Math.PI / 2 + turn;
      points.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
    }
    for (let i = 0; i < points.length; i += 1) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      ring.appendChild(
        el("line", {
          x1: x1.toFixed(1),
          y1: y1.toFixed(1),
          x2: x2.toFixed(1),
          y2: y2.toFixed(1),
        }),
      );
    }
    points.forEach(([x, y], i) => {
      const tremor = ringIndex === 3 && i === 4;
      ring.appendChild(
        el("circle", {
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: tremor ? "3.2" : "2.1",
          class: tremor ? "node tremor" : "node",
        }),
      );
    });
    root.appendChild(ring);
  });

  root.appendChild(
    el("circle", { cx: String(cx), cy: String(cy), r: "7", class: "hub" }),
  );

  return {
    root,
    setZoom(scale) {
      root.setAttribute(
        "transform",
        `translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`,
      );
    },
  };
}
