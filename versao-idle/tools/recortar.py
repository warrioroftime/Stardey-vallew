"""Recorta os desenhos de arte/*.jpg, tira o fundo, reduz para o pixel do jogo e grava js/folha.js. Precisa só do Pillow."""
import sys, json, base64
from pathlib import Path
from PIL import Image
RAIZ = Path(__file__).resolve().parent.parent
F, G = 'fazenda', 'moradores'
# nome: (folha, x0, y0, x1, y1, escala, {opções})  furos=1 limpa também o fundo preso dentro do desenho; sementes = pontos onde limpar
L = {
 'casa': (F,256,164,736,612,4.2,dict(sementes=[(330,430),(655,415),(700,415),(300,425),(368,430)])), 'estufa': (F,806,166,1272,604,4.4,{}), 'apiario': (F,1332,172,1720,570,4.2,{}),
 'cabra1': (F,256,618,366,726,4.4,{}), 'cabra2': (F,370,618,482,726,4.4,{}), 'cabra3': (F,487,618,600,726,4.4,{}),
 'ovelha1': (F,254,744,366,840,4.4,{}), 'ovelha2': (F,372,744,484,840,4.4,{}), 'ovelha3': (F,489,744,602,840,4.4,{}),
 'furao1': (F,660,640,781,726,4.4,{}), 'furao2': (F,806,632,888,726,4.4,{}), 'furao3': (F,660,752,781,838,4.4,{}), 'furao4': (F,804,764,888,838,4.4,{}),
 'pato1': (F,906,636,990,724,5,{}), 'pato2': (F,906,748,990,838,5,{}),
 'baga': (F,1110,624,1207,722,5.4,{}), 'estrela': (F,1216,736,1311,838,5.6,{}), 'lavanda': (F,1322,620,1418,724,5.6,{}), 'mel1': (F,1438,624,1523,722,5.4,{}), 'mel2': (F,1544,624,1629,722,5.4,{}), 'geleia': (F,1655,624,1730,722,5.4,{}),
 'folhas': (F,1326,736,1418,838,5.6,{}), 'cx1': (F,1428,738,1527,840,5.4,{}), 'cx2': (F,1534,738,1632,840,5.4,{}), 'queijo': (F,1644,744,1742,838,5.4,{}),
 'balanco': (F,262,892,398,1068,4.4,dict(furos=1)), 'fogao': (F,412,894,578,1070,4.4,dict(furos=1)), 'bancada': (F,596,864,780,1070,4.4,dict(furos=1)),
 'vaso1': (F,796,914,906,1068,4.4,{}), 'vaso2': (F,908,922,1000,1068,4.4,{}), 'vaso3': (F,1004,908,1098,1068,4.4,{}),
 'cogu1': (F,1122,898,1196,1068,4.4,{}), 'cogu2': (F,1220,898,1314,1068,4.4,dict(furos=1)), 'luzes': (F,1536,854,1744,956,4.4,dict(furos=1)), 'cerca': (F,1550,970,1742,1068,4.2,dict(furos=1)),
 'pa': (G,402,986,490,1072,5.2,{}), 'picareta': (G,494,986,582,1072,5.2,{}), 'regador': (G,716,986,842,1072,6.2,dict(furos=1)), 'semente': (G,884,986,954,1072,5.2,{}), 'buque': (G,1162,986,1242,1074,5.2,{}),
}
PES = 4.9
for n, x in (('moca', 138), ('barba', 599), ('oculos', 1059), ('flor', 1520)):
    L[n + '_f'] = (G, x+2, 606, x+170, 772, PES, {}); L[n + '_c'] = (G, x+174, 606, x+342, 772, PES, {})
    L[n + '_a'] = (G, x+2, 780, x+170, 946, PES, {}); L[n + '_b'] = (G, x+174, 780, x+342, 946, PES, {})
for n, x in (('moca', 149), ('barba', 609), ('oculos', 1070), ('flor', 1530)): L['r_' + n] = (G, x, 215, x+321, 539, 3.6, dict(cheio=1))
# animais da fazenda (todos virados para a direita; "inv" espelha), comidas e produtos, pets e bichos da mata
N, Q, B = 'animais', 'produtos', 'pets'
def lote(folha, esc, itens):
    for n, *c in itens: L[n] = (folha, *c[:4], esc, c[4] if len(c) > 4 else {})
INV = dict(inv=1)
lote(N, 4.1, [('vaca1',414,216,540,316),('vaca2',858,216,984,316),('vacab1',1378,216,1502,316),('vacab2',1512,216,1636,316),
 ('ovelhab1',284,610,408,710,INV),('ovelhab2',418,610,542,710),('ovelhac1',764,616,862,710,INV),('ovelhac2',872,616,970,710),
 ('porco1',1244,626,1374,710),('porco2',1384,626,1514,710),('javali',1648,626,1740,700),('leitao',1842,626,1932,700),
 ('cabrab1',274,812,384,910,INV),('cabrab2',398,812,508,910),('cabrac1',734,808,846,912,INV),('cabrac2',858,808,970,912),
 ('coelho1',1474,824,1568,904),('coelho2',1248,818,1342,904),('coelho3',1358,816,1460,904)])
