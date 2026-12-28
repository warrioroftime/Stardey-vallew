// Compõe e grava as músicas do jogo em sons/m_*.wav (sem arquivos de fora: instrumentos sintetizados aqui).
// Melodias em graus da escala: "5:1" = quinto grau durante um tempo, 8 = oitava, r = pausa. Rodar na pasta do projeto: node versao-idle/exportar/musica.js
const fs = require('fs'), R = 32000
const MAIOR = [0, 2, 4, 5, 7, 9, 11], MENOR = [0, 2, 3, 5, 7, 8, 10]
const hz = n => 440 * Math.pow(2, (n - 69) / 12)
let sem = 7; const rnd = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296 }

// ---- instrumentos: devolvem um trecho de som mono (freq, duração em s, força)
const guarda = {}
function nota(inst, f, d, v) {
  const k = inst + f.toFixed(2) + '|' + d.toFixed(2)
  return [guarda[k] || (guarda[k] = INST[inst](f, d)), v]
}
const INST = {
  violao(f, d) {   // corda dedilhada (Karplus-Strong)
    const n = Math.floor(R * Math.min(3, d + 1.6)), b = new Float32Array(n), p = R / f - .5, L = Math.floor(p), fr = p - L, a = new Float32Array(L + 2); let u = 0, m = 0
    for (let i = 0; i < a.length; i++) { u = u * .55 + (rnd() * 2 - 1) * .45; a[i] = u; m += u }
    m /= a.length; for (let i = 0; i < a.length; i++) a[i] -= m
    const c = new Float32Array(n + L + 2); c.set(a)
    const q = Math.pow(.001, 1 / (f * (f < 160 ? 3.4 : 2.4)))
    for (let i = L + 2; i < n; i++) { const x = c[i - L] * (1 - fr) + c[i - L - 1] * fr, y = c[i - L - 1] * (1 - fr) + c[i - L - 2] * fr; c[i] = (x * .62 + y * .38) * q }
    let lp = 0; for (let i = 0; i < n; i++) { lp += (c[i] - lp) * .5; const t = i / R, s = t > d ? Math.exp(-(t - d) * 5) : 1; b[i] = lp * 2.4 * s * Math.min(1, (n - i) / 400) }
    return b
  },
  flauta(f, d) {
    const n = Math.floor(R * (d + .22)), b = new Float32Array(n); let fa = 0, r = 0
    for (let i = 0; i < n; i++) {
      const t = i / R, vib = Math.min(1, Math.max(0, t - .22) * 3) * .0045 * Math.sin(6.283 * 5.1 * t); fa += 6.2832 * f * (1 + vib) / R
      const e = Math.min(1, t / .055) * (t > d - .03 ? Math.exp(-(t - d + .03) * 16) : 1) * (.86 + .14 * Math.exp(-t * 4)); r = r * .8 + (rnd() * 2 - 1) * .2
      b[i] = e * (.62 * Math.sin(fa) + .17 * Math.sin(2 * fa) + .06 * Math.sin(3 * fa) + .02 * Math.sin(4 * fa) + r * (.05 + .16 * Math.exp(-t * 28)))
    } return b
  },
  sanfona(f, d) {
    const n = Math.floor(R * (d + .16)), b = new Float32Array(n)
    for (let i = 0; i < n; i++) { const t = i / R, e = Math.min(1, t / .06) * (t > d - .02 ? Math.exp(-(t - d + .02) * 20) : 1) * (.9 + .1 * Math.sin(t * 9)); let s = 0
      for (const [k, a] of [[1, .4], [2, .2], [3, .13], [4, .06], [5, .04]]) s += a * (Math.sin(6.2832 * f * k * t) + Math.sin(6.2832 * f * 1.0035 * k * t + k)) * .5
      b[i] = e * s } return b
  },
  marimba(f) { const n = Math.floor(R * 1.1), b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / R, w = 6.2832 * f * t; b[i] = Math.min(1, t / .002) * (.75 * Math.sin(w) * Math.exp(-t * 5) + .22 * Math.sin(3.93 * w) * Math.exp(-t * 22) + .06 * Math.sin(9.2 * w) * Math.exp(-t * 60)) } return b },
  caixinha(f) { const n = Math.floor(R * 2.4), b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / R, w = 6.2832 * f * t; b[i] = Math.min(1, t / .002) * (.6 * Math.sin(w) * Math.exp(-t * 2.4) + .2 * Math.sin(2.0 * w) * Math.exp(-t * 4) + .1 * Math.sin(5.4 * w) * Math.exp(-t * 14)) * Math.min(1, (n - i) / 900) } return b },
  piano(f, d) { const n = Math.floor(R * (d + 1)), b = new Float32Array(n), q = 1.1 + f / 700; for (let i = 0; i < n; i++) { const t = i / R, w = 6.2832 * f * t, e = Math.min(1, t / .004) * Math.exp(-t * q) * (t > d ? Math.exp(-(t - d) * 6) : 1); let s = 0; for (let k = 1; k < 7; k++) s += Math.sin(w * k * (1 + .0002 * k * k)) / Math.pow(k, 1.5) * Math.exp(-t * k * .7); b[i] = e * s * .55 } return b },
  cordas(f, d) { const n = Math.floor(R * (d + 1.1)), b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / R, e = Math.min(1, t / .55) * (t > d ? Math.exp(-(t - d) * 3.6) : 1) * Math.min(1, (n - i) / 900); let s = 0; for (const [z, o] of [[.9975, 0], [1, 2], [1.0028, 4]]) for (let k = 1; k < 6; k++) s += Math.sin(6.2832 * f * z * k * t + o * k) / (k * k); b[i] = e * s * .22 } return b },
  baixo(f, d) { const n = Math.floor(R * (d + .25)), b = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / R, w = 6.2832 * f * t; b[i] = Math.min(1, t / .008) * Math.exp(-t * 1.5) * (t > d ? Math.exp(-(t - d) * 14) : 1) * (.8 * Math.sin(w) + .22 * Math.sin(2 * w) + .07 * Math.sin(3 * w)) } return b },
  chocalho() { const n = Math.floor(R * .09), b = new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) { const x = rnd() * 2 - 1; b[i] = (x - a) * .5 * Math.min(1, i / 250) * Math.exp(-i / R * 45); a = x } return b },
  bumbo() { const n = Math.floor(R * .3), b = new Float32Array(n); let f = 0; for (let i = 0; i < n; i++) { const t = i / R; f += 6.2832 * (52 + 50 * Math.exp(-t * 40)) / R; b[i] = Math.sin(f) * Math.exp(-t * 14) } return b },
}

