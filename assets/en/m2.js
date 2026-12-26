
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hhmm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const FULL=900000,C=2*Math.PI*54,STORE='en-m2-v1';
const DEF=()=>({topic:'',fact:'',worries:[],noW:false,action:'',before:5,after:5,start:'',end:0,running:false,left:FULL,done:false,became:'',saved:false});
let M={draft:DEF(),log:[]};
try{const s=JSON.parse(localStorage.getItem(STORE)||'null');if(s){M.log=Array.isArray(s.log)?s.log:[];M.draft=Object.assign(DEF(),s.draft||{})}}catch(e){}
const D=()=>M.draft;
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(M))}catch(e){}};
const toast=t=>{$('m2Msg').textContent=t;clearTimeout(toast.h);toast.h=setTimeout(()=>{$('m2Msg').textContent=''},4000)};
$('m2Ring').setAttribute('stroke-dasharray',C);


const MOOD=['doomed','finished','terrible','awful','horrible','falling apart','always','constantly','forever','never','disaster','failure','hopeless','absolutely','definitely','impossible','super','crazy'];
const WORRY=/\b[Ww]hat if|\b[Ii]f\b|\bmight\b|\b[Tt]hey(’|’)ll|\b[Mm]aybe\b|\bperhaps\b|afraid/;
const NUM=/\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|half)\b\s*(day|week|month|hour|minute|%|percent|item|page|email|time|people)/;
const VAGUE=[['think about','list 3 options and circle 1'],['deal with','send it, cut it to 5 items, or paste the first version'],['prepare','finish the first outline'],['research','find 3 sources and paste the links'],['organize','merge 20 notes into 1 page']];
const sentences=t=>t.split(/[\n.!?]/).map(s=>s.trim()).filter(Boolean);

function renderLint(){
  const f=D().fact,box=$('m2Lint');if(!f.trim()){box.innerHTML='';return}
  const out=[];
  const hit=MOOD.filter(w=>new RegExp('\\b'+w+'\\b','i').test(f));
  if(hit.length)out.push(`<div>These are feeling words: ${hit.map(w=>`“${esc(w)}”`).join('')}. Try what a phone camera could film instead: a date, a number, how much is done.</div>`);
  const worr=sentences(f).filter(s=>WORRY.test(s));
  if(worr.length)out.push(`<div>${worr.length} sentence(s) sound like worries that haven’t happened. You can move them to layer 2. <button class="buttonalt sm" type="button" data-m2="moveW">Move them</button></div>`);
  if(!hit.length&&!worr.length)out.push(NUM.test(f)?`<div class="ok">This has a time or a number. A phone camera could film it.</div>`:`<div>Add a date or a number and it becomes more of a fact.</div>`);
  box.innerHTML=out.join('');
}
function renderWorries(){
  const w=D().worries;
  $('m2Chips').innerHTML=w.map((x,i)=>`<button type="button" data-m2="strike" data-i="${i}" aria-pressed="${!!x.x}">${esc(x.t)}</button>`).join('');
  const s=w.filter(x=>x.x);$('m2Side').hidden=!s.length;
  $('m2SideN').textContent=`Crossed out ${s.length} / ${w.length}`;
  $('m2SideL').innerHTML=s.map(x=>`<li>${esc(x.t)}</li>`).join('');
}
function renderActLint(){
  const a=D().action.trim(),box=$('m2ActLint');if(!a){box.innerHTML='';return}
  const out=[];
  VAGUE.forEach(([v,r])=>{if(a.toLowerCase().includes(v))out.push(`<div>“${v}” doesn’t show what you did. You could write: ${r}.</div>`)});
  if(/\b[Aa]ll\b|\b[Ee]very|\bwhole\b|\bentire\b/.test(a)||a.length>40)out.push(`<div>This may be too big for 15 minutes. Shrink it to a 5-minute version and do only the first part.</div>`);
  box.innerHTML=out.join('');
}
function renderProg(){
  const d=D(),l1=d.fact.trim().length>=4,l2=d.worries.length>0||d.noW,l3=d.action.trim().length>0,n=[l1,l2,l3].filter(Boolean).length;
  ['d1','d2','d3'].forEach((id,i)=>$(id).classList.toggle('on',[l1,l2,l3][i]));
  ['L1','L2','L3'].forEach((id,i)=>$(id).classList.toggle('on',[l1,l2,l3][i]));
  $('m2ProgT').textContent=`${n} / 3 layers done`;
  $('m2After').hidden=!(d.start||d.done);
}
function tick(){
  const d=D();if(d.running){d.left=Math.max(0,d.end-Date.now());if(d.left===0){d.running=false;save();try{navigator.vibrate&&navigator.vibrate(200)}catch(e){};$('m2TMsg').textContent='15 minutes are up. Look at where things stand and fill in the part below.';renderProg()}}
  const s=Math.ceil(d.left/1000);$('m2T').textContent=Math.floor(s/60)+':'+pad(s%60);
  $('m2Ring').style.strokeDashoffset=C*(1-d.left/FULL);
  $('m2TBtn').textContent=d.running?'Pause':(d.left<FULL&&d.left>0?'Continue':'Start 15 minutes');
  $('m2Start').textContent=d.start||'Not started yet';
}
setInterval(tick,250);

