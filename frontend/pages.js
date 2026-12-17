// Shared script for about.html and contact.html: loads live portfolio data,
// renders profile content, contact channels, journey, forms and page chrome.
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function toggleMenu() { document.getElementById('navLinks').classList.toggle('open'); }

// About photo toggle
const photos = [
  { src: 'assets/photo-formal.png', alt: 'Muhammad Ibrar, formal photo' },
  { src: 'assets/photo-traditional.jpg', alt: 'Muhammad Ibrar, traditional photo' }
];
let photoIndex = 0;
function togglePhoto(kind) {
  photoIndex = kind === 'traditional' ? 1 : 0;
  const img = document.getElementById('aboutPhoto');
  if (img) { img.src = photos[photoIndex].src; img.alt = photos[photoIndex].alt; }
  const fb = document.getElementById('photoFormalBtn'), tb = document.getElementById('photoTradBtn');
  if (fb) fb.className = photoIndex === 0 ? '' : 'ghost';
  if (tb) tb.className = photoIndex === 1 ? '' : 'ghost';
}

let lastBriefText = '';
function copyBrief() {
  if (!lastBriefText) return;
  navigator.clipboard.writeText(lastBriefText).then(() => {
    document.getElementById('briefStatus').textContent = 'Brief copied. Paste it in the message form or WhatsApp.';
  }).catch(() => { document.getElementById('briefStatus').textContent = 'Copy failed, select the text manually.'; });
}

async function loadPage() {
  let portfolio = { profile: {}, timeline: [] };
  try { portfolio = await (await fetch(apiUrl('portfolio'))).json(); } catch (e) { /* fallbacks below */ }
  const p = portfolio.profile || {};
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v || ''; };
  set('statProjects', p.statProjects || '2+');
  set('statTechs', p.statTechs || '30+');
  set('statExp', String(p.statExp || '2').replace(/[^0-9+]/g, '') || '2');
  set('aboutIntro', p.aboutIntro);
  set('aboutBackground', p.aboutBackground);
  set('aboutInterests', p.interests);
  set('aboutPhilosophy', p.philosophy);
  set('aboutApproach', p.approach);
  set('aboutObjectives', p.objectives);
  const jl = document.getElementById('journeyList');
  if (jl) jl.innerHTML = (portfolio.timeline || []).slice(0, 4).map((t) =>
    '<div class="journey-item"><span class="journey-dot"></span><div><h4>' + esc(t.title) + ' <span>· ' + esc(t.kind || '') + '</span></h4><p>' + esc(t.org || '') + ' — ' + esc(t.period || '') + '</p></div></div>'
  ).join('');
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
  const cl = document.getElementById('contactLinks');
  if (cl) cl.innerHTML = channels.map((c) =>
    '<a class="glass channel-card" href="' + esc(c[3]) + '" target="_blank" rel="noopener"><span class="channel-icon">' + c[0] + '</span><span><span class="channel-label">' + c[1] + '</span><br><span class="channel-value">' + esc(c[2]) + '</span></span><span class="channel-arrow">→</span></a>'
  ).join('');
  const sr = document.getElementById('socialRow');
  if (sr) sr.innerHTML = channels.map((c) => '<a href="' + esc(c[3]) + '" target="_blank" rel="noopener" aria-label="' + c[1] + '">' + c[0] + '</a>').join('');
  // reveal + head line
  document.querySelectorAll('.section-head, .card, .journey-card, .channel-card, .cv-card, .form-card, .brief-card, .stat, .photo-wrap, .footer-inner').forEach((el, i) => {
    el.classList.add('reveal'); el.style.setProperty('--rd', ((i % 8) * 55) + 'ms');
  });
  const check = () => {
    const vh = window.innerHeight || 800;
    document.querySelectorAll('.reveal').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > vh * 0.05) el.classList.add('in');
      else if (r.bottom <= 0 || r.top >= vh) el.classList.remove('in');
    });
  };
  check(); window.addEventListener('scroll', check, { passive: true }); setInterval(check, 600);
  // particles on contact page
  const box = document.getElementById('particles2');
  if (box) {
    let html = '';
    for (let i = 0; i < 26; i++) {
      const size = (1.5 + Math.random() * 2).toFixed(1);
      html += '<span style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;width:' + size + 'px;height:' + size + 'px;background:' + (i % 2 ? '#8b5cf6' : '#22d3ee') + ';animation-duration:' + (5 + Math.random() * 5).toFixed(1) + 's"></span>';
    }
    box.innerHTML = html;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadPage();
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const bar = document.getElementById('progress');
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    const topBtn = document.getElementById('topBtn');
    if (topBtn) topBtn.style.display = h.scrollTop > 600 ? 'block' : 'none';
  }, { passive: true });
  const cf = document.getElementById('contactForm');
  if (cf) cf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(cf);
    const payload = { name: fd.get('name'), email: fd.get('email'), subject: fd.get('subject'), message: fd.get('message') };
    const status = document.getElementById('contactStatus');
    status.textContent = 'Sending…';
    try {
      const res = await fetch(apiUrl('messages'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Send failed');
      status.textContent = data.emailStatus === 'emailed' ? 'Message sent. It has reached my inbox and email. I will reply soon.' : 'Message saved in my inbox. I will reply soon.';
      cf.reset();
    } catch (err) { status.textContent = 'Could not send right now. Please try WhatsApp or email directly.'; }
  });
  const bf = document.getElementById('briefFormPage');
  if (bf) bf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(bf);
    const payload = { name: fd.get('name'), type: fd.get('type'), details: fd.get('details') };
    lastBriefText = 'Project Brief\nName: ' + payload.name + '\nProject type: ' + payload.type + '\nDetails: ' + payload.details;
    const out = document.getElementById('briefOutput');
    out.hidden = false; out.textContent = lastBriefText;
    document.getElementById('copyBriefBtn').hidden = false;
    try { await fetch(apiUrl('briefs'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); } catch (err) { /* brief still shown */ }
    document.getElementById('briefStatus').textContent = 'Brief ready. Copy it into the message form or WhatsApp.';
  });
});
