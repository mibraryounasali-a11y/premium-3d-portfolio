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
  if (!el) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
};

// Typing effect in the hero
const words = ['Full Stack Developer', 'Backend Developer', 'Flutter Developer', 'Software Engineer', 'Problem Solver'];
let wordIndex = 0, charIndex = 0, deleting = false;
function typeLoop() {
  const el = document.getElementById('typing');
  if (!el) return;
  const word = words[wordIndex];
  el.textContent = word.slice(0, charIndex);
  if (!deleting) { charIndex++; if (charIndex > word.length) { deleting = true; setTimeout(typeLoop, 1400); return; } }
  else { charIndex--; if (charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; } }
  setTimeout(typeLoop, deleting ? 32 : 62);
}

// Hero carousel: 3 slides
const slides = [
  { title: 'Full Stack Web Development', text: 'Complete websites with frontend and backend built together, from interface to database.', hue: '#00c2ff', tags: ['React', 'Laravel', 'Django', 'REST APIs'] },
  { title: 'Backend & Database Development', text: 'Secure APIs, authentication and well designed databases that scale with your product.', hue: '#8b5cf6', tags: ['MySQL', 'PostgreSQL', 'Firestore', 'Auth'] },
  { title: 'Flutter Mobile App Development', text: 'Cross platform Android and iOS apps with Flutter and Dart, one codebase for both.', hue: '#22d3ee', tags: ['Flutter', 'Dart', 'Android', 'iOS'] }
];
let slideIndex = 0;
function showSlide() {
  const el = document.getElementById('carousel');
  const sl = slides[slideIndex];
  if (el) el.innerHTML = '<div class="carousel-slide"><div class="slide-num" style="background:linear-gradient(135deg,' + sl.hue + ',#8b5cf6);box-shadow:0 0 24px ' + sl.hue + '66">' + (slideIndex + 1) + '</div><div><p class="slide-title">' + esc(sl.title) + '</p><p class="slide-text">' + esc(sl.text) + '</p><div class="slide-tags">' + sl.tags.map((t) => '<span>' + esc(t) + '</span>').join('') + '</div></div></div>';
  const dots = document.getElementById('carouselDots');
  if (dots) dots.innerHTML = slides.map((_, i) => '<span class="dot' + (i === slideIndex ? ' active' : '') + '" onclick="goSlide(' + i + ')" role="button" aria-label="Slide ' + (i + 1) + '"></span>').join('');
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
  const fb = document.getElementById('photoFormalBtn'), tb = document.getElementById('photoTradBtn');
  if (fb) fb.className = photoIndex === 0 ? '' : 'ghost';
  if (tb) tb.className = photoIndex === 1 ? '' : 'ghost';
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
  document.getElementById('profileTitle').textContent = p.title || 'Full Stack Developer | Backend Engineer | Mobile App Developer';
  document.getElementById('profileBio').textContent = p.bio || p.tagline || '';
  document.getElementById('statProjects').textContent = p.statProjects || '2+';
  document.getElementById('statTechs').textContent = p.statTechs || '30+';
  document.getElementById('statExp').textContent = String(p.statExp || '2').replace(/[^0-9+]/g, '') || '2';
  document.getElementById('aboutIntro').textContent = p.aboutIntro || '';
  document.getElementById('aboutBackground').textContent = p.aboutBackground || '';
  document.getElementById('aboutInterests').textContent = p.interests || '';
  document.getElementById('aboutPhilosophy').textContent = p.philosophy || '';
  document.getElementById('aboutApproach').textContent = p.approach || '';
  document.getElementById('aboutObjectives').textContent = p.objectives || '';
  const email = p.email || 'mibraryounasali@gmail.com';
  const wa = p.whatsapp || '03069789224';
  const waDigits = wa.replace(/[^0-9]/g, '');
  const waLink = 'https://wa.me/' + (waDigits.startsWith('0') ? '92' + waDigits.slice(1) : waDigits);
  const li = p.linkedin || 'https://www.linkedin.com/in/m-ibrar-younas-ali-58ab45352';
  const gh = p.github || 'https://github.com/mibraryounasali-a11y';
  const channels = [
    ['✉️', 'Email', email, 'mailto:' + email],
    ['💬', 'WhatsApp', wa, waLink],
    ['💼', 'LinkedIn', 'linkedin.com/in/m-ibrar-younas-ali-58ab45352', li],
    ['🐙', 'GitHub', 'github.com/mibraryounasali-a11y', gh]
  ];
  if (p.fiverr) channels.push(['🟢', 'Fiverr', p.fiverr, p.fiverr]);
  document.getElementById('contactLinks').innerHTML = channels.map((c) =>
    '<a class="glass channel-card" href="' + esc(c[3]) + '" target="_blank" rel="noopener"><span class="channel-icon">' + c[0] + '</span><span><span class="channel-label">' + c[1] + '</span><br><span class="channel-value">' + esc(c[2]) + '</span></span><span class="channel-arrow">→</span></a>'
  ).join('');
  const sr = document.getElementById('socialRow');
  if (sr) sr.innerHTML = channels.map((c) => '<a href="' + esc(c[3]) + '" target="_blank" rel="noopener" aria-label="' + c[1] + '">' + c[0] + '</a>').join('');
}

