
(() => {
  const $ = s => document.querySelector(s), form = $('#ckForm'); if (!form) return;
  const KEY = 'en-kp-checkup-v1', esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const Q = [
    ['pos', 'Positioning', 'When someone sees any of your accounts, do they know what you do?', ['Every platform says something different', 'Roughly the same, but people have to ask', 'It’s clear at a glance who I help and what I solve'], 'If people can’t tell what you do, your content and products are hard to connect to it.', 'Write one sentence: “I help __ solve __, and they end up with __.” Put it on the account you use most.', ['Entry Point Check', '04-cut.html']],
    ['who', 'Customers', 'Can you name the kind of person you most want to serve?', ['Anyone', 'A rough group', 'I can state who they are, their situation and when they need me'], 'When you speak to everyone, the people who need you most don’t recognize themselves.', 'Think of one person who really asked you. Write who they are, what they were stuck on and why they came to you.', ['Problem map', 'https://kenplus.tw/problems/']],
    ['offer', 'Products and prices', 'Someone asks “What do you offer, and how much?” What do you say?', ['I work it out each time', 'A rough price, contents vary', 'Fixed offers, prices and contents'], 'People want to buy but must wait for you to decide what you sell.', 'Choose what you do most often and write: what is delivered, how many days, how much, what’s not included.', ['Three-Tier Pricing', '05-price.html']],
    ['content', 'Content', 'Is your content connected to what you sell?', ['I post whatever comes to mind', 'Some of it is', 'Every post answers a customer’s question'], 'People read your content, but it doesn’t lead them to your products.', 'Pick one question a customer has asked, write a post about it and end with a single next step.', ['One Draft, Many Platforms', '02-remix.html']],
    ['path', 'Next step', 'After your content, do people know what to do next?', ['Nothing in particular', 'Several links', 'Every place leads to the same next step'], 'Interested people can’t find the way in, so they leave.', 'Use the same link on all your accounts, and say clearly what people get when they tap it.', ['One Draft, Many Platforms', '02-remix.html']],
    ['lead', 'Customer records', 'Can you find everyone who has asked you about your work?', ['Scattered across chats', 'Recorded, but incomplete', 'One table showing where each person stands'], 'People who asked are closest to buying. Without records you can only keep looking for new ones.', 'Start a table with five columns: name, where from, what they want, which stage, next contact date. Fill in the latest five people first.', ['LINE check for small shops', 'line-checkup.html']],
    ['work', 'Delivery', 'What do you do once you get an order?', ['Start from scratch each time', 'I have a usual order, not written down', 'Fixed steps, templates and a checklist'], 'Starting over each time makes more orders more tiring, and hard to hand to AI or other people.', 'Write down the steps of your last delivery in order and circle the ones that are always the same.', ['AI Work Split', '03-split.html']],
    ['back', 'Repeat business and numbers', 'After you finish, do you contact customers again and look at the numbers?', ['It ends when the job ends', 'Sometimes', 'Regular follow-up, weekly look at income and sources'], 'If contact stops there, you start from zero finding customers every month.', 'Pick a customer from more than 30 days ago and ask: “How is that working for you now?”', ['Three-Tier Pricing', '05-price.html']],
  ];
  const AREA = { pos: 'system', who: 'system', offer: 'me', content: 'works', path: 'works', lead: 'biz', work: 'team', back: 'me' };
  $('#ckQ').innerHTML = Q.map((q, i) => `<fieldset><legend><span>${i + 1}</span>${q[2]}</legend>${q[3].map((t, v) => `<label><input type="radio" name="${q[0]}" value="${v}"><span>${t}</span></label>`).join('')}</fieldset>`).join('');
  const read = () => Q.map(q => { const x = form.querySelector(`[name=${q[0]}]:checked`); return x ? +x.value : null; });
  const bar = () => { $('#ckBar').textContent = `Answered ${read().filter(x => x !== null).length}/8`; };
  const level = n => n <= 5 ? 'Parts not connected yet' : n <= 10 ? 'A base is there, with gaps between' : n <= 13 ? 'Taking shape, a few spots to fill' : 'Well connected. Time to start saving hours';
  const show = (a, focus) => {
    const sum = a.reduce((x, y) => x + y, 0), weak = Q.map((q, i) => ({ q, v: a[i], i })).filter(x => x.v < 2).sort((x, y) => x.v - y.v || x.i - y.i).slice(0, 2);
    const names = weak.map(x => x.q[1]);
    const msg = `I finished the One-Person Business Check: ${sum}/16${names.length ? `. Fix first: “${names.join('” and “')}”` : ''}.\nMy situation now: `;
    const o = $('#ckOut');
    o.innerHTML = `<h2>${sum}/16, ${level(sum)}</h2><ul class="ckmap">${Q.map((q, i) => `<li><span>${q[1]}</span><i class="v${a[i]}" aria-hidden="true"><b></b><b></b></i><small>${['Not yet', 'Halfway', 'In place'][a[i]]}</small></li>`).join('')}</ul>`
      + (weak.length ? `<h2>Fix ${weak.length === 2 ? 'these two places' : 'this one place'} first</h2>${weak.map((x, n) => `<div class="ckfix"><h3>${n + 1}. ${x.q[1]}</h3><p>${x.q[4]}</p><p><b>Do this today: </b>${x.q[5]}</p><a class="textlink" href="${x.q[6][1]}">Free tool: ${x.q[6][0]}</a></div>`).join('')}` : '<h2>All eight are in place</h2><p>Next, look at numbers: which step takes most of your time, and which source brings most customers. Start there.</p><p><a class="textlink" href="03-split.html">Free tool: AI Work Split</a></p>')
      + `<div class="cknext"><h2>Still stuck after trying?</h2><p>Send your result on LINE. I’ll read it and tell you which one to do first.</p><div class="crow"><a class="button" href="https://lin.ee/WicJl7c" target="_blank" rel="noopener noreferrer" data-line="${esc(msg)}">Send my result on LINE</a><a class="buttonalt" href="https://kenplus.tw/work/">See finished samples</a><button class="buttonalt" type="button" id="ckAgain">Check again</button></div></div>`;
    o.hidden = false; form.hidden = true; if (focus) { o.focus({ preventScroll: true }); o.scrollIntoView({ block: 'start' }); }
    $('#ckAgain').onclick = () => { form.reset(); try { localStorage.removeItem(KEY); } catch (e) {} o.hidden = true; form.hidden = false; bar(); form.scrollIntoView({ block: 'start' }); };
  };
  form.addEventListener('change', () => { bar(); $('#ckMsg').textContent = ''; });
  form.addEventListener('submit', e => { e.preventDefault(); const a = read(), miss = a.indexOf(null);
    if (miss >= 0) { $('#ckMsg').textContent = `Question ${miss + 1} has no answer yet.`; form.querySelector(`[name=${Q[miss][0]}]`).focus(); return; }
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} show(a, true); });
  try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a) && a.length === 8 && a.every(x => [0, 1, 2].includes(x))) show(a); } catch (e) {}
})();
