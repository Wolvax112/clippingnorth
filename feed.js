/* ClippingNorth – TikTok-style campaign feed (#feed) */
(() => {
  const cfg = window.CN_CONFIG; if (!cfg || !window.supabase) return;
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kr = n => Math.round(n).toLocaleString('en-US') + ' SEK';
  const PCOL = { Roblox: '#e2231a', Fortnite: '#7b2ff7', 'PC & Steam': '#1b2838', Console: '#0070d1', Mobile: '#0f8a5f', Minecraft: '#3c8527', Other: '#5c5a68' };
  const PL = { tiktok: 'TikTok', youtube: 'Shorts', instagram: 'Reels' };
  const ytId = u => (String(u).match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/) || [])[1];

  const css = document.createElement('style');
  css.textContent = `
#cnfeed{position:fixed;inset:0;z-index:60;background:#000;color:#fff;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;font-family:Poppins,system-ui,sans-serif}
#cnfeed[hidden]{display:none}
.fd{position:relative;height:100dvh;scroll-snap-align:start;scroll-snap-stop:always;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.fd .bg{position:absolute;inset:0;background-size:cover;background-position:center;transform:scale(1.04)}
.fd .bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,.25) 55%,rgba(0,0,0,.9) 100%)}
.fd iframe{position:absolute;top:50%;left:50%;width:max(100vw,177.78dvh);height:max(100dvh,56.25vw);transform:translate(-50%,-50%);border:0;pointer-events:none}
.fd .in{position:relative;width:min(560px,100%);padding:0 20px calc(44px + env(safe-area-inset-bottom));display:grid;gap:10px}
.fd .pt{display:inline-flex;align-self:start;justify-self:start;padding:5px 14px;border-radius:999px;font-weight:900;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.fd h2{margin:0;font-size:clamp(40px,11vw,68px);font-weight:900;letter-spacing:-.04em;line-height:.95;text-wrap:balance}
.fd .by{font-size:14px;color:#d8d6e4;font-weight:600}
.fd .pay{font-size:clamp(30px,8vw,44px);font-weight:900;letter-spacing:-.03em;color:#b79bff}
.fd .pay small{font-size:15px;color:#d8d6e4;font-weight:600;letter-spacing:0}
.fd .ds{color:#e8e6f0;font-size:15px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.fd .mt{height:8px;border-radius:8px;background:rgba(255,255,255,.2);overflow:hidden}.fd .mt i{display:block;height:100%;background:#8f6bff}
.fd .row{display:flex;justify-content:space-between;font-size:13px;color:#cfcde0;font-weight:600}
.fd .bt{display:flex;gap:10px;margin-top:4px}
.fd .bt a,.fd .bt button{flex:1;min-height:52px;border-radius:999px;border:0;font:800 16px Poppins,system-ui,sans-serif;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}
.fd .go{background:#6d3cff;color:#fff;box-shadow:0 14px 30px -12px #6d3cff}.fd .sh{background:rgba(255,255,255,.14);color:#fff;flex:0 0 auto!important;padding:0 20px}
.fd .tags{display:flex;gap:6px;flex-wrap:wrap}.fd .tags span{font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.14)}
#cnfeed .x{position:fixed;top:calc(14px + env(safe-area-inset-top));left:14px;z-index:2;width:46px;height:46px;border-radius:50%;border:0;background:rgba(0,0,0,.5);color:#fff;font-size:22px;cursor:pointer;backdrop-filter:blur(6px)}
#cnfeed .lg{position:fixed;top:calc(22px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2;font-weight:800;font-size:15px;text-shadow:0 1px 8px rgba(0,0,0,.6)}
#cnfeed .hint{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#aaa;animation:cnb 1.6s infinite}
@keyframes cnb{50%{transform:translate(-50%,-5px)}}
#cnfeed .em{height:100dvh;display:grid;place-items:center;text-align:center;padding:20px;color:#ccc}
@media (prefers-reduced-motion:reduce){#cnfeed .hint{animation:none}}`;
  document.head.appendChild(css);

  const box = document.createElement('div'); box.id = 'cnfeed'; box.hidden = true;
  box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Campaign feed');
  document.body.appendChild(box);
  let prev = 'campaigns', loaded = false;

  async function draw() {
    box.innerHTML = `<button class="x" type="button" aria-label="Close feed">✕</button><div class="lg">Campaign feed</div><div class="em">Loading…</div>`;
    box.querySelector('.x').onclick = close;
    const [c, p] = await Promise.all([
      sb.from('campaigns').select('id,owner,type,game,gplat,cover,title,descr,cat,budget,left_amt,rate,cap,plats,app,status').eq('status', 'open'),
      sb.from('profiles').select('id,name,color')]);
    if (c.error) { box.querySelector('.em').textContent = 'Could not load campaigns.'; return; }
    const who = Object.fromEntries((p.data || []).map(x => [x.id, x]));
    const L = (c.data || []).sort((a, b) => b.rate - a.rate);
    if (!L.length) { box.querySelector('.em').innerHTML = 'No open campaigns right now.<br><br><a href="#campaigns" style="color:#b79bff;font-weight:800">Browse campaigns</a>'; return; }
    box.querySelector('.em').remove();
    box.insertAdjacentHTML('beforeend', L.map((x, i) => {
      const o = who[x.owner] || { name: '', color: '#6d3cff' }, col = PCOL[x.gplat] || '#5c5a68';
      const yt = ((x.app && x.app.mats) || []).map(ytId).find(Boolean);
      const bg = x.cover ? `background-image:url('${esc(x.cover)}')` : `background:radial-gradient(120% 80% at 70% 20%,${esc(o.color)},#0b0a12 70%)`;
      const pct = Math.max(0, Math.min(100, x.left_amt / x.budget * 100));
      return `<section class="fd" data-yt="${esc(yt || '')}" aria-label="${esc(x.game)}">
        <div class="bg" style="${bg}"></div>
        <div class="in">
          <span class="pt" style="background:${col}">${esc(x.gplat || 'Game')}</span>
          <h2>${esc(x.game)}</h2>
          <div class="by">${esc(o.name)} · ${x.type === 'company' ? 'Game studio' : 'Game creator'}${x.cat ? ' · ' + esc(x.cat) : ''}</div>
          <div class="pay">${kr(x.rate)} <small>per 1,000 views · cap ${kr(x.cap)}</small></div>
          <p class="ds" style="margin:0">${esc(x.descr)}</p>
          <div class="tags">${(x.plats || []).map(k => `<span>${PL[k] || k}</span>`).join('')}</div>
          <div class="mt"><i style="width:${pct}%"></i></div>
          <div class="row"><span>${kr(x.left_amt)} left</span><span>of ${kr(x.budget)}</span></div>
          <div class="bt"><a class="go" href="#k-${esc(x.id)}">Clip this</a><button class="sh" type="button" data-sh="${esc(x.id)}" aria-label="Share">Share</button></div>
        </div>${i === 0 && L.length > 1 ? '<div class="hint">Scroll for next ↓</div>' : ''}</section>`;
    }).join(''));
    box.querySelectorAll('.go').forEach(a => a.onclick = () => { box.hidden = true; document.body.style.overflow = ''; });
    box.querySelectorAll('[data-sh]').forEach(b => b.onclick = async () => {
      const url = location.origin + location.pathname + '#k-' + b.dataset.sh;
      try { if (navigator.share) await navigator.share({ title: 'ClippingNorth', url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Copied!'; } } catch (e) {}
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      const s = e.target, id = s.dataset.yt; if (!id) return;
      const f = s.querySelector('iframe');
      if (e.isIntersecting && !f) s.querySelector('.bg').insertAdjacentHTML('afterend', `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1" allow="autoplay; encrypted-media" title="Trailer" tabindex="-1"></iframe>`);
      if (!e.isIntersecting && f) f.remove();
    }), { root: box, threshold: .6 });
    box.querySelectorAll('.fd').forEach(s => io.observe(s));
    loaded = true;
  }
  function open() { box.hidden = false; document.body.style.overflow = 'hidden'; if (!loaded) draw(); box.focus?.(); }
  function close() { box.hidden = true; document.body.style.overflow = ''; location.hash = prev === 'feed' ? 'campaigns' : prev; }
  function check() {
    const h = location.hash.slice(1);
    if (h === 'feed') { setTimeout(open, 0); } else { if (!box.hidden) { box.hidden = true; document.body.style.overflow = ''; } prev = h; }
  }
  window.addEventListener('hashchange', check);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) close(); });

  // Links: in the menu and a button on the campaigns page
  const addLinks = () => {
    const nav = document.getElementById('nav');
    if (nav && !nav.querySelector('[href="#feed"]')) {
      const a = document.createElement('a'); a.href = '#feed'; a.textContent = 'Feed';
      const k = nav.querySelector('[href="#campaigns"]'); k ? k.after(a) : nav.prepend(a);
    }
    const flt = document.getElementById('flt');
    if (flt && !document.getElementById('fdbtn')) {
      const b = document.createElement('a'); b.id = 'fdbtn'; b.href = '#feed'; b.textContent = '▶ Scroll like TikTok';
      b.style.cssText = 'min-height:44px;padding:0 16px;border-radius:999px;background:#6d3cff;color:#fff;font:700 14px Poppins,system-ui,sans-serif;display:inline-flex;align-items:center;text-decoration:none';
      flt.prepend(b);
    }
  };
  new MutationObserver(addLinks).observe(document.body, { childList: true, subtree: true });
  addLinks(); check();
})();
