// 하룻밤: 통이 내려온다 → 처방전과 기록을 본다 → 보내기·돌려보내기 → 다음 통
import { W, H, HAND, txt, button, fitIn } from '../ui.js';
import { hasArt, part, plate } from '../art.js';
import { buildDesk, buildClock, PIPE, DESK_Y } from '../desk.js';
import { sfx, ambience } from '../audio.js';
import { music } from '../music.js';
import { line } from '../talk.js';
import { save, keep } from '../store.js';
import { openSettings } from '../settings.js';
import { G, data, mark } from '../main.js';
import { DRUGS, HOSPITAL } from '../../data/night1.js';

const PAPER = { x: 570, y: 312, w: 408, h: 524 }, MON = { x: 822, y: 44, w: 438, h: 282 }, RULE = { x: 822, y: 346, w: 438, h: 222 };
const PHOTO = { x: MON.x + MON.w - 62, y: MON.y + 118, w: 96, h: 120 };
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const drug = k => DRUGS[k][0] + ' (' + DRUGS[k][1] + ')';
const INK = '#23282a', RED = 0xa8281f;

export default class Night extends Phaser.Scene {
  constructor(key = 'Night') { super(key); }
  source() { return data(); }
  create() {
    if (window.NP_FAST) { this.time.timeScale = window.NP_FAST; this.tweens.timeScale = window.NP_FAST; }
    Object.assign(this, { ruleBits: null, sheet: null, N: this.source(), setBox: null, on: id => this.N.RULES.some(r => r.id === id), nums: null }); this.nums = this.N.RULES.some(r => r.id === 'number' || r.no); const { SLIPS, NIGHT } = this.N;
    this.busy = true; this.talk = null; this.paper = null; this.called = false;
    Object.assign(this, buildDesk(this, NIGHT));
    this.clock = buildClock(this, 244, 150, 58); this.clock.set(mins(SLIPS[G.i].t));
    this.dark = this.add.rectangle(0, 0, W, H, 0x04080a, 0).setOrigin(0).setDepth(6.95);   // 어둠은 전화기(6.8)까지 덮는다
    this.buildMonitor(); this.buildRules(); this.buildChart();
    this.bCall = button(this, 210, 652, 250, 66, '병동에 전화', () => this.call()).setDepth(20);
    this.bBack = button(this, 474, 652, 216, 66, '돌려보내기', () => this.decide('back'), { fill: 0x8f2b22 }).setDepth(20);
    this.bSend = button(this, 700, 652, 216, 66, '약 보내기', () => this.decide('send'), { fill: 0x2f6a58 }).setDepth(20);
    button(this, 1192, 652, 120, 52, '설정', () => openSettings(this, () => { mark(); G.on = false; this.scene.start('Title'); }), { size: 22 }).setDepth(20);
    this.add.image(W / 2, H / 2, 'vig').setScale(4).setDepth(6.9).setAlpha(0.8);
    this.grain = this.add.tileSprite(0, 0, W, H, 'grain').setOrigin(0).setDepth(60).setAlpha(0.045); this.time.addEvent({ delay: 90, loop: true, callback: () => this.grain.setTilePosition(Math.random() * 256, Math.random() * 256) });
    this.ghost(SLIPS.slice(0, G.i).some(s => s.ghost > 1) ? 0.7 : 0); this.drawer.setAlpha(SLIPS.slice(0, G.i).some(s => s.ghost) ? 1 : 0);
    this.showRec(null); this.lock(true); ambience(0.8); this.hold = 0; this.song();
    for (let k = 0; k < Math.min(3, G.miss); k++) this.lampOff(k, true);
    this.cameras.main.fadeIn(900, 5, 9, 10);
    this.run();
  }
  // 약장 사이에 선 사람. v 0~1 또렷함, close 한 걸음 더 가까이
  ghost(v, close) { const f = this.fig; f.base ??= [f.scaleX, f.scaleY, f.y]; f.setAlpha(v * f.full); if (close && f.full < 1) f.setScale(f.base[0] * 1.32, f.base[1] * 1.32).setY(f.base[2] + (f.full < 1 ? 26 : 0)); }
  wait(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  tw(o) { return new Promise(r => this.tweens.add({ ...o, onComplete: r })); }
  // 음악의 세기: 밤이 깊고 7층의 처방이 여러 번 왔을수록 흐려진다
  song() { if (G.i < this.hold) return; const g = this.N.SLIPS.slice(0, G.i + 1).filter(s => s.ghost && !s.letter).length; music('night', Math.min(1, G.i / this.N.SLIPS.length * 0.35 + g * 0.22)); }
  lock(v) { this.busy = v; for (const b of [this.bCall, this.bBack, this.bSend]) b.enable(!v); }

  async run() {
    const { SLIPS, INTRO, NIGHT } = this.N, at = id => this.ruleIx(id);
    await this.wait(900);
    if (G.i === 0) { await this.say(INTRO); if (NIGHT.write) await this.write(); const f = this.N.RULES.filter(r => r.fresh).map(r => at(r.id)); if (f.length) this.pulse(f); }
    for (; G.i < SLIPS.length; G.i++) {
      const s = SLIPS[G.i]; this.slip = s; this.called = false; mark();
      await this.arrive(s);
      if (s.song) { this.hold = G.i + 3; music(s.song); }
      if (s.before) await this.say(s.before);
      if (s.letter) { this.calm(); G.right++; await this.leave('back', '확인했습니다'); if (s.after) await this.say(s.after); await this.wait(350); continue; }
      if (s.hint) { await this.ring(); await this.say(s.hint); }
      if (s.answer === 'choose') this.pulse(NIGHT.clash.map(at));
      this.lock(false);
      const a = await new Promise(r => { this.pick = r; });
      if (s.answer === 'choose') return this.finale(a);
      this.calm();
      const ok = a === s.answer; ok ? G.right++ : G.miss++;
      if (s.link) { (save.fate[s.link] ??= {})[G.night] = ok ? 1 : 0; keep(); }
      await this.leave(a, a === 'back' ? '돌려보냄' : '보냄');
      const L = [...(ok ? s.nice || [] : s.wrong), ...(s.after || [])];
      if (!ok) await this.lampOff(G.miss - 1);
      if (L.length) { if (L[0][0]) await this.ring(); await this.say(L); }
      await this.wait(350);
    }
    if (NIGHT.next) { G.stage = 'face'; mark(); this.lock(true); sfx('steps', 0.8); this.cameras.main.fadeOut(1400, 5, 9, 10); await this.wait(1600); this.scene.start(NIGHT.next); }
  }
  // 일곱째 밤: 빈 종이에 수칙 다섯 줄을 직접 고른다
  async write() {
    const { RULES, TRAPS } = this.N, L = [...RULES, ...TRAPS].map((r, i) => [r, (i * 5 + 2) % 8]).sort((a, b) => a[1] - b[1]).map(q => q[0]), c = this.add.container(0, 0).setDepth(30), g = this.add.graphics(); let n = 0;
    g.fillStyle(0x05090a, 0.93).fillRoundedRect(24, 24, 780, 672, 12).lineStyle(2, 0x5d7772, 0.8).strokeRoundedRect(24, 24, 780, 672, 12); const head = txt(this, 414, 62, '', 26, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5), put = () => head.setText(`여섯 밤 동안 배운 수칙 다섯 줄을 고른다 (${n}/5)`); put(); c.add([g, head]);
    await new Promise(done => L.forEach((r, i) => { const b = button(this, 414, 126 + i * 68, 730, 58, r.text, () => this.writing(r, b, () => { put(++n); if (n === RULES.length) done(); }), { size: 23, fill: 0x2d4a4c }); c.add(b); b.rule = r; (this.sheet ??= []).push(b); }));
    this.sheet = null; c.destroy(); await this.wait(400); await this.say([['', '다섯 줄을 다 썼다. 전부 같은 말이다. 확인한다.']]);
  }
  async writing(r, b, ok) {
    if (this.talk || b.used) return; const i = this.N.RULES.indexOf(r); if (i < 0) { sfx('chill'); return this.say(r.say); }
    b.used = true; b.enable(false); sfx('write'); const t = this.ruleT[i]; t.setAlpha(0); this.tweens.add({ targets: t, alpha: 1, duration: 500 }); ok();
  }
  ruleIx(id) { return this.N.RULES.findIndex(r => r.id === id); }
  decide(a) { if (this.busy || this.talk) return; this.lock(true); this.pick(a); }

  /* ---------- 통이 내려오고 올라감 ---------- */
  async arrive(s) {
    const from = this.clock.get(); let to = mins(s.t); if (to < from - 1) to += 1440;
    if (to > from) await this.tw({ targets: { v: from }, v: to, duration: 1100, ease: 'Sine.inOut', onUpdate: (t, o) => this.clock.set(o.v) });
    this.clock.set(mins(s.t));
    ambience(0.8 + G.i / this.N.SLIPS.length * 0.5); this.song();
    if (s.ghost) { sfx('chill'); this.flicker(); if (s.ghost === 1) this.drawer.setAlpha(1); if (s.ghost > 1) this.ghost(s.ghost === 2 ? 0.7 : 1, s.ghost === 3); await this.wait(s.ghost > 1 ? 1500 : 600); }
    sfx('down');
    const c = this.can(PIPE.x, PIPE.mouth - 60, s.urgent).setAlpha(0);
    await this.wait(850); c.setAlpha(1); await this.tw({ targets: c, y: PIPE.rest, duration: 180, ease: 'Quad.in' });
    await this.wait(350);
    this.showRec(s, true);
    sfx('paper'); this.paper = this.makePaper(s).setPosition(PIPE.x, PIPE.rest - 14).setScale(0.12).setAngle(-14);
    this.tweens.add({ targets: c, alpha: 0, duration: 350, onComplete: () => c.destroy() });
    await this.tw({ targets: this.paper, x: PAPER.x, y: PAPER.y, scale: 1, angle: s.ghost ? 0.8 : -0.6, duration: 520, ease: 'Cubic.out' });
    if (s.rec.was || s.rec.illWas) { await this.wait(900); await this.morph(s); }
  }
  async leave(a, label) {
    await this.stamp(label, a === 'back' ? RED : 0x2f6a58);
    await this.wait(450); sfx('paper');
    await this.tw({ targets: this.paper, x: PIPE.x, y: PIPE.rest - 24, scale: 0.1, angle: -10, duration: 420, ease: 'Cubic.in' });
    this.paper.destroy(); this.paper = null; this.showRec(null);
    const c = this.can(PIPE.x, PIPE.rest, this.slip.urgent); sfx('up'); await this.wait(250);
    await this.tw({ targets: c, y: PIPE.mouth - 60, duration: 260, ease: 'Quad.in' }); c.destroy(); await this.wait(700);
  }
  can(x, y, red) {
    const k = red ? 'tube_red' : 'tube', art = hasArt(k), g = art ? this.add.image(x, y, k).setDisplaySize(50, 78).setDepth(6) : this.add.graphics({ x, y }).setDepth(6);
    if (!art) { g.fillStyle(red ? 0xd02f22 : 0x3d5a58).fillRoundedRect(-24, -38, 48, 12, 5).fillRoundedRect(-24, 26, 48, 12, 5); g.fillStyle(red ? 0xc4392c : 0xbfd4cd, red ? 0.95 : 0.85).fillRect(-20, -27, 40, 54); g.fillStyle(0xf0ecdc).fillRect(-11, -22, 20, 44); g.fillStyle(0xffffff, 0.4).fillRect(-17, -27, 5, 54); }
    // 관 안쪽은 가려 보이게
    const m = this.make.graphics().fillRect(0, PIPE.mouth, 300, 300); g.setMask(m.createGeometryMask()); return g;
  }

  /* ---------- 처방전 ---------- */
  makePaper(s) {
    const { w, h } = PAPER, x0 = -w / 2, y0 = -h / 2, rx = s.rx, c = this.add.container(0, 0).setDepth(10), g = this.add.graphics(), old = !!s.ghost && !this.N.NIGHT.living;
    const sh = this.add.graphics().fillStyle(0x000000, 0.4).fillRect(x0 + 7, y0 + 9, w, h), art = part(this, old ? 'rx_old' : 'rx_new', x0, y0, w, h); c.add(art ? [sh, art] : sh); if (!art) g.fillStyle(old ? 0xe6dcc0 : 0xf4f1e6).fillRect(x0, y0, w, h);
    if (old && !art) { g.fillStyle(0xc7b78e, 0.35).fillRect(x0, y0, w, 12).fillRect(x0, y0 + h - 16, w, 16).fillRect(x0, y0, 9, h); g.fillStyle(0xb59f6d, 0.16).fillEllipse(x0 + 320, y0 + 440, 120, 90); }
    g.lineStyle(2, 0x4b5553).lineBetween(x0 + 26, y0 + 88, x0 + w - 26, y0 + 88); g.lineStyle(1, 0x9aa19b); const num = this.nums, rows = s.letter ? [['보낸 사람', rx.name], ['병실', rx.room]] : [['환자', rx.name], ['병실', typeof rx.room === 'number' ? rx.room + '호' : rx.room], ...(num ? [['번호', rx.no ?? '비어 있음']] : []), ['병명', rx.ill], ['약', drug(rx.drug)], ['의사', rx.doctor]], rh = num ? 46 : 54;
    for (let i = 1; i <= rows.length; i++) g.lineBetween(x0 + 26, y0 + 88 + i * rh, x0 + w - 26, y0 + 88 + i * rh);
    c.add([g, txt(this, x0 + 26, y0 + 16, s.letter ? '쪽지' : '처방전', 36, INK, { fontStyle: '700' }), txt(this, x0 + w - 26, y0 + 18, HOSPITAL, 17, '#5b6460').setOrigin(1, 0), txt(this, x0 + w - 26, y0 + 44, rx.date, 21, INK).setOrigin(1, 0)]);
    rows.forEach(([k, v], i) => {
      const y = y0 + 88 + i * rh + rh / 2;
      c.add([txt(this, x0 + 28, y, k, 20, '#66706b').setOrigin(0, 0.5), fitIn(txt(this, x0 + (s.letter ? 130 : 96), y, String(v), 26, v === '비어 있음' ? '#a09a88' : INK, { fontStyle: '700' }).setOrigin(0, 0.5), w - 124)]);
    });
    if (s.urgent) c.add(this.seal(['긴급'], -8, y0 + 46, 0xc8281c));
    if (s.again) { const t = this.add.container(x0 + w - 74, y0 + h - 48).setAngle(5), q = this.add.graphics(), a = part(this, 'sticky', -90, -30, 180, 60); q.fillStyle(0x000000, 0.25).fillRect(-86, -26, 180, 60); if (!a) q.fillStyle(0xf2d45c).fillRect(-90, -30, 180, 60); t.add([q, ...(a ? [a] : []), txt(this, 0, 0, '안 왔어요', 38, '#4a3310', { fontFamily: HAND }).setOrigin(0.5)]); c.add(t); }
    if (s.order) { const e = y0 + h + (rx.memo ? 34 : 0), q = part(this, 'band', x0 - 8, e - 92, w + 16, 42) || this.add.graphics(); if (!hasArt('band')) { q.fillStyle(0x24324f).fillRect(x0 - 8, e - 92, w + 16, 42); q.lineStyle(2, 0xc9b06a).lineBetween(x0 - 8, e - 87, x0 + w + 8, e - 87).lineBetween(x0 - 8, e - 55, x0 + w + 8, e - 55); } c.add([q, txt(this, 0, e - 71, '원장 지시', 25, '#f1e6c4', { fontStyle: '700' }).setOrigin(0.5)]); }
    if (rx.memo) c.add(fitIn(txt(this, x0 + 30, y0 + (s.letter ? 230 : rows.length * rh + 94), rx.memo, s.letter ? 38 : 31, '#1f3a78', { fontFamily: HAND, lineSpacing: -2 }), w - 56).setAngle(-1.5));
    if (rx.stamp) c.add(this.seal(['의사 확인함', rx.stamp], s.order ? 96 : 70, y0 + (s.order ? 398 : rx.memo ? 470 : 440), RED));
    return c;
  }
  seal(lines, x, y, col, big = false) {
    const c = this.add.container(x, y).setAngle(-6), t = lines.map((l, i) => txt(this, 0, 0, l, big ? 40 : i ? 24 : 22, '#' + col.toString(16).padStart(6, '0'), { fontStyle: '700' }).setOrigin(0.5));
    const w = Math.max(...t.map(o => o.width)) + 34, lh = big ? 52 : 32, h = lines.length * lh + 14; t.forEach((o, i) => o.setY((i - (lines.length - 1) / 2) * lh));
    const a = plate(this, 'stamp', -w / 2, -h / 2, w, h, 10, 3), g = a || this.add.graphics(); if (a) a.setTint(col); else g.lineStyle(big ? 5 : 4, col, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, 6); c.add([g, ...t]); return c.setAlpha(0.9);
  }
  async stamp(label, col, sub) {
    const m = this.seal(sub ? [label, sub] : [label], 40, 20, col, true).setScale(1.7).setAlpha(0); this.paper.add(m);
    await this.tw({ targets: m, scale: 1, alpha: 0.92, duration: 130, ease: 'Quad.in' }); sfx('stamp'); this.cameras.main.shake(90, 0.0016);
  }

  /* ---------- 환자 기록 모니터 ---------- */
  buildMonitor() {
    const { x, y, w, h } = MON, g = this.add.graphics().setDepth(8);
    g.fillStyle(0x000000, 0.35).fillRoundedRect(x - 6, y + 2, w + 20, h + 14, 12); if (part(this, 'screen', x - 14, y - 14, w + 28, h + 28)?.setDepth(7.9)) g.clear(); else g.fillStyle(0x3b4644).fillRoundedRect(x - 10, y - 10, w + 20, h + 20, 12); g.fillStyle(0x0c1d1a).fillRoundedRect(x, y, w, h, 5);
    g.fillStyle(0x16342e).fillRect(x, y, w, 44); txt(this, x + 18, y + 22, '환자 기록', 22, '#a6dcc8', { fontStyle: '700' }).setOrigin(0, 0.5).setDepth(9);
    const ln = this.add.graphics().setDepth(9); ln.fillStyle(0x000000, 0.13); for (let i = y; i < y + h; i += 4) ln.fillRect(x, i, w, 1);
    this.rec = this.add.container(0, 0).setDepth(9);
  }
  showRec(s, type) {
    this.rec.removeAll(true); this.stateT = this.illT = null;
    if (!s || s.letter) { this.rec.add(txt(this, MON.x + 18, MON.y + 64, '다음 처방전을 기다리는 중', 20, '#4f8a77')); return; }
    const r = s.rec, rows = [['이름', r.age ? `${r.name}  ${r.age}세` : r.name], ['병실', typeof r.room === 'number' ? r.room + '호' : r.room], ...(this.nums ? [['번호', String(r.no ?? '없음')]] : []), ['병명', r.illWas || r.ill], ['상태', r.was || r.state], ['알레르기', r.allergy ? drug(r.allergy) : '없음'], ...(this.on('sent') ? [['나간 약', r.sent ? drug(r.sent) : '없음']] : [])];
    const gap = rows.length > 6 ? 32 : rows.length > 5 ? 38 : 45, fs = rows.length > 6 ? 24 : 26, py = PHOTO.y + PHOTO.h / 2;
    const fr = this.add.graphics(); fr.lineStyle(3, 0x3f6a5e).strokeRect(PHOTO.x - PHOTO.w / 2 - 2, PHOTO.y - PHOTO.h / 2 - 2, PHOTO.w + 4, PHOTO.h + 4); this.ph = this.add.image(PHOTO.x, PHOTO.y, 'photo_none'); this.setPhoto(r.photoWas || r.photo); this.rec.add([this.ph, fr]);
    if (type) { this.ph.setAlpha(0); this.tweens.add({ targets: this.ph, alpha: 1, duration: 500, delay: 200 }); }
    rows.forEach(([k, v], i) => {
      const y = MON.y + 68 + i * gap, a = txt(this, MON.x + 18, y, k, 20, '#6fae98').setOrigin(0, 0.5), b = fitIn(txt(this, MON.x + 122, y, v, fs, this.tint(k, v), { fontStyle: '700' }).setOrigin(0, 0.5), y - 16 < py ? MON.w - 246 : MON.w - 138);
      this.rec.add([a, b]); if (k === '상태') this.stateT = b; if (k === '병명') this.illT = b;
      if (type) for (const o of [a, b]) { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, duration: 120, delay: 90 * i }); }
    });
  }
  setPhoto(k) { this.ph.setTexture('photo_' + (k || 'none')).setDisplaySize(PHOTO.w, PHOTO.h); }
  tint(k, v) { return k === '상태' && v.includes('사망') ? '#e58a7c' : '#dff3e8'; }
  // 보고 있는 동안 상태가 바뀐다
  async morph(s) {
    const { was, state, ill, illWas } = s.rec; sfx('flick'); this.flicker();
    if (illWas) { for (const v of [ill, illWas, ill, illWas, ill]) { this.illT.setText(v); await this.wait(v === ill ? 190 : 120); } this.illT.setColor('#e58a7c'); await this.wait(700); } if (!was) return;
    const t = this.stateT;
    for (const v of [state, was, state, was, state]) { if (s.rec.photo) this.setPhoto(v === state ? s.rec.photo : s.rec.photoWas); t.setText(v).setColor(this.tint('상태', v)); await this.wait(v === state ? 170 : 110); }
    t.setText(state).setColor(this.tint('상태', state)); await this.wait(700);
  }

  /* ---------- 수칙 ---------- */
  buildRules() {
    this.ruleBits?.forEach(o => o.destroy()); const was = new Set(this.children.list), { x, y, w, h } = RULE, g = this.add.graphics().setDepth(8);
    g.fillStyle(0x000000, 0.35).fillRect(x + 5, y + 7, w, h); if (!part(this, 'rules', x, y, w, h)?.setDepth(8.1)) { g.fillStyle(0xddd8c4).fillRect(x, y, w, h); g.fillStyle(0x9c2f26).fillCircle(x + w / 2, y + 9, 6); }
    txt(this, x + 18, y + (this.N.RULES.length > 4 ? 8 : 14), '야간 근무 수칙', 23, INK, { fontStyle: '700' }).setDepth(9);
    const R = this.N.RULES, many = R.length > 4; this.rg = R.length > 6 ? [56, 25] : many ? [64, 28] : [70, 38];
    this.hl = this.add.graphics().setDepth(8.5);
    this.ruleT = R.map((r, i) => fitIn(txt(this, x + 18, y + this.rg[0] + i * this.rg[1], `${i + 1}. ${r.text}`, many ? 19 : 20, r.struck ? '#8d897b' : r.fresh ? '#7a1f18' : INK, r.fresh ? { fontStyle: '700' } : {}).setOrigin(0, 0.5), w - 34).setDepth(9));
    R.forEach((r, i) => { if (this.N.NIGHT.write && !G.i) this.ruleT[i].setAlpha(0); if (r.struck) { const t = this.ruleT[i]; this.add.rectangle(t.x - 4, t.y, t.displayWidth + 8, 3, RED).setOrigin(0, 0.5).setDepth(9.5); } });
    this.ruleBits = this.children.list.filter(o => !was.has(o));
  }
  // 벽에 붙은 표: 앓는 병과 쓰면 안 되는 약
  buildChart() {
    const L = this.N.NIGHT.chart; if (!L) return; const x = 146, y = 262, w = 200, h = 50 + L.length * 52, g = this.add.graphics().setDepth(3.5);
    g.fillStyle(0x000000, 0.3).fillRect(x + 4, y + 6, w, h); if (plate(this, 'warn', x, y, w, h, 8, 3, 34)?.setDepth(3.4)) g.setDepth(3.3); else g.fillStyle(0xe3dec9).fillRect(x, y, w, h).fillStyle(0x8f2b22).fillRect(x, y, w, 34); txt(this, x + w / 2, y + 17, '함께 쓰면 위험', 19, '#fff6ea', { fontStyle: '700' }).setOrigin(0.5).setDepth(3.6);
    L.forEach(([a, b], i) => { const t = y + 60 + i * 52; if (i) g.lineStyle(1, 0xa9a48f).lineBetween(x + 12, t - 26, x + w - 12, t - 26); fitIn(txt(this, x + w / 2, t - 12, a, 19, INK, { fontStyle: '700' }).setOrigin(0.5).setDepth(3.6), w - 20); fitIn(txt(this, x + w / 2, t + 12, '✕ ' + b, 19, '#a8281f', { fontStyle: '700' }).setOrigin(0.5).setDepth(3.6), w - 20); });
  }
  calm() { this.tweens.killTweensOf(this.hl); this.hl.clear(); }
  pulse(ids) {
    this.calm(); const [a, d] = this.rg; for (const i of ids) this.hl.fillStyle(0xd9a441, 0.5).fillRect(RULE.x + 8, RULE.y + a + i * d - d / 2 + 1, RULE.w - 16, d - 2);
    this.tweens.add({ targets: this.hl, alpha: { from: 0.35, to: 1 }, duration: 900, yoyo: true, repeat: -1 });
  }

  /* ---------- 불빛 ---------- */
  flicker() { const on = this.lamps.filter(l => l.on); if (!on.length) return; this.tweens.add({ targets: on.flatMap(l => [l.tube, l.glow]), alpha: 0.35, duration: 90, yoyo: true, repeat: 2, repeatDelay: 120 }); }
  async lampOff(k, now) {
    const l = this.lamps[[2, 0, 1][k]]; if (!l || !l.on) return; l.on = false;
    if (!now) { sfx('flick'); await this.tw({ targets: [l.tube, l.glow], alpha: 0.2, duration: 80, yoyo: true, repeat: 2 }); }
    l.glow.setAlpha(0); l.tube.setAlpha(1).setFillStyle(0x3a4745); this.tweens.add({ targets: this.dark, fillAlpha: (k + 1) * 0.15, duration: now ? 1 : 500 });
    if (!now) await this.wait(450);
  }

  /* ---------- 전화 ---------- */
  async ring() { sfx('ring'); await this.tw({ targets: this.phone, angle: { from: -2, to: 2 }, duration: 55, yoyo: true, repeat: 8 }); this.phone.setAngle(0); await this.wait(250); this.lift(true); }
  lift(v) { this.tweens.add({ targets: this.rcv, y: v ? -34 : 0, angle: v ? -9 : 0, duration: 160 }); }
  async call() {
    if (this.busy || this.talk) return; this.lock(true); this.called = true; this.lift(true); sfx('dial'); await this.wait(1100);
    if (this.slip.steps) sfx('steps');
    await this.say(this.slip.phone); this.lock(false);
  }

  /* ---------- 대사 ---------- */
  async say(lines) { for (const [who, s] of lines) await this.line(who, s); this.lift(false); }
  line(who, s) { return line(this, who, s); }

  /* ---------- 마지막 선택 ---------- */
  async finale(a) {
    this.calm(); const { FINAL, NIGHT, SLIPS } = this.N, L = FINAL[a], good = NIGHT.good || 'back', T = mins(this.slip.t) + 1440, spin = (from, to, ms) => this.tw({ targets: { v: from }, v: to, duration: ms, ease: 'Sine.inOut', onUpdate: (t, o) => this.clock.set(o.v) });
    if (good === 'send') {   // 다섯째 밤: 7층으로 약을 올려 보내는 것이 맞다
      if (a === 'send') {
        await this.say(L.slice(0, 1)); await this.cross(NIGHT.strike); await this.leave('send', '보냄'); await spin(T, T + 10, 1400); await this.ring(); await this.say(L.slice(1, 3)); this.warmUp(); await this.wait(1800); await this.say(L.slice(3));
      } else { await this.leave('back', '돌려보냄'); await this.say(L.slice(0, 1)); for (let k = 0; k < 3; k++) await this.lampOff(k); this.ghost(0); await spin(T, T + 30, 1800); await this.ring(); await this.say(L.slice(1)); await spin(T + 30, T, 2200); sfx('down'); await this.wait(1200); }
    } else if (a === 'send') {
      await this.leave('send', '보냄'); await this.say(L.slice(0, 1)); await spin(T, T + 30, 1600);
      for (let k = 0; k < 3; k++) await this.lampOff(k); this.ghost(0);
      await this.ring(); await this.say(L.slice(1)); const g1 = SLIPS.find(s => s.ghost); this.showRec(g1); this.stateT.setText(NIGHT.lost || '3년 전 사망').setColor('#e58a7c'); if (!NIGHT.lost) this.setPhoto(g1.rec.photo + '_closed'); sfx('flick'); await this.wait(900);
      await spin(T + 30, T, 2200); sfx('down'); await this.wait(1200);
    } else {
      await this.say(L.slice(0, 1)); await this.stamp('돌려보냄', RED, '이유: ' + NIGHT.reason); await this.wait(900);
      await this.say(L.slice(1, 2)); await this.cross(NIGHT.strike);
      sfx('up'); await this.tw({ targets: this.paper, x: PIPE.x, y: PIPE.rest - 24, scale: 0.1, duration: 600, ease: 'Cubic.in' }); this.paper.destroy(); this.showRec(null); await this.wait(900);
      await this.ring(); await this.say(L.slice(2, 3)); this.warmUp();
      await this.wait(1800); await this.say(L.slice(3));
    }
    const won = a === good; if (!won) music('bad'); if (won) { G.stage = 'morning'; mark(); }
    this.cameras.main.fadeOut(1200, 5, 9, 10); await this.wait(1300); won ? this.scene.start('Morning') : this.scene.start('Ending', { kind: 'send' });
  }
  async cross(id) { const r = this.ruleT[this.ruleIx(id)], ln = this.add.rectangle(r.x - 4, r.y, 1, 4, RED).setOrigin(0, 0.5).setDepth(9.5); sfx('paper'); await this.tw({ targets: ln, width: r.displayWidth + 8, duration: 600 }); await this.wait(500); }
  warmUp() {
    sfx('warm'); music('farewell'); this.tweens.add({ targets: this.fig, alpha: 0, duration: 2600 }); this.tweens.add({ targets: this.dark, fillAlpha: 0, duration: 2000 });
    this.lamps.forEach(l => { l.on = true; l.tube.setFillStyle(0xeaf7ee); this.tweens.add({ targets: l.glow, alpha: 1, duration: 1800 }); });
  }
}
