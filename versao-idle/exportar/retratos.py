"""Retratos grandes da tela de criar personagem: recorta as pessoas da folha moradores.jpg, tira o fundo e muda as cores. Rodar na pasta do projeto."""
import colorsys
from collections import deque
from PIL import Image, ImageFilter
F = Image.open('versao-idle/arte/moradores.jpg').convert('RGB')
X = {'moca': 151, 'barba': 612, 'oculos': 1072, 'flor': 1533}; Y0, W, H = 218, 317, 320
def recorta(q):
    im = F.crop((X[q], Y0, X[q] + W, Y0 + H)); p = im.load(); v = [[0] * W for _ in range(H)]
    def fundo(x, y):   # papel: bege claro e pouco variado
        r, g, b = p[x, y]; return r > 172 and 18 < r - g < 62 and 26 < g - b < 78 and r - b > 62
    f = deque()
    for y in range(H):
        for x in range(W):
            borda = x < 6 or x > W - 7 or y < 4; canto = y < 34 and (x < 34 or x > W - 35) or (30 < y < 145 and (x < 14 or x > W - 15))
            if y < H * .78 and (borda or canto): v[y][x] = 1; f.append((x, y))
            elif (x < 2 or x > W - 3) and fundo(x, y): v[y][x] = 1; f.append((x, y))
    while f:
        x, y = f.popleft()
        for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= a < W and 0 <= b < H and not v[b][a] and fundo(a, b): v[b][a] = 1; f.append((a, b))
    # ilhas de papel presas entre as mechas e sujeira solta do fundo
    visto = [[0] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if visto[y][x]: continue
            k = v[y][x]; g = [(x, y)]; visto[y][x] = 1; i = 0
            while i < len(g):
                a, b = g[i]; i += 1
                for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= c < W and 0 <= d < H and not visto[d][c] and v[d][c] == k: visto[d][c] = 1; g.append((c, d))
            if k == 0 and len(g) < 3000:
                for a, b in g: v[b][a] = 1
    m = Image.new('L', (W, H)); m.putdata([0 if c else 255 for l in v for c in l])
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)); im = im.convert('RGBA'); im.putalpha(m); return im
# grupos de cor do desenho original: (matiz, saturação, luz, x a partir do centro, y) -> pertence?
def pele(h, s, l, x, y): return 6 < h < 48 and s > .25 and .36 <= l < .92 and abs(x) < 98 and 60 < y < 300
G = {'moca': {'a': lambda h, s, l, x, y: 62 < h < 168 and s > .12 and y < 128 and not (abs(x) < 60 and y > 115), 'b': lambda h, s, l, x, y: 168 <= h < 262 and s > .1 and y > 220},
     'barba': {'a': lambda h, s, l, x, y: 185 < h < 280 and s > .06, 'c': lambda h, s, l, x, y: (h < 45 or h > 340) and s > .12 and l < .45 and y > 95},
     'oculos': {'a': lambda h, s, l, x, y: (h < 45 or h > 345) and s > .16 and l < .5 and y > 215 and abs(x) > 34 + max(0, y - 250) * .1, 'p': pele},
     'flor': {'o': lambda h, s, l, x, y: 225 < h < 330 and s > .12 and 128 < y < 156 and 16 < abs(x) < 54, 'c': lambda h, s, l, x, y: 5 < h < 50 and s > .15 and l < .56 and y > 218,
              'a': lambda h, s, l, x, y: 215 < h < 358 and .12 < l < .95 and s > .05 and not (abs(x) < 52 and 100 < y < 215 and (h > 335 or s > .5)) or (s < .22 and .4 < l < .8 and y > 88)}}
# troca: [matiz, saturação x, luz x, saturação mínima]
QUEM = [('oculos', {}), ('oculos', {'a': (212, 1.1, 1.15, .45), 'p': (23, .56, .74, 0)}), ('moca', {'a': (32, 1.7, 1.15, .4), 'b': (168, 1.1, 1, .3)}),
        ('barba', {'a': (274, 1.2, 1.15, .22), 'c': (18, .8, .6, 0), 'p': (22, .52, .62, 0)}), ('flor', {'o': (110, 1.1, .85, .35), 'a': (44, 2.2, .92, .62), 'c': (342, 1.25, 1.08, .4)})]
G['barba']['p'] = pele
def pinta(im, q, tr):
    p = im.load(); memo = {}
    for y in range(H):
        for x in range(W):
            r, g, b, a = p[x, y]
            if not a: continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255); h *= 360
            for k, (th, ks, kl, mn) in tr.items():
                if G[q][k](h, s, l, x - W // 2, y):
                    p[x, y] = tuple(int(c * 255) for c in colorsys.hls_to_rgb(th / 360, min(.97, l * kl), min(1, max(mn, s * ks)))) + (a,); break
    return im
if __name__ == '__main__':
    for i, (q, tr) in enumerate(QUEM): pinta(recorta(q), q, tr).save(f'imagens/heroi_{i}.png')
