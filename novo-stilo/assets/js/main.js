/* =========================================================
   NOVO STILO BARBEARIA · interações e animações
   ========================================================= */

/* ---------- CONFIGURAÇÃO: edite aqui ---------- */
const CONFIG = {
  // WhatsApp com DDI + DDD, só números (ex.: 5575999998888).
  // Enquanto estiver vazio, os botões de agendar abrem o Instagram.
  whatsapp: "",
  instagram: "https://www.instagram.com/barbearia_novo_stiloo/",
  since: 2020,
};

/* Tabela de serviços — altere nomes, descrições e preços livremente. */
const SERVICES = [
  { name: "Corte masculino", desc: "Tesoura e máquina, com acabamento na navalha", price: 35 },
  { name: "Degradê", desc: "Fade baixo, médio ou alto, na régua", price: 40, tag: "Mais pedido" },
  { name: "Barba", desc: "Toalha quente, navalha e balm", price: 25 },
  { name: "Corte + barba", desc: "O combo completo", price: 55 },
  { name: "Platinado / luzes", desc: "Descoloração e matização", price: 90, from: true },
  { name: "Tranças", desc: "Nagô, box braids e mais", price: 80, from: true },
  { name: "Pigmentação", desc: "Barba ou cabelo", price: 20 },
  { name: "Sobrancelha", desc: "Na navalha ou na pinça", price: 10 },
];

/* ---------- helpers ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
const hasWa = /^\d{10,15}$/.test(CONFIG.whatsapp);
const bookLink = (msg) => (hasWa ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}` : CONFIG.instagram);

/* ---------- Serviços ---------- */
$("#menu").innerHTML = SERVICES.map(
  (s, i) => `
  <li class="menu__item" data-reveal style="--d:${(i % 4) * 0.06}s">
    <span class="menu__name"><svg><use href="#i-scissors"/></svg>${s.name}${s.tag ? `<span class="menu__tag">${s.tag}</span>` : ""}</span>
    <span class="menu__price">${s.from ? "<small>a partir de</small>" : ""}${brl(s.price)}</span>
    <span class="menu__desc">${s.desc}</span>
  </li>`
).join("");
$("#f-service").insertAdjacentHTML("beforeend", SERVICES.map((s) => `<option>${s.name}</option>`).join(""));

/* ---------- Links ---------- */
$$("[data-book]").forEach((a) => {
  a.href = bookLink(a.dataset.book);
  a.target = "_blank";
  a.rel = "noopener";
});
$$("[data-ig]").forEach((a) => {
  a.href = CONFIG.instagram;
  a.target = "_blank";
  a.rel = "noopener";
});
if (!hasWa) {
  $$("[data-contact-label]").forEach((el) => (el.textContent = "Agende pelo Direct"));
  $$(".float-book use, .form .btn use").forEach((u) => u.setAttribute("href", "#i-ig"));
}
$("#year").textContent = new Date().getFullYear();
$$("[data-years]").forEach((el) => (el.dataset.count = new Date().getFullYear() - CONFIG.since));

/* ---------- Preloader ---------- */
const t0 = performance.now();
function ready() {
  const wait = Math.max(0, (reduce ? 0 : 1700) - (performance.now() - t0));
  setTimeout(() => {
    document.body.classList.remove("is-loading");
    document.body.classList.add("loaded");
    setTimeout(() => $$(".hero [data-count]").forEach(count), 1500);
  }, wait);
}
document.readyState === "complete" ? ready() : addEventListener("load", ready);
setTimeout(() => document.body.classList.contains("loaded") || ready(), 4000);

/* ---------- Reveal ao rolar ---------- */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll?.("[data-count]").forEach(count);
    if (e.target.matches("[data-count]")) count(e.target);
    io.unobserve(e.target);
  }),
  { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
);
$$("[data-reveal]:not([data-reveal='clip']), [data-razor], [data-cut], .stat").forEach((el) => io.observe(el));

/* Elementos com clip-path: observar o pai (o recorte esconde o próprio elemento do observer) */
const clipIO = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    $$(":scope > [data-reveal='clip']", e.target).forEach((el) => el.classList.add("in"));
    clipIO.unobserve(e.target);
  }),
  { threshold: 0.15 }
);
new Set($$("[data-reveal='clip']").map((el) => el.parentElement)).forEach((p) => clipIO.observe(p));