let skillFilter = 'All';
function renderSkills() {
  const skills = portfolio.skills || [];
  const cats = ['All'].concat([...new Set(skills.map((s) => s.category || 'Other'))]);
  const fr = document.getElementById('skillFilters');
  if (fr) fr.innerHTML = cats.map((c) => '<button type="button" class="filter-btn' + (c === skillFilter ? ' active' : '') + '" onclick="setSkillFilter(\'' + esc(c).replace(/'/g, '') + '\')">' + esc(c) + '</button>').join('');
  const list = skills.filter((s) => skillFilter === 'All' || (s.category || 'Other') === skillFilter);
  document.getElementById('skillsList').innerHTML = list.map((s) => {
    const lvl = (s.level == null || s.level === '') ? null : Number(s.level);
    const initials = (() => { const n = s.name || '?'; if (n.includes('++')) return 'C++'; if (n.includes('#')) return 'C#'; const words = n.replace(/&/g, ' ').split(/\s+/).filter(Boolean); if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase(); return n.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || '?'; })();
    return '<div class="glass card skill-card"><div class="skill-head"><span class="skill-badge">' + esc(initials) + '</span><span><span class="skill-name">' + esc(s.name) + '</span><br><span class="skill-cat">' + esc(s.category || '') + '</span></span></div><p class="skill-desc">' + esc(s.description || '') + '</p>' +
      (lvl == null ? '' : '<div class="skill-bar-row"><span class="lbl">Proficiency</span><span class="pct">' + lvl + '%</span></div><div class="skill-bar"><div class="skill-fill" style="width:' + lvl + '%"></div></div>') + '</div>';
  }).join('');
  if (window.__setupReveal) window.__setupReveal();
}
function setSkillFilter(c) { skillFilter = c; renderSkills(); }

function renderServices() {
  document.getElementById('servicesList').innerHTML = (portfolio.services || []).map((s, i) => {
    const hue = s.hue || '#00c2ff';
    return '<div class="glass card service-card"><div class="service-icon" style="background:linear-gradient(135deg,' + hue + '33,' + hue + '11);border:1px solid ' + hue + '55;box-shadow:0 8px 24px ' + hue + '33;animation-delay:' + (i * 0.35) + 's">' + esc(s.icon || '✦') + '</div><h3>' + esc(s.title) + '</h3><p>' + esc(s.description) + '</p><div class="service-btns"><button type="button" style="background:linear-gradient(90deg,' + hue + ',#8b5cf6)" onclick="document.getElementById(\'contact\').scrollIntoView({behavior:\'smooth\'})">Start a Project →</button><button type="button" class="btn-pay" onclick="openPay(\'' + esc(s.title).replace(/'/g, '') + '\')">💳 Pay Advance</button></div></div>';
  }).join('');
}

const CAT_ART = { 'E-Commerce': ['🛍️', '#f59e0b'], 'Web Application': ['✨', '#00c2ff'], 'Web Development': ['🌐', '#00c2ff'], 'Backend Development': ['🖥️', '#8b5cf6'], 'Mobile Applications': ['📱', '#22d3ee'], 'Database Projects': ['🗄️', '#34d399'] };
function renderProjects() {
  const projects = portfolio.projects || [];
  const cats = ['All Projects'].concat([...new Set(projects.map((p) => p.category || 'Web Application'))]);
  const fr = document.getElementById('projectFilters');
  if (fr) fr.innerHTML = cats.map((c) => '<button type="button" class="filter-btn' + (c === filter ? ' active' : '') + '" onclick="setFilter(\'' + esc(c).replace(/'/g, '') + '\', this)">' + esc(c) + '</button>').join('');
  const list = projects.filter((p) => filter === 'All Projects' || (p.category || '') === filter);
  const wrap = document.getElementById('projectsList');
  if (!list.length) {
    wrap.innerHTML = '<div class="glass card" style="text-align:center;padding:40px"><p style="font-size:48px;margin:0">🚀</p><h3>Projects are on the way</h3><p>No completed projects are shown here yet, so no fictional work is presented as mine.</p><p><button type="button" onclick="document.getElementById(\'contact\').scrollIntoView({behavior:\'smooth\'})">Start Your Project →</button></p></div>';
    return;
  }
  wrap.innerHTML = list.map((p) => {
    const art = CAT_ART[p.category] || ['✨', '#00c2ff'];
    const techs = String(p.technologies || p.tech || '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 4);
    const demo = p.demoUrl || p.link || '';
    const gh = p.githubUrl || p.github || '';
    return '<div class="glass card project-card"><button type="button" class="project-art" style="background:linear-gradient(135deg,' + art[1] + '30,transparent 60%),var(--surface2)" onclick="openProject(\'' + esc(p.id) + '\')" aria-label="Open ' + esc(p.title) + ' details"><span>' + art[0] + '</span></button><div class="project-body"><span class="project-cat" style="color:' + art[1] + '">' + esc(p.category || '') + '</span><h3>' + esc(p.title || '') + '</h3><p class="project-desc">' + esc(p.description || '') + '</p><div class="tech-chips">' + techs.map((t) => '<span>' + esc(t) + '</span>').join('') + '</div></div><div class="project-foot">' +
      (demo ? '<a class="btn" href="' + esc(demo) + '" target="_blank" rel="noopener">Live Demo</a>' : '') +
      (gh ? '<a class="btn ghost" href="' + esc(gh) + '" target="_blank" rel="noopener">GitHub</a>' : '') +
      '<button type="button" class="ghost" onclick="openProject(\'' + esc(p.id) + '\')">Details</button></div></div>';
  }).join('');
  if (window.__setupReveal) window.__setupReveal();
}
function openProject(id) {
  const p = (portfolio.projects || []).find((x) => String(x.id) === String(id));
  if (!p) return;
  const art = CAT_ART[p.category] || ['✨', '#00c2ff'];
  const techs = String(p.technologies || p.tech || '').split(',').map((t) => t.trim()).filter(Boolean);
  const demo = p.demoUrl || p.link || '';
  const gh = p.githubUrl || p.github || '';
  document.getElementById('projectDetail').innerHTML =
    '<span class="project-cat" style="color:' + art[1] + '">' + esc(p.category || '') + '</span>' +
    '<h2 style="font-size:24px;font-weight:800;margin:8px 0 0">' + esc(p.title || '') + '</h2>' +
    '<p style="color:var(--dim);margin-top:16px">' + esc(p.description || '') + '</p>' +
    '<p style="font-size:11px;text-transform:uppercase;color:var(--dim);margin-top:20px">Technologies</p><div class="tech-chips">' + techs.map((t) => '<span>' + esc(t) + '</span>').join('') + '</div>' +
    '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:28px">' +
    (demo ? '<a class="btn" href="' + esc(demo) + '" target="_blank" rel="noopener">Open Live Demo</a>' : '') +
    (gh ? '<a class="btn ghost" href="' + esc(gh) + '" target="_blank" rel="noopener">View on GitHub</a>' : '') +
    (!demo && !gh ? '<button type="button" onclick="closeModal(\'projectModal\');document.getElementById(\'contact\').scrollIntoView({behavior:\'smooth\'})">Ask me about this project</button>' : '') +
    '</div>';
  openModal('projectModal');
}

function setFilter(f, btn) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderProjects();
}

const KIND_ICON = { Education: '🎓', Experience: '💼', Projects: '🧑‍💻', Certification: '📜', Achievement: '🏆' };
function renderTimeline() {
  document.getElementById('timelineList').innerHTML = (portfolio.timeline || []).map((t) =>
    '<div class="timeline-item"><span class="timeline-node">' + (KIND_ICON[t.kind] || '💼') + '</span><div class="glass timeline-card"><div class="timeline-top"><span class="timeline-kind">' + esc(t.kind || '') + '</span><span class="period-pill">' + esc(t.period || '') + '</span></div><h3>' + esc(t.title) + '</h3><p class="timeline-org">' + esc(t.org || '') + '</p><p class="desc">' + esc(t.description) + '</p></div></div>'
  ).join('');
}

function renderJourney() {
  const el = document.getElementById('journeyList');
  if (!el) return;
  el.innerHTML = (portfolio.timeline || []).slice(0, 4).map((t) =>
    '<div class="journey-item"><span class="journey-dot"></span><div><h4>' + esc(t.title) + ' <span>· ' + esc(t.kind || '') + '</span></h4><p>' + esc(t.org || '') + ' — ' + esc(t.period || '') + '</p></div></div>'
  ).join('');
}

const DESTINATIONS = [
  ['Reception', 'home', 'The assistant starts here. Press Start Tour to begin the guided walk through the office.'],
  ['Developer Office', 'home', 'Meet the developer: background, philosophy and career objectives.'],
  ['Skills Laboratory', 'skills', '32 skills across 7 categories, from languages and frameworks to systems and security.'],
  ['Project Showcase', 'projects', 'Real projects: this 3D portfolio and the LUXE-AURELIA fashion e-commerce platform.'],
  ['Services Department', 'pricing', 'Web, backend, database and mobile services, with Pay Advance for project deposits.'],
  ['Meeting Room', 'contact', 'Discuss your project: send a message or reach me on WhatsApp, email, LinkedIn or GitHub.']
];
function initDestinations() {
  const grid = document.getElementById('destGrid');
  if (!grid) return;
  grid.innerHTML = DESTINATIONS.map((d, i) => '<button type="button" class="dest-btn' + (i === 0 ? ' active' : '') + '" onclick="pickDestination(' + i + ')">' + d[0] + '</button>').join('');
  pickDestination(0);
}
const DEST_DEPTS = ['reception', 'developer', 'skills', 'projects', 'services', 'meeting'];
window.__officeDestinationChanged = function (deptKey) {
  const map = { reception: 0, developer: 1, skills: 2, projects: 3, services: 4, meeting: 5 };
  if (map[deptKey] != null) pickDestination(map[deptKey], true);
};
function pickDestination(i, fromOffice) {
  const d = DESTINATIONS[i];
  document.querySelectorAll('.dest-btn').forEach((b, j) => b.classList.toggle('active', j === i));
  document.getElementById('destInfoName').textContent = d[0];
  document.getElementById('destInfoText').textContent = d[2];
  document.getElementById('destOpenBtn').onclick = () => window.__portfolioNavigate(d[1]);
  if (!fromOffice && window.OfficeAssistant && typeof window.OfficeAssistant.goTo === 'function') {
    window.OfficeAssistant.goTo(DEST_DEPTS[i], { navigate: true });
  }
}
function initParticles() {
  ['particles', 'particles2'].forEach((id) => {
    const box = document.getElementById(id);
    if (!box) return;
    let html = '';
    for (let i = 0; i < 26; i++) {
      const size = (1.5 + Math.random() * 2).toFixed(1);
      const color = i % 2 ? '#8b5cf6' : '#22d3ee';
      html += '<span style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;width:' + size + 'px;height:' + size + 'px;background:' + color + ';animation-duration:' + (5 + Math.random() * 5).toFixed(1) + 's"></span>';
    }
    box.innerHTML = html;
  });
}
function initCursor() {
  const ring = document.getElementById('cursorRing');
  if (!ring || !window.matchMedia('(pointer:fine)').matches) return;
  window.addEventListener('mousemove', (e) => { ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; }, { passive: true });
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
async function refreshAdmin() { try { adminState = await (await fetch(apiUrl('admin/status'))).json(); } catch (e) { adminState = { configured: false, loggedIn: false }; } const l = document.getElementById('adminNavLink'); if (l) l.textContent = adminState.loggedIn ? '⚙ Dashboard' : '🔐 Admin Login'; return adminState; }
async function openAdmin() { await refreshAdmin(); if (adminState.loggedIn) { openAdminDashboard(); return; } document.getElementById('adminLoginTitle').textContent = adminState.configured ? 'Admin Login' : 'Create Admin Password'; document.getElementById('adminLoginBtn').textContent = adminState.configured ? 'Login' : 'Create Password'; document.getElementById('adminLoginHint').textContent = adminState.configured ? 'Only the portfolio owner can open the dashboard.' : 'First time setup: choose your admin password (at least 8 characters).'; document.getElementById('adminLoginStatus').textContent = ''; openModal('adminLoginModal'); }
async function adminLogout() { localStorage.removeItem('pf_admin_token'); await fetch(apiUrl('/api/admin/logout'), { method: 'POST' }); await refreshAdmin(); closeAdminDashboard(); closeModal('adminDashModal'); closeModal('inboxModal'); closeModal('manageModal'); }
function openPay(serviceTitle, amount) {
  fillPayServices();
  document.getElementById('payModal').classList.add('open');
  const sel = document.getElementById('payService');
  if (serviceTitle && sel) { for (const opt of sel.options) { if (opt.value === serviceTitle) { sel.value = serviceTitle; break; } } }
  const amt = document.querySelector('#payForm input[name="amount"]');
  if (amt && amount) amt.value = amount;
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
  typeLoop(); showSlide(); setInterval(nextSlide, 5200); showPhoto();
  loadPortfolio();
  // Scroll reveal animations: sections and cards animate every time
  // they enter the viewport (scroll down or back up), with varied
  // directions. Transform/opacity only, so scrolling stays smooth.
  function initReveal() {
    const SEL = '.section-head, .card, .timeline-item, .stat, .photo-wrap, .oa-stage, .oa-card, .carousel-card, .journey-card, .channel-card, .cv-card, .form-card, .brief-card, .footer-inner';
    const dirs = ['rv-up','rv-left','rv-right','rv-zoom'];
    document.querySelectorAll(SEL).forEach((el, i) => {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        el.classList.add(dirs[i % dirs.length]);
        el.style.setProperty('--rd', ((i % 8) * 55) + 'ms');
      }
    });
    const check = () => {
      const vh = window.innerHeight;
      document.querySelectorAll('.reveal').forEach((el) => {
        const r = el.getBoundingClientRect();
        const inView = r.top < vh * 0.9 && r.bottom > vh * 0.05;
        const fullyOut = r.bottom <= 0 || r.top >= vh;
        if (inView) {
          if (!el.classList.contains('in')) {
            el.classList.add('in');
            el.querySelectorAll('.skill-fill').forEach((f) => { f.style.transform = 'scaleX(1)'; });
          }
        } else if (fullyOut && el.classList.contains('in')) {
          el.classList.remove('in');
          el.querySelectorAll('.skill-fill').forEach((f) => { f.style.transform = 'scaleX(0)'; });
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
  initDestinations(); initParticles(); initCursor();
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const pct = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
    const prog = document.getElementById('progress');
    if (prog) prog.style.width = pct + '%';
    const topBtn = document.getElementById('topBtn');
    if (topBtn) topBtn.style.display = h.scrollTop > 600 ? 'block' : 'none';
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
    const res = await fetch(apiUrl('payments/create'), { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) });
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
  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => { e.preventDefault(); const pw = e.target.password.value; const url = adminState.configured ? '/api/admin/login' : '/api/admin/setup'; const res = await fetch(apiUrl(url), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) }); const out = await res.json().catch(() => ({})); if (out.token) localStorage.setItem('pf_admin_token', out.token); if (res.ok) { e.target.reset(); closeModal('adminLoginModal'); await refreshAdmin(); openAdminDashboard(); } else { document.getElementById('adminLoginStatus').textContent = out.error || 'Login failed.'; } });
  refreshAdmin();
  document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = { name: e.target.name.value.trim(), email: e.target.email.value.trim(), subject: e.target.subject.value.trim(), message: e.target.message.value.trim() };
    if (!data.name || !data.email || !data.message || !data.email.includes('@')) { document.getElementById('contactStatus').textContent = 'Please fill in name, a valid email, and a message.'; return; }
    document.getElementById('contactStatus').textContent = 'Sending...';
    const res = await fetch(apiUrl('contact'), { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) });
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
    sel.innerHTML = portfolio.services.map((x) => '<option>' + esc(x.title) + '</option>').join('') + '<option>Basic Website Package</option><option>Medium Website Package</option><option>Standard Website Package</option><option>Other / Custom Project</option>';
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

async function loadDashboard() {
  try {
    const [mr, pr] = await Promise.all([fetch(apiUrl('/api/messages')), fetch(apiUrl('/api/payments'))]);
    const msgs = mr.ok ? await mr.json() : [];
    const pays = pr.ok ? await pr.json() : [];
    const unread = msgs.filter(m => !m.read).length;
    const pending = pays.filter(p => ['Awaiting Verification','Pending','Under Review'].includes(p.status)).length;
    const paid = pays.filter(p => p.status === 'Paid').length;
    const set = (id,v)=>{const el=document.getElementById(id); if(el) el.textContent=v;};
    set('dashUnread', unread); set('dashTotal', msgs.length); set('dashPending', pending); set('dashPaid', paid);
    const box = document.getElementById('dashRecent');
    if (box) {
      if (!msgs.length) box.innerHTML = '<p class="dim">Abhi koi message nahi aya. Jab koi contact form bhare ga to yahan nazar aye ga.</p>';
      else box.innerHTML = msgs.slice(0,4).map(m=>'<div class="dash-msg'+(m.read?'':' unread')+'"><b>'+escapeHtml(m.name||'Visitor')+'</b><span>'+escapeHtml((m.message||'').slice(0,90))+'</span></div>').join('');
    }
  } catch(e) {}
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}


// ---------- User accounts, dashboards, pricing, secret owner access ----------
let currentUser = null;
function authHeaders() {
  const h = { 'Content-Type': 'application/json' };
  const t = localStorage.getItem('pf_user_token');
  if (t) h.Authorization = 'Bearer ' + t;
  return h;
}
function showAuthPage(pageId) {
  document.getElementById('loginPage').hidden = pageId !== 'loginPage';
  document.getElementById('registerPage').hidden = pageId !== 'registerPage';
  document.body.classList.add('dash-open');
  window.scrollTo(0, 0);
  const first = document.querySelector('#' + pageId + ' input');
  if (first) setTimeout(() => first.focus(), 60);
}
function openLoginPage() { document.getElementById('loginStatus').textContent = ''; showAuthPage('loginPage'); }
function openRegisterPage() { document.getElementById('registerStatus').textContent = ''; showAuthPage('registerPage'); }
function closeAuthPages() {
  document.getElementById('loginPage').hidden = true;
  document.getElementById('registerPage').hidden = true;
  if (document.getElementById('userDashPage').hidden && document.getElementById('adminDashPage').hidden && document.getElementById('loginPage').hidden && document.getElementById('registerPage').hidden) document.body.classList.remove('dash-open');
}
function openAuth(mode) { if (mode === 'register') openRegisterPage(); else openLoginPage(); }
function togglePw(btn) {
  const input = btn.parentElement.querySelector('input');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
}
function renderAuthState() {
  const logged = Boolean(currentUser);
  document.getElementById('authActions').hidden = logged;
  document.getElementById('userActions').hidden = !logged;
  if (logged) {
    document.getElementById('navUserName').textContent = currentUser.name.split(' ')[0];
    document.getElementById('userDashName').textContent = currentUser.name;
    document.getElementById('userWelcomeName').textContent = currentUser.name.split(' ')[0];
  }
}
let refreshSeq = 0;
async function refreshUser() {
  const seq = ++refreshSeq;
  const sentToken = localStorage.getItem('pf_user_token');
  if (!sentToken) { currentUser = null; renderAuthState(); return null; }
  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((res) => setTimeout(res, attempt * 1200));
    if (seq !== refreshSeq || localStorage.getItem('pf_user_token') !== sentToken) return currentUser;
    try {
      const r = await fetch(apiUrl('auth/me'), { headers: authHeaders() });
      if (seq !== refreshSeq) return currentUser;
      if (r.ok) { currentUser = (await r.json()).user; renderAuthState(); return currentUser; }
      lastStatus = r.status;
    } catch (e) { lastStatus = 0; }
  }
  if (seq === refreshSeq && localStorage.getItem('pf_user_token') === sentToken && lastStatus === 401) {
    currentUser = null;
    localStorage.removeItem('pf_user_token');
  }
  renderAuthState();
  return currentUser;
}
async function userLogout() {
  try { await fetch(apiUrl('auth/logout'), { method: 'POST', headers: authHeaders() }); } catch (e) {}
  localStorage.removeItem('pf_user_token');
  currentUser = null;
  closeUserDashboard();
  renderAuthState();
}
function openPayPackage(name, amount) { openPay(name, amount); }

function toggleDashSidebar(id, force) {
  const sb = document.getElementById(id);
  const ov = document.getElementById(id + 'Overlay');
  const open = typeof force === 'boolean' ? force : !sb.classList.contains('open');
  sb.classList.toggle('open', open);
  if (ov) ov.classList.toggle('open', open);
}
function showDashPage(pageId) {
  document.body.classList.add('dash-open');
  document.getElementById(pageId).hidden = false;
  window.scrollTo(0, 0);
}
function hideDashPage(pageId) {
  document.getElementById(pageId).hidden = true;
  if (document.getElementById('userDashPage').hidden && document.getElementById('adminDashPage').hidden && document.getElementById('loginPage').hidden && document.getElementById('registerPage').hidden) document.body.classList.remove('dash-open');
}

async function openUserDashboard() {
  if (currentUser && localStorage.getItem('pf_user_token')) {
    showDashPage('userDashPage');
    loadUserDashboard();
    refreshUser();
    return;
  }
  const user = await refreshUser();
  if (!user) { openAuth('login'); return; }
  showDashPage('userDashPage');
  loadUserDashboard();
}
function closeUserDashboard() { hideDashPage('userDashPage'); toggleDashSidebar('userSidebar', false); }
function showUserPanel(name, btn) {
  ['overview', 'orders', 'payments', 'messages', 'profile'].forEach((n) => { document.getElementById('userPanel-' + n).hidden = n !== name; });
  document.querySelectorAll('#userSidebar .dash-link').forEach((b) => b.classList.toggle('active', b === btn));
  toggleDashSidebar('userSidebar', false);
  if (name === 'orders' || name === 'payments') loadUserOrders();
  if (name === 'messages') loadUserMessages();
}
function orderTimeline(o) {
  const st = o.status || 'Pending';
  const steps = ['Order Created', 'Payment Submitted', 'Awaiting Verification', st === 'Failed' ? 'Rejected' : 'Paid / Confirmed'];
  let done = 1;
  if (st === 'Awaiting Verification' || st === 'Under Review') done = 3;
  if (st === 'Paid' || st === 'Failed') done = 4;
  if (st === 'Pending' && o.txnId) done = 2;
  const cls = st === 'Paid' ? 'tl-paid' : st === 'Failed' ? 'tl-failed' : 'tl-pending';
  return '<div class="order-timeline ' + cls + '">' + steps.map((label, i) =>
    '<div class="tl-step' + (i < done ? ' done' : '') + '"><span class="tl-dot"></span><span class="tl-label">' + esc(label) + '</span></div>'
  ).join('') + '</div>';
}
function orderCard(o, withPay) {
  const badge = o.status === 'Paid' ? '✅ Paid / Confirmed' : o.status === 'Failed' ? '❌ Rejected' : o.status === 'Under Review' ? '⚠️ Under Review' : o.status === 'Awaiting Verification' ? '⏳ Awaiting Verification' : '⏳ Pending';
  let payHtml = '';
  if (withPay && !['Paid', 'Failed'].includes(o.status)) {
    payHtml = '<p class="txn-row"><input id="txn-' + esc(o.id) + '" placeholder="Transaction ID" value="' + esc(o.txnId || '') + '"> <button type="button" onclick="submitTxn(\'' + esc(o.id) + '\',\'' + esc(o.statusToken || '') + '\')">I Have Paid</button></p>';
  }
  return '<div class="glass card order-card"><p><strong>Order ID: ' + esc(o.id) + '</strong> · <strong>' + badge + '</strong></p><p>Service: ' + esc(o.service || '') + '<br>Amount: PKR ' + esc(o.amount) + ' · Method: ' + esc(o.method || '') + '<br>Date: ' + esc(String(o.createdAt || '').slice(0, 10)) + (o.txnId ? '<br>Transaction: ' + esc(o.txnId) : '') + '</p>' + orderTimeline(o) + payHtml + '</div>';
}
let myOrders = [];
async function loadUserOrders() {
  try {
    const r = await fetch(apiUrl('my/orders'), { headers: authHeaders() });
    myOrders = r.ok ? await r.json() : [];
  } catch (e) { myOrders = []; }
  const empty = '<p class="dim">No orders yet. Book a service or a pricing package and your order will appear here with live status.</p>';
  document.getElementById('userOrdersList').innerHTML = myOrders.length ? myOrders.map((o) => orderCard(o, false)).join('') : empty;
  document.getElementById('userPaymentsList').innerHTML = myOrders.length ? myOrders.map((o) => orderCard(o, true)).join('') : empty;
  document.getElementById('userRecentOrders').innerHTML = myOrders.length ? myOrders.slice(0, 3).map((o) => orderCard(o, false)).join('') : empty;
  const paidSum = myOrders.filter((o) => o.status === 'Paid').reduce((a, o) => a + Number(o.amount || 0), 0);
  document.getElementById('uStatOrders').textContent = myOrders.length;
  document.getElementById('uStatPending').textContent = myOrders.filter((o) => ['Pending', 'Awaiting Verification', 'Under Review'].includes(o.status)).length;
  document.getElementById('uStatPaid').textContent = 'PKR ' + paidSum.toLocaleString();
}
async function submitTxn(id, token) {
  const input = document.getElementById('txn-' + id);
  const txnRef = input ? input.value.trim() : '';
  await fetch(apiUrl('payments/') + encodeURIComponent(id) + '/claim-paid', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ token, txnRef }) });
  loadUserOrders();
}
async function claimOrder() {
  const ref = document.getElementById('claimRef').value.trim();
  const email = document.getElementById('claimEmail').value.trim();
  const r = await fetch(apiUrl('my/orders/claim'), { method: 'POST', headers: authHeaders(), body: JSON.stringify({ ref, email }) });
  const out = await r.json().catch(() => ({}));
  document.getElementById('claimStatus').textContent = r.ok ? 'Order added to your account.' : (out.error || 'Could not add that order.');
  if (r.ok) loadUserOrders();
}
async function loadUserMessages() {
  try {
    const r = await fetch(apiUrl('my/messages'), { headers: authHeaders() });
    const msgs = r.ok ? await r.json() : [];
    document.getElementById('uStatMessages').textContent = msgs.length;
    document.getElementById('userMessagesList').innerHTML = msgs.length ? msgs.map((m) =>
      '<div class="glass card"><strong>' + esc(m.subject || 'Message') + '</strong><p>' + esc(m.message) + '</p><small>' + esc(String(m.createdAt || '').slice(0, 10)) + ' · ' + (m.emailed ? '✅ Delivered by email' : '📥 Saved in inbox') + (m.read ? ' · Read' : '') + '</small></div>'
    ).join('') : '<p class="dim">No messages yet. Messages you send from the contact form will appear here.</p>';
  } catch (e) { /* keep empty state */ }
}
async function loadUserDashboard() {
  await loadUserOrders();
  await loadUserMessages();
  const f = document.getElementById('userProfileForm');
  if (f && currentUser) { f.name.value = currentUser.name || ''; f.email.value = currentUser.email || ''; f.mobile.value = currentUser.mobile || ''; }
}

