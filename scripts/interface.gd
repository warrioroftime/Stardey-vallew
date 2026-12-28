extends CanvasLayer
## Tela: relógio, barras, atalhos, avisos, conversas e todos os menus.

const ESCURO := Color("5a2a12")
const CREME := Color("fbd9a0")
const VERDE := Color("386a1a")
const VERM := Color("b03020")

var mundo
var clima := ""
var raiz: Control
var hud: Control
var barra: Control
var avisos: VBoxContainer
var dica_l: Label
var painel: Control
var painel_nome := ""
var veu: ColorRect
var tema: Theme
var caixa_sb: StyleBoxTexture
var slot_tex: ImageTexture
var t := 0.0
var marcado := -1
var rodape: Label
var minijogo := {}
var virando := false
var aba := ""

# ---------- montagem ----------
func _rec(n: String) -> ImageTexture:
	var p: Array = Arte.pos[n]
	return ImageTexture.create_from_image(Arte.FOLHA.get_image().get_region(Rect2i(p[0], p[1], p[2], p[3])))

func _sb(n: String, borda: float, margem: float) -> StyleBoxTexture:
	var s := StyleBoxTexture.new()
	s.texture = _rec(n)
	s.set_texture_margin_all(borda)
	s.set_content_margin_all(margem)
	return s

func _ready() -> void:
	caixa_sb = _sb("moldura", 6, 10)
	slot_tex = _rec("casa_inv")
	tema = Theme.new()
	tema.default_font = load("res://imagens/letras.fnt")
	tema.default_font_size = 14
	var bt := _sb("botao", 3, 4)
	bt.content_margin_left = 8
	bt.content_margin_right = 8
	bt.content_margin_top = 1
	bt.content_margin_bottom = 2
	var claro := bt.duplicate()
	claro.modulate_color = Color(1.25, 1.25, 1.15)
	var apag := bt.duplicate()
	apag.modulate_color = Color(0.75, 0.68, 0.62)
	tema.set_stylebox("normal", "Button", bt)
	tema.set_stylebox("hover", "Button", claro)
	tema.set_stylebox("pressed", "Button", apag)
	tema.set_stylebox("focus", "Button", claro)
	tema.set_stylebox("disabled", "Button", apag)
	for c in ["font_color", "font_hover_color", "font_focus_color", "font_pressed_color", "font_hover_pressed_color"]:
		tema.set_color(c, "Button", Color.WHITE)
	tema.set_color("font_disabled_color", "Button", Color(1, 1, 1, 0.7))
	tema.set_color("font_color", "Label", ESCURO)
	tema.set_stylebox("panel", "PanelContainer", caixa_sb)
	var le := StyleBoxFlat.new()
	le.bg_color = Color("ffe9bf")
	le.border_color = ESCURO
	le.set_border_width_all(1)
	le.set_content_margin_all(4)
	tema.set_stylebox("normal", "LineEdit", le)
	tema.set_stylebox("focus", "LineEdit", le)
	tema.set_color("font_color", "LineEdit", ESCURO)
	tema.set_color("caret_color", "LineEdit", ESCURO)
	tema.set_color("font_placeholder_color", "LineEdit", Color("a87848"))
	var trilho := _fundo(Color("d8a868"), 4.0)
	trilho.border_color = Color("a8743c")
	trilho.set_border_width_all(1)
	tema.set_stylebox("scroll", "VScrollBar", trilho)
	for q in [["grabber", "a8602c"], ["grabber_highlight", "d07c38"], ["grabber_pressed", "7c4422"]]:
		var g := _fundo(Color(q[1]), 4.0)
		g.border_color = Color("5a2a12")
		g.set_border_width_all(1)
		tema.set_stylebox(q[0], "VScrollBar", g)
	raiz = Control.new()
	raiz.theme = tema
	raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(raiz)
	hud = Control.new()
	hud.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.draw.connect(_desenha_hud)
	raiz.add_child(hud)
	barra = Control.new()
	barra.draw.connect(_desenha_barra)
	barra.gui_input.connect(_clica_barra)
	barra.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
	barra.offset_left = -196
	barra.offset_right = 196
	barra.offset_top = -42
	barra.offset_bottom = -2
	barra_sb = StyleBoxTexture.new()
	barra_sb.texture = Arte.tex("barra_fundo")
	barra_sb.set_texture_margin_all(5)
	hud.add_child(barra)
	mapinha = preload("res://scripts/mapinha.gd").new()
	mapinha.clip_contents = true
	mapinha.ui = self
	mapinha.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(mapinha)
	mapinha.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT)
	mapinha.offset_left = 8
	mapinha.offset_right = 100
	mapinha.offset_top = -66
	mapinha.offset_bottom = -8
	avisos = VBoxContainer.new()
	avisos.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT)
	avisos.grow_vertical = Control.GROW_DIRECTION_BEGIN
	avisos.offset_left = 5
	avisos.offset_bottom = -46
	avisos.mouse_filter = Control.MOUSE_FILTER_IGNORE
	avisos.add_theme_constant_override("separation", 1)
	hud.add_child(avisos)
	dica_l = Label.new()
	dica_l.add_theme_stylebox_override("normal", _fundo(Color(0.16, 0.08, 0.1, 0.78)))
	dica_l.add_theme_color_override("font_color", Color.WHITE)
	hud.add_child(dica_l)
	veu = ColorRect.new()
	veu.color = Color("120a14")
	veu.modulate.a = 0.0
	veu.set_anchors_preset(Control.PRESET_FULL_RECT)
	veu.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(veu)
	hud.visible = false
	Estado.avisou.connect(aviso)
	Estado.subiu.connect(_subiu)
	Estado.cumpriu.connect(func(m): aviso("Meta cumprida! +%d moedas" % int(m.g), "g"))

func _fundo(c: Color, m := 4.0) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = c
	s.content_margin_left = m
	s.content_margin_right = m
	s.set_corner_radius_all(2)
	s.anti_aliasing = false
	return s

func ocupado() -> bool:
	return painel != null or virando or not minijogo.is_empty()

func escurece() -> void:
	var tw := create_tween()
	tw.tween_property(veu, "modulate:a", 1.0, 0.22)
	await tw.finished

func clareia() -> void:
	create_tween().tween_property(veu, "modulate:a", 0.0, 0.3)

# ---------- o que fica na tela ----------
func _txt(p: Vector2, s: String, cor := Color.WHITE, larg := -1.0, al := HORIZONTAL_ALIGNMENT_LEFT) -> void:
	var f := tema.default_font
	hud.draw_string(f, p + Vector2(1, 1), s, al, larg, 14, Color(0.16, 0.08, 0.1, 0.9))
	hud.draw_string(f, p, s, al, larg, 14, cor)

func _desenha_hud() -> void:
	var s := Estado.s
	var w := hud.size.x
	var h := hud.size.y
	if clima != "":
		for i in 90:
			var v := 330.0 if clima == "chuva" else 38.0
			var x := fmod(i * 73.7 + (t * -60.0 if clima == "chuva" else sin(t + i) * 9.0) + 9000.0, w + 20) - 10
			var y := fmod(i * 41.3 + t * (v + i % 7 * 9), h + 20) - 10
			if clima == "chuva":
				hud.draw_line(Vector2(x, y), Vector2(x - 2, y + 8), Color(0.75, 0.87, 1.0, 0.5), 1.0)
				if i % 2 == 0:
					var q := fmod(t * 2.2 + i * 0.37, 1.0)
					var pg := Vector2(fmod(i * 97.3 + floorf(t * 2.2 + i * 0.37) * 53.1, w), fmod(i * 61.7 + floorf(t * 2.2 + i * 0.37) * 37.9, h)).floor()
					hud.draw_rect(Rect2(pg.x - 1 - q * 3, pg.y, 2, 1), Color(0.85, 0.94, 1.0, 0.6 * (1 - q)))
					hud.draw_rect(Rect2(pg.x + 1 + q * 3, pg.y, 2, 1), Color(0.85, 0.94, 1.0, 0.6 * (1 - q)))
					hud.draw_rect(Rect2(pg.x, pg.y - 1 - q * 2, 1, 1), Color(0.85, 0.94, 1.0, 0.6 * (1 - q)))
			else:
				hud.draw_rect(Rect2(floor(x), floor(y), 2, 2), Color(1, 1, 1, 0.8))
	# relógio
	var c := Rect2(w - 136, 4, 132, 66)
	caixa_sb.draw(hud.get_canvas_item(), c)
	var f := tema.default_font
	hud.draw_string(f, c.position + Vector2(9, 18), "%s, dia %d" % [Dados.j.estacoes[Estado.estacao()], Estado.dia_estacao()], 0, -1, 14, ESCURO)
	hud.draw_string(f, c.position + Vector2(9, 33), "%s  %s" % [Estado.hora_txt(), Estado.periodo()] if mundo.mapa != "mina" else "%s · andar %d" % [Estado.hora_txt(), mundo.andar], 0, -1, 14, VERM if s.minuto >= 1440 else ESCURO)
	hud.draw_texture(Arte.item("neve" if clima == "neve" else "chuva" if s.chuva else "sol"), c.position + Vector2(108, 5))
	# o sol e a lua andam pela faixa do dia
	var fx := Rect2(c.position + Vector2(9, 38), Vector2(114, 7))
	hud.draw_rect(fx.grow(1), ESCURO)
	for i in 19:
		var hm := 360.0 + 1200.0 * i / 19.0
		hud.draw_rect(Rect2(fx.position + Vector2(i * 6, 0), Vector2(6, 7)), Color("ffd890").lerp(Color("7cc8f0"), clampf((hm - 360) / 150, 0, 1)).lerp(Color("f08848"), clampf(1.0 - absf(hm - 1090) / 100, 0, 1)) if hm < 1110 else Color("34408c").lerp(Color("161c48"), clampf((hm - 1110) / 300, 0, 1)))
	var mx := fx.position + Vector2(roundf(114 * clampf((s.minuto - 360) / 1200, 0, 1)), 3)
	hud.draw_circle(mx, 5.0, ESCURO)
	hud.draw_circle(mx, 4.0, Color("ffe060") if s.minuto < 1080 else Color("e8ecff"))
	if s.minuto >= 1080: hud.draw_circle(mx + Vector2(1.6, -1), 2.6, Color("8a94c8"))
	hud.draw_texture(Arte.item("g"), c.position + Vector2(6, 45))
	hud.draw_string(f, c.position + Vector2(26, 59), _mil(s.g), 0, -1, 14, ESCURO)
	# moldura do mapinha
	mapinha.mundo = mundo
	mapinha.visible = not mundo.dentro
	if mapinha.visible:
		barra_sb.draw(hud.get_canvas_item(), Rect2(3, h - 71, 102, 68))
	avisos.offset_bottom = -76 if mapinha.visible else -46
	# nível
	_txt(Vector2(w - 116, 84), "Nível %d" % int(s.nv))
	var k := float(s.xp) / Estado.xp_para(int(s.nv)) if s.nv < Dados.j.nv_max else 1.0
	hud.draw_rect(Rect2(w - 66, 76, 62, 7), Color("2a1418"))
	hud.draw_rect(Rect2(w - 65, 77, 60 * clampf(k, 0, 1), 5), Color("f8c428"))
	# meta
	if int(s.meta) < Dados.j.metas.size():
		var m: Dictionary = Dados.j.metas[int(s.meta)]
		var tx: String = m.txt + ("  %d/%d" % [int(s.st.get(m.st, 0)), int(m.n)] if m.n > 1 else "")
		hud.draw_rect(Rect2(4, 4, f.get_string_size(tx, 0, -1, 14).x + 12, 18), Color(0.16, 0.08, 0.1, 0.72))
		hud.draw_rect(Rect2(4, 4, 2, 18), Color("f8c428"))
		hud.draw_string(f, Vector2(11, 18), tx, 0, -1, 14, Color.WHITE)
	# história: o que falta para o próximo capítulo
	var alto := 26 if int(s.meta) < Dados.j.metas.size() else 5
	if not Historia.acabou():
		var hx := Historia.objetivo(mundo)
		var pr := Historia.pronto()
		if pr and _hist_aviso != Historia.n():
			_hist_aviso = Historia.n()
			if Historia.cap().quem != "":
				Som.toca("nivel")
				aviso("A história continua! " + hx, "girassol")
		hud.draw_rect(Rect2(4, alto - 1, f.get_string_size(hx, 0, -1, 14).x + 30, 19), Color("7a4a10d0") if pr else Color(0.16, 0.08, 0.1, 0.72))
		hud.draw_rect(Rect2(4, alto - 1, 2, 19), Color("ffd84c"))
		hud.draw_texture(Arte.tex("i_girassol"), Vector2(8, alto - 1))
		hud.draw_string(f, Vector2(29, alto + 14), hx, 0, -1, 14, Color("ffec90") if pr else Color.WHITE)
		alto += 22
	# isca no anzol, enquanto a vara está na mão
	if Estado.na_mao() == "vara" and minijogo.is_empty():
		var ic: String = s.isca if not Estado.isca().is_empty() else ""
		var tx := "%s: %d" % [Dados.item(ic).nome, Estado.tem(ic)] if ic != "" else "Sem isca"
		var lx := f.get_string_size(tx, 0, -1, 14).x + (30 if ic != "" else 12)
		var o := Vector2(roundf(w / 2 + 194 - lx), h - 62)
		hud.draw_rect(Rect2(o, Vector2(lx, 19)), Color(0.16, 0.08, 0.1, 0.72))
		if ic != "": hud.draw_texture(Arte.item(ic), o + Vector2(3, 0))
		hud.draw_string(f, o + Vector2(24 if ic != "" else 6, 15), tx, 0, -1, 14, Color.WHITE)
	# energia e vida; com comida na mão, a parte que ela devolve fica piscando
	var ganha: float = Estado.ganho(Estado.na_mao()).energia if Estado.na_mao() != "" else 0.0
	_barra_v(w - 16, h - 6, s.energia / Estado.energia_max(), Color("6cc42c") if s.energia > 20 else Color("e8a030"), "E", minf(1.0, (s.energia + ganha) / Estado.energia_max()))
	_coracoes(Vector2(5, alto))
	_cartao_planta()

const FASES := ["Semente", "Broto", "Crescida", "Pronta"]
static func _dias(n: int) -> String: return "1 dia" if n == 1 else "%d dias" % n

## As quatro fases da planta em quadrinhos, com os dias de cada uma. `atual` acende a fase de agora.
func _desenha_fases(ci: CanvasItem, p: Vector2, c: String, atual := -1) -> void:
	var f := tema.default_font
	var ciclo: Array = Estado.ciclo(c)
	for i in 4:
		var r := Rect2(p + Vector2(i * 50, 0), Vector2(40, 42))
		ci.draw_rect(r, Color("e8402e") if i == atual else Color("8a5428"))
		ci.draw_rect(r.grow(-2 if i == atual else -1), Color("fff4d0") if i == atual else Color("e8c48c") if atual > i else Color("f4d8a0"))
		ci.draw_rect(Rect2(r.position + Vector2(4, 34), Vector2(32, 5)), Color("8a5430"))
		ci.draw_rect(Rect2(r.position + Vector2(4, 34), Vector2(32, 1)), Color("a86c3c"))
		var tx := Arte.tex("semeado" if i == 0 else "broto" if i == 1 else "planta_%s_%d" % [c, i])
		var z := tx.get_size()
		ci.draw_texture(tx, (r.position + Vector2(20 - z.x / 2, 38 - z.y)).floor())
		if i < 3: ci.draw_colored_polygon(PackedVector2Array([r.position + Vector2(42, 17), r.position + Vector2(47, 21), r.position + Vector2(42, 25)]), Color("b06c30"))
		var tt: String = _dias(int(ciclo[i])) if i < 3 else "Pronta"
		if i < 3 and int(ciclo[i]) == 0: tt = "-"
		ci.draw_string(f, Vector2(r.get_center().x - f.get_string_size(tt, 0, -1, 14).x / 2, r.end.y + 12).round(), tt, 0, -1, 14, VERM if i == atual else ESCURO)

## Quadro que aparece sobre a planta apontada: fase, dias de cada ciclo, quanto falta e se já foi regada.
func _cartao_planta() -> void:
	var k: String = mundo.planta_vista()
	if k == "": return
	var so: Dictionary = Estado.s.solo[k]
	var p: Dictionary = Dados.j.plantas[so.c]
	var f := tema.default_font
	var falta := maxi(0, int(p.dias) - int(so.f))
	var l := []
	if falta == 0: l.append(["Pronta para colher!", VERDE])
	else:
		l.append([("Falta " if falta == 1 else "Faltam ") + _dias(falta) + " para colher", ESCURO])
		l.append(["Regada hoje" if so.a or Estado.s.chuva else "Precisa de água hoje para crescer", Color("2468b0") if so.a or Estado.s.chuva else VERM])
		var resta := int(Dados.j.dias_estacao) - Estado.dia_estacao()
		if int(p.est) >= 0 and falta > resta and not Estado.sala("mural"): l.append(["A estação acaba antes!", VERM])
	if int(p.rebrota) > 0: l.append(["Depois dá de novo a cada " + _dias(int(p.rebrota)), Color("96602c")])
	var tam := Vector2(206, 86 + l.size() * 14)
	var pe: Vector2 = mundo.get_canvas_transform() * (Vector2(Estado.bloco(k)) * 16 + Vector2(8, 0))
	var topo := pe.y - tam.y - 44
	if topo < 4: topo = pe.y + 34
	var o := Vector2(clampf(pe.x - tam.x / 2, 4, hud.size.x - tam.x - 22), clampf(topo, 4, hud.size.y - tam.y - 48)).round()
	hud.draw_rect(Rect2(o + Vector2(2, 3), tam), Color(0.1, 0.04, 0.04, 0.35))
	caixa_sb.draw(hud.get_canvas_item(), Rect2(o, tam))
	hud.draw_string(f, o + Vector2(9, 17), "%s · %s" % [Dados.item(so.c).nome, FASES[Estado.fase(so)]], 0, -1, 14, VERM)
	_desenha_fases(hud, o + Vector2(8, 21), so.c, Estado.fase(so))
	for i in l.size(): hud.draw_string(f, o + Vector2(9, 91 + i * 14), l[i][0], 0, -1, 14, l[i][1])

var vida_ant := 100.0
var tremor := 0.0
## A vida em corações: cada um vale uns 20 pontos, e aparece também pela metade.
func _coracoes(p: Vector2) -> void:
	var v: float = Estado.s.vida
	if v < vida_ant - 0.5: tremor = 0.5
	vida_ant = v
	tremor = maxf(0.0, tremor - get_process_delta_time())
	var n := int(roundf(Estado.vida_max() / 20.0))
	var meios := clampi(ceili(v / Estado.vida_max() * n * 2.0), 0, n * 2)
	for i in n:
		var q := p + Vector2(i % 10 * 14, i / 10 * 13)
		if tremor > 0.0: q += Vector2(roundf(sin(t * 60.0 + i) * 2), roundf(cos(t * 47.0 + i * 2)))
		elif meios <= 3: q.y += roundf(sin(t * 9.0 + i)) # quase sem vida: os corações pulam
		hud.draw_texture(Arte.tex("vida_%d" % clampi(meios - i * 2, 0, 2)), q)

func _barra_v(x: float, y: float, k: float, cor: Color, l: String, vai := 0.0) -> void:
	hud.draw_rect(Rect2(x - 1, y - 71, 13, 72), ESCURO)
	hud.draw_rect(Rect2(x, y - 70, 11, 70), Color("e8a04c"))
	hud.draw_rect(Rect2(x + 2, y - 68, 7, 66), Color("3a1c14"))
	var a := roundf(66 * clampf(k, 0, 1))
	if vai > k:
		var b := roundf(66 * clampf(vai, 0, 1))
		hud.draw_rect(Rect2(x + 2, y - 2 - b, 7, b), Color(1.0, 0.95, 0.5, 0.55 + sin(t * 6.0) * 0.3))
	hud.draw_rect(Rect2(x + 2, y - 2 - a, 7, a), cor)
	_txt(Vector2(x + 2, y - 73), l)

func _mil(n) -> String:
	var s := str(int(n))
	var r := ""
	while s.length() > 3:
		r = "." + s.right(3) + r
		s = s.left(s.length() - 3)
	return s + r

func _slot(c: CanvasItem, p: Vector2, i, sel: bool) -> void:
	c.draw_texture(slot_tex, p)
	if sel:
		c.draw_rect(Rect2(p + Vector2(1, 1), Vector2(22, 22)), Color("e8402e"), false, 2.0)
	if i == null: return
	c.draw_texture(Arte.item(i.id), p + Vector2(3, 3))
	var f := tema.default_font
	if i.id == "regador":
		var k: float = clampf(Estado.s.agua / (40.0 + int(Estado.s.ferr.regador) * 20.0), 0, 1)
		c.draw_rect(Rect2(p + Vector2(4, 20), Vector2(16, 2)), Color("3a1c14"))
		c.draw_rect(Rect2(p + Vector2(4, 20), Vector2(16 * k, 2)), Color("4aa8f0"))
	if int(i.n) > 1:
		var n := str(int(i.n))
		var l := f.get_string_size(n, 0, -1, 14).x
		for o in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
			c.draw_string(f, p + Vector2(23 - l, 23) + o, n, 0, -1, 14, Color("3a1c14"))
		c.draw_string(f, p + Vector2(23 - l, 23), n, 0, -1, 14, Color.WHITE)

