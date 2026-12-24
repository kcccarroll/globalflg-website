// Clients. Design only: these people are made up, and changes last until the page is reloaded.
// Developer: CLIENTS is in backoffice-data.js. Replace it with the signed-in agent's clients, and save in reviewDone and addNote.
// Keep Social Security, bank and health details out of this page.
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
  if (c.due) $('#rd').addEventListener('click', () => { c.due = false; c.review = TODAY.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }); c.log.unshift(['Yearly review done', c.review]); redo('Review marked as done.'); });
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
const person = decodeURIComponent(location.hash).match(/^#who-(.+)$/), found = person && CLIENTS.find(c => c.name === person[1]);
if (found) { history.replaceState(null, '', location.pathname); drawClient(found); sheet.showModal(); }
