"""Plantas da roça, crescida (2) e pronta (3), 22x36: desenhadas folha por folha. Usado por extra.py."""
import math, random
from PIL import Image
W, A = 22, 36
def h(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def R(s): return [h(c) for c in s.split()]
VERDE = R('1a5428 24742c 389c34 5cc03c 98e04c d4f884'); AZUL = R('1c4c50 2a7468 3c9c80 60c498 9ce4b4 d8fcdc'); MATA = R('184830 206438 2f8a40 4cb04a 80d45c c0f084')
class P:
    def __init__(s, sem): s.i = Image.new('RGBA', (W, A)); s.p = s.i.load(); s.r = random.Random(sem)
    def s(q, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 1 <= x < W - 1 and 1 <= y < A - 1: q.p[x, y] = c
    def folha(q, x, y, ang, n, larg, g=VERDE, cai=0.):   # folha comprida que nasce em (x, y), abre e cai na ponta
        for k in range(n * 2 + 1):
            t = k / (n * 2); a = ang + cai * t * t; px = x + math.cos(ang + cai * t * .5) * n * t; py = y - math.sin(ang + cai * t * .5) * n * t
            l = larg * math.sin(math.pi * min(1, t * .85 + .12)); nx, ny = math.sin(a), math.cos(a)
            for m in range(-4, 5):
                d = m / 2
                if abs(d) <= l: q.s(px + nx * d, py + ny * d, g[4 if d * (1 if nx <= 0 else -1) > l * .35 else 2 if d * (1 if nx <= 0 else -1) < -l * .35 else 3])
        for k in range(1, n): t = k / n; q.s(x + math.cos(ang + cai * t * .5) * n * t, y - math.sin(ang + cai * t * .5) * n * t, g[5 if t > .4 and k % 2 else 4])
    def folhinha(q, x, y, g=VERDE, v=0):   # folha miúda, clara em cima
        for j, l in enumerate((('.44.', '4543', '3332', '.21.'), ('.45.', '3443', '2332', '.11.'), ('44..', '4543', '.332', '..21'))[v % 3]):
            for i, c in enumerate(l):
                if c != '.': q.s(x - 2 + i, y - 2 + j, g[int(c)])
    def moita(q, cx, cy, rx, ry, n, g=VERDE):   # copa de folhas sobrepostas, do escuro ao claro
        for y in range(A):
            for x in range(W):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < .85: q.s(x, y, g[1])
        l = []
        for k in range(n):
            a, d = k * 2.4, math.sqrt((k + .5) / n); l.append((cy + math.sin(a) * d * ry, cx + math.cos(a) * d * rx, k))
        for y, x, k in sorted(l): q.folhinha(x, y, g if y < cy + ry * .35 else [g[0], g[0], g[1], g[2], g[3], g[4]], k)
    def bola(q, cx, cy, rx, ry, c, brilho=True):
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                u, v = (x - cx) / rx, (y - cy) / ry
                if u * u + v * v <= 1.04: l = -u * .5 - v * .7; q.s(x, y, c[4 if l > .55 else 3 if l > 0 else 2 if l > -.5 else 1])
        if brilho: q.s(cx - rx * .4, cy - ry * .45, c[5])
    def fruta(q, cx, cy, r, c):   # fruta com contorno próprio, para saltar das folhas
        for y in range(int(cy - r - 2), int(cy + r + 3)):
            for x in range(int(cx - r - 2), int(cx + r + 3)):
                if (x - cx) ** 2 + (y - cy) ** 2 <= (r + 1.05) ** 2: q.s(x, y, c[0])
        q.bola(cx, cy, r, r, c)
    def flor(q, x, y, c, m='#ffd83c'):
        for a, b in ((0, -1), (-1, 0), (1, 0), (0, 1)): q.s(x + a, y + b, h(c))
        q.s(x, y, h(m))
    def pronto(q):
        o = q.i.copy().load()
        for y in range(A):
            for x in range(W):
                if o[x, y][3]: continue
                v = [o[a, b] for a, b in ((x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)) if 0 <= a < W and 0 <= b < A and o[a, b][3]]
                if v: c = min(v, key=lambda c: sum(c[:3])); q.p[x, y] = (int(c[0] * .32), int(c[1] * .34 + 4), int(c[2] * .34 + 6), 255)
        return q.i
VERM = R('6c1420 a81c28 d8302c f05038 ff8c60 ffe0c8'); ROXO = R('2c1448 4c2474 7038a4 9858cc c48cf0 f4dcff'); LAR = R('803410 bc5414 e87c1c fc9c2c ffc45c fff0b4')
ROSA = R('7c2c54 b04878 e070a0 f49cc0 fcd0e0 ffffff'); TERRA = R('5c3818 8c5c28 b88040 d8a45c f0c884 fff0c8'); OURO = R('8c5410 c88414 f4b420 ffd83c fff080 ffffff'); GELO = R('28609c 4490cc 6cc0ec a4e4fc d8f8ff ffffff'); PAU = R('4c2c14 6c4420 94602c b87c3c d8a05c f0c484')
c90 = math.pi / 2
def estaca(q, x, y0, y1):
    for y in range(y0, y1): q.s(x, y, PAU[4]); q.s(x + 1, y, PAU[2])
def leque(q, x, y, n, t, l, g=VERDE, ab=1.15):   # tufo de folhas que sai do chão
    for k in sorted(range(n), key=lambda k: -abs(k - (n - 1) / 2)):
        u = (k - (n - 1) / 2) / max(1, (n - 1) / 2); q.folha(x + u * 2, y, c90 - u * ab, t - int(abs(u) * 2), l, g, -u * .9)
def planta(c, f):
    q = P(hash((len(c), f)) % 99); p = f == 3; r = q.r
    if c == 'nabo':
        leque(q, 10.5, 28 if p else 32, 5, 13 if p else 11, 1.9)
        if p: q.bola(10.5, 29.5, 6.3, 4.6, ROSA); [q.s(x, y, ROSA[4]) for x, y in ((8, 32), (9, 33), (10, 33), (11, 33), (12, 33), (13, 32))]; leque(q, 10.5, 26, 3, 7, 1.4, ab=.8)
    if c == 'cenoura':
        for k in range(7):
            u = (k - 3) / 3; x, y = 10.5 + u, 30
            for j in range(15 if p else 11):
                X, Y = x + u * j * .55, y - j * (1 - abs(u) * .25); q.s(X, Y, VERDE[2])
                if j > 3: q.s(X - 1, Y, VERDE[4]); q.s(X + 1, Y + 1, VERDE[3 if j % 2 else 1])
        if p: [q.bola(x, 31, 2.4, 2.8, LAR) for x in (5.5, 15.5, 10.5)]
    if c == 'batata':
        q.moita(10.5, 24 if p else 26, 8 if p else 7, 7 if p else 5.5, 20 if p else 13, MATA)
        if p: [q.flor(x, y, '#fff4ff') for x, y in ((7, 20), (13, 18), (15, 23))]; [q.bola(x, y, 2.9, 2.3, TERRA) for x, y in ((5.5, 31.5), (15.5, 31.5), (10.5, 32))]
    if c == 'morango':
        q.moita(10.5, 27 if p else 28, 8.6 if p else 7.5, 5.6 if p else 4.6, 18 if p else 13)
        if p:
            for x, y in ((5, 29), (10, 31), (16, 29), (13, 25), (7.5, 25)):
                q.fruta(x, y, 1.9, VERM); q.s(x, y + 2, VERM[2]); q.s(x + 1, y + 1, OURO[4]); q.s(x - 1, y - 2, VERDE[4]); q.s(x + 1, y - 2, VERDE[4]); q.s(x, y - 2, VERDE[3])
        else: [q.flor(x, y, '#ffffff') for x, y in ((7, 26), (14, 27))]
    if c == 'milho':
        t = 4 if p else 13
        for y in range(t + 3, 34): q.s(10, y, VERDE[4]); q.s(11, y, VERDE[3]); q.s(12, y, VERDE[1])
        for k, y in enumerate(range(31, t + 4, -5)): d = 1 if k % 2 else -1; q.folha(11, y, c90 - d * .75, 10, 1.6, VERDE, -d * 1.5); q.folha(11, y - 2, c90 + d * .7, 9, 1.5, VERDE, d * 1.5)
        if p:
            for x, y in ((7, 16), (15, 20), (7, 25)):
                for j in range(8): [q.s(x + i, y + j, OURO[(4 if i < 1 else 3) - (j + i) % 2] if 0 < j < 7 or i == 0 else OURO[1]) for i in (-1, 0, 1)]
                [q.s(x + a, y + b, VERDE[k]) for a, b, k in ((-2, 5, 4), (-2, 6, 4), (-1, 7, 3), (2, 5, 2), (2, 6, 2), (1, 7, 2), (0, 8, 2))]
            for a in (-2, 0, 2): [q.s(11 + a * j / 5, 7 - j, OURO[4 - (j % 2)]) for j in range(6)]
    if c in ('tomate', 'berinjela', 'estrela'):
        g = MATA if c == 'berinjela' else VERDE; estaca(q, 10, 4 if p else 13, 34)
        if p: q.moita(10.5, 25, 8, 7, 20, g); q.moita(10.5, 15, 7, 6.6, 17, g)
        else: q.moita(10.5, 25, 6.6, 7, 16, g); [q.flor(x, y, '#ffe860' if c != 'berinjela' else '#d8a8f8') for x, y in ((7, 23), (14, 26))]
        if p and c == 'tomate': [q.fruta(x, y, 2.3, VERM) or q.s(x, y - 2, VERDE[4]) or q.s(x + 1, y - 2, VERDE[3]) for x, y in ((6, 28), (15, 29), (10, 22), (15, 18), (6, 15))]
        if p and c == 'berinjela':
            for x, y in ((6, 26), (15, 27), (11, 19), (5.5, 14), (16, 15)): q.fruta(x, y + 1, 2, ROXO); q.fruta(x, y - 1, 1.2, ROXO); q.bola(x, y + 1, 2, 2, ROXO); q.s(x, y - 1, ROXO[4]); q.s(x, y - 2, VERDE[4]); q.s(x - 1, y - 2, VERDE[3]); q.s(x + 1, y - 2, VERDE[3])
        if p and c == 'estrela':
            for x, y in ((6, 27), (15, 28), (10, 20), (16, 16), (5, 14)):
                for j, l in enumerate(('...0...', '..040..', '0044400', '0455430', '.04430.', '0430430', '000.000')): [q.s(x - 3 + i, y - 3 + j, OURO[int(k)]) for i, k in enumerate(l) if k != '.']
    if c == 'uva':
        for x in (3, 17): estaca(q, x, 5 if p else 11, 34)
        for x in range(2, 20): q.s(x, 8 if p else 14, PAU[4]); q.s(x, 9 if p else 15, PAU[2])
        if p: q.moita(10.5, 13, 8.8, 6.6, 22); q.moita(10.5, 23, 6, 5, 10)
        else: q.moita(10.5, 21, 7, 7, 17)
        if p:
            for x, y in ((6, 18), (14, 17), (10, 26)):
                for a, b in ((-2, 0), (0, 0), (2, 0), (-1, 2), (1, 2), (0, 4)): q.fruta(x + a, y + b, .9, ROXO)
                for a, b in ((-2, 0), (0, 0), (2, 0), (-1, 2), (1, 2), (0, 4)): q.s(x + a, y + b, ROXO[3]); q.s(x + a - 1, y + b, ROXO[2]); q.s(x + a, y + b - 1, ROXO[4])
    if c in ('abobora', 'melancia'):
        leque(q, 10.5, 30, 5, 10 if p else 11, 2.3, MATA if c == 'melancia' else VERDE, 1.35)
        if p:
            C = LAR if c == 'abobora' else MATA; q.fruta(10.5, 27.5, 5.6, C); q.i.paste((0, 0, 0, 0), (0, 34, W, A))
            for y in range(20, 34):
                for x in range(2, 20):
                    u, v = (x - 10.5) / 8.4, (y - 27.3) / 6
                    if u * u + v * v > 1: continue
                    l = -u * .4 - v * .75; k = 4 if l > .5 else 3 if l > -.05 else 2 if l > -.55 else 1; z = u / math.sqrt(max(.05, 1 - v * v)); gomo = abs(((z * 3.2 + 9) % 1.3) - .65)
                    q.s(x, y, C[max(0, k - 1 if gomo > .5 else k)] if c == 'abobora' else (R('a8e85c')[0] if gomo > .42 and k > 2 else VERDE[4] if gomo > .42 else C[max(1, k - 1)]))
            q.s(7, 24, C[5]); q.s(8, 23, C[5])
            for x, y in ((10, 20), (11, 20), (10, 19), (11, 19), (11, 18), (12, 17)): q.s(x, y, VERDE[1 if x > 10 else 3])
            q.folha(12, 20, .5, 6, 1.8, VERDE, -.8)
        else: [q.flor(x, y, '#ffc83c', '#f08c1c') for x, y in ((8, 27), (14, 25))]
    if c == 'couve':
        leque(q, 10.5, 32, 7, 11 if p else 9, 2.4, AZUL, 1.45)
        if p:
            q.fruta(10.5, 27, 5.4, GELO)
            for k in range(4): a = k * 1.57 + .6; [q.s(10.5 + math.cos(a) * j, 27 - math.sin(a) * j, GELO[5]) for j in range(1, 5)]
            q.folha(4, 31, .9, 8, 2, AZUL, -.4); q.folha(17, 31, 2.24, 8, 2, AZUL, .4)
    if c == 'florgelo':
        leque(q, 10.5, 33, 5, 9, 1.6, AZUL, 1.2)
        for x, t in ((10.5, 14), (5, 20), (16, 19)) if p else ((10.5, 21),):
            for y in range(t, 32): q.s(x + (y - 32) * 0, y, AZUL[3])
            if p:
                for k in range(6): a = k * math.pi / 3 + .52; [q.s(x + math.cos(a) * j, t - math.sin(a) * j, GELO[5 if j == 3 else 3 if k % 2 else 4]) for j in (1, 2, 3)]
                q.s(x, t, OURO[3]); q.s(x + 1, t, OURO[3])
            else: q.fruta(x, t, 1.5, GELO)
    return q.pronto()
def pomar(im, n, c, sem):   # frutas na copa de uma árvore já desenhada
    q = P(1); r = random.Random(sem); q.i = im.copy(); q.p = q.i.load(); l = []
    global W, A
    W0, A0 = W, A; W, A = im.size
    for _ in range(400):
        x, y = r.randrange(8, W - 9), r.randrange(8, 44)
        if len(l) < n and all(im.getpixel((x + a, y + b))[3] for a in (-5, 5) for b in (-5, 5)) and all((x - a) ** 2 + (y - b) ** 2 > 90 for a, b in l): l.append((x, y)); q.fruta(x, y, 2.6, c); q.s(x + 1, y - 3, VERDE[4]); q.s(x + 2, y - 4, VERDE[3])
    W, A = W0, A0; return q.i
NOMES = 'nabo batata cenoura morango milho tomate melancia abobora berinjela uva couve florgelo estrela'.split()
def todas(): return {f'planta_{c}_{f}': planta(c, f) for c in NOMES for f in (2, 3)}
if __name__ == '__main__':
    import sys
    o = Image.new('RGBA', (13 * 24, 2 * 38), (176, 108, 56, 255))
    for k, (n, i) in enumerate(todas().items()): o.alpha_composite(i, (k // 2 * 24 + 1, k % 2 * 38 + 1))
    o.resize((o.width * 6, o.height * 6), 0).save(sys.argv[1])
