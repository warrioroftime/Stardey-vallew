"""Cenas da história (imagens/cena_*.png, 640x360) e desenhos do Girassol de Ouro, da Aurora e dos ícones -> imagens/historia.png e dados/historia.json."""
import json, math, random, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
import retratos
FG = json.load(open('dados/figuras.json')); FI = Image.open('imagens/figuras.png').convert('RGBA'); GG = json.load(open('dados/gente.json')); GI = Image.open('imagens/gente.png').convert('RGBA')
def h(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def fig(k):
    D, I = (GG, GI) if k in GG else (FG, FI); x, y, w, a = D[k][:4]; return I.crop((x, y, x + w, y + a))
# as folhas e pétalas são as mesmas do letreiro da abertura
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'abertura.py'), encoding='utf8').read()
_f = _s[_s.index('def pt('):_s.index('def texto(')]
def flor(w, a, desenha):
    q = Image.new('RGBA', (w, a)); ns = dict(LW=w, LH=a, p=q.load(), h=h, math=math); exec(_f, ns); desenha(ns); return q
def contorno(q, c='#2a0f18'):
    o = q.copy(); a = q.split()[3].point(lambda v: 255 if v else 0); g = a
    for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): g = ImageChops.lighter(g, ImageChops.offset(a, *d))
    o = Image.new('RGBA', q.size); o.paste(h(c) + (255,), (0, 0), g); o.alpha_composite(q); return o
def ouro(ns):   # planta inteira: caule grosso, folhas e a flor enorme
    for y in range(44, 108):
        x = 36 + math.sin(y * .05) * 2.5
        for i, c in enumerate(('#a4e858', '#5cc040', '#349438', '#1c6434')): ns['pt'](x - 2 + i, y, c)
    for y, an, n, l in ((92, .15, 26, 6), (90, math.pi - .15, 26, 6), (72, -.35, 22, 5), (76, math.pi + .35, 22, 5)): ns['folha'](36 + math.sin(y * .05) * 2.5, y, an, n, l)
    ns['girassol'](36, 34, 31, .1)
def semente(ns):
    ns['disco'](9, 10, 4.5, 6.5, ('#fffbd0', '#ffe04c', '#f0a820', '#b4641c')); [ns['pt'](9 + i, 6 + j, '#b4641c') for i, j in ((-1, 1), (0, 0), (1, 1), (0, 4))]
def petala(ns): ns['folha'](3, 14, -.8, 15, 3.6, ('#fffbd0', '#ffe04c', '#f8b020', '#d07818'))
def icone(ns):
    ns['girassol'](8.5, 8.5, 8, .2)
L = {'girassol_ouro': contorno(flor(74, 110, ouro)), 'i_semente_ouro': contorno(flor(18, 18, semente)), 'i_petala': contorno(flor(18, 18, petala)), 'i_girassol': contorno(flor(18, 18, icone)), 'banco_aurora': fig('banco')}
# Aurora: retrato com cabelo prateado e capa dourada
def aurora():
    q = fig('r_vceu').resize((retratos.W, retratos.H), 0).convert('RGBA')
    q = retratos.pinta(q, 'flor', {'o': (36, 1.3, .9, .5), 'a': (40, .3, 1.08, 0), 'c': (44, 1.9, 1.35, .55)}); return q.resize((90, 90), 0)
L['r_aurora'] = aurora()

def brilho(im, x, y, r, cor, f=1.0):   # halo em degraus, somado à cena
    m = Image.new('RGB', im.size); d = ImageDraw.Draw(m); c = h(cor)
    for i in range(12, 0, -1): k = f * (1 - i / 13) ** 1.6; d.ellipse((x - r * i / 12, y - r * i / 12 * .8, x + r * i / 12, y + r * i / 12 * .8), tuple(int(v * k) for v in c))
    return ImageChops.add(im.convert('RGB'), m).convert('RGBA')
def tinta(im, cor, f=1.0): return Image.blend(im.convert('RGB'), ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, h(cor))), f).convert('RGBA')
def poe(im, k, x, y, e=1, vira=False):
    q = L[k] if k in L else fig(k); q = q.resize((q.width * e, q.height * e), 0); q = q.transpose(0) if vira else q; im.alpha_composite(q, (max(0, int(x - q.width / 2)), max(0, int(y - q.height)))) if x - q.width / 2 >= 0 and y >= q.height else im.paste(q, (int(x - q.width / 2), int(y - q.height)), q)
