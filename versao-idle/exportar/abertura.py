"""Paisagem e letreiro da tela inicial -> imagens/abertura_*.png. Rode na pasta do projeto."""
import math, random
from PIL import Image, ImageDraw, ImageFont
W, H = 960, 480
def h(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, k): return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def onda(x, s, l):
    return sum(a * math.sin(x / c + s * (i + 1.7)) for i, (a, c) in enumerate(l))

# ---- céu de amanhecer, em faixas pontilhadas
cores = [h(c) for c in ('#3568c8', '#4a88dc', '#6cace8', '#98cdf0', '#c4e4f0', '#f4ecd0', '#fcdca0', '#fcc080')]
ceu = Image.new('RGB', (W, H)); p = ceu.load(); SX, SY = 690, 296
for y in range(H):
    for x in range(W):
        k = y / 330 * (len(cores) - 1) + (BAY[y % 4][x % 4] / 16 - .5) * .7
        d = math.hypot(x - SX, (y - SY) * 1.1); k += max(0, 1 - d / 260) * 1.5
        c = cores[max(0, min(len(cores) - 1, int(k)))]
        g = max(0, 1 - d / 120) + (BAY[y % 4][x % 4] / 16 - .5) * .12
        if g > .25: c = mix(c, h('#fff4c8'), min(.8, (int(g * 8) / 8)))
        p[x, y] = c
d = ImageDraw.Draw(ceu); d.ellipse((SX - 25, SY - 25, SX + 25, SY + 25), fill=h('#ffe890')); d.ellipse((SX - 22, SY - 23, SX + 21, SY + 20), fill=h('#fff8d0'))
ceu.save('imagens/abertura_ceu.png')

