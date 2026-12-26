const U={"copy": "Copy my answers", "print": "Print or save as PDF", "clear": "Clear", "done": "Copied.", "none": "Nothing written yet.", "sure": "Clear this page?", "off": "This browser can’t save here. Copy before you leave.", "low": "Start this week with: ", "tie": ", ", "lo": "Do the 15-minute version today and stop when time is up.", "mid": "Warm up with the 15-minute version, then go on if you have energy left.", "hi": "Do the full version today.", "per": "Per month: ", "less": "costs less per month by ", "same": "Both cost the same per month.", "need": "Enter the price and months of use to see the result.", "sep": ": "},EN=true;
const F=document.getElementById('card'),K=(EN?'en-':'')+'card-'+F.dataset.k,$=i=>document.getElementById(i),msg=$('cmsg'),res=$('cres');
const E=[...F.querySelectorAll('[id^=f]')];
const get=e=>e.tagName==='FIELDSET'?(e.querySelector('input:checked')||{}).value||'':e.type==='checkbox'?(e.checked?'✓':''):e.value.trim();
const set=(e,v)=>{if(e.tagName==='FIELDSET')e.querySelectorAll('input').forEach(r=>r.checked=r.value===v);else if(e.type==='checkbox')e.checked=!!v;else e.value=v||''};
const name=e=>e.tagName==='FIELDSET'?e.querySelector('legend').textContent:[...e.parentNode.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('');
const money=n=>n.toLocaleString(EN?'en-US':'zh-TW',{maximumFractionDigits:n<100?2:0});
function result(){const v=E.map(get),k=F.dataset.k;let t='';
 if(k==='four-areas'){const s=[...F.querySelectorAll('h2')].map((h,i)=>[h.textContent,v[i*3]]).filter(x=>x[1]!=='');if(s.length===4){const m=Math.min(...s.map(x=>+x[1]));t=U.low+s.filter(x=>+x[1]===m).map(x=>x[0]).join(U.tie)}}
 if(k==='low-battery'&&v[0])t=+v[0]<3?U.lo:+v[0]===3?U.mid:U.hi;
 if(k==='true-cost'){const o=[0,5].map(i=>{const[a,p,m,q,w]=v.slice(i,i+5);return p!==''&&+p>=0&&+m>0?[a||F.querySelectorAll('h2')[i/5].textContent,+p/+m+(+q||0)+(+w||0)]:null}),d=o.filter(Boolean);
  t=d.map(x=>x[0]+U.sep+U.per+money(x[1])).join('\n')||U.need;if(d.length===2){const x=o[0][1],y=o[1][1],z=Math.abs(x-y);t+='\n'+(z<.005?U.same:(x<y?o[0][0]:o[1][0])+' '+U.less+money(z))}}
 res.textContent=t;res.hidden=!t;return t}
function save(){try{localStorage.setItem(K,JSON.stringify(E.map(get)))}catch(e){msg.textContent=U.off}result()}
try{const d=JSON.parse(localStorage.getItem(K)||'[]');E.forEach((e,i)=>set(e,d[i]))}catch(e){}
F.addEventListener('input',save);F.addEventListener('submit',e=>e.preventDefault());result();
function text(){let o=[document.querySelector('h1').textContent],any=false;for(const n of F.querySelectorAll('h2,[id^=f]')){if(n.tagName==='H2')o.push('\n'+n.textContent);else{const v=get(n);if(v){any=true;o.push(name(n)+(/[?？]$/.test(name(n))?' ':U.sep)+v)}}}const r=result();if(r&&any)o.push('\n'+r);return any?o.join('\n'):''}
$('ccopy').onclick=async()=>{const t=text();if(!t){msg.textContent=U.none;return}try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}msg.textContent=U.done};
$('cprint').onclick=()=>print();
$('cclear').onclick=()=>{if(confirm(U.sure)){E.forEach(e=>set(e,''));try{localStorage.removeItem(K)}catch(e){}msg.textContent='';result()}};