const LADO := 32
func _desenha_barra() -> void:
	# o desenho do item cresce só em passos inteiros de pixel da tela, para nunca borrar
	var tela := maxf(1.0, roundf(get_viewport().get_screen_transform().get_scale().x))
	var esc := maxf(1.0, floorf(tela * 1.5) / tela)
	barra_sb.draw(barra.get_canvas_item(), Rect2(0, 0, LADO * 12 + 8, 40))
	var f := tema.default_font
	for k in 12:
		var sel := k == int(Estado.s.sel)
		var p := Vector2(5 + k * LADO, 5 - (3 if sel else 0))
		if sel: barra.draw_rect(Rect2(p + Vector2(1, 3), Vector2(29, 30)), Color(0.15, 0.04, 0.02, 0.55))
		barra.draw_texture(Arte.tex("espaco_%d" % int(sel)), p)
		if k < 10: barra.draw_string(f, p + Vector2(4, 13), str((k + 1) % 10), 0, -1, 14, Color(0.48, 0.24, 0.1, 0.75))
		var i = Estado.s.inv[k]
		if i != null:
			var tx := Arte.item(i.id)
			var lado := tx.get_size() * esc
			var o := (p + (Vector2(30, 30) - lado) / 2).round()
			barra.draw_texture_rect(tx, Rect2(o + Vector2(1, 2), lado), false, Color(0.25, 0.1, 0.05, 0.35))
			barra.draw_texture_rect(tx, Rect2(o, lado), false)
			if i.id == "regador":
				var a: float = clampf(Estado.s.agua / (40.0 + int(Estado.s.ferr.regador) * 20.0), 0, 1)
				barra.draw_rect(Rect2(p + Vector2(4, 24), Vector2(22, 4)), Color("2a1418"))
				barra.draw_rect(Rect2(p + Vector2(5, 25), Vector2(roundf(20 * a), 2)), Color("4ab4ff"))
			if int(i.n) > 1:
				var n := str(int(i.n))
				var q := p + Vector2(29 - f.get_string_size(n, 0, -1, 14).x, 29)
				for d in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1), Vector2(1, 1), Vector2(-1, 1), Vector2(1, -1), Vector2(-1, -1)]: barra.draw_string(f, q + d, n, 0, -1, 14, Color("2a1418"))
				barra.draw_string(f, q, n, 0, -1, 14, Color.WHITE)
	# nome do item escolhido, por um instante depois de trocar
	var it = Estado.s.inv[int(Estado.s.sel)]
	var id: String = it.id if it != null else ""
	if id != nome_ant:
		nome_ant = id
		nome_t = 2.0
	nome_t -= get_process_delta_time()
	if id != "" and nome_t > 0.0 and not dica_l.visible:
		var tx: String = Dados.item(id).nome
		var gn: Dictionary = Estado.ganho(id)
		if gn.energia > 0: tx += "   +%d energia   +%d vida" % [gn.energia, gn.vida]
		var w := f.get_string_size(tx, 0, -1, 14).x
		var c := Vector2(clampf(20 + int(Estado.s.sel) * LADO, w / 2 + 6, LADO * 12 + 2 - w / 2), -8)
		barra.draw_rect(Rect2(c + Vector2(-w / 2 - 5, -12), Vector2(w + 10, 17)).abs(), Color(0.16, 0.08, 0.1, 0.8 * minf(1.0, nome_t * 2)))
		barra.draw_string(f, (c + Vector2(-w / 2, 1)).round(), tx, 0, -1, 14, Color(1, 1, 1, minf(1.0, nome_t * 2)))
var nome_ant := ""
var nome_t := 0.0
var barra_sb: StyleBoxTexture
var mapinha: Control

func _clica_barra(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT and not ocupado():
		_escolhe(clampi(int((ev.position.x - 4) / LADO), 0, 11))

func _escolhe(k: int) -> void:
	Estado.s.sel = posmod(k, 12)
	var i = Estado.s.inv[Estado.s.sel]
	if i != null: aviso(Dados.item(i.id).nome, i.id, true)

func _process(dt: float) -> void:
	t += dt
	if hud.visible:
		hud.queue_redraw()
		barra.queue_redraw()
	if painel != null: dica("")
	if abertura and painel == null and not mundo.jogando: titulo()
	if not minijogo.is_empty(): _minijogo(dt)

func dica(s: String) -> void:
	dica_l.visible = s != ""
	if s == "": return
	dica_l.text = "[E] " + s
	dica_l.reset_size()
	dica_l.position = Vector2(roundf((hud.size.x - dica_l.size.x) / 2), hud.size.y - 64)

var _ult: Control
func aviso(txt: String, icone := "", troca := false) -> void:
	if not mundo.jogando: return
	if troca and is_instance_valid(_ult): _ult.free()
	for a in avisos.get_children():
		if a.get_meta("t", "") == txt: a.free()
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _fundo(Color(0.16, 0.08, 0.1, 0.78), 5))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.set_meta("t", txt)
	p.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	var l := HBoxContainer.new()
	p.add_child(l)
	if icone != "": l.add_child(_ic("i_" + icone))
	var r := _lab(txt, Color.WHITE)
	l.add_child(r)
	avisos.add_child(p)
	if troca: _ult = p
	while avisos.get_child_count() > 5: avisos.get_child(0).free()
	var tw := p.create_tween()
	tw.tween_interval(1.2 if troca else 3.2)
	tw.tween_property(p, "modulate:a", 0.0, 0.4)
	tw.tween_callback(p.queue_free)

func _input(ev: InputEvent) -> void:
	if not mundo or not mundo.jogando or virando: return
	if not minijogo.is_empty(): return
	if ev.is_action_pressed("voltar") or (painel != null and ev.is_action_pressed("mochila")):
		get_viewport().set_input_as_handled()
		if painel != null:
			if painel_nome == "cena": _cena_pula()
			elif painel_nome != "dia": fecha()
		else: abre("menu" if ev.is_action_pressed("voltar") else "mochila")
		return
	if painel != null:
		if painel_nome == "cena" and not (ev is InputEventMouseButton) and (ev.is_action_pressed("interagir") or ev.is_action_pressed("usar")):
			get_viewport().set_input_as_handled()
			_cena_segue()
			return
		if painel_nome == "fala" and ev.is_action_pressed("interagir") and not (ev is InputEventMouseButton):
			get_viewport().set_input_as_handled()
			fecha()
		return
	if ev.is_action_pressed("mochila"): abre("mochila")
	elif ev.is_action_pressed("mapa"): abre("mapa")
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		var k := [KEY_1, KEY_2, KEY_3, KEY_4, KEY_5, KEY_6, KEY_7, KEY_8, KEY_9, KEY_0, KEY_MINUS, KEY_EQUAL].find(ev.physical_keycode)
		if k >= 0: _escolhe(k)
		if ev.physical_keycode == KEY_F11: _tela_cheia()
	elif ev is InputEventMouseButton and ev.pressed:
		if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN: _escolhe(int(Estado.s.sel) + 1)
		if ev.button_index == MOUSE_BUTTON_WHEEL_UP: _escolhe(int(Estado.s.sel) - 1)
	elif ev is InputEventJoypadButton and ev.pressed:
		if ev.button_index == JOY_BUTTON_RIGHT_SHOULDER: _escolhe(int(Estado.s.sel) + 1)
		if ev.button_index == JOY_BUTTON_LEFT_SHOULDER: _escolhe(int(Estado.s.sel) - 1)

func _tela_cheia() -> void:
	var c := DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN
	DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if c else DisplayServer.WINDOW_MODE_FULLSCREEN)

# ---------- peças dos menus ----------
func _lab(s: String, cor := ESCURO, larg := 0.0) -> Label:
	var l := Label.new()
	l.text = s
	l.add_theme_color_override("font_color", cor)
	l.add_theme_constant_override("line_spacing", -2)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if larg > 0.0:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = larg
	return l

func _ic(n: String, lado := 18.0) -> TextureRect:
	var r := TextureRect.new()
	# peixes e varas da folha têm desenho maior para as telas
	var g := "f_" + n.trim_prefix("i_")
	r.texture = Arte.tex(g if n.begins_with("i_") and lado > 18.0 and Arte.existe(g) and Arte.pos[g][2] == 40 else n)
	r.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	r.custom_minimum_size = Vector2(lado, lado)
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r

func _bt(s: String, f: Callable, ok := true) -> Button:
	var b := Button.new()
	b.text = s
	b.disabled = not ok
	b.focus_mode = Control.FOCUS_NONE
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	b.pressed.connect(func():
		Som.toca("menu")
		f.call())
	return b

func fecha() -> void:
	if painel != null:
		painel.queue_free()
		painel = null
	painel_nome = ""
	marcado = -1
	rodape = null

func _janela(titulo_: String, larg: float, alt := 0.0, x := true) -> VBoxContainer:
	var nome := painel_nome
	var rola := 0
	if painel != null and painel.has_meta("rola") and painel.get_meta("nome") == nome + aba:
		rola = painel.get_meta("rola").scroll_vertical
	fecha()
	painel_nome = nome
	painel = Control.new()
	painel.set_anchors_preset(Control.PRESET_FULL_RECT)
	painel.set_meta("nome", nome + aba)
	raiz.add_child(painel)
	var fundo := ColorRect.new()
	fundo.color = Color(0.07, 0.03, 0.08, 0.5)
	fundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	painel.add_child(fundo)
	var cc := CenterContainer.new()
	cc.set_anchors_preset(Control.PRESET_FULL_RECT)
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	painel.add_child(cc)
	var p := PanelContainer.new()
	p.custom_minimum_size.x = larg
	cc.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 4)
	p.add_child(v)
	if titulo_ != "":
		var h := HBoxContainer.new()
		var l := _lab(titulo_, VERM)
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(l)
		if x: h.add_child(_bt("X", fecha))
		v.add_child(h)
	if alt <= 0.0: return v
	var s := ScrollContainer.new()
	s.custom_minimum_size = Vector2(larg - 20, alt)
	s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	v.add_child(s)
	var d := VBoxContainer.new()
	d.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	d.add_theme_constant_override("separation", 3)
	s.add_child(d)
	painel.set_meta("rola", s)
	if rola > 0:
		(func(): if is_instance_valid(s): s.scroll_vertical = rola).call_deferred()
	d.set_meta("fora", v)
	d.set_meta("cartao", true)
	return d

func _abas(v: VBoxContainer, l: Array) -> void:
	var h := HBoxContainer.new()
	var loja: Container = v.get_meta("abas") if v.has_meta("abas") else null
	for q in l:
		var b := _bt(q[1], func():
			aba = q[0]
			abre(painel_nome, false))
		var eu: bool = aba == q[0]
		if loja:   # aba de papel, encostada na folha quando é a escolhida
			if q.size() > 2:
				b.icon = Arte.tex(q[2])
				b.add_theme_constant_override("h_separation", 3)
			for n in ["normal", "hover", "pressed", "focus", "disabled"]:
				var sb := _fundo(Color("fbe4b4") if eu else Color("d8a468") if n == "hover" else Color("c08a50"), 6.0)
				sb.border_color = Color("4a2010")
				sb.set_border_width_all(1)
				sb.border_width_bottom = 0
				sb.set_corner_radius_all(0)
				sb.corner_radius_top_left = 4
				sb.corner_radius_top_right = 4
				sb.content_margin_top = 2 if eu else 1
				sb.content_margin_bottom = 3 if eu else 0
				b.add_theme_stylebox_override(n, sb)
			for n in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color", "font_hover_pressed_color"]: b.add_theme_color_override(n, VERM if eu else Color("fff4d8"))
			b.size_flags_vertical = Control.SIZE_SHRINK_END
		elif eu: b.modulate = Color(1.0, 0.85, 0.45)
		h.add_child(b)
	if loja:
		h.add_theme_constant_override("separation", 2)
		h.size_flags_vertical = Control.SIZE_SHRINK_END
		loja.add_child(h)
		return
	var fora: VBoxContainer = v.get_meta("fora", v)
	fora.add_child(h)
	fora.move_child(h, 1)

## O que o vendedor diz enquanto você olha. Muda a cada dia.
const FALA_LOJA := {
	"armazem": ["Semente boa é semente da estação.", "Plantou hoje, colhe sorrindo.", "Se faltar troco, dou em semente."], "padaria": ["Saiu agora do forno!", "Pão quente não espera ninguém.", "Leva um pro caminho."],
	"marcenaria": ["Madeira boa dura mais que a gente.", "Sua casa merece um quarto novo.", "Meço duas vezes, corto uma."], "peixaria": ["Pago melhor que a caixa, pode conferir.", "Peixe fresco, conversa curta.", "O que o rio trouxe hoje?"],
	"agro": ["Bicho feliz dá mais leite.", "Trata bem que ele te trata bem.", "Já escolheu o nome dele?"], "ferraria": ["Traz o minério que eu faço o resto.", "Ferramenta boa, braço descansado.", "Cuidado, está quente."],
	"bar": ["Senta, que a brisa é de graça.", "Hoje tem limonada gelada.", "A vitrola é por conta da casa."], "floricultura": ["Flor é conversa sem palavra.", "Cheira essa aqui!", "Pra quem vai o buquê?"],
	"supermercado": ["As prateleiras mudam todo dia.", "Olha a oferta de hoje!", "Amanhã já é outra coisa."], "casa_pesca": ["Vara boa alcança peixe caro.", "Cada peixe tem a sua isca.", "Hoje o mar está para peixe."],
	"taberna": ["Comida quente segura o dia.", "O prato da noite está cheiroso.", "Prova e depois me conta."], "clinica": ["Vamos ver como você está.", "Descansar também é trabalho.", "Beba água!"],
	"museu": ["Cada peça conta uma história.", "Achou algo antigo? Me mostra.", "Com cuidado, por favor."], "sorveteria": ["Um para agora, outro para depois?", "Derrete rápido, hein!", "Coco é o mais pedido."]}
const TOLDO := {"casa_pesca": "2c78c0", "peixaria": "2c78c0", "bar": "8c4cc0", "floricultura": "e0589c", "supermercado": "3c9c48", "armazem": "3c9c48", "agro": "3c9c48", "ferraria": "5c6478", "museu": "5c6478", "clinica": "30a4a0", "sorveteria": "f088b0", "padaria": "e08830", "marcenaria": "b06830"}

## Tela de compra: toldo e placa em cima, vendedor e seu dinheiro à esquerda, produtos em cartões à direita.
func _balcao(titulo_: String, casa: String) -> VBoxContainer:
	var nome := painel_nome
	var rola := 0
	if painel != null and painel.has_meta("rola") and painel.get_meta("nome") == nome + aba: rola = painel.get_meta("rola").scroll_vertical
	fecha()
	painel_nome = nome
	painel = Control.new()
	painel.set_anchors_preset(Control.PRESET_FULL_RECT)
	painel.set_meta("nome", nome + aba)
	raiz.add_child(painel)
	var fundo := ColorRect.new()
	fundo.color = Color(0.07, 0.03, 0.08, 0.6)
	fundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	painel.add_child(fundo)
	var q := Control.new()
	q.size = Vector2(604, 340)
	painel.add_child(q)
	q.set_anchors_and_offsets_preset(Control.PRESET_CENTER, Control.PRESET_MODE_KEEP_SIZE)
	q.position = q.position.round()
	var f := tema.default_font
	var cor := Color(TOLDO.get(casa, "d83c40"))
	var dono: String = Cidade.DONO.get(casa, "")
	var falas: Array = FALA_LOJA.get(casa, [""])
	var fala: String = falas[int(Estado.s.dia) % falas.size()]
	q.draw.connect(func():
		var z := q.size
		q.draw_rect(Rect2(8, 26, z.x - 10, z.y - 22), Color(0.1, 0.03, 0.08, 0.4))
		q.draw_rect(Rect2(4, 20, z.x - 8, z.y - 20), Color("3a1a10"))
		q.draw_rect(Rect2(6, 22, z.x - 12, z.y - 24), Color("a8662f"))
		for y in range(22, int(z.y) - 4, 12):   # tábuas
			q.draw_rect(Rect2(6, y, z.x - 12, 1), Color("7c4422"))
			q.draw_rect(Rect2(6, y + 1, z.x - 12, 1), Color("c8864c"))
			for i in 7: q.draw_rect(Rect2(10 + (i * 89 + y * 7) % 560, y + 4 + i % 3 * 2, 14 + i * 5, 1), Color("935626"))
		for x in [6.0, z.x - 12]: q.draw_rect(Rect2(x, 22, 6, z.y - 24), Color("8a5028"))
		q.draw_rect(Rect2(6, z.y - 6, z.x - 12, 4), Color("6c3a1c"))
		# vendedor
		q.draw_rect(Rect2(17, 52, 116, 116), Color("4a2010"))
		q.draw_rect(Rect2(18, 53, 114, 114), Color("f0b860"))
		q.draw_rect(Rect2(20, 55, 110, 110), Color("8a5028"))
		q.draw_rect(Rect2(22, 57, 106, 106), Color("f4dcb0"))
		var t := Arte.tex("r_v" + dono if dono != "" else "i_sorvete")
		var tz := t.get_size() * (1.0 if dono != "" else 4.0)
		q.draw_texture_rect(t, Rect2((Vector2(75, 110) - tz / 2).round(), tz), false)
		var quem: String = Dados.j.vila[dono].nome if dono != "" else "Sorvetes"
		var tw := f.get_string_size(quem, 0, -1, 14).x
		q.draw_rect(Rect2(roundf(75 - tw / 2) - 9, 158, tw + 18, 18), Color("4a2010"))
		q.draw_rect(Rect2(roundf(75 - tw / 2) - 8, 159, tw + 16, 16), cor)
		q.draw_rect(Rect2(roundf(75 - tw / 2) - 8, 159, tw + 16, 1), cor.lightened(0.4))
		q.draw_string(f, Vector2(roundf(75 - tw / 2) + 1, 173), quem, 0, -1, 14, cor.darkened(0.55))
		q.draw_string(f, Vector2(roundf(75 - tw / 2), 172), quem, 0, -1, 14, Color.WHITE)
		# balão da fala
		q.draw_rect(Rect2(14, 187, 122, 90), Color("4a2010"))
		q.draw_rect(Rect2(15, 188, 120, 88), Color("fff4d8"))
		q.draw_rect(Rect2(15, 274, 120, 2), Color("e4c894"))
		q.draw_colored_polygon(PackedVector2Array([Vector2(66, 188), Vector2(75, 178), Vector2(84, 188)]), Color("fff4d8"))
		# dinheiro
		q.draw_rect(Rect2(14, 286, 122, 40), Color("4a2010"))
		q.draw_rect(Rect2(15, 287, 120, 38), Color("5c2c14"))
		q.draw_rect(Rect2(15, 287, 120, 1), Color("8a4c26"))
		q.draw_string(f, Vector2(22, 301), "Seu dinheiro", 0, -1, 14, Color("e8b878"))
		q.draw_texture(Arte.tex("i_g"), Vector2(20, 304))
		q.draw_string(f, Vector2(42, 318), _mil(Estado.s.g), 0, -1, 14, Color("ffe060"))
		# folha dos produtos
		q.draw_rect(Rect2(146, 66, 444, 262), Color("4a2010"))
		q.draw_rect(Rect2(147, 67, 442, 260), Color("fbe4b4"))
		q.draw_rect(Rect2(147, 325, 442, 2), Color("dcb478"))
		# toldo
		var n := 25
		var l := z.x / n
		for i in n:
			var c := cor if i % 2 == 0 else Color("fff4e0")
			var x := roundf(i * l)
			var w := roundf((i + 1) * l) - x
			q.draw_rect(Rect2(x, 8, w, 24), Color("3a1a10"))
			q.draw_rect(Rect2(x + 1, 32, w - 2, 3), Color("3a1a10"))
			q.draw_rect(Rect2(x + 1, 9, w - 1, 22), c)
			q.draw_rect(Rect2(x + 2, 31, w - 4, 2), c)
			q.draw_rect(Rect2(x + 1, 9, w - 1, 3), c.lightened(0.35))
			q.draw_rect(Rect2(x + 1, 25, w - 1, 6), c.darkened(0.14))
			q.draw_rect(Rect2(x + 3, 31, w - 6, 1), c.darkened(0.14))
		q.draw_rect(Rect2(6, 36, z.x - 12, 3), Color(0.15, 0.05, 0.05, 0.35))
		# placa
		var pw := f.get_string_size(titulo_, 0, -1, 14).x
		var cx := roundf(z.x / 2)
		for d in [-1, 1]: q.draw_rect(Rect2(cx + d * (pw / 2 + 4) - 1, 0, 2, 6), Color("3a1a10"))
		q.draw_rect(Rect2(cx - pw / 2 - 20, 4, pw + 40, 28), Color("3a1a10"))
		q.draw_rect(Rect2(cx - pw / 2 - 18, 6, pw + 36, 24), Color("c8803c"))
		q.draw_rect(Rect2(cx - pw / 2 - 18, 6, pw + 36, 2), Color("ffd090"))
		q.draw_rect(Rect2(cx - pw / 2 - 18, 27, pw + 36, 3), Color("8a4c22"))
		for d in [cx - pw / 2 - 15, cx + pw / 2 + 12]: q.draw_rect(Rect2(d, 16, 3, 3), Color("ffe060"))
		for d in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(1, 1)]: q.draw_string(f, Vector2(roundf(cx - pw / 2), 22) + d, titulo_, 0, -1, 14, Color("4a2010"))
		q.draw_string(f, Vector2(roundf(cx - pw / 2), 22), titulo_, 0, -1, 14, Color("fff8e4")))
	var fl := _lab(fala, ESCURO, 108)
	fl.position = Vector2(21, 192)
	fl.size = Vector2(108, 80)
	fl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	fl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	q.add_child(fl)
	var xis := _bt("X", fecha)
	q.add_child(xis)
	xis.position = Vector2(566, 42)
	var abas := HBoxContainer.new()
	abas.position = Vector2(152, 42)
	abas.size = Vector2(404, 26)
	q.add_child(abas)
	var s := ScrollContainer.new()
	s.position = Vector2(152, 72)
	s.size = Vector2(434, 250)
	s.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	q.add_child(s)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 4)
	s.add_child(v)
	painel.set_meta("rola", s)
	if rola > 0: (func(): if is_instance_valid(s): s.scroll_vertical = rola).call_deferred()
	v.set_meta("abas", abas)
	v.set_meta("fora", v)
	v.set_meta("cartao", true)
	return v

