extends Node
## Tudo o que o jogo salva, e as regras: mochila, roça, níveis, dias, animais e vendas.

signal avisou(txt: String, icone: String)
signal mudou
signal subiu(nv: int)
signal cumpriu(meta: Dictionary)

const ARQ := "user://vale_manso.json"
const ESPACOS := 36
const T := 16
## Lugares da fazenda guardados para construções, estradas e enfeites (em blocos).
const RESERVA := [
	Rect2(19, 7, 52, 7.2), Rect2(40.5, 13, 2.4, 19), Rect2(40.5, 17, 11.5, 6.4), Rect2(45, 30.4, 18, 14), Rect2(42.8, 14.6, 5, 3.6),
	Rect2(18.6, 29.4, 6.2, 7), Rect2(37.6, 31.6, 7, 8.4), Rect2(28, 32, 8, 8), Rect2(43.2, 23.4, 3, 3.4), Rect2(28, 28.6, 9.4, 2.6), Rect2(40.5, 26, 8, 9), Rect2(24.6, 31.8, 3.4, 2.6),
]
var s := {}

func _ready() -> void:
	randomize()

# ---------- começo, salvar e carregar ----------
func novo(visual: int, nome: String) -> void:
	s = {
		"v": 3, "nome": nome, "visual": visual, "g": 200, "dia": 0, "minuto": 360.0, "energia": 100.0, "vida": 100.0, "nv": 1, "xp": 0,
		"inv": [], "sel": 0, "agua": 40, "ferr": {"enxada": 0, "regador": 0, "foice": 0, "machado": 0, "picareta": 0, "vara": 0, "espada": 0},
		"solo": {}, "objs": {}, "obras": {}, "enf": {}, "pets": {}, "animais": [], "cocho": 0, "venda": {}, "bau": {}, "proc": {"tacho": {}, "oficina": {}},
		"amigos": {}, "presente": {}, "falou": {}, "museu": {}, "salas": {}, "meta": 0, "st": {}, "chuva": false, "andar_max": 1, "par": "", "festa_foi": false,
		"efeito": {}, "mapa": "fazenda", "x": 31.5 * T, "y": 13.4 * T, "som": true, "musica": true,
		"pisos": {}, "cortado": {}, "gela": {}, "amanha": sorteia_chuva(1), "namoro": "", "filho": {}, "casou_dia": 0, "abraco": false, "peixes": {}, "fazenda": "Fazenda Girassol", "isca": "", "pecas": {}, "cabo": 0, "tralha": {}, "acess": "",
	}
	for i in ESPACOS:
		s.inv.append(null)
	for f in ["enxada", "regador", "foice", "machado", "picareta", "vara", "espada"]:
		da(f, 1)
	da("sem_nabo", 15)
	for o in ["galinheiro", "cozinha", "mina", "apiario", "tacho", "casa", "estabulo", "oficina"]:
		s.obras[o] = 0
	_gera_mato()

func salvar() -> void:
	if s.is_empty():
		return
	var f := FileAccess.open(ARQ + ".tmp", FileAccess.WRITE)
	if f == null:
		return
	f.store_string(JSON.stringify(s))
	f.close()
	DirAccess.rename_absolute(ProjectSettings.globalize_path(ARQ + ".tmp"), ProjectSettings.globalize_path(ARQ))

func tem_salvo() -> bool:
	return FileAccess.file_exists(ARQ)

