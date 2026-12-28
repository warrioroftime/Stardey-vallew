extends Node2D
## O mundo: mapas, colisão, jogador, ferramentas, construções, pesca e mina.

const T := 16
const DIRS := {"f": Vector2i(0, 1), "c": Vector2i(0, -1), "e": Vector2i(-1, 0), "d": Vector2i(1, 0)}
const SOLIDOS := ["arvore", "toco", "pedra", "arbusto", "galho", "irrigador"]
const MATO := ["mato", "galho", "flor", "cogumelo"]
var ui
var jogando := false
var mapa := ""
var piso := "fazenda"
var chao: Sprite2D
var solo: Node2D
var marca: Node2D
var camada: Node2D
var camera: Camera2D
var tom: CanvasModulate
var jogador: Node2D
var corpo: Sprite2D
var mao: Sprite2D

var solidos: Array[Rect2] = []
var passagens: Array[Rect2] = []
var acoes: Array = []
var brilhos: Array = []
var animados: Array = []
var nos := {}
var plantas := {}
var bichos: Array = []
var rochas := {}
var andar := 0
var escada := Vector2.INF
var viz := {}

var dir := "f"
var t := 0.0
var trava := 0.0
var giro := 0.0
var invulneravel := 0.0
var por_mouse := false
var segurando := false
var mouse_tela := Vector2.ZERO
var pesca := {}
var perto = null
var trocando := false
var andou := 0.0
var ordem := {}
var golpe := {}
var ferr_mao := ""
var inclina := 0.0
var velo := Vector2.ZERO
var pausa_uso := 0.0
var bracos: Node2D
var rastro: Node2D
var bloco_antes := Vector2i.ZERO
var dentro := false
var sala := {}
var orig := Vector2.ZERO
var portas: Array = []
var janelas: Array = []
var porta_espera := 0.0

func _ready() -> void:
	for l in Cidade.LIGA.split(" "):
		var a := l.split("-")
		for q in [[a[0], a[1]], [a[1], a[0]]]:
			if not viz.has(q[0]):
				viz[q[0]] = []
			viz[q[0]].append(q[1])
	chao = Sprite2D.new()
	chao.centered = false
	solo = Node2D.new()
	solo.draw.connect(_desenha_solo)
	marca = Node2D.new()
	marca.draw.connect(_desenha_marca)
	camada = Node2D.new()
	camada.y_sort_enabled = true
	tom = CanvasModulate.new()
	chao.z_index = -10
	solo.z_index = -9
	marca.z_index = -5
	for n in [chao, solo, marca, camada, tom]:
		add_child(n)
	jogador = Node2D.new()
	corpo = Arte.boneco("g_t0_f0", 9.0)
	jogador.add_child(corpo)
	mao = Sprite2D.new()
	mao.visible = false
	jogador.add_child(mao)
	rastro = Node2D.new()
	rastro.draw.connect(_desenha_rastro)
	jogador.add_child(rastro)
	bracos = Node2D.new()
	bracos.draw.connect(_desenha_bracos)
	jogador.add_child(bracos)
	camera = Camera2D.new()
	camera.top_level = true
	camera.zoom = Vector2(1, 1)
	jogador.add_child(camera)

func pausado() -> bool:
	return trocando or ui == null or (jogando and ui.ocupado())

# ---------- montar os mapas ----------
func abre(nome: String, pos: Vector2, n_andar := 0) -> void:
	if jogador.get_parent():
		camada.remove_child(jogador)
	for c in camada.get_children():
		c.queue_free()
	for l in [solidos, passagens, acoes, brilhos, animados, bichos, portas, janelas, sombras]:
		l.clear()
	nos.clear()
	plantas.clear()
	rochas.clear()
	pesca = {}
	escada = Vector2.INF
	mapa = nome
	andar = n_andar
	var tema := _tema()
	piso = "mina%d" % (andar % 4) if nome == "mina" else nome
	dentro = Cidade.CASAS.has(nome)
	orig = Vector2.ZERO
	porta_espera = 0.4
	if dentro: _planta_baixa(nome)
	chao.visible = not dentro
	if not dentro: chao.texture = load("res://imagens/mina_%d_%d.png" % [tema, andar % 4] if nome == "mina" else "res://imagens/%s_%d.png" % [nome, Estado.estacao()])
	camada.add_child(jogador)
	if dentro and pos.x < 0:
		pos = (Vector2(sala.cama[0], sala.cama[1]) + orig) * T
		dir = "f"
	elif dentro and pos == Vector2.INF:
		pos = (Vector2(sala.get("p", sala.t[0] / 2.0), sala.t[1] - 0.3) + orig) * T
		dir = "c"
	jogador.position = pos
	ordem = {}
	golpe = {}
	giro = 0.0
	_ajusta()
	match nome:
		"fazenda": _fazenda()
		"vila": _vila()
		"mina": _mina(tema)
		_: _interior()
	if dentro and not passa(pos): jogador.position = (Vector2(sala.get("p", sala.t[0] / 2.0), sala.t[1] - 0.3) + orig) * T
	var tam := Dados.tamanho(piso)
	camera.limit_left = -9999 if dentro else 0
	camera.limit_top = -9999 if dentro else 0
	camera.limit_right = 9999 if dentro else int(tam.x)
	camera.limit_bottom = 9999 if dentro else int(tam.y)
	_ajusta()
	camera.reset_smoothing()
	solo.queue_redraw()
	Mapinha.prontos.erase("mina")
	Mapinha.comeca_nevoa(self)
	mapa_sujo = 0.05
	Estado.s.mapa = nome if nome != "mina" else "fazenda"
	_clima()

func poe(n: String, x: float, y: float, solido := 0.0, fundo := 8.0) -> Sprite2D:
	var nv := n + "_neve"
	var s := Arte.boneco(nv if Estado.estacao() == 3 and Arte.existe(nv) else n)
	s.position = Vector2(roundf((x + orig.x) * T), roundf((y + orig.y) * T))
	camada.add_child(s)
	if solido > 0.0:
		solidos.append(Rect2(s.position.x - solido / 2, s.position.y - fundo, solido, fundo))
	var p: Array = Arte.pos.get(n, [])
	if p.size() > 5:
		for j in p[5]:
			var r := ColorRect.new()
			r.color = Color(2.6, 1.9, 0.8)
			r.position = Vector2(j[0], j[1]) + s.offset
			r.size = Vector2(j[2], j[3])
			r.mouse_filter = Control.MOUSE_FILTER_IGNORE
			s.add_child(r)
			brilhos.append(r)
	return s

func luz(x: float, y: float, raio: float, cor := Color.TRANSPARENT) -> void:
	var s := Sprite2D.new()
	s.texture = Arte._luz
	s.scale = Vector2.ONE * raio / 64.0
	s.position = (Vector2(x, y) + orig) * T
	s.z_index = 5
	s.modulate = cor if cor.a > 0.0 else Color(0.75, 0.42, 0.14) if dentro else Color(1.5, 0.75, 0.22)
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = m
	camada.add_child(s)
	brilhos.append(s)

func acao(x: float, y: float, txt: String, f: Callable, r := 22.0) -> void:
	acoes.append({"p": (Vector2(x, y) + orig) * T, "r": r, "txt": txt, "f": f})

func _bicho(tp: String, id: String, pos: Vector2, dados := {}, area := Rect2()) -> Criatura:
	var c := Criatura.new().prepara(self, tp, id, pos, dados)
	c.area = area
	camada.add_child(c)
	bichos.append(c)
	return c

func _fazenda() -> void:
	var s := Estado.s
	var o: Dictionary = s.obras
	var e: Dictionary = s.enf
	var est := Estado.estacao()
	passagens.append(Rect2(46.4 * T, 18.2 * T, 5.1 * T, 1.5 * T))
	poe("pier", 48.9, 19.75).z_index = -1
	poe("casa", 31.5, 11.8, 100, 34)
	_porta("casa")
	poe("caixa", 35.4, 12.5, 26, 9)
	acao(35.4, 12.9, "Vender", ui.abre.bind("venda"))
	poe("correio", 28.2, 12.2, 8, 5)
	acao(28.2, 12.6, "Obras e enfeites", ui.abre.bind("obras"), 18)
	poe("bau_0", 26.3, 12.4, 16, 8)
	acao(26.3, 12.8, "Baú", ui.abre.bind("bau"), 18)
	_obra("galinheiro", "galinheiro", 23, 11.7, 64, 28, "Animais", ui.abre.bind("animais"))
	_obra("estabulo", "estabulo", 45, 11.7, 84, 30, "Animais", ui.abre.bind("animais"))
	_obra("cozinha", "fogao", 38.6, 11.9, 32, 10, "Cozinhar", ui.abre.bind("cozinha"))
	_obra("oficina", "oficina", 40.8, 36.8, 84, 28, "Oficina", ui.abre.bind("oficina"))
	_obra("apiario", "apiario", 21.5, 33.6, 80, 28, "", Callable())
	_obra("tacho", "barril", 25.8, 33.2, 14, 8, "Tachos", ui.abre.bind("tacho"))
	if int(o.tacho) > 0:
		poe("barril", 26.9, 33.2, 14, 8)
	if int(o.estabulo) > 0:
		poe("silo", 49.2, 11.5, 28, 14)
	if Estado.sala("mural"):
		poe("estufa", 31.5, 37.4, 96, 30)
	poe("entrada", 56, 11.15)
	if int(o.mina) > 0:
		acao(56, 11.6, "Entrar na mina", ui.abre.bind("elevador"))
	else:
		for q in [[55.1, 11.6, 0], [56.9, 11.7, 1], [56, 12.2, 2]]:
			poe("penedo_%d" % q[2], q[0], q[1], 20, 9)
		acao(56, 12.6, "Entrada bloqueada", ui.abre.bind("obras"))
	poe("placa1", 68.6, 11.9, 8, 5)
	if int(o.galinheiro) + int(o.estabulo) > 0:
		for x in range(46, 62):
			if x < 47 or x > 48:
				_cerca("cerca_h", x + 0.5, 31)
			_cerca("cerca_h", x + 0.5, 41.6)
		for y in range(31, 42):
			_cerca("cerca_v", 46, y + 0.4)
			_cerca("cerca_v", 62, y + 0.4)
		poe("feno_fardo", 51, 32.6, 20, 9)
		acao(51, 33, "Cocho", encher_cocho)
		var i := 0
		for a in s.animais:
			i += 1
			_bicho("animal", a.k, Vector2(48.5 + (i * 37 % 120) / 10.0, 34.2 + (i * 53 % 65) / 10.0) * T, a, Rect2(47.2 * T, 33.6 * T, 13.6 * T, 7.4 * T))
	# enfeites
	if e.has("espantalho"): poe("espantalho", 24.4, 14.4, 8, 5)
	if e.has("vasos"):
		poe("vaso2", 36.9, 12.3, 16, 8)
		poe("vaso3", 27.3, 12.3, 14, 7)
	if e.has("pomar"):
		for q in [[23.4, 30.2, 1], [26, 31, 2], [37.6, 31, 3], [39.6, 30.2, 4]]:
			poe("frutifera_%d_%d" % [est, q[2]], q[0], q[1], 10, 6)
	if e.has("lampioes"):
		for q in [[27, 14.2], [36.2, 14.2], [22.3, 28.4], [39.8, 28.4], [53.6, 12.1]]:
			poe("lampiao", q[0], q[1], 6, 4)
			luz(q[0], q[1] - 1.8, 52)
	if e.has("cerca"):
		for x in range(22, 40):
			if x < 29 or x > 33: _cerca("cerca_h", x + 0.5, 29)
	if e.has("poco"):
		poe("poco", 44.6, 26, 32, 14)
		acao(44.6, 26.4, "Encher regador", encher_regador)
	if e.has("balanco"): poe("balanco", 29.3, 30.6, 22, 8)
	if e.has("luzes"):
		for x in [30.2, 32.9]:
			poe("luzes", x, 29.6)
			luz(x, 28.8, 34)
	if e.has("bancada"): poe("bancada", 35, 30.9, 36, 10)
	if e.has("moinho"):
		var m := poe("moinho_0", 46.2, 17.2, 40, 16)
		animados.append([m, "moinho_", 8, 7.0])
	if e.has("mascote"): _bicho("pet", "furao", Vector2(33, 14.4) * T, {}, Rect2(20 * T, 13 * T, 24 * T, 16 * T))
	for k in s.pets:
		_bicho("pet", k, Vector2(randf_range(28, 35), randf_range(13.6, 14.6)) * T, {}, Rect2(20 * T, 13 * T, 24 * T, 16 * T))
	if s.par != "" and s.minuto >= 480 and s.minuto < 1020 and not s.chuva:
		_bicho("npc", s.par, Vector2(30, 13.3) * T, {"fixo": true})
	for q in [["esquilo", 14, 14], ["corca", 12, 38], ["raposa", 28, 44], ["veado", 52, 45], ["guaxinim", 66, 30], ["coruja", 8, 26]]:
		if randf() < 0.6:
			_bicho("bicho", q[0], Vector2(q[1], q[2]) * T, {}, Rect2(2 * T, 7 * T, 67 * T, 40 * T))
	luz(31.5, 10.6, 40)
	var flores := []
	if est < 3:
		var i := 0
		for q in [[43.6, 15.8], [68, 14.8], [64, 14.8]]:
			flores.append(poe("canteiro_%d" % i, q[0], q[1], 40, 9).position)
			i += 1
		for q in [[27, 10.8], [69.4, 11.4], [66.6, 11.4]]:
			var g := poe("girassois_%d" % (i % 3), q[0], q[1], 14, 6)
			g.material = Arte.vento_leve
			flores.append(g.position)
			i += 1
	camada.add_child(Natureza.new().prepara(self, flores))
	for k in s.objs:
		_no_obj(k)
	for k in s.solo:
		_no_planta(k)

func _cerca(n: String, x: float, y: float) -> void:
	poe(n, x, y)
	solidos.append(Rect2(x * T - 8, y * T - 6, 16, 6) if n == "cerca_h" else Rect2(x * T - 3, y * T - 16, 6, 16))

## Construção pronta, ou o lote dela quando o nível já libera.
func _obra(k: String, desenho: String, x: float, y: float, larg: float, fundo: float, txt: String, f: Callable) -> void:
	if int(Estado.s.obras[k]) > 0:
		poe(desenho, x, y, larg, fundo)
		if txt != "":
			acao(x, y + 0.5, txt, f, 24)
	elif Estado.s.nv >= Dados.j.obras[k].nv:
		poe("lote_%d" % Estado.estacao(), x, y).z_index = -1
		poe("placa3", x, y - 0.4, 8, 5)
		acao(x, y, "Construir: " + Dados.j.obras[k].nome, ui.abre.bind("obras"), 24)

