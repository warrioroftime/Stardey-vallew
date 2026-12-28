/* Dados de balanceamento: mexa aqui para mudar preços, tempos e conteúdo. */
(function (G) {
  const D = {};
  D.DIA = 60;            // segundos reais por dia de jogo
  D.DIAS_ESTACAO = 7;
  D.ESTACOES = ['Primavera', 'Verão', 'Outono', 'Inverno'];
  D.MAX_CANTEIROS = 60;

  // est: estação favorita (-1 = todas). t: segundos para crescer. nv: nível de cultivo exigido.
  D.CULTIVOS = {
    nabo:      { nome: 'Nabo',          est: 0,  t: 20,  preco: 10,   semente: 0,   nv: 1 },
    batata:    { nome: 'Batata',        est: 0,  t: 40,  preco: 28,   semente: 5,   nv: 2 },
    milho:     { nome: 'Milho',         est: 1,  t: 60,  preco: 48,   semente: 9,   nv: 3 },
    tomate:    { nome: 'Tomate',        est: 1,  t: 80,  preco: 78,   semente: 15,  nv: 4 },
    couve:     { nome: 'Couve-de-neve', est: 3,  t: 90,  preco: 105,  semente: 20,  nv: 5 },
    abobora:   { nome: 'Abóbora',       est: 2,  t: 130, preco: 190,  semente: 38,  nv: 7 },
    morango:   { nome: 'Morango',       est: 0,  t: 150, preco: 270,  semente: 54,  nv: 9 },
    berinjela: { nome: 'Berinjela',     est: 2,  t: 190, preco: 410,  semente: 82,  nv: 11 },
    melancia:  { nome: 'Melancia',      est: 1,  t: 240, preco: 640,  semente: 128, nv: 13 },
    florgelo:  { nome: 'Flor-de-gelo',  est: 3,  t: 280, preco: 900,  semente: 180, nv: 15 },
    uva:       { nome: 'Uva',           est: 2,  t: 330, preco: 1300, semente: 260, nv: 17 },
    estrela:   { nome: 'Carambola-real', est: -1, t: 420, preco: 2300, semente: 500, nv: 20 },
  };

  D.ANIMAIS = {
    galinha: { nome: 'Galinha', pl: 'Galinhas', prod: 'ovo',   t: 30,  custo: 300,   casa: 'galinheiro' },
    vaca:    { nome: 'Vaca',    pl: 'Vacas',    prod: 'leite', t: 60,  custo: 2500,  casa: 'estabulo' },
    ovelha:  { nome: 'Ovelha',  pl: 'Ovelhas',  prod: 'la',    t: 90,  custo: 12000, casa: 'estabulo' },
    porco:   { nome: 'Porco',   pl: 'Porcos',   prod: 'trufa', t: 120, custo: 60000, casa: 'estabulo' },
  };
  D.MAX_ANIMAL = 8;

  // peixes: nv mínimo de pesca e peso no sorteio
  D.PEIXES = {
    sardinha: { nome: 'Sardinha', preco: 14,   nv: 1,  peso: 50 },
    tilapia:  { nome: 'Tilápia',  preco: 30,   nv: 2,  peso: 40 },
    truta:    { nome: 'Truta',    preco: 65,   nv: 4,  peso: 32 },
    tucunare: { nome: 'Tucunaré', preco: 150,  nv: 7,  peso: 26 },
    dourado:  { nome: 'Dourado',  preco: 360,  nv: 10, peso: 18 },
    pirarucu: { nome: 'Pirarucu', preco: 950,  nv: 14, peso: 12 },
    peixelua: { nome: 'Peixe-lua', preco: 5000, nv: 18, peso: 2 },
  };
  D.MINERIOS = [ // prof: andar em que começa a aparecer
    { id: 'cobre', prof: 1 }, { id: 'ferro', prof: 12 }, { id: 'ouro', prof: 30 }, { id: 'estelar', prof: 55 },
  ];

  D.ITENS = {
    ovo: { nome: 'Ovo', cat: 'animal', preco: 20 }, leite: { nome: 'Leite', cat: 'animal', preco: 125 },
    la: { nome: 'Lã', cat: 'animal', preco: 420 }, trufa: { nome: 'Trufa', cat: 'animal', preco: 1700 },
    flor: { nome: 'Flor silvestre', cat: 'coleta', preco: 22 }, cogumelo: { nome: 'Cogumelo', cat: 'coleta', preco: 45 },
    mel: { nome: 'Favo de mel', cat: 'coleta', preco: 140 },
    ametista: { nome: 'Ametista', cat: 'gema', preco: 120 }, rubi: { nome: 'Rubi', cat: 'gema', preco: 600 },
    madeira: { nome: 'Madeira', cat: 'material', preco: 0 }, pedra: { nome: 'Pedra', cat: 'material', preco: 0 },
    cobre: { nome: 'Cobre', cat: 'material', preco: 0 }, ferro: { nome: 'Ferro', cat: 'material', preco: 0 },
    ouro: { nome: 'Ouro bruto', cat: 'material', preco: 0 }, estelar: { nome: 'Minério estelar', cat: 'material', preco: 0 },
    conserva: { nome: 'Conserva (qualquer)', cat: 'grupo', preco: 0 },
  };
  for (const k in D.CULTIVOS) {
    const c = D.CULTIVOS[k];
    D.ITENS[k] = { nome: c.nome, cat: 'cultivo', preco: c.preco };
    D.ITENS['c_' + k] = { nome: 'Conserva de ' + c.nome.toLowerCase(), cat: 'conserva', preco: Math.round(c.preco * 2.2), de: k };
  }
  for (const k in D.PEIXES) D.ITENS[k] = { nome: D.PEIXES[k].nome, cat: 'peixe', preco: D.PEIXES[k].preco };

  D.FERRAMENTAS = {
    enxada:   { nome: 'Enxada',   faz: 'Planta mais rápido' },
    regador:  { nome: 'Regador',  faz: 'Rega mais rápido' },
    foice:    { nome: 'Foice',    faz: 'Colhe mais rápido' },
    machado:  { nome: 'Machado',  faz: 'Corta madeira mais rápido' },
    picareta: { nome: 'Picareta', faz: 'Minera mais rápido' },
    vara:     { nome: 'Vara',     faz: 'Pesca mais rápido' },
  };
  D.NIVEIS_FERR = ['Simples', 'de Cobre', 'de Ferro', 'de Ouro', 'Estelar'];
  D.CUSTO_FERR = [
    { g: 400, cobre: 8 }, { g: 3500, ferro: 12 }, { g: 25000, ouro: 16 }, { g: 180000, estelar: 20 },
  ];

  D.OBRAS = {
    galinheiro: { nome: 'Galinheiro', faz: 'Libera as galinhas', custos: [{ g: 300, madeira: 25 }] },
    estabulo:   { nome: 'Estábulo', faz: 'Libera vacas, ovelhas e porcos', custos: [{ g: 4000, madeira: 90, pedra: 40 }] },
    irrigador:  { nome: 'Irrigadores', faz: 'Cada nível rega 10 canteiros sozinho', custos: [
      { g: 2500, ferro: 5 }, { g: 8000, ferro: 12 }, { g: 25000, ferro: 25 }, { g: 80000, ouro: 15 }, { g: 250000, ouro: 30 }, { g: 700000, estelar: 15 }] },
    adubo:      { nome: 'Composteira', faz: 'Cada nível: +10% de crescimento', custos: [
      { g: 600, madeira: 20 }, { g: 4000, madeira: 60 }, { g: 20000, madeira: 140 }, { g: 100000, madeira: 300 }, { g: 500000, madeira: 600 }] },
    botas:      { nome: 'Botas leves', faz: 'Cada nível: todos andam 20% mais rápido', custos: [
      { g: 500 }, { g: 5000 }, { g: 40000 }, { g: 300000 }] },
    casa:       { nome: 'Reforma da casa', faz: 'Progresso ausente: 4 h, 8 h, 16 h, 24 h', custos: [
      { g: 2000, madeira: 60 }, { g: 25000, madeira: 180, pedra: 120 }, { g: 200000, madeira: 400, pedra: 300 }] },
  };
  D.HORAS_AUSENTE = [4, 8, 16, 24];

  D.AJUDANTES = [
    { nome: 'Juca', g: 700, cor: '#4f86c6' }, { nome: 'Nina', g: 9000, cor: '#d9822b' },
    { nome: 'Raul', g: 80000, cor: '#7a5aa8' }, { nome: 'Mel', g: 600000, cor: '#d4b429' },
  ];
  D.MAX_TACHOS = 12; D.T_TACHO = 50;

  D.TRABALHOS = { roca: 'Roça', mata: 'Mata', mina: 'Mina', lago: 'Lago' };

  // bonus: efeito por coração
  D.VILA = {
    zulmira: { nome: 'Zulmira', papel: 'Padeira', ama: ['ovo', 'leite'], bonus: 'animal', por: .03, txt: 'produtos animais', cor: { h: '#dcd8d2', s: '#c98a62', longo: 1, c: '#e2553f' }, casa: false },
    tiao:    { nome: 'Tião', papel: 'Pescador', ama: ['truta', 'dourado'], bonus: 'peixe', por: .04, txt: 'preço dos peixes', cor: { h: '#3a2a20', s: '#a86c44', c: '#2f9aa8', chapeu: '#2f7f8c' }, casa: true },
    lia:     { nome: 'Lia', papel: 'Botânica', ama: ['flor', 'melancia'], bonus: 'cresc', por: .015, txt: 'crescimento', cor: { h: '#c9471f', s: '#ffd3b0', c: '#5fae3c', longo: 1 }, casa: true },
    bento:   { nome: 'Bento', papel: 'Ferreiro', ama: ['ametista', 'rubi'], bonus: 'trab', por: .015, txt: 'velocidade de trabalho', cor: { h: '#2a2422', s: '#8a5636', c: '#66789a', barba: 1 }, casa: true },
    ceu:     { nome: 'Céu', papel: 'Violeira', ama: ['morango', 'uva'], bonus: 'venda', por: .015, txt: 'todas as vendas', cor: { h: '#f0bf48', s: '#ffdcbc', c: '#a850a8', longo: 1 }, casa: true },
    otto:    { nome: 'Otto', papel: 'Apicultor', ama: ['cogumelo', 'conserva'], bonus: 'conserva', por: .03, txt: 'preço das conservas', cor: { h: '#8a5f36', s: '#f0ba8c', c: '#e0a52c', barba: 1 }, casa: false },
  };
  D.CUSTO_CASAMENTO = 50000;

  D.SALAS = {
    despensa: { nome: 'Despensa', pede: { nabo: 30, batata: 25, milho: 20 }, premio: 'Plantas crescem 15% mais rápido' },
    aquario:  { nome: 'Aquário', pede: { sardinha: 20, truta: 10, dourado: 2 }, premio: 'Pesca 30% mais rápida' },
    caldeira: { nome: 'Caldeira', pede: { cobre: 30, ferro: 20, ametista: 3 }, premio: 'Mineração 30% mais rápida' },
    curral:   { nome: 'Curral', pede: { ovo: 60, leite: 30, la: 12 }, premio: 'Animais produzem 30% mais rápido' },
    mural:    { nome: 'Jardim de vidro', pede: { abobora: 50, melancia: 25, conserva: 40 }, premio: 'Estufa: nenhuma planta sofre fora da estação' },
    cofre:    { nome: 'Cofre', pede: { trufa: 15, uva: 50, rubi: 5 }, premio: '+25% em todas as vendas' },
  };

  D.METAS = [
    { txt: 'Colha 5 nabos', v: s => [s.st.colh, 5], g: 40 },
    { txt: 'Tenha 9 canteiros', v: s => [s.canteiros.length, 9], g: 60 },
    { txt: 'Chegue ao nível 2 de cultivo', v: s => [s.nv.cultivo, 2], g: 80 },
    { txt: 'Mande alguém à mata e junte 25 de madeira', v: s => [s.st.madeira, 25], g: 120 },
    { txt: 'Construa o galinheiro', v: s => [s.obras.galinheiro, 1], g: 200 },
    { txt: 'Contrate seu primeiro ajudante', v: s => [s.gente.length - 1, 1], g: 200 },
    { txt: 'Chegue ao andar 5 da mina', v: s => [s.andar, 5], g: 300 },
    { txt: 'Melhore uma ferramenta', v: s => [Object.values(s.ferr).reduce((a, b) => a + b, 0), 1], g: 300 },
    { txt: 'Dê 3 presentes na vila', v: s => [s.st.presentes, 3], g: 400 },
    { txt: 'Monte um tacho de conservas', v: s => [s.tachos.length, 1], g: 800 },
    { txt: 'Tenha 20 canteiros', v: s => [s.canteiros.length, 20], g: 1500 },
    { txt: 'Instale irrigadores', v: s => [s.obras.irrigador, 1], g: 2500 },
    { txt: 'Restaure uma sala da Casa do Vale', v: s => [Object.values(s.salas).filter(x => x === true).length, 1], g: 5000 },
    { txt: 'Construa o estábulo', v: s => [s.obras.estabulo, 1], g: 5000 },
    { txt: 'Chegue ao andar 30 da mina', v: s => [s.andar, 30], g: 15000 },
    { txt: 'Case com alguém da vila', v: s => [s.par ? 1 : 0, 1], g: 40000 },
    { txt: 'Restaure a Casa do Vale inteira', v: s => [Object.values(s.salas).filter(x => x === true).length, 6], g: 250000 },
    { txt: 'Passe a fazenda para a próxima geração', v: s => [s.geracao, 2], g: 1000 },
  ];

  // Mapa em blocos de 16 px (32 x 20)
  D.POS = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) D.POS.push([9 + x, 7 + y]);
  const dist = p => Math.max(Math.abs(p[0] - 13.5) * .8, Math.abs(p[1] - 9.5) * 1.2);
  D.POS.sort((a, b) => dist(a) - dist(b) || a[1] - b[1] || a[0] - b[0]);
  D.LOCAL = { mata: [6, 8.4], mina: [26, 4.6], lago: [21.2, 14.6] };

  G.D = D;
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
