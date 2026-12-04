/* =====================================================================
   Χριστουγεννιάτικη κάρτα «Το αστέρι που έλειπε» (απλό HTML/CSS/JS).
   Πάτημα στο αστεράκι → πετάει στο στήθος του μπισκοτένιου ανθρωπάκου
   → εκείνος ανοιγοκλείνει τα μάτια και χαιρετά → η πόρτα ανοίγει →
   ένα ταψάκι βγαίνει από την πόρτα και γίνεται η κάρτα με τις ευχές.
   Τα κείμενα είναι ίδια με την κάρτα-φάκελο (xmas-envelope-card).

   👉 Τα κείμενα αλλάζουν ΜΟΝΟ στο CONFIG εδώ πάνω.
   ===================================================================== */

const CONFIG = {
  greeting: ['Καλά', 'Χριστούγεννα!'],
  salutation: 'Στους ανθρώπους που χαίρομαι που έχω στη ζωή μου,',
  paragraphs: [
    'Αυτά τα Χριστούγεννα θέλω να σας πω ένα ευχαριστώ που συχνά μένει ανείπωτο. Για μια κουβέντα που μου έκανε καλό, για ένα γέλιο που μου άλλαξε τη μέρα, για τις φορές που με ρωτήσατε πώς είμαι και περιμένατε στ’ αλήθεια να ακούσετε την απάντηση. Μερικά από αυτά μπορεί να τα έχετε ξεχάσει. Εγώ τα θυμάμαι ακόμα.',
    'Για τη νέα χρονιά, σας εύχομαι υγεία, λίγη περισσότερη ηρεμία και ανθρώπους με τους οποίους μπορείτε να είστε ο εαυτός σας, ακόμα και στις δύσκολες μέρες. Κι όταν κάποιος σας κάνει καλό, να του το λέτε. Μπορεί να είναι η πρώτη φορά που μαθαίνει πόσο πολύ σήμαινε για εσάς κάτι που έκανε τόσο απλά.',
  ],
  closing: 'Καλά Χριστούγεννα και καλή χρονιά, με όλη μου την αγάπη.',
  signature: 'Η Κωνσταντίνα σας',
};

/* ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
let runId = 0;                                     // ακυρώνει χρονοδιάγραμμα σε «Από την αρχή»
const wait = (ms, id) => new Promise((ok, no) =>
  setTimeout(() => (id === undefined || id === runId ? ok() : no('reset')), RM ? Math.min(ms, 120) : ms));

const stage = $('#stage'), boy = $('.boy'), girl = $('.girl'), starBtn = $('#star'), tray = $('#tray');

/* ---------------- κείμενα ---------------- */
function applyTexts() {
  const t = $('.title');
  t.setAttribute('aria-label', CONFIG.greeting.join(' '));
  CONFIG.greeting.forEach(line => {
    const s = document.createElement('span'); s.className = 'ln'; s.setAttribute('aria-hidden', 'true');
    s.textContent = line; t.appendChild(s);
  });
  $('.sal').textContent = CONFIG.salutation;
  CONFIG.paragraphs.forEach(p => { const el = document.createElement('p'); el.textContent = p; $('.letter').appendChild(el); });
  $('.close').textContent = CONFIG.closing;
  $('.sig').textContent = CONFIG.signature;
}

/* ---------------- ζάχαρη άχνη που πέφτει σαν χιόνι ---------------- */
const cv = $('#sugar'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, grains = [], bursts = [], raf = 0;
function sizeCanvas() {
  DPR = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
function seedSugar() {
  const n = Math.round(Math.min(110, W * H / 9000));
  grains = Array.from({ length: n }, () => ({
    x: rnd(0, W), y: rnd(-H, H), r: rnd(.6, 2.1), v: rnd(10, 26), a: rnd(6, 18), p: rnd(0, 6.3), o: rnd(.45, .95),
  }));
}
let last = 0;
function tick(t) {
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  cx.clearRect(0, 0, W, H);
  for (const g of grains) {
    g.y += g.v * dt; g.p += dt * .7;
    if (g.y > H + 4) { g.y = -4; g.x = rnd(0, W); }
    const x = g.x + Math.sin(g.p) * g.a;
    cx.globalAlpha = g.o; cx.fillStyle = '#fffaf2';
    cx.beginPath(); cx.arc(x, g.y, g.r, 0, 6.283); cx.fill();
  }
  bursts = bursts.filter(b => b.life > 0);
  for (const b of bursts) {
    b.life -= dt; b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    cx.globalAlpha = Math.max(0, Math.min(1, b.life * 2.2)); cx.fillStyle = '#fffdf8';
    cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 6.283); cx.fill();
  }
  cx.globalAlpha = 1;
  raf = requestAnimationFrame(tick);
}
function sugarBurst(x, y, n = 16) {
  for (let i = 0; i < n; i++) bursts.push({ x: x + rnd(-14, 14), y: y + rnd(-6, 8), vx: rnd(-55, 55), vy: rnd(-90, 10), r: rnd(.8, 2), life: rnd(.6, 1.1) });
}
function startSugar() {
  sizeCanvas(); seedSugar();
  if (RM) return;
  cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => {
  if (RM) return;
  if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(tick); }
});