func _vila() -> void:
	for c in [15.6, 34.5, 52.6, 61.6]:
		var x := 66.0 + sin(c * 0.3) * 0.6
		passagens.append(Rect2((x - 2.7) * T, (c - 1.3) * T, 5.4 * T, 2.0 * T))
		poe("ponte", x, c + 1.3).z_index = -1
		solidos.append(Rect2((x - 2.6) * T, (c - 2.0) * T, 5.2 * T, 8))
		solidos.append(Rect2((x - 2.6) * T, (c + 0.6) * T, 5.2 * T, 8))
	var pronta = Estado.s.salas.size() == 6
	for k in Estado.s.salas:
		if not Estado.sala(k): pronta = false
	var predios: Array[Rect2] = []
	for k in Cidade.CASAS:
		var q: Dictionary = Cidade.CASAS[k]
		if q.has("fazenda"): continue
		var d: String = "centro_novo" if k == "centro" and pronta else k
		var p: Array = Arte.pos[k]
		var x: float = q.x - (float(p[6]) if p.size() > 6 else 0.0) / T
		poe(d, x, q.y, q.larg, 32)
		predios.append(Rect2(x - q.larg / 32.0 - 1.2, q.y - 7.0, q.larg / 16.0 + 2.4, 9.2))
		_porta(k)
	animados.append([poe("fonte_0", 45, 36, 52, 24), "fonte_", 3, 6.0])
	for q in [[7, 33], [15, 33], [23.5, 33], [26.6, 36.6], [33, 33], [37, 28.6], [53, 28.6], [37, 40.8], [53, 40.8], [58.2, 36.6], [63, 33], [69.4, 33], [70.6, 36.6], [78, 33], [83, 36.6], [91, 33], [18.5, 17.4], [30.4, 17.4], [43, 17.4], [54, 17.4], [63.4, 14.6], [68.6, 14.6], [81.8, 17.4], [16, 54.4], [30.4, 51.4], [41, 50.6], [53, 50.6], [63.4, 51.4], [69, 54.6], [79, 51.4]]:
		poe("lampiao", q[0], q[1], 6, 4)
		luz(q[0], q[1] - 1.8, 56)
	for q in [[41, 29.6], [49, 29.6], [41, 40.6], [49, 40.6], [17.4, 39.6], [21.5, 39.6], [44, 51.2], [50, 51.2]]:
		poe("banco", q[0], q[1], 28, 7)
	for q in [[38.6, 27.8, 1], [51.4, 27.8, 1], [5.6, 32.2, 3], [14.4, 32.2, 2], [15.9, 32.2, 1], [23, 32.2, 3], [57.6, 32.2, 2], [64, 32.2, 1], [70.6, 32.2, 3], [77.2, 32.2, 1], [83, 32.2, 2], [91, 32.2, 3], [9, 14.2, 1], [17, 14.2, 2], [71.4, 14.2, 1], [78.6, 14.2, 1], [57, 51.2, 2], [69.2, 51.2, 3]]:
		poe("vaso%d" % q[2], q[0], q[1], 14, 7)
	for q in [[4.4, 32.6, 2], [30.2, 33, 1], [57.8, 33, 1], [30.2, 53.8, 1]]:
		poe("placa%d" % q[2], q[0], q[1], 8, 5)
	acao(4.4, 33, "Ler a placa", ui.abre.bind("mapa"), 20)
	acao(30.2, 33.4, "Ler a placa", ui.abre.bind("mapa"), 20)
	poe("poco", 25, 42.6, 32, 14)
	if Historia.acabou():
		poe("girassol_ouro", 42.2, 38.4, 12, 7)
		poe("banco", 44.8, 39.4, 28, 7)
		luz(42.2, 33.6, 110)
		acao(42.2, 38.8, "Olhar o Girassol de Ouro", func(): ui.texto("O Girassol de Ouro", "Ele vira o rosto para você. Enquanto brilhar, tudo o que a fazenda produz vale 10% a mais. No banco ao lado está escrito: Aurora."), 24)
	elif Historia.cap().pede[0] == "praca":
		acao(42.2, 38.4, "Plantar a semente dourada", ui.final_historia, 26)
		luz(42.2, 38, 40)
	poe("balanco", 34, 44, 22, 8)
	poe("feno_fardo", 82.6, 30.6, 20, 9)
	poe("barril", 65, 49.6, 14, 8)
	var festa := Estado.festa()
	var i := 0
	for q in ([[39.4, 33], [50.6, 33], [39.4, 38.4], [50.6, 38.4]] if festa else [[43.6, 49.2], [47, 49.2], [50.4, 49.2]]):
		poe("barraca_%d" % i, q[0], q[1], 40, 14)
		i += 1
	if festa: acao(45, 36.6, "Participar da festa", festejar, 34)
	var flores := _vila_nova()
	# árvores, arbustos e capim longe das ruas e das casas
	var est := Estado.estacao()
	var r := RandomNumberGenerator.new()
	r.seed = 77
	var postas: Array[Vector2] = []
	for n in 1500:
		var p := Vector2(r.randf_range(2.5, 109), r.randf_range(8.5, 63))
		var v := r.randi() % 9
		var tipo := r.randf()
		var ok := true
		for c in [Vector2.ZERO, Vector2(-1.1, 0), Vector2(1.1, 0), Vector2(0, -1.3), Vector2(0, 0.9)]:
			if Dados.piso("vila", (p + c) * T) != Dados.GRAMA: ok = false
		for q in predios:
			if q.has_point(p): ok = false
		for q in postas:
			if q.distance_to(p) < (2.6 if tipo < 0.4 else 1.3): ok = false
		if Rect2(31, 41, 6, 4).has_point(p) or Rect2(23, 40, 4, 3.4).has_point(p) or Rect2(41, 46, 12, 5).has_point(p) or Rect2(95.5, 36.5, 14, 10.5).has_point(p) or Rect2(96, 18, 14, 9.6).has_point(p) or p.y > 62: ok = false
		for q in flores:
			if q.distance_to(p * T) < 36: ok = false
		if not ok or postas.size() > 205: continue
		postas.append(p)
		var s: Sprite2D
		if tipo < 0.4:
			s = poe("arvore_%d_%d" % [est, v], p.x, p.y, 10, 6)
			s.material = Arte.vento_leve
			s.add_child(Arte.sombra(13.0))
		elif tipo < 0.7: s = poe("arbusto_%d_%d" % [est, v % 5], p.x, p.y, 12, 6)
		else: s = poe("mato_%d_%d" % [est, v % 6], p.x, p.y)
		if tipo >= 0.4: s.material = Arte.vento
	i = 0
	for v in Dados.j.vila:
		i += 1
		if v == Estado.s.par: continue
		var n := agenda(v)
		var off := Vector2([-15, 0, 15, -8, 8][i % 5], [0, 7, 2, 9, 4][i % 5])
		var c := _bicho("npc", v, ponto(n.trim_prefix("@")) + off, {"off": off})
		c.no = n.trim_prefix("@")
		c.destino = n
		c.visible = not n.begins_with("@")
	for q in [["golden", 47, 38.6], ["laranja", 18, 36.8], ["pug", 50, 65], ["tricolor", 70, 37]]:
		_bicho("pet", q[0], Vector2(q[1], q[2]) * T, {}, Rect2((Vector2(q[1], q[2]) - Vector2(7, 3)) * T, Vector2(14, 6) * T))
	camada.add_child(Natureza.new().prepara(self, flores))

## Bairro novo e praia: parquinho, campinho, calçadão, píer e canteiros. Devolve onde estão as flores.
func _vila_nova() -> Array:
	var est := Estado.estacao()
	var flores := []
	for q in [[95.6, 17.4], [109, 17.4], [92.4, 24], [92.4, 30.6], [96.6, 36.8], [107.4, 36.8], [92.4, 45], [96.4, 54], [92.2, 58.4], [5, 60.2], [17, 60.2], [34.6, 60.2], [51, 60.2], [60, 60.2], [69.6, 60.2], [76.6, 60.2], [83, 60.2], [102.5, 60.2], [107.6, 60.2]]:
		poe("lampiao", q[0], q[1], 6, 4)
		luz(q[0], q[1] - 1.8, 56)
	for q in [[97.4, 27.8], [104, 27.8], [101, 48], [26, 63.4], [38, 63.4], [52, 63.4], [78, 63.4], [92, 63.4], [103.4, 54.6]]:
		poe("banco", q[0], q[1], 28, 7)
	if est < 3:
		var i := 0
		for q in [[39.4, 27.4], [50.6, 27.4], [34.2, 38], [56.8 - 1.4, 30.4], [13, 32.6], [25.6, 32.4], [66.8 + 4, 32.4], [81.8, 32.4], [96, 32.4], [107.6, 32.4], [32.4, 50.4], [42.4, 54.8], [52, 54.8], [65 + 5, 54.6], [83.6, 50.6], [94.8 + 2, 58.6], [104, 50.2], [108, 50.2], [9, 59.6], [29.9 + 2, 58.6], [48.6, 59], [67.6 + 12, 59], [100, 59.4], [105, 59.4], [20.6, 13.4 + .6], [43.4, 13.6], [94 + 1.8, 13.4]]:
			var s := poe("canteiro_%d" % (i % 6), q[0], q[1], 40, 9)
			flores.append(s.position)
			i += 1
		for q in [[2.6, 31.4], [5, 30.6], [2.6, 38.6], [5.2, 39], [35, 27], [55, 27], [106, 48.6], [109, 48.8], [103, 48.6], [109, 60], [2.8, 60]]:
			if est == 2 and q[0] > 100: continue
			var s := poe("girassois_%d" % (i % 3), q[0], q[1], 14, 6)
			s.material = Arte.vento_leve
			flores.append(s.position)
			i += 1
		for q in [[8, 28.6], [16, 37.4], [22, 38], [31, 30], [31, 37.6], [59, 38], [63, 38.4], [71, 20], [78, 24], [84, 38], [88, 40], [72, 42], [36, 19], [52, 19], [10, 19], [20, 22], [34, 54.8], [64, 57], [86, 20], [90, 27], [97, 19], [108.6, 28.4], [92, 38], [4, 46.6], [20, 47]]:
			var s := poe("moita_%d" % (i % 6), q[0], q[1])
			s.material = Arte.vento_leve
			flores.append(s.position)
			i += 1
	# parquinho e campinho
	poe("escorrega", 100, 22.8, 46, 10)
	poe("balancinho", 104, 21.9, 50, 6)
	acao(104, 22.4, "Balançar", _brinca.bind("Lá do alto dá para ver a fazenda!"), 24)
	poe("gangorra", 106, 24, 44, 6)
	poe("gira", 101.6, 25.8, 36, 10)
	acao(100, 23.4, "Descer no escorregador", _brinca.bind("Uhuuu!"), 26)
	acao(106, 24.6, "Brincar na gangorra", _brinca.bind("Sobe e desce, sobe e desce..."), 24)
	var ca := poe("campo", 102.2, 45.6)
	ca.z_index = -1
	poe("trave", 96.4, 43.4, 14, 6)
	var tr := poe("trave", 108, 43.4, 14, 6)
	tr.flip_h = true
	poe("bola", 102, 41.4)
	acao(102, 41.6, "Chutar a bola", _brinca.bind("Gol!"), 18)
	# praia
	poe("pier_v", 34, 73.6).z_index = -1
	passagens.append(Rect2(33.1 * T, 65 * T, 1.8 * T, 8.2 * T))
	poe("placa_praia", 30.6, 64, 34, 6)
	acao(30.6, 64.4, "Ler a placa", func(): ui.texto("Praia do Girassol", "Peixes do mar mordem aqui e em cima do píer. Varas, iscas e acessórios: Casa de Pesca, no calçadão, depois da ponte."), 22)
	var j := 0
	for q in [[17, 66.4], [26, 66], [41, 66.2], [54, 65.8], [80, 66.4], [96, 66.2], [103, 65.8]]:
		if est < 3: poe("guardasol_%d" % (j % 4), q[0], q[1], 6, 4)
		if est == 3: break
		var to := poe("toalha_%d" % ((j + 1) % 4), q[0] + 1.7, q[1] + 0.5)
		to.z_index = -1
		j += 1
	for q in [[4, 65], [12, 64.8], [24, 65.4], [44.6, 64.6], [58, 65.2], [70.8, 64.8], [84.6, 65.2], [100, 64.8], [108, 65.4]]:
		var s := poe("coqueiro", q[0], q[1], 9, 6)
		s.material = Arte.vento_leve
		s.add_child(Arte.sombra(14.0))
	poe("posto", 71, 67, 36, 10)
	poe("rede", 88, 67.4, 90, 5)
	poe("castelo", 46, 66.6, 24, 7)
	poe("castelo", 19.6, 65.9, 24, 7)
	poe("prancha", 45.6, 64.6, 8, 4)
	poe("prancha", 38.8, 64.8, 8, 4)
	for q in [[28, 73.6], [82, 73.2]]: poe("barco", q[0], q[1])
	for k in 14:
		var c := poe("concha_%d" % (k % 2), 6 + fmod(k * 37.7, 100), 64.6 + fmod(k * 1.7, 2.4))
		c.z_index = -1
	# carrinho de sorvete no calçadão
	poe("barraca_1", 13, 59.8, 40, 14)
	acao(13, 60.4, "Comprar sorvete", ui.abre.bind("sorveteria"), 26)
	return flores

func _brinca(txt: String) -> void:
	trava = 0.5
	_salto(jogador.position)
	ui.aviso(txt, "coracao")
	if not Estado.s.falou.has("brincou"):
		Estado.s.falou["brincou"] = true
		Estado.s.energia = minf(Estado.energia_max(), Estado.s.energia + 10)
		Estado.xp(3)

func _salto(p: Vector2) -> void:
	Som.toca("presente")
	_coracao(p)

func ponto(n: String) -> Vector2:
	if Cidade.PONTOS.has(n): return Vector2(Cidade.PONTOS[n][0], Cidade.PONTOS[n][1]) * T
	return Vector2(Cidade.CASAS[n].x, Cidade.CASAS[n].y + 0.7) * T

func agenda(v: String) -> String:
	var m: float = Estado.s.minuto
	if Estado.festa() and m > 540 and m < 1320:
		return ["po", "pn", "pl", "ps", "pa", "pb"][Dados.j.vila.keys().find(v) % 6]
	var l: Array = Cidade.DIA[v]
	var r: String = l[l.size() - 1][1]
	for q in l:
		if m >= q[0] * 60: r = q[1]
	return r

# ---------- portas e interiores ----------
func _porta(id: String) -> void:
	var q: Dictionary = Cidade.CASAS[id]
	portas.append({"id": id, "p": Vector2(q.x, q.y) * T})
	acao(q.x, q.y + 0.4, "Entrar: " + q.nome if id != "casa" else "Entrar em casa", entra.bind(id), 17)

func aberta(id: String) -> bool:
	var q: Dictionary = Cidade.CASAS[id]
	return Estado.s.minuto >= q.abre * 60 and Estado.s.minuto < q.fecha * 60

func entra(id: String) -> void:
	if trocando: return
	if not aberta(id):
		var q: Dictionary = Cidade.CASAS[id]
		ui.aviso("%s: fechado agora. Abre das %dh às %dh" % [q.nome, q.abre, q.fecha], "")
		Som.toca("erro")
		return
	Som.toca("porta")
	if Cidade.DONO.has(id): Som.toca("sino", -8.0)
	viaja(id, Vector2.INF)

func sai() -> void:
	var q: Dictionary = Cidade.CASAS[mapa]
	Som.toca("porta")
	dir = "f"
	viaja("fazenda" if q.has("fazenda") else "vila", Vector2(q.x, q.y + 0.75) * T)

## Monta a grade de chão do cômodo antes de tudo, para a colisão e o tamanho do mapa.
func _planta_baixa(id: String) -> void:
	sala = Cidade.dentro(id)
	orig = Vector2(1, 5)
	var w: float = sala.t[0]
	var h: float = sala.t[1]
	var p: float = sala.get("p", w / 2)
	var l := []
	for y in int((h + 7) * 4):
		var s := ""
		for x in int((w + 2) * 4):
			var a := Vector2(x + 0.5, y + 0.5) / 4.0 - orig
			s += "1" if (a.x > 0 and a.x < w and a.y > 0 and a.y < h) or (absf(a.x - p) < 1 and a.y > 0 and a.y < h + 1.5) else "4"
		l.append(s)
	Dados.chao[id] = l

const PAREDE_S := ["armario_alto", "panelas", "prateleirinha", "arandela", "espelho", "guirlanda", "trepadeira", "quadro_g", "quadro1", "quadro2", "quadro3", "calendario", "lousa", "mural", "ferramentas"]
const FUNDO := {"cama": 38, "mesa": 20, "mesa_posta": 20, "balcao": 17, "gelo": 18, "maca": 34, "expositor": 13, "expositor_g": 13, "sofa": 16, "sofa_v": 16, "poltrona": 14, "poltrona_vd": 14, "mesinha": 10, "geladeira": 14, "arca": 12, "costura": 14, "caixote": 12, "caixote_v": 12, "pufe": 8, "cesto": 7, "livros": 5, "serra": 18, "escrivaninha": 16, "piano": 16, "pia": 14, "mesa_red": 9, "banquinho": 5, "cadeira": 7, "berco": 14}