# ---- nuvens
def nuvem(w, s):
    r = random.Random(s); q = Image.new('RGBA', (w, w // 2)); b = w // 2 - 4
    bolas = [(w * (.14 + .72 * i / 6) + r.uniform(-4, 4), b - r.uniform(2, 5) - (1 - abs(i - 3) / 3.4) * w * .16, w * (.09 + .1 * (1 - abs(i - 3) / 3.6))) for i in range(7)]
    for y in range(b):
        for x in range(w):
            m = [(math.hypot(x - a, y - c) / k, a, c, k) for a, c, k in bolas if math.hypot(x - a, y - c) <= k]
            if not m and not (y > b - 7 and w * .1 < x < w * .9 and (y < b - 2 or w * .16 < x < w * .84)): continue
            _, a, c, k = min(m) if m else (0, x, y - 9, 10)
            l = (x - a) / k * .5 - (y - c) / k - (y / b - .6) * 1.2
            q.putpixel((x, y), h('#ffffff' if l > .15 else '#fdeedd' if l > -.35 else '#e8d4e0' if l > -.9 else '#c4b8dc') + (255,))
    return q
for i, (w, s) in enumerate(((120, 3), (86, 8), (58, 5))): nuvem(w, s).save(f'imagens/abertura_nuvem{i}.png')

# ---- serras e morros, um conjunto por estação
EST = [(('#6cc83c', '#4aa832', '#94e050'), ('#3f9a50', '#2f7c48')), (('#58b830', '#3c9628', '#84d044'), ('#38904a', '#287044')), (('#d8a43c', '#b87c2c', '#f0c860'), ('#b87038', '#8c5434')), (('#e8f2fa', '#c4d8ec', '#ffffff'), ('#90b4cc', '#7098b8'))]
for e, (morro, longe) in enumerate(EST):
    q = Image.new('RGBA', (W, H)); p = q.load(); r = random.Random(4)
    # serra: faces de luz e sombra a partir de cristas em zigue-zague
    for (base, amp, s, luz, som, neve) in ((262, 74, 1.1, '#a8b4e0', '#8490cc', True), (296, 48, 4.2, '#7c9ccc', '#6480b8', e == 3)):
        pic = []; x = -40
        while x < W + 60: pic.append((x, base - amp * r.uniform(.35, 1))); pic.append((x + r.randint(26, 44), base - amp * r.uniform(-.1, .25))); x += r.randint(60, 96)
        for i in range(len(pic) - 1):
            (x0, y0), (x1, y1) = pic[i], pic[i + 1]
            for x in range(max(0, int(x0)), min(W, int(x1))):
                t = (x - x0) / max(1, x1 - x0); top = int(y0 + (y1 - y0) * t + math.sin(x * .9) * 1.2 + math.sin(x * .37) * 1.6); sobe = y1 < y0
                pk = y1 if sobe else y0
                for y in range(max(0, top), 400):
                    dob = math.sin((x + (y if sobe else -y) * .6) * .21) + math.sin((x - y * .4) * .11)
                    claro = (not sobe) if dob > -1.1 else sobe
                    c = h(luz) if claro else h(som)
                    if neve and y - pk < amp * .3 + math.sin(x * .55) * 4 + math.sin(x * .23) * 4 and pk < base - amp * .4: c = h('#ffffff' if claro else '#ccd8f4')
                    c = mix(c, h('#fbe4c4'), min(.55, max(0, (y - base + amp * .4) / 150)))
                    p[x, y] = c + (255,)
    def pinho(x, y, a, c, k):
        for j in range(a):
            m = (j % 5) * .55 + j * .28
            for i in range(-int(m), int(m) + 1):
                if 0 <= x + i < W and 0 <= y - a + j < H: p[x + i, y - a + j] = (c if i <= 0 else k) + (255,)
    def morros(f, cor, z, trama):
        a, b, c = [h(v) for v in cor]
        for x in range(W):
            t = int(f(x)); inc = f(x + 3) - f(x - 3)
            for y in range(max(0, t), H):
                v = math.sin(x * .031 + y * .07 + z) + math.sin(x * .013 - y * .11 + z * 2) + (BAY[y % 4][x % 4] / 16 - .5) * .5
                k = c if y < t + 2 or (inc < -.2 and y < t + 7 and BAY[y % 4][x % 4] > (y - t) * 2) else b if v > .75 else a
                if trama and (x * 7 + y * 13) % 41 == 0: k = c
                p[x, y] = k + (255,)
    f1 = lambda x: 318 + onda(x, 1.2, ((12, 90), (6, 41), (3, 17)))
    morros(f1, (longe[0], longe[1], '#%02x%02x%02x' % mix(h(longe[0]), (255, 255, 230), .3)), 1, False)
    for x in range(4, W, 5):
        if math.sin(x * .021) + math.sin(x * .05 + 2) > .1: a = r.randint(9, 17); pinho(x + r.randint(-1, 1), int(f1(x)) + 5, a, h(longe[1]), mix(h(longe[1]), (20, 30, 60), .3))
    f2 = lambda x: 346 + onda(x, 3.1, ((13, 120), (5, 37)))
    morros(f2, morro, 2.2, True)
    # vilazinha e plantações ao longe
    D = ImageDraw.Draw(q)
    for bx, cs in ((250, ('#e8b848', '#b8842c')), (560, ('#8a5a30', '#6a4024')), (640, ('#a8d050', '#78a838'))):
        if e == 3: cs = ('#d8e6f2', '#b8cce0')
        for j in range(13):
            y = int(f2(bx + 30)) + 9 + j; D.line((bx + j, y, bx + 58 + j // 2, y), fill=h(cs[j // 2 % 2]) + (255,))
    for bx, w, t in ((130, 20, '#c8483c'), (158, 16, '#4a78b8'), (182, 22, '#a8602c'), (214, 16, '#4a8a5a'), (742, 18, '#c8483c'), (768, 22, '#7a5aa8'), (800, 16, '#4a78b8')):
        y = int(f2(bx + w // 2)) + 13; D.rectangle((bx, y - 9, bx + w - 1, y), fill=h('#f8e4bc') + (255,)); D.rectangle((bx + w - 4, y - 9, bx + w - 1, y), fill=h('#d8b888') + (255,)); D.rectangle((bx, y, bx + w - 1, y), fill=h('#8a5a3a') + (255,))
        for j in range(9): D.line((bx - 2 + j // 2, y - 10 - j, bx + w + 1 - j // 2, y - 10 - j), fill=(h('#ffffff') if e == 3 and j > 2 else h(t) if j % 3 else mix(h(t), (30, 10, 30), .3)) + (255,))
        D.rectangle((bx + w // 2 - 2, y - 6, bx + w // 2 + 1, y), fill=h('#7a4424') + (255,)); D.rectangle((bx + 3, y - 6, bx + 5, y - 4), fill=h('#ffe080') + (255,)); D.rectangle((bx + w - 8, y - 6, bx + w - 6, y - 4), fill=h('#ffe080') + (255,))
    for x in list(range(20, 124, 11)) + list(range(330, 540, 13)) + list(range(840, 950, 12)):
        X = x + r.randint(-3, 3); pinho(X, int(f2(X)) + 7, r.randint(16, 25), h(longe[0]), h(longe[1]))
        if e == 3: D.line((X - 2, int(f2(X)) - 6, X, int(f2(X)) - 8), fill=(255, 255, 255, 255))
    # chão da frente, com o caminho
    f3 = lambda x: 384 + onda(x, .4, ((5, 110), (2, 33)))
    morros(f3, (morro[0], morro[1], morro[2]), 5, True)
    for y in range(386, H):
        k = (y - 386) / 94; cxm = 480 - 150 * (1 - k) ** 2 + 20 * math.sin(k * 4); w = 9 + 58 * k
        for x in range(int(cxm - w), int(cxm + w)):
            if y < f3(x) + 1: continue
            b = min(x - (cxm - w), cxm + w - x) + math.sin(y * 1.3 + x) * 1.4
            p[x, y] = h('#a8602c' if b < 2 else '#f8c468' if (x * 5 + y * 11) % 37 == 0 else '#d88a34' if (x // 7 * 3 + y) % 17 == 0 else '#eca440') + (255,)
    q.save(f'imagens/abertura_morros_{e}.png')

# ---- letreiro: "Vila" num pergaminho de madeira e "Girassol" em arco, com girassóis de verdade
r = random.Random(5); LW, LH = 520, 140; q = Image.new('RGBA', (LW, LH)); p = q.load(); CX = LW // 2
def pt(x, y, c):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < LW and 0 <= y < LH: p[x, y] = h(c) + (255,)
def disco(cx, cy, rx, ry, cs, k=0.):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            u, v = (x - cx) / rx, (y - cy) / ry
            if u * u + v * v <= 1: l = -u * .5 - v * .7 + k; pt(x, y, cs[0 if l > .55 else 1 if l > .0 else 2 if l > -.5 else 3])
def folha(x, y, an, n, larg, cs=('#a4e858', '#5cc040', '#349438', '#1c6434')):
    for i in range(int(n * 2)):
        t = i / (n * 2); g = math.sin(math.pi * min(1, t * 1.05)) ** .8 * larg; cx, cy = x + math.cos(an) * n * t, y + math.sin(an) * n * t + t * t * 2
        for j in range(-int(g * 2) - 1, int(g * 2) + 2):
            if abs(j / 2) <= g: pt(cx - math.sin(an) * j / 2, cy + math.cos(an) * j / 2, cs[2 if abs(j) < 2 else 0 if j < -g else 1 if j < 0 else 2 if j < g else 3])
def girassol(x, y, R, gira=0.):
    n = 15
    for camada, (rr, cs) in enumerate(((R, ('#ffb420', '#f49010', '#d8700c')), (R * .9, ('#fff07c', '#ffd428', '#f8ac18')))):
        for k in range(n):
            an = gira + (k + camada * .5) * 2 * math.pi / n
            for i in range(int(rr * 2)):
                t = i / (rr * 2); g = math.sin(math.pi * max(0, (t - .3) / .7) ** .9) * rr * .2 if t > .3 else rr * .12
                for j in range(-int(g * 2) - 1, int(g * 2) + 2):
                    if abs(j / 2) <= g: pt(x + math.cos(an) * rr * t - math.sin(an) * j / 2, y + math.sin(an) * rr * t + math.cos(an) * j / 2, cs[0 if j < 0 and t > .55 else 1 if t > .5 else 2])
    disco(x, y, R * .46, R * .44, ('#a4602c', '#7c421c', '#5c2c14', '#3c1a10'), .1)
    for i in range(int(R * R * .28)):
        a = i * 2.39996; d = math.sqrt(i / (R * R * .28)) * R * .4; pt(x + math.cos(a) * d, y + math.sin(a) * d, '#d08c40' if (math.cos(a) + math.sin(a)) < -.2 else '#8c4c20' if i % 2 else '#54280f')
def texto(t, tam, base, arco, esp=3, girass=None):   # máscara com as letras subindo e descendo num arco
    m = Image.new('1', (LW, LH)); d = ImageDraw.Draw(m); d.fontmode = '1'; f = ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf', tam); g0 = ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf', int(tam * 1.18))
    l = [(c, g0 if k == 0 else f) for k, c in enumerate(t)]; ws = [(g.getbbox(c)[2] - g.getbbox(c)[0]) for c, g in l]; tot = sum(ws) + esp * (len(l) - 1); x = CX - tot / 2; furo = None
    for (c, g), w in zip(l, ws):
        u = (x + w / 2 - CX) / (tot / 2); y = base + arco * u * u; im = Image.new('L', (w + 24, tam * 2)); ImageDraw.Draw(im).text((12 - g.getbbox(c)[0], tam * 1.45 - g.getmetrics()[0]), c, fill=255, font=g)
        if c == 'o' and girass: furo = (x + w / 2, y - w * .44, w * .62)
        else: im = im.rotate(-u * arco * .55, 3, center=(12 + w / 2, tam * 1.4)); m.paste(1, (int(x - 12), int(y - tam * 1.45)), im.point(lambda v: 255 if v > 110 else 0).convert('1'))
        x += w + esp
    return m.load(), furo
def letras(M, grad, esc, borda, prof=4):
    on = lambda x, y: 0 <= x < LW and 0 <= y < LH and M[x, y]
    P_ = [(x, y) for y in range(LH) for x in range(LW) if M[x, y]]; y0, y1 = min(y for _, y in P_), max(y for _, y in P_)
    for R, dy, c in ((6, prof + 1, '#2a0f18'), (6, 0, '#2a0f18'), (4, prof, borda[1]), (4, 0, borda[0])):
        for x, y in P_:
            if on(x - 1, y) and on(x + 1, y) and on(x, y - 1) and on(x, y + 1): continue
            for i in range(-R, R + 1):
                for j in range(-R, R + 1):
                    if i * i + j * j <= R * R + 1: pt(x + i, y + j + dy, c)
        if dy:
            for x, y in P_:
                for j in range(dy): pt(x, y + j, c)
    for x, y in P_:
        k = (y - y0) / (y1 - y0) + (BAY[y % 4][x % 4] / 16 - .5) * .1; c = grad[min(len(grad) - 1, int(max(0, k) * len(grad)))]
        if not on(x, y - 1) or not on(x - 1, y): c = '#ffffff'
        elif not on(x, y - 2) or not on(x - 2, y): c = grad[0]
        elif not on(x, y + 1) or not on(x + 1, y): c = esc
        elif not on(x, y + 2): c = grad[-1]
        pt(x, y, c)
for lado in (-1, 1):   # folhagem e girassóis nas pontas, atrás das letras
    for k in range(26):
        an = r.uniform(0, 6.28); folha(CX + lado * (196 + r.uniform(-16, 26)), 84 + r.uniform(-30, 28), an, r.uniform(13, 21), r.uniform(3, 5))
    for k in range(9): folha(CX + lado * (60 + k * 16), 112 + r.uniform(-4, 5), math.pi * (.5 - lado * .25) + r.uniform(-.7, .7), r.uniform(10, 16), 3.6)
    girassol(CX + lado * 216, 56, 27, .2 * lado); girassol(CX + lado * 232, 98, 20, .5); girassol(CX + lado * 184, 113, 15, .1)
# plaquinha de cima, com "Vila"
for y in range(4, 44):
    for x in range(CX - 78, CX + 79):
        u = (x - CX) / 78; yy = y - 5 * u * u + (0 if abs(u) < .93 else -2); b = min(yy - 2, 38 - yy, 78 - abs(x - CX))
        if b < 0: continue
        v = math.sin(yy * 1.5 + math.sin(x * .06) * 2); c = '#3a1a10' if b < 1.5 else '#f0b870' if yy < 5.5 else '#7c4422' if yy > 34 else '#c8803e' if v > -.4 else '#b06a30'
        pt(x, y, c)
for x in (CX - 68, CX + 67): disco(x, 25, 2.6, 2.6, ('#fff0a0', '#f8c838', '#c88820', '#7c4c14'))
M, _ = texto('Vila', 27, 33, 2, 2); letras(M, ('#ffffff', '#fff4d0', '#ffe4a0', '#f8c870'), '#b86c2c', ('#5a2412', '#3a140c'), 2)
M, furo = texto('Girassol', 72, 108, 9, 0, True); letras(M, ('#fffbc8', '#fff080', '#ffe048', '#ffc824', '#fca41c', '#f07c18'), '#b8480c', ('#8c2c10', '#5c180c'), 4)
o = q.copy()   # o "o" é um girassol
x, y, R = furo; girassol(x, y, R, .1)
O = q.copy().load(); B = o.load()
for yy in range(LH):   # contorno escuro em volta de tudo
    for xx in range(LW):
        if O[xx, yy][3] == 0 and any(0 <= xx + i < LW and 0 <= yy + j < LH and O[xx + i, yy + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1))): pt(xx, yy, '#2a0f18')
q = q.crop(q.getbbox()); q.save('imagens/abertura_nome.png'); print('letreiro', q.size)
