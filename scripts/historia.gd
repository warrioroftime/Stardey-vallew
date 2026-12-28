class_name Historia
## A história de Vila Girassol, em capítulos. Cada um tem um objetivo do próprio jogo; ao cumprir,
## fale com o morador indicado para ver a cena, ganhar uma página do diário da Aurora e seguir adiante.
## pede: [tipo, chave, quantidade, texto]. cena: [quem fala, texto]; "" é o narrador, "eu" é o jogador.

const PROLOGO := [
	["cena_0", "Há quarenta anos, no meio desta praça, crescia uma flor que não existia em nenhum outro lugar: o Girassol de Ouro."],
	["cena_0", "Dizem que ele brilhava até de noite. Enquanto brilhou, nenhuma colheita se perdeu e ninguém quis ir embora."],
	["cena_1", "Até a noite do tremor. A terra sacudiu, a mina desabou e, quando o sol nasceu, a flor tinha sumido."],
	["cena_1", "Naquela mesma noite sumiu também quem cuidava dela: Aurora, a sua tia-avó. A vila decidiu que a culpa era dela."],
	["cena_2", "Aurora nunca voltou e nunca se defendeu. Mas, antes de partir para sempre, deixou uma carta com o seu nome."],
	["cena_2", "\"A fazenda é sua. Cuide da terra e escute as pessoas. A verdade ficou espalhada por aí, e eu acho que você vai encontrá-la. Com amor, Aurora.\""],
]