lote(N, 4.4, [('galo1',372,426,452,510),('galo2',474,426,558,510),('galb1',1096,424,1180,510),('galb2',1004,424,1088,510),('galc1',1334,426,1410,510,INV),('galc2',1536,426,1618,510),
 ('patoc1',414,986,506,1076),('patoc2',298,986,388,1076,INV),('patinho1',822,1004,886,1072),('patinho2',740,1002,804,1072,INV)])
lote(Q, 5.8, [('feno',864,236,980,340),('leite',1304,234,1368,338),('queijov',1556,242,1674,330),('graos',870,372,974,456),('ovos',1284,370,1388,456),('maionese',1572,360,1656,462),
 ('la',1288,492,1384,580),('tecido',1552,486,1678,588),('trufa',1290,622,1380,702),('oleo',1580,610,1654,714),('queijoc',1560,740,1670,834),('ovopato',1304,872,1368,950),
 ('pena',1566,862,1664,960),('cenoura',910,986,1080,1088),('novelo',1290,996,1382,1080),('amuleto',1560,986,1670,1084),('leitec',1304,734,1368,840)])
lote(Q, 6.6, [('bolota',882,620,975,700)]); lote(Q, 13.4, [('capim',874,486,1114,590),('erva',872,734,1116,840)]); L['cenoura'] = (Q,910,986,1080,1088,9.6,{})
lote(B, 5.6, [('golden1',58,194,218,306),('golden2',404,190,490,306),('golden3',506,230,632,306),('collie1',678,196,834,306),('collie2',834,192,930,306),('collie3',946,232,1070,306),
 ('shiba1',1138,194,1262,306),('shiba2',1274,192,1362,306),('shiba3',1380,232,1500,306),('pug1',1564,206,1692,306),('pug2',1700,204,1794,306),('pug3',1814,236,1936,306),
 ('laranja1',72,390,200,496),('laranja2',312,390,398,496),('laranja3',416,428,524,496),('tricolor1',700,390,830,496),('tricolor2',842,390,924,496),('tricolor3',950,428,1064,496),
 ('preto1',1134,390,1262,496),('preto2',1276,390,1356,496),('preto3',1380,428,1496,496),('siames1',1564,390,1692,496),('siames2',1702,390,1792,496),('siames3',1816,428,1932,496),
 ('raposa1',58,588,218,686),('raposa2',220,588,382,686),('raposa3',398,576,502,686),('raposa4',518,614,638,686),('guaxinim1',1358,604,1508,686),('guaxinim2',1518,604,1668,686),('guaxinim3',1684,580,1790,686),('guaxinim4',1816,608,1934,686),
 ('esquilo1',72,976,200,1064),('esquilo2',210,992,346,1064),('esquilo3',364,976,462,1064),('coruja1',1038,966,1120,1066),('coruja2',1138,960,1246,1066)])
lote(B, 4.6, [('veado1',80,748,212,886),('veado2',224,794,370,886),('corca1',722,762,852,886),('corca2',872,762,1004,886),('corca3',1020,792,1148,886)])
for n in ('siames1','siames2','siames3','coruja1','coruja2','graos','ovos','la','novelo','amuleto','tecido','pug2'): L[n] = (*L[n][:6], {**L[n][6], 'tol': 9, 'lim': 1.2})
L['tecido'] = (*L['tecido'][:5], 7.2, L['tecido'][6])
FUNDO = {N: ((247,241,228), (232,206,164)), Q: ((248,243,231), (222,205,180)), B: ((246,239,223), (214,196,172)), F: ((250,243,224), (226,211,190)), G: ((250,235,204), (212,174,138))}

