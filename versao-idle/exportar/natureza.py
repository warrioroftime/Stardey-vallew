"""Bichos soltos, flores, praia, parquinho e ícones novos -> imagens/natureza.png e dados/natureza.json.
Rodar na pasta do projeto depois de gente.py."""
import json, math, random
from PIL import Image, ImageChops, ImageDraw
FG = json.load(open('dados/figuras.json')); FI = Image.open('imagens/figuras.png').convert('RGBA')
def h(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def tom(c, k): return tuple(max(0, min(255, int(v * k + (255 - v) * max(0, k - 1) * .5))) for v in c)
class Q:
    """Figura com luz automática: cada forma ganha borda clara em cima à esquerda e escura embaixo à direita."""
    def __init__(s, w, a): s.im = Image.new('RGBA', (w, a)); s.d = ImageDraw.Draw(s.im)
    def f(s, tipo, xy, c, luz=1.28, som=.7, **k):
        c = h(c) if isinstance(c, str) else c; m = Image.new('L', s.im.size); getattr(ImageDraw.Draw(m), tipo)(xy, fill=255, **k)
        s.im.paste(c + (255,), (0, 0), m)
        for dx, q in ((1, luz), (-1, som)):
            b = Image.new('L', m.size); b.paste(m, (dx, dx)); s.im.paste(tom(c, q) + (255,), (0, 0), ImageChops.subtract(m, b))
        return s
    def e(s, x, y, rx, ry, c, **k): return s.f('ellipse', (x - rx, y - ry, x + rx, y + ry), c, **k)
    def r(s, x, y, w, a, c, **k): return s.f('rectangle', (x, y, x + w - 1, y + a - 1), c, **k)
    def p(s, pts, c, **k): return s.f('polygon', pts, c, **k)
    def l(s, xy, c, w=1): s.d.line(xy, h(c), w); return s
    def t(s, *pc):
        for x, y, c in pc: s.d.point((x, y), h(c))
        return s
    def fim(s, c='#2a0f18'):
        a = s.im.split()[3].point(lambda v: 255 if v else 0); q = Image.new('L', (a.width + 2, a.height + 2)); q.paste(a, (1, 1)); g = q
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): g = ImageChops.lighter(g, ImageChops.offset(q, *d))
        o = Image.new('RGBA', q.size); o.paste(h(c) + (255,), (0, 0), g); o.alpha_composite(s.im, (1, 1)); return o
L = {}

# ---- pássaros: 0 parado, 1 bicando, 2 e 3 voando (virados para a direita) ----
AVES = {'pardal': ('#a87850', '#f0dcc0', '#6c4428', '#e8a838'), 'sabia': ('#8c7058', '#f08838', '#5c4438', '#f8c838'), 'canario': ('#f8d030', '#fff0a0', '#d89020', '#f07828'), 'azulao': ('#3c78e0', '#a8d0ff', '#2448a0', '#4a4a5c'),
        'cardeal': ('#e84030', '#ffffff', '#98a0ac', '#f8b838'), 'pombo': ('#a0a8bc', '#d4d8e4', '#646c88', '#e88878'), 'gaivota': ('#f8fcff', '#ffffff', '#a4b0c4', '#f8a820')}
