// 발자취(다섯째 저녁): 불빛을 발자국 위에 잠깐 머물게 하면 다음 발자국이 드러난다. 가까울수록 심장 소리가 빨라진다
// 시작 발자국은 불빛 없이도 깜빡이고, 다음 발자국은 늘 희미하게 보인다. 4초쯤 헤매면 다음 발자국이 깜빡여 알려 준다
import { sfx } from './audio.js';
import { txt } from './ui.js';
const GLOW = 0xbfe6d8;
// from 지난번에 따라간 데까지, step(i) 한 걸음마다, done 끝까지 따라갔을 때
export function makeTrail(s, pts, { from = 0, step, done }) {
  const g = s.add.graphics().setDepth(22), T = { i: Math.min(from, pts.length - 1), hold: 0, beat: 1, idle: 0, t: 0, g, pts, over: false, tag: null };
  const foot = (k, a) => { const [x, y] = pts[k], [u, v] = pts[k + 1] || [x * 2 - pts[k - 1][0], y * 2 - pts[k - 1][1]], r = Math.atan2(v - y, u - x), cs = Math.cos(r), sn = Math.sin(r), side = k % 2 ? 11 : -11, P = (p, q) => ({ x: x + p * cs - q * sn, y: y + (p * sn + q * cs) * 0.7 }); g.fillStyle(GLOW, a); for (const [p, w, h] of [[8, 34, 17], [-18, 16, 14]]) g.fillPoints(Array.from({ length: 14 }, (_, n) => { const t = n / 14 * Math.PI * 2; return P(p + Math.cos(t) * w / 2, side + Math.sin(t) * h / 2); }), true); };
  const all = a => { g.clear(); for (let k = 0; k < pts.length; k++) foot(k, a); };
  const ring = (k, v) => g.lineStyle(3, GLOW, 0.75 * (1 - v)).strokeEllipse(pts[k][0], pts[k][1], 70 + v * 50, (70 + v * 50) * 0.5);
  const start = T.i; T.tag = txt(s, pts[start][0], pts[start][1] - 46, start ? '여기서 이어서' : '여기서부터', 22, '#dff5ea', { fontStyle: '700' }).setOrigin(0.5).setDepth(22).setShadow(0, 2, '#000', 6);
  T.near = (x, y) => !T.over && Math.hypot(x - pts[T.i][0], y - pts[T.i][1]) < 60;
  T.tick = (dt, x, y) => {
    if (T.over) return; const [px, py] = pts[T.i], d = Math.hypot(x - px, y - py), first = T.i === start, lost = T.idle > 4; T.t += dt; T.idle = d < 62 ? 0 : T.idle + dt; g.clear(); for (let k = 0; k < T.i; k++) foot(k, 0.5);
    const wave = 0.5 + 0.5 * Math.sin(T.t * 3.4), base = first || lost ? 0.28 + 0.3 * wave : 0.16; foot(T.i, Math.min(1, Math.max(base, d < 190 ? 0.16 + 0.5 * (1 - d / 190) : 0) + T.hold)); if (first || lost) ring(T.i, T.t * 0.7 % 1);
    T.beat -= dt; if (T.beat < 0) { T.beat = Math.min(2.2, 0.55 + d / 420); sfx('heart', d < 420 ? 0.42 : 0.2); }
    T.hold = d < 62 ? T.hold + dt : Math.max(0, T.hold - dt * 2); if (T.hold < 0.4) return; T.hold = 0; T.idle = 0; T.i++; T.tag?.destroy(); T.tag = null; sfx('scrape', 0.8); if (T.i < pts.length) return step?.(T.i);
    T.over = true; const q = { v: 1 }; all(1); T.glow = s.tweens.add({ targets: q, v: 0.45, duration: 2600, ease: 'Sine.in', onUpdate: () => all(q.v) }); done();
  };
  T.show = () => { T.over = true; T.tag?.destroy(); T.tag = null; all(0.34); }; T.destroy = () => { T.over = true; T.glow?.remove(); T.tag?.destroy(); g.destroy(); }; return T;
}
