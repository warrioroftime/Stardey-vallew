class_name Criatura
extends Node2D
## Tudo que anda sozinho: moradores, animais, mascotes, bichos do mato e monstros.

var mundo
var tipo := ""
var id := ""
var d := {}
var spr: Sprite2D
var dir := "f"
var alvo := Vector2.ZERO
var parado := 0.0
var t := randf() * 10.0
var fila: Array = []
var no := ""
var destino := ""
var area := Rect2()
var hp := 0.0
var hp_max := 1.0
var dano := 0.0
var empurra := Vector2.ZERO
var piscada := 0.0
var espera := 0.0
var chefe := false
var balao: Sprite2D

func prepara(m, tp: String, i: String, pos: Vector2, dados := {}) -> Criatura:
	mundo = m
	tipo = tp
	id = i
	d = dados
	position = pos
	alvo = pos
	spr = Arte.boneco(_quadro(), 9.0 if tp in ["npc", "animal", "monstro"] else 7.0)
	add_child(spr)
	balao = Sprite2D.new()
	balao.position = Vector2(0, -38 if tp == "npc" else -28)
	balao.visible = false
	add_child(balao)
	return self

func _quadro(andando := false) -> String:
	var f := int(t * 6.0) % 2
	match tipo:
		"npc":
			return "g_v%s_%s%s" % [id, dir, Arte.passo(t * 10.0) if andando else Arte.parado(t)]
		"animal":
			return "b_%s_%d_%d" % [d.k, int(d.v), f if andando else 2 if int(t / 3.0) % 3 == 0 else 0]
		"monstro":
			return "m_%s_%d_%d" % [id, d.get("tema", 0), int(t * (10.0 if id == "morcego" else 6.0)) % 4]
	if d.has("kid"):
		return "g_%s_%s%s" % [id, "l" if andando else "f", Arte.passo(t * 12.0) if andando else Arte.parado(t)]
	if id == "furao":
		return "s_furao_%d" % (f if andando else 0)
	return "s_%s_%s" % [id, ("anda" if f else "anda2") if andando else "dorme" if tipo == "pet" and parado > 6.0 else "senta"]

func _process(dt: float) -> void:
	if mundo.pausado():
		return
	spr.position = mundo.na_tela(position) - position
	t += dt
	piscada = maxf(0.0, piscada - dt)
	match tipo:
		"npc": _npc(dt)
		"monstro": _monstro(dt)
		_: _passeia(dt)

func _vai(p: Vector2, vel: float, dt: float) -> bool:
	var q := p - position
	if q.length() <= vel * dt:
		position = p
		return true
	position += q.normalized() * vel * dt
	if tipo == "npc" and absf(q.y) > absf(q.x):
		dir = "f" if q.y > 0 else "c"
		spr.flip_h = false
	else:
		dir = "l"
		if absf(q.x) > 0.5:
			spr.flip_h = q.x < 0
	return false

func _passeia(dt: float) -> void:
	if tipo == "animal":
		balao.visible = int(d.produto) > 0
		if balao.visible:
			balao.texture = Arte.item(Dados.j.animais[d.k].prod)
			balao.offset.y = roundf(sin(t * 3.0) * 1.5)
	if tipo == "bicho" and position.distance_to(mundo.jogador.position) < 52:
		var f: Vector2 = position + (position - mundo.jogador.position).normalized() * 40
		if mundo.passa(f):
			alvo = f
			parado = 0.0
	if parado > 0.0:
		parado -= dt
		Arte.poe(spr, _quadro())
		return
	var vel := 60.0 if tipo == "bicho" else 34.0 if tipo == "pet" else 16.0
	if _vai(alvo, vel, dt):
		parado = randf_range(1.5, 10.0 if tipo == "pet" else 6.0)
		for i in 8:
			var p := area.position + Vector2(randf(), randf()) * area.size
			if tipo != "animal":
				p = position + Vector2(randf_range(-60, 60), randf_range(-45, 45))
			if area.has_point(p) and mundo.reta_livre(position, p):
				alvo = p
				break
	elif not mundo.passa(position) and tipo != "animal":
		alvo = position
	Arte.poe(spr, _quadro(true))

