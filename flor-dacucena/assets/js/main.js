/* =========================================================
   FLOR D’AÇUCENA PRESENTES · interações e animações
   ========================================================= */

/* ---------- CONFIGURAÇÃO: edite aqui ---------- */
const CONFIG = {
  // Número do WhatsApp com DDI + DDD, só números. Ex.: 5511999998888
  whatsapp: "5575998264324",
  whatsappDisplay: "(75) 99826-4324",
  address: "Av. Mario Andreazza, 174, Loja · Centro, Esplanada - BA · CEP 48370-000",
  mapsQuery: "Avenida Mario Andreazza, 174, Centro, Esplanada - BA, 48370-000",
};

/* Produtos da coleção — altere nomes, preços e fotos livremente.
   category: "buque" | "arranjo" | "decor" */
const PRODUCTS = [
  { name: "Rubi Noir", desc: "Rosas colombianas, gipsofila e papel noir", price: 349, img: "rubi-noir.jpg", category: "buque", tag: "Mais amado" },
  { name: "Céu de Lírios", desc: "Lírios azuis e flores do campo", price: 389, img: "lirios-azuis.jpg", category: "buque", tag: "Exclusivo" },
  { name: "Tulipa Aurora", desc: "Tulipas rosadas em hastes longas", price: 279, img: "tulipas-rosa.jpg", category: "arranjo" },
  { name: "Lírio Dourado", desc: "Lírios brancos perfumados", price: 259, img: "lirio-dourado.jpg", category: "arranjo" },
  { name: "Paixão Escarlate", desc: "24 rosas vermelhas e laço de cetim", price: 429, img: "paixao-escarlate.jpg", category: "buque", tag: "Premium" },
  { name: "Blush de Lírios", desc: "Lírios rosados em vaso de vidro", price: 319, img: "lirios-blush.jpg", category: "arranjo" },
  { name: "Rosé Encanto", desc: "Rosas, lírios e delicadezas em rosa", price: 299, img: "rose-encanto.jpg", category: "buque" },
  { name: "Hortênsia Serena", desc: "Arranjo para ambientes com vela", price: 239, img: "hortensia.jpg", category: "decor", tag: "Decor" },
];

/* ---------- helpers ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
const waLink = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

document.body.classList.add("is-loading");

/* ---------- Links de contato ---------- */
function bindContactLinks(root = document) {
  $$("[data-wa]", root).forEach((a) => {
    a.href = waLink(a.dataset.wa || "Olá!");
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$("[data-map]", root).forEach((a) => {
    a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.mapsQuery)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });
}
$$("[data-wa-display]").forEach((el) => (el.textContent = CONFIG.whatsappDisplay));
$$("[data-address]").forEach((el) => (el.textContent = CONFIG.address));
$("#year").textContent = new Date().getFullYear();

/* Horário de funcionamento (horário da Bahia). Minutos desde 00h; null = fechado.
   Índice: 0 = domingo … 6 = sábado */
const HOURS = [null, [480, 1080], [480, 1080], [480, 1080], [480, 1080], [480, 1080], [450, 870]];
(function openStatus() {
  const el = $("[data-open-status]");
  if (!el) return;
  try {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: "America/Bahia", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false })
        .formatToParts(new Date()).map((p) => [p.type, p.value])
    );
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
    const mins = (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10);
    const h = HOURS[day];
    const open = !!h && mins >= h[0] && mins < h[1];
    el.textContent = open ? "Aberto agora" : "Fechado no momento";
    el.classList.add(open ? "is-open" : "is-closed");
  } catch { el.remove(); }
})();

/* ---------- Produtos ---------- */
const productsEl = $("#products");
productsEl.innerHTML = PRODUCTS.map(
  (p, i) => `
  <article class="product" data-category="${p.category}" data-reveal style="--d:${(i % 4) * 0.08}s">
    <div class="product__media" data-cursor="view">
      ${p.tag ? `<span class="product__tag">${p.tag}</span>` : ""}
      <button class="product__like" aria-label="Favoritar ${p.name}" aria-pressed="false"><svg><use href="#heart"/></svg></button>
      <img src="assets/img/${p.img}" alt="${p.name} — ${p.desc}" loading="lazy" />
      <div class="product__cta">
        <a href="#" class="btn btn--rose" data-wa="Olá! Tenho interesse no ${p.name} (${brl(p.price)}). Pode me passar mais detalhes?">
          <svg><use href="#whatsapp"/></svg><span>Encomendar</span>
        </a>
      </div>
    </div>
    <div class="product__info">
      <div>
        <h3 class="product__name">${p.name}</h3>
        <p class="product__desc">${p.desc}</p>
      </div>
      <p class="product__price">a partir de<strong>${brl(p.price)}</strong></p>
    </div>
  </article>`
).join("");
bindContactLinks();

