// My Profile & Settings. Design only: nothing is saved.
// Developer: save each form for the signed-in agent. Handle passwords, two-step sign in and bank details through the secure login and payment services, never on this page.
{
const me = $('#me');
me.addEventListener('submit', e => { e.preventDefault(); const n = me.name.value.trim(); if (!n) { me.name.focus(); say('Please add your name.'); return; } $('#pn').textContent = n; $('#pt').textContent = me.title.value.trim(); if (!$('#face img')) $('#face').textContent = n[0].toUpperCase(); say('Your details were saved.'); });
$('#pic').addEventListener('change', e => { const file = e.target.files[0]; if (!file) return; const im = new Image(); im.alt = ''; im.onload = () => $('#face').replaceChildren(im); im.onerror = () => say('That picture didn’t open. Try a JPG or PNG.'); im.src = URL.createObjectURL(file); });
$('#goals').addEventListener('focusout', e => { if (e.target.value !== undefined && e.target.inputMode === 'numeric') e.target.value = (+e.target.value.replace(/\D/g, '') || 0).toLocaleString('en-US'); });
$('#goals').addEventListener('submit', e => { e.preventDefault(); say('Your goals were saved.'); });
document.querySelectorAll('.sws .sw').forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); say(`${b.dataset.t}: ${on ? 'on' : 'off'}.`); }));
document.querySelectorAll('[data-later]').forEach(b => b.addEventListener('click', () => say(`${b.dataset.later} will work once your login is connected.`)));
}
