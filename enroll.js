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

  // The photo and words beside the form, one for each step
  const tales = {
    about: [0, 'Your future starts here!', 'Five quick steps to launch your agency.'],
    license: [1, 'Everyone starts somewhere.', 'Licensed or brand new, there’s a place for you here.'],
    licensed: [2, 'You bring the experience.', 'We’ll bring the tools, training and support.'],
    new: [2, 'We’ll be right beside you.', 'You’ll have real people to guide you along the way.'],
    sign: [3, 'Protect what matters most.', 'Families everywhere need someone like you.'],
    check: [4, 'You’re almost there!', 'One last look and you’re done.'],
    done: [4, 'Welcome to FreedomLife!', 'We can’t wait to meet you.']
  };
  const story = name => {
    const [n, title, text] = tales[name], tale = document.querySelector('.tale');
    tale.querySelectorAll('img').forEach((img, k) => img.classList.toggle('on', k === n));
    tale.querySelector('b').textContent = title;
    tale.querySelector('p').textContent = text;
  };

  const show = (i, focus = true) => {
    at = i;
    const steps = path(), name = steps[at];
    form.querySelectorAll('fieldset').forEach(f => { f.hidden = f.dataset.step !== name; });
    msg.textContent = '';
    $('.count').textContent = `Step ${at + 1} of ${steps.length}`;
    form.querySelectorAll('.miles li').forEach((li, n) => { li.className = n < at ? 'past' : n === at ? 'here' : ''; });
    story(name);
    $('[data-back]').hidden = at === 0;
    $('[data-next] span').textContent = name === 'check' ? 'Submit' : 'Continue';
    if (name === 'sign') el('signed').value = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    if (name === 'check') summary();
    if (focus) { step(name).querySelector('h1').focus({ preventScroll: true }); scrollTo({ top: 0 }); }
  };

  const summary = () => {
    const v = n => el(n).value;
    const rows = [['Name', `${v('first')} ${v('last')}`], ['Email', v('email')], ['Phone', v('phone')], ['State', v('state')], ['Licensed', v('license')]]
      .concat(licensed() ? [['Licensed in', all('states')], ['Producer Number', v('npn')], ['Years selling', v('years')], ['Carriers', all('carriers')]] : [])
      .concat([['Text messages', el('optin').checked ? 'Yes' : 'No'], ['Signed by', v('signature')], ['Date signed', v('signed')], ['Referring agent', window.agentRef ? window.agentRef() : '']]);
    $('.sum').replaceChildren(...rows.filter(r => r[1]).flatMap(([k, t]) => ['dt', 'dd'].map((tag, i) => Object.assign(document.createElement(tag), { textContent: i ? t : k }))));
  };

  const finish = () => {
    form.querySelectorAll('fieldset,.miles,.count,.nav,.login-msg').forEach(e => { e.hidden = true; });
    $('.finish h1').textContent = `Thank you, ${el('first').value}!`;
    const steps = [['We’ll call you', 'Someone from our team will get in touch to welcome you and answer questions.'],
      licensed() ? ['Get contracted', 'We’ll help you set up a contract with each carrier you want to sell for.'] : ['Get licensed', 'We’ll help you get started on your life insurance license.'],
      ['Train and start selling', 'Work through your training with an experienced agent to guide you.']];
    $('.next').replaceChildren(...steps.map(([t, d]) => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = t; li.append(b, d); return li; }));
    $('.finish').hidden = false;
    story('done');
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      const party = Object.assign(document.createElement('div'), { className: 'yay' });
      party.setAttribute('aria-hidden', 'true');
      for (let n = 0; n < 70; n++) {
        const bit = document.createElement('i');
        bit.style.cssText = `left:${Math.random() * 100}%;background:${['#4a70e0', '#ff8a78', '#f7bb3c', '#35c46f', '#8fb2ff'][n % 5]};animation-delay:${Math.random() * 1.2}s;animation-duration:${2.4 + Math.random() * 1.8}s;--spin:${Math.round(Math.random() * 900 - 450)}deg`;
        party.append(bit);
      }
      document.body.append(party);
      setTimeout(() => party.remove(), 6000);
    }
    $('.finish h1').focus({ preventScroll: true }); scrollTo({ top: 0 });
  };
  let id, sending = false;
  const submit = async () => {
    if (!ENROLL_URL) { msg.textContent = 'Online enrollment isn’t open yet. Nothing was sent. Please call (800) 421-2041 to get started.'; return; }
    if (el('website').value) return finish(); // hidden field that only spam programs fill in
    if (sending) return;
    sending = true;
    msg.textContent = '';
    $('[data-next] span').textContent = 'Sending…';
    id = id || crypto.randomUUID(); // the same id on a retry, so nobody is enrolled twice
    const v = n => el(n).value.trim(), yes = licensed(), list = n => [...form.querySelectorAll(`[name=${n}]:checked`)].map(i => i.value);
    const row = {
      id, first_name: v('first'), last_name: v('last'), email: v('email'), phone: v('phone'), home_state: v('state'), license_status: el('license').value,
      licensed_states: yes ? list('states') : [], producer_number: yes ? v('npn') : '', years_selling: yes ? v('years') : '', carriers: yes ? list('carriers') : [],
      terms_agreed: el('terms').checked, text_consent: el('optin').checked, text_consent_wording: el('optin').checked ? $('.sms span').textContent : '',
      documents_acknowledged: el('agree').checked ? [...form.querySelectorAll('.docs b')].map(b => b.textContent) : [], signature: v('signature'), signed_date: v('signed'),
      referring_agent: window.agentRef ? window.agentRef() : ''
    };
    try {
      const res = await fetch(ENROLL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row), signal: AbortSignal.timeout(20000) });
      if (!res.ok && res.status !== 409) throw new Error(res.status); // 409: this enrollment was already saved
      finish();
    } catch (e) {
      msg.textContent = 'We couldn’t send your enrollment. Please try again, or call (800) 421-2041.';
      $('[data-next] span').textContent = 'Submit';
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
