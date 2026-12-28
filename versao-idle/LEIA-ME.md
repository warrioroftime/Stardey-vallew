# Vale Manso

Jogo idle de fazenda em pixel art, com nomes e textos originais. Abra `index.html` no navegador; não precisa instalar nada.

A fazenda começa com uma casa e 3 canteiros. Colher, juntar madeira, cuidar dos animais, construir e cumprir metas sobem o nível da fazenda, que libera plantas, construções, animais, enfeites, a vila e a mina (30 níveis). Cada construção aparece no mapa quando fica pronta.

- `D.LIBERA`, em `js/dados.js`: o nível em que cada coisa é liberada
- `js/dados.js`: preços, tempos, animais, moradores, falas, monstros, pratos, museu, festas e metas (mexa aqui para balancear)
- `js/motor.js`: regras do jogo, sem tela
- `arte/`: as folhas de desenho originais; `python tools/recortar.py` recorta e gera `js/folha.js`
- `js/figuras.js`: usa os recortes (casa, estufa, animais, gente, retratos, itens) e troca cores para criar variações
- `js/pixel.js`: os demais desenhos, feitos por código
- `js/mapas.js`: terreno da fazenda, da vila e da mina
- `js/cena.js`: câmera, objetos, rotina dos moradores, luz e clima
- `js/tela.js`: painel, conversas, cliques, som e salvamento
- `node tools/simular.js 6`: um robô joga 6 horas e mostra o ritmo da progressão
- `versao-3d/`: a versão anterior em 3D, com salvamento separado; pode apagar se não quiser
