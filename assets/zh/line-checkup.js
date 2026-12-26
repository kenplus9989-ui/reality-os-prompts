const IND={beauty:{n:'美業',aov:1200},food:{n:'餐飲',aov:350},edu:{n:'補習／課程',aov:3000},clinic:{n:'診所',aov:800},studio:{n:'工作室',aov:5000},retail:{n:'零售',aov:900},stay:{n:'民宿',aov:3500},other:{n:'服務業',aov:1000}};
const qs=[...document.querySelectorAll('.opts')];
function answered(){return 1+qs.filter(o=>o.querySelector('input:checked')).length}
function upd(){const a=Math.min(answered()+(document.getElementById('aov').value?1:0),10);document.getElementById('bar').style.width=a*10+'%';document.getElementById('pct').textContent=a+' / 10'}
document.getElementById('qf').addEventListener('change',e=>{if(e.target.value==='none'&&e.target.checked)document.querySelectorAll('[name=feat]').forEach(x=>{if(x.value!=='none')x.checked=false});else if(e.target.name==='feat')document.querySelector('[name=feat][value=none]').checked=false;upd()});
document.getElementById('aov').addEventListener('input',upd);
const v=(n,d)=>{const x=document.querySelector(`[name=${n}]:checked`);return x?+x.value:d};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
document.getElementById('go').onclick=()=>{
 const ind=document.getElementById('ind').value,I=IND[ind];
 const msgs=v('msgs',20),rep=v('rep',.4),resp=v('resp',1),after=v('after',2),book=v('book',2),lost=v('lost',1),bc=v('bc',2);
 const feat=[...document.querySelectorAll('[name=feat]:checked')].map(x=>x.value);
 const has=f=>feat.includes(f);
 const aov=+document.getElementById('aov').value||I.aov;
 let s=100; s-=resp*7; s-=after*5; s-=book*6; s-=Math.min(lost,8)*2.5; s-=bc*3;
 ['welcome','auto','menu','hours','tags'].forEach(f=>{if(!has(f))s-=6}); s-=rep>.5?6:0;
 s=Math.round(20+Math.max(0,s)*0.8);
 const hours=Math.round(msgs*rep*1.5*30/60), save=Math.round(hours*.7), lostRev=Math.round(lost*aov);
 const grade=s>=80?['健康','基本功做得不錯，下一步是用分眾與推播把老客人叫回來。']:s>=55?['有不少可以省的時間','幾個設定就能明顯減少重複回覆與漏單。']:['正在流失時間與客人','你很可能每天在回同樣的問題，也有客人因為等不到回覆而離開。'];
 const ring=document.getElementById('ring');ring.textContent=s;ring.style.background=`conic-gradient(${s>=80?'#1E8E5A':s>=55?'#FFC257':'#FF5A00'} ${s*3.6}deg,#444 0)`;
 document.getElementById('grade').textContent=grade[0];document.getElementById('gradeTxt').textContent=grade[1];
 document.getElementById('kHours').textContent=hours;document.getElementById('kSave').textContent=save;document.getElementById('kLost').textContent='NT$'+lostRev.toLocaleString();
 const F=[];
 if(!has('auto'))F.push(['設定 5 個關鍵字自動回應',`後台 → 自動回應訊息 → 新增。先做這 5 個：「價格」「營業時間」「地址」「預約」「停車」。範例：\n關鍵字：價格\n回覆：謝謝詢問！${I.n==='美業'?'剪髮 NT$___ 起、染髮 NT$___ 起，':'價目表在這裡：___，'}想預約請點下方選單「立即預約」😊`]);
 if(!has('hours'))F.push(['開啟非營業時間自動回覆','後台 → 回應設定 → 回應時間。下班後自動回：「謝謝你的訊息！目前是休息時間，我們會在明天 __:__ 後依序回覆。急事請先看選單的常見問題。」客人不會以為被已讀不回，你也能安心休息。']);
 if(!has('menu'))F.push(['做一個 6 格圖文選單','後台 → 圖文選單 → 建立。6 格建議：①價目表 ②立即預約 ③常見問題 ④交通位置 ⑤最新優惠 ⑥找真人。圖片可用 Canva 的「LINE 圖文選單」範本，10 分鐘完成。']);
 if(book>=2)F.push(['把預約集中到一個表單','用 Google 表單做「姓名／電話／想預約的服務／希望時段」，連結放進圖文選單的「立即預約」。所有預約都在同一張試算表，不用翻聊天紀錄。']);
 if(!has('welcome'))F.push(['改寫加好友歡迎訊息','後台 → 加入好友的歡迎訊息。三句就好：「歡迎！我是___。1. 點選單看價目與預約 2. 想直接問可以打字，營業時間內 1 小時內回覆 3. 第一次預約輸入「新朋友」享___。」']);
 if(!has('tags'))F.push(['幫好友貼標籤','每次預約完，在聊天室幫客人貼「新客」「回頭客」「想要___」標籤。之後推播只發給對的人，封鎖率會下降。']);
 if(bc>=2)F.push(['排一個月一次的推播','每月固定一天發：本月可預約時段＋一個實用小知識＋一個限時優惠。不要每週轟炸，一個月一次、有用，就不容易被封鎖。']);
 document.getElementById('fixes').innerHTML=F.slice(0,3).map(([t,d])=>`<div class="fix"><div class="t">${esc(t)}</div><pre>${esc(d)}</pre></div>`).join('')||'<div class="fix"><div class="t">基本設定都有了</div><pre>下一步：檢查每則自動回覆是否還正確、每月看一次「哪個選單最多人點」，把熱門問題做成選單第一格。</pre></div>';
  if(document.getElementById('buyP4')){document.getElementById('buyP4').href='https://aybrn3-sw.myshopify.com/cart/72626704973962:1';
document.getElementById('buyB1').dataset.line=(`我想預約：小店 LINE AI 客服導入（健檢分數 ${s}，行業：${I.n}）`);}
 
 document.getElementById('quiz').style.display='none';const R=document.getElementById('result');R.style.display='block';R.scrollIntoView({behavior:'smooth'});
};


