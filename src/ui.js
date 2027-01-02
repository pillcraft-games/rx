// 글자·버튼 (약국 타이쿤 src/ui.js를 어두운 화면에 맞게 고친 것)
import { sfx } from './audio.js';
import { plate } from './art.js';
// 버튼 색마다 쓰는 판 그림과, 그 위에 덮는 어둠
const PLATE = { 0x2d4a4c: ['btn_teal', 0], 0x3f4a4a: ['btn_teal', 0.2], 0x4a4236: ['btn_teal', 0.45], 0x8f2b22: ['btn_red', 0], 0x5a2a25: ['btn_red', 0.38], 0x2f6a58: ['btn_green', 0], 0x3f4a63: ['btn_navy', 0] };
export const W = 1280, H = 720;
// 글꼴: 본문은 명조(이름·번호를 맞춰 보는 게임이라 작은 글자도 또렷한 것), 큰 제목은 옛 인쇄물 같은 송명, 손글씨는 펜. 바꾸면 index.html 주소와 tools/app/fonts.mjs, main.js의 미리 받기도 같이
export const BODY = '"Noto Serif KR",serif', HAND = '"Nanum Pen Script","Noto Serif KR",cursive', SERIF = '"Song Myung","Noto Serif KR",serif';
export function txt(s, x, y, str, size = 22, color = '#e8ece6', o = {}) {
  if (!o.fontFamily) { if (o.fontStyle === '700' && size >= 30) o = { ...o, fontFamily: SERIF, fontStyle: '' }; else { size *= 0.95; o = { fontStyle: '500', ...o }; } }   // 명조는 조금 넓어서 0.95배로 예전 글꼴과 폭을 맞춘다. 송명은 굵기가 하나뿐
  return s.add.text(x, y, str, { fontFamily: BODY, fontSize: size + 'px', color, padding: { top: 4, bottom: 4 }, ...o }).setResolution(2);
}
export function fitIn(t, mw) { t.setScale(1); if (t.width > mw) t.setScale(mw / t.width); return t; }
export function button(s, x, y, w, h, label, cb, o = {}) {
  const c = s.add.container(x, y), g = s.add.graphics(), fill = o.fill ?? 0x2d4a4c;
  let on = true;
  const [pk, shade] = PLATE[fill] || [], art = pk && plate(s, pk, -w / 2, -h / 2, w, h);
  const paint = up => { g.clear(); if (art) { if (shade) g.fillStyle(0x060b0c, shade).fillRoundedRect(-w / 2, -h / 2, w, h, 8); if (up) g.lineStyle(2, 0xffffff, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, 8); return; } g.fillStyle(0x000000, 0.35).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 8); g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 8); g.lineStyle(2, up ? 0xffffff : 0xb9c7c2, up ? 0.9 : 0.35).strokeRoundedRect(-w / 2, -h / 2, w, h, 8); };
  paint(false);
  const tx = fitIn(txt(s, 0, 0, label, o.size ?? 26, o.color ?? '#f4f3ea', { fontStyle: '700' }).setOrigin(0.5), w - 20);
  const z = s.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
  z.on('pointerover', () => on && paint(true)).on('pointerout', () => paint(false));
  z.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); if (!on) return; sfx('click'); cb(); });
  c.add([art ? s.add.container(0, 0, [art, g]) : g, tx, z]);
  c.enable = v => { on = v; c.setAlpha(v ? 1 : 0.35); if (!v) paint(false); return c; };
  return c;
}