// ----- Admin full-page dashboard -----
function mountAdminPanels() {
  const manageMount = document.getElementById('adminManageMount');
  const manageBox = document.querySelector('#manageModal .box');
  if (manageMount && manageBox && !manageMount.contains(manageBox)) {
    manageBox.querySelectorAll('button').forEach((b) => { if (b.textContent.trim() === 'Close') b.style.display = 'none'; });
    manageMount.appendChild(manageBox);
  }
  const settingsMount = document.getElementById('adminSettingsMount');
  const settingsBox = document.querySelector('#paySettingsModal .box');
  if (settingsMount && settingsBox && !settingsMount.contains(settingsBox)) {
    settingsBox.querySelectorAll('button').forEach((b) => { if (b.textContent.trim() === 'Close') b.style.display = 'none'; });
    settingsMount.appendChild(settingsBox);
  }
}
async function openAdminDashboard() {
  await refreshAdmin();
  if (!adminState.loggedIn) { openAdmin(); return; }
  mountAdminPanels();
  showDashPage('adminDashPage');
  loadAdminOverview();
  loadMessages();
}
function closeAdminDashboard() { hideDashPage('adminDashPage'); toggleDashSidebar('adminSidebar', false); }
function showAdminPanel(name, btn) {
  ['overview', 'inbox', 'payments', 'manage', 'settings'].forEach((n) => { document.getElementById('adminPanel-' + n).hidden = n !== name; });
  document.querySelectorAll('#adminSidebar .dash-link').forEach((b) => b.classList.toggle('active', b === btn));
  toggleDashSidebar('adminSidebar', false);
  if (name === 'overview') loadAdminOverview();
  if (name === 'inbox') loadAdminInbox();
  if (name === 'payments') loadAdminPayments();
  if (name === 'manage') loadMessages();
  if (name === 'settings') loadPaySettings();
}
function barChart(series, keys, colors) {
  const max = Math.max(1, ...series.flatMap((d) => keys.map((k) => Number(d[k] || 0))));
  const w = 560, h = 170, pad = 26, bw = (w - pad * 2) / Math.max(1, series.length);
  let bars = '';
  series.forEach((d, i) => {
    keys.forEach((k, j) => {
      const v = Number(d[k] || 0);
      const bh = (v / max) * (h - 46);
      const x = pad + i * bw + j * (bw / keys.length);
      bars += '<rect x="' + x.toFixed(1) + '" y="' + (h - 24 - bh).toFixed(1) + '" width="' + Math.max(2, bw / keys.length - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + colors[j] + '"><title>' + esc(d.label) + ' ' + esc(k) + ': ' + v + '</title></rect>';
    });
    if (i % 2 === 0) bars += '<text x="' + (pad + i * bw).toFixed(1) + '" y="' + (h - 6) + '" font-size="9" fill="#9aa7c7">' + esc(d.label) + '</text>';
  });
  const legend = keys.map((k, j) => '<span class="chart-legend"><i style="background:' + colors[j] + '"></i>' + esc(k) + '</span>').join(' ');
  return '<div class="chart-legend-row">' + legend + '</div><svg viewBox="0 0 ' + w + ' ' + h + '" class="chart-svg" role="img">' + bars + '</svg>';
}
function donutChart(obj, colors) {
  const entries = Object.entries(obj || {});
  const total = entries.reduce((a, [, v]) => a + Number(v || 0), 0);
  if (!total) return '<p class="dim">No data yet. This graph fills from real payments.</p>';
  let acc = 0;
  const r = 62, c = 2 * Math.PI * r;
  const segs = entries.map(([k, v], i) => {
    const frac = Number(v) / total;
    const seg = '<circle cx="80" cy="80" r="' + r + '" fill="none" stroke="' + colors[i % colors.length] + '" stroke-width="22" stroke-dasharray="' + (frac * c).toFixed(1) + ' ' + c.toFixed(1) + '" stroke-dashoffset="' + (-acc * c).toFixed(1) + '" transform="rotate(-90 80 80)"><title>' + esc(k) + ': ' + v + '</title></circle>';
    acc += frac;
    return seg;
  }).join('');
  const legend = entries.map(([k, v], i) => '<div class="chart-legend"><i style="background:' + colors[i % colors.length] + '"></i>' + esc(k) + ': ' + v + '</div>').join('');
  return '<div class="donut-wrap"><svg viewBox="0 0 160 160" class="donut-svg">' + segs + '<text x="80" y="86" text-anchor="middle" font-size="20" fill="#edf2ff" font-weight="800">' + total + '</text></svg><div>' + legend + '</div></div>';
}
async function loadAdminOverview() {
  try {
    const r = await fetch(apiUrl('admin/dashboard'));
    if (!r.ok) return;
    const d = await r.json();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('aStatMessages', d.kpis.totalMessages); set('aStatUnread', d.kpis.unreadMessages);
    set('aStatOrders', d.kpis.totalOrders); set('aStatPending', d.kpis.pendingOrders);
    set('aStatRevenue', 'PKR ' + Number(d.kpis.revenue || 0).toLocaleString()); set('aStatUsers', d.kpis.totalUsers);
    document.getElementById('chartMsgOrders').innerHTML = barChart(d.series14, ['messages', 'orders'], ['#22d3ee', '#8b5cf6']);
    document.getElementById('chartRevenue').innerHTML = barChart(d.series14, ['revenue'], ['#34d399']);
    document.getElementById('chartEmail').innerHTML = barChart(d.series14, ['emailed', 'emailFailed'], ['#22d3ee', '#f87171']);
    document.getElementById('chartByStatus').innerHTML = donutChart(d.byStatus, ['#34d399', '#f59e0b', '#f87171', '#22d3ee', '#8b5cf6']);
    document.getElementById('chartByMethod').innerHTML = donutChart(d.byMethod, ['#22d3ee', '#8b5cf6', '#f59e0b', '#34d399']);
    document.getElementById('adminRecentActivity').innerHTML = d.recentActivity.length ? d.recentActivity.map((a) =>
      '<div class="dash-msg"><b>' + esc(a.title) + '</b><span>' + esc(a.detail || '') + ' · ' + esc(String(a.at || '').slice(0, 10)) + '</span></div>'
    ).join('') : '<p class="dim">No activity yet. Messages and orders will appear here.</p>';
  } catch (e) { /* honest empty state stays */ }
}
async function loadAdminInbox() {
  try {
    const r = await fetch(apiUrl('messages'));
    const msgs = r.ok ? await r.json() : [];
    const unread = msgs.filter((m) => !m.read).length;
    document.getElementById('adminInboxCount').textContent = msgs.length + ' message(s), ' + unread + ' unread.';
    document.getElementById('adminInboxList').innerHTML = msgs.length ? msgs.slice().reverse().map((m) =>
      '<div class="glass card"><strong>' + esc(m.name) + '</strong> (' + esc(m.email) + ') ' + (m.read ? '' : '<span class="pill">New</span>') + '<br><strong>' + esc(m.subject || '') + '</strong><p>' + esc(m.message) + '</p><small>' + esc(String(m.createdAt || '').slice(0, 10)) + ' · ' + (m.emailed ? '✅ Emailed' : '📥 Email pending') + '</small><br><button type="button" onclick="adminMarkRead(\'' + esc(m.id) + '\')">Mark read</button> <button type="button" onclick="adminResend(\'' + esc(m.id) + '\')">Resend email</button> <button class="ghost" type="button" onclick="adminDeleteMessage(\'' + esc(m.id) + '\')">Delete</button></div>'
    ).join('') : '<p class="dim">No messages yet.</p>';
  } catch (e) { /* ignore */ }
}
async function adminMarkRead(id) { await fetch(apiUrl('messages/') + encodeURIComponent(id) + '/read', { method: 'POST' }); loadAdminInbox(); loadMessages(); }
async function adminResend(id) { await fetch(apiUrl('messages/') + encodeURIComponent(id) + '/resend', { method: 'POST' }); loadAdminInbox(); }
async function adminDeleteMessage(id) { await fetch(apiUrl('messages/') + encodeURIComponent(id), { method: 'DELETE' }); loadAdminInbox(); loadMessages(); }
async function loadAdminPayments() {
  try {
    const r = await fetch(apiUrl('payments'));
    const items = r.ok ? await r.json() : [];
    document.getElementById('adminPaymentsList').innerHTML = items.length ? items.map((p) =>
      '<div class="glass card"><strong>' + esc(p.id) + '</strong> · PKR ' + esc(p.amount) + ' · ' + esc(p.method) + '<br>' + esc(p.service) + '<br>' + esc(p.name) + ' · ' + esc(p.email) + ' · ' + esc(p.mobile) + '<br>Status: <strong>' + esc(p.status) + '</strong>' + (p.txnId ? ' · Txn: ' + esc(p.txnId) : '') + '<br><button type="button" onclick="adminSetStatus(\'' + esc(p.id) + '\',\'Paid\')">Mark Paid</button> <button type="button" onclick="adminSetStatus(\'' + esc(p.id) + '\',\'Under Review\')">Under Review</button> <button class="ghost" type="button" onclick="adminSetStatus(\'' + esc(p.id) + '\',\'Failed\')">Reject</button></div>'
    ).join('') : '<p class="dim">No payments yet.</p>';
  } catch (e) { /* ignore */ }
}
async function adminSetStatus(id, status) {
  await fetch(apiUrl('payments/') + encodeURIComponent(id) + '/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
  loadAdminPayments();
  loadAdminOverview();
}

// Secret owner access: URL hash or typed keyword opens the owner login.
// The keyword is never printed on the public page.
(function initSecretAdminAccess() {
  const SECRET = 'ibraradmin';
  let buffer = '';
  function checkHash() {
    const h = String(location.hash || '').toLowerCase();
    const p = String(location.pathname || '').toLowerCase().replace(/\/+$/, '');
    if (h === '#admin' || h === '#/admin' || p === '/admin') {
      history.replaceState(null, '', '/admin');
      openAdmin();
    }
  }
  window.addEventListener('hashchange', checkHash);
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (!e.key || e.key.length !== 1) return;
    buffer = (buffer + e.key.toLowerCase()).slice(-SECRET.length);
    if (buffer === SECRET) { buffer = ''; openAdmin(); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkHash);
  else checkHash();
})();

document.addEventListener('DOMContentLoaded', () => {
  async function handleAuthSubmit(e, url, body, statusId) {
    e.preventDefault();
    const f = e.target;
    const status = document.getElementById(statusId);
    status.textContent = '';
    try {
      const r = await fetch(apiUrl(url), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const out = await r.json().catch(() => ({}));
      if (r.ok && out.token) {
        localStorage.setItem('pf_user_token', out.token);
        currentUser = out.user;
        renderAuthState();
        f.reset();
        closeAuthPages();
        openUserDashboard();
      } else {
        status.textContent = out.error || 'Could not continue. Please try again.';
      }
    } catch (err) {
      status.textContent = 'Network problem. Please check your connection and try again.';
    }
  }
  async function handleGoogleCredential(response) {
    const statusEls = [document.getElementById('loginStatus'), document.getElementById('registerStatus')];
    try {
      const r = await fetch(apiUrl('auth/google'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential: response.credential }) });
      const out = await r.json().catch(() => ({}));
      if (r.ok && out.token) {
        localStorage.setItem('pf_user_token', out.token);
        currentUser = out.user;
        renderAuthState();
        closeAuthPages();
        openUserDashboard();
      } else {
        statusEls.forEach((el) => { if (el) el.textContent = out.error || 'Google login failed. Please try again.'; });
      }
    } catch (err) {
      statusEls.forEach((el) => { if (el) el.textContent = 'Network problem. Please check your connection and try again.'; });
    }
  }
  function initGoogleButtons() {
    if (!window.google || !window.google.accounts || !window.GOOGLE_CLIENT_ID) return false;
    window.google.accounts.id.initialize({ client_id: window.GOOGLE_CLIENT_ID, callback: handleGoogleCredential });
    ['googleBtnLogin', 'googleBtnRegister'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) window.google.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', text: 'continue_with', shape: 'pill', width: 320 });
    });
    return true;
  }
  if (!initGoogleButtons()) {
    let tries = 0;
    const iv = setInterval(() => { tries += 1; if (initGoogleButtons() || tries > 40) clearInterval(iv); }, 250);
  }
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', (e) => {
    const f = e.target;
    handleAuthSubmit(e, 'auth/login', { email: f.email.value.trim(), password: f.password.value }, 'loginStatus');
  });
  const registerForm = document.getElementById('registerForm');
  if (registerForm) registerForm.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.password.value !== f.confirm.value) {
      e.preventDefault();
      document.getElementById('registerStatus').textContent = 'Passwords do not match. Please type the same password in both fields.';
      f.confirm.focus();
      return;
    }
    handleAuthSubmit(e, 'auth/register', { name: f.name.value.trim(), email: f.email.value.trim(), mobile: f.mobile.value.trim(), password: f.password.value }, 'registerStatus');
  });
  const profileForm = document.getElementById('userProfileForm');
  if (profileForm) profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const r = await fetch(apiUrl('auth/profile'), { method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ name: e.target.name.value.trim(), mobile: e.target.mobile.value.trim() }) });
    const out = await r.json().catch(() => ({}));
    if (r.ok) { currentUser = out.user; renderAuthState(); document.getElementById('userProfileStatus').textContent = 'Profile saved.'; }
    else document.getElementById('userProfileStatus').textContent = out.error || 'Could not save profile.';
  });
  refreshUser();
});
