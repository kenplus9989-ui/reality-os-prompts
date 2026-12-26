
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hhmm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const FULL=900000,C=2*Math.PI*54,STORE='m2-v1';
const DEF=()=>({topic:'',fact:'',worries:[],noW:false,action:'',before:5,after:5,start:'',end:0,running:false,left:FULL,done:false,became:'',saved:false});
let M={draft:DEF(),log:[]};
try{const s=JSON.parse(localStorage.getItem(STORE)||'null');if(s){M.log=Array.isArray(s.log)?s.log:[];M.draft=Object.assign(DEF(),s.draft||{})}}catch(e){}
const D=()=>M.draft;
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(M))}catch(e){}};
const toast=t=>{$('m2Msg').textContent=t;clearTimeout(toast.h);toast.h=setTimeout(()=>{$('m2Msg').textContent=''},4000)};
$('m2Ring').setAttribute('stroke-dasharray',C);


const MOOD=['完蛋','完了','嚴重','糟','爛','崩潰','一直','總是','永遠','根本','慘','失敗','沒救','絕對','肯定','不可能','超級','爆炸'];
const WORRY=/萬一|如果|會不會|別人會|搞不好|說不定|恐怕/;
const NUM=/\d|[一二三四五六七八九十兩半]+\s*(天|週|周|小時|分鐘|%|成|件|頁|封|次|個)/;
const VAGUE=[['想一想','列出 3 個選項，圈出 1 個'],['處理一下','寄出、刪到只剩 5 項，或貼上第一版'],['準備','完成第一版目錄'],['研究','找 3 筆資料，貼上來源連結'],['整理','把 20 條筆記合併成 1 頁']];
const sentences=t=>t.split(/[\n。！？!?]/).map(s=>s.trim()).filter(Boolean);

function renderLint(){
  const f=D().fact,box=$('m2Lint');if(!f.trim()){box.innerHTML='';return}
  const out=[];
  const hit=MOOD.filter(w=>f.includes(w));
  if(hit.length)out.push(`<div>這裡有心情字詞：${hit.map(w=>`「${esc(w)}」`).join('')}。試著換成手機拍得到的畫面，例如日期、數字、完成多少。</div>`);
  const worr=sentences(f).filter(s=>WORRY.test(s));
  if(worr.length)out.push(`<div>有 ${worr.length} 句像是還沒發生的擔心，可以搬到第二層。<button class="buttonalt sm" type="button" data-m2="moveW">搬過去</button></div>`);
  if(!hit.length&&!worr.length)out.push(NUM.test(f)?`<div class="ok">看起來有時間或數字，是手機拍得到的寫法。</div>`:`<div>如果能補上一個日期或數字，會更像「事實」。</div>`);
  box.innerHTML=out.join('');
}
function renderWorries(){
  const w=D().worries;
  $('m2Chips').innerHTML=w.map((x,i)=>`<button type="button" data-m2="strike" data-i="${i}" aria-pressed="${!!x.x}">${esc(x.t)}</button>`).join('');
  const s=w.filter(x=>x.x);$('m2Side').hidden=!s.length;
  $('m2SideN').textContent=`已劃掉 ${s.length} / ${w.length}`;
  $('m2SideL').innerHTML=s.map(x=>`<li>${esc(x.t)}</li>`).join('');
}
function renderActLint(){
  const a=D().action.trim(),box=$('m2ActLint');if(!a){box.innerHTML='';return}
  const out=[];
  VAGUE.forEach(([v,r])=>{if(a.includes(v))out.push(`<div>「${v}」別人看不到你做了什麼。可以換成：${r}。</div>`)});
  if(/全部|所有|整個|完成整/.test(a)||a.length>40)out.push(`<div>這件對 15 分鐘來說可能太大。試著縮成「5 分鐘版」，只做第一段。</div>`);
  box.innerHTML=out.join('');
}
function renderProg(){
  const d=D(),l1=d.fact.trim().length>=4,l2=d.worries.length>0||d.noW,l3=d.action.trim().length>0,n=[l1,l2,l3].filter(Boolean).length;
  ['d1','d2','d3'].forEach((id,i)=>$(id).classList.toggle('on',[l1,l2,l3][i]));
  ['L1','L2','L3'].forEach((id,i)=>$(id).classList.toggle('on',[l1,l2,l3][i]));
  $('m2ProgT').textContent=`已完成 ${n} / 3 層`;
  $('m2After').hidden=!(d.start||d.done);
}
function tick(){
  const d=D();if(d.running){d.left=Math.max(0,d.end-Date.now());if(d.left===0){d.running=false;save();try{navigator.vibrate&&navigator.vibrate(200)}catch(e){};$('m2TMsg').textContent='15 分鐘到了。看一下現況，往下填「做完後」。';renderProg()}}
  const s=Math.ceil(d.left/1000);$('m2T').textContent=Math.floor(s/60)+':'+pad(s%60);
  $('m2Ring').style.strokeDashoffset=C*(1-d.left/FULL);
  $('m2TBtn').textContent=d.running?'暫停':(d.left<FULL&&d.left>0?'繼續':'開始 15 分鐘');
  $('m2Start').textContent=d.start||'尚未開始';
}
setInterval(tick,250);

