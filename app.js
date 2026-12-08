/* NODO21 — vista previa del closet.
   Riel: al pasar el cursor, la prenda gira de perfil a frente sobre el mismo riel y las vecinas se apartan.
   Clic: la prenda viene al centro con el perchero difuminado detrás; flechas para recorrer el lote.
   Móvil: el riel se desliza y la prenda del centro gira de frente; toque para abrir la ficha. */

const PRODUCTS = [
  { id: "t1-01", name: "Si no está en la cadena", collection: "estampadas", collectionLabel: "Estampadas", garment: "Tee Nube", price: 29, color: { name: "Nube", hex: "#F3F0E8" } },
  { id: "t1-02", name: "Clave privada", collection: "estampadas", collectionLabel: "Estampadas", garment: "Tee Abismo", price: 29, color: { name: "Abismo", hex: "#0C1220" } },
  { id: "t1-03", name: "Cumbre de bloques", collection: "estampadas", collectionLabel: "Estampadas", garment: "Tee Nube", price: 32, color: { name: "Nube", hex: "#F3F0E8" } },
  { id: "t1-04", name: "Café de altura", collection: "estampadas", collectionLabel: "Estampadas", garment: "Tee Abismo", price: 32, color: { name: "Abismo", hex: "#0C1220" } },
  { id: "t1-05", name: "Tokens y sats", collection: "estampadas", collectionLabel: "Estampadas", garment: "Tee Abismo", price: 32, color: { name: "Abismo", hex: "#0C1220" } },
  { id: "t1-06", name: "No confíes. Verifica.", collection: "estampadas", collectionLabel: "Estampadas", garment: "Tee Nube", price: 32, color: { name: "Nube", hex: "#F3F0E8" } },
  { id: "t2-01", name: "Capas", collection: "casual", collectionLabel: "Casual", garment: "Tee Nube · Pacífico", price: 28, color: { name: "Nube", hex: "#F3F0E8" } },
  { id: "t2-02", name: "Anillo-nodo", collection: "casual", collectionLabel: "Casual", garment: "Manga larga Arena · Pacífico", price: 38, color: { name: "Arena", hex: "#CDB89A" } },
  { id: "t2-03", name: "Cumbre", collection: "casual", collectionLabel: "Casual", garment: "Tee Abismo · Pizarra", price: 28, color: { name: "Abismo", hex: "#0C1220" } },
  { id: "t2-04", name: "Foco", collection: "casual", collectionLabel: "Casual", garment: "Manga larga Abismo · Pizarra", price: 38, color: { name: "Abismo", hex: "#0C1220" } },
  { id: "t3-01", name: "Canto Áureo", collection: "vestir", collectionLabel: "Vestir", garment: "Camisa Nube · hilo Áureo", price: 48, color: { name: "Nube", hex: "#F3F0E8" } },
  { id: "t3-02", name: "Corchete", collection: "vestir", collectionLabel: "Vestir", garment: "Camisa Nube · hilo Arena", price: 48, color: { name: "Nube", hex: "#F3F0E8" } },
  { id: "t3-03", name: "Foco Sombra", collection: "vestir", collectionLabel: "Vestir", garment: "Camisa Abismo · hilo Sombra", price: 48, color: { name: "Abismo", hex: "#0C1220" } },
];
PRODUCTS.forEach((p) => {
  p.side = `products/side/${p.id}.webp`;
  p.front = `products/hanging/${p.id}.webp`;
});

const SIZES = ["S", "M", "L", "XL"];
const MARQUEE = ["Nuevos diseños", "Paga con Lightning", "Hecho en El Salvador", "Lote 01 · NODO21", "Paga con tarjeta o Bitcoin"];

/* Image geometry, in source pixels.
   side  (340×1100): hook wire crosses the tube at (170, 36).
   front (900×1089): hook wire crosses the tube at (450, 86); garment body spans ~83 % of the width and ends ~88 % below the hook. */
const SIDE = { w: 340, h: 1100, hookY: 36 };
const FRONT = { w: 900, h: 1089, hookY: 86, body: 0.83 };

