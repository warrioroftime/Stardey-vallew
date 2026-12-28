"""Desenhos feitos para o Godot: solo, ferramentas na mão, mudas, capim e pesca -> imagens/extra.png e dados/extra.json."""
import json, math, random
from PIL import Image
L = {}
XH = lambda c: '#%02x%02x%02x' % tuple(c)
def hx(c, k=1.0): return tuple(min(255, int(int(c[i:i+2], 16) * k)) for i in (1, 3, 5)) + (255,)
def novo(w, h): return Image.new('RGBA', (w, h))
def px(q, x, y, c):
    if 0 <= x < q.width and 0 <= y < q.height: q.putpixel((int(x), int(y)), c if isinstance(c, tuple) else hx(c))
def cx(q, x, y, w, h, c):
    for j in range(h):
        for i in range(w): px(q, x + i, y + j, c)
def cont(q, c='#3a1c14'):
    o = q.copy(); p = q.load()
    for y in range(q.height):
        for x in range(q.width):
            if p[x, y][3] == 0 and any(0 <= x+a < q.width and 0 <= y+b < q.height and p[x+a, y+b][3] for a, b in ((1,0),(-1,0),(0,1),(0,-1))): o.putpixel((x, y), hx(c))
    return o

# ---- solo arado: 16 vizinhanças (1 cima, 2 baixo, 4 esquerda, 8 direita), seco e molhado
def solo(um, v):
    q = novo(18, 18); r = random.Random(v * 7 + 3)
    c, b, e, d = v & 1, v & 2, v & 4, v & 8
    tom = ['#4a2a1c', '#5c3522', '#6f4229', '#855133', '#9a6240'] if um else ['#643519', '#7d4524', '#96562e', '#ad693a', '#c98a52']
    for y in range(18):
        for x in range(18):
            if (c and y < 1) or (b and y > 16) or (e and x < 1) or (d and x > 16): continue
            bx = min(99 if e else x, 99 if d else 17 - x); by = min(99 if c else y, 99 if b else 17 - y)
            borda = min(bx, by)
            if bx < 9 and by < 9 and (4.5 - min(bx, 4.5)) ** 2 + (4.5 - min(by, 4.5)) ** 2 > 21: continue
            onda = 1 if (x + (y // 6) * 5) % 9 < 4 else 0
            s = (y + onda + 5) % 6                       # leiras: crista clara, lado, sulco escuro
            k = [3, 3, 2, 1, 0, 2][s]
            if s == 0 and (x * 5 + y) % 7 < 3: k = 4
            if not b and 17 - y < 2: k = 0
            elif not c and y < 2: k = 1
            elif borda < 1: k = 1
            px(q, x, y, tom[k])
    for _ in range(5):
        x, y = r.randint(4, 13), r.randint(4, 13); px(q, x, y, tom[4]); px(q, x, y + 1, tom[0])
    if um:
        for _ in range(4): x, y = r.randint(3, 13), r.randint(3, 14); px(q, x, y, '#8fa6b4'); px(q, x + 1, y, '#6f7f8c')
    return q
for u in (0, 1):
    for v in range(16): L[f'solo_{u}_{v}'] = solo(u, v)

# ---- ferramentas na mão, apontando para cima; o cabo termina embaixo, no meio
METAL = [('#746e76', '#a8a2aa', '#d4ced2'), ('#a8501f', '#e0843c', '#ffc890'), ('#4a6890', '#7fa4d0', '#d4e8fc'), ('#98a6bc', '#e2ebf6', '#ffffff'), ('#c88a1c', '#f8c838', '#fff0a0'), ('#6a50d0', '#9c84ff', '#e4dcff')]
def cabo(q, y0, y1, x=11):
    for y in range(y0, y1): px(q, x, y, '#c98a48' if (y // 3) % 2 else '#b8783e'); px(q, x + 1, y, '#8a5428')
def ferr(k, n):
    a, b, c = METAL[n]; q = novo(24, 30)
    if k == 'enxada':
        cabo(q, 5, 29); cx(q, 11, 3, 4, 3, a); cx(q, 14, 3, 5, 2, b); cx(q, 17, 4, 3, 7, b); cx(q, 19, 4, 1, 7, c); cx(q, 17, 9, 1, 2, a); cx(q, 14, 3, 5, 1, c)
    elif k == 'picareta':
        cabo(q, 4, 29)
        for x in range(2, 22):
            y = 3 + int(((x - 11.5) / 9.5) ** 2 * 5); h = 1 if abs(x - 11.5) > 8 else 2 if abs(x - 11.5) > 5 else 3
            for j in range(h): px(q, x, y + j, c if j == 0 else b if j == 1 else a)
    elif k == 'machado':
        cabo(q, 3, 29)
        for x in range(13, 21):
            m = (x - 13) // 2
            for y in range(6 - m, 11 + m): px(q, x, y, c if x > 19 else b if x > 15 else a)
        cx(q, 9, 6, 2, 4, a)
    elif k == 'foice':
        cabo(q, 4, 29)
        for g in range(-12, 112, 2):
            t = math.radians(g); f = (g + 12) / 124
            for r in range(3 if .15 < f < .75 else 2 if f < .9 else 1): px(q, 12 + math.sin(t) * (9.6 - r) , 12 - math.cos(t) * (9.6 - r), c if r == 0 else b if r == 1 else a)
    elif k == 'espada':
        cabo(q, 23, 29); cx(q, 8, 21, 8, 2, '#c88a1c'); cx(q, 8, 21, 8, 1, '#f8c838'); px(q, 11, 28, '#e8483c'); px(q, 12, 28, '#e8483c')
        for y in range(2, 21): cx(q, 10 if y > 4 else 11, y, 1, 1, c); cx(q, 11, y, 1, 1, b); cx(q, 12, y, 1, 1, a if y > 3 else b); px(q, 13, y, a) if y > 4 else None
    return cont(q)
for k in ('enxada', 'picareta', 'machado', 'foice', 'espada'):
    for n in range(6): L[f'f_{k}_{n}'] = ferr(k, n)
for n in range(6):
    a, b, c = METAL[n]; q = novo(24, 18)
    cx(q, 5, 6, 10, 9, b); cx(q, 5, 6, 2, 9, c); cx(q, 12, 6, 3, 9, a); cx(q, 5, 13, 10, 2, a); cx(q, 6, 5, 8, 1, a); cx(q, 5, 9, 10, 1, a)
    for i in range(6): px(q, 15 + i, 11 - i, a); px(q, 15 + i, 10 - i, b)
    cx(q, 20, 3, 2, 4, c); cx(q, 22, 4, 1, 2, a)
    for x, y in ((6,4),(6,3),(7,2),(8,1),(9,1),(10,1),(11,2),(12,3),(12,4)): px(q, x, y, a)
    L[f'f_regador_{n}'] = cont(q)
q = novo(18, 18)
for i in range(11): px(q, 2 + i, 15 - i, '#c98a48'); px(q, 3 + i, 15 - i, '#8a5428')
cx(q, 9, 2, 5, 2, '#c4cad6'); cx(q, 9, 2, 5, 1, '#eef2f8')
for i in range(5): cx(q, 13 - 0 + i // 2, 3 + i, 3, 1, '#c4cad6' if i < 4 else '#8a8f9c'); px(q, 15 + i // 2, 3 + i, '#eef2f8')
L['i_enxada'] = cont(q)

# ícone da foice: cabo comprido na diagonal e lâmina em arco presa na ponta, larga na base e fina no bico
def foice(n):
    a, b, c = METAL[n] if n else ('#7c8498', '#c4cad6', '#f4f8ff'); q = novo(18, 18)
    for i in range(12): px(q, 3 + i, 16 - i, '#8a5428'); px(q, 3 + i, 15 - i, '#d09450' if i % 4 else '#a86c34')
    px(q, 7, 10, '#d09450'); px(q, 6, 11, '#8a5428')
    for y, x0, x1 in ((1, 6, 12), (2, 4, 14), (3, 2, 15), (4, 2, 7), (5, 1, 4), (6, 1, 3), (7, 1, 2), (8, 1, 1)):
        for x in range(x0, x1 + 1): px(q, x, y, b)
        px(q, x0, y, c)
        if y < 4: px(q, x0 + 1, y, c)
        if y > 2: px(q, x1, y, a)
    for x in range(6, 13): px(q, x, 1, c)
    for x in range(8, 13): px(q, x, 3, a)
    for x, y in ((13, 3), (14, 3), (13, 4), (14, 4), (15, 3)): px(q, x, y, '#5a3a2a')   # amarra da lâmina no cabo
    px(q, 13, 3, '#e8b850'); px(q, 14, 4, '#e8b850')
    return cont(q)
L['i_foice'] = foice(0)

# ---- ícones das ferramentas melhoradas: as partes de metal mudam de cor
import colorsys, json as _j
_f = _j.load(open('dados/figuras.json', encoding='utf8')); _im = Image.open('imagens/figuras.png').convert('RGBA')
for k in ('enxada', 'regador', 'foice', 'machado', 'picareta', 'vara', 'espada'):
    if k == 'foice':
        for n in range(1, 6): L[f'i_foice_{n}'] = foice(n)
        continue
    if k == 'enxada': base = L['i_enxada'].copy()
    else: x, y, w, h = _f['i_' + k][:4]; base = _im.crop((x, y, x + w, y + h))
    pts = [(x, y) for x in range(base.width) for y in range(base.height) if base.getpixel((x, y))[3] > 0]
    lum = lambda p: sum(base.getpixel(p)[:3]) / 765
    sat = lambda p: colorsys.rgb_to_hsv(*[v / 255 for v in base.getpixel(p)[:3]])[1]
    met = [p for p in pts if lum(p) > .3 and sat(p) < .3]
    if k in ('vara', 'regador') or len(met) < 12: met = [p for p in pts if lum(p) > .3]
    ls = sorted(lum(p) for p in met); lo, hi = ls[len(ls) // 3], ls[len(ls) * 3 // 4]
    for n in range(1, 6):
        q = base.copy(); a, b, c = METAL[n]
        for p in met: v = lum(p); q.putpixel(p, tuple(int((c if v > hi else b if v > lo else a)[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
        L[f'i_{k}_{n}'] = q

# ---- lote de obra com a terra de texturas.py, por estação
import sys; sys.path.insert(0, 'versao-idle/exportar'); import texturas as TX
x, y, w, h = _f['lote'][:4]; _lo = _im.crop((x, y, x + w, y + h))
for e in range(4):
    q = _lo.copy(); te = TX.terra(e)
    for j in range(h):
        for i in range(w):
            if XH(q.getpixel((i, j))[:3]) in ('#d89a4c', '#e1c277', '#ae5e2a') and q.getpixel((i, j))[3]: q.putpixel((i, j), TX.TERRA[e][max(1, te[j][i] - 1)] + (255,))
    L[f'lote_{e}'] = q

# ---- plantas da roça e árvores com fruta
import plantas as PL
L.update(PL.todas())
for k, n, c, s in (('arvore_0_6', 8, PL.LAR, 3), ('arvore_1_6', 9, PL.LAR, 3), ('arvore_1_2', 9, PL.VERM, 5), ('arvore_1_0', 8, PL.OURO, 7), ('arvore_2_6', 7, PL.VERM, 3)):
    x, y, w, h = _f[k][:4]; L[k] = PL.pomar(_im.crop((x, y, x + w, y + h)), n, c, s)

# ---- raio da energia
q = novo(16, 16)
for y, l in enumerate(('......####', '.....###o', '....###o', '...###o', '..######', '.oo###o', '...##o', '..##o', '..#o', '.#')):
    for x, c in enumerate(l):
        if c != '.': px(q, 3 + x, 3 + y, '#ffe04c' if c == '#' and y < 5 else '#ffc02c' if c == '#' else '#e88c1c')
L['i_energia'] = cont(q, '#5a2a12')

# ---- semente e broto (iguais para todas as plantas)
q = novo(16, 14)
for x, y in ((4, 8), (9, 7), (6, 11), (11, 11)): cx(q, x - 1, y + 1, 4, 1, '#5c3018'); cx(q, x, y, 2, 1, '#e8d2a0'); px(q, x, y - 1, '#fff0c8')
L['semeado'] = q
def folha(q, x, y, dx, n, cs):
    for i in range(n):
        yy = y - int(math.sin((i + 1) / n * 2.2) * n * .55); px(q, x + dx * (i + 1), yy, cs[2]); px(q, x + dx * (i + 1), yy + 1, cs[1] if i < n - 1 else cs[2])
q = novo(16, 14); V = ('#2f7a24', '#4fae30', '#8fe04c')
cx(q, 4, 12, 9, 1, '#6b3a1c'); cx(q, 8, 5, 1, 8, V[1]); cx(q, 7, 9, 1, 4, V[0]); folha(q, 8, 8, 1, 5, V); folha(q, 8, 8, -1, 5, V); folha(q, 8, 5, 1, 3, V); folha(q, 8, 5, -1, 3, V)
L['broto'] = cont(q, '#1f4a20')

# ---- capim alto, por estação
CAP = [('#1f7a34', '#3aa83c', '#6cd048', '#b4f060', '#f070a8'), ('#1f6a2a', '#358f30', '#56b83c', '#94dc4c', '#f8d040'), ('#8a4a1c', '#b8742c', '#dca03c', '#f8d468', '#d8542c'), ('#3f7a78', '#64a49c', '#98ccc4', '#e4f8f8', '#6ab8f0')]
def capim(e, v):
    q = novo(20, 20); r = random.Random(e * 40 + v); a, b, c, d, fl = CAP[e]
    laminas = [(4 + i * 12 / 8 + r.random(), r.uniform(8, 16) * (1 - abs(i - 4) * .07), (i - 4) * .85 + r.uniform(-1.4, 1.4)) for i in range(9)]
    r.shuffle(laminas)
    for i, (x, h, inc) in enumerate(laminas):
        cs = (a, b, c) if i < 3 else (b, c, d)
        for j in range(int(h)):
            t = j / h; X = x + inc * t * t * 1.6; k = cs[0] if t < .3 else cs[1] if t < .72 else cs[2]
            px(q, X, 18 - j, k)
            if t < .62: px(q, X + 1, 18 - j, cs[0] if t < .4 else cs[1])
    if v % 3 == 2:
        for x, y in ((5, 6), (12, 4), (9, 8)): px(q, x, y, fl); px(q, x + 1, y, fl); px(q, x, y - 1, hx(fl, 1.2)); px(q, x + 1, y + 1, hx(fl, .75))
    return cont(q, {0: '#144a28', 1: '#144020', 2: '#5a2a14', 3: '#2a5058'}[e])
for e in range(4):
    for v in range(6): L[f'mato_{e}_{v}'] = capim(e, v)
    q = novo(5, 5); a, b, c, d, _ = CAP[e]; [px(q, i, 4 - i, (b, c, c, d, d)[i]) for i in range(5)]; px(q, 1, 4, b); px(q, 2, 3, b); px(q, 3, 2, c); L[f'folha_{e}'] = q

# ---- pedaços de terra limpa (sem grama) e de grama plantada: 16 vizinhanças, por estação
GR = [('#3f8c1c', '#5aa822', '#74c228', '#8fd83c'), ('#2f7a1c', '#439a24', '#55b428', '#72cc3c'), ('#94761c', '#b08e24', '#c8a62c', '#dcc04c'), ('#a8bcc8', '#ccdae2', '#e9f0f3', '#ffffff')]
TR = [('#c07014', '#dc8c1c', '#f7a823', '#ffc850'), ('#c07818', '#dc9420', '#f9ae28', '#ffcc54'), ('#b06420', '#d07c2c', '#ee9434', '#ffb45c'), ('#b08040', '#cc9854', '#e9b46c', '#f8d098')]
for e in range(4):   # cores de texturas.py; o miolo vem de imagens/textura_*.png, em mundo.gd
    tp, gp = [list(map(XH, q[e])) for q in (TX.TERRA, TX.GRAMA)]; TR[e] = (tp[1], tp[2], tp[3], tp[4]); GR[e] = (gp[0], gp[1], gp[3], gp[5])
for e in range(4):
    for tipo in ('terra', 'grama'):
        cs = TR[e] if tipo == 'terra' else GR[e]; fora = GR[e] if tipo == 'terra' else TR[e]
        for v in range(16):
            q = novo(18, 18); r = random.Random(v * 11 + e + 5); c, b, es, d = v & 1, v & 2, v & 4, v & 8
            for y in range(18):
                for x in range(18):
                    if (c and y < 1) or (b and y > 16) or (es and x < 1) or (d and x > 16): continue
                    bx = min(99 if es else x, 99 if d else 17 - x) + ((y * 7 + v) % 3 == 0) * -.8; by = min(99 if c else y, 99 if b else 17 - y) + ((x * 5 + v) % 3 == 0) * -.8
                    if bx < 5 and by < 5 and (5 - bx) ** 2 + (5 - by) ** 2 > 26: continue
                    m = min(bx, by)
                    if m < 0: continue
                    if tipo == 'terra': k = fora[0] if m < 1 else cs[0] if (not c and y < 4 and y == by) or m < 2 else cs[2]
                    else: k = cs[0] if m < 1 and y > 9 else cs[3] if m < 1.3 else cs[2]
                    px(q, x, y, k)
            for _ in range(3):
                x, y = r.randint(5, 12), r.randint(5, 12)
                if tipo == 'terra': cx(q, x, y, 3, 1, cs[1]); cx(q, x + 1, y + 1, 3, 1, cs[3])
                else: px(q, x, y, cs[3]); px(q, x, y + 1, cs[1]); px(q, x + 1, y + 2, cs[1]); px(q, x + 2, y + 1, cs[1]); px(q, x + 2, y, cs[3])
            L[f'p{tipo}_{e}_{v}'] = q
q = novo(18, 18); cx(q, 4, 7, 10, 9, '#e8d2a0'); cx(q, 4, 14, 10, 2, '#c8a868'); cx(q, 5, 6, 8, 1, '#8a5a2c'); cx(q, 6, 10, 6, 3, '#6cc42c')
for x, h in ((5, 3), (7, 5), (9, 4), (11, 5), (12, 3)): cx(q, x, 6 - h, 1, h, '#4fae30'); px(q, x, 6 - h, '#a8ec60')
L['i_semgrama'] = cont(q)

# ---- pesca
q = novo(9, 13)
for y, w, c in ((4, 3, '#ff7a5c'), (5, 5, '#f04a38'), (6, 5, '#d8342c'), (7, 5, '#ffffff'), (8, 5, '#e4e8f0'), (9, 3, '#b8c0d0')): cx(q, 4 - w // 2, y, w, 1, c)
cx(q, 4, 1, 1, 3, '#ffd84c'); px(q, 3, 5, '#ffc8b8'); L['boia'] = cont(q)
q = novo(20, 9)
for y in range(9):
    for x in range(20):
        if ((x - 8) / 8) ** 2 + ((y - 4) / 3.4) ** 2 <= 1 or (14 <= x < 20 and abs(y - 4) <= (x - 13) * .7): px(q, x, y, (16, 44, 90, 255))
L['vulto_peixe'] = q
# ---- corações da vida: 0 vazio, 1 metade, 2 cheio
MAPA = ['.xxx...xxx.', 'xabbx.xbbcx', 'xawbbxbbbcx', 'xabbbbbbbcx', 'xabbbbbbbcx', '.xabbbbbcx.', '..xabbbcx..', '...xabcx...', '....xcx....', '.....x.....']
for est in range(3):
    q = novo(13, 12); cheio = {'x': '#4a0c1c', 'a': '#ff8a80', 'w': '#ffffff', 'b': '#f03848', 'c': '#b01c38'}; vazio = {'x': '#4a0c1c', 'a': '#5a3440', 'w': '#6c4450', 'b': '#4a2834', 'c': '#3a1c28'}
    for j, l in enumerate(MAPA):
        for i, c in enumerate(l):
            if c != '.': px(q, i + 1, j + 1, (cheio if est == 2 or (est == 1 and i < 6) else vazio)[c])
    L['vida_%d' % est] = cont(q, '#fff0d8')
# ---- barra de itens: moldura de madeira, espaço comum e escolhido
q = novo(24, 40)
for y in range(40):
    for x in range(24):
        b = min(x, y, 23 - x, 39 - y)
        if (x in (0, 23) and y in (0, 1, 38, 39)) or (y in (0, 39) and x in (1, 22)): continue
        px(q, x, y, '#3a1a10' if b == 0 else ('#f4c078' if y < 5 or x == 1 else '#8a4c22') if b == 1 else ('#cc8844' if (y + x // 9) % 4 else '#b87434') if b < 4 else '#6a3418')
L['barra_fundo'] = q
for n, (fora, luz_, meio, som_) in enumerate((('#4a2412', '#c89458', '#f6dcaa', '#fff2d0'), ('#7a2c08', '#ffffff', '#fff0b8', '#fffbe8'))):
    q = novo(30, 30)
    for y in range(30):
        for x in range(30):
            b = min(x, y, 29 - x, 29 - y)
            if b == 0 and (x in (0, 29) and y in (0, 29)): continue
            c = fora if b == 0 else ((luz_ if x == 1 or y == 1 else som_) if n == 0 else '#ffc020' if b < 3 else None) if b < (2 if n == 0 else 3) else None
            if c is None: c = som_ if (x - 14.5) ** 2 + (y - 14) ** 2 < 90 else meio
            px(q, x, y, c)
    if n:
        for x, y in ((1, 1), (28, 1), (1, 28), (28, 28)): px(q, x, y, '#fff4b0')
        for x in range(2, 28): px(q, x, 1, '#ffe88a'); px(q, x, 28, '#d88410')
    L['espaco_%d' % n] = q
q = novo(20, 20)
for y in range(20):
    for x in range(20):
        r = math.hypot(x - 9.5, y - 9.5)
        if r < 9.4: px(q, x, y, '#5a2a12' if r > 8.4 else '#e8a04c' if r > 7.2 else '#8a5428' if r > 6.4 else '#b8783e' if r > 2.4 else '#f8c838')
for g in range(0, 360, 60): px(q, 9.5 + math.cos(math.radians(g)) * 4.6, 9.5 + math.sin(math.radians(g)) * 4.6, '#5a2a12')
L['carretel'] = q
q = novo(13, 15)
cx(q, 1, 0, 11, 11, '#fff8e4'); cx(q, 0, 1, 13, 9, '#fff8e4'); cx(q, 5, 11, 3, 2, '#fff8e4'); q = cont(q); cx(q, 5, 2, 3, 5, '#e8402e'); cx(q, 5, 8, 3, 2, '#e8402e'); L['alerta'] = q

W = 512; x = y = 1; h = 0; pos = {}; at = novo(W, 2048)
for n, c in sorted(L.items(), key=lambda k: -k[1].height):
    if x + c.width + 2 > W: x = 1; y += h + 2; h = 0
    at.paste(c, (x, y)); pos[n] = [x, y, c.width, c.height, 1]; x += c.width + 2; h = max(h, c.height)
at.crop((0, 0, W, y + h + 1)).save('imagens/extra.png'); json.dump(pos, open('dados/extra.json', 'w'))
