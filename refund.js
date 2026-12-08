/* ClippingNorth – shows refunds (24 h after ending) in the creator dashboard */
(() => {
  const cfg = window.CN_CONFIG; if (!cfg || !window.supabase) return;
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  const kr = n => Math.round(n).toLocaleString('en-US') + ' SEK';
  const when = d => new Date(d).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  let busy = false;

  async function annotate() {
    if (busy || location.hash !== '#panel') return;
    const cards = [...document.querySelectorAll('#app .card a.art[href^="#k-"]')].map(a => a.closest('.card')).filter(c => c && !c.dataset.rf);
    if (!cards.length) return;
    busy = true;
    const ids = cards.map(c => decodeURIComponent(c.querySelector('a.art').getAttribute('href').slice(3)));
    const { data } = await sb.from('campaigns').select('id,status,left_amt,closed_at,refund_status,refund_amount').in('id', ids);
    busy = false;
    const M = Object.fromEntries((data || []).map(x => [x.id, x]));
    cards.forEach((card, i) => {
      card.dataset.rf = '1';
      const c = M[ids[i]]; if (!c || c.status !== 'closed') return;
      let t = '', cls = 'n';
      if (c.refund_status === 'scheduled') { t = `${kr(c.left_amt)} will be refunded ${when(new Date(c.closed_at).getTime() + 864e5)}. Clips already submitted can be approved until then.`; cls = 'w'; }
      else if (c.refund_status === 'working') t = 'Refund in progress…';
      else if (c.refund_status === 'done') { t = `${kr(c.refund_amount)} has been refunded to your card. It shows up within 5–10 business days.`; cls = 'ok'; }
      else if (c.refund_status === 'failed') { t = "The automatic refund didn’t go through. We’ll handle it manually – contact hej@clippingnorth.com."; cls = 'bad'; }
      if (!t) return;
      const p = document.createElement('p'); p.className = 'note'; p.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:12px;font-weight:600;background:var(--' + (cls === 'n' ? 'bg' : cls === 'ok' ? 'oksoft' : cls === 'w' ? 'warnsoft' : 'badsoft') + ')';
      p.textContent = t;
      (card.querySelector('.acts') || card).after(p);
    });
  }

  // Clearer text on the End button
  function patchButtons() {
    document.querySelectorAll('#app [data-x]:not([data-rfp])').forEach(b => {
      b.dataset.rfp = '1';
      b.addEventListener('click', () => setTimeout(() => { if (b.dataset.sure && /Sure/.test(b.textContent)) b.textContent = 'Sure? Refund in 24 h'; }, 0));
    });
    const t = document.getElementById('toast');
    if (t && /within a few days/.test(t.textContent)) t.textContent = t.textContent.replace('within a few days', 'within 24 hours');
  }

  new MutationObserver(() => { patchButtons(); annotate(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  patchButtons(); annotate();
})();
