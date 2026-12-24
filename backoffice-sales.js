// Sales & Policies. Design only: made-up people, and changes last until the page is reloaded.
// Developer: load policies for the signed-in agent, and save in addPolicy, setStep, clearNeed and addNote. Keep Social Security, bank and health details out of this page.
const STEPS = ['Application Started', 'In Review', 'Approved', 'Active', 'Missed Payment'];
const TAG = ['bl', 'wt', 'pu', 'ok', 'new'];
const NOW = 'Dec 2026', GOAL = 12000;
const MONTHS = [['Jan', 2900], ['Feb', 3350], ['Mar', 3100], ['Apr', 4600], ['May', 3900], ['Jun', 4850], ['Jul', 4200], ['Aug', 5650], ['Sep', 5100], ['Oct', 7300], ['Nov', 7900], ['Dec', 0]];
const mail = n => n.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@example.com';
const CARRIER = { [T]: 'Corebridge', [W]: 'National Life Group', [U]: 'North American', [F]: 'Mutual of Omaha', [C]: 'Mutual of Omaha' };
const POLICIES = [
  ...APPS.map(([name, city, ph, kind, cov, prem, car, step, next, need]) => ({ name, city, kind, cov, prem, car, step, next, need, date: NOW, phone: `(205) 555-01${ph}`, email: mail(name), log: [['Application started', NOW]] })),
  ...CLIENTS.flatMap(c => c.pol.map(([kind, cov, prem]) => {
    const waiting = c.name === 'Marcus H.', late = c.pay;
    return { name: c.name, city: c.city, kind, cov, prem, car: CARRIER[kind], step: waiting ? 2 : late ? 4 : 3, next: waiting ? 'Deliver the policy' : late ? 'Call about payment' : 'Nothing needed', need: waiting ? 'Approved! Deliver the policy to Marcus.' : late ? 'A payment was missed. Help them keep their coverage.' : '', date: c.since, phone: c.phone, email: c.email, mailOnly: c.mailOnly, log: [['Policy sold', c.since]] };
  })),
].map((p, id) => ({ ...p, id }));

const state = { step: null, show: 10 };
const tag = p => `<span class="tag ${TAG[p.step]}">${STEPS[p.step]}</span>`;
const matches = () => {
  const q = $('#q').value.trim().toLowerCase();
  return POLICIES.filter(p => (state.step === null || p.step === state.step) && (!$('#want').value || p.kind === $('#want').value) && (!q || `${p.name} ${p.city} ${p.car}`.toLowerCase().includes(q)));
};
const draw = () => {
  const list = matches(), sold = POLICIES.filter(p => p.step > 1 && p.date === NOW), sum = sold.reduce((s, p) => s + p.prem, 0), wip = POLICIES.filter(p => p.step < 2);
  $('#sold').textContent = usd(sum); $('#gp').value = Math.min(sum, GOAL); $('#pct').textContent = sum >= GOAL ? 'Goal reached!' : `${usd(GOAL - sum)} to go`;
  $('#n').textContent = sold.length; $('#wip').textContent = `${wip.length} (${usd(wip.reduce((s, p) => s + p.prem, 0))})`;
  MONTHS[11][1] = sum; const top = Math.max(...MONTHS.map(m => m[1]));
  $('#yr').textContent = usd(MONTHS.reduce((s, m) => s + m[1], 0));
  $('#chart').innerHTML = MONTHS.map(([m, v], i) => `<li tabindex="0" aria-label="${m}: ${usd(v)}"><span class="tip">${m} <b>${usd(v)}</b></span><span class="bar" style="height:${v / top * 98}%">${i === 11 ? `<i>${usd(v)}</i>` : ''}</span><small>${m}</small></li>`).join('');
  $('#steps').innerHTML = STEPS.map((s, i) => `<button type="button" data-step="${i}" aria-pressed="${state.step === i}"><b>${POLICIES.filter(p => p.step === i).length}</b><span>${s}</span></button>`).join('');
  const needs = POLICIES.filter(p => p.need && p.step < 3);
  $('#needs').hidden = !needs.length;
  $('#todo3').innerHTML = needs.slice(0, 3).map(p => `<li><span class="av">${esc(initial(p))}</span><div><button type="button" class="nm" data-policy="${p.id}">${esc(p.name)}</button><p>${esc(p.need)}</p></div><button type="button" class="mini" data-policy="${p.id}" aria-label="Open ${esc(p.name)}">Open</button></li>`).join('');
  $('#title').textContent = `${state.step === null ? 'All Policies' : STEPS[state.step]} (${list.length})`;
  $('#out').innerHTML = list.length ? `<table class="lt2 sl"><thead><tr><th scope="col">Client</th><th scope="col">Policy</th><th scope="col">Coverage</th><th scope="col">Yearly Premium</th><th scope="col">Status</th><th scope="col">Next Step</th></tr></thead><tbody>${list.slice(0, state.show).map(p => `<tr><th scope="row"><div class="who"><span class="av">${esc(initial(p))}</span><span><button type="button" class="nm" data-policy="${p.id}">${esc(p.name)}</button><small>${esc(p.city)}</small></span></div></th><td>${esc(p.kind)}<small>${esc(p.car)}</small></td><td><small class="lb">Coverage </small>${usd(p.cov)}</td><td><small class="lb">Yearly premium </small>${usd(p.prem)}</td><td>${tag(p)}</td><td class="${p.need ? 'due' : ''}">${esc(p.next)}</td></tr>`).join('')}</tbody></table>` : '';
  $('#out').hidden = !list.length; $('.none').hidden = !!list.length; $('#more').hidden = list.length <= state.show;
};