func _interior() -> void:
	var w: float = sala.t[0]
	var h: float = sala.t[1]
	var vaos := []
	for i in range(1, sala.c.size()): vaos.append(float(sala.c[i][0]))
	for x in vaos:
		solidos.append(Rect2((x + orig.x) * T - 4, orig.y * T, 8, (h - 3.6) * T))
		solidos.append(Rect2((x + orig.x) * T - 4, (orig.y + h - 1.2) * T, 8, 1.2 * T))
	for l in sala.m.split(";"):
		var q: PackedStringArray = l.split(" ")
		_movel(q[0], float(q[1]), float(q[2]))
	var p: float = sala.get("p", w / 2)
	var cap := poe("n_capacho", p, h + 0.35)
	cap.z_index = -1
	var sb := Node2D.new()
	sb.z_index = -1
	sb.draw.connect(_desenha_sombras.bind(sb))
	camada.add_child(sb)
	for a in sala.a:
		var f: Callable = ui.pergunta_dormir if a[3] == "@dormir" else ui.balcao.bind(mapa, a[3]) if a[2] == "Balcão" else ui.abre.bind(a[3])
		acao(a[0], a[1], a[2] if a[2] != "Balcão" else "Comprar" if a[3] != "museu" else "Falar", f, a[4])
	var i := 0
	var prod: Array = Estado.produtos(mapa)
	for e in sala.get("e", []):
		var m := _movel("expositor_g" if sala.get("gelo", false) else "expositor", e[0], e[1])
		if i < prod.size():
			var x: Dictionary = prod[i]
			var s := Sprite2D.new()
			s.texture = Arte.item(x.id)
			s.position = Vector2(0, -15)
			m.add_child(s)
			if x.trava != "": s.modulate = Color(0.35, 0.3, 0.35)
			acao(e[0], e[1] + 0.3, "%s: %s" % [Dados.item(x.id).nome, "%d moedas" % x.preco if x.trava == "" else x.trava.to_lower()], ui.compra.bind(x), 19)
		i += 1
	if mapa == "museu":
		i = 0
		for k in Dados.j.museu:
			var x := 2.2 + (i % 7) * 2.6
			var y := 6.2 if i < 7 else 9.6
			var m := _movel("pedestal", x, y)
			if Estado.s.museu.has(k):
				var s := Sprite2D.new()
				s.texture = Arte.item(k)
				s.position = Vector2(0, -26)
				m.add_child(s)
				acao(x, y + 0.3, Dados.item(k).nome, ui.texto.bind(Dados.item(k).nome, "Doada por você. O Anselmo limpa a peça toda manhã."), 16)
			i += 1
	i = 0
	var quem := []
	for v in Dados.j.vila:
		if v == Estado.s.par:
			if mapa == "casa" and (Estado.s.minuto < 480 or Estado.s.minuto >= 1020 or Estado.s.chuva): quem.append(v)
		elif mapa != "casa" and agenda(v) == "@" + mapa: quem.append(v)
	var dono: String = Cidade.DONO.get(mapa, "")
	if dono in quem:
		quem.erase(dono)
		quem.push_front(dono)
	elif dono != "": i = 1
	for v in quem:
		if i >= sala.g.size(): break
		var c := _bicho("npc", v, (Vector2(sala.g[i][0], sala.g[i][1]) + orig) * T, {"fixo": true})
		c.no = mapa
		i += 1
	if mapa == "casa":
		for k in Estado.s.pets.keys().slice(0, 2):
			_bicho("pet", k, (Vector2(p + 2, h - 1) + orig) * T, {}, Rect2((orig + Vector2(0.5, 3)) * T, Vector2(w - 1, h - 3.5) * T))
		if Estado.idade_filho() >= 7:
			_bicho("pet", "kid%d" % int(Estado.s.filho.tipo), (Vector2(p + 3, h - 2) + orig) * T, {"kid": true}, Rect2((orig + Vector2(0.5, 3)) * T, Vector2(w - 1, h - 3.5) * T))

var sombras := []
## Um móvel. "!nome" usa a figura do mapa; "nome@20" fica 20 pixels acima do chão, em cima de outro móvel.
func _movel(n: String, x: float, y: float) -> Sprite2D:
	var geral := n.begins_with("!")
	var alto := 0.0
	if "@" in n:
		alto = float(n.get_slice("@", 1))
		n = n.get_slice("@", 0)
	var nome := n.trim_prefix("!") if geral else "n_" + n
	var anim: int = {"lareira": 3, "forno": 2, "fornalha": 2, "tv": 2}.get(n, 0)
	if anim: nome += "_0"
	var larg: float = Arte.pos[nome][2]
	var plano := n.begins_with("tapete") or n == "passadeira" or n == "capacho"
	var parede: bool = n in PAREDE_S or n.begins_with("janela")
	var solido := 0.0 if plano or parede or alto > 0 or n.begins_with("!b_") or n.begins_with("!s_") else larg - 4.0
	var fundo := 38.0 if n.begins_with("cama_") and n != "cama_pet" else 17.0 if n.begins_with("balcao") else float(FUNDO.get(n, 9))
	var s := poe(nome, x, y, solido, fundo)
	s.offset.y -= alto
	if plano: s.z_index = -2
	elif parede: sombras.append([s.position.x + s.offset.x + 2, s.position.y + s.offset.y + 3, larg, float(Arte.pos[nome][3]), true])
	elif solido > 0.0: sombras.append([s.position.x - larg / 2, s.position.y - fundo, larg, fundo, false])
	if n.begins_with("!b_"): solidos.append(Rect2(s.position.x - 8, s.position.y - 7, 16, 7))
	if anim: animados.append([s, nome.trim_suffix("0"), anim, 7.0 if n == "lareira" else 3.0])
	if n.begins_with("janela"):
		s.set_meta("nome", nome)
		janelas.append(s)
	elif n in ["lareira", "forno", "fornalha"]: luz(x, y - 1, 64)
	elif n in ["criado", "abajur"]: luz(x, y - 1.6, 46)
	elif n == "!fogao": luz(x, y - 0.6, 44)
	elif n == "arandela": luz(x, y - 0.8, 40)
	return s

func _desenha_sala() -> void:
	var w: float = sala.t[0] * T
	var h: float = sala.t[1] * T
	var o := orig * T
	var esc := Color("2c1410")
	var tons := [esc, Color("6e3a20"), Color("a8683a"), Color("d89a58"), Color("b8763e"), Color("8a5028"), esc]
	var p: float = sala.get("p", sala.t[0] / 2.0) * T
	# moldura entalhada, com cantos de latão
	for i in tons.size():
		var g := 11.0 - i * 1.6
		solo.draw_rect(Rect2((o + Vector2(-g, -64 - g)).round(), Vector2(w + 2 * roundf(g), h + 64 + 2 * roundf(g))), tons[i])
	for q in [Vector2(-10, -74), Vector2(w + 1, -74), Vector2(-10, h + 1), Vector2(w + 1, h + 1)]:
		solo.draw_rect(Rect2(o + q, Vector2(9, 9)), esc)
		solo.draw_rect(Rect2(o + q + Vector2(1, 1), Vector2(7, 7)), Color("c89038"))
		solo.draw_rect(Rect2(o + q + Vector2(1, 1), Vector2(6, 2)), Color("f8dc80"))
		solo.draw_rect(Rect2(o + q + Vector2(3, 4), Vector2(2, 2)), Color("7a4a1c"))
	for c in sala.c:
		_ladrilha("n_piso_" + c[2], Rect2(o + Vector2(c[0] * T, 0), Vector2((c[1] - c[0]) * T, h)))
		_ladrilha("n_par_" + c[3], Rect2(o + Vector2(c[0] * T, -64), Vector2((c[1] - c[0]) * T, 64)))
	# penumbra nos cantos do piso e junto das paredes
	for i in 5:
		var a := 0.13 - i * 0.022
		solo.draw_rect(Rect2(o + Vector2(0, i * 3), Vector2(w, 3)), Color(0.12, 0.03, 0.12, a * 1.6))
		solo.draw_rect(Rect2(o + Vector2(i * 3, 0), Vector2(3, h)), Color(0.12, 0.03, 0.12, a))
		solo.draw_rect(Rect2(o + Vector2(w - i * 3 - 3, 0), Vector2(3, h)), Color(0.12, 0.03, 0.12, a))
		solo.draw_rect(Rect2(o + Vector2(0, h - i * 3 - 3), Vector2(w, 3)), Color(0.12, 0.03, 0.12, a * 0.8))
		solo.draw_rect(Rect2(o + Vector2(i * 3, -64), Vector2(3, 64)), Color(0.12, 0.03, 0.12, a))
		solo.draw_rect(Rect2(o + Vector2(w - i * 3 - 3, -64), Vector2(3, 64)), Color(0.12, 0.03, 0.12, a))
	# divisórias com passagem
	for i in range(1, sala.c.size()):
		var x: float = o.x + sala.c[i][0] * T
		solo.draw_rect(Rect2(x + 5, o.y, 5, h - 3.6 * T), Color(0.12, 0.03, 0.12, 0.2))
		for q in [[-64.0, h - 3.6 * T], [h - 1.2 * T, h]]:
			var k := 0
			for t2 in [esc, Color("e0a860"), Color("c88848"), Color("b8733a"), Color("b8733a"), Color("9a5c30"), Color("7a4424"), esc]:
				solo.draw_rect(Rect2(x - 6 + k * 1.5, o.y + q[0], 2, q[1] - q[0]), t2)
				k += 1
			solo.draw_rect(Rect2(x - 7, o.y + q[1] - 4, 15, 4), esc)
			solo.draw_rect(Rect2(x - 6, o.y + q[1] - 4, 13, 3), Color("d89a58"))
	# saída
	solo.draw_rect(Rect2(o + Vector2(p - 19, h), Vector2(38, 27)), esc)
	solo.draw_rect(Rect2(o + Vector2(p - 18, h), Vector2(36, 26)), Color("b8763e"))
	_ladrilha("n_piso_" + sala.c[0][2], Rect2(o + Vector2(p - 16, h), Vector2(32, 24)))
	for i in 4: solo.draw_rect(Rect2(o + Vector2(p - 16, h + 8 + i * 4), Vector2(32, 4)), Color(0.1, 0.02, 0.08, 0.15 + i * 0.16))

## Fica em cima dos tapetes e embaixo dos móveis: sombras e o sol que entra pelas janelas.
func _desenha_sombras(no: Node2D) -> void:
	if not dentro: return
	var c := Color(0.13, 0.03, 0.1, 0.26)
	for q in sombras:
		if q[4]:
			no.draw_rect(Rect2(q[0], q[1], q[2], q[3]), Color(0.13, 0.03, 0.1, 0.0))
			no.draw_rect(Rect2(q[0] + q[2] - 4, q[1] + 2, 3, q[3] - 4), Color(0.13, 0.03, 0.1, 0.2))
			continue
		no.draw_rect(Rect2(q[0] + 1, q[1] + 2, q[2] + 2, q[3] + 1), c)
		no.draw_rect(Rect2(q[0] + 3, q[1] + q[3] + 3, q[2] - 2, 2), Color(c, 0.15))
	var k := (1.0 - Estado.noite()) * (0.3 if Estado.s.chuva else 1.0)
	if k < 0.05: return
	var y0: float = orig.y * T
	for s in janelas:
		for i in 2:
			for j in 2:
				var a := Vector2(s.position.x - 13 + i * 13 + j * 11, y0 + 10 + j * 18)
				no.draw_colored_polygon(PackedVector2Array([a, a + Vector2(11, 0), a + Vector2(21, 16), a + Vector2(10, 16)]), Color(1.0, 0.93, 0.62, 0.26 * k))
		var b := Vector2(s.position.x, y0 - 42)
		no.draw_colored_polygon(PackedVector2Array([b + Vector2(-12, 0), b + Vector2(12, 0), b + Vector2(34, 88), b + Vector2(-2, 88)]), Color(1.0, 0.95, 0.7, 0.08 * k))

func _ladrilha(n: String, r: Rect2) -> void:
	var p: Array = Arte.pos[n]
	var y := 0.0
	while y < r.size.y:
		var x := 0.0
		while x < r.size.x:
			var t2 := Vector2(minf(64, r.size.x - x), minf(p[3], r.size.y - y))
			solo.draw_texture_rect_region(Arte.FOLHA, Rect2(r.position + Vector2(x, y), t2), Rect2(Vector2(p[0], p[1]), t2))
			x += 64
		y += p[3]

func rota(de: String, para: String) -> Array:
	var veio := {de: ""}
	var fila := [de]
	while not fila.is_empty():
		var n: String = fila.pop_front()
		if n == para:
			break
		for q in viz[n]:
			if not veio.has(q):
				veio[q] = n
				fila.append(q)
	var r := []
	var n := para
	while n != "" and n != de:
		r.push_front(n)
		n = veio.get(n, "")
	return r

var faiscas: Node2D
## Brilho que passa nas pedras com minério, para dar para achar de longe.
func _desenha_faiscas() -> void:
	for p in tochas:
		for i in 6:
			var q := fmod(t * 1.6 + i / 6.0 + p.x, 1.0)
			var w := roundf(4.0 * (1.0 - q))
			faiscas.draw_rect(Rect2((p + Vector2(sin(t * 7.0 + i * 2 + p.x) * 1.6 - w / 2, 2 - q * 11)).floor(), Vector2(w, 2)), Color("ffe878").lerp(Color("f0501c"), q))
	var tm := _tema()
	for i in 44: # poeira, flocos, brasas ou centelhas no ar
		var v: float = [4.0, 12.0, -16.0, -7.0][tm]
		var p := jogador.position + Vector2(fposmod(i * 73.7 + sin(t * 0.6 + i) * 12 - jogador.position.x, 680) - 340, fposmod(i * 47.3 + t * (v + i % 4) - jogador.position.y, 400) - 200)
		p = p.floor()
		faiscas.draw_rect(Rect2(p, Vector2(1, 1) if i % 3 else Vector2(2, 2)), Color([Color("ffe8b8"), Color("ffffff"), Color("ffa040"), Color("e8b0ff")][tm], 0.35 + 0.35 * sin(t * 2.0 + i)))
	for k in rochas:
		if rochas[k].m == "": continue
		var q := fmod(t * 0.55 + (hash(k) % 100) / 100.0, 1.0)
		if q > 0.3: continue
		var a := sin(q / 0.3 * PI)
		var p := (Vector2(Estado.bloco(k)) * T + Vector2(4 + hash(k) % 8, 3 + hash(k) % 5)).floor()
		var r := 1 + int(a * 2.5)
		faiscas.draw_rect(Rect2(p.x - r, p.y, r * 2 + 1, 1), Color(1, 1, 0.9, a))
		faiscas.draw_rect(Rect2(p.x, p.y - r, 1, r * 2 + 1), Color(1, 1, 0.9, a))

func _tema() -> int:
	return 0 if andar < 25 else 1 if andar < 50 else 2 if andar < 75 else 3