// ---- eco de sala: 6 linhas de atraso por lado, passando duas vezes para o fim emendar no começo
function sala(L, D, quanto) {
  const N = L.length, sai = [new Float32Array(N), new Float32Array(N)]
  for (const lado of [0, 1]) {
    const C = [1213, 1289, 1399, 1493, 1583, 1693].map(x => ({ b: new Float32Array(x + lado * 31), i: 0, l: 0 })), A = [401, 163].map(x => ({ b: new Float32Array(x + lado * 11), i: 0 }))
    for (let j = 0; j < 2 * N; j++) {
      const i = j % N, x = (L[i] + D[i]) * .5 * .24; let s = 0
      for (const c of C) { const y = c.b[c.i]; c.l = y * .68 + c.l * .32; c.b[c.i] = x + c.l * .83; c.i = (c.i + 1) % c.b.length; s += y }
      for (const a of A) { const y = a.b[a.i], v = s + y * .5; a.b[a.i] = v; s = y - v * .5; a.i = (a.i + 1) % a.b.length }
      if (j >= N) sai[lado][i] = s
    }
  }
  for (let i = 0; i < N; i++) { L[i] += sai[0][i] * quanto; D[i] += sai[1][i] * quanto }
}

// ---- músicas
const A1 = '5:1 3:.5 5:.5 8:1.5 7:.5|7:1 5:.5 3:.5 5:2|6:1 4:.5 6:.5 8:1 9:1|10:1.5 9:.5 8:2|', B1 = '10:1.5 9:.5 10:1 12:1|11:1 10:.5 8:.5 8:2|10:1 8:.5 5:.5 8:1 10:1|9:3 7:1|10:1.5 9:.5 10:1 13:1|13:1 11:1 8:2|11:1 9:.5 11:.5 13:1 11:1|12:2 9:1 r:1'
const GIRASSOL = {
  A: ['1 3 4 1 2 6 4 5', A1 + '9:1 8:.5 6:.5 9:1 8:1|8:1 6:.5 5:.5 6:2|4:.5 6:.5 8:1 6:1 4:1|5:3 r:1'],
  Z: ['1 3 4 1 2 6 4,5 1', A1 + '9:1 8:.5 6:.5 9:1 10:1|8:1 6:.5 8:.5 10:2|11:1 10:.5 8:.5 9:1 7:1|8:3 r:1'],
  B: ['6 4 1 5 6 4 2 5', B1] }
