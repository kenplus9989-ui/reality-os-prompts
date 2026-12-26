
(() => {
  const $ = id => document.getElementById(id), form = $('rfForm'); if (!form) return;
  const KEY = 'kp-refill-v1', DAY = 864e5;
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
    '牙刷': [90, '很多牙醫建議大約三個月換一次。刷毛岔開了，就提早換。'],
    '淨水器濾心': [null, '看說明書上的月數和公升數，哪個先到就先換。'],
    '清淨機濾網': [null, '看機器燈號和說明書。能不能水洗，說明書也會寫。'],
    '洗衣精': [null, '用瓶蓋量一次，再打開下面的「幫我算」。'],
    '洗碗精': [null, '濃縮的要先看怎麼加水，再算可以用幾天。'],
    '洗髮精': [null, '先空著。用完按「換新的了」，下一瓶就知道了。'],
    '保養品': [null, '看瓶身有沒有「打開的罐子」圖案。12M 就是開封後 12 個月內用完。'],
    '寵物飼料': [null, '用一包的重量，除以一天吃的量。'],
  };
  const good = x => x && typeof x.n === 'string' && x.n && isDate(x.s);
  const load = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return (a && Array.isArray(a.items) ? a.items : []).filter(good).map(x => ({ id: String(x.id), n: x.n.slice(0, 40), s: x.s, d: days(x.d), u: link(x.u), log: (Array.isArray(x.log) ? x.log : []).map(days).filter(Boolean).slice(-6) })); } catch (e) { return []; } };
  let L = load(), edit = null, gone = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ items: L })); return true; } catch (e) { say('這個瀏覽器沒辦法存檔，關掉以後清單會不見。'); return false; } };

  const cycle = x => { const r = x.log.slice(-3); return r.length ? Math.round(r.reduce((a, b) => a + b, 0) / r.length) : x.d; };
  const lead = c => c >= 180 ? 30 : c >= 14 ? 7 : 1;
  const due = x => { const c = cycle(x); return c ? plus(x.s, c) : null; };
  const ready = x => { const e = due(x); return !!e && gap(today(), e) <= lead(cycle(x)); };
  const zh = s => { const d = parse(s); return `${d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + ' 年 '}${d.getMonth() + 1} 月 ${d.getDate()} 日`; };
  const draw = () => {
    L.sort((a, b) => (due(a) || '9999').localeCompare(due(b) || '9999'));
    $('rfOut').hidden = !L.length;
    $('rfList').replaceChildren(...L.map(x => {
      const e = due(x), left = e && gap(today(), e), btn = (t, f, c = 'buttonalt sm') => el('button', { type: 'button', className: c, textContent: t, onclick: f, ariaLabel: `${x.n}：${t}` });
      const head = !e ? `用了 ${Math.max(gap(x.s, today()), 0)} 天` : left > 0 ? `還有 ${left} 天` : left === 0 ? '今天到期' : `過了 ${-left} 天`;
      const li = el('li', { className: ready(x) ? 'soon' : '' }, el('div', {}, el('b', { textContent: x.n }), el('strong', { textContent: head })));
      li.append(el('p', { textContent: (e ? `大約 ${zh(e)}用完。` : '還不知道可以用幾天，用完再按一下。') + (x.log.length ? `你家最近平均用 ${cycle(x)} 天。` : '') }));
      if (x.u) li.append(el('p', {}, el('a', { href: x.u, target: '_blank', rel: 'noopener noreferrer', textContent: `看說明（${new URL(x.u).hostname}）↗` })));
      li.append(el('div', { className: 'crow' }, btn('換新的了', () => { const n = gap(x.s, today()); if (n < 1) return say('今天才開始用，還不用換。日期填錯的話，按「修改」。'); x.log = [...x.log, n].slice(-6); x.s = today(); save(); draw(); say(`記好了。這次「${x.n}」用了 ${n} 天，從今天重新算。`); }, 'button sm'),
        btn('修改', () => { edit = x.id; $('rfN').value = x.n; $('rfS').value = x.s; $('rfD').value = cycle(x) || ''; $('rfU').value = x.u; $('rfT').textContent = `修改「${x.n}」`; $('rfSave').textContent = '存好'; $('rfStop').hidden = false; form.scrollIntoView({ block: 'start' }); $('rfN').focus({ preventScroll: true }); }),
        btn('刪掉', () => { gone = x; L = L.filter(y => y !== x); if (edit === x.id) reset(); save(); draw(); $('rfMsg').replaceChildren(`「${x.n}」刪掉了。`, el('button', { type: 'button', className: 'buttonalt sm', textContent: '放回來', onclick: () => { L.push(gone); save(); draw(); say('放回來了。'); } })); })));
      return li;
    }));
  };
  const reset = () => { edit = null; form.reset(); $('rfS').value = today(); $('rfT').textContent = '記一樣會用完的東西'; $('rfSave').textContent = '記下來'; $('rfStop').hidden = true; };
  $('rfChips').append(...Object.entries(TIPS).map(([n, [d, t]]) => el('button', { type: 'button', className: 'buttonalt sm', textContent: n, onclick: () => { $('rfN').value = n; $('rfD').value = d || ''; $('rfTip').textContent = t; } })));
  $('rfStop').onclick = () => { reset(); say(''); };
  $('rfCalc').onclick = () => { const [a, b, c] = ['rfA', 'rfB', 'rfC'].map(i => Number($(i).value)), n = a > 0 && b > 0 && c > 0 ? days(a / b / c * 7) : null; if (!n) return say('三格都要填大於 0 的數字，算出來要在 1 天到 10 年之間。'); $('rfD').value = n; say(`大約可以用 ${n} 天，已經填好了。`); };
  form.onsubmit = e => {
    e.preventDefault(); const n = $('rfN').value.trim(), s = $('rfS').value, raw = $('rfU').value.trim(), u = link(raw);
    if (!n) return say('先寫是什麼東西。'); if (!isDate(s)) return say('日期還沒選。'); if (s > today()) return say('開始用的日期，不能比今天晚。'); if (raw && !u) return say('網址要用 https:// 開頭。');
    const d = days($('rfD').value), old = L.find(x => x.id === edit);
    if (old) { if (d !== cycle(old)) { old.d = d; old.log = []; } Object.assign(old, { n, s, u }); } else L.push({ id: String(Date.now()) + L.length, n, s, d, u, log: [] });
    const ok = save(); reset(); draw(); if (ok) say(`「${n}」記好了。`);
  };
  const T = s => s.replace(/\\/g, '\\\\').replace(/[;,]/g, '\\$&').replace(/[\r\n]+/g, ' ');

  const fold = s => { const o = []; let c = ''; for (const h of s) { if (new TextEncoder().encode(c + h).length > 73) { o.push(c); c = ' '; } c += h; } return [...o, c].join('\r\n'); };
  $('rfCal').onclick = () => {
    const now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), ev = L.filter(due).map(x => { const e = due(x); let r = plus(e, -lead(cycle(x))); if (r < today()) r = today(); const c = r.replace(/-/g, ''); return ['BEGIN:VEVENT', `UID:${x.id}-${x.s}@kenplus.tw`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${c}`, `DTEND;VALUE=DATE:${plus(r, 1).replace(/-/g, '')}`, `SUMMARY:${T(x.n)}快用完了`, `DESCRIPTION:${T(`大約 ${e} 用完。先看家裡還有沒有，再決定要不要買。`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT9H', `DESCRIPTION:${T(x.n)}快用完了`, 'END:VALARM', 'END:VEVENT'].map(fold).join('\r\n'); });
    if (!ev.length) return say('還沒有算得出日期的東西。先填可以用幾天。');
    const a = el('a', { href: URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kenplus.tw//refill//ZH', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar;charset=utf-8' })), download: '快用完提醒.ics' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say(`下載好了，裡面有 ${ev.length} 個提醒。打開檔案，選加入行事曆。`);
  };
  $('rfCopy').onclick = async () => { const r = L.filter(ready); if (!r.length) return say('現在沒有快用完的，不用買。'); const s = '要買的：\n' + r.map(x => `□ ${x.n}（大約 ${zh(due(x))}用完）`).join('\n'); try { await navigator.clipboard.writeText(s); } catch (e) { const t = el('textarea', { value: s }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } say(`複製好了，有 ${r.length} 樣。`); };
  const gift = () => {
    const p = new URLSearchParams(location.hash.slice(1)), G = p.getAll('n').slice(0, 20).map((n, i) => ({ n: n.trim().slice(0, 40), d: days(p.getAll('d')[i]), u: link(p.getAll('u')[i]) })).filter(x => x.n); if (!G.length) return;
    const box = $('rfGift'), when = el('input', { className: 'field', type: 'date', value: today(), max: today(), id: 'rfW' }), shut = () => { box.hidden = true; history.replaceState(null, '', location.pathname); };
    box.replaceChildren(el('h2', { textContent: '有人幫你填好了' }), el('ul', {}, ...G.map(x => el('li', { textContent: `${x.n}${x.d ? `，大約用 ${x.d} 天` : ''}${x.u ? `（說明在 ${new URL(x.u).hostname}）` : ''}` }))), el('label', { htmlFor: 'rfW' }, '哪天開始用的', when),
      el('div', { className: 'crow' }, el('button', { type: 'button', className: 'button', textContent: '加進我的清單', onclick: () => { if (!isDate(when.value) || when.value > today()) return say('選一個今天以前的日期。'); G.forEach((x, i) => L.push({ id: `${Date.now()}${i}`, ...x, s: when.value, log: [] })); const ok = save(); shut(); draw(); if (ok) say(`加好了，有 ${G.length} 樣。`); } }), el('button', { type: 'button', className: 'buttonalt', textContent: '不用', onclick: shut })));
    box.hidden = false;
  };
  addEventListener('hashchange', gift); reset(); draw(); gift();
})();
