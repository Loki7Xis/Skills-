(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollToEl = (el, offset = 0) => {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    if (lenis) lenis.scrollTo(y, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const el = id === 'inicio' ? document.body : document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    scrollToEl(el, id === 'cardapio' ? -60 : 0);
  });

  /* ---------------- open / closed (Salvador time) ---------------- */
  const status = $('#status');
  const updateStatus = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bahia', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = get('weekday');
    const mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    const open = day !== 'Tue' && mins >= 12 * 60 && mins < 20 * 60;
    status.classList.toggle('open', open);
    status.textContent = open ? 'Aberto agora' : (day !== 'Tue' && mins < 12 * 60 ? 'Abre às 12h' : 'Fechado agora');
  };
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------------- header ---------------- */
  const top = $('#top');
  const onScrollHeader = () => top.classList.toggle('is-solid', window.scrollY > 12);

  /* ---------------- hero frame sequence ---------------- */
  const FRAMES = 30;
  const hero = $('.hero');
  const canvas = $('#seq');
  const ctx = canvas.getContext('2d', { alpha: false });
  const loader = $('#loader');
  const beats = $$('.beat');
  const imgs = new Array(FRAMES);
  let loaded = 0;
  let cur = 0, target = 0, lastDrawn = -1, lastT = 0, running = false, beatIdx = 0;

  const sizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    lastDrawn = -1;
    draw(cur, true);
  };

  const drawImg = (img) => {
    const cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  function draw(f, force) {
    if (!force && Math.abs(f - lastDrawn) < 0.002) return;
    const a = Math.floor(f), b = Math.min(a + 1, FRAMES - 1), t = f - a;
    const ia = imgs[a], ib = imgs[b];
    if (!ia || !ia.complete || !ia.naturalWidth) return;
    ctx.globalAlpha = 1;
    drawImg(ia);
    // cross-dissolve into the next frame: 30 frames read as continuous motion
    if (t > 0.001 && ib && ib.complete && ib.naturalWidth) {
      ctx.globalAlpha = t;
      drawImg(ib);
      ctx.globalAlpha = 1;
    }
    lastDrawn = f;
  }

  const heroProgress = () => {
    const r = hero.getBoundingClientRect();
    const span = hero.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / span));
  };

  const setBeat = (f) => {
    // frame 1 = logo, 2–18 = the real cup steaming, 19+ = it turns back into the logo
    const i = f < 1.2 ? 0 : f < 18.5 ? 1 : 2;
    if (i === beatIdx) return;
    beatIdx = i;
    beats.forEach((b, k) => {
      b.classList.toggle('is-on', k === i);
      b.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
  };

  const tick = (now) => {
    const dt = Math.min(64, now - (lastT || now)) / 1000;
    lastT = now;
    if (reduce) cur = target;
    else cur += (target - cur) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - cur) < 0.001) cur = target;
    draw(cur);
    setBeat(cur);
    if (cur !== target) requestAnimationFrame(tick);
    else { running = false; lastT = 0; }
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };

  const onScrollHero = () => {
    const p = heroProgress();
    hero.classList.toggle('is-scrolled', p > 0.02);
    // hold the first and last frame briefly at each end
    const q = Math.min(1, Math.max(0, (p - 0.03) / 0.9));
    target = q * (FRAMES - 1);
    kick();
  };

  // load first frame eagerly, the rest in order
  const load = (i) => new Promise((res) => {
    const im = new Image();
    im.decoding = 'async';
    im.src = `assets/frames/f${String(i + 1).padStart(2, '0')}.webp`;
    imgs[i] = im;
    const done = () => { loaded++; loader.firstElementChild.style.width = (loaded / FRAMES) * 100 + '%'; res(); };
    (im.decode ? im.decode() : Promise.resolve()).then(done, done);
  });
  load(0).then(() => {
    sizeCanvas();
    const rest = [];
    for (let i = 1; i < FRAMES; i++) rest.push(load(i));
    Promise.all(rest).then(() => { loader.classList.add('done'); lastDrawn = -1; draw(cur, true); });
  });

  /* ---------------- menu data ---------------- */
  const MENU = window.MENU || [];
  const all = [];
  MENU.forEach((g) => g.cats.forEach((c) => c.items.forEach((it) => all.push({ g, c, it }))));

  // vitrine
  const saucers = $('#saucers');
  const order = ['expresso', 'cappuccino', 'pao-de-queijo', 'cheesecake', 'brownie'];
  order.forEach((key) => {
    const row = all.find((r) => r.it.img === key);
    if (!row) return;
    const li = document.createElement('li');
    li.className = 'saucer';
    li.innerHTML = `<div class="saucer__plate"><img src="assets/menu/${key}.webp" alt="${esc(row.it.n)}" loading="lazy" width="360" height="360"></div>
      <h3>${esc(row.it.n.replace(/ (5 unidades|90 ml)$/, ''))}</h3><p>${brl.format(row.it.p)}</p>`;
    saucers.appendChild(li);
  });

  /* ---------------- menu UI ---------------- */
  const tabs = $('#tabs');
  const pill = $('#pill');
  const body = $('#menuBody');
  const q = $('#q');
  const tabsBar = $('#tabsBar');
  let active = MENU[0] ? MENU[0].id : null;
  let query = '';

  MENU.forEach((g) => {
    const n = g.cats.reduce((s, c) => s + c.items.length, 0);
    const b = document.createElement('button');
    b.className = 'tab';
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.id = 'tab-' + g.id;
    b.dataset.id = g.id;
    b.setAttribute('aria-controls', 'menuBody');
    b.innerHTML = `${esc(g.name)}<small>${n}</small>`;
    tabs.appendChild(b);
  });
  body.setAttribute('role', 'tabpanel');

  const movePill = (instant) => {
    const b = $(`.tab[data-id="${active}"]`, tabs);
    if (!b) return;
    if (instant) pill.style.transition = 'none';
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = `translateX(${b.offsetLeft}px)`;
    if (instant) { pill.offsetWidth; pill.style.transition = ''; }
    // keep the active tab in view on narrow screens
    const tl = tabs.scrollLeft, tw = tabs.clientWidth;
    if (b.offsetLeft < tl + 8 || b.offsetLeft + b.offsetWidth > tl + tw - 8) {
      tabs.scrollTo({ left: b.offsetLeft - tw / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
  };

  const hl = (text, terms) => {
    let out = esc(text);
    if (!terms) return out;
    const n = norm(text);
    const i = n.indexOf(terms);
    if (i < 0) return out;
    // map back onto the original string (NFD-stripped strings keep length for pt-BR)
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + terms.length)) + '</mark>' + esc(text.slice(i + terms.length));
  };

  const itemHTML = (it, terms, idx) => {
    const img = it.img ? `<img class="item__img" src="assets/menu/${it.img}.webp" alt="" loading="lazy" width="64" height="64">` : '';
    let extra = '';
    if (it.d) extra = `<p class="item__desc">${hl(it.d, terms)}</p>`;
    if (it.w) extra = `<dl class="wine">${Object.entries(it.w).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    return `<li class="item in${it.img ? ' has-img' : ''}" style="--i:${Math.min(idx, 24)}">${img}<span class="item__name">${hl(it.n, terms)}</span><span class="item__price">${brl.format(it.p)}</span>${extra}</li>`;
  };

  const catHTML = (title, sub, items, terms, start) =>
    `<section class="cat"><div class="cat__head"><h3>${esc(title)}</h3>${sub ? `<span>${esc(sub)}</span>` : ''}</div>
      <ul class="items">${items.map((it, k) => itemHTML(it, terms, start + k)).join('')}</ul></section>`;

  const build = () => {
    const terms = norm(query.trim());
    if (terms) {
      const hits = all.filter((r) => norm(r.it.n + ' ' + (r.it.d || '') + ' ' + r.c.name).includes(terms));
      if (!hits.length) {
        return `<div class="empty in"><strong>Nada com “${esc(query.trim())}”.</strong>Confira a grafia ou <button type="button" class="linkbtn" data-clear>veja o cardápio inteiro</button>.</div>`;
      }
      const byCat = new Map();
      hits.forEach((r) => { const k = r.g.name + '|' + r.c.name; if (!byCat.has(k)) byCat.set(k, { g: r.g, c: r.c, items: [] }); byCat.get(k).items.push(r.it); });
      let i = 0;
      return Array.from(byCat.values()).map((v) => { const h = catHTML(v.c.name, v.g.name, v.items, terms, i); i += v.items.length; return h; }).join('');
    }
    const g = MENU.find((x) => x.id === active);
    let i = 0;
    return g.cats.map((c) => { const h = catHTML(c.name, c.items.length + (c.items.length === 1 ? ' item' : ' itens'), c.items, '', i); i += Math.min(c.items.length, 6); return h; }).join('');
  };

  let swapTimer = 0;
  const render = (animate = true) => {
    $$('.tab', tabs).forEach((b) => {
      const on = !query.trim() && b.dataset.id === active;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = (b.dataset.id === active) ? 0 : -1;
    });
    tabs.classList.toggle('is-searching', !!query.trim());
    body.setAttribute('aria-labelledby', 'tab-' + active);
    movePill();

    const html = build();
    if (!animate || reduce) { body.innerHTML = html; body.style.height = ''; return; }
    clearTimeout(swapTimer);
    const h0 = body.offsetHeight;
    body.style.height = h0 + 'px';
    body.classList.add('out');
    swapTimer = setTimeout(() => {
      body.classList.remove('out');
      body.innerHTML = html;
      body.style.height = 'auto';
      const h1 = body.offsetHeight;
      body.style.height = h0 + 'px';
      body.offsetHeight;
      body.style.height = h1 + 'px';
      const end = () => { body.style.height = ''; body.removeEventListener('transitionend', end); };
      body.addEventListener('transitionend', end);
      setTimeout(end, 800);
      if (lenis) lenis.resize();
    }, 200);
  };

  const select = (id, focus) => {
    if (id === active && !query) return;
    active = id;
    if (query) { query = ''; q.value = ''; }
    render();
    if (focus) $(`.tab[data-id="${id}"]`, tabs).focus();
    // if the reader is deep in a long section, bring them back to the top of the menu
    const barTop = tabsBar.getBoundingClientRect().top;
    const topH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar')) || 68;
    if (barTop <= topH + 1) scrollToEl(body, -(topH + tabsBar.offsetHeight + 8));
  };

  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (b) select(b.dataset.id);
  });
  tabs.addEventListener('keydown', (e) => {
    const ids = MENU.map((g) => g.id);
    let i = ids.indexOf(active);
    if (e.key === 'ArrowRight') i = (i + 1) % ids.length;
    else if (e.key === 'ArrowLeft') i = (i - 1 + ids.length) % ids.length;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = ids.length - 1;
    else return;
    e.preventDefault();
    select(ids[i], true);
  });

  let qt = 0;
  q.addEventListener('input', () => {
    clearTimeout(qt);
    qt = setTimeout(() => { query = q.value; render(); }, 140);
  });
  body.addEventListener('click', (e) => {
    if (e.target.closest('[data-clear]')) { q.value = ''; query = ''; render(); q.focus(); }
  });

  render(false);

  /* ---------------- scroll + resize wiring ---------------- */
  const onScroll = () => {
    onScrollHeader();
    onScrollHero();
    const topH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar')) || 68;
    tabsBar.classList.toggle('is-stuck', tabsBar.getBoundingClientRect().top <= topH + 1);
  };
  if (lenis) lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { sizeCanvas(); movePill(true); onScroll(); }, 120);
  });
  document.fonts && document.fonts.ready.then(() => movePill(true));
  onScroll();
  movePill(true);
})();
