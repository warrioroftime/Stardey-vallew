extends Control
## Tela inicial: a fazenda ao amanhecer, com nuvens, bichos, fumaça e pétalas. A estação é a do jogo salvo.

var est := 0
var t := 0.0
var cena: Node2D
var frente: Control
var nome: Sprite2D
var mostra_nome := true
var anim := []

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	cena = Node2D.new()
	cena.y_sort_enabled = true
	add_child(cena)
	_monta()
	frente = Control.new()
	frente.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frente.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	frente.draw.connect(_desenha_frente)
	add_child(frente)
	nome = Sprite2D.new()
	nome.texture = _im("nome")
	add_child(nome)

func _poe(n: String, x: float, y: float, mat: Material = null, sombra := 0.0) -> Sprite2D:
	var nv := n + "_neve"
	var s := Arte.boneco(nv if est == 3 and Arte.existe(nv) else n, sombra)
	s.position = Vector2(x, y)
	s.material = mat
	cena.add_child(s)
	return s

func _monta() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 11
	_poe("casa", -226, -66)
	_poe("correio", -160, -62)
	_poe("caixa", -296, -56)
	for q in [[-304, -96, 1], [-150, -98, 0], [-268, -104, 4], [306, -84, 2], [268, -104, 4], [150, -104, 5], [-318, -12, 3], [322, -6, 0]]:
		_poe("arvore_%d_%d" % [est, q[2]], q[0], q[1], Arte.vento_leve, 13.0)
	for q in [[-280, -10, 0], [-246, 4, 2], [286, 2, 1], [240, 6, 3], [-196, -60, 4], [108, -84, 1]]:
		_poe("arbusto_%d_%d" % [est, q[2]], q[0], q[1], Arte.vento_leve)
	# a horta da estação
	var planta: Array = [["nabo", "morango", "batata"], ["tomate", "milho", "melancia"], ["abobora", "berinjela", "uva"], ["couve", "florgelo", "couve"]][est]
	for j in 3:
		for i in 9:
			var v := (1 if j > 0 else 0) | (2 if j < 2 else 0) | (4 if i > 0 else 0) | (8 if i < 8 else 0)
			var so := _poe("solo_1_%d" % v, 142 + i * 16, -52 + j * 16)
			so.z_index = -1
			_poe("planta_%s_%d" % [planta[j], 3 if (i + j) % 4 else 2], 142 + i * 16, -54 + j * 16, Arte.vento)
	_poe("espantalho", 128, -44)
	for i in 10: _poe("cerca_h", 134 + i * 16, -74)
	for i in 110:
		var p := Vector2(r.randf_range(-330, 330), r.randf_range(-86, 2))
		if absf(p.x + 10 - (p.y + 86) * 0.2) < 74 or Rect2(126, -80, 160, 72).has_point(p) or Rect2(-290, -100, 130, 42).has_point(p): continue
		var fl := r.randf() < 0.4
		_poe("tufo_%d_%d_%d" % [est, int(fl), r.randi() % (4 if fl else 6)], roundf(p.x), roundf(p.y), Arte.vento)
	var pessoa := _poe("g_t0_f0", -122, -30, null, 8.0)
	anim.append([pessoa, "g_t0_f", [0, 0, 0, 0, 0, 0, 0, 8, 8, 8, 8, 8, 8, 8, 0, 0, 0, 7, 0, 0, 0, 8, 8, 8, 8, 8, 8, 8], 8.0])
	_poe("s_golden_senta", -96, -26)
	var g1 := _poe("b_galinha_0_0", -172, -34)
	anim.append([g1, "b_galinha_0_", [0, 1, 0, 0, 1, 1], 2.4])
	var g2 := _poe("b_galinha_1_0", -148, -16)
	anim.append([g2, "b_galinha_1_", [0, 0, 1, 0, 1, 0], 2.0])
	_poe("s_laranja_dorme", -262, -48)

func _process(dt: float) -> void:
	t += dt
	cena.position = Vector2(floorf(size.x / 2), size.y + 14)
	for a in anim: Arte.poe(a[0], a[1] + str(a[2][int(t * a[3]) % a[2].size()]))
	var k := clampf(t / 0.9, 0, 1)
	var cai := 1.0 - pow(1.0 - k, 3) * cos(k * 9.0)
	nome.visible = mostra_nome
	nome.position = Vector2(floorf(size.x / 2), roundf(lerpf(-80, 68, cai) + sin(t * 1.3) * 1.6))
	queue_redraw()
	frente.queue_redraw()