func carregar() -> bool:
	var d = JSON.parse_string(FileAccess.get_file_as_string(ARQ))
	if not (d is Dictionary) or not d.has("inv"):
		return false
	s = d
	for i in s.inv.size():
		if s.inv[i] != null:
			s.inv[i].n = int(s.inv[i].n)
	s.sel = int(s.sel)
	for q in [["pisos", {}], ["cortado", {}], ["gela", {}], ["amanha", sorteia_chuva(int(s.dia) + 1)], ["namoro", ""], ["filho", {}], ["casou_dia", s.dia], ["abraco", false], ["peixes", {}], ["fazenda", "Fazenda Girassol"], ["isca", ""], ["pecas", {}], ["cabo", 0], ["tralha", {}], ["acess", ""]]:
		if not s.has(q[0]): s[q[0]] = q[1]
	if int(s.v) < 2:
		s.v = 2
		if s.mapa != "fazenda":
			s.mapa = "fazenda"
			s.x = 31.7 * T
			s.y = 13.4 * T
	if int(s.v) < 3:
		s.v = 3
		for k in s.ferr: # entrou a prata entre o ferro e o ouro
			if int(s.ferr[k]) >= 3: s.ferr[k] = int(s.ferr[k]) + 1
	# tira o mato que ficou em lugares reservados depois de uma atualização
	for k in s.objs.keys():
		if reservado(bloco(k)) and s.objs[k].t != "irrigador": s.objs.erase(k)
	return true

# ---------- tempo ----------
func estacao() -> int:
	return int(s.dia / Dados.j.dias_estacao) % 4

func dia_estacao() -> int:
	return int(s.dia) % int(Dados.j.dias_estacao) + 1

func ano() -> int:
	return int(s.dia) / (4 * int(Dados.j.dias_estacao)) + 1

func festa() -> bool:
	return dia_estacao() == 10

## O tempo de um dia é decidido na véspera, para a TV poder contar.
func sorteia_chuva(dia: int) -> bool:
	var n := int(Dados.j.dias_estacao)
	if dia % n + 1 == 10: return false
	return randf() < [0.28, 0.18, 0.3, 0.5][int(dia / n) % 4]

func clima_txt(dia: int, chove: bool) -> String:
	if not chove: return "ensolarado"
	return "neve" if int(dia / int(Dados.j.dias_estacao)) % 4 == 3 else "chuva"

func periodo() -> String:
	return "Manhã" if s.minuto < 720 else "Tarde" if s.minuto < 1080 else "Noite" if s.minuto < 1440 else "Madrugada"

func aniversario(est: int, dia: int) -> String:
	for v in Dados.j.vila:
		var a: Array = Dados.j.vila[v].aniv
		if int(a[0]) == est and int(a[1]) == dia: return v
	return ""

## Dias de vida do filho; -1 se ainda não nasceu ou não tem.
func idade_filho() -> int:
	return -1 if s.filho.is_empty() else maxi(-1, int(s.dia) - int(s.filho.dia))

