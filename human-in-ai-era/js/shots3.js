"use strict";
/* ===================== Part III (2) and Part IV ===================== */

/* --- organic branching structure (warm, alive) --- */
function makeTree(seed, cx, cy, L0, depth = 6, roots = 6) { const r = rng(seed), S = [];
  const grow = (x, y, ang, len, d, t0) => { if (d > depth) return; const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; S.push([x, y, x2, y2, d, t0]);
    const n = d < 2 ? 2 : (r() < .7 ? 2 : 1); for (let i = 0; i < n; i++) grow(x2, y2, ang + (n === 1 ? (r() - .5) * .5 : (i ? 1 : -1) * (.3 + r() * .4)), len * (.68 + r() * .12), d + 1, t0 + 1); };
  for (let i = 0; i < roots; i++) grow(cx, cy, i / roots * TAU + r() * .4, L0 * (.8 + r() * .4), 0, 0);
  return S; }
function drawTree(g, T, f, col, a, o = {}) { g.lineCap = 'round';
  for (const [x1, y1, x2, y2, d, t0] of T) { const u = clamp(f * 8 - t0); if (u <= 0) continue; const w = (o.w ?? 7) * Math.pow(.72, d);
    g.strokeStyle = rgba(col, a * (.4 + .6 * Math.pow(.85, d))); g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(lerp(x1, x2, u), lerp(y1, y2, u)); g.stroke();
    if (u >= 1 && d === 6 && o.tips) circle(g, x2, y2, 3, rgba(K.am2, a * .8)); } }

