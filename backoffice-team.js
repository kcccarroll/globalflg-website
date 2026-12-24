// My Team. Design only: these agents are made up, and changes last until the page is reloaded.
// Developer: load only the signed-in agent's own team. Show team totals here, never another agent's client details.
{
const STEPS = ['Joined', 'Licensed', 'Contracted', 'Trained', 'First Sale'];
const DO = [['Sign the Agent Agreement', 'Set up their login'], ['Finish the licensing course', 'Pass the state exam', 'Get the license number'], ['Send carrier paperwork', 'Get approved to sell'], ['Finish the six Getting Started lessons', 'Sit in on two of your meetings'], ['Make a list of 25 people to call', 'Meet with a first family together']];
// name, city, who brought them in, steps finished, policies this month, premium by month (Jul to Dec), joined, last active, what they need
const TEAM = [
  ['Jordan K.', 'Decatur, GA', '', 5, 4, [2100, 2600, 3900, 4200, 5100, 5900], 'Mar 2025', 'Today', ''],
  ['Riley M.', 'Mobile, AL', '', 5, 5, [3300, 4100, 3700, 5600, 6900, 8400], 'Nov 2024', 'Today', ''],
  ['Casey N.', 'Atlanta, GA', 'Jordan K.', 5, 2, [0, 0, 900, 1500, 2700, 3200], 'Aug 2026', 'Yesterday', ''],
  ['Morgan D.', 'Macon, GA', 'Jordan K.', 4, 0, [0, 0, 0, 0, 0, 0], 'Oct 2026', '9 days ago', 'Hasn’t signed in for 9 days'],
  ['Avery S.', 'Mobile, AL', 'Riley M.', 2, 0, [0, 0, 0, 0, 0, 0], 'Nov 2026', 'Today', 'Waiting on carrier paperwork'],
  ['Quinn B.', 'Tampa, FL', '', 1, 0, [0, 0, 0, 0, 0, 0], 'Dec 2026', 'Yesterday', 'State exam is on Wednesday'],
].map(([name, city, by, step, sold, prem, joined, active, need], id) => ({ id, name, city, by, step, sold, prem, joined, active, need, done: new Set(), phone: `(205) 555-01${70 + id}`, email: name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/\.$/, '') + '@example.com' }));
const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], GOAL = 20000;
const dec = m => m.prem[5], total = TEAM.reduce((n, m) => n + dec(m), 0), selling = TEAM.filter(m => m.sold);
const avatar = m => `<span class="av">${m.name[0]}</span>`;
const stage = m => m.step === 5 ? ['ok', 'Selling'] : m.step === 4 ? ['bl', 'Ready to Sell'] : ['wt', 'Getting Started'];

$('#kpis').innerHTML = [['team', 'sk', TEAM.length, 'People', '2 joined since November'], ['check', 'gn', selling.length, 'Selling This Month', `${selling.reduce((n, m) => n + m.sold, 0)} policies sold`], ['star', 'bl', usd(total), 'Team Premium', 'This month'], ['heart', 'co', '$790', 'You Earned from Your Team', 'This month']].map(([n, c, v, t, s]) => `<li><span class="ic ${c}">${ico(n)}</span><div><b>${v}</b><h3>${t}</h3><p>${s}</p></div></li>`).join('');
$('#help').innerHTML = TEAM.filter(m => m.need).map(m => `<li>${avatar(m)}<div><button type="button" class="nm" data-who="${m.id}">${m.name}</button><p>${m.need}</p></div><span></span><div class="cts">${contact(m)}</div></li>`).join('');

let view = 'tree';
const node = m => `<li><button type="button" class="node" data-who="${m.id}">${avatar(m)}<span><b>${m.name}</b>${dec(m) ? usd(dec(m)) + ' this month' : STEPS[m.step - 1]}</span><i class="tag ${stage(m)[0]}">${stage(m)[1]}</i></button>${TEAM.some(x => x.by === m.name) ? `<ul>${TEAM.filter(x => x.by === m.name).map(node).join('')}</ul>` : ''}</li>`;
const people = () => {
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  $('#people').innerHTML = view === 'tree' ? `<div class="tree"><div class="node you"><span class="av">T</span><span><b>You</b>${TEAM.filter(m => !m.by).length} people joined through you</span></div><ul>${TEAM.filter(m => !m.by).map(node).join('')}</ul></div>`
    : `<table class="tt"><thead><tr><th scope="col">Agent</th><th scope="col">Step</th><th scope="col">Joined Through</th><th scope="col" class="n">Policies</th><th scope="col" class="n">Premium</th></tr></thead><tbody>${[...TEAM].sort((a, b) => dec(b) - dec(a)).map(m => `<tr><th scope="row"><button type="button" class="nm" data-who="${m.id}">${avatar(m)}<span>${m.name}<small>${m.city}</small></span></button></th><td><span class="tag ${stage(m)[0]}">${stage(m)[1]}</span></td><td>${m.by || 'You'}</td><td class="n" data-l="Policies">${m.sold}</td><td class="n" data-l="Premium">${usd(dec(m))}</td></tr>`).join('')}</tbody></table>`;
};
const fresh = () => {
  $('#new').innerHTML = TEAM.filter(m => m.step < 5).map(m => `<li class="np"><button type="button" class="nm" data-who="${m.id}">${avatar(m)}<span>${m.name}<small>Next: ${STEPS[m.step]}</small></span></button><ol aria-label="${m.step} of 5 steps done">${STEPS.map((s, i) => `<li class="${i < m.step ? 'dn2' : i === m.step ? 'nx' : ''}"><i>${i < m.step ? ico('check') : i + 1}</i><small>${s}</small></li>`).join('')}</ol></li>`).join('') || '<li>Everyone is up and selling!</li>';
};
$('#gb').value = total; $('#gb').setAttribute('aria-label', `${usd(total)} of ${usd(GOAL)}`);
$('#gp').textContent = `${usd(total)} of ${usd(GOAL)}`; $('#gt').textContent = `${usd(GOAL - total)} to go, with 3 days left in the month.`;
const WINS = [['Riley M.', 'Best month ever: $8,400 in premium'], ['Casey N.', 'Four months of growth in a row'], ['Morgan D.', 'Finished all six training lessons']];
$('#wins').innerHTML = WINS.map(([n, t], i) => `<li><span class="ic gd">${ico('star')}</span><div><b>${n}</b>${t}</div><button type="button" class="mini" data-win="${i}" aria-label="Celebrate ${n}">Celebrate</button></li>`).join('');

