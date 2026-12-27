(() => {
  const $ = id => document.getElementById(id), form = $('rcForm'), { S, T } = JSON.parse($('rcData').textContent), all = (r, s) => [...r.querySelectorAll(s)];
  let s = null, ai = 'ChatGPT';
  const press = (box, b) => all(box, 'button').forEach(x => x.setAttribute('aria-pressed', x === b)), bare = t => t.replace(/[？?]$/, ''), fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]), say = t => { $('rcMsg').textContent = t; };
  const move = el => el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const pick = id => {
    const n = S.find(x => x.id === id); if (!n) return; if (s && s !== n) $('rcX').value = ''; s = n;
    press($('rcQ'), $('rcQ').querySelector(`[data-id="${id}"]`)); all(document, '[data-case]').forEach(c => { c.hidden = c.id !== 'rc-' + id; });
    $('rcXl').textContent = s.x; $('rcX').placeholder = s.ph; form.hidden = false; $('rcOut').hidden = true; try { history.replaceState(null, '', '#' + id); } catch (e) {} move($('rc-' + id));
  };
  const text = keep => {
    const g = keep ? T.slot : $('rcG').value.trim(), x = keep ? T.lb + bare(s.x) + T.rb : $('rcX').value.trim(), k = $('rcK').value.trim();
    return [T.want + g, x && (keep ? x : bare(s.x) + T.colon + '\n' + x), k && T.keep + k, T.order + s.d.map((t, i) => `${i + 1}. ${t}`).join('\n'), T.check + s.chk.map(t => '- ' + t).join('\n')].filter(Boolean).join('\n\n');
  };
  const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); say(m); } catch (e) { $('rcText').value = t; $('rcText').focus(); $('rcText').select(); say(T.manual); } };
  $('rcQ').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); };
  $('rcAi').onclick = e => { const b = e.target.closest('button'); if (b) { ai = b.textContent; press($('rcAi'), b); } };
  form.onsubmit = e => {
    e.preventDefault(); $('rcG').setCustomValidity($('rcG').value.trim() ? '' : T.need); if (!form.reportValidity()) return;
    $('rcText').value = text(); say(''); $('rcWhere').textContent = fill(T[s.id] || T.back, { n: ai === T.other ? T.yours : ai });
    $('rcChk').replaceChildren(...s.chk.map(t => { const l = document.createElement('li'), a = document.createElement('label'), i = Object.assign(document.createElement('input'), { type: 'checkbox' }); a.append(i, t); l.append(a); return l; }));
    $('rcNo').textContent = s.no; $('rcOut').hidden = false; move($('rcT')); $('rcT').focus({ preventScroll: true });
  };
  $('rcG').oninput = () => $('rcG').setCustomValidity('');
  $('rcCopy').onclick = () => copy($('rcText').value, T.ok); $('rcNoCopy').onclick = () => copy($('rcNo').textContent, T.ok2);
  $('rcSave').onclick = () => {
    const w = T.where[ai], t = [T.t1 + s.q, '', T.t2, w ? fill(T.t3, { ai, w }) : T.t4, '', '----------', text(1), '----------', '', T.t5, s.no, '', T.t6, ''].join('\r\n').replace(/\r?\n/g, '\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/plain;charset=utf-8' })), download: T.file }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
    say(w ? fill(T.s1, { ai, w }) : T.s2);
  };
  if (location.hash.length > 1) pick(location.hash.slice(1));
})();