## Desenho no maior tamanho exato que cabe, para o ponto sair sempre quadrado.
func _ic_exato(n: String, cabe: float) -> TextureRect:
	var r := _ic(n, cabe)
	var z := r.texture.get_size()
	var k := floorf(cabe * 2.0 / maxf(z.x, z.y)) / 2.0
	if k >= 0.5:
		r.custom_minimum_size = z * k
		r.stretch_mode = TextureRect.STRETCH_SCALE
	return r

func _etiqueta(s: String, c: Color) -> PanelContainer:
	var p := PanelContainer.new()
	var sb := _fundo(c, 5.0)
	sb.border_color = c.darkened(0.45)
	sb.set_border_width_all(1)
	p.add_theme_stylebox_override("panel", sb)
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	p.size_flags_horizontal = Control.SIZE_SHRINK_END
	p.add_child(_lab(s, Color.WHITE))
	return p

const SELOS := {"É a sua": ["Sua", "3c8c34"], "No máximo": ["Máximo", "c08018"], "Doada": ["Doada", "3c8c34"], "Mora na sua": ["Sua", "3c8c34"]}

## Linha com desenho, nome, detalhe, custo e botão. Devolve onde ficam os botões.
func _linha(v: Control, ic: String, nome: String, sub: String, custo: Dictionary, bt: String, ok: bool, f: Callable) -> Container:
	var h := HBoxContainer.new()
	var bts := HBoxContainer.new()
	bts.add_theme_constant_override("separation", 3)
	bts.size_flags_horizontal = Control.SIZE_SHRINK_END
	var c := VBoxContainer.new()
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.add_theme_constant_override("separation", -3)
	if not v.get_meta("cartao", false):
		h.add_child(_ic(ic, 30))
		c.add_child(_lab(nome))
		if sub != "":
			var s := _lab(sub, Color("96602c"), 60)
			s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			c.add_child(s)
		if not custo.is_empty(): c.add_child(_custo(custo))
		h.add_child(c)
		if bt != "": bts.add_child(_bt(bt, f, ok))
		bts.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		h.add_child(bts)
		v.add_child(h)
		return bts
	var trava := bt == "" and sub.contains("nível") and sub.contains("Libera")
	var selo := []
	for k in SELOS:
		if bt == "" and sub.contains(k): selo = SELOS[k]
	if trava:
		var n := sub.get_slice("nível ", 1)
		sub = sub.get_slice("Libera", 0).strip_edges()
		selo = ["Nível " + n, "8a5a48"]
	var oferta := sub.begins_with("OFERTA DO DIA! ")
	if oferta: sub = sub.trim_prefix("OFERTA DO DIA! ")
	var cx := PanelContainer.new()
	var cores := [Color("e8cc9c"), Color("e8cc9c")] if trava else [Color("fff0cc"), Color("fffae6")]
	var sbs := []
	for k in 2:
		var sb := _fundo(cores[k], 4.0)
		sb.content_margin_top = 4
		sb.content_margin_bottom = 5
		sb.border_color = Color("c89458") if k == 0 or trava else Color("f0a030")
		sb.set_border_width_all(1)
		sb.border_width_bottom = 2
		sb.set_corner_radius_all(3)
		sbs.append(sb)
	cx.add_theme_stylebox_override("panel", sbs[0])
	cx.mouse_filter = Control.MOUSE_FILTER_PASS
	cx.mouse_entered.connect(func(): cx.add_theme_stylebox_override("panel", sbs[1]))
	cx.mouse_exited.connect(func(): cx.add_theme_stylebox_override("panel", sbs[0]))
	h.add_theme_constant_override("separation", 7)
	var vao := PanelContainer.new()   # vitrine do produto
	var vs := _fundo(Color("c8a070") if trava else Color("f4cc8c"), 2.0)
	vs.border_color = Color("8a5428")
	vs.set_border_width_all(1)
	vs.border_width_top = 2
	vs.content_margin_top = 2
	vs.content_margin_bottom = 2
	vao.add_theme_stylebox_override("panel", vs)
	vao.custom_minimum_size = Vector2(46, 46)
	vao.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	vao.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var im := CenterContainer.new()
	im.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var fig := _ic_exato(ic, 40)
	if trava: fig.modulate = Color(0.25, 0.16, 0.14, 0.75)
	im.add_child(fig)
	vao.add_child(im)
	h.add_child(vao)
	c.alignment = BoxContainer.ALIGNMENT_CENTER
	c.add_child(_lab(nome, Color("8a5a48") if trava else VERM))
	if sub != "":
		var s := _lab(sub, Color("7a4a24"), 60)
		s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		c.add_child(s)
	_extra_item(c, ic.trim_prefix("i_"), trava)
	h.add_child(c)
	var lado := VBoxContainer.new()
	lado.alignment = BoxContainer.ALIGNMENT_CENTER
	lado.add_theme_constant_override("separation", 3)
	if oferta: lado.add_child(_etiqueta("Oferta!", Color("d83c40")))
	if custo.size() == 1 and custo.has("g"):   # etiqueta de preço
		var tem: bool = Estado.s.g >= custo.g
		var e := _etiqueta("", Color("5c2c14") if tem else Color("8c2c28"))
		var pr := HBoxContainer.new()
		pr.add_theme_constant_override("separation", 2)
		pr.add_child(_ic("i_g"))
		pr.add_child(_lab(_mil(custo.g), Color("ffe060") if tem else Color("ffc0b0")))
		e.get_child(0).free()
		e.add_child(pr)
		lado.add_child(e)
	elif not custo.is_empty(): c.add_child(_custo(custo))
	if not selo.is_empty(): lado.add_child(_etiqueta(selo[0], Color(selo[1])))
	if bt != "": bts.add_child(_bt(bt, f, ok))
	lado.add_child(bts)
	h.add_child(lado)
	cx.add_child(h)
	v.add_child(cx)
	return bts

## No cartão: comida mostra o que devolve; semente e planta mostram os dias de cada fase.
func _extra_item(c: Control, id: String, trava: bool) -> void:
	if trava or not Dados.j.itens.has(id): return
	var d := Dados.item(id)
	var pl: String = d.planta if d.get("cat", "") == "semente" else id if painel_nome == "plantas" and Dados.j.plantas.has(id) else ""
	if pl != "":
		var q := Control.new()
		q.custom_minimum_size = Vector2(196, 58)
		q.mouse_filter = Control.MOUSE_FILTER_IGNORE
		q.draw.connect(func(): _desenha_fases(q, Vector2(0, 2), pl))
		c.add_child(q)
	elif d.has("energia"):
		var g := Estado.ganho(id)
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 3)
		for q in [["i_energia", "+%d energia" % g.energia, VERDE], ["vida_2", "+%d vida" % g.vida, VERM]]:
			h.add_child(_ic_exato(q[0], 18))
			h.add_child(_lab(q[1] + "  ", q[2]))
		c.add_child(h)

func _custo(custo: Dictionary) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 2)
	for k in custo:
		h.add_child(_ic("i_" + k))
		var q: int = Estado.tem_tudo(k)
		h.add_child(_lab(_mil(custo[k]) + "  " if k == "g" else "%d/%d  " % [mini(q, int(custo[k])), int(custo[k])], VERDE if q >= int(custo[k]) else VERM))
	return h

func _grade(v: Control, itens: Array, f: Callable, sel := -1, cols := 12) -> void:
	var g := Control.new()
	var lin := ceili(itens.size() / float(cols))
	g.custom_minimum_size = Vector2(cols * 26, lin * 26)
	g.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	g.draw.connect(func():
		for k in itens.size(): _slot(g, Vector2(k % cols * 26 + 1, k / cols * 26 + 1), itens[k], k == sel))
	g.gui_input.connect(func(ev):
		if not (ev is InputEventMouse): return
		var k := int(ev.position.y / 26) * cols + int(ev.position.x / 26)
		if k < 0 or k >= itens.size(): return
		if ev is InputEventMouseMotion and rodape: rodape.text = _descreve(itens[k])
		if ev is InputEventMouseButton and ev.pressed and ev.button_index in [1, 2]: f.call(k, ev.button_index == 2))
	v.add_child(g)

func _descreve(i) -> String:
	if i == null: return " "
	var d := Dados.item(i.id)
	var s: String = d.nome
	if d.cat == "ferramenta": return Estado.nome_ferr(i.id, int(Estado.s.ferr[i.id])) + ": " + d.faz
	if d.cat == "semente":
		var p: Dictionary = Dados.j.plantas[d.planta]
		var ci: Array = Estado.ciclo(d.planta)
		s += ". Semente %s, broto %s, crescida %s. %s%s" % [_dias(ci[0]), _dias(ci[1]), _dias(ci[2]), "O ano todo" if p.est < 0 else Dados.j.estacoes[int(p.est)], ". Dá de novo a cada %d" % int(p.rebrota) if p.rebrota > 0 else ""]
	if d.cat == "isca": return s + ". " + Dados.j.iscas[i.id].faz
	if d.has("energia"): s += ". Come: +%d de energia e +%d de vida" % [Estado.ganho(i.id).energia, Estado.ganho(i.id).vida]
	return s + ". Vende por %d" % Estado.preco(i.id)

func _lista_bau() -> Array:
	var l := []
	for k in Estado.s.bau: l.append({"id": k, "n": int(Estado.s.bau[k])})
	return l

# ---------- menus ----------
func abre(n: String, nova := true) -> void:
	if mundo.trocando or virando: return
	if nova: aba = ""
	if n != "elevador": Som.toca("menu")
	painel_nome = n
	call("_p_" + n)

func _refaz() -> void:
	abre(painel_nome, false)

func _p_mochila() -> void:
	var v := _janela("Mochila", 350)
	_grade(v, Estado.s.inv, func(k, dir_):
		if dir_:
			var i = Estado.s.inv[k]
			if i != null and Dados.item(i.id).has("energia"): _come(i.id)
			marcado = -1
		elif marcado < 0:
			if Estado.s.inv[k] == null: return
			marcado = k
		else:
			var a = Estado.s.inv[marcado]
			Estado.s.inv[marcado] = Estado.s.inv[k]
			Estado.s.inv[k] = a
			marcado = -1
		var m := marcado
		_refaz_com(m), marcado)
	rodape = _lab("Clique para mover. Botão direito come. A primeira fileira fica nos atalhos.", ESCURO, 320)
	rodape.custom_minimum_size.y = 32
	v.add_child(rodape)
	var h := HBoxContainer.new()
	for q in [["Amigos", "amigos"], ["Níveis", "niveis"], ["Mapa", "mapa"], ["Ajuda", "ajuda"]]: h.add_child(_bt(q[0], abre.bind(q[1])))
	v.add_child(h)

func _refaz_com(m: int) -> void:
	marcado = m
	var f := m
	_p_mochila_sel(f)

func _p_mochila_sel(m: int) -> void:
	# fecha() zera a marca, então ela é passada adiante e a grade é refeita com ela
	painel_nome = "mochila"
	_janela_marca = m
	_p_mochila2()

var _janela_marca := -1
func _p_mochila2() -> void:
	_p_mochila()
	marcado = _janela_marca
	if marcado >= 0:
		var g: Control = painel.find_children("*", "Control", true, false).filter(func(c): return c.custom_minimum_size.x == 312)[0]
		var k := marcado
		g.draw.connect(func(): g.draw_rect(Rect2(k % 12 * 26 + 2, k / 12 * 26 + 2, 22, 22), Color("e8402e"), false, 2.0))
	_janela_marca = -1

func _come(id: String, da_geladeira := false) -> void:
	var d := Dados.item(id)
	if da_geladeira:
		if int(Estado.s.gela.get(id, 0)) < 1: return
		Estado.s.gela[id] = int(Estado.s.gela[id]) - 1
		if Estado.s.gela[id] <= 0: Estado.s.gela.erase(id)
	elif not Estado.tira(id): return
	var g := Estado.ganho(id)
	Estado.s.energia = minf(Estado.energia_max(), Estado.s.energia + g.energia)
	Estado.s.vida = minf(Estado.vida_max(), Estado.s.vida + g.vida)
	Som.toca("come")
	aviso("+%d de energia e +%d de vida" % [g.energia, g.vida], id)
	if d.has("ef"):
		Estado.s.efeito = {"ef": d.ef, "v": d.v}
		aviso("Até dormir: " + Dados.j.efeitos[d.ef], id)

func pergunta_comer(id: String) -> void:
	var d := Dados.item(id)
	_pergunta("Comer %s?" % d.nome.to_lower() + (" Até dormir: %s." % Dados.j.efeitos[d.ef] if d.has("ef") else ""), "Comer", _come.bind(id))
	var v: Control = painel.find_children("*", "HBoxContainer", true, false)[-1].get_parent()
	var g := Estado.ganho(id)
	var s := Estado.s
	var c := Control.new()   # como a energia e a vida estão e como vão ficar
	c.custom_minimum_size = Vector2(236, 44)
	c.draw.connect(func():
		var f := tema.default_font
		var y := 2.0
		for q in [["i_energia", s.energia, Estado.energia_max(), g.energia, "6cc42c"], ["vida_2", s.vida, Estado.vida_max(), g.vida, "e8402e"]]:
			var vai := minf(q[2], q[1] + q[3])
			c.draw_texture(Arte.tex(q[0]), Vector2(2, y + 1))
			c.draw_rect(Rect2(22, y + 2, 102, 12), ESCURO)
			c.draw_rect(Rect2(23, y + 3, 100, 10), Color("5a2c1c"))
			c.draw_rect(Rect2(23, y + 3, roundf(100 * vai / q[2]), 10), Color("ffe878"))
			c.draw_rect(Rect2(23, y + 3, roundf(100 * q[1] / q[2]), 10), Color(q[4]))
			c.draw_string(f, Vector2(130, y + 13), "+%d" % q[3], 0, -1, 14, VERDE)
			c.draw_string(f, Vector2(164, y + 13), "%d de %d" % [int(vai), int(q[2])], 0, -1, 14, ESCURO)
			y += 21)
	v.add_child(c)
	v.move_child(c, v.get_child_count() - 2)

func pergunta_dormir() -> void:
	var cedo: bool = Estado.s.minuto < 1080
	_pergunta(("Ainda é de %s. Quer mesmo pular para amanhã?" % Estado.periodo().to_lower() if cedo else "Boa noite! Você acorda amanhã às 6 da manhã.") + " O que está na caixa é vendido e o jogo é salvo.", "Dormir", fim_do_dia.bind(false))

func _pergunta(s: String, sim: String, f: Callable) -> void:
	painel_nome = "pergunta"
	var v := _janela("", 260)
	v.add_child(_lab(s, ESCURO, 236))
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_child(_bt(sim, func():
		fecha()
		f.call()))
	h.add_child(_bt("Não", fecha))
	v.add_child(h)

func texto(tit: String, s: String) -> void:
	painel_nome = "texto"
	var v := _janela(tit, 320)
	v.add_child(_lab(s, ESCURO, 296))

func fim_do_dia(desmaiou: bool) -> void:
	if virando: return
	fecha()
	virando = true
	Som.toca("dorme")
	await escurece()
	var r := Estado.dormir(desmaiou)
	mundo.trava = 0.3
	mundo.dir = "f"
	mundo.abre(Estado.s.mapa, Vector2(Estado.s.x, Estado.s.y))
	virando = false
	painel_nome = "dia"
	var v := _janela("%s, dia %d" % [Dados.j.estacoes[Estado.estacao()], Estado.dia_estacao()], 330, 170, false)
	if r.vendas.is_empty(): v.add_child(_lab("Nada foi vendido ontem."))
	for q in r.vendas:
		var h := HBoxContainer.new()
		h.add_child(_ic("i_" + q[0]))
		var l := _lab("%d × %s" % [q[1], Dados.item(q[0]).nome])
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(l)
		h.add_child(_lab("+" + _mil(q[2]), VERDE))
		v.add_child(h)
	if r.total > 0: v.add_child(_lab("Total: %s moedas" % _mil(r.total), VERDE))
	for a in r.avisos: v.add_child(_lab("· " + a, ESCURO, 290))
	v.get_meta("fora").add_child(_bt("Começar o dia", fecha))
	clareia()

func _subiu(nv: int) -> void:
	aviso("Nível %d! Energia renovada" % nv, "sol")
	for n in Estado.novidades(nv): aviso("Liberado: " + n[0], "")
	if mundo.mapa == "fazenda" and mundo.jogando: _pede_refazer = true

var _pede_refazer := false
func _physics_process(_dt: float) -> void:
	if _pede_refazer and not ocupado() and not mundo.trocando and mundo.mapa == "fazenda" and mundo.pesca.is_empty():
		_pede_refazer = false
		mundo.abre("fazenda", mundo.jogador.position)

func _p_venda() -> void:
	var v := _janela("Caixa de vendas", 350)
	v.add_child(_lab("Clique para vender tudo; botão direito, um só. O dinheiro chega de manhã.", ESCURO, 320))
	_grade(v, Estado.s.inv, func(k, um):
		var i = Estado.s.inv[k]
		if i == null: return
		if Dados.item(i.id).preco <= 0:
			Som.toca("erro")
			return
		var id: String = i.id
		var n := 1 if um else int(i.n)
		i.n -= n
		if i.n <= 0: Estado.s.inv[k] = null
		Estado.s.venda[id] = int(Estado.s.venda.get(id, 0)) + n
		Estado.conta("vendeu", n)
		Som.toca("moeda")
		_refaz())
	rodape = _lab(" ", ESCURO, 320)
	v.add_child(rodape)
	var l := []
	var tot := 0
	for id in Estado.s.venda:
		l.append({"id": id, "n": int(Estado.s.venda[id])})
		tot += Estado.preco(id) * int(Estado.s.venda[id])
	v.add_child(_lab("Na caixa: %s moedas. Clique para pegar de volta." % _mil(tot), VERDE))
	if not l.is_empty():
		_grade(v, l, func(k, _um):
			var id: String = l[k].id
			Estado.s.venda.erase(id)
			Estado.da(id, l[k].n)
			_refaz())

func _p_bau() -> void:
	var v := _janela("Baú", 356, 110)
	var fora: VBoxContainer = v.get_meta("fora")
	var l := _lista_bau()
	if l.is_empty(): v.add_child(_lab("O baú está vazio. Clique num item da mochila para guardar."))
	else:
		_grade(v, l, func(k, _um):
			var id: String = l[k].id
			var cabe := false
			for i in Estado.s.inv:
				if i == null or i.id == id: cabe = true
			if not cabe:
				Som.toca("erro")
				return
			Estado.s.bau.erase(id)
			Estado.da(id, l[k].n)
			Som.toca("bau")
			_refaz())
	fora.add_child(_lab("Mochila"))
	_grade(fora, Estado.s.inv, func(k, _um):
		var i = Estado.s.inv[k]
		if i == null or Dados.item(i.id).cat == "ferramenta": return
		Estado.s.bau[i.id] = int(Estado.s.bau.get(i.id, 0)) + int(i.n)
		Estado.s.inv[k] = null
		Som.toca("bau")
		_refaz())
	rodape = _lab(" ", ESCURO, 320)
	fora.add_child(rodape)

