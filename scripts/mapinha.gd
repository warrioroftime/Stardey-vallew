extends Control
## Mapa do lugar com você nele: o quadrinho no canto (anda junto) e o mapa grande (tecla M).
## O terreno ilustrado vem de imagens/mapa_*.png (2 pontos por bloco de 4 px, ver exportar/mapas.py)
## e as casas, árvores, obras e plantações que existem agora são carimbadas por cima.

const E := 2.0
static var prontos := {}
static var _nevoa: Image
static var nevoa_tx: ImageTexture
static var _pe := Vector2i(-99, -99)
static var _icones: Image
static var _pos_ic := {}
static var _base := {}

var mundo
var ui
var grande := false
var lugares := []      # [id, nome, Rect2 no mapa]
var sobre := ""        # lugar debaixo do mouse

static func _carrega(n: String) -> Image:
	if not _base.has(n):
		var im: Image = load("res://imagens/%s.png" % n).get_image()
		if im.is_compressed(): im.decompress()
		im.convert(Image.FORMAT_RGBA8)
		_base[n] = im
	return _base[n]

static func terreno(m, lugar: String) -> Image:
	return _carrega("mapa_mina_%d_%d" % [m._tema(), m.andar % 4] if lugar == "mina" else "mapa_%s_%d" % [lugar, Estado.estacao()])

## Refaz a imagem do lugar onde o jogador está.
static func gera(m) -> void:
	if m.dentro: return
	if _icones == null:
		_icones = _carrega("mapa_icones")
		_pos_ic = JSON.parse_string(FileAccess.get_file_as_string("res://dados/mapa_icones.json"))
	var im: Image = terreno(m, m.mapa).duplicate()
	if m.mapa == "fazenda":
		for k in Estado.s.solo:   # canteiros: terra arada e um pé verde onde há planta
			var b: Vector2i = Estado.bloco(k) * 8
			var q = Estado.s.solo[k]
			im.fill_rect(Rect2i(b, Vector2i(8, 8)), Color("8a5430"))
			for y in [1, 4, 7]: im.fill_rect(Rect2i(b + Vector2i(0, y), Vector2i(8, 1)), Color("6c3c20"))
			if q is Dictionary and String(q.get("c", "")) != "":
				im.fill_rect(Rect2i(b + Vector2i(1, 2), Vector2i(6, 4)), Color("1c5c28"))
				im.fill_rect(Rect2i(b + Vector2i(2, 1), Vector2i(4, 4)), Color("58c03c"))
				im.fill_rect(Rect2i(b + Vector2i(2, 1), Vector2i(2, 2)), Color("a8ec60"))
	var nomes := {}
	for n in Arte._cache: nomes[Arte._cache[n]] = n
	var l := []
	for n in m.camada.get_children():
		if n is Sprite2D and n.visible and nomes.has(n.texture) and not n.is_queued_for_deletion() and _pos_ic.has(nomes[n.texture]): l.append(n)
	l.sort_custom(func(a, b): return a.position.y + a.z_index * 1000 < b.position.y + b.z_index * 1000)
	for n in l:
		var p: Array = _pos_ic[nomes[n.texture]]
		var pe := Vector2i((n.position / E).round())
		im.blend_rect(_icones, Rect2i(p[0], p[1], p[2], p[3]), pe - Vector2i(int(p[2]) / 2, int(p[3]) - 2))
	prontos[m.mapa] = ImageTexture.create_from_image(im)

## Na mina, o mapa começa escuro e vai aparecendo por onde você passa.
static func comeca_nevoa(m) -> void:
	_pe = Vector2i(-99, -99)
	if m.mapa != "mina":
		_nevoa = null
		return
	var t: Vector2 = Dados.tamanho(m.piso) / 16.0
	_nevoa = Image.create(int(t.x), int(t.y), false, Image.FORMAT_RGBA8)
	_nevoa.fill(Color("120a14"))
	nevoa_tx = ImageTexture.create_from_image(_nevoa)
	clareia(m)

static func clareia(m) -> void:
	if _nevoa == null: return
	var p: Vector2i = m.pe()
	if p == _pe: return
	_pe = p
	for y in range(maxi(0, p.y - 11), mini(_nevoa.get_height(), p.y + 12)):
		for x in range(maxi(0, p.x - 14), mini(_nevoa.get_width(), p.x + 15)):
			var d := Vector2((x - p.x) * 0.8, y - p.y).length()
			var a := clampf((d - 7.5) / 3.0, 0.0, 1.0)
			if a < _nevoa.get_pixel(x, y).a: _nevoa.set_pixel(x, y, Color(Color("120a14"), a))
	nevoa_tx.update(_nevoa)