function delta(d){
  const x=d.before-d.after;
  if(!(d.start||d.done))return '';
  if(x>0)return `Anxiety went from ${d.before} to ${d.after} , down by ${x} .`;
  if(x===0)return `Anxiety stayed at ${d.after} . An honest result is still useful.`;
  return `Anxiety went from ${d.before} to ${d.after} . This may be bigger than you thought. Make it smaller and try once more.`;
}
function cardText(){
  const d=D(),w=d.worries;
  return ['Worry Sorter | '+keyOf(new Date()),
   'Messiest thing: '+(d.topic||'(blank)'),
   '1 Plain facts: '+(d.fact.trim()||'(blank)'),
   '2 Imagined, crossed out: '+(w.length?w.map(x=>(x.x?'✗ ':'· ')+x.t).join('; '):(d.noW?'Nothing imagined this time':'(blank)')),
   '3 The 15-minute move: '+(d.action.trim()||'(blank)')+(d.start?`(started ${d.start})`:''),
   (d.start||d.done)?`Result: ${d.done?'I did it':'not finished yet'}; anxiety ${d.before} → ${d.after}(0 to 10)`:'Result: not started',
   d.became?'Situation afterwards: '+d.became:'',
   '— Mango, AI-assisted one-person businesses'].filter(Boolean).join('\n');
}
function renderCard(){
  const d=D(),w=d.worries;$('m2CDate').textContent=keyOf(new Date());
  $('m2CBody').innerHTML=`
   <dt>Messiest thing</dt><dd class="big">${esc(d.topic||'(not filled in)')}</dd>
   <dt>1 Plain facts</dt><dd>${esc(d.fact.trim()||'(not filled in)')}</dd>
   <dt>2 Imagined, crossed out</dt><dd>${w.length?w.map(x=>`<span style="${x.x?'text-decoration:line-through;color:#666':''}">${esc(x.t)}</span>`).join(' '):(d.noW?'Nothing imagined this time':'(not filled in)')}</dd>
   <dt>3 The 15-minute move</dt><dd><b>${esc(d.action.trim()||'(not filled in)')}</b>${d.start?` Started ${d.start}`:''}</dd>
   ${(d.start||d.done)?`<dt>Result</dt><dd><div class="delta"><b class="num">${d.before} → ${d.after}</b><span>${esc(delta(d))}${d.done?' I did it.':''}</span></div></dd>`:''}
   ${d.became?`<dt>Now the situation is</dt><dd>${esc(d.became)}</dd>`:''}`;
}
function renderLog(){
  const L=M.log,n=L.length,dn=L.filter(x=>x.done).length;
  const avg=n?(L.reduce((a,x)=>a+(x.before-x.after),0)/n):0;
  $('m2Stats').innerHTML=`<div class="stat"><b>${n}</b><small>saved cards</small></div><div class="stat"><b>${dn}</b><small>moves done</small></div><div class="stat"><b>${n?(avg>0?'↓ ':avg<0?'↑ ':'')+Math.abs(avg).toFixed(1):'–'}</b><small>average change in anxiety</small></div>`;
  $('m2Log').innerHTML=L.slice(-7).reverse().map(x=>`<li><span class="d">${x.date.slice(5).replace('-','/')}</span><span>${esc(x.topic||x.action)} <span style="color:#666">anxiety ${x.before}→${x.after}${x.done?' ✓ done':''}</span></span></li>`).join('')||'<li><span class="hint">No records yet. Finish one and press “Save this one”.</span></li>';
  $('m2Clear').hidden=!n;if($('m2Ask'))$('m2Ask').remove();
}
function renderAll(){
  const d=D();
  $('m2Topic').value=d.topic;$('m2Fact').value=d.fact;$('m2Act').value=d.action;$('m2NoW').checked=d.noW;
  $('m2B').value=d.before;$('m2BV').textContent=d.before;$('m2A').value=d.after;$('m2AV').textContent=d.after;
  $('m2B').disabled=!!(d.start&&d.left<FULL);$('m2Done').checked=d.done;$('m2Became').value=d.became;
  renderLint();renderWorries();renderActLint();renderProg();renderCard();renderLog();tick();
}

