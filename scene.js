// كل المجسمات مبنية بالكود (three.js r128)، ما في ملفات 3D خارجية.
const Honey3D = (() => {
  const T = THREE, C = h => new T.Color(h).convertSRGBToLinear();
  const GOLD = Math.PI * (3 - Math.sqrt(5));
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: C(c), roughness: .55, ...o });
  const lathe = (p, n = 56) => new T.LatheGeometry(p.map(a => new T.Vector2(a[0], a[1])), n);
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  // ---------- مواد ----------
  function honeyMat(hex, o = {}) {
    const m = new T.MeshPhysicalMaterial({ color: C(hex), roughness: .22, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .75, ...o });
    const glow = C(hex); 
    m.onBeforeCompile = s => {               // ضو طالع من جوا العسل
      s.uniforms.glow = { value: glow };
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', 'uniform vec3 glow;\nvoid main() {')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fr=max(dot(normalize(vNormal),normalize(vViewPosition)),0.);totalEmissiveRadiance+=glow*pow(fr,1.6)*.62;diffuseColor.rgb*=.45+.55*fr;');
    };
    return m;
  }
  const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .16, roughness: .03, clearcoat: 1, depthWrite: false });

  function env(r) {
    const s = new T.Scene(), box = new T.BoxGeometry(1, 1, 1);
    s.add(mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: C('#94785f'), side: T.BackSide })));
    [[-7, 5, 5, 2, 9, 2, 7], [8, 4, 2, 1.2, 9, 5, 3.4], [0, 11, 0, 9, .4, 9, 2.6], [3, 3, 9, 1, 5, 1, 3]].forEach(([x, y, z, a, b, c, i]) => {
      const m = mesh(box, new T.MeshBasicMaterial({ color: new T.Color(i, i * .97, i * .9) }), x, y, z); m.scale.set(a, b, c); s.add(m); });
    const f = mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ color: C('#7a4a22') }), 0, -4, 0); f.rotation.x = -Math.PI / 2; s.add(f);
    const g = new T.PMREMGenerator(r), t = g.fromScene(s, .03).texture; g.dispose(); return t;
  }
  function renderer(canvas, alpha) {
    const r = new T.WebGLRenderer({ canvas, alpha, antialias: true, preserveDrawingBuffer: alpha });
    r.outputEncoding = T.sRGBEncoding; return r;
  }
  function lights(s) {
    s.add(new T.HemisphereLight(0xffffff, 0xc08a5a, .3));
    const d = new T.DirectionalLight(0xfff3dd, .72); d.position.set(-4, 7, 6); s.add(d);
  }

  // ---------- ملصق ----------
  function bee2d(x, cx, cy, k, ink) {
    x.save(); x.translate(cx, cy); x.scale(k, k); x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = 3;
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 25, -12, 24, 12, s * -.45, 0, 7); x.globalAlpha = .28; x.fill(); x.globalAlpha = 1; x.stroke(); }
    x.beginPath(); x.ellipse(0, 6, 14, 24, 0, 0, 7); x.fill();
    x.beginPath(); x.arc(0, -24, 10, 0, 7); x.fill();
    x.fillStyle = '#ffc52e'; x.fillRect(-12, -2, 24, 6); x.fillRect(-12, 10, 24, 6); x.restore();
  }
  function labelTex(p, w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    const ink = '#2b1206'; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h);
    x.fillStyle = p.bg; x.fillRect(0, h * .74, w, h * .26);
    x.strokeStyle = ink; x.lineWidth = w * .006; x.strokeRect(w * .025, h * .04, w * .95, h * .92);
    bee2d(x, w / 2, h * .2, h / 330, ink);
    const fit = (t, y, size, max) => { do x.font = `${size}px Lalezar, sans-serif`; while (x.measureText(t).width > max && (size -= 2) > 10); x.fillText(t, w / 2, y); };
    x.fillStyle = ink; fit(p.label, h * .53, h * .32, w * .86);
    x.fillStyle = p.dark ? '#fff' : ink; fit('أبو حمزة للعسل', h * .855, h * .15, w * .8);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }

  // ---------- مرطبانات ----------
  const G = {
    glass: lathe([[0, 0], [.78, 0], [.87, .05], [.91, .15], [.91, 1.78], [.87, 1.95], [.76, 2.08], [.74, 2.3]]),
    honey: lathe([[0, .05], [.76, .05], [.84, .1], [.87, .2], [.87, 1.76], [.83, 1.9], [.72, 1.99], [0, 1.99]]),
    lid: lathe([[.7, 2.1], [.79, 2.1], [.82, 2.14], [.82, 2.42], [.8, 2.48], [.72, 2.52], [0, 2.52]]),
    rib: new T.TorusGeometry(.82, .018, 8, 56),
    label: new T.CylinderGeometry(.922, .922, 1.12, 40, 1, true, -1, 2),
    bottle: lathe([[0, 0], [.55, 0], [.62, .05], [.64, .14], [.64, 1.35], [.6, 1.52], [.42, 1.7], [.28, 1.78], [.27, 1.95]]),
    collar: new T.CylinderGeometry(.34, .34, .36, 40), bulb: lathe([[.2, 0], [.21, .3], [.24, .42], [.22, .6], [.14, .74], [0, .79]]),
    blabel: new T.CylinderGeometry(.65, .65, .98, 40, 1, true, -1.1, 2.2),
    hex: new T.CylinderGeometry(1, 1, 1, 6), cell: new T.CylinderGeometry(.115, .115, .16, 6, 1, true),
    ball: new T.SphereGeometry(1, 20, 14), petal: new T.SphereGeometry(1, 40, 10), cone: new T.ConeGeometry(1, 1, 5), stem: new T.CylinderGeometry(1, 1, 1, 6)
  };
  const lidMat = c => c === '#e2b23c' ? std(c, { metalness: .85, roughness: .28 }) : std(c, { roughness: .35 });
  function rbox(w, d, h, r) {
    const s = new T.Shape(), a = w / 2, b = d / 2;
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.translate(0, .05, 0); return g;
  }
  function instances(geo, mat, n, fn) {
    const m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D();
    for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); const c = fn(o, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (c) m.setColorAt(i, c); }
    m.frustumCulled = false; return m;
  }
  function comb(w, d, layers = 1) {
    const g = new T.Group(), sx = .2, sz = .173, nx = Math.round(w / sx), nz = Math.round(d / sz);
    const wax = std('#f2b431', { side: T.DoubleSide, roughness: .4 });
    g.add(instances(G.cell, wax, nx * nz, (o, i) => { const r = Math.floor(i / nx); o.position.set((i % nx - nx / 2 + (r % 2) / 2) * sx, .26, (r - nz / 2) * sz); }));
    const b = mesh(new T.BoxGeometry(w + .12, .22, d + .1), honeyMat('#e88d10'), -.04, .12, -.06); g.add(b); return g;
  }
  const pollenColors = ['#f2a71b', '#e07f12', '#ffd257', '#b9691a', '#f6c443', '#8d8a3a'].map(C);
  const pollenHeap = (n, r, h) => { const q = seeded(7); return instances(new T.SphereGeometry(.055, 7, 5), new T.MeshStandardMaterial({ roughness: .8 }), n, o => {
    const a = q() * 6.28, k = Math.sqrt(q()); o.position.set(Math.cos(a) * k * r, h * (1 - k * k) * (.75 + q() * .25), Math.sin(a) * k * r); return pollenColors[Math.floor(q() * 6)]; }); };

  function product(p) {
    const g = new T.Group();
    const lm = t => new T.MeshStandardMaterial({ map: t, roughness: .62 });
    if (p.id === 'pollen') {
      const q = seeded(3), n = 1500;
      g.add(mesh(rbox(1.5, 1.5, 1.72, .22), std('#c9801a', { roughness: .8 })));
      g.add(instances(new T.SphereGeometry(.058, 7, 5), new T.MeshStandardMaterial({ roughness: .75 }), n, (o, i) => {
        const s = i % 4, u = (q() - .5) * 1.44, y = .1 + q() * 1.68, a = s * Math.PI / 2; o.position.set(Math.cos(a) * .79 + Math.sin(a) * u, y, -Math.sin(a) * .79 + Math.cos(a) * u); return pollenColors[Math.floor(q() * 6)]; }));
      g.add(mesh(rbox(1.68, 1.68, 1.86, .26), glass));
      g.add(mesh(G.lid, lidMat(p.lid), 0, -.14, 0));
      g.add(mesh(new T.PlaneGeometry(1.3, .86), lm(labelTex(p, 1024, 677)), 0, 1, .9));
    } else if (p.id === 'propolis') {
      g.add(mesh(G.bottle, honeyMat(p.honey)));
      g.add(mesh(G.blabel, lm(labelTex(p, 1024, 702)), 0, .76, 0));
      const k = std('#15110e', { roughness: .4 }); g.add(mesh(G.collar, std('#d9a93a', { metalness: .85, roughness: .3 }), 0, 1.98, 0), mesh(G.bulb, k, 0, 2.15, 0)); g.scale.setScalar(1.05);
    } else {
      g.add(mesh(G.honey, honeyMat(p.honey)), mesh(G.glass, glass), mesh(G.lid, lidMat(p.lid)));
      for (const y of [2.2, 2.36]) { const r = mesh(G.rib, lidMat(p.lid), 0, y, 0); r.rotation.x = Math.PI / 2; g.add(r); }
      g.add(mesh(G.label, lm(labelTex(p, 1024, 622)), 0, .98, 0));
    }
    return g;
  }

  // ---------- أزهار ----------
  const green = std('#5f8f3a'), leafM = std('#6fa544', { side: T.DoubleSide }), leafE = std('#7fae93', { side: T.DoubleSide });
  const up = new T.Vector3(0, 1, 0), v = new T.Vector3();
  const tuft = (c, n, len, thick, r, cap) => instances(G.cone, std(c, { roughness: .7 }), n, (o, i) => {
    const y = 1 - (i + .5) / n * (1 - cap), s = Math.sqrt(1 - y * y), a = i * GOLD; v.set(Math.cos(a) * s, y, Math.sin(a) * s);
    o.quaternion.setFromUnitVectors(up, v); o.position.copy(v).multiplyScalar(r + len / 2); o.scale.set(thick, len, thick); });
  const ball = (c, r, y = 0, o) => { const m = mesh(G.ball, std(c, o), 0, y, 0); m.scale.setScalar(r); return m; };
  const petals = (c, n, len, wid, tilt) => instances(G.petal, std(c, { roughness: .6 }), n, (o, i) => {
    const a = i / n * 6.283; o.rotation.set(0, -a, tilt); o.position.set(Math.cos(a) * len * .8 * Math.cos(tilt), Math.sin(tilt) * len * .8, Math.sin(a) * len * .8 * Math.cos(tilt)); o.scale.set(len, .025, wid); });
  const HEAD = {
    caper: () => { const g = new T.Group(); g.add(petals('#fffdf8', 4, .3, .24, .22), tuft('#a13fd0', 46, .52, .012, .03, .35), ball('#7fae4a', .05, .05)); return g; },
    globe: () => { const g = new T.Group(); g.add(ball('#3a55b8', .2), tuft('#5b7df0', 170, .15, .026, .18, -1)); return g; },
    yellow: () => { const g = new T.Group(); g.add(ball('#7c9a3e', .13, -.08), tuft('#a8b85a', 34, .16, .012, .1, -.7), tuft('#ffd21c', 90, .24, .022, .07, .2)); return g; },
    purple: () => { const g = new T.Group(); g.add(ball('#5f7f3c', .17, -.1), tuft('#86a052', 40, .16, .016, .13, -.8), tuft('#c02fc0', 120, .3, .02, .06, .35)); return g; },
    yarrow: () => { const g = new T.Group(); g.add(instances(G.ball, std('#ffcf1a', { roughness: .8 }), 60, (o, i) => { const r = Math.sqrt(i / 60) * .32, a = i * GOLD; o.position.set(Math.cos(a) * r, .1 - r * r, Math.sin(a) * r); o.scale.setScalar(.045); })); return g; },
    euc: () => { const g = new T.Group(); g.add(ball('#8fb07a', .09, -.05), tuft('#fffbe6', 90, .34, .011, .05, -.05)); return g; },
    sidr: () => { const g = new T.Group(); for (let i = 0; i < 4; i++) { const f = new T.Group(); f.add(petals('#f4ec9a', 5, .1, .055, .25), ball('#d2b429', .045, .02)); f.position.set(Math.cos(i * 1.6) * .16, i * .03, Math.sin(i * 1.6) * .16); g.add(f); } return g; },
    rocket: () => { const g = new T.Group(); for (let i = 0; i < 5; i++) { const f = new T.Group(); f.add(petals(i % 2 ? '#f4e9ff' : '#b98be6', 4, .13, .085, .15), ball('#ffe06b', .035, .03)); f.position.set(Math.cos(i * 1.3) * .19, .12 - i * .09, Math.sin(i * 1.3) * .19); g.add(f); } return g; },
    white: () => { const g = new T.Group(); g.add(petals('#ffffff', 6, .2, .1, .3), tuft('#ffc52e', 30, .1, .02, .03, .2)); return g; }
  };
  const LEAF = { euc: ['l', .42, .07], sidr: ['b', .24, .14], caper: ['b', .2, .17], white: ['b', .24, .12] };
  // [x, z, ارتفاع, حجم] ؛ الأزهار حوالين المرطبان
  const SPOTS = [[-1.25, .35, .75, 1.1], [1.3, .3, .95, 1.05], [-1.35, -.5, 1.75, 1.15], [1.35, -.55, 2.0, 1.1], [-.85, 1.0, .32, .8], [.95, .95, .36, .85], [-.6, -1.15, 2.55, 1], [.7, -1.1, 2.75, .95]];
  function flowers(kind, count = 8) {
    const g = new T.Group(), q = seeded(kind.length * 97 + 5);
    if (kind === 'comb') { const a = comb(1.1, .8); a.position.set(1.15, 0, .85); a.rotation.y = -.4; const b = comb(.8, .6); b.position.set(-1.15, 0, .8); b.rotation.y = .6; g.add(a, b); return g; }
    if (kind === 'pollen') {
      const bowl = mesh(lathe([[0, 0], [.35, 0], [.6, .2], [.68, .42], [.62, .42], [.5, .24], [0, .2]], 40), std('#8a4b1f', { side: T.DoubleSide, roughness: .6 }), 1.15, 0, .85);
      const h = pollenHeap(420, .6, .3); h.position.set(1.15, .36, .85); const s = pollenHeap(120, .42, .1); s.position.set(-1.05, .04, .95); g.add(bowl, h, s); return g; }
    const kinds = kind === 'mix' ? ['globe', 'yellow', 'purple'] : kind === 'euc' ? ['euc', 'euc', 'yellow'] : [kind];
    SPOTS.slice(0, count).forEach(([x, z, y, s], i) => {
      const k = kinds[i % kinds.length], root = new T.Vector3(x * .8, 0, z * .8), tip = new T.Vector3(x, y, z), f = new T.Group();
      const d = tip.clone().sub(root), st = mesh(G.stem, green); st.position.copy(root).addScaledVector(d, .5); st.quaternion.setFromUnitVectors(up, d.clone().normalize()); st.scale.set(.022, d.length(), .022); g.add(st);
      f.add(HEAD[k]()); f.position.copy(tip); f.scale.setScalar(s); f.quaternion.setFromUnitVectors(up, v.set(x * .45, .75, .85).normalize()); g.add(f);
      const [, L, W] = LEAF[k] || ['', .26, .055], m = k === 'euc' ? leafE : leafM;
      for (let j = 0; j < 3; j++) { const l = mesh(G.ball, m), a = q() * 6.28; l.position.copy(root).addScaledVector(d, .35 + j * .22).add(v.set(Math.cos(a) * L * .8, 0, Math.sin(a) * L * .8)); l.rotation.set(0, -a, .3 - q() * .7); l.scale.set(L, .015, W); g.add(l); }
    });
    return g;
  }
  function bee() {
    const g = new T.Group(), b = std('#ffb81c', { roughness: .7 }), k = std('#2b1206', { roughness: .6 });
    const add = (m, x, y, z, a, c, d) => { const o = mesh(G.ball, m, x, y, z); o.scale.set(a, c, d); g.add(o); return o; };
    add(b, 0, 0, 0, .15, .11, .11); add(k, .15, .02, 0, .075, .075, .075); add(k, -.13, 0, 0, .05, .06, .06);
    for (const x of [-.05, .05]) { const r = mesh(new T.TorusGeometry(.1, .018, 8, 20), k, x, 0, 0); r.rotation.y = Math.PI / 2; g.add(r); }
    const w = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7, side: T.DoubleSide });
    g.wings = [-1, 1].map(s => { const h = new T.Group(), o = mesh(G.ball, w, 0, .0, s * .13); o.scale.set(.07, .008, .14); h.position.y = .09; h.add(o); h.userData.s = s; g.add(h); return h; });
    return g;
  }
  let sh; const shadow = r => {
    if (!sh) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), a = x.createRadialGradient(64, 64, 14, 64, 64, 64); a.addColorStop(0, 'rgba(40,14,0,.55)'); a.addColorStop(1, 'rgba(40,14,0,0)'); x.fillStyle = a; x.fillRect(0, 0, 128, 128);
      sh = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }); }
    const m = mesh(new T.PlaneGeometry(r * 2, r * 2), sh, 0, .012, 0); m.rotation.x = -Math.PI / 2; return m; };
  return { T, C, G, std, mesh, env, renderer, lights, product, flowers, bee, shadow };
})();