const EASE = "cubic-bezier(.22,.9,.24,1)";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => window.matchMedia("(max-width: 760px)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const state = {
  filter: "todos",
  list: PRODUCTS,
  L: null,          // rail layout
  open: -1,         // garment turned to the front on the rail
  xs: [],           // current hook x of each garment (rack coords)
  detail: -1,       // index shown in the detail view, -1 when closed
  size: "M",
  busy: false,
  pointer: "mouse",
  leaveTimer: 0,
};
const els = {};

/* ---------------- rail layout ---------------- */
function computeLayout() {
  const W = els.rack.clientWidth;
  const H = els.rack.clientHeight;
  const n = state.list.length;
  const mobile = isMobile();

  const fs = mobile ? 0.9 : 0.8;
  let gh = Math.min(470, (H - 58) / 0.94);
  if (mobile) gh = Math.min(gh, W * 0.98, H * 0.6);
  gh = Math.max(gh, 180);
  const railY = clamp((H - 0.94 * gh) * 0.4, 40, 150);

  const sw = gh * SIDE.w / SIDE.h;
  const fw = gh * FRONT.w / SIDE.h;
  const fh = gh * FRONT.h / SIDE.h;
  const hooky = gh * SIDE.hookY / SIDE.h;
  const Wo = fw * fs * FRONT.body + gh * 0.025;   // room an opened garment needs

  const L = { W, H, n, railY, gh, sw, fw, fh, fs, hooky, top: railY - hooky, Wo };

  const railL = W * 0.075, railR = W * 0.925;
  const room = railR - railL - 24;
  let s = n > 2 ? (room - Wo - sw * 0.8) / (n - 2) : gh * 0.3;
  s = Math.min(s, gh * 0.165);
  const scroll = mobile || (n > 2 && s < sw * 0.36);

  if (!scroll) {
    L.mode = "fit";
    L.s = s;
    L.railL = railL; L.railR = railR;
    L.base = state.list.map((_, i) => W / 2 + (i - (n - 1) / 2) * s);
    L.contentW = W;
  } else {
    L.mode = "scroll";
    L.s = gh * 0.2;
    L.pad = W / 2;
    L.base = state.list.map((_, i) => L.pad + i * L.s);
    L.contentW = L.pad * 2 + (n - 1) * L.s;
  }
  L.d = Math.max(0, (Wo - L.s) / 2);
  if (L.mode === "scroll") {
    L.railL = L.base[0] - L.d - sw * 0.7;
    L.railR = L.base[n - 1] + L.d + sw * 0.7;
  }
  return L;
}

function positionsFor(k) {
  const L = state.L;
  const xs = L.base.map((b, i) => (k < 0 ? b : i < k ? b - L.d : i > k ? b + L.d : b));
  if (L.mode === "fit" && xs.length) {
    // keep the whole row between the brackets, also when an end garment opens
    const half = (i) => (i === k ? L.Wo / 2 : L.sw * 0.42);
    const left = xs[0] - half(0);
    const right = xs[xs.length - 1] + half(xs.length - 1);
    let shift = 0;
    if (left < L.railL + 14) shift = L.railL + 14 - left;
    else if (right > L.railR - 14) shift = L.railR - 14 - right;
    if (shift) for (let i = 0; i < xs.length; i++) xs[i] += shift;
  }
  return xs;
}

function renderRail() {
  const L = (state.L = computeLayout());
  const g = els.garments;
  g.style.width = `${L.contentW}px`;
  els.rack.classList.toggle("is-scroll", L.mode === "scroll");
  els.rack.style.setProperty("--rail-y", L.railY);
  Object.entries({ gh: L.gh, sw: L.sw, fw: L.fw, fh: L.fh, fs: L.fs, hooky: L.hooky, top: L.top }).forEach(([k, v]) => g.style.setProperty(`--${k}`, v));

  g.innerHTML = `
    <div class="rail" aria-hidden="true" style="left:${L.railL}px;width:${L.railR - L.railL}px">
      <span class="bracket bracket-l"></span><span class="tube"></span><span class="bracket bracket-r"></span>
    </div>
    ${L.mode === "scroll" ? L.base.map((b) => `<span class="snap" style="left:${b}px"></span>`).join("") : ""}
    ${state.list.map((p, i) => `
      <button type="button" class="g" data-i="${i}" aria-label="${p.name}, ${p.garment}, ${p.price} dólares">
        <span class="hang">
          <img class="side" src="${p.side}" alt="" draggable="false">
          <img class="front" src="${p.front}" alt="" draggable="false" loading="lazy">
        </span>
        <span class="cap"><b>${p.name}</b> — ${p.color.name}</span>
      </button>`).join("")}`;
  els.buttons = [...g.querySelectorAll(".g")];
  state.open = -1;
  const first = L.mode === "scroll" ? 0 : -1;
  applyPositions(first, false);
  if (L.mode === "scroll") els.rail.scrollLeft = 0;

  const label = { todos: "todas las prendas", estampadas: "Estampadas", casual: "Casual", vestir: "Vestir" }[state.filter];
  els.live.textContent = `Perchero ${label}, ${state.list.length} prendas.`;
}

