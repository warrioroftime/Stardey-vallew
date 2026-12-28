/* Cena 3D: terreno, luz, clima, animação e ícones. Coordenadas em blocos do mapa (32 x 20). */
(function () {
  const T = window.THREE, D = window.D, M = window.M, O = window.MOD, A = {}, PI = Math.PI, R = O.ruido;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tela = document.querySelector('#tela');
  const ren = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
  ren.toneMapping = T.NeutralToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 160);
  cena.background = new T.Color('#2c6b2a');
  const X = x => x + .5 - 16, Z = y => y + .5 - 10; // bloco -> mundo

  /* ---- materiais ---- */
  const uT = { value: 0 }, vento = (mat, f) => { mat.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec2 pw = instanceMatrix[3].xz;
    #else
      vec2 pw = modelMatrix[3].xz;
    #endif
    float vv = sin(uT*1.6 + pw.x*.7 + pw.y*.5) + .5*sin(uT*3.1 + pw.x*1.9);
    transformed.x += vv*position.y*${f}; transformed.z += vv*position.y*${f}*.5;`); }; mat.customProgramCacheKey = () => 'v' + f; return mat; };
  const mv = o => new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, ...o });
  const mat = mv(), matPlanta = vento(mv(), '.035'), matCopa = vento(mv({ roughness: .9 }), '.018');
  const matLuz = new T.MeshStandardMaterial({ color: '#9fd4ee', emissive: '#ffb545', emissiveIntensity: 0, roughness: .25 });
  const matVidro = new T.MeshStandardMaterial({ color: '#bff0ff', transparent: true, opacity: .32, roughness: .05, depthWrite: false });
  const malha = (g, mt = mat, somb = true) => { const o = new T.Mesh(g, mt); o.castShadow = somb; o.receiveShadow = true; return o; };
  const gc = {}, G = (k, f) => gc[k] || (gc[k] = f().geo());

  /* ---- ícones: os mesmos modelos fotografados num fundo transparente ---- */
  const icR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); icR.setSize(112, 112); icR.toneMapping = T.NeutralToneMapping;
  const icS = new T.Scene(), icC = new T.PerspectiveCamera(24, 1, .1, 50), icL = new T.DirectionalLight('#fff4dc', 3.1); icL.position.set(-2, 4, 4); icS.add(icL, new T.HemisphereLight('#ffffff', '#c9a27a', 2.1));
  const urls = {}, foto = (k, f, giro = .35, alto = .32, zoom = 1) => {
    if (urls[k]) return urls[k];
    const g = f().geo(); g.computeBoundingSphere(); const { center: c, radius: r } = g.boundingSphere, o = new T.Mesh(g, mat);
    o.position.copy(c).negate(); const p = new T.Group(); p.add(o); p.rotation.y = giro; icS.add(p);
    const d = r / Math.sin(12 * PI / 180) * .93 / zoom; icC.position.set(0, Math.sin(alto) * d, Math.cos(alto) * d); icC.lookAt(0, 0, 0);
    icR.render(icS, icC); icS.remove(p); g.dispose(); return urls[k] = icR.domElement.toDataURL();
  };
  A.url = id => {
    if (id === 'galinheiro' || id === 'estabulo' || id === 'casa') return foto(id, () => { const [o, l] = O[id](false); l.p.forEach(q => q.c.set('#8fd0ee')); return o.mais(l); }, .5, .35);
    if (id === 'gente') return foto(id, () => O.cabeca(O.CORES[0]), .2, .1);
    if (id === 'conserva') return foto(id, () => O.I.conserva('#ee2f4b'));
    return foto(id, () => O.I[id]());
  };
  A.urlBicho = k => foto('b' + k, O.B[k], .75, .3, 1.1);
  A.retrato = (id, cor) => foto('r' + id, () => O.cabeca(cor), .25, .1);
  A.trabalhador = i => A.retrato('t' + i, O.CORES[i]);
  A.cor = O.CORC;

  /* ---- terreno ---- */
  const seg = (x, y, a, b, c, d) => { const vx = c - a, vy = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - a - vx * t, y - b - vy * t); };
  const CAM = [[2.6, 5.75, 28.6, 5.75], [7.4, 5.75, 7.4, 15.6], [7.4, 15.6, 21, 15.6], [26.5, 5.75, 26.5, 4], [7.4, 15.6, 7.4, 26]];
  const caminho = (x, y) => Math.min(...CAM.map(c => seg(x, y, ...c)));
  const lago = (x, y) => { const a = (x - 27) / 5.3, b = (y - 17.1) / 3.1; return Math.sqrt(a * a + b * b) + Math.sin(Math.atan2(b, a) * 5) * .035; };
  const val = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = t => t * t * (3 - 2 * t), r = (a, b) => R(a, b, 3); return (r(i, j) * (1 - s(u)) + r(i + 1, j) * s(u)) * (1 - s(v)) + (r(i, j + 1) * (1 - s(u)) + r(i + 1, j + 1) * s(u)) * s(v); };
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const altura = (x, y) => {
    let h = 0; const fora = Math.max(0, -x - .5, x - 32.5, -y - .5);
    h += suave(0, 7, fora) * 2.2 + (fora > 0 ? val(x * .4, y * .4) * Math.min(1, fora) * .8 : 0);
    h += suave(1.3, 0, Math.hypot((x - 28) / 7, (y + 1.2) / 3.6)) * 2.2 * suave(3, 1, y);
    const l = lago(x, y); if (l < 1.12) h -= suave(1.08, .72, l) * .9;
    return h;
  };
  const CEN = [
    { g1: '#4fa52f', g2: '#378a2a', g3: '#79bf3c', t1: '#e8a742', t2: '#d18e30', copa: ['#f59ad6', '#ffb8e4', '#54b338', '#6cc93e', '#3f9f35'], pin: '#2f8f45', arb: '#4aa832', agua: '#2f9be0', funda: '#1767b0', flor: ['#ff7ab8', '#ffe14a', '#ffffff', '#b47aff'] },
    { g1: '#3f9a2b', g2: '#2a7f25', g3: '#64b334', t1: '#eeae45', t2: '#d79431', copa: ['#2f9430', '#46ab34', '#5abf3a', '#3a9f30', '#2a8530'], pin: '#23803c', arb: '#389a2c', agua: '#25a0ea', funda: '#1268b8', flor: ['#ff5a3c', '#ffd21f', '#ff9a2e', '#ffffff'] },
    { g1: '#b99a35', g2: '#a07f2a', g3: '#d6b749', t1: '#d99a3e', t2: '#bd7e2c', copa: ['#e8622a', '#f28a2c', '#f5b52e', '#cf4327', '#e0772a'], pin: '#4a7f3a', arb: '#c9822a', agua: '#3a87b8', funda: '#1f5884', flor: ['#e8622a', '#f5b52e', '#a8492a', '#cf4327'] },
    { g1: '#eaf3fa', g2: '#d3e3ef', g3: '#ffffff', t1: '#d9c6a8', t2: '#c0ab8c', copa: ['#f2f8fc', '#ffffff', '#dbe9f2', '#e6f0f7', '#cfe2ee'], pin: '#5fa08a', arb: '#e3eef5', agua: '#9fd4ee', funda: '#74b4d8', flor: ['#ffffff', '#dcefff', '#ffffff', '#dcefff'] },
  ];
  const chaoG = (() => { const g = new T.PlaneGeometry(68, 46, 340, 230); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, altura(p.getX(i) + 16, p.getZ(i) + 10)); g.computeVertexNormals(); g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3), 3)); return g; })();
  const chao = malha(chaoG, mv({ roughness: 1 }), false); cena.add(chao);
  const pintaChao = (e, pasto) => {
    const P = CEN[e], p = chaoG.attributes.position, c = chaoG.attributes.color, k = n => new T.Color(P[n]), g1 = k('g1'), g2 = k('g2'), g3 = k('g3'), t1 = k('t1'), t2 = k('t2'), areia = new T.Color(e === 3 ? '#e8edf0' : '#f0cf86'), q = new T.Color(), w = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 16, y = p.getZ(i) + 10, n = val(x * .55, y * .55), f = R(i, 1, 1), o = (val(x * 2.3, y * 2.3) - .5);
      q.copy(g2).lerp(g1, suave(.2, .55, n + o * .4)).lerp(g3, suave(.62, .95, n + o * .5) * .8).multiplyScalar(.95 + f * .1);
      w.copy(t2).lerp(t1, suave(.25, .7, val(x * 1.7, y * 1.7) + (f - .5) * .3)).multiplyScalar(.96 + f * .08);
      const dc = caminho(x, y) + o * .22, terreiro = Math.max(Math.abs(x - 14) - 6, Math.abs(y - 10.2) - 4.1) + o * .3;
      q.lerp(w, Math.max(suave(.75, .58, dc), suave(.25, 0, terreiro)));
      if (pasto && x > 21 && x < 31 && y > 7 && y < 12.6) q.lerp(w, suave(.62, .85, val(x * 1.1 + 9, y * 1.1)) * .7);
      const l = lago(x, y); if (l < 1.16) q.lerp(areia, suave(1.16, 1.06, l));
      c.setXYZ(i, q.r, q.g, q.b);
    }
    c.needsUpdate = true;
  };

  /* ---- água ---- */
  const uA = { uT, cor: { value: new T.Color() }, funda: { value: new T.Color() }, luz: { value: new T.Color(1, 1, 1) }, gelo: { value: 0 } };
  const agua = new T.Mesh(new T.PlaneGeometry(13, 8, 1, 1), new T.ShaderMaterial({ transparent: true, uniforms: uA,
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float uT, gelo; uniform vec3 cor, funda, luz;
      vec2 h(vec2 q){ return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453); }
      float cel(vec2 q){ vec2 i=floor(q), f=fract(q); float a=9., b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o=h(i+g); o=.5+.4*sin(uT*.8*(1.-gelo)+6.28*o); float d=length(g+o-f); if(d<a){b=a;a=d;} else if(d<b) b=d; } return b-a; }
      void main(){ vec2 e=p/vec2(5.3,3.1); float l=length(e)+sin(atan(-e.y,e.x)*5.)*.035;
        vec3 c=mix(funda,cor,smoothstep(.35,.95,l)); float k=cel(p*vec2(1.1,1.5));
        c+=vec3(.55,.75,.8)*smoothstep(.09,.02,k)*.45; float o=.955+sin(uT*1.4*(1.-gelo)+p.x*2.)*.012;
        c=mix(c,vec3(1.),smoothstep(o,o+.015,l)*.85); c=mix(c,vec3(1.),smoothstep(.02,.0,abs(l-o+.09))*.35);
        gl_FragColor=vec4(c*luz,.93); 
        #include <colorspace_fragment>
      }` }));
  agua.rotation.x = -PI / 2; agua.position.set(11, -.17, 7.1); cena.add(agua);

  /* ---- espalha vegetação ---- */
  const q4 = new T.Quaternion(), v3 = new T.Vector3(), s3 = new T.Vector3(), m4 = new T.Matrix4(), ey = new T.Vector3(0, 1, 0);
  const inst = (g, mt, l, somb = true) => { const o = new T.InstancedMesh(g, mt, l.length); l.forEach(([x, y, s, r, sy], i) => { m4.compose(v3.set(x - 16, altura(x, y) - .03, y - 10), q4.setFromAxisAngle(ey, r), s3.set(s, sy || s, s)); o.setMatrixAt(i, m4); }); o.castShadow = somb; o.receiveShadow = true; o.frustumCulled = false; cena.add(o); return o; };
  const cores = (o, f) => { const c = new T.Color(); for (let i = 0; i < o.count; i++) o.setColorAt(i, c.set(f(i))); o.instanceColor.needsUpdate = true; };
  let sem = 5; const rd = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  const LIVRE = (x, y, f = 0) => caminho(x, y) > .85 + f && lago(x, y) > 1.2 + f * .1 && !(x > 7.6 - f && x < 20.4 + f && y > 5.8 && y < 14.8 + f) && !(x > 3 - f && x < 22.4 + f && y > .8 - f && y < 5.4) && !(x > 20.8 - f && x < 31.4 + f && y > 6.4 && y < 13 + f) && !(x > 21.6 && y < 4.6 && y > -3.5) && !(x > 19.8 && x < 26.8 && y > 14 && y < 16.4);
  const arv = [], pin = [], arb = [];
  for (let i = 0; i < 6; i++) arv.push([5, 8.75 + i * 1.7, 1, i * 2, 1]);
  for (let i = 0; i < 900 && arv.length < 74; i++) { const x = -9 + rd() * 50, y = -6 + rd() * 31, dentro = x > .5 && x < 31.5 && y > 1 && y < 18.6; if (!LIVRE(x, y, .7) || (dentro && x > 6.2) || (y > 18.6 && rd() < .4) || (x > 5.5 && x < 7 && y > 7)) continue; if (arv.some(a => Math.hypot(a[0] - x, a[1] - y) < 1.75)) continue; const s = .95 + rd() * .5; arv.push([x, y, s, rd() * 6, s]); }
  for (let i = 6; i < arv.length; i++) if (i % 4 === 1) pin.push(arv[i]);
  const dec = arv.filter(a => !pin.includes(a));
  for (let x = 8.4; x < 20; x += .95) arb.push([x, 14.75, .78, x, .8]); // sebe entre a horta e o caminho
  for (let i = 0; i < 700 && arb.length < 80; i++) { const x = -5 + rd() * 42, y = -3 + rd() * 25; if (LIVRE(x, y, .15) && arv.every(a => Math.hypot(a[0] - x, a[1] - y) > .8) && arb.every(a => Math.hypot(a[0] - x, a[1] - y) > .7)) arb.push([x, y, .6 + rd() * .5, rd() * 6]); }
  const gTronco = O.tronco().geo();
  inst(gTronco, mat, [...dec, ...pin]); const iCopa = inst(O.copa().geo(), matCopa, dec), iPin = inst(O.pinha().geo(), matCopa, pin), iArb = inst(O.arbusto().geo(), matCopa, arb);
  // capim e flores
  const cap = [], flo = [];
  for (let i = 0; i < 9000 && cap.length < 3600; i++) { const x = -5 + rd() * 42, y = -3 + rd() * 26; if (LIVRE(x, y, -.12) || (x > 21.2 && x < 31 && y > 6.8 && y < 12.7 && rd() < .4)) cap.push([x, y, .7 + rd() * .8, rd() * 6]); }
  for (let i = 0; i < 2000 && flo.length < 260; i++) { const x = -4 + rd() * 40, y = -2 + rd() * 24; if (LIVRE(x, y) && val(x * .5 + 40, y * .5) > .5) flo.push([x, y, .7 + rd() * .5, rd() * 6]); }
  const gCap = (() => { const g = new T.BufferGeometry(), p = [], c = [], n = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * .07, z = Math.sin(a) * .07, w = .028, h = .17 + (i % 3) * .05; p.push(x - w, 0, z, x + w, 0, z, x * 2.1, h, z * 2.1); c.push(.72, .72, .72, .72, .72, .72, 1.25, 1.25, 1.25); for (let k = 0; k < 3; k++) n.push(0, 1, 0); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; })();
  const iCap = inst(gCap, vento(mv({ side: T.DoubleSide, roughness: 1 }), '.3'), cap, false);
  const gFlo = (() => { const o = O.m(); for (let i = 0; i < 5; i++) { const a = i * 1.257; o.esf('#fff', Math.cos(a) * .065, .24, Math.sin(a) * .065, [.05, .025, .05]); } return o.geo(); })(), gMi = O.m().cil('#3f9a2c', 0, .12, 0, .012, .015, .24, { seg: 4 }).esf('#ffc928', 0, .255, 0, .035).geo();
  const iFlo = inst(gFlo, mat, flo, false); inst(gMi, mat, flo, false);
  // pedrinhas na borda dos caminhos e em volta do lago
  const ped = [];
  const naBorda = (x, y) => ped.push([x, y, .13 + rd() * .09, rd() * 6]);
  CAM.slice(0, 4).forEach(([a, b, c, d]) => { const L = Math.hypot(c - a, d - b), ux = (c - a) / L, uy = (d - b) / L; for (let t = 0; t < L; t += .31) for (const s of [-.74, .74]) { const x = a + ux * t - uy * s, y = b + uy * t + ux * s; if (caminho(x, y) > .7 && !(y > 5.8 && y < 14.5 && x > 8 && x < 20.3)) naBorda(x, y); } });
  for (let a = 0; a < PI * 2; a += .055) { const k = 1.06; const x = 27 + Math.cos(a) * 5.3 * k, y = 17.1 + Math.sin(a) * 3.1 * k; if (!(y < 16.4 && x < 24)) ped.push([x, y, .2 + rd() * .14, rd() * 6]); }
  const iPed = inst(O.m().pedra('#ffffff', 0, .25, 0, [1, .75, .9]).geo(), mv({ flatShading: true }), ped); cores(iPed, i => ['#b3a694', '#9d917f', '#c7bba8', '#8b8174'][i % 4]);

  /* ---- objetos fixos e construções ---- */
  const luzes = [], poeLuz = (x, y, h, f = 7, d = 7) => { const l = new T.PointLight('#ffb050', 0, d, 1.6); l.position.set(x - 16, h, y - 10); l.f = f; cena.add(l); luzes.push(l); return l; };
  const fixo = (g, x, y, ry = 0, s = 1, mt = mat, pai = cena, h) => { const o = malha(g, mt); o.position.set(x - 16, h ?? altura(x, y), y - 10); o.rotation.y = ry; o.scale.setScalar(s); pai.add(o); return o; };
  const par = ([a, b], x, y, pai, mb = matLuz, s = 1) => { fixo(a.geo(), x, y, 0, s, mat, pai, 0); const v = fixo(b.geo(), x, y, 0, s, mb, pai, 0); if (mb === matVidro) v.castShadow = false; };
  fixo(O.caixa().geo(), 9.4, 4.45); fixo(O.poco().geo(), 1.7, 7.2);
  [[31.3, 5.4, 1], [1.2, 14.2, .8], [6.3, 17.6, .9], [20.6, 13.4, .7]].forEach(([x, y, s], i) => fixo(O.gigante().geo(), x, y, i, s));
  const barris = [];
  for (const [x, y] of [[8.4, 6.6], [20.6, 6.6], [6.5, 14.7], [25.2, 5]]) { par(O.lampiao(), x, y); poeLuz(x + .3, y, 1.2, 5, 5); }
  poeLuz(6.4, 5.9, 1, 7, 7); poeLuz(26.5, 4.2, 1.2, 9, 6);
    { const o = O.m(); for (let i = 0; i < 17; i++) o.cx(i % 3 ? '#b8763a' : '#a5652d', i * .31 - 2.5, .06, 0, .29, .1, 1.15, { rot: [0, (R(i, 2, 2) - .5) * .05, 0] }); for (const x of [-1, .8, 2.3]) for (const z of [-.55, .55]) o.cil('#7c4520', x, -.15, z, .08, .09, 1); fixo(o.geo(), 23.4, 15.3, 0, 1, mat, cena, 0); }
  const helice = fixo(O.helice().geo(), .9, 5.05, 0, .8, mat, cena, 3.15); fixo(O.moinho().geo(), .9, 4.1, 0, .95);
  // cercas
  const cerca = l => { const o = []; l.forEach(([a, b, c, d]) => { const n = Math.round(Math.hypot(c - a, d - b)), r = -Math.atan2(d - b, c - a); for (let i = 0; i < n; i++) o.push([a + (c - a) * i / n, b + (d - b) * i / n, 1, r]); o.push(['f', c, d]); }); return o; };
  const gCerca = O.cercaH().geo(), gPoste = O.m().cx('#b06a2c', 0, .3, 0, .17, .66, .17).esf('#c98240', 0, .64, 0, [.11, .07, .11]).geo();
  const poeCerca = (l, pai) => cerca(l).forEach(q => q[0] === 'f' ? fixo(gPoste, q[1], q[2], 0, 1, mat, pai, 0) : fixo(gCerca, q[0], q[1], q[3], 1, mat, pai, 0));
  poeCerca([[8.3, 6.5, 13.3, 6.5], [15.3, 6.5, 20.3, 6.5], [20.3, 6.5, 20.3, 14.5], [0, 19.4, 6, 19.4], [9, 19.4, 21, 19.4]], cena);
  let obras = new T.Group(); cena.add(obras);
  const montaObras = (s, neve) => {
    obras.traverse(o => { if (o.geometry && o.geometry !== gCerca && o.geometry !== gPoste) o.geometry.dispose(); }); cena.remove(obras); obras = new T.Group(); cena.add(obras);
    par(O.casa(neve), 5.6, 3.1, obras); par(O.mina(neve), 26.5, 3.2, obras);
    if (s.obras.galinheiro) par(O.galinheiro(neve), 11.4, 3.7, obras);
    if (s.obras.estabulo) { par(O.estabulo(neve), 15.4, 3.4, obras); fixo(O.silo(neve).geo(), 18.1, 3, 0, .95, mat, obras, 0); }
    if (M.sala(s, 'mural')) par(O.estufa(), 20.6, 3.6, obras, matVidro, .95);
    if (s.obras.galinheiro || s.obras.estabulo) poeCerca([[21, 6.9, 31, 6.9], [21, 12.9, 31, 12.9], [21, 6.9, 21, 12.9], [31, 6.9, 31, 12.9]], obras);
  };
  const gBarril = O.barril().geo();

  /* ---- canteiros ---- */
  const gTerra = (() => { const o = O.m().cx('#ffffff', 0, .02, 0, .97, .16, .97, { b: .06 }); for (let i = 0; i < 3; i++) o.cx('#dcdcdc', 0, .1, -.3 + i * .3, .86, .12, .2, { b: .055 }); return o.geo(); })();
  const seca = mv({ color: '#b5702f', roughness: 1 }), molh = mv({ color: '#6b3d1f', roughness: .6 });
  const gIrr = O.I.irrigador().geo(), lotes = [];
  const lote = i => { if (lotes[i]) return lotes[i]; const g = new T.Group(); g.position.set(X(D.POS[i][0]), 0, Z(D.POS[i][1])); const t = malha(gTerra, seca, false), p = malha(gTerra, matPlanta), ir = malha(gIrr); ir.scale.setScalar(.42); ir.position.set(.42, .25, -.42); p.visible = ir.visible = false; p.position.y = .13; g.add(t, p, ir); cena.add(g); return lotes[i] = { g, t, p, ir, k: '', pop: 0 }; };
  const foco = new T.Mesh(new T.RingGeometry(.62, .7, 4, 1), new T.MeshBasicMaterial({ color: '#fff8c8', transparent: true, opacity: .95 })); foco.rotation.set(-PI / 2, 0, PI / 4); foco.position.y = .24; cena.add(foco);

  /* ---- gente e bichos ---- */
  const FERR = { enxada: 'enxada', regador: 'regador', foice: 'foice', mata: 'machado', lago: 'vara' };
  const pessoa = cor => {
    const g = new T.Group(), k = JSON.stringify(cor), c = malha(G('co' + k, () => O.corpo(cor))), p = [-.09, .09].map(x => { const o = malha(G('pe' + k, () => O.perna(cor))); o.position.set(x, .3, 0); return o; }), b = [-.21, .21].map(x => { const o = malha(G('br' + k, () => O.braco(cor))); o.position.set(x, .6, 0); return o; });
    const f = malha(gTerra); f.visible = false; f.position.set(0, -.25, .12); f.scale.setScalar(.62); b[1].add(f); g.add(c, ...p, ...b); g.scale.setScalar(1.12); cena.add(g); return { g, c, p, b, f, fk: '', rx: 0, rz: 0, ang: 0 };
  };
  const equipe = []; let conjuge = null;
  const manada = [];
  const gira = (de, para, k) => { let d = (para - de) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return de + d * k; };

  /* ---- partículas ---- */
  const pontos = (n, cor, tam) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const o = new T.Points(g, new T.PointsMaterial({ color: cor, size: tam, transparent: true, map: bolinha, alphaTest: .05, depthWrite: false })); o.frustumCulled = false; o.visible = false; cena.add(o); return o; };
  const bolinha = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 2, 16, 16, 15); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
  const neveP = pontos(500, '#ffffff', .16), petala = pontos(60, '#ffb0dc', .17), vagas = pontos(40, '#fff07a', .2);
  const chuva = (() => { const n = 500, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); const o = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#cfeaff', transparent: true, opacity: .55 })); o.frustumCulled = false; o.visible = false; cena.add(o); return o; })();
  const gCubo = new T.IcosahedronGeometry(.07, 0), fag = [];
  A.faisca = (x, y, cor, n = 7) => { for (let i = 0; i < n && fag.length < 90; i++) { const o = new T.Mesh(gCubo, new T.MeshBasicMaterial({ color: cor })); o.position.set(X(x), .5, Z(y)); o.v = [(Math.random() - .5) * 2.6, 2 + Math.random() * 2, (Math.random() - .5) * 2.6]; o.t = 0; cena.add(o); fag.push(o); } };
  const fum = Array.from({ length: 5 }, () => { const o = new T.Mesh(new T.SphereGeometry(.2, 10, 8), new T.MeshStandardMaterial({ color: '#fff', transparent: true, roughness: 1 })); cena.add(o); return o; });
  A.vaga = null; A.foco = -1;
  const mVaga = new T.Mesh(new T.SphereGeometry(.16, 14, 10), new T.MeshBasicMaterial({ color: '#fff27a' })), halo = new T.Sprite(new T.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff6a8cc'); g.addColorStop(1, '#ffe65a00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), depthWrite: false })); halo.scale.setScalar(1.7); mVaga.add(halo); cena.add(mVaga);

  /* ---- luz ---- */
  const sol = new T.DirectionalLight('#fff', 3), ceu = new T.HemisphereLight('#fff', '#a88', 1.5);
  sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -21, right: 21, top: 16, bottom: -15, near: 1, far: 80 }); sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .035; sol.shadow.radius = 3; cena.add(sol, sol.target, ceu);
  // [hora do dia 0..1, cor do sol, força, céu, chão, força]
  const LUZ = [[0, '#ffc58a', 2.2, '#ffe6cf', '#a8804a', 1.35], [.1, '#fff0d0', 3, '#e8f4ff', '#b89a5a', 1.6], [.5, '#fff3d8', 3.1, '#e8f4ff', '#b89a5a', 1.6], [.64, '#ff9f4a', 2.9, '#ffd2b0', '#a8683a', 1.35], [.74, '#d8688a', 1.2, '#9a86d8', '#5a4a78', 1.2], [.82, '#a9c2ff', 1.5, '#7f98f0', '#3d4a86', 1.9], [.96, '#a9c2ff', 1.5, '#7f98f0', '#3d4a86', 1.9], [1, '#ffc58a', 2.2, '#ffe6cf', '#a8804a', 1.35]].map(l => l.map(v => typeof v === 'string' ? new T.Color(v) : v));

  /* ---- câmera ---- */
  const cv = { zoom: 1, giro: 0, alt: .8, x: .2, z: -.6 }, alvo = { ...cv };
  let larg = 0, altu = 0, leve = false;
  // qualidade automática: mede de tempos em tempos quanto a placa de vídeo leva para desenhar e troca de nível
  const NIV = [[2, 1], [1.5, 1], [1, 2], [.8, 3], [.65, 5]], px = new Uint8Array(4), gl = ren.getContext(); let niv = devicePixelRatio > 1.5 ? 1 : 2, nq = 0, ruim = 0, teto = 0;
  const desenhaMedindo = () => {
    if (++nq < 30 || nq % 60) return ren.render(cena, cam);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); ren.render(cena, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const ms = performance.now() - t;
    ruim = ms > 15 ? ruim + 1 : 0; A.ms = ms;
    if (ruim > 1 && niv < NIV.length - 1) { teto = ++niv; ruim = 0; larg = 0; } else if (ms < 5 && niv > teto && NIV[niv][0] < devicePixelRatio) { niv--; larg = 0; }
  };
  ren.shadowMap.autoUpdate = false;
  A.leve = v => { if (v === leve) return; leve = v; ren.shadowMap.enabled = !v; cena.traverse(o => { if (o.material) o.material.needsUpdate = true; }); iCap.visible = !v; larg = 0; };
  A.zoom = d => { alvo.zoom = Math.max(.42, Math.min(1.12, alvo.zoom * d)); };
  A.arrasta = (dx, dy) => { const k = 26 / altu * alvo.zoom; alvo.x = Math.max(-12, Math.min(12, alvo.x - dx * k)); alvo.z = Math.max(-7, Math.min(8, alvo.z - dy * k)); };
  A.girar = dx => { alvo.giro = Math.max(-.7, Math.min(.7, alvo.giro - dx * .004)); };
  const camera = dt => {
    const w = tela.clientWidth, h = tela.clientHeight;
    if (w !== larg || h !== altu) { larg = w; altu = h; ren.setPixelRatio(Math.min(leve ? .8 : NIV[niv][0], devicePixelRatio)); ren.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); }
    for (const k in cv) cv[k] += (alvo[k] - cv[k]) * Math.min(1, dt * 9);
    const cab = Math.max(19, 33.5 / cam.aspect) / 2 / Math.tan(cam.fov / 2 * PI / 180) * cv.zoom * .95, r = Math.cos(cv.alt) * cab;
    cam.position.set(cv.x + Math.sin(cv.giro) * r, Math.sin(cv.alt) * cab, cv.z + Math.cos(cv.giro) * r); cam.lookAt(cv.x, 0, cv.z);
  };
  const ray = new T.Raycaster(), plano = new T.Plane(ey, -.2), pt = new T.Vector2(), hit = new T.Vector3();
  A.ponto = e => { const r = tela.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); return ray.ray.intersectPlane(plano, hit) ? [hit.x + 16, hit.z + 10] : [-99, -99]; };
  A.naTela = (x, y, h = 1) => { v3.set(X(x), h, Z(y)).project(cam); return [(v3.x + 1) / 2 * larg, (1 - v3.y) / 2 * altu]; };
  A.naVaga = e => { if (!A.vaga) return false; const r = tela.getBoundingClientRect(); v3.copy(mVaga.position).project(cam); return Math.hypot((v3.x + 1) / 2 * larg - (e.clientX - r.left), (1 - v3.y) / 2 * altu - (e.clientY - r.top)) < 34; };

  /* ---- quadro ---- */
  let chave = '', est = -1;
  A.desenha = (s, t, dt) => {
    uT.value = calmo ? 0 : t; const e = M.estacao(s), P = CEN[e], pasto = !!(s.obras.galinheiro || s.obras.estabulo), k = [e === 3, pasto, s.obras.galinheiro, s.obras.estabulo, M.sala(s, 'mural')].join();
    if (k !== chave) { chave = k; montaObras(s, e === 3); est = -1; }
    if (est !== e) {
      est = e; pintaChao(e, pasto); cores(iCopa, i => P.copa[(i * 7 + (i / 3 | 0)) % P.copa.length]); cores(iPin, () => P.pin); cores(iArb, i => i % 5 === 2 && e < 2 ? P.copa[3] : P.arb); cores(iFlo, i => P.flor[i % 4]);
      const c = new T.Color(); cores(iCap, i => c.set(i % 3 ? P.g1 : P.g3).multiplyScalar(i % 2 ? 1 : .88));
      uA.cor.value.set(P.agua); uA.funda.value.set(P.funda); uA.gelo.value = e === 3 ? 1 : 0; petala.material.color.set(e === 2 ? '#f28a2c' : '#ffb0dc'); cena.background.set(P.g2); iCap.count = e === 3 ? 700 : cap.length;
    }
    camera(dt);
    // hora do dia
    const d = s.tempo % D.DIA / D.DIA; let i = 0; while (LUZ[i + 1][0] <= d) i++;
    const a = LUZ[i], b = LUZ[i + 1], u = (d - a[0]) / (b[0] - a[0]), noite = suave(.66, .8, d) * (1 - suave(.96, 1, d)), chove = s.chuva && e !== 3, nub = s.chuva ? .62 : 1;
    sol.color.copy(a[1]).lerp(b[1], u); sol.intensity = (a[2] + (b[2] - a[2]) * u) * nub; ceu.color.copy(a[3]).lerp(b[3], u); ceu.groundColor.copy(a[4]).lerp(b[4], u); ceu.intensity = a[5] + (b[5] - a[5]) * u;
    const az = noite > .5 ? -.7 : -1.1 + Math.min(d, .74) / .74 * 2.1; sol.position.set(Math.sin(az) * 24, noite > .5 ? 26 : 17 + Math.sin(Math.min(1, d / .74) * PI) * 13, 12);
    uA.luz.value.copy(sol.color).multiplyScalar(.28 * sol.intensity).add(v3c.copy(ceu.color).multiplyScalar(.12 * ceu.intensity)).multiplyScalar(noite > 0 ? 1 - noite * .1 : 1);
    matLuz.emissiveIntensity = noite * 2.4; luzes.forEach(l => { l.intensity = noite * l.f; l.visible = noite > .02; });
    helice.rotation.z = calmo ? 0 : -t * (s.chuva ? 1.5 : .6);
    // canteiros
    const irr = s.obras.irrigador * 10;
    s.canteiros.forEach((c, i) => {
      const L = lote(i), k = c.c ? c.c + (c.g >= 1) : '', um = c.w || (c.c && c.g >= 1) || chove; L.g.visible = true; L.t.material = um ? molh : seca; L.ir.visible = i < irr && i % 5 === 0;
      if (k !== L.k) { L.k = k; L.p.visible = !!k; L.pop = 1; if (k) L.p.geometry = G('pl' + k, () => O.planta(c.c, c.g >= 1)); }
      if (!k) return; L.pop = Math.max(0, L.pop - dt * 3); const q = c.g >= 1 ? 1 + Math.sin(t * 2.5 + i) * .025 + Math.sin(L.pop * PI) * .25 : .22 + c.g * .68; L.p.scale.set(q * (.85 + .15 * q), q, q * (.85 + .15 * q)); L.p.rotation.y = (i % 5 - 2) * .12;
    });
    for (let i = s.canteiros.length; i < lotes.length; i++) if (lotes[i]) lotes[i].g.visible = false;
    foco.visible = A.foco >= 0; if (foco.visible) { foco.position.x = X(D.POS[A.foco][0]); foco.position.z = Z(D.POS[A.foco][1]); }
    // tachos
    while (barris.length < s.tachos.length) { const o = fixo(gBarril, 8.9 + barris.length * .95, 13.85, barris.length); barris.push(o); }
    barris.forEach((o, i) => { const c = s.tachos[i]; o.visible = !!c; if (c) { const q = c.c ? Math.sin(t * 7 + i) * .035 : 0; o.scale.set(1.05 - q, 1.05 + q, 1.05 - q); } });
    // equipe
    while (equipe.length < s.gente.length) equipe.push(pessoa(O.CORES[equipe.length]));
    equipe.forEach((p, i) => {
      const w = s.gente[i]; p.g.visible = !!w && w.at !== 'mina'; if (!w) return;
      const roca = w.at && FERR[w.at] && w.at !== 'mata' && w.at !== 'lago', lado = w.dir || 1, tx = X(w.x) - (roca ? .62 * lado : 0), tz = Z(w.y) + (roca ? .1 : 0), ag = !!w.at && !w.move;
      if (Math.hypot(tx - p.rx, tz - p.rz) > 4) { p.rx = tx; p.rz = tz; }
      const vx = tx - p.rx, vz = tz - p.rz, f = Math.min(1, dt * 11); p.rx += vx * f; p.rz += vz * f; const an = Math.hypot(vx, vz) > .06;
      const ang = an ? Math.atan2(vx, vz) : w.at === 'mata' ? -PI / 2 - .2 : w.at === 'lago' ? .5 : roca ? PI / 2 * lado : 0; p.ang = gira(p.ang, ang, Math.min(1, dt * 10));
      const oc = Math.sin(t * 13 + i * 2), y0 = p.rx > 4.7 && p.rx < 10 && p.rz > 4.6 && p.rz < 5.9 ? .11 : roca ? .08 : 0;
      p.g.position.set(p.rx, y0 + (an ? Math.abs(oc) * .06 : 0), p.rz); p.g.rotation.y = p.ang; p.p[0].rotation.x = an ? oc * .8 : 0; p.p[1].rotation.x = an ? -oc * .8 : 0; p.c.scale.y = an ? 1 : 1 + Math.sin(t * 2.4 + i) * .012;
      const fk = ag && !an ? FERR[w.at] || '' : ''; if (fk !== p.fk) { p.fk = fk; p.f.visible = !!fk; if (fk) { p.f.geometry = G('fe' + fk, () => O.m().mais(O.I[fk](), 0, 0, 0, 1, -PI / 2)); p.f.scale.setScalar(fk === 'vara' ? 1.25 : .68); } }
      const g = Math.sin(t * 9 + i); p.b[0].rotation.x = fk ? (fk === 'regador' || fk === 'vara' ? -.9 : -1.2 + g * .8) : an ? -oc * .7 : 0; p.b[1].rotation.x = fk ? (fk === 'regador' ? -1 + g * .08 : fk === 'vara' ? -1.1 + Math.sin(t * 1.5 + i) * .06 : -1.2 + g * .8) : an ? oc * .7 : 0;
      if (fk === 'regador' && Math.random() < dt * 22) { A.faisca(w.x - .1 * lado, w.y, '#8fdcff', 1); }
    });
    if (s.par) { if (!conjuge || conjuge.v !== s.par) { if (conjuge) cena.remove(conjuge.g); conjuge = pessoa(D.VILA[s.par].cor); conjuge.v = s.par; } const q = t * .18, vx = Math.cos(q), oc = Math.sin(t * 9); conjuge.g.position.set(-9.6 + Math.sin(q) * 2.2, Math.abs(oc) * .04, -4.3); conjuge.g.rotation.y = gira(conjuge.g.rotation.y, vx > 0 ? PI / 2 : -PI / 2, dt * 5); conjuge.p[0].rotation.x = oc * .6; conjuge.p[1].rotation.x = -oc * .6; conjuge.b[0].rotation.x = -oc * .5; conjuge.b[1].rotation.x = oc * .5; }
    if (conjuge) conjuge.g.visible = !!s.par;
    // bichos
    let n = 0; const sor = () => [22 + Math.random() * 8, 7.9 + Math.random() * 4.2];
    for (const b in s.animais) for (let j = 0; j < s.animais[b]; j++, n++) {
      let o = manada[n]; if (!o || o.b !== b) { if (o) cena.remove(o); o = manada[n] = malha(G('bi' + b, O.B[b])); o.b = b; const [x, y] = sor(); o.position.set(x - 16, 0, y - 10); o.esp = Math.random() * 5; o.rotation.y = Math.random() * 6; o.scale.setScalar(b === 'galinha' ? .95 : 1.05); cena.add(o); }
      if ((o.esp -= dt) < 0) { if (!o.al) o.al = sor(); const dx = o.al[0] - 16 - o.position.x, dz = o.al[1] - 10 - o.position.z, q = Math.hypot(dx, dz); if (q < .1) { o.al = null; o.esp = 2 + Math.random() * 6; o.position.y = 0; } else { o.position.x += dx / q * .65 * dt; o.position.z += dz / q * .65 * dt; o.rotation.y = gira(o.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 5)); o.position.y = Math.abs(Math.sin(t * 8 + n)) * .055; o.rotation.z = Math.sin(t * 8 + n) * .04; } }
      else o.rotation.x = b === 'galinha' && Math.sin(t * 1.1 + n * 2) > .6 ? Math.abs(Math.sin(t * 7)) * .35 : 0;
    }
    while (manada.length > n) cena.remove(manada.pop());
    // efeitos
    for (let i = fag.length; i--;) { const o = fag[i]; o.t += dt; o.v[1] -= 9 * dt; o.position.x += o.v[0] * dt; o.position.y += o.v[1] * dt; o.position.z += o.v[2] * dt; o.scale.setScalar(Math.max(.01, 1 - o.t)); if (o.t > .8 || o.position.y < 0) { cena.remove(o); o.material.dispose(); fag.splice(i, 1); } }
    fum.forEach((o, i) => { const q = (t * .16 + i / 5) % 1; o.position.set(-9.1 + Math.sin(q * 5 + i) * .15 + q * .9, 3.4 + q * 2, -7.2); o.scale.setScalar(.6 + q * 1.5); o.material.opacity = .55 * (1 - q); });
    const nev = e === 3 && s.chuva && !calmo, pet = (e === 0 || e === 2) && !s.chuva && !calmo;
    const poeP = (o, f) => { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = f(i); p.setXYZ(i, x, y, z); } p.needsUpdate = true; };
    if (neveP.visible = nev) poeP(neveP, i => [(i * 7.31) % 38 - 19 + Math.sin(t + i) * .5, 12 - (i * 1.37 + t * 1.6) % 12, (i * 3.77) % 26 - 13]);
    if (petala.visible = pet) poeP(petala, i => [(i * 7.31 + t * .9) % 38 - 19, 7 - (i * 1.37 + t * .7) % 7, (i * 3.77 + Math.sin(t + i)) % 26 - 13]);
    if (vagas.visible = noite > .3 && !s.chuva && e !== 3) { vagas.material.opacity = noite * (.7 + Math.sin(t * 3) * .3); poeP(vagas, i => [(i * 7.31) % 34 - 17 + Math.sin(t * .5 + i) * 1.2, .6 + (i * .37) % 1.6 + Math.sin(t + i) * .3, (i * 3.77) % 20 - 10 + Math.cos(t * .4 + i)]); }
    if (chuva.visible = chove && !calmo) { const p = chuva.geometry.attributes.position; for (let i = 0; i < p.count / 2; i++) { const x = (i * 7.31) % 40 - 20, y = 13 - (i * 1.37 + t * 17) % 13, z = (i * 3.77) % 28 - 14; p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + .06, y + .55, z); } p.needsUpdate = true; }
    if (mVaga.visible = !!A.vaga) mVaga.position.set(A.vaga.x - 16 + Math.sin(t * .7) * 2.4, 1.8 + Math.sin(t * 2) * .3, A.vaga.y - 10 + Math.sin(t * 1.3));
    ren.shadowMap.needsUpdate = nq % NIV[niv][1] === 0; desenhaMedindo();
  };
  const v3c = new T.Color();
  A.info = () => ({ ...ren.info.render, niv, gpu: (x => { const e = x.getExtension('WEBGL_debug_renderer_info'); return e && x.getParameter(e.UNMASKED_RENDERER_WEBGL); })(ren.getContext()) });
  window.A = A;
})();
