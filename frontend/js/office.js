/* ============================================================================
 * 3D Virtual Office Assistant — Muhammad Ibrar's portfolio
 * ----------------------------------------------------------------------------
 * Standalone ES module. No npm, no CDN, no network fetches.
 *
 * Load order (see the HTML snippet in the delivery report):
 *   1. <script src="js/gsap.min.js"></script>      (classic, UMD -> window.gsap)
 *   2. <script type="module" src="js/office.js"></script>
 *
 * Three.js is loaded with a dynamic import of './three.module.js' (same file
 * the task specifies). A dynamic import is used on purpose: if the Three.js
 * bundle cannot load (for example its './three.core.js' dependency is not
 * vendored yet), the module still initialises and the tour options keep
 * working as plain buttons with the WebGL fallback message, instead of the
 * whole module dying on a static-import error.
 *
 * GSAP is optional: camera moves use window.gsap when it exists and fall
 * back to a manual lerp in the render loop when it does not.
 *
 * Public API (no exports): window.OfficeAssistant =
 *   { startTour, goTo, setLanguage, toggleMute, replay, skipIntro,
 *     restartTour, getState }
 *
 * Required DOM ids (created as minimal fallbacks if missing):
 *   #office-canvas, #office-bubble, #office-bubble-text, #office-options,
 *   #office-lang, #oa-start, #oa-talk, #oa-replay, #oa-mute, #oa-skip,
 *   #oa-restart, #oa-text-input
 * ========================================================================== */

'use strict';

/* ------------------------------------------------------------------ */
/* Fixed content: dialogues and departments (do not invent more).      */
/* ------------------------------------------------------------------ */

const DIALOGUES = {
  welcome: {
    en: "Hello! Welcome to my developer office. I'm your virtual personal assistant. I'll guide you through the developer's professional world.",
    ur: 'السلام علیکم! ہمارے ڈیولپر آفس میں خوش آمدید۔ میں آپ کا ورچوئل اسسٹنٹ ہوں اور آپ کو اس آفس کا مکمل ٹور کرواؤں گا۔',
    urSpoken: 'Assalam o alaikum! Hamaray developer office mein khush amdeed. Mein aap ka virtual assistant hoon aur aap ko is office ka mukammal tour karwaoon ga.',
  },
  question: {
    en: 'Welcome! Would you like me to introduce you to the developer?',
    ur: 'خوش آمدید! کیا آپ چاہتے ہیں کہ میں آپ کو ڈیولپر سے ملواؤں؟',
    urSpoken: 'Khush amdeed! Kya aap chahtay hain ke mein aap ko developer se milwaoon?',
  },
  developer: {
    en: "Excellent! Follow me. I'll take you to the developer's private office.",
    ur: 'بہت اچھا! میرے پیچھے آئیں۔ میں آپ کو ڈیولپر کے پرائیویٹ آفس لے جاتا ہوں۔',
    urSpoken: 'Bohat acha! Meray peechay aayein. Mein aap ko developer ke private office le jata hoon.',
  },
  skills: {
    en: "Let me show you the developer's technical skills and programming expertise.",
    ur: 'آئیے میں آپ کو ڈیولپر کی تکنیکی مہارتیں اور پروگرامنگ کی مہارت دکھاتا ہوں۔',
    urSpoken: 'Aaiye mein aap ko developer ki technical maharatain aur programming ki maharat dikhata hoon.',
  },
  projects: {
    en: "Here you can explore the developer's actual software projects.",
    ur: 'یہاں آپ ڈیولپر کے اصل سافٹ ویئر پروجیکٹس دیکھ سکتے ہیں۔',
    urSpoken: 'Yahan aap developer ke asal software projects dekh saktay hain.',
  },
  services: {
    en: 'The developer provides complete web development, backend, database, and mobile application services.',
    ur: 'ڈیولپر مکمل ویب ڈیولپمنٹ، بیک اینڈ، ڈیٹا بیس اور موبائل ایپلیکیشن کی خدمات فراہم کرتا ہے۔',
    urSpoken: 'Developer mukammal web development, backend, database aur mobile application ki khidmat faraham karta hai.',
  },
  contact: {
    en: "Let's head to the meeting room so you can discuss your project.",
    ur: 'آئیے میٹنگ روم چلتے ہیں تاکہ آپ اپنے پروجیکٹ پر بات کر سکیں۔',
    urSpoken: 'Aaiye meeting room chaltay hain taake aap apnay project par baat kar sakein.',
  },
  goodbye: {
    en: 'Thank you for visiting the developer office. Hope to see you again soon!',
    ur: 'ڈیولپر آفس آنے کا شکریہ۔ امید ہے جلد دوبارہ ملاقات ہوگی!',
    urSpoken: 'Developer office aanay ka shukriya. Umeed hai jald dobara mulaqat hogi!',
  },
  listening: {
    en: 'I am listening. Tell me where you would like to go.',
    ur: 'میں سن رہا ہوں۔ بتائیں آپ کہاں جانا چاہتے ہیں۔',
    urSpoken: 'Mein sun raha hoon. Batayein aap kahan jana chahtay hain.',
  },
  thinking: {
    en: 'Let me think about that.',
    ur: 'مجھے اس بارے میں سوچنے دیں۔',
    urSpoken: 'Mujhay is baaray mein sochnay dein.',
  },
  notunderstood: {
    en: 'I can take you to the developer, skills, projects, services or the meeting room. Try one of the options below.',
    ur: 'میں آپ کو ڈیولپر، مہارتوں، پروجیکٹس، خدمات یا میٹنگ روم لے جا سکتا ہوں۔ نیچے دیے گئے اختیارات میں سے ایک آزمائیں۔',
    urSpoken: 'Mein aap ko developer, maharaton, projects, khidmat ya meeting room le ja sakta hoon. Neeche diye gaye ikhtiyarat mein se ek aazmayein.',
  },
  skipped: {
    en: 'No problem. The tour is skipped: explore freely with the destination buttons or page navigation. I am here if you need me.',
    ur: 'کوئی بات نہیں۔ ٹور چھوڑ دیا گیا ہے: منزل کے بٹن یا صفحے کی نیویگیشن سے آزادانہ دیکھیں۔ ضرورت ہو تو میں حاضر ہوں۔',
    urSpoken: 'Koi baat nahi. Tour chhor diya gaya hai: manzil ke button ya safhay ki navigation se azaadana dekhein. Zaroorat ho to mein haazir hoon.',
  },
  reception: {
    en: 'This is the reception of the developer office. From here I can take you anywhere.',
    ur: 'یہ ڈیولپر آفس کا استقبالیہ ہے۔ یہاں سے میں آپ کو کہیں بھی لے جا سکتا ہوں۔',
    urSpoken: 'Yeh developer office ka istiqbaliya hai. Yahan se mein aap ko kahin bhi le ja sakta hoon.',
  },
  meeting: {
    en: 'We have reached the meeting room. Use the contact form below to share your project, timeline and goals, and the developer will reply with a plan.',
    ur: 'ہم میٹنگ روم میں پہنچ گئے ہیں۔ نیچے رابطہ فارم استعمال کر کے اپنے پروجیکٹ، وقت اور اہداف بتائیں، اور ڈیولپر ایک منصوبے کے ساتھ جواب دے گا۔',
    urSpoken: 'Hum meeting room mein pohanch gaye hain. Neeche rabta form istemal kar ke apnay project, waqt aur ahdaaf batayein, aur developer ek mansobay ke sath jawab dega.',
  },
  viewing_reception: {
    en: 'You are now viewing: Reception. Ask me to speak if you would like the introduction.',
    ur: 'آپ اب دیکھ رہے ہیں: استقبالیہ۔ تعارف سننا ہو تو مجھ سے کہیں۔',
    urSpoken: 'Aap ab dekh rahay hain: Istiqbaliya. Taaruf sunna ho to mujh se kahein.',
  },
  viewing_developer: {
    en: 'You are now viewing: Developer Office. Ask me to speak if you would like the introduction.',
    ur: 'آپ اب دیکھ رہے ہیں: ڈیولپر آفس۔ تعارف سننا ہو تو مجھ سے کہیں۔',
    urSpoken: 'Aap ab dekh rahay hain: Developer Office. Taaruf sunna ho to mujh se kahein.',
  },
  viewing_skills: {
    en: 'You are now viewing: Skills Laboratory. Ask me to speak if you would like the introduction.',
    ur: 'آپ اب دیکھ رہے ہیں: مہارت لیبارٹری۔ تعارف سننا ہو تو مجھ سے کہیں۔',
    urSpoken: 'Aap ab dekh rahay hain: Maharat Laboratory. Taaruf sunna ho to mujh se kahein.',
  },
  viewing_projects: {
    en: 'You are now viewing: Project Showcase. Ask me to speak if you would like the introduction.',
    ur: 'آپ اب دیکھ رہے ہیں: پروجیکٹ شوکیس۔ تعارف سننا ہو تو مجھ سے کہیں۔',
    urSpoken: 'Aap ab dekh rahay hain: Project Showcase. Taaruf sunna ho to mujh se kahein.',
  },
  viewing_services: {
    en: 'You are now viewing: Services Department. Ask me to speak if you would like the introduction.',
    ur: 'آپ اب دیکھ رہے ہیں: خدمات شعبہ۔ تعارف سننا ہو تو مجھ سے کہیں۔',
    urSpoken: 'Aap ab dekh rahay hain: Khidmat Shoba. Taaruf sunna ho to mujh se kahein.',
  },
  viewing_meeting: {
    en: 'You are now viewing: Meeting Room. Ask me to speak if you would like the introduction.',
    ur: 'آپ اب دیکھ رہے ہیں: میٹنگ روم۔ تعارف سننا ہو تو مجھ سے کہیں۔',
    urSpoken: 'Aap ab dekh rahay hain: Meeting Room. Taaruf sunna ho to mujh se kahein.',
  },
};

