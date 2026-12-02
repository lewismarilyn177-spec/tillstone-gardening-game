// Procedural WebAudio voices: dig thud, water splash, seed pop, harvest chime,
// coin ring, crow caw, frost crack, sleep lullaby cadence, and the season's-end bell.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null) {
  if (muted) return;
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur + 0.02);
}

function noise(dur, vol = 0.2, filterHz = 900) {
  if (muted) return;
  const c = ac();
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = filterHz;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export const sfx = {
  dig() { noise(0.16, 0.3, 500); tone(110, 0.12, 'triangle', 0.14, 70); },
  water() { noise(0.3, 0.18, 2400); tone(620, 0.14, 'sine', 0.06, 380); },
  plant() { tone(500, 0.09, 'sine', 0.14, 760); },
  harvest() { tone(660, 0.1, 'triangle', 0.16); setTimeout(() => tone(880, 0.14, 'triangle', 0.16), 70); },
  coin() { tone(1040, 0.08, 'square', 0.08); setTimeout(() => tone(1560, 0.12, 'square', 0.07), 55); },
  crow() { tone(340, 0.16, 'sawtooth', 0.13, 190); setTimeout(() => tone(300, 0.14, 'sawtooth', 0.11, 170), 130); },
  frost() { noise(0.35, 0.12, 5200); tone(1400, 0.3, 'sine', 0.06, 600); },
  rain() { noise(0.5, 0.12, 1600); },
  sleep() { tone(520, 0.3, 'sine', 0.1, 390); setTimeout(() => tone(390, 0.45, 'sine', 0.09, 260), 260); },
  bell() { tone(784, 0.5, 'sine', 0.18, 660); setTimeout(() => tone(587, 0.9, 'sine', 0.16, 440), 400); },
  click() { tone(720, 0.05, 'square', 0.06); },
  error() { tone(200, 0.14, 'square', 0.1, 140); },
  grow() { tone(520, 0.12, 'sine', 0.09, 720); },
  mute(m) { muted = m; },
};
