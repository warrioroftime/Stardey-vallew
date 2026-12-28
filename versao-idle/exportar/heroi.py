"""Desenho de todas as pessoas (os cinco personagens do jogador e os moradores): quadro(id, direção, n), 24x36. Cabeças desenhadas pixel a pixel em CAB; corpo, braços e pernas montados por cima. Usado por gente.py."""
import colorsys, math
from PIL import Image
def rampa(c):
    r, g, b = (int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)); h, l, s = colorsys.rgb_to_hls(r, g, b)
    def t(dh, kl, ks):
        alvo = .72 if kl < 1 else .13; d = ((alvo - h + .5) % 1) - .5; H = h + max(-dh, min(dh, d)); L = l * kl if kl <= 1 else l + (1 - l) * (kl - 1)
        return tuple(int(v * 255) for v in colorsys.hls_to_rgb(H % 1, min(.97, L), min(1, s * ks))) + (255,)
    return [t(.07, .34, .8), t(.05, .55, .95), t(.03, .78, 1), t(0, 1, 1), t(.02, 1.26, 1), t(.03, 1.55, .95)]
PELE = {'t0': '#f4c090', 't1': '#d08a50', 't2': '#fac8a0', 't3': '#b06c3c', 't4': '#fcd4b0'}
H = {'t0': dict(cab='#46291f', olho='#5a3418', roupa='#a05c2c', dentro='#f8f0dc', calca='#4a6494', bota='#6a3a1c'),
     't1': dict(cab='#2e2a3c', olho='#2c5ca8', roupa='#2f6cc0', dentro='#fce8c0', calca='#5c5c6c', bota='#34344c'),
     't2': dict(cab='#d85a24', olho='#3a8a4c', roupa='#fcf0d0', dentro='#2f9c88', calca='#2f9c88', bota='#8a4a24'),
     't3': dict(cab='#4c2c1c', olho='#40281c', roupa='#7c50b8', dentro='#7c50b8', calca='#3c3a50', bota='#5c3820'),
     't4': dict(cab='#f8cc48', olho='#4c8c3c', roupa='#b83468', dentro='#fcf0d8', calca='#5c9444', bota='#7c3c3c')}