/* Tour options shown in #office-options. `dialogue` is the DIALOGUES key,
   `section` is the page section id passed to window.__portfolioNavigate. */
const OPTIONS = [
  { key: 'developer', label: 'Meet the Developer', dept: 'developer', dialogue: 'developer', section: 'home' },
  { key: 'skills', label: 'Explore Skills', dept: 'skills', dialogue: 'skills', section: 'skills' },
  { key: 'projects', label: 'View Projects', dept: 'projects', dialogue: 'projects', section: 'projects' },
  { key: 'services', label: 'Discover Services', dept: 'services', dialogue: 'services', section: 'pricing' },
  { key: 'contact', label: 'Contact the Developer', dept: 'meeting', dialogue: 'contact', section: 'contact' },
  { key: 'goodbye', label: 'Say goodbye', dept: 'reception', dialogue: 'goodbye', section: null },
];

/* 3D layout (x right, z towards the camera). The central aisle is x = 0;
   every desk sits off the aisle, so no walk path ever crosses a desk. */
const DEPARTMENTS = {
  reception: { label: 'Reception', section: 'home', stand: [0, 3.6], desk: [-2.6, 3.6], color: '#22d3ee' },
  developer: { label: 'Developer Office', section: 'home', stand: [-5.0, -3.0], desk: [-6.2, -3.4], color: '#38bdf8' },
  skills: { label: 'Skills Laboratory', section: 'skills', stand: [5.0, -3.0], desk: [6.2, -3.4], color: '#a78bfa' },
  projects: { label: 'Project Showcase', section: 'projects', stand: [-5.0, 0.4], desk: [-6.2, 0.0], color: '#34d399' },
  services: { label: 'Services Department', section: 'pricing', stand: [5.0, 0.4], desk: [6.2, 0.0], color: '#f59e0b' },
  meeting: { label: 'Meeting Room', section: 'contact', stand: [0, -3.2], desk: [0, -4.5], color: '#f472b6' },
};

/* Page section -> department, for scroll sync. */
const SECTION_TO_DEPT = { about: 'developer', skills: 'skills', projects: 'projects', services: 'services', contact: 'meeting' };

const LANG_KEY = 'oa-lang';
const WALK_SPEED = 1.8; // world units per second

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

let THREE = null;          // set after the dynamic import succeeds
let threeOK = false;       // false -> WebGL/Three.js fallback (options still work)
let renderer = null;
let scene = null;
let camera = null;
let officeVisible = true;  // false while the office section is off-screen
let assistant = null;      // root group of the character
let bodyGroup = null;      // inner group: lowered when sitting, bobs when walking
let joints = null;         // named joint groups (see buildCharacter)
let eyeL = null;
let eyeR = null;
let mouth = null;
let lookTarget = null;     // THREE.Vector3 the camera looks at
let desiredCamPos = null;  // THREE.Vector3 the camera lerps towards (no-GSAP path)
let desiredLook = null;    // THREE.Vector3 the look target lerps towards
let gsapCameraTween = false;

let state = 'SITTING';     // one of the 10 animation states below
let lang = 'en';
let muted = false;
let tourStarted = false;
let currentDepartment = 'reception';
let lastDialogueKey = null;
let currentDialogueKey = 'welcome';
let speaking = false;
let navigatingUntil = 0;   // scroll sync is suppressed until this timestamp
let walkPath = [];         // array of { x, z } waypoints
let walkIndex = 0;
let walkOnArrive = null;
let walkPhase = 0;
let targetYaw = 0;         // assistant faces +z (the camera) at yaw 0
let mouthOpen = 0;
let nextBlinkAt = 3;
let blinkUntil = 0;
let recognition = null;
let pendingTimers = [];
let speakToken = 0; // invalidates stale speech callbacks after Restart/Skip

/* DOM handles (filled by ensureDom). */
let el = {};

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function $(id) { return document.getElementById(id); }

function later(fn, ms) {
  const t = setTimeout(fn, ms);
  pendingTimers.push(t);
  return t;
}

function clearPending() {
  pendingTimers.forEach(clearTimeout);
  pendingTimers = [];
  speakToken++; // any in-flight speech callback becomes stale and is ignored
  speaking = false; // the cancelled utterance will not speak again
  mouthOpen = 0;
  if (state === 'TALKING') setState('IDLE');
  try {
    if (window.speechSynthesis) window.speechSynthesis.cancel(); stopUrduAudio();
  } catch (e) { /* speech unavailable; nothing to cancel */ }
}

function loadLang() {
  try {
    const saved = window.sessionStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ur') return saved;
  } catch (e) { /* sessionStorage unavailable; fall back to English */ }
  return 'en';
}

function saveLang(value) {
  try { window.sessionStorage.setItem(LANG_KEY, value); } catch (e) { /* ignore */ }
}

function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

/* Shortest-path angle lerp (so the assistant never spins the long way). */
function lerpAngle(a, b, t) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

/* ------------------------------------------------------------------ */
/* DOM: create minimal fallbacks for any missing required element.     */
/* The parent pastes the full markup; these fallbacks only stop a     */
/* half-pasted page from crashing the module.                          */
/* ------------------------------------------------------------------ */

function ensureDom() {
  let section = $('office');
  if (!section) {
    section = document.createElement('section');
    section.id = 'office';
    const main = document.querySelector('main') || document.body;
    main.appendChild(section);
  }

  // Canvas container.
  let canvas = $('office-canvas');
  if (!canvas) {
    canvas = document.createElement('div');
    canvas.id = 'office-canvas';
    section.appendChild(canvas);
  }

  // Speech bubble with its text span.
  let bubble = $('office-bubble');
  if (!bubble) {
    bubble = document.createElement('div');
    bubble.id = 'office-bubble';
    const span = document.createElement('span');
    span.id = 'office-bubble-text';
    bubble.appendChild(span);
    section.appendChild(bubble);
  } else if (!$('office-bubble-text')) {
    const span = document.createElement('span');
    span.id = 'office-bubble-text';
    bubble.appendChild(span);
  }

  // Options container.
  if (!$('office-options')) {
    const opts = document.createElement('div');
    opts.id = 'office-options';
    section.appendChild(opts);
  }

  // Floating control panel (created inside the office section).
  let panel = $('office-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'office-panel';
    panel.className = 'oa-panel';
    section.appendChild(panel);
  }
  const buttons = [
    ['oa-start', 'Start Tour'],
    ['oa-talk', 'Talk'],
    ['oa-replay', 'Replay'],
    ['oa-mute', 'Mute'],
    ['oa-skip', 'Skip Introduction'],
    ['oa-restart', 'Restart Tour'],
  ];
  buttons.forEach(([id, label]) => {
    if (!$(id)) {
      const b = document.createElement('button');
      b.id = id;
      b.type = 'button';
      if (id !== 'oa-start' && id !== 'oa-talk') b.className = 'ghost';
      b.textContent = label;
      panel.appendChild(b);
    }
  });
  if (!$('office-lang')) {
    const sel = document.createElement('select');
    sel.id = 'office-lang';
    sel.setAttribute('aria-label', 'Assistant language');
    sel.innerHTML = '<option value="en">English</option><option value="ur">Urdu</option>';
    panel.appendChild(sel);
  }
  if (!$('oa-text-input')) {
    const input = document.createElement('input');
    input.id = 'oa-text-input';
    input.type = 'text';
    input.placeholder = 'Type where to go: developer, skills, projects, services, contact';
    input.hidden = true;
    panel.appendChild(input);
  }

  el = {
    section,
    canvas: $('office-canvas'),
    bubble: $('office-bubble'),
    bubbleText: $('office-bubble-text'),
    options: $('office-options'),
    lang: $('office-lang'),
    start: $('oa-start'),
    talk: $('oa-talk'),
    replay: $('oa-replay'),
    mute: $('oa-mute'),
    skip: $('oa-skip'),
    restart: $('oa-restart'),
    textInput: $('oa-text-input'),
  };
}