/* Favoritar com explosão de pétalas */
const liked = new Set(JSON.parse(safeGet("acucena-likes") || "[]"));
function safeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch {} }
$$(".product__like").forEach((btn, i) => {
  const name = PRODUCTS[i].name;
  if (liked.has(name)) { btn.classList.add("is-liked"); btn.setAttribute("aria-pressed", "true"); }
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const on = !btn.classList.contains("is-liked");
    btn.classList.toggle("is-liked", on);
    btn.setAttribute("aria-pressed", on);
    on ? liked.add(name) : liked.delete(name);
    safeSet("acucena-likes", JSON.stringify([...liked]));
    if (on) {
      for (let k = 0; k < 8; k++) {
        const s = document.createElement("span");
        s.className = "burst";
        const a = (k / 8) * Math.PI * 2;
        s.style.setProperty("--x", `${Math.cos(a) * 28}px`);
        s.style.setProperty("--y", `${Math.sin(a) * 28}px`);
        btn.appendChild(s);
        setTimeout(() => s.remove(), 700);
      }
      toast(`${name} adicionado aos favoritos ♡`);
    }
  });
});

/* Filtro por abas */
const tabs = $$(".tab");
const pill = $(".tabs__pill");
function movePill(t) {
  pill.style.width = `${t.offsetWidth}px`;
  pill.style.transform = `translate(${t.offsetLeft}px, ${t.offsetTop - 5}px)`;
}
tabs.forEach((t) =>
  t.addEventListener("click", () => {
    tabs.forEach((x) => { x.classList.toggle("is-active", x === t); x.setAttribute("aria-selected", x === t); });
    movePill(t);
    const f = t.dataset.filter;
    const cards = $$(".product");
    cards.forEach((c) => c.classList.add("is-out"));
    setTimeout(() => {
      cards.forEach((c) => {
        const show = f === "all" || c.dataset.category === f;
        c.classList.toggle("is-hidden", !show);
        c.classList.add("in");
      });
      requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach((c) => c.classList.remove("is-out"))));
    }, 350);
  })
);
window.addEventListener("resize", () => movePill($(".tab.is-active")));

