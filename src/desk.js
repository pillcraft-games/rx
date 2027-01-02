// 약제부 그림: 벽·형광등·약장 사이 통로·책상·에어슈터·전화기·시계. 모두 코드로 그린다
import { W, H, txt } from './ui.js';
import { HOSPITAL } from '../data/night1.js';
import { hasArt, part } from './art.js';

export const WIN = { x: 350, y: 40, w: 440, h: 538 };   // 약장 사이로 난 통로 (처방전이 없을 때 드러난다)
export const PIPE = { x: 92, top: 0, mouth: 388, rest: 494 };   // rest: 통이 떨어져 멈추는 높이
export const DESK_Y = 578;

// 어두운 복도: 끝에 닫힌 문. x,y,w,h 안에 원근으로 그린다
export function corridor(s, x, y, w, h) {
  const g = s.add.graphics(), cx = x + w / 2, cy = y + h * 0.46, bw = w * 0.17, bh = h * 0.26;
  g.fillStyle(0x0b1213).fillRect(x, y, w, h);
  const L = cx - bw / 2, R = cx + bw / 2, T = cy - bh / 2, B = cy + bh / 2, q = (c, p) => g.fillStyle(c).fillPoints(p.map(([a, b]) => ({ x: a, y: b })), true);
  q(0x142021, [[x, y], [L, T], [L, B], [x, y + h]]); q(0x111b1c, [[x + w, y], [R, T], [R, B], [x + w, y + h]]);
  q(0x0d1617, [[x, y], [x + w, y], [R, T], [L, T]]); q(0x1b2a2a, [[x, y + h], [x + w, y + h], [R, B], [L, B]]);
  // 바닥에 비친 불빛, 벽 손잡이, 병실 문
  q(0x25393a, [[cx - w * 0.16, y + h], [cx + w * 0.16, y + h], [cx + bw * 0.16, B], [cx - bw * 0.16, B]]);
  const at = (k, a, b) => a + (b - a) * k;   // k 0 가까움 → 1 멂
  for (const [k0, k1] of [[0.12, 0.38], [0.52, 0.68], [0.78, 0.87]]) for (const side of [0, 1]) {
    const X = k => side ? at(k, x + w, R) : at(k, x, L), top = k => at(k, y, T) + (at(k, y + h, B) - at(k, y, T)) * 0.3, bot = k => at(k, y + h, B);
    q(0x0c1415, [[X(k0), top(k0)], [X(k1), top(k1)], [X(k1), bot(k1)], [X(k0), bot(k0)]]);
  }
  g.lineStyle(3, 0x2c4243, 0.9); for (const side of [0, 1]) g.lineBetween(side ? x + w : x, y + h * 0.66, side ? R : L, cy + bh * 0.16);
  g.fillStyle(0x203233).fillRect(L, T, bw, B - T); g.lineStyle(2, 0x0a1011).strokeRect(L, T, bw, B - T).lineBetween(cx, T, cx, B);
  g.fillStyle(0x4f7a72, 0.55).fillRect(L + bw * 0.14, T + 10, bw * 0.24, bh * 0.3).fillRect(L + bw * 0.62, T + 10, bw * 0.24, bh * 0.3);
  g.fillStyle(0x3aa884, 0.9).fillRect(cx - 13, T - 15, 26, 9);
  return { g, x: cx, floor: B, h: bh, end: y + h };
}
// 약장 사이의 어두운 통로. 양쪽은 약 서랍이 빽빽한 약장, 끝은 캄캄하다
export function aisle(s, x, y, w, h) {
  const g = s.add.graphics(), cx = x + w / 2, cy = y + h * 0.44, bw = w * 0.2, bh = h * 0.34, L = cx - bw / 2, R = cx + bw / 2, T = cy - bh / 2, B = cy + bh / 2;
  const q = (c, p, a = 1) => g.fillStyle(c, a).fillPoints(p.map(([a, b]) => ({ x: a, y: b })), true), at = (k, a, b) => a + (b - a) * (1 - Math.pow(1 - k, 1.7));
  q(0x0c1415, [[x, y], [x + w, y], [R, T], [L, T]]); q(0x18272a, [[x, y + h], [x + w, y + h], [R, B], [L, B]]); q(0x26393b, [[cx - w * 0.15, y + h], [cx + w * 0.15, y + h], [cx + bw * 0.14, B], [cx - bw * 0.14, B]], 0.8);
  g.fillStyle(0x040809).fillRect(L, T, bw, B - T);
  const box = {};
  for (const side of [0, 1]) {
    const X = k => side ? at(k, x + w, R) : at(k, x, L), top = k => at(k, y, T), bot = k => at(k, y + h, B), P = (k, r) => [X(k), top(k) + (bot(k) - top(k)) * r], shade = (c, k) => { const f = 1 - k * 0.72; return ((c >> 16) * f << 16) | (((c >> 8) & 255) * f << 8) | ((c & 255) * f); };
    q(0x0a1213, [P(0, 0), P(1, 0), P(1, 1), P(0, 1)]);
    const cols = 7, rows = 9; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const a = c / cols, b = (c + 0.94) / cols, r0 = 0.05 + r * 0.102, r1 = r0 + 0.092, open = r < 3;
      if (open) { q(shade(0x111c1d, a), [P(a, r0), P(b, r0), P(b, r1), P(a, r1)]); for (let i = 0; i < 4; i++) { const u = a + (b - a) * (i + 0.12) / 4, v = a + (b - a) * (i + 0.86) / 4, hh = r0 + 0.018 + ((i * 7 + r * 5 + c * 3) % 5) * 0.007; q(shade([0xb9bfae, 0x8a5524, 0x8fa5a0, 0xa65a48, 0xc4b48a][(i + r * 2 + c) % 5], a), [P(u, hh), P(v, hh), P(v, r1 - 0.004), P(u, r1 - 0.004)]); } }
      else { q(shade(0x3b5252, a), [P(a, r0), P(b, r0), P(b, r1), P(a, r1)]); q(shade(0xcfd2c2, a), [P(a + (b - a) * 0.3, r0 + 0.02), P(a + (b - a) * 0.7, r0 + 0.02), P(a + (b - a) * 0.7, r0 + 0.045), P(a + (b - a) * 0.3, r0 + 0.045)]); const [hx, hy] = P((a + b) / 2, r0 + 0.068); g.fillStyle(shade(0x9fb0a8, a)).fillCircle(hx, hy, Math.max(1, 3.4 * (1 - a) * w / 440)); }
      if (side && c === 1 && r === 5) box.drawer = [P(a, r0), P(b, r0), P(b, r1), P(a, r1)];
    }
    g.lineStyle(Math.max(2, w / 200), 0x4f6b68, 0.8).lineBetween(...P(0, 0), ...P(0, 1));
  }
  return { g, x: cx, floor: B, h: bh, end: y + h, drawer: box.drawer };
}
// 자정부터 혼자 열려 있는 약 서랍
export function ajar(s, c, art) {
  const g = s.add.graphics().setAlpha(0), [a, b, d, e] = c.drawer, dx = -16, dy = 9, P = p => ({ x: p[0], y: p[1] }), M = p => ({ x: p[0] + dx, y: p[1] + dy });
  g.fillStyle(0x030607).fillPoints([P(a), P(b), P(d), P(e)], true); g.fillStyle(0x24383a).fillPoints([P(b), M(b), M(d), P(d)], true).fillPoints([P(a), P(b), M(b), M(a)], true); g.fillStyle(art ? 0x35544f : 0x4a6563).fillPoints([M(a), M(b), M(d), M(e)], true); g.lineStyle(1.5, 0x8fa8a2, art ? 0.35 : 0.7).strokePoints([M(a), M(b), M(d), M(e)], true); if (art) { const [x, y] = [(M(a).x + M(d).x) / 2, (M(a).y + M(d).y) / 2]; g.fillStyle(0xa9a797).fillPoints([[-8, -13], [7, -8], [7, 1], [-8, -4]].map(([p, q]) => ({ x: x + p, y: y + q })), true); }
  g.fillStyle(0xb9c7bf).fillCircle((M(a).x + M(d).x) / 2, (M(a).y + M(d).y) / 2 + 6, 3);
  return g;
}
// 통로에 서 있는 사람. near 0이면 통로 끝, 1이면 책상 바로 앞. body: granny(쪽 찐 할머니) | man(환자복 남자)
// 흐릿한 그림으로 만들어 발치는 어둠에 묻힌다
export function figure(s, c, near, body) {
  const key = 'fig_' + body;
  if (!s.textures.exists(key)) {
    const t = s.textures.createCanvas(key, 240, 480), q = t.getContext(), X = 120;
    const shape = (col, ...p) => { q.fillStyle = col; q.beginPath(); q.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) q.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); q.fill(); }, el = (x, y, a, b, col) => { q.fillStyle = col; q.beginPath(); q.ellipse(x, y, a, b, 0, 0, 7); q.fill(); };
    q.filter = 'blur(3px)';
    if (body === 'granny') {
      shape('#8fa19c', X - 62, 440, X - 84, 280, X - 52, 190, X, 160, X + 46, 186, X + 82, 290, X + 60, 440); shape('#a9b9b3', X - 40, 440, X - 58, 300, X - 34, 200, X, 180, X + 26, 200, X + 48, 300, X + 36, 440);
      shape('#7d8f8a', X - 50, 210, X - 76, 270, X - 30, 330, X, 344, X + 30, 330, X + 40, 316, X, 318, X - 20, 300, X - 28, 220); el(X - 6, 132, 32, 38, '#b4c0ba'); el(X - 4, 112, 36, 27, '#75837f'); el(X + 18, 92, 15, 13, '#75837f');
    } else if (body === 'nurse' || body === 'coat') {
      const w = body === 'nurse' ? 46 : 52, top = body === 'nurse' ? '#a9bcb8' : '#c3cdc6'; q.fillStyle = '#6d7f7b'; q.fillRect(X - 22, 340, 17, 130); q.fillRect(X + 5, 340, 17, 130);
      shape(top, X - w, body === 'coat' ? 400 : 356, X - w + 2, 230, X - w - 2, 132, X - 30, 108, X, 104, X + 30, 108, X + w + 2, 132, X + w - 2, 230, X + w, body === 'coat' ? 400 : 356); shape('#8ea39e', X - w, 130, X - w - 22, 190, X - w - 12, 282, X - w - 4, 290, X - w + 4, 280, X - w, 200, X - 34, 142); shape('#8ea39e', X + w, 130, X + w + 20, 190, X + w + 10, 286, X + w + 3, 294, X + w - 5, 282, X + w - 2, 200, X + 34, 142);
      if (body === 'coat') { q.fillStyle = 'rgba(70,88,86,.5)'; q.fillRect(X - 2, 120, 4, 276); q.fillRect(X + 16, 170, 20, 26); } q.fillStyle = '#a8b6b0'; q.fillRect(X - 9, 88, 18, 24); el(X - 3, 64, 24, 30, '#b4c0ba'); el(X - 2, 48, 28, 22, '#43504e'); if (body === 'nurse') el(X + 24, 74, 11, 22, '#43504e');
      shape('rgba(60,74,73,.5)', X - 25, 62, X - 5, 74, X + 16, 62, X + 8, 90, X - 5, 95, X - 23, 88, X - 25, 62);
    } else {
      q.fillStyle = '#7f918c'; q.fillRect(X - 24, 330, 19, 140); q.fillRect(X + 4, 330, 19, 140);
      shape('#9fb0aa', X - 50, 372, X - 48, 230, X - 54, 128, X - 30, 106, X, 102, X + 30, 106, X + 54, 128, X + 46, 230, X + 50, 372); shape('#87998f', X - 52, 126, X - 74, 190, X - 64, 284, X - 56, 292, X - 48, 282, X - 52, 200, X - 34, 140); shape('#87998f', X + 52, 126, X + 72, 190, X + 60, 288, X + 53, 296, X + 45, 284, X + 50, 200, X + 34, 140);
      q.fillStyle = 'rgba(70,88,86,.5)'; for (let y = 140; y < 370; y += 22) q.fillRect(X - 44, y, 88, 3);   // 환자복 줄무늬
      q.fillStyle = '#a3b1ab'; q.fillRect(X - 10, 86, 20, 26); el(X - 5, 64, 24, 31, '#aebab4'); el(X - 3, 47, 27, 21, '#4d5a58');
      shape('rgba(60,74,73,.55)', X - 26, 62, X - 6, 74, X + 14, 62, X + 6, 92, X - 6, 96, X - 24, 90, X - 26, 62);   // 숙인 얼굴의 그늘
    }
    q.filter = 'none'; q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#000'); g.addColorStop(0.55, '#000'); g.addColorStop(0.95, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 240, 480); t.refresh();
  }
  const y = c.floor + 6 + (c.end - c.floor) * near * 0.8, h = c.h * (0.85 + near * 1.9);
  return s.add.image(c.x, y, key).setOrigin(0.5, 0.96).setDisplaySize(h / 2, h).setAlpha(0);
}

