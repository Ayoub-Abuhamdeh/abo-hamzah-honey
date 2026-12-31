// الواجهة: البطاقات، السلة، الصندوق، رسالة واتساب. الحركة ثلاثية الأبعاد بملف stage.js.
const $ = id => document.getElementById(id), byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const App = { cur: 0, box: [], onSelect() {}, onBox() {}, onSheet() {}, spinId: null };
{
  const on = p => p.dark ? '#fff' : '#2b1206', vars = p => `--b:${p.bg};--t:${on(p)}`;
  let st = { cart: {}, box: false, name: '', area: '', notes: '' };
  const load = d => { if (!d || typeof d !== 'object') return; for (const k of ['name', 'area', 'notes']) if (typeof d[k] === 'string') st[k] = d[k];
    st.cart = {}; for (const k in d.cart || {}) if (byId[k] && d.cart[k] > 0) st.cart[k] = Math.min(99, d.cart[k] | 0); st.gift = Array.isArray(d.gift) ? d.gift.filter(g => Array.isArray(g) && g.length === 3 && g.every(i => byId[i])) : []; };
  st.gift = [];
  try { load(JSON.parse(localStorage.getItem('ah-cart'))); } catch {}
  const save = () => { try { localStorage.setItem('ah-cart', JSON.stringify(st)); } catch {} };

  // ---- المنتجات ----
  $('grid').innerHTML = PRODUCTS.map(p => `<article style="${vars(p)}"><button class="jar" type="button" data-open="${p.id}" aria-label="شوف ${p.name} عن قرب"><img src="img/${p.id}.webp" alt="${p.name}" loading="lazy"><canvas width="640" height="720" data-jar="${p.id}"></canvas></button>
    <h3>${p.name}</h3><p>${p.line}${p.price ? `<br><span class="price">${p.price}</span>` : ''}</p><div class="row"><button class="btn light" type="button" data-add="${p.id}">ضيفه للسلة</button><button class="btn more" type="button" data-open="${p.id}">التفاصيل</button></div></article>`).join('');
  const lum = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
  $('shades').innerHTML = PRODUCTS.filter(p => p.id !== 'pollen' && p.id !== 'propolis').sort((a, b) => lum(b.honey) - lum(a.honey))
    .map(p => `<button type="button" data-open="${p.id}" style="--h:${p.honey};--t:${lum(p.honey) > 122 ? '#2b1206' : '#fff'}"><span>${p.label}</span></button>`).join('');

  // ---- السلة ----
  const total = () => Object.values(st.cart).reduce((a, b) => a + b, 0) + st.gift.length;
  const add = (id, n = 1) => { st.cart[id] = Math.min(99, (st.cart[id] || 0) + n); if (st.cart[id] <= 0) delete st.cart[id]; draw(); };
  const message = () => ['السلام عليكم أبو حمزة، بدي أطلب:', ...Object.entries(st.cart).map(([id, n]) => `• ${byId[id].name} × ${n}`),
    ...st.gift.map(g => `• صندوق هدية: ${g.map(i => byId[i].label).join('، ')}`), '', st.name && `الاسم: ${st.name}`, st.area && `المنطقة: ${st.area}`, st.notes && `ملاحظات: ${st.notes}`, 'ممكن تعطيني السعر والأحجام والتوصيل؟'].filter((l, i, a) => l !== '' && l !== undefined || i && a[i - 1] !== '' && l === '' && i === Object.keys(st.cart).length + st.gift.length + 1).join('\n');
  const link = () => { $('cSend').href = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`; };
  function draw() {
    const n = total(); $('count').textContent = n; $('cartBtn').setAttribute('aria-label', `السلة، فيها ${n}`); $('cEmpty').hidden = n > 0; $('cFull').hidden = !n; if (!n) $('cFull').style.display = 'none'; else $('cFull').style.display = 'grid';
    $('cItems').innerHTML = Object.entries(st.cart).map(([id, q]) => { const p = byId[id]; return `<div class="item" style="${vars(p)}"><img src="jar/${id}.webp" alt=""><strong>${p.name}</strong><div class="qty"><button type="button" data-inc="${id}" aria-label="زيد ${p.name}">+</button><b>${q}</b><button type="button" data-dec="${id}" aria-label="نقّص ${p.name}">−</button></div></div>`; }).join('')
      + st.gift.map((g, i) => `<div class="item" style="--b:#5a2a9c;--t:#fff"><strong>صندوق هدية: ${g.map(x => byId[x].label).join('، ')}</strong><div class="qty"><button type="button" data-ungift="${i}" aria-label="شيل الصندوق">×</button></div></div>`).join('');
    link(); save();
  }
  let sayT; const ping = b => { const c = $('cartBtn'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); if (!b) return; clearTimeout(sayT); if (!b.dataset.t) b.dataset.t = b.textContent; b.textContent = 'انضاف للسلة ✓'; sayT = setTimeout(() => document.querySelectorAll('[data-t]').forEach(e => { e.textContent = e.dataset.t; delete e.dataset.t; }), 1400); };
  for (const [i, k] of [['cName', 'name'], ['cArea', 'area'], ['cNotes', 'notes']]) { $(i).value = st[k]; $(i).addEventListener('input', e => { st[k] = e.target.value.trim(); link(); save(); }); }
  $('cartBtn').onclick = () => $('cart').showModal();
  $('cGo').onclick = () => { $('cart').close(); $('products').scrollIntoView(); };
  $('cCopy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(message()); b.textContent = 'انتسخ. الصقه بواتساب 0799149578'; } catch { b.textContent = 'ما زبط النسخ، احكي على 0799149578'; } setTimeout(() => b.textContent = 'انسخ نص الطلب', 3000); };

  // ---- تفاصيل المنتج ----
  function open(id) {
    const p = byId[id], s = $('sheet'); s.style.cssText = vars(p); $('sName').textContent = p.name; $('sAbout').textContent = p.about;
    $('sPrice').textContent = p.price || ''; $('sPairs').innerHTML = p.pairs.map(t => `<span>${t}</span>`).join('');
    $('sWith').hidden = !p.pairs.length; $('sVid').poster = `video/${id}.jpg`; $('sVid').src = `video/${id}.mp4`; App.spinId = id; s.showModal(); s.scrollTop = 0; App.onSheet(id);
  }
  $('sheet').addEventListener('close', () => { $('sVid').pause(); App.spinId = null; });
  $('sAdd').onclick = e => { add(App.spinId); ping(e.currentTarget); };
  for (const d of document.querySelectorAll('dialog')) { d.querySelector('.x').onclick = () => d.close(); d.addEventListener('click', e => e.target === d && d.close()); }

  // ---- المسرح ----
  App.select = i => {
    const n = PRODUCTS.length; App.cur = ((i % n) + n) % n; const p = PRODUCTS[App.cur], paint = [document.querySelector('header'), $('hero'), document.querySelector('.drip').parentElement];
    for (const e of paint) { e.style.setProperty('--c', p.bg); e.style.setProperty('--on', on(p)); }
    const a = $('tint'), b = a.cloneNode(); a.removeAttribute('id'); b.style.background = p.bg; b.className = 'tint in'; a.after(b); const clean = () => { while (b.previousElementSibling) b.previousElementSibling.remove(); }; b.addEventListener('animationend', clean); if (matchMedia('(prefers-reduced-motion:reduce)').matches) clean(); $('hTag').textContent = p.tag; $('hName').textContent = p.name; $('hLine').textContent = p.line;
  };
  App.step = d => { App.select(App.cur + d); App.onSelect(d); };
  $('next').onclick = () => App.step(1); $('prev').onclick = () => App.step(-1);
  $('hAdd').onclick = e => { add(PRODUCTS[App.cur].id); ping(e.currentTarget); };
  $('hMore').onclick = () => open(PRODUCTS[App.cur].id);
  addEventListener('keydown', e => { if (scrollY > 400 || document.querySelector('dialog[open]')) return; if (e.key === 'ArrowLeft') App.step(1); if (e.key === 'ArrowRight') App.step(-1); });

  // ---- الصندوق ----
  $('picks').innerHTML = PRODUCTS.map(p => `<button type="button" data-pick="${p.id}" aria-pressed="false"><img src="jar/${p.id}.webp" alt="">${p.label}</button>`).join('');
  function drawBox() {
    const n = App.box.length; document.querySelectorAll('[data-pick]').forEach(b => b.setAttribute('aria-pressed', App.box.includes(b.dataset.pick)));
    $('boxSay').textContent = n === 3 ? 'اكتمل الصندوق.' : n ? `ضايل ${n === 2 ? 'واحد' : 'اثنين'}.` : 'الصندوق فاضي، اختار 3.';
    $('boxAdd').disabled = n < 3; $('boxAdd').style.opacity = n < 3 ? .55 : 1; App.onBox();
  }
  $('boxAdd').onclick = e => { st.gift.push([...App.box]); draw(); ping(e.currentTarget); };
  $('boxClear').onclick = () => { App.box = []; drawBox(); };

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.add) { add(d.add); ping(b); } else if (d.open) open(d.open); else if (d.inc) add(d.inc); else if (d.dec) add(d.dec, -1);
    else if (d.ungift) { st.gift.splice(+d.ungift, 1); draw(); }
    else if (d.pick) { const i = App.box.indexOf(d.pick); if (i >= 0) App.box.splice(i, 1); else { if (App.box.length === 3) App.box.shift(); App.box.push(d.pick); } drawBox(); }
  });
  App.box = ['shaflah', 'sidr', 'jarjeer']; drawBox(); draw();
}
