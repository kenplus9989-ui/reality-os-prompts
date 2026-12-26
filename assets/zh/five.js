
(()=>{const h=document.getElementById('fiveHost');const r=h.attachShadow({mode:'open'});h.innerHTML='';r.appendChild(document.getElementById('fiveTpl').content.cloneNode(true));window.__fiveRoot=r})();

(()=>{const R=window.__fiveRoot;
const KEYS=['今天做','交給 AI 或別人','先放著','放下'];
const RES={done:'完成了',part:'做了一部分',notyet:'還沒開始'};
const TIPS=['先倒再分，不用完美。今天只要拿起一件。','昨天先放著的，今天再看一眼，會不會變輕了？','如果同一件事天天出現，試著把它拆成更小的 5 分鐘。','試試多放一件到「交給 AI 或別人」。','週中容易累，今天只拿最小的那一件就好。','回頭看前五天，哪一堆放得最多？','明天會解鎖七天報告，今天先把這一件做完。'];
const STORE='wk7-v1', C=2*Math.PI*54, FULL=300000;
const $=id=>R.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>keyOf(new Date());
const md=k=>{const p=k.split('-');return +p[1]+'/'+(+p[2])};
const addDays=(k,n)=>{const p=k.split('-').map(Number);return keyOf(new Date(p[0],p[1]-1,p[2]+n))};
const ico=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;

let S={days:{},draft:{dump:'',items:[],chosen:-1,first:''},ui:{tab:'today',flowOpen:false,round:null,sel:null},timer:{running:false,end:0,left:FULL}};
try{const s=JSON.parse(localStorage.getItem(STORE)||'null');if(s&&s.days)S=Object.assign(S,s)}catch(e){}
S.draft=Object.assign({dump:'',items:[],chosen:-1,first:''},S.draft);
S.ui=Object.assign({tab:'today',flowOpen:false,round:null,sel:null},S.ui);S.ui.tab='today';S.ui.round=null;S.ui.sel=null;
S.timer=Object.assign({running:false,end:0,left:FULL},S.timer);
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){}};


const cardDays=()=>Object.keys(S.days).filter(k=>S.days[k]&&S.days[k].one).sort();
function streaks(){const ks=cardDays(),set=new Set(ks);let cur=0,d=today();if(!set.has(d))d=addDays(d,-1);while(set.has(d)){cur++;d=addDays(d,-1)}
let best=0,run=0,prev=null;ks.forEach(k=>{run=(prev&&addDays(prev,1)===k)?run+1:1;if(run>best)best=run;prev=k});return{cur,best}}
const roundsCount=()=>Math.max(1,Math.ceil(cardDays().length/7));
const curRound=()=>S.ui.round==null?roundsCount()-1:Math.min(S.ui.round,roundsCount()-1);
const roundDays=r=>cardDays().slice(r*7,r*7+7);
const dayIndex=k=>{const i=cardDays().indexOf(k);return i<0?0:(i%7)+1};
const logLine=k=>{const r=S.days[k];return `${k} | 我 | ${r.one}：${r.first} | 結果：${r.result?RES[r.result]:''} | 下一步：${r.next||''}`};
function toast(t){$('toast').textContent=t;clearTimeout(toast.h);toast.h=setTimeout(()=>{$('toast').textContent=''},4000)}
async function copyText(t,okMsg){
  try{await navigator.clipboard.writeText(t);toast(okMsg||'已複製。')}
  catch(e){const b=$('shotBox');b.innerHTML='<p class="hint">這裡不能自動複製，長按下面的文字就能複製。</p><textarea readonly id="fb" style="min-height:120px"></textarea>';$('fb').value=t;$('fb').select();toast('請手動複製下方文字。')}
}