function delta(d){
  const x=d.before-d.after;
  if(!(d.start||d.done))return '';
  if(x>0)return `焦慮從 ${d.before} 格變成 ${d.after} 格，低了 ${x} 格。`;
  if(x===0)return `焦慮維持在 ${d.after} 格。誠實的結果也是資料。`;
  return `焦慮從 ${d.before} 格變成 ${d.after} 格。可能這件事比想像的大，縮小一點再試一次。`;
}
function cardText(){
  const d=D(),w=d.worries;
  return ['M2 降噪單｜'+keyOf(new Date()),
   '最亂的一件事：'+(d.topic||'（未填）'),
   '1 客觀事實：'+(d.fact.trim()||'（未填）'),
   '2 劃掉腦補：'+(w.length?w.map(x=>(x.x?'✗ ':'· ')+x.t).join('；'):(d.noW?'這次沒有腦補':'（未填）')),
   '3 15 分鐘動作：'+(d.action.trim()||'（未填）')+(d.start?`（開始 ${d.start}）`:''),
   (d.start||d.done)?`結果：${d.done?'我做完了':'還沒做完'}；焦慮 ${d.before} → ${d.after}（0 到 10）`:'結果：尚未開始',
   d.became?'做完後現況：'+d.became:'',
   '—— 我是芒果，做 AI 一人事業營運設計'].filter(Boolean).join('\n');
}
function renderCard(){
  const d=D(),w=d.worries;$('m2CDate').textContent=keyOf(new Date());
  $('m2CBody').innerHTML=`
   <dt>最亂的一件事</dt><dd class="big">${esc(d.topic||'（還沒填）')}</dd>
   <dt>1 客觀事實</dt><dd>${esc(d.fact.trim()||'（還沒填）')}</dd>
   <dt>2 劃掉腦補</dt><dd>${w.length?w.map(x=>`<span style="${x.x?'text-decoration:line-through;color:#666':''}">${esc(x.t)}</span>`).join('　'):(d.noW?'這次沒有腦補':'（還沒填）')}</dd>
   <dt>3 15 分鐘動作</dt><dd><b>${esc(d.action.trim()||'（還沒填）')}</b>${d.start?`　開始 ${d.start}`:''}</dd>
   ${(d.start||d.done)?`<dt>結果</dt><dd><div class="delta"><b class="num">${d.before} → ${d.after}</b><span>${esc(delta(d))}${d.done?' 我做完了。':''}</span></div></dd>`:''}
   ${d.became?`<dt>做完後，現況變成</dt><dd>${esc(d.became)}</dd>`:''}`;
}
function renderLog(){
  const L=M.log,n=L.length,dn=L.filter(x=>x.done).length;
  const avg=n?(L.reduce((a,x)=>a+(x.before-x.after),0)/n):0;
  $('m2Stats').innerHTML=`<div class="stat"><b>${n}</b><small>已存的降噪</small></div><div class="stat"><b>${dn}</b><small>做完的動作</small></div><div class="stat"><b>${n?(avg>0?'↓ ':avg<0?'↑ ':'')+Math.abs(avg).toFixed(1):'–'}</b><small>平均焦慮格數變化</small></div>`;
  $('m2Log').innerHTML=L.slice(-7).reverse().map(x=>`<li><span class="d">${x.date.slice(5).replace('-','/')}</span><span>${esc(x.topic||x.action)}　<span style="color:#666">焦慮 ${x.before}→${x.after}${x.done?'　✓ 做完':''}</span></span></li>`).join('')||'<li><span class="hint">還沒有紀錄。寫完一張，按「存下這次降噪」。</span></li>';
  $('m2Clear').hidden=!n;if($('m2Ask'))$('m2Ask').remove();
}
function renderAll(){
  const d=D();
  $('m2Topic').value=d.topic;$('m2Fact').value=d.fact;$('m2Act').value=d.action;$('m2NoW').checked=d.noW;
  $('m2B').value=d.before;$('m2BV').textContent=d.before;$('m2A').value=d.after;$('m2AV').textContent=d.after;
  $('m2B').disabled=!!(d.start&&d.left<FULL);$('m2Done').checked=d.done;$('m2Became').value=d.became;
  renderLint();renderWorries();renderActLint();renderProg();renderCard();renderLog();tick();
}

