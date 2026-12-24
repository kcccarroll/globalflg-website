// Agent Backoffice. Design only: sample data, nothing is saved or sent.
// Developer: require a secure login on the server before this page loads, then fill it from the database.
const $ = s => document.querySelector(s);
// The sample data is set on this day. Developer: change it to new Date().
const TODAY = new Date(2026, 11, 28, 9, 5);
const h = new Date().getHours();
if ($('#day')) $('#day').textContent = TODAY.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
if ($('#hi')) $('#hi').textContent = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

const burger = $('.burger');
const setMenu = open => { document.body.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; };
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('open')));

const toast = $('.toast'); let timer;
const say = text => { toast.textContent = text; toast.hidden = false; clearTimeout(timer); timer = setTimeout(() => { toast.hidden = true; }, 3000); };
document.querySelectorAll('[data-soon]').forEach(b => b.addEventListener('click', () => { setMenu(false); say(`${b.dataset.soon} hasn’t been designed yet.`); }));

const boxes = [...document.querySelectorAll('.todo input')];
const count = () => { const n = boxes.filter(b => !b.checked).length; if ($('#left')) $('#left').textContent = n ? `${n} left` : 'All done!'; };
boxes.forEach(b => b.addEventListener('change', count)); count();

if ($('#copy')) $('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('https://' + $('#link').textContent); say('Your link is copied.'); }
  catch (e) { say('Couldn’t copy. Press and hold the link to copy it.'); }
});

// Shared by the pages that list people.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const ico = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const initial = l => l.name.replace(/^The /, '')[0].toUpperCase();
const contact = (l, big) => {
  const one = (href, icon, label) => `<a class="${big ? 'btn line' : 'ct'}" href="${esc(href)}" aria-label="${label} ${esc(l.name)}" title="${label}">${ico(icon)}${big ? label : ''}</a>`;
  const digits = l.phone.replace(/[^\d+]/g, '');
  return (l.mailOnly ? '' : one('tel:' + digits, 'phone', 'Call') + one('sms:' + digits, 'text', 'Text')) + (l.email ? one('mailto:' + l.email, 'mail', 'Email') : '');
};
const only = l => l.mailOnly ? '<small class="only">Email Only</small>' : '';
const usd = n => '$' + n.toLocaleString('en-US');

// Search
{
  const finder = $('.top .find'), input = finder.querySelector('input'), found = $('#found'), mag = $('.mag');
  const link = f => f[2] === 'Page' ? f[1] : `backoffice-${f[2] === 'Lead' ? 'leads' : 'clients'}.html#who-${encodeURIComponent(f[0])}`;
  const show = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { found.hidden = true; return; }
    const starts = f => f[0].toLowerCase().split(/[\s&]+/).some(w => w.startsWith(q)) ? 0 : 1;
    const hits = FIND.filter(f => (f[0] + ' ' + (f[2] === 'Page' ? f[3] : f[1])).toLowerCase().includes(q)).sort((a, b) => starts(a) - starts(b)).slice(0, 7);
    found.innerHTML = hits.map(f => `<a href="${esc(link(f))}"><span><b>${esc(f[0])}</b>${f[2] === 'Page' ? '' : esc(f[1])}</span><span class="tag ${f[2] === 'Lead' ? 'new' : f[2] === 'Client' ? 'ok' : 'bl'}">${f[2]}</span></a>`).join('') || '<p>Nothing found. Try a name, a city or a page.</p>';
    found.hidden = false;
  };
  input.addEventListener('input', show); input.addEventListener('focus', show);
  finder.addEventListener('submit', e => { e.preventDefault(); const a = !found.hidden && found.querySelector('a'); if (a) a.click(); });
  finder.addEventListener('keydown', e => {
    const all = [...found.querySelectorAll('a')], at = all.indexOf(document.activeElement);
    if (e.key === 'Escape') { found.hidden = true; input.focus(); found.hidden = true; }
    if (!found.hidden && all.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const n = at + (e.key === 'ArrowDown' ? 1 : -1); n < 0 ? input.focus() : all[Math.min(n, all.length - 1)].focus(); }
  });
  // The same page doesn't reload for a new # address, so do it here
  document.addEventListener('click', e => {
    const a = e.target.closest('.found a, .drop a'); if (a && a.hash && a.pathname === location.pathname) { e.preventDefault(); location.hash = a.hash; location.reload(); }
    if (!e.target.closest('.top .find, .mag')) { found.hidden = true; document.body.classList.remove('finding'); mag.setAttribute('aria-expanded', false); }
  });
  mag.addEventListener('click', () => { const on = document.body.classList.toggle('finding'); mag.setAttribute('aria-expanded', on); if (on) { setMenu(false); input.focus(); } });
  $('#seen').addEventListener('click', () => { document.querySelectorAll('.un').forEach(x => x.classList.remove('un')); $('#bell em').hidden = true; $('#bell').setAttribute('aria-label', 'Notifications, none new'); });
}
