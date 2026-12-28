extends Node
## Junta o mundo e a interface, e salva ao fechar a janela.

@onready var mundo = $Mundo
@onready var ui = $Interface

func _ready() -> void:
	get_tree().auto_accept_quit = false
	RenderingServer.set_default_clear_color(Color("1c1420"))
	mundo.ui = ui
	ui.mundo = mundo
	Estado.novo(0, "")
	mundo.abre("fazenda", Vector2(31.5, 16) * 16)
	ui.titulo()

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		if mundo.jogando:
			mundo.guarda()
		get_tree().quit()