function renderHeader(){
  const n=cardDays().length,r=Math.min(7,n%7===0&&n>0?7:n%7),{cur}=streaks();
  $('hdrPill').innerHTML=`${ico('sun')}七天軌跡 <b class="num">${r}/7</b>${cur>=2?` · 連續 <b class="num">${cur}</b> 天`:''}`;
  R.querySelectorAll('.bar button').forEach(b=>{if(b.dataset.v===S.ui.tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  ['today','progress','me'].forEach(t=>{$('v-'+t).hidden=S.ui.tab!==t});
}


function renderCarry(){
  const box=$('carry'),prev=cardDays().filter(k=>k<today()).pop();
  if(!prev){box.hidden=true;return}
  const p=S.days[prev],dump=$('dump').value,btns=[];
  if(p.next&&!dump.includes(p.next))btns.push(`<button type="button" data-act="carryNext">把「${esc(p.next)}」放進今天</button>`);
  const held=(p.items||[]).filter(i=>i.k===2&&!dump.includes(i.t));
  if(held.length)btns.push(`<button type="button" data-act="carryHeld">拿回 ${held.length} 件上次先放著的</button>`);
  if(!btns.length){box.hidden=true;return}
  box.hidden=false;box.innerHTML=`<p>上次是 ${md(prev)}，要接著走嗎？</p>${btns.join('')}`;
}
function renderCounts(){const n=[0,0,0,0];S.draft.items.forEach(i=>{if(i.k>=0)n[i.k]++});$('counts').innerHTML=KEYS.map((k,i)=>`<div class="tray t${i}"><b>${n[i]}</b><small>${k}</small></div>`).join('')}
function renderList(){
  const it=S.draft.items;
  if(!it.length){$('list').innerHTML='<p class="empty">先在第 1 步倒出來，這裡就會出現。</p>'}
  else $('list').innerHTML=it.map((x,i)=>`<div class="item"><p>${esc(x.t)}</p><div class="chips" role="group" aria-label="${esc(x.t)} 放哪一堆">${KEYS.map((k,j)=>`<button type="button" data-act="pile" data-i="${i}" data-k="${j}" aria-pressed="${x.k===j}">${k}</button>`).join('')}</div></div>`).join('');
  renderCounts();renderPick();
}
function renderPick(){
  const td=S.draft.items.map((it,i)=>({it,i})).filter(x=>x.it.k===0);
  if(!td.length){$('pick').innerHTML='<p class="empty">把至少一件放進「今天做」。</p>';return}
  if(!td.some(x=>x.i===S.draft.chosen))S.draft.chosen=td[0].i;
  $('pick').innerHTML=td.map(x=>`<label><input type="radio" name="one" value="${x.i}" ${x.i===S.draft.chosen?'checked':''}>${esc(x.it.t)}</label>`).join('');
}


function composeMsg(k){
  const r=S.days[k],i=dayIndex(k);if(!r||!r.result)return '';
  let t=r.result==='done'?`芒果，我完成了今天的整理卡片（第 ${i} 天）：${r.one}。`:r.result==='part'?`芒果，我做了一部分（第 ${i} 天）：${r.one}。`:`芒果，今天還沒開始（第 ${i} 天）：${r.one}。`;
  if(r.result!=='done'&&r.stuck)t+=`我卡在：${r.stuck}。`;
  if(r.next)t+=`我的下一步：${r.next}。`;
  return t;
}
function renderCard(){
  const k=today(),r=S.days[k],i=dayIndex(k),n=cardDays().length;
  const d=new Date(),wk='日一二三四五六'[d.getDay()];
  const res=r.result;
  $('cardArea').innerHTML=`
  <article class="card" aria-labelledby="cardTitle">
    <div class="hd"><span>${k.replace(/-/g,'.')}（${wk}）今天只做這一件</span><span>第 <span class="num">${i}</span> / 7 天</span></div>
    <div class="bd">
      <p class="lab">TODAY'S ONE</p>
      <h2 class="one" id="cardTitle">${esc(r.one)}</h2>
      <p class="five">${ico('time')}<span>前 5 分鐘：${esc(r.first)}</span></p>
      <div class="log">${esc(logLine(k))}</div>
      <div class="timer">
        <div class="ring"><svg viewBox="0 0 128 128" aria-hidden="true"><circle class="bg" cx="64" cy="64" r="54"/><circle class="fg" id="ringFg" cx="64" cy="64" r="54" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><b id="tmText" role="timer" aria-label="剩餘時間">5:00</b></div>
        <div><p style="margin:0 0 8px;font-weight:700">現在就開始前 5 分鐘</p>
        <div class="row"><button class="go" data-act="tToggle" id="tBtn">開始</button><button class="ghost" data-act="tReset">重來</button></div>
        <p class="msg" id="tmMsg"></p></div>
      </div>
    </div>
  </article>

  <div class="panel warm"><div class="tip">${ico('sun')}<p><b>今日小提示 · 第 ${i} 天</b><br>${esc(TIPS[i-1])}</p></div></div>

  <section class="panel" aria-labelledby="evT">
    <h3 id="evT">晚上收工，補上結果</h3>
    <p class="hint">今天那一件，走到哪裡了？選一個就會自動存好。</p>
    <div class="chips" role="group" aria-label="今天的結果">${Object.keys(RES).map(v=>`<button type="button" data-act="result" data-v="${v}" aria-pressed="${res===v}">${RES[v]}</button>`).join('')}</div>
    <span class="lbl">今天的能量</span>
    <div class="sun" role="group" aria-label="今天的能量 1 到 5">${[1,2,3,4,5].map(e=>`<button type="button" data-act="energy" data-v="${e}" aria-pressed="${r.energy===e}" aria-label="能量 ${e}，共 5">${ico('sun')}</button>`).join('')}</div>
    <label class="lbl" for="nextIn">明天的下一步（一句話）</label>
    <input class="field" id="nextIn" value="${esc(r.next||'')}" placeholder="例：把報稅資料夾拿出來，放在桌上">
    <div id="stuckWrap" ${res==='part'||res==='notyet'?'':'hidden'}>
      <label class="lbl" for="stuckIn">卡在哪一件事（選填）</label>
      <input class="field" id="stuckIn" value="${esc(r.stuck||'')}" placeholder="一句話就好">
      <p class="m2hint">卡住的那件事如果一直在腦中打轉，可以拿 <a href="worry.html" data-m2>擔心拆解單</a> 拆成三層，再回來把它放進今天。</p>
    </div>
  </section>

  <section class="panel" id="reply" ${res?'':'hidden'}>
    <h3>回報給芒果</h3>
    <p class="hint">這是為你備好的一句話，可以改。複製後貼到留言或私訊就能送出，想送再送。</p>
    <label class="lbl" for="msgBox" style="margin-top:0">要送出的文字</label>
    <textarea id="msgBox" style="min-height:112px">${esc(composeMsg(k))}</textarea>
    <div class="row mt"><button class="go" data-act="copyMsg">${ico('chat')}複製這段回報</button></div>
  </section>

  <section class="panel">
    <h3>把今天帶走</h3>
    <div class="row">
      <button class="go" data-act="img">${ico('img')}做成圖片</button>
      <a class="ghost" href="${gcal()}" target="_blank" rel="noopener">${ico('cal')}設晚上 9 點提醒</a>
      <button class="ghost" data-act="copyLog">${ico('copy')}複製今天這一行</button>
      <button class="ghost" data-act="again">調整今天的卡片</button>
    </div>
    <p class="hint" style="margin:16px 0 0">提醒會開 Google 日曆的新增頁，標題只寫「收工回報」，不會帶出你的內容。</p>
  </section>`;
  tickTimer(true);
}
function gcal(){
  const now=new Date();let d=today();if(now.getHours()>=21)d=addDays(d,1);const b=d.replace(/-/g,'');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('今天的卡片：收工回報 5 分鐘')+'&dates='+b+'T210000/'+b+'T210500&details='+encodeURIComponent('打開五分鐘整理工具，補上今天的結果與下一步。')+'&recur='+encodeURIComponent('RRULE:FREQ=DAILY;COUNT=7');
}
function renderToday(){
  const rec=S.days[today()],showCard=!!(rec&&rec.one&&!S.ui.flowOpen);
  $('flow').hidden=showCard;$('cardArea').hidden=!showCard;
  $('cancelFlow').hidden=!(rec&&rec.one);
  if(showCard)renderCard();else{renderCarry();renderList()}
}


function tickTimer(force){
  const T=S.timer;if(T.running){T.left=Math.max(0,T.end-Date.now());if(T.left===0){T.running=false;save();try{navigator.vibrate&&navigator.vibrate(200)}catch(e){};const m=$('tmMsg');if(m)m.textContent='5 分鐘到了。想繼續就再開一輪，想收工也可以，去補上結果。'}}
  const t=$('tmText');if(!t)return;
  const s=Math.ceil(T.left/1000);t.textContent=Math.floor(s/60)+':'+pad(s%60);
  $('ringFg').style.strokeDashoffset=C*(1-T.left/FULL);
  $('tBtn').textContent=T.running?'暫停':(T.left<FULL&&T.left>0?'繼續':'開始');
}
setInterval(tickTimer,250);


function reportData(ks){
  const p=[0,0,0,0],res={done:0,part:0,notyet:0,none:0};let tot=0,en=0,enN=0;
  ks.forEach(k=>{const r=S.days[k];(r.piles||[]).forEach((v,i)=>p[i]+=v);tot+=r.total||0;res[r.result||'none']++;if(r.energy){en+=r.energy;enN++}});
  return{p,res,tot,avg:enN?(en/enN).toFixed(1):null};
}
function renderProgress(){
  const all=cardDays(),n=all.length,{cur,best}=streaks(),r=curRound(),ks=roundDays(r),rc=roundsCount();
  const nextIdx=ks.length<7?ks.length:-1;
  const sel=S.ui.sel&&S.days[S.ui.sel]&&ks.includes(S.ui.sel)?S.ui.sel:null;
  const last=all[all.length-1];
  let h=`<section class="step" style="border:0"><h2>七天整理軌跡 <span>PROGRESS</span></h2>
  <p class="hint">每做出一張今天的卡片，就點亮一天。累積點亮 7 天，解鎖七天報告。連續點亮會另外記下來。</p>`;
  if(rc>1)h+=`<div class="chips" role="group" aria-label="切換輪次">${Array.from({length:rc},(_,i)=>`<button type="button" data-act="round" data-v="${i}" aria-pressed="${i===r}">第 ${i+1} 輪</button>`).join('')}</div>`;
  h+=`<ol class="path" aria-label="七天軌跡">${Array.from({length:7},(_,i)=>{const k=ks[i];
    if(k)return `<li class="lit"><button class="node" data-act="node" data-v="${k}" aria-pressed="${sel===k}" aria-label="第 ${i+1} 天 ${md(k)}${S.days[k].result?'，已回報':''}"><span class="dot">${S.days[k].result==='done'?`<svg class="ic" aria-hidden="true"><use href="#i-check"/></svg>`:i+1}</span>${md(k)}</button></li>`;
    return `<li class="${i===nextIdx?'nxt':''}"><span class="node" style="cursor:default"><span class="dot">${i===nextIdx?`<svg class="ic" aria-hidden="true"><use href="#i-sun"/></svg>`:i+1}</span>${i===nextIdx?'下一天':'第 '+(i+1)+' 天'}</span></li>`}).join('')}</ol>`;
  if(sel){const d=S.days[sel];h+=`<div class="detail"><p><b>${md(sel)} · 第 ${ks.indexOf(sel)+1} 天</b></p><p>${esc(d.one)}：${esc(d.first)}</p><p>結果：${d.result?RES[d.result]:'還沒補上'}${d.energy?` · 能量 ${d.energy}/5`:''}</p>${d.next?`<p>下一步：${esc(d.next)}</p>`:''}</div>`}
  h+=`<div class="stats mt"><div class="stat"><b>${ks.length}</b><small>已點亮 / 7</small></div><div class="stat"><b>${cur}</b><small>目前連續</small></div><div class="stat"><b>${best}</b><small>最長連續</small></div></div>`;
  if(last&&last<addDays(today(),-1))h+=`<p class="hint mt">上次是 ${md(last)}。中間休息沒關係，軌跡不會歸零，今天接著點亮下一天。</p>`;
  if(!n)h+=`<p class="hint mt">還沒有卡片。到「今天」做出第一張，軌跡就會亮起來。</p>`;
  h+=`</section>`;

  if(ks.length===7){
    const d=reportData(ks),t=d.p.reduce((a,b)=>a+b,0)||1;
    h+=`<section class="step" style="border:0"><div class="panel warm" style="margin-top:0"><h2>七天報告 <span>REPORT</span></h2>
    <p class="hint">七天共倒出 <b class="num">${d.tot}</b> 件。每一堆放了多少，數字會自己說話。</p>
    <div class="bars">${KEYS.map((k,i)=>`<div class="bar-row"><div class="t"><span>${k}</span><span class="num"><b>${d.p[i]}</b> 件 · ${Math.round(d.p[i]/t*100)}%</span></div><div class="track" aria-hidden="true"><div class="fill f${i}" style="width:${Math.round(d.p[i]/t*100)}%"></div></div></div>`).join('')}</div>
    <div class="stats mt"><div class="stat"><b>${d.res.done}</b><small>完成了</small></div><div class="stat"><b>${d.res.part}</b><small>做了一部分</small></div><div class="stat"><b>${d.avg??'–'}</b><small>平均能量</small></div></div>
    <p class="mt" style="margin-bottom:0">看完請問自己一句：哪一堆比你預期的多？那裡就是下一週最值得整理的地方。</p></div>
    <h3 class="mt" style="font-size:18px">這七天拿起的七件</h3>
    <ul class="list7">${ks.map(k=>`<li><span class="tag num">${md(k)}</span><span>${esc(S.days[k].one)}${S.days[k].result?` <span class="tag">${RES[S.days[k].result]}</span>`:''}</span></li>`).join('')}</ul>
    <div class="row mt"><button class="go" data-act="copyRound">${ico('copy')}複製七天記錄</button><button class="ghost" data-act="copyReport">${ico('chat')}複製我的七天心得</button></div>
    </section>`;
  }else if(n){
    h+=`<section class="step" style="border:0"><div class="panel warm" style="margin-top:0"><h3>七天報告，還差 ${7-ks.length} 天</h3><p class="hint" style="margin:8px 0 0">解鎖後會看到：每一堆各放了多少件，時間去了哪裡；七天完成了幾件；平均能量。</p></div></section>`;
  }
  $('v-progress').innerHTML=h;
}


function renderMe(){
  const n=cardDays().length;
  $('v-me').innerHTML=`<section class="step" style="border:0"><h2>我的 <span>PROFILE</span></h2>
  <div class="panel warm"><h3>資料放在哪裡</h3><p style="margin:0">所有內容只存在這台裝置的瀏覽器裡，沒有帳號，也不會上傳。換手機或清除瀏覽資料，記錄就會不見，建議每週複製一次備份。</p></div>
  <div class="panel"><h3>備份與提醒</h3><div class="row">
    <button class="go" data-act="copyAll" ${n?'':'disabled'}>${ico('copy')}複製全部記錄</button>
    <a class="ghost" href="${gcal()}" target="_blank" rel="noopener">${ico('cal')}每天 21:00 收工提醒（7 天）</a></div>
    <p class="hint" style="margin:16px 0 0">共 ${n} 天記錄。提醒會開 Google 日曆新增頁，標題只寫「收工回報」。</p></div>
  <div class="panel"><h3>重來</h3><p class="hint" style="margin-top:0">清除這台裝置上的所有卡片與軌跡。</p>
    <div class="row" id="resetRow"><button class="ghost" data-act="resetAsk">清除全部資料…</button></div></div>
  </section>`;
}


function wrapText(x,text,maxW,maxLines){
  const lines=[];let cur='';
  for(const ch of text){const t=cur+ch;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=ch}else cur=t}
  if(cur)lines.push(cur);
  if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].replace(/.$/,'…')}
  return lines;
}
async function makeImage(){
  const k=today(),r=S.days[k],i=dayIndex(k),W=1080,H=1350;
  try{await Promise.all([document.fonts.load('900 72px "Noto Serif TC"',r.one),document.fonts.load('500 38px "Noto Sans TC"',r.first),document.fonts.load('700 40px Inter','0123456789')])}catch(e){}
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#FFF6EB';x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.beginPath();x.roundRect(64,64,W-128,H-200,40);x.fill();
  x.fillStyle='#FF7A00';x.beginPath();x.roundRect(64,64,W-128,120,[40,40,0,0]);x.fill();
  x.fillStyle='#1F1F1F';x.textBaseline='alphabetic';
  x.font='700 36px "Noto Serif TC",serif';x.fillText('芒果｜AI 一人事業營運設計',112,142);
  x.font='700 34px Inter,sans-serif';x.textAlign='right';x.fillText(k.replace(/-/g,'.'),W-112,142);x.textAlign='left';
  x.fillStyle='#666';x.font='500 30px "Noto Sans TC",sans-serif';x.fillText('今天只做這一件',112,290);
  x.fillStyle='#1F1F1F';x.font='900 76px "Noto Serif TC",serif';
  let y=390;wrapText(x,r.one,W-224,4).forEach(l=>{x.fillText(l,112,y);y+=104});
  y+=24;x.fillStyle='#FFF6EB';const bh=200;x.beginPath();x.roundRect(112,y,W-224,bh,24);x.fill();
  x.fillStyle='#666';x.font='500 28px "Noto Sans TC",sans-serif';x.fillText('前 5 分鐘',144,y+56);
  x.fillStyle='#1F1F1F';x.font='500 38px "Noto Sans TC",sans-serif';let yy=y+112;wrapText(x,r.first,W-288,2).forEach(l=>{x.fillText(l,144,yy);yy+=52});
  const dy=H-260;for(let n=0;n<7;n++){x.beginPath();x.arc(144+n*72,dy,20,0,Math.PI*2);x.fillStyle=n<i?'#FF7A00':'#F8F8F8';x.fill();if(n>=i){x.strokeStyle='rgba(31,31,31,.14)';x.lineWidth=3;x.stroke()}}
  x.fillStyle='#1F1F1F';x.font='700 40px Inter,sans-serif';x.textAlign='right';x.fillText('第 '+i+' / 7 天',W-112,dy+14);x.textAlign='left';
  x.fillStyle='#666';x.font='500 26px "Noto Sans TC",sans-serif';x.fillText('看見前進的位置，把整理轉化為真實行動。',112,H-176);
  x.fillStyle='#FF7A00';x.fillRect(0,H-48,W,48);
  const url=c.toDataURL('image/png');
  $('shotBox').innerHTML=`<h3 class="mt" style="font-size:18px">今天的卡片圖片</h3><img src="${url}" alt="今天的卡片：${esc(r.one)}，第 ${i} 天"><div class="row mt"><a class="go" href="${url}" download="今天的卡片-${k}.png">${ico('img')}下載圖片</a></div><p class="hint">手機也可以長按圖片，選「儲存」。</p>`;
  $('shotBox').scrollIntoView({behavior:'smooth',block:'center'});
}


