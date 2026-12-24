// Clients. Design only: these people are made up, and changes last until the page is reloaded.
// Developer: replace CLIENTS with the signed-in agent's clients, and save in reviewDone and addNote.
// Keep Social Security, bank and health details out of this page.
const T = 'Term Life', W = 'Whole Life', U = 'Indexed Universal Life', F = 'Final Expense', C = 'Children’s Life';
// name, city, client since, phone ending, [policy, coverage, yearly premium], loved ones, last review, flags
const CLIENTS = [
  ['Angela R.', 'Atlanta, GA', 'Dec 2026', 44, [[T, 500000, 1320]], ['Daniel, husband', 'Mia, 9', 'Leo, 6'], 'Dec 2026', { moment: ['Turns 40 tomorrow', 'birthday'] }],
  ['The Parker Family', 'Atlanta, GA', 'Jan 2026', 61, [[T, 750000, 1680], [C, 25000, 180]], ['Chris and Dana, parents', 'Ella, 4'], 'Today, 2:00 PM', { due: 1, moment: ['1 year protected on Friday', 'year'] }],
  ['Marcus H.', 'Birmingham, AL', 'Dec 2026', 45, [[F, 20000, 840]], ['Renee, wife'], 'Dec 2026', { moment: ['Turns 62 next Tuesday', 'birthday'] }],
  ['Tanya B.', 'Savannah, GA', 'Dec 2026', 46, [[C, 30000, 300]], ['Noah, 2'], 'Dec 2026', {}],
  ['Joel P.', 'Tampa, FL', 'Dec 2026', 47, [[T, 400000, 960]], ['Erin, wife', 'Sam, 11'], 'Dec 2026', {}],
  ['Christine A.', 'Huntsville, AL', 'Dec 2026', 48, [[W, 150000, 2100]], ['Paige, daughter'], 'Dec 2026', {}],
  ['Dev S.', 'Marietta, GA', 'Dec 2026', 49, [[T, 600000, 1240]], ['Asha, wife', 'Ravi, 3'], 'Dec 2026', {}],
  ['Gloria M.', 'Mobile, AL', 'Mar 2024', 50, [[F, 15000, 780]], ['Three grown children'], 'Nov 2025', { due: 1, pay: 1 }],
  ['Will and Kate B.', 'Macon, GA', 'Jun 2023', 51, [[T, 1000000, 2280], [W, 100000, 1900]], ['Henry, 7', 'Rose, 5', 'June, 1'], 'Jun 2025', { due: 1 }],
  ['Oscar L.', 'Orlando, FL', 'Aug 2025', 52, [[U, 350000, 4200]], ['Elena, wife'], 'Aug 2026', {}],
  ['Patrice J.', 'Montgomery, AL', 'Feb 2025', 53, [[T, 300000, 690]], ['Jordan, 13'], 'Feb 2026', { pay: 1 }],
  ['Sam and Lee W.', 'Athens, GA', 'Sep 2024', 54, [[T, 800000, 1560]], ['Baby due in April'], 'Sep 2025', { due: 1 }],
  ['Ruth E.', 'Dothan, AL', 'May 2022', 55, [[F, 10000, 610]], ['Walter, husband'], 'May 2026', { mail: 1 }],
  ['Nate C.', 'Auburn, AL', 'Oct 2025', 56, [[T, 450000, 720], [C, 20000, 150]], ['Zoe, 5'], 'Oct 2026', {}],
  ['Isabel G.', 'Miami, FL', 'Apr 2025', 57, [[W, 200000, 2640]], ['Mateo, son', 'Lucia, daughter'], 'Apr 2026', {}],
  ['Curtis D.', 'Columbus, GA', 'Jul 2023', 58, [[T, 250000, 580]], ['Tina, wife'], 'Jul 2025', { due: 1 }],
  ['Amy F.', 'Hoover, AL', 'Nov 2024', 59, [[U, 500000, 5400]], ['Ben, husband', 'Kara, 15'], 'Nov 2026', {}],
  ['Leon T.', 'Jacksonville, FL', 'Jan 2025', 60, [[F, 25000, 990]], ['Denise, sister'], 'Jan 2026', {}],
].map(([name, city, since, ph, pol, loved, review, f], id) => ({ id, name, city, since, pol, loved, review, due: !!f.due, pay: !!f.pay, moment: f.moment, mailOnly: !!f.mail, phone: `(205) 555-01${ph}`, email: name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@example.com', log: [['Became a client', since]] }));

const usd = n => '$' + n.toLocaleString('en-US');
const total = (c, i) => c.pol.reduce((s, p) => s + p[i], 0);
const flags = c => (c.pay ? '<span class="tag new">Missed Payment</span>' : '') + (c.due ? '<span class="tag wt">Review Due</span>' : '') + (!c.pay && !c.due ? '<span class="tag ok">All Good</span>' : '');
const GROUPS = [['All Clients', () => true], ['Reviews Due', c => c.due], ['Missed Payments', c => c.pay], ['Moments Coming Up', c => c.moment]];
const state = { group: 0, show: 10 };

const matches = () => {
  const q = $('#q').value.trim().toLowerCase(), digits = q.replace(/\D/g, '');
  return CLIENTS.filter(c => GROUPS[state.group][1](c) && (!$('#want').value || c.pol.some(p => p[0] === $('#want').value)) &&
    (!q || `${c.name} ${c.city}`.toLowerCase().includes(q) || (digits.length > 2 && !/[a-z]/.test(q) && c.phone.replace(/\D/g, '').includes(digits))));
};
const draw = () => {
  const list = matches();
  $('#sum').textContent = `${CLIENTS.length} families trust you with $${(CLIENTS.reduce((s, c) => s + total(c, 1), 0) / 1e6).toFixed(1)} million in coverage.`;
  $('#groups').innerHTML = GROUPS.map(([t, f], i) => `<button type="button" data-group="${i}" aria-pressed="${state.group === i}"><b>${CLIENTS.filter(f).length}</b><span>${t}</span></button>`).join('');
  $('#title').textContent = `${GROUPS[state.group][0]} (${list.length})`;
  $('#out').innerHTML = list.length ? `<table class="lt2 cl"><thead><tr><th scope="col">Client</th><th scope="col">Policies</th><th scope="col">Coverage</th><th scope="col">Last Review</th><th scope="col">Status</th><th scope="col">Reach Out</th></tr></thead><tbody>${list.slice(0, state.show).map(c => `<tr><th scope="row"><div class="who"><span class="av">${esc(initial(c))}</span><span><button type="button" class="nm" data-client="${c.id}">${esc(c.name)}</button><small>${esc(c.city)}</small></span></div></th><td>${c.pol.map(p => esc(p[0])).join('<br>')}</td><td>${usd(total(c, 1))}</td><td>${esc(c.review)}</td><td><div class="tags">${flags(c)}</div></td><td><div class="cts">${contact(c)}${only(c)}</div></td></tr>`).join('')}</tbody></table>` : '';
  $('#out').hidden = !list.length; $('.none').hidden = !!list.length;
  $('#more').hidden = list.length <= state.show;
};
$('#moments').innerHTML = CLIENTS.filter(c => c.moment).map(c => `<li><span class="av">${esc(initial(c))}</span><div><button type="button" class="nm" data-client="${c.id}">${esc(c.name)}</button><p>${esc(c.moment[0])}</p></div><button type="button" class="mini" data-hello="${c.id}" aria-label="Say Hello to ${esc(c.name)}">Say Hello</button></li>`).join('');

const sheet = $('#client');
const drawClient = c => {
  sheet.innerHTML = `<header><span class="av">${esc(initial(c))}</span><div><h2 id="cname">${esc(c.name)}</h2><p>${esc(c.city)} · Client since ${esc(c.since)}</p></div><button type="button" class="x" aria-label="Close">×</button></header>
<div class="cts big">${contact(c, 1)}</div>${c.mailOnly ? '<p class="warn">Email only. This person hasn’t agreed to calls or texts.</p>' : ''}${c.pay ? '<p class="warn">A payment was missed. Reach out soon so they don’t lose their coverage.</p>' : ''}
<h3>Who They’re Protecting</h3><ul class="loved">${c.loved.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
<h3>Policies</h3>${c.pol.map(p => `<div class="pol"><b>${esc(p[0])}</b><span>${usd(p[1])} in coverage</span><small>${usd(p[2])} a year</small></div>`).join('')}
<h3>Yearly Review</h3><div class="rev"><p>${c.due ? `<b>Review due.</b> ${/^Today/.test(c.review) ? 'Meeting: ' : 'Last one: '}${esc(c.review)}` : `Last one: ${esc(c.review)}`}</p>${c.due ? '<button type="button" class="btn line" id="rd">Mark as Done</button>' : ''}</div>
<form id="nt"><label>Add a Note<textarea name="n" rows="2" maxlength="500" required placeholder="A new baby, a new home, a new job?"></textarea></label><button class="btn">Save Note</button></form>
<h3>History</h3><ol>${c.log.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ol>`;
  sheet.querySelector('.x').addEventListener('click', () => sheet.close());
  const redo = text => { drawClient(c); draw(); say(text); };
  // reviewDone
  if (c.due) $('#rd').addEventListener('click', () => { c.due = false; c.review = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }); c.log.unshift(['Yearly review done', c.review]); redo('Review marked as done.'); });
  // addNote
  $('#nt').addEventListener('submit', e => { e.preventDefault(); const n = e.target.n.value.trim(); if (!n) return; c.log.unshift(['Note', n]); redo('Note added.'); });
};

// Say Hello and Ask for a Referral open the agent's own text or email app with the message filled in. Nothing is sent from this page.
const pop = $('#hello');
const first = c => c.name.startsWith('The ') ? c.name.replace('The ', '').replace(' Family', ' family') : c.name.replace(/ \w\.$/, '');
const words = (c, kind) => ({
  birthday: `Happy birthday, ${first(c)}! I hope your day is full of the people you love. If you ever need anything, I’m here.`,
  year: `Hi, ${first(c)}! It’s been one year since you put your family’s protection in place. Thank you for trusting me. Has anything changed this year that we should talk about?`,
  refer: `Hi, ${first(c)}! Thank you for trusting me to help protect your family. If someone you care about could use the same help, I’d be glad to talk with them.`,
}[kind]);
let kind = 'birthday';
const links = () => {
  const c = CLIENTS[$('#who').value], m = encodeURIComponent($('#msg').value), s = encodeURIComponent({ birthday: 'Happy birthday!', year: 'One year protected', refer: 'Thank you' }[kind]);
  $('#send').innerHTML = `${c.mailOnly ? '' : `<a class="btn" href="sms:${c.phone.replace(/\D/g, '')}?&body=${m}">${ico('text')}Text</a>`}<a class="btn${c.mailOnly ? '' : ' line'}" href="mailto:${esc(c.email)}?subject=${s}&body=${m}">${ico('mail')}Email</a>`;
  $('#hint').textContent = `This opens your own ${c.mailOnly ? 'email' : 'text or email'} app. You press send.`;
};
const write = () => { $('#msg').value = words(CLIENTS[$('#who').value], kind); links(); };
const openHello = (id, k) => { kind = k; $('#htitle').textContent = k === 'refer' ? 'Ask for a Referral' : `Say Hello to ${CLIENTS[id].name}`; $('#who').innerHTML = CLIENTS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join(''); $('#who').value = id; $('#wl').hidden = k !== 'refer'; write(); pop.showModal(); };
$('#who').addEventListener('change', write); $('#msg').addEventListener('input', links);
$('#refer').addEventListener('click', () => openHello(0, 'refer'));
pop.querySelector('.x').addEventListener('click', () => pop.close());
pop.querySelector('form').addEventListener('submit', e => e.preventDefault());
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

document.addEventListener('click', e => {
  const b = e.target.closest('[data-client],[data-group],[data-hello]'); if (!b) return;
  if (b.dataset.client) { drawClient(CLIENTS[b.dataset.client]); sheet.showModal(); sheet.scrollTop = 0; }
  else if (b.dataset.hello) openHello(+b.dataset.hello, CLIENTS[b.dataset.hello].moment[1]);
  else { const i = +b.dataset.group; state.group = state.group === i ? 0 : i; state.show = 10; draw(); $(`[data-group="${i}"]`).focus(); }
});
['#q', '#want'].forEach(s => $(s).addEventListener('input', () => { state.show = 10; draw(); }));
$('#more').addEventListener('click', () => { state.show += 10; draw(); });
$('#clear').addEventListener('click', () => { state.group = 0; $('#q').value = ''; $('#want').value = ''; draw(); });
draw();
const from = location.hash.match(/^#hello-([0-2])$/);
if (from) { history.replaceState(null, '', location.pathname); openHello(+from[1], CLIENTS[from[1]].moment[1]); }
