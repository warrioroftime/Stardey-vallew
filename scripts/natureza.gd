class_name Natureza
extends Node2D
## Bichos soltos que dão vida aos mapas: pássaros que bicam o chão e fogem voando, bandos no céu,
## borboletas nas flores, siris na praia, patos no lago e sapos de noite.

var mundo
var t := 0.0
var aves := []        # {no, k, p, alt, v, est, t}
var borb := []        # {no, c, casa, f}
var siris := []
var patos := []
var ceu := []         # bandos: {no, sombra, v, f}
var prox_bando := 4.0
var prox_canto := 6.0
var r := RandomNumberGenerator.new()

func prepara(m, flores: Array) -> Natureza:
	mundo = m
	y_sort_enabled = true
	var est := Estado.estacao()
	var dia: bool = Estado.noite() < 0.6
	var seco: bool = not Estado.s.chuva
	if dia and seco:
		var tipos: Array = ["pardal", "pombo", "cardeal"] if est == 3 else ["pardal", "sabia", "canario", "azulao", "cardeal"]
		for i in (24 if mundo.mapa == "vila" else 11): _ave(tipos[i % tipos.size()] if mundo.mapa != "vila" or i % 3 else "pombo")
		if mundo.mapa == "vila":
			for i in 9: _ave("gaivota")
		if est < 3 and not flores.is_empty():
			for i in mini(18, flores.size() * 2):
				var s := _fig("borb_rosa_0")
				borb.append({"no": s, "c": ["rosa", "azul", "laranja", "branca"][i % 4], "casa": flores[i % flores.size()], "f": r.randf() * 20.0})
				s.position = flores[i % flores.size()]
	if mundo.mapa == "vila":
		for i in 5:
			var s := _fig("siri_0")
			s.position = Vector2(r.randf_range(4, 106), r.randf_range(65, 67)) * 16
			siris.append({"no": s, "v": 0.0, "t": r.randf() * 4})
		for i in 3: _pato(Vector2(10.4 + i * 1.6, 43.2 + (i % 2) * 0.5) * 16, i)
	else:
		for i in 2: _pato(Vector2(56 + i * 5, 22.5 + i) * 16, i)
	return self

func _fig(n: String) -> Sprite2D:
	var s := Arte.boneco(n)
	add_child(s)
	return s

## Troca o quadro e levanta o desenho do chão, sem mexer na sombra.
func _poe(s: Sprite2D, n: String, alt: float) -> void:
	Arte.poe(s, n)
	s.offset.y = roundf(Arte.pos[n][4] - Arte.pos[n][3] - alt)

func _pato(p: Vector2, i: int) -> void:
	var s := _fig("b_pato_%d_0" % (i % 4))
	s.position = p
	patos.append({"no": s, "casa": p, "f": i * 2.1})

func _ave(k: String) -> void:
	var s := _fig("ave_%s_0" % k)
	s.add_child(Arte.sombra(5.0))
	var a := {"no": s, "k": k, "alt": 0.0, "v": Vector2.ZERO, "est": "chao", "t": r.randf() * 3.0, "p": Vector2.ZERO}
	aves.append(a)
	_pousa(a)

## Escolhe um lugar livre longe do jogador para o pássaro aparecer pousado.
func _pousa(a: Dictionary) -> void:
	var tam := Dados.tamanho(mundo.piso)
	for i in 30:
		var p := Vector2(r.randf_range(30, tam.x - 30), r.randf_range(130, tam.y - 30))
		if a.k == "gaivota": p.y = r.randf_range(64.5, 67.5) * 16
		elif a.k == "pombo" and mundo.mapa == "vila" and i < 20: p = Vector2(r.randf_range(37, 53), r.randf_range(28.5, 40.5)) * 16
		if p.distance_to(mundo.jogador.position) > 90 and mundo.passa(p):
			a.p = p
			break
	a.alt = 0.0
	a.est = "chao"

