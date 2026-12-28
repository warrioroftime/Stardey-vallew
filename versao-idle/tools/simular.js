// Robô que joga sozinho para conferir o ritmo: node tools/simular.js [horas]
const D = require('../js/dados.js'), M = require('../js/motor.js');
const H = +process.argv[2] || 6;
let s = M.novo(), marcos = {}, comprou = 0, desm = 0;
const marca = (k) => { if (!marcos[k]) { marcos[k] = 1; console.log((s.tempo / 60).toFixed(1).padStart(7) + ' min  ' + k); } };
M.ev = (t, d) => {
  if (t === 'fazenda') marca('NIVEL ' + d);
  if (t === 'meta') marca('META ' + d.txt);
  if (t === 'desmaio') desm++; if (t === 'museu' && d.n % 5 === 0) marca('museu ' + d.n); if (t === 'andar' && d % 10 === 1) marca('andar ' + d);
  if (t === 'sala') marca('sala ' + d);
};
const T0 = Date.now();
for (let i = 0; i < H * 3600 * 4; i++) {
  M.passo(s, .25);
  if (i % 20) continue;
  const l = [['canteiro']];
  for (const k in D.FERRAMENTAS) l.push(['ferr', k]);
  for (const k in D.OBRAS) l.push(['obra', k]);
  for (const k in D.ANIMAIS) l.push(['animal', k]);
  l.push(['ajudante'], ['tacho']);
  for (const k in D.ENFEITES) l.push(['enf', k]); for (const k in D.PETS) l.push(['pet', k]);
  const c = l.map(x => [x, M.custo(s, ...x)]).filter(x => x[1]).sort((a, b) => a[1].g - b[1].g);
  for (const [x, cu] of c) if (cu.g <= s.g * .8 && M.comprar(s, ...x)) { comprou++; marca(x.join(' ') + (x[0] === 'canteiro' ? ' #' + Math.floor(s.canteiros.length / 10) * 10 : '')); }
  // rodízio de tarefas
  const f = Math.floor(s.tempo / 60) % 6, falta = Object.keys(D.OBRAS).some(k => { const c = M.custo(s, 'obra', k); return c && c.madeira > M.tem(s, 'madeira') && c.g < s.g * 2 + 100; });
  s.gente[0].job = s.canteiros.length < 5 ? 'roca' : f === 1 || falta ? 'mata' : f === 3 ? 'mina' : f === 5 ? 'lago' : 'roca';
  s.gente.forEach((w, j) => { if (j === 2) w.job = 'mina'; if (j === 3) w.job = f % 2 ? 'mata' : 'lago'; });
  s.gente.forEach(w => { if (!M.podeJob(s, w.job)) w.job = 'roca'; });
  for (const v in D.VILA) for (const id of D.VILA[v].ama) M.presentear(s, v, id);
  for (const k in D.SALAS) M.entregar(s, k);
  M.casar(s, 'ceu'); for (const k in D.MUSEU) M.doar(s, k); M.festejar(s); if (!s.prato || s.prato.ate < s.tempo) for (const k of Object.keys(D.PRATOS).reverse()) if (M.cozinhar(s, k)) break;
  if (M.podeLegado(s)) marca('LEGADO disponível');
  if (i % (3600 * 4) === 0) console.log(`--- ${i / 14400} h | g ${Math.round(s.g)} vida ${Math.round(s.vida)} /dia ${Math.round(M.media(s))} cant ${s.canteiros.length} andar ${s.andar} pesca ${s.nv.pesca} legado ${M.legadoGanho(s)}`);
}
const bad = JSON.stringify(s).match(/NaN|null,"g":null/); if (bad || Object.values(s.inv).some(n => !(n >= 0))) console.log('ERRO de estado', s.inv);
console.log('fim', Math.round(s.vida), 'legado', M.legadoGanho(s), 'compras', comprou, 'desmaios', desm, 'monstros', s.st.monstros, 'combate', s.nv.combate, (Date.now() - T0) + 'ms');
const t = Date.now(); const r = M.ausente(s, 24 * 3600); console.log('ausente', r.t / 3600 + 'h', Math.round(r.g), (Date.now() - t) + 'ms');
