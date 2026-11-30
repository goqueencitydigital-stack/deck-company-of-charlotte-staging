// Estimate form delivery for Deck Company of Charlotte.
// 1) Branded Apps Script relay (spam-screened server-side) -> To sales@deckcompanyofcharlotte.com, CC goqueencitydigital@gmail.com
// 2) Fallback: FormSubmit to sales@ with CC; if sales@ has not activated FormSubmit yet, the activated agency alias with sales@ on CC.
// Success is shown only after a provider confirms receipt. The hidden trap never drops a lead; it flags the subject.
const TO = 'sales@deckcompanyofcharlotte.com';
const CC = 'goqueencitydigital@gmail.com';
const BACKUP = '3ef40b9554626f55a4cb543d5178912b';
const RELAY = window.DCC_RELAY || '';
const STAGING = (window.DCC && window.DCC.mode) !== 'production';
const LOADED = Date.now();
// Review previews do not deliver leads unless a QA tester opens the page with ?livetest=1 (sends a clearly labeled TEST lead).
try { if (new URLSearchParams(location.search).get('livetest') === '1') sessionStorage.setItem('dcc_livetest', '1'); } catch (e) {}
const LIVETEST = (() => { try { return sessionStorage.getItem('dcc_livetest') === '1'; } catch (e) { return false; } })();

const L = t => t.replace(/ /g, '\u00a0');
const str = (fd, k) => String(fd.get(k) || '').trim();
const fmtPhone = v => { let d = v.replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : v; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

function sourceText() {
  let a; try { a = JSON.parse(localStorage.getItem('dcc_attr') || '{}'); } catch (e) { return ''; }
  const t = a.last || a.first || {};
  let src;
  if (t.gclid || (t.utm_medium === 'cpc' && /google/i.test(t.utm_source || ''))) src = 'Google Ads';
  else if (t.fbclid || /facebook|meta|instagram/i.test(t.utm_source || '')) src = 'Facebook / Instagram';
  else if (t.utm_source) src = t.utm_source + (t.utm_medium ? ' (' + t.utm_medium + ')' : '');
  else {
    let h = ''; try { h = t.referrer && t.referrer !== '(direct)' ? new URL(t.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
    src = !h ? 'Direct visit' : /google\./.test(h) ? 'Google search' : /bing\./.test(h) ? 'Bing search' : /facebook|instagram/.test(h) ? 'Facebook / Instagram' : /thumbtack/.test(h) ? 'Thumbtack' : /deckcompanyofcharlotte|github\.io/.test(h) ? 'Direct visit' : h;
  }
  if (t.utm_campaign) src += ', campaign: ' + t.utm_campaign;
  if (a.first && a.first.landing) src += ' · first page: ' + a.first.landing;
  return src;
}

function fields(form) {
  const fd = new FormData(form);
  const sel = form.querySelector('select[name=service]');
  const service = sel && sel.value ? sel.options[sel.selectedIndex].text : '';
  return {
    test: STAGING, spam: !!str(fd, 'dcc_k9_x'),
    name: str(fd, 'name'), phone: fmtPhone(str(fd, 'phone')), email: str(fd, 'email'),
    service, serviceSlug: sel ? sel.value : '', address: str(fd, 'address'), message: str(fd, 'message'),
    page: location.pathname.replace((window.DCC && window.DCC.base) || '', '') || '/', pageTitle: document.title,
    source: sourceText(), elapsedMs: Date.now() - LOADED,
    received: new Date().toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' ET',
  };
}

function subject(d) {
  return (d.test ? '[TEST – staging] ' : '') + (d.spam ? '[Possible spam] ' : '') + `New estimate request — ${d.name}${d.service ? ' — ' + d.service : ''}`;
}

async function sendRelay(d) {
  const res = await withTimeout(fetch(RELAY, { method: 'POST', body: JSON.stringify(d), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' }), 15000);
  let j = null; try { j = await res.json(); } catch (e) {}
  return { ok: res.ok && j && j.success === true };
}
async function sendFormSubmit(target, d, cc) {
  const out = new FormData();
  out.append('_subject', subject(d)); out.append('_template', 'table'); out.append('_captcha', 'false');
  if (cc) out.append('_cc', cc);
  if (d.email) out.append('_replyto', d.email);
  const add = (k, v) => { if (v) out.append(L(k), v); };
  const first = d.name.split(/\s+/)[0] || 'them';
  add('Summary', `${d.name} wants a free estimate${d.service ? ' for: ' + d.service : ''}. Call ${first} at ${d.phone}.`);
  add('Name', d.name); add('Phone', d.phone); add('Email', d.email); add('Service', d.service || 'Not chosen');
  add('Property address or ZIP', d.address); add('Project details', d.message); add('How they found us', d.source);
  add('Sent from', d.page); add('Received', d.received);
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

function validate(form) {
  let first = null;
  const mark = (name, bad) => { const el = form.elements[name]; const f = el.closest('.f'); f.classList.toggle('invalid', bad); el.setAttribute('aria-invalid', bad); if (bad && !first) first = el; };
  const v = n => String(form.elements[n].value || '').trim();
  mark('name', v('name').length < 2);
  mark('phone', v('phone').replace(/\D/g, '').length < 10);
  mark('email', !!v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')));
  mark('service', !v('service'));
  if (first) first.focus();
  return !first;
}

document.querySelectorAll('.lead-form').forEach(form => {
  const msg = form.querySelector('.form-msg');
  const btn = form.querySelector('button[type=submit]');
  form.addEventListener('input', e => { const f = e.target.closest('.f.invalid'); if (f) { f.classList.remove('invalid'); e.target.removeAttribute('aria-invalid'); } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    msg.className = 'form-msg'; msg.textContent = '';
    if (!validate(form)) { msg.className = 'form-msg bad'; msg.textContent = 'Please fix the highlighted fields.'; return; }
    const d = fields(form);
    if (STAGING && !LIVETEST) { msg.className = 'form-msg info'; msg.innerHTML = 'This is a review preview, so the form is not sending requests yet. On the live site this sends your estimate request to our team. To reach us now, call <a href="tel:+19803392028">(980) 339-2028</a>.'; return; }
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Sending…';
    msg.className = 'form-msg info'; msg.textContent = 'Sending your request…';
    if (d.elapsedMs < 4000) await sleep(4000 - d.elapsedMs);
    const ok = await deliver(d);
    btn.disabled = false; btn.textContent = label;
    if (ok) {
      window.dccTrack && window.dccTrack('generate_lead', { form: 'estimate', service: d.serviceSlug, page: d.page });
      location.href = ((window.DCC && window.DCC.base) || '') + '/thank-you/?service=' + encodeURIComponent(d.serviceSlug || '');
    } else {
      msg.className = 'form-msg bad';
      msg.innerHTML = 'We could not send your request. Please call <a href="tel:+19803392028">(980) 339-2028</a> or email <a href="mailto:sales@deckcompanyofcharlotte.com">sales@deckcompanyofcharlotte.com</a>.';
    }
  });
});
