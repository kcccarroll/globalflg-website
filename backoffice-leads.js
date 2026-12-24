// Leads. Design only: these people are made up, and changes last until the page is reloaded.
// Developer: replace LEADS with the signed-in agent's leads, and save in addLead, setStep, addNote and setDate.
const STEPS = ['New', 'Contacted', 'Appointment Set', 'Application Sent', 'Policy Sold'];
const TAG = ['new', 'bl', 'wt', 'pu', 'ok'];
const T = 'Term Life', W = 'Whole Life', U = 'Indexed Universal Life', F = 'Final Expense', C = 'Children’s Life', N = 'Not Sure Yet';
const A = 'Website', R = 'Referral', B = 'Facebook', E = 'Community Event', P = 'Purchased Lead';
// name, city, wants, source, step, next, note, email only
const LEADS = [
  ['Maria S.', 'Atlanta, GA', T, A, 0, 'Today, 9:30 AM', 'Wants to protect two young kids.'], ['Kevin D.', 'Mobile, AL', N, B, 0, 'Today', 'Just bought a first home.'], ['Priya N.', 'Tampa, FL', T, R, 0, 'Today', 'Referred by Angela R. Expecting a baby in March.'], ['Walter G.', 'Macon, GA', F, P, 0, 'Today', 'Doesn’t want to leave costs to the family.'],
  ['Brianna C.', 'Montgomery, AL', C, A, 0, 'Tomorrow', 'Asking about her newborn.'], ['Luis M.', 'Orlando, FL', T, B, 0, 'Tomorrow', 'Owns a small landscaping business.'], ['Janet K.', 'Savannah, GA', F, E, 0, 'Tomorrow', 'Met at the church health fair.', 1], ['Omar H.', 'Birmingham, AL', U, A, 0, 'Wednesday', 'Wants coverage and long-term growth.'],
  ['Shelby W.', 'Huntsville, AL', N, B, 0, 'Wednesday', 'Has coverage through work only.'], ['Carl J.', 'Augusta, GA', W, P, 0, 'Thursday', 'Looking for lifelong coverage.'], ['Nina F.', 'Jacksonville, FL', T, A, 0, 'Thursday', 'Newly married.'], ['Terrence B.', 'Columbus, GA', T, R, 0, 'Friday', 'Referred by Marcus H.'],
  ['James T.', 'Decatur, GA', T, R, 1, 'Today, 11:00 AM', 'Asked about Term Life last week.'], ['Olivia P.', 'Auburn, AL', W, A, 1, 'Tomorrow', 'Comparing two options.'], ['Hector V.', 'Miami, FL', U, B, 1, 'Tomorrow', 'Best time to call is after 5.'], ['Grace L.', 'Marietta, GA', C, E, 1, 'Wednesday', 'Three grandchildren.'], ['Darnell A.', 'Mobile, AL', T, P, 1, 'Wednesday', 'Left a voicemail.'], ['Susan E.', 'Dothan, AL', F, R, 1, 'Thursday', 'Prefers email.', 1], ['Ethan Y.', 'Tallahassee, FL', N, A, 1, 'Thursday', 'Wants to talk with his spouse first.'], ['Monique J.', 'Athens, GA', T, B, 1, 'Friday', 'Single mom of one.'], ['Paul R.', 'Selma, AL', W, E, 1, 'Friday', 'Asked for a call after the holidays.'],
  ['The Parker Family', 'Atlanta, GA', T, R, 2, 'Today, 2:00 PM', 'Policy review on video.'], ['Yvonne D.', 'Hoover, AL', F, A, 2, 'Tomorrow, 10:00 AM', 'Meeting by phone.'], ['Samir K.', 'Tampa, FL', U, A, 2, 'Tomorrow, 3:30 PM', 'Business owner, two partners.'], ['Beth O.', 'Roswell, GA', C, R, 2, 'Wednesday, 9:00 AM', 'Twins, age 4.'], ['Andre M.', 'Mobile, AL', T, B, 2, 'Wednesday, 1:00 PM', 'Meeting at the library.'], ['Holly S.', 'Pensacola, FL', W, E, 2, 'Thursday, 11:30 AM', 'Bringing her husband.'], ['Reggie T.', 'Macon, GA', F, P, 2, 'Friday, 10:00 AM', 'Meeting by phone.'], ['Kim C.', 'Montgomery, AL', T, A, 2, 'Friday, 4:00 PM', 'New job, wants more than work coverage.'],
  ['Denise W.', 'Atlanta, GA', W, R, 3, 'Today', 'Application is ready to sign.'], ['Robert & Lynn P.', 'Mobile, AL', U, R, 3, 'Wednesday', 'Carrier is reviewing.'], ['Tony G.', 'Orlando, FL', T, A, 3, 'Wednesday', 'Health exam is booked.'], ['Alicia H.', 'Columbus, GA', T, B, 3, 'Thursday', 'Carrier asked for one more form.'], ['Frank N.', 'Dothan, AL', F, E, 3, 'Friday', 'Carrier is reviewing.'],
  ['Angela R.', 'Atlanta, GA', T, R, 4, 'Birthday tomorrow', 'Policy is active.'], ['Marcus H.', 'Birmingham, AL', F, A, 4, 'Deliver policy', 'Approved.'], ['Tanya B.', 'Savannah, GA', C, A, 4, 'Check in next month', 'Policy is active.'], ['Joel P.', 'Tampa, FL', T, B, 4, 'Check in next month', 'Policy is active.'], ['Christine A.', 'Huntsville, AL', W, R, 4, 'Ask for referrals', 'Policy is active.'], ['Dev S.', 'Marietta, GA', T, A, 4, 'Check in next month', 'Policy is active.'],
].map(([name, city, want, src, step, next, note, mail], i) => ({ id: i, name, city, want, src, step, next, mailOnly: !!mail, phone: `(205) 555-01${String(i + 10)}`, email: name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@example.com', log: [['Note', note], ['Came in', `From ${src}`]] }));

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const ico = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const initial = l => l.name.replace(/^The /, '')[0].toUpperCase();
const contact = (l, big) => {
  const one = (href, icon, label) => `<a class="${big ? 'btn line' : 'ct'}" href="${esc(href)}" aria-label="${label} ${esc(l.name)}" title="${label}">${ico(icon)}${big ? label : ''}</a>`;
  const digits = l.phone.replace(/[^\d+]/g, '');
  return (l.mailOnly ? '' : one('tel:' + digits, 'phone', 'Call') + one('sms:' + digits, 'text', 'Text')) + (l.email ? one('mailto:' + l.email, 'mail', 'Email') : '');
};
const only = l => l.mailOnly ? '<small class="only">Email Only</small>' : '';
const tag = l => `<span class="tag ${TAG[l.step]}">${STEPS[l.step]}</span>`;
const state = { step: null, view: 'list', show: 10 };

const matches = () => {
  const q = $('#q').value.trim().toLowerCase(), digits = q.replace(/\D/g, '');
  return LEADS.filter(l => (state.step === null || l.step === state.step) && (!$('#want').value || l.want === $('#want').value) && (!$('#src').value || l.src === $('#src').value) &&
    (!q || `${l.name} ${l.city}`.toLowerCase().includes(q) || (digits.length > 2 && !/[a-z]/.test(q) && l.phone.replace(/\D/g, '').includes(digits))));
};
const draw = () => {
  const list = matches();
  $('#steps').innerHTML = STEPS.map((s, i) => `<button type="button" data-step="${i}" aria-pressed="${state.step === i}"><b>${LEADS.filter(l => l.step === i).length}</b><span>${s}</span></button>`).join('');
  const badge = $('.side a[aria-current] em'); if (badge) badge.firstChild.textContent = LEADS.filter(l => l.step === 0).length;
  $('#title').textContent = `${state.step === null ? 'All Leads' : STEPS[state.step]} (${list.length})`;
  $('#first').innerHTML = LEADS.filter(l => l.step < 2 && /^Today/.test(l.next)).slice(0, 3).map(l => `<li><span class="av">${esc(initial(l))}</span><div><button type="button" class="nm" data-lead="${l.id}">${esc(l.name)}</button><p>${esc(l.log.find(x => x[0] === 'Note')?.[1] || l.want)}</p></div><time>${esc(l.next.replace('Today, ', ''))}</time><div class="cts">${contact(l)}</div></li>`).join('');
  document.querySelector('.first').hidden = !$('#first').innerHTML;
  const board = state.view === 'board';
  $('#out').className = board ? 'board' : '';
  if (board) {
    $('#out').innerHTML = STEPS.map((s, i) => [s, i, list.filter(l => l.step === i)]).filter(([, i]) => state.step === null || state.step === i).map(([s, i, ls]) => `<section><h3><i class="${TAG[i]}"></i>${s} <span>${ls.length}</span></h3>${ls.map(l => `<button type="button" class="lc" data-lead="${l.id}"><b>${esc(l.name)}</b><span>${esc(l.want)}</span><small>${esc(l.next)}</small></button>`).join('')}</section>`).join('');
  } else {
    $('#out').innerHTML = list.length ? `<table class="lt2"><thead><tr><th scope="col">Lead</th><th scope="col">Wants</th><th scope="col">Came From</th><th scope="col">Step</th><th scope="col">Next Step</th><th scope="col">Reach Out</th></tr></thead><tbody>${list.slice(0, state.show).map(l => `<tr><th scope="row"><div class="who"><span class="av">${esc(initial(l))}</span><span><button type="button" class="nm" data-lead="${l.id}">${esc(l.name)}</button><small>${esc(l.city)}</small></span></div></th><td>${esc(l.want)}</td><td>${esc(l.src)}</td><td>${tag(l)}</td><td class="${/^Today/.test(l.next) ? 'due' : ''}">${esc(l.next)}</td><td><div class="cts">${contact(l)}${only(l)}</div></td></tr>`).join('')}</tbody></table>` : '';
  }
  $('.none').hidden = !!list.length;
  $('#out').hidden = !list.length;
  $('#more').hidden = board || list.length <= state.show;
};

const sheet = $('#lead');
const drawLead = l => {
  sheet.innerHTML = `<header><span class="av">${esc(initial(l))}</span><div><h2 id="lname">${esc(l.name)}</h2><p>${esc(l.city)}</p></div><button type="button" class="x" aria-label="Close">×</button></header>
<div class="cts big">${contact(l, 1)}</div>${l.mailOnly ? '<p class="warn">Email only. This person hasn’t agreed to calls or texts.</p>' : ''}
<label>Step<select id="mv">${STEPS.map((s, i) => `<option value="${i}"${i === l.step ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
<dl><div><dt>Wants</dt><dd>${esc(l.want)}</dd></div><div><dt>Came from</dt><dd>${esc(l.src)}</dd></div><div><dt>Phone</dt><dd>${esc(l.phone)}</dd></div>${l.email ? `<div><dt>Email</dt><dd>${esc(l.email)}</dd></div>` : ''}<div><dt>Next step</dt><dd>${esc(l.next)}</dd></div></dl>
<form id="fd"><label>Set a Follow-Up<input type="datetime-local" name="d" required></label><button class="btn line">Set</button></form>
<form id="nt"><label>Add a Note<textarea name="n" rows="2" maxlength="500" required placeholder="What did you talk about?"></textarea></label><button class="btn">Save Note</button></form>
<h3>History</h3><ol>${l.log.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ol>`;
  sheet.querySelector('.x').addEventListener('click', () => sheet.close());
  const redo = text => { drawLead(l); draw(); say(text); };
  // setStep
  $('#mv').addEventListener('change', e => { l.step = +e.target.value; l.log.unshift(['Moved', `To ${STEPS[l.step]}`]); redo(`${l.name} moved to ${STEPS[l.step]}.`); $('#mv').focus(); });
  // setDate
  $('#fd').addEventListener('submit', e => { e.preventDefault(); const d = new Date(e.target.d.value), today = d.toDateString() === new Date().toDateString(); l.next = (today ? 'Today' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); l.log.unshift(['Follow-up set', l.next]); redo('Follow-up set.'); });
  // addNote
  $('#nt').addEventListener('submit', e => { e.preventDefault(); const n = e.target.n.value.trim(); if (!n) return; l.log.unshift(['Note', n]); redo('Note added.'); });
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-lead],[data-step],[data-view]'); if (!b) return;
  if (b.dataset.lead) { drawLead(LEADS.find(l => l.id === +b.dataset.lead)); sheet.showModal(); sheet.scrollTop = 0; return; }
  if (b.dataset.step) { const i = +b.dataset.step; state.step = state.step === i ? null : i; state.show = 10; draw(); $(`[data-step="${i}"]`).focus(); return; }
  state.view = b.dataset.view; document.querySelectorAll('[data-view]').forEach(v => v.setAttribute('aria-pressed', v === b)); draw();
});
['#q', '#want', '#src'].forEach(s => $(s).addEventListener('input', () => { state.show = 10; draw(); }));
$('#more').addEventListener('click', () => { state.show += 10; draw(); });
$('#clear').addEventListener('click', () => { state.step = null; ['#q', '#want', '#src'].forEach(s => { $(s).value = ''; }); draw(); });

const pop = $('#new'), form = pop.querySelector('form');
const openNew = () => { form.reset(); $('.err').textContent = ''; pop.showModal(); };
$('#add').addEventListener('click', openNew);
pop.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => pop.close()));
[sheet, pop].forEach(d => d.addEventListener('click', e => { if (e.target === d && d === sheet) d.close(); }));
// addLead
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
  const digits = v.phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  const err = !v.first || !v.last || !v.city ? 'Please fill in their name and city.' : digits.length !== 10 ? 'Please enter a 10-digit phone number.' : !v.ok && !v.email ? 'Please add an email, or check the box if they agreed to calls and texts.' : LEADS.some(l => l.phone.replace(/\D/g, '') === digits) ? 'You already have a lead with this phone number.' : '';
  $('.err').textContent = err; if (err) return;
  LEADS.unshift({ id: Math.max(...LEADS.map(l => l.id)) + 1, name: `${v.first} ${v.last}`, city: `${v.city}, ${v.state}`, want: v.want, src: v.src, step: 0, next: 'Today', mailOnly: !v.ok, phone: digits.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3'), email: v.email, log: [...(v.note ? [['Note', v.note]] : []), ['Came in', `From ${v.src}`]] });
  pop.close(); $('#clear').click(); say(`${v.first} ${v.last} was added.`);
});
draw();
if (location.hash === '#add') { history.replaceState(null, '', location.pathname); openNew(); }