var tochas: Array[Vector2] = []
## Tochas na parede e, encostados nas beiradas, cristais, cogumelos que brilham, pontas de pedra e carrinhos.
func _enfeita_mina(tema: int, livres: Array[Vector2i], livres2: Array[Vector2i], ent: Vector2i) -> void:
	tochas.clear()
	var brilho: Color = [Color(0.2, 0.7, 0.45), Color(0.25, 0.6, 1.0), Color(1.2, 0.45, 0.12), Color(0.75, 0.3, 1.1)][tema]
	var tem := {}
	for l in livres: tem[l] = true
	var beira: Array[Vector2i] = []
	for l in livres2:
		if not tem.has(l + Vector2i(1, 0)) or not tem.has(l + Vector2i(-1, 0)) or not tem.has(l + Vector2i(0, 1)): beira.append(l)
	for l in livres:
		var lisa := true
		for w in [-1, 0, 1]:
			if not tem.has(l + Vector2i(w, 0)) or tem.has(l + Vector2i(w, -1)): lisa = false
		if lisa and (l.x - ent.x) % 6 == 0 and l.x != ent.x:
			var p := Vector2(l.x + 0.5, l.y - 0.55)
			var s := poe("cv_tocha", p.x, p.y)
			s.z_index = -1
			tochas.append(p * T + Vector2(0, -16))
			luz(p.x, p.y - 1, 62, [Color(1.3, 0.7, 0.25), Color(0.9, 0.75, 0.5), Color(1.4, 0.6, 0.2), Color(1.1, 0.6, 0.6)][tema])
	beira.shuffle()
	for i in mini(livres.size() / 38, beira.size()):
		var l: Vector2i = beira[i]
		livres2.erase(l)
		var n: String = ["cv_cristal_%d", "cv_cogu_%d", "cv_ponta_%d_0", "cv_ponta_%d_1", "cv_cogu_%d", "cv_ossos", "cv_cristal_%d", "cv_ponta_%d_1", "cv_carrinho"][i % 9]
		if n == "cv_carrinho" and tema != 0: n = "cv_cristal_%d"
		poe(n % tema if "%" in n else n, l.x + 0.5, l.y + 0.95, 0.0 if "cogu" in n or "ossos" in n else 13.0)
		if "cristal" in n or "cogu" in n: luz(l.x + 0.5, l.y + 0.3, 38, brilho)

## Cada minério começa raro no andar em que aparece, fica comum mais abaixo e vai dando lugar aos mais raros.
func _sorteia_veio(lista: Array) -> String:
	var pesos := []
	var soma := 0.0
	for q in lista:
		var f := andar - int(q.prof)
		var w := 0.0 if f < 0 else minf(1.0, (f + 3) / 10.0) * (0.25 + 0.75 * exp(-f / 24.0))
		pesos.append(w)
		soma += w
	var x := randf() * soma
	for i in lista.size():
		x -= pesos[i]
		if x <= 0.0 and pesos[i] > 0.0: return lista[i].id
	return lista[0].id

func _mina(tema: int) -> void:
	faiscas = Node2D.new()
	faiscas.z_index = 4
	faiscas.draw.connect(_desenha_faiscas)
	camada.add_child(faiscas)
	var livres: Array[Vector2i] = []
	var gr := Dados.tamanho(piso) / T
	for y in range(4, int(gr.y) - 3):
		for x in range(4, int(gr.x) - 4):
			var ok := true
			for c in [Vector2(2, 2), Vector2(13, 2), Vector2(2, 13), Vector2(13, 13)]:
				if Dados.piso(piso, Vector2(x, y) * T + c) != 5: ok = false
			if ok: livres.append(Vector2i(x, y))
	var ent := livres[0]
	for l in livres:
		if l.y < ent.y + 1 and absi(l.x - int(gr.x / 2)) < absi(ent.x - int(gr.x / 2)): ent = l
	jogador.position = Vector2(ent) * T + Vector2(8, 14)
	poe("escada_sobe", ent.x + 0.5, ent.y + 0.3)
	acao(ent.x + 0.5, ent.y + 0.5, "Subir", ui.abre.bind("elevador"), 16)
	luz(ent.x + 0.5, ent.y, 60)
	var livres2: Array[Vector2i] = []
	for l in livres:
		if Vector2(l - ent).length() > 2.3: livres2.append(l)
	livres2.shuffle()
	_enfeita_mina(tema, livres, livres2, ent)
	Estado.s.andar_max = maxi(int(Estado.s.andar_max), andar)
	Estado.marca("andar", andar)
	var guardiao := andar % 25 == 0
	for i in (livres.size() / 30 if guardiao else livres.size() / 10):
		var p: Vector2i = livres2.pop_back()
		var m := ""
		var r := randf()
		if r < 0.05 + andar * 0.0006: m = _sorteia_veio(Dados.j.gemas)
		elif r < 0.36 + andar * 0.002: m = _sorteia_veio(Dados.j.minerios)
		var nome := "rm_%d_%d" % [tema, randi() % 3] + ("_" + m if m != "" else "")
		var s := poe(nome, p.x + 0.5, p.y + 0.95)
		rochas[Estado.chave(p)] = {"m": m, "hp": 2.0 + tema * 1.5 + (1.5 if m != "" else 0.0), "no": s}
	var tipos := []
	for k in Dados.j.monstros:
		if int(Dados.j.monstros[k].de) <= andar: tipos.append(k)
	for i in (1 if guardiao else 6 + livres.size() / 160 + mini(6, andar / 10)):
		var k: String = tipos[tipos.size() - 1] if guardiao or randf() < 0.55 else tipos[randi() % tipos.size()]
		var p: Vector2i = livres2.pop_back()
		while Vector2(p - ent).length() < 5 and livres2.size() > 5:
			p = livres2.pop_back()
		var mo: Dictionary = Dados.j.monstros[k]
		var c := _bicho("monstro", k, Vector2(p) * T + Vector2(8, 12), {"tema": tema if k in ["gosma", "casca"] else 0})
		c.hp_max = (12.0 + andar * 2.2) * float(mo.hp) * (6.0 if guardiao else 1.0)
		c.hp = c.hp_max
		c.dano = (5.0 + andar * 0.45) * float(mo.dano) * (1.5 if guardiao else 1.0)
		if guardiao:
			c.chefe = true
			c.spr.scale = Vector2(2, 2)
			ui.aviso("Um guardião protege a escada!", "")

# ---------- colisão ----------
func no_chao(p: Vector2) -> bool:
	var k := Dados.piso(piso, p)
	return k == 5 if mapa == "mina" else k != Dados.PAREDE

func _cheio(p: Vector2) -> bool:
	var k := Dados.piso(piso, p)
	if mapa == "mina":
		if k != 5: return true
		return rochas.has(Estado.chave(Vector2i((p / T).floor())))
	if k == Dados.AGUA:
		for r in passagens:
			if r.has_point(p): return false
		return true
	if k == Dados.PAREDE: return true
	if mapa == "fazenda":
		var tl := Vector2i((p / T).floor())
		var o = Estado.s.objs.get(Estado.chave(tl))
		if o != null and o.t in SOLIDOS:
			var d := p - Vector2(tl) * T
			return d.x > 2 and d.x < 14 and d.y > 3
	return false

func passa(p: Vector2) -> bool:
	for c in [Vector2(-4, -5), Vector2(4, -5), Vector2(-4, 0), Vector2(4, 0), Vector2(0, -2)]:
		var q: Vector2 = p + c
		if _cheio(q): return false
		for r in solidos:
			if r.has_point(q): return false
	return true

func reta_livre(a: Vector2, b: Vector2) -> bool:
	var n := int(a.distance_to(b) / 6.0) + 1
	for i in range(1, n + 1):
		if not passa(a.lerp(b, float(i) / n)): return false
	return true

# ---------- objetos da roça ----------
func _no_obj(k: String) -> void:
	if mapa_sujo <= 0.0 and jogando: mapa_sujo = 1.5
	if nos.has(k):
		nos[k].queue_free()
		nos.erase(k)
	if not Estado.s.objs.has(k):
		return
	var o: Dictionary = Estado.s.objs[k]
	var e := Estado.estacao()
	var v := int(o.v)
	var n := ""
	match o.t:
		"arvore": n = "arvore_%d_%d" % [e, v]
		"arbusto": n = "arbusto_%d_%d" % [e, v % 5]
		"mato": n = "mato_%d_%d" % [e, v % 6]
		"galho": n = "galho_%d" % (v % 2)
		"pedra": n = "pedra_%d" % (v % 4)
		"toco": n = "toco"
		"flor": n = "i_flor"
		"cogumelo": n = "i_cogumelo"
		"irrigador": n = "i_irrigador"
	var p := Estado.bloco(k)
	var s := Arte.boneco(n, 13.0 if o.t == "arvore" else 0.0)
	s.position = Vector2(p) * T + Vector2(8, 15 if o.t == "mato" else 14)
	if o.t in ["mato", "flor", "arbusto"]: s.material = Arte.vento
	elif o.t == "arvore": s.material = Arte.vento_leve
	camada.add_child(s)
	nos[k] = s

func _no_planta(k: String) -> void:
	if plantas.has(k):
		plantas[k].queue_free()
		plantas.erase(k)
	var so = Estado.s.solo.get(k)
	if so == null or so.c == "":
		return
	var f := Estado.fase(so)
	var s := Arte.boneco("semeado" if f == 0 else "broto" if f == 1 else "planta_%s_%d" % [so.c, f])
	s.position = Vector2(Estado.bloco(k)) * T + Vector2(8, 15 if f < 2 else 14)
	if f > 0: s.material = Arte.vento
	camada.add_child(s)
	plantas[k] = s

var _texturas := {}   # guardadas: imagem sem dono some antes de ir para a tela
func _textura(n: String, est: int) -> Texture2D:
	var k := "%s_%d" % [n, est]
	if not _texturas.has(k): _texturas[k] = load("res://imagens/textura_%s.png" % k)
	return _texturas[k]

func _desenha_solo() -> void:
	if dentro:
		_desenha_sala()
		return
	if mapa != "fazenda":
		return
	var est := Estado.estacao()
	for q in Dados.chao.capim:
		var k := "%d,%d" % [int(q[0]) >> 4, (int(q[1]) - 1) >> 4]
		if Estado.s.cortado.has(k) or Estado.s.pisos.has(k) or Estado.s.solo.has(k): continue
		var tx := Arte.tex("tufo_%d_%d_%d" % [est, int(q[2]), int(q[3])])
		solo.draw_texture(tx, Vector2(q[0] - tx.get_width() / 2, q[1] - tx.get_height() + 1))
	var so: Dictionary = Estado.s.solo
	var pisos: Dictionary = Estado.s.pisos
	for k in pisos:
		var p := Estado.bloco(k)
		var v := 0
		for q in [[0, -1, 1], [0, 1, 2], [-1, 0, 4], [1, 0, 8]]:
			var viz_k := Estado.chave(p + Vector2i(q[0], q[1]))
			if pisos.get(viz_k, "") == pisos[k] or (pisos[k] == "terra" and so.has(viz_k)): v |= q[2]
		solo.draw_texture(Arte.tex("p%s_%d_%d" % [pisos[k], Estado.estacao(), v]), Vector2(p) * T - Vector2(1, 1))
		# miolo com a textura do mapa, contínua de um bloco para o outro
		var a := Vector2(0 if v & 4 else 3, 0 if v & 1 else 4)
		var r := Rect2(a, Vector2(16 if v & 8 else 13, 16 if v & 2 else 13) - a)
		solo.draw_texture_rect_region(_textura(pisos[k], est), Rect2(Vector2(p) * T + r.position, r.size), Rect2(Vector2(posmod(p.x, 16), posmod(p.y, 16)) * T + r.position, r.size))
	for k in so:
		var p := Estado.bloco(k)
		var v := 0
		if so.has(Estado.chave(p + Vector2i(0, -1))): v |= 1
		if so.has(Estado.chave(p + Vector2i(0, 1))): v |= 2
		if so.has(Estado.chave(p + Vector2i(-1, 0))): v |= 4
		if so.has(Estado.chave(p + Vector2i(1, 0))): v |= 8
		solo.draw_texture(Arte.tex("solo_%d_%d" % [1 if so[k].a else 0, v]), Vector2(p) * T - Vector2(1, 1))

func _desenha_marca() -> void:
	if not jogando or pausado():
		return
	var it := Estado.na_mao()
	var cat: String = Dados.item(it).cat if it != "" else ""
	if dentro or mapa == "vila" or not (cat in ["ferramenta", "semente", "colocar"]):
		return
	var a := Vector2(alvo()) * T
	var cor := Color(1, 1, 1, 0.75)
	if cat == "semente":
		var so = Estado.s.solo.get(Estado.chave(alvo()))
		cor = Color(0.5, 1, 0.4, 0.9) if so != null and so.c == "" else Color(1, 0.35, 0.3, 0.7)
	elif it == "semgrama":
		cor = Color(0.5, 1, 0.4, 0.95) if mapa == "fazenda" and Estado.pode_grama(alvo()) else Color(1, 0.35, 0.3, 0.8)
	elif it == "enxada" and mapa == "fazenda":
		var k := Estado.chave(alvo())
		var livre: bool = Estado.terra_livre(alvo()) or (Estado.s.objs.has(k) and Estado.s.objs[k].t in MATO)
		cor = Color(0.5, 1, 0.4, 0.95) if livre and not Estado.s.solo.has(k) else Color(1, 0.35, 0.3, 0.8)
	if not ordem.is_empty(): a = Vector2(ordem.alvo) * T
	for c in [[0, 0, 1, 1], [16, 0, -1, 1], [0, 16, 1, -1], [16, 16, -1, -1]]:
		var q := a + Vector2(c[0], c[1])
		marca.draw_rect(Rect2(q, Vector2(5 * c[2], c[3])).abs(), cor)
		marca.draw_rect(Rect2(q, Vector2(c[2], 5 * c[3])).abs(), cor)

# ---------- jogador ----------
func pe() -> Vector2i:
	return Vector2i(((jogador.position + Vector2(0, -3)) / T).floor())

func mouse() -> Vector2:
	return get_canvas_transform().affine_inverse() * mouse_tela

## Prende a posição aos pixels da tela, para o boneco e o chão não tremerem.
func na_tela(p: Vector2) -> Vector2:
	var k := maxf(1.0, get_viewport().get_final_transform().get_scale().x) * camera.zoom.x
	return (p * k).round() / k

## Aproxima a câmera em passos inteiros: cada ponto do desenho vira 3x3 (ou 4x4) pontos da tela, sempre nítido.
func _aproxima() -> void:
	var s := maxf(1.0, get_viewport().get_final_transform().get_scale().x)
	var alvo_z := maxf(s, floorf(s * [1.0, 1.5, 2.0][int(Estado.s.get("camera", 1))] + 0.01))
	if dentro:   # cômodo grande: afasta até caber
		var v := get_viewport().get_visible_rect().size
		while alvo_z > s and ((sala.t[0] + 1) * T * alvo_z / s > v.x or (sala.t[1] + 3.2) * T * alvo_z / s > v.y - 36): alvo_z -= 1.0
	camera.zoom = Vector2.ONE * alvo_z / s

func _ajusta() -> void:
	_aproxima()
	var p := na_tela(jogador.position)
	corpo.position = na_tela(p + Vector2(DIRS[dir]) * inclina) - jogador.position
	camera.global_position = (orig + Vector2(sala.t[0] / 2.0, (sala.t[1] - (5.4 if sala.t[0] > 22 else 2.6)) / 2.0)) * T if dentro else p + Vector2(0, -2)

func longe(a: Vector2i) -> bool:
	return maxi(absi(a.x - pe().x), absi(a.y - pe().y)) > 1

## Bloco apontado. Longe do jogador só vale para o que ele pode ir até lá fazer.
func alvo() -> Vector2i:
	if por_mouse:
		if _vai_ate(Estado.na_mao()):
			return _no_tronco(Vector2i((mouse() / T).floor()))
		var q := mouse() - (jogador.position + Vector2(0, -6))
		var m := Vector2i((mouse() / T).floor())
		var d := m - pe()
		if absi(d.x) <= 1 and absi(d.y) <= 1:
			return m
		return pe() + (Vector2i(signi(int(q.x)), 0) if absf(q.x) > absf(q.y) else Vector2i(0, signi(int(q.y))))
	return pe() + DIRS[dir]

## Clicar na copa vale como clicar no tronco; no alto de uma pedra ou arbusto também.
func _no_tronco(b: Vector2i) -> Vector2i:
	var it := Estado.na_mao()
	if mapa != "fazenda" or not (it in ["machado", "picareta", "foice"]) or Estado.s.objs.has(Estado.chave(b)): return b
	var m := mouse()
	var melhor := b
	var y := -1.0
	for dy in range(0, 5):
		for dx in range(-1, 2):
			var q := b + Vector2i(dx, dy)
			var k := Estado.chave(q)
			if not nos.has(k) or not Estado.s.objs.has(k): continue
			var o: Dictionary = Estado.s.objs[k]
			if not (o.t in {"machado": ["arvore", "arbusto", "toco", "galho"], "picareta": ["pedra", "irrigador"], "foice": ["mato"]}[it]): continue
			var n: Sprite2D = nos[k]
			var area := Rect2(n.position + n.offset, n.texture.get_size())
			if o.t == "toco" and q == _ult_tronco: area = area.grow_individual(14, 56, 14, 0)
			if area.has_point(m) and q.y > y:
				y = q.y
				melhor = q
	if melhor != b: _ult_tronco = melhor
	return melhor

