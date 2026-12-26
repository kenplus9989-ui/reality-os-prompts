
(() => {
  const f = document.getElementById('lampForm'); if (!f) return;
  const $ = id => document.getElementById(id), T = [...f.querySelectorAll('textarea')], msg = t => { $('lampMsg').textContent = t; };
  const lit = () => { let n = 0; for (const t of T.slice(1, 4)) { const on = !!t.value.trim(); n += on; $('lamp' + t.name).classList.toggle('on', on); } $('lampSay').textContent = ['三盞燈都還沒點。', '點了一盞。', '點了兩盞。', '三盞燈都亮了。'][n]; };
  f.addEventListener('input', lit);
  f.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const t = $("lt" + b.dataset.t); if (t.value.trim() && !t.value.includes('——')) t.value = t.value.trim() + '\n' + b.dataset.v; else t.value = b.dataset.v; lit(); t.focus(); });
  const wrap = (c, s, w) => { const o = []; for (const p of s.split('\n')) { let l = ''; for (const ch of p) { if (l && c.measureText(l + ch).width > w) { if (/[，。！？；：、」』）]/.test(ch)) { o.push(l + ch); l = ''; continue; } o.push(l); l = ''; } l += ch; } if (l || !p) o.push(l); } return o; };
  $('lampSave').addEventListener('click', async () => {
    const rows = T.filter(t => t.value.trim()); if (!rows.length) return msg('先寫一句，再存成圖片。');
    await document.fonts.ready; const c = document.createElement('canvas'), x = c.getContext('2d'), F = '"Noto Sans TC","Microsoft JhengHei",sans-serif';
    const body = `34px ${F}`; x.font = body; const L = rows.map(t => [t.dataset.k, wrap(x, t.value.trim(), 880)]);
    c.width = 1080; c.height = Math.max(1080, 330 + L.reduce((a, [, l]) => a + 110 + l.length * 54, 0) + 60);
    x.fillStyle = '#FFF6EB'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#1f1f1f'; x.font = `700 58px "Noto Serif TC",${F}`; x.fillText('三盞燈禱告卡', 90, 150);
    x.font = `28px ${F}`; x.fillStyle = '#6b5a48'; x.fillText(new Date().toLocaleDateString('zh-TW'), 90, 205); let y = 290;
    for (const [k, l] of L) { x.font = `700 32px ${F}`; x.fillStyle = '#B34700'; x.fillText(k, 90, y); y += 58; x.font = body; x.fillStyle = '#1f1f1f'; for (const s of l) { x.fillText(s, 90, y); y += 54; } y += 52; }
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = '我的三盞燈禱告卡.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); msg('存好了。圖片裡有你寫的內容，傳給別人前先看一下。'); }, 'image/png');
  });
  $('lampClear').addEventListener('click', () => { if (!T.some(t => t.value.trim()) || confirm('要清掉剛剛寫的嗎？')) { f.reset(); lit(); msg('清掉了。'); } });
  $('lampShare').addEventListener('click', async () => { const url = location.origin + location.pathname; try { if (navigator.share) await navigator.share({ title: '無力時的三盞燈禱告卡', url }); else { await navigator.clipboard.writeText(url); msg('空白卡的網址複製好了。你寫的內容不會傳出去。'); } } catch (e) { if (e.name !== 'AbortError') msg('複製不了，請直接複製上面的網址。'); } });
  lit();
})();
