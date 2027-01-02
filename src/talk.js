// 대사 창. 한 줄을 다 읽고 누르면 끝난다. scene.talk에 지금 대사가 들어 있다
import { W, H, txt } from './ui.js';
import { sfx } from './audio.js';
import { plate } from './art.js';
export function line(scene, who, s) {
  return new Promise(done => {
    const c = scene.add.container(0, 0).setDepth(50), g = scene.add.graphics(), ghost = who === '7층';
    const art = plate(scene, 'panel_talk', 16, 586, W - 32, 124, 20, 2); if (art) c.add(art); else g.fillStyle(0x060b0c, 0.94).fillRoundedRect(16, 586, W - 32, 124, 10); if (!art || ghost) g.lineStyle(2, ghost ? 0xa65a50 : 0x5d7772, 0.8).strokeRoundedRect(16, 586, W - 32, 124, 10);
    const t = txt(scene, 56, who ? 634 : 606, '', 27, who ? '#f3f1e6' : '#c8d6cf', { wordWrap: { width: W - 170, useAdvancedWrap: false }, lineSpacing: 4 });
    const nx = txt(scene, W - 56, 682, '▼', 20, '#8aa39b').setOrigin(0.5).setAlpha(0), z = scene.add.zone(0, 0, W, H).setOrigin(0).setInteractive({ useHandCursor: true });
    c.add([g, t, nx, z]); if (who) c.add(txt(scene, 56, 596, who, 22, ghost ? '#e39a8d' : '#8fd0bb', { fontStyle: '700' }));
    let n = 0; const ev = scene.time.addEvent({ delay: ghost ? 62 : 26, loop: true, callback: () => { n++; t.setText(s.slice(0, n)); if (n % 3 === 1) sfx('blip'); if (n >= s.length) full(); } });
    const full = () => { ev.remove(); n = s.length; t.setText(s); scene.tweens.add({ targets: nx, alpha: 1, duration: 450, yoyo: true, repeat: -1 }); };
    const next = () => { if (n < s.length) return full(); scene.talk = null; scene.tweens.killTweensOf(nx); c.destroy(); done(); };
    z.on('pointerdown', (p, a, b, e) => { e?.stopPropagation?.(); next(); }); scene.talk = { who, s, next, t, box: c };
  });
}
export async function say(scene, lines) { for (const [who, s] of lines) await line(scene, who, s); }