TIPO = {'t0': 'ocu', 't1': 'ocu', 't2': 'moca', 't3': 'barba', 't4': 'flor'}
H['t0'].update(lente='#8ce4f4', arm='#c8902c'); H['t1'].update(lente='#ffb83c', arm='#c4ccd8'); H['t2'].update(chapeu='#d0903c'); H['t3'].update(chapeu='#6c40b0', pompom='#f8f0e0'); H['t4'].update(flores='#ff7cb0 #ffffff #ff5c74 #fff0a0')
# moradores, com as cores do retrato: tipo pele cabelo olho roupa dentro calça bota chapéu(ou lente,aro ou flores) | extras
CLARA, ROSA, MEL, MORENA, ESCURA, NEGRA = '#fcd0a8', '#fcd8bc', '#eeb47c', '#d89458', '#c07840', '#a8622f'
for l in f"""vzulmira moca {MORENA} #d4d8e0 #6a4a3a #fbf0d8 #6c5490 #6c5490 #5c4038 #d8483c avental=#ffffff
vtiao barba {MORENA} #46281c #40281c #3c8090 #3c8090 #3c4454 #2c2c38 #3c8090
vlia moca {CLARA} #b4542c #4c8c4c #fbf0d8 #4c78a8 #4c78a8 #7c4828 #7cac4c
vbento barba {ESCURA} #2c201c #30201c #8c5444 #8c5444 #38323c #241c20 #84503f avental=#6c4028
vceu flor {ROSA} #dcb8dc #8464a8 #a8683c #fcf0d8 #7ca050 #6c4430 #ffffff,#ffe8a0,#ffffff,#ffd0e0
votto barba {CLARA} #84482c #5c4028 #d0a030 #d0a030 #80583c #5c3820 #d0a030
vdora moca {CLARA} #5c2438 #3c6ca8 #fbf0d8 #7c4470 #7c4470 #4c2c34 #3c74c0 avental=#f8e4b0
vanselmo barba {MEL} #c4c4c8 #5c5048 #8c7054 #8c7054 #5c5c6c #3c3438 #84705c cachecol=#b03c38
viris flor {MORENA} #3454b4 #3c5cb8 #6cbce0 #ffffff #f4f8ff #4c78b0 #ffffff,#fff0a0,#ffffff,#c0e4ff
vteo ocu {CLARA} #a0582c #8c7020 #e0b430 #fcf4dc #5c6c94 #9c5428 #fce89c,#b88c24
vrosa moca {MORENA} #6c3820 #54381c #fbf0d8 #448460 #448460 #4c2c20 #8c5c3c
vjuca barba {CLARA} #e89c38 #5c7830 #5ca43c #5ca43c #c08c50 #8c5428 #5cac3c
vnina flor {ROSA} #a04c2c #744830 #8458c8 #fcf4dc #6c8c48 #4c3480 #ffffff,#ffc0d8,#ffffff,#fff0a0
vdirceu barba {MEL} #9c9ca4 #4c4c5c #9c2c40 #9c2c40 #6c6c78 #34303c #8c2438 cachecol=#e0b040
vmalu ocu {MEL} #cc3888 #b02c70 #c42c60 #fcf0dc #585c74 #742c4c #fce4a8,#d8a040 bolsa=#a86c38
vdavi barba {CLARA} #f4b030 #4878a8 #5cacdc #5cacdc #c89040 #94602c #64b0e4 avental=#ffffff
vcaio ocu {MORENA} #b04c30 #288c64 #207c54 #fcf0dc #54505c #483840 #a8f0c8,#2c9068
vjade flor {ESCURA} #30b49c #289080 #d85c48 #fcf0d8 #7ca050 #9c3c34 #ffffff,#fff0a0,#ffffff,#ffc0b0
vmarta moca {CLARA} #7c2c20 #4c8450 #fbf0d8 #b09c6c #b09c6c #5c2820 #3ca868 avental=#58b46c
vivo barba {CLARA} #7c4c2c #5c4028 #2c9c50 #2c9c50 #6c4c38 #4c3020 #34a054
vnando barba {ESCURA} #241c20 #2c1c1c #a8387c #a8387c #342c3c #241c24 #a03878 avental=#38303c
vbela flor {ROSA} #e83850 #c02c44 #8438b4 #fcf0e4 #6c9444 #5c2478 #ffffff,#ffd0e0,#ffffff,#fff0a0 avental=#ffffff
vgil ocu {ESCURA} #382c2c #3c84c0 #2470a8 #fcf4e4 #54586c #2c3850 #d8f0fc,#3c84c0
vsonia moca {MEL} #c0c8d8 #4c78a0 #fbf0d8 #a89870 #a89870 #5c5458 #2c7cac
vflora flor {ROSA} #f8dc80 #a88430 #d84888 #fcf0dc #6cac4c #94305c #ffffff,#ffb0d0,#ffffff,#ffe060
vraul ocu {ESCURA} #d0a43c #a83028 #d82c2c #fcf4e4 #4c5470 #8c2424 #fce0a0,#c83028
vtais flor {NEGRA} #3c2824 #54301c #2cac74 #fcf0dc #6c9448 #24684c #ffffff,#ffe0a0,#ffffff,#ffb0b0
velias barba {MORENA} #8c8890 #44404c #44406c #44406c #7c7884 #3c3444 #403c68 cachecol=#d87838
vbia moca {ROSA} #b44c24 #6c5484 #fbf0d8 #44a0b0 #44a0b0 #8c4430 #e468a8
vpipo ocu {MEL} #402820 #a85c20 #f08c28 #fcf4e4 #54586c #a04c20 #fce8b0,#e08020
vduda flor {ESCURA} #443028 #5c3820 #e8c83c #fcf4dc #7ca444 #8c6424 #ffffff,#ff9cc0,#ffffff,#fff0a0
vnico ocu {NEGRA} #201c24 #1c9cb4 #20a8c4 #fcf4e4 #444c60 #1c5c74 #fce4b0,#20a8c4
vlara moca {ESCURA} #382420 #54341c #fbf0d8 #a8a45c #a8a45c #4c2c28 #8c5cd0
vtom ocu {CLARA} #e4bc3c #a86c28 #c05c34 #fcf4e4 #5c6484 #843c28 #fce4b0,#d07030""".split('\n'):
    i, t, pe, cab, olho, roupa, dentro, calca, bota, ch, *ex = l.split(); TIPO[i] = t; PELE[i] = pe; H[i] = dict(cab=cab, olho=olho, roupa=roupa, dentro=dentro, calca=calca, bota=bota, **dict(e.split('=') for e in ex))
    if t == 'ocu': H[i]['lente'], H[i]['arm'] = ch.split(',')
    elif t == 'flor': H[i]['flores'] = ch.replace(',', ' ')
    else: H[i]['chapeu'] = ch
W, H_ = 24, 36
OURO, BR = (248, 208, 72, 255), (255, 255, 255, 255)
def esc(c, k): return tuple(min(255, int(v * k)) for v in c[:3]) + (255,)
def mist(a, b, k): return tuple(int(x * (1 - k) + y * k) for x, y in zip(a[:3], b[:3])) + (255,)
def pele(i):   # sombra de pele quente e mais suave que a das roupas
    r = rampa(PELE[i]); a = r[3]
    return [r[0], tuple(int(v * k) for v, k in zip(a[:3], (.74, .58, .56))) + (255,), tuple(int(v * k) for v, k in zip(a[:3], (.9, .78, .75))) + (255,), a, r[4], r[5]]