def paisagem(est, dx=160):
    im = Image.open('imagens/abertura_ceu.png').convert('RGBA'); im.alpha_composite(Image.open(f'imagens/abertura_morros_{est}.png').convert('RGBA')); return im.crop((dx, 90, dx + 640, 450))
def chao(im, y0, c=('#6cc83c', '#58b430', '#94e050'), sem=1):
    d = ImageDraw.Draw(im); r = random.Random(sem); d.rectangle((0, y0, 640, 360), h(c[0]))
    for x in range(0, 640, 3): d.line((x, y0 - r.randint(0, 4), x, y0), h(c[2]))
    for _ in range(420):
        x, y = r.randrange(640), r.randrange(y0 + 4, 360); d.line((x, y, x + r.randint(2, 6), y), h(c[1 if r.random() < .6 else 2]))
def praca(im):
    d = ImageDraw.Draw(im); r = random.Random(2)
    for j, y in enumerate(range(262, 360, 14)):
        m = 210 + j * 14; x = 320 - m
        d.rectangle((x - 3, y, 320 + m + 3, y + 14), h('#6c5c58'))
        while x < 320 + m:
            w = r.randint(20, 34); d.rounded_rectangle((x, y, min(x + w, 320 + m), y + 12), 3, h(r.choice(('#d8ccc0', '#ccbeb0', '#e4dace')))); d.line((x + 3, y + 1, min(x + w, 320 + m) - 3, y + 1), h('#f4ece0')); x += w + 2
def vila(est=0):
    im = paisagem(est); chao(im, 226)
    for k, x, y in (('casa_lia', 60, 246), ('padaria', 170, 252), ('centro', 320, 244), ('taberna', 474, 252), ('casa_iris', 580, 246)): poe(im, k, x, y)
    for k, x, y in ((f'arvore_{est}_1', 116, 256), (f'arvore_{est}_0', 246, 250), (f'arvore_{est}_5', 402, 250), (f'arvore_{est}_2', 528, 256), (f'arvore_{est}_3', 10, 262), (f'arvore_{est}_7', 634, 262)): poe(im, k, x, y)
    praca(im); return im
def noite(im, f=.86): return tinta(im, '#3c4490', f)
def estrelas(im, sem=3, ate=110):
    d = ImageDraw.Draw(im); r = random.Random(sem)
    for _ in range(120): x, y = r.randrange(640), r.randrange(ate); d.point((x, y), h('#fff8dc')); r.random() < .15 and d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], h('#a8b8f0'))
gente = ['zulmira', 'tiao', 'lia', 'bento', 'ceu', 'otto', 'dora', 'anselmo', 'iris', 'teo', 'rosa', 'juca', 'nina', 'dirceu', 'malu', 'davi', 'caio', 'jade']
def multidao(im, vira=False):
    l = [(100 + i * 25 + (45 if i > 8 else 0) - 5, 318 + (i * 7 % 3) * 9) for i in range(18)]
    for (x, y), g in sorted(zip(l, gente), key=lambda a: a[0][1]): poe(im, f'g_v{g}_f0', x if x < 285 or x > 355 else x + 80, y)
