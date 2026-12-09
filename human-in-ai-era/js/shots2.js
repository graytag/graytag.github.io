"use strict";
/* ===================== Part II: the question. Part III (1): the territory of the human ===================== */
const WARM_BG = [[9, 17, 34], [28, 46, 82]];

/* ================= 5. Changing the frame of reference ================= */
const SH_AXIS = (() => {
  const r = rng(51), DUST = Array.from({ length: 260 }, () => [r() * W, r() * H, r(), (GLYPHS[(r() * GLYPHS.length) | 0])]);
  const BARS = ['объём информации', 'скорость обработки', 'количество операций'];
  return { name: 'axis', mus: .12, mood: 'void', hold: 3,
    draw(g, S) { const t = S.t;
      const warm = S.e(7, 6, 2) * .8;
      fillBg(g, mixc([3, 5, 9], WARM_BG[0], warm * .6), mixc([7, 9, 14], WARM_BG[1], warm * .6));
      partLabel(g, S, 'ЧАСТЬ II', 'Главный вопрос');
      // the streams have stopped: frozen glyphs drift down and go out
      const fz = clamp((t + 1) / 9); g.font = `15px ${MONO}`; g.textAlign = 'center';
      for (const [x, y, q, ch] of DUST) { const a = (1 - fz) * (.15 + .35 * q); if (a <= .01) break; g.fillStyle = rgba(K.cy, a); g.fillText(ch, x, y + fz * fz * 120 * q); }
      const AY = 640, ax = S.e(0, 2.5, .8), shake = S.e(4, 1.5) * (1 - S.e(6, 2)), fan = S.e(7, 7, .5);
      const wob = x => shake * 7 * Math.sin(x * .02 + t * 9) * Math.sin(t * 3.1);
      // the single axis (and later, the fan of new axes)
      const NA = 9;
      for (let i = 0; i < NA; i++) { const ang = i * Math.PI / NA, f = i === 0 ? 1 : clamp(fan * NA * .9 - (i - 1) * .9 + .1);
        if (f <= 0 || ax <= 0) continue; const ang2 = ang * eio(f);
        const cx = lerp(960, 960, fan), L = 800 * (i === 0 ? ax : f), col = mixc(i === 0 ? K.mute : K.am, K.am, warm);
        g.strokeStyle = rgba(col, (i === 0 ? .7 : .45 * f)); g.lineWidth = i === 0 ? 2.5 : 1.5; g.beginPath();
        for (let s = -1; s <= 1.0001; s += .02) { const x = cx + Math.cos(ang2) * L * s, y = AY - Math.sin(ang2) * L * s + (i === 0 ? wob(x) : 0); s === -1 ? g.moveTo(x, y) : g.lineTo(x, y); }
        g.stroke(); if (i === 0) arrowHead(g, cx + L, AY + wob(cx + L), 0, 16, col, .7 * ax * (1 - fan)); }
      txt(g, 'интеллект', 1750, AY + 46, { serif: true, it: true, size: 26, w: 400, c: K.mute, a: ax * (1 - fan) * .9, al: 'right' });
      // machine on the far end
      const grow = S.e(0, 6, 1.5), mx = lerp(1400, 1500, fan), mR = lerp(110, 165, grow) * lerp(1, .35, fan);
      drawSphere(g, mx, AY - mR - 18, mR, t + 90, ax * (1 - .4 * fan), { glow: .6, pulses: 20 });
      // human
      const shrink = S.e(2, 5) * (1 - S.e(7, 4)), fx = lerp(520, 960, eio(fan)), fh = lerp(170, 130, shrink) * lerp(1, 1.25, fan);
      glow(g, fx, AY - 90, lerp(260, 140, shrink) + 500 * fan, K.am, .2 + .25 * fan);
      figure(g, fx, AY, fh, { ...POSE.front, hd: lerp(0, .25, shrink) * (1 - fan) }, { c: K.am, glow: 12 + 20 * fan, a: ax, bg: [7, 9, 14] });
      // the question
      const q = S.e(1, 1.5) * (1 - S.e(4, 2));
      txt(g, 'Что человек может ей противопоставить?', 960, 250, { serif: true, it: true, size: 46, w: 400, c: K.wt, a: q });
      // bars: parameters convenient for the machine
      const ba = S.e(5, 1) * (1 - S.e(6, 2));
      if (ba > 0) BARS.forEach((nm, i) => { const a = ba * sm((S.p(5) - (.32 + i * .18)) * 6 + (S.on(6) ? 1 : 0)), y = 780 + i * 80; if (a <= 0) return;
        txt(g, nm, 150, y + 9, { size: 26, w: 400, c: K.mute, a, al: 'left' });
        g.fillStyle = rgba(K.am, a); g.fillRect(560, y - 9, 26, 18);
        const L = 1250 * eo(clamp((t - S.at(5) - (S.end(5) - S.at(5)) * (.32 + i * .18)) / 2.2)); g.fillStyle = rgba(K.cy, a * .85); g.fillRect(560, y + 13, L, 10);
        glow(g, 560 + L, y + 18, 40, K.cy, a * .6); });
      quote(g, S, [{ t: 'Что умеет человек,', k: 8 }, { t: 'будучи не моделью, а живой системой?', k: 8, c: K.am2 }], { dim: .3, y: 250, size: 54 });
      vignette(g, .8); } };
})();