var _ult_tronco := Vector2i(-1, -1)

func _olha(p: Vector2i) -> void:
	var d := p - pe()
	if d == Vector2i.ZERO: return
	dir = ("d" if d.x > 0 else "e") if absi(d.x) >= absi(d.y) else ("f" if d.y > 0 else "c")

func _input(ev: InputEvent) -> void:
	if ev is InputEventMouse:
		mouse_tela = ev.position

func _unhandled_input(ev: InputEvent) -> void:
	if not jogando or pausado():
		return
	if ev is InputEventMouseMotion and ev.relative.length() > 1.0:
		por_mouse = true
	if ev.is_action_pressed("usar"):
		por_mouse = ev is InputEventMouseButton
		segurando = true
		usar()
	elif ev.is_action_pressed("interagir"):
		por_mouse = ev is InputEventMouseButton
		interagir()

const Mapinha := preload("res://scripts/mapinha.gd")
var mapa_sujo := 0.0
func _tema_musica() -> String:
	if not jogando: return "abertura"
	if mapa == "mina": return "mina"
	if Estado.noite() > 0.5: return "noite"
	if mapa == "vila" or (dentro and not Cidade.CASAS[mapa].get("fazenda", false)): return "vila"
	return ["primavera", "verao", "outono", "inverno"][Estado.estacao()]

## Planta que o mouse aponta (ou que está na frente), para mostrar o tempo dela.
func planta_vista() -> String:
	if mapa != "fazenda" or dentro or not jogando or pausado() or not pesca.is_empty(): return ""
	for b in [Vector2i((mouse() / T).floor()) if por_mouse else pe() + DIRS[dir], pe() + DIRS[dir]]:
		var k := Estado.chave(b)
		if Estado.s.solo.has(k) and Estado.s.solo[k].c != "": return k
	return ""

func _process(dt: float) -> void:
	t += dt
	if mapa_sujo > 0.0:
		mapa_sujo -= dt
		if mapa_sujo <= 0.0: Mapinha.gera(self)
	for a in animados:
		Arte.poe(a[0], a[1] + str(int(t * a[3]) % int(a[2])))
	_luzes()
	marca.queue_redraw()
	Som.tema = _tema_musica()
	if is_instance_valid(faiscas): faiscas.queue_redraw()
	if not jogando:
		return
	trava = maxf(0.0, trava - dt)
	pausa_uso = maxf(0.0, pausa_uso - dt)
	porta_espera = maxf(0.0, porta_espera - dt)
	invulneravel = maxf(0.0, invulneravel - dt)
	corpo.modulate.a = 0.45 if invulneravel > 0.0 and int(t * 14) % 2 else 1.0
	if giro > 0.0:
		giro -= dt
		_anima_mao()
	else:
		mao.visible = false
		inclina = 0.0
	rastro.queue_redraw()
	bracos.queue_redraw()
	if pesca.get("fase", "") == "luta":
		_pescando(dt)
		return
	if pausado():
		segurando = false
		return
	_tempo(dt)
	if not pesca.is_empty():
		_pescando(dt)
		return
	if not golpe.is_empty():
		golpe.t -= dt
		if golpe.t <= 0.0:
			var g: Callable = golpe.f
			golpe = {}
			g.call()
	if not Input.is_action_pressed("usar"):
		segurando = false
	if segurando and ordem.is_empty() and trava <= 0.0 and pausa_uso <= 0.0 and Estado.na_mao() in ["enxada", "regador", "foice", "machado", "picareta", "espada", "semgrama"]:
		usar()
	_anda(dt)
	_ajusta()
	Mapinha.clareia(self)
	Som.ambiente(dt, "caverna" if mapa == "mina" else "" if dentro or Estado.s.chuva else "noite" if Estado.noite() > 0.5 else "dia" if Estado.estacao() != 3 else "")
	_perto()

func _anda(dt: float) -> void:
	var v := Input.get_vector("esquerda", "direita", "cima", "baixo")
	var id := "g_t%d_" % int(Estado.s.visual)
	if v.length() >= 0.2:
		ordem = {}
	if trava > 0.0:
		v *= 0.0
	elif not ordem.is_empty():
		v = _segue(dt)
	if v.length() < 0.2:
		andou = 0.0
		velo = velo.move_toward(Vector2.ZERO, 1100 * dt)
		var bateu := 1.0 - giro / giro_total > (0.3 if not (ferr_mao in ["foice", "espada", "regador"]) else 0.12)
		_pose(id, Arte.parado(t) if giro <= 0.0 else 6 if bateu and ferr_mao != "regador" else 5)
		if velo.length() > 12.0 and trava <= 0.0 and passa(jogador.position + velo * dt): jogador.position += velo * dt
		return
	giro = 0.0
	mao.visible = false
	inclina = 0.0
	# na diagonal mantém o lado para onde já olhava, se ainda servir
	var serve: bool = Vector2(DIRS[dir]).dot(v.normalized()) > 0.5
	if not serve or absf(absf(v.x) - absf(v.y)) > 0.15:
		if absf(v.x) >= absf(v.y): dir = "d" if v.x > 0 else "e"
		else: dir = "f" if v.y > 0 else "c"
	var vel := 86.0 * (1.0 + Estado.efeito("vel")) * (1.45 if Input.is_action_pressed("correr") else 1.0) * (0.7 if Estado.s.energia <= 0.0 else 1.0)
	velo = v.normalized() * vel if not ordem.is_empty() else velo.move_toward(v.normalized() * vel, 1000 * dt)
	var m := velo * dt
	var preso := not passa(jogador.position)
	var antes := jogador.position
	var p := jogador.position
	if preso or passa(p + Vector2(m.x, 0)): p.x += m.x
	elif absf(v.y) < 0.2:
		for y in [-1, 1]:
			if passa(p + Vector2(m.x, y * 5)): p.y += y * absf(m.x) * 0.7; break
	if preso or passa(p + Vector2(0, m.y)): p.y += m.y
	elif absf(v.x) < 0.2:
		for x in [-1, 1]:
			if passa(p + Vector2(x * 5, m.y)): p.x += x * absf(m.y) * 0.7; break
	var tam := Dados.tamanho(piso)
	jogador.position = p.clamp(Vector2(6, 20), tam - Vector2(6, 6))
	if pe() != bloco_antes:
		bloco_antes = pe()
		_roca(Estado.chave(bloco_antes))
	var f0 := int(andou / 5.0) % 8
	andou += jogador.position.distance_to(antes)
	var f := int(andou / 5.0) % 8
	if f != f0 and f % 4 == 0:
		Som.toca(_som_passo())
		_po_do_pe(velo)
	if jogador.position.distance_to(antes) < 0.05: _pose(id, Arte.parado(t))
	else: _pose(id, Arte.passo(f))
	if not ordem.is_empty() and jogador.position.distance_to(antes) < 0.05: ordem = {}
	if porta_espera <= 0.0 and v.y < -0.5:
		for q in portas:
			var d: Vector2 = jogador.position - q.p
			if absf(d.x) < 8 and d.y > -4 and d.y < 7:
				porta_espera = 1.6
				entra(q.id)
				return
	if dentro and jogador.position.y > (orig.y + sala.t[1] + 0.55) * T:
		sai()
		return
	if mapa == "fazenda" and jogador.position.x > tam.x - 14 and jogador.position.y < 16 * T:
		viaja("vila", Vector2(1.5, 34.6) * T)
	elif mapa == "vila" and jogador.position.x < 12 and jogador.position.y > 31.5 * T and jogador.position.y < 37.5 * T:
		viaja("fazenda", Vector2(70.2, 13) * T)

func _pose(id: String, f) -> void:
	Arte.poe(corpo, id + ("l" if dir in ["d", "e"] else dir) + str(f))
	corpo.flip_h = dir == "e"

func viaja(m: String, p: Vector2, n_andar := 0) -> void:
	if trocando:
		return
	trocando = true
	segurando = false
	await ui.escurece()
	if m == "mina": Som.toca("escada")
	abre(m, p, n_andar)
	trocando = false
	ui.clareia()
	if m == "mina":
		ui.aviso("Andar %d" % andar, "")

func guarda() -> void:
	if mapa == "mina":
		Estado.s.x = 56.0 * T
		Estado.s.y = 12.6 * T
	else:
		Estado.s.x = jogador.position.x
		Estado.s.y = jogador.position.y
	Estado.salvar()

# ---------- tempo e luz ----------
func _tempo(dt: float) -> void:
	var antes := int(Estado.s.minuto)
	Estado.s.minuto += dt * 1.43
	for q in [[720, "Boa tarde! Já passou do meio-dia", "sol"], [1080, "Está anoitecendo. As lojas vão fechar", ""], [1260, "São 21h. Vá para casa e durma na cama", "casa"]]:
		if antes < q[0] and Estado.s.minuto >= q[0]: ui.aviso(q[1], q[2])
	if antes < 1440 and Estado.s.minuto >= 1440:
		ui.aviso("Já é meia-noite. Hora de dormir!", "")
	if Estado.s.minuto >= 1560:
		ui.fim_do_dia(true)

func _clima() -> void:
	Som.chuva(jogando and Estado.s.chuva and Estado.estacao() != 3 and mapa != "mina", dentro)
	ui.clima = "" if dentro or mapa == "mina" or not Estado.s.chuva else "neve" if Estado.estacao() == 3 else "chuva"

func _luzes() -> void:
	var n := Estado.noite()
	if mapa == "mina":
		tom.color = [Color(0.92, 0.88, 0.9), Color(0.9, 0.93, 1.0), Color(0.96, 0.86, 0.86), Color(0.92, 0.88, 1.0)][_tema()]
		n = 0.5
	elif dentro:
		tom.color = Color(0.95, 0.95, 0.98).lerp(Color(0.8, 0.68, 0.66), n) if not Estado.s.chuva else Color(0.86, 0.86, 0.94).lerp(Color(0.78, 0.66, 0.66), n)
		for j in janelas: Arte.poe(j, j.get_meta("nome") + ("_noite" if n > 0.5 else ""))
		if int(t * 2) != int((t - 0.02) * 2): solo.queue_redraw()
	else:
		var tarde := clampf(1.0 - absf(Estado.s.minuto - 1080.0) / 110.0, 0.0, 1.0)
		var c := Color.WHITE.lerp(Color(0.8, 0.86, 0.94), 1.0 if Estado.s.chuva else 0.0)
		c = c.lerp(Color(1.0, 0.86, 0.72), tarde * 0.8)
		tom.color = c.lerp(Color(0.34, 0.38, 0.68), n)
	for b in brilhos:
		b.visible = n > 0.1
		b.modulate.a = n

# ---------- ferramentas ----------
func _balanca(id: String) -> void:
	giro = {"espada": 0.26, "foice": 0.34, "regador": 0.46}.get(id, 0.42) - _nv(id) * 0.02
	giro_total = giro
	ferr_mao = id
	mao.texture = Arte.tex("f_%s_%d" % [id, _nv(id)])
	mao.centered = false
	mao.offset = Vector2(-9, -9) if id == "regador" else Vector2(-12, -25 if id == "espada" else -21)
	mao.visible = true
	_anima_mao()

var giro_total := 0.4

## Levanta, desce com força e segura um instante. A foice e a espada varrem de lado.
func _anima_mao() -> void:
	var k := 1.0 - clampf(giro / giro_total, 0.0, 1.0)
	var lado := -1.0 if dir == "e" else 1.0
	mao.show_behind_parent = dir == "c"
	mao.scale = Vector2(lado, 1)
	if ferr_mao == "regador":
		var i := smoothstep(0.0, 0.25, k) - smoothstep(0.85, 1.0, k)
		mao.position = {"f": Vector2(0, -7), "c": Vector2(3, -17)}.get(dir, Vector2(13 * lado, -12)) + Vector2(0, -2 * i)
		mao.rotation = 0.75 * i * lado
		inclina = i
		return
	if ferr_mao in ["foice", "espada"]:
		var q := ease(clampf(k / 0.6, 0.0, 1.0), 0.35)
		mao.rotation = _angulo() + lerpf(-1.7, 1.5, q) * lado
		mao.position = Vector2(DIRS[dir]) * 6 + Vector2(0, -10)
		inclina = 2.0 * sin(minf(1.0, k * 1.4) * PI)
		return
	var sobe := ease(clampf(k / 0.28, 0.0, 1.0), 0.4)
	var bate := ease(clampf((k - 0.28) / 0.16, 0.0, 1.0), 2.5)
	inclina = -1.5 * sobe + 3.5 * bate - 2.0 * smoothstep(0.7, 1.0, k)
	if dir in ["d", "e"]:
		mao.rotation = (lerpf(-0.2, -1.1, sobe) + 3.0 * bate) * lado
		mao.position = Vector2((2 + 6 * bate) * lado, -17 + 7 * bate - 2 * sobe)
	elif dir == "f":
		mao.scale = Vector2(1, lerpf(1.0, -0.72, bate))
		mao.rotation = 0.12
		mao.position = Vector2(1, lerpf(-17 - 3 * sobe, -7, bate))
	else:
		mao.scale = Vector2(1, lerpf(1.0, 0.62, bate))
		mao.rotation = -0.1
		mao.position = Vector2(2, lerpf(-18, -22, bate))

func _braco(a: Vector2, b: Vector2, manga: Color, pele: Color) -> void:
	var n := int(a.distance_to(b)) + 1
	for volta in 2:
		for i in n + 1:
			var p := a.lerp(b, float(i) / n).round()
			if volta == 0: bracos.draw_rect(Rect2(p - Vector2(2, 2), Vector2(4, 4)), manga.darkened(0.55))
			else: bracos.draw_rect(Rect2(p - Vector2(1, 1), Vector2(2, 2)), pele if i > n - 4 else manga)

## Braços que seguram a ferramenta ou a vara, do ombro até a mão.
func _desenha_bracos() -> void:
	var f: String = pesca.get("fase", "")
	if giro <= 0.0 and f == "": return
	var cor: Array = Arte.pos["cor_t%d" % int(Estado.s.visual)]
	var manga := Color8(cor[0][0], cor[0][1], cor[0][2])
	var pele := Color8(cor[1][0], cor[1][1], cor[1][2])
	bracos.show_behind_parent = dir == "c"
	var o := corpo.position
	var lado := -1.0 if dir == "e" else 1.0
	if f in ["mostra", "voa"]:
		for q in [-1, 1]: _braco(o + Vector2(5 * q, -16), o + Vector2(8 * q, -33), manga, pele)
		return
	var m := mao.position
	var m2 := m
	if f != "":
		m = {"f": Vector2(6, -9), "c": Vector2(6, -13)}.get(dir, Vector2(6 * lado, -11))
		m2 = m + Vector2(0, 2)
	elif ferr_mao != "regador":
		m2 = m + Vector2.DOWN.rotated(mao.rotation) * 5 * signf(mao.scale.y)
	else:
		m += Vector2(0, -6).rotated(mao.rotation)
		m2 = m
	if dir in ["d", "e"]:
		_braco(o + Vector2(2 * lado, -16), m, manga.darkened(0.25), pele.darkened(0.15))
		_braco(o + Vector2(-1 * lado, -15), m2, manga, pele)
	else:
		_braco(o + Vector2(5, -16), m, manga, pele)
		_braco(o + Vector2(-5, -16), m2, manga, pele)

func _angulo() -> float:
	return {"c": 0.0, "d": PI / 2, "f": PI, "e": -PI / 2}[dir]