# ---- cabeças, 16 colunas. 0-5 cabelo; a b c d pele (sombra a luz); P-T chapéu ou faixa; x y z aro, g h vidro; K cílio, W branco, I J íris; 6 sobrancelha; m boca, r bochecha
CAB = {
'ocu_f': """
.....3..44..2...
..3.344.4443.3..
...34554443433..
.3344544344332..
.3xyyyx34xyyyx22
.3ywggyxxywggy2.
33ygghyxxygghy21
323xxx3443xxx321
3243344c34334321
32343cc4cc3c4321
233cKKccccKKc321
.23cWIccccWIc32.
.2.cIJccccIJc.2.
..2brcmccmcrb2..
....bccmmccb....
.....bbccbb.....""",
'ocu_l': """
.....3..44..3...
..3.3444443.33..
..344554434443..
.33455443444433.
3.3454443444yyy.
34454444xxywggy.
3444xxxx34ygghy.
xxx3444344xxx3..
344344433443443.
3443344343c4cc..
.34433443ccccc..
.3433433bccKKc..
..332332bccWIcc.
...22322cccIJc..
.....2.2crrcm...
........bccc....
.........bbc....""",
'ocu_c': """
.....3..44..2...
..3.344.4443.3..
...34554443433..
.3344544344332..
.34455443443332.
.34454434443332.
3444544344343321
xxxxxxxxxxxxxxxx
3444344434433321
2344334433443221
.34433443344322.
.33433443343221.
..3233432334221.
..2.3322332.21..
....2b22b21.....
.....bbbbbb.....""",
'moca_f': """
......RSSR......
....RSTTSSRQ....
...RSTTSRSSRQ...
..RSTSSRSSRSRQ..
..RSSSRSSRSSRRQ.
.RSSSSSQQSSSSRQ.
.RSSSQQ44QQSSRQ.
RSSQQ445544QQRRQ
RSQ44554c4443QRQ
QQ.3444cc4443.QQ
...344cccc443...
..33cKKccKKc32..
..32cWIccWIc22..
..32cIJccIJc21..
...2brmccmrb1...
....bccmmccb....
.....bbccbb.....""",
'moca_l': """
......RSSR......
....RSTTSSRQ....
...RSTTSRSSRQ...
..RSTSSRSSRSRQ..
..RSSSSSSSSSSRQ.
.RSSSSSSSSSQQQ..
.RSSSSSQQQQ443..
RSSRQQQ4554443..
QSRQ4445544433..
.QQ3444444c4cc..
..3344444ccccc..
..334434bccKKc..
..233443bccWIcc.
...23332cccIJc..
....2221crrcm...
.....22.bccc....
.........bbcc...""",
'moca_c': """
......RSSR......
....RSTTSSRQ....
...RSTTSRSSRQ...
..RSTSSRSSRSRQ..
..RSSSRSSRSSRRQ.
.RSSSSSSSSSSSRQ.
.RSSSSSSSSSSSRQ.
RSSSSSSSSSSSSRRQ
RQRSSSSSSSSSRRQQ
QQ3RSSSSSSSRQ.QQ
..34RRSSSRRQ33..
..3444RSSRQ4433.
..334443R444332.
..234443334432..
...2344323432...
....33322332....
......2..1......""",
'barba_f': """
.....RSTSRQ.....
...RSTSTSRSRQ...
..RSTSTSTRSRSQ..
.RSTSTSTSRSRSRQ.
.RSTSTSTSRSRSRQ.
.RSTSTSTRSRSRSQ.
.PPPPPPPPPPPPPP.
.STSTSTSTSRSRSQ.
.STSTSTSRSRSRSQ.
.QRQRQRQRQRQRQP.
..2bbbbbbbbbb1..
..2c66cccc66c1..
.bccKKccccKKccb.
.bacWIccccWIcab.
..23IJcbbcIJ21..
..3444333343321.
..344333333432..
...344cmmc421...
....33444332....
.....233322.....""",
'barba_l': """
.....RSTSRQ.....
...RSTSTSRSRQ...
..RSTSTSTRSRSQ..
.RSTSTSTSRSRSRQ.
.RSTSTSTSRSRSRQ.
.RSTSTSTRSRSRSQ.
.PPPPPPPPPPPPPP.
.STSTSTSTSRSRSQ.
.STSTSTSRSRSRSQ.
.QRQRQRQRQRQRQP.
..3332232bbbb...
..333232cc666...
...3332bccKKc...
...2332accWIcc..
...222233cIJc...
....22234443332.
.....2344433322.
......34443mm...
......2344432...
.......23322....""",
'barba_c': """
.....RSTSRQ.....
...RSTSTSRSRQ...
..RSTSTSTRSRSQ..
.RSTSTSTSRSRSRQ.
.RSTSTSTSRSRSRQ.
.RSTSTSTRSRSRSQ.
.PPPPPPPPPPPPPP.
.STSTSTSTSRSRSQ.
.STSTSTSRSRSRSQ.
.QRQRQRQRQRQRQP.
..333433343321..
..334343334321..
.b233433343221b.
.b233343332221b.
...2333333221...
...bb222211bb...
....bbbbbbbb....""",
'flor_f': """
.....444433.....
...3455544433...
..345554444332..
.34555444443322.
.34554444444332.
.45544444444332.
3454444344443322
3454443334444321
34543c34c3443321
3454ccc3cccc3321
344ccccccccc3321
343cKKccccKKc321
343cWIccccWIc321
343cIJccccIJc321
344brcmccmcrb321
3443bccmmccb3321
34433bbccbb33221
.34432....23321.
.34432....23321.
.33432....23221.
..3432....2321..
..332......321..
...3........1...""",
'flor_l': """
.....444433.....
...3455544433...
..345554444332..
.34555444444332.
.34554444444332.
.45544444444433.
3455444444444433
345444444444433.
34544443444c43..
3454444344cccc..
3454443344cccc..
344544333ccKKc..
344443433ccWIcc.
344443432ccIJc..
.34443432crrcm..
.34443432bccc...
.34443432.bbcc..
.34443432.......
.33443432.......
..3443432.......
..334332........
...33.32........
....3...........""",
'flor_c': """
.....444433.....
...3455544433...
..345554444332..
.34555444443322.
.34554444444332.
.45544444444332.
3454444444443322
3454443444344321
3454443444344321
3444434443443321
3444434443443321
3443434443433321
3443434443433221
3443434433433221
3433434433432221
3433434433432221
3433434433432221
.34334343343221.
.34334343343221.
.33433433432221.
..343343343221..
..33.33343.21...
...3..3.3...1...""",
}
class Cam:   # uma camada 24x36 com contorno próprio
    def __init__(s): s.i = Image.new('RGBA', (W, H_)); s.p = s.i.load()
    def s(s_, x, y, c):
        if 0 <= x < W and 0 <= y < H_: s_.p[x, y] = c
    def g(s, x, y): return s.p[x, y][3] if 0 <= x < W and 0 <= y < H_ else 0
    def ret(s, x, y, w, h, c):
        for j in range(h):
            for i in range(w): s.s(x + i, y + j, c)
    def cols(s, x, y, h, cs):   # faixa vertical com uma cor por coluna (luz da esquerda)
        for i, c in enumerate(cs): s.ret(x + i, y, 1, h, c)
    def cont(s, k=1.):
        o = s.i.copy().load()
        for y in range(H_):
            for x in range(W):
                if o[x, y][3]: continue
                v = [o[a, b] for a, b in ((x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)) if 0 <= a < W and 0 <= b < H_ and o[a, b][3]]
                if v: c = min(v, key=lambda c: sum(c[:3])); s.p[x, y] = (int((c[0] * .3 + 16) * k), int((c[1] * .22 + 7) * k), int((c[2] * .28 + 14) * k), 255)
        return s.i
