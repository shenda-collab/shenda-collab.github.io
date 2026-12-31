/* The pages, the words that come out of a blur as they scroll in, and the small demos inside the projects. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAGES = ['nurses', 'clarity', 'app', 'office', 'bed', 'galaxy'], NAMES = { clarity: 'Clarity', app: 'WanCare', nurses: 'Nurses’ Station', office: 'Virtual Office', galaxy: 'Galaxy', bed: 'Bed Watch' };
  const SPOTS = { top: 0, home: 0, about: 'about', work: 'work', contact: 'contact' };
  let page = null, homeY = null;                                                                  // homeY: where the front page was left, so going back lands in the same place

  /* ---------- going places ---------- */
  function go(hash, push, smooth) {
    const k = (hash || '').replace('#', '') || 'top';
    const target = PAGES.includes(k) ? k : 'home', spot = target === 'home' ? (k in SPOTS ? SPOTS[k] : 0) : 0;
    if (push) try { history.pushState(null, '', k === 'top' ? location.pathname + location.search : '#' + k); } catch (_) {}
    if (target !== page) {
      const from = page; if (from === 'home') homeY = scrollY;
      leave(page); page = target; PAGE.fresh();
      for (const m of $$('.page')) { const on = m.dataset.page === target; m.hidden = !on; m.classList.toggle('on', on); }
      document.title = target === 'home' ? 'Da Shen portfolio' : NAMES[target] + ' · Da Shen portfolio';
      html.dataset.page = target;
      if (target === 'home') { layout(); if (PAGES.includes(from)) choose(PAGES.indexOf(from), true); }                       // back from a project: its card is in the middle
      if (target === 'home' && from && !push && homeY != null) { scrollTo(0, homeY); }                 // the browser's back button
      else if (spot) $('#' + spot).scrollIntoView(); else scrollTo(0, 0);
      FIELD.page(); veil(); enter(target); PAGE.fresh();
      if (target !== 'home') setTimeout(() => { const h = $(`.page[data-page=${target}] h1`); h && h.focus({ preventScroll: true }); }, 60);
    } else { const y = spot ? $('#' + spot).getBoundingClientRect().top + scrollY : 0; if (smooth) PAGE.travel(y); else { PAGE.stop(); scrollTo(0, y); } }
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); go(a.getAttribute('href'), true, true);
  });
  addEventListener('popstate', () => go(location.hash, false, false));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- words come out of a blur, from the top down, as they scroll into view. Buttons and pictures do not move ---------- */
  const TEXT = '.who i, h2:not(.mega), .mega > span, .contact .mega, .num, .cols p, .kick, .big li, .no, .fw-head p, .lede, .brief > div, .idx li, .ask li, .eng-r > div, .tag, .side p, .contact > p, .two p, .rules p, .why p, .st-l p, .pair-t p, .close-t p, .look-t p, figcaption:not(.views *), .facts > div, .note, .cap, .next span, .find .f-top p';
  const reveal = (margin) => new IntersectionObserver((list, me) => {
    const hits = list.filter((q) => q.isIntersecting).map((q) => q.target).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    const top0 = hits.length ? hits[0].getBoundingClientRect().top : 0;
    hits.forEach((e) => { me.unobserve(e); e.classList.remove('veil'); if (calm || !e.animate) return; const y = e.getBoundingClientRect().top - top0;
      e.animate([{ opacity: 0, filter: 'blur(16px)', transform: 'translateY(-18px)' }, { opacity: .75, filter: 'blur(5px)', transform: 'translateY(-4px)', offset: .5 }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 950, delay: 80 + Math.min(y, 600) * 1.6, fill: 'backwards', easing: 'cubic-bezier(.22,.8,.3,1)' }); });
  }, { rootMargin: margin, threshold: .01 });
  const seen = reveal('0px 0px -8% 0px'), first = reveal('0px');                                // the front page stops at each screen, so its words show as soon as they are in view, down to the bottom edge
  function veil() { if (calm) return; for (const e of $$(`.page.on :is(${TEXT})`)) { if (e.closest('.f-field,.f-res')) continue; e.classList.add('veil'); (page === 'home' ? first : seen).observe(e); } }

  /* ---------- Selected work: six cards in a fan. The page scrolls up and down past them as past any other screen; the cards are chosen left and right ----------
     pos is the place in the row that stands in the middle. The row is a ring, so there is always a card on both sides: 0 is the first project, 5 the last, 6 the first again */
  const work = $('#work'), fan = $('.fan'), cards = $$('a', fan), words = $$('.fw-t'), dots = $('.fw-dots'), N = cards.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  for (let i = 0; i <= (N - 1) * 6; i++) dots.append(document.createElement('i')); const ticks = [...dots.children];
  let F = null, pos = 0, aim = 0, vel = 0, open = still.matches ? 1 : 0, opening = false, w0 = 9, raf = 0, last = 0, here = -1, grip = null, sideAt = -1e9, downAt = -1e9;
  const ring = (n, m) => ((n % m) + m) % m, near = () => ring(Math.round(aim), N);
  function layout() { F = FIELD.fan(innerWidth, work.clientHeight || innerHeight); work.style.setProperty('--cw', F.cw.toFixed(1) + 'px'); work.style.setProperty('--ty', F.ty.toFixed(1) + 'px'); paint(); }
  /* only the card in the middle moves. It starts when it has come to rest there, stops where it is when it leaves, and goes on from there the next time */
  const films = cards.map((c) => $('video', c)); let shown = false, on = -1, cue = 0;
  function enact() {
    const k = shown && open > .9 && Math.abs(aim - pos) < .05 && !still.matches && !document.hidden ? near() : -1; if (k === on) return;
    clearTimeout(cue); if (on >= 0) { cards[on].classList.remove('on'); if (films[on]) films[on].pause(); }
    on = k; if (k >= 0) cue = setTimeout(() => { cards[k].classList.add('lv', 'on'); const p = films[k] && films[k].play(); if (p) p.catch(() => {}); }, 60);
  }
  document.addEventListener('visibilitychange', enact); still.addEventListener('change', enact);
  function paint() {
    if (!F) return;
    cards.forEach((c, i) => {
      const o = ring(i - pos + N / 2, N) - N / 2, a = Math.abs(o), t = Math.min(1, a), th = o * F.step * open, s = 1 - .2 * t * t * (3 - 2 * t) - .07 * Math.max(0, a - 1), seen = Math.min(1, Math.max(0, (N / 2 - .12 - a) / .38));   // the ring closes out of sight, past the outermost card
      c.style.transform = `translate3d(${(F.cx + F.R * Math.sin(th) + Math.sign(o) * F.gap * t * open).toFixed(2)}px,${(F.cy + F.R * (1 - Math.cos(th))).toFixed(2)}px,0) rotate(${(th * 57.2958).toFixed(3)}deg) scale(${s.toFixed(4)})`;
      c.style.opacity = seen.toFixed(3); c.style.visibility = seen ? '' : 'hidden'; c.style.zIndex = 50 - Math.round(a * 10);
    });
    const p = ring(pos, N), over = Math.max(0, p - (N - 1)), col = FIELD.strand(near());
    ticks.forEach((k, i) => { const d = i / 6 - p, x = Math.max(0, 1 - Math.abs(over ? (i / 6 - (N - 1)) : d) / .62) * (over ? 1 - over : 1) + (over ? Math.max(0, 1 - i / 6 / .62) * over : 0), b = x * x * (3 - 2 * x); k.style.transform = `scale(${((i % 6 ? .22 : .42) + b * (i % 6 ? .55 : .75)).toFixed(3)})`; k.style.color = b > .3 ? col : ''; });
    FIELD.rail(near() + 1, pos * 1180);
    const k = near(); if (k !== here) { here = k; words.forEach((x, i) => x.classList.toggle('on', i === k)); cards.forEach((c, i) => c.toggleAttribute('aria-current', i === k)); $('.fw-n').textContent = '0' + (k + 1); dots.setAttribute('aria-valuenow', k + 1); dots.setAttribute('aria-valuetext', $('b', words[k]).textContent); }
    enact();
  }
  function step(now) {   // springs that never overshoot
    raf = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : .008, w = grip && grip.on ? 45 : w0, x = pos - aim, n = (vel + w * x) * dt, e = Math.exp(-w * dt); last = now;
    pos = aim + (x + n) * e; vel = (vel - w * n) * e; if (opening) { open += (1 - open) * (1 - Math.exp(-dt * 5.2)); if (open > .999) { open = 1; opening = false; } }
    const done = Math.abs(pos - aim) < .0006 && Math.abs(vel) < .004; if (done) { pos = aim; vel = 0; } paint();
    if (!done || opening) raf = requestAnimationFrame(step); else { last = 0; fan.classList.remove('go'); if (!grip) { const turns = Math.floor(aim / N) * N; if (Math.abs(turns) > 6000) { aim -= turns; pos -= turns; } } }
  }
  const run = () => { if (still.matches) { pos = aim; vel = 0; open = 1; paint(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(step); } if (Math.abs(aim - pos) > .01) fan.classList.add('go'); };
  const turn = (d) => { aim = Math.round(aim) + d; w0 = 9; run(); };                                                       // left or right
  function choose(i, now) { const d = ring(i - Math.round(aim) + N / 2, N) - N / 2; aim = Math.round(aim) + d; w0 = 8; if (now) { pos = aim; vel = 0; open = 1; opening = false; paint(); } else run(); }   // one of them, the short way round
  const pinned = () => page === 'home' && Math.abs(work.getBoundingClientRect().top) < innerHeight * .35;
  $$('.fw-go').forEach((b) => b.addEventListener('click', () => turn(+b.dataset.d)));
  fan.addEventListener('click', (e) => { const c = e.target.closest('a'); if (fan.dataset.moved) { e.preventDefault(); e.stopPropagation(); return; } if (!c || e.metaKey || e.ctrlKey || e.shiftKey) return; const i = cards.indexOf(c); if (i !== near()) { e.preventDefault(); e.stopPropagation(); choose(i); } });   // a card at the side comes to the middle, the one in the middle opens
  fan.addEventListener('dragstart', (e) => e.preventDefault());
  /* drag: the cards stick to the mouse or the finger, and come to rest on one */
  fan.addEventListener('pointerdown', (e) => { if (e.button || !e.isPrimary) return; grip = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, on: false, v: 0, px: e.clientX, t: e.timeStamp, touch: e.pointerType === 'touch' }; });
  addEventListener('pointermove', (e) => {
    if (!grip || e.pointerId !== grip.id) return; const dx = e.clientX - grip.x, dy = e.clientY - grip.y;
    if (!grip.on) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return; grip.on = true; grip.x += Math.sign(dx) * 7; grip.from = pos; FIELD.release(); fan.dataset.moved = '1'; try { fan.setPointerCapture(grip.id); } catch (_) {} }
    const dt = Math.max(1, e.timeStamp - grip.t); grip.v += ((e.clientX - grip.px) / dt - grip.v) * Math.min(1, dt / 40); grip.px = e.clientX; grip.t = e.timeStamp;
    aim = grip.from - (e.clientX - grip.x) / F.x1; run();
  });
  const drop = (e) => { if (!grip || e.pointerId !== grip.id) return; const d = grip; grip = null; if (!d.on) return; setTimeout(() => { delete fan.dataset.moved; }, 60);
    const v = e.timeStamp - d.t > 80 ? 0 : -d.v * 1000 / F.x1, k = Math.round(aim + v * .16 + Math.sign(aim - d.from) * .22), at = Math.round(d.from); aim = Math.min(at + 2, Math.max(at - 2, k)); w0 = 10; run(); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  /* two fingers sideways on a trackpad, or the wheel with the shift key */
  let rest = 0, base = 0;
  work.addEventListener('wheel', (e) => {
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX; if (e.ctrlKey || !pinned() || Math.abs(dx) <= (e.shiftKey ? 0 : Math.abs(e.deltaY))) return;
    e.preventDefault(); if (e.timeStamp - downAt < 160) return; if (e.timeStamp - sideAt > 160) base = Math.round(aim); sideAt = e.timeStamp; clearTimeout(rest); const d = dx * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerWidth : 1);   // a swipe is either sideways or up and down, not both
    aim = Math.min(base + 2, Math.max(base - 2, aim + d / (F.x1 * 2.6))); w0 = 14; run(); rest = setTimeout(() => { aim = Math.min(base + 2, Math.max(base - 2, Math.round(aim + Math.sign(d) * .3))); w0 = 8; run(); }, 120);
  }, { passive: false });
  /* the arrow keys, and the row of dots */
  addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || !pinned() || e.target.closest('input,textarea,[role=tab]')) return; e.preventDefault(); turn(d); });
  dots.addEventListener('keydown', (e) => { const i = { Home: 0, End: N - 1 }[e.key]; if (i === undefined) return; e.preventDefault(); e.stopPropagation(); choose(i); });
  let slid = false; const slideTo = (e, end) => { const r = dots.getBoundingClientRect(), c = r.width / ticks.length, u = Math.min(N - 1, Math.max(0, (e.clientX - r.left - c / 2) / (r.width - c) * (N - 1))), turns = Math.floor(Math.round(aim) / N) * N; aim = turns + (end ? Math.round(u) : u); w0 = 13; run(); };
  dots.addEventListener('pointerdown', (e) => { if (e.button) return; slid = true; try { dots.setPointerCapture(e.pointerId); } catch (_) {} slideTo(e, true); });
  dots.addEventListener('pointermove', (e) => { if (slid) slideTo(e); }); for (const n of ['pointerup', 'pointercancel']) dots.addEventListener(n, (e) => { if (!slid) return; slid = false; slideTo(e, true); });
  /* the cards are dealt from one pile as the screen arrives. The pictures are fetched and unpacked before that */
  new IntersectionObserver((q) => { const r = q[q.length - 1].intersectionRatio; shown = r >= .3; enact(); if (r >= .3 && open < 1 && !opening) { opening = true; run(); } else if (r === 0 && page === 'home' && !still.matches) { opening = false; open = 0; paint(); } }, { threshold: [0, .3] }).observe(work);
  new IntersectionObserver((q, me) => { if (!q.some((z) => z.isIntersecting)) return; me.disconnect(); $$('img', fan).forEach((m) => { m.loading = 'eager'; m.decode && m.decode().catch(() => {}); }); if (!still.matches) films.forEach((v) => { if (v) v.preload = 'auto'; }); }, { rootMargin: '150% 0px' }).observe(work);
  addEventListener('resize', layout); addEventListener('load', layout);

  /* ---------- one way of scrolling for every page ----------
     All pages move with the same damping: the page follows the hand a little late and comes to a soft stop.
     The front page also has rests: each of its screens is one. Leaving a rest takes a little effort, the way to the next one is quick, and when the hand lets go in between, the page finishes the move by itself.
     A part that is taller than the window scrolls freely inside, and rests at its beginning and at its end. The project pages have no rests, so reading is never interrupted.
     A finger on a touch screen keeps the scrolling of the phone, and whoever asks for less motion keeps the browser's own */
  const PAGE = (() => {
    const home = $('#home'), PULL = .7, TAU = 6.2832; let R = [], dirty = true, q = 0, g = 0, v = 0, w = 8, y = 0, raf = 0, last = 0, tw = null;
    const on = () => !still.matches && !html.classList.contains('walk') && !(window.visualViewport && visualViewport.scale > 1.01), rests = () => page === 'home' && on(), end = () => html.scrollHeight - innerHeight;
    function scan() {   // find the rests. kind says how the page moves on from there: 'move' to the next screen, 'free' without any rest in between
      dirty = false; const vh = innerHeight, max = Math.round(end()), L = [], add = (at, e, n, kind) => L.push({ y: Math.min(max, Math.max(0, Math.round(at))), e, n, kind });
      if (page === 'home') for (const e of home.children) {
        const t = e.getBoundingClientRect().top + scrollY, h = e.offsetHeight; if (!h) continue;
        if (h > vh * 1.2) { add(t, e, 0, 'free'); add(t + h - vh, e, 1, 'move'); }
        else if (h > vh + 1) { const z = getComputedStyle(e); add(Math.min(Math.max(t + (h - vh) / 2, t + h - parseFloat(z.paddingBottom) - vh + 16), t + Math.max(0, parseFloat(z.paddingTop) - 72)), e, 0, 'move'); }   // a little taller than the window: rest where all of its words are in view
        else add(t + (h - vh) / 2, e, 0, 'move');
      }
      R = L.filter((r, i) => !i || r.y - L[i - 1].y > 8); if (R.length < 2) R = [{ y: 0, kind: 'free' }, { y: max, kind: 'free' }];
    }
    const seg = (x) => { let k = 0; while (k < R.length - 2 && x >= R[k + 1].y) k++; return k; };
    /* q is how far the hand has scrolled, y is where the page is. Between two screens y starts slowly, runs in the middle and ends slowly */
    function warp(x) { const k = seg(x), a = R[k].y, d = R[k + 1].y - a; if (R[k].kind !== 'move' || x <= a || x >= a + d) return x; const t = (x - a) / d * TAU; return a + d * (t - PULL * Math.sin(t)) / TAU; }
    function unwarp(to) { const k = seg(to); let lo = R[k].y, hi = R[k + 1].y; if (R[k].kind !== 'move' || to <= lo || to >= hi) return to; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (warp(m) < to) lo = m; else hi = m; } return (lo + hi) / 2; }
    const put = (to) => { y = to; scrollTo({ top: to, behavior: 'instant' }); };
    function step(now) {
      raf = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : .008; last = now;
      if (tw) { tw.t = Math.min(1, tw.t + dt / tw.dur); const t = tw.t; put(tw.from + (tw.to - tw.from) * (t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2)); if (t < 1) raf = requestAnimationFrame(step); else stop(); return; }
      const x = q - g, n = (v + w * x) * dt, e = Math.exp(-w * dt); q = g + (x + n) * e; v = (v - w * n) * e;   // a spring that never overshoots
      if (Math.abs(q - g) < .4 && Math.abs(v) < 8) { q = g; put(warp(q)); stop(); } else { put(warp(q)); raf = requestAnimationFrame(step); }
    }
    const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
    function stop() { cancelAnimationFrame(raf); raf = 0; v = 0; tw = null; }
    function wake() {   // pick up from wherever the page is
      if (tw) stop(); if (raf && !dirty) return; if (dirty || page !== 'home') scan(); const r = R.find((r) => Math.abs(r.y - scrollY) < 5); q = r ? r.y : unwarp(scrollY); if (!raf) { g = q; v = 0; }
    }
    const rest = (to) => { g = to; w = 6.5; run(); };
    const next = (x, d) => { if (d > 0) return (R.find((r) => r.y > x + 3) || R[R.length - 1]).y; for (let i = R.length - 1; i >= 0; i--) if (R[i].y < x - 3) return R[i].y; return R[0].y; };
    const free = (x, d) => R[seg(d < 0 ? x - 4 : x)].kind === 'free';
    const from = (d) => { const k = seg(q); return Math.sign(g - q) === d && (free(g, d) || Math.abs(g - q) < Math.max(innerHeight, R[k + 1].y - R[k].y) * .5) ? g : q; };   // a new push while the page still moves counts from where it is going, once it is more than half way there
    function settle(d, push, need) {   // the hand has let go: a small push springs back, anything more goes on. Says whether it goes on
      if (!rests()) return false; const at = R.find((r) => Math.abs(r.y - g) < 3); if (at) { rest(at.y); return false; } const k = seg(g), a = R[k].y, b = R[k + 1].y;
      if (R[k].kind === 'free') { if (b - g < innerHeight * .12) rest(b); else if (g - a < innerHeight * .12) rest(a); return false; }
      const goes = (d > 0 ? g - a : b - g) / (b - a) >= .2 || push >= need; rest((d > 0) === goes ? b : a); return goes;
    }
    const glideBy = (x, d, far) => { const lim = next(x, d), to = x + d * far; w = 12; g = d > 0 ? Math.min(lim, to) : Math.max(lim, to); run(); return g === lim; };       // says whether that has brought it to a rest
    /* the wheel and the trackpad */
    let at = 0, dir = 0, peak = 0, low = 0, push = 0, count = 0, done = false, held = 0, timer = 0, was = 0, wasAt = 0;
    const over = (m, now) => { done = true; was = m; wasAt = now; };                         // what still comes of this swipe no longer counts
    const inside = (n, d) => { for (; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (d > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true; return false; };
    let clicks = 0, clickAt = 0;
    function click(d, m, n) {   // the clicks of a mouse wheel. The first two only push the page a little way, the third takes it to the next screen; with no third one it goes back
      wake(); const x = from(d), to = next(x, d); if (free(x, d)) { if (glideBy(x, d, m) && rests()) { held = at + 230; clicks = 0; } return; }
      if (Math.abs(to - x) < 4) return rest(to);
      const k = seg(d < 0 ? x - 4 : x), back = d > 0 ? R[k].y : R[k + 1].y, way = Math.abs(to - back); if (at - clickAt > 2500) clicks = 0; clickAt = at; clicks += n; g = x + d * way * .13;
      if (clicks >= 3 || Math.abs(g - back) > way * .4) { clicks = 0; held = at + 500; rest(to); return; }                  // what is left of this turn of the wheel is let go: one turn, one screen
      w = 11; run(); timer = setTimeout(() => rest(back), 900);
    }
    addEventListener('wheel', (e) => {
      const mode = e.deltaMode, dy = e.deltaY * (mode === 1 ? 32 : mode === 2 ? innerHeight : 1), d = Math.sign(dy), m = Math.abs(dy), now = e.timeStamp;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !on() || !d || Math.abs(e.deltaX) > m || inside(e.target, d)) return;
      e.preventDefault(); if (now - sideAt < 160) return; downAt = now; clearTimeout(timer); const gap = now - at, W = Math.abs(e.wheelDeltaY || 0), c = m / 4.000244140625, turned = d !== dir; at = now; dir = d;
      // a mouse wheel that clicks: whole lines, 120 a click, or the odd number a Mac uses for it
      if (mode === 1 || (W >= 120 && W % 120 === 0 && Math.abs(W - m * 3) > 1) || (m % 1 && Math.abs(c - Math.round(c)) < 1e-3)) { if (turned) clicks = 0; if (turned || now >= held) { held = 0; click(d, m, W >= 120 && mode !== 1 ? W / 120 : 1); } return; }
      const drawn = done && now - wasAt > 300 && m > 3 && m > was * .75; if (done && now - wasAt > 300) { was = m; wasAt = now; }   // a trackpad that runs on by itself always gets slower: if it does not, the fingers are still there
      if (gap > 140 || turned || drawn || (low < peak * .7 && m > low * 1.7 + 5)) {   // a new swipe
        if (turned || gap > 1500) push = 0; peak = 0; low = 1e9; count = 0; done = false; held = 0; wake(); g = from(d);
      }
      peak = Math.max(peak, m); low = Math.min(low, m); push += m; count++; const fading = count > 4 && peak > 7 && m < peak * .62;   // fading: the fingers are gone, the trackpad runs on by itself
      if (done || now < held || (held && fading && R.some((r) => Math.abs(r.y - g) < 1))) { if (!done && fading) over(m, now); return; }
      const loose = free(g, d);
      if (glideBy(g, d, m)) { w = 6.5; push = 0; if (rests()) { held = now + 380; if (fading) over(m, now); } return; }   // a screen is reached: it holds for a moment, even against a long swipe
      if (!rests()) return; if (fading && !loose && push >= 180) { over(m, now); settle(d, push, 180); push = 0; return; }
      timer = setTimeout(() => { if (count === 1 && m >= 4 && !loose) click(d, 0, 1); else if (settle(d, push, 180)) push = 0; }, 130);   // one event all alone is a click of a wheel, however small
    }, { passive: false });
    /* the keyboard */
    addEventListener('keydown', (e) => {
      const t = e.target, d = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!d && e.key !== 'Home' && e.key !== 'End') return;
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || !on() || (t.closest && t.closest('input,textarea,select,[role=tab],[contenteditable],canvas,video' + (e.key === ' ' ? ',button,summary' : '')))) return;
      e.preventDefault(); if (!d) return travel(e.key === 'Home' ? 0 : end());
      wake(); const x = from(d); if (free(x, d)) glideBy(x, d, /Arrow/.test(e.key) ? 80 : innerHeight * .85); else rest(next(x, d));
    });
    // the Tab key: the browser brings a link into view its own way, then the page goes on to the rest that shows it
    home.addEventListener('focusin', (e) => { const t = e.target; if (!rests() || !t.matches(':focus-visible')) return;
      requestAnimationFrame(() => { if (document.activeElement !== t || !rests()) return; const s = t.closest('#home > *'), card = cards.indexOf(t); if (card >= 0) choose(card);
        if (dirty) scan(); const own = R.filter((r) => r.e === s), b = t.getBoundingClientRect().bottom + scrollY; if (!own.length) return; const r = own.find((r) => b <= r.y + innerHeight) || own[own.length - 1]; travel(r.y); }); });
    /* a finger: once the phone's own scrolling has run out, the front page comes to rest */
    let touch = false, armed = false, idle = 0, y0 = 0, y1 = 0, way = 0;
    const calmDown = () => { clearTimeout(idle); if (!touch && armed) idle = setTimeout(() => { armed = false; if (!rests() || raf || (grip && grip.on) || !way) return; dirty = true; wake(); settle(way, Math.abs(scrollY - y0), 70); }, 120); };
    addEventListener('touchstart', () => { stop(); touch = true; armed = false; clearTimeout(idle); y0 = y1 = scrollY; way = 0; }, { passive: true });
    for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => { touch = e.touches.length > 0; armed = true; calmDown(); }, { passive: true });
    addEventListener('scroll', () => { if (raf) { if (Math.abs(scrollY - y) > 2.5) stop(); return; } if (scrollY !== y1) way = Math.sign(scrollY - y1); y1 = scrollY; if (armed) calmDown(); }, { passive: true });   // moved by something else, such as the scroll bar: let it
    /* a link to somewhere on this page */
    function travel(to) {
      stop(); if (!on()) return scrollTo({ top: to, behavior: still.matches ? 'instant' : 'smooth' });
      if (dirty || page !== 'home') scan(); const near = R.find((r) => Math.abs(r.y - to) < innerHeight * .12); to = near ? near.y : Math.min(to, end()); const far = Math.abs(to - scrollY); if (far < 1) return;
      if (far <= innerHeight * 1.4) { q = g = unwarp(scrollY); rest(to); } else { y = scrollY; tw = { from: y, to, t: 0, dur: Math.min(1.5, .75 + far / innerHeight * .08) }; run(); }
    }
    /* another window size: the front page stays on the same screen */
    let stay = null, sized = 0;
    addEventListener('resize', () => { if (rests()) stay = stay || R.find((r) => Math.abs(r.y - (raf ? g : scrollY)) < 3); dirty = true; clearTimeout(sized);
      sized = setTimeout(() => { const s = stay; stay = null; if (!s || !rests() || touch || armed) return; stop(); scan(); const r = R.find((r) => r.e === s.e && r.n === s.n) || R.find((r) => r.e === s.e); if (r && Math.abs(r.y - scrollY) > 1) put(r.y); }, 160); });
    new ResizeObserver(() => { dirty = true; }).observe(document.body);
    return { stop, travel, fresh() { stop(); dirty = true; } };
  })();

  /* ---------- the four buttons in the bar: under the mouse each becomes a pill in the color of the page, with an even band of light behind its edge.
     It runs through the colors of the dots, the colors travel along the band, and the glow falls off with the distance as it does on a wall ---------- */
  $$('.bar a').forEach((a) => {
    const M = 34, HT = 36, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.className = 'led'; cv.setAttribute('aria-hidden', 'true');
    let key = '', img = null, px = null, n = 0, per = 0, spots = [], w = 0, h = 0, over = false, focus = false, power = 0, raf = 0, last = 0, t = Math.random() * 9;
    function build() {   // for every pixel once: how far it is from the pill, which part of the band is nearest, how much of its light arrives
      const pad = innerWidth > 760 ? 15 : 9, q = Math.min(2, devicePixelRatio || 1), pw = Math.round(a.offsetWidth + pad * 2), k = [pw, q].join(); if (k === key) return; key = k;
      w = pw + M * 2; h = HT + M * 2; cv.width = Math.round(w * q); cv.height = Math.round(h * q); cv.style.cssText = `width:${w}px;height:${h}px;left:${-pad - M}px;top:${(a.offsetHeight - HT) / 2 - M}px`;
      const R = HT / 2, L = pw - HT, arc = Math.PI * R, x0 = M + R, x1 = x0 + L, cy = M + R; per = 2 * L + 2 * arc; n = Math.round(per / 8.5); spots = [];
      const around = (x, y) => x > x1 ? L + (Math.atan2(y - cy, x - x1) + Math.PI / 2) * R : x < x0 ? 2 * L + arc + (((Math.atan2(y - cy, x - x0) - Math.PI / 2) + 2 * Math.PI) % (2 * Math.PI)) * R : y < cy ? x - x0 : L + arc + (x1 - x);
      img = c.createImageData(cv.width, cv.height); const P = [];
      for (let j = 0; j < cv.height; j++) for (let i = 0; i < cv.width; i++) {
        const x = (i + .5) / q, y = (j + .5) / q, d = Math.hypot(x - Math.min(x1, Math.max(x0, x)), y - cy) - R, face = Math.min(1, Math.max(0, .5 - d * q)); if (d > M) continue;
        const e = Math.max(0, d), u = around(x, y) / per * n, f = u - Math.floor(u);
        const near = Math.exp(-e / 2.6), far = 1 / (1 + (e / 6.5) * (e / 6.5)), amp = (.46 * near + .56 * far) * Math.pow(1 - e / M, 1.4);
        if (amp > .004 || face > 0) P.push((j * cv.width + i) * 4, Math.floor(u) % n, f, amp, near, face, Math.random() - .5);
      }
      px = Float32Array.from(P);
    }
    const hex = (v) => [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)];
    function draw(now) {
      raf = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : .016, lit = over || focus; last = now; if (!still.matches) t += dt;
      power += ((lit ? 1 : 0) - power) * (1 - Math.exp(-dt * (lit ? 12 : 11)));
      if (!lit && power < .01) { power = 0; last = 0; cv.remove(); return; }
      const dark = document.documentElement.classList.contains('dark'), pal = FIELD.palette(), bg = dark ? [8, 17, 20] : [239, 241, 244], C = spots;
      for (let i = 0; i < n; i++) {   // the color and the strength at each point of the band
        const u = ((i / n - t * .16) % 1 + 1) % 1 * pal.length, k = Math.floor(u), f = u - k, A = hex(pal[k % pal.length]), B = hex(pal[(k + 1) % pal.length]);
        C[i] = [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, power];
      }
      const D = img.data, hot = dark ? .5 : 0, gain = dark ? .95 : 1.15;
      for (let i = 0; i < px.length; i += 7) {
        const o = px[i], A = C[px[i + 1]], B = C[(px[i + 1] + 1) % n], f = px[i + 2], face = px[i + 5] * power, l = (A[3] + (B[3] - A[3]) * f) * px[i + 3] * gain, v = Math.min(1, l) * (1 - face), al = face + v, wh = hot * px[i + 4];
        for (let k = 0; k < 3; k++) { let g = A[k] + (B[k] - A[k]) * f; g += (255 - g) * wh; D[o + k] = al ? (bg[k] * face + g * v) / al : 0; }
        D[o + 3] = al * 255 + px[i + 6];
      }
      c.putImageData(img, 0, 0); raf = requestAnimationFrame(draw);
    }
    const start = () => { if (!cv.isConnected) { build(); a.append(cv); } if (!raf) { last = 0; raf = requestAnimationFrame(draw); } };   // the whole band lights up at once
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; over = true; start(); }); a.addEventListener('pointerleave', () => { over = false; });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { focus = true; start(); } }); a.addEventListener('blur', () => { focus = false; });
  });

  /* ---------- the bar gets a soft backing once the page moves ---------- */
  /* the sheet of glass moves a few pixels against the pointer, and the light on it more, while the words stand still: that is what puts it at a depth of its own */
  const glass = $('#glass');
  if (glass && !calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, run = 0;
    const step = () => { x += (tx - x) * .07; y += (ty - y) * .07; const more = Math.abs(tx - x) + Math.abs(ty - y) > .04; glass.style.setProperty('--gx', x.toFixed(2) + 'px'); glass.style.setProperty('--gy', y.toFixed(2) + 'px'); run = more ? requestAnimationFrame(step) : 0; };
    addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; tx = (.5 - e.clientX / innerWidth) * 11; ty = (.5 - e.clientY / innerHeight) * 8; if (!run) run = requestAnimationFrame(step); }, { passive: true });
  }
  const bar = $('.bar'); let ticking = false;
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; bar.classList.toggle('up', scrollY > 24); }); }, { passive: true });

  /* ---------- each project's own pieces start when it opens, and stop when it closes ---------- */
  let gal = null, wall = null, wallSeen = null, galSeen = null;
  const img = (p) => (window.__IMG && window.__IMG[p]) || p;                                   // the one-file preview carries its pictures inside
  const load = (src, has) => has() ? Promise.resolve() : window.__INLINE && window.__INLINE[src] ? (window.__INLINE[src](), Promise.resolve()) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  function enter(k) {
    if (k === 'galaxy') { load('galaxy.js', () => window.makeGalaxy).then(() => { if (page === 'galaxy' && !gal) gal = window.makeGalaxy($('.page[data-page=galaxy] .live')); });
      galSeen = new IntersectionObserver(([q]) => FIELD.pause('galaxy', q.intersectionRatio > .6), { threshold: [0, .6, 1] }); galSeen.observe($('.page[data-page=galaxy] .live')); }   // while the galaxy fills the window, the dots behind it rest
    if (k === 'clarity' || k === 'nurses') look();
    if (k === 'nurses') { makeWallOnce(); calm ? wall.seek(8) : wall.seek(0);
      wallSeen = new IntersectionObserver(([q]) => { if (!wall || calm) return; q.isIntersecting ? wall.play() : wall.pause(); }, { threshold: .25 }); wallSeen.observe($('.tv')); }
  }
  function leave(k) {
    if (k === 'galaxy') { if (gal) { gal.stop(); gal = null; } if (galSeen) galSeen.disconnect(); galSeen = null; FIELD.pause('galaxy', false); }
    if (k === 'nurses') { if (wall2) wall2.pause(); if (wall) wall.pause(); if (wallSeen) wallSeen.disconnect(); wallSeen = null; }
  }


  /* App: membership states */
  const S = [['On the included plan', 'app-basic', 'Basic comes with the hospital stay. The card shows what is left and until when.'], ['Checkout did not start', 'app-checkout', 'The message sits between the current plan and the offer. Nothing on the plan has changed.'], ['Just joined', 'app-welcome', 'A short welcome, and the shared family hub appears straight away.'], ['Active', 'app-active', 'The welcome is gone. The renewal date stays in plain view.'], ['Cancelled, still running', 'app-cancel', 'Cancelling keeps the remaining time. The same button now offers to stay.'], ['Payment failed', 'app-pastdue', 'It says what happened and what comes next: the card will be tried again.']];
  const box = $('#states'), pick = (i) => { $$('button', box).forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; }); $('#stimg').src = img(`img/${S[i][1]}.webp`); $('#stimg').alt = 'Membership screen: ' + S[i][0]; $('#stcap').textContent = S[i][2]; };
  box.innerHTML = S.map(([n]) => `<button type="button" role="tab">${n}</button>`).join('');
  const tabs = (box, choose) => $$('button', box).forEach((b, i, all) => { b.onclick = () => choose(i); b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + all.length) % all.length; choose(n); all[n].focus(); } }; });
  tabs(box, pick); pick(5);                                                                       // opens on the hardest one: the payment that failed

  /* One frame, a few pictures: the buttons and the line of text come from the pictures themselves */
  $$('.views').forEach((fig) => {
    const box = $('.view-b', fig), cap = $('.view-c', fig), pics = $$('.view-f img', fig);
    const show = (i) => { $$('button', box).forEach((b, n) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; }); pics.forEach((m, n) => { m.classList.toggle('on', i === n); i === n ? m.removeAttribute('aria-hidden') : m.setAttribute('aria-hidden', 'true'); }); const s = document.createElement('span'); s.textContent = pics[i].dataset.cap; cap.replaceChildren(s); };
    box.innerHTML = pics.map((m) => `<button type="button" role="tab">${m.dataset.name}</button>`).join(''); tabs(box, show); show(0);
  });

  /* The screen stays and the words move past it: the step nearest the middle of the window decides what the screen shows */
  const looks = [];
  function follow(root, on) { looks.push({ root, on, li: $$('.look-t li', root), k: -1 }); }
  function look() {
    for (const L of looks) {
      if (L.root.closest('.page').hidden) continue;
      const mid = innerWidth > 860 ? innerHeight * .5 : innerHeight * .68; let k = 0, best = 1e9;
      L.li.forEach((li, i) => { const b = li.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < best) { best = d; k = i; } });
      const r = L.root.getBoundingClientRect(), near = r.top < innerHeight * .75 && r.bottom > 0;
      if (k === L.k && near === L.near) continue; const same = k === L.k; L.k = k; L.near = near;
      L.li.forEach((l, i) => l.classList.toggle('on', i === k)); L.on(k, L.li[k], near, same);
    }
  }

  /* Clarity: come closer to the part the words are about, but never past the edge of the screen */
  const stage = $('.look-s'), spotE = $('.spot'), lookI = $$('.look-s img');
  follow($('#look'), (k, li, near, same) => {
    if (same) return;
    const [x, y, w, h] = li.dataset.box.split(' ').map(Number), s = Math.min(1.75, 92 / w, 80 / h), at = (p, d) => Math.min(0, Math.max(100 - 100 * s, 50 - (p + d / 2) * s));
    lookI.forEach((m, i) => m.classList.toggle('on', i === +li.dataset.img));
    Object.assign(spotE.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
    stage.style.transform = `translate(${at(x, w).toFixed(2)}%,${at(y, h).toFixed(2)}%) scale(${s.toFixed(3)})`;
  });

  /* Nurses' Station: each decision plays its own moment on the wall screen, then rests on the result */
  let wall2 = null, stopAt = 0;
  const CLIP = [[2, -1.2, 3, 1.6], [8, -1.5, 8, 2.4], [3, -.5, 3, 3], [9, -1.6, 9, 1.7], [12, -1.4, 13, 1.6]];   // from a step (plus seconds) to a step (plus seconds)
  follow($('#wlook'), (k, li, near) => {
    if (!wall2) wall2 = window.makeWall($('#wall2'), { step() {}, state() {}, time(f) { if (wall2 && wall2.playing && f * wall2.total >= stopAt) wall2.pause(); } });
    if (!near) return wall2.pause();
    const [a, da, b, db] = CLIP[k], st = wall2.steps; wall2.pause(); stopAt = st[b].at + db;
    if (calm) return wall2.seekTo(stopAt / wall2.total);
    wall2.seekTo((st[a].at + da) / wall2.total); wall2.play();
  });
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', look);

  /* Nurses' Station: the wall screen and its player */
  function makeWallOnce() {
    if (wall) return;
    const tr = $('#track'); let segs = [];
    wall = window.makeWall($('#wall'), {
      step(i, s) { if (!wall) return; $('#wname').textContent = s.n; segs.forEach((b, j) => { b.style.setProperty('--p', j < i ? 1 : 0); b.setAttribute('aria-current', j === i); }); },
      time(f) { if (!wall) return; const t = f * wall.total, st = wall.steps; for (let i = 0; i < st.length; i++) { const a = st[i].at, z = st[i + 1] ? st[i + 1].at : wall.total; if (t >= a && t < z && segs[i]) segs[i].style.setProperty('--p', (t - a) / (z - a)); } },
      state(on) { const b = $('#wplay'); b.textContent = on ? 'Pause' : 'Play'; b.setAttribute('aria-label', on ? 'Pause the sequence' : 'Play the sequence'); }
    });
    tr.innerHTML = wall.steps.map((s, i) => { const z = wall.steps[i + 1] ? wall.steps[i + 1].at : wall.total; return `<button type="button" title="${s.n}" aria-label="Go to: ${s.n}" class="${s.a || s.b ? 'red' : ''}" style="--w:${(z - s.at).toFixed(2)}"></button>`; }).join('');
    segs = [...tr.children]; segs.forEach((b, i) => b.onclick = () => { segs.forEach((x, j) => x.style.setProperty('--p', j < i ? 1 : 0)); wall.seek(i); });
    $('#wplay').onclick = () => wall.playing ? wall.pause() : wall.play();
    wall.pause(); $('#wname').textContent = wall.steps[0].n;
  }

  /* Virtual Office: the real office, loaded only when someone walks in */
  const office = window.__work = { current: () => null, covered: () => false, open: (k) => { out(); go('#' + (k || 'office'), true, false); }, repaint() {}, ready() {} };
  function walk(then) {
    const inside = () => { html.classList.add('walk'); FIELD.pause('walk', true); if (gal) gal.stop(), gal = null; if (then) setTimeout(() => then(office.ctx), 250); };
    if (office.ctx) return inside();
    const b = $('#walk'); b.disabled = true; b.textContent = 'Opening the office…';
    load('office.js', () => window.__officeLoaded).then(() => { window.__officeLoaded = true; const w = setInterval(() => { if (office.ctx) { clearInterval(w); b.disabled = false; b.textContent = 'Walk into the office'; setTimeout(inside, 300); } }, 60); })
      .catch(() => { b.disabled = false; b.textContent = 'The office did not load. Try again'; });
  }
  function out() { html.classList.remove('walk'); FIELD.pause('walk', false); }
  $('#leave').onclick = out;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('walk')) out(); });
  const tiles = (id, list, f) => { $(id).innerHTML = list.map(([k, n]) => `<button type="button" data-k="${k}"><img loading="lazy" src="${img(`img/h-${k}.webp`)}" width="960" height="600" alt="">${n}</button>`).join(''); $$('button', $(id)).forEach((b) => b.onclick = () => walk((c) => f(c, b.dataset.k))); };
  tiles('#hours', [['dawn', 'Sunrise'], ['noon', 'Noon'], ['dusk', 'Sunset'], ['night', 'Night']], (c, k) => c.setHour(k));
  $('#walk').onclick = () => walk();
  $('#toplanet').onclick = () => walk(() => { const s = $('.vo-root'); if (s && s.dataset.scene !== 'planet') { const b = $('#brandBtn'); b && b.click(); } });

  go(location.hash, false, false); FIELD.start();
})();
