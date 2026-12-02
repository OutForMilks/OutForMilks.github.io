// Home page: click the shield card and the glass cracks, a little more with
// each hit, then shatters into shards that fly apart. Superboy-Prime pops up
// behind the broken glass and says hi, ducks back down, and the shield returns.
//
// To look real, the picture itself breaks: from the first hit the shield is
// shown as glass pieces cut along the cracks, and as a crack reaches a piece
// it slips a pixel or two and catches the light differently. The cracks are
// thin highlights with a soft shadow. They wobble, branch, are joined by short
// cross-cracks, and run outward from the impact like a real crack.
{
  const card = document.querySelector(".card");
  const stage = card.querySelector(".stage");
  const shield = card.querySelector(".shield");
  const cracks = card.querySelector(".cracks");
  const shards = card.querySelector(".shards");
  const cameo = card.querySelector(".cameo");
  const primeWrap = cameo.querySelector(".prime-wrap");
  const arm = cameo.querySelector(".prime-arm");
  const hand = cameo.querySelector(".prime-hand");
  const hi = cameo.querySelector(".prime-hi");

  // Everything is laid out in the card's own 500 x 400 box (it is always 5:4).
  const W = 500;
  const H = 400;
  const FAR = 900; // far enough past any edge that outer shards reach the corners
  const SVG = "http://www.w3.org/2000/svg";

  // The shield's outline in that box, matching where it sits in shield-flyers.webp.
  const SHIELD = [[145, 83], [357, 83], [410, 132], [251, 318], [90, 132]];
  const SHIELD_MID = [251, 185];

  const rand = (a, b) => a + Math.random() * (b - a);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const at = (p, r, a) => [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)];
  const pct = ([x, y]) => `${((x / W) * 100).toFixed(2)}% ${((y / H) * 100).toFixed(2)}%`;
  const easeOut = (t) => 1 - (1 - t) ** 3;

  const el = (name, attrs = {}) => {
    const node = document.createElementNS(SVG, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };

  // Two clip paths: the shield's outline, and a circle that grows from the
  // impact to reveal the cracks as they run outward.
  const reach = el("circle", { r: 0 });
  {
    const defs = el("defs");
    const shieldClip = el("clipPath", { id: "shield-clip" });
    shieldClip.appendChild(el("polygon", { points: SHIELD.map((p) => p.join(",")).join(" ") }));
    const reachClip = el("clipPath", { id: "crack-reach" });
    reachClip.appendChild(reach);
    defs.append(shieldClip, reachClip);
    cracks.appendChild(defs);
  }

  let busy = false;

  function insideShield([x, y]) {
    let inside = false;
    for (let i = 0, j = SHIELD.length - 1; i < SHIELD.length; j = i++) {
      const [xi, yi] = SHIELD[i];
      const [xj, yj] = SHIELD[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // ---------- geometry ----------

  // A wandering line: small steps outward, each turning a little.
  function wander(from, angle, length, step = [9, 16], turn = 0.06) {
    const pts = [from];
    let p = from;
    let a = angle;
    let r = 0;
    while (r < length) {
      const s = Math.min(rand(step[0], step[1]), length - r);
      a += rand(-turn, turn);
      p = at(p, s, a);
      r += s;
      pts.push(p);
    }
    return pts;
  }

  // A crack's shape: the line widened into a sliver whose width follows
  // width(t), t running 0..1 along it. Returns an SVG path.
  function sliver(pts, width) {
    const left = [];
    const right = [];
    const last = pts.length - 1;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(last, i + 1)];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / len;
      const ny = (b[0] - a[0]) / len;
      const w = width(i / last) / 2;
      left.push([p[0] + nx * w, p[1] + ny * w]);
      right.push([p[0] - nx * w, p[1] - ny * w]);
    });
    const ring = left.concat(right.reverse());
    return "M" + ring.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";
  }

  // index of the point on a ray closest to a distance from the impact
  function nearest(ray, dist) {
    let best = 1;
    ray.dists.forEach((d, i) => {
      if (i > 0 && Math.abs(d - dist) < Math.abs(ray.dists[best] - dist)) best = i;
    });
    return best;
  }

  function makeWeb(impact) {
    // radial cracks, unevenly spaced
    const n = Math.round(rand(7, 10));
    const step = (Math.PI * 2) / n;
    const start = rand(0, step);
    const rays = [];
    for (let k = 0; k < n; k++) {
      const a = start + k * step + rand(-0.3, 0.3) * step;
      const pts = wander(impact, a, 430);
      const dists = pts.map((p) => Math.hypot(p[0] - impact[0], p[1] - impact[1]));
      pts.push(at(impact, FAR, a)); // run on past the edge for the outer shards
      dists.push(FAR);
      // some radial cracks give out before reaching the edge
      const len = Math.random() < 0.35 ? rand(140, 260) : 430;
      rays.push({ a, pts, dists, len, w: rand(3.4, 5.2) });
    }
    // the two rings of cross-cracks, at slightly different distances per ray
    rays.forEach((r) => {
      r.i1 = nearest(r, rand(30, 52));
      r.i2 = Math.max(r.i1 + 2, nearest(r, rand(88, 135)));
    });

    // shards: cells between neighbouring rays and the rings
    const cells = [];
    for (let k = 0; k < n; k++) {
      const A = rays[k];
      const B = rays[(k + 1) % n];
      const span = (ray, i, j) => ray.pts.slice(i, j + 1);
      cells.push({ ring: 0, poly: [impact, ...span(A, 1, A.i1), ...span(B, 1, B.i1).reverse()] });
      cells.push({ ring: 1, poly: [...span(A, A.i1, A.i2), ...span(B, B.i1, B.i2).reverse()] });
      cells.push({ ring: 2, poly: [...span(A, A.i2, A.pts.length - 1), ...span(B, B.i2, B.pts.length - 1).reverse()] });
    }
    return { n, rays, cells };
  }

  // ---------- the cracks ----------
  // Real cracks are hairlines: a bright edge where light catches the break,
  // with a soft shadow just beside it. Each is drawn twice: shadow, then light.
  function line(g, pts, width) {
    const d = sliver(pts, width);
    const shine = rand(0.55, 1).toFixed(2); // not every crack catches the light the same
    g.appendChild(el("path", { class: "sh", d, transform: "translate(0.9 1)" }));
    g.appendChild(el("path", { class: "hl", d, opacity: shine }));
  }

  // The shield floats, so freeze the frame it is on when it's hit, and split
  // it in two: the solid shield (the glass that breaks) and the rest, its soft
  // shadow and any flyer trails, which stay whole underneath. Cutting the
  // shadow too would leave light seams in it. The glass also masks the cracks,
  // so they never run past the shield's real edge. Returns null if the canvas
  // can't be read (e.g. the page opened from a file); then the animated image
  // is cut as it is and the plain outline clips the cracks.
  function freeze() {
    if (!shield.complete || !shield.naturalWidth) return null; // not loaded yet
    try {
      const w = shield.naturalWidth;
      const h = shield.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(shield, 0, 0);
      const rest = ctx.getImageData(0, 0, w, h);
      const glass = new ImageData(new Uint8ClampedArray(rest.data), w, h);
      const r = rest.data;
      const g = glass.data;
      for (let i = 3; i < r.length; i += 4) {
        const a = r[i];
        const solid = Math.max(0, Math.min(255, (a - 140) * 4)) / 255; // shadow is ~70, shield 255
        g[i] = a * solid;
        r[i] = a * (1 - solid);
      }
      ctx.putImageData(glass, 0, 0);
      const glassUrl = c.toDataURL();
      ctx.putImageData(rest, 0, 0);
      return { glass: glassUrl, rest: c.toDataURL() };
    } catch {
      return null;
    }
  }

  // an image filling the shards layer, unclipped: used for the unbroken rest
  function underlay(src) {
    const span = document.createElement("span");
    span.className = "shard";
    const img = shield.cloneNode();
    img.removeAttribute("style");
    img.src = src;
    span.appendChild(img);
    shards.appendChild(span);
    return span;
  }

  // Draw the whole web into `g`; the growing reveal decides what shows.
  function drawWeb(g, impact, { n, rays }) {
    if (!document.getElementById("crack-frost")) {
      const grad = el("radialGradient", { id: "crack-frost" });
      grad.append(
        el("stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.85" }),
        el("stop", { offset: "0.45", "stop-color": "#ffffff", "stop-opacity": "0.35" }),
        el("stop", { offset: "1", "stop-color": "#ffffff", "stop-opacity": "0" })
      );
      cracks.querySelector("defs").appendChild(grad);
    }

    // cross-cracks: short bowed arcs between neighbouring rays
    for (const ring of [1, 2]) {
      for (let k = 0; k < n; k++) {
        if (Math.random() > (ring === 1 ? 0.78 : 0.6)) continue;
        const A = rays[k];
        const B = rays[(k + 1) % n];
        const p = A.pts[ring === 1 ? A.i1 : A.i2];
        const q = B.pts[ring === 1 ? B.i1 : B.i2];
        const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const out = Math.atan2(mid[1] - impact[1], mid[0] - impact[0]);
        const bowed = at(mid, rand(2, 7), out);
        const pts = [p, ...[0.25, 0.5, 0.75].map((t) => {
          const base = t === 0.5 ? bowed : [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
          return at(base, rand(-2, 2), out);
        }), q];
        const wmax = ring === 1 ? 1.5 : 1.1;
        line(g, pts, (t) => wmax * (0.3 + 0.7 * Math.sin(Math.PI * t)));
      }
    }

    // branches splitting off some radial cracks
    for (const r of rays) {
      if (Math.random() < 0.45) continue;
      const i = Math.min(r.pts.length - 3, Math.round(rand(r.i1, r.i2 + 3)));
      const side = Math.random() < 0.5 ? -1 : 1;
      const pts = wander(r.pts[i], r.a + side * rand(0.35, 0.65), rand(28, 70), [7, 12], 0.09);
      line(g, pts, (t) => 1.3 * (1 - t) + 0.25);
    }

    // the radial cracks
    for (const r of rays) {
      const end = r.dists.findIndex((d) => d > r.len);
      const pts = r.pts.slice(0, end === -1 ? -1 : Math.max(2, end));
      line(g, pts, (t) => r.w * 0.5 * (1 - t) ** 1.2 + 0.3);
    }

    // the impact: frosted, crushed glass with a burst of tiny cracks
    g.appendChild(el("circle", { cx: impact[0], cy: impact[1], r: rand(11, 15), fill: "url(#crack-frost)" }));
    for (let i = 0; i < 16; i++) {
      const pts = wander(impact, rand(0, Math.PI * 2), rand(5, 14), [2, 4], 0.25);
      line(g, pts, (t) => 1.1 * (1 - t) + 0.2);
    }
  }

  // ---------- motion ----------

  // grow the reveal circle to radius `to` over `ms`
  function spread(to, ms) {
    const from = Number(reach.getAttribute("r"));
    return new Promise((done) => {
      const t0 = performance.now();
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        reach.setAttribute("r", (from + (to - from) * easeOut(t)).toFixed(1));
        if (t < 1) requestAnimationFrame(frame);
        else done();
      };
      requestAnimationFrame(frame);
    });
  }

  // A hit: a jolt of the shield and a quick flash where it landed.
  function hit(layer, impact, strength) {
    const j = 2 + strength * 2.5;
    stage.animate(
      [
        { transform: "translate(0, 0)" },
        { transform: `translate(${-j}px, ${j * 0.6}px)` },
        { transform: `translate(${j * 0.7}px, ${-j * 0.4}px)` },
        { transform: "translate(0, 0)" },
      ],
      { duration: 200, easing: "ease-out" }
    );
    const flash = el("circle", { cx: impact[0], cy: impact[1], r: 10 + strength * 8, class: "flash" });
    layer.appendChild(flash);
    flash.animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 260, fill: "forwards" });
  }

  // ---------- the glass pieces ----------
  // From the first hit the shield is shown as its pieces, cut along the
  // cracks. Lined up exactly they look like the whole shield; as the cracks
  // reach them they shift, tilt and catch the light a little differently,
  // which is what makes the picture itself look broken.
  function makePieces(cells, impact, still) {
    return cells.map((cell) => {
      const piece = document.createElement("span");
      piece.className = "shard";
      piece.style.clipPath = `polygon(${cell.poly.map(pct).join(", ")})`;
      const img = shield.cloneNode();
      img.removeAttribute("style");
      if (still) img.src = still;
      piece.appendChild(img);
      shards.appendChild(piece);

      const inside = cell.poly.map(([x, y]) => [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))]);
      const cx = inside.reduce((s, p) => s + p[0], 0) / inside.length;
      const cy = inside.reduce((s, p) => s + p[1], 0) / inside.length;
      piece.style.transformOrigin = `${(cx / W) * 100}% ${(cy / H) * 100}%`;

      // how far it slips: most near the impact, least at the edges
      const slip = [rand(1.2, 2.6), rand(0.6, 1.6), rand(0.2, 0.8)][cell.ring];
      const dir = rand(0, Math.PI * 2);
      return {
        piece,
        cell,
        cx,
        cy,
        dist: Math.hypot(cx - impact[0], cy - impact[1]),
        dx: Math.cos(dir) * slip,
        dy: Math.sin(dir) * slip,
        tilt: rand(-1, 1) * [0.9, 0.6, 0.25][cell.ring],
        light: [rand(0.82, 1.18), rand(0.9, 1.1), rand(0.96, 1.04)][cell.ring],
        moved: false,
      };
    });
  }

  // pieces the cracks have reached slip out of line
  function crackPieces(pieces, radius) {
    for (const p of pieces) {
      if (p.moved || p.dist > radius) continue;
      p.moved = true;
      p.piece.animate(
        [
          { transform: "translate(0, 0) rotate(0deg)", filter: "brightness(1)" },
          { transform: `translate(${p.dx}px, ${p.dy}px) rotate(${p.tilt}deg)`, filter: `brightness(${p.light})` },
        ],
        { duration: 140, easing: "ease-out", fill: "forwards" }
      );
    }
  }

  function shatter(pieces, impact) {
    return Promise.all(
      pieces.map((p) => {
        // fly away from the impact, faster for pieces nearer to it, then fall
        const a = Math.atan2(p.cy - impact[1], p.cx - impact[0]);
        const push = [160, 110, 70][p.cell.ring] * rand(0.7, 1.3);
        const dx = Math.cos(a) * push;
        const dy = Math.sin(a) * push + rand(90, 170);
        const spin = rand(-35, 35);
        const from = p.moved
          ? `translate(${p.dx}px, ${p.dy}px) rotate(${p.tilt}deg)`
          : "translate(0, 0) rotate(0deg)";
        const light = `brightness(${p.moved ? p.light : 1})`;
        return p.piece.animate(
          [
            { transform: from, filter: light, opacity: 1 },
            { transform: `translate(${dx * 0.35}px, ${dy * 0.15}px) rotate(${spin * 0.3}deg)`, filter: light, opacity: 1, offset: 0.25 },
            { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg)`, filter: light, opacity: 0 },
          ],
          { duration: rand(900, 1300), easing: "cubic-bezier(0.3, 0.1, 0.6, 1)", fill: "forwards" }
        ).finished;
      })
    );
  }

  // ---------- Prime's cameo ----------
  // He rises from below the card, the "HI!" bubble pops out, he waves for a
  // moment, then ducks back down so the shield can return.
  async function sayHi() {
    await Promise.all(Array.from(cameo.querySelectorAll("img"), (img) => img.decode().catch(() => {})));
    cameo.classList.add("on");
    const up = primeWrap.animate(
      [
        { transform: "translateY(105%)", opacity: 0 },
        { transform: "translateY(-3%)", opacity: 1, offset: 0.7 },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: 620, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "forwards" }
    );
    await up.finished;
    const pop = hi.animate(
      [
        { transform: "scale(0)" },
        { transform: "scale(1.15)", offset: 0.7 },
        { transform: "scale(1)" },
      ],
      { duration: 280, easing: "ease-out", fill: "forwards" }
    );
    // he waves: the forearm sways a little from the elbow while the hand
    // swings side to side from the wrist
    const sway = arm.animate(
      [{ rotate: "0deg" }, { rotate: "-3deg" }, { rotate: "1.5deg" }, { rotate: "-3deg" }, { rotate: "1.5deg" }, { rotate: "0deg" }],
      { duration: 1800, easing: "ease-in-out" }
    );
    const wave = hand.animate(
      [{ rotate: "0deg" }, { rotate: "-16deg" }, { rotate: "10deg" }, { rotate: "-16deg" }, { rotate: "10deg" }, { rotate: "0deg" }],
      { duration: 1800, easing: "ease-in-out" }
    );
    await pop.finished;
    await wait(1700);
    const unpop = hi.animate([{ transform: "scale(1)" }, { transform: "scale(0)" }], {
      duration: 160,
      easing: "ease-in",
      fill: "forwards",
    });
    await unpop.finished;
    // fading as he drops, so the card's edge never cuts him in a hard line
    const down = primeWrap.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(105%)", opacity: 0 }], {
      duration: 420,
      easing: "cubic-bezier(0.5, 0, 0.8, 0.4)",
      fill: "forwards",
    });
    await down.finished;
    cameo.classList.remove("on");
    for (const a of [up, pop, sway, wave, unpop, down]) a.cancel();
  }

  async function run(impact) {
    busy = true;
    card.classList.add("breaking");

    // layers: everything stays inside the shield; the cracks also wait for the reveal
    const layer = el("g", { "clip-path": "url(#shield-clip)" });
    const web = el("g", { "clip-path": "url(#crack-reach)" });
    layer.appendChild(web);
    cracks.appendChild(layer);
    reach.setAttribute("cx", impact[0]);
    reach.setAttribute("cy", impact[1]);
    reach.setAttribute("r", 0);

    const geometry = makeWeb(impact);
    drawWeb(web, impact, geometry);

    // swap the shield for its pieces, still lined up, so nothing shows yet
    const frame = freeze();
    let rest = null;
    if (frame) {
      cracks.style.maskImage = `url(${frame.glass})`;
      cracks.style.webkitMaskImage = `url(${frame.glass})`;
      rest = underlay(frame.rest);
    }
    const pieces = makePieces(geometry.cells, impact, frame && frame.glass);
    // wait until the pieces can paint, or the shield would blink out for a frame
    await Promise.all(Array.from(shards.querySelectorAll("img"),(img) => img.decode().catch(() => {})));
    shield.style.visibility = "hidden";

    // hit 1: the glass crushes and a few short cracks start
    hit(layer, impact, 0);
    crackPieces(pieces, 30);
    await spread(34, 420);
    await wait(560);

    // hit 2: the cracks run out past the first ring of cross-cracks
    hit(layer, impact, 1);
    spread(118, 620);
    await wait(200);
    crackPieces(pieces, 95);
    await wait(840);

    // hit 3: they race to the shield's edges
    hit(layer, impact, 2);
    spread(460, 700);
    await wait(260);
    crackPieces(pieces, 9999);
    await wait(760);

    // break: the pieces fly apart along the cracks
    card.classList.add("shattering"); // let shards fly past the card's edge
    const fade = cracks.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
    if (rest) rest.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    const flying = shatter(pieces, impact);

    // behind the flying glass, Prime pops up and says hi
    await wait(250);
    await sayHi();
    await flying;

    // reset
    await wait(150);
    layer.remove();
    fade.cancel();
    cracks.style.maskImage = "";
    cracks.style.webkitMaskImage = "";
    shards.replaceChildren();
    card.classList.remove("shattering");
    shield.style.visibility = "";
    await shield.animate(
      [
        { opacity: 0, transform: "scale(0.92)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 650, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" }
    ).finished;
    card.classList.remove("breaking");
    busy = false;
  }

  card.addEventListener("click", (e) => {
    if (busy) return;
    const box = card.getBoundingClientRect();
    const point = [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H];
    // a keyboard press has no pointer position; a click off the shield hits its middle
    const impact = e.detail !== 0 && insideShield(point) ? point : SHIELD_MID;
    run(impact);
  });
}