export function buildDesk(s, night = {}) {
  const art = hasArt('pharm'), gk = 'fig_' + (night.id || 1), g = s.add.graphics();
  if (!art) { g.fillGradientStyle(0x2c3f40, 0x2c3f40, 0x1b2829, 0x1b2829, 1).fillRect(0, 0, W, DESK_Y);
  // 타일 벽 아래쪽
  g.lineStyle(1, 0x0f1819, 0.55); for (let y = 330; y < DESK_Y; y += 42) g.lineBetween(0, y, W, y); for (let x = 0; x < W; x += 64) g.lineBetween(x, 330, x, DESK_Y);
  g.fillStyle(0x3d5553).fillRect(0, 320, W, 8); }
  // 약장 사이 통로와 거기 서 있는 사람. 그림(pharm, pharm_1…)이 있으면 그것을 쓴다
  const cover = k => { const im = s.add.image(W / 2, H / 2, k); return im.setScale(Math.max(W / im.width, H / im.height)); };
  let c, fig, open; if (art) { cover('pharm'); Object.assign(PIPE, { x: 89, mouth: 424, rest: 524 }); c = { drawer: [[765, 368], [731, 356], [731, 396], [765, 408]] }; open = ajar(s, c, true);
    fig = hasArt(gk) ? s.add.image(...({ fig_1: [583, 318], fig_2: [581, 332] }[gk] || [581, 332]), gk).setScale(1 / 3).setAlpha(0).setBlendMode('ADD') : night.body && night.body !== 'none' ? figure(s, { x: 582, floor: 392, h: 150, end: 600 }, 0.12, night.body) : s.add.image(0, 0, 'photo_none').setVisible(false); fig.full = hasArt(gk) ? 0.99 : 0.5;
    // 바구니 앞면을 한 번 더 그려, 떨어진 통이 바구니 안에 담겨 보이게
    const b = s.add.image(0, 0, 'pharm').setOrigin(0), k = b.width / W; b.setScale(1 / k).setCrop(28 * k, 541 * k, 162 * k, 64 * k).setDepth(6.5); const pl = s.add.graphics().setDepth(6.6); pl.fillStyle(0x1b2a2b, 0.92).fillRoundedRect(66, 562, 84, 28, 4); txt(s, 108, 576, '에어슈터', 17, '#c3cfc8').setOrigin(0.5).setDepth(6.7); }
  else { c = aisle(s, WIN.x, WIN.y, WIN.w, WIN.h); open = ajar(s, c); fig = figure(s, c, night.near || 0, night.body); fig.full = 0.6; }
  const f = s.add.graphics(); if (!art) { f.fillStyle(0x35494a).fillRect(WIN.x - 14, WIN.y - 14, 14, WIN.h + 14).fillRect(WIN.x + WIN.w, WIN.y - 14, 14, WIN.h + 14).fillRect(WIN.x - 14, WIN.y - 14, WIN.w + 28, 14); f.lineStyle(2, 0x0c1314).strokeRect(WIN.x, WIN.y, WIN.w, WIN.h);
  // 책상
  f.fillGradientStyle(0x4b382b, 0x4b382b, 0x2a1f18, 0x2a1f18, 1).fillRect(0, DESK_Y, W, H - DESK_Y); f.fillStyle(0x6b5240).fillRect(0, DESK_Y, W, 7); f.lineStyle(1, 0x20170f, 0.5); for (const y of [612, 641, 668, 699]) f.lineBetween(0, y, W, y + 3);
  props(s, f);
  // 에어슈터 관
  f.fillStyle(0x0c1314, 0.5).fillRect(PIPE.x - 34, 0, 82, PIPE.mouth + 6); f.fillGradientStyle(0x5d7070, 0xa9bbb7, 0x5d7070, 0xa9bbb7, 1).fillRect(PIPE.x - 38, 0, 40, PIPE.mouth); f.fillGradientStyle(0xa9bbb7, 0x465656, 0xa9bbb7, 0x465656, 1).fillRect(PIPE.x + 2, 0, 36, PIPE.mouth);
  for (const y of [46, 190, 336]) { f.fillStyle(0x3b4b4b).fillRect(PIPE.x - 44, y, 88, 16); f.fillStyle(0x8ea09c).fillRect(PIPE.x - 44, y, 88, 4); }
  f.fillStyle(0x101a1b).fillEllipse(PIPE.x, PIPE.mouth, 78, 20);
  f.fillStyle(0x2b3a3b).fillRoundedRect(PIPE.x - 56, 520, 112, 60, 8); f.fillStyle(0x182223).fillRect(PIPE.x - 48, 520, 96, 12);   // 받침 바구니
  txt(s, PIPE.x, 552, '에어슈터', 17, '#9fb1ab').setOrigin(0.5); }
  // 전화기. 에어슈터 바구니(6.5~6.7)와 통(6)보다 앞에 놓인다
  const p = s.add.container(250, art ? 556 : 528).setDepth(6.8), pg = s.add.graphics(); p.add(pg);
  pg.fillStyle(0x000000, 0.35).fillEllipse(0, 58, 160, 20); pg.fillStyle(0xb9b29c).fillPoints([[-62, 56], [-46, 2], [46, 2], [62, 56]].map(([a, b]) => ({ x: a, y: b })), true); pg.fillStyle(0x8f8874).fillRect(-62, 50, 124, 8);
  pg.fillStyle(0x57513f); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) pg.fillRoundedRect(-24 + k * 18, 14 + r * 11, 12, 7, 2);
  if (hasArt('ph_base')) { pg.clear().fillStyle(0x000000, 0.35).fillEllipse(0, 58, 160, 20); p.add(part(s, 'ph_base', -66, -4, 132, 64)); }
  const ra = part(s, 'ph_rcv', -70, -22, 140, 34), rcv = ra ? s.add.container(0, 0, [ra]) : s.add.graphics(); if (!ra) rcv.fillStyle(0xcfc8b2).fillRoundedRect(-66, -18, 132, 18, 9).fillRoundedRect(-68, -16, 36, 28, 9).fillRoundedRect(32, -16, 36, 28, 9); p.add(rcv);
  // 형광등 셋
  const lamps = (art ? [251, 641, 1019] : [250, 640, 1030]).map(x => {
    const b = s.add.graphics(); art || b.fillStyle(0x223031).fillRect(x - 130, 0, 260, 12);
    const tube = s.add.rectangle(x, art ? 15 : 17, art ? 222 : 236, art ? 11 : 9, 0xeaf7ee), glow = s.add.graphics();
    for (let i = 0; i < 6; i++) glow.fillStyle(0xcfeee0, art ? 0.007 : 0.028).fillPoints([{ x: x - 118 - i * 4, y: 20 }, { x: x + 118 + i * 4, y: 20 }, { x: x + 210 + i * 34, y: 330 + i * 38 }, { x: x - 210 - i * 34, y: 330 + i * 38 }], true);
    glow.setBlendMode(Phaser.BlendModes.ADD); return { tube, glow, on: true };
  });
  return { fig, drawer: open, phone: p, rcv, lamps };
}

