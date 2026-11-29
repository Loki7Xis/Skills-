/* Planeta Imóveis — interações do site
   Módulos independentes, ativados apenas quando o elemento existe na página. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = window.PI_WA || '5571991880740';
  const prefix = document.body.classList.contains('property') ? '../../' : '';

  const brl = (v) => v == null ? 'Consulte' : 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const waUrl = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  /* ---------- Entrada da página ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-ready')));
  document.body.classList.add('is-ready');

  /* ---------- Header ---------- */
  const header = $('.header');
  const waFloat = $('.wa-float');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', y > 24);
      const hide = y > lastY && y > window.innerHeight * 0.9 && !document.body.classList.contains('menu-open');
      header.classList.toggle('hidden', hide);
    }
    if (waFloat) waFloat.classList.toggle('show', y > window.innerHeight * 0.6);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = $('.menu-btn');
  const mmenu = $('#mmenu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    menuBtn && menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn && menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mmenu && mmenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn && menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  mmenu && $$('a', mmenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    : null;
  const observe = (root = document) => $$('[data-reveal]:not(.in)', root).forEach((el) => io ? io.observe(el) : el.classList.add('in'));
  observe();

  /* ---------- Parallax discreto ---------- */
  const par = $$('[data-parallax] img');
  if (par.length && !reduce) {
    let ticking = false;
    const run = () => {
      par.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        img.style.transform = `translate3d(0, ${(-p * 6 - 5).toFixed(2)}%, 0)`;
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------- Hero ---------- */
  const heroData = $('#hero-data');
  if (heroData) {
    const data = JSON.parse(heroData.textContent);
    const slides = $$('.hero-slide');
    const cap = $('.hero-cap');
    const bar = $('.hero-progress i');
    const DUR = 7000;
    let i = 0, t0 = performance.now(), paused = false, raf;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === i));
      const img = $('img', slides[i]);
      if (img && img.loading === 'lazy') img.loading = 'eager';
      cap.classList.add('swap');
      setTimeout(() => {
        const d = data[i];
        $('.cap-k', cap).textContent = 'Em destaque · ' + d.k;
        $('.cap-t', cap).textContent = d.t;
        $('.cap-p', cap).textContent = d.p;
        $('.count b', cap).textContent = String(i + 1).padStart(2, '0');
        $('.cap-link', cap).href = d.u;
        cap.classList.remove('swap');
      }, 350);
      t0 = performance.now();
    };
    const tick = (now) => {
      if (!paused) {
        const p = Math.min(1, (now - t0) / DUR);
        if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
        if (p >= 1) show(i + 1);
      } else {
        t0 = now - (parseFloat(bar.style.width || 0) / 100) * DUR;
      }
      raf = requestAnimationFrame(tick);
    };
    $$('.hero-ctrl button').forEach((b) => b.addEventListener('click', () => show(i + Number(b.dataset.dir))));
    const media = $('.hero-media');
    media.addEventListener('mouseenter', () => { paused = true; });
    media.addEventListener('mouseleave', () => { paused = false; });
    document.addEventListener('visibilitychange', () => { paused = document.hidden; });
    if (!reduce) raf = requestAnimationFrame(tick);

    // parallax suave da imagem do hero
    if (!reduce) {
      window.addEventListener('scroll', () => {
        const y = window.scrollY;
        if (y < window.innerHeight) slides.forEach((s) => { s.style.transform = `translate3d(0, ${y * 0.12}px, 0)`; });
      }, { passive: true });
    }
  }

  /* ---------- Catálogo / busca ---------- */
  const grid = $('#grid');
  const DATA = window.PI_DATA;
  const REG = window.PI_REGIOES || {};
  const PRICE = {
    venda: [['', 'Qualquer valor'], ['0-400000', 'Até R$ 400 mil'], ['400000-700000', 'R$ 400 a 700 mil'], ['700000-1500000', 'R$ 700 mil a 1,5 mi'], ['1500000-', 'Acima de R$ 1,5 mi']],
    locacao: [['', 'Qualquer valor'], ['0-2500', 'Até R$ 2.500'], ['2500-4000', 'R$ 2.500 a 4.000'], ['4000-', 'Acima de R$ 4.000']],
    '': [['', 'Qualquer valor'], ['0-5000', 'Aluguel até R$ 5 mil'], ['5000-500000', 'Até R$ 500 mil'], ['500000-1000000', 'R$ 500 mil a 1 mi'], ['1000000-', 'Acima de R$ 1 mi']],
  };

  const cardHTML = (o, k) => {
    const specs = [];
    if (o.q) specs.push(o.q + (o.q > 1 ? ' quartos' : ' quarto'));
    if (o.s) specs.push(o.s + (o.s > 1 ? ' suítes' : ' suíte'));
    if (o.v) specs.push(o.v + (o.v > 1 ? ' vagas' : ' vaga'));
    if (o.a) specs.push(String(o.a).replace('.', ',') + ' m²');
    const price = o.fin === 'locacao' ? `${brl(o.p)} <small>/mês</small>` : brl(o.p);
    const tag = o.tags && o.tags[0] ? `<span class="pc-tag">${esc(o.tags[0])}</span>` : '';
    return `<a class="pc" href="${prefix}${o.u}" data-id="${o.id}" style="animation-delay:${Math.min(k, 8) * 60}ms">
      <div class="pc-img"><img src="${prefix}${o.img}" alt="${esc(o.t)} em ${esc(o.b)}, ${esc(o.c)}" loading="lazy" decoding="async" style="view-transition-name: im-${o.id}">${tag}<span class="pc-view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span></div>
      <div class="pc-body">
        <span class="pc-loc">${o.fin === 'locacao' ? 'Locação' : 'Venda'} · ${esc(o.b)}, ${esc(o.c)}</span>
        <h3 class="pc-title">${esc(o.t)}</h3>
        <span class="pc-price">${price}</span>
        <div class="pc-specs">${specs.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
        <span class="pc-code">Cód. ${esc(o.code)}</span>
      </div></a>`;
  };

  if (grid && DATA) {
    const form = $('#ffilters');
    const fLocal = $('#f-local'), fTipo = $('#f-tipo'), fPreco = $('#f-preco'), fQ = $('#f-quartos'), fCod = $('#f-cod'), fSort = $('#f-sort');
    const countEl = $('#r-count'), moreBtn = $('#more');
    const PAGE = 9;
    const state = { fin: '', local: '', tipo: '', preco: '', quartos: '', codigo: '', sort: '', page: 1 };

    const fillPrice = () => {
      const cur = state.preco;
      fPreco.innerHTML = PRICE[state.fin].map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
      fPreco.value = PRICE[state.fin].some(([v]) => v === cur) ? cur : '';
      state.preco = fPreco.value;
    };
    const matchLocal = (o, v) => {
      if (!v) return true;
      if (v.startsWith('b:')) return norm(o.b) === norm(v.slice(2));
      const r = REG[v.slice(2)];
      if (!r) return true;
      if (r.bairros) return r.bairros.some((b) => norm(b) === norm(o.b));
      if (r.cidadesExceto) return o.c !== r.cidadesExceto;
      return true;
    };
    const filtered = () => {
      const cod = norm(state.codigo).replace(/\s/g, '');
      let list = DATA.filter((o) => {
        if (cod) return norm(o.code).replace(/\s/g, '').includes(cod) || o.id === cod;
        if (state.fin && o.fin !== state.fin) return false;
        if (state.tipo && o.cat !== state.tipo) return false;
        if (!matchLocal(o, state.local)) return false;
        if (state.quartos && (o.q || 0) < Number(state.quartos)) return false;
        if (state.preco) {
          const [a, b] = state.preco.split('-');
          if (o.p == null) return false;
          if (a && o.p < Number(a)) return false;
          if (b && o.p > Number(b)) return false;
        }
        return true;
      });
      if (state.sort === 'pa') list = list.slice().sort((x, y) => (x.p || 0) - (y.p || 0));
      if (state.sort === 'pd') list = list.slice().sort((x, y) => (y.p || 0) - (x.p || 0));
      if (state.sort === 'ad') list = list.slice().sort((x, y) => (y.a || 0) - (x.a || 0));
      return list;
    };
    const syncURL = () => {
      const p = new URLSearchParams();
      if (state.fin) p.set('finalidade', state.fin);
      if (state.local) p.set('local', state.local);
      if (state.tipo) p.set('tipo', state.tipo);
      if (state.preco) p.set('preco', state.preco);
      if (state.quartos) p.set('quartos', state.quartos);
      if (state.codigo) p.set('codigo', state.codigo);
      if (state.sort) p.set('ordem', state.sort);
      const qs = p.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (location.hash || ''));
    };
    const render = (append = false) => {
      const list = filtered();
      const shown = list.slice(0, state.page * PAGE);
      const n = list.length;
      countEl.innerHTML = n ? `${n} ${n === 1 ? 'imóvel' : 'imóveis'} <em>${n === 1 ? 'encontrado' : 'encontrados'}</em>` : 'Nenhum imóvel <em>com esses filtros</em>';
      if (!n) {
        const desc = [state.fin === 'venda' ? 'comprar' : state.fin === 'locacao' ? 'alugar' : '', fLocal.selectedOptions[0] && state.local ? 'em ' + fLocal.selectedOptions[0].text : '', fTipo.selectedOptions[0] && state.tipo ? '(' + fTipo.selectedOptions[0].text + ')' : ''].filter(Boolean).join(' ');
        const msg = `Olá! Procuro um imóvel para ${desc || 'comprar ou alugar'} e não encontrei no site. Podem me ajudar?`;
        grid.innerHTML = `<div class="empty"><h3 class="h3">Ainda não temos esse imóvel na vitrine.</h3><p>A carteira da Planeta muda toda semana e nem tudo está publicado. Conte o que você procura e um corretor faz a busca por você.</p><a class="btn" href="${waUrl(msg)}" target="_blank" rel="noopener">Pedir uma busca pelo WhatsApp</a></div>`;
      } else if (append) {
        const start = (state.page - 1) * PAGE;
        grid.insertAdjacentHTML('beforeend', shown.slice(start).map((o, k) => cardHTML(o, k)).join(''));
      } else {
        grid.innerHTML = shown.map((o, k) => cardHTML(o, k)).join('');
      }
      moreBtn.parentElement.style.display = shown.length < n ? '' : 'none';
      moreBtn.textContent = `Mostrar mais imóveis (${n - shown.length})`;
      $('#f-clear').style.visibility = (state.fin || state.local || state.tipo || state.preco || state.quartos || state.codigo) ? 'visible' : 'hidden';
    };
    const update = (opts = {}) => { state.page = 1; render(); syncURL(); if (opts.scroll) $('#imoveis').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
    const setFin = (v) => {
      state.fin = v;
      $$('.seg button', form).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fin === v)));
      fillPrice();
    };
    const applyFromParams = (p) => {
      setFin(['venda', 'locacao'].includes(p.get('finalidade')) ? p.get('finalidade') : '');
      state.local = p.get('local') || '';
      if (state.local && !$$('option', fLocal).some((o) => o.value === state.local)) state.local = '';
      fLocal.value = state.local;
      state.tipo = p.get('tipo') || ''; fTipo.value = state.tipo; state.tipo = fTipo.value;
      fillPrice(); state.preco = p.get('preco') || ''; fPreco.value = state.preco; state.preco = fPreco.value;
      state.quartos = p.get('quartos') || ''; fQ.value = state.quartos; state.quartos = fQ.value;
      state.codigo = p.get('codigo') || ''; fCod.value = state.codigo;
      state.sort = p.get('ordem') || ''; fSort.value = state.sort; state.sort = fSort.value;
    };

    $$('.seg button', form).forEach((b) => b.addEventListener('click', () => { setFin(b.dataset.fin); update(); }));
    fLocal.addEventListener('change', () => { state.local = fLocal.value; update(); });
    fTipo.addEventListener('change', () => { state.tipo = fTipo.value; update(); });
    fPreco.addEventListener('change', () => { state.preco = fPreco.value; update(); });
    fQ.addEventListener('change', () => { state.quartos = fQ.value; update(); });
    fSort.addEventListener('change', () => { state.sort = fSort.value; update(); });
    let codT;
    fCod.addEventListener('input', () => { clearTimeout(codT); codT = setTimeout(() => { state.codigo = fCod.value.trim(); update(); }, 220); });
    $('#f-clear').addEventListener('click', () => { applyFromParams(new URLSearchParams()); update(); });
    moreBtn.addEventListener('click', () => { state.page += 1; render(true); });
    const ftog = $('.f-toggle');
    ftog && ftog.addEventListener('click', () => {
      const f = $('#filters'); const open = !f.classList.contains('open');
      f.classList.toggle('open', open); ftog.setAttribute('aria-expanded', String(open));
    });

    applyFromParams(new URLSearchParams(location.search));
    render();

    // Navegação interna (menu Comprar/Alugar/rodapé) sem recarregar
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#imoveis"]');
      if (!a || e.metaKey || e.ctrlKey) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname && !url.pathname.endsWith('/index.html')) return;
      if (url.pathname.replace(/index\.html$/, '') !== location.pathname.replace(/index\.html$/, '')) return;
      e.preventDefault();
      setMenu(false);
      applyFromParams(url.searchParams);
      update({ scroll: true });
    });

    // Busca rápida do hero
    const qs = $('#qsearch');
    if (qs) {
      let qFin = 'venda', mode = 'main';
      $$('.qs-tabs [data-fin]', qs).forEach((b) => b.addEventListener('click', () => {
        qFin = b.dataset.fin;
        $$('.qs-tabs [data-fin]', qs).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
        if (mode === 'code') toggleMode('main');
      }));
      const codeBtn = $('[data-mode="code"]', qs);
      const toggleMode = (m) => {
        mode = m;
        $('[data-row="main"]', qs).hidden = m !== 'main';
        $('[data-row="code"]', qs).hidden = m !== 'code';
        codeBtn.textContent = m === 'code' ? 'Voltar à busca' : 'Buscar por código';
        if (m === 'code') $('#qs-cod').focus();
      };
      codeBtn.addEventListener('click', () => toggleMode(mode === 'code' ? 'main' : 'code'));
      qs.addEventListener('submit', (e) => {
        e.preventDefault();
        const p = new URLSearchParams();
        if (mode === 'code') {
          const c = $('#qs-cod').value.trim();
          if (!c) { $('#qs-cod').focus(); return; }
          p.set('codigo', c);
          // código exato → vai direto ao imóvel
          const hit = DATA.filter((o) => norm(o.code).replace(/\s/g, '') === norm(c).replace(/\s/g, ''));
          if (hit.length === 1) { location.href = hit[0].u; return; }
        } else {
          p.set('finalidade', qFin);
          if ($('#qs-local').value) p.set('local', $('#qs-local').value);
          if ($('#qs-tipo').value) p.set('tipo', $('#qs-tipo').value);
        }
        applyFromParams(p);
        update({ scroll: true });
      });
    }

    // Lista de bairros
    const rl = $('.region-list');
    if (rl) {
      const imgs = $$('.region-visual img');
      const cap = $('.region-visual figcaption');
      const setOn = (idx) => {
        $$('li', rl).forEach((li, k) => li.classList.toggle('on', k === idx));
        imgs.forEach((im, k) => im.classList.toggle('on', k === idx));
        if (cap && imgs[idx]) cap.textContent = imgs[idx].dataset.cap || '';
      };
      setOn(0);
      $$('li', rl).forEach((li, k) => {
        li.addEventListener('mouseenter', () => setOn(k));
        li.addEventListener('focusin', () => setOn(k));
        $('button', li).addEventListener('click', () => {
          applyFromParams(new URLSearchParams({ local: $('button', li).dataset.region }));
          update({ scroll: true });
        });
      });
    }
  }

  /* ---------- Formulários → WhatsApp ---------- */
  const maskTel = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  $$('[data-mask="tel"]').forEach((i) => i.addEventListener('input', () => { i.value = maskTel(i.value); }));

  $$('.chips').forEach((g) => {
    const hidden = g.parentElement.querySelector('input[type=hidden]');
    $$('.chip', g).forEach((c) => c.addEventListener('click', () => {
      $$('.chip', g).forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      if (hidden) hidden.value = c.dataset.val;
    }));
  });

  const INTRO = {
    anunciar: 'Olá, Planeta Imóveis! Gostaria de anunciar meu imóvel.',
    contato: 'Olá, Planeta Imóveis! Vim pelo site.',
    visita: 'Olá, Planeta Imóveis! Gostaria de agendar uma visita.',
  };
  $$('form[data-wa-form]').forEach((f) => {
    const kind = f.dataset.waForm;
    const buildMsg = () => {
      const lines = [INTRO[kind] || 'Olá, Planeta Imóveis!'];
      if (f.dataset.context) lines.push(f.dataset.context);
      $$('input, select, textarea', f).forEach((el) => {
        if (!el.name || !el.value.trim()) return;
        lines.push(`${el.name}: ${el.value.trim()}`);
      });
      return lines.join('\n');
    };
    const mailto = $('[data-mailto]', f);
    if (mailto) {
      mailto.addEventListener('click', () => {
        mailto.href = `mailto:planetaimoveis.am@gmail.com?subject=${encodeURIComponent('Contato pelo site')}&body=${encodeURIComponent(buildMsg())}`;
      });
    }
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('[required]', f).forEach((el) => {
        const wrap = el.closest('.fx');
        let valid = el.value.trim().length > 1;
        if (el.dataset.mask === 'tel') valid = el.value.replace(/\D/g, '').length >= 10;
        wrap && wrap.classList.toggle('err', !valid);
        if (!valid && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      const url = waUrl(buildMsg());
      const w = window.open(url, '_blank', 'noopener');
      const done = $('.form-ok', f);
      if (done) {
        done.innerHTML = w
          ? 'Pronto! Abrimos o WhatsApp com sua mensagem — é só tocar em enviar.'
          : `Seu navegador bloqueou a nova janela. <a href="${url}" target="_blank" rel="noopener" style="text-decoration:underline">Abrir o WhatsApp</a>.`;
        done.classList.add('show');
      }
    });
    $$('input, textarea', f).forEach((el) => el.addEventListener('input', () => el.closest('.fx') && el.closest('.fx').classList.remove('err')));
  });

  /* ---------- Mapas sob demanda (sem carregar terceiros até o clique) ---------- */
  $$('[data-map]').forEach((b) => b.addEventListener('click', () => {
    const box = b.closest('.map, .pp-map');
    const q = encodeURIComponent(b.dataset.map);
    box.insertAdjacentHTML('beforeend', `<iframe title="Mapa: ${esc(b.dataset.map)}" src="https://maps.google.com/maps?q=${q}&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`);
    b.closest('.map-load').remove();
  }));

  /* ---------- Página do imóvel: descrição e galeria ---------- */
  const descBtn = $('#desc-more');
  if (descBtn) descBtn.addEventListener('click', () => { $('#desc').classList.add('open'); descBtn.remove(); });

  const galData = $('#gallery-data');
  const lb = $('#lb');
  if (galData && lb) {
    const imgs = JSON.parse(galData.textContent);
    const stage = $('.lb-stage img', lb);
    const thumbs = $('.lb-thumbs', lb);
    const count = $('.lb-count', lb);
    let cur = 0, lastFocus = null;
    thumbs.innerHTML = imgs.map((src, k) => `<button type="button" aria-label="Foto ${k + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join('');
    const go = (n) => {
      cur = (n + imgs.length) % imgs.length;
      stage.classList.remove('ld');
      stage.onload = () => stage.classList.add('ld');
      stage.src = imgs[cur];
      stage.alt = `Foto ${cur + 1} de ${imgs.length}`;
      if (stage.complete) stage.classList.add('ld');
      count.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
      $$('button', thumbs).forEach((b, k) => b.classList.toggle('on', k === cur));
      const t = $$('button', thumbs)[cur];
      t && t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
      [1, -1].forEach((d) => { const im = new Image(); im.src = imgs[(cur + d + imgs.length) % imgs.length]; });
    };
    const open = (n) => {
      lastFocus = document.activeElement;
      lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      go(n);
      $('.lb-close', lb).focus();
    };
    const close = () => {
      lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      lastFocus && lastFocus.focus();
    };
    $$('[data-lb]').forEach((b) => b.addEventListener('click', () => open(Number(b.dataset.lb))));
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-nav.prev', lb).addEventListener('click', () => go(cur - 1));
    $('.lb-nav.next', lb).addEventListener('click', () => go(cur + 1));
    $$('button', thumbs).forEach((b, k) => b.addEventListener('click', () => go(k)));
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
      if (e.key === 'Tab') { // foco preso no diálogo
        const f = $$('button', lb).filter((b) => b.offsetParent);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    let sx = null;
    const st = $('.lb-stage', lb);
    st.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    st.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
    st.addEventListener('click', (e) => { if (e.target === st) close(); });
  }
})();