/* Default page navigation, only if the host page does not define its own.
   The host may define window.__portfolioNavigate(sectionId) to do more
   (for example highlighting the nav link); this default just scrolls. */
function ensureNavigate() {
  if (typeof window.__portfolioNavigate !== 'function') {
    window.__portfolioNavigate = function (sectionId) {
      const target = document.getElementById(sectionId);
      if (target) { const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    };
  }
}

/* ------------------------------------------------------------------ */
/* Speech                                                              */
/* ------------------------------------------------------------------ */

function setBubble(key) {
  currentDialogueKey = key;
  if (el.bubbleText) el.bubbleText.textContent = (DIALOGUES[key] && DIALOGUES[key][lang]) || '';
  if (el.bubble) el.bubble.classList.add('show');
}

function pickVoice(langCode) {
  try {
    const synth = window.speechSynthesis;
    if (!synth || typeof synth.getVoices !== 'function') return null;
    const voices = synth.getVoices() || [];
    if (!voices.length) return null; // list not loaded yet; caller retries via voiceschanged warm-up
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(langCode)) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(langCode.slice(0, 2))) ||
      null
    );
  } catch (e) {
    return null;
  }
}

/* Speak a dialogue key. Speech only ever starts from a user click
   (startTour / an option / Talk / Replay) — never on page load.
   `opts.silent` shows the text without any audio. `opts.onEnd` runs
   after the utterance finishes, or after an estimated delay when
   speech is muted/unavailable. */
let urduAudio = null;
function stopUrduAudio() {
  if (urduAudio) { try { urduAudio.pause(); urduAudio.currentTime = 0; } catch (e) { /* ignore */ } urduAudio = null; }
}
function speakUrduFallback(key, text, done) {
  // Only used if the recorded Urdu file cannot play: Roman Urdu text
  // with a Hindi voice, then any voice.
  let synth = null;
  try { synth = window.speechSynthesis; } catch (e) { synth = null; }
  if (!synth) { done(); return; }
  const spokenText = (DIALOGUES[key] && DIALOGUES[key].urSpoken) || text;
  let voice = pickVoice('ur-pk') || pickVoice('ur');
  let spokenLang = 'ur-PK';
  let finalText = voice ? text : spokenText;
  if (!voice) { voice = pickVoice('hi-in') || pickVoice('hi'); spokenLang = voice ? 'hi-IN' : 'en-US'; }
  if (!voice) voice = pickVoice('en-us') || pickVoice('en');
  const utterance = new SpeechSynthesisUtterance(finalText);
  utterance.lang = spokenLang;
  if (voice) utterance.voice = voice;
  speaking = true;
  if (state !== 'WALKING') setState('TALKING');
  const safety = later(function () { if (speaking) { try { synth.cancel(); } catch (e) { /* ignore */ } done(); } }, 30000);
  utterance.onend = function () { clearTimeout(safety); done(); };
  utterance.onerror = function () { clearTimeout(safety); done(); };
  try { synth.speak(utterance); } catch (e) { clearTimeout(safety); done(); }
}

function speak(key, opts) {
  opts = opts || {};
  setBubble(key);
  lastDialogueKey = key;

  const text = (DIALOGUES[key] && DIALOGUES[key][lang]) || '';
  const myToken = ++speakToken;
  const done = function () {
    if (myToken !== speakToken) return; // superseded by Restart/Skip/new speech
    speaking = false;
    if (state === 'TALKING') setState('IDLE'); // back to a neutral pose
    if (typeof opts.onEnd === 'function') {
      const cb = opts.onEnd;
      opts.onEnd = null;
      cb();
    }
  };

  // No audio: muted, silent move, or no speech synthesis in this browser.
  if (opts.silent || muted || !('speechSynthesis' in window)) {
    speaking = false;
    later(done, Math.min(9000, 1200 + text.length * 55));
    return;
  }

  let synth = null;
  try { synth = window.speechSynthesis; } catch (e) { synth = null; }
  if (!synth) {
    later(done, Math.min(9000, 1200 + text.length * 55));
    return;
  }

  try { synth.cancel(); } catch (e) { /* ignore */ }
  stopUrduAudio();
  if (lang === 'ur') {
    // Proper Urdu on every device: pre-recorded Urdu voice files ship
    // with the site, so Urdu works exactly like English everywhere
    // instead of depending on a device Urdu voice that may not exist.
    const audio = new Audio('assets/audio/ur/' + key + '.mp3');
    urduAudio = audio;
    speaking = true;
    if (state !== 'WALKING') setState('TALKING');
    const safetyUr = later(function () { if (speaking) { stopUrduAudio(); done(); } }, 30000);
    audio.onended = function () { clearTimeout(safetyUr); done(); };
    audio.onerror = function () { clearTimeout(safetyUr); speakUrduFallback(key, text, done); };
    audio.play().catch(function () { clearTimeout(safetyUr); speakUrduFallback(key, text, done); });
    return;
  }
  // Urdu voice chain (fallback only): real Urdu voice reads Urdu script. Many devices
  // (Windows Chrome included) have no Urdu voice, so fall back to the
  // Roman Urdu spoken text with a Hindi voice, which sounds close to
  // Urdu, then to any voice with the Roman text. This keeps Urdu
  // answers audible everywhere instead of silent or garbled.
  let spokenText = text;
  let spokenLang = lang === 'ur' ? 'ur-PK' : 'en-US';
  let voice = pickVoice(spokenLang.toLowerCase());
  if (lang === 'ur' && !voice) {
    spokenText = (DIALOGUES[key] && DIALOGUES[key].urSpoken) || text;
    voice = pickVoice('hi-in') || pickVoice('hi');
    spokenLang = voice ? 'hi-IN' : 'en-US';
    if (!voice) voice = pickVoice('en-us') || pickVoice('en');
  }
  const utterance = new SpeechSynthesisUtterance(spokenText);
  utterance.lang = spokenLang;
  if (voice) utterance.voice = voice;
  utterance.rate = 1;
  utterance.pitch = 1;

  speaking = true;
  if (state !== 'WALKING') setState('TALKING');
  // Safety net: some browsers never fire onend (for example when the
  // tab is backgrounded). Never leave the assistant stuck mid-speech.
  const safety = later(function () {
    if (speaking) {
      try { synth.cancel(); } catch (e) { /* ignore */ }
      done();
    }
  }, Math.min(30000, 4000 + text.length * 130));
  utterance.onend = function () { clearTimeout(safety); done(); };
  utterance.onerror = function () { clearTimeout(safety); done(); };
  try {
    synth.speak(utterance);
  } catch (e) {
    clearTimeout(safety);
    done();
  }
}

/* ------------------------------------------------------------------ */
/* Animation poses — 10 states, smoothly blended every frame.        */
/* Joint values are target rotations (radians). The render loop       */
/* lerps the live pose towards these targets, so nothing ever snaps.  */
/* Arm convention: shoulder.rotation.x negative swings the arm        */
/* forward; shoulder.rotation.z positive lifts the LEFT arm out,      */
/* negative lifts the RIGHT arm out (the character faces +z).         */
/* ------------------------------------------------------------------ */

