/* Dados de balanceamento: mexa aqui para mudar preços, tempos e conteúdo. */
(function (G) {
  const D = {};
  D.DIA = 60;            // segundos reais por dia de jogo
  D.DIAS_ESTACAO = 7;
  D.ESTACOES = ['Primavera', 'Verão', 'Outono', 'Inverno'];
  D.MAX_CANTEIROS = 108;

  // est: estação favorita (-1 = todas). t: segundos para crescer. nv: nível da fazenda exigido.
  D.CULTIVOS = {
    nabo:      { nome: 'Nabo',          est: 0,  t: 20,  preco: 10,   semente: 0,   nv: 1 },
    batata:    { nome: 'Batata',        est: 0,  t: 40,  preco: 28,   semente: 5,   nv: 2 },
    cenoura:   { nome: 'Cenoura',       est: 0,  t: 50,  preco: 37,   semente: 7,   nv: 3 },
    milho:     { nome: 'Milho',         est: 1,  t: 60,  preco: 48,   semente: 9,   nv: 4 },
    tomate:    { nome: 'Tomate',        est: 1,  t: 80,  preco: 78,   semente: 15,  nv: 6 },
    couve:     { nome: 'Couve-de-neve', est: 3,  t: 90,  preco: 105,  semente: 20,  nv: 8 },
    abobora:   { nome: 'Abóbora',       est: 2,  t: 130, preco: 190,  semente: 38,  nv: 10 },
    morango:   { nome: 'Morango',       est: 0,  t: 150, preco: 270,  semente: 54,  nv: 12 },
    berinjela: { nome: 'Berinjela',     est: 2,  t: 190, preco: 410,  semente: 82,  nv: 14 },
    melancia:  { nome: 'Melancia',      est: 1,  t: 240, preco: 640,  semente: 128, nv: 16 },
    florgelo:  { nome: 'Flor-de-gelo',  est: 3,  t: 280, preco: 900,  semente: 180, nv: 18 },
    uva:       { nome: 'Uva',           est: 2,  t: 330, preco: 1300, semente: 260, nv: 20 },
    estrela:   { nome: 'Carambola-real', est: -1, t: 420, preco: 2300, semente: 500, nv: 23 },
  };

  // come: alimentado com isso, o animal rende em dobro (sem comida, rende o normal)
  D.ANIMAIS = {
    galinha: { nome: 'Galinha', pl: 'Galinhas', prod: 'ovo',   t: 30,  custo: 120,   casa: 'galinheiro', come: 'graos' },
    pato:    { nome: 'Pato',    pl: 'Patos',    prod: 'ovopato', t: 45, custo: 1100, casa: 'galinheiro', come: 'milho' },
    coelho:  { nome: 'Coelho',  pl: 'Coelhos',  prod: 'novelo', t: 55, custo: 1800,  casa: 'galinheiro', come: 'cenoura' },
    vaca:    { nome: 'Vaca',    pl: 'Vacas',    prod: 'leite', t: 60,  custo: 2500,  casa: 'estabulo', come: 'feno' },
    cabra:   { nome: 'Cabra',   pl: 'Cabras',   prod: 'leitecabra', t: 75, custo: 6000,  casa: 'estabulo', come: 'erva' },
    ovelha:  { nome: 'Ovelha',  pl: 'Ovelhas',  prod: 'la',    t: 90,  custo: 12000, casa: 'estabulo', come: 'capim' },
    porco:   { nome: 'Porco',   pl: 'Porcos',   prod: 'trufa', t: 120, custo: 60000, casa: 'estabulo', come: 'bolota' },
  };
  D.MAX_ANIMAL = 8;

  // peixes: nv mínimo de pesca e peso no sorteio
  // oficina: cada produto animal vira um artesanal que vale 2,2 vezes mais
  D.ARTESANAL = { ovo: ['maionese', 'Maionese'], ovopato: ['pena', 'Pena colorida'], novelo: ['amuleto', 'Amuleto de coelho'], leite: ['queijo', 'Queijo'], leitecabra: ['queijocabra', 'Queijo de cabra'], la: ['tecido', 'Tecido'], trufa: ['oleo', 'Óleo de trufa'] };
  D.T_OFICINA = 10; D.MAX_RACAO = 300;
  // bichos de estimação: cães deixam a equipe 2% mais rápida; gatos fazem as plantas crescerem 2% mais rápido
  D.PETS = {
    laranja:  { nome: 'Gato laranja', gato: true, nv: 5, g: 500 }, golden: { nome: 'Golden', nv: 6, g: 900 },
    pug:      { nome: 'Pug', nv: 9, g: 4000 }, tricolor: { nome: 'Gata tricolor', gato: true, nv: 11, g: 9000 },
    collie:   { nome: 'Border collie', nv: 14, g: 25000 }, preto: { nome: 'Gato preto', gato: true, nv: 17, g: 70000 },
    shiba:    { nome: 'Shiba', nv: 21, g: 300000 }, siames: { nome: 'Gato siamês', gato: true, nv: 24, g: 900000 },
  };
  // bichos da mata, que chegam conforme a fazenda sobe de nível: [desenho, nível, quando aparece]
  D.MATA = [['esquilo', 1], ['esquilo', 2], ['corca', 4], ['raposa', 6], ['coruja', 7, 'noite'], ['guaxinim', 9, 'noite'], ['veado', 12], ['corca', 15], ['raposa', 18, 'noite']];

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
    ovopato: { nome: 'Ovo de pata', cat: 'animal', preco: 55 }, leitecabra: { nome: 'Leite de cabra', cat: 'animal', preco: 230 }, novelo: { nome: 'Novelo de angorá', cat: 'animal', preco: 90 },
    graos: { nome: 'Grãos', cat: 'racao', preco: 0 }, feno: { nome: 'Feno', cat: 'racao', preco: 0 }, capim: { nome: 'Capim', cat: 'racao', preco: 0 }, erva: { nome: 'Ervas', cat: 'racao', preco: 0 }, bolota: { nome: 'Bolotas', cat: 'racao', preco: 0 },
    la: { nome: 'Lã', cat: 'animal', preco: 420 }, trufa: { nome: 'Trufa', cat: 'animal', preco: 1700 },
    flor: { nome: 'Flor silvestre', cat: 'coleta', preco: 22 }, cogumelo: { nome: 'Cogumelo', cat: 'coleta', preco: 45 },
    mel: { nome: 'Favo de mel', cat: 'coleta', preco: 140 },
    ametista: { nome: 'Ametista', cat: 'gema', preco: 120 }, rubi: { nome: 'Rubi', cat: 'gema', preco: 600 },
    madeira: { nome: 'Madeira', cat: 'material', preco: 0 }, pedra: { nome: 'Pedra', cat: 'material', preco: 0 },
    cobre: { nome: 'Cobre', cat: 'material', preco: 0 }, ferro: { nome: 'Ferro', cat: 'material', preco: 0 },
    ouro: { nome: 'Ouro bruto', cat: 'material', preco: 0 }, estelar: { nome: 'Minério estelar', cat: 'material', preco: 0 },
    conserva: { nome: 'Conserva (qualquer)', cat: 'grupo', preco: 0 },
    geleia: { nome: 'Geleia de gosma', cat: 'monstro', preco: 14 }, asa: { nome: 'Asa de morcego', cat: 'monstro', preco: 45 },
    casco: { nome: 'Casco de pedra', cat: 'monstro', preco: 130 }, veu: { nome: 'Véu de fantasma', cat: 'monstro', preco: 340 }, nucleo: { nome: 'Núcleo sombrio', cat: 'monstro', preco: 950 },
  };
  for (const k in D.CULTIVOS) {
    const c = D.CULTIVOS[k];
    D.ITENS[k] = { nome: c.nome, cat: 'cultivo', preco: c.preco };
    D.ITENS['c_' + k] = { nome: 'Conserva de ' + c.nome.toLowerCase(), cat: 'conserva', preco: Math.round(c.preco * 2.2), de: k };
  }
  for (const k in D.ARTESANAL) D.ITENS[D.ARTESANAL[k][0]] = { nome: D.ARTESANAL[k][1], cat: 'artesanal', preco: Math.round(D.ITENS[k].preco * 2.2), de: k };
  for (const k in D.PEIXES) D.ITENS[k] = { nome: D.PEIXES[k].nome, cat: 'peixe', preco: D.PEIXES[k].preco };

  D.FERRAMENTAS = {
    enxada:   { nome: 'Enxada',   faz: 'Planta mais rápido' },
    regador:  { nome: 'Regador',  faz: 'Rega mais rápido' },
    foice:    { nome: 'Foice',    faz: 'Colhe mais rápido' },
    machado:  { nome: 'Machado',  faz: 'Corta madeira mais rápido' },
    picareta: { nome: 'Picareta', faz: 'Minera mais rápido' },
    vara:     { nome: 'Vara',     faz: 'Pesca mais rápido' },
  };
  D.FERRAMENTAS.espada = { nome: 'Espada', faz: 'Mais dano nos monstros da mina' };
  D.NIVEIS_FERR = ['Simples', 'de Cobre', 'de Ferro', 'de Ouro', 'Estelar'];
  D.CUSTO_FERR = [
    { g: 400, cobre: 8 }, { g: 3500, ferro: 12 }, { g: 25000, ouro: 16 }, { g: 180000, estelar: 20 },
  ];

  D.OBRAS = {
    galinheiro: { nome: 'Galinheiro', faz: 'Libera as galinhas', custos: [{ g: 150, madeira: 15 }] },
    pier:       { nome: 'Píer', faz: 'Libera a pesca no lago', custos: [{ g: 500, madeira: 35 }] },
    mina:       { nome: 'Abrir a mina', faz: 'Tira as pedras da entrada e libera a mina', custos: [{ g: 900, madeira: 50 }] },
    apiario:    { nome: 'Apiário', faz: 'Dá mel sozinho. Cada nível dá mais', custos: [{ g: 2500, madeira: 80 }, { g: 15000, madeira: 180 }, { g: 90000, madeira: 400 }] },
    cozinha:    { nome: 'Cozinha ao ar livre', faz: 'Libera os pratos, que dão bônus à equipe', custos: [{ g: 3000, madeira: 60, pedra: 40 }] },
    estabulo:   { nome: 'Estábulo', faz: 'Libera vacas, cabras, ovelhas e porcos', custos: [{ g: 4000, madeira: 90, pedra: 40 }] },
    oficina:    { nome: 'Oficina', faz: 'Transforma ovos, leite, lã e trufas em produtos que valem 2,2 vezes mais', custos: [{ g: 6000, madeira: 120, pedra: 60 }, { g: 40000, ferro: 20 }, { g: 250000, ouro: 20 }, { g: 1500000, estelar: 15 }] },
    irrigador:  { nome: 'Irrigadores', faz: 'Cada nível rega 18 canteiros sozinho', custos: [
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
  Object.assign(D.VILA, {
    dora:    { nome: 'Dora', papel: 'Dona do armazém', ama: ['batata', 'abobora'], bonus: 'semente', por: .03, txt: 'desconto nas sementes', casa: false },
    anselmo: { nome: 'Anselmo', papel: 'Curador do museu', ama: ['pedra', 'quartzo'], bonus: 'coleta', por: .05, txt: 'preço do que vem da mata', casa: false },
    iris:    { nome: 'Íris', papel: 'Médica', ama: ['mel', 'couve'], bonus: 'vida', por: .05, txt: 'vida na mina', casa: true },
    teo:     { nome: 'Téo', papel: 'Neto da Zulmira', ama: ['geleia', 'milho'], bonus: 'combate', por: .02, txt: 'dano nos monstros', casa: false },
  });
  // aparência: h cabelo, s pele, c roupa, p calça, cab estilo do cabelo
  const AP = { zulmira: ['#cfcad0', '#c98a62', '#d9553f', '#6b4a7a', 'coque'], tiao: ['#33231e', '#a86c44', '#2f8f9a', '#4a5566', 'gorro'], lia: ['#d2541f', '#f7c9a0', '#5fa83c', '#7a5230', 'longo'], bento: ['#2a2224', '#8a5636', '#7486a8', '#4a3a34', 'barba'], ceu: ['#f0bf48', '#fbd3ac', '#a850a8', '#3f4f8a', 'longo'],
    otto: ['#8a5f36', '#f0ba8c', '#e0a52c', '#5a6a3a', 'barba'], dora: ['#7a2f3a', '#e8b088', '#3f78c0', '#5a3a50', 'coque'], anselmo: ['#a8a4a0', '#f2c8a4', '#7a5a3a', '#3f3a4a', 'oculos'], iris: ['#2f2a4a', '#c98a5c', '#eef2f5', '#4a86a8', 'longo'], teo: ['#5a3420', '#c98a62', '#f0c02e', '#3f68b0', 'curto'] };
  for (const k in AP) { const [h, s, c, p, cab] = AP[k]; D.VILA[k].cor = { h, s, c, p, cab }; }
  D.FALAS = {
    zulmira: ['O forno já está quente desde cedo. Se sobrar ovo na sua fazenda, já sabe quem procurar.', 'A Aurora comprava dois pães todo dia. Um era para os passarinhos.', 'Sente um pouco, criança. A roça não foge.', 'Fiz bolo demais de novo. Fiz de propósito, para falar a verdade.'],
    tiao: ['O lago está calmo. Peixe grande gosta de lago calmo.', 'Pescar é esperar com um bom motivo.', 'Já vi um peixe-lua. Ninguém acreditou, e tudo bem.', 'Quando chove, eu fico. Quem corre da chuva não conhece o rio.'],
    lia: ['Achei uma flor que não está em nenhum dos meus livros!', 'As plantas sabem a estação antes da gente. Repare nas folhas.', 'Seu solo melhorou muito. Dá para sentir pelo cheiro.', 'Eu converso com as mudas, sim. Elas são ótimas ouvintes.'],
    bento: ['Ferro bom canta quando a gente bate.', 'Não desça na mina com espada cega. Estou falando sério.', 'Hm. Bom trabalho com aquela cerca.', 'Tenho um rubi que brilha diferente no inverno. Um dia eu mostro.'],
    ceu: ['Estou presa no segundo verso. Rima com "abóbora"?', 'Tem música em tudo aqui. No moinho, na chuva, no seu andar.', 'Ontem toquei até tarde. Espero que ninguém tenha reclamado!', 'Quando eu tocar na cidade grande, vou contar deste lugar.'],
    otto: ['Devagar perto das colmeias. Elas são boas, só não gostam de pressa.', 'Conserva boa é paciência dentro de um vidro.', 'O mel deste ano ficou com gosto de laranjeira.', 'Uma abelha pousou no meu nariz e eu espirrei. Fizemos as pazes.'],
    dora: ['Chegaram sementes novas! Quer dizer, novas para a prateleira.', 'Se planta fora da estação, cresce pela metade do ritmo. Sempre aviso.', 'Olhe só, movimento na loja! Vou até ajeitar o balcão.', 'A gente vende barato para o vizinho e dorme em paz.'],
    anselmo: ['Metade das prateleiras do museu ainda espera por você.', 'Cada caco conta uma história. Alguns contam até duas.', 'Por favor, não limpe os achados com a camisa.', 'O vale é bem mais velho do que parece, sabia?'],
    iris: ['Está dormindo direito? Sua cara diz que não.', 'Mais um arranhão da mina? Sente aqui, vai arder um pouquinho.', 'Couve cura quase tudo. O resto é descanso.', 'Vim por um mês. Já faz seis anos.'],
    teo: ['Você já viu uma gosma de perto? Ela pula MESMO?', 'Quando eu crescer, vou até o fundo da mina!', 'A vó disse que não posso ter uma vaca no quarto.', 'Aposto que chego na ponte antes de você!'],
  };
  D.FALA_AMIGO = 'Que bom ver você por aqui. A vila fica melhor nesses dias.';
  D.FALA_PAR = 'Hoje cuido da casa e você cuida da roça. À noite a gente divide o pão.';

  // monstros: aparecem a partir do andar "de"
  D.MONSTROS = {
    gosma:    { nome: 'Gosma', de: 1, hp: 1, dano: 1, cai: 'geleia' },
    morcego:  { nome: 'Morcego', de: 12, hp: .8, dano: 1.25, cai: 'asa' },
    casca:    { nome: 'Casca-dura', de: 28, hp: 1.5, dano: .9, cai: 'casco' },
    fantasma: { nome: 'Assombro', de: 48, hp: 1.1, dano: 1.2, cai: 'veu' },
    vulto:    { nome: 'Vulto', de: 72, hp: 1.3, dano: 1.3, cai: 'nucleo' },
  };
  D.TEMAS = [[1, 'Galerias de terra'], [25, 'Gruta gelada'], [50, 'Fornalha antiga'], [75, 'Fundo de cristal']];

  // pratos: duram 5 dias de jogo; só um por vez
  D.PRATOS = {
    ovofrito: { nome: 'Ovo frito', pede: { ovo: 2 }, ef: 'trab', v: .1, nv: 11, cor: '#ffd84a' },
    sopa:     { nome: 'Sopa da roça', pede: { nabo: 5, batata: 3 }, ef: 'cresc', v: .15, nv: 12, cor: '#d98a3c' },
    assado:   { nome: 'Peixe assado', pede: { sardinha: 4 }, ef: 'combate', v: .3, nv: 12, cor: '#a8b8c8' },
    pamonha:  { nome: 'Pamonha', pede: { milho: 6 }, ef: 'venda', v: .1, nv: 13, cor: '#ffcf33' },
    salada:   { nome: 'Salada fresca', pede: { tomate: 4, couve: 2 }, ef: 'trab', v: .2, nv: 15, cor: '#5fb83c' },
    bolo:     { nome: 'Bolo de leite', pede: { leite: 3, ovo: 3 }, ef: 'animal', v: .3, nv: 16, cor: '#fff0c8' },
    moqueca:  { nome: 'Moqueca', pede: { truta: 3, tomate: 4 }, ef: 'pesca', v: .4, nv: 17, cor: '#ee7a2c' },
    torta:    { nome: 'Torta de abóbora', pede: { abobora: 4, leite: 2 }, ef: 'cresc', v: .3, nv: 18, cor: '#e8822a' },
    tortam:   { nome: 'Torta de morango', pede: { morango: 6, mel: 1 }, ef: 'venda', v: .2, nv: 20, cor: '#ee3a50' },
    banquete: { nome: 'Banquete do vale', pede: { melancia: 4, trufa: 1, dourado: 1 }, ef: 'trab', v: .35, nv: 24, cor: '#c8508a' },
  };
  D.DIAS_PRATO = 5;
  D.EFEITO = { trab: 'velocidade de trabalho', cresc: 'crescimento', combate: 'dano nos monstros', venda: 'todas as vendas', animal: 'produtos animais', pesca: 'velocidade de pesca' };

  // museu: de = onde se acha; prof = andar mínimo
  D.MUSEU = {
    vaso: ['Vaso rachado', 'mata'], moedaant: ['Moeda antiga', 'mata'], flauta: ['Flauta de osso', 'mata'], boneca: ['Boneca de pano', 'mata'], mascara: ['Máscara de barro', 'mata'],
    fossil: ['Concha fóssil', 'lago'], chave: ['Chave enferrujada', 'lago'], relogio: ['Relógio parado', 'lago'], garrafa: ['Carta na garrafa', 'lago'], dente: ['Dente gigante', 'lago'],
    quartzo: ['Quartzo', 'mina', 1], malaquita: ['Malaquita', 'mina', 5], topazio: ['Topázio', 'mina', 12], olhotigre: ['Olho-de-tigre', 'mina', 20], aguamar: ['Água-marinha', 'mina', 26],
    esmeralda: ['Esmeralda', 'mina', 38], opala: ['Opala', 'mina', 46], obsidiana: ['Obsidiana', 'mina', 55], perola: ['Pérola negra', 'mina', 70], diamante: ['Diamante', 'mina', 82],
  };
  Object.keys(D.MUSEU).forEach((k, i) => { D.ITENS[k] = { nome: D.MUSEU[k][0], cat: 'museu', preco: 60 + i * 35 }; });
  D.PREMIOS_MUSEU = [[5, '3.000 moedas'], [10, 'Equipe trabalha 10% mais rápido'], [15, '60.000 moedas'], [20, '+20% em todas as vendas']];

  // um festival por estação, no dia 5
  D.DIA_FESTA = 4;
  D.FESTAS = [
    { nome: 'Festa das Flores', txt: 'A praça amanheceu coberta de pétalas, e todo mundo trouxe algo da própria horta.' },
    { nome: 'Noite das Lanternas', txt: 'Lanternas de papel balançam sobre a praça até o último acorde da Céu.' },
    { nome: 'Feira da Colheita', txt: 'As bancas estão cheias. Os jurados provam de tudo, inclusive o que não devem.' },
    { nome: 'Festa da Neve', txt: 'Tem chocolate quente, fogueira e um boneco de neve com o chapéu do Tião.' },
  ];

  D.CUSTO_CASAMENTO = 50000;

  D.SALAS = {
    despensa: { nome: 'Despensa', pede: { nabo: 30, batata: 25, milho: 20 }, premio: 'Plantas crescem 15% mais rápido' },
    aquario:  { nome: 'Aquário', pede: { sardinha: 20, truta: 10, dourado: 2 }, premio: 'Pesca 30% mais rápida' },
    caldeira: { nome: 'Caldeira', pede: { cobre: 30, ferro: 20, ametista: 3 }, premio: 'Mineração 30% mais rápida' },
    curral:   { nome: 'Curral', pede: { ovo: 60, leite: 30, la: 12 }, premio: 'Animais produzem 30% mais rápido' },
    mural:    { nome: 'Jardim de vidro', pede: { abobora: 50, melancia: 25, conserva: 40 }, premio: 'Estufa: nenhuma planta sofre fora da estação' },
    cofre:    { nome: 'Cofre', pede: { trufa: 15, uva: 50, rubi: 5 }, premio: '+25% em todas as vendas' },
  };

  // nível da fazenda em que cada coisa é liberada (plantas usam o nv de D.CULTIVOS)
  D.LIBERA = { mata: 2, galinheiro: 3, galinha: 3, adubo: 4, vila: 5, ajudante: 6, pier: 7, mina: 8, casa: 8, ferr: 9, pato: 9, apiario: 10, tacho: 10, cozinha: 11, estabulo: 12, vaca: 12, irrigador: 13, botas: 12, coelho: 11, oficina: 13, cabra: 14, museu: 14, salas: 15, legado: 15, ovelha: 16, porco: 18 };
  // lugares e serviços que o nível abre, para mostrar na tela: [nome, ícone]
  D.ABRE = { mata: ['Cortar lenha na mata', 'machado'], vila: ['Caminho para a vila', 'coracao'], ajudante: ['Contratar ajudantes', 'gente'], ferr: ['Melhorar ferramentas', 'enxada'], tacho: ['Tachos de conserva', 'conserva'], museu: ['Museu do vale', 'museu'], salas: ['Restaurar a Casa do Vale', 'casa'], legado: ['Passar a fazenda adiante', 'carta'] };
  // enfeites: aparecem no mapa e cada um dá +1% nas vendas
  D.ENFEITES = {
    espantalho: { nome: 'Espantalho', nv: 3, custo: { g: 80, madeira: 5 } },
    vasos:      { nome: 'Barris de flores', nv: 4, custo: { g: 200, madeira: 10 } },
    trilha:     { nome: 'Trilhas de tábua', nv: 5, custo: { g: 350, madeira: 25 } },
    mascote:    { nome: 'Furão de estimação', nv: 6, custo: { g: 600 } },
    pomar:      { nome: 'Árvores frutíferas', nv: 7, custo: { g: 900 } },
    lampioes:   { nome: 'Lampiões', nv: 9, custo: { g: 1500, cobre: 6 } },
    cerca:      { nome: 'Cercas da roça', nv: 10, custo: { g: 2200, madeira: 60 } },
    poco:       { nome: 'Poço de pedra', nv: 11, custo: { g: 3500, pedra: 60 } },
    balanco:    { nome: 'Cadeira de balanço', nv: 12, custo: { g: 5000, madeira: 60 } },
    luzes:      { nome: 'Varal de luzes', nv: 13, custo: { g: 8000, cobre: 20 } },
    baus:       { nome: 'Baús coloridos', nv: 15, custo: { g: 14000, madeira: 150 } },
    bancada:    { nome: 'Bancada de jardim', nv: 17, custo: { g: 30000, madeira: 200 } },
    moinho:     { nome: 'Moinho de vento', nv: 19, custo: { g: 80000, madeira: 300, pedra: 250 } },
  };
  D.NV_MAX = 30;

  const salasOk = s => Object.values(s.salas).filter(x => x === true).length;
  D.METAS = [
    { txt: 'Colha 5 nabos', v: s => [s.st.colh, 5], g: 20 },
    { txt: 'Tenha 6 canteiros', v: s => [s.canteiros.length, 6], g: 40 },
    { txt: 'Junte 15 de madeira na mata', v: s => [s.st.madeira, 15], g: 60 },
    { txt: 'Construa o galinheiro', v: s => [s.obras.galinheiro, 1], g: 120 },
    { txt: 'Tenha 2 galinhas', v: s => [s.animais.galinha, 2], g: 150 },
    { txt: 'Dê comida aos animais 20 vezes', v: s => [s.st.racao, 20], g: 200 },
    { txt: 'Coloque um enfeite na fazenda', v: s => [Object.keys(s.enf).length, 1], g: 150 },
    { txt: 'Dê um presente a alguém da vila', v: s => [s.st.presentes, 1], g: 200 },
    { txt: 'Adote um bicho de estimação', v: s => [Object.keys(s.pets).length, 1], g: 300 },
    { txt: 'Contrate seu primeiro ajudante', v: s => [s.gente.length - 1, 1], g: 300 },
    { txt: 'Construa o píer', v: s => [s.obras.pier, 1], g: 300 },
    { txt: 'Abra a mina', v: s => [s.obras.mina, 1], g: 400 },
    { txt: 'Chegue ao andar 5 da mina', v: s => [s.andar, 5], g: 500 },
    { txt: 'Reforme a casa', v: s => [s.obras.casa, 1], g: 800 },
    { txt: 'Melhore uma ferramenta', v: s => [Object.values(s.ferr).reduce((a, b) => a + b, 0), 1], g: 800 },
    { txt: 'Construa o apiário', v: s => [s.obras.apiario, 1], g: 1000 },
    { txt: 'Monte um tacho de conservas', v: s => [s.tachos.length, 1], g: 1200 },
    { txt: 'Cozinhe um prato', v: s => [s.st.pratos, 1], g: 1500 },
    { txt: 'Construa o estábulo', v: s => [s.obras.estabulo, 1], g: 2500 },
    { txt: 'Tenha 5 enfeites', v: s => [Object.keys(s.enf).length, 5], g: 3000 },
    { txt: 'Faça 10 produtos na oficina', v: s => [s.st.arte, 10], g: 3500 },
    { txt: 'Instale irrigadores', v: s => [s.obras.irrigador, 1], g: 4000 },
    { txt: 'Doe 5 peças ao museu', v: s => [Object.keys(s.museu).length, 5], g: 12000 },
    { txt: 'Derrote 25 monstros', v: s => [s.st.monstros, 25], g: 8000 },
    { txt: 'Restaure uma sala da Casa do Vale', v: s => [salasOk(s), 1], g: 10000 },
    { txt: 'Chegue ao andar 30 da mina', v: s => [s.andar, 30], g: 15000 },
    { txt: 'Chegue ao nível 20 da fazenda', v: s => [s.fz.nv, 20], g: 50000 },
    { txt: 'Case com alguém da vila', v: s => [s.par ? 1 : 0, 1], g: 40000 },
    { txt: 'Restaure a Casa do Vale inteira', v: s => [salasOk(s), 6], g: 250000 },
    { txt: 'Passe a fazenda para a próxima geração', v: s => [s.geracao, 2], g: 1000 },
  ];

  // Mapa da fazenda em blocos de 16 px (72 x 50)
  D.POS = [];
  // blocos de 3 x 3 separados por trilhas, na ordem em que são abertos
  D.BLOCOS = [[28, 15], [32, 15], [28, 19], [32, 19], [24, 15], [36, 15], [24, 19], [36, 19], [28, 23], [32, 23], [24, 23], [36, 23]];
  D.BLOCOS.forEach(([bx, by]) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) D.POS.push([bx + x, by + y]); });
  D.LOCAL = { mata: [20.2, 16], mina: [55.5, 11.5], lago: [49.7, 19.5] };

  G.D = D;
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
