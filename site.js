const menu = document.querySelector('.menu');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; });

// Show the newest version: if this page came from the browser's saved copy and a newer one is published, refresh the saved files and reload once.
(async () => {
  try {
    const page = location.pathname + location.search;
    const fresh = await fetch(page, { cache: 'reload' });
    const published = Date.parse(fresh.headers.get('last-modified'));
    if (!fresh.ok || !(published > Date.parse(document.lastModified)) || sessionStorage.getItem('fresh:' + page) === String(published)) return;
    sessionStorage.setItem('fresh:' + page, published);
    const files = [...document.querySelectorAll('link[rel=stylesheet],script[src],img')].map(e => e.href || e.currentSrc || e.src).filter(u => u.startsWith(location.origin));
    await Promise.allSettled([...new Set(files)].map(u => fetch(u, { cache: 'reload' })));
    location.reload();
  } catch (e) {}
})();

// Agent Login: design only until the Agent Backoffice is connected. Nothing typed here is sent or saved.
const login = document.querySelector('.login-box:not(.enroll)');
if (login) login.addEventListener('submit', e => {
  e.preventDefault();
  login.querySelector('#password').value = '';
  login.querySelector('.login-msg').innerHTML = 'Online login isn’t open yet. For help, call <a href="tel:+18004212041">(800) 421-2041</a>.';
});

// Personal agent links: any page opened with ?ref=CODE remembers that agent's code for the enrollment page.
window.agentRef = () => { try { return localStorage.getItem('agentRef') || ''; } catch (e) { return ''; } };
try {
  const ref = new URLSearchParams(location.search).get('ref');
  if (ref && /^[A-Za-z0-9-]{2,30}$/.test(ref)) localStorage.setItem('agentRef', ref);
} catch (e) {}

// Show or hide the password on the login page
const peek = document.querySelector('.peek');
if (peek) peek.addEventListener('click', () => {
  const box = document.querySelector('#password'), show = box.type === 'password';
  box.type = show ? 'text' : 'password'; peek.textContent = show ? 'Hide' : 'Show'; peek.setAttribute('aria-pressed', show); box.focus();
});

// Platform page: the practice card that turns over, and the coverage sliders
const turn = document.querySelector('.turn');
if (turn) turn.addEventListener('click', () => {
  const over = turn.getAttribute('aria-pressed') !== 'true';
  turn.setAttribute('aria-pressed', over);
  turn.querySelector('.they').setAttribute('aria-hidden', over); turn.querySelector('.you').setAttribute('aria-hidden', !over);
});
const need = document.querySelector('.need');
if (need) {
  const usd = n => '$' + n.toLocaleString('en-US'), sum = () => {
    const [pay, yrs, home] = ['pay', 'yrs', 'home'].map(k => +need.elements[k].value), outs = need.querySelectorAll('output');
    [usd(pay), yrs, usd(home)].forEach((v, i) => { outs[i].textContent = v; });
    need.querySelector('p b').textContent = usd(pay * yrs + home);
  };
  need.addEventListener('input', sum); need.addEventListener('submit', e => e.preventDefault()); sum();
}
