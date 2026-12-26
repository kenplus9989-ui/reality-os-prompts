
(()=>{const h=document.getElementById('fiveHost');const r=h.attachShadow({mode:'open'});h.innerHTML='';r.appendChild(document.getElementById('fiveTpl').content.cloneNode(true));window.__fiveRoot=r})();

(()=>{const R=window.__fiveRoot;
const KEYS=['Do today','Give to AI or someone','Set aside for now','Let go'];
const RES={done:'Done',part:'Partly done',notyet:'Not started'};
const TIPS=['Get it out, then sort. It needn’t be perfect. Pick up just one thing today.','Look again at what you set aside yesterday. Does it feel lighter?','If the same thing shows up every day, split it into a smaller 5 minutes.','Try putting one more thing in “Give to AI or someone”.','Midweek is tiring. Today, take only the smallest one.','Look back at five days. Which pile is the biggest?','Your seven-day report unlocks tomorrow. Finish this one first.'];
const STORE='en-wk7-v1', C=2*Math.PI*54, FULL=300000;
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
const logLine=k=>{const r=S.days[k];return `${k} | I | ${r.one}: ${r.first} | Result: ${r.result?RES[r.result]:''} | Next step: ${r.next||''}`};
function toast(t){$('toast').textContent=t;clearTimeout(toast.h);toast.h=setTimeout(()=>{$('toast').textContent=''},4000)}
async function copyText(t,okMsg){
  try{await navigator.clipboard.writeText(t);toast(okMsg||'Copied.')}
  catch(e){const b=$('shotBox');b.innerHTML='<p class="hint">Can’t copy automatically here. Press and hold the text below to copy it.</p><textarea readonly id="fb" style="min-height:120px"></textarea>';$('fb').value=t;$('fb').select();toast('Please copy the text below by hand.')}
}


function renderHeader(){
  const n=cardDays().length,r=Math.min(7,n%7===0&&n>0?7:n%7),{cur}=streaks();
  $('hdrPill').innerHTML=`${ico('sun')}Seven days <b class="num">${r}/7</b>${cur>=2?` · streak <b class="num">${cur}</b> days`:''}`;
  R.querySelectorAll('.bar button').forEach(b=>{if(b.dataset.v===S.ui.tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  ['today','progress','me'].forEach(t=>{$('v-'+t).hidden=S.ui.tab!==t});
}


function renderCarry(){
  const box=$('carry'),prev=cardDays().filter(k=>k<today()).pop();
  if(!prev){box.hidden=true;return}
  const p=S.days[prev],dump=$('dump').value,btns=[];
  if(p.next&&!dump.includes(p.next))btns.push(`<button type="button" data-act="carryNext">Put “${esc(p.next)}” into today</button>`);
  const held=(p.items||[]).filter(i=>i.k===2&&!dump.includes(i.t));
  if(held.length)btns.push(`<button type="button" data-act="carryHeld">Take back ${held.length} things you set aside last time</button>`);
  if(!btns.length){box.hidden=true;return}
  box.hidden=false;box.innerHTML=`<p>Last time was ${md(prev)}. Pick up from there?</p>${btns.join('')}`;
}
function renderCounts(){const n=[0,0,0,0];S.draft.items.forEach(i=>{if(i.k>=0)n[i.k]++});$('counts').innerHTML=KEYS.map((k,i)=>`<div class="tray t${i}"><b>${n[i]}</b><small>${k}</small></div>`).join('')}
function renderList(){
  const it=S.draft.items;
  if(!it.length){$('list').innerHTML='<p class="empty">Get things out in step 1 first and they will appear here.</p>'}
  else $('list').innerHTML=it.map((x,i)=>`<div class="item"><p>${esc(x.t)}</p><div class="chips" role="group" aria-label="${esc(x.t)} Which pile">${KEYS.map((k,j)=>`<button type="button" data-act="pile" data-i="${i}" data-k="${j}" aria-pressed="${x.k===j}">${k}</button>`).join('')}</div></div>`).join('');
  renderCounts();renderPick();
}
function renderPick(){
  const td=S.draft.items.map((it,i)=>({it,i})).filter(x=>x.it.k===0);
  if(!td.length){$('pick').innerHTML='<p class="empty">Put at least one thing in “Do today”.</p>';return}
  if(!td.some(x=>x.i===S.draft.chosen))S.draft.chosen=td[0].i;
  $('pick').innerHTML=td.map(x=>`<label><input type="radio" name="one" value="${x.i}" ${x.i===S.draft.chosen?'checked':''}>${esc(x.it.t)}</label>`).join('');
}


function composeMsg(k){
  const r=S.days[k],i=dayIndex(k);if(!r||!r.result)return '';
  let t=r.result==='done'?`Mango, I finished my card for today (day ${i} ): ${r.one}.`:r.result==='part'?`Mango, I did part of it (day ${i} ): ${r.one}.`:`Mango, I haven’t started today (day ${i} ): ${r.one}.`;
  if(r.result!=='done'&&r.stuck)t+=`I’m stuck on: ${r.stuck}.`;
  if(r.next)t+=`My next step: ${r.next}.`;
  return t;
}
function renderCard(){
  const k=today(),r=S.days[k],i=dayIndex(k),n=cardDays().length;
  const d=new Date(),wk='SMTWTFS'[d.getDay()];
  const res=r.result;
  $('cardArea').innerHTML=`
  <article class="card" aria-labelledby="cardTitle">
    <div class="hd"><span>${k.replace(/-/g,'.')} (${wk}) Just this one today</span><span>Day <span class="num">${i}</span> / 7</span></div>
    <div class="bd">
      <p class="lab">TODAY'S ONE</p>
      <h2 class="one" id="cardTitle">${esc(r.one)}</h2>
      <p class="five">${ico('time')}<span>First 5 minutes: ${esc(r.first)}</span></p>
      <div class="log">${esc(logLine(k))}</div>
      <div class="timer">
        <div class="ring"><svg viewBox="0 0 128 128" aria-hidden="true"><circle class="bg" cx="64" cy="64" r="54"/><circle class="fg" id="ringFg" cx="64" cy="64" r="54" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><b id="tmText" role="timer" aria-label="Time left">5:00</b></div>
        <div><p style="margin:0 0 8px;font-weight:700">Start the first 5 minutes now</p>
        <div class="row"><button class="go" data-act="tToggle" id="tBtn">Start</button><button class="ghost" data-act="tReset">Reset</button></div>
        <p class="msg" id="tmMsg"></p></div>
      </div>
    </div>
  </article>

  <div class="panel warm"><div class="tip">${ico('sun')}<p><b>Tip for today · day ${i}</b><br>${esc(TIPS[i-1])}</p></div></div>

  <section class="panel" aria-labelledby="evT">
    <h3 id="evT">Tonight, add the result</h3>
    <p class="hint">How far did today’s one thing get? Choose one and it saves itself.</p>
    <div class="chips" role="group" aria-label="Today’s result">${Object.keys(RES).map(v=>`<button type="button" data-act="result" data-v="${v}" aria-pressed="${res===v}">${RES[v]}</button>`).join('')}</div>
    <span class="lbl">Today’s energy</span>
    <div class="sun" role="group" aria-label="Today’s energy, 1 to 5">${[1,2,3,4,5].map(e=>`<button type="button" data-act="energy" data-v="${e}" aria-pressed="${r.energy===e}" aria-label="Energy ${e} of 5">${ico('sun')}</button>`).join('')}</div>
    <label class="lbl" for="nextIn">Next step for tomorrow (one sentence)</label>
    <input class="field" id="nextIn" value="${esc(r.next||'')}" placeholder="e.g. Take out the tax folder and put it on the desk">
    <div id="stuckWrap" ${res==='part'||res==='notyet'?'':'hidden'}>
      <label class="lbl" for="stuckIn">What are you stuck on? (optional)</label>
      <input class="field" id="stuckIn" value="${esc(r.stuck||'')}" placeholder="One sentence is enough">
      <p class="m2hint">If it keeps going round in your head, use the <a href="worry.html" data-m2>Worry Sorter</a> to split it into three layers, then come back and put it into today.</p>
    </div>
  </section>

  <section class="panel" id="reply" ${res?'':'hidden'}>
    <h3>Report to Mango</h3>
    <p class="hint">Here’s a message ready for you. Edit it, copy it, and paste it into a comment or message. Send it only if you want to.</p>
    <label class="lbl" for="msgBox" style="margin-top:0">Text to send</label>
    <textarea id="msgBox" style="min-height:112px">${esc(composeMsg(k))}</textarea>
    <div class="row mt"><button class="go" data-act="copyMsg">${ico('chat')}Copy this report</button></div>
  </section>

  <section class="panel">
    <h3>Take today with you</h3>
    <div class="row">
      <button class="go" data-act="img">${ico('img')}Make an image</button>
      <a class="ghost" href="${gcal()}" target="_blank" rel="noopener">${ico('cal')}Set a 9 p.m. reminder</a>
      <button class="ghost" data-act="copyLog">${ico('copy')}Copy today’s line</button>
      <button class="ghost" data-act="again">Change today’s card</button>
    </div>
    <p class="hint" style="margin:16px 0 0">The reminder opens a new Google Calendar event titled only “End-of-day report”. Your content isn’t included.</p>
  </section>`;
  tickTimer(true);
}
function gcal(){
  const now=new Date();let d=today();if(now.getHours()>=21)d=addDays(d,1);const b=d.replace(/-/g,'');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Today’s card: 5-minute end-of-day report')+'&dates='+b+'T210000/'+b+'T210500&details='+encodeURIComponent('Open the 5-Minute Sort and add today’s result and next step.')+'&recur='+encodeURIComponent('RRULE:FREQ=DAILY;COUNT=7');
}
function renderToday(){
  const rec=S.days[today()],showCard=!!(rec&&rec.one&&!S.ui.flowOpen);
  $('flow').hidden=showCard;$('cardArea').hidden=!showCard;
  $('cancelFlow').hidden=!(rec&&rec.one);
  if(showCard)renderCard();else{renderCarry();renderList()}
}


function tickTimer(force){
  const T=S.timer;if(T.running){T.left=Math.max(0,T.end-Date.now());if(T.left===0){T.running=false;save();try{navigator.vibrate&&navigator.vibrate(200)}catch(e){};const m=$('tmMsg');if(m)m.textContent='5 minutes are up. Go another round if you like, or stop and add the result.'}}
  const t=$('tmText');if(!t)return;
  const s=Math.ceil(T.left/1000);t.textContent=Math.floor(s/60)+':'+pad(s%60);
  $('ringFg').style.strokeDashoffset=C*(1-T.left/FULL);
  $('tBtn').textContent=T.running?'Pause':(T.left<FULL&&T.left>0?'Continue':'Start');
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
  let h=`<section class="step" style="border:0"><h2>My seven days <span>PROGRESS</span></h2>
  <p class="hint">Each card you make lights up one day. Light up 7 in total to unlock the seven-day report. Streaks are counted separately.</p>`;
  if(rc>1)h+=`<div class="chips" role="group" aria-label="Switch round">${Array.from({length:rc},(_,i)=>`<button type="button" data-act="round" data-v="${i}" aria-pressed="${i===r}">Question ${i+1} Round </button>`).join('')}</div>`;
  h+=`<ol class="path" aria-label="Seven days">${Array.from({length:7},(_,i)=>{const k=ks[i];
    if(k)return `<li class="lit"><button class="node" data-act="node" data-v="${k}" aria-pressed="${sel===k}" aria-label="Question ${i+1} Day ${md(k)}${S.days[k].result?', reported':''}"><span class="dot">${S.days[k].result==='done'?`<svg class="ic" aria-hidden="true"><use href="#i-check"/></svg>`:i+1}</span>${md(k)}</button></li>`;
    return `<li class="${i===nextIdx?'nxt':''}"><span class="node" style="cursor:default"><span class="dot">${i===nextIdx?`<svg class="ic" aria-hidden="true"><use href="#i-sun"/></svg>`:i+1}</span>${i===nextIdx?'Next day':'Day '+(i+1)}</span></li>`}).join('')}</ol>`;
  if(sel){const d=S.days[sel];h+=`<div class="detail"><p><b>${md(sel)} · day ${ks.indexOf(sel)+1}</b></p><p>${esc(d.one)}: ${esc(d.first)}</p><p>Result: ${d.result?RES[d.result]:'not added yet'}${d.energy?` · energy ${d.energy}/5`:''}</p>${d.next?`<p>Next step: ${esc(d.next)}</p>`:''}</div>`}
  h+=`<div class="stats mt"><div class="stat"><b>${ks.length}</b><small>lit / 7</small></div><div class="stat"><b>${cur}</b><small>current streak</small></div><div class="stat"><b>${best}</b><small>longest streak</small></div></div>`;
  if(last&&last<addDays(today(),-1))h+=`<p class="hint mt">Last time was ${md(last)}. A break is fine. Your days don’t reset, so light up the next one today.</p>`;
  if(!n)h+=`<p class="hint mt">No cards yet. Make the first one in “Today” and this will light up.</p>`;
  h+=`</section>`;

  if(ks.length===7){
    const d=reportData(ks),t=d.p.reduce((a,b)=>a+b,0)||1;
    h+=`<section class="step" style="border:0"><div class="panel warm" style="margin-top:0"><h2>Seven-day report <span>REPORT</span></h2>
    <p class="hint">In seven days you got out <b class="num">${d.tot}</b> things. The size of each pile speaks for itself.</p>
    <div class="bars">${KEYS.map((k,i)=>`<div class="bar-row"><div class="t"><span>${k}</span><span class="num"><b>${d.p[i]}</b> things · ${Math.round(d.p[i]/t*100)}%</span></div><div class="track" aria-hidden="true"><div class="fill f${i}" style="width:${Math.round(d.p[i]/t*100)}%"></div></div></div>`).join('')}</div>
    <div class="stats mt"><div class="stat"><b>${d.res.done}</b><small>Done</small></div><div class="stat"><b>${d.res.part}</b><small>Partly done</small></div><div class="stat"><b>${d.avg??'–'}</b><small>average energy</small></div></div>
    <p class="mt" style="margin-bottom:0">Ask yourself: which pile is bigger than you expected? That’s the place to sort next week.</p></div>
    <h3 class="mt" style="font-size:18px">The seven things you picked up</h3>
    <ul class="list7">${ks.map(k=>`<li><span class="tag num">${md(k)}</span><span>${esc(S.days[k].one)}${S.days[k].result?` <span class="tag">${RES[S.days[k].result]}</span>`:''}</span></li>`).join('')}</ul>
    <div class="row mt"><button class="go" data-act="copyRound">${ico('copy')}Copy the seven-day record</button><button class="ghost" data-act="copyReport">${ico('chat')}Copy my seven-day thoughts</button></div>
    </section>`;
  }else if(n){
    h+=`<section class="step" style="border:0"><div class="panel warm" style="margin-top:0"><h3>Seven-day report: ${7-ks.length} more day(s)</h3><p class="hint" style="margin:8px 0 0">Once unlocked you’ll see how many things went into each pile, how many you finished in seven days, and your average energy.</p></div></section>`;
  }
  $('v-progress').innerHTML=h;
}


function renderMe(){
  const n=cardDays().length;
  $('v-me').innerHTML=`<section class="step" style="border:0"><h2>Mine <span>PROFILE</span></h2>
  <div class="panel warm"><h3>Where your data is kept</h3><p style="margin:0">Everything stays in this device’s browser. There is no account and nothing is uploaded. If you change phone or clear browsing data, it’s gone, so copy a backup once a week.</p></div>
  <div class="panel"><h3>Backup and reminders</h3><div class="row">
    <button class="go" data-act="copyAll" ${n?'':'disabled'}>${ico('copy')}Copy all records</button>
    <a class="ghost" href="${gcal()}" target="_blank" rel="noopener">${ico('cal')}Daily 21:00 reminder (7 days)</a></div>
    <p class="hint" style="margin:16px 0 0">In total ${n} days recorded. The reminder opens a new Google Calendar event titled only “End-of-day report”.</p></div>
  <div class="panel"><h3>Reset</h3><p class="hint" style="margin-top:0">Clears every card and day on this device.</p>
    <div class="row" id="resetRow"><button class="ghost" data-act="resetAsk">Clear everything…</button></div></div>
  </section>`;
}


function wrapText(x,text,maxW,maxLines){
  const lines=[];let cur='';
  for(const ch of text.split(/(?<=\s)/)){const t=cur+ch;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=ch}else cur=t}
  if(cur)lines.push(cur);
  if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].replace(/.$/,'…')}
  return lines;
}
async function makeImage(){
  const k=today(),r=S.days[k],i=dayIndex(k),W=1080,H=1350;
  try{await Promise.all([document.fonts.load('900 72px Georgia',r.one),document.fonts.load('500 38px "Segoe UI",Arial',r.first),document.fonts.load('700 40px Inter','0123456789')])}catch(e){}
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#FFF6EB';x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.beginPath();x.roundRect(64,64,W-128,H-200,40);x.fill();
  x.fillStyle='#FF7A00';x.beginPath();x.roundRect(64,64,W-128,120,[40,40,0,0]);x.fill();
  x.fillStyle='#1F1F1F';x.textBaseline='alphabetic';
  x.font='700 36px Georgia,serif';x.fillText('Mango | AI one-person business design',112,142);
  x.font='700 34px Inter,sans-serif';x.textAlign='right';x.fillText(k.replace(/-/g,'.'),W-112,142);x.textAlign='left';
  x.fillStyle='#666';x.font='500 30px "Segoe UI",Arial,sans-serif';x.fillText('Just this one today',112,290);
  x.fillStyle='#1F1F1F';x.font='900 76px Georgia,serif';
  let y=390;wrapText(x,r.one,W-224,4).forEach(l=>{x.fillText(l,112,y);y+=104});
  y+=24;x.fillStyle='#FFF6EB';const bh=200;x.beginPath();x.roundRect(112,y,W-224,bh,24);x.fill();
  x.fillStyle='#666';x.font='500 28px "Segoe UI",Arial,sans-serif';x.fillText('First 5 minutes',144,y+56);
  x.fillStyle='#1F1F1F';x.font='500 38px "Segoe UI",Arial,sans-serif';let yy=y+112;wrapText(x,r.first,W-288,2).forEach(l=>{x.fillText(l,144,yy);yy+=52});
  const dy=H-260;for(let n=0;n<7;n++){x.beginPath();x.arc(144+n*72,dy,20,0,Math.PI*2);x.fillStyle=n<i?'#FF7A00':'#F8F8F8';x.fill();if(n>=i){x.strokeStyle='rgba(31,31,31,.14)';x.lineWidth=3;x.stroke()}}
  x.fillStyle='#1F1F1F';x.font='700 40px Inter,sans-serif';x.textAlign='right';x.fillText('Day '+i+' / 7',W-112,dy+14);x.textAlign='left';
  x.fillStyle='#666';x.font='500 26px "Segoe UI",Arial,sans-serif';x.fillText('See where you are, and turn sorting into real action.',112,H-176);
  x.fillStyle='#FF7A00';x.fillRect(0,H-48,W,48);
  const url=c.toDataURL('image/png');
  $('shotBox').innerHTML=`<h3 class="mt" style="font-size:18px">Image of today’s card</h3><img src="${url}" alt="Today’s card: ${esc(r.one)}, day ${i}"><div class="row mt"><a class="go" href="${url}" download="todays-card-${k}.png">${ico('img')}Download image</a></div><p class="hint">On a phone you can also press and hold the image and choose “Save”.</p>`;
  $('shotBox').scrollIntoView({behavior:'smooth',block:'center'});
}


function makeCard(){
  const it=S.draft.items;
  if(!it.some(i=>i.k===0)){$('err3').textContent='First put one thing in “Do today” in step 2.';return}
  const f=$('first').value.trim();
  if(!f){$('err3').textContent='Write the first move for the first 5 minutes, then the card can be made.';return}
  $('err3').textContent='';
  const one=it[S.draft.chosen].t,piles=[0,0,0,0];it.forEach(i=>{if(i.k>=0)piles[i.k]++});
  const prev=S.days[today()],same=prev&&prev.one===one;
  S.days[today()]={one,first:f,piles,total:it.length,items:it.map(i=>({t:i.t,k:i.k})),result:same?prev.result:null,energy:same?prev.energy:0,next:same?prev.next:'',stuck:same?prev.stuck:'',cardAt:Date.now()};
  S.draft={dump:'',items:[],chosen:-1,first:''};$('dump').value='';$('first').value='';
  S.ui.flowOpen=false;S.timer={running:false,end:0,left:FULL};save();render();
  $('cardArea').scrollIntoView({behavior:'smooth',block:'start'});
  const n=dayIndex(today());toast(n===7?'Day 7 is lit. See your report under “Seven days”.':'Day '+n+' lit up.');
}
function act(a,b){
  const k=today(),r=S.days[k];
  switch(a){
    case 'tab':S.ui.tab=b.dataset.v;$('shotBox').innerHTML='';save();render();R.host.scrollIntoView({behavior:'smooth',block:'start'});break;
    case 'start':S.ui.tab='today';render();if(r&&r.one&&!S.ui.flowOpen)$('cardArea').scrollIntoView({behavior:'smooth'});else{$('dump').scrollIntoView({behavior:'smooth',block:'center'});$('dump').focus({preventScroll:true})}break;
    case 'pour':{const lines=$('dump').value.split('\n').map(s=>s.trim()).filter(Boolean);
      if(!lines.length){$('err1').textContent='Write down at least one thing going round in your head.';break}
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
    case 'copyMsg':copyText($('msgBox').value,'Copied. Paste it into a comment or message to send.');break;
    case 'copyLog':copyText(logLine(k),'Copied. Paste it into your notes.');break;
    case 'img':makeImage();break;
    case 'node':S.ui.sel=S.ui.sel===b.dataset.v?null:b.dataset.v;renderProgress();break;
    case 'round':S.ui.round=+b.dataset.v;S.ui.sel=null;renderProgress();break;
    case 'copyRound':copyText(roundDays(curRound()).map(logLine).join('\n'),'Seven-day record copied.');break;
    case 'copyAll':copyText(cardDays().map(logLine).join('\n'),'All records copied.');break;
    case 'copyReport':{const d=reportData(roundDays(curRound()));copyText(`Mango, I finished my seven days. 7 days lit, and on ${d.res.done} of them I finished the one thing. In total I got out ${d.tot} things: do today ${d.p[0]}, give to AI or someone ${d.p[1]}, set aside ${d.p[2]}, let go ${d.p[3]}. What I’d most like to talk about: `,'Copied. Add what you’d like to talk about before you send it.');break}
    case 'resetAsk':$('resetRow').innerHTML='<button class="go" data-act="resetGo">Yes, clear it. This can’t be undone</button><button class="ghost" data-act="resetNo">Not now</button>';break;
    case 'resetNo':renderMe();break;
    case 'resetGo':try{localStorage.removeItem(STORE)}catch(e){};S={days:{},draft:{dump:'',items:[],chosen:-1,first:''},ui:{tab:'today',flowOpen:false,round:null,sel:null},timer:{running:false,end:0,left:FULL}};$('dump').value='';$('first').value='';render();toast('Cleared.');break;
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

try{const t=sessionStorage.getItem('en-ros-handoff');if(t){sessionStorage.removeItem('en-ros-handoff');window.RealityFive.add(t)}}catch(e){}