func _p_obras() -> void:
	if aba == "": aba = "obras"
	var v := _janela("Obras e enfeites", 400, 230)
	_abas(v, [["obras", "Construções"], ["enf", "Enfeites"]])
	if aba == "obras":
		for k in Dados.j.obras:
			var o: Dictionary = Dados.j.obras[k]
			var n := int(Estado.s.obras[k])
			var max_: int = o.custos.size()
			if Estado.s.nv < o.nv: _linha(v, Estado.icone_obra(k), o.nome, "Libera no nível %d" % int(o.nv), {}, "", false, Callable())
			elif n >= max_: _linha(v, Estado.icone_obra(k), o.nome, o.faz, {}, "Pronto", false, Callable())
			else: _linha(v, Estado.icone_obra(k), o.nome + (" %d" % (n + 1) if max_ > 1 else ""), o.etapas[n] if o.has("etapas") else o.faz, o.custos[n], "Construir" if n == 0 else "Ampliar", Estado.pode(o.custos[n]), func():
				if Estado.construir(k): _remonta())
	else:
		v.add_child(_lab("Cada enfeite aumenta o preço de tudo em 1%."))
		for k in Dados.j.enfeites:
			var o: Dictionary = Dados.j.enfeites[k]
			if Estado.s.nv < o.nv: _linha(v, Estado.icone_enfeite(k), o.nome, "Libera no nível %d" % int(o.nv), {}, "", false, Callable())
			elif Estado.s.enf.has(k): _linha(v, Estado.icone_enfeite(k), o.nome, "", {}, "Pronto", false, Callable())
			else: _linha(v, Estado.icone_enfeite(k), o.nome, "", o.custo, "Colocar", Estado.pode(o.custo), func():
				if Estado.enfeitar(k): _remonta())

func _remonta() -> void:
	mundo.abre(mundo.mapa, mundo.jogador.position)
	_refaz()

func _p_animais() -> void:
	var v := _janela("Animais da fazenda", 380, 220)
	v.add_child(_lab("Cocho: %d de feno. Compre animais na agropecuária da vila." % int(Estado.s.cocho)))
	if Estado.s.animais.is_empty(): v.add_child(_lab("Você ainda não tem animais."))
	for a in Estado.s.animais:
		var i: Dictionary = Dados.j.animais[a.k]
		_linha(v, "b_%s_%d_0" % [a.k, int(a.v)], i.nome, "Carinho %d%%. Dá %s. Adora %s" % [int(a.amor), Dados.item(i.prod).nome.to_lower(), Dados.item(i.come).nome.to_lower()], {}, "", false, Callable())

func _energia_txt() -> String:
	return "Sua energia: %d de %d" % [int(Estado.s.energia), int(Estado.energia_max())]

func _tem_lugar(id: String) -> bool:
	return Estado.s.inv.any(func(i): return i == null or i.id == id)

func _troca_cozinha(v: Control, aqui: String) -> void:
	var h := HBoxContainer.new()
	for q in [["cozinha", "Receitas"], ["geladeira", "Geladeira"]]:
		h.add_child(_bt(q[1], abre.bind(q[0]), q[0] != aqui))
	var l := _lab(_energia_txt(), VERDE)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	h.add_child(l)
	v.get_meta("fora").add_child(h)
	v.get_meta("fora").move_child(h, 1)

func _p_cozinha() -> void:
	var v := _janela("Cozinha", 420, 210)
	_troca_cozinha(v, "cozinha")
	for k in Dados.j.pratos:
		var p: Dictionary = Dados.j.pratos[k]
		var id: String = "p_" + k
		var d := Dados.item(id)
		if Estado.s.nv < p.nv: _linha(v, "i_" + id, d.nome, "Libera no nível %d" % int(p.nv), {}, "", false, Callable())
		else: _linha(v, "i_" + id, d.nome, "Até dormir: " + Dados.j.efeitos[d.ef], p.pede, "Cozinhar", Estado.pode(p.pede), func():
			if Estado.paga(p.pede):
				var n := 2 if int(Estado.s.obras.cozinha) > 0 and randf() < 0.34 else 1
				if _tem_lugar(id): Estado.da(id, n)
				else: Estado.s.gela[id] = int(Estado.s.gela.get(id, 0)) + n
				aviso("%s: %s" % [d.nome, "saiu em dobro!" if n > 1 else "prontinho!"], id)
				Estado.conta("cozinhou")
				Estado.xp(8)
				Som.toca("cozinha")
			_refaz())

func _p_geladeira() -> void:
	var v := _janela("Geladeira", 420, 130)
	_troca_cozinha(v, "geladeira")
	var s := Estado.s
	var fora: VBoxContainer = v.get_meta("fora")
	if s.gela.is_empty(): v.add_child(_lab("Vazia. Clique numa comida da mochila, aqui embaixo, para guardar.", ESCURO, 380))
	for id in s.gela:
		var d := Dados.item(id)
		_linha(v, "i_" + id, "%d × %s" % [int(s.gela[id]), d.nome], "Até dormir: " + Dados.j.efeitos[d.ef] if d.has("ef") else "", {}, "Comer", s.energia < Estado.energia_max() or s.vida < Estado.vida_max(), func():
			_come(id, true)
			_refaz()).add_child(_bt("Pegar", func():
			var n := int(s.gela.get(id, 0))
			s.gela.erase(id)
			Estado.da(id, n)
			Som.toca("bau")
			_refaz(), _tem_lugar(id)))
	var guarda := func(k: int) -> void:
		var i = s.inv[k]
		if i == null or not Dados.item(i.id).has("energia"): return
		s.gela[i.id] = int(s.gela.get(i.id, 0)) + int(i.n)
		s.inv[k] = null
	fora.add_child(_bt("Guardar toda a comida da mochila", func():
		for k in s.inv.size(): guarda.call(k)
		Som.toca("bau")
		_refaz(), s.inv.any(func(i): return i != null and Dados.item(i.id).has("energia"))))
	_grade(fora, s.inv, func(k, _um):
		guarda.call(k)
		Som.toca("bau")
		_refaz())
	rodape = _lab(" ", ESCURO, 380)
	fora.add_child(rodape)

func _p_tacho() -> void: _processa("tacho", "Tachos de conserva")
func _p_oficina() -> void: _processa("oficina", "Oficina")

func _processa(m: String, tit: String) -> void:
	var v := _janela(tit, 380, 220)
	var usa := 0
	for k in Estado.s.proc[m]: usa += int(Estado.s.proc[m][k])
	var cabe := int(Estado.s.obras[m]) * 6
	v.add_child(_lab("Fica pronto amanhã, no baú. Ocupado: %d de %d." % [usa, cabe], VERDE))
	var tem := false
	for k in (Dados.j.plantas if m == "tacho" else Dados.j.artesanal):
		var q := Estado.tem_tudo(k)
		var e := int(Estado.s.proc[m].get(k, 0))
		if q + e == 0: continue
		tem = true
		var sai: String = "c_" + k if m == "tacho" else Dados.j.artesanal[k]
		_linha(v, "i_" + sai, Dados.item(sai).nome, "Vale %d (cru vale %d). Você tem %d%s" % [Estado.preco(sai), Estado.preco(k), q, ", fazendo %d" % e if e else ""], {}, "Colocar", q > 0 and usa < cabe, func():
			var n := mini(q, cabe - usa)
			Estado.tira(k, n)
			Estado.s.proc[m][k] = e + n
			Estado.xp(n * 2)
			Som.toca("pega")
			_refaz())
	if not tem: v.add_child(_lab("Traga colheitas para fazer conserva." if m == "tacho" else "Traga ovos, leite, lã ou trufas."))

func _compra(v: Control, id: String, preco: int, sub: String) -> void:
	var h := _linha(v, "i_" + id, Dados.item(id).nome, sub, {"g": preco}, "x1", Estado.s.g >= preco, func(): _comprou(id, preco, 1))
	h.add_child(_bt("x5", func(): _comprou(id, preco, 5), Estado.s.g >= preco * 5))

func _comprou(id: String, preco: int, n: int) -> void:
	if Estado.paga({"g": preco * n}):
		Estado.da(id, n)
		Som.toca("compra")
	_refaz()

func _fechada(id: String) -> bool:
	if mundo.aberta(id): return false
	var q: Dictionary = Cidade.CASAS[id]
	texto(q.nome, "Fechado. Abre das %d às %d horas." % [q.abre, q.fecha if q.fecha <= 24 else q.fecha - 24])
	return true

## Produto da bancada: escolher quantos levar.
func compra(x: Dictionary) -> void:
	if _fechada(mundo.mapa): return
	painel_nome = "compra"
	Som.toca("menu")
	var v := _janela(Dados.item(x.id).nome, 270)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 8)
	h.add_child(_ic("i_" + x.id, 54))
	h.add_child(_lab(_sobre(x.id) + "\nVocê tem %d e %s moedas." % [Estado.tem(x.id), _mil(Estado.s.g)], ESCURO, 180))
	v.add_child(h)
	if x.trava != "":
		v.add_child(_lab(x.trava, VERM))
		return
	var b := HBoxContainer.new()
	b.alignment = BoxContainer.ALIGNMENT_CENTER
	for n in [1, 5, 10]:
		if n > 1 and x.id == "buque": continue
		b.add_child(_bt("%d por %s" % [n, _mil(x.preco * n)], func():
			if Estado.paga({"g": x.preco * n}):
				Estado.da(x.id, n)
				Som.toca("compra")
				aviso("+%d %s" % [n, Dados.item(x.id).nome], x.id)
			compra(x), Estado.s.g >= x.preco * n))
	v.add_child(b)

func _sobre(id: String) -> String:
	var d := Dados.item(id)
	if d.cat == "semente":
		var p: Dictionary = Dados.j.plantas[d.planta]
		return "%s. Cresce em %d dias%s. Vende por %d." % ["Planta o ano todo" if p.est < 0 else "Só cresce " + NA_EST[int(p.est)], int(p.dias), " e dá de novo a cada %d" % int(p.rebrota) if p.rebrota > 0 else "", Estado.preco(d.planta)]
	if d.has("energia"): return "Até dormir: %s." % Dados.j.efeitos[d.ef] if d.has("ef") else ""
	if d.cat == "isca": return Dados.j.iscas[id].faz + "."
	if d.cat == "presente" and id != "buque": return "Um bom presente."
	return {"semgrama": "Cobre de verde um bloco de terra vazia da fazenda.", "buque": "Para pedir alguém em namoro, com 6 corações ou mais.", "feno": "Comida para os animais. Vai no cocho.", "madeira": "Para construir e reformar.", "pedra": "Para construir e reformar."}.get(id, "Vende por %d." % Estado.preco(id))

const NA_EST := ["na primavera", "no verão", "no outono", "no inverno"]

## Balcão: comprar ou conversar com quem atende.
func balcao(casa: String, tela: String) -> void:
	var quem := ""
	for b in mundo.bichos:
		if b.tipo == "npc" and b.id == Cidade.DONO.get(casa, ""): quem = b.id
	if quem == "":
		abre(tela)
		return
	painel_nome = "pergunta"
	Som.toca("fala")
	var v := _janela("", 300)
	var h := HBoxContainer.new()
	h.add_child(_ic("r_v" + quem, 70))
	var c := VBoxContainer.new()
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	c.add_child(_lab("%s. O que vai ser hoje?" % Dados.j.vila[quem].nome, ESCURO, 190))
	c.add_child(_bt({"museu": "Doar peças", "clinica": "Me consultar", "ferraria": "Melhorar ferramentas", "casa_pesca": "Iscas e peças"}.get(casa, "Ver os produtos"), abre.bind(tela)))
	c.add_child(_bt("Conversar", func():
		fecha()
		conversa(quem)))
	c.add_child(_bt("Só olhando", fecha))
	h.add_child(c)
	v.add_child(h)

func _loja(v: Control, casa: String) -> void:
	for x in Estado.produtos(casa):
		if x.trava != "": _linha(v, "i_" + x.id, Dados.item(x.id).nome, x.trava, {}, "", false, Callable())
		else: _compra(v, x.id, x.preco, _sobre(x.id))

func _p_armazem() -> void:
	if _fechada("armazem"): return
	if aba == "": aba = "sem"
	var v := _balcao("Armazém da Dora", "armazem")
	_abas(v, [["sem", "Desta estação", "i_sem_nabo"], ["ano", "O ano todo", "i_sol"]])
	if aba == "sem": _loja(v, "armazem")
	else: _plantas_ano(v)

func _p_padaria() -> void:
	if _fechada("padaria"): return
	_loja(_balcao("Padaria da Zulmira", "padaria"), "padaria")

func _p_marcenaria() -> void:
	if _fechada("marcenaria"): return
	var v := _balcao("Marcenaria da Rosa", "marcenaria")
	_loja(v, "marcenaria")
	var n := int(Estado.s.obras.casa)
	var o: Dictionary = Dados.j.obras.casa
	if n < o.custos.size(): _linha(v, "i_casa", "Reforma da casa %d" % (n + 1), o.etapas[n] if Estado.s.nv >= o.nv else "Libera no nível %d" % int(o.nv), o.custos[n], "Ampliar", Estado.s.nv >= o.nv and Estado.pode(o.custos[n]), func():
		Estado.construir("casa")
		_refaz())

func _p_peixaria() -> void:
	if _fechada("peixaria"): return
	if aba == "": aba = "vende"
	var v := _balcao("Peixaria do Tião", "peixaria")
	_abas(v, [["vende", "Vender peixe", "i_sardinha"], ["compra", "Comprar", "i_g"], ["livro", "Livro de peixes", "i_vara"]])
	if aba == "compra":
		_loja(v, "peixaria")
		return
	if aba == "livro":
		_livro_peixes(v)
		return
	v.add_child(_lab("O Tião paga na hora, e 20% a mais que a caixa.", ESCURO, 360))
	for k in Dados.j.peixes:
		var n := Estado.tem(k)
		if n == 0: continue
		var p := int(Estado.preco(k) * 1.2)
		_linha(v, "i_" + k, "%d × %s" % [n, Dados.item(k).nome], "%d moedas cada" % p, {}, "Vender tudo", true, func():
			if Estado.tira(k, n):
				Estado.da("g", p * n)
				Estado.conta("vendeu", n)
				Som.toca("moeda")
			_refaz())
	if v.get_child_count() < 2: v.add_child(_lab("Você está sem peixe na mochila."))

const COR_RAR: Array[Color] = [Color("8a8f9c"), Color("4a9c34"), Color("3478d8"), Color("9040d0"), Color("e08a10")]
func _p_peixes() -> void:
	_livro_peixes(_janela("Livro de peixes: %d de %d" % [Estado.s.peixes.size(), Dados.j.peixes.size()], 430, 240))

## Todas as espécies, da mais comum à lendária. As que faltam aparecem em sombra, com a pista de onde pescar.
func _livro_peixes(v: VBoxContainer) -> void:
	v.add_child(_lab("Quanto mais raro, mais ele luta e mais ele vale. Vara melhor alcança peixes mais caros.", ESCURO, 390))
	for rar in 5:
		var tit := _lab("", COR_RAR[rar].darkened(0.15))
		v.add_child(tit)
		var feitos := 0
		var total := 0
		var g := GridContainer.new()
		g.columns = 2
		g.add_theme_constant_override("h_separation", 6)
		for k in Dados.j.peixes:
			var p: Dictionary = Dados.j.peixes[k]
			if int(p.rar) != rar: continue
			total += 1
			var tem: bool = Estado.s.peixes.has(k)
			if tem: feitos += 1
			var cx := PanelContainer.new()
			cx.add_theme_stylebox_override("panel", _fundo(COR_RAR[rar].lightened(0.7) if tem else Color("dcc09a"), 5.0))
			cx.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			var h := HBoxContainer.new()
			var ic := _ic("i_" + k, 36)
			if not tem: ic.modulate = Color(0.1, 0.07, 0.12, 0.7)
			h.add_child(ic)
			var c := VBoxContainer.new()
			c.add_theme_constant_override("separation", -3)
			c.add_child(_lab(Dados.item(k).nome if tem else "???"))
			var onde := []
			if p.lugar != "": onde.append({"lago": "lago da fazenda", "rio": "rio da vila", "mar": "mar da praia"}[p.lugar])
			if int(p.est) >= 0: onde.append(String(Dados.j.estacoes[int(p.est)]).to_lower())
			if p.hora != "": onde.append("de dia" if p.hora == "dia" else "à noite")
			if p.chuva: onde.append("com chuva")
			if int(p.get("vara", 0)) > int(Estado.s.ferr.vara): onde.append(String(Dados.j.varas[int(p.vara)].nome).to_lower())
			if int(p.nv) > int(Estado.s.nv): onde.append("nível %d" % int(p.nv))
			c.add_child(_lab(", ".join(onde) if not onde.is_empty() else "qualquer lugar", Color("96602c"), 142))
			if tem: c.add_child(_lab("%d moedas, recorde %d cm" % [Estado.preco(k), int(Estado.s.peixes[k].cm)], Color("7a4a24")))
			h.add_child(c)
			cx.add_child(h)
			g.add_child(cx)
		tit.text = "%s: %d de %d" % [Dados.j.raridades[rar], feitos, total]
		v.add_child(g)

func _p_agro() -> void:
	if _fechada("agro"): return
	if aba == "": aba = "ani"
	var v := _balcao("Agropecuária do Juca", "agro")
	_abas(v, [["ani", "Animais", "i_ovo"], ["pet", "Mascotes", "i_coracao"], ["feno", "Feno e grama", "i_feno"]])
	match aba:
		"feno": _loja(v, "agro")
		"ani":
			for k in Dados.j.animais:
				var a: Dictionary = Dados.j.animais[k]
				var casa: String = Dados.j.obras[a.casa].nome
				if Estado.s.nv < a.nv: _linha(v, "b_%s_0_0" % k, a.nome, "Libera no nível %d" % int(a.nv), {}, "", false, Callable())
				elif int(Estado.s.obras[a.casa]) == 0: _linha(v, "b_%s_0_0" % k, a.nome, "Construa o %s primeiro" % casa.to_lower(), {"g": a.custo}, "", false, Callable())
				else: _linha(v, "b_%s_0_0" % k, a.nome, "Dá %s (%d) por dia. Vagas: %d" % [Dados.item(a.prod).nome.to_lower(), Estado.preco(a.prod), Estado.vagas(a.casa)], {"g": a.custo}, "Comprar", Estado.s.g >= a.custo and Estado.vagas(a.casa) > 0, func():
					if Estado.comprar_animal(k): aviso(a.nome + " foi para o pasto!", a.prod)
					_refaz())
		"pet":
			for k in Dados.j.pets:
				var p: Dictionary = Dados.j.pets[k]
				if Estado.s.nv < p.nv: _linha(v, "s_%s_senta" % k, p.nome, "Libera no nível %d" % int(p.nv), {}, "", false, Callable())
				elif Estado.s.pets.has(k): _linha(v, "s_%s_senta" % k, p.nome, "Mora na sua fazenda", {}, "", false, Callable())
				else: _linha(v, "s_%s_senta" % k, p.nome, "", {"g": p.custo}, "Adotar", Estado.s.g >= p.custo, func():
					Estado.adotar(k)
					_refaz())

## O que a ferramenta faz no nível n, em números.
func _faz_ferr(k: String, n: int) -> String:
	match k:
		"enxada": return "ara %d bloco%s por vez" % [n + 1, "s" if n > 0 else ""]
		"regador": return "rega %d bloco%s, leva %d de água" % [n + 1, "s" if n > 0 else "", 40 + n * 20]
		"foice": return "corta %d blocos por vez" % ((3 + n / 2 * 2) * (1 + (n + 1) / 2))
		"machado": return "árvore cai em %d golpes" % ceili(10.0 / (2 + n * 2))
		"picareta": return "força %d nas pedras" % roundi(10 + n * 11)
		"vara": return "fisga %d%% mais fácil" % (n * 18)
	return "dano %d" % (6 + n * 9)

func _p_ferraria() -> void:
	if _fechada("ferraria"): return
	if aba == "": aba = "ferr"
	var v := _balcao("Ferraria do Bento", "ferraria")
	_abas(v, [["ferr", "Melhorar ferramentas", "i_picareta"], ["min", "Minérios", "i_cobre"], ["irr", "Irrigador", "i_irrigador"]])
	if aba == "min":
		_loja(v, "ferraria")
		v.add_child(_lab("Na mina é de graça: " + _onde_minerios(), ESCURO, 370))
		return
	if aba == "irr":
		var ir := {"g": 400, "cobre": 3, "ferro": 1}
		if Estado.s.nv >= 5: _linha(v, "i_irrigador", "Irrigador", "Rega os 8 blocos em volta toda manhã", ir, "Fazer", Estado.pode(ir), func():
			if Estado.paga(ir): Estado.da("irrigador")
			_refaz())
		else: _linha(v, "i_irrigador", "Irrigador", "Rega os 8 blocos em volta toda manhã. Libera no nível 5", {}, "", false, Callable())
		return
	for k in Estado.s.ferr:
		if k != "vara": _melhora(v, k)
	v.add_child(_lab("Varas de pesca: na Casa de Pesca do Gil, perto da praia.", ESCURO, 370))

