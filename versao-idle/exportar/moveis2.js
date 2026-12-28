/* Segunda camada de arte dos interiores: paredes altas com lambri, janelas com cortina, móveis entalhados e enfeites. */
(function () {
  const X = PX, { C, Ra, R } = X, { p, it, mv, porta2, m, livros, L } = MV;
  const M = '#b8733a', ESC = '#7e4626', CLA = '#e0a860', OURO = '#e8b030', BR = '#f8f0e0';
  const flores = (q, x, y, l, z = 0) => l.forEach((c, i) => { const a = x + i * 3 + (R(i, z, 1) * 2 | 0), b = y + (R(i, z, 2) * 4 | 0); q.lin(a, b, a, b + 4, '#3f8a34').esf(a, b, 1.8, 1.8, c).s(a, b, C('#fff0a0')); });
  const FL = ['#f070a8', '#f8d040', '#ffffff', '#e8503c', '#a878e0', '#f8923c'];

  /* ---- paredes 64 x 64: sanca, papel, barra, lambri e rodapé ---- */
  const parede = (n, papel, f, mad = M, lambri = mad) => {
    const q = p(64, 64), r = Ra(papel), b = Ra(mad), l = Ra(lambri);
    for (let x = 0; x < 64; x++) {
      for (let y = 7; y < 42; y++) { let k = f(x, y); if (typeof k === 'string') q.s(x, y, C(k)); else q.s(x, y, r[y < 9 ? Math.max(1, k - 2) : y < 11 ? Math.max(1, k - 1) : k]); }
      [2, 5, 4, 3, 4, 2, 0].forEach((k, i) => q.s(x, i, b[k])); if (x % 4 < 2) q.s(x, 4, b[2]);
      [1, 5, 4, 2].forEach((k, i) => q.s(x, 41 + i, b[k]));
      for (let y = 45; y < 58; y++) { const a = x % 16, d = Math.min(a - 2, 13 - a, y - 47, 56 - y); q.s(x, y, l[a === 0 ? 1 : a === 15 ? 4 : d < 0 ? 3 : d === 0 ? (a === 2 || y === 47 ? 1 : 5) : 4 - (y > 52 ? 1 : 0)]); }
      [1, 5, 4, 3, 2, 0].forEach((k, i) => q.s(x, 58 + i, b[k]));
    }
    L['par_' + n] = q.cv();
  };
  const dam = (c1, c2) => (x, y) => { const a = (x + ((y - 8 >> 4) % 2 ? 8 : 0)) % 16 - 8, b = (y - 8) % 16 - 8, u = Math.abs(a), v = Math.abs(b); return u + v < 2 ? c2 : u + v === 4 && u !== v ? c1 : (u === 0 && v < 7) ? c1 : (u === 3 && v === 5) ? c1 : 4; };
  const rosas = (x, y) => { const a = (x + ((y - 8 >> 4) % 2 ? 8 : 0)) % 16, b = (y - 8) % 16, d = (a - 7) ** 2 + (b - 6) ** 2; return d < 2 ? '#fff0c8' : d < 7 ? '#d8607c' : (a === 7 && b > 8 && b < 13) || (b === 10 && a > 7 && a < 11) || (b === 11 && a > 3 && a < 7) ? '#6a9a58' : 4; };
  const folhas = (x, y) => { const a = x % 16, b = (y + (x >> 4 & 1) * 6) % 12; return a === 8 ? '#6f9a58' : (Math.abs(a - 8) === 5 - b && b > 1 && b < 5) || (Math.abs(a - 8) === 6 - b && b > 1 && b < 5) ? '#88b468' : a < 2 ? 5 : 4; };
  parede('creme', '#f0d8a8', dam('#dcae68', '#c8803c')); parede('verde', '#cfe0b0', folhas, '#a8683a'); parede('rosa', '#f4d0cc', rosas, '#c07a50', '#f0dccc');
  parede('azul', '#a8cce4', (x, y) => x % 16 < 3 ? 5 : x % 16 === 9 && y % 8 === 2 ? '#fffbe8' : x % 16 === 3 || x % 16 === 15 ? 3 : 4, '#e0e4ea', '#eef2f6');
  parede('roxo', '#8a74b0', (x, y) => { const a = (x + y) % 16, b = (x - y + 64) % 16; return a === 0 && b === 0 ? '#f8d868' : a === 0 || b === 0 ? '#c8a050' : (a === 8 && b === 8) ? 5 : 3; }, '#6a3c3a', '#7a4642');
  parede('branco', '#eef4f8', (x, y) => y > 33 && y < 38 ? (x + y) % 8 < 4 ? '#5ab0d8' : '#c8e8f4' : x % 8 === 0 || y % 8 === 1 ? 3 : 5, '#7ab4cc', '#dceaf2');
  const tab = (cor, z) => (x, y) => { const f = y / 7 | 0; return y % 7 === 6 ? 1 : y % 7 === 0 ? 5 : R(x >> 4, y, z) > .8 ? 2 : R(x >> 5, f, z) > .5 ? 4 : 3; };
  parede('tabua', '#c08448', tab(0, 5), '#8a5028', '#a8683a'); parede('escura', '#9a5e36', tab(0, 7), '#6a3a20', '#83492a');
  parede('tijolo', '#b4705a', (x, y) => { const f = y / 6 | 0, u = (x + (f % 2) * 6) % 12, z = R((x + (f % 2) * 6) / 12 | 0, f, 3); return y % 6 === 5 || u === 11 ? 1 : y % 6 === 0 ? 5 : z > .7 ? 4 : z < .25 ? 2 : 3; }, '#5f3a28', '#8c8488');
  { // vigas de madeira na frente das paredes de tábua e de tijolo
    for (const n of ['tabua', 'escura', 'tijolo']) { const g = L['par_' + n].getContext('2d'), q = p(64, 64), r = Ra('#6e3e22'); for (let y = 6; y < 58; y++) [1, 4, 3, 3, 2, 0].forEach((k, i) => q.s(29 + i, y, r[k])); g.drawImage(q.cv(), 0, 0); }
  }

  /* ---- pisos 64 x 64, com emendas mais suaves ---- */
  const chao = (n, f) => { const q = p(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const c = f(x, y); q.s(x, y, typeof c === 'string' ? C(c) : c); } L['piso_' + n] = q.cv(); };
  const meio = (a, b, k) => { let r = 0xff000000; for (const d of [0, 8, 16]) r += Math.round((a >> d & 255) * (1 - k) + (b >> d & 255) * k) << d; return r >>> 0; };
  const suave = cor => { const r = Ra(cor).slice(); r[1] = meio(r[3], r[1], .6); r[2] = meio(r[3], r[2], .6); r[5] = meio(r[4], r[5], .5); return r; };
  const tb = (cor, z) => { const r = suave(cor); return (x, y) => { const f = y >> 3, a = (x + f * 21) % 64, u = a % 32; return r[y % 8 === 7 ? 2 : u === 0 ? 2 : (u === 2 || u === 30) && (y % 8 === 2 || y % 8 === 5) ? 1 : y % 8 === 0 ? 5 : R(a >> 3, y, z) > .88 ? 3 : R(a >> 5, f, z) > .55 ? 4 : 3]; }; };
  chao('madeira', tb('#c98a4e', 1)); chao('claro', tb('#e0b070', 3));
  { const r = suave('#a5653a'); r[1] = r[2]; r[4] = meio(r[3], r[4], .6); r[5] = r[4]; chao('escuro', (x, y) => { const s = x + y >> 0, bloco = ((x >> 4) + (y >> 4)) % 2, a = bloco ? x % 16 : y % 16, b = bloco ? y % 16 : x % 16; return r[a % 4 === 3 ? 1 : b === 0 ? 1 : a % 4 === 0 ? 5 : R(a >> 2, (x >> 4) * 4 + (y >> 4), 2) > .5 ? 4 : 3]; }); }
  const lad = (a, b, c) => (x, y) => { const s = 16, i = x % s, j = y % s, r = Ra(((x >> 4) + (y >> 4)) % 2 ? a : b), d = Math.min(i, 15 - i) + Math.min(j, 15 - j); return d < 3 ? Ra(c)[d === 2 ? 2 : 4] : i === 0 || j === 0 ? r[2] : i === 1 || j === 1 ? r[5] : r[R(x >> 1, y >> 1, 4) > .93 ? 3 : 4]; };
  chao('xadrez', lad('#f4e4c4', '#dc9468', '#a85a3c')); chao('branco', lad('#e8f2f6', '#c4dfe8', '#7ab4cc')); chao('azul', lad('#94bcd0', '#7aa8c4', '#f0f4f0'));
  chao('marmore', (x, y) => { const r = Ra(((x >> 4) + (y >> 4)) % 2 ? '#e0d8e8' : '#b0a0c8'), i = x % 16, j = y % 16, v = Math.sin(x * .35 + Math.sin(y * .3) * 2.2 + (x >> 4) * 3); return r[i === 0 || j === 0 ? 2 : i === 1 || j === 1 ? 5 : v > .93 ? 3 : 4]; });
  { const r = Ra('#9c9298'); chao('pedra', (x, y) => { const f = y >> 4, o = f % 2 * 10, u = (x + o) % 64, l = u < 22 ? 0 : u < 38 ? 22 : 38, w = l === 38 ? 26 : l ? 16 : 22, a = u - l, b = y % 16, z = R(l, f, 6); return r[b === 15 || a === w - 1 ? 1 : b === 0 || a === 0 ? 5 : R(x >> 1, y >> 1, 9) > .94 ? 2 : z > .6 ? 4 : z < .3 ? 2 : 3]; }); }

  /* ---- janelas com cortina, varão e floreira ---- */
  const jan = (n, cor, noite) => {
    const q = p(46, 48), r = Ra(cor);
    q.cx(8, 5, 30, 35, BR);
    for (let y = 8; y < 36; y++) for (let x = 11; x < 35; x++) {
      const h = 27 + Math.sin(x * .35) * 2, lua = (x - 29) ** 2 + (y - 14) ** 2 < 9;
      q.s(x, y, C(noite ? (y > h ? '#16253c' : lua ? '#fff4c8' : R(x, y, 3) > .965 ? '#f8f4c0' : y < 18 ? '#1c2656' : '#2a3a74') : y > h ? (y > h + 4 ? '#58b03a' : '#7cd048') : Math.abs(y - 15 - Math.sin(x) * 1.2) < 2.4 && x % 13 < 8 ? '#ffffff' : y < 16 ? '#78c8f4' : '#a8e0fa'));
    }
    if (!noite) q.esf(16, 25, 3.4, 3.4, '#3f9a3a');
    q.cx(22, 8, 2, 28, BR).cx(11, 20, 24, 2, BR);
    for (let y = 4; y < 42; y++) { const w = y < 25 ? 13 - (y - 4) * .28 : 7.2 + (y - 25) * .16; for (let i = 0; i < w; i++) { const k = [4, 5, 4, 3, 2, 3][(i + (y < 25 ? 0 : 1)) % 6], t = y === 25 || y === 24; q.s(2 + i, y, t ? C(OURO) : r[k]).s(43 - i, y, t ? C(OURO) : r[k]); } }
    for (let x = 3; x < 43; x++) { const b = 8 + Math.abs(Math.sin(x * Math.PI / 10)) * 4; for (let y = 3; y < b; y++) q.s(x, y, r[y > b - 1.2 ? 5 : [5, 4, 3, 2, 3][x % 5]]); }
    q.lin(1, 2, 44, 2, '#c89038', 2).esf(1.5, 2.5, 1.8, 1.8, OURO).esf(44, 2.5, 1.8, 1.8, OURO);
    q.cx(6, 38, 34, 4, BR).cx(13, 36, 20, 7, '#c8683c'); flores(q, 14, 30, [...FL, FL[1]], n.length);
    m(n + (noite ? '_noite' : ''), q);
  };
  for (const [n, c] of [['janela', '#d8504a'], ['janela_az', '#4a88c8'], ['janela_vd', '#4f9a5a'], ['janela_rx', '#b46ac0'], ['janela_am', '#f0b848']]) { jan(n, c, false); jan(n, c, true); }

  /* ---- camas entalhadas com colcha ---- */
  const cama = (n, cor, w = 28, casal) => {
    const q = p(w + 6, 58), r = Ra(cor), mad = Ra(M), W = w + 4, me = 1 + W / 2;
    for (let y = 0; y < 22; y++) for (let x = 0; x < W; x++) { const alto = 7 - Math.sqrt(Math.max(0, 1 - ((x + .5 - W / 2) / (W / 2)) ** 2)) * 6; if (y >= alto) q.s(1 + x, 1 + y, mad[y < alto + 1 ? 5 : x < 1 ? 4 : x > W - 2 ? 1 : y < alto + 3 ? 4 : (x % 6 === 5 ? 1 : 3)]); }
    q.esf(me, 7, 3, 2.4, '#e8a860').s(me, 6, C('#fbe0a0'));
    q.cx(1, 20, W, 32, ESC); q.ret(3, 13, w, 36, '#fbf4e4');
    const trav = (x, l) => { q.esf(x + l / 2, 17, l / 2, 4.4, '#ffffff').esf(x + l / 2, 16.4, l / 2 - 2, 3, '#ffffff', { chapa: 1 }).lin(x + 2, 20, x + l - 3, 20, '#c0ccdc'); };
    if (casal) { trav(4, w / 2 - 2); trav(4 + w / 2, w / 2 - 2); } else trav(4, w - 2);
    for (let y = 25; y < 50; y++) for (let x = 3; x < w + 3; x++) { const i = (x - 3) % 8, j = (y - 25) % 8, par = ((x - 3 >> 3) + (y - 25 >> 3)) % 2, lo = Math.abs(i - 3.5) + Math.abs(j - 3.5); let k = par ? (lo < 2.2 ? 5 : lo < 3.6 ? 3 : 2) : (lo < 2.2 ? 2 : 4); if (x < 5) k = Math.min(5, k + 1); if (x > w) k = Math.max(1, k - 1); if (i === 0 || j === 0) k = Math.max(1, k - 1); q.s(x, y, r[k]); }
    for (let x = 3; x < w + 3; x++) { q.s(x, 22, C('#ffffff')).s(x, 23, C('#f4e8d0')).s(x, 24, C(x % 4 < 2 ? '#e8d0a8' : '#fff8e8')).s(x, 25, r[1]); }
    if (casal) for (const [a, b] of [[me - 3, 33], [me + 2, 33]]) q.esf(a, b, 3, 3, '#ffd0dc', { chapa: 1 }); if (casal) for (let i = 0; i < 6; i++) q.ret(me - 6 + i, 35 + i, 12 - i * 2, 1, '#ffd0dc');
    q.cx(1, 49, W, 7, M).ret(3, 52, W - 4, 1, mad[1]); for (const x of [1, W - 2]) q.cx(x, 46, 3, 11, M).esf(x + 1.5, 46, 2, 2, CLA);
    m(n, q);
  };
  cama('cama', '#d8483c', 30); cama('cama_azul', '#4a78c8'); cama('cama_verde', '#4a9a5a'); cama('cama_roxa', '#a05ac0'); cama('cama_ama', '#e8a83c', 24); cama('cama_p', '#50b0c8', 24); cama('cama_casal', '#c8405a', 46, true);

  /* ---- lareira até o teto ---- */
  for (const f of [0, 1, 2]) {
    const q = p(56, 82); X.pedraria(q, 9, 0, 38, 32, '#b0a49e', 9, 7); X.pedraria(q, 3, 32, 50, 46, '#a4989a', 10, 8);
    q.cx(0, 28, 56, 4, CLA).cx(2, 32, 52, 4, M).cx(5, 36, 4, 5, M).cx(47, 36, 4, 5, M);
    for (let y = 0; y < 34; y++) { const a = y < 8 ? 11 + Math.sqrt(1 - ((8 - y) / 8) ** 2) * 4 : 15; q.ret(28 - a, 43 + y, a * 2, 1, y < 3 ? '#0e080c' : '#1c1014'); }
    for (let y = 0; y < 34; y += 5) q.cx(9, 44 + y, 4, 5, '#c0b4ae').cx(43, 44 + y, 4, 5, '#c0b4ae');
    q.lin(17, 74, 38, 71, '#6a3c1e', 3).lin(18, 70, 39, 74, '#8a5028', 3); q.esf(17, 73, 2, 2, '#d8a060').esf(39, 72, 2, 2, '#d8a060');
    [[20, 13], [25, 19], [31, 17], [36, 11]].forEach(([x, h], i) => { const a = h + ((f * 2 + i) % 3) * 2 - 2; for (let y = 0; y < a; y++) { const w = Math.sin(Math.min(1, (1 - y / a) * 1.15) * 1.5) * 4.6; q.ret(x - w + Math.sin(y * .6 + f * 2 + i) * 1.1, 71 - y, w * 2, 1, y < a * .3 ? '#fff4b8' : y < a * .55 ? '#ffd050' : y < a * .8 ? '#f8922c' : '#e0502c'); } });
    for (let x = 14; x < 43; x += 4) q.lin(x, 66, x, 76, '#3a3440'); q.lin(13, 67, 43, 67, '#5a5464').cx(1, 77, 54, 4, '#8a8088');
    q.cx(5, 20, 6, 8, '#4a78c8'); flores(q, 5, 14, FL.slice(0, 3)); q.cx(45, 18, 3, 10, BR).s(46, 17, C('#f8a830')).s(46, 16, C('#ffe080')).cx(50, 21, 3, 7, BR).s(51, 20, C('#f8a830')).s(51, 19, C('#ffe080'));
    q.cx(17, 8, 22, 17, '#c89038').ret(19, 10, 18, 13, '#8ad0f4').ret(19, 17, 18, 6, '#6cc42c').esf(32, 13, 2, 2, '#fff0a0').esf(25, 17, 4, 3, '#4a9a3a').ret(19, 20, 18, 1, '#4aa8dc');
    m('lareira_' + f, q);
  }

  /* ---- assentos e mesas ---- */
  const sofa = (n, c, w = 54, alm = '#f8d880') => { const q = p(w, 36), r = Ra(c), a = (w - 18) / 2; q.esf(w / 2, 11, w / 2 - 4, 10, c).cx(4, 8, w - 8, 12, c); for (let x = 8; x < w - 8; x += 6) q.s(x, 7, r[1]).s(x + 3, 11, r[1]).s(x, 8, r[5]); for (let i = 0; i < (w > 40 ? 2 : 1); i++) { const l = w > 40 ? a : w - 18; q.cx(9 + i * a, 15, l, 9, c).ret(10 + i * a, 15, l - 2, 2, r[5]); } q.ret(8, 24, w - 16, 6, r[2]).ret(8, 24, w - 16, 1, r[0]); for (const x of [1, w - 10]) q.cx(x, 14, 9, 17, c).esf(x + 4.5, 14, 4.5, 4, c).esf(x + 4.5, 14, 2, 1.8, r[5] && c, { chapa: 1 }); q.cx(4, 31, 4, 4, ESC).cx(w - 8, 31, 4, 4, ESC); q.cx(12, 9, 9, 9, alm).ret(15, 12, 3, 3, '#ffffff'); if (w > 40) { q.cx(w - 21, 9, 9, 9, '#fffaf0').ret(w - 18, 12, 3, 3, c); } m(n, q); };
  sofa('sofa', '#4a90a4'); sofa('sofa_v', '#c85048'); sofa('poltrona', '#c87a3c', 34, '#e8504a'); sofa('poltrona_vd', '#5a9a5a', 34, '#f8f0d8');
  const toalha = (n, cor, f, w = 46) => { const q = p(w + 2, 36), r = Ra(cor), b = Ra('#fff8ea'); q.cx(4, 24, 4, 11, ESC).cx(w - 6, 24, 4, 11, ESC); for (let y = 0; y < 28; y++) for (let x = 0; x < w; x++) { const cai = y > 19, on = cai ? 27 - (x % 8 < 4 ? 0 : 2) : 99; if (y >= on) continue; const xa = ((x >> 2) + (y >> 2)) % 2, bar = cai && y > on - 3; q.s(x + 1, y + 1, bar ? r[3] : xa ? r[cai ? 2 : 3] : b[cai ? 3 : 5]); } for (let x = 1; x < w; x++) q.s(x, 20, r[1]); f(q); m(n, q); };
  const prato = (q, x, y, c) => q.esf(x, y, 5, 3.4, '#ffffff', { chapa: 1 }).esf(x, y, 5, 3.4, '#e8eef4').esf(x, y - .4, 3, 1.8, c);
  toalha('mesa_posta', '#d8504a', q => { prato(q, 9, 9, '#e8a050'); prato(q, 38, 9, '#6cc42c'); q.cx(20, 9, 7, 8, '#5a90d0'); flores(q, 18, 2, FL.slice(0, 4), 3); q.cx(14, 13, 3, 4, '#f8d868').cx(31, 13, 3, 4, '#f8d868'); });
  toalha('mesa', '#5a9a6a', q => { q.esf(23, 11, 8, 4.4, '#c98a48').esf(20, 8, 3, 3, '#e8403c').esf(25, 8, 3, 3, '#f8b830').esf(23, 6, 3, 3, '#7ac83c').cx(6, 6, 8, 6, '#fffaf0').ret(8, 8, 4, 1, '#8a93a0'); });
  { const q = p(34, 24); q.esf(17, 9, 15, 7.5, M).esf(17, 8, 13, 5.6, CLA, { chapa: 1 }).cx(8, 14, 3, 9, ESC).cx(23, 14, 3, 9, ESC); q.esf(13, 7, 4, 3.2, '#ffffff').lin(17, 6, 19, 5, '#ffffff').s(13, 4, C('#e8503c')).cx(21, 7, 4, 3, '#ffffff').ret(22, 7, 2, 1, '#a8602c'); m('mesinha', q); }
  { const q = p(18, 28); q.cx(2, 1, 14, 14, M).ret(4, 4, 2, 9, Ra(ESC)[1]).ret(8, 4, 2, 9, Ra(ESC)[1]).ret(12, 4, 2, 9, Ra(ESC)[1]).esf(9, 1.8, 6, 1.6, CLA); q.cx(1, 14, 16, 7, '#d8604c').ret(2, 14, 14, 1, '#f8a890').cx(2, 21, 3, 6, ESC).cx(13, 21, 3, 6, ESC); m('cadeira', q); }

  /* ---- armários e estantes ---- */
  { const q = p(42, 60), r = Ra(ESC); q.cx(0, 0, 42, 5, CLA).cx(2, 5, 38, 53, M); for (let k = 0; k < 3; k++) { const y = 8 + k * 13; q.ret(5, y, 32, 11, r[0]); livros(q, 5 + (k === 1 ? 10 : 0), y, k === 1 ? 22 : k ? 32 : 22, 11, k + 12); q.cx(4, y + 11, 34, 2, CLA); } q.esf(32, 14, 3.4, 3.8, '#5ab0d8').cx(31, 9, 3, 2, '#5ab0d8').cx(7, 26, 5, 6, '#d8784a').esf(9, 24, 4, 3.4, '#5ab03a'); porta2(q, 5, 47, 16, 10); porta2(q, 21, 47, 16, 10); m('estante', q); }
  { const q = p(42, 60); q.cx(0, 0, 42, 5, CLA).cx(2, 5, 38, 53, M).ret(5, 8, 32, 27, '#5a3018'); for (const y of [9, 22]) { for (let i = 0; i < 4; i++) q.esf(9 + i * 8, y + 7, 3.6, 4, y === 9 ? '#ffffff' : ['#8ac8e8', '#f8c8d0', '#8ac8e8', '#f8e0a0'][i]).esf(9 + i * 8, y + 7, 1.6, 2, ['#5a90d0', '#e87a9a'][i % 2], { chapa: 1 }); q.ret(5, y + 12, 32, 1, Ra(CLA)[4]); } for (let y = 8; y < 35; y++) for (let x = 5; x < 37; x++) if ((x + y) % 22 < 3) q.s(x, y, C('#d8f0fa')); q.cx(20, 7, 2, 29, CLA); q.cx(1, 36, 40, 3, CLA); porta2(q, 4, 41, 17, 15); porta2(q, 21, 41, 17, 15); m('cristaleira', q); }
  { const q = p(38, 60); q.cx(0, 1, 38, 5, CLA).cx(2, 6, 34, 50, M); for (const x of [4, 20]) { porta2(q, x, 9, 14, 40); porta2(q, x + 2, 12, 10, 15); porta2(q, x + 2, 30, 10, 15); } q.cx(3, 50, 32, 5, M).cx(3, 56, 5, 3, ESC).cx(30, 56, 5, 3, ESC); q.esf(19, 3, 3, 2, '#e8a860'); m('guardaroupa', q); }
  { const q = p(36, 48); q.esf(18, 12, 10, 12, OURO).esf(18, 12, 8, 10, '#c0e4f4', { chapa: 1 }).lin(13, 14, 20, 6, '#ffffff', 2); q.por(mv(34, 24, 8, '#c98a5a', { topo: CLA }), 0, 22); [31, 38].forEach(y => { q.cx(3, y, 14, 6, '#c98a5a').cx(18, y, 14, 6, '#c98a5a').ret(9, y + 2, 3, 2, OURO).ret(24, y + 2, 3, 2, OURO); }); q.cx(4, 20, 4, 7, '#f0a0c0').esf(29, 23, 3, 4, '#8a70d0').s(29, 19, C(OURO)); m('comoda', q); }
  { const q = p(20, 36), g = Ra('#ffe49a'); q.cx(1, 18, 18, 4, CLA).cx(2, 22, 16, 12, M).cx(4, 25, 12, 6, M).ret(9, 27, 2, 2, OURO).cx(8, 12, 4, 6, '#d8604c'); for (let y = 0; y < 11; y++) q.ret(6 - y * .35, 2 + y, 8 + y * .7, 1, g[y === 10 ? 1 : y > 7 ? 3 : 5]); q.cx(2, 32, 3, 3, ESC).cx(15, 32, 3, 3, ESC); m('criado', q); }
  { const q = p(26, 52); q.cx(1, 1, 24, 50, '#e8f0ec').ret(2, 18, 22, 2, '#9ab0b0').ret(3, 2, 2, 46, '#ffffff').cx(20, 9, 2, 7, '#8a98a0').cx(20, 23, 2, 10, '#8a98a0'); q.ret(6, 6, 4, 4, '#f8d868').ret(8, 26, 7, 6, '#ffffff').ret(9, 28, 4, 1, '#e8503c').esf(13, 24, 1.4, 1.4, '#e8503c').ret(13, 9, 3, 3, '#7ac83c'); m('geladeira', q); }
  { const q = p(62, 42); q.por(mv(60, 38, 12, '#d8a060', { topo: '#e4e8ec', liso: 1 }), 0, 2); [3, 22, 41].forEach(x => { porta2(q, x, 17, 17, 6, '#d8a060'); porta2(q, x, 24, 17, 14, '#d8a060'); }); q.ret(22, 5, 17, 8, '#8a98a8').ret(23, 6, 15, 6, '#c0d4e0').cx(30, 0, 2, 7, '#a8b4c0').lin(30, 1, 34, 1, '#a8b4c0'); q.cx(4, 4, 12, 7, '#e8c080').ret(6, 6, 3, 3, '#e8503c').ret(10, 6, 4, 2, '#6cc42c').cx(45, 1, 5, 9, '#d8504a').cx(51, 4, 5, 6, '#f8f0d8').s(53, 3, C('#d8a060')); m('pia', q); }

  /* ---- enfeites de parede ---- */
  { const q = p(48, 24); q.cx(0, 0, 48, 3, CLA); for (const x of [1, 17, 32]) { porta2(q, x, 3, 15, 18, '#d8a060'); porta2(q, x + 3, 6, 9, 11, '#e4b478'); } m('armario_alto', q); }
  { const q = p(44, 22); q.lin(1, 2, 42, 2, '#8a93a0', 2); [[7, '#c8703c', 5], [18, '#8a93a8', 4.4], [28, '#c8703c', 4], [37, '#d8504a', 4.4]].forEach(([x, c, r]) => q.lin(x, 3, x, 10, '#5a4a4a', 2).esf(x, 14, r, r, c).esf(x, 14, r - 2, r - 2, Ra(c)[2] && c, { chapa: 1 })); m('panelas', q); }
  { const q = p(38, 24); q.cx(1, 16, 36, 3, CLA).cx(5, 19, 3, 4, ESC).cx(30, 19, 3, 4, ESC); q.cx(4, 10, 6, 6, '#d8784a').esf(7, 7, 4, 4, '#5ab03a').cx(14, 8, 5, 8, '#5a90d0').ret(15, 7, 3, 1, '#c8ccd4').cx(21, 9, 5, 7, '#f8d868').ret(22, 11, 3, 2, '#ffffff').cx(28, 11, 6, 5, '#ffffff'); flores(q, 28, 5, FL.slice(0, 2)); m('prateleirinha', q); }
  { const q = p(14, 22), g = Ra('#ffe49a'); q.cx(5, 12, 4, 8, OURO).lin(7, 18, 7, 10, OURO); for (let y = 0; y < 9; y++) q.ret(4 - y * .3, 2 + y, 6 + y * .6, 1, g[y > 6 ? 3 : 5]); m('arandela', q); }
  { const q = p(22, 30); q.esf(11, 14, 10, 13, OURO).esf(11, 14, 7.6, 10.6, '#b8dcec', { chapa: 1 }).lin(7, 16, 14, 7, '#ffffff', 2).lin(10, 19, 15, 13, '#dcf2fa').esf(11, 2, 3, 2, '#f8d868'); m('espelho', q); }
  { const q = p(68, 16); for (let i = 0; i < 68; i++) q.s(i, 1 + Math.sin(i / 68 * Math.PI) * 6, C('#7a5a3a')); for (let i = 0; i < 9; i++) { const x = 3 + i * 7, y = 2 + Math.sin((x + 3) / 68 * Math.PI) * 6; for (let k = 0; k < 7; k++) q.ret(x + k * .45, y + k, 6 - k * .9, 1, Ra(FL[i % 6])[k < 2 ? 4 : 3]); } m('guirlanda', q); }
  { const q = p(38, 30); q.cx(1, 2, 36, 5, M); [6, 18, 30].forEach(x => q.cx(x, 6, 2, 3, OURO)); q.cx(3, 9, 9, 18, '#4a7ab0').cx(3, 9, 3, 13, '#4a7ab0').ret(7, 10, 1, 16, '#2a4a78').cx(15, 8, 8, 11, '#d8504a').ret(15, 16, 8, 2, '#f8e0c0').esf(31, 11, 6, 3, '#e0b058').esf(31, 9, 3.6, 3, '#e0b058').ret(28, 10, 7, 1, '#c8483c'); m('cabideiro', q); }
  { const q = p(26, 34); q.lin(12, 0, 7, 12, '#a88a5a').lin(13, 0, 18, 12, '#a88a5a').cx(6, 12, 14, 8, '#d8784a'); X.folhagem(q, [[13, 11, 9, 5], [5, 18, 4, 6], [21, 19, 4, 7], [10, 24, 3, 6]], '#4aa84a', 7); m('trepadeira', q); }
  { const q = p(40, 28); q.cx(0, 0, 40, 28, '#c89038').cx(2, 2, 36, 24, '#e8b858'); for (let y = 4; y < 24; y++) for (let x = 4; x < 36; x++) q.s(x, y, C(y > 15 + Math.sin(x * .3) * 2 ? (y > 20 ? '#4a9a34' : '#7cc848') : y > 12 && Math.abs(x - 14) < (y - 6) ? '#8a7aa8' : y < 9 ? '#f8b878' : '#fcdca0')); q.esf(28, 10, 2.6, 2.6, '#fff4c0', { chapa: 1 }).cx(24, 16, 6, 4, BR).ret(23, 14, 8, 2, '#d8504a'); m('quadro_g', q); }
  const quadro = (n, w, h, f) => { const q = p(w, h); q.cx(0, 0, w, h, '#a8682c').cx(1, 1, w - 2, h - 2, '#e0a848').ret(3, 3, w - 6, h - 6, '#fbf4e0'); f(q); m(n, q); };
  quadro('quadro1', 24, 20, q => { q.ret(3, 3, 18, 8, '#8ad0f4').ret(3, 11, 18, 6, '#6cc42c').esf(16, 7, 2.4, 2.4, '#f8d040').esf(8, 10, 4.4, 3.4, '#4a9a3a').lin(8, 12, 8, 15, '#7a4a24', 2); });
  quadro('quadro2', 20, 24, q => { q.ret(3, 3, 14, 18, '#f8dcc8').cx(7, 13, 6, 7, '#4a78c8'); flores(q, 5, 6, FL.slice(0, 4), 5); });
  quadro('quadro3', 24, 20, q => { q.ret(3, 3, 18, 14, '#2a3a6a').ret(3, 12, 18, 5, '#3f7ab0').esf(15, 7, 2.6, 2.6, '#fff4c0', { chapa: 1 }).ret(14, 13, 3, 1, '#fff4c0').ret(13, 15, 5, 1, '#c8dcec').lin(7, 13, 7, 7, '#8a5028').ret(5, 8, 2, 4, '#ffffff'); });
  { const q = p(28, 30); q.cx(1, 4, 26, 25, '#fffaf0').cx(1, 4, 26, 8, '#d8483c').cx(6, 0, 2, 6, '#8a93a0').cx(20, 0, 2, 6, '#8a93a0').ret(9, 6, 10, 3, '#fff0d8'); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) q.ret(4 + i * 4, 14 + j * 5, 2, 3, i === 3 && j === 1 ? '#e03c40' : j === 0 && i < 1 ? '#fffaf0' : '#a0a8b4'); q.esf(18, 20, 3.4, 3.4, '#e03c40'); q.ret(16, 19, 4, 3, '#fffaf0'); m('calendario', q); }

  /* ---- enfeites de chão ---- */
  { const q = p(16, 30); q.esf(8, 21, 6.5, 8, '#4a80c0').cx(5, 11, 6, 4, '#4a80c0').ret(3, 20, 10, 2, '#f8f0e0'); flores(q, 2, 3, FL.slice(0, 5), 9); m('vaso_flor', q); }
  { const q = p(16, 22); q.cx(3, 13, 10, 8, '#d8784a').cx(2, 12, 12, 3, '#e88a58').esf(8, 7, 4, 6, '#4a9a4a').esf(3.6, 8, 2, 3, '#4a9a4a').esf(12.6, 7, 2, 3, '#4a9a4a').esf(8, 1.6, 1.6, 1.4, '#f070a8'); m('cacto', q); }
  { const q = p(18, 16); [['#4a78c8', 1], ['#d8483c', 3], ['#4a9a5a', 0], ['#e8a83c', 2]].forEach(([c, x], i) => q.cx(1 + x, 11 - i * 3, 14, 4, c).ret(12 + x, 12 - i * 3, 2, 2, '#fff4dc')); m('livros', q); }
  { const q = p(22, 20); q.esf(11, 13, 9.5, 6, '#c98a48').esf(11, 9, 8, 3.4, '#6a3c1e', { chapa: 1 }); for (let x = 2; x < 20; x += 3) q.lin(x, 11, x + 2, 17, '#8a5a2c'); q.esf(7, 7, 4, 4, '#e87a9a').esf(14, 7, 4, 4, '#5ab0d8').esf(11, 4, 3.4, 3.4, '#f8d868').lin(5, 5, 9, 9, '#ffc0d0').lin(12, 5, 16, 9, '#c0e8f8'); m('cesto', q); }
  { const q = p(32, 26); q.cx(1, 7, 30, 18, M).esf(16, 8, 15, 6, CLA, { meia: 1 }).cx(1, 8, 30, 4, CLA); for (const x of [4, 25]) q.cx(x, 4, 3, 21, '#8a93a0'); q.cx(14, 11, 5, 6, OURO).s(16, 14, C('#3a1c14')); m('arca', q); }
  { const q = p(26, 40); q.cx(2, 20, 22, 18, M); porta2(q, 4, 24, 18, 12); q.cx(1, 18, 24, 3, CLA).esf(10, 17, 7, 3, '#2a2030').esf(10, 17, 2, 1, '#e03c40', { chapa: 1 }); for (let i = 0; i < 9; i++) q.ret(17 - i * .3, 14 - i, 2 + i * .9, 1, Ra(OURO)[i > 6 ? 5 : 3]); q.esf(20, 5, 5, 4.4, OURO).esf(20, 5, 2.6, 2.2, '#8a5a1c', { chapa: 1 }); m('vitrola', q); }
  { const q = p(28, 24); q.cx(1, 10, 26, 13, '#c98a48').ret(3, 13, 22, 1, '#7a4a24').ret(3, 17, 22, 1, '#7a4a24'); [['#e8403c', 5], ['#f8923c', 10], ['#e8403c', 15], ['#7ac83c', 20], ['#f8b830', 23]].forEach(([c, x], i) => q.esf(x, 7 + i % 2 * 2, 3.6, 3.6, c).s(x, 4 + i % 2 * 2, C('#4a7a2a'))); m('caixote', q); }
  { const q = p(28, 24); q.cx(1, 10, 26, 13, '#b87a40').ret(3, 13, 22, 1, '#6a3c1e').ret(3, 17, 22, 1, '#6a3c1e'); X.folhagem(q, [[7, 7, 5, 4], [18, 7, 6, 4]], '#5ab83a', 4); q.lin(10, 8, 13, 12, '#f8923c', 3).lin(21, 6, 24, 11, '#f8923c', 3); m('caixote_v', q); }
  { const q = p(32, 24); for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) q.esf(4 + i * 6 + j * 3, 20 - j * 6, 3.3, 3.3, '#c98a4c').esf(4 + i * 6 + j * 3, 20 - j * 6, 2, 2, '#f0c890', { chapa: 1 }).s(4 + i * 6 + j * 3, 20 - j * 6, C('#a8682c')); m('lenha', q); }
  { const q = p(18, 20); q.esf(9, 13, 6, 6, '#b87840').esf(9, 13, 3, 3.6, '#e8bc88', { chapa: 1 }).esf(9, 6, 5, 4.6, '#b87840').esf(5, 2.6, 2, 2, '#b87840').esf(13, 2.6, 2, 2, '#b87840').s(7, 5, C('#1c1010')).s(11, 5, C('#1c1010')).ret(8, 7, 2, 1, '#1c1010').ret(6, 10, 6, 1, '#e03c40').esf(4, 18, 2, 1.8, '#b87840').esf(14, 18, 2, 1.8, '#b87840'); m('urso', q); }
  { const q = p(38, 16); q.cx(1, 5, 10, 8, '#d8483c').cx(7, 1, 4, 5, '#4a78c8').cx(14, 6, 9, 7, '#f8d040').cx(26, 6, 10, 7, '#4a9a5a'); [3, 9, 16, 21, 28, 34].forEach(x => q.esf(x, 13, 1.8, 1.8, '#3a3040')); q.ret(11, 11, 3, 1, '#5a5464').ret(23, 11, 3, 1, '#5a5464').esf(29, 5, 2, 2, '#e8a050').esf(33, 5, 2, 2, '#f070a8'); m('trem', q); }
  { const q = p(28, 38); q.lin(6, 36, 13, 1, M, 2).lin(21, 36, 14, 1, M, 2).cx(3, 25, 22, 3, CLA).cx(4, 5, 20, 20, '#fffaf0').ret(6, 7, 16, 8, '#a8dcf4').ret(6, 15, 16, 8, '#8ac850').esf(12, 14, 4, 4, '#e878a8').lin(12, 16, 12, 20, '#8a5028', 2).esf(19, 10, 2, 2, '#f8d040'); m('cavalete', q); }
  { const q = p(30, 40); q.lin(14, 22, 6, 38, ESC, 2).lin(15, 22, 24, 38, ESC, 2).lin(14, 20, 14, 36, ESC, 2); q.lin(4, 22, 25, 6, '#5a6ab0', 5).lin(23, 5, 27, 11, OURO, 3).cx(1, 21, 5, 4, OURO); m('telescopio', q); }
  { const q = p(36, 34); q.por(mv(34, 26, 11, M, { topo: CLA }), 0, 7); q.ret(5, 20, 24, 12, 0).cx(2, 18, 4, 15, '#4a4450').cx(28, 18, 4, 15, '#4a4450'); q.cx(8, 4, 18, 4, '#2a2838').cx(22, 4, 5, 10, '#2a2838').cx(8, 6, 4, 7, '#2a2838').ret(12, 5, 8, 1, OURO).esf(28, 7, 2.6, 2.6, '#8a93a0').cx(3, 11, 14, 5, '#e87a9a'); m('costura', q); }
  { const q = p(14, 30); q.cx(2, 12, 10, 17, '#6a8a9a').ret(2, 16, 10, 2, '#c0d0d8').lin(5, 2, 5, 14, '#d8483c', 2).lin(9, 0, 9, 14, '#4a78c8', 2).lin(9, 0, 11, 2, ESC); m('guardachuva', q); }
  { const q = p(24, 24); q.esf(12, 14, 11, 8, '#d8604c').esf(12, 12, 9, 5.6, '#f0907c').s(12, 11, C(OURO)); for (let i = 0; i < 6; i++) q.lin(12, 11, 12 + Math.cos(i * 1.05) * 9, 11 + Math.sin(i * 1.05) * 5, '#c04a3c'); m('pufe', q); }

  /* ---- pratos, um desenho para cada ---- */
  const I = X.I, pr = (k, f) => { I['p_' + k] = q => { q.esf(8, 11, 7.6, 4, '#f4f6fa').esf(8, 10.6, 5.8, 2.6, '#c4cedc', { chapa: 1 }); f(q); q.s(6, 2, C('#ffffff')).s(7, 1, C('#ffffff')).s(10, 2, C('#ffffff')).s(9, 3, C('#ffffff')); }; };
  window.D && Object.assign(D.PRATOS, { brasa: { nome: 'Nabo na brasa', cor: '#f0c0d8' }, recheada: { nome: 'Batata recheada', cor: '#e0a850' } });
  pr('brasa', q => q.esf(5, 9, 3, 3, '#f0b0d0').esf(11, 9, 3, 3, '#f0b0d0').lin(3, 8, 7, 8, '#7a3a28').lin(9, 8, 13, 8, '#7a3a28').lin(5, 5, 6, 7, '#4a9a34').lin(11, 5, 12, 7, '#4a9a34'));
  pr('recheada', q => q.esf(8, 9, 6, 3.6, '#c88a3c').esf(8, 7.6, 4.2, 2, '#fff0a8').s(6, 7, C('#4a9a34')).s(9, 8, C('#4a9a34')).s(10, 6, C('#d8483c')));
  pr('ovofrito', q => q.esf(8, 9.4, 6, 3, '#ffffff').esf(8, 8.6, 2.6, 2.2, '#f8b820'));
  pr('sopa', q => q.esf(8, 11, 7, 4.4, '#c8683c').esf(8, 8.4, 6, 2.4, '#f0a848', { chapa: 1 }).s(6, 8, C('#6cc42c')).s(10, 9, C('#e8503c')).s(8, 8, C('#ffffff')));
  pr('assado', q => q.esf(7, 9, 5, 2.8, '#c8884c').lin(12, 9, 14, 6, '#a86a34', 2).lin(12, 9, 14, 11, '#a86a34', 2).s(4, 8, C('#1c1010')).lin(6, 7, 7, 10, '#7a4422').lin(9, 7, 10, 10, '#7a4422'));
  pr('pamonha', q => q.cx(3, 6, 10, 6, '#f8d850').lin(3, 6, 6, 12, '#7ac83c', 2).lin(12, 6, 10, 12, '#7ac83c', 2).lin(3, 9, 12, 9, '#c8a040'));
  pr('salada', q => q.esf(5, 8, 3, 3, '#6cc42c').esf(9, 7, 3.4, 3, '#8ad848').esf(12, 9, 2.4, 2.4, '#5ab03a').esf(7, 10, 1.8, 1.8, '#e8403c').esf(11, 6, 1.6, 1.6, '#e8403c'));
  pr('bolo', q => q.cx(3, 5, 10, 7, '#f0c080').ret(3, 5, 10, 2, '#fffaf0').ret(3, 9, 10, 1, '#fffaf0').esf(8, 4, 1.6, 1.6, '#e8403c'));
  pr('moqueca', q => q.esf(8, 10, 7, 5, '#7a3a24').esf(8, 8, 6, 2.8, '#f08030', { chapa: 1 }).esf(6, 8, 2, 1.2, '#fff0d8').s(10, 8, C('#4a9a34')).s(9, 7, C('#e8403c')).s(11, 7, C('#4a9a34')));
  pr('torta', q => q.esf(8, 9, 6.6, 4, '#c88038').esf(8, 8, 5, 2.4, '#f0902c', { chapa: 1 }).lin(4, 8, 12, 8, '#f8d088').lin(8, 6, 8, 10, '#f8d088'));
  pr('tortam', q => q.esf(8, 9, 6.6, 4, '#d8a058').esf(8, 8, 5, 2.4, '#fff0d8', { chapa: 1 }).esf(5, 7, 1.7, 1.7, '#e8304a').esf(8, 6, 1.7, 1.7, '#e8304a').esf(11, 7, 1.7, 1.7, '#e8304a').esf(8, 9, 1.7, 1.7, '#e8304a'));
  pr('banquete', q => q.esf(8, 8, 5, 4, '#c87838').lin(12, 6, 14, 3, '#fff4e0', 2).esf(4, 10, 2, 1.8, '#e8403c').esf(12, 11, 2, 1.6, '#7ac83c').s(6, 6, C('#ffe0a0')).s(7, 5, C('#ffe0a0')));

  /* ---- minérios: pedra com veio da cor do metal ---- */
  window.D && Object.assign(D.ITENS, { prata: { nome: 'Minério de prata', cat: 'material' }, esmeralda: { nome: 'Esmeralda', cat: 'gema' }, diamante: { nome: 'Diamante', cat: 'gema' } });
  const lapida = (c, l) => q => { const r = Ra(c); l.forEach(([x0, x1], y) => { for (let x = x0; x <= x1; x++) q.s(x, y + 3, r[y < 2 ? 5 : x < x0 + 2 ? 4 : x > x1 - 2 ? 1 : (x + y) % 5 === 0 ? 5 : x < 8 ? 3 : 2]); }); q.s(5, 4, C('#ffffff')).s(6, 4, C('#ffffff')); };
  I.esmeralda = lapida('#2fb868', [[5, 10], [4, 11], [3, 12], [3, 12], [3, 12], [3, 12], [3, 12], [3, 12], [4, 11], [5, 10]]);
  I.diamante = lapida('#a8e8fc', [[4, 11], [3, 12], [2, 13], [2, 13], [3, 12], [4, 11], [5, 10], [6, 9], [7, 8]]);
  [['cobre', '#e07a3c'], ['ferro', '#7fa4d0'], ['prata', '#e8f0fa'], ['ouro', '#f8c428']].forEach(([k, c]) => { I[k] = q => { q.esf(6, 9, 5, 4.6, '#8a7e84').esf(11, 10, 4, 4, '#786c74').esf(5, 7, 2.6, 2.4, c).esf(10, 9, 2.6, 2.6, c).esf(8, 12, 1.8, 1.4, c).s(4, 6, C('#ffffff')).s(9, 8, C('#ffffff')).s(13, 4, C('#ffffff')).s(13, 3, C(c)).s(12, 4, C(c)).s(14, 4, C(c)).s(13, 5, C(c)); }; });

  /* ---- tapetes ---- */
  const tapete = (n, a, b, d, w = 78, h = 46) => { const q = p(w, h), r = Ra(a), s = Ra(b), t = Ra(d); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (x < 3 || x > w - 4) { if (y % 2 === 0 && y > 0 && y < h - 1) q.s(x, y, s[x === 0 || x === w - 1 ? 2 : 4]); continue; }
    const i = x - 3, W = w - 6, e = Math.min(i, W - 1 - i, y, h - 1 - y), u = Math.abs(i - (W - 1) / 2), v = Math.abs(y - (h - 1) / 2), k = u / (W * .34) + v / (h * .36), ao = (i + y) % 8, an = (i - y + 80) % 8;
    let c = e === 0 ? r[1] : e === 1 ? s[4] : e < 7 ? (e === 2 || e === 6 ? t[2] : (ao + an) % 8 === 0 || ao === an ? s[5] : t[3]) : e === 7 ? s[4] : e === 8 ? r[1] : k < .22 ? s[5] : k < .34 ? t[2] : k < .5 ? s[4] : k < .56 ? r[1] : k < .95 ? (ao === 0 || an === 0 ? t[4] : t[3]) : k < 1.02 ? s[4] : (ao === 4 && an === 4) ? s[4] : r[3];
    q.s(x, y, c); } L[n] = q.cv(); };
  tapete('tapete', '#c0403c', '#f8dca0', '#7a2c3c'); tapete('tapete_az', '#3f70b4', '#f4e8c8', '#28487c'); tapete('tapete_vd', '#4f9450', '#f8ecb4', '#2f6440'); tapete('tapete_rx', '#9a54a8', '#fcd8e0', '#643474'); tapete('tapete_g', '#b03c44', '#f4cc70', '#6c2438', 126, 70); tapete('passadeira', '#b03c44', '#f4cc70', '#6c2438', 36, 96);
  const redondo = (n, cs, rx = 32, ry = 21) => { const q = p(rx * 2 + 4, ry * 2 + 4); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const u = (x - rx - 1.5) / rx, v = (y - ry - 1.5) / ry, d = Math.sqrt(u * u + v * v), a = Math.atan2(v, u); if (d > 1 + (Math.sin(a * 30) > 0 ? 0 : -.05)) continue; const f = d * cs.length, k = Math.min(cs.length - 1, f | 0), r = Ra(cs[k]); q.s(x, y, r[f % 1 > .85 ? 2 : (Math.floor(a * (4 + k * 5)) % 2 ? 3 : 4)]); } L[n] = q.cv(); };
  redondo('tapete_red', ['#f8e0a8', '#d8604c', '#f8e0a8', '#4a90a4', '#f8e0a8', '#c04a44']); redondo('tapete_redaz', ['#fff4d0', '#5aa0d0', '#fff4d0', '#f0b848', '#4a78b8']); redondo('tapete_redvd', ['#fff4d0', '#e87a9a', '#fff4d0', '#6ab058', '#3f7a48']);
})();
