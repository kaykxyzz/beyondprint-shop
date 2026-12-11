/* Shop page: filter + sort the catalogue, product panel with options, tier pricing, logo upload, add to cart. */
(() => {
  const CAT = window.BP_CAT, CART = window.BP_CART; if (!CAT) return;
  const { money, tierOf, unit } = CAT;
  const $ = s => document.querySelector(s), grid = $('#shopgrid'), dlg = $('#pdlg');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let group = 'all', sub = '', brand = '', colour = '', sort = 'popular';
  const label = { unit: 'units', pack: 'packs', set: 'sets', sign: 'signs', job: 'job' };

  /* left sidebar: groups with their categories, then brands */
  const inGroup = g => CAT.products.filter(p => g === 'all' || p.group === g).length;
  const inSub = c => CAT.products.filter(p => CAT.slug(p.c) === c).length;
  const inBrand = b => CAT.products.filter(p => p.b && CAT.slug(p.b) === b).length;
  const btn = (attrs, name, n) => `<button type="button" ${attrs}>${esc(name)} <i>${n}</i></button>`;
  const catList = $('#sfcats'), brandList = $('#sfbrands'), side = $('#sfilters'), tog = $('#sftoggle'), clear = $('#sfclear');
  catList.innerHTML = `<li>${btn('data-g="all"', 'All products', inGroup('all'))}</li>` + CAT.groups.filter(([k]) => k !== 'all').map(([k, n]) => {
    const cs = CAT.cats.filter(c => c.group === k);
    return `<li class="g">${btn(`data-g="${k}"`, n, inGroup(k))}${cs.length ? `<ul>${cs.map(c => `<li>${btn(`data-sub="${c.s}"`, c.n, inSub(c.s))}</li>`).join('')}</ul>` : ''}</li>`;
  }).join('');
  brandList.innerHTML = `<li>${btn('data-b=""', 'All brands', CAT.products.filter(p => p.b).length)}</li>` + CAT.brands.map(b => `<li>${btn(`data-b="${b.s}"`, b.n, inBrand(b.s))}</li>`).join('');
  side.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.g !== undefined) { group = t.dataset.g; sub = ''; }
    else if (t.dataset.sub !== undefined) { sub = t.dataset.sub; group = CAT.cats.find(c => c.s === sub).group; }
    else if (t.dataset.b !== undefined) brand = t.dataset.b;
    else if (t === clear) { group = 'all'; sub = ''; brand = ''; colour = ''; }
    render(); if (matchMedia('(max-width:860px)').matches) setOpen(false);
  });
  const setOpen = o => { side.classList.toggle('open', o); tog.setAttribute('aria-expanded', String(o)); };
  tog.addEventListener('click', () => setOpen(!side.classList.contains('open')));
  /* colour filter: products match on the swatch colours in products.js */
  const FAM = [['black', 'Black', ['#111417']], ['white', 'White', ['#ffffff']], ['grey', 'Grey', ['#6e7174']], ['navy', 'Navy', ['#1f3a5f']],
    ['teal', 'Teal', ['#5eafa6', '#a3dbd3']], ['pink', 'Pink', ['#f8bec2']], ['sand', 'Sand & natural', ['#c9b79c', '#e9e2d4']],
    ['yellow', 'Yellow', ['#f6c400']], ['orange', 'Orange', ['#f26b1d']], ['lime', 'Lime', ['#c6e86b']]];
  const hasCol = (p, k) => { const f = FAM.find(x => x[0] === k); return (p.colours || []).some(c => f[2].some(h => String(c).toLowerCase().includes(h))); };
  const colSel = $('#shopcolour');
  colSel.innerHTML = '<option value="">All colours</option>' + FAM.map(([k, n]) => [k, n, CAT.products.filter(p => hasCol(p, k)).length])
    .filter(x => x[2]).map(([k, n, c]) => `<option value="${k}">${esc(n)} (${c})</option>`).join('');
  colSel.addEventListener('change', () => { colour = colSel.value; render(); });
  $('#shopsort').addEventListener('change', e => { sort = e.target.value; render(); });

  function render() {
    side.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', String(!sub && b.dataset.g === group)));
    side.querySelectorAll('[data-sub]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sub === sub)));
    side.querySelectorAll('[data-b]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.b === brand)));
    side.querySelectorAll('.g').forEach(li => li.classList.toggle('on', li.firstElementChild.dataset.g === group));
    clear.hidden = group === 'all' && !sub && !brand && !colour; colSel.value = colour;
    const gName = (CAT.groups.find(([k]) => k === group) || [, 'All products'])[1], sName = sub && CAT.cats.find(c => c.s === sub).n, bName = brand && CAT.brands.find(b => b.s === brand).n;
    $('#sfnow').textContent = [sName || gName, bName, colour && FAM.find(x => x[0] === colour)[1]].filter(Boolean).join(' · ');
    let list = CAT.products.filter(p => (group === 'all' || p.group === group) && (!sub || CAT.slug(p.c) === sub) && (!brand || (p.b && CAT.slug(p.b) === brand)) && (!colour || hasCol(p, colour)));
    if (sort === 'low') list = [...list].sort((a, b) => a.p - b.p);
    if (sort === 'high') list = [...list].sort((a, b) => b.p - a.p);
    $('#shopcount').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
    grid.innerHTML = list.length ? '' : `<p class="none">Nothing here yet. <a href="../#quote">Ask us for a quote</a> — we can source most products and brands.</p>`;
    grid.innerHTML += list.map(p => `<article class="prod" id="p-${p.id}">
      <button type="button" class="hit" data-open="${p.id}" aria-label="Customise ${esc(p.n)}"></button>
      <div class="im"><img src="${p.img}" alt="${esc(p.n)}" loading="lazy"></div>
      <div class="bd"><span class="cat">${esc(p.c)}${p.b ? ` · ${esc(p.b)}` : ''}</span><div class="nm">${esc(p.n)}</div>
        <div class="meta"><div class="price"><span>from</span>${money(p.p)}</div><span class="min">Min ${p.min} ${label[p.unit] === 'units' ? '' : label[p.unit]}</span></div>
        <span class="go">Customise <b>→</b></span></div></article>`).join('');
  }
  grid.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openProduct(b.dataset.open); });

  /* product panel */
  let cur = null, logo = null, lastFocus = null;
  function openProduct(id) {
    const p = CAT.byId(id); if (!p) return; cur = p; logo = null; lastFocus = document.activeElement;
    const sizes = p.sizes ? `<fieldset class="f"><legend>Sizes <small>(enter how many of each)</small></legend><div class="sizes">${p.sizes.map(s =>
      `<label><span>${s}</span><input type="number" inputmode="numeric" min="0" step="1" value="0" data-size="${s}"></label>`).join('')}</div></fieldset>`
      : `<div class="f"><label for="pq">Quantity <small>(${label[p.unit]})</small></label><input id="pq" type="number" inputmode="numeric" min="${p.min}" step="1" value="${p.min}"></div>`;
    const colours = p.colours ? `<fieldset class="f"><legend>Colour</legend><div class="sw">${p.colours.map((c, i) =>
      `<label class="swc"><input type="radio" name="pc" value="${i}" ${i ? '' : 'checked'}><i style="background:${c}"></i><span class="vh">Colour ${i + 1}</span></label>`).join('')}</div></fieldset>` : '';
    const deco = p.deco && p.deco.length > 1 ? `<div class="f"><label for="pd">Decoration</label><select id="pd">${p.deco.map(([n, a], i) =>
      `<option value="${i}">${esc(n)}${a ? ` (+${money(a)} each)` : ''}</option>`).join('')}</select></div>` : '';
    const tiers = p.tiers.length > 1 ? `<div class="f"><span class="lab">Price per ${p.unit} by quantity</span><table class="tiers"><thead><tr>${p.tiers.map(([q]) => `<th>${q}+</th>`).join('')}</tr></thead>
      <tbody><tr>${p.tiers.map(([q, f]) => `<td data-q="${q}">${money(p.p * f)}</td>`).join('')}</tr></tbody></table></div>` : '';
    dlg.querySelector('.pd-body').innerHTML = `
      <div class="pd-img"><img loading="lazy" decoding="async" src="${p.img}" alt="${esc(p.n)}"></div>
      <div class="pd-form">
        <span class="cat">${esc(p.c)}</span><h2 id="pdt">${esc(p.n)}</h2><p class="desc">${esc(p.d)}</p>
        ${colours}${sizes}${deco}${tiers}
        <fieldset class="f"><legend>Your logo or artwork</legend>
          <label class="drop" for="pl"><input id="pl" type="file" accept="image/*,.pdf,.ai,.eps,.svg"><span class="drop-t">Upload your logo <small>PNG, JPG, SVG, PDF or AI</small></span><img class="drop-i" alt="" hidden></label>
          <p class="hint">No file yet? Add to cart anyway and send it after you order. We’ll email a free art proof either way.</p></fieldset>
        <div class="f"><label for="pn">Notes <small>(optional)</small></label><textarea id="pn" rows="2" placeholder="Print colours, placement, names on backs…"></textarea></div>
        <div class="pd-total"><div><span class="lab">Total incl. GST</span><b id="ptot">$0</b><small id="punit"></small></div>
          <button type="button" class="btn btn-dark" id="padd">Add to cart <span class="arw">→</span></button></div>
        <p class="err" id="perr" role="alert"></p>
      </div>`;
    dlg.querySelectorAll('input,select').forEach(i => i.addEventListener('input', price));
    dlg.querySelector('#pl').addEventListener('change', readLogo);
    dlg.querySelector('#padd').addEventListener('click', add);
    price();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('modal-open');
    try { history.replaceState(null, '', '#p-' + p.id); } catch (_) {}
  }
  const qtyOf = () => cur.sizes ? [...dlg.querySelectorAll('[data-size]')].reduce((s, i) => s + Math.max(0, +i.value || 0), 0) : Math.max(0, +(dlg.querySelector('#pq').value) || 0);
  const decoOf = () => { const s = dlg.querySelector('#pd'); return cur.deco ? cur.deco[s ? +s.value : 0] : null; };
  function price() {
    const q = qtyOf(), dc = decoOf(), u = unit(cur, Math.max(q, cur.min), dc ? dc[1] : 0), tier = tierOf(cur, q);
    dlg.querySelector('#ptot').textContent = q ? money(u * q) : money(0);
    dlg.querySelector('#punit').textContent = q ? `${q} × ${money(u)}` : `Minimum ${cur.min}`;
    dlg.querySelectorAll('.tiers td').forEach(td => td.classList.toggle('on', +td.dataset.q === tier[0] && q >= cur.min));
    dlg.querySelector('#perr').textContent = '';
  }
  function readLogo(e) {
    const f = e.target.files[0]; const img = dlg.querySelector('.drop-i'), t = dlg.querySelector('.drop-t');
    if (!f) return;
    logo = { name: f.name, key: Date.now().toString(36), data: null };
    t.innerHTML = `${esc(f.name)} <small>Tap to change</small>`;
    if (f.type.startsWith('image/') && f.size < 1.5e6) {
      const r = new FileReader(); r.onload = () => { logo.data = r.result; img.src = r.result; img.hidden = false; }; r.readAsDataURL(f);
    } else img.hidden = true;
  }
  function add() {
    const q = qtyOf(), err = dlg.querySelector('#perr');
    if (q < cur.min) { err.textContent = `This product starts at ${cur.min} ${label[cur.unit]}. Add ${cur.min - q} more to continue.`; return; }
    const dc = decoOf(), u = unit(cur, q, dc ? dc[1] : 0);
    const ci = dlg.querySelector('[name=pc]:checked');
    const sizes = cur.sizes ? Object.fromEntries([...dlg.querySelectorAll('[data-size]')].map(i => [i.dataset.size, Math.max(0, +i.value || 0)])) : null;
    let lg = null;
    if (logo) { lg = { name: logo.name, key: logo.key }; if (logo.data && CART) CART.logoPut(logo.key, logo.data); }
    CART && CART.add({ pid: cur.id, name: cur.n, img: cur.img, qty: q, unit: Math.round(u * 100) / 100, total: Math.round(u * q * 100) / 100,
      unitLabel: label[cur.unit], colourName: ci && cur.colours.length > 1 ? `Colour ${+ci.value + 1}` : null, colour: ci ? cur.colours[+ci.value] : null,
      deco: dc && cur.deco.length > 1 ? dc[0] : null, sizes, logo: lg, notes: dlg.querySelector('#pn').value.trim() });
    closeProduct(); CART && CART.open();
  }
  function closeProduct() {
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    document.documentElement.classList.remove('modal-open');
    try { history.replaceState(null, '', location.pathname); } catch (_) {}
    if (lastFocus) lastFocus.focus();
  }
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-pclose]')) closeProduct(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeProduct(); });

  /* deep links: #cat-apparel filters, #p-tee-staple opens a product */
  const route = () => {
    const h = location.hash.slice(1);
    if (h === 'cat-stickers') { sub = 'stickers-labels'; group = 'print'; brand = ''; render(); return; }
    if (h.startsWith('cat-')) { const g = h.slice(4); if (CAT.groups.some(([k]) => k === g)) { group = g; sub = ''; brand = ''; render(); } }
    if (h.startsWith('sub-')) { const c = CAT.cats.find(c => c.s === h.slice(4)); if (c) { sub = c.s; group = c.group; brand = ''; render(); } }
    if (h.startsWith('brand-')) { const b = CAT.brands.find(b => b.s === h.slice(6)); if (b) { brand = b.s; group = 'all'; sub = ''; render(); } }
    if (h === 'brands') { setOpen(true); brandList.querySelector('button').focus({ preventScroll: true }); }
    if (h === 'brands' || /^(cat|sub|brand)-/.test(h)) document.querySelector('.shoplay').scrollIntoView({ block: 'start' });
    if (h.startsWith('p-')) { const p = CAT.byId(h.slice(2)); if (p) { if (group !== 'all' && p.group !== group) { group = 'all'; render(); } openProduct(p.id); } }
  };
  render(); route();
  addEventListener('hashchange', route);
})();