// 책상 위 소품: 머그잔, 약병, 약봉투
function props(s, f) {
  f.fillStyle(0x000000, 0.3).fillEllipse(872, 684, 74, 14).fillEllipse(1010, 684, 150, 16);
  f.lineStyle(6, 0x9fb0a8).strokeCircle(902, 654, 13); f.fillGradientStyle(0xc9d3cb, 0x8fa199, 0xc9d3cb, 0x8fa199, 1).fillRect(846, 628, 52, 54); f.fillStyle(0xdde4dc).fillEllipse(872, 628, 52, 14); f.fillStyle(0x2c1c12).fillEllipse(872, 629, 44, 10); f.fillStyle(0x7f3a30).fillRect(846, 654, 52, 7);
  for (const [x, h, w, c] of [[956, 58, 34, 0x8a5524], [996, 46, 38, 0xc9c7b6], [1040, 64, 32, 0x8a5524]]) { f.fillStyle(c, 1).fillRoundedRect(x, 684 - h, w, h, 5); f.fillStyle(0xffffff, 0.16).fillRect(x + 4, 688 - h, 5, h - 10); f.fillStyle(0xe6e2d2).fillRect(x, 684 - h * 0.62, w, h * 0.36); f.fillStyle(0x47615e).fillRect(x + 5, 684 - h * 0.52, w - 10, 3).fillRect(x + 5, 684 - h * 0.4, w - 16, 3); f.fillStyle(0xdedbd0).fillRoundedRect(x + 2, 674 - h, w - 4, 13, 3); }
}

