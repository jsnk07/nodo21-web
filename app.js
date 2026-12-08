/* NODO21 — vista previa del closet (estilo riel de perfil, ref. Inspora).
   side: vista de perfil en gancho (riel). front: vista frontal (ficha). */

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

// side image geometry (340x1100 canvas): hook wire spans x 170; garment body span
const SIDE = { w: 340, h: 1100, hookX: 170, bodyX0: 72, bodyX1: 268 };
// front image geometry (900x1089): hook apex y≈56
const FRONT = { w: 900, h: 1089, hookY: 56, contentBottom: 1062 };

const state = { filter: "todos", openId: null, size: "M", busy: false, sourceBtn: null };
const els = {};
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => window.matchMedia("(max-width: 760px)").matches;

function visibleProducts() {
  return state.filter === "todos" ? PRODUCTS : PRODUCTS.filter((p) => p.collection === state.filter);
}

function renderRail() {
  const list = visibleProducts();
  els.garments.innerHTML = list.map((p) => `
    <button type="button" class="garment" data-id="${p.id}"
      aria-label="Ver ${p.name}, ${p.garment}, ${p.price} dólares">
      <span class="rig"><img src="${p.side}" alt="" width="340" height="1100" draggable="false"></span>
    </button>`).join("");
  const label = { todos: "todas las prendas", estampadas: "Estampadas", casual: "Casual", vestir: "Vestir" }[state.filter];
  els.live.textContent = `Perchero ${label}, ${list.length} prendas.`;
  els.rail.scrollTo({ left: 0, behavior: "instant" });
}

function renderMarquee() {
  const unit = MARQUEE.map((t) => `<span>${t}</span><i>•</i>`).join("");
  els.marquee.innerHTML = unit.repeat(8);
}

function setFilter(id) {
  state.filter = id;
  els.pop.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === id)));
  renderRail();
}

/* ---------- detail ---------- */
function layoutFor(product) {
  const card = els.card.getBoundingClientRect();
  const mobile = isMobile();
  if (!mobile) {
    const frontH = Math.min(card.height * 0.66, 560);
    const scale = frontH / FRONT.h;
    const frontW = FRONT.w * scale;
    const cx = card.width * 0.37;
    const top = card.height * 0.47 - frontH / 2 + 6;
    return {
      mobile, card,
      target: { x: cx - frontW / 2, y: top, w: frontW, h: frontH },
      labels: { x: card.width * 0.62, y: card.height * 0.5, w: Math.min(300, card.width * 0.3) },
    };
  }
  const frontH = card.height * 0.56;
  const scale = frontH / FRONT.h;
  const frontW = FRONT.w * scale;
  return {
    mobile, card,
    target: { x: card.width / 2 - frontW / 2, y: card.height * 0.075, w: frontW, h: frontH },
    labels: null,
  };
}

function sourceRect(btn) {
  const img = btn.querySelector("img");
  const r = img.getBoundingClientRect();
  const card = els.card.getBoundingClientRect();
  return { x: r.left - card.left, y: r.top - card.top, w: r.width, h: r.height };
}

function placeFlyer(rect) {
  els.flyer.style.width = `${rect.w}px`;
  els.flyer.style.height = `${rect.h}px`;
  els.flyer.style.transform = `translate(${rect.x}px, ${rect.y}px)`;
}

function labelsHTML(p) {
  return `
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
    <button type="button" class="add-btn" data-add="${p.id}">Añadir · USD ${p.price}</button>
    <p class="pay-note">Paga con <strong>tarjeta</strong> (Wompi) o <strong>Bitcoin / Lightning</strong>.</p>
    <p class="mock-note">Vista previa · sin checkout</p>`;
}