## Linha de melhoria de uma ferramenta.
func _melhora(v: Control, so: String) -> void:
	var niveis: Array = Dados.j.ferramentas.niveis
	for k in [so]:
		var n := int(Estado.s.ferr[k])
		var d := Dados.item(k)
		if n >= niveis.size() - 1:
			_linha(v, "i_%s_%d" % [k, n], "%s %s" % [d.nome, niveis[n]], "No máximo: " + _faz_ferr(k, n), {}, "", false, Callable())
			continue
		var custo: Dictionary = Dados.j.ferramentas.custos[n]
		_linha(v, "i_%s_%d" % [k, n + 1], "%s %s" % [d.nome, niveis[n + 1]], "Hoje %s. Depois %s" % [_faz_ferr(k, n), _faz_ferr(k, n + 1)], custo, "Melhorar", Estado.pode(custo), func():
			if Estado.paga(custo):
				Estado.s.ferr[k] = n + 1
				Estado.conta("melhorou")
				Estado.xp(25 * (n + 1))
				Som.toca("bigorna")
				aviso("%s %s pronta!" % [d.nome, niveis[n + 1]] if k != "regador" and k != "machado" else "%s %s pronto!" % [d.nome, niveis[n + 1]], "%s_%d" % [k, n + 1])
			_refaz())

func _onde_minerios() -> String:
	var l := []
	for q in Dados.j.minerios: l.append("%s desde o andar %d" % [Dados.item(q.id).nome.trim_prefix("Minério de ").to_lower(), int(q.prof)])
	return ", ".join(l) + "."

func _p_bar() -> void:
	if _fechada("bar"): return
	_loja(_balcao("Bar da Praia", "bar"), "bar")

func _p_floricultura() -> void:
	if _fechada("floricultura"): return
	_loja(_balcao("Floricultura da Flora", "floricultura"), "floricultura")

func _p_sorveteria() -> void:
	if Estado.estacao() == 3:
		texto("Carrinho de sorvete", "Fechado no inverno. Ninguém quer sorvete na neve. Quase ninguém.")
		return
	_loja(_balcao("Carrinho de sorvete", "sorveteria"), "sorveteria")

func _p_musica() -> void:
	Som.toca("presente")
	texto("Vitrola do bar", "Toca um samba baixinho. A Bela dança com a bandeja na mão e o bar inteiro bate palma.")

func _p_supermercado() -> void:
	if _fechada("supermercado"): return
	var v := _balcao("Supermercado da Marta", "supermercado")
	v.add_child(_lab("As prateleiras mudam todo dia. Hoje tem:", ESCURO, 380))
	for x in Estado.produtos("supermercado"): _compra(v, x.id, x.preco, ("OFERTA DO DIA! " if x.oferta else "") + _sobre(x.id))

## Cores do cabo da vara: [nome, cor clara, cor escura]
const CABOS := [["Original", "d89a50", "8a5430"], ["Vermelho", "f0584c", "9c2430"], ["Azul-mar", "4cb0f0", "24589c"], ["Verde-folha", "74cc4c", "34782c"], ["Rosa", "f884b8", "a83c78"], ["Roxo", "a870e8", "5c3498"], ["Dourado", "ffe060", "c88018"]]

func _p_casa_pesca() -> void:
	if _fechada("casa_pesca"): return
	if aba == "": aba = "vara"
	var v := _balcao("Casa de Pesca do Gil", "casa_pesca")
	_abas(v, [["vara", "Varas", "i_vara_1"], ["isca", "Iscas", "i_minhoca"], ["acess", "Acessórios", "i_ac_boia"], ["pecas", "Peças", "i_peca_molinete"], ["cor", "Cabo", "i_peca_cabo"]])
	match aba:
		"isca":
			v.add_child(_lab("Clique com a isca na mão para pôr no anzol. Gasta uma a cada mordida.", ESCURO, 390))
			for x in Estado.produtos("casa_pesca"):
				if x.trava != "": _linha(v, "i_" + x.id, Dados.item(x.id).nome, x.trava, {}, "", false, Callable())
				else: _compra(v, x.id, x.preco, Dados.j.iscas[x.id].faz + ". Você tem %d" % Estado.tem(x.id))
		"acess": _acessorios(v, true)
		"pecas": _pecas(v)
		"vara": _varas(v)
		"cor": _cores(v)

## A bancada da Casa de Pesca: peças e isca que estão na vara.
func _p_bancada_vara() -> void:
	var v := _janela("Montar a vara", 430, 222)
	_escolhe_isca(v)
	_acessorios(v, false)
	_pecas(v)
	_cores(v)

func _p_isca() -> void:
	var v := _janela("Isca e acessório", 430, 222)
	_escolhe_isca(v)
	_acessorios(v, false)

## Chumbada, boia, anzol... Compra uma vez; na vara vai um de cada vez.
func _acessorios(v: Control, loja: bool) -> void:
	if loja: v.add_child(_lab("Você compra uma vez e fica para sempre. Na vara vai um por vez.", ESCURO, 390))
	for k in Dados.j.acessorios:
		var x: Dictionary = Dados.j.acessorios[k]
		if Estado.s.tralha.has(k):
			var posto: bool = Estado.s.acess == k
			_linha(v, "i_ac_" + k, x.nome, x.faz, {}, "Tirar" if posto else "Usar", true, func():
				Estado.s.acess = "" if posto else k
				Som.toca("menu")
				_refaz())
		elif loja: _linha(v, "i_ac_" + k, x.nome, x.faz, {"g": x.g}, "Comprar", Estado.s.g >= x.g, func():
			if Estado.paga({"g": x.g}):
				Estado.s.tralha[k] = true
				Estado.s.acess = k
				Som.toca("compra")
				aviso(x.nome + " na vara!", "ac_" + k)
			_refaz())

## As varas à venda. Dá para pular direto para uma melhor.
func _varas(v: Control) -> void:
	var tenho := int(Estado.s.ferr.vara)
	v.add_child(_lab("Na mão: %s. Vara melhor alcança peixes mais caros." % Dados.j.varas[tenho].nome.to_lower(), ESCURO, 390))
	for i in range(1, Dados.j.varas.size()):
		var x: Dictionary = Dados.j.varas[i]
		var n := 0
		for k in Dados.j.peixes:
			if int(Dados.j.peixes[k].get("vara", 0)) == i: n += 1
		var sub := "Pesca %d peixes novos, de %s moedas. %s" % [n, x.faixa, "F" + _faz_ferr("vara", i).substr(1)]
		if i <= tenho: _linha(v, "i_vara_%d" % i, x.nome, sub + (". É a sua" if i == tenho else ""), {}, "", false, Callable())
		elif Estado.s.nv < x.nv: _linha(v, "i_vara_%d" % i, x.nome, sub + ". Libera no nível %d" % int(x.nv), {}, "", false, Callable())
		else: _linha(v, "i_vara_%d" % i, x.nome, sub, {"g": x.g}, "Comprar", Estado.s.g >= x.g, func():
			if Estado.paga({"g": x.g}):
				Estado.s.ferr.vara = i
				Estado.conta("melhorou")
				Estado.xp(25 * i)
				Som.toca("nivel")
				aviso(x.nome + " na mochila!", "vara")
			_refaz())

func _escolhe_isca(v: Control) -> void:
	var algum := false
	for k in Dados.j.iscas:
		if Estado.tem(k) == 0: continue
		algum = true
		_linha(v, "i_" + k, "%d × %s" % [Estado.tem(k), Dados.item(k).nome], Dados.j.iscas[k].faz, {}, "No anzol" if Estado.s.isca == k else "Usar", Estado.s.isca != k, func():
			Estado.s.isca = k
			Som.toca("menu")
			_refaz())
	if not algum: v.add_child(_lab("Você está sem isca. A Casa de Pesca vende, no calçadão da praia.", ESCURO, 370))

func _pecas(v: Control) -> void:
	for k in Dados.j.pecas:
		var p: Dictionary = Dados.j.pecas[k]
		var n := int(Estado.s.pecas.get(k, 0))
		if n >= 3:
			_linha(v, "i_peca_" + k, "%s %s" % [p.nome, Dados.j.pecas_nivel[n]], "No máximo: %d%s" % [int(p.v[n]), p.un], {}, "", false, Callable())
			continue
		var c: Dictionary = Dados.j.pecas_custo[n]
		_linha(v, "i_peca_" + k, "%s %s" % [p.nome, Dados.j.pecas_nivel[n + 1]], "%s: %d%s" % [p.faz, int(p.v[n + 1]), p.un], c, "Trocar", Estado.pode(c), func():
			if Estado.paga(c):
				Estado.s.pecas[k] = n + 1
				Estado.xp(20 * (n + 1))
				Som.toca("bigorna")
				aviso("%s: peça nova na vara!" % p.nome, "peca_" + k)
			_refaz())

func _cores(v: Control) -> void:
	v.add_child(_lab("Cor do cabo: 150 moedas para pintar.", ESCURO, 380))
	var g := HBoxContainer.new()
	g.add_theme_constant_override("separation", 6)
	v.add_child(g)
	for i in CABOS.size():
		var b := Button.new()
		b.custom_minimum_size = Vector2(46, 40)
		b.tooltip_text = CABOS[i][0]
		b.disabled = int(Estado.s.cabo) != i and Estado.s.g < 150
		b.draw.connect(func():
			b.draw_line(Vector2(9, 31), Vector2(37, 9), ESCURO, 7.0)
			var cs: Array = Dados.j.varas[int(Estado.s.ferr.vara)].cor if i == 0 else CABOS[i].slice(1)
			b.draw_line(Vector2(9, 31), Vector2(37, 9), Color(cs[1]), 5.0)
			b.draw_line(Vector2(9, 30), Vector2(37, 8), Color(cs[0]), 3.0)
			if int(Estado.s.cabo) == i: b.draw_rect(Rect2(Vector2(2, 2), b.size - Vector2(4, 4)), Color("ffe060"), false, 2.0))
		b.pressed.connect(func():
			if int(Estado.s.cabo) != i and Estado.paga({"g": 150}):
				Estado.s.cabo = i
				Som.toca("compra")
				aviso("Cabo pintado: " + CABOS[i][0].to_lower(), "peca_cabo")
			_refaz())
		g.add_child(b)

func _p_taberna() -> void:
	if _fechada("taberna"): return
	var v := _balcao("Taberna", "taberna")
	for k in Dados.j.pratos:
		var d := Dados.item("p_" + k)
		if Estado.s.nv >= Dados.j.pratos[k].nv: _compra(v, "p_" + k, int(d.preco * 1.6), "Até dormir: " + Dados.j.efeitos[d.ef])
	if v.get_child_count() == 0: v.add_child(_lab("O cardápio abre quando você chegar ao nível 3."))

func _p_clinica() -> void:
	var c := {"g": 80 + int(Estado.s.nv) * 20}
	var v := _balcao("Clínica da Íris", "clinica")
	_linha(v, "i_coracao", "Consulta", "Recupera a vida e metade da energia", c, "Tratar", Estado.pode(c), func():
		if Estado.paga(c):
			Estado.s.vida = Estado.vida_max()
			Estado.s.energia = minf(Estado.energia_max(), Estado.s.energia + Estado.energia_max() / 2)
			Som.toca("colhe")
		_refaz())

func _p_museu() -> void:
	if _fechada("museu"): return
	var v := _balcao("Museu: %d de %d peças" % [Estado.s.museu.size(), Dados.j.museu.size()], "museu")
	for k in Dados.j.museu:
		var m: Dictionary = Dados.j.museu[k]
		var d := Dados.item(k)
		if Estado.s.museu.has(k): _linha(v, "i_" + k, d.nome, "Doada", {}, "", false, Callable())
		elif Estado.tem_tudo(k) > 0: _linha(v, "i_" + k, d.nome, "Você ganha %d moedas" % int(d.preco * 1.5), {}, "Doar", true, func():
			Estado.tira(k)
			Estado.s.museu[k] = true
			Estado.da("g", int(d.preco * 1.5))
			Estado.conta("doou")
			Estado.xp(25)
			Som.toca("nivel")
			_refaz())
		else: _linha(v, "placa3", "???", {"mata": "Enterrada na fazenda ou no mato", "lago": "No fundo da água", "mina": "Na mina, a partir do andar %d" % int(m.prof)}[m.de], {}, "", false, Callable())

func _p_centro() -> void:
	var v := _janela("Casa do Vale", 410, 230)
	for k in Dados.j.salas:
		var r: Dictionary = Dados.j.salas[k]
		if Estado.sala(k):
			_linha(v, "i_coracao", r.nome, r.premio, {}, "Pronta", false, Callable())
			continue
		var d: Dictionary = Estado.s.salas.get(k, {})
		var falta := {}
		var pode := false
		for i in r.pede:
			var q := int(r.pede[i]) - int(d.get(i, 0))
			if q > 0:
				falta[i] = q
				if Estado.tem_tudo(i) > 0: pode = true
		_linha(v, "i_casa", r.nome, r.premio, falta, "Entregar", pode, func():
			Estado.entregar(k)
			_refaz())

## Mapa das profundezas: as zonas, o que há em cada uma e as paradas do elevador.
func _p_elevador() -> void:
	var v := _janela("Mina: já desceu até o andar %d" % int(Estado.s.andar_max), 420, 230)
	if mundo.mapa == "mina": v.get_meta("fora").add_child(_bt("Sair da mina", func():
		fecha()
		mundo.viaja("fazenda", Vector2(56, 12.6) * 16)))
	else: v.add_child(_lab("Quebre pedras até achar a escada. Quanto mais fundo, mais raro o minério e mais fortes os monstros.", ESCURO, 380))
	var temas: Array = Dados.j.temas
	for z in temas.size():
		var de := int(temas[z][0])
		var ate := int(temas[z + 1][0]) - 1 if z + 1 < temas.size() else 999
		var aberta: bool = int(Estado.s.andar_max) >= de
		var cx := PanelContainer.new()
		cx.add_theme_stylebox_override("panel", _fundo([Color("e0b888"), Color("b8d8ec"), Color("f0b098"), Color("d4b8f0")][z] if aberta else Color("b8a898"), 6.0))
		var c := VBoxContainer.new()
		c.add_theme_constant_override("separation", 2)
		cx.add_child(c)
		var h := HBoxContainer.new()
		var n := _lab("Zona %d: %s" % [z + 1, temas[z][1]], VERM if aberta else ESCURO)
		n.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(n)
		h.add_child(_lab("andares %d a %d" % [de, ate] if ate < 999 else "andar %d em diante" % de))
		c.add_child(h)
		var m := HBoxContainer.new()
		m.add_child(_lab("Novidades:"))
		for q in Dados.j.minerios + Dados.j.gemas:
			if int(q.prof) < de or int(q.prof) > ate: continue
			var ic := _ic("i_" + q.id, 22)
			if int(Estado.s.andar_max) < int(q.prof): ic.modulate = Color(0.12, 0.08, 0.12, 0.75)
			m.add_child(ic)
			m.add_child(_lab(str(int(q.prof)), Color("7a4a24")))
		c.add_child(m)
		if aberta:
			var g := GridContainer.new()
			g.columns = 9
			for a in range(de, mini(ate, int(Estado.s.andar_max)) + 1):
				if a == 1 or a % 5 == 0: g.add_child(_bt(str(a), func():
					fecha()
					mundo.viaja("mina", Vector2.ZERO, a)))
			c.add_child(g)
		else: c.add_child(_lab("Chegue ao andar %d para abrir" % de))
		v.add_child(cx)

func _p_amigos() -> void:
	var v := _janela("Moradores do vale", 380, 230)
	for k in Dados.j.vila:
		var p: Dictionary = Dados.j.vila[k]
		var h := HBoxContainer.new()
		h.add_child(_ic("r_v" + k, 40))
		var c := VBoxContainer.new()
		c.add_theme_constant_override("separation", -3)
		c.add_child(_lab("%s, %s%s" % [p.nome, p.papel.to_lower(), ". Casou com você" if Estado.s.par == k else ". Namora com você" if Estado.s.namoro == k else ""]))
		var co := HBoxContainer.new()
		co.add_theme_constant_override("separation", -5)
		for i in 10: co.add_child(_ic("i_coracao" if i < Estado.coracoes(k) else "i_vazio", 16))
		c.add_child(co)
		c.add_child(_lab("Gosta de " + ", ".join(p.ama.map(func(i): return Dados.item(i).nome.to_lower())) if Estado.coracoes(k) >= 1 else "Converse mais para saber do que gosta", Color("96602c")))
		h.add_child(c)
		v.add_child(h)

func _p_niveis() -> void:
	var v := _janela("Níveis", 380, 230)
	v.add_child(_lab("Nível %d. Faltam %d de experiência." % [int(Estado.s.nv), maxi(0, Estado.xp_para(int(Estado.s.nv)) - int(Estado.s.xp))], VERDE))
	for n in range(2, int(Dados.j.nv_max) + 1):
		var l := Estado.novidades(n)
		var h := HBoxContainer.new()
		h.add_child(_lab("%2d" % n, VERDE if Estado.s.nv >= n else VERM))
		for q in l: h.add_child(_ic(q[1], 26))
		if l.is_empty(): h.add_child(_lab("Mais energia e vida"))
		v.add_child(h)
		if not l.is_empty(): v.add_child(_lab(", ".join(l.map(func(q): return q[0])), Color("96602c"), 330))

## Construções da fazenda que aparecem no mapa quando já existem: [obra, nome, x, y, tamanho].
const NO_MAPA := [["galinheiro", "Galinheiro", 23, 11.7, 48, 46], ["estabulo", "Estábulo", 45, 11.7, 60, 50], ["oficina", "Oficina", 40.8, 36.8, 62, 54], ["apiario", "Apiário", 21.5, 33.6, 60, 62]]
const DICA_LUGAR := {"casa": "Sua casa. Durma na cama para salvar o jogo.", "mina": "Minérios, pedras preciosas e monstros. Abre no nível 3.", "lago": "Bom lugar para pescar.", "cidade": "Siga a estrada até o fim para ir à vila.", "fazenda": "Siga a estrada até o fim para voltar.", "praca": "Praça da fonte, onde acontecem as festas.", "rio": "Peixes diferentes dos do lago.", "praia": "Areia, mar e píer. Aqui mordem os peixes do mar.", "parque": "Escorregador, balanço e gangorra. As crianças brincam aqui.", "campo": "O futebol da criançada, toda tarde.", "sorvete": "Carrinho de sorvete.",
	"bar": "Sucos, petiscos e música.", "supermercado": "As prateleiras mudam todo dia.", "casa_pesca": "Iscas e peças para a vara.", "floricultura": "Flores para dar de presente.",
	"galinheiro": "Galinhas, patos e coelhos.", "estabulo": "Vacas, cabras, ovelhas e porcos.", "oficina": "Faz queijo, tecido e outros produtos.", "apiario": "As abelhas fazem mel."}