const CAPITULOS := [
	{"t": "A carta de Aurora", "pede": ["st", "colheu", 5, "Colha 5 plantas"], "quem": "dirceu", "g": 200,
		"cena": [["dirceu", "Então a fazenda voltou a dar colheita. Eu não acreditei quando a Dora me contou."],
			["eu", "Minha tia-avó Aurora me deixou a terra. O senhor a conheceu?"],
			["dirceu", "Aurora... Faz muito tempo que ninguém diz esse nome aqui na praça."],
			["dirceu", "Ela cuidava do Girassol de Ouro. Na noite do tremor, os dois sumiram juntos. Cada um tire as suas conclusões."],
			["dirceu", "Este caderno ficou esquecido na Casa do Vale. As páginas foram arrancadas, só sobrou a primeira. Acho que é seu por direito."]],
		"pagina": "Hoje o girassol virou o rosto para mim, e não para o sol. Bento, que tem oito anos, disse que a flor gosta de mim. Eu disse que ela gosta de quem fica.",
		"comenta": ["Você é da família da Aurora? Não repita isso perto do prefeito.", "Aquela fazenda ficou fechada quarenta anos. É bom ver fumaça na chaminé."]},
	{"t": "Um nome que ninguém diz", "pede": ["st", "falou", 6, "Conheça 6 moradores"], "quem": "zulmira", "g": 300,
		"cena": [["zulmira", "Andei vendo você de porta em porta, conversando com todo mundo. Igualzinho a ela."],
			["eu", "Dona Zulmira, a senhora acha que a Aurora roubou a flor?"],
			["zulmira", "Quem rouba uma flor não passa a noite anterior regando. Eu a vi. Ela estava preocupada com a mina, não com a praça."],
			["zulmira", "Na manhã seguinte achei esta folha debaixo da porta da padaria. Tive medo de mostrar. Medo de quê, já nem sei."]],
		"pagina": "A terra está inquieta. O girassol treme quando encosto a orelha no caule. Avisei a prefeitura três vezes. O rapaz novo, o Dirceu, disse que flor não entende de mina.",
		"comenta": ["A Zulmira guarda mais coisas do que receita, viu?", "Eu era criança, mas lembro do brilho na praça. Dava para ler de noite."]},
	{"t": "A porta fechada", "pede": ["st", "obra_mina", 1, "Abra a entrada da mina"], "quem": "bento", "g": 400,
		"cena": [["bento", "Você tirou as pedras. Quarenta anos, e você tirou as pedras."],
			["bento", "Meu pai estava lá dentro naquela noite. Ele e mais onze."],
			["eu", "Eu sinto muito, Bento."],
			["bento", "Não sinta. Eles saíram. Os doze. Contaram que uma luz dourada foi na frente, mostrando o caminho."],
			["bento", "Todo mundo achou que era delírio de quem respirou poeira. Eu achei esta folha na bota do meu pai. Leve."]],
		"pagina": "Ouvi as batidas debaixo da terra. Estão vivos. A mina não vai aguentar até de manhã, e ninguém tem coragem de descer. Mas o girassol está brilhando mais forte. Acho que ele sabe.",
		"comenta": ["Doze mineiros saíram vivos daquela noite. Um milagre, eles disseram.", "A mina está aberta de novo? Leve comida e volte antes de escurecer."]},
	{"t": "O que o lago guardou", "pede": ["peixes", "", 6, "Pesque 6 tipos de peixe"], "quem": "tiao", "g": 500,
		"cena": [["tiao", "Seis peixes diferentes! Quem tem paciência com o lago acaba ganhando presente dele."],
			["tiao", "Uma vez puxei uma garrafa em vez de peixe. Faz uns trinta anos. Tinha papel dentro."],
			["eu", "O senhor leu?"],
			["tiao", "Li. E joguei a rede no lago de novo, para ver se vinha o resto. Pescador é assim, só acredita quando vê duas vezes."],
			["tiao", "Toma. Ela era minha amiga. Eu devia ter dito isso em voz alta."]],
		"pagina": "Arranquei três pétalas. Perdoe-me, minha flor. Cada uma ilumina um pedaço do caminho e segura um pedaço do teto. Vou deixar uma no gelo, uma no fogo e uma no cristal. Se alguém as tirar cedo demais, tudo cai.",
		"comenta": ["Três pétalas de ouro? Parece história de pescador. Mas o Tião não mente sobre papel.", "Se tem pétala segurando a mina, eu é que não vou mexer. Você vai?"]},
	{"t": "A casa de todos", "pede": ["salas", "", 1, "Restaure 1 sala da Casa do Vale"], "quem": "nina", "g": 800,
		"cena": [["nina", "As crianças entraram na sala nova e ficaram em silêncio. Você sabe como isso é raro?"],
			["nina", "Contei a elas sobre a Aurora. A Casa do Vale foi ideia dela, sabia? Um lugar onde ninguém ficasse sozinho no inverno."],
			["eu", "Por que tiraram o nome dela da parede?"],
			["nina", "Porque era mais fácil do que pedir desculpas. Achei esta folha atrás do quadro onde o nome ficava."]],
		"pagina": "Tirei os doze. Contei duas vezes. Ninguém me viu direito, só a luz. É melhor assim: se souberem que as pétalas seguram a mina, alguém vai querer vendê-las. Vão perguntar pela flor. Vou deixar que pensem o pior de mim.",
		"comenta": ["As crianças fizeram um desenho da Aurora na escola. Ficou com cinco braços, mas ficou lindo.", "Eu passei quarenta anos com raiva da pessoa errada. Imagine só."]},
	{"t": "A pétala do gelo", "pede": ["guarda", "", 25, "Vença o guardião do andar 25"], "quem": "iris", "g": 1500,
		"cena": [["iris", "Mostre as mãos. Queimadura de frio, claro. E o que é isso brilhando no seu bolso?"],
			["eu", "Uma pétala. O guardião se desfez em luz quando venci, e o teto não caiu."],
			["iris", "Está morna. E tem pulso. Eu sou médica, sei o que é um pulso."],
			["iris", "Quarenta anos bastaram: a pedra em volta já se firmou sozinha. A pétala não segura mais a mina. Ela só está esperando voltar para casa."]],
		"pagina": "Os guardiões não são maus. São a saudade da flor tomando forma, protegendo o que deixei com eles. Quem os vencer com coragem vai encontrar o caminho livre.",
		"comenta": ["Tem uma luz diferente na clínica desde que você deixou a pétala lá.", "Aurora estava dizendo a verdade o tempo todo, então..."]},
	{"t": "Gente que fica", "pede": ["amigos", "", 4, "Tenha 4 amigos com 4 corações"], "quem": "ceu", "g": 2000,
		"cena": [["ceu", "Terminei a música. A do segundo verso, lembra? A palavra que faltava era um nome."],
			["ceu", "\"Quem acendeu a noite e não pediu favor: Aurora, Aurora, devolve a nossa cor.\""],
			["eu", "Ficou linda, Céu."],
			["ceu", "Cantei na taberna ontem. No fim, o pai do Bento se levantou. Noventa anos. Disse que a luz tinha voz de mulher."],
			["ceu", "Agora a vila inteira sabe. Só falta uma pessoa admitir."]],
		"pagina": "Moro longe agora, numa cidade cinza. Planto girassóis comuns na janela. Às vezes sonho que alguém da família volta e que a vila canta. É um sonho bobo, mas eu o rego todo dia.",
		"comenta": ["Não consigo parar de cantarolar a música da Céu.", "O prefeito saiu da taberna no meio da música. Estava chorando."]},
	{"t": "A pétala do fogo", "pede": ["guarda", "", 50, "Vença o guardião do andar 50"], "quem": "dirceu", "g": 4000,
		"cena": [["dirceu", "Não precisa mostrar a pétala. Eu vi o brilho daqui da janela."],
			["dirceu", "Aurora me avisou três vezes. Eu tinha vinte e poucos anos e um cargo novo. Tive vergonha de ter errado e deixei a culpa cair nela."],
			["eu", "O senhor pode contar isso para a vila."],
			["dirceu", "Já contei. Hoje de manhã, na praça, com a voz tremendo. E o nome dela voltou para a parede."],
			["dirceu", "Ela me mandou esta folha há anos. Nunca tive coragem de abrir. Abri hoje."]],
		"pagina": "Dirceu, não guardo raiva. Você era moço e estava com medo, e eu também estava. Se um dia a flor voltar, plante um banco perto dela e sente lá de vez em quando. É tudo o que eu peço.",
		"comenta": ["O prefeito pediu desculpas na frente de todo mundo. Nunca vi coisa igual.", "Falta uma pétala, não é? A vila inteira está torcendo por você."]},
	{"t": "A pétala do cristal", "pede": ["guarda", "", 75, "Vença o guardião do andar 75"], "quem": "anselmo", "g": 8000,
		"cena": [["anselmo", "Três pétalas. Então chegou a hora de eu cumprir uma promessa."],
			["anselmo", "Aurora me procurou antes de partir. Deixou comigo a última página e me fez jurar que só a entregaria a quem trouxesse as três."],
			["eu", "O senhor sabia de tudo?"],
			["anselmo", "Sabia. Foram quarenta anos ouvindo mentira e engolindo a verdade. A coisa mais difícil que já guardei neste museu."],
			["anselmo", "Pétala não brota, disse ela. Mas a semente sim. E a semente está na casa que ela construiu."]],
		"pagina": "A semente está no relógio da Casa do Vale. Ele só volta a andar quando a casa inteira estiver viva outra vez. De propósito: uma flor dessas não cresce em lugar abandonado.",
		"comenta": ["Uma semente dentro do relógio! E a gente reclamando que ele atrasava.", "Quando a Casa do Vale ficar pronta, eu quero estar lá para ver."]},
	{"t": "A hora do relógio", "pede": ["salas", "", 6, "Restaure a Casa do Vale inteira"], "quem": "dirceu", "g": 10000,
		"cena": [["dirceu", "Escute. Está ouvindo? O relógio voltou a andar."],
			["", "O ponteiro completa a volta. Uma portinha se abre no mostrador e uma semente dourada cai na sua mão."],
			["dirceu", "Ela esperou todo esse tempo. Os três pedaços de luz e agora isto."],
			["dirceu", "Não sou eu que devo plantar. Vá até a praça. A vila inteira já está indo para lá."]],
		"pagina": "Se você está lendo isto, então cuidou da terra, escutou as pessoas e ficou. Era só disso que a flor precisava. Sempre foi.",
		"comenta": ["Todo mundo para a praça! É hoje!", "Trouxe um lenço. Vou precisar."]},
	{"t": "O Girassol de Ouro", "pede": ["praca", "", 1, "Plante a semente dourada na praça"], "quem": "", "g": 20000, "cena": [],
		"pagina": "Esta página estava em branco. Agora tem a sua letra: \"Hoje o girassol virou o rosto para a vila inteira.\"",
		"comenta": ["", ""]},
]

