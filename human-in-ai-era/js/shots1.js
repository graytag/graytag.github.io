"use strict";
/* ===================== Part I: the territory where machines lead ===================== */

/* --- shared: the machine as a sphere of points --- */
const SPHERE = (() => { const N = 640, P = [];
  for (let k = 0; k < N; k++) { const y = 1 - 2 * (k + .5) / N, r = Math.sqrt(1 - y * y), ph = k * 2.39996; P.push([Math.cos(ph) * r, y, Math.sin(ph) * r]); }
  const E = []; for (let i = 0; i < N; i++) { const d = []; for (let j = 0; j < N; j++) if (j !== i) { const a = P[i], b = P[j]; d.push([(a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, j]); }
    d.sort((a, b) => a[0] - b[0]); for (let q = 0; q < 3; q++) if (d[q][1] > i) E.push([i, d[q][1]]); }
  return { P, E }; })();
function drawSphere(g, cx, cy, R, t, a, o = {}) { if (a <= .003) return;
  const ay = t * (o.spin ?? .12), ax = .35, cyA = Math.cos(ay), syA = Math.sin(ay), cxA = Math.cos(ax), sxA = Math.sin(ax);
  const col = o.c || K.cy, Q = SPHERE.P.map(([x, y, z]) => { let X = x * cyA + z * syA, Z = -x * syA + z * cyA; const Y = y * cxA - Z * sxA; Z = y * sxA + Z * cxA;
    const br = o.breathe ? 1 + .02 * Math.sin(t * 1.3 + x * 3) : 1; return [cx + X * R * br, cy + Y * R * br, (Z + 1) / 2]; });
  glow(g, cx, cy, R * 1.9, col, .16 * a * (o.glow ?? 1));
  g.lineWidth = 1.2;
  for (const [i, j] of SPHERE.E) { const p = Q[i], q = Q[j], d = Math.min(p[2], q[2]); g.strokeStyle = rgba(col, a * (.05 + .3 * d)); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
  for (let i = 0; i < Q.length; i++) { const [x, y, d] = Q[i]; const tw = .7 + .3 * Math.sin(t * 2 + i); g.fillStyle = rgba(mixc(col, K.wt, d * .5), a * (.2 + .8 * d) * tw);
    g.fillRect(x - 1 - d * 1.2, y - 1 - d * 1.2, 2 + d * 2.4, 2 + d * 2.4); }
  // travelling pulses on edges
  const n = o.pulses ?? 40; g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < n; k++) { const e = SPHERE.E[(k * 37 + Math.floor(t * .7 + hash(k) * 9) * 53) % SPHERE.E.length], u = (t * .9 + hash(k * 3)) % 1, p = Q[e[0]], q = Q[e[1]];
    glow(g, lerp(p[0], q[0], u), lerp(p[1], q[1], u), 9, K.ice, a * .7 * Math.min(p[2], q[2])); }
  g.globalCompositeOperation = 'source-over'; }

/* --- glyph rows (machine text streams) --- */
const GLYPHS = 'λ∑∫∂∞≈≠→⇒∀∃∈⊂{}[]()<>=+−×÷/01ψφΩπ#;:abcdefxyzабвгдеёжзиклмнопрстуфхцчшщэюя0123456789';
function makeRows(seed, n, y0, y1) { const r = rng(seed), rows = [];
  for (let i = 0; i < n; i++) { const z = Math.pow(r(), 1.5); let s = ''; for (let q = 0; q < 380; q++) s += r() < .16 ? ' ' : GLYPHS[(r() * GLYPHS.length) | 0];
    rows.push({ y: lerp(y0, y1, r()), z, size: 11 + z * 22, v: (18 + 110 * z) * (r() < .5 ? -1 : 1), s, ph: r() * 4000, ord: r() }); }
  return rows.sort((a, b) => a.z - b.z); }
function drawRows(g, rows, tau, vis, o = {}) { g.textBaseline = 'middle';
  for (const R of rows) { const a = (.1 + .5 * R.z) * clamp((vis - R.ord) * 6) * (o.a ?? 1); if (a <= .004) continue;
    g.font = `${R.size.toFixed(1)}px ${MONO}`; const sw = R.s.length * R.size * .55;
    const y = o.ymap ? o.ymap(R.y) : R.y; const x0 = (((R.ph + tau * R.v) % sw) + sw) % sw;
    const col = mixc(K.bl, K.cy, R.z);
    const blur = o.blur || 0;
    for (let b = 0; b <= (blur > .5 ? 3 : 0); b++) { const dx = -Math.sign(R.v) * b * blur * R.z * 14; g.fillStyle = rgba(col, a * (b ? .28 : 1));
      g.fillText(R.s, x0 - sw + dx, y); g.fillText(R.s, x0 + dx, y); } } }

/* ================= 1. Intellectual challenge (cold open) ================= */
const SH_OPEN = (() => {
  const rows = makeRows(3, 54, 70, 600);
  const r = rng(5), WORD = textPoints('ИНТЕЛЛЕКТ', 220, 9, 960, 360, { w: 700 });
  const wsrc = WORD.map(() => [r() * W, r() * 640, (GLYPHS[(r() * GLYPHS.length) | 0])]);
  const PAN = ['программы', 'документы', 'переводы', 'гипотезы', 'концепции', 'дискуссии'];
  const pp = [.06, .18, .3, .44, .58, .72];
  function panel(g, i, x, y, a) { const w = 250, h = 158; g.save(); g.translate(x, y);
    g.fillStyle = rgba([8, 20, 34], .75 * a); rrect(g, -w / 2, -h / 2, w, h, 12); g.fill(); g.strokeStyle = rgba(K.cy, .55 * a); g.lineWidth = 1.5; g.stroke();
    const L = (x1, y1, len, c = K.cy, al = .6) => { g.fillStyle = rgba(c, al * a); g.fillRect(-w / 2 + x1, -h / 2 + y1, len, 6); };
    g.textBaseline = 'alphabetic';
    if (i === 0) { const code = ['def solve(task):', '  plan = think(task)', '  for step in plan:', '    run(step)', '  return result'];
      code.forEach((s, j) => txt(g, s, -w / 2 + 16, -h / 2 + 30 + j * 25, { mono: true, size: 17, w: 400, c: j === 0 ? K.ice : K.cy, a: a * .9, al: 'left' })); }
    if (i === 1) { for (let j = 0; j < 7; j++) L(18, 22 + j * 18, j === 2 ? 150 : 200 - (j * 37 % 70), j === 2 ? K.am : K.cy, j === 2 ? .7 : .35); }
    if (i === 2) { ['мир', 'world', 'monde', 'Welt'].forEach((s, j) => txt(g, s, 0, -h / 2 + 40 + j * 32, { serif: true, it: j > 0, size: 26, w: 400, c: j ? K.cy : K.ice, a: a * (1 - j * .18) })); }
    if (i === 3) { txt(g, 'H₁:  y ∝ x²', 0, -10, { serif: true, it: true, size: 34, w: 400, c: K.ice, a }); txt(g, 'p < 0.01 ?', 0, 34, { mono: true, size: 20, w: 400, c: K.cy, a: a * .7 }); }
    if (i === 4) { g.strokeStyle = rgba(K.cy, .7 * a); g.lineWidth = 2; for (let q = 0; q < 3; q++) { g.beginPath(); g.ellipse(0, 6, 70, 24, q * 1.05, 0, TAU); g.stroke(); }
      circle(g, 0, 6, 9, rgba(K.ice, a)); }
    if (i === 5) { g.fillStyle = rgba(K.cy, .25 * a); rrect(g, -100, -52, 130, 40, 12); g.fill(); g.fillStyle = rgba(K.bl, .3 * a); rrect(g, -30, 2, 130, 40, 12); g.fill();
      L(40, 40, 90, K.ice, .6); L(110, 94, 90, K.ice, .6); }
    g.restore();
    txt(g, PAN[i], x, y + h / 2 + 34, { size: 21, w: 400, ls: 3, c: K.cy, a: a * .8 }); }
  return { name: 'open', mus: .32, mood: 'cold', hold: 1.5,
    draw(g, S) { const t = S.t;
      fillBg(g, [2, 5, 11], [6, 12, 22]);
      const fast = 4 * rampInt(t, S.at(3), 2.5), tau = t + fast, spd = 1 + 4 * sm((t - S.at(3)) / 2.5);
      const gone = S.e(4, 3.5), sph = S.e(4, 3, 1.5), big = S.e(5, 2.5);
      // perspective floor
      const fa = .5 * sm((t + 1) / 6) * (1 - .6 * gone), HY = 650;
      if (fa > 0) { g.lineWidth = 1;
        for (let i = -24; i <= 24; i++) line(g, 960 + i * 14, HY, 960 + i * 300, H + 40, K.cy, fa * .22 * (1 - Math.abs(i) / 26));
        for (let j = 0; j < 18; j++) { const u = ((j / 18 + tau * .035) % 1), y = HY + (H + 40 - HY) * u * u * u; line(g, 0, y, W, y, K.cy, fa * .35 * u); } }
      glow(g, 960, HY, 900, K.bl, .07 + .05 * spd / 5);
      // glyph streams: density grows with the narration, then they are drawn into the new mind
      const vis = clamp(sm((t + 1) / 10) * .35 + S.e(1, 6) * .35 + S.e(2, 5) * .3);
      const ymap = y => lerp(y, 380 + (y - 380) * .05, eio(gone));
      drawRows(g, rows, tau, vis, { a: (1 - gone * .95) * (1 - .45 * S.e(2, 1.5) * (1 - S.e(3, 1.5))), blur: spd - 1, ymap });
      // "not strength, not speed, not calculation"
      [['сила', 560, .40], ['скорость', 960, .60], ['вычисления', 1360, .82]].forEach(([w, x, p], i) => {
        const a = sm((S.p(0) - p) * 8 + (S.on(1) ? 1 : 0)) * (1 - S.e(1, 1.5, 1.2)); if (a <= 0) return;
        txt(g, w, x, 470, { size: 44, w: 300, c: K.mute, a: a * .9 });
        const st = clamp((S.t - S.at(0) - p * (S.at(1) - S.at(0)) - .7) / .5); g.fillStyle = rgba(K.mute, a * .9); g.fillRect(x - 90, 455, 180 * st, 2); });
      // the word INTELLIGENCE assembles from glyphs
      const wa = S.l(1, 3, 3.2), wd = S.e(2, 1.8);
      if (wa > 0 && wd < 1) { g.font = `13px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let i = 0; i < WORD.length; i++) { const u = eio(clamp(wa * 1.4 - hash(i) * .4)), [sx, sy, ch] = wsrc[i];
          let x = lerp(sx, WORD[i][0], u), y = lerp(sy, WORD[i][1], u); if (wd > 0) { const ang = hash(i + 7) * TAU; x += Math.cos(ang) * wd * 900; y += Math.sin(ang) * wd * 500; }
          g.fillStyle = rgba(u > .98 ? K.ice : K.cy, (.25 + .75 * u) * (1 - wd)); g.fillText(ch, x, y); }
        glow(g, 960, 360, 700, K.cy, .12 * sm(wa * 1.5) * (1 - wd)); }
      // panels: what the models do
      const fly = S.e(3, 1.6);
      for (let i = 0; i < 6; i++) { const a = sm((S.p(2) - pp[i]) * 7 + (S.on(3) ? 1 : 0)) * (1 - fly); if (a <= 0) continue;
        const ox = (i - 2.5) * 292, x = 960 + ox * (1 + fly * 1.5), y = 330 + Math.abs(i - 2.5) ** 2 * 16 - fly * 120;
        g.save(); g.translate(x, y); const sc = (.92 + .08 * a) * (1 + fly * .8); g.scale(sc, sc); panel(g, i, 0, 0, a); g.restore(); }
      // the new form of knowledge processing
      if (sph > 0) drawSphere(g, 960, 380, lerp(80, 250, eio(sph)) + 60 * eio(big), t, sph, { glow: 1 + big, pulses: 30 + 50 * big });
      // the human: small, warm, alone
      const fy = 985, fh = 150;
      glow(g, 960, fy - 70, 260, K.am, .18); g.fillStyle = 'rgba(246,182,112,.08)'; g.beginPath(); g.ellipse(960, fy + 4, 90, 12, 0, 0, TAU); g.fill();
      figure(g, 960, fy, fh, { ...POSE.front, hd: -.25 * S.e(4, 3) }, { c: K.am, glow: 14, bg: [6, 12, 22], a: sm((t + 1) / 2) });
      vignette(g, .8);
    } };
})();

/* ================= 2. Title ================= */
const SH_TITLE = { name: 'title', mus: .55, mood: 'cold', hold: 8.5,
  draw(g, S) { const t = S.t + 1;
    fillBg(g, [2, 5, 11], [6, 12, 22]);
    drawSphere(g, 960, 380 - t * 4, 310 + t * 3, S.t + 42, .55 - .25 * sm(t / 4), { glow: .8, pulses: 40 });
    g.fillStyle = 'rgba(2,5,11,.35)'; g.fillRect(0, 0, W, H);
    const a1 = sm((t - .6) / 1.6), a2 = sm((t - 1.6) / 1.6), a3 = sm((t - 3.4) / 1.8);
    txt(g, 'ЧЕЛОВЕК', 960, 520 + (1 - eo(a1)) * 20, { size: 132, w: 200, ls: 34 - 10 * a1, c: K.am, a: a1, glow: 30 });
    txt(g, 'в эпоху искусственного интеллекта', 960, 600, { size: 50, w: 300, ls: 2, c: K.wt, a: a2 });
    g.fillStyle = rgba(K.mute, .5 * a3); g.fillRect(960 - 60 * a3, 660, 120 * a3, 1.5);
    txt(g, 'Что мы можем противопоставить большим языковым моделям?', 960, 720, { serif: true, it: true, size: 32, w: 400, c: K.mute, a: a3 });
    figure(g, 960, 985, 150, { ...POSE.front, hd: -.2 }, { c: K.am, glow: 14, bg: [6, 12, 22], a: .9 });
    vignette(g, .85); } };

/* ================= 3. Scale of knowledge: library -> galaxy ================= */
const SH_LIBRARY = (() => {
  const r = rng(21), B = [];
  const CEN = [[600, 340], [1010, 250], [1430, 360], [790, 690], [1290, 690]];
  const CN = ['математика', 'медицина', 'история', 'философия', 'программирование'];
  const CC = [[96, 205, 255], [110, 225, 200], [150, 160, 245], [196, 170, 255], [90, 160, 255]];
  const BOOKC = [[70, 86, 112], [84, 104, 130], [104, 98, 120], [66, 108, 118], [112, 104, 96], [92, 96, 104]];
  for (let s = 0; s < 9; s++) { let x = 70; const y = 170 + s * 100;
    while (x < 1850) { const w = 9 + r() * 14, h = 56 + r() * 30, c = (r() * 5) | 0;
      const nx = CEN[c][0] + gauss(r) * 120, ny = CEN[c][1] + gauss(r) * 85;
      B.push({ x, y, w, h, c, nx, ny, col: BOOKC[(r() * BOOKC.length) | 0], st: x / 1900 * .6 + r() * .25 }); x += w + 2 + (r() < .05 ? 14 : 0); } }
  const byC = [0, 1, 2, 3, 4].map(c => B.map((b, i) => [b, i]).filter(([b]) => b.c === c).map(([, i]) => i));
  const LINKS = []; byC.forEach(ids => ids.forEach(i => { const d = ids.filter(j => j !== i).map(j => [(B[i].nx - B[j].nx) ** 2 + (B[i].ny - B[j].ny) ** 2, j]).sort((a, b) => a[0] - b[0]);
    for (let q = 0; q < 2; q++) if (d[q] && d[q][1] > i) LINKS.push([i, d[q][1]]); }));
  const ARCS = []; for (let k = 0; k < 80; k++) { const a = (r() * B.length) | 0; let b = (r() * B.length) | 0; while (B[b].c === B[a].c) b = (r() * B.length) | 0; ARCS.push([a, b, r()]); }
  const PH = []; for (let k = 0; k < 18; k++) { const x = 380 + r() * 1200, y = 180 + r() * 650; PH.push({ x, y, l: [(r() * B.length) | 0, (r() * B.length) | 0], d: r() }); }
  const HALO = []; for (let k = 0; k < 4200; k++) { const ang = r() * TAU, rad = 470 + Math.pow(r(), .8) * 1500; HALO.push([960 + Math.cos(ang) * rad * 1.3, 500 + Math.sin(ang) * rad * .8, r()]); }
  // the human's single field: nodes of cluster 0 nearest to the entry point
  const mine = byC[0].slice().sort((i, j) => (B[i].nx - 380) ** 2 + (B[i].ny - 520) ** 2 - (B[j].nx - 380) ** 2 - (B[j].ny - 520) ** 2);
  return { name: 'library', mus: .4, mood: 'cold', hold: 2.5,
    cam: S => lerp(1.32, 1, eio((S.t + 1) / 8)),
    draw(g, S) { const t = S.t;
      fillBg(g, [3, 6, 12], [7, 12, 22]);
      partLabel(g, S, 'ЧАСТЬ I', 'Территория превосходства машин');
      const m = S.l(0, 4.2, 2.4), zo = S.e(6, 5), br = S.e(8, 4);
      // shelves
      if (m < 1) for (let s = 0; s < 9; s++) { g.fillStyle = rgba([60, 70, 90], .8 * (1 - sm(m * 2))); g.fillRect(50, 172 + s * 100, 1820, 4); }
      g.save(); g.translate(960, 500); const gz = lerp(1, .64, zo); g.scale(gz, gz); g.rotate(br * .05); g.translate(-960, -500);
      // halo of everything else written
      if (zo > 0) for (const [x, y, q] of HALO) { g.fillStyle = rgba(mixc(K.bl, K.cy, q), zo * (.2 + .5 * q) * (1 + br)); g.fillRect(x, y, 2 + q * 2.5, 2 + q * 2.5); }
      const node = i => { const b = B[i], u = eio(clamp(m * 1.6 - b.st)); return [lerp(b.x + b.w / 2, b.nx, u), lerp(b.y - b.h / 2, b.ny, u), u]; };
      // links inside disciplines
      if (m > .3) { g.lineWidth = 1; for (const [i, j] of LINKS) { const p = node(i), q = node(j); const a = Math.min(p[2], q[2]); if (a < .5) continue;
          g.strokeStyle = rgba(CC[B[i].c], (a - .5) * .5 * (1 + br)); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } }
      // cross-discipline arcs
      const ar = S.l(3, 4.5);
      if (ar > 0) { g.lineWidth = 1.4; ARCS.forEach(([i, j, q], k) => { const f = clamp(ar * 1.6 - q * .6); if (f <= 0) return; const p1 = node(i), p2 = node(j);
          const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, cx = lerp(mx, 960, .45), cy = lerp(my, 480, .45) - 60;
          const pts = []; for (let u = 0; u <= 1.001; u += .05) pts.push([(1 - u) ** 2 * p1[0] + 2 * (1 - u) * u * cx + u * u * p2[0], (1 - u) ** 2 * p1[1] + 2 * (1 - u) * u * cy + u * u * p2[1]]);
          g.strokeStyle = rgba(K.ice, .22 * (1 + br)); polyPart(g, pts, f); g.stroke();
          if (f >= 1) { const u = (t * .35 + q) % 1, P = pts[Math.floor(u * (pts.length - 1))]; glow(g, P[0], P[1], 10, K.ice, .6); } }); }
      // books -> nodes
      const lit = S.on(1) ? Math.floor(clamp((t - S.at(1) - 1.5) / 30) * 26) : 0;
      for (let i = 0; i < B.length; i++) { const b = B[i], u = eio(clamp(m * 1.6 - b.st));
        const x = lerp(b.x, b.nx - 2.5, u), y = lerp(b.y - b.h, b.ny - 2.5, u), w = lerp(b.w, 5, u), h = lerp(b.h, 5, u);
        let c = mixc(b.col, CC[b.c], u); let a = lerp(.95, .85, u) * (1 + br * .3);
        if (S.on(4)) { const f = hash(i * 13); if (f < .05) { const fl = .5 + .5 * Math.sin(t * 9 + i); c = mixc(c, K.red, S.e(4, 2, 1) * fl); } }
        g.fillStyle = rgba(c, a); g.fillRect(x, y, w, h); }
      // human: decades for one field
      if (lit > 0) for (let q = 0; q < lit && q < mine.length; q++) { const [x, y] = node(mine[q]); glow(g, x, y, 14, K.am, .55); circle(g, x, y, 3.5, rgba(K.am, 1)); }
      // phantom knowledge (confident errors)
      const pa = S.e(4, 2, 1.5);
      if (pa > 0) PH.forEach((p, k) => { const a = pa * clamp((S.t - S.at(4) - 1.5 - p.d * 6) / 1) * (.55 + .45 * Math.sin(t * 3 + k)) * (1 - .5 * S.e(7, 2));
        if (a <= 0) return; g.setLineDash([5, 5]); glow(g, p.x, p.y, 40, K.red, a * .35); circle(g, p.x, p.y, 13, rgba(K.red, a * .15), rgba(K.red, a), 2.5);
        txt(g, '?', p.x, p.y + 8, { size: 20, w: 600, c: K.red, a }); g.lineWidth = 2;
        p.l.forEach(i => { const q = node(i); g.strokeStyle = rgba(K.red, a * .6); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q[0], q[1]); g.stroke(); }); g.setLineDash([]); });
      g.restore();
      // model hops between disciplines in seconds
      const cp = S.p(2), la = S.on(2) ? 1 - S.e(3, 2, 2) * .5 : 0;
      CN.forEach((nm, c) => { const a = sm((cp - (.42 + c * .1)) * 8 + (S.on(3) ? 1 : 0)) * la * (1 - zo * .7); if (a <= 0) return;
        txt(g, nm, CEN[c][0], CEN[c][1] - 140, { size: 26, w: 400, ls: 3, c: CC[c], a }); });
      if (S.on(2) && !S.on(4)) { const seq = [0, 1, 2, 3, 4], tt = (cp - .42) / .1; const i0 = clamp(Math.floor(tt), 0, 4), i1 = clamp(i0 + 1, 0, 4), f = eio(clamp((tt - i0) * 3));
        const x = lerp(CEN[seq[i0]][0], CEN[seq[i1]][0], f), y = lerp(CEN[seq[i0]][1], CEN[seq[i1]][1], f), a = sm(cp * 6) * (1 - S.e(3, 1.5));
        for (let q = 0; q < i0; q++) line(g, CEN[q][0], CEN[q][1], CEN[q + 1][0], CEN[q + 1][1], K.ice, a * .35, 2);
        glow(g, x, y, 60, K.ice, a * .7); circle(g, x, y, 7, rgba(K.wt, a)); }
      // the human, with one book
      const fa = S.e(1, 1.2), book = S.e(7, 1.4);
      if (fa > 0) { const fx = 230, fy = 1000;
        glow(g, fx, fy - 80, 240 + 80 * book, K.am, .22 * fa + .15 * book);
        if (lit > 0 && !S.on(6)) { const [tx, ty] = node(mine[0]); g.setLineDash([3, 8]); line(g, fx + 20, fy - 150, tx, ty, K.am, .4 * fa * (1 - S.e(6, 2))); g.setLineDash([]); }
        const j = figure(g, fx, fy, 150, lerpPose(POSE.front, { ...POSE.front, sL: -.1, eL: 1.5, sR: .1, eR: -1.5 }, book), { c: K.am, a: fa, glow: 10, bg: [7, 12, 22] });
        if (book > 0) { g.save(); g.translate((j.handL[0] + j.handR[0]) / 2 + 6, (j.handL[1] + j.handR[1]) / 2 - 10); g.rotate(-.15);
          g.fillStyle = rgba(K.am2, book); g.fillRect(-20, -15, 40, 30); g.fillStyle = rgba([120, 70, 40], book); g.fillRect(-1, -15, 2, 30); g.restore(); }
        txt(g, 'десятилетия', fx + 10, fy - 200, { serif: true, it: true, size: 28, w: 400, c: K.am, a: fa * (1 - S.e(2, 1.5, 2)) }); }
      vignette(g, .75); } };
})();

/* ================= 4. Speed and scale: one path vs. flood ================= */
const SH_MAZE = (() => {
  const CW = 17, RH = 11, C = 34, r = rng(42);
  const wall = Array.from({ length: CW * RH }, () => 15);   // bits: 1 N, 2 E, 4 S, 8 W
  const id = (x, y) => y * CW + x, DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  (() => { const seen = new Set([0]), st = [[0, 0]];
    while (st.length) { const [x, y] = st[st.length - 1]; const nb = DIRS.filter(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < CW && Y < RH && !seen.has(id(X, Y)); });
      if (!nb.length) { st.pop(); continue; } const [dx, dy, b, ob] = nb[(r() * nb.length) | 0], X = x + dx, Y = y + dy;
      wall[id(x, y)] &= ~b; wall[id(X, Y)] &= ~ob; seen.add(id(X, Y)); st.push([X, Y]); } })();
  const open = (x, y) => DIRS.filter(([dx, dy, b]) => !(wall[id(x, y)] & b)).map(([dx, dy]) => [x + dx, y + dy]);
  const dist = new Array(CW * RH).fill(-1), par = new Array(CW * RH).fill(-1); dist[0] = 0; { const q = [[0, 0]]; while (q.length) { const [x, y] = q.shift(); for (const [X, Y] of open(x, y)) if (dist[id(X, Y)] < 0) { dist[id(X, Y)] = dist[id(x, y)] + 1; par[id(X, Y)] = id(x, y); q.push([X, Y]); } } }
  const MAXD = Math.max(...dist), GOAL = id(CW - 1, RH - 1);
  const SOL = []; for (let c = GOAL; c >= 0; c = par[c]) SOL.unshift(c);
  // human: depth-first search with backtracking, recorded as push/pop events
  const EV = []; (() => { const seen = new Set([0]), st = [0], rr = rng(9); EV.push(0);
    while (st.length && st[st.length - 1] !== GOAL) { const c = st[st.length - 1], x = c % CW, y = (c / CW) | 0;
      const nb = open(x, y).map(([X, Y]) => id(X, Y)).filter(n => !seen.has(n)); nb.sort(() => rr() - .5);
      if (!nb.length) { st.pop(); EV.push(-1); continue; } seen.add(nb[0]); st.push(nb[0]); EV.push(nb[0]); } })();
  const MW = CW * C, MH = RH * C;
  const walls = new Path2D(); for (let y = 0; y < RH; y++) for (let x = 0; x < CW; x++) { const w = wall[id(x, y)], X = x * C, Y = y * C;
    if (w & 1) { walls.moveTo(X, Y); walls.lineTo(X + C, Y); } if (w & 8) { walls.moveTo(X, Y); walls.lineTo(X, Y + C); }
    if (x === CW - 1 && (w & 2)) { walls.moveTo(X + C, Y); walls.lineTo(X + C, Y + C); } if (y === RH - 1 && (w & 4)) { walls.moveTo(X, Y + C); walls.lineTo(X + C, Y + C); } }
  // pre-rendered flood stages for the many copies
  const STG = 20, stages = [];
  for (let s = 0; s <= STG; s++) { const c = document.createElement('canvas'); c.width = MW + 8; c.height = MH + 8; const x = c.getContext('2d'); x.translate(4, 4);
    const d = s / STG * (MAXD + 6);
    for (let i = 0; i < CW * RH; i++) if (dist[i] <= d) { const f = 1 - (d - dist[i]) / (MAXD + 6); x.fillStyle = rgba(mixc(K.bl, K.cy, f), .25 + .45 * f); x.fillRect((i % CW) * C + 2, ((i / CW) | 0) * C + 2, C - 4, C - 4); }
    if (d >= dist[GOAL]) { x.strokeStyle = rgba(K.wt, .95); x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; x.beginPath();
      SOL.forEach((c, k) => { const X = (c % CW + .5) * C, Y = (((c / CW) | 0) + .5) * C; k ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); }
    x.strokeStyle = rgba(K.cy, .8); x.lineWidth = 3; x.lineCap = 'square'; x.stroke(walls); stages.push(c); }
  function drawWalls(g, ox, oy, c, a, lw = 3) { g.save(); g.translate(ox, oy); g.strokeStyle = rgba(c, a); g.lineWidth = lw; g.lineCap = 'square'; g.stroke(walls); g.restore(); }
  const cc = i => [(i % CW + .5) * C, (((i / CW) | 0) + .5) * C];
  return { name: 'maze', mus: .5, mood: 'cold', hold: 2.5,
    draw(g, S) { const t = S.t;
      fillBg(g, [3, 6, 12], [8, 12, 22]);
      const LX = 160, LY = 230, RX = 1180, RY = 230;
      const many = S.e(4, 3), more = S.e(6, 4), life = S.e(5, 2);
      // ---- left: the human ----
      g.save(); const shrink = lerp(1, .78, more); g.translate(LX, 980); g.scale(shrink, shrink); g.translate(-LX, -980);
      const la = S.e(0, 1.5, .5);
      drawWalls(g, LX, LY, [150, 140, 130], .55 * la);
      const steps = S.on(1) ? Math.floor(((t - S.at(1)) - .5 * rampInt(t, S.at(3), 4)) / .3) : 0;
      const stack = [], seen = new Set(); for (let q = 0; q <= Math.min(steps, EV.length - 1); q++) { const e = EV[q]; if (e < 0) stack.pop(); else { stack.push(e); seen.add(e); } }
      g.fillStyle = rgba(K.am, .12 * la); for (const c of seen) g.fillRect(LX + (c % CW) * C + 3, LY + ((c / CW) | 0) * C + 3, C - 6, C - 6);
      if (stack.length) { g.strokeStyle = rgba(K.am, .95 * la); g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath();
        stack.forEach((c, k) => { const [x, y] = cc(c); k ? g.lineTo(LX + x, LY + y) : g.moveTo(LX + x, LY + y); }); g.stroke();
        const [hx, hy] = cc(stack[stack.length - 1]); glow(g, LX + hx, LY + hy, 30, K.am, .8 * la); }
      // desk, lamp, seated figure
      const dx = LX + MW / 2, fy = 960;
      g.fillStyle = rgba([90, 70, 55], .9 * la); g.fillRect(dx - 40, 860, 360, 8); g.fillRect(dx + 290, 868, 8, 92);
      line(g, dx + 250, 860, dx + 210, 790, [150, 120, 90], la, 4); line(g, dx + 210, 790, dx + 160, 770, [150, 120, 90], la, 4);
      glow(g, dx + 150, 790, 220, K.am, .35 * la * (1 - life * .5));
      const tired = S.on(3) ? sm((t - S.at(3)) / 3) * (.5 + .5 * Math.sin((t - S.at(3)) * 1.1)) : 0;
      figure(g, dx - 70, fy, 170, lerpPose(POSE.sit, POSE.slump, tired * (1 - life) + life), { c: K.am, a: la, glow: 10, bg: [8, 12, 22] });
      g.fillStyle = rgba([90, 70, 55], .9 * la); g.fillRect(dx - 150, 880, 70, 6); g.fillRect(dx - 150, 880, 6, 80);
      if (life > 0) { g.strokeStyle = rgba(K.am, .7 * life); g.lineWidth = 3; g.beginPath(); g.arc(dx - 60, 860, 150, -Math.PI / 2, -Math.PI / 2 + TAU * clamp((t - S.at(5)) / 6)); g.stroke();
        g.strokeStyle = rgba(K.am, .15 * life); g.beginPath(); g.arc(dx - 60, 860, 150, 0, TAU); g.stroke(); }
      txt(g, 'ЧЕЛОВЕК', LX + MW / 2, LY - 50, { size: 22, w: 500, ls: 8, c: K.am, a: la * .8 });
      g.restore();
      // ---- right: the machine ----
      const ra = S.e(0, 1.5, 1.2) * (1 - many);
      if (ra > 0) { const fl = S.on(2) ? ((t - S.at(2)) % 4.2) / 4.2 * 1.35 : 0, si = Math.min(STG, Math.floor(fl * STG));
        if (S.on(2)) { g.globalAlpha = ra; g.drawImage(stages[si], RX - 4, RY - 4); g.globalAlpha = 1; } else drawWalls(g, RX, RY, K.cy, .8 * ra);
        txt(g, 'МОДЕЛЬ', RX + MW / 2, RY - 50, { size: 22, w: 500, ls: 8, c: K.cy, a: ra * .8 });
        for (let k = 0; k < 5; k++) { g.fillStyle = rgba([20, 40, 60], ra); g.fillRect(RX + MW / 2 - 70, 760 + k * 36, 140, 30);
          for (let q = 0; q < 6; q++) circle(g, RX + MW / 2 - 50 + q * 14, 775 + k * 36, 3, rgba(K.cy, ra * (.3 + .7 * (hash(k * 7 + q + Math.floor(t * 6)) > .5)))); }
        glow(g, RX + MW / 2, 840, 200, K.cy, .2 * ra); }
      // many instances, interacting, then infrastructure scale
      if (many > 0) { const cols = Math.round(lerp(5, 11, more)), rows = Math.round(lerp(4, 8, more));
        const x0 = lerp(1010, 640, more), x1 = 1880, y0 = lerp(150, 70, more), y1 = lerp(860, 1010, more);
        const cw = (x1 - x0) / cols, ch = (y1 - y0) / rows, sc = Math.min(cw / (MW + 30), ch / (MH + 30));
        const ROLE = [K.cy, K.bl, [150, 200, 255], [170, 160, 255]];
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * cols + i, cx = x0 + (i + .5) * cw, cy = y0 + (j + .5) * ch;
          const a = many * clamp((t - S.at(4) - hash(k) * 2.5) / .8); if (a <= 0) continue;
          if (i < cols - 1) line(g, cx + MW * sc / 2, cy, cx + cw - MW * sc / 2, cy, ROLE[k % 4], .25 * a, 1);
          if (j < rows - 1) line(g, cx, cy + MH * sc / 2, cx, cy + ch - MH * sc / 2, ROLE[k % 4], .25 * a, 1);
          const fl = ((t * (1 + hash(k + 3)) + hash(k) * 4) % 3.6) / 3.6 * 1.3, si = Math.min(STG, Math.floor(fl * STG));
          g.globalAlpha = a; g.drawImage(stages[si], cx - (MW + 8) * sc / 2, cy - (MH + 8) * sc / 2, (MW + 8) * sc, (MH + 8) * sc); g.globalAlpha = 1; }
        glow(g, lerp(1450, 1260, more), 520, 700, K.cy, .12 * many); }
      vignette(g, .75); } };
})();
