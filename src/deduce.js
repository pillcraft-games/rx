// 수첩(저녁): 단서 두 개를 맞대어 거짓말을 찾고, 다 찾으면 그날 밤의 순서를 맞춘다. 끌어다 놓거나, 하나씩 차례로 눌러도 된다. 수첩을 보는 동안 시계는 멈춘다
import { W, H, HAND, txt, button, fitIn } from './ui.js';
import { say } from './talk.js';
import { sfx } from './audio.js';
import { plate } from './art.js';
// 맞댄 단서끼리 같은 색. [띠, 종이, 제목]. 한 단서가 두 거짓말에 쓰이면 종이를 나누어 두 색을 모두 칠한다. 빨강은 고른 카드의 테두리라 쓰지 않는다
const TINT = [[0x3b8580, 0xc9e0d6, '#1f5a56'], [0xc98a1f, 0xf5dca4, '#80540a'], [0x7d5a94, 0xdccfe2, '#583a6d'], [0x44709f, 0xc8d8e6, '#28507a']];
export function openDeduce(s, { E, CLUES, st, change, solved }) {
  if (s.book) return;
  const fits = (p, a, b) => [[p.a, p.b], ...(p.also || [])].some(([x, y]) => x === a && y === b || x === b && y === a), many = CLUES.length > 10, CY = many ? 91 : 108, CH = many ? 81 : 96, four = E.pairs.length > 3, PY = four ? 138 : 180;
  const c = s.book = s.add.container(0, 0).setDepth(44), INK = '#26313a', all = () => st.pairs.length === E.pairs.length, used = i => st.by?.[i] || [E.pairs[i].a, E.pairs[i].b], twice = E.pairs.some((p, i) => E.pairs.some((q, k) => k > i && [q.a, q.b].some(v => v === p.a || v === p.b))); let page = all() ? 1 : 0, body = null, items = [], drops = [], sel = null, drag = null, busy = false;
  const g = s.add.graphics(), z = s.add.zone(0, 0, W, H).setOrigin(0).setInteractive(); g.fillStyle(0x020506, 0.97).fillRect(0, 0, W, H); const art = plate(s, 'book', 22, 14, 1236, 632, 50, 1.2); if (!art) { g.fillStyle(0x3a2a20).fillRoundedRect(22, 14, 1236, 632, 10); g.fillStyle(0xe6dcc0).fillRect(36, 26, 1208, 608); } c.add(art ? [z, g, art] : [z, g]);
  const tabs = [button(s, 150, 682, 220, 56, '단서 맞대기', () => flip(0), { size: 22 }), button(s, 386, 682, 220, 56, '그날 밤 맞추기', () => flip(1), { size: 22 })], shut = button(s, 1130, 682, 220, 56, '덮는다', c.shut = () => busy || close(), { size: 24, fill: 0x5a2a25 }); c.add([...tabs, shut]);
  const close = () => { s.input.off('pointermove', mv); s.input.off('pointerup', up); c.destroy(); s.book = null; }, flip = p => { if (busy || (p && !all())) return; page = p; sel = null; sfx('paper'); draw(); };
  const card = (x, y, w, h, id, a, b, tint = []) => { const n = tint.length, L = n ? 22 : 14, IN = n > 1 ? 44 : L + 14; const o = s.add.container(x, y), q = s.add.graphics(), pic = plate(s, 'paper_clue', 0, 0, w, h, 10, 2), paint = m => { q.clear(); if (!pic) q.fillStyle(0x000000, 0.22).fillRect(4, 5, w, h).fillStyle(0xf6efd9).fillRect(0, 0, w, h); tint.forEach((k, i) => q.fillStyle(TINT[k][1], pic ? 0.78 : 1).fillRect(w * i / n, 0, w / n, h).fillStyle(TINT[k][0]).fillRect(i ? w - 10 : 0, 0, 10, h)); q.lineStyle(m ? 4 : 1.5, m ? 0xb23226 : 0xb7a980).strokeRect(0, 0, w, h); }; paint(); if (pic) o.add([s.add.graphics().fillStyle(0x000000, 0.22).fillRect(4, 5, w, h), pic]); o.add([q, fitIn(txt(s, L, b ? (h < 90 ? 5 : 8) : h / 2, a, 23, INK, { fontStyle: '700' }).setOrigin(0, b ? 0 : 0.5), w - IN)]); if (b) o.add(fitIn(txt(s, L, h < 90 ? 41 : 46, b, 21, '#4a4a40'), w - IN)); Object.assign(o, { id, w, h, hx: x, hy: y, paint }); items.push(o); body.add(o); return o; };
  function draw() {
    body?.destroy(); body = s.add.container(0, 0); c.add(body); items = []; drops = []; const T = (x, y, t, n, col = INK, o = {}) => { const e = txt(s, x, y, t, n, col, o); body.add(e); return e; };
    tabs[0].enable(page !== 0); tabs[1].enable(all() && page !== 1);
    if (!page) {
      T(56, 34, '서로 어긋나는 단서 두 개를 맞대 본다', 27, INK, { fontStyle: '700' }); const q = s.add.graphics(); body.add(q);
      CLUES.forEach((k, i) => { const x = 56 + (i % 2) * 404, y = 82 + Math.floor(i / 2) * CY; if (st.clues.includes(k.id)) card(x, y, 392, CH, k.id, k.title, k.short, st.pairs.filter(i => used(i).includes(k.id))); else { q.lineStyle(2, 0xb7a980, 0.7).strokeRect(x, y, 392, CH); T(x + 196, y + CH / 2, '아직 찾지 못한 단서', 20, '#a2957a').setOrigin(0.5); } });
      if (twice && st.pairs.length && !all()) T(852, 42, '맞댄 단서도 다시 쓸 수 있다', 19, '#6d6650').setOrigin(1, 0);
      T(880, 34, `찾은 거짓말 ${st.pairs.length}/${E.pairs.length}`, 25, '#8f2b22', { fontStyle: '700' });
      E.pairs.forEach((p, i) => { const y = 82 + i * PY, on = st.pairs.includes(i); q.fillStyle(on ? TINT[i][1] : 0xd9cda9, on ? 1 : 0.5).fillRect(880, y, 344, PY - 12); if (on) { q.fillStyle(TINT[i][0]).fillRect(880, y, 10, PY - 12); T(902, y + 8, p.title, four ? 21 : 23, TINT[i][2], { fontStyle: '700', wordWrap: { width: 314 } }); T(902, y + (four ? 42 : 48), p.text, 19, INK, { wordWrap: { width: 314 }, lineSpacing: 3 }); } else T(1052, y + (PY - 12) / 2, '?', 54, '#b7a980').setOrigin(0.5); });
    } else {
      T(56, 34, '그날 밤, 누가 무엇을 했나', 27, INK, { fontStyle: '700' }); T(56, 72, '카드를 알맞은 시각에 놓는다. 쓰지 않는 카드도 있다.', 20, '#6d6650'); const q = s.add.graphics(); body.add(q);
      E.night.slots.forEach(([t], i) => { const y = 116 + i * 102; T(60, y + 40, t, 36, '#8f2b22', { fontStyle: '700' }).setOrigin(0, 0.5); q.lineStyle(2, 0xb7a980).strokeRect(170, y, 480, 80); q.fillStyle(0xd9cda9, 0.45).fillRect(170, y, 480, 80); if (i < 4) q.fillStyle(0xb7a980).fillRect(100, y + 66, 3, 48); drops.push({ i, x: 170, y, w: 480, h: 80 }); });
      let k = 0; for (const [id, name] of E.night.cards) { const at = Object.keys(st.placed).find(i => st.placed[i] === id), y = 116 + k++ * 66; at !== undefined ? card(172, 118 + at * 102, 476, 76, id, name) : card(720, y, 500, 58, id, name); }
      body.add(button(s, 970, 612 - 6, 260, 46, '맞춰 본다', check, { size: 22, fill: 0x8f2b22 }).enable(Object.keys(st.placed).length === E.night.slots.length));
    }
  }
  const hit = (p, L, not) => L.filter(o => o !== not && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h).pop(), mark = o => { sel?.active && sel.paint(); sel = o; o?.paint(true); };
  z.on('pointerdown', (p, a, b, e) => { e?.stopPropagation?.(); if (busy) return; const o = hit(p, items); if (!o) { if (sel && page) { const d = hit(p, drops); if (d) return put(d.i, sel.id); } return mark(null); } drag = { o, dx: p.x - o.x, dy: p.y - o.y, x: p.x, y: p.y, moved: false }; body.bringToTop(o); });
  const mv = p => { if (!drag || !p.isDown) return; if (!drag.moved && Math.hypot(p.x - drag.x, p.y - drag.y) < 10) return; if (!drag.moved) { drag.moved = true; sfx('tick'); } drag.o.setPosition(p.x - drag.dx, p.y - drag.dy).setAlpha(0.9); if (!page) for (const o of items) if (o !== drag.o) o.paint(o === hit(p, items, drag.o)); };
  const up = p => {
    if (!drag) return; const { o, moved } = drag; drag = null; if (!moved) { if (!page && sel && sel !== o) { const a = sel.id; mark(null); return join(a, o.id); } if (page && sel && sel !== o && Object.values(st.placed).includes(o.id)) { const i = Object.keys(st.placed).find(k => st.placed[k] === o.id); return put(+i, sel.id); } return mark(sel === o ? null : o); }
    if (!page) { const t = hit(p, items, o); o.setPosition(o.hx, o.hy).setAlpha(1); items.forEach(q => q.paint()); if (t) join(o.id, t.id); return; }
    const d = hit(p, drops); if (d) return put(d.i, o.id); for (const k of Object.keys(st.placed)) if (st.placed[k] === o.id) delete st.placed[k]; change(); draw();
  };
  s.input.on('pointermove', mv); s.input.on('pointerup', up);
  const talk = async L => { busy = true; await say(s, L); busy = false; };
  async function join(a, b) {
    if (busy) return; const i = E.pairs.findIndex((p, k) => fits(p, a, b) && !st.pairs.includes(k)) ?? -1, old = E.pairs.some((p, k) => fits(p, a, b) && st.pairs.includes(k));
    if (i < 0 && old) return void talk([['', '이미 맞대 본 단서들이다.']]);
    if (i < 0) { sfx('locked'); st.tries++; const left = E.pairs.findIndex((p, k) => !st.pairs.includes(k)); await talk(st.tries % 3 === 0 && left >= 0 ? [['', '이 둘은 어긋나지 않는다.'], ['', E.hints[left]]] : [['', '이 둘은 어긋나지 않는다.']]); return; }
    busy = true; st.pairs.push(i); (st.by ||= {})[i] = [a, b]; st.tries = 0; sfx('stamp'); change(i); draw(); await s.wait(500); await talk([['', E.pairs[i].text], ['', E.pairs[i].title + '.'], ...(all() ? [['', '이제 그날 밤에 무슨 일이 있었는지 맞춰 볼 수 있다.']] : [])]); if (all()) flip(1);
  }
  function put(i, id) { for (const k of Object.keys(st.placed)) if (st.placed[k] === id) delete st.placed[k]; st.placed[i] = id; sel = null; sfx('paper'); change(); draw(); }
  async function check() {
    if (busy) return; const bad = E.night.slots.filter(([, id], i) => st.placed[i] !== id).length;
    if (!bad) { sfx('stamp'); busy = true; await s.wait(700); close(); solved(); return; }
    sfx('locked'); st.wrongs = (st.wrongs || 0) + 1; await talk([['', `${['', '한', '두', '세', '네', '다섯'][bad]} 칸이 맞지 않는다.`], ...(st.wrongs % 3 === 0 ? [['', E.night.hint]] : [])]);
  }
  Object.assign(c, { join, put, check, flip, close, idle: () => !busy }); sfx('paper'); draw();
}