func _desenha_rastro() -> void:
	if giro <= 0.0 or not (ferr_mao in ["foice", "espada"]): return
	var k := 1.0 - giro / giro_total
	var q := ease(clampf(k / 0.6, 0.0, 1.0), 0.35)
	var lado := -1.0 if dir == "e" else 1.0
	var o := Vector2(DIRS[dir]) * 6 + Vector2(0, -10)
	var a1 := _angulo() + lerpf(-1.7, 1.5, q) * lado
	var a0 := a1 - 1.5 * q * lado
	var ap := 0.75 * (1.0 - smoothstep(0.5, 0.95, k))
	for f in 3:
		var pts := PackedVector2Array()
		var fora := 25.0 - f
		for i in 11: pts.append(o + Vector2.UP.rotated(lerpf(a0, a1, i / 10.0)) * fora)
		for i in range(10, -1, -1): pts.append(o + Vector2.UP.rotated(lerpf(a0, a1, i / 10.0)) * (fora - 1.0 - (6.0 - f * 2) * i / 10.0))
		if q > 0.05: rastro.draw_colored_polygon(pts, Color(1, 1, 1, ap * 0.4))

func _nv(f: String) -> int:
	return int(Estado.s.ferr[f])

func usar() -> void:
	if trava > 0.0:
		return
	var it := Estado.na_mao()
	if not pesca.is_empty():
		_puxa()
		return
	if it == "" or (dentro and cat_mao(it) in ["ferramenta", "semente", "colocar"]):
		interagir()
		return
	var a: Vector2i = alvo() if _fixo == null else _fixo
	var cat: String = Dados.item(it).cat
	if longe(a) and _vai_ate(it):
		_manda(a)
		return
	ordem = {}
	if cat == "ferramenta":
		_olha(a)
		if it == "vara":
			trava = 0.3
			_vara()
			return
		_balanca(it)
		trava = giro * 0.6
		pausa_uso = giro * 0.92
		match it:
			"enxada": golpe = {"t": 0.15, "f": _enxada.bind(a)}
			"regador": golpe = {"t": 0.12, "f": _regador.bind(a)}
			"foice": golpe = {"t": 0.1, "f": _foice.bind(a)}
			"machado": golpe = {"t": 0.15, "f": _machado.bind(a)}
			"picareta": golpe = {"t": 0.15, "f": _picareta.bind(a)}
			"espada": golpe = {"t": 0.07, "f": _espada}
	elif cat == "semente":
		_semeia(a, it)
	elif it == "semgrama":
		_grama(a)
	elif cat == "colocar":
		if mapa == "fazenda" and Estado.terra_livre(a) and not Estado.s.solo.has(Estado.chave(a)):
			Estado.tira(it)
			Estado.s.objs[Estado.chave(a)] = {"t": "irrigador", "v": 0, "hp": 1}
			_no_obj(Estado.chave(a))
			Som.toca("martelo")
			trava = 0.25
		else:
			Som.toca("erro")
	elif cat == "isca":
		trava = 0.3
		segurando = false
		Estado.s.isca = it
		ui.aviso("Isca no anzol: " + Dados.item(it).nome, it)
		Som.toca("menu")
	elif Dados.item(it).has("energia"):
		trava = 0.4
		segurando = false
		ui.pergunta_comer(it)
	else:
		interagir()

func cat_mao(it: String) -> String:
	return Dados.item(it).cat

## Semente de grama: cobre de verde a terra vazia, inclusive a que já foi arada.
func _grama(a: Vector2i) -> void:
	if mapa != "fazenda" or not Estado.pode_grama(a):
		ui.aviso("A semente de grama vai em terra vazia da fazenda", "semgrama")
		Som.toca("erro")
		trava = 0.25
		return
	Estado.tira("semgrama")
	Estado.poe_grama(a)
	_olha(a)
	_semente_voa(a)
	_folhas(a)
	Som.toca("grama")
	solo.queue_redraw()
	trava = 0.16

func _linha(a: Vector2i, n: int) -> Array:
	var l := []
	for i in n:
		l.append(a + DIRS[dir] * i)
	return l

func _vai_ate(it: String) -> bool:
	if it == "" or dentro or mapa == "vila": return false
	if mapa == "mina": return it == "picareta"
	return it in ["enxada", "regador", "foice", "machado", "picareta", "irrigador", "semgrama"] or it.begins_with("sem_")

## Clicou longe: acha o caminho até o lado do bloco e usa a ferramenta ao chegar.
func _manda(a: Vector2i) -> void:
	if ordem.get("alvo") == a:
		return
	var ini := pe()
	var veio := {ini: ini}
	var fila: Array[Vector2i] = [ini]
	var fim = null
	while not fila.is_empty():
		var n: Vector2i = fila.pop_front()
		if maxi(absi(n.x - a.x), absi(n.y - a.y)) == 1 and (n.x == a.x or n.y == a.y):
			fim = n
			break
		for d in DIRS.values():
			var q: Vector2i = n + d
			if not veio.has(q) and maxi(absi(q.x - ini.x), absi(q.y - ini.y)) < 22 and passa(_centro(q)):
				veio[q] = n
				fila.append(q)
	if fim == null:
		ui.aviso("Não dá para chegar aí", "")
		Som.toca("erro")
		trava = 0.3
		return
	var c := []
	while fim != ini:
		c.push_front(_centro(fim))
		fim = veio[fim]
	# corta os cantos: vai em linha reta até o ponto mais longe que dá
	var reto := []
	var de := jogador.position
	while not c.is_empty():
		var i := c.size() - 1
		while i > 0 and not reta_livre(de, c[i]): i -= 1
		de = c[i]
		reto.append(de)
		c = c.slice(i + 1)
	c = reto
	ordem = {"alvo": a, "caminho": c, "item": Estado.na_mao(), "t": 0.0}

func _centro(b: Vector2i) -> Vector2:
	return Vector2(b) * T + Vector2(8, 11)

## Direção do próximo passo da ordem; usa a ferramenta quando chega.
func _segue(dt: float) -> Vector2:
	ordem.t += dt
	if Estado.na_mao() != ordem.item or ordem.t > 12.0:
		ordem = {}
		return Vector2.ZERO
	if ordem.caminho.is_empty():
		var a: Vector2i = ordem.alvo
		ordem = {}
		_usa_em(a)
		return Vector2.ZERO
	var q: Vector2 = ordem.caminho[0] - jogador.position
	if q.length() < 2.5:
		ordem.caminho.pop_front()
		return _segue(0.0)
	return q.normalized()

var _fixo = null
func _usa_em(a: Vector2i) -> void:
	_fixo = a
	usar()
	_fixo = null

func _enxada(a: Vector2i) -> void:
	if mapa != "fazenda":
		Som.toca("erro")
		return
	var o = Estado.s.objs.get(Estado.chave(a))
	if o != null and not (o.t in MATO):
		ui.aviso("Tem pedra aqui. Use a picareta (5)" if o.t == "pedra" else "Recolha o irrigador com a picareta" if o.t == "irrigador" else "Tem árvore aqui. Use o machado (4)", "picareta" if o.t in ["pedra", "irrigador"] else "machado")
		Som.toca("erro")
		return
	if Estado.s.solo.has(Estado.chave(a)) and _nv("enxada") == 0:
		ui.aviso("Já está arada. Pegue as sementes e clique aqui" if Estado.s.solo[Estado.chave(a)].c == "" else "Já tem uma planta aqui", "enxada")
		return
	if Estado.reservado(a):
		ui.aviso("Aqui é lugar de construção. Are a terra abaixo da casa", "enxada")
		Som.toca("erro")
		return
	if not Estado.cansa(2.0 - _nv("enxada") * 0.2):
		return
	Som.toca("enxada")
	var fez := 0
	for p in _linha(a, 1 + _nv("enxada")):
		var k := Estado.chave(p)
		if Estado.s.objs.has(k) and Estado.s.objs[k].t in MATO: _pega(k)
		if Estado.s.solo.has(k) or not Estado.terra_livre(p):
			continue
		Estado.s.solo[k] = {"c": "", "f": 0, "a": Estado.s.chuva and Estado.estacao() != 3}
		Estado.tira_grama(p)
		fez += 1
		_torroes(p)
		if randf() < 0.012: _acha("mata", p)
	if fez:
		Estado.conta("arou", fez)
		solo.queue_redraw()
	else:
		ui.aviso("Não dá para arar aqui", "enxada")

func encher_regador() -> void:
	Estado.s.agua = 40 + _nv("regador") * 20
	Som.toca("encher")
	ui.aviso("Regador cheio", "regador")

func _tem_agua(p: Vector2i) -> bool:
	return mapa != "mina" and Dados.piso(piso, (Vector2(p) + Vector2(0.5, 0.5)) * T) == Dados.AGUA

func _regador(a: Vector2i) -> void:
	if _tem_agua(a) or _tem_agua(a + DIRS[dir]):
		encher_regador()
		return
	if Estado.s.agua <= 0:
		ui.aviso("Regador vazio. Encha no lago", "regador")
		Som.toca("erro")
		return
	if not Estado.cansa(1.6 - _nv("regador") * 0.2):
		return
	Estado.s.agua -= 1
	Som.toca("regar")
	var n := 0
	for p in _linha(a, 1 + _nv("regador")):
		_gotas(p)
		var so = Estado.s.solo.get(Estado.chave(p))
		if so != null and mapa == "fazenda" and not so.a:
			so.a = true
			if so.c != "": n += 1
	if n: Estado.conta("regou", n)
	solo.queue_redraw()

func _semeia(a: Vector2i, it: String) -> void:
	var c: String = Dados.item(it).planta
	var so = Estado.s.solo.get(Estado.chave(a)) if mapa == "fazenda" else null
	if so == null or so.c != "":
		if so == null: ui.aviso("Are a terra com a enxada (1) primeiro", "enxada")
		Som.toca("erro")
		return
	if not Estado.na_estacao(c):
		ui.aviso("%s só cresce %s" % [Dados.item(c).nome, ["na primavera", "no verão", "no outono", "no inverno"][int(Dados.j.plantas[c].est)]], it)
		Som.toca("erro")
		return
	Estado.tira(it)
	so.c = c
	so.f = 0
	_olha(a)
	_semente_voa(a)
	Som.toca("semente")
	Estado.conta("plantou")
	trava = 0.22

func colhe(k: String) -> bool:
	var so = Estado.s.solo.get(k)
	if so == null or mapa != "fazenda" or not Estado.pronta(so):
		return false
	var p: Dictionary = Dados.j.plantas[so.c]
	var n := 2 if randf() < 0.08 or (Estado.sala("despensa") and randf() < 0.25) else 1
	Estado.da(so.c, n)
	_puxa_planta(k, so.c, n)
	Estado.xp(4.0 + float(p.preco) / 12.0)
	Estado.conta("colheu", n)
	if int(p.rebrota) > 0:
		so.f = int(p.dias) - int(p.rebrota)
	else:
		so.c = ""
		so.f = 0
	_no_planta(k)
	Som.toca("colhe")
	return true

func _foice(a: Vector2i) -> void:
	Som.toca("foice")
	if mapa == "mina":
		_golpe(3.0 + _nv("foice") * 2.0)
		return
	if mapa != "fazenda": return
	var lado := Vector2i(DIRS[dir].y, DIRS[dir].x)
	var l := []
	for q in 1 + (_nv("foice") + 1) / 2:
		for w in range(-1 - _nv("foice") / 2, 2 + _nv("foice") / 2): l.append(a + DIRS[dir] * q + lado * w)
	for p in l:
		var k := Estado.chave(p)
		if colhe(k): continue
		_corta_tufo(p)
		var o = Estado.s.objs.get(k)
		if o != null and o.t in ["mato", "flor", "cogumelo"]: _pega(k)

## Capim baixo do gramado: a foice corta e ele não volta.
func _tufos() -> Dictionary:
	if _tufo.is_empty():
		for q in Dados.chao.capim: _tufo["%d,%d" % [int(q[0]) >> 4, (int(q[1]) - 1) >> 4]] = true
	return _tufo

var _tufo := {}
func _corta_tufo(p: Vector2i) -> void:
	var k := Estado.chave(p)
	if not _tufos().has(k) or Estado.s.cortado.has(k) or Estado.s.pisos.has(k) or Estado.s.solo.has(k): return
	Estado.s.cortado[k] = true
	_folhas(p)
	Som.toca("corta")
	Estado.xp(0.2)
	if randf() < 0.25:
		Estado.da("feno")
		_sobe("feno", Vector2(p) * T + Vector2(8, 0))
	solo.queue_redraw()

func _pega(k: String) -> void:
	var o: Dictionary = Estado.s.objs[k]
	var p := Vector2(Estado.bloco(k)) * T + Vector2(8, 0)
	Estado.s.objs.erase(k)
	_no_obj(k)
	if o.t == "galho":
		_poeira(Estado.bloco(k), Color("a8672f"))
		Som.toca("galho")
		Estado.da("madeira")
		Estado.conta("madeira")
		_sobe("madeira", p)
	elif o.t == "mato":
		_folhas(Estado.bloco(k))
		Som.toca("corta")
		Estado.xp(0.5)
		if randf() < 0.6:
			Estado.da("feno")
			_sobe("feno", p)
		if randf() < 0.012: _acha("mata", Estado.bloco(k))
	else:
		Estado.da(o.t)
		_sobe(o.t, p)
		Estado.xp(5)
		Som.toca("pega")

func _bate(k: String, forca: float) -> bool:
	var o: Dictionary = Estado.s.objs[k]
	o.hp -= forca
	if nos.has(k):
		var n: Sprite2D = nos[k]
		var x := Estado.bloco(k).x * T + 8.0
		var tw := create_tween()
		tw.tween_property(n, "position:x", x + 1.5, 0.04)
		tw.tween_property(n, "position:x", x - 1.5, 0.05)
		tw.tween_property(n, "position:x", x, 0.04)
	return o.hp <= 0

func _machado(a: Vector2i) -> void:
	var k := Estado.chave(a)
	var o = Estado.s.objs.get(k) if mapa == "fazenda" else null
	if o == null or not (o.t in ["arvore", "toco", "galho", "arbusto"]):
		Som.toca("foice")
		return
	if not Estado.cansa(2.0 - _nv("machado") * 0.25): return
	Som.toca("machado")
	_poeira(a, Color("a8672f"))
	if not _bate(k, 2.0 + _nv("machado") * 2.0): return
	var n: int = {"arvore": 8, "toco": 3, "galho": 1, "arbusto": 2}[o.t] + (randi() % 3 if o.t == "arvore" else 0)
	Estado.da("madeira", n)
	Estado.conta("madeira", n)
	_sobe("madeira", Vector2(a) * T + Vector2(8, 0), n)
	Estado.xp({"arvore": 5, "toco": 2, "galho": 1, "arbusto": 1}[o.t])
	if o.t == "arvore":
		var c: Sprite2D = nos[k]
		nos.erase(k)
		Som.toca("arvore_cai")
		var tw := create_tween()
		tw.tween_property(c, "rotation", 1.4 if dir != "e" else -1.4, 0.5).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
		tw.tween_callback(c.queue_free)
		Estado.s.objs[k] = {"t": "toco", "v": 0, "hp": 4}
	else:
		Estado.s.objs.erase(k)
	_no_obj(k)

func _picareta(a: Vector2i) -> void:
	var k := Estado.chave(a)
	if mapa == "mina":
		if not rochas.has(k):
			_golpe(4.0)
			return
		if not Estado.cansa(1.7 - _nv("picareta") * 0.2): return
		_quebra(k, a)
		return
	var o = Estado.s.objs.get(k) if mapa == "fazenda" else null
	if o != null and o.t == "irrigador":
		Estado.s.objs.erase(k)
		_no_obj(k)
		Estado.da("irrigador")
		Som.toca("pega")
	elif o != null and o.t == "pedra":
		if not Estado.cansa(2.0 - _nv("picareta") * 0.2): return
		Som.toca("picareta")
		_poeira(a, Color("a8a4b0"))
		if _bate(k, 1.0 + _nv("picareta")):
			var n := 2 + randi() % 3
			Som.toca("pedra_quebra")
			Estado.s.objs.erase(k)
			_no_obj(k)
			Estado.da("pedra", n)
			Estado.xp(2)
			_sobe("pedra", Vector2(a) * T + Vector2(8, 0), n)
	else:
		Som.toca("foice")
		if mapa == "fazenda" and Estado.terra_livre(a): ui.aviso("A picareta quebra pedras. Para arar, use a enxada (1)", "enxada")

