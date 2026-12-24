// Tools. Everything is worked out on this page. Nothing typed here is saved or sent.
{
const val = i => Math.min(+i.value.replace(/[^\d]/g, '') || 0, 99999999);
const tidy = i => { i.value = val(i).toLocaleString('en-US'); };
const cov = $('#cov'), goal = $('#plan2');
const need = () => {
  const v = k => val(cov[k]), years = Math.min(v('years'), 50);
  const parts = [['Income', v('income') * years, 1], ['Home loan', v('home'), 1], ['Other debts', v('debt'), 1], ['School', v('school'), 1], ['Last costs', v('last'), 1], ['Already have', v('have') + v('save'), -1]];
  const all = parts.reduce((n, p) => n + (p[2] > 0 ? p[1] : 0), 0), sum = Math.max(0, all - parts[5][1]), about = Math.ceil(sum / 5000) * 5000;
  $('#need').textContent = usd(about);
  $('#say2').textContent = !all ? 'Fill in the boxes to see an amount.' : !sum ? 'What they already have may be enough. Check it again if life changes.' : `Enough to replace ${years} ${years === 1 ? 'year' : 'years'} of income and pay what’s owed.`;
  $('#parts').innerHTML = parts.map(([t, n, s]) => `<li><div><span>${t}</span><b>${s < 0 && n ? '−' : ''}${usd(n)}</b></div><div class="tr"><i class="${s < 0 ? 'gr' : ''}" style="width:${all ? Math.min(100, n / all * 100) : 0}%"></i></div></li>`).join('');
};
const plan = () => {
  const c = +goal.c2m.value, m = +goal.m2s.value, sales = val(goal.per) ? val(goal.earn) / val(goal.per) / (52 / 12) : 0, meets = sales / (m / 100), calls = meets / (c / 100);
  goal.querySelectorAll('.rng').forEach(l => { l.querySelector('output').textContent = l.querySelector('input').value + ' of 100'; });
  const up = n => Math.max(0, Math.ceil(n - 1e-9)), one = n => (Math.round(n * 10) / 10).toLocaleString('en-US');
  $('#fun').innerHTML = [[up(calls).toLocaleString('en-US'), 'Calls'], [up(meets).toLocaleString('en-US'), 'Meetings'], [one(sales), 'Sales']].map(([n, t]) => `<li><b>${n}</b>${t}</li>`).join('');
  $('#day2').innerHTML = val(goal.per) && val(goal.earn) ? `<b>That’s about ${up(calls / 5).toLocaleString('en-US')} calls a day,</b> five days a week.` : 'Fill in both amounts to see your plan.';
};
[[cov, need], [goal, plan]].forEach(([f, run]) => { const first = new FormData(f); f.addEventListener('input', run); f.addEventListener('focusin', e => { if (e.target.inputMode === 'numeric') e.target.select(); }); f.addEventListener('focusout', e => { if (e.target.inputMode === 'numeric') tidy(e.target); }); f.addEventListener('submit', e => e.preventDefault()); run(); });
$('#reset').addEventListener('click', () => { cov.querySelectorAll('input').forEach(i => { i.value = '0'; }); need(); cov.income.focus(); });
$('#print').addEventListener('click', () => print());

const GUIDE = [
  ['Get to Know Them', ['Who depends on you?', 'What do you do for work?', 'What matters most to you right now?']],
  ['Find What They Need', ['What do you already have, and through who?', 'What do you owe on your home and other debts?', 'What would your family want to keep the same?', 'How is everyone’s health?']],
  ['Show the Choices', ['Go over the good points and the limits of each', 'Ask what they can pay without stress', 'Explain what happens if payments stop']],
  ['Before You Go', ['Repeat back what they decided', 'Tell them what happens next', 'Set the next day and time', 'Ask who else could use your help']],
];
$('#mg').innerHTML = GUIDE.map(([t, l], i) => `<div><h3><i>${i + 1}</i>${t}</h3><ul class="chk">${l.map(x => `<li><label><input type="checkbox"><span class="box">${ico('check')}</span>${x}</label></li>`).join('')}</ul></div>`).join('');
const done = () => { const b = [...document.querySelectorAll('#mg input')]; $('#mc').textContent = `${b.filter(x => x.checked).length} of ${b.length}`; };
$('#mg').addEventListener('change', done); $('#again').addEventListener('click', () => { document.querySelectorAll('#mg input').forEach(x => { x.checked = false; }); done(); say('Ready for the next family.'); }); done();
}
