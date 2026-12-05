/* =====================================================================
   Χριστουγεννιάτικη κάρτα «Το αστέρι που έλειπε» (απλό HTML/CSS/JS).
   Πάτημα στο αστεράκι → πετάει στο στήθος του μπισκοτένιου ανθρωπάκου
   → εκείνος ανοιγοκλείνει τα μάτια και χαιρετά → η πόρτα ανοίγει →
   ένα ταψάκι βγαίνει από την πόρτα και γίνεται μια μακριά κάρτα·
   οι ευχές εμφανίζονται λέξη-λέξη. Μουσική: audio/music.m4a.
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

const stage = $('#stage'), boy = $('.boy'), girl = $('.girl'), starBtn = $('#star'), tray = $('#tray'), sheet = $('#sheet');

/* ---------------- κείμενα ---------------- */
function words(el, text) {
  el.textContent = '';
  text.split(/\s+/).forEach((w, i, a) => {
    const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; el.appendChild(sp);
    if (i < a.length - 1) el.appendChild(document.createTextNode(' '));
  });
}
function applyTexts() {
  const t = $('.title');
  t.setAttribute('aria-label', CONFIG.greeting.join(' '));
  CONFIG.greeting.forEach(line => {
    const s = document.createElement('span'); s.className = 'ln'; s.setAttribute('aria-hidden', 'true');
    s.textContent = line; t.appendChild(s);
  });
  words($('.sal'), CONFIG.salutation);
  CONFIG.paragraphs.forEach(p => { const el = document.createElement('p'); el.className = 'wl'; words(el, p); $('.letter').appendChild(el); });
  words($('.close'), CONFIG.closing);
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
/* ---------------- μουσική: αργό, κινηματογραφικό κομμάτι (tools/make_music.py) ---------------- */
const music = $('#music');
let fadeT;
function fadeTo(v, ms) {
  clearInterval(fadeT); const from = music.volume, t0 = performance.now();
  fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms);
    music.volume = from + (v - from) * k; if (k >= 1) clearInterval(fadeT); }, 40);
}
function startMusic() {
  if (!soundOn) return;
  music.currentTime = 0; music.volume = 0;
  const p = music.play(); if (p) p.then(() => fadeTo(0.8, 3500)).catch(() => {});
}
$('#sound').addEventListener('click', () => {
  soundOn = !soundOn;
  $('#sound').classList.toggle('off', !soundOn);
  $('#sound').setAttribute('aria-pressed', String(soundOn));
  if (!soundOn) { clearInterval(fadeT); music.pause(); }
  else if (busy) { music.play().catch(() => {}); fadeTo(0.8, 1200); }
});
// η μουσική σταματά όταν ο επισκέπτης φεύγει από τη σελίδα και συνεχίζει όταν επιστρέψει
function leave() { clearInterval(fadeT); music.pause(); }
function back() {
  if (!busy || !soundOn || document.hidden || !document.hasFocus()) return;
  music.volume = 0; music.play().then(() => fadeTo(0.8, 1200)).catch(() => {});
}
document.addEventListener('visibilitychange', () => (document.hidden ? leave() : back()));
addEventListener('pagehide', leave);
addEventListener('blur', leave);
addEventListener('focus', back);
addEventListener('pageshow', back);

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