/* ================= 9. Values and responsibility ================= */
const SH_VALUES = (() => {
  const PAIRS = [['эффективность', 'справедливость'], ['личная выгода', 'благополучие другого'], ['безопасность', 'свобода']];
  const r = rng(91), RING = Array.from({ length: 16 }, (_, i) => { const ang = i / 16 * TAU + r() * .2; return [960 + Math.cos(ang) * (380 + r() * 110), 600 + Math.sin(ang) * (230 + r() * 70), r()]; });
  const TREE = (() => { const N = [[360, 640, 0, -1]], E = []; let q = [0];
    for (let d = 1; d <= 4; d++) { const nq = []; q.forEach(p => { const n = d === 1 ? 3 : 2; for (let i = 0; i < n; i++) { const P = N[p]; const y = P[1] + (i - (n - 1) / 2) * (190 / Math.pow(1.8, d - 1)) + (r() - .5) * 20;
          N.push([P[0] + 300, y, d, p]); E.push([p, N.length - 1]); nq.push(N.length - 1); } }); q = nq; }
    return { N, E, leaves: q }; })();
  const CH = (() => { const path = []; let n = TREE.leaves[3]; while (n > 0) { path.push(n); n = TREE.N[n][3]; } path.push(0); return path; })();
  // consequence tree: spread level-3 and level-4 nodes so that dots and labels never collide
  const spreadY = (Y, d, gap) => { Y = Y.slice(); const L = Y.map((y, i) => [y, i]).filter(([, i]) => TREE.N[i][2] === d).sort((a, b) => a[0] - b[0]);
    for (let q = 1; q < L.length; q++) if (Y[L[q][1]] - Y[L[q - 1][1]] < gap) Y[L[q][1]] = Y[L[q - 1][1]] + gap;
    const sh = (Y[L[L.length - 1][1]] - L[L.length - 1][0]) / 2; L.forEach(([, i]) => Y[i] -= sh); return Y; };
  const CY = spreadY(spreadY(TREE.N.map(n => n[1]), 3, 36), 4, 28);
  // argument boxes: spread level-3 nodes so that no two boxes overlap
  const AY = TREE.N.map(n => n[1]); { const L3 = TREE.N.map((n, i) => [n[1], i]).filter(([, i]) => TREE.N[i][2] === 3).sort((a, b) => a[0] - b[0]);
    for (let q = 1; q < L3.length; q++) if (AY[L3[q][1]] - AY[L3[q - 1][1]] < 44) AY[L3[q][1]] = AY[L3[q - 1][1]] + 44;
    const sh = (AY[L3[L3.length - 1][1]] - L3[L3.length - 1][0] + 0) / 2; L3.forEach(([, i]) => AY[i] -= sh); }
  const ARGS = ['если…', 'то…', 'однако…', 'но…', 'значит…', 'иначе…', 'хотя…'];
  return { name: 'values', mus: .45, mood: 'warm', hold: 3,
    draw(g, S) { const t = S.t;
      warmBg(g);
      beats(g, S, [
        [0, (g, S, a, lt) => { // a fork in the road
          ground(g, 560, .9);
          const road = (x2) => { g.fillStyle = 'rgba(110,140,190,.4)'; g.beginPath(); g.moveTo(760, H); g.lineTo(1160, H); g.lineTo(980, 820); g.lineTo(x2 + 14, 562); g.lineTo(x2 - 14, 562); g.lineTo(940, 820); g.fill(); };
          road(660); road(1260);
          glow(g, 660, 560, 260, K.am2, .2); glow(g, 1260, 560, 260, K.cy, .12);
          figure(g, 960, 930, 230, { ...POSE.front, hd: .15 * Math.sin(t * .6) }, { c: K.am, glow: 14 }); }],
        [1, (g, S, a, lt) => { // the balance that never settles
          const cx = 960, cy = 360, L = 360, ang = .16 * Math.sin(t * .9) + .07 * Math.sin(t * 2.3 + 1);
          line(g, cx, cy, cx, 860, [150, 115, 80], 1, 8); g.fillStyle = 'rgb(150,115,80)'; g.fillRect(cx - 120, 860, 240, 14);
          const ex = Math.cos(ang) * L, ey = Math.sin(ang) * L;
          line(g, cx - ex, cy - ey, cx + ex, cy + ey, K.am2, 1, 7); circle(g, cx, cy, 12, rgba(K.am2, 1));
          const pi = [2, 3, 4].filter(k => S.on(k)).length - 1;
          [-1, 1].forEach((s, side) => { const px = cx + s * ex, py = cy + s * ey;
            line(g, px, py, px - 70, py + 170, K.am, .7, 2); line(g, px, py, px + 70, py + 170, K.am, .7, 2);
            g.fillStyle = rgba(K.am, .9); g.beginPath(); g.ellipse(px, py + 172, 96, 22, 0, 0, Math.PI); g.fill();
            if (pi < 0) txt(g, '?', px, py + 150, { size: 50, w: 400, c: K.am2, a: .8 });
            else PAIRS.forEach((p, k) => { const aa = S.e(2 + k, 1) * (k < 2 ? 1 - S.e(3 + k, .8) : 1); txt(g, p[side], px, py + 250, { serif: true, it: true, size: 36, w: 400, c: side ? K.am2 : K.wt, a: aa }); }); }); }],
        [5, (g, S, a, lt) => { // optimisation without a defined value
          fillBg(g, [5, 8, 14], [12, 14, 22]);
          const f = (x, tt) => 120 * Math.sin(x * .006 + tt * .35) + 80 * Math.sin(x * .013 - tt * .5 + 2) + 50 * Math.sin(x * .021 + tt * .8);
          g.strokeStyle = rgba(K.cy, .9); g.lineWidth = 4; g.beginPath(); for (let x = 200; x <= 1720; x += 8) { const y = 600 - f(x, t); x === 200 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
          let bx = 200, by = 1e9; for (let x = 200; x <= 1720; x += 6) { const y = f(x, t - .8); if (y < by) { by = y; bx = x; } }   // lagged argmin -> the ball keeps chasing
          let cx = 200, cyv = 1e9; for (let x = 200; x <= 1720; x += 6) { const y = f(x, t); if (y < cyv) { cyv = y; cx = x; } }
          const ballX = lerp(bx, cx, .3), ballY = 600 - f(ballX, t) + 26;
          circle(g, ballX, ballY - 50, 20, rgba(K.wt, .95)); glow(g, ballX, ballY - 50, 80, K.cy, .5);
          txt(g, 'оптимум?', ballX, ballY + 40, { size: 28, w: 400, c: K.cy, a: .9 });
          txt(g, 'что именно ценно?', 960, 900, { serif: true, it: true, size: 40, w: 400, c: K.am2, a: sm((lt - 3) / 1.5) }); }],
        [6, (g, S, a, lt) => { // reasoning about responsibility vs. carrying it
          const car = S.e(7, 2);
          fillBg(g, [5, 8, 14], [12, 14, 22]);
          g.save(); g.globalAlpha *= 1 - car * .35; g.translate(lerp(0, -300, car), 0);
          const grow = clamp(lt / 7);
          TREE.E.forEach(([p, q], k) => { const P = TREE.N[p], Q = TREE.N[q], u = clamp(grow * 5 - P[2]); if (u <= 0) return; line(g, P[0] + 80, AY[p] - 140, lerp(P[0], Q[0], u) + 80, lerp(AY[p], AY[q], u) - 140, K.cy, .55, 2); });
          TREE.N.forEach(([x, y, d], k) => { const u = clamp(grow * 5 - d + 1); if (u <= 0 || d > 3) return; const lab = ARGS[k % ARGS.length]; g.font = font({ size: 20, w: 400 }); const bw = Math.max(70, g.measureText(lab).width + 28);   // box fits its text
            g.fillStyle = rgba([10, 26, 40], u); rrect(g, x + 80 - bw / 2, AY[k] - 140 - 18, bw, 36, 10); g.fill();
            g.strokeStyle = rgba(K.cy, .8 * u); g.lineWidth = 1.5; g.stroke(); txt(g, lab, x + 80, AY[k] - 140 + 7, { size: 20, w: 400, c: K.ice, a: u }); });
          txt(g, 'рассуждать', 960, 900, { size: 30, w: 400, ls: 6, c: K.cy, a: grow });
          g.restore();
          if (car > 0) { const x = 1350 + (lt - (S.at(7) - S.at(6))) * 22, gy = 900; ground(g, gy, car);
            // the bar across the shoulders, hands gripping it, slow heavy steps
            // the bar rests on the shoulders: the near plate covers shoulders and hands; the head is drawn over it for legibility
            const cp = { ...walkPose(lt * 2.2, .45), tr: .42, hd: .05, sL: -1.25, eL: -1.7, sR: -1.1, eR: -1.85 };
            const j = figure(g, x, gy, 280, cp, { c: K.am, a: car, glow: 12 });
            plate(g, j.shoulder[0] - 16, j.shoulder[1] + 2, 46, car);
            g.save(); g.shadowColor = rgba(K.am, .7 * car); g.shadowBlur = 12; circle(g, j.head[0], j.head[1], j.hr, rgba(K.am, car)); g.restore();
            txt(g, 'нести', x, gy + 70, { size: 30, w: 400, ls: 6, c: K.am2, a: car }); } }],
        [8, (g, S, a, lt) => { // a web of people
          const ch = S.e(9, 1), bow = S.e(10, 2) * (1 - S.e(11, 3));
          RING.forEach(([x, y], i) => { RING.forEach(([x2, y2], j) => { if (j > i && (i + j) % 5 === 0) line(g, x, y, x2, y2, K.am, .12, 1); }); });
          RING.forEach(([x, y, q], i) => { line(g, 960, 600, x, y, K.am, .25, 1.5);
            if (ch > 0) { const u = clamp((t - S.at(9) - .3) * .9 - q * .3), px = lerp(960, x, u), py = lerp(600, y, u); if (u < 1) glow(g, px, py, 30, K.am2, .8); }
            const lit = ch * clamp((t - S.at(9) - 1.4 - q * .4)), col = q > .3 ? mixc(K.am, K.am2, lit) : mixc(K.am, [110, 90, 80], lit);
            figure(g, x, y + 34, 70, POSE.front, { c: col, a: .9, glow: lit * 8 * (q > .3) }); });
          glow(g, 960, 520, 220, K.am, .25 + .15 * Math.sin(t * 1.5));
          figure(g, 960, 690, 200, bow > 0 ? lerpPose(POSE.front, { ...POSE.front, hd: 0, tr: 0, sL: -.05, sR: .05 }, bow) : POSE.front, { c: K.am, glow: 16 });
          if (bow > 0) glow(g, 960, 560, 120, K.ember, .4 * bow); }],
        [13, (g, S, a, lt) => { // the machine computes the branches; a person chooses one
          const pick = S.e(14, 2.5), grow = clamp(lt / 3);
          ground(g, 900, .8);
          figure(g, 240, 900, 240, pick > 0 ? lerpPose(POSE.stand, POSE.point, pick) : POSE.stand, { c: K.am, glow: 12 });
          TREE.E.forEach(([p, q]) => { const P = TREE.N[p], Q = TREE.N[q], u = clamp(grow * 5 - P[2]); if (u <= 0) return; const on = CH.includes(q);
            const col = on ? mixc(K.cy, K.am2, pick) : K.cy, al = on ? .7 + .3 * pick : .6 * (1 - .7 * pick);
            line(g, P[0], CY[p] - 60, lerp(P[0], Q[0], u), lerp(CY[p], CY[q], u) - 60, col, al, on ? 2 + 4 * pick : 2); });
          TREE.N.forEach(([x, y, d], k) => { const u = clamp(grow * 5 - d + 1); if (u <= 0 || k === 0) return; const on = CH.includes(k);
            circle(g, x, CY[k] - 60, 8, rgba(on ? mixc(K.cy, K.am2, pick) : K.cy, u * (on ? 1 : 1 - .7 * pick)));
            if (d === 4 && TREE.leaves.indexOf(k) % 2 === 0) txt(g, Math.round(hash(k) * 60 + 5) + ' %', x + 22, CY[k] - 52, { size: 20, w: 400, c: K.ice, a: u * .7 * (1 - .6 * pick), al: 'left' }); });
          txt(g, 'что произойдёт', 1300, 150, { size: 28, w: 400, ls: 4, c: K.cy, a: grow * (1 - pick * .5) });
          txt(g, 'что должно произойти', 1300, 980, { serif: true, it: true, size: 36, w: 400, c: K.am2, a: pick }); }],
      ]);
      quote(g, S, [{ t: 'Вычисление последствий', k: 15, c: K.ice }, { t: '≠', k: 15, size: 80, it: false }, { t: 'ответственность за последствия', k: 15, c: K.am2 }], { dim: .55, lh: 100 });
      vignette(g, .75); } };
})();

/* ================= 10. Beyond the known ================= */
const SH_FRAME = (() => {
  const r = rng(101), PTS = Array.from({ length: 140 }, () => [r(), r(), r(), r()]);
  const D = (i, j) => [960 + (i - 1) * 160, 540 + (j - 1) * 160];
  const SOL = [[0, 2], [0, -1], [3, 2], [0, 2], [2, 0]];
  const FAIL = [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 1]], [[0, 0], [2, 2], [2, 0], [0, 2], [1, 1]], [[0, 1], [2, 1], [2, 0], [0, 0], [2, 2]]];
  const DATA = Array.from({ length: 22 }, (_, i) => { const x = 220 + i * 70; return [x, 760 - (x - 220) * .25 - Math.pow(Math.max(0, x - 900) / 100, 2.2) * 14 + (r() - .5) * 18]; });
  const curve = x => 760 - (x - 220) * .25 - Math.pow(Math.max(0, x - 900) / 100, 2.2) * 14;
  function nine(g, S, sol, fail, frameA, lt) {
    g.setLineDash([10, 10]); g.strokeStyle = rgba(K.cy, .6 * frameA); g.lineWidth = 2; g.strokeRect(960 - 220, 540 - 220, 440, 440); g.setLineDash([]);
    FAIL.forEach((P, k) => { const f = clamp(fail * 3 - k), al = f > 0 ? (k === Math.floor(fail * 3) ? 1 : .25) * (1 - sol) : 0; if (al <= 0) return;
      g.strokeStyle = rgba(K.red, .6 * al); g.lineWidth = 4; polyPart(g, P.map(([i, j]) => D(i, j)), clamp(fail * 3 - k) * 1.2); g.stroke(); });
    if (sol > 0) { g.strokeStyle = rgba(K.am2, 1); g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.shadowColor = rgba(K.am, .8); g.shadowBlur = 20;
      const e = polyPart(g, SOL.map(([i, j]) => D(i, j)), sol); g.stroke(); g.shadowBlur = 0; if (e) glow(g, e[0], e[1], 50, K.am2, .9); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const [x, y] = D(i, j); circle(g, x, y, 16, rgba(sol > .99 ? K.am2 : K.wt, .95)); } }
  return { name: 'frame', mus: .5, mood: 'warm', hold: 3,
    draw(g, S) { const t = S.t;
      fillBg(g, mixc([5, 8, 14], WARM_BG[0], S.e(5, 4)), mixc([12, 14, 22], WARM_BG[1], S.e(5, 4)));
      beats(g, S, [
        [0, (g, S, a, lt) => { // recombination inside a given frame
          g.strokeStyle = rgba(K.cy, .5); g.lineWidth = 2; g.strokeRect(610, 190, 700, 700);
          for (let q = 1; q < 10; q++) { line(g, 610 + q * 70, 190, 610 + q * 70, 890, K.cy, .08, 1); line(g, 610, 190 + q * 70, 1310, 190 + q * 70, K.cy, .08, 1); }
          const pos = PTS.map(([a1, b1, c1, d1]) => [610 + 350 + 330 * Math.sin(t * (.15 + a1 * .3) + c1 * 9), 190 + 350 + 330 * Math.sin(t * (.12 + b1 * .3) + d1 * 9)]);
          pos.forEach(([x, y], i) => { circle(g, x, y, 4, rgba(K.cy, .8)); for (let j = i + 1; j < pos.length; j += 7) { const d = Math.hypot(x - pos[j][0], y - pos[j][1]); if (d < 60) { line(g, x, y, pos[j][0], pos[j][1], K.ice, (1 - d / 60) * .8, 1.5); glow(g, (x + pos[j][0]) / 2, (y + pos[j][1]) / 2, 30, K.ice, (1 - d / 60) * .6); } } });
          const hy = S.e(2, 2); for (let k = 0; k < 7; k++) { const [x, y] = [700 + hash(k) * 520, 280 + hash(k + 9) * 520], tw = .5 + .5 * Math.sin(t * 2 + k); glow(g, x, y, 50, K.wt, hy * tw * .8); circle(g, x, y, 5, rgba(K.wt, hy)); } }],
        [3, (g, S, a, lt) => nine(g, S, S.l(5, 3.2, .3), S.l(4, (S.at(5) - S.at(4)) * .95), 1 - .6 * S.e(5, 3, 1.5), lt)],
        [6, (g, S, a, lt) => { // the plane tilts: a new dimension
          const tilt = 1.05 * S.e(6, 3), ext = S.e(8, 2.5), cx = 960, cy = 640, Dp = 1500, half = lerp(330, 560, ext);
          const P = (u, h, v) => { const Y = v * Math.cos(tilt) - h * Math.sin(tilt), Z = -v * Math.sin(tilt) - h * Math.cos(tilt), s = Dp / (Dp + Z); return [cx + u * s, cy + Y * s]; };
          for (let q = -8; q <= 8; q++) { const u = q / 8 * half; let p1 = P(u, 0, -half), p2 = P(u, 0, half); line(g, p1[0], p1[1], p2[0], p2[1], K.cy, .22, 1.5); p1 = P(-half, 0, u); p2 = P(half, 0, u); line(g, p1[0], p1[1], p2[0], p2[1], K.cy, .22, 1.5); }
          const c = [P(-half, 0, -half), P(half, 0, -half), P(half, 0, half), P(-half, 0, half)]; g.strokeStyle = rgba(K.cy, .7); g.lineWidth = 2.5; g.beginPath(); c.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke();
          PTS.slice(0, 50).forEach(([a1, b1]) => { const p = P((a1 - .5) * 600, 0, (b1 - .5) * 600); circle(g, p[0], p[1], 4, rgba(K.cy, .7)); });
          const rise = S.e(6, 2.5, 1.5), ph = P(120, 260 * rise, 60), base = P(120, 0, 60);
          if (rise > 0) { g.setLineDash([4, 6]); line(g, base[0], base[1], ph[0], ph[1], K.am2, .6 * rise, 2); g.setLineDash([]); glow(g, ph[0], ph[1], 70, K.am2, rise); circle(g, ph[0], ph[1], 10, rgba(K.wt, rise)); }
          const ax = S.e(7, 1.5); if (ax > 0) { const a0 = P(-half, 0, -half), a1 = P(-half, 300 * ax, -half); line(g, a0[0], a0[1], a1[0], a1[1], K.am2, .9, 4); arrowHead(g, a1[0], a1[1], -Math.PI / 2, 16, K.am2, ax);
            txt(g, 'новое понятие', a1[0] + 20, a1[1] + 10, { serif: true, it: true, size: 32, w: 400, c: K.am2, a: ax, al: 'left' }); }
          const qq = S.e(9, 2); if (qq > 0) { const p = P(-200, 380, 200); txt(g, '?', p[0], p[1], { serif: true, size: 110, w: 400, c: K.am2, a: qq, glow: 30 }); } }],
        [10, (g, S, a, lt) => { // the model vs. what is observed
          const nw = S.e(11, 3, 1), both = S.e(12, 2);
          for (let q = 0; q < 12; q++) { const y = 140 + q * 80; line(g, 160, y, 1760, y, K.cy, .12 * (1 - nw), 1); const x = 160 + q * 145; line(g, x, 120, x, 1000, K.cy, .12 * (1 - nw), 1); }
          g.strokeStyle = rgba(K.cy, .8 * (1 - nw)); g.lineWidth = 3; g.beginPath(); g.moveTo(220, 760); g.lineTo(1760, 760 - 1540 * .25); g.stroke();
          txt(g, 'привычная модель', 1700, 330, { size: 24, w: 400, c: K.cy, a: .8 * (1 - nw), al: 'right' });
          if (nw > 0) { for (let q = -6; q <= 6; q++) { g.strokeStyle = rgba(K.am, .25 * nw); g.lineWidth = 1.5; g.beginPath(); for (let x = 160; x <= 1760; x += 20) { const y = curve(x) + q * 70 * (1 + Math.max(0, x - 900) / 500); x === 160 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
            g.strokeStyle = rgba(K.am2, nw); g.lineWidth = 4; polyPart(g, Array.from({ length: 81 }, (_, i) => [160 + i * 20, curve(160 + i * 20)]), nw); g.stroke(); }
          DATA.forEach(([x, y], i) => { const aa = clamp(lt * 2 - i * .15); circle(g, x, y, 7, rgba(K.am, aa)); if (both > 0) circle(g, x + 35, curve(x + 35) + (hash(i) - .5) * 20, 5, rgba(K.cy, both)); });
          const an = DATA[DATA.length - 3]; glow(g, an[0], an[1], 70 + 20 * Math.sin(t * 4), K.am2, .9 * (1 - nw * .5) * clamp(lt - 1)); }],
        [14, (g, S, a, lt) => nine(g, S, 1, 0, .25, lt)],
      ]);
      quote(g, S, [{ t: 'Не только поиск решения,', k: 15 }, { t: 'но и преобразование пространства решений.', k: 15, c: K.am2 }], { dim: .55 });
      vignette(g, .75); } };
})();

/* ================= 11. Energy efficiency ================= */
const SH_ENERGY = (() => {
  const HEAD = new Path2D('M 600 760 C 600 700 560 680 540 640 C 520 600 470 600 480 560 C 490 530 470 520 470 500 C 470 470 500 470 500 450 C 470 300 560 210 690 205 C 830 200 920 290 920 420 C 920 520 870 570 850 620 C 840 650 850 700 860 760');
  const BRAIN = new Path2D('M 560 400 C 540 330 600 270 670 270 C 720 240 800 260 830 300 C 880 320 890 390 860 430 C 860 480 800 500 760 480 C 720 510 650 500 630 470 C 580 480 550 440 560 400 Z');
  const FUN = ['зрение', 'движение', 'память', 'прогноз', 'решения', 'обучение'];
  const TREE = makeTree(111, 700, 380, 52, 6, 7);
  const r = rng(112), USERS = Array.from({ length: 360 }, () => [r() * 1900 + 10, 880 + r() * 170, r()]);
  function infra(g, x0, a, t) { // chips, racks, cooling, power
    for (let k = 0; k < 4; k++) { const x = x0 + 60 + k * 70; g.fillStyle = rgba([30, 50, 70], a); g.fillRect(x, 520, 50, 50); g.strokeStyle = rgba(K.cy, .7 * a); g.lineWidth = 1.5; g.strokeRect(x, 520, 50, 50);
      for (let q = 0; q < 5; q++) { line(g, x + 6 + q * 9, 520, x + 6 + q * 9, 510, K.cy, .6 * a, 1.5); line(g, x + 6 + q * 9, 570, x + 6 + q * 9, 580, K.cy, .6 * a, 1.5); } }
    for (let rw = 0; rw < 3; rw++) for (let k = 0; k < 9; k++) { const x = x0 + 420 + k * 72 + rw * 24, y = 330 + rw * 60, h = 300;
      g.fillStyle = rgba(mixc([16, 24, 36], [26, 36, 52], rw / 2), a); g.fillRect(x, y, 60, h); g.strokeStyle = rgba(K.bl, .3 * a); g.strokeRect(x, y, 60, h);
      for (let q = 0; q < 14; q++) circle(g, x + 12 + (q % 3) * 16, y + 16 + Math.floor(q / 3) * 20 + (q % 2) * 8, 2.5, rgba(K.cy, a * (hash(k * 31 + q + rw * 7 + Math.floor(t * 5)) > .45 ? .9 : .15))); }
    for (let k = 0; k < 3; k++) { const x = x0 + 1220 + k * 200; g.fillStyle = rgba([40, 50, 62], a); g.beginPath(); g.moveTo(x, 760); g.quadraticCurveTo(x + 40, 560, x + 10, 420); g.lineTo(x + 130, 420); g.quadraticCurveTo(x + 100, 560, x + 140, 760); g.fill();
      for (let q = 0; q < 6; q++) { const u = ((t * .2 + q / 6 + k * .3) % 1); circle(g, x + 70 + Math.sin(u * 6 + k) * 30 * u, 410 - u * 260, 30 + u * 60, rgba([200, 210, 220], .12 * (1 - u) * a)); } }
    for (let k = 0; k < 4; k++) { const x = x0 + 1900 + k * 260; g.strokeStyle = rgba([120, 140, 160], .8 * a); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 50, 760); g.lineTo(x, 330); g.lineTo(x + 50, 760); g.moveTo(x - 70, 400); g.lineTo(x + 70, 400); g.moveTo(x - 50, 470); g.lineTo(x + 50, 470); g.stroke();
      if (k < 3) { g.strokeStyle = rgba(K.cy, .4 * a); g.lineWidth = 1.5; for (const dy of [0, 70]) { g.beginPath(); g.moveTo(x + 70 * (dy ? .7 : 1), 400 + dy); g.quadraticCurveTo(x + 130, 460 + dy, x + 260 - 70 * (dy ? .7 : 1), 400 + dy); g.stroke(); } } }
    g.fillStyle = rgba([40, 46, 56], a); g.fillRect(x0 + 2950, 480, 340, 280); g.fillRect(x0 + 3200, 280, 50, 200);
    for (let q = 0; q < 6; q++) { const u = ((t * .15 + q / 6) % 1); circle(g, x0 + 3225 + u * 60, 270 - u * 260, 40 + u * 90, rgba([200, 210, 220], .1 * (1 - u) * a)); }
    line(g, x0 - 200, 760, x0 + 3500, 760, [80, 96, 120], .8 * a, 2); }
  return { name: 'energy', mus: .5, mood: 'warm', hold: 3,
    draw(g, S) { const t = S.t;
      beats(g, S, [
        [0, (g, S, a, lt) => {
          warmBg(g);
          const sh = S.e(3, 2); g.save(); g.translate(700, 480); g.scale(1 - sh * .3, 1 - sh * .3); g.translate(-700, -480);
          g.strokeStyle = rgba(K.am, .85); g.lineWidth = 6; g.stroke(HEAD);
          const pulse = .6 + .4 * Math.sin(t * 2.2);
          glow(g, 710, 380, 260, K.am2, .45 * pulse); g.fillStyle = rgba(K.am, .25); g.fill(BRAIN); g.strokeStyle = rgba(K.am2, .9); g.lineWidth = 3; g.stroke(BRAIN);
          for (let q = 0; q < 6; q++) { g.strokeStyle = rgba(K.am2, .4); g.lineWidth = 2; g.beginPath(); g.moveTo(590 + q * 45, 300 + (q % 2) * 30); g.bezierCurveTo(610 + q * 45, 360, 580 + q * 45, 400, 620 + q * 40, 460); g.stroke(); }
          FUN.forEach((w, i) => { const aa = sm((S.p(2) - .1 - i * .13) * 6 + (S.on(3) ? 1 : 0)) * (1 - S.e(3, 1.5)), ang = -2.7 + i * .55;
            const x = 710 + Math.cos(ang + t * .03) * 400, y = 400 + Math.sin(ang + t * .03) * 300; if (aa <= 0) return;
            line(g, 710, 380, x, y, K.am, .2 * aa, 1); txt(g, w, x, y, { serif: true, it: true, size: 32, w: 400, c: K.am2, a: aa }); });
          g.restore();
          const b = S.e(1, 1.5) * (1 - S.e(3, 1.5)); if (b > 0) { const bx = 1380, by = 420;
            glow(g, bx, by, 220, K.am2, .6 * b); circle(g, bx, by, 60, rgba(K.am2, .9 * b)); g.fillStyle = rgba([150, 140, 130], b); g.fillRect(bx - 30, by + 55, 60, 50);
            for (let q = 0; q < 3; q++) line(g, bx - 30, by + 66 + q * 14, bx + 30, by + 66 + q * 14, [90, 80, 70], b, 3);
            txt(g, '20 Вт', bx, by + 190, { size: 64, w: 300, c: K.wt, a: b }); }
          const wk = S.e(3, 2, .8); if (wk > 0) { ground(g, 900, wk);
            const j = figure(g, 1250, 900, 330, walkPose(t * 3, 1), { c: K.am, a: wk, glow: 12 }); glow(g, j.head[0], j.head[1], 70, K.am2, wk * pulse);
            ['компактная', 'мобильная', 'саморегулирующаяся'].forEach((w, i) => txt(g, w, 1250 + (i - 1) * 300, 380 + (i % 2) * 60, { serif: true, it: true, size: 32, w: 400, c: K.am2, a: wk * sm((lt - (S.at(3) - S.at(0)) - 1.5 - i * 1.2)) })); } }],
        [4, (g, S, a, lt) => {
          fillBg(g, [4, 7, 12], [10, 14, 22]);
          const pan = eio(clamp((t - S.at(4)) / (S.at(5) - S.at(4) + 4)));
          infra(g, 120 - pan * 1700, 1, t);
          const us = S.e(6, 3); if (us > 0) { const sx = 900 - pan * 0, sy = 600;
            USERS.forEach(([x, y, q], i) => { const u = clamp(us * 2 - q); if (u <= 0) return; if (i % 4 === 0) line(g, sx, sy, lerp(sx, x, u), lerp(sy, y, u), K.cy, .08, 1); circle(g, x, y, 3, rgba(K.ice, u * .9)); }); }
          txt(g, 'вычисления · микросхемы · энергия · охлаждение', 960, 120, { size: 26, w: 400, ls: 4, c: K.cy, a: .7 * S.e(4, 2, 1.5) * (1 - S.e(6, 1.5)) });
          txt(g, 'множество пользователей одновременно', 960, 120, { size: 26, w: 400, ls: 4, c: K.ice, a: .8 * S.e(6, 1.5) }); }],
        [7, (g, S, a, lt) => {
          fillBg(g, mixc([4, 7, 12], WARM_BG[0], .5), mixc([10, 14, 22], WARM_BG[1], .5));
          g.save(); g.globalAlpha *= .3; g.translate(1000, 300); g.scale(.36, .36); infra(g, 0, 1, t); g.restore();
          const tr = S.e(8, 4, .3);
          glow(g, 700, 380, 300 + 100 * tr, K.am2, .5);
          drawTree(g, TREE, tr, K.am2, 1, { w: 6, tips: true });
          circle(g, 700, 380, 18, rgba(K.wt, 1));
          txt(g, 'вычисления · память · обучение · управление', 700, 860, { serif: true, it: true, size: 32, w: 400, c: K.am2, a: sm((lt - 1) / 1.5) });
          txt(g, '≈ 20 Вт', 700, 930, { size: 34, w: 300, c: K.wt, a: sm((lt - 2) / 1.5) }); }],
      ]);
      quote(g, S, [{ t: 'Интеллект как энергоэффективная', k: 9 }, { t: 'самоорганизующаяся система.', k: 9, c: K.am2 }], { dim: .55 });
      vignette(g, .75); } };
})();