function applyPositions(k, sway = true) {
  const L = state.L;
  const prev = state.open;
  state.open = k;
  state.xs = positionsFor(k);
  els.buttons.forEach((b, i) => {
    b.style.setProperty("--x", state.xs[i]);
    b.style.setProperty("--hit", i === k ? L.Wo : L.s);
    b.classList.toggle("is-open", i === k);
  });
  if (sway && !reduceMotion && k !== prev) swayAround(k >= 0 ? k : prev, k >= 0);
}

/* neighbours swing a little on their hooks as the row parts or closes */
function swayAround(k, opening) {
  const amp = opening ? 2.4 : 1.4;
  [-2, -1, 1, 2].forEach((off) => {
    const b = els.buttons[k + off];
    if (!b) return;
    const a = (off < 0 ? -1 : 1) * (opening ? 1 : -1) * amp / Math.abs(off);
    b.querySelector(".hang").animate(
      [{ transform: "rotate(0deg)" }, { transform: `rotate(${a}deg)`, offset: 0.3 }, { transform: `rotate(${-a * 0.45}deg)`, offset: 0.62 }, { transform: `rotate(${a * 0.15}deg)`, offset: 0.85 }, { transform: "rotate(0deg)" }],
      { duration: 1100, easing: "ease-out" }
    );
  });
}

function setOpen(k) {
  if (k === state.open) return;
  applyPositions(k);
}

function scrollToIndex(i, smooth = true) {
  const L = state.L;
  els.rail.scrollTo({ left: L.base[i] - L.W / 2, behavior: smooth && !reduceMotion ? "smooth" : "instant" });
}

function onRailScroll() {
  if (state.L.mode !== "scroll" || state.detail >= 0) return;
  cancelAnimationFrame(onRailScroll._raf);
  onRailScroll._raf = requestAnimationFrame(() => {
    const L = state.L;
    const i = clamp(Math.round((els.rail.scrollLeft + L.W / 2 - L.pad) / L.s), 0, L.n - 1);
    setOpen(i);
  });
}

/* ---------------- detail ---------------- */
function railFrontRect(i) {
  const L = state.L;
  const w = L.fw * L.fs, h = L.fh * L.fs;
  const x = state.xs[i] - w / 2 + els.rack.offsetLeft - (L.mode === "scroll" ? els.rail.scrollLeft : 0);
  const y = L.railY - (FRONT.hookY / FRONT.h) * h + els.rack.offsetTop;
  return { x, y, w, h };
}

function detailLayout() {
  const W = els.card.clientWidth, H = els.card.clientHeight;
  const ratio = FRONT.w / FRONT.h;
  if (isMobile()) {
    const sheet = 300;
    const h = clamp(Math.min(H - sheet - 70, (W - 40) / ratio), 200, 560);
    const w = h * ratio;
    const cx = W / 2, top = 40;
    return { mobile: true, img: { x: cx - w / 2, y: top, w, h }, prev: { x: 26, y: top + h * 0.47 }, next: { x: W - 26, y: top + h * 0.47 }, counter: { x: cx, y: top + h * 0.985 } };
  }
  const h = clamp(Math.min(H * 0.7, 640), 260, 640);
  const w = h * ratio;
  const cx = W >= 1000 ? W * 0.4 : W * 0.36;
  const top = (H - h) / 2 - 10;
  const body = w * FRONT.body / 2;
  const lx = cx + body + 84;
  return {
    mobile: false,
    img: { x: cx - w / 2, y: top, w, h },
    prev: { x: cx - body - 36, y: top + h * 0.47 },
    next: { x: cx + body + 36, y: top + h * 0.47 },
    counter: { x: cx, y: top + h * 0.975 },
    labels: { x: lx, w: Math.min(300, W - lx - 28) },
  };
}

