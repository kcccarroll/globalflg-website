// Commissions. Design only: every name and amount is made up, and the amounts don't show FreedomLife's real commission rates.
// Developer: load the signed-in agent's payments. Every total on this page is added up from PAYDAYS and YEAR.
const KINDS = ['New Policies', 'Renewals', 'Team', 'Taken Back'], TAG = ['ok', 'bl', 'pu', 'new'];
// payday, status, [who, what for, kind, amount, waiting on]
const PAYDAYS = [
  { date: 'Waiting', status: 'wait', items: [['Marcus H.', 'Final Expense', 0, 470, 'Deliver the policy'], ['Angela R.', 'Term Life', 0, 500, 'Waiting on the first payment']] },
  { date: 'Friday, Jan 1', status: 'next', items: [['Dev S.', 'Term Life', 0, 530], ['Jordan K.', 'Your team', 2, 350], ['Isabel G.', 'Whole Life', 1, 300]] },
  { date: 'Dec 25', status: 'paid', items: [['Angela R.', 'Term Life', 0, 760], ['Oscar L.', 'Indexed Universal Life', 1, 210]] },
  { date: 'Dec 18', status: 'paid', items: [['Dev S.', 'Term Life', 0, 870], ['Riley M.', 'Your team', 2, 500], ['Vince O.', 'Policy canceled early', 3, -250]] },
  { date: 'Dec 11', status: 'paid', items: [['Christine A.', 'Whole Life', 0, 1100], ['Nate C.', 'Term Life', 1, 140]] },
  { date: 'Dec 4', status: 'paid', items: [['Jordan K.', 'Your team', 2, 290], ['Joel P.', 'Term Life', 0, 270], ['Amy F.', 'Indexed Universal Life', 1, 270], ['Tanya B.', 'Children’s Life', 0, 150]] },
];
const YEAR = [['Jan', 1850], ['Feb', 2100], ['Mar', 2340], ['Apr', 2980], ['May', 2720], ['Jun', 3150], ['Jul', 2890], ['Aug', 3620], ['Sep', 3880], ['Oct', 4760], ['Nov', 4120]];
// client, policy, paid up front, earned so far
const ADVANCES = [['Christine A.', 'Whole Life', 1100, 92], ['Dev S.', 'Term Life', 870, 73], ['Angela R.', 'Term Life', 760, 63], ['Sam and Lee W.', 'Term Life', 940, 705]];

const cash = n => (n < 0 ? '−' : '') + usd(Math.abs(n));
const sum = a => a.reduce((s, x) => s + x[3], 0);
const PAID = PAYDAYS.filter(d => d.status === 'paid'), next = PAYDAYS.find(d => d.status === 'next'), wait = PAYDAYS.find(d => d.status === 'wait');
const all = PAID.flatMap(d => d.items.map(x => ({ x, date: d.date })));
const month = sum(all.map(p => p.x));
$('#nd').textContent = next.date; $('#na').textContent = usd(sum(next.items)); $('#wa').textContent = usd(sum(wait.items)); $('#ow').textContent = usd(sum(next.items) + sum(wait.items));
$('#mo').textContent = usd(month);
const bars = [...YEAR, ['Dec', month]], most = Math.max(...bars.map(b => b[1]));
$('#yr').textContent = usd(bars.reduce((s, b) => s + b[1], 0));
$('#chart').innerHTML = bars.map(([m, v], i) => `<li tabindex="0" aria-label="${m}: ${usd(v)}"><span class="tip">${m} <b>${usd(v)}</b></span><span class="bar" style="height:${v / most * 92}%">${i === 11 ? `<i>${usd(v)}</i>` : ''}</span><small>${m}</small></li>`).join('');