const POSES = {
  IDLE: {
    shL: { x: -0.06, z: 0.12 }, shR: { x: -0.06, z: -0.12 },
    elL: -0.25, elR: -0.25,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.02, head: { x: 0, y: 0, z: 0 }, bodyY: 0,
  },
  WALKING: {
    shL: { x: -0.1, z: 0.12 }, shR: { x: -0.1, z: -0.12 },
    elL: -0.5, elR: -0.5,
    hipL: 0, hipR: 0, kneeL: 0.1, kneeR: 0.1,
    spine: 0.06, head: { x: 0.02, y: 0, z: 0 }, bodyY: 0,
  },
  GREETING: {
    shL: { x: -0.06, z: 0.12 }, shR: { x: -0.5, z: -2.3 },
    elL: -0.25, elR: -0.6,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.02, head: { x: 0, y: 0.08, z: 0 }, bodyY: 0,
  },
  TALKING: {
    shL: { x: -0.45, z: 0.35 }, shR: { x: -0.45, z: -0.35 },
    elL: -0.7, elR: -0.7,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.05, head: { x: 0.05, y: 0, z: 0 }, bodyY: 0,
  },
  LISTENING: {
    shL: { x: -0.06, z: 0.12 }, shR: { x: -0.55, z: -0.3 },
    elL: -0.4, elR: -1.9,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.02, head: { x: 0.05, y: -0.1, z: 0.18 }, bodyY: 0,
  },
  THINKING: {
    shL: { x: -0.35, z: 0.2 }, shR: { x: -0.75, z: -0.2 },
    elL: -1.3, elR: -2.05,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.08, head: { x: 0.14, y: 0.1, z: 0 }, bodyY: 0,
  },
  POINTING: {
    shL: { x: -0.1, z: 0.12 }, shR: { x: -1.5, z: -0.1 },
    elL: -0.3, elR: -0.05,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.04, head: { x: 0.03, y: 0, z: 0 }, bodyY: 0,
  },
  INTRODUCING: {
    shL: { x: -0.95, z: 0.55 }, shR: { x: -0.95, z: -0.55 },
    elL: -0.35, elR: -0.35,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.03, head: { x: 0, y: 0, z: 0 }, bodyY: 0,
  },
  SITTING: {
    shL: { x: -0.35, z: 0.15 }, shR: { x: -0.35, z: -0.15 },
    elL: -0.95, elR: -0.95,
    hipL: -1.45, hipR: -1.45, kneeL: 1.45, kneeR: 1.45,
    spine: 0.1, head: { x: 0, y: 0, z: 0 }, bodyY: -0.5,
  },
  GOODBYE: {
    shL: { x: -0.06, z: 0.12 }, shR: { x: -0.4, z: -2.0 },
    elL: -0.25, elR: -0.5,
    hipL: 0, hipR: 0, kneeL: 0.05, kneeR: 0.05,
    spine: 0.02, head: { x: 0, y: -0.08, z: 0 }, bodyY: 0,
  },
};

/* Live pose, initialised to SITTING (the assistant starts seated). */
let livePose = JSON.parse(JSON.stringify(POSES.SITTING));

function setState(next) {
  if (POSES[next]) state = next;
}

/* ------------------------------------------------------------------ */
/* Three.js scene: character (built live from primitives) + office.    */
/* ------------------------------------------------------------------ */

function makeMaterial(color, opts) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75, metalness: 0.05 }, opts || {}));
}

/* Floating department label: department name drawn on a canvas,
   used as a sprite texture. */
function makeLabelSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(5, 10, 25, 0.88)';
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 5;
  const r = 34;
  ctx.beginPath();
  ctx.moveTo(r, 6);
  ctx.lineTo(512 - r, 6);
  ctx.quadraticCurveTo(506, 6, 506, r);
  ctx.lineTo(506, 128 - r);
  ctx.quadraticCurveTo(506, 122, 512 - r, 122);
  ctx.lineTo(r, 122);
  ctx.quadraticCurveTo(6, 122, 6, 128 - r);
  ctx.lineTo(6, r);
  ctx.quadraticCurveTo(6, 6, r, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a5f3fc';
  ctx.font = '700 46px Inter, system-ui, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  const texture = new THREE.CanvasTexture(canvas);
  if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(1.55, 0.39, 1);
  return sprite;
}

function buildCharacter() {
  const skin = makeMaterial(0xf0c8a0, { roughness: 0.6 });
  const navy = makeMaterial(0x1e2a4a, { roughness: 0.7 });
  const navyDark = makeMaterial(0x16223c, { roughness: 0.7 });
  const shirtWhite = makeMaterial(0xf8fafc, { roughness: 0.55 });
  const hairMat = makeMaterial(0x15151f, { roughness: 0.5 });
  const shoeMat = makeMaterial(0x0b0b10, { roughness: 0.35, metalness: 0.25 });
  const darkRed = makeMaterial(0x7f1d1d, { roughness: 0.6 });

  assistant = new THREE.Group();
  assistant.name = 'OfficeAssistant';
  bodyGroup = new THREE.Group();
  assistant.add(bodyGroup);

  /* ---- Legs: hip pivot -> thigh -> knee pivot -> shin -> shoe ---- */
  function buildLeg(side) { // side: -1 right, +1 left (character faces +z)
    const hip = new THREE.Group();
    hip.position.set(0.11 * side, 0.98, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 6, 12), navyDark);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.3, 6, 12), navyDark);
    shin.position.y = -0.2;
    shin.castShadow = true;
    knee.add(shin);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.28), shoeMat);
    shoe.position.set(0, -0.44, 0.05);
    shoe.castShadow = true;
    knee.add(shoe);
    hip.add(knee);
    bodyGroup.add(hip);
    return { hip, knee };
  }
  const legL = buildLeg(1);
  const legR = buildLeg(-1);

  /* ---- Torso: navy suit, white shirt front, tie, collar ---- */
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.6, 0.3), navy);
  torso.position.y = 1.3;
  torso.castShadow = true;
  bodyGroup.add(torso);
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.03), shirtWhite);
  shirt.position.set(0, 1.32, 0.155);
  bodyGroup.add(shirt);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.02), makeMaterial(0x991b1b, { roughness: 0.5 }));
  tie.position.set(0, 1.3, 0.175);
  bodyGroup.add(tie);
  const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.02), shirtWhite);
  collarL.position.set(-0.08, 1.58, 0.16);
  collarL.rotation.z = 0.35;
  bodyGroup.add(collarL);
  const collarR = collarL.clone();
  collarR.position.x = 0.08;
  collarR.rotation.z = -0.35;
  bodyGroup.add(collarR);
  const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.01), makeMaterial(0x22d3ee, { roughness: 0.4 }));
  pocketSquare.position.set(0.17, 1.42, 0.155);
  bodyGroup.add(pocketSquare);
  // Jacket buttons.
  [-0.06, 0.06].forEach((dy) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), navyDark);
    btn.position.set(0.06, 1.28 + dy, 0.155);
    bodyGroup.add(btn);
  });

  /* ---- Arms: shoulder pivot -> upper arm -> elbow pivot -> forearm -> hand ---- */
  function buildArm(side) { // side: -1 right, +1 left
    const shoulder = new THREE.Group();
    shoulder.position.set(0.31 * side, 1.53, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 12), navy);
    upper.position.y = -0.17;
    upper.castShadow = true;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.32;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 6, 12), navy);
    forearm.position.y = -0.15;
    forearm.castShadow = true;
    elbow.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), skin);
    hand.position.y = -0.32;
    hand.scale.set(0.85, 1.15, 0.9);
    hand.castShadow = true;
    elbow.add(hand);
    shoulder.add(elbow);
    bodyGroup.add(shoulder);
    return { shoulder, elbow };
  }
  const armL = buildArm(1);
  const armR = buildArm(-1);

  /* ---- Neck and head ---- */
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 12), skin);
  neck.position.y = 1.63;
  bodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.82;
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 18), skin);
  head.scale.set(0.92, 1.05, 0.95);
  head.castShadow = true;
  headGroup.add(head);

  // Hair: neat side-parted cap sitting high and slightly back.
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 24, 18), hairMat);
  hair.scale.set(0.95, 0.78, 0.98);
  hair.position.set(0, 0.075, -0.035);
  headGroup.add(hair);
  const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 12), hairMat);
  fringe.scale.set(0.95, 0.45, 0.9);
  fringe.position.set(0.02, 0.14, 0.06);
  headGroup.add(fringe);

  // Eyes (groups, so blinking scales the whole eye).
  function buildEye(side) {
    const eye = new THREE.Group();
    eye.position.set(0.075 * side, 0.03, 0.185);
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 12), makeMaterial(0xffffff, { roughness: 0.3 }));
    white.scale.set(1, 1, 0.6);
    eye.add(white);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 10), makeMaterial(0x111827, { roughness: 0.2 }));
    pupil.position.z = 0.022;
    eye.add(pupil);
    headGroup.add(eye);
    return eye;
  }
  eyeL = buildEye(1);
  eyeR = buildEye(-1);

  // Eyebrows.
  [-1, 1].forEach((side) => {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.012), hairMat);
    brow.position.set(0.075 * side, 0.1, 0.19);
    brow.rotation.z = -0.1 * side;
    headGroup.add(brow);
  });

  // Nose (small cone pointing forward) and ears.
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 10), skin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.025, 0.205);
  headGroup.add(nose);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), skin);
    ear.position.set(0.2 * side, 0, 0);
    ear.scale.set(0.5, 1, 0.8);
    headGroup.add(ear);
  });

  // Mouth: a thin box whose scale.y animates for lip sync.
  mouth = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.012), darkRed);
  mouth.position.set(0, -0.1, 0.195);
  headGroup.add(mouth);

  joints = {
    shoulderL: armL.shoulder, elbowL: armL.elbow,
    shoulderR: armR.shoulder, elbowR: armR.elbow,
    hipL: legL.hip, kneeL: legL.knee,
    hipR: legR.hip, kneeR: legR.knee,
    torso, headGroup,
  };

  // Start seated at Reception, facing the camera (+z).
  assistant.position.set(-2.6, 0, 4.45); // seated on the reception chair
  assistant.rotation.y = 0;
  applyPose(0); // snap once at build time; all later changes blend
  return assistant;
}

