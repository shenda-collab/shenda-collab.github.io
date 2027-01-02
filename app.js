/* The pages, the row of projects, the scrolling, and the small demos inside the projects. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAGES = ['nurses', 'clarity', 'app', 'office', 'bed', 'galaxy'], NAMES = { clarity: 'Clarity', app: 'WanCare', nurses: 'Nurses’ Station', office: 'Virtual Office', galaxy: 'Galaxy', bed: 'Bed Watch' };
  const SPOTS = { top: 0, home: 0, about: 'about', work: 'work', contact: 'contact' };
  METAL.measure();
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
      if (target === 'home') { layout(true); if (PAGES.includes(from)) choose(PAGES.indexOf(from), true); }                       // back from a project: its card is in the middle
      if (target === 'home' && from && !push && homeY != null) { scrollTo(0, homeY); }                 // the browser's back button
      else if (spot) $('#' + spot).scrollIntoView(); else scrollTo(0, 0);
      TRAIL.fresh(); METAL.page(); pass(); veil(); enter(target); PAGE.fresh();
      if (target !== 'home') setTimeout(() => { const h = $(`.page[data-page=${target}] h1`); h && h.focus({ preventScroll: true }); }, 60);
    } else { const m = $('.page.on'), y = spot ? $('#' + spot).getBoundingClientRect().top - m.getBoundingClientRect().top + m.offsetTop : 0; if (smooth) PAGE.travel(y); else { PAGE.stop(); scrollTo(0, y); } }
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); go(a.getAttribute('href'), true, true);
  });
  addEventListener('popstate', () => go(location.hash, false, false));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- words come out of a blur, from the top down, as they scroll into view. Buttons and pictures do not move ---------- */
  const TEXT = '.who i, h2, .xl span, .card > button, .hi-b > p, .five .col > p, .kick, .big li, .lede, .brief > div, .idx li, .ask li, .eng-r > div, .tag, .cue, .stat, .two p, .rules p, .st-l p, .pair-t p, .close-t p, .look-t p, figcaption:not(.views *), .facts > div, .note, .next a > span';
  const reveal = (margin) => new IntersectionObserver((list) => appear(list.filter((q) => q.isIntersecting).map((q) => q.target)), { rootMargin: margin, threshold: .01 });
  function appear(hits) {
    hits = hits.filter((e) => e.classList.contains('veil')).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    const top0 = hits.length ? hits[0].getBoundingClientRect().top : 0;
    hits.forEach((e) => { for (const o of [first, seen, late]) o.unobserve(e); e.classList.remove('veil'); if (calm || !e.animate) return; const y = e.getBoundingClientRect().top - top0;
      e.animate([{ opacity: 0, filter: 'blur(16px)', transform: 'translateY(-18px)' }, { opacity: .75, filter: 'blur(5px)', transform: 'translateY(-4px)', offset: .5 }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 950, delay: 80 + Math.min(y, 600) * 1.6, fill: 'backwards', easing: 'cubic-bezier(.22,.8,.3,1)' }); });
  }
  const seen = reveal('0px 0px -8% 0px'), first = reveal('0px'), late = reveal('0px 0px -21% 0px');   // the front page stops at each screen, so its words show as soon as they are in view, down to the bottom edge
  /* a phone does not stop at a screen. There the words wait until they are as far up as they are on a large screen when it stops, or else they would be over at the bottom edge, before anyone looks.
     When the page comes to rest, all that is in view follows, from the top down */
  let quiet = 0;
  const atRest = () => { if (!calm && hand()) appear($$('.page.on .veil').filter((e) => { const b = e.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight * (scrollY + innerHeight > html.scrollHeight - 6 ? 1 : .955); })); };   // a line that only just shows at the edge waits, except at the end of the page
  const settled = () => { clearTimeout(quiet); quiet = setTimeout(atRest, 240); };
  addEventListener('scroll', settled, { passive: true });
  function veil() { if (calm) return; for (const e of $$(`.page.on :is(${TEXT})`)) { e.classList.add('veil'); (e.closest('.hero,.lead') ? first : hand() ? late : page === 'home' || e.closest('.next') ? first : seen).observe(e); } settled(); }

  /* ---------- Selected work: six plain cards. A click on one makes it grow into its own preview, which starts from the beginning; the open screen leads to the project.
     What a project is stands in a small note beside the pointer; where there is no pointer, under the screen ---------- */
  const work = $('#work'), deck = $('.deck'), plates = $$('.card', deck), cards = $$('.pv', deck), says = $$('.say', deck), N = cards.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), touchy = matchMedia('(hover:none)');
  let sel = 0, open = false, shown = false, live = -1, ward = null, wardAt = 0, first0 = 0, sweep = 0, ticker = 0, asked = false, grip = null, sideAt = -1e9, downAt = -1e9;   // sel: the card that is chosen; open: whether it has grown already
  const ring = (n, m) => ((n % m) + m) % m, pinned = () => page === 'home' && Math.abs(work.getBoundingClientRect().top) < innerHeight * .35;
  function layout(now) {   // three by two, or two by three in a window taller than wide. The column and the row of the open card take the room it needs, the others share the rest
    const w = html.clientWidth, h = work.clientHeight || innerHeight, pad = METAL.line(0), W = w - pad * 2, G = 3, set = (k, v) => work.style.setProperty(k, v.toFixed(1) + 'px'), px = (v) => v.toFixed(1) + 'px';
    if (now === true) { deck.classList.add('still'); requestAnimationFrame(() => requestAnimationFrame(() => deck.classList.remove('still'))); }
    if (METAL.phone()) { const ch = W * 9 / 16; set('--cw', W); set('--ch', ch); plates.forEach((c, i) => { c.style.cssText = `height:${px(open && i === sel ? ch + 48 + says[i].offsetHeight : Math.max(46, Math.min(58, innerHeight * .066)))}`; }); deck.style.height = ''; return; }
    const top = Math.max(112, Math.min(150, h * .138)), H = h - top - Math.max(84, Math.min(150, h * .122)), cols = w > h ? 3 : 2, rows = N / cols, cap = touchy.matches ? 112 : 48;
    const cw = Math.max(280, Math.min(W - (cols - 1) * (G + Math.max(150, W * .125)), (H - (rows - 1) * (G + Math.max(74, h * .104)) - cap) * 16 / 9)), ch = cw * 9 / 16, c0 = sel % cols, r0 = Math.floor(sel / cols);
    const wide = (n) => !open ? (W - G * (cols - 1)) / cols : n === c0 ? cw : (W - cw - G * (cols - 1)) / (cols - 1), high = (n) => !open ? (H - G * (rows - 1)) / rows : n === r0 ? ch + cap : (H - ch - cap - G * (rows - 1)) / (rows - 1);
    set('--py', top); set('--cw', cw); set('--ch', ch); deck.style.height = px(H);
    plates.forEach((c, i) => { let x = 0, y = 0; const m = i % cols, n = Math.floor(i / cols); for (let k = 0; k < m; k++) x += wide(k) + G; for (let k = 0; k < n; k++) y += high(k) + G; c.style.cssText = `left:${px(x)};top:${px(y)};width:${px(wide(m))};height:${px(high(n))}`; });
  }
  /* the previews. The ward is the real wall screen, from just before the first SOS until both are cleared; the others are films or pictures that move. Each one moves as soon as its card is chosen, and the line over the name shows how far it is */
  const START = (s) => s[8].at - .45, END = (s) => s[15].at + 1.9;
  const wardOf = () => ward || (ward = window.makeWall($('.n-w', deck), { step() {}, state() {}, time(f) { if (!ward) return; wardAt = f * ward.total; if (ward.playing && f * ward.total >= END(ward.steps)) ward.seekTo(START(ward.steps) / ward.total); } }));
  const film = cards.map((c) => $('video', c));
  function play(i, fresh) {
    const c = cards[i]; if (i === 0) { const w = wardOf(); if (fresh) w.seekTo(START(w.steps) / w.total); w.play(); return; }
    if (film[i]) { if (fresh) try { film[i].currentTime = 0; } catch (_) {} const p = film[i].play(); if (p) p.catch(() => {}); return; }
    if (fresh) { c.classList.remove('go'); void c.offsetWidth; } c.classList.add('go'); c.classList.remove('hold');
  }
  function halt(i) { if (i === 0) { if (ward) ward.pause(); } else if (film[i]) film[i].pause(); else cards[i].classList.add('hold'); }
  function enact(fresh) { const k = shown && open && (asked || !still.matches) && !document.hidden ? sel : -1; if (k === live && !fresh) return; if (live >= 0 && live !== k) halt(live); if (k >= 0) play(k, fresh); live = k; if (k >= 0 && !ticker) ticker = requestAnimationFrame(tickOn); }
  const lines = $$('.run', deck);
  function tickOn() {
    ticker = 0; if (live < 0) return; const v = film[live]; let f = 0;
    if (live === 0) { const s = ward.steps, a = START(s); f = (wardAt - a) / (END(s) - a); } else if (v) f = v.duration ? v.currentTime / v.duration : 0; else { const a = $('.a-s, .c-2', cards[live]).getAnimations()[0]; f = a ? a.effect.getComputedTiming().progress || 0 : 0; }
    lines[live].style.transform = `scaleX(${Math.min(1, Math.max(0, f)).toFixed(4)})`; ticker = requestAnimationFrame(tickOn);
  }
  document.addEventListener('visibilitychange', () => enact()); still.addEventListener('change', () => enact());
  const wipe = (c) => { if (still.matches) return; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); };
  deck.addEventListener('animationend', (e) => { if (e.animationName === 'rib') e.target.classList.remove('in'); });
  function drift(to) {   // the metal behind the cards moves on a little as well
    const from = drift.at || 0, t0 = performance.now(); cancelAnimationFrame(sweep); if (still.matches) { METAL.slide(drift.at = to); return; }
    const go = (now) => { const t = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - t, 3); METAL.slide(drift.at = from + (to - from) * e); if (t < 1) sweep = requestAnimationFrame(go); }; sweep = requestAnimationFrame(go);
  }
  const mark = () => plates.forEach((c, n) => { const on = open && n === sel; c.classList.toggle('open', on); $('button', c).setAttribute('aria-expanded', on); });
  const rested = () => { if (sel === 0) { const w = wardOf(), s = w.steps; w.seekTo((still.matches ? s[9].at + 1.5 : START(s)) / w.total); } };
  function choose(i, now) {
    i = ring(i, N); const same = open && i === sel; sel = i; open = true; clearTimeout(first0);
    if (!same) { mark(); layout(now === true || still.matches); rested(); if (!now) wipe(cards[i]); drift(i); } enact(!now);
  }
  const turn = (d) => choose(sel + d);
  plates.forEach((c, i) => $('button', c).addEventListener('click', (e) => { asked = true; choose(i); if (!e.detail) $('.cap a', c).focus({ preventScroll: true }); }));   // from the keyboard: on to the link of the card that has opened
  deck.addEventListener('click', (e) => { if (deck.dataset.moved) { e.preventDefault(); e.stopPropagation(); } }, true); deck.addEventListener('dragstart', (e) => e.preventDefault());
  /* a finger or the mouse drawn sideways over the open screen, two fingers on a trackpad, the arrow keys: the next card, or the one before */
  deck.addEventListener('pointerdown', (e) => { if (!e.button && e.isPrimary && e.target.closest('.pv')) grip = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
  addEventListener('pointermove', (e) => { if (!grip || e.pointerId !== grip.id || grip.on) return; const dx = e.clientX - grip.x, dy = e.clientY - grip.y; if (Math.abs(dx) < 34 || Math.abs(dx) < Math.abs(dy) * 1.3) return; grip.on = true; METAL.release(); deck.dataset.moved = '1'; turn(dx < 0 ? 1 : -1); });
  const drop = (e) => { if (!grip || e.pointerId !== grip.id) return; grip = null; setTimeout(() => { delete deck.dataset.moved; }, 60); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  let pull = 0, spent = false;
  work.addEventListener('wheel', (e) => {
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX; if (e.ctrlKey || !pinned() || Math.abs(dx) <= (e.shiftKey ? 0 : Math.abs(e.deltaY))) return;
    e.preventDefault(); if (e.timeStamp - downAt < 160) return; if (e.timeStamp - sideAt > 180) { pull = 0; spent = false; } sideAt = e.timeStamp;   // a swipe is either sideways or up and down, not both, and it moves on by one
    pull += dx * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerWidth : 1); if (!spent && Math.abs(pull) > 60) { spent = true; turn(Math.sign(pull)); }
  }, { passive: false });
  addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || !pinned() || e.target.closest('input,textarea,[role=tab]')) return; e.preventDefault(); turn(d); });
  /* the note beside the pointer */
  const tip = document.body.appendChild(document.createElement('div')); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); let told = -1;
  const hush = () => tip.classList.remove('on');
  function tell(i, x, y) {
    if (i !== told) { told = i; tip.innerHTML = says[i].innerHTML; } const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.transform = `translate3d(${Math.round(x + 22 + w > innerWidth - 12 ? x - w - 18 : x + 22)}px,${Math.round(y + 20 + h > innerHeight - 12 ? y - h - 16 : y + 20)}px,0)`; tip.classList.add('on');
  }
  deck.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || (grip && grip.on)) return hush(); const c = e.target.closest('.card'); c ? tell(plates.indexOf(c), e.clientX, e.clientY) : hush(); });
  deck.addEventListener('pointerleave', hush); addEventListener('scroll', hush, { passive: true });
  deck.addEventListener('focusin', (e) => { const c = e.target.closest('.card'); if (c && e.target.matches('button:focus-visible') && !METAL.phone()) { const b = c.getBoundingClientRect(); tell(plates.indexOf(c), b.left + 4, b.top + 46); } }); deck.addEventListener('focusout', hush);
  /* six plain cards arrive; a moment later the chosen one opens. The pictures are fetched and unpacked before that */
  new IntersectionObserver((q) => {
    const r = q[q.length - 1].intersectionRatio; shown = r >= .3;
    if (r >= .6 && !open) { clearTimeout(first0); first0 = setTimeout(() => { if (!open) choose(sel); }, still.matches ? 0 : 620); }
    else if (r === 0 && page === 'home' && !still.matches) { clearTimeout(first0); hush(); if (open) { if (live >= 0) halt(live); live = -1; open = false; mark(); layout(true); } }
    enact();
  }, { threshold: [0, .3, .6] }).observe(work);
  new IntersectionObserver((q, me) => { if (!q.some((z) => z.isIntersecting)) return; me.disconnect(); wardOf(); $$('img', deck).forEach((m) => { m.loading = 'eager'; m.decode && m.decode().catch(() => {}); }); if (!still.matches) film.forEach((v) => { if (v) v.preload = 'auto'; }); }, { rootMargin: '150% 0px' }).observe(work);
  for (const n of ['resize', 'load']) addEventListener(n, () => layout(true)); document.fonts.ready.then(() => layout(true));

  /* ---------- one way of scrolling for every page ----------
     All pages move with the same damping: the page follows the hand a little late and comes to a soft stop.
     The front page also has rests: each of its screens is one. Leaving a rest takes a little effort, the way to the next one is quick, and when the hand lets go in between, the page finishes the move by itself.
     A part that is taller than the window scrolls freely inside, and rests at its beginning and at its end. The project pages have no rests, so reading is never interrupted.
     A finger on a touch screen keeps the scrolling of the phone, and whoever asks for less motion keeps the browser's own */
  const hand = () => METAL.phone() || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600);   // a phone, held either way. There the page scrolls freely and never stops by itself
  const PAGE = (() => {
    const home = $('#home'), PULL = .7, TAU = 6.2832; let R = [], dirty = true, q = 0, g = 0, v = 0, w = 8, y = 0, raf = 0, last = 0, tw = null;
    const on = () => !still.matches && !html.classList.contains('walk') && !(window.visualViewport && visualViewport.scale > 1.01), rests = () => page === 'home' && on() && !hand(), end = () => html.scrollHeight - innerHeight;
    function scan() {   // find the rests. kind says how the page moves on from there: 'move' to the next screen, 'free' without any rest in between
      dirty = false; const vh = innerHeight, max = Math.round(end()), L = [], add = (at, e, n, kind) => L.push({ y: Math.min(max, Math.max(0, Math.round(at))), e, n, kind });
      if (page === 'home' && !hand()) for (const e of home.children) {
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

  /* ---------- on a phone the page trails the finger a little and catches up when it has let go. The phone does the scrolling itself; the page is only held back by up to LAG pixels ---------- */
  const TRAIL = (() => {
    const LAG = 72, SLOW = .14; let p = 0, off = 0, raf = 0, last = 0, el = null, pins = [];
    const set = (v) => { off = v; const t = `translate3d(0,${v.toFixed(2)}px,0)`; if (el) el.style.transform = t; for (const e of pins) e.style.transform = `translate3d(0,${(-v).toFixed(2)}px,0)`; };   // what is pinned to the window stays where it is
    const can = () => hand() && !still.matches && !html.classList.contains('walk') && !(window.visualViewport && visualViewport.scale > 1.01);
    function step(now) {
      raf = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now; if (!can()) return fresh();
      const y = Math.max(0, Math.min(scrollY, html.scrollHeight - innerHeight)); p += (y - p) * (1 - Math.exp(-dt / SLOW)); const d = y - p;
      if (Math.abs(d) < .15) { p = y; last = 0; set(0); pass(); atRest(); return; } set(LAG * Math.tanh(d / LAG)); pass(); raf = requestAnimationFrame(step);
    }
    function fresh() {   // another page, or another window: start from where it is
      cancelAnimationFrame(raf); raf = 0; last = 0; p = scrollY; if (el) el.style.transform = ''; for (const e of pins) e.style.transform = ''; off = 0; const ok = can(); el = ok ? $('.page.on') : null; pins = ok ? $$('.look-l', el) : []; if (ok) set(0);
    }
    addEventListener('scroll', () => { if (!raf && el) raf = requestAnimationFrame(step); }, { passive: true });
    addEventListener('resize', () => { if (!!el !== can()) fresh(); }, { passive: true });
    if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (!!el !== can()) fresh(); });
    return { fresh };
  })();

  /* ---------- a project: the metal stays in the window and changes there, so the words make room for it. Those of the first screen fade before they reach the bar,
     those at the end of the text fade while the next project takes shape. In between the bar has a backing, which reaches as far as the glass ---------- */
  const bar = $('.bar'); let ticking = false;
  function pass() {
    const m = page !== 'home' && $('.page.on');
    if (!m) { bar.classList.toggle('up', METAL.phone() && $$('#home > *').some((e) => { const b = e.getBoundingClientRect(), w = e.matches('.hero') ? $('.tag', e).getBoundingClientRect().bottom : b.bottom - 64; return w > 0 && b.top < 0 && $('h1, h2, .kick', e).getBoundingClientRect().top < 58; })); const q = $('.cue'); q.style.opacity = METAL.phone() && page === 'home' ? Math.max(0, 1 - scrollY / 60) : ''; return; }   // on a phone words pass under the bar
    const h = innerHeight, y = scrollY, n = $('.next', m).getBoundingClientRect().top / h, soft = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, set = (e, o) => { e.style.opacity = o > .995 ? '' : o.toFixed(3); };
    const lead = $('.lead', m), away = (e) => { const b = e.getBoundingClientRect(); return soft((b.top - 56) / Math.max(120, h * .16)); };   // gone when it comes under the bar
    if (y < lead.offsetHeight) { for (const e of [$('h1', lead), $('.lede', lead)]) set(e, y < 2 ? 1 : away(e)); set($('.stat', lead), soft(1 - y / h / .3)); }
    set($('.body', m), soft((n - .40) / .3)); bar.classList.toggle('up', y > lead.offsetHeight - h * .22 && n > .42);
  }
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; pass(); }); }, { passive: true });

  /* ---------- each project's own pieces start when it opens, and stop when it closes ---------- */
  let gal = null, wall = null, wallSeen = null, galSeen = null;
  const img = (p) => (window.__IMG && window.__IMG[p]) || p;                                   // the one-file preview carries its pictures inside
  const load = (src, has) => has() ? Promise.resolve() : window.__INLINE && window.__INLINE[src] ? (window.__INLINE[src](), Promise.resolve()) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  function enter(k) {
    if (k === 'galaxy') { load('galaxy.js', () => window.makeGalaxy).then(() => {
        if (page !== 'galaxy' || gal) return; const box = $('.page[data-page=galaxy] .live');
        if (html.classList.contains('flat')) { box.classList.add('pic'); box.setAttribute('aria-label', 'A still picture of the Galaxy loop'); box.innerHTML = '<p>Still picture. The live version needs WebGL 2.</p>'; return; }
        gal = window.makeGalaxy(box);
      });
      galSeen = new IntersectionObserver(([q]) => METAL.pause('galaxy', q.intersectionRatio > .6), { threshold: [0, .6, 1] }); galSeen.observe($('.page[data-page=galaxy] .live')); }   // while the galaxy fills the window, the metal rests
    if (k === 'clarity' || k === 'nurses') look();
    if (k === 'nurses') { makeWallOnce(); calm ? wall.seek(8) : wall.seek(0);
      wallSeen = new IntersectionObserver(([q]) => { if (!wall || calm) return; q.isIntersecting ? wall.play() : wall.pause(); }, { threshold: .25 }); wallSeen.observe($('.tv')); }
  }
  function leave(k) {
    if (k === 'galaxy') { if (gal) { gal.stop(); gal = null; } if (galSeen) galSeen.disconnect(); galSeen = null; METAL.pause('galaxy', false); }
    if (k === 'nurses') { if (wall2) wall2.pause(); if (wall) wall.pause(); if (wallSeen) wallSeen.disconnect(); wallSeen = null; }
  }


  /* App: membership states */
  const S = [['On the included plan', 'app-basic', 'Basic comes with the hospital stay. The card shows what is left and until when.'], ['Checkout did not start', 'app-checkout', 'The message sits between the current plan and the offer. Nothing on the plan has changed.'], ['Just joined', 'app-welcome', 'A short welcome, and the shared family hub appears straight away.'], ['Active', 'app-active', 'The welcome is gone. The renewal date stays in plain view.'], ['Cancelled, still running', 'app-cancel', 'Cancelling keeps the remaining time. The same button now offers to stay.'], ['Payment failed', 'app-pastdue', 'It says what happened and what comes next: the card will be tried again.']];
  const box = $('#states'), pick = (i) => { $$('button', box).forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; }); $('#stimg').src = img(`img/${S[i][1]}.webp`); $('#stimg').alt = 'Membership screen: ' + S[i][0]; $('#stcap').textContent = S[i][2]; show(i); }, show = (i) => requestAnimationFrame(() => { const b = box.children[i]; if (b && box.scrollWidth > box.clientWidth + 2) box.scrollTo({ left: b.offsetLeft - box.offsetLeft - 20, behavior: 'instant' }); });   // on a phone the states are a row to swipe: the chosen one is always in view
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
    const inside = () => { html.classList.add('walk'); TRAIL.fresh(); METAL.pause('walk', true); if (gal) gal.stop(), gal = null; if (then) setTimeout(() => then(office.ctx), 250); };
    if (office.ctx) return inside();
    const b = $('#walk'); b.disabled = true; b.textContent = 'Opening the office…';
    load('office.js', () => window.__officeLoaded).then(() => { window.__officeLoaded = true; const w = setInterval(() => { if (office.ctx) { clearInterval(w); b.disabled = false; b.textContent = 'Walk into the office'; setTimeout(inside, 300); } }, 60); })
      .catch(() => { b.disabled = false; b.textContent = 'The office did not load. Try again'; });
  }
  function out() { html.classList.remove('walk'); TRAIL.fresh(); METAL.pause('walk', false); }
  $('#leave').onclick = out;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('walk')) out(); });
  const tiles = (id, list, f) => { $(id).innerHTML = list.map(([k, n]) => `<button type="button" data-k="${k}"><img loading="lazy" src="${img(`img/h-${k}.webp`)}" width="960" height="600" alt="">${n}</button>`).join(''); $$('button', $(id)).forEach((b) => b.onclick = () => walk((c) => f(c, b.dataset.k))); };
  tiles('#hours', [['dawn', 'Sunrise'], ['noon', 'Noon'], ['dusk', 'Sunset'], ['night', 'Night']], (c, k) => c.setHour(k));
  $('#walk').onclick = () => walk();
  $('#toplanet').onclick = () => walk(() => { const s = $('.vo-root'); if (s && s.dataset.scene !== 'planet') { const b = $('#brandBtn'); b && b.click(); } });

  /* ---------- a browser without 3D shows a still picture of the metal instead: the one of the screen that is in view (see site.css) ---------- */
  function stills() {
    const names = [...new Set($$('[data-metal]').map((e) => e.dataset.metal))].filter((k) => k !== 'none'), box = document.createElement('div'), pic = {}; let now = null, wait = 0;
    box.className = 'still'; box.setAttribute('aria-hidden', 'true'); for (const k of names) { pic[k] = box.appendChild(document.createElement('i')); pic[k].dataset.metal = k; } document.body.prepend(box);
    const pick = () => {
      wait = 0; if (METAL.phone()) { now = null; return; }      // there site.css shows them, and fitted() sets them right
      const h = innerHeight, all = $$('.page.on [data-metal]'), at = (e) => e.getBoundingClientRect(); let i = 0;
      if (page === 'home') all.forEach((e, n) => { if (at(e).top < h * .5) i = n; }); else i = at(all[0]).bottom > h * .8 ? 0 : at(all[1]).top < h * .6 ? 1 : -1;   // beside the text of a project there is none
      const k = i < 0 ? '' : all[i].dataset.metal; if (k === now) return; now = k;
      for (const n of names) pic[n].classList.toggle('on', n === k);
      for (const e of [all[i], all[i + 1]]) if (e && pic[e.dataset.metal]) pic[e.dataset.metal].classList.add('got');   // this one and the one after it are fetched
    };
    // on a phone the metal ends where the words begin, however tall the phone: the picture is moved up under the edge of the window, or made a little larger
    const fitted = () => {
      if (!METAL.phone()) return; const W = html.clientWidth, H = innerHeight;
      for (const e of $$('.page.on [data-metal]')) {
        const r = parseFloat(getComputedStyle(e).getPropertyValue('--r')); if (!r) continue; const t = e.getBoundingClientRect().top, hero = e.matches('.hero');
        const room = hero ? $('.tag', e).getBoundingClientRect().bottom - t : Math.min(...$$('.stat, .next a > span, h1, h2, .kick', e).map((x) => x.getBoundingClientRect().top)) - t, s = Math.max(W / 390, hero ? (H - room) / (844 - r) : room / r);
        e.style.setProperty('--w', (390 * s).toFixed(1) + 'px auto'); e.style.setProperty('--y', (room - r * s).toFixed(1) + 'px');
      }
    };
    const soon = () => { if (!wait) wait = requestAnimationFrame(pick); }, anew = () => { soon(); fitted(); };
    addEventListener('scroll', soon, { passive: true }); for (const n of ['resize', 'load']) addEventListener(n, anew); document.fonts.ready.then(anew);
    new MutationObserver(anew).observe(html, { attributes: true, attributeFilter: ['data-page'] }); pick(); fitted();
  }

  go(location.hash, false, false); METAL.start(); if (html.classList.contains('flat')) stills();
})();