/* ---------- Divisão de texto ---------- */
$$("[data-chars]").forEach((el) => {
  el.innerHTML = [...el.textContent].map((c, i) => `<span class="char" style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("");
});
$$("[data-words]").forEach((el) => {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "w";
          w.innerHTML = `<span class="wi" style="--i:${i++}">${part}</span>`;
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
});

/* ---------- Preloader ---------- */
const start = performance.now();
function finishLoading() {
  const wait = Math.max(0, (reduceMotion ? 0 : 1900) - (performance.now() - start));
  setTimeout(() => {
    document.body.classList.remove("is-loading");
    document.body.classList.add("loaded");
    movePill($(".tab.is-active"));
    setTimeout(() => $$(".hero [data-count]").forEach(countUp), 1800);
  }, wait);
}
if (document.readyState === "complete") finishLoading();
else window.addEventListener("load", finishLoading);
setTimeout(() => !document.body.classList.contains("loaded") && finishLoading(), 4500);

/* ---------- Reveal ao rolar ---------- */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add("in");
      io.unobserve(el);
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
);
$$("[data-reveal]:not([data-reveal='clip']), [data-words]").forEach((el) => io.observe(el));

/* Imagens com clip-path: o elemento recortado não é "visível" para o
   IntersectionObserver, então observamos o elemento pai. */
const clipIO = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      $$(":scope > [data-reveal='clip']", e.target).forEach((el) => {
        el.classList.add("in");
        setTimeout(() => el.classList.add("is-settled"), 2400);
      });
      clipIO.unobserve(e.target);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
);
new Set($$("[data-reveal='clip']").map((el) => el.parentElement)).forEach((p) => clipIO.observe(p));

/* ---------- Contadores ---------- */
function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const end = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.decimals || 0, 10);
  const dur = 2000;
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - p, 4);
    el.textContent = (end * e).toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Header, progresso, parallax ---------- */
const header = $("#header");
const progress = $(".progress");
const waFloat = $(".wa-float");
const parallaxEls = $$("[data-speed]");
const sections = $$("main section[id]");
const navLinks = $$(".nav__link");
let lastY = window.scrollY;
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header.classList.toggle("is-scrolled", y > 40);
  if (!document.body.classList.contains("menu-open")) header.classList.toggle("is-hidden", y > lastY && y > 500);
  waFloat.classList.toggle("is-visible", y > innerHeight * 0.6);
  lastY = y;

  if (!reduceMotion) {
    parallaxEls.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const center = r.top + r.height / 2 - innerHeight / 2;
      img.style.setProperty("--py", `${(center * parseFloat(img.dataset.speed)).toFixed(1)}px`);
    });
  }

  let current = "";
  sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
  navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${current}`));
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();

/* ---------- Menu mobile ---------- */
const burger = $("#burger");
function toggleMenu(force) {
  const open = force ?? !document.body.classList.contains("menu-open");
  document.body.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
burger.addEventListener("click", () => toggleMenu());
$$("#nav a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { toggleMenu(false); closeLightbox(); } });

/* ---------- Cursor personalizado ---------- */
if (finePointer && !reduceMotion) {
  document.documentElement.classList.add("has-cursor");
  const cursor = $(".cursor");
  const dot = $(".cursor__dot");
  const ring = $(".cursor__ring");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  cursor.style.opacity = 0;
  window.addEventListener("mousemove", (e) => { cursor.style.opacity = 1; mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`; });
  (function loop() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener("mouseover", (e) => {
    const view = e.target.closest("[data-cursor='view'], [data-lightbox]");
    const hov = e.target.closest("a, button, input, select, textarea, .tab");
    cursor.classList.toggle("is-view", !!view && !hov?.closest(".product__like, .product__cta"));
    cursor.classList.toggle("is-hover", !!hov && !view);
  });
  document.addEventListener("mouseleave", () => (cursor.style.opacity = 0));
  document.addEventListener("mouseenter", () => (cursor.style.opacity = 1));

  /* Botões magnéticos */
  $$(".magnetic").forEach((b) => {
    b.addEventListener("mousemove", (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.28;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      b.style.transform = `translate(${x}px, ${y}px)`;
    });
    b.addEventListener("mouseleave", () => (b.style.transform = ""));
  });

  /* Tilt 3D no hero */
  const tilt = $("[data-tilt]");
  const hero = $(".hero");
  hero.addEventListener("mousemove", (e) => {
    const x = e.clientX / innerWidth - 0.5;
    const y = e.clientY / innerHeight - 0.5;
    tilt.style.transform = `perspective(1200px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });
  hero.addEventListener("mouseleave", () => (tilt.style.transform = ""));
}

/* ---------- Pétalas caindo (canvas) ---------- */
(function petals() {
  const canvas = $(".petals");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  const colors = ["#e7899b", "#f4c6cf", "#c9566f", "#8f1d2c", "#f7d9c4"];
  let W, H, list = [], running = true, dpr = Math.min(devicePixelRatio || 1, 2);

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(26, W / 55));
    list = Array.from({ length: n }, () => make(true));
  }
  function make(initial) {
    return {
      x: Math.random() * W, y: initial ? Math.random() * H : -20,
      s: 6 + Math.random() * 9, vy: 0.35 + Math.random() * 0.7, vx: -0.2 + Math.random() * 0.5,
      r: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.03,
      sw: Math.random() * Math.PI * 2, swS: 0.01 + Math.random() * 0.02,
      flip: Math.random() * Math.PI * 2,
      c: colors[(Math.random() * colors.length) | 0], a: 0.45 + Math.random() * 0.45,
    };
  }
  function draw(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.7 + 0.3);
    ctx.globalAlpha = p.a;
    const g = ctx.createLinearGradient(0, -p.s, 0, p.s);
    g.addColorStop(0, p.c); g.addColorStop(1, "rgba(255,255,255,.35)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -p.s);
    ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.6, p.s * 0.7, p.s * 0.6, 0, p.s);
    ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.6, -p.s * 0.9, -p.s * 0.6, 0, -p.s);
    ctx.fill();
    ctx.restore();
  }
  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    list.forEach((p, i) => {
      p.sw += p.swS; p.flip += 0.02;
      p.x += p.vx + Math.sin(p.sw) * 0.6; p.y += p.vy; p.r += p.vr;
      if (p.y > H + 20 || p.x < -30 || p.x > W + 30) list[i] = make(false);
      draw(p);
    });
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(tick);
  }).observe(canvas);
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(tick);
})();

