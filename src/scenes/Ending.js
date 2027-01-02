import { W, H, SERIF, txt, button, fitIn } from '../ui.js';
import { ambience, sfx } from '../audio.js';
import { music } from '../music.js';
import { backdrop } from '../art.js';
import { G, begin, data } from '../main.js';
import { NIGHTS, NAMES } from '../../data/nights.js';
import { clueCount } from '../book.js';

export default class Ending extends Phaser.Scene {
  constructor() { super('Ending'); }
  create({ kind = 'back' }) {
    const { ENDINGS, SLIPS, END } = data(), e = kind === 'send' || !END ? ENDINGS[kind] : { ...END, lines: END[kind], title: kind === 'open' ? '밤 10시' : END.title }, last = SLIPS.length - 1, more = !!NIGHTS[G.night], { right, miss, night } = G;
    G.on = false; this.kind = kind; this.done = false;
    this.cameras.main.setBackgroundColor('#070b0c'); this.cameras.main.fadeIn(900, 5, 9, 10); ambience(0.25); music(kind === 'send' ? 'bad' : kind === 'open' ? 'past' : 'farewell');
    if (kind !== 'send' && kind !== 'open') backdrop(this, e.art, 0.62);
    const show = (o, at) => { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, duration: 900, delay: at }); return o; };
    show(txt(this, W / 2, 150, e.title, 68, kind === 'send' ? '#d98b80' : '#eef1e8', { fontFamily: SERIF }).setOrigin(0.5), 500);
    e.lines.forEach((l, i) => show(fitIn(txt(this, W / 2, 262 + i * 50, l, 28, '#cfd9d2').setOrigin(0.5), W - 120), 1700 + i * 1700));
    const end = 1700 + e.lines.length * 1700;
    const [a, b] = clueCount(night), dur = s => s < 60 ? s + '초' : Math.floor(s / 60) + '분', stat = kind === 'send' ? `처방전 ${last}장 중 ${right}장을 바르게 처리했습니다.` : [right + miss ? `처방전 ${right}/${last}` : '', `단서 ${a}/${b}`, G.work && G.sec > G.work ? `걸린 시간: 근무 ${dur(G.work)}, 저녁 ${dur(G.sec - G.work)}` : `걸린 시간: ${G.replay ? '저녁 ' : ''}${dur(G.sec)}`].filter(Boolean).join('     ');
    show(txt(this, W / 2, 488, stat, 23, '#c3cfc8').setOrigin(0.5), end); if (kind !== 'send' && (!more || kind === 'open')) show(txt(this, W / 2, 522, kind === 'open' ? '못 찾은 것은 [밤 고르기]의 [저녁만 다시]에서 이어서 찾을 수 있습니다.' : `${NAMES[night]}은 준비 중입니다.`, 20, '#9db0a9').setOrigin(0.5), end);
    const title = () => this.scene.start('Title');
    const [label, go] = G.replay ? ['타이틀로', title] : kind === 'send' ? [data().NIGHT.retry || '이번에는 막아 본다', () => { begin(night, { i: last, right, miss, seed: G.seed, sec: G.sec }); this.scene.start('Night'); }] : more ? [NAMES[night] + '으로', () => { begin(night + 1); this.scene.start('Night'); }] : ['타이틀로', title];
    show(button(this, W / 2, 578, 320, 66, label, go), end);
    if (label !== '타이틀로') show(button(this, W / 2, 654, 200, 48, '타이틀로', title, { size: 20 }), end);
    this.time.delayedCall(1800, () => sfx(kind === 'send' ? 'down' : 'warm')); this.time.delayedCall(end + 900, () => { this.done = true; });
  }
}
