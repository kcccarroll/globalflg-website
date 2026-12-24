// Licenses & Contracts. Design only: made-up records, and changes last until the page is reloaded.
// Developer: keep documents in private, encrypted storage, never in this website's files. Show bank and tax details only as "on file".
{
const NAMES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'Washington, DC', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
// Where each state sits, 12 across
const SPOT = { AK: [1, 1], ME: [12, 1], VT: [11, 2], NH: [12, 2], WA: [2, 3], ID: [3, 3], MT: [4, 3], ND: [5, 3], MN: [6, 3], IL: [7, 3], WI: [8, 3], MI: [9, 3], NY: [10, 3], RI: [11, 3], MA: [12, 3], OR: [2, 4], NV: [3, 4], WY: [4, 4], SD: [5, 4], IA: [6, 4], IN: [7, 4], OH: [8, 4], PA: [9, 4], NJ: [10, 4], CT: [11, 4], CA: [2, 5], UT: [3, 5], CO: [4, 5], NE: [5, 5], MO: [6, 5], KY: [7, 5], WV: [8, 5], VA: [9, 5], MD: [10, 5], DE: [11, 5], AZ: [3, 6], NM: [4, 6], KS: [5, 6], AR: [6, 6], TN: [7, 6], NC: [8, 6], SC: [9, 6], DC: [10, 6], OK: [5, 7], LA: [6, 7], MS: [7, 7], AL: [8, 7], GA: [9, 7], HI: [1, 8], TX: [5, 8], FL: [10, 8] };
const STATE = { AL: ['ok', 'Active', 'Aug 31, 2027', 'Home state'], GA: ['ok', 'Active', 'May 31, 2027', ''], FL: ['wt', 'Renew Soon', 'Jan 21, 2027', ''] };
const RENEW = ['Finish your continuing education hours', 'Check that your address and email are right', 'Fill out the renewal form', 'Pay the state’s fee', 'Send us your new license'];
const ADDING = ['Fill out the state’s application', 'Pay the state’s fee', 'Finish fingerprints, if the state asks for them', 'Send us your new license', 'Ask your carriers to add the state'];
const CARRIERS = [['Carrier A', 'Term Life and Children’s Life', 2, ['AL', 'GA', 'FL']], ['Carrier B', 'Whole Life', 2, ['AL', 'GA', 'FL']], ['Carrier C', 'Indexed Universal Life', 2, ['AL', 'GA', 'FL']], ['Carrier D', 'Final Expense', 2, ['AL', 'GA', 'FL']], ['Carrier E', 'Term Life and Whole Life', 1, ['AL', 'GA']], ['Carrier F', 'Whole Life and Children’s Life', 0, []]].map(([name, sells, step, states]) => ({ name, sells, step, states }));
const CTAG = [['no2', 'Not Started'], ['wt', 'In Review'], ['ok', 'Ready to Sell']];
const DOCS = [['Agent Agreement', 'Signed Nov 4, 2024', 1], ['Tax Form (W-9)', 'On file', 1], ['Direct Deposit', 'Account on file', 1], ['Errors & Omissions Insurance', 'Expires Feb 28, 2027', 1], ['Anti-Money Laundering Training', 'Finished Mar 12, 2026', 1], ['Carrier E Paperwork', 'Needs your signature', 0]].map(([name, note, ok]) => ({ name, note, ok }));
const done = { FL: new Set([1]) };

const map = () => {
  $('#map').innerHTML = Object.entries(SPOT).map(([s, [x, y]]) => `<button type="button" data-st="${s}" class="${STATE[s] ? STATE[s][0] : ''}" style="grid-area:${y}/${x}" aria-label="${NAMES[s]}, ${STATE[s] ? STATE[s][1] : 'Not Licensed'}" title="${NAMES[s]}">${s}</button>`).join('');
  const n = Object.values(STATE).filter(s => s[0] !== 'bl').length; $('#cnt').textContent = `${n} ${n === 1 ? 'state' : 'states'}`;
};
const carriers = () => { $('#carriers').innerHTML = CARRIERS.map((c, i) => `<li><span class="ic bl">${ico('flag')}</span><div><b>${c.name}</b>${c.sells}</div><span class="tag ${CTAG[c.step][0]}">${CTAG[c.step][1]}</span><button type="button" class="mini" data-car="${i}" aria-label="${c.step ? 'Details' : 'Ask to Join'}: ${c.name}">${c.step ? 'Details' : 'Ask to Join'}</button></li>`).join(''); };
const docs = () => {
  $('#docs').innerHTML = DOCS.map((d, i) => `<li class="${d.ok ? '' : 'need'}"><span class="ic ${d.ok ? 'gn' : 'gd'}">${ico(d.ok ? 'check' : 'flag')}</span><div><b>${esc(d.name)}</b>${esc(d.note)}</div>${d.ok ? '' : `<button type="button" class="mini" data-sign="${i}">Finish</button>`}</li>`).join('');
  const t = []; if (STATE.FL[0] === 'wt') t.push(['F', 'Renew Your Florida License', 'It expires in 24 days, on January 21.', 'data-st="FL"', 'See the Steps']);
  const s = DOCS.findIndex(d => !d.ok); if (s >= 0) t.push(['E', 'Sign Your Carrier E Paperwork', 'They can’t finish until you sign.', `data-sign="${s}"`, 'Finish']);
  t.push(['C', 'Finish 10 More Class Hours', 'You need 24 hours, and you have 14.', 'data-ce', 'See Your Hours']);
  $('#tasks').innerHTML = t.map(([a, b, c, d, e]) => `<li><span class="av">${a}</span><div><b class="nm">${b}</b><p>${c}</p></div><span></span><div class="cts"><button type="button" class="mini" ${d}>${e}</button></div></li>`).join('');
  $('#sum').textContent = `You have ${t.length} ${t.length === 1 ? 'thing' : 'things'} to take care of.`;
};
const panel = $('#panel');
const show = html => { panel.innerHTML = html; if (!panel.open) panel.showModal(); panel.scrollTop = 0; };
const openState = s => {
  const st = STATE[s], list = !st || st[0] === 'ok' ? null : st[0] === 'wt' ? RENEW : ADDING, d = done[s] = done[s] || new Set();
  show(`<header><div><span class="tag ${st ? st[0] : 'no2'}">${st ? st[1] : 'Not Licensed'}</span><h2 id="pname">${NAMES[s]}</h2></div><button type="button" class="x" aria-label="Close">${ico('x')}</button></header>
${st && st[2] ? `<dl><div><dt>Good Until</dt><dd>${st[2]}</dd></div>${st[3] ? `<div><dt>Kind</dt><dd>${st[3]}</dd></div>` : ''}<div><dt>Carriers Ready</dt><dd>${CARRIERS.filter(c => c.step === 2 && c.states.includes(s)).length}</dd></div></dl>` : ''}
${st ? '' : `<p>You can’t sell or talk about specific policies with families here until you’re licensed in ${NAMES[s]}.</p><h3>What It Takes</h3><ol>${ADDING.map(a => `<li><b>${a}</b></li>`).join('')}</ol><p class="acts"><button type="button" class="btn" id="start">Start ${NAMES[s]}</button></p>`}
${list ? `<h3>${st[0] === 'wt' ? 'Steps to Renew' : 'Your Steps'}</h3><ul class="chk">${list.map((t, i) => `<li><label><input type="checkbox" data-k="${i}"${d.has(i) ? ' checked' : ''}><span class="box">${ico('check')}</span>${t}</label></li>`).join('')}</ul><p class="nt2">When you’ve finished every step, we’ll check your license and update your map.</p>` : ''}`);
  panel.querySelectorAll('[data-k]').forEach(b => b.addEventListener('change', () => { b.checked ? d.add(+b.dataset.k) : d.delete(+b.dataset.k); if (d.size === list.length) say('All steps done! We’ll check your license next.'); }));
  if ($('#start')) $('#start').addEventListener('click', () => { STATE[s] = ['bl', 'In Progress', '', '']; map(); openState(s); say(`${NAMES[s]} was added.`); });
};
const openCarrier = c => {
  if (!c.step) { c.step = 1; carriers(); say(`We’ll start your paperwork with ${c.name}.`); return; }
  show(`<header><div><span class="tag ${CTAG[c.step][0]}">${CTAG[c.step][1]}</span><h2 id="pname">${c.name}</h2></div><button type="button" class="x" aria-label="Close">${ico('x')}</button></header><dl><div><dt>What You Can Write</dt><dd>${c.sells}</dd></div><div><dt>${c.step === 2 ? 'Ready In' : 'Asked For'}</dt><dd>${c.states.map(s => NAMES[s]).join(', ') || 'Not chosen yet'}</dd></div></dl><h3>Steps</h3><ol class="steps">${['You ask to join', 'You sign the paperwork', 'The carrier reviews it', 'Ready to sell'].map((t, i) => `<li class="${c.step === 2 || i < 1 ? 'dn2' : ''}"><b>${t}</b></li>`).join('')}</ol><p class="acts"><a class="btn line" href="mailto:Support@GlobalFLG.com?subject=${encodeURIComponent('Question about ' + c.name)}">Ask a Question</a></p>`);
};
const up = $('#up'), form = up.querySelector('form');
const openUp = name => { form.reset(); $('#fn').textContent = 'Choose a File'; $('.err').textContent = ''; form.kind.innerHTML = ['License', ...DOCS.map(d => d.name), 'Something Else'].map(n => `<option>${esc(n)}</option>`).join(''); if (name) form.kind.value = name; up.showModal(); };
form.file.addEventListener('change', () => { $('#fn').textContent = form.file.files[0] ? form.file.files[0].name : 'Choose a File'; $('.err').textContent = ''; });
form.addEventListener('submit', e => {
  e.preventDefault(); const file = form.file.files[0], bad = !file ? 'Please choose a file.' : !/\.(pdf|jpe?g|png)$/i.test(file.name) ? 'Please choose a PDF, JPG or PNG.' : file.size > 1e7 ? 'That file is too big. Please keep it under 10 MB.' : '';
  if (bad) { $('.err').textContent = bad; return; }
  const d = DOCS.find(x => x.name === form.kind.value); if (d) { d.ok = 1; d.note = 'Added today'; } else DOCS.push({ name: form.kind.value === 'License' ? 'License' : file.name, note: 'Added today', ok: 1 });
  docs(); up.close(); say('Your document was added.');
});
$('#upl').addEventListener('click', () => openUp());
$('#add').addEventListener('click', () => {
  show(`<header><h2 id="pname">Add a State</h2><button type="button" class="x" aria-label="Close">${ico('x')}</button></header><p>Where else would you like to help families?</p><ul class="pickst">${Object.keys(NAMES).filter(s => !STATE[s]).map(s => `<li><button type="button" data-st="${s}">${NAMES[s]}</button></li>`).join('')}</ul>`);
});
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target.closest('.x') || e.target === panel) d.close(); }));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-st],[data-car],[data-sign],[data-ce]'); if (!b) return; const v = b.dataset;
  if (v.st) openState(v.st); else if (v.car) openCarrier(CARRIERS[v.car]); else if (v.sign) openUp(DOCS[v.sign].name); else $('.ce').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
map(); carriers(); docs();
}
