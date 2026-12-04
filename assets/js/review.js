// Leave a Review page (/leave-a-review/).
// 4-5 stars: show the Google review button (and try to open it on a direct click).
// 1-3 stars: private feedback form. Sent like an estimate lead: Apps Script relay -> sales@ with goqueencitydigital@gmail.com CC,
// then the same FormSubmit fallback lead.js uses. Nothing is posted to Google.
const TO = 'sales@deckcompanyofcharlotte.com';
const CC = 'goqueencitydigital@gmail.com';
const BACKUP = '3ef40b9554626f55a4cb543d5178912b';
const BIZ = 'Deck Company of Charlotte';
const RELAY = window.DCC_RELAY || '';
const STAGING = (window.DCC && window.DCC.mode) !== 'production';
const LOADED = Date.now();
try { if (new URLSearchParams(location.search).get('livetest') === '1') sessionStorage.setItem('dcc_livetest', '1'); } catch (e) {}
const LIVETEST = (() => { try { return sessionStorage.getItem('dcc_livetest') === '1'; } catch (e) { return false; } })();
const WORDS = ['', 'Poor', 'Fair', 'Okay', 'Great', 'Excellent'];
const $ = id => document.getElementById(id);
const form = $('lr-form');
const GOOGLE = form ? form.dataset.google : '';
const labels = document.querySelectorAll('.lr-star'), radios = document.querySelectorAll('.lr-r');
let rating = 0, opened = false;
const track = (ev, p) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: ev }, p || {})); } catch (e) {} };
const paint = n => labels.forEach(l => l.classList.toggle('on', Number(l.dataset.n) <= n));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
const fmtPhone = v => { let d = v.replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : v; };

labels.forEach(l => {
  l.addEventListener('mouseenter', () => paint(Number(l.dataset.n)));
  l.addEventListener('mouseleave', () => paint(rating));
  // Mouse or tap on 4-5 stars: try to open Google right away. The button is the reliable path.
  l.addEventListener('click', () => { if (Number(l.dataset.n) >= 4 && !opened && GOOGLE) { opened = true; try { window.open(GOOGLE, '_blank', 'noopener'); } catch (e) {} } });
});
radios.forEach(r => r.addEventListener('change', () => {
  rating = Number(r.value); paint(rating);
  $('lr-hint').textContent = `${rating} out of 5 stars: ${WORDS[rating]}`;
  $('lr-good').hidden = rating < 4; $('lr-bad').hidden = rating >= 4;
  track('review_rating', { rating });
}));
$('lr-glink') && $('lr-glink').addEventListener('click', () => track('review_google_click', { rating }));

async function sendRelay(d) {
  const res = await withTimeout(fetch(RELAY, { method: 'POST', body: JSON.stringify(d), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' }), 15000);
  let j = null; try { j = await res.json(); } catch (e) {}
  return { ok: res.ok && j && j.success === true };
}
async function sendFormSubmit(target, d, cc) {
  const out = new FormData();
  out.append('_subject', (d.test ? '[TEST – staging] ' : '') + d.alert); out.append('_template', 'table'); out.append('_captcha', 'false');
  if (cc) out.append('_cc', cc);
  if (d.email) out.append('_replyto', d.email);
  const add = (k, v) => { if (v) out.append(k.replace(/ /g, '\u00a0'), v); };
  add('Summary', d.summary); add('Rating', d.rating + ' out of 5 stars'); add('Name', d.name); add('Phone', d.phone); add('Email', d.email || 'Not given');
  add('What happened', d.what); add('Sent from', d.page); add('Received', d.received);
  const res = await withTimeout(fetch('https://formsubmit.co/ajax/' + target, { method: 'POST', body: out, headers: { Accept: 'application/json' } }), 15000);
  let j = null; try { j = await res.json(); } catch (e) {}
  return { ok: res.ok && j && String(j.success) === 'true', needsActivation: !!(j && /activat/i.test(j.message || '')) };
}
async function deliver(d) {
  let r = { ok: false };
  if (RELAY) { try { r = await sendRelay(d); } catch (e) { r = { ok: false }; } }
  if (!r.ok) { try { r = await sendFormSubmit(TO, d, CC); } catch (e) { r = { ok: false }; } }
  if (!r.ok && r.needsActivation) { try { r = await sendFormSubmit(BACKUP, d, TO); } catch (e) { r = { ok: false }; } }
  return r.ok;
}

if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('lr-err'), btn = $('lr-send'), F = form.elements; err.textContent = '';
  const v = n => String(F[n].value || '').trim();
  ['name', 'phone', 'email', 'message'].forEach(n => F[n].removeAttribute('aria-invalid'));
  const bad = [];
  if (v('name').length < 2) bad.push(['name', 'Please enter your name.']);
  if (v('phone').replace(/\D/g, '').length < 10) bad.push(['phone', 'Please add a phone number we can reach you at.']);
  if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) bad.push(['email', 'Please check the email address, or leave it blank.']);
  if (v('message').length < 3) bad.push(['message', 'Please tell us what happened.']);
  if (!rating || rating > 3) bad.push(['name', 'Please pick a rating.']);
  if (bad.length) { bad.forEach(([n]) => F[n].setAttribute('aria-invalid', 'true')); err.textContent = bad[0][1]; F[bad[0][0]].focus(); return; }
  if (STAGING && !LIVETEST) { err.textContent = 'This is a review preview, so the form is not sending yet. On the live site this goes to our team.'; return; }
  const name = v('name').slice(0, 80), phone = fmtPhone(v('phone')).slice(0, 30), email = v('email').slice(0, 120), what = v('message').slice(0, 1500);
  const received = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET';
  const pagePath = location.pathname.replace((window.DCC && window.DCC.base) || '', '') || '/';
  const alert = `Unhappy customer alert: ${rating}-star rating from ${name} (review NOT published)`;
  const summary = `Someone rated ${BIZ} ${rating} out of 5 stars on your website's review page. Their review was not published to Google, but this is an upset customer you can reach out to and take care of.`;
  const message = [alert, '', summary, '', `Rating: ${rating} out of 5 stars`, `Name: ${name}`, `Phone: ${phone}`, `Email: ${email || 'Not given'}`, '', 'What happened:', what, '', `Page: deckcompanyofcharlotte.com${pagePath}`, `Submitted: ${received}`].join('\n');
  const d = {
    test: STAGING, spam: !!v('dcc_k9_x'), name, phone, email,
    service: `Unhappy customer alert: ${rating}-star rating (review NOT published)`, serviceSlug: 'review-alert', address: '', message,
    page: pagePath, pageTitle: document.title, source: 'Leave a Review page (private feedback)', elapsedMs: Date.now() - LOADED, received,
    // only used by the FormSubmit fallback
    alert, summary, rating, what,
  };
  btn.disabled = true; btn.textContent = 'Sending…';
  if (d.elapsedMs < 4000) await sleep(4000 - d.elapsedMs);
  const ok = await deliver(d);
  if (ok) {
    form.hidden = true; const done = $('lr-done'); done.hidden = false; done.focus({ preventScroll: true }); window.scrollTo({ top: Math.max(0, done.getBoundingClientRect().top + window.scrollY - 140), behavior: 'instant' });
    track('review_feedback_sent', { rating });
  } else {
    btn.disabled = false; btn.textContent = 'Send to our team';
    err.innerHTML = 'Sorry, that didn’t go through. Please call <a href="tel:+19803392028">(980) 339-2028</a> or email <a href="mailto:sales@deckcompanyofcharlotte.com">sales@deckcompanyofcharlotte.com</a>.';
  }
});
