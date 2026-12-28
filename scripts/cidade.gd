class_name Cidade
## A cidade: construções, ruas por onde os moradores andam, horários deles e o interior de cada casa.

## x é a porta e y a base do prédio, em blocos. larg é a parede que barra o jogador, em pixels.
const CASAS := {
	"escola": {"nome": "Escola", "x": 13, "y": 13.5, "larg": 104, "abre": 8, "fecha": 17},
	"casa_lia": {"nome": "Casa da Lia", "x": 24, "y": 13.5, "larg": 66, "abre": 7, "fecha": 21},
	"casa_otto": {"nome": "Casa do Otto", "x": 37, "y": 13.5, "larg": 64, "abre": 7, "fecha": 21},
	"casa_anselmo": {"nome": "Casa do Anselmo", "x": 49, "y": 13.5, "larg": 70, "abre": 7, "fecha": 21},
	"casa_iris": {"nome": "Casa da Íris e da Jade", "x": 60.5, "y": 13.5, "larg": 68, "abre": 7, "fecha": 21},
	"museu": {"nome": "Museu", "x": 75, "y": 13.5, "larg": 90, "abre": 9, "fecha": 20},
	"casa_bento": {"nome": "Casa do Bento e do Caio", "x": 88, "y": 13.5, "larg": 72, "abre": 7, "fecha": 21},
	"centro": {"nome": "Casa do Vale", "x": 45, "y": 25.7, "larg": 124, "abre": 7, "fecha": 22},
	"armazem": {"nome": "Armazém", "x": 10, "y": 31.4, "larg": 100, "abre": 7, "fecha": 20},
	"padaria": {"nome": "Padaria", "x": 19.5, "y": 31.4, "larg": 84, "abre": 6, "fecha": 18},
	"taberna": {"nome": "Taberna", "x": 61, "y": 31.4, "larg": 86, "abre": 10, "fecha": 24},
	"ferraria": {"nome": "Ferraria", "x": 74, "y": 31.4, "larg": 76, "abre": 7, "fecha": 20},
	"agro": {"nome": "Agropecuária", "x": 87, "y": 31.4, "larg": 100, "abre": 7, "fecha": 19},
	"clinica": {"nome": "Clínica", "x": 10, "y": 50.5, "larg": 68, "abre": 7, "fecha": 22},
	"casa_ceu": {"nome": "Casa da Céu e da Malu", "x": 21, "y": 50.5, "larg": 64, "abre": 7, "fecha": 21},
	"casa_zulmira": {"nome": "Casa da Zulmira", "x": 37, "y": 50.5, "larg": 76, "abre": 7, "fecha": 21},
	"marcenaria": {"nome": "Marcenaria", "x": 60.5, "y": 50.5, "larg": 86, "abre": 8, "fecha": 19},
	"peixaria": {"nome": "Peixaria", "x": 72.5, "y": 50.5, "larg": 82, "abre": 7, "fecha": 18},
	"casa_tiao": {"nome": "Casa do Tião", "x": 87, "y": 50.5, "larg": 66, "abre": 7, "fecha": 21},
	"casa_sol": {"nome": "Casa da Marta e do Ivo", "x": 99.5, "y": 13.5, "larg": 74, "abre": 7, "fecha": 21},
	"casa_ipe": {"nome": "Casa do Raul e da Taís", "x": 106, "y": 13.5, "larg": 70, "abre": 7, "fecha": 21},
	"supermercado": {"nome": "Supermercado", "x": 101, "y": 31.4, "larg": 134, "abre": 7, "fecha": 21},
	"floricultura": {"nome": "Floricultura", "x": 99.5, "y": 50.5, "larg": 80, "abre": 8, "fecha": 20},
	"casa_duna": {"nome": "Casa do Nando e da Bela", "x": 21.5, "y": 59.4, "larg": 72, "abre": 7, "fecha": 22},
	"bar": {"nome": "Bar da Praia", "x": 42, "y": 59.4, "larg": 94, "abre": 11, "fecha": 26},
	"casa_pesca": {"nome": "Casa de Pesca", "x": 74, "y": 59.4, "larg": 92, "abre": 6, "fecha": 21},
	"casa_mar": {"nome": "Casa do Gil e da Sônia", "x": 88, "y": 59.4, "larg": 72, "abre": 7, "fecha": 22},
	"casa": {"nome": "Minha casa", "x": 31.7, "y": 11.8, "fazenda": true, "abre": 0, "fecha": 24},
}
## Esquinas e pontos das ruas. As portas entram sozinhas, com o nome da casa.
const PONTOS := {
	"faz": [1.4, 34.6], "a1": [10, 34.6], "a2": [19.5, 34.6], "v1": [28.5, 34.6], "po": [39, 34.8], "pn": [45, 30.4], "pl": [51, 34.8], "ps": [45, 39], "pa": [40, 30], "pb": [50, 39.4],
	"v2": [56, 34.6], "a3": [61, 34.6], "a4": [74, 34.6], "v3": [80.5, 34.6], "a5": [87, 34.6], "b1": [13, 15.6], "b2": [24, 15.6], "n1": [28.5, 15.6], "b3": [37, 15.6], "b4": [49, 15.6], "n2": [56, 15.6], "b5": [60.5, 15.6],
	"b6": [75, 15.6], "n3": [80.5, 15.6], "b7": [88, 15.6], "c1": [10, 52.6], "c2": [21, 52.6], "s1": [28.5, 52.6], "c3": [37, 52.6], "fe": [47, 52.4], "s2": [56, 52.6], "c4": [60.5, 52.6], "c5": [72.5, 52.6], "s3": [80.5, 52.6], "c6": [87, 52.6],
	"lg": [28.5, 40.4], "lago": [15, 40.5],
	"n4": [94, 15.6], "b8": [99.5, 15.6], "b9": [106, 15.6], "v4": [94, 34.6], "a6": [101, 34.6], "s4": [94, 52.6], "c7": [99.5, 52.6], "c8": [106, 52.6],
	"q1": [94, 23], "pq": [99, 23.4], "pq2": [104.6, 24.8], "q2": [94, 42], "cp": [98.6, 42], "cp2": [105.4, 42.6],
	"o0": [13, 61.6], "o1": [21.5, 61.6], "e1": [28.5, 61.6], "o2": [42, 61.6], "e2": [56, 61.6], "o3": [74, 61.6], "e3": [80.5, 61.6], "o4": [88, 61.6], "e4": [94, 61.6],
	"pr1": [21.5, 65.4], "pr2": [34, 65.4], "pier": [34, 69.4], "pr3": [48, 65.4], "pr4": [74, 65.6], "pr5": [90, 65.4],
}
const LIGA := "faz-a1 a1-armazem a1-a2 a2-padaria a2-v1 v1-po po-pa pa-pn po-pn pn-centro pn-pl po-ps ps-pl ps-pb pb-pl pl-v2 v2-a3 a3-taberna a3-a4 a4-ferraria a4-v3 v3-a5 a5-agro v1-n1 n1-b2 b2-casa_lia b2-b1 b1-escola n1-b3 b3-casa_otto b3-b4 b4-casa_anselmo b4-n2 n2-v2 n2-b5 b5-casa_iris b5-b6 b6-museu b6-n3 n3-v3 n3-b7 b7-casa_bento v1-lg lg-s1 lg-lago s1-c2 c2-casa_ceu c2-c1 c1-clinica s1-c3 c3-casa_zulmira c3-fe fe-s2 s2-v2 s2-c4 c4-marcenaria c4-c5 c5-peixaria c5-s3 s3-v3 s3-c6 c6-casa_tiao n3-b7 b7-n4 n4-b8 b8-casa_sol b8-b9 b9-casa_ipe a5-v4 v4-a6 a6-supermercado n4-q1 q1-v4 q1-pq pq-pq2 v4-q2 q2-s4 q2-cp cp-cp2 c6-s4 s4-c7 c7-floricultura c7-c8 s1-e1 s2-e2 s3-e3 s4-e4 o0-o1 o1-casa_duna o1-e1 e1-o2 o2-bar o2-e2 e2-o3 o3-casa_pesca o3-e3 e3-o4 o4-casa_mar o4-e4 o1-pr1 pr1-pr2 pr2-pier pr2-pr3 o3-pr4 pr4-pr5"
## Onde cada morador está a partir de cada hora. Com @, dentro da construção.
const DIA := {
	"zulmira": [[6, "@padaria"], [18, "pa"], [20, "@casa_zulmira"]], "tiao": [[6, "lago"], [9, "@peixaria"], [18, "@taberna"], [22, "@casa_tiao"]], "lia": [[7, "@casa_lia"], [9, "pn"], [12, "lago"], [16, "@armazem"], [18, "@casa_lia"]],
	"bento": [[7, "@ferraria"], [20, "@taberna"], [23, "@casa_bento"]], "ceu": [[8, "@casa_ceu"], [11, "ps"], [15, "fe"], [19, "@taberna"], [24, "@casa_ceu"]], "otto": [[7, "@casa_otto"], [9, "b3"], [13, "@armazem"], [16, "po"], [19, "@casa_otto"]],
	"dora": [[7, "@armazem"], [20, "pl"], [22, "@armazem"]], "anselmo": [[7, "@casa_anselmo"], [9, "@museu"], [20, "@casa_anselmo"]], "iris": [[7, "@clinica"], [18, "ps"], [20, "@casa_iris"]], "teo": [[7, "@casa_zulmira"], [8, "@escola"], [13, "cp"], [16, "lago"], [19, "@casa_zulmira"]],
	"rosa": [[8, "@marcenaria"], [19, "@taberna"], [22, "@marcenaria"]], "juca": [[7, "@agro"], [19, "a5"], [21, "@agro"]], "nina": [[8, "@escola"], [17, "b2"], [19, "@centro"], [21, "@escola"]], "dirceu": [[7, "@centro"], [12, "pa"], [14, "@centro"], [18, "pn"], [20, "@centro"]],
	"malu": [[7, "a2"], [10, "b4"], [13, "c5"], [16, "fe"], [19, "@casa_ceu"]], "davi": [[8, "fe"], [10, "@taberna"]], "caio": [[7, "@casa_bento"], [9, "@ferraria"], [12, "v3"], [16, "pl"], [19, "@taberna"], [22, "@casa_bento"]], "jade": [[8, "@casa_iris"], [11, "pl"], [14, "@clinica"], [17, "b5"], [19, "@casa_iris"]],
	"marta": [[7, "@supermercado"], [21, "@casa_sol"]], "ivo": [[8, "@supermercado"], [17, "pr2"], [19, "@casa_sol"]], "nando": [[8, "@casa_duna"], [11, "@bar"]], "bela": [[9, "@casa_duna"], [12, "@bar"]],
	"gil": [[6, "@casa_pesca"], [21, "@casa_mar"]], "sonia": [[7, "pier"], [11, "o4"], [14, "@casa_pesca"], [18, "@casa_mar"]], "flora": [[8, "@floricultura"], [18, "po"], [20, "@floricultura"]],
	"raul": [[7, "pr4"], [12, "@bar"], [13, "pr4"], [18, "@casa_ipe"]], "tais": [[7, "@casa_ipe"], [9, "@agro"], [16, "pq"], [18, "@casa_ipe"]], "elias": [[7, "@casa_duna"], [9, "pr1"], [13, "@museu"], [15, "pr5"], [18, "@bar"], [23, "@casa_duna"]],
	"bia": [[7, "@casa_sol"], [8, "@escola"], [13, "pr2"], [16, "pq"], [19, "@casa_sol"]], "pipo": [[7, "@casa_sol"], [8, "@escola"], [13, "pr3"], [16, "cp"], [19, "@casa_sol"]],
	"duda": [[7, "@casa_ipe"], [8, "@escola"], [13, "cp2"], [17, "pr4"], [19, "@casa_ipe"]], "nico": [[7, "@casa_ipe"], [8, "@escola"], [13, "pq2"], [16, "cp2"], [19, "@casa_ipe"]],
	"lara": [[7, "@casa_duna"], [8, "@escola"], [13, "pr1"], [16, "pb"], [19, "@casa_duna"]], "tom": [[7, "@floricultura"], [8, "@escola"], [13, "pq"], [16, "c8"], [19, "@floricultura"]],
}
## Quem cuida de cada lugar, para ficar atrás do balcão.
const DONO := {"armazem": "dora", "padaria": "zulmira", "taberna": "davi", "clinica": "iris", "ferraria": "bento", "marcenaria": "rosa", "peixaria": "tiao", "agro": "juca", "escola": "nina", "museu": "anselmo", "centro": "dirceu", "supermercado": "marta", "bar": "nando", "casa_pesca": "gil", "floricultura": "flora"}
## Interiores. t: largura e altura em blocos. c: cômodos [de, até, piso, parede]. m: móveis "nome x y" (com ! o nome é da folha geral).
## e: bancadas com produtos. a: o que dá para usar [x, y, texto, tela, alcance]. g: lugares dos moradores, o dono primeiro.
const DENTRO := {
	"supermercado": {"t": [22, 12], "c": [[0, 22, "xadrez", "branco"]], "m": "gelo 2.4 1.8;geladeira 5 1;geladeira 6.4 1;prateleira 9.4 1;prateleira 12.6 1;prateleira 15.8 1;cesto@46 9 1.02;cacto@46 13 1.02;relogio 18 1;arandela 7.8 -1.6;arandela 14.2 -1.6;balcao 18.6 4.6;caixote 1.1 4.2;caixote_v 1.1 5.6;saco 1.2 7;saco 2.2 7.4;caixote 1.1 9;caixote_v 1.1 10.6;planta 21 11.6;planta 1 11.8;passadeira 11 11.9;guirlanda 11 -2.6;caixote_v 20.9 7;caixote 20.9 8.4;tapete_red 18.6 6.6",
		"e": [[4.4, 6], [7, 6], [9.6, 6], [12.2, 6], [14.8, 6], [4.4, 9], [7, 9], [14.8, 9], [17.4, 9], [19.8, 10.4]], "a": [[18.6, 5.2, "Balcão", "supermercado", 30]], "g": [[18.6, 2.9], [3.2, 3.6], [11, 7.6], [12.4, 9.8], [6, 7.6]]},
	"bar": {"t": [20, 11], "c": [[0, 20, "madeira", "tabua"]], "m": "garrafas 2.4 1;garrafas 5.8 1;quadro_g 8.4 -1.4;arandela 10 -1.5;janela_az 11.8 -.9;violao 14 1;vitrola 15.6 1.2;janela_az 17.4 -.9;balcao_bar 5 3.5;!barril 1 4.8;!barril 9 1.2;tapete_redaz 14.6 5.4;mesa_red 3.4 7.6;banquinho 2 7.4;banquinho 4.8 7.4;mesa_red 9 7.4;banquinho 7.6 7.2;banquinho 10.4 7.2;mesa_red 17 7.6;banquinho 15.6 7.4;banquinho 18.4 7.4;mesa_red 13 10;banquinho 11.6 9.8;banquinho 14.4 9.8;vaso_flor@17 3.4 7.62;vaso_flor@17 17 7.62;planta 1 10.7;planta 19 10.7;guirlanda 3.4 -2.7;guirlanda 8.8 -2.7;guirlanda 14.6 -2.7;aquario 19 1;floreira 6 10.7",
		"a": [[5, 4.1, "Balcão", "bar", 34], [15.6, 2, "Ouvir música", "musica", 20]], "g": [[5, 1.9], [12, 3.4], [16, 5.2], [5.8, 8.8], [12.8, 7.4], [18.6, 9.4], [8, 5.2]]},
	"casa_pesca": {"t": [18, 10], "c": [[0, 18, "madeira", "azul"]], "m": "aquario 1.8 1;aquario 4.8 1;quadro3 6.9 -1.4;ferramentas 9 -.8;prateleira 12.2 1;cesto@46 12.2 1.02;janela_az 14.8 -.9;estante 16.6 1;arandela 7 -1.5;balcao 12.4 3.6;serra 3.4 4.2;!barril 17 4.2;!barril 17 5.6;gelo 15.4 6.6;caixote 1 6.4;caixote_v 1 7.8;planta 1 9.7;planta 17 9.7;guardachuva 16 9.6;tapete_az 9 9.4;lenha 1.4 5;quadro_g 12.4 -1.6;livros@56 16.6 1.02",
		"e": [[4.6, 7.2], [7.2, 7.2], [9.8, 7.2], [12.4, 7.2]], "a": [[12.4, 4.2, "Balcão", "casa_pesca", 28], [3.4, 4.8, "Montar a vara", "bancada_vara", 20]], "g": [[12.4, 2], [7, 4.6], [15, 8.6]]},
	"floricultura": {"t": [16, 9], "c": [[0, 16, "claro", "verde"]], "m": "mudas 2 1.2;floreira 4.4 1.2;janela_vd 6.6 -.9;prateleira 9.6 1;cacto@46 9 1.02;vaso_flor@46 10.2 1.02;trepadeira 11.8 -1.2;trepadeira 4.4 -1.2;cama_verde 14.7 3.1;criado 13.1 1.2;balcao 8.4 3.6;planta 1 4;planta 1 6;mudas 1.8 8.4;floreira 14.6 8.6;floreira 12 8.6;vaso_flor 4.2 4;vaso_flor 12.4 4.4;tapete_redvd 8.4 8.4;cesto 15 5.4;brinquedos 14.6 6.4",
		"e": [[4.6, 6.4], [7.2, 6.4], [9.8, 6.4], [12.2, 6.4]], "a": [[8.4, 4.2, "Balcão", "floricultura", 28]], "g": [[8.4, 2], [11.6, 3.2], [5.6, 4.4]]},
	"casa_sol": {"t": [19, 9], "c": [[0, 19, "claro", "creme"]], "m": "pia 2.2 1.2;armario_alto 2.2 -1.3;!fogao 5 1.2;janela_am 7.6 -.9;cristaleira 10 1;cama 12.4 3.1;criado 14 1.2;cama_p 15.6 3.1;cama_p 17.8 3.1;mesa_posta 3.6 5.8;cadeira 1.7 5.6;cadeira 5.5 5.6;tapete 10 6.8;poltrona 8 5.6;brinquedos 16.6 5.8;urso 14.4 5.4;planta 1 8.7;floreira 17.6 8.7;geladeira .8 3.6;cavalinho 13 8;quadro1 12.4 -1.6;caixote 6.8 8.4", "a": [], "g": [[7, 3.2], [10.6, 5.2], [12, 6.6], [15, 7.6]]},
	"casa_ipe": {"t": [18, 9], "c": [[0, 18, "madeira", "roxo"]], "m": "estante 1.7 1;janela_rx 4.4 -.9;comoda 6.8 1.2;quadro_g 9 -1.4;cama_roxa 11 3.1;criado 12.6 1.2;cama_p 14.4 3.1;cama_p 16.6 3.1;mesa_posta 3.2 5.8;cadeira 1.3 5.6;cadeira 5.1 5.6;tapete_rx 9.4 6.8;sofa 7.8 5.4;cama_pet 15.6 6.2;!s_golden_dorme 15.6 6.22;planta 1 8.7;planta 17 8.7;globo@54 1.7 1.02;livros 5.6 8.2;pufe 12.4 5.8", "a": [], "g": [[5, 3.2], [10.4, 5.2], [11.4, 7.4], [13.6, 7.4]]},
	"casa_duna": {"t": [19, 9], "c": [[0, 19, "madeira", "azul"]], "m": "lareira 2.2 1;violao 4.6 1;janela_az 6.6 -.9;quadro1 8.8 -1.6;cavalete 8.6 2.4;cama_azul 11 3.1;criado 12.6 1.2;cama_p 14.4 3.1;cama_ama 17.4 3.1;quadro2 16 -1.4;mesa_posta 3.4 5.8;cadeira 1.5 5.6;cadeira 5.3 5.6;tapete_redaz 10 6.8;sofa_v 8 5.6;cavalete 16.8 6;planta 1 8.7;floreira 17.6 8.7;vitrola 13.6 5.6;caixote 6.6 8.4", "a": [], "g": [[6, 3.2], [10.4, 5.2], [12, 7.6], [15, 7.4]]},
	"casa_mar": {"t": [16, 8], "c": [[0, 16, "madeira", "branco"]], "m": "aquario 1.8 1;globo 4.2 1.4;janela_az 6.2 -.9;quadro3 8.4 -1.4;estante 8.8 1;cama_azul 11.6 3.1;criado 13.2 1.2;cama_verde 14.9 3.1;mesa_posta 3.2 5.4;cadeira 1.3 5.2;cadeira 5.1 5.2;tapete_az 8.8 6.2;telescopio 6.4 3.4;poltrona 10.6 5.4;arca 13.4 5.6;planta 1 7.7;!barril 15 7.4;guardachuva 13.8 7.5", "a": [], "g": [[7.8, 3.2], [6.6, 5.4], [12, 6.8]]},
	"armazem": {"t": [17, 10], "c": [[0, 17, "madeira", "creme"]], "m": "prateleira 1.9 1;cacto@46 1 1.02;livros@46 2.6 1.02;arandela 3.9 -1.5;janela_vd 5.8 -.9;relogio 8.5 1;guirlanda 8.5 -2.4;janela_vd 11.2 -.9;arandela 13.1 -1.5;prateleira 15.1 1;cesto@46 15.1 1.02;balcao 8.5 3.3;saco 1 3.4;saco 2.2 3.8;caixote 1.1 5.2;caixote_v 1.1 6.7;!barril 15.9 3.6;!barril 14.8 3.4;caixote_v 15.9 5.2;caixote 15.9 6.7;planta 1 9.7;planta 16 9.7;passadeira 8.5 9.9;trepadeira 3.9 -1.2;trepadeira 13.1 -1.2;tapete_red 4.3 9.9;tapete_red 12.7 9.9",
		"e": [[3, 6.2], [5.6, 6.2], [11.4, 6.2], [14, 6.2], [3, 8.8], [5.6, 8.8], [11.4, 8.8], [14, 8.8]], "a": [[8.5, 3.9, "Balcão", "armazem", 28]], "g": [[8, 1.8], [4.3, 7.4], [12.7, 7.4]]},
	"padaria": {"t": [15, 9], "c": [[0, 15, "xadrez", "rosa"]], "m": "forno 2.2 1.2;panelas 5.3 -2.2;armario_alto 5.6 -.6;pia 6 1.2;janela_am 9.6 -.9;prateleira 13 1;caixote@46 13 1.02;arandela 7.8 -1.6;balcao_pao 7.5 3.6;tapete_red 2.3 7;mesa_red 2.2 6.3;banquinho .9 6;banquinho 3.5 6;tapete_red 12.6 8.8;mesa_red 12.7 8.2;banquinho 11.4 8;banquinho 14 8;vaso_flor@17 2.2 6.32;vaso_flor@17 12.7 8.22;planta 14 4.2;floreira 1.4 8.7;saco 1 3;lenha 1.4 4;guirlanda 12.4 -2.4;passadeira 7.5 8.9",
		"e": [[5.6, 6.2], [7.5, 6.2], [9.4, 6.2]], "a": [[7.5, 4, "Balcão", "padaria", 28]], "g": [[7, 1.9], [4, 7.6]]},
	"taberna": {"t": [20, 11], "c": [[0, 20, "escuro", "tabua"]], "m": "garrafas 2.4 1;garrafas 5.8 1;arandela 8 -1.5;quadro_g 9.4 -1.3;lareira 11.6 1;arandela 13.8 -1.5;violao 14.6 1;piano 17.4 1.5;quadro3 17.4 -1.7;vitrola 19.2 3.4;balcao_bar 5 3.5;tapete_g 11.5 7.9;mesa_red 3.4 7.2;banquinho 2 7;banquinho 4.8 7;mesa_red 11.5 7.4;banquinho 10 7.2;banquinho 13 7.2;mesa_red 17 6.4;banquinho 15.6 6.2;banquinho 18.4 6.2;mesa_red 17 9.8;banquinho 15.6 9.6;banquinho 18.4 9.6;vaso_flor@17 11.5 7.42;vaso_flor@17 3.4 7.22;!barril 1 4.8;!barril 1 6;lenha 13.9 1.9;!barril 1 10.4;!barril 2 10.6;planta 7 10.6;cabideiro 8.4 .2;guirlanda 2.5 -2.7;guirlanda 6.6 -2.7;trepadeira 15.9 -1",
		"a": [[5, 4.1, "Balcão", "taberna", 34]], "g": [[5, 1.9], [15.6, 3.4], [12.6, 5.6], [4.4, 8.4], [15, 7.8], [7.6, 9.4], [9, 5]]},
	"clinica": {"t": [15, 9], "c": [[0, 15, "branco", "branco"]], "m": "remedios 1.9 1;remedios 5.2 1;janela_az 8.6 -.9;quadro2 10.6 -1.4;janela_az 12.7 -.9;balcao_cli 3.6 3.4;maca 10 3.8;criado 11.6 2.2;maca 13.2 3.8;tapete_redaz 11.6 6.6;planta .9 8.7;planta 14.1 8.7;sofa 3.8 7.6;vaso_flor 6.1 7;tapete_az 8.6 7.9;livros@46 1.6 1.02;cacto@46 5.8 1.02;poltrona_vd 12.4 8;trepadeira 6.9 -1.3;guardachuva 5.9 8.8",
		"a": [[3.6, 4, "Balcão", "clinica", 26]], "g": [[3.6, 1.9], [8.4, 4.4]]},
	"ferraria": {"t": [16, 9], "c": [[0, 16, "pedra", "tijolo"]], "m": "fornalha 2.4 1.2;ferramentas 6 -.8;arandela 8 -1.5;prateleira 10.4 1;arandela 12.4 -1.5;toras 14.4 1.4;quadro3 14.2 -1.5;bigorna 5.6 3.6;balcao 11.4 3.5;!barril 1 3.4;caixote 1.2 4.8;lenha 1.4 5.8;!bancada 3 8;tapete_red 11 7.9;arca 14.6 8.6;!barril 1 8.6;espelho 8.2 0;cacto@46 11.4 1.02",
		"e": [[8.4, 6.6], [11, 6.6], [13.6, 6.6]], "a": [[11.4, 4.1, "Balcão", "ferraria", 28], [5.6, 4.2, "Melhorar ferramentas", "ferraria", 18]], "g": [[11, 1.9], [5, 5.4]]},
	"marcenaria": {"t": [15, 9], "c": [[0, 15, "madeira", "tabua"]], "m": "janela_vd 1.8 -.9;serra 3.4 3.4;ferramentas 4.9 -.8;toras 7.2 1.4;janela_vd 9.4 -.9;relogio 11.4 1;estante 13.5 1;balcao 11 3.5;cadeira 1.4 6.4;cadeira 3.2 6.4;mesa 2.6 8.4;lenha 1.4 4.6;tapete_vd 8.6 8.8;planta 14 8.7;arandela 7.2 -1.5;cavalinho 12.6 6.2;caixote 13.8 4.9;livros@56 13.6 1.02",
		"e": [[7.4, 6.4], [9.8, 6.4]], "a": [[11, 4.1, "Balcão", "marcenaria", 28]], "g": [[11, 1.9], [6, 5]]},
	"peixaria": {"t": [15, 9], "c": [[0, 15, "azul", "azul"]], "m": "aquario 1.6 1;quadro3 3.7 -1.4;arandela 5 -1.5;janela_az 7 -.9;aquario 9.8 1;prateleira 13 1;gelo 3.4 3.6;balcao 10.4 3.5;!barril 14.1 4.8;!barril 14.1 6;planta .9 8.7;quadro_g 9.8 -1.6;tapete_redaz 7 8.5;guardachuva 13.9 8.6;caixote_v 12.7 8.6;cacto@46 12 1.02;arandela 11.2 -1.5;lenha 3 8.7",
		"e": [[4.4, 6.6], [7, 6.6], [9.6, 6.6]], "gelo": true, "a": [[10.4, 4.1, "Balcão", "peixaria", 28]], "g": [[10, 1.9], [6, 5]]},
	"agro": {"t": [19, 10], "c": [[0, 19, "claro", "escura"]], "m": "!feno_fardo 1.6 1.3;!feno_fardo 3.4 1.3;!feno_fardo 2.5 2.2;!feno_fardo@18 2.5 2.22;saco 5 1.4;janela_vd 6.4 -.9;prateleira 9.5 1;cesto@46 9 1.02;janela_vd 12.6 -.9;saco 14 1.2;saco 15.2 1.3;quadro_g 16.6 -1.3;arandela 4 -1.5;arandela 14.6 -1.5;balcao 9.5 3.5;tapete_red 17 3.9;cama_pet 17.2 3;!s_golden_dorme 17.2 3.02;tapete_redvd 17 6;cama_pet 17.2 5.1;!s_laranja_dorme 17.2 5.12;caixote_v 1 4;!b_galinha_0_0 2.4 6;!b_galinha_1_0 3.6 7;!b_ovelha_0_0 16.4 8.6;!b_coelho_0_0 2.6 8.8;passadeira 9.5 9.9;planta 18 9.7;floreira 1.3 9.7;guirlanda 9.5 -2.6",
		"e": [[7, 6.8], [12, 6.8]], "a": [[9.5, 4.1, "Balcão", "agro", 28]], "g": [[9.5, 1.9], [6, 5]]},
	"escola": {"t": [17, 10], "c": [[0, 17, "claro", "verde"]], "m": "estante 1.7 1;globo@54 1.7 1.02;janela_am 4.6 -.9;lousa 8.5 -.6;janela_am 12.4 -.9;bandeira 6.1 1;estante 15.3 1;livros@56 15.3 1.02;escrivaninha 8.5 3.4;tapete_redaz 3 4.6;telescopio 15.6 4;carteira 4 6.2;carteira 8.5 6.2;carteira 13 6.2;carteira 4 9;carteira 8.5 9;carteira 13 9;planta 16 9.7;planta 1 9.7;guirlanda 8.5 -2.8;cavalete 1.3 4;caixote 1.2 6.6;cesto 16 7.2",
		"a": [[8.5, 4, "Ler a lousa", "ajuda", 24], [1.9, 1.5, "Livro das plantas", "plantas", 20], [15, 1.5, "Livro das plantas", "plantas", 20]], "g": [[6, 2.6], [5.8, 6.4], [11, 7.6], [2.4, 7.6], [14.9, 7.8], [8.5, 7.4], [6.1, 9.2], [10.8, 9.4]]},
	"museu": {"t": [20, 11], "c": [[0, 20, "marmore", "roxo"]], "m": "estante 1.6 1;arandela 3.4 -1.5;janela_rx 5.2 -.9;quadro3 7.5 -1.4;fossilao 9.8 3;quadro_g 9.8 -1.6;quadro2 12.1 -1.3;janela_rx 14.2 -.9;arandela 16.1 -1.5;estante 18.3 1;balcao_mus 16 3.6;planta .9 4.4;planta 19 5;passadeira 10 10.9;globo@54 18.3 1.02;telescopio 2.6 3.6;vaso_flor 13.4 2;vaso_flor 6.2 2", "a": [[16, 4.2, "Doar peças", "museu", 26]], "g": [[16, 2], [8, 7.6]]},
	"centro": {"t": [20, 11], "c": [[0, 20, "madeira", "creme"]], "m": "estante 1.7 1;mural 4.9 -.5;bandeira 7.2 1;janela 10 -.9;bandeira 12.8 1;lareira 16 1;arandela 13.9 -1.5;arandela 18 -1.5;relogio 19.2 1;escrivaninha 10 3.6;tapete_g 10 8.8;tapete 16.4 6.9;sofa 14.6 5.6;mesinha 16.6 7;sofa_v 18.2 5.6;floreira 1.4 9.9;floreira 18.6 9.9;planta 1 5;planta 6.8 2;mesa 3.4 7.4;cadeira 1.4 7.2;cadeira 5.4 7.2;guirlanda 10 -2.9;lenha 13.8 1.2;livros@56 1.6 1.02;vitrola 19.2 9.2",
		"a": [[4.8, 1.2, "Restaurar a Casa do Vale", "centro", 24], [10, 4.2, "Restaurar a Casa do Vale", "centro", 26]], "g": [[8.6, 2.2], [13.4, 7], [5, 6]]},
	"casa_lia": {"t": [14, 8], "c": [[0, 14, "claro", "verde"]], "m": "estante 1.7 1;trepadeira 3.4 -1.2;janela_vd 5.2 -.9;mudas 7.6 1.2;prateleirinha 8.4 -1.4;floreira 9.8 1.2;quadro1 10.9 -1.6;cama_verde 12.7 3.1;criado 11.1 1.2;tapete_redvd 8 6.2;mesa 3 5.2;cadeira 1.1 5;cadeira 4.9 5;planta 13 7.7;floreira 1.4 7.7;cesto 11 7.4;vaso_flor 5 7.6;cacto@56 1.2 1.02;caixote_v 12.8 5.2", "a": [[1.9, 1.5, "Livro das plantas", "plantas", 20]], "g": [[7, 3], [4.4, 6]]},
	"casa_otto": {"t": [13, 8], "c": [[0, 13, "madeira", "creme"]], "m": "lareira 2.2 1;janela_am 5.6 -.9;!barril 4.6 1.2;cristaleira 8.2 1;quadro_g 10.5 -1.4;cama_ama 11.8 3.1;criado 10.3 1.2;tapete 7 6;mesa_posta 3 5.6;cadeira 1.1 5.4;cadeira 4.9 5.4;!colmeia 12 7.4;planta .9 7.7;poltrona 9.4 5;livros 9.6 7.4;lenha 4.4 2.1;cesto 11.9 5", "a": [], "g": [[6.6, 3], [5, 6]]},
	"casa_anselmo": {"t": [15, 8], "c": [[0, 15, "escuro", "roxo"]], "m": "estante 1.7 1;estante 4.3 1;arandela 6 -1.5;janela_rx 7.8 -.9;estante 10.3 1;relogio 12.1 1;cama_roxa 13.8 3.1;escrivaninha 3.6 4.6;globo 6.4 4.4;pedestal 9.2 3.6;tapete_rx 9.2 6.6;poltrona 11.4 5.6;planta 14 7.7;livros 5.6 7.4;livros@56 4.3 1.02;telescopio 1.4 7.6;livros 12.2 7.6;arca 13.6 5", "a": [], "g": [[4, 2.4], [8.6, 6]]},
	"casa_iris": {"t": [17, 8], "c": [[0, 17, "claro", "azul"]], "m": "remedios 2 1;janela_az 5 -.9;comoda 7.4 1.2;guardaroupa 9.8 1;cama_azul 12.2 3.1;criado 13.9 1.2;quadro2 13.9 -1.4;cama_roxa 15.7 3.1;tapete_az 9 6.2;mesa_posta 3.2 5.4;cadeira 1.3 5.2;cadeira 5.1 5.2;planta .9 7.7;floreira 15.6 7.7;costura 13.8 6.2;cesto 11.9 7.4;trepadeira 3.4 -1.2;vaso_flor 6.6 7.6;pufe 11.6 5.6", "a": [], "g": [[7.4, 3], [10, 5.6]]},
	"casa_bento": {"t": [17, 8], "c": [[0, 17, "pedra", "tijolo"]], "m": "lareira 2.2 1;ferramentas 5.6 -.8;lenha 5 1;estante 8.8 1;janela 11.3 -.9;cama 13.4 3.1;cama_verde 15.8 3.1;tapete 9 6.2;mesa_posta 3.2 5.6;cadeira 1.3 5.4;cadeira 5.1 5.4;!barril 1 7.4;!barril 2 7.6;poltrona 11.6 5.4;arca 14.6 5.6;planta 16 7.7;caixote 6.4 7.6;cavalinho 12.4 7.6;quadro3 13.6 -1.8", "a": [], "g": [[6, 3], [9, 5.6]]},
	"casa_ceu": {"t": [16, 8], "c": [[0, 16, "madeira", "rosa"]], "m": "piano 2.2 1.5;quadro1 2.2 -1.6;violao 4.8 1;janela_rx 6.9 -.9;quadro_g 9.6 -1.4;vitrola 9.4 1.2;cama_roxa 11.6 3.1;criado 13.2 1.2;cama_p 14.8 3.1;tapete_rx 8 6.2;sofa_v 2.4 5.2;tapete_redvd 2.6 7;mesinha 2.6 7;planta .9 7.8;floreira 14.6 7.7;cavalete 11.8 6;urso 13.4 5.6;guirlanda 13.4 -1.8;livros 6 7.6;pufe 5.2 6", "a": [], "g": [[4.4, 3], [8.6, 5.6]]},
	"casa_zulmira": {"t": [17, 8], "c": [[0, 17, "xadrez", "creme"]], "m": "pia 2.4 1.2;armario_alto 2.4 -1.3;panelas 5.8 -1.8;!fogao 5.8 1.2;janela 8.6 -.9;cristaleira 11 1;cama 13.2 3.1;relogio 14.7 1;cama_p 16 3.1;mesa_posta 3.8 5.6;cadeira 1.9 5.4;cadeira 5.7 5.4;tapete_red 9.8 6.4;poltrona 11.6 5.2;cesto 13 5.4;brinquedos 15.8 5.8;planta .9 7.7;urso 14.4 7.4;geladeira .8 3.6;caixote_v 1 5;floreira 7 7.7", "a": [], "g": [[6, 3], [10, 5]]},
	"casa_tiao": {"t": [13, 8], "c": [[0, 13, "madeira", "azul"]], "m": "aquario 1.6 1;quadro3 3.6 -1.4;janela_az 5.8 -.9;lareira 8.8 1;cama_azul 11.7 3.1;quadro_g 11.6 -1.7;mesa_posta 3 5.4;cadeira 1.1 5.2;cadeira 4.9 5.2;tapete_az 7.8 6.2;!barril 1 7.4;!barril 2.1 7.6;planta 12.2 7.7;poltrona 10 5.2;guardachuva 3.9 1;lenha 6.4 1.2;arca 9.6 7.6", "a": [], "g": [[5, 3], [8, 5]]},
}

