"""Efeitos sonoros do jogo, todos sintetizados aqui -> sons/*.wav. Rode na pasta do projeto: python versao-idle/exportar/sons.py"""
import math, os, random, struct, wave
SR = 22050; os.makedirs('sons', exist_ok=True); r = random.Random(7)
def vazio(d): return [0.0] * int(SR * d)
def ruido(n): return [r.uniform(-1, 1) for _ in range(n)]
def banda(x, f, q=1.0, tipo='bp'):   # filtro biquad; f pode ser função do tempo 0..1
    y = []; a = b = c = d = 0.0; n = len(x); fx = f if callable(f) else None; co = None
    for i, s in enumerate(x):
        if co is None or (fx and i % 32 == 0):
            w = 2 * math.pi * min(SR * .45, fx(i / n) if fx else f) / SR; al = math.sin(w) / (2 * q); cs = math.cos(w); a0 = 1 + al
            k = {'bp': (al, 0, -al), 'lp': ((1 - cs) / 2, 1 - cs, (1 - cs) / 2), 'hp': ((1 + cs) / 2, -1 - cs, (1 + cs) / 2)}[tipo]
            co = [v / a0 for v in (*k, -2 * cs, 1 - al)]
        o = co[0] * s + co[1] * a + co[2] * b - co[3] * c - co[4] * d; b, a = a, s; d, c = c, o; y.append(o)
    return y
def env(x, atq=.003, cai=.1, seg=0.0): return [s * min(1, i / SR / atq) * (1 if i / SR < seg else math.exp(-(i / SR - seg) / cai)) for i, s in enumerate(x)]
def tom(d, f, cai=.1, forma='sen', atq=.002, vib=0):
    y = []; fase = 0.0; n = int(SR * d)
    for i in range(n):
        t = i / SR; q = f(i / n) if callable(f) else f; fase += q * (1 + vib * math.sin(t * 38)) / SR; p = fase % 1
        v = math.sin(2 * math.pi * p) if forma == 'sen' else 4 * abs(p - .5) - 1 if forma == 'tri' else (1 if p < .5 else -1) * .6 if forma == 'qua' else 2 * p - 1
        y.append(v * min(1, t / atq) * math.exp(-t / cai))
    return y
def soma(d, *ps):   # (som, início, volume)
    y = vazio(d)
    for s, t0, v in ps:
        k = int(t0 * SR)
        for i, a in enumerate(s):
            if k + i < len(y): y[k + i] += a * v
    return y
