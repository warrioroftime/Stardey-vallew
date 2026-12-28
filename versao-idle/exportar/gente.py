"""Monta a caminhada das pessoas: imagens/gente.png e dados/gente.json, com os desenhos de heroi.py.
Quadros por direção: 0 parado, 1 a 4 andando, 5 erguendo a ferramenta, 6 batendo (5 e 6 sem braços, que o jogo desenha), 7 piscando, 8 respirando, a até h andando em oito tempos. Rodar na pasta do projeto depois de exportar."""
import json, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import heroi
from PIL import Image
P = json.load(open('dados/figuras.json')); W, H = heroi.W, heroi.H_
QS = '012345678abcdefgh'; NQ = len(QS); NUM = lambda k: int(k) if k.isdigit() else 10 + ord(k) - 97
ids = [k[2:-3] for k in P if k.startswith('g_') and k.endswith('_f0')]

def crianca(fr):
    """Encurta o corpo e as pernas de um adulto; a cabeça continua grande."""
    tira = (19, 21, 23, 26, 28, 30); q = Image.new('RGBA', fr.size); y = len(tira)
    for l in range(fr.height):
        if l in tira: continue
        q.alpha_composite(fr.crop((0, l, fr.width, l + 1)), (0, y)); y += 1
    return q

KID = {'kid0': 'vteo', 'kid1': 'vlia'}
out = Image.new('RGBA', ((W + 2) * 3 * NQ, (H + 2) * (len(ids) + 2))); pos = {}
for r, i in enumerate(ids):
    pos['cor_' + i] = [list(heroi.rampa(heroi.H[i]['roupa'])[3])[:3], list(heroi.pele(i)[3])[:3]]
    for c, d in enumerate('flc'):
        for m, f in enumerate(QS):
            q = heroi.quadro(i, d, NUM(f))
            x, y = (c * NQ + m) * (W + 2) + 1, r * (H + 2) + 1; out.paste(q, (x, y)); pos[f'g_{i}_{d}{f}'] = [x, y, W, H, 1]
for n, (k, i) in enumerate(KID.items()):
    r = len(ids) + n
    for c, d in enumerate('flc'):
        for m, f in enumerate(QS):
            a, b = pos[f'g_{i}_{d}{f}'][:2]; q = crianca(out.crop((a, b, a + W, b + H)))
            x, y = (c * NQ + m) * (W + 2) + 1, r * (H + 2) + 1; out.paste(q, (x, y)); pos[f'g_{k}_{d}{f}'] = [x, y, W, H, 1]
for i in ('vteo', 'vbia', 'vpipo', 'vduda', 'vnico', 'vlara', 'vtom'):   # crianças da vila: mesmo quadro, corpo menor
    for d in 'flc':
        for m, f in enumerate(QS):
            a, b = pos[f'g_{i}_{d}{f}'][:2]; out.paste(crianca(out.crop((a, b, a + W, b + H))), (a, b))
out.save('imagens/gente.png'); json.dump(pos, open('dados/gente.json', 'w'))
