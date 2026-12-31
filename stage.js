// تشغيل الـ3D: الحلقة الرئيسية، بطاقات المنتجات، العارض الكبير، وصندوق الهدية.
(async () => {
  const H = Honey3D, T = THREE, still = matchMedia('(prefers-reduced-motion:reduce)').matches, N = PRODUCTS.length;
  try { await Promise.race([document.fonts.load('60px Lalezar', 'عسل'), new Promise(r => setTimeout(r, 4000))]); } catch {}
  const seen = (el, m = '0px') => { const s = { on: false }; new IntersectionObserver(e => { s.on = e[e.length - 1].isIntersecting; }, { rootMargin: m }).observe(el); return s; };
  const frame = () => new Promise(r => requestAnimationFrame(r));

  // ================= المسرح الرئيسي =================
  const cv = $('stage'); let R;
  try { R = H.renderer(cv, false); } catch { cv.remove(); document.querySelectorAll('.jar canvas').forEach(c => c.remove()); return; }
  const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), bg = new T.Color(PRODUCTS[0].bg), want = bg.clone();
  S.background = bg; S.fog = new T.Fog(bg, 10, 20); S.environment = H.env(R); H.lights(S);
  const ring = new T.Group(), RAD = 5.6; S.add(ring);
  const items = PRODUCTS.map((p, i) => {
    const g = new T.Group(), arm = new T.Group(); arm.rotation.y = i / N * Math.PI * 2; arm.add(g); g.position.z = RAD;
    const ped = H.mesh(H.G.hex, H.std(new T.Color(p.bg).lerp(new T.Color('#ffffff'), .28).getStyle(), { roughness: .7 }), 0, -.3, 0); ped.scale.set(1.32, .6, 1.32); g.add(ped);
    const jar = H.product(p); g.add(jar, H.shadow(1.3)); ring.add(arm); return { g, jar, k: 0, fl: null, p };
  });
  const bees = [0, 1, 2].map(i => { const b = H.bee(); b.scale.setScalar(.8); S.add(b); return b; });
  let target = 0, rot = 0, drag = null, W = 0, HH = 0, dist = 15, jump = 0;
  function size() {
    const w = cv.clientWidth, h = cv.clientHeight; if (w === W && h === HH) return; W = w; HH = h;
    R.setPixelRatio(Math.min(devicePixelRatio, w < 760 ? 1.75 : 1.6)); R.setSize(w, h, false); cam.aspect = w / h;
    if (w <= 760) { dist = 22 + Math.max(0, .62 - w / h) * 6; cam.setViewOffset(w, h, 0, h * .2, w, h); } else { dist = 18.5; cam.setViewOffset(w, h, w * .23, 0, w, h); }
    S.fog.near = dist - 5; S.fog.far = dist + 6.5; cam.updateProjectionMatrix();
  }
  const flowersOf = it => { if (!it.fl) { it.fl = H.flowers(it.p.flower); it.fl.scale.setScalar(.001); it.g.add(it.fl); } return it.fl; };
  App.onSelect = d => { target += d; jump = 1; want.set(PRODUCTS[App.cur].bg); };
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: target }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; drag.off = (drag.x - e.clientX) / Math.min(W, 700) * 2.6; });
  const drop = () => { if (!drag) return; const s = Math.max(-5, Math.min(5, Math.round((drag.off || 0) * 1.25))); drag.off = 0; drag = null; if (s) App.step(s); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  function drawHero(t, dt) {
    size(); const e = still ? 1 : 1 - Math.exp(-dt * 5.5), at = target + (drag && drag.off || 0);
    rot += (at - rot) * e; ring.rotation.y = -rot / N * Math.PI * 2; bg.lerp(want, still ? 1 : 1 - Math.exp(-dt * 6)); S.fog.color.copy(bg);
    jump *= Math.exp(-dt * 3);
    items.forEach((it, i) => {
      const on = i === App.cur ? 1 : 0; it.k += (on - it.k) * e; const k = it.k;
      it.g.position.z = RAD + k * 1.5; it.g.position.y = k * .35; const x = Math.sin((i - rot) / N * Math.PI * 2) * RAD, hide = W > 760 ? 1 - T.MathUtils.smoothstep(x, 3, 4.1) : 1; it.g.visible = hide > .01; it.g.scale.setScalar((.86 + k * .3) * Math.max(.001, hide));
      it.jar.rotation.y = k * (still ? -.15 : Math.sin(t * .7) * .42 + jump * 5); it.jar.position.y = still ? 0 : k * Math.abs(Math.sin(jump * 3.1)) * .35;
      if (on) flowersOf(it); if (it.fl) { it.fl.visible = k > .02; it.fl.scale.setScalar(Math.max(.001, k)); it.fl.rotation.y = still ? 0 : Math.sin(t * .5) * .05; }
    });
    bees.forEach((b, i) => { const a = t * (.55 + i * .13) + i * 2.1, r = 1.9 + i * .3; b.position.set(Math.cos(a) * r, 2.1 + i * .55 + Math.sin(t * 1.7 + i) * .3, RAD + .8 + Math.sin(a) * r * .8); b.rotation.set(0, -a - Math.PI / 2, 0); b.wings.forEach(w => w.rotation.x = w.userData.s * (still ? -.4 : Math.sin(t * 60 + i) * .7 - .3)); });
    cam.position.set(0, 3.7, RAD + dist - 5.6); cam.lookAt(0, 1.35, RAD); R.render(S, cam);
  }
  const vis = seen(cv); flowersOf(items[0]); items[0].k = 1; items[0].fl.scale.setScalar(1);
  await frame(); drawHero(0, .016); $('poster').hidden = true;

  // ================= الرسام المشترك للبطاقات =================
  await frame();
  const BW = 1000, BH = 800, off = document.createElement('canvas'); off.width = BW; off.height = BH;
  let B; try { B = H.renderer(off, true); } catch { B = null; }
  let cards = [], spinDraw = () => {}, crateDraw = () => {};
  if (B) {
    B.setSize(BW, BH, false); B.setClearColor(0, 0); B.autoClear = true;
    const scene = () => { const s = new T.Scene(); s.environment = envB; H.lights(s); return s; }, envB = H.env(B);
    const paint = (s, c, cvs, w, h) => { B.setViewport(0, 0, w, h); B.setScissor(0, 0, w, h); B.setScissorTest(true); B.render(s, c); const x = cvs.getContext('2d'); x.clearRect(0, 0, cvs.width, cvs.height); x.drawImage(off, 0, BH - h, w, h, 0, 0, cvs.width, cvs.height); };
    const S2 = scene(), cam2 = new T.PerspectiveCamera(26, 440 / 448, .1, 40); cam2.position.set(0, 2.9, 8.9); cam2.lookAt(0, 1.33, 0);
    const kits = {};
    const kit = id => kits[id] || (kits[id] = (() => { const p = byId[id], g = new T.Group(), jar = H.product(p), fl = H.flowers(p.flower, 6); g.add(jar, fl, H.shadow(1.7)); fl.children.length > 3 && fl.scale.setScalar(.9); g.visible = false; S2.add(g); return { g, jar, fl }; })());
    const shot = (id, ry, cvs, w, h, whole) => { const k = kit(id); k.g.visible = true; k.jar.rotation.y = whole ? 0 : ry; k.g.rotation.y = whole ? ry : 0; paint(S2, cam2, cvs, w, h); k.g.visible = false; };
    window.shot = shot;
    cards = [...document.querySelectorAll('[data-jar]')].map(c => { const o = { c, id: c.dataset.jar, v: seen(c), ry: 0, last: null, hov: false }; const b = c.closest('article'); b.addEventListener('pointerenter', e => o.hov = e.pointerType === 'mouse'); b.addEventListener('pointerleave', () => o.hov = false); return o; });
    // العارض
    const sp = $('spin'); let ry = 0, vy = 0, sd = null;
    sp.addEventListener('pointerdown', e => { sd = e.clientX; sp.setPointerCapture(e.pointerId); }); sp.addEventListener('pointermove', e => { if (sd === null) return; vy = (e.clientX - sd) * .011; ry += vy; sd = e.clientX; });
    for (const n of ['pointerup', 'pointercancel']) sp.addEventListener(n, () => sd = null);
    App.onSheet = () => { ry = -.5; vy = still ? 0 : .02; };
    spinDraw = dt => { if (sd === null) { ry += vy; vy += ((still ? 0 : .006) - vy) * Math.min(1, dt * 2); } cam2.aspect = 1; cam2.updateProjectionMatrix(); shot(App.spinId, ry, sp, 800, 800, true); cam2.aspect = 440 / 448; cam2.updateProjectionMatrix(); };
    // الصندوق
    const S3 = scene(), cam3 = new T.PerspectiveCamera(28, 1000 / 800, .1, 60); cam3.position.set(-3.2, 6.2, 12.4); cam3.lookAt(0, 1.05, 0);
    const wood = H.std('#c98a4b', { roughness: .75 }), wood2 = H.std('#a96d35', { roughness: .8 }), crate = new T.Group(), bx = new T.BoxGeometry(1, 1, 1);
    const plank = (m, x, y, z, w, h, d) => { const o = H.mesh(bx, m, x, y, z); o.scale.set(w, h, d); crate.add(o); };
    plank(wood2, 0, .06, 0, 6.7, .12, 2.5); for (const y of [.36, .86]) { plank(wood, 0, y, 1.25, 6.8, .42, .12); plank(wood, 0, y, -1.25, 6.8, .42, .12); for (const x of [-3.35, 3.35]) plank(wood, x, y, 0, .12, .42, 2.5); }
    for (const x of [-3.2, 3.2]) for (const z of [-1.15, 1.15]) plank(wood2, x, .6, z, .18, 1.25, .18);
    const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 150; const lx = lc.getContext('2d'); lx.font = '120px Lalezar'; lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillStyle = '#4a2208'; lx.fillText('أبو حمزة للعسل', 512, 80);
    const lt = new T.CanvasTexture(lc); lt.encoding = T.sRGBEncoding; const lp = H.mesh(new T.PlaneGeometry(4.6, .67), new T.MeshStandardMaterial({ map: lt, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), 0, .62, 1.33); crate.add(lp);
    const straw = H.shadow(4.6); straw.scale.set(1, .6, 1); S3.add(crate, straw);
    const pool = {}, drops = {}; let dirty = true;
    App.onBox = () => { for (const id of App.box) if (!pool[id]) { const j = H.product(byId[id]); pool[id] = j; S3.add(j); drops[id] = 5; } for (const id in pool) { if (!App.box.includes(id)) drops[id] = 5; pool[id].visible = App.box.includes(id); } dirty = true; };
    const vel = {}, cvC = $('crate'), cv3 = seen(cvC); App.onBox(); let sway = 0;
    crateDraw = (t, dt) => {
      if (!cv3.on) return; let move = false;
      App.box.forEach((id, i) => { const j = pool[id], x = (1 - i) * 2.1; vel[id] = (vel[id] || 0) - dt * 26; drops[id] += vel[id] * dt; if (drops[id] < 0) { drops[id] = 0; vel[id] = still || vel[id] > -2 ? 0 : -vel[id] * .32; } if (still) drops[id] = 0; if (drops[id] > 0) move = true; if (j.userData.x === undefined || drops[id] > 3) j.userData.x = x; const dx = x - j.userData.x; if (Math.abs(dx) > .01) move = true; j.userData.x += dx * Math.min(1, dt * 8); j.position.set(j.userData.x, .12 + drops[id], 0); j.rotation.y = drops[id] * .5; });
      const s = still ? 0 : Math.sin(t * .5) * .12; if (!move && !dirty && Math.abs(s - sway) < .003) return; sway = s; dirty = false; S3.rotation.y = s; paint(S3, cam3, cvC, 1000, 800);
    };
  }
  window.ready3d = true;

  // ================= الحلقة =================
  let last = performance.now(), turn = 0;
  function loop(now) {
    requestAnimationFrame(loop); if (document.hidden) return; const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    if (App.spinId) { spinDraw(dt); return; } if ($('cart').open) return;
    if (vis.on) drawHero(t, dt);
    let budget = 2;                                   // بطاقتين بالكثير بكل إطار
    for (let i = 0; i < cards.length && budget; i++) { const o = cards[(turn + i) % cards.length]; if (!o.v.on) continue;
      const r = o.c.getBoundingClientRect(), base = still ? 0 : ((r.top + r.height / 2) / innerHeight - .5) * -1.3; if (o.hov && !still) o.sp = (o.sp || 0) + dt * 2.4; else o.sp = (o.sp || 0) * .92; if (Math.abs(o.sp) < .01) o.sp = 0;
      const a = base + o.sp; if (o.last !== null && Math.abs(a - o.last) < .012) continue; shotCard(o, a); budget--; turn = (turn + i + 1) % cards.length; i = -1; if (!budget) break; }
    crateDraw(t, dt);
  }
  function shotCard(o, a) { window.shot(o.id, a, o.c, 440, 448, false); if (o.last === null) o.c.previousElementSibling.style.visibility = 'hidden'; o.last = a; }
  requestAnimationFrame(loop);
})();
