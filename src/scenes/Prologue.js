// 처음 시작할 때 한 번 나오는 이야기: 왜 야간 약제부에서 일하게 되었나. 언제든 건너뛸 수 있다
import { W, H, txt, button } from '../ui.js';
import { say } from '../talk.js';
import { sfx, ambience } from '../audio.js';
import { music } from '../music.js';
import { G, begin } from '../main.js';
import { save, keep } from '../store.js';
import { hasArt } from '../art.js';
import { R, person } from '../places.js';
import { DRAW2 } from '../places2.js';
import { PROLOGUE } from '../../data/story.js';
import { HOSPITAL } from '../../data/night1.js';
const P = (g, c, p, a = 1) => g.fillStyle(c, a).fillPoints(p.map(([x, y]) => ({ x, y })), true);

const DRAW = {
  // 동네 약국: 환한 낮, 계산대에서 전화를 걸고 있는 나와 기다리는 손님들
  shop(s, c, g) {
    g.fillGradientStyle(0x7e9488, 0x7e9488, 0x5d7269, 0x5d7269, 1).fillRect(0, 0, W, 460); g.fillStyle(0x3c4a43).fillRect(0, 460, W, 260);
    for (let k = 0; k < 3; k++) { const x = 90 + k * 250; g.fillStyle(0x4a5c54).fillRect(x, 90, 220, 300); for (let r = 0; r < 4; r++) { g.fillStyle(0x33413b).fillRect(x + 8, 154 + r * 72, 204, 8); for (let i = 0; i < 8; i++) { const h = 26 + (i * 7 + r * 5 + k * 3) % 26; g.fillStyle([0xd8d4c2, 0xa65a48, 0x6f98a0, 0xc4a765][(i + r + k) % 4]).fillRect(x + 14 + i * 25, 154 + r * 72 - h, 19, h); } } }
    g.fillStyle(0xc9b999).fillRect(0, 430, 860, 160); g.fillStyle(0xe0d3b6).fillRect(0, 418, 876, 18); g.fillStyle(0xf2efe4).fillRect(520, 396, 90, 22).fillRect(536, 378, 90, 22);
    me(g, 330, 420, 1, true);
    for (const [x, h, col] of [[990, 330, 0x35403d], [1090, 300, 0x2c3633], [1200, 345, 0x3a4643]]) { g.fillStyle(col).fillEllipse(x, 590 - h + 34, 58, 68).fillRoundedRect(x - 52, 590 - h + 66, 104, h, 34); }
  },
  // 휴대폰에 뜬 구인 공고
  ad(s, c, g) {
    g.fillGradientStyle(0x141d24, 0x141d24, 0x0b1114, 0x0b1114, 1).fillRect(0, 0, W, H); g.fillStyle(0x6f98a0, 0.07).fillCircle(640, 300, 430); g.fillStyle(0x090d0f).fillRoundedRect(440, 24, 400, 640, 40); g.fillStyle(0xe9ece6).fillRoundedRect(456, 44, 368, 600, 26); g.fillStyle(0x2d4a4c).fillRoundedRect(456, 44, 368, 86, { tl: 26, tr: 26, bl: 0, br: 0 });
    const T = (y, t, z, col, o) => c.add(txt(s, 484, y, t, z, col, o)); T(70, '약사 구인', 26, '#f4f3ea', { fontStyle: '700' }); T(158, HOSPITAL, 30, '#23282a', { fontStyle: '700' }); T(204, '야간 약사 1명', 28, '#23282a');
    g.lineStyle(1, 0xb9c0b8).lineBetween(484, 262, 796, 262); T(282, '급여', 20, '#66706b'); T(308, '두 배', 40, '#a8281f', { fontStyle: '700' }); T(376, '근무', 20, '#66706b'); T(402, '밤 10시부터 혼자', 27, '#23282a'); T(456, '바로 출근하실 분', 27, '#23282a'); T(514, '올린 날  2023. 11. 20.', 21, '#66706b');
  },
  // 원장실 면접: 여섯째 저녁의 원장실, 마지막 밤의 원장과 같은 방, 같은 사람. 얼굴은 그늘졌다
  boss(s, c, g) {
    DRAW2.office(s, c, g); person(g, 585, 500, 1.6, 0x2c313a, 0xa3a4a2); P(g, 0xe9ece4, [[565, 346], [605, 346], [585, 402]]); P(g, 0x5c2620, [[579, 350], [591, 350], [594, 398], [585, 410], [576, 398]]);
    R(g, 0x6b4a34, 330, 496, 520, 22, 3); R(g, 0x4b3324, 348, 518, 484, 116); R(g, 0x5a3e2c, 466, 536, 228, 58); g.fillStyle(0xc4a765).fillCircle(580, 566, 7); R(g, 0x23201c, 406, 444, 128, 50, 3); R(g, 0xe9e4d2, 414, 448, 112, 40); R(g, 0xe9e4d2, 622, 462, 140, 30);
    g.fillStyle(0x0b0807, 0.42).fillEllipse(585, 268, 120, 160);
  },
  // 병원 앞: 7층만 어둡다. 조금 뒤 7층 창문 하나가 잠깐 켜졌다 꺼진다
  out(s, c, g) {
    g.fillGradientStyle(0x0b141d, 0x0b141d, 0x1b2a30, 0x1b2a30, 1).fillRect(0, 0, W, H); g.fillStyle(0xd9dfd2).fillCircle(180, 112, 26); g.fillStyle(0x0c151e).fillCircle(168, 104, 24);
    g.fillStyle(0x223034).fillRect(330, 60, 620, 480); g.fillStyle(0x2d3e42).fillRect(318, 48, 644, 16); g.fillStyle(0x101719).fillRect(0, 540, W, 180);
    for (let r = 0; r < 7; r++) for (let k = 0; k < 10; k++) { if (r === 6 && k > 2 && k < 7) continue; const on = r > 0 && (r * 7 + k * 5) % 4 !== 0; g.fillStyle(on ? 0xd8c27c : 0x141e21).fillRect(352 + k * 59, 84 + r * 62, 40, 34); }
    g.fillStyle(0x162124).fillRect(540, 444, 200, 38); g.fillStyle(0xe8efe6).fillRect(580, 486, 120, 54); c.add(txt(s, 640, 480, HOSPITAL, 20, '#f4f3ea', { fontStyle: '700' }).setOrigin(0.5, 1)); g.fillStyle(0xe8efe6, 0.08).fillTriangle(560, 700, 720, 700, 640, 500);
    g.fillStyle(0x0b1113).fillEllipse(640, 500, 24, 28).fillRoundedRect(621, 513, 38, 66, 11);
    const w = s.add.rectangle(352 + 7 * 59 + 20, 101, 40, 34, 0xc9e6d8).setAlpha(0); c.add(w); s.time.delayedCall(5200, () => s.tweens.add({ targets: w, alpha: 0.85, duration: 120, yoyo: true, hold: 420, repeat: 1, repeatDelay: 260 }));
  },
};
// 전화를 거는 약사(나): 흰 가운의 뒷모습에 가깝게, 얼굴은 그리지 않는다
function me(g, x, y) {
  g.fillStyle(0xe9ece4).fillRoundedRect(x - 78, y - 190, 156, 210, 44); g.fillStyle(0xcfd5cb).fillRect(x - 3, y - 180, 5, 190); g.fillStyle(0xc9a48a).fillRect(x - 16, y - 214, 32, 34).fillEllipse(x, y - 246, 72, 86); g.fillStyle(0x2a2422).fillEllipse(x - 2, y - 262, 80, 72).fillRect(x - 40, y - 262, 24, 40);
  g.fillStyle(0xdfe3da).fillRoundedRect(x + 48, y - 176, 40, 96, 18); g.fillStyle(0xc9a48a).fillEllipse(x + 52, y - 214, 26, 30); g.fillStyle(0x22292b).fillRoundedRect(x + 36, y - 262, 17, 56, 7);
}

