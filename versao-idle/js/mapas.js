/* Terreno dos três mapas (fazenda 72 x 50 blocos, vila e mina 48 x 34), pintado pixel a pixel: grama com lâminas, terra, penhascos, barrancos e calçamento. */
(function () {
  const X = window.PX, { P, Ra, R, val, cel, C } = X, G = {};
  G.tam = { fazenda: [72, 50], vila: [112, 76], mina: [84, 60] };
  G.est = { blocos: 1 }; // o que já foi aberto na fazenda: blocos de roça, vila, mina, pier, curral, trilha
  const seg = (x, y, [a, b, c, d]) => { const vx = c - a, vy = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - a - vx * t, y - b - vy * t); };
  const ret = (x, y, a, b, c, d) => x > a && x < c && y > b && y < d;
  const GRAMA = 0, TERRA = 1, AGUA = 2, PEDRA = 3, ALTO = 4, CHAO = 5, AREIA = 6;

  /* ---- fazenda ---- */
  const bloco = (x, y, [bx, by]) => { const m = 1.35, r = .9, dx = Math.max(bx - m + r - x, 0, x - (bx + 3 + m - r)), dy = Math.max(by - m + r - y, 0, y - (by + 3 + m - r)); return dx * dx + dy * dy < r * r; };
  const fazenda = (x, y) => {
    const topo = 3.9 + Math.sin(x * .45) * .5 + Math.sin(x * 1.3) * .2, g = G.est;
    if (y < topo || x < 1.1 + Math.sin(y * .6) * .4 || (x > 70.3 + Math.sin(y * .5) * .4 && y > 15.5) || (x > 69.6 && y < 9) || y > 49 + Math.sin(x * .5) * .4) return ALTO;
    if (((x - 56.6) / 6.2) ** 4 + ((y - 4.4) / 4.9) ** 4 < 1) return ALTO;
    if (((x - 59.5) / 9) ** 2 + ((y - 22) / 5) ** 2 + Math.sin(Math.atan2(y - 22, x - 59.5) * 5) * .06 < 1) return AGUA;
    if (((x - 31.7) / 4.6) ** 4 + ((y - 13) / 1.7) ** 4 < 1) return TERRA;
    for (let i = 0; i < g.blocos; i++) if (bloco(x, y, window.D.BLOCOS[i])) return TERRA;
    const c = (...l) => seg(x, y, l) < .85;
    if (g.vila && c(31, 12.9, 72, 12.7)) return TERRA;
    if (g.mina && (c(31, 12.9, 56, 12.7) || c(56, 10.8, 56, 13))) return TERRA;
    if (g.pier && (c(36, 13, 41.6, 14.5) || c(41.6, 14.5, 41.6, 19.8) || c(41.6, 19.8, 50.6, 20.2))) return TERRA;
    if (g.curral && (c(36, 13, 41.6, 14.5) || c(41.6, 14.5, 41.8, 28) || c(41.8, 28, 48, 34))) return TERRA;
    return GRAMA;
  };
  /* ---- vila ---- */
  const rio = G.rio = y => 66 + Math.sin(y * .3) * .6;
  // ruas de terra: norte (15), sul (52), transversais e a entrada de cada porta
  const VC = [[8, 15.6, 107, 15.6, 1], [8, 52.6, 107, 52.6, 1], [94, 15.6, 94, 61.5, 1], [28.5, 52.6, 28.5, 61.5, .9], [56, 52.6, 56, 61.5, .9], [80.5, 52.6, 80.5, 61.5, .9], [94, 23, 98, 23, .8], [94, 42, 97, 42, .8], [28.5, 15.6, 28.5, 52.6, 1], [56, 15.6, 56, 52.6, 1], [80.5, 15.6, 80.5, 52.6, 1], [28.5, 40.4, 13, 40.4, .7]];
  for (const x of [13, 24, 37, 49, 60.5, 75, 88, 99.5, 106]) VC.push([x, 13.4, x, 15.6, .8]); for (const x of [10, 21, 37, 60.5, 72.5, 87, 99.5, 106]) VC.push([x, 50.4, x, 52.6, .8]);
  for (const x of [13, 21.5, 42, 74, 88]) VC.push([x, 59.4, x, 61, .8]);
  const vila = (x, y) => {
    const praia = y - Math.sin(x * .35) * .4 - Math.sin(x * .11 + 1) * .8; if (praia > 69) return AGUA; // mar
    if (Math.abs(x - rio(y)) < 1.75) return AGUA;
    if (y < 2.6 + Math.sin(x * .5) * .5 + Math.sin(x * 1.4) * .15 || (x < 1 + Math.sin(y * .7) * .3 && Math.abs(y - 34.4) > 2.6) || x > 110.6 + Math.sin(y * .6) * .3) return ALTO;
    if (((x - 102.6) / 5.4) ** 4 + ((y - 23) / 3.4) ** 4 < 1) return AREIA; // parquinho
    if (ret(x, y, 3, 60.6, 63.2, 62.6) || ret(x, y, 68.4, 60.6, 108.6, 62.6)) return PEDRA; // calçadão
    if (y > 63.4 + Math.sin(x * .6) * .3) return AREIA;
    if (((x - 12) / 5.6) ** 2 + ((y - 43) / 2) ** 2 + Math.sin(Math.atan2(y - 43, x - 12) * 5) * .06 < 1) return AGUA;
    if (ret(x, y, 36.5, 28, 53.5, 41) || ret(x, y, 0, 33, 63.2, 36) || ret(x, y, 68.4, 33, 108, 36) || ret(x, y, 98.6, 31.2, 103.4, 34) || ret(x, y, 43.4, 25.6, 46.6, 29) || [10, 19.5, 61, 74, 87].some(a => ret(x, y, a - 1.1, 31.2, a + 1.1, 34)) || ret(x, y, 41, 50, 53, 53.6)) return PEDRA;
    if (VC.some(c => seg(x, y, c) < c[4])) return TERRA;
    return GRAMA;
  };
  // andares da mina: salões [x, y, raio x, raio y], corredores [x0, y0, x1, y1, meia largura] e ilhas de rocha no meio
  const SALAS = [
    { s: [[42, 16, 15, 9], [18, 32, 12, 9], [65, 30, 12, 10], [42, 46, 17, 8]], c: [[42, 16, 18, 32, 3.6], [42, 16, 65, 30, 3.6], [18, 32, 42, 46, 3.6], [65, 30, 42, 46, 3.6]], i: [[42, 20, 3.4, 2]] },
    { s: [[20, 17, 13, 9], [50, 16, 15, 8], [67, 33, 11, 11], [43, 45, 15, 9], [16, 43, 10, 9]], c: [[20, 17, 50, 16, 3.8], [50, 16, 67, 33, 4], [67, 33, 43, 45, 4], [43, 45, 16, 43, 3.6], [16, 43, 20, 17, 3]], i: [[50, 18, 4, 2], [43, 47, 4, 2.4]] },
    { s: [[42, 30, 34, 22]], c: [], i: [[25, 24, 4.6, 3], [55, 20, 5.4, 3], [41, 37, 6, 3.4], [23, 42, 4, 2.6], [63, 40, 4.4, 3]] },
    { s: [[42, 30, 14, 11], [42, 13, 11, 6], [16, 21, 10, 8], [69, 20, 10, 8], [22, 45, 11, 8], [63, 46, 12, 8]], c: [[42, 30, 42, 13, 3.6], [42, 30, 16, 21, 3.4], [42, 30, 69, 20, 3.4], [42, 30, 22, 45, 3.6], [42, 30, 63, 46, 3.6]], i: [[42, 32, 3.6, 2.2]] }];
  const mina = v => (x, y) => { const S = SALAS[v % 4], on = (a, k) => 1 + Math.sin(a * 3 + v * 2 + k) * .07 + Math.sin(a * 7 + v + k * 2) * .035, em = (l, p) => l.some(([a, b, c, d], k) => { const o = on(Math.atan2(y - b, x - a), k); return Math.abs((x - a) / (c * o)) ** p + Math.abs((y - b) / (d * o)) ** p < 1; }); return !em(S.i, 2) && (em(S.s, 3) || S.c.some(c => seg(x, y, c) < c[4])) ? CHAO : ALTO; };

  const EST = [['#74c228', '#f7a823'], ['#55b428', '#f9ae28'], ['#c8a62c', '#ee9434'], ['#e9f0f3', '#e9b46c']];
  const TEM = [['#a87a52', '#8a6242', '#2a1a1a'], ['#8fb4d0', '#6c94bc', '#16203a'], ['#8a5a56', '#744048', '#260e14'], ['#8f78b4', '#6e5698', '#1a1030']];
  G.tipo = { fazenda, vila };

  G.pinta = (nome, est, v = 0) => {
    const W = G.tam[nome][0] * 16, H = G.tam[nome][1] * 16;
    const f = nome === 'mina' ? mina(v) : nome === 'vila' ? vila : fazenda, q = new P(W, H), t = new Uint8Array(W * H), cave = nome === 'mina';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const jx = (val(x / 3.2, y / 3.2, 1) - .5) * 6 + (val(x / 9, y / 9, 2) - .5) * 7, jy = (val(x / 3.2, y / 3.2, 3) - .5) * 5 + (val(x / 9, y / 9, 4) - .5) * 6, k = f(x / 16, y / 16); t[y * W + x] = k === PEDRA ? PEDRA : f((x + jx) / 16, (y + jy) / 16) === PEDRA ? k : f((x + jx) / 16, (y + jy) / 16); }
    const g = Ra(EST[est % 4][0]), ge = Ra(est === 0 ? '#5cb024' : est === 1 ? '#40a026' : est === 2 ? '#b48c28' : '#dbe7ed'), d = Ra(EST[est % 4][1]), agua = Ra(est === 3 ? '#7cc8e4' : '#2ea2e4'), pd = Ra('#b9a68e'), roc = Ra(cave ? TEM[est][1] : '#a87c4e'), chao = cave && Ra(TEM[est][0]), FACE = cave ? 34 : 29;
    const grama = (x, y) => { const e = val(x / 46, y / 40, 9) + (val(x / 5, y / 5, 8) - .5) * .12 > .56, r = e ? ge : g, cx = Math.floor(x / 9), cy = Math.floor(y / 8), h = R(cx, cy, 5); if (h < (est === 3 && !cave ? .16 : .3)) { const a = x - cx * 9 - Math.floor(h * 9), b = y - cy * 8 - Math.floor(R(cx, cy, 6) * 4); if ((a === 0 || a === 3) && b === 0) return r[4]; if ((a === 0 && b === 1) || (a === 3 && b === 1) || (a === 1 && b === 2) || (a === 2 && b === 2)) return r[2]; if (a === 1 && b === 0) return r[3]; } return R(x, y, 7) > .985 ? r[4] : r[3]; };
    const terra = (x, y) => { const l = nome === 'fazenda' && laje(x, y); if (l) return l; const c = cel(x, y, 26, 19, 12), n = R(x, y, 3); if (c[2] > .8 && c[0] > .74) return d[c[1] > .1 ? 5 : c[1] > -.5 ? 4 : 1]; const cx = x / 13 | 0, cy = y / 9 | 0, h = R(cx, cy, 15); if (h > .7) { const a = x - cx * 13 - 2, b = y - cy * 9 - 3; if (b === 0 && a >= 0 && a < 5) return d[2]; if (b === 1 && a > 0 && a < 6) return d[4]; } return n > .992 ? d[2] : n > .984 ? d[5] : d[3]; };
    // trilhas de tábuas entre os blocos da roça
    const tb = Ra(est === 3 ? '#c99a62' : est === 2 ? '#cc7c34' : '#d8922e');
    const laje = (x, y) => { const tx = x >> 4, ty = y >> 4; if (!G.est.trilha || tx < 23 || tx > 39 || ty < 14 || ty > 26) return 0; const li = ty % 4 === 2, co = tx % 4 === 3; if (!li && !co) return 0; const a = li ? x : y, b = (li ? y : x) & 15, n = a / 6 | 0, u = a % 6, z = R(n, li ? ty : 90 + tx, 77), lo = 2 + (z * 37 % 3 | 0), hi = 13 - (z * 91 % 3 | 0); if (z > .94 || u === 5 || b < lo || b > hi) return 0; if (u === 0 || u === 4 || b === lo || b === hi) return tb[1]; return z > .7 ? tb[u === 1 ? 5 : 4] : z > .3 ? tb[u === 1 ? 4 : 3] : tb[u === 1 ? 3 : 2]; };
    const pisocave = (x, y) => { const c = cel(x, y, 24, 15, 31), n = R(x, y, 3); if (c[0] < .035) return chao[2]; return n > .988 ? chao[2] : n > .978 ? chao[4] : c[2] > .7 ? chao[4] : c[2] < .15 ? chao[2] : chao[3]; };
    const ar = Ra(est === 3 ? '#e6e2dc' : est === 2 ? '#eecb92' : '#f4d89c');
    const alt = new Int16Array(W).fill(cave ? 0 : 999), ag = new Int16Array(W).fill(99), gr = new Int16Array(W).fill(99);
    const T = (x, y) => t[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = t[y * W + x]; let c;
      alt[x] = k === ALTO ? 0 : alt[x] + 1; ag[x] = k === AGUA ? ag[x] + 1 : 0; gr[x] = k === GRAMA || k === ALTO ? 0 : gr[x] + 1;
      const face = alt[x] > 0 && alt[x] <= FACE + Math.round((val(x / 6, 1, 5) - .5) * 5);
      if (k === ALTO) {
        const baixo = T(x, y + 1) !== ALTO || T(x, y + 2) !== ALTO, lado = T(x - 1, y) !== ALTO || T(x + 1, y) !== ALTO;
        if (cave) c = baixo || lado ? roc[4] : T(x, y + 5) !== ALTO || T(x - 4, y) !== ALTO || T(x + 4, y) !== ALTO || T(x, y - 4) !== ALTO ? roc[1] : R(x, y, 2) > .97 ? roc[1] : C(TEM[est][2]);
        else c = baixo || lado ? g[1] : T(x, y + 5) !== ALTO ? g[(x + y) % 5 < 2 ? 5 : 4] : T(x, y - 3) !== ALTO && y > 3 ? g[2] : grama(x, y);
      } else if (face) {
        const [b, l, id] = cel(x + 7, y - alt[x] * .15, 13, 10, 21), h = alt[x] / FACE, z = l + (id - .5) * .7 - h * .35; c = roc[b < .1 ? (h > .7 ? 0 : 1) : z > .62 ? 5 : z > .18 ? 4 : z > -.32 ? 3 : 2];
        if (alt[x] < 4) c = roc[0]; if (!cave && alt[x] < 3 + R(x >> 1, 4) * 6) c = g[alt[x] < 3 ? 2 : 1];
      } else if (alt[x] <= FACE + 7 && k !== AGUA) { const s = alt[x] <= FACE + 5; c = cave ? (s ? chao[1] : pisocave(x, y)) : k === TERRA ? d[s ? 1 : 2] : ge[s ? 1 : 2]; }
      else if (k === AGUA) {
        if (nome === 'vila' && y > 1050 && (y > 1104 || Math.abs(x / 16 - rio(y / 16)) > 2.4)) { const o = Math.min(ag[x], ag[x] > 90 && y < 1160 && Math.abs(x / 16 - rio(y / 16)) < 2.4 ? y - 1104 + 16 : 999) + Math.round((val(x / 14, y / 30, 61) - .5) * 6), n = val(x / 30, y / 9, 17) + (R(x >> 2, y >> 1, 5) - .5) * .08; c = o < 3 ? ar[2] : o < 6 ? C('#f4fdff') : o < 9 ? agua[5] : o === 13 || o === 14 ? C('#d8f6ff') : o < 26 ? agua[5] : o < 48 ? agua[4] : n > .72 ? agua[4] : n < .3 ? agua[2] : agua[3]; }
        else if (ag[x] < 9) { const [b, l] = cel(x, y, 9, 7, 6), r = est === 3 ? Ra('#c8d4e0') : Ra('#a5764a'); c = ag[x] < 2 ? r[0] : r[b < .12 ? 1 : l > .3 ? 4 : l > -.2 ? 3 : 2]; } else if (ag[x] < 13) c = agua[2]; else { const n = val(x / 26, y / 13, 17) + (R(x >> 2, y >> 1, 5) - .5) * .06; c = agua[T(x, y + 2) !== AGUA || T(x - 2, y) !== AGUA || T(x + 2, y) !== AGUA ? 4 : n > .7 ? 4 : n < .2 ? 2 : 3]; }
      } else if (k === PEDRA) { const [b, l, id] = cel(x, y, 12, 9, 41), z = l + (id - .5) * .9; c = pd[b < .11 ? 1 : z > .55 ? 5 : z > -.05 ? 4 : z > -.5 ? 3 : 2]; if (T(x, y - 2) !== PEDRA) c = pd[1]; }
      else if (k === AREIA) { const n = val(x / 22, y / 7, 71) + (R(x, y, 72) - .5) * .12, u = T(x, y + 5) === AGUA || T(x, y + 9) === AGUA; c = gr[x] < 2 ? ge[0] : gr[x] < 4 ? ar[2] : u ? ar[2] : n > .66 ? ar[5] : n < .3 ? ar[3] : ar[4]; if (!u && R(x >> 1, y, 73) > .994) c = ar[2]; }
      else if (k === CHAO) c = pisocave(x, y);
      else if (k === TERRA) c = gr[x] < 2 ? ge[0] : gr[x] < 4 ? d[1] : gr[x] < 6 ? d[2] : terra(x, y);
      else { const b = T(x, y + 1), e = T(x - 1, y), dd = T(x + 1, y), z = n => n !== GRAMA && n !== ALTO; c = z(b) || z(e) || z(dd) ? ge[1] : z(T(x, y + 3)) || z(T(x, y + 2)) ? g[(x + y) % 4 < 2 ? 5 : 4] : z(T(x, y - 1)) || z(T(x, y - 2)) ? ge[2] : grama(x, y); }
      q.d[y * W + x] = c;
    }
    if (!cave) { // borda de folhas por cima da terra
      const F = ['.ab.', 'abbc', 'bbcd', '.cd.'];
      for (let y = 6; y < H - 6; y++) for (let x = 4; x < W - 4; x++) { if (T(x, y) !== GRAMA || R(x, y, 33) > .34) continue; const b = T(x, y + 1), e = T(x - 1, y), dd = T(x + 1, y), a = T(x, y - 1), v = n => n === TERRA || n === PEDRA || n === AREIA; if (!(v(b) || v(e) || v(dd) || v(a))) continue; const z = R(x, y, 34) > .5 ? 1 : 0; F.forEach((l, j) => { for (let i = 0; i < 4; i++) if (l[i] !== '.') q.s(x + i - 2, y + j - 2, g[Math.max(0, { a: 5, b: 4, c: 3, d: 1 }[l[i]] - z)]); }); }
    }
    const cvs = q.cv(); cvs.tipos = t; cvs.ondas = [];
    for (let i = 0; i < 9000 && cvs.ondas.length < 90; i++) { const x = R(i, 1, 51) * W | 0, y = R(i, 2, 51) * H | 0; if (T(x, y) === AGUA && T(x + 9, y) === AGUA && T(x - 3, y) === AGUA && T(x, y - 14) === AGUA) cvs.ondas.push([x, y, R(i, 3, 51)]); }
    return cvs;
  };
  G.ok = (nome, x, y) => { const f = G.tipo[nome]; return [[0, 0], [-1, 0], [1, 0], [0, .5], [0, -2]].every(([a, b]) => f(x + a, y + b) === GRAMA); };
  G.TEM = TEM; G.EST = EST; window.MAPA = G;
})();
