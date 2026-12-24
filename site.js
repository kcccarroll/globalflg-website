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
const login = document.querySelector('.login-box');
if (login) login.addEventListener('submit', e => {
  e.preventDefault();
  login.querySelector('#password').value = '';
  login.querySelector('.login-msg').innerHTML = 'Online login isn’t open yet. For help, call <a href="tel:+18009857824">(800) 985-7824</a>.';
});