async function copyText(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch(e){const b=$('m2Shot');b.innerHTML='<p class="hint">Can’t copy automatically here. Press and hold the text below to copy it.</p><textarea readonly id="m2Fb" style="min-height:160px;width:100%"></textarea>';$('m2Fb').value=t;$('m2Fb').select();toast('Please copy the text below by hand.')}}

function wrap(x,text,maxW,maxLines){const lines=[];let cur='';for(const ch of text.split(/(?<=\s)/)){const t=cur+ch;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=ch}else cur=t}if(cur)lines.push(cur);if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].replace(/.$/,'…')}return lines}
async function makeImage(){
  const d=D(),W=1080,H=1350;
  try{await Promise.all([document.fonts.load('900 64px Georgia',d.topic||'worries'),document.fonts.load('500 34px "Segoe UI",Arial',d.fact||'facts'),document.fonts.load('700 40px Inter','0123456789')])}catch(e){}
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#FFF6EB';x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.beginPath();x.roundRect(64,64,W-128,H-200,40);x.fill();
  x.fillStyle='#FF7A00';x.beginPath();x.roundRect(64,64,W-128,120,[40,40,0,0]);x.fill();
  x.fillStyle='#1F1F1F';x.font='700 36px Georgia,serif';x.fillText('Calm-down card',112,142);
  x.font='700 34px Inter,sans-serif';x.textAlign='right';x.fillText(keyOf(new Date()).replace(/-/g,'.'),W-112,142);x.textAlign='left';
  let y=268;
  x.fillStyle='#666';x.font='500 28px "Segoe UI",Arial,sans-serif';x.fillText('The messiest thing in your head today',112,y);
  x.fillStyle='#1F1F1F';x.font='900 56px Georgia,serif';y+=76;wrap(x,d.topic||'(blank)',W-224,2).forEach(l=>{x.fillText(l,112,y);y+=72});
  const blocks=[['1 Plain facts',d.fact.trim()||'(blank)'],['2 Imagined, crossed out',d.worries.length?d.worries.map(w=>(w.x?'✗ ':'· ')+w.t).join(' '):(d.noW?'Nothing imagined this time':'(blank)')],['3 The 15-minute move',(d.action.trim()||'(blank)')+(d.start?` (${d.start} started)`:'')]];
  y+=16;
  blocks.forEach(([k,v])=>{
    x.fillStyle='#FFF6EB';x.beginPath();x.roundRect(112,y,W-224,150,20);x.fill();
    x.fillStyle='#666';x.font='500 24px "Segoe UI",Arial,sans-serif';x.fillText(k,140,y+42);
    x.fillStyle='#1F1F1F';x.font='500 32px "Segoe UI",Arial,sans-serif';wrap(x,v,W-280,2).forEach((l,i)=>x.fillText(l,140,y+88+i*40));
    y+=174;
  });
  if(d.start||d.done){x.fillStyle='#1F1F1F';x.font='700 56px Inter,sans-serif';x.fillText(`${d.before} → ${d.after}`,112,y+56);x.font='500 28px "Segoe UI",Arial,sans-serif';x.fillStyle='#666';x.fillText('Anxiety level (0 to 10)'+(d.done?' ✓ I did it':''),330,y+52)}
  x.fillStyle='#666';x.font='500 26px "Segoe UI",Arial,sans-serif';x.fillText('Mango, AI-assisted one-person businesses',112,H-176);
  x.fillStyle='#FF7A00';x.fillRect(0,H-48,W,48);
  const url=c.toDataURL('image/png');
  $('m2Shot').innerHTML=`<img src="${url}" alt="Image of the calm-down card"><div class="row mt"><a class="button sm" href="${url}" download="calm-down-card-${keyOf(new Date())}.png">Download image</a></div><p class="hint">On a phone you can also press and hold the image and choose “Save”.</p>`;
  $('m2Shot').scrollIntoView({behavior:'smooth',block:'center'});
}