def cabeca(i, d, pisca=False):
    h = H[i]; T = TIPO[i]; q = Cam(); cab = rampa(h['cab']); pel = pele(i); ol = rampa(h['olho']); bl = mist(pel[3], (244, 84, 92), .3)
    if T == 'barba': cab = [cab[0], cab[1], mist(cab[1], cab[2], .7), cab[2], cab[3], cab[4]]
    pal = dict(zip('012345', cab)) | dict(zip('abcd', (pel[1], pel[2], pel[3], pel[3]))) | {'K': mist(cab[0], (24, 12, 20), .5), 'W': BR, 'I': ol[1], 'J': ol[3], '6': mist(cab[1], (40, 20, 20), .2), 'm': mist(pel[1], (170, 40, 50), .5), 'r': bl}
    if 'chapeu' in h: pal |= dict(zip('PQRST', rampa(h['chapeu'])[1:]))
    if 'lente' in h: L = rampa(h['lente']); A = rampa(h['arm']); pal |= {'x': A[1], 'y': A[4], 'z': A[3], 'g': L[3], 'h': L[2], 'w': BR}
    if T == 'moca': pal['W'] = BR
    if pisca: pal['j'] = mist(pel[1], (40, 20, 24), .6)
    linhas = CAB[f'{T}_{d}'].strip('\n').split('\n')
    for y, l in enumerate(linhas):
        if pisca: l = l.replace('KK', 'cc').replace('WI', 'cc').replace('IJ', 'jj')
        for x, c in enumerate(l[:16]):
            if c in pal:
                v = pal[c]
                if T == 'moca' and c == 'W' and y < 11: v = pal['T'] if d == 'x' else (255, 246, 222, 255)
                q.s(4 + x, 1 + y, v)
    if T == 'flor':   # coroa de flores
        f = rampa('#4ca83c'); cs = h['flores'].split()
        for x in range(4, 20):
            y = 6 + (abs(x - 11.5) < 5) - (d == 'c') * 0
            if q.g(x, y): q.s(x, y, f[3 + x % 2]); q.s(x, y - 1, f[2]) if x % 3 == 0 else None
        for x, c in zip((5, 9, 13, 17), cs):
            r = rampa(c); y = 5 + (abs(x + .5 - 11.5) < 5); q.ret(x - 1, y - 1, 3, 3, r[4]); q.s(x + 1, y + 1, r[2]); q.s(x - 1, y - 1, (0, 0, 0, 0)) if 0 else None; [q.s(x + a, y + b, r[k]) for a, b, k in ((0, -1, 4), (-1, 0, 4), (1, 0, 3), (0, 1, 2))]; q.s(x, y, OURO if c != '#fff0a0' else (232, 120, 40, 255))
    if 'pompom' in h: r = rampa(h['pompom']); q.ret(10, 0, 4, 2, r[3]); q.ret(10, 0, 2, 1, r[5]); q.s(13, 1, r[2])
    return q
