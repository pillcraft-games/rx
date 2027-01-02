// 소리: 모두 코드로 만든다 (외부 음원 없음). 합성 방식은 약국 타이쿤 src/audio.js에서 가져왔고, 저장과는 연결하지 않는다
let ctx = null, out = null, nb = null, hum = null, vol = 0.8;
function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ctx = new AC(); out = ctx.createGain(); out.gain.value = vol * 1.15;
  const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
  nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
const wake = () => { if (init() && ctx.state !== 'running' && !document.hidden) ctx.resume?.().catch(() => {}); };
for (const e of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(e, wake, { capture: true });
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend?.().catch(() => {}) : wake(); });
export function setVolume(v) { vol = v; if (ctx) out.gain.setTargetAtTime(v * 1.15, ctx.currentTime, 0.05); }   // 0~1

// 음악(music.js)이 같은 소리 장치를 쓴다. 아직 화면을 누르지 않았으면 없음
export const audioCtx = () => ctx;

let amp = 1;   // sfx(이름, 크기)로 부를 때의 크기
function tone(t, f, dur, type, vol, f2 = null, atk = 0.005) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * amp, t + atk); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, vol, type, f, f2 = null, atk = 0.004) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; s.loop = true; fl.type = type; fl.Q.value = 0.9; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * amp, t + atk); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
const SFX = {
  click: t => noise(t, 0.04, 0.12, 'bandpass', 2400),
  blip: t => tone(t, 190, 0.03, 'triangle', 0.035),
  down: t => { noise(t, 1.0, 0.22, 'bandpass', 1500, 380, 0.25); noise(t + 1.0, 0.16, 0.5, 'lowpass', 420, 90); tone(t + 1.0, 92, 0.2, 'sine', 0.4, 48); },
  up: t => { noise(t, 1.3, 0.2, 'bandpass', 380, 1900, 0.3); tone(t, 80, 0.12, 'sine', 0.2, 60); },
  paper: t => noise(t, 0.22, 0.1, 'highpass', 2600, 5200, 0.05),
  stamp: t => { tone(t, 130, 0.16, 'sine', 0.6, 52); noise(t, 0.07, 0.3, 'lowpass', 900); },
  ring: t => { for (const k of [0, 0.5]) for (let i = 0; i < 9; i++) tone(t + k + i * 0.042, i % 2 ? 1180 : 940, 0.05, 'triangle', 0.13); },
  dial: t => { for (let i = 0; i < 2; i++) tone(t + i * 0.7, 425, 0.42, 'sine', 0.09, null, 0.02); },
  flick: t => { for (const k of [0, 0.09, 0.21]) noise(t + k, 0.05, 0.12, 'highpass', 4200); tone(t + 0.3, 118, 0.5, 'sawtooth', 0.03, 60); },
  steps: t => { for (let i = 0; i < 4; i++) { tone(t + i * 0.75, 74, 0.18, 'sine', 0.34, 44); noise(t + i * 0.75, 0.08, 0.1, 'lowpass', 300); } },
  chill: t => { for (const [f, d] of [[207.7, 0], [220, 0.05], [311.1, 0.4]]) tone(t + d, f, 3.4, 'sine', 0.075, null, 1.1); },
  warm: t => { for (const [f, d] of [[196, 0], [246.9, 0.35], [293.7, 0.7], [392, 1.05]]) tone(t + d, f, 3.6, 'sine', 0.085, null, 0.5); },
  // 7층
  elev: t => { noise(t, 1.6, 0.16, 'lowpass', 180, 90, 0.3); tone(t + 1.5, 660, 0.9, 'sine', 0.12, null, 0.01); tone(t + 1.5, 990, 0.6, 'sine', 0.04); },
  door: t => { tone(t, 210, 0.7, 'sawtooth', 0.025, 330, 0.2); noise(t + 0.55, 0.2, 0.25, 'lowpass', 500, 120); },
  drawer: t => { noise(t, 0.5, 0.2, 'bandpass', 500, 260, 0.1); tone(t + 0.5, 110, 0.15, 'sine', 0.3, 60); },
  locked: t => { for (const k of [0, 0.12]) { noise(t + k, 0.06, 0.25, 'bandpass', 900); tone(t + k, 170, 0.06, 'square', 0.05); } },
  hanger: t => { for (const [k, f] of [[0, 1900], [0.13, 1650], [0.31, 1780], [0.62, 1600]]) tone(t + k, f, 0.12, 'triangle', 0.06); },
  rustle: t => { for (let i = 0; i < 7; i++) noise(t + i * 0.16 + (i % 2) * 0.05, 0.16, 0.09, 'highpass', 2200 + i * 260, null, 0.04); },
  write: t => { for (let i = 0; i < 4; i++) noise(t + i * 0.11, 0.08, 0.09, 'bandpass', 3200 + (i % 2) * 700); },
  creak: t => tone(t, 118, 1.3, 'sawtooth', 0.014, 86, 0.4),
  wind: t => noise(t, 4.2, 0.1, 'bandpass', 260, 420, 1.8),
  drip: t => { for (const k of [0, 1.7]) tone(t + k, 1250, 0.09, 'sine', 0.05, 720); },
  // 저녁 조사
  unlock: t => { noise(t, 0.05, 0.25, 'bandpass', 1800); tone(t + 0.1, 240, 0.09, 'triangle', 0.18, 150); noise(t + 0.12, 0.08, 0.3, 'bandpass', 1100); },
  scrape: t => noise(t, 0.12, 0.13, 'bandpass', 420, 300, 0.02),
  rustle1: t => noise(t, 0.16, 0.1, 'highpass', 2600, null, 0.04),
  keys: t => { for (const [k, f] of [[0, 2300], [0.07, 2700], [0.13, 2100], [0.22, 2500]]) tone(t + k, f, 0.09, 'triangle', 0.07); },
  climb: t => { for (let i = 0; i < 5; i++) { tone(t + i * 0.24, 96, 0.1, 'sine', 0.22, 60); noise(t + i * 0.24, 0.05, 0.08, 'lowpass', 500); } },
  breathIn: t => noise(t, 0.5, 0.1, 'bandpass', 700, 1500, 0.2),
  breathOut: t => noise(t, 0.8, 0.1, 'bandpass', 1200, 420, 0.15),
  gasp: t => { noise(t, 0.35, 0.3, 'bandpass', 900, 1900, 0.05); noise(t + 0.4, 0.5, 0.22, 'bandpass', 1300, 500, 0.08); },
  heart: t => { tone(t, 58, 0.14, 'sine', 0.42, 40); tone(t + 0.19, 52, 0.16, 'sine', 0.3, 36); },
  bell: t => { for (let i = 0; i < 3; i++) { tone(t + i * 0.7, 784, 0.6, 'sine', 0.12); tone(t + i * 0.7 + 0.28, 622, 0.6, 'sine', 0.12); } },
  tick: t => noise(t, 0.02, 0.1, 'bandpass', 3400),
  // 타이틀 간판: 지직거림, 불이 들어와 있는 동안의 웅 소리, 나머지가 꺼질 때
  zap: t => { noise(t, 0.07, 0.07, 'highpass', 3600); tone(t, 118, 0.09, 'sawtooth', 0.03, 104); },
  mains: t => { tone(t, 120, 2.4, 'sawtooth', 0.012, null, 0.25); tone(t, 240, 2.0, 'sine', 0.014, null, 0.25); },
  powerdown: t => { tone(t, 96, 1.5, 'sine', 0.2, 34, 0.02); noise(t, 0.5, 0.05, 'lowpass', 320, 90, 0.03); },
};
export function sfx(n, k = 1) { if (ctx && ctx.state === 'running' && vol > 0) { amp = k; SFX[n]?.(ctx.currentTime + 0.01); amp = 1; } }
// 형광등 웅웅거림 + 환풍기. level 0(끔)~1. 밤이 깊을수록 조금 커진다
export function ambience(level) {
  if (!init()) return;
  if (!hum) {
    const g = ctx.createGain(); g.gain.value = 0; g.connect(out);
    for (const [f, v] of [[60, 0.3], [120, 0.16], [181, 0.05]]) { const o = ctx.createOscillator(), k = ctx.createGain(); o.frequency.value = f; k.gain.value = v; o.connect(k); k.connect(g); o.start(); }
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), k = ctx.createGain(); s.buffer = nb; s.loop = true; fl.type = 'lowpass'; fl.frequency.value = 240; k.gain.value = 0.42; s.connect(fl); fl.connect(k); k.connect(g); s.start();
    hum = g;
  }
  hum.gain.setTargetAtTime(level * 0.26, ctx.currentTime, 1.2);
}
export const audioState = () => ctx?.state ?? 'none';
