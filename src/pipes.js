// 관 잇기(셋째 저녁): 조각을 눌러 돌려서 왼쪽 관과 오른쪽 기록기를 잇는다. 작은 판으로 한 번 해 보고, 큰 판을 푼다
import { W, H, txt, button } from './ui.js';
import { sfx } from './audio.js';
import { hasArt } from './art.js';
const SIDE = { I: [0, 2], L: [0, 1] }, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // 0 위, 1 오른쪽, 2 아래, 3 왼쪽
// path: [칸 x, 칸 y, 모양, 맞는 방향(L만)]. 나머지 칸은 상관없는 조각
export const BOARDS = [
  { cols: 4, rows: 2, from: 0, to: 1, name: '연습: 508호와 기록기를 잇는다', path: [[0, 0, 'I', 1], [1, 0, 'L', 2], [1, 1, 'L', 0], [2, 1, 'I', 1], [3, 1, 'I', 1]] },
  { cols: 6, rows: 4, from: 3, to: 0, name: '706호와 기록기를 잇는다', path: [[0, 3, 'L', 3], [0, 2, 'L', 1], [1, 2, 'I', 1], [2, 2, 'L', 2], [2, 3, 'L', 0], [3, 3, 'L', 3], [3, 2, 'I', 0], [3, 1, 'L', 1], [4, 1, 'L', 3], [4, 0, 'L', 1], [5, 0, 'I', 1]] },
];
const open = t => SIDE[t.k].map(d => (d + t.r) % 4);
export function fresh(B) {
  const T = []; for (let y = 0; y < B.rows; y++) for (let x = 0; x < B.cols; x++) { const p = B.path.find(q => q[0] === x && q[1] === y); T.push(p ? { x, y, k: p[2], good: p[3], r: (p[3] + (p[2] === 'I' ? 1 : 1 + (x + y) % 3)) % 4 } : { x, y, k: (x * 3 + y) % 3 ? 'L' : 'I', r: (x + y * 2) % 4 }); }
  return T;
}
// 왼쪽 입구에서 이어진 칸들. 오른쪽 끝까지 이어졌으면 done
export function flow(B, T) {
  const at = (x, y) => T.find(t => t.x === x && t.y === y), wet = new Set(), Q = []; const a = at(0, B.from); let done = false; if (open(a).includes(3)) { Q.push(a); wet.add(a); }
  while (Q.length) { const t = Q.pop(); for (const d of open(t)) { const x = t.x + D[d][0], y = t.y + D[d][1]; if (x === B.cols && y === B.to) done = true; const n = at(x, y); if (n && !wet.has(n) && open(n).includes((d + 2) % 4)) { wet.add(n); Q.push(n); } } }
  return { wet, done };
}
export async function openPipes(s) { for (const B of BOARDS) if (!await board(s, B)) return false; return true; }
function board(s, B) {
  return new Promise(end => {
    const c = s.pipe = s.add.container(0, 0).setDepth(42), g = s.add.graphics(), z = s.add.zone(0, 0, W, H).setOrigin(0).setInteractive(), S = B.cols > 4 ? 106 : 130, x0 = W / 2 - B.cols * S / 2, y0 = 336 - B.rows * S / 2, T = fresh(B), q = s.add.graphics(); let turns = 0, over = false, tip = null;
    g.fillStyle(0x030607, 0.96).fillRect(0, 0, W, H).fillStyle(0x27363a).fillRoundedRect(x0 - 150, y0 - 28, B.cols * S + 300, B.rows * S + 56, 14).lineStyle(3, 0x5d7772, 0.8).strokeRoundedRect(x0 - 150, y0 - 28, B.cols * S + 300, B.rows * S + 56, 14);
    c.add([z, g, q, txt(s, W / 2, 52, B.name, 28, '#f3f1e6', { fontStyle: '700' }).setOrigin(0.5), txt(s, W / 2, 604, '관 조각을 누르면 돌아간다', 20, '#a9b8b1').setOrigin(0.5)]);
    c.add([txt(s, x0 - 78, y0 + (B.from + 0.5) * S - 44, B.cols > 4 ? '706호' : '508호', 22, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5), txt(s, x0 + B.cols * S + 78, y0 + (B.to + 0.5) * S - 50, '기록기', 22, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5)]);
    const art = hasArt('pipe_I') && hasArt('pipe_L'), pics = art ? T.map(t => { const im = s.add.image(x0 + (t.x + 0.5) * S, y0 + (t.y + 0.5) * S, 'pipe_' + t.k); c.addAt(im, c.getIndex(q)); if (t.k === 'I') return im.setDisplaySize(46, S); const u = S / 2 + 23; return im.setOrigin(23 / u, 1 - 23 / u).setDisplaySize(u, u); }) : []; if (art) { const b = s.add.graphics(); for (const t of T) b.fillStyle(0x17221f).fillRect(x0 + t.x * S + 2, y0 + t.y * S + 2, S - 4, S - 4); c.addAt(b, c.getIndex(pics[0])); }
    const pipe = (x, y, d, col, w) => { const m = S / 2; q.lineStyle(w, col).lineBetween(x + m, y + m, x + m + D[d][0] * m, y + m + D[d][1] * m); };
    const draw = () => {
      q.clear(); const { wet, done } = flow(B, T);
      for (const [x, y, on] of [[x0 - 70, y0 + (B.from + 0.5) * S, true], [x0 + B.cols * S, y0 + (B.to + 0.5) * S, done]]) { q.fillStyle(0x566a6c).fillRect(x, y - 21, 70, 42).fillStyle(on ? 0xf0c46a : 0x1a2628).fillRect(x, y - 10, 70, 20); }
      for (const t of T) { const x = x0 + t.x * S, y = y0 + t.y * S, on = wet.has(t); if (art) { pics[T.indexOf(t)].setAngle(t.r * 90); if (tip === t) q.lineStyle(4, 0xf3e7b8, 0.9).strokeRect(x + 4, y + 4, S - 8, S - 8); } else q.fillStyle(tip === t ? 0x5a5230 : 0x17221f).fillRect(x + 2, y + 2, S - 4, S - 4); for (const [col, w] of art ? [[on ? 0xf0c46a : 0x1a2628, 14]] : [[0x6d8482, 42], [on ? 0xf0c46a : 0x1a2628, 20]]) { for (const d of open(t)) pipe(x, y, d, col, w); q.fillStyle(col).fillCircle(x + S / 2, y + S / 2, w / 2); } }
      return done;
    };
    const quit = v => { c.destroy(); s.pipe = null; end(v); };
    const turn = t => { if (over || !t) return; t.r = (t.r + 1) % 4; turns++; tip = turns % 26 === 0 ? T.find(q => q.good !== undefined && !(q.k === 'I' ? (q.r - q.good) % 2 === 0 : q.r === q.good)) || null : null; sfx('tick'); if (draw()) { over = true; sfx('up'); s.time.delayedCall(1300, () => quit(true)); } };
    z.on('pointerdown', (p, a, b, e) => { e?.stopPropagation?.(); const x = Math.floor((p.x - x0) / S), y = Math.floor((p.y - y0) / S); turn(T.find(t => t.x === x && t.y === y)); });
    c.add(button(s, W / 2, 664, 240, 58, '그만둔다', c.shut = () => over || quit(false), { size: 23, fill: 0x5a2a25 }));
    c.solve = () => { for (const t of T) if (t.good !== undefined) while (!over && !(t.k === 'I' ? (t.r - t.good) % 2 === 0 : t.r === t.good)) turn(t); }; c.T = T; c.box = [x0, y0, S]; draw();
  });
}