const MUS = {
  primavera: { tom: 67, esc: MAIOR, bpm: 98, t: 4, p: GIRASSOL, forma: 'AZBZ', voz: ['flauta', .3], resp: ['marimba', .13], arp: ['violao', .2], jeito: 'dedilha', cordas: .1, baixo: .26, choc: .035 },
  abertura: { tom: 60, esc: MAIOR, bpm: 80, t: 4, p: GIRASSOL, forma: 'AZBZ', voz: ['piano', .3], dobra: ['flauta', .16, 'BZ'], arp: ['violao', .16], jeito: 'dedilha', cordas: .19, baixo: .24, oit: 1 },
  verao: { tom: 62, esc: MAIOR, bpm: 112, t: 4, forma: 'AABA', voz: ['marimba', .36], resp: ['flauta', .1], arp: ['violao', .2], jeito: 'batida', cordas: .06, baixo: .3, choc: .07, bumbo: .16, p: {
    A: ['1 4 1 5 1 4 5 1', '3:.5 5:.5 r:.5 5:.5 6:.5 5:.5 3:1|4:.5 6:.5 r:.5 6:.5 8:.5 6:.5 4:1|5:.5 8:.5 r:.5 8:.5 9:.5 8:.5 5:1|7:.5 9:.5 r:.5 7:.5 5:1.5 r:.5|3:.5 5:.5 r:.5 5:.5 6:.5 5:.5 3:1|4:.5 6:.5 r:.5 8:.5 9:.5 10:.5 11:1|9:.5 9:.5 r:.5 7:.5 9:.5 7:.5 5:1|8:2.5 r:1.5'],
    B: ['6 4 1 5 6 4 2 5', '10:1 8:.5 6:.5 8:1 6:1|8:1 6:.5 4:.5 6:2|5:.5 8:.5 10:1 8:.5 10:.5 12:1|9:2 7:1 5:1|10:1 8:.5 10:.5 13:1 10:1|11:1 10:.5 8:.5 6:2|9:.5 11:.5 9:.5 8:.5 6:1 8:1|7:.5 9:.5 12:1.5 r:1.5'] } },
  outono: { tom: 69, esc: MENOR, bpm: 104, t: 3, forma: 'AZBAZ', voz: ['sanfona', .21], resp: ['piano', .12], arp: ['violao', .21], jeito: 'valsa', cordas: .1, baixo: .27, p: {
    A: ['1 6 3 7 4 1 6 7', '5:2 3:1|6:2 5:.5 3:.5|5:1 7:1 10:1|9:2 7:1|8:2 6:1|5:1 3:1 5:1|6:1 5:1 3:1|4:2 r:1'],
    Z: ['1 6 3 7 4 1 7 1', '5:2 3:1|6:2 5:.5 3:.5|5:1 7:1 10:1|9:2 7:1|8:2 6:1|5:1 8:1 10:1|9:1 7:1 9:1|8:2 r:1'],
    B: ['6 7 1 1 6 3 4 7', '10:2 8:1|11:2 9:1|12:2 10:1|8:3|10:1 11:1 10:1|12:1 10:1 7:1|11:1 8:1 6:1|9:2 r:1'] } },
  inverno: { tom: 65, esc: MAIOR, bpm: 74, t: 4, forma: 'AZB', voz: ['caixinha', .3], resp: ['flauta', .07], arp: ['piano', .12], jeito: 'dedilha', cordas: .2, baixo: .2, oit: 1, p: {
    A: ['1 3 6 4 1 6 2 5', '10:1.5 9:.5 8:2|7:1.5 5:.5 7:2|8:1 10:1 13:1 10:1|11:1.5 10:.5 8:2|12:1.5 10:.5 8:2|10:1 8:1 6:2|9:1 11:1 13:1 11:1|9:3 r:1'],
    Z: ['1 3 6 4 1 6 4,5 1', '10:1.5 9:.5 8:2|7:1.5 5:.5 7:2|8:1 10:1 13:1 10:1|11:1.5 10:.5 8:2|12:1.5 10:.5 8:2|10:1 8:1 6:2|6:1 8:1 9:1 7:1|8:3 r:1'],
    B: ['4 5 3 6 2 5 1 1', '13:2 11:1 8:1|12:2 9:1 7:1|10:1.5 9:.5 7:2|8:2 10:1 8:1|9:1 11:1 9:1 6:1|7:1 9:1 12:2|10:3 9:1|8:2 r:2'] } },
  vila: { tom: 60, esc: MAIOR, bpm: 108, t: 4, forma: 'AABA', voz: ['flauta', .27], dobra: ['piano', .13, 'B'], resp: ['marimba', .12], arp: ['violao', .21], jeito: 'batida', cordas: .07, baixo: .28, choc: .05, bumbo: .1, oit: 1, p: {
    A: ['1 1 4 5 1 6 4,5 1', '3:.5 4:.5 5:1 8:1 5:1|6:.5 5:.5 3:1 5:2|6:.5 7:.5 8:1 6:1 4:1|5:1 7:.5 9:.5 5:2|3:.5 4:.5 5:1 8:1 10:1|9:.5 8:.5 6:1 8:2|11:.5 10:.5 8:1 9:1 7:1|8:3 r:1'],
    B: ['4 1 5 6 4 1 2 5', '8:1 6:.5 8:.5 11:1 8:1|10:1 8:.5 10:.5 12:2|9:1 7:.5 9:.5 12:1 11:1|10:2 8:2|11:1 10:.5 8:.5 6:1 8:1|10:1 8:.5 5:.5 8:2|9:1 8:.5 6:.5 4:1 6:1|7:1 5:1 7:1 9:1'] } },
  noite: { tom: 58, esc: MAIOR, bpm: 68, t: 4, forma: 'ABA', voz: ['piano', .27], resp: ['caixinha', .07], arp: ['violao', .12], jeito: 'dedilha', cordas: .2, baixo: .2, oit: 1, p: {
    A: ['1 6 4 5 1 6 4 5', '5:2 3:1 5:1|6:3 5:1|4:1 6:1 8:2|7:3 r:1|8:2 5:1 3:1|6:2 3:2|4:1 5:1 6:1 8:1|5:3 r:1'],
    B: ['4 3 2 1 4 3 2 5', '8:2 6:2|7:2 5:2|6:1 8:1 9:2|8:3 r:1|11:2 8:2|10:2 7:2|9:1 8:1 6:2|7:2 5:1 r:1'] } },
  mina: { tom: 62, esc: MENOR, bpm: 84, t: 4, forma: 'ABA', voz: ['marimba', .28], resp: ['caixinha', .06], arp: ['marimba', .09], jeito: 'gotas', cordas: .21, baixo: .27, sala: 1.7, p: {
    A: ['1 1 6 7 1 4 6 5', '1:1 5:1 3:2|r:2 5:1 8:1|10:2 8:2|9:3 r:1|8:1 7:1 5:2|6:1 4:1 8:2|6:1 5:1 3:2|5:3 r:1'],
    B: ['6 7 1 1 4 6 7 7', '10:3 8:1|11:3 9:1|12:2 10:1 8:1|5:3 r:1|8:1 6:1 4:2|3:1 6:1 8:2|7:2 9:2|4:2 r:2'] } },
}
function toca(nome) {
  const m = MUS[nome], tp = 60 / m.bpm, comp = m.forma.length * 8, N = Math.round(comp * m.t * tp * R), L = new Float32Array(N), D = new Float32Array(N)
  const alt = (g, base) => { const i = g - 1; return base + m.esc[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7) }
  const poe = (inst, midi, tempo, d, v, pan = 0, solto = .012) => {   // tudo que passa do fim entra no começo: a volta não tem emenda
    const [s, f] = nota(inst, hz(midi), Math.round(d * tp * 100) / 100, v), i0 = Math.max(0, Math.round((tempo * tp + (rnd() - .5) * solto) * R)), a = (pan + 1) * Math.PI / 4, l = Math.cos(a) * f * 1.41, r = Math.sin(a) * f * 1.41
    for (let i = 0; i < s.length; i++) { const j = (i0 + i) % N; L[j] += s[i] * l; D[j] += s[i] * r }
  }
  const alto = m.tom + 12 * (m.oit || 0); let ruim = 0, fortes = 0
  ;[...m.forma].forEach((p, s) => {
    const [ac, mel] = m.p[p], T0 = s * 8 * m.t, acordes = ac.split(' ')
    mel.split('|').forEach((c, b) => {
      let t = 0; const T = T0 + b * m.t, cs = acordes[b].split(',').map(Number)
      for (const q of c.trim().split(' ')) {
        const [g, du] = q.split(':'), d = +du
        if (g !== 'r') {
          const v = .86 + .14 * (t % 2 === 0) + (rnd() - .5) * .08, co = cs[Math.min(cs.length - 1, Math.floor(t / (m.t / cs.length)))]
          if (Number.isInteger(t) && d >= 1) { fortes++; if (![0, 2, 4, 6].includes((((+g - co) % 7) + 7) % 7)) ruim++ }
          poe(m.voz[0], alt(+g, alto), T + t, d * .96, m.voz[1] * v, .08)
          if (m.dobra && m.dobra[2].includes(p) && s) poe(m.dobra[0], alt(+g, alto), T + t, d * .96, m.dobra[1] * v, -.25)
        }
        t += d
      }
      if (Math.abs(t - m.t) > 1e-6) throw `${nome} ${p}${b + 1}: compasso com ${t} tempos`
      const par = m.t / cs.length
      cs.forEach((g, n) => {
        const U = T + n * par, raiz = g > 4 ? g - 7 : g, nt = k => alt(raiz + k, m.tom - 12 + (m.tom < 62 ? 12 : 0) * 0), cheio = s > 0 || nome === 'abertura'
        poe('baixo', alt(raiz, m.tom - (m.tom >= 62 ? 24 : 12)), U, m.t === 3 ? 2 : Math.min(par, 1.8), m.baixo, 0)
        if (m.t === 4 && par === 4 && m.jeito !== 'gotas') poe('baixo', alt(raiz + (b % 2 ? 4 : 0) , m.tom - (m.tom >= 62 ? 24 : 12)), U + 2, 1.6, m.baixo * .8, 0)
        const a = (k, x, d, v) => { if (x < par) poe(m.arp[0], nt(k), U + x, d, m.arp[1] * v * (.9 + rnd() * .2), -.38 + (k % 3) * .06) }
        if (m.jeito === 'dedilha') [0, 4, 7, 9, 11, 9, 7, 4].forEach((k, i) => a(k, i * .5, 1.4, i % 4 ? .78 : 1))
        if (m.jeito === 'valsa') { a(0, 0, 2, 1); [1, 2].forEach(x => [4, 7, 9].forEach((k, i) => a(k, x + i * .025, .8, .62))); if (b % 2) a(11, 2.5, .5, .6) }
        if (m.jeito === 'batida') { a(0, 0, 1, 1); for (const [x, f] of [[.5, .5], [1, .75], [2.5, .55], [3, .75], [3.5, .5]]) [4, 7, 9].forEach((k, i) => a(k, x + i * .02, .55, f)); a(4, 2, 1, .9) }
        if (m.jeito === 'gotas') [7, 11, 9, 14, 11, 9].forEach((k, i) => a(k, [0, .75, 1.5, 2, 2.75, 3.5][i], 1, .7 + .3 * (i % 2)))
        if (cheio) [0, 2, 4].forEach((k, i) => poe('cordas', nt(k + (k ? 0 : 7)), U, par, m.cordas, [-.5, .1, .5][i], 0))
        if (m.resp && s > 0 && b % 2 && n === cs.length - 1) [9, 11, 14].forEach((k, i) => poe(m.resp[0], nt(k + 7 * (m.tom < 62 ? 1 : 0)), T + m.t - 1.5 + i * .5, .5, m.resp[1], .45))
      })
      if (s > 0 || nome === 'verao') for (let x = 0; x < m.t; x += .5) if (m.choc) poe('chocalho', 60, T + x, .1, m.choc * (x % 1 ? 1 : .55), .3, .004)
      if (m.bumbo && s > 0) for (const x of [0, 2]) poe('bumbo', 36, T + x, .2, m.bumbo, 0, .004)
    })
  })
  sala(L, D, .32 * (m.sala || 1))
  let e = 0, pico = 0; for (let i = 0; i < N; i++) e += L[i] * L[i] + D[i] * D[i]
  const g = .1 / Math.sqrt(e / (2 * N)), b = Buffer.alloc(44 + N * 4)   // mesmo volume médio em todas
  b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40)
  for (let i = 0; i < N; i++) [L, D].forEach((c, k) => { const x = c[i] * g; pico = Math.max(pico, Math.abs(x)); b.writeInt16LE(Math.round(Math.tanh(x * 1.05) / 1.05 * 32000), 44 + i * 4 + k * 2) })
  fs.writeFileSync(`sons/m_${nome}.wav`, b)
  let salto = Math.abs(L[0] - L[N - 1]) * g, medio = 0; for (let i = 1; i < N; i++) medio = Math.max(medio, Math.abs(L[i] - L[i - 1]) * g)
  console.log(nome.padEnd(10), (N / R).toFixed(1) + 's', 'pico', pico.toFixed(2), 'emenda', salto.toFixed(3), 'maior degrau', medio.toFixed(3), `notas longas fora do acorde ${ruim}/${fortes}`)
}
for (const n of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(MUS)) toca(n)