async function copyText(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch(e){const b=$('m2Shot');b.innerHTML='<p class="hint">這裡不能自動複製，長按下面的文字就能複製。</p><textarea readonly id="m2Fb" style="min-height:160px;width:100%"></textarea>';$('m2Fb').value=t;$('m2Fb').select();toast('請手動複製下方文字。')}}

function wrap(x,text,maxW,maxLines){const lines=[];let cur='';for(const ch of text){const t=cur+ch;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=ch}else cur=t}if(cur)lines.push(cur);if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].replace(/.$/,'…')}return lines}
async function makeImage(){
  const d=D(),W=1080,H=1350;
  try{await Promise.all([document.fonts.load('900 64px "Noto Serif TC"',d.topic||'降噪'),document.fonts.load('500 34px "Noto Sans TC"',d.fact||'事實'),document.fonts.load('700 40px Inter','0123456789')])}catch(e){}
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#FFF6EB';x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.beginPath();x.roundRect(64,64,W-128,H-200,40);x.fill();
  x.fillStyle='#FF7A00';x.beginPath();x.roundRect(64,64,W-128,120,[40,40,0,0]);x.fill();
  x.fillStyle='#1F1F1F';x.font='700 36px "Noto Serif TC",serif';x.fillText('M2 降噪卡',112,142);
  x.font='700 34px Inter,sans-serif';x.textAlign='right';x.fillText(keyOf(new Date()).replace(/-/g,'.'),W-112,142);x.textAlign='left';
  let y=268;
  x.fillStyle='#666';x.font='500 28px "Noto Sans TC",sans-serif';x.fillText('今天腦袋裡最亂的一件事',112,y);
  x.fillStyle='#1F1F1F';x.font='900 56px "Noto Serif TC",serif';y+=76;wrap(x,d.topic||'（未填）',W-224,2).forEach(l=>{x.fillText(l,112,y);y+=72});
  const blocks=[['1 客觀事實',d.fact.trim()||'（未填）'],['2 劃掉腦補',d.worries.length?d.worries.map(w=>(w.x?'✗ ':'· ')+w.t).join('　'):(d.noW?'這次沒有腦補':'（未填）')],['3 15 分鐘動作',(d.action.trim()||'（未填）')+(d.start?`（${d.start} 開始）`:'')]];
  y+=16;
  blocks.forEach(([k,v])=>{
    x.fillStyle='#FFF6EB';x.beginPath();x.roundRect(112,y,W-224,150,20);x.fill();
    x.fillStyle='#666';x.font='500 24px "Noto Sans TC",sans-serif';x.fillText(k,140,y+42);
    x.fillStyle='#1F1F1F';x.font='500 32px "Noto Sans TC",sans-serif';wrap(x,v,W-280,2).forEach((l,i)=>x.fillText(l,140,y+88+i*40));
    y+=174;
  });
  if(d.start||d.done){x.fillStyle='#1F1F1F';x.font='700 56px Inter,sans-serif';x.fillText(`${d.before} → ${d.after}`,112,y+56);x.font='500 28px "Noto Sans TC",sans-serif';x.fillStyle='#666';x.fillText('焦慮格數（0 到 10）'+(d.done?'　✓ 我做完了':''),330,y+52)}
  x.fillStyle='#666';x.font='500 26px "Noto Sans TC",sans-serif';x.fillText('我是芒果，做 AI 一人事業營運設計',112,H-176);
  x.fillStyle='#FF7A00';x.fillRect(0,H-48,W,48);
  const url=c.toDataURL('image/png');
  $('m2Shot').innerHTML=`<img src="${url}" alt="M2 降噪卡圖片"><div class="row mt"><a class="button sm" href="${url}" download="M2降噪卡-${keyOf(new Date())}.png">下載圖片</a></div><p class="hint">手機也可以長按圖片，選「儲存」。</p>`;
  $('m2Shot').scrollIntoView({behavior:'smooth',block:'center'});
}