const sheet = $('#who');
const openWho = m => {
  const peak = Math.max(...m.prem, 1), now = m.step < 5 ? DO[m.step] : null;
  sheet.innerHTML = `<header>${avatar(m)}<div><h2 id="wname">${m.name}</h2><p>${m.city}</p></div><button type="button" class="x" aria-label="Close">${ico('x')}</button></header><p class="acts">${contact(m, 1)}</p>
<dl><div><dt>Where They Are</dt><dd>${stage(m)[1]}</dd></div><div><dt>Joined Through</dt><dd>${m.by || 'You'}</dd></div><div><dt>Joined</dt><dd>${m.joined}</dd></div><div><dt>Last Signed In</dt><dd>${m.active}</dd></div></dl>
${now ? `<h3>Next Step: ${STEPS[m.step]}</h3><ul class="chk">${now.map((t, i) => `<li><label><input type="checkbox" data-do="${i}"${m.done.has(i) ? ' checked' : ''}><span class="box">${ico('check')}</span>${t}</label></li>`).join('')}</ul><p class="acts"><button type="button" class="btn" id="up"${m.done.size < now.length ? ' disabled' : ''}>Finish This Step</button></p>`
    : `<h3>Premium Sold</h3><ul class="chart sm">${m.prem.map((v, i) => `<li tabindex="0" aria-label="${MONTHS[i]}: ${usd(v)}"><span class="tip">${MONTHS[i]} <b>${usd(v)}</b></span><span class="bar" style="height:${v / peak * 100}%"></span><small>${MONTHS[i]}</small></li>`).join('')}</ul><dl><div><dt>Policies This Month</dt><dd>${m.sold}</dd></div><div><dt>Premium This Month</dt><dd>${usd(dec(m))}</dd></div></dl>`}
<p class="hint">You see totals only. Their clients’ details stay private.</p>`;
  const tick = () => { m.done = new Set([...sheet.querySelectorAll('[data-do]')].map((b, i) => b.checked ? i : -1).filter(i => i >= 0)); $('#up').disabled = m.done.size < now.length; };
  sheet.querySelectorAll('[data-do]').forEach(b => b.addEventListener('change', tick));
  if ($('#up')) $('#up').addEventListener('click', () => { const s = STEPS[m.step]; m.step++; m.done = new Set(); people(); fresh(); sheet.close(); say(`${m.name} finished: ${s}!`); });
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
};
const mail = (to, bcc, subject, body) => { const a = document.createElement('a'); a.href = `mailto:${to}?${bcc ? 'bcc=' + bcc + '&' : ''}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`; a.dataset.mail = 1; document.body.append(a); a.click(); a.remove(); };

const inv = $('#inv'), form = inv.querySelector('form'), START = 'Hi [First Name],\n\nI thought of you because you’re great with people. I work with FreedomLife, helping families protect what matters most, and I’m growing my team.\n\nHere’s where you can learn more:\nhttps://globalflg.com/?ref=SAMPLE\n\nWould you be open to a short talk?\n\nTaylor Sample';
$('#invite').addEventListener('click', () => { form.reset(); form.msg.value = START; $('.err').textContent = ''; inv.showModal(); });
form.addEventListener('submit', e => { e.preventDefault(); const n = form.name.value.trim(); if (!n) { $('.err').textContent = 'Please add a first name.'; return; } mail(encodeURIComponent(form.email.value.trim()).replace('%40', '@'), '', 'A quick question for you', form.msg.value.replaceAll('[First Name]', n)); inv.close(); say('Opening your email app.'); });
const all = $('#all'), note = all.querySelector('form'), group = () => TEAM.filter(m => note.to.value === 'new' ? m.step < 5 : note.to.value === 'sell' ? m.step === 5 : true);
const cnt = () => { $('#cnt').textContent = `Goes to ${group().length} people. They won’t see each other’s email addresses.`; };
note.to.addEventListener('change', cnt);
$('#note').addEventListener('click', () => { note.reset(); cnt(); all.showModal(); });
note.addEventListener('submit', e => { e.preventDefault(); if (!note.msg.value.trim()) { note.msg.focus(); return; } mail('', group().map(m => m.email).join(','), note.subject.value, note.msg.value); all.close(); say('Opening your email app.'); });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target.closest('.x') || (e.target === d && d === sheet)) d.close(); }));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-who],[data-view],[data-win]'); if (!b) return; const v = b.dataset;
  if (v.who) openWho(TEAM[v.who]); else if (v.view) { view = v.view; people(); }
  else { const m = TEAM.find(x => x.name === WINS[v.win][0]); mail(m.email, '', 'Congratulations!', `Hi ${m.name.split(' ')[0]},\n\n${WINS[v.win][1]}. I’m so proud of you. Keep it up!\n\nTaylor`); say('Opening your email app.'); }
});
people(); fresh();
}
