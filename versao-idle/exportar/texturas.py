"""Texturas do chão: troca o miolo liso de terra, grama, água e areia por textura desenhada, sem mexer nas bordas.
Lê versao-idle/exportar/chao_bruto/ (cópia do que o exportador gerou) -> imagens/fazenda_*.png, vila_*.png e textura_{terra,grama}_*.png.
Se o exportador gerar mapas novos, eles entram sozinhos em chao_bruto. Rodar na pasta do projeto, antes de extra.py."""
import os, random, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter, PngImagePlugin
N = 256   # as texturas se repetem a cada 256 pontos, sem emenda
BR = 'versao-idle/exportar/chao_bruto/'
def h(c): c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
#         rachadura, escuro, meio escuro, base, claro, luz
TERRA = [tuple(map(h, l.split())) for l in ('98581c c07824 dc9430 eeaa3c f6be56 fee090', '9c5a18 c67c20 e29a2c f4b038 fbc552 ffe690', '8a4c20 ac6428 c67c34 da9444 e8ac5c f6ca8a', '94705a b8947a cbaa8e dabda0 e8d0b6 f8e8d4')]
#         raiz, sombra, mancha escura, mancha clara, fio, ponta
GRAMA = [tuple(map(h, l.split())) for l in ('2f7c24 48982a 62b42c 80ca30 a0dc40 ccf068', '24701f 368a28 4ca62c 68bc32 8ad040 b8e85c', '8a6a22 a07e28 b6922e c8a636 d9bb4a ecd670', 'b0c6dc c6d7e8 d9e5f0 e9f1f7 f7fbfe ffffff')]
#        base clara e escura da grama, soltos da grama | base da terra, soltos, sombra da borda
CORES = [('74c228 5cb024', '448d20 aadb51 95d943', 'f7a823', 'c5610c f9d558 f9eda1', '7e300f'), ('55b428 40a026', '2f8320 8dd74b 74d13f', 'f9ae28', 'cb660b fad95c faefa3', '82320e'),
         ('c8a62c b48c28', '916723 dbd059 d7c44b', 'ee9434', 'c15115 f2c365 f5e2a8', '7d2714'), ('e9f0f3 dbe7ed', '9ab2c6 eef5f6 e4eff1', 'e9b46c', 'd76e26 eed48f f4eac0', '8b3a20')]
AGUA = '2ea2e4 60cdea 1b61b0 a5e7f1 7cc8e4 9be1ea 348cd0 c7f0f2'.split()
AREIA = 'f7ebb4 f9f6d4 f4d89c f2e2ac f7f1d0 eecb92 eceae4 f4f3f0 e6e2dc'.split()

def ruido(r, px, py):   # manchas suaves que emendam nas pontas
    a, b = N // px, N // py; g = [[r.random() for _ in range(a)] for _ in range(b)]; o = []
    for y in range(N):
        j, v = divmod(y / py, 1); j = int(j); v = v * v * (3 - 2 * v); l = []
        for x in range(N):
            i, u = divmod(x / px, 1); i = int(i); u = u * u * (3 - 2 * u); p, q = g[j % b], g[(j + 1) % b]
            l.append((p[i % a] * (1 - u) + p[(i + 1) % a] * u) * (1 - v) + (q[i % a] * (1 - u) + q[(i + 1) % a] * u) * v)
        o.append(l)
    return o
def terra(e):   # números de 0 a 5 na paleta TERRA
    r = random.Random(11); A, B, C = ruido(r, 32, 16), ruido(r, 16, 8), ruido(r, 8, 4); t = [[3] * N for _ in range(N)]
    for y in range(N):
        for x in range(N): v = A[y][x] * .45 + B[y][x] * .35 + C[y][x] * .2; t[y][x] = 2 if v < .39 else 4 if v > .63 else 3
    def p(x, y, k): t[y % N][x % N] = k
    def q(x, y, d): t[y % N][x % N] = max(1, min(5, t[y % N][x % N] + d))
    for _ in range(620):   # torrões: luz em cima, sombra embaixo
        x, y, w = r.randrange(N), r.randrange(N), r.randint(2, 4)
        for i in range(w): q(x + i, y, 1); q(x + i + (i == w - 1), y + 1, -1)
    for _ in range(500): q(r.randrange(N), r.randrange(N), r.choice((-1, 1)))
    for _ in range(26):   # rachaduras
        x, y = r.randrange(N), r.randrange(N)
        for _ in range(r.randint(5, 10)): p(x, y, 1); q(x, y + 1, 1); x += 1; y += r.choice((0, 0, 1, -1))
    for _ in range(46):   # pedrinhas
        x, y, g = r.randrange(N), r.randrange(N), r.random() < .4
        for l, (a, b) in enumerate(((1, 3), (0, 4), (0, 4), (1, 4)) if g else ((0, 2), (0, 3))):
            for i in range(a, b): p(x + i, y + l, 5 if l == 0 or (i == a and l < 2) else 4 if l < 2 else 2)
        for i in range(1, 5 if g else 4): p(x + i, y + (4 if g else 2), 0 if g else 1)
    return t