function placeDetailChrome(D) {
  const at = (el, p) => { el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; };
  at(els.prev, D.prev);
  at(els.next, D.next);
  at(els.counter, D.counter);
  if (!D.mobile) {
    els.labels.style.left = `${D.labels.x}px`;
    els.labels.style.width = `${D.labels.w}px`;
    els.labels.style.top = `${Math.max(16, els.card.clientHeight / 2 - els.labels.offsetHeight / 2 - 10)}px`;
  } else {
    els.labels.style.cssText = "";
  }
}

function makeBig(p, r) {
  const img = new Image();
  img.className = "big";
  img.src = p.front;
  img.alt = `${p.name}, vista frontal`;
  img.draggable = false;
  Object.assign(img.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
  return img;
}

function fillLabels(p) {
  els.labels.innerHTML = `
    <p class="lbl-kicker">${p.collectionLabel} · ${p.garment}</p>
    <h2 class="lbl-title" id="focus-title">${p.name}</h2>
    <p class="lbl-price">USD ${p.price}</p>
    <div class="lbl-row">
      <span class="lbl-label">Talla</span>
      <div class="sizes" role="group" aria-label="Talla">
        ${SIZES.map((s) => `<button type="button" class="size-btn" data-size="${s}" aria-pressed="${s === state.size}">${s}</button>`).join("")}
      </div>
    </div>
    <div class="lbl-row">
      <span class="lbl-label">Color</span>
      <span class="swatch" style="background:${p.color.hex}" aria-hidden="true"></span>
      <span class="swatch-name">${p.color.name}</span>
    </div>
    <button type="button" class="add-btn">Añadir · USD ${p.price}</button>
    <p class="pay-note">Paga con <strong>tarjeta</strong> (Wompi) o <strong>Bitcoin / Lightning</strong>.</p>
    <p class="mock-note">Vista previa · sin checkout</p>`;
  const n = state.list.length;
  els.counter.textContent = `${String(state.detail + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
}

function flyBetween(img, from, to, opts) {
  return img.animate(
    [
      { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.w / to.w})` },
      { transform: "translate(0px, 0px) scale(1)" },
    ],
    { duration: reduceMotion ? 1 : opts.duration, easing: opts.easing, fill: "both" }
  );
}

function openDetail(i) {
  if (state.busy || state.detail >= 0) return;
  state.busy = true;
  if (state.open !== i) applyPositions(i, false);
  if (state.L.mode === "scroll") scrollToIndex(i, false);
  state.detail = i;
  state.size = "M";
  const p = state.list[i];

  const from = railFrontRect(i);
  els.focus.hidden = false;
  fillLabels(p);
  const D = detailLayout();
  placeDetailChrome(D);
  const big = makeBig(p, D.img);
  els.stage.replaceChildren(big);
  els.buttons[i].classList.add("is-lifted");
  els.card.classList.add("is-focus");

  const a = flyBetween(big, from, D.img, { duration: 760, easing: "cubic-bezier(.2,.85,.2,1)" });
  requestAnimationFrame(() => els.labels.classList.add("is-in"));
  a.finished.then(() => {
    a.commitStyles?.(); a.cancel();
    big.style.transform = "";
    state.busy = false;
    els.close.focus({ preventScroll: true });
  });
}