func _p_mapa() -> void:
	mundo.Mapinha.gera(mundo)
	var m: String = mundo.mapa
	if mundo.dentro: m = "fazenda" if Cidade.CASAS[m].get("fazenda", false) else "vila"
	painel_nome = "mapa"
	var nome: String = {"fazenda": String(Estado.s.fazenda), "vila": "Vila Girassol", "mina": "Mina, andar %d: %s" % [mundo.andar, Dados.j.temas[mundo._tema()][1]]}[m]
	_janela("", 0)
	painel.get_child(1).queue_free()
	var tam: Vector2 = Dados.tamanho(mundo.piso if m == "mina" else m) / 4.0
	var q := Control.new()
	q.size = Vector2(tam.x + 176, tam.y + 48)
	painel.add_child(q)
	q.set_anchors_and_offsets_preset(Control.PRESET_CENTER, Control.PRESET_MODE_KEEP_SIZE)
	q.position = q.position.round()
	var f := tema.default_font
	var r: Control = mundo.Mapinha.new()
	var lado := Vector2(tam.x + 28, 34)
	q.draw.connect(func():
		var z := q.size
		q.draw_rect(Rect2(4, 18, z.x - 2, z.y - 14), Color(0.1, 0.03, 0.08, 0.4))
		q.draw_rect(Rect2(0, 12, z.x, z.y - 12), Color("3a1a10"))
		q.draw_rect(Rect2(2, 14, z.x - 4, z.y - 16), Color("b8743c"))
		for i in int(z.y / 6) - 3: q.draw_rect(Rect2(6 + i * 97 % int(z.x - 100), 17 + i * 6, 40 + i * 31 % 50, 1), Color("9c5c2c") if i % 3 else Color("d49858"))
		q.draw_rect(Rect2(2, 14, z.x - 4, 2), Color("f0b870"))
		q.draw_rect(Rect2(2, z.y - 5, z.x - 4, 3), Color("7c4422"))
		# moldura do mapa
		q.draw_rect(Rect2(10, 32, tam.x + 8, tam.y + 8), Color("4a2010"))
		q.draw_rect(Rect2(11, 33, tam.x + 6, tam.y + 6), Color("ffd890"))
		q.draw_rect(Rect2(13, 35, tam.x + 2, tam.y + 2), Color("4a2010"))
		# papel ao lado
		q.draw_rect(Rect2(lado - Vector2(2, 2), Vector2(140, tam.y + 8)), Color("4a2010"))
		q.draw_rect(Rect2(lado - Vector2(1, 1), Vector2(138, tam.y + 6)), Color("fbe4b4"))
		q.draw_rect(Rect2(lado - Vector2(1, 1), Vector2(138, 2)), Color("e4bc7c"))
		# faixa do título
		var tw := f.get_string_size(nome, 0, -1, 14).x
		var cx := roundf(tam.x / 2 + 14)
		for l in [-1, 1]:
			var x: float = cx + l * (tw / 2 + 14)
			q.draw_colored_polygon(PackedVector2Array([Vector2(x - l * 4, 5), Vector2(x + l * 20, 5), Vector2(x + l * 13, 15), Vector2(x + l * 20, 25), Vector2(x - l * 4, 25)]), Color("8c1c28"))
		q.draw_rect(Rect2(cx - tw / 2 - 16, 0, tw + 32, 24), Color("5a1018"))
		q.draw_rect(Rect2(cx - tw / 2 - 14, 2, tw + 28, 20), Color("d83c40"))
		q.draw_rect(Rect2(cx - tw / 2 - 14, 2, tw + 28, 2), Color("ff8c80"))
		q.draw_string(f, Vector2(roundf(cx - tw / 2) + 1, 18), nome, 0, -1, 14, Color("7c1420"))
		q.draw_string(f, Vector2(roundf(cx - tw / 2), 17), nome, 0, -1, 14, Color("fff4d0"))
		_ficha_mapa(q, f, lado + Vector2(6, 14), m, r))
	r.mundo = mundo
	r.ui = self
	r.grande = true
	r.position = Vector2(14, 36)
	r.size = tam
	r.clip_contents = true
	# id, nome escrito e onde fica, em pontos do mapa (8 por bloco)
	var l := []
	if m == "vila":
		for k in Cidade.CASAS:
			var c: Dictionary = Cidade.CASAS[k]
			if c.has("fazenda"): continue
			var w: float = c.larg * 0.33 + 6
			l.append([k, c.nome if Cidade.DONO.has(k) else "", Rect2(c.x * 8 - w, c.y * 8 - 54, w * 2, 56)])
		l.append(["praca", "", Rect2(37 * 8, 29 * 8, 16 * 8, 11 * 8)])
		l.append(["rio", "", Rect2(64 * 8, 20 * 8, 4 * 8, 24 * 8)])
		l.append(["praia", "Praia", Rect2(16 * 8, 63.6 * 8, 40 * 8, 6 * 8)])
		l.append(["parque", "", Rect2(97 * 8, 19 * 8, 11 * 8, 8.4 * 8)])
		l.append(["campo", "", Rect2(97 * 8, 38 * 8, 11 * 8, 8.4 * 8)])
		l.append(["fazenda", "< Fazenda", Rect2(4, 32.5 * 8, 50, 26)])
	elif m == "fazenda":
		l = [["casa", "Casa", Rect2(28 * 8, 34, 58, 62)], ["mina", "Mina", Rect2(53.6 * 8, 60, 38, 32)], ["lago", "Lago", Rect2(51 * 8, 17.6 * 8, 17 * 8, 8 * 8)], ["cidade", "Vila >", Rect2(67 * 8, 11 * 8, 5 * 8, 24)]]
		for n in NO_MAPA:
			if int(Estado.s.obras[n[0]]) > 0: l.append([n[0], n[1], Rect2(n[2] * 8 - n[4] / 2.0, n[3] * 8 - n[5], n[4], n[5])])
	r.lugares = l
	q.add_child(r)
	var bx := _bt("X", fecha)
	bx.position = Vector2(q.size.x - 30, 4)
	q.add_child(bx)
	var tm := Timer.new()
	tm.wait_time = 0.1
	tm.autostart = true
	tm.timeout.connect(q.queue_redraw)
	q.add_child(tm)

## O papel ao lado do mapa: o lugar debaixo do mouse ou, sem nenhum, a legenda.
func _escreve(q: Control, f: Font, p: Vector2, s: String, cor: Color, larg := 126.0) -> float:
	q.draw_multiline_string(f, p, s, 0, larg, 14, -1, cor)
	return f.get_multiline_string_size(s, 0, larg, 14).y + 3
func _ficha_mapa(q: Control, f: Font, p: Vector2, m: String, r: Control) -> void:
	var k: String = r.sobre
	if k != "":
		var casa: Dictionary = Cidade.CASAS.get(k, {})
		var n: String = casa.get("nome", {"mina": "Mina", "lago": "Lago", "cidade": "Vila Girassol", "fazenda": String(Estado.s.fazenda), "praca": "Praça", "rio": "Rio", "praia": "Praia", "parque": "Parquinho", "campo": "Campinho"}.get(k, ""))
		for x in NO_MAPA:
			if x[0] == k: n = x[1]
		p.y += _escreve(q, f, p, n, VERM)
		if DICA_LUGAR.has(k): p.y += _escreve(q, f, p, DICA_LUGAR[k], ESCURO)
		if not casa.is_empty() and not casa.has("fazenda"):
			p.y += _escreve(q, f, p, "Aberto agora" if mundo.aberta(k) else "Fechado agora", VERDE if mundo.aberta(k) else VERM)
			p.y += _escreve(q, f, p, "Das %dh às %dh" % [casa.abre, casa.fecha if casa.fecha <= 24 else casa.fecha - 24], ESCURO)
			var tem := []
			for v in Dados.j.vila:
				if v != Estado.s.par and mundo.agenda(v) == "@" + k: tem.append(v)
			if not tem.is_empty():
				p.y += 4
				p.y += _escreve(q, f, p, "Lá dentro:", VERM)
				for v in tem:
					q.draw_texture_rect(Arte.tex("r_" + ("" if Arte.existe("r_" + v) else "v") + v), Rect2(p + Vector2(0, -11), Vector2(22, 22)), false)
					q.draw_string(f, p + Vector2(28, 5), Dados.j.vila[v].nome, 0, 96, 14, ESCURO)
					p.y += 25
		return
	p.y += _escreve(q, f, p, "Legenda", VERM)
	var itens := [["voce", "Você"]]
	if m == "mina": itens += [["ff5040", "Monstro"], ["8c8490", "Pedra"], ["f08840", "Bronze"], ["88b0e8", "Ferro"], ["f4f8ff", "Prata"], ["ffd030", "Ouro"], ["9878ff", "Estelar"], ["ff70d0", "Pedra preciosa"]]
	else: itens += [["gente", "Moradores"], ["f8f0e0", "Animais"]]
	for x in itens:
		var c := p + Vector2(8, -4)
		match x[0]:
			"voce", "gente": pass
			_:
				q.draw_circle(c, 4.0, Color("2a1418"))
				q.draw_circle(c, 3.0, Color(x[0]))
		if x[0] in ["voce", "gente"]:
			q.draw_circle(c, 7.5, Color("34181c"))
			q.draw_circle(c, 6.5, Color("e8402e") if x[0] == "voce" else Color("ffd84c"))
			q.draw_circle(c, 5.0, Color("fff0c4"))
			var g := Arte.tex("g_t%d_f0" % int(Estado.s.visual) if x[0] == "voce" else "g_vlia_f0")
			q.draw_texture_rect_region(g, Rect2(c - Vector2(5, 5), Vector2(10, 9.5)), Rect2((g.get_width() - 18) / 2.0, 1, 18, 17))
		q.draw_string(f, p + Vector2(22, 1), x[1], 0, 104, 14, ESCURO)
		p.y += 18
	p.y += 6
	p.y += _escreve(q, f, p, "O escuro é o que falta explorar." if m == "mina" else "Passe o mouse num lugar para saber mais.", Color("96602c"))

func _p_ajuda() -> void:
	var v := _janela("Como jogar", 390, 230)
	for s in ["Andar: W A S D ou setas. Segure Shift para correr.", "Usar o que está na mão: clique esquerdo ou espaço. Segure para repetir. Clicou longe? O personagem vai até lá.", "Falar, colher, abrir e entrar: E ou clique direito.", "Trocar item: 1 a 0, roda do mouse ou clique na barra.", "Mochila: I ou Tab. Mapa: M. Menu: Esc. Tela cheia: F11.", "",
		"Roça: are com a enxada, plante a semente e regue todo dia. Chuva rega sozinha.", "Venda na caixa ao lado da casa. O dinheiro chega quando você dorme.", "Cidade: siga a estrada a leste. Ande até uma porta para entrar. Nas lojas, chegue perto da bancada e aperte E para comprar.", "O dia: manhã até 12h, tarde até 18h, depois noite. Entre em casa e durma na cama para começar outro dia às 6h.", "Cozinha: use o fogão de casa para fazer pratos e a geladeira para guardar comida. Comer devolve energia: clique em Comer na geladeira, ou com o botão direito na mochila.", "Em casa, a TV mostra o tempo de amanhã e o calendário mostra festas e aniversários.", "São 4 estações de 14 dias. Cada planta só cresce na estação dela.", "Terreno: machado corta árvores, foice corta mato, picareta quebra pedras, enxada tira a grama. A semente de grama põe a grama de volta.", "Mina: quebre as pedras coloridas com a picareta para juntar bronze, ferro, prata e ouro. Leve ao Bento, na ferraria, para melhorar enxada, regador, espada e as outras ferramentas.", "Namoro: converse e dê presentes. Com 6 corações, dê um buquê. Com 9, peça em casamento.", "Obras: use a caixa de correio ou as placas dos lotes.", "Pesca: use a vara de frente para a água. Quando fisgar (!), aperte de novo e segure para manter a barra sobre o peixe.", "Mina: quebre pedras até achar a escada. A cada 25 andares há um guardião.", "Vá dormir antes das 2 da manhã, senão você desmaia e perde moedas."]:
		v.add_child(_lab(s, ESCURO, 350))

func _p_menu() -> void:
	var v := _janela("Vila Girassol", 330)
	v.add_child(_bt("Continuar", fecha))
	var g := GridContainer.new()
	g.columns = 2
	g.add_theme_constant_override("h_separation", 5)
	g.add_theme_constant_override("v_separation", 5)
	v.add_child(g)
	for q in [["Mochila", "mochila"], ["Diário da história", "diario"], ["Níveis", "niveis"], ["Moradores", "amigos"], ["Livro de peixes", "peixes"], ["Isca e acessório", "isca"], ["Calendário", "calendario"], ["Ajuda", "ajuda"]]: g.add_child(_bt(q[0], abre.bind(q[1])))
	g.add_child(_bt("Sons: " + ("ligados" if Som.ligado else "desligados"), func():
		Som.ligado = not Som.ligado
		Estado.s.som = Som.ligado
		_refaz()))
	g.add_child(_bt("Música: " + ("ligada" if Som.musica else "desligada"), func():
		Som.musica = not Som.musica
		Estado.s.musica = Som.musica
		_refaz()))
	g.add_child(_bt("Câmera: " + ["longe", "média", "perto"][int(Estado.s.get("camera", 1))], func():
		Estado.s.camera = (int(Estado.s.get("camera", 1)) + 1) % 3
		mundo._ajusta()
		_refaz()))
	g.add_child(_bt("Tela cheia", _tela_cheia))
	g.add_child(_bt("Salvar e sair", func():
		mundo.guarda()
		get_tree().quit()))
	for q in g.get_children():
		q.custom_minimum_size.x = 148
		q.size_flags_horizontal = Control.SIZE_EXPAND_FILL

# ---------- conversa ----------
func conversa(id: String, fala := "") -> void:
	var p: Dictionary = Dados.j.vila[id]
	var s := Estado.s
	if fala == "" and Historia.alvo() == id:
		s.falou[id] = true
		capitulo()
		return
	if fala == "":
		if not s.falou.has(id):
			s.falou[id] = true
			s.amigos[id] = int(s.amigos.get(id, 0)) + 20
			Estado.xp(2)
			if s.par != id:
				var ja: Dictionary = s.get("conheceu", {})
				ja[id] = true
				s["conheceu"] = ja
				Estado.marca("falou", ja.size())
		if Estado.aniversario(Estado.estacao(), Estado.dia_estacao()) == id and s.par != id: fala = "Hoje é meu aniversário! Que bom que você apareceu."
		else: fala = Dados.j.fala_par if s.par == id else FALA_NAMORO[randi() % FALA_NAMORO.size()] if s.namoro == id and randf() < 0.7 else _comentario() if randf() < 0.35 else p.falas[randi() % p.falas.size()] if randf() < 0.8 or Estado.coracoes(id) < 3 else Dados.j.fala_amigo
	Som.toca("fala")
	painel_nome = "fala"
	fecha()
	painel_nome = "fala"
	painel = Control.new()
	painel.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.add_child(painel)
	var c := PanelContainer.new()
	c.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
	c.custom_minimum_size = Vector2(470, 118)
	c.offset_left = -235
	c.offset_right = 235
	c.offset_top = -124
	c.offset_bottom = -6
	painel.add_child(c)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 8)
	c.add_child(h)
	var r := _ic("r_v" + id, 90)
	h.add_child(r)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(v)
	v.add_child(_lab("%s · %d de 10 corações" % [p.nome, Estado.coracoes(id)], VERM))
	var l := _lab(fala, ESCURO, 340)
	l.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(l)
	var b := HBoxContainer.new()
	v.add_child(b)
	var it := Estado.na_mao()
	if it != "" and not (Dados.item(it).cat in ["ferramenta", "semente", "colocar"]) and not s.presente.has(id):
		b.add_child(_bt("Dar " + Dados.item(it).nome.to_lower(), _presente.bind(id, it)))
	if p.casa and s.par == "" and s.namoro == "" and Estado.coracoes(id) >= 6:
		b.add_child(_bt("Pedir em namoro" if Estado.tem("buque") > 0 else "Namoro: leve um buquê", _namorar.bind(id), Estado.tem("buque") > 0))
	if s.namoro == id or s.par == id:
		if not s.abraco: b.add_child(_bt("Abraçar", _abraca.bind(id)))
	if s.namoro == id and s.par == "" and Estado.coracoes(id) >= 9:
		b.add_child(_bt("Casar (%s)" % _mil(Dados.j.custo_casamento) if int(s.obras.casa) > 0 else "Casar: falta o quarto de casal", _casar.bind(id), s.g >= Dados.j.custo_casamento and int(s.obras.casa) > 0))
	elif s.namoro == id and s.par == "":
		b.add_child(_bt("Terminar", _pergunta.bind("Terminar o namoro com %s?" % p.nome, "Terminar", func(): s.namoro = "")))
	if s.par == id and s.filho.is_empty() and int(s.obras.casa) >= 3 and int(s.dia) - int(s.casou_dia) >= 3:
		b.add_child(_bt("Ter um filho", abre.bind("filho")))
	b.add_child(_bt("Tchau", fecha))

func _presente(id: String, it: String) -> void:
	if not Estado.tira(it): return
	var ama: bool = it in Dados.j.vila[id].ama
	Estado.s.presente[id] = true
	var ruim: bool = Dados.item(it).cat in ["material", "monstro", "racao", "isca"]
	var niver: bool = Estado.aniversario(Estado.estacao(), Estado.dia_estacao()) == id
	Estado.s.amigos[id] = maxi(0, int(Estado.s.amigos.get(id, 0)) + (100 if ama else -10 if ruim else 35) * (3 if niver and not ruim else 1))
	Estado.conta("presenteou")
	Estado.xp(8 if ama else 3)
	if not ruim: mundo._coracao(mundo.jogador.position)
	Som.toca("presente")
	conversa(id, ("Você lembrou do meu aniversário! " if niver else "") + ("Eu adoro isso! Como você adivinhou?" if ama else "Ah... que diferente. Vou guardar." if ruim else "Que gentileza! Gostei muito do presente."))

const FALA_NAMORO := ["Estava pensando em você. Coincidência boa, não é?", "Guardei o buquê num vaso. Está na janela.", "Vamos ver a praça de noite? As luzes ficam lindas.", "Quando você chega, o dia melhora."]

func _namorar(id: String) -> void:
	if not Estado.tira("buque"): return
	Estado.s.namoro = id
	Estado.s.amigos[id] = int(Estado.s.amigos.get(id, 0)) + 50
	Estado.xp(60)
	Som.toca("nivel")
	fecha()
	mundo._coracao(mundo.jogador.position)
	texto("Namoro", "%s aceitou o buquê e agora é %s! Converse todo dia, dê abraços e presentes. Com 9 corações e o quarto de casal em casa, vocês podem se casar." % [Dados.j.vila[id].nome, "sua namorada" if Dados.j.vila[id].sexo == "f" else "seu namorado"])

func _abraca(id: String) -> void:
	Estado.s.abraco = true
	Estado.s.energia = minf(Estado.energia_max(), Estado.s.energia + 20)
	Estado.s.amigos[id] = int(Estado.s.amigos.get(id, 0)) + 10
	mundo._coracao(mundo.jogador.position)
	Som.toca("colhe")
	aviso("+20 de energia", "coracao")
	conversa(id, "Agora sim, o dia pode continuar.")

func _p_filho() -> void:
	var v := _janela("Um filho na família", 300)
	v.add_child(_lab("O berço já está no quarto das crianças. Como vai se chamar?", ESCURO, 270))
	var nome := LineEdit.new()
	nome.placeholder_text = "Nome"
	nome.max_length = 12
	v.add_child(nome)
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	for q in [["Menino", 0, "Bento"], ["Menina", 1, "Aurora"]]:
		h.add_child(_bt(q[0], func():
			var n: String = nome.text.strip_edges()
			Estado.s.filho = {"nome": n if n != "" else "Tomé" if q[1] == 0 else "Aurora", "tipo": q[1], "dia": int(Estado.s.dia) + 1}
			Som.toca("nivel")
			texto("Um filho na família", "%s chega amanhã de manhã." % Estado.s.filho.nome)))
	v.add_child(h)

# ---------- TV, calendário e plantas ----------
func _p_tv() -> void:
	if aba == "": aba = "clima"
	var v := _janela("TV do Vale", 330)
	_abas(v, [["clima", "Tempo"], ["roca", "Roça"]])
	var s := Estado.s
	if aba == "roca":
		var e := Estado.estacao()
		var n := func(q: int) -> String:
			var l := []
			for k in Dados.j.plantas:
				if int(Dados.j.plantas[k].est) == q: l.append(Dados.item(k).nome.to_lower())
			return ", ".join(l)
		v.add_child(_lab("Agora, %s, é tempo de plantar: %s." % [NA_EST[e], n.call(e)], ESCURO, 300))
		v.add_child(_lab("Faltam %d dias para virar a estação. O que não for colhido até lá seca." % (int(Dados.j.dias_estacao) - Estado.dia_estacao() + 1), VERM, 300))
		v.add_child(_lab("Depois, %s: %s." % [NA_EST[(e + 1) % 4], n.call((e + 1) % 4)], ESCURO, 300))
		return
	var d := int(s.dia)
	var am := Estado.clima_txt(d + 1, s.amanha)
	var est: int = int((d + 1) / int(Dados.j.dias_estacao)) % 4
	var c := Control.new()
	c.custom_minimum_size = Vector2(300, 120)
	c.clip_contents = true
	var tela := Control.new()
	c.add_child(tela)
	tela.draw.connect(_desenha_previsao.bind(tela, am, est))
	get_tree().process_frame.connect(tela.queue_redraw)
	tela.tree_exiting.connect(func(): get_tree().process_frame.disconnect(tela.queue_redraw))
	v.add_child(c)
	v.add_child(_lab("Amanhã: %s, %d graus. %s" % [{"ensolarado": "dia de sol", "chuva": "chuva o dia todo", "neve": "neve o dia todo"}[am], [22, 31, 19, 4][est] + (d * 7 + 3) % 6 - (5 if s.amanha else 0), {"ensolarado": "Não esqueça de regar as plantas.", "chuva": "A roça vai se regar sozinha.", "neve": "Agasalhe-se bem. Bom dia para a mina."}[am]], ESCURO, 300))
	v.add_child(_lab("Hoje: %s." % {"ensolarado": "sol", "chuva": "chuva", "neve": "neve"}[Estado.clima_txt(d, s.chuva)], Color("96602c")))

