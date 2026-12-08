/* ClippingNorth – fusk-koll i adminpanelen */
(() => {
  const cfg = window.CN_CONFIG; if (!cfg || !window.supabase) return;
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Math.round(n).toLocaleString('sv-SE');
  const PL = { tiktok: 'TikTok', youtube: 'Shorts', instagram: 'Reels' };
  let busy = false;

  async function list() {
    const { data, error } = await sb.from('submissions').select('id,camp,user_id,url,plat,views,earn,status,flag,created_at').neq('flag', '').neq('status', 'rejected').order('created_at', { ascending: false });
    return error ? null : data;
  }
  async function render(body) {
    body.innerHTML = '<div class="empty">Laddar…</div>';
    const S = await list();
    if (!S) { body.innerHTML = '<div class="empty">Kunde inte ladda. Har du kört fusk.sql?</div>'; return; }
    if (!S.length) { body.innerHTML = '<div class="empty">Inga flaggade klipp. Allt ser rent ut.</div>'; return; }
    const ids = [...new Set(S.map(s => s.user_id))], cids = [...new Set(S.map(s => s.camp))];
    const [p, c, l] = await Promise.all([
      sb.from('profiles').select('id,name').in('id', ids),
      sb.from('campaigns').select('id,title').in('id', cids),
      sb.from('view_log').select('sub,views,at').in('sub', S.map(s => s.id)).order('at')]);
    const P = Object.fromEntries((p.data || []).map(x => [x.id, x.name])), C = Object.fromEntries((c.data || []).map(x => [x.id, x.title]));
    const hist = id => (l.data || []).filter(x => x.sub === id).slice(-4).map(x => `${num(x.views)} (${new Date(x.at).toLocaleString('sv-SE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })})`).join(' → ');
    body.innerHTML = `<p class="note" style="margin-bottom:12px">Pengarna för de här klippen är pausade tills du bestämmer. Kolla klippet: kommentarer som inte matchar visningarna, plötsliga hopp och konton utan historik är vanliga tecken på köpta visningar.</p>
    <div class="card list">${S.map(s => `<div class="li"><span class="tag bad">${PL[s.plat] || s.plat}</span><div>
      <div class="t">${esc(P[s.user_id] || '?')} · ${esc(C[s.camp] || s.camp)} · ${num(s.views)} visningar</div>
      <div class="s" style="color:var(--bad);font-weight:600">${esc(s.flag)}</div>
      <div class="s">${esc(s.url)}${hist(s.id) ? ' · ' + hist(s.id) : ''}</div></div>
      <div class="acts"><a class="btn g s" href="${esc(s.url)}" target="_blank" rel="noopener">Öppna</a><button class="btn ok s" data-ok="${s.id}">Ser OK ut</button><button class="btn bad s" data-no="${s.id}">Avslå</button></div></div>`).join('')}</div>`;
    body.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await sb.rpc('clear_flag', { sid: b.dataset.ok }); r.error ? alertT(r.error.message) : location.reload(); });
    body.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { b.disabled = true; const r = await sb.from('submissions').update({ status: 'rejected', reason: 'Misstänkta visningar' }).eq('id', b.dataset.no); r.error ? alertT(r.error.message) : location.reload(); });
  }
  const alertT = t => { const e = document.getElementById('toast'); if (e) { e.textContent = t; e.style.display = 'block'; setTimeout(() => e.style.display = 'none', 4000); } };

  async function inject() {
    if (busy || location.hash !== '#panel') return;
    const tabs = document.querySelector('#app .ptabs');
    if (!tabs || tabs.querySelector('[data-fusk]') || !tabs.textContent.includes('Ansökningar')) return;
    busy = true;
    const S = await list(); busy = false;
    if (!S || tabs.querySelector('[data-fusk]')) return;
    const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.dataset.fusk = '1'; b.setAttribute('aria-selected', 'false');
    b.innerHTML = `Fusk-koll${S.length ? ` <span class="tag bad" style="margin-left:4px">${S.length}</span>` : ''}`;
    tabs.appendChild(b);
    b.onclick = () => { tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b)); render(tabs.nextElementSibling); };
  }
  new MutationObserver(() => inject()).observe(document.body, { childList: true, subtree: true });
  inject();
})();