/* ================= 12. Two architectures ================= */
const SH_ARCH = (() => {
  const TREE = makeTree(121, 540, 520, 60, 6, 7);
  const LAT = (() => { const P = []; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const x = i * 40 + (j % 2) * 20, y = j * 35; if (x * x + y * y < 270 * 270) P.push([1380 + x, 520 + y]); } return P; })();
  const AX = ['знания', 'скорость', 'масштаб', 'тело', 'обучение', 'цели', 'ценности', 'новое', 'энергия'];
  const VM = [1, .95, 1, .22, .3, .22, .2, .42, .14], VH = [.32, .2, .15, .95, .9, .92, .95, .82, .95], VF = [1, 1, 1, .6, .66, .55, .45, .72, .45];
  return { name: 'arch', mus: .55, mood: 'warm', hold: 3,
    draw(g, S) { const t = S.t;
      fillBg(g, mixc([5, 8, 14], WARM_BG[0], .5), mixc([10, 14, 22], WARM_BG[1], .5));
      partLabel(g, S, 'ЧАСТЬ IV', 'Два типа интеллекта');
      const col = S.e(3, 2.5, .5), radar = S.e(4, 2.5);
      // two structures
      const sa = 1 - col;
      if (sa > 0) { g.save(); g.globalAlpha *= sa;
        const gt = clamp((t + .5) / 5); drawTree(g, TREE, gt, K.am, 1, { w: 7, tips: true }); glow(g, 540, 520, 300, K.am, .2);
        const ca = sm((t - .5) / 2);
        LAT.forEach(([x, y], i) => { circle(g, x, y, 3.5, rgba(K.cy, ca * (.6 + .4 * Math.sin(t * 3 + i)))); LAT.forEach(([x2, y2], j) => { if (j > i && Math.abs(x2 - x) + Math.abs(y2 - y) < 62) line(g, x, y, x2, y2, K.cy, .25 * ca, 1); }); });
        glow(g, 1380, 520, 300, K.cy, .15 * ca);
        ['информационный охват', 'скорость', 'масштабирование'].forEach((w, i) => { const aa = sm((S.p(1) - .15 - i * .22) * 6 + (S.on(2) ? 1 : 0)); txt(g, w, 1380 + [-200, 260, 0][i], [210, 330, 880][i], { size: 30, w: 400, c: K.cy, a: aa, al: ['center', 'left', 'center'][i] }); });
        ['физический мир', 'изменение', 'собственные цели', 'ценности', 'ответственность'].forEach((w, i) => { const aa = sm((S.p(2) - .1 - i * .16) * 6 + (S.on(3) ? 1 : 0)); const ang = -2.4 + i * 1.2;
          txt(g, w, 540 + Math.cos(ang) * 380, 520 + Math.sin(ang) * 330, { serif: true, it: true, size: 32, w: 400, c: K.am2, a: aa }); });
        g.restore(); }
      // the linear scale…
      const la = col * (1 - radar);
      if (la > 0) { line(g, 200, 560, 1720, 560, K.mute, .8 * la, 3); arrowHead(g, 1730, 560, 0, 16, K.mute, la);
        circle(g, lerp(540, 600, col), 560, 16, rgba(K.am, la)); circle(g, lerp(1380, 1400, col), 560, 16, rgba(K.cy, la));
        txt(g, 'одна шкала?', 960, 500, { serif: true, it: true, size: 36, w: 400, c: K.mute, a: la }); }
      // …becomes many dimensions
      if (radar > 0) { const cx = 960, cy = 560, R = 340, n = AX.length, ang = i => -Math.PI / 2 + i / n * TAU;
        const pt = (i, v) => [cx + Math.cos(ang(i)) * R * v, cy + Math.sin(ang(i)) * R * v];
        for (let q = 1; q <= 4; q++) { g.strokeStyle = rgba(K.mute, .15 * radar); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= n; i++) { const p = pt(i % n, q / 4); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
        AX.forEach((w, i) => { const f = clamp(radar * n * 1.2 - i * 1.1); const p = pt(i, f); line(g, cx, cy, p[0], p[1], K.mute, .5, 1.5);
          const lp = pt(i, 1.17); txt(g, w, lp[0], lp[1] + 10, { size: 28, w: 400, c: K.wt, a: f }); });
        const poly = (V, c, a, fillA, dash) => { g.beginPath(); for (let i = 0; i <= n; i++) { const p = pt(i % n, V[i % n] * radar); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
          if (fillA) { g.fillStyle = rgba(c, fillA); g.fill(); } g.setLineDash(dash || []); g.strokeStyle = rgba(c, a); g.lineWidth = 3.5; g.stroke(); g.setLineDash([]); };
        const fut = S.e(6, 4); if (fut > 0) poly(VM.map((v, i) => lerp(v, VF[i], fut)), K.cy, .7 * fut, 0, [10, 10]);
        poly(VM, K.cy, .95, .14 * S.e(4, 2, 1));
        const hp = 1 + .02 * Math.sin(t * 2) * S.e(7, 2); poly(VH.map(v => v * hp), K.am, .95, .16 * S.e(4, 2, 2));
        txt(g, 'модель', 1520, 940, { size: 26, w: 500, ls: 6, c: K.cy, a: radar }); txt(g, 'человек', 400, 940, { size: 26, w: 500, ls: 6, c: K.am, a: radar }); }
      vignette(g, .75); } };
})();

/* ================= 13. From competition to symbiosis ================= */
const SH_SYMB = (() => {
  const r = rng(131), FIELD = Array.from({ length: 1600 }, () => { const ang = r() * TAU, rad = Math.pow(r(), .6); return [1300 + Math.cos(ang) * rad * 1300, 470 + Math.sin(ang) * rad * 620, r()]; });
  const PATH = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [lerp(660, 1760, u) + Math.sin(u * 5) * 60, lerp(760, 180, eo(u)) + Math.cos(u * 7) * 30]; });
  const TREE = makeTree(132, 960, 470, 55, 6, 7);
  const VERBS = ['проблемы', 'цели', 'критерии', 'проверка', 'ответственность'];
  return { name: 'symb', mus: .7, mood: 'dawn', hold: 4,
    draw(g, S) { const t = S.t;
      const dawn = S.e(13, 6) * .9 + S.e(8, 4) * .1;
      fillBg(g, mixc([5, 8, 16], [22, 30, 60], dawn), mixc(WARM_BG[1], [70, 100, 150], dawn));
      const hz = 900; const gr = g.createRadialGradient(960, hz + 60, 0, 960, hz + 60, 900); gr.addColorStop(0, rgba(K.am2, .55 * dawn)); gr.addColorStop(1, rgba(K.am2, 0)); g.fillStyle = gr; g.fillRect(-200, -200, W + 400, H + 400);
      ground(g, hz, 1);
      const field = S.e(8, 3.5), path = S.l(9, 4), merge = S.e(10, 4), merged = S.e(12, 4);
      // machine: sphere -> space of possibilities
      const sx = lerp(1300, 960, merge), sy = lerp(470, 470, merge);
      if (field > 0) FIELD.forEach(([x, y, q], i) => { const u = eo(clamp(field * 1.5 - q * .5)); const px = lerp(sx, x, u), py = lerp(sy, y, u); if (py > hz - 5) return;
        let c = K.cy, a = .25 + .45 * q; if (path > 0) { let dm = 1e9; for (const p of PATH) dm = Math.min(dm, Math.hypot(px - p[0], py - p[1])); if (dm < 70) { const w = clamp(path * 30 - PATH.findIndex(p => Math.hypot(px - p[0], py - p[1]) < 80)); c = mixc(K.cy, K.am2, w); a = lerp(a, 1, w); } }
        g.fillStyle = rgba(c, Math.min(1, a * 1.5) * (1 - merge * .5)); const sz = 2.5 + q * 2.5; g.fillRect(px - sz / 2, py - sz / 2, sz, sz); });
      drawSphere(g, sx, sy, lerp(150, 200, merged) * (1 - field * .3), t + 50, 1 - .5 * field + .4 * merge, { glow: 1 + merge, pulses: 50 });
      if (path > 0) { g.strokeStyle = rgba(K.am2, .9 * (1 - merge * .6)); g.lineWidth = 3; g.shadowColor = rgba(K.am, .8); g.shadowBlur = 16; const e = polyPart(g, PATH, path); g.stroke(); g.shadowBlur = 0;
        if (e) glow(g, e[0], e[1], 60, K.am2, 1 - merge); }
      // the joint architecture
      if (merge > 0) { drawTree(g, TREE, merge, K.am2, .9, { w: 6, tips: true }); glow(g, 960, 470, 420 * merge, K.wt, .25 * merge); }
      // the human
      const fx = lerp(620, 760, merge);
      glow(g, fx, hz - 110, 260, K.am, .3);
      figure(g, fx, hz, 230, S.on(9) && !S.on(10) ? lerpPose(POSE.front, { ...POSE.point, fr: 1, sL: -.16, eL: -.05, sR: 2.1 }, S.e(9, 1.2)) : { ...POSE.front, hd: -.15 * merge }, { c: K.am, glow: 16 });
      VERBS.forEach((w, i) => { const aa = S.e(3 + i, 1) * (1 - S.e(8, 2)); txt(g, w, fx - 380 + i * 190, 520 - Math.abs(i - 2) * -40 + (i % 2) * 50, { serif: true, it: true, size: 32, w: 400, c: K.am2, a: aa }); });
      quote(g, S, [{ t: 'Машина расширяет пространство возможного.', k: 14, c: K.ice, size: 52 }, { t: 'Человек определяет, что из возможного имеет смысл.', k: 15, c: K.am2, size: 52 }], { dim: .5, y: 240 });
      vignette(g, .7); } };
})();