def cenas():
    a = vila(0); a = tinta(a, '#fcd8a8', .5); a = brilho(a, 320, 196, 190, '#e0b040', .8); poe(a, 'girassol_ouro', 320, 318, 1); a = brilho(a, 320, 242, 60, '#806020', .7)
    for g, x, y in (('zulmira', 236, 324), ('nina', 262, 338), ('juca', 398, 330), ('malu', 424, 318)): poe(a, f'g_v{g}_f0', x, y)
    yield a
    b = vila(2); b = noite(b, .95); estrelas(b); d = ImageDraw.Draw(b); r = random.Random(8)   # noite do tremor: rachaduras, poeira e a praça vazia
    for x0 in (250, 330, 400):
        x, y = x0, 268
        while y < 356: nx, ny = x + r.randint(-14, 14), y + r.randint(8, 14); d.line((x, y, nx, ny), h('#0c0818'), 4); d.line((x + 2, y, nx + 2, ny), h('#6c70b0')); x, y = nx, ny
    d.ellipse((288, 296, 352, 316), h('#120c1c')); d.ellipse((294, 298, 346, 313), h('#241830'))
    for _ in range(60): x, y = r.randrange(640), r.randrange(120, 340); d.rectangle((x, y, x + r.randint(1, 3), y + r.randint(1, 3)), h('#8088c0'))
    for k in range(5): d.line((292 + k * 13, 292 - (k % 2) * 4, 296 + k * 13, 288 - (k % 2) * 3), h('#f8c840'), 2)
    yield brilho(b, 320, 306, 50, '#604010', .8)
    c = paisagem(0, 60); chao(c, 236); poe(c, 'casa', 170, 296, 1)   # a carta: fim de tarde na fazenda
    for k, x, y in (('arvore_0_1', 60, 280), ('arvore_0_0', 262, 276), ('arvore_0_2', 600, 300), ('correio', 330, 306), ('cerca_h', 392, 300), ('cerca_h', 408, 300), ('cerca_h', 424, 300), ('cerca_h', 440, 300), ('cerca_h', 456, 300), ('arbusto_0_1', 500, 318)): poe(c, k, x, y)
    c = tinta(c, '#ffb890', .75); c = brilho(c, 530, 206, 170, '#d08040', .7); q = Image.new('RGBA', (170, 118)); d = ImageDraw.Draw(q)
    d.rectangle((4, 6, 169, 117), h('#5a2a12') + (120,)); d.rectangle((0, 0, 164, 111), h('#5a2a12')); d.rectangle((2, 2, 162, 109), h('#fff0c8')); d.rectangle((2, 104, 162, 109), h('#ecd09c'))
    for i in range(7): d.line((16, 20 + i * 11, 16 + (130 if i < 6 else 60) - i * 13 % 20, 20 + i * 11), h('#a87c54'), 2)
    c.alpha_composite(q.rotate(4, 0, True), (400, 60)); i = L['i_girassol'].resize((36, 36), 0); c.alpha_composite(i, (520, 140)); yield c
    def festa(f):
        e = vila(0); e = noite(e, .8); estrelas(e)
        for x in range(60, 600, 24): d = ImageDraw.Draw(e); y = 130 + int(math.sin(x * .03) * 8); d.line((x, y, x + 24, 130 + int(math.sin((x + 24) * .03) * 8)), h('#241830')); d.ellipse((x - 2, y, x + 3, y + 6), h(('#ffd84c', '#ff8c5c', '#8ce4f4')[x // 24 % 3]))
        return e
    e = festa(0); multidao(e); d = ImageDraw.Draw(e); d.ellipse((290, 316, 350, 334), h('#3a2014')); d.ellipse((294, 317, 346, 331), h('#6c4024'))
    e = tinta(e, '#c0c4f0', .5); e = brilho(e, 320, 320, 90, '#f0b040', .9)
    for k, x in enumerate((300, 320, 340)): poe(e, 'i_petala', x, 322 - k % 2 * 6)
    yield e
    f = festa(1); f = brilho(f, 320, 180, 330, '#d89830', 1); multidao(f); poe(f, 'girassol_ouro', 320, 348, 2); poe(f, 'banco', 244, 344); poe(f, 'banco', 396, 344); f = brilho(f, 320, 196, 110, '#806020', .6); d = ImageDraw.Draw(f); r = random.Random(4)
    for _ in range(90): x, y = r.randrange(640), r.randrange(330); d.rectangle((x, y, x + 1, y + 1), h(r.choice(('#fff0a0', '#ffd84c', '#ffffff'))))
    yield f
if __name__ == '__main__':
    x = 1; P = {}; al = max(q.height for q in L.values()); out = Image.new('RGBA', (sum(q.width + 2 for q in L.values()) + 1, al + 2))
    for k, q in L.items(): out.paste(q, (x, 1)); P[k] = [x, 1, q.width, q.height, 1]; x += q.width + 2
    out.save('imagens/historia.png'); json.dump(P, open('dados/historia.json', 'w'))
    for i, q in enumerate(cenas()): q.convert('RGB').save(f'imagens/cena_{i}.png')
