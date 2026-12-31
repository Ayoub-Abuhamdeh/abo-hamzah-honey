// الحركة: كل منتج إله 24 صورة من كل الجهات (spin/<id>/00..23.webp)، ورا بعض بتعطي لفّة 3D واقعية.
{
  const FR = 24, N = PRODUCTS.length, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sets = {};
  // بتحمّل صور اللفّة مرة وحدة لكل منتج
  const frames = id => sets[id] || (sets[id] = (() => {
    const s = { im: [], n: 0 }; let next = 0;
    const load = () => { if (next >= FR) return; const i = next++, m = new Image(); m.onload = () => { s.im[i] = m; s.n++; load(); }; m.onerror = () => { s.n++; load(); }; m.src = `spin/${id}/${String(i).padStart(2, '0')}.webp`; };
    for (let k = 0; k < 6; k++) load(); return s;
  })());
  const put = (cx, im) => { cx.clearRect(0, 0, 640, 720); cx.drawImage(im, 0, 0, 640, 720); };
  const show = (o, f) => { f = ((Math.round(f) % FR) + FR) % FR; const im = o.s && o.s.im[f]; if (!im || o.f === f) return; o.f = f; put(o.cx, im); };

  // ================= المسرح الرئيسي =================
  const st = $('stage'); let W = 0, H = 0, S = 0, wide = true, target = 0, rot = 0, drag = null, moving = true, on = true;
  const items = PRODUCTS.map((p, i) => {
    const e = document.createElement('div'), c = document.createElement('canvas'), b = new Image(); e.className = 'it'; c.width = 640; c.height = 720; b.alt = ''; e.append(c, b); st.append(e);
    const o = { p, e, b, cx: c.getContext('2d'), f: null, s: null }, m = new Image(); m.onload = () => { if (o.f === null) put(o.cx, m); }; m.src = `img/${p.id}.webp`; return o; });
  const bees = still ? [] : [0, 1].map(() => { const d = document.createElement('div'), m = new Image(); d.className = 'bee'; m.src = 'img/bee.webp'; m.alt = ''; d.append(m); st.append(d); return { d }; });
  const wrap = o => ((o + N / 2) % N + N) % N - N / 2;
  function size() { W = st.clientWidth; H = st.clientHeight; wide = W > 760; S = wide ? Math.min(H * .74, W * .4) : Math.min(W * .9, (H - 285) * .9); st.style.setProperty('--lx', wide ? '27%' : '50%'); items.forEach(o => { o.e.style.width = S + 'px'; o.e.style.height = S * 1.125 + 'px'; }); moving = true; }
  new ResizeObserver(size).observe(st); size();
  new IntersectionObserver(e => on = e[e.length - 1].isIntersecting).observe(st);
  function place() {
    const cx = wide ? W * .27 : W / 2, cy = wide ? H * .47 : (H - 270) / 2;
    items.forEach((o, i) => {
      const d = wrap(i - rot), a = d / N * Math.PI * 2, z = (Math.cos(a) + 1) / 2, x = Math.sin(a) * (wide ? W * .34 : W * 1.02), k = .34 + .66 * z ** 6;
      const op = z ** 2.4 * (wide ? Math.min(1, Math.max(0, (W * .235 - x) / (W * .05))) : 1);
      o.e.style.transform = `translate(${cx + x - S / 2}px,${cy - S * .5625 - (1 - z) * H * .1 + (1 - k) * S * .3}px) scale(${k})`; o.e.style.opacity = op; o.e.style.zIndex = Math.round(z * 100); o.e.style.visibility = op < .02 ? 'hidden' : 'visible';
      if (Math.abs(d) < 1.6) show(o, d * FR);
    });
  }
  function settle() { const o = items[App.cur]; if (!o.b.src) { o.b.onload = () => { if (!moving && items[App.cur] === o) o.e.classList.add('big'); }; o.b.src = `img/${o.p.id}-big.webp`; } else if (o.b.complete) o.e.classList.add('big');
    o.s = frames(o.p.id); if (!(navigator.connection && navigator.connection.saveData)) for (const d of [1, -1]) { const q = items[(App.cur + d + N) % N]; setTimeout(() => q.s = frames(q.p.id), 900); } }
  const go = () => { if (!moving) { moving = true; items.forEach(o => o.e.classList.remove('big')); } };
  App.onSelect = d => { target += d; const o = items[App.cur]; o.s = frames(o.p.id); go(); };
  st.addEventListener('pointerdown', e => { drag = { x: e.clientX, off: 0 }; st.setPointerCapture(e.pointerId); });
  st.addEventListener('pointermove', e => { if (!drag) return; drag.off = (drag.x - e.clientX) / Math.min(W, 700) * 1.9; if (Math.abs(drag.off) > .02) go(); });
  const drop = () => { if (!drag) return; const o = drag.off, s = Math.abs(o) < .12 ? 0 : Math.sign(o) * Math.max(1, Math.min(4, Math.round(Math.abs(o)))); drag = null; if (s) App.step(s); };
  st.addEventListener('pointerup', drop); st.addEventListener('pointercancel', drop);

  // ================= العارض الكبير =================
  const sp = $('spin'), view = { cx: sp.getContext('2d'), f: null, s: null }; let a = 0, va = 0, sd = null, auto = 0;
  App.onSheet = id => { view.s = frames(id); view.f = null; a = 0; va = 0; auto = still ? 0 : 1; view.cx.clearRect(0, 0, 640, 720); const m = new Image(); m.onload = () => { if (App.spinId === id && view.f === null) put(view.cx, m); }; m.src = `img/${id}.webp`; };
  sp.addEventListener('pointerdown', e => { sd = e.clientX; auto = 0; sp.setPointerCapture(e.pointerId); });
  sp.addEventListener('pointermove', e => { if (sd === null) return; va = (e.clientX - sd) / sp.clientWidth * FR * .9; a += va; sd = e.clientX; });
  for (const n of ['pointerup', 'pointercancel']) sp.addEventListener(n, () => sd = null);
  function spinView(dt) {
    const n = view.s.n; $('spinSay').textContent = n < FR ? `عم نجهّز اللفّة ${Math.round(n / FR * 100)}%` : 'اسحب لتلفّه'; if (n < FR) return;
    if (auto) { auto = Math.max(0, auto - dt / 2.4); a = FR * (1 - auto) ** 2 * (3 - 2 * (1 - auto)); } else if (sd === null) { a += va; va *= Math.exp(-dt * 4); }
    show(view, a);
  }

  // ================= البطاقات: لفّة كاملة لما يمر عليها الماوس =================
  const spinning = new Set();
  if (!still) document.querySelectorAll('[data-jar]').forEach(c => { const o = { cx: c.getContext('2d'), f: null, t: 0, b: c.parentElement, s: null };
    c.closest('article').addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || spinning.has(o)) return; o.s = frames(c.dataset.jar); o.t = 0; spinning.add(o); }); });

  // ================= صندوق الهدية =================
  const cr = $('crate'); cr.innerHTML = '<img src="img/crate-back.webp" alt=""><img src="img/crate-front.webp" alt="">'; const front = cr.lastChild, inBox = {};
  App.onBox = () => {
    for (const id in inBox) if (!App.box.includes(id)) { inBox[id].remove(); delete inBox[id]; }
    App.box.forEach((id, i) => { let m = inBox[id]; if (!m) { m = inBox[id] = new Image(); m.className = 'j'; m.alt = ''; m.src = `jar/${id}.webp`; cr.insertBefore(m, front); } m.style.setProperty('--x', (375 + (1 - i) * 300) / 10.8 + '%'); });
  }; App.onBox();

  // ================= الحلقة =================
  let last = performance.now(); place(); settle();
  function loop(now) {
    requestAnimationFrame(loop); if (document.hidden) return; const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    if (App.spinId) { spinView(dt); return; }
    for (const o of spinning) { if (o.s.n < FR) continue; o.b.classList.add('go'); o.t += dt / 1.8; const e = Math.min(1, o.t); show(o, FR * e * e * (3 - 2 * e)); if (e === 1) { o.b.classList.remove('go'); o.f = null; spinning.delete(o); } }
    if (!on) return;
    if (moving) { const at = target + (drag ? drag.off : 0); rot += (at - rot) * (still ? 1 : 1 - Math.exp(-dt * 4.2)); if (!drag && Math.abs(at - rot) < .004) { rot = target; moving = false; } place(); if (!moving) settle(); }
    bees.forEach((b, i) => { const k = t * (.42 + i * .11) + i * 2.6, x = Math.cos(k), cx = wide ? W * .27 : W / 2, cy = wide ? H * .4 : (H - 270) * .42, front = Math.sin(k) > 0; b.d.style.zIndex = front ? 150 : 60; b.d.style.transform = `translate(${cx + x * S * .56 - 45}px,${cy - S * .5 + Math.sin(k * 1.7 + i) * S * .1}px) scale(${(Math.sin(k) > 0 ? -1 : 1) * (.8 + Math.sin(k) * .2)},${.8 + Math.sin(k) * .2})`; });
  }
  requestAnimationFrame(loop); window.ready3d = true;
}