const FINAL := [
	["cena_3", "Você abre a terra com as mãos e coloca a semente. Depois, uma por uma, as três pétalas."],
	["cena_3", "Por um instante não acontece nada. Então a Céu começa a cantar baixinho, e a vila inteira canta junto."],
	["cena_4", "O chão se ilumina. O Girassol de Ouro sobe devagar e vira o rosto, não para o sol, mas para as pessoas."],
	["cena_4", "Ao lado dele há um banco novo, com um nome gravado na madeira: Aurora."],
	["cena_4", "Vila Girassol voltou a ter a sua flor. E a flor voltou a ter alguém que fica."],
]
const DEPOIS := ["O girassol acompanha você quando passa, já reparou?", "Sentei no banco da Aurora hoje. O prefeito já estava lá.", "Desde que a flor voltou, até o pão cresce mais.", "Chegou gente nova na estrada, perguntando se tem casa para alugar."]

static func est() -> Dictionary:
	if not Estado.s.has("historia"): Estado.s["historia"] = {"cap": 0, "viu": false, "guarda": []}
	return Estado.s.historia

static func n() -> int: return int(est().cap)
static func acabou() -> bool: return n() >= CAPITULOS.size()
static func cap() -> Dictionary: return CAPITULOS[mini(n(), CAPITULOS.size() - 1)]

