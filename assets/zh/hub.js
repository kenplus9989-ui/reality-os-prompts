
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'ros-hub-v1', read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const clone = x => JSON.parse(JSON.stringify(x)), num = v => { const n = parseFloat(v); return isFinite(n) && n >= 0 ? n : 0; };
const pad = n => String(n).padStart(2, '0'), day = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const nt = n => 'NT$' + Math.round(n).toLocaleString('en-US'), r1 = n => Math.round(n * 10) / 10;
const S = Object.assign({ log: [], checks: {}, f: {} }, read(KEY) || {});
const EMPTY = {
  decide: () => ({ q: '', opts: ['', ''], cri: [], pick: '', rev: 'easy', why: '', exp: '', step: '', date: day(14) }),
  remix: () => ({ src: '', who: '', cta: '', tone: '', plat: ['facebook', 'threads', 'instagram'], lint: 'threads', draft: '' }),
  split: () => ({ rows: [row(), row(), row()], b: 40, c: 80, set: 3, fee: 0, rate: 300 }),
  cut: () => ({ mk: '', rows: [comp(), comp(), comp()], who: '', give: '', me: '', place: '' }),
  price: () => ({ name: '', rate: '', fee: '', fix: '', goal: '', mkt: '', rows: [['自己做', '', '', ''], ['一起做', '', '', ''], ['幫你做', '', '', '']] }),
};
const row = (n = '', m = '', t = '', k = 'B', ok = false) => ({ n, m, t, k, ok }), comp = (n = '', p = '', bad = '') => ({ n, p, bad });
const EXAMPLE = {
  decide: () => ({ q: '要不要把週六的班調掉？', opts: ['維持現狀', '跟同事換班', '減少一天班'], cri: [{ n: '陪家人的時間', w: 5, s: [1, 4, 5] }, { n: '收入', w: 4, s: [5, 5, 2] }, { n: '主管的反應', w: 2, s: [5, 4, 2] }], pick: '跟同事換班', rev: 'easy', why: '', exp: '一個月有三個週六能陪家人', step: '傳訊息問阿哲能不能換', date: day(30) }),
  remix: () => ({ src: '我以前以為整理就是把東西收好。後來才發現，真正卡住我的不是東西多，是每一件都還沒決定。桌上的信、手機裡的截圖、答應別人的事，都是還沒做完的決定。所以現在我每天只問一句：這件事今天需要我嗎？不需要的，就先放下。', who: '下班後還在想工作的人', cta: '到個人簡介領 #02', tone: '短句、像跟朋友聊天', plat: ['facebook', 'threads', 'instagram'], lint: 'threads', draft: '' }),
  split: () => ({ rows: [row('回覆客人常見問題', 5, 40, 'B', true), row('把訂單抄進試算表', 3, 30, 'C', true), row('報價與談條件', 30, 3, 'A', true), row('每天寫沒人看的日報', 20, 5, 'D', true)], b: 40, c: 80, set: 3, fee: 600, rate: 300 }),
  cut: () => ({ mk: '居家收納', rows: [comp('到府整理師（示範）', 4000, '整理完兩週又亂了'), comp('收納線上課（示範）', 1980, '影片太長，沒有我家的格局'), comp('收納用品店（示範）', 590, '買回去尺寸不合')], who: '剛搬進小套房的租屋族', give: '一張照著量、照著買的收納清單', me: '自己住過五間小套房', place: '租屋社團、學校宿舍群組' }),
  price: () => ({ name: '小套房收納規劃', rate: 400, fee: 5, fix: 1000, goal: 20000, mkt: '590, 1980, 4000', rows: [['自己做', 390, 0.1, 0], ['一起做', 1200, 1.5, 0], ['幫你做', 3600, 6, 200]] }),
};
const host = $('.hubtool'); let id = host && host.dataset.tool, D = null, stash = null, demo = false;
const save = () => { if (demo) return true; if (D) S[id] = D; try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast('這個瀏覽器不讓網頁存資料，請先複製結果。'); return false; } };
let th; const toast = t => { const m = host && $('[data-msg]', host); if (!m) return; m.textContent = t; clearTimeout(th); th = setTimeout(() => m.textContent = '', 6000); };
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); return true; } catch (e) { let b = $('#cpFb'); if (!b) { host.insertAdjacentHTML('beforeend', '<textarea class="field" id="cpFb" rows="6" readonly aria-label="請手動複製"></textarea>'); b = $('#cpFb'); } b.value = t; b.focus(); b.select(); toast('這裡不能自動複製，請長按下面的文字複製。'); return false; } }
const download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const toFive = t => { if (!t) return toast('先寫下要做的那一件。'); try { sessionStorage.setItem('ros-handoff', t); } catch (e) {} location.href = 'five-minute.html'; };
const SIG = '—— 芒果｜AI 一人事業營運設計　kenplus.tw/hub/';


addEventListener('storage', e => { if (e.key !== KEY && e.key !== null) return; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, { log: [], checks: {}, f: {} }, read(KEY) || {}); if (id === 'desk') T.desk.draw(); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });


function bind(map, after) { map.forEach(([el, k]) => { const e = $('#' + el); e.value = D[k] ?? ''; }); bind.map = map; bind.after = after; }
const T = {};