/* ---------------- ήχοι (Web Audio, χωρίς αρχεία) ---------------- */
let ac, soundOn = true;
function audio() {
  if (!soundOn) return null;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch (e) { return null; }
}
function cookieClick() {                                   // απαλό «κλικ» μπισκότου
  const a = audio(); if (!a) return;
  const t = a.currentTime + .01, len = .07;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 5);
  const src = a.createBufferSource(); src.buffer = buf;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 1.3;
  const g = a.createGain(); g.gain.value = .55;
  src.connect(bp).connect(g).connect(a.destination); src.start(t);
  const o = a.createOscillator(), og = a.createGain();       // μικρό ξύλινο «τοκ»
  o.type = 'sine'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(190, t + .06);
  og.gain.setValueAtTime(.22, t); og.gain.exponentialRampToValueAtTime(.0001, t + .09);
  o.connect(og).connect(a.destination); o.start(t); o.stop(t + .1);
}
function chime(vol = .22) {                                // ζεστό καμπανάκι όταν ανάβει το φως
  const a = audio(); if (!a) return;
  const t0 = a.currentTime + .02, out = a.createGain(); out.gain.value = vol; out.connect(a.destination);
  [[1318.5, 0], [1568, .16], [2093, .32]].forEach(([f, dl]) => {
    [[1, .5, 2.4], [2.76, .14, 1.1], [.5, .1, 1.8]].forEach(([m, amp, len]) => {
      const o = a.createOscillator(), g = a.createGain(), t = t0 + dl;
      o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(out); o.start(t); o.stop(t + len + .05);
    });
  });
}
$('#sound').addEventListener('click', () => {
  soundOn = !soundOn;
  $('#sound').classList.toggle('off', !soundOn);
  $('#sound').setAttribute('aria-pressed', String(soundOn));
});

/* ---------------- βοηθητικά ---------------- */
const center = r => [r.left + r.width / 2, r.top + r.height / 2];
function blink(el) { el.classList.remove('blink'); void el.offsetWidth; el.classList.add('blink'); }

/* περίγραμμα από ζαχαρόπαστα: ξεκινά από τη μέση πάνω και κάνει τον γύρο */
function icingPath() {
  const svg = $('.icing'), w = tray.clientWidth - 18, h = tray.clientHeight - 18, r = 16;
  svg.setAttribute('width', w); svg.setAttribute('height', h);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  $('.icing path').setAttribute('d',
    `M${w / 2} 0 H${w - r} A${r} ${r} 0 0 1 ${w} ${r} V${h - r} A${r} ${r} 0 0 1 ${w - r} ${h}` +
    ` H${r} A${r} ${r} 0 0 1 0 ${h - r} V${r} A${r} ${r} 0 0 1 ${r} 0 Z`);
}