/* One desk + monitor + chair + floor marker + floating label. */
function buildDepartment(key, def) {
  const group = new THREE.Group();
  group.name = 'dept-' + key;
  const accent = new THREE.Color(def.color);
  const deskMat = makeMaterial(0x16213a, { roughness: 0.6 });
  const topMat = makeMaterial(0x1e3a5f, { roughness: 0.45 });

  const isMeeting = key === 'meeting';
  const deskW = isMeeting ? 2.4 : 1.8;
  const desk = new THREE.Mesh(new THREE.BoxGeometry(deskW, 0.72, isMeeting ? 1.0 : 0.7), deskMat);
  desk.position.set(def.desk[0], 0.36, def.desk[1]);
  desk.castShadow = true;
  desk.receiveShadow = true;
  group.add(desk);
  const top = new THREE.Mesh(new THREE.BoxGeometry(deskW + 0.15, 0.07, (isMeeting ? 1.0 : 0.7) + 0.15), topMat);
  top.position.set(def.desk[0], 0.76, def.desk[1]);
  top.castShadow = true;
  group.add(top);

  // Monitor with a glowing cyan screen.
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.34, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, emissive: 0x22d3ee, emissiveIntensity: 0.7, roughness: 0.4 })
  );
  screen.position.set(def.desk[0], 1.05, def.desk[1]);
  screen.rotation.x = -0.08;
  group.add(screen);
  const screenStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), deskMat);
  screenStand.position.set(def.desk[0], 0.88, def.desk[1]);
  group.add(screenStand);

  // Chair (seat + back + post).
  const chairX = def.desk[0];
  const chairZ = def.desk[1] + (def.desk[1] > def.stand[1] ? -0.85 : 0.85);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), makeMaterial(0x1e293b, { roughness: 0.6 }));
  seat.position.set(chairX, 0.48, chairZ);
  seat.castShadow = true;
  group.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.07), makeMaterial(0x1e293b, { roughness: 0.6 }));
  back.position.set(chairX, 0.82, chairZ + (def.desk[1] > def.stand[1] ? -0.24 : 0.24));
  group.add(back);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), makeMaterial(0x334155));
  post.position.set(chairX, 0.24, chairZ);
  group.add(post);

  // Coloured floor marker where the assistant stands.
  const marker = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 32),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.set(def.stand[0], 0.02, def.stand[1]);
  group.add(marker);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.0, 40),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(def.stand[0], 0.021, def.stand[1]);
  group.add(ring);

  // Floating label above the desk. Heights are staggered by row so
  // labels from the back, middle and front rows never overlap on
  // screen from the home camera: back row highest, middle lowest.
  const label = makeLabelSprite(def.label);
  const labelY = def.desk[1] <= -3 ? 3.2 : (def.desk[1] >= 3 ? 2.8 : 2.1);
  label.position.set(def.desk[0] * 0.8, labelY, def.desk[1]);
  group.add(label);
  return group;
}

function buildOffice() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.Fog(0x05070f, 14, 26);

  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 3.1, 11.2);
  lookTarget = new THREE.Vector3(0, 1.15, 1.8);
  desiredCamPos = camera.position.clone();
  desiredLook = lookTarget.clone();
  camera.lookAt(lookTarget);

  // Lights: soft ambient + a key light with shadows + cyan/violet accents.
  scene.add(new THREE.AmbientLight(0x8ea2c8, 0.95));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(6, 10, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  key.shadow.camera.left = -10;
  key.shadow.camera.right = 10;
  key.shadow.camera.top = 10;
  key.shadow.camera.bottom = -10;
  key.shadow.camera.far = 30;
  scene.add(key);
  const cyan = new THREE.PointLight(0x22d3ee, 12, 12);
  cyan.position.set(-5, 3, 3);
  scene.add(cyan);
  const violet = new THREE.PointLight(0xa78bfa, 10, 12);
  violet.position.set(5, 3, -3);
  scene.add(violet);

  // Floor + grid.
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 13),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.9, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(18, 18, 0x22d3ee, 0x1e293b);
  grid.position.y = 0.01;
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);

  // Back wall with glowing strips, for depth. Tall enough that the
  // home camera sees wall, not empty background, at the top.
  const wall = new THREE.Mesh(new THREE.BoxGeometry(18, 8.4, 0.2), makeMaterial(0x16233f, { roughness: 0.85 }));
  wall.position.set(0, 4.2, -6.4);
  wall.receiveShadow = true;
  scene.add(wall);
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, emissive: 0x22d3ee, emissiveIntensity: 1.2 })
  );
  strip.position.set(0, 3.0, -6.28);
  scene.add(strip);
  const topStrip = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, emissive: 0x8b5cf6, emissiveIntensity: 1.0 })
  );
  topStrip.position.set(0, 7.4, -6.28);
  scene.add(topStrip);

  // Departments + the reception chair the assistant sits on.
  Object.keys(DEPARTMENTS).forEach((key) => scene.add(buildDepartment(key, DEPARTMENTS[key])));

  const chair = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.52), makeMaterial(0x1e293b, { roughness: 0.6 }));
  seat.position.y = 0.48;
  seat.castShadow = true;
  chair.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.6, 0.08), makeMaterial(0x1e293b, { roughness: 0.6 }));
  back.position.set(0, 0.85, -0.26);
  chair.add(back);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.45, 8), makeMaterial(0x334155));
  post.position.y = 0.24;
  chair.add(post);
  chair.position.set(0, 0, 3.6);
  scene.add(chair);

  // Two small plants for the corners.
  [[-8.2, -5.6], [8.2, 5.6]].forEach(([x, z]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.35, 12), makeMaterial(0x7c3aed, { roughness: 0.7 }));
    pot.position.set(x, 0.18, z);
    pot.castShadow = true;
    scene.add(pot);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), makeMaterial(0x16a34a, { roughness: 0.9 }));
    leaves.position.set(x, 0.75, z);
    leaves.scale.y = 1.3;
    leaves.castShadow = true;
    scene.add(leaves);
  });

  scene.add(buildCharacter());
}

/* ------------------------------------------------------------------ */
/* Pose application (called every frame; blends towards the target).   */
/* ------------------------------------------------------------------ */

