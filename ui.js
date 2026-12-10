/* ClippingNorth – design layer v2: fonts, hero clip, calculator, Ctrl+K, theme */
(() => {
  const addCss = h => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); };
  if (!document.querySelector('link[href*="family=Geist"]')) addCss('https://fonts.googleapis.com/css2?family=Geist:wght@300..800&display=swap');
  if (!document.querySelector('link[href^="ui.css"]')) addCss('ui.css?v=13');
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
  try { document.documentElement.dataset.theme = localStorage.getItem('cn-theme') || 'dark'; } catch (e) { document.documentElement.dataset.theme = 'dark'; }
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
  document.addEventListener('cn-confetti', confetti);
  let lastToast = '';
  const watchToast = () => { const t = $('#toast'); if (!t || t.style.display === 'none') { lastToast = ''; return; } if (t.textContent !== lastToast) { lastToast = t.textContent; if (/Welcome|Application sent|on its way to your bank|You joined the campaign/.test(lastToast)) confetti(); } };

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
  const PAGES = [['#campaigns', 'All campaigns', 'Page'], ['#panel', 'My dashboard', 'Page'], ['#new-campaign', 'Apply for a campaign', 'Page'], ['#creators', 'For creators and studios', 'Page'], ['#profile', 'My profile', 'Page'], ['#terms', 'Terms', 'Page']];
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


  /* Interaction layer: tilt, live clip clock, scroll moments */
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  function tilt(el, max) {
    return; // calm iOS-style hover: no tilt
    if (el.dataset.tilt || reduce || !fine) return; el.dataset.tilt = '1';
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-4px)`;
      el.style.setProperty('--mx', (x + .5) * 100 + '%'); el.style.setProperty('--my', (y + .5) * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
  const once = (el, fn, th = .5) => {
    if (!el || el.dataset.once) return; el.dataset.once = '1';
    if (reduce || !('IntersectionObserver' in window)) return fn();
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold: th });
    io.observe(el);
  };
  const countTo = (el, to, fmt, ms = 1100) => {
    const t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / ms); el.textContent = fmt(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  setInterval(() => {
    const c = $('.cn-clip'); if (!c) return;
    if (!c.dataset.t0) c.dataset.t0 = performance.now();
    const p = ((performance.now() - c.dataset.t0) % 9000) / 9000, s = Math.floor(p * 30);
    const tEl = c.querySelector('.top span:last-child'); if (tEl) tEl.textContent = `0:${String(s).padStart(2, '0')} / 0:30`;
    c.querySelectorAll('.cuts span').forEach((x, i) => x.classList.toggle('on', i === (p < .33 ? 0 : p < .66 ? 1 : 2)));
  }, 250);
  function fx() {
    $$('.cc').forEach(el => tilt(el, 7));
    const clip = $('.cn-clip'); if (clip) tilt(clip, 10);
    // stats count up
    $$('.stats b').forEach(b => once(b, () => {
      const m = b.textContent.match(/^(\d+)(.*)$/); if (!m || +m[1] === 0) return;
      countTo(b, +m[1], v => Math.round(v) + m[2], 900);
    }));
    // step 2: review flips to approved
    const st = $$('.how .step');
    if (st[1]) once(st[1], () => setTimeout(() => { const t = st[1].querySelector('.tag.w'); if (t) { t.className = 'tag ok cn-pop'; t.textContent = 'Approved'; } }, 900));
    // step 3: balance counts up
    if (st[2]) once(st[2], () => { const b = [...st[2].querySelectorAll('.card div')].find(d => /SEK/.test(d.textContent) && !d.children.length); if (b) countTo(b, 1480, v => num(v) + '\u00a0SEK', 1300); });
    // campaign page: drop the game card when it only repeats the cover
    $$('#app .game').forEach(g => { const t = g.children[1]; if (t && !t.textContent.trim()) g.remove(); });
    // step 1 mock: join button gives feedback before navigating
    $$('.how .step:first-child .btn.p').forEach(b => { if (b.dataset.j) return; b.dataset.j = '1'; b.addEventListener('click', e => { if (b.dataset.done) return; e.preventDefault(); b.dataset.done = '1'; b.textContent = 'Joined ✓'; b.classList.add('cn-pop'); setTimeout(() => { location.hash = 'campaigns'; }, 700); }); });
  }

  /* Page and tab changes fade in */
  const appEl = $('#app');
  if (appEl && !reduce) new MutationObserver(() => { appEl.classList.remove('cn-in'); void appEl.offsetWidth; appEl.classList.add('cn-in'); }).observe(appEl, { childList: true });

  /* Sliding tab indicator and header shadow */
  const barPos = {};
  function bars() {
    $$('.tabs, .ptabs').forEach(t => {
      const key = t.classList.contains('ptabs') ? 'p' : 't';
      let b = t.querySelector(':scope > .cn-bar');
      const s = t.querySelector('button[aria-selected=true]'); if (!s) return;
      const to = [s.offsetLeft, s.offsetWidth];
      if (!b) {
        b = document.createElement('i'); b.className = 'cn-bar'; t.appendChild(b); t.classList.add('cn-ind');
        const from = barPos[key] || to; b.style.left = from[0] + 'px'; b.style.width = from[1] + 'px';
        requestAnimationFrame(() => requestAnimationFrame(() => { b.style.left = to[0] + 'px'; b.style.width = to[1] + 'px'; }));
      } else { b.style.left = to[0] + 'px'; b.style.width = to[1] + 'px'; }
      barPos[key] = to;
    });
  }
  document.addEventListener('click', e => { if (e.target.closest('.tabs button, .ptabs button')) requestAnimationFrame(bars); });
  addEventListener('resize', bars);
  addEventListener('scroll', () => { const h = $('header'); if (h) h.classList.toggle('cn-scrolled', scrollY > 4); }, { passive: true });

  /* More life: rotating game word, ripple, magnetic buttons, progress bar, spotlight */
  const WORDS = ['games.', 'Roblox.', 'Fortnite.', 'Minecraft.', 'indie games.'];
  let rotT = null;
  function rotator() {
    const h = $('#v-home .hero h1'); if (!h || h.dataset.rot) return; h.dataset.rot = '1';
    h.innerHTML = 'Get paid to <span class="cn-nb">clip <span class="cn-rot">games.</span></span>';
    if (reduce) return;
    const el = h.querySelector('.cn-rot'); let i = 0;
    clearInterval(rotT);
    rotT = setInterval(() => {
      if (document.hidden) return;
      el.classList.add('out');
      setTimeout(() => { i = (i + 1) % WORDS.length; el.textContent = WORDS[i]; el.classList.remove('out'); el.classList.add('in'); setTimeout(() => el.classList.remove('in'), 20); }, 260);
    }, 2400);
  }
  document.addEventListener('pointerdown', e => {
    const b = null; if (!b) return; // no ripple
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    const w = document.createElement('span'); w.className = 'cn-ripple';
    w.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(w); setTimeout(() => w.remove(), 600);
  });
  function magnets() {
    return; // no magnetic buttons
    if (reduce || !fine) return;
    $$('#v-home .ctas .btn, .bhero .btn').forEach(b => {
      if (b.dataset.mag) return; b.dataset.mag = '1';
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .25}px`; });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }
  const prog = document.createElement('div'); prog.id = 'cn-prog'; document.body.appendChild(prog);
  addEventListener('scroll', () => { const m = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; }, { passive: true });
  if (fine && !reduce) addEventListener('pointermove', e => {
    const h = $('#v-home .hero'); if (!h || h.closest('[hidden]')) return;
    const r = h.getBoundingClientRect(); h.style.setProperty('--sx', e.clientX - r.left + 'px'); h.style.setProperty('--sy', e.clientY - r.top + 'px');
  }, { passive: true });

  /* Bottom navigation on phones */
  const IC = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    camps: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    dash: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'
  };
  const bn = document.createElement('nav'); bn.id = 'cn-bnav'; bn.setAttribute('aria-label', 'Main');
  document.body.appendChild(bn);
  function bnav() {
    const inn = !!$('#right .me, #right .cn-pm');
    const items = [['', 'Home', 'home'], ['campaigns', 'Campaigns', 'camps'], inn ? ['panel', 'Dashboard', 'dash'] : ['login', 'Log in', 'dash'], inn ? ['profile', 'Profile', 'user'] : ['signup', 'Sign up', 'user']];
    const h = location.hash.slice(1), cur = h.startsWith('k-') ? 'campaigns' : h === 'new-campaign' ? 'panel' : h;
    const html = items.map(([k, t, i]) => `<a href="#${k}" ${cur === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[i]}</svg><span>${t}</span></a>`).join('');
    if (bn.innerHTML !== html) bn.innerHTML = html;
  }
  addEventListener('hashchange', bnav);

  /* Find rail: centre card big, neighbours smaller */
  function coverflow() {
    const r = $('#rail'); if (!r) return;
    const cards = [...r.children]; if (!cards.length) return;
    const upd = () => {
      const c = r.getBoundingClientRect(), mid = c.left + c.width / 2;
      cards.forEach(el => {
        const b = el.getBoundingClientRect(), d = Math.min(1, Math.abs(b.left + b.width / 2 - mid) / b.width);
        el.style.setProperty('--cf', (1 - d * .18).toFixed(3));
        el.style.opacity = (1 - d * .45).toFixed(3);
        el.classList.toggle('cn-mid', d < .3);
      });
    };
    if (!r.dataset.cf) {
      r.dataset.cf = '1';
      r.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
      ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(ev => r.addEventListener(ev, () => { r.dataset.touched = '1'; }, { passive: true }));
      ['#rp', '#rn'].forEach(id => { const b = $(id); if (b) b.addEventListener('click', () => { r.dataset.touched = '1'; }); });
      addEventListener('resize', upd);
      [300, 900, 2000].forEach(t => setTimeout(coverflow, t));
    }
    if (!r.dataset.touched) {
      const start = cards[Math.min(1, cards.length - 1)];
      r.scrollLeft = start.offsetLeft - (r.clientWidth - start.offsetWidth) / 2;
    }
    upd();
  }

  /* Profile dropdown in the header */
  const CHEV = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const MI = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    dash: '<path d="M4 20V10M10 20V4M16 20v-7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'
  };
  const mi = (k, t) => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${MI[k]}</svg><span>${t}</span>`;
  function profileMenu() {
    const right = $('#right'); if (!right) return;
    const me = right.querySelector(':scope > a.me'); const out = right.querySelector(':scope > a[data-out]');
    if (!me || !out) return;
    const wrap = document.createElement('div'); wrap.className = 'cn-pm';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cn-pm-btn'; btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = me.innerHTML + `<i class="chev">${CHEV}</i>`;
    const menu = document.createElement('div'); menu.className = 'cn-pm-menu'; menu.setAttribute('role', 'menu');
    const name = (me.querySelector('span:not(.av)') || {}).textContent || '';
    menu.innerHTML = `<div class="hd">${me.querySelector('.av') ? me.querySelector('.av').outerHTML : ''}<div><b>${esc(name)}</b><small>Signed in</small></div></div>
      <a role="menuitem" href="#profile">${mi('user', 'My profile')}</a>
      <a role="menuitem" href="#panel">${mi('dash', 'Dashboard')}</a>
      <a role="menuitem" href="#profile" data-settings>${mi('gear', 'Settings')}</a>
      <a role="menuitem" href="mailto:hej@clippingnorth.com?subject=ClippingNorth%20support">${mi('help', 'Support')}</a>
      <hr>`;
    out.className = 'cn-pm-out'; out.setAttribute('role', 'menuitem'); out.innerHTML = mi('out', 'Log out');
    menu.appendChild(out);
    wrap.append(btn, menu); me.replaceWith(wrap);
    const set = o => { wrap.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
    btn.onclick = e => { e.stopPropagation(); set(!wrap.classList.contains('open')); };
    menu.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; set(false); if (a.hasAttribute('data-settings')) setTimeout(() => { const ed = $('#ed'); if (ed) ed.click(); }, 120); });
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); btn.focus(); } });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) set(false); });
  }

  /* Run after each re-render */
  let q = false;
  const tick = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; profileMenu(); headerBtns(); home(); calc(); fx(); bars(); rotator(); magnets(); bnav(); coverflow(); onScroll(); }); };
  new MutationObserver(tick).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  const tEl = $('#toast'); if (tEl) new MutationObserver(watchToast).observe(tEl, { attributes: true, childList: true, characterData: true, subtree: true });
  loadCamps().then(() => { const h = $('#v-home .hero'); if (h) h.dataset.ui = ''; tick(); });
  tick();
})();
