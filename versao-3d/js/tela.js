/* Interface: painel, cliques, som, salvamento e laço principal. */
(function () {
  const { D, M, A } = window, $ = q => document.querySelector(q), CH = 'vale-manso-3d';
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

  const flutua = (x, y, h, txt, id, cor = '') => {
    const c = $('#flutua'); if (document.hidden || c.children.length > 24) return;
    const [a, b] = A.naTela(x, y, h), e = document.createElement('div'); e.className = 'voa ' + cor; e.style.left = a + 'px'; e.style.top = b + 'px';
    e.innerHTML = (id ? img(id) : '') + txt; c.append(e); setTimeout(() => e.remove(), 1400);
  };

  M.ev = (t, d) => {
    if (t === 'colheita') { const [x, y] = D.POS[d.i]; flutua(x, y, 1, d.q === 2 ? '+1 perfeito' : d.q ? '+1 ótimo' : '+1', d.c, d.q ? 'ouro' : ''); A.faisca(x, y, A.cor[d.c]); }
    else if (t === 'ganho') { const w = s.gente[d.w]; flutua(w.x, w.y, 1.6, '+' + d.n, d.id); }
    else if (t === 'animal') flutua(23 + Math.random() * 6, 9.5, 1, '+' + d.n, D.ANIMAIS[d.k].prod);
    else if (t === 'nivel') { aviso(`${{ cultivo: 'Cultivo', coleta: 'Coleta', minerar: 'Mineração', pesca: 'Pesca' }[d.k]} subiu para o nível ${d.nv}`); bip([523, 659, 784]); }
    else if (t === 'dia') { if (d.tot > 0) { flutua(9, 4, 1.4, '+' + num(d.tot), 'g', 'ouro'); bip([880, 1175], 'triangle', .05); } salva(); }
    else if (t === 'meta') { aviso(`Meta cumprida: ${d.txt}. +${num(d.g)} moedas`); bip([659, 784, 1047]); }
    else if (t === 'sala') { aviso(`${D.SALAS[d].nome} restaurada! ${D.SALAS[d].premio}`); bip([523, 659, 784, 1047], 'triangle', .06); }
  };

  /* ---- partes do painel ---- */
  const NOME_REC = { g: 'moedas' };
  const btCusto = (tipo, k, rot) => {
    const c = M.custo(s, tipo, k); if (!c) return '<small class="nota">No máximo</small>';
    const it = Object.keys(c).map(r => `<span class="${M.tem(s, r) < c[r] ? 'falta' : ''}">${img(r, NOME_REC[r] || D.ITENS[r].nome)}${num(c[r])}</span>`).join('');
    return `<button class="bt" data-a="comprar:${tipo}:${k || ''}" ${M.pode(s, c) ? '' : 'disabled'} aria-label="${rot}"><span class="custo">${it}</span></button>`;
  };
  const linha = (ic, nome, desc, bt) => `<div class="linha">${ic}<div><b>${nome}</b><small>${desc}</small></div>${bt}</div>`;
  const nivel = (k, nome) => `<div><span>${nome}<b>${s.nv[k]}</b></span>${barra(s.nv[k] >= 30 ? 1 : s.xp[k] / M.xpPara(s.nv[k]))}</div>`;

  const ABAS = {
    plantio: ['Plantio', 'canteiro', () => {
      const melhor = M.melhor(s), vc = M.velCresc(s);
      let h = `<h2>O que plantar</h2><p>A equipe planta sua escolha. Fora da estação, a planta cresce na metade da velocidade.</p><div class="sementes">
        <button data-a="plantar:auto" aria-pressed="${s.plantar === 'auto'}">${img(melhor)}<b>Automático</b><span>agora: ${D.CULTIVOS[melhor].nome}</span></button>`;
      for (const k in D.CULTIVOS) {
        const c = D.CULTIVOS[k], ok = c.nv <= s.nv.cultivo, f = M.fatorEstacao(s, k);
        h += ok ? `<button data-a="plantar:${k}" aria-pressed="${s.plantar === k}">${img(k)}<b>${c.nome}</b><span>vende a ${num(M.preco(s, k))}</span><span>semente ${c.semente || 'grátis'}</span><span class="${f === 1 ? 'bom' : ''}">${tempo(c.t / f / vc)}${c.est >= 0 ? ', ' + D.ESTACOES[c.est].toLowerCase() : ''}</span></button>`
          : `<button disabled>${img(k)}<b>Nível ${c.nv}</b></button>`;
      }
      h += `</div><h2>Terreno</h2>` + linha(img('canteiro'), `Canteiros: ${s.canteiros.length}`, `Até ${D.MAX_CANTEIROS}. Clique neles na fazenda para ajudar.`, btCusto('canteiro', '', 'Comprar canteiro'));
      for (const k of ['adubo', 'irrigador', 'botas', 'casa']) h += linha(img(k), D.OBRAS[k].nome + (s.obras[k] ? ' ' + s.obras[k] : ''), D.OBRAS[k].faz, btCusto('obra', k, 'Melhorar ' + D.OBRAS[k].nome));
      return h;
    }],
    equipe: ['Equipe', 'gente', () => {
      const ic = { roca: 'enxada', mata: 'machado', mina: 'picareta', lago: 'vara' };
      let h = `<h2>Quem faz o quê</h2><p>Mata dá madeira, mina dá pedra e minério, lago dá peixe para vender.</p>`;
      s.gente.forEach((w, i) => {
        const est = w.job === 'roca' ? 'Planta, rega e colhe' : w.job === 'mina' ? `Andar ${s.andar} de ${M.andarMax}` : 'Um ganho a cada ' + nf1.format(M.tempoLonge(s, w.job, i)) + ' s';
        h += `<div class="linha"><img src="${A.trabalhador(i)}" alt=""><div><b>${i ? D.AJUDANTES[i - 1].nome : 'Você'}</b><small>${est}</small></div><span></span><div class="jobs">` +
          Object.keys(D.TRABALHOS).map(j => `<button data-a="job:${i}:${j}" aria-pressed="${w.job === j}">${img(ic[j])}${D.TRABALHOS[j]}</button>`).join('') + '</div></div>';
      });
      const a = D.AJUDANTES[s.gente.length - 1];
      if (a) h += linha(`<img src="${A.trabalhador(s.gente.length)}" alt="">`, `Contratar ${a.nome}`, 'Trabalha sem parar, a 75% da sua velocidade', btCusto('ajudante', '', 'Contratar ' + a.nome));
      h += `<h2>Habilidades</h2><div class="niveis">${nivel('cultivo', 'Cultivo')}${nivel('coleta', 'Coleta')}${nivel('minerar', 'Mineração')}${nivel('pesca', 'Pesca')}</div><h2>Ferramentas</h2>`;
      for (const k in D.FERRAMENTAS) h += linha(img(k), `${D.FERRAMENTAS[k].nome} ${s.ferr[k] || k[0] !== 'x' ? D.NIVEIS_FERR[s.ferr[k]].replace(/^[SE]/, x => x.toLowerCase()) : ''}`, D.FERRAMENTAS[k].faz, btCusto('ferr', k, 'Melhorar ' + D.FERRAMENTAS[k].nome));
      return h;
    }],
    criacao: ['Criação', 'ovo', () => {
      let h = '<h2>Animais</h2><p>Produzem sozinhos, em qualquer estação.</p>';
      for (const k of ['galinheiro', 'estabulo']) if (!s.obras[k]) h += linha(img(k), D.OBRAS[k].nome, D.OBRAS[k].faz, btCusto('obra', k, 'Construir ' + D.OBRAS[k].nome));
      for (const k in D.ANIMAIS) {
        const a = D.ANIMAIS[k]; if (!s.obras[a.casa]) continue;
        const n = s.animais[k];
        h += linha(`<img src="${A.urlBicho(k)}" alt="">`, `${a.pl}: ${n}`, `${D.ITENS[a.prod].nome} a cada ${tempo(a.t / (M.sala(s, 'curral') ? 1.3 : 1))}, vende a ${num(M.preco(s, a.prod))}`, btCusto('animal', k, 'Comprar ' + a.nome));
      }
      h += `<h2>Tachos de conserva</h2><p>Pegam sozinhos a colheita mais cara do baú e a vendem por 2,2 vezes o preço. Cada conserva leva ${D.T_TACHO} s.</p>`;
      h += linha(img('conserva'), `Tachos: ${s.tachos.length}`, `${s.tachos.filter(t => t.c).length} cozinhando agora`, btCusto('tacho', '', 'Comprar tacho'));
      if (s.tachos.length) h += '<div class="bau">' + s.tachos.map(t => `<div>${t.c ? img('c_' + t.c) : img('conserva').replace('<img', '<img style="opacity:.3"')}${t.c ? barra(t.p) .replace('class="barra"', 'class="barra" style="width:80%"') : 'vazio'}</div>`).join('') + '</div>';
      return h;
    }],
    vila: ['Vila', 'coracao', () => {
      let h = '<h2>Moradores</h2><p>Um presente por dia para cada um. Cada coração aumenta o bônus da pessoa.</p>';
      for (const v in D.VILA) {
        const p = D.VILA[v], [c, r] = M.coracoes(s, v), b = c * p.por * (s.par === v ? 2 : 1);
        h += `<div class="vizinho"><img src="${A.retrato(v, p.cor)}" alt=""><div><b>${p.nome}</b> <span class="nota" style="display:inline">${p.papel}${s.par === v ? ', casou com você' : ''}</span>
          <div class="cor" role="img" aria-label="${c} de 10 corações">${Array.from({ length: 10 }, (_, i) => `<img src="${A.url('coracao')}" alt="" class="${i < c ? '' : 'off'}">`).join('')}</div>
          <small class="nota">+${nf1.format(b * 100)}% em ${p.txt}${c < 10 ? `, ${Math.round(r * 100)}% até o próximo coração` : ''}</small><div class="presentes">`;
        if (c < 10) h += s.presente[v] ? '<small class="nota">Já ganhou presente hoje</small>' : p.ama.map(id => `<button class="bt cl" data-a="presente:${v}:${id}" ${M.tem(s, id) ? '' : 'disabled'}>${img(id)}${id === 'conserva' ? 'Conserva' : D.ITENS[id].nome} (${M.tem(s, id)})</button>`).join('');
        else if (p.casa && !s.par) h += `<button class="bt verm" data-a="casar:${v}" ${s.g >= D.CUSTO_CASAMENTO ? '' : 'disabled'}>Casar por ${num(D.CUSTO_CASAMENTO)}</button><small class="nota">Dobra o bônus de ${p.nome}</small>`;
        h += '</div></div></div>';
      }
      h += '<h2>Casa do Vale</h2><p>O velho centro da vila está em ruínas. Colheitas, peixes e produtos vão sozinhos no fim do dia; minérios, só quando você entregar.</p>';
      for (const k in D.SALAS) {
        const r = D.SALAS[k], d = s.salas[k];
        if (d === true) { h += `<div class="sala ok"><b>${r.nome} restaurada</b><small class="nota">${r.premio}</small></div>`; continue; }
        const da = Object.keys(r.pede).some(i => (d?.[i] || 0) < r.pede[i] && M.tem(s, i));
        h += `<div class="sala"><b>${r.nome}</b><small class="nota">Prêmio: ${r.premio}</small><div class="pede">${Object.keys(r.pede).map(i => `<span title="${D.ITENS[i].nome}">${img(i, D.ITENS[i].nome)}${d?.[i] || 0}/${r.pede[i]}</span>`).join('')}<button class="bt cl" data-a="entregar:${k}" ${da ? '' : 'disabled'}>Entregar</button></div></div>`;
      }
      return h;
    }],
    bau: ['Baú', 'bau', () => {
      const ids = Object.keys(D.ITENS).filter(k => s.inv[k] > 0), v = ids.filter(k => D.ITENS[k].cat !== 'material'), m = ids.filter(k => D.ITENS[k].cat === 'material');
      const tot = v.reduce((a, k) => a + Math.max(0, s.inv[k] - s.reserva) * M.preco(s, k), 0) + s.bonus;
      const g = l => l.length ? '<div class="bau">' + l.map(k => `<div>${img(k)}<b>${num(s.inv[k])}</b>${D.ITENS[k].nome}</div>`).join('') + '</div>' : '<p>Nada por aqui ainda.</p>';
      return `<h2>Para vender</h2><p>Tudo é vendido no fim do dia, menos a reserva, que serve para presentes.</p>
        <div class="seg">Guardar de cada: ${[0, 2, 5, 20].map(n => `<button class="bt cl" data-a="reserva:${n}" aria-pressed="${s.reserva === n}">${n}</button>`).join('')}</div>
        <button class="bt" data-a="vender" ${tot >= 1 ? '' : 'disabled'} style="margin-bottom:12px">Vender agora por ${num(tot)}</button>${g(v)}<h2>Materiais</h2><p>Nunca são vendidos. Servem para obras, ferramentas e entregas.</p>${g(m)}`;
    }],
    legado: ['Legado', 'carta', () => {
      const n = M.legadoGanho(s), prox = Math.max(3, n + 1) ** 2 * 100000;
      return `<h2>Geração ${s.geracao}</h2><p>Passe a fazenda para quem vem depois. Tudo recomeça do zero, mas as sementes ancestrais ficam na família para sempre.</p>
        <p>Cada semente: +5% em todas as vendas e +2% na velocidade da equipe.</p>
        ${linha(img('carta'), `${s.legado} sementes ancestrais`, `+${s.legado * 5}% nas vendas, +${s.legado * 2}% de velocidade`, '')}
        <h2>Ao passar agora</h2><div class="grande">+${n}</div><p>Ganho nesta geração: ${num(s.vida)}. ${n < 3 ? 'Libera' : 'Próxima semente'} em ${num(prox)}.</p>${barra(s.vida / prox)}
        <button class="bt verm" style="margin-top:14px" data-a="legado" ${M.podeLegado(s) ? '' : 'disabled'}>Passar a fazenda</button>`;
    }],
  };

  const pinta = () => {
    const dia = M.dia(s), e = M.estacao(s), f = (s.tempo % D.DIA) / D.DIA, min = Math.floor((6 * 60 + f * 20 * 60) / 10) * 10, hh = Math.floor(min / 60) % 24;
    const clima = s.chuva ? (e === 3 ? 'Neve' : 'Chuva, rega tudo sozinha') : 'Céu limpo';
    poe('#topo', `<div class="g">${img('g', 'Moedas')}<span>${num(s.g)}</span></div><div class="rel">${D.ESTACOES[e]}, dia ${dia % D.DIAS_ESTACAO + 1}, ${String(hh).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}<small class="${s.turbo > s.tempo ? 'turbo' : ''}">${s.turbo > s.tempo ? 'Crescimento 3 vezes mais rápido: ' + Math.ceil(s.turbo - s.tempo) + ' s' : `Ano ${M.ano(s)}. ${clima}`}</small></div><button data-a="som" aria-pressed="${!s.mudo}">Som ${s.mudo ? 'desligado' : 'ligado'}</button><button data-a="opcoes">Opções</button>`);
    const m = D.METAS[s.meta]; let mt = '<div class="meta"><b>Todas as metas cumpridas</b>O vale é seu.</div>';
    if (m) { const [a, b] = m.v(s); mt = `<div class="meta"><b>${m.txt}</b>${num(Math.min(a, b))} de ${num(b)}, prêmio de ${num(m.g)} moedas${barra(a / b)}</div>`; }
    const mx = Math.max(1, ...s.hist);
    poe('#base', mt + `<div class="dias">${s.hist.map(v => `<i style="height:${pct(v / mx)}" title="${num(v)}"></i>`).join('')}<span>${s.hist.length ? num(M.media(s)) + ' por dia' : 'A primeira venda é no fim do dia'}</span></div>`);
    poe('#abas', Object.keys(ABAS).map(k => `<button role="tab" data-a="aba:${k}" aria-selected="${aba === k}">${img(ABAS[k][1])}${ABAS[k][0]}</button>`).join(''));
    poe('#conteudo', ABAS[aba][2]());
  };

  /* ---- janelas ---- */
  const abre = h => { const j = $('#janela'); j.innerHTML = h; if (!j.open) j.showModal(); };
  const confirma = (tit, txt, bt, acao) => abre(`<h2>${tit}</h2><p>${txt}</p><div class="acoes"><button class="bt verm" data-a="${acao}">${bt}</button><button class="bt cl" data-a="fechar">Cancelar</button></div>`);
  const volta = r => {
    const it = Object.keys(D.ITENS).filter(k => D.ITENS[k].cat === 'material' && (s.inv[k] || 0) > (r.antes.inv[k] || 0));
    abre(`<h2>Enquanto você esteve fora</h2><p>A equipe trabalhou por ${tempo(r.t)}, o que deu ${r.dias} dias na fazenda.${r.cheio ? ' Reforme a casa para render por mais tempo.' : ''}</p>
      <div class="grande" style="display:flex;gap:10px;align-items:center"><img src="${A.url('g')}" alt="" width="40">+${num(r.g)}</div>
      ${it.length ? '<div class="bau">' + it.map(k => `<div>${img(k)}<b>+${num(s.inv[k] - (r.antes.inv[k] || 0))}</b>${D.ITENS[k].nome}</div>`).join('') + '</div>' : ''}<div class="acoes"><button class="bt" data-a="fechar">Voltar à roça</button></div>`);
  };

  const ACOES = {
    aba: k => { aba = k; $('#conteudo').scrollTop = 0; },
    plantar: k => { s.plantar = k; },
    comprar: (t, k) => { if (M.comprar(s, t, k)) { bip([440, 660]); salva(); } },
    job: (i, j) => { const w = s.gente[i]; if (w.job !== j) { w.job = j; w.t = null; w.p = 0; } },
    presente: (v, id) => { const a = M.coracoes(s, v)[0]; if (M.presentear(s, v, id)) { bip([784, 988], 'triangle', .05); const b = M.coracoes(s, v)[0]; if (b > a) aviso(`${D.VILA[v].nome} agora tem ${b} ${b > 1 ? 'corações' : 'coração'} por você`); } },
    casar: v => { if (M.casar(s, v)) { aviso(`Você e ${D.VILA[v].nome} se casaram!`); bip([523, 659, 784, 1047, 1319], 'triangle', .06); } },
    entregar: k => { if (M.entregar(s, k)) bip([587, 784]); },
    reserva: n => { s.reserva = +n; },
    vender: () => { const t = M.vender(s); flutua(9, 4, 1.4, '+' + num(t), 'g', 'ouro'); bip([880, 1175], 'triangle', .05); },
    som: () => { s.mudo = !s.mudo; bip([660]); },
    legado: () => confirma('Passar a fazenda?', `Você ganha ${M.legadoGanho(s)} sementes ancestrais. Moedas, terreno, animais, equipe, amizades e a Casa do Vale recomeçam do zero.`, 'Passar a fazenda', 'legadosim'),
    legadosim: () => { if (M.podeLegado(s)) s = M.passarGeracao(s); salva(); fecha(); aba = 'plantio'; aviso(`Começa a geração ${s.geracao}`); },
    opcoes: () => { salva(); abre(`<h2>Opções</h2><p>O jogo salva sozinho neste navegador. Copie o código abaixo para guardar ou levar a outro computador, ou cole um código e carregue.</p><textarea id="cod" aria-label="Código do jogo salvo" spellcheck="false"></textarea><div class="acoes"><button class="bt" data-a="importar">Carregar código</button><button class="bt verm" data-a="apagar">Apagar tudo</button><button class="bt cl" data-a="graficos">Gráficos ${s.leve ? 'leves' : 'completos'}</button><button class="bt cl" data-a="fechar">Fechar</button></div>`); $('#cod').value = btoa(JSON.stringify(s)); },
    graficos: () => { s.leve = !s.leve; ACOES.opcoes(); },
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
  let ultimo = -1, modo = null, pinca = 0;
  const ajuda = i => { if (i >= 0 && i !== ultimo) { ultimo = i; if (M.agir(s, i)) bip([520 + Math.random() * 80]); } };
  const abertura = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  tela.addEventListener('pointerdown', e => {
    tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { modo = 'pinca'; pinca = abertura(); return; }
    if (A.naVaga(e)) { const r = M.vagalume(s); A.faisca(A.vaga.x, A.vaga.y, '#ffd75e', 18); aviso(r.turbo ? 'O vagalume deixou as plantas 3 vezes mais rápidas por 20 s' : `O vagalume deixou ${num(r.g)} moedas`); bip([988, 1319, 1568], 'triangle', .05); A.vaga = null; return; }
    const i = canteiroEm(A.ponto(e)); ultimo = -1; modo = e.button === 2 ? 'gira' : i >= 0 ? 'ajuda' : 'move'; if (modo === 'ajuda') ajuda(i);
  });
  tela.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId), i = canteiroEm(A.ponto(e)); A.foco = i; tela.style.cursor = i >= 0 || A.naVaga(e) ? 'pointer' : 'grab';
    if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (modo === 'pinca' && dedos.size === 2) { const n = abertura(); A.zoom(pinca / n); pinca = n; }
    else if (modo === 'ajuda') ajuda(i); else if (modo === 'move') A.arrasta(dx, dy); else if (modo === 'gira') A.girar(dx);
  });
  const solta = e => { dedos.delete(e.pointerId); modo = null; };
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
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
    if ((tv -= dt) < 0) { if (A.vaga) { A.vaga = null; tv = 80 + Math.random() * 80; } else { A.vaga = { x: 9 + Math.random() * 14, y: 7 + Math.random() * 7 }; tv = 15; } }
    A.leve(!!s.leve); A.desenha(s, t / 1000, dt);
    if (t > prox) { prox = t + 200; pinta(); }
  };
  avanca(); pinta(); requestAnimationFrame(quadro);
  setInterval(() => { if (document.hidden) avanca(); }, 1000);
  setInterval(salva, 10000);
  addEventListener('pagehide', salva);
  document.addEventListener('visibilitychange', () => { if (document.hidden) salva(); });
  window.JOGO = { get s() { return s; }, set s(v) { s = v; } }; // para testar no console
})();
