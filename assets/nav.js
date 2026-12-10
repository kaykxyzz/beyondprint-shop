/* Gliding underline for the top bar. */
document.querySelectorAll('.nav nav').forEach(n=>{
  const i=document.createElement('span');i.className='ind';i.setAttribute('aria-hidden','true');n.appendChild(i);
  const home=()=>n.querySelector('a.on');
  const go=a=>{
    if(!a){n.classList.remove('ind-on');return}
    const fresh=!n.classList.contains('ind-on');
    if(fresh)i.style.transition='none';
    i.style.width=a.offsetWidth+'px';i.style.transform='translateX('+a.offsetLeft+'px)';
    if(fresh){i.offsetWidth;i.style.transition=''}
    n.classList.add('ind-on');
  };
  n.addEventListener('mouseover',e=>{const a=e.target.closest('a');if(a)go(a)});
  n.addEventListener('focusin',e=>{const a=e.target.closest('a');if(a)go(a)});
  n.addEventListener('mouseleave',()=>go(home()));
  n.addEventListener('focusout',e=>{if(!n.contains(e.relatedTarget))go(home())});
  addEventListener('resize',()=>{if(n.classList.contains('ind-on'))go(n.querySelector('a:hover')||home())});
  go(home());
});

/* Reduced motion: hold autoplay videos on their first frame. */
if(matchMedia('(prefers-reduced-motion:reduce)').matches){
  document.querySelectorAll('video[autoplay]').forEach(v=>{v.removeAttribute('autoplay');v.pause()});
}

/* Native scrolling everywhere (the eased wheel hijack made scrolling feel laggy).
   Same-page anchors and back-to-top still glide, landing below the sticky header. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.BPScroll = { to: y => window.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' }) };
  /* same-page anchors (#quote, #shop…) glide with the same feel, landing below the sticky header */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href').slice(1); if (!id) return;
    const el = document.getElementById(id); if (!el) return;
    e.preventDefault();
    const hd = document.getElementById('hd'), off = hd ? hd.offsetHeight : 0;
    S.to(el.getBoundingClientRect().top + scrollY - off);
    try { history.replaceState(null, '', '#' + id); } catch (_) {}
  });
  /* back to top */
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'totop'; b.setAttribute('aria-label', 'Back to top');
  b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
  document.body.appendChild(b);
  b.addEventListener('click', () => S.to(0));
  const show = () => b.classList.toggle('on', scrollY > innerHeight * .8);
  addEventListener('scroll', show, { passive: true }); show();
})();

/* Mega menu: "Shop" and "Brands" open a full-width panel under the header (hover, focus or tap the arrow).
   One config feeds the desktop panel and the phone menu, so every page stays in step. */