/* --- warm ground scene helpers --- */
function warmBg(g, a = 1) { fillBg(g, WARM_BG[0], WARM_BG[1]); }
function ground(g, y, a = 1) { const gr = g.createLinearGradient(0, y, 0, H); gr.addColorStop(0, rgba([40, 62, 104], a)); gr.addColorStop(1, rgba([12, 20, 40], a));
  g.fillStyle = gr; g.fillRect(-200, y, W + 400, H - y + 200); line(g, -200, y, W + 200, y, [100, 132, 184], .7 * a, 2); }

/* ================= 6. Embodiment ================= */
const SH_BODY = (() => {
  const GY = 800, r = rng(61);
  const SENS = Array.from({ length: 340 }, (_, i) => { const ang = r() * TAU, rad = 200 + r() * 260; return { ang, rad, d: r(), sx: 960 + Math.cos(ang) * 1400, sy: 500 + Math.sin(ang) * 900 }; });
  const SW = ['тепло', 'шероховатость', 'вес', 'звук', 'равновесие', 'боль', 'запах', 'упругость'];
  const SHARD = Array.from({ length: 16 }, () => ({ vx: (r() - .5) * 520, vy: -180 - r() * 380, w: (r() - .5) * 18, s: 8 + r() * 16, ph: r() * TAU }));
  // ASCII mirror canvas
  const mini = document.createElement('canvas'), mg = mini.getContext('2d');
  const RAMP = ' .,:;-~=+*o#%@';
  function world(x, t, S, fig) { // the physical scene, drawn in left-half coords (0..960)
    x.fillStyle = '#0b1530'; x.fillRect(0, 0, 960, H);
    glow(x, 760, 260, 420, K.am2, .55);
    circle(x, 760, 260, 70, rgba(K.am2, .9));
    const gr = x.createLinearGradient(0, GY, 0, H); gr.addColorStop(0, '#3a5c96'); gr.addColorStop(1, '#101c38'); x.fillStyle = gr; x.fillRect(0, GY, 960, H - GY);
    x.fillStyle = '#b08c64'; x.fillRect(420, 640, 300, 16); x.fillRect(440, 656, 14, GY - 656); x.fillRect(686, 656, 14, GY - 656);
    x.strokeStyle = 'rgba(220,235,245,.9)'; x.lineWidth = 4; x.beginPath(); x.moveTo(600, 560); x.lineTo(612, 638); x.lineTo(648, 638); x.lineTo(660, 560); x.stroke();
    x.fillStyle = 'rgba(140,190,220,.55)'; x.fillRect(606, 590, 48, 46);
    x.fillStyle = '#9a5a3a'; x.beginPath(); x.moveTo(470, 640); x.lineTo(478, 590); x.lineTo(532, 590); x.lineTo(540, 640); x.fill();
    for (let i = 0; i < 7; i++) { const a = -1.9 + i * .38 + .05 * Math.sin(t + i); x.strokeStyle = '#7fae6a'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(505, 590);
      x.quadraticCurveTo(505 + Math.cos(a) * 50, 560 + Math.sin(a) * 40, 505 + Math.cos(a) * 85, 590 + Math.sin(a) * 110); x.stroke(); }
    if (fig > 0) figure(x, 250, GY, 300, { ...POSE.front, hd: -.05 }, { c: K.am, a: fig, glow: 12 }); }
  return { name: 'body', mus: .42, mood: 'warm', hold: 3,
    draw(g, S) { const t = S.t;
      warmBg(g);
      partLabel(g, S, 'ЧАСТЬ III', 'Территория человеческих возможностей');
      beats(g, S, [
        [0, (g, S, a) => { // child touches water
          ground(g, GY); g.fillStyle = 'rgba(70,100,120,.55)'; g.fillRect(1000, GY + 2, 1100, H - GY); line(g, 1000, GY + 2, W + 200, GY + 2, [150, 190, 210], .6, 2);
          glow(g, 1300, 300, 700, K.am2, .12);
          const j = figure(g, 900, GY, 130, lerpPose(POSE.crouch, { ...POSE.crouch, sR: 1.15, eR: -.15 }, .5 + .5 * Math.sin(t * 2.4)), { c: K.am, child: true, glow: 10 });
          const hx = Math.max(1010, j.handR[0] + 10);
          for (let k = 0; k < 4; k++) { const u = (((t * .55 + k / 4) % 1) + 1) % 1; g.strokeStyle = rgba([200, 225, 235], (1 - u) * .7); g.lineWidth = 2;
            g.beginPath(); g.ellipse(hx + 40, GY + 8, 10 + u * 220, (10 + u * 220) * .14, 0, 0, TAU); g.stroke(); } }],
        [1, (g, S, a, lt) => { // the ball falls (gravity before the word)
          ground(g, GY); glow(g, 900, 300, 700, K.am2, .1);
          const wa = sm((lt - 1) / 1.5); txt(g, '«гравитация»', 1180, 330, { serif: true, it: true, size: 40, w: 400, c: K.mute, a: wa * .8 });
          const j = figure(g, 780, GY, 135, { ...POSE.stand, sR: 1.25 + .1 * Math.sin(t), eR: .1, hd: .3 }, { c: K.am, child: true, glow: 10 });
          const per = 3.4, u = (lt % per), x0 = j.handR[0] + 22, y0 = j.handR[1] + 4;
          const sim = tt => { let y = y0, v = 0, x = x0, s = 0; const dt = .01; for (let q = 0; q < tt / dt; q++) { v += 1800 * dt; y += v * dt; x += 70 * dt * (s > 0 ? 1 : 0);
              if (y > GY - 16) { y = GY - 16; v = -v * .58; s++; } } return [x, y]; };
          if (u > .4) { for (let q = 1; q <= 8; q++) { const tt = u - .4 - q * .05; if (tt <= 0) break; const [x, y] = sim(tt); circle(g, x, y, 14, rgba(K.ember, .25 * (1 - q / 9))); } }
          const [bx, by] = u > .4 ? sim(u - .4) : [x0, y0]; circle(g, bx, by, 16, rgba(K.ember, 1));
          circle(g, bx - 5, by - 5, 5, rgba(K.am2, .6)); }],
        [2, (g, S, a, lt) => { // balance on a log
          ground(g, GY); glow(g, 960, 300, 700, K.am2, .1);
          g.fillStyle = '#b08c64'; rrect(g, 360, GY - 34, 1200, 34, 17); g.fill(); line(g, 380, GY - 22, 1540, GY - 22, [140, 100, 66], .5, 2);
          const x = 520 + lt * 80, wb = Math.sin(lt * 2.3) * .22 + Math.sin(lt * 3.7) * .08;
          figure(g, x, GY - 34, 140, { ...walkPose(lt * 3.2, .5), sL: -1.45 - wb * 2, eL: .1, sR: 1.45 - wb * 2, eR: -.1, tr: wb }, { c: K.am, child: true, glow: 10 }); }],
        [3, (g, S, a, lt) => { // the sensory-motor mass behind every concept
          ground(g, GY + 120, .7);
          const j = figure(g, 960, GY + 120, 360, { ...POSE.front, sL: -.45, sR: .45 }, { c: K.am, glow: 16 });
          const parts = [j.head, j.handL, j.handR, j.footL, j.footR, j.shoulder];
          SENS.forEach((p, i) => { const f = eio(clamp((lt - p.d * 4.5) / 1.6)); if (f <= 0) return;
            const tx = 960 + Math.cos(p.ang) * p.rad, ty = 520 + Math.sin(p.ang) * p.rad * .75, x = lerp(p.sx, tx, f), y = lerp(p.sy, ty, f);
            const tg = parts[i % parts.length]; if (f > .9 && i % 3 === 0) line(g, x, y, tg[0], tg[1], K.am, .06, 1);
            circle(g, x, y, 2 + (i % 4), rgba(mixc(K.am, K.am2, hash(i)), .85 * f)); });
          SW.forEach((w, i) => { const ang = -2.6 + i * .74, aa = sm((lt - 1 - i * .5) / 1.2); txt(g, w, 960 + Math.cos(ang) * 560, 520 + Math.sin(ang) * 360, { serif: true, it: true, size: 30, w: 400, c: K.am2, a: aa * .8 }); }); }],
        [4, (g, S, a, lt) => { // heaviness: definition vs. lifting
          ground(g, GY);
          const da = sm(lt / 1.2) * (1 - S.e(5, 1.5));
          txt(g, 'ТЯЖЕСТЬ', 260, 330, { serif: true, size: 44, w: 400, ls: 6, c: K.mute, a: da, al: 'left' });
          ['— свойство тела, обладающего', 'значительным весом;', 'ощущение давления, усилия.'].forEach((s, i) => txt(g, s, 260, 390 + i * 46, { serif: true, it: true, size: 30, w: 400, c: K.mute, a: da * .8, al: 'left' }));
          const L = S.on(5) ? clamp((t - S.at(5) - .2) / 2.6) : 0, lift = eio(L), shake = L > 0 && L < 1 ? Math.sin(t * 40) * 3 : 0;
          // deadlift: from the squat, arms straight, to standing with the bar at the hips
          const top = { tr: -.04, hd: 0, sL: .06, eL: 0, sR: .1, eR: 0, hL: -.06, kL: 0, hR: .08, kR: 0 };
          const j = figure(g, 1180, GY, 300, lerpPose(POSE.squat, top, lift), { c: K.am, glow: 12 });
          const PR = 52, bx = (j.handL[0] + j.handR[0]) / 2 + shake, by = Math.min((j.handL[1] + j.handR[1]) / 2, GY - PR);
          plate(g, bx, by, PR);
          if (L > 0 && L < 1) { for (let q = 0; q < 3; q++) line(g, j.head[0] - 60 - q * 8, j.head[1] - 30 + q * 12, j.head[0] - 80 - q * 8, j.head[1] - 36 + q * 12, K.am2, .5, 2); } }],
        [6, (g, S, a, lt) => { // fragility: the glass falls
          ground(g, GY); glow(g, 1200, 300, 600, K.am2, .1);
          g.fillStyle = '#b08c64'; g.fillRect(900, 640, 360, 14); g.fillRect(920, 654, 12, GY - 654); g.fillRect(1228, 654, 12, GY - 654);
          const t0 = .9, ft = lt - t0, tf = .55;
          const reachA = eio(clamp((lt - .5) / .9));
          figure(g, 560 + 170 * reachA, GY, 290, lerpPose(POSE.stand, POSE.reach, reachA), { c: K.am, glow: 12 });
          const gx0 = 1235, gy0 = 600;
          if (ft < tf) { const u = clamp(ft / tf), x = gx0 + 50 * u, y = gy0 + (GY - 40 - gy0) * u * u, rot = 1.6 * u * (ft > 0 ? 1 : 0);
            g.save(); g.translate(x, ft > 0 ? y : gy0); g.rotate(ft > 0 ? rot : 0); g.strokeStyle = 'rgba(220,235,245,.95)'; g.lineWidth = 4;
            g.beginPath(); g.moveTo(-28, -40); g.lineTo(-20, 40); g.lineTo(20, 40); g.lineTo(28, -40); g.stroke(); g.fillStyle = 'rgba(140,190,220,.5)'; g.fillRect(-22, 0, 44, 38); g.restore(); }
          else { const u = ft - tf; SHARD.forEach(s => { const x = gx0 + 50 + s.vx * u, y = Math.min(GY - 3, GY - 30 + s.vy * u + 900 * u * u);
              g.save(); g.translate(x, y); g.rotate(s.ph + s.w * u); g.fillStyle = 'rgba(210,230,240,.85)'; g.beginPath(); g.moveTo(0, -s.s / 2); g.lineTo(s.s / 2, s.s / 2); g.lineTo(-s.s / 3, s.s / 3); g.fill(); g.restore(); });
            glow(g, gx0 + 50, GY - 10, 120, K.wt, .5 * Math.exp(-u * 4)); } }],
        [7, (g, S, a, lt) => { // the loop: perception, action, result, correction
          const cx = 960, cy = 520, R = 270, N = ['восприятие', 'действие', 'результат', 'коррекция'], p = S.p(7);
          glow(g, cx, cy, 500, K.am, .1);
          figure(g, cx, cy + 90, 170, POSE.front, { c: K.am, glow: 12 });
          N.forEach((w, i) => { const ang = -Math.PI / 2 + i * Math.PI / 2, aa = sm((p - .38 - i * .13) * 8 + (S.on(8) ? 1 : 0));
            const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
            txt(g, w, x + Math.cos(ang) * 70, y + Math.sin(ang) * 40 + 10, { size: 34, w: 400, c: K.am2, a: aa, al: i === 1 ? 'left' : i === 3 ? 'right' : 'center' });
            circle(g, x, y, 9, rgba(K.am2, aa));
            const ar = aa; g.strokeStyle = rgba(K.am, .55 * ar); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, ang + .12, ang + Math.PI / 2 - .12); g.stroke();
            arrowHead(g, cx + Math.cos(ang + Math.PI / 2 - .12) * R, cy + Math.sin(ang + Math.PI / 2 - .12) * R, ang + Math.PI / 2 - .12 + Math.PI / 2, 12, K.am, .7 * ar); });
          const u = -Math.PI / 2 + lt * 1.4; glow(g, cx + Math.cos(u) * R, cy + Math.sin(u) * R, 40, K.am2, .9 * sm(p * 4)); }],
        [8, (g, S, a, lt) => { // the world and its description
          const res = S.e(9, 4), fig = S.e(10, 2);
          g.save(); g.beginPath(); g.rect(0, 0, 960, H); g.clip(); world(g, t, S, fig); g.restore();
          const cell = lerp(22, 15, res), cols = Math.floor(960 / cell), rows = Math.floor(H / cell);
          mini.width = cols; mini.height = rows; mg.setTransform(cols / 960, 0, 0, rows / H, 0, 0); world(mg, t, S, fig);
          const d = mg.getImageData(0, 0, cols, rows).data;
          g.font = `${Math.round(cell * 1.05)}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
          for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const o = (y * cols + x) * 4, L = Math.sqrt((d[o] * .3 + d[o + 1] * .55 + d[o + 2] * .15) / 255); if (L < .12) continue;
            g.fillStyle = rgba(mixc(K.bl, K.ice, L), .55 + .45 * L); g.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(L * RAMP.length))], 960 + (x + .5) * cell, (y + .5) * cell); }
          line(g, 960, 0, 960, H, K.wt, .25, 2);
          txt(g, 'МИР', 480, 120, { size: 24, w: 500, ls: 10, c: K.am2, a: .9 });
          txt(g, 'ОПИСАНИЕ МИРА', 1440, 120, { size: 24, w: 500, ls: 10, c: K.cy, a: .9 }); }],
        [11, (g, S, a, lt) => { // the body is part of the mind
          const j = figure(g, 960, 1000, 640, { ...POSE.front, sL: -.3, sR: .3, eL: -.1, eR: .1 }, { c: [24, 40, 74], glow: 0 });
          figure(g, 960, 1000, 640, { ...POSE.front, sL: -.3, sR: .3, eL: -.1, eR: .1 }, { c: K.am, a: .22 + .1 * Math.sin(t * 2), lw: .1 });
          const paths = [[j.head, j.shoulder, j.hip], [j.shoulder, j.handL], [j.shoulder, j.handR], [j.hip, j.footL], [j.hip, j.footR]];
          const nerve = S.e(11, 2, .5);
          paths.forEach((P, i) => { g.strokeStyle = rgba(K.am2, .6 * nerve); g.lineWidth = 3; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let q = 1; q < P.length; q++) g.lineTo(P[q][0], P[q][1]); g.stroke();
            for (let k = 0; k < 3; k++) { let u = ((t * .45 + k / 3 + i * .17) % 1); if ((i + k) % 2) u = 1 - u; const seg = u * (P.length - 1), s0 = Math.floor(Math.min(seg, P.length - 1.001)), f = seg - s0;
              glow(g, lerp(P[s0][0], P[s0 + 1][0], f), lerp(P[s0][1], P[s0 + 1][1], f), 34, K.am2, nerve); } });
          glow(g, j.head[0], j.head[1], 150 + 30 * Math.sin(t * 2), K.am2, .5 * nerve + .3 * S.e(12, 2)); }],
      ]);
      quote(g, S, [{ t: 'Человек не только описывает мир.', k: 13 }, { t: 'Он существует в нём.', k: 14, c: K.am2, size: 66 }], { dim: .45 });
      vignette(g, .75); } };
})();

/* --- a small "brain" graph that can rewire --- */
function makeNet(seed, n, cx, cy, rx, ry, th = .75) { const r = rng(seed), N = [];
  while (N.length < n) { const x = (r() * 2 - 1), y = (r() * 2 - 1); if (x * x + y * y < 1) N.push([cx + x * rx, cy + y * ry, r()]); }
  const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot((N[i][0] - N[j][0]) / rx, (N[i][1] - N[j][1]) / ry); if (d < th) E.push([i, j, r(), r()]); }
  return { N, E }; }
function drawNet(g, net, wfn, col, a, o = {}) { g.lineCap = 'round';
  net.E.forEach((e, k) => { const w = wfn(e, k); if (w <= .02) return; const p = net.N[e[0]], q = net.N[e[1]];
    g.strokeStyle = rgba(o.ecol ? o.ecol(e, k, w) : col, a * Math.min(1, .15 + w * .8)); g.lineWidth = .8 + w * (o.wmax || 5); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); });
  net.N.forEach(([x, y, s], i) => { circle(g, x, y, (o.nr || 6) + s * 3, rgba(o.ncol ? o.ncol(i) : col, a)); }); }

/* ================= 7. Continuous learning ================= */
const SH_LEARN = (() => {
  const GY = 880, ERR = [-300, 230, -120, 55, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const NET = makeNet(71, 26, 420, 320, 230, 150), BIG = makeNet(72, 70, 1150, 470, 420, 290, .42), CRY = (() => { const N = [], E = [];
    for (let l = 0; l < 6; l++) for (let i = 0; i < 6; i++) N.push([620 + l * 136, 250 + i * 86 + (l % 2) * 0, .5]);
    for (let l = 0; l < 5; l++) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (Math.abs(i - j) <= 2) E.push([l * 6 + i, (l + 1) * 6 + j, hash(l * 99 + i * 7 + j), 0]);
    return { N, E }; })();
  const PER = 2.7, HOOP = [1500, 560];
  return { name: 'learn', mus: .45, mood: 'warm', hold: 3,
    draw(g, S) { const t = S.t;
      warmBg(g);
      beats(g, S, [
        [0, (g, S, a, lt) => { // throwing at a hoop, getting better
          ground(g, GY);
          const n = Math.max(0, Math.floor((lt - .5) / PER)), u = ((lt - .5) % PER + PER) % PER;
          // hoop
          line(g, HOOP[0] + 70, HOOP[1] - 60, HOOP[0] + 70, GY, [140, 110, 80], 1, 8); g.fillStyle = 'rgba(230,220,200,.15)'; g.fillRect(HOOP[0] + 40, HOOP[1] - 130, 70, 110);
          g.strokeStyle = rgba(K.ember, 1); g.lineWidth = 5; g.beginPath(); g.ellipse(HOOP[0], HOOP[1], 50, 12, 0, 0, TAU); g.stroke();
          for (let q = 0; q < 6; q++) line(g, HOOP[0] - 45 + q * 18, HOOP[1] + 4, HOOP[0] - 30 + q * 12, HOOP[1] + 70, K.wt, .3, 1.5);
          const pose = u < .5 ? lerpPose(POSE.stand, POSE.windup, eio(u / .5)) : u < .75 ? lerpPose(POSE.windup, POSE.release, eio((u - .5) / .25)) : lerpPose(POSE.release, POSE.stand, eio((u - .75) / 1.2));
          const j = figure(g, 420, GY, 260, pose, { c: K.am, glow: 12 });
          const arc = (k, f) => { const sx = 470, sy = GY - 250, ex = HOOP[0] + ERR[Math.min(k, ERR.length - 1)] + (k > 4 ? (hash(k) - .5) * 14 : 0), ey = k > 3 || ERR[k] === 0 ? HOOP[1] + 10 : GY - 20;
            const pts = []; for (let s = 0; s <= 1.0001; s += .025) pts.push([lerp(sx, ex, s), lerp(sy, ey, s) - Math.sin(s * Math.PI) * 330]); return pts; };
          for (let k = Math.max(0, n - 4); k < n; k++) { g.setLineDash([2, 10]); g.strokeStyle = rgba(ERR[k] === 0 || k > 3 ? K.am2 : K.mute, .35 * (1 - (n - k) / 5)); g.lineWidth = 3; polyPart(g, arc(k, 1), 1); g.stroke(); g.setLineDash([]); }
          if (u > .62) { const f = clamp((u - .62) / 1.15), pts = arc(n, 1); const P = pts[Math.min(pts.length - 1, Math.floor(f * (pts.length - 1)))];
            circle(g, P[0], P[1], 15, rgba(K.ember, 1)); if (f >= 1 && (n > 3)) glow(g, HOOP[0], HOOP[1], 160, K.am2, .8 * Math.exp(-(u - 1.77) * 3)); }
          txt(g, 'попытка ' + (n + 1), 420, GY + 60, { size: 24, w: 400, ls: 4, c: K.mute, a: .8 });
          // the learner's network rewires after every attempt
          const ev = S.e(2, 1.5, 1) * (1 - S.e(3, 2));
          drawNet(g, NET, (e, k) => { const w0 = hash(k * 7 + n * 13), w1 = hash(k * 7 + (n + 1) * 13), f = sm((u - 1.8) / .7); return Math.max(.05, lerp(w0, w1, f) - .35); }, K.am, .9, { wmax: 5 });
          if (ev > 0) { const p = NET.N[2], q = NET.N[19]; g.strokeStyle = rgba(K.am2, ev); g.lineWidth = 9; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); glow(g, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 200, K.am2, ev * .5); } }],
        [5, (g, S, a, lt) => { // the model: frozen parameters, context that comes and goes
          fillBg(g, [5, 8, 14], [10, 14, 22]);
          const frz = S.e(6, 2, 1), ctxIn = S.e(7, 1), ctxOut = S.e(8, 2.5, 1.5);
          const tok = S.on(7) ? Math.floor(clamp((t - S.at(7)) / 7) * 24) : 0;
          const path = [0, 1, 2, 3, 4, 5].map(l => l * 6 + ((tok > 0 && !S.on(8) ? Math.floor(hash(l * 3 + Math.floor(tok / 4)) * 6) : [2, 3, 2, 3, 3, 2][l])));
          drawNet(g, CRY, (e, k) => frz < 1 ? lerp(hash(k + Math.floor(t * 8)), e[2], frz) * .8 : e[2] * .8, mixc(K.cy, K.ice, frz), .85, { wmax: 3.5, nr: 7,
            ncol: i => path.includes(i) ? K.wt : mixc(K.cy, K.ice, frz) });
          for (let l = 0; l < 5; l++) { const p = CRY.N[path[l]], q = CRY.N[path[l + 1]]; line(g, p[0], p[1], q[0], q[1], K.wt, .8 * (1 - frz * .2), 3); }
          txt(g, 'параметры', 960, 160, { size: 24, w: 500, ls: 8, c: K.ice, a: .8 });
          if (frz > 0) { const lx = 1400, ly = 150; g.strokeStyle = rgba(K.ice, frz); g.lineWidth = 5; g.beginPath(); g.arc(lx, ly - 14, 18, Math.PI, 0); g.stroke(); g.fillStyle = rgba(K.ice, frz); rrect(g, lx - 26, ly - 14, 52, 40, 6); g.fill(); }
          // context window
          if (ctxIn > 0) { for (let i = 0; i < 24; i++) { const x = 380 + i * 48, y = 880, on = i < tok, gone = clamp(ctxOut * 30 - i);
              g.strokeStyle = rgba(K.cy, .5 * ctxIn); g.lineWidth = 1.5; rrect(g, x, y, 40, 40, 6); g.stroke();
              if (on) { g.fillStyle = rgba(K.cy, .8 * (1 - gone)); rrect(g, x + 4, y + 4, 32, 32, 4); g.fill(); } }
            txt(g, 'контекст разговора', 960, 970, { size: 24, w: 500, ls: 6, c: K.cy, a: .8 * ctxIn });
            if (tok > 0) { const p = CRY.N[path[0]]; g.setLineDash([4, 6]); line(g, 380 + Math.min(tok, 24) * 24, 870, p[0], p[1], K.cy, .4 * (1 - ctxOut), 2); g.setLineDash([]); } } }],
        [9, (g, S, a, lt) => { // the human: use and growth are the same process
          const grow = S.e(12, 4), fade = S.e(12, 3);
          const ghosts = S.e(11, 2);
          for (let q = 4; q >= 1; q--) { const ga = ghosts * (.32 - q * .06); if (ga > 0) figure(g, 330 - q * 52, 900, 330 - q * 14, { ...POSE.front, hd: .1 * q, sL: -.16 - q * .05, sR: .16 + q * .05 }, { c: K.am, a: ga }); }
          figure(g, 330, 900, 330, { ...POSE.front, hd: -.05 }, { c: K.am, glow: 16 });
          drawNet(g, BIG, (e, k) => { if (e[3] > .55 + .45 * grow && k % 3) return 0; const ph = (lt * .25 + e[2] * 7); const w = .5 + .5 * Math.sin(ph) * Math.sin(ph * .37 + k);
              const forget = fade > 0 && hash(k * 5) < .22 ? 1 - .8 * fade : 1; const cons = S.e(13, 3) * (e[2] > .8 ? 1 : 0); return Math.max(.05, w * .7 * forget + cons); }, K.am, .85,
            { wmax: 6, ecol: (e, k, w) => w > .9 ? K.am2 : (fade > 0 && hash(k * 5) < .22 ? K.mute : K.am) });
          line(g, 400, 640, 720, 500, K.am, .2, 1); }],
      ]);
      quote(g, S, [{ t: 'Каждая решённая задача меняет человека,', k: 14 }, { t: 'развивает и обновляет его.', k: 14, c: K.am2 }], { dim: .5 });
      vignette(g, .75); } };
})();

/* ================= 8. The source of one's own activity ================= */
const SH_DRIVE = (() => {
  const GY = 830, r = rng(81);
  const hill = (x, s, amp, base) => base - amp * (.55 + .45 * noise(x * s) * .9 + .25 * noise(x * s * 3.1 + 7));
  const POI = Array.from({ length: 8 }, (_, i) => 1500 + i * 700 + r() * 300);
  const QM = [[0, -70], [26, -96], [62, -100], [90, -78], [92, -44], [66, -18], [40, 4], [36, 40], [36, 62], [36, 104]];
  const STARS = Array.from({ length: 220 }, () => [r() * W, r() * 560, r()]);
  const REASONS = ['беспокойство', 'нехватка', 'несоответствие', 'интерес'];
  return { name: 'drive', mus: .5, mood: 'warm', hold: 3,
    draw(g, S) { const t = S.t;
      beats(g, S, [
        [0, (g, S, a, lt) => {
          // distance walked (pure function of time): walking after "interesting", pause during the machine part, again from [12]
          const w1 = rampInt(t, S.at(5) + .5, 1.5) - rampInt(t, S.at(9) - 1, 1.5), w2 = rampInt(t, S.at(12) + 3, 1.5) - rampInt(t, S.at(13) + 2, 1.5);
          const d = 150 * (w1 + w2), walking = sm((t - S.at(5) - .5) / 1.5) * (1 - sm((t - S.at(9) + 1) / 1.5)) + sm((t - S.at(12) - 3) / 1.5) * (1 - sm((t - S.at(13) - 2) / 1.5));
          fillBg(g, [7, 12, 28], [26, 42, 76]);
          for (const [x, y, q] of STARS) { g.fillStyle = rgba(K.wt, .2 + .4 * q * (.6 + .4 * Math.sin(t + q * 20))); g.fillRect(x, y, 1.5 + q, 1.5 + q); }
          // a new constellation: the question
          const cA = S.e(13, 3, 1), cL = S.e(14, 3);
          if (cA > 0) { const ox = 1330, oy = 330, s = 2.3; g.strokeStyle = rgba(K.am2, .75 * cL); g.lineWidth = 2.5; polyPart(g, QM.slice(0, 9).map(([x, y]) => [ox + x * s, oy + y * s]), cL); g.stroke();
            QM.forEach(([x, y], i) => { const aa = cA * clamp(cA * 10 - i * .8); glow(g, ox + x * s, oy + y * s, 40, K.am2, aa); circle(g, ox + x * s, oy + y * s, 6, rgba(K.wt, aa)); }); }
          // hills, three layers of parallax
          [[.25, .0011, 170, 640, [26, 40, 72]], [.5, .0017, 150, 730, [36, 56, 96]], [1, .0024, 120, GY + 40, [50, 76, 122]]].forEach(([pf, s, amp, base, col]) => {
            g.fillStyle = rgba(col); g.beginPath(); g.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, hill(x + d * pf, s, amp, base)); g.lineTo(W + 10, H); g.fill(); });
          const fx = 640, fy = hill(fx + d, .0024, 120, GY + 40);
          // points of interest -> little flags (goals)
          POI.forEach((wx, i) => { const x = wx - d; if (x < -50 || x > W + 50) return; const y = hill(wx, .0024, 120, GY + 40), seen = clamp((fx + 420 - x) / 200), planted = clamp((fx + 60 - x) / 40);
            if (seen <= 0) return; if (planted < 1) txt(g, '?', x, y - 30, { size: 46, w: 600, c: K.am2, a: seen * (1 - planted) });
            if (planted > 0) { line(g, x, y, x, y - 70, K.wt, planted, 3); g.fillStyle = rgba(K.ember, planted); g.beginPath(); g.moveTo(x, y - 70); g.lineTo(x + 40, y - 58); g.lineTo(x, y - 46); g.fill(); } });
          // the goal on the hill being questioned and dropped
          const drop = S.e(12, 2, 1.5), newG = S.e(13, 2);
          const fl = Math.min(1, POI.findIndex(wx => wx - d > fx) );
          if (S.on(12) && !S.on(14)) { const x = fx + 80, y = hill(x + d, .0024, 120, GY + 40); g.save(); g.translate(x, y); g.rotate(drop * 1.25);
            line(g, 0, 0, 0, -90, K.wt, 1 - drop * .5, 3); g.fillStyle = rgba(K.ember, 1 - drop * .5); g.beginPath(); g.moveTo(0, -90); g.lineTo(46, -76); g.lineTo(0, -62); g.fill(); g.restore(); }
          // darkness, except where the lantern is
          const lamp = S.e(5, 2) , spark = sm(S.since(1) / 2) * .4 + .15 * [2, 3, 4, 5].filter(k => S.on(k)).length;
          const R = 120 + 420 * lamp, gr = g.createRadialGradient(fx, fy - 120, 0, fx, fy - 120, R * 1.6);
          gr.addColorStop(0, 'rgba(4,8,20,0)'); gr.addColorStop(.55, 'rgba(4,8,20,.25)'); gr.addColorStop(1, 'rgba(4,8,20,.78)'); g.fillStyle = gr; g.fillRect(-200, -200, W + 400, H + 400);
          glow(g, fx + 40, fy - 140, R, K.am2, .35 * lamp);
          // the figure
          const pose = walking > .02 ? walkPose(d / 34, walking) : (S.on(13) ? lerpPose(POSE.stand, POSE.point, S.e(13, 1.5, .5)) : POSE.stand);
          const j = figure(g, fx, fy, 210, { ...pose, sR: S.on(13) && !walking ? pose.sR : lerp(pose.sR, 1.1, lamp), eR: S.on(13) && !walking ? pose.eR : lerp(pose.eR, .2, lamp) }, { c: K.am, glow: 12, bg: [50, 76, 122] });
          if (lamp > 0 && !(S.on(13) && !walking)) { const lx = j.handR[0] + 6, ly = j.handR[1] + 26; line(g, j.handR[0], j.handR[1], lx, ly - 14, K.wt, .8, 2); circle(g, lx, ly, 11, rgba(K.am2, lamp)); glow(g, lx, ly, 80, K.am2, lamp); }
          const cx = (j.shoulder[0] + j.hip[0]) / 2, cy = (j.shoulder[1] * 2 + j.hip[1]) / 3;
          glow(g, cx, cy, 40 + 60 * spark, K.ember, Math.min(1, .3 + spark)); circle(g, cx, cy, 4 + 4 * spark, rgba(K.am2, .9));
          REASONS.forEach((w, i) => { const s = S.since(2 + i); if (s < 0 || s > 5) return; const u = s / 5;
            txt(g, w, cx + 40 + (i % 2 ? 60 : -40), cy - 60 - u * 260, { serif: true, it: true, size: 36, w: 400, c: K.am2, a: sm(u * 5) * (1 - sm((u - .6) / .4)) }); });
          if (!S.on(5)) txt(g, '?', cx, cy - 190, { serif: true, size: 120, w: 400, c: K.am2, a: S.e(1, 1.5) * (1 - S.e(2, 1.5)) * .9, glow: 30 }); }],
        [9, (g, S, a, lt) => { // the agent: acts autonomously, but the criteria come from outside
          fillBg(g, [5, 8, 14], [10, 14, 22]);
          const COLS = 9, ROWS = 5, gx = i => 420 + i * 135, gy = j => 360 + j * 115;
          for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) { circle(g, gx(i), gy(j), 4, rgba(K.bl, .5)); if (i < COLS - 1) line(g, gx(i), gy(j), gx(i + 1), gy(j), K.bl, .15, 1); if (j < ROWS - 1) line(g, gx(i), gy(j), gx(i), gy(j + 1), K.bl, .15, 1); }
          const PATH = [[0, 2], [1, 2], [2, 2], [2, 1], [3, 1], [4, 1], [5, 1], [5, 2], [5, 3], [6, 3], [7, 3], [8, 3]], SUB = [2, 6, 9];
          const task = S.e(10, 1.2, .3), plan = S.l(10, 2, 1.5), run = S.l(10, 4.5, 3.8), done = run >= 1;
          if (task > 0) { const ay = lerp(60, gy(2) - 60, eio(task)); line(g, gx(0), 60, gx(0), ay, K.wt, .8, 3); arrowHead(g, gx(0), ay + 6, Math.PI / 2, 14, K.wt, .9);
            txt(g, 'задача', gx(0) + 20, 120, { size: 28, w: 400, ls: 4, c: K.wt, a: task, al: 'left' }); }
          const src = S.e(11, 1.5);
          if (src > 0) ['архитектура', 'обучение', 'внешняя задача'].forEach((w, i) => { const x = 700 + i * 330; g.strokeStyle = rgba(K.ice, .7 * src); g.lineWidth = 1.5; rrect(g, x - 130, 40, 260, 64, 12); g.stroke();
            txt(g, w, x, 82, { size: 26, w: 400, c: K.ice, a: src }); g.setLineDash([4, 6]); line(g, x - 130 + (i === 0 ? 0 : 0), 72, gx(0) + 20, 72 + 30, K.ice, .35 * src, 1.5); g.setLineDash([]); });
          if (plan > 0) { g.setLineDash([8, 8]); g.strokeStyle = rgba(K.cy, .7); g.lineWidth = 3; polyPart(g, PATH.map(([i, j]) => [gx(i), gy(j)]), plan); g.stroke(); g.setLineDash([]);
            SUB.forEach(k => { const [i, j] = PATH[k]; g.strokeStyle = rgba(K.cy, plan); g.lineWidth = 2; g.strokeRect(gx(i) - 12, gy(j) - 12, 24, 24); }); }
          const [ei, ej] = PATH[PATH.length - 1]; circle(g, gx(ei), gy(ej), 18, null, rgba(K.cy, .8), 3);
          const pos = run > 0 ? polyPart(g, PATH.map(([i, j]) => [gx(i), gy(j)]), eio(run)) : [gx(0), gy(2)];
          if (run > 0) { g.strokeStyle = rgba(K.wt, .8); g.lineWidth = 4; g.stroke(); }
          const live = task > 0 && !(done && S.since(10) > 9.5) ? 1 : .25;
          g.save(); g.translate(pos[0], pos[1]); g.rotate(Math.PI / 4); g.fillStyle = rgba(K.cy, live); g.fillRect(-14, -14, 28, 28); g.restore(); glow(g, pos[0], pos[1], 70, K.cy, .6 * live); }],
        [12, null],
      ].map(([k, fn], i, arr) => [k, fn || arr[0][1]]));
      quote(g, S, [{ t: 'Интеллект — это не только способность отвечать,', k: 15, size: 50 }, { t: 'но и способность самостоятельно спрашивать.', k: 15, c: K.am2, size: 50 }], { dim: .5 });
      vignette(g, .75); } };
})();
