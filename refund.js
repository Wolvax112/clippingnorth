/* ClippingNorth – visar återbetalning (24 h efter avslut) i kreatörens panel */
(() => {
  const cfg = window.CN_CONFIG; if (!cfg || !window.supabase) return;
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  const kr = n => Math.round(n).toLocaleString('sv-SE') + ' kr';
  const when = d => new Date(d).toLocaleString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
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
      if (c.refund_status === 'scheduled') { t = `${kr(c.left_amt)} betalas tillbaka ${when(new Date(c.closed_at).getTime() + 864e5)}. Klipp som redan lämnats in kan godkännas fram till dess.`; cls = 'w'; }
      else if (c.refund_status === 'working') t = 'Återbetalningen pågår…';
      else if (c.refund_status === 'done') { t = `${kr(c.refund_amount)} har betalats tillbaka till ditt kort. Det syns på kontot inom 5–10 bankdagar.`; cls = 'ok'; }
      else if (c.refund_status === 'failed') { t = 'Återbetalningen gick inte igenom automatiskt. Vi fixar det manuellt – hör av dig till hej@clippingnorth.com.'; cls = 'bad'; }
      if (!t) return;
      const p = document.createElement('p'); p.className = 'note'; p.style.cssText = 'margin-top:10px;padding:10px 12px;border-radius:12px;font-weight:600;background:var(--' + (cls === 'n' ? 'bg' : cls === 'ok' ? 'oksoft' : cls === 'w' ? 'warnsoft' : 'badsoft') + ')';
      p.textContent = t;
      (card.querySelector('.acts') || card).after(p);
    });
  }

  // Tydligare text på Avsluta-knappen
  function patchButtons() {
    document.querySelectorAll('#app [data-x]:not([data-rfp])').forEach(b => {
      b.dataset.rfp = '1';
      b.addEventListener('click', () => setTimeout(() => { if (b.dataset.sure && /Säker/.test(b.textContent)) b.textContent = 'Säker? Pengarna tillbaka om 24 h'; }, 0));
    });
    const t = document.getElementById('toast');
    if (t && /inom några dagar/.test(t.textContent)) t.textContent = t.textContent.replace('inom några dagar', 'om 24 timmar');
  }

  new MutationObserver(() => { patchButtons(); annotate(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  patchButtons(); annotate();
})();
