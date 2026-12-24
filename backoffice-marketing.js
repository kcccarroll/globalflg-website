// Marketing. Design only: nothing is posted, sent or saved, and changes last until the page is reloaded.
// Developer: load the agent's details and links, let compliance set `approved` on each design and message, and run the follow-up plans on the server.
{
const ME = { name: 'Taylor Sample', title: 'Life Insurance Agent', phone: '(205) 555-0100', email: 'taylor.sample@example.com', lic: '', photo: null };
const LINKS = { fam: 'globalflg.com/contact.html?ref=SAMPLE', team: 'globalflg.com/?ref=SAMPLE' };
const KINDS = { social: ['Social Posts', 1080, 1080], flyer: ['Flyers', 1275, 1650], card: ['Business Cards', 1050, 600] };
const SMALL = 'Life insurance offered by licensed agents. Coverage and availability vary by state.';
// kind, for, name, look, photo, photo focus (across, down), main words, smaller words, words to post
const DESIGNS = [
  ['social', 'fam', 'Family First', 'photo', 'tech-family', .5, .25, 'Protect the people you love.', 'A short talk today can give your family peace of mind.', 'Who are you protecting? If something happened to you, would your family be okay? I’d be glad to help you find a plan that fits. Send me a message anytime.'],
  ['social', 'team', 'Join My Team', 'round', 'tech-agent', .5, .3, 'Help families. Build your own business.', 'I’m looking for good people to join my team.', 'I’m growing my team at FreedomLife. If you care about people and want a career helping families, let’s talk. Send me a message to learn more.'],
  ['social', 'fam', 'Hold On Tight', 'round', 'about-beach', .5, .4, 'Some things are worth protecting.', 'Let’s make a plan for the people who count on you.', 'The people who count on you deserve a plan. Let’s find one that fits your life and your budget.'],
  ['social', 'fam', 'Quick Question', 'plain', '', 0, 0, 'Is your family covered if you change jobs?', 'Many plans through work end when the job does. Let’s check yours.', 'Do you know what happens to your life insurance if you leave your job? Many plans through work end when the job does. I can help you check.'],
  ['social', 'fam', 'Growing Family', 'photo', 'tech-tablet', .6, .35, 'New baby? New plan.', 'As your family grows, your coverage should too.', 'A new baby changes everything, including how much protection your family needs. If it’s been a while since you looked at your coverage, let’s look together.'],
  ['social', 'team', 'Great People', 'plain', '', 0, 0, 'Great opportunities start with great people.', 'Let’s talk about joining FreedomLife.', 'Great opportunities start with great people. Know someone who loves helping others? I’d love to meet them.'],
  ['social', 'fam', 'For Grandparents', 'photo', 'about-family', .75, .3, 'A gift for the ones who come after you.', 'Coverage made for parents and grandparents.', 'You’ve spent your life taking care of your family. The right plan can keep taking care of them. I can help you find one that fits.'],
  ['social', 'fam', 'Ask Me Anything', 'plain', '', 0, 0, 'Got a question about life insurance? Ask me.', 'Straight answers, and no pressure.', 'What’s one thing you’ve always wondered about life insurance? Ask me below or send me a message.'],
  ['flyer', 'fam', 'Family Flyer', 'flyer', 'about-family', .5, .3, 'Peace of mind for the people you love.', 'Let’s find a plan that fits your family and your budget.', '', ['Coverage to help pay the bills and keep the home', 'Plans for parents, children and grandparents', 'Clear answers, with no pressure']],
  ['flyer', 'team', 'Hiring Flyer', 'flyer', 'contact-team', .5, .3, 'A career that helps families.', 'Join a team that wants to see you grow.', '', ['Training to help you get started', 'A team behind you', 'Tools to run your business']],
  ['flyer', 'fam', 'Event Flyer', 'flyer', 'support-team', .4, .3, 'Come say hello!', 'Add your day, time and place here.', '', ['Meet a local agent', 'Get your questions answered', 'Bring the whole family']],
  ['card', 'fam', 'Classic Card', 'card1', '', 0, 0, 'Scan to talk with me', '', ''],
  ['card', 'fam', 'Family Card', 'card2', 'tech-family', .55, .2, 'Here for your family.', '', ''],
].map(([kind, who, name, look, pic, fx, fy, main, sub, cap, list], id) => ({ id, kind, who, name, look, pic, fx, fy, main, sub, cap, list, approved: false }));
const MESSAGES = [
  ['Hello to a New Lead', 'text', 'Hi [First Name], it’s [Me] with FreedomLife. Thanks for asking about life insurance! When is a good time to talk today or tomorrow?'],
  ['Missed You', 'text', 'Hi [First Name], it’s [Me] with FreedomLife. Sorry I missed you! What day and time works best for a quick call?'],
  ['Appointment Reminder', 'text', 'Hi [First Name], just a reminder that we’re talking on [Day] at [Time]. Looking forward to it! [Me], FreedomLife'],
  ['Time for a Yearly Review', 'email', 'Hi [First Name],\n\nA lot can change in a year: a new home, a new baby, a new job. Let’s take a few minutes to make sure your coverage still fits your family.\n\nWhat day works best for you?\n\n[Me]\nFreedomLife\n[Phone]'],
  ['Ask for a Referral', 'email', 'Hi [First Name],\n\nThank you for trusting me with your family. If you know someone who could use the same help, would you share my link with them?\n\n[Link]\n\nIt means a lot.\n\n[Me]\nFreedomLife\n[Phone]'],
  ['Invite Someone to Join', 'email', 'Hi [First Name],\n\nI thought of you because you’re great with people. I work with FreedomLife, helping families protect what matters most, and I’m growing my team.\n\nWould you be open to a short talk to see if it’s a fit?\n\n[Team Link]\n\n[Me]\n[Phone]'],
];
const PLANS = [
  ['New Lead', 'Until they answer', 1, [['Right away', 'Text', 'Hello and thank you'], ['Day 2', 'Email', 'A little about you'], ['Day 4', 'Text', 'Good time to talk?'], ['Day 7', 'Email', 'Common questions, answered'], ['Day 14', 'Text', 'Still here to help']]],
  ['Appointment Reminders', 'Before every meeting', 1, [['Day before', 'Email', 'What we’ll talk about'], ['1 hour before', 'Text', 'See you soon']]],
  ['New Client Welcome', 'After a policy starts', 1, [['Day 1', 'Email', 'Welcome to FreedomLife'], ['Day 30', 'Text', 'Any questions?'], ['Day 60', 'Email', 'Know someone who needs help?']]],
  ['Birthdays', 'Every year', 0, [['On the day', 'Text', 'Happy birthday!']]],
  ['Yearly Review', 'Once a year', 0, [['30 days before', 'Email', 'Time for your review'], ['7 days before', 'Text', 'What day works best?']]],
].map(([name, when, on, steps]) => ({ name, when, on: !!on, steps }));
// source, leads, sold: matches the Leads page
const FROM = [['Website', 13, 3], ['Referral', 10, 2], ['Facebook', 8, 1], ['Community Event', 5, 0], ['Purchased Lead', 4, 0]];

const HEAD = '"Plus Jakarta Sans"', BODY = 'Inter', BLUE = '#243d91', INK = '#211f20', TEXT = '#4b4b55';
const pics = {};
const load = src => pics[src] = pics[src] || new Promise(done => { const im = new Image(); im.onload = () => done(im); im.onerror = () => done(null); im.src = src; });
const HEART = 'M12 2.500l8.500 3v6.500c0 4.700-3.400 8-8.500 10-5.100-2-8.500-5.300-8.500-10V5.500z';

const box = (c, x, y, w, hh, r) => { c.beginPath(); c.roundRect(x, y, w, hh, r); };
const cover = (c, im, x, y, w, hh, fx = .5, fy = .5) => { const s = Math.max(w / im.width, hh / im.height), a = w / s, b = hh / s; c.drawImage(im, (im.width - a) * fx, (im.height - b) * fy, a, b, x, y, w, hh); };
// Write words inside a box, making them smaller until they fit. Returns where the next line starts.
const words = (c, text, x, y, w, max, size, weight = 400, font = BODY, color = TEXT, align = 'left', gap = 1.22) => {
  let lines;
  for (; ; size -= 2) {
    c.font = `${weight} ${size}px ${font}`; lines = [];
    String(text).split('\n').forEach(p => { let line = ''; p.split(/\s+/).forEach(word => { const next = line ? line + ' ' + word : word; if (line && c.measureText(next).width > w) { lines.push(line); line = word; } else line = next; }); lines.push(line); });
    if (size <= 16 || (lines.length * size * gap <= max && lines.every(l => c.measureText(l).width <= w))) break;
  }
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'top';
  lines.forEach((l, i) => c.fillText(l, align === 'center' ? x + w / 2 : x, y + i * size * gap, w));
  return y + lines.length * size * gap;
};
const soft = (c, w, hh) => { const g = c.createLinearGradient(0, 0, w, hh); g.addColorStop(0, '#fff0ec'); g.addColorStop(.5, '#f7f8ff'); g.addColorStop(1, '#dbe6ff'); c.fillStyle = g; c.fillRect(0, 0, w, hh); };
const logo = (c, im, x, y, w) => im && c.drawImage(im, x, y, w, w * im.height / im.width);
const shield = (c, x, y, size, color, lineOnly) => { c.save(); c.translate(x, y); c.scale(size / 24, size / 24); const p = new Path2D(HEART); if (lineOnly) { c.strokeStyle = color; c.lineWidth = .5; c.stroke(p); } else { c.fillStyle = color; c.fill(p); } c.restore(); };
const face = (c, x, y, d) => {
  c.save(); c.beginPath(); c.arc(x + d / 2, y + d / 2, d / 2, 0, 7); c.clip();
  if (ME.photo) cover(c, ME.photo, x, y, d, d, .5, .2);
  else { c.fillStyle = '#dce6ff'; c.fillRect(x, y, d, d); c.fillStyle = BLUE; c.font = `700 ${d * .42}px ${HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((ME.name.trim()[0] || 'F').toUpperCase(), x + d / 2, y + d / 2 + d * .03); }
  c.restore();
};
const code = (c, link, x, y, size) => {
  const q = qrcode(0, 'M'); q.addData('https://' + link); q.make(); const n = q.getModuleCount(), cell = Math.floor(size / (n + 8)), pad = Math.floor((size - cell * n) / 2);
  c.fillStyle = '#fff'; c.fillRect(x, y, size, size); c.fillStyle = INK;
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(x + pad + k * cell, y + pad + r * cell, cell, cell);
};
const lic = () => ME.lic ? `License ${ME.lic}. ` : '';
const sign = (c, x, y, w) => { face(c, x, y, 104); words(c, ME.name, x + 128, y + 6, w - 128, 48, 38, 700, HEAD, INK); words(c, [ME.phone, ME.title].filter(Boolean).join('  ·  '), x + 128, y + 58, w - 128, 40, 28, 500, BODY, BLUE); };

const paint = async (canvas, d, main = d.main, sub = d.sub, wide) => {
  const [, W, H] = KINDS[d.kind], k = (wide || W) / W;
  const [im, lg] = await Promise.all([d.pic ? load(`img/${d.pic}.jpg`) : null, load('img/logo.png?v=4'), ...['800 40px ' + HEAD, '700 40px ' + HEAD, '400 30px ' + BODY, '500 30px ' + BODY, '600 30px ' + BODY].map(x => document.fonts.load(x).catch(() => 0))]);
  canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
  const c = canvas.getContext('2d'); c.scale(k, k); c.imageSmoothingQuality = 'high';
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  if (d.look === 'photo') {
    if (im) cover(c, im, 0, 0, W, 640, d.fx, d.fy);
    c.fillStyle = '#fff'; box(c, 0, 590, W, 600, 60); c.fill();
    logo(c, lg, 720, 922, 290);
    const y = words(c, main, 70, 638, 940, 130, 66, 800, HEAD, INK, 'left', 1.1); words(c, sub, 70, y + 12, 940, 86, 32); sign(c, 70, 894, 620);
  } else if (d.look === 'round') {
    soft(c, W, H); c.fillStyle = '#ffffff99'; c.beginPath(); c.arc(830, 270, 350, 0, 7); c.fill();
    if (im) { c.save(); c.beginPath(); c.arc(810, 300, 290, 0, 7); c.clip(); cover(c, im, 520, 10, 580, 580, d.fx, d.fy); c.restore(); }
    logo(c, lg, 70, 76, 330); const y = words(c, main, 70, 640, 940, 150, 68, 800, HEAD, INK, 'left', 1.1); words(c, sub, 70, y + 10, 940, 84, 32); sign(c, 70, 902, 940);
    shield(c, 70, 330, 250, '#ffffff'); shield(c, 70, 330, 250, '#9db4ee', 1); shield(c, 147, 398, 96, '#ff8b78');
  } else if (d.look === 'plain') {
    soft(c, W, H); shield(c, 560, 90, 700, '#ffffffa8'); logo(c, lg, 70, 76, 330);
    const y = words(c, main, 70, 270, 940, 370, 94, 800, HEAD, INK, 'left', 1.1); c.fillStyle = '#ff8b78'; box(c, 70, y + 18, 130, 10, 5); c.fill(); words(c, sub, 70, y + 62, 860, 140, 38);
    c.fillStyle = '#fff'; box(c, 46, 872, 988, 156, 40); c.fill(); sign(c, 76, 898, 900);
  } else if (d.look === 'flyer') {
    if (im) cover(c, im, 0, 0, W, 760, d.fx, d.fy);
    c.fillStyle = '#fff'; box(c, 0, 700, W, 1000, 70); c.fill(); c.fillStyle = '#fff'; box(c, 700, 640, 485, 124, 40); c.fill(); logo(c, lg, 752, 668, 380);
    let y = words(c, main, 90, 764, 1095, 170, 78, 800, HEAD, INK, 'left', 1.1); y = words(c, sub, 90, y + 12, 1095, 90, 36) + 30;
    d.list.forEach(t => { c.fillStyle = '#dff4e7'; c.beginPath(); c.arc(113, y + 22, 24, 0, 7); c.fill(); c.strokeStyle = '#147a45'; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(103, y + 23); c.lineTo(110, y + 30); c.lineTo(124, y + 14); c.stroke(); words(c, t, 158, y + 2, 1020, 44, 34, 500, BODY, INK); y += 66; });
    c.fillStyle = '#eaf0ff'; box(c, 60, 1290, 1155, 270, 44); c.fill(); face(c, 96, 1340, 170);
    words(c, ME.name, 296, 1338, 600, 56, 46, 700, HEAD, INK); words(c, ME.title, 296, 1396, 600, 40, 29); words(c, ME.phone, 296, 1440, 600, 46, 36, 600, BODY, BLUE); words(c, ME.email, 296, 1490, 600, 36, 27);
    code(c, LINKS[d.who], 960, 1310, 230);
  } else {
    if (d.look === 'card1') { soft(c, W, H); shield(c, 560, -60, 760, '#ffffffa8'); }
    else if (im) { c.save(); c.beginPath(); c.moveTo(640, 0); c.quadraticCurveTo(540, 300, 640, 600); c.lineTo(W, 600); c.lineTo(W, 0); c.clip(); cover(c, im, 570, 0, 480, 600, d.fx, d.fy); c.restore(); }
    logo(c, lg, 64, 62, 330);
    words(c, ME.name, 64, 226, 500, 64, 52, 800, HEAD, INK); words(c, ME.title, 64, 290, 500, 40, 27);
    c.fillStyle = '#ff8b78'; box(c, 64, 344, 90, 8, 4); c.fill();
    words(c, ME.phone, 64, 384, 500, 44, 32, 600, BODY, BLUE); words(c, ME.email, 64, 430, 500, 40, 26); if (ME.lic) words(c, 'License ' + ME.lic, 64, 474, 500, 30, 22);
    if (d.look === 'card1') { c.fillStyle = '#fff'; box(c, 668, 96, 310, 400, 34); c.fill(); code(c, LINKS.fam, 693, 118, 260); words(c, main, 690, 404, 266, 64, 27, 600, BODY, BLUE, 'center'); }
    else words(c, main, 64, 520, 480, 40, 28, 600, HEAD, BLUE);
  }
  if (d.kind !== 'card') words(c, lic() + SMALL, 60, d.kind === 'flyer' ? 1592 : 1040, W - 120, 30, d.kind === 'flyer' ? 23 : 20, 400, BODY, '#5b6070', 'center');
  canvas.setAttribute('aria-label', `${d.name}: ${main} ${sub}`);
};

const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); say(done); } catch (e) { say('Couldn’t copy. Select the words and copy them instead.'); } };
const get = (canvas, name) => canvas.toBlob(b => { if (!b) { say('Couldn’t make the picture. Please try again.'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Downloaded.'); }, 'image/png');

let kind = KINDS[location.hash.slice(1)] ? location.hash.slice(1) : '';
const gallery = () => {
  $('#kinds').innerHTML = [['', 'All'], ...Object.entries(KINDS).map(([k, v]) => [k, v[0]])].map(([k, t]) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${t}</button>`).join('');
  const show = DESIGNS.filter(d => (!kind || d.kind === kind) && (!$('#who').value || d.who === $('#who').value));
  $('#gal').innerHTML = show.map(d => `<li class="${d.kind}"><button type="button" data-make="${d.id}"><canvas></canvas><b>${d.name}</b><span>${KINDS[d.kind][0].replace(/s$/, '')} · ${d.who === 'fam' ? 'For Families' : 'For New Agents'}</span></button></li>`).join('') || '<li class="free">Nothing here yet.</li>';
  $('#gal').querySelectorAll('canvas').forEach((c, i) => paint(c, show[i], show[i].main, show[i].sub, 560));
};
const maker = $('#maker'); let cur;
const again = () => paint($('#big'), cur, $('#t1').value, $('#t2').value);
const open = d => {
  cur = d; $('#mname').textContent = d.name; $('#t1').value = d.main; $('#t2').value = d.sub; $('#cap').value = d.cap;
  $('#t2l').hidden = d.kind === 'card'; $('#capl').hidden = $('#ccap').hidden = !d.cap; $('#ok').hidden = d.approved;
  $('#share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
  again(); maker.showModal(); maker.scrollTop = 0;
};
$('#t1').addEventListener('input', again); $('#t2').addEventListener('input', again);
$('#maker form').addEventListener('submit', e => e.preventDefault());
$('#save').addEventListener('click', async () => { await again(); get($('#big'), `FreedomLife ${cur.name}`); });
$('#ccap').addEventListener('click', () => copy($('#cap').value, 'The words are copied.'));
$('#share').addEventListener('click', () => $('#big').toBlob(b => navigator.share({ files: [new File([b], `FreedomLife ${cur.name}.png`, { type: 'image/png' })], text: $('#cap').value }).catch(() => {})));
$('#who').addEventListener('change', gallery);

const fill = (t, all) => { const out = t.replaceAll('[Me]', ME.name).replaceAll('[Phone]', ME.phone).replaceAll('[Link]', LINKS.fam).replaceAll('[Team Link]', LINKS.team); return all ? esc(out).replace(/\[[^\]]+\]/g, m => `<mark>${m}</mark>`) : out; };
const messages = () => { $('#msgs').innerHTML = MESSAGES.map(([name, how, text], i) => `<li><span class="tag ${how === 'text' ? 'ok' : 'bl'}">${how === 'text' ? 'Text' : 'Email'}</span><h3>${name}</h3><p>${fill(text, 1)}</p><div class="acts"><button type="button" class="mini" data-msg="${i}">Copy</button><a class="mini" href="${esc(how === 'text' ? 'sms:?&body=' + encodeURIComponent(fill(text)) : `mailto:?subject=${encodeURIComponent(name === 'Time for a Yearly Review' ? 'Time for your yearly review' : name === 'Ask for a Referral' ? 'Thank you, and a small favor' : 'A quick question for you')}&body=${encodeURIComponent(fill(text).replace(/\n/g, '\r\n'))}`)}">Open in ${how === 'text' ? 'Texts' : 'Email'}</a></div></li>`).join(''); };

const plans = () => { $('#plans').innerHTML = PLANS.map((p, i) => `<li><div><button type="button" class="nm" data-plan="${i}">${p.name}</button><p>${p.when} · ${p.steps.length} ${p.steps.length === 1 ? 'message' : 'messages'}</p></div><button type="button" class="sw" role="switch" aria-checked="${p.on}" aria-label="${p.name}" data-sw="${i}"><i></i></button></li>`).join(''); };
const plan = $('#plan');
const openPlan = i => {
  const p = PLANS[i];
  plan.innerHTML = `<header><div><span class="tag ${p.on ? 'ok' : 'wt'}">${p.on ? 'On' : 'Off'}</span><h2 id="pname">${p.name}</h2></div><button type="button" class="x" aria-label="Close">${ico('x')}</button></header><p class="sub">${p.when}</p><h3>What Goes Out</h3><ol>${p.steps.map(([w, h2, t]) => `<li><b>${t}</b>${h2} · ${w}</li>`).join('')}</ol><p class="nt2">This stops as soon as the person answers or asks you to stop.</p><p class="acts"><button type="button" class="btn" data-sw="${i}">${p.on ? 'Turn Off' : 'Turn On'}</button></p>`;
  if (!plan.open) plan.showModal();
};

const max = Math.max(...FROM.map(f => f[1]));
$('#from').innerHTML = FROM.map(([n, l, s]) => `<li><div><b>${n}</b><span>${l} leads · ${s} sold</span></div><div class="tr"><i style="width:${l / max * 100}%"><u style="width:${s / l * 100}%"></u></i></div></li>`).join('') + '<li class="key"><span><i class="a"></i>Leads</span><span><i class="b"></i>Became Clients</span></li>';
$('#best').innerHTML = `<b>Try this:</b> your website brings in the most leads. Share your link this week.`;

const details = $('#details'), form = details.querySelector('form'); let photo;
$('#mine').addEventListener('click', () => { ['name', 'title', 'phone', 'email', 'lic'].forEach(k => { form[k].value = ME[k]; }); photo = ME.photo; look(); details.showModal(); });
const look = () => { $('#face').innerHTML = photo ? `<img src="${esc(photo.src)}" alt="">` : esc(ME.name[0]); };
$('#pic').addEventListener('change', async e => { const file = e.target.files[0]; if (!file) return; const im = await load(URL.createObjectURL(file)); if (im) { photo = im; look(); } else say('That picture didn’t open. Try a JPG or PNG.'); e.target.value = ''; });
form.addEventListener('submit', e => { e.preventDefault(); ['name', 'title', 'phone', 'email', 'lic'].forEach(k => { ME[k] = form[k].value.trim(); }); ME.photo = photo; details.close(); gallery(); messages(); say('Your details are on every design.'); });

document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target.closest('.x') || (e.target === d && d !== details)) d.close(); }));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-make],[data-kind],[data-copy],[data-qr],[data-msg],[data-plan],[data-sw]'); if (!b) return; const v = b.dataset;
  if (v.make) open(DESIGNS[v.make]);
  else if ('kind' in v) { kind = v.kind; gallery(); $(`[data-kind="${kind}"]`).focus(); }
  else if (v.copy) copy('https://' + v.copy, 'Your link is copied.');
  else if (v.qr) get($('#qr-' + v.qr), v.qr === 'fam' ? 'My link for families' : 'My link for new agents');
  else if (v.msg) copy(fill(MESSAGES[v.msg][2]), 'Message copied. Change the name before you send it.');
  else if (v.plan) openPlan(+v.plan);
  else { const p = PLANS[v.sw]; p.on = !p.on; plans(); if (plan.open) openPlan(+v.sw); else $(`#plans [data-sw="${v.sw}"]`).focus(); say(`${p.name} is ${p.on ? 'on' : 'off'}.`); }
});
Object.entries(LINKS).forEach(([k, l]) => { const c = $('#qr-' + k); c.width = c.height = 660; code(c.getContext('2d'), l, 0, 0, 660); });
gallery(); messages(); plans();
if (kind) $('#designs').scrollIntoView(); else if (location.hash === '#messages') $('#messages').scrollIntoView();
}