// 벽시계. set(분) 분은 22:00부터 지난 시간이 아니라 하루의 분(0~1439)
export function buildClock(s, x, y, r) {
  const g = s.add.graphics({ x, y }); g.fillStyle(0x0b1112, 0.5).fillCircle(4, 6, r + 8); const dial = part(s, 'clock', x - r - 8, y - r - 8, r * 2 + 16, r * 2 + 16); if (!dial) { g.fillStyle(0x48605e).fillCircle(0, 0, r + 7); g.fillStyle(0xe9e7da).fillCircle(0, 0, r);
  g.fillStyle(0x2a2f2e); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillCircle(Math.sin(a) * (r - 9), -Math.cos(a) * (r - 9), i % 3 ? 2 : 4); } }
  const h = s.add.rectangle(x, y, 6, r * 0.52, 0x20262a).setOrigin(0.5, 0.95), m = s.add.rectangle(x, y, 4, r * 0.8, 0x20262a).setOrigin(0.5, 0.95); s.add.circle(x, y, 5, 0x9c2f26);
  const d = txt(s, x, y + r + 26, '', 24, '#dfe7e0', { fontStyle: '700' }).setOrigin(0.5);
  let now = 0;
  const set = v => { now = v; const k = ((v % 1440) + 1440) % 1440; h.rotation = (k % 720) / 720 * Math.PI * 2; m.rotation = (k % 60) / 60 * Math.PI * 2; const f = Math.floor(k); d.setText(String(Math.floor(f / 60)).padStart(2, '0') + ':' + String(f % 60).padStart(2, '0')); };
  return { set, get: () => now };
}
export const hospital = HOSPITAL;