/* ---------------- η ιστορία (~4,6 δευτ. μετά το πάτημα) ---------------- */
let busy = false;
async function play() {
  if (busy) return; busy = true;
  const id = ++runId;
  document.body.classList.add('busy');
  starBtn.disabled = true;
  try {
    /* 0.0–0.8  το αστέρι σηκώνεται, γέρνει και πετά σε τόξο στη θέση του */
    const img = $('img', starBtn), pin = $('.pinned', boy);
    const a = img.getBoundingClientRect(), b = pin.getBoundingClientRect();
    const [ax, ay] = center(a), [bx, by] = center(b);
    const dx = bx - ax, dy = by - ay, s = b.width / a.width, lift = Math.max(60, a.height * 1.6);
    const cxp = dx * .45, cyp = Math.min(0, dy) - lift;            // σημείο ελέγχου του τόξου
    const P = t => [2 * (1 - t) * t * cxp + t * t * dx, 2 * (1 - t) * t * cyp + t * t * dy];
    const rot = [0, -14, -20, -12, -5, 0], sc = [1, 1.07, 1.1, 1.07, 1.03, s];
    const frames = [0, .2, .4, .6, .8, 1].map((t, i) => {
      const [x, y] = i === 1 ? [dx * .02, -lift * .35] : P(t);     // πρώτα σηκώνεται λίγο από το πιατάκι
      return { transform: `translate(${x}px, ${y}px) rotate(${rot[i]}deg) scale(${sc[i]})`, offset: t };
    });
    img.style.animation = 'none';
    const fly = img.animate(frames, { duration: RM ? 1 : 800, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    await wait(800, id);
    boy.classList.add('starred');
    img.style.visibility = 'hidden';
    cookieClick();
    sugarBurst(bx, by + b.height * .35);

    /* 0.8–1.6  ανοιγοκλείνει τα μάτια, γέρνει το κεφάλι, χαιρετά */
    await wait(120, id); blink(boy);
    await wait(150, id); boy.classList.add('tilt'); girl.classList.add('turn');
    await wait(230, id); boy.classList.add('wave'); boy.classList.remove('tilt');
    await wait(200, id); blink(girl);

    /* 1.6–2.5  η κορδέλα της πόρτας φωτίζεται, η πόρτα ανοίγει, το φως απλώνεται */
    await wait(100, id); stage.classList.add('lit'); chime();
    await wait(300, id); stage.classList.add('opened');
    await wait(300, id); blink(boy);
    await wait(300, id);

    /* 2.5–3.5  το ταψάκι βγαίνει από την πόρτα και μεγαλώνει σε κάρτα */
    tray.hidden = false;
    tray.classList.add('flat');
    const d = $('.doorway').getBoundingClientRect(), r = tray.getBoundingClientRect();
    const [dcx] = center(d), dcy = d.top + d.height * .9, [rcx, rcy] = center(r);
    const sx = Math.max(.05, d.width * .5 / r.width), sy = sx * .22;   // ένα επίπεδο ταψάκι στο κατώφλι
    tray.style.transform = `translate(${dcx - rcx}px, ${dcy - rcy}px) scale(${sx}, ${sy})`;
    icingPath();
    void tray.offsetWidth;
    tray.classList.remove('flat');
    tray.classList.add('in');
    await wait(1000, id);

    /* 3.5–4.6  περίγραμμα από ζάχαρη, μπισκοτάκια στις γωνίες, τίτλος, ευχές */
    tray.classList.add('traced');
    await wait(150, id); tray.classList.add('decor');
    const lines = $$('.title .ln');
    for (const ln of lines) { ln.classList.add('on'); await wait(380, id); }
    await wait(260, id); $('.msg').classList.add('on');
    $('.scroll').focus({ preventScroll: true });
  } catch (e) { /* «Από την αρχή» στη μέση της κίνησης */ }
}

/* ---------------- «Από την αρχή»: όλα πίσω στη θέση τους ---------------- */
async function replay() {
  runId++;
  const veil = $('#veil');
  veil.classList.add('on');
  await new Promise(r => setTimeout(r, RM ? 50 : 650));
  document.body.classList.add('no-anim');
  stage.classList.remove('lit', 'opened');
  boy.classList.remove('starred', 'tilt', 'wave', 'blink');
  girl.classList.remove('turn', 'blink');
  const img = $('img', starBtn);
  img.getAnimations().forEach(a => a.cancel());
  img.style.visibility = ''; img.style.animation = '';
  $('.scroll').scrollTop = 0;
  tray.classList.remove('in', 'traced', 'decor'); tray.style.transform = ''; tray.hidden = true;
  $$('.title .ln').forEach(l => l.classList.remove('on'));
  $('.msg').classList.remove('on');
  starBtn.disabled = false;
  document.body.classList.remove('busy');
  void document.body.offsetHeight;
  document.body.classList.remove('no-anim');
  busy = false;
  await new Promise(r => setTimeout(r, 120));
  veil.classList.remove('on');
  starBtn.focus({ preventScroll: true });
}

/* ---------------- ξεκίνημα ---------------- */
applyTexts();
startSugar();
$('.scroll').tabIndex = -1;
starBtn.addEventListener('click', play);
$('.replay').addEventListener('click', replay);
addEventListener('resize', () => { sizeCanvas(); if (!tray.hidden) icingPath(); });
// ένα ανοιγοκλείσιμο ματιών πότε-πότε, για να φαίνονται ζωντανά
setInterval(() => { if (!document.hidden) blink(Math.random() < .5 ? boy : girl); }, 4200);