/* ---------------- η ιστορία (αργή, κινηματογραφική: ~11 δευτ.) ---------------- */
let busy = false;
async function play() {
  if (busy) return; busy = true;
  const id = ++runId;
  document.body.classList.add('busy');
  starBtn.disabled = true;
  startMusic();                                              // μέσα στο πάτημα (για iPhone)
  try {
    /* 0.0–1.6  το αστέρι σηκώνεται αργά, γέρνει και πετά σε τόξο στη θέση του */
    const img = $('img', starBtn), pin = $('.pinned', boy);
    const a = img.getBoundingClientRect(), b = pin.getBoundingClientRect();
    const [ax, ay] = center(a), [bx, by] = center(b);
    const dx = bx - ax, dy = by - ay, s = b.width / a.width, lift = Math.max(70, a.height * 2);
    const cxp = dx * .45, cyp = Math.min(0, dy) - lift;
    const P = t => [2 * (1 - t) * t * cxp + t * t * dx, 2 * (1 - t) * t * cyp + t * t * dy];
    const T = [0, .22, .4, .58, .76, .9, 1], rot = [0, -10, -18, -14, -7, -2, 0], sc = [1, 1.08, 1.12, 1.1, 1.06, 1.02, s];
    const frames = T.map((t, i) => {
      const [x, y] = i === 1 ? [dx * .01, -lift * .45] : P(t);       // πρώτα σηκώνεται από το πιατάκι
      return { transform: `translate(${x}px, ${y}px) rotate(${rot[i]}deg) scale(${sc[i]})`, offset: t };
    });
    img.style.animation = 'none';
    img.animate(frames, { duration: RM ? 1 : 1600, easing: 'cubic-bezier(.4,0,.25,1)', fill: 'forwards' });
    await wait(1600, id);
    boy.classList.add('starred');
    img.style.visibility = 'hidden';
    cookieClick();
    sugarBurst(bx, by + b.height * .35, 22);

    /* 1.6–3.8  ανοιγοκλείνει τα μάτια, γέρνει το κεφάλι, χαιρετά· η φίλη του γυρίζει προς αυτόν */
    await wait(350, id); blink(boy);
    await wait(400, id); boy.classList.add('tilt'); girl.classList.add('turn');
    await wait(650, id);
    // αλλάζει στη φιγούρα που χαιρετά μόνο όταν η εικόνα είναι έτοιμη (αλλιώς χανόταν στο κινητό)
    await Promise.race([waveReady, new Promise(r => setTimeout(r, 1500))]);
    if (id !== runId) return;
    boy.classList.toggle('no-swap', !waveImg.complete || !waveImg.naturalWidth);
    boy.classList.add('wave'); boy.classList.remove('tilt');
    await wait(550, id); blink(girl);

    /* 3.8–6.4  η κάμερα πλησιάζει, η κορδέλα φωτίζεται, η πόρτα ανοίγει αργά */
    stage.classList.add('push');
    await wait(400, id); stage.classList.add('lit'); chime();
    await wait(1000, id); stage.classList.add('opened');
    await wait(700, id); blink(boy);
    await wait(900, id);

    /* 6.4–8.4  το ταψάκι βγαίνει από την πόρτα και μεγαλώνει σε κάρτα */
    sheet.classList.add('on');
    sheet.scrollTop = 0;
    tray.hidden = false;
    tray.classList.add('flat');
    const d = $('.doorway').getBoundingClientRect(), r = tray.getBoundingClientRect();
    const [dcx] = center(d), dcy = d.top + d.height * .9, [rcx, rcy] = center(r);
    const sx = Math.max(.05, d.width * .5 / r.width), sy = sx * .22;
    tray.style.transform = `translate(${dcx - rcx}px, ${dcy - rcy}px) scale(${sx}, ${sy})`;
    icingPath();
    void tray.offsetWidth;
    tray.classList.remove('flat');
    tray.classList.add('in');
    await wait(2000, id);

    /* 8.4–11  περίγραμμα από ζάχαρη, μπισκοτάκια στις γωνίες, ο τίτλος γράφεται */
    tray.classList.add('traced');
    await wait(300, id); tray.classList.add('decor');
    await wait(500, id);
    for (const ln of $$('.title .ln')) { ln.classList.add('on'); await wait(800, id); }
    await wait(500, id);

    /* μετά η κάρτα μακραίνει και οι ευχές εμφανίζονται η μία μετά την άλλη */
    const sc2 = $('.scroll');
    sc2.style.height = sc2.clientHeight + 'px';
    sc2.classList.remove('clip'); sc2.classList.add('grow');
    void sc2.offsetWidth;
    sc2.style.height = sc2.scrollHeight + 'px';
    setTimeout(() => { if (id === runId) { sc2.classList.remove('grow'); sc2.style.height = ''; } }, RM ? 0 : 2500);
    watchLetter(id);
  } catch (e) { /* «Από την αρχή» στη μέση της κίνησης */ }
}

