// Portfolio frontend: loads data from /api/portfolio, renders skills, services,
// projects, timeline, contact form, brief builder, inbox and manage views.
let portfolio = { profile: {}, skills: [], services: [], projects: [], timeline: [] };
let messages = [];
let briefs = [];
let filter = 'All Projects';
let lastBriefText = '';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Navigate to a portfolio section (used by the 3D office assistant).
window.__portfolioNavigate = function (sectionId) {
  const el = document.getElementById(sectionId);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};

// Typing effect in the hero
const words = ['Full Stack Developer', 'Backend Developer', 'Flutter Developer', 'Software Engineer', 'Problem Solver'];
let wordIndex = 0, charIndex = 0, deleting = false;
function typeLoop() {
  const el = document.getElementById('typing');
  if (!el) return;
  const word = words[wordIndex];
  el.textContent = word.slice(0, charIndex);
  if (!deleting) { charIndex++; if (charIndex > word.length) { deleting = true; setTimeout(typeLoop, 1200); return; } }
  else { charIndex--; if (charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; } }
  setTimeout(typeLoop, deleting ? 40 : 90);
}

// Hero carousel: 3 slides
const slides = [
  { title: 'Full Stack Web Development', text: 'Complete websites, frontend and backend together.' },
  { title: 'Backend and Database Development', text: 'Secure APIs, authentication and well designed databases.' },
  { title: 'Flutter Mobile Application Development', text: 'Cross platform Android and iOS apps with Flutter and Dart.' }
];
let slideIndex = 0;
function showSlide() {
  const el = document.getElementById('carousel');
  if (el) el.innerHTML = '<h3>' + esc(slides[slideIndex].title) + '</h3><p>' + esc(slides[slideIndex].text) + '</p>';
  const dots = document.getElementById('carouselDots');
  if (dots) dots.innerHTML = slides.map((_, i) => '<button type="button" class="dot' + (i === slideIndex ? ' active' : '') + '" onclick="goSlide(' + i + ')" aria-label="Slide ' + (i + 1) + '">&#9679;</button>').join('');
}
function goSlide(i) { slideIndex = i; showSlide(); }
function nextSlide() { slideIndex = (slideIndex + 1) % slides.length; showSlide(); }
function prevSlide() { slideIndex = (slideIndex - 1 + slides.length) % slides.length; showSlide(); }

// About photo slider: formal / traditional
const photos = [
  { src: 'assets/photo-formal.png', alt: 'Muhammad Ibrar, formal photo', label: 'Formal photo' },
  { src: 'assets/photo-traditional.jpg', alt: 'Muhammad Ibrar, traditional photo', label: 'Traditional photo' }
];
let photoIndex = 0;
function showPhoto() {
  const img = document.getElementById('aboutPhoto');
  if (!img) return;
  img.src = photos[photoIndex].src;
  img.alt = photos[photoIndex].alt;
  const dots = document.getElementById('photoDots');
  if (dots) dots.innerHTML = photos.map((p, i) => '<button type="button" class="dot' + (i === photoIndex ? ' active' : '') + '" onclick="goPhoto(' + i + ')" aria-label="' + esc(p.label) + '">&#9679;</button>').join('');
}
function goPhoto(i) { photoIndex = i; showPhoto(); }
function nextPhoto() { photoIndex = (photoIndex + 1) % photos.length; showPhoto(); }
function prevPhoto() { photoIndex = (photoIndex - 1 + photos.length) % photos.length; showPhoto(); }
function togglePhoto(kind) { photoIndex = kind === 'traditional' ? 1 : 0; showPhoto(); }

async function loadPortfolio() {
  const res = await fetch(apiUrl('portfolio'));
  portfolio = await res.json();
  renderProfile(); renderSkills(); renderServices(); renderProjects(); renderTimeline(); renderJourney();
  if (window.__setupReveal) window.__setupReveal();
}

