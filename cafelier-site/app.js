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
  const onScrollHeader = () => {
    const heroEl = document.querySelector('.hero');
    const overHero = heroEl && heroEl.getBoundingClientRect().bottom > 80;
    const isDark = !!(heroEl && heroEl.classList.contains('is-dark'));
    top.classList.toggle('is-solid', !overHero || (window.scrollY > 12 && !isDark));
    document.body.classList.toggle('on-dark', !!(overHero && isDark));
  };

  /* ---------------- hero frame sequence ---------------- */
  // 29 frames: 0–13 the real cup steaming, 14–18 it morphs, 19–28 the logo on white.
  const FRAMES = 29;
  const DARK_UNTIL = 16;          // frames before this sit on the dark café photo
  const RATIO = 720 / 1280;
  const hero = $('.hero');
  const canvas = $('#seq');
  const ctx = canvas.getContext('2d', { alpha: false });
  const work = document.createElement('canvas');
  const wctx = work.getContext('2d');
  const copyEl = $('.hero__copy');
  const loader = $('#loader');
  const beats = $$('.beat');
  const imgs = new Array(FRAMES);
  const blurs = new Array(FRAMES);
  let loaded = 0;
  let cur = 0, target = 0, lastDrawn = -1, lastT = 0, running = false, beatIdx = 0, dark = true;
  let W = 0, H = 0, box = null, maskH = null, maskV = null;

  const mobile = () => window.innerWidth < 760;

  // where the sharp frame sits, in device pixels
  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
    canvas.width = W; canvas.height = H;
    let w, h, x;
    if (!mobile()) {
      h = H; w = h * RATIO;
      x = Math.min(W * 0.69 - w / 2, W - w);
    } else {
      const copyTop = (copyEl.getBoundingClientRect().top - r.top) * dpr;
      h = Math.max(H * 0.56, copyTop + 70 * dpr);
      w = h * RATIO;
      if (w < W) { w = W; h = w / RATIO; }           // never narrower than the phone
      x = (W - w) / 2;
    }
    // on phones lift the frame a little: its top is only steam, its bottom meets the copy
    const y = mobile() ? -h * 0.07 : 0;
    box = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
    work.width = box.w; work.height = box.h;
    // soft edges so the sharp frame melts into its own blurred copy
    maskH = null;
    if (box.w < W) {
      const f = 0.26;
      maskH = wctx.createLinearGradient(0, 0, box.w, 0);
      maskH.addColorStop(0, 'rgba(0,0,0,0)');
      maskH.addColorStop(f, '#000');
      maskH.addColorStop(1 - f, '#000');
      maskH.addColorStop(1, box.x + box.w >= W - 1 ? '#000' : 'rgba(0,0,0,0)');
    }
    maskV = null;
    if (box.y + box.h < H) {
      maskV = wctx.createLinearGradient(0, 0, 0, box.h);
      maskV.addColorStop(0, '#000');
      maskV.addColorStop(0.78, '#000');
      maskV.addColorStop(1, 'rgba(0,0,0,0)');
    }
    lastDrawn = -1;
    draw(cur, true);
  }

  const makeBlur = (img) => {
    const c = document.createElement('canvas');
    c.width = 90; c.height = 160;
    const x = c.getContext('2d');
    x.filter = 'blur(5px)';
    x.drawImage(img, -10, -10, 110, 180);
    return c;
  };

  const cover = (src, a) => {
    const sw = src.width, sh = src.height;
    const s = Math.max(W / sw, H / sh) * 1.04;
    ctx.globalAlpha = a;
    ctx.drawImage(src, (W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s);
  };

  const ready = (i) => !!(imgs[i] && imgs[i].naturalWidth && blurs[i]);

  const scrim = (d) => {
    const g = mobile() ? ctx.createLinearGradient(0, H, 0, H * 0.42) : ctx.createLinearGradient(0, 0, W * 0.6, 0);
    g.addColorStop(0, 'rgba(24,12,5,' + (0.66 * d) + ')');
    g.addColorStop(1, 'rgba(24,12,5,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };

  function draw(f, force) {
    if (!box || (!force && Math.abs(f - lastDrawn) < 0.002)) return;
    const a = Math.floor(f), b = Math.min(a + 1, FRAMES - 1);
    if (!ready(a)) return;
    const t = ready(b) ? f - a : 0;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // 1. ambient: the same frame, blurred, filling the screen
    cover(blurs[a], 1);
    if (t > 0.001) cover(blurs[b], t);
    // once the logo takes over, the ambient becomes the logo's own white page
    const light = Math.min(1, Math.max(0, (f - (DARK_UNTIL - 2)) / 2.5));
    if (light > 0) { ctx.globalAlpha = light; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
    // 2. the sharp frame, cross-dissolved with the next one, edges feathered
    wctx.globalCompositeOperation = 'source-over';
    wctx.globalAlpha = 1;
    wctx.imageSmoothingQuality = 'high';
    wctx.drawImage(imgs[a], 0, 0, box.w, box.h);
    if (t > 0.001) { wctx.globalAlpha = t; wctx.drawImage(imgs[b], 0, 0, box.w, box.h); wctx.globalAlpha = 1; }
    wctx.globalCompositeOperation = 'destination-in';
    if (maskH) { wctx.fillStyle = maskH; wctx.fillRect(0, 0, box.w, box.h); }
    if (maskV) { wctx.fillStyle = maskV; wctx.fillRect(0, 0, box.w, box.h); }
    wctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(work, box.x, box.y);
    // 3. keep the copy legible while we're on the dark photo
    const d = Math.min(1, Math.max(0, (DARK_UNTIL + 0.5 - f) / 2));
    if (d > 0) scrim(d);
    lastDrawn = f;
  }

  const heroProgress = () => {
    const r = hero.getBoundingClientRect();
    const span = hero.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / span));
  };

  const setBeat = (f) => {
    const i = f < 4.5 ? 0 : f < DARK_UNTIL - 0.5 ? 1 : 2;
    const dk = f < DARK_UNTIL;
    if (dk !== dark) {
      dark = dk;
      hero.classList.toggle('is-dark', dk);
      onScrollHeader();
    }
    if (i === beatIdx) return;
    beatIdx = i;
    beats.forEach((el, k) => {
      el.classList.toggle('is-on', k === i);
      el.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
  };

  const tick = (now) => {
    const dt = Math.min(64, now - (lastT || now)) / 1000;
    lastT = now;
    if (reduce) cur = target;
    else cur += (target - cur) * (1 - Math.exp(-dt * 8));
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
    // hold the cup a moment at the start and the logo at the end
    const q = Math.min(1, Math.max(0, (p - 0.05) / 0.85));
    target = q * (FRAMES - 1);
    kick();
  };

  const load = (i) => new Promise((res) => {
    const im = new Image();
    im.decoding = 'async';
    imgs[i] = im;
    let fired = false;
    const done = () => {
      if (fired) return;
      fired = true;
      if (im.naturalWidth) blurs[i] = makeBlur(im);
      loaded++;
      loader.firstElementChild.style.width = (loaded / FRAMES) * 100 + '%';
      res();
    };
    im.addEventListener('load', done, { once: true });
    im.addEventListener('error', done, { once: true });
    im.src = 'assets/frames/f' + String(i + 1).padStart(2, '0') + '.webp';
  });
  load(0).then(() => {
    layout();
    const rest = [];
    for (let i = 1; i < FRAMES; i++) rest.push(load(i));
    Promise.all(rest).then(() => { loader.classList.add('done'); draw(cur, true); });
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
    rt = setTimeout(() => { layout(); movePill(true); onScroll(); }, 120);
  });
  document.fonts && document.fonts.ready.then(() => movePill(true));
  onScroll();
  movePill(true);
})();