## O que cada loja põe nas bancadas: id, preço e o que falta para comprar.
func produtos(loja: String) -> Array:
	var l := []
	match loja:
		"armazem":
			for k in Dados.j.plantas:
				var p: Dictionary = Dados.j.plantas[k]
				if na_estacao(k): l.append({"id": "sem_" + k, "preco": int(p.semente), "trava": "" if s.nv >= p.nv else "Libera no nível %d" % int(p.nv)})
			l.append({"id": "semgrama", "preco": 8, "trava": ""})
			l.append({"id": "buque", "preco": int(Dados.j.custo_buque), "trava": ""})
			l.append({"id": "feno", "preco": 12, "trava": ""})
		"padaria": l = [{"id": "pao", "preco": 40, "trava": ""}, {"id": "broa", "preco": 75, "trava": ""}, {"id": "rosca", "preco": 120, "trava": ""}]
		"ferraria":
			for q in [["cobre", 40, 1], ["ferro", 90, 4], ["prata", 180, 7]]: l.append({"id": q[0], "preco": q[1], "trava": "" if s.nv >= q[2] else "Libera no nível %d" % q[2]})
		"marcenaria": l = [{"id": "madeira", "preco": 8, "trava": ""}, {"id": "pedra", "preco": 8, "trava": ""}]
		"agro": l = [{"id": "feno", "preco": 12, "trava": ""}, {"id": "semgrama", "preco": 8, "trava": ""}]
		"peixaria":
			for k in ["sardinha", "tilapia", "truta"]: l.append({"id": k, "preco": int(Dados.item(k).preco * 2), "trava": ""})
		"casa_pesca":
			for k in Dados.j.iscas: l.append({"id": k, "preco": int(Dados.j.iscas[k].g), "trava": "" if s.nv >= Dados.j.iscas[k].nv else "Libera no nível %d" % int(Dados.j.iscas[k].nv)})
		"floricultura":
			for k in ["rosas", "margaridas", "violetas", "tulipas"]: l.append({"id": k, "preco": int(Dados.item(k).preco * 2), "trava": ""})
			l.append({"id": "buque", "preco": int(Dados.j.custo_buque * 0.9), "trava": ""})
		"bar":
			for k in ["limonada", "refrigerante", "garapa", "sucouva", "aguacoco", "batida", "batatafrita", "espetinho", "cafe"]: l.append({"id": k, "preco": int(Dados.item(k).preco * 2), "trava": ""})
		"sorveteria":
			for k in ["sorvete", "aguacoco", "chocolate"]: l.append({"id": k, "preco": int(Dados.item(k).preco * 2), "trava": ""})
		"supermercado":   # todo dia a prateleira muda; o primeiro é a oferta do dia
			var r := RandomNumberGenerator.new()
			r.seed = int(s.dia) * 7919 + 17
			var tudo: Array = Dados.j.super.duplicate()
			for i in 10:
				var k: String = tudo.pop_at(r.randi() % tudo.size())
				var base: float = Dados.j.custo_buque / 2.4 if k == "buque" else maxf(4.0, float(Dados.item(k).preco))
				l.append({"id": k, "preco": int(base * (1.8 if i == 0 else 2.4)), "trava": "", "oferta": i == 0})
		"taberna":
			for k in Dados.j.pratos: l.append({"id": "p_" + k, "preco": int(Dados.item("p_" + k).preco * 1.6), "trava": "" if s.nv >= Dados.j.pratos[k].nv else "Libera no nível %d" % int(Dados.j.pratos[k].nv)})
	return l

## Nome da ferramenta com o nível. As varas têm nome próprio.
func nome_ferr(k: String, n: int) -> String:
	return Dados.j.varas[n].nome if k == "vara" else "%s %s" % [Dados.item(k).nome, Dados.j.ferramentas.niveis[n]]

## Isca que está no anzol (vazio se não tem).
func isca() -> Dictionary:
	return Dados.j.iscas.get(s.isca, {}) if s.isca != "" and tem(s.isca) > 0 else {}

## O peixe é do grupo que a isca chama?
func do_grupo(k: String, g: String) -> bool:
	var p: Dictionary = Dados.j.peixes[k]
	if Dados.j.grupos.has(g) and k in Dados.j.grupos[g]: return true
	match g:
		"rio", "lago", "mar": return p.lugar == g
		"doce": return p.lugar in ["rio", "lago"]
		"noite": return p.hora == "noite"
		"gelo": return int(p.est) == 3
		"grande": return int(p.tam[1]) >= 150
		"chuva": return bool(p.chuva)
		"raro": return int(p.rar) >= 2
	return false

func gasta_isca() -> void:
	if isca().is_empty(): return
	var k: String = s.isca
	tira(k)
	if tem(k) == 0:
		s.isca = ""
		avisou.emit("Acabou: " + Dados.item(k).nome.to_lower(), k)

## Quanto a peça da vara ajuda, de 0 a 1 (ou mais).
func peca(k: String) -> float:
	return float(Dados.j.pecas[k].v[int(s.pecas.get(k, 0))]) / 100.0

func hora_txt() -> String:
	var m := int(s.minuto / 10.0) * 10
	return "%02d:%02d" % [int(m / 60) % 24, m % 60]

