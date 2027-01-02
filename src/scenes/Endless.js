// 끝없는 당직: 근무 화면을 그대로 쓰되, 수칙이 한 시간마다 바뀌고 처방마다 시간이 정해져 있다. 하던 밤의 저장은 건드리지 않는다(G.replay)
import Night from './Night.js';
import { W, H, SERIF, txt, button } from '../ui.js';
import { sfx } from '../audio.js';
import { music } from '../music.js';
import { G, begin } from '../main.js';
import { save, keep } from '../store.js';
import { EACH, STEP, rulesAt, slipAt } from '../finale.js';
import { rankOn, submit } from '../rank.js';
import { openRank, lasted, DAWN } from '../rankbox.js';
import { NIGHTS } from '../../data/nights.js';
import { INTRO, CHANGE, MORNING, OVER } from '../../data/endless.js';
export const startEndless = () => begin(7, { stage: 'endless', replay: true });
export const limitAt = h => Math.max(14, 48 - h * 4);   // 한 장을 볼 수 있는 시간(초)
export default class Endless extends Night {
  constructor() { super('Endless'); }
  source() { const k = G.seed % 5, N = NIGHTS[k].NIGHT; this.hour = Math.floor(G.i / EACH); return { NIGHT: { ...N, chart: NIGHTS[6].NIGHT.chart, clash: [], write: false, good: null }, RULES: rulesAt(G.seed, this.hour), SLIPS: Array.from({ length: G.i + 1 }, (_, i) => slipAt(G.seed, i)), INTRO }; }
  song() { music('endless', Math.min(1, this.hour / 7 + G.miss * 0.15)); }
  create() { this.bar = null; super.create(); this.bar = this.add.graphics().setDepth(20); this.infoT = txt(this, 830, 588, '', 20, '#d5dfd8', { fontStyle: '700' }).setOrigin(0, 0.5).setDepth(20); this.info(); }
  info() { this.infoT.setText(`버틴 시간 ${lasted(G.i * STEP)}     남은 기회 ${3 - G.miss}`); }
  update(t, ms) {
    if (!this.bar || !this.left) return; const go = !this.busy && !this.talk && !this.setBox; if (go) this.left = Math.max(0, this.left - Math.min(ms, 100) / 1000 * this.time.timeScale);
    const k = this.left / this.full; this.bar.clear().fillStyle(0x0b1213, 0.8).fillRect(84, 608, 726, 7).fillStyle(k < 0.25 ? 0xd9523f : 0xd9c27a).fillRect(84, 608, 726 * k, 7); if (go && !this.left) { this.lock(true); this.pick('late'); }
  }
  async run() {
    await this.wait(900); if (!G.i) await this.say(INTRO); this.pulse(this.N.RULES.map((r, i) => r.fresh ? i : -1).filter(i => i >= 0));
    for (; ; G.i++) {
      const h = Math.floor(G.i / EACH); this.info();
      if (h !== this.hour) { this.hour = h; this.N.RULES = rulesAt(G.seed, h); this.nums = true; sfx('write'); this.flicker(); this.buildRules(); this.pulse(this.N.RULES.map((r, i) => r.fresh ? i : -1).filter(i => i >= 0)); await this.say([['', h === 8 ? MORNING : CHANGE[h % CHANGE.length]]]); if (h === 8) await this.dawn(); }
      const s = this.slip = this.N.SLIPS[G.i] = slipAt(G.seed, G.i); await this.arrive(s); this.left = this.full = limitAt(h); this.lock(false);
      const a = await new Promise(r => { this.pick = r; }), ok = a === s.answer; this.left = 0; this.bar.clear(); this.calm(); ok ? G.right++ : G.miss++; this.info(); await this.leave(a === 'late' ? 'back' : a, a === 'back' ? '돌려보냄' : a === 'send' ? '보냄' : '늦음');
      if (!ok) { await this.lampOff(G.miss - 1); this.ghost([0, 0.4, 0.75, 1][G.miss], G.miss > 2); if (s.hit.length) this.pulse([s.hit[0]]); await this.say([['', a === 'late' ? '정하지 못한 사이에 통이 올라갔다.' : s.hit.length ? `${s.hit[0] + 1}번 수칙에 걸리는 처방이었다.` : '걸리는 수칙이 없었다. 보내야 하는 약이었다.']]); this.calm(); this.song(); if (G.miss > 2) return this.over(); }
    }
  }
  // 새벽 6시: "아침까지 버텼다"가 떠올랐다 사라진다. 당직은 그대로 이어진다
  async dawn() {
    const g = this.add.graphics().setDepth(60).setAlpha(0), a = txt(this, W / 2, 318, '아침까지 버텼다', 76, '#f6dc9a', { fontFamily: SERIF }).setOrigin(0.5).setDepth(61).setAlpha(0), b = txt(this, W / 2, 396, '새벽 6시. 여기서부터는 기록이다.', 26, '#e6e2d2').setOrigin(0.5).setDepth(61).setAlpha(0);
    g.fillStyle(0x04080a, 0.95).fillRect(0, 236, W, 212).fillStyle(0xd9a24a, 0.9).fillRect(0, 234, W, 2).fillRect(0, 448, W, 2); sfx('warm');
    await this.tw({ targets: [g, a, b], alpha: 1, duration: 700 }); await this.wait(2000); await this.tw({ targets: [g, a, b], alpha: 0, duration: 800 }); [g, a, b].forEach(q => q.destroy()); this.dawned = true;
  }
  async over() {
    G.on = false; const min = G.i * STEP, best = !save.best || min > save.best.min; if (best) { save.best = { min, n: G.right }; keep(); } music('bad'); submit(min); await this.say(OVER.map(l => ['', l])); const z = this.add.rectangle(0, 0, W, H, 0x04080a, 0).setOrigin(0).setDepth(70).setInteractive(); await this.tw({ targets: z, fillAlpha: 0.94, duration: 1200 });
    const o = [txt(this, W / 2, 210, `${lasted(min)}을 버텼다`, 60, '#eef1e8', { fontFamily: SERIF }), txt(this, W / 2, 304, best ? '가장 오래 버틴 기록이다' : `최고 기록 ${lasted(save.best.min)}`, 28, '#f3e7b8'), txt(this, W / 2, 356, `바르게 처리한 처방전 ${G.right}장`, 24, '#c3cfc8')]; if (min >= DAWN) o.push(txt(this, W / 2, 138, '아침까지 버텼다', 32, '#f6dc9a', { fontStyle: '700' })); o.forEach(q => q.setOrigin(0.5).setDepth(71)); this.ended = true; const two = rankOn();
    button(this, W / 2, 470, 300, 66, '다시 버틴다', () => { startEndless(); this.scene.restart(); }).setDepth(71); button(this, W / 2 - (two ? 115 : 0), 556, two ? 210 : 220, 54, '타이틀로', () => this.scene.start('Title'), { size: 22 }).setDepth(71);
    if (two) button(this, W / 2 + 115, 556, 210, 54, '순위 보기', () => openRank(this), { size: 22, fill: 0x3f4a63 }).setDepth(71);
  }
}