func _process(dt: float) -> void:
	if mundo.trocando: return
	t += dt
	var eu: Vector2 = mundo.jogador.position
	for a in aves:
		var s: Sprite2D = a.no
		a.t -= dt
		if a.est == "chao":
			if a.p.distance_to(eu) < 46.0:
				a.est = "voa"
				a.t = 5.0
				var d: Vector2 = (a.p - eu).normalized()
				a.v = Vector2((1.0 if d.x >= 0 else -1.0) * r.randf_range(70, 110), d.y * 30.0 - 20.0)
				if a.p.distance_to(eu) < 60.0 and prox_canto < 5.0:
					prox_canto = 7.0
					Som.toca("passaro_%d" % (r.randi() % 3), -12.0)
			elif a.t <= 0.0:
				a.t = r.randf_range(0.5, 2.6)
				if r.randf() < 0.45:   # pulinho
					var p: Vector2 = a.p + Vector2(r.randf_range(-12, 12), r.randf_range(-6, 6))
					if mundo.passa(p):
						s.flip_h = p.x < a.p.x
						a.p = p
			_poe(s, "ave_%s_%d" % [a.k, 1 if fmod(a.t * 3.0, 1.6) < 0.4 else 0], 0.0)
		else:
			a.p += a.v * dt
			a.alt += dt * (46.0 if a.alt < 90 else 8.0)
			s.flip_h = a.v.x < 0
			_poe(s, "ave_%s_%d" % [a.k, 2 + int(t * 11.0) % 2], a.alt)
			if a.t <= 0.0 or a.p.distance_to(eu) > 460: _pousa(a)
		s.position = a.p.round()
	for b in borb:
		var g: float = t * 0.8 + b.f
		b.no.position = b.casa + Vector2(sin(g) * 22 + sin(g * 2.7) * 8, cos(g * 1.3) * 9 + 8)
		_poe(b.no, "borb_%s_%d" % [b.c, int(t * 9.0 + b.f) % 2], 20 + sin(g * 3.1) * 6)
	for q in siris:
		q.t -= dt
		if q.no.position.distance_to(eu) < 40: q.v = 62.0 if q.no.position.x > eu.x else -62.0; q.t = 0.8
		elif q.t <= 0.0:
			q.t = r.randf_range(0.6, 3.0)
			q.v = [0.0, 0.0, 24.0, -24.0][r.randi() % 4]
		var p: Vector2 = q.no.position + Vector2(q.v * dt, 0)
		if q.v != 0.0 and mundo.passa(p): q.no.position = p
		Arte.poe(q.no, "siri_%d" % (int(t * 9.0) % 2 if q.v != 0.0 else 0))
	for q in patos:
		var g: float = t * 0.25 + q.f
		q.no.position = q.casa + Vector2(sin(g) * 14, sin(g * 2) * 3 + roundf(sin(t * 2.0 + q.f)))
		q.no.flip_h = cos(g) < 0
	prox_canto -= dt
	_bandos(dt)

## Bando em V cruzando o céu, com a sombra no chão.
func _bandos(dt: float) -> void:
	prox_bando -= dt
	if prox_bando <= 0.0 and Estado.noite() < 0.5 and not Estado.s.chuva:
		prox_bando = r.randf_range(14, 30)
		var c: Vector2 = mundo.camera.get_screen_center_position()
		var l := 1.0 if r.randf() < 0.5 else -1.0
		var o := c + Vector2(-l * 380, r.randf_range(-60, 130))
		for i in r.randi_range(3, 7):
			var s := Sprite2D.new()
			s.texture = Arte.tex("bando_0")
			s.z_index = 12
			var m := Sprite2D.new()
			m.texture = s.texture
			m.modulate = Color(0.05, 0.05, 0.15, 0.22)
			m.scale = Vector2(0.8, 0.6)
			m.z_index = 4
			add_child(m)
			add_child(s)
			s.rotation = l * 1.25
			m.rotation = l * 1.25
			s.position = o + Vector2(-l * 20 * ((i + 1) / 2), (1 if i % 2 else -1) * 15 * ((i + 1) / 2))
			ceu.append({"no": s, "s": m, "v": Vector2(l * 96, -22), "f": i * 0.3, "t": 11.0})
	for b in ceu.duplicate():
		b.t -= dt
		b.no.position += b.v * dt
		b.s.position = b.no.position + Vector2(10, 96)
		b.no.texture = Arte.tex("bando_%d" % [0, 1, 2, 1][int(t * 5.0 + b.f * 4) % 4])
		b.s.texture = b.no.texture
		if b.t <= 0.0:
			b.no.queue_free()
			b.s.queue_free()
			ceu.erase(b)