(() => {
  const hd = document.getElementById('hd'), nav = hd && hd.querySelector('.nav nav'); if (!nav) return;
  const P = document.querySelector('meta[name="bp-root"]') ? '' : '../';
  const S = P + 'shop/#';
  const cols = [
    ['Apparel', 'cat-apparel', [['Tees & singlets', 'tees-singlets'], ['Polos & uniforms', 'polos-uniforms'], ['Workwear & hi vis', 'workwear-hi-vis'], ['Headwear', 'headwear'], ['Fishing shirts', 'fishing-shirts']]],
    ['Print, signs & stickers', 'cat-print', [['Business print', 'business-print'], ['Signage', 'signage'], ['Event signage', 'event-signage'], ['Stickers & labels', 'stickers-labels']]],
    ['Promo', 'cat-promo', [['Drinkware & coolers', 'drinkware-coolers'], ['Sand-free towels', 'towels'], ['Engravables', 'engravables'], ['Promo & merch', 'promo-merchandise']]],
    ['Design', 'cat-design', [['Logo & brand identity', 'design-branding'], ['Artwork setup', 'design-branding']]]
  ];
  const brands = [['AS Colour', 'as-colour'], ['Biz Collection', 'biz-collection'], ['Hard Yakka', 'hard-yakka'], ['Headwear Professionals', 'headwear-professionals'], ['KingGee', 'kinggee'], ['Legend', 'legend']];
  const esc = s => s.replace(/&/g, '&amp;');
  const panels = {
    shop: `<div class="mm-cols">${cols.map(([t, all, items]) => `<div class="mm-col"><a class="mm-h" href="${S}${all}">${esc(t)}</a><ul>${items.map(([n, s]) =>
      `<li><a href="${S}sub-${s}">${esc(n)}</a></li>`).join('')}</ul><a class="mm-all" href="${S}${all}">Shop all <b>→</b></a></div>`).join('')}
      <a class="mm-feat" href="${P}#specials"><img src="${P}assets/promo-win.webp" alt="" loading="lazy"><span>This month's specials <b>→</b></span></a></div>`,
    brands: `<div class="mm-brands">${brands.map(([n, s]) => `<a href="${S}brand-${s}"><img src="${P}assets/brands/mono/${s}.webp" alt="${esc(n)}" loading="lazy"></a>`).join('')}</div>
      <p class="mm-note">More supplier ranges available on request. <a href="${P}#quote">Ask us for a brand →</a></p>`
  };
  const panel = document.createElement('div');
  panel.className = 'mega'; panel.id = 'mega'; panel.hidden = true;
  hd.appendChild(panel);
  let cur = null, t = 0;
  const open = k => {
    clearTimeout(t); if (cur === k) return; cur = k;
    panel.innerHTML = `<div class="wrap">${panels[k]}</div>`; panel.hidden = false; panel.dataset.k = k;
    nav.querySelectorAll('[data-mega]').forEach(a => a.setAttribute('aria-expanded', String(a.dataset.mega === k)));
  };
  const close = () => { cur = null; panel.hidden = true; nav.querySelectorAll('[data-mega]').forEach(a => a.setAttribute('aria-expanded', 'false')); };
  const later = () => { clearTimeout(t); t = setTimeout(close, 180); };
  nav.querySelectorAll('[data-mega]').forEach(a => {
    a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'mega');
    a.addEventListener('mouseenter', () => open(a.dataset.mega));
    a.addEventListener('focus', () => open(a.dataset.mega));
    a.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(a.dataset.mega); const f = panel.querySelector('a'); f && f.focus(); } });
  });
  nav.querySelectorAll('a:not([data-mega])').forEach(a => a.addEventListener('mouseenter', later));
  nav.addEventListener('mouseleave', later);
  panel.addEventListener('mouseenter', () => clearTimeout(t));
  panel.addEventListener('mouseleave', later);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { const k = cur; close(); const a = nav.querySelector(`[data-mega="${k}"]`); a && a.focus(); } });
  document.addEventListener('focusin', e => { if (cur && !hd.contains(e.target)) close(); });
  hd.querySelectorAll('.nav > :not(nav)').forEach(el => el.addEventListener('focusin', close));
  panel.addEventListener('click', e => { if (e.target.closest('a')) close(); });

  /* phone menu: grouped categories from the same config */
  const m = hd.querySelector('.mnav');
  if (m) m.innerHTML = `<a href="${P}shop/">Shop all</a>` + cols.slice(0, 3).map(([t, all, items]) => `<details><summary>${esc(t)}</summary><div>${items.map(([n, s]) =>
    `<a href="${S}sub-${s}">${esc(n)}</a>`).join('')}<a href="${S}${all}">Shop all ${esc(t.toLowerCase())}</a></div></details>`).join('') +
    `<details><summary>Brands</summary><div>${brands.map(([n, s]) => `<a href="${S}brand-${s}">${esc(n)}</a>`).join('')}</div></details>` +
    `<a href="${P}#specials">Specials</a><a href="${P}about/">About</a><a href="${P}contact/">Contact</a><a href="${P}#quote">Get a quote →</a>`;
  m && m.addEventListener('click', e => { if (e.target.closest('a')) m.classList.remove('open'); });
})();
