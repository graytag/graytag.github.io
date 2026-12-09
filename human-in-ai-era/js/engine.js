"use strict";
/* ============================================================================================
   Engine: one 1920x1080 canvas, shots drawn as pure functions of narration time.
   S.t       — seconds since the shot's voice started (negative during the lead-in)
   S.at(k)   — start of sentence k (from voice/timings.js), S.end(k) — start of k+1
   S.e(k,d,dl) — eased 0..1 ramp starting dl seconds after sentence k, lasting d seconds
   S.p(k)    — linear progress through sentence k
   ============================================================================================ */
const $ = s => document.querySelector(s);
const W = 1920, H = 1080;
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a < 0 ? 0 : a > 1 ? 1 : +a.toFixed(4)})`;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = r => { let u = 0; for (let i = 0; i < 4; i++) u += r(); return (u - 2) / 1.15; };
// integral of a smoothstep ramp: lets a speed multiplier ramp up while position stays a pure function of time
const rampInt = (t, t0, d) => { const x = (t - t0) / d; return x <= 0 ? 0 : x >= 1 ? d * (.5 + x - 1) : d * (x * x * x - x * x * x * x / 2); };

const SANS = '"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif';
const SERIF = 'Georgia,"Palatino Linotype",serif';
const MONO = 'Consolas,"Cascadia Mono","Courier New",monospace';
const K = {
  cy: [96, 205, 255], bl: [110, 150, 235], ice: [205, 232, 255], deep: [4, 7, 13],
  am: [246, 182, 112], am2: [255, 220, 170], ember: [236, 128, 70], red: [236, 96, 86], leaf: [150, 196, 126],
  wt: [238, 240, 246], mute: [140, 150, 170], dim: [80, 90, 110], sand: [214, 188, 150], water: [120, 176, 200],
};

/* ---------------- drawing helpers ---------------- */
function fillBg(g, top, bot) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, rgba(top)); gr.addColorStop(1, rgba(bot)); g.fillStyle = gr; g.fillRect(-200, -200, W + 400, H + 400); }
function glow(g, x, y, r, c, a) { if (a <= .003 || r <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(c, a)); gr.addColorStop(.4, rgba(c, a * .35)); gr.addColorStop(1, rgba(c, 0));
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function vignette(g, a = .75) { const gr = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(-200, -200, W + 400, H + 400); }
function font(o) { return `${o.it ? 'italic ' : ''}${o.w || 300} ${o.size || 40}px ${o.serif ? SERIF : o.mono ? MONO : SANS}`; }
function txt(g, s, x, y, o = {}) { if ((o.a ?? 1) <= .003) return; g.save(); g.font = font(o); g.textAlign = o.al || 'center'; g.textBaseline = o.bl || 'alphabetic';
  if (o.ls) g.letterSpacing = o.ls + 'px'; if (o.blur) g.filter = `blur(${o.blur}px)`;
  if (o.glow) { g.shadowColor = rgba(o.glowC || o.c || K.wt, .8); g.shadowBlur = o.glow; }
  g.fillStyle = rgba(o.c || K.wt, o.a ?? 1); g.fillText(s, x, y); g.restore(); }
function line(g, x1, y1, x2, y2, c, a, w = 2) { if (a <= .003) return; g.strokeStyle = rgba(c, a); g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function circle(g, x, y, r, fill, stroke, lw = 2) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function arrowHead(g, x, y, ang, s, c, a) { g.fillStyle = rgba(c, a); g.beginPath(); g.moveTo(x + Math.cos(ang) * s, y + Math.sin(ang) * s);
  g.lineTo(x + Math.cos(ang + 2.5) * s, y + Math.sin(ang + 2.5) * s); g.lineTo(x + Math.cos(ang - 2.5) * s, y + Math.sin(ang - 2.5) * s); g.fill(); }
// partial polyline (0..1 of its length)
function polyPart(g, pts, f) { if (pts.length < 2 || f <= 0) return null; let L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(f); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); let end = pts[0];
  for (let i = 1; i < pts.length; i++) { if (rem >= seg[i - 1]) { g.lineTo(pts[i][0], pts[i][1]); rem -= seg[i - 1]; end = pts[i]; }
    else { const u = rem / seg[i - 1]; end = [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]; g.lineTo(end[0], end[1]); break; } }
  return end; }
// text -> points (cached), in 1920x1080 coordinates centred at (cx, cy)
const _tp = {};
function textPoints(str, size, step, cx, cy, o = {}) { const key = [str, size, step, cx, cy, o.w].join('|'); if (_tp[key]) return _tp[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.font = font({ size, w: o.w || 600, serif: o.serif }); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(str, cx, cy);
  const d = x.getImageData(0, 0, W, H).data, out = [];
  for (let y = 0; y < H; y += step) for (let X = 0; X < W; X += step) if (d[(y * W + X) * 4 + 3] > 128) out.push([X, y]);
  return _tp[key] = out; }
// sentence-synchronous big quote. lines: [{t, c, k, size}] — k = sentence to appear on
function quote(g, S, lines, o = {}) { const k0 = lines[0].k; const a0 = S.e(k0, 1.4); if (a0 <= 0) return 0;
  g.fillStyle = `rgba(0,0,0,${(o.dim ?? .55) * a0})`; g.fillRect(-200, -200, W + 400, H + 400);
  const lh = o.lh || 92, y0 = (o.y || H / 2) - (lines.length - 1) * lh / 2;
  lines.forEach((L, i) => { const a = S.e(L.k ?? k0, 1.6, L.dl ?? (i * .25)); if (a <= 0) return;
    txt(g, L.t, W / 2, y0 + i * lh + (1 - eo(a)) * 18, { size: L.size || o.size || 58, serif: true, it: L.it ?? true, w: 400, c: L.c || K.wt, a: a, glow: 18, glowC: L.c || K.wt }); });
  return a0; }
// small "ЧАСТЬ …" label at the start of a part
function partLabel(g, S, num, title) { const a = sm((S.t + .5) / 1.4) * (1 - sm((S.t - 7) / 1.6)); if (a <= 0) return;
  txt(g, num, 110, 128, { size: 20, w: 500, ls: 7, c: K.mute, a: a * .9, al: 'left' });
  g.fillStyle = rgba(K.mute, .5 * a); g.fillRect(110, 146, 60 * a, 2);
  txt(g, title, 110, 196, { size: 38, w: 300, c: K.wt, a, al: 'left' }); }
// sequential beats inside a shot, cross-dissolved at sentence marks: list = [[k, fn], ...]
function beats(g, S, list, fade = 1.3) { for (let i = 0; i < list.length; i++) { const [k, fn] = list[i];
  const ain = i === 0 ? 1 : S.e(k, fade), aout = i < list.length - 1 ? S.e(list[i + 1][0], fade) : 0, a = ain * (1 - aout);
  if (a > .003) { g.save(); g.globalAlpha *= a; fn(g, S, a, S.t - (i === 0 ? -9 : S.at(k))); g.restore(); } } }

// barbell seen end-on: an iron plate with a heavy dot of the bar in the centre
function plate(g, x, y, R, a = 1) { if (a <= .003) return;
  circle(g, x, y, R, rgba([52, 49, 47], a), rgba([128, 118, 108], a), Math.max(2, R * .06));
  circle(g, x, y, R * .74, null, rgba([92, 86, 80], a), Math.max(1.5, R * .03));
  circle(g, x, y, R * .3, rgba([84, 78, 72], a));
  circle(g, x, y, R * .19, rgba([214, 206, 196], a)); }

/* ---------------- pictogram human ---------------- */
// angles: limbs measured from straight down, + = forward (+x). knee rel (<0 bends back), elbow rel (>0 bends forward).
const POSE = {
  stand: { tr: 0, hd: 0, sL: -.1, eL: .12, sR: .1, eR: .12, hL: -.05, kL: 0, hR: .05, kR: 0 },
  front: { tr: 0, hd: 0, sL: -.16, eL: -.05, sR: .16, eR: .05, hL: -.07, kL: 0, hR: .07, kR: 0, fr: 1 },
  sit: { tr: .12, hd: .15, sL: .8, eL: .7, sR: .95, eR: .55, hL: 1.5, kL: -1.5, hR: 1.55, kR: -1.55 },
  slump: { tr: .3, hd: .7, sL: .3, eL: .4, sR: .35, eR: .3, hL: 1.5, kL: -1.5, hR: 1.55, kR: -1.55 },
  crouch: { tr: .95, hd: -.2, sL: .5, eL: .1, sR: .9, eR: -.1, hL: 2.1, kL: -2.55, hR: 2.25, kR: -2.6 },
  squat: { tr: .75, hd: -.3, sL: .1, eL: 0, sR: .15, eR: 0, hL: 1.7, kL: -2.1, hR: 1.8, kR: -2.15 },
  holdUp: { tr: -.05, hd: -.05, sL: .35, eL: 1.1, sR: .4, eR: 1.05, hL: -.08, kL: 0, hR: .08, kR: 0 },
  reach: { tr: .55, hd: -.2, sL: .9, eL: .2, sR: 1.35, eR: .15, hL: -.55, kL: -.35, hR: .95, kR: -.75 },
  windup: { tr: -.12, hd: -.1, sL: .7, eL: .6, sR: -2.3, eR: .7, hL: -.25, kL: -.05, hR: .35, kR: -.1 },
  release: { tr: .25, hd: -.15, sL: -.5, eL: .4, sR: 1.9, eR: .1, hL: -.4, kL: -.25, hR: .45, kR: -.15 },
  think: { tr: .05, hd: .3, sL: .5, eL: 1.6, sR: .35, eR: 2.5, hL: -.05, kL: 0, hR: .05, kR: 0 },
  bow: { tr: .28, hd: .55, sL: .05, eL: .1, sR: .1, eR: .1, hL: -.05, kL: 0, hR: .05, kR: 0 },
  lookUp: { tr: -.06, hd: -.55, sL: -.15, eL: .1, sR: .1, eR: .1, hL: -.06, kL: 0, hR: .06, kR: 0 },
  armsOut: { tr: 0, hd: 0, sL: -1.5, eL: 0, sR: 1.5, eR: 0, hL: -.12, kL: 0, hR: .12, kR: 0 },
  carry: { tr: .4, hd: .1, sL: -2.4, eL: -1.6, sR: -2.5, eR: -1.5, hL: -.2, kL: -.1, hR: .3, kR: -.3 },
  point: { tr: 0, hd: -.1, sL: -.1, eL: .1, sR: 2.1, eR: 0, hL: -.06, kL: 0, hR: .06, kR: 0 },
  plant: { tr: .35, hd: .1, sL: .4, eL: .2, sR: .9, eR: .3, hL: -.35, kL: -.2, hR: .7, kR: -.9 },
};
function lerpPose(a, b, t) { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k] ?? a[k], t); return o; }
function walkPose(ph, amt = 1) { const s = Math.sin(ph), c = Math.cos(ph);
  return { tr: .06 * amt, hd: 0, sL: .45 * s * amt, eL: .25 + .2 * amt, sR: -.45 * s * amt, eR: .25 + .2 * amt,
    hL: -.42 * s * amt, kL: -(.15 + .55 * Math.max(0, c)) * amt, hR: .42 * s * amt, kR: -(.15 + .55 * Math.max(0, -c)) * amt }; }
// draws the figure standing on (x, y); returns joint positions in canvas coords
function figure(g, x, y, h, p, o = {}) {
  const head = .072 * h * (o.child ? 1.35 : 1), torso = .3 * h * (o.child ? .85 : 1), th = .245 * h, sh = .245 * h, ua = .17 * h, fa = .16 * h;
  const dir = (a, l) => [Math.sin(a) * l, Math.cos(a) * l];
  const kneeL = dir(p.hL, th), footL = [kneeL[0] + dir(p.hL + p.kL, sh)[0], kneeL[1] + dir(p.hL + p.kL, sh)[1]];
  const kneeR = dir(p.hR, th), footR = [kneeR[0] + dir(p.hR + p.kR, sh)[0], kneeR[1] + dir(p.hR + p.kR, sh)[1]];
  const lift = Math.max(footL[1], footR[1]);
  const f = o.flip ? -1 : 1, X = v => x + f * v[0], Y = v => y + v[1] - lift;
  const hip = [0, 0], shd = [Math.sin(p.tr) * torso, -Math.cos(p.tr) * torso];
  const fr = p.fr || 0, so = .075 * h * fr, ho = .04 * h * fr;   // front view: shoulder / hip half-width
  const ha = p.tr + p.hd, hc = [shd[0] + Math.sin(ha) * (head + .035 * h), shd[1] - Math.cos(ha) * (head + .035 * h)];
  const sL = [shd[0] - so, shd[1]], sR = [shd[0] + so, shd[1]], hpL = [-ho, 0], hpR = [ho, 0];
  const elL = [sL[0] + dir(p.sL, ua)[0], sL[1] + dir(p.sL, ua)[1]], hnL = [elL[0] + dir(p.sL + p.eL, fa)[0], elL[1] + dir(p.sL + p.eL, fa)[1]];
  const elR = [sR[0] + dir(p.sR, ua)[0], sR[1] + dir(p.sR, ua)[1]], hnR = [elR[0] + dir(p.sR + p.eR, fa)[0], elR[1] + dir(p.sR + p.eR, fa)[1]];
  kneeL[0] -= ho; footL[0] -= ho; kneeR[0] += ho; footR[0] += ho;
  const c = o.c || K.am, a = o.a ?? 1, far = mixc(c, o.bg || [16, 28, 54], .38 * (1 - fr)), lw = (o.lw || .088) * h;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = lw;
  if (o.glow) { g.shadowColor = rgba(o.glowC || c, .7 * a); g.shadowBlur = o.glow; }
  const seg = (pts, col) => { g.strokeStyle = rgba(col, a); g.beginPath(); g.moveTo(X(pts[0]), Y(pts[0])); for (let i = 1; i < pts.length; i++) g.lineTo(X(pts[i]), Y(pts[i])); g.stroke(); };
  seg([hpL, kneeL, footL], far); seg([sL, elL, hnL], far);
  if (fr > .01) { g.fillStyle = rgba(c, a); g.strokeStyle = rgba(c, a); g.beginPath(); g.moveTo(X(sL), Y(sL)); g.lineTo(X(sR), Y(sR)); g.lineTo(X(hpR), Y(hpR)); g.lineTo(X(hpL), Y(hpL)); g.closePath(); g.fill(); g.stroke(); }
  else seg([hip, shd], c);
  seg([hpR, kneeR, footR], c); seg([sR, elR, hnR], c);
  g.fillStyle = rgba(c, a); g.beginPath(); g.arc(X(hc), Y(hc), head, 0, TAU); g.fill();
  g.restore();
  const P = v => [X(v), Y(v)];
  return { head: P(hc), hr: head, shoulder: P(shd), hip: P(hip), handL: P(hnL), handR: P(hnR), footL: P(footL), footR: P(footR), elbowR: P(elR) };
}

/* ---------------- canvas, camera, film grain ---------------- */
const cv = $('#cv'), G = cv.getContext('2d');
const off = document.createElement('canvas'), OG = off.getContext('2d');
let SCALE = 1, OX = 0, OY = 0, DPR = 1;
function fit() { DPR = Math.min(devicePixelRatio || 1, 2); cv.width = off.width = Math.round(innerWidth * DPR); cv.height = off.height = Math.round(innerHeight * DPR);
  SCALE = Math.min(innerWidth / W, innerHeight / H); OX = (innerWidth - W * SCALE) / 2; OY = (innerHeight - H * SCALE) / 2; }
addEventListener('resize', fit); fit();
const GRAIN = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256), r = rng(7);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; })();

/* ---------------- narration timing object ---------------- */
function makeS(i, t) { const d = (window.NARR || {})[i + 1], m = d ? d.s : [], dur = d ? d.dur : 0;
  const at = k => k < m.length ? m[k].t : (k === m.length ? dur : 1e9);
  return { i, t, dur, n: m.length, at, end: k => at(k + 1),
    e: (k, d = 1.2, dl = 0) => { const a = at(k); return a > 1e8 ? 0 : eio((t - a - dl) / d); },
    l: (k, d = 1, dl = 0) => { const a = at(k); return a > 1e8 ? 0 : clamp((t - a - dl) / d); },
    p: k => { const a = at(k); return a > 1e8 ? 0 : clamp((t - a) / Math.max(.1, at(k + 1) - a)); },
    on: k => t >= at(k), since: k => t - at(k) }; }

/* ---------------- shot rendering with cross-dissolve ---------------- */
let prev = null; const XF = 1.6;
function drawShot(ctx, i, t) { const sh = SHOTS[i]; const S = makeS(i, t);
  ctx.setTransform(DPR * SCALE, 0, 0, DPR * SCALE, DPR * OX, DPR * OY);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const z = sh.cam ? sh.cam(S) : 1 + .035 * clamp((t + 1) / (S.dur + (sh.hold ?? 3) + 2));
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  try { sh.draw(ctx, S); } catch (e) { console.error(e); }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = .045; ctx.globalCompositeOperation = 'overlay';
  const ox = (hash(Math.floor(t * 24)) * 256) | 0, oy = (hash(Math.floor(t * 24) + 9) * 256) | 0;
  ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, W, H); ctx.restore(); }
function render() { const now = performance.now() / 1000;
  G.setTransform(1, 0, 0, 1, 0, 0); G.fillStyle = '#000'; G.fillRect(0, 0, cv.width, cv.height);
  if (cur < 0) { requestAnimationFrame(render); return; }
  const t = Narr.time();
  if (prev && now - prev.at < XF) { drawShot(G, prev.i, prev.t + (now - prev.at));
    OG.setTransform(1, 0, 0, 1, 0, 0); OG.clearRect(0, 0, off.width, off.height); drawShot(OG, cur, t);
    G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = sm((now - prev.at) / XF); G.drawImage(off, 0, 0); G.globalAlpha = 1; }
  else { prev = null; drawShot(G, cur, t); }
  requestAnimationFrame(render); }

/* ---------------- ambient music (Web Audio, generated live) ---------------- */
const Music = {
  ctx: null, on: false, vol: .55, lvl: .3, ducked: false, md: 'cold',
  mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  MOODS: {
    // A minor 9 – Fmaj7#11 – Cmaj7/G – Em9 : cool, wide, a little uneasy
    cold: { chords: [[45, 57, 60, 64, 67, 71], [41, 53, 57, 59, 64, 69], [43, 55, 60, 64, 67, 71], [40, 52, 55, 59, 62, 66]], bells: [76, 79, 81, 83, 84, 88], wave: 'sawtooth', cut: 520 },
    void: { chords: [[45, 57, 64, 71], [45, 57, 64, 69]], bells: [81, 88], wave: 'sine', cut: 380 },
    // Fmaj9 – Dm9 – B♭maj7 – Gm9/C : warm and open
    warm: { chords: [[41, 53, 57, 60, 64, 67], [38, 50, 57, 60, 64, 69], [46, 53, 57, 62, 64, 69], [36, 55, 58, 62, 65, 69]], bells: [72, 74, 77, 79, 81, 84, 86, 89], wave: 'triangle', cut: 700 },
    dawn: { chords: [[41, 53, 57, 60, 64, 67, 72], [43, 55, 59, 62, 67, 71], [45, 52, 57, 60, 64, 71], [38, 50, 57, 62, 65, 69, 72]], bells: [72, 74, 76, 79, 81, 84, 86, 88], wave: 'triangle', cut: 900 },
  },
  init() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3;
    this.master.connect(comp); comp.connect(ctx.destination);
    const rev = this.rev = ctx.createConvolver(); rev.buffer = this.impulse(7);
    const wet = ctx.createGain(); wet.gain.value = .9; rev.connect(wet); wet.connect(this.master);
    this.dry = ctx.createGain(); this.dry.gain.value = .35; this.dry.connect(this.master);
    const lp = this.lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = .7;
    lp.connect(this.dry); lp.connect(rev);
    const lfo = ctx.createOscillator(); lfo.frequency.value = .04; const lg = ctx.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    this.bells = ctx.createGain(); this.bells.connect(rev); const bd = ctx.createGain(); bd.gain.value = .3; this.bells.connect(bd); bd.connect(this.dry);
    this.drone = ctx.createGain(); this.drone.gain.value = .05; this.drone.connect(lp);
    this.droneO = ctx.createOscillator(); this.droneO.type = 'sine'; this.droneO.frequency.value = this.mtof(33); this.droneO.connect(this.drone); this.droneO.start();
    const nb = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = .6;
    const ng = ctx.createGain(); ng.gain.value = .007; ns.connect(nf); nf.connect(ng); ng.connect(rev); ns.start();
    const nl = ctx.createOscillator(); nl.frequency.value = .025; const nlg = ctx.createGain(); nlg.gain.value = 400; nl.connect(nlg); nlg.connect(nf.frequency); nl.start();
    this.ci = 0; this.nextChord = ctx.currentTime + .2; this.nextBell = ctx.currentTime + 4; this.nextArp = ctx.currentTime + 1; this.ai = 0;
    setInterval(() => this.tick(), 150);
  },
  impulse(sec) { const ctx = this.ctx, len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } return b; },
  M() { return this.MOODS[this.md] || this.MOODS.cold; },
  tick() { if (!this.ctx) return; const now = this.ctx.currentTime, L = this.lvl, M = this.M();
    if (now + 1 > this.nextChord) { this.pad(M.chords[this.ci % M.chords.length], this.nextChord, 15, M); this.ci++; this.nextChord += 11; }
    if (now + .5 > this.nextBell) { this.bell(this.nextBell, M); this.nextBell += (2.5 + Math.random() * 5) * (1.3 - L * .6) * (this.md === 'void' ? 1.8 : 1); }
    const arp = this.md === 'cold' ? .38 : .5;
    if (L > arp) { while (now + .5 > this.nextArp) { const ch = M.chords[(this.ci + 3) % M.chords.length], seq = [ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[5] + 12, ch[4] + 12, ch[3] + 12];
        this.pluck(this.mtof(seq[this.ai % seq.length]), this.nextArp, (L - arp) * (this.md === 'cold' ? .05 : .06)); this.ai++;
        this.nextArp += this.md === 'cold' ? (L > .6 ? .16 : .24) : (L > .75 ? .3 : .42); } }
    else this.nextArp = now + .5; },
  pad(notes, t0, dur, M) { const ctx = this.ctx;
    notes.forEach((m, idx) => { const f = this.mtof(m), g = ctx.createGain(), lvl = idx === 0 ? .05 : (idx >= 6 ? .012 : .024);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(lvl, t0 + 4.5); g.gain.setValueAtTime(lvl, t0 + dur - 5.5); g.gain.linearRampToValueAtTime(0, t0 + dur);
      const pan = ctx.createStereoPanner(); pan.pan.value = (Math.random() * 2 - 1) * .6; g.connect(pan); pan.connect(this.lp);
      (idx === 0 ? [0] : [-6, 6]).forEach(cents => { const o = ctx.createOscillator(); o.type = idx === 0 ? 'triangle' : M.wave; o.frequency.value = f; o.detune.value = cents; o.connect(g); o.start(t0); o.stop(t0 + dur + .2); }); }); },
  bell(t0, M) { const ctx = this.ctx, f = this.mtof(M.bells[(Math.random() * M.bells.length) | 0]);
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.04, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + 6);
    const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.6 - .8; g.connect(pan); pan.connect(this.bells);
    [[1, 1], [2.76, .22], [5.4, .07]].forEach(([r, a]) => { const o = ctx.createOscillator(); o.frequency.value = f * r; const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + 6.2); }); },
  pluck(f, t0, a) { const ctx = this.ctx, g = ctx.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(a, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + (this.md === 'cold' ? .7 : 1.6));
    const o = ctx.createOscillator(); o.type = this.md === 'cold' ? 'square' : 'triangle'; o.frequency.value = f; const lp = ctx.createBiquadFilter(); lp.frequency.value = 2400;
    o.connect(lp); lp.connect(g); g.connect(this.bells); o.start(t0); o.stop(t0 + 1.7); },
  target() { return this.on ? this.vol * (this.ducked ? .5 : 1) * (.7 + .4 * this.lvl) * (this.md === 'void' ? .55 : 1) : 0; },
  apply(tc) { if (!this.ctx) return; const now = this.ctx.currentTime; this.master.gain.cancelScheduledValues(now); this.master.gain.setTargetAtTime(this.target(), now, tc);
    this.lp.frequency.setTargetAtTime(this.M().cut + 1500 * this.lvl, now, 3); },
  level(v) { this.lvl = v; this.apply(2.5); },
  mood(m) { if (!m || m === this.md) return; this.md = m; this.apply(3); },
  duck(d) { if (this.ducked === d) return; this.ducked = d; this.apply(d ? .8 : 2); },
  start() { if (!this.ctx) this.init(); if (!this.ctx) return; this.ctx.resume(); this.on = true; this.apply(2.5); ui.icons(); },
  stop() { if (!this.ctx) return; this.on = false; this.apply(.6); ui.icons(); },
  toggle() { this.on ? this.stop() : this.start(); },
  volume(d) { this.vol = Math.min(1, Math.max(.05, this.vol + d)); this.apply(.3); ui.toast('Громкость музыки ' + Math.round(this.vol * 100) + ' %'); }
};

/* ---------------- narration, captions, navigation ---------------- */
let slides = [], SC = [], cur = -1, started = false;
const ui = {
  icons() { $('#music').classList.toggle('on', Music.on); $('#voice').classList.toggle('on', Narr.on); $('#captions').classList.toggle('on', Cap.on); },
  toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(ui._t); ui._t = setTimeout(() => t.classList.remove('show'), 1500); }
};
const Cap = { on: false, set(txt) { const c = $('#cap'); c.textContent = txt || ''; c.classList.toggle('show', this.on && !!txt); },
  toggle() { this.on = !this.on; this.set($('#cap').textContent); ui.icons(); ui.toast(this.on ? 'Субтитры включены' : 'Субтитры выключены'); } };
const Narr = {
  el: new Audio(), on: true, paused: false, i: -1, k: -1, d: null, vt: 0, started: false, done: false, mode: 'virtual',
  load(i) { this.i = i; this.k = -1; this.done = false; this.started = false; this.vt = -1.0;
    this.el.pause(); this.d = (window.NARR || {})[i + 1] || null; Music.duck(false); Cap.set('');
    this.mode = this.on && this.d ? 'audio' : 'virtual';
    if (this.mode === 'audio') { this.el.src = 'voice/' + String(i + 1).padStart(2, '0') + '.mp3'; this.el.load(); } },
  time() { return this.mode === 'audio' && this.started ? this.el.currentTime : this.vt; },
  tick(dt) { if (cur < 0 || this.paused) return;
    if (this.mode === 'audio' && !this.started) { this.vt += dt; if (this.vt >= 0) { this.started = true;
        this.el.play().then(() => Music.duck(true)).catch(() => { this.mode = 'virtual'; this.vt = 0; }); } }
    else if (this.mode === 'virtual') this.vt += dt;
    const t = this.time(), marks = this.d ? this.d.s : [];
    while (this.k + 1 < marks.length && marks[this.k + 1].t <= t + .05) { this.k++; Cap.set(marks[this.k].text); }
    const dur = this.d ? this.d.dur : 0;
    const ended = this.mode === 'audio' ? (this.started && this.el.ended) : t >= dur;
    if (ended && !this.done) { this.done = true; Music.duck(false); setTimeout(() => { if (Narr.i === cur && Narr.done) Cap.set(''); }, 1200); Auto.after(SC[cur].hold ?? 3); } },
  pause() { this.paused = true; this.el.pause(); Music.duck(false); Auto.cancel(); },
  resume() { this.paused = false; if (this.mode === 'audio' && this.started && !this.el.ended) this.el.play().then(() => Music.duck(true)).catch(() => {});
    if (this.done) Auto.after(1.2); },
  toggle() { this.on = !this.on; ui.icons(); ui.toast(this.on ? 'Голос включён' : 'Голос выключен');
    if (!this.on && this.mode === 'audio') { const t = this.time(); this.el.pause(); this.mode = 'virtual'; this.vt = t; Music.duck(false); }
    else if (this.on && this.d && !this.done && this.mode === 'virtual') { const t = Math.max(0, this.vt); this.mode = 'audio'; this.started = true;
      this.el.src = 'voice/' + String(this.i + 1).padStart(2, '0') + '.mp3'; this.el.currentTime = t; if (!this.paused) this.el.play().then(() => Music.duck(true)).catch(() => {}); } }
};
Narr.el.addEventListener('error', () => { if (Narr.mode === 'audio') { Narr.mode = 'virtual'; Narr.vt = Math.max(0, Narr.vt); } });
const Auto = { on: true, t: null,
  after(sec) { clearTimeout(this.t); if (!this.on || Narr.paused || cur >= slides.length - 1) return; this.t = setTimeout(() => go(cur + 1), sec * 1000); },
  cancel() { clearTimeout(this.t); },
  toggle() { this.on = !this.on; ui.toast(this.on ? 'Автопоказ включён' : 'Автопоказ выключен'); if (this.on && Narr.done) this.after(1.5); else if (!this.on) this.cancel(); } };
function go(n, cut) {
  n = Math.max(0, Math.min(slides.length - 1, n)); if (n === cur) return;
  Auto.cancel();
  if (cur >= 0 && !cut) prev = { i: cur, t: Narr.time(), at: performance.now() / 1000 }; else prev = null;
  cur = n;
  const sc = SC[n]; Music.level(sc.mus ?? .4); Music.mood(sc.mood);
  if (Narr.paused) Narr.paused = false;
  Narr.load(n);
  $('#bar').style.width = ((n + 1) / slides.length * 100) + '%';
  $('#pageno').textContent = String(n + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
  history.replaceState(null, '', '#' + (n + 1));
}
// debug / preview: freeze shot n (0-based) at voice time t
function preview(n, t) { go(n, true); Narr.on = false; Narr.mode = 'virtual'; Narr.vt = t; Narr.paused = true; prev = null; }
const next = () => go(cur + 1), prevShot = () => go(cur - 1);
function togglePause() { if (Narr.paused) { Narr.resume(); ui.toast('▶'); } else { Narr.pause(); ui.toast('Пауза'); } }
function begin() { if (started) return; started = true;
  $('#start').classList.add('hide'); Music.start();
  try { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  const q = new URLSearchParams(location.search);
  if (q.get('auto') === '0') Auto.on = false;
  if (q.get('voice') === '0') Narr.on = false;
  if (q.get('cc') === '1') Cap.on = true;
  ui.icons();
  const h = parseInt(location.hash.slice(1)); go(isNaN(h) ? 0 : h - 1, true); }
function boot() {
  slides = SC = SHOTS;
  (() => { let last = performance.now(); const loop = now => { Narr.tick(Math.min(.1, (now - last) / 1000)); last = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop); })();
  requestAnimationFrame(render);
  addEventListener('keydown', e => {
    if (!started) { if (['Enter', 'Space', 'ArrowRight', 'PageDown', 'KeyF'].includes(e.code)) { e.preventDefault(); begin(); } return; }
    switch (e.code) {
      case 'ArrowRight': case 'PageDown': case 'Enter': case 'ArrowDown': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': case 'ArrowUp': e.preventDefault(); prevShot(); break;
      case 'Space': e.preventDefault(); togglePause(); break;
      case 'Home': go(0); break; case 'End': go(slides.length - 1); break;
      case 'KeyF': if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); break;
      case 'KeyM': Music.toggle(); ui.toast(Music.on ? 'Музыка включена' : 'Музыка выключена'); break;
      case 'KeyV': Narr.toggle(); break;
      case 'KeyC': Cap.toggle(); break;
      case 'KeyA': Auto.toggle(); break;
      case 'Equal': case 'NumpadAdd': Music.volume(+.1); break;
      case 'Minus': case 'NumpadSubtract': Music.volume(-.1); break;
    }
  });
  $('#start').addEventListener('click', begin);
  $('#music').addEventListener('click', e => { e.stopPropagation(); Music.toggle(); });
  $('#voice').addEventListener('click', e => { e.stopPropagation(); Narr.toggle(); });
  $('#captions').addEventListener('click', e => { e.stopPropagation(); Cap.toggle(); });
  addEventListener('click', e => { if (started && !e.target.closest('#start, #icons')) next(); });
  addEventListener('contextmenu', e => { if (started) { e.preventDefault(); prevShot(); } });
}