(()=>{const F=document.getElementById('feeF'),P=document.getElementById('feeP'),O=document.getElementById('feeOut'),n=x=>Math.max(0,Math.floor(+x.value||0)),m=x=>'NT$'+Math.round(x).toLocaleString('en-US');
const high=q=>{const a=Math.max(0,q-6000);return 1400+Math.min(a,50000)*.2+Math.max(0,a-50000)*.15};
const plan=q=>q<=200?['輕用量',0]:q<=3000?['中用量',1000]:['高用量',high(q)];
const calc=()=>{const f=n(F),p=n(P),q=f*p;if(!q){O.innerHTML='';return}
 const [a,c]=plan(q),t=[];
 if(q>3000&&Math.floor(3000/f)>=1){t.push(`每月推播減到 ${Math.floor(3000/f)} 次，就能用中用量，每月省 ${m(c-1000)}。`)}
 if(q>3000){t.push(`或只傳給相關的人：每次控制在 ${Math.floor(3000/p).toLocaleString('en-US')} 人內，一樣用中用量就夠。`)}
 else if(q>200&&Math.floor(200/p)>=1)t.push(`如果每次只傳給最相關的 ${Math.floor(200/p)} 人，免費方案就夠用。`);
 if(!t.length)t.push('目前的用量不需要付月費。');
 O.innerHTML=`<div class="kpis"><div class="kpi"><div class="v">${q.toLocaleString('en-US')}</div><div class="l">每月則數</div></div><div class="kpi"><div class="v">${a}</div><div class="l">建議方案</div></div><div class="kpi"><div class="v">${m(c)}</div><div class="l">每月費用（未稅）</div></div></div><p>${t.join('<br>')}</p>`};
[F,P].forEach(x=>x.addEventListener('input',calc))})();