func _quebra(k: String, a: Vector2i) -> void:
	var r: Dictionary = rochas[k]
	Som.toca("picareta")
	_poeira(a, Color("c8c0d0"))
	r.hp -= 1.0 + _nv("picareta") * 1.1
	if r.hp > 0: return
	var p := Vector2(a) * T + Vector2(8, 0)
	r.no.queue_free()
	rochas.erase(k)
	Som.toca("pedra_quebra" if r.m == "" else "minerio")
	var n := 1 + randi() % 2
	var id: String = "pedra" if r.m == "" else r.m
	if r.m != "" and Dados.item(r.m).cat == "gema": n = 1
	elif r.m != "":
		n = 2 + randi() % 2
	if Estado.sala("caldeira"): n *= 2
	Estado.da(id, n)
	_sobe(id, p, n)
	Estado.xp(1.0 + (3.0 + andar * 0.15 if r.m != "" else 0.0))
	if randf() < 0.025: _acha("mina", a)
	if escada == Vector2.INF and andar % 25 != 0 and (rochas.is_empty() or randf() < 1.0 / rochas.size() + 0.05):
		_abre_escada(a)

func _abre_escada(a: Vector2i) -> void:
	escada = Vector2(a) * T + Vector2(8, 15)
	var s := poe("escada", a.x + 0.5, a.y + 1.0)
	s.z_index = -1
	acao(a.x + 0.5, a.y + 0.7, "Descer", func(): viaja("mina", Vector2.ZERO, andar + 1), 18)
	Som.toca("nivel")
	ui.aviso("Você achou a escada!", "")

func _acha(onde: String, a: Vector2i) -> void:
	var l := []
	for k in Dados.j.museu:
		var m: Dictionary = Dados.j.museu[k]
		if m.de == onde and int(m.prof) <= maxi(1, andar) and Estado.tem_tudo(k) == 0 and not Estado.s.museu.has(k): l.append(k)
	if l.is_empty(): return
	var k: String = l[randi() % l.size()]
	Estado.da(k)
	_sobe(k, Vector2(a) * T + Vector2(8, -8))
	Som.toca("nivel")
	ui.aviso("Achou: %s! Leve ao museu" % Dados.item(k).nome, k)

func _espada() -> void:
	Som.toca("espada")
	_golpe((6.0 + _nv("espada") * 9.0) * (1.0 + Estado.efeito("dano")))

func _golpe(dano: float) -> void:
	if mapa != "mina": return
	var c := jogador.position + Vector2(DIRS[dir]) * 14 + Vector2(0, -4)
	for b in bichos.duplicate():
		if b.tipo != "monstro" or b.position.distance_to(c) > (32.0 if b.chefe else 21.0): continue
		var d := dano * randf_range(0.85, 1.2) * (2.0 if randf() < 0.08 else 1.0)
		_numero(str(int(d)), b.position + Vector2(0, -20), Color("ffe070"))
		Som.toca("acerta")
		if b.apanha(d, jogador.position): _morre(b)

func _morre(b: Criatura) -> void:
	bichos.erase(b)
	var id: String = Dados.j.monstros[b.id].cai
	var n := 5 if b.chefe else 1
	Estado.da(id, n)
	_sobe(id, b.position, n)
	Estado.xp(4.0 + andar * 0.5 if not b.chefe else 60.0 + andar * 4)
	Estado.conta("monstros")
	_poeira(Vector2i((b.position / T).floor()), Color("d0b0f0"))
	Som.toca("nivel" if b.chefe else "derrota")
	if b.chefe:
		Historia.est().guarda.append(andar)
		if andar in [25, 50, 75]: ui.aviso("Uma pétala dourada caiu na sua mão!", "petala")
		Estado.da("rubi", 2)
		_abre_escada(Vector2i((b.position / T).floor()))
	b.queue_free()

func machuca(n: float, de: Vector2) -> void:
	if invulneravel > 0.0: return
	invulneravel = 0.9
	Estado.s.vida -= n
	Som.toca("dano")
	_numero("-%d" % int(n), jogador.position + Vector2(0, -30), Color("ff6050"))
	var p := jogador.position + de * 8
	if passa(p): jogador.position = p
	if Estado.s.vida <= 0.0:
		ui.fim_do_dia(true)

# ---------- pesca ----------
func _vara() -> void:
	var a := Vector2.INF
	for d in [24, 34, 44, 56]:
		var q = jogador.position + Vector2(DIRS[dir]) * d + Vector2(0, -4)
		if mapa != "mina" and Dados.piso(piso, q) == Dados.AGUA:
			var dentro := false
			for r in passagens:
				if r.has_point(q): dentro = true
			if not dentro: a = q
	if a == Vector2.INF:
		ui.aviso("Fique de frente para a água", "vara")
		Som.toca("erro")
		return
	if not Estado.cansa(3.0 - _nv("vara") * 0.4): return
	segurando = false
	Som.toca("lanca")
	var b := Node2D.new()
	b.z_index = 3
	b.draw.connect(_desenha_pesca.bind(b))
	camada.add_child(b)
	pesca = {"fase": "lanca", "t": 0.6, "no": b, "p": a, "ondas": [], "vara": 0.0}

func _pescando(dt: float) -> void:
	mao.visible = false
	inclina = 0.0
	pesca.no.queue_redraw()
	pesca.t -= dt
	for o in pesca.ondas: o[1] += dt
	pesca.ondas = pesca.ondas.filter(func(o): return o[1] < o[2])
	match pesca.fase:
		"lanca":
			if pesca.t <= 0.0:
				pesca.fase = "espera"
				pesca.t = (randf_range(1.8, 5.0) - _nv("vara") * 0.4) * float(Estado.isca().get("espera", 1.0)) * (0.75 if Estado.s.acess == "girador" else 1.0)
				pesca["total"] = pesca.t
				pesca["peixe"] = _sorteia_peixe()
				pesca["dobro"] = randf() < float(Estado.isca().get("dobro", 0.0))
				_respingo(pesca.p, 7)
				Som.toca("boia")
		"espera":
			if randf() < dt * 0.8: pesca.ondas.append([pesca.p, 0.0, 1.3, 9.0])
			if Input.get_vector("esquerda", "direita", "cima", "baixo").length() > 0.5 and trava <= 0.0:
				_solta_linha()
			elif pesca.t <= 0.0:
				pesca.fase = "fisgou"
				pesca.t = 1.2
				Estado.gasta_isca()
				Som.toca("fisgou")
				_respingo(pesca.p, 10)
				if Estado.s.acess == "farpado": _puxa()
		"fisgou":
			if pesca.t <= 0.0:
				ui.aviso("O peixe escapou", "vara")
				_solta_linha()
		"luta":
			if randf() < dt * 7.0:
				pesca.ondas.append([pesca.p + Vector2(randf_range(-7, 7), randf_range(-3, 3)), 0.0, 0.6, 8.0])
			if randf() < dt * 3.0: _respingo(pesca.p, 3)
		"mostra":
			dir = "f"
			_pose("g_t%d_" % int(Estado.s.visual), 5)
			if pesca.t <= 0.0: _solta_linha()

func _respingo(p: Vector2, n: int) -> void:
	if not pesca.is_empty():
		pesca.ondas.append([p, 0.0, 0.7, 12.0])
	for i in n:
		_arco(null, Color("d8f4ff") if i % 2 else Color("8cd4f8"), p, p + Vector2(randf_range(-13, 13), randf_range(-3, 5)), randf_range(8, 18), randf_range(0.3, 0.5))

func _elipse(b: Node2D, p: Vector2, r: float, cor: Color) -> void:
	var pts := PackedVector2Array()
	for i in 17: pts.append(p + Vector2(cos(i * TAU / 16), sin(i * TAU / 16) * 0.42) * r)
	b.draw_polyline(pts, cor, 1.0)

func _curva(b: Node2D, a: Vector2, m: Vector2, c: Vector2, cor: Color, larg: float) -> void:
	var pts := PackedVector2Array()
	for i in 13: pts.append(a.lerp(m, i / 12.0).lerp(m.lerp(c, i / 12.0), i / 12.0))
	b.draw_polyline(pts, cor, larg)

func _desenha_pesca(b: Node2D) -> void:
	if pesca.is_empty(): return
	if not (pesca.fase in ["mostra", "voa"]): _pose("g_t%d_" % int(Estado.s.visual), 5)
	var j := na_tela(jogador.position)
	var f: String = pesca.fase
	if f == "mostra":
		var c := j + Vector2(0, -45 + sin(t * 5.0))
		for i in 8:
			var g := t * 0.8 + i * TAU / 8
			b.draw_colored_polygon(PackedVector2Array([c, c + Vector2.from_angle(g - 0.13) * 19, c + Vector2.from_angle(g + 0.13) * 19]), Color(1.0, 0.92, 0.5, 0.5))
		b.draw_circle(c, 12.0, Color("5a2a12"))
		b.draw_circle(c, 11.0, ui.COR_RAR[int(Dados.j.peixes[pesca.id].rar)].lightened(0.55))
		if Arte.existe("f_" + pesca.id): b.draw_texture_rect(Arte.tex("f_" + pesca.id), Rect2((c - Vector2(10, 10)).round(), Vector2(20, 20)), false)
		else: b.draw_texture(Arte.item(pesca.id), (c - Vector2(9, 9)).round())
		return
	for o in pesca.ondas:
		var k: float = o[1] / o[2]
		_elipse(b, o[0], 2.0 + o[3] * k, Color(0.9, 0.98, 1.0, 0.75 * (1.0 - k)))
	var l := -1.0 if dir == "e" else 1.0
	var frente := Vector2(DIRS[dir])
	# vara: mão, meio e ponta; a ponta desce quando o peixe puxa
	var mao_: Vector2 = j + {"f": Vector2(6, -9), "c": Vector2(6, -13)}.get(dir, Vector2(6 * l, -11))
	var ponta: Vector2 = {"f": Vector2(9, 7), "c": Vector2(8, -27)}.get(dir, Vector2(25 * l, -17))
	var boia: Vector2 = pesca.p
	var y := roundf(sin(t * 3.0) * 1.2)
	if f == "lanca":
		var k := 1.0 - clampf(pesca.t / 0.6, 0.0, 1.0)
		var a := lerpf(-1.9, 0.0, ease(clampf((k - 0.15) / 0.3, 0.0, 1.0), 0.5)) * l
		ponta = ponta.rotated(a if dir in ["d", "e"] else 0.0) * (1.0 if dir in ["d", "e"] else lerpf(0.4, 1.0, k))
		var v := clampf((k - 0.35) / 0.65, 0.0, 1.0)
		boia = (mao_ + ponta).lerp(pesca.p, v) + Vector2(0, -sin(v * PI) * 26 + 4 * (1.0 - v))
		y = 0.0
	elif f == "fisgou" or f == "luta":
		var forca := 1.0 if f == "luta" else 0.6
		ponta += (frente * 5 + Vector2(sin(t * 31.0), 6 + sin(t * 23.0) * 1.5)) * forca
		boia += Vector2(sin(t * 17.0) * 3, sin(t * 13.0) * 1.5) * forca
		y = 4.0
	ponta += mao_
	var meio := mao_ + (ponta - mao_) * 0.55 + Vector2(-2 * l, -7 if dir != "f" else 0)
	_curva(b, mao_, meio, ponta, Color("3a1c14"), 3.0)
	_curva(b, mao_, meio, ponta, Color(ui.CABOS[int(Estado.s.cabo)][1] if int(Estado.s.get("cabo", 0)) > 0 else Dados.j.varas[_nv("vara")].cor[0]), 1.0)
	b.draw_line(mao_ - (meio - mao_).normalized() * 4, mao_ + (meio - mao_).normalized() * 4, Color("5a2a12"), 3.0)
	b.draw_circle(mao_ + Vector2(0, 2), 2.0, Color("8a8f9c"))
	b.draw_circle(mao_ + Vector2(0, 2), 1.0, Color("eef2f8"))
	# sombra do peixe rondando a boia
	if f == "espera":
		var q := clampf(pesca.t / 1.4, 0.0, 1.0)
		if pesca.t < pesca.total - 0.5:
			var g := t * 1.3
			var ps: Vector2 = pesca.p + Vector2(cos(g) * 26, sin(g) * 9) * q + Vector2(0, 5)
			b.draw_set_transform(ps, 0.0, Vector2(1.0 if sin(g) > 0 else -1.0, 1) * (0.75 + 0.22 * int(Dados.j.peixes[pesca.peixe].rar)))
			b.draw_texture(Arte.tex("vulto_peixe"), Vector2(-9, -4), Color(1, 1, 1, 0.5))
			b.draw_set_transform(Vector2.ZERO)
	var frouxa := 14.0 if f == "espera" else 3.0
	_curva(b, ponta, (ponta + boia) / 2 + Vector2(0, frouxa), boia + Vector2(0, y - 6), Color(1, 1, 1, 0.8), 1.0)
	var alt := 13.0 if f == "lanca" else 9.0 - maxf(0.0, y)
	if alt > 2.0:
		b.draw_texture_rect_region(Arte._folha["boia"], Rect2((boia + Vector2(-4, y - 8)).round(), Vector2(9, alt)), Rect2(Arte.tex("boia").region.position, Vector2(9, alt)))
	if f != "lanca": _elipse(b, boia + Vector2(0, y + 1 if y < 2 else 2.0), 5.0, Color(0.9, 0.98, 1.0, 0.6))
	if f == "fisgou":
		var e := 1.0 + 0.5 * clampf((pesca.t - 1.0) / 0.2, 0.0, 1.0)
		b.draw_set_transform(j + Vector2(0, -40), 0.0, Vector2(e, e))
		b.draw_texture(Arte.tex("alerta"), Vector2(-6, -14))
		b.draw_set_transform(Vector2.ZERO)

func _solta_linha() -> void:
	if not pesca.is_empty(): pesca.no.queue_free()
	pesca = {}
	trava = 0.25
	rastro.queue_redraw()

## De que água vem o peixe.
func _agua() -> String:
	return "lago" if mapa != "vila" else "mar" if pesca.get("p", jogador.position).y > 67 * T else "rio"

## O que está mordendo depende do lugar, da estação, da hora, da chuva, do nível e da vara.
func _sorteia_peixe() -> String:
	var l := []
	var total := 0.0
	var raro: float = _nv("vara") * 0.18 + Estado.peca("anzol")
	var isca := Estado.isca()
	var grupo: String = isca.get("grupo", "")
	if randf() >= float(isca.get("mais", 0.0)): grupo = ""
	for k in Dados.j.peixes:
		if not Estado.peixe_agora(k, _agua()) or (grupo != "" and not Estado.do_grupo(k, grupo)): continue
		var p: Dictionary = Dados.j.peixes[k]
		var w := float(p.peso) * (1.0 + raro * int(p.rar)) * (2.0 if int(p.get("vara", 0)) == int(_nv("vara")) and p.has("vara") else 1.0)
		l.append([k, w])
		total += w
	if l.is_empty() and grupo != "":   # nenhum peixe do grupo anda por aqui agora
		return _sorteia_peixe()
	var r := randf() * total
	for q in l:
		r -= q[1]
		if r <= 0.0: return q[0]
	return "sardinha"

