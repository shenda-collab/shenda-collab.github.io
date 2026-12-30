/* Nurses' Station wall screen, rebuilt from the Figma prototype: same 1920 x 1080 geometry, same holds, durations and curves. */
(function () {
  const OUT = 'cubic-bezier(.16,1,.3,1)', IO = 'cubic-bezier(.65,0,.35,1)', F = .3675, S = .875;
  const STEPS = [
    { n: 'Two requests waiting', c: ['302', '304'], hold: 2.75 },
    { n: 'A third request arrives', c: ['302', '304', '309'], hold: 3.3125, d: S },
    { n: 'The bed map makes room', c: ['302', '304', '309'], narrow: 1, hold: .5, d: F },
    { n: 'A patient sits at the edge of the bed', c: ['307', '302', '304', '309'], narrow: 1, hold: 4.625, d: S },
    { n: 'Nurse Hale answers', c: ['307', '302', '304', '309'], narrow: 1, hale: 1, hold: 3.7575, d: F },
    { n: 'Back in bed', c: ['307', '302', '304', '309'], narrow: 1, hale: 1, back: 1, hold: 1.1, d: S, e: IO },
    { n: 'The request leaves, the map spreads out', c: ['302', '304', '309'], hold: 5.82, d: F },
    { n: 'The pain request is done', c: ['302', '309'], hold: 4.6325, d: F },
    { n: 'SOS in 305-A', c: ['302', '309'], a: 1, hold: 4.025, d: .35 },
    { n: 'A second SOS takes exactly half', c: ['302', '309'], a: 1, b: 1, hold: 1.9375, d: F },
    { n: 'Nurse Ito is on the way', c: ['302', '309'], a: 2, b: 1, hold: 2.7575, d: F },
    { n: 'Both nurses are on the way', c: ['302', '309'], a: 2, b: 2, hold: 7.1325, d: F },
    { n: '305-A clears and holds for half a second', c: ['302', '309'], a: 3, b: 2, hold: .625, d: .525, e: IO },
    { n: 'The remaining SOS expands', c: ['302', '309'], b: 2, hold: 2.8575, d: F },
    { n: '311-B clears', c: ['302', '309'], b: 3, hold: .625, d: .525, e: IO },
    { n: 'No SOS', c: ['302', '309'], hold: 1.6075, d: F },
    { n: 'Nurse Ito answers the water request', c: ['302', '309'], ito: 1, hold: 4.6325, d: F },
    { n: 'One request left', c: ['309'], hold: 7.7575, d: F },
    { n: 'At 9 PM the screen turns dark', c: ['309'], night: 1, hold: 1, d: 3, e: IO },
    { n: 'Nothing waiting', c: [], night: 1, hold: 5, d: F }
  ];
  let t = 0;
  for (const s of STEPS) { s.at = t; t += (s.d || F) + s.hold; }
  const TOTAL = t, NINE = STEPS[18].at, RATE = 14 * 60 / NINE; // ward seconds per real second, so the clock reaches 9:00 at the night step
  const REQ = { 302: ['302-B', 'Water', 26, 'Nurse Ito'], 304: ['304-A', 'Pain', 8, 'Nurse Ito'], 309: ['309-B', 'Water', 0, 'Nurse Hale'], 307: ['307-B', 'Edge of bed', 0, 'Nurse Hale'] };
  const BORN = { 309: STEPS[1].at, 307: STEPS[3].at }, SOS = { a: STEPS[8].at, b: STEPS[9].at }, ANS = { a: STEPS[10].at, b: STEPS[11].at };
  const OPEN = new Set(['301-B', '308-B', '309-A', '310-B']), BEDS = [];
  for (let r = 301; r <= 312; r++) BEDS.push(r + '-A', r + '-B');
  const el = (c, h) => { const e = document.createElement('div'); e.className = c; if (h != null) e.innerHTML = h; return e; };
  const ms = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  window.makeWall = function (host, ui) {
    const st = el('wall'); host.appendChild(st);
    const head = el('w-head', '<b>3 West</b><span>20 patients</span><b class="w-clock">8:46 PM</b>');
    const calm = el('w-card w-calm', '<b>No SOS</b><span>Last SOS <i class="w-last">42</i> min ago</span>');
    const sos = (bed, who) => el('w-card w-sos', `<em class="w-ring"></em><b>${bed}</b><strong>SOS · <i class="w-t">0:00</i></strong><p><u>Not answered yet</u><span><i>${who}</i> · <i class="w-sub">answer on your phone</i></span></p>`);
    const A = sos('305-A', 'E.B.'), B = sos('311-B', 'R.M.');
    const lab = el('w-lab', 'Needs attention'), none = el('w-none', 'Nothing waiting'), cl = el('w-lab', 'Calm'), op = el('w-lab w-open', '— open bed');
    st.append(head, calm, A, B, lab, none, cl, op);
    const req = {}, bed = {};
    for (const k in REQ) {
      const [b, why, , who] = REQ[k];
      const e = el('w-card w-req', `<b>${b}</b><div><strong><span class="w-why">${why}</span>${k === '307' ? '<svg viewBox="0 0 62 48" aria-hidden="true"><rect x="3" y="5" width="50" height="40" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M3 15h50" stroke="currentColor" stroke-width="3" opacity=".5"/><circle class="w-dot" cx="53" cy="26" r="8" fill="currentColor"/></svg>' : ''}</strong><p><b class="w-wait"></b><span class="w-who"> · ${who}</span></p></div>`);
      req[k] = e; st.append(e);
    }
    for (const b of BEDS) { const e = el('w-bed', OPEN.has(b) ? '—' : b); bed[b] = e; st.append(e); }
    const q = (e, s) => e.querySelector(s), set = (n, v) => { if (n.textContent !== v) n.textContent = v; };
    const box = (e, x, y, w, h) => { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w) e.style.width = w + 'px'; if (h) e.style.height = h + 'px'; };
    let now = 0, step = -1, play = false, last = 0, raf = 0;

    function show(i, jump) {
      if (i === step) return; step = i;
      const s = STEPS[i];
      st.style.setProperty('--d', (jump ? .35 : s.d || F) + 's'); st.style.setProperty('--e', s.e || OUT);
      st.classList.toggle('night', !!s.night);
      const lh = s.narrow ? 560 : 664;
      box(calm, 48, 148, 860, lh); calm.classList.toggle('off', !!(s.a || s.b));
      const two = s.a && s.b;
      for (const [e, v, right] of [[A, s.a, 0], [B, s.b, 1]]) {
        e.classList.toggle('off', !v); e.classList.toggle('half', !!two); e.classList.toggle('clear', v === 3); e.classList.toggle('ans', v >= 2);
        box(e, two && right ? 492 : 48, 148, two ? 416 : 860, 664);
        if (!v) box(e, right ? 492 : 48, 148, 416, 664);
      }
      const inReq = new Set();
      for (const k in REQ) {
        const p = s.c.indexOf(k), e = req[k], on = p >= 0;
        if (on) inReq.add(REQ[k][0]);
        if (on || e.dataset.p == null) box(e, 948, 228 + Math.max(0, p) * 200 + (on ? 0 : 18));
        else e.style.top = parseFloat(e.style.top) + (e.classList.contains('off') ? 0 : 18) + 'px';
        e.dataset.p = p; e.classList.toggle('off', !on);
      }
      req[302].classList.add('hot'); req[307].classList.add('hot');
      set(q(req[307], '.w-why'), s.back ? 'Back in bed' : 'Edge of bed');
      q(req[307], '.w-dot').style.transform = s.back ? 'translateX(-25px)' : '';
      none.classList.toggle('off', s.c.length > 0);
      if (s.a) inReq.add('305-A'); if (s.b) inReq.add('311-B');
      const y0 = s.narrow ? 744 : 852;
      box(cl, 48, y0); box(op, s.narrow ? 608 : 1572, y0, 300);
      BEDS.forEach((b, n) => {
        const e = bed[b], r = n >> 1, side = n & 1;
        if (s.narrow) box(e, 48 + (n % 6) * 143.5, y0 + 60 + Math.floor(n / 6) * 56); else box(e, 48 + r * 152, y0 + 60 + side * 56);
        e.classList.toggle('off', inReq.has(b));
      });
      ui && ui.step && ui.step(i, s);
    }
    function tick() {
      let i = STEPS.length - 1; while (i && STEPS[i].at > now) i--;
      const w = now * RATE, min = 46 + Math.floor(w / 60), h = 8 + Math.floor(min / 60);
      set(q(head, '.w-clock'), `${h}:${String(min % 60).padStart(2, '0')} PM`);
      for (const k in REQ) {
        const m = Math.floor(REQ[k][2] + Math.max(0, now - (BORN[k] || 0)) * RATE / 60), s = STEPS[i], way = (k === '307' && s.hale) || (k === '302' && s.ito);
        set(q(req[k], '.w-wait'), way ? `${REQ[k][3]} on the way` : m < 1 ? 'Just now' : m + ' min');
        q(req[k], '.w-who').style.display = way ? 'none' : '';
      }
      for (const [e, k, who] of [[A, 'a', 'Nurse Ito'], [B, 'b', 'Nurse Hale']]) {
        const on = now - SOS[k], a = (ANS[k] - SOS[k]) * RATE, answered = now >= ANS[k];
        set(q(e, '.w-t'), ms(on * RATE)); set(q(e, 'u'), answered ? `${who} is on the way` : 'Not answered yet'); set(q(e, '.w-sub'), answered ? `answered in ${ms(a)}` : 'answer on your phone');
        e.classList.toggle('blink', !answered && Math.floor(now * 4) % 2 === 1);
      }
      const since = now > STEPS[15].at ? Math.floor((now - STEPS[14].at) * RATE / 60) : 42 + Math.floor(w / 60);
      set(q(calm, '.w-last'), String(since));
      show(i, tick.jump); tick.jump = false;
      ui && ui.time && ui.time(now / TOTAL);
    }
    function loop(ts) {
      if (!play) return;
      now += Math.min(.1, (ts - last) / 1000); last = ts;
      if (now >= TOTAL) { now = 0; tick.jump = true; }
      tick(); raf = requestAnimationFrame(loop);
    }
    const api = {
      steps: STEPS, total: TOTAL,
      play() { if (play) return; play = true; last = performance.now(); raf = requestAnimationFrame(loop); ui && ui.state && ui.state(true); },
      pause() { play = false; cancelAnimationFrame(raf); ui && ui.state && ui.state(false); },
      get playing() { return play; },
      seek(i) { now = STEPS[i].at + .001; tick.jump = true; tick(); },
      seekTo(f) { now = f * TOTAL; tick.jump = true; tick(); }
    };
    const fit = () => { st.style.transform = `scale(${host.clientWidth / 1920})`; };
    new ResizeObserver(fit).observe(host); fit(); tick();
    return api;
  };
})();

