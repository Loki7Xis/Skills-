/* Rhayan Brito — interações e animações */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const WA = '5575991990816';
  const wa = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

  /* ---------- links de WhatsApp com mensagem pronta ---------- */
  $$('[data-wa]').forEach((a) => { a.href = wa(a.dataset.wa); });
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- intro + entrada ---------- */
  const ready = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    html.classList.add('ready');
    setTimeout(() => $$('.badge').forEach((b) => b.classList.add('float')), 3600);
  }));
  const intro = $('.intro');
  if (intro && !html.classList.contains('no-intro')) {
    try { sessionStorage.setItem('rb-intro', '1'); } catch (e) { /* sem storage */ }
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      intro.classList.add('out');
      document.body.style.overflow = '';
      setTimeout(ready, 280);
      setTimeout(() => intro.remove(), 1200);
    }, 2000);
  } else {
    if (intro) intro.remove();
    ready();
  }

  /* ---------- comprimento das linhas da casa (desenho SVG) ---------- */
  $$('.house-lines path').forEach((p) => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));

  /* ---------- header, progresso, botão flutuante ---------- */
  const header = $('.header'), bar = $('.progress'), fab = $('.wa-fab');
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('solid', y > innerHeight * 0.82);
    header.classList.toggle('up', y > lastY && y > innerHeight && !html.classList.contains('menu-open'));
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (fab) fab.classList.toggle('show', y > innerHeight * 0.6);
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- menu mobile ---------- */
  const burger = $('.burger'), mm = $('#mmenu');
  const setMenu = (open) => {
    html.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mm.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
  $$('a', mm).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- títulos palavra por palavra ---------- */
  if (!reduce) {
    $$('[data-split]').forEach((h) => {
      let i = 0;
      const walk = (node) => Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { f.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); f.appendChild(w);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1) walk(n);
      });
      walk(h);
      h.setAttribute('data-r', 'split');
      h.style.opacity = 1; h.style.transform = 'none';
    });
  }

  /* ---------- reveal ao rolar ---------- */
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    : null;
  $$('[data-r]').forEach((el) => io ? io.observe(el) : el.classList.add('in'));

  /* ---------- contadores (somente números reais) ---------- */
  const fmt = (n) => n.toLocaleString('pt-BR');
  $$('[data-count]').forEach((el) => {
    const n = Number(el.dataset.count);
    if (reduce || !('IntersectionObserver' in window)) return;
    el.textContent = '0';
    const ob = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ob.disconnect();
      const delay = el.closest('.badge') ? 2300 : 0;
      setTimeout(() => {
        const t0 = performance.now();
        const step = (t) => {
          const p = Math.min(1, (t - t0) / 1800);
          el.textContent = fmt(Math.round(n * (1 - Math.pow(1 - p, 4))));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay);
    }, { threshold: 0.5 });
    ob.observe(el);
  });

  /* ---------- parallax do hero e dos reels ---------- */
  if (!reduce) {
    const stage = $('.stage'), lines = $('.house-lines'), glow = $('.hero-glow');
    if (fine && stage) {
      const hero = $('.hero');
      hero.addEventListener('pointermove', (e) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        lines.style.transform = `translate3d(${x * -18}px, ${y * -14}px, 0)`;
        stage.style.transform = `perspective(1200px) rotateY(${x * 6}deg) rotateX(${y * -5}deg)`;
        if (glow) glow.style.transform = `translate(${x * 40}px, calc(-50% + ${y * 40}px))`;
      });
      hero.addEventListener('pointerleave', () => { stage.style.transform = ''; lines.style.transform = ''; });
      stage.style.transition = 'transform .8s cubic-bezier(.2,.7,.1,1)';
    }
    const reels = $$('.reel');
    const par = () => {
      reels.forEach((r, k) => {
        const b = r.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight) return;
        const p = (b.top + b.height / 2 - innerHeight / 2) / innerHeight;
        r.style.setProperty('--off', `${(k % 2 ? 40 : 0) + p * (k % 2 ? -40 : 20)}px`);
      });
    };
    addEventListener('scroll', () => requestAnimationFrame(par), { passive: true });
    par();
  }

  /* ---------- cards de serviço com inclinação 3D e luz ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', `${x * 100}%`); c.style.setProperty('--my', `${y * 100}%`);
        c.style.transform = `rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - y) * 10}deg) translateZ(0)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });

    /* botões magnéticos */
    $$('[data-mag]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
      b.style.transition = 'transform .5s cubic-bezier(.2,.7,.1,1), color .45s, border-color .45s';
    });

    /* cursor personalizado */
    const cur = document.createElement('div'); cur.className = 'cur'; cur.innerHTML = '<span>Ver</span>';
    const dot = document.createElement('div'); dot.className = 'cur-dot';
    document.body.append(cur, dot);
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      const t = e.target.closest ? e.target : null;
      cur.classList.toggle('view', !!(t && t.closest('[data-view]')));
      cur.classList.toggle('link', !!(t && !t.closest('[data-view]') && t.closest('a, button, label')));
    }, { passive: true });
    const loop = () => { x += (tx - x) * 0.16; y += (ty - y) * 0.16; cur.style.transform = `translate3d(${x}px, ${y}px, 0)`; requestAnimationFrame(loop); };
    loop();
  }

  /* ---------- busca personalizada → WhatsApp ---------- */
  $$('.pills').forEach((g) => $$('.pill', g).forEach((p) => p.addEventListener('click', () => {
    $$('.pill', g).forEach((x) => x.setAttribute('aria-pressed', String(x === p)));
  })));
  const finder = $('#finder');
  if (finder) finder.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (n) => { const p = $(`.pills[data-name="${n}"] [aria-pressed="true"]`, finder); return p ? p.dataset.v : ''; };
    const msg = `Olá, Rhayan! Vim pelo seu site. Quero ${val('Quero')} ${val('Tipo') === 'casa' ? 'uma casa' : val('Tipo') === 'ponto comercial' ? 'um ponto comercial' : val('Tipo')} em Entre Rios, ${val('Prazo')}. Pode me mostrar opções?`;
    open(wa(msg), '_blank', 'noopener');
  });

  /* ---------- formulários → WhatsApp ---------- */
  const mask = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d ? `(${d}` : '';
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  $$('[data-tel]').forEach((i) => i.addEventListener('input', () => { i.value = mask(i.value); }));
  $$('form[data-wa-form]').forEach((f) => {
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('[required]', f).forEach((el) => {
        const v = el.hasAttribute('data-tel') ? el.value.replace(/\D/g, '').length >= 10 : el.value.trim().length > 1;
        el.closest('.fx').classList.toggle('err', !v);
        if (!v && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      const lines = [f.dataset.waForm];
      $$('input, select, textarea', f).forEach((el) => { if (el.name && el.value.trim()) lines.push(`${el.name}: ${el.value.trim()}`); });
      const url = wa(lines.join('\n'));
      const w = open(url, '_blank', 'noopener');
      const okEl = $('.ok', f);
      okEl.innerHTML = w ? 'Pronto! O WhatsApp abriu com sua mensagem — é só tocar em enviar.' : `O navegador bloqueou a janela. <a href="${url}" target="_blank" rel="noopener" style="text-decoration:underline">Abrir o WhatsApp</a>.`;
      okEl.classList.add('show');
    });
    $$('input, textarea', f).forEach((el) => el.addEventListener('input', () => el.closest('.fx').classList.remove('err')));
  });

  /* ---------- guia de visita (salvo no aparelho) ---------- */
  const checks = $$('#checks input');
  const fg = $('.meter .fg'), done = $('#g-done'), total = $('#g-total');
  const KEY = 'rb-guia';
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { saved = []; }
  checks.forEach((c, i) => { c.checked = !!saved[i]; });
  const upd = () => {
    const n = checks.filter((c) => c.checked).length;
    done.textContent = n; total.textContent = checks.length;
    fg.style.strokeDashoffset = 327 - 327 * (n / checks.length);
    try { localStorage.setItem(KEY, JSON.stringify(checks.map((c) => c.checked))); } catch (e) { /* sem storage */ }
  };
  checks.forEach((c) => c.addEventListener('change', upd));
  $('#g-reset').addEventListener('click', () => { checks.forEach((c) => { c.checked = false; }); upd(); });
  upd();

  /* ---------- mapa sob demanda ---------- */
  $$('[data-map]').forEach((b) => b.addEventListener('click', () => {
    const box = b.closest('.map');
    box.insertAdjacentHTML('beforeend', `<iframe title="Mapa de ${b.dataset.map}" src="https://maps.google.com/maps?q=${encodeURIComponent(b.dataset.map)}&z=12&output=embed" loading="lazy"></iframe>`);
    b.closest('.ml').remove();
  }));
})();
