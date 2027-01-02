/* Liquid metal behind a pane of ribbed glass. On the first screen it is a figure (body.js), after that one line of silver bent into another shape for every screen of the page, always seen from close by. The pane in front of it
   moves, bends the picture more or less, and gets finer or coarser ribs as the page scrolls. Drawn with WebGL 2, no library.
   A frame has three steps: the tube is drawn sharp into a picture, the picture is made smaller and smaller for the frosted parts, and the page is put together from both */
const METAL = (() => {
  const N = 512, M = 112, TAU = Math.PI * 2, html = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (t) => t * t * (3 - 2 * t);

  /* ---------- the shapes. Each is a line in space with a thickness, N points long; 1 is half the height of the window ---------- */
  const U = new Float32Array(N); { const c = 36; for (let i = 0; i < N; i++) { const e = Math.min(i, N - 1 - i); U[i] = e < c ? .06 * (1 - Math.cos(e / c * Math.PI / 2)) : .06 + (e - c) / ((N - 1) / 2 - c) * .44; if (i > (N - 1) / 2) U[i] = 1 - U[i]; } }   // closer together at both ends, so that the ends come out round
  const tip = (e, p) => Math.pow(Math.max(0, 1 - Math.pow(1 - clamp(e, 0, 1), p)), 1 / p);   // how an end closes: 2 is round, 5 a flat cut with a small edge
  function resample(P, closed, r, thick) {   // even steps along the line, cut ends if it is open
    const n = P.length, S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); const L = S[n - 1], out = new Float32Array(N * 4); let k = 0;
    for (let i = 0; i < N; i++) {
      const s = U[i] * L; while (k < n - 2 && S[k + 1] < s) k++; const f = (s - S[k]) / (S[k + 1] - S[k] || 1), u = U[i]; for (let c = 0; c < 3; c++) out[i * 4 + c] = mix(P[k][c], P[k + 1][c], f);
      let q = thick ? r * thick(u) : r; if (!closed) { const e = Math.min(s, L - s); if (e < q * .3) q *= tip(e / q / .3, 5); } out[i * 4 + 3] = q;
    }
    const R = new Float32Array(N), at = (i, c) => out[(closed ? (i + N - 1) % (N - 1) : clamp(i, 0, N - 1)) * 4 + c], w = 9;   // a tight bend cannot be thicker than its own radius, or the inside would turn over
    for (let i = 0; i < N; i++) { const a = [0, 1, 2].map((c) => at(i, c) - at(i - w, c)), b = [0, 1, 2].map((c) => at(i + w, c) - at(i, c)), la = Math.hypot(...a) || 1e-6, lb = Math.hypot(...b) || 1e-6, d = clamp((a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb, -1, 1); R[i] = Math.min(9, (la + lb) / 2 / Math.max(1e-3, Math.acos(d))) * .62; }
    const lim = new Float32Array(N); for (let i = 0; i < N; i++) { let m = 9; for (let k = -26; k <= 26; k++) m = Math.min(m, R[closed ? (i + k + N - 1) % (N - 1) : clamp(i + k, 0, N - 1)] + Math.abs(k) * .004); lim[i] = m; }
    for (let i = 0; i < N; i++) { let q = 0, n = 0; for (let k = -20; k <= 20; k++) { q += lim[closed ? (i + k + N - 1) % (N - 1) : clamp(i + k, 0, N - 1)]; n++; } q /= n; const v = out[i * 4 + 3], e = .03, m = Math.min(v, q); out[i * 4 + 3] = m - Math.log(Math.exp((m - v) / e) + Math.exp((m - q) / e)) * e; if (v < e) out[i * 4 + 3] = Math.min(v, out[i * 4 + 3] + (v - out[i * 4 + 3]) * (1 - v / e)); }
    return out;
  }
  const curve = (f, a, b, n = 900) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));
  const round = (pts, rad, closed) => {   // straight lines with round corners
    const P = [], n = pts.length, at = (i) => pts[(i + n) % n];
    for (let i = 0; i < n; i++) { const p = at(i); if (!closed && (i === 0 || i === n - 1)) { P.push(p); continue; } const a = at(i - 1), b = at(i + 1), d = (q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), da = d(a), db = d(b), R = Math.min(p[3] || rad, da / 2, db / 2);
      const A = p.slice(0, 3).map((v, c) => v + (a[c] - v) * R / da), B = p.slice(0, 3).map((v, c) => v + (b[c] - v) * R / db); for (let k = 0; k <= 24; k++) { const t = k / 24, w = .72; const x = (1 - t) * (1 - t), y = 2 * t * (1 - t) * w, z = t * t, s = x + y + z; P.push([0, 1, 2].map((c) => (A[c] * x + p[c] * y + B[c] * z) / s)); } }
    if (closed) P.push(P[0]); const Q = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 6; k++) Q.push([0, 1, 2].map((c) => mix(P[i][c], P[i + 1][c], k / 6))); Q.push(P[P.length - 1]);
    for (let g = 0; g < 16; g++) { const C = Q.map((q) => q.slice()); for (let i = 1; i < Q.length - 1; i++) for (let c = 0; c < 3; c++) Q[i][c] = (C[i - 1][c] + 2 * C[i][c] + C[i + 1][c]) / 4; } return Q;
  };
  const relax = (Q, times, closed) => {   // even steps, then every point moves toward the middle of its neighbors
    const n = 520, S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(...[0, 1, 2].map((c) => Q[i][c] - Q[i - 1][c]))); const P = []; let k = 0; for (let i = 0; i < n; i++) { const s = S[S.length - 1] * i / (n - 1); while (k < S.length - 2 && S[k + 1] < s) k++; const f = (s - S[k]) / (S[k + 1] - S[k] || 1); P.push([0, 1, 2].map((c) => mix(Q[k][c], Q[k + 1][c], f))); }
    for (let g = 0; g < times; g++) { const C = P.map((q) => q.slice()); for (let i = 1; i < n - 1; i++) for (let c = 0; c < 3; c++) P[i][c] = (C[i - 1][c] + 2 * C[i][c] + C[i + 1][c]) / 4; if (closed) for (let c = 0; c < 3; c++) P[0][c] = P[n - 1][c] = (C[n - 2][c] + 2 * C[0][c] + C[1][c]) / 4; } return P;
  };
  const SHAPE = {
    ring: () => resample(curve((t) => [.63 * Math.cos(t), .63 * Math.sin(t), .09 * Math.sin(2 * t + .6)], .8, .8 + TAU), true, .225),
    swirl: () => resample(curve((t) => [.78 * Math.sin(t), 1.5 * t / 2.5 * -1, .62 * Math.cos(t)], -2.5, 2.5), false, .2),   // most of one turn of a wide stair
    knot: () => resample(curve((t) => { const r = .58 + .17 * Math.cos(t); return [r * Math.cos(2 * t), r * Math.sin(2 * t), .2 * Math.sin(t)]; }, 0, TAU), true, .125),   // one line that goes round twice and meets itself
    loop: () => resample(curve((t) => [.80 * Math.cos(t), .60 * Math.sin(t), .16 * Math.cos(2 * t)], -.6, -.6 + TAU), true, .19),   // a wide saddle
    gone: () => { const o = SHAPE.loop(); for (let i = 0; i < N; i++) o[i * 4 + 3] = .0012; return o; },   // the loop, worn down to nothing
    nurses: () => resample(curve((t) => { const r = .60; return [r * Math.cos(t), t * .115 - .72, r * Math.sin(t)]; }, -.6, 4.1 * Math.PI, 1200), false, .175),   // a wide stair, two turns
    clarity: () => { const r = .5, P = []; for (let i = 0; i <= 300; i++) P.push([mix(1.7, 0, i / 300), r, 0]); for (let i = 1; i <= 400; i++) { const a = Math.PI * i / 400; P.push([-r * 1.1 * Math.sin(a), r * Math.cos(a), .10 * Math.sin(a)]); } for (let i = 1; i <= 300; i++) P.push([mix(0, 1.7, i / 300), -r, 0]); return resample(relax(P, 120), false, .19); },   // two lines side by side, joined by one bend
    app: () => { const n = 4.4, h = .175, P = curve((t) => { const k = smooth(clamp((t / TAU - (n - 1.5)) / 1.5, 0, 1)), r = .2 * (1 - k); return [r * Math.cos(t), 1 - t / TAU * h * (1 - .1 * k), r * Math.sin(t)]; }, 0, TAU * n, 900), e = P[P.length - 1][1]; for (let i = 1; i <= 300; i++) P.push([0, mix(e, -1.1, i / 300), 0]); for (let g = 0; g < 700; g++) for (let i = 640; i < P.length - 1; i++) for (let c = 0; c < 3; c++) P[i][c] += ((P[i - 1][c] + P[i + 1][c]) / 2 - P[i][c]) * .5 * clamp((i - 640) / 120, 0, 1); return resample(P, false, .078, (u) => mix(1, .55, smooth(clamp((u - .62) / .14, 0, 1))) * mix(1, .14, clamp((u - .76) / .24, 0, 1))); },   // an acupuncture needle: wound handle, straight point
    office: () => resample(relax(round([[.70, .66, 0], [-.70, .66, 0], [-.70, -.66, 0], [.70, -.66, 0]], .36, true), 40, true), true, .165),   // a frame: the walls of a room
    bed: () => resample(relax(round([[2.2, -.40, 0], [-.10, -.40, 0], [-1.9, 1.75, 0]], 1), 90), false, .2),   // a bed with its back raised
    galaxy: () => { const arm = (t) => { const a = Math.abs(t), r = .155 * a / (1 + .012 * a) * smooth(clamp(a / 1.6, 0, 1)); return [Math.sign(t) * r * Math.cos(a), Math.sign(t) * r * Math.sin(a), 0]; }; return resample(relax(curve(arm, -7.2, 7.2, 1600), 30), false, .11, (u) => (.40 + .64 * Math.exp(-Math.pow((u - .5) / .30, 2))) * mix(.25, 1, smooth(clamp(Math.min(u, 1 - u) / .14, 0, 1)))); }
  };
  /* what the figure melts into: a column of metal along its middle line, round at the top. Its points are spaced evenly from the feet to the crown */
  SHAPE.column = () => { const A = typeof BODY === 'object' ? BODY.axis : [0, 0], o = new Float32Array(N * 4), m = A.length / 2; for (let i = 0; i < N; i++) { const u = i / (N - 1), f = u * (m - 1), k = Math.min(m - 2, Math.floor(f)), y = -2.32 + 3.3 * u, e = Math.min(1, (.98 - y) / .30); o[i * 4] = mix(A[k * 2], A[k * 2 + 2], f - k); o[i * 4 + 1] = y; o[i * 4 + 2] = mix(A[k * 2 + 1], A[k * 2 + 3], f - k); o[i * 4 + 3] = mix(.34, .25, smooth(clamp((y + .5) / 1.2, 0, 1))) * Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))); } return o; };
  // the column curls up into the ring like a strip of metal: at every moment it is an even arc (w: 0 straight, 1 closed), so no part of it is ever bent sharply
  const ROLL = .58, COL = SHAPE.column(), CURL = new Float32Array(N * 4);
  function curl(w, even, shut) {
    const L = mix(3.3, TAU * .63, w), top = N - 1;
    for (let i = 0; i < N; i++) {
      const u = mix(i / top, U[i], even), f = u * top, k = Math.min(top - 1, Math.floor(f)), g = f - k, c = i * 4, at = (n) => mix(COL[k * 4 + n], COL[k * 4 + 4 + n], g), v = u - .5, q = TAU * w * v, r = w > .002 ? L / (TAU * w) : 0, h = Math.PI / 2 * w, X = r ? r * (Math.cos(q) - 1) : 0, Y = r ? r * Math.sin(q) : L * v, ch = Math.cos(h), sh = Math.sin(h);
      CURL[c] = at(0) * (1 - w) + X * ch + Y * sh; CURL[c + 1] = mix(-.67, -.63, w) + Y * ch - X * sh; CURL[c + 2] = mix(at(2), .09 * Math.sin(Math.PI + 2 * TAU * u + .6), w);   // it turns as it curls, so that the two ends meet above the window
      const y = -2.32 + 3.3 * u, R = mix(mix(.34, .25, smooth(clamp((y + .5) / 1.2, 0, 1))), .225, w), e = Math.min(u, 1 - u) * L / mix(.3, .08, w); CURL[c + 3] = R * mix(tip(e, mix(2, 5, w)), 1, shut);
    }
    return CURL;
  }
  /* a line of metal winds up into a shape that is closed: instead of the points, the direction and the length of every piece change, so the line bends evenly all the way and never folds over itself. The middle of the line becomes the foot of the shape */
  const coil = {}, WIND = new Float32Array(N * 4);
  function windUp(a, k, t) {
    let B = coil[k]; if (!B) {
      const s = made[k] || (made[k] = SHAPE[k]()), n = N - 1, r = new Float32Array(N * 4); let foot = 0; for (let i = 1; i < n; i++) if (s[i * 4 + 1] < s[foot * 4 + 1]) foot = i;
      for (let i = 0; i < N; i++) { const j = ((i - (n >> 1) + foot) % n + n) % n; for (let c = 0; c < 4; c++) r[i * 4 + c] = s[j * 4 + c]; }
      const g = new Float32Array(n), m = n >> 1; for (let i = 0; i < n; i++) g[i] = Math.atan2(r[i * 4 + 5] - r[i * 4 + 1], r[i * 4 + 4] - r[i * 4]); for (let i = m + 1; i < n; i++) g[i] -= TAU * Math.round((g[i] - g[i - 1]) / TAU); for (let i = m - 1; i >= 0; i--) g[i] -= TAU * Math.round((g[i] - g[i + 1]) / TAU); B = coil[k] = { r, g };
    }
    const { r, g } = B, o = WIND; let x = 0, y = 0, L = 0; const h = (N >> 1) * 4;
    for (let i = 0; i < N; i++) { const c = i * 4; o[c] = x; o[c + 1] = y; if (i === N - 1) break; const ax = a[c + 4] - a[c], ay = a[c + 5] - a[c + 1], q = mix(Math.atan2(ay, ax), g[i], t), l = mix(Math.hypot(ax, ay), Math.hypot(r[c + 4] - r[c], r[c + 5] - r[c + 1]), t); x += l * Math.cos(q); y += l * Math.sin(q); L += l; }
    const dx = mix(a[h], r[h], t) - o[h], dy = mix(a[h + 1], r[h + 1], t) - o[h + 1], ends = smooth(clamp(t / .12, 0, 1)) * (1 - smooth(clamp((t - .955) / .045, 0, 1)));
    for (let i = 0; i < N; i++) { const c = i * 4, e = Math.min(i, N - 1 - i) / (N - 1) * L, R = mix(a[c + 3], r[c + 3], t); o[c] += dx; o[c + 1] += dy; o[c + 2] = mix(a[c + 2], r[c + 2], t); o[c + 3] = R * mix(1, Math.max(.03, tip(e / .46, 2)), ends); }
    return o;
  }
  const made = {}, buf = {};
  function shape(k, phase) {   // the helix, the short spring of the phone and the wave keep moving, so they are made again for every frame
    if (k !== 'helix' && k !== 'spring' && k !== 'wave' && k !== 'stream') return made[k] || (made[k] = SHAPE[k]());
    const o = buf[k] || (buf[k] = new Float32Array(N * 4));
    for (let i = 0; i < N; i++) { const c = i * 4, u = i / (N - 1) * 2 - 1;
      if (k === 'helix') { const y = u * 2.1, a = y / .97 * TAU + phase; o[c] = .455 * Math.cos(a) + .03 * Math.sin(a * .5 + phase); o[c + 1] = y; o[c + 2] = .455 * Math.sin(a); o[c + 3] = .19 + .018 * Math.sin(y * 3.1 + phase * .7); }
      else if (k === 'spring') { const v = U[i] * 2 - 1, y = v * .92, a = y / .86 * TAU + phase, d = (1 - Math.abs(v)) * 6.4, r = .19; o[c] = .5 * Math.cos(a); o[c + 1] = y; o[c + 2] = .5 * Math.sin(a); o[c + 3] = d < r ? r * Math.sqrt(Math.max(0, 1 - (1 - d / r) * (1 - d / r))) : r; }
      else if (k === 'stream') { const y = u * 4.2, e = 2 / HS, w = phone ? 1 : 1.9; o[c] = (2.6 * Math.sin(y * 3.1 - phase) + 1.4 * Math.sin(y * 7.3 + phase * .6)) * w * e; o[c + 1] = y; o[c + 2] = 3 * Math.cos(y * 3.1 - phase) * e; o[c + 3] = (2.1 + 1.25 * Math.sin(y * 8.2 + phase * 1.7) + .55 * Math.sin(y * 19 + phase * 2.3)) * w * e; }   // its size is in pixels, for the margin it runs in
      else { const x = u * 3.4; o[c] = x; o[c + 1] = .17 * Math.sin(x * 1.9 + phase) + .06 * Math.sin(x * 3.3 - phase * .6); o[c + 2] = .3 * Math.cos(x * 1.9 + phase); o[c + 3] = .17 + .04 * Math.sin(x * 2.3 + phase * 1.4); } } return o;
  }

  /* ---------- shaders ---------- */
  const LIQ = `uniform float T,AMP,EDGE,FINE;
  // the surface of the liquid. xyz is the slope, w the height. Slow swells, a finer set on top of them, and long folds with a fine ridge where the metal looks pulled tight. FINE: how narrow that ridge is, the smaller the crisper
  void wave(inout vec4 s,vec3 p,vec3 k,vec3 q,float w,float a1,float t1,float t2){float a=dot(q,p)+t1,b=dot(k,p)+w*sin(a)+t2;s+=a1*vec4(cos(b)*(k+w*cos(a)*q),sin(b));}
  vec4 liquid(vec3 p,float t){vec4 s=vec4(0.);wave(s,p,vec3(1.1,3.4,1.7),vec3(-1.9,1.3,2.6),1.25,1.,t*.55,-t*.4);wave(s,p,vec3(4.3,-2.2,3.1),vec3(2.2,5.1,-1.4),.9,.34,-t*.5,t*.35);return s;}
  vec4 fold(vec3 p,float t){vec3 k=vec3(3.1,2.3,-1.9),q=vec3(-1.7,3.6,2.1);float a=dot(q,p)+t*.3,b=dot(k,p)+1.5*sin(a)-t*.22,s=sin(b),c=cos(b),r=sqrt(s*s+FINE);vec4 o=vec4(-s*c/r*(k+1.5*cos(a)*q),-r+.6);
   k=vec3(8.2,1.5,5.1);q=vec3(1.6,2.7,-1.2);a=dot(q,p)-t*.26;b=dot(k,p)+1.3*sin(a)+t*.18;s=sin(b);c=cos(b);r=sqrt(s*s+FINE*2.3);return o+.38*vec4(-s*c/r*(k+1.3*cos(a)*q),-r+.6);}
  vec4 skin(vec3 p,float t){vec4 s=liquid(p,t)*AMP;if(EDGE>0.)s+=fold(p,t)*EDGE;return s;}`;
  const VS = `#version 300 es
  precision highp float;precision highp sampler2D;layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aQ;uniform sampler2D C;uniform vec4 PL,HIT;uniform vec4 SHAPE;uniform vec2 ASP,HW;uniform mat3 RT;${LIQ}
  uniform float WOB,BODY;uniform vec4 SP[64];out vec3 vP,vN,vO,vS;out float vK;const float CAM=4.6;
  // a point of the tube: row is how far along, a the angle around it. The section turns as it goes, so the edges run around the shape in long clean lines. own: a is counted from the side of the figure instead of the side of the bar. SHAPE: how flat, how many turns, where it starts, how sharp the edges are (2 is round, 8 is a bar with four faces)
  void tube(float row,float a,float own,out vec3 o,out vec3 nn,out float R){int i=int(row);float f=row-float(i);int j=min(i+1,${N - 1});vec4 c=mix(texelFetch(C,ivec2(i,0),0),texelFetch(C,ivec2(j,0),0),f),n=mix(texelFetch(C,ivec2(i,1),0),texelFetch(C,ivec2(j,1),0),f),t=mix(texelFetch(C,ivec2(i,2),0),texelFetch(C,ivec2(j,2),0),f);
   vec3 b=cross(t.xyz,n.xyz);float w=SHAPE.y*6.2831853*t.w+SHAPE.z;a-=own*(w+3.14159265);float x=cos(a),y=sin(a),A=1.+SHAPE.x*.42,B=1.-SHAPE.x*.56,q=2./SHAPE.w;vec2 S=sign(vec2(x,y)),U=max(abs(vec2(x,y)),1e-5),X=S*pow(U,vec2(q)),Y=S*pow(U,vec2(2.-q));vec3 e=cos(w)*n.xyz+sin(w)*b,g=cos(w)*b-sin(w)*n.xyz;
   o=c.xyz+(X.x*A*e+X.y*B*g)*c.w;vec2 z=normalize(Y/vec2(A,B));nn=normalize(z.x*e+z.y*g-t.xyz*n.w);R=c.w;}
  void main(){vec3 o,nn;float R,soft=1.;
   if(BODY>0.){float m=1.-BODY;o=aP;nn=aN;R=.3;soft=mix(1.5,.16,smoothstep(-.9,.42,aP.y));   // the figure. On the way to the next screen every point of it slides to its own place on the tube (aQ: how far along, which way round), worked out beforehand so that nothing folds
    if(m>0.){vec3 o1,n1;float R1;tube(aQ.x*${N - 1}.,aQ.y,1.,o1,n1,R1);float k=smoothstep(0.,1.,m);o=mix(o,o1,k);nn=normalize(mix(nn,n1,k)+1e-4);R=mix(R,R1,k);soft=mix(soft,1.,k);}}
   else{int i=gl_VertexID/${M + 1},j=gl_VertexID%${M + 1};tube(float(i),float(j)*${(TAU / M).toFixed(8)},0.,o,nn,R);}
   float k=min(1.,R*6.)*soft;vO=o;vK=k;vN=RT*nn;vec3 p=RT*o*PL.z;float ring=HW.y*exp(-pow((length(p-HIT.xyz)-HW.x)*HIT.w,2.));
   p+=vN*(skin(o,T).w*k*PL.z*.5+ring);vP=p;float z=CAM/(CAM-p.z);gl_Position=vec4(PL.xy+p.xy*z*ASP,-p.z*.2,1.);
   // the metal seen in itself: how close the mirrored ray passes to the rest of the shape. All the balls count together, so the edge of the reflection is one smooth line. Worked out here, once for every corner of the mesh, which is a hundred times less work than for every pixel
   vec3 n1=normalize(vN),v=normalize(vec3(0.,0.,CAM)-vP),g=RT*skin(o,T).xyz*k;g-=n1*dot(g,n1);vec3 r=reflect(-v,normalize(n1-g*1.4));float acc=1e-4,hg=0.,ao=0.;
   for(int i=0;i<64;i++){vec3 d=SP[i].xyz-vP;float S=SP[i].w,z2=dot(d,d),h=dot(d,r),q=sqrt(z2);vec3 e2=d-r*h;float w=smoothstep(S*1.7,S*3.1,q)*smoothstep(0.,S,h)*exp(-5.*length(e2)/(S+max(h,0.)*.10))*(1.-smoothstep(S*3.5,S*9.,h));acc+=w;hg-=w*e2.y/S;ao+=smoothstep(S*1.6,S*2.6,q)*max(0.,dot(d,n1)/q)*S*S*S/(z2*q);}
   vS=vec3(-log(acc)*.2,hg/acc,ao);}`;
  const FS = `#version 300 es
  precision highp float;uniform samplerCube E;uniform vec3 BG;uniform float DARK,FILM,WOB;uniform mat3 RT;uniform vec4 HIT;uniform vec2 HW;in vec3 vP,vN,vO,vS;in float vK;out vec4 o;${LIQ}
  vec3 look(vec3 r){vec3 c=texture(E,r).rgb;return c*c*4.;}vec3 dull(vec3 r,float l){vec3 c=textureLod(E,r,l).rgb;return c*c*4.;}
  uniform vec2 GRAIN;   // how many grains to a unit, how strong
  vec3 speck(vec3 p){p=fract(floor(p)*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)-.5;}
  vec3 grain(vec3 p){float l=log2(GRAIN.x),i=floor(l),f=smoothstep(.2,.8,l-i),a=exp2(i);return mix(speck(p*a+500.),speck(p*a*2.+500.),f);}   // it sits on the metal and turns with it, and keeps its size when the metal comes closer
  void main(){vec3 n=normalize(vN),v=normalize(vec3(0.,0.,4.6)-vP);
   // the true slope of the surface, worked out for every pixel, so the light runs in fine lines
   vec3 g=RT*skin(vO,T).xyz*vK,h=vP-HIT.xyz;float hl=length(h)+1e-4,hd=(hl-HW.x)*HIT.w;g-=h/hl*HW.y*2.*hd*HIT.w*exp(-hd*hd)*-1.;g-=n*dot(g,n);n=normalize(n-g);
   if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);
   // the reflection is pulled about a little more than the surface itself
   vec4 l=liquid(vO*1.7+3.,T*.8);vec3 f=RT*l.xyz;f-=n*dot(f,n);vec3 m=normalize(n-f*WOB*min(1.,vK));float nv=clamp(dot(n,v),0.,1.);
   vec3 gr=grain(vO);m=normalize(m+RT*gr*GRAIN.y*mix(.022,.016,DARK));vec3 r=reflect(-v,m),e=normalize(cross(m,vec3(.3,.9,.2)));float ds=.008+.020*(1.-nv);
   vec3 c=vec3(look(r+e*ds).r,look(r).g,look(r-e*ds).b);c=mix(c,dull(r,3.),.14);
   // the metal seen in itself, from the corners of the mesh
   float hg=vS.y,ao=vS.z,oc=smoothstep(1.05,.45,vS.x);
   vec3 sel=mix(mix(vec3(.15,.15,.16),vec3(.97,.97,.985),smoothstep(-.7,.95,hg+l.w*.16)),vec3(.012,.013,.016)+vec3(.30,.31,.33)*pow(smoothstep(-.4,1.1,hg+l.w*.2),2.5),DARK);c=mix(c,sel,oc*mix(.78,.66,DARK));c*=1.-mix(.6,.8,DARK)*min(ao*1.6,.6);
   // a trace of color where light slides into shade: rose, lilac, mint
   float lum=dot(c,vec3(.3,.6,.1)),pf=nv*.62+l.w*.17+vO.y*.13+.1,ph=fract(pf)*4.;vec3 film=ph<1.?mix(vec3(1.,.90,.93),vec3(.93,.90,1.),smoothstep(0.,1.,ph)):ph<2.?mix(vec3(.93,.90,1.),vec3(.89,.99,.95),smoothstep(0.,1.,ph-1.)):ph<3.?mix(vec3(.89,.99,.95),vec3(1.,.945,.915),smoothstep(0.,1.,ph-2.)):mix(vec3(1.,.945,.915),vec3(1.,.90,.93),smoothstep(0.,1.,ph-3.));
   // by day the colors lie in patches, with clean silver between them
   float pd=fract(pf*1.12+l.w*.22)*4.,pk=smoothstep(.06,.46,fract(pd))*(1.-smoothstep(.52,.94,fract(pd)));vec3 tint=pd<1.?vec3(.885,.800,1.):pd<2.?vec3(1.,.880,.825):pd<3.?vec3(.905,.835,1.):vec3(.835,.985,.900);
   c*=mix(mix(vec3(1.),tint,pk*FILM*smoothstep(.70,.98,lum)),mix(vec3(1.),film*1.035,.55*smoothstep(.42,.85,lum)),DARK);
   c*=1.+gr.x*GRAIN.y*mix(.19,.26,DARK);float fr=pow(1.-nv,5.);c=mix(c,mix(BG*.97,c*1.25,DARK),fr*mix(.5,.35,DARK));
   c=mix(c,.78+.22*(1.-exp(-(c-.78)/.22)),step(.78,c));o=vec4(c,1.);}`;
  const QUAD = `#version 300 es
  out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
  /* the room that the metal mirrors. By day a pale studio with large lamps and a few dark walls. By night the lamps stand in the dark: two soft white ones in front, a sharp one behind that draws the outline, and two small blue ones.
     Kept as a square root of a quarter, so that lamps can be four times brighter than white */
  const ENV = `#version 300 es
  precision highp float;in vec2 uv;out vec4 o;uniform int F;uniform float DARK;
  vec2 onto(vec3 d,vec3 c,vec3 x,out float f){vec3 z=normalize(c),u=normalize(x-z*dot(x,z)),w=cross(z,u);f=dot(d,z);vec2 q=vec2(dot(d,u),dot(d,w))/max(f,1e-3);q.y+=q.x*q.x*.18;return q;}
  float lamp(vec3 d,vec3 c,vec3 x,vec2 s,float b){float f;vec2 q=onto(d,c,x,f)/s;if(f<=0.)return 0.;return 1.-smoothstep(1.-b,1.+b,pow(pow(abs(q.x),3.)+pow(abs(q.y),3.),.3333));}
  float glow(vec3 d,vec3 c,vec3 x,vec2 s){float f;vec2 q=onto(d,c,x,f)/s;if(f<=0.)return 0.;return exp(-dot(q,q));}
  void main(){vec2 p=uv*2.-1.;vec3 d;if(F==0)d=vec3(1.,-p.y,-p.x);else if(F==1)d=vec3(-1.,-p.y,p.x);else if(F==2)d=vec3(p.x,1.,p.y);else if(F==3)d=vec3(p.x,-1.,-p.y);else if(F==4)d=vec3(p.x,-p.y,1.);else d=vec3(-p.x,-p.y,-1.);d=normalize(d);
   float y=d.y+.13*sin(d.x*2.6+1.)+.06*sin(d.z*4.+d.x*2.);
   vec3 c=mix(vec3(.70,.70,.712),vec3(.90,.90,.922),smoothstep(-.5,.8,y));c=mix(c,vec3(.48,.48,.488),smoothstep(-.95,-.30,y)*(1.-smoothstep(-.3,0.,y)));                              // floor to ceiling
   c=mix(c,vec3(.085,.084,.086),.95*smoothstep(-.36,-.12,y)*(1.-smoothstep(-.03,.04,y))*smoothstep(-1.1,.5,sin(d.x*2.2+.7)));  // the dark line of the horizon
   c=mix(c,vec3(.34,.338,.342),.78*smoothstep(-.02,.04,y)*(1.-smoothstep(.04,.42,y))*(1.-.72*smoothstep(.45,.95,d.z)));                         // and the haze above it
   c=mix(c,vec3(.27,.268,.272),.8*smoothstep(.52,.58,y)*(1.-smoothstep(.58,.86,y))*smoothstep(-.1,.8,d.x));
   c*=1.-.13*smoothstep(.05,.5,y)*smoothstep(-.35,.75,sin(d.x*5.2+d.z*3.1+1.4*sin(d.y*3.+d.x*2.)));               // faint bands of shade under the ceiling, which run over the metal as lines
   c=mix(c,vec3(.56,.56,.57),.30*glow(d,vec3(.30,.30,.90),vec3(1.,-.5,0.),vec2(.50,.16)));                      // a wall in front, a little to the right
   c=mix(c,vec3(1.22,1.22,1.24),lamp(d,vec3(-.5,.72,.8),vec3(1.,.16,0.),vec2(.92,.30),.42));                    // the big lamp, up on the left
   c=mix(c,vec3(1.14),glow(d,vec3(.95,.45,.35),vec3(.2,1.,0.),vec2(.95,.36))*.92);                              // a tall one on the right
   c=mix(c,vec3(1.10,1.10,1.12),lamp(d,vec3(.1,-.8,.55),vec3(1.,-.1,0.),vec2(1.,.17),.42)*.9);                  // a low one
   c=mix(c,vec3(.25,.248,.252),lamp(d,vec3(-.95,-.05,.35),vec3(.1,1.,0.),vec2(.8,.16),.5)*.85);
   c=mix(c,mix(vec3(.50,.50,.51),vec3(.96,.96,.98),smoothstep(-.75,.5,sin(d.x*4.+d.y*5.+1.2*sin(d.y*7.)+.6))),smoothstep(-.50,-.94,d.z)*.85);                                                    // behind it: mostly the page, with a little shade so that the outline shows
   vec3 k=vec3(.010,.0105,.013)+vec3(.045,.046,.05)*smoothstep(-.2,1.,d.y);                                     // night
   k+=vec3(1.,1.,1.02)*1.55*glow(d,vec3(-.42,.62,.72),vec3(1.,.35,0.),vec2(.44,.20));                           // soft, in front on the left
   k+=vec3(.95,.96,1.)*1.15*glow(d,vec3(.80,.16,.62),vec3(.25,1.,0.),vec2(.62,.24));                            // soft, in front on the right
   k+=vec3(.9,.92,.97)*.55*lamp(d,vec3(.25,-.72,.66),vec3(1.,-.2,0.),vec2(.95,.10),.35);                        // a thin one below
   k+=vec3(.92,.96,1.)*1.0*lamp(d,vec3(-.1,.97,.05),vec3(1.,0.,.2),vec2(1.3,.10),.3);                           // a thin one overhead
   k+=vec3(.94,.97,1.)*3.0*glow(d,vec3(-.80,.34,-.50),vec3(.1,1.,0.),vec2(.95,.26));                            // behind, on the left: the outline
   k+=vec3(.90,.95,1.)*1.6*glow(d,vec3(.72,.60,-.36),vec3(-.4,1.,0.),vec2(.6,.13));                             // behind, on the right
   k+=vec3(.36,.70,1.)*1.9*glow(d,vec3(-.74,-.30,.22),vec3(.3,1.,0.),vec2(.34,.15));                            // blue, low on the left
   k+=vec3(.38,.72,1.)*1.6*glow(d,vec3(.58,.62,-.02),vec3(1.,-.4,0.),vec2(.30,.11));                            // blue, high on the right
   o=vec4(sqrt(clamp(mix(c,k,DARK)*.25,0.,1.)),1.);}`;
  const HALF = `#version 300 es
  precision highp float;uniform sampler2D S;in vec2 uv;out vec4 o;void main(){vec2 t=1./vec2(textureSize(S,0));o=(texture(S,uv+t*vec2(1.,1.))+texture(S,uv+t*vec2(-1.,1.))+texture(S,uv+t*vec2(1.,-1.))+texture(S,uv+t*vec2(-1.,-1.)))*.25;}`;
  const PAGE_FS = `#version 300 es
  precision highp float;uniform sampler2D S,B;uniform vec2 RES;uniform float Q,DARK;uniform vec3 PANE,NEAR;uniform vec4 RIB,OVER[7];uniform float OVW[7];uniform vec3 BG;uniform float BOT;in vec2 uv;out vec4 o;
  // PANE: left edge, right edge, the line the ribs are counted from. NEAR: how strong the ribs are beside the left edge, beside the right edge, and everywhere. RIB: width, how far it bends, blur, how far the ribs reach
  float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  // one round of samples: spread up and down, and the red, green and blue ones a little apart, which is the trace of color in the glass
  vec3 soft(vec2 p,float r,float l,float e){vec3 c=vec3(0.),w=vec3(0.);for(int i=0;i<9;i++){float k=(float(i)-4.)/4.,g=exp(-k*k*1.7);int m=i%3;vec3 t=(m==0?vec3(1.,.25,0.):m==1?vec3(.25,1.,.25):vec3(0.,.25,1.))*g;vec2 q=p+vec2(sin(k*7.)*r*.16+e*float(1-m),k*r)/RES;c+=textureLod(B,q,l).rgb*t;w+=t;}return c/w;}
  void main(){vec2 px=uv*RES;vec3 c=texture(S,uv).rgb;if(DARK>0.){vec3 b=(textureLod(B,uv,3.).rgb+textureLod(B,uv+vec2(9.,5.)/RES,4.).rgb+textureLod(B,uv-vec2(9.,5.)/RES,4.).rgb)/3.,b2=(textureLod(B,uv+vec2(26.,-18.)/RES,5.5).rgb+textureLod(B,uv+vec2(-26.,18.)/RES,5.5).rgb)*.5;c+=DARK*(1.-c)*(b*b*.30+b2*b2*.42)*vec3(.86,.95,1.1);}float da=px.x-PANE.x,db=PANE.y-px.x,in1=clamp(da+.5,0.,1.)*clamp(db+.5,0.,1.),loud=mix(1.,.10,smoothstep(-40.,40.,RES.y-px.y-BOT));
   if(in1>0.){
    float W=RIB.x,near=clamp(max(NEAR.z,max(NEAR.x*exp(-max(da,0.)/RIB.w),NEAR.y*exp(-max(db,0.)/RIB.w))),0.,1.),d=px.x-PANE.z,u=d/W,f=fract(u)*2.-1.,id=floor(u);float h=hash(vec2(id+200.,3.)),u2=d/(W*(.29+.05*sin(id*2.4)))+h,f2=fract(u2)*2.-1.;
    float bend=mix(.35,1.,near),off=RIB.y*bend*(f*.85+.15*f*f*f+.34*f2+.5*(h-.5)),far=1.-near,r=RIB.z*mix(.32,1.6,smoothstep(0.,.85,far))*mix(.60,1.,DARK),l=clamp(log2(max(r,1.)*.30*Q),0.,5.5);
    vec2 p=vec2(uv.x+off/RES.x,uv.y);vec3 g=soft(p,r,l,RIB.y*.05);
    // the glass itself: a little tone, a line of light on every rib, a shade beside it
    float line=exp(-pow((f+.90)*W*.5/1.05,2.)),shade=exp(-pow((f-.55)*2.1,2.)),fine=exp(-pow((f2+.8)*W*.145/.7,2.)),vis=(.02+.98*pow(near,1.7))*loud;
    g*=mix(vec3(1.),vec3(1.08,1.09,1.12),DARK);float lum=dot(g,vec3(.33));
    vec3 nite=g+(.13*line-.012*shade+.035*fine)*vis;
    // by day light cannot be seen on a light page, so nothing is painted on: the glass shows by what it bends, which comes out stronger than it is, and by the dark seam where two ribs meet.
    // A rib catches light only where there is something dark behind it
    float seam=exp(-pow((1.-abs(f))*W*.5/.95,2.)),glint=exp(-pow((f+.80)*W*.5/.8,2.)),thin=exp(-pow((f2+.9)*W*.145/.55,2.)),some=mix(.20,1.,pow(near,1.4))*loud*(.55+.9*hash(vec2(id+40.,9.))),dim=clamp(1.06-lum/max(dot(BG,vec3(.33)),.1),0.,1.);
    vec3 day=BG+(g-BG)*mix(1.,1.30,loud);day=max(day,.045+.5*(day-.045)*step(day,vec3(.045)));day*=1.+some*.020*f;day*=1.-some*(mix(.075,.22,smoothstep(.02,.30,dim))*seam+.05*thin*(.2+dim));day+=some*(glint*(.022+.95*dim)+.30*thin*dim);day*=mix(vec3(1.),vec3(.990,.991,.988),loud);
    g=mix(clamp(day,0.,1.),nite,DARK);g+=(hash(px*Q)-.5)*.007;c=mix(c,g,in1);
    // its edges: a bright cut, a thin dark line, and the thickness of the pane between them
    float s=min(da,db);c=mix(c,mix(c*vec3(.948,.964,.963),c*.9+.03,DARK),mix(loud,1.,DARK)*(1.-smoothstep(12.5,13.5,s)));float cut=mix(.06,1.,smoothstep(.1,1.,loud));c=mix(c,mix(vec3(.47,.52,.53),vec3(.62,.65,.7),DARK),mix(.62,.85,DARK)*cut*(1.-smoothstep(.4,1.1,abs(s-1.))));c=mix(c,vec3(1.),(1.-DARK)*.8*cut*(1.-smoothstep(.4,1.1,abs(s-2.6))));c*=1.-mix(.20,.28,DARK)*loud*(1.-smoothstep(.3,1.,abs(s-13.)));}
   else{float s=min(abs(da),abs(db));c*=1.-.10*loud*exp(-s/6.);}
   // where words lie on the metal it is veiled a little, so that they stay easy to read. OVER: the boxes of the words, OVW: how much
   for(int i=0;i<7;i++){vec4 b=OVER[i];vec2 q=max(abs(vec2(px.x,RES.y-px.y)-b.xy)-b.zw,0.);c=mix(c,BG,OVW[i]*(1.-smoothstep(0.,i<2?120.:i==2&&b.z>=RES.x*.9?48.:70.,length(q))));}
   c+=(hash(px*Q+7.)-.5)/255.;o=vec4(c,1.);}`;

  let gl = null, cv = null, prog = {}, tex = {}, fb = {}, W = 1, H = 1, q = 1, qMax = 1.5, dead = false;
  function make(vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; }
  function begin(canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return false;
    prog = { tube: make(VS, FS), env: make(QUAD, ENV), half: make(QUAD, HALF), page: make(QUAD, PAGE_FS) }; tex = {}; fb = {}; vao = {}; envAt = -1;
    vao.tube = gl.createVertexArray(); gl.bindVertexArray(vao.tube); const I = new Uint16Array((N - 1) * M * 6); let k = 0; for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I[k++] = a; I[k++] = a + 1; I[k++] = b; I[k++] = b; I[k++] = a + 1; I[k++] = b + 1; } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    mesh(); tex.C = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.C); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, N, 3); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
    tex.E = gl.createTexture(); gl.bindTexture(gl.TEXTURE_CUBE_MAP, tex.E); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 7, gl.RGB10_A2, 256, 256); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); fb.E = gl.createFramebuffer();
    return true;
  }
  /* the figure: unpacked once, then kept on the graphics chip */
  const figure = typeof BODY === 'object' && typeof DecompressionStream === 'function';
  let vao = {}, body = null; const BALLS = typeof BODY === 'object' ? BODY.balls : [];
  async function unpack() {
    if (!figure) return; const bin = Uint8Array.from(atob(BODY.data), (c) => c.charCodeAt(0)), raw = new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); let at = 0;
    const row = (n) => { const o = new Int32Array(n); let v = 0; for (let i = 0; i < n; i++) { const z = raw[at + i] | (raw[at + n + i] << 8); v += (z >>> 1) ^ -(z & 1); o[i] = v; } at += n * 2; return o; }, n = BODY.v, x = [row(n), row(n), row(n)], a = row(n), b = row(n), along = row(n), round = row(n), I = new Uint16Array(row(BODY.i)), V = new Float32Array(n * 8);
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) V[i * 8 + c] = BODY.min[c] + x[c][i] * BODY.step; let u = a[i] / 1023, w = b[i] / 1023; const z = 1 - Math.abs(u) - Math.abs(w); if (z < 0) { const t = u; u = (1 - Math.abs(w)) * (t < 0 ? -1 : 1); w = (1 - Math.abs(t)) * (w < 0 ? -1 : 1); } const l = Math.hypot(u, w, z); V[i * 8 + 3] = u / l; V[i * 8 + 4] = w / l; V[i * 8 + 5] = z / l; V[i * 8 + 6] = along[i] / 8000; V[i * 8 + 7] = round[i] / 8000 * TAU; }
    body = { V, I }; mesh(); dirty = true;
  }
  function mesh() { if (!gl || !body) return; vao.body = gl.createVertexArray(); gl.bindVertexArray(vao.body); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, body.V, gl.STATIC_DRAW); for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 32, k * 12); } gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, body.I, gl.STATIC_DRAW); gl.bindVertexArray(vao.tube); }
  let envAt = -1;
  function room(dark) { if (Math.abs(dark - envAt) < .004) return; envAt = dark; gl.useProgram(prog.env.p); gl.uniform1f(prog.env.u.DARK, dark); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.E); gl.viewport(0, 0, 256, 256); for (let f = 0; f < 6; f++) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, tex.E, 0); gl.uniform1i(prog.env.u.F, f); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.bindTexture(gl.TEXTURE_CUBE_MAP, tex.E); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); }
  function size(w, h, ratio) {
    q = ratio; W = w; H = h; const pw = Math.max(2, Math.round(w * q)), ph = Math.max(2, Math.round(h * q)); cv.width = pw; cv.height = ph; for (const k of ['S', 'B']) if (tex[k]) gl.deleteTexture(tex[k]); for (const k of ['rc', 'rd']) if (fb[k]) gl.deleteRenderbuffer(fb[k]);
    const T = (a, b, l) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, l, gl.RGB10_A2, a, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, l > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    tex.S = T(pw, ph, 1); const bw = pw >> 1, bh = ph >> 1; tex.B = T(bw, bh, Math.min(7, 1 + Math.floor(Math.log2(Math.max(bw, bh))))); fb.bw = bw; fb.bh = bh;
    const s = Math.min(step ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)); fb.M = fb.M || gl.createFramebuffer(); fb.S = fb.S || gl.createFramebuffer(); fb.B = fb.B || gl.createFramebuffer(); fb.rc = gl.createRenderbuffer(); fb.rd = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, fb.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGB10_A2, pw, ph); gl.bindRenderbuffer(gl.RENDERBUFFER, fb.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT16, pw, ph);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.M); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, fb.rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fb.rd);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.S); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.S, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.B); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.B, 0);
  }

  /* ---------- the line, turned into what the graphics chip needs: for every point its place and thickness, a side and the slope, the direction and how far along ---------- */
  const OV0 = new Float32Array(28), OV = new Float32Array(28), OVW = new Float32Array(7);
  const D = new Float32Array(N * 12), SP = new Float32Array(64 * 4);
  function frames(P) {
    let nx = 0, ny = 0, nz = 0, s = 0; const A = N * 4, B = N * 8, z = (N - 1) * 4, gap = Math.hypot(P[z] - P[0], P[z + 1] - P[1], P[z + 2] - P[2]), shut = gap < .002;
    for (let i = 0; i < N; i++) {
      const a = (shut && !i ? N - 2 : Math.max(0, i - 1)) * 4, b = (shut && i === N - 1 ? 1 : Math.min(N - 1, i + 1)) * 4, c = i * 4; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2]; const L = Math.hypot(tx, ty, tz) || 1e-6; tx /= L; ty /= L; tz /= L;
      if (!i) { if (Math.abs(tz) < .9) { nx = -ty; ny = tx; nz = 0; } else { nx = 1; ny = 0; nz = 0; } } const k = nx * tx + ny * ty + nz * tz; nx -= k * tx; ny -= k * ty; nz -= k * tz; const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
      if (i) s += Math.hypot(P[c] - P[c - 4], P[c + 1] - P[c - 3], P[c + 2] - P[c - 2]);
      D[c] = P[c]; D[c + 1] = P[c + 1]; D[c + 2] = P[c + 2]; D[c + 3] = P[c + 3]; D[A + c] = nx; D[A + c + 1] = ny; D[A + c + 2] = nz; D[A + c + 3] = clamp((P[b + 3] - P[a + 3]) / L, -30, 30); D[B + c] = tx; D[B + c + 1] = ty; D[B + c + 2] = tz; D[B + c + 3] = s;
    }
    for (let i = 0; i < N; i++) D[B + i * 4 + 3] /= s || 1;
    const f = 1 - smooth(clamp(gap / .5, 0, 1)); if (f) {   // the side of the line has turned on its way around: the difference is spread over the whole ring
      const e = z, c = D[A] * D[A + e] + D[A + 1] * D[A + e + 1] + D[A + 2] * D[A + e + 2], tx = D[B + e], ty = D[B + e + 1], tz = D[B + e + 2], q = tx * (D[A + e + 1] * D[A + 2] - D[A + e + 2] * D[A + 1]) + ty * (D[A + e + 2] * D[A] - D[A + e] * D[A + 2]) + tz * (D[A + e] * D[A + 1] - D[A + e + 1] * D[A]); let w = Math.atan2(q, c); w -= Math.round(w / Math.PI) * Math.PI;
      for (let i = 0; i < N; i++) { const k = i * 4, h = w * f * D[B + k + 3], a = Math.cos(h), b = Math.sin(h), n0 = D[A + k], n1 = D[A + k + 1], n2 = D[A + k + 2], x = D[B + k], y = D[B + k + 1], zz = D[B + k + 2]; D[A + k] = n0 * a + (y * n2 - zz * n1) * b; D[A + k + 1] = n1 * a + (zz * n0 - x * n2) * b; D[A + k + 2] = n2 * a + (x * n1 - y * n0) * b; }
    }
  }
  const turn = (x, y, z) => { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return [e * c, f * c, -d, e * d * b - f * a, f * d * b + e * a, c * b, e * d * a + f * b, f * d * a - e * b, c * a]; };

  /* one frame. o says everything about it: the line P, the place x y (window, 0 to 1), the scale k, the turn, the pane and its ribs, how liquid, how dark */
  function draw(o) {
    room(o.dark); const bg = [0, 1, 2].map((i) => mix([.918, .921, .940][i], [.040, .043, .052][i], o.dark)) , R = (frames(o.P), turn(o.rx, o.ry, o.rz));
    const fig = body && !o.empty ? o.body || 0 : 0; for (let i = 0; i < 64; i++) { const f = fig, b = i * 4, c = Math.round((f ? clamp((BALLS[b + 1] + 2.32) / 3.3, 0, 1) : (i + .5) / 64) * (N - 1)) * 4, x = f ? mix(o.P[c], BALLS[b], f) : o.P[c], y = f ? mix(o.P[c + 1], BALLS[b + 1], f) : o.P[c + 1], z = f ? mix(o.P[c + 2], BALLS[b + 2], f) : o.P[c + 2]; for (let k = 0; k < 3; k++) SP[i * 4 + k] = (R[k] * x + R[3 + k] * y + R[6 + k] * z) * o.k; SP[i * 4 + 3] = (f ? mix(o.P[c + 3], BALLS[b + 3], f) : o.P[c + 3]) * o.k; }
    const only = (w, h) => { if (o.clip) { const x = Math.floor(o.clip / W * w); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, 0, w - x, h); } };
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.M); gl.viewport(0, 0, cv.width, cv.height); only(cv.width, cv.height); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    let t = prog.tube; gl.useProgram(t.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.C); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, 3, gl.RGBA, gl.FLOAT, D); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_CUBE_MAP, tex.E); gl.uniform1i(t.u.C, 0); gl.uniform1i(t.u.E, 1);
    gl.uniform4f(t.u.PL, o.x * 2 - 1, 1 - o.y * 2, o.k, 0); gl.uniform2f(t.u.ASP, H / W, 1); gl.uniformMatrix3fv(t.u.RT, false, R); gl.uniform1f(t.u.T, o.t); gl.uniform1f(t.u.AMP, o.amp); gl.uniform1f(t.u.WOB, o.wob); { const h = o.hit, b = h ? h[0] * 4 : 0; gl.uniform4f(t.u.HIT, h ? SP[b] : 0, h ? SP[b + 1] : 0, h ? SP[b + 2] : 0, 3.6); gl.uniform2f(t.u.HW, h ? h[1] : 0, h ? h[2] : 0); } gl.uniform1f(t.u.EDGE, o.edge); gl.uniform1f(t.u.FINE, o.fine); gl.uniform4f(t.u.SHAPE, o.flat, o.twist, o.from || 0, o.sharp); gl.uniform1f(t.u.BODY, fig); gl.uniform3fv(t.u.BG, bg); gl.uniform1f(t.u.DARK, o.dark); gl.uniform2f(t.u.GRAIN, o.k * H * q / 2 / Math.max(1.5, 1.15 * q), o.grain == null ? .11 : o.grain); gl.uniform1f(t.u.FILM, .85); gl.uniform4fv(t.u.SP, SP);
    if (fig) { gl.bindVertexArray(vao.body); gl.drawElements(gl.TRIANGLES, body.I.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(vao.tube); } else if (!o.empty) gl.drawElements(gl.TRIANGLES, (N - 1) * M * 6, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb.M); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb.S); gl.blitFramebuffer(0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    gl.activeTexture(gl.TEXTURE0); t = prog.half; gl.useProgram(t.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.B); gl.viewport(0, 0, fb.bw, fb.bh); only(fb.bw, fb.bh); gl.bindTexture(gl.TEXTURE_2D, tex.S); gl.uniform1i(t.u.S, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, tex.B); gl.generateMipmap(gl.TEXTURE_2D);
    t = prog.page; gl.useProgram(t.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); if (o.clip) { gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); only(cv.width, cv.height); } gl.uniform1i(t.u.B, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.S); gl.uniform1i(t.u.S, 1);
    gl.uniform2f(t.u.RES, W, H); gl.uniform1f(t.u.Q, q); gl.uniform1f(t.u.DARK, o.dark); gl.uniform3f(t.u.PANE, o.a, o.b, o.ref); gl.uniform3f(t.u.NEAR, o.ea, o.eb, o.all); gl.uniform4f(t.u.RIB, o.rib, o.bend, o.blur, o.reach); gl.uniform1f(t.u.BOT, o.bot); gl.uniform3fv(t.u.BG, bg); gl.uniform4fv(t.u.OVER, o.over || OV0); gl.uniform1fv(t.u.OVW, o.overW || OV0.subarray(0, 7)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
  }

  /* ---------- one pose for every screen: the shape, where it stands and how it is turned, and the pane of glass in front of it.
     x, a and b are lines of the page's own grid (0 is the left margin, 12 the right one), so the edges of the glass stand exactly where the words begin.
     ea, eb and all say where the ribs are strong, bot where the words begin on a phone: the pane goes on to the bottom of the window, but its ribs are quieter from there. The second list holds what is different on a phone ---------- */
  const BASE = { x: 9, y: .5, k: .9, rx: 0, ry: 0, rz: 0, a: 9, b: 13, ref: 0, ea: 1, eb: 0, all: 0, rib: 20, bend: 46, blur: 34, reach: 260, wob: .05, amp: .02, edge: .027, fine: .008, flat: .5, twist: .5, sharp: 2.9, bot: 1.4 };
  const POSE = {   // all of them close, so that the metal runs out of the window
    body: { x: 5.1, y: .575, k: 1.14, ry: -.32, a: -1, b: 5, ref: 1, ea: 0, eb: 1, amp: .015, edge: .016, fine: .022, wob: .05, sharp: 2.4 },   // the figure keeps its own, calmer surface
    ring: { x: 12, y: .54, k: 2, rx: -.42, ry: .5, a: 9, rib: 34, bend: 84, blur: 40, reach: 330, twist: .5 },
    swirl: { x: -1.6, y: .5, k: 1.7, ry: .1, rz: .0, a: 3, b: 5, eb: 1, rib: 14, bend: 40, blur: 20, reach: 170 },
    wave: { x: 6, y: .985, k: 1.7, a: 6, b: 8, eb: 1, rib: 20, bend: 50, blur: 24, reach: 220 },   // it flows along under the cards, from where the metal of the screen before was to where the next one will be, and the pane moves across with it
    knot: { x: 11.8, y: .5, k: 1.8, rx: .2, ry: .35, a: 9, b: 11, eb: 1, rib: 26, bend: 60, blur: 26, reach: 200, twist: .5 },
    loop: { x: -2, y: .48, k: 1.7, rx: .5, ry: .35, rz: -.3, a: -1, b: 2, ref: 1, ea: 0, eb: 1, rib: 15, bend: 34, blur: 22, reach: 200, twist: .5 },
    none: { s: 'gone', x: -2, y: .48, k: 1.7, rx: .5, ry: .35, rz: -.3, a: 8, b: 13, all: .42, rib: 26, bend: 60, blur: 30, reach: 420, twist: .5, amp: 0 },   // the last screen: the metal wears thin where it is until nothing is left, only the glass stays
    nurses: { x: 10.4, y: .5, k: 1.75, rx: .12, ry: .38, a: 9, rib: 24, bend: 60, blur: 32, edge: .018 },
    clarity: { x: 10.3, y: .5, k: 1.65, rx: .1, ry: -.42, a: 9, rib: 16, bend: 40, blur: 28 },
    app: { x: 10, y: .72, k: 1.9, rx: .12, rz: -.42, ry: .3, a: 8, b: 9, eb: 1, rib: 14, bend: 30, blur: 18, reach: 140, flat: 0, twist: 0, sharp: 2.6 },
    office: { x: 11, y: .52, k: 1.8, rx: -.7, ry: .62, a: 9, rib: 36, bend: 90, blur: 36, reach: 340 },
    bed: { x: 10.2, y: .56, k: 1.5, rx: .25, ry: .3, rz: .04, a: 9, rib: 20, bend: 52, blur: 30, edge: .015 },
    galaxy: { x: 10.4, y: .5, k: 1.9, rx: -.86, rz: .35, a: 9, rib: 28, bend: 70, blur: 34, reach: 300 }
  };
  /* a phone: the metal fills the window above the words and ends just over them. w is its size (window widths to a unit), foot how far under its middle it ends, head how far over its middle it begins */
  const PHONE = {
    '*': { a: 6, b: 14, rib: 12, bend: 28, blur: 18, reach: 150 },
    body: { x: 7.4, w: .84, head: .98, a: -3, b: 5 },
    ring: { x: 10.2, w: 1.02, foot: .76, a: 7, b: 14 },
    swirl: { x: 6, w: .62, foot: .62, rz: 1.25, ry: .5, a: 2, b: 5, rib: 10, bend: 22, blur: 12 },
    wave: { x: 6, y: .97, k: .74, a: 4, b: 8, rib: 12, bend: 28, blur: 16, bot: 1.4 },
    knot: { x: 11.4, w: 1, foot: .74, a: 6, b: 9 },
    loop: { x: .4, w: .92, foot: .62, a: -3, b: 4 },
    none: { x: .4, w: .92, foot: .62, a: 7, b: 14, bot: 1.4 },
    nurses: { x: 9, w: .84, foot: .66 }, clarity: { x: 9, w: .92, foot: .62 }, app: { x: 7.7, w: .68, foot: 1.04, a: 4, b: 6 },
    office: { x: 9.4, w: .86, foot: .70 }, bed: { x: 8.2, w: .94, foot: .50 }, galaxy: { x: 9.4, w: .84, foot: .80 }
  };
  const settle = (p, win) => { if (phone && p.w) { p.k = 2 * p.w * VW / HS; p.y = (p.head ? win + 18 + p.head * p.w * VW : win - 18 - p.foot * p.w * VW) / HS; if (!PHONE[p.s] || PHONE[p.s].bot == null) p.bot = p.head ? 1.4 : (win - 12) / HS; } return p; };   // win: from the top of the screen to its words
  /* beside the text of a project the pane is a narrow strip in the right margin, and the metal a thin stream behind it */
  const beside = () => ({ x: phone ? 14.5 : 12 + pad / 2 / ((VW - 2 * pad) / 12), y: .5, k: 1, rx: 0, ry: 0, rz: 0, a: phone ? 14 : 12, b: phone ? 17 : 14, ref: 0, ea: 1, eb: 0, all: 0, rib: 8, bend: 5, blur: 4, reach: 260, wob: .1, amp: .004, edge: 0, fine: .022, flat: 0, twist: 0, sharp: 2.2, bot: 1.4 });
  const pose = (n) => { const p = { s: n, ...BASE, ...POSE[n], bare: n === 'none' }; if (n === 'body' && !figure) p.s = 'helix'; return phone ? Object.assign(p, PHONE['*'], p.ref ? { ref: 1 } : null, PHONE[n]) : p; };
  const open = (e, top) => { const w = e.querySelector('.tag') && e.classList.contains('hero') ? e.querySelector('.tag').getBoundingClientRect().bottom : Math.min(...[...e.querySelectorAll('.stat, .next a > span, h1, h2, .kick')].map((x) => x.getBoundingClientRect().top)); return w - top; };   // how much room there is over the words
  const NUM = Object.keys(BASE);

  let phone = false, pad = 40, VW = 1, VH = 1, HS = 1, dark = 0, look = false, T = 3, lag = 0, page = 'home', secs = [], cards = 0, vy = 0, lastY = 0, raf = 0, prev = 0, dirty = true, drawn = 0, busyAt = 0, slow = [], hitAt = null, hitI = 0, hitF = 0; const holds = new Set(), P = new Float32Array(N * 4), DOTS = new Float32Array(64 * 3);
  const line = (n) => pad + (VW - 2 * pad) * n / 12;                                              // a line of the grid, in pixels
  function measure() { VW = html.clientWidth; VH = innerHeight; phone = VW <= 760; HS = phone && low.offsetHeight ? low.offsetHeight : VH; pad = phone ? 20 : clamp(VW * .026, 24, 42); html.style.setProperty('--pad', pad + 'px'); html.style.setProperty('--col', ((VW - 2 * pad) / 12).toFixed(3) + 'px'); }
  function scan() {   // the screens of this page that have metal in them
    const main = document.querySelector('.page.on'); if (!main) return; page = main.dataset.page;
    const S = main.offsetTop - main.getBoundingClientRect().top;   // how far the page is scrolled, without the little it trails behind on a phone
    secs = [...main.querySelectorAll('[data-metal]')].map((e) => { const b = words(main, e); return { e, near: [...e.querySelectorAll('.xl, .lede, .stat, .next a > span')].slice(0, 3).map((w) => { const q = w.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(w); const z = rg.getBoundingClientRect(); return [(z.left + z.right) / 2, (q.top + q.bottom) / 2 + S, z.width / 2, q.height / 2]; }), note: (() => { const q = e.matches('.work') && e.querySelector('.note'), b = q && q.getBoundingClientRect(), t = b && b.top; return b && b.width ? [b.left + b.width / 2, (t + b.bottom) / 2 + S, b.width / 2, (b.bottom - t) / 2] : null; })(), win: phone ? e.dataset.metal === 'wave' ? HS * .5 : open(e, e.getBoundingClientRect().top) : 0, p: phone ? settle(pose(e.dataset.metal), open(e, e.getBoundingClientRect().top)) : pose(e.dataset.metal), top: e.getBoundingClientRect().top + S, h: e.offsetHeight, over: b && [b.left + b.width / 2, b.top + S + b.height / 2, b.width / 2, b.height / 2] }; }); ['.me', '.bar nav'].forEach((q, i) => { const e = document.querySelector(q), b = e && e.getBoundingClientRect(); if (b) OV.set([b.left + b.width / 2, 44, b.width / 2 - 4, 6], 8 + i * 4); }); dirty = true;
  }
  const box = (l, t, r, b) => ({ left: l, top: t, width: Math.max(0, r - l), height: Math.max(0, b - t) });
  function words(main, e) {   // the part of the page where words can lie on the metal
    if (main.dataset.page !== 'home') { const a = main.querySelector('.intro').getBoundingClientRect(), z = main.querySelector('.next').getBoundingClientRect(); return box(0, a.top + 40, VW, z.top - 60); }
    if (phone) { const c = e.firstElementChild, a = e.getBoundingClientRect(); return e.dataset.metal === 'none' ? null : box(0, c.getBoundingClientRect().top + 40, VW, a.bottom); }
    const w = e.querySelector('[data-over]'); return w && w.getBoundingClientRect();
  }
  function fit() { const w = VW, h = phone ? Math.max(VH, tall.offsetHeight || 0) : VH; if (!dead && gl && (w !== W || h !== H || !tex.S)) { cv.style.width = w + 'px'; cv.style.height = h + 'px'; size(w, h, q0(w, h)); dirty = true; } }
  let step = 0; const q0 = (w, h) => { const d = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), most = Math.sqrt(5.4e6 / (w * h)); return Math.max(.6, Math.min(d, most) * [1, .8, .64, .5][step]); };

  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - prev) / 1000), gap = now - prev; prev = now;
    if (document.hidden || holds.size || !secs.length || dead) { slow.length = 0; return; }
    const calm = still.matches || lite, y = scrollY; vy += ((y - lastY) / Math.max(dt, .004) / VH - vy) * (1 - Math.exp(-dt * 9)); lastY = y;
    // which screen it is, and how far on the way to the next one
    let s = 0, off = 0, out = 0;
    if (page === 'home') {
      for (let i = 0; i < secs.length; i++) { const a = secs[i], end = a.top + Math.max(0, a.h - VH), b = secs[i + 1]; if (y <= end || !b) { s = i; off = -clamp(y - a.top, 0, Math.max(0, a.h - VH)); break; } if (y < b.top) { const t = (y - end) / (b.top - end); s = i + t; off = -Math.max(0, a.h - VH) * (1 - t); break; } }
    } else {   // a project: on the first and the last screen the metal has its full size, in between it is the thin stream. It never moves along with the page
      const mid = y + VH / 2; let k = 0; for (let i = 1; i < secs.length; i++) if (mid > (secs[i - 1].top + secs[i - 1].h + secs[i].top) / 2) k = i; s = k; const d = (y - secs[k].top) / HS; out = smooth(clamp(d > 0 ? d / .78 : -d / .62, 0, 1)); if (Math.abs(lag - s) > .5) lag = s;
    }
    /* a phone scrolls freely and can stop anywhere, so the metal keeps out of the way of the words by itself: as they come up it draws back and wears thin,
       and the next one grows once its own room over the next words has come into view. full: how thick it is, lift: how far it has drawn back, wordsAt: where the words begin */
    let full = 1, lift = 0, wordsAt = 1e5;
    if (phone) {
      const room = (A, B) => {   // A is the screen at the top of the window, B the one that follows
        const E = y - A.top, R = B ? B.top - y : 1e9, low = A.p.s === 'wave', wa = low ? HS * .42 : A.win * .5, wb = !B ? 1 : B.p.s === 'wave' ? HS * .82 : B.win * .8, grow = B && !B.p.bare ? 1 - smooth(clamp(R / wb, 0, 1)) : 0, keep = 1 - smooth(clamp(low ? (E - HS * .3) / (HS * .34) : E / wa, 0, 1));   // the metal under the cards lies below the words, so it can stay until the next one comes
        full = Math.max(keep, grow); lift = keep > grow ? (A.p.s === 'wave' ? 0 : -.7 * Math.max(0, E)) : B && B.p.s !== 'wave' ? .5 * Math.min(R, wb) : 0; wordsAt = mix(A.win - E, B ? B.win + R : 0, grow); return B ? clamp((E - wa) / Math.max(1, B.top - A.top - wa - wb), 0, 1) : 0; };
      if (page !== 'home') { const A = secs[0], B = secs[secs.length - 1]; room(A, B); const E = y - A.top, R = B.top - y; s = lag = E < R ? 0 : secs.length - 1; out = smooth(clamp((Math.min(Math.max(0, E), Math.max(0, R)) - .22 * HS) / (.42 * HS), 0, 1)); }
      else { let k = 0; while (k < secs.length - 1 && y >= secs[k + 1].top) k++; if (k) s = k + room(secs[k], secs[k + 1]); else { s = clamp(y / secs[1].top, 0, 1); wordsAt = secs[1].top + secs[1].win - y; } }   // from the first screen to the second the figure melts, and nothing is in its way
      const e = calm ? 1 : 1 - Math.exp(-dt * 9); thick += (full - thick) * e; back += (lift - back) * e; if (Math.abs(full - thick) < .002) thick = full; else busyAt = now;
    }
    lag = calm ? Math.round(s) : lag + (s - lag) * (1 - Math.exp(-dt * (phone ? 5.5 : 8))); if (Math.abs(s - lag) < .0004) lag = s;
    // holding, the other look, a ripple
    const wind = still.matches ? 0 : tighten(dt), TK = calm ? 0 : wind; dark += ((look ? 1 : 0) - dark) * (calm ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(dark - (look ? 1 : 0)) < .002) dark = look ? 1 : 0;
    if (!calm) T += dt * (1 + 7 * TK + Math.min(2.5, Math.abs(vy) * .5));
    let hit = null; if (hitAt != null) { const a = (now - hitAt) / 1000; if (a > 1.7) hitAt = null; else hit = [hitI, a * 2.6, hitF * .3 * Math.exp(-a * 2.1) * Math.min(1, a * 9)]; }
    // nothing has moved for a while: every second frame is enough for the slow flow. With less motion asked for, only what has changed is drawn
    if (Math.abs(vy) > .01 || TK || hit || s !== lag || (dark > 0 && dark < 1) || now - mouse.moved < 600) busyAt = now;
    if (lite && !still.matches) { if (y !== restY) { restY = y; restAt = now; } if (now - restAt < 130) return; }   // no graphics chip: the page scrolls first, and the metal is drawn once it has come to rest
    if (out === 1 || (lag === s && secs[s] && secs[s].p.bare)) { const k = [page, VW, HS, dark, step, out === 1 ? Math.round(y) : 0].join(); if (k === aside && !dirty) return; aside = k; } else aside = '';   // beside the text it flows only while the page moves, and rests while someone reads
    const key = calm ? [y, dark, lag, cards].join() : ''; if (calm ? key === was && !dirty : now - busyAt > 500 && now - drawn < 30 && !dirty) return; was = key; drawn = now; dirty = false;
    pace(gap);
    const i = Math.min(secs.length - 1, Math.floor(lag)), j = Math.min(secs.length - 1, i + 1), t = smooth(lag - i), A = secs[i].p, B = secs[j].p, o = {}; for (const n of NUM) o[n] = mix(A[n], B[n], t);
    const worn = phone ? 1 - thick : 0;
    if (out) { const R = beside(); for (const n of NUM) o[n] = mix(o[n], R[n], out); }
    const ph = (k) => k === 'wave' ? T * .22 + cards * .9 : k === 'stream' ? y / VH * 2.6 : T * .2 + y / VH, man = A.s === 'body' ? 1 - Math.min(1, t / .5) : 0, a = A.s === 'body' ? COL : shape(A.s, ph(A.s)); let Q = a;
    if (A.s === 'body') { const w = smooth(clamp((t - .2) / .7, 0, 1)); Q = curl(w, 1 - man, smooth(clamp((t - .86) / .14, 0, 1))); o.from = ROLL * w; }   // the figure sinks into a column while the column begins to curl
    else if (t > 0 && A.s === 'wave' && B.s === 'knot') Q = windUp(a, B.s, t);
    else if (t > 0) { const b = shape(B.s, ph(B.s)); for (let c = 0; c < N * 4; c++) P[c] = a[c] + (b[c] - a[c]) * t; Q = P; }
    if (out) {   // the stream runs the same way as the shape, top to top, so that the line unwinds instead of folding up
      const b = shape('stream', ph('stream')); let w = 0; for (let i = 0; i < N; i++) w += a[i * 4 + 1] * (i / (N - 1) - .5);
      for (let i = 0; i < N; i++) for (let c = 0, g = (w < 0 ? N - 1 - i : i) * 4; c < 4; c++) P[i * 4 + c] = a[i * 4 + c] + (b[g + c] - a[i * 4 + c]) * out; Q = P; }
    { const z = (N - 1) * 4, cap = A.s === 'body' && !out ? 0 : clamp((out || Math.min(t, 1 - t)) * 14, 0, 1) * clamp(Math.hypot(Q[z] - Q[0], Q[z + 1] - Q[1], Q[z + 2] - Q[2]) * 8 - .02, 0, 1); if (cap) for (let i = 0; i < 36; i++) { const f = 1 - cap * (1 - tip(i / 20, 5)); P[i * 4 + 3] *= f; P[(N - 1 - i) * 4 + 3] *= f; } }   // a ring that opens gets round ends
    if (worn) { if (Q !== P) P.set(Q); for (let i = 3; i < N * 4; i += 4) P[i] *= 1 - worn; Q = P; }
    const flow = Math.sin(Math.PI * (out || t)), free = 1 - out, inside = -off / HS;   // inside: how far a screen taller than the window has been scrolled
   
    cx += ((mouse.on ? mouse.x / VW - .5 : 0) - cx) * (1 - Math.exp(-dt * 3)); cy += ((mouse.on ? mouse.y / VH - .5 : 0) - cy) * (1 - Math.exp(-dt * 3)); const tremble = TK >= ENOUGH ? Math.sin(now * .07) * .006 : 0;
    Object.assign(o, { P: Q, t: T, dark, hit, clip: out === 1 && !phone ? line(12) - 24 : 0, body: man, empty: (man && !body) || worn > .995 || (phone && out === 1) || out === 0 && ((t === 0 && A.bare) || (t > .985 && B.bare)), x: line(o.x) / W, y: (o.y * HS + (phone ? back : 0)) / H, k: (o.k * (1 - .06 * TK) + tremble) * HS / H * (phone ? 1 : Math.min(1, VW / VH / 1.42)), bot: phone ? wordsAt - 12 : 1e5, rx: o.rx + ((calm ? 0 : .06 * Math.sin(T * .31)) + cy * .16) * free, ry: o.ry + ((calm ? 0 : .10 * Math.sin(T * .24)) + cx * .22 + inside * .7) * free + (page === 'home' ? 0 : flow * .8), rz: o.rz + flow * .12,
      a: line(o.a), b: line(o.b), amp: o.amp + .008 * flow + .025 * TK + Math.min(.015, Math.abs(vy) * .003), edge: o.edge + .02 * TK, wob: o.wob + .05 * flow + .06 * TK, bend: o.bend * (1 + Math.min(.6, Math.abs(vy) * .16)) });
    [i, j].forEach((k, n) => { const b = secs[k].over; OVW[n] = b && !phone && (n === 0 || j !== i) ? .54 * (n ? t : 1 - t) * (1 - smooth(clamp(out * 4 - 3, 0, 1))) : 0; if (b) OV.set([b[0], b[1] - y, b[2], b[3]], n * 4); }); OVW[2] = OVW[3] = .62 * (1 - out); if (phone) { OVW[2] = .8 * (1 - out); OVW[3] = 0; OV.set([VW / 2, 0, VW, 20], 8); }   // a phone: an even mist along the top edge, under the whole bar
    for (let k = 0; k < 3; k++) { const b = !phone && page !== 'home' && secs[i].near[k]; OVW[4 + k] = b ? .58 : 0; if (b) OV.set([b[0], b[1] - y, b[2], b[3]], 16 + k * 4); }
    // by day the small print under the six lies on metal too
    if (page === 'home') { const k = secs.findIndex((a) => a.note), b = k >= 0 && secs[k].note; if (b) { if (!phone && (i === k || j === k)) OVW[i === k ? 0 : 1] += .30 * (1 - o.dark) * (i === k ? 1 - t : t); OVW[4] = .80 * (1 - o.dark) * Math.max(0, 1 - Math.abs(lag - k) * 2); OV.set([b[0], b[1] - y, b[2], b[3]], 16); } } o.over = OV; o.overW = OVW;
    o.ref = mix(o.a, o.b, o.ref); draw(o); aimAt(o);
    if (page !== 'home') { const c = Math.round(VW - clamp(o.a, 0, VW)); if (c !== cut) { cut = c; html.style.setProperty('--cut', c + 'px'); } }   // the backing of the bar ends at the edge of the glass
  }
  let thick = 1, back = 0, was = '', cx = 0, cy = 0, lite = false, restY = -1, restAt = 0, aside = '', cut = -1;
  function pace(gap) {   // a slow computer gets a smaller picture, not a slower one. If that is not enough, the metal stands still and is drawn only when something has changed
    if (lite || still.matches || gap > 1200) return; slow.push(gap); const n = slow.length; if (n < 10) return; const m = slow.slice().sort((a, b) => a - b)[n >> 1]; if (n < (m > 60 ? 10 : 45)) return;
    slow.length = 0; if (m > 45 && step > 2) lite = true; else if (m > 24 && step < 3) { step = Math.min(3, step + (m > 60 ? 2 : 1)); size(W, H, q0(W, H)); }
  }
  /* where the metal is in the window, for the pointer */
  function aimAt(o) { const u = H / 2; for (let i = 0; i < 64; i++) { const z = 4.6 / (4.6 - SP[i * 4 + 2]); DOTS[i * 3] = o.x * W + SP[i * 4] * z * u; DOTS[i * 3 + 1] = o.y * H - SP[i * 4 + 1] * z * u; DOTS[i * 3 + 2] = SP[i * 4 + 3] * z * u; } }
  function under(x, y) { let k = -1, best = 1; if (aside) return -1; for (let i = 0; i < 64; i++) { const d = Math.hypot(DOTS[i * 3] - x, DOTS[i * 3 + 1] - y) - DOTS[i * 3 + 2]; if (d < best) { best = d; k = i; } } return k; }
  function ripple(x, y, f) { let k = 0, best = 1e9; for (let i = 0; i < 64; i++) { const d = Math.hypot(DOTS[i * 3] - x, DOTS[i * 3 + 1] - y); if (d < best) { best = d; k = i; } } hitI = k; hitF = f; hitAt = performance.now(); }

  /* ---------- the pointer. A click on the metal sends a ripple along it. Holding anywhere on the empty page winds it up, and letting go turns the page to its other look ---------- */
  const mouse = { x: -1e4, y: -1e4, on: false, down: false, at: 0, moved: 0, touch: false };
  // empty space: not on a control or picture, and for words only on the lines themselves, since a heading's box can stretch far past its letters
  const onLines = (el, x, y) => { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange(); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.data.trim()) continue; rg.selectNodeContents(n); for (const b of rg.getClientRects()) if (x > b.left - 6 && x < b.right + 6 && y > b.top - 4 && y < b.bottom + 4) return true; } return false; };
  const bare = (t, x, y) => { if (!t.closest) return true; if (t.closest('a,button,input,img,video,canvas:not(#metal),.live,.tv,.shot,.deck,.tip,[role=tablist],.vo-root,#leave')) return false; const w = t.closest('p,h1,h2,h3,dl,li,figcaption'); return !w || !onLines(w, x, y); };
  const HOLD = 1.5, ENOUGH = .7; let wound = 0;                                                   // the arc takes HOLD seconds and slows into its end; at ENOUGH of that time it already looks closed, so letting go counts from there
  const heldFor = () => (mouse.down ? (performance.now() - mouse.at) / 1000 : 0);
  function tighten(dt) { const h = clamp((heldFor() - .22) / HOLD, 0, 1); wound = mouse.down ? Math.max(wound, h) : Math.max(0, wound - dt * 1.6); const pr = mouse.down ? 1 - Math.pow(1 - wound, 3) : 0; arcs(pr); return wound; }
  function turnLook(x, y) { look = !look; ringText(); html.classList.toggle('dark', look); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = look ? '#0a0b0d' : '#eaebf0'; try { localStorage.setItem('ds-look', look ? 'dark' : 'light'); } catch (_) {} ripple(x, y, .42); if (still.matches) dirty = true; }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || (!e.clientX && !e.clientY)) return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; mouse.moved = performance.now(); if (ptr) { const tip = mouse.down || (under(mouse.x, mouse.y) >= 0 && bare(e.target, mouse.x, mouse.y)); if (tip !== ptrTip) { ptrTip = tip; ptr.classList.toggle('tip', tip); } } }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.on = false; }); addEventListener('scroll', () => { if (ptrTip && !mouse.down) { ptrTip = false; ptr.classList.remove('tip'); } }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.button || !e.isPrimary || !bare(e.target, e.clientX, e.clientY) || getSelection().toString()) return; if (e.pointerType === 'mouse') e.preventDefault(); mouse.x = e.clientX; mouse.y = e.clientY; mouse.down = true; mouse.at = performance.now(); mouse.touch = e.pointerType === 'touch'; });
  addEventListener('pointerup', (e) => { if (!mouse.down) return; const held = heldFor(); mouse.down = false; if (held >= HOLD * ENOUGH + .22 && !still.matches) return turnLook(e.clientX, e.clientY); if (held < .22 && Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) < 8 && !still.matches && under(e.clientX, e.clientY) >= 0) ripple(e.clientX, e.clientY, .2); });
  addEventListener('pointercancel', () => { mouse.down = false; });
  addEventListener('contextmenu', (e) => { if (mouse.down && mouse.touch) e.preventDefault(); });  // no copy menu while holding
  /* a small dot in place of the arrow (mouse only). Over the metal a ring of words says what holding does, and while holding an arc fills up. On a touch screen the arc grows around the finger */
  const ptr = matchMedia('(hover: hover) and (pointer: fine)').matches ? document.createElement('div') : null, hold = document.createElement('div'), C1 = TAU * 26, C2 = TAU * 34, onBody = (e) => { document.body ? document.body.append(e) : addEventListener('DOMContentLoaded', () => document.body.append(e)); }; let ptrTip = false, prWas = -1;
  if (ptr) {
    ptr.id = 'cur'; ptr.setAttribute('aria-hidden', 'true'); ptr.innerHTML = `<span class="ring"><svg viewBox="-40 -40 80 80"><defs><path id="cur-path" d="M0,-31a31,31 0 1,1 0,62a31,31 0 1,1 0,-62"/></defs><circle class="arc" r="26" transform="rotate(-90)" stroke-dasharray="${C1}" stroke-dashoffset="${C1}"/><g class="spin"><text><textPath href="#cur-path" textLength="181" lengthAdjust="spacing"></textPath></text><circle class="sep" r="1.4" cx="-7" cy="-33"/></g></svg></span><span class="spark"><i></i></span>`;
    const place = (e) => { if (e.pointerType === 'touch') { html.classList.remove('cur-on'); return; } ptr.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; html.classList.add('cur-on'); const t = e.target; ptr.classList.toggle('link', !!(t.closest && t.closest('a,button,[role=button],[role=tab],label,summary,select,.shot')) || !!(t.style && t.style.cursor === 'pointer')); };
    addEventListener('pointermove', place, { passive: true }); addEventListener('pointerdown', place, { passive: true }); document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) html.classList.remove('cur-on'); }); onBody(ptr); html.classList.add('cc');
  }
  hold.id = 'hold'; hold.setAttribute('aria-hidden', 'true'); hold.innerHTML = `<svg viewBox="-42 -42 84 84"><circle class="bed" r="34"/><circle class="arc" r="34" transform="rotate(-90)" stroke-dasharray="${C2}" stroke-dashoffset="${C2}"/></svg>`; onBody(hold);
  const ringText = () => { if (ptr) ptr.querySelector('textPath').textContent = look ? 'Press and hold to switch to light mode' : 'Press and hold to switch to dark mode'; };
  function arcs(pr) { if (pr === prWas) return; prWas = pr; if (ptr) ptr.querySelector('.arc').setAttribute('stroke-dashoffset', C1 * (1 - pr)); const t = pr > 0 && mouse.touch; hold.classList.toggle('on', t); if (t) hold.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`; hold.querySelector('.arc').setAttribute('stroke-dashoffset', C2 * (1 - pr)); }

  const tall = document.createElement('div'), low = document.createElement('div'); tall.style.cssText = low.style.cssText = 'position:absolute;top:0;width:1px;height:100vh;visibility:hidden;pointer-events:none'; tall.style.height = '100lvh'; low.style.height = '100svh'; document.body.append(tall, low);   // the tallest the window of a phone gets, so that the picture is not made anew when its address bar slides away
  return {
    line: (n) => line(n), phone: () => phone, measure,
    start() {
      look = html.classList.contains('dark'); dark = look ? 1 : 0; ringText(); measure(); let ok = false; try { ok = begin(document.getElementById('metal')); } catch (e) { console.warn(e); }
      if (!ok) { html.classList.add('flat'); dead = true; return; }                                  // no WebGL 2: the page shows a picture instead
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; }); cv.addEventListener('webglcontextrestored', () => { dead = false; begin(cv); size(W, H, q0(W, H)); dirty = true; });
      const chip = gl.getExtension('WEBGL_debug_renderer_info'); if (/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(chip ? chip.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) { lite = true; step = 1; }
      unpack().catch((e) => console.warn(e)); fit(); scan(); prev = performance.now(); raf = requestAnimationFrame(frame);
      new ResizeObserver(() => { fit(); scan(); }).observe(document.body); addEventListener('resize', () => { measure(); fit(); scan(); }); addEventListener('load', scan);
    },
    page() { scan(); aside = ''; lag = page === 'home' ? lag : 0; lastY = scrollY; vy = 0; if (gl && !dead) { let i = 0; if (page === 'home') { secs.forEach((e, k) => { if (scrollY >= e.top - VH / 2) i = k; }); lag = i; } } },   // a new page: read its screens again
    slide(p) { if (Math.abs(p - cards) > .001) { cards = p; busyAt = performance.now(); } },         // the row of projects moves: the wave behind it moves along
    release() { mouse.down = false; },                                                             // a swipe has begun: it is not a press and hold
    pause(why, on) { on ? holds.add(why) : holds.delete(why); dirty = true; },
    lab: { begin, size, draw, shape, unpack }
  };
})();