def trancas(i, d, dy=0):   # tranças da moça, na frente dos ombros
    q = Cam(); r = rampa(H[i]['cab'])
    for lado, x in (((0, 7), (1, 15)) if d != 'l' else ((0, 8),)):
        for k in range(3 if d != 'l' else 4):
            y = 16 + k * 2 + dy; a = 4 - lado; q.ret(x, y, 2, 2, r[a - 1]); q.s(x + k % 2, y, r[a + 1]); q.s(x + 1 - k % 2, y + 1, r[1])
        y = 22 + dy + 2 * (d == 'l'); q.ret(x, y, 2, 1, (232, 64, 72, 255)); q.s(x + lado, y + 1, r[4])
    return q
def bota(q, x, y, bo, d='f', k=1.):
    c = lambda n: esc(bo[n], k)
    if d == 'l': q.cols(x - 1, y - 3, 4, (c(4), c(3), c(2))); q.ret(x + 2, y - 1, 2, 2, c(3)); q.s(x + 2, y - 1, c(4)); q.ret(x - 1, y, 5, 1, c(1)); q.ret(x - 1, y - 3, 3, 1, c(5) if k > .9 else c(4))
    else: q.cols(x, y - 3, 4, (c(4), c(3), c(3), c(2))); q.ret(x, y - 3, 4, 1, c(5)); q.ret(x, y, 4, 1, c(1)); q.s(x + 1, y - 1, c(4))
def perna_l(q, hip, joe, pe, ca, bo, k):   # perna vista de lado, da cintura ao pé
    c = [esc(v, k) for v in ca]
    for a, z in ((hip, joe), (joe, (pe[0], pe[1] - 3))):
        n = max(1, z[1] - a[1])
        for j in range(n + 1): x = round(a[0] + (z[0] - a[0]) * j / n); q.cols(x - 1, a[1] + j, 1, (c[4], c[3], c[2]))
    bota(q, pe[0], pe[1], bo, 'l', k)
