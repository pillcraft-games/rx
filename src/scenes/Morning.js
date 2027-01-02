// 근무를 마친 아침: 퇴근길 로비에서 만난 사람, 그리고 집에서 다시 병원으로
import { W, H, txt } from '../ui.js';
import { say } from '../talk.js';
import { sfx, ambience } from '../audio.js';
import { music } from '../music.js';
import { hasArt, backdrop } from '../art.js';
import { drawPlace } from '../places.js';
import { G, data, mark } from '../main.js';
import { save } from '../store.js';
export default class Morning extends Phaser.Scene {
  constructor() { super('Morning'); }
  async create() {
    if (window.NP_FAST) { this.time.timeScale = window.NP_FAST; this.tweens.timeScale = window.NP_FAST; }
    this.talk = null; G.work ||= G.sec; const N = data(), M = N.MORNING, cam = this.cameras.main, wait = ms => new Promise(r => this.time.delayedCall(ms, r)); cam.setBackgroundColor('#050809'); ambience(0.15); music('morning');
    this.bare = true; if (hasArt(M.art)) backdrop(this, M.art, 0.1); else drawPlace(this, { art: M.art }, { min: 0, has: [] });
    this.add.rectangle(0, 0, W, H, 0xffdca0, 0.08).setOrigin(0); this.add.image(W / 2, H / 2, 'vig').setScale(4).setAlpha(0.7); cam.fadeIn(1200, 5, 8, 9); await wait(1300);
    let L = [...M.lines]; for (const [k, v] of Object.entries(M.missed || {})) for (const [n, l] of Object.entries(v)) if (save.fate[k]?.[n] === 0) L = L.map(o => o === M.lines[M.missedAt] ? l : o);
    await say(this, L); cam.fadeOut(700, 5, 8, 9); await wait(800); this.children.removeAll(true);
    const t = txt(this, W / 2, 300, '저녁 8시', 60, '#e9dfba', { fontStyle: '700' }).setOrigin(0.5).setAlpha(0); cam.fadeIn(300, 5, 8, 9); this.tweens.add({ targets: t, alpha: 1, duration: 1400, delay: 900 }); sfx('tick'); await say(this, M.home);
    G.stage = 'eve'; G.eve = null; mark(); cam.fadeOut(600, 0, 0, 0); await wait(700); this.scene.start('Evening');
  }
}