let kind = null;
const draw = () => {
  const q = $('#q').value.trim().toLowerCase();
  const list = all.filter(p => (kind === null || p.x[2] === kind) && (!q || p.x[0].toLowerCase().includes(q)));
  $('#kinds').innerHTML = KINDS.map((k, i) => `<button type="button" data-kind="${i}" aria-pressed="${kind === i}"><b>${cash(sum(all.filter(p => p.x[2] === i).map(p => p.x)))}</b><span>${k}</span></button>`).join('');
  $('#title').textContent = `${kind === null ? 'Every Payment' : KINDS[kind]} (${list.length})`;
  $('#out').innerHTML = list.length ? `<table class="pt"><thead><tr><th scope="col">From</th><th scope="col">Kind</th><th scope="col">Paid On</th><th scope="col" class="n">Amount</th></tr></thead><tbody>${list.map(({ x, date }) => `<tr><th scope="row"><div class="who"><span class="av">${esc(x[0][0])}</span><span>${esc(x[0])}<small>${esc(x[1])}</small></span></div></th><td><span class="tag ${TAG[x[2]]}">${KINDS[x[2]]}</span></td><td>${esc(date)}</td><td class="n${x[3] < 0 ? ' neg' : ''}">${cash(x[3])}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row" colspan="3">Total</th><td class="n">${cash(sum(list.map(p => p.x)))}</td></tr></tfoot></table>` : '';
  $('#out').hidden = !list.length; $('.none').hidden = !!list.length;
};
$('#days').innerHTML = PAYDAYS.map((d, i) => d.status === 'wait' ? '' : `<li><button type="button" data-day="${i}"><span><b>${esc(d.date)}</b><small class="${d.status}">${d.status === 'next' ? 'On the way' : 'Paid'}</small></span><strong>${cash(sum(d.items))}</strong>${ico('go')}</button></li>`).join('');
$('#unearned').textContent = `${usd(ADVANCES.reduce((s, a) => s + a[2] - a[3], 0))} left to earn`;
$('#adv').innerHTML = ADVANCES.map(([n, p, up, got]) => `<li><div><b>${esc(n)}</b><span>${esc(p)}</span></div><progress max="${up}" value="${got}" aria-label="${esc(n)}: earned so far">${got} of ${up}</progress><p><span>${usd(got)} earned</span><span>${usd(up)} paid up front</span></p></li>`).join('');

const sheet = $('#payday');
const lines = d => `<ul class="ln">${d.items.map(x => `<li><div><b>${esc(x[0])}</b><span>${esc(x[1])} · ${KINDS[x[2]]}</span>${x[4] ? `<em>${esc(x[4])}</em>` : ''}</div><strong class="${x[3] < 0 ? 'neg' : ''}">${cash(x[3])}</strong></li>`).join('')}</ul>`;
const openDay = d => {
  const coming = d === next;
  sheet.innerHTML = `<header><div><h2 id="dname">${coming ? 'What’s Coming' : `Payday: ${esc(d.date)}`}</h2><p>${coming ? 'Not paid yet' : 'Paid'}</p></div><button type="button" class="x" aria-label="Close">×</button></header>
${coming ? `<h3>${esc(d.date)}</h3>` : ''}${lines(d)}<p class="tot"><span>Total</span><b>${cash(sum(d.items))}</b></p>
${coming ? `<h3>Waiting on Something</h3>${lines(wait)}<p class="tot"><span>Total</span><b>${cash(sum(wait.items))}</b></p>` : '<p class="acts"><button type="button" class="btn" id="csv">Download</button><button type="button" class="btn line" id="askd">Ask About This</button></p>'}`;
  sheet.querySelector('.x').addEventListener('click', () => sheet.close());
  if (!coming) {
    $('#csv').addEventListener('click', () => {
      const cell = c => `"${String(c).replace(/"/g, '""').replace(/^[=+@-](?!\d)/, "'$&")}"`;
      const rows = [['From', 'For', 'Kind', 'Amount'], ...d.items.map(x => [x[0], x[1], KINDS[x[2]], x[3]]), ['Total', '', '', sum(d.items)]];
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
      a.download = `FreedomLife payday ${d.date}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Downloaded. It opens in Excel.');
    });
    $('#askd').addEventListener('click', () => { sheet.close(); openAsk(`${d.date} payday`); });
  }
  sheet.showModal(); sheet.scrollTop = 0;
};

const pop = $('#q1');
$('#which').innerHTML = '<option>Something else</option>' + PAYDAYS.filter(d => d.status !== 'wait').map(d => `<option>${esc(d.date)} payday</option>` + (d.status === 'paid' ? d.items.map(x => `<option>${esc(d.date)}: ${esc(x[0])}, ${cash(x[3])}</option>`).join('') : '')).join('') + wait.items.map(x => `<option>Waiting: ${esc(x[0])}, ${cash(x[3])}</option>`).join('');
const link = () => { $('#mailq').href = `mailto:Support@GlobalFLG.com?subject=${encodeURIComponent('Commission question: ' + $('#which').value)}&body=${encodeURIComponent($('#msg').value)}`; };
const openAsk = v => { $('#msg').value = ''; $('#which').value = v; link(); pop.showModal(); };
$('#which').addEventListener('change', link); $('#msg').addEventListener('input', link);
$('#ask').addEventListener('click', () => openAsk('Something else'));
pop.querySelector('form').addEventListener('submit', e => e.preventDefault());
pop.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => pop.close()));
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
$('#see').addEventListener('click', () => openDay(next));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-kind],[data-day]'); if (!b) return;
  if (b.dataset.day) return openDay(PAYDAYS[b.dataset.day]);
  const i = +b.dataset.kind; kind = kind === i ? null : i; draw(); $(`[data-kind="${i}"]`).focus();
});
$('#q').addEventListener('input', draw);
$('#clear').addEventListener('click', () => { kind = null; $('#q').value = ''; draw(); });
draw();