func _process(_dt: float) -> void:
	if is_visible_in_tree(): queue_redraw()

func _rosto(visual: String, c: Vector2, r: float, cor: Color) -> void:
	draw_circle(c, r + 1.5, Color("34181c"))
	draw_circle(c, r + 0.5, cor)
	draw_circle(c, r - 1.0, Color("fff0c4"))
	var g := Arte.tex("g_%s_f0" % visual)
	var w := r * 1.7
	draw_texture_rect_region(g, Rect2(c - Vector2(w / 2, w / 2), Vector2(w, w * 17 / 18)), Rect2((g.get_width() - 18) / 2.0, 1, 18, 17))

func _draw() -> void:
	var m: String = mundo.mapa
	var aqui := true
	var pos: Vector2 = mundo.jogador.position
	if mundo.dentro:
		aqui = false
		var c: Dictionary = Cidade.CASAS[m]
		m = "fazenda" if c.get("fazenda", false) else "vila"
		pos = Vector2(c.x, c.y + 0.6) * 16
	var tx: Texture2D = prontos.get(m)
	if tx == null: tx = ImageTexture.create_from_image(terreno(mundo, m))
	# cada ponto do desenho vale um ponto da tela (metade de um ponto do jogo)
	var k := 0.5 / E
	texture_filter = TEXTURE_FILTER_NEAREST if fmod(get_viewport().get_screen_transform().get_scale().x, 2.0) < 0.01 else TEXTURE_FILTER_LINEAR
	var tam := tx.get_size() * 0.5
	var o := ((size - tam) / 2).floor()
	if not grande:
		o = size / 2 - pos * k
		o = Vector2(clampf(o.x, size.x - tam.x, 0), clampf(o.y, size.y - tam.y, 0))
		o = (o * 2).round() / 2
	draw_rect(Rect2(Vector2.ZERO, size), Color("120a14") if m == "mina" else Color("e8c890"))
	draw_texture_rect(tx, Rect2(o, tam), false)
	if aqui:
		if m == "mina":
			var cores := {"cobre": "f08840", "ferro": "88b0e8", "prata": "f4f8ff", "ouro": "ffd030", "estelar": "9878ff"}
			for q in mundo.rochas:
				var pedra: bool = mundo.rochas[q].m == ""
				var c := Color("8c8490") if pedra else Color(cores.get(mundo.rochas[q].m, "ff70d0"))
				var p: Vector2 = o + (Vector2(Estado.bloco(q)) * 16 + Vector2(8, 9)) * k
				var r := 1.5 if pedra else 2.0
				draw_circle(p, r + 0.75, Color("241418"))
				draw_circle(p, r, c)
				draw_rect(Rect2(p - Vector2(1, 1), Vector2(0.5, 0.5) if pedra else Vector2(1, 1)), c.lightened(0.6))
		for b in mundo.bichos:
			if not is_instance_valid(b) or not b.visible or b.tipo == "npc": continue
			var p: Vector2 = o + b.position * k
			draw_circle(p, 2.5, Color("2a1418"))
			draw_circle(p, 1.75, Color("ff5040") if b.tipo == "monstro" else Color("f8f0e0"))
	if m == "mina":
		if nevoa_tx != null: draw_texture_rect(nevoa_tx, Rect2(o, tam), false)
		if mundo.escada != Vector2.INF:
			var p: Vector2 = o + mundo.escada * k + Vector2(0, -3)
			draw_rect(Rect2(p - Vector2(4, 5), Vector2(8, 10)), Color("fff4d0"))
			draw_rect(Rect2(p - Vector2(3, 4), Vector2(6, 8)), Color("34181c"))
			for x in [-2.5, 1.5]: draw_rect(Rect2(p + Vector2(x, -4), Vector2(1, 8)), Color("e8a04c"))
			for y in 3: draw_rect(Rect2(p + Vector2(-2, -2.5 + y * 2.5), Vector2(4, 1)), Color("e8a04c"))
	else:
		var gente := []
		if aqui:
			for b in mundo.bichos:
				if is_instance_valid(b) and b.visible and b.tipo == "npc": gente.append([b.id, b.position])
		elif m == "vila":
			for v in Dados.j.vila:
				var n: String = mundo.agenda(v)
				if v != Estado.s.par and not n.begins_with("@"): gente.append([v, mundo.ponto(n)])
		var usados := []
		for q in gente:
			var p: Vector2 = o + q[1] * k + Vector2(0, -3)
			while grande and usados.any(func(u): return u.distance_to(p) < 9.0): p.x += 5
			usados.append(p)
			_rosto(q[0] if Arte.existe("g_%s_f0" % q[0]) else "v" + String(q[0]), p, 5.0 if grande else 3.5, Color("ffd84c"))
	if grande:
		var f: Font = ui.tema.default_font
		var postos: Array[Rect2] = []
		for q in lugares:
			var alvo: Rect2 = Rect2(o + q[2].position * 0.5, q[2].size * 0.5)
			if q[0] == sobre: draw_rect(alvo.grow(1.5), Color("fff4a0"), false, 1.5)
			if q[1] == "": continue
			var w := f.get_string_size(q[1], 0, -1, 14).x
			var p := Vector2(clampf(alvo.get_center().x - w / 2, 4, size.x - w - 4), alvo.end.y + 13).round()
			var r := Rect2(p + Vector2(-4, -12), Vector2(w + 8, 15))
			while postos.any(func(x): return x.intersects(r)):
				r.position.y += 2
				p.y += 2
			postos.append(r)
			var claro: bool = q[0] == sobre
			draw_rect(Rect2(r.position + Vector2(1, 1.5), r.size), Color(0.15, 0.05, 0.05, 0.4))
			draw_rect(r, Color("5a2a12"))
			draw_rect(r.grow(-1), Color("fff8d8") if claro else Color("fce4ac"))
			draw_rect(Rect2(r.position + Vector2(1, r.size.y - 2), Vector2(r.size.x - 2, 1)), Color("d8a45c"))
			draw_string(f, p, q[1], 0, -1, 14, Color("b02c24") if claro else Color("4a2010"))
	# a história continua aqui: girassol pulsando
	if m == "vila":
		var h := Vector2.INF
		if Historia.alvo() != "" and Historia.alvo() != Estado.s.par: h = mundo.ponto(String(mundo.agenda(Historia.alvo())).trim_prefix("@")) + Vector2(0, -30)
		elif not Historia.acabou() and Historia.cap().pede[0] == "praca": h = Vector2(42.2, 37) * 16
		if h != Vector2.INF:
			var c := o + h * k
			if not grande: c = c.clamp(Vector2(9, 9), size - Vector2(9, 9))
			draw_circle(c, 11.0 + sin(ui.t * 4.0) * 1.5, Color(1, 0.85, 0.25, 0.45))
			draw_texture(Arte.tex("i_girassol"), (c - Vector2(9, 9)).round())
	# você: rosto no mapa grande, seta no pequeno
	var p := o + pos * k
	if grande:
		var pula := absf(sin(ui.t * 3.0)) * 3.0
		draw_arc(p, 4.0 + fmod(ui.t * 5.0, 7.0), 0, TAU, 20, Color(1, 1, 1, 1.0 - fmod(ui.t * 5.0, 7.0) / 7.0), 1.5)
		var c := (p + Vector2(0, -15 - pula)).round()
		draw_colored_polygon(PackedVector2Array([c + Vector2(-7, 8), c + Vector2(7, 8), c + Vector2(0, 16.5)]), Color("34181c"))
		_rosto("t%d" % int(Estado.s.visual), c, 10.5, Color("e8402e"))
		draw_colored_polygon(PackedVector2Array([c + Vector2(-4, 10), c + Vector2(4, 10), c + Vector2(0, 14.5)]), Color("e8402e"))
	else:
		var d: Vector2 = Vector2(mundo.DIRS[mundo.dir])
		var l := Vector2(d.y, d.x)
		draw_colored_polygon(PackedVector2Array([p + d * 7.5, p - d * 4.5 + l * 6, p - d * 4.5 - l * 6]), Color("34181c"))
		draw_colored_polygon(PackedVector2Array([p + d * 6, p - d * 3.5 + l * 4.5, p - d * 3.5 - l * 4.5]), Color.WHITE)
		draw_colored_polygon(PackedVector2Array([p + d * 4.2, p - d * 2.4 + l * 2.8, p - d * 2.4 - l * 2.8]), Color("e8402e"))

func _gui_input(ev: InputEvent) -> void:
	if not grande or not (ev is InputEventMouseMotion): return
	var tam: Vector2 = Dados.tamanho("fazenda" if mundo.dentro and mundo.mapa == "casa" else "vila" if mundo.dentro else mundo.piso) / 4.0
	var p: Vector2 = (ev.position - ((size - tam) / 2).floor()) * 2
	sobre = ""
	for q in lugares:
		if q[2].grow(4).has_point(p): sobre = q[0]
