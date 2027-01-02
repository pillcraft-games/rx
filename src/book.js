// 조사 수첩: 밤마다 한 장(찾은 단서) + 이어지는 사람들
import { W, H, HAND, txt, button, fitIn } from './ui.js';
import { save } from './store.js';
import { sfx } from './audio.js';
import { plate } from './art.js';
import { NIGHTS, pageName } from '../data/nights.js';
import { LINKS } from '../data/story.js';
export const clueCount = n => { const L = (NIGHTS[n - 1].CLUES || []).filter(c => !c.extra); return [L.filter(c => save.clues.includes(c.id)).length, L.length]; };
export function openBook(s, page = 1) {
  if (s.book) return;
  const c = s.book = s.add.container(0, 0).setDepth(100), last = Math.min(NIGHTS.filter(n => n.EVE).length, save.cleared + 1) + 1; page = Math.max(1, Math.min(page, last)); let body = null;
  const g = s.add.graphics(), z = s.add.zone(0, 0, W, H).setOrigin(0).setInteractive(); z.on('pointerdown', (p, a, b, e) => e?.stopPropagation?.());
  g.fillStyle(0x020506, 0.82).fillRect(0, 0, W, H); const art = plate(s, 'book', 150, 26, 980, 594, 50, 1.2), ln = s.add.graphics(); if (!art) { g.fillStyle(0x3a2a20).fillRoundedRect(150, 26, 980, 594, 10); g.fillStyle(0xe6dcc0).fillRect(166, 40, 948, 566); } ln.lineStyle(1, 0xc2b48a, 0.55); if (art) ln.lineBetween(200, 112, 1080, 112); else for (let y = 128; y < 600; y += 40) ln.lineBetween(190, y, 1090, y);   // 그림 수첩에는 글자와 겹치지 않게 제목 아래 한 줄만
  c.add([z, g, ...(art ? [art] : []), ln]); const INK = '#26313a';
  const draw = () => {
    body?.destroy(); body = s.add.container(0, 0); c.add(body); const T = (x, y, t, z, col = INK, o = {}) => { const e = txt(s, x, y, t, z, col, o); body.add(e); return e; };
    if (page < last) {
      const N = NIGHTS[page - 1], [a, b] = clueCount(page);
      T(200, 60, pageName(page), 34, INK, { fontStyle: '700' }); T(1080, 68, `단서 ${a}/${b}`, 26, '#8f2b22', { fontStyle: '700' }).setOrigin(1, 0);
      if (N.EVE) {   // 저녁 조사가 있는 밤: 단서 두 줄, 아래에 찾은 거짓말
        N.CLUES.forEach((q, i) => { const has = save.clues.includes(q.id), x = 204 + (i % 2) * 450, many = N.CLUES.length > 10, y = many ? 122 + Math.floor(i / 2) * 56 : 128 + Math.floor(i / 2) * 68; T(x, y, has ? q.title : q.extra ? '' : '아직 찾지 못한 단서', 22, has ? INK : '#a2957a', { fontStyle: '700' }); if (has) fitIn(T(x, y + (many ? 24 : 28), q.short, many ? 25 : 27, '#27396b', { fontFamily: HAND }), 430); });
        N.EVE.pairs.forEach((p, i) => { const on = save.pairs.includes(N.EVE.room + '-' + i); T(204, N.EVE.pairs.length > 3 ? 464 + i * 34 : 480 + i * 40, on ? '거짓말: ' + p.title : '아직 찾지 못한 거짓말', 24, on ? '#8f2b22' : '#a2957a', { fontStyle: '700' }); });
        if (N.EVE.night.unknown && save.solved.includes(page)) T(1080, 100, '남은 의문: ' + N.EVE.night.unknown, 20, '#27396b', { fontStyle: '700' }).setOrigin(1, 0);
      } else N.CLUES.forEach((q, i) => { const has = save.clues.includes(q.id), y = 134 + i * 92; T(204, y, has ? q.title : q.extra ? '' : '아직 찾지 못한 단서', 25, has ? INK : '#a2957a', { fontStyle: '700' }); if (has) fitIn(T(204, y + 34, q.text, 32, '#27396b', { fontFamily: HAND }), 870); });
    } else {
      T(200, 60, '살아 있는 사람들', 34, INK, { fontStyle: '700' });
      LINKS.forEach((q, i) => {
        const F = save.fate[q.id] || {}, n = [6, 5, 4, 3, 2, 1].find(k => F[k] !== undefined && q.nights[k]), y = 134 + i * 116, know = q.tie && [q.known].flat().some(k => save.clues.includes(k));
        T(204, y, n ? q.name : '아직 만나지 못한 사람', 27, n ? INK : '#a2957a', { fontStyle: '700' }); if (!n) return;
        T(330, y + 3, q.who, 22, '#5b5a4c'); T(204, y + 36, know ? q.tie : '7층과 어떤 사이인지 아직 모른다', 23, know ? '#8f2b22' : '#8a7f66'); fitIn(T(204, y + 66, q.nights[n][F[n] ? 0 : 1], 32, '#27396b', { fontFamily: HAND }), 870);
      });
    }
    prev.enable(page > 1); next.enable(page < last);
  };
  const turn = d => { page = Math.max(1, Math.min(last, page + d)); sfx('paper'); draw(); };
  const prev = button(s, 330, 664, 160, 58, '앞 장', () => turn(-1), { size: 23 }), next = button(s, 510, 664, 160, 58, '다음 장', () => turn(1), { size: 23 });
  c.add([prev, next, button(s, 950, 664, 200, 58, '덮는다', c.shut = () => { c.destroy(); s.book = null; }, { size: 24, fill: 0x5a2a25 })]);
  sfx('paper'); draw();
}
