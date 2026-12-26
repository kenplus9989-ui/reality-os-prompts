(() => {
  const f = document.getElementById('l10'); if (!f) return;
  const $ = id => document.getElementById(id), KEY = 'en-line10';
  const FIRST = {
    beauty: 'First visit? Send me a photo of a look you like. If your scalp or skin is sensitive, please tell me first.',
    food: 'First visit? Have a look at the menu. If you have a food allergy, please tell us before you order.',
    edu: 'First time? Tell me the student’s grade or level, and the one thing that is hardest right now.',
    fix: 'First time asking? Please send three things: a photo of the item, roughly how old it is, and your area.',
    other: 'First time? Tell me what you want to solve and when you need it.'
  };
  const EX = { shop: 'Corner Barber (example)', kind: 'beauty', open: 'Tue to Sun, 11:00 to 20:00', off: 'Mondays', addr: '12 Example Street, next to the supermarket', park: 'Paid parking across the street', book: 'tell me the date, the time and what you would like done', pay: 'cash, bank transfer', change: 'by 8 p.m. the day before', reply: '', price: 'Haircut $30\nColor from $90\nTreatment $45' };
  let L = [];
  const val = () => Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
  const build = d => {
    const g = (k, t) => d[k] || `[add: ${t}]`, end = s => /[.!?\]]$/.test(s) ? s : s + '.';
    return [
      ['price', `${g('price', 'three items and prices')}\n\nNot on the list? Tell me what you need and I will check the price for you.`],
      ['hours', end(`We are open ${g('open', 'opening hours')}`)],
      ['closed', `${end(`Closed: ${g('off', 'days closed')}`)}\nWe post a notice first if we close on other days.`],
      ['address', `${end(`We are at ${g('addr', 'address and a landmark')}`)}\nCan’t find us? Send me a photo of what is around you.`],
      ['parking', end(g('park', 'parking or public transport'))],
      ['booking', `${end(`To book, please ${g('book', 'what they need to tell you')}`)}\nYour booking is set once I reply “confirmed”.`],
      ['payment', end(`You can pay by: ${g('pay', 'ways to pay')}`)],
      ['change', `${end(`To change or cancel, please tell me ${g('change', 'latest time to tell you')}`)}\nJust send me the original date and the new one you would like.`],
      ['first visit', FIRST[d.kind]],
      ['talk to a person', end(`Got it. Someone from ${d.shop || 'the shop'} will reply in person, usually ${g('reply', 'how soon')}`)]
    ];
  };
  const text = () => L.map(([k, a], i) => `${i + 1}. Keyword: ${k}\nReply:\n${a}`).join('\n\n');
  const copy = async (s, b) => { try { await navigator.clipboard.writeText(s); } catch { const t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } const o = b.textContent; b.textContent = 'Copied'; setTimeout(() => b.textContent = o, 1500); };
  const show = () => {
    const d = val(); L = build(d); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
    const miss = L.filter(x => x[1].includes('[add: ')).length;
    $('l10sum').textContent = miss ? `10 replies are ready. ${miss} still need details; add them before you paste.` : 'All 10 replies are ready. Read them once, then paste.';
    $('l10list').replaceChildren(...L.map(([k, a]) => { const li = document.createElement('li'), h = document.createElement('b'), p = document.createElement('p'), b = document.createElement('button'); h.textContent = k; p.textContent = a; if (a.includes('[add: ')) li.className = 'miss'; b.type = 'button'; b.className = 'buttonalt sm'; b.textContent = 'Copy'; b.setAttribute('aria-label', `Copy the reply for ${k}`); b.onclick = () => copy(a, b); li.append(h, p, b); return li; }));
    $('l10out').hidden = false; $('l10out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const fill = d => Object.entries(d).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
  try { fill(JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  $('l10go').onclick = show; f.onsubmit = e => { e.preventDefault(); show(); };
  $('l10ex').onclick = () => { if (Object.entries(val()).some(([k, v]) => k !== 'kind' && v) && !confirm('The example will replace what you typed. Is that OK?')) return; fill(EX); show(); };
  $('l10all').onclick = e => copy(text(), e.currentTarget);
  $('l10dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text().replace(/\n/g, '\r\n')], { type: 'text/plain' })); a.download = '10-replies.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
})();
