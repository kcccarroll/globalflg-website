// Support. The message opens in the agent's own email app, and nothing is sent from this page.
{
const all = [...document.querySelectorAll('#qa details')];
$('#q').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); all.forEach(d => { d.hidden = !!q && !d.textContent.toLowerCase().includes(q); }); document.querySelectorAll('.qs').forEach(g => { g.hidden = ![...g.querySelectorAll('details')].some(d => !d.hidden); }); $('#non').hidden = all.some(d => !d.hidden); });
$('#ask2').addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (!f.msg.value.trim()) { f.msg.focus(); return; } const a = document.createElement('a'); a.href = `mailto:Support@GlobalFLG.com?subject=${encodeURIComponent(f.about.value)}&body=${encodeURIComponent(f.msg.value.replace(/\n/g, '\r\n'))}`; document.body.append(a); a.click(); a.remove(); say('Opening your email app.'); });
}