## 0 de dia, 1 de noite fechada.
func noite() -> float:
	return clampf((s.minuto - 1080.0) / 150.0, 0.0, 1.0)

func energia_max() -> float:
	return 100.0 + (int(s.nv) - 1) * 4 + int(s.obras.get("casa", 0)) * 30

## O peixe pode morder agora? lugar: "lago" (fazenda) ou "rio" (cidade).
func peixe_agora(k: String, lugar: String) -> bool:
	var p: Dictionary = Dados.j.peixes[k]
	if int(p.nv) > int(s.nv) + int(s.ferr.vara) / 2 or int(p.get("vara", 0)) > int(s.ferr.vara): return false
	if p.lugar != "" and p.lugar != lugar: return false
	if int(p.est) >= 0 and int(p.est) != estacao(): return false
	if p.chuva and not s.chuva: return false
	return p.hora == "" or (p.hora == "dia") == (s.minuto < 1080.0)

func vida_max() -> float:
	return 100.0 + (int(s.nv) - 1) * 6

func efeito(k: String) -> float:
	return float(s.efeito.get("v", 0.0)) if s.efeito.get("ef", "") == k else 0.0

## Gasta energia; devolve false se estiver exausto.
func cansa(q: float) -> bool:
	if s.energia <= 0.0:
		avisa("Você está sem energia. Coma algo ou vá dormir")
		Som.toca("erro")
		return false
	s.energia = maxf(0.0, s.energia - q * (1.0 - efeito("energia")))
	if s.energia <= 0.0:
		avisa("Acabou sua energia!")
	return true

func avisa(t: String, icone := "") -> void:
	avisou.emit(t, icone)

# ---------- mochila ----------
func tem(id: String) -> int:
	if id == "g":
		return int(s.g)
	var n := 0
	for i in s.inv:
		if i != null and i.id == id:
			n += int(i.n)
	return n

## Conta também o que está no baú e na geladeira (para obras, receitas e entregas).
func tem_tudo(id: String) -> int:
	return tem(id) + (0 if id == "g" else int(s.bau.get(id, 0)) + int(s.gela.get(id, 0)))

func da(id: String, n := 1) -> bool:
	if id == "g":
		s.g += n
		mudou.emit()
		return true
	for i in s.inv:
		if i != null and i.id == id:
			i.n += n
			mudou.emit()
			return true
	for k in s.inv.size():
		if s.inv[k] == null:
			s.inv[k] = {"id": id, "n": n}
			mudou.emit()
			return true
	s.bau[id] = int(s.bau.get(id, 0)) + n
	avisa("Mochila cheia: foi para o baú", id)
	return false

func tira(id: String, n := 1) -> bool:
	if tem_tudo(id) < n:
		return false
	if id == "g":
		s.g -= n
	else:
		for k in s.inv.size():
			var i = s.inv[k]
			if i != null and i.id == id and n > 0:
				var q := mini(n, int(i.n))
				i.n -= q
				n -= q
				if i.n <= 0:
					s.inv[k] = null
		if n > 0:
			for onde in [s.bau, s.gela]:
				var q := mini(n, int(onde.get(id, 0)))
				if q <= 0: continue
				onde[id] = int(onde[id]) - q
				n -= q
				if onde[id] <= 0: onde.erase(id)
	mudou.emit()
	return true

func na_mao() -> String:
	var i = s.inv[s.sel]
	return "" if i == null else i.id

func pode(custo: Dictionary) -> bool:
	for k in custo:
		if tem_tudo(k) < int(custo[k]):
			return false
	return true

func paga(custo: Dictionary) -> bool:
	if not pode(custo):
		Som.toca("erro")
		return false
	for k in custo:
		tira(k, int(custo[k]))
	return true

