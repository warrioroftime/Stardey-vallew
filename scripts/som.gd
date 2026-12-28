extends Node
## Efeitos de sonzinhos em sons/ e a música do jogo.

const TAXA := 22050
const SONS := {
	"passo": [[[110], 0.03, 0.10]], "terra": [[[140, 100], 0.05, 0.35]], "agua": [[[520, 640, 480], 0.05, 0.22]], "corta": [[[300, 220], 0.04, 0.3]],
	"pedra": [[[190, 130], 0.05, 0.4]], "madeira": [[[160, 120], 0.06, 0.4]], "pega": [[[660, 880], 0.05, 0.3]], "colhe": [[[523, 659, 784], 0.05, 0.3]],
	"moeda": [[[880, 1175], 0.07, 0.3]], "erro": [[[180, 150], 0.08, 0.25]], "nivel": [[[523, 659, 784, 1047, 1319], 0.09, 0.35]], "fala": [[[330, 392], 0.05, 0.2]],
	"dano": [[[220, 140, 100], 0.06, 0.4]], "golpe": [[[400, 250], 0.04, 0.35]], "menu": [[[440, 550], 0.04, 0.2]], "fisgou": [[[784, 988, 784, 988], 0.06, 0.35]], "come": [[[260, 320, 260], 0.06, 0.3]],
}
var ligado := true
var musica := true
var _sons := {}
var _vozes: Array[AudioStreamPlayer] = []
var _v := 0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 16:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_vozes.append(p)

func _onda(freqs: Array, dur: float, vol: float, cauda := 1.0) -> AudioStreamWAV:
	var n := int(TAXA * dur * (freqs.size() - 1 + cauda * 2.0))
	var b := PackedByteArray()
	b.resize(n * 2)
	var fase := 0.0
	for i in n:
		var t := float(i) / TAXA
		var k := mini(int(t / dur), freqs.size() - 1)
		var u := t - k * dur
		fase += float(freqs[k]) / TAXA
		var f = fase - floor(fase)
		var tri := 4.0 * absf(f - 0.5) - 1.0
		var env := exp(-u * (5.0 / (dur * cauda * 1.6))) * minf(1.0, u * 400.0)
		b.encode_s16(i * 2, int(clampf(tri * env * vol, -1.0, 1.0) * 26000))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = TAXA
	w.data = b
	return w

func _solta(w: AudioStreamWAV, db: float) -> void:
	_v = (_v + 1) % _vozes.size()
	_vozes[_v].stream = w
	_vozes[_v].pitch_scale = 1.0
	_vozes[_v].volume_db = db
	_vozes[_v].play()

var _agua: AudioStreamPlayer
## Barulho de chuva em volta, mais baixo dentro de casa.
func chuva(liga: bool, abafada := false) -> void:
	if _agua == null:
		if not liga: return
		_agua = AudioStreamPlayer.new()
		add_child(_agua)
		var n := TAXA * 3
		var b := PackedByteArray()
		b.resize(n * 2)
		var v := 0.0
		for i in n:
			v = v * 0.72 + randf_range(-1, 1) * 0.28
			var k := minf(1.0, minf(i, n - i) / 900.0)
			b.encode_s16(i * 2, int(clampf(v * (0.7 + 0.3 * k), -1, 1) * 15000))
		var w := AudioStreamWAV.new()
		w.format = AudioStreamWAV.FORMAT_16_BITS
		w.mix_rate = TAXA
		w.data = b
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_end = n
		_agua.stream = w
	_agua.volume_db = -34.0 if abafada else -24.0
	if liga and ligado and not _agua.playing: _agua.play()
	elif not (liga and ligado): _agua.stop()

## Toca sons/<n>.wav com uma pequena variação de tom, para não soar repetido; sem arquivo, usa a onda simples.
const FIXOS := ["nivel", "menu", "erro", "moeda", "compra", "dorme", "presente", "sino", "colhe", "pega", "minerio", "fisgou"]
func toca(n: String, db := -4.0) -> void:
	if not ligado: return
	if not _sons.has(n):
		var a := "res://sons/%s.wav" % n
		if ResourceLoader.exists(a): _sons[n] = load(a)
		elif SONS.has(n): _sons[n] = _onda(SONS[n][0][0], SONS[n][0][1], SONS[n][0][2])
		else:
			push_warning("som não encontrado: " + n)
			return
	_solta(_sons[n], db - (7.0 if n.begins_with("passo_") else 0.0))
	_vozes[_v].pitch_scale = 1.0 if n in FIXOS else randf_range(0.92, 1.09)

var _amb := 4.0
## Passarinhos de dia, grilos à noite e goteiras na mina.
func ambiente(dt: float, qual: String) -> void:
	_amb -= dt
	if _amb > 0.0 or qual == "": return
	_amb = {"dia": randf_range(3.5, 9.0), "noite": randf_range(1.6, 3.2), "caverna": randf_range(3.0, 7.0)}[qual]
	toca({"dia": "passaro_%d" % (randi() % 3), "noite": "grilo", "caverna": "goteira"}[qual], -14.0)

## Músicas de sons/m_*.wav (exportar/musica.js): um tema por estação, vila, noite, mina e abertura.
## Toca o tema duas vezes, descansa um pouco só com os sons do lugar e volta; ao mudar de lugar, uma some e a outra entra.
const VOL_MUSICA := -9.0
var tema := "abertura"
var _tocando := ""
var _disco: AudioStreamPlayer
var _resta := 0.0
var _pausa := 0.0

func _some(p: AudioStreamPlayer, seg: float) -> void:
	var tw := create_tween()
	tw.tween_property(p, "volume_db", -50.0, seg).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.tween_callback(p.queue_free)

func _process(dt: float) -> void:
	var quero := tema if musica and ligado else ""
	if quero != _tocando:
		if _disco != null: _some(_disco, 1.6 if quero != "" else 0.4)
		_disco = null
		_pausa = 1.2 if _tocando != "" else 0.3
		_tocando = quero
	if _tocando == "": return
	if _disco == null:
		_pausa -= dt
		if _pausa <= 0.0: _comeca_musica()
		return
	_resta -= dt
	if _resta <= 0.0:
		_some(_disco, 5.0)
		_disco = null
		_pausa = randf_range(16.0, 30.0)

func _comeca_musica() -> void:
	var w: AudioStreamWAV = load("res://sons/m_%s.wav" % _tocando)
	w.loop_mode = AudioStreamWAV.LOOP_FORWARD
	w.loop_begin = 0
	w.loop_end = int(w.get_length() * w.mix_rate)
	_disco = AudioStreamPlayer.new()
	_disco.stream = w
	_disco.volume_db = -30.0
	add_child(_disco)
	_disco.play()
	create_tween().tween_property(_disco, "volume_db", VOL_MUSICA, 1.2).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	_resta = w.get_length() * 2.0 - 5.0