ANDA = [((14, 29), (15, 34)), ((13, 29), (14, 34)), ((12, 29), (12, 34)), ((11, 29), (10, 34)), ((11, 29), (8, 33)), ((12, 29), (8, 32)), ((14, 28), (11, 31)), ((15, 28), (14, 33))]   # joelho e pé em cada oitavo do passo
def pernas(i, d, f):   # f: 0 parado, 1-4 andando, 5 firme, 6 agachado, 10-17 andando em oito tempos
    h = H[i]; ca, bo = rampa(h['calca']), rampa(h['bota']); T = TIPO[i]; saida = []
    if T == 'flor': ca = rampa('#8a5a48' if h['calca'] != '#5c3820' else h['calca'])
    if d == 'l':
        P = {0: ((12, 29), (12, 34)), 1: ((14, 29), (15, 34)), 2: ((12, 29), (12, 34)), 3: ((11, 29), (8, 33)), 4: ((14, 28), (11, 32))}
        if f >= 10: perto, longe = ANDA[f - 10], ANDA[(f - 6) % 8]
        elif f < 5: perto = P[f]; longe = P[{0: 0, 1: 3, 2: 4, 3: 1, 4: 2}[f]]
        else: perto, longe = (((11, 30), (8, 34)), ((14, 30), (15, 34))) if f == 6 else (((11, 29), (9, 34)), ((13, 29), (14, 34)))
        if f == 0: longe = ((13, 29), (13, 34))
        for (j, p), k, x in ((longe, .72, 12), (perto, 1, 11)): q = Cam(); perna_l(q, (x, 25 + (f == 6)), j, p, ca, bo, k); saida.append(q.cont())
        return saida
    sob = {1: (0, 2), 2: (0, 1), 3: (2, 0), 4: (1, 0), 10: (0, 1), 11: (0, 2), 12: (0, 2), 13: (0, 1), 14: (1, 0), 15: (2, 0), 16: (2, 0), 17: (1, 0)}.get(f, (0, 0)); ab = 1 if f in (5, 6) else 0
    for lado in ((0, 1) if sob[0] >= sob[1] else (1, 0)):
        q = Cam(); x = 8 - ab if lado == 0 else 12 + ab; s = sob[lado]; k = .86 if s else 1; c = [esc(v, k) for v in ca]
        q.cols(x, 24, 8 - s, (c[4], c[3], c[3], c[1]) if lado == 0 else (c[1], c[3], c[3], c[2])); q.s(x + 1 + lado, 27 - s // 2, c[2]); bota(q, x, 34 - s, bo, 'f', k); saida.append((q, lado))
    fim = []
    for q, lado in saida:
        im = q.cont()
        if not ab: im.paste((0, 0, 0, 0), (12, 0, 24, 36) if lado == 0 else (0, 0, 12, 36))
        fim.append(im)
    return fim
def tronco(i, d, f):
    h = H[i]; T = TIPO[i]; q = Cam(); ro, de, ca = (rampa(h[k]) for k in ('roupa', 'dentro', 'calca')); cinto = (92, 54, 32, 255)
    if d == 'l':
        x, w = 9, 6; q.cols(9, 17, 8, (ro[4], ro[3], ro[3], ro[3], ro[3], ro[2])); q.s(9, 17, (0, 0, 0, 0))
        if T == 'ocu': q.cols(13, 18, 6, (ro[1], de[4])); q.ret(9, 24, 6, 1, cinto); q.s(14, 24, OURO); q.ret(10, 17, 4, 1, ro[4]); q.ret(9, 23, 4, 1, ro[2])
        if T == 'moca': q.ret(12, 19, 3, 6, de[3]); q.ret(9, 22, 6, 3, de[3]); q.ret(12, 19, 3, 1, de[5]); q.ret(9, 22, 3, 1, de[4]); q.ret(14, 20, 1, 5, de[2]); q.s(11, 18, de[3]); q.s(10, 21, de[3])
    else:
        q.cols(8, 17, 8, (ro[4], ro[4], ro[3], ro[3], ro[3], ro[3], ro[2], ro[2]))
        if T == 'ocu':
            if d == 'f':
                q.ret(10, 17, 4, 7, de[4]); q.ret(12, 17, 2, 7, de[3]); q.ret(10, 17, 4, 1, de[2]); q.ret(10, 23, 4, 1, de[2])
                q.ret(9, 18, 1, 6, ro[2]); q.ret(14, 18, 1, 6, ro[1]); q.ret(9, 17, 2, 1, ro[5]); q.s(10, 18, ro[5]); q.ret(13, 17, 2, 1, ro[4]); q.s(13, 18, ro[4]); q.s(8, 21, OURO); q.s(15, 21, OURO)
                q.ret(8, 24, 8, 1, cinto); q.ret(11, 24, 2, 1, OURO)
            else: q.ret(8, 19, 8, 1, ro[2]); q.ret(8, 18, 8, 1, ro[5]); q.ret(11, 20, 1, 3, ro[2]); q.ret(8, 23, 8, 1, ro[1]); q.ret(8, 24, 8, 1, cinto)
        if T == 'moca':
            if d == 'f': q.ret(9, 17, 1, 3, de[4]); q.ret(14, 17, 1, 3, de[2]); q.ret(9, 19, 6, 6, de[3]); q.ret(9, 19, 6, 1, de[5]); q.s(9, 19, OURO); q.s(14, 19, OURO); q.ret(8, 22, 1, 3, de[4]); q.ret(15, 22, 1, 3, de[2]); q.ret(10, 21, 4, 2, de[2]); q.ret(10, 21, 4, 1, de[4]); q.ret(11, 17, 2, 1, ro[2])
            else: [q.s(9 + k, 17 + k, de[4]) or q.s(14 - k, 17 + k, de[2]) for k in range(3)]; q.ret(8, 20, 8, 5, de[3]); q.ret(8, 20, 8, 1, de[5]); q.ret(9, 22, 2, 2, de[2]); q.ret(13, 22, 2, 2, de[2]); q.ret(15, 21, 1, 4, de[2])
    a, b = (9, 6) if d == 'l' else (8, 8)
    if T == 'barba':   # tricô: tranças e barra
        for y in range(18, 23):
            for x in range(a, a + b):
                if (x - a) % 3 == 1: q.s(x, y, ro[4 if (y + (x > 11)) % 2 else 2])
        for x in range(a, a + b): q.s(x, 23, ro[1]); q.s(x, 24, ro[4 if x % 2 else 2])
        q.ret(a + 1, 17, b - 2, 1, ro[4])
    if T == 'flor':   # vestido por baixo, capa por cima
        sa = rampa(h['calca']); sa[1] = mist(sa[2], (70, 60, 100), .4); y1 = 31 - (f == 6); bal = {1: 1, 3: -1, 11: 1, 12: 1, 15: -1, 16: -1}.get(f, 0)
        for y in range(22, y1):
            l = (3 if d == 'l' else 4) + (y - 22) * .34; cx = 11.5 + (0 if d == 'l' else 0)
            for x in range(int(cx - l + .5), int(cx + l + 1)):
                u = (x - cx) / l; q.s(x + (bal if y > 27 else 0), y, sa[1 if y == y1 - 1 else 5 if y == y1 - 2 else 2 if (x + (y > 26)) % 4 == 0 else 4 if u < -.4 else 2 if u > .75 else 3])
        if d == 'f': q.ret(9, 18, 6, 4, de[4]); q.ret(13, 18, 2, 4, de[3]); q.ret(9, 21, 6, 1, OURO); q.ret(10, 17, 4, 1, de[2])
    if 'avental' in h:
        v = rampa(h['avental'])
        if d == 'f': q.ret(9, 19, 6, 9, v[3]); q.ret(9, 19, 1, 9, v[5]); q.ret(14, 19, 1, 9, v[2]); q.ret(9, 27, 6, 1, v[2]); q.ret(10, 22, 4, 1, v[5]); q.ret(10, 23, 4, 2, v[2]); q.s(8, 22, v[2]); q.s(15, 22, v[1]); q.s(9, 18, v[3]); q.s(14, 18, v[2])
        elif d == 'l': q.ret(12, 19, 3, 8, v[3]); q.ret(12, 19, 1, 8, v[5]); q.ret(9, 22, 3, 1, v[3])
        else: q.ret(8, 22, 8, 1, v[4]); q.ret(10, 22, 4, 2, v[5]); q.s(10, 24, v[3]); q.s(13, 24, v[3]); q.ret(11, 22, 2, 1, v[2])
    return q.cont()
def braco(i, d, lado, f):   # um braço solto; anda para a frente e para trás
    h = H[i]; ro, pel = rampa(h['roupa']), pele(i); q = Cam(); T = TIPO[i]
    if d == 'l':
        k = .72 if lado else 1; dx = {1: -3, 3: 3, 10: -3, 11: -2, 13: 2, 14: 3, 15: 2, 17: -2}.get(f, 0) * (-1 if lado else 1); c = [esc(v, k) for v in ro]; p = [esc(v, k) for v in pel]; x0 = 12 if not lado else 13
        for n in range(7):
            x = x0 - 1 + round(dx * n / 6); y = 18 + n - (abs(dx) > 0 and n > 4)
            if n < 5: q.cols(x, y, 1, (c[4], c[3], c[2])); 
            elif n == 5: q.cols(x, y, 1, (p[3], p[3], p[2]))
            else: q.cols(x + (dx > 0), y, 1, (p[3], p[2]))
        x = x0 - 1 + round(dx * 4 / 6); q.cols(x, 22, 1, (c[5], c[4], c[3])) if not dx else None
    else:
        dy = {1: (1, -1), 3: (-1, 1), 11: (1, -1), 12: (1, -1), 15: (-1, 1), 16: (-1, 1)}.get(f, (0, 0))[lado]; x = 5 if lado == 0 else 17
        q.cols(x, 18, 6 + dy, (ro[4], ro[3]) if lado == 0 else (ro[3], ro[2])); q.ret(x, 22 + dy, 2, 1, ro[5 if lado == 0 else 4]); q.cols(x, 23 + dy, 2, (pel[3], pel[2] if lado else pel[3])); q.s(x + 1 - lado, 17, ro[4 if lado == 0 else 3])
    return q.cont(1.15)
def capa(i, d):   # capinha da flor, sobre os ombros e braços
    q = Cam(); ro = rampa(H[i]['roupa'])
    if d == 'l':
        for y in range(17, 25): l = 8 - (y - 17) // 3; r = 13 - (y - 17) // 2; [q.s(x, y, ro[4 if x < l + 2 else 1 if x == r else 3 if (x + y // 4) % 3 else 2]) for x in range(l, r + 1)]
    elif d == 'c':
        for y in range(17, 27):
            l = 6 + .22 * (y - 17); [q.s(x, y, ro[2 if (x + (y > 21)) % 4 == 0 else 4 if x < 9 else 2 if x > 15 else 3]) for x in range(int(12 - l), int(12 + l))]
    else:
        for y in range(17, 24):
            a = 5 - (y > 19); b = 10 - (y - 17) * .55
            for x in range(a, int(b) + 1): q.s(x, y, ro[5 if y == 17 else 1 if x == int(b) else 4 if x < a + 2 else 3]); q.s(23 - x, y, ro[4 if y == 17 else 1 if x == int(b) else 2 if x < a + 2 else 3])
        q.ret(10, 17, 4, 1, ro[4]); q.ret(11, 17, 2, 2, OURO)
    return q.cont(1.1)
def cachecol(i, d):
    q = Cam(); a = rampa(H[i]['cachecol']); x0, w = (9, 6) if d == 'l' else (8, 8); q.ret(x0, 17, w, 2, a[3]); q.ret(x0, 17, w, 1, a[5]); [q.s(x, 18, a[2]) for x in range(x0, x0 + w, 2)]
    if d != 'c': q.cols(12, 19, 4, (a[4], a[3], a[2])); q.ret(12, 21, 3, 1, a[5])
    return q.cont(1.1)
def bolsa(i, d):
    q = Cam(); a = rampa(H[i]['bolsa'])
    for k in range(6): q.s((14 - k) if d != 'c' else 9 + k, 17 + k, a[1])
    x0 = {'f': 4, 'l': 8, 'c': 14}[d]; q.ret(x0, 22, 5, 5, a[3]); q.ret(x0, 22, 5, 2, a[4]); q.ret(x0, 26, 5, 1, a[2]); q.s(x0 + 2, 24, OURO); return q.cont()
def solta(im, y0, dx):   # ponta do cabelo atrasada em relação ao corpo
    if not dx: return im
    q = im.copy(); q.paste((0, 0, 0, 0), (0, y0, W, H_)); m = min(H_, y0 + 5)
    q.alpha_composite(im.crop((0, y0, W, y0 + 1)), (0, y0)); q.alpha_composite(im.crop((max(0, -dx), y0, W - max(0, dx), H_)), (max(0, dx), y0)); return q
def quadro(i, d, f):
    """0 parado, 1 a 4 andando, 5 erguendo a ferramenta, 6 batendo (5 e 6 sem braços, que o jogo desenha), 7 piscando, 8 respirando, 10 a 17 andando."""
    T = TIPO[i]; h = H[i]; o = Image.new('RGBA', (W, H_)); cima = {2: -1, 4: -1, 6: 1, 8: 1, 12: -1, 13: -1, 16: -1, 17: -1}.get(f, 0); vai = {11: 1, 12: 1, 15: -1, 16: -1}.get(f, 0) if d != 'l' else {10: -1, 11: -1, 14: -1, 15: -1}.get(f, 0); dx = 1 if d == 'l' and f == 6 else 0
    def poe(im, x=0, y=0):
        if x < 0: im = im.crop((-x, 0, W, H_)); x = 0
        if y < 0: im = im.crop((0, -y, W, H_)); y = 0
        o.alpha_composite(im.crop((0, 0, W - x, H_ - y)), (x, y))
    br = f not in (5, 6)
    if d == 'l' and br and T != 'flor': poe(braco(i, d, 1, f), 0, cima)
    for p in pernas(i, d, f): poe(p)
    if d != 'l' and br: [poe(braco(i, d, l, f), 0, cima) for l in (0, 1)]
    poe(tronco(i, d, f), dx, cima)
    if d == 'l' and br: poe(braco(i, d, 0, f), 0, cima)
    if T == 'flor': poe(capa(i, d), dx, cima)
    if 'cachecol' in h: poe(cachecol(i, d), dx, cima)
    if 'bolsa' in h: poe(bolsa(i, d), dx, cima)
    if T == 'moca' and d == 'l': poe(solta(trancas(i, d).cont(1.1), 20, vai), dx, cima)
    cab = cabeca(i, d, f == 7).cont(); poe(solta(cab, 19, vai) if T == 'flor' else cab, dx, cima)
    if T == 'moca' and d != 'l': poe(solta(trancas(i, d).cont(1.1), 20, vai), dx, cima)
    return o
