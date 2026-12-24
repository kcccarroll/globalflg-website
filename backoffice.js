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
$('.top .find').addEventListener('submit', e => { e.preventDefault(); say('Search hasn’t been connected yet.'); });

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