function makeCard(){
  const it=S.draft.items;
  if(!it.some(i=>i.k===0)){$('err3').textContent='先在第 2 步把一件放進「今天做」。';return}
  const f=$('first').value.trim();
  if(!f){$('err3').textContent='寫下前 5 分鐘的第一個動作，卡片才做得出來。';return}
  $('err3').textContent='';
  const one=it[S.draft.chosen].t,piles=[0,0,0,0];it.forEach(i=>{if(i.k>=0)piles[i.k]++});
  const prev=S.days[today()],same=prev&&prev.one===one;
  S.days[today()]={one,first:f,piles,total:it.length,items:it.map(i=>({t:i.t,k:i.k})),result:same?prev.result:null,energy:same?prev.energy:0,next:same?prev.next:'',stuck:same?prev.stuck:'',cardAt:Date.now()};
  S.draft={dump:'',items:[],chosen:-1,first:''};$('dump').value='';$('first').value='';
  S.ui.flowOpen=false;S.timer={running:false,end:0,left:FULL};save();render();
  $('cardArea').scrollIntoView({behavior:'smooth',block:'start'});
  const n=dayIndex(today());toast(n===7?'第 7 天點亮了，去「軌跡」看七天報告。':'第 '+n+' 天點亮了。');
}
function act(a,b){
  const k=today(),r=S.days[k];
  switch(a){
    case 'tab':S.ui.tab=b.dataset.v;$('shotBox').innerHTML='';save();render();R.host.scrollIntoView({behavior:'smooth',block:'start'});break;
    case 'start':S.ui.tab='today';render();if(r&&r.one&&!S.ui.flowOpen)$('cardArea').scrollIntoView({behavior:'smooth'});else{$('dump').scrollIntoView({behavior:'smooth',block:'center'});$('dump').focus({preventScroll:true})}break;
    case 'pour':{const lines=$('dump').value.split('\n').map(s=>s.trim()).filter(Boolean);
      if(!lines.length){$('err1').textContent='先寫下至少一件在腦袋裡轉的事。';break}
      $('err1').textContent='';const old=new Map(S.draft.items.map(i=>[i.t,i.k]));
      S.draft.items=lines.map(t=>({t,k:old.has(t)?old.get(t):-1}));save();renderList();$('list').scrollIntoView({behavior:'smooth',block:'start'});break}
    case 'pile':{const it=S.draft.items[+b.dataset.i],v=+b.dataset.k;it.k=it.k===v?-1:v;save();renderList();break}
    case 'qf':{const f=$('first');f.value=b.dataset.v;S.draft.first=f.value;save();f.focus();break}
    case 'make':makeCard();break;
    case 'carryNext':case 'carryHeld':{const p=S.days[cardDays().filter(x=>x<k).pop()],d=$('dump');
      const add=a==='carryNext'?[p.next]:(p.items||[]).filter(i=>i.k===2).map(i=>i.t);
      d.value=(d.value.trim()?d.value.trim()+'\n':'')+add.filter(t=>!d.value.includes(t)).join('\n');S.draft.dump=d.value;save();renderCarry();break}
    case 'again':{S.ui.flowOpen=true;const it=(r.items||[]).map(i=>({t:i.t,k:i.k}));
      S.draft={dump:it.map(i=>i.t).join('\n'),items:it,chosen:it.findIndex(i=>i.t===r.one),first:r.first};
      $('dump').value=S.draft.dump;$('first').value=S.draft.first;save();render();$('flow').scrollIntoView({behavior:'smooth'});break}
    case 'cancelFlow':S.ui.flowOpen=false;save();render();break;
    case 'tToggle':{const T=S.timer;if(T.running){T.left=Math.max(0,T.end-Date.now());T.running=false}else{if(T.left<=0)T.left=FULL;T.end=Date.now()+T.left;T.running=true;$('tmMsg').textContent=''}save();tickTimer();break}
    case 'tReset':S.timer={running:false,end:0,left:FULL};$('tmMsg').textContent='';save();tickTimer();break;
    case 'result':r.result=b.dataset.v;save();renderCard();break;
    case 'energy':r.energy=+b.dataset.v;save();renderCard();break;
    case 'copyMsg':copyText($('msgBox').value,'已複製，貼到留言或私訊就能送出。');break;
    case 'copyLog':copyText(logLine(k),'已複製，貼到你的筆記或記錄表。');break;
    case 'img':makeImage();break;
    case 'node':S.ui.sel=S.ui.sel===b.dataset.v?null:b.dataset.v;renderProgress();break;
    case 'round':S.ui.round=+b.dataset.v;S.ui.sel=null;renderProgress();break;
    case 'copyRound':copyText(roundDays(curRound()).map(logLine).join('\n'),'七天記錄已複製。');break;
    case 'copyAll':copyText(cardDays().map(logLine).join('\n'),'全部記錄已複製。');break;
    case 'copyReport':{const d=reportData(roundDays(curRound()));copyText(`芒果，我的七天整理完成了。累積點亮 7 天，其中 ${d.res.done} 天完成了今天那一件。七天共倒出 ${d.tot} 件：今天做 ${d.p[0]}、交給 AI 或別人 ${d.p[1]}、先放著 ${d.p[2]}、放下 ${d.p[3]}。我最想聊的是：`,'已複製，補上你最想聊的那一句再送出。');break}
    case 'resetAsk':$('resetRow').innerHTML='<button class="go" data-act="resetGo">確定清除，無法復原</button><button class="ghost" data-act="resetNo">先不要</button>';break;
    case 'resetNo':renderMe();break;
    case 'resetGo':try{localStorage.removeItem(STORE)}catch(e){};S={days:{},draft:{dump:'',items:[],chosen:-1,first:''},ui:{tab:'today',flowOpen:false,round:null,sel:null},timer:{running:false,end:0,left:FULL}};$('dump').value='';$('first').value='';render();toast('已清除。');break;
  }
}
R.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act,b)});
R.addEventListener('input',e=>{
  const id=e.target.id,r=S.days[today()];
  if(id==='dump'){S.draft.dump=e.target.value;save();renderCarry()}
  else if(id==='first'){S.draft.first=e.target.value;$('err3').textContent='';save()}
  else if(id==='nextIn'&&r){r.next=e.target.value;save();syncMsg()}
  else if(id==='stuckIn'&&r){r.stuck=e.target.value;save();syncMsg()}
  else if(id==='msgBox'){e.target.dataset.edited='1'}
});
R.addEventListener('change',e=>{if(e.target.name==='one'){S.draft.chosen=+e.target.value;save()}});
function syncMsg(){const m=$('msgBox');if(m&&!m.dataset.edited)m.value=composeMsg(today())}

function render(){renderHeader();if(S.ui.tab==='today')renderToday();else if(S.ui.tab==='progress')renderProgress();else renderMe()}
$('dump').value=S.draft.dump;$('first').value=S.draft.first;
if(S.timer.running&&Date.now()>=S.timer.end){S.timer.running=false;S.timer.left=0}
render();
window.RealityFive={add(t){const d=$('dump');S.ui.tab='today';S.ui.flowOpen=true;d.value=(d.value.trim()?d.value.trim()+'\n':'')+t;S.draft.dump=d.value;save();render();R.host.scrollIntoView({behavior:'smooth',block:'start'})}};
})();

try{const t=sessionStorage.getItem('ros-handoff');if(t){sessionStorage.removeItem('ros-handoff');window.RealityFive.add(t)}}catch(e){}