function go(dir) {
  if (state.busy || state.detail < 0) return;
  const n = state.list.length;
  if (n < 2) return;
  state.busy = true;
  const from = state.detail;
  const to = (from + dir + n) % n;
  const p = state.list[to];

  // keep the rail behind in step, so closing returns to this garment
  els.buttons[from].classList.remove("is-lifted");
  applyPositions(to, false);
  if (state.L.mode === "scroll") scrollToIndex(to, false);
  els.buttons[to].classList.add("is-lifted");
  state.detail = to;

  const D = detailLayout();
  const old = els.stage.querySelector(".big");
  const big = makeBig(p, D.img);
  big.style.opacity = "0";
  els.stage.append(big);
  const dur = reduceMotion ? 0.01 : 1;
  if (old) {
    old.animate(
      [{ transform: "translateX(0) rotateY(0deg)", opacity: 1 }, { transform: `translateX(${-dir * 70}px) rotateY(${dir * 16}deg)`, opacity: 0 }],
      { duration: 320 * dur, easing: "cubic-bezier(.4,0,.7,.2)", fill: "forwards" }
    ).finished.then(() => old.remove());
  }
  big.animate(
    [{ transform: `translateX(${dir * 90}px) rotateY(${-dir * 22}deg)`, opacity: 0 }, { transform: "translateX(0) rotateY(0deg)", opacity: 1 }],
    { duration: 560 * dur, delay: 120 * dur, easing: EASE, fill: "forwards" }
  ).finished.then(() => {
    big.style.opacity = "1";
    state.busy = false;
  });

  els.labels.classList.add("is-swap");
  setTimeout(() => {
    fillLabels(p);
    placeDetailChrome(D);
    els.labels.classList.remove("is-swap");
  }, reduceMotion ? 0 : 170);
}

function closeDetail() {
  if (state.detail < 0 || state.busy) return;
  state.busy = true;
  const i = state.detail;
  const big = els.stage.querySelector(".big");
  const D = detailLayout();
  if (state.L.mode === "scroll") scrollToIndex(i, false);
  const back = railFrontRect(i);

  els.labels.classList.remove("is-in");
  els.card.classList.remove("is-focus");
  const a = big.animate(
    [
      { transform: "translate(0px, 0px) scale(1)" },
      { transform: `translate(${back.x - D.img.x}px, ${back.y - D.img.y}px) scale(${back.w / D.img.w})` },
    ],
    { duration: reduceMotion ? 1 : 640, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }
  );
  a.finished.then(() => {
    els.buttons[i]?.classList.remove("is-lifted");
    els.focus.hidden = true;
    els.stage.replaceChildren();
    state.detail = -1;
    state.busy = false;
    els.buttons[i]?.focus({ preventScroll: true });
  });
}

/* ---------------- misc ---------------- */
function renderMarquee() {
  const unit = MARQUEE.map((t) => `<span>${t}</span><i>•</i>`).join("");
  els.marquee.innerHTML = unit.repeat(8);
}

function setFilter(id) {
  if (id === state.filter) return;
  state.filter = id;
  els.pop.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === id)));
  els.garments.classList.add("is-swapping");
  setTimeout(() => {
    state.list = id === "todos" ? PRODUCTS : PRODUCTS.filter((p) => p.collection === id);
    renderRail();
    els.garments.classList.remove("is-swapping");
  }, reduceMotion ? 0 : 320);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-on");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.remove("is-on"), 2600);
}

function onResize() {
  clearTimeout(onResize._t);
  onResize._t = setTimeout(() => {
    const keep = state.open;
    els.garments.classList.add("no-anim");
    const before = state.L && state.L.mode;
    renderRail();
    if (keep >= 0 && keep < state.list.length && (state.L.mode === "fit" || before === state.L.mode)) {
      applyPositions(keep, false);
      if (state.L.mode === "scroll") scrollToIndex(keep, false);
    }
    if (state.detail >= 0) {
      els.buttons[state.detail]?.classList.add("is-lifted");
      const D = detailLayout();
      const big = els.stage.querySelector(".big");
      if (big) Object.assign(big.style, { left: `${D.img.x}px`, top: `${D.img.y}px`, width: `${D.img.w}px`, height: `${D.img.h}px` });
      placeDetailChrome(D);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => els.garments.classList.remove("no-anim")));
  }, 120);
}

