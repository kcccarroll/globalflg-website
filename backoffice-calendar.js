// Calendar. Design only: made-up people, and changes last until the page is reloaded.
// Developer: load the signed-in agent's events, and save in addEvent, moveEvent, markDone and removeEvent.
const KINDS = ['Appointments', 'Follow-Ups', 'Yearly Reviews', 'Special Days', 'Paydays', 'Reminders'];
const ONE = ['Appointment', 'Follow-Up', 'Yearly Review', 'Special Day', 'Payday', 'Reminder'];
const L = 'leads', K = 'clients';
// day, time (blank = all day), minutes, kind, title, where, note, page the person is on
const EVENTS = [
  ['2026-12-02', '14:00', 60, 0, 'Christine A.', 'Video', 'Talked about Whole Life.', K], ['2026-12-08', '10:00', 60, 0, 'Dev S.', 'In Person', 'Signed his application.', K], ['2026-12-10', '16:30', 30, 0, 'Joel P.', 'Phone', '', K], ['2026-12-15', '11:00', 60, 0, 'Marcus H.', 'In Person', 'Final Expense.', K], ['2026-12-17', '13:00', 30, 0, 'Angela R.', 'Video', '', K], ['2026-12-22', '09:30', 60, 0, 'Denise W.', 'Video', 'Chose Whole Life.', L],
  ['2026-12-28', '09:30', 15, 1, 'Maria S.', 'Phone', 'New lead. Wants to protect two young kids.', L], ['2026-12-28', '11:00', 15, 1, 'James T.', 'Phone', 'Asked about Term Life last week.', L], ['2026-12-28', '14:00', 60, 2, 'The Parker Family', 'Video', 'First yearly review.', K], ['2026-12-28', '', 0, 5, 'Send Denise W. her application', '', 'Whole Life, ready to sign.', ''],
  ['2026-12-29', '09:00', 60, 0, 'Rachel V.', 'Video', '', L], ['2026-12-29', '10:00', 30, 0, 'Yvonne D.', 'Phone', '', L], ['2026-12-29', '15:30', 60, 0, 'Samir K.', 'Video', 'Business owner, two partners.', L], ['2026-12-29', '17:15', 15, 1, 'Hector V.', 'Phone', 'Best time to call is after 5.', L], ['2026-12-29', '', 0, 3, 'Angela R. turns 40', '', 'Send a birthday note.', K, 'Angela R.'],
  ['2026-12-30', '09:00', 30, 0, 'Beth O.', 'Phone', 'Twins, age 4.', L], ['2026-12-30', '13:00', 60, 0, 'Andre M.', 'In Person', 'Meeting at the library.', L], ['2026-12-30', '16:00', 30, 0, 'Team Call', 'Video', 'Jordan K. and Riley M.', ''],
  ['2026-12-31', '11:30', 60, 0, 'Holly S.', 'In Person', 'Bringing her husband.', L],
  ['2027-01-01', '10:00', 30, 0, 'Reggie T.', 'Phone', '', L], ['2027-01-01', '16:00', 30, 0, 'Kim C.', 'Phone', '', L], ['2027-01-01', '', 0, 3, 'The Parker Family: 1 year', '', 'One year protected. Send a note.', K, 'The Parker Family'],
  ['2027-01-04', '18:00', 60, 0, 'New Agent Welcome', 'Video', 'Live training.', ''], ['2027-01-07', '18:30', 60, 0, 'Practice Night', 'Video', 'Live training: first conversations.', ''],
  ['2027-01-04', '10:00', 15, 1, 'Paul R.', 'Phone', 'Asked for a call after the holidays.', L], ['2027-01-05', '', 0, 3, 'Marcus H. turns 62', '', 'Send a birthday note.', K, 'Marcus H.'], ['2027-01-06', '11:00', 30, 2, 'Gloria M.', 'Phone', 'Ask about the missed payment too.', K], ['2027-01-07', '17:00', 60, 2, 'Will and Kate B.', 'Video', 'New baby, June.', K], ['2027-01-12', '12:00', 60, 2, 'Sam and Lee W.', 'Video', 'Baby due in April.', K], ['2027-01-14', '15:00', 30, 2, 'Curtis D.', 'Phone', '', K], ['2027-01-21', '', 0, 5, 'Florida license expires', '', 'Renew it before this day.', ''],
  ...['2026-12-04', '2026-12-11', '2026-12-18', '2026-12-25', '2027-01-01', '2027-01-08', '2027-01-15', '2027-01-22', '2027-01-29'].map(d => [d, '', 0, 4, 'Payday', '', '', 'commissions']),
].map(([day, time, len, kind, title, where, note, page, who], id) => ({ id, day, time, len, kind, title, where, note, page, who: who || title, done: day < '2026-12-28' && kind < 3 }));

