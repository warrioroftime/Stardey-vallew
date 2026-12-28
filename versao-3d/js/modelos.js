/* Modelos 3D originais, montados por código com formas simples. Cada modelo vira uma única malha com cor por vértice. */
(function () {
  const T = window.THREE, D = window.D;
  const geoC = {}, geo = (k, f) => geoC[k] || (geoC[k] = f());
  const ruido = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };

  class Mod {
    constructor() { this.p = []; }
    add(g, cor, pos, esc, rot, o = {}) {
      const m = new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), new T.Vector3(...esc));
      this.p.push({ g, m, c: new T.Color(cor), flat: o.flat, topo: o.topo && new T.Color(o.topo) }); return this;
    }
    esf(cor, x, y, z, r, o = {}) { const R = Array.isArray(r) ? r : [r, r, r]; const q = Math.max(...R), a = q < .08 ? 6 : q < .2 ? 10 : 18; return this.add(geo('esf' + a, () => new T.SphereGeometry(1, a, Math.round(a * .7))), cor, [x, y, z], R, o.rot, o); }
    meia(cor, x, y, z, r, o = {}) { const R = Array.isArray(r) ? r : [r, r, r]; return this.add(geo('meia', () => new T.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2)), cor, [x, y, z], R, o.rot, o); }
    cx(cor, x, y, z, w, h, d, o = {}) { const b = o.b ?? Math.min(w, h, d) * .18; return this.add(geo(`cx${w},${h},${d},${b}`, () => new T.RoundedBoxGeometry(w, h, d, b < .04 ? 1 : 2, b)), cor, [x, y, z], [1, 1, 1], o.rot, o); }
    cil(cor, x, y, z, rt, rb, h, o = {}) { const s = o.seg || 14; return this.add(geo(`cil${rt},${rb},${h},${s}`, () => new T.CylinderGeometry(rt, rb, h, s)), cor, [x, y, z], [1, 1, 1], o.rot, o); }
    tor(cor, x, y, z, R, r, o = {}) { return this.add(geo(`tor${R},${r},${o.arco || 7}`, () => new T.TorusGeometry(R, r, 8, 18, o.arco || Math.PI * 2)), cor, [x, y, z], [1, 1, 1], o.rot, o); }
    pedra(cor, x, y, z, r, o = {}) {
      const R = Array.isArray(r) ? r : [r, r, r];
      return this.add(geo('pedra', () => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], k = .82 + ruido(...a.map(v => Math.round(v * 50))) * .3; p.setXYZ(i, a[0] * k, a[1] * k, a[2] * k); } return g; }), cor, [x, y, z], R, o.rot, { flat: true, ...o });
    }
    gema(cor, x, y, z, r, o = {}) { const R = Array.isArray(r) ? r : [r, r, r]; return this.add(geo('gema', () => new T.OctahedronGeometry(1)), cor, [x, y, z], R, o.rot, { flat: true, ...o }); }
    // prisma triangular (oitão), base na origem
    prisma(cor, x, y, z, w, h, d) { return this.add(geo(`pr${w},${h},${d}`, () => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }), cor, [x, y, z], [1, 1, 1], null, { flat: true }); }
    mais(o, x = 0, y = 0, z = 0, s = 1, ry = 0, rx = 0, rz = 0) { const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s)); o.p.forEach(q => this.p.push({ ...q, m: m.clone().multiply(q.m) })); return this; }
    geo() {
      let n = 0; const l = this.p.map(q => { const g = (q.g.index ? q.g.toNonIndexed() : q.g.clone()); if (q.flat) g.computeVertexNormals(); g.applyMatrix4(q.m); n += g.attributes.position.count; return [g, q]; });
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let i = 0;
      for (const [g, q] of l) {
        P.set(g.attributes.position.array, i * 3); N.set(g.attributes.normal.array, i * 3);
        const k = g.attributes.position.count, ny = g.attributes.normal;
        for (let j = 0; j < k; j++) { const c = q.topo && ny.getY(j) > .45 ? q.topo : q.c; C[(i + j) * 3] = c.r; C[(i + j) * 3 + 1] = c.g; C[(i + j) * 3 + 2] = c.b; }
        i += k; g.dispose();
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
      return g;
    }
  }
  const m = () => new Mod(), PI = Math.PI;
  const folhaV = '#4fae35', folhaE = '#2f8a2c', mad = '#a9672f', madE = '#7c4520', metal = '#c3cad4';

  const CORC = { nabo: '#ec8fbe', batata: '#c98f4e', milho: '#ffcf33', tomate: '#ee3f2f', couve: '#7fdcd8', abobora: '#ff8a1f', morango: '#ee2f4b', berinjela: '#7a3fa8', melancia: '#3fa83f', florgelo: '#9fe8ff', uva: '#8f48c0', estrela: '#ffd93d' };
  const folhas = (x, y, z, n, h, cor = folhaV) => { const o = m(); for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + .4; o.esf(i % 2 ? cor : folhaE, x + Math.cos(a) * h * .32, y + h * .45, z + Math.sin(a) * h * .32, [h * .15, h * .55, h * .07], { rot: [Math.sin(a) * .6, -a, -Math.cos(a) * .6] }); } return o; };

  const I = {
    nabo: () => m().esf('#fff4f2', 0, 0, 0, [.42, .4, .42]).esf(CORC.nabo, 0, .1, 0, [.425, .32, .425]).cil('#fff4f2', 0, -.5, 0, .1, .01, .35).mais(folhas(0, .3, 0, 6, .7)),
    batata: () => m().esf(CORC.batata, 0, 0, 0, [.5, .36, .38], { rot: [0, 0, .3] }).esf('#dcaa68', -.12, .1, .06, [.36, .27, .34], { rot: [0, 0, .3] }).esf('#8f5f2c', .15, .12, .33, .04).esf('#8f5f2c', -.2, -.05, .33, .04).esf('#8f5f2c', .3, .2, .2, .035),
    milho: () => { const o = m().esf('#ffbd1f', 0, .05, 0, [.22, .58, .22]); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const y = -.35 + j * .11, r = .21 * Math.sqrt(Math.max(.05, 1 - (y / .6) ** 2)) + .02, a = (i + (j % 2) / 2) / 9 * PI * 2; o.esf(CORC.milho, Math.cos(a) * r, y + .05, Math.sin(a) * r, .066); } return o.esf(folhaV, -.2, -.25, .05, [.13, .45, .2], { rot: [0, 0, .3] }).esf(folhaE, .2, -.25, .05, [.13, .42, .2], { rot: [0, 0, -.3] }); },
    tomate: () => { const o = m().esf(CORC.tomate, 0, 0, 0, [.46, .4, .46]); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; o.esf(folhaE, Math.cos(a) * .16, .38, Math.sin(a) * .16, [.17, .035, .06], { rot: [0, -a, -.25] }); } return o.cil(folhaE, 0, .45, 0, .035, .05, .16); },
    couve: () => { const o = m().esf('#e6fbf6', 0, .02, 0, .32); for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + k * .5; o.esf(k ? CORC.couve : '#b5efe8', Math.cos(a) * (.2 + k * .13), -.02 - k * .09, Math.sin(a) * (.2 + k * .13), [.09, .32, .25], { rot: [0, -a, -.35 - k * .35] }); } return o; },
    abobora: () => { const o = m(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; o.esf(i % 2 ? CORC.abobora : '#f57a12', Math.cos(a) * .24, 0, Math.sin(a) * .24, [.26, .37, .26]); } return o.cil('#5d8a2e', .02, .42, 0, .05, .08, .24, { rot: [0, 0, -.25] }).tor(folhaV, .2, .4, .05, .09, .02); },
    morango: () => { const o = m().esf(CORC.morango, 0, .08, 0, [.38, .32, .38]).cil(CORC.morango, 0, -.2, 0, .355, .05, .5, { seg: 18 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const y = .1 - j * .14, r = [.385, .36, .29, .2][j], a = (i + (j % 2) / 2) / 7 * PI * 2; o.esf('#ffe27a', Math.cos(a) * r, y, Math.sin(a) * r, [.022, .035, .022]); } for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; o.esf(folhaV, Math.cos(a) * .17, .36, Math.sin(a) * .17, [.18, .035, .08], { rot: [0, -a, -.35] }); } return o; },
    berinjela: () => m().esf(CORC.berinjela, 0, -.15, 0, [.32, .36, .32]).cil(CORC.berinjela, .05, .12, 0, .16, .29, .4, { rot: [0, 0, -.2] }).esf('#a86bd0', -.12, -.05, .22, [.06, .16, .05]).meia(folhaE, .09, .28, 0, [.2, .14, .2], { rot: [0, 0, -.2] }).cil(folhaE, .15, .46, 0, .04, .05, .18, { rot: [0, 0, -.4] }),
    melancia: () => { const o = m().esf('#49b34a', 0, 0, 0, [.48, .42, .42]); for (let i = 0; i < 9; i++) o.tor('#1f6e30', 0, 0, 0, .425, .022, { rot: [0, i / 9 * PI, 0] }); return o.cil('#5d8a2e', 0, .45, 0, .03, .04, .12); },
    florgelo: () => { const o = m().esf('#ffe27a', 0, 0, .06, .15); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; o.gema(i % 2 ? '#dff8ff' : '#8fdcff', Math.cos(a) * .3, Math.sin(a) * .3, 0, [.27, .13, .08], { rot: [0, 0, a] }); } return o; },
    uva: () => { const o = m(); [[0, 7, .26], [1, 6, .23], [2, 5, .18], [3, 3, .1], [4, 1, 0]].forEach(([j, n, r]) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + j; o.esf((i + j) % 3 ? CORC.uva : '#a865d6', Math.cos(a) * r, .2 - j * .17, Math.sin(a) * r, .13); } }); return o.esf('#a865d6', 0, .25, 0, .14).cil(madE, 0, .43, 0, .03, .03, .25).esf(folhaV, .17, .4, .05, [.2, .04, .15], { rot: [.3, 0, -.3] }); },
    estrela: () => { const o = m().esf('#ffcb2a', 0, 0, 0, [.24, .24, .2]); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + PI / 2; o.gema(i % 2 ? '#ffd93d' : '#ffe56b', Math.cos(a) * .27, Math.sin(a) * .27, 0, [.3, .15, .18], { rot: [0, 0, a] }); } return o; },
    ovo: () => m().esf('#fff3de', 0, -.05, 0, [.34, .36, .34]).esf('#fff3de', 0, .06, 0, [.28, .42, .28]),
    leite: () => m().cil('#ffffff', 0, -.12, 0, .26, .27, .6, { seg: 20 }).cil('#5bb4ee', 0, -.12, 0, .275, .28, .24, { seg: 20 }).cil('#ffffff', 0, .25, 0, .14, .26, .16, { seg: 20 }).cil('#ffffff', 0, .37, 0, .13, .13, .12).cil('#ee4c3c', 0, .46, 0, .16, .16, .09),
    la: () => { const o = m(); [[0, 0, 0, .3], [.26, -.05, .05, .22], [-.26, -.05, .05, .22], [.12, .2, .05, .2], [-.13, .2, 0, .21], [.05, -.1, .24, .2], [-.15, -.12, .2, .18], [.1, -.18, 0, .2]].forEach(([x, y, z, r], i) => o.esf(i % 2 ? '#fff8ec' : '#f1e6d6', x, y, z, r)); return o; },
    trufa: () => m().pedra('#6b4630', 0, 0, 0, [.4, .34, .38]).pedra('#83583c', .1, .1, .1, [.28, .26, .28]),
    flor: () => { const o = m().cil(folhaE, 0, -.25, 0, .025, .03, .6).esf(folhaV, .13, -.3, 0, [.15, .04, .07], { rot: [0, 0, .5] }).esf('#ffd23f', 0, .15, .05, .1); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; o.esf('#ff7fb0', Math.cos(a) * .2, .15 + Math.sin(a) * .2, 0, [.15, .1, .05], { rot: [0, 0, a] }); } return o; },
    cogumelo: () => m().cil('#fff0d8', 0, -.2, 0, .13, .18, .45).meia('#ef4a35', 0, -.02, 0, [.46, .42, .46]).cil('#ffe0c0', 0, -.03, 0, .44, .36, .05, { seg: 20 }).esf('#fff', .1, .3, .22, [.1, .08, .08]).esf('#fff', -.2, .2, .25, [.08, .08, .06]).esf('#fff', .3, .1, .22, [.07, .07, .06]).esf('#fff', -.05, .39, -.02, [.09, .04, .09]),
    mel: () => { const o = m(); [[0, 0], [.3, 0], [-.3, 0], [.15, .26], [-.15, .26], [.15, -.26], [-.15, -.26]].forEach(([x, y], i) => o.cil('#f0a01c', x, y, 0, .17, .17, .2, { seg: 6, rot: [PI / 2, 0, 0], flat: true }).cil(i % 3 ? '#ffd24a' : '#ffb52a', x, y, .02, .125, .125, .2, { seg: 6, rot: [PI / 2, 0, 0], flat: true })); return o.esf('#ffb52a', .18, -.46, .05, [.06, .1, .06]); },
    ametista: () => m().pedra('#8d8f9c', 0, -.34, 0, [.4, .15, .3]).gema('#a855e0', 0, .06, 0, [.16, .5, .16]).gema('#c98af2', .2, -.06, .05, [.12, .34, .12], { rot: [0, 0, -.4] }).gema('#8a3cc4', -.2, -.08, .05, [.12, .34, .12], { rot: [0, 0, .4] }),
    rubi: () => m().cil('#f0304a', 0, .13, 0, .27, .42, .16, { seg: 8, flat: true }).cil('#d41f3a', 0, -.15, 0, .42, .02, .42, { seg: 8, flat: true }).cil('#ff8a98', 0, .215, 0, .24, .26, .02, { seg: 8, flat: true }),
    madeira: () => { const o = m(); [[-.18, -.15], [.18, -.15], [0, .15]].forEach(([y, z]) => o.cil('#a8672f', 0, z, y, .18, .18, .85, { rot: [0, 0, PI / 2] }).cil('#f0c98a', 0, z, y, .145, .145, .87, { rot: [0, 0, PI / 2] }).cil('#cf9a55', 0, z, y, .07, .07, .88, { rot: [0, 0, PI / 2] })); return o; },
    pedra: () => m().pedra('#9aa3ad', 0, -.05, 0, [.44, .34, .4]).pedra('#b7bfc8', .22, -.2, .22, [.2, .17, .18]),
    conserva: c => m().cil(c || '#ee2f4b', 0, -.08, 0, .32, .3, .6, { seg: 20 }).cil('#e8fbff', 0, -.39, 0, .31, .31, .04, { seg: 20 }).cil('#fff6e0', 0, -.08, 0, .328, .318, .26, { seg: 20 }).esf(c || '#ee2f4b', 0, -.08, .3, [.1, .1, .05]).cil('#f0c04a', 0, .3, 0, .34, .34, .13, { seg: 20 }).cil('#d99a2a', 0, .37, 0, .29, .33, .05, { seg: 20 }),
    peixe: (a, b) => m().esf(a, 0, 0, 0, [.46, .27, .17]).esf(b, .02, -.07, 0, [.4, .2, .165]).cil(a, -.5, .02, 0, .26, .04, .28, { rot: [0, 0, PI / 2], seg: 3 }).esf(a, 0, .25, 0, [.2, .1, .03], { rot: [0, 0, .2] }).esf(a, .02, -.03, .17, [.12, .06, .03], { rot: [0, 0, .5] }).esf('#fff', .28, .06, .125, .06).esf('#222', .3, .06, .165, .035),
    minerio: (a, b) => m().pedra('#8a8f9b', 0, -.05, 0, [.44, .36, .4]).gema(a, .15, .12, .27, .16).gema(b, -.18, .08, .3, .13).gema(a, -.1, .28, .08, .15).gema(b, .28, -.12, .28, .1).gema(a, -.3, -.13, .2, .1),
    g: () => m().cil('#f5a71b', 0, 0, 0, .45, .45, .13, { seg: 28, rot: [PI / 2, 0, 0] }).cil('#ffd84a', 0, 0, .012, .37, .37, .13, { seg: 28, rot: [PI / 2, 0, 0] }).esf('#f5a71b', 0, .07, .08, [.09, .17, .03], { rot: [0, 0, 0] }).esf('#f5a71b', .1, -.08, .08, [.13, .06, .03], { rot: [0, 0, .6] }).esf('#f5a71b', -.1, -.08, .08, [.13, .06, .03], { rot: [0, 0, -.6] }),
    coracao: () => m().add(geo('coracao', () => { const h = new T.Shape(); h.moveTo(0, -.42); h.bezierCurveTo(-.62, .02, -.5, .42, -.24, .42); h.bezierCurveTo(-.08, .42, 0, .3, 0, .22); h.bezierCurveTo(0, .3, .08, .42, .24, .42); h.bezierCurveTo(.5, .42, .62, .02, 0, -.42); const g = new T.ExtrudeGeometry(h, { depth: .1, bevelSize: .06, bevelThickness: .08, bevelSegments: 4, curveSegments: 12 }); g.translate(0, 0, -.05); return g; }), '#f2283f', [0, 0, 0], [1, 1, 1]),
    enxada: () => m().cil(mad, 0, 0, 0, .05, .055, 1.1, { rot: [0, 0, -.6] }).cx(metal, .2, .5, 0, .38, .1, .26, { rot: [0, 0, -.75] }).cx('#98a2b0', .05, .36, 0, .1, .22, .26, { rot: [0, 0, -.5] }),
    regador: () => m().cil('#3f9be0', 0, -.1, 0, .28, .32, .48, { seg: 20 }).tor('#2b78b8', 0, .15, 0, .27, .035, { rot: [PI / 2, 0, 0] }).cil('#3f9be0', .43, .02, 0, .05, .08, .5, { rot: [0, 0, -.8] }).cil('#ffd24a', .62, .2, 0, .14, .06, .1, { rot: [0, 0, -.8] }).tor('#2b78b8', -.2, .12, 0, .26, .04, { arco: 3.6, rot: [0, 0, .8] }),
    foice: () => m().cil(mad, -.12, -.28, 0, .05, .06, .5, { rot: [0, 0, .35] }).tor(metal, .02, .16, 0, .3, .05, { arco: 3.7, rot: [0, 0, -.9] }),
    machado: () => m().cil(mad, 0, -.05, 0, .05, .06, 1.05, { rot: [0, 0, -.5] }).cx('#e0483a', .19, .33, 0, .2, .24, .13, { rot: [0, 0, -.5] }).cil(metal, .38, .22, 0, .24, .24, .09, { seg: 3, rot: [PI / 2, 2.6, 0], flat: true }),
    picareta: () => m().cil(mad, 0, -.08, 0, .05, .06, 1.05, { rot: [0, 0, -.5] }).tor(metal, -.02, -.02, 0, .5, .06, { arco: 1.7, rot: [0, 0, .2] }),
    vara: () => m().cil(mad, 0, 0, 0, .02, .05, 1.3, { rot: [0, 0, -.7] }).cil('#5a5f6b', -.24, -.33, .05, .09, .09, .08, { rot: [PI / 2, 0, 0] }).cil('#ddd', .42, .17, 0, .008, .008, .65).esf('#ee3f2f', .42, -.18, 0, .08).esf('#fff', .42, -.13, 0, .07),
    irrigador: () => m().cil('#9aa5b2', 0, -.35, 0, .22, .28, .12).cil(metal, 0, -.12, 0, .06, .07, .45).cx('#f0b429', 0, .14, 0, .5, .1, .1).esf('#9aa5b2', 0, .2, 0, .1).esf('#7fd0ff', .38, .26, 0, [.05, .08, .05]).esf('#7fd0ff', -.38, .26, 0, [.05, .08, .05]).esf('#7fd0ff', .46, .08, 0, [.05, .08, .05]).esf('#7fd0ff', -.46, .08, 0, [.05, .08, .05]),
    adubo: () => { const o = m(); for (let i = 0; i < 3; i++) o.cx(mad, 0, -.32 + i * .19, .32, .8, .15, .06).cx(mad, 0, -.32 + i * .19, -.32, .8, .15, .06).cx(madE, .38, -.32 + i * .19, 0, .06, .15, .64).cx(madE, -.38, -.32 + i * .19, 0, .06, .15, .64); return o.meia('#5a3820', 0, .05, 0, [.35, .22, .29]).mais(folhas(.05, .2, 0, 4, .32)); },
    botas: () => { const b = () => m().cil('#a8602c', 0, .08, 0, .15, .15, .5).esf('#a8602c', 0, -.2, .1, [.16, .14, .26]).cx('#4f2d18', 0, -.33, .08, .32, .08, .52).cil('#f0d2a0', 0, .33, 0, .17, .17, .08); return m().mais(b(), -.2, 0, 0).mais(b(), .2, 0, .06); },
    canteiro: () => { const o = m().cx('#7a4a26', 0, -.2, 0, .95, .22, .95); for (let i = 0; i < 3; i++) o.cx('#94602f', 0, -.09, -.28 + i * .28, .82, .12, .17); for (let i = 0; i < 4; i++) o.mais(folhas(i % 2 ? .22 : -.22, -.05, i > 1 ? .28 : -.28, 4, .42)); return o; },
    bau: () => { const o = m().cx(mad, 0, -.16, 0, .9, .42, .6).cil('#c07a3a', 0, .06, 0, .3, .3, .9, { rot: [0, 0, PI / 2], seg: 20 }); [-.36, .36].forEach(x => o.cil('#f0b429', x, .06, 0, .315, .315, .09, { rot: [0, 0, PI / 2], seg: 20 }).cx('#f0b429', x, -.16, 0, .09, .43, .62)); return o.cx('#ffd84a', 0, 0, .33, .16, .2, .06); },
    carta: () => m().mais(folhas(0, .02, 0, 6, .55)).cil(madE, 0, -.02, 0, .05, .07, .3).cil('#c96a3c', 0, -.3, 0, .3, .2, .34, { seg: 18 }).cil('#dd8050', 0, -.14, 0, .33, .33, .09, { seg: 18 }).esf('#ffd84a', 0, .42, 0, .13).esf('#ffef9a', .03, .46, .08, .05),
  };
  const PX = { sardinha: ['#7fa6c4', '#e2eef5'], tilapia: ['#8a9a72', '#e2e0b8'], truta: ['#c27a4a', '#ffc2a8'], tucunare: ['#d6bd2a', '#fff09a'], dourado: ['#f5a01c', '#ffe27a'], pirarucu: ['#8a3f3c', '#ee6a55'], peixelua: ['#5a66e0', '#e0f0ff'] };
  for (const k in PX) I[k] = () => I.peixe(...PX[k]);
  const MN = { cobre: ['#e8803c', '#ffa86a'], ferro: ['#dfe6f0', '#b9c6d8'], ouro: ['#ffc928', '#ffe27a'], estelar: ['#7f6bff', '#b8f0ff'] };
  for (const k in MN) I[k] = () => I.minerio(...MN[k]);
  for (const k in CORC) I['c_' + k] = () => I.conserva(CORC[k]);

  /* ---- gente: partes separadas para animar ---- */
  const cabeca = (c, i = 0) => {
    const o = m().esf(c.s, 0, 0, 0, [.27, .26, .25]).esf('#2b1c18', -.1, -.01, .232, [.032, .05, .02]).esf('#2b1c18', .1, -.01, .232, [.032, .05, .02]).esf('#ff9d86', -.17, -.08, .19, [.045, .03, .03]).esf('#ff9d86', .17, -.08, .19, [.045, .03, .03]).esf(c.s, 0, -.05, .25, [.03, .025, .03]).esf('#a8493c', 0, -.125, .222, [.045, .013, .015]);
    o.esf(c.h, 0, .07, -.05, [.295, .25, .265]).esf(c.h, -.12, .17, .13, [.15, .08, .12], { rot: [0, 0, .4] }).esf(c.h, .12, .17, .13, [.15, .08, .12], { rot: [0, 0, -.4] });
    if (c.longo) o.esf(c.h, -.24, -.1, -.03, [.09, .24, .13]).esf(c.h, .24, -.1, -.03, [.09, .24, .13]).esf(c.h, 0, -.12, -.17, [.22, .25, .1]);
    if (c.barba) o.esf(c.h, 0, -.17, .13, [.2, .12, .13]);
    if (c.chapeu) o.cil('#f2cd6a', 0, .17, 0, .46, .47, .04, { seg: 24 }).cil('#f2cd6a', 0, .28, -.01, .2, .27, .22, { seg: 20 }).cil(c.chapeu, 0, .21, 0, .272, .28, .07, { seg: 20 });
    return o;
  };
  const corpo = c => m().cil(c.c, 0, .47, 0, .15, .2, .32, { seg: 16 }).esf(c.c, 0, .6, 0, [.17, .1, .14]).cil(c.p || '#3f62a8', 0, .37, 0, .205, .2, .16, { seg: 16 }).cx(c.p || '#3f62a8', 0, .5, .15, .2, .18, .05).cx(c.p || '#3f62a8', -.09, .6, .05, .05, .06, .24).cx(c.p || '#3f62a8', .09, .6, .05, .05, .06, .24).mais(cabeca(c), 0, .9, 0);
  const perna = c => m().cil(c.p || '#3f62a8', 0, -.08, 0, .08, .08, .18).esf('#5f3820', 0, -.2, .03, [.09, .08, .13]);
  const braco = c => m().cil(c.c, 0, -.08, 0, .06, .065, .2).esf(c.s, 0, -.21, 0, .065);
  const CORES = [{ h: '#7a4322', s: '#ffcfa3', c: '#e2483a', chapeu: '#d13c34' }, ...D.AJUDANTES.map((a, i) => [
    { h: '#33231e', s: '#b97a4c', c: '#3f86d8', p: '#6b4a34' }, { h: '#b5431f', s: '#ffd3b0', c: '#f08c2a', p: '#3a7a6a', longo: 1 }, { h: '#1f1816', s: '#85512f', c: '#8a58c4', chapeu: '#7446ac' }, { h: '#e3a53a', s: '#ffd9b5', c: '#f2c52e', p: '#a8486a', longo: 1 }][i])];

  const B = {
    galinha: () => m().esf('#fffaf0', 0, .24, 0, [.17, .17, .22]).esf('#fffaf0', 0, .42, .15, [.1, .12, .1]).esf('#fffaf0', 0, .34, -.2, [.05, .13, .1], { rot: [-.6, 0, 0] }).esf('#efe4d0', -.16, .25, -.02, [.04, .1, .14]).esf('#efe4d0', .16, .25, -.02, [.04, .1, .14]).esf('#ee3a30', 0, .54, .14, [.025, .06, .07]).cil('#ffab2e', 0, .41, .27, .005, .035, .08, { rot: [PI / 2, 0, 0] }).esf('#ee3a30', 0, .33, .24, [.025, .04, .02]).esf('#222', -.07, .45, .22, .018).esf('#222', .07, .45, .22, .018).cil('#ffab2e', -.06, .05, 0, .015, .015, .12).cil('#ffab2e', .06, .05, 0, .015, .015, .12),
    vaca: () => { const o = m().cx('#fffaf2', 0, .52, 0, .5, .48, .86, { b: .18 }).esf('#5a3a2c', -.22, .58, .12, [.07, .16, .17]).esf('#5a3a2c', .22, .52, -.18, [.07, .18, .19]).esf('#5a3a2c', .05, .74, -.05, [.17, .06, .18]).cx('#fffaf2', 0, .74, .53, .32, .34, .32, { b: .12 }).cx('#ffb3b8', 0, .64, .67, .3, .18, .16, { b: .07 }).esf('#222', -.12, .79, .69, .03).esf('#222', .12, .79, .69, .03).esf('#5a3a2c', -.22, .82, .5, [.1, .05, .04]).esf('#5a3a2c', .22, .82, .5, [.1, .05, .04]).cil('#f0dcb8', -.1, .95, .5, .01, .035, .12).cil('#f0dcb8', .1, .95, .5, .01, .035, .12).esf('#ffb3b8', 0, .3, -.18, [.12, .08, .12]).cil('#fffaf2', 0, .52, -.46, .015, .02, .35).esf('#5a3a2c', 0, .34, -.46, .045); [[-.16, .28], [.16, .28], [-.16, -.28], [.16, -.28]].forEach(([x, z]) => o.cil('#fffaf2', x, .18, z, .07, .07, .28).cil('#4a3028', x, .04, z, .075, .08, .08)); return o; },
    ovelha: () => { const o = m().esf('#fff6e8', 0, .45, 0, [.27, .25, .36]); for (let i = 0; i < 22; i++) { const a = i * 2.4, y = -.8 + i / 21 * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y * .8)); o.esf(i % 3 ? '#fff8ec' : '#f3e8d6', Math.cos(a) * r * .24, .46 + y * .2, Math.sin(a) * r * .33, .12); } o.esf('#4a3a38', 0, .55, .42, [.12, .15, .14]).esf('#fff8ec', 0, .69, .36, .11).esf('#4a3a38', -.15, .58, .38, [.08, .035, .04]).esf('#4a3a38', .15, .58, .38, [.08, .035, .04]).esf('#fff', -.06, .58, .54, .028).esf('#fff', .06, .58, .54, .028).esf('#111', -.06, .58, .565, .016).esf('#111', .06, .58, .565, .016); [[-.12, .2], [.12, .2], [-.12, -.2], [.12, -.2]].forEach(([x, z]) => o.cil('#4a3a38', x, .12, z, .04, .04, .25)); return o; },
    porco: () => { const o = m().esf('#ffa9b6', 0, .36, 0, [.27, .25, .38]).esf('#ffa9b6', 0, .44, .33, [.2, .19, .18]).cil('#f57f92', 0, .41, .51, .08, .09, .08, { rot: [PI / 2, 0, 0] }).esf('#a8485c', -.03, .41, .555, .015).esf('#a8485c', .03, .41, .555, .015).esf('#222', -.09, .5, .48, .02).esf('#222', .09, .5, .48, .02).cil('#f57f92', -.12, .62, .32, .005, .07, .14, { rot: [.4, 0, .2], seg: 4 }).cil('#f57f92', .12, .62, .32, .005, .07, .14, { rot: [.4, 0, -.2], seg: 4 }).tor('#f57f92', 0, .42, -.4, .05, .015); [[-.14, .2], [.14, .2], [-.14, -.2], [.14, -.2]].forEach(([x, z]) => o.cil('#f57f92', x, .1, z, .06, .055, .2)); return o; },
  };

  /* ---- plantas em crescimento ---- */
  const itens = {}, item = k => itens[k] || (itens[k] = I[k]());
  const TIPO = { nabo: 'raiz', batata: 'raiz', couve: 'cabeca', milho: 'alto', tomate: 'estaca', uva: 'estaca', berinjela: 'estaca', abobora: 'rama', melancia: 'rama', morango: 'moita', florgelo: 'flor', estrela: 'estaca' };
  const planta = (k, pronta) => {
    const t = TIPO[k], o = m(), it = pronta ? item(k) : null, V = k === 'florgelo' ? '#58b8a8' : folhaV;
    if (t === 'raiz') [[-.22, -.2], [.22, -.2], [-.22, .22], [.22, .22]].forEach(([x, z]) => pronta ? (k === 'nabo' ? o.mais(it, x, .14, z, .42) : o.mais(folhas(x, 0, z, 6, .42)).mais(it, x + .06, .09, z + .1, .3)) : o.mais(folhas(x, 0, z, 6, .42)));
    if (t === 'cabeca') pronta ? o.mais(it, 0, .24, 0, .85) : o.mais(folhas(0, 0, 0, 8, .55, '#7fd0b0'));
    if (t === 'alto') [[-.22, -.15], [.22, .05], [-.05, .25]].forEach(([x, z], i) => { o.cil(folhaV, x, .5, z, .025, .04, 1); for (let j = 0; j < 5; j++) o.esf(j % 2 ? folhaV : folhaE, x + Math.cos(j * 2.4) * .14, .2 + j * .17, z + Math.sin(j * 2.4) * .14, [.2, .025, .055], { rot: [0, -j * 2.4, .5] }); o.cil('#e8c65a', x, 1.07, z, .01, .05, .16); if (pronta) o.mais(it, x + .1, .55 + i * .05, z + .08, .4, 0, 0, -.25); });
    if (t === 'estaca') { o.cil(mad, 0, .5, 0, .03, .035, 1.02); for (let j = 0; j < 9; j++) { const a = j * 2.1; o.esf(j % 2 ? folhaV : folhaE, Math.cos(a) * .17, .2 + j * .09, Math.sin(a) * .17, [.19, .1, .14], { rot: [0, -a, .2] }); } if (pronta) [[.24, .35, .2], [-.24, .5, .18], [.05, .72, .27], [.2, .62, -.18]].forEach(q => o.mais(it, ...q, .36, q[0])); }
    if (t === 'rama') { for (let j = 0; j < 9; j++) { const a = j * 2.4, r = .12 + j * .035; o.esf(j % 2 ? folhaV : folhaE, Math.cos(a) * r, .1 + (j % 3) * .04, Math.sin(a) * r, [.17, .035, .15], { rot: [.2, a, .15] }); } if (pronta) o.mais(it, 0, .28, 0, .78); }
    if (t === 'moita') { for (let j = 0; j < 14; j++) { const a = j * 2.4, r = .06 + j * .022; o.esf(j % 2 ? folhaV : folhaE, Math.cos(a) * r, .3 - j * .012, Math.sin(a) * r, [.16, .05, .13], { rot: [Math.sin(a) * .5, -a, -Math.cos(a) * .3] }); } if (pronta) [[.3, .2], [-.28, .22], [.05, .36], [-.3, -.15], [.3, -.12]].forEach(([x, z]) => o.mais(it, x, .2, z, .32)); }
    if (t === 'flor') { [[-.2, -.12], [.2, 0], [-.02, .24]].forEach(([x, z], i) => { o.cil('#4fa890', x, .3, z, .02, .03, .6).esf(V, x + .1, .2, z, [.13, .03, .06], { rot: [0, 0, .5] }).esf(V, x - .1, .3, z, [.13, .03, .06], { rot: [0, 0, -.5] }); pronta ? o.mais(it, x, .66 + i * .04, z + .05, .5, 0, -.5) : o.esf('#a8e8f5', x, .62, z, [.06, .09, .06]); }); }
    return o;
  };

  /* ---- construções ---- */
  const janela = (o, luz, x, y, z, w = .5, h = .5) => { o.cx('#fff1d2', x, y, z, w + .14, h + .14, .08); luz.cx('#ffffff', x, y, z + .025, w, h, .06, { b: .02 }); o.cx('#fff1d2', x, y, z + .05, .05, h, .05, { b: .01 }).cx('#fff1d2', x, y, z + .05, w, .05, .05, { b: .01 }); };
  const telhado = (o, w, d, h, y, cor, cor2, neve) => { // duas águas com fileiras de telhas
    const n = 6, L = Math.hypot(d / 2, h), a = Math.atan2(h, d / 2);
    for (const s of [1, -1]) for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, z = s * (d / 2) * t, yy = y + h * (1 - t);
      const q = Math.round(w / .34); for (let k = 0; k < q; k++) o.cx(neve ? (i === n - 1 && k % 2 ? cor : '#f6fbff') : (k + i) % 3 ? cor : cor2, -w / 2 + (k + .5) * w / q, yy + .05 + (k % 2) * .012, z, w / q + .01, .1, L / n + .1, { rot: [s * a + s * .08, 0, 0], b: .03 });
    }
    o.cx(neve ? '#ffffff' : cor2, 0, y + h + .1, 0, w + .1, .16, .22);
  };
  const toras = (o, w, h, d, c1, c2) => { const n = Math.round(h / .22); for (let i = 0; i < n; i++) o.cx(i % 2 ? c1 : c2, 0, (i + .5) * h / n, 0, w, h / n + .015, d, { b: .05 }); for (const x of [-1, 1]) for (const z of [-1, 1]) o.cx('#8a4a22', x * w / 2, h / 2, z * d / 2, .2, h + .04, .2); };
  const oitao = (o, w, h, d, y, cor) => { const n = 6; for (let i = 0; i < n; i++) { const t = (i + .5) / n; o.cx(cor, 0, y + h * t, 0, w, h / n + .02, d * (1 - t), { b: .03 }); } };
  const porta = (o, x, z, w = .62, h = 1.05, cor = '#8a4a22') => { o.cx('#fff1d2', x, h / 2 + .03, z, w + .16, h + .1, .08).cx(cor, x, h / 2, z + .04, w, h, .07); for (let i = 1; i < 3; i++) o.cx('#6a3517', x - w / 2 + i * w / 3, h / 2, z + .075, .025, h - .05, .02, { b: .005 }); o.esf('#ffd84a', x + w * .32, h * .48, z + .1, .045); };
  const casa = neve => {
    const o = m(), l = m();
    o.cx('#9a9186', 0, .06, 0, 4.1, .2, 2.5); toras(o, 3.9, 1.5, 2.2, '#f0b060', '#e8a24e'); oitao(o, 3.7, 1.15, 2.2, 1.5, '#e8a24e'); telhado(o, 4.5, 3, 1.45, 1.35, '#e0402e', '#c22f24', neve);
    porta(o, .75, 1.12); janela(o, l, -.95, .85, 1.12, .62, .5); janela(o, l, -.05, .85, 1.12, .4, .5); janela(o, l, 1.55, .85, 1.12, .36, .5);
    // mansarda, chaminé, varanda e floreira
    o.cx('#f0b060', -.7, 2.05, .75, .95, .75, .9); for (const s of [1, -1]) o.cx(neve ? '#f6fbff' : '#e0402e', -.7 + s * .3, 2.58, .8, .8, .1, 1.15, { rot: [0, 0, -s * .65] }); janela(o, l, -.7, 2.1, 1.2, .45, .4);
    o.cx('#a89a8c', 1.3, 2.5, -.3, .5, 1.3, .5).cx('#8a7c70', 1.3, 3.15, -.3, .62, .16, .62); for (let i = 0; i < 8; i++) o.cx('#bfb2a4', 1.3 + (i % 2 ? .13 : -.12), 2.2 + Math.floor(i / 2) * .25, -.03, .2, .11, .05);
    o.cx(mad, .75, .1, 1.65, 1.7, .16, .95).cx(mad, .75, .04, 2.2, 1.1, .1, .3); for (const x of [-.02, 1.52]) o.cx('#fff1d2', x, .8, 2, .11, 1.4, .11); o.cx(neve ? '#f6fbff' : '#e0402e', .75, 1.55, 1.65, 1.95, .1, 1.15, { rot: [.22, 0, 0] });
    o.cx(madE, -.95, .5, 1.24, .8, .16, .2); for (let i = 0; i < 6; i++) o.esf(['#ff6f9f', '#ffd84a', '#ff5a48'][i % 3], -1.27 + i * .13, .64, 1.27, .08).esf(folhaV, -1.24 + i * .12, .57, 1.27, .07);
    return [o, l];
  };
  const estabulo = neve => {
    const o = m(), l = m(); toras(o, 3.6, 1.6, 2.4, '#d6382c', '#c22f26'); oitao(o, 3.4, 1.3, 2.4, 1.6, '#c22f26'); telhado(o, 4.1, 3.1, 1.6, 1.45, '#8a5a44', '#6f4535', neve);
    o.cx('#fff1d2', 0, .7, 1.22, 1.6, 1.42, .08).cx('#a52820', 0, .68, 1.26, 1.44, 1.3, .06); for (const s of [1, -1]) { o.cx('#fff1d2', s * .36, .68, 1.31, .08, 1.45, .04, { rot: [0, 0, .5] }).cx('#fff1d2', s * .36, .68, 1.31, .08, 1.45, .04, { rot: [0, 0, -.5] }); janela(o, l, s * 1.3, .95, 1.22, .42, .42); } o.cx('#fff1d2', 0, .68, 1.32, .07, 1.32, .04);
    return [o, l];
  };
  const galinheiro = neve => {
    const o = m(), l = m(); for (const x of [-.85, .85]) for (const z of [-.6, .6]) o.cx(madE, x, .15, z, .14, .4, .14); const c = m(); toras(c, 2.1, 1.05, 1.5, '#ffe0a0', '#f6cf86'); oitao(c, 1.95, .85, 1.5, 1.05, '#f6cf86'); telhado(c, 2.5, 2.1, 1.05, .95, '#f08a24', '#d8701a', neve); porta(c, -.5, .76, .45, .7); janela(c, l, .45, .6, .76, .4, .36);
    o.mais(c, 0, .3, 0); l.p.forEach(q => q.m.premultiply(new T.Matrix4().makeTranslation(0, .3, 0))); o.cx(mad, -.5, .17, 1.15, .45, .06, .85, { rot: [.38, 0, 0] }); return [o, l];
  };
  const silo = neve => { const o = m(); for (let i = 0; i < 9; i++) o.cil(i % 2 ? '#c9583c' : '#b84a32', 0, .17 + i * .33, 0, .72, .72, .33, { seg: 20 }); for (let i = 0; i < 4; i++) o.tor('#8a8f98', 0, .5 + i * .75, 0, .73, .035, { rot: [PI / 2, 0, 0] }); return o.meia(neve ? '#f6fbff' : '#e0402e', 0, 3.1, 0, [.8, .7, .8]).cil('#c22f24', 0, 3.1, 0, .82, .82, .1, { seg: 20 }).esf('#ffd84a', 0, 3.85, 0, .1); };
  const moinho = () => { const o = m(); for (let i = 0; i < 8; i++) { const r = 1 - i * .055; o.cil(i % 2 ? '#fff0d0' : '#f3dcae', 0, .2 + i * .4, 0, r - .05, r, .41, { seg: 14 }); } porta(o, 0, .97, .6, .95); return o.cil('#e0402e', 0, 3.75, 0, .06, .85, .95, { seg: 14 }).cil(madE, 0, 3.15, .8, .09, .09, .5, { rot: [PI / 2, 0, 0] }); };
  const helice = () => { const o = m().esf('#ffd84a', 0, 0, .06, .15); for (let i = 0; i < 4; i++) { const h = m().cx(mad, 0, .9, 0, .08, 1.7, .07).cx('#fff8e6', .2, 1.05, 0, .36, 1.25, .03); for (let k = 0; k < 4; k++) h.cx(mad, .2, .55 + k * .33, .02, .38, .04, .03, { b: .01 }); o.mais(h, 0, 0, 0, 1, 0, 0, i * PI / 2); } return o; };
  const cercaH = () => m().cx('#b06a2c', 0, .3, 0, .17, .66, .17).esf('#c98240', 0, .64, 0, [.11, .07, .11]).cx('#c98240', .5, .46, 0, 1, .1, .08).cx('#c98240', .5, .24, 0, 1, .1, .08);
  const barril = () => { const o = m().cil('#b06a2c', 0, .32, 0, .27, .23, .3, { seg: 16 }).cil('#b06a2c', 0, .12, 0, .23, .19, .16).cil('#b06a2c', 0, .54, 0, .23, .27, .16, { seg: 16 }).cil('#7c4520', 0, .62, 0, .2, .2, .03); [.17, .5].forEach(y => o.tor('#6b7280', 0, y, 0, .25, .025, { rot: [PI / 2, 0, 0] })); return o; };
  const caixa = () => { const o = m().cx('#c98240', 0, .3, 0, 1.05, .56, .7).cx('#e09a50', 0, .62, .02, 1.15, .12, .82, { rot: [.08, 0, 0] }); [-.4, .4].forEach(x => o.cx('#8a4a22', x, .3, .02, .12, .58, .72)); return o.cx('#ffd84a', 0, .5, .4, .2, .16, .06); };
  const lampiao = () => [m().cx(madE, 0, .65, 0, .1, 1.3, .1).cx(madE, .15, 1.25, 0, .4, .08, .08).cx('#3a3a44', .3, 1.18, 0, .2, .05, .2).cx('#3a3a44', .3, .9, 0, .18, .04, .18), m().cx('#ffffff', .3, 1.04, 0, .15, .22, .15)];
  const mina = neve => {
    const o = m(), l = m(); const c = ['#a5815c', '#8f6c4b', '#b8926a', '#7e5f44'];
    for (let i = 0; i < 46; i++) { const a = i * .618 % 1, x = -5 + a * 11.5, z = -2.6 + ruido(i, 3, 1) * 2.4, r = .7 + ruido(i, 1, 2) * .75; if (Math.abs(x) < 1.9 && z > -2.1) continue; o.pedra(c[i % 4], x, .2 + ruido(i, 7, 7) * .9 + (z < -1.2 ? .9 : 0), z, [r, r * 1.15, r], { rot: [i, i * 2, i], topo: neve ? '#f6fbff' : i % 3 ? null : '#5a9a38' }); }
    o.pedra(c[0], 0, 2.2, -1.1, [1.7, .85, .8]).pedra(c[2], -1.65, 1, -.5, [.75, 1.5, .8]).pedra(c[1], 1.65, 1, -.5, [.75, 1.5, .8]);
    o.cx('#0f0b0c', 0, .85, -.2, 1.5, 1.8, .7, { b: .02 }); for (const x of [-.78, .78]) o.cx(mad, x, .9, .25, .24, 1.85, .26); o.cx('#c07a3a', 0, 1.9, .28, 2.1, .28, .34); for (const x of [-.22, .22]) o.cx('#8a8f98', x, .05, .9, .06, .06, 1.6); for (let i = 0; i < 4; i++) o.cx(madE, 0, .02, .35 + i * .4, .75, .06, .14); l.cx('#fff', .55, 1.5, .4, .16, .22, .14); o.mais(I.ametista(), 2.1, .3, .4, .6).mais(I.minerio(...MN.ouro), -2.1, .25, .5, .7); return [o, l];
  };
  const estufa = () => { const o = m(), v = m(); o.cx('#a89a8c', 0, .15, 0, 2.7, .3, 2.1); for (let i = 0; i < 4; i++) for (const z of [-1, 1]) o.cx('#fffaf0', -1.3 + i * .867, .95, z, .09, 1.5, .09); for (const s of [-1, 1]) { o.cx('#fffaf0', 0, 1.7, s, 2.7, .1, .1); for (let i = 0; i < 4; i++) o.cx('#fffaf0', -1.3 + i * .867, 2.1, s * .5, .08, .08, 1.32, { rot: [s * .68, 0, 0] }); } o.cx('#fffaf0', 0, 2.52, 0, 2.75, .12, .12); for (let i = 0; i < 4; i++) o.mais(planta(['tomate', 'morango', 'uva', 'estrela'][i], true), -1 + i * .66, .3, .2, .9); v.cx('#fff', 0, 1, 0, 2.55, 1.4, 1.98, { b: .02 }); for (const s of [-1, 1]) v.cx('#fff', 0, 2.1, s * .5, 2.6, .04, 1.3, { rot: [s * .68, 0, 0], b: .01 }); return [o, v]; };

  /* ---- vegetação (folhas em branco: a cor vem da estação) ---- */
  const tronco = () => m().cil('#8a4f27', 0, .5, 0, .13, .22, 1.1, { seg: 9 }).cil('#8a4f27', .2, 1, 0, .06, .09, .6, { seg: 7, rot: [0, 0, -.7] }).cil('#8a4f27', -.2, .95, .05, .06, .09, .6, { seg: 7, rot: [0, 0, .7] });
  const bolota = (l, dens) => { const o = m(); l.forEach(([x, y, z, r]) => { o.pedra('#b5b5b5', x, y - .04, z, r * .98, { flat: false }); for (let i = 0; i < dens; i++) { const t = 1 - (i + .5) / dens * 1.75, f = i * 2.4, q = Math.sqrt(Math.max(0, 1 - t * t)); o.pedra(t > .35 ? '#ffffff' : t > -.2 ? '#dcdcdc' : '#a9a9a9', x + Math.cos(f) * q * r * .85, y + t * r * .85, z + Math.sin(f) * q * r * .85, r * .4, { rot: [i, i * 2, 0], flat: false }); } }); return o; };
  const copa = () => bolota([[0, 1.95, 0, .72], [-.5, 1.5, .12, .52], [.52, 1.55, .08, .52], [.05, 1.45, .45, .48]], 12);
  const arbusto = () => bolota([[0, .32, 0, .42]], 12);
  const pinha = () => { const o = m(); for (let i = 0; i < 4; i++) o.cil(i % 2 ? '#ffffff' : '#d4d4d4', 0, .9 + i * .5, 0, .06, .85 - i * .17, .85, { seg: 9, flat: true }); return o; };
  const gigante = () => m().mais(I.cogumelo(), 0, .75, 0, 1.7);
  const poco = () => { const o = m(); for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const a = (i + j / 2) / 10 * PI * 2; o.cx(['#a8adb8', '#949aa6', '#bcc1ca'][(i + j) % 3], Math.cos(a) * .52, .12 + j * .2, Math.sin(a) * .52, .2, .19, .34, { rot: [0, -a, 0] }); } o.cil('#2f86c4', 0, .35, 0, .45, .45, .05); for (const x of [-.5, .5]) o.cx(mad, x, .95, 0, .1, 1.1, .1); for (const s of [1, -1]) o.cx('#e0402e', 0, 1.6, s * .25, 1.35, .08, .65, { rot: [s * .6, 0, 0] }); return o; };

  window.MOD = { m, I, item, planta, B, corpo, cabeca, perna, braco, CORES, CORC, casa, estabulo, galinheiro, silo, moinho, helice, cercaH, barril, caixa, lampiao, mina, estufa, tronco, copa, arbusto, pinha, gigante, poco, folhas, ruido };
})();