for n, (co, ba, asa, bi) in AVES.items():
    g = 1 if n in ('pombo', 'gaivota') else 0
    for f in range(4):
        q = Q(20, 16)
        if f < 2:
            dy = 3 if f else 0; q.p([(1, 10 - g), (6, 8), (6, 11)], asa); q.e(8, 9, 4 + g, 3 + g, co); q.e(9, 11, 3 + g, 1.6, ba, luz=1.05)
            q.p([(3, 8), (9, 7 - g), (8, 11)], asa); q.e(12 + g, 5 - g + dy, 2.6, 2.6, co); q.t((13 + g, 5 - g + dy, '#1c1420')); q.l((15 + g, 6 - g + dy + f, 17 + g, 6 - g + dy + f), bi); q.l((7, 13 + g, 7, 14 + g), bi); q.l((10, 13 + g, 10, 14 + g), bi)
        else:
            q.p([(0, 7), (5, 8), (5, 11)], asa); q.e(9, 9, 5, 2.6, co); q.e(10, 11, 3.4, 1, ba, luz=1.05); q.e(14, 7, 2.5, 2.5, co); q.t((15, 7, '#1c1420')); q.l((17, 8, 18, 8), bi)
            q.p([(6, 8), (11, 8), (5, 0), (3, 1)] if f == 2 else [(6, 9), (11, 9), (6, 15), (3, 14)], asa)
        L[f'ave_{n}_{f}'] = q.fim()
# ave alta no céu, vista de cima
for f in range(3):
    q = Q(26, 16); y = (2, 6, 10)[f]
    q.p([(12, 6), (2, y), (0, y + 2), (10, 10)], '#eef4fc'); q.p([(14, 6), (24, y), (25, y + 2), (16, 10)], '#eef4fc'); q.l((0, y + 2, 3, y + 2), '#4c5468'); q.l((22, y + 2, 25, y + 2), '#4c5468'); q.e(13, 8, 2, 5, '#ffffff'); q.t((13, 2, '#f8a820'), (13, 3, '#f8a820')); L[f'bando_{f}'] = q.fim('#4c5878')
for n, (a, b) in {'rosa': ('#f868b0', '#ffd0e8'), 'azul': ('#58a8f8', '#d0f0ff'), 'laranja': ('#f88828', '#ffe070'), 'branca': ('#ffffff', '#f0e8a0')}.items():
    for f in range(2):
        q = Q(11, 9); w = 4 if f == 0 else 2
        for s in (-1, 1): q.e(5 + s * (w / 2 + .5), 3, w / 2, 2.6, a); q.e(5 + s * (w / 2 + .3), 6.4, max(1, w / 2 - .6), 1.4, b)
        q.l((5, 1, 5, 7), '#3a2030'); L[f'borb_{n}_{f}'] = q.fim('#4a2038')
for f in range(2):   # siri
    q = Q(20, 13)
    for s in (-1, 1):
        for i in range(3): q.l((9.5 + s * 5, 7 + i, 9.5 + s * (8 + (i + f) % 2), 9 + i), '#b83020')
        q.l((9.5 + s * 5, 5, 9.5 + s * 7, 3 - f), '#e85030', 2); q.e(9.5 + s * 7.6, 2 + (1 - f), 1.8, 1.8, '#f86840')
    q.e(9.5, 7, 5.6, 3.6, '#f05c38'); q.t((7, 3, '#ffffff'), (12, 3, '#ffffff'), (7, 2, '#1c1420'), (12, 2, '#1c1420')); q.l((7, 7, 12, 7), '#a82c1c'); L[f'siri_{f}'] = q.fim()
for f in range(2):   # sapo
    q = Q(14, 11); q.e(6.5, 7 - f, 5.5, 3 + f * .4, '#58b03c'); q.e(6.5, 8 - f, 3.4, 1.8, '#d8f0a0', luz=1.05); q.e(3.5, 3 - f, 1.8, 1.8, '#74cc4c'); q.e(9.5, 3 - f, 1.8, 1.8, '#74cc4c'); q.t((3, 3 - f, '#1c1420'), (10, 3 - f, '#1c1420')); f and (q.l((1, 9, 3, 10), '#3c8430'), q.l((12, 9, 10, 10), '#3c8430')); L[f'sapo_{f}'] = q.fim()

