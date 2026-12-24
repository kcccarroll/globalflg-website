// Agent enrollment funnel (page: enroll.html).
//
// DEVELOPER: connect the database here. Set ENROLL_URL to an HTTPS endpoint you control. On Submit, the page POSTs one JSON object;
// see `row` in submit() for every field. Reply 2xx when saved, or 409 if that `id` is already saved; the thank-you page then shows.
// Any other reply asks the visitor to try again. The endpoint must validate every field and allow this site's origin (CORS).
// Never put a database password or secret key in this file: every visitor can read it.
// While ENROLL_URL is empty, nothing is sent and Submit says online enrollment isn't open yet.
const ENROLL_URL = '';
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
  let id, sending = false;
  const submit = async () => {
    if (!ENROLL_URL) { msg.textContent = 'Online enrollment isn’t open yet. Nothing was sent. Please call (800) 985-7824 to get started.'; return; }
    if (el('website').value) return finish(); // hidden field that only spam programs fill in
    if (sending) return;
    sending = true;
    msg.textContent = '';
    $('[data-next]').textContent = 'Sending…';
    id = id || crypto.randomUUID(); // the same id on a retry, so nobody is enrolled twice
    const v = n => el(n).value.trim(), yes = licensed(), list = n => [...form.querySelectorAll(`[name=${n}]:checked`)].map(i => i.value);
    const row = {
      id, first_name: v('first'), last_name: v('last'), email: v('email'), phone: v('phone'), home_state: v('state'), license_status: el('license').value,
      licensed_states: yes ? list('states') : [], producer_number: yes ? v('npn') : '', years_selling: yes ? v('years') : '', carriers: yes ? list('carriers') : [],
      license_timing: yes ? '' : v('timing'), weekly_hours: yes ? '' : v('hours'), sales_experience: yes ? '' : v('sales'),
      text_consent: el('optin').checked, text_consent_wording: el('optin').checked ? $('.optin span').textContent : '',
      documents_agreed: el('agree').checked ? [...form.querySelectorAll('.docs b')].map(b => b.textContent) : [], signature: v('signature'), signed_date: v('signed'),
      referring_agent: window.agentRef ? window.agentRef() : ''
    };
    try {
      const res = await fetch(ENROLL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row), signal: AbortSignal.timeout(20000) });
      if (!res.ok && res.status !== 409) throw new Error(res.status); // 409: this enrollment was already saved
      finish();
    } catch (e) {
      msg.textContent = 'We couldn’t send your enrollment. Please try again, or call (800) 985-7824.';
      $('[data-next]').textContent = 'Submit';
    }
    sending = false;
  };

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