const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = k => { const [y, m, d] = k.split('-'); return new Date(y, m - 1, d); };
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3);
const clock = m => `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 || m >= 1440 ? 'AM' : 'PM'}`;
const when = e => e.time ? clock(mins(e.time)) : 'All Day';
const long = k => date(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const today = key(TODAY), off = new Set(), phone = matchMedia('(max-width:760px)');
let view = phone.matches ? 'day' : 'week', at = date(today);

const on = k => EVENTS.filter(e => e.day === k && !off.has(e.kind)).sort((a, b) => (a.time ? 1 : 0) - (b.time ? 1 : 0) || a.time.localeCompare(b.time));
const chip = (e, extra = '') => `<button type="button" class="ev k${e.kind}${e.done ? ' dn' : ''}${e.len <= 30 ? ' sh' : ''}" data-ev="${e.id}"${extra}><b>${esc(e.title)}</b><span>${when(e)}${e.where ? ` · ${esc(e.where)}` : ''}</span></button>`;
const row = e => `<li>${chip(e)}</li>`;

// Side by side when two things overlap
const lanes = list => {
  const out = []; let group = [], end = -1;
  const flush = () => { const n = Math.max(0, ...group.map(g => g.lane + 1)); group.forEach(g => { g.of = n; }); out.push(...group); group = []; };
  list.forEach(e => { const s = mins(e.time), f = s + Math.max(e.len, 30); if (s >= end) { flush(); end = -1; } let lane = 0; while (group.some(g => g.lane === lane && g.f > s)) lane++; group.push({ e, s, f, lane }); end = Math.max(end, f); });
  flush(); return out;
};
const grid = days => {
  const timed = days.flatMap(on).filter(e => e.time), H = 60;
  const from = Math.min(8, ...timed.map(e => Math.floor(mins(e.time) / 60))), to = Math.max(18, ...timed.map(e => Math.ceil((mins(e.time) + Math.max(e.len, 30)) / 60)));
  const now = TODAY.getHours() * 60 + TODAY.getMinutes();
  return `<div class="wk" style="--n:${days.length}"><div class="hd"><span></span>${days.map(k => `<button type="button" data-day="${k}" class="${k === today ? 'td' : ''}" aria-label="${long(k)}"><small>${date(k).toLocaleDateString('en-US', { weekday: 'short' })}</small><b>${date(k).getDate()}</b></button>`).join('')}</div>
<div class="ad"><span>All Day</span>${days.map(k => `<div>${on(k).filter(e => !e.time).map(e => chip(e)).join('')}</div>`).join('')}</div>
<div class="bd" style="height:${(to - from) * H}px"><div class="hr">${Array.from({ length: to - from }, (_, i) => `<span>${clock((from + i) * 60).replace(':00', '')}</span>`).join('')}</div>${days.map(k => `<div class="${k === today ? 'td' : ''}">${k === today ? `<i class="nl" style="top:${(now - from * 60) / 60 * H}px"></i>` : ''}${lanes(on(k).filter(e => e.time)).map(({ e, s, f, lane, of }) => chip(e, ` style="top:${(s - from * 60) / 60 * H + 1}px;height:${(f - s) / 60 * H - 3}px;left:${lane / of * 100}%;width:calc(${100 / of}% - 4px)"`)).join('')}</div>`).join('')}</div></div>`;
};
const list = days => days.map(k => [k, on(k)]).filter(([k, e]) => e.length || days.length === 1).map(([k, e]) => `<section class="ag"><h3 class="${k === today ? 'td' : ''}">${k === today ? 'Today, ' : ''}${long(k)}</h3>${e.length ? `<ul>${e.map(row).join('')}</ul>` : '<p class="free">Nothing planned. Enjoy the open time!</p>'}</section>`).join('') || '<p class="none">Nothing planned this week.</p>';
const month = () => {
  const first = new Date(at.getFullYear(), at.getMonth(), 1), start = plus(first, -first.getDay()), last = new Date(at.getFullYear(), at.getMonth() + 1, 0), n = Math.ceil((first.getDay() + last.getDate()) / 7) * 7;
  return `<div class="mo"><div class="wd">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<span>${d}</span>`).join('')}</div><div class="ds">${Array.from({ length: n }, (_, i) => {
    const d = plus(start, i), k = key(d), e = on(k), most = e.length > 3 ? 2 : 3;
    return `<div class="${d.getMonth() !== at.getMonth() ? 'ot' : ''}${k === today ? ' td' : ''}"><button type="button" class="nb" data-day="${k}" aria-label="${long(k)}, ${e.length} planned">${d.getDate()}</button>${e.slice(0, most).map(x => `<button type="button" class="ev k${x.kind}${x.done ? ' dn' : ''}" data-ev="${x.id}" title="${esc(x.title)}, ${when(x)}"><b>${esc(x.title)}</b></button>`).join('')}${e.length > most ? `<button type="button" class="mr" data-day="${k}">${e.length - most} more</button>` : ''}<span class="dots" aria-hidden="true">${e.slice(0, 4).map(x => `<i class="k${x.kind}"></i>`).join('')}</span></div>`;
  }).join('')}</div></div>`;
};
const draw = () => {
  const sun = plus(at, -at.getDay()), days = view === 'week' ? Array.from({ length: 7 }, (_, i) => key(plus(sun, i))) : [key(at)];
  const short = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  $('#title').textContent = view === 'month' ? at.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : view === 'week' ? `${short(sun)} to ${short(plus(sun, 6))}` : phone.matches ? short(at) : long(key(at));
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  $('#kinds').innerHTML = KINDS.map((k, i) => `<button type="button" data-kind="${i}" aria-pressed="${!off.has(i)}"><i class="k${i}"></i>${k}</button>`).join('');
  $('#out').innerHTML = view === 'month' ? month() : phone.matches ? list(days) : grid(days);
  const mine = EVENTS.filter(e => e.day === today && !e.done), people = mine.filter(e => e.time);
  $('#sum').textContent = people.length ? `You have ${people.length} ${people.length === 1 ? 'person' : 'people'} to talk with today.` : 'You’re all caught up for today.';
  $('#up').hidden = !mine.length;
  $('#upl').innerHTML = [...people].sort((a, b) => a.time.localeCompare(b.time)).concat(mine.filter(e => !e.time)).slice(0, 3).map(e => `<li><span class="av">${esc(initial({ name: e.title }))}</span><div><button type="button" class="nm" data-ev="${e.id}">${esc(e.title)}</button><p>${ONE[e.kind]}${e.where ? `, ${esc(e.where)}` : ''}</p></div><time>${when(e)}</time></li>`).join('');
};

const sheet = $('#event');
const text = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
const openEvent = e => {
  const link = e.page ? `<a class="btn line" href="backoffice-${e.page}.html${e.page === 'commissions' ? '' : '#who-' + encodeURIComponent(e.who)}">${{ leads: 'Open Lead', clients: 'Open Client', commissions: 'See Commissions' }[e.page]}</a>` : '';
  sheet.innerHTML = `<header><div><span class="tag k${e.kind}">${ONE[e.kind]}</span><h2 id="ename">${esc(e.title)}</h2></div><button type="button" class="x" aria-label="Close">×</button></header>
