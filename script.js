/* ==========================================================
   MAKIKARNE · script.js
   El número de WhatsApp vive SOLO aquí. Si queda vacío, se
   ocultan el botón flotante, los CTA de WhatsApp y el envío.
   ========================================================== */
const WHATSAPP = "523315760254";

(function () {
  'use strict';
  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const RM = html.classList.contains('rm');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const NS = 'http://www.w3.org/2000/svg';
  let lenis = null;
  let pinsOn = html.classList.contains('pin');

  /* ---------- WhatsApp ---------- */
  const waUrl = txt => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(txt);
  function setWa(a, txt) {
    a.dataset.wa = txt;
    if (WHATSAPP) { a.href = waUrl(txt); a.target = '_blank'; a.rel = 'noopener'; }
  }
  if (!WHATSAPP) html.classList.add('no-wa');
  $$('[data-wa]').forEach(a => setWa(a, a.dataset.wa));

  /* ---------- Cargador ---------- */
  function startLoader() {
    const L = $('#loader');
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      html.classList.remove('loading');
      html.classList.add('ready');
      const h = $('.h1'); if (h) h.classList.add('go');
    };
    if (!L) { finish(); return; }
    const ticks = $('#ldTicks'), num = $('#ldNum'), needle = $('#ldNeedle');
    const tk = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2, l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', 100 + Math.cos(a) * 80); l.setAttribute('y1', 100 + Math.sin(a) * 80);
      l.setAttribute('x2', 100 + Math.cos(a) * 89); l.setAttribute('y2', 100 + Math.sin(a) * 89);
      l.setAttribute('stroke', 'rgba(255,244,220,.25)'); l.setAttribute('stroke-width', i % 5 ? 2 : 3);
      ticks.appendChild(l); tk.push(l);
    }
    const t0 = performance.now(), D = 1500;
    (function step(now) {
      const p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 2.2);
      num.textContent = String(Math.round(e * 100)).padStart(3, '0');
      needle.style.transform = 'rotate(' + (e * 270 - 135) + 'deg)';
      const lit = Math.round(e * 40);
      tk.forEach((l, i) => l.setAttribute('stroke', i < lit ? '#F4B93A' : 'rgba(255,244,220,.25)'));
      if (p < 1) requestAnimationFrame(step);
      else { L.classList.add('done'); setTimeout(() => L.classList.add('open'), 160); }
    })(t0);
    setTimeout(finish, 2200);
  }

  /* ---------- Título del hero: letras con máscara ---------- */
  function splitH1() {
    const h = $('.h1'); if (!h) return;
    const text = h.textContent.trim(); h.setAttribute('aria-label', text);
    h.textContent = '';
    let c = 0;
    text.split(' ').forEach((w, wi, arr) => {
      const wd = document.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true');
      [...w].forEach(ch => {
        const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; s.style.setProperty('--c', c++); wd.appendChild(s);
      });
      h.appendChild(wd);
      if (wi < arr.length - 1) h.appendChild(document.createTextNode(' '));
    });
    h.classList.add('split');
  }

  /* ---------- Manómetro del hero ---------- */
  const hero = { f: 0, vel: 0, tf: 1, pause: 0, last: 0, vis: true, lastTxt: '' };
  function polar(r, deg) { const a = deg * Math.PI / 180; return [350 + r * Math.cos(a), 350 + r * Math.sin(a)]; }
  function arcD(f0, f1, r) {
    if (f1 - f0 < .003) return '';
    const [x0, y0] = polar(r, 135 + 270 * f0), [x1, y1] = polar(r, 135 + 270 * f1);
    return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + ((f1 - f0) * 270 > 180 ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1);
  }
  function buildGauge() {
    const g = $('#gTicks'); if (!g) return;
    for (let i = 0; i <= 72; i++) {
      const major = i % 9 === 0, deg = 135 + 270 * i / 72;
      const [x0, y0] = polar(major ? 268 : 280, deg), [x1, y1] = polar(292, deg);
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', x0); l.setAttribute('y1', y0); l.setAttribute('x2', x1); l.setAttribute('y2', y1);
      l.setAttribute('stroke', major ? '#F4B93A' : 'rgba(255,244,220,.35)'); l.setAttribute('stroke-width', major ? 3 : 1.5);
      g.appendChild(l);
    }
    const nums = $('#gNums');
    [50, 250, 500, 750, 1000].forEach(v => {
      const f = (v - 50) / 950, [x, y] = polar(244, 135 + 270 * f);
      const t = document.createElementNS(NS, 'text'); t.setAttribute('x', x); t.setAttribute('y', y + 6); t.textContent = v; nums.appendChild(t);
    });
    $('#gTrack').setAttribute('d', arcD(0, 1, 300));
    $('#gNeedle path').setAttribute('d', 'M350 84 L342 46 L350 34 L358 46 Z');
    renderGauge(RM ? .38 : 0);
  }
  function renderGauge(f) {
    $('#gNeedle').setAttribute('transform', 'rotate(' + (f * 270 - 135).toFixed(2) + ' 350 350)');
    $('#gArc').setAttribute('d', arcD(0, f, 300));
    const v = 50 + f * 950, n = Math.round(v / 10) * 10;
    const txt = n >= 990 ? '1 T' : n + ' KG';
    if (txt !== hero.lastTxt) {
      hero.lastTxt = txt;
      const ro = $('#readout'); if (ro) ro.innerHTML = 'MARINADOR · <b>' + (n >= 990 ? '1' : n) + '</b> ' + (n >= 990 ? 'T' : 'KG');
    }
  }
  function gaugeStep(now) {
    const dt = Math.min(.05, (now - hero.last) / 1000 || .016); hero.last = now;
    if (now < hero.pause) return;
    const acc = (hero.tf - hero.f) * 26 - hero.vel * 6.5;
    hero.vel += acc * dt; hero.f = clamp(hero.f + hero.vel * dt, 0, 1);
    if (Math.abs(hero.tf - hero.f) < .004 && Math.abs(hero.vel) < .03) {
      hero.pause = now + 500 + Math.random() * 1100;
      hero.tf = hero.tf > .5 ? Math.random() * .25 : .65 + Math.random() * .35;
      if (Math.random() < .3) hero.tf = hero.tf > .5 ? 1 : 0;
    }
    renderGauge(hero.f);
  }

  /* ---------- Inclinación 3D del emblema ---------- */
  const tilt = { rx: 0, ry: 0, trx: 0, try_: 0, px: 0, py: 0, tpx: 0, tpy: 0, pointer: false };
  function initTilt() {
    const stage = $('#stage'), sec = $('#hero'); if (!stage || RM) return;
    sec.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      tilt.pointer = true;
      const r = stage.getBoundingClientRect();
      const nx = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1);
      const ny = clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2), -1, 1);
      tilt.try_ = nx * 8; tilt.trx = -ny * 8; tilt.tpx = nx; tilt.tpy = ny;
    });
    sec.addEventListener('pointerleave', () => { tilt.pointer = false; });
  }
  function tiltFrame(t) {
    const stage = $('#stage'); if (!stage || RM) return;
    if (!tilt.pointer) {
      tilt.try_ = Math.sin(t * .0006) * 8; tilt.trx = Math.cos(t * .0005) * 5;
      tilt.tpx = Math.sin(t * .0004) * .6; tilt.tpy = Math.cos(t * .0003) * .6;
    }
    tilt.rx = lerp(tilt.rx, tilt.trx, .08); tilt.ry = lerp(tilt.ry, tilt.try_, .08);
    tilt.px = lerp(tilt.px, tilt.tpx, .06); tilt.py = lerp(tilt.py, tilt.tpy, .06);
    stage.style.setProperty('--rx', tilt.rx.toFixed(2) + 'deg');
    stage.style.setProperty('--ry', tilt.ry.toFixed(2) + 'deg');
    stage.style.setProperty('--px', tilt.px.toFixed(3));
    stage.style.setProperty('--py', tilt.py.toFixed(3));
  }

  /* ---------- Partículas ---------- */
  let drawParticles = null;
  function initParticles() {
    const c = $('#particulas'); if (!c || RM || !c.getContext) return;
    const ctx = c.getContext('2d'); let W = 0, H = 0, ps = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    function build() {
      W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr;
      const n = innerWidth >= 1024 ? 90 : 40; ps = [];
      for (let i = 0; i < n; i++) {
        const ember = Math.random() < .28;
        ps.push({ x: Math.random() * W, y: Math.random() * H, r: ember ? .8 + Math.random() * 1.6 : 1.5 + Math.random() * 4, vy: ember ? .3 + Math.random() * .8 : .15 + Math.random() * .5, ph: Math.random() * 6.28, amp: 8 + Math.random() * 28, ember, a: .25 + Math.random() * .5 });
      }
    }
    build(); window.addEventListener('resize', build);
    drawParticles = function (t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        p.y -= p.vy; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        const x = p.x + Math.sin(t * .0007 + p.ph) * p.amp;
        if (p.ember) { ctx.fillStyle = 'rgba(229,38,43,' + p.a + ')'; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill(); }
        else {
          ctx.strokeStyle = 'rgba(244,185,58,' + p.a + ')'; ctx.fillStyle = 'rgba(244,185,58,' + p.a * .15 + ')';
          ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill(); ctx.stroke();
        }
      }
    };
  }

  /* ---------- Botones magnéticos ---------- */
  function initMagnetic() {
    if (RM) return;
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Revelado con respaldo por geometría ---------- */
  const pending = new Set($$('.reveal'));
  function reveal(el) {
    if (!pending.has(el)) return;
    pending.delete(el); el.classList.add('in');
    if (el.classList.contains('bx-b')) startCount();
  }
  function geoReveal() {
    const vh = innerHeight;
    pending.forEach(el => { const r = el.getBoundingClientRect(); if (r.top < vh * .94 && r.bottom > 0) reveal(el); });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } }), { threshold: .15 });
    pending.forEach(el => io.observe(el));
  }

  /* ---------- Contador del bento ---------- */
  let counted = false;
  function startCount() {
    if (counted) return; counted = true;
    const el = $('#cnt'); if (!el) return;
    if (RM) { el.textContent = '1000'; return; }
    const o = { v: 50 };
    if (window.anime) {
      anime({ targets: o, v: 1000, round: 1, duration: 2400, easing: 'easeOutExpo', update: () => { el.textContent = o.v; } });
    } else {
      const t0 = performance.now();
      (function s(n) { const p = clamp((n - t0) / 2400, 0, 1); el.textContent = Math.round(lerp(50, 1000, 1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(s); })(t0);
    }
  }
  function buildRuler() {
    const p = $('#rulerTicks'); if (!p) return; let d = '';
    for (let i = 0; i <= 20; i++) d += 'M' + i * 10 + ' 19V' + (i % 5 === 0 ? 4 : 12);
    p.setAttribute('d', d);
  }

  /* ---------- Manifiesto: palabras + tambor ---------- */
  let words = [];
  function initScrub() {
    const s = $('#scrub'); if (!s) return;
    const txt = s.textContent.trim(); s.setAttribute('aria-label', txt); s.textContent = '';
    txt.split(' ').forEach((w, i, a) => {
      const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; sp.setAttribute('aria-hidden', 'true'); s.appendChild(sp);
      if (i < a.length - 1) s.appendChild(document.createTextNode(' '));
      words.push(sp);
    });
  }
  function updateScrub() {
    if (!words.length) return;
    const r = $('#scrub').getBoundingClientRect(), vh = innerHeight;
    const a = vh * .8, b = vh * .35;
    const p = RM ? 1 : clamp((a - r.top) / (a - b + r.height), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  function buildDrum() {
    const d = $('#drum'); if (!d) return;
    for (let i = 0; i < 36; i++) { const r = document.createElement('i'); r.className = 'rod'; r.style.setProperty('--i', i); d.appendChild(r); }
  }

  /* ---------- Progreso de un bloque fijado ---------- */
  function pinP(el) {
    const r = el.getBoundingClientRect(), total = el.offsetHeight - innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }
  function scrollToProgress(el, p) {
    const total = el.offsetHeight - innerHeight;
    const y = el.getBoundingClientRect().top + window.scrollY + p * total;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }

  /* ---------- S4 Proceso ---------- */
  let procStage = -1;
  function updateProcess() {
    const pin = $('#processPin'); if (!pin || !pinsOn) return;
    const p = pinP(pin), st = Math.min(3, Math.floor(p * 4));
    $('#processStick').style.setProperty('--p', p.toFixed(3));
    const off = (1 - clamp(p / .92, 0, 1)).toFixed(3);
    $('#railLineH').setAttribute('stroke-dashoffset', off); $('#railLineV').setAttribute('stroke-dashoffset', off);
    if (st !== procStage) {
      procStage = st;
      $$('.stage').forEach((s, i) => s.classList.toggle('on', i === st));
      $$('.node').forEach((n, i) => n.classList.toggle('on', i <= st));
      $('#processEnd').classList.toggle('show', st === 3);
    }
  }
  function initProcess() {
    $$('.node').forEach((n, i) => n.addEventListener('click', () => { if (pinsOn) scrollToProgress($('#processPin'), (i + .5) / 4); }));
    if (pinsOn) $$('.stage-photo img').forEach(i => i.setAttribute('loading', 'eager'));
  }

  /* ---------- S5 Anatomía ---------- */
  let anatIdx = -1;
  function setAnat(i) {
    anatIdx = i;
    $$('.hot').forEach((h, k) => h.classList.toggle('on', k === i));
    $$('#anatList li').forEach((l, k) => l.classList.toggle('on', k === i));
  }
  function updateAnatomy() {
    const pin = $('#anatPin'); if (!pin || !pinsOn) return;
    const p = pinP(pin), i = Math.min(5, Math.floor(p * 6));
    $('#photoBox').style.setProperty('--scan', (p * 100).toFixed(1) + '%');
    if (i !== anatIdx) setAnat(i);
  }
  function initAnatomy() {
    $$('.hot').forEach((h, i) => h.addEventListener('click', () => {
      if (pinsOn) scrollToProgress($('#anatPin'), (i + .5) / 6); else setAnat(i);
    }));
  }

  /* ---------- Carriles horizontales (catálogo y galería) ---------- */
  const rails = [];
  function initRail(section) {
    const outer = $('.hs-outer', section), track = $('.hs-track', section), view = $('.hs-viewport', section), bar = $('.hs-bar i', section);
    const R = { section, outer, track, view, bar, active: false, maxX: 0, last: 0, tiltV: 0, isGal: section.id === 'galeria' };
    R.measure = function () {
      const want = pinsOn && matchMedia('(min-width:1024px)').matches;
      if (want !== R.active) { R.active = want; section.classList.toggle('hscroll-on', want); track.style.transform = ''; outer.style.height = ''; }
      if (R.active) {
        R.maxX = Math.max(0, track.offsetWidth - innerWidth);
        outer.style.height = (R.maxX + innerHeight) + 'px';
      }
    };
    R.update = function () {
      let p = 0;
      if (R.active) {
        const r = outer.getBoundingClientRect(), total = outer.offsetHeight - innerHeight;
        p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
        track.style.transform = 'translate3d(' + (-p * R.maxX).toFixed(1) + 'px,0,0)';
      } else {
        const m = view.scrollWidth - view.clientWidth; p = m > 0 ? view.scrollLeft / m : 0;
      }
      bar.parentNode.style.setProperty('--bp', clamp(p, .04, 1).toFixed(3));
      bar.style.setProperty('--bp', clamp(p, .04, 1).toFixed(3));
      R.p = p;
      if (R.isGal) {
        const n = $$('.tile', section).filter(t => !t.hidden).length || 20;
        $('#gNow').textContent = String(Math.min(n, Math.round(p * (n - 1)) + 1)).padStart(2, '0');
      }
    };
    R.frame = function () {
      if (!R.isGal) return;
      const dx = (R.p || 0) - R.last; R.last = R.p || 0;
      R.tiltV = lerp(R.tiltV, clamp(dx * 900, -3, 3), .15);
      section.style.setProperty('--tilt', R.tiltV.toFixed(2));
    };
    view.addEventListener('scroll', () => { if (!R.active) R.update(); }, { passive: true });
    $$('.hs-btn', section).forEach(b => b.addEventListener('click', () => {
      const dir = +b.dataset.dir, n = $$('[data-card]', section).length || 5;
      if (R.active) {
        const step = (outer.offsetHeight - innerHeight) / Math.max(1, n - 1) * dir, y = window.scrollY + step;
        if (lenis) lenis.scrollTo(y, { duration: 1 }); else window.scrollTo({ top: y, behavior: 'smooth' });
      } else view.scrollBy({ left: dir * view.clientWidth * .8, behavior: 'smooth' });
    }));
    rails.push(R); R.measure(); R.update();
  }

  /* ---------- Catálogo: miniaturas e inyectora ---------- */
  function initCatalog() {
    const main = $('#mainImg'), cap = $('#thumbCap');
    const names = ['Marinador grande', 'Panel de control', 'Modelo TM110'];
    $$('.thumbs button').forEach((b, i) => b.addEventListener('click', () => {
      $$('.thumbs button').forEach(x => x.classList.remove('on')); b.classList.add('on');
      main.style.opacity = 0;
      setTimeout(() => { main.src = b.dataset.src; main.alt = b.dataset.alt; main.style.objectPosition = b.dataset.pos; main.style.opacity = 1; }, 160);
      cap.textContent = names[i];
    }));
    main.style.transition = 'opacity .25s, transform .8s cubic-bezier(.16,1,.3,1)';
    const sw = $('.switch'), txt = $('#inyText'), img = $('#inyImg'), btn = $('#inyBtn');
    if (!sw) return;
    img.style.transition = 'object-position .8s cubic-bezier(.16,1,.3,1), transform .8s cubic-bezier(.16,1,.3,1)';
    $$('button', sw).forEach(b => b.addEventListener('click', () => {
      const auto = b.dataset.mode === 'auto';
      $$('button', sw).forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      sw.classList.toggle('auto', auto);
      txt.textContent = auto ? 'Ciclo automático para producir más con menos esfuerzo.' : 'Tú controlas cada inyección. Sencilla, directa y resistente.';
      img.style.objectPosition = auto ? '50% 85%' : '50% 35%';
      setWa(btn, 'Hola Makikarne, quiero cotizar: inyectora ' + (auto ? 'automática.' : 'manual.'));
    }));
  }

  /* ---------- S7 Cotizador ---------- */
  function initQuote() {
    const f = $('#qform'); if (!f) return;
    const steps = $$('.qstep', f), dots = $$('.qdots li', f);
    const next = $('#qnext'), back = $('#qback'), send = $('#qsend');
    const lote = $('#lote'), out = $('#loteOut'), fill = $('#barFill');
    let cur = 1;
    const equipo = () => { const r = $('input[name=equipo]:checked', f); return r ? r.value : ''; };
    const loteTxt = v => (+v === 1000 ? '1 tonelada' : v + ' kg');
    function show(n) {
      cur = n;
      steps.forEach(s => s.classList.toggle('on', +s.dataset.step === n));
      dots.forEach((d, i) => d.classList.toggle('on', i < n));
      back.hidden = n === 1;
      const last = n === 3;
      next.hidden = last;
      if (last) {
        if (WHATSAPP) send.hidden = false;
        else { send.hidden = true; $('#qfall').hidden = false; }
      } else { send.hidden = true; $('#qfall').hidden = true; }
    }
    function lot() {
      const v = +lote.value; out.textContent = loteTxt(v);
      const pct = (v - 50) / 950; lote.style.setProperty('--fill', (pct * 100).toFixed(1) + '%');
      fill.setAttribute('y', (100 - pct * 92).toFixed(1));
    }
    lote.addEventListener('input', lot); lot();
    function go() {
      if (cur === 1) {
        if (!equipo()) { $('#err1').hidden = false; return; }
        $('#err1').hidden = true; show(equipo() === 'Marinador al vacío' ? 2 : 3);
      } else if (cur === 2) show(3);
    }
    next.addEventListener('click', go);
    back.addEventListener('click', () => show(cur === 3 && equipo() !== 'Marinador al vacío' ? 1 : cur - 1));
    $$('input[name=equipo]', f).forEach(r => r.addEventListener('change', () => { $('#err1').hidden = true; }));
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (cur < 3) { go(); return; }
      const nombre = $('#qname').value.trim();
      if (!nombre) { $('#err3').hidden = false; $('#qname').focus(); return; }
      $('#err3').hidden = true;
      if (!WHATSAPP) { $('#qfall').hidden = false; return; }
      const eq = equipo() || 'un equipo';
      const kg = eq === 'Marinador al vacío' ? ' de aprox. ' + loteTxt(lote.value) : '';
      const com = $('#qmsg').value.trim();
      const msg = ('Hola Makikarne, soy ' + nombre + '. Quiero cotizar: ' + eq + kg + '. ' + (com ? com + ' ' : '') + '(Vi su página web)').replace(/\s+/g, ' ');
      $('#qok').hidden = false;
      window.open(waUrl(msg), '_blank', 'noopener');
    });
    show(1);
  }

  /* ---------- S8 Taller: la imagen se abre ---------- */
  function updateTaller() {
    const pin = $('#tallerPin'); if (!pin || !pinsOn) return;
    const p = pinP(pin), e = ease(clamp(p / .85, 0, 1)), small = innerWidth < 768;
    const w0 = small ? 72 : 38, h0 = small ? 44 : 46;
    const st = $('#tallerStick');
    st.style.setProperty('--w', lerp(w0, 100, e).toFixed(2) + 'vw');
    st.style.setProperty('--h', lerp(h0, 100, e).toFixed(2) + 'svh');
    st.style.setProperty('--r', lerp(28, 0, e).toFixed(1) + 'px');
    st.style.setProperty('--is', lerp(1.3, 1, e).toFixed(3));
    st.style.setProperty('--vo', lerp(.1, .5, e).toFixed(3));
    st.style.setProperty('--sp', clamp(p / .6, 0, 1).toFixed(3));
    $('#tallerText').classList.toggle('show', p > .6);
  }

  /* ---------- S9 Videos ---------- */
  function initVideos() {
    const sec = $('#videos'), fr = $('#vframe'), v = $('#vid'), play = $('#vplay'); if (!v) return;
    let started = false;
    function load(src, autoplay) {
      started = true; v.src = src; v.setAttribute('controls', ''); v.muted = false; fr.classList.add('playing'); v.load();
      if (autoplay) v.play().catch(() => { fr.classList.remove('playing'); });
    }
    play.addEventListener('click', () => load(v.dataset.src, true));
    v.addEventListener('loadedmetadata', () => fr.classList.toggle('vert', v.videoHeight > v.videoWidth));
    v.addEventListener('error', () => { if (started) { sec.hidden = true; } });
    v.addEventListener('ended', () => fr.classList.remove('playing'));
    $$('.vtabs button').forEach(b => b.addEventListener('click', () => {
      $$('.vtabs button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
      v.dataset.src = b.dataset.v;
      if (started) { v.pause(); load(b.dataset.v, true); }
      else v.removeAttribute('src');
    }));
  }

  /* ---------- S10 Galería: lightbox ---------- */
  function initGallery() {
    const lb = $('#lightbox'); if (!lb) return;
    const btns = $$('.tile button');
    btns.forEach(b => { const im = $('img', b); const hide = () => { b.parentNode.hidden = true; }; im.addEventListener('error', hide); if (im.complete && im.naturalWidth === 0 && im.getAttribute('loading') !== 'lazy') hide(); });
    let idx = 0;
    const vis = () => btns.filter(b => !b.parentNode.hidden);
    function show(i, from) {
      const list = vis(); idx = (i + list.length) % list.length;
      const b = list[idx], im = $('img', b);
      const fig = $('figure', lb);
      if (from) { const r = from.getBoundingClientRect(); fig.style.setProperty('--ox', ((r.left + r.width / 2) / innerWidth * 100).toFixed(0) + '%'); fig.style.setProperty('--oy', ((r.top + r.height / 2) / innerHeight * 100).toFixed(0) + '%'); }
      $('#lbImg').src = im.currentSrc || im.src; $('#lbImg').alt = im.alt;
      $('#lbCap').textContent = 'Foto ' + String(idx + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    }
    btns.forEach(b => b.addEventListener('click', () => {
      show(vis().indexOf(b), b);
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
      if (lenis) lenis.stop();
    }));
    const close = () => { lb.close(); };
    lb.addEventListener('close', () => { if (lenis) lenis.start(); });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', () => show(idx - 1));
    $('#lbNext').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  }

  /* ---------- FAQ animado ---------- */
  function initFaq() {
    $$('.faq details').forEach(d => {
      const s = $('summary', d), a = $('.ans', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (RM) { d.open = !d.open; return; }
        if (d.open) {
          const h = a.offsetHeight;
          const an = a.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 320, easing: 'ease', fill: 'forwards' });
          an.onfinish = () => { d.open = false; an.cancel(); };
        } else {
          d.open = true; const h = a.offsetHeight;
          a.animate([{ height: '0px' }, { height: h + 'px' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
        }
      });
    });
  }

  /* ---------- Cabecera, menú, WhatsApp flotante ---------- */
  function initChrome() {
    const burger = $('#burger'), header = $('.site-header');
    const setMenu = open => {
      html.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      if (lenis) open ? lenis.stop() : lenis.start();
    };
    burger.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      if (a.dataset.wa && WHATSAPP) return;
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const t = $(id); if (!t) return;
      e.preventDefault(); setMenu(false);
      if (lenis) lenis.scrollTo(t, { offset: -4, duration: 1.4 });
      else t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
    $('#toTop').addEventListener('click', () => { if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); });
    if (WHATSAPP) {
      const b = $('#waBubble');
      setTimeout(() => { b.classList.add('show'); setTimeout(() => b.classList.remove('show'), 5000); }, 4000);
    }
    return header;
  }

  /* ---------- Marquee ---------- */
  const marq = { vel: 0, sk: 0, anims: [], rate: 1 };
  function marqFrame() {
    const el = $('#marq'); if (!el || RM) return;
    marq.vel *= .9;
    const tgt = clamp(marq.vel * .35, -6, 6);
    marq.sk = lerp(marq.sk, tgt, .12);
    el.style.setProperty('--sk', marq.sk.toFixed(2) + 'deg');
    const rate = 1 + Math.min(7, Math.abs(marq.vel) * .35);
    if (Math.abs(rate - marq.rate) > .02) { marq.rate = rate; marq.anims.forEach(a => { try { a.playbackRate = rate; } catch (e) { } }); }
  }

  /* ---------- Actualización por scroll ---------- */
  let dirty = true, lastY = window.scrollY, header = null;
  function updateScroll() {
    const y = window.scrollY, vh = innerHeight, dy = y - lastY;
    marq.vel = lerp(marq.vel, dy, .5);
    if (header) {
      if (!html.classList.contains('menu-open')) header.classList.toggle('hide', dy > 2 && y > 160 ? true : (dy < -2 || y < 120 ? false : header.classList.contains('hide')));
    }
    lastY = y;
    const max = Math.max(1, document.documentElement.scrollHeight - vh), p = clamp(y / max, 0, 1);
    html.style.setProperty('--sp', p.toFixed(4)); html.style.setProperty('--tp', p.toFixed(4));
    const ds = $('#drumScroll'); if (ds) ds.style.setProperty('--sr', (y * .15).toFixed(1));
    updateScrub(); updateProcess(); updateAnatomy(); updateTaller();
    rails.forEach(r => r.update());
    geoReveal();
  }

  /* ---------- Bucle maestro ---------- */
  function loop(t) {
    if (lenis) lenis.raf(t);
    if (dirty) { dirty = false; updateScroll(); }
    marqFrame(); rails.forEach(r => r.frame());
    if (hero.vis && !document.hidden) {
      if (!RM) gaugeStep(t);
      tiltFrame(t);
      if (drawParticles) drawParticles(t);
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Init ---------- */
  function init() {
    startLoader();
    splitH1(); buildGauge(); initTilt(); initParticles(); initMagnetic();
    buildRuler(); buildDrum(); initScrub();
    initProcess(); initAnatomy(); initCatalog(); initQuote(); initVideos(); initGallery(); initFaq();
    $$('[data-hscroll]').forEach(initRail);
    header = initChrome();

    if (window.Lenis && !RM) {
      try { lenis = new Lenis({ lerp: .085, wheelMultiplier: 1, smoothWheel: true }); html.classList.add('lenis', 'lenis-smooth'); } catch (e) { lenis = null; }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => { hero.vis = e.isIntersecting; })).observe($('#hero'));
    }
    const measure = () => { rails.forEach(r => r.measure()); dirty = true; };
    addEventListener('scroll', () => { dirty = true; }, { passive: true });
    addEventListener('resize', () => { measure(); });
    addEventListener('load', () => { measure(); marq.anims = $$('.marq-track').flatMap(t => t.getAnimations ? t.getAnimations() : []); });
    setTimeout(() => { measure(); geoReveal(); marq.anims = $$('.marq-track').flatMap(t => t.getAnimations ? t.getAnimations() : []); }, 600);
    setTimeout(() => { measure(); geoReveal(); }, 2000);
    setTimeout(() => { geoReveal(); }, 5000);
    if (RM) { pending.forEach(reveal); }
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
