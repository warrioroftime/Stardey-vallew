# Vila Girassol

Jogo de fazenda feito no Godot 4.7 (GDScript). Você controla o personagem: planta, cria animais, pesca, minera, luta, faz amigos e reforma a vila.

**Jogar:** abra `Vila Girassol.exe`. **Editar:** no Godot 4.7, clique em Importar e escolha o `project.godot` desta pasta. O `.exe` não vai para o GitHub (passa de 100 MB): gere pelo Godot em Projeto, Exportar, Windows.

## Controles

| Ação | Teclado e mouse | Controle |
|---|---|---|
| Andar | W A S D ou setas | Analógico esquerdo |
| Usar o item da mão | Clique ou espaço (segure para repetir) | X |
| Correr | Shift | |
| Falar, colher, abrir | E ou clique direito | A |
| Trocar item | 1 a 0, roda do mouse | LB, RB |
| Mochila, mapa, menu | I, M, Esc | Y |

O jogo salva quando você dorme e quando fecha a janela. Fica em `%APPDATA%\Godot\app_userdata\Vale Manso\vale_manso.json` (a pasta manteve o nome antigo do jogo para não perder o seu progresso).

## Como funciona

- **Dia:** das 6h às 2h. Durma na cama para começar o próximo às 6h. São 4 estações de 14 dias, e cada planta só cresce na sua.
- **Casa:** TV (tempo de amanhã), calendário, fogão, geladeira e cama. As reformas trazem cama de casal, cozinha grande e quarto das crianças.
- **Cidade:** ande até uma porta para entrar. Nas lojas, aperte E na bancada para comprar.
- **Mina:** bronze (andar 1), ferro (8), prata (20), ouro (32) e estelar (55). O Bento, na ferraria, usa os minérios para melhorar as ferramentas.
- **Andares da mina:** quatro zonas (terra, gelo, lava e cristal). Quanto mais fundo, mais raros os minérios e as pedras preciosas. Pesca também muda com estação, hora, chuva e lugar: são 121 peixes, com livro na peixaria e no menu.
- **História:** 11 capítulos que abrem conforme você avança. O girassol marca com quem falar; as páginas ficam em Esc, Diário da história.
- **Vila:** 34 moradores, com crianças, pássaros, praia, parquinho, bar, supermercado (as prateleiras mudam todo dia) e floricultura.
- **Casa de Pesca:** 5 varas (cada uma alcança peixes mais caros), 13 iscas (gasta uma por mordida), 6 acessórios (compra uma vez, usa um por vez), peças e cor do cabo.
- **Mapa:** o quadrinho no canto anda com você. M abre o mapa grande; na mina ele vai clareando conforme você explora.
- **Namoro:** presentes até 6 corações, buquê para namorar, 9 corações e quarto de casal para casar.

## Pastas

- `dados/jogo.json`: preços, níveis, plantas, animais, obras e falas. É o arquivo para mudar o equilíbrio do jogo.
- `scripts/`: `estado.gd` (regras e salvamento), `mundo.gd` (mapas e ferramentas), `cidade.gd` (construções, horários e o interior de cada casa), `criatura.gd` (moradores, animais, monstros), `interface.gd` (menus), `historia.gd` (capítulos e falas), `natureza.gd` (pássaros, borboletas, siris), `abertura.gd` (tela inicial), `mapinha.gd` (mapas), `arte.gd`, `som.gd`, `dados.gd`.
- `imagens/`: desenhos exportados. `figuras.png` é a folha única e `dados/figuras.json` diz onde está cada desenho.
- `sons/`: um som para cada ação, gerado por `versao-idle/exportar/sons.py`; as músicas `m_*.wav` são compostas por `versao-idle/exportar/musica.js` (melodias escritas em graus da escala, um tema por estação, vila, noite, mina e abertura).
- `versao-idle/exportar/plantas.py`: desenho das plantas da roça e das frutas nas árvores (usado por `extra.py`).
- `versao-idle/`: o jogo antigo de navegador e suas folhas originais (`arte/`). `versao-idle/exportar/` gera de novo `imagens/` e `dados/`; `moveis.js` e `moveis2.js` desenham prédios, móveis e paredes. Depois da exportação rode `gente.py` (caminhada) e `extra.py` (solo, ferramentas, capim, pesca), `abertura.py` (tela inicial e letreiro) e `retratos.py` (retratos grandes). `heroi.py` desenha os personagens, `caverna.js` a mina e os monstros, `peixes.js` os peixes. Atenção: `dados.js` sobrescreve o `jogo.json`.
- Também em `versao-idle/exportar/`: `mapas.py` (mapas), `texturas.py` (terra, grama, areia e água; rode antes de `extra.py`), `heroi.py` (desenho de todas as pessoas; a ficha de cores de cada uma está no começo), `historia.py` (cenas), `natureza.py` (aves, flores, praia) e `pescaria.py`, que recorta peixes, varas, iscas e acessórios de `peixes_folha.jpg` e `iscas_folha.jpg`. Preço e faixa dos peixes ficam em `peixes.js`; iscas, varas e acessórios, em `dados.js`.
- `versao-3d/`: primeiro teste, arquivado.
