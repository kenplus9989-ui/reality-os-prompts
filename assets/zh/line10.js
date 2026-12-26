(() => {
  const f = document.getElementById('l10'); if (!f) return;
  const $ = id => document.getElementById(id), KEY = 'line10';
  const FIRST = {
    beauty: '第一次來，可以先傳一張喜歡的照片給我。頭皮或皮膚容易過敏，請先告訴我。',
    food: '第一次來，可以先看菜單。對什麼食物過敏，點餐前請先告訴我們。',
    edu: '第一次來，請告訴我學生的年級或程度，還有現在最卡的一件事。',
    fix: '第一次詢問，請傳三樣：東西的照片、大概用了多久、你的地區。',
    other: '第一次來，請告訴我你想解決什麼、什麼時候需要。'
  };
  const EX = { shop: '小巷理髮（示範）', kind: 'beauty', open: '週二到週日 11:00 到 20:00', off: '每週一', addr: '示範路 12 號，超市旁邊', park: '對面有收費停車場', book: '告訴我日期、時間和要做的項目', pay: '現金、轉帳', change: '前一天晚上八點前說一聲', reply: '', price: '剪髮 500 元\n染髮 1,800 元起\n護髮 900 元' };
  let L = [];
  const val = () => Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
  const build = d => {
    const g = (k, t) => d[k] || `【請補：${t}】`, end = s => /[。！？】]$/.test(s) ? s : s + '。';
    return [
      ['價格', `${g('price', '三樣商品和價格')}\n\n想做的不在上面，直接告訴我，我確認後回你價格。`],
      ['營業時間', end(`我們的營業時間是${g('open', '營業時間')}`)],
      ['公休', `${end(`休息日：${g('off', '哪天休息')}`)}\n臨時休息會先公告。`],
      ['地址', `${end(`我們在${g('addr', '地址和明顯的路標')}`)}\n找不到的話，傳一張你附近的照片給我。`],
      ['停車', end(g('park', '停車或大眾運輸'))],
      ['預約', `${end(`要預約，請${g('book', '預約時要告訴你什麼')}`)}\n我回覆「確認」以後，才算預約完成。`],
      ['付款', end(`可以用這些方式付款：${g('pay', '付款方式')}`)],
      ['改時間', `${end(`要改時間或取消，請在${g('change', '最晚什麼時候說')}`)}\n把原本的日期和想改的日期一起傳給我就好。`],
      ['第一次來', FIRST[d.kind]],
      ['找真人', end(`收到，${d.shop || '店裡'}的人會親自回你。通常${g('reply', '多久會回')}`)]
    ];
  };
  const text = () => L.map(([k, a], i) => `${i + 1}. 關鍵字：${k}\n回覆：\n${a}`).join('\n\n');
  const copy = async (s, b) => { try { await navigator.clipboard.writeText(s); } catch { const t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } const o = b.textContent; b.textContent = '已複製'; setTimeout(() => b.textContent = o, 1500); };
  const show = () => {
    const d = val(); L = build(d); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
    const miss = L.filter(x => x[1].includes('【請補')).length;
    $('l10sum').textContent = miss ? `10 題好了。還有 ${miss} 題要補資料，補完再貼上去。` : '10 題都好了，看過一次就能貼上去。';
    $('l10list').replaceChildren(...L.map(([k, a]) => { const li = document.createElement('li'), h = document.createElement('b'), p = document.createElement('p'), b = document.createElement('button'); h.textContent = k; p.textContent = a; if (a.includes('【請補')) li.className = 'miss'; b.type = 'button'; b.className = 'buttonalt sm'; b.textContent = '複製'; b.setAttribute('aria-label', `複製「${k}」的回覆`); b.onclick = () => copy(a, b); li.append(h, p, b); return li; }));
    $('l10out').hidden = false; $('l10out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const fill = d => Object.entries(d).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
  try { fill(JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  $('l10go').onclick = show; f.onsubmit = e => { e.preventDefault(); show(); };
  $('l10ex').onclick = () => { if (Object.entries(val()).some(([k, v]) => k !== 'kind' && v) && !confirm('範例會蓋掉你填的內容，可以嗎？')) return; fill(EX); show(); };
  $('l10all').onclick = e => copy(text(), e.currentTarget);
  $('l10dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text().replace(/\n/g, '\r\n')], { type: 'text/plain' })); a.download = 'LINE_10題回覆.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
})();