function applyPose(dt) {
  if (!joints || !bodyGroup) return;
  const target = POSES[state] || POSES.IDLE;
  // Blend factor: ~8/s when animating, 1 on the very first snap (dt = 0).
  const k = dt === 0 ? 1 : 1 - Math.exp(-8 * dt);
  const lerp = (a, b) => a + (b - a) * k;

  livePose.shL.x = lerp(livePose.shL.x, target.shL.x);
  livePose.shL.z = lerp(livePose.shL.z, target.shL.z);
  livePose.shR.x = lerp(livePose.shR.x, target.shR.x);
  livePose.shR.z = lerp(livePose.shR.z, target.shR.z);
  livePose.elL = lerp(livePose.elL, target.elL);
  livePose.elR = lerp(livePose.elR, target.elR);
  livePose.hipL = lerp(livePose.hipL, target.hipL);
  livePose.hipR = lerp(livePose.hipR, target.hipR);
  livePose.kneeL = lerp(livePose.kneeL, target.kneeL);
  livePose.kneeR = lerp(livePose.kneeR, target.kneeR);
  livePose.spine = lerp(livePose.spine, target.spine);
  livePose.head.x = lerp(livePose.head.x, target.head.x);
  livePose.head.y = lerp(livePose.head.y, target.head.y);
  livePose.head.z = lerp(livePose.head.z, target.head.z);
  livePose.bodyY = lerp(livePose.bodyY, target.bodyY);

  const t = performance.now() / 1000;
  let hipLx = livePose.hipL;
  let hipRx = livePose.hipR;
  let kneeLx = livePose.kneeL;
  let kneeRx = livePose.kneeR;
  let shLx = livePose.shL.x;
  let shRx = livePose.shR.x;
  let elRx = livePose.elR;
  let headY = livePose.head.y;
  let headX = livePose.head.x;
  let bodyY = livePose.bodyY;

  if (state === 'WALKING') {
    // Leg/arm swing + body bob, layered on top of the blended pose.
    const s = Math.sin(walkPhase);
    hipLx += s * 0.5;
    hipRx += -s * 0.5;
    kneeLx += Math.max(0, -s) * 0.7;
    kneeRx += Math.max(0, s) * 0.7;
    shLx += -s * 0.35;
    shRx += s * 0.35;
    bodyY += Math.abs(Math.cos(walkPhase)) * 0.035;
  } else if (state === 'GREETING') {
    elRx += Math.sin(t * 7) * 0.45; // wave
  } else if (state === 'GOODBYE') {
    elRx += Math.sin(t * 4.5) * 0.4; // slower farewell wave
  } else if (state === 'TALKING') {
    headY += Math.sin(t * 2.2) * 0.06;
    headX += Math.sin(t * 1.7) * 0.03;
  } else if (state === 'IDLE') {
    // Breathing + a slow idle head sway.
    bodyY += Math.sin(t * 1.4) * 0.012;
    headY += Math.sin(t * 0.6) * 0.08;
  }

  joints.shoulderL.rotation.set(shLx, 0, livePose.shL.z);
  joints.shoulderR.rotation.set(shRx, 0, livePose.shR.z);
  joints.elbowL.rotation.x = livePose.elL;
  joints.elbowR.rotation.x = elRx;
  joints.hipL.rotation.x = hipLx;
  joints.hipR.rotation.x = hipRx;
  joints.kneeL.rotation.x = kneeLx;
  joints.kneeR.rotation.x = kneeRx;
  joints.torso.rotation.x = livePose.spine;
  joints.headGroup.rotation.set(headX, headY, livePose.head.z);
  bodyGroup.position.y = bodyY;
}

/* ------------------------------------------------------------------ */
/* Movement along the central aisle (never through desks).             */
/* Path: current -> (0, current z) -> (0, target z) -> target, with    */
/* duplicate/zero-length legs removed.                                 */
/* ------------------------------------------------------------------ */

function buildPath(from, to) {
  const pts = [];
  const push = (x, z) => {
    const last = pts[pts.length - 1] || from;
    if (Math.hypot(x - last.x, z - last.z) > 0.05) pts.push({ x, z });
  };
  if (Math.abs(from.x) > 0.05 || Math.abs(to.x) > 0.05) {
    push(0, from.z);
    push(0, to.z);
  }
  push(to.x, to.z);
  return pts;
}

function startWalk(path, onArrive) {
  walkPath = path;
  walkIndex = 0;
  walkOnArrive = onArrive || null;
  if (walkPath.length) setState('WALKING');
  else if (walkOnArrive) { const cb = walkOnArrive; walkOnArrive = null; cb(); }
}

function updateWalk(dt) {
  if (state !== 'WALKING' || !walkPath.length || !assistant) return;
  const target = walkPath[walkIndex];
  const dx = target.x - assistant.position.x;
  const dz = target.z - assistant.position.z;
  const dist = Math.hypot(dx, dz);
  const step = WALK_SPEED * dt;
  if (dist <= step) {
    assistant.position.x = target.x;
    assistant.position.z = target.z;
    walkIndex += 1;
    if (walkIndex >= walkPath.length) {
      walkPath = [];
      const cb = walkOnArrive;
      walkOnArrive = null;
      if (cb) cb();
    }
    return;
  }
  assistant.position.x += (dx / dist) * step;
  assistant.position.z += (dz / dist) * step;
  walkPhase += dt * 7;
  targetYaw = Math.atan2(dx, dz);
  assistant.rotation.y = lerpAngle(assistant.rotation.y, targetYaw, 1 - Math.exp(-6 * dt));
  // Camera follows the assistant while walking (manual-lerp path; the
  // GSAP path tweens the same targets when GSAP is present).
  if (desiredCamPos) {
    desiredCamPos.set(
      clamp(assistant.position.x, -7.5, 7.5),
      2.7,
      clamp(assistant.position.z + 5.6, -6, 10.8)
    );
    desiredLook.set(assistant.position.x, 1.4, assistant.position.z);
  }
}

/* Camera move: GSAP when available, manual lerp otherwise. */
function flyCameraTo(pos, look) {
  if (window.gsap && camera && lookTarget) {
    gsapCameraTween = true;
    window.gsap.to(camera.position, {
      x: pos.x, y: pos.y, z: pos.z, duration: 1.4, ease: 'power2.inOut',
      onComplete: () => { gsapCameraTween = false; },
    });
    window.gsap.to(lookTarget, {
      x: look.x, y: look.y, z: look.z, duration: 1.4, ease: 'power2.inOut',
    });
    if (desiredCamPos) desiredCamPos.copy(pos);
    if (desiredLook) desiredLook.copy(look);
  } else if (desiredCamPos && desiredLook) {
    desiredCamPos.copy(pos);
    desiredLook.copy(look);
  }
}

function deptCamera(deptKey) {
  const stand = DEPARTMENTS[deptKey].stand;
  return {
    pos: { x: clamp(stand[0] * 0.5, -7.5, 7.5), y: 2.6, z: clamp(stand[1] + 6.2, -6, 11.4) },
    look: { x: stand[0], y: 1.4, z: stand[1] },
  };
}

/* Face a point (used on arrival so the assistant presents the desk). */
function facePoint(x, z) {
  if (!assistant) return;
  targetYaw = Math.atan2(x - assistant.position.x, z - assistant.position.z);
}

/* ------------------------------------------------------------------ */
/* Tour flow                                                           */
/* ------------------------------------------------------------------ */

function showOptions() {
  if (!el.options) return;
  el.options.innerHTML = '';
  OPTIONS.forEach((opt) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'oa-option ghost';
    b.textContent = opt.label;
    b.dataset.dept = opt.dept;
    if (opt.dept === currentDepartment) b.classList.add('active');
    b.addEventListener('click', () => goTo(opt.dept, { navigate: true }));
    el.options.appendChild(b);
  });
}

function markActiveOption() {
  if (!el.options) return;
  el.options.querySelectorAll('.oa-option').forEach((b) => {
    b.classList.toggle('active', b.dataset.dept === currentDepartment);
  });
}

/* Speak a department's dialogue unless it is the same one just spoken. */
function speakDeptDialogue(deptKey) {
  const opt = OPTIONS.find((o) => o.dept === deptKey);
  if (!opt) return;
  if (opt.dialogue === lastDialogueKey) {
    setBubble(opt.dialogue); // show the text, but do not repeat the speech
  } else {
    speak(opt.dialogue);
  }
}

/* Move to a department. `opts.speak` (default true) speaks its dialogue;
   `opts.navigate` (default true) calls window.__portfolioNavigate on
   arrival; `opts.silent` moves with no speech at all (scroll sync). */
