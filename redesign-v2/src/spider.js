const NS = "http://www.w3.org/2000/svg";

function el(name, attrs = {}) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

/**
 * Right-side legs. Angles are SVG degrees: 0 points east, positive is clockwise.
 * Mirror across the vertical axis with angle' = 180 - angle and bend' = -bend.
 */
const RIGHT_LEGS = [
  { name: "f", x: 448, y: 318, base: -46, b1: -18, b2: 16, spread: -9, d1: -6, d2: 5 },
  { name: "mf", x: 462, y: 352, base: -10, b1: -20, b2: 18, spread: -5, d1: -4, d2: 4 },
  { name: "mr", x: 458, y: 390, base: 14, b1: 20, b2: -16, spread: 5, d1: 4, d2: -4 },
  { name: "r", x: 436, y: 422, base: 48, b1: 16, b2: -18, spread: 9, d1: 6, d2: -5 },
];

const LENGTHS = [34, 124, 102];
const WIDTHS = ["2.5", "1.85", "1.3"];

function mirrorLeg(leg) {
  return {
    name: `l${leg.name}`,
    x: 800 - leg.x,
    y: leg.y,
    base: 180 - leg.base,
    b1: -leg.b1,
    b2: -leg.b2,
    spread: -leg.spread,
    d1: -leg.d1,
    d2: -leg.d2,
  };
}

function addChain(parent, spec, lengths, widths) {
  const holder = el("g", { transform: `translate(${spec.x} ${spec.y})` });
  parent.appendChild(holder);

  let mount = holder;
  const pivots = [];

  lengths.forEach((len, index) => {
    const pivot = el("g", { class: "pivot" });
    const content = el("g");
    content.appendChild(
      el("line", { x1: "0", y1: "0", x2: String(len), y2: "0", "stroke-width": widths[index] }),
    );
    content.appendChild(el("circle", { cx: "0", cy: "0", r: index === 0 ? "3.1" : "2.15", class: "joint" }));
    pivot.appendChild(content);
    mount.appendChild(pivot);
    pivots.push(pivot);

    if (index === lengths.length - 1) {
      const claw = el("g", { transform: `translate(${len} 0)`, class: "claw" });
      claw.appendChild(el("line", { x1: "0", y1: "0", x2: "16", y2: "-7", "stroke-width": "1.15" }));
      claw.appendChild(el("line", { x1: "0", y1: "0", x2: "16", y2: "7", "stroke-width": "1.15" }));
      content.appendChild(claw);
    } else {
      const next = el("g", { transform: `translate(${len} 0)` });
      content.appendChild(next);
      mount = next;
    }
  });

  return { pivots, spec };
}

function drawBody(parent) {
  const body = el("g", { class: "body" });

  body.appendChild(
    el("ellipse", { cx: "400", cy: "478", rx: "74", ry: "98", class: "body-fill abdomen" }),
  );
  body.appendChild(
    el("ellipse", { cx: "400", cy: "344", rx: "50", ry: "42", class: "body-fill thorax" }),
  );

  const plates = el("g", { class: "plates" });
  plates.appendChild(el("path", { d: "M344 446 Q400 468 456 446" }));
  plates.appendChild(el("path", { d: "M338 486 Q400 512 462 486" }));
  plates.appendChild(el("path", { d: "M348 528 Q400 548 452 528" }));
  plates.appendChild(el("path", { d: "M400 392 L400 558", class: "seam" }));
  body.appendChild(plates);

  body.appendChild(el("circle", { cx: "388", cy: "560", r: "2.2", class: "spinneret" }));
  body.appendChild(el("circle", { cx: "412", cy: "560", r: "2.2", class: "spinneret" }));

  const sensor = el("g", { class: "sensor" });
  sensor.appendChild(el("polygon", { points: "400,292 418,314 400,332 382,314" }));
  sensor.appendChild(el("circle", { cx: "400", cy: "314", r: "2.6", class: "sensor-core" }));
  body.appendChild(sensor);

  const mech = el("g", { class: "mech" });
  mech.appendChild(el("circle", { cx: "400", cy: "344", r: "64" }));
  mech.appendChild(el("circle", { cx: "400", cy: "344", r: "74" }));
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const x1 = 400 + Math.cos(a) * 64;
    const y1 = 344 + Math.sin(a) * 64;
    const x2 = 400 + Math.cos(a) * 74;
    const y2 = 344 + Math.sin(a) * 74;
    mech.appendChild(
      el("line", {
        x1: x1.toFixed(1),
        y1: y1.toFixed(1),
        x2: x2.toFixed(1),
        y2: y2.toFixed(1),
      }),
    );
  }
  mech.appendChild(el("path", { d: "M352 470 H448 M360 508 H440", class: "mech-bars" }));
  mech.setAttribute("opacity", "0");
  body.appendChild(mech);

  parent.appendChild(body);
  return mech;
}

export function mountSpider(svg) {
  const root = el("g", { id: "spider-root" });
  svg.appendChild(root);

  const legsLayer = el("g", { class: "legs" });
  root.appendChild(legsLayer);

  const specs = [...RIGHT_LEGS, ...RIGHT_LEGS.map(mirrorLeg)];
  const legs = specs.map((spec) => addChain(legsLayer, spec, LENGTHS, WIDTHS));

  const palpSpecs = [
    { name: "pr", x: 424, y: 312, base: -78, b1: -14, b2: 10, spread: -6, d1: -4, d2: 3 },
    { name: "pl", x: 376, y: 312, base: 180 - -78, b1: 14, b2: -10, spread: 6, d1: 4, d2: -3 },
  ];
  const palps = palpSpecs.map((spec) => addChain(legsLayer, spec, [22, 40, 28], ["1.5", "1.25", "1.05"]));

  const mech = drawBody(root);

  const chains = [...legs, ...palps];

  function pose(t) {
    const k = Math.max(0, Math.min(1, t));
    for (const chain of chains) {
      const { spec, pivots } = chain;
      const angles = [
        spec.base + spec.spread * k,
        spec.b1 + spec.d1 * k,
        spec.b2 + spec.d2 * k,
      ];
      pivots.forEach((pivot, index) => {
        pivot.setAttribute("transform", `rotate(${angles[index].toFixed(2)})`);
      });
    }
  }

  pose(0);

  return { pose, mech };
}
