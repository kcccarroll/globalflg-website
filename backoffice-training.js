// Training. Design only: progress lasts until the page is reloaded.
// Developer: save each finished lesson for the signed-in agent. Have compliance approve all lesson wording before launch.
{
// title, minutes, points, try this, question, answers, right answer, why
const LESSONS = [
  ['Welcome to FreedomLife', 4, ['We help families protect what matters most. Every policy is a promise to someone’s family.', 'People come first. If a policy isn’t right for a family, tell them so.', 'You’re never alone. Your leader and Agent Support are a call away.'], 'Write down the name of one family you want to help, and why.', 'What should you do if a policy isn’t right for a family?', ['Tell them so', 'Sell it anyway', 'Wait and say nothing'], 0, 'Trust is the most important thing you have. Honest advice brings people back.'],
  ['The Five Kinds of Policies', 6, ['Term Life covers a set number of years. It’s often the lowest cost to start.', 'Whole Life can last a lifetime and builds cash value.', 'Indexed Universal Life can last a lifetime. Its cash value can grow based on a market index, and it has more moving parts to explain.', 'Final Expense is a smaller policy that helps with funeral and other last costs. Children’s Life starts coverage early.'], 'Explain Term Life to a friend in two sentences.', 'Which one covers a set number of years?', ['Whole Life', 'Term Life', 'Final Expense'], 1, 'Term Life lasts for a set term, such as 20 years.'],
  ['Finding People to Help', 5, ['Start with people you know. Let them know what you do, without pressure.', 'Ask happy clients who else could use the same help.', 'Always get permission before you call or text someone about insurance, and stop as soon as they ask you to.'], 'Make a list of 25 people to share your link with.', 'Someone asks you to stop texting them. What do you do?', ['Text once more', 'Call them instead', 'Stop right away'], 2, 'It’s respectful, and it’s the rule. Mark them as “do not contact” too.'],
  ['The First Conversation', 6, ['Ask more than you talk. “Who are you hoping to protect?” is a great first question.', 'Listen for what matters: income, a home, children, debts, and last wishes.', 'Repeat back what you heard, so they know you listened.', 'Agree on a next step, with a day and a time.'], 'Practice these three questions out loud: Who depends on you? What worries you most? What do you already have?', 'What should you do most in a first conversation?', ['Talk about prices', 'Listen', 'Fill out the application'], 1, 'You can’t help until you understand. Listening comes first.'],
  ['Finding the Right Fit', 7, ['Work out how much their family would need, and for how long. The calculator in Tools can help.', 'Pick a payment they can keep up. A policy only helps if it stays active.', 'Show the good points and the limits of each choice, in plain words.', 'If they already have a policy, never tell them to cancel it before a new one is approved and active.'], 'Use the calculator in Tools for your own family.', 'A client wants a new policy. When is it safe to talk about ending the old one?', ['Today', 'After the new one is approved and active', 'Before they apply'], 1, 'Ending it early could leave the family with nothing. Replacing a policy also has special forms and rules in most states.'],
  ['Finishing the Application', 6, ['Go through every question with the client. Write down exactly what they tell you.', 'Never guess, leave something out, or sign for someone else.', 'Tell them what happens next: a possible health exam, the carrier’s review, and the first payment.', 'When it’s approved, deliver the policy and go over it together.'], 'Walk through a practice application with your leader.', 'Your client isn’t sure about a health question. What do you do?', ['Leave it blank', 'Guess for them', 'Help them find the true answer'], 2, 'A wrong answer can cause a claim to be turned down when the family needs it most.'],
].map(([title, min, points, tryit, q, a, right, why], i) => ({ title, min, points, tryit, q, a, right, why, done: i < 3 }));
const POLICIES = [
  ['Term Life', 'Young families, and people with a home loan or other debts', 'A set number of years, such as 10, 20 or 30', 'No', 'It covers you during the years your family needs it most, usually at a lower cost to start.', ['Coverage ends when the term ends', 'A new policy later can cost more', 'Some can be changed to lifelong coverage']],
  ['Whole Life', 'People who want coverage that can last their whole life', 'Your whole life, as long as payments are made', 'Yes', 'The payment stays the same, and part of it builds cash value over time.', ['Costs more than Term Life for the same coverage', 'Cash value grows slowly at first', 'Borrowing from it can lower what your family gets']],
  ['Indexed Universal Life', 'People who want lifelong coverage and can handle some change', 'Your whole life, if it’s funded well', 'Yes', 'The cash value can grow based on a market index, and payments can be flexible.', ['Growth has a limit and isn’t guaranteed', 'Costs can go up over time', 'It can end early if it isn’t funded enough. Review it every year']],
  ['Final Expense', 'Older adults who don’t want to leave costs to their family', 'Your whole life, as long as payments are made', 'Usually', 'A smaller policy that can help with a funeral, medical bills and other last costs.', ['Smaller coverage amounts', 'Some have a waiting period before full coverage', 'Often no health exam, but there may be health questions']],
  ['Children’s Life', 'Parents and grandparents', 'Depends on the policy. Many can continue into adulthood', 'Often', 'It starts coverage early, while a child is young and healthy.', ['Make sure the parents are covered first', 'Smaller coverage amounts', 'Ask if the child can add more later']],
];
const CARDS = [
  ['“I need to think about it.”', 'Of course. It’s a big decision. What’s the main thing you’d like to think over? Maybe I can help you with it now.'],
  ['“I can’t afford it.”', 'I understand. What amount would feel comfortable each month? Let’s see what we can do with that.'],
  ['“I already have it through work.”', 'That’s a great start! Do you know what happens to it if you change jobs? Let’s check how much it covers.'],
  ['“I’m young and healthy.”', 'That’s often the best time to look, because cost usually depends on age and health. Who would you want to protect?'],
  ['“I don’t trust insurance.”', 'I hear that. What happened, if you don’t mind me asking? I’ll show you everything in writing, and you can take your time.'],
  ['“Let me talk to my spouse.”', 'Absolutely, this is for both of you. When could the three of us talk together?'],
];
const LIVE = [['Team Call', 'Wednesday, 4:00 PM', 'Video'], ['New Agent Welcome', 'Monday, Jan 4, 6:00 PM', 'Video'], ['Practice Night: First Conversations', 'Thursday, Jan 7, 6:30 PM', 'Video']];

const next = () => LESSONS.findIndex(l => !l.done);
const path = () => {
  const n = LESSONS.filter(l => l.done).length, at = next();
  $('#pc').textContent = `${n} of 6 done`; $('#pb').value = n; $('#pb').setAttribute('aria-label', `${n} of 6 lessons done`);
  $('#say').textContent = at < 0 ? 'You finished every lesson. We’re proud of you!' : `You’ve finished ${n} of 6 lessons. Next up: ${LESSONS[at].title}.`;
  $('#go').firstChild.textContent = at < 0 ? 'Go Over a Lesson' : 'Continue Learning';
  $('#lessons').innerHTML = LESSONS.map((l, i) => `<li class="${l.done ? 'dn3' : i === at ? 'nx3' : ''}"><button type="button" data-lesson="${i}"><i>${l.done ? ico('check') : i + 1}</i><b>${l.title}</b><span>${l.done ? 'Done' : i === at ? 'Next up' : l.min + ' minutes'}</span></button></li>`).join('');
};
const box = $('#lesson');
const openLesson = n => {
  const l = LESSONS[n];
  box.innerHTML = `<header><div><p class="sub">Lesson ${n + 1} of 6 · ${l.min} minutes</p><h2 id="ltitle">${l.title}</h2></div><button type="button" class="x" aria-label="Close">${ico('x')}</button></header><ul class="pts">${l.points.map(p => `<li><i>${ico('check')}</i>${p}</li>`).join('')}</ul><p class="tipbox"><b>Try this:</b> ${l.tryit}</p><fieldset><legend>Quick Check: ${l.q}</legend>${l.a.map((a, i) => `<button type="button" class="ans" data-a="${i}">${a}</button>`).join('')}</fieldset><p class="res" role="status"></p><p class="acts"><button type="button" class="btn" id="fin" disabled>${n < 5 ? 'Finish and Go to the Next Lesson' : 'Finish'}</button></p>`;
  box.querySelectorAll('.ans').forEach(b => b.addEventListener('click', () => {
    const ok = +b.dataset.a === l.right; box.querySelectorAll('.ans').forEach(x => x.classList.remove('yes', 'no')); b.classList.add(ok ? 'yes' : 'no');
    box.querySelector('.res').textContent = ok ? `That’s right! ${l.why}` : 'Not quite. Try again.'; if (ok) $('#fin').disabled = false;
  }));
  $('#fin').addEventListener('click', () => { l.done = true; path(); if (n < 5) openLesson(n + 1); else { box.close(); say(next() < 0 ? 'You finished every lesson!' : 'Lesson finished!'); } });
  if (!box.open) box.showModal(); box.scrollTop = 0; $('#ltitle').tabIndex = -1; $('#ltitle').focus();
};
box.addEventListener('click', e => { if (e.target.closest('.x') || e.target === box) box.close(); });
$('#go').addEventListener('click', () => openLesson(Math.max(next(), 0)));

let kind = 0, card = 0, turned = false;
const policy = () => {
  $('#kinds').innerHTML = POLICIES.map((p, i) => `<button type="button" data-kind="${i}" aria-pressed="${i === kind}">${p[0]}</button>`).join('');
  const [n, who, long2, cash, saying, know] = POLICIES[kind];
  $('#policy').innerHTML = `<div class="pol"><div><h3>${n}</h3><p class="saying">“${saying}”</p><dl><div><dt>Who It Helps</dt><dd>${who}</dd></div><div><dt>How Long It Lasts</dt><dd>${long2}</dd></div><div><dt>Builds Cash Value</dt><dd>${cash}</dd></div></dl></div><div class="know"><h3>Always Explain</h3><ul>${know.map(k => `<li>${k}</li>`).join('')}</ul><p class="hint">Details are different with every carrier and state.</p></div></div>`;
};
const flip = () => { const [a, b] = CARDS[card]; $('#flip').className = 'flip' + (turned ? ' on' : ''); $('#flip').innerHTML = `<small>${turned ? 'You could say' : 'They say'}</small><b>${turned ? b : a}</b><span>${turned ? 'Turn back' : 'Turn over'}</span>`; $('#ct').textContent = `${card + 1} of ${CARDS.length}`; };
$('#flip').addEventListener('click', () => { turned = !turned; flip(); });
$('#live').innerHTML = LIVE.map(([t, w, where]) => `<li><span class="ic sk">${ico('cal')}</span><div><b>${t}</b>${w} · ${where}</div></li>`).join('');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lesson],[data-kind],[data-step]'); if (!b) return; const v = b.dataset;
  if (v.lesson) openLesson(+v.lesson); else if (v.kind) { kind = +v.kind; policy(); $(`[data-kind="${kind}"]`).focus(); }
  else { card = (card + +v.step + CARDS.length) % CARDS.length; turned = false; flip(); }
});
path(); policy(); flip();
}