/* ---------- Contadores ---------- */
function count(el) {
  if (el.dataset.done) return;
  el.dataset.done = 1;
  const end = +el.dataset.count;
  const plain = "plain" in el.dataset;
  const start = plain ? end - 60 : 0;
  const dur = 1800, t = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t) / dur), k = 1 - Math.pow(1 - p, 4);
    const v = Math.round(start + (end - start) * k);
    el.textContent = plain ? v : v.toLocaleString("pt-BR");
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Header, link ativo, botão flutuante ---------- */
const header = $("#header");
const floatBtn = $(".float-book");
const sections = $$("main section[id]");
const links = $$(".nav__link");
let lastY = scrollY, ticking = false;
function onScroll() {
  const y = scrollY;
  header.classList.toggle("is-scrolled", y > 30);
  if (!document.body.classList.contains("menu-open")) header.classList.toggle("is-hidden", y > lastY && y > 600);
  floatBtn.classList.toggle("is-visible", y > innerHeight * 0.7);
  lastY = y;
  let cur = "inicio";
  sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
  links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${cur}`));
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();

/* ---------- Menu mobile ---------- */
const burger = $("#burger");
function menu(open = !document.body.classList.contains("menu-open")) {
  document.body.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
burger.addEventListener("click", () => menu());
$$("#nav a").forEach((a) => a.addEventListener("click", () => menu(false)));
addEventListener("keydown", (e) => e.key === "Escape" && menu(false));

/* ---------- Cursor tesoura + cabelinhos caindo ---------- */
if (fine && !reduce) {
  document.documentElement.classList.add("has-cursor");
  const cursor = $(".cursor");
  let x = -100, y = -100, cx = x, cy = y;
  addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cursor.style.opacity = 1; });
  document.addEventListener("mouseleave", () => (cursor.style.opacity = 0));
  (function loop() {
    cx += (x - cx) * 0.35; cy += (y - cy) * 0.35;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener("mouseover", (e) => cursor.classList.toggle("is-hover", !!e.target.closest("a, button, input, select, .menu__item, .tile")));
  addEventListener("mousedown", (e) => {
    cursor.classList.add("is-snip");
    setTimeout(() => cursor.classList.remove("is-snip"), 160);
    for (let i = 0; i < 7; i++) {
      const h = document.createElement("span");
      h.className = "hair";
      h.style.left = `${e.clientX + (Math.random() * 16 - 8)}px`;
      h.style.top = `${e.clientY + (Math.random() * 8 - 4)}px`;
      h.style.setProperty("--x", `${Math.random() * 50 - 25}px`);
      h.style.setProperty("--r", `${Math.random() * 360 - 180}deg`);
      h.style.height = `${8 + Math.random() * 8}px`;
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1000);
    }
  });
}

/* ---------- Agendamento ---------- */
const form = $("#bookForm");
const date = $("#f-date");
date.min = new Date().toISOString().split("T")[0];
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#f-name"), svc = $("#f-service");
  let ok = true;
  [name, svc, date].forEach((f) => {
    const bad = !f.value.trim();
    f.parentElement.classList.toggle("is-invalid", bad);
    if (bad) ok = false;
  });
  const note = $(".form__note");
  if (!ok) { note.textContent = "Preencha nome, serviço e dia, por favor."; return; }
  const d = new Date(date.value + "T12:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" });
  const msg = `Olá, Novo Stilo! Meu nome é ${name.value.trim()}.\nQuero agendar: ${svc.value}\nDia: ${d}\nHorário: ${$("#f-time").value || "qualquer horário"}`;
  const a = document.createElement("a");
  a.href = bookLink(msg); a.target = "_blank"; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
  note.textContent = hasWa ? "Abrindo o WhatsApp… é só enviar a mensagem!" : "Abrindo o Instagram… chame a gente no Direct!";
});
$$(".form input, .form select").forEach((f) => f.addEventListener("input", () => f.parentElement.classList.remove("is-invalid")));