/* ---------------- ευχές λέξη-λέξη, όταν φτάσει η σειρά τους στην οθόνη ---------------- */
let stopWatch = () => {};
function revealWords(el, id, then) {
  const ws = $$('.w', el); let t = 0;
  ws.forEach(w => {
    setTimeout(() => { if (id === runId) w.classList.add('on'); }, RM ? 0 : t);
    t += 120 + (/[.!;]$/.test(w.textContent) ? 420 : /[,·]$/.test(w.textContent) ? 200 : 0);
  });
  setTimeout(() => { if (id === runId) then(); }, RM ? 0 : t + 500);
}
function watchLetter(id) {
  const queue = [$('.sal'), ...$$('.letter .wl'), $('.close')];
  let busyW = false, i = 0;
  const cue = $('.cue');
  const visible = el => el.getBoundingClientRect().top < innerHeight * 0.86;
  const step = () => {
    if (busyW || id !== runId) return;
    if (i >= queue.length) { stopWatch(); finale(id); return; }
    if (!visible(queue[i])) { cue.classList.add('on'); return; }
    cue.classList.remove('on');
    busyW = true;
    revealWords(queue[i++], id, () => { busyW = false; step(); });
  };
  sheet.addEventListener('scroll', step, { passive: true });
  stopWatch = () => { sheet.removeEventListener('scroll', step); cue.classList.remove('on'); };
  step();
}
function finale(id) {
  setTimeout(() => { if (id === runId) $('.sig').classList.add('on'); }, RM ? 0 : 500);
  setTimeout(() => { if (id === runId) { $('.replay').classList.add('on'); $('#sheet .doura-sign').classList.add('on'); } }, RM ? 0 : 2200);
}
$('.cue').addEventListener('click', () => sheet.scrollBy({ top: innerHeight * .6, behavior: 'smooth' }));

/* ---------------- «Από την αρχή»: όλα πίσω στη θέση τους ---------------- */
async function replay() {
  runId++;
  stopWatch();
  const veil = $('#veil');
  veil.classList.add('on');
  fadeTo(0, 600);
  await new Promise(r => setTimeout(r, RM ? 50 : 700));
  music.pause(); music.currentTime = 0;
  document.body.classList.add('no-anim');
  stage.classList.remove('lit', 'opened', 'push');
  boy.classList.remove('starred', 'tilt', 'wave', 'blink', 'no-swap');
  girl.classList.remove('turn', 'blink');
  const img = $('img', starBtn);
  img.getAnimations().forEach(a => a.cancel());
  img.style.visibility = ''; img.style.animation = '';
  sheet.scrollTop = 0; sheet.classList.remove('on');
  tray.classList.remove('in', 'traced', 'decor'); tray.style.transform = ''; tray.hidden = true;
  const sc2 = $('.scroll'); sc2.classList.remove('grow'); sc2.classList.add('clip'); sc2.style.height = '';
  $$('.title .ln, .w, .sig, .replay, #sheet .doura-sign').forEach(el => el.classList.remove('on'));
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
// η φιγούρα που χαιρετά φορτώνεται από την αρχή και μένει στη μνήμη
const waveImg = new Image();
waveImg.src = 'img/boy-wave.webp';
const waveReady = (waveImg.decode ? waveImg.decode() : new Promise(r => (waveImg.onload = r))).catch(() => {});
applyTexts();
startSugar();
starBtn.addEventListener('click', play);
$('.replay').addEventListener('click', replay);
addEventListener('resize', () => sizeCanvas());
new ResizeObserver(() => { if (!tray.hidden) icingPath(); }).observe(tray);
// ένα ανοιγοκλείσιμο ματιών πότε-πότε, για να φαίνονται ζωντανά
setInterval(() => { if (!document.hidden) blink(Math.random() < .5 ? boy : girl); }, 4200);
