// 그림: art/ 폴더에 파일이 오면 그것을 쓰고, 없으면 코드로 그린 임시 그림을 쓴다. FILES에는 실제로 있는 파일만 적는다(tools/art/fit.mjs가 자동으로 고침)
import { FILES } from '../art/manifest.js';
export function loadArt(s) { for (const k of FILES) s.load.image(k, `art/${k}.webp`); }
export const hasArt = k => FILES.includes(k);
export const LOGO = 'logo_sign';   // 타이틀의 제목 그림: logo_print(낡은 인쇄물) 또는 logo_sign(병원 간판)
// 물건 그림: 왼쪽 위 (x, y)부터 w×h 상자에 꼭 맞게 놓는다. 그림이 없으면 null이라 부르는 쪽이 코드로 그린다
export const part = (s, k, x, y, w, h) => hasArt(k) ? s.add.image(x, y, k).setOrigin(0).setDisplaySize(w, h) : null;
// 크기가 여러 가지인 판(버튼·창·종이): 귀퉁이 e는 그대로 두고 가운데만 늘린다. r은 그림이 화면보다 몇 배 큰지, t는 위쪽 띠의 높이(없으면 e)
export function plate(s, k, x, y, w, h, e = 12, r = 3, t = e) {
  if (!hasArt(k)) return null; if (s.sys.renderer.type !== Phaser.WEBGL) return part(s, k, x, y, w, h);
  return s.add.nineslice(x, y, k, null, w * r, h * r, e * r, e * r, t * r, e * r).setOrigin(0).setScale(1 / r);
}
// 위쪽 정보 칸. 그림이 없으면 g에 그린다
export function bar(s, g, x, y, w, h) { const a = plate(s, 'panel_bar', x, y, w, h, 14, 2); if (!a) g.fillStyle(0x060b0c, 0.86).fillRoundedRect(x, y, w, h, 8); return a; }
// 화면을 꽉 채우는 그림 + 글자가 읽히게 어둡게
export function backdrop(s, k, dim = 0.45) { if (!hasArt(k)) return null; const im = s.add.image(640, 360, k); im.setScale(Math.max(1280 / im.width, 720 / im.height)); s.add.rectangle(0, 0, 1280, 720, 0x05090a, dim).setOrigin(0); return im; }

