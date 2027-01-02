// 마지막 추리: 유리창 너머 원장의 말을 여섯 밤 동안 모은 단서로 받아친다. 결말 넷이 여기서 갈린다
import { W, H, SERIF, txt, button, fitIn } from '../ui.js';
import { say } from '../talk.js';
import { sfx, ambience } from '../audio.js';
import { music } from '../music.js';
import { hasArt, backdrop, plate, bar } from '../art.js';
import { drawPlace } from '../places.js';
import { openSettings } from '../settings.js';
import { G, begin, mark, finish } from '../main.js';
import { save, keep } from '../store.js';
import { comes, has, endOf } from '../finale.js';
import { NIGHTS, NAMES } from '../../data/nights.js';
import { LINKS } from '../../data/story.js';
import { OPEN, CHOICE, KEEP, SAYS, WITNESS, NOTES, BROKE, LOOSE, ENDS, HOME } from '../../data/final.js';
const EVES = NIGHTS.filter(n => n.EVE), NO = ['그게 무슨 상관입니까.', '그 종이로는 아무것도 알 수 없어요.', '엉뚱한 이야기를 하시는군요.'];
export default class Confront extends Phaser.Scene {
  constructor() { super('Confront'); }
  async create() {
    if (window.NP_FAST) { this.time.timeScale = window.NP_FAST; this.tweens.timeScale = window.NP_FAST; }
    Object.assign(this, { talk: null, setBox: null, panel: null, ask: null, ended: null, tab: 1, sel: null }); G.face ??= { i: -1, lack: [] }; G.stage = 'face'; const F = G.face; ambience(0.3); music('confront', Math.max(0.05, F.i / SAYS.length));
    this.cameras.main.setBackgroundColor('#050809'); this.scenery('face', 0.05); this.add.image(W / 2, H / 2, 'vig').setScale(4).setAlpha(0.7); this.cameras.main.fadeIn(1000, 5, 8, 9);
    this.bSet = button(this, 1196, 40, 120, 48, '설정', () => this.talk || openSettings(this, () => { mark(); G.on = false; this.scene.start('Title'); }), { size: 20 }).setDepth(30); await this.wait(1100);
    if (F.i < 0) {
      await say(this, OPEN); const a = await this.options(CHOICE.ask, [CHOICE.keep, CHOICE.shred], [0x2f6a58, 0x8f2b22]); if (a === 1) { sfx('paper'); return this.end('quiet'); }
      sfx('blip'); await say(this, KEEP); F.i = 0; mark();
    }
    for (; F.i < SAYS.length; F.i++) { mark(); music('confront', 0.12 + F.i / SAYS.length * 0.88); await this.answer(SAYS[F.i]); }
    mark(); if (F.lack.length) { music('bad'); await say(this, LOOSE); return this.end('stamp'); }
    const came = LINKS.filter(q => comes(save.fate, q)); music('past'); sfx('steps', 0.6); await say(this, WITNESS.intro.slice(0, came.length ? 2 : 1)); for (const q of came) await say(this, WITNESS[q.id]); if (!came.length) await say(this, WITNESS.none); await say(this, BROKE);
    const kind = endOf(save.clues, save.fate); if (kind === 'home') { this.cameras.main.fadeOut(900, 5, 8, 9); await this.wait(1000); this.children.removeAll(true); this.cameras.main.fadeIn(600, 5, 8, 9); this.scenery('pharm', 0.45); await say(this, HOME); } this.end(kind);
  }
  wait(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  scenery(art, dim) { if (hasArt(art)) backdrop(this, art, dim); else if (art !== 'pharm') { drawPlace(this, { art }, { min: 0, has: [], seen: [], clues: [] }); this.add.rectangle(0, 0, W, H, 0x05090a, dim).setOrigin(0); } }
  options(ask, L, fills = []) {
    return new Promise(done => { const c = this.ask = this.add.container(0, 0).setDepth(42), g = this.add.graphics(), z = this.add.zone(0, 0, W, H).setOrigin(0).setInteractive(), y = 330 - L.length * 40; g.fillStyle(0x030607, 0.8).fillRect(0, 0, W, H); const end = i => { c.destroy(); this.ask = null; done(i); }; c.pick = end;
      c.add([z, g, fitIn(txt(this, W / 2, y - 70, ask, 28, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5), W - 120), ...L.map((t, i) => { const b = button(this, W / 2, y + 30 + i * 92, 820, 72, t, () => end(i), { size: 26, fill: fills[i] ?? 0x2d4a4c }); fitIn(b.list[1], 780); return b; })]); sfx('tick'); });
  }
  async answer(q) {
    await say(this, q.say); let wrong = 0;
    for (; ;) {
      const id = await this.choose(q); if (id === 'skip') { if (has(save.clues, q)) { await say(this, [['', '아니다. 이 말을 뒤집을 종이가 수첩 어딘가에 있다.'], ['', q.hint]]); this.tab = q.night; continue; } await say(this, [['', '받아칠 종이가 없다. 이 말은 그냥 지나갔다.']]); G.face.lack.push(q.id); return; }
      if (q.ok.includes(id) || q.also.includes(id)) { sfx('stamp'); this.cameras.main.shake(120, 0.002); await say(this, q.back); if (q.fix) await this.rewrite(q.fix); return; }
      sfx('down', 0.4); await say(this, [['원장 차윤호', NO[wrong % 3]]]); if (++wrong % 3 === 0) { await say(this, [['', q.hint], ...(has(save.clues, q) ? [] : [['', `그 종이는 찾지 못했다. ${NAMES[q.night - 1]}의 저녁에 두고 온 것 같다.`]])]); this.tab = q.night; }
    }
  }
  // 앞에서 맞춘 카드가 틀렸다는 것을 알고 고쳐 쓴다
  async rewrite(f) { const L = f.opts.map((t, i) => [t, i]), o = [L[1], L[2], L[0]]; if (f.right === 0 && f.opts[0].length % 2) o.reverse(); await say(this, [['', `수첩을 폈다. 전에 맞춘 카드가 보인다. "${f.was}"`]]); for (; ;) { const a = await this.options(f.ask, o.map(x => x[0])); if (o[a][1] === f.right) { sfx('write'); return say(this, f.done); } await say(this, f.wrong); } }
  // 단서 고르기: 위에 원장의 말, 아래에 밤마다 모은 단서
  choose(q) {
    return new Promise(done => {
      const c = this.panel = this.add.container(0, 0).setDepth(32), g = this.add.graphics(), text = q.say[q.say.length - 1][1]; this.sel = null; const top = bar(this, g, 20, 14, 1100, 74), book = plate(this, 'book', 380, 98, 880, 530, 50, 1.2); if (!book) g.fillStyle(0x3a2a20).fillRoundedRect(380, 98, 880, 530, 10).fillStyle(0xe6dcc0).fillRect(392, 110, 856, 506);
      c.add([g, ...[top, book].filter(Boolean), txt(this, 40, 51, '"' + text + '"', 22, '#f1e3c8', { wordWrap: { width: 1060, useAdvancedWrap: true }, lineSpacing: 2 }).setOrigin(0, 0.5)]); const end = v => { c.destroy(); this.panel = null; done(v); }; c.pick = end; let body = null;
      const give = button(this, 1110, 668, 240, 62, '내민다', () => this.sel && end(this.sel), { size: 26, fill: 0x8f2b22 }), skip = button(this, 520, 668, 260, 54, '받아칠 단서가 없다', () => end('skip'), { size: 21, fill: 0x3f4a4a }); c.add([give, skip]);
      const draw = () => {
        body?.destroy(); body = this.add.container(0, 0); c.add(body); give.enable(!!this.sel);
        EVES.forEach((n, i) => { const b = button(this, 464 + i * 142, 138, 134, 44, NAMES[i], () => { this.tab = i + 1; this.sel = null; sfx('paper'); draw(); }, { size: 19, fill: this.tab === i + 1 ? 0x8f2b22 : 0x4a4236 }); body.add(b); });
        const L = EVES[this.tab - 1].CLUES.filter(k => save.clues.includes(k.id)), rows = Math.max(5, Math.ceil(L.length / 2)), rh = Math.min(84, 436 / rows); if (!L.length) body.add(txt(this, 820, 380, '이 밤에는 찾은 단서가 없다', 24, '#8a7f66').setOrigin(0.5));
        L.forEach((k, i) => { const x = 406 + (i % 2) * 416, y = 172 + Math.floor(i / 2) * rh, w = 408, h = rh - 8, on = this.sel === k.id, r = this.add.graphics(); const pic = plate(this, 'paper_clue', x, y, w, h, 10, 2); if (pic) body.add([this.add.graphics().fillStyle(0x000000, 0.2).fillRect(x + 3, y + 4, w, h), pic]); else r.fillStyle(0x000000, 0.2).fillRect(x + 3, y + 4, w, h).fillStyle(0xf6efd9).fillRect(x, y, w, h); if (on) r.fillStyle(0xffe9b0, pic ? 0.6 : 1).fillRect(x, y, w, h); if (on) r.lineStyle(4, 0x8f2b22).strokeRect(x, y, w, h); const z = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true }); z.on('pointerdown', () => { this.sel = k.id; sfx('tick'); draw(); }); body.add([r, fitIn(txt(this, x + 14, y + h * 0.3, k.title, 21, '#26313a', { fontStyle: '700' }).setOrigin(0, 0.5), w - 26), fitIn(txt(this, x + 14, y + h * 0.7, k.short, 19, '#4d4a3c').setOrigin(0, 0.5), w - 26), z]); });
      }; draw();
    });
  }
  async end(kind) {
    const e = ENDS[kind], cam = this.cameras.main, need = this.missing(kind); if (!save.ends.includes(kind)) save.ends.push(kind); finish(); G.on = false; keep(); cam.fadeOut(1200, 5, 8, 9); await this.wait(1300); this.children.removeAll(true); this.bSet = null; music({ quiet: 'quiet', stamp: 'bad', names: 'morning', home: 'farewell' }[kind]); ambience(0.1);
    this.scenery(e.art, 0.52); cam.fadeIn(1200, 5, 8, 9); const show = (o, at) => { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, duration: 900, delay: at }); return o; }, end = 2000 + e.lines.length * 2100;
    show(txt(this, W / 2, 130, e.title, 62, '#eef1e8', { fontFamily: SERIF }).setOrigin(0.5).setShadow(0, 3, '#000', 10), 600); e.lines.forEach((l, i) => show(fitIn(txt(this, W / 2, 228 + i * 54, l, 28, '#e3eae2').setOrigin(0.5).setShadow(0, 2, '#000', 8), W - 110), 2000 + i * 2100));
    show(txt(this, W / 2, 474, `결말 ${save.ends.length}/4`, 22, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5), end); need.slice(0, 3).forEach((l, i) => show(fitIn(txt(this, W / 2, 506 + i * 28, l, 20, '#c3cfc8').setOrigin(0.5), W - 100), end));
    const at = need.length ? 624 : 590; show(button(this, W / 2 - 170, at, 310, 62, '마지막 추리만 다시', () => { begin(7, { stage: 'face', replay: true }); this.scene.restart(); }, { size: 24 }), end); show(button(this, W / 2 + 170, at, 310, 62, '타이틀로', () => this.scene.start('Title'), { size: 24, fill: 0x5a2a25 }), end); this.time.delayedCall(end + 900, () => { this.ended = kind; });
  }
  // 넷째 결말까지 무엇이 모자란지
  missing(kind) {
    if (kind === 'home') return ['모든 이야기를 보았습니다. 타이틀에 [끝없는 당직]이 열렸습니다.']; if (kind === 'quiet') return ['종이를 파쇄하지 않으면 이야기가 이어집니다. 타이틀에 [끝없는 당직]이 열렸습니다.'];
    const uniq = a => [...new Set(a)], lack = uniq(SAYS.filter(q => !has(save.clues, q)).map(q => NAMES[q.night - 1])), notes = uniq(NOTES.filter(k => !save.clues.includes(k)).map(k => NAMES[EVES.findIndex(n => n.CLUES.some(q => q.id === k))])), folk = LINKS.filter(q => !comes(save.fate, q)).map(q => { const m = Object.keys(q.nights).filter(n => save.fate[q.id]?.[n] !== 1).map(n => NAMES[n - 1]); return `${q.name}(${m.join(', ')})`; });
    return [lack.length && `받아칠 단서가 모자랐습니다: ${lack.join(', ')}의 저녁. [저녁만 다시]에서 찾을 수 있습니다.`, notes.length && `야간 약사의 쪽지를 찾지 못했습니다: ${notes.join(', ')}의 저녁`, folk.length && `증언하러 오지 못한 사람: ${folk.join(' / ')}. 그 밤에 약을 바르게 챙기면 옵니다.`].filter(Boolean);
  }
}