/* ================= 14. Credits ================= */
const SH_END = { name: 'end', mus: .8, mood: 'dawn', hold: 14,
  draw(g, S) { const t = S.t + 1;
    fillBg(g, [12, 20, 42], [60, 90, 140]);
    const gr = g.createRadialGradient(960, 960, 0, 960, 960, 900); gr.addColorStop(0, rgba(K.am2, .5)); gr.addColorStop(1, rgba(K.am2, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    ground(g, 900, 1);
    drawSphere(g, 1180, 760, 90, t + 60, .55, { glow: .6, pulses: 20 });
    figure(g, 760, 900, 200, { ...POSE.front, hd: -.1 }, { c: K.am, glow: 14 });
    const a1 = sm((t - .5) / 1.5), a2 = sm((t - 2) / 1.5), a3 = sm((t - 3.5) / 1.5);
    txt(g, 'ЧЕЛОВЕК', 960, 330, { size: 96, w: 200, ls: 24, c: K.am2, a: a1, glow: 24 });
    txt(g, 'в эпоху искусственного интеллекта', 960, 400, { size: 40, w: 300, ls: 2, c: K.wt, a: a1 });
    txt(g, 'Голос — ESpeech TTS, клон синтетического голоса «eugene»', 960, 520, { size: 26, w: 400, c: K.wt, a: a2 * .85 });
    txt(g, 'Анимация и музыка сгенерированы кодом в браузере', 960, 564, { size: 26, w: 400, c: K.wt, a: a2 * .85 });
    txt(g, '2026', 960, 640, { size: 24, w: 400, ls: 8, c: K.mute, a: a3 });
    vignette(g, .6); } };