func _desenha_previsao(c: Control, clima_: String, est: int) -> void:
	var sol := clima_ == "ensolarado"
	c.draw_rect(Rect2(0, 0, 300, 120), Color("5a2a12"))
	for i in 16: c.draw_rect(Rect2(3, 3 + i * 7, 294, 7), (Color("58b4f0") if sol else Color("6a7c98")).lerp(Color("d8f4ff") if sol else Color("aebccc"), i / 15.0))
	if sol:
		for i in 12:
			var a := t * 0.4 + i * TAU / 12
			c.draw_line(Vector2(58, 34) + Vector2.from_angle(a) * 21, Vector2(58, 34) + Vector2.from_angle(a) * (27 + 2 * sin(t * 3 + i)), Color("ffe878"), 3)
		c.draw_circle(Vector2(58, 34), 17, Color("f8b830"))
		c.draw_circle(Vector2(57, 33), 15, Color("ffe060"))
	for i in (2 if sol else 6):
		var x := fmod(i * 67.0 + t * (6 + i) + 40, 360.0) - 40
		var y := 18.0 + i * 13 % 26
		var cor := Color("ffffff") if sol else Color("8c98ac")
		for q in [[0, 6, 9], [12, 0, 12], [26, 5, 10]]: c.draw_circle(Vector2(x + q[0], y + q[1]).round(), q[2], cor)
		c.draw_rect(Rect2(roundf(x) - 6, y + 6, 40, 9), cor.darkened(0.06))
	var verde: Color = [Color("6cc42c"), Color("4cb42c"), Color("d08c30"), Color("eef4f8")][est]
	for x in range(3, 297, 3):
		var h := 24.0 + 7 * sin(x * 0.03) + 3 * sin(x * 0.09)
		c.draw_rect(Rect2(x, 117 - h, 3, h), verde)
		c.draw_rect(Rect2(x, 117 - h, 3, 2), verde.lightened(0.25))
	var cs := Arte.tex("casa_neve" if est == 3 and Arte.existe("casa_neve") else "casa")
	c.draw_texture_rect(cs, Rect2(Vector2(222, 116 - cs.get_height() / 2.0 - 12).round(), cs.get_size() / 2.0), false)
	for q in [[20, 0], [150, 5], [186, 3]]:
		var a := Arte.tex("arvore_%d_%d" % [est, q[1]])
		c.draw_texture(a, Vector2(q[0], 104 - a.get_height()))
	if clima_ == "chuva":
		for i in 70:
			var p := Vector2(fmod(i * 47.3 - t * 60 + 9000, 294) + 3, fmod(i * 31.7 + t * 240, 110) + 3)
			c.draw_line(p, p + Vector2(-2, 7), Color(0.85, 0.94, 1.0, 0.75), 1)
	elif clima_ == "neve":
		for i in 60: c.draw_rect(Rect2((Vector2(fmod(i * 47.3 + sin(t + i) * 8 + 300, 292) + 3, fmod(i * 31.7 + t * 24, 112) + 3)).floor(), Vector2(2, 2)), Color.WHITE)
	c.draw_rect(Rect2(0, 0, 300, 120), Color("5a2a12"), false, 5)

func _p_calendario() -> void:
	var hoje := Estado.estacao()
	if aba == "": aba = str(hoje)
	var e := int(aba)
	var v := _janela("Calendário: ano %d" % Estado.ano(), 400)
	_abas(v, [["0", "Primavera"], ["1", "Verão"], ["2", "Outono"], ["3", "Inverno"]])
	var g := GridContainer.new()
	g.columns = 7
	g.add_theme_constant_override("h_separation", 2)
	g.add_theme_constant_override("v_separation", 2)
	for n in ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]:
		var l := _lab(n, Color("96602c"))
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		g.add_child(l)
	for d in range(1, int(Dados.j.dias_estacao) + 1):
		var c := Control.new()
		c.custom_minimum_size = Vector2(51, 48)
		var quem := Estado.aniversario(e, d)
		c.draw.connect(func():
			var h: bool = e == hoje and d == Estado.dia_estacao()
			c.draw_rect(Rect2(0, 0, 51, 48), VERM if h else Color("b8733a"))
			c.draw_rect(Rect2(2, 2, 47, 44), Color("fff0a8") if h else Color("fbe8c4") if e != hoje or d > Estado.dia_estacao() else Color("dcc098"))
			if quem != "": c.draw_texture_rect(Arte.tex("r_v" + quem), Rect2(14, 9, 35, 35), false)
			if d == 10: c.draw_texture_rect(Arte.item("flor"), Rect2(15, 10, 32, 32), false)
			if h: c.draw_texture(Arte.item("chuva" if Estado.s.chuva and e != 3 else "neve" if Estado.s.chuva else "sol"), Vector2(1, 27))
			c.draw_string(tema.default_font, Vector2(5, 15), str(d), 0, -1, 14, VERM if h else ESCURO))
		g.add_child(c)
	v.add_child(g)
	var l := ["Hoje: %s, dia %d." % [Dados.j.estacoes[hoje].to_lower(), Estado.dia_estacao()], "Dia 10: %s." % Dados.j.festas[e].nome]
	for d in range(1, 15):
		var q := Estado.aniversario(e, d)
		if q != "": l.append("Dia %d: %s faz aniversário." % [d, Dados.j.vila[q].nome])
	v.add_child(_lab(" ".join(l), ESCURO, 370))

func _plantas_ano(v: Control) -> void:
	for e in [0, 1, 2, 3, -1]:
		v.add_child(_lab("O ano todo" if e < 0 else Dados.j.estacoes[e] + (" (agora)" if e == Estado.estacao() else ""), VERM if e == Estado.estacao() else VERDE))
		for k in Dados.j.plantas:
			var p: Dictionary = Dados.j.plantas[k]
			if int(p.est) == e: _linha(v, "i_" + k, Dados.item(k).nome, "%d dias%s. Semente: %d. Vende por %d%s" % [int(p.dias), ", dá de novo a cada %d" % int(p.rebrota) if p.rebrota > 0 else "", int(p.semente), Estado.preco(k), "" if Estado.s.nv >= p.nv else ". Libera no nível %d" % int(p.nv)], {}, "", false, Callable())

func _p_plantas() -> void:
	_plantas_ano(_janela("Livro das plantas", 400, 230))

func _casar(id: String) -> void:
	if not Estado.paga({"g": Dados.j.custo_casamento}): return
	Estado.s.par = id
	Estado.s.namoro = ""
	Estado.s.casou_dia = Estado.s.dia
	Estado.conta("casou")
	Estado.xp(200)
	Som.toca("nivel")
	texto("Casamento", "%s disse sim! A vila inteira jogou pétalas na praça. A partir de amanhã, %s mora com você, fica em casa de noite e rega até 12 plantas por dia." % [Dados.j.vila[id].nome, Dados.j.vila[id].nome])

# ---------- pescaria ----------
func pescar(peixe: String, f: Callable) -> void:
	var c := Control.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(c)
	var facil := 1.0 + int(Estado.s.ferr.vara) * 0.18 + Estado.efeito("pesca") + (0.25 if Estado.sala("aquario") else 0.0)
	minijogo = _luta(peixe, facil)
	minijogo.merge({"no": c, "id": peixe, "f": f})
	c.draw.connect(_desenha_pesca)

## Quanto mais raro: o peixe é mais rápido, a barra é menor e a linha cansa antes.
func _luta(peixe: String, facil: float) -> Dictionary:
	var p: Dictionary = Dados.j.peixes[peixe]
	return {"alvo": 0.5, "peixe": 0.3, "vel": 0.0, "barra": 0.2, "tam": minf(0.6, 0.29 * facil * (1.0 + Estado.peca("boia") + (0.25 if Estado.s.acess == "boia" else 0.0)) * (1.0 - int(p.rar) * 0.05)), "ganha": 1.0 + Estado.peca("molinete"), "perde": (1.0 - Estado.peca("linha")) * (0.7 if Estado.s.acess == "chumbada" else 1.0), "k": 0.35, "dif": float(p.dif), "rar": int(p.rar), "muda": 0.5}

func _passo(m: Dictionary, dt: float, sobe: bool) -> bool:
	m.muda -= dt
	if m.muda <= 0.0:
		m.muda = randf_range(0.5, 1.4) / m.dif
		m.alvo = clampf(m.peixe + randf_range(-0.45, 0.45) * minf(1.4, m.dif), 0.03, 0.97)
	m.peixe = move_toward(m.peixe, m.alvo, dt * 0.42 * m.dif)
	m.vel += (2.3 if sobe else -2.1) * dt
	m.barra += m.vel * dt
	var teto: float = 1.0 - m.tam
	if m.barra <= 0.0 or m.barra >= teto:
		m.barra = clampf(m.barra, 0.0, teto)
		m.vel *= -0.25
	var dentro: bool = m.peixe >= m.barra - 0.02 and m.peixe <= m.barra + m.tam + 0.02
	m.k += dt * ((0.25 - m.rar * 0.022) * m.ganha if dentro else (-0.15 - m.rar * 0.02) * m.perde)
	return m.k >= 1.0 or m.k <= 0.0

func _minijogo(dt: float) -> void:
	var m := minijogo
	m["tique"] = m.get("tique", 0.0) - dt
	if m.tique <= 0.0 and (Input.is_action_pressed("usar") or Input.is_action_pressed("interagir")):
		m.tique = 0.24
		Som.toca("carretel", -9.0)
	m.no.queue_redraw()
	if _passo(m, dt, Input.is_action_pressed("usar") or Input.is_action_pressed("interagir")):
		var f: Callable = m.f
		m.no.queue_free()
		minijogo = {}
		f.call(m.k >= 1.0)

func _desenha_pesca() -> void:
	var m := minijogo
	if m.is_empty(): return
	var c: Control = m.no
	var j: Vector2 = mundo.jogador.get_global_transform_with_canvas().origin
	var esq: bool = mundo.dir == "d"
	var o := Vector2(roundf(clampf(j.x + (-96 if esq else 44), 6, c.size.x - 76)), roundf(clampf(j.y - 130, 26, c.size.y - 224)))
	var dentro: bool = m.peixe >= m.barra - 0.02 and m.peixe <= m.barra + m.tam + 0.02
	caixa_sb.draw(c.get_canvas_item(), Rect2(o, Vector2(68, 190)))
	var a := o + Vector2(10, 10)
	const H := 170.0
	# água em faixas, luz, areia e plantas do fundo
	c.draw_rect(Rect2(a - Vector2(1, 1), Vector2(30, H + 2)), ESCURO)
	for i in 10: c.draw_rect(Rect2(a + Vector2(0, i * 17), Vector2(28, 17)), Color("6cd0f4").lerp(Color("14407c"), i / 9.0))
	for i in 28:
		var y := 3.0 + sin(t * 3.0 + i * 0.5) * 1.5
		c.draw_rect(Rect2(a + Vector2(i, 0), Vector2(1, y)), Color("d8f6ff"))
	for i in 3:
		var x := 4.0 + i * 9 + sin(t * 0.7 + i) * 2.0
		c.draw_colored_polygon(PackedVector2Array([a + Vector2(x, 5), a + Vector2(x + 4, 5), a + Vector2(x - 1, 80), a + Vector2(x - 5 if x > 6 else 0.0, 80)]), Color(1, 1, 1, 0.09))
	c.draw_rect(Rect2(a + Vector2(0, H - 6), Vector2(28, 6)), Color("d8b070"))
	c.draw_rect(Rect2(a + Vector2(0, H - 6), Vector2(28, 1)), Color("f0d498"))
	for i in 3:
		for y in 14 + i * 5: c.draw_rect(Rect2(a + Vector2(3 + i * 10 + roundf(sin(t * 2.0 + y * 0.35 + i)), H - 7 - y), Vector2(2, 1)), Color("2f9a5a") if y % 3 else Color("5cc874"))
	for i in 5:
		var y := fmod(t * (14 + i * 4) + i * 37, H - 12)
		c.draw_rect(Rect2(a + Vector2(4 + i * 5 + roundf(sin(t * 3 + i)), H - 8 - y), Vector2(2, 2)), Color(1, 1, 1, 0.5))
	# zona de captura
	var zy := roundf(H - (m.barra + m.tam) * H)
	var zh := roundf(m.tam * H)
	var v := Color("8ee84c") if dentro else Color("58a83c")
	c.draw_rect(Rect2(a + Vector2(1, zy + 1), Vector2(26, zh - 2)), Color(v, 0.55))
	c.draw_rect(Rect2(a + Vector2(2, zy), Vector2(24, 2)), Color("d8ffb0") if dentro else v)
	c.draw_rect(Rect2(a + Vector2(2, zy + zh - 2), Vector2(24, 2)), v.darkened(0.25))
	c.draw_rect(Rect2(a + Vector2(0, zy + 2), Vector2(2, zh - 4)), v)
	c.draw_rect(Rect2(a + Vector2(26, zy + 2), Vector2(2, zh - 4)), v)
	# peixe
	var treme := Vector2(sin(t * 40.0), cos(t * 33.0)) * (1.0 if dentro else 0.0)
	c.draw_set_transform(a + Vector2(14, clampf(H - m.peixe * H, 10, H - 10)) + treme, sin(t * 9.0) * 0.16, Vector2(1.2, 1.2))
	if Arte.existe("f_" + m.id): c.draw_texture_rect(Arte.tex("f_" + m.id), Rect2(-10, -10, 20, 20), false)
	else: c.draw_texture(Arte.item(m.id), Vector2(-9, -9))
	c.draw_set_transform(Vector2.ZERO)
	# barra de captura
	var b := a + Vector2(36, 0)
	c.draw_rect(Rect2(b, Vector2(12, 144)), ESCURO)
	c.draw_rect(Rect2(b + Vector2(2, 2), Vector2(8, 140)), Color("3a1c14"))
	var h := roundf(140 * clampf(m.k, 0, 1))
	var cor := Color("e8483c").lerp(Color("f8c428"), clampf(m.k * 2, 0, 1)).lerp(Color("7cd840"), clampf(m.k * 2 - 1, 0, 1))
	c.draw_rect(Rect2(b + Vector2(2, 142 - h), Vector2(8, h)), cor)
	c.draw_rect(Rect2(b + Vector2(3, 142 - h), Vector2(2, h)), cor.lightened(0.45))
	m["gira"] = m.get("gira", 0.0) + (0.25 if Input.is_action_pressed("usar") or Input.is_action_pressed("interagir") else -0.06)
	c.draw_set_transform(b + Vector2(6, 158), m.gira, Vector2.ONE)
	c.draw_texture(Arte.tex("carretel"), Vector2(-10, -10))
	c.draw_rect(Rect2(6, -1, 7, 3), ESCURO)
	c.draw_set_transform(Vector2.ZERO)
	var tit: String = Dados.j.raridades[m.rar] + (": " + Dados.item(m.id).nome if Estado.s.peixes.has(m.id) else ": ???")
	var tw := tema.default_font.get_string_size(tit, 0, -1, 14).x
	var tp := Vector2(clampf(o.x + 34 - tw / 2, 6, c.size.x - tw - 8), o.y - 8)
	c.draw_rect(Rect2(tp + Vector2(-6, -13), Vector2(tw + 12, 18)), COR_RAR[m.rar].darkened(0.25))
	c.draw_rect(Rect2(tp + Vector2(-6, -13), Vector2(tw + 12, 1)), COR_RAR[m.rar].lightened(0.4))
	c.draw_string(tema.default_font, tp, tit, 0, -1, 14, Color.WHITE)
	var s := "Segure para subir a barra"
	var w := tema.default_font.get_string_size(s, 0, -1, 14).x
	var p := Vector2(clampf(o.x + 34 - w / 2, 6, c.size.x - w - 8), o.y + 206)
	c.draw_rect(Rect2(p + Vector2(-5, -13), Vector2(w + 10, 18)), Color(0.16, 0.08, 0.1, 0.8))
	c.draw_string(tema.default_font, p, s, 0, -1, 14, Color.WHITE)

# ---------- tela inicial ----------
var abertura: Control
func titulo() -> void:
	mundo.jogando = false
	hud.visible = false
	mundo.corpo.visible = false
	fecha()
	painel_nome = "titulo"
	var salvo = JSON.parse_string(FileAccess.get_file_as_string(Estado.ARQ)) if Estado.tem_salvo() else null
	var sub := ""
	var est := 0
	if salvo is Dictionary and salvo.has("inv"):
		var n := int(Dados.j.dias_estacao)
		est = int(int(salvo.dia) / n) % 4
		sub = "%s, dia %d, nível %d" % [Dados.j.estacoes[est], int(salvo.dia) % n + 1, int(salvo.nv)]
	if abertura == null:
		abertura = preload("res://scripts/abertura.gd").new()
		abertura.est = est
		raiz.add_child(abertura)
		raiz.move_child(abertura, 0)
	abertura.mostra_nome = true
	painel = Control.new()
	painel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(painel)
	painel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var qf: Control = abertura.quadro_fazenda(salvo if sub != "" else null)
	painel.add_child(qf)
	qf.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP, Control.PRESET_MODE_KEEP_SIZE)
	qf.position += Vector2(-206, 138)
	var qd: Control = abertura.quadro_dica()
	painel.add_child(qd)
	qd.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP, Control.PRESET_MODE_KEEP_SIZE)
	qd.position += Vector2(206, 138)
	var ft: Control = abertura.faixa_teclas()
	painel.add_child(ft)
	ft.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	ft.offset_top = -21
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 5)
	painel.add_child(v)
	v.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP)
	v.grow_horizontal = Control.GROW_DIRECTION_BOTH
	v.offset_top = 138
	if sub != "":
		v.add_child(abertura.placa("Continuar", sub, "i_casa", func():
			if Estado.carregar():
				comeca()
				if not Historia.est().viu: prologo(func(): pass)
			else: _p_novo()))
		v.add_child(abertura.placa("Novo jogo", "", "i_nabo", _pergunta_titulo))
	else: v.add_child(abertura.placa("Novo jogo", "", "i_nabo", _p_novo))
	v.add_child(abertura.placa("Como jogar", "", "i_carta", func():
		abertura.mostra_nome = false
		abre("ajuda")))
	v.add_child(abertura.placa("Tela cheia", "", "i_sol", _tela_cheia))
	v.add_child(abertura.placa("Sair", "", "i_botas", func(): get_tree().quit()))
	painel.modulate.a = 0.0
	painel.create_tween().tween_property(painel, "modulate:a", 1.0, 0.5).set_delay(0.0 if abertura.t > 1.0 else 0.6)

func _pergunta_titulo() -> void:
	painel_nome = "pergunta"
	var v := _janela("", 270, 0.0, false)
	v.add_child(_lab("Já existe uma fazenda salva. O novo jogo toma o lugar dela na primeira noite.", ESCURO, 246))
	v.add_child(_bt("Começar outra", _p_novo))
	v.add_child(_bt("Voltar", titulo))
	if abertura: abertura.mostra_nome = false

var _vis := 0
## [apelido, descrição, desenho do presente, texto do presente, {itens}]
const HEROIS := [
	["Espírito aventureiro", "Quer descobrir o que há no fundo da mina.", "i_cobre", "6 minérios de bronze", {"cobre": 6}],
	["Mão na massa", "Conserta e constrói de tudo.", "i_madeira", "25 madeiras e 10 pedras", {"madeira": 25, "pedra": 10}],
	["Dedo verde", "Tudo o que planta cresce bonito.", "i_sem_batata", "8 sementes de batata", {"sem_batata": 8}],
	["Alma de pescador", "Paciência de sobra e um bom café.", "i_g", "150 moedas a mais", {"g": 150}],
	["Coração da mata", "Conhece cada flor e cada bicho.", "i_flor", "5 flores para presentear", {"flor": 5}]]
