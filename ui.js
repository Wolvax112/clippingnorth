/* ClippingNorth – design layer v2: fonts, hero clip, calculator, Ctrl+K, theme */
(() => {
  const addCss = h => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); };
  if (!document.querySelector('link[href*="family=Archivo"]')) addCss('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap');
  if (!document.querySelector('link[href^="ui.css"]')) addCss('ui.css?v=2');
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Math.round(n).toLocaleString('en-US');
  const PCOL = { Roblox: '#e2231a', Fortnite: '#7b2ff7', 'PC & Steam': '#1b2838', Console: '#0070d1', Mobile: '#0f8a5f', Minecraft: '#3c8527' };
  const cfg = window.CN_CONFIG;
  const sb = cfg && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false } }) : null;
  let camps = [];
  const loadCamps = async () => { if (!sb) return; const { data } = await sb.from('campaigns').select('id,game,gplat,rate,left_amt,title,cover,cap').eq('status', 'open').order('rate', { ascending: false }); camps = data || []; };

  /* Tema */
  const SUN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  try { const t = localStorage.getItem('cn-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  const themeIcon = () => (document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)) ? SUN : MOON;

  /* Step line follows scroll */
  const onScroll = () => { $$('.step').forEach(st => { const r = st.getBoundingClientRect(); st.style.setProperty('--sp', Math.max(0, Math.min(100, (innerHeight * .65 - r.top) / r.height * 100)) + '%'); }); };
  addEventListener('scroll', onScroll, { passive: true });

  /* Confetti on success */
  function confetti() {
    if (reduce) return;
    const cv = document.createElement('canvas'); cv.id = 'cn-confetti'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
    const g = cv.getContext('2d'), C = ['#7c4dff', '#b47bff', '#ff6bb5', '#3dd6ff', '#22c55e', '#ffd166'];
    const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, s: 4 + Math.random() * 6, c: C[Math.random() * C.length | 0], r: Math.random() * 6 }));
    let n = 0; const f = () => { g.clearRect(0, 0, cv.width, cv.height); P.forEach(p => { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += .2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); g.restore(); }); if (++n < 140) requestAnimationFrame(f); else cv.remove(); };
    requestAnimationFrame(f);
  }
  let lastToast = '';
  const watchToast = () => { const t = $('#toast'); if (!t || t.style.display === 'none') { lastToast = ''; return; } if (t.textContent !== lastToast) { lastToast = t.textContent; if (/Welcome|Application sent|on its way to your bank/.test(lastToast)) confetti(); } };

  /* Home: left headline + a clip */
  function home() {
    const hero = $('#v-home .hero'); if (!hero || hero.dataset.ui === '1') return; hero.dataset.ui = '1';
    hero.classList.add('cn-h');
    const h1 = hero.querySelector('h1'), lead = hero.querySelector('.lead'), ctas = hero.querySelector('.ctas'), tabsRow = ctas && ctas.nextElementSibling;
    if (!h1 || !ctas) return;
    let left = hero.querySelector('.cn-left');
    if (!left) { left = document.createElement('div'); left.className = 'cn-left'; hero.prepend(left); left.append(h1, lead, ctas); if (tabsRow) { tabsRow.classList.add('cn-tabsrow'); hero.append(tabsRow); } }
    left.querySelector('.cn-ticker')?.remove(); hero.querySelector('.cn-clip')?.remove();
    if (camps.length) {
      const items = camps.map(c => `<a href="#k-${esc(c.id)}"><i style="background:${PCOL[c.gplat] || '#6a3cf5'}"></i>${esc(c.game)} <b>${c.rate} SEK / 1,000</b></a>`).join('');
      ctas.insertAdjacentHTML('afterend', `<div class="cn-ticker" aria-label="Open campaigns"><div>${items.repeat(camps.length < 4 ? 4 : 2)}</div></div>`);
    }
    const c = camps.find(x => x.cover) || camps[0];
    const clip = document.createElement('a'); clip.className = 'cn-clip'; clip.href = c ? '#k-' + c.id : '#campaigns';
    clip.setAttribute('aria-label', c ? `Campaign: ${c.game}` : 'Campaigns');
    clip.innerHTML = (c && c.cover ? `<img src="${esc(c.cover)}" alt="">` : '<div class="fallback"></div>') +
      `<div class="top"><span class="rec"><i></i>Clip</span><span>0:00 / 0:30</span></div>
       <div class="bot"><div class="g">${esc(c ? c.game : 'Your next campaign')}</div>
       ${c ? `<span class="pay">${c.rate} SEK per 1,000 views</span>` : ''}
       <div class="tl"><i></i></div><div class="cuts"><span>Hook</span><span>Gameplay</span><span>Game name</span></div></div>`;
    hero.insertBefore(clip, hero.querySelector('.cn-tabsrow'));
  }

  /* Calculator on campaign page */
  function calc() {
    if (!location.hash.startsWith('#k-')) return;
    const side = $$('#app .card').find(c => /Cap per clip/.test(c.textContent)); if (!side || side.parentElement.querySelector('.cn-calc')) return;
    const val = l => { const kv = [...side.querySelectorAll('.kv')].find(k => k.firstElementChild && k.firstElementChild.textContent === l); return kv ? +kv.querySelector('b').textContent.split('/')[0].replace(/\D/g, '') : 0; };
    const rate = val('Pay'), cap = val('Cap per clip'); if (!rate) return;
    const box = document.createElement('div'); box.className = 'card cn-calc';
    box.innerHTML = `<h4>What could your clip earn?</h4>
      <input type="range" min="1000" max="1000000" step="1000" value="50000" aria-label="Views">
      <div class="r"><span id="cn-cv"></span><span>after 10% fee</span></div><div class="v" id="cn-ce" aria-live="polite"></div><p class="note" id="cn-cn" style="margin:4px 0 0"></p>`;
    side.after(box);
    const r = box.querySelector('input'), upd = () => {
      const v = +r.value, g = Math.min(v / 1000 * rate, cap || Infinity);
      box.querySelector('#cn-cv').textContent = num(v) + ' views'; box.querySelector('#cn-ce').textContent = num(g * .9) + ' SEK';
      box.querySelector('#cn-cn').textContent = cap && v / 1000 * rate >= cap ? `Cap reached – max ${num(cap * .9)} SEK per clip. Make more clips to earn more!` : '';
      r.style.background = '';
    };
    r.oninput = upd; upd();
  }

  /* Header buttons: Ctrl+K and theme */
  function headerBtns() {
    const right = $('#right'); if (!right || right.querySelector('.cn-theme')) return;
    right.insertAdjacentHTML('afterbegin', `<button class="cn-kbtn" type="button" aria-label="Search (Ctrl+K)">Search <kbd>Ctrl K</kbd></button><button class="cn-theme" type="button" aria-label="Toggle light/dark mode">${themeIcon()}</button>`);
    right.querySelector('.cn-kbtn').onclick = openK;
    right.querySelector('.cn-theme').onclick = e => {
      const dark = themeIcon() === SUN; document.documentElement.dataset.theme = dark ? 'light' : 'dark';
      try { localStorage.setItem('cn-theme', document.documentElement.dataset.theme); } catch (x) {}
      e.currentTarget.innerHTML = themeIcon();
    };
  }

  /* Command palette */
  const K = document.createElement('div'); K.id = 'cn-k'; K.hidden = true;
  K.innerHTML = '<div class="bx" role="dialog" aria-label="Search"><input placeholder="Search campaigns, games or pages…" aria-label="Search"><ul role="listbox"></ul><div class="ft">↑↓ select · Enter open · Esc close</div></div>';
  document.body.appendChild(K);
  const PAGES = [['#campaigns', 'All campaigns', 'Page'], ['#feed', 'Campaign feed (TikTok mode)', 'Page'], ['#panel', 'My dashboard', 'Page'], ['#new-campaign', 'Apply for a campaign', 'Page'], ['#creators', 'For creators and studios', 'Page'], ['#profile', 'My profile', 'Page'], ['#terms', 'Terms', 'Page']];
  let sel = 0, res = [];
  const drawK = () => {
    const q = K.querySelector('input').value.toLowerCase().trim();
    res = [...camps.map(c => ['#k-' + c.id, `${c.game}`, `${c.gplat || ''} · ${c.rate} SEK / 1,000`]), ...PAGES].filter(x => !q || (x[1] + ' ' + x[2]).toLowerCase().includes(q)).slice(0, 9);
    sel = Math.min(sel, Math.max(0, res.length - 1));
    K.querySelector('ul').innerHTML = res.length ? res.map((x, i) => `<li><a href="${esc(x[0])}" aria-selected="${i === sel}">${esc(x[1])}<span>${esc(x[2])}</span></a></li>`).join('') : '<li class="note" style="padding:14px">No results.</li>';
  };
  function openK() { K.hidden = false; const i = K.querySelector('input'); i.value = ''; sel = 0; drawK(); i.focus(); }
  const closeK = () => { K.hidden = true; };
  K.onclick = e => { if (e.target === K || e.target.closest('a')) closeK(); };
  K.querySelector('input').oninput = () => { sel = 0; drawK(); };
  K.querySelector('input').onkeydown = e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, res.length - 1); drawK(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); drawK(); e.preventDefault(); }
    if (e.key === 'Enter' && res[sel]) { location.hash = res[sel][0]; closeK(); }
  };
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); K.hidden ? openK() : closeK(); }
    if (e.key === 'Escape' && !K.hidden) closeK();
  });

  /* Run after each re-render */
  let q = false;
  const tick = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; headerBtns(); home(); calc(); onScroll(); }); };
  new MutationObserver(tick).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  const tEl = $('#toast'); if (tEl) new MutationObserver(watchToast).observe(tEl, { attributes: true, childList: true, characterData: true, subtree: true });
  loadCamps().then(() => { const h = $('#v-home .hero'); if (h) h.dataset.ui = ''; tick(); });
  tick();
})();
/* ClippingNorth – design layer v2: fonts, hero clip, calculator, Ctrl+K, theme */
(() => {
  const addCss = h => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); };
  if (!document.querySelector('link[href*="family=Archivo"]')) addCss('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap');
  if (!document.querySelector('link[href^="ui.css"]')) addCss('ui.css?v=2');
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Math.round(n).toLocaleString('en-US');
  const PCOL = { Roblox: '#e2231a', Fortnite: '#7b2ff7', 'PC & Steam': '#1b2838', Console: '#0070d1', Mobile: '#0f8a5f', Minecraft: '#3c8527' };
  const cfg = window.CN_CONFIG;
  const sb = cfg && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false } }) : null;
  let camps = [];
  const loadCamps = async () => { if (!sb) return; const { data } = await sb.from('campaigns').select('id,game,gplat,rate,left_amt,title,cover,cap').eq('status', 'open').order('rate', { ascending: false }); camps = data || []; };

  /* Tema */
  const SUN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  try { const t = localStorage.getItem('cn-theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
  const themeIcon = () => (document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)) ? SUN : MOON;

  /* Step line follows scroll */
  const onScroll = () => { $$('.step').forEach(st => { const r = st.getBoundingClientRect(); st.style.setProperty('--sp', Math.max(0, Math.min(100, (innerHeight * .65 - r.top) / r.height * 100)) + '%'); }); };
  addEventListener('scroll', onScroll, { passive: true });

  /* Confetti on success */
  function confetti() {
    if (reduce) return;
    const cv = document.createElement('canvas'); cv.id = 'cn-confetti'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
    const g = cv.getContext('2d'), C = ['#7c4dff', '#b47bff', '#ff6bb5', '#3dd6ff', '#22c55e', '#ffd166'];
    const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, s: 4 + Math.random() * 6, c: C[Math.random() * C.length | 0], r: Math.random() * 6 }));
    let n = 0; const f = () => { g.clearRect(0, 0, cv.width, cv.height); P.forEach(p => { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += .2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); g.restore(); }); if (++n < 140) requestAnimationFrame(f); else cv.remove(); };
    requestAnimationFrame(f);
  }
  let lastToast = '';
  const watchToast = () => { const t = $('#toast'); if (!t || t.style.display === 'none') { lastToast = ''; return; } if (t.textContent !== lastToast) { lastToast = t.textContent; if (/Welcome|Application sent|on its way to your bank/.test(lastToast)) confetti(); } };

  /* Home: left headline + a clip */
  function home() {
    const hero = $('#v-home .hero'); if (!hero || hero.dataset.ui === '1') return; hero.dataset.ui = '1';
    hero.classList.add('cn-h');
    const h1 = hero.querySelector('h1'), lead = hero.querySelector('.lead'), ctas = hero.querySelector('.ctas'), tabsRow = ctas && ctas.nextElementSibling;
    if (!h1 || !ctas) return;
    let left = hero.querySelector('.cn-left');
    if (!left) { left = document.createElement('div'); left.className = 'cn-left'; hero.prepend(left); left.append(h1, lead, ctas); if (tabsRow) { tabsRow.classList.add('cn-tabsrow'); hero.append(tabsRow); } }
    left.querySelector('.cn-ticker')?.remove(); hero.querySelector('.cn-clip')?.remove();
    if (camps.length) {
      const items = camps.map(c => `<a href="#k-${esc(c.id)}"><i style="background:${PCOL[c.gplat] || '#6a3cf5'}"></i>${esc(c.game)} <b>${c.rate} SEK / 1,000</b></a>`).join('');
      ctas.insertAdjacentHTML('afterend', `<div class="cn-ticker" aria-label="Open campaigns"><div>${items.repeat(camps.length < 4 ? 4 : 2)}</div></div>`);
    }
    const c = camps.find(x => x.cover) || camps[0];
    const clip = document.createElement('a'); clip.className = 'cn-clip'; clip.href = c ? '#k-' + c.id : '#campaigns';
    clip.setAttribute('aria-label', c ? `Campaign: ${c.game}` : 'Campaigns');
    clip.innerHTML = (c && c.cover ? `<img src="${esc(c.cover)}" alt="">` : '<div class="fallback"></div>') +
      `<div class="top"><span class="rec"><i></i>Clip</span><span>0:00 / 0:30</span></div>
       <div class="bot"><div class="g">${esc(c ? c.game : 'Your next campaign')}</div>
       ${c ? `<span class="pay">${c.rate} SEK per 1,000 views</span>` : ''}
       <div class="tl"><i></i></div><div class="cuts"><span>Hook</span><span>Gameplay</span><span>Game name</span></div></div>`;
    hero.insertBefore(clip, hero.querySelector('.cn-tabsrow'));
  }

  /* Calculator on campaign page */
  function calc() {
    if (!location.hash.startsWith('#k-')) return;
    const side = $$('#app .card').find(c => /Cap per clip/.test(c.textContent)); if (!side || side.parentElement.querySelector('.cn-calc')) return;
    const val = l => { const kv = [...side.querySelectorAll('.kv')].find(k => k.firstElementChild && k.firstElementChild.textContent === l); return kv ? +kv.querySelector('b').textContent.split('/')[0].replace(/\D/g, '') : 0; };
    const rate = val('Pay'), cap = val('Cap per clip'); if (!rate) return;
    const box = document.createElement('div'); box.className = 'card cn-calc';
    box.innerHTML = `<h4>What could your clip earn?</h4><p class="note" style="margin:0">Drag to try different view counts.</p>
      <input type="range" min="1000" max="1000000" step="1000" value="50000" aria-label="Views">
      <div class="r"><span id="cn-cv"></span><span>after 10% fee</span></div><div class="v" id="cn-ce" aria-live="polite"></div><p class="note" id="cn-cn" style="margin:4px 0 0"></p>`;
    side.after(box);
    const r = box.querySelector('input'), upd = () => {
      const v = +r.value, g = Math.min(v / 1000 * rate, cap || Infinity);
      box.querySelector('#cn-cv').textContent = num(v) + ' views'; box.querySelector('#cn-ce').textContent = num(g * .9) + ' SEK';
      box.querySelector('#cn-cn').textContent = cap && v / 1000 * rate >= cap ? `Cap reached – max ${num(cap * .9)} SEK per clip. Make more clips to earn more!` : '';
      r.style.background = '';
    };
    r.oninput = upd; upd();
  }

  /* Header buttons: Ctrl+K and theme */
  function headerBtns() {
    const right = $('#right'); if (!right || right.querySelector('.cn-theme')) return;
    right.insertAdjacentHTML('afterbegin', `<button class="cn-kbtn" type="button" aria-label="Search (Ctrl+K)">Search <kbd>Ctrl K</kbd></button><button class="cn-theme" type="button" aria-label="Toggle light/dark mode">${themeIcon()}</button>`);
    right.querySelector('.cn-kbtn').onclick = openK;
    right.querySelector('.cn-theme').onclick = e => {
      const dark = themeIcon() === SUN; document.documentElement.dataset.theme = dark ? 'light' : 'dark';
      try { localStorage.setItem('cn-theme', document.documentElement.dataset.theme); } catch (x) {}
      e.currentTarget.innerHTML = themeIcon();
    };
  }

  /* Command palette */
  const K = document.createElement('div'); K.id = 'cn-k'; K.hidden = true;
  K.innerHTML = '<div class="bx" role="dialog" aria-label="Search"><input placeholder="Search campaigns, games or pages…" aria-label="Search"><ul role="listbox"></ul><div class="ft">↑↓ select · Enter open · Esc close</div></div>';
  document.body.appendChild(K);
  const PAGES = [['#campaigns', 'All campaigns', 'Page'], ['#feed', 'Campaign feed (TikTok mode)', 'Page'], ['#panel', 'My dashboard', 'Page'], ['#new-campaign', 'Apply for a campaign', 'Page'], ['#creators', 'For creators and studios', 'Page'], ['#profile', 'My profile', 'Page'], ['#terms', 'Terms', 'Page']];
  let sel = 0, res = [];
  const drawK = () => {
    const q = K.querySelector('input').value.toLowerCase().trim();
    res = [...camps.map(c => ['#k-' + c.id, `${c.game}`, `${c.gplat || ''} · ${c.rate} SEK / 1,000`]), ...PAGES].filter(x => !q || (x[1] + ' ' + x[2]).toLowerCase().includes(q)).slice(0, 9);
    sel = Math.min(sel, Math.max(0, res.length - 1));
    K.querySelector('ul').innerHTML = res.length ? res.map((x, i) => `<li><a href="${esc(x[0])}" aria-selected="${i === sel}">${esc(x[1])}<span>${esc(x[2])}</span></a></li>`).join('') : '<li class="note" style="padding:14px">No results.</li>';
  };
  function openK() { K.hidden = false; const i = K.querySelector('input'); i.value = ''; sel = 0; drawK(); i.focus(); }
  const closeK = () => { K.hidden = true; };
  K.onclick = e => { if (e.target === K || e.target.closest('a')) closeK(); };
  K.querySelector('input').oninput = () => { sel = 0; drawK(); };
  K.querySelector('input').onkeydown = e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, res.length - 1); drawK(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); drawK(); e.preventDefault(); }
    if (e.key === 'Enter' && res[sel]) { location.hash = res[sel][0]; closeK(); }
  };
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); K.hidden ? openK() : closeK(); }
    if (e.key === 'Escape' && !K.hidden) closeK();
  });

  /* Run after each re-render */
  let q = false;
  const tick = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; headerBtns(); home(); calc(); onScroll(); }); };
  new MutationObserver(tick).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  const tEl = $('#toast'); if (tEl) new MutationObserver(watchToast).observe(tEl, { attributes: true, childList: true, characterData: true, subtree: true });
  loadCamps().then(() => { const h = $('#v-home .hero'); if (h) h.dataset.ui = ''; tick(); });
  tick();
})();
