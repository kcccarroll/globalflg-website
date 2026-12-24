// Agent enrollment funnel. PREVIEW: answers stay in this page. Nothing is sent or saved until a secure system is connected in submit().
(() => {
  const form = document.querySelector('.enroll'), $ = q => form.querySelector(q), msg = $('.login-msg');
  const el = n => form.elements[n];
  const licensed = () => el('license').value === 'Yes';
  const path = () => ['about', 'license', licensed() ? 'licensed' : 'new', 'sign', 'check'];
  const all = n => [...form.querySelectorAll(`[name=${n}]:checked`)].map(i => i.value).join(', ');
  const step = n => $(`[data-step=${n}]`);
  let at = 0;

  const show = (i, focus = true) => {
    at = i;
    const steps = path(), name = steps[at];
    form.querySelectorAll('fieldset').forEach(f => { f.hidden = f.dataset.step !== name; });
    msg.textContent = '';
    $('.count').textContent = `Step ${at + 1} of ${steps.length}`;
    $('.bar i').style.width = `${(at + 1) / steps.length * 100}%`;
    $('[data-back]').hidden = at === 0;
    $('[data-next]').textContent = name === 'check' ? 'Submit' : 'Continue';
    if (name === 'sign') el('signed').value = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    if (name === 'check') summary();
    if (focus) { step(name).querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); }
  };

  const summary = () => {
    const v = n => el(n).value;
    const rows = [['Name', `${v('first')} ${v('last')}`], ['Email', v('email')], ['Phone', v('phone')], ['State', v('state')], ['Licensed', v('license')]]
      .concat(licensed() ? [['Licensed in', all('states')], ['Producer Number', v('npn')], ['Years selling', v('years')], ['Carriers', all('carriers')]]
        : [['License timing', v('timing')], ['Time each week', v('hours')], ['Sales experience', v('sales')]])
      .concat([['Text messages', el('optin').checked ? 'Yes' : 'No'], ['Signed by', v('signature')], ['Date signed', v('signed')], ['Referring agent', window.agentRef ? window.agentRef() : '']]);
    $('.sum').replaceChildren(...rows.filter(r => r[1]).flatMap(([k, t]) => ['dt', 'dd'].map((tag, i) => Object.assign(document.createElement(tag), { textContent: i ? t : k }))));
  };

  // Keep OPEN false until enrollments are really received somewhere; true shows the finish screen.
  const OPEN = false;
  const finish = () => {
    form.querySelectorAll('fieldset,.bar,.count,.nav,.login-msg').forEach(e => { e.hidden = true; });
    $('.finish h1').textContent = `Thank you, ${el('first').value}!`;
    const steps = [['We’ll call you', 'Someone from our team will get in touch to welcome you and answer questions.'],
      licensed() ? ['Get contracted', 'We’ll help you set up a contract with each carrier you want to sell for.'] : ['Get licensed', 'We’ll help you get started on your life insurance license.'],
      ['Train and start selling', 'Work through your training with an experienced agent to guide you.']];
    $('.next').replaceChildren(...steps.map(([t, d]) => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = t; li.append(b, d); return li; }));
    $('.finish').hidden = false;
    $('.finish h1').focus({ preventScroll: true }); scrollTo({ top: 0 });
  };
  const submit = () => { if (OPEN) return finish(); msg.textContent = 'Online enrollment isn’t open yet. Nothing was sent. Please call (800) 985-7824 to get started.'; };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = path()[at];
    const bad = [...step(name).querySelectorAll('input,select')].find(i => !i.checkValidity());
    if (bad) return bad.reportValidity();
    if (name === 'licensed' && !all('states')) { msg.textContent = 'Choose at least one state where you’re licensed.'; return; }
    name === 'check' ? submit() : show(at + 1);
  });
  $('[data-back]').addEventListener('click', () => show(at - 1));
  show(0, false);
})();