function openDetail(id, btn) {
  if (state.busy || state.openId) return;
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  state.openId = id;
  state.size = "M";
  state.sourceBtn = btn;
  const L = layoutFor(p);
  const from = sourceRect(btn);

  els.faceSide.src = p.side;
  els.faceFront.src = p.front;
  els.faceFront.alt = `${p.name}, vista frontal`;
  els.labels.innerHTML = labelsHTML(p);
  if (!L.mobile) {
    els.labels.style.left = `${L.labels.x}px`;
    els.labels.style.top = `${L.labels.y}px`;
    els.labels.style.width = `${L.labels.w}px`;
    els.labels.style.transform = "";
  }
  els.focus.hidden = false;
  els.flip.style.transition = "none";
  els.flip.style.transform = "rotateY(0deg)";
  placeFlyer(from);
  btn.classList.add("is-away");
  els.card.classList.add("is-focus");

  const dur = reduceMotion ? 0 : 900;
  requestAnimationFrame(() => {
    els.flyer.style.transition = `transform ${dur}ms cubic-bezier(.22,.8,.2,1), width ${dur}ms cubic-bezier(.22,.8,.2,1), height ${dur}ms cubic-bezier(.22,.8,.2,1)`;
    els.flip.style.transition = `transform ${dur}ms cubic-bezier(.45,.05,.2,1)`;
    placeFlyer(L.target);
    els.flip.style.transform = "rotateY(180deg)";
    setTimeout(() => {
      els.labels.classList.add("is-in");
      els.focusClose.focus({ preventScroll: true });
    }, dur * 0.55);
  });
}

function closeDetail() {
  if (!state.openId) return;
  const btn = state.sourceBtn;
  const dur = reduceMotion ? 0 : 800;
  els.labels.classList.remove("is-in");
  els.card.classList.remove("is-focus");
  const back = btn && btn.isConnected ? sourceRect(btn) : null;
  els.flyer.style.transition = `transform ${dur}ms cubic-bezier(.4,.0,.2,1), width ${dur}ms cubic-bezier(.4,.0,.2,1), height ${dur}ms cubic-bezier(.4,.0,.2,1)`;
  els.flip.style.transition = `transform ${dur}ms cubic-bezier(.45,.05,.2,1)`;
  if (back) placeFlyer(back);
  els.flip.style.transform = "rotateY(0deg)";
  setTimeout(() => {
    els.focus.hidden = true;
    if (btn) { btn.classList.remove("is-away"); btn.focus({ preventScroll: true }); }
    state.openId = null;
  }, dur);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-on");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.remove("is-on"), 2600);
}

function onReady() {
  Object.assign(els, {
    card: document.getElementById("card"),
    garments: document.getElementById("garments"),
    rail: document.getElementById("rail-scroll"),
    marquee: document.getElementById("marquee-track"),
    focus: document.getElementById("focus"),
    flyer: document.getElementById("flyer"),
    flip: document.getElementById("flip"),
    faceSide: document.getElementById("face-side"),
    faceFront: document.getElementById("face-front"),
    labels: document.getElementById("labels"),
    focusClose: document.getElementById("focus-close"),
    live: document.getElementById("live"),
    toast: document.getElementById("toast"),
    pop: document.getElementById("percheros-pop"),
    perchBtn: document.getElementById("percheros-btn"),
  });

  renderRail();
  renderMarquee();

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

  els.garments.addEventListener("click", (e) => {
    const btn = e.target.closest(".garment");
    if (btn) openDetail(btn.dataset.id, btn);
  });

  document.getElementById("see-availability").addEventListener("click", () => {
    showToast("Vista previa: tallas S–XL disponibles en el lote 01. Nada está a la venta todavía.");
  });

  els.focusClose.addEventListener("click", closeDetail);
  els.focus.addEventListener("click", (e) => {
    if (e.target === els.focus) closeDetail();
  });
  els.labels.addEventListener("click", (e) => {
    const s = e.target.closest(".size-btn");
    if (s) {
      state.size = s.dataset.size;
      els.labels.querySelectorAll(".size-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === s)));
      return;
    }
    if (e.target.closest(".add-btn")) showToast("Vista previa: prenda anotada en la bolsa. No hay checkout todavía.");
  });
  // clicking the blurred rack area closes
  document.getElementById("rack").addEventListener("click", (e) => {
    if (state.openId && !e.target.closest(".garment")) closeDetail();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.openId) closeDetail();
      return;
    }
    if (state.openId) return;
    if (e.key === "ArrowLeft") els.rail.scrollBy({ left: -240, behavior: "smooth" });
    if (e.key === "ArrowRight") els.rail.scrollBy({ left: 240, behavior: "smooth" });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
else onReady();

window.NODO21 = { PRODUCTS, openDetail, closeDetail, setFilter };