def recorta(nome):
    folha, x0, y0, x1, y1, esc, op = L[nome]; im = IMG[folha].crop((x0, y0, x1, y1)); w, h = im.size; px = list(im.getdata()); A, B = FUNDO[folha]
    v = [B[i]-A[i] for i in range(3)]; vv = sum(k*k for k in v); lim = op.get('lim', 1.35 if folha == G else 2.1)
    def fundo(c, tol):
        d = [c[i]-A[i] for i in range(3)]; t = max(-.2, min(lim, sum(d[i]*v[i] for i in range(3))/vv)); return sum((d[i]-t*v[i])**2 for i in range(3)) < tol*tol
    solto = [False]*(w*h)
    if not op.get('cheio'):
        bg = [fundo(c, op.get('tol', 17)) for c in px]; pil = [i for i in range(w*h) if (i % w in (0, w-1) or i//w in (0, h-1)) and bg[i]]
        pil += [(sy-y0)*w+(sx-x0) for sx, sy in op.get('sementes', []) if bg[(sy-y0)*w+(sx-x0)]]
        def enche(pil, cond):
            vis = set(pil); 
            while pil:
                i = pil.pop(); x = i % w
                for j in ((i-1) if x else -1, (i+1) if x < w-1 else -1, i-w, i+w):
                    if 0 <= j < w*h and j not in vis and cond[j]: vis.add(j); pil.append(j)
            return vis
        for i in enche(pil, bg): solto[i] = True
        if op.get('furos'):
            pt = [not solto[i] and sum((px[i][k]-A[k])**2 for k in range(3)) < 400 for i in range(w*h)]; feito = set()
            for i in range(w*h):
                if pt[i] and i not in feito:
                    r = enche([i], pt); feito |= r
                    if len(r) > 90:
                        for j in enche(list(r), bg): solto[j] = True
    W, H = round(w/esc), round(h/esc); out = Image.new('RGB', (W, H)); al = [0]*(W*H); o = out.load()
    for Y in range(H):
        for X in range(W):
            xs = range(int(X*w/W), max(int(X*w/W)+1, int((X+1)*w/W))); ys = range(int(Y*h/H), max(int(Y*h/H)+1, int((Y+1)*h/H)))
            cs = [px[y*w+x] for y in ys for x in xs if not solto[y*w+x]]
            if len(cs)*2 < len(xs)*len(ys): continue
            cs.sort(key=sum); m = cs[len(cs)//4:len(cs)*3//4+1]; o[X, Y] = tuple(sum(c[k] for c in m)//len(m) for k in range(3)); al[Y*W+X] = 1
    # tira pontinhos soltos
    vis = set()
    for s in range(W*H):
        if al[s] and s not in vis:
            p = [s]; g = {s}
            while p:
                i = p.pop(); x, y = i % W, i//W
                for a in (-1, 0, 1):
                    for b in (-1, 0, 1):
                        j = (y+b)*W+x+a
                        if 0 <= x+a < W and 0 <= y+b < H and al[j] and j not in g: g.add(j); p.append(j)
            vis |= g
            if len(g) < 9:
                for i in g: al[i] = 0
    X0 = min(i % W for i in range(W*H) if al[i]); X1 = max(i % W for i in range(W*H) if al[i])+1; Y0 = min(i//W for i in range(W*H) if al[i]); Y1 = max(i//W for i in range(W*H) if al[i])+1
    med = Image.new('RGB', (sum(al), 1)); med.putdata([out.getpixel((i % W, i//W)) for i in range(W*H) if al[i]]); n = 64 if op.get('cheio') or W > 60 else 40 if folha in (F, G) else 24
    q = med.quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); pal = q.getpalette()[:n*3]; it = iter(list(q.getdata())); idx = [next(it)+1 if al[i] else 0 for i in range(W*H)]
    if op.get('inv'): idx = [idx[y*W+W-1-x] for y in range(H) for x in range(W)]; X0, X1 = W-X1, W-X0
    cor = ''.join('%02x' % c for c in pal); dados = bytes(idx[y*W+x] for y in range(Y0, Y1) for x in range(X0, X1))
    return dict(w=X1-X0, h=Y1-Y0, x=X0, y=Y0, e=round(w/W, 3), p=cor, d=base64.b64encode(dados).decode()), dados

IMG = {k: Image.open(RAIZ/'arte'/(k+'.jpg')).convert('RGB') for k in (F, G, N, Q, B)}; S = {}; prancha = Image.new('RGB', (1500, 1150), (247,168,35)); cx = cy = alt = 0
for n in L:
    s, d = recorta(n); S[n] = s; pal = bytes.fromhex(s['p']); t = Image.new('RGB', (s['w'], s['h']), (247,168,35))
    for i, c in enumerate(d):
        if c: t.putpixel((i % s['w'], i//s['w']), tuple(pal[(c-1)*3:c*3]))
    t = t.resize((s['w']*2, s['h']*2), 0)
    if cx+t.width > 1500: cx = 0; cy += alt+6; alt = 0
    prancha.paste(t, (cx, cy)); cx += t.width+8; alt = max(alt, t.height)
(RAIZ/'js'/'folha.js').write_text('/* Gerado por tools/recortar.py a partir de arte/*.jpg. Não edite à mão. */\nwindow.FOLHA = ' + json.dumps(S, separators=(',', ':')) + ';\n', encoding='utf8')
if len(sys.argv) > 1: prancha.save(sys.argv[1])
print({n: (S[n]['w'], S[n]['h']) for n in S})
