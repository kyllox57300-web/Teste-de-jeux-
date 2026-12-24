// ---------- Sons (tout est synthétisé) ----------
let AC, master, muet = localStorage.getItem('pm-muet') === '1';
function sonOn() {
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const cp = AC.createDynamicsCompressor(); master = AC.createGain(); master.gain.value = muet ? 0 : .8; master.connect(cp); cp.connect(AC.destination); }
    if (AC.state !== 'running') AC.resume().catch(() => {});
  } catch (e) {}
}
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click']) document.addEventListener(ev, sonOn, { capture: true, passive: true });
function setMuet(v) { muet = v; localStorage.setItem('pm-muet', v ? '1' : '0'); if (master) master.gain.value = v ? 0 : .8; }
function note(f, t, d, type = 'sine', v = .2, f2) {
  if (!AC) return; const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
}
let bruitBuf;
function bruit(t, d, v, freq, type = 'highpass') {
  if (!AC) return;
  if (!bruitBuf) { bruitBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const a = bruitBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(), g = AC.createGain(), q = AC.createBiquadFilter(); s.buffer = bruitBuf; s.loop = true; q.type = type; q.frequency.value = freq;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q); q.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + d + .02);
}
const son = n => {
  if (!AC || AC.state !== 'running') return; const t = AC.currentTime;
  ({
    clic: () => { note(420, t, .07, 'triangle', .25, 300); bruit(t, .03, .1, 2500); },
    maille: () => note(900 + Math.random() * 500, t, .04, 'square', .03),
    bon: () => [659, 784, 1047].forEach((f, i) => note(f, t + i * .07, .3, 'triangle', .24)),
    mieux: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t + i * .06, .35, 'triangle', .22)),
    rate: () => { note(220, t, .28, 'sawtooth', .16, 120); note(160, t + .14, .35, 'sawtooth', .16, 80); },
    tic: () => note(1500, t, .035, 'square', .09),
    bip: () => note(660, t, .14, 'square', .12),
    go: () => note(1320, t, .4, 'square', .12),
    buzz: () => { note(196, t, .3, 'square', .16); note(294, t, .3, 'square', .1); },
    paf: () => { bruit(t, .09, .4, 900, 'lowpass'); note(180, t, .1, 'sine', .4, 60); },
    pose: () => { note(150, t, .12, 'sine', .5, 70); bruit(t, .05, .18, 700, 'lowpass'); },
    cloche: () => [1568, 2350, 3140].forEach((f, i) => note(f, t, .9 - i * .2, 'sine', .14 / (i + 1))),
    boum: () => { bruit(t, .9, .9, 600, 'lowpass'); note(120, t, .8, 'sine', .8, 30); [700, 560, 640].forEach((f, i) => note(f, t + .15 + i * .11, .1, 'sawtooth', .14, f * .8)); },
    miaou: () => { note(520, t, .16, 'sawtooth', .12, 880); note(880, t + .16, .28, 'sawtooth', .12, 430); },
    fin: () => { note(880, t, .14, 'square', .12); note(880, t + .18, .14, 'square', .12); note(1175, t + .36, .5, 'square', .12); }
  })[n]?.();
};
// ---------- Musique : airs traditionnels ----------
const NT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = s => { const m = /^([A-G])(#?)(\d)$/.exec(s); return m ? 440 * 2 ** ((NT[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12) : 0; };
const AIRS = {
  vent: { bpm: 200, bar: 4, m: 'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4', b: 'CCCCFCDGCCCCFCGC' },
  houx: { bpm: 176, bar: 4, m: 'G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 D5 .5 E5 .5 F5 .5 D5 .5 E5 1.5 D5 .5 C5 1 B4 1 C5 2 G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 D5 .5 E5 .5 F5 .5 D5 .5 E5 1.5 D5 .5 C5 1 B4 1 C5 2 D5 1.5 E5 .5 F5 1 D5 1 E5 1.5 F5 .5 G5 1 D5 1 E5 .5 F#5 .5 G5 1 A5 .5 B5 .5 C6 1 B5 1 A5 1 G5 2 G5 1.5 F5 .5 E5 1 D5 1 C5 1 D5 1 E5 1 C5 1 A5 .5 A5 .5 A5 .5 A5 .5 G5 1.5 F5 .5 E5 1 D5 1 C5 2', b: 'CCGCCCGCGCGGCCFC' },
  voeux: { bpm: 170, bar: 3, m: 'x 2 G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 3', b: 'xCFDGCFGC' }
};
let mus = null;
function musique(nom, vite = 1, vol = 1) {
  if (mus) { clearInterval(mus.id); mus = null; } if (!nom) return;
  const A = AIRS[nom], ev = [], q = A.m.split(' '); let b = 0;
  for (let i = 0; i < q.length; i += 2) { if (q[i] !== 'x') ev.push([b, 0, hz(q[i]), +q[i + 1]]); b += +q[i + 1]; }
  [...A.b].forEach((n, i) => { if (n !== 'x') for (let k = 0; k < A.bar; k++) ev.push([i * A.bar + k, 1, hz(n + (k ? 4 : 3)) * (k && k % 2 === 0 && A.bar === 4 ? .75 : k ? 1.5 : 1), .5]); });
  for (let k = 0; k < b; k++) ev.push([k, 2]);
  ev.sort((x, y) => x[0] - y[0]);
  const me = mus = { i: 0, t0: 0, id: 0 }, sp = 60 / (A.bpm * vite);
  me.id = setInterval(() => {
    if (!AC || AC.state !== 'running') { me.t0 = 0; return; }
    if (!me.t0) { me.t0 = AC.currentTime + .1; me.i = 0; }
    if (document.hidden) return;
    for (;;) {
      const e = ev[me.i % ev.length], t = me.t0 + ((me.i / ev.length | 0) * b + e[0]) * sp; if (t > AC.currentTime + .25) break; me.i++;
      if (t < AC.currentTime - .1) continue;
      if (e[1] === 0) { note(e[2], t, .5 + e[3] * sp * .7, 'triangle', .13 * vol); note(e[2] * 3, t, .25, 'sine', .03 * vol); }
      else if (e[1] === 1) note(e[2] / 1, t, .16, 'triangle', .1 * vol); else { bruit(t, .05, .035 * vol, 7000); bruit(t + sp / 2, .035, .018 * vol, 8000); }
    }
  }, 60);
}
