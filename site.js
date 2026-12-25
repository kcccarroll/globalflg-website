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

// Platform page: practice questions, and the umbrella that grows with the coverage sliders
const chat = document.querySelector('.oneday .chat');
if (chat) {
  const CARDS = [
    ['“I need to think about it.”', 'Of course. It’s a big decision. What’s the main thing you’d like to think over?'],
    ['“I already have it through work.”', 'That’s a great start! Do you know what happens to it if you change jobs?'],
    ['“I can’t afford it.”', 'I understand. What amount would feel comfortable each month?'],
    ['“Let me talk to my spouse.”', 'Absolutely, this is for both of you. When could the three of us talk together?'],
  ];
  const them = chat.querySelector('.them p'), me = chat.querySelector('.me'), say = me.querySelector('p'), dots = say.innerHTML;
  let at = 0;
  const pop = el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
  chat.querySelector('.reply').addEventListener('click', () => { say.textContent = CARDS[at][1]; pop(me); });
  chat.querySelector('.another').addEventListener('click', () => { at = (at + 1) % CARDS.length; them.textContent = CARDS[at][0]; say.innerHTML = dots; pop(them.parentElement); });
}
const need = document.querySelector('.need');
if (need) {
  const usd = n => '$' + n.toLocaleString('en-US'), scene = document.querySelector('.cover .scene'), sum = () => {
    const [pay, yrs, home] = ['pay', 'yrs', 'home'].map(k => +need.elements[k].value), outs = need.querySelectorAll('output'), total = pay * yrs + home;
    [usd(pay), yrs, usd(home)].forEach((v, i) => { outs[i].textContent = v; });
    scene.querySelector('.amount b').textContent = usd(total);
    scene.style.setProperty('--u', (.72 + .4 * Math.min(1, Math.sqrt(total / 3e6))).toFixed(3));
  };
  need.addEventListener('input', sum); need.addEventListener('submit', e => e.preventDefault()); sum();
}

// Privacy Policy and Terms: the section list closes on phones and marks the section being read
const toc = document.querySelector('.toc');
if (toc) {
  const small = matchMedia('(max-width:800px)'), links = [...toc.querySelectorAll('a')], heads = links.map(a => document.querySelector(a.getAttribute('href')));
  if (small.matches) toc.open = false;
  const mark = () => {
    let at = heads.findLastIndex(h => h.getBoundingClientRect().top < 90);
    if (innerHeight + scrollY >= document.querySelector('.policy').getBoundingClientRect().bottom + scrollY) at = heads.length - 1;
    const now = links[Math.max(0, at)], old = toc.querySelector('[aria-current]');
    if (now === old) return;
    if (old) old.removeAttribute('aria-current');
    now.setAttribute('aria-current', 'true');
    if (!small.matches) { const box = toc.querySelector('ol'); box.scrollTop = now.offsetTop - box.offsetTop - box.clientHeight / 2; }
  };
  addEventListener('scroll', mark, { passive: true }); mark();
  toc.addEventListener('click', e => { if (small.matches && e.target.closest('a')) toc.open = false; });
}

// Opportunity page: the house lights up one room at a time, or the room someone points to
const tour = document.querySelector('.tourit');
if (tour) {
  const light = n => {
    tour.classList.toggle('touring', !!n);
    tour.querySelectorAll('[data-n]').forEach(e => e.classList.toggle('lit', e.dataset.n === String(n)));
    tour.querySelectorAll('li').forEach(e => e.querySelector('button').setAttribute('aria-pressed', e.dataset.n === String(n)));
  };
  let n = 0, timer = 0;
  const stop = () => { clearInterval(timer); timer = -1; };
  const pick = e => { const at = e.target.closest('[data-n]'); if (at) { stop(); light(at.dataset.n); } };
  ['pointermove', 'click', 'focusin'].forEach(k => tour.addEventListener(k, pick));
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) new IntersectionObserver(([v]) => {
    if (timer === -1) return;
    clearInterval(timer); timer = 0;
    if (v.isIntersecting) timer = setInterval(() => light(n = n % 8 + 1), 2600);
  }, { threshold: .3 }).observe(tour.querySelector('.house'));
}