function act(a,b){
  const d=D();
  switch(a){
    case 'addW':{const i=$('m2W'),t=i.value.trim();if(!t)break;d.worries.push({t,x:false});i.value='';d.noW=false;$('m2NoW').checked=false;save();renderWorries();renderProg();renderCard();i.focus();break}
    case 'strike':{const w=d.worries[+b.dataset.i];w.x=!w.x;save();renderWorries();renderCard();break}
    case 'moveW':{const ss=sentences(d.fact),keep=ss.filter(s=>!WORRY.test(s)),mv=ss.filter(s=>WORRY.test(s));mv.forEach(t=>d.worries.push({t,x:false}));d.fact=keep.join('。');d.noW=false;save();renderAll();toast(`已把 ${mv.length} 句搬到第二層。`);break}
    case 'tToggle':{if(!d.action.trim()){$('m2Err').textContent='先在第三層寫下 1 個 15 分鐘動作。';$('m2Act').focus();break}$('m2Err').textContent='';
      if(d.running){d.left=Math.max(0,d.end-Date.now());d.running=false}else{if(d.left<=0)d.left=FULL;if(!d.start)d.start=hhmm(new Date());d.end=Date.now()+d.left;d.running=true;$('m2TMsg').textContent=''}
      save();renderProg();$('m2B').disabled=true;tick();break}
    case 'tReset':d.running=false;d.left=FULL;d.start='';$('m2TMsg').textContent='';$('m2B').disabled=false;save();renderProg();renderCard();tick();break;
    case 'save':{
      if(!d.action.trim()){$('m2Err').textContent='至少寫下第三層的 15 分鐘動作，再存。';$('m2Act').focus();break}$('m2Err').textContent='';
      M.log.push({id:Date.now(),date:keyOf(new Date()),topic:d.topic,fact:d.fact,worries:d.worries.length,action:d.action,before:d.before,after:d.after,done:d.done,became:d.became});
      M.log=M.log.slice(-200);d.saved=true;save();renderLog();toast('已存下這次降噪。');break}
    case 'reset':M.draft=DEF();save();renderAll();$('m2Shot').innerHTML='';$('m2Topic').focus();toast('已開新的一張。');break;
    case 'copy':copyText(cardText(),'已複製，貼到筆記或訊息。');break;
    case 'img':makeImage();break;
    case 'print':document.documentElement.classList.add('printing-m2');window.print();setTimeout(()=>document.documentElement.classList.remove('printing-m2'),500);break;
    case 'toFive':{if(!d.action.trim()){$('m2Err').textContent='先寫下第三層的動作，再放進五分鐘整理。';break}$('m2Err').textContent='';
      try{sessionStorage.setItem('ros-handoff',d.action.trim())}catch(e){}location.href='five-minute.html';break}
    case 'clearLog':b.hidden=true;b.insertAdjacentHTML('afterend','<span id="m2Ask"><button class="button sm" type="button" data-m2="clearGo">確定清除全部紀錄，無法復原</button> <button class="buttonalt sm" type="button" data-m2="clearNo">先不要</button></span>');break;
    case 'clearGo':M.log=[];save();renderLog();break;
    case 'clearNo':renderLog();break;
  }
}
$('m2').addEventListener('click',e=>{const b=e.target.closest('[data-m2]');if(b)act(b.dataset.m2,b)});
$('m2').addEventListener('input',e=>{
  const id=e.target.id,d=D();
  if(id==='m2Topic'){d.topic=e.target.value;renderCard()}
  else if(id==='m2Fact'){d.fact=e.target.value;renderLint();renderProg();renderCard()}
  else if(id==='m2Act'){d.action=e.target.value;$('m2Err').textContent='';renderActLint();renderProg();renderCard()}
  else if(id==='m2B'){d.before=+e.target.value;$('m2BV').textContent=d.before;renderCard()}
  else if(id==='m2A'){d.after=+e.target.value;$('m2AV').textContent=d.after;renderCard()}
  else if(id==='m2Became'){d.became=e.target.value;renderCard()}
  else if(id==='m2NoW'){d.noW=e.target.checked;renderProg();renderCard()}
  else if(id==='m2Done'){d.done=e.target.checked;renderProg();renderCard()}
  else return;
  save();
});
$('m2').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='m2W'){e.preventDefault();act('addW')}});
if(D().running&&Date.now()>=D().end){D().running=false;D().left=0}
renderAll();
})();