func preco(id: String) -> int:
	var m = 1.0 + s.enf.size() * 0.01
	var amiz := 0.0
	for v in s.amigos:
		amiz += coracoes(v) * 0.002
	m += minf(amiz, 0.36)
	if s.salas.get("cofre", false) is bool and s.salas.get("cofre", false):
		m += 0.15
	if Historia.acabou(): m += 0.1   # a luz do Girassol de Ouro
	if s.acess == "colher" and Dados.item(id).cat == "peixe": m += 0.25
	return int(round(float(Dados.item(id).preco) * m))

# ---------- níveis e metas ----------
func xp_para(nv: int) -> int:
	return int(50 * pow(nv, 1.55))

func xp(n: float) -> void:
	s.xp += n
	while s.nv < Dados.j.nv_max and s.xp >= xp_para(int(s.nv)):
		s.xp -= xp_para(int(s.nv))
		s.nv += 1
		s.energia = energia_max()
		s.vida = vida_max()
		subiu.emit(int(s.nv))
		Som.toca("nivel")

## O que cada nível libera: lista de [nome, desenho].
func novidades(nv: int) -> Array:
	var l := []
	for k in Dados.j.plantas:
		if int(Dados.j.plantas[k].nv) == nv:
			l.append([Dados.j.plantas[k].nome, "i_" + k])
	for k in Dados.j.obras:
		if int(Dados.j.obras[k].nv) == nv:
			l.append([Dados.j.obras[k].nome, icone_obra(k)])
	for k in Dados.j.animais:
		if int(Dados.j.animais[k].nv) == nv:
			l.append([Dados.j.animais[k].nome, "b_%s_0_0" % k])
	for k in Dados.j.pets:
		if int(Dados.j.pets[k].nv) == nv:
			l.append([Dados.j.pets[k].nome, "s_%s_senta" % k])
	for k in Dados.j.enfeites:
		if int(Dados.j.enfeites[k].nv) == nv:
			l.append([Dados.j.enfeites[k].nome, icone_enfeite(k)])
	return l

func icone_obra(k: String) -> String:
	return {"galinheiro": "galinheiro", "cozinha": "fogao", "mina": "entrada", "apiario": "apiario", "tacho": "barril", "casa": "i_casa", "estabulo": "estabulo", "oficina": "oficina"}[k]

func icone_enfeite(k: String) -> String:
	return {"espantalho": "espantalho", "vasos": "vaso1", "mascote": "s_furao_0", "pomar": "frutifera_1_2", "lampioes": "lampiao", "cerca": "cerca_h", "poco": "poco", "balanco": "balanco", "luzes": "luzes", "bancada": "bancada", "moinho": "moinho_0"}[k]

func conta(st: String, n := 1) -> void:
	s.st[st] = int(s.st.get(st, 0)) + n
	_ve_meta()

func marca(st: String, n: int) -> void:
	s.st[st] = maxi(int(s.st.get(st, 0)), n)
	_ve_meta()

func _ve_meta() -> void:
	while int(s.meta) < Dados.j.metas.size():
		var m: Dictionary = Dados.j.metas[int(s.meta)]
		if int(s.st.get(m.st, 0)) < int(m.n):
			return
		s.meta += 1
		s.g += int(m.g)
		xp(15 + int(s.meta) * 3)
		cumpriu.emit(m)

func coracoes(v: String) -> int:
	return mini(10, int(s.amigos.get(v, 0)) / 100)

# ---------- fazenda ----------
func chave(t: Vector2i) -> String:
	return "%d,%d" % [t.x, t.y]

func bloco(k: String) -> Vector2i:
	var a := k.split(",")
	return Vector2i(int(a[0]), int(a[1]))

func reservado(t: Vector2i) -> bool:
	var p := Vector2(t) + Vector2(0.5, 0.5)
	for r in RESERVA:
		if r.has_point(p):
			return true
	return false