def grama(e):   # diferença de tom (-2 a 2) sobre a mancha clara ou escura
    r = random.Random(23); t = [[0] * N for _ in range(N)]; A = ruido(r, 32, 32); neve = e == 3
    def p(x, y, k): t[y % N][x % N] = k
    for gy in range(0, N, 4):      # fios em fileiras desencontradas, de cima para baixo
        for gx in range(0, N, 8):
            x, y = gx + (gy // 4 % 2) * 4 + r.randint(-1, 1), gy + r.randint(-1, 1); f = A[y % N][x % N]
            if r.random() > (.3 if neve else .5 + f * .45): continue
            k = r.random()
            if neve: p(x, y, 1); p(x + 1, y, 1); p(x + 1, y + 1, -1); p(x + 2, y + 1, -1)
            elif k < .45: p(x, y, 1); p(x, y + 1, 1); p(x + 1, y + 1, -1); p(x + 1, y + 2, -1)
            elif k < .8: p(x - 1, y, 1); p(x, y + 1, 1); p(x + 1, y, 1); p(x, y + 2, -1); p(x + 1, y + 1, -1); p(x - 1, y + 1, -1)
            else: p(x, y, -1); p(x + 2, y, -1); p(x + 1, y + 1, -1)
    for _ in range(60 if neve else 190):   # moitinhas de três fios, com ponta clara e raiz escura
        x, y = r.randrange(N), r.randrange(N)
        for dx, a, i in ((-2, 2, -1), (0, 4, 0), (2, 3, 1)):
            for j in range(a): p(x + dx + (i if j == a - 1 else 0), y - j, 2 if j == a - 1 else 1)
        for dx in (-1, 1): p(x + dx, y, -2); p(x + dx, y - 1, -1)
        for dx in range(-2, 3): p(x + dx, y + 1, -1)
    return t
def cor_grama(e, clara, d): return GRAMA[e][max(0, min(5, (3 if clara else 2) + d))]
def onda():   # ondinhas: 1 clareia, -1 escurece
    r = random.Random(5); t = [[0] * N for _ in range(N)]
    for gy in range(0, N, 8):
        for gx in range(0, N, 16):
            if r.random() < .3: continue
            x, y, w = gx + (gy // 8 % 2) * 8 + r.randint(-3, 3), gy + r.randint(-2, 2), r.randint(3, 6)
            for i in range(w): t[y % N][(x + i) % N] = 1; t[(y + 1) % N][(x + i + 1) % N] = -1
            for i in (-1, w): t[(y - 1) % N][(x + i) % N] = 1
    return t
def grao():   # areia: ondulações do vento, grãos e conchinhas quebradas
    r = random.Random(8); t = [[0] * N for _ in range(N)]; A = ruido(r, 32, 8)
    for gy in range(0, N, 8):
        for x in range(N):
            y = int(gy + A[gy][x] * 9)
            if A[(gy * 3 + 40) % N][x] > .5: t[y % N][x] = -1; t[(y + 1) % N][x] = 1
    for _ in range(900): t[r.randrange(N)][r.randrange(N)] = r.choice((-1, -1, 1, -2))
    return t
def tom(c, k): return tuple(min(255, max(0, round(v + (255 - v) * k if k > 0 else v * (1 + k)))) for v in c)

FOLHAS = [('..11..', '.1441.', '145431', '134321', '.1221.'), ('.11...', '1441..', '134311', '.13441', '..1221'), ('...11.', '.11441', '144321', '13321.', '.111..'), ('.111.', '14441', '13431', '12321', '.111.')]
MOITA = [('144c22', '1c5c24', '2c8428', '58b030', 'a4e048', 'd8f878'), ('124820', '185424', '247c28', '48a42e', '8cd840', 'c8f468'), ('5c3c14', '74501c', 'a07c28', 'c8a034', 'ecd058', 'fff098'), ('6c88ac', '86a4c4', 'b4cce0', 'd8e8f4', 'f4fafe', 'ffffff')]
def folhagem(o, w, a, verde, chao, e):   # folhas sobrepostas em toda divisa da grama com a terra
    r = random.Random(31); P = [h(c) for c in MOITA[e]]; l = []
    for y in range(2, a - 2):
        for x in range(2, w - 2):
            i = y * w + x
            if not verde[i]: continue
            v = [j for j in (i - 1, i + 1, i - w, i + w) if chao[j]]
            if v and r.random() < .42: l.append((y + (chao[i + w] and r.randint(0, 2)), x + r.randint(-1, 1), 1))
            elif r.random() < .055 and any(0 <= i + d < len(chao) and chao[i + d] for d in (-7, 7, -7 * w, 7 * w)): l.append((y, x, 0))
    for y, x, beira in sorted(l):
        f = r.choice(FOLHAS)
        if beira:   # sombra que a moita joga na terra
            for i in range(-2, 4):
                j = (y + 4) * w + x + i
                if 0 <= x + i < w and j < len(o) and chao[j] and not verde[j]: o[j] = TERRA[e][1]
        for j, t in enumerate(f):
            for i, c in enumerate(t):
                X, Y = x - 3 + i, y - 2 + j
                if c != '.' and 0 <= X < w and 0 <= Y < a and (verde[Y * w + X] or chao[Y * w + X]): o[Y * w + X] = P[int(c)]
def pinta(a):
    k, e = a; arq = f'{k}_{e}.png'; im = Image.open(BR + arq).convert('RGB'); w, a = im.size
    gb, gs, tb, ts, tsb = [[h(c) for c in q.split()] for q in CORES[e]]; claro = gb[0]
    Gs, Ts = set(gb + gs), set(tb + ts); ag, ar = {h(c) for c in AGUA}, {h(c) for c in AREIA}; Tx = Ts | set(tsb)
    d = list(im.convert('RGB').tobytes()); pt = [(d[i], d[i + 1], d[i + 2]) for i in range(0, len(d), 3)]
    def perto(s, n):   # pontos a menos de n do que não é deste chão
        m = Image.new('L', im.size); m.putdata([0 if c in s else 255 for c in pt]); return m.filter(ImageFilter.MaxFilter(n)).tobytes()
    lg, lt = perto(Gs, 5), perto(Ts, 7); fora = [c not in Tx for c in pt]
    te, gr, on, gh = terra(e), grama(e), onda(), grao(); P = TERRA[e]; borda, funda = P[1], P[0]; o = []
    mix = {}
    def m(c, q):
        if (c, q) not in mix: mix[c, q] = tom(c, q)
        return mix[c, q]
    for i, c in enumerate(pt):
        y, x = divmod(i, w); Y, X = y % N, x % N
        if c in Gs and (c in gb or not lg[i]):
            if c not in gb: c = pt[i - 3] if pt[i - 3] in gb else claro   # tira a marquinha antiga
            c = cor_grama(e, c == claro, gr[Y][X])
        elif c in Ts and (c != ts[0] or not lt[i]):
            n = te[Y][X]
            if any(i - w * j >= 0 and fora[i - w * j] for j in (3, 4, 5, 6)): n = max(1, n - 1)   # sombra do capim na terra
            c = P[n]
        elif c == ts[0]: c = borda
        elif c == tsb[0]: c = funda
        elif c in ag: q = on[Y][X]; c = m(c, .2 if q > 0 else -.07) if q else c
        elif c in ar: q = gh[Y][X]; c = m(c, .45 if q > 0 else -.075 * -q) if q else c
        o.append(c)
    folhagem(o, w, a, [c in Gs for c in pt], [c in Tx for c in pt], e)
    s = Image.new('RGB', im.size); s.putdata(o); i = PngImagePlugin.PngInfo(); i.add_text('textura', 'sim'); s.save('imagens/' + arq, pnginfo=i); return arq
if __name__ == '__main__':
    os.makedirs(BR, exist_ok=True); open(BR + '.gdignore', 'a').close(); L = [(k, e) for k in ('fazenda', 'vila') for e in range(4)]
    for k, e in L:
        a = f'{k}_{e}.png'
        if 'textura' not in Image.open('imagens/' + a).info: shutil.copy('imagens/' + a, BR + a)
    for e in range(4):
        t, g = terra(e), grama(e); q = Image.new('RGB', (N, N)); q.putdata([TERRA[e][v] for l in t for v in l]); q.save(f'imagens/textura_terra_{e}.png')
        q.putdata([cor_grama(e, True, v) for l in g for v in l]); q.save(f'imagens/textura_grama_{e}.png')
    with ProcessPoolExecutor(4) as p: print(*p.map(pinta, L))