var _ims := {}
func _im(n: String) -> Texture2D:
	if not _ims.has(n): _ims[n] = load("res://imagens/abertura_%s.png" % n)
	return _ims[n]

func _draw() -> void:
	var o := Vector2(floorf(size.x / 2) - 480, size.y - 480)
	draw_rect(Rect2(Vector2.ZERO, size), Color("3568c8"))
	draw_texture(_im("ceu"), o)
	for q in [[0, 146, 5.0, 0], [1, 182, 7.0, 330], [2, 214, 4.0, 620], [0, 226, 3.0, 800], [2, 134, 6.0, 480], [1, 238, 3.5, 140]]:
		var tx: Texture2D = _im("nuvem%d" % q[0])
		draw_texture(tx, Vector2(roundf(o.x + fmod(q[3] + t * q[2], 1100.0) - 130), o.y + q[1]))
	# passarinhos em bando
	for i in 6:
		var p := Vector2(fmod(t * 22 + 260, size.x + 260) - 130 - (i + 1) / 2 * 13, 150 + (i + 1) / 2 * (7 if i % 2 else -7) + sin(t * 1.4 + i) * 3).round()
		var a := roundf(sin(t * 9 + i * 1.3) * 3)
		draw_line(p, p + Vector2(-5, -a), Color("30406c"), 1.0)
		draw_line(p, p + Vector2(5, -a), Color("30406c"), 1.0)
	draw_texture(_im("morros_%d" % est), o)

func _desenha_frente() -> void:
	var o := Vector2(floorf(size.x / 2), size.y + 14)
	# fumaça da chaminé
	for i in 7:
		var k := fmod(t * 0.22 + i / 7.0, 1.0)
		var p := o + Vector2(-246 + sin(k * 5 + i) * 3 + k * 26, -166 - k * 46)
		frente.draw_circle(p.round(), 2 + k * 6, Color(1, 1, 1, 0.55 * (1 - k)))
	var cores: Array = [[Color("f8a0c8"), Color("ffd0e4"), Color("ffffff")], [Color("fff0a0"), Color("ffe060"), Color("c8f080")], [Color("e87830"), Color("f8b840"), Color("c84828")], [Color.WHITE, Color("e4f2ff"), Color.WHITE]][est]
	for i in (90 if est == 3 else 34):
		var v := 16.0 + i % 7 * 4
		var p := Vector2(fmod(i * 97.3 + t * (6 if est == 3 else 18) + sin(t * 1.1 + i) * 14, size.x + 20) - 10, fmod(i * 61.7 + t * v, size.y + 20) - 10).floor()
		if est == 1:
			p = Vector2(fmod(i * 97.3 + sin(t * 0.5 + i) * 30, size.x), size.y - 20 - i * 37 % 150 + sin(t * 0.9 + i * 2) * 12).floor()
			frente.draw_rect(Rect2(p, Vector2(2, 2)), Color(cores[i % 3], 0.5 + 0.5 * sin(t * 3 + i)))
		else: frente.draw_rect(Rect2(p, Vector2(2 if est == 3 or sin(t * 5 + i) > 0 else 3, 2)), cores[i % 3])
	# borboletas
	if est < 2:
		for i in 3:
			var p := (o + Vector2([-60, 96, -190][i] + sin(t * 0.7 + i * 2) * 34, -70 + sin(t * 1.3 + i) * 14)).round()
			var a := 3 if int(t * 9 + i) % 2 else 1
			var c: Color = [Color("ffe060"), Color("ffffff"), Color("f890c0")][i]
			frente.draw_rect(Rect2(p + Vector2(-a, -2), Vector2(a, 4)), c)
			frente.draw_rect(Rect2(p + Vector2(1, -2), Vector2(a, 4)), c)
			frente.draw_rect(Rect2(p + Vector2(0, -2), Vector2(1, 5)), Color("3a2018"))

const DICAS := [
	"Peixes raros lutam mais, mas valem muito mais. O lendário Boitatá só aparece em noite de chuva.",
	"Na mina, cada zona traz minérios novos: bronze, ferro, prata, ouro e estelar. Diamantes, só do andar 75 para baixo.",
	"Olhe a TV de casa antes de dormir: ela mostra o tempo de amanhã. Se chover, não precisa regar.",
	"Cada estação dura 14 dias. Planta de primavera não cresce no verão.",
	"O Bento, na ferraria, troca minério por ferramentas melhores.",
	"Presentes de que a pessoa gosta aumentam a amizade. Com 6 corações, dá para namorar.",
	"Cozinhe em casa e guarde a comida na geladeira para recuperar energia.",
	"Entre em todas as casas da cidade. Nas lojas, chegue perto da bancada e aperte E.",
	"Com madeira e moedas, sua casa ganha cama de casal, cozinha grande e quarto das crianças."]