# ---- flores ----
FLOR = {0: ('#f8508a', '#ffa8c8'), 1: ('#f8c820', '#fff090'), 2: ('#a060e8', '#d8b0ff'), 3: ('#f86030', '#ffb070'), 4: ('#ffffff', '#fff4b0'), 5: ('#4c90f0', '#b0d8ff')}
def florzinha(q, x, y, i, g=0):
    a, b = FLOR[i]
    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)) + (((-1, -1), (1, -1), (1, 1), (-1, 1)) if g else ()): q.t((x + dx, y + dy, b if dy < 0 or dx < 0 else a))
    q.t((x, y, '#fff8c0' if i != 1 and i != 4 else '#e88820'))
r = random.Random(4)
for v, cs in enumerate(((0, 4), (1, 3), (2, 0), (5, 4), (3, 1, 2), (0, 1, 2, 5))):   # canteiro com borda de pedrinhas
    q = Q(44, 24); q.f('rounded_rectangle', (1, 9, 42, 22), '#6c4028', radius=5)
    for x in range(2, 42, 6): q.e(x + 2, 21, 2.6, 1.8, '#c8bcb0')
    for x in (1, 42): q.e(x, 15, 1.4, 3, '#b8aca0')
    for j in range(3):
        for i in range(8):
            x, y = 5 + i * 5 + r.randint(-1, 1), 7 + j * 5 + r.randint(-1, 1); q.l((x, y, x, y + 5), '#2c7c34'); q.t((x - 1, y + 3, '#58b83c'), (x + 1, y + 2, '#7cd850')); florzinha(q, x, y, cs[(i + j) % len(cs)], 1)
    L[f'canteiro_{v}'] = q.fim('#34181c')
for v in range(6):     # moita florida solta
    q = Q(26, 19); q.e(12, 12, 10, 6, '#48a038'); q.e(7, 9, 5, 4, '#58b440'); q.e(16, 8, 6, 5, '#58b440')
    for i in range(13): x, y = 3 + r.random() * 19, 4 + r.random() * 12; (abs(x - 12) / 10) ** 2 + ((y - 10) / 7) ** 2 < 1 and florzinha(q, int(x), int(y), v)
    L[f'moita_{v}'] = q.fim('#143c24')
def sol(q, x, y, R=6):
    for i in range(14):
        a = i * math.tau / 14; q.l((x, y, x + math.cos(a) * R, y + math.sin(a) * R), '#f8b820' if i % 2 else '#ffe04c', 2)
    q.e(x, y, R * .5, R * .5, '#7c4420'); q.t((x - 1, y - 1, '#c88038'))
for v in range(3):     # touceira de girassóis, a flor da vila
    q = Q(40, 46); pts = ((9, 14 + v * 2), (21, 8), (32, 16 - v * 2), (15, 24), (27, 26))
    for x, y in pts: q.l((x, y, 20 + (x - 20) * .6, 44), '#2c7c34', 3); q.l((x, y, 20 + (x - 20) * .6, 44), '#58b83c', 1); q.e(20 + (x - 20) * .8 - 3, y + 14, 4, 2, '#4ca83c')
    for x, y in pts: sol(q, x, y, 7)
    L[f'girassois_{v}'] = q.fim('#3a2010')

# ---- praia ----
for v, (a, b) in enumerate((('#f04c44', '#ffffff'), ('#3c94e8', '#fff0a8'), ('#f8b820', '#ffffff'), ('#38b48c', '#ffe4d0'))):
    q = Q(50, 52); q.r(23, 14, 3, 37, '#e8d8c0')
    for i in range(8): x0, x1 = 1 + i * 6, 7 + i * 6; q.p([(24, 2), (x0, 20 - abs(i - 3.5) * 1.4 + 4), (x1, 20 - abs(i + 1 - 4.5) * 1.4 + 4)], a if i % 2 else b)
    q.e(24, 2, 2, 2, a); L[f'guardasol_{v}'] = q.fim()
    q = Q(20, 34); q.f('rounded_rectangle', (1, 1, 18, 32), b, radius=2); [q.r(1, y, 18, 4, a, luz=1.1, som=.9) for y in (5, 13, 21)]; q.f('rounded_rectangle', (4, 2, 15, 8), '#ffffff', radius=2); L[f'toalha_{v}'] = q.fim()
