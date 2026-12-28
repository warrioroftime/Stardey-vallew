/* Três cenas (fazenda, vila e mina): câmera, objetos, moradores com rotina, luz e clima. */
(function () {
  const { D, M, PX: X, MAPA: G } = window, A = {}, T = 16, R = X.R;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, tela = document.querySelector('#tela'), ctx = tela.getContext('2d'), base = document.createElement('canvas'), c = base.getContext('2d');
  A.cena = 'fazenda'; A.vaga = null; A.foco = -1; A.cor = X.COR; A.leve = () => {};

  /* ---- ícones em data URL ---- */
  const urls = {}, url = (k, f, z = 3) => urls[k] || (urls[k] = (() => { const s = f(), n = Math.max(s.width, s.height), o = document.createElement('canvas'); o.width = o.height = n * z; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, Math.floor((n - s.width) / 2) * z, (n - s.height) * z >> 1, s.width * z, s.height * z); return o.toDataURL(); })());
  A.url = id => id === 'galinheiro' || id === 'estabulo' ? url(id, () => X.casa(id), 1) : id === 'gente' ? url('gente', () => { const o = document.createElement('canvas'); o.width = o.height = 60; o.getContext('2d').drawImage(X.retrato('t0'), -15, 0); return o; }, 2) : url(id, () => X.item(id));
  const url0 = A.url, DES = { pier: [() => pier(), 1], mina: [() => X.entrada(), 2], apiario: [() => X.apiario(), 1], cozinha: [() => X.obj('fogao'), 2], espantalho: [() => X.espantalho(), 2], vasos: [() => X.obj('vaso1'), 2], trilha: [() => X.sprite('ictrilha', () => { const q = new X.P(34, 26); for (let i = 0; i < 5; i++) q.cx(2 + i * 6, 5, 5, 16, i % 2 ? '#d8922e' : '#c47c28'); return q.cont().cv(); }), 2], mascote: [() => X.gato(0), 2], pomar: [() => X.frutifera(1, 1), 2], lampioes: [() => X.lampiao(), 2], cerca: [() => X.cerca('h'), 3], poco: [() => X.poco(), 2], balanco: [() => X.obj('balanco'), 2], luzes: [() => X.obj('luzes'), 2], baus: [() => X.baufeira('#4a78d8'), 3], bancada: [() => X.obj('bancada'), 2], moinho: [() => X.moinho(0), 1] };
  DES.oficina = [() => X.casa('oficina'), 1]; for (const k in D.PETS) DES['pet_' + k] = [() => { const o = document.createElement('canvas'), a = X.solto(k, 'senta'); o.width = o.height = 20; o.getContext('2d').drawImage(a, -6, -9); return o; }, 3];
  A.url = id => DES[id] ? url('d' + id, ...DES[id]) : url0(id);
  A.urlBicho = k => url('b' + k, () => X.bicho(k));
  A.retrato = (id, cor, ch) => url('r' + id, () => X.retrato(id, cor, ch), 2);
  A.trabalhador = i => A.retrato('t' + i, X.CORES[i], X.CHAPEU[i]);

  /* ---- objetos dos mapas ---- */
  const cores = [{ arv: ['#f08cc4', '#5cb832', '#44a438', '#74c434', '#3c9c44'], pin: '#2f7f48', arb: '#4aa034', cap: '#6cc42c', flor: ['#f070a8', '#f8f4f0', '#f8d040', '#a878e0'] }, { arv: ['#2f9a3a', '#4cae30', '#2a8a48', '#60b830', '#3aa03a'], pin: '#2a7440', arb: '#3a902c', cap: '#4cb42c', flor: ['#f05838', '#f8c830', '#f8f4f0', '#f08830'] }, { arv: ['#d8642c', '#e8942c', '#c8442c', '#e0ac34', '#d8642c'], pin: '#4a7a3c', arb: '#c0802c', cap: '#d8a830', flor: ['#d8642c', '#c8442c', '#e8b838', '#a85a2c'] }, { arv: ['#8a7a70', '#8a8478', '#80766c', '#8a7a70', '#8a8478'], pin: '#2f8a6a', arb: '#4a9a78', cap: '#8fc0b0', flor: ['#6ab8f0', '#f078a8', '#6ab8f0', '#b088f0'] }];
  const obj = {}; // cena -> lista fixa
  const monta = (nome, s, e) => {
    const l = [], P = cores[e], nv = e === 3, p = (im, x, y, o = {}) => l.push({ im, x: Math.round(x * T - im.width / 2), y: Math.round(y * T), h: im.height, base: im.base || 1, ...o });
    const arv = (x, y, v) => { const pin = v % 5 === 4; p(pin ? X.pinheiro(P.pin, v % 3, nv) : X.arvore(P.arv[v % P.arv.length], v, nv), x, y, { som: 13 }); };
    if (nome === 'fazenda') {
      const cer = (x0, x1, y) => { for (let x = x0; x < x1; x++) p(X.cerca('h'), x + .5, y, { som: 0 }); }, cev = (x, y0, y1) => { for (let y = y0; y < y1; y += .9) p(X.cerca('v'), x, y, { som: 0 }); };
      const { obras: o, enf } = s, lote = (k, x, y) => { if (!o[k] && M.abre(s, k)) { p(X.lote(), x, y, { som: 0, base: 0, id: 'lote' }); p(X.placa(3), x, y - .3, { som: 5, id: 'lote' }); } };
      p(X.casa('casa', nv), 31.5, 11.8, { som: 40, id: 'casa' }); p(X.caixaVenda(), 35.4, 12.5, { som: 13 }); p(X.correio(), 28.2, 12.2, { som: 5 });
      // construções: aparecem quando ficam prontas; antes disso, só o terreno marcado
      if (o.galinheiro) p(X.casa('galinheiro', nv), 23, 11.7, { som: 26, id: 'criacao' }); else lote('galinheiro', 23, 11.9);
      if (o.estabulo) { p(X.casa('estabulo', nv), 45, 11.7, { som: 36, id: 'criacao' }); p(X.silo(nv), 49.2, 11.5, { som: 14 }); } else lote('estabulo', 45, 11.9);
      if (o.apiario) { p(X.apiario(nv), 21.5, 33.6, { som: 36 }); for (let i = 1; i < o.apiario; i++) p(X.colmeia(), 23.6 + i * 1.4, 33.4, { som: 9 }); } else lote('apiario', 21.5, 33.6);
      if (o.cozinha) p(X.obj('fogao'), 38.6, 11.7, { som: 16, fogo: 1, id: 'cozinha' }); else lote('cozinha', 38.6, 11.9);
      if (o.oficina) p(X.casa('oficina', nv), 40.8, 36.8, { som: 34, id: 'criacao' }); else lote('oficina', 40.8, 36.8);
      lote('pier', 50, 20.4);
      p(X.entrada(), 56, 11.15, { id: 'mina', som: 0 }); if (!o.mina) { [[55.1, 11.6, 0], [56.9, 11.7, 1], [56, 12.2, 2]].forEach(([x, y, i]) => p(X.rocha('#a08468', 22, 18, i), x, y, { som: 10, id: 'mina' })); if (M.abre(s, 'mina')) p(X.placa(3), 58, 12.6, { som: 5, id: 'lote' }); }
      if (M.abre(s, 'vila')) p(X.placa(1), 68.6, 11.9, { id: 'vila', som: 5 });
      if (o.galinheiro || o.estabulo) { cer(46, 62, 31.1); cer(46, 62, 41.1); cev(46, 32.1, 41.1); cev(62, 32.1, 41.1); p(X.feno(), 47.4, 32.6, { som: 12 }); }
      if (M.sala(s, 'mural')) p(X.estufa(nv), 31.5, 36.5, { som: 40 });
      // enfeites comprados
      if (enf.espantalho) p(X.espantalho(), 31.5, 19, { som: 6 });
      if (enf.vasos) [['vaso2', 36.8, 12.3], ['vaso3', 27, 12.3], ['vaso1', 34.3, 12.4]].forEach(([k, x, y]) => p(X.obj(k), x, y, { som: 8 }));
      if (enf.pomar) [[23.4, 30.2, 1], [26, 31, 2], [37.6, 31, 3], [40, 30.2, 4]].forEach(([x, y, v]) => p(X.frutifera(e, v), x, y, { som: 13 }));
      if (enf.lampioes) [[27, 14.2], [35.9, 14.2], [22.3, 28.2], [40.9, 28.2], [53.6, 12.1]].forEach(([x, y]) => p(X.lampiao(), x, y, { luz: 1, som: 5 }));
      if (enf.cerca) { cev(22, 15, 27.4); cer(22, 30, 28); cer(33, 41, 28); }
      if (enf.poco) p(X.poco(), 44.6, 26, { som: 16 });
      if (enf.balanco) p(X.obj('balanco'), 29.3, 30.6, { som: 11 });
      if (enf.luzes) [30.2, 32.9].forEach(x => p(X.obj('luzes'), x, 29.4, { som: 0, brilho: 1 }));
      if (enf.baus) ['#4a78d8', '#d8402f', '#5a5a70'].forEach((k, i) => p(X.baufeira(k), 43.6 + i * 1.2, 21.9, { som: 8 }));
      if (enf.bancada) { p(X.obj('bancada'), 34, 30.7, { som: 18 }); p(X.obj('vaso1'), 36, 30.7, { som: 10 }); }
      // natureza que já estava lá
      for (let i = 0; i < 5; i++) arv(18.6, 16.9 + i * 1.7, [1, 4, 2, 3, 1][i]);
      if (!nv) [[54.4, 23.4, 1], [58.6, 24, 0], [62.6, 20, 1], [57.6, 20.4, 0], [64.5, 23, 1]].forEach(([x, y, f]) => p(X.vitoria(f), x, y, { som: 0 }));
      [[52, 28.2], [9, 22]].forEach(([x, y]) => p(X.cogumelao(), x, y, { som: 10 }));
      [[60.2, 11.6, 14, 11], [52.4, 11.4, 22, 18]].forEach(([x, y, w, h], i) => p(X.rocha('#a08468', w, h, i), x, y, { som: w / 2 }));
    } else {
      const F = s.festa;
      [['centro', 23, 9.7], ['armazem', 10.5, 13.4], ['taberna', 33.2, 13.6], ['clinica', 10.5, 23.7], ['ferraria', 43.4, 13.5], ['museu', 42.6, 25.4], ['casav1', 18.6, 29.6], ['casav2', 28, 29.6]].forEach(([k, x, y]) => p(X.casa(k, nv, k === 'centro' && Object.values(s.salas).filter(v => v === true).length === 6), x, y, { som: 36, id: k }));
      [[16.4, 13.8], [30.6, 13.8], [16.4, 21.9], [30.6, 21.9], [35.6, 16.4], [41, 16.4], [12.8, 16.4], [24.6, 27.5]].forEach(([x, y]) => p(X.lampiao(), x, y, { luz: 1, som: 5 }));
      [[19.5, 15.6], [26.5, 15.6], [19.5, 21.2], [26.5, 21.2]].forEach(([x, y]) => p(X.banco(), x, y, { som: 13 })); p(X.placa(2), 14.6, 16.6, { som: 6 }); [[20.2, 14.2], [25.8, 14.2]].forEach(([x, y]) => p(X.obj('luzes'), x, y, { som: 0, brilho: 1 })); [[17.6, 14.9, 1], [28.4, 14.9, 1], [17.6, 21.2, 2], [28.4, 21.2, 3], [31.1, 13.9, 2], [35.3, 13.9, 3], [12.9, 13.9, 3], [8.6, 24.1, 2], [12.4, 24.1, 1]].forEach(([x, y, n]) => p(X.obj('vaso' + n), x, y, { som: 9 }));
      for (let i = 0; i < 6; i++) { p(X.arbusto(P.arb, i, nv ? null : '#f070a8'), 5.6 + i * 1.7 + (i > 2 ? 2.1 : 0), 13.9, { som: 8 }); p(X.arbusto(P.arb, i, nv ? null : '#f8d040'), 38 + i * .01 + (i % 2 ? 3.2 : -3.2) + 0, 6 + i * 1.6 + 14, { som: 8 }); }
      if (F) { ['#e8483c', '#3f88d8', '#f0a82c', '#58a83c'].forEach((k, i) => p(X.barraca(k), [18.6, 27.6, 18.6, 27.6][i], [16.6, 16.6, 20.9, 20.9][i], { som: 18 })); }
    }
    // mata: sorteio fixo em cima da grama livre
    const oc = l.map(o => [(o.x + o.im.width / 2) / T, o.y / T, o.im.width / T / 2 + .4, Math.min(3, o.h / T)]); if (nome === 'fazenda') { if (s.enf.moinho) oc.push([10, 12, 2.6, 5]); if (s.tachos.length) oc.push([45, 17.5, 2.5, 3]); } const livre = (x, y, r) => G.ok(nome, x, y) && !oc.some(o => Math.abs(o[0] - x) < o[2] + r && y > o[1] - o[3] && y < o[1] + 2.6 * r);
    const faz = nome === 'fazenda', [LX, LY] = G.tam[nome], area = LX * LY / 1632, curral = s.obras.galinheiro || s.obras.estabulo;
    const past = (x, y) => faz && curral && x > 45.4 && x < 62.6 && y > 30 && y < 41.5;
    // lugares guardados para a roça, as construções e os enfeites
    const vago = (x, y) => faz && (ret(x, y, 21.4, 12, 42.4, 32) || ret(x, y, 19, 9, 70, 14.6) || ret(x, y, 40, 13, 51.5, 25.5) || ret(x, y, 17.5, 29.5, 27.5, 34.6) || ret(x, y, 45, 29.5, 63, 42) || ret(x, y, 26.5, 30, 36.5, 37.5) || ret(x, y, 36.5, 30, 45.5, 38) || ret(x, y, 19, 14, 22, 25));
    for (let i = 0, n = 0; i < 3500 && n < (faz ? 95 : 46); i++) { const x = R(i, 1, 61) * LX, y = 5.5 + R(i, 2, 61) * (LY - 4.5); if (vago(x, y) || !livre(x, y, 1.05)) continue; arv(x, y, i); oc.push([x, y, 1, 1.5]); n++; }
    for (let i = 0; i < LX; i++) { const x = i + R(i, 5) * .8, y = 1.6 + R(i, 6) * 1.9; if (i % 2 === 0 && !(nome === 'vila' && Math.abs(x - 38.2) < 3)) arv(x, y, i + 3); }
    if (faz) for (let i = 0; i < 9; i++) arv(51.8 + i * 1.15, 4.4 + R(i, 8) * 3.2, i * 2 + 2);
    for (let i = 0, n = 0; i < 3000 && n < (faz ? 75 : 60); i++) { const x = R(i, 3, 62) * LX, y = 6 + R(i, 4, 62) * (LY - 6); if (vago(x, y) || !livre(x, y, .7)) continue; const k = i % 9; p(k === 0 ? X.toco() : k === 1 ? X.rocha('#9aa0ac', 14, 11, i % 4) : X.arbusto(P.arb, i % 5, k % 3 === 0 ? (nv ? '#e8402e' : P.flor[0]) : null, nv), x, y, { som: 8 }); oc.push([x, y, .6, .6]); n++; }
    for (let i = 0; i < 1300 * area; i++) { const x = R(i, 5, 63) * LX, y = 5 + R(i, 6, 63) * (LY - 5); if (!G.ok(nome, x, y)) continue; const fl = X.val(x / 5, y / 5, 3) > .6 && i % 3; if (!fl && X.val(x / 3, y / 3, 6) < (nv ? .66 : .5)) continue; if (past(x, y) && i % 3) continue; p(fl ? X.florzinha(P.flor[i % 4], 0) : X.capim(P.cap, i % 6), x, y, { som: 0, base: 0 }); }
    return l.sort((a, b) => a.y - b.y);
  };
  const ret = (x, y, a, b, c, d) => x > a && x < c && y > b && y < d;

  /* ---- moradores: caminham por uma rede de pontos conforme a hora ---- */
  const N = { faz: [1, 17.8], b: [10.5, 17.8], c: [17.3, 17.8], d: [23, 21], e: [30, 17.8], f: [33.2, 17.8], g: [38, 17.7], h: [43, 17.8], i: [46.2, 17.8], j: [46.2, 26.3], museu: [42.6, 26.2], armazem: [10.7, 14.3], taberna: [33.2, 14.4], ferraria: [43.1, 14.3], centro: [23, 10.7], p: [23, 14.6], q: [23, 25.2], clinica: [10.5, 24.6], s: [23, 30.5], casav1: [18.2, 30.4], casav2: [26.6, 30.4], v: [19.4, 16.4], w: [26.6, 16.4], x: [19.2, 20.2], y: [26.9, 20.2] };
  const LIG = 'faz-b b-c b-armazem c-v c-x x-d d-y y-e v-p p-w w-e p-centro d-q q-clinica q-s s-casav1 s-casav2 e-f f-taberna f-g g-h h-ferraria h-i i-j j-museu'.split(' ').map(k => k.split('-')), viz = {}; LIG.forEach(([a, b]) => { (viz[a] = viz[a] || []).push(b); (viz[b] = viz[b] || []).push(a); });
  const rota = (a, b) => { const de = { [a]: null }, f = [a]; while (f.length) { const n = f.shift(); if (n === b) break; for (const m of viz[n]) if (!(m in de)) { de[m] = n; f.push(m); } } const r = []; for (let n = b; n !== null && n !== undefined; n = de[n]) r.unshift(n); return r; };
  const DIA = { zulmira: ['casav2', 'x', 'taberna', 'casav2'], tiao: ['g', 'taberna', 'd', 'casav1'], lia: ['centro', 'v', 'b', 'clinica'], bento: ['ferraria', 'h', 'taberna', 'ferraria'], ceu: ['casav1', 'd', 'w', 'taberna'], otto: ['casav2', 'q', 'armazem', 'casav2'], dora: ['armazem', 'c', 'y', 'armazem'], anselmo: ['museu', 'i', 'e', 'museu'], iris: ['clinica', 'q', 'p', 'clinica'], teo: ['casav2', 'y', 'c', 'casav2'] };
  const povo = Object.keys(D.VILA).map((id, i) => ({ id, no: DIA[id][0], x: N[DIA[id][0]][0], y: N[DIA[id][0]][1] + .3, fila: [], dir: 'f', inv: false, off: [-1.1, 0, 1.1, -.55, .55][i % 5], oy: [0, .55, .1, .7, .35][i % 5] }));
  A.povo = povo;
  const moveVila = (s, dt, t) => {
    const d = s.tempo % D.DIA / D.DIA, h = d < .2 ? 0 : d < .48 ? 1 : d < .82 ? 2 : 3;
    povo.forEach((v, i) => {
      const al = s.festa && d > .1 && d < .92 ? ['v', 'w', 'x', 'y', 'd', 'p'][i % 6] : DIA[v.id][h];
      if (A.fala === v.id) { v.dir = 'f'; v.anda = false; return; }
      if (v.al !== al) { v.al = al; v.fila = rota(v.no, al); }
      if (v.fila.length) { const [a, b] = N[v.fila[0]], tx = a + v.off, ty = b + v.oy, dx = tx - v.x, dy = ty - v.y, q = Math.hypot(dx, dy), p = 1.9 * dt; if (q <= p) { v.x = tx; v.y = ty; v.no = v.fila.shift(); } else { v.x += dx / q * p; v.y += dy / q * p; if (Math.abs(dx) > Math.abs(dy)) { v.dir = 'l'; v.inv = dx < 0; } else v.dir = dy > 0 ? 'f' : 'c'; } v.anda = true; }
      else { v.anda = false; if (R(i, Math.floor(t / 3), 5) > .7) { v.dir = R(i, Math.floor(t / 3), 6) > .5 ? 'f' : 'l'; v.inv = R(i, Math.floor(t / 3), 7) > .5; } }
    });
  };

  /* ---- câmera ---- */
  const cam = { fazenda: { x: 31.5, y: 14.4, z: 0 }, vila: { x: 23.5, y: 17, z: 0 }, mina: { x: 24, y: 17.4, z: 0 } }; let lw = 0, lh = 0, dpr = 1, esc = 2, vx = 0, vy = 0;
  const minimo = () => Math.max(1, Math.ceil(Math.max(lw * dpr / G.tam[A.cena][0], lh * dpr / G.tam[A.cena][1]) / T - .001));
  let acum = 0;
  A.zoom = d => { const k = cam[A.cena]; acum += Math.log(d); if (Math.abs(acum) > .09) { k.z = Math.max(minimo(), Math.min(Math.round(6 * dpr), (k.z || esc) - Math.sign(acum))); acum = 0; } };
  A.vai = (x, y) => { cam.fazenda.x = x; cam.fazenda.y = y; };
  A.centra = () => { const k = cam.fazenda; k.x = 31.5; k.y = 14.4; k.z = 0; };
  A.arrasta = (dx, dy) => { const k = cam[A.cena]; k.x -= dx * dpr / esc / T; k.y -= dy * dpr / esc / T; }; A.girar = () => {};
  const camera = () => {
    const w = tela.clientWidth, h = tela.clientHeight; dpr = Math.min(3, devicePixelRatio || 1); if (w !== lw || h !== lh || tela.width !== Math.round(w * dpr)) { lw = w; lh = h; tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr); for (const k in cam) cam[k].z = 0; }
    const k = cam[A.cena]; if (!k.z) k.z = Math.max(minimo(), Math.round((A.cena === 'fazenda' && JOGO.s.canteiros.length > 18 && lw <= 1900 ? 2 : A.cena === 'mina' && lw > 600 ? 3 : lw > 1900 ? 4 : lw > (A.cena === 'vila' ? 1250 : 700) ? 3 : 2) * dpr)); k.z = Math.max(k.z, minimo()); esc = k.z;
    const vw = tela.width / esc, vh = tela.height / esc; k.x = Math.max(vw / 2 / T, Math.min(G.tam[A.cena][0] - vw / 2 / T, k.x)); k.y = Math.max(vh / 2 / T, Math.min(G.tam[A.cena][1] - vh / 2 / T, k.y)); vx = k.x * T - vw / 2; vy = k.y * T - vh / 2;
    const bw = Math.ceil(vw) + 2, bh = Math.ceil(vh) + 2; if (base.width !== bw || base.height !== bh) { base.width = bw; base.height = bh; }
  };
  const mundo = e => { const r = tela.getBoundingClientRect(); return [(e.clientX - r.left) * dpr / esc + vx, (e.clientY - r.top) * dpr / esc + vy]; };
  A.ponto = e => { if (A.cena !== 'fazenda') return [-99, -99]; const [x, y] = mundo(e); return [x / T, y / T]; };
  A.naTela = (x, y, h = 1) => [((x + .5) * T - vx) * esc / dpr, ((y + 1 - h) * T - vy) * esc / dpr];
  A.naVaga = e => { if (!A.vaga || A.cena !== 'fazenda') return false; const [x, y] = mundo(e); return Math.hypot(x - A.vaga.px, y - A.vaga.py) < 15; };
  A.alvo = e => { // morador ou construção debaixo do cursor
    if (A.cena === 'mina') return null; const [x, y] = mundo(e);
    if (A.cena === 'vila') for (const v of [...povo].sort((a, b) => b.y - a.y)) if (Math.abs(x - v.x * T) < 10 && y > v.y * T - 28 && y < v.y * T + 3) return { gente: v.id };
    const l = obj[A.cena] ? obj[A.cena].l : []; for (let i = l.length; i--;) { const o = l[i]; const m = o.h < 50 ? 0 : 8; if (o.id && x > o.x + m && x < o.x + o.im.width - m && y > o.y - o.h + m * 1.7 && y < o.y + 2) return { predio: o.id }; } return null;
  };
  A.lugar = i => { const w = JOGO.s.gente[i]; if (!w) return null; if (A.cena === 'mina') return w.at === 'mina' && mineiros[i] ? [mineiros[i].x / T - .5, mineiros[i].y / T - 1] : null; return A.cena === 'fazenda' ? [w.x, w.y] : null; };

  /* ---- mina ---- */
  const mineiros = []; let bate = 0, salas = {};
  A.golpe = d => { if (bate <= -.25) bate = .08; const m = monstroPos; if (A.cena === 'mina') A.numero && A.numero(m[0] / T - .5, m[1] / T - 1, d); };
  const monstroPos = [24 * T, 17 * T];
  const pedras = andar => { const l = []; for (let i = 0; i < 90 && l.length < 16; i++) { const a = R(i, andar, 71) * 6.283, d = .25 + Math.sqrt(R(i, andar, 72)) * .62, x = 24 + Math.cos(a) * d * 10, y = 19 + Math.sin(a) * d * 5.4; if (Math.hypot(x - 24, (y - 17.6) * 1.4) < 2.6 || l.some(p => Math.hypot(p[0] - x, p[1] - y) < 1.5)) continue; l.push([x, y, i]); } return l; };

  /* ---- partículas ---- */
  const part = []; A.faisca = (x, y, cor, n = 6) => { if (part.length < 120) for (let i = 0; i < n; i++) part.push({ c: A.cena, x: (x + .5) * T, y: (y + .4) * T, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 45, cor, t: 0 }); };

  /* ---- quadro ---- */
  const img = (im, x, y, inv) => { x = Math.round(x - ox); y = Math.round(y - oy); if (x > base.width || y > base.height || x + im.width < 0 || y + im.height < 0) return; if (inv) { c.save(); c.translate(x + im.width, y); c.scale(-1, 1); c.drawImage(im, 0, 0); c.restore(); } else c.drawImage(im, x, y); };
  const som = (x, y, r) => { if (!r) return; c.fillStyle = 'rgba(30,20,50,.26)'; x = Math.round(x - ox); y = Math.round(y - oy); const h = Math.max(2, r * .34); for (let j = -Math.round(h); j <= h; j++) { const w = Math.round(r * Math.sqrt(1 - (j / (h + .5)) ** 2)); c.fillRect(x - w, y + j - 1, w * 2, 1); } };
  let ox = 0, oy = 0;
  const gente = (id, cor, x, y, dir, inv, anda, t, ch, sobe = 0) => { const f = anda ? [0, 1, 0, 2][Math.floor(t * 7) % 4] : 0, im = X.pessoa(id, cor, dir, f, ch); som(x, y, 6); img(im, x - im.width / 2, y - im.height + 1 - sobe, inv); };
  const ferr = (id, x, y, inv, ang) => { c.save(); c.translate(Math.round(x - ox), Math.round(y - oy)); if (inv) c.scale(-1, 1); c.rotate(ang); c.drawImage(X.item(id), -4, -14); c.restore(); };
  const luzes = [];

  A.desenha = (s, t, dt) => {
    camera(); ox = Math.floor(vx); oy = Math.floor(vy); luzes.length = 0; const e = M.estacao(s), nome = A.cena, d = s.tempo % D.DIA / D.DIA, noite = nome === 'mina' ? 0 : Math.max(0, Math.min(1, (d - .64) / .18)) * (1 - Math.max(0, (d - .96) / .04)), tarde = nome === 'mina' ? 0 : Math.max(0, 1 - Math.abs(d - .63) / .14);
    moveVila(s, dt, t); c.imageSmoothingEnabled = false; const fila = [];
    if (nome === 'mina') mina(s, t, dt, fila); else {
      const b = s.obras, chao = nome === 'vila' ? 'v' + e : [e, Math.ceil(s.canteiros.length / 9), M.abre(s, 'vila'), b.mina > 0, b.pier > 0, b.galinheiro + b.estabulo > 0, !!s.enf.trilha].join();
      const k = nome === 'vila' ? [e, !!s.festa, Object.values(s.salas).filter(v => v === true).length === 6].join() : [chao, b.galinheiro, b.estabulo, b.apiario, b.cozinha, b.oficina, M.sala(s, 'mural'), s.tachos.length > 0, Object.keys(s.enf), ...['galinheiro', 'estabulo', 'apiario', 'cozinha', 'oficina', 'pier', 'mina'].map(q => M.abre(s, q))].join();
      let o = obj[nome]; if (!o || o.k !== k) {
        if (nome === 'fazenda') G.est = { blocos: Math.min(D.BLOCOS.length, Math.ceil(s.canteiros.length / 9)), vila: M.abre(s, 'vila'), mina: b.mina, pier: b.pier, curral: b.galinheiro || b.estabulo, trilha: s.enf.trilha };
        const f = o && o.chao === chao ? o.f : G.pinta(nome, e); o = obj[nome] = { k, chao, f, l: monta(nome, s, e) }; }
      c.drawImage(o.f, -ox, -oy);
      if (e !== 3) { c.fillStyle = '#c4ecfc'; o.f.ondas.forEach(([x, y, r]) => { const q = (t * .35 + r * 7) % 3; if (q < 1.4) c.fillRect(Math.round(x - ox + q * 3), y - oy, Math.round(3 + Math.sin(q / 1.4 * Math.PI) * 5), 1); }); }
      nome === 'fazenda' ? fazenda(s, t, dt, fila, e) : vila(s, t, dt, fila);
      o.l.forEach(q => { if (q.y - q.h > oy + base.height || q.y < oy - 8 || q.x > ox + base.width || q.x + q.im.width < ox) return; if (q.som) som(q.x + q.im.width / 2, q.y - 1, q.som); fila.push([q.y - (q.base ? 0 : 6), () => { img(q.im, q.x, q.y - q.h + q.base); }]); if (q.luz) luzes.push([q.x + 7, q.y - 28, 46]); if (q.brilho) [10, 19, 28, 36].forEach(a => luzes.push([q.x + a, q.y - 9, 9])); if (q.fogo) luzes.push([q.x + 18, q.y - 8, 30]); if (q.im.jan && noite > .2) q.im.jan.forEach(j => luzes.push([q.x + j[0] + j[2] / 2, q.y - q.h + q.base + j[1] + j[3] / 2, 22, j, q])); });
    }
    fila.sort((a, b) => a[0] - b[0]).forEach(f => f[1]());
    if (nome === 'vila' && s.festa) festa(s, t);
    for (let i = part.length; i--;) { const q = part[i]; q.t += dt; q.vy += 150 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > .6) part.splice(i, 1); else if (q.c === nome) { c.fillStyle = q.cor; c.fillRect(Math.round(q.x - ox), Math.round(q.y - oy), 2, 2); } }
    const w = base.width, h = base.height, chove = s.chuva && e !== 3 && nome !== 'mina';
    if (chove) { c.fillStyle = 'rgba(40,60,110,.26)'; c.fillRect(0, 0, w, h); }
    c.globalCompositeOperation = 'multiply';
    if (tarde > 0) { c.fillStyle = `rgba(255,176,104,${tarde * .5})`; c.fillRect(0, 0, w, h); } if (noite > 0) { c.fillStyle = `rgba(62,72,158,${noite * .74})`; c.fillRect(0, 0, w, h); }
    if (nome === 'mina') { const g = c.createRadialGradient(24 * T - ox, 18 * T - oy, 60, 24 * T - ox, 18 * T - oy, 260); g.addColorStop(0, 'rgba(255,238,210,.25)'); g.addColorStop(1, 'rgba(30,20,50,.9)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    c.globalCompositeOperation = 'source-over';
    if (noite > .15 || nome === 'mina') { luzes.forEach(([x, y, r, j, q]) => { x -= ox; y -= oy; const a = nome === 'mina' ? .42 : noite; if (j) { c.globalAlpha = a; c.fillStyle = '#ffd878'; c.fillRect(q.x + j[0] - ox, q.y - q.h + q.base + j[1] - oy, j[2], j[3]); c.fillStyle = '#c8803c'; c.fillRect(q.x + j[0] + (j[2] >> 1) - ox, q.y - q.h + q.base + j[1] - oy, 1, j[3]); c.globalAlpha = 1; } c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(255,190,90,${.5 * a})`); g.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; }); }
    if (!calmo && nome !== 'mina') {
      const m = (a, b) => ((a % b) + b) % b;
      if (chove) { c.fillStyle = 'rgba(190,220,255,.7)'; for (let i = 0; i < w * h / 1300; i++) { const y = m(i * 61 + t * 340 - oy, h), x = m(i * 97 - t * 70 - ox, w); c.fillRect(x | 0, y | 0, 1, 3); c.fillRect((x | 0) - 1, (y | 0) + 3, 1, 3); } }
      else if (e === 3 && s.chuva) { c.fillStyle = '#fff'; for (let i = 0; i < w * h / 1500; i++) c.fillRect(m(i * 97 + Math.sin(t + i) * 9 - ox, w) | 0, m(i * 61 + t * 26 - oy, h) | 0, 1 + i % 2, 1 + i % 2); }
      else if (e === 0 || e === 2) { for (let i = 0; i < 26; i++) { c.fillStyle = e ? ['#e8842c', '#c8442c'][i % 2] : ['#f8b8dc', '#f088c0'][i % 2]; c.fillRect(m(i * 131 + t * 15 - ox, w) | 0, m(i * 67 + t * 12 + Math.sin(t * 1.5 + i) * 7 - oy, h) | 0, 2, 1 + (Math.floor(t * 4 + i) % 2)); } }
      if (noite > .3 && e !== 3 && !s.chuva) for (let i = 0; i < 26; i++) if (Math.sin(t * 2 + i * 1.7) > 0) { c.fillStyle = '#f8f88a'; c.fillRect(m(i * 83 + Math.sin(t * .5 + i) * 14 - ox, w) | 0, m(i * 47 + Math.cos(t * .4 + i) * 12 - oy, h) | 0, 2, 2); }
    }
    if (nome === 'fazenda' && A.vaga) { const v = A.vaga; v.px = v.x * T + Math.sin(t * .7) * 40; v.py = v.y * T + Math.sin(t * 1.4) * 14; const x = v.px - ox, y = v.py - oy, g = c.createRadialGradient(x, y, 1, x, y, 20); g.addColorStop(0, 'rgba(255,246,150,.95)'); g.addColorStop(1, 'rgba(255,220,80,0)'); c.fillStyle = g; c.fillRect(x - 20, y - 20, 40, 40); c.fillStyle = '#fffde0'; c.fillRect(x - 2 | 0, y - 2 | 0, 5, 5); const as = Math.floor(t * 10) % 2; c.fillStyle = '#c8f0fc'; c.fillRect(x - 6 | 0, y - 4 + as * 2 | 0, 4, 3); c.fillRect(x + 3 | 0, y - 4 + as * 2 | 0, 4, 3); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(base, Math.round((ox - vx) * esc), Math.round((oy - vy) * esc), base.width * esc, base.height * esc);
  };

  /* ---- fazenda ---- */
  const solo = (um, viz) => X.sprite('solo' + um + viz, () => { // terra lavrada que emenda com a vizinha
    const q = new X.P(18, 18), k = X.Ra(um ? '#7d4522' : '#b4692c'), [c, b, l, r] = [viz & 1, viz & 2, viz & 4, viz & 8];
    for (let y = 0; y < 18; y++) for (let x = 0; x < 18; x++) { const fc = !c && y < 1, fb = !b && y > 16, fl = !l && x < 1, fr = !r && x > 16; if ((c && y < 1) || (b && y > 16) || (l && x < 1) || (r && x > 16)) continue; const bx = Math.min(l ? 9 : x, r ? 9 : 17 - x), by = Math.min(c ? 9 : y, b ? 9 : 17 - y); if (bx + by < 3) continue; const t = (y + (x % 9 < 4 ? 0 : 1)) % 8; q.s(x, y, k[fc || fb || fl || fr || bx + by < 4 ? 0 : !c && y < 3 ? 1 : t === 3 ? 2 : t === 4 && x % 7 < 5 ? 4 : R(x, y, 8) > .95 ? 2 : 3]); }
    return q.cv(); });
  const ONDE = {}; D.POS.forEach(([x, y], i) => { ONDE[x + ',' + y] = i; });
  const pier = () => X.sprite('pier', () => { const q = new X.P(86, 26); for (let i = 0; i < 14; i++) q.cx(1 + i * 6, 2, 6, 17, i % 3 ? '#b8783e' : '#a86a34'); [2, 28, 54, 80].forEach(x => q.cx(x, 14, 4, 11, '#7a4a28')); return q.cont().cv(); });
  const manada = [], soltos = {};
  // um bicho solto (de estimação ou da mata): passeia dentro da área, senta e dorme
  const passeia = (id, k, [x0, y0, x1, y1], vel, sono, t, dt, fila) => {
    const so = () => [(x0 + Math.random() * (x1 - x0)) * T, (y0 + Math.random() * (y1 - y0)) * T]; let a = soltos[id]; if (!a) { const [x, y] = so(); a = soltos[id] = { x, y, esp: Math.random() * 4, inv: Math.random() > .5, pose: 'senta' }; }
    a.esp -= dt; const an = a.esp < 0 && !sono;
    if (an) { if (!a.al) a.al = so(); const dx = a.al[0] - a.x, dy = a.al[1] - a.y, q = Math.hypot(dx, dy); if (q < 2) { a.al = null; a.esp = 3 + Math.random() * 9; a.pose = Math.random() > .8 && k !== 'esquilo' ? 'dorme' : 'senta'; } else { a.x += dx / q * vel * dt; a.y += dy / q * vel * dt; a.inv = dx < 0; } }
    const im = X.solto(k, an ? (Math.floor(t * 6) % 2 ? 'anda' : 'anda2') : sono ? 'dorme' : a.pose), voa = k === 'coruja' && an ? 12 : 0; fila.push([a.y, () => { som(a.x, a.y, 7); img(im, a.x - 16, a.y - 28 - voa, a.inv); }]);
  };
  const fazenda = (s, t, dt, fila, e) => {
    const chove = s.chuva && e !== 3, irr = s.obras.irrigador * 18;
    if (s.obras.pier) img(pier(), 48.9 * T, 19.7 * T);
    for (let i = s.canteiros.length; i < D.POS.length; i++) { const z = R(i, 4, 91), [gx, gy] = D.POS[i]; if (z > .5) continue; const im = z < .34 ? (e === 3 ? X.arbusto('#4a9a78', i % 5, '#e8402e', true) : X.mato(i)) : z < .46 ? (e === 3 ? X.florzinha(['#6ab8f0', '#f078a8'][i % 2], 0) : X.florzinha(['#f8f4f0', '#f070a8', '#b088f0'][i % 3], 0)) : z < .56 ? X.rocha('#a8a4b0', 14, 11, i % 4) : z < .62 ? X.galho(i % 2) : X.toco(), y = (gy + .9) * T; fila.push([y, () => { som(gx * T + 8, y, 6); img(im, gx * T + 8 - im.width / 2, y - im.height); }]); }
    s.canteiros.forEach((k, i) => {
      const [gx, gy] = D.POS[i], x = gx * T, y = gy * T, um = k.w || (k.c && k.g >= 1) || chove; const vz = (a, b) => (ONDE[(gx + a) + ',' + (gy + b)] ?? 99) < s.canteiros.length; img(solo(um ? 1 : 0, (vz(0, -1) ? 1 : 0) + (vz(0, 1) ? 2 : 0) + (vz(-1, 0) ? 4 : 0) + (vz(1, 0) ? 8 : 0)), x - 1, y - 1);
      if (i < irr && i % 9 === 3) { img(X.item('irrigador'), x - 16, y - 3); if ((t * 1.5 + i) % 5 < 1.2) { c.fillStyle = '#c0ecfc'; for (let q = 0; q < 6; q++) c.fillRect(x + Math.cos(q + t * 5) * 12 - 6 - ox | 0, y + 4 + Math.sin(q + t * 5) * 9 - oy | 0, 1, 1); } }
      if (A.foco === i) { c.strokeStyle = '#fff8c0'; c.lineWidth = 1; c.strokeRect(x - ox + .5, y - oy + .5, 15, 15); }
      if (k.c) { const im = X.planta(k.c, k.g >= 1 ? 3 : k.g < .12 ? 0 : k.g < .5 ? 1 : 2); fila.push([y + 14, () => img(im, x - 2, y + 15 - im.height - (k.g >= 1 && Math.sin(t * 2.4 + i * 1.3) > .75 ? 1 : 0))]); }
    });
    s.tachos.forEach((k, i) => { const x = (43.4 + i % 4) * T, y = (15.6 + Math.floor(i / 4)) * T - 2, im = X.barril(k.c ? X.COR[k.c] : null); fila.push([y, () => { som(x + 8, y, 7); img(im, x, y - im.height + (k.c && Math.sin(t * 9 + i) > .5 ? 0 : 1)); if (k.c) { c.fillStyle = '#ffffff'; const q = (t * .7 + i * .3) % 1; c.globalAlpha = 1 - q; c.fillRect(x + 6 + Math.sin(q * 6) * 2 - ox | 0, y - 20 - q * 9 - oy | 0, 2, 2); c.globalAlpha = 1; } }]); });
    let n = 0; for (const b in s.animais) for (let j = 0; j < s.animais[b]; j++, n++) {
      const so = () => [47.4 * T + Math.random() * 13.6 * T, 33 * T + Math.random() * 7 * T]; let a = manada[n]; if (!a || a.b !== b) { const [x, y] = so(); a = manada[n] = { b, x, y, esp: Math.random() * 5, inv: Math.random() > .5 }; }
      a.esp -= dt; const an = a.esp < 0; if (an) { if (!a.al) a.al = so(); const dx = a.al[0] - a.x, dy = a.al[1] - a.y, q = Math.hypot(dx, dy); if (q < 2) { a.al = null; a.esp = 2 + Math.random() * 7; } else { a.x += dx / q * 11 * dt; a.y += dy / q * 11 * dt; a.inv = dx < 0; } }
      const im = X.bicho(b, an ? Math.floor(t * 5 + n) % 2 : Math.sin(t * .6 + n * 2.1) > .2 ? 2 : 0, j); fila.push([a.y, () => { som(a.x, a.y, b === 'galinha' || b === 'pato' || b === 'coelho' ? 6 : 11); img(im, a.x - im.width / 2, a.y - alto(im) + 1, a.inv); }]);
    } manada.length = n;
    const hora = s.tempo % D.DIA / D.DIA, noite = hora > .74 && hora < .97; let np = 0;
    for (const k in s.pets) passeia(k, k, np++ % 2 ? [24, 28.6, 40, 32.5] : [26, 12.9, 38, 14.4], 20, noite, t, dt, fila);
    D.MATA.forEach(([k, nv, q], i) => { if (s.fz.nv < nv || (q === 'noite' && !noite)) return; passeia('m' + i, k, i === 0 ? [22, 28.5, 41, 33] : i % 2 ? [4, 14, 19, 30] : [6, 34, 28, 46], k === 'esquilo' ? 34 : 17, false, t, dt, fila); });
    s.gente.forEach((w, i) => {
      if (w.at === 'mina') return; const roca = w.at === 'enxada' || w.at === 'regador' || w.at === 'foice', lado = w.dir || 1; let x = (w.x + .5) * T, y = (w.y + .9) * T; w.px = w.px ?? x; w.py = w.py ?? y; if (roca) x -= 11 * lado; const dx = x - w.px, dy = y - w.py; if (Math.hypot(dx, dy) > 70) { w.px = x; w.py = y; } const f = Math.min(1, dt * 12); w.px += dx * f; w.py += dy * f;
      const an = Math.hypot(dx, dy) > 1.2, dir = an ? (Math.abs(dx) > Math.abs(dy) * .8 ? 'l' : dy > 0 ? 'f' : 'c') : w.at === 'lago' ? 'l' : w.at ? 'l' : 'f', inv = an ? dx < 0 : w.at === 'mata' ? true : lado < 0, ag = w.at && !an, id = { mata: 'machado', lago: 'vara' }[w.at] || w.at, X0 = w.px, Y0 = w.py;
      fila.push([Y0 + 1, () => { gente('t' + i, X.CORES[i], X0, Y0, dir, inv, an, t, X.CHAPEU[i], ag && Math.sin(t * 9 + i) > .6 ? 1 : 0); if (!ag) return; const sg = inv ? -1 : 1, g = Math.sin(t * 9 + i); ferr(id, X0 + 7 * sg, Y0 - 8, inv, id === 'vara' ? .5 : id === 'regador' ? .35 : g * .8 + .3); if (id === 'regador') { c.fillStyle = '#8ad0f8'; for (let q = 0; q < 4; q++) c.fillRect(X0 + (13 + q) * sg - ox | 0, Y0 - 8 + (t * 26 + q * 4) % 9 - oy | 0, 1, 2); } if (id === 'vara') { c.fillStyle = '#e83c30'; c.fillRect(X0 + 20 - ox | 0, Y0 + 12 + Math.sin(t * 2 + i) * 1.5 - oy | 0, 3, 3); } }]);
    });
    if (s.par) { const x = (31.5 + Math.sin(t * .2) * 2.4) * T, cs = Math.cos(t * .2); fila.push([12.7 * T, () => gente('v' + s.par, D.VILA[s.par].cor, x, 12.7 * T, 'l', cs < 0, true, t)]); }
    const nm = s.gente.filter(w => w.at === 'mina').length; if (nm) luzes.push([56 * T, 10.4 * T, 34]);
    c.fillStyle = '#f4f4f8'; fila.push([11.85 * T, () => { for (let i = 0; i < 5; i++) { const q = (t * .22 + i / 5) % 1, z = 3 + q * 6 | 0; c.globalAlpha = .6 * (1 - q); c.fillStyle = '#f4f4f8'; c.fillRect(33.1 * T + Math.sin(q * 5 + i) * 3 + q * 12 - ox | 0, 4.6 * T - q * 26 - oy | 0, z, z); } c.globalAlpha = 1; }]);
    if (s.enf.mascote) { const gx = (29.6 + Math.sin(t * .13) * 1.3) * T; fila.push([12.35 * T, () => { som(gx, 12.35 * T, 7); img(X.gato(Math.floor(t * 2) % 2), gx - 11, 12.35 * T - 19, Math.cos(t * .13) < 0); }]); }
    if (e < 2 && !s.chuva && !calmo) fila.push([9999, () => { for (let i = 0; i < 7; i++) { const x = (23 + R(i, 1, 7) * 18 + Math.sin(t * .5 + i * 2) * 1.6) * T - ox | 0, y = (12 + R(i, 2, 7) * 9 + Math.sin(t * .8 + i) * .9) * T - oy | 0, a = Math.floor(t * 8 + i) % 2 ? 3 : 1; c.fillStyle = ['#ffffff', '#ffe04a', '#7ab8ff'][i % 3]; c.fillRect(x - a, y, a, 3); c.fillRect(x + 1, y, a, 3); c.fillStyle = '#3a2430'; c.fillRect(x, y, 1, 4); } }]);
    if (s.enf.moinho) { const im = X.moinho(calmo ? 0 : Math.floor(t * (s.chuva ? 9 : 4)) % 8); fila.push([12 * T, () => { som(10 * T, 12 * T, 18); img(im, 10 * T - 42, 12 * T - 92); }]); }
  };
  const alt = {}; const alto = im => { if (im.alto) return im.alto; const g = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; for (let y = im.height; y--;) for (let x = 0; x < im.width; x++) if (g[(y * im.width + x) * 4 + 3]) return im.alto = y + 1; return im.alto = im.height; };

  /* ---- vila ---- */
  const ponte = () => X.sprite('ponte', () => { const q = new X.P(84, 42); for (let i = 0; i < 14; i++) q.cx(i * 6, 7, 6, 30, i % 3 ? '#b8783e' : '#a86a34'); [[0, 2], [0, 34]].forEach(([, y]) => { q.cx(0, y, 84, 4, '#c98a48').cx(0, y + 4, 84, 2, '#7a4a28'); [0, 27, 54, 79].forEach(x => q.cx(x, y - 2, 5, 9, '#a8672f')); }); return q.cont().cv(); });
  const vila = (s, t, dt, fila) => {
    img(ponte(), 38.15 * T - 42, 17.6 * T - 21); const fo = X.fonte(Math.floor(t * 6) % 3); fila.push([19.9 * T, () => { som(23 * T, 19.8 * T, 25); img(fo, 23 * T - fo.width / 2, 20 * T - fo.height); }]);
    const falta = s.gente.length; povo.forEach(v => { if (v.id === s.par && s.tempo % D.DIA / D.DIA > .82) return; const x = v.x * T, y = v.y * T; fila.push([y, () => { gente('v' + v.id, D.VILA[v.id].cor, x, y, v.dir, v.inv, v.anda, t + v.off * 3, null); if (!s.presente[v.id] && M.coracoes(s, v.id)[0] < 10 && D.VILA[v.id].ama.some(i => M.tem(s, i) > 0)) { const b = Math.sin(t * 3 + v.off * 5) * 1.5; img(X.item('coracao'), x - 9, y - 50 + b); } }]); });
  };
  const festa = (s, t) => { const k = s.festa.k, cs = [['#f070a8', '#f8f4f0', '#f8d040'], ['#f8a030', '#f8d848', '#f06038'], ['#d8642c', '#e8b838', '#a84028'], ['#58b0e8', '#f8f8fc', '#e84848']][k]; for (let f = 0; f < 2; f++) for (let i = 0; i <= 26; i++) { const x = (16.6 + i * .53) * T, y = (12.9 + f * 5.6) * T + Math.sin(i / 26 * Math.PI) * 13 + Math.sin(t * 1.5 + i) * .7; c.fillStyle = '#5a3a30'; c.fillRect(x - ox | 0, y - oy | 0, 9, 1); if (i % 2) { c.fillStyle = cs[i % 3]; c.fillRect(x - ox | 0, y + 1 - oy | 0, 6, 4); c.fillRect(x + 1 - ox | 0, y + 5 - oy | 0, 4, 2); if (k === 1) luzes.push([x + 3, y + 4, 18]); } } };

  /* ---- mina ---- */
  const mina = (s, t, dt, fila) => {
    const tm = D.TEMAS.filter(q => q[0] <= s.andar).length - 1, k = tm + ',' + s.andar % 4; if (!salas[k]) salas = { [k]: G.pinta('mina', tm, s.andar % 4) }; c.drawImage(salas[k], -ox, -oy);
    const l = pedras(s.andar), vivos = Math.max(s.andar % 10 === 0 && s.luta && s.luta.chefe ? 0 : 1, Math.ceil(l.length * (1 - s.cava / M.golpes(s.andar)))), cor = ['#9a8a80', '#8fb0cc', '#8a6a6c', '#8a80a8'][tm], veio = ['#e07a3c', '#d8e8f4', '#f8c428', '#8a70f0'];
    [[14.6, 13.2], [33.4, 13.2], [20, 11.9], [28, 11.9]].forEach(([x, y]) => { luzes.push([x * T, y * T, 40 + Math.sin(t * 9 + x) * 3]); fila.push([y * T, () => { c.fillStyle = '#7a4a28'; c.fillRect(x * T - 1 - ox, y * T - oy, 3, 9); c.fillStyle = Math.floor(t * 8 + x) % 2 ? '#f8a030' : '#f8d848'; c.fillRect(x * T - 2 - ox, y * T - 5 - oy, 5, 6); c.fillStyle = '#fff4c0'; c.fillRect(x * T - ox, y * T - 2 - oy, 1, 2); }]); });
    l.slice(0, vivos).forEach(([x, y, i]) => { const im = X.rocha(cor, 18 + i % 3 * 3, 15 + i % 3 * 2, i % 4, i % 3 === 0 ? veio[Math.min(3, i % (tm + 2))] : null); fila.push([y * T, () => { som(x * T, y * T, 9); img(im, x * T - im.width / 2, y * T - im.height + 1); }]); });
    fila.push([12.6 * T, () => { c.fillStyle = '#7a4a28'; [0, 9].forEach(a => c.fillRect(23.7 * T + a - ox | 0, 9.9 * T - oy | 0, 2, 42)); c.fillStyle = '#b8783e'; for (let i = 0; i < 8; i++) c.fillRect(23.7 * T - ox | 0, 10.2 * T + i * 5 - oy | 0, 11, 2); }]);
    const L = s.luta; bate = Math.max(-.3, bate - dt); if (!L) { monstroPos[0] = 24 * T; monstroPos[1] = 18.4 * T; } else {
      const f = Math.floor(t * (L.id === 'morcego' ? 9 : 3)) % 2, im = X.monstro(L.id, f, L.id === 'gosma' ? tm : 0), z = L.chefe ? 2 : 1, voa = L.id === 'morcego' || L.id === 'fantasma' ? 9 + Math.sin(t * 3) * 3 : 0, bx = monstroPos[0] + Math.sin(t * 1.7) * 7 + (bate > 0 ? (Math.random() - .5) * 5 : 0), by = monstroPos[1];
      fila.push([by, () => { som(bx, by, 11 * z); const w = im.width * z, h = im.height * z; c.save(); if (bate > 0) c.filter = 'brightness(1.5)'; c.drawImage(im, Math.round(bx - w / 2 - ox), Math.round(by - h - voa + 3 * z - oy), w, h); c.restore(); const bw = L.chefe ? 50 : 26; c.fillStyle = '#2a1420'; c.fillRect(bx - bw / 2 - 1 - ox | 0, by - h - voa - 6 - oy | 0, bw + 2, 5); c.fillStyle = L.chefe ? '#f8a030' : '#e83c48'; c.fillRect(bx - bw / 2 - ox | 0, by - h - voa - 5 - oy | 0, Math.max(0, bw * L.hp / L.max), 3); }]);
    }
    const des = s.desmaio > s.tempo; let q = 0;
    s.gente.forEach((w, i) => {
      if (w.at !== 'mina') { mineiros[i] = null; return; } const n = q++; let tx, ty; if (des) { tx = (22 + n * 1.3) * T; ty = 13.6 * T; } else if (L) { const a = n % 2 ? 1 : -1; tx = monstroPos[0] + a * (L.chefe ? 38 : 25) + (n > 1 ? a * 12 : 0); ty = monstroPos[1] + (n > 1 ? 12 : 2); } else { const p = l[Math.max(0, (vivos - 1 - n + l.length) % Math.max(1, vivos))] || l[0]; tx = p[0] * T - 15; ty = p[1] * T + 1; }
      const m = mineiros[i] || (mineiros[i] = { x: 24 * T, y: 13 * T }), dx = tx - m.x, dy = ty - m.y, h = Math.hypot(dx, dy), p = 62 * dt, an = h > 1.5; if (an) { m.x += dx / h * Math.min(h, p); m.y += dy / h * Math.min(h, p); } const inv = an ? dx < 0 : L ? monstroPos[0] < m.x : false, x = m.x, y = m.y;
      fila.push([y + 1, () => { gente('t' + i, X.CORES[i], x, y, an && Math.abs(dy) > Math.abs(dx) * 1.3 ? (dy > 0 ? 'f' : 'c') : des ? 'f' : 'l', inv, an, t, X.CHAPEU[i], !an && !des && Math.sin(t * 9 + i) > .5 ? 1 : 0); if (!an && !des) ferr(L ? 'espada' : 'picareta', x + (inv ? -7 : 7), y - 8, inv, Math.sin(t * 9 + i) * .9 + .3); if (des) { c.fillStyle = '#f8f8fc'; for (let z = 0; z < 2; z++) c.fillRect(x + 6 + z * 4 - ox | 0, y - 30 - z * 5 + Math.sin(t * 2 + z) * 2 - oy | 0, 3, 3); } }]);
      luzes.push([x, y - 10, 44]);
    });
  };
  A.X = X; window.A = A;
})();