func terra_livre(t: Vector2i) -> bool:
	if reservado(t) or s.objs.has(chave(t)):
		return false
	for c in [Vector2(3, 3), Vector2(13, 3), Vector2(3, 13), Vector2(13, 13)]:
		var k := Dados.piso("fazenda", Vector2(t) * T + c)
		if k != Dados.GRAMA and k != Dados.TERRA:
			return false
	return true

# ---------- grama ----------
func tem_grama(t: Vector2i) -> bool:
	var o: String = s.pisos.get(chave(t), "")
	return o == "grama" or (o == "" and Dados.piso("fazenda", (Vector2(t) + Vector2(0.5, 0.5)) * T) == Dados.GRAMA)

func pode_grama(t: Vector2i) -> bool:
	var so = s.solo.get(chave(t))
	return terra_livre(t) and (so != null and so.c == "" or so == null and not tem_grama(t))

func poe_grama(t: Vector2i) -> void:
	s.solo.erase(chave(t))
	s.pisos.erase(chave(t))
	if not tem_grama(t): s.pisos[chave(t)] = "grama"

## Arar arranca a grama: o bloco fica de terra mesmo depois que a lavoura some.
func tira_grama(t: Vector2i) -> void:
	if not tem_grama(t): return
	s.pisos.erase(chave(t))
	if tem_grama(t): s.pisos[chave(t)] = "terra"
	s.cortado[chave(t)] = true

func _cria(t: Vector2i, tipo: String, hp: int) -> void:
	s.objs[chave(t)] = {"t": tipo, "v": randi() % 9, "hp": hp}

func _gera_mato() -> void:
	for y in range(6, 48):
		for x in range(2, 70):
			var t := Vector2i(x, y)
			if not terra_livre(t):
				continue
			var campo := Rect2(23, 14, 18, 14.5).has_point(Vector2(t))
			var r := randf()
			if campo:
				if x > 27 and x < 36 and y < 18:
					continue
				if r < 0.10: _cria(t, "mato", 1)
				elif r < 0.155: _cria(t, "pedra", 3)
				elif r < 0.20: _cria(t, "galho", 1)
			else:
				var perto := false
				for d in [Vector2i(-1, 0), Vector2i(-2, 0), Vector2i(0, -1), Vector2i(-1, -1), Vector2i(1, -1), Vector2i(1, 0)]:
					var o = s.objs.get(chave(t + d))
					if o != null and o.t == "arvore":
						perto = true
				if r < 0.15 and not perto: _cria(t, "arvore", 10)
				elif r < 0.20: _cria(t, "mato", 1)
				elif r < 0.225: _cria(t, "pedra", 3)
				elif r < 0.24: _cria(t, "galho", 1)
				elif r < 0.25: _cria(t, "arbusto", 2)

func pronta(so: Dictionary) -> bool:
	return so.c != "" and int(so.f) >= int(Dados.j.plantas[so.c].dias)

## Quantos dias a planta passa em cada fase: semente, broto e crescida.
func ciclo(c: String) -> Array:
	var n := int(Dados.j.plantas[c].dias)
	var broto := ceili(n / 2.0) - 1
	return [1, broto, n - 1 - broto]

## O que uma comida devolve: energia e metade disso em vida.
func ganho(id: String) -> Dictionary:
	var e := float(Dados.item(id).get("energia", 0))
	return {"energia": int(e), "vida": int(e * 0.5)}

## 0 semente, 1 broto, 2 crescida, 3 pronta.
func fase(so: Dictionary) -> int:
	if pronta(so):
		return 3
	var f := float(so.f) / float(Dados.j.plantas[so.c].dias)
	return 0 if so.f == 0 else 1 if f < 0.5 else 2

func na_estacao(c: String) -> bool:
	var e := int(Dados.j.plantas[c].est)
	return e < 0 or e == estacao() or sala("mural")

func sala(k: String) -> bool:
	return s.salas.get(k) is bool and s.salas[k]