function goTo(deptKey, opts) {
  opts = opts || {};
  const speakIt = opts.speak !== false && !opts.silent;
  // Destination clicks and Talk commands walk AND scroll the page to the
  // matching section. Only scroll-sync passes navigate:false / silent.
  const navigate = opts.navigate !== false && !opts.silent;
  const def = DEPARTMENTS[deptKey];
  if (!def) return;

  navigatingUntil = Date.now() + (navigate ? 4500 : 2000); // manual navigation beats scroll sync
  currentDepartment = deptKey;
  tourStarted = true;
  if (typeof window.__officeDestinationChanged === 'function') window.__officeDestinationChanged(deptKey);
  if (el.start) el.start.disabled = true;
  markActiveOption();

  const scrollToSection = () => {
    if (navigate && def.section && typeof window.__portfolioNavigate === 'function') {
      window.__portfolioNavigate(def.section);
    }
  };

  const arrive = () => {
    facePoint(0, 0); // present the department towards the room centre
    if (deptKey === 'reception') facePoint(0, 10); // face the camera
    setState('INTRODUCING');
    const cam = deptCamera(deptKey);
    flyCameraTo(
      new THREE.Vector3(cam.pos.x, cam.pos.y, cam.pos.z),
      new THREE.Vector3(cam.look.x, cam.look.y, cam.look.z)
    );
    // Speak the introduction on arrival so speech never overwrites the
    // WALKING state while the avatar is still moving.
    if (speakIt) speakDeptDialogue(deptKey);
    later(() => {
      if (state === 'INTRODUCING') setState('IDLE');
    }, 1100);
  };

  if (!threeOK || !assistant) {
    // No 3D: still speak, still navigate, still update the bubble.
    if (speakIt) speakDeptDialogue(deptKey);
    else if (opts.silent) { const opt = OPTIONS.find((o) => o.dept === deptKey); if (opt) setBubble(opt.dialogue); }
    if (navigate && def.section) later(scrollToSection, 900);
    return;
  }

  if (state === 'SITTING') setState('IDLE'); // stand up (pose blends up)
  if (opts.silent) { const opt = OPTIONS.find((o) => o.dept === deptKey); if (opt) setBubble(opt.dialogue); }

  const from = { x: assistant.position.x, z: assistant.position.z };
  const to = { x: def.stand[0], z: def.stand[1] };
  if (Math.hypot(to.x - from.x, to.z - from.z) < 0.05) { arrive(); scrollToSection(); return; }
  // Walking label while moving; the dialogue itself speaks on arrival.
  if (speakIt && el.bubbleText) {
    el.bubbleText.textContent = 'Walking to ' + def.label + '…';
    if (el.bubble) el.bubble.classList.add('show');
  }
  startWalk(buildPath(from, to), arrive);
  // Scroll the page to the matching section while the walk animation
  // keeps running in the office (once per click/command).
  later(scrollToSection, 700);
}

function startTour() {
  if (tourStarted) return;
  tourStarted = true;
  clearPending();
  if (el.start) el.start.disabled = true;
  if (el.options) el.options.innerHTML = '';

  // Stand up from the reception chair, walk to the reception stand,
  // turn to the camera, wave, then speak the welcome.
  const greet = () => {
    targetYaw = 0;
    later(() => {
      setState('GREETING');
      later(() => {
        speak('welcome', {
          onEnd: () => {
            speak('question', { onEnd: () => showOptions() });
            showOptions();
          },
        });
      }, 2400);
    }, 800);
  };
  if (threeOK && assistant) {
    if (state === 'SITTING') setState('IDLE');
    const from = { x: assistant.position.x, z: assistant.position.z };
    const to = { x: 0, z: 3.6 };
    if (Math.hypot(to.x - from.x, to.z - from.z) < 0.05) greet();
    else later(() => startWalk(buildPath(from, to), greet), 700);
  } else {
    setState('IDLE');
    greet();
  }
}

function skipIntro() {
  clearPending();
  tourStarted = true;
  if (el.start) el.start.disabled = true;
  if (threeOK && state === 'SITTING') setState('IDLE');
  setState('IDLE');
  setBubble('skipped');
  showOptions();
  speak('skipped');
}

function restartTour() {
  clearPending();
  tourStarted = false;
  lastDialogueKey = null;
  currentDepartment = 'reception';
  if (typeof window.__officeDestinationChanged === 'function') window.__officeDestinationChanged('reception');
  if (el.start) el.start.disabled = false;
  if (el.options) el.options.innerHTML = '';
  setBubble('welcome'); // reset to the welcome text, without speaking
  if (!threeOK || !assistant) { setState('SITTING'); return; }
  const from = { x: assistant.position.x, z: assistant.position.z };
  const to = { x: -2.6, z: 4.45 };
  const finish = () => {
    setState('SITTING');
    targetYaw = 0; // tick() turns the assistant smoothly to face the camera
    flyCameraTo(
      new THREE.Vector3(0, 3.1, 11.2),
      new THREE.Vector3(0, 1.15, 1.8)
    );
  };
  if (Math.hypot(to.x - from.x, to.z - from.z) < 0.05) { finish(); return; }
  startWalk(buildPath(from, to), finish);
}

function replay() {
  if (!lastDialogueKey) { speak('welcome'); return; }
  // Replay always re-speaks, even if it is the same dialogue as last time.
  const key = lastDialogueKey;
  lastDialogueKey = null;
  speak(key);
}

function toggleMute() {
  muted = !muted;
  if (muted) {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); stopUrduAudio(); } catch (e) { /* ignore */ }
    speaking = false;
    if (state === 'TALKING') setState('IDLE');
  }
  if (el.mute) {
    el.mute.innerHTML = muted ? '🔇<span>Unmute</span>' : '🔊<span>Mute</span>';
    el.mute.setAttribute('aria-pressed', String(muted));
  }
  return muted;
}

function setLanguage(value) {
  lang = value === 'ur' ? 'ur' : 'en';
  saveLang(lang);
  if (el.lang) el.lang.value = lang;
  // Re-render the bubble text currently on screen in the new language.
  if (currentDialogueKey) setBubble(currentDialogueKey);
  // Answer in the newly chosen language right away, so switching to
  // Urdu is heard immediately instead of only changing hidden text.
  if (currentDialogueKey && tourStarted) speak(currentDialogueKey);
  return lang;
}

/* Voice / text routing: keyword match, otherwise the question dialogue. */
function handleVoiceCommand(text) {
  const lower = (text || '').toLowerCase();
  setState('THINKING');
  later(() => {
    let dept = null;
    if (/\bskill|مہارت/.test(lower)) dept = 'skills';
    else if (/\bproject|پروجیکٹ/.test(lower)) dept = 'projects';
    else if (/\bservice|خدمت|سروس/.test(lower)) dept = 'services';
    else if (/\bcontact|meeting|رابطہ|میٹنگ/.test(lower)) dept = 'meeting';
    else if (/\bdeveloper|ڈیولپر|meet\b/.test(lower)) dept = 'developer';
    if (dept) goTo(dept);
    else {
      setState('LISTENING');
      speak('notunderstood');
      showOptions();
    }
  }, 600);
}

function startListening() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    // No microphone support: show the text input fallback instead.
    if (el.textInput) {
      el.textInput.hidden = false;
      el.textInput.focus({ preventScroll: true });
    }
    setBubble('question');
    showOptions();
    return;
  }
  try {
    recognition = new SR();
    recognition.lang = lang === 'ur' ? 'ur-PK' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    setState('LISTENING');
    setBubble('listening');
    if (el.textInput) el.textInput.hidden = false;
    recognition.onresult = (event) => {
      const transcript = event.results && event.results[0] && event.results[0][0]
        ? event.results[0][0].transcript : '';
      handleVoiceCommand(transcript);
    };
    recognition.onerror = () => { if (state === 'LISTENING') setState('IDLE'); if (el.textInput) { el.textInput.hidden = false; el.textInput.focus({ preventScroll: true }); } setBubble('listening'); };
    recognition.onend = () => { if (state === 'LISTENING') setState('IDLE'); };
    recognition.start();
  } catch (e) {
    if (el.textInput) {
      el.textInput.hidden = false;
      el.textInput.focus({ preventScroll: true });
    }
    if (state === 'LISTENING') setState('IDLE');
  }
}