const sheet = $('#policy');
const drawPolicy = p => {
  const at = Math.min(p.step, 3);
  sheet.innerHTML = `<header><span class="av">${esc(initial(p))}</span><div><h2 id="pname">${esc(p.name)}</h2><p>${esc(p.kind)} · ${esc(p.car)}</p></div><button type="button" class="x" aria-label="Close">×</button></header>
${p.phone ? `<div class="cts big">${contact(p, 1)}</div>` : ''}${p.need ? `<div class="warn act"><span>${esc(p.need)}</span><button type="button" id="done">Mark as Done</button></div>` : ''}
<h3>Progress</h3><ol class="track">${STEPS.slice(0, 4).map((s, i) => `<li class="${i < at || at === 3 ? 'done' : i === at ? 'now' : ''}">${s}${i === at && at < 3 ? '<span class="sr"> (current step)</span>' : ''}</li>`).join('')}</ol>
<label>Status<select id="mv">${STEPS.map((s, i) => `<option value="${i}"${i === p.step ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
<dl><div><dt>Coverage</dt><dd>${usd(p.cov)}</dd></div><div><dt>Yearly premium</dt><dd>${usd(p.prem)}</dd></div><div><dt>Next step</dt><dd>${esc(p.next)}</dd></div></dl>
<form id="nt"><label>Add a Note<textarea name="n" rows="2" maxlength="500" required placeholder="What did the carrier say?"></textarea></label><button class="btn">Save Note</button></form>
<h3>History</h3><ol class="hist">${p.log.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ol>`;
  sheet.querySelector('.x').addEventListener('click', () => sheet.close());
  const redo = text => { drawPolicy(p); draw(); say(text); };
  // setStep
  $('#mv').addEventListener('change', e => { p.step = +e.target.value; p.need = p.step === 4 ? 'A payment was missed. Help them keep their coverage.' : ''; p.next = ['Finish the application', 'Carrier is reviewing', 'Deliver the policy', 'Nothing needed', 'Call about payment'][p.step]; p.log.unshift(['Status changed', STEPS[p.step]]); redo(p.step === 3 ? `${p.name}: this policy is now active.` : `Moved to ${STEPS[p.step]}.`); $('#mv').focus(); });
  // clearNeed
  if (p.need) $('#done').addEventListener('click', () => { p.log.unshift(['Done', p.next]); p.need = ''; p.next = p.step === 0 ? 'Send to the carrier' : p.step === 1 ? 'Carrier is reviewing' : p.step === 2 ? 'Mark as active' : 'Waiting on payment'; redo('Marked as done.'); });
  // addNote
  $('#nt').addEventListener('submit', e => { e.preventDefault(); const n = e.target.n.value.trim(); if (!n) return; p.log.unshift(['Note', n]); redo('Note added.'); });
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-policy],[data-step]'); if (!b) return;
  if (b.dataset.policy) { drawPolicy(POLICIES.find(p => p.id === +b.dataset.policy)); sheet.showModal(); sheet.scrollTop = 0; return; }
  const i = +b.dataset.step; state.step = state.step === i ? null : i; state.show = 10; draw(); $(`[data-step="${i}"]`).focus();
});
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
['#q', '#want'].forEach(s => $(s).addEventListener('input', () => { state.show = 10; draw(); }));
$('#more').addEventListener('click', () => { state.show += 10; draw(); });
$('#clear').addEventListener('click', () => { state.step = null; $('#q').value = ''; $('#want').value = ''; draw(); });

const pop = $('#new'), form = pop.querySelector('form');
$('#people').innerHTML = [...new Set(POLICIES.map(p => p.name))].map(n => `<option value="${esc(n)}">`).join('');
// Only offer carriers that sell the policy they picked
const offer = () => { const was = form.car.value, list = CARRIERS.filter(c => !form.kind.value || c[2].includes(form.kind.value)).map(c => c[0]); form.car.innerHTML = '<option value="">Choose one</option>' + list.map(c => `<option>${esc(c)}</option>`).join(''); form.car.value = list.includes(was) ? was : list.length === 1 ? list[0] : ''; };
const openNew = () => { form.reset(); offer(); $('.err').textContent = ''; pop.showModal(); };
$('#add').addEventListener('click', openNew);
pop.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => pop.close()));
// addPolicy
form.kind.addEventListener('change', offer);
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
  const num = x => /^\$?\d[\d,]*(\.\d\d)?$/.test(x) ? Math.round(+x.replace(/[$,]/g, '')) : 0, cov = num(v.cov), prem = num(v.prem);
  const err = !v.name ? 'Please enter the client’s name.' : !cov ? 'Please enter the coverage as a dollar amount, like $250,000.' : !prem ? 'Please enter the yearly premium as a dollar amount, like $1,200.' : prem >= cov ? 'The premium should be less than the coverage. Please check both numbers.' : '';
  $('.err').textContent = err; if (err) return;
  const known = POLICIES.find(p => p.name === v.name) || {};
  POLICIES.unshift({ id: Math.max(...POLICIES.map(p => p.id)) + 1, name: v.name, city: known.city || '', phone: known.phone, email: known.email, mailOnly: known.mailOnly, kind: v.kind, car: v.car, cov, prem, step: 0, next: 'Finish the application', need: '', date: NOW, log: [['Application started', NOW]] });
  pop.close(); $('#clear').click(); say(`Application started for ${v.name}`);
});
draw();
if (location.hash === '#new') { history.replaceState(null, '', location.pathname); openNew(); }
