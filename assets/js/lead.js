// QCD lead block 2026-12-03b: B2B pitch spam ("New York Savings" investors, partnership, vendor pitches).
// Hard rules block on their own; softer signals add points (block at 5); homeowner/job details subtract.
var QCD_NYS_DOMAINS = /(^|[@.])((trurohouse|randswann|yonkersregistry|ownersidedesk|bluffgreen|wacoforum|lakelodge|omahadesk)\.co|archtri\.com)$/i;
var QCD_NYS_PHONES = /^(3152381720|5182018296|9144911497|5856651001|6313256351|6313150295|7272737699)$/;
function qcdNysCheck(d, homeNY) {
  var opt = (homeNY && typeof homeNY === 'object') ? homeNY : { homeNY: !!homeNY }, ag = !!opt.agency; homeNY = !!opt.homeNY;
  var parts = [], k, v;
  for (k in (d || {})) { v = d[k]; if (v == null || /^(photos|files|layout|layout_image|attachments)$/i.test(k)) continue; v = typeof v === 'object' ? JSON.stringify(v) : String(v); parts.push(v.length > 20000 ? v.slice(0, 20000) : v); }
  var t = parts.join(' \n ').replace(/[\u2018\u2019\u02bc]/g, "'").replace(/\s+/g, ' '), why = [], pts = 0;
  var email = String((d && (d.email || d._replyto || d.b_email || d.Email)) || '').trim().toLowerCase();
  var dom = email.split('@')[1] || '';
  function hard(re, label) { if (re.test(t)) why.push(label); }
  hard(/new\s*york\s*savings/i, 'New York Savings');
  if (/family office/i.test(t) && /\b(backing|backs|backed|invest(s|ed|ing|or|ors)\b|invest in|acquir\w*|interested in (your|backing))/i.test(t)) why.push('family office investor pitch');
  if (/(who'?s|who is) the (right|best) person to (talk|speak) (to|with)/i.test(t) && /\b(backing (?!up|onto|into|out|off|down)\w|backs (?!up|onto|into|out|off|to)\w|investors?\b|investing in|family office|private group|synergy|acquir(e|ing|ition)\b|partnership)/i.test(t)) why.push('right-person + investor wording');
  hard(/\bbacking (of )?(businesses|companies|you guys|your (business|company|team)|[a-z]+( [a-z]+)? (builders|contractors|services|companies|businesses))\b|\b(my|our) family office backs\b/i, 'backing-businesses wording');
  hard(/\bbring (new )?business to each other\b|\b(our|my) clients (often|usually|frequently|regularly|always)? ?need (trusted|reliable|good|quality)\b/i, 'partnership pitch');
  if (/\b(exploring|explore|discuss|discussing|open to) (a |an )?(potential |possible |strategic |mutually beneficial )?(partnership|collaboration)\b|\bpartner(ing)? with (you|your (company|business|team|firm))\b/i.test(t) && /\b(your|our) (clients|customers)\b|\beach other\b|\breferrals?\b|\bour (services|agency|firm)\b/i.test(t)) why.push('partnership pitch');
  hard(/\b(acquire|acquiring|buy|buying|purchase|purchasing) your (business|company|firm)\b|\bprivate equity\b[\s\S]{0,200}\b(your (business|company)|acquir\w*|invest\w*)\b|\b(your (business|company))\b[\s\S]{0,200}\bprivate equity\b/i, 'acquisition pitch');
  if (QCD_NYS_DOMAINS.test(dom)) why.push('known pitch email domain ' + dom);
  var ph = String((d && (d.phone || d.b_phone || d.Phone)) || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (QCD_NYS_PHONES.test(ph)) why.push('known pitch phone ' + ph);
  if (why.length) return { block: true, hard: true, why: why };
  function add(n, re, label) { if (re.test(t)) { pts += n; why.push(label + ' +' + n); } }
  if (!ag) {
    add(3, /\bseo\b|search engine optimi[sz]ation|\bbacklinks?\b/i, 'SEO pitch');
    add(4, /\b(rank|ranking|get you|get your (website|site|business)) (on|in|to) (the )?(first page|page (1|one)|top of google)\b|\b(first page|page (1|one)) (of|on) google\b/i, 'page-1 ranking pitch');
    add(3, /\b(website|web site|site) (redesign|revamp|makeover)\b|\bredesign(ing)? your (website|site)\b/i, 'website redesign pitch');
    add(3, /\bappointment setting\b|\b(booked|qualified|exclusive) (appointments|leads)\b|\blead generation\b|\bmore (leads|customers|clients) (for your|to your)\b|\bleads for (contractors|roofers|builders|businesses|your business)\b/i, 'lead-gen pitch');
    add(2, /\bdesign services\b|\bmarketing services\b|\bweb design\b|\bour (services|agency|team) (can|could|would) help (you|your)\b/i, 'services pitch');
    add(3, /\bwe (promote|help|grow) (local )?businesses\b|\bgenerate roi\b|\bhuge roi\b/i, 'promotion pitch');
    add(2, /\busing reddit\b|\bon reddit\b/i, 'Reddit promotion');
    add(3, /\bwebsite (demo|mock-?up)\b|\bmade you a (new |free )?website\b/i, 'website demo pitch');
  }
  add(3, /\bwe pay businesses\b|\bbusinesses like yours\b/i, 'businesses-like-yours pitch');
  add(4, /\bmerchant cash\b|\bbusiness (funding|loan|loans|line of credit)\b|\bworking capital\b|\bpre-?approved for\b|\byour mca\b/i, 'funding pitch');
  add(4, /\bvirtual assistants?\b|\boffshore (team|staff)\b/i, 'virtual assistant pitch');
  add(4, /\bplans start at\b|\bstart your free trial\b|\btry it free for\b/i, 'software sales pitch');
  add(3, /\bwe hope this is of interest\b|\breply (yes|interested|y)\b|\bif your current [a-z]+ (company|provider|vendor|service)\b|\bdiscover new customers\b/i, 'cold-sales wording');
  add(3, /\bexplore (a |an )?(possible |potential )?collaboration\b/i, 'explore-collaboration ask');
  add(2, /\bcame across [a-z0-9-]+\.(com|net|org|co)\b/i, 'came-across-your-domain opener');
  add(2, /\b(i|we)('ve| have)? (noticed|came across|come across|found|been following) (the work )?your (company|business|website|work)\b|\bthe work your (company|business|team) is doing\b/i, 'noticed-your-business opener');
  add(2, /\b(partnership|collaborat\w+|referral partner|mutually beneficial)\b/i, 'partnership wording');
  add(1, /\bwould you be open to\b/i, 'open-to ask');
  add(3, /\b(ceo|founder|co-founder|head|director|manager|president|vp|partner)\b[^\n]{0,40}\b(llc|inc|ltd|agency|corp)\b/i, 'company job-title signature');
  if (!homeNY && /\b10001\b/.test(String((d && (d.zip || d.zipcode || d.postal || d.postal_code || d.address || d.project_location || d.city || d.location)) || ''))) { pts += 3; why.push('ZIP 10001 outside service area +3'); }
  if (/^team\.[a-z0-9-]+\.co$/i.test(dom)) { pts += 1; why.push('team.*.co sending domain +1'); }
  if (/\u2014\s*[A-Z][a-z]+ [A-Z][a-z]+, NYC\b/.test(t)) { pts += 2; why.push('NYC firm sign-off +2'); }
  if (pts > 0 && /\b(my|our) (house|home|roof|yard|backyard|front yard|deck|pool|spa|hot tub|property|basement|attic|crawl ?space|foundation|driveway|lot|land|septic|fence|patio|porch|kitchen|bathroom|event|party|wedding|building|community|church|school|hoa|neighborhood|tree|trees|lawn|garage)\b|\b(leak|leaking|leaks|damage|damaged|crack|cracked|broken|storm|hail|quote for|estimate for|how much (would|does|is|for))\b/i.test(t)) { pts -= 3; why.push('homeowner/job details -3'); }
  return { block: pts >= 5, hard: false, points: pts, why: why };
}
// end QCD lead block

// Estimate form delivery for Deck Company of Charlotte.
// Every lead goes only through the branded Apps Script relay (spam-screened server-side) -> To sales@deckcompanyofcharlotte.com, CC goqueencitydigital@gmail.com.
// No third-party fallback: if the relay cannot be reached after one retry, the visitor is asked to call or email instead.
// Success is shown only after a provider confirms receipt. The hidden trap never drops a lead; it flags the subject.
const RELAY = window.DCC_RELAY || '';
const STAGING = (window.DCC && window.DCC.mode) !== 'production';
const LOADED = Date.now();
// Review previews do not deliver leads unless a QA tester opens the page with ?livetest=1 (sends a clearly labeled TEST lead).
try { if (new URLSearchParams(location.search).get('livetest') === '1') sessionStorage.setItem('dcc_livetest', '1'); } catch (e) {}
const LIVETEST = (() => { try { return sessionStorage.getItem('dcc_livetest') === '1'; } catch (e) { return false; } })();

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

async function sendRelay(d) {
  const res = await withTimeout(fetch(RELAY, { method: 'POST', body: JSON.stringify(d), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' }), 30000);
  let j = null; try { j = await res.json(); } catch (e) {}
  return { ok: res.ok && j && j.success === true };
}
async function deliver(d) {
  if (!RELAY) return false;
  for (let i = 0; i < 2; i++) {
    try { if ((await sendRelay(d)).ok) return true; } catch (e) {}
    if (i === 0) await sleep(1500);
  }
  return false;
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
    if (qcdNysCheck(d).block) { location.href = ((window.DCC && window.DCC.base) || '') + '/thank-you/?service=' + encodeURIComponent(d.serviceSlug || ''); return; }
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