# ---------- virar o dia ----------
func dormir(desmaiou: bool) -> Dictionary:
	var res := {"vendas": [], "total": 0, "avisos": []}
	for id in s.venda:
		var v := preco(id) * int(s.venda[id])
		res.vendas.append([id, int(s.venda[id]), v])
		res.total += v
	s.g += res.total
	if res.total > 0:
		conta("ganhou", res.total)
	s.venda = {}
	if desmaiou:
		var perda := mini(1000, int(s.g * 0.1))
		s.g -= perda
		res.avisos.append("Você apagou de cansaço. Alguém levou você para casa e %d moedas sumiram." % perda)
	var est0 := estacao()
	# plantas
	var molhou: bool = s.chuva
	s.dia += 1
	for k in s.solo:
		var so: Dictionary = s.solo[k]
		if so.c != "" and (so.a or molhou) and not pronta(so):
			so.f = int(so.f) + 1
		so.a = false
	if estacao() != est0:
		var n := 0
		for k in s.solo:
			var so: Dictionary = s.solo[k]
			if so.c != "" and not na_estacao(so.c):
				so.c = ""
				so.f = 0
				n += 1
		res.avisos.append("Começou %s.%s" % [["a primavera", "o verão", "o outono", "o inverno"][estacao()], " %d plantas da outra estação secaram." % n if n else ""])
	# terra vazia volta a ser grama aos poucos
	for k in s.solo.keys():
		if s.solo[k].c == "" and randf() < 0.12:
			s.solo.erase(k)
	s.chuva = s.amanha
	s.amanha = sorteia_chuva(int(s.dia) + 1)
	s.abraco = false
	if s.chuva and estacao() != 3:
		for k in s.solo:
			s.solo[k].a = true
	for k in s.objs:
		if s.objs[k].t == "irrigador":
			for y in range(-1, 2):
				for x in range(-1, 2):
					var q := chave(bloco(k) + Vector2i(x, y))
					if s.solo.has(q):
						s.solo[q].a = true
	if s.par != "":
		var n := 0
		for k in s.solo:
			if s.solo[k].c != "" and not s.solo[k].a and n < 12:
				s.solo[k].a = true
				n += 1
	# animais
	var fome := 0
	for a in s.animais:
		a.dias = int(a.dias) + 1
		if not a.comeu:
			if s.cocho > 0:
				s.cocho -= 1
				a.comeu = true
		if a.comeu:
			a.produto = 2 if a.amor > 60 and randf() < 0.35 else 1
			a.amor = minf(100.0, a.amor + (3.0 if sala("curral") else 1.5))
		else:
			fome += 1
			a.amor = maxf(0.0, a.amor - 6.0)
		a.comeu = false
		a.carinho = false
	if fome:
		res.avisos.append("%d %s com fome. Ponha feno no cocho do pasto." % [fome, "animais ficaram" if fome > 1 else "animal ficou"])
	if int(s.obras.get("apiario", 0)) > 0:
		s.bau["mel"] = int(s.bau.get("mel", 0)) + 2
		res.avisos.append("O apiário deixou 2 favos de mel no baú.")
	for m in s.proc:
		for id in s.proc[m]:
			var sai: String = "c_" + id if m == "tacho" else Dados.j.artesanal[id]
			s.bau[sai] = int(s.bau.get(sai, 0)) + int(s.proc[m][id])
			res.avisos.append("%d × %s no baú." % [int(s.proc[m][id]), Dados.item(sai).nome])
		s.proc[m] = {}
	# natureza: mato, pedras e flores novas
	var tenta := 0
	var novos := 0
	while novos < 9 and tenta < 200:
		tenta += 1
		var t := Vector2i(randi_range(3, 68), randi_range(8, 46))
		if not terra_livre(t) or s.solo.has(chave(t)) or s.pisos.has(chave(t)):
			continue
		var r := randf()
		if r < 0.35: _cria(t, "mato", 1)
		elif r < 0.5: _cria(t, "pedra", 3)
		elif r < 0.62: _cria(t, "galho", 1)
		elif r < 0.82: _cria(t, "flor", 1)
		elif r < 0.92: _cria(t, "cogumelo", 1)
		elif t.x < 21 or t.y > 30: _cria(t, "arvore", 10)
		novos += 1
	s.presente = {}
	s.falou = {}
	s.festa_foi = false
	s.efeito = {}
	s.minuto = 360.0
	s.energia = energia_max() * (0.6 if desmaiou else 1.0)
	s.vida = vida_max()
	s.mapa = "casa"
	s.x = -1.0
	s.y = 0.0
	var niver := aniversario(estacao(), dia_estacao())
	if niver != "": res.avisos.append("Hoje é aniversário: %s. Um presente vale muito mais!" % Dados.j.vila[niver].nome)
	if idade_filho() == 0: res.avisos.append("%s chegou! O berço está no quarto das crianças." % s.filho.nome)
	if idade_filho() == 7: res.avisos.append("%s já anda pela casa." % s.filho.nome)
	if festa():
		res.avisos.append("Hoje tem %s! Vá até a praça da vila." % Dados.j.festas[estacao()].nome)
	elif s.chuva:
		res.avisos.append("Está %s hoje." % ("nevando" if estacao() == 3 else "chovendo, então a roça já está regada"))
	conta("dormiu")
	salvar()
	return res

