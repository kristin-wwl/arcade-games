// audio.js: cute, cozy, silly sounds made with Web Audio (no sound files).
let ac = null, master = null, musicGain = null, musicOn = true, musicTimer = null, nextNote = 0, step = 0;

export function unlockAudio() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
    } catch (e) { ac = null; return; }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  if (musicOn && !musicTimer) startMusic();
}

function tone(f, dur, type = 'sine', vol = 0.15, f2 = null, at = 0, dest = null) {
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || master);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.2, freq = 1500, at = 0, type = 'lowpass') {
  if (!ac) return;
  const t = ac.currentTime + at, n = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf; f.type = type; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}

export const sfx = {
  jump()  { tone(420, 0.09, 'sine', 0.12, 640); tone(640, 0.08, 'sine', 0.09, 820, 0.07); },
  land()  { tone(180, 0.06, 'sine', 0.08, 120); },
  swat()  { tone(360, 0.06, 'square', 0.06, 160); },
  crash() { noise(0.6, 0.35, 2600); [880, 700, 520, 390].forEach((f, i) => tone(f, 0.12, 'triangle', 0.1, f * 0.8, 0.05 + i * 0.07)); },
  fwip()  { [0, 0.12, 0.24].forEach(a => noise(0.09, 0.18, 3000, a, 'highpass')); },
  typing(){ for (let i = 0; i < 8; i++) tone(1200 + Math.random() * 400, 0.03, 'square', 0.04, null, i * 0.06); },
  lick()  { tone(500, 0.1, 'sine', 0.1, 300); tone(500, 0.1, 'sine', 0.1, 300, 0.14); },
  yoink() { tone(300, 0.12, 'sine', 0.12, 900); },
  squeak(){ tone(1500, 0.08, 'square', 0.05, 1900); tone(1700, 0.08, 'square', 0.05, 1300, 0.09); },
  meow()  { tone(520, 0.38, 'sine', 0.14, 760); tone(760, 0.2, 'sine', 0.1, 480, 0.2); },
  huh()   { tone(520, 0.14, 'sine', 0.1, 880); },
  alert() { tone(988, 0.1, 'square', 0.08); tone(1318, 0.16, 'square', 0.08, null, 0.1); },
  caught(){ [523, 466, 415, 349].forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, f * 0.97, i * 0.22)); },
  woof()  { tone(220, 0.12, 'square', 0.12, 140); tone(220, 0.12, 'square', 0.12, 140, 0.18); },
  beep()  { tone(900, 0.1, 'square', 0.07); tone(600, 0.14, 'square', 0.07, null, 0.12); },
  cry()   { tone(620, 0.4, 'sawtooth', 0.05, 720); },
  wake()  { tone(300, 0.2, 'triangle', 0.1, 600); },
  gate()  { [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1, null, i * 0.08)); },
  rescue(){ [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'sine', 0.12, null, i * 0.09)); },
  nope()  { tone(300, 0.12, 'triangle', 0.1, 220); },
  climb() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.1, 'sine', 0.1, null, i * 0.06)); },
  move()  { tone(700, 0.04, 'sine', 0.06); },
  choose(){ tone(660, 0.07, 'sine', 0.1); tone(990, 0.08, 'sine', 0.1, null, 0.06); },
  win()   { [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.12, null, i * 0.15)); },
  boing() { tone(220, 0.22, 'sine', 0.14, 660); tone(330, 0.18, 'triangle', 0.06, 880, 0.03); },
  key(i)  { const sc = [523, 587, 659, 698, 784, 880, 988, 1047]; tone(sc[i % 8], 0.35, 'triangle', 0.16); },
  cuckoo(){ tone(784, 0.22, 'triangle', 0.16); tone(622, 0.34, 'triangle', 0.16, null, 0.24); },
  tick()  { tone(1400, 0.03, 'square', 0.03); tone(1050, 0.03, 'square', 0.03, null, 0.18); },
  record(){ [523, 659, 784, 659, 523, 659, 784, 1046, 988, 784, 880, 1046].forEach((f, i) => tone(f, 0.2, 'sawtooth', 0.045, null, i * 0.13)); },
  baa()   { [0, 0.07, 0.14, 0.21, 0.28].forEach((a, i) => tone(430 - i * 8, 0.09, 'sawtooth', 0.045, 400 - i * 8, a)); },
  rumble() { noise(1.8, 0.16, 220); },
  wave()  { noise(1.2, 0.3, 900); noise(1.6, 0.16, 2600, 0.5); },
  honk()  { tone(330, 0.16, 'square', 0.09, 290); tone(350, 0.24, 'square', 0.09, 270, 0.2); },
  bell()  { [0, .22, .44, .66].forEach((a, i) => tone(i % 2 ? 1318 : 1568, 0.3, 'triangle', 0.14, null, a)); },
  treat() { tone(988, 0.06, 'square', 0.05); tone(1319, 0.1, 'square', 0.05, null, 0.06); },
};

// Cozy lullaby loop.
const MEL = [76, 79, 81, 79, 76, 74, 72, null, 74, 76, 79, 76, 74, 72, 74, null, 76, 79, 81, 84, 81, 79, 76, null, 79, 76, 74, 72, 74, 72, 67, null];
const BASS = [48, 48, 45, 45, 41, 41, 43, 43];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function startMusic() {
  if (!ac) return;
  nextNote = ac.currentTime + 0.1;
  musicTimer = setInterval(() => {
    while (nextNote < ac.currentTime + 0.4) {
      const at = nextNote - ac.currentTime, m = MEL[step % MEL.length];
      if (m) tone(hz(m), 0.36, 'triangle', 0.5, null, at, musicGain);
      if (step % 4 === 0) tone(hz(BASS[(step / 4) % BASS.length]), 1.2, 'sine', 0.6, null, at, musicGain);
      step++; nextNote += 0.3;
    }
  }, 100);
}
export function setMusic(on) {
  musicOn = on;
  if (!on && musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (on && ac && !musicTimer) startMusic();
}
export function isMusicOn() { return musicOn; }
export function duckMusic(quiet) { if (musicGain && ac) musicGain.gain.setTargetAtTime(quiet ? 0.06 : 0.16, ac.currentTime, 0.2); }
