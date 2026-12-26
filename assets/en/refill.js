
(() => {
  const $ = id => document.getElementById(id), form = $('rfForm'); if (!form) return;
  const KEY = 'en-kp-refill-v1', DAY = 864e5;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(parse(s)) === s;
  const plus = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const gap = (a, b) => Math.round((parse(b) - parse(a)) / DAY), today = () => iso(new Date());
  const days = v => { const n = Math.floor(Number(v)); return n >= 1 && n <= 3650 ? n : null; };
  const link = u => { try { const x = new URL(u); return x.protocol === 'https:' && !x.username ? x.href.slice(0, 500) : ''; } catch (e) { return ''; } };
  const el = (t, p = {}, ...k) => { const n = Object.assign(document.createElement(t), p); n.append(...k); return n; };
  const say = s => { $('rfMsg').textContent = s; };
  const TIPS = {
 'Toothbrush': [90, 'Many dentists suggest changing it about every three months. Change it sooner if the bristles spread.'],
 'Water filter': [null, 'Check the months and liters in the manual. Replace it at whichever comes first.'],
 'Air purifier filter': [null, 'Go by the indicator light and the manual, which also says whether it can be washed.'],
 'Laundry detergent': [null, 'Measure once with the cap, then open “Work out the days for me” below.'],
 'Dish soap': [null, 'If it’s concentrated, check how to dilute it before working out the days.'],
 'Shampoo': [null, 'Leave it blank. Press “Opened a new one” when it runs out and you’ll know for the next bottle.'],
 'Skincare': [null, 'Look for the open-jar symbol. 12M means use it within 12 months of opening.'],
 'Pet food': [null, 'Divide the weight of one bag by how much is eaten a day.'],
 };
  const good = x => x && typeof x.n === 'string' && x.n && isDate(x.s);
  const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return (a && Array.isArray(a.items) ? a.items : []).filter(good).map(x => ({ id: String(x.id), n: x.n.slice(0, 40), s: x.s, d: days(x.d), u: link(x.u), log: (Array.isArray(x.log) ? x.log : []).map(days).filter(Boolean).slice(-6) })); } catch (e) { return []; } };
  let L = load(), edit = null, gone = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ items: L })); return true; } catch (e) { say('This browser can’t save, so the list will be gone when you close it.'); return false; } };

  const cycle = x => { const r = x.log.slice(-3); return r.length ? Math.round(r.reduce((a, b) => a + b, 0) / r.length) : x.d; };
  const lead = c => c >= 180 ? 30 : c >= 14 ? 7 : 1;
  const due = x => { const c = cycle(x); return c ? plus(x.s, c) : null; };
  const ready = x => { const e = due(x); return !!e && gap(today(), e) <= lead(cycle(x)); };
  const zh = s => { const d = parse(s); return `${d.toLocaleDateString('en-US', d.getFullYear() === new Date().getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' })}`; };
  const draw = () => {
    L.sort((a, b) => (due(a) || '9999').localeCompare(due(b) || '9999'));
 $('rfOut').hidden = !L.length;
 $('rfList').replaceChildren(...L.map(x => {
      const e = due(x), left = e && gap(today(), e), btn = (t, f, c = 'buttonalt sm') => el('button', { type: 'button', className: c, textContent: t, onclick: f, ariaLabel: `${x.n}: ${t}` });
      const head = !e ? `Used ${Math.max(gap(x.s, today()), 0)} days` : left > 0 ? `${left} days` : left === 0 ? 'Due today' : `Overdue by ${-left} days`;
      const li = el('li', { className: ready(x) ? 'soon' : '' }, el('div', {}, el('b', { textContent: x.n }), el('strong', { textContent: head })));
      li.append(el('p', { textContent: (e ? `Runs out about ${zh(e)}.` : 'Don’t know how long it lasts yet. Press the button when it runs out.') + (x.log.length ? `Yours has lately lasted about ${cycle(x)} days.` : '') }));
      if (x.u) li.append(el('p', {}, el('a', { href: x.u, target: '_blank', rel: 'noopener noreferrer', textContent: `See manual (${new URL(x.u).hostname})↗` })));
      li.append(el('div', { className: 'crow' }, btn('Opened a new one', () => { const n = gap(x.s, today()); if (n < 1) return say('You only started it today, so there’s nothing to replace yet. If the date is wrong, press “Edit”.'); x.log = [...x.log, n].slice(-6); x.s = today(); save(); draw(); say(`Noted. This time “${x.n}” lasted ${n} days. Counting again from today.`); }, 'button sm'),
        btn('Edit', () => { edit = x.id; $('rfN').value = x.n; $('rfS').value = x.s; $('rfD').value = cycle(x) || ''; $('rfU').value = x.u; $('rfT').textContent = `Edit “${x.n}”`; $('rfSave').textContent = 'Save'; $('rfStop').hidden = false; form.scrollIntoView({ block: 'start' }); $('rfN').focus({ preventScroll: true }); }),
        btn('Delete', () => { gone = x; L = L.filter(y => y !== x); if (edit === x.id) reset(); save(); draw(); $('rfMsg').replaceChildren(`“${x.n}” deleted.`, el('button', { type: 'button', className: 'buttonalt sm', textContent: 'Put it back', onclick: () => { L.push(gone); save(); draw(); say('Put back.'); } })); })));
      return li;
 }));
 };
  const reset = () => { edit = null; form.reset(); $('rfS').value = today(); $('rfT').textContent = 'Add something that runs out'; $('rfSave').textContent = 'Save it'; $('rfStop').hidden = true; };
 $('rfChips').append(...Object.entries(TIPS).map(([n, [d, t]]) => el('button', { type: 'button', className: 'buttonalt sm', textContent: n, onclick: () => { $('rfN').value = n; $('rfD').value = d || ''; $('rfTip').textContent = t; } })));
 $('rfStop').onclick = () => { reset(); say(''); };
 $('rfCalc').onclick = () => { const [a, b, c] = ['rfA', 'rfB', 'rfC'].map(i => Number($(i).value)), n = a > 0 && b > 0 && c > 0 ? days(a / b / c * 7) : null; if (!n) return say('Fill in all three with numbers above 0. The answer must be between 1 day and 10 years.'); $('rfD').value = n; say(`It should last about ${n} days. Filled in for you.`); };
  form.onsubmit = e => {
    e.preventDefault(); const n = $('rfN').value.trim(), s = $('rfS').value, raw = $('rfU').value.trim(), u = link(raw);
    if (!n) return say('Write what it is first.'); if (!isDate(s)) return say('Choose a date first.'); if (s > today()) return say('The start date can’t be later than today.'); if (raw && !u) return say('The link must start with https://.');
    const d = days($('rfD').value), old = L.find(x => x.id === edit);
    if (old) { if (d !== cycle(old)) { old.d = d; old.log = []; } Object.assign(old, { n, s, u }); } else L.push({ id: String(Date.now()) + L.length, n, s, d, u, log: [] });
    const ok = save(); reset(); draw(); if (ok) say(`“${n}” saved.`);
 };
  const T = s => s.replace(/\\/g, '\\\\').replace(/[;,]/g, '\\$&').replace(/[\r\n]+/g, ' ');

  const fold = s => { const o = []; let c = ''; for (const h of s) { if (new TextEncoder().encode(c + h).length > 73) { o.push(c); c = ' '; } c += h; } return [...o, c].join('\r\n'); };
 $('rfCal').onclick = () => {
    const now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), ev = L.filter(due).map(x => { const e = due(x); let r = plus(e, -lead(cycle(x))); if (r < today()) r = today(); const c = r.replace(/-/g, ''); return ['BEGIN:VEVENT', `UID:${x.id}-${x.s}@kenplus.tw`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${c}`, `DTEND;VALUE=DATE:${plus(r, 1).replace(/-/g, '')}`, `SUMMARY:${T(x.n)}Running low`, `DESCRIPTION:${T(`Runs out about ${e} it will run out. Check at home first, then decide whether to buy.`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT9H', `DESCRIPTION:${T(x.n)}Running low`, 'END:VALARM', 'END:VEVENT'].map(fold).join('\r\n'); });
    if (!ev.length) return say('Nothing here has a date yet. Fill in how many days it lasts first.');
    const a = el('a', { href: URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kenplus.tw//refill//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar;charset=utf-8' })), download: 'running-low-reminders.ics' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say(`Downloaded, with ${ev.length} reminder(s) inside. Open the file and add it to your calendar.`);
 };
 $('rfCopy').onclick = async () => { const r = L.filter(ready); if (!r.length) return say('Nothing is running low. No need to buy anything.'); const s = 'To buy: \n' + r.map(x => `□ ${x.n} (about ${zh(due(x))})`).join('\n'); try { await navigator.clipboard.writeText(s); } catch (e) { const t = el('textarea', { value: s }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } say(`Copied ${r.length} item(s).`); };
  const gift = () => {
    const p = new URLSearchParams(location.hash.slice(1)), G = p.getAll('n').slice(0, 20).map((n, i) => ({ n: n.trim().slice(0, 40), d: days(p.getAll('d')[i]), u: link(p.getAll('u')[i]) })).filter(x => x.n); if (!G.length) return;
    const box = $('rfGift'), when = el('input', { className: 'field', type: 'date', value: today(), max: today(), id: 'rfW' }), shut = () => { box.hidden = true; history.replaceState(null, '', location.pathname); };
    box.replaceChildren(el('h2', { textContent: 'Someone filled this in for you' }), el('ul', {}, ...G.map(x => el('li', { textContent: `${x.n}${x.d ? `, lasts about ${x.d} days` : ''}${x.u ? ` (manual at ${new URL(x.u).hostname})` : ''}` }))), el('label', { htmlFor: 'rfW' }, 'Started using it on', when),
      el('div', { className: 'crow' }, el('button', { type: 'button', className: 'button', textContent: 'Add to my list', onclick: () => { if (!isDate(when.value) || when.value > today()) return say('Choose a date before today.'); G.forEach((x, i) => L.push({ id: `${Date.now()}${i}`, ...x, s: when.value, log: [] })); const ok = save(); shut(); draw(); if (ok) say(`Added ${G.length} item(s).`); } }), el('button', { type: 'button', className: 'buttonalt', textContent: 'No thanks', onclick: shut })));
    box.hidden = false;
 };
  addEventListener('hashchange', gift); reset(); draw(); gift();
})();