const totals = (cri, n) => Array.from({ length: n }, (_, i) => cri.reduce((a, c) => a + c.w * (c.s[i] ?? 0), 0));
const top = a => a.indexOf(Math.max(...a));
function flip(cri, n) {   
  const base = top(totals(cri, n)); let best = null;
  cri.forEach((c, j) => { for (let w = 1; w <= 5; w++) { if (w === c.w) continue; const t = totals(cri.map((x, i) => i === j ? { ...x, w } : x), n), k = top(t); if (k !== base && t[k] > t[base] && (!best || Math.abs(w - c.w) < best.d)) best = { n: c.n, from: c.w, to: w, d: Math.abs(w - c.w), k }; } });
  return best;
}
T.decide = {
  draw() {
    bind([['dq', 'q'], ['dRev', 'rev'], ['dWhy', 'why'], ['dExp', 'exp'], ['dStep', 'step'], ['dDate', 'date']]);
    $('#dOpts').innerHTML = D.opts.map((o, i) => `<div class="r1"><input class="field" data-o="${i}" maxlength="40" value="${esc(o)}" aria-label="選項 ${i + 1}" placeholder="選項 ${i + 1}">${D.opts.length > 2 ? `<button class="xbtn" type="button" data-act="delOpt" data-i="${i}" aria-label="刪除選項 ${i + 1}">✕</button>` : ''}</div>`).join('');
    $('[data-act=addOpt]').hidden = D.opts.length >= 5;
    $('#dSug').innerHTML = ['花費', '花的時間', '風險', '對家人的影響', '長期幫助', '我真的想做'].filter(x => !D.cri.some(c => c.n === x)).map(x => `<button type="button" data-act="sug" data-v="${x}">＋ ${x}</button>`).join('');
    this.grid(); this.calc();
  },
  grid() { const nm = i => esc(D.opts[i] || `選項 ${i + 1}`);
    $('#dGrid').innerHTML = D.cri.length ? D.cri.map((c, j) => `<fieldset class="cri"><legend>${esc(c.n)}</legend><button class="xbtn" type="button" data-act="delCri" data-i="${j}" aria-label="刪除條件 ${esc(c.n)}">✕</button><label class="wt">重要度 <b class="num">${c.w}</b><input type="range" min="1" max="5" value="${c.w}" data-w="${j}"></label><div class="scores">${D.opts.map((o, i) => `<label><span data-on="${i}">${nm(i)}</span><select class="field" data-s="${j},${i}"><option value="">打分</option>${[0, 1, 2, 3, 4, 5].map(v => `<option${c.s[i] === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}</div></fieldset>`).join('') : '<p class="empty">先點上面一個條件，或自己寫一個。</p>'; },
  calc() {
    const n = D.opts.length, names = D.opts.map((o, i) => o.trim() || `選項 ${i + 1}`), miss = D.cri.reduce((a, c) => a + Array.from({ length: n }).filter((_, i) => c.s[i] == null).length, 0), out = $('#dOut'), ok = D.cri.length > 0 && !miss && D.opts.every(o => o.trim());
    $('#dDecide').hidden = !ok; this.names = names; this.res = null;
    if (!ok) { out.innerHTML = `<p>${!D.opts.every(o => o.trim()) ? '先把每個選項寫上名字。' : !D.cri.length ? '加入 2 到 4 個在乎的條件，就會開始計算。' : `還有 ${miss} 格沒打分。`}</p>`; return; }
    const t = totals(D.cri, n), max = D.cri.reduce((a, c) => a + c.w * 5, 0), pct = t.map(x => Math.round(x / max * 100)), ord = t.map((_, i) => i).sort((a, b) => t[b] - t[a]), f = flip(D.cri, n), gap = pct[ord[0]] - pct[ord[1]], tie = t[ord[0]] === t[ord[1]];
    out.innerHTML = `<div class="hbars">${ord.map(i => `<div><span>${esc(names[i])}</span><i><u style="width:${pct[i]}%"></u></i><b class="num">${pct[i]}</b></div>`).join('')}</div><p><b>${tie ? '目前平手。' : `目前最高分：${esc(names[ord[0]])}`}</b>${gap < 8 ? '　差距很小，再算下去幫助不大。挑一個可以反悔的先試。' : ''}</p><p>${tie ? '平手的時候，換掉任何一個重要度都可能改變結果。' : f ? `如果「${esc(f.n)}」的重要度從 ${f.from} 變成 ${f.to}，第一名會換成「${esc(names[f.k])}」。先想清楚這一項。` : '不管哪一個重要度單獨怎麼改，第一名都一樣。'}</p>`;
    this.res = { ord, pct, f, tie };
    const p = $('#dPick'); if (!names.includes(D.pick)) D.pick = names[ord[0]]; p.innerHTML = names.map(x => `<option${x === D.pick ? ' selected' : ''}>${esc(x)}</option>`).join('');
    $('#dWhyL').hidden = tie || D.pick === names[ord[0]];
    $('#dTip').textContent = D.rev === 'easy' ? '容易反悔的決定，先試一小段，比繼續想更快知道答案。' : '很難反悔的決定，先睡一晚，再問一個真的做過的人。';
  },
  input(e) { const x = e.target.dataset; if (x.o != null) { const old = D.opts[x.o].trim(); D.opts[x.o] = e.target.value; if (D.pick === old && old) D.pick = e.target.value.trim(); $$(`[data-on="${x.o}"]`).forEach(s => s.textContent = e.target.value || `選項 ${+x.o + 1}`); } if (x.w != null) { D.cri[x.w].w = +e.target.value; $('b', e.target.parentElement).textContent = e.target.value; } if (x.s) { const [j, i] = x.s.split(','); D.cri[j].s[i] = e.target.value === '' ? null : +e.target.value; } if (e.target.id === 'dPick') D.pick = e.target.value; this.calc(); },
  text() { const { ord, pct, f, tie } = this.res, n = this.names; return [`【選項比較】${D.q || '（未填問題）'}`, ...ord.map(i => `${n[i]}：${pct[i]} 分`), '條件：' + D.cri.map(c => `${c.n}（重要度 ${c.w}）`).join('、'), !tie && f ? `「${f.n}」重要度從 ${f.from} 變成 ${f.to}，第一名會換成「${n[f.k]}」` : '', `我選：${D.pick}（${D.rev === 'easy' ? '容易反悔' : '很難反悔'}）`, D.pick !== n[ord[0]] && D.why ? `原因：${D.why}` : '', D.exp ? `我預期：${D.exp}` : '', D.step ? `第一步：${D.step}` : '', D.date ? `回看日期：${D.date}` : '', SIG].filter(Boolean).join('\n'); },
  act: {
    addOpt() { D.opts.push(''); T.decide.draw(); $$('[data-o]').at(-1).focus(); },
    delOpt(b) { D.opts.splice(+b.dataset.i, 1); D.cri.forEach(c => c.s.splice(+b.dataset.i, 1)); T.decide.draw(); },
    sug(b) { D.cri.push({ n: b.dataset.v, w: 3, s: [] }); T.decide.draw(); },
    addCri() { const i = $('#dNew'), v = i.value.trim(); if (!v) return i.focus(); if (D.cri.some(c => c.n === v)) return toast('這個條件已經有了。'); if (D.cri.length >= 8) return toast('最多 8 個條件。留下真正在乎的。'); D.cri.push({ n: v, w: 3, s: [] }); i.value = ''; T.decide.draw(); $('#dNew').focus(); },
    delCri(b) { D.cri.splice(+b.dataset.i, 1); T.decide.draw(); },
    save() { if (demo) return toast('這是範例。先按上面的「用這份當起點」或「換回我的內容」。'); if (!D.q.trim()) { $('#dq').focus(); return toast('先寫下你要決定什麼。'); } if (!D.date) { $('#dDate').focus(); return toast('選一天回來看結果。'); }
      S.log.push({ id: Date.now(), at: day(), q: D.q.trim(), pick: D.pick, exp: D.exp, step: D.step, why: D.why, date: D.date, rev: D.rev, real: '', again: '' }); if (save()) { toast(`存好了。${D.date} 之後，它會排在「我的整理台」最前面。`); } },
    ics() { if (!D.date) return toast('先選回看日期。'); const d = D.date.replace(/-/g, ''), n = new Date(D.date + 'T12:00:00'); n.setDate(n.getDate() + 1); const e = `${n.getFullYear()}${pad(n.getMonth() + 1)}${pad(n.getDate())}`, x = s => s.replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
      const fold = l => { let o = '', n = 0; for (const c of l) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { o += '\r\n '; n = 1; } o += c; n += b; } return o; };
      download('回看決定.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kenplus.tw//hub//ZH', 'BEGIN:VEVENT', `UID:${Date.now()}@kenplus.tw`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`, 'SUMMARY:' + x('回看決定：' + (D.q || D.pick)), 'DESCRIPTION:' + x(`當時選：${D.pick}\n當時預期：${D.exp || '（沒寫）'}\n回來記錄：https://kenplus.tw/tools/desk/`), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:回看決定', 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n'), 'text/calendar'); toast('行事曆檔已下載，打開就能加進行事曆。'); },
    copy() { copy(T.decide.text(), '已複製比較結果。'); }, print() { window.print(); }, toFive() { toFive(D.step.trim()); },
  },
};


const PLAT = { facebook: ['Facebook', '故事型反思文，前 3 行說出痛點；正文不放網址，結尾引導看留言。'], instagram: ['Instagram', '6 頁輪播（封面、痛點、真相、流程、解方、下一步）＋說明文字與標籤。'], threads: ['Threads', '3 則串文，每則 500 字內；第一則打破一個常見誤解，最後一則邀請回應。'], x: ['X', '5 則繁體中文串文，每則中文 140 字內；資訊密度高、可條列，連結只放最後一則。'], youtube: ['YouTube', '搜尋型標題（100 字內）、封面文字、10 到 12 分鐘章節，外加 45 秒短片腳本。'], tiktok: ['TikTok', '35 秒腳本，前 3 秒用反差開場，生活化對話，結尾引導到個人主頁。'], xiaohongshu: ['小紅書', '搜尋導向筆記，正文 1000 字內，有痛點對比與搜尋關鍵字，外加 35 秒情境腳本。'], patreon: ['Patreon', '會員長文：完整步驟、可以照做的流程與檢查清單。'] };
const LIM = { threads: ['Threads', 500], x: ['X', 280], ig: ['Instagram', 2200], fb: ['Facebook', 63206], yt: ['YouTube 標題', 100], xhs: ['小紅書', 1000] };
const URLRE = /(https?:\/\/|www\.)[^\s，。、）)]+|\b[a-z0-9-]+\.(com|tw|net|org|io|ee|be|app)\b(\/[^\s，。、）)]*)?/gi;
const xLen = t => { let n = 0; const r = t.replace(/https?:\/\/[^\s，。、）)]+/gi, () => { n += 23; return ''; }); for (const c of r) { const p = c.codePointAt(0); n += p <= 4351 || (p >= 8192 && p <= 8205) || (p >= 8208 && p <= 8223) || (p >= 8242 && p <= 8247) ? 1 : 2; } return n; };
T.remix = {
  draw() { bind([['rSrc', 'src'], ['rWho', 'who'], ['rCta', 'cta'], ['rTone', 'tone'], ['rLint', 'lint'], ['rDraft', 'draft']]); $('#rPlat').innerHTML = Object.entries(PLAT).map(([k, v]) => `<button type="button" data-act="plat" data-v="${k}" aria-pressed="${D.plat.includes(k)}">${v[0]}</button>`).join(''); this.calc(); },
  prompt() { return `你是我的內容改寫夥伴。請把下面的核心稿，改寫成 ${D.plat.length} 個平台各自的版本。\n\n規則：\n- 核心觀點不變，開頭、結構和語氣要照平台重寫，不要只改幾個字。\n- 只能用核心稿裡有的事實。需要數字或案例而稿子沒有時，寫【請補】，不要自己編。\n- 繁體中文，自然口語。${D.tone ? `我平常說話的樣子：${D.tone}。` : ''}\n${D.who ? `- 寫給：${D.who}。\n` : ''}${D.cta ? `- 希望讀完：${D.cta}。\n` : ''}\n各平台要求：\n${D.plat.map((k, i) => `${i + 1}. ${PLAT[k][0]}：${PLAT[k][1]}`).join('\n')}\n\n每個版本最後列出「我不確定、需要你確認的地方」。\n\n核心稿：\n"""\n${D.src.trim() || '【把你的核心稿貼在這裡】'}\n"""`; },
  calc() { const n = [...D.src.trim()].length; $('#rCnt').textContent = n ? `${n} 字${n < 200 ? '。有點短，AI 比較容易自己補故事。再多說一個真實例子。' : n > 1500 ? '。偏長，可以先刪到一個重點。' : '，長度適合。'}` : ''; $('#rOut').textContent = this.prompt();
    const t = D.draft.trim(), o = $('#rLintOut'); if (!t) { o.innerHTML = '<p>貼上成稿後，這裡會顯示檢查結果。</p>'; return; }
    const [nm, lim] = LIM[D.lint], len = D.lint === 'x' ? xLen(t) : [...t].length, urls = t.match(URLRE) || [], tags = t.match(/#[^\s#]+/g) || [], holes = t.match(/【[^】]*】|＿{2,}|_{2,}|\[[^\]]*(填|補)[^\]]*\]/g) || [], L = [];
    L.push([len <= lim, len <= lim ? `長度 ${len}／${lim}${D.lint === 'x' ? '（中文一字算 2）' : ''}` : `超過 ${len - lim}${D.lint === 'x' ? '（中文一字算 2）' : ' 字'}，${nm} 上限 ${lim}`]);
    if (D.lint !== 'x') L.push([!urls.length, urls.length ? `正文有網址：${urls.join('、')}。考慮放到留言或個人簡介。` : '正文沒有網址']); else L.push([true, urls.length ? '有網址，記得只放在串文最後一則' : '沒有網址']);
    L.push([!holes.length, holes.length ? `還有沒填的地方：${[...new Set(holes)].join('、')}` : '沒有留空的地方']); if (D.lint === 'ig') L.push([tags.length <= 30, `標籤 ${tags.length} 個（上限 30）`]);
    o.innerHTML = `<ul class="gate">${L.map(([k, s]) => `<li class="${k ? 'ok' : 'no'}">${k ? '通過' : '要改'}<span>${esc(s)}</span></li>`).join('')}</ul>`; },
  input() { this.calc(); }, act: { plat(b) { const v = b.dataset.v, on = D.plat.includes(v); if (on && D.plat.length === 1) return toast('至少留一個平台。'); D.plat = Object.keys(PLAT).filter(k => k === v ? !on : D.plat.includes(k)); b.setAttribute('aria-pressed', !on); T.remix.calc(); }, copy() { if (!D.src.trim()) { $('#rSrc').focus(); return toast('先貼上你的核心稿。'); } copy(T.remix.prompt(), '已複製，貼進你常用的 AI。'); } },
};


T.split = {
  draw() { bind([['sB', 'b'], ['sC', 'c'], ['sSet', 'set'], ['sFee', 'fee'], ['sRate', 'rate']]); $('#sRows').innerHTML = D.rows.map((r, i) => `<fieldset class="srow"><legend class="sr">工作 ${i + 1}</legend><label class="w">工作<input class="field" data-r="${i},n" maxlength="40" value="${esc(r.n)}" placeholder="例：回覆常見問題"></label><label>每次幾分鐘<input class="field" type="number" min="0" inputmode="numeric" data-r="${i},m" value="${esc(r.m)}"></label><label>每週幾次<input class="field" type="number" min="0" inputmode="numeric" data-r="${i},t" value="${esc(r.t)}"></label><label>分類<select class="field" data-r="${i},k">${[['A', 'A 靠我判斷'], ['B', 'B 要檢查'], ['C', 'C 搬資料'], ['D', 'D 可以不做']].map(([k, l]) => `<option value="${k}"${r.k === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" data-r="${i},ok"${r.ok ? ' checked' : ''}>已手動做過 3 次以上</label>${D.rows.length > 1 ? `<button class="xbtn" type="button" data-act="del" data-i="${i}" aria-label="刪除工作 ${i + 1}">✕</button>` : ''}</fieldset>`).join(''); this.calc(); },
  calc() { const pc = { A: 0, B: Math.min(num(D.b), 100), C: Math.min(num(D.c), 100), D: 100 }, L = D.rows.filter(r => r.n.trim() && num(r.m) * num(r.t)).map(r => { const w = num(r.m) * num(r.t); return { ...r, w, s: w * pc[r.k] / 100 }; }), o = $('#sOut'); this.top = null;
    if (!L.length) { o.innerHTML = '<p>填一件工作的名稱、分鐘和次數，就會開始計算。</p>'; return; }
    const tot = L.reduce((a, x) => a + x.w, 0), sv = L.reduce((a, x) => a + x.s, 0), stop = L.filter(x => x.k === 'D').sort((a, b) => b.s - a.s), go = L.filter(x => 'BC'.includes(x.k) && x.s).sort((a, b) => b.s - a.s), ready = go.filter(x => x.ok), wait = go.filter(x => !x.ok), t = ready[0] || null; this.top = t || stop[0] || wait[0] || null; this.L = L; this.tot = tot; this.sv = sv;
    let be = ''; if (t) { const gain = t.s / 60 * num(D.rate) - num(D.fee) / 4.33, cost = num(D.set) * num(D.rate); this.be = !num(D.rate) ? '填上你的一小時值多少，就能算回本時間。' : gain <= 0 ? '照現在的月費，只交這一件不會回本。先用免費的做法，或等量變大再說。' : `大約 ${Math.max(1, Math.ceil(cost / gain))} 週回本（含設定時間與月費）。`; be = `<p><b>先交這一件：${esc(t.n)}</b>　每週約省 ${r1(t.s / 60)} 小時。${this.be}</p>`; } else this.be = '';
    o.innerHTML = `<div class="stats"><div class="stat"><b>${r1(tot / 60)}</b><small>每週花的小時</small></div><div class="stat"><b>${r1(sv / 60)}</b><small>估計可省小時</small></div><div class="stat"><b>${r1((tot - sv) / 60)}</b><small>留給你的小時</small></div></div>${stop.length ? `<p><b>不用工具就能省：</b>停掉${stop.map(x => `「${esc(x.n)}」`).join('')}，每週省 ${r1(stop.reduce((a, x) => a + x.s, 0) / 60)} 小時。</p>` : ''}${be}${wait.length ? `<p><b>先不要自動化：</b>${wait.map(x => `「${esc(x.n)}」`).join('')}還沒手動做滿 3 次。先跑順，再交出去。</p>` : ''}`; },
  input(e) { const x = e.target.dataset.r; if (x) { const [i, k] = x.split(','); D.rows[i][k] = k === 'ok' ? e.target.checked : e.target.value; } this.calc(); },
  act: { add() { if (D.rows.length >= 20) return toast('先處理前 20 件就很夠了。'); D.rows.push(row()); T.split.draw(); $$('[data-r$=",n"]').at(-1).focus(); }, del(b) { D.rows.splice(+b.dataset.i, 1); T.split.draw(); },
    copyPrompt() { const t = T.split.top; if (!t || !'BC'.includes(t.k)) return toast('目前沒有適合交給 AI 的工作。'); copy(`請協助我把這件例行工作整理成固定流程：${t.n}\n每次約 ${t.m} 分鐘，每週 ${t.t} 次。類型：${t.k === 'B' ? '規則清楚，但完成後需要我檢查' : '重複的資料搬運'}。\n\n請先問我這 4 題，一次一題：\n1. 開始前會拿到什麼資料？請我貼一個去掉個資的例子。\n2. 做完的樣子是什麼？請我貼一份做得好的成品。\n3. 哪些情況不能照規則走，要交回給我？\n4. 做錯了會影響誰？\n\n問完後給我：\n- 5 到 8 步的作業流程，標出哪幾步由 AI 做、哪一步一定要我確認\n- 一段可以重複使用的提示詞\n- 3 個測試用的例子，包含 1 個容易出錯的\n不確定的地方直接問，不要自己假設。`, '已複製交辦單，貼進你常用的 AI。'); },
    copy() { if (!T.split.L || !T.split.top) return toast('先填一件工作。'); copy([`【AI 分工】每週 ${r1(T.split.tot / 60)} 小時，估計可省 ${r1(T.split.sv / 60)} 小時`, ...T.split.L.map(x => `${x.k}｜${x.n}：每週 ${r1(x.w / 60)} 小時`), `先處理：${T.split.top.n}`, T.split.be, `估算假設：B 省 ${num(D.b)}%、C 省 ${num(D.c)}%`, SIG].filter(Boolean).join('\n'), '已複製結果。'); },
    toFive() { const t = T.split.top; toFive(t && (t.k === 'D' ? `停掉：${t.n}` : `寫下「${t.n}」的步驟`)); } },
};


T.cut = {
  draw() { bind([['cMk', 'mk'], ['cWho', 'who'], ['cGive', 'give'], ['cMe', 'me'], ['cPlace', 'place']]); $('#cRows').innerHTML = D.rows.map((r, i) => `<fieldset class="crowx"><legend class="sr">競品 ${i + 1}</legend><label>競品 ${i + 1}<input class="field" data-c2="${i},n" maxlength="40" value="${esc(r.n)}"></label><label>價格（元）<input class="field" type="number" min="0" inputmode="numeric" data-c2="${i},p" value="${esc(r.p)}"></label><label class="w">客人最常抱怨什麼<input class="field" data-c2="${i},bad" maxlength="120" value="${esc(r.bad)}" placeholder="從評論抄原句"></label>${D.rows.length > 3 ? `<button class="xbtn" type="button" data-act="del" data-i="${i}" aria-label="刪除競品 ${i + 1}">✕</button>` : ''}</fieldset>`).join(''); this.calc(); },
  gates() { const n = D.rows.filter(r => r.n.trim() && num(r.p)).length, b = D.rows.filter(r => r.bad.trim()).length, wide = /所有人|每個人|大家|任何人|一般人|大眾/.test(D.who);
    return [[n >= 3, n >= 3 ? `有 ${n} 個競品在收錢` : `目前 ${n} 個競品有價格，要 3 個。找不到的話，先懷疑需求是不是真的`], [b >= 2, b >= 2 ? `找到 ${b} 句真實負評` : `負評只有 ${b} 句，至少再讀到 2 句`], [D.who.trim().length >= 4 && !wide, wide ? '「' + D.who.trim() + '」太寬了，再縮小一層' : D.who.trim().length >= 4 ? '說得出服務誰' : '還沒說清楚只服務誰'], [!!D.place.trim(), D.place.trim() ? '知道去哪裡找到他們' : '還不知道去哪裡找到第一批人'], [!!D.give.trim(), D.give.trim() ? '交付具體' : '還沒寫 7 天內的成果']]; },
  line() { return D.who.trim() && D.give.trim() ? `我幫${D.who.trim()}，在 7 天內拿到${D.give.trim()}${D.me.trim() ? `，因為我${D.me.trim().replace(/^我/, '')}` : ''}。` : ''; },
  calc() { const g = this.gates(), k = g.filter(x => x[0]).length, p = D.rows.map(r => num(r.p)).filter(Boolean).sort((a, b) => a - b); $('#cOut').innerHTML = `<ul class="gate">${g.map(([o, s]) => `<li class="${o ? 'ok' : 'no'}">${o ? '通過' : '還沒'}<span>${esc(s)}</span></li>`).join('')}</ul>${p.length ? `<p>市場價格：${nt(p[0])}${p.length > 1 ? ` 到 ${nt(p.at(-1))}` : ''}</p>` : ''}${this.line() ? `<p class="oneline">${esc(this.line())}</p>` : ''}<p><b>${k === 5 ? '可以去問真人了。' : `還差 ${5 - k} 項。`}</b>${k === 5 ? `這週到「${esc(D.place.trim())}」找 3 個人，問他們上次遇到這件事花了多少錢、怎麼解決。先問，不要先推銷。` : ''}</p>`; },
  input(e) { const x = e.target.dataset.c2; if (x) { const [i, k] = x.split(','); D.rows[i][k] = e.target.value; } this.calc(); },
  act: { add() { if (D.rows.length >= 8) return toast('8 個就很夠比較了。'); D.rows.push(comp()); T.cut.draw(); }, del(b) { D.rows.splice(+b.dataset.i, 1); T.cut.draw(); },
    toPrice() { const p = D.rows.map(r => num(r.p)).filter(Boolean); if (!D.give.trim() && !p.length) return toast('先填競品價格或你要交付的成果。'); S.hand = { to: 'price', from: '#04 切入點檢查', v: { name: D.give.trim(), mkt: p.join(', ') } }; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} location.href = '05-price.html#tool'; },
    copyPrompt() { if (!D.mk.trim()) { $('#cMk').focus(); return toast('先寫下你想切入哪個市場。'); } copy(`你是市場研究夥伴。我想切入「${D.mk.trim()}」。\n\n我找到的競品：\n${D.rows.filter(r => r.n.trim()).map(r => `- ${r.n}｜價格 ${r.p || '未知'} 元｜負評：${r.bad || '還沒找到'}`).join('\n') || '- （還沒填）'}\n\n我目前的想法：\n- 只服務：${D.who || '未定'}\n- 7 天內的成果：${D.give || '未定'}\n- 他們信任我的理由：${D.me || '未定'}\n- 找到他們的地方：${D.place || '未定'}\n\n請回答：\n1. 這些負評背後，客人真正想完成的是什麼事？\n2. 解決之後，他接下來會遇到什麼新麻煩？標明這是推論。\n3. 給我 3 個更窄的切入點，各寫出對象、7 天成果、可能的收費方式。\n4. 最可能失敗的原因，以及不花廣告費、7 天內能驗證的方法。\n只能根據我提供的資料推論；要查證的事列成清單，不要編造數字或評論。`, '已複製，貼進你常用的 AI。'); },
    copy() { copy([`【切入點檢查】${D.mk || '（未填市場）'}`, T.cut.line(), ...D.rows.filter(r => r.n.trim()).map(r => `${r.n}｜${r.p ? nt(num(r.p)) : '價格未知'}｜${r.bad}`), ...T.cut.gates().map(([o, s]) => (o ? '✓ ' : '□ ') + s), SIG].filter(Boolean).join('\n'), '已複製結果。'); } },
};


const prices = t => String(t || '').replace(/(\d),(\d{3})(?!\d)/g, '$1$2').split(/[,，、\s]+/).map(num).filter(Boolean).sort((a, b) => a - b), med = a => a.length ? a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2 : 0;
T.price = {
  draw() { bind([['pName', 'name'], ['pRate', 'rate'], ['pFee', 'fee'], ['pFix', 'fix'], ['pGoal', 'goal'], ['pMkt', 'mkt']]); $('#pRows').innerHTML = D.rows.map((r, i) => `<fieldset class="srow p"><legend class="sr">${esc(r[0])}</legend><label class="w">賣法<input class="field" data-p="${i},0" maxlength="20" value="${esc(r[0])}"></label>${[['售價（元）', 1], ['每份時數', 2], ['每份成本（元）', 3]].map(([l, k]) => `<label>${l}<input class="field" type="number" min="0" step="any" inputmode="decimal" data-p="${i},${k}" value="${esc(r[k])}"></label>`).join('')}</fieldset>`).join(''); this.calc(); },
  calcRows() { const fee = Math.min(num(D.fee), 90) / 100, rate = num(D.rate), need = num(D.goal) + num(D.fix); return D.rows.filter(r => num(r[1])).map(r => { const p = num(r[1]), h = num(r[2]), c = num(r[3]), net = p * (1 - fee) - c, floor = (h * rate + c) / (1 - fee), u = net > 0 && need ? Math.ceil(need / net) : 0; return { n: r[0] || '未命名', p, h, net, floor, wage: h ? net / h : null, u, hrs: u * h }; }); },
  calc() { const L = this.calcRows(), m = prices(D.mkt), o = $('#pOut'); this.L = L; if (!L.length) { o.innerHTML = '<p>填一種賣法的售價，就會開始計算。</p>'; return; }
    const say = x => { const a = []; if (x.net <= 0) a.push('賣一份就賠一份'); else if (x.p < x.floor - .5) a.push(`低於底價 ${nt(x.floor)}`); if (x.hrs > 160) a.push('時數排不下'); if (m.length && x.p > m.at(-1)) a.push('高於你列的競品，要說得出多做了什麼'); return a; };
    const good = L.filter(x => x.net > 0 && x.p >= x.floor - .5 && x.hrs <= 160 && x.u).sort((a, b) => a.u - b.u)[0];
    o.innerHTML = `<div class="tiers">${L.map(x => { const w = say(x); return `<div class="${w.length ? 'warn' : ''}"><b>${esc(x.n)}　${nt(x.p)}</b><dl><div><dt>每份留下</dt><dd>${x.net < 0 ? '−' + nt(-x.net) : nt(x.net)}</dd></div><div><dt>每小時實得</dt><dd>${x.wage == null ? '不花時間' : x.wage < 0 ? '−' + nt(-x.wage) : nt(x.wage)}</dd></div><div><dt>達標要賣</dt><dd>${x.u ? x.u + ' 份／月' : '—'}</dd></div><div><dt>每月時數</dt><dd>${x.u ? r1(x.hrs) + ' 小時' : '—'}</dd></div></dl>${w.length ? `<p>${w.map(esc).join('；')}。</p>` : ''}</div>`; }).join('')}</div>${m.length ? `<p>你列的市場價格：${nt(m[0])} 到 ${nt(m.at(-1))}，中間值 ${nt(med(m))}。</p>` : ''}${good ? `<p><b>最容易達標：${esc(good.n)}</b>，每月 ${good.u} 份、約 ${r1(good.hrs)} 小時。這是你要先去找到的人數。</p>` : num(D.goal) ? '<p><b>照現在的數字，三種都不容易達標。</b>先試著減少每份的時數，再考慮漲價。</p>' : ''}<p class="hint">「每月想留下多少」算進固定成本，尚未扣稅與勞健保。市場價格只是參考，真正的答案是有沒有人付款。</p>`; },
  input(e) { const x = e.target.dataset.p; if (x) { const [i, k] = x.split(','); D.rows[i][k] = e.target.value; } this.calc(); },
  act: { toRemix() { if (!D.name.trim()) { $('#pName').focus(); return toast('先寫下你要賣什麼。'); } const c = S.cut || {}, L = T.price.L || []; S.hand = { to: 'remix', from: '#05 三層定價試算', v: { src: `我要介紹的東西：${D.name.trim()}\n${c.who ? `做給誰：${c.who}\n` : ''}${c.rows && c.rows.some(r => r.bad) ? `他們原本的困擾：${c.rows.map(r => r.bad).filter(Boolean).join('；')}\n` : ''}${c.me ? `我為什麼做這個：${c.me}\n` : ''}價格：${L.map(x => `${x.n} ${nt(x.p)}`).join('、') || '【請補】'}\n一個真實的故事：【請補】`, who: c.who || '' } }; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} location.href = '02-remix.html#tool'; },
    copy() { if (!T.price.L || !T.price.L.length) return toast('先填一種賣法的售價。'); copy([`【三層定價】${D.name || '（未填）'}`, ...T.price.L.map(x => `${x.n} ${nt(x.p)}：每份留下 ${nt(x.net)}、底價 ${nt(x.floor)}${x.u ? `、每月 ${x.u} 份達標、約 ${r1(x.hrs)} 小時` : ''}`), SIG].join('\n'), '已複製結果。'); } },
};


const KEYS = ['wk7-v1', 'm2-v1', 'kp-refill-v1', KEY];
const clean = x => typeof x === 'string' ? x.replace(/</g, '＜') : Array.isArray(x) ? x.map(clean) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== '__proto__').map(([k, v]) => [k.replace(/</g, '＜'), clean(v)])) : x;
let pending = null;
T.desk = {
  draw() { const t = day(), L = [...S.log].sort((a, b) => !!a.again - !!b.again || a.date.localeCompare(b.date)), done = S.log.filter(x => x.again), five = read('wk7-v1'), m2 = read('m2-v1');
    $('#kDue').innerHTML = (done.length ? `<p class="tipbox">回看過 ${done.length} 個決定，其中 ${done.filter(x => x.again === 'yes').length} 個你會再選一次。</p>` : '') + (L.length ? L.map(x => { const due = !x.again && x.date <= t; return `<article class="dec${due ? ' due' : ''}"><p class="when">${x.again ? '已回看' : due ? '可以回看了' : `${esc(x.date)} 回看`}</p><h3>${esc(x.q)}</h3><p>選了 <b>${esc(x.pick)}</b>${x.why ? `，因為${esc(x.why)}` : ''}<br>當時預期：${esc(x.exp || '（沒寫）')}</p>${x.again ? `<p>實際：${esc(x.real || '（沒寫）')}<br>再選一次：${{ yes: '一樣', no: '不一樣', maybe: '不確定' }[x.again] || ''}</p>` : `<details${due ? ' open' : ''}><summary>記錄實際結果</summary><label>後來真的發生了什麼<input class="field" data-real="${+x.id}" maxlength="160" value="${esc(x.real)}"></label><p>如果再選一次？</p><div class="row">${[['yes', '一樣'], ['no', '不一樣'], ['maybe', '不確定']].map(([k, l]) => `<button class="buttonalt sm" type="button" data-act="again" data-id="${+x.id}" data-v="${k}">${l}</button>`).join('')}</div></details>`}<button class="linkbtn" type="button" data-act="rm" data-id="${+x.id}">刪除</button></article>`; }).join('') : '<p class="empty">還沒有存下的決定。到<a href="01-decide.html">選項比較表</a>存一個，時間到了會出現在這裡。</p>');
    const days = five && five.days ? Object.values(five.days).filter(d => d && d.one).length : 0, ml = m2 && Array.isArray(m2.log) ? m2.log.length : 0, has = k => S[k] && JSON.stringify({ ...S[k], date: 0 }) !== JSON.stringify({ ...EMPTY[k](), date: 0 });
    $('#kList').innerHTML = [['five-minute.html', '五分鐘整理', days ? `${days} 天` : ''], ['worry.html', '擔心拆解單', ml ? `${ml} 張` : ''], ['01-decide.html', '選項比較表', has('decide') ? '有草稿' : ''], ['compare.html', '場景比較表', (n => n ? `${n} 份` : '')(Object.keys(S).filter(k => /^cmp_/.test(k)).length)], ['02-remix.html', '一稿多平台', has('remix') ? '有草稿' : ''], ['03-split.html', 'AI 分工試算', has('split') ? '有草稿' : ''], ['04-cut.html', '切入點檢查', has('cut') ? '有草稿' : ''], ['05-price.html', '三層定價試算', has('price') ? '有草稿' : '']].map(([h, n, s]) => `<a href="${h}"><b>${n}</b><span>${s || '還沒用過'}</span></a>`).join(''); },
  input(e) { const i = e.target.dataset.real; if (i) { S.log.find(x => x.id === +i).real = e.target.value; } if (e.target.id === 'kFile' && e.type === 'change') T.desk.load(e.target); },
  async load(f) { const file = f.files[0]; f.value = ''; if (!file) return; try { if (file.size > 5e6) throw 0; const j = JSON.parse(await file.text()); if (j.app !== 'kenplus' || !j.data) throw 0; pending = {}; KEYS.forEach(k => { const v = j.data[k]; if (v && typeof v === 'object' && !Array.isArray(v)) pending[k] = clean(v); }); if (pending[KEY]) { const h = pending[KEY]; h.log = (Array.isArray(h.log) ? h.log : []).filter(x => x && isFinite(x.id) && typeof x.date === 'string'); } if (!Object.keys(pending).length) throw 0; $('#kAsk').innerHTML = `<div class="tipbox"><p>這份備份是 ${esc(j.at || '（日期不明）')} 存的。還原會換掉這台裝置現在的紀錄，換完仍可以復原一次。</p><div class="row"><button class="button sm" type="button" data-act="restore">用備份換掉現在的</button><button class="buttonalt sm" type="button" data-act="noRestore">先不要</button></div></div>`; } catch (e) { pending = null; $('#kAsk').innerHTML = ''; toast('這個檔案不是整理台的備份，沒有變更任何資料。'); } },
  act: {
    again(b) { const x = S.log.find(x => x.id === +b.dataset.id); x.again = b.dataset.v; save(); T.desk.draw(); toast('記下來了。'); },
    rm(b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '確定刪除，無法復原'; return; } S.log = S.log.filter(x => x.id !== +b.dataset.id); save(); T.desk.draw(); },
    week() { const a = day(-6), five = read('wk7-v1'), m2 = read('m2-v1'), o = [`【這一週】${a} 到 ${day()}`]; Object.entries(five && five.days || {}).filter(([k, d]) => k >= a && d && d.one).sort().forEach(([k, d]) => o.push(`${k.slice(5)} 拿起：${d.one}`)); (m2 && m2.log || []).filter(x => x.date >= a).forEach(x => o.push(`${x.date.slice(5)} 拆解：${x.topic || x.action}，焦慮 ${x.before}→${x.after}`)); S.log.filter(x => x.at >= a).forEach(x => o.push(`${x.at.slice(5)} 決定：${x.q} → ${x.pick}`)); if (o.length === 1) return toast('最近 7 天還沒有紀錄。先整理一件事吧。'); copy([...o, SIG].join('\n'), '已複製這一週。'); },
    backup() { const data = {}; KEYS.forEach(k => { const v = read(k); if (v) data[k] = v; }); if (!Object.keys(data).length) return toast('目前沒有紀錄可以備份。'); download(`整理台備份-${day()}.json`, JSON.stringify({ app: 'kenplus', v: 1, at: day(), data }), 'application/json'); toast('備份已下載。放到雲端或傳給自己。'); },
    restore() { const old = {}; KEYS.forEach(k => old[k] = localStorage.getItem(k)); try { sessionStorage.setItem('ros-undo', JSON.stringify(old)); Object.entries(pending).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); } catch (e) { KEYS.forEach(k => old[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, old[k])); return toast('空間不足，沒有變更任何資料。'); } T.desk.reload('已還原。'); $('#kAsk').innerHTML = '<button class="buttonalt sm" type="button" data-act="undo">復原成剛才的紀錄</button>'; },
    noRestore() { pending = null; $('#kAsk').innerHTML = ''; },
    undo() { const o = JSON.parse(sessionStorage.getItem('ros-undo') || 'null'); if (!o) return; KEYS.forEach(k => o[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, o[k])); $('#kAsk').innerHTML = ''; T.desk.reload('已復原。'); },
  },
  reload(t) { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, { log: [], checks: {}, f: {} }, read(KEY) || {}); T.desk.draw(); toast(t); },
};