func _papel(c: Control, tit: String) -> Font:
	var f: Font = get_parent().theme.default_font
	var s := c.size
	c.draw_rect(Rect2(Vector2(3, 4), s - Vector2(3, 2)), Color(0.1, 0.03, 0.08, 0.3))
	c.draw_rect(Rect2(Vector2(1, 0), s - Vector2(2, 0)), Color("3a1a10"))
	c.draw_rect(Rect2(Vector2(0, 1), s - Vector2(0, 2)), Color("3a1a10"))
	c.draw_rect(Rect2(Vector2(1, 1), s - Vector2(2, 2)), Color("c07c40"))
	c.draw_rect(Rect2(Vector2(3, 3), s - Vector2(6, 6)), Color("5a2a12"))
	c.draw_rect(Rect2(Vector2(4, 4), s - Vector2(8, 8)), Color("fbe4b4"))
	c.draw_rect(Rect2(4, 4, s.x - 8, 15), Color("e8b868"))
	c.draw_string(f, Vector2(9, 16), tit, 0, -1, 14, Color("7a2410"))
	return f

## Quadro da esquerda: a fazenda salva, ou o que espera quem começa.
func quadro_fazenda(salvo) -> Control:
	var c := Control.new()
	c.size = Vector2(200, 82)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func():
		var cor := Color("5a2a12")
		if salvo is Dictionary:
			var f := _papel(c, String(salvo.get("fazenda", "Fazenda de " + String(salvo.nome))))
			c.draw_rect(Rect2(8, 23, 50, 50), Color("5a2a12"))
			c.draw_rect(Rect2(9, 24, 48, 48), Color("9cd8f0"))
			c.draw_texture_rect(Arte.tex("r_t%d" % int(salvo.visual)), Rect2(9, 24, 48, 48), false)
			var l := [["i_g", "%d moedas" % int(salvo.g)], ["i_coracao", "%d amigos" % salvo.amigos.size()], ["i_truta", "%d de %d peixes" % [salvo.get("peixes", {}).size(), Dados.j.peixes.size()]]]
			for i in 3:
				c.draw_texture(Arte.tex(l[i][0]), Vector2(63, 20 + i * 19))
				c.draw_string(f, Vector2(85, 34 + i * 19), l[i][1], 0, -1, 14, cor)
		else:
			var f := _papel(c, "O que espera você")
			var l := [["i_nabo", "%d plantas" % Dados.j.plantas.size()], ["i_dourado", "%d peixes" % Dados.j.peixes.size()], ["i_coracao", "%d moradores" % Dados.j.vila.size()], ["i_ovo", "%d animais" % Dados.j.animais.size()], ["i_diamante", "mina sem fim"], ["i_casa", "cidade"]]
			for i in 6:
				var p := Vector2(7 + i % 2 * 96, 20 + i / 2 * 19)
				c.draw_texture(Arte.tex(l[i][0]), p)
				c.draw_string(f, p + Vector2(20, 14), l[i][1], 0, -1, 14, cor))
	return c

## Quadro da direita: uma dica por vez.
func quadro_dica() -> Control:
	var c := Control.new()
	c.size = Vector2(200, 82)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ini := randi() % DICAS.size()
	c.draw.connect(func():
		var q := t / 9.0
		var f := _papel(c, "Dica")
		var a := clampf(minf(fmod(q, 1.0), 1.0 - fmod(q, 1.0)) * 20.0, 0.0, 1.0)
		c.draw_multiline_string(f, Vector2(9, 32), DICAS[(ini + int(q)) % DICAS.size()], HORIZONTAL_ALIGNMENT_LEFT, 184, 14, 4, Color(Color("5a2a12"), a))
		for i in DICAS.size(): c.draw_rect(Rect2(118 + i * 8, 10, 4, 4), Color("7a2410") if i == (ini + int(q)) % DICAS.size() else Color("c08a48")))
	var tm := Timer.new()
	tm.wait_time = 0.05
	tm.autostart = true
	tm.timeout.connect(c.queue_redraw)
	c.add_child(tm)
	return c

