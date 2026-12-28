/* Regras do jogo, sem nenhuma dependência de tela: roda igual no navegador, ausente e no simulador. */
(function (G) {
  const D = G.D || require('./dados.js');
  const M = { ev: null };
  const emit = (t, d) => { if (M.ev) M.ev(t, d); };
  const R = Math.random;

  M.novo = (legado = 0, geracao = 1) => ({
    v: 1, g: 0, vida: 0, tempo: 0, chuva: false, bonus: 0,
    canteiros: Array.from({ length: 6 }, () => ({ c: null, g: 0, w: false, h: false })),
    plantar: 'auto', reserva: 2, inv: {},
    nv: { cultivo: 1, coleta: 1, minerar: 1, pesca: 1 }, xp: { cultivo: 0, coleta: 0, minerar: 0, pesca: 0 },
    ferr: { enxada: 0, regador: 0, foice: 0, machado: 0, picareta: 0, vara: 0 },
    obras: { galinheiro: 0, estabulo: 0, irrigador: 0, adubo: 0, botas: 0, casa: 0 },
    gente: [{ job: 'roca', x: 5, y: 5, t: null, p: 0 }],
    animais: { galinha: 0, vaca: 0, ovelha: 0, porco: 0 }, prog: { galinha: 0, vaca: 0, ovelha: 0, porco: 0 },
    tachos: [], andar: 1, cava: 0,
    amigos: {}, presente: {}, par: null, salas: {},
    meta: 0, hist: [], turbo: 0, legado, geracao,
    st: { colh: 0, madeira: 0, presentes: 0, vendido: 0 },
    salvo: Date.now(),
  });

  M.dia = s => Math.floor(s.tempo / D.DIA);
  M.estacao = s => Math.floor(M.dia(s) / D.DIAS_ESTACAO) % 4;
  M.ano = s => Math.floor(M.dia(s) / (D.DIAS_ESTACAO * 4)) + 1;

  const coracoesDe = pts => { let h = 0, n = 10; while (h < 10 && pts >= n) { pts -= n; h++; n += 10; } return [h, h < 10 ? pts / n : 0]; };
  M.coracoes = (s, v) => coracoesDe(s.amigos[v] || 0);
  const amigo = (s, tipo) => {
    let b = 0;
    for (const v in D.VILA) if (D.VILA[v].bonus === tipo) b += M.coracoes(s, v)[0] * D.VILA[v].por * (s.par === v ? 2 : 1);
    return b;
  };
  M.bonusAmigo = amigo;
  M.sala = (s, k) => s.salas[k] === true;

  M.preco = (s, id) => {
    const it = D.ITENS[id];
    let m = (1 + amigo(s, 'venda')) * (1 + s.legado * .05) * (M.sala(s, 'cofre') ? 1.25 : 1);
    if (it.cat === 'animal' || it.cat === 'peixe' || it.cat === 'conserva') m *= 1 + amigo(s, it.cat);
    return it.preco * m;
  };
  M.fatorEstacao = (s, c) => {
    const e = D.CULTIVOS[c].est;
    return e < 0 || e === M.estacao(s) || M.sala(s, 'mural') ? 1 : .5;
  };
  M.velCresc = s => (1 + s.obras.adubo * .1) * (1 + amigo(s, 'cresc')) * (M.sala(s, 'despensa') ? 1.15 : 1) * (s.turbo > s.tempo ? 3 : 1);
  M.velTrab = (s, i) => (i ? .75 : 1) * (1 + amigo(s, 'trab')) * (1 + s.legado * .02);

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
    s.xp[k] += n;
    while (s.nv[k] < 30 && s.xp[k] >= M.xpPara(s.nv[k])) {
      s.xp[k] -= M.xpPara(s.nv[k]); s.nv[k]++;
      emit('nivel', { k, nv: s.nv[k] });
    }
  };

  /* ---- canteiros ---- */
  M.precisa = p => !p.c ? 'enxada' : p.g >= 1 ? 'foice' : !p.w ? 'regador' : null;
  M.melhor = s => {
    // conta também o trabalho da equipe: com muitos canteiros, plantas longas rendem mais
    const eq = Math.max(.75, s.gente.filter(w => w.job === 'roca').length * .8);
    const carga = s.canteiros.length * 5 / eq;
    let m = 'nabo', mv = 0;
    for (const k in D.CULTIVOS) {
      const c = D.CULTIVOS[k];
      if (c.nv > s.nv.cultivo || (c.semente && c.semente * 2 > s.g)) continue;
      const v = (M.preco(s, k) - c.semente) / Math.max(c.t / M.fatorEstacao(s, k) / M.velCresc(s) + 8, carga);
      if (v > mv) { mv = v; m = k; }
    }
    return m;
  };
  M.agir = (s, i) => {
    const p = s.canteiros[i], a = M.precisa(p);
    if (a === 'enxada') {
      let c = s.plantar === 'auto' ? M.melhor(s) : s.plantar;
      if (D.CULTIVOS[c].semente > s.g || D.CULTIVOS[c].nv > s.nv.cultivo) c = 'nabo';
      s.g -= D.CULTIVOS[c].semente;
      p.c = c; p.g = 0; p.w = false; p.h = false;
    } else if (a === 'regador') p.w = true;
    else if (a === 'foice') {
      const c = p.c, k = D.CULTIVOS[c];
      poe(s, c); s.st.colh++;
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

  const produz = (s, job, i) => {
    if (job === 'mata') {
      const n = 1 + (R() < .15 + s.nv.coleta * .03 ? 1 : 0);
      poe(s, 'madeira', n); s.st.madeira += n; xp(s, 'coleta', 2);
      emit('ganho', { w: i, id: 'madeira', n });
      if (R() < .1) {
        const r = R(), id = r < .12 + s.nv.coleta * .01 ? 'mel' : r < .5 ? 'cogumelo' : 'flor';
        poe(s, id); xp(s, 'coleta', 4); emit('ganho', { w: i, id, n: 1 });
      }
    } else if (job === 'mina') {
      xp(s, 'minerar', 2);
      if (s.andar < M.andarMax && ++s.cava >= golpes(s.andar)) { s.cava = 0; s.andar++; emit('andar', s.andar); }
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
      let r = R() * tot, id = l[0][0];
      for (const [k, f] of l) { r -= f.peso; if (r <= 0) { id = k; break; } }
      poe(s, id); xp(s, 'pesca', 5 + Math.sqrt(D.PEIXES[id].preco) * .5); emit('ganho', { w: i, id, n: 1 });
    }
  };
  M.tempoLonge = (s, job, i) => TLONGE[job] / (1 + .5 * s.ferr[FLONGE[job]]) / M.velTrab(s, i)
    / (job === 'mina' && M.sala(s, 'caldeira') ? 1.3 : 1) / (job === 'lago' && M.sala(s, 'aquario') ? 1.3 : 1);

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
      if (it.cat === 'material' || s.inv[k] <= s.reserva) continue;
      const n = s.inv[k] - s.reserva;
      tot += n * M.preco(s, k); s.inv[k] -= n;
    }
    tot = Math.round(tot);
    ganha(s, tot); s.st.vendido += tot; s.hoje = (s.hoje || 0) + tot;
    return tot;
  };
  M.entregar = (s, sala, soColheita) => {
    if (s.salas[sala] === true) return 0;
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
  const viraDia = s => {
    for (const k in D.SALAS) M.entregar(s, k, true);
    M.vender(s);
    const tot = s.hoje || 0; s.hoje = 0;
    s.hist.push(tot); if (s.hist.length > 7) s.hist.shift();
    s.chuva = R() < .2;
    s.presente = {};
    emit('dia', { tot });
  };

  /* ---- passo da simulação ---- */
  M.passo = (s, dt) => {
    const d0 = M.dia(s);
    s.tempo += dt;
    if (M.dia(s) !== d0) viraDia(s);
    const chove = s.chuva && M.estacao(s) !== 3, irr = s.obras.irrigador * 10, vc = M.velCresc(s);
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
    const va = M.sala(s, 'curral') ? 1.3 : 1;
    for (const k in D.ANIMAIS) {
      const n = s.animais[k]; if (!n) continue;
      s.prog[k] += dt * n * va / D.ANIMAIS[k].t;
      const q = Math.floor(s.prog[k]);
      if (q) { s.prog[k] -= q; poe(s, D.ANIMAIS[k].prod, q); emit('animal', { k, n: q }); }
    }
    for (const t of s.tachos) {
      if (!t.c) {
        let m = null;
        for (const k in D.CULTIVOS) if ((s.inv[k] || 0) > s.reserva && (!m || D.CULTIVOS[k].preco > D.CULTIVOS[m].preco)) m = k;
        if (!m) continue;
        s.inv[m]--; t.c = m; t.p = 0;
      }
      t.p += dt / D.T_TACHO;
      if (t.p >= 1) { poe(s, 'c_' + t.c); emit('tacho', t.c); t.c = null; t.p = 0; }
    }
    const m = D.METAS[s.meta];
    if (m) { const [a, b] = m.v(s); if (a >= b) { s.meta++; ganha(s, m.g); emit('meta', m); } }
  };

  M.ausente = (s, seg) => {
    const max = D.HORAS_AUSENTE[s.obras.casa] * 3600, t = Math.min(seg, max);
    const antes = { g: s.g, vida: s.vida, inv: { ...s.inv }, nv: { ...s.nv }, dia: M.dia(s) }, ev = M.ev;
    M.ev = null;
    for (let r = t; r > 0; r -= .5) M.passo(s, Math.min(.5, r));
    M.ev = ev;
    return { t, cheio: seg > max, g: s.vida - antes.vida, antes, dias: M.dia(s) - antes.dia };
  };

  /* ---- compras ---- */
  M.custo = (s, tipo, k) => {
    if (tipo === 'canteiro') return s.canteiros.length < D.MAX_CANTEIROS ? { g: Math.round(30 * Math.pow(1.19, s.canteiros.length - 6)) } : null;
    if (tipo === 'ferr') return D.CUSTO_FERR[s.ferr[k]] || null;
    if (tipo === 'obra') return D.OBRAS[k].custos[s.obras[k]] || null;
    if (tipo === 'ajudante') { const a = D.AJUDANTES[s.gente.length - 1]; return a ? { g: a.g } : null; }
    if (tipo === 'animal') { const a = D.ANIMAIS[k]; return s.obras[a.casa] && s.animais[k] < D.MAX_ANIMAL ? { g: Math.round(a.custo * Math.pow(1.35, s.animais[k])) } : null; }
    if (tipo === 'tacho') return s.tachos.length < D.MAX_TACHOS ? { g: Math.round(1200 * Math.pow(1.7, s.tachos.length)), madeira: 15 + s.tachos.length * 10, cobre: 3 + s.tachos.length } : null;
    return null;
  };
  M.comprar = (s, tipo, k) => {
    if (!paga(s, M.custo(s, tipo, k))) return false;
    if (tipo === 'canteiro') s.canteiros.push({ c: null, g: 0, w: false, h: false });
    if (tipo === 'ferr') s.ferr[k]++;
    if (tipo === 'obra') s.obras[k]++;
    if (tipo === 'ajudante') s.gente.push({ job: 'roca', x: 7, y: 6, t: null, p: 0 });
    if (tipo === 'animal') s.animais[k]++;
    if (tipo === 'tacho') s.tachos.push({ c: null, p: 0 });
    return true;
  };
  M.presentear = (s, v, id) => {
    if (s.presente[v] || M.tem(s, id) < 1 || M.coracoes(s, v)[0] >= 10) return false;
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
    return { ...n, ...o };
  };

  G.M = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