static func dentro(id: String) -> Dictionary:
	return _minha() if id == "casa" else DENTRO[id]

## A casa do jogador cresce com as reformas: cama de solteiro, quarto de casal, cozinha e quarto das crianças.
static func _minha() -> Dictionary:
	var nv := int(Estado.s.obras.casa)
	var m := []
	var a := []
	var c := []
	var coz := 8.0 if nv >= 2 else 6.0
	var sala := func(x: float, y: float) -> Array: return [coz + x, y]
	var poe := func(x0: float, l: String) -> void:
		for q in l.split(";"):
			var p := q.split(" ")
			m.append("%s %s %s" % [p[0], x0 + float(p[1]), p[2]])
	if nv < 2:
		c.append([0, 6, "xadrez", "verde"])
		poe.call(0.0, "caixote .95 1.3;!fogao 2.7 1.2;panelas 2.7 -1.9;geladeira 4.8 1;prateleirinha 4.7 -2.4;trepadeira .8 -1.3;tapete_redvd 3 6;caixote_v .95 3.6;saco .9 5.2;mesa_red 2.9 5;vaso_flor@17 2.9 5.02;banquinho 1.6 4.8;banquinho 4.2 4.8;lenha 1.3 7.7;floreira 4.8 7.8")
		a.append([2.7, 1.7, "Cozinhar", "cozinha", 18])
		a.append([4.8, 1.5, "Geladeira", "geladeira", 18])
	else:
		c.append([0, 8, "xadrez", "verde"])
		poe.call(0.0, "pia 2.2 1.2;armario_alto 2.2 -1.4;panelas 5.4 -1.9;!fogao 5.3 1.2;geladeira 7 1;tapete_red 3.7 6;mesa_posta 3.7 5.4;cadeira 1.8 5.2;cadeira 5.6 5.2;planta .9 7.7;caixote .95 3;caixote_v 6.9 3.4;trepadeira 6.9 -2.2;lenha 6.8 7.7")
		a.append([5.3, 1.7, "Cozinhar", "cozinha", 18])
		a.append([7, 1.5, "Geladeira", "geladeira", 18])
	c.append([coz, coz + (15 if nv == 0 else 13), "claro", "creme"])
	poe.call(coz, "tv 1.5 1.3;prateleirinha 1.5 -1.7;calendario 3.6 -1.2;arca 3.6 1;janela 5.5 -.9;lareira 7.9 1;janela 10.3 -.9;!vaso1 5.7 1.1;lenha 10.2 1.1;tapete 7.6 6;planta .9 7.7")
	a.append(sala.call(1.6, 1.8) + ["Ver TV", "tv", 20])
	a.append(sala.call(3.6, 1.4) + ["Ver o calendário", "calendario", 16])
	var fim := coz + 13
	var cama := Vector2(coz + 13.7, 3.1)
	if nv == 0:
		poe.call(coz, "cama 13.7 3.1;criado 12.1 1.2;tapete_redaz 12.4 6;mesa_posta 3.1 5.2;cadeira 1.2 5;cadeira 5 5;floreira 11.2 7.8;planta 14.1 7.7;quadro1 12.2 -1.4;quadro2 13.8 -1.6;cesto 2.6 7.6;poltrona 10.9 4.4;livros 13.9 5.9;urso@30 14.3 3.2")
		fim = coz + 15.0
	else:
		poe.call(coz, "estante 12 1;cacto@56 12.4 1.02;tapete_redaz 3.2 7.2;sofa 3.4 5;mesinha 3.4 7;poltrona_vd 5.9 6.6;abajur 1.1 4.8;floreira 11.8 7.7;vitrola 11.9 3.6;cesto 10.4 7.5")
		a.append(sala.call(12, 1.5) + ["Livro das plantas", "plantas", 18])
		c.append([fim, fim + 9, "escuro", "rosa"])
		poe.call(fim, "guardaroupa 1.4 1;criado 3.1 1.2;quadro2 3.1 -1.6;janela_rx 5 -1.3;cama_casal 5 3.1;criado 6.9 1.2;comoda 8 2.9;arandela 7 -1.5;quadro1 8.2 -1.3;tapete_rx 5 6.2;planta 8.1 7.7;poltrona 1.5 5.2;vaso_flor .8 7.6;pufe 8 5.2")
		cama = Vector2(fim + 5, 3.1)
		fim += 9
		if nv >= 3:
			c.append([fim, fim + 8, "claro", "azul"])
			poe.call(fim, "%s 1.4 1.6;guirlanda 5.9 -2.4;janela_am 3.4 -.9;brinquedos 3.7 1.3;cama_p 5.5 3.1;cama_ama 7.1 3.1;tapete_redaz 4 6.2;trem 4 5.2;cavalinho 1.4 5;urso 6.9 4.8;planta 7.2 7.7;livros 2.2 7.6;prateleirinha 1.4 -1.6" % ("berco_bebe" if Estado.idade_filho() in range(0, 7) else "berco"))
			fim += 8
	a.append([cama.x, cama.y + 0.3, "Dormir", "@dormir", 34])
	return {"t": [fim, 8], "c": c, "m": ";".join(m), "a": a, "g": [[coz + 6, 3.2]], "p": coz + 7.5, "cama": [cama.x - (1.6 if nv == 0 else 2.0), cama.y + 0.6]}
