extends Node
## Recorta os desenhos da folha única (imagens/figuras.png + dados/figuras.json).

var FOLHA: Texture2D
var _folha := {}
var vento: ShaderMaterial
var vento_leve: ShaderMaterial
var pos: Dictionary
var _cache := {}
var _sombra: ImageTexture
var ponto: ImageTexture
var _luz: GradientTexture2D

func _enter_tree() -> void:
	FOLHA = load("res://imagens/figuras.png")
	pos = JSON.parse_string(FileAccess.get_file_as_string("res://dados/figuras.json"))
	for n in ["gente", "extra", "historia", "natureza", "pescaria"]:
		var g2: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://dados/%s.json" % n))
		var f: Texture2D = load("res://imagens/%s.png" % n)
		for k in g2:
			pos[k] = g2[k]
			_folha[k] = f
	vento = _vento(0.05)
	vento_leve = _vento(0.014)
	var im := Image.create(32, 12, false, Image.FORMAT_RGBA8)
	for y in 12:
		for x in 32:
			if pow((x - 15.5) / 16.0, 2) + pow((y - 5.5) / 6.0, 2) <= 1.0:
				im.set_pixel(x, y, Color(0.12, 0.08, 0.2, 0.28))
	var um := Image.create(1, 1, false, Image.FORMAT_RGBA8)
	um.fill(Color.WHITE)
	ponto = ImageTexture.create_from_image(um)
	_sombra = ImageTexture.create_from_image(im)
	var g := Gradient.new()
	g.set_color(0, Color.WHITE)
	g.set_color(1, Color(0, 0, 0, 1))
	_luz = GradientTexture2D.new()
	_luz.gradient = g
	_luz.width = 128
	_luz.height = 128
	_luz.fill = GradientTexture2D.FILL_RADIAL
	_luz.fill_from = Vector2(0.5, 0.5)
	_luz.fill_to = Vector2(1.0, 0.5)

## Balanço do vento: quanto mais alto o ponto do desenho, mais ele se move.
func _vento(forca: float) -> ShaderMaterial:
	var s := Shader.new()
	s.code = """shader_type canvas_item;
uniform float forca = 0.05;
void vertex() {
	vec2 p = MODEL_MATRIX[3].xy;
	VERTEX.x += -VERTEX.y * forca * (sin(TIME * 1.7 + p.x * 0.031 + p.y * 0.017) + 0.4 * sin(TIME * 4.1 + p.x * 0.11));
}"""
	var m := ShaderMaterial.new()
	m.shader = s
	m.set_shader_parameter("forca", forca)
	return m

func existe(n: String) -> bool:
	return pos.has(n)

func tex(n: String) -> AtlasTexture:
	if _cache.has(n):
		return _cache[n]
	var a := AtlasTexture.new()
	a.atlas = _folha.get(n, FOLHA)
	var p: Array = pos.get(n, pos["i_pedra"])
	if not pos.has(n):
		push_warning("desenho não encontrado: " + n)
	a.region = Rect2(p[0], p[1], p[2], p[3])
	_cache[n] = a
	return a

func item(id: String) -> AtlasTexture:
	var n := int(Estado.s.ferr.get(id, 0)) if Estado.s.has("ferr") else 0
	return tex("i_%s_%d" % [id, n] if n > 0 else "i_" + id)

## Sprite com os pés em (0, 0), pronto para ordenar por altura na tela.
func boneco(n: String, raio_sombra := 0.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	poe(s, n)
	if raio_sombra > 0.0:
		s.add_child(sombra(raio_sombra))
	return s

func poe(s: Sprite2D, n: String) -> void:
	var t := tex(n)
	if s.texture == t:
		return
	s.texture = t
	var p: Array = pos.get(n, [0, 0, 16, 16, 1])
	s.offset = Vector2(-floor(p[2] / 2.0), -p[3] + p[4])

## Quadros das pessoas: "a" a "h" são o passo em oito tempos; parado, respira e pisca.
func passo(k: float) -> String:
	return "abcdefgh"[posmod(int(k), 8)]

func parado(t: float) -> String:
	if fmod(t, 3.7) < 0.13 or absf(fmod(t, 11.1) - 0.32) < 0.06: return "7"
	return "8" if fmod(t, 1.9) > 1.0 else "0"

func sombra(r: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _sombra
	s.scale = Vector2(r / 16.0, maxf(r * 0.36, 2.0) / 6.0)
	s.show_behind_parent = true
	return s