<dl><div><dt>Day</dt><dd>${long(e.day)}</dd></div><div><dt>Time</dt><dd>${when(e)}${e.time ? ` to ${clock(mins(e.time) + e.len)}` : ''}</dd></div>${e.where ? `<div><dt>Where</dt><dd>${esc(e.where)}</dd></div>` : ''}</dl>${e.note ? `<p class="nt2">${esc(e.note)}</p>` : ''}
<p class="acts">${e.kind === 4 ? '' : `<button type="button" class="btn" id="dn">${e.done ? 'Mark as Not Done' : 'Mark as Done'}</button>`}${link}</p>
${e.kind === 3 || e.kind === 4 ? '' : `<form id="mvf"><h3>Move to Another Time</h3><div class="two"><label>Day<input type="date" name="d" value="${e.day}" required></label><label>Time<select name="t">${$('#new [name=time]').innerHTML}</select></label></div><button class="btn line">Move</button></form>`}
<h3>More</h3><p class="acts"><button type="button" class="btn line" id="ics">Add to My Phone or Computer</button>${e.kind === 3 || e.kind === 4 ? '' : '<button type="button" class="btn line rm" id="rm">Remove</button>'}</p>`;
  sheet.querySelector('.x').addEventListener('click', () => sheet.close());
  // markDone
  if ($('#dn')) $('#dn').addEventListener('click', () => { e.done = !e.done; draw(); sheet.close(); say(e.done ? 'Marked as done.' : 'Marked as not done.'); });
  if ($('#mvf')) {
    $('#mvf select').value = e.time;
    // moveEvent
    $('#mvf').addEventListener('submit', v => { v.preventDefault(); e.day = v.target.d.value; e.time = v.target.t.value; if (e.time && !e.len) e.len = 30; e.done = false; at = date(e.day); draw(); sheet.close(); say(`Moved to ${long(e.day)}${e.time ? ', ' + when(e) : ''}.`); });
    // removeEvent
    $('#rm').addEventListener('click', b => { if (!b.target.dataset.sure) { b.target.dataset.sure = 1; b.target.textContent = 'Press Again to Remove'; return; } EVENTS.splice(EVENTS.indexOf(e), 1); draw(); sheet.close(); say('Removed.'); });
  }
  $('#ics').addEventListener('click', () => {
    const d = e.day.replace(/-/g, ''), t = m => String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0') + '00';
    const span = e.time ? [`DTSTART:${d}T${t(mins(e.time))}`, `DURATION:PT${e.len}M`] : [`DTSTART;VALUE=DATE:${d}`];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FreedomLife//Agent Backoffice//EN', 'BEGIN:VEVENT', `UID:${e.id}-${d}@globalflg.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, ...span, `SUMMARY:${text(ONE[e.kind] + ': ' + e.title)}`, ...(e.where ? [`LOCATION:${text(e.where)}`] : []), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'FreedomLife calendar.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Downloaded. Open it to add it to your calendar.');
  });
  sheet.showModal(); sheet.scrollTop = 0;
};
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

