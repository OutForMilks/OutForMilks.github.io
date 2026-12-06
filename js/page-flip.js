// The page flip between the site's pages (styles/page-flip.css), with the
// page bending as it turns instead of staying flat.
//
// The browser's page transition only snapshots the old page as one flat
// picture, which can't bend. So just before leaving, the old page lays thin
// vertical strips over itself, each a copy of what's on screen cut to its
// slice, and the browser snapshots every strip separately. The new page then
// wraps those strips around a roll that sweeps across the screen, the way
// paper curls when you turn it, and lights each one by its angle. Behind the
// page is plain paper, and the new page underneath.
//
// Going back toward home, the page curls the other way (from the left).
// Without support for this, the CSS falls back to a flat flip, and without
// page transitions at all the page just changes.
(() => {
  const STRIPS = 40;
  const MS = 1000;
  const KEY = "page-flip";

  const isHome = (url) => /\/(index\.html)?$/.test(new URL(url, location.href).pathname);
  const goingBack = (from, to) => !!from && !!to && isHome(to) && !isHome(from);

  // the link that was clicked, for browsers that don't say where we're going
  let clicked = null;
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (a) clicked = a.href;
  }, true);

  // ---------- leaving: cut the screen into strips ----------

  // A copy of what's on screen: the page's background, and the body's
  // contents where they are now (scrolled). position:fixed parts stay put,
  // as the copy is their frame.
  function copyScreen(W, H) {
    const html = document.documentElement;
    const body = document.body;
    const hs = getComputedStyle(html);
    const bs = getComputedStyle(body);
    const clear = (s) => s.backgroundImage === "none" && s.backgroundColor === "rgba(0, 0, 0, 0)";
    const bg = clear(hs) ? bs : hs;

    const page = document.createElement("div");
    page.className = "pf-page";
    Object.assign(page.style, {
      width: W + "px",
      height: H + "px",
      backgroundColor: clear(bg) ? "#ffffff" : bg.backgroundColor,
      backgroundImage: bg.backgroundImage,
      backgroundSize: bg.backgroundSize,
      backgroundPosition: bg.backgroundPosition,
      backgroundRepeat: bg.backgroundRepeat,
    });

    const r = body.getBoundingClientRect();
    const copy = document.createElement("div");
    Object.assign(copy.style, {
      position: "absolute",
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      minHeight: r.height + "px",
      boxSizing: "border-box",
      padding: bs.padding,
      color: bs.color,
      fontFamily: bs.fontFamily,
      fontSize: bs.fontSize,
      fontWeight: bs.fontWeight,
      lineHeight: bs.lineHeight,
    });
    for (const child of body.children) {
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(child.tagName) || child.classList.contains("pf-strip")) continue;
      copy.appendChild(child.cloneNode(true));
    }
    copy.querySelectorAll("img[loading]").forEach((img) => (img.loading = "eager"));
    page.appendChild(copy);
    return page;
  }

  addEventListener("pageswap", (e) => {
    if (!e.viewTransition) return;
    const to = e.activation && e.activation.entry ? e.activation.entry.url : clicked;
    const back = goingBack(location.href, to);
    const W = document.documentElement.clientWidth;
    const H = innerHeight;
    const sw = Math.ceil(W / STRIPS);

    // the shadow the curl casts on the page underneath (under the strips)
    const shade = document.createElement("div");
    shade.className = "pf-strip";
    shade.style.cssText = `left:0;width:${Math.round(W * 0.3)}px;height:${H}px;view-transition-name:pf-shade`;
    document.body.appendChild(shade);

    const screen = copyScreen(W, H);
    const strips = [];
    for (let i = 0; i < STRIPS; i++) {
      const strip = document.createElement("div");
      strip.className = "pf-strip";
      strip.style.cssText =
        `left:${i * sw}px;width:${sw + 3}px;height:${H}px;` + // a little overlap hides the seams
        
        `view-transition-name:pf-${i};view-transition-class:pf`;
      const page = i ? screen.cloneNode(true) : screen;
      page.style.left = -i * sw + "px";
      strip.appendChild(page);
      strips.push(strip);
    }
    // the part of the page that curls over has to be drawn on top
    (back ? strips.reverse() : strips).forEach((s) => document.body.appendChild(s));

    try {
      sessionStorage.setItem(KEY, JSON.stringify({ n: STRIPS, sw, W, back, at: Date.now() }));
    } catch {}
  });

  // coming back to this page from the browser's cache: take the strips away
  addEventListener("pageshow", (e) => {
    if (e.persisted) document.querySelectorAll(".pf-strip").forEach((s) => s.remove());
  });

  // ---------- arriving: turn the strips ----------

  // Where a point s along the page (from the spine) is while the page wraps
  // around a roll of radius R whose bottom touches the screen at c: [x, z].
  // Before the roll it lies flat; on it, it bends up toward you; past it, it
  // lies flat again, upside down, on top.
  function bend(s, c, R) {
    if (s <= c) return [s, 0];
    const a = (s - c) / R;
    if (a <= Math.PI) return [c + R * Math.sin(a), R * (1 - Math.cos(a))];
    return [c - (s - c - Math.PI * R), 2 * R];
  }

  const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  // how far a point at s has turned, 0 (flat) to PI (over on top)
  const turned = (s, c, R) => Math.min(Math.PI, Math.max(0, (s - c) / R));

  // light on the page: darker as it turns from you, with a shine on the bend
  const shine = (a) => 0.16 * Math.exp(-(((a - 0.7) / 0.3) ** 2));
  const frontLight = (a) => 0.68 + 0.32 * Math.cos(Math.min(a, Math.PI / 2)) + shine(a) * 0.7;
  // the back of the page: in shadow as it rises, lit once it lies over
  const paper = (a) => {
    const l = 0.72 + 0.28 * Math.max(0, -Math.cos(a)) + shine(Math.PI - a) * 0.5;
    return `rgb(${[243, 241, 237].map((v) => Math.min(255, Math.round(v * l))).join(",")})`;
  };

  function turn({ n, sw, W, back }) {
    const R = Math.max(70, W * 0.17);
    const from = W + 4; // the roll starts just past the free edge...
    const to = -(Math.PI * R) / 2 - R * 0.6; // ...and ends with the page gone past the spine
    const steps = 60;
    const root = document.documentElement;
    const opts = { duration: MS, fill: "both", easing: "linear" };
    const rolls = Array.from({ length: steps + 1 }, (_, k) => from + (to - from) * easeInOut(k / steps));

    for (let i = 0; i < n; i++) {
      // distance from the spine to this strip's edge nearest it, and furthest
      const near = back ? W - i * sw - sw : i * sw;
      const far = near + sw;
      const transformOrigin = back ? `${sw}px 0` : "0 0"; // turn about the edge nearest the spine
      const groupFrames = [];
      const imageFrames = [];
      for (const c of rolls) {
        const [x, z] = bend(near, c, R);
        const a = turned(near + sw / 2, c, R);
        const transform = back
          ? `translate3d(${(W - x - sw).toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${a.toFixed(4)}rad)`
          : `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-a).toFixed(4)}rad)`;
        // the paper's shade runs smoothly across the strip, so the roll looks round
        const [l, r] = back ? [far, near] : [near, far];
        const backgroundImage = `linear-gradient(to right, ${paper(turned(l, c, R))}, ${paper(turned(r, c, R))})`;
        groupFrames.push({ transform, transformOrigin, backgroundImage });
        // once over, the page's print shows faintly through from the other side
        const over = a > Math.PI / 2;
        imageFrames.push({ filter: `brightness(${(over ? 1 : frontLight(a)).toFixed(3)})`, opacity: over ? 0.08 : 1 });
      }
      root.animate(groupFrames, { ...opts, pseudoElement: `::view-transition-group(pf-${i})` });
      root.animate(imageFrames, { ...opts, pseudoElement: `::view-transition-old(pf-${i})` });
    }

    // the curl's shadow on the page underneath, just past the roll
    const sw0 = Math.round(W * 0.3);
    root.animate(
      rolls.map((c, k) => {
        const edge = Math.min(W, c + R);
        const x = back ? W - edge - sw0 : edge;
        const lift = Math.sin((Math.PI * k) / steps) ** 0.6;
        return {
          transform: `translate(${x.toFixed(1)}px, 0)`,
          backgroundImage: `linear-gradient(to ${back ? "left" : "right"}, rgba(20, 18, 40, ${(0.32 * lift).toFixed(3)}), rgba(20, 18, 40, 0))`,
        };
      }),
      { ...opts, pseudoElement: "::view-transition-group(pf-shade)" }
    );
  }

  addEventListener("pagereveal", (e) => {
    if (!e.viewTransition) return; // no transition (first visit, or not supported)
    let d = null;
    try {
      d = JSON.parse(sessionStorage.getItem(KEY));
      sessionStorage.removeItem(KEY);
    } catch {}

    if (d && Date.now() - d.at < 5000) {
      e.viewTransition.types.add("curl");
      if (d.back) e.viewTransition.types.add("back");
      e.viewTransition.ready.then(() => turn(d)).catch(() => {});
      return;
    }
    // no strips: the flat flip, turning back when heading home
    const nav = window.navigation;
    const from = nav && nav.activation && nav.activation.from ? nav.activation.from.url : document.referrer;
    if (goingBack(from, location.href)) e.viewTransition.types.add("back");
  });
})();