# ---------- compras ----------
func construir(k: String) -> bool:
	var o: Dictionary = Dados.j.obras[k]
	var n := int(s.obras[k])
	if s.nv < o.nv or n >= o.custos.size() or not paga(o.custos[n]):
		return false
	s.obras[k] = n + 1
	marca("obra_" + k, 1)
	xp(30 + int(o.nv) * 10)
	avisa(o.nome + ": pronto!", "")
	Som.toca("nivel")
	return true

func enfeitar(k: String) -> bool:
	if s.enf.has(k) or s.nv < Dados.j.enfeites[k].nv or not paga(Dados.j.enfeites[k].custo):
		return false
	s.enf[k] = true
	xp(20)
	Som.toca("colhe")
	return true

func vagas(casa: String) -> int:
	var n := 0
	for a in s.animais:
		if Dados.j.animais[a.k].casa == casa:
			n += 1
	return 12 - n

func comprar_animal(k: String) -> bool:
	var a: Dictionary = Dados.j.animais[k]
	if s.nv < a.nv or int(s.obras[a.casa]) == 0 or vagas(a.casa) <= 0 or not paga({"g": a.custo}):
		return false
	s.animais.append({"k": k, "v": randi() % int(a.racas), "amor": 20.0, "comeu": true, "carinho": false, "produto": 0, "dias": 0})
	conta("animais")
	xp(20)
	Som.toca("moeda")
	return true

func adotar(k: String) -> bool:
	if s.pets.has(k) or s.nv < Dados.j.pets[k].nv or not paga({"g": Dados.j.pets[k].custo}):
		return false
	s.pets[k] = 0
	xp(20)
	Som.toca("colhe")
	return true

func entregar(k: String) -> bool:
	if sala(k):
		return false
	var d: Dictionary = s.salas.get(k, {})
	var pede: Dictionary = Dados.j.salas[k].pede
	var ok := true
	var deu := false
	for id in pede:
		var q := mini(int(pede[id]) - int(d.get(id, 0)), tem_tudo(id))
		if q > 0:
			tira(id, q)
			d[id] = int(d.get(id, 0)) + q
			deu = true
		if int(d.get(id, 0)) < int(pede[id]):
			ok = false
	s.salas[k] = true if ok else d
	if ok:
		conta("salas")
		xp(100)
		Som.toca("nivel")
		avisa(Dados.j.salas[k].nome + " restaurada!")
	elif deu:
		Som.toca("pega")
	return deu