const pop = $('#new'), form = pop.querySelector('form'); let warned = '';
$('#people').innerHTML = [...new Set(EVENTS.filter(e => e.page && e.page !== 'commissions').map(e => e.who))].sort().map(n => `<option value="${esc(n)}">`).join('');
const openNew = () => { form.reset(); form.day.value = key(at); warned = ''; $('.err').textContent = ''; pop.showModal(); };
$('#add').addEventListener('click', openNew);
pop.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => pop.close()));
// addEvent
form.addEventListener('submit', e => {
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
  if (!v.title) { $('.err').textContent = 'Please say who or what this is for.'; return; }
  const s = v.time && mins(v.time), clash = v.time && EVENTS.find(x => x.day === v.day && x.time && !x.done && mins(x.time) < s + +v.len && mins(x.time) + x.len > s), sig = [v.day, v.time, v.len].join();
  if (clash && warned !== sig) { warned = sig; $('.err').textContent = `You already have ${clash.title} at ${when(clash)}. Press Save again to keep both.`; return; }
  const known = EVENTS.find(x => x.who === v.title) || {};
  EVENTS.push({ id: Math.max(...EVENTS.map(x => x.id)) + 1, day: v.day, time: v.time, len: v.time ? +v.len : 0, kind: +v.kind, title: v.title, where: +v.kind === 5 ? '' : v.where, note: v.note, page: known.page || '', who: v.title, done: false });
  off.delete(+v.kind); at = date(v.day); draw(); pop.close(); say(`${v.title} was added.`);
});

const go = n => { at = view === 'month' ? new Date(at.getFullYear(), at.getMonth() + n, 1) : plus(at, n * (view === 'week' ? 7 : 1)); draw(); };
$('#prev').addEventListener('click', () => go(-1)); $('#next').addEventListener('click', () => go(1));
$('#now').addEventListener('click', () => { at = date(today); draw(); });
phone.addEventListener('change', draw);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ev],[data-day],[data-kind],[data-view]'); if (!b) return;
  if (b.dataset.ev) openEvent(EVENTS.find(x => x.id === +b.dataset.ev));
  else if (b.dataset.day) { at = date(b.dataset.day); view = 'day'; draw(); }
  else if (b.dataset.view) { view = b.dataset.view; draw(); }
  else { const i = +b.dataset.kind; off.has(i) ? off.delete(i) : off.add(i); draw(); $(`[data-kind="${i}"]`).focus(); }
});
draw();