/* The bedside screen: the other end of the requests on the wall. Rebuilt in code from the Figma prototype,
   on a 1920 x 1080 stage scaled to fit, the same way as the wall. */
(() => {
  const host = document.getElementById('bedtv'); if (!host) return;
  const hint = 'Say “Help” anytime. If you can’t answer, I’ll call your nurse anyway.';
  const DAY = ['Nurse Patel', 'Dr. Chen'], EVE = ['Nurse Hale', 'Dr. Chen'];
  // look: day, eve or night. card: label, quote, big, sub. voice: [who, words]. help: the red card
  const S = [
    { n: 'Morning: a question answered', t: '7:55', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'Dr. Chen answered', quote: '“Can I walk to the hallway today?”', big: 'Yes, with your walker and a nurse beside you.' }, ms: 4600 },
    { n: 'What comes next', t: '7:57', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'Next', big: 'Dr. Chen visits around 8:07\u00a0AM', sub: 'Morning rounds.' }, ms: 3800 },
    { n: 'The day ahead', t: '8:12', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'Today', big: 'Physical therapy at 2:00\u00a0PM', sub: 'Lucia will walk with you.' }, ms: 3400 },
    { n: 'The patient asks', t: '8:13', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'Today', big: 'Physical therapy at 2:00\u00a0PM', sub: 'Lucia will walk with you.' }, voice: ['You', 'I need some water, please.'], ms: 2800 },
    { n: 'Panel checks first', t: '8:13', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'Today', big: 'Physical therapy at 2:00\u00a0PM', sub: 'Lucia will walk with you.' }, voice: ['Panel', 'Should I ask your nurse for water? Say yes.'], ms: 3200 },
    { n: 'Confirmed', t: '8:14', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'Today', big: 'Physical therapy at 2:00\u00a0PM', sub: 'Lucia will walk with you.' }, voice: ['You', 'Yes.'], ms: 2400 },
    { n: 'Seen on the wall', t: '8:16', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'You asked for water', big: 'Seen', sub: 'Nurse Patel saw it.' }, ms: 3400 },
    { n: 'Done', t: '8:17', ap: 'AM', look: 'day', g: 'Good morning, James', team: DAY, c: { label: 'You asked for water', big: 'Done', sub: 'Brought at 8:17 AM.' }, ms: 3400 },
    { n: 'Afternoon', t: '2:40', ap: 'PM', look: 'day', g: 'Good afternoon, James', team: DAY, c: { label: 'Next', big: 'Dr. Chen visits around 3:00\u00a0PM', sub: 'Dr. Chen will check your knee.' }, ms: 3800 },
    { n: 'A new nurse for the night', t: '7:25', ap: 'PM', look: 'eve', g: 'Good evening, James', team: EVE, c: { label: 'Tonight', big: 'Hale is your nurse', sub: 'Hale will check on you at 9:00 PM.' }, ms: 3800 },
    { n: 'Panel checks first', t: '7:26', ap: 'PM', look: 'eve', g: 'Good evening, James', team: EVE, c: { label: 'Tonight', big: 'Hale is your nurse', sub: 'Hale will check on you at 9:00 PM.' }, voice: ['Panel', 'Do you need help right now? Say yes.'], ms: 3000 },
    { n: 'Confirmed', t: '7:27', ap: 'PM', look: 'eve', g: 'Good evening, James', team: EVE, c: { label: 'Tonight', big: 'Hale is your nurse', sub: 'Hale will check on you at 9:00 PM.' }, voice: ['You', 'Yes!'], ms: 2200 },
    { n: 'Help is coming', t: '7:28', ap: 'PM', look: 'eve', g: 'Good evening, James', team: EVE, help: 1, c: { label: 'You asked for help', big: 'Help is coming.', sub: 'Nurse Hale is on the way.<br>Please stay where you are.' }, voice: ['Panel', 'Help is coming. Please stay where you are.'], ms: 4200 },
    { n: 'The nurse is there', t: '7:30', ap: 'PM', look: 'eve', g: 'Good evening, James', team: EVE, c: { label: 'You asked for help', big: 'Nurse Hale is with you.' }, ms: 3600 },
    { n: 'Night', t: '10:30', ap: 'PM', look: 'night', g: 'Good night, James', team: EVE, ms: 4600 },
  ];
  host.innerHTML = '<div class="bt-bs"><i class="bt-bg bt-day"></i><i class="bt-bg bt-eve"></i><i class="bt-bg bt-night"></i>'
    + '<div class="bt-top"><div><p class="bt-g"></p><p class="bt-who">Room 309-B · Knee replacement · Day 4</p></div><div class="bt-clk"><p><b></b><small></small></p><p class="bt-date">Friday, October 9</p></div></div>'
    + '<div class="bt-card"><div class="bt-ci"></div></div><div class="bt-side"><p class="bt-k">Your care team</p><p class="bt-v bt-t1"></p><p class="bt-v bt-t2"></p><p class="bt-k">Going home</p><p class="bt-v">Around Sunday</p></div>'
    + '<div class="bt-nite"><p class="bt-nt"><b></b><small></small></p><p class="bt-ng"></p><p class="bt-who">Room 309-B · Knee replacement · Day 4</p></div>'
    + '<div class="bt-line"><span class="bt-mark"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="bt-say"><em></em><span></span></span></div></div>';
  const st = host.firstChild, $ = (s) => st.querySelector(s), card = $('.bt-card'), ci = $('.bt-ci'), play = document.getElementById('bplay'), name = document.getElementById('bname');
  let i = -1, timer = 0, on = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false;
  const html = (c) => (c.label ? `<p class="bt-l">${c.label}</p>` : '') + (c.quote ? `<p class="bt-q">${c.quote}</p>` : '') + `<p class="bt-b">${c.big}</p>` + (c.sub ? `<p class="bt-s">${c.sub}</p>` : '');
  function show(k) {
    const prev = S[i], s = S[k]; i = k;
    st.dataset.look = s.look; st.classList.toggle('bt-night', s.look === 'night'); card.classList.toggle('bt-help', !!s.help);
    $('.bt-g').textContent = s.g; $('.bt-clk b').textContent = s.t; $('.bt-clk small').textContent = s.ap; $('.bt-nt b').textContent = s.t; $('.bt-nt small').textContent = s.ap; $('.bt-ng').textContent = s.g;
    $('.bt-t1').textContent = s.team[0]; $('.bt-t2').textContent = s.team[1];
    if (s.c && (!prev || !prev.c || html(prev.c) !== html(s.c))) { ci.classList.add('bt-out'); setTimeout(() => { ci.innerHTML = html(s.c); ci.classList.remove('bt-out'); }, prev ? 260 : 0); }
    const v = s.voice; st.classList.toggle('bt-talk', !!v); $('.bt-say em').textContent = v ? v[0] : ''; $('.bt-say span').textContent = v ? v[1] : hint;
    if (name) name.textContent = (k + 1) + ' of ' + S.length + ': ' + s.n;
  }
  const next = () => { clearTimeout(timer); show((i + 1) % S.length); if (on && seen) timer = setTimeout(next, S[i].ms); };
  if (play) { play.textContent = on ? 'Pause' : 'Play'; play.onclick = () => { on = !on; play.textContent = on ? 'Pause' : 'Play'; play.setAttribute('aria-label', play.textContent); clearTimeout(timer); if (on) timer = setTimeout(next, 900); }; }
  new IntersectionObserver(([q]) => { seen = q.isIntersecting; clearTimeout(timer); if (seen && on) timer = setTimeout(next, S[i].ms); }).observe(host);
  const fit = () => { st.style.transform = `scale(${host.clientWidth / 1920})`; };
  new ResizeObserver(fit).observe(host); fit(); show(0); host.show = show;
})();
