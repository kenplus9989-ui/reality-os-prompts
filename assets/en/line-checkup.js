const IND={beauty:{n:'beauty',aov:1200},food:{n:'food',aov:350},edu:{n:'lessons',aov:3000},clinic:{n:'clinic',aov:800},studio:{n:'studio',aov:5000},retail:{n:'retail',aov:900},stay:{n:'guesthouse',aov:3500},other:{n:'services',aov:1000}};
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
 const grade=s>=80?['Healthy','The basics are good. Next, bring regulars back with segments and broadcasts.']:s>=55?['Plenty of time to save','A few settings would clearly cut repeat replies and missed orders.']:['Losing time and customers','You are probably answering the same questions every day, and some customers leave while waiting.'];
 const ring=document.getElementById('ring');ring.textContent=s;ring.style.background=`conic-gradient(${s>=80?'#1E8E5A':s>=55?'#FFC257':'#FF5A00'} ${s*3.6}deg,#444 0)`;
 document.getElementById('grade').textContent=grade[0];document.getElementById('gradeTxt').textContent=grade[1];
 document.getElementById('kHours').textContent=hours;document.getElementById('kSave').textContent=save;document.getElementById('kLost').textContent='NT$'+lostRev.toLocaleString();
 const F=[];
 if(!has('auto'))F.push(['Set 5 keyword auto-replies',`Admin page → Auto-reply messages → Add. Start with these 5: “price”, “hours”, “address”, “booking”, “parking”. Example: \nKeyword: price\nReply: Thanks for asking! ${I.n==='beauty'?'Haircut from NT$___, color from NT$___, ':'Price list here: ___, '}To book, tap “Book now” in the menu below 😊`]);
 if(!has('hours'))F.push(['Turn on out-of-hours auto-reply','Admin page → Response settings → Response hours. After closing, reply: “Thanks for your message! We’re closed now and will answer in order after __:__ tomorrow. If it’s urgent, please see the FAQ in the menu.” Customers won’t feel ignored, and you can rest.']);
 if(!has('menu'))F.push(['Make a 6-box rich menu','Admin page → Rich menus → Create. Suggested 6: ① price list ② book now ③ FAQ ④ how to get here ⑤ latest offers ⑥ talk to a person. Canva’s LINE rich menu templates take about 10 minutes.']);
 if(book>=2)F.push(['Bring all bookings into one form','Make a Google Form with name / phone / service / preferred time, and link it to “Book now” in the rich menu. Every booking lands in one sheet, so you don’t search through chats.']);
 if(!has('welcome'))F.push(['Rewrite your welcome message','Admin page → Greeting message. Three lines are enough: “Welcome! I’m ___. 1. Tap the menu for prices and booking 2. Type to ask directly, and we reply within 1 hour during opening hours 3. Booking for the first time? Type NEW to get ___.”']);
 if(!has('tags'))F.push(['Tag your friends','After each booking, tag the customer “new”, “returning” or “wants ___”. Send broadcasts only to the right people and fewer will block you.']);
 if(bc>=2)F.push(['Plan one broadcast a month','Send it on a fixed day: open times this month + one useful tip + one limited offer. Don’t bombard people weekly. Once a month and useful is less likely to be blocked.']);
 document.getElementById('fixes').innerHTML=F.slice(0,3).map(([t,d])=>`<div class="fix"><div class="t">${esc(t)}</div><pre>${esc(d)}</pre></div>`).join('')||'<div class="fix"><div class="t">All the basics are set</div><pre>Next: check that every auto-reply is still correct, look once a month at which menu box gets the most taps, and put the top question in the first box.</pre></div>';
  if(document.getElementById('buyP4')){document.getElementById('buyP4').href='https://aybrn3-sw.myshopify.com/cart/72626704973962:1';
document.getElementById('buyB1').dataset.line=(`I’d like to book: LINE AI support setup for a small shop (score ${s}, trade: ${I.n})`);}
 
 document.getElementById('quiz').style.display='none';const R=document.getElementById('result');R.style.display='block';R.scrollIntoView({behavior:'smooth'});
};


(()=>{const F=document.getElementById('feeF'),P=document.getElementById('feeP'),O=document.getElementById('feeOut'),n=x=>Math.max(0,Math.floor(+x.value||0)),m=x=>'NT$'+Math.round(x).toLocaleString('en-US');
const high=q=>{const a=Math.max(0,q-6000);return 1400+Math.min(a,50000)*.2+Math.max(0,a-50000)*.15};
const plan=q=>q<=200?['Light',0]:q<=3000?['Medium',1000]:['High',high(q)];
const calc=()=>{const f=n(F),p=n(P),q=f*p;if(!q){O.innerHTML='';return}
 const [a,c]=plan(q),t=[];
 if(q>3000&&Math.floor(3000/f)>=1){t.push(`Cut broadcasts to ${Math.floor(3000/f)} a month and Medium is enough, saving ${m(c-1000)}.`)}
 if(q>3000){t.push(` Or send only to the people it concerns: keep each one within ${Math.floor(3000/p).toLocaleString('en-US')} people and Medium is still enough.`)}
 else if(q>200&&Math.floor(200/p)>=1)t.push(`If you send each one to the ${Math.floor(200/p)} most relevant people, the free plan is enough.`);
 if(!t.length)t.push('Your current use needs no monthly fee.');
 O.innerHTML=`<div class="kpis"><div class="kpi"><div class="v">${q.toLocaleString('en-US')}</div><div class="l">Messages per month</div></div><div class="kpi"><div class="v">${a}</div><div class="l">Suggested plan</div></div><div class="kpi"><div class="v">${m(c)}</div><div class="l">Monthly fee (before tax)</div></div></div><p>${t.join('<br>')}</p>`};
[F,P].forEach(x=>x.addEventListener('input',calc))})();
