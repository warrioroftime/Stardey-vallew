/* Interface: painel, cliques, som, salvamento e laço principal. */
(function () {
  const { D, M, A } = window, $ = q => document.querySelector(q), CH = 'vale-manso-1';
  let s, aba = 'plantio';

  /* ---- utilidades ---- */
  const nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }), nf1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  const num = n => { n = Math.floor(n); for (const [v, u] of [[1e12, ' tri'], [1e9, ' bi'], [1e6, ' mi']]) if (n >= v) return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(Math.floor(n / v * 100) / 100) + u; return nf.format(n); };
  const tempo = t => t < 60 ? Math.round(t) + ' s' : t < 3600 ? nf1.format(t / 60) + ' min' : Math.floor(t / 3600) + ' h ' + Math.floor(t % 3600 / 60) + ' min';
  const img = (id, alt = '') => `<img src="${A.url(id)}" alt="${alt}">`;
  const pct = x => Math.max(0, Math.min(100, x * 100)).toFixed(1) + '%';
  const barra = x => `<div class="barra"><i style="width:${pct(x)}"></i></div>`;

  // atualiza só o que mudou, para não perder cliques nem foco
  const morfa = (a, b) => {
    const x = [...a.childNodes], y = [...b.childNodes];
    y.forEach((n, i) => {
      const o = x[i];
      if (!o) return a.appendChild(n);
      if (o.nodeName !== n.nodeName) return a.replaceChild(n, o);
      if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
      for (const t of [...o.attributes]) if (!n.hasAttribute(t.name)) o.removeAttribute(t.name);
      for (const t of n.attributes) if (o.getAttribute(t.name) !== t.value) o.setAttribute(t.name, t.value);
      morfa(o, n);
    });
    for (let i = y.length; i < x.length; i++) x[i].remove();
  };
  const cacheH = {};
  const poe = (q, h) => { if (cacheH[q] === h) return; cacheH[q] = h; const t = document.createElement('template'); t.innerHTML = h; morfa($(q), t.content); };

  /* ---- som ---- */
  let ac;
  const bip = (notas, tipo = 'square', v = .025) => {
    if (s.mudo || !navigator.userActivation?.hasBeenActive || document.hidden) return;
    ac = ac || new AudioContext();
    notas.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .07; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .13); });
  };
  const aviso = txt => { const e = document.createElement('div'); e.className = 'aviso'; e.textContent = txt; const a = $('#avisos'); a.append(e); while (a.children.length > 3) a.firstChild.remove(); setTimeout(() => e.remove(), 4200); };

  const icone = n => n.bicho ? `<img src="${A.urlBicho(n.ic)}" alt="">` : img(n.ic);
  const subiu = (nv, l) => {
    if (document.hidden) return; document.querySelectorAll('.subiu').forEach(e => e.remove());
    const e = document.createElement('div'); e.className = 'aviso subiu';
    e.innerHTML = `<b>Fazenda no nível ${nv}!</b><span>${l.length ? 'Liberado agora' : `Agora cabem ${M.maxCanteiros(s)} canteiros`}</span>${l.length ? `<div>${l.map(n => `<i>${icone(n)}${n.nome}</i>`).join('')}</div>` : ''}`;
    $('#avisos').append(e); setTimeout(() => e.remove(), 8000);
  };
  const flutua = (x, y, h, txt, id, cor = '') => {
    const c = $('#flutua'); if (document.hidden || c.children.length > 24) return;
    const [a, b] = A.naTela(x, y, h), e = document.createElement('div'); e.className = 'voa ' + cor; e.style.left = a + 'px'; e.style.top = b + 'px';
    e.innerHTML = (id ? img(id) : '') + txt; c.append(e); setTimeout(() => e.remove(), 1400);
  };

  A.numero = (x, y, d) => flutua(x + Math.random() - .5, y, 1.6, num(Math.max(1, d)), null, 'dano');

  M.ev = (t, d) => {
    const faz = A.cena === 'fazenda';
    if (t === 'colheita') { if (!faz) return; const [x, y] = D.POS[d.i]; flutua(x, y, 1, d.q === 2 ? '+1 perfeito' : d.q ? '+1 ótimo' : '+1', d.c, d.q ? 'ouro' : ''); A.faisca(x, y, A.cor[d.c]); }
    else if (t === 'ganho') { const l = A.lugar(d.w); if (l) flutua(l[0], l[1], 1.9, '+' + d.n, d.id); if (D.MUSEU[d.id] && !s.museu[d.id] && s.inv[d.id] === 1) aviso(`Achado para o museu: ${D.ITENS[d.id].nome}`); }
    else if (t === 'animal') { if (faz) flutua(48 + Math.random() * 12, 35, 1, '+' + d.n, D.ANIMAIS[d.k].prod); }
    else if (t === 'golpe') { A.golpe(d.d); if (A.cena === 'mina') bip([180 + Math.random() * 60], 'square', .012); }
    else if (t === 'monstro') { if (d.chefe) aviso(`Guardião do andar ${s.andar}: ${D.MONSTROS[d.id].nome} gigante!`); }
    else if (t === 'morte') { if (A.cena === 'mina') A.faisca(23.5, 17, '#c868e8', 16); if (d.chefe) { aviso('Guardião derrotado! O caminho para baixo está livre'); bip([392, 523, 659, 784], 'triangle', .06); } }
    else if (t === 'desmaio') aviso('A equipe da mina desmaiou e vai descansar um pouco');
    else if (t === 'festa') { aviso(`Hoje é dia de ${D.FESTAS[d.k].nome}! Passe na praça da vila`); bip([659, 784, 988, 1319], 'triangle', .05); }
    else if (t === 'museu') { const q = D.PREMIOS_MUSEU.find(x => x[0] === d.n); aviso(q ? `${d.n} peças no museu! Prêmio: ${q[1]}` : `${D.ITENS[d.id].nome} agora está no museu`); bip([587, 740, 880]); }
    else if (t === 'fazenda') { const l = M.novidades(d); subiu(d, l); bip([523, 659, 784, 1047, 1319], 'triangle', .06); }
    else if (t === 'oficina') { if (faz) flutua(40.4, 34, 1.6, '+' + d.n, d.id); }
    else if (t === 'mel') { if (faz && s.obras.apiario) flutua(21.5, 32, 1.6, '+' + d, 'mel'); }
    else if (t === 'nivel') { if (d.nv % 5 === 0) aviso(`${{ cultivo: 'Cultivo', coleta: 'Coleta', minerar: 'Mineração', pesca: 'Pesca', combate: 'Combate' }[d.k]} subiu para o nível ${d.nv}`); }
    else if (t === 'dia') { if (d.tot > 0) { faz && flutua(34.9, 11.6, 1.6, '+' + num(d.tot), 'g', 'ouro'); bip([880, 1175], 'triangle', .05); } salva(); }
    else if (t === 'meta') { aviso(`Meta cumprida: ${d.txt}. +${num(d.g)} moedas`); bip([659, 784, 1047]); }
    else if (t === 'sala') { aviso(`${D.SALAS[d].nome} restaurada! ${D.SALAS[d].premio}`); bip([523, 659, 784, 1047], 'triangle', .06); }
  };

  /* ---- partes do painel ---- */
  const NOME_REC = { g: 'moedas' };
  const btCusto = (tipo, k, rot) => {
    const tr = M.travado(s, tipo, k); if (tr) return `<span class="cadeado">Nível ${tr}</span>`;
    const c = M.custo(s, tipo, k); if (!c) return '<small class="nota">No máximo</small>';
    const it = Object.keys(c).map(r => `<span class="${M.tem(s, r) < c[r] ? 'falta' : ''}">${img(r, NOME_REC[r] || D.ITENS[r].nome)}${num(c[r])}</span>`).join('');
    return `<button class="bt" data-a="comprar:${tipo}:${k || ''}" ${M.pode(s, c) ? '' : 'disabled'} aria-label="${rot}"><span class="custo">${it}</span></button>`;
  };
  const linha = (ic, nome, desc, bt) => `<div class="linha">${ic}<div><b>${nome}</b><small>${desc}</small></div>${bt}</div>`;
  const nivel = (k, nome) => `<div><span>${nome}<b>${s.nv[k]}</b></span>${barra(s.nv[k] >= 30 ? 1 : s.xp[k] / M.xpPara(s.nv[k]))}</div>`;

  const FONTE = { graos: 'vem com a colheita', feno: 'vem com a colheita', milho: 'plante milho', cenoura: 'plante cenoura', capim: 'mande alguém à mata', erva: 'mande alguém à mata', bolota: 'mande alguém à mata' };
  const ABAS = {
    plantio: ['Plantio', 'canteiro', () => {
      const melhor = M.melhor(s), vc = M.velCresc(s);
      let h = `<h2>O que plantar</h2><p>A equipe planta sua escolha. Fora da estação, a planta cresce na metade da velocidade.</p><div class="sementes">
        <button data-a="plantar:auto" aria-pressed="${s.plantar === 'auto'}">${img(melhor)}<b>Automático</b><span>varia entre as que mais rendem</span></button>`;
      for (const k in D.CULTIVOS) {
        const c = D.CULTIVOS[k], ok = c.nv <= s.fz.nv, f = M.fatorEstacao(s, k);
        h += ok ? `<button data-a="plantar:${k}" aria-pressed="${s.plantar === k}">${img(k)}<b>${c.nome}</b><span>vende a ${num(M.preco(s, k))}</span><span>semente ${M.semente(s, k) || 'grátis'}</span><span class="${f === 1 ? 'bom' : ''}">${tempo(c.t / f / vc)}${c.est >= 0 ? ', ' + D.ESTACOES[c.est].toLowerCase() : ''}</span></button>`
          : `<button disabled>${img(k)}<b>Nível ${c.nv}</b></button>`;
      }
      h += `</div><h2>Terreno</h2>` + linha(img('canteiro'), `Canteiros: ${s.canteiros.length}`, s.canteiros.length >= M.maxCanteiros(s) && s.fz.nv < D.NV_MAX ? 'Suba de nível para abrir mais terra' : `Neste nível cabem ${M.maxCanteiros(s)}. Clique neles na fazenda para ajudar.`, s.canteiros.length >= M.maxCanteiros(s) && s.canteiros.length < D.MAX_CANTEIROS && s.fz.nv < D.NV_MAX ? `<span class="cadeado">Nível ${s.fz.nv + 1}</span>` : btCusto('canteiro', '', 'Comprar canteiro'));
      return h;
    }],
    construir: ['Construir', 'madeira', () => {
      const ob = Object.keys(D.OBRAS), nome = k => D.OBRAS[k].nome + (s.obras[k] && D.OBRAS[k].custos.length > 1 ? ' ' + s.obras[k] : ''), ln = k => linha(img(k), nome(k), D.OBRAS[k].faz, btCusto('obra', k, 'Construir ' + D.OBRAS[k].nome));
      const novas = ob.filter(k => !s.obras[k] && M.abre(s, k)), mais = ob.filter(k => s.obras[k] && s.obras[k] < D.OBRAS[k].custos.length), depois = ob.filter(k => !M.abre(s, k) && !s.obras[k]).sort((a, b) => D.LIBERA[a] - D.LIBERA[b]);
      let h = `<h2>Construir</h2>${novas.length ? '<p>O terreno de cada obra está marcado no mapa.</p>' + novas.map(ln).join('') : `<p>${depois.length ? `A próxima construção chega no nível ${D.LIBERA[depois[0]]}.` : 'Tudo construído.'}</p>`}`;
      if (mais.length) h += '<h2>Melhorar</h2>' + mais.map(ln).join('');
      const en = Object.keys(D.ENFEITES), le = en.filter(k => s.fz.nv >= D.ENFEITES[k].nv && !s.enf[k]), pe = en.filter(k => s.fz.nv < D.ENFEITES[k].nv && !s.enf[k]), tem = en.filter(k => s.enf[k]);
      h += `<h2>Enfeites: ${tem.length} de ${en.length}</h2><p>Deixam a fazenda bonita, e cada um dá +1% em todas as vendas.</p>` + le.map(k => linha(img(k), D.ENFEITES[k].nome, 'Aparece no mapa na hora', btCusto('enf', k, 'Comprar ' + D.ENFEITES[k].nome))).join('');
      const fut = [...depois.map(k => [D.LIBERA[k], k, D.OBRAS[k].nome]), ...pe.map(k => [D.ENFEITES[k].nv, k, D.ENFEITES[k].nome])].sort((a, b) => a[0] - b[0]);
      if (fut.length) h += '<h2>Mais adiante</h2><div class="bau">' + fut.map(([n, k, t]) => `<div class="oculto">${img(k)}<b>Nível ${n}</b>${t}</div>`).join('') + '</div>';
      return h;
    }],
    equipe: ['Equipe', 'gente', () => {
      const ic = { roca: 'enxada', mata: 'machado', mina: 'picareta', lago: 'vara' };
      let h = `<h2>Quem faz o quê</h2><p>Mata dá madeira, lago dá peixe, mina dá minério e monstros. A cada 10 andares há um guardião.</p>`;
      s.gente.forEach((w, i) => {
        const est = w.job === 'roca' ? 'Planta, rega e colhe' : w.job === 'mina' ? s.desmaio > s.tempo ? 'Descansando do desmaio' : s.luta ? `Lutando: ${D.MONSTROS[s.luta.id].nome}` : `Andar ${s.andar} de ${M.andarMax}` : 'Um ganho a cada ' + nf1.format(M.tempoLonge(s, w.job, i)) + ' s';
        h += `<div class="linha"><img class="rt" src="${A.trabalhador(i)}" alt=""><div><b>${i ? D.AJUDANTES[i - 1].nome : 'Você'}</b><small>${est}</small></div><span></span><div class="jobs">` +
          Object.keys(D.TRABALHOS).map(j => M.podeJob(s, j) ? `<button data-a="job:${i}:${j}" aria-pressed="${w.job === j}">${img(ic[j])}${D.TRABALHOS[j]}</button>` : `<button disabled title="${j === 'lago' ? 'Construa o píer' : 'Abra a mina'}">${img(ic[j])}${j === 'lago' ? 'Sem píer' : 'Fechada'}</button>`).join('') + '</div></div>';
      });
      const a = D.AJUDANTES[s.gente.length - 1];
      if (a) h += linha(`<img class="rt" src="${A.trabalhador(s.gente.length)}" alt="">`, `Contratar ${a.nome}`, 'Trabalha sem parar, a 75% da sua velocidade', btCusto('ajudante', '', 'Contratar ' + a.nome));
      h += `<h2>Habilidades</h2><div class="niveis">${nivel('cultivo', 'Cultivo')}${nivel('coleta', 'Coleta')}${nivel('minerar', 'Mineração')}${nivel('pesca', 'Pesca')}${nivel('combate', 'Combate')}</div><h2>Ferramentas</h2>`;
      for (const k in D.FERRAMENTAS) h += linha(img(k), `${D.FERRAMENTAS[k].nome} ${D.NIVEIS_FERR[s.ferr[k]].replace(/^[SE]/, x => x.toLowerCase())}`, D.FERRAMENTAS[k].faz, btCusto('ferr', k, 'Melhorar ' + D.FERRAMENTAS[k].nome));
      return h;
    }],
    criacao: ['Criação', 'ovo', () => {
      let h = '<h2>Animais</h2><p>Produzem sozinhos o ano todo. Com comida no cocho, rendem em dobro.</p>';
      for (const k of ['galinheiro', 'estabulo']) if (!s.obras[k] && (k === 'galinheiro' || s.obras.galinheiro)) h += linha(img(k), D.OBRAS[k].nome, D.OBRAS[k].faz, btCusto('obra', k, 'Construir ' + D.OBRAS[k].nome));
      for (const k in D.ANIMAIS) {
        const a = D.ANIMAIS[k]; if (!s.obras[a.casa]) continue;
        const n = s.animais[k];
        h += linha(`<img src="${A.urlBicho(k)}" alt="">`, `${a.pl}: ${n}`, `${D.ITENS[a.prod].nome} a cada ${tempo(a.t / (M.sala(s, 'curral') ? 1.3 : 1) / (n && s.inv[a.come] > 0 ? 2 : 1))}, vende a ${num(M.preco(s, a.prod))}<span class="cocho ${n && !(s.inv[a.come] > 0) ? 'falta' : ''}">${img(a.come)}${D.ITENS[a.come].nome}: ${num(M.tem(s, a.come))}${n && !(s.inv[a.come] > 0) ? `, falta: ${FONTE[a.come]}` : ''}</span>`, btCusto('animal', k, 'Comprar ' + a.nome));
      }
      if (s.obras.oficina) { h += `<h2>Oficina ${s.obras.oficina}</h2><p>Faz ${s.obras.oficina * 2} produtos a cada ${D.T_OFICINA} s, começando pelos mais caros. Valem 2,2 vezes mais.</p><div class="bau">` + Object.keys(D.ARTESANAL).filter(k => Object.keys(D.ANIMAIS).some(a => D.ANIMAIS[a].prod === k && s.animais[a])).map(k => { const f = D.ARTESANAL[k][0]; return `<div>${img(f)}<b>${num(M.tem(s, f))}</b>${D.ITENS[f].nome}</div>`; }).join('') + '</div>'; }
      if (s.fz.nv >= D.PETS.laranja.nv) {
        h += `<h2>Bichos de estimação</h2><p>Cada cão deixa a equipe 2% mais rápida. Cada gato faz as plantas crescerem 2% mais rápido.</p>`;
        for (const k in D.PETS) h += linha(img('pet_' + k), D.PETS[k].nome, s.pets[k] ? 'Mora com você' : D.PETS[k].gato ? '+2% de crescimento' : '+2% de velocidade', s.pets[k] ? '<span class="cadeado">Seu</span>' : btCusto('pet', k, 'Adotar ' + D.PETS[k].nome));
      }
      if (M.abre(s, 'tacho') || s.tachos.length) h += `<h2>Tachos de conserva</h2><p>Pegam sozinhos a colheita mais cara do baú e a vendem por 2,2 vezes o preço. Cada conserva leva ${D.T_TACHO} s.</p>`;
      if (M.abre(s, 'tacho') || s.tachos.length) h += linha(img('conserva'), `Tachos: ${s.tachos.length}`, `${s.tachos.filter(t => t.c).length} cozinhando agora`, btCusto('tacho', '', 'Comprar tacho'));
      if (s.tachos.length) h += '<div class="bau">' + s.tachos.map(t => `<div>${t.c ? img('c_' + t.c) : img('conserva').replace('<img', '<img style="opacity:.3"')}${t.c ? barra(t.p) .replace('class="barra"', 'class="barra" style="width:80%"') : 'vazio'}</div>`).join('') + '</div>';
      return h;
    }],
    vila: ['Vila', 'coracao', () => {
      let h = '<h2>Moradores</h2><p>Um presente por dia para cada um. Cada coração aumenta o bônus da pessoa.</p>';
      for (const v in D.VILA) {
        const p = D.VILA[v], [c, r] = M.coracoes(s, v), b = c * p.por * (s.par === v ? 2 : 1);
        h += `<div class="vizinho"><img class="rt" src="${A.retrato(v, p.cor)}" alt=""><div><b>${p.nome}</b> <span class="nota" style="display:inline">${p.papel}${s.par === v ? ', casou com você' : ''}</span>
          <div class="cor" role="img" aria-label="${c} de 10 corações">${Array.from({ length: 10 }, (_, i) => `<img src="${A.url(i < c ? 'coracao' : 'vazio')}" alt="">`).join('')}</div>
          <small class="nota">+${nf1.format(b * 100)}% em ${p.txt}${c < 10 ? `, ${Math.round(r * 100)}% até o próximo coração` : ''}</small><div class="presentes">`;
        if (c < 10) h += s.presente[v] ? '<small class="nota">Já ganhou presente hoje</small>' : p.ama.map(id => `<button class="bt cl" data-a="presente:${v}:${id}" ${M.tem(s, id) ? '' : 'disabled'}>${img(id)}${id === 'conserva' ? 'Conserva' : D.ITENS[id].nome} (${M.tem(s, id)})</button>`).join('');
        else if (p.casa && !s.par) h += `<button class="bt verm" data-a="casar:${v}" ${s.g >= D.CUSTO_CASAMENTO ? '' : 'disabled'}>Casar por ${num(D.CUSTO_CASAMENTO)}</button><small class="nota">Dobra o bônus de ${p.nome}</small>`;
        h += '</div></div></div>';
      }
      if (!M.abre(s, 'salas')) return h + `<h2>Casa do Vale</h2><p>O velho centro da vila está em ruínas. Dá para restaurar a partir do nível ${D.LIBERA.salas}.</p>`;
      h += '<h2>Casa do Vale</h2><p>O velho centro da vila está em ruínas. Colheitas, peixes e produtos vão sozinhos no fim do dia; minérios, só quando você entregar.</p>';
      for (const k in D.SALAS) {
        const r = D.SALAS[k], d = s.salas[k];
        if (d === true) { h += `<div class="sala ok"><b>${r.nome} restaurada</b><small class="nota">${r.premio}</small></div>`; continue; }
        const da = Object.keys(r.pede).some(i => (d?.[i] || 0) < r.pede[i] && M.tem(s, i));
        h += `<div class="sala"><b>${r.nome}</b><small class="nota">Prêmio: ${r.premio}</small><div class="pede">${Object.keys(r.pede).map(i => `<span title="${D.ITENS[i].nome}">${img(i, D.ITENS[i].nome)}${d?.[i] || 0}/${r.pede[i]}</span>`).join('')}<button class="bt cl" data-a="entregar:${k}" ${da ? '' : 'disabled'}>Entregar</button></div></div>`;
      }
      return h;
    }],
    cozinha: ['Cozinha', 'panela', () => {
      const p = s.prato && s.prato.ate > s.tempo ? s.prato : null;
      let h = `<h2>Prato do dia</h2>` + (p ? linha(img('p_' + p.id), D.PRATOS[p.id].nome, `+${Math.round(D.PRATOS[p.id].v * 100)}% em ${D.EFEITO[D.PRATOS[p.id].ef]} por mais ${tempo(p.ate - s.tempo)}`, '') : '<p>A mesa está vazia. Um prato dá bônus para toda a equipe por 5 dias.</p>');
      h += '<h2>Receitas</h2><p>Vale um prato por vez. Marque "Repetir" para cozinhar de novo sempre que houver ingredientes.</p>';
      for (const k in D.PRATOS) {
        const q = D.PRATOS[k]; if (q.nv > s.fz.nv) { h += `<div class="linha apagada">${img('p_' + k)}<div><b>Nível ${q.nv}</b><small>${q.nome}</small></div><span></span></div>`; continue; }
        h += `<div class="linha">${img('p_' + k)}<div><b>${q.nome}</b><small>+${Math.round(q.v * 100)}% em ${D.EFEITO[q.ef]}</small><span class="ingr">${Object.keys(q.pede).map(i => `<span class="${M.tem(s, i) < q.pede[i] ? 'falta' : ''}" title="${D.ITENS[i].nome}">${img(i, D.ITENS[i].nome)}${M.tem(s, i)}/${q.pede[i]}</span>`).join('')}</span></div><div class="pilha"><button class="bt" data-a="cozinhar:${k}" ${M.pode(s, q.pede) ? '' : 'disabled'}>Cozinhar</button><button class="bt cl" data-a="repetir:${k}" aria-pressed="${s.autoPrato === k}">Repetir</button></div></div>`;
      }
      return h;
    }],
    museu: ['Museu', 'museu', () => {
      const n = Object.keys(s.museu).length, tot = Object.keys(D.MUSEU).length, da = Object.keys(D.MUSEU).filter(k => !s.museu[k] && s.inv[k] > 0);
      const grupo = (t, f) => `<h2>${t}</h2><div class="bau">` + Object.keys(D.MUSEU).filter(f).map(k => s.museu[k] ? `<div>${img(k)}${D.ITENS[k].nome}</div>` : `<div class="${s.inv[k] > 0 ? 'novo' : 'oculto'}">${img(k)}${s.inv[k] > 0 ? 'Para doar' : { mata: 'Na mata', lago: 'No lago', mina: 'Andar ' + D.MUSEU[k][2] + '+' }[D.MUSEU[k][1]]}</div>`).join('') + '</div>';
      return `<h2>Acervo: ${n} de ${tot}</h2><p>Cada peça doada dá +1% em todas as vendas. A equipe acha as peças na mata, no lago e na mina.</p>${barra(n / tot)}<button class="bt" style="margin:12px 0" data-a="doar" ${da.length ? '' : 'disabled'}>${da.length ? `Doar ${da.length} ${da.length > 1 ? 'peças' : 'peça'}` : 'Nada para doar'}</button>
        ${D.PREMIOS_MUSEU.map(([q, t]) => `<small class="nota ${n >= q ? 'ok' : ''}">${q} peças: ${t}${n >= q ? ' (recebido)' : ''}</small>`).join('')}${grupo('Artefatos', k => D.MUSEU[k][1] !== 'mina')}${grupo('Minerais', k => D.MUSEU[k][1] === 'mina')}`;
    }],
    bau: ['Baú', 'bau', () => {
      const ids = Object.keys(D.ITENS).filter(k => s.inv[k] > 0), v = ids.filter(k => !['material', 'racao'].includes(D.ITENS[k].cat)), m = ids.filter(k => D.ITENS[k].cat === 'material'), rc = ids.filter(k => D.ITENS[k].cat === 'racao');
      const tot = v.reduce((a, k) => a + Math.max(0, s.inv[k] - M.guarda(s, k)) * M.preco(s, k), 0) + s.bonus;
      const g = l => l.length ? '<div class="bau">' + l.map(k => `<div>${img(k)}<b>${num(s.inv[k])}</b>${D.ITENS[k].nome}</div>`).join('') + '</div>' : '<p>Nada por aqui ainda.</p>';
      return `<h2>Para vender</h2><p>Tudo é vendido no fim do dia, menos a reserva, que serve para presentes.</p>
        <div class="seg">Guardar de cada: ${[0, 2, 5, 20].map(n => `<button class="bt cl" data-a="reserva:${n}" aria-pressed="${s.reserva === n}">${n}</button>`).join('')}</div>
        <button class="bt" data-a="vender" ${tot >= 1 ? '' : 'disabled'} style="margin-bottom:12px">Vender agora por ${num(tot)}</button>${g(v)}<h2>Materiais</h2><p>Nunca são vendidos. Servem para obras, ferramentas e entregas.</p>${g(m)}${rc.length ? '<h2>Comida dos animais</h2>' + g(rc) : ''}`;
    }],
    legado: ['Legado', 'carta', () => {
      const n = M.legadoGanho(s), prox = Math.max(3, n + 1) ** 2 * 100000;
      return `<h2>Geração ${s.geracao}</h2><p>Passe a fazenda para quem vem depois. A fazenda volta ao nível 1, mas as sementes ancestrais ficam na família para sempre.</p>
        <p>Cada semente: +5% em todas as vendas e +2% na velocidade da equipe.</p>
        ${linha(img('carta'), `${s.legado} sementes ancestrais`, `+${s.legado * 5}% nas vendas, +${s.legado * 2}% de velocidade`, '')}
        <h2>Ao passar agora</h2><div class="grande">+${n}</div><p>Ganho nesta geração: ${num(s.vida)}. ${n < 3 ? 'Libera' : 'Próxima semente'} em ${num(prox)}.</p>${barra(s.vida / prox)}
        <button class="bt verm" style="margin-top:14px" data-a="legado" ${M.podeLegado(s) ? '' : 'disabled'}>Passar a fazenda</button>`;
    }],
  };

  const pinta = () => {
    const dia = M.dia(s), e = M.estacao(s), f = (s.tempo % D.DIA) / D.DIA, min = Math.floor((6 * 60 + f * 20 * 60) / 10) * 10, hh = Math.floor(min / 60) % 24;
    const clima = s.chuva ? (e === 3 ? 'Neve' : 'Chuva, rega tudo sozinha') : 'Céu limpo';
    poe('#topo', `<div class="g">${img('g', 'Moedas')}<span>${num(s.g)}</span></div><button class="nv" data-a="niveis" aria-label="Nível ${s.fz.nv}. Ver o que cada nível libera"><b>Nível ${s.fz.nv}</b>${barra(s.fz.nv >= D.NV_MAX ? 1 : s.fz.xp / M.xpFazenda(s.fz.nv))}</button><div class="rel">${D.ESTACOES[e]}, dia ${dia % D.DIAS_ESTACAO + 1}, ${String(hh).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}<small class="${s.turbo > s.tempo ? 'turbo' : ''}">${s.turbo > s.tempo ? 'Crescimento 3 vezes mais rápido: ' + Math.ceil(s.turbo - s.tempo) + ' s' : `Ano ${M.ano(s)}. ${clima}`}</small></div><button data-a="som" aria-pressed="${!s.mudo}">Som<span> ${s.mudo ? 'desligado' : 'ligado'}</span></button><button data-a="opcoes">Opções</button>`);
    const m = D.METAS[s.meta]; let mt = '<div class="meta"><b>Todas as metas cumpridas</b>O vale é seu.</div>';
    if (m) { const [a, b] = m.v(s); mt = `<div class="meta"><b>${m.txt}</b>${num(Math.min(a, b))} de ${num(b)}, prêmio de ${num(m.g)} moedas${barra(a / b)}</div>`; }
    const mx = Math.max(1, ...s.hist);
    poe('#base', mt + `<div class="dias">${s.hist.map(v => `<i style="height:${pct(v / mx)}" title="${num(v)}"></i>`).join('')}<span>${s.hist.length ? num(M.media(s)) + ' por dia' : 'A primeira venda é no fim do dia'}</span></div>`);
    const cn = { fazenda: ['Fazenda', 'casa'], vila: ['Vila', 'coracao'], mina: ['Mina', 'picareta'] };
    const fe = { vila: !M.abre(s, 'vila') && `Vila: nível ${D.LIBERA.vila}`, mina: !s.obras.mina && (M.abre(s, 'mina') ? 'Mina: abra a entrada' : `Mina: nível ${D.LIBERA.mina}`) };
    if (fe[A.cena]) ACOES.cena('fazenda');
    poe('#cenas', Object.keys(cn).map(k => fe[k] ? `<button disabled>${img(cn[k][1])}${fe[k]}</button>` : `<button data-a="cena:${k}" aria-pressed="${A.cena === k}">${img(cn[k][1])}${cn[k][0]}</button>`).join('') + (A.cena === 'mina' ? '' : `<button class="mini" data-a="zoom:-1" aria-label="Ver mais perto">+</button><button class="mini" data-a="zoom:1" aria-label="Ver mais longe">−</button>`) + (s.festa ? `<button class="festa" data-a="festa">${img('estrela')}${D.FESTAS[s.festa.k].nome}</button>` : ''));
    const vm = M.vidaMax(s), des = s.desmaio > s.tempo;
    poe('#luta', A.cena !== 'mina' ? '' : `<div><b>Andar ${s.andar}: ${D.TEMAS.filter(q => q[0] <= s.andar).pop()[1]}</b>${s.gente.some(w => w.job === 'mina') ? (des ? 'Descansando, volta em ' + Math.ceil(s.desmaio - s.tempo) + ' s' : `Vida ${Math.ceil(s.hp)} de ${vm}`) : 'Ninguém na mina. Mande alguém pela aba Equipe.'}<div class="barra vida"><i style="width:${pct(s.hp / vm)}"></i></div>${s.luta ? `<span>${s.luta.chefe ? 'Guardião: ' : ''}${D.MONSTROS[s.luta.id].nome}, ${Math.ceil(s.luta.hp)} de vida</span>` : `<span>${Math.max(0, Math.ceil(M.golpes(s.andar) - s.cava))} golpes até a escada</span>`}</div>`);
    if (A.fala) fala();
    const ve = { equipe: M.abre(s, 'mata'), criacao: M.abre(s, 'galinheiro'), vila: M.abre(s, 'vila'), cozinha: s.obras.cozinha, museu: M.abre(s, 'museu'), legado: M.abre(s, 'legado') || M.podeLegado(s) }, at = Object.keys(ABAS).filter(k => !(k in ve) || ve[k]);
    if (!at.includes(aba)) aba = 'plantio';
    poe('#abas', at.map(k => `<button role="tab" data-a="aba:${k}" aria-selected="${aba === k}">${img(ABAS[k][1])}${ABAS[k][0]}</button>`).join(''));
    poe('#conteudo', ABAS[aba][2]());
  };

  /* ---- janelas ---- */
  const abre = h => { const j = $('#janela'); j.innerHTML = h; if (!j.open) j.showModal(); };
  const confirma = (tit, txt, bt, acao) => abre(`<h2>${tit}</h2><p>${txt}</p><div class="acoes"><button class="bt verm" data-a="${acao}">${bt}</button><button class="bt cl" data-a="fechar">Cancelar</button></div>`);
  const volta = r => {
    const it = Object.keys(D.ITENS).filter(k => D.ITENS[k].cat === 'material' && (s.inv[k] || 0) > (r.antes.inv[k] || 0));
    const sb = s.fz.nv - r.antes.fz;
    abre(`<h2>Enquanto você esteve fora</h2>${sb > 0 ? `<p><b>A fazenda subiu ${sb} ${sb > 1 ? 'níveis' : 'nível'} e está no nível ${s.fz.nv}.</b></p>` : ''}<p>A equipe trabalhou por ${tempo(r.t)}, o que deu ${r.dias} dias na fazenda.${r.cheio ? ' Reforme a casa para render por mais tempo.' : ''}</p>
      <div class="grande" style="display:flex;gap:10px;align-items:center"><img src="${A.url('g')}" alt="" width="40">+${num(r.g)}</div>
      ${it.length ? '<div class="bau">' + it.map(k => `<div>${img(k)}<b>+${num(s.inv[k] - (r.antes.inv[k] || 0))}</b>${D.ITENS[k].nome}</div>`).join('') + '</div>' : ''}<div class="acoes"><button class="bt" data-a="fechar">Voltar à roça</button></div>`);
  };

  /* ---- conversa ---- */
  let frase = '';
  const conversa = v => { const h = M.coracoes(s, v)[0], l = [...D.FALAS[v]]; if (h >= 5) l.push(D.FALA_AMIGO); if (s.par === v) l.push(D.FALA_PAR, D.FALA_PAR); if (s.festa) l.push(D.FESTAS[s.festa.k].txt); let n; do n = l[Math.floor(Math.random() * l.length)]; while (n === frase && l.length > 1); frase = n; A.fala = v; bip([330, 392], 'triangle', .04); fala(); };
  const fala = () => {
    const v = A.fala; $('#palco').classList.toggle('conversando', !!v && A.cena === 'vila'); if (!v || A.cena !== 'vila') { A.fala = null; poe('#fala', ''); return; }
    const p = D.VILA[v], c = M.coracoes(s, v)[0];
    poe('#fala', `<div class="caixa"><div class="txt"><p>${frase}</p><div class="presentes">${c >= 10 ? (p.casa && !s.par ? `<button class="bt verm" data-a="casar:${v}" ${s.g >= D.CUSTO_CASAMENTO ? '' : 'disabled'}>Pedir em casamento (${num(D.CUSTO_CASAMENTO)})</button>` : '') : s.presente[v] ? '<small class="nota">Já ganhou presente hoje</small>' : p.ama.map(id => `<button class="bt cl" data-a="presente:${v}:${id}" ${M.tem(s, id) ? '' : 'disabled'}>${img(id)}Dar ${id === 'conserva' ? 'conserva' : D.ITENS[id].nome.toLowerCase()} (${M.tem(s, id)})</button>`).join('')}<button class="bt cl" data-a="falar:${v}">Conversar</button><button class="bt cl" data-a="calar">Tchau</button></div></div><div class="quem"><img src="${A.retrato(v, p.cor)}" alt=""><b>${p.nome}</b><span class="cor" role="img" aria-label="${c} de 10 corações">${Array.from({ length: 10 }, (_, i) => `<img src="${A.url(i < c ? 'coracao' : 'vazio')}" alt="">`).join('')}</span></div></div>`);
  };
  const LUGAR = { centro: ['vila', 'Casa do Vale'], armazem: ['plantio', 'Armazém da Dora'], taberna: ['cozinha', 'Taberna'], ferraria: ['equipe', 'Ferraria do Bento'], museu: ['museu', 'Museu do Anselmo'], clinica: ['equipe', 'Clínica da Íris'], casav1: ['vila', 'Casa do Tião e da Céu'], casav2: ['vila', 'Casa da Zulmira, do Otto e do Téo'], casa: ['construir', 'Sua casa'], lote: ['construir', 'Terreno marcado para obra'], criacao: ['criacao', 'Seus animais'], cozinha: ['cozinha', 'Cozinha'] };
  const visita = k => { if (k === 'mina' && !s.obras.mina) { if (M.abre(s, 'mina')) ACOES.aba('construir'); return aviso(M.abre(s, 'mina') ? 'Pedras fecham a entrada. Abra a mina pela aba Construir' : `Pedras fecham a entrada. Dá para abrir no nível ${D.LIBERA.mina}`); } if (k === 'mina' || k === 'vila') return ACOES.cena(k); const l = LUGAR[k]; if (!l) return; ACOES.aba(l[0]); aviso(l[1]); if (k === 'centro') { pinta(); [...document.querySelectorAll('#conteudo h2')].find(h => h.textContent === 'Casa do Vale')?.scrollIntoView(); } };

  const ACOES = {
    niveis: () => {
      const f = s.fz, falta = Math.ceil(M.xpFazenda(f.nv) - f.xp); let h = `<h2>Fazenda no nível ${f.nv}</h2><p>${f.nv < D.NV_MAX ? `Faltam ${num(falta)} de experiência para o nível ${f.nv + 1}. ` : 'Nível máximo. '}Colher, juntar madeira, pescar, minerar, cuidar dos animais, construir e cumprir metas dão experiência.</p><div class="escada">`;
      for (let n = 1; n <= D.NV_MAX; n++) { const l = M.novidades(n); if (!l.length) continue; h += `<div class="${n <= f.nv ? 'ja' : n === f.nv + 1 ? 'prox' : ''}"><b>${n}</b><span>${l.map(q => `<i>${icone(q)}${q.nome}</i>`).join('')}</span></div>`; }
      abre(h + '</div><div class="acoes"><button class="bt" data-a="fechar">Voltar à fazenda</button></div>'); const p = $('#janela .prox'); if (p) p.scrollIntoView({ block: 'center' }); },
    zoom: d => { A.zoom(d === '1' ? 1.2 : .8); }, centra: () => A.centra(),
    cena: k => { A.cena = k; A.fala = null; A.foco = -1; $('#flutua').replaceChildren(); fala(); },
    falar: v => conversa(v), calar: () => { A.fala = null; fala(); },
    cozinhar: k => { if (M.cozinhar(s, k)) { aviso(`${D.PRATOS[k].nome} na mesa!`); bip([523, 587, 659]); } },
    repetir: k => { s.autoPrato = s.autoPrato === k ? null : k; },
    doar: () => { for (const k in D.MUSEU) M.doar(s, k); },
    festa: () => { const f = s.festa; if (!f) return; ACOES.cena('vila'); abre(`<h2>${D.FESTAS[f.k].nome}</h2><p>${D.FESTAS[f.k].txt}</p>${f.foi ? `<p>Você já participou hoje. Todas as vendas rendem 20% a mais até o fim do dia.</p>` : `<p>Leve seu melhor produto para o concurso: ${M.melhorItem(s) ? D.ITENS[M.melhorItem(s)].nome.toLowerCase() : 'nada no baú ainda'}. Participar também aproxima você de todos os moradores.</p>`}<div class="acoes">${f.foi ? '' : '<button class="bt" data-a="concurso">Participar do concurso</button>'}<button class="bt cl" data-a="fechar">Passear pela praça</button></div>`); },
    concurso: () => { const x = M.festejar(s); if (!x) return fecha(); bip([523, 659, 784, 1047], 'triangle', .06); abre(`<h2>${['', 'Primeiro lugar!', 'Segundo lugar!', 'Terceiro lugar!', 'Valeu a participação'][x.lugar]}</h2><p>${x.it ? `Os jurados provaram: ${D.ITENS[x.it].nome.toLowerCase()}.` : 'Você foi de mãos vazias, mas todo mundo gostou de ver você.'}</p><div class="grande" style="display:flex;gap:10px;align-items:center"><img src="${A.url('g')}" alt="" width="44">+${num(x.g)}</div><div class="acoes"><button class="bt" data-a="fechar">Aproveitar a festa</button></div>`); },
    aba: k => { aba = k; $('#conteudo').scrollTop = 0; },
    plantar: k => { s.plantar = k; },
    comprar: (t, k) => { if (M.comprar(s, t, k)) { bip([440, 660]); salva(); if (t === 'obra' && s.obras[k] === 1) aviso(`${D.OBRAS[k].nome}: pronto!`); if (t === 'pet') aviso(`${D.PETS[k].nome} agora mora na fazenda!`); if (t === 'enf') aviso(`${D.ENFEITES[k].nome}: +1% nas vendas`); } },
    job: (i, j) => { const w = s.gente[i]; if (w.job !== j) { w.job = j; w.t = null; w.p = 0; } },
    presente: (v, id) => { const a = M.coracoes(s, v)[0]; if (M.presentear(s, v, id)) { bip([784, 988], 'triangle', .05); const b = M.coracoes(s, v)[0]; if (b > a) aviso(`${D.VILA[v].nome} agora tem ${b} ${b > 1 ? 'corações' : 'coração'} por você`); } },
    casar: v => { if (M.casar(s, v)) { frase = D.FALA_PAR; aviso(`Você e ${D.VILA[v].nome} se casaram!`); bip([523, 659, 784, 1047, 1319], 'triangle', .06); } },
    entregar: k => { if (M.entregar(s, k)) bip([587, 784]); },
    reserva: n => { s.reserva = +n; },
    vender: () => { const t = M.vender(s); A.cena === 'fazenda' && flutua(34.9, 11.6, 1.6, '+' + num(t), 'g', 'ouro'); bip([880, 1175], 'triangle', .05); },
    som: () => { s.mudo = !s.mudo; bip([660]); },
    legado: () => confirma('Passar a fazenda?', `Você ganha ${M.legadoGanho(s)} sementes ancestrais. Moedas, terreno, animais, equipe, amizades e a Casa do Vale recomeçam do zero.`, 'Passar a fazenda', 'legadosim'),
    legadosim: () => { if (M.podeLegado(s)) s = M.passarGeracao(s); salva(); fecha(); aba = 'plantio'; aviso(`Começa a geração ${s.geracao}`); },
    opcoes: () => { salva(); abre(`<h2>Opções</h2><p>O jogo salva sozinho neste navegador. Copie o código abaixo para guardar ou levar a outro computador, ou cole um código e carregue.</p><textarea id="cod" aria-label="Código do jogo salvo" spellcheck="false"></textarea><div class="acoes"><button class="bt cl" data-a="som">Ligar ou desligar o som</button><button class="bt" data-a="importar">Carregar código</button><button class="bt verm" data-a="apagar">Apagar tudo</button><button class="bt cl" data-a="fechar">Fechar</button></div>`); $('#cod').value = btoa(JSON.stringify(s)); },
    importar: () => { try { s = M.carregar(atob($('#cod').value.trim())); s.salvo = Date.now(); salva(); fecha(); aviso('Jogo carregado'); } catch { aviso('Esse código não é de um jogo salvo'); $('#cod').value = ''; $('#cod').placeholder = 'Esse código não é válido. Cole o código completo.'; } },
    apagar: () => confirma('Apagar tudo?', 'A fazenda, o legado e todo o progresso somem. Não dá para desfazer.', 'Apagar tudo', 'apagarsim'),
    apagarsim: () => { s = M.novo(); salva(); fecha(); aba = 'plantio'; },
    fechar: () => fecha(),
  };
  const fecha = () => $('#janela').close();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const [a, ...r] = b.dataset.a.split(':'); ACOES[a](...r); pinta();
  });

  /* ---- fazenda clicável ---- */
  // clicar ou arrastar nos canteiros ajuda; arrastar fora deles move a câmera; botão direito gira; roda aproxima
  const tela = $('#tela'), dedos = new Map();
  const canteiroEm = ([x, y]) => D.POS.findIndex((p, i) => i < s.canteiros.length && p[0] === Math.floor(x) && p[1] === Math.floor(y));
  let ultimo = -1, modo = null, pinca = 0, andou = 0;
  const ajuda = i => { if (i >= 0 && i !== ultimo) { ultimo = i; if (M.agir(s, i)) bip([520 + Math.random() * 80]); } };
  const abertura = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  tela.addEventListener('pointerdown', e => {
    tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { modo = 'pinca'; pinca = abertura(); return; }
    if (A.naVaga(e)) { const r = M.vagalume(s); A.faisca(A.vaga.x, A.vaga.y, '#ffd75e', 18); aviso(r.turbo ? 'O vagalume deixou as plantas 3 vezes mais rápidas por 20 s' : `O vagalume deixou ${num(r.g)} moedas`); bip([988, 1319, 1568], 'triangle', .05); A.vaga = null; return; }
    const i = canteiroEm(A.ponto(e)); ultimo = -1; andou = 0; modo = e.button === 2 ? 'gira' : i >= 0 ? 'ajuda' : 'move'; if (modo === 'ajuda') ajuda(i);
  });
  tela.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId), i = canteiroEm(A.ponto(e)); A.foco = i; tela.style.cursor = i >= 0 || A.naVaga(e) || A.alvo(e) ? 'pointer' : 'grab';
    if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; andou += Math.abs(dx) + Math.abs(dy); dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (modo === 'pinca' && dedos.size === 2) { const n = abertura(); A.zoom(pinca / n); pinca = n; }
    else if (modo === 'ajuda') ajuda(i); else if (modo === 'move') A.arrasta(dx, dy); else if (modo === 'gira') A.girar(dx);
  });
  const solta = e => { dedos.delete(e.pointerId); modo = null; };
  tela.addEventListener('pointerup', e => { if (modo === 'move' && andou < 6) { const q = A.alvo(e); if (q?.gente) conversa(q.gente); else if (q) visita(q.predio); else ACOES.calar(); pinta(); } solta(e); }); tela.addEventListener('pointercancel', solta);
  tela.addEventListener('pointerleave', () => { A.foco = -1; });
  tela.addEventListener('contextmenu', e => e.preventDefault());
  tela.addEventListener('wheel', e => { e.preventDefault(); A.zoom(Math.exp(e.deltaY * .001)); }, { passive: false });

  /* ---- salvar e laço ---- */
  const salva = () => { s.salvo = Date.now(); try { localStorage.setItem(CH, JSON.stringify(s)); } catch { /* sem espaço ou modo privado */ } };
  try { const t = localStorage.getItem(CH); s = t ? M.carregar(t) : M.novo(); }
  catch { try { localStorage.setItem(CH + '-quebrado', localStorage.getItem(CH)); } catch { /* navegador sem armazenamento */ } s = M.novo(); }

  // o relógio real manda: aba em segundo plano ou computador dormindo contam como ausência
  let ult = Math.min(s.salvo, Date.now()), prox = 0;
  const avanca = () => {
    const a = Date.now(); let d = (a - ult) / 1000; ult = a;
    if (d <= 0) return;
    if (d > 5) { const r = M.ausente(s, d); salva(); if (d > 120 && r.dias > 0) volta(r); return; }
    while (d > 0) { M.passo(s, Math.min(.1, d)); d -= .1; }
  };
  let tv = 40 + Math.random() * 40, ant = 0;
  const quadro = t => {
    requestAnimationFrame(quadro);
    const dt = Math.min(.1, (t - ant) / 1000); ant = t;
    avanca();
    if ((tv -= dt) < 0) { if (A.vaga) { A.vaga = null; tv = 80 + Math.random() * 80; } else { A.vaga = { x: 25 + Math.random() * 13, y: 13 + Math.random() * 8 }; tv = 15; } }
    A.desenha(s, t / 1000, dt);
    if (t > prox) { prox = t + 200; pinta(); }
  };
  avanca(); pinta(); requestAnimationFrame(quadro);
  setInterval(() => { if (document.hidden) avanca(); }, 1000);
  setInterval(salva, 10000);
  addEventListener('pagehide', salva);
  document.addEventListener('visibilitychange', () => { if (document.hidden) salva(); });
  window.JOGO = { get s() { return s; }, set s(v) { s = v; } }; // para testar no console
})();