function renderProfile() {
  const p = portfolio.profile || {};
  document.getElementById('profileName').textContent = p.name || 'Muhammad Ibrar';
  document.getElementById('profileTitle').textContent = p.title || '';
  document.getElementById('profileBio').textContent = p.bio || p.tagline || '';
  document.getElementById('statTechs').textContent = p.statTechs || '25+';
  document.getElementById('statSkills').textContent = String((portfolio.skills || []).length);
  document.getElementById('statServices').textContent = String((portfolio.services || []).length);
  document.getElementById('aboutIntro').textContent = p.aboutIntro || '';
  document.getElementById('aboutBackground').textContent = p.aboutBackground || '';
  document.getElementById('aboutInterests').textContent = p.interests || '';
  document.getElementById('aboutPhilosophy').textContent = p.philosophy || '';
  document.getElementById('aboutApproach').textContent = p.approach || '';
  document.getElementById('aboutObjectives').textContent = p.objectives || '';
  const links = document.getElementById('contactLinks');
  const email = p.email || '';
  const wa = p.whatsapp || '';
  const waDigits = wa.replace(/\D/g, '');
  links.innerHTML = 'Email: ' + (email ? '<a href="mailto:' + esc(email) + '">' + esc(email) + '</a>' : 'add your email in Manage') +
    '<br>WhatsApp: ' + (wa ? '<a href="https://wa.me/' + (waDigits.startsWith('0') ? '92' + waDigits.slice(1) : waDigits) + '" target="_blank" rel="noopener">' + esc(wa) + '</a>' : 'add your number in Manage') +
    (p.linkedin ? '<br>LinkedIn: <a href="' + esc(p.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' : '') +
    (p.github ? '<br>GitHub: <a href="' + esc(p.github) + '" target="_blank" rel="noopener">GitHub</a>' : '') +
    (p.fiverr ? '<br>Fiverr: <a href="' + esc(p.fiverr) + '" target="_blank" rel="noopener">Fiverr</a>' : '') +
    (p.cvUrl ? '<br>CV: <a href="' + esc(p.cvUrl) + '" target="_blank" rel="noopener">Download CV (PDF)</a>' : '');
}

function renderSkills() {
  const wrap = document.getElementById('skillsList');
  const cats = {};
  (portfolio.skills || []).forEach((s) => { (cats[s.category || 'Other'] = cats[s.category || 'Other'] || []).push(s); });
  wrap.innerHTML = Object.keys(cats).map((cat) => '<div class="card"><h3>' + esc(cat) + '</h3>' + cats[cat].map((s) =>
    '<div class="skill-item"><strong>' + esc(s.name) + '</strong><br><small>' + esc(s.description || '') + '</small>' + (s.level == null || s.level === '' ? '' : '<div class="skill-bar"><div class="skill-fill" data-level="' + esc(s.level) + '" style="--lvl:' + esc(s.level) + '%"></div></div><small>Proficiency: ' + esc(s.level) + '%</small>') + '</div>'
  ).join('') + '</div>').join('');
  document.querySelectorAll('.skill-fill').forEach((el) => { el.style.setProperty('--lvl', (el.dataset.level ? el.dataset.level : '12') + '%'); });
  document.getElementById('skillCount').textContent = 'Skills loaded: ' + (portfolio.skills || []).length + ' in ' + Object.keys(cats).length + ' categories.';
}

function renderServices() {
  document.getElementById('servicesList').innerHTML = (portfolio.services || []).map((s) =>
    '<div class="card glow" style="border-top:3px solid ' + esc(s.hue || '#22d3ee') + '"><div class="service-icon">' + esc(s.icon || '✦') + '</div><h3>' + esc(s.title) + '</h3><p>' + esc(s.description) + '</p><button type="button" onclick="document.getElementById(\'contact\').scrollIntoView({behavior:\'smooth\'})">Ask about this service</button> <button type="button" onclick="openPay(\'' + esc(s.title).replace(/'/g, '') + '\')">Pay Advance</button></div>'
  ).join('');
}

function renderProjects() {
  const list = (portfolio.projects || []).filter((p) => filter === 'All Projects' || (p.category || '') === filter);
  const wrap = document.getElementById('projectsList');
  if (!list.length) {
    wrap.innerHTML = '<div class="card"><p><strong>Projects coming soon.</strong></p><p>No completed projects are shown here yet, so no fictional work is presented as mine. Add real projects from Manage and they will appear here.</p></div>';
    return;
  }
  wrap.innerHTML = list.map((p) => '<div class="card"><h3>' + esc(p.title || '') + '</h3><p>' + esc(p.description || '') + '</p><p><small>' + esc(p.technologies || '') + '</small></p>' + (p.link ? '<a href="' + esc(p.link) + '" target="_blank" rel="noopener">Live Demo</a> ' : '') + (p.github ? '<a href="' + esc(p.github) + '" target="_blank" rel="noopener">GitHub</a>' : '') + '</div>').join('');
}

function setFilter(f, btn) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderProjects();
}

function renderTimeline() {
  document.getElementById('timelineList').innerHTML = (portfolio.timeline || []).map((t) =>
    '<div><strong>' + esc(t.title) + '</strong> <span class="period">' + esc(t.period || '') + ' &middot; ' + esc(t.org || '') + ' &middot; ' + esc(t.kind || '') + '</span><p>' + esc(t.description) + '</p></div>'
  ).join('');
}

function renderJourney() {
  const el = document.getElementById('journeyList');
  if (!el) return;
  el.innerHTML = (portfolio.timeline || []).map((t) =>
    '<div><strong>' + esc(t.title) + '</strong><p>' + esc(t.description) + '</p></div>'
  ).join('');
}

async function loadMessages() {
  const res = await fetch(apiUrl('messages'));
  messages = await res.json();
  const unread = messages.filter((m) => !m.read).length;
  document.getElementById('inboxCount').textContent = unread + ' unread';
  const count2 = document.getElementById('inboxCount2');
  if (count2) count2.textContent = messages.length + ' message(s), ' + unread + ' unread.';
  document.getElementById('inboxList').innerHTML = messages.length ? messages.map((m) =>
    '<div class="card"><strong>' + esc(m.name) + '</strong> (' + esc(m.email) + ') ' + (m.read ? '' : '<span class="pill">New</span>') + '<br><strong>' + esc(m.subject || '') + '</strong><p>' + esc(m.message) + '</p><small>' + esc(m.createdAt || '') + '</small><br><a href="mailto:' + esc(m.email) + '?subject=Re: ' + encodeURIComponent(m.subject || '') + '">Reply by email</a> <button type="button" onclick="markRead(\'' + esc(m.id) + '\')">Mark read</button> <button class="ghost" type="button" onclick="deleteMessage(\'' + esc(m.id) + '\')">Delete</button></div>'
  ).join('') : '<p>No messages yet. Messages sent from the contact form will appear here.</p>';
  document.getElementById('manageProjects').innerHTML = (portfolio.projects || []).map((p) => '<p>' + esc(p.title) + ' <button class="ghost" type="button" onclick="deleteProject(\'' + esc(p.id) + '\')">Delete</button></p>').join('') || '<p>No projects yet.</p>';
  document.getElementById('manageSkills').innerHTML = (portfolio.skills || []).map((s) => '<p>' + esc(s.name) + ' <small>(' + esc(s.category || '') + ')</small> <button class="ghost" type="button" onclick="deleteSkill(\'' + esc(s.id) + '\')">Delete</button></p>').join('') || '<p>No skills yet.</p>';
  document.getElementById('manageServices').innerHTML = (portfolio.services || []).map((s) => '<p>' + esc(s.title) + ' <button class="ghost" type="button" onclick="deleteService(\'' + esc(s.id) + '\')">Delete</button></p>').join('') || '<p>No services yet.</p>';
  const br = await fetch(apiUrl('briefs')).then((r) => r.json()).catch(() => []);
  briefs = br;
  document.getElementById('briefsList').innerHTML = briefs.length ? briefs.map((b) => '<div class="card"><strong>' + esc(b.name || '') + '</strong><p>' + esc(b.details || b.message || '') + '</p><small>' + esc(b.createdAt || '') + '</small></div>').join('') : '<p>No briefs saved yet.</p>';
  const pf = document.getElementById('profileForm');
  if (pf && portfolio.profile) {
    ['name', 'title', 'email', 'whatsapp', 'university', 'rollNo', 'bio'].forEach((k) => { if (pf[k]) pf[k].value = portfolio.profile[k] || ''; });
  }
}

async function markRead(id) { await fetch(apiUrl('messages/') + encodeURIComponent(id) + '/read', { method: 'POST' }); loadMessages(); }
async function deleteMessage(id) { await fetch(apiUrl('messages/') + encodeURIComponent(id), { method: 'DELETE' }); loadMessages(); }
async function deleteProject(id) { await fetch(apiUrl('projects/') + encodeURIComponent(id), { method: 'DELETE' }); await loadPortfolio(); loadMessages(); }
async function deleteSkill(id) { await fetch(apiUrl('skills/') + encodeURIComponent(id), { method: 'DELETE' }); await loadPortfolio(); loadMessages(); }
async function deleteService(id) { await fetch(apiUrl('services/') + encodeURIComponent(id), { method: 'DELETE' }); await loadPortfolio(); loadMessages(); }

function copyBrief() {
  if (!lastBriefText) return;
  if (navigator.clipboard) navigator.clipboard.writeText(lastBriefText).then(() => { document.getElementById('briefStatus').textContent = 'Brief copied.'; });
}

let adminState = { configured: false, loggedIn: false };
async function refreshAdmin() { try { adminState = await (await fetch(apiUrl('admin/status'))).json(); } catch (e) { adminState = { configured: false, loggedIn: false }; } const l = document.getElementById('adminNavLink'); if (l) l.textContent = adminState.loggedIn ? 'Dashboard' : 'Admin'; return adminState; }
async function openAdmin() { await refreshAdmin(); if (adminState.loggedIn) { openModal('adminDashModal'); loadMessages(); return; } document.getElementById('adminLoginTitle').textContent = adminState.configured ? 'Admin Login' : 'Create Admin Password'; document.getElementById('adminLoginBtn').textContent = adminState.configured ? 'Login' : 'Create Password'; document.getElementById('adminLoginHint').textContent = adminState.configured ? 'Only the portfolio owner can open the dashboard.' : 'First time setup: choose your admin password (at least 8 characters).'; document.getElementById('adminLoginStatus').textContent = ''; openModal('adminLoginModal'); }
async function adminLogout() { localStorage.removeItem('pf_admin_token'); await fetch(apiUrl('/api/admin/logout'), { method: 'POST' }); await refreshAdmin(); closeModal('adminDashModal'); closeModal('inboxModal'); closeModal('manageModal'); }
function openPay(serviceTitle) {
  fillPayServices();
  document.getElementById('payModal').classList.add('open');
  const sel = document.getElementById('payService');
  if (serviceTitle && sel) { for (const opt of sel.options) { if (opt.value === serviceTitle) { sel.value = serviceTitle; break; } } }
  document.getElementById('payStatus').textContent = '';
  document.getElementById('payBankBox').innerHTML = '';
  document.getElementById('payOrderBox').innerHTML = '';
}
function closePay() {
  clearInterval(payPollTimer);
  document.getElementById('payModal').classList.remove('open');
}
function openModal(id) { if ((id === 'inboxModal' || id === 'manageModal' || id === 'paymentsModal' || id === 'paySettingsModal') && !adminState.loggedIn) { openAdmin(); return; } document.getElementById(id).classList.add('open'); if (id === 'inboxModal' || id === 'manageModal') loadMessages(); if (id === 'paymentsModal') loadPayments(); if (id === 'paySettingsModal') loadPaySettings(); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function toggleMenu() { document.getElementById('navLinks').classList.toggle('open'); }

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => { const l = document.getElementById('loading'); if (l) l.style.display = 'none'; }, 700);
  typeLoop(); showSlide(); setInterval(nextSlide, 5000); showPhoto();
  loadPortfolio();
  // Scroll reveal animations: sections and cards animate every time
  // they enter the viewport (scroll down or back up), with varied
  // directions. Transform/opacity only, so scrolling stays smooth.
  function initReveal() {
    const SEL = 'h2, .card, .skill-item, .timeline > *, .stat, .photo-slider, .office-wrap, .carousel-card, .hero-cta, .about-text > *';
    const dirs = ['rv-up','rv-left','rv-right','rv-zoom'];
    document.querySelectorAll(SEL).forEach((el, i) => {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        el.classList.add(dirs[i % dirs.length]);
        el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      }
    });
    const check = () => {
      const vh = window.innerHeight;
      document.querySelectorAll('.reveal').forEach((el) => {
        const r = el.getBoundingClientRect();
        const inView = r.top < vh * 0.92 && r.bottom > vh * 0.04;
        const fullyOut = r.bottom <= 0 || r.top >= vh;
        if (inView) {
          if (!el.classList.contains('in')) {
            el.classList.add('in');
            el.querySelectorAll('.skill-fill').forEach((f) => { f.style.width = (f.dataset.level || 0) + '%'; });
          }
        } else if (fullyOut && el.classList.contains('in')) {
          el.classList.remove('in');
          el.querySelectorAll('.skill-fill').forEach((f) => { f.style.width = '0%'; });
        }
      });
    };
    check();
    if (!window.__revealLoop) {
      window.__revealLoop = true;
      let ticking = false;
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { check(); ticking = false; }); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      setInterval(check, 600);
    }
  }
  window.__setupReveal = initReveal;
  window.__setupReveal();
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const pct = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
    const prog = document.getElementById('progress');
    if (prog) prog.style.width = pct + '%';
    const topBtn = document.getElementById('topBtn');
    if (topBtn) topBtn.style.display = h.scrollTop > 400 ? 'block' : 'none';
    document.querySelectorAll('.nav-links a[href^="#"]').forEach((a) => {
      const sec = document.querySelector(a.getAttribute('href'));
      if (sec && sec.offsetTop <= h.scrollTop + 120 && sec.offsetTop + sec.offsetHeight > h.scrollTop + 120) a.classList.add('active');
      else a.classList.remove('active');
    });
  });
  const payFormEl = document.getElementById('payForm');
  if (payFormEl) payFormEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const data = { service: f.service.value, amount: f.amount.value, name: f.name.value.trim(), email: f.email.value.trim(), mobile: f.mobile.value.trim(), note: f.note.value.trim(), method: (f.querySelector('input[name="method"]:checked') || {}).value || 'jazzcash' };
    if (!Number.isInteger(Number(data.amount)) || Number(data.amount) < 100) { document.getElementById('payStatus').textContent = 'Amount must be at least PKR 100.'; return; }
    if (data.name.length < 2) { document.getElementById('payStatus').textContent = 'Please enter your name.'; return; }
    if (!data.email.includes('@')) { document.getElementById('payStatus').textContent = 'Please enter a valid email.'; return; }
    if (data.mobile.replace(/\D/g, '').length < 10) { document.getElementById('payStatus').textContent = 'Please enter a valid mobile number.'; return; }
    const btn = document.getElementById('paySubmitBtn'); if (btn) { btn.disabled = true; btn.textContent = 'Creating order…'; }
    document.getElementById('payStatus').textContent = 'Creating your payment order...';
    const res = await fetch(apiUrl('payments/create'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const out = await res.json().catch(() => ({}));
    if (btn) { btn.disabled = false; btn.textContent = 'Create Payment Order'; }
    if (!res.ok) { document.getElementById('payStatus').textContent = out.error || 'Could not create payment. Please try again.'; return; }
    showOrderStatus(out.order);
    if (out.gateway) { document.getElementById('payStatus').textContent = 'Redirecting to secure payment page...'; submitGatewayForm(out.gateway); return; }
    if (out.wallet) {
      document.getElementById('payStatus').textContent = 'Send PKR ' + out.order.amount + ' from your ' + out.wallet.provider + ' app to ' + out.wallet.number + ' (' + out.wallet.title + '), then enter the transaction ID and press I Have Paid.';
      document.getElementById('payBankBox').innerHTML = '<p><strong>' + esc(out.wallet.provider) + ' details</strong><br>Number: <strong>' + esc(out.wallet.number) + '</strong><br>Title: ' + esc(out.wallet.title) + '<br>Amount: PKR ' + esc(out.order.amount) + '<br>Reference: <strong>' + esc(out.wallet.reference) + '</strong></p><p><input id="bankTxnRef" placeholder="Transaction ID from ' + esc(out.wallet.provider) + ' app"> <button type="button" onclick="claimBankPaid(\'' + out.order.id + '\',\'' + out.order.statusToken + '\')">I Have Paid</button></p>';
    }
    if (out.bank) {
      document.getElementById('payStatus').textContent = 'Send PKR ' + out.order.amount + ' to the bank account below with reference ' + out.bank.reference + ', then press I Have Paid.';
      document.getElementById('payBankBox').innerHTML = '<p><strong>Bank details</strong><br>' + esc(out.bank.bankName) + '<br>Title: ' + esc(out.bank.accountTitle) + '<br>Account: ' + esc(out.bank.accountNumber) + (out.bank.iban ? '<br>IBAN: ' + esc(out.bank.iban) : '') + '<br>Reference: <strong>' + esc(out.bank.reference) + '</strong></p><p><input id="bankTxnRef" placeholder="Your bank transaction ID (optional)"> <button type="button" onclick="claimBankPaid(\'' + out.order.id + '\',\'' + out.order.statusToken + '\')">I Have Paid</button></p>';
    }
    pollOrder(out.order.id, out.order.statusToken);
  });
  const paySettingsEl = document.getElementById('paySettingsForm');
  if (paySettingsEl) paySettingsEl.addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target;
    const body = { bank: { bankName: f.bankName.value.trim(), accountTitle: f.accountTitle.value.trim(), accountNumber: f.accountNumber.value.trim(), iban: f.iban.value.trim() }, jazzcash: { merchantId: f.jcMerchantId.value.trim(), password: f.jcPassword.value, salt: f.jcSalt.value, sandbox: f.jcSandbox.checked, walletNumber: f.jcWalletNumber.value.trim(), walletTitle: f.jcWalletTitle.value.trim() }, easypaisa: { storeId: f.epStoreId.value.trim(), hashKey: f.epHashKey.value, sandbox: f.epSandbox.checked, walletNumber: f.epWalletNumber.value.trim(), walletTitle: f.epWalletTitle.value.trim() } };
    const res = await fetch(apiUrl('settings/payments'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    document.getElementById('paySettingsStatus').textContent = res.ok ? 'Payment settings saved.' : 'Could not save settings.';
    if (res.ok) { f.jcPassword.value = ''; f.jcSalt.value = ''; f.epHashKey.value = ''; loadPaymentMethods(); }
  });
  loadPaymentMethods();
  const statusBtn = document.getElementById('statusCheckBtn');
  if (statusBtn) statusBtn.addEventListener('click', async () => {
    const id = (document.getElementById('statusOrderId').value || '').trim();
    const outEl = document.getElementById('statusCheckResult');
    if (!id) { outEl.textContent = 'Enter your order ID.'; return; }
    try {
      const r = await fetch(apiUrl('payments/') + encodeURIComponent(id) + '/public-status');
      const o = await r.json().catch(() => ({}));
      outEl.textContent = r.ok && o.id ? ('Order ' + o.id + ' · PKR ' + o.amount + ' · ' + o.method + ' · Status: ' + o.status) : ('No order found with ID ' + id + '.');
    } catch (e) { outEl.textContent = 'Could not check right now. Please try again.'; }
  });
  const payParams = new URLSearchParams(location.search);
  if (payParams.get('payment') && payParams.get('token')) pollOrder(payParams.get('payment'), payParams.get('token'));
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => { e.preventDefault(); const pw = e.target.password.value; const url = adminState.configured ? '/api/admin/login' : '/api/admin/setup'; const res = await fetch(apiUrl(url), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) }); const out = await res.json().catch(() => ({})); if (out.token) localStorage.setItem('pf_admin_token', out.token); if (res.ok) { e.target.reset(); closeModal('adminLoginModal'); await refreshAdmin(); openModal('adminDashModal'); loadMessages(); } else { document.getElementById('adminLoginStatus').textContent = out.error || 'Login failed.'; } });
  refreshAdmin();
  document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = { name: e.target.name.value.trim(), email: e.target.email.value.trim(), subject: e.target.subject.value.trim(), message: e.target.message.value.trim() };
    if (!data.name || !data.email || !data.message || !data.email.includes('@')) { document.getElementById('contactStatus').textContent = 'Please fill in name, a valid email, and a message.'; return; }
    document.getElementById('contactStatus').textContent = 'Sending...';
    const res = await fetch(apiUrl('contact'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const out = await res.json().catch(() => ({}));
    document.getElementById('contactStatus').textContent = res.ok ? (out.note || 'Message sent. Thank you.') : 'Could not send the message. Please try again.';
    if (res.ok) e.target.reset();
  });
  document.getElementById('briefFormPage').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = e.target.name.value.trim();
    const type = e.target.type.value;
    const details = e.target.details.value.trim();
    if (!name || !details) return;
    lastBriefText = 'Project Brief\n-------------\nClient: ' + name + '\nProject type: ' + type + '\nDetails: ' + details + '\nDeveloper: Muhammad Ibrar (mibraryounasali@gmail.com, WhatsApp 03069789224)';
    const out = document.getElementById('briefOutput');
    out.textContent = lastBriefText;
    out.hidden = false;
    document.getElementById('copyBriefBtn').hidden = false;
    document.getElementById('briefStatus').textContent = 'Brief ready. It is also saved below in Manage.';
    await fetch(apiUrl('briefs'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, type, details }) });
    e.target.reset();
  });
  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {};
    ['name', 'title', 'email', 'whatsapp', 'university', 'rollNo', 'bio'].forEach((k) => { data[k] = e.target[k].value.trim(); });
    await fetch(apiUrl('profile'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    await loadPortfolio();
    document.getElementById('manageStatus').textContent = 'Profile saved.';
  });
  document.getElementById('projectForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = { title: e.target.title.value.trim(), description: e.target.description.value.trim(), category: e.target.category.value, link: e.target.link.value.trim(), technologies: e.target.technologies.value.trim() };
    if (!data.title) return;
    await fetch(apiUrl('projects'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    e.target.reset(); await loadPortfolio(); loadMessages();
    document.getElementById('manageStatus').textContent = 'Project added.';
  });
  document.getElementById('skillForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = { name: e.target.name.value.trim(), category: e.target.category.value || 'Other', description: e.target.description.value.trim(), level: e.target.proficiency.value.trim() === '' ? null : Number(e.target.proficiency.value) };
    if (!data.name) return;
    await fetch(apiUrl('skills'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    e.target.reset(); await loadPortfolio(); loadMessages();
    document.getElementById('manageStatus').textContent = 'Skill added.';
  });
  document.getElementById('serviceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = { title: e.target.title.value.trim(), description: e.target.description.value.trim(), icon: '✦', hue: '#22d3ee' };
    if (!data.title) return;
    await fetch(apiUrl('services'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    e.target.reset(); await loadPortfolio(); loadMessages();
    document.getElementById('manageStatus').textContent = 'Service added.';
  });
});

// ---------- Payments ----------
let payPollTimer = null;
function fillPayServices() {
  const sel = document.getElementById('payService');
  if (sel && portfolio && portfolio.services && portfolio.services.length) {
    const cur = sel.value;
    sel.innerHTML = portfolio.services.map((x) => '<option>' + esc(x.title) + '</option>').join('') + '<option>Other / Custom Project</option>';
    if (cur) sel.value = cur;
  }
}
async function loadPaymentMethods() {
  try {
    const m = await (await fetch(apiUrl('payments/methods'))).json();
    fillPayServices();
    const notes = [];
    notes.push(m.bank.enabled ? 'Bank Transfer: available' : 'Bank Transfer: account details pending');
    notes.push(m.jazzcash.enabled ? 'JazzCash: available' + (m.jazzcash.gateway ? (m.jazzcash.sandbox ? ' (test mode)' : '') : ' (send to ' + m.jazzcash.walletNumber + ')') : 'JazzCash: setup pending');
    notes.push(m.easypaisa.enabled ? 'Easypaisa: available' + (m.easypaisa.gateway ? (m.easypaisa.sandbox ? ' (test mode)' : '') : ' (send to ' + m.easypaisa.walletNumber + ')') : 'Easypaisa: setup pending');
    document.getElementById('payMethodsNote').innerHTML = notes.join('<br>');
    if (m.bank.enabled) document.getElementById('payBankBox').innerHTML = '<p><strong>Bank details</strong><br>' + esc(m.bank.bankName) + '<br>Title: ' + esc(m.bank.accountTitle) + '<br>Account: ' + esc(m.bank.accountNumber) + (m.bank.iban ? '<br>IBAN: ' + esc(m.bank.iban) : '') + '</p>';
  } catch (e) { /* payment section stays usable */ }
}
function showOrderStatus(o) {
  const box = document.getElementById('payOrderBox');
  const pill = o.status === 'Paid' ? '✅ Paid' : o.status === 'Failed' ? '❌ Failed' : (o.status === 'Awaiting Verification' || o.status === 'Under Review') ? '⏳ ' + o.status : '⏳ Pending';
  box.innerHTML = '<p><strong>Order ' + esc(o.id) + '</strong><br>Service: ' + esc(o.service || '') + '<br>Amount: PKR ' + esc(o.amount) + '<br>Method: ' + esc(o.method || '') + '<br>Status: <strong>' + pill + '</strong>' + (o.txnId ? '<br>Transaction: ' + esc(o.txnId) : '') + (o.status === 'Paid' ? '<br>✅ Payment Successful — Order ' + esc(o.id) + ', PKR ' + esc(o.amount) : '') + (o.status === 'Awaiting Verification' ? '<br>⏳ Awaiting verification. Keep this page open: it updates live in real time as soon as your payment is confirmed.' : '') + '</p>';
}
async function pollOrder(id, token) {
  clearInterval(payPollTimer);
  const check = async () => {
    try {
      const o = await (await fetch(apiUrl('payments/') + encodeURIComponent(id) + '/status?token=' + encodeURIComponent(token))).json();
      if (o && o.id) { showOrderStatus(o); if (['Paid', 'Failed'].includes(o.status)) clearInterval(payPollTimer); }
    } catch (e) { /* keep polling */ }
  };
  await check();
  payPollTimer = setInterval(check, 3000);
}
function submitGatewayForm(gw) {
  const form = document.createElement('form');
  form.method = 'POST'; form.action = gw.action;
  Object.entries(gw.fields).forEach(([k, v]) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; form.appendChild(i); });
  document.body.appendChild(form); form.submit();
}
async function loadPayments() {
  const list = document.getElementById('paymentsList');
  try {
    const items = await (await fetch(apiUrl('payments'))).json();
    list.innerHTML = items.length ? items.map((p) => '<div class="card"><strong>' + esc(p.id) + '</strong> · PKR ' + esc(p.amount) + ' · ' + esc(p.method) + '<br>' + esc(p.service) + '<br>' + esc(p.name) + ' · ' + esc(p.email) + ' · ' + esc(p.mobile) + '<br>Status: <strong>' + esc(p.status) + '</strong>' + (p.txnId ? ' · Txn: ' + esc(p.txnId) : '') + (p.status === 'Awaiting Verification' || p.status === 'Under Review' ? '<br><button type="button" onclick="verifyPayment(\'' + esc(p.id) + '\')">Mark Paid</button> <button class="ghost" type="button" onclick="rejectPayment(\'' + esc(p.id) + '\')">Reject</button>' : '') + '</div>').join('') : '<p>No payments yet.</p>';
  } catch (e) { list.innerHTML = '<p>Could not load payments.</p>'; }
}
async function verifyPayment(id) { await fetch(apiUrl('payments/') + encodeURIComponent(id) + '/verify', { method: 'POST' }); loadPayments(); }
async function rejectPayment(id) { await fetch(apiUrl('payments/') + encodeURIComponent(id) + '/reject', { method: 'POST' }); loadPayments(); }
async function loadPaySettings() {
  try {
    const s = await (await fetch(apiUrl('settings/payments'))).json();
    const f = document.getElementById('paySettingsForm');
    f.bankName.value = s.bank.bankName || ''; f.accountTitle.value = s.bank.accountTitle || '';
    f.accountNumber.value = s.bank.accountNumber || ''; f.iban.value = s.bank.iban || '';
    f.jcMerchantId.value = s.jazzcash.merchantId || ''; f.jcSandbox.checked = s.jazzcash.sandbox;
    f.jcWalletNumber.value = s.jazzcash.walletNumber || ''; f.jcWalletTitle.value = s.jazzcash.walletTitle || '';
    f.epStoreId.value = s.easypaisa.storeId || ''; f.epSandbox.checked = s.easypaisa.sandbox;
    f.epWalletNumber.value = s.easypaisa.walletNumber || ''; f.epWalletTitle.value = s.easypaisa.walletTitle || '';
    document.getElementById('paySettingsStatus').textContent = 'JazzCash password ' + (s.jazzcash.hasPassword ? 'saved' : 'not set') + ', salt ' + (s.jazzcash.hasSalt ? 'saved' : 'not set') + '. Easypaisa hash key ' + (s.easypaisa.hasHashKey ? 'saved' : 'not set') + '.';
  } catch (e) { /* ignore */ }
}

async function claimBankPaid(id, token) {
  const txnRef = (document.getElementById('bankTxnRef') || {}).value || '';
  await fetch(apiUrl('payments/') + encodeURIComponent(id) + '/claim-paid', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, txnRef }) });
  pollOrder(id, token);
}
