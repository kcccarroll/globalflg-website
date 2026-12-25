// Contact box (pages: contact.html and agent-support.html).
//
// DEVELOPER: set CONTACT_URL to an HTTPS endpoint you control and Send Message POSTs one JSON object there; see `row` for every field.
// Reply 2xx when saved. The endpoint must validate every field and allow this site's origin (CORS). Never put a secret key in this file.
// While CONTACT_URL is empty, Send Message opens the visitor's own email app with the message filled in. Nothing is stored by this site.
const CONTACT_URL = '';
// Every message from both contact forms goes to this address.
const CONTACT_EMAIL = 'kevin@freedompath.com';
(() => {
  const form = document.querySelector('.write, .talkform'), msg = form.querySelector('.write-msg'), btn = form.querySelector('button');
  const v = n => form.elements[n].value.trim();
  const say = (text, to) => { msg.textContent = text; if (to) { const a = document.createElement('a'); a.href = 'mailto:' + to; a.textContent = to; msg.append(' ', a, ' or call (800) 421-2041.'); } };
  const names = form.elements.first ? ['first', 'last'] : ['name'];
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (v('website') || btn.disabled) return; // hidden field that only spam programs fill in
    for (const n of [...names, 'message']) if (!v(n)) { form.elements[n].value = ''; return form.reportValidity(); }
    const to = CONTACT_EMAIL;
    const row = { name: names.map(v).join(' '), email: v('email'), phone: v('phone'), subject: v('subject'), message: v('message'), send_to: to, referring_agent: window.agentRef ? window.agentRef() : '' };
    if (!CONTACT_URL) {
      const body = `${row.message}\n\n${row.name}\n${row.email}${row.phone ? '\n' + row.phone : ''}`.replace(/\r?\n/g, '\r\n');
      location.href = `mailto:${to}?subject=${encodeURIComponent('Website: ' + row.subject)}&body=${encodeURIComponent(body)}`;
      return say('Almost done! Your email app should open with your message ready. Press send there to finish. If it doesn’t open, email', to);
    }
    btn.disabled = true; say('Sending…');
    try {
      const res = await fetch(CONTACT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row), signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(res.status);
      form.reset(); say('Thank you! We got your message.');
    } catch (err) { say('We couldn’t send your message. Please try again, or email', to); }
    btn.disabled = false;
  });
})();