const NOMES := ["Ariel", "Noa", "Cauã", "Luar", "Rubi", "Dani", "Iara", "Gael", "Sol", "Téo", "Nina", "Jaci"]
const SITIOS := ["Girassol", "Boa Esperança", "Três Riachos", "Pé de Serra", "Lua Cheia", "Recanto Feliz", "Ipê Amarelo", "Santa Colheita"]
var _giro_h := 0.0
func _p_novo() -> void:
	painel_nome = "novo"
	if abertura: abertura.mostra_nome = false
	fecha()
	painel_nome = "novo"
	painel = Control.new()
	painel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(painel)
	painel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var q := Control.new()
	q.size = Vector2(560, 316)
	painel.add_child(q)
	q.set_anchors_and_offsets_preset(Control.PRESET_CENTER, Control.PRESET_MODE_KEEP_SIZE)
	var f := tema.default_font
	# quadro de madeira, faixa do título e papel
	q.draw.connect(func():
		q.draw_rect(Rect2(5, 21, 554, 295), Color(0.1, 0.03, 0.08, 0.35))
		q.draw_rect(Rect2(0, 14, 556, 296), Color("3a1a10"))
		q.draw_rect(Rect2(2, 16, 552, 292), Color("b8743c"))
		for i in 58: q.draw_rect(Rect2(6 + i * 97 % 470, 18 + i * 5, 40 + i * 31 % 40, 1), Color("9c5c2c") if i % 3 else Color("d49858"))
		q.draw_rect(Rect2(2, 16, 552, 2), Color("f0b870"))
		q.draw_rect(Rect2(2, 304, 552, 4), Color("7c4422"))
		q.draw_rect(Rect2(10, 34, 536, 230), Color("5a2a12"))
		q.draw_rect(Rect2(12, 36, 532, 226), Color("fbe4b4"))
		q.draw_rect(Rect2(12, 36, 532, 3), Color("e4bc7c"))
		for c in [Vector2(5, 20), Vector2(546, 20), Vector2(5, 298), Vector2(546, 298)]:
			q.draw_rect(Rect2(c, Vector2(5, 5)), Color("5a3a2a"))
			q.draw_rect(Rect2(c + Vector2(1, 1), Vector2(2, 2)), Color("ffe08a"))
		for l in [-1, 1]:
			var x = 280.0 + l * 128
			q.draw_colored_polygon(PackedVector2Array([Vector2(x - l * 6, 6), Vector2(x + l * 26, 6), Vector2(x + l * 17, 17), Vector2(x + l * 26, 28), Vector2(x - l * 6, 28)]), Color("8c1c28"))
		q.draw_rect(Rect2(152, 0, 256, 27), Color("5a1018"))
		q.draw_rect(Rect2(154, 2, 252, 22), Color("d83c40"))
		q.draw_rect(Rect2(154, 2, 252, 2), Color("ff8c80"))
		q.draw_rect(Rect2(154, 21, 252, 3), Color("a4242c"))
		var tt := "Crie seu personagem"
		var tw := f.get_string_size(tt, 0, -1, 14).x
		q.draw_string(f, Vector2(281 - tw / 2, 19).round(), tt, 0, -1, 14, Color("7c1420"))
		q.draw_string(f, Vector2(280 - tw / 2, 18).round(), tt, 0, -1, 14, Color("fff4d0"))
		for l in [-1, 1]:
			var c := Vector2(280 + l * (tw / 2 + 16), 13).round()
			for k in 8: q.draw_circle(c + Vector2.from_angle(k * TAU / 8 + t * 0.6) * 5, 2.4, Color("ffd428"))
			q.draw_circle(c, 3.2, Color("6c3c18")))
	# palco com o personagem
	var palco := Control.new()
	palco.position = Vector2(20, 44)
	palco.size = Vector2(156, 188)
	palco.clip_contents = true
	q.add_child(palco)
	palco.draw.connect(func():
		# paisagem da abertura em meio tamanho, para ficar tão detalhada quanto o retrato
		if abertura:
			for n in ["ceu", "morros_0"]:
				var tx: Texture2D = abertura._im(n)
				palco.draw_texture_rect(tx, Rect2(Vector2(-150, 188 - tx.get_height() * 0.5), tx.get_size() * 0.5), false)
				if n == "ceu":
					for i in 3:
						var nu: Texture2D = abertura._im("nuvem%d" % i)
						palco.draw_texture_rect(nu, Rect2(Vector2(fposmod(i * 90 + t * (3 + i), 250) - 80, 16 + i * 14), nu.get_size() * 0.5), false)
		palco.draw_rect(Rect2(0, 0, 156, 188), Color(1.0, 0.93, 0.75, 0.16)))
	var busto := TextureRect.new()
	busto.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	busto.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	busto.size = Vector2(158.5, 160)
	busto.mouse_filter = Control.MOUSE_FILTER_IGNORE
	palco.add_child(busto)
	# por cima: pétalas ao vento, o bonequinho do jogo andando e a moldura
	var cima := Control.new()
	cima.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cima.size = palco.size
	palco.add_child(cima)
	cima.draw.connect(func():
		for i in 9: cima.draw_rect(Rect2((Vector2(fposmod(i * 31 + t * 11 + sin(t + i) * 6, 164) - 4, fposmod(i * 47 + t * 15, 196) - 4) * 2).floor() / 2, Vector2(2, 1.5)), Color("ffd84c") if i % 2 else Color("ffb0cc"))
		cima.draw_rect(Rect2(116, 138, 34, 44), Color("5a2a12"))
		cima.draw_rect(Rect2(117, 139, 32, 42), Color("f0b870"))
		cima.draw_rect(Rect2(118, 140, 30, 40), Color("8cd048"))
		cima.draw_rect(Rect2(118, 170, 30, 10), Color("70b838"))
		var v := int(_giro_h / 1.5) % 4
		var tx := Arte.tex("g_t%d_%s%s" % [_vis, ["f", "l", "c", "l"][v], Arte.passo(t * 11.0)])
		cima.draw_set_transform(Vector2(133, 177), 0.0, Vector2(-1 if v == 3 else 1, 1))
		cima.draw_texture(tx, Vector2(-tx.get_width() / 2.0, -tx.get_height()))
		cima.draw_set_transform(Vector2.ZERO)
		cima.draw_rect(Rect2(0, 0, 156, 188), Color("5a2a12"), false, 4.0)
		cima.draw_rect(Rect2(2, 2, 152, 184), Color("f0b870"), false, 1.0))
	var ap := _lab("", VERM)
	ap.position = Vector2(20, 238)
	ap.size = Vector2(156, 18)
	ap.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	q.add_child(ap)
	var tm := Timer.new()
	tm.wait_time = 0.05
	tm.autostart = true
	tm.timeout.connect(func():
		_giro_h += 0.05
		busto.position = Vector2(-1, 28.5 + roundf(sin(t * 1.8) * 1.5) / 2)
		palco.queue_redraw()
		cima.queue_redraw()
		q.queue_redraw())
	q.add_child(tm)
	# retratos
	var tit := _lab("Quem é você?", VERM)
	tit.position = Vector2(188, 41)
	q.add_child(tit)
	var ficha := Control.new()
	ficha.position = Vector2(188, 126)
	ficha.size = Vector2(346, 40)
	ficha.draw.connect(func():
		var h: Array = HEROIS[_vis]
		ficha.draw_rect(Rect2(0, 0, 346, 40), Color("d89c58"))
		ficha.draw_rect(Rect2(1, 1, 344, 38), Color("fff2d0"))
		ficha.draw_string(f, Vector2(8, 16), h[1], 0, -1, 14, ESCURO)
		ficha.draw_string(f, Vector2(8, 33), "Presente:", 0, -1, 14, VERM)
		ficha.draw_texture(Arte.tex(h[2]), Vector2(66, 20))
		ficha.draw_string(f, Vector2(88, 33), h[3], 0, -1, 14, Color("7a4a24")))
	q.add_child(ficha)
	var bts := []
	for i in 5:
		var b := Button.new()
		b.focus_mode = Control.FOCUS_NONE
		for n in ["normal", "hover", "pressed", "focus"]: b.add_theme_stylebox_override(n, StyleBoxEmpty.new())
		b.position = Vector2(188 + i * 70, 58)
		b.size = Vector2(66, 64)
		b.draw.connect(func():
			var sel := i == _vis
			var r := Rect2(1, 0, 64, 64) if sel else Rect2(4, 5, 58, 58)
			b.draw_rect(Rect2(r.position + Vector2(2, 3), r.size), Color(0.2, 0.08, 0.02, 0.35))
			b.draw_rect(r, Color("5a2a12"))
			b.draw_rect(r.grow(-1), Color("ffc820") if sel else Color("fff0c0") if b.is_hovered() else Color("b8743c"))
			b.draw_rect(r.grow(-3), Color("5a2a12"))
			b.draw_texture_rect(Arte.tex("r_t%d" % i), r.grow(-4), false, Color.WHITE if sel or b.is_hovered() else Color(0.82, 0.78, 0.74)))
		var esc := func():
			_vis = i
			_giro_h = 0.0
			ap.text = HEROIS[i][0]
			busto.texture = load("res://imagens/heroi_%d.png" % i)
			ficha.queue_redraw()
			for k in bts: k.queue_redraw()
		b.pressed.connect(func():
			Som.toca("menu")
			esc.call())
		q.add_child(b)
		bts.append(b)
	ap.text = HEROIS[_vis][0]
	busto.texture = load("res://imagens/heroi_%d.png" % _vis)
	# nomes
	var campos := []
	for k in 2:
		var l := _lab(["Seu nome", "Nome da fazenda"][k], VERM)
		l.position = Vector2(188 + k * 176, 170)
		q.add_child(l)
		var e := LineEdit.new()
		e.placeholder_text = ["Fazendeiro", "Girassol"][k]
		e.max_length = [14, 18][k]
		e.position = Vector2(188 + k * 176, 186)
		e.size = Vector2(144, 26)
		q.add_child(e)
		campos.append(e)
		var s := _bt("", func(): e.text = [NOMES, SITIOS][k].pick_random())
		s.position = Vector2(332 + k * 176, 186)
		s.size = Vector2(26, 30)
		s.custom_minimum_size = Vector2(26, 30)
		s.tooltip_text = "Sortear um nome"
		s.draw.connect(func():
			s.draw_rect(Rect2(6, 7, 13, 13), Color("fff8e4"))
			for d in [Vector2(8, 8), Vector2(15, 8), Vector2(11.5, 11.5), Vector2(8, 15), Vector2(15, 15)]: s.draw_rect(Rect2(d + Vector2(0, 1), Vector2(2, 2)), Color("d83c40")))
		q.add_child(s)
	# o que já vem na mochila
	var cm := _lab("Na mochila:", VERM)
	cm.position = Vector2(188, 216)
	q.add_child(cm)
	var mo := Control.new()
	mo.position = Vector2(188, 233)
	mo.draw.connect(func():
		var l := ["enxada", "regador", "foice", "machado", "picareta", "vara", "espada", "sem_nabo", "g"]
		for i in l.size():
			mo.draw_rect(Rect2(i * 25, 0, 23, 23), Color("b8743c"))
			mo.draw_rect(Rect2(i * 25 + 1, 1, 21, 21), Color("fff2d0"))
			mo.draw_texture(Arte.tex("i_" + l[i]), Vector2(i * 25 + 2, 2))
		for w in [[7, "15"], [8, "200"]]:
			var p := Vector2(w[0] * 25 + 23 - f.get_string_size(w[1], 0, -1, 14).x, 23)
			for d in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]: mo.draw_string(f, p + d, w[1], 0, -1, 14, Color("2a1418"))
			mo.draw_string(f, p, w[1], 0, -1, 14, Color.WHITE))
	q.add_child(mo)
	var va: Button = abertura.placa("Voltar", "", "i_casa", titulo) if abertura else _bt("Voltar", titulo)
	va.position = Vector2(96, 272)
	q.add_child(va)
	var ir := func():
		var n: String = campos[0].text.strip_edges()
		var fz: String = campos[1].text.strip_edges()
		Estado.novo(_vis, n if n != "" else "Fazendeiro")
		Estado.s.fazenda = "Fazenda " + (fz.trim_prefix("Fazenda ") if fz != "" else "Girassol")
		for k in HEROIS[_vis][4]: Estado.da(k, HEROIS[_vis][4][k])
		comeca()
		prologo(_p_bemvindo)
	var co: Button = abertura.placa("Começar!", "", "i_nabo", ir) if abertura else _bt("Começar!", ir)
	co.position = Vector2(296, 272)
	q.add_child(co)

## Carta de boas-vindas com os primeiros passos.
func _p_bemvindo() -> void:
	painel_nome = "bemvindo"
	var v := _janela(String(Estado.s.fazenda), 430, 236)
	v.set_meta("cartao", false)
	v.add_child(_lab("%s, a fazenda está cheia de mato, mas agora é sua. Seu primeiro dia:" % Estado.s.nome, ESCURO, 390))
	for q in [["i_foice", "1. Limpe o terreno", "Foice (3) corta mato, machado (4) corta galhos e árvores, picareta (5) quebra pedras."],
		["i_enxada", "2. Are a terra", "Enxada (1): clique nos blocos de terra. Contorno verde pode, vermelho não."],
		["i_sem_nabo", "3. Plante os nabos", "Sementes (8): clique nos blocos arados. Em 3 dias estão prontos."],
		["i_regador", "4. Regue todo dia", "Regador (2): clique nas plantas. Encha no lago quando a água acabar."],
		["i_vara", "5. Pesque no lago", "Vara (6): de frente para a água. Peixe dá dinheiro desde o primeiro dia."],
		["caixa", "6. Venda", "Ponha a colheita na caixa ao lado da casa. O dinheiro chega de manhã."],
		["i_casa", "7. Durma", "De noite, entre em casa e deite na cama. Isso também salva o jogo."]]: _linha(v, q[0], q[1], q[2], {}, "", false, Callable())
	v.add_child(_lab("A faixa no alto da tela mostra sempre a próxima meta. No menu (Esc) há ajuda completa.", ESCURO, 390))
	v.get_meta("fora").add_child(_bt("Vamos lá!", fecha))

func comeca() -> void:
	fecha()
	if abertura:
		abertura.queue_free()
		abertura = null
	Som.ligado = Estado.s.get("som", true)
	Som.musica = Estado.s.get("musica", true)
	mundo.corpo.visible = true
	mundo.trava = 0.3
	mundo.dir = "f"
	hud.visible = true
	mundo.jogando = true
	mundo.abre(Estado.s.mapa, Vector2(Estado.s.x, Estado.s.y))

# ---------- história ----------
var _hist_aviso := -1
var _cena := {}

func _comentario() -> String:
	if Historia.acabou(): return Historia.DEPOIS.pick_random()
	# até o primeiro capítulo ninguém tem o que comentar; depois falam do último que aconteceu
	if Historia.n() == 0: return "Você tem os olhos de alguém que morou aqui faz tempo."
	return Historia.CAPITULOS[Historia.n() - 1].comenta.pick_random()

func prologo(fim: Callable) -> void:
	Historia.est().viu = true
	cena(Historia.PROLOGO, fim)

## Morador com a história na ponta da língua: conta, entrega a página e abre o capítulo seguinte.
func capitulo() -> void:
	var c := Historia.avanca()
	var l: Array = c.cena.duplicate()
	l.append(["aurora", c.pagina])
	cena(l, func():
		aviso("Página nova no diário (Esc, Diário da história)", "girassol")
		aviso("+%d moedas" % int(c.g), "g")
		if not Historia.acabou(): _faixa("Capítulo %d" % (Historia.n() + 1), Historia.cap().t))

func final_historia() -> void:
	if Historia.acabou(): return
	var c := Historia.avanca()
	cena(Historia.FINAL, func():
		mundo.abre("vila", mundo.jogador.position)
		aviso("+%d moedas" % int(c.g), "g")
		aviso("Tudo o que você vende vale 10% a mais", "girassol")
		_faixa("Fim da história", "E a vida na fazenda continua"))
	Estado.salvar()

## Toca uma sequência de falas. Cada linha é [quem ou imagem da cena, texto].
func cena(linhas: Array, fim: Callable) -> void:
	fecha()
	painel_nome = "cena"
	painel = Control.new()
	raiz.add_child(painel)
	painel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	painel.mouse_filter = Control.MOUSE_FILTER_STOP
	_cena = {"l": linhas, "i": 0, "t": 0.0, "fim": fim, "som": 0.0}
	var p := painel
	p.draw.connect(_desenha_cena.bind(p))
	p.gui_input.connect(func(ev):
		if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT: _cena_segue())
	var b := _bt("Pular", _cena_pula)
	p.add_child(b)
	b.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	b.position += Vector2(-8, 8)
	b.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	var tm := Timer.new()
	tm.wait_time = 0.03
	tm.autostart = true
	tm.timeout.connect(func():
		_cena.t += 0.03
		var tx: String = _cena.l[_cena.i][1]
		_cena.som -= 0.03
		if _cena.t * 45.0 < tx.length() and _cena.som <= 0.0:
			_cena.som = 0.16
			Som.toca("fala", -16.0)
		p.queue_redraw())
	p.add_child(tm)

func _cena_segue() -> void:
	if painel_nome != "cena": return
	var tx: String = _cena.l[_cena.i][1]
	if _cena.t * 45.0 < tx.length():
		_cena.t = 99.0
		return
	Som.toca("menu")
	if _cena.i + 1 < _cena.l.size():
		_cena.i += 1
		_cena.t = 0.0
	else: _cena_pula()

func _cena_pula() -> void:
	var f: Callable = _cena.fim
	fecha()
	mundo.trava = 0.3
	f.call()

func _desenha_cena(p: Control) -> void:
	var f := tema.default_font
	var q: String = _cena.l[_cena.i][0]
	var tx: String = _cena.l[_cena.i][1]
	var z := p.size
	var quadro := q.begins_with("cena_")
	if quadro:
		p.draw_rect(Rect2(Vector2.ZERO, z), Color("120a18"))
		var im: Texture2D = load("res://imagens/%s.png" % q)
		_cena["im"] = im   # sem guardar, a imagem some antes de ir para a tela
		var k := maxf(z.x / 640.0, z.y / 360.0)
		p.draw_texture_rect(im, Rect2((z - Vector2(640, 360) * k) / 2, Vector2(640, 360) * k), false)
		if _cena.i == 0 or _cena.l[_cena.i - 1][0] != q: p.draw_rect(Rect2(Vector2.ZERO, z), Color(0.05, 0.02, 0.08, clampf(1.0 - _cena.t * 1.6, 0, 1)))
	else: p.draw_rect(Rect2(Vector2.ZERO, z), Color(0.07, 0.03, 0.08, 0.55))
	var carta := q == "aurora"
	var alt := 74.0 if quadro else 116.0
	var larg := minf(z.x - 40, 560)
	var c := Rect2(roundf((z.x - larg) / 2), z.y - alt - 10, larg, alt)
	p.draw_rect(Rect2(c.position + Vector2(3, 4), c.size), Color(0.05, 0.02, 0.05, 0.45))
	p.draw_rect(c, Color("3a1a10"))
	p.draw_rect(c.grow(-2), Color("b8743c"))
	p.draw_rect(Rect2(c.position + Vector2(2, 2), Vector2(larg - 4, 2)), Color("f0b870"))
	p.draw_rect(c.grow(-6), Color("5a2a12"))
	p.draw_rect(c.grow(-7), Color("fff6dc") if carta else Color("fbe4b4"))
	var x := c.position.x + 18
	var y := c.position.y + 24
	if not quadro and q != "":
		var r := Rect2(c.position + Vector2(12, 12), Vector2(92, 92))
		p.draw_rect(r, Color("5a2a12"))
		p.draw_texture_rect(Arte.tex("r_aurora" if carta else "r_t%d" % int(Estado.s.visual) if q == "eu" else "r_v" + q), r.grow(-1), false)
		x += 98
		p.draw_string(f, Vector2(x, y), "Diário da Aurora" if carta else String(Estado.s.nome) if q == "eu" else "%s, %s" % [Dados.j.vila[q].nome, Dados.j.vila[q].papel.to_lower()], 0, -1, 14, VERM)
		y += 19
	var n := int(_cena.t * 45.0)
	# quebra o texto inteiro antes, para as palavras não pularem de linha enquanto aparecem
	var pal := tx.split(" ")
	var linha := ""
	var usadas := 0
	for i in pal.size() + 1:
		var tent: String = linha + (" " if linha != "" else "") + (pal[i] if i < pal.size() else "")
		if i == pal.size() or f.get_string_size(tent, 0, -1, 14).x > c.end.x - x - 20:
			p.draw_string(f, Vector2(x, y), linha.substr(0, maxi(0, n - usadas)), 0, -1, 14, Color("6c4420") if carta else ESCURO)
			usadas += linha.length() + 1
			y += 17
			linha = pal[i] if i < pal.size() else ""
		else: linha = tent
	if n >= tx.length():
		var s := c.end + Vector2(-20, -17 + roundf(sin(t * 5.0) * 1.5))
		p.draw_colored_polygon(PackedVector2Array([s, s + Vector2(8, 0), s + Vector2(4, 5)]), VERM)

## Faixa grande que passa no meio da tela no começo de cada capítulo.
func _faixa(de_cima: String, nome: String) -> void:
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(c)
	c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var f := tema.default_font
	c.draw.connect(func():
		var m := (c.size / 2).round() + Vector2(0, -40)
		var w := maxf(150, f.get_string_size(nome, 0, -1, 28).x) + 60
		c.draw_rect(Rect2(m.x - w / 2, m.y - 32, w, 62), Color("3a1a10"))
		c.draw_rect(Rect2(m.x - w / 2 + 2, m.y - 30, w - 4, 58), Color("d83c40"))
		c.draw_rect(Rect2(m.x - w / 2 + 2, m.y - 30, w - 4, 2), Color("ff8c80"))
		for l in [-1, 1]: c.draw_texture_rect(Arte.tex("i_girassol"), Rect2(m + Vector2(l * w / 2 - 18, -18), Vector2(36, 36)), false)
		c.draw_string(f, m + Vector2(-w / 2, -12), de_cima, HORIZONTAL_ALIGNMENT_CENTER, w, 14, Color("ffd890"))
		c.draw_string(f, m + Vector2(-w / 2, 17), nome, HORIZONTAL_ALIGNMENT_CENTER, w, 28, Color("fff8e4")))
	c.modulate.a = 0.0
	var tw := c.create_tween()
	tw.tween_property(c, "modulate:a", 1.0, 0.4)
	tw.tween_interval(2.4)
	tw.tween_property(c, "modulate:a", 0.0, 0.6)
	tw.tween_callback(c.queue_free)

func _p_diario() -> void:
	var v := _janela("Diário da história", 440, 240)
	var tot := Historia.CAPITULOS.size()
	if not Historia.acabou():
		var h := HBoxContainer.new()
		h.add_child(_ic("i_girassol", 36))
		var w := VBoxContainer.new()
		h.add_child(w)
		w.add_child(_lab("Capítulo %d de %d: %s" % [Historia.n() + 1, tot, Historia.cap().t], VERM))
		w.add_child(_lab(Historia.objetivo(mundo), ESCURO, 350))
		v.add_child(h)
	else: v.add_child(_lab("Você descobriu toda a verdade. O Girassol de Ouro brilha na praça.", VERDE, 400))
	v.add_child(_bt("Rever o começo", cena.bind(Historia.PROLOGO, abre.bind("diario"))))
	if Historia.acabou(): v.add_child(_bt("Rever o final", cena.bind(Historia.FINAL, abre.bind("diario"))))
	for i in range(Historia.n() - 1, -1, -1):
		var c: Dictionary = Historia.CAPITULOS[i]
		v.add_child(_lab("Capítulo %d: %s" % [i + 1, c.t], VERM))
		v.add_child(_lab(c.pagina, Color("6c4420"), 400))
