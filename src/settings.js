// 설정 창: 효과음·음악 크기, 화면 밝기, (근무 중이면) 타이틀로
import { W, H, txt, button } from './ui.js';
import { opt, keepOpt } from './store.js';
import { setVolume, sfx } from './audio.js';
import { setMusic } from './music.js';
const BRIGHT = [0.8, 0.9, 1, 1.2, 1.45, 1.75];
export function applyOpt(game) { setVolume(opt.vol / 10); setMusic(opt.mus / 10); const b = BRIGHT[opt.bright] ?? 1; game.canvas.style.filter = b === 1 ? '' : `brightness(${b})`; }
export function openSettings(s, onTitle) {
  if (s.setBox) return;
  const c = s.setBox = s.add.container(0, 0).setDepth(100), g = s.add.graphics(), h = onTitle ? 574 : 504, y0 = H / 2 - h / 2;
  g.fillStyle(0x020506, 0.72).fillRect(0, 0, W, H); g.fillStyle(0x15211f, 1).fillRoundedRect(W / 2 - 300, y0, 600, h, 12); g.lineStyle(2, 0x5d7772, 0.8).strokeRoundedRect(W / 2 - 300, y0, 600, h, 12);
  const z = s.add.zone(0, 0, W, H).setOrigin(0).setInteractive(); z.on('pointerdown', (p, a, b, e) => e?.stopPropagation?.());
  c.add([z, g, txt(s, W / 2, y0 + 44, '설정', 32, '#eef1e8', { fontStyle: '700' }).setOrigin(0.5)]);
  const line = (y, name, max, key, show) => {
    const v = txt(s, W / 2 + 118, y, '', 28, '#eef1e8', { fontStyle: '700' }).setOrigin(0.5), put = d => { opt[key] = Math.max(0, Math.min(max, opt[key] + d)); keepOpt(); applyOpt(s.game); v.setText(show(opt[key])); };
    v.setText(show(opt[key]));
    c.add([txt(s, W / 2 - 256, y, name, 26, '#c8d6cf').setOrigin(0, 0.5), v, button(s, W / 2 + 40, y, 64, 56, '−', () => put(-1), { size: 32 }), button(s, W / 2 + 206, y, 64, 56, '+', () => { put(1); sfx('blip'); }, { size: 32 })]);
  };
  line(y0 + 116, '효과음 크기', 10, 'vol', v => v ? String(v) : '끔'); line(y0 + 188, '음악 크기', 10, 'mus', v => v ? String(v) : '끔'); line(y0 + 260, '화면 밝기', BRIGHT.length - 1, 'bright', v => String(v + 1));
  const ez = button(s, W / 2 + 123, y0 + 332, 230, 56, '', () => { opt.easy = !opt.easy; keepOpt(); show(); }, { size: 22 }), show = () => ez.list[1].setText(opt.easy ? '느슨하게' : '보통'); show(); c.add([txt(s, W / 2 - 256, y0 + 332, '경비원 순찰', 26, '#c8d6cf').setOrigin(0, 0.5), ez]);
  const close = c.shut = () => { c.destroy(); s.setBox = null; };
  c.add(button(s, W / 2, y0 + 424, 300, 62, '닫기', close));
  if (onTitle) c.add(button(s, W / 2, y0 + 508, 300, 56, '타이틀로', () => { close(); onTitle(); }, { size: 22, fill: 0x5a2a25 }));
}
