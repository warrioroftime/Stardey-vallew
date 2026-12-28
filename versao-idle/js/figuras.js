/* Desenhos recortados das folhas em arte/ (ver tools/recortar.py). Trocam as versões feitas por código em pixel.js. */
(function () {
  const X = window.PX, F = window.FOLHA, { M, R } = X, dec = {};
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const a = Math.max(r, g, b), i = Math.min(r, g, b), l = (a + i) / 2, d = a - i; if (!d) return [0, 0, l]; return [(60 * (a === r ? (g - b) / d + 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4)) % 360, d / (1 - Math.abs(2 * l - 1)), l]; };
  const cor = (h, s, l) => { s = Math.min(1, s); l = Math.min(.97, l); const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return (255 << 24 | f(4) << 16 | f(8) << 8 | f(0)) >>> 0; };
  // devolve uma pintura nova; muda(h, s, l, x, y) pode devolver [h, s, l]
  const pega = (n, muda) => {
    const s = F[n], b = dec[n] || (dec[n] = Uint8Array.from(atob(s.d), c => c.charCodeAt(0))), q = new X.P(s.w, s.h);
    const pal = s.pal || (s.pal = s.p.match(/.{6}/g).map(c => [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)))), hs = s.hs || (s.hs = pal.map(c => hsl(...c)));
    for (let i = 0; i < b.length; i++) { if (!b[i]) continue; const k = b[i] - 1, c = pal[k], m = muda && muda(...hs[k], i % s.w, Math.floor(i / s.w)); q.d[i] = m ? cor(...m) : (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
    return q;
  };
  const quadro = (q, w, h, inv) => new X.P(w, h).por(q, Math.floor((w - q.w) / 2), h - q.h, inv);
  const neva = (q, n = 7) => { const o = q.d.slice(), b = X.Ra('#eef2f5'); for (let x = 0; x < q.w; x++) { let y = 0; while (y < q.h && !o[y * q.w + x]) y++; if (y > q.h * .72) continue; const a = n + (R(x >> 2, 3, 7) - .5) * 5; for (let j = 0; j < a; j++) if (q.g(x, y + j)) q.s(x, y + j, b[j < 2 ? 5 : j > a - 2 ? 3 : 4]); } return q; };
  // ergue uma das pernas: metade de baixo do desenho sobe um pixel
  const passo = (q, f, r) => { if (!f) return q; const o = q.d.slice(), m = q.w / 2; for (let y = q.h - r; y < q.h; y++) for (let x = 0; x < q.w; x++) if (f === 1 ? x < m : x >= m) q.d[y * q.w + x] = y + 1 < q.h ? o[(y + 1) * q.w + x] : 0; return q; };
  // cores mais vivas, para combinar com o cenário
  const viva = (h, s, l) => h > 58 && h < 120 && l > .42 ? [94, Math.max(.6, s * 1.3), l * .82] : [h, s * (s < .1 ? 1 : 1.32), l > .5 ? l * 1.02 : l * .97];
  const obj = X.obj = (n, neve) => M('fo' + n + (neve ? 1 : 0), () => (neve ? neva(pega(n, viva), 4) : pega(n, viva)).cv());

  /* ---- construções ---- */
  const JAN = { casa: [256, 164, [[499, 312, 28, 40], [421, 432, 30, 40], [573, 432, 32, 40]]], apiario: [1332, 172, [[1519, 332, 36, 36]]] };
  const obra = (n, neve, inv) => M('ob' + n + neve + inv, () => { let q = pega(n, viva); if (neve) neva(q, 9); if (inv) q = quadro(q, q.w, q.h, true); const c = q.cv(), s = F[n], j = JAN[n]; c.jan = j ? j[2].map(([x, y, w, h]) => { const a = Math.round((x - j[0]) / s.e - s.x), l = Math.round(w / s.e); return [inv ? s.w - a - l : a, Math.round((y - j[1]) / s.e - s.y), l, Math.round(h / s.e)]; }) : []; c.base = 4; return c; });
  const casa = X.casa; X.casa = (id, nv, novo) => id === 'casa' ? obra('casa', !!nv, false) : id === 'casav1' ? obra('casa', !!nv, true) : id === 'casav2' ? obra('apiario', !!nv, false) : casa(id, nv, novo);
  X.apiario = nv => obra('apiario', !!nv, false); X.estufa = nv => obra('estufa', !!nv, false); X.cogumelao = () => obj('cogu2');
  X.cerca = t => M('fcerca' + t, () => { const a = pega('cerca', viva), q = new X.P(t === 'h' ? 16 : 7, a.h); for (let y = 0; y < a.h; y++) for (let x = 0; x < q.w; x++) { const c = a.g(t === 'h' ? Math.floor(x * 12.7 / 16) : x, y); if (c) q.s(x, y, c); } return q.cv(); });

  /* ---- itens ---- */
  const IT = { enxada: 'pa', picareta: 'picareta', regador: 'regador', flor: 'lavanda', mel: 'mel2', conserva: 'geleia', estrela: 'estrela', queijo: 'queijov', cogumelo: 'cx1', cenoura: 'cenoura', ovo: 'ovos', leite: 'leite', leitecabra: 'leitec', la: 'la', trufa: 'trufa', ovopato: 'ovopato', novelo: 'novelo', maionese: 'maionese', queijocabra: 'queijoc', tecido: 'tecido', oleo: 'oleo', pena: 'pena', amuleto: 'amuleto', graos: 'graos', feno: 'feno', capim: 'capim', erva: 'erva', bolota: 'bolota' };
  X.I.ovopato = q => q.esf(8, 9, 4.8, 5.8, '#b8dcc8').s(6, 5, X.C('#ffffff')).s(6, 6, X.C('#ffffff'));
  const item = X.item; X.item = id => {
    const ge = id.startsWith('c_') && X.COR[id.slice(2)]; if (!IT[id] && !ge) return item(id);
    return M('fi' + id, () => { const alvo = ge && hsl(...[1, 3, 5].map(i => parseInt(ge.substr(i, 2), 16))), a = pega(ge ? 'geleia' : IT[id], ge && ((h, s, l) => (h > 320 || h < 12) && s > .35 && l < .6 ? [alvo[0], alvo[1], Math.min(.8, l * 1.1 + alvo[2] * .35)] : null)), q = new X.P(18, 18); return q.por(a, Math.floor((18 - a.w) / 2), Math.floor((18 - a.h) / 2), id === 'regador').cv(); });
  };

  /* ---- bichos ---- */
  // cada raça: [parado, comendo ou andando, desenho virado para a esquerda]
  const RACA = {
    galinha: [['galc1', 'galc2'], ['galb1', 'galb2'], ['galo1', 'galo2']], pato: [['patoc1'], ['pato1'], ['patinho1'], ['pato2']], coelho: [['coelho1', 'coelho2']],
    vaca: [['vaca1', 'vaca2'], ['vacab1', 'vacab2']], cabra: [['cabrab1'], ['cabrac1'], ['cabra1']], ovelha: [['ovelhab1', 'ovelhab2'], ['ovelhac1'], ['ovelha1'], ['ovelha3', null, true]], porco: [['porco1', 'porco2'], ['leitao'], ['javali']],
  };
  // f: 0 e 1 andando, 2 comendo
  X.bicho = (k, f = 0, v = 0) => { const l = RACA[k], i = v % l.length, [a, b, inv] = l[i]; return M('fb' + k + f + i, () => { const pula = k === 'coelho'; return quadro(f === 2 ? pega(!pula && b || a) : pula && f ? pega(b) : passo(pega(a), f, 4), 32, 26, inv).cv(); }); };
  // pets e bichos da mata: 'anda', 'anda2', 'senta' ou 'dorme'
  const POSE = { esquilo: ['esquilo1', 'esquilo2', 'esquilo3', 'esquilo3'], raposa: ['raposa1', 'raposa2', 'raposa3', 'raposa4'], guaxinim: ['guaxinim1', 'guaxinim2', 'guaxinim3', 'guaxinim4'], veado: ['veado1', null, 'veado2', 'veado2'], corca: ['corca1', 'corca2', 'corca2', 'corca3'], coruja: ['coruja2', 'coruja2', 'coruja1', 'coruja1'] };
  X.solto = (k, pose) => M('fs' + k + pose, () => { const n = POSE[k] || [k + '1', null, k + '2', k + '3'], i = { anda: 0, anda2: 1, senta: 2, dorme: 3 }[pose]; const q = n[i] ? pega(n[i]) : passo(pega(n[0]), 1, 4); return quadro(q, 32, 29).cv(); });
  X.gato = f => M('furao' + f, () => quadro(passo(pega('furao1'), f, 3), 26, 20).cv());

  /* ---- gente: quatro moldes, com roupa, cabelo e pele trocados ---- */
  const GRUPO = {
    moca: { a: (h, s) => h > 62 && h < 168 && s > .12, b: (h, s) => h >= 168 && h < 255 && s > .12, c: (h, s, l) => (h < 30 || h > 345) && s > .3 && l < .5 },
    barba: { a: (h, s) => h > 190 && h < 265 && s > .08, c: (h, s, l) => h < 45 && s > .15 && l < .42 },
    oculos: { a: (h, s, l) => h > 8 && h < 42 && s >= .27 && l < .46, c: (h, s, l) => l < .3 && s < .27 },
    flor: { a: (h, s, l, x, y, ret) => (ret && s < .34 && l > .7 && (Math.abs(x - 45) > 14 ? y > 35 && y < 72 : y > 26 && y < 36)) || (h > 225 && h < 355 && l > .2 && l < .93) || (s < .22 && l > .4 && l < .86), c: (h, s, l) => h > 8 && h < 48 && s > .15 && l < .52 },
  };
  // cada troca: [matiz, saturação x, luz x, saturação mínima]
  const QUEM = {
    t0: ['oculos', {}], t1: ['oculos', { a: [212, 1, 1.05, .4], pele: .8 }], t2: ['moca', { a: [30, 1.7, 1.1], b: [165, 1, .95] }], t3: ['barba', { a: [278, 1.1, 1.1], c: [20, .6, .55], pele: .7 }], t4: ['flor', { a: [44, 2.2, .92, .6], c: [345, 1, 1.05] }],
    vzulmira: ['moca', { a: [4, 1.7, 1], b: [282, .8, .95], c: [30, .12, 1.7], pele: .86 }], vtiao: ['barba', { a: [186, 1.3, 1.15], c: [18, .7, .6], pele: .8 }], vlia: ['moca', {}], vbento: ['barba', { a: [10, 1.3, 1.1], c: [20, .4, .45], pele: .72 }], vceu: ['flor', {}],
    votto: ['barba', { a: [42, 1.9, 1.35, .55] }], vdora: ['moca', { a: [212, 1.4, 1], b: [335, .9, 1], c: [345, .8, .62] }], vanselmo: ['barba', { a: [28, .9, 1.15], c: [30, .12, 1.9] }], viris: ['flor', { a: [228, 1.7, .52, .3], c: [195, 1, 1.35], pele: .84 }], vteo: ['oculos', { a: [44, 1.6, 1.4, .6], c: [20, 2.6, 1.35, .45] }],
    vrosa: ['moca', { a: [18, 1.3, .62], b: [140, .9, .9], c: [18, .9, .7], pele: .74 }], vjuca: ['barba', { a: [96, 1.5, 1.25, .35], c: [34, 1.5, 1.6] }], vnina: ['flor', { a: [16, 1.8, .52, .5], c: [262, .9, 1.15] }], vdirceu: ['barba', { a: [350, 1.7, .95, .45], c: [30, .1, 1.5] }],
    vmalu: ['oculos', { a: [345, 1.5, 1.25, .5], c: [330, 2, 1.7, .5] }], vdavi: ['barba', { a: [204, 1.8, 1.8, .4], c: [38, 1.7, 1.75, .5] }], vcaio: ['oculos', { a: [150, 1.1, .95, .35], c: [14, 2.4, 1.5, .5], pele: .9 }], vjade: ['flor', { a: [165, 1.6, .62, .4], c: [8, 1.3, 1.15], pele: .72 }],
    // bairro novo e praia
    vmarta: ['moca', { a: [140, 1.2, .95], b: [40, 1.2, 1.1], c: [14, 1.5, .55] }], vivo: ['barba', { a: [128, 1.4, 1.2, .35], c: [30, 1.2, .9] }], vnando: ['barba', { a: [330, 1.4, 1.2, .45], c: [20, .5, .4], pele: .74 }], vbela: ['flor', { a: [355, 1.8, .8, .6], c: [285, 1.2, .9] }],
    vgil: ['oculos', { a: [205, 1.4, .95, .5], c: [28, 1.6, .7, .3], pele: .84 }], vsonia: ['moca', { a: [200, 1.5, .8], b: [48, 1.1, 1.1], c: [220, .12, 1.6], pele: .9 }], vflora: ['flor', { a: [40, 1.9, 1.15, .6], c: [335, 1.3, 1.15] }], vraul: ['oculos', { a: [2, 1.8, 1.15, .6], c: [40, 2, 1.7, .5], pele: .76 }],
    vtais: ['flor', { a: [24, 1, .35, .2], c: [150, 1.2, 1], pele: .66 }], velias: ['barba', { a: [250, .9, .9], c: [30, .15, 1.3], pele: .88 }],
    // crianças
    vbia: ['moca', { a: [330, 1.5, 1.2], b: [190, 1.2, 1.1], c: [20, 1.6, .7] }], vpipo: ['oculos', { a: [28, 2, 1.35, .7], c: [16, 1.4, .6, .3] }], vduda: ['flor', { a: [22, 1, .38, .2], c: [48, 1.6, 1.3], pele: .68 }], vnico: ['oculos', { a: [190, 1.6, 1.25, .5], c: [24, .8, .35, .1], pele: .7 }],
    vlara: ['moca', { a: [265, 1.2, 1.1], b: [55, 1.3, 1.2], c: [18, .8, .4], pele: .76 }], vtom: ['oculos', { a: [16, 1.7, 1.15, .5], c: [42, 2.4, 1.8, .6] }],
  };
  const tinta = (id, ret) => { const [b, m] = QUEM[id] || QUEM.t0, g = GRUPO[b]; if (!Object.keys(m).length) return null; return (h, s, l, x, y) => { for (const k of ['a', 'b', 'c']) if (m[k] && g[k] && g[k](h, s, l, x, y, ret) && !(ret && k === 'c' && b === 'moca' && y > 38 && y < 68 && Math.abs(x - 45) < 15)) return [m[k][0], Math.max(m[k][3] || 0, s * m[k][1]), l * m[k][2]]; if (m.pele && h > 6 && h < 48 && s > .25 && l >= .42 && l < .9 && (!ret || (Math.abs(x - 45) < 22 && y > 18 && y < 70))) return [h - 3, s * .85, l * m.pele]; return null; }; };
  X.pessoa = (id, a, dir = 'f', f = 0) => M('fp' + id + dir + f, () => {
    const b = (QUEM[id] || QUEM.t0)[0], t = tinta(id), W = 22, H = 33, frente = quadro(pega(b + '_f', t), W, H);
    if (dir === 'c') return passo(quadro(pega(b + '_c', t), W, H), f, 6).cv();
    if (dir === 'f' || b === 'oculos') return passo(frente, f, 6).cv();
    const q = quadro(pega(b + '_b', t), W, H), o = q.d.slice(); if (b === 'flor') return passo(q, f, 5).cv();
    for (let y = H - 7; y < H; y++) for (let x = 0; x < W; x++) q.d[y * W + x] = f === 1 ? o[y * W + x] : f === 2 ? o[y * W + W - 1 - x] : frente.d[y * W + x]; return q.cv();
  });
  X.retrato = k => { const id = QUEM[k] ? k : 'v' + k; return M('fr' + id, () => quadro(pega('r_' + (QUEM[id] || QUEM.t0)[0], tinta(id, true)), 90, 90).cv()); };
})();