export const PW = 192, PH = 240;   // 증명사진 크기 (화면에서는 절반)
const LOOK = {   // 임시 얼굴: 피부, 머리, 옷, 나이 주름, 머리 모양
  sunim: { skin: '#c9ad95', hair: '#a9aaa6', top: '#6d5a6b', old: 2, style: 'bun' },
  kimA: { skin: '#cba98c', hair: '#23211f', top: '#3f5668', old: 0, style: 'short' },
  kimB: { skin: '#bfa48b', hair: '#5b5752', top: '#585a4a', old: 1, style: 'part' },
  sunho: { skin: '#bba087', hair: '#8b8883', top: '#4a5a50', old: 2, style: 'part' },
  soojin: { skin: '#d0b096', hair: '#2b2320', top: '#b9cbcb', old: 0, style: 'bun' },
  garam: { skin: '#c8a88e', hair: '#2a2624', top: '#e2e6de', old: 0, style: 'part' },
  yoon: { skin: '#d4b49a', hair: '#2a211d', top: '#a9bdbd', old: 0, style: 'bun' },
};
export function makePhotos(s) {
  for (const k of ['none', ...Object.keys(LOOK).flatMap(k => [k, k + '_closed'])]) {
    const key = 'photo_' + k; if (s.textures.exists(key)) continue;
    const t = s.textures.createCanvas(key, PW, PH), q = t.getContext(), closed = k.endsWith('_closed'), L = LOOK[k.replace('_closed', '')];
    const g = q.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, L ? '#8b9a97' : '#20302e'); g.addColorStop(1, L ? '#667572' : '#182523'); q.fillStyle = g; q.fillRect(0, 0, PW, PH);
    const el = (x, y, a, b, c) => { q.fillStyle = c; q.beginPath(); q.ellipse(x, y, a, b, 0, 0, 7); q.fill(); }, cx = PW / 2;
    if (!L) { el(cx, 100, 38, 46, '#2f4441'); el(cx, 232, 78, 66, '#2f4441'); t.refresh(); continue; }
    el(cx, 240, 84, 62, L.top); q.fillStyle = L.skin; q.fillRect(cx - 17, 140, 34, 48); el(cx, 186, 24, 16, L.skin);
    if (L.style === 'bun') { el(cx, 34, 24, 20, L.hair); el(cx, 88, 56, 58, L.hair); } else el(cx, 82, 52, 54, L.hair);
    el(cx, 108, 43, 54, L.skin); el(cx - 45, 112, 7, 12, L.skin); el(cx + 45, 112, 7, 12, L.skin);
    q.fillStyle = L.hair; q.beginPath(); if (L.style === 'part') { q.moveTo(cx - 47, 98); q.quadraticCurveTo(cx - 40, 44, cx + 10, 48); q.quadraticCurveTo(cx - 4, 74, cx - 47, 98); q.moveTo(cx + 47, 98); q.quadraticCurveTo(cx + 46, 50, cx + 6, 48); q.quadraticCurveTo(cx + 24, 74, cx + 47, 98); } else { q.moveTo(cx - 47, 96); q.quadraticCurveTo(cx - 36, 40, cx, 42); q.quadraticCurveTo(cx + 36, 40, cx + 47, 96); q.quadraticCurveTo(cx + 30, 66, cx, 67); q.quadraticCurveTo(cx - 30, 66, cx - 47, 96); } q.fill();
    q.strokeStyle = '#3a2c25'; q.lineCap = 'round'; const ln = (w, ...p) => { q.lineWidth = w; q.beginPath(); q.moveTo(p[0], p[1]); q.quadraticCurveTo(...p.slice(2)); q.stroke(); };
    for (const d of [-1, 1]) { ln(4, cx + d * 28, 95, cx + d * 18, 90, cx + d * 9, 95); if (closed) ln(3, cx + d * 27, 109, cx + d * 18, 116, cx + d * 9, 109); else { el(cx + d * 18, 110, 8, 5, '#e9e4d8'); el(cx + d * 18, 110, 4.4, 4.8, '#1d1815'); ln(2.5, cx + d * 27, 107, cx + d * 18, 102, cx + d * 9, 107); } }
    q.globalAlpha = 0.5; ln(3, cx - 2, 112, cx - 9, 130, cx + 3, 131); q.globalAlpha = 0.85; ln(3.5, cx - 14, 145, cx, closed ? 144 : 148, cx + 14, 145);
    q.globalAlpha = 0.3; if (L.old) for (const d of [-1, 1]) { ln(2, cx + d * 15, 131, cx + d * 24, 138, cx + d * 23, 150); if (L.old > 1) { ln(2, cx + d * 30, 118, cx + d * 20, 125, cx + d * 11, 120); ln(2, cx - 22, 76, cx, 72 + d * 3, cx + 22, 76); } } q.globalAlpha = 1;
    if (closed) { q.fillStyle = 'rgba(60,84,86,.38)'; q.fillRect(0, 0, PW, PH); }
    t.refresh();
  }
  // 화면 가장자리 어둡게 + 필름 알갱이
  if (!s.textures.exists('vig')) { const t = s.textures.createCanvas('vig', 320, 180), q = t.getContext(), g = q.createRadialGradient(160, 84, 60, 160, 90, 196); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,4,6,.72)'); q.fillStyle = g; q.fillRect(0, 0, 320, 180); t.refresh(); }
  if (!s.textures.exists('grain')) { const t = s.textures.createCanvas('grain', 256, 256), q = t.getContext(), d = q.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); t.refresh(); }
}
