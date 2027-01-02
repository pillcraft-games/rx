import { W, H, SERIF, txt, button } from '../ui.js';
import { aisle } from '../desk.js';
import { ambience } from '../audio.js';
import { music } from '../music.js';
import { openSettings } from '../settings.js';
import { backdrop, hasArt, LOGO } from '../art.js';
import { lightSign } from '../sign.js';
import { G, begin, SCENE } from '../main.js';
import { clock } from './Evening.js';
import { startEndless } from './Endless.js';
import { rankOn, flush } from '../rank.js';
import { openRank, lasted, DAWN } from '../rankbox.js';
import { save } from '../store.js';
import { NIGHTS, NAMES } from '../../data/nights.js';
import { openBook, clueCount } from '../book.js';

export default class Title extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    if (G.on) return this.scene.start(SCENE[G.stage]);
    this.gone = false; this.setBox = null; this.book = null; this.box = null;
    if (!backdrop(this, 'title2', 0.08)) { aisle(this, 0, 0, W, H); this.add.rectangle(0, 0, W, H, 0x05090a, 0.35).setOrigin(0); }
    this.add.image(W / 2, H / 2, 'vig').setScale(4);
    const shade = this.add.rectangle(0, 0, W, H, 0x010304).setOrigin(0).setAlpha(0);   // 간판이 꺼지는 순간 방도 어두워진다
    // 제목. 그림(LOGO)이 있으면 그것을, 없으면 글꼴로. 둘 다 왼쪽 위 (84, 120)부터 560×220 안에 놓는다
    txt(this, 90, 84, NIGHTS[0].HOSPITAL, 24, '#9db0a9');
    if (hasArt(LOGO)) { const im = this.add.image(84, 230, LOGO).setOrigin(0, 0.5); im.setScale(Math.min(560 / im.width, 220 / im.height)); lightSign(this, im, shade); } else txt(this, 84, 112, '죽은 환자의\n처방전', 92, '#eef1e8', { fontFamily: SERIF, lineSpacing: -4 });
    txt(this, 90, 352, '3년 전에 떠난 사람이 약을 부탁한다.', 26, '#c3cfc8');
    const c = save.cur, going = c && NIGHTS[c.night - 1] && (c.i > 0 || c.night > 1 || c.stage !== 'night' && c.stage);
    if (going) {
      button(this, 214, 452, 250, 68, '이어서 하기', () => this.go(c.night, c), { size: 28, fill: 0x8f2b22 });
      txt(this, 90, 498, `${NAMES[c.night - 1]}, ${{ morning: '아침', face: '새벽 3시 반', eve: '저녁 ' + clock(Math.min(119, c.eve?.min || 0)) }[c.stage] ?? NIGHTS[c.night - 1].SLIPS[c.i]?.t ?? '22:00'}`, 20, '#a9b8b1');
    } else button(this, 214, 452, 250, 68, save.cleared ? '밤 고르기' : '근무 시작', () => save.cleared ? this.pickNight() : this.go(1), { size: 28, fill: 0x8f2b22 });
    if (going) button(this, 432, 452, 160, 56, '밤 고르기', () => this.pickNight(), { size: 22 });
    const x = going ? 588 : 422; button(this, x, 452, 124, 56, '설정', () => openSettings(this), { size: 22 });
    if (save.clues.length || save.cleared) button(this, x + 138, 452, 124, 56, '수첩', () => openBook(this, save.cleared || 1), { size: 22 });
    txt(this, 90, 640, '갑자기 놀라게 하는 장면은 없습니다. 무서우면 멈춰도 그 자리부터 이어집니다.', 20, '#82958e');
    if (save.ends.length) { button(this, 214, 558, 250, 56, '끝없는 당직', () => { if (this.gone) return; this.gone = true; startEndless(); this.cameras.main.fadeOut(700, 5, 9, 10); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Endless')); }, { size: 23, fill: 0x3f4a63 }); let x = 356; if (rankOn()) { button(this, 414, 558, 124, 56, '순위', () => openRank(this), { size: 22, fill: 0x3f4a63 }); x = 492; flush(); }
      const b = save.best && txt(this, x, 558, '최고 기록 ' + lasted(save.best.min), 20, '#a9b8b1').setOrigin(0, 0.5); if (b) x += b.width + 16; if (b && save.best.min >= DAWN) x += txt(this, x, 558, '아침까지 버텼다', 20, '#f3d27a', { fontStyle: '700' }).setOrigin(0, 0.5).width + 16;
      txt(this, x + (b ? 8 : 0), 558, `본 결말 ${save.ends.length}/4`, 20, '#a9b8b1').setOrigin(0, 0.5); }
    ambience(0.6); music('title'); this.cameras.main.fadeIn(900, 5, 9, 10);
  }
  go(night, from) { if (this.gone) return; this.gone = true; begin(night, from); this.cameras.main.fadeOut(700, 5, 9, 10); this.cameras.main.once('camerafadeoutcomplete', () => { const first = night === 1 && !from && !save.intro; if (first) G.on = false; this.scene.start(first ? 'Prologue' : SCENE[G.stage]); }); }
  pickNight() {
    if (this.box) return;
    const c = this.box = this.add.container(0, 0).setDepth(50), g = this.add.graphics(), z = this.add.zone(0, 0, W, H).setOrigin(0).setInteractive(); z.on('pointerdown', (p, a, b, e) => e?.stopPropagation?.());
    g.fillStyle(0x020506, 0.8).fillRect(0, 0, W, H); g.fillStyle(0x15211f).fillRoundedRect(W / 2 - 330, 60, 660, 600, 12); g.lineStyle(2, 0x5d7772, 0.8).strokeRoundedRect(W / 2 - 330, 60, 660, 600, 12);
    c.add([z, g, txt(this, W / 2, 104, '밤 고르기', 32, '#eef1e8', { fontStyle: '700' }).setOrigin(0.5)]);
    for (let k = 0; k < NIGHTS.length; k++) {
      const n = NIGHTS[k], open = n && k <= save.cleared, y = 164 + k * 62, done = k < save.cleared;
      const b = button(this, W / 2 - 206, y, 200, 52, NAMES[k], () => this.go(k + 1), { fill: 0x2d4a4c, size: 24 }).enable(!!open), [a, m] = done ? clueCount(k + 1) : [];
      c.add([b, txt(this, W / 2 - 86, y, !n ? '준비 중' : done ? n.EVE ? `${n.NIGHT.who}\n단서 ${a}/${m}` : `${n.NIGHT.who}\n결말 ${save.ends.length}/4` : open ? '처음부터' : '앞의 밤을 먼저 끝내세요', 18, open ? '#c8d6cf' : '#6d7f79', { lineSpacing: 2 }).setOrigin(0, 0.5)]);
      if (done) c.add(button(this, W / 2 + 222, y, 168, 48, n.EVE ? '저녁만 다시' : '추리만 다시', () => this.go(k + 1, { stage: n.EVE ? 'eve' : 'face', replay: true }), { size: 21 }));
    }
    c.add(button(this, W / 2, 610, 220, 56, '닫기', c.shut = () => { c.destroy(); this.box = null; }));
  }
}
