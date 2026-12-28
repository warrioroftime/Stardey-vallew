/* Regras do jogo, sem nenhuma dependência de tela: roda igual no navegador, ausente e no simulador. */
(function (G) {
  const D = G.D || require('./dados.js');
  const M = { ev: null };
  const emit = (t, d) => { if (M.ev) M.ev(t, d); };
  const R = Math.random;

  M.novo = (legado = 0, geracao = 1) => ({
    v: 1, fz: { nv: 1, xp: 0 }, enf: {}, pets: {}, g: 0, vida: 0, tempo: 0, chuva: false, bonus: 0,
    canteiros: Array.from({ length: 3 }, () => ({ c: null, g: 0, w: false, h: false })),
    plantar: 'auto', reserva: 2, inv: {},
    nv: { cultivo: 1, coleta: 1, minerar: 1, pesca: 1, combate: 1 }, xp: { cultivo: 0, coleta: 0, minerar: 0, pesca: 0, combate: 0 },
    ferr: { enxada: 0, regador: 0, foice: 0, machado: 0, picareta: 0, vara: 0, espada: 0 },
    obras: { galinheiro: 0, pier: 0, mina: 0, apiario: 0, cozinha: 0, estabulo: 0, oficina: 0, irrigador: 0, adubo: 0, botas: 0, casa: 0 },
    gente: [{ job: 'roca', x: 31, y: 13, t: null, p: 0 }],
    animais: { galinha: 0, pato: 0, coelho: 0, vaca: 0, cabra: 0, ovelha: 0, porco: 0 }, prog: { oficina: 0, galinha: 0, pato: 0, coelho: 0, vaca: 0, cabra: 0, ovelha: 0, porco: 0, mel: 0 },
    tachos: [], andar: 1, cava: 0,
    hp: 48, luta: null, desmaio: 0, prato: null, autoPrato: null, museu: {}, festa: null,
    amigos: {}, presente: {}, par: null, salas: {},
    meta: 0, hist: [], turbo: 0, legado, geracao,
    st: { racao: 0, arte: 0, colh: 0, madeira: 0, presentes: 0, vendido: 0, monstros: 0, pratos: 0 },
    salvo: Date.now(),
  });

  M.dia = s => Math.floor(s.tempo / D.DIA);
  M.estacao = s => Math.floor(M.dia(s) / D.DIAS_ESTACAO) % 4;
  M.ano = s => Math.floor(M.dia(s) / (D.DIAS_ESTACAO * 4)) + 1;

  /* ---- nível da fazenda ---- */
  M.abre = (s, k) => s.fz.nv >= (D.LIBERA[k] || 1);
  M.podeJob = (s, j) => j === 'roca' || (j === 'mata' ? M.abre(s, 'mata') : s.obras[j === 'lago' ? 'pier' : 'mina'] > 0);
  M.maxCanteiros = s => Math.min(D.MAX_CANTEIROS, 3 + Math.floor(s.fz.nv * 3.5));
  M.xpFazenda = nv => Math.round(30 * Math.pow(nv, 1.6) * Math.pow(1.13, nv));
  const sobe = (s, n) => {
    const f = s.fz; f.xp += n;
    while (f.nv < D.NV_MAX && f.xp >= M.xpFazenda(f.nv)) { f.xp -= M.xpFazenda(f.nv); f.nv++; emit('fazenda', f.nv); }
  };
  // tudo que um nível libera: [{ nome, ic }]
  M.novidades = nv => {
    const l = []; for (const k in D.CULTIVOS) if (D.CULTIVOS[k].nv === nv) l.push({ nome: D.CULTIVOS[k].nome, ic: k });
    for (const k in D.LIBERA) if (D.LIBERA[k] === nv) l.push(D.OBRAS[k] ? { nome: D.OBRAS[k].nome, ic: k } : D.ANIMAIS[k] ? { nome: D.ANIMAIS[k].pl, ic: k, bicho: true } : { nome: D.ABRE[k][0], ic: D.ABRE[k][1] });
    for (const k in D.PETS) if (D.PETS[k].nv === nv) l.push({ nome: D.PETS[k].nome, ic: 'pet_' + k });
    for (const k in D.ENFEITES) if (D.ENFEITES[k].nv === nv) l.push({ nome: D.ENFEITES[k].nome, ic: k });
    return l;
  };

  const coracoesDe = pts => { let h = 0, n = 10; while (h < 10 && pts >= n) { pts -= n; h++; n += 10; } return [h, h < 10 ? pts / n : 0]; };
  M.coracoes = (s, v) => coracoesDe(s.amigos[v] || 0);
  const amigo = (s, tipo) => {
    let b = 0;
    for (const v in D.VILA) if (D.VILA[v].bonus === tipo) b += M.coracoes(s, v)[0] * D.VILA[v].por * (s.par === v ? 2 : 1);
    return b;
  };
  M.bonusAmigo = amigo;
  M.sala = (s, k) => s.salas[k] === true;

  M.comida = (s, ef) => s.prato && s.prato.ate > s.tempo && D.PRATOS[s.prato.id].ef === ef ? D.PRATOS[s.prato.id].v : 0;
  const pecas = s => Object.keys(s.museu).length;
  M.semente = (s, c) => Math.round(D.CULTIVOS[c].semente * (1 - amigo(s, 'semente')));

  M.preco = (s, id) => {
    const it = D.ITENS[id];
    let m = (1 + amigo(s, 'venda')) * (1 + s.legado * .05) * (M.sala(s, 'cofre') ? 1.25 : 1) * (1 + M.comida(s, 'venda')) * (1 + pecas(s) * .01) * (pecas(s) >= 20 ? 1.2 : 1) * (s.festa ? 1.2 : 1) * (1 + Object.keys(s.enf).length * .01);
    if (it.cat === 'artesanal') m *= 1 + amigo(s, 'animal');
    if (it.cat === 'animal' || it.cat === 'peixe' || it.cat === 'conserva' || it.cat === 'coleta') m *= 1 + amigo(s, it.cat);
    return it.preco * m;
  };
  M.fatorEstacao = (s, c) => {
    const e = D.CULTIVOS[c].est;
    return e < 0 || e === M.estacao(s) || M.sala(s, 'mural') ? 1 : .5;
  };
  M.velCresc = s => (1 + s.obras.adubo * .1) * (1 + M.nPets(s, true) * .02) * (1 + M.comida(s, 'cresc')) * (1 + amigo(s, 'cresc')) * (M.sala(s, 'despensa') ? 1.15 : 1) * (s.turbo > s.tempo ? 3 : 1);
  M.velTrab = (s, i) => (i ? .75 : 1) * (1 + M.nPets(s, false) * .02) * (1 + amigo(s, 'trab')) * (1 + M.comida(s, 'trab')) * (pecas(s) >= 10 ? 1.1 : 1) * (1 + s.legado * .02);

  M.nPets = (s, gato) => Object.keys(s.pets).filter(k => !!D.PETS[k].gato === gato).length;
  // quanto fica guardado de cada item: a reserva escolhida e, no caso de comida de bicho, o suficiente para o cocho
  M.guarda = (s, k) => { let n = s.reserva; for (const a in D.ANIMAIS) if (D.ANIMAIS[a].come === k && s.animais[a]) n = Math.max(n, s.animais[a] * 5); return n; };
  const racao = (s, id, n) => { if ((s.inv[id] || 0) < D.MAX_RACAO) poe(s, id, n); };

  /* ---- itens ---- */
  M.tem = (s, id) => {
    if (id === 'g') return Math.floor(s.g);
    if (id === 'conserva') { let n = 0; for (const k in s.inv) if (D.ITENS[k].cat === 'conserva') n += s.inv[k]; return n; }
    return s.inv[id] || 0;
  };
  M.tira = (s, id, n) => {
    if (id === 'g') { s.g -= n; return; }
    if (id === 'conserva') {
      for (const k of Object.keys(s.inv).filter(k => D.ITENS[k].cat === 'conserva').sort((a, b) => D.ITENS[a].preco - D.ITENS[b].preco)) {
        const q = Math.min(n, s.inv[k]); s.inv[k] -= q; n -= q; if (!n) break;
      }
      return;
    }
    s.inv[id] = (s.inv[id] || 0) - n;
  };
  const poe = (s, id, n = 1) => { s.inv[id] = (s.inv[id] || 0) + n; };
  M.pode = (s, custo) => !!custo && Object.keys(custo).every(k => M.tem(s, k) >= custo[k]);
  const paga = (s, custo) => { if (!M.pode(s, custo)) return false; for (const k in custo) M.tira(s, k, custo[k]); return true; };
  const ganha = (s, g) => { s.g += g; s.vida += g; };

  M.xpPara = nv => Math.round(18 * Math.pow(nv, 1.85));
  const xp = (s, k, n) => {
    s.xp[k] += n; sobe(s, n);
    while (s.nv[k] < 30 && s.xp[k] >= M.xpPara(s.nv[k])) {
      s.xp[k] -= M.xpPara(s.nv[k]); s.nv[k]++;
      emit('nivel', { k, nv: s.nv[k] });
    }
  };

  /* ---- canteiros ---- */
  M.precisa = p => !p.c ? 'enxada' : p.g >= 1 ? 'foice' : !p.w ? 'regador' : null;
  // no automático cada bloco recebe uma das melhores plantas do momento, para a roça ficar variada
  M.melhor = (s, i = 0) => {
    // um em cada quatro canteiros do automático cuida da comida dos bichos, quando está faltando
    if (i % 4 === 3) {
      let f = null, menor = 5;
      for (const a in D.ANIMAIS) {
        const k = D.ANIMAIS[a].come, c = D.CULTIVOS[k]; if (!c || !s.animais[a] || c.nv > s.fz.nv || M.semente(s, k) > s.g) continue;
        const q = ((s.inv[k] || 0) + s.canteiros.filter(p => p.c === k).length) / s.animais[a]; if (q < menor) { menor = q; f = k; }
      }
      if (f) return f;
    }
    // conta também o trabalho da equipe: com muitos canteiros, plantas longas rendem mais
    const eq = Math.max(.75, s.gente.filter(w => w.job === 'roca').length * .8);
    const carga = s.canteiros.length * 5 / eq;
    const l = [];
    for (const k in D.CULTIVOS) {
      const c = D.CULTIVOS[k];
      if (c.nv > s.fz.nv || (c.semente && M.semente(s, k) * 2 > s.g)) continue;
      const v = (M.preco(s, k) - M.semente(s, k)) / Math.max(c.t / M.fatorEstacao(s, k) / M.velCresc(s) + 8, carga);
      if (v > 0) l.push([v, k]);
    }
    l.sort((a, b) => b[0] - a[0]);
    const bons = l.filter(x => x[0] > l[0][0] * .7).slice(0, 4);
    return bons.length ? bons[Math.floor(i / (s.canteiros.length > 9 ? 9 : 3)) % bons.length][1] : 'nabo';
  };
  M.agir = (s, i) => {
    const p = s.canteiros[i], a = M.precisa(p);
    if (a === 'enxada') {
      let c = s.plantar === 'auto' ? M.melhor(s, i) : s.plantar;
      if (M.semente(s, c) > s.g || D.CULTIVOS[c].nv > s.fz.nv) c = 'nabo';
      s.g -= M.semente(s, c);
      p.c = c; p.g = 0; p.w = false; p.h = false;
    } else if (a === 'regador') p.w = true;
    else if (a === 'foice') {
      const c = p.c, k = D.CULTIVOS[c];
      poe(s, c); s.st.colh++; if (s.animais.galinha) racao(s, 'graos', 1); if (s.animais.vaca) racao(s, 'feno', 1);
      const r = R(), q = r < s.nv.cultivo * .006 ? 2 : r < s.nv.cultivo * .02 ? 1 : 0;
      if (q) s.bonus += M.preco(s, c) * q * .5;
      xp(s, 'cultivo', 1 + Math.pow(k.preco, .62) * .9);
      emit('colheita', { i, c, q });
      p.c = null; p.g = 0; p.w = false; p.h = false;
    }
    if (a) emit('acao', { i, a });
    return a;
  };

  /* ---- trabalhadores ---- */
  const TACAO = { enxada: 1.1, regador: .8, foice: .8 };
  const TLONGE = { mata: 2.2, mina: 2.0, lago: 6 };
  const FLONGE = { mata: 'machado', mina: 'picareta', lago: 'vara' };
  M.andarMax = 100;
  const golpes = a => 5 + a * .9;
  M.golpes = golpes;

  /* ---- monstros ---- */
  M.vidaMax = s => Math.round((40 + s.nv.combate * 8) * (1 + amigo(s, 'vida')));
  M.dano = (s, i = 0) => (3 + s.nv.combate * 1.2) * (1 + .6 * s.ferr.espada) * (1 + M.comida(s, 'combate')) * (1 + amigo(s, 'combate')) * (i ? .75 : 1);
  const surge = (s, chefe) => {
    const l = Object.keys(D.MONSTROS).filter(k => D.MONSTROS[k].de <= s.andar), id = chefe || R() < .5 ? l[l.length - 1] : l[Math.floor(R() * l.length)], m = D.MONSTROS[id];
    const hp = Math.round((9 + s.andar * 2.2) * m.hp * (chefe ? 4 : 1));
    s.luta = { id, hp, max: hp, dano: (1.4 + s.andar * .15) * m.dano * (chefe ? 1.3 : 1), chefe: !!chefe }; emit('monstro', s.luta);
  };
  const ataca = (s, i) => {
    const l = s.luta, d = M.dano(s, i) * (.85 + R() * .3); l.hp -= d; emit('golpe', { w: i, d });
    if (l.hp > 0) return;
    const m = D.MONSTROS[l.id]; s.luta = null; s.st.monstros++; xp(s, 'combate', (4 + s.andar * .35) * (l.chefe ? 5 : 1));
    if (l.chefe || R() < .6) { poe(s, m.cai, l.chefe ? 5 : 1); emit('ganho', { w: i, id: m.cai, n: l.chefe ? 5 : 1 }); }
    emit('morte', l);
    if (l.chefe) { s.cava = 0; s.andar++; emit('andar', s.andar); }
  };
  const acha = (s, de, i) => {
    const l = Object.keys(D.MUSEU).filter(k => D.MUSEU[k][1] === de && (D.MUSEU[k][2] || 0) <= s.andar), f = l.filter(k => !s.museu[k] && !s.inv[k]), q = f.length && R() < .6 ? f : l, id = q[Math.floor(R() * q.length)];
    poe(s, id); emit('ganho', { w: i, id, n: 1 });
  };

  const produz = (s, job, i) => {
    if (job === 'mata') {
      const n = 1 + (R() < .15 + s.nv.coleta * .03 ? 1 : 0);
      poe(s, 'madeira', n); s.st.madeira += n; xp(s, 'coleta', 2);
      for (const [a, id] of [['ovelha', 'capim'], ['cabra', 'erva'], ['porco', 'bolota']]) if (s.animais[a]) racao(s, id, 2);
      emit('ganho', { w: i, id: 'madeira', n });
      if (R() < .02) acha(s, 'mata', i);
      if (R() < .1) {
        const r = R(), id = r < .12 + s.nv.coleta * .01 ? 'mel' : r < .5 ? 'cogumelo' : 'flor';
        poe(s, id); xp(s, 'coleta', 4); emit('ganho', { w: i, id, n: 1 });
      }
    } else if (job === 'mina') {
      if (s.luta) return ataca(s, i);
      xp(s, 'minerar', 2);
      if (s.andar < M.andarMax && ++s.cava >= golpes(s.andar)) {
        if (s.andar % 10 === 0) { surge(s, true); return; }
        s.cava = 0; s.andar++; emit('andar', s.andar);
      } else if (R() < .14) surge(s);
      if (R() < .02) acha(s, 'mina', i);
      const r = R();
      let id = 'pedra';
      if (r < .02 + s.nv.minerar * .001) id = s.andar >= 25 && R() < .4 ? 'rubi' : 'ametista';
      else if (r < .5) {
        const l = D.MINERIOS.filter(m => m.prof <= s.andar);
        id = R() < .55 ? l[l.length - 1].id : l[Math.floor(R() * l.length)].id;
      }
      poe(s, id); emit('ganho', { w: i, id, n: 1 });
    } else {
      let tot = 0; const l = [];
      for (const k in D.PEIXES) { const f = D.PEIXES[k]; if (f.nv <= s.nv.pesca) { l.push([k, f]); tot += f.peso; } }
      if (R() < .03) acha(s, 'lago', i);
      let r = R() * tot, id = l[0][0];
      for (const [k, f] of l) { r -= f.peso; if (r <= 0) { id = k; break; } }
      poe(s, id); xp(s, 'pesca', 5 + Math.sqrt(D.PEIXES[id].preco) * .5); emit('ganho', { w: i, id, n: 1 });
    }
  };
  M.tempoLonge = (s, job, i) => TLONGE[job] / (1 + .5 * s.ferr[FLONGE[job]]) / M.velTrab(s, i)
    / (job === 'mina' && M.sala(s, 'caldeira') ? 1.3 : 1) / (job === 'lago' ? (M.sala(s, 'aquario') ? 1.3 : 1) * (1 + M.comida(s, 'pesca')) : 1);

  const anda = (w, x, y, vel, dt) => { // devolve o tempo que sobrou
    const dx = x - w.x, dy = y - w.y, d = Math.hypot(dx, dy);
    if (d < .01) return dt;
    const passo = vel * dt;
    if (Math.abs(dx) > .05) w.dir = dx < 0 ? -1 : 1;
    if (passo >= d) { w.x = x; w.y = y; return dt - d / vel; }
    w.x += dx / d * passo; w.y += dy / d * passo; w.move = true;
    return 0;
  };
  const trabalha = (s, w, i, dt) => {
    const vel = 3.2 * (1 + s.obras.botas * .2) * (1 + s.legado * .02);
    w.move = false; w.at = null;
    let volta = 0;
    while (dt > 1e-6 && volta++ < 60) {
      if (w.job !== 'roca') {
        w.t = null;
        const L = D.LOCAL[w.job], ax = w.job === 'lago' ? i * .9 : 0, ay = w.job === 'mata' ? i * 1.7 : 0;
        dt = anda(w, L[0] + ax, L[1] + ay, vel, dt);
        if (dt <= 0) return;
        w.at = w.job;
        if (w.job === 'mina' && s.desmaio > s.tempo) { w.p = 0; return; }
        const T = M.tempoLonge(s, w.job, i), falta = T - w.p;
        if (falta > dt) { w.p += dt; return; }
        dt -= Math.max(0, falta); w.p = 0; produz(s, w.job, i);
        continue;
      }
      if (w.t !== null && (w.t >= s.canteiros.length || M.precisa(s.canteiros[w.t]) !== w.a)) { w.t = null; w.p = 0; }
      if (w.t === null) {
        let m = -1, md = 1e9;
        for (let j = 0; j < s.canteiros.length; j++) {
          const a = M.precisa(s.canteiros[j]);
          if (!a || s.gente.some(o => o !== w && o.job === 'roca' && o.t === j)) continue;
          const d = Math.abs(D.POS[j][0] - w.x) + Math.abs(D.POS[j][1] - w.y);
          if (d < md) { md = d; m = j; }
        }
        if (m < 0) return;
        w.t = m; w.a = M.precisa(s.canteiros[m]); w.p = 0;
      }
      dt = anda(w, D.POS[w.t][0], D.POS[w.t][1], vel, dt);
      if (dt <= 0) return;
      w.at = w.a;
      const T = TACAO[w.a] / (1 + .5 * s.ferr[w.a]) / M.velTrab(s, i), falta = T - w.p;
      if (falta > dt) { w.p += dt; return; }
      dt -= Math.max(0, falta); w.p = 0;
      M.agir(s, w.t); w.t = null;
    }
  };

  /* ---- venda e fim do dia ---- */
  M.vender = s => {
    let tot = s.bonus; s.bonus = 0;
    for (const k in s.inv) {
      const it = D.ITENS[k];
      if (it.cat === 'material' || it.cat === 'racao' || s.inv[k] <= M.guarda(s, k)) continue;
      const n = s.inv[k] - Math.max(s.reserva, it.cat === 'museu' && !s.museu[k] ? 1 : 0);
      if (n <= 0) continue;
      tot += n * M.preco(s, k); s.inv[k] -= n;
    }
    tot = Math.round(tot);
    ganha(s, tot); s.st.vendido += tot; s.hoje = (s.hoje || 0) + tot;
    return tot;
  };
  M.entregar = (s, sala, soColheita) => {
    if (s.salas[sala] === true || !M.abre(s, 'salas')) return 0;
    const d = s.salas[sala] || (s.salas[sala] = {}), pede = D.SALAS[sala].pede;
    let n = 0, ok = true;
    for (const k in pede) {
      if (!(soColheita && D.ITENS[k].cat === 'material')) {
        const q = Math.min(pede[k] - (d[k] || 0), M.tem(s, k));
        if (q > 0) { M.tira(s, k, q); d[k] = (d[k] || 0) + q; n += q; }
      }
      if ((d[k] || 0) < pede[k]) ok = false;
    }
    if (ok) { s.salas[sala] = true; emit('sala', sala); }
    return n;
  };
  /* ---- cozinha, museu e festas ---- */
  M.cozinhar = (s, id) => {
    const p = D.PRATOS[id]; if (!s.obras.cozinha || p.nv > s.fz.nv || !paga(s, p.pede)) return false;
    s.prato = { id, ate: s.tempo + D.DIAS_PRATO * D.DIA }; s.st.pratos++; return true;
  };
  M.doar = (s, id) => {
    if (!M.abre(s, 'museu') || s.museu[id] || !D.MUSEU[id] || M.tem(s, id) < 1) return false;
    M.tira(s, id, 1); s.museu[id] = true; const n = pecas(s);
    if (n === 5) ganha(s, 3000); if (n === 15) ganha(s, 60000);
    emit('museu', { id, n }); return true;
  };
  M.melhorItem = s => { let m = null; for (const k in s.inv) if (s.inv[k] > 0 && ['cultivo', 'peixe', 'animal', 'artesanal', 'conserva'].includes(D.ITENS[k].cat) && (!m || D.ITENS[k].preco > D.ITENS[m].preco)) m = k; return m; };
  M.festejar = (s, longe) => {
    if (!s.festa || s.festa.foi) return null;
    const it = M.melhorItem(s), nota = it ? Math.min(1, D.ITENS[it].preco / (20 + s.nv.cultivo ** 2 * 5)) * .6 + R() * .4 : 0, lugar = nota > .7 ? 1 : nota > .45 ? 2 : nota > .2 ? 3 : 4;
    const g = Math.round(Math.max(150, M.media(s)) * [0, 1, .6, .35, .1][lugar] * (longe ? .5 : 1));
    if (it) M.tira(s, it, 1); s.festa.foi = true; s.festa.lugar = lugar; ganha(s, g);
    for (const v in D.VILA) s.amigos[v] = (s.amigos[v] || 0) + (longe ? 5 : 15);
    return { it, lugar, g };
  };

  const viraDia = s => {
    M.festejar(s, true);
    if (M.abre(s, 'salas')) for (const k in D.SALAS) M.entregar(s, k, true);
    M.vender(s);
    const tot = s.hoje || 0; s.hoje = 0;
    s.hist.push(tot); if (s.hist.length > 7) s.hist.shift();
    s.chuva = R() < .2;
    s.presente = {};
    s.festa = M.abre(s, 'vila') && M.dia(s) % D.DIAS_ESTACAO === D.DIA_FESTA ? { k: M.estacao(s), foi: false } : null;
    if (s.festa) s.chuva = false;
    emit('dia', { tot }); if (s.festa) emit('festa', s.festa);
  };

  /* ---- passo da simulação ---- */
  M.passo = (s, dt) => {
    const d0 = M.dia(s);
    s.tempo += dt;
    if (M.dia(s) !== d0) viraDia(s);
    const chove = s.chuva && M.estacao(s) !== 3, irr = s.obras.irrigador * 18, vc = M.velCresc(s);
    const fat = {};
    for (let i = 0; i < s.canteiros.length; i++) {
      const p = s.canteiros[i];
      if (!p.c || p.g >= 1) continue;
      if (!p.w && (chove || i < irr)) p.w = true;
      if (!p.w) continue;
      const f = fat[p.c] || (fat[p.c] = M.fatorEstacao(s, p.c) * vc / D.CULTIVOS[p.c].t);
      p.g += dt * f;
      if (!p.h && p.g >= .5) { p.h = true; p.w = false; p.g = Math.min(p.g, .99); }
      if (p.g > 1) p.g = 1;
    }
    for (let i = 0; i < s.gente.length; i++) trabalha(s, s.gente[i], i, dt);
    if (s.luta) {
      s.hp -= s.luta.dano * dt / 1.5;
      if (!s.gente.some(w => w.at === 'mina')) s.luta = null;
      else if (s.hp <= 0) { s.hp = 0; s.luta = null; s.cava = 0; s.desmaio = s.tempo + 25; emit('desmaio'); }
    } else s.hp = Math.min(M.vidaMax(s), s.hp + M.vidaMax(s) * dt / 30);
    if (s.autoPrato && (!s.prato || s.prato.ate <= s.tempo)) M.cozinhar(s, s.autoPrato);
    const va = (M.sala(s, 'curral') ? 1.3 : 1) * (1 + M.comida(s, 'animal'));
    for (const k in D.ANIMAIS) {
      const n = s.animais[k]; if (!n) continue;
      const co = D.ANIMAIS[k].come, cheio = (s.inv[co] || 0) > 0; s.prog[k] += dt * n * va * (cheio ? 2 : 1) / D.ANIMAIS[k].t;
      const q = Math.floor(s.prog[k]);
      if (q) { s.prog[k] -= q; if (cheio) { const c = Math.min(q, s.inv[co]); s.inv[co] -= c; s.st.racao += c; } poe(s, D.ANIMAIS[k].prod, q); sobe(s, q * Math.pow(D.ITENS[D.ANIMAIS[k].prod].preco, .55) * .5); emit('animal', { k, n: q }); }
    }
    if (s.obras.oficina && (s.prog.oficina += dt) >= D.T_OFICINA) {
      s.prog.oficina -= D.T_OFICINA; let v = s.obras.oficina * 2; const l = Object.keys(D.ARTESANAL).sort((a, b) => D.ITENS[b].preco - D.ITENS[a].preco);
      for (const k of l) { const q = Math.min(v, (s.inv[k] || 0) - s.reserva); if (q > 0) { s.inv[k] -= q; poe(s, D.ARTESANAL[k][0], q); s.st.arte += q; v -= q; emit('oficina', { id: D.ARTESANAL[k][0], n: q }); } if (!v) break; }
    }
    if (s.obras.apiario) { s.prog.mel += dt * s.obras.apiario * va / 40; if (s.prog.mel >= 1) { const q = Math.floor(s.prog.mel); s.prog.mel -= q; poe(s, 'mel', q); sobe(s, q * 5); emit('mel', q); } }
    for (const t of s.tachos) {
      if (!t.c) {
        let m = null;
        for (const k in D.CULTIVOS) if ((s.inv[k] || 0) > M.guarda(s, k) && (!m || D.CULTIVOS[k].preco > D.CULTIVOS[m].preco)) m = k;
        if (!m) continue;
        s.inv[m]--; t.c = m; t.p = 0;
      }
      t.p += dt / D.T_TACHO;
      if (t.p >= 1) { poe(s, 'c_' + t.c); emit('tacho', t.c); t.c = null; t.p = 0; }
    }
    const m = D.METAS[s.meta];
    if (m) { const [a, b] = m.v(s); if (a >= b) { s.meta++; ganha(s, m.g); sobe(s, M.xpFazenda(s.fz.nv) * .12); emit('meta', m); } }
  };

  M.ausente = (s, seg) => {
    const max = D.HORAS_AUSENTE[s.obras.casa] * 3600, t = Math.min(seg, max);
    const antes = { fz: s.fz.nv, g: s.g, vida: s.vida, inv: { ...s.inv }, nv: { ...s.nv }, dia: M.dia(s) }, ev = M.ev;
    M.ev = null;
    for (let r = t; r > 0; r -= .5) M.passo(s, Math.min(.5, r));
    M.ev = ev;
    return { t, cheio: seg > max, g: s.vida - antes.vida, antes, dias: M.dia(s) - antes.dia };
  };

  /* ---- compras ---- */
  M.travado = (s, tipo, k) => { const n = tipo === 'enf' ? D.ENFEITES[k].nv : tipo === 'pet' ? D.PETS[k].nv : D.LIBERA[tipo === 'obra' || tipo === 'animal' ? k : tipo] || 1; return s.fz.nv < n ? n : 0; };
  M.custo = (s, tipo, k) => {
    if (M.travado(s, tipo, k)) return null;
    if (tipo === 'pet') return s.pets[k] ? null : { g: D.PETS[k].g };
    if (tipo === 'enf') return s.enf[k] ? null : D.ENFEITES[k].custo;
    if (tipo === 'canteiro') return s.canteiros.length < M.maxCanteiros(s) ? { g: Math.round(15 * Math.pow(1.19, Math.min(37, s.canteiros.length - 3)) * Math.pow(1.11, Math.max(0, s.canteiros.length - 40))) } : null;
    if (tipo === 'ferr') return D.CUSTO_FERR[s.ferr[k]] || null;
    if (tipo === 'obra') return D.OBRAS[k].custos[s.obras[k]] || null;
    if (tipo === 'ajudante') { const a = D.AJUDANTES[s.gente.length - 1]; return a ? { g: a.g } : null; }
    if (tipo === 'animal') { const a = D.ANIMAIS[k]; return s.obras[a.casa] && s.animais[k] < D.MAX_ANIMAL ? { g: Math.round(a.custo * Math.pow(1.35, s.animais[k])) } : null; }
    if (tipo === 'tacho') return s.tachos.length < D.MAX_TACHOS ? { g: Math.round(1200 * Math.pow(1.7, s.tachos.length)), madeira: 15 + s.tachos.length * 10, cobre: 3 + s.tachos.length } : null;
    return null;
  };
  M.comprar = (s, tipo, k) => {
    if (!paga(s, M.custo(s, tipo, k))) return false;
    if (tipo === 'enf') s.enf[k] = true; if (tipo === 'pet') s.pets[k] = true;
    if (tipo === 'enf' || tipo === 'pet' || tipo === 'obra') sobe(s, M.xpFazenda(s.fz.nv) * .15);
    if (tipo === 'canteiro') s.canteiros.push({ c: null, g: 0, w: false, h: false });
    if (tipo === 'ferr') s.ferr[k]++;
    if (tipo === 'obra') s.obras[k]++;
    if (tipo === 'ajudante') s.gente.push({ job: 'roca', x: 32, y: 13, t: null, p: 0 });
    if (tipo === 'animal') s.animais[k]++;
    if (tipo === 'tacho') s.tachos.push({ c: null, p: 0 });
    return true;
  };
  M.presentear = (s, v, id) => {
    if (!M.abre(s, 'vila') || s.presente[v] || M.tem(s, id) < 1 || M.coracoes(s, v)[0] >= 10) return false;
    M.tira(s, id, 1); s.presente[v] = true; s.st.presentes++;
    s.amigos[v] = (s.amigos[v] || 0) + 25;
    return true;
  };
  M.casar = (s, v) => {
    if (s.par || !D.VILA[v].casa || M.coracoes(s, v)[0] < 10 || s.g < D.CUSTO_CASAMENTO) return false;
    s.g -= D.CUSTO_CASAMENTO; s.par = v; return true;
  };
  M.media = s => s.hist.length ? s.hist.reduce((a, b) => a + b, 0) / s.hist.length : 0;
  M.vagalume = s => {
    if (R() < .5) { s.turbo = s.tempo + 20; return { turbo: true }; }
    const g = Math.round(Math.max(30, M.media(s) * .6)); ganha(s, g); return { g };
  };
  M.legadoGanho = s => Math.floor(Math.sqrt(s.vida / 100000));
  M.podeLegado = s => M.legadoGanho(s) >= 3;
  M.passarGeracao = s => { const n = M.novo(s.legado + M.legadoGanho(s), s.geracao + 1); n.mudo = s.mudo; n.leve = s.leve; n.meta = s.meta; return n; };

  M.carregar = txt => {
    const o = JSON.parse(txt), n = M.novo();
    if (!o || o.v !== 1 || !Array.isArray(o.canteiros) || !Array.isArray(o.gente) || !o.gente.length || !Number.isFinite(o.g)) throw Error('arquivo inválido');
    for (const k in n) if (o[k] && typeof n[k] === 'object' && n[k] && !Array.isArray(n[k])) o[k] = { ...n[k], ...o[k] };
    for (const k in o.inv) if (!D.ITENS[k]) delete o.inv[k];
    if (!o.fz) { // jogo salvo antes dos níveis: calcula o nível e dá por pronto o que já era usado
      const b = o.obras; b.pier = b.pier || (o.nv.pesca > 1 ? 1 : 0); b.mina = b.mina || (o.andar > 1 ? 1 : 0); b.cozinha = b.cozinha || (o.st.pratos ? 1 : 0);
      let nv = Math.min(D.NV_MAX, o.nv.cultivo); for (const k in b) if (b[k]) nv = Math.max(nv, D.LIBERA[k] || 1); for (const k in o.animais) if (o.animais[k]) nv = Math.max(nv, D.LIBERA[k]);
      if (o.gente.length > 1) nv = Math.max(nv, D.LIBERA.ajudante); if (o.tachos.length) nv = Math.max(nv, D.LIBERA.tacho); if (Object.values(o.salas).includes(true)) nv = Math.max(nv, D.LIBERA.salas);
      nv = Math.max(nv, Math.ceil((o.canteiros.length - 3) / 3.5)); o.fz = { nv: Math.min(D.NV_MAX, nv), xp: 0 }; o.enf = {};
      const u = { ...n, ...o }; o.meta = 0; while (D.METAS[o.meta] && (([a, b]) => a >= b)(D.METAS[o.meta].v(u))) o.meta++;
      o.gente.forEach(w => { if (!M.podeJob({ ...n, ...o }, w.job)) { w.job = 'roca'; w.t = null; w.p = 0; } });
    }
    return { ...n, ...o };
  };

  G.M = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