## Quanto do objetivo do capítulo já foi feito.
static func feito() -> int:
	var p: Array = cap().pede
	var s := Estado.s
	match p[0]:
		"st":
			if p[1] == "obra_mina": return mini(1, int(s.obras.get("mina", 0)))
			return int(s.st.get(p[1], 0))
		"peixes": return s.peixes.size()
		"salas":
			var q := 0
			for k in s.salas: if Estado.sala(k): q += 1
			return q
		"guarda":
			if int(s.andar_max) > int(p[2]): return int(p[2])
			for g in est().guarda: if int(g) == int(p[2]): return int(p[2])
			return 0
		"amigos":
			var q := 0
			for v in s.amigos: if Estado.coracoes(v) >= 4: q += 1
			return q
	return 0

static func pronto() -> bool: return not acabou() and feito() >= int(cap().pede[2])
## Morador que tem algo para contar agora.
static func alvo() -> String: return String(cap().quem) if pronto() else ""

static func onde(mundo) -> String:
	var a: String = mundo.agenda(alvo())
	if a.begins_with("@"): return " (%s)" % Cidade.CASAS[a.substr(1)].nome
	return " (na rua)"

static func objetivo(mundo) -> String:
	if acabou(): return ""
	var c := cap()
	if pronto(): return "Fale com %s%s" % [Dados.j.vila[c.quem].nome, onde(mundo) if Estado.s.par != c.quem else ""]
	var p: Array = c.pede
	return p[3] + ("  %d/%d" % [feito(), int(p[2])] if int(p[2]) > 1 and p[0] != "guarda" else "")

## Fecha o capítulo e paga a recompensa. A cena vem depois: pular não perde nada.
static func avanca() -> Dictionary:
	var c := cap()
	est().cap = n() + 1
	Estado.da("g", int(c.g))
	Estado.xp(30.0 + 25.0 * n())
	return c
