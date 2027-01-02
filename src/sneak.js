// 잠입(여섯째 저녁): 주인이 돌아온다. 만진 물건을 눌러 모두 제자리에 두고 나간다. 돌아오는 값: 'safe' / 'caught'
import { W, txt, button } from './ui.js';
import { sfx } from './audio.js';
import { opt } from './store.js';
export function rush(s, { items, restore }) {
  return new Promise(done => {
    const c = s.sneaking = s.add.container(0, 0).setDepth(36), all = 14 * (opt.easy ? 1.8 : 1), left = [...items], g = s.add.graphics(), red = s.add.rectangle(0, 0, W, 720, 0x7a1510, 0).setOrigin(0), h = txt(s, W / 2, 132, '구두 소리가 다가온다. 만진 물건을 제자리에 두자.', 30, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5); h.setShadow(0, 2, '#000', 8); let t = 0, n = 0, beat = 0;
    c.add([red, g, h]); sfx('steps', 0.4); const out = button(s, W / 2, 610, 300, 74, '밖으로 나간다', () => end('safe'), { size: 28, fill: 0x2f6a58 }).setVisible(false); c.add(out);
    const zs = left.map(d => { const z = s.add.zone(d.x, d.y, d.w + 16, d.h + 16).setInteractive({ useHandCursor: true }); z.on('pointerdown', (p, a, b, e) => { e?.stopPropagation?.(); fix(d); }); c.add(z); return z; });
    function fix(d) { const i = left.indexOf(d); if (i < 0) return; left.splice(i, 1); sfx('paper'); restore(d); if (!left.length) { h.setText('모두 제자리에 두었다. 지금 나가자.'); out.setVisible(true); } }
    const end = r => { s.events.off('update', tick); s.events.off('shutdown', off); zs.forEach(z => z.disableInteractive()); c.destroy(); s.sneaking = null; done(r); }, off = () => s.events.off('update', tick);
    if (!left.length) { h.setText('구두 소리가 다가온다. 지금 나가자.'); out.setVisible(true); }
    function tick(_, ms) {
      const dt = Math.min(ms, 100) / 1000 * s.time.timeScale; t += dt; beat -= dt; const k = Math.min(1, t / all); if (beat < 0) { beat = 0.95 - k * 0.45; sfx('heart', 0.5 + k * 0.5); } if (t > n * 2.4 + 2) { n++; sfx('steps', 0.3 + k * 0.6); }
      g.clear().fillStyle(0x0b1213, 0.85).fillRoundedRect(W / 2 - 240, 166, 480, 14, 7).fillStyle(0xe0a45a).fillRoundedRect(W / 2 - 240, 166, Math.max(8, 480 * (1 - k)), 14, 7); g.lineStyle(4, 0xffd76a, 0.65 + 0.35 * Math.sin(t * 7)); for (const d of left) g.strokeRoundedRect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h, 6); red.setFillStyle(0x7a1510, k * 0.25); if (k >= 1) end('caught');
    }
    s.events.on('update', tick); s.events.once('shutdown', off); Object.assign(c, { left, fix, end });
  });
}
