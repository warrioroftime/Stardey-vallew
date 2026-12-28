"""Mapa ilustrado (tecla M e quadrinho do canto): terreno limpo e contornado, 2 px por célula da grade -> imagens/mapa_*.png;
casas, árvores e obras em miniatura -> imagens/mapa_icones.png e dados/mapa_icones.json. Rodar na pasta do projeto."""
import json, math, random
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops, ImageDraw, ImageFilter
CH = json.load(open('dados/chao.json')); FG = json.load(open('dados/figuras.json')); FI = Image.open('imagens/figuras.png').convert('RGBA')
def h(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def cresce(m, n): return m.filter(ImageFilter.MaxFilter(n))
def encolhe(m, n): return m.filter(ImageFilter.MinFilter(n))
menos = ImageChops.subtract
def mascara(g, tipos):   # recorte de um tipo de chão, com as bordas arredondadas
    m = Image.new('L', (len(g[0]), len(g))); m.putdata([255 if c in tipos else 0 for l in g for c in l])
    m = m.resize((m.width * 4, m.height * 4), 0).filter(ImageFilter.GaussianBlur(5)).resize((m.width * 2, m.height * 2), 2); return m.point(lambda v: 255 if v > 127 else 0)
def manchas(t, passo, corte, sem):
    r = random.Random(sem); w, a = t[0] // passo + 2, t[1] // passo + 2; n = Image.new('L', (w, a)); n.putdata([r.randint(0, 255) for _ in range(w * a)])
    return n.resize((w * passo, a * passo), 3).crop((0, 0, *t)).point(lambda v: 255 if v > corte else 0)
def meio_tom(a, b): return tuple((p + q * 2) // 3 for p, q in zip(a, b))
def desce(m, n):   # m empurrada n pontos para baixo
    o = Image.new('L', m.size); o.paste(m, (0, n)); return o
def sobe(m, n): return desce(m, -n)

#        grama claro, base, escuro, tufo | copa luz, base, sombra, contorno
EST = [('#a4dc50', '#86cc40', '#70b838', '#5a9c30', '#8cd848', '#54ac3c', '#348434', '#1c4c2c'), ('#94d048', '#74bc3c', '#5ea634', '#4a8c2c', '#74c440', '#3c9438', '#246c30', '#143c24'),
       ('#ecc85c', '#dcac48', '#c8923c', '#a87430', '#f8b440', '#e07c2c', '#b04c24', '#5c2418'), ('#ffffff', '#e8f0fa', '#d0dff0', '#a8c0dc', '#ffffff', '#d4e4f4', '#94b0d0', '#40587c')]
AGUA = ('#e4fcff', '#7cd4f4', '#48acec', '#3490dc')
def fora(k, e):
    g = CH[k]; t = (len(g[0]) * 2, len(g) * 2); r = random.Random(9); cl, ba, es, tu, *copa = map(h, EST[e]); cl, es = meio_tom(cl, ba), meio_tom(es, ba)
    im = Image.new('RGB', t, ba); d = ImageDraw.Draw(im)
    im.paste(es, (0, 0), manchas(t, 46, 150, 3)); im.paste(cl, (0, 0), manchas(t, 38, 176, 5))
    par, agua, terra, pedra = mascara(g, '4'), mascara(g, '2'), mascara(g, '1'), mascara(g, '3')
    livre = ImageChops.lighter(ImageChops.lighter(par, agua), ImageChops.lighter(terra, pedra)); livre = cresce(livre, 9).load()
    for _ in range(t[0] * t[1] // 420):
        x, y = r.randrange(4, t[0] - 4), r.randrange(4, t[1] - 4)
        if livre[x, y]: continue
        if r.random() < .13 and e < 3:
            c = h(r.choice(['#fff4f8', '#f880b0', '#ffe04c', '#b48cf4'] if e != 2 else ['#f06030', '#fff0a0'])); d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], c); d.point((x, y), h('#f8b830'))
        else: d.line([(x - 2, y - 2), (x - 1, y)], tu); d.line([(x + 2, y - 2), (x + 1, y)], tu); d.point([(x, y - 1), (x, y)], tu)
    # areia da praia e do parquinho
    areia = mascara(g, '6'); a, b, c, o = map(h, ('#ffeebc', '#f8dc9c', '#e8c07c', '#a87c48') if e < 3 else ('#ffffff', '#f0ece4', '#d8d0c8', '#948c8c')); im.paste(o, (0, 0), menos(cresce(areia, 5), agua)); im.paste(b, (0, 0), areia); im.paste(c, (0, 0), menos(areia, sobe(areia, 2)))
    im.paste(a, (0, 0), ImageChops.darker(encolhe(areia, 5), manchas(t, 30, 150, 12))); px = encolhe(areia, 7).load()
    for _ in range(t[0] * t[1] // 120):
        x, y = r.randrange(t[0] - 4), r.randrange(t[1])
        if px[x, y]: d.line([(x, y), (x + r.randint(1, 3), y)], c if r.random() < .5 else a)
    # estradas e praça
    for m, cs, pav in ((terra, ('#fce4a0', '#ecc47c', '#d8a45c', '#8c5c30') if e < 3 else ('#fff8ec', '#ecdcc4', '#d0b898', '#8c7460'), 0), (pedra, ('#f8f0e4', '#d8ccc0', '#b4a49c', '#5c4c54') if e < 3 else ('#ffffff', '#e0e4ee', '#b8c0d0', '#5c6478'), 1)):
        a, b, c, o = map(h, cs); im.paste(o, (0, 0), cresce(m, 5)); im.paste(c, (0, 0), m); im.paste(b, (0, 0), ImageChops.darker(m, sobe(m, 2)))
        im.paste(a, (0, 0), menos(m, desce(m, 1)))
        den = encolhe(m, 5)
        if pav:   # pedras em fiadas
            p = Image.new('L', t); q = ImageDraw.Draw(p); luz = Image.new('L', t); u = ImageDraw.Draw(luz)
            for y in range(0, t[1], 7):
                q.line([(0, y), (t[0], y)], 255); u.line([(0, y + 1), (t[0], y + 1)], 255); x = (y // 7 % 2) * 5
                while x < t[0]: q.line([(x, y), (x, y + 6)], 255); x += r.choice((8, 10, 12))
            im.paste(a, (0, 0), ImageChops.darker(luz, den)); im.paste(c, (0, 0), ImageChops.darker(p, den))
        else:
            px = den.load()
            for _ in range(t[0] * t[1] // 160):
                x, y = r.randrange(t[0] - 3), r.randrange(t[1])
                if px[x, y]: d.line([(x, y), (x + r.randint(0, 2), y)], a if r.random() < .5 else c)
    # água: barranco, espuma na margem, fundo mais escuro e ondas
    luz, raso, meio, fundo = map(h, AGUA); terreo = Image.new('L', t, 255)
    if k == 'vila': terreo.paste(0, (0, 66 * 8, *t)); im.paste(h('#dcb070'), (0, 0), menos(cresce(agua, 9), terreo))
    for cc, n in (('#6c4828', 7), ('#b88448', 5), ('#3c5c94', 3)): im.paste(h(cc), (0, 0), ImageChops.darker(cresce(agua, n), terreo))
    im.paste(luz, (0, 0), agua); im.paste(raso, (0, 0), encolhe(agua, 5)); im.paste(meio, (0, 0), encolhe(agua, 9)); im.paste(fundo, (0, 0), ImageChops.darker(encolhe(agua, 15), manchas(t, 22, 118, 8))); im.paste(h('#2c6cb4'), (0, 0), menos(agua, desce(agua, 3)))
    px = encolhe(agua, 15).load()
    for _ in range(t[0] * t[1] // 380):
        x, y = r.randrange(4, t[0] - 8), r.randrange(4, t[1] - 4)
        if px[x, y] and px[x + 6, y]: d.line([(x, y), (x + 2, y)], luz); d.line([(x + 3, y + 1), (x + 5, y + 1)], luz)
    # barranco de pedra ao norte e bosque em volta
    im.paste(copa[2], (0, 0), par); face = ImageChops.darker(par, menos(Image.new('L', t, 255), sobe(par, 15))); face.paste(0, (0, t[1] - 24, *t))
    im.paste(h('#4c2c28'), (0, 0), menos(cresce(face, 3), Image.new('L', t))); im.paste(h('#a87854'), (0, 0), face); px = face.load()
    for y in range(t[1]):
        for x in range(t[0]):
            if px[x, y]:
                l = (x + (y // 5 % 2) * 4) % 8; n = y % 5
                if l == 0 or n == 0: d.point((x, y), h('#6c4438'))
                elif n == 1: d.point((x, y), h('#d4a878'))
    im.paste(h('#3c2424'), (0, 0), menos(desce(face, 2), par))
    pp = encolhe(menos(par, cresce(face, 3)), 3).load(); L = []
    for y in range(-4, t[1] + 12, 9):
        for x in range(-4, t[0] + 8, 12): L.append((x + (y // 9 % 2) * 6 + r.randint(-2, 2), y + r.randint(-2, 2)))
    for x, y in L:
        if pp[min(t[0] - 1, max(0, x)), min(t[1] - 1, max(0, y))]:
            i = arvore(('pinho' if (x * 7 + y) % 5 == 0 else 'bola'), copa, r.randint(0, 2)); im.paste(i, (x - i.width // 2, y - i.height + 6), i)
    im.save(f'imagens/mapa_{k}_{e}.png')

def contorno(q, c):
    o = Image.new('RGBA', (q.width + 2, q.height + 2)); a = Image.new('L', o.size); a.paste(q.split()[3].point(lambda v: 255 if v > 110 else 0), (1, 1))
    g = a.copy()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): g = ImageChops.lighter(g, ImageChops.offset(a, dx, dy))
    o.paste(c + (255,), (0, 0), g); q2 = q.copy(); q2.putalpha(q.split()[3].point(lambda v: 255 if v > 110 else 0)); o.alpha_composite(q2, (1, 1)); return o
def arvore(tipo, c, v=0, fruta=None):   # copa em bolas com luz de cima à esquerda, ou pinheiro em camadas
    luz, ba, so, li = c; q = Image.new('RGBA', (22, 26)); d = ImageDraw.Draw(q)
    if tipo == 'pinho':
        d.rectangle((10, 21, 12, 24), h('#6c4024'))
        for y0, w in ((13, 8), (8, 7), (3, 5)):
            d.polygon([(11, y0 - 4), (11 - w, y0 + 8), (11 + w, y0 + 8)], so); d.polygon([(11, y0 - 4), (11 - w + 1, y0 + 6), (12, y0 + 6)], ba); d.line([(10, y0 - 1), (11 - w + 2, y0 + 5)], luz)
    elif tipo == 'seca':
        t, n = h('#7c5844'), h('#ffffff'); d.rectangle((10, 12, 12, 24), t)
        for a in ((11, 14, 4, 6), (11, 14, 18, 6), (11, 12, 11, 3), (7, 9, 3, 11), (15, 9, 19, 11), (11, 9, 7, 3), (11, 9, 15, 3)): d.line(a, t, 2); d.line((a[0], a[1] - 1, a[2], a[3] - 1), n)
    else:
        d.rectangle((9, 17, 12, 24), h('#7c4c2c')); d.line((9, 17, 9, 24), h('#b07844')); bs = (((11, 12, 7), (6, 12, 5), (16, 12, 5), (11, 7, 6)), ((11, 11, 8), (6, 13, 4), (15, 8, 5)), ((10, 10, 7), (15, 12, 5), (6, 13, 4)))[v % 3]
        for k, f, cc in ((0, 1, so), (-1, .8, ba), (-2, .46, luz)):
            for x, y, r in bs: R = r * f; d.ellipse((x + k - R, y + k - R, x + k + R, y + k + R), cc)
        for x, y in ((8, 14), (13, 13), (16, 10), (11, 16)): d.point([(x, y), (x + 1, y)], so)
        if fruta:
            for x, y in ((6, 10), (11, 7), (15, 12), (10, 14)): d.rectangle((x, y, x + 1, y + 1), h(fruta))
    q = contorno(q, li); return q.crop(q.getbbox())

def mina(t_, v):
    cs = [('#3c2820', '#543a2c', '#241612', '#d8a870', '#c08c58', '#a87448', '#8c5c3c', '#f4d8a0'), ('#1c3c6c', '#2c548c', '#102444', '#d0ecf8', '#a8d0ec', '#8cb8dc', '#5088bc', '#ffffff'),
          ('#401c24', '#5c2c30', '#260e18', '#b48474', '#98685c', '#845448', '#743c38', '#ffb048'), ('#34205c', '#4c3480', '#1e103c', '#d0b8f4', '#b094e0', '#9878cc', '#6c4ca8', '#f4dcff')][t_]
    pa, pl, ps, cl, ba, es, fa, bo = map(h, cs); cl, es = meio_tom(cl, ba), meio_tom(es, ba); g = CH['mina%d' % v]; ch = mascara(g, '5'); t = ch.size; r = random.Random(v); im = Image.new('RGB', t, pa); d = ImageDraw.Draw(im)
    for y in range(-4, t[1] + 6, 11):   # rocha maciça em blocos
        for x in range(-6, t[0] + 8, 17):
            a, b = x + (y // 11 % 2) * 8 + r.randint(-2, 2), y + r.randint(-1, 1); w = r.randint(12, 16); d.rounded_rectangle((a, b, a + w, b + 9), 3, pl if r.random() < .35 else pa, ps); d.line((a + 3, b + 1, a + w - 4, b + 1), pl)
    im.paste(ps, (0, 0), ImageChops.darker(cresce(cresce(ch, 9), 7), manchas(t, 4, 100, 4))); face = menos(sobe(ch, 13), ch); im.paste(bo, (0, 0), cresce(ImageChops.lighter(ch, face), 5)); im.paste(ps, (0, 0), cresce(ImageChops.lighter(ch, face), 3))
    im.paste(fa, (0, 0), face); px = face.load(); e2 = tuple(int(c * .66) for c in fa); l2 = tuple(min(255, int(c * 1.35)) for c in fa)
    for y in range(t[1]):
        for x in range(t[0]):
            if px[x, y]:
                if (x + (y // 6 % 2) * 5) % 10 == 0 or y % 6 == 0: d.point((x, y), e2)
                elif y % 6 == 1: d.point((x, y), l2)
    im.paste(ba, (0, 0), ch); im.paste(es, (0, 0), ImageChops.darker(ch, manchas(t, 34, 150, v + 3))); im.paste(cl, (0, 0), ImageChops.darker(ch, manchas(t, 28, 180, v + 7))); im.paste(e2, (0, 0), menos(ch, desce(ch, 3)))
    px = encolhe(ch, 11).load()
    for _ in range(t[0] * t[1] // 330):
        x, y = r.randrange(t[0] - 4), r.randrange(t[1] - 3)
        if px[x, y]: d.line([(x, y), (x + r.randint(1, 3), y)], bo if t_ == 2 and r.random() < .5 else cl); d.line([(x, y + 1), (x + 2, y + 1)], es)
    im.save(f'imagens/mapa_mina_{t_}_{v}.png')

def predio(k, f):
    x, y, w, a = FG[k][:4]; q = FI.crop((x, y, x + w, y + a)); q = q.resize((max(1, round(w * f)), max(1, round(a * f))), 1)
    r, g, b, al = q.split(); c = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(1, 90, 0)); c.putalpha(al); return contorno(c, h('#34181c'))
if __name__ == '__main__':
    with ThreadPoolExecutor(4) as p:
        for f in [p.submit(fora, k, e) for k in ('fazenda', 'vila') for e in range(4)] + [p.submit(mina, t, v) for t in range(4) for v in range(4)]: f.result()
    I = {}
    casas = ['supermercado', 'bar', 'casa_pesca', 'floricultura', 'casa_sol', 'casa_ipe', 'casa_mar', 'casa_duna', 'casa', 'centro', 'centro_novo', 'escola', 'casa_lia', 'casa_otto', 'casa_anselmo', 'casa_iris', 'museu', 'casa_bento', 'armazem', 'padaria', 'taberna', 'ferraria', 'agro', 'clinica', 'casa_ceu', 'casa_zulmira', 'marcenaria', 'peixaria', 'casa_tiao',
             'galinheiro', 'estabulo', 'oficina', 'apiario', 'estufa', 'silo', 'entrada', 'moinho_0', 'fogao', 'poco', 'fonte_0', 'espantalho'] + [f'barraca_{i}' for i in range(4)]
    for k in casas:
        for n in (k, k + '_neve'):
            if n in FG: I[n] = predio(n, .66)
    for k in ('ponte', 'pier', 'lote', 'cerca_h', 'cerca_v'):
        for n in (k, k + '_neve'):
            if n in FG: I[n] = predio(n, .5)
    rosa = tuple(map(h, ('#ffc0e4', '#f07cc0', '#c04c98', '#6c2454'))); verdes = [('#a8e450', '#64b83c', '#3c8c34', '#1c4c28'), ('#8cd454', '#4ca44c', '#2c7840', '#143c2c'), ('#c0e050', '#84b434', '#548828', '#2c4818')]
    outono = [('#ffb454', '#ec742c', '#b44424', '#5c2018'), ('#ffdc5c', '#eca42c', '#bc6c20', '#643414'), ('#f88058', '#d44034', '#982830', '#501420')]
    pinho = [('#6cb468', '#348454', '#205c44', '#0c3028')] * 3 + [('#ffffff', '#a4c8dc', '#48788c', '#20405c')]; H = lambda c: tuple(map(h, c))
    for e in range(4):
        for v in range(9):
            I[f'arvore_{e}_{v}'] = arvore('pinho', H(pinho[e]), v) if v == 4 else arvore('seca', H(EST[3][4:])) if e == 3 else arvore('bola', rosa if e == 0 and v in (0, 5) else H((outono if e == 2 else verdes)[v % 3]), v)
        for v in range(1, 5): I[f'frutifera_{e}_{v}'] = arvore('seca', H(EST[3][4:])) if e == 3 else arvore('bola', H(verdes[v % 3]), v, ['#ffffff', '#ffa030', '#f04038'][e])
        for v in range(5):
            i = arvore('bola', H(EST[e][4:]), v); i = i.crop((0, 0, i.width, 15)).resize((9, 7), 1); I[f'arbusto_{e}_{v}'] = contorno(i, h(EST[e][7]))
    x = y = al = 0; P = {}; out = Image.new('RGBA', (640, 1200))
    for k, q in sorted(I.items(), key=lambda a: -a[1].height):
        if x + q.width > 640: x, y, al = 0, y + al + 1, 0
        out.paste(q, (x, y)); P[k] = [x, y, q.width, q.height]; x += q.width + 1; al = max(al, q.height)
    out.crop((0, 0, 640, y + al)).save('imagens/mapa_icones.png'); json.dump(P, open('dados/mapa_icones.json', 'w')); print(len(P), 'miniaturas', y + al)
