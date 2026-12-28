extends Node
## Números e textos do jogo (dados/jogo.json) e o tipo de chão de cada mapa (dados/chao.json).

const GRAMA := 0
const TERRA := 1
const AGUA := 2
const PAREDE := 4

var j: Dictionary
var chao: Dictionary

func _enter_tree() -> void:
	j = JSON.parse_string(FileAccess.get_file_as_string("res://dados/jogo.json"))
	chao = JSON.parse_string(FileAccess.get_file_as_string("res://dados/chao.json"))
	_teclas()

func item(id: String) -> Dictionary:
	return j.itens.get(id, {"nome": id, "cat": "", "preco": 0})

## Tipo de chão num ponto (em pixels). A grade tem uma célula a cada 4 pixels.
func piso(mapa: String, p: Vector2) -> int:
	var g: Array = chao[mapa]
	var x := int(floor(p.x / 4.0))
	var y := int(floor(p.y / 4.0))
	if y < 0 or y >= g.size() or x < 0 or x >= (g[y] as String).length():
		return PAREDE
	return (g[y] as String).unicode_at(x) - 48

func tamanho(mapa: String) -> Vector2:
	var g: Array = chao[mapa]
	return Vector2((g[0] as String).length() * 4, g.size() * 4)

func _teclas() -> void:
	var t := {
		"cima": [KEY_W, KEY_UP], "baixo": [KEY_S, KEY_DOWN], "esquerda": [KEY_A, KEY_LEFT], "direita": [KEY_D, KEY_RIGHT],
		"usar": [KEY_SPACE], "interagir": [KEY_E], "mochila": [KEY_I, KEY_TAB], "voltar": [KEY_ESCAPE], "correr": [KEY_SHIFT], "mapa": [KEY_M],
	}
	for a in t:
		InputMap.add_action(a, 0.3)
		for k in t[a]:
			var e := InputEventKey.new()
			e.physical_keycode = k
			InputMap.action_add_event(a, e)
	for par in [["usar", MOUSE_BUTTON_LEFT], ["interagir", MOUSE_BUTTON_RIGHT]]:
		var e := InputEventMouseButton.new()
		e.button_index = par[1]
		InputMap.action_add_event(par[0], e)
	for par in [["usar", JOY_BUTTON_X], ["interagir", JOY_BUTTON_A], ["mochila", JOY_BUTTON_Y], ["voltar", JOY_BUTTON_B]]:
		var e := InputEventJoypadButton.new()
		e.button_index = par[1]
		InputMap.action_add_event(par[0], e)
	for par in [["esquerda", JOY_AXIS_LEFT_X, -1.0], ["direita", JOY_AXIS_LEFT_X, 1.0], ["cima", JOY_AXIS_LEFT_Y, -1.0], ["baixo", JOY_AXIS_LEFT_Y, 1.0]]:
		var e := InputEventJoypadMotion.new()
		e.axis = par[1]
		e.axis_value = par[2]
		InputMap.action_add_event(par[0], e)
