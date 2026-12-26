
(() => {
  const f = document.getElementById('lampForm'); if (!f) return;
  const $ = id => document.getElementById(id), T = [...f.querySelectorAll('textarea')], msg = t => { $('lampMsg').textContent = t; };
  const lit = () => { let n = 0; for (const t of T.slice(1, 4)) { const on = !!t.value.trim(); n += on; $('lamp' + t.name).classList.toggle('on', on); } $('lampSay').textContent = ['No lamp is lit yet.', 'One lamp is lit.', 'Two lamps are lit.', 'All three lamps are lit.'][n]; };
  f.addEventListener('input', lit);
  f.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const t = $("lt" + b.dataset.t); if (t.value.trim() && !t.value.includes('——')) t.value = t.value.trim() + '\n' + b.dataset.v; else t.value = b.dataset.v; lit(); t.focus(); });
  const wrap = (c, s, w) => { const o = []; for (const p of s.split('\n')) { let l = ''; for (const ch of p.split(/(?<=\s)/)) { if (l && c.measureText(l + ch).width > w) { if (/[, .; : , ””)]/.test(ch)) { o.push(l + ch); l = ''; continue; } o.push(l); l = ''; } l += ch; } if (l || !p) o.push(l); } return o; };
  $('lampSave').addEventListener('click', async () => {
    const rows = T.filter(t => t.value.trim()); if (!rows.length) return msg('Write one sentence first, then save it as an image.');
    await document.fonts.ready; const c = document.createElement('canvas'), x = c.getContext('2d'), F = '"Segoe UI",Arial,"Microsoft JhengHei",sans-serif';
    const body = `34px ${F}`; x.font = body; const L = rows.map(t => [t.dataset.k, wrap(x, t.value.trim(), 880)]);
    c.width = 1080; c.height = Math.max(1080, 330 + L.reduce((a, [, l]) => a + 110 + l.length * 54, 0) + 60);
    x.fillStyle = '#FFF6EB'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#1f1f1f'; x.font = `700 58px Georgia,${F}`; x.fillText('Three Lamps Prayer Card', 90, 150);
    x.font = `28px ${F}`; x.fillStyle = '#6b5a48'; x.fillText(new Date().toLocaleDateString('en-US'), 90, 205); let y = 290;
    for (const [k, l] of L) { x.font = `700 32px ${F}`; x.fillStyle = '#B34700'; x.fillText(k, 90, y); y += 58; x.font = body; x.fillStyle = '#1f1f1f'; for (const s of l) { x.fillText(s, 90, y); y += 54; } y += 52; }
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-three-lamps-prayer-card.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); msg('Saved. The image contains what you wrote, so look at it before you send it to anyone.'); }, 'image/png');
  });
  $('lampClear').addEventListener('click', () => { if (!T.some(t => t.value.trim()) || confirm('Clear what you just wrote?')) { f.reset(); lit(); msg('Cleared.'); } });
  $('lampShare').addEventListener('click', async () => { const url = location.origin + location.pathname; try { if (navigator.share) await navigator.share({ title: 'Three Lamps: a prayer card for when you have no strength', url }); else { await navigator.clipboard.writeText(url); msg('The blank card’s link is copied. What you wrote is not sent.'); } } catch (e) { if (e.name !== 'AbortError') msg('Couldn’t copy. Please copy the address above.'); } });
  lit();
})();