function act(a,b){
  const d=D();
  switch(a){
    case 'addW':{const i=$('m2W'),t=i.value.trim();if(!t)break;d.worries.push({t,x:false});i.value='';d.noW=false;$('m2NoW').checked=false;save();renderWorries();renderProg();renderCard();i.focus();break}
    case 'strike':{const w=d.worries[+b.dataset.i];w.x=!w.x;save();renderWorries();renderCard();break}
    case 'moveW':{const ss=sentences(d.fact),keep=ss.filter(s=>!WORRY.test(s)),mv=ss.filter(s=>WORRY.test(s));mv.forEach(t=>d.worries.push({t,x:false}));d.fact=keep.join('.');d.noW=false;save();renderAll();toast(`Moved ${mv.length} sentence(s) to layer 2.`);break}
    case 'tToggle':{if(!d.action.trim()){$('m2Err').textContent='Write 1 fifteen-minute move in layer 3 first.';$('m2Act').focus();break}$('m2Err').textContent='';
      if(d.running){d.left=Math.max(0,d.end-Date.now());d.running=false}else{if(d.left<=0)d.left=FULL;if(!d.start)d.start=hhmm(new Date());d.end=Date.now()+d.left;d.running=true;$('m2TMsg').textContent=''}
      save();renderProg();$('m2B').disabled=true;tick();break}
    case 'tReset':d.running=false;d.left=FULL;d.start='';$('m2TMsg').textContent='';$('m2B').disabled=false;save();renderProg();renderCard();tick();break;
    case 'save':{
      if(!d.action.trim()){$('m2Err').textContent='Write at least the 15-minute move in layer 3 before saving.';$('m2Act').focus();break}$('m2Err').textContent='';
      M.log.push({id:Date.now(),date:keyOf(new Date()),topic:d.topic,fact:d.fact,worries:d.worries.length,action:d.action,before:d.before,after:d.after,done:d.done,became:d.became});
      M.log=M.log.slice(-200);d.saved=true;save();renderLog();toast('Saved.');break}
    case 'reset':M.draft=DEF();save();renderAll();$('m2Shot').innerHTML='';$('m2Topic').focus();toast('Started a new one.');break;
    case 'copy':copyText(cardText(),'Copied. Paste it into notes or a message.');break;
    case 'img':makeImage();break;
    case 'print':document.documentElement.classList.add('printing-m2');window.print();setTimeout(()=>document.documentElement.classList.remove('printing-m2'),500);break;
    case 'toFive':{if(!d.action.trim()){$('m2Err').textContent='Write the move in layer 3 first, then put it into the 5-Minute Sort.';break}$('m2Err').textContent='';
      try{sessionStorage.setItem('en-ros-handoff',d.action.trim())}catch(e){}location.href='five-minute.html';break}
    case 'clearLog':b.hidden=true;b.insertAdjacentHTML('afterend','<span id="m2Ask"><button class="button sm" type="button" data-m2="clearGo">Yes, clear all records. This can’t be undone</button> <button class="buttonalt sm" type="button" data-m2="clearNo">Not now</button></span>');break;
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