def grava(nome, x, pico=.8):
    m = max(1e-6, max(abs(s) for s in x)); n = len(x); fim = int(SR * .012)
    with wave.open(f'sons/{nome}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b''.join(struct.pack('<h', int(s / m * pico * min(1, (n - i) / fim) * 32000)) for i, s in enumerate(x)))
def nz(d, f, q, cai, atq=.002, tipo='bp', seg=0.0): return env(banda(ruido(int(SR * d)), f, q, tipo), atq, cai, seg)
def estalos(d, n, f0, f1, dur=.012, q=1.5): return soma(d, *[(nz(dur * 4, r.uniform(f0, f1), q, dur, .0005), r.uniform(0, d * .75), r.uniform(.3, 1)) for _ in range(n)])

# passos
grava('passo_grama', soma(.16, (nz(.14, 2600, .7, .03, .01), 0, 1), (nz(.1, 300, 1, .02), 0, .6)), .5)
grava('passo_terra', soma(.14, (nz(.12, 700, .8, .025), 0, 1), (tom(.1, lambda t: 110 - 40 * t, .03), 0, .7)), .5)
grava('passo_madeira', soma(.14, (tom(.12, 190, .025), 0, 1), (tom(.12, 410, .014), 0, .5), (nz(.05, 1500, 1, .006), 0, .3)), .5)
grava('passo_pedra', soma(.12, (nz(.09, 1900, 1.2, .012), 0, 1), (tom(.08, 260, .015), 0, .6)), .45)
grava('passo_neve', soma(.2, (nz(.18, lambda t: 1500 + 900 * t, .8, .05, .02), 0, 1), (estalos(.16, 9, 2500, 4500), 0, .5)), .5)
# roça
grava('corta', soma(.34, (nz(.2, lambda t: 5200 - 3200 * t, 1.1, .05, .02), 0, .8), (estalos(.26, 26, 2800, 7000, .006), .04, 1.0), (nz(.12, 3400, .8, .03), .1, .7)))
grava('foice', nz(.24, lambda t: 900 + 2600 * math.sin(t * 3.1), 1.6, .07, .05), .5)
gotas = [(tom(.05, (lambda f: lambda t: f * (1 + .7 * t))(r.uniform(700, 1900)), .014), r.uniform(.05, .6), r.uniform(.15, .5)) for _ in range(26)]
grava('regar', soma(.75, (nz(.7, 2900, .6, .16, .06, seg=.3), 0, 1), (nz(.7, 1100, 1.5, .16, .05, seg=.3), 0, .5), *gotas), .6)
grava('encher', soma(.95, *[(tom(.13, (lambda f: lambda t: f * (1 + .9 * t))(260 + i * 48), .045), i * .095, 1) for i in range(8)], (nz(.9, lambda t: 700 + 1500 * t, 1.2, .3, .05, seg=.5), 0, .5)), .7)
grava('enxada', soma(.32, (tom(.16, lambda t: 150 - 80 * t, .05), 0, 1.1), (nz(.2, 520, .7, .05), 0, 1), (estalos(.28, 18, 700, 2400, .008), .04, .7), (tom(.05, 1500, .008), 0, .25)))
grava('semente', soma(.24, *[(nz(.04, r.uniform(1100, 2000), 3, .009), i * .045, 1 - i * .15) for i in range(4)], (nz(.1, 500, 1, .02), .1, .5)), .5)
grava('grama', soma(.34, (nz(.3, lambda t: 2200 + 900 * math.sin(t * 14), .9, .1, .04), 0, 1), (estalos(.25, 10, 2000, 5000), .02, .5)), .5)
grava('colhe', soma(.42, (nz(.09, 1800, 1, .02), 0, .6), (tom(.08, lambda t: 300 + 700 * t, .03), .02, 1), (tom(.24, 784, .07, 'tri'), .09, .5), (tom(.26, 1175, .08, 'tri'), .15, .5)))
# madeira
def toc(k=1): return soma(.3, (tom(.2, 175 * k, .045), 0, 1), (tom(.15, 390 * k, .025), 0, .8), (tom(.1, 830 * k, .012), 0, .5), (nz(.1, 2400, .8, .014), 0, .8), (estalos(.16, 8, 1500, 4000, .006), .03, .4))
grava('machado', toc())
grava('galho', soma(.2, (nz(.06, 2600, 1, .009), 0, 1), (nz(.08, 1700, 1.5, .012), .045, .8), (tom(.08, 520, .012), 0, .6)))
def range_(t): return 130 + 90 * t + 30 * math.sin(t * 40)
grava('arvore_cai', soma(1.5, (banda([s * (1 if (i // 260) % 3 else .15) for i, s in enumerate(tom(.6, range_, .5, 'ser', .05))], 900, 1.5), 0, .9), (nz(.9, lambda t: 2600 - 1700 * t, .7, .25, .2), .35, .8), (tom(.4, lambda t: 95 - 45 * t, .12), .68, 2.0), (nz(.5, 380, .7, .12), .68, 1.6), (estalos(.6, 40, 1200, 5000), .66, .9)))
# pedra e mina
def tinido(f, c=.09): return soma(.4, *[(tom(.38, f * m, c / (1 + i * .5)), 0, 1 / (1 + i)) for i, m in enumerate((1, 1.51, 2.17, 2.93))])
grava('picareta', soma(.38, (tinido(1650, .05), 0, .8), (nz(.08, 3200, .8, .012), 0, 1), (estalos(.22, 12, 900, 3000), .03, .7), (tom(.09, 210, .025), 0, .8)))
grava('pedra_quebra', soma(.6, (nz(.3, 900, .6, .07), 0, 1.2), (tom(.2, lambda t: 130 - 60 * t, .06), 0, 1.2), (estalos(.5, 34, 500, 2800, .012), .02, 1)))
grava('minerio', soma(.8, (nz(.2, 1000, .6, .05), 0, .8), (estalos(.3, 14, 600, 2600), 0, .5), *[(tinido(f, .16), .05 + i * .075, .5) for i, f in enumerate((1319, 1568, 2093))]))
grava('escada', soma(.75, *[(toc(.8 + i * .12), i * .13, .7) for i in range(5)]))
# luta
grava('espada', soma(.3, (nz(.2, lambda t: 2200 + 4200 * math.sin(t * 3), 2.2, .06, .035), 0, 1), (tinido(3100, .05), .02, .16)), .55)
grava('acerta', soma(.24, (tom(.14, lambda t: 240 - 150 * t, .04), 0, 1.2), (nz(.1, 1300, .7, .02), 0, 1), (nz(.14, lambda t: 700 - 300 * t, 3, .04), .02, .7)))
grava('derrota', soma(.55, (tom(.4, lambda t: 620 - 470 * t, .13, 'tri', vib=.08), 0, .9), (nz(.4, lambda t: 2200 - 1500 * t, .8, .12, .03), .08, .8), (tom(.12, lambda t: 500 + 900 * t, .05), .3, .4)))
grava('dano', soma(.34, (tom(.26, lambda t: 330 - 190 * t, .08, 'qua'), 0, .5), (nz(.12, 800, .8, .03), 0, 1), (tom(.14, 100, .05), 0, 1)))
# pesca
def splash(d=.55, k=1): return soma(d, (nz(.3, lambda t: 2400 * k - 1200 * t, .6, .08, .008), 0, 1), (tom(.16, lambda t: 170 + 260 * t, .05), .02, .8), *[(tom(.05, (lambda f: lambda t: f * (1 + .8 * t))(r.uniform(600, 1500)), .014), r.uniform(.1, d - .1), r.uniform(.2, .5)) for _ in range(12)])
grava('lanca', soma(.6, (nz(.3, lambda t: 800 + 2400 * t, 1.6, .1, .08), 0, 1), *[(nz(.02, 3600, 3, .003), .18 + i * .024, .5) for i in range(15)]), .5)
grava('boia', splash(.4, .8), .6); grava('peixe_sai', splash(.7, 1.2), .85)
grava('fisgou', soma(.4, (splash(.35), 0, .7), (tom(.09, 988, .05, 'tri'), .02, .7), (tom(.12, 1319, .06, 'tri'), .11, .8)))
grava('carretel', soma(.24, *[(soma(.03, (nz(.03, 2900, 3, .003), 0, 1), (tom(.02, 1400, .004), 0, .5)), i * .048, 1) for i in range(5)]), .32)
grava('escapou', soma(.6, (splash(.4, .7), .1, .6), (tom(.3, lambda t: 440 - 190 * t, .12, 'tri'), 0, .7)))
# casa, loja e gente
grava('porta', soma(.55, (tom(.06, 900, .008), 0, .5), (banda(tom(.3, lambda t: 210 + 130 * t, .3, 'ser', .05), 1100, 3), .05, .35), (tom(.16, 120, .045), .33, 1.2), (nz(.08, 900, .8, .015), .33, .8)), .6)
grava('sino', soma(.9, (tinido(2093, .3), 0, .8), (tinido(2637, .3), .12, .6)), .45)
grava('moeda', soma(.5, (tinido(2350, .09), 0, .7), (tinido(3136, .14), .07, .9)), .55)
grava('compra', soma(.7, (nz(.04, 2600, 1, .008), 0, .7), (nz(.05, 1500, 1, .01), .07, .7), (tinido(2637, .16), .15, .9), (tinido(3520, .12), .24, .5)), .6)
grava('pega', soma(.2, (tom(.08, lambda t: 420 + 420 * t, .04), 0, 1), (tom(.12, 1047, .04, 'tri'), .06, .5)), .5)
grava('bau', soma(.4, (banda(tom(.2, lambda t: 160 + 120 * t, .2, 'ser', .03), 900, 3), 0, .4), (tom(.12, 140, .035), .17, 1), (nz(.06, 1200, 1, .012), .17, .7)), .6)
grava('come', soma(.6, *[(soma(.16, (nz(.1, r.uniform(900, 1600), .9, .022), 0, 1), (estalos(.1, 6, 1500, 4000), 0, .6)), i * .16, 1 - i * .15) for i in range(3)]), .65)
grava('cozinha', soma(1.3, (nz(1.25, 4600, .5, .3, .05, seg=.7), 0, .55), (estalos(1.2, 50, 2500, 6500, .004), 0, .9), (tinido(2637, .2), .95, .5)), .6)
grava('presente', soma(.7, (estalos(.25, 24, 3000, 7000, .006), 0, .7), *[(tom(.25, f, .1, 'tri'), .2 + i * .09, .6) for i, f in enumerate((659, 831, 988, 1319))]), .6)
grava('martelo', soma(.95, *[(toc(1.25), i * .23, 1) for i in range(4)]))
grava('bigorna', soma(1.4, *[(soma(.5, (tinido(1240, .16), 0, 1), (nz(.06, 3000, .8, .01), 0, .8), (tom(.08, 230, .02), 0, .6)), i * .32, 1) for i in range(3)], (nz(.45, 5200, .6, .18, .03), .95, .5)), .7)
grava('dorme', soma(1.6, *[(tom(.9, f, .35, 'tri', .02), i * .22, .6) for i, f in enumerate((784, 659, 523, 392))]), .5)
grava('erro', soma(.28, (tom(.12, 196, .06, 'tri'), 0, 1), (tom(.14, 155, .07, 'tri'), .1, 1)), .5)
grava('menu', soma(.1, (tom(.06, 620, .02, 'tri'), 0, 1), (nz(.02, 2500, 2, .004), 0, .4)), .4)
grava('fala', soma(.32, *[(banda(tom(.07, f, .05, 'ser', .008), 900, 1.4), i * .075, 1) for i, f in enumerate((210, 250, 225, 270))]), .4)
grava('nivel', soma(1.2, *[(soma(.6, (tom(.55, f, .2, 'tri'), 0, 1), (tom(.55, f * 2, .12), 0, .4)), i * .1, .7) for i, f in enumerate((523, 659, 784, 1047, 1319))]), .65)
# bichos
grava('galinha', soma(.6, *[(banda(tom(.1, (lambda k: lambda t: k * (1 + .35 * math.sin(t * 3)))(560 + 60 * (i == 3)), .06, 'ser', .008), 1500, 2.2), i * .13, 1 + (i == 3) * .6) for i in range(4)]), .45)
grava('pato', soma(.5, *[(banda(tom(.15, lambda t: 330 - 70 * t, .08, 'ser', .006), 1150, 3), i * .2, 1) for i in range(2)]), .45)
grava('vaca', banda(tom(1.0, lambda t: 128 + 34 * math.sin(t * 3) , .7, 'ser', .12), lambda t: 330 + 420 * math.sin(t * 3), 2.4), .55)
def treme(d, f, k): return [s * (.55 + .45 * math.sin(i / SR * 2 * math.pi * k)) for i, s in enumerate(tom(d, f, .5, 'ser', .05))]
grava('ovelha', banda(treme(.75, 300, 13), 1000, 2), .45); grava('cabra', banda(treme(.65, 390, 17), 1400, 2), .45)
grava('porco', soma(.5, *[(banda(soma(.2, (tom(.18, 95, .1, 'ser', .01), 0, 1), (nz(.18, 700, 1, .06), 0, .8)), 620, 2.4), i * .22, 1) for i in range(2)]), .5)
grava('coelho', soma(.2, (tom(.06, lambda t: 1500 + 500 * t, .03), 0, .6), (tom(.06, lambda t: 1600 + 400 * t, .03), .09, .6)), .3)
grava('cachorro', soma(.5, *[(banda(tom(.13, lambda t: 420 - 200 * t, .06, 'ser', .006), 900, 1.6), i * .22, 1) for i in range(2)]), .5)
grava('gato', banda(tom(.6, lambda t: 520 + 260 * math.sin(t * 3), .4, 'ser', .06), lambda t: 900 + 1300 * math.sin(t * 3), 2.6), .4)
# ambiente
for i in range(3):
    f = (2900, 3500, 2500)[i]; grava(f'passaro_{i}', soma(.9, *[(tom(.09, (lambda a, b: lambda t: a + b * math.sin(t * 3.1))(f + r.uniform(-300, 300), r.choice((500, -400, 700))), .06, 'sen', .012), k * .13 + (k > 2) * .12, r.uniform(.5, 1)) for k in range(5)]), .3)
grava('grilo', soma(.9, *[([s * (.5 + .5 * math.sin(i / SR * 2 * math.pi * 60)) for i, s in enumerate(tom(.12, 4300, .08, 'sen', .02))], k * .2, 1) for k in range(4)]), .16)
grava('goteira', soma(1.0, *[(tom(.12, lambda t: 1100 + 900 * t, .025), .02 + k * .17, .45 ** k) for k in range(4)]), .4)
print(len(os.listdir('sons')), 'arquivos em sons/')