export const SCENES = DRAW;
export default class Prologue extends Phaser.Scene {
  constructor() { super('Prologue'); }
  create() {
    music('prologue');
    if (window.NP_FAST) { this.time.timeScale = window.NP_FAST; this.tweens.timeScale = window.NP_FAST; }
    this.talk = null; this.over = false; this.cameras.main.setBackgroundColor('#050809'); ambience(0.3);
    button(this, 1178, 46, 150, 50, '건너뛰기', () => this.end(), { size: 21 }).setDepth(70); this.run();
  }
  async run() {
    const cam = this.cameras.main, wait = ms => new Promise(r => this.time.delayedCall(ms, r)); let old = null;
    for (const p of PROLOGUE) {
      const c = this.add.container(0, 0), k = 'pro_' + p.scene; this.now = p.scene; if (hasArt(k)) { const im = this.add.image(W / 2, H / 2, k); c.add(im.setScale(Math.max(W / im.width, H / im.height))); this.over2(p.scene, c); } else { const g = this.add.graphics(); c.add(g); DRAW[p.scene](this, c, g); }
      c.add(this.add.image(W / 2, H / 2, 'vig').setScale(4)); old?.destroy(); old = c; cam.fadeIn(700, 5, 8, 9); if (p.scene === 'shop') sfx('dial'); await wait(p.scene === 'out' ? 2400 : 1200);
      await say(this, p.lines); cam.fadeOut(450, 5, 8, 9); await wait(520);
    }
    this.end();
  }
  // 받은 그림에는 글자가 없으니, 공고의 글자와 병원 간판, 잠깐 켜지는 7층 창문만 임시 그림에서 가져와 얹는다
  over2(k, c) { if (k !== 'ad' && k !== 'out') return; const g = this.add.graphics(), n = c.list.length; DRAW[k](this, c, g); g.destroy(); for (const o of c.list.slice(n)) if (o.type !== 'Text' && o.type !== 'Rectangle') o.destroy(); else if (k === 'ad') { o.x += 16; if (o.y > 140 && o.y < 240) o.y -= 9; } else if (o.type === 'Text') o.setOrigin(0.5).setPosition(639, 541).setFontSize(26); else o.setPosition(810, 175).setSize(58, 41); }
  end() { if (this.over) return; this.over = true; save.intro = true; keep(); begin(1); this.scene.start('Night'); }
}
