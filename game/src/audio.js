// Synthesized WebAudio sounds — no audio files, everything is oscillators and noise.
let ctx = null;
let master = null;
let muted = false;
let ambienceNodes = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
}
export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.18, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.2, freq = 900, q = 0.8, delay = 0, type = 'bandpass') {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = type;
  filter.frequency.value = freq; filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.1); },
  hover() { tone(880, 0.04, 'sine', 0.03); },
  pickup() { tone(523, 0.12, 'triangle', 0.16); tone(784, 0.16, 'triangle', 0.16, null, 0.08); },
  unlock() { noise(0.09, 0.25, 2400, 2); tone(196, 0.22, 'square', 0.07, 98, 0.07); tone(1046, 0.2, 'triangle', 0.12, null, 0.16); },
  locked() { tone(140, 0.16, 'square', 0.09, 110); noise(0.07, 0.16, 700, 1.5, 0.02); },
  keypad(n) { tone(620 + n * 45, 0.1, 'sine', 0.16); },
  error() { tone(220, 0.22, 'sawtooth', 0.08, 160); tone(220, 0.22, 'sawtooth', 0.08, 160, 0.24); },
  drawer() { noise(0.4, 0.14, 420, 0.7); tone(90, 0.35, 'triangle', 0.08, 70); },
  match() { noise(0.22, 0.3, 3200, 0.6); noise(0.5, 0.1, 1500, 0.5, 0.12); },
  clockTick() { tone(1500, 0.03, 'square', 0.05); },
  chime() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.13, null, i * 0.13)); },
  gear() { for (let i = 0; i < 6; i++) noise(0.05, 0.18, 1100 + i * 160, 3, i * 0.11); },
  lever() { noise(0.12, 0.22, 800, 1.2); tone(330, 0.18, 'triangle', 0.14, 440, 0.08); },
  bolt() { noise(0.3, 0.3, 300, 0.8); tone(82, 0.4, 'triangle', 0.2, 55); },
  power() { tone(50, 0.7, 'sawtooth', 0.06, 120); tone(1200, 0.3, 'sine', 0.07, 1800, 0.15); },
  thunder() { noise(2.4, 0.32, 110, 0.4, 0, 'lowpass'); noise(1.4, 0.16, 260, 0.5, 0.25, 'lowpass'); },
  doorCreak() { tone(180, 1.5, 'sawtooth', 0.045, 320); noise(1.5, 0.06, 600, 4); },
  escape() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.8, 'triangle', 0.15, null, i * 0.16)); },
  combine() { noise(0.08, 0.2, 1800, 2); tone(740, 0.18, 'triangle', 0.14, null, 0.07); },
};

export function startAmbience() {
  if (!ctx || ambienceNodes) return;
  // Rain: filtered looping noise, gently swelling.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;
    data[i] = last * 0.8;
  }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass';
  filter.frequency.value = 1900; filter.Q.value = 0.35;
  const gain = ctx.createGain(); gain.gain.value = 0.045;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start(); lfo.start();
  ambienceNodes = { src, lfo };
  // Occasional distant thunder.
  const thunderLoop = () => {
    if (!ambienceNodes) return;
    sfx.thunder();
    ambienceNodes.timer = setTimeout(thunderLoop, 14000 + Math.random() * 22000);
  };
  ambienceNodes.timer = setTimeout(thunderLoop, 7000);
}