func _puxa() -> void:
	if pesca.fase in ["lanca", "luta", "mostra"]: return
	if pesca.fase != "fisgou":
		_solta_linha()
		return
	var peixe: String = pesca.peixe
	var rar := int(Dados.j.peixes[peixe].rar)
	pesca.fase = "luta"
	pesca.t = 999.0
	ui.pescar(peixe, func(ok: bool):
		if not ok:
			_solta_linha()
			ui.aviso("O peixe escapou" if rar < 2 else "Escapou um peixe %s!" % String(Dados.j.raridades[rar]).to_lower(), "vara")
			Som.toca("escapou")
			return
		Estado.da(peixe, 2 if pesca.get("dobro", false) else 1)
		if pesca.get("dobro", false): ui.aviso("Veio um cardume: peixe em dobro!", peixe)
		_respingo(pesca.p, 12)
		_arco(Arte.item(peixe), Color.WHITE, pesca.p, jogador.position + Vector2(0, -45), 34, 0.45)
		var de: Vector2 = pesca.p
		pesca.fase = "voa"
		pesca.t = 9.0
		pesca["id"] = peixe
		pesca.p = de
		get_tree().create_timer(0.45).timeout.connect(func():
			if pesca.get("fase", "") == "voa":
				pesca.fase = "mostra"
				pesca.t = 1.3)
		Estado.xp(6.0 + Dados.item(peixe).preco / 10.0)
		Estado.conta("pescou")
		Som.toca("peixe_sai")
		var tam: Array = Dados.j.peixes[peixe].tam
		var cm := int(lerpf(tam[0], tam[1], pow(randf(), 1.6)))
		var novo_ = not Estado.s.peixes.has(peixe)
		var reg: Dictionary = Estado.s.peixes.get(peixe, {"n": 0, "cm": 0})
		var recorde: bool = not novo_ and cm > int(reg.cm)
		Estado.s.peixes[peixe] = {"n": int(reg.n) + 1, "cm": maxi(cm, int(reg.cm))}
		ui.aviso("%s, %d cm%s" % [Dados.item(peixe).nome, cm, " (espécie nova!)" if novo_ else " (recorde!)" if recorde else ""], peixe)
		if rar >= 2:
			ui.aviso("%s! Vale %d moedas" % [Dados.j.raridades[rar], Estado.preco(peixe)], "g")
			Som.toca("nivel")
		if Estado.s.acess == "artificial" and randf() < 0.35:
			var mais := int(ceil(Estado.preco(peixe) * 0.5))
			Estado.da("g", mais)
			ui.aviso("Qualidade ouro! +%d moedas" % mais, "ac_artificial")
		if randf() < 0.1: _acha("lago", pe()))

# ---------- interagir ----------
func _perto() -> void:
	perto = null
	var melhor := 999.0
	var f := jogador.position + Vector2(DIRS[dir]) * 8
	for b in bichos:
		if b.visible and b.tipo in ["npc", "animal", "pet"]:
			var d: float = f.distance_to(b.position)
			if d < 20.0 and d < melhor:
				melhor = d
				perto = b
	if perto == null:
		for a in acoes:
			var d: float = jogador.position.distance_to(a.p)
			if d < a.r and d < melhor:
				melhor = d
				perto = a
	if dentro and perto is Criatura:
		for a in acoes:
			if a.txt in ["Comprar", "Falar"] and jogador.position.distance_to(a.p) < a.r and dir == "c": perto = a
	var txt := ""
	if perto is Criatura:
		match perto.tipo:
			"npc": txt = "Falar com " + Dados.j.vila[perto.id].nome
			"animal": txt = "Pegar " + Dados.item(Dados.j.animais[perto.id].prod).nome.to_lower() if int(perto.d.produto) > 0 else "Fazer carinho"
			"pet": txt = "Fazer carinho" if not perto.d.has("kid") else "Brincar com " + Estado.s.filho.nome
	elif perto != null:
		txt = perto.txt
	elif mapa == "fazenda":
		var so = Estado.s.solo.get(Estado.chave(alvo()))
		var o = Estado.s.objs.get(Estado.chave(alvo()))
		if so != null and Estado.pronta(so): txt = "Colher"
		elif o != null and o.t in ["flor", "cogumelo"]: txt = "Pegar"
	ui.dica(txt)

func interagir() -> void:
	if trava > 0.0 or not pesca.is_empty(): return
	trava = 0.2
	segurando = false
	_perto()
	if perto is Criatura:
		var b: Criatura = perto
		match b.tipo:
			"npc":
				b.dir = "f"
				ui.conversa(b.id)
			"animal": _animal(b)
			"pet":
				_coracao(b.position)
				_voz(b)
				if not b.d.has("oi"):
					b.d["oi"] = true
					Estado.xp(1)
		return
	if perto != null:
		perto.f.call()
		return
	var a := alvo()
	for k in [Estado.chave(a), Estado.chave(pe())]:
		if colhe(k): return
		var o = Estado.s.objs.get(k) if mapa == "fazenda" else null
		if o != null and o.t in ["flor", "cogumelo"]:
			_pega(k)
			return

## Cada bicho com a sua voz.
func _voz(b: Criatura) -> void:
	var k: String = String(b.d.k) if b.d.has("k") else b.id
	Som.toca(k if ResourceLoader.exists("res://sons/%s.wav" % k) else "fala")

func _animal(b: Criatura) -> void:
	var a: Dictionary = b.d
	var inf: Dictionary = Dados.j.animais[a.k]
	if int(a.produto) > 0:
		var n := int(a.produto)
		a.produto = 0
		Estado.da(inf.prod, n)
		_sobe(inf.prod, b.position + Vector2(0, -16), n)
		Estado.xp(5.0 + Dados.item(inf.prod).preco / 25.0)
		_voz(b)
		Som.toca("pega")
		return
	if Estado.na_mao() == inf.come and not a.comeu:
		Estado.tira(inf.come)
		a.comeu = true
		a.amor = minf(100.0, a.amor + 6)
		Som.toca("come")
	elif not a.carinho:
		a.carinho = true
		a.amor = minf(100.0, a.amor + 4)
		Estado.xp(1)
		_voz(b)
	_coracao(b.position)
	ui.aviso("%s: carinho %d%%. %s" % [inf.nome, int(a.amor), "Já comeu hoje" if a.comeu else "Adora " + Dados.item(inf.come).nome.to_lower()], inf.prod)

func encher_cocho() -> void:
	var n := mini(60 - int(Estado.s.cocho), Estado.tem_tudo("feno"))
	if n > 0:
		Estado.tira("feno", n)
		Estado.s.cocho += n
		Som.toca("semente")
	elif Estado.s.cocho < 60:
		Som.toca("erro")
	ui.aviso("Cocho: %d de feno. %d animais comem por dia" % [int(Estado.s.cocho), Estado.s.animais.size()], "feno")

func festejar() -> void:
	var f: Dictionary = Dados.j.festas[Estado.estacao()]
	if Estado.s.festa_foi:
		ui.texto(f.nome, f.txt)
		return
	Estado.s.festa_foi = true
	var g := 300 + int(Estado.s.nv) * 100
	Estado.da("g", g)
	for v in Dados.j.vila:
		Estado.s.amigos[v] = int(Estado.s.amigos.get(v, 0)) + 40
	Estado.xp(40)
	Som.toca("nivel")
	ui.texto(f.nome, f.txt + "\n\nVocê ganhou %d moedas nas brincadeiras, e a vila toda gostou da sua companhia." % g)

# ---------- enfeites de ação ----------
func _sobe(id: String, p: Vector2, n := 1) -> void:
	var s := Sprite2D.new()
	s.texture = Arte.item(id)
	s.position = p
	s.z_index = 20
	camada.add_child(s)
	var tw := create_tween()
	tw.tween_property(s, "position:y", p.y - 22, 0.5).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD)
	tw.tween_property(s, "modulate:a", 0.0, 0.25)
	tw.tween_callback(s.queue_free)
	if n > 1: _numero("+%d" % n, p + Vector2(10, -8), Color.WHITE)

func _numero(txt: String, p: Vector2, cor: Color) -> void:
	var l := Label.new()
	l.text = txt
	l.position = p - Vector2(4, 9)
	l.z_index = 21
	l.add_theme_font_override("font", ui.tema.default_font)
	l.add_theme_font_size_override("font_size", 14)
	l.add_theme_color_override("font_color", cor)
	l.add_theme_color_override("font_shadow_color", Color("2a1418"))
	camada.add_child(l)
	var tw := create_tween()
	tw.tween_property(l, "position:y", l.position.y - 18, 0.7)
	tw.tween_callback(l.queue_free)

## Joga um desenho (ou um pingo colorido) em arco de um ponto a outro.
func _arco(tex: Texture2D, cor: Color, de: Vector2, para: Vector2, alt: float, dur: float, atraso := 0.0, gira := 0.0, fim := Callable()) -> void:
	var s := Sprite2D.new()
	if tex == null:
		s.texture = Arte.ponto
		s.scale = Vector2.ONE * (2.0 if randf() < 0.7 else 1.0)
	else: s.texture = tex
	s.modulate = cor
	s.position = de
	s.z_index = 4
	s.visible = atraso <= 0.0
	camada.add_child(s)
	var tw := s.create_tween()
	if atraso > 0.0:
		tw.tween_interval(atraso)
		tw.tween_callback(s.show)
	tw.tween_method(func(k: float):
		s.position = de.lerp(para, k) + Vector2(0, -4.0 * alt * k * (1.0 - k))
		s.rotation = gira * k, 0.0, 1.0, dur)
	if fim.is_valid(): tw.tween_callback(fim)
	tw.tween_callback(s.queue_free)

func _mola(n: Node2D, de: Vector2) -> void:
	n.scale = de
	n.create_tween().tween_property(n, "scale", Vector2.ONE, 0.45).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)

func _torroes(a: Vector2i) -> void:
	var c := Vector2(a) * T + Vector2(8, 9)
	for i in 11:
		var d := Vector2(randf_range(-14, 14), randf_range(-6, 9))
		_arco(null, [Color("643519"), Color("96562e"), Color("c98a52")][i % 3], c + d * 0.25, c + d, randf_range(6, 17), randf_range(0.28, 0.5))
	var s := Sprite2D.new()
	s.texture = Arte.tex("solo_0_0")
	s.position = c - Vector2(0, 1)
	s.z_index = -8
	camada.add_child(s)
	s.scale = Vector2(0.5, 0.5)
	var tw := s.create_tween()
	tw.tween_property(s, "scale", Vector2(1.14, 1.14), 0.09)
	tw.tween_property(s, "scale", Vector2.ONE, 0.1)
	tw.tween_callback(s.queue_free)

func _gotas(a: Vector2i) -> void:
	var c := Vector2(a) * T + Vector2(8, 9)
	var bico: Vector2 = jogador.position + {"f": Vector2(9, -8), "c": Vector2(12, -20)}.get(dir, Vector2(DIRS[dir]) * 23 + Vector2(0, -11))
	for i in 14:
		var p := c + Vector2(randf_range(-6, 6), randf_range(-5, 5))
		_arco(null, [Color("4aa8f0"), Color("8cd4f8"), Color("e0f8ff")][i % 3], bico, p, 5, 0.2, i * 0.018, 0.0, _anel.bind(p) if i % 3 == 0 else Callable())

func _anel(p: Vector2) -> void:
	var n := Node2D.new()
	n.z_index = -4
	n.set_meta("k", 0.0)
	n.draw.connect(func(): _elipse(n, p, 1.0 + 4.0 * n.get_meta("k"), Color(0.8, 0.95, 1.0, 0.8 * (1.0 - n.get_meta("k")))))
	camada.add_child(n)
	var tw := n.create_tween()
	tw.tween_method(func(k: float):
		n.set_meta("k", k)
		n.queue_redraw(), 0.0, 1.0, 0.35)
	tw.tween_callback(n.queue_free)

func _semente_voa(a: Vector2i) -> void:
	var k := Estado.chave(a)
	var c := Vector2(a) * T
	for i in 4:
		var p: Vector2 = c + [Vector2(5, 9), Vector2(10, 8), Vector2(7, 12), Vector2(12, 12)][i]
		_arco(null, Color("e8d2a0"), jogador.position + Vector2(DIRS[dir]) * 5 + Vector2(0, -12), p, 10, 0.2, i * 0.03)
	get_tree().create_timer(0.26).timeout.connect(func():
		if mapa == "fazenda":
			_no_planta(k)
			if plantas.has(k): _mola(plantas[k], Vector2(1.3, 0.4)))

func _puxa_planta(k: String, id: String, n: int) -> void:
	var c := Vector2(Estado.bloco(k)) * T + Vector2(8, 8)
	for i in 7: _arco(null, Color("96562e"), c, c + Vector2(randf_range(-11, 11), randf_range(-2, 7)), randf_range(5, 13), 0.35)
	for i in 4: _arco(Arte.tex("folha_0"), Color.WHITE, c, c + Vector2(randf_range(-13, 13), randf_range(0, 6)), 16, 0.5, 0.0, randf_range(-6, 6))
	for i in n: _arco(Arte.item(id), Color.WHITE, c, jogador.position + Vector2(0, -16), 24, 0.42, i * 0.1)
	if n > 1: _numero("+%d" % n, c + Vector2(8, -14), Color.WHITE)

func _folhas(a: Vector2i) -> void:
	var c := Vector2(a) * T + Vector2(8, 8)
	for i in 12:
		_arco(Arte.tex("folha_%d" % Estado.estacao()), Color.WHITE, c + Vector2(randf_range(-5, 5), 0), c + Vector2(randf_range(-18, 18), randf_range(-3, 9)), randf_range(9, 22), randf_range(0.4, 0.75), 0.0, randf_range(-8, 8))

## O capim e as plantas se mexem quando alguém passa.
func _roca(k: String) -> void:
	var n = plantas.get(k)
	if n == null and Estado.s.objs.has(k) and Estado.s.objs[k].t in ["mato", "flor"]: n = nos.get(k)
	if n == null or mapa != "fazenda": return
	n.skew = 0.5 if dir in ["d", "f"] else -0.5
	n.create_tween().tween_property(n, "skew", 0.0, 0.7).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)

func _coracao(p: Vector2) -> void:
	_sobe("coracao", p + Vector2(0, -22))

func _poeira(a: Vector2i, cor: Color) -> void:
	var p := CPUParticles2D.new()
	p.position = Vector2(a) * T + Vector2(8, 9)
	p.z_index = 4
	p.amount = 8
	p.lifetime = 0.4
	p.one_shot = true
	p.explosiveness = 1.0
	p.direction = Vector2(0, -1)
	p.spread = 70
	p.gravity = Vector2(0, 220)
	p.initial_velocity_min = 25
	p.initial_velocity_max = 60
	p.scale_amount_min = 1
	p.scale_amount_max = 2
	p.color = cor
	camada.add_child(p)
	p.emitting = true
	p.finished.connect(p.queue_free)

## Poeirinha, folhinha ou neve que sobe do pé a cada passo.
func _po_do_pe(v: Vector2) -> void:
	if dentro: return
	var som := _som_passo()
	if som in ["passo_madeira", "passo_pedra"]: return
	var correndo := v.length() > 100.0
	var p := CPUParticles2D.new()
	p.position = jogador.position + Vector2(0, -1) - v.normalized() * 4
	p.amount = 6 if correndo else 3
	p.lifetime = 0.38
	p.one_shot = true
	p.explosiveness = 0.9
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(3, 1)
	p.direction = Vector2(-v.normalized().x, -0.7)
	p.spread = 35
	p.gravity = Vector2(0, 40)
	p.initial_velocity_min = 8
	p.initial_velocity_max = 26 if correndo else 16
	p.scale_amount_min = 1
	p.scale_amount_max = 2
	p.color = {"passo_terra": Color("f0cc98"), "passo_neve": Color("ffffff")}.get(som, Color("b4e070"))
	camada.add_child(p)
	p.emitting = true
	p.finished.connect(p.queue_free)

func _som_passo() -> String:
	if dentro: return "passo_madeira"
	if mapa == "mina": return "passo_pedra"
	for q in passagens:
		if q.has_point(jogador.position): return "passo_madeira"
	var k := Dados.piso(piso, jogador.position)
	if k == Dados.TERRA: return "passo_terra"
	if k == 6: return "passo_terra"
	if k == Dados.GRAMA: return "passo_neve" if Estado.estacao() == 3 else "passo_grama"
	return "passo_pedra"