/* ---------- Depoimentos ---------- */
(function slider() {
  const slides = $$(".slide");
  const dotsWrap = $(".slider__dots");
  let idx = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `Depoimento ${i + 1}`);
    b.addEventListener("click", () => go(i));
    dotsWrap.appendChild(b);
  });
  const dots = $$("button", dotsWrap);
  function go(i) {
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === idx));
    dots.forEach((d, k) => { d.classList.remove("is-active"); void d.offsetWidth; d.classList.toggle("is-active", k === idx); });
    clearTimeout(timer);
    timer = setTimeout(() => go(idx + 1), 6000);
  }
  go(0);
  let sx = 0;
  const sl = $(".slider");
  sl.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  sl.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1)); });
})();

/* ---------- Lightbox ---------- */
const lb = $("#lightbox");
const lbImg = $("img", lb);
const gallery = $$("[data-lightbox]");
let lbIdx = 0;
function openLightbox(i) {
  lbIdx = (i + gallery.length) % gallery.length;
  const a = gallery[lbIdx];
  lbImg.src = a.getAttribute("href");
  lbImg.alt = $("img", a).alt;
  lb.classList.add("is-open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  if (!lb.classList.contains("is-open")) return;
  lb.classList.remove("is-open");
  lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
gallery.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); openLightbox(i); }));
$(".lightbox__close").addEventListener("click", closeLightbox);
$(".lightbox__prev").addEventListener("click", () => openLightbox(lbIdx - 1));
$(".lightbox__next").addEventListener("click", () => openLightbox(lbIdx + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (!lb.classList.contains("is-open")) return;
  if (e.key === "ArrowRight") openLightbox(lbIdx + 1);
  if (e.key === "ArrowLeft") openLightbox(lbIdx - 1);
});

/* ---------- Formulário → WhatsApp ---------- */
const form = $("#orderForm");
const dateInput = $("#f-date");
dateInput.min = new Date().toISOString().split("T")[0];
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#f-name"), occ = $("#f-occ");
  let ok = true;
  [name, occ].forEach((f) => {
    const bad = !f.value.trim();
    f.parentElement.classList.toggle("is-invalid", bad);
    if (bad) ok = false;
  });
  const note = $(".form__note");
  if (!ok) { note.textContent = "Preencha seu nome e a ocasião, por favor."; return; }
  const d = dateInput.value ? new Date(dateInput.value + "T12:00").toLocaleDateString("pt-BR") : "a combinar";
  const msg = [
    `Olá, Flor D’Açucena! Meu nome é ${name.value.trim()}.`,
    `Gostaria de um buquê/arranjo personalizado.`,
    `• Ocasião: ${occ.value}`,
    `• Data desejada: ${d}`,
    $("#f-msg").value.trim() ? `• Detalhes: ${$("#f-msg").value.trim()}` : "",
  ].filter(Boolean).join("\n");
  note.textContent = "Abrindo o WhatsApp…";
  const link = document.createElement("a");
  link.href = waLink(msg); link.target = "_blank"; link.rel = "noopener";
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => (note.textContent = "Obrigado! Responderemos rapidinho. ♡"), 1200);
});
$$(".form input, .form select").forEach((f) => f.addEventListener("input", () => f.parentElement.classList.remove("is-invalid")));

/* ---------- Toast ---------- */
let toastT;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("is-show"), 2400);
}