# ---------- moradores ----------
func _npc(dt: float) -> void:
	balao.visible = visible and not Estado.s.falou.has(id) and position.distance_to(mundo.jogador.position) < 60
	queue_redraw()
	if d.get("fixo", false):
		if no != "" and no != "casa" and mundo.agenda(id) != "@" + no and not d.has("off"):
			if _vai((mundo.orig + Vector2(mundo.sala.get("p", mundo.sala.t[0] / 2.0), mundo.sala.t[1])) * 16, 40.0, dt):
				mundo.bichos.erase(self)
				queue_free()
			Arte.poe(spr, _quadro(true))
			return
		Arte.poe(spr, _quadro())
		return
	var h: String = mundo.agenda(id)
	if h != destino:
		destino = h
		fila = mundo.rota(no, h.trim_prefix("@"))
		visible = true
	if fila.is_empty() or position.distance_to(mundo.jogador.position) < 16:
		if fila.is_empty() and int(t) % 5 == 0:
			dir = "f"
		if fila.is_empty() and destino.begins_with("@"): visible = false
		if fila.is_empty() and visible and Dados.j.vila[id].get("crianca", false) and position.distance_to(mundo.jogador.position) >= 24:
			_brinca(dt)
			return
		Arte.poe(spr, _quadro())
		return
	if _vai(mundo.ponto(fila[0]) + d.off, 30.0, dt):
		no = fila.pop_front()
	Arte.poe(spr, _quadro(true))

## Criança na rua não para quieta: corre em volta do lugar onde está brincando.
func _brinca(dt: float) -> void:
	parado -= dt
	if parado > 0.0:
		Arte.poe(spr, _quadro())
		return
	if alvo.distance_to(position) > 90: alvo = position
	if _vai(alvo, 46.0, dt):
		parado = randf_range(0.2, 2.2)
		var casa: Vector2 = mundo.ponto(destino) + d.off
		for i in 8:
			var p := casa + Vector2(randf_range(-44, 44), randf_range(-22, 22))
			if mundo.reta_livre(position, p):
				alvo = p
				break
	Arte.poe(spr, _quadro(true))

# ---------- monstros ----------
func _monstro(dt: float) -> void:
	spr.modulate = Color(3, 3, 3) if piscada > 0.0 else Color.WHITE
	Arte.poe(spr, _quadro())
	espera -= dt
	var voa := id in ["morcego", "fantasma", "vulto"]
	if empurra.length() > 4.0:
		var p := position + empurra * dt
		if mundo.passa(p):
			position = p
		empurra = empurra.move_toward(Vector2.ZERO, 500 * dt)
		return
	var q: Vector2 = mundo.jogador.position - position
	if q.length() < (22.0 if chefe else 13.0):
		if espera <= 0.0:
			espera = 1.0
			mundo.machuca(dano, q.normalized())
		return
	var vel: float = {"gosma": 26.0, "morcego": 50.0, "casca": 20.0, "fantasma": 32.0, "vulto": 42.0}[id]
	if id == "gosma" and fmod(t, 1.2) < 0.5:
		vel = 0.0
	var v := Vector2.ZERO
	if q.length() < (300.0 if chefe else 120.0):
		v = q.normalized() * vel
	else:
		v = Vector2.from_angle(floor(t / 2.0) * 2.4 + hp_max) * vel * 0.4
	for passo in [Vector2(v.x, 0), Vector2(0, v.y)]:
		var p: Vector2 = position + passo * dt
		if mundo.passa(p) if not voa else mundo.no_chao(p):
			position = p
	if absf(v.x) > 1.0:
		spr.flip_h = v.x < 0

func apanha(n: float, de: Vector2) -> bool:
	hp -= n
	piscada = 0.12
	empurra = (position - de).normalized() * (70 if chefe else 170)
	queue_redraw()
	return hp <= 0.0

func _draw() -> void:
	if tipo == "npc" and not d.get("fixo_mudo", false) and Historia.alvo() == id:   # tem um pedaço da história para contar
		var g := Arte.tex("i_girassol")
		var y := -62.0 + roundf(sin(t * 3.0) * 2.0)
		draw_circle(Vector2(0, y + 9), 11.5, Color(1, 0.85, 0.3, 0.3 + sin(t * 3.0) * 0.12))
		draw_texture(g, Vector2(-9, y))
	elif tipo == "npc" and balao.visible:
		var b := Rect2(-8, -46 + roundf(sin(t * 3.0)), 16, 10)
		draw_rect(b.grow(1), Color("5a2a12"))
		draw_rect(b, Color("fff4dc"))
		draw_rect(Rect2(-1, b.end.y, 3, 3), Color("fff4dc"))
		for i in 3: draw_rect(Rect2(-5 + i * 4, b.position.y + 4, 2, 2), Color("5a2a12"))
	if tipo == "monstro" and hp < hp_max:
		var w := 22.0
		var y := -44.0 if not chefe else -88.0
		draw_rect(Rect2(-w / 2 - 1, y - 1, w + 2, 4), Color("2a1418"))
		draw_rect(Rect2(-w / 2, y, w * maxf(0.0, hp / hp_max), 2), Color("e8483c"))
