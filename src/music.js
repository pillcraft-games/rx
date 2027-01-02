// 배경음악. 음원 파일 없이 브라우저가 직접 연주한다. 하나의 자장가(THEME)가 장면마다 다른 모습으로 되풀이된다:
// 타이틀은 피아노 단조, 근무 중에는 조각난 채로, 그날 밤을 떠올릴 때는 오르골, 떠나보낼 때는 장조, 조용한 결말에서는 마지막 음이 끝내 나오지 않는다
import { audioCtx } from './audio.js';
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => { const m = s.match(/^([A-G])([#b]?)(\d)$/); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }, hz = s => 440 * 2 ** (((typeof s === 'string' ? midi(s) : s) - 69) / 12);
// 자장가 16마디(3박자). [음, 박] 목록
const MINOR = ['A4 2,D5 1', 'F5 2,E5 1', 'C5 2,A4 1', 'G4 3', 'Bb4 2,A4 1', 'F4 2,A4 1', 'G4 2,Bb4 1', 'A4 3', 'D5 2,F5 1', 'E5 2,G5 1', 'F5 1,C5 1,A4 1', 'D5 3', 'Bb4 1,D5 1,G5 1', 'F5 1,E5 1,C#5 1', 'D5 3', ''];
const MAJOR = ['A4 2,D5 1', 'F#5 2,E5 1', 'C#5 2,A4 1', 'G4 3', 'B4 2,A4 1', 'F#4 2,A4 1', 'G4 2,B4 1', 'A4 3', 'D5 2,F#5 1', 'E5 2,G5 1', 'F#5 1,C#5 1,A4 1', 'D5 3', 'B4 1,D5 1,G5 1', 'F#5 1,E5 1,C#5 1', 'D5 3', ''];
const THEME = Object.fromEntries([['minor', MINOR], ['major', MAJOR]].map(([k, L]) => [k, L.map(b => b ? b.split(',').map(x => { const [n, d] = x.split(' '); return [n, +d]; }) : [])]));
const CH = {
  minor: ['D3 A3 F4', 'Bb2 F3 D4', 'F3 C4 A4', 'C3 G3 E4', 'G2 D3 Bb3', 'D3 A3 F4', 'E3 Bb3 G4', 'A2 E3 C#4', 'Bb2 F3 D4', 'C3 G3 E4', 'F3 C4 A4', 'D3 A3 F4', 'G2 D3 Bb3', 'A2 E3 C#4', 'D3 A3 F4', 'D3 A3 E4'],
  major: ['D3 A3 F#4', 'G2 D3 B3', 'D3 A3 F#4', 'E3 B3 G4', 'E3 B3 G4', 'D3 A3 F#4', 'G2 D3 B3', 'A2 E3 C#4', 'G2 D3 B3', 'A2 E3 C#4', 'D3 A3 F#4', 'B2 F#3 D4', 'E3 B3 G4', 'A2 E3 C#4', 'D3 A3 F#4', 'D3 A3 E4'],
};
for (const k of ['minor', 'major']) CH[k] = CH[k].map(s => s.split(' '));

// 연주자: 소리 내는 법을 모아 둔 것. ctx는 실제 재생이든 미리 듣기 계산이든 상관없다
export function makeBand(ctx, dest) {
  const dry = ctx.createGain(), wet = ctx.createGain(), rev = ctx.createConvolver(), sr = ctx.sampleRate, len = Math.floor(sr * 2.6), ir = ctx.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { const k = i / len, a = 0.55 - 0.42 * k; y += a * ((Math.random() * 2 - 1) - y); d[i] = y * (1 - k) ** 2.6 * (i < sr * 0.012 ? i / (sr * 0.012) : 1); } }
  rev.buffer = ir; dry.connect(dest); wet.connect(rev); rev.connect(dest); wet.gain.value = 0.9;
  const waves = {}, wave = (k, h) => waves[k] ??= ctx.createPeriodicWave(new Float32Array(h.length), new Float32Array(h));
  const nb = ctx.createBuffer(1, sr, sr); { const d = nb.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1; }
  const strings = {};
  const out = (g, w = 0.35, pan = 0) => { let n = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; } n.connect(dry); const s = ctx.createGain(); s.gain.value = w; n.connect(s); s.connect(wet); };
  const env = (t, a, peak, hold, rel) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(peak * 0.75, t + a, 0.4 + hold); g.gain.setTargetAtTime(0, t + a + hold, rel / 4); return g; };
  const osc = (f, t, end, type, det = 0) => { const o = ctx.createOscillator(); typeof type === 'string' ? o.type = type : o.setPeriodicWave(type); o.frequency.value = f; o.detune.value = det; o.start(t); o.stop(end); return o; };
  const B = {
    // 천을 덧댄 피아노: 짧은 망치 소리 + 부드러운 배음, 높은 음일수록 빨리 사라진다
    piano(n, t, v = 0.5, o = {}) {
      const f = hz(n), d = Math.max(1.2, 4.2 - f / 260) * (o.len || 1), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(700 + v * 1900 + f, t); lp.frequency.setTargetAtTime(420 + f * 0.9, t + 0.02, 0.35);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.34, t + 0.009); g.gain.setTargetAtTime(v * 0.12, t + 0.01, 0.22); g.gain.setTargetAtTime(0, t + 0.35, d / 3.2);
      const w = wave('piano', [0, 1, 0.42, 0.2, 0.13, 0.05, 0.04, 0.02]); for (const det of [-3 + (o.det || 0), 3.5 + (o.det || 0)]) osc(f, t, t + d + 0.6, w, det).connect(lp); lp.connect(g);
      const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), k = ctx.createGain(); s.buffer = nb; h.type = 'bandpass'; h.frequency.value = 900; h.Q.value = 0.8; k.gain.setValueAtTime(v * 0.035, t); k.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(h); h.connect(k); k.connect(g); s.start(t, 0.1); s.stop(t + 0.07); out(g, o.wet ?? 0.42, o.pan ?? (midi2(n) - 66) / 60);
    },
    // 넓게 깔리는 화음
    pad(ns, t, dur, v = 0.3, o = {}) {
      const lp = ctx.createBiquadFilter(), a = Math.min(2.6, dur * 0.4), g = ctx.createGain(); lp.type = 'lowpass'; lp.Q.value = 0.4; lp.frequency.setValueAtTime(o.cut || 520, t); lp.frequency.linearRampToValueAtTime((o.cut || 520) * 1.5, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(o.cut || 520, t + dur + 1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.1, t + a); g.gain.setValueAtTime(v * 0.1, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur + 2.2); const w = wave('pad', [0, 1, 0.5, 0.34, 0.22, 0.17, 0.12, 0.1, 0.07]);
      ns.forEach((n, i) => { for (const d of [-7, 6]) osc(hz(n), t, t + dur + 2.3, w, d + i + (o.det || 0)).connect(lp); }); lp.connect(g); out(g, 0.6);
    },
    // 유리잔을 문지르는 소리: 멀고 차갑다
    glass(n, t, dur, v = 0.2, o = {}) { const f = hz(n), g = env(t, dur * 0.45, v * 0.12, dur * 0.2, dur * 0.6), l = osc(4.2, t, t + dur * 1.6, 'sine'), lg = ctx.createGain(); lg.gain.value = f * 0.0035; l.connect(lg); for (const [m, k] of [[1, 1], [2.003, 0.22], [3.01, 0.07]]) { const s = osc(f * m, t, t + dur * 1.6, 'sine', o.det || 0), q = ctx.createGain(); q.gain.value = k; lg.connect(s.frequency); s.connect(q); q.connect(g); } out(g, 1, o.pan || 0); },
    // 오르골
    box(n, t, v = 0.3, o = {}) { const f = hz(n) * 2, g = ctx.createGain(); g.gain.value = v * 0.2; for (const [m, k, d] of [[1, 1, 1.9], [2.99, 0.24, 0.5], [5.41, 0.1, 0.16]]) { const s = osc(f * m, t, t + d + 0.1, 'sine', o.det || 0), q = ctx.createGain(); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(k, t + 0.003); q.gain.exponentialRampToValueAtTime(0.0004, t + d); s.connect(q); q.connect(g); } out(g, 0.6, o.pan ?? 0.15); },
    // 기타 줄: 줄의 떨림을 직접 계산해 한 번 만들어 두고 쓴다
    pluck(n, t, v = 0.4, o = {}) {
      const m = midi2(n); if (!strings[m]) { const f = hz(n), p = sr / f, L = Math.floor(sr * 2.4), b = ctx.createBuffer(1, L, sr), d = b.getChannelData(0), P = Math.floor(p), fr = p - P, buf = new Float32Array(P + 2); let y = 0; for (let i = 0; i < P + 1; i++) { y += 0.45 * ((Math.random() * 2 - 1) - y); buf[i] = y; } let i = 0, last = 0; for (let k = 0; k < L; k++) { const a = buf[i], c = buf[(i + 1) % (P + 1)], s = a * (1 - fr) + c * fr; const z = (s + last) * 0.4985; last = s; d[k] = s; buf[i] = z; i = (i + 1) % (P + 1); } let pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x)); for (let k = 0; k < L; k++) d[k] = d[k] / pk * Math.min(1, (L - k) / 4000); strings[m] = b; }
      const s = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = strings[m]; lp.type = 'lowpass'; lp.frequency.value = 900 + v * 2200; g.gain.setValueAtTime(v * 0.32, t); if (o.mute) g.gain.setTargetAtTime(0, t + 0.05, 0.09); s.connect(lp); lp.connect(g); s.start(t); s.stop(t + (o.mute ? 0.7 : 2.4)); out(g, o.wet ?? 0.3, o.pan ?? (m - 60) / 50);
    },
    // 짧게 끊는 현악
    stab(n, t, v = 0.3, o = {}) { const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(400 + v * 1800, t); lp.frequency.exponentialRampToValueAtTime(260, t + 0.24); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.16, t + 0.018); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.27); for (const d of [-9, 0, 8]) osc(hz(n), t, t + 0.3, 'sawtooth', d).connect(lp); lp.connect(g); out(g, 0.35, o.pan || 0); },
    // 깊은 울림과 심장 박동
    deep(n, t, dur, v = 0.3) { const g = env(t, dur * 0.3, v * 0.3, dur * 0.4, dur * 0.5); osc(hz(n), t, t + dur * 1.5, 'sine').connect(g); const q = ctx.createGain(); q.gain.value = 0.3; osc(hz(n) * 1.5, t, t + dur * 1.5, 'sine', 4).connect(q); q.connect(g); out(g, 0.2); },
    thump(t, v = 0.3) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(78, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.5, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.3); o.connect(g); o.start(t); o.stop(t + 0.32); out(g, 0.15); },
    tick(t, v = 0.2) { const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; h.type = 'bandpass'; h.frequency.value = 2600; h.Q.value = 4; g.gain.setValueAtTime(v * 0.2, t); g.gain.exponentialRampToValueAtTime(0.0002, t + 0.035); s.connect(h); h.connect(g); s.start(t, Math.random() * 0.8); s.stop(t + 0.05); out(g, 0.5, 0.2); },
    hiss(t, dur, v = 0.1) { const s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; s.loop = true; h.type = 'bandpass'; h.frequency.value = 1700; h.Q.value = 0.5; g.gain.value = v * 0.03; s.connect(h); h.connect(g); s.start(t); s.stop(t + dur); out(g, 0); },
  };
  return B;
}
const midi2 = n => typeof n === 'string' ? midi(n) : n;
const tune = (B, k, bar, t, q, f) => { let b = 0; for (const [n, d] of THEME[k][bar % 16]) { f(n, t + b * q, d * q); b += d; } };
const up = (n, k) => midi2(n) + 12 * k;
// 곡마다: bpm, beats(한 마디 박), play(B, 마디 번호, 시작 시각, 한 박의 초, 세기 0~1). 마디마다 그때의 세기로 연주한다
export const TRACKS = {
  // 타이틀: 자장가 전체. 두 번째에는 오르골이 한 옥타브 위에서 따라온다
  title: { bpm: 63, beats: 3, vol: 0.85, play(B, i, t, q) { const b = i % 16, second = i % 32 > 15, c = CH.minor[b]; if (b % 2 === 0) B.pad(c, t, q * 6, 0.55); B.piano(up(c[0], -0), t, 0.3, { pan: -0.2 }); B.piano(c[1], t + q, 0.19, { pan: -0.12 }); B.piano(c[2], t + 2 * q, 0.19, { pan: -0.05 }); tune(B, 'minor', b, t, q, (n, s) => { B.piano(n, s + 0.012, 0.5); if (second) B.box(n, s + 0.02, 0.22); }); if (b === 15) B.glass('A5', t, q * 3, 0.16, { pan: 0.4 }); } },
  // 처음 이야기: 기타 한 대. 선율은 아직 없다
  prologue: { bpm: 72, beats: 4, vol: 1.5, play(B, i, t, q) { const c = [['F3', 'C4', 'A4', 'E4'], ['C3', 'G3', 'E4', 'D4'], ['D3', 'A3', 'F4', 'E4'], ['Bb2', 'F3', 'D4', 'C4']][Math.floor(i / 1) % 4]; [0, 1, 2, 3, 2, 1, 3, 1].forEach((k, j) => B.pluck(c[k], t + j * q / 2 + (j % 2) * 0.012, j ? 0.24 : 0.36)); if (i % 4 === 0) B.pad(['F3', 'A3', 'C4'], t, q * 8, 0.25); if (i % 8 === 6) { B.piano('A5', t + q, 0.2); B.piano('C6', t + 2.5 * q, 0.17); } } },
  // 근무: 듬성듬성한 화음 위로 자장가가 두 마디씩만 들렸다 끊긴다. 밤이 깊으면(세기) 화음이 흐려지고 음이 살짝 어긋난다
  night: { bpm: 54, beats: 3, vol: 0.8, play(B, i, t, q, L) {
    const s = i % 24, warm = [['D3', 'A3', 'F4', 'E4'], ['Bb2', 'F3', 'D4', 'A4'], ['G2', 'D3', 'Bb3', 'A4'], ['A2', 'E3', 'G3', 'D4']], cold = [['D3', 'A3', 'Eb4'], ['D3', 'Ab3', 'F4'], ['C#3', 'A3', 'D4'], ['D3', 'A3', 'Bb3']];
    if (i % 4 === 0) { const k = Math.floor(i / 4) % 4; if (L < 0.75) B.pad(warm[k], t, q * 12, 0.5 * (1 - L * 0.7)); if (L > 0.3) { B.pad(cold[k], t, q * 12, 0.42 * L, { cut: 380, det: L * 6 }); B.deep('D2', t, q * 9, 0.18 * L); } }
    const p = s === 4 ? 0 : s === 5 ? 1 : s === 14 ? 8 : s === 15 ? 9 : s === 20 ? 4 : s === 21 ? 5 : -1; if (p >= 0) tune(B, 'minor', p, t, q, (n, a) => L > 0.55 ? B.box(n, a, 0.2, { det: -14 * L }) : B.piano(n, a, 0.32, { wet: 0.7 }));
    if (L > 0.45 && s % 8 === 2) B.glass(['A5', 'Bb5', 'Eb5'][(i >> 3) % 3], t + q, q * 5, 0.13 * L, { pan: (i % 16 ? -1 : 1) * 0.5 }); if (L > 0.7 && s % 6 === 0) B.piano('D2', t, 0.3, { len: 1.6 });
  } },
  // 불 켜진 곳의 조사: 발끝으로 걷는 듯한 줄 뜯는 소리
  eve: { bpm: 92, beats: 4, vol: 1.25, play(B, i, t, q, L) { const r = [['D3', 'A3', 'F3'], ['D3', 'A3', 'F3'], ['Bb2', 'F3', 'D3'], ['G2', 'D3', 'Bb2'], ['D3', 'A3', 'F3'], ['E3', 'Bb3', 'G3'], ['A2', 'E3', 'C#3'], ['A2', 'E3', 'C#3']][i % 8]; [[0, 0, 0.42], [1, 1, 0.26], [1.5, 2, 0.2], [2, 0, 0.32], [3, 1, 0.26], [3.5, 2, 0.18]].forEach(([b, k, v]) => B.pluck(r[k], t + b * q, v, { mute: true })); if (i % 4 === 0) B.pad([up(r[0], 0), up(r[1], 0), up(r[2], 1)], t, q * 14, 0.24); if (i % 8 === 3) { B.piano('D5', t + q, 0.22); B.piano('C#5', t + 2 * q, 0.2); B.piano('A4', t + 3 * q, 0.2); } if (i % 16 === 11) { B.box('F5', t, 0.13); B.box('E5', t + q * 1.5, 0.12); } B.tick(t + q, 0.12 + L * 0.1); B.tick(t + 3 * q, 0.1 + L * 0.1); } },
  // 어두운 7층: 선율이 없다. 낮은 울림과 반음으로 스치는 유리 소리
  dark: { bpm: 50, beats: 4, vol: 0.85, play(B, i, t, q, L) { if (i % 2 === 0) { B.deep(['D2', 'D2', 'C2', 'Eb2'][(i >> 1) % 4], t, q * 8, 0.24); B.pad([['D3', 'A3'], ['D3', 'Bb3'], ['C3', 'A3'], ['Eb3', 'A3']][(i >> 1) % 4], t, q * 8, 0.3, { cut: 340 }); } const g = [['A5', 0.12, -0.5], null, ['Bb5', 0.11, 0.5], ['E5', 0.12, 0.1], null, ['Eb5', 0.12, -0.3], null, ['D5', 0.13, 0.3]][i % 8]; if (g) B.glass(g[0], t + q, q * 3.4, g[1] + L * 0.05, { pan: g[2] }); if (i % 8 === 4) { B.piano('D3', t + 2 * q, 0.22, { wet: 1 }); B.piano('Eb3', t + 3 * q, 0.17, { wet: 1 }); } if (i % 8 === 7) B.piano('A2', t, 0.26, { wet: 1, len: 1.5 }); } },
  // 숨을 때: 숨소리와 발소리가 들리도록 거의 비워 둔다
  hide: { bpm: 60, beats: 4, vol: 0.8, play(B, i, t, q, L) { B.deep('C#2', t, q * 4.4, 0.2); for (let k = 0; k < 8; k++) B.glass(k % 2 ? 'F5' : 'E5', t + k * q / 2, q * 0.6, 0.055 + 0.03 * L, { pan: k % 2 ? 0.35 : -0.35 }); if (i % 2) B.pad(['C#3', 'D3'], t, q * 4, 0.24, { cut: 300 }); } },
  // 그날 밤을 떠올릴 때: 시계 소리 위의 오르골
  past: { bpm: 60, beats: 3, vol: 0.95, play(B, i, t, q) { const b = i % 16, c = CH.minor[b]; for (let k = 0; k < 3; k++) B.tick(t + k * q, 0.2); if (b % 2 === 0) B.pad(c, t, q * 6, 0.4, { cut: 420 }); tune(B, 'minor', b, t, q, (n, a) => B.box(up(n, -1), a, 0.34, { det: -6 })); if (b % 4 === 0) B.piano(up(c[0], -1), t, 0.26, { len: 1.4 }); } },
  // 떠나보낼 때: 같은 자장가가 장조로 바뀐다
  farewell: { bpm: 60, beats: 3, vol: 0.9, play(B, i, t, q) { const b = i % 16, c = CH.major[b]; B.pad(c, t, q * 3, 0.42, { cut: 700 }); B.piano(c[0], t, 0.3, { pan: -0.2 }); B.piano(c[1], t + q, 0.2, { pan: -0.1 }); B.piano(c[2], t + 2 * q, 0.2); tune(B, 'major', b, t, q, (n, a) => B.piano(n, a + 0.012, 0.52)); if (b === 11 || b === 14) B.box('D6', t + q, 0.1); } },
  // 아침: 기타가 장조로 한 줄씩
  morning: { bpm: 76, beats: 3, vol: 1.6, play(B, i, t, q) { const b = i % 16, c = CH.major[b]; [0, 1, 2, 1, 2, 1].forEach((k, j) => B.pluck(c[k], t + j * q / 2, j ? 0.2 : 0.34)); if (b > 7) tune(B, 'major', b, t, q, (n, a) => B.pluck(n, a, 0.36, { pan: 0.2 })); if (b % 4 === 0) B.pad(c, t, q * 11, 0.22, { cut: 640 }); } },
  // 라디오에서 나오는 옛 노래 (박선호)
  radio: { bpm: 84, beats: 3, vol: 0.95, radio: true, play(B, i, t, q) { const b = i % 16, c = CH.major[b]; B.hiss(t, q * 3 + 0.05, 0.5); B.pluck(up(c[0], 0), t, 0.5, { wet: 0 }); for (const k of [1, 2]) { B.pluck(c[1], t + k * q, 0.26, { wet: 0, mute: true }); B.pluck(c[2], t + k * q, 0.26, { wet: 0, mute: true }); } tune(B, 'major', b, t, q, (n, a, d) => { B.glass(n, a - 0.03, d * 0.9, 0.7); B.piano(n, a, 0.24, { wet: 0 }); }); } },
  // 마지막 추리: 받아칠 때마다(세기) 악기가 하나씩 더해진다
  confront: { bpm: 100, beats: 4, vol: 0.85, play(B, i, t, q, L) {
    const r = ['D', 'D', 'Bb', 'Bb', 'G', 'G', 'A', 'A'][i % 8], o = r === 'D' ? 3 : 2, root = r + o, f = midi2(root), third = { D: 3, Bb: 4, G: 3, A: 4 }[r]; B.thump(t, 0.34); B.thump(t + 2 * q, 0.26); if (L > 0.1) [0, 0, 7, 0, 12, 0, 7, third].forEach((k, j) => B.stab(f + k, t + j * q / 2, (j % 4 ? 0.26 : 0.4) * (0.5 + L * 0.5), { pan: j % 2 ? 0.25 : -0.25 })); if (L > 0.35 && i % 2 === 0) B.pad([f, f + 7, f + 12 + third], t, q * 8, 0.35 + L * 0.2, { cut: 620 }); if (L > 0.6) { const b = [8, 8, 9, 9, 12, 13, 14, 15][i % 8]; if (i % 2 === 0 || i % 8 > 4) { let k = 0; for (const [n, d] of THEME.minor[b]) { B.piano(n, t + k * q, 0.5); B.piano(up(n, -1), t + k * q, 0.3); k += d; } } } if (L > 0.85) B.stab(f + 24, t + 3.5 * q, 0.25); if (L <= 0.1) B.deep('D2', t, q * 3.4, 0.2);
  } },
  // 막지 못했을 때: 첫 네 음이 낮게 깔린다
  bad: { bpm: 44, beats: 3, vol: 0.85, play(B, i, t, q) { const b = i % 6; if (b % 2 === 0) { B.deep('D2', t, q * 6, 0.25); B.pad(['D3', 'Ab3', 'F4'], t, q * 6, 0.3, { cut: 330 }); } if (b < 2) tune(B, 'minor', b, t, q, (n, a) => B.piano(up(n, -2), a, 0.42, { wet: 0.9, len: 1.4 })); if (b === 4) B.glass('Eb5', t, q * 4, 0.14); } },
  // 조용한 밤(파쇄 결말): 오르골이 마지막 음 앞에서 늘 멈춘다
  quiet: { bpm: 56, beats: 3, vol: 1.7, play(B, i, t, q) { const b = i % 20; if (b < 14) tune(B, 'minor', b, t, q * (b === 13 ? 1.25 : 1), (n, a) => B.box(up(n, -1), a, 0.36)); if (b % 4 === 0 && b < 14) B.pad(['D3', 'A3'], t, q * 11, 0.24, { cut: 340 }); } },
  // 끝없는 당직: 근무 음악에 걸음이 붙는다
  endless: { bpm: 84, beats: 4, vol: 1.1, play(B, i, t, q, L) { const r = [['D3', 'A3', 'E4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'A3'], ['A2', 'E3', 'Bb3']][(i >> 1) % 4]; [0, 1.5, 2, 3.5].forEach((b, j) => B.pluck(r[j % 3], t + b * q, j ? 0.22 : 0.38, { mute: true })); if (i % 2 === 0) B.pad(r, t, q * 7.5, 0.34, { cut: 440, det: L * 8 }); if (L > 0.3) { B.thump(t, 0.2 * L); B.thump(t + 2 * q, 0.16 * L); } const b = i % 16; if (b === 6 || b === 7) tune(B, 'minor', b - 6, t, q * 4 / 3, (n, a) => B.box(n, a, 0.16)); if (L > 0.6 && b % 4 === 1) B.glass('Eb5', t, q * 4, 0.1); } },
};

let bus = null, band = null, radio = null, now = null, want = null, vol = 0.7, timer = null;
function chain(ctx) {
  bus = ctx.createGain(); bus.gain.value = vol * 1.5; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; lim.attack.value = 0.01; lim.release.value = 0.3; bus.connect(lim); lim.connect(ctx.destination);
}
export function setMusic(v) { vol = v; const c = audioCtx(); if (bus && c) bus.gain.setTargetAtTime(v * 1.5, c.currentTime, 0.1); }
// 음악 바꾸기. 같은 곡이면 세기만 바꾼다. null이면 서서히 끈다
export function music(name, level = 0.5) { if (want?.name === name) { want.level = level; if (now?.name === name) now.level = level; return; } want = { name, level }; timer ??= setInterval(tick, 140); }
export const musicState = () => ({ want: want?.name ?? null, now: now?.name ?? null, level: now?.level ?? 0, bar: now?.bar ?? 0 });
function tick() {
  const c = audioCtx(); if (!c || c.state !== 'running' || !want) return; const t = c.currentTime;
  if (now?.name !== want.name) {
    if (now) { const g = now.gain; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, want.name === 'hide' ? 0.25 : 0.7); setTimeout(() => g.disconnect(), 7000); now = null; }
    if (!want.name || !TRACKS[want.name] || !vol) return; if (!bus) chain(c); const T = TRACKS[want.name], g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(T.vol, t + (want.name === 'hide' ? 0.6 : 2.2)); route(c, g, T, bus); now = { ...want, gain: g, band: g.band, bar: 0, next: t + 0.25 };
  }
  const T = TRACKS[now.name], q = 60 / T.bpm; if (!vol) return; if (now.next < t) now.next = t + 0.1; while (now.next < t + 0.5) { T.play(now.band, now.bar++, now.next, q, now.level); now.next += T.beats * q; }
}
// 라디오 곡은 작은 스피커에서 나오는 것처럼 위아래를 깎는다
function route(c, g, T, dest) { let n = g; if (T.radio) { const h = c.createBiquadFilter(), l = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 420; l.type = 'lowpass'; l.frequency.value = 2500; g.connect(h); h.connect(l); n = l; } n.connect(dest); g.band = makeBand(c, g); }
// 귀 대신 숫자로 확인하기 위한 계산용 연주 (tools/test/music.html)
export async function render(name, sec, level = 0.5) { const c = new OfflineAudioContext(2, 44100 * sec, 44100), g = c.createGain(), T = TRACKS[name], q = 60 / T.bpm, m = c.createGain(); m.gain.value = 0.7 * 1.5; m.connect(c.destination); g.gain.value = T.vol; route(c, g, T, m); for (let i = 0, t = 0.05; t < sec; i++, t += T.beats * q) T.play(g.band, i, t, q, level); return c.startRendering(); }