function onReady() {
  Object.assign(els, {
    card: document.getElementById("card"),
    rack: document.getElementById("rack"),
    rail: document.getElementById("rail-scroll"),
    garments: document.getElementById("garments"),
    marquee: document.getElementById("marquee-track"),
    focus: document.getElementById("focus"),
    stage: document.getElementById("stage"),
    labels: document.getElementById("labels"),
    counter: document.getElementById("counter"),
    prev: document.getElementById("prev"),
    next: document.getElementById("next"),
    close: document.getElementById("focus-close"),
    live: document.getElementById("live"),
    toast: document.getElementById("toast"),
    pop: document.getElementById("percheros-pop"),
    perchBtn: document.getElementById("percheros-btn"),
  });

  renderRail();
  renderMarquee();

  /* rail: hover turns a garment to the front */
  els.garments.addEventListener("pointerdown", (e) => { state.pointer = e.pointerType; });
  els.garments.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || state.L.mode !== "fit" || state.detail >= 0) return;
    const b = e.target.closest(".g");
    if (!b) return;
    clearTimeout(state.leaveTimer);
    setOpen(+b.dataset.i);
  });
  els.rail.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse" || state.L.mode !== "fit") return;
    clearTimeout(state.leaveTimer);
    state.leaveTimer = setTimeout(() => { if (state.detail < 0) setOpen(-1); }, 220);
  });
  els.garments.addEventListener("focusin", (e) => {
    const b = e.target.closest(".g");
    if (!b || state.detail >= 0) return;
    const i = +b.dataset.i;
    if (state.L.mode === "scroll") scrollToIndex(i);
    else setOpen(i);
  });
  els.garments.addEventListener("click", (e) => {
    const b = e.target.closest(".g");
    if (!b) return;
    const i = +b.dataset.i;
    const touchy = state.pointer !== "mouse" && e.detail !== 0;
    if (state.L.mode === "scroll" && i !== state.open) { scrollToIndex(i); return; }
    if (state.L.mode === "fit" && touchy && i !== state.open) { setOpen(i); return; }
    openDetail(i);
  });
  els.rail.addEventListener("scroll", onRailScroll, { passive: true });

  /* detail */
  els.prev.addEventListener("click", () => go(-1));
  els.next.addEventListener("click", () => go(1));
  els.close.addEventListener("click", closeDetail);
  let swipe = null;
  els.focus.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, .labels")) return;
    swipe = { x: e.clientX, y: e.clientY, moved: false };
  });
  els.focus.addEventListener("pointermove", (e) => {
    if (swipe && Math.abs(e.clientX - swipe.x) > 10) swipe.moved = true;
  });
  els.focus.addEventListener("pointerup", (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    const wasSwipe = swipe.moved && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy);
    const onShirt = e.target.classList.contains("big");
    swipe = null;
    if (wasSwipe) go(dx < 0 ? 1 : -1);
    else if (!onShirt && (e.target === els.focus || e.target === els.stage)) closeDetail();
  });
  els.labels.addEventListener("click", (e) => {
    const s = e.target.closest(".size-btn");
    if (s) {
      state.size = s.dataset.size;
      els.labels.querySelectorAll(".size-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === s)));
      return;
    }
    if (e.target.closest(".add-btn")) showToast(`Vista previa: ${state.list[state.detail].name} (talla ${state.size}) anotada. No hay checkout todavía.`);
  });

  /* nav */
  els.perchBtn.addEventListener("click", () => {
    const open = els.pop.hidden;
    els.pop.hidden = !open;
    els.perchBtn.setAttribute("aria-expanded", String(open));
  });
  els.pop.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-filter]");
    if (!b) return;
    setFilter(b.dataset.filter);
    els.pop.hidden = true;
    els.perchBtn.setAttribute("aria-expanded", "false");
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-menu")) { els.pop.hidden = true; els.perchBtn.setAttribute("aria-expanded", "false"); }
  });
  document.querySelectorAll("[data-toast]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    showToast(a.dataset.toast);
  }));
  document.getElementById("see-availability").addEventListener("click", () => {
    showToast("Vista previa: tallas S–XL en el lote 01. Nada está a la venta todavía.");
  });

  document.addEventListener("keydown", (e) => {
    if (state.detail >= 0) {
      if (e.key === "Escape") closeDetail();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      return;
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const cur = document.activeElement.closest?.(".g");
    const n = state.list.length;
    const i = cur ? +cur.dataset.i : state.open;
    const j = clamp((i < 0 ? (e.key === "ArrowRight" ? -1 : n) : i) + (e.key === "ArrowRight" ? 1 : -1), 0, n - 1);
    els.buttons[j].focus({ preventScroll: true });
    e.preventDefault();
  });

  window.addEventListener("resize", onResize);

  // warm up the front views so the first turn on the rail is instant
  const warm = () => PRODUCTS.forEach((p) => { const im = new Image(); im.decoding = "async"; im.src = p.front; });
  if ("requestIdleCallback" in window) requestIdleCallback(warm, { timeout: 1500 });
  else setTimeout(warm, 600);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
else onReady();