/* ------------------------------------------------------------------ */
/* Scroll sync: when a portfolio section scrolls into view during a    */
/* tour, the assistant walks there silently. Manual goTo wins for 2s.  */
/* ------------------------------------------------------------------ */

function setupScrollSync() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (!tourStarted) return;
      if (Date.now() < navigatingUntil) return;
      if (state === 'WALKING') return;
      const dept = SECTION_TO_DEPT[entry.target.id];
      if (!dept || dept === currentDepartment) return;
      goTo(dept, { silent: true, navigate: false });
      setBubble('viewing_' + dept);
    });
  }, { threshold: 0.35 });
  Object.keys(SECTION_TO_DEPT).forEach((id) => {
    const sectionEl = document.getElementById(id);
    if (sectionEl) observer.observe(sectionEl);
  });
}

/* Pause rendering while the office section is off-screen. */
function setupVisibility() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { officeVisible = entry.isIntersecting; });
  }, { threshold: 0.02 });
  if (el.section) observer.observe(el.section);
  else if (el.canvas) observer.observe(el.canvas);
}

/* ------------------------------------------------------------------ */
/* WebGL / Three.js initialisation, with a plain-button fallback.      */
/* ------------------------------------------------------------------ */

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

function showWebglFallback(reason) {
  threeOK = false;
  if (el.canvas) {
    el.canvas.innerHTML =
      '<div class="oa-fallback"><p><strong>The 3D office needs WebGL to display in this browser.</strong></p>' +
      '<p>You can still use the tour options below — they work as plain buttons.</p></div>';
  }
  setBubble('welcome');
  showOptions(); // options work without the 3D scene
  if (reason) {
    // Kept as a single warning (not an error) so the console stays clean
    // for the parent to inspect only when debugging the vendor files.
    // eslint-disable-next-line no-console
    console.warn('[OfficeAssistant] 3D disabled:', reason);
  }
}

function initThree() {
  if (!webglAvailable()) {
    showWebglFallback('WebGL is not available in this browser.');
    return;
  }
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (e) {
    showWebglFallback('Could not create a WebGL renderer.');
    return;
  }
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 768;
  let pixelCap = lowEnd ? 1.25 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelCap));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'oa-canvas-el';
  renderer.domElement.setAttribute('aria-label', '3D virtual office with the developer assistant');
  el.canvas.appendChild(renderer.domElement);

  const resize = () => {
    const w = el.canvas.clientWidth || 1;
    const h = el.canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  buildOffice();
  resize();
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(el.canvas);
  } else {
    window.addEventListener('resize', resize);
  }
  threeOK = true;
  requestAnimationFrame(tick);
}

/* ------------------------------------------------------------------ */
/* Render loop: capped at ~60fps, paused off-screen.                  */
/* ------------------------------------------------------------------ */

let lastFrameAt = 0;
let clockPrev = 0;
let fpsFrames = 0;
let fpsWindowStart = 0;
let qualityStep = 0;
function adaptQuality(now) {
  if (!fpsWindowStart) { fpsWindowStart = now; fpsFrames = 0; return; }
  fpsFrames += 1;
  if (now - fpsWindowStart >= 2000) {
    const fps = fpsFrames * 1000 / (now - fpsWindowStart);
    fpsWindowStart = now; fpsFrames = 0;
    if (fps < 45 && qualityStep < 3) {
      qualityStep += 1;
      if (qualityStep === 1) renderer.setPixelRatio(1.25);
      if (qualityStep === 2) renderer.setPixelRatio(1);
      if (qualityStep === 3) { renderer.shadowMap.enabled = false; scene.traverse((n) => { if (n.material) n.material.needsUpdate = true; }); }
    }
  }
}

function tick(now) {
  requestAnimationFrame(tick);
  if (!threeOK || !renderer) return;
  if (now - lastFrameAt < 16) return; // cap at ~60fps
  const dt = clamp(((now - clockPrev) / 1000) || 0.016, 0.001, 0.05);
  lastFrameAt = now;
  clockPrev = now;
  if (!officeVisible) return; // paused while the section is off-screen

  updateWalk(dt);
  applyPose(dt);

  // Smooth turn towards targetYaw when not walking (arrival facing,
  // turning to the camera on Start Tour, Restart Tour reset).
  if (assistant && state !== 'WALKING') {
    const diff = Math.abs(((targetYaw - assistant.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (diff > 0.01) {
      assistant.rotation.y = lerpAngle(assistant.rotation.y, targetYaw, 1 - Math.exp(-5 * dt));
    }
  }

  // Blinking: every 2-5 seconds, eyes shut for ~140ms.
  const t = now / 1000;
  if (t >= nextBlinkAt) {
    blinkUntil = t + 0.14;
    nextBlinkAt = t + 2 + Math.random() * 3;
  }
  const eyeScaleY = t < blinkUntil ? 0.12 : 1;
  if (eyeL) eyeL.scale.y += (eyeScaleY - eyeL.scale.y) * 0.6;
  if (eyeR) eyeR.scale.y += (eyeScaleY - eyeR.scale.y) * 0.6;

  // Lip sync: while speaking, the mouth opens and closes; otherwise shut.
  const open = speaking && !muted ? 0.5 + 0.5 * Math.sin(t * 11) : 0;
  mouthOpen += (open - mouthOpen) * 0.35;
  if (mouth) {
    mouth.scale.y = 1 + mouthOpen * 2.4;
    mouth.scale.x = 1 + mouthOpen * 0.15;
  }

  // Camera: manual lerp path (used when GSAP is absent, and kept in sync
  // with the GSAP tween targets when GSAP is present).
  if (!gsapCameraTween && camera && desiredCamPos && desiredLook && lookTarget) {
    const ck = 1 - Math.exp(-3 * dt);
    camera.position.lerp(desiredCamPos, ck);
    lookTarget.lerp(desiredLook, 1 - Math.exp(-5 * dt));
    camera.lookAt(lookTarget);
  } else if (camera && lookTarget) {
    camera.lookAt(lookTarget);
  }

  adaptQuality(now);
  renderer.render(scene, camera);
}

/* ------------------------------------------------------------------ */
/* Wiring + boot                                                        */
/* ------------------------------------------------------------------ */

function wireEvents() {
  if (el.start) el.start.addEventListener('click', startTour);
  if (el.talk) el.talk.addEventListener('click', startListening);
  if (el.replay) el.replay.addEventListener('click', replay);
  if (el.mute) el.mute.addEventListener('click', toggleMute);
  if (el.skip) el.skip.addEventListener('click', skipIntro);
  if (el.restart) el.restart.addEventListener('click', restartTour);
  if (el.lang) el.lang.addEventListener('change', () => setLanguage(el.lang.value));
  if (el.textInput) {
    const sendBtn = document.getElementById('oa-send');
    if (sendBtn) sendBtn.addEventListener('click', () => {
      if (el.textInput.value.trim()) { handleVoiceCommand(el.textInput.value.trim()); el.textInput.value = ''; }
    });
    el.textInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && el.textInput.value.trim()) {
        const value = el.textInput.value.trim();
        el.textInput.value = '';
        handleVoiceCommand(value);
      }
    });
  }
  // Warm up the voice list so pickVoice() can match en-US / ur-PK.
  try {
    if (window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function') {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
  } catch (e) { /* speech unavailable */ }
}

function getState() {
  return {
    state,
    lang,
    muted,
    tourStarted,
    currentDepartment,
    lastDialogue: lastDialogueKey,
    speaking,
    webgl: threeOK,
    gsap: !!window.gsap,
    walking: state === 'WALKING',
  };
}

function init() {
  ensureDom();
  ensureNavigate();
  lang = loadLang();
  if (el.lang) el.lang.value = lang;
  setBubble('welcome');
  wireEvents();
  setupScrollSync();
  setupVisibility();

  // Three.js loads asynchronously; the UI above already works without it.
  import('./three.module.js')
    .then((mod) => {
      THREE = mod;
      initThree();
    })
    .catch(() => {
      showWebglFallback('Could not load ./three.module.js (check that ./three.core.js is vendored next to it).');
    });
}

if (typeof window !== 'undefined') {
  window.OfficeAssistant = {
    startTour,
    goTo,
    setLanguage,
    toggleMute,
    replay,
    skipIntro,
    restartTour,
    getState,
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