q = Q(74, 88)          # coqueiro
for i in range(56): x = 34 + math.sin(i / 56 * 1.5) * 9; q.r(int(x) - 3 + i // 28, 86 - i, 6 - i // 28, 1, '#a87c50' if i % 6 else '#74482c', luz=1.2)
cx, cy = 43, 28
for an, n in ((3.3, 34), (2.7, 32), (3.9, 28), (-.2, 28), (.45, 28), (-.8, 27), (4.4, 24), (1.2, 22), (2, 22)):
    for i in range(n):
        x, y = cx + math.cos(an) * i, cy + math.sin(an) * i * .75 + (i / n) ** 2 * 13; w = 5.4 * math.sin(math.pi * min(1, (i + 5) / (n + 5)))
        q.l((x, y - w * .5, x, y + w * .8), '#2f8c3c' if i % 3 else '#1f6830'); q.t((int(x), int(y - w * .5), '#8cdc54'), (int(x), int(y), '#5cbc48'))
for x, y in ((40, 32), (46, 33), (43, 36)): q.e(x, y, 3, 3, '#8c5430')
L['coqueiro'] = q.fim('#143020')
q = Q(90, 40); q.p([(2, 14), (86, 14), (76, 36), (14, 36)], '#e85040'); q.p([(2, 14), (86, 14), (84, 19), (4, 19)], '#ffffff'); q.p([(10, 14), (78, 14), (74, 17), (14, 17)], '#8c5430'); q.r(30, 11, 5, 6, '#c88848'); q.r(54, 11, 5, 6, '#c88848'); q.l((60, 13, 88, 2), '#c88848', 2); q.e(88, 2, 2, 2, '#e8a858'); L['barco'] = q.fim()
q = Q(44, 66)          # posto do salva-vidas
for x in (6, 34): q.r(x, 34, 4, 31, '#e8d0a0')
q.l((8, 40, 34, 62), '#c8a070', 2); q.l((34, 40, 8, 62), '#c8a070', 2); q.r(3, 32, 38, 5, '#f0dcb0'); q.r(7, 14, 30, 18, '#ffffff'); q.r(12, 17, 20, 10, '#5cc0e8'); q.p([(2, 14), (22, 1), (42, 14)], '#e84038'); q.r(18, 20, 8, 3, '#e84038'); q.r(20, 18, 4, 7, '#e84038'); L['posto'] = q.fim()
q = Q(94, 44)
for x in (1, 88): q.r(x, 2, 4, 41, '#e8c078')
for y in range(6, 24, 4): q.l((5, y, 88, y), '#ffffff')
for x in range(8, 88, 5): q.l((x, 6, x, 22), '#e4ecf4')
q.l((5, 5, 88, 5), '#f8c820', 2); L['rede'] = q.fim('#4c4458')
q = Q(14, 40); q.e(6.5, 19, 5.6, 19, '#40c0d8'); q.l((6, 2, 6, 36), '#ffffff', 2); q.l((2, 18, 11, 18), '#f8c820', 2); L['prancha'] = q.fim()
q = Q(28, 26); [q.r(x, 11, 7, 14, '#e8bc70') for x in (1, 10, 19)]; q.r(4, 16, 19, 9, '#f0c880'); [q.p([(x - 1, 11), (x + 3, 4), (x + 7, 11)], '#d8a458') for x in (1, 10, 19)]; q.l((13, 4, 13, 0), '#6c4428'); q.r(14, 0, 5, 3, '#f04c44'); q.r(11, 19, 5, 6, '#a87440'); L['castelo'] = q.fim('#6c4428')
q = Q(11, 10); q.e(5, 5, 4.6, 4, '#f8b8b0'); [q.l((5, 9, x, 2), '#d88880') for x in (1, 5, 9)]; L['concha_0'] = q.fim('#7c4450')
q = Q(12, 12); q.p([(6, 0), (7, 4), (11, 4), (8, 7), (9, 11), (6, 9), (2, 11), (3, 7), (0, 4), (4, 4)], '#f88c38'); L['concha_1'] = q.fim('#7c3420')
q = Q(32, 116)         # píer que entra no mar
for y in range(0, 108, 6): q.r(1, y, 30, 6, '#b8783e' if y % 18 else '#a86a34')
for y in (0, 34, 68, 100):
    for x in (0, 27): q.r(x, y, 5, 14, '#7a4a28')
L['pier_v'] = q.fim()

# ---- parquinho e campinho ----
q = Q(60, 48); [q.r(x, 12, 3, 34, '#3c8cd8') for x in (3, 18)]; [q.l((5, y, 18, y), '#f8c820', 2) for y in range(18, 46, 6)]; q.r(1, 11, 24, 4, '#e84c40'); q.p([(24, 12), (31, 12), (57, 40), (59, 45), (48, 45)], '#f8c428'); q.p([(27, 15), (31, 15), (53, 41), (50, 42)], '#fff0a0', luz=1.05, som=.9); q.p([(0, 5), (12, -4), (26, 5)], '#38b468'); q.r(1, 5, 2, 7, '#3c8cd8'); q.r(22, 5, 2, 7, '#3c8cd8'); L['escorrega'] = q.fim()
q = Q(56, 46); [q.l((a, 45, b, 4), '#e84c40', 3) for a, b in ((2, 8), (14, 8), (41, 47), (53, 47))]; q.r(4, 2, 48, 4, '#3c8cd8'); [q.l((x, 6, x, 31), '#c8d0dc') for x in (17, 25, 31, 39)]; q.r(16, 31, 11, 3, '#f8c428'); q.r(30, 31, 11, 3, '#f8c428'); L['balancinho'] = q.fim()
q = Q(54, 22); q.p([(21, 21), (27, 9), (33, 21)], '#e84c40'); q.p([(1, 12), (52, 4), (52, 8), (1, 16)], '#f8c428'); q.l((6, 11, 6, 6), '#3c8cd8', 2); q.l((46, 4, 46, 0), '#3c8cd8', 2); L['gangorra'] = q.fim()
q = Q(44, 26); q.e(21, 16, 20, 8, '#e84c40'); q.e(21, 14, 18, 7, '#58b8e8'); [q.p([(21, 14), (21 + math.cos(a) * 18, 14 + math.sin(a) * 7), (21 + math.cos(a + .8) * 18, 14 + math.sin(a + .8) * 7)], '#f8c428', luz=1.1, som=.9) for a in (0, 1.6, 3.2, 4.8)]; [q.l((21 + math.cos(a) * 13, 14 + math.sin(a) * 5, 21 + math.cos(a) * 13, 5 + math.sin(a) * 5), '#ffffff', 2) for a in (.4, 2, 3.6, 5.2)]; L['gira'] = q.fim()
q = Q(24, 50); q.r(1, 1, 3, 48, '#ffffff'); q.r(18, 1, 3, 40, '#ffffff'); q.r(1, 1, 20, 3, '#ffffff'); [q.l((4, y, 18, y), '#c8d0dc') for y in range(7, 42, 4)]; [q.l((x, 4, x, 42), '#c8d0dc') for x in range(7, 18, 4)]; L['trave'] = q.fim('#4c5468')
q = Q(10, 10); q.e(4.5, 4.5, 4.4, 4.4, '#ffffff'); q.t((4, 4, '#2a2030'), (5, 4, '#2a2030'), (4, 5, '#2a2030'), (1, 3, '#2a2030'), (8, 4, '#2a2030'), (5, 8, '#2a2030')); L['bola'] = q.fim()
q = Q(176, 128); d = q.d; b = (255, 255, 255, 235); d.rectangle((1, 1, 174, 126), outline=b, width=2); d.line((87, 1, 87, 126), b, 2); d.ellipse((69, 45, 105, 81), outline=b, width=2); d.rectangle((1, 38, 26, 88), outline=b, width=2); d.rectangle((149, 38, 174, 88), outline=b, width=2); L['campo'] = q.im
q = Q(40, 38); [q.r(x, 14, 3, 23, '#7a4a28') for x in (3, 33)]; q.r(0, 2, 39, 17, '#c98a48'); q.r(3, 5, 33, 11, '#fbeec8', luz=1, som=.9); q.l((7, 8, 30, 8), '#8a5a3a'); q.l((7, 12, 24, 12), '#8a5a3a'); L['placa_praia'] = q.fim()

# ---- ícones 18x18 (iscas da folha vêm de pescaria.py) ----
def ic(n, fn): q = Q(16, 16); fn(q); L['i_' + n] = q.fim()
def minhoca(q): [q.e(2 + i * 1.2, 9 + math.sin(i * .9) * 3, 1.6, 1.6, '#f08890' if i % 3 else '#c85868') for i in range(11)]
ic('minhoca', minhoca)
def grilo(q): q.e(7, 9, 6, 2.4, '#74b838'); q.e(13, 8, 2, 2, '#98d850'); q.l((4, 9, 6, 3, 9, 13), '#4c8c28'); q.l((9, 10, 11, 14), '#4c8c28'); q.l((14, 6, 15, 3), '#4c8c28'); q.t((14, 8, '#1c1420'))
ic('grilo', grilo)
def camisca(q): [q.e(7.5 + math.cos(a) * 5, 8 + math.sin(a) * 4.6, 2.4 - i * .22, 2.4 - i * .22, '#f88c6c' if i % 2 else '#ffb090') for i, a in enumerate([-.6 - k * .55 for k in range(8)])]; q.t((12, 4, '#1c1420')); q.l((13, 4, 15, 1), '#e86048')
ic('camaraoisca', camisca)
def brilh(q): q.e(7, 8, 5.6, 3.2, '#38d0e8'); q.p([(1, 8), (-1, 4), (3, 7)], '#f868b0'); q.p([(1, 8), (-1, 12), (3, 9)], '#f868b0'); q.t((10, 7, '#1c1420'), (6, 7, '#ffffff'), (4, 9, '#fff060'), (8, 10, '#fff060')); q.l((13, 8, 15, 8, 15, 12, 13, 13), '#c8d0dc')
ic('iscabrilho', brilh)
def dour(q): q.e(7, 8, 5.6, 3.4, '#f8c020'); q.p([(1, 8), (-1, 3), (3, 7)], '#fff080'); q.p([(1, 8), (-1, 13), (3, 9)], '#fff080'); q.t((10, 7, '#1c1420'), (6, 6, '#ffffff'), (5, 9, '#c87810'), (8, 9, '#c87810'), (13, 2, '#ffffff'), (12, 3, '#fff8c0'), (14, 3, '#fff8c0'), (13, 4, '#ffffff')); q.l((13, 8, 15, 8, 15, 12, 13, 13), '#c8d0dc')
ic('iscaouro', dour)
def racao(q): q.p([(3, 4), (12, 4), (14, 15), (1, 15)], '#3c84c8'); q.r(3, 1, 10, 4, '#e8d8b0'); q.e(7.5, 10, 3.6, 2.2, '#fff4d0'); q.p([(4, 10), (2, 8), (2, 12)], '#fff4d0'); q.t((9, 9, '#1c1420'))
ic('racaopeixe', racao)
ic('peca_linha', lambda q: (q.r(2, 1, 12, 3, '#a86a34'), q.r(4, 4, 8, 8, '#58c8f0'), [q.l((4, y, 11, y), '#a8ecff') for y in (5, 7, 9, 11)], q.r(2, 12, 12, 3, '#a86a34'), q.l((12, 6, 15, 9), '#58c8f0')))
ic('peca_molinete', lambda q: (q.e(7, 8, 6, 6, '#8890a8'), q.e(7, 8, 3.4, 3.4, '#d8dcec'), q.e(7, 8, 1, 1, '#4c5468'), q.l((9, 8, 14, 4), '#4c5468', 2), q.e(14, 3, 1.6, 1.6, '#e84c40')))
ic('peca_boia', lambda q: (q.l((7, 0, 7, 4), '#4c3428', 2), q.e(7.5, 9, 5.4, 6, '#ffffff'), q.f('chord', (2, 3, 13, 15), '#e84038', start=180, end=360)))
ic('peca_anzol', lambda q: (q.e(8, 2, 1.8, 1.8, '#d8dcec'), q.d.arc((2, 5, 10, 15), 0, 190, h('#d8dcec'), 2), q.l((9, 4, 9, 10), '#d8dcec', 2), q.p([(1, 9), (4, 9), (2, 6)], '#ffffff')))
ic('peca_cabo', lambda q: (q.l((2, 14, 13, 2), '#6a3c20', 4), q.l((2, 13, 12, 2), '#e8a858', 1), q.l((2, 14, 6, 10), '#d83c40', 4)))
ic('chocolate', lambda q: (q.r(2, 1, 11, 14, '#7a4020'), [q.r(3 + i * 5, 2 + j * 3, 4, 2, '#a86038') for i in range(2) for j in range(2)], q.r(1, 8, 13, 7, '#d83c50'), q.l((2, 11, 12, 11), '#ffe070', 2)))
ic('biscoito', lambda q: (q.e(7.5, 7.5, 7, 6.6, '#d89850'), q.t(*[(x + i % 2, y + i // 2, '#5a2c14') for x, y in ((4, 4), (9, 3), (6, 8), (11, 8), (4, 11), (9, 12)) for i in range(4)])))
ic('sorvete', lambda q: (q.p([(3, 8), (12, 8), (8, 15), (7, 15)], '#e0a050'), q.e(7.5, 5, 5, 4.4, '#ff90b8'), q.e(9, 2.6, 3, 2.4, '#fff4e0'), q.e(9, 0.6, 1, 1, '#e83040')))
ic('refrigerante', lambda q: (q.r(4, 2, 8, 13, '#38b048'), q.r(4, 6, 8, 5, '#ffffff'), q.e(7.5, 8, 1.6, 1.6, '#f8c020'), q.r(5, 1, 6, 2, '#d0d8e4')))
ic('salgadinho', lambda q: (q.p([(2, 1), (13, 1), (12, 8), (14, 15), (1, 15), (3, 8)], '#f8a020'), q.e(7.5, 8, 4, 3, '#e83c38'), q.l((5, 8, 10, 8), '#ffffff')))
ic('cafe', lambda q: (q.f('rounded_rectangle', (2, 6, 11, 14), '#f8f0e4', radius=2), q.d.arc((9, 7, 15, 12), -90, 90, h('#d8c8b4'), 2), q.l((3, 7, 10, 7), '#6a3818', 2), q.l((5, 1, 5, 4), '#d8d8e4'), q.l((8, 0, 8, 4), '#d8d8e4')))
def pelucia(q): q.e(3, 3, 2, 2, '#c08048'); q.e(12, 3, 2, 2, '#c08048'); q.e(7.5, 5, 4.6, 4, '#d09458'); q.e(7.5, 12, 5, 3.6, '#d09458'); q.e(7.5, 6.4, 2, 1.4, '#f8dcb0'); q.t((5, 4, '#1c1420'), (10, 4, '#1c1420'), (7, 6, '#1c1420')); q.p([(4, 9), (11, 9), (7, 11)], '#e84050')
ic('ursinho', pelucia)
ic('perfume', lambda q: (q.r(5, 0, 5, 4, '#f8c840'), q.f('rounded_rectangle', (2, 5, 13, 15), '#e088e8', radius=3), q.r(4, 9, 8, 3, '#fff0ff')))
ic('vela', lambda q: (q.r(5, 6, 6, 9, '#fff4d8'), q.e(7.5, 3, 1.6, 2.6, '#f8a020'), q.t((7, 3, '#fff8a0'), (7, 4, '#fff8a0')), q.r(3, 14, 10, 2, '#c08040')))
ic('revista', lambda q: (q.r(2, 1, 11, 14, '#4ca0e8'), q.r(3, 2, 9, 3, '#f8e040'), q.e(7.5, 9, 3, 3, '#f8b890'), q.l((3, 13, 11, 13), '#ffffff')))
ic('bolapraia', lambda q: (q.e(7.5, 7.5, 7, 7, '#ffffff'), q.f('pieslice', (1, 1, 14, 14), '#e84038', start=-90, end=-20), q.f('pieslice', (1, 1, 14, 14), '#f8c820', start=60, end=120), q.f('pieslice', (1, 1, 14, 14), '#38a0e8', start=170, end=230)))
ic('aguacoco', lambda q: (q.e(7.5, 9, 6.4, 6, '#58a83c'), q.e(7.5, 5, 4, 1.8, '#f8fcf0'), q.l((8, 5, 11, 0), '#e84c40', 2)))
def copo(c, fruta): return lambda q: (q.p([(3, 4), (12, 4), (11, 15), (4, 15)], c), q.l((4, 5, 11, 5), '#ffffff'), q.l((8, 5, 10, 0), '#ffffff', 2), q.e(3, 4, 2.4, 2.4, fruta))
ic('limonada', copo('#e8f080', '#88d038')); ic('batida', copo('#ff84a8', '#e83040')); ic('sucouva', copo('#8840b0', '#6c2c98')); ic('garapa', copo('#c8d070', '#f8e060'))
ic('batatafrita', lambda q: ([q.r(3 + i * 2, 1 + i * 3 % 4, 2, 9, '#f8d048') for i in range(5)], q.p([(1, 7), (14, 7), (12, 15), (3, 15)], '#e84038'), q.l((3, 10, 12, 10), '#ffffff')))
ic('espetinho', lambda q: (q.l((1, 15, 14, 1), '#c89858', 1), [q.e(3 + i * 3, 12.5 - i * 3.1, 2.4, 2.4, c) for i, c in enumerate(('#a85030', '#58b03c', '#a85030', '#e84c38'))]))
ic('petala_flor', lambda q: florzinha(q, 7, 7, 0, 1))
for i, (n, a) in enumerate((('rosas', 0), ('margaridas', 4), ('violetas', 2), ('tulipas', 3))):
    def vaso(q, a=a):
        for x, y in ((4, 5), (11, 5), (7, 3), (3, 8), (12, 8), (8, 7)): q.l((x, y, 7, 11), '#3c9438');
        for x, y in ((4, 5), (11, 5), (7, 2), (2, 8), (13, 8), (8, 7)): florzinha(q, x, y, a, 1)
        q.p([(3, 10), (12, 10), (11, 15), (4, 15)], '#c87040')
    ic(n, vaso)

if __name__ == '__main__':
    W = 700; x = y = 1; al = 0; P = {}; out = Image.new('RGBA', (W, 1400))
    for k, q in sorted(L.items(), key=lambda a: -a[1].height):
        if x + q.width + 1 > W: x, y, al = 1, y + al + 2, 0
        out.paste(q, (x, y)); P[k] = [x, y, q.width, q.height, 1]; x += q.width + 2; al = max(al, q.height)
    out.crop((0, 0, W, y + al + 1)).save('imagens/natureza.png'); json.dump(P, open('dados/natureza.json', 'w')); print(len(P), 'desenhos', y + al)
