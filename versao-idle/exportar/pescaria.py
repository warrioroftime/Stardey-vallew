"""Peixes e varas da folha do jogador (peixes_folha.jpg): recorta cada figura -> imagens/pescaria.png e dados/pescaria.json.
i_<id> tem 18x18 (mochila); f_<id> tem até 40 pontos e aparece no livro, na pesca e no balão. Os ids seguem a ordem de FOLHA em peixes.js."""
import json, re
from collections import deque
from PIL import Image, ImageChops, ImageFilter
S = Image.open('versao-idle/exportar/peixes_folha.jpg').convert('RGB'); S = S if S.width == 2000 else S.resize((2000, 1125), 1)   # posições medidas em 2000 x 1125
IDS = re.search(r'/\* ordem da folha: (.*?) \*/', open('versao-idle/exportar/peixes.js', encoding='utf8').read(), re.S).group(1).split('|')
LIN = [(196, 284, [429, 531, 633, 737, 838, 939, 1043, 1145, 1243, 1340, 1441, 1545, 1652, 1759, 1877]),
       (372, 470, [434, 554, 673, 794, 915, 1036, 1156, 1276, 1396, 1517, 1636, 1755, 1877]), (552, 654, None), (734, 836, None), (918, 1018, None)]
def recorta(x0, y0, x1, y1, prox=9, S=S):
    """Tudo o que não é papel ligado à borda; guarda a maior mancha e as que encostam nela."""
    im = S.crop((x0, y0, x1, y1)); w, h = im.size; p = im.load()
    fundo = lambda c: c[0] > 222 and c[1] > 205 and c[2] > 170 and c[0] - c[2] < 62 and c[0] >= c[1] >= c[2] - 4
    vis = [[False] * w for _ in range(h)]; f = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    while f:
        x, y = f.popleft()
        if not (0 <= x < w and 0 <= y < h) or vis[y][x] or not fundo(p[x, y]): continue
        vis[y][x] = True; f.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    m = Image.new('L', (w, h)); m.putdata([0 if vis[y][x] else 255 for y in range(h) for x in range(w)])
    cor = {}; n = 0; tam = {}
    q = m.filter(ImageFilter.MaxFilter(prox)); px = q.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] and (x, y) not in cor:
                n += 1; f = deque([(x, y)]); cor[x, y] = n; k = 0
                while f:
                    a, b = f.popleft(); k += 1
                    for d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= d[0] < w and 0 <= d[1] < h and px[d] and d not in cor: cor[d] = n; f.append(d)
                tam[n] = k
    g = max(tam, key=tam.get); m.putdata([v if cor.get((i % w, i // w)) == g else 0 for i, v in enumerate(m.getdata())])
    return limpa(im, m)
def limpa(im, m, n=4):   # come a franja clara que o JPEG deixa em volta do contorno
    p = im.load(); w, h = im.size
    for _ in range(n):
        q = m.load(); fora = [(x, y) for y in range(h) for x in range(w) if q[x, y] and min(p[x, y]) > 128 and (x in (0, w - 1) or y in (0, h - 1) or not (q[x - 1, y] and q[x + 1, y] and q[x, y - 1] and q[x, y + 1]))]
        for c in fora: m.putpixel(c, 0)
    im = im.convert('RGBA'); im.putalpha(m); return im.crop(m.getbbox())
def mini(q, n, cont=False):
    k = min((n - 2 * cont) / q.width, (n - 2 * cont) / q.height, 1); a = q.copy(); r, g, b, al = a.split()
    base = Image.new('RGB', q.size); base.paste(Image.merge('RGB', (r, g, b)), (0, 0), al); t = (max(1, round(q.width * k)), max(1, round(q.height * k)))
    c = base.resize(t, 4); al2 = al.resize(t, 4); px, pa = c.load(), al2.load()
    for y in range(t[1]):
        for x in range(t[0]):   # tira o preto que entrou na média da borda
            if pa[x, y]: px[x, y] = tuple(min(255, int(v * 255 / pa[x, y])) for v in px[x, y])
    c = c.filter(ImageFilter.UnsharpMask(1, 70, 0)); al2 = al2.point(lambda v: 255 if v > 105 else 0); o = Image.new('RGBA', (n, n)); c.putalpha(al2)
    pos = ((n - t[0]) // 2, (n - t[1]) // 2); m = Image.new('L', (n, n)); m.paste(al2, pos); g = m
    if cont:
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): g = ImageChops.lighter(g, ImageChops.offset(m, *d))
        o.paste((42, 20, 26, 255), (0, 0), g)
    o.paste(c, pos, al2); return o
L = {}; i = 0
for y0, y1, xs in LIN:
    xs = xs or LIN[1][2]
    for n, x in enumerate(xs):
        a = (xs[n - 1] + x) // 2 if n else x - 54; b = (xs[n + 1] + x) // 2 if n < len(xs) - 1 else x + 58
        q = recorta(a - 4, y0, b + 4, y1); L['i_' + IDS[i]] = mini(q, 18, True); L['f_' + IDS[i]] = mini(q, 40, True); i += 1
assert i == len(IDS), (i, len(IDS))
VARAS = [(76, 224, 146, 300), (76, 408, 146, 484), (76, 592, 146, 668), (76, 776, 146, 850), (76, 958, 146, 1034)]
def vara(c):   # o fundo da plaquinha é bege: sai por diferença de cor
    im = S.crop(c).convert('RGB'); w, h = im.size; p = im.load(); m = Image.new('L', (w, h))
    for y in range(h):
        for x in range(w):
            r, g, b = p[x, y]
            if not (r > 212 and g > 165 and b > 118 and r - b > 34): m.putpixel((x, y), 255)
    return limpa(im, m, 2)
for n, c in enumerate(VARAS): q = vara(c); L[f'i_vara_{n + 1}'] = mini(q, 18, True); L[f'f_vara_{n + 1}'] = mini(q, 40, True)
# iscas e acessórios (iscas_folha.jpg), na ordem da folha
I2 = Image.open('versao-idle/exportar/iscas_folha.jpg').convert('RGB').resize((2000, 1125), 1)
ISCAS = 'minhoca massapao grilo larvamel besouro massapimenta camaraoisca larvagelo larvatrufa iscaeletrica ovas iscaabissal ac_chumbada ac_boia ac_farpado ac_girador ac_artificial ac_colher'.split()
for n, k in enumerate(ISCAS):
    x = 218 + n % 6 * 312.6; y = (227, 551, 877)[n // 6]; q = recorta(int(x - 128), y, int(x + 128), y + (142 if n < 12 else 134), 5, I2)
    if k in ('besouro', 'iscaeletrica'): q = limpa(q.convert('RGB'), q.getchannel('A'), 14)   # brilho em volta
    L['i_' + k] = mini(q, 18, True); L['f_' + k] = mini(q, 40, True)
if __name__ == '__main__':
    W = 25 * 42; x = y = 1; P = {}; out = Image.new('RGBA', (W, 400)); al = 0
    for k, q in sorted(L.items(), key=lambda a: -a[1].height):
        if x + q.width + 1 > W: x, y, al = 1, y + al + 2, 0
        out.paste(q, (x, y)); P[k] = [x, y, q.width, q.height, 1]; x += q.width + 2; al = max(al, q.height)
    out.crop((0, 0, W, y + al + 1)).save('imagens/pescaria.png'); json.dump(P, open('dados/pescaria.json', 'w')); print(i, 'peixes')
