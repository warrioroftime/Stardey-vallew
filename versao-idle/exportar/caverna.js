/* A mina: paredes, chão, rochas com minério, enfeites e monstros. Fica depois de mapas.js e pixel.js. */
(function () {
  const X = PX, { P, Ra, R, val, cel, C } = X, V = window.CAVERNA = {};
  const TEM = [
    { par: '#a06c42', chao: '#b98a5c', vazio: '#21151a', rocha: '#9c8f8c', musgo: '#6aa03c' },
    { par: '#5f9cd0', chao: '#a9cce2', vazio: '#0f1a34', rocha: '#86aed0', musgo: '#e8f6ff' },
    { par: '#7a4650', chao: '#92645c', vazio: '#1e0c14', rocha: '#84686c', musgo: '#ff8a2c' },
    { par: '#7452b0', chao: '#9c86c8', vazio: '#150c2a', rocha: '#8478b0', musgo: '#d88cff' }];
  const mix = (a, b, k) => { const f = s => Math.round((a >> s & 255) * (1 - k) + (b >> s & 255) * k); return (255 << 24 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], ba = (x, y) => BAY[(y & 3) * 4 + (x & 3)] / 16 - .47;

  V.pinta = (base, t, v) => {
    const W = base.width, H = base.height, tip = base.tipos, q = new P(W, H), M = TEM[t], roc = Ra(M.par), ch = Ra(M.chao), vz = C(M.vazio), mu = Ra(M.musgo), F = 36, N = W * H, ALTO = 4;
    const dist = dentro => { const d = new Float32Array(N); for (let i = 0; i < N; i++) d[i] = (tip[i] === ALTO) === dentro ? 999 : 0; for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; d[i] = Math.min(d[i], d[i - 1] + 1, d[i - W] + 1, d[i - W - 1] + 1.4, d[i - W + 1] + 1.4); } for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + W] + 1, d[i + W + 1] + 1.4, d[i + W - 1] + 1.4); } return d; };
    const dv = dist(true), df = dist(false), alt = new Int16Array(N);
    for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; alt[i] = tip[i] === ALTO ? 0 : alt[i - W] + 1; }
    // topo de cada coluna, para escorar a parede com madeira onde ela é reta
    const topo = new Int16Array(W).fill(-1); for (let x = 0; x < W; x++) for (let y = 1; y < H / 2; y++) if (alt[y * W + x] === 1) { topo[x] = y; break; }
    const chao = (x, y) => {
      const n = val(x / 34, y / 24, 9 + v) * .7 + val(x / 11, y / 8, 12 + v) * .3 + ba(x, y) * .05; let k = n > .62 ? 4 : n < .34 ? 2 : 3, c = ch[k];
      if (k === 4) c = mix(ch[3], ch[4], .6); if (k === 2) c = mix(ch[3], ch[2], .55);
      const [b, l, id] = cel(x, y, 23, 15, 31 + v);
      if (id > .64 && b > .1) { c = mix(ch[3], ch[id > .84 ? 5 : 4], .55); if (b < .2) c = l > 0 ? ch[5] : ch[2]; } else if (id > .64 && b > .05) c = ch[1];
      const h = R(x, y, 3); if (h > .994) c = ch[5]; else if (h > .988 || R(x, y - 1, 3) > .994) c = ch[2];
      if (t === 0) { const m = val(x / 16, y / 12, 50 + v) + ba(x, y) * .1; if (m > .74) c = mu[R(x, y, 5) > .8 ? 5 : R(x >> 1, y, 6) > .45 ? 3 : 2]; else if (m > .715) c = ch[2]; }
      if (t === 1) { const m = val(x / 26, y / 16, 50 + v); if (m > .66) { c = C('#c4eafa'); if (m < .68) c = C('#f4fdff'); else if ((x + y * 2 + (val(x / 9, y / 9, 3) * 12 | 0)) % 37 < 3) c = C('#ffffff'); else if (m > .8) c = C('#a4dcf4'); } }
      if (t === 2) { const [bb] = cel(x + 5, y, 44, 30, 71 + v), m = val(x / 30, y / 24, 55 + v), g = (m - .42) * .22; if (g > 0) { if (bb < g * .4) c = C('#ffe878'); else if (bb < g * .8) c = C('#ff9a30'); else if (bb < g * 1.2) c = C('#d84420'); else if (bb < g * 1.9) c = ch[1]; } }
      if (t === 3) { const [bb] = cel(x, y, 50, 34, 71 + v), m = val(x / 30, y / 24, 55 + v); if (m > .5 && bb < .035) c = C('#f0c8ff'); else if (m > .5 && bb < .075) c = C('#c07cf4'); if (R(x >> 1, y >> 1, 81) > .9965) c = C('#ffffff'); }
      return c;
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, a = alt[i]; let c;
      if (tip[i] === ALTO) {
        const d = dv[i]; const [b, l, id] = cel(x, y, 30, 22, 91), z = l + (id - .5) * .8;
        if (d < 2) c = roc[5]; else if (d < 4) c = roc[4];
        else { const m = roc[b < .07 ? 0 : z > .45 ? 3 : z > -.25 ? 2 : 1]; const k = Math.min(1, (d - 4) / 46 + .22 + ba(x, y) * .1); c = mix(m, vz, Math.min(.86, Math.round(k * 7) / 7)); }
        if (d >= 4 && d < 6) c = roc[1];
      } else if (a <= F) {
        const h = a / F, [b, l, id] = cel(x + 7, y - a * .1, 19, 13, 21 + v), z = l + (id - .5) * .8 - h * .5; let k = b < .07 ? 0 : b < .12 ? 1 : z > .62 ? 5 : z > .15 ? 4 : z > -.4 ? 3 : 2; if (h > .78 && k > 1) k--; if (a < 3) k = 0; else if (a < 6 && k > 1) k--; c = roc[k];
        const pend = 5 + R(x >> 2, 4, v) * 9 + Math.sin(x * .4) * 2;
        if (t === 0 && val(x / 14, 2, 7 + v) > .55 && a < pend) c = mu[a > pend - 2 ? 1 : R(x, y, 8) > .6 ? 4 : 2];
        if (t === 1) { const u = x % 7, g = R(x / 7 | 0, 3, v) * 17 - Math.abs(u - 3) * 4; if (a < 4 + Math.sin(x * .3) * 1.5) c = C('#ffffff'); else if (a < g + 4) c = C(u < 3 ? '#f4fdff' : u === 3 ? '#c8ecfc' : '#8cc8ec'); if (a > F - 4 - Math.sin(x * .23) * 2.5) c = C(a > F - 1 ? '#bcdcf0' : '#f4fbff'); }
        if (t === 2) { const m = val(x / 18, y / 18, 31 + v); if (m > .56 && b < .05) c = C('#ffd860'); else if (m > .5 && b < .1) c = C('#f0642c'); }
        if (t === 3 && R(x >> 1, y >> 1, 19) > .988) c = C('#e8c0ff');
        if (a >= F - 1) c = roc[0];
      } else {
        c = chao(x, y); const s = a - F, d = df[i];
        if (s <= 6) c = mix(c, vz, s <= 3 ? .55 : .3); else if (s < 14 && ba(x, y) > (s - 10) / 9) c = mix(c, vz, .16);
        if (d < 2) c = roc[0]; else if (d < 5) c = mix(c, vz, .45); else if (d < 11 && ba(x, y) > (d - 8) / 7) c = mix(c, vz, .18);
      }
      q.d[i] = c;
    }
    // cascalho no pé da parede
    for (let i = 0; i < 900; i++) { const x = 8 + R(i, 1, 60 + v) * (W - 16) | 0; for (let y = 2 + (R(i, 9, 60) * H * .7 | 0); y < H - 6; y++) if (alt[y * W + x] === F + 1) { if (R(i, 2, 60) > .45) { const r = 1.5 + R(i, 3, 60) * 2.6; q.esf(x, y + R(i, 4) * 3, r + .9, r * .8 + .9, M.vazio, { chapa: 1 }).esf(x, y + R(i, 4) * 3, r, r * .8, M.par); } break; } }
    if (t === 0) { // escoras e trilho
      for (let x = 30; x < W - 40; x += 1) { if ((x - 30) % 84) continue; const l = 58, tp = topo[x]; if (tp < 0 || topo[x + l] < 0) continue; let ok = true; for (let i = 0; i <= l + 6; i++) if (Math.abs(topo[x + i] - tp) > 13) ok = false; if (!ok) continue; const y0 = Math.min(topo[x + 3], topo[x + l]) + 5; for (const px of [x, x + l]) { q.ret(px - 1, y0, 9, topo[px + 3] + F + 3 - y0, '#2c1814').cx(px, y0, 7, topo[px + 3] + F + 2 - y0, '#b0703a'); for (let y = y0 + 6; y < topo[px + 3] + F; y += 7) q.ret(px + 2, y, 1, 4, '#7c4824'); } q.ret(x - 5, y0 - 1, l + 17, 9, '#2c1814').cx(x - 4, y0, l + 15, 7, '#c07c40').ret(x + 6, y0 + 3, 20, 1, '#8c5228').ret(x + 34, y0 + 4, 18, 1, '#8c5228'); for (const px of [x + 2, x + l + 2]) q.ret(px, y0 + 2, 3, 3, '#5a5a68').ret(px, y0 + 2, 1, 1, '#d8dce8'); }
      for (const Y0 of [[250, 730], [270, 700], [470, 760], [470, 760]][v]) { const yy = x => Math.round(Y0 + Math.sin(x / 70) * 10), li = x => { const i = yy(x) * W + x; return tip[i] !== ALTO && df[i] > 9; }; for (let x = 8; x < W - 8; x++) if (li(x) && x % 10 < 5) { const y = yy(x); for (let j = -3; j < 18; j++) q.s(x, y + j, Ra('#8a5430')[j === 17 || x % 10 === 4 ? 1 : x % 10 === 0 ? 4 : 3]); } for (let x = 8; x < W - 8; x++) if (li(x)) for (const j of [0, 12]) { const y = yy(x) + j; q.s(x, y, C('#e4e8f0')).s(x, y + 1, C('#9aa0b0')).s(x, y + 2, C('#4c4854')); } }
    }
    return q.cv();
  };

  /* ---- cristais e rochas ---- */
  const prisma = (q, x, y, h, w, inc, cor) => { const r = Ra(cor); for (let k = 0; k <= h; k++) { const a = k > h - w ? (h - k) / w * w : w, X0 = x + inc * k; for (let i = -a; i <= a; i++) q.s(X0 + i, y - k, r[i < -a * .35 ? (k > h - w ? 5 : 4) : i < a * .3 ? (k > h - w ? 5 : 3) : 2]); } q.s(x + inc * h * .45 - w * .6, y - h * .5, r[5]).s(x + inc * h * .5 - w * .6, y - h * .5 - 1, C('#ffffff')); return q; };
  const GEMA = { ametista: '#b060f0', esmeralda: '#28c870', rubi: '#f03050', diamante: '#90e4ff' }, METAL = { cobre: '#e87c34', ferro: '#6c94c8', prata: '#dfe8f4', ouro: '#ffc820', estelar: '#7c5cf0' };
  V.rocha = (t, v, m) => {
    const q = new P(24, 23), r = Ra(TEM[t].rocha), g = GEMA[m], cx = 12, cy = 14;
    if (g) prisma(q, 7, 12, 8, 2, -.25, g), prisma(q, 17, 12, 7, 2, .3, g), prisma(q, 12, 12, 11, 2.6, .04, g);
    for (let y = 5; y < 22; y++) for (let x = 1; x < 23; x++) { const u = (x - cx) / 10.4, w = (y - cy) / 7.8, k = 1 + (val(Math.atan2(w, u) * 1.5 + 9, v + 3, 3) - .5) * .4; if (Math.abs(u) ** 2.7 + Math.abs(w) ** 2.7 > k * .92) continue; const [b, l, id] = cel(x + v * 37, y + v * 11, 10, 8, 5), z = -u * .45 - w * .95 + (id - .5) * .75 + l * .25; q.s(x, y, r[b < .09 && w > -.45 ? 1 : z > .72 ? 5 : z > .22 ? 4 : z > -.4 ? 3 : z > -.85 ? 2 : 1]); }
    if (t === 1) for (let x = 2; x < 22; x++) for (let y = 4; y < 22; y++) if (q.g(x, y) && !g) { for (let j = 0; j < 2 + R(x >> 1, v) * 3; j++) q.s(x, y + j, C('#f8fdff')); break; }
    if (t === 0 && !m && v === 1) for (let x = 3; x < 14; x++) for (let y = 4; y < 22; y++) if (q.g(x, y)) { for (let j = 0; j < 1 + R(x >> 1, 5) * 4; j++) q.s(x, y + j, Ra('#6aa83c')[R(x, j) > .5 ? 4 : 3]); break; }
    if (t === 2 && !m) [[7, 13], [8, 14], [8, 15], [9, 16], [15, 11], [15, 12], [16, 13]].forEach(([x, y], i) => q.s(x + v, y, C(i % 3 ? '#ff8a30' : '#ffe070')));
    if (METAL[m]) [[7, 12, 3], [15, 10, 2.6], [12, 17, 2.7], [18, 16, 2.1], [6, 18, 1.7]].map(([x, y, s]) => [v === 1 ? 23 - x : x, y + (v === 2 ? 1 : 0), s]).forEach(([x, y, s]) => { q.esf(x, y + .4, s + 1.1, s + .8, '#241820', { chapa: 1 }).esf(x, y, s, s * .85, METAL[m], { k: .18 }); q.s(x - 1, y - 1, C('#ffffff')); if (s > 2.4) q.s(x, y - 1, C('#ffffff')); if (m === 'estelar') q.s(x + 1, y + 1, C('#8cf0ff')); });
    if (g) [[6, 17], [17, 18], [12, 15]].forEach(([x, y]) => q.esf(x, y, 1.7, 1.4, g, { k: .2 }));
    return q.cont(.2).cv();
  };
  V.enfeites = add => {
    TEM.forEach((M, t) => {
      for (let v = 0; v < 2; v++) { const q = new P(22, 38), r = Ra(M.par), h = v ? 21 : 31; for (let k = 0; k < h; k++) { const a = 1 + (1 - k / h) ** 1.4 * 7.5 + (k % 6 === 0 ? 1 : 0); for (let x = -Math.round(a); x <= a; x++) q.s(11 + x + Math.sin(k * .3) * .8, 35 - k, r[k % 6 === 0 ? 2 : x < -a * .4 ? 5 : x < a * .1 ? 4 : x < a * .6 ? 3 : 2]); } if (t === 1) q.esf(11, 36 - h, 2, 2.6, '#ffffff'); add(`cv_ponta_${t}_${v}`, q.cont(.22).cv()); }
      const c = ['#7ce0a0', '#8ce8ff', '#ff9a3c', '#d880ff'][t], q = new P(30, 32); prisma(q, 7, 28, 13, 3, -.28, c); prisma(q, 23, 28, 11, 2.6, .32, c); prisma(q, 14, 29, 24, 4, .03, c); prisma(q, 19, 30, 13, 2.6, .16, c); q.esf(15, 29, 11, 2.6, TEM[t].rocha); add('cv_cristal_' + t, q.cont(.24).cv());
      const m = new P(24, 22), cc = ['#58d8c8', '#78b8ff', '#ff7040', '#f080e0'][t]; [[7, 12, 5, 8], [16, 8, 6, 12], [20, 16, 3.4, 4]].forEach(([x, y, w, h]) => { m.cx(x - 1, y, 3, h - (y + h > 20 ? y + h - 20 : 0), '#f4e8d8').esf(x, y, w, w * .72, cc, { meia: 1 }).ret(x - w + 1, y + 1, w * 2 - 1, 1, Ra(cc)[1]); m.s(x - 2, y - 2, C('#ffffff')).s(x + 1, y - 1, C('#ffffff')); }); add('cv_cogu_' + t, m.cont(.24).cv());
    });
    const q = new P(38, 30); q.esf(10, 24, 4, 4, '#5a5a68').esf(27, 24, 4, 4, '#5a5a68').esf(10, 24, 1.5, 1.5, '#d8dce8').esf(27, 24, 1.5, 1.5, '#d8dce8'); [[9, 9, '#e87c34'], [16, 7, '#9c8f8c'], [23, 7, '#ffc820'], [29, 9, '#6c94c8'], [13, 10, '#dfe8f4'], [20, 10, '#e87c34']].forEach(([x, y, c]) => q.esf(x, y, 4, 3.6, c)); for (let y = 11; y < 23; y++) { const a = 16 - (y - 11) * .35, r = Ra('#8a5a3c'); for (let x = -a; x <= a; x++) q.s(18.5 + x, y, r[(y - 11) % 4 === 3 ? 1 : x < -a * .5 ? 4 : x < a * .5 ? 3 : 2]); } q.cx(2, 10, 34, 3, '#8c94a4').cx(5, 12, 3, 10, '#8c94a4').cx(30, 12, 3, 10, '#8c94a4'); add('cv_carrinho', q.cont(.22).cv());
    const o = new P(26, 14); o.esf(8, 7, 5, 4.6, '#f4ecd8').cx(6, 10, 5, 2, '#e8dcc0').ret(5, 6, 2, 3, '#2a1a20').ret(9, 6, 2, 3, '#2a1a20').lin(13, 10, 22, 7, '#f4ecd8', 2); [[22, 6], [23, 8], [13, 9], [13, 12]].forEach(([x, y]) => o.esf(x, y, 1.6, 1.4, '#f4ecd8')); add('cv_ossos', o.cont(.24).cv());
    const l = new P(12, 22); l.cx(4, 9, 4, 11, '#8a5230').cx(2, 8, 8, 3, '#6a6a78').esf(6, 5, 3, 3.6, '#ffb030', { k: .4 }).esf(6, 6, 1.6, 2, '#fff4b0', { chapa: 1 }); add('cv_tocha', l.cont(.24).cv());
  };

  /* ---- monstros: 4 quadros cada, virados para a direita ---- */
  const olho = (q, x, y, w, h, cor = '#1c1424', br = '#ffffff') => { q.esf(x, y, w, h, cor, { chapa: 1 }); q.s(x - 1, y - 1, C(br)).s(x, y - 1, C(br)).s(x + 1, y + 1, C(br)); };
  const MO = {
    gosma: (q, f, t) => {
      const s = [0, 1, 2, 1][f], cor = ['#5ccc3c', '#48b8f0', '#f46a34', '#bc68f0'][t], r = Ra(cor), rx = 14 + s, h = 23 - s * 2, b = 37;
      if (t === 0) q.lin(21, b - h - 5, 21, b - h, '#4a9a2c', 2), q.esf(17, b - h - 5, 4, 2.2, '#8ce048', { a: .5 }).esf(26, b - h - 6, 4, 2.2, '#6cc834', { a: -.5 });
      if (t === 1) prisma(q, 15, b - h + 4, 7, 1.7, -.3, '#c4f0ff'), prisma(q, 27, b - h + 4, 7, 1.7, .3, '#c4f0ff'), prisma(q, 21, b - h + 3, 10, 2.2, 0, '#c4f0ff');
      if (t === 2) q.esf(21, b - h - 1, 5, 6, '#ff9a24', { chapa: 1 }).esf(21 + (f % 2 ? 1 : -1), b - h - 6, 2.4, 4, '#ff9a24', { chapa: 1 }).esf(21, b - h, 3, 4, '#ffe060', { chapa: 1 });
      if (t === 3) prisma(q, 17, b - h + 4, 9, 2, -.2, '#ff9cf0'), prisma(q, 25, b - h + 4, 8, 2, .25, '#8ce8ff');
      for (let y = 0; y <= h; y++) { const u = y / h, a = rx * Math.pow(1 - Math.pow(u, 2.5), .55) * (u < .12 ? .9 + u * .8 : 1); for (let x = -Math.round(a); x <= a; x++) { const nx = x / rx, l = -nx * .6 + (u - .45) * 1.15; q.s(21 + x, b - y, r[l > .72 ? 5 : l > .2 ? 4 : l > -.42 ? 3 : l > -.8 ? 2 : 1]); if (u < .34 && Math.abs(nx) < .62 && u > .08) q.s(21 + x, b - y, r[4]); } }
      q.esf(15, b - h * .75, 3.6, 2.2, '#ffffff', { chapa: 1, a: -.5 }).s(11, b - h * .56, C('#ffffff')).s(11, b - h * .56 + 1, C('#ffffff'));
      [[30, 9], [27, 5], [12, 7], [32, 14]].forEach(([x, y]) => q.s(x, b - y, r[5]).s(x + 1, b - y, r[5]).s(x, b - y + 1, r[2]));
      const y = b - h * .43; olho(q, 17, y, 2.4, 3.2); olho(q, 27, y, 2.4, 3.2); q.ret(12, y + 3, 3, 2, '#ff9cac').ret(30, y + 3, 3, 2, '#ff9cac').ret(20, y + 3, 5, 1, '#2a1424').ret(21, y + 4, 3, 1, '#e84860');
    },
    morcego: (q, f) => {
      const w = [-9, -3, 6, -1][f], A = Ra('#6c3c9c'), B = Ra('#b04c98'), by = 17 + [0, 1, -1, 0][f];
      for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const u = i / 16, topy = by - 2 + w * Math.sin(u * 1.7) - (u > .85 ? (u - .85) * 14 : 0), fundo = 12 * (1 - u * .62) - Math.abs(Math.sin(u * Math.PI * 3)) * -3.5 - 3; for (let j = 0; j < fundo; j++) { const osso = j < 2 || Math.abs(((u * 3) % 1) - .02) < .06; q.s(21 + s * (4 + i), topy + j, osso ? A[j < 1 ? 5 : 3] : B[j < 5 ? 2 : j > fundo - 2 ? 1 : 3]); } }
      for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = (9 - k) * .42; for (let x = -a; x <= a; x++) q.s(21 + s * (5 + k * .35) + x, by - 6 - k, Math.abs(x) < a - 1.2 ? C('#f090b8') : A[s < 0 ? 4 : 3]); }
      q.esf(21, by, 8, 7.6, '#7c48b0'); for (let i = 0; i < 9; i++) q.lin(15 + i * 1.5, by + 4 + i % 2, 15 + i * 1.5, by + 8 - Math.abs(i - 4) * .7, '#9c6cd0', 1, i % 2 ? 4 : 3); q.esf(21, by + 4, 4.4, 3, '#c8a0e8');
      olho(q, 17.5, by - 1, 2.4, 2.8, '#ffd830'); olho(q, 25, by - 1, 2.4, 2.8, '#ffd830'); q.ret(17, by - 1, 2, 3, '#2a1030').ret(25, by - 1, 2, 3, '#2a1030').ret(19, by + 3, 5, 1, '#2a1030').ret(19, by + 4, 1, 2, '#ffffff').ret(23, by + 4, 1, 2, '#ffffff').ret(21, by + 1, 1, 1, '#2a1030');
      q.lin(18, by + 8, 18, by + 10, '#5a3080', 2).lin(23, by + 8, 23, by + 10, '#5a3080', 2);
    },
    casca: (q, f, t) => {
      const s = [0, 1, 0, -1][f], y0 = [0, 0, 1, 0][f], g = ['#6cd890', '#8ce8ff', '#ff9a3c', '#e08cff'][t], c = '#f08848';
      [[8, 1], [13, -1], [29, 1], [34, -1]].forEach(([x, k]) => q.lin(x < 21 ? x + 4 : x - 4, 29, x, 32 - s * k, c, 3).lin(x, 32 - s * k, x + (x < 21 ? -1 : 1), 37 - Math.max(0, s * k), c, 2));
      for (const l of [-1, 1]) { const x = 21 + l * 16, y = 25 + s * l; q.lin(21 + l * 10, 29, x, y + 2, c, 3).esf(x, y, 5, 5, c).ret(x - 1, y - 6, 2, 6, '#000').d.forEach((k, i) => { if (k === C('#000')) q.d[i] = 0; }); }
      const r = Ra(TEM[t].rocha); for (let y = 8; y < 30; y++) for (let x = 6; x < 37; x++) { const u = (x - 21) / 14.5, w = (y - 29) / 20; if (Math.abs(u) ** 2.3 + Math.abs(w) ** 2.1 > 1) continue; const [b, l, id] = cel(x, y + 3, 11, 8, 9), z = -u * .5 - w * .95 - .35 + (id - .5) * .55 + l * .3; q.s(x, y + y0, r[b < .1 ? 1 : z > .55 ? 5 : z > .1 ? 4 : z > -.4 ? 3 : 2]); }
      prisma(q, 14, 14 + y0, 9, 2.4, -.3, g); prisma(q, 28, 14 + y0, 8, 2.2, .35, g); prisma(q, 21, 12 + y0, 11, 3, .04, g);
      q.esf(21, 30 + y0, 11, 4.4, '#3a1c24', { chapa: 1 }).esf(21, 33 + y0, 9, 3, c); olho(q, 16, 29 + y0, 2.5, 2.8, '#ffe860'); olho(q, 26, 29 + y0, 2.5, 2.8, '#ffe860'); q.ret(16, 28 + y0, 1, 3, '#2a1020').ret(26, 28 + y0, 1, 3, '#2a1020').ret(19, 33 + y0, 5, 1, '#6a2c1c');
    },
    fantasma: (q, f) => {
      const y0 = [0, -1, -2, -1][f], r = Ra('#a8ccf8');
      for (let y = 5; y < 37; y++) { const u = (y - 5) / 32, o = u > .45 ? Math.sin(y * .32 - f * 1.57) * (u - .45) * 9 : 0, a = u < .3 ? 11 * Math.sqrt(1 - ((.3 - u) / .3) ** 2) : 11 + (u - .3) * 3 - Math.max(0, u - .62) * 22; for (let x = -Math.round(a); x <= a; x++) { const nx = x / 12, l = -nx * .7 - (u - .4) * .9; if (u > .72 && Math.sin((x + f * 2) * 1.05) > 1.5 - (u - .72) * 5) continue; q.s(21 + x + o, y + y0, u > .8 && (x + y) % 2 ? r[5] : l > .55 ? C('#ffffff') : l > .05 ? r[5] : l > -.45 ? r[4] : r[3]); } }
      for (const s of [-1, 1]) q.esf(21 + s * 13, 21 + y0 + s * [0, 1, 0, -1][f], 4, 2.8, '#c8e0fc', { a: s * -.5 });
      q.esf(16.5, 15 + y0, 3, 4, '#1c2450', { chapa: 1 }).esf(25.5, 15 + y0, 3, 4, '#1c2450', { chapa: 1 }).esf(16.5, 15 + y0, 1.3, 1.8, '#58f0ff', { chapa: 1 }).esf(25.5, 15 + y0, 1.3, 1.8, '#58f0ff', { chapa: 1 }).esf(21, 22 + y0, 2.4, 3, '#1c2450', { chapa: 1 }).ret(11, 19 + y0, 3, 2, '#f8b0d8').ret(28, 19 + y0, 3, 2, '#f8b0d8');
      const lx = 36, ly = 26 + y0; q.lin(34, 21 + y0, lx, ly - 5, '#6a5040', 1).cx(lx - 3, ly - 4, 7, 2, '#c89030').ret(lx - 2, ly - 2, 5, 5, f % 2 ? '#ffe070' : '#fff0a0').cx(lx - 3, ly + 3, 7, 2, '#c89030');
    },
    vulto: (q, f) => {
      const y0 = [0, -1, -1, 0][f], r = Ra('#5434a0');
      for (let y = 4; y < 38; y++) { const u = (y - 4) / 34, a = u < .3 ? 10.5 * Math.sqrt(1 - ((.3 - u) / .3) ** 2) : 9 + (u - .3) * 9 + Math.sin(y * .5 + f) * .6, bar = 38 - Math.abs(Math.sin((y * 0 + f) * .8)) * 0; for (let x = -Math.round(a); x <= a; x++) { if (y > 31 + Math.sin((x + f * 1.6) * .95) * 4.2) continue; const nx = x / a, dob = Math.sin(x * .8 + u * 2) * .28, l = -nx * .75 - (u - .35) * .7 + (u > .35 ? dob : 0); q.s(21 + x, y + y0, r[l > .72 ? 5 : l > .3 ? 4 : l > -.25 ? 3 : l > -.7 ? 2 : 1]); } }
      q.esf(21.5, 14 + y0, 7.4, 7, '#0c0618', { chapa: 1 }); for (let a = 2.6; a < 6.9; a += .12) q.s(21.5 + Math.cos(a) * 8, 14 + y0 + Math.sin(a) * 7.6, C('#c89cff'));
      for (const x of [18, 25]) q.esf(x, 14 + y0, 2.3, 2, '#ff2c58', { chapa: 1 }).ret(x, 13 + y0, 1, 2, '#ffe0b0'); q.ret(18, 18 + y0, 1, 1, '#ff6c88').ret(20, 19 + y0, 1, 1, '#ff6c88').ret(22, 18 + y0, 1, 1, '#ff6c88').ret(24, 19 + y0, 1, 1, '#ff6c88');
      q.cx(17, 22 + y0, 9, 3, '#e8b030').esf(21.5, 23.5 + y0, 2.4, 2.4, '#58f0d8');
      for (const s of [-1, 1]) { const x = 21 + s * 14, y = 25 + y0 + s * [0, 1, 2, 1][f]; q.lin(21 + s * 8, 23 + y0, x, y, '#5434a0', 4); for (let i = -1; i < 2; i++) q.lin(x + i * 2 + 1, y + 2, x + i * 3 + 1, y + 7, '#f0e4ff', 1, i ? 3 : 5); }
      [[5, 12], [37, 9], [8, 33], [36, 34]].forEach(([x, y], i) => { const k = y - (f * 2 + i) % 5; q.s(x, k, C('#c89cff')).s(x, k + 1, C('#8c5ce8')); });
    },
  };
  V.monstro = (k, f, t) => { const q = new P(44, 42); MO[k](q, f, t); return q.cont(.22).cv(); };
})();
