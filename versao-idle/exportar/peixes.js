/* Todos os peixes: dados (lidos por dados.js) e desenho (usado por exportar.js).
   id: [nome, raridade 0-4, preço, nível, estação (-1 = todas), hora ('dia'/'noite'), só na chuva, lugar ('lago'/'rio'/'mar'), tamanho em cm, dica, forma, cor, barriga, padrão, cor do padrão] */
(function (raiz) {
  const T = -1, L = {
    sardinha: ['Sardinha', 0, 30, 1, T, '', 0, '', [10, 22], '', 'fino', '#7898b8', '#dce8f0', 'pinta', '#4a6484'],
    tilapia: ['Tilápia', 0, 45, 1, T, '', 0, '', [18, 40], '', 'alto', '#8a9a70', '#e4deb0', 'faixa', '#66764c'],
    lambari: ['Lambari', 0, 24, 1, T, 'dia', 0, '', [6, 14], '', 'mini', '#c8ccd8', '#f8f4e0', 'rabo', '#e84830'],
    piaba: ['Piaba', 0, 26, 1, T, '', 0, 'rio', [6, 15], '', 'mini', '#d8b84c', '#fcf0b8', 'linha', '#8a6420'],
    acara: ['Acará', 0, 38, 1, T, 'dia', 0, 'lago', [10, 24], '', 'alto', '#3f9a94', '#a8e4c8', 'faixa', '#205a64'],
    cascudo: ['Cascudo', 0, 40, 1, T, 'noite', 0, '', [15, 35], '', 'bagre', '#6a5440', '#b8986c', 'pinta', '#3a2a20'],
    manjuba: ['Manjuba', 0, 22, 1, T, '', 0, 'rio', [5, 12], '', 'mini', '#a8dce4', '#ffffff', 'linha', '#e8f8ff'],
    carpa: ['Carpa', 0, 52, 2, T, '', 0, 'lago', [25, 60], '', 'normal', '#b08838', '#f0d890', 'escama', '#80602a'],
    truta: ['Truta', 1, 75, 2, T, '', 0, '', [22, 50], '', 'normal', '#b8704a', '#f8b8a0', 'pinta', '#6a3424'],
    camarao: ['Camarão do rio', 1, 65, 2, T, 'noite', 0, 'rio', [5, 14], '', 'camarao', '#f0886c', '#ffd0b8', '', ''],
    caranguejo: ['Caranguejo', 1, 72, 2, 1, 'dia', 0, '', [8, 18], '', 'caranguejo', '#e8502c', '#ffb080', '', ''],
    piranha: ['Piranha', 1, 90, 3, T, '', 0, 'rio', [15, 33], '', 'alto', '#4c5870', '#f04c34', 'dente', '#ffffff'],
    bagre: ['Bagre', 1, 85, 3, T, 'noite', 0, '', [30, 80], '', 'bagre', '#7c7c94', '#dcd8e4', '', ''],
    traira: ['Traíra', 1, 98, 3, T, 'noite', 0, 'lago', [25, 55], '', 'fino', '#5c5c34', '#c8bc7c', 'faixa', '#34341c'],
    curimba: ['Curimbatá', 1, 80, 3, 0, '', 0, 'rio', [30, 60], '', 'normal', '#9cacb4', '#f0f0e4', 'escama', '#6c7c88'],
    corvina: ['Corvina', 1, 95, 4, 2, '', 0, '', [30, 70], '', 'normal', '#c0b0a0', '#fff4e0', 'linha', '#8a7464'],
    pacu: ['Pacu', 1, 110, 4, 1, 'dia', 0, '', [30, 65], '', 'alto', '#586878', '#f0b84c', 'escama', '#3c4858'],
    tucunare: ['Tucunaré', 1, 125, 4, T, 'dia', 0, '', [30, 75], '', 'normal', '#c8ac28', '#f8e88a', 'faixa', '#4a5420'],
    dourado: ['Dourado', 2, 210, 5, T, 'dia', 0, '', [45, 100], '', 'normal', '#f09c20', '#fce07a', 'escama', '#c06c10'],
    matrinxa: ['Matrinxã', 2, 190, 5, 2, '', 0, 'rio', [30, 80], '', 'fino', '#e07c50', '#fce0b0', 'rabo', '#b02c20'],
    tambaqui: ['Tambaqui', 2, 230, 5, 1, '', 0, 'lago', [50, 110], '', 'alto', '#34445c', '#a8b468', 'escama', '#202c40'],
    pintado: ['Pintado', 2, 260, 6, T, 'noite', 0, 'rio', [60, 160], '', 'bagre', '#b8bcc8', '#ffffff', 'pinta', '#1c1c2c'],
    baiacu: ['Baiacu', 2, 220, 6, 1, '', 0, '', [12, 30], '', 'bola', '#e8c040', '#fffbe0', 'pinta', '#8a6420'],
    enguia: ['Enguia elétrica', 2, 270, 6, T, '', 1, '', [60, 180], '', 'enguia', '#3c5088', '#7ce0f8', '', '#fff070'],
    arraia: ['Arraia do rio', 2, 330, 7, T, 'noite', 0, 'rio', [40, 90], '', 'raia', '#8c6448', '#d8b088', 'pinta', '#f8dc90'],
    koi: ['Carpa koi', 2, 310, 7, 0, 'dia', 0, 'lago', [35, 80], '', 'normal', '#ffffff', '#fff4ec', 'mancha', '#f04c24'],
    salmao: ['Salmão', 2, 280, 7, 2, '', 0, 'rio', [50, 110], '', 'fino', '#e8604c', '#ffc8a8', 'rabo', '#5c8058'],
    peixegelo: ['Peixe-gelo', 2, 290, 6, 3, '', 0, '', [20, 45], '', 'fino', '#8cd8f4', '#f4feff', 'cristal', '#ffffff'],
    axolote: ['Axolote', 2, 340, 8, 3, 'noite', 0, 'lago', [15, 30], '', 'axolote', '#f8a8c4', '#ffe4ec', '', '#e84880'],
    pirarucu: ['Pirarucu', 3, 620, 8, 1, '', 0, 'lago', [120, 280], '', 'enguia', '#8a3c40', '#f08c6c', 'escama', '#f04c34'],
    jau: ['Jaú', 3, 560, 8, T, 'noite', 0, 'rio', [90, 170], '', 'bagre', '#5c4c2c', '#c8a848', 'mancha', '#34281c'],
    piraiba: ['Piraíba', 3, 720, 9, T, '', 1, 'rio', [150, 300], '', 'bagre', '#4c6c94', '#f0f4fc', 'linha', '#a8d0f0'],
    esturjao: ['Esturjão', 3, 680, 9, 2, 'dia', 0, 'lago', [100, 240], '', 'fino', '#5c5470', '#c8b8c8', 'cristal', '#ece0f0'],
    lula: ['Lula do luar', 3, 640, 9, T, 'noite', 0, 'lago', [30, 90], '', 'lula', '#c06ce8', '#f8d0ff', '', '#7cf0ff'],
    arcoiris: ['Peixe arco-íris', 3, 780, 10, 0, '', 1, '', [20, 45], '', 'alto', '#f05c8c', '#8ce0ff', 'arco', ''],
    peixecristal: ['Peixe-cristal', 3, 820, 10, 3, 'noite', 0, '', [25, 50], '', 'alto', '#6cc4f8', '#e0f8ff', 'cristal', '#ffffff'],
    peixelua: ['Peixe-lua', 4, 1500, 10, T, 'noite', 0, '', [80, 200], '', 'bola', '#5a68d8', '#d8ecfc', 'brilho', '#fff4a0'],
    florido: ['Rei das Flores', 4, 2400, 11, 0, 'dia', 0, 'lago', [90, 150], '', 'normal', '#f470b0', '#fff0c0', 'flor', '#fff060'],
    solar: ['Peixe-sol', 4, 2600, 11, 1, 'dia', 0, 'rio', [90, 160], '', 'alto', '#ff9018', '#fff080', 'coroa', '#ffe040'],
    folhadouro: ['Folha-de-ouro', 4, 2500, 11, 2, '', 0, 'lago', [80, 140], '', 'normal', '#d85c1c', '#ffd850', 'brilho', '#fff4a0'],
    dragaogelo: ['Dragão de gelo', 4, 3000, 12, 3, '', 0, 'rio', [150, 320], '', 'enguia', '#4c8ce8', '#e0fcff', 'coroa', '#c8f8ff'],
    // mar da praia da vila
    sardinhamar: ['Sardinha-do-mar', 0, 34, 1, T, '', 0, 'mar', [12, 25], '', 'mini', '#4c84c4', '#e4f4ff', 'linha', '#2c4c84'],
    parati: ['Parati', 0, 42, 1, T, 'dia', 0, 'mar', [18, 40], '', 'fino', '#a8b8b0', '#f8fff4', 'escama', '#7c8c88'],
    siriazul: ['Siri azul', 1, 88, 2, T, '', 0, 'mar', [8, 20], '', 'caranguejo', '#4c98e0', '#c8ecff', '', ''],
    palhaco: ['Peixe-palhaço', 1, 105, 3, T, 'dia', 0, 'mar', [6, 13], '', 'alto', '#f87820', '#ffc060', 'faixa', '#ffffff'],
    robalo: ['Robalo', 1, 130, 4, T, '', 0, 'mar', [40, 95], '', 'fino', '#a8a88c', '#f8f4d8', 'linha', '#4c4c3c'],
    polvo: ['Polvo', 2, 290, 5, T, 'noite', 0, 'mar', [30, 90], '', 'lula', '#e05c5c', '#ffc4b0', '', '#ffffff'],
    cirurgiao: ['Cirurgião-azul', 2, 270, 5, 1, 'dia', 0, 'mar', [15, 31], '', 'alto', '#2c58e0', '#5c90ff', 'rabo', '#ffe030'],
    garoupa: ['Garoupa', 2, 310, 6, T, '', 0, 'mar', [50, 120], '', 'normal', '#a04c38', '#f0b890', 'mancha', '#6c2c24'],
    atum: ['Atum', 2, 340, 7, T, 'dia', 0, 'mar', [80, 200], '', 'fino', '#2c4470', '#dce8f4', 'rabo', '#f0c830'],
    peixeespada: ['Peixe-espada', 3, 740, 8, 1, '', 0, 'mar', [120, 290], '', 'enguia', '#5c6cb0', '#e4ecff', 'linha', '#b4c8ff'],
    raiamanta: ['Raia-manta', 3, 860, 9, T, 'noite', 0, 'mar', [200, 480], '', 'raia', '#34406c', '#c0d0f0', 'pinta', '#8cb4ff'],
    reidomar: ['Rei do Mar', 4, 3800, 11, T, '', 0, 'mar', [150, 350], '', 'normal', '#18b0b8', '#fff0a0', 'coroa', '#ffd840'],
    // folha do jogador: o último número é a vara mínima (1 bambu, 2 fibra, 3 aço, 4 irídio, 5 celestial)
    /* ordem da folha: vairao|pardelha|gobio|escalo|brilhantino|rosadinho|boga|anchova|eperlano|perca|camaraorosa|trutariacho|bagrecabecudo|carpadourada|branquiazul|enguialodo|robalopedra|percaprata|percaouro|lucinho|tenca|percasol|brema|tainha|peixegato|peixebranco|corvinaverm|trutapintada|robaloriscado|timalo|peixeagulha|olhovidro|lucio|lucioperca|amia|halibute|pargo|barracuda|cacao|bacalhaupedra|esturjaoverde|cavala|atumamarelo|cavalawahoo|douradomar|olhete|peixevela|marlim|mahimahi|tarpao|tubaraotigre|tubaraomartelo|moreia|arraiaeletrica|enguialava|carpavazio|tubaraofantasma|diaboabissal|dragonete|trutaprisma|aguavivalunar|esturjaoestrela|raiacristal|kraken|enguianebulosa|peixefenix|baleiacosmica */
    vairao: ['Vairão', 0, 25, 1, -1, '', 0, '', [4, 10], '', 'folha', '', '', '', '', 1],
    pardelha: ['Pardelha', 0, 35, 1, -1, '', 0, 'rio', [12, 30], '', 'folha', '', '', '', '', 1],
    gobio: ['Góbio', 0, 40, 1, -1, '', 0, 'rio', [8, 16], '', 'folha', '', '', '', '', 1],
    escalo: ['Escalo', 0, 45, 1, -1, 'dia', 0, 'rio', [20, 45], '', 'folha', '', '', '', '', 1],
    brilhantino: ['Brilhantino', 0, 50, 1, -1, 'dia', 0, '', [7, 18], '', 'folha', '', '', '', '', 1],
    rosadinho: ['Rosadinho', 0, 55, 1, 0, '', 0, 'lago', [4, 10], '', 'folha', '', '', '', '', 1],
    boga: ['Boga', 0, 60, 1, -1, '', 0, 'rio', [12, 28], '', 'folha', '', '', '', '', 1],
    anchova: ['Anchova', 0, 65, 1, -1, '', 0, 'mar', [8, 20], '', 'folha', '', '', '', '', 1],
    eperlano: ['Eperlano', 0, 75, 1, -1, 'noite', 0, 'mar', [9, 22], '', 'folha', '', '', '', '', 1],
    perca: ['Perca', 0, 80, 1, -1, 'dia', 0, '', [15, 40], '', 'folha', '', '', '', '', 1],
    camaraorosa: ['Camarão-rosa', 0, 85, 1, -1, '', 0, 'mar', [6, 16], '', 'folha', '', '', '', '', 1],
    trutariacho: ['Truta-de-riacho', 0, 90, 1, -1, '', 0, 'rio', [18, 45], '', 'folha', '', '', '', '', 1],
    bagrecabecudo: ['Bagre-cabeçudo', 0, 92, 1, -1, 'noite', 0, 'lago', [20, 45], '', 'folha', '', '', '', '', 1],
    carpadourada: ['Carpa-dourada', 0, 95, 1, -1, '', 0, 'lago', [25, 70], '', 'folha', '', '', '', '', 1],
    branquiazul: ['Brânquia-azul', 0, 95, 1, -1, 'dia', 0, 'lago', [12, 30], '', 'folha', '', '', '', '', 1],
    enguialodo: ['Enguia-do-lodo', 1, 100, 1, -1, 'noite', 0, 'lago', [40, 90], '', 'folha', '', '', '', '', 2],
    robalopedra: ['Robalo-de-pedra', 1, 105, 1, -1, '', 0, 'rio', [16, 38], '', 'folha', '', '', '', '', 2],
    percaprata: ['Perca-prateada', 1, 110, 1, -1, '', 0, 'lago', [18, 40], '', 'folha', '', '', '', '', 2],
    percaouro: ['Perca-dourada', 1, 115, 1, -1, 'dia', 0, 'rio', [25, 60], '', 'folha', '', '', '', '', 2],
    lucinho: ['Lucinho', 1, 120, 1, -1, '', 0, 'lago', [30, 60], '', 'folha', '', '', '', '', 2],
    tenca: ['Tenca', 1, 125, 1, -1, '', 0, 'lago', [25, 60], '', 'folha', '', '', '', '', 2],
    percasol: ['Perca-sol', 1, 130, 1, 1, 'dia', 0, 'lago', [12, 28], '', 'folha', '', '', '', '', 2],
    brema: ['Brema', 1, 132, 1, -1, '', 0, 'rio', [30, 65], '', 'folha', '', '', '', '', 2],
    tainha: ['Tainha', 1, 138, 1, -1, '', 0, 'mar', [30, 80], '', 'folha', '', '', '', '', 2],
    peixegato: ['Peixe-gato', 1, 150, 1, -1, 'noite', 0, 'rio', [40, 110], '', 'folha', '', '', '', '', 2],
    peixebranco: ['Peixe-branco', 1, 155, 1, 3, '', 0, 'lago', [25, 60], '', 'folha', '', '', '', '', 2],
    corvinaverm: ['Corvina-vermelha', 1, 160, 1, -1, '', 0, 'mar', [40, 110], '', 'folha', '', '', '', '', 2],
    trutapintada: ['Truta-pintada', 1, 165, 1, -1, '', 0, 'rio', [25, 70], '', 'folha', '', '', '', '', 2],
    robaloriscado: ['Robalo-riscado', 2, 170, 1, -1, '', 0, 'mar', [40, 120], '', 'folha', '', '', '', '', 3],
    timalo: ['Tímalo', 2, 175, 1, 2, '', 0, 'rio', [25, 55], '', 'folha', '', '', '', '', 3],
    peixeagulha: ['Peixe-agulha', 2, 180, 1, -1, '', 0, '', [60, 150], '', 'folha', '', '', '', '', 3],
    olhovidro: ['Olho-de-vidro', 2, 185, 1, -1, 'noite', 0, 'lago', [35, 90], '', 'folha', '', '', '', '', 3],
    lucio: ['Lúcio', 2, 190, 1, -1, '', 0, 'lago', [50, 130], '', 'folha', '', '', '', '', 3],
    lucioperca: ['Lucioperca', 2, 195, 1, -1, 'noite', 0, 'rio', [40, 100], '', 'folha', '', '', '', '', 3],
    amia: ['Amia', 2, 200, 1, -1, '', 0, 'lago', [40, 85], '', 'folha', '', '', '', '', 3],
    halibute: ['Halibute', 2, 210, 1, 3, '', 0, 'mar', [60, 220], '', 'folha', '', '', '', '', 3],
    pargo: ['Pargo', 2, 220, 1, -1, 'dia', 0, 'mar', [30, 90], '', 'folha', '', '', '', '', 3],
    barracuda: ['Barracuda', 2, 230, 1, -1, 'dia', 0, 'mar', [60, 180], '', 'folha', '', '', '', '', 3],
    cacao: ['Cação', 2, 235, 1, -1, 'noite', 0, 'mar', [60, 150], '', 'folha', '', '', '', '', 3],
    bacalhaupedra: ['Bacalhau-das-pedras', 2, 240, 1, -1, '', 0, 'mar', [50, 140], '', 'folha', '', '', '', '', 3],
    esturjaoverde: ['Esturjão-verde', 2, 245, 1, -1, '', 0, 'rio', [90, 250], '', 'folha', '', '', '', '', 3],
    cavala: ['Cavala', 3, 250, 1, -1, '', 0, 'mar', [50, 150], '', 'folha', '', '', '', '', 4],
    atumamarelo: ['Atum-amarelo', 3, 260, 1, -1, 'dia', 0, 'mar', [80, 220], '', 'folha', '', '', '', '', 4],
    cavalawahoo: ['Cavala-riscada', 3, 270, 1, -1, '', 0, 'mar', [90, 230], '', 'folha', '', '', '', '', 4],
    douradomar: ['Dourado-do-mar', 3, 280, 1, 1, '', 0, 'mar', [60, 180], '', 'folha', '', '', '', '', 4],
    olhete: ['Olhete', 3, 290, 1, -1, '', 0, 'mar', [70, 190], '', 'folha', '', '', '', '', 4],
    peixevela: ['Peixe-vela', 3, 300, 1, -1, 'dia', 0, 'mar', [170, 330], '', 'folha', '', '', '', '', 4],
    marlim: ['Marlim-azul', 3, 310, 1, -1, 'dia', 0, 'mar', [200, 480], '', 'folha', '', '', '', '', 4],
    mahimahi: ['Mahi-mahi', 3, 330, 1, 1, 'dia', 0, 'mar', [70, 200], '', 'folha', '', '', '', '', 4],
    tarpao: ['Tarpão', 3, 350, 1, -1, '', 0, 'mar', [100, 240], '', 'folha', '', '', '', '', 4],
    tubaraotigre: ['Tubarão-tigre', 3, 370, 1, -1, 'noite', 0, 'mar', [200, 500], '', 'folha', '', '', '', '', 4],
    tubaraomartelo: ['Tubarão-martelo', 3, 380, 1, -1, '', 0, 'mar', [200, 600], '', 'folha', '', '', '', '', 4],
    moreia: ['Moreia', 3, 385, 1, -1, 'noite', 0, 'mar', [80, 300], '', 'folha', '', '', '', '', 4],
    arraiaeletrica: ['Arraia-elétrica', 3, 390, 1, -1, '', 0, 'mar', [50, 180], '', 'folha', '', '', '', '', 4],
    enguialava: ['Enguia de lava', 3, 420, 1, -1, '', 0, 'lago', [80, 200], '', 'folha', '', '', '', '', 5],
    carpavazio: ['Carpa do vazio', 3, 450, 1, -1, 'noite', 0, 'lago', [50, 120], '', 'folha', '', '', '', '', 5],
    tubaraofantasma: ['Tubarão-fantasma', 3, 480, 1, -1, 'noite', 0, 'mar', [200, 500], '', 'folha', '', '', '', '', 5],
    diaboabissal: ['Diabo-negro abissal', 3, 510, 1, -1, 'noite', 0, 'mar', [40, 120], '', 'folha', '', '', '', '', 5],
    dragonete: ['Dragonete', 3, 550, 1, -1, '', 0, 'rio', [20, 60], '', 'folha', '', '', '', '', 5],
    trutaprisma: ['Truta-prisma', 3, 590, 1, -1, 'dia', 0, 'rio', [30, 80], '', 'folha', '', '', '', '', 5],
    aguavivalunar: ['Água-viva lunar', 3, 630, 1, -1, 'noite', 0, 'mar', [30, 200], '', 'folha', '', '', '', '', 5],
    esturjaoestrela: ['Esturjão-estrela', 4, 720, 1, -1, '', 0, 'rio', [100, 300], '', 'folha', '', '', '', '', 5],
    raiacristal: ['Raia de cristal', 4, 760, 1, -1, '', 0, 'mar', [100, 400], '', 'folha', '', '', '', '', 5],
    kraken: ['Kraken das profundezas', 4, 840, 1, -1, '', 1, 'mar', [300, 900], '', 'folha', '', '', '', '', 5],
    enguianebulosa: ['Enguia-nebulosa', 4, 880, 1, -1, 'noite', 0, 'lago', [100, 300], '', 'folha', '', '', '', '', 5],
    peixefenix: ['Peixe-fênix', 4, 950, 1, -1, 'dia', 0, 'lago', [40, 110], '', 'folha', '', '', '', '', 5],
    baleiacosmica: ['Baleia cósmica', 4, 990, 1, -1, '', 0, 'mar', [900, 2500], '', 'folha', '', '', '', '', 5],
    boitata: ['Boitatá', 4, 4500, 13, T, 'noite', 1, '', [200, 500], '', 'enguia', '#e83c1c', '#ffd040', 'fogo', '#ffe860'] };
  const RAR = ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'];
  const dados = {}; for (const k in L) { const [nome, rar, preco, nv, est, hora, chuva, lugar, tam] = L[k], vara = L[k][15] || 0; dados[k] = { nome, rar, preco, nv, est, hora, chuva: !!chuva, lugar, tam, ...(vara ? { vara } : {}), peso: [100, 42, 15, 5, 1.4][rar], dif: Math.round(([.55, 1, 1.5, 1.95, 2.2][rar] + (nv % 4) * .05) * 100) / 100 }; }
  if (typeof module !== 'undefined') { module.exports = { dados, RAR }; return; }

  /* ---- desenho 16x16, virado para a esquerda ---- */
  const X = raiz.PX, { Ra, C } = X;
  raiz.PEIXES = L;
  raiz.desenhaPeixe = k => q => {
    const [, rar, , , , , , , , , forma, cor, bar, pad, cp] = L[k], r = Ra(cor), b = Ra(bar), dentro = (x, y) => q.g(x, y), so = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (dentro(x, y)) q.s(x, y, c); };
    let ox = 4, oy = 7, olho = true;
    const corpo = (cx, cy, rx, ry, rabo = 1) => {
      if (rabo) for (let i = 0; i < 4; i++) for (let j = -i - 1; j <= i + 1; j++) { if (i === 3 && Math.abs(j) < 2) continue; q.s(cx + rx - 1 + i, cy + j, r[j < 0 ? 4 : 2]); }
      for (let i = 0; i < 6; i++) q.s(cx - 2 + i, cy - ry - (i > 0 && i < 4 ? 1 : 0), r[i % 2 ? 1 : 2]).s(cx - 2 + i, cy - ry, r[2]);
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, w = (y - cy) / ry; if (Math.abs(u) ** 2 + Math.abs(w) ** 2 > 1) continue; q.s(x, y, w > .28 ? b[w > .75 ? 2 : 4] : r[w < -.55 ? 5 : w < -.1 ? 4 : 3]); }
      q.s(cx, cy + ry + 1, r[2]).s(cx + 1, cy + ry + 1, r[2]).s(cx + 1, cy + 1, r[2]).s(cx + 2, cy + 2, r[2]).s(cx + 2, cy + 1, r[4]);
      ox = Math.round(cx - rx + 2); oy = Math.round(cy - 1);
    };
    if (forma === 'normal') corpo(7, 8, 6, 3.8); if (forma === 'fino') corpo(7, 8, 6.6, 2.8); if (forma === 'mini') corpo(7, 8, 4.8, 2.3); if (forma === 'alto') corpo(7, 8, 5.4, 5.2);
    if (forma === 'bagre') { corpo(7, 7.6, 6.4, 3.6); q.s(0, 10, r[5]).s(1, 11, r[5]).s(0, 12, r[4]).s(3, 12, r[5]).s(2, 13, r[4]).s(4, 13, r[3]); }
    if (forma === 'bola') { corpo(7, 8, 5.6, 5.6); [[7, 1], [2, 3], [12, 3], [2, 13], [7, 15], [11, 13]].forEach(([x, y]) => q.s(x, y, r[5])); }
    if (forma === 'enguia') { for (let i = 0; i <= 44; i++) { const u = i / 44, x = 2.5 + u * 11 + Math.sin(u * 5) * 1, y = 5 + Math.sin(u * 7.2) * 3.4 + u * 4.4, g = u < .12 ? 2.4 : 2.2 * (1 - u * .62); q.esf(x, y, g, g, r); } for (let x = 0; x < 16; x++) for (let y = 15; y > 0; y--) if (dentro(x, y) && !dentro(x, y + 1)) { q.s(x, y, b[4]); break; } ox = 2; oy = 4; q.s(14, 9, r[5]).s(15, 8, r[4]); }
    if (forma === 'raia') { for (let y = 3; y < 13; y++) { const a = 7 - Math.abs(y - 7) * 1.15; for (let x = -a; x <= a; x++) q.s(8 + x, y, r[y < 5 ? 5 : y < 8 ? 4 : y < 10 ? 3 : 2]); } q.lin(8, 12, 12, 15, cor, 1, 2); q.s(7, 5, C('#1c1420')).s(10, 5, C('#1c1420')); olho = false; }
    if (forma === 'lula') { q.esf(8, 5, 4, 5, r); q.s(4, 3, r[4]).s(3, 4, r[4]).s(12, 3, r[2]).s(13, 4, r[2]); [4, 6, 8, 10, 12].forEach((x, i) => { for (let y = 9; y < 15 - i % 2; y++) q.s(x + Math.sin(y * 1.1 + i) * .8, y, y > 12 ? C(cp) : r[i % 2 ? 3 : 4]); }); q.esf(6, 8, 1.3, 1.6, '#ffffff', { chapa: 1 }).esf(10, 8, 1.3, 1.6, '#ffffff', { chapa: 1 }).s(6, 8, C('#1c1420')).s(10, 8, C('#1c1420')).s(6, 3, C('#ffffff')); olho = false; }
    if (forma === 'camarao') { for (let i = 0; i <= 24; i++) { const a = -2.5 + i / 24 * 3.9; q.esf(8 + Math.cos(a) * 4.4, 8.5 + Math.sin(a) * 4.2, 2.2 - i * .035, 2.2 - i * .035, i % 5 === 4 ? b : r); } q.lin(4, 5, 0, 2, cor, 1, 4).lin(4, 6, 0, 5, cor, 1, 4); [5, 7, 9].forEach(x => q.lin(x, 9, x - 1, 12, cor, 1, 2)); q.s(5, 14, r[4]).s(4, 13, r[4]).s(4, 14, r[5]); ox = 5; oy = 5; }
    if (forma === 'caranguejo') { q.esf(8, 10, 5, 3.6, r); [[3, 12, 1, 14], [5, 13, 4, 15], [13, 12, 15, 14], [11, 13, 12, 15]].forEach(a => q.lin(...a, cor, 1, 2)); for (const s of [-1, 1]) q.esf(8 + s * 5.6, 5, 2, 2.2, r).s(8 + s * 5.6, 3, 0).lin(8 + s * 5, 7, 8 + s * 4, 9, cor, 1, 3); q.s(6, 6, C('#ffffff')).s(10, 6, C('#ffffff')).s(6, 7, C('#1c1420')).s(10, 7, C('#1c1420')).ret(7, 11, 3, 1, '#7a2010'); olho = false; }
    if (forma === 'axolote') { corpo(8.4, 9, 5.6, 2.8); q.esf(4, 8, 3.6, 3, r); [[3, 4], [1, 5], [0, 7], [6, 4], [7, 5]].forEach(([x, y]) => q.s(x, y, C(cp)).s(x + (x > 3 ? -1 : 1), y + 1, C(cp))); q.s(6, 12, r[2]).s(6, 13, r[2]).s(10, 12, r[2]).s(10, 13, r[2]); q.s(2, 8, C('#1c1420')).s(6, 8, C('#1c1420')).s(3, 10, C(cp)).s(4, 10, C(cp)).s(5, 10, C(cp)); olho = false; }
    if (pad === 'faixa') [6, 9, 11].forEach(x => { for (let y = 1; y < 11; y++) so(x, y, Ra(cp)[3]); });
    if (pad === 'pinta') [[6, 6], [8, 5], [9, 7], [11, 7], [7, 8], [10, 5], [5, 9], [12, 8]].forEach(([x, y]) => so(x, y, Ra(cp)[3]));
    if (pad === 'linha') for (let x = 5; x < 13; x++) so(x, 8, Ra(cp)[3]);
    if (pad === 'escama') for (let y = 4; y < 12; y++) for (let x = 6; x < 13; x++) if ((x + y * 2) % 4 === 0) so(x, y, Ra(cp)[3]);
    if (pad === 'rabo') for (let y = 2; y < 15; y++) for (let x = 11; x < 16; x++) so(x, y, Ra(cp)[y < 8 ? 4 : 3]);
    if (pad === 'mancha') [[6, 5, 1.8], [10, 6, 2], [8, 9, 1.4], [13, 9, 1.4]].forEach(([x, y, s]) => { for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (i * i + j * j <= s * s) so(x + i, y + j, Ra(cp)[j < 0 ? 4 : 3]); });
    if (pad === 'cristal') [[6, 4], [8, 3], [10, 4], [8, 7], [11, 8]].forEach(([x, y], i) => { q.s(x, y, C(cp)).s(x, y - 1, C(i < 3 ? cp : cor)); });
    if (pad === 'arco') ['#f04848', '#f8983c', '#f8e04c', '#5ccc4c', '#48a8f4', '#a868f0'].forEach((c, i) => { for (let y = 1; y < 15; y++) { so(5 + i * 2, y, Ra(c)[y < 6 ? 4 : 3]); so(6 + i * 2, y, Ra(c)[y < 6 ? 4 : 3]); } });
    if (pad === 'dente') q.s(1, 9, C(cp)).s(2, 10, C(cp)).s(3, 9, C(cp)).s(2, 9, C('#5a1018'));
    if (pad === 'coroa') [[1, 1], [3, 0], [5, 1], [1, 2], [2, 2], [3, 1], [3, 2], [4, 2], [5, 2]].forEach(([x, y]) => q.s(x + (forma === 'alto' ? 4 : 0), y, C(cp)));
    if (pad === 'flor') [[7, 4], [11, 7], [7, 9]].forEach(([x, y]) => { q.s(x - 1, y, C('#ffffff')).s(x + 1, y, C('#ffffff')).s(x, y - 1, C('#ffffff')).s(x, y + 1, C('#ffffff')).s(x, y, C(cp)); });
    if (pad === 'brilho') [[8, 5], [10, 8], [6, 9]].forEach(([x, y]) => q.s(x, y, C(cp)).s(x + 1, y, C(cp)).s(x, y + 1, C(cp)));
    if (pad === 'fogo') [[4, 1], [6, 5], [9, 5], [11, 8], [2, 0], [13, 9]].forEach(([x, y]) => q.s(x, y, C(cp)).s(x, y + 1, C('#ff9020')));
    if (olho) q.s(ox, oy, C('#1c1420')).s(ox - 1, oy, C('#ffffff')).s(ox, oy - 1, C('#ffffff'));
    if (rar === 4) q.s(14, 2, C('#fffbe0')).s(13, 2, C('#ffe870')).s(15, 2, C('#ffe870')).s(14, 1, C('#ffe870')).s(14, 3, C('#ffe870'));
  };
  for (const k in L) { raiz.D.ITENS[k] = { nome: L[k][0], cat: 'peixe', preco: L[k][2] }; X.I[k] = raiz.desenhaPeixe(k); }
})(typeof window !== 'undefined' ? window : global);