## Faixa de baixo com as teclas.
func faixa_teclas() -> Control:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func():
		var f: Font = get_parent().theme.default_font
		var l := [["W A S D", "andar"], ["Shift", "correr"], ["Clique", "usar"], ["E", "falar e abrir"], ["1 a 0", "trocar item"], ["I", "mochila"], ["Esc", "menu"]]
		var tot := 0.0
		for q in l: tot += f.get_string_size(q[0], 0, -1, 14).x + f.get_string_size(q[1], 0, -1, 14).x + 25
		c.draw_rect(Rect2(0, 0, c.size.x, c.size.y), Color(0.12, 0.05, 0.1, 0.72))
		c.draw_rect(Rect2(0, 0, c.size.x, 1), Color("c07c40"))
		var x := roundf((c.size.x - tot + 10) / 2)
		for q in l:
			var w := f.get_string_size(q[0], 0, -1, 14).x
			c.draw_rect(Rect2(x, 3, w + 8, 15), Color("5a3a2a"))
			c.draw_rect(Rect2(x, 3, w + 8, 13), Color("fff4dc"))
			c.draw_string(f, Vector2(x + 4, 14), q[0], 0, -1, 14, Color("5a2a12"))
			x += w + 12
			c.draw_string(f, Vector2(x, 14), q[1], 0, -1, 14, Color.WHITE)
			x += f.get_string_size(q[1], 0, -1, 14).x + 13)
	return c

## Plaquinha de madeira do menu.
func placa(txt: String, sub: String, icone: String, f: Callable) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(168, 36 if sub != "" else 25)
	b.focus_mode = Control.FOCUS_NONE
	b.set_meta("txt", txt)
	for n in ["normal", "hover", "pressed", "focus", "disabled"]: b.add_theme_stylebox_override(n, StyleBoxEmpty.new())
	b.mouse_entered.connect(func(): Som.toca("menu"))
	b.pressed.connect(func():
		Som.toca("colhe")
		f.call())
	var fonte: Font = get_parent().theme.default_font
	b.draw.connect(func():
		var h: bool = b.is_hovered()
		var w := b.size.x
		var a := b.size.y
		var d := Vector2(0, 1 if b.button_pressed else 0)
		b.draw_rect(Rect2(d + Vector2(2, 3), Vector2(w - 2, a - 2)), Color(0.1, 0.03, 0.08, 0.35))
		b.draw_rect(Rect2(d + Vector2(1, 0), Vector2(w - 2, a - 1)), Color("2c1410"))
		b.draw_rect(Rect2(d + Vector2(0, 1), Vector2(w, a - 3)), Color("2c1410"))
		b.draw_rect(Rect2(d + Vector2(1, 1), Vector2(w - 2, a - 3)), Color("d8924c") if h else Color("b8743c"))
		for i in range(5, int(a) - 4, 5):
			b.draw_rect(Rect2(d + Vector2(5 + i * 7 % 40, i), Vector2(w * 0.42, 1)), Color("e4a868") if h else Color("a8662f"))
			b.draw_rect(Rect2(d + Vector2(w * 0.55 + i * 5 % 24, i + 2), Vector2(w * 0.3, 1)), Color("c8803c") if h else Color("a8662f"))
		b.draw_rect(Rect2(d + Vector2(1, 1), Vector2(w - 2, 2)), Color("ffd898") if h else Color("e8b070"))
		b.draw_rect(Rect2(d + Vector2(1, a - 5), Vector2(w - 2, 3)), Color("7a4422"))
		for x in [4.0, w - 7]: b.draw_rect(Rect2(d + Vector2(x, 5), Vector2(3, 3)), Color("f8d868") if h else Color("5a3424"))
		b.draw_texture(Arte.tex(icone), d + Vector2(12, (a - 2 - Arte.pos[icone][3]) / 2).round())
		var lw := fonte.get_string_size(txt, 0, -1, 14).x
		var p := (d + Vector2((w - lw) / 2 + 8, 16)).round()
		for q in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(1, 1), Vector2(0, 2)]: b.draw_string(fonte, p + q, txt, 0, -1, 14, Color("4a2010"))
		b.draw_string(fonte, p, txt, 0, -1, 14, Color("fff4b0") if h else Color("fff8e4"))
		if sub != "":
			var sw := fonte.get_string_size(sub, 0, -1, 14).x
			b.draw_string(fonte, (d + Vector2((w - sw) / 2 + 8, 29)).round(), sub, 0, -1, 14, Color("4a2010")))
	return b
