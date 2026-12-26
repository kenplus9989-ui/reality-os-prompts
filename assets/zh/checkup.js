
(() => {
  const $ = s => document.querySelector(s), form = $('#ckForm'); if (!form) return;
  const KEY = 'kp-checkup-v1', esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const Q = [
    ['pos', '定位', '別人看到你的任何一個帳號，知道你在做什麼嗎？', ['每個平台寫的都不一樣', '大致一樣，但要問了才懂', '一眼就知道我幫誰、解決什麼'], '別人看不懂你做什麼，後面的內容和商品都很難接上。', '寫一句話：「我幫＿＿，解決＿＿，做完會有＿＿。」貼到你最常用的那個帳號。', ['切入點檢查', '04-cut.html']],
    ['who', '客群', '你說得出最想服務的是哪一種人嗎？', ['誰都可以', '有大概的族群', '說得出他的身分、狀況和什麼時候會需要我'], '對所有人說話，最需要你的人反而認不出來。', '想一個真的問過你的人，寫下他是誰、當時卡在哪、為什麼來找你。', ['問題地圖', 'https://kenplus.tw/problems/']],
    ['offer', '商品與價格', '有人問「你有什麼、多少錢」，你怎麼回？', ['每次重新想', '有大概的價格，內容不固定', '有固定方案、價格和包含的項目'], '有人想買，卻要等你想好才知道買什麼。', '挑一件你最常做的事，寫下：交出什麼、幾天、多少錢、不包含什麼。', ['三層定價試算', '05-price.html']],
    ['content', '內容', '你發的內容，和你賣的東西有關係嗎？', ['想到什麼發什麼', '有些有關', '每一則都對應一個客人的問題'], '內容有人看，卻沒有把人帶到你的商品前面。', '從客人問過的問題挑一題，寫成一篇，結尾只放一個下一步。', ['一稿多平台', '02-remix.html']],
    ['path', '下一步', '看完你的內容，對方知道接下來要做什麼嗎？', ['沒有特別放', '放了好幾個連結', '每個地方都帶到同一個下一步'], '有興趣的人找不到入口，就離開了。', '把所有帳號的連結改成同一個，旁邊寫清楚點進去會拿到什麼。', ['一稿多平台', '02-remix.html']],
    ['lead', '客戶紀錄', '問過你的人，你現在找得到嗎？', ['散在各個聊天室', '有記，但不完整', '有一張表，知道每個人到哪一步'], '問過的人最接近成交，沒有紀錄就只能一直找新的。', '開一張表，五欄就好：名字、從哪來、想要什麼、到哪一步、下次什麼時候聯絡。先填最近五個人。', ['小店 LINE 健檢', 'line-checkup.html']],
    ['work', '交付', '接到單以後，你怎麼做？', ['每次從頭開始', '有習慣的順序，沒寫下來', '有固定步驟、範本和檢查清單'], '每一單都重來，接得越多越累，也很難交給 AI 或別人。', '把上一次交付的步驟照順序寫下來，圈出每次都一樣的那幾步。', ['AI 分工試算', '03-split.html']],
    ['back', '回購與數字', '做完之後，你會再聯絡客人、看數字嗎？', ['做完就結束', '偶爾會', '固定回訪，每週看收入和來源'], '做完就斷掉，每個月都要從零開始找客人。', '挑一位做完超過 30 天的客人，問一句：「上次那件事，現在用得順嗎？」', ['三層定價試算', '05-price.html']],
  ];
  const AREA = { pos: 'system', who: 'system', offer: 'me', content: 'works', path: 'works', lead: 'biz', work: 'team', back: 'me' };
  $('#ckQ').innerHTML = Q.map((q, i) => `<fieldset><legend><span>${i + 1}</span>${q[2]}</legend>${q[3].map((t, v) => `<label><input type="radio" name="${q[0]}" value="${v}"><span>${t}</span></label>`).join('')}</fieldset>`).join('');
  const read = () => Q.map(q => { const x = form.querySelector(`[name=${q[0]}]:checked`); return x ? +x.value : null; });
  const bar = () => { $('#ckBar').textContent = `已回答 ${read().filter(x => x !== null).length}／8`; };
  const level = n => n <= 5 ? '各做各的，還沒接起來' : n <= 10 ? '有基礎，中間有斷點' : n <= 13 ? '已經成形，剩幾個地方要補' : '接得很完整，可以開始省時間';
  const show = (a, focus) => {
    const sum = a.reduce((x, y) => x + y, 0), weak = Q.map((q, i) => ({ q, v: a[i], i })).filter(x => x.v < 2).sort((x, y) => x.v - y.v || x.i - y.i).slice(0, 2);
    const names = weak.map(x => x.q[1]);
    const msg = `我做完一人事業營運盤點：${sum}／16 分${names.length ? `，最該先修「${names.join('」和「')}」` : ''}。\n我現在的狀況是：`;
    const o = $('#ckOut');
    o.innerHTML = `<h2>${sum}／16，${level(sum)}</h2><ul class="ckmap">${Q.map((q, i) => `<li><span>${q[1]}</span><i class="v${a[i]}" aria-hidden="true"><b></b><b></b></i><small>${['還沒有', '有一半', '有了'][a[i]]}</small></li>`).join('')}</ul>`
      + (weak.length ? `<h2>先修這${weak.length === 2 ? '兩' : '一'}個地方</h2>${weak.map((x, n) => `<div class="ckfix"><h3>${n + 1}．${x.q[1]}</h3><p>${x.q[4]}</p><p><b>今天做這一步：</b>${x.q[5]}</p><a class="textlink" href="${x.q[6][1]}">免費工具：${x.q[6][0]}</a></div>`).join('')}` : '<h2>八個地方都有了</h2><p>接下來看數字：哪一步花你最多時間、哪個來源帶來最多客人，先從那裡改。</p><p><a class="textlink" href="03-split.html">免費工具：AI 分工試算</a></p>')
      + `<div class="cknext"><h2>自己做完還卡住？</h2><p>把結果傳到 LINE，我會看完再回你，告訴你先做哪一件。</p><div class="crow"><a class="button" href="https://lin.ee/WicJl7c" target="_blank" rel="noopener noreferrer" data-line="${esc(msg)}">把結果傳到 LINE</a><a class="buttonalt" href="https://kenplus.tw/work/">看做出來的樣品</a><button class="buttonalt" type="button" id="ckAgain">重新盤點</button></div></div>`;
    o.hidden = false; form.hidden = true; if (focus) { o.focus({ preventScroll: true }); o.scrollIntoView({ block: 'start' }); }
    $('#ckAgain').onclick = () => { form.reset(); try { localStorage.removeItem(KEY); } catch (e) {} o.hidden = true; form.hidden = false; bar(); form.scrollIntoView({ block: 'start' }); };
  };
  form.addEventListener('change', () => { bar(); $('#ckMsg').textContent = ''; });
  form.addEventListener('submit', e => { e.preventDefault(); const a = read(), miss = a.indexOf(null);
    if (miss >= 0) { $('#ckMsg').textContent = `第 ${miss + 1} 題還沒選。`; form.querySelector(`[name=${Q[miss][0]}]`).focus(); return; }
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} show(a, true); });
  try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a) && a.length === 8 && a.every(x => [0, 1, 2].includes(x))) show(a); } catch (e) {}
})();