const SC = host && id === 'compare' ? JSON.parse($('#sceneData').textContent) : null;
const xo = (n = '', up = '', mon = '', back = '', st = []) => ({ n, up, mon, back, st });
if (SC) {
  id = host.dataset.key;
  const M = () => SC.must.map(m => [...m]), C = s => SC.cri.map(([n, w], j) => ({ n, w, s: s ? s[j % s.length] : [] }));
  EMPTY[id] = () => ({ months: SC.cost[3], opts: SC.opt.map(n => xo(n)), must: M(), cri: C(), pick: '', exp: '', step: '', date: day(30) });
  EXAMPLE[id] = () => ({ months: SC.cost[3], opts: SC.ex.map((e, i) => xo(e[0] + '（示範）', e[1], e[2], e[3], SC.must.map((m, j) => i || j !== 1 ? 'y' : ''))), must: M(), cri: C([[3, 4], [4, 3], [3, 4], [4, 4]]), pick: '', exp: '', step: '把還沒問的問題傳出去', date: day(30) });
}
const X = {
  names: () => D.opts.map((o, i) => String(o.n || '').trim() || `選項 ${i + 1}`),
  total: (o, m) => num(o.up) + num(o.mon) * m - num(o.back),
  cross(a, b) { const d = num(a.mon) - num(b.mon); if (!d) return 0; const m = ((num(b.up) - num(b.back)) - (num(a.up) - num(a.back))) / d; return m > 0 && isFinite(m) ? m : 0; },   
};
T.compare = {
  draw() {
    ['opts', 'must', 'cri'].forEach(k => { if (!Array.isArray(D[k])) D[k] = EMPTY[id]()[k]; }); D.opts.forEach(o => { if (!Array.isArray(o.st)) o.st = []; });
    bind([['xMon', 'months'], ['xExp', 'exp'], ['xStep', 'step'], ['xDate', 'date']]);
    $('#xOpts').innerHTML = D.opts.map((o, i) => `<div class="r1"><input class="field" data-xn="${i}" maxlength="40" value="${esc(o.n)}" aria-label="選項 ${i + 1}">${D.opts.length > 2 ? `<button class="xbtn" type="button" data-act="delOpt" data-i="${i}" aria-label="刪除選項 ${i + 1}">✕</button>` : ''}</div>`).join('');
    host.querySelector('[data-act=addOpt]').hidden = D.opts.length >= 4;
    const N = X.names(), lab = i => `<span data-on="${i}">${esc(N[i])}</span>`;
    $('#xMust').innerHTML = D.must.map((m, j) => `<fieldset class="cri"><legend>${esc(m[0])}</legend><button class="xbtn" type="button" data-act="delMust" data-i="${j}" aria-label="刪除底線 ${esc(m[0])}">✕</button><div class="scores">${D.opts.map((o, i) => `<label>${lab(i)}<select class="field" data-xm="${j},${i}">${[['', '還沒問'], ['y', '符合'], ['n', '不符合']].map(([v, t]) => `<option value="${v}"${(o.st[j] || '') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`).join('')}</div></fieldset>`).join('') || '<p class="empty">沒有底線，全部都會進入比較。</p>';
    $('#xCost').innerHTML = D.opts.map((o, i) => `<fieldset class="srow c3"><legend>${lab(i)}</legend>${[['up', SC.cost[0]], ['mon', SC.cost[1]], ['back', SC.cost[2]]].map(([k, t], z) => `<label>${['一次付的', '每月付的', '拿得回來的'][z]}<small>${esc(t)}</small><input class="field" type="number" min="0" inputmode="numeric" data-xc="${i},${k}" value="${esc(o[k])}"></label>`).join('')}</fieldset>`).join('');
    $('#xCri').innerHTML = D.cri.map((c, j) => `<fieldset class="cri"><legend>${esc(c.n)}</legend><button class="xbtn" type="button" data-act="delCri" data-i="${j}" aria-label="刪除條件 ${esc(c.n)}">✕</button><label class="wt">重要度 <b class="num">${+c.w || 1}</b><input type="range" min="1" max="5" value="${+c.w || 1}" data-xw="${j}"></label><div class="scores">${D.opts.map((o, i) => `<label>${lab(i)}<select class="field" data-xs="${j},${i}"><option value="">打分</option>${[0, 1, 2, 3, 4, 5].map(v => `<option${c.s[i] === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}</div></fieldset>`).join('');
    this.calc();
  },
  ask() { const N = X.names(); return D.opts.map((o, i) => [N[i], D.must.filter((m, j) => !o.st[j]).map(m => m[1])]).filter(x => x[1].length); },
  calc() {
    const N = X.names(), m = Math.min(600, Math.max(1, Math.round(num(D.months)) || 1)), out = $('#xOut'), A = this.ask(), ab = $('#xAsk'); this.r = null;
    ab.hidden = !A.length; ab.innerHTML = A.length ? `<p><b>還有 ${A.reduce((a, x) => a + x[1].length, 0)} 件事沒問。</b>先傳出去，收到回覆再回來改。</p><div class="row">${A.map(([n], z) => `<button class="buttonalt sm" type="button" data-act="ask" data-i="${z}">複製給「${esc(n)}」的問題</button>`).join('')}</div>` : '';
    const dead = D.opts.map(o => D.must.findIndex((x, j) => o.st[j] === 'n')), live = D.opts.map((_, i) => i).filter(i => dead[i] < 0), gone = D.opts.map((_, i) => i).filter(i => dead[i] >= 0).map(i => `<p><b>${esc(N[i])}</b> 先不比：${esc(D.must[dead[i]][0])}，不符合。</p>`).join('');
    const filled = live.every(i => ['up', 'mon', 'back'].some(k => String(D.opts[i][k] ?? '') !== '')), tot = D.opts.map(o => X.total(o, m)), miss = D.cri.reduce((a, c) => a + live.filter(i => c.s[i] == null).length, 0);
    let money = '';
    if (filled && live.length) { money = `<table class="xt"><thead><tr><th>${m} 個月下來</th><th>總花費</th><th>平均每月</th></tr></thead><tbody>${live.map(i => `<tr><th>${esc(N[i])}</th><td>${nt(tot[i])}</td><td>${nt(tot[i] / m)}</td></tr>`).join('')}</tbody></table>`;
      const cr = []; live.forEach((a, x) => live.slice(x + 1).forEach(b => { const c = X.cross(D.opts[a], D.opts[b]); if (c && c <= 600) { const early = num(D.opts[a].mon) > num(D.opts[b].mon) ? a : b, late = early === a ? b : a; cr.push(`<p>用不到 <b>${r1(c)}</b> 個月，${esc(N[early])}比較省；超過之後，換${esc(N[late])}比較省。</p>`); } })); money += cr.slice(0, 3).join(''); }
    if (!live.length) { out.innerHTML = gone + '<p><b>目前沒有一個符合底線。</b>再找一個選項，或確認那條底線是不是真的不能退。</p>'; $('#xDecide').hidden = true; return; }
    if (live.length === 1) { out.innerHTML = gone + money + `<p><b>只剩「${esc(N[live[0]])}」符合底線。</b>不用再打分數了。想再比，就多找一個選項。</p>`; this.r = { live, N, tot, m, ord: [0], pct: null, f: null }; }
    else if (!filled || miss) { out.innerHTML = gone + money + `<p>${!filled ? '每個選項至少填一格花費，就會算出總花費。' : `還有 ${miss} 格沒打分。`}</p>`; $('#xDecide').hidden = true; return; }
    else {
      const T2 = live.map(i => tot[i]), mn = Math.min(...T2), cs = T2.map(t => t <= 0 ? 5 : mn <= 0 ? 0 : 5 * mn / t), cri = [{ n: '總花費', w: Math.min(5, Math.max(1, +D.wc || 4)), s: cs }, ...D.cri.map(c => ({ n: c.n, w: +c.w || 1, s: live.map(i => +c.s[i] || 0) }))];
      const t = totals(cri, live.length), max = cri.reduce((a, c) => a + c.w * 5, 0), pct = t.map(x => Math.round(x / max * 100)), ord = t.map((_, i) => i).sort((a, b) => t[b] - t[a]), f = flip(cri, live.length), tie = pct[ord[0]] === pct[ord[1]], un = D.must.filter((x, j) => !D.opts[live[ord[0]]].st[j]).length;
      out.innerHTML = `<div class="hbars">${ord.map(i => `<div><span>${esc(N[live[i]])}</span><i><u style="width:${pct[i]}%"></u></i><b class="num">${pct[i]}</b></div>`).join('')}</div><p><b>${tie ? '目前平手，選比較容易反悔的那個。' : `目前最適合：${esc(N[live[ord[0]]])}`}</b></p>${un ? `<p>它還有 ${un} 件事沒問清楚，先問完再付錢。</p>` : ''}${!tie ? `<p>${f ? `如果「${esc(f.n)}」的重要度從 ${f.from} 變成 ${f.to}，第一名會換成「${esc(N[live[f.k]])}」。` : '單獨改任何一個重要度，第一名都一樣。'}</p>` : ''}<label class="wt">花費的重要度 <b class="num">${cri[0].w}</b><input type="range" min="1" max="5" value="${cri[0].w}" data-xwc="1"></label>${money}${gone}`;
      this.r = { live, N, tot, m, ord, pct, f, tie };
    }
    $('#xDecide').hidden = false; const p = $('#xPick'), L = this.r.ord.map(i => N[live[i]]); if (!L.includes(D.pick)) D.pick = L[0]; p.innerHTML = L.map(x => `<option${x === D.pick ? ' selected' : ''}>${esc(x)}</option>`).join('');
  },
  input(e) { const x = e.target.dataset, v = e.target.value; if (x.xn != null) { const old = X.names()[x.xn]; D.opts[x.xn].n = v; if (D.pick === old) D.pick = X.names()[x.xn]; $$(`[data-on="${x.xn}"]`).forEach(s => s.textContent = X.names()[x.xn]); } if (x.xm) { const [j, i] = x.xm.split(','); D.opts[i].st[j] = v; } if (x.xc) { const [i, k] = x.xc.split(','); D.opts[i][k] = v; } if (x.xw != null) { D.cri[x.xw].w = +v; $('b', e.target.parentElement).textContent = v; } if (x.xs) { const [j, i] = x.xs.split(','); D.cri[j].s[i] = v === '' ? null : +v; } if (e.target.id === 'xPick') D.pick = v; if (x.xwc) { D.wc = +v; if (e.type === 'input') { $('b', e.target.parentElement).textContent = v; clearTimeout(this.w); this.w = setTimeout(() => { this.calc(); $('[data-xwc]').focus(); }, 250); return; } } if (!['xExp', 'xStep', 'xDate'].includes(e.target.id)) this.calc(); },
  text() { const r = this.r, o = r.ord.map(i => r.live[i]); return [`【${SC.name}比較】${r.m} 個月`, ...o.map((i, z) => `${r.N[i]}：${r.pct ? r.pct[r.ord[z]] + ' 分，' : ''}總花費 ${nt(r.tot[i])}`), ...D.opts.map((x, i) => r.live.includes(i) ? '' : `${r.N[i]}：不符合底線`), D.cri.length ? '在乎的事：' + D.cri.map(c => `${c.n}（${c.w}）`).join('、') : '', `我選：${D.pick}`, D.exp ? `我預期：${D.exp}` : '', D.step ? `第一步：${D.step}` : '', D.date ? `回看日期：${D.date}` : '', '—— 芒果｜AI 一人事業營運設計　kenplus.tw/compare/'].filter(Boolean).join('\n'); },
  act: {
    addOpt() { D.opts.push(xo()); T.compare.draw(); $$('[data-xn]').at(-1).focus(); },
    delOpt(b) { const i = +b.dataset.i; D.opts.splice(i, 1); D.cri.forEach(c => c.s.splice(i, 1)); T.compare.draw(); },
    addMust() { const i = $('#xNewMust'), v = i.value.trim(); if (!v) return i.focus(); if (D.must.length >= 8) return toast('底線最多 8 條。'); D.must.push([v, `請問「${v}」這一點，你們能做到嗎？`]); i.value = ''; T.compare.draw(); $('#xNewMust').focus(); },
    delMust(b) { const j = +b.dataset.i; D.must.splice(j, 1); D.opts.forEach(o => o.st.splice(j, 1)); T.compare.draw(); },
    addCri() { const i = $('#xNewCri'), v = i.value.trim(); if (!v) return i.focus(); if (D.cri.length >= 8) return toast('最多 8 個條件。留下真正在乎的。'); D.cri.push({ n: v, w: 3, s: [] }); i.value = ''; T.compare.draw(); $('#xNewCri').focus(); },
    delCri(b) { D.cri.splice(+b.dataset.i, 1); T.compare.draw(); },
    ask(b) { const [n, q] = T.compare.ask()[+b.dataset.i]; copy(`你好，我正在考慮「${n}」，想先確認幾件事：\n${q.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n謝謝你。`, '已複製，可以直接傳給對方。'); },
    save() { if (demo) return toast('這是範例。先按上面的「用這份當起點」或「換回我的內容」。'); if (!D.date) { $('#xDate').focus(); return toast('選一天回來看結果。'); } S.log.push({ id: Date.now(), at: day(), q: SC.q, pick: D.pick, exp: D.exp, step: D.step, why: '', date: D.date, rev: 'easy', real: '', again: '' }); if (save()) toast(`存好了。${D.date} 之後，它會排在「我的整理台」最前面。`); },
    copy() { copy(T.compare.text(), '已複製比較結果。'); }, print() { window.print(); }, toFive() { toFive(D.step.trim()); },
  },
};


if (host) {
  const t = SC ? T.compare : T[id], bar = h => { let b = $('#demoBar'); if (!b) { $('.ht-top').insertAdjacentHTML('afterend', '<div class="tipbox" id="demoBar" role="status"></div>'); b = $('#demoBar'); } b.hidden = !h; b.innerHTML = h || ''; };
  if (EMPTY[id]) {
    D = Object.assign(EMPTY[id](), S[id] || {});
    $('.ht-top').insertAdjacentHTML('beforeend', '<button class="buttonalt sm" type="button" data-act="clear">清空重來</button>');
    if (S.hand && S.hand.to === id) { const h = S.hand, busy = Object.keys(h.v).some(k => h.v[k] && D[k] && D[k] !== h.v[k]); delete S.hand; if (busy) { stash = h; bar(`<p>從「${esc(h.from)}」帶來了新內容。</p><button class="button sm" type="button" data-act="take">帶入</button> <button class="buttonalt sm" type="button" data-act="noTake">保留我原本的</button>`); } else { Object.assign(D, h.v); setTimeout(() => toast(`已從「${h.from}」帶入。`)); } save(); }
  }
  const common = {
    example() { if (!demo) stash = clone(D); demo = true; D = EXAMPLE[id](); t.draw(); bar('<p>這是示範內容，不會存下來。</p><button class="button sm" type="button" data-act="mine">換回我的內容</button> <button class="buttonalt sm" type="button" data-act="adopt">用這份當起點</button>'); },
    mine() { demo = false; D = stash; stash = null; t.draw(); bar(''); }, adopt() { demo = false; stash = null; save(); bar(''); toast('可以直接改成你的內容了。'); },
    clear() { if (demo) return common.mine(); stash = clone(D); D = EMPTY[id](); save(); t.draw(); bar('<p>已清空。</p><button class="buttonalt sm" type="button" data-act="unclear">復原</button>'); },
    unclear() { D = stash; stash = null; save(); t.draw(); bar(''); }, take() { Object.assign(D, stash.v); stash = null; save(); t.draw(); bar(''); }, noTake() { stash = null; bar(''); },
  };
  host.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const f = common[b.dataset.act] || t.act[b.dataset.act]; if (f) { f(b); if (!common[b.dataset.act] && D) save(); } });
  const inp = e => { if (D && bind.map) { const m = bind.map.find(([i]) => i === e.target.id); if (m) D[m[1]] = e.target.value; } t.input(e); if (e.target.id !== 'kFile') save(); };
  host.addEventListener('input', inp); host.addEventListener('change', e => { if (e.target.matches('select,[type=checkbox],[type=date],[type=file]')) inp(e); });
  host.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const f = { dNew: T.decide.act.addCri, xNewCri: T.compare.act.addCri, xNewMust: T.compare.act.addMust }[e.target.id]; if (f) { e.preventDefault(); f(); save(); } });
  t.draw();
}


document.addEventListener('click', async e => { const b = e.target.closest('[data-copy]'); if (b) { const p = $('#' + b.dataset.copy), m = b.parentElement.querySelector('.msg'); try { await navigator.clipboard.writeText(p.textContent); m.textContent = '已複製。'; } catch (x) { getSelection().selectAllChildren(p); m.textContent = '已選取，請按複製。'; } } });
$$('[data-check]').forEach(c => { const k = c.dataset.check, box = $$('input', c), show = () => { const n = box.filter(b => b.checked).length; $('.msg', c).textContent = n === box.length ? '全部通過，可以開始了。' : `${n}／${box.length}`; }; (S.checks[k] || []).forEach((v, i) => { if (box[i]) box[i].checked = v; }); show();
  const st = () => { S.checks[k] = box.map(b => b.checked); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} show(); }; c.addEventListener('change', st); $('[data-check-reset]', c).addEventListener('click', () => { box.forEach(b => b.checked = false); st(); }); });
const fn = $('#funnel'); if (fn) { const I = $$('[data-f]', fn), N = ['看到→詢問', '詢問→付款', '付款→交付', '交付→回購或介紹'], FIX = ['先改第一句話和圖片，讓對的人知道這是在說他。', '回頭看他們問了什麼。最常被問的那一題，直接寫進商品說明。', '先停止接新單，把交付步驟寫下來，補做還沒完成的。', '交付後 7 天主動問一次：用了嗎？卡在哪？'];
  const calc = () => { const v = I.map(i => i.value === '' ? null : num(i.value)), o = $('#funnelOut'), bad = v.findIndex((x, i) => i && x != null && v[i - 1] != null && x > v[i - 1]); if (bad > 0) { o.innerHTML = '<p>後面的人數比前面多，請再確認一次數字。</p>'; return; } const r = v.slice(1).map((x, i) => x != null && v[i] ? x / v[i] : null); if (r.every(x => x == null)) { o.innerHTML = ''; return; }
    const cand = r.map((x, i) => [x, i]).filter(([x, i]) => x != null && v[i] >= 20).sort((a, b) => a[0] - b[0]), dl = r[2] != null && r[2] < 1 ? 2 : -1, w = dl >= 0 ? dl : cand.filter(x => x[1] !== 0)[0] ? cand.filter(x => x[1] !== 0)[0][1] : cand[0] ? cand[0][1] : -1;
    o.innerHTML = `<ul class="gate">${r.map((x, i) => x == null ? '' : `<li>${Math.round(x * 1000) / 10}%<span>${N[i]}</span></li>`).join('')}</ul><p>${dl >= 0 ? '<b>有人付了錢，還沒拿到東西。這段最先處理。</b>' + FIX[2] : w >= 0 ? `<b>先看「${N[w]}」。</b>${FIX[w]}` : '人數還少，比例會跳得很大。先一個一個問原因，比看比例準。'}</p>`; };
  I.forEach((i, k) => { i.value = S.f[k] ?? ''; i.addEventListener('input', () => { S.f[k] = i.value; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} calc(); }); }); calc(); }
const cg = $('#codego'); if (cg) cg.addEventListener('submit', e => { e.preventDefault(); const m = $('#codeIn').value.normalize('NFKC').match(/^\s*#?\s*0?([1-5])\s*$/); if (m) location.href = ['01-decide','02-remix','03-split','04-cut','05-price'][m[1]-1]+'.html'; else $('#codeMsg').textContent = '目前有 01 到 05。貼文裡寫的編號，例如 #03，輸入 03 就可以。'; });
})();
