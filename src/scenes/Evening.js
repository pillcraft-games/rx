// 저녁 8시부터 출근하는 밤 10시까지: 병원 안을 돌아다니며 단서를 모으고 맞춘다. 시계는 살펴보거나 움직일 때만 흐른다
import { W, H, txt, button, fitIn } from '../ui.js';
import { beam, card } from '../ward.js';
import { drawPlace } from '../places.js';
import { dragOpen, dial } from '../hands.js';
import { patrol } from '../guard.js';
import { openDeduce } from '../deduce.js';
import { say } from '../talk.js';
import { sfx, ambience } from '../audio.js';
import { openSettings } from '../settings.js';
import { G, data, mark, finish, addClue, addPair } from '../main.js';
import { save, keep, opt } from '../store.js';
import { openPipes } from '../pipes.js';
import { makeTrail } from '../trail.js';
import { rush } from '../sneak.js';
import { MODES, half } from '../partner.js';
import { music } from '../music.js';
import { bar } from '../art.js';
const END = 120, zoneOf = p => p.zone ?? (p.floor === 7 ? '7층' : null), mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m - 1200; };
export const clock = m => `${20 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
// min 8시부터 지난 분, has 가진 물건, seen 살펴본 것, been 가 본 곳, clues·pairs 이번에 찾은 것, placed 그날 밤에 놓은 카드, round 다음 순찰, noise 자물쇠를 틀린 횟수
const fresh = E => ({ at: E.at, min: 0, has: [...(E.has || [])], batt: E.battery ?? null, trod: [], steps: {}, out: [], mode: 'watch', seen: [], been: [E.at], clues: [...(E.start || [])], pairs: [], placed: {}, open: [], tries: 0, round: 0, noise: 0, helped: false, hid: 0, moved: false, changed: false });

export default class Evening extends Phaser.Scene {
  constructor() { super('Evening'); }
  create() {
    if (window.NP_FAST) { this.time.timeScale = window.NP_FAST; this.tweens.timeScale = window.NP_FAST; }
    const N = data(); Object.assign(this, { N, E: N.EVE, st: G.eve ??= fresh(N.EVE), busy: true, menu: null, talk: null, setBox: null, book: null, pad: null, pull: null, hide: null, view: null, over: null, dots: [], glint: null, leaving: false, pipe: null, trail: null, warned: false, lead: null, sneaking: null, light: true, battT: null, battN: null, bLight: null, bPal: null });
    this.st.trod ??= []; this.st.steps ??= {}; this.st.out ??= []; this.st.mode ??= 'watch'; this.st.batt ??= N.EVE.battery ?? null;
    this.cameras.main.setBackgroundColor('#050809'); this.lamp = beam(this).setDepth(20); this.aim = { x: W / 2, y: H / 2 }; this.tag = this.add.container(0, 0).setDepth(26).setAlpha(0);
    this.grain = this.add.tileSprite(0, 0, W, H, 'grain').setOrigin(0).setDepth(60).setAlpha(0.05); this.time.addEvent({ delay: 90, loop: true, callback: () => this.grain.setTilePosition(Math.random() * 256, Math.random() * 256) });
    const g = this.add.graphics().setDepth(28); for (const [x, w] of [[14, 250], [274, 640]]) bar(this, g, x, 12, w, 58)?.setDepth(28);
    this.clockT = txt(this, 32, 41, '', 34, '#f3e7b8', { fontStyle: '700' }).setOrigin(0, 0.5).setDepth(29); this.leftT = txt(this, 250, 41, '', 18, '#a9b8b1', { align: 'right' }).setOrigin(1, 0.5).setDepth(29); this.goalT = txt(this, 292, 41, '', 22, '#e6ece0').setOrigin(0, 0.5).setDepth(29);
    this.bBack = button(this, 140, 676, 240, 56, '뒤로', () => this.back(), { size: 22 }).setDepth(30); this.bBook = button(this, 1032, 676, 150, 56, '수첩', () => this.notebook(), { size: 23, fill: 0x8f2b22 }).setDepth(30);
    this.bSet = button(this, 1190, 676, 130, 56, '설정', () => this.busy || openSettings(this, () => { mark(); G.on = false; this.scene.start('Title'); }), { size: 23 }).setDepth(30);
    this.input.on('pointermove', p => this.point(p)); this.input.on('pointerdown', p => { this.point(p); if (!this.free()) return; const d = this.under(p.x, p.y); if (d) this.light || !this.dark ? this.look(d.id) : this.toast('불을 켜야 보인다'); });
    ambience(0.4); this.time.addEvent({ delay: 15000, loop: true, callback: () => { if (this.dark && !this.setBox && !this.hide) sfx(['creak', 'wind', 'drip'][Math.floor(Math.random() * 3)]); } });
    this.st.open ??= []; for (const k of this.E.start || []) addClue(k);
    // 순찰 시간표를 본 뒤에는 다음 순찰을 보여 준다
    const nb = this.add.graphics(); const na = bar(this, nb, 926, 12, 340, 58); this.nextT = txt(this, 1096, 41, '', 22, '#f3c9a0', { fontStyle: '700' }).setOrigin(0.5); this.nextB = this.add.container(0, 0, [nb, ...(na ? [na] : []), this.nextT]).setDepth(28);
    // 정전: 배터리와 불 켜기·끄기 / 둘이서: 맡긴 일
    this.black = this.add.rectangle(0, 0, W, H, 0x010304, 0.9).setOrigin(0).setDepth(21).setVisible(false); this.edge = this.add.graphics().setDepth(23); this.leadG = this.add.graphics().setDepth(31).lineStyle(4, 0xbfe6d8).strokeRoundedRect(16, 644, 248, 64, 10).setVisible(false);
    if (this.E.battery) { const q = this.add.graphics().setDepth(28); bar(this, q, 276, 648, 206, 56)?.setDepth(28); this.battT = txt(this, 379, 676, '', 21, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5).setDepth(29); this.bLight = button(this, 574, 676, 160, 56, '불 끄기', () => this.free() && this.flash(!this.light), { size: 22 }).setDepth(30); }
    if (this.E.partner) { this.bPal = button(this, 470, 676, 390, 56, '', () => { if (!this.free()) return; this.st.mode = MODES[this.st.mode].next; mark(); this.paintPal(); this.toast(this.E.partner.name + ' 님이 ' + MODES[this.st.mode].tip); }, { size: 21, fill: 0x3f4a63 }).setDepth(30); this.paintPal(); }
    this.show(); this.lock(false); this.cameras.main.fadeIn(1000, 0, 0, 0); mark();
  }
  wait(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  tw(o) { return new Promise(r => this.tweens.add({ ...o, onComplete: r })); }
  free() { return !(this.busy || this.setBox || this.book || this.pad || this.pull || this.menu || this.hide || this.talk || this.pipe || this.sneaking); }
  // 불 켜기·끄기. 배터리는 어두운 곳에서 불을 켜고 움직이는 동안만 줄어든다
  flash(v) { if (v && this.st.batt <= 0) return this.toast('배터리가 없다. 1층이나 지하에서 충전하자'); this.light = v; sfx('click'); this.bLight.list[1].setText(v ? '불 끄기' : '불 켜기'); this.black.setVisible(this.dark && !v); }
  pal() { return this.E.partner && this.has('pal'); }
  paintPal() { this.bPal.setVisible(!!this.pal()); this.bPal.list[1].setText(`${this.E.partner.name}: ${MODES[this.st.mode].label}   (바꾸기)`); }
  // 원장이 방에 있는 시각인가
  boss(m = this.st.min) { return this.E.sneak?.in.find(([a, b]) => m >= mins(a) && m < mins(b)); }
  lock(v) { this.busy = v; for (const b of [this.bBack, this.bBook, this.bSet, this.bLight, this.bPal]) b?.enable(!v); if (v) { this.tag.setAlpha(0); this.over = null; } }
  point(p) { this.aim.x = p.x; this.aim.y = p.y; }
  get place() { return this.E.places[this.st.at]; }
  has(k) { return this.st.has.includes(k); }
  list() { return this.place.spots; }
  // 경비원이 경비실을 비웠나. 로비 그림과 의자가 이것을 따른다
  away(m = this.st.min) { return m >= mins(this.E.guard.leave || '20:20'); }
  box(d) { return this.st.moved && d.mv ? { ...d, ...d.mv } : d; }
  under(x, y) { return y > 644 || y < 74 || this.trail?.near(x, y) ? null   /* 따라갈 발자국 위에서는 발자국이 먼저 */ : this.list().map(d => this.box(d)).filter(d => Math.abs(x - d.x) < d.w / 2 + 6 && Math.abs(y - d.y) < d.h / 2 + 6).sort((a, b) => a.w * a.h - b.w * b.h)[0]; }
  // 조건에 따라 달라지는 자리(by)를 지금 내용으로
  now(d) { const k = d.by ? d.by.findIndex((q, i) => !(q.once && this.st.seen.includes(d.id + (i || '') + '@' + this.st.at)) && (q.has ? this.has(q.has) : q.got ? this.st.clues.includes(q.got) : q.with ? this.pal() : q.before ? this.st.min < mins(q.before) : q.clue ? this.st.clues.includes(q.clue) : q.trust ? !Object.values(save.fate[q.trust] || {}).includes(0) : true)) : 0, v = d.by ? { ...d, ...d.by[k] } : d; return { ...v, m: v.until ? Math.max(1, mins(v.until) - this.st.min) : v.m, clue: d.by ? v.gives : v.clue, key: d.id + (k || '') + '@' + this.st.at }; }

  /* ---------- 화면 ---------- */
  show() {
    const { st, place } = this; this.dark = !place.lit; this.view?.destroy(); this.dots.forEach(o => o.dot.destroy()); this.view = drawPlace(this, place, { ...st, away: this.away() }).setDepth(1); this.lamp.setVisible(this.dark); this.glint = null; this.black.setVisible(this.dark && !this.light); this.bPal && this.paintPal(); this.trail?.destroy(); this.trail = null; this.warned = false; this.drawEdge();
    const tr = place.trail; if (tr && (!tr.need || st.trod.includes(tr.need))) { this.trail = makeTrail(this, tr.pts, { from: st.steps[st.at], step: i => { st.steps[st.at] = i; this.hud(); mark(); }, done: () => this.trod(tr) }); if (st.trod.includes(st.at)) this.trail.show(); }
    this.dots = this.list().map(d => { const b = this.box(d); return { d, b, dot: this.add.graphics({ x: b.x, y: b.y }).setDepth(24).setAlpha(this.dark ? 0 : 1) }; }); this.paint(); this.hud();
    this.bBack.setVisible(!!place.back); if (place.back) fitIn(this.bBack.list[1].setText(`${this.E.places[place.back[0]].name}  ${place.back[1]}분`), 214); ambience(this.dark ? 0.6 : 0.3); music(place.lit ? 'eve' : 'dark', this.has('pal') || this.E.guard.times.length === 0 ? 0.3 : 0.6);
  }
  drawEdge() { const g = this.edge.clear(); g.lineStyle(3, 0xffd76a, 0.8); for (const d of this.list()) if (d.put && this.st.out.includes(d.id)) g.strokeRoundedRect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h, 6); }
  async trod(tr) { this.lock(true); this.st.steps[this.st.at] = tr.pts.length; this.hud(); sfx('chill'); this.toast('발자취를 끝까지 따라갔다'); await this.wait(1500); await say(this, tr.lines); this.st.trod.push(this.st.at); if (tr.gives && !this.st.clues.includes(tr.gives)) { this.st.clues.push(tr.gives); addClue(tr.gives); sfx('write'); this.toast('수첩에 적었다'); } await this.pass(3); this.hud(); mark(); if (!this.leaving) this.lock(false); }
  // 발자국을 두고 나가려 하면 한 번은 말린다. 한 번 더 누르면 나간다(따라간 데까지는 남는다)
  async stay() { const T = this.trail; if (!T || T.over || this.warned) return false; this.warned = true; this.lock(true); await say(this, [['', T.i ? `발자국이 아직 이어져 있다. 끝까지 따라가 보자. (${T.i}/${T.pts.length})` : '바닥에 발자국이 있다. 깜빡이는 발자국에 불빛을 대고 따라가 보자.']]); this.lock(false); return true; }
  // 다음 발자취가 있는 곳으로 가려면 지금 무엇을 눌러야 하나: 자리 이름, 'back', 없으면 null
  way(to) { const P = this.E.places, seen = [this.st.at], q = [[this.st.at, null]]; while (q.length) { const [at, by] = q.shift(); if (at === to) return by; for (const [k, v] of [...P[at].spots.filter(s => s.go).map(s => [s.go, s.id]), ...(P[at].back ? [[P[at].back[0], 'back']] : [])]) if (!seen.includes(k)) { seen.push(k); q.push([k, by || v]); } } return null; }
  paint() { for (const { d, b, dot } of this.dots) { const old = this.st.seen.includes(this.now(d).key) && !d.again, col = b.go ? 0x8fd0bb : 0xf3e7b8; dot.clear().fillStyle(0x0b1213, 0.6).fillCircle(0, 0, 14).lineStyle(2.5, old ? 0x8ba39b : col, old ? 0.6 : 1).strokeCircle(0, 0, 12); if (!old) dot.fillStyle(col); if (b.go) dot.fillStyle(col).fillTriangle(-4, -6, -4, 6, 6, 0); else if (!old) dot.fillCircle(0, 0, 4.5); } }
  hud() { const { st } = this, m = Math.min(END, st.min), l = END - m; this.clockT.setText(clock(m)); this.leftT.setText(`출근까지\n${l >= 60 ? Math.floor(l / 60) + '시간 ' : ''}${l % 60 || l < 60 ? l % 60 + '분' : ''}`).setColor(l <= 30 ? '#e58a7c' : '#a9b8b1'); fitIn(this.goalT.setText(this.goal()), 604); const to = this.aimNow().trod; this.lead = to && to !== st.at ? this.way(to) : null;
    if (this.battT) this.battT.setText(`배터리 ${Math.ceil(st.batt)}%`).setColor(st.batt < 15 ? '#e58a7c' : '#f3e7b8');
    if (this.E.sneak) { const b = this.boss(), n = this.E.sneak.in.find(q => mins(q[0]) > st.min); this.nextB.setVisible(this.has('sched')); this.nextT.setText(b ? `원장이 방에 있음 (${b[1]}까지)` : n ? `원장이 ${n[0]}에 돌아옴` : ''); return; }
    const T = this.E.guard.times.slice(st.round)[0]; this.nextB.setVisible(this.has('sched')); if (this.has('sched')) this.nextT.setText(T ? `다음 순찰 ${this.has('lure') && !st.lured && T[1] === '7층' ? '(따돌림) ' : ''}${T[0]} ${T[1]}` : '오늘 순찰은 끝났다'); }
  aimNow() { const { st, E } = this; return E.goals.find(q => q.clue ? !st.clues.includes(q.clue) : q.has ? !this.has(q.has) : q.been ? !st.been.includes(q.been) : q.trod ? !st.trod.includes(q.trod) : q.pairs ? st.pairs.length < E.pairs.length : true); }
  goal() { const { st, E } = this, g = this.aimNow(); return g.text + (g.pairs ? ` (${st.pairs.length}/${E.pairs.length})` : g.trod && g.trod === st.at ? ` (${st.steps[st.at] || 0}/${this.place.trail.pts.length})` : ''); }
  update(t, ms) {
    const act = this.free(), dt = Math.min(ms, 100) / 1000 * this.time.timeScale;
    if (act && this.dark && this.light && this.st.batt !== null) { this.st.batt = Math.max(0, this.st.batt - dt * (opt.easy ? 0.12 : 0.22)); const n = Math.ceil(this.st.batt); if (n !== this.battN) { this.battN = n; this.hud(); } if (!this.st.batt) { this.flash(false); sfx('flick'); this.toast('배터리가 다 됐다. 1층이나 지하에서 충전하자'); } }
    if (act && this.trail) this.trail.tick(dt, this.lamp.x, this.lamp.y);
    const l = this.lamp, k = 0.22; l.x += (this.aim.x - l.x) * k; l.y += (this.aim.y - l.y) * k;
    for (const o of this.dots) { const v = this.hide || this.dark && !this.light ? 0 : this.dark ? Math.max(0, Math.min(1, 1.25 - Math.hypot(o.b.x - l.x, o.b.y - l.y) / 270)) : 1; const lead = act && this.lead === o.d.id, wave = Math.sin(t / 260); o.dot.setAlpha((lead || this.glint === o.d.id) && !this.hide ? 0.6 + 0.4 * wave : v).setScale(lead ? 1.5 + 0.25 * wave : 1); }
    this.leadG.setVisible(act && this.lead === 'back').setAlpha(0.55 + 0.45 * Math.sin(t / 260));
    if (this.busy) return; const d = act && (this.light || !this.dark) ? this.under(this.aim.x, this.aim.y) : null, id = d?.id ?? null; if (id === this.over) return; this.over = id; this.input.setDefaultCursor(d ? 'pointer' : 'default'); this.tag.removeAll(true); this.tag.setAlpha(d ? 1 : 0);
    if (d) { const n = this.now(d), put = this.st.out.includes(d.id), cost = put ? '   제자리에 놓는다' : !n.m || !d.again && this.st.seen.includes(n.key) ? '' : `   ${this.cost(d, n.m)}분`, a = txt(this, 0, 0, n.name + cost, 22, '#f3f1e6', { fontStyle: '700' }).setOrigin(0.5), w = a.width + 30, g = this.add.graphics(); g.fillStyle(0x060b0c, 0.9).fillRoundedRect(-w / 2, -21, w, 42, 6); this.tag.add([g, a]).setPosition(Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, d.x)), Math.max(98, d.y - 46)); }
  }

  /* ---------- 살펴보기 ---------- */
  cost(d, m) { return this.pal() && this.st.mode === 'seek' && this.place.floor === 7 && !d.go ? half(m) : m; }
  async look(id) {
    const o = this.list().find(q => q.id === id); if (!o || !this.free()) return; const { st } = this;
    if (st.out.includes(id)) { st.out = st.out.filter(k => k !== id); sfx('paper'); this.drawEdge(); this.over = null; this.toast(o.name + ' 제자리에 두었다'); return mark(); }
    const stop = o.trod && !st.trod.includes(o.trod) || o.after && !st.seen.some(k => k.startsWith(o.after + '@')) ? o.wait : o.two && !(this.pal() && st.mode === 'seek') ? [['', this.pal() ? '너무 무겁다. 윤다정 님에게 [같이 찾기]를 부탁하면 옮길 수 있을 것 같다.' : '침대를 옮겨야 볼 수 있다. 혼자서는 움직이지 않는다.']] : null; if (stop) { this.lock(true); await say(this, stop); return this.lock(false); } let d = this.now(o); if (d.menu) { d = await this.choose(d.menu); if (!d) return; } const first = !st.seen.includes(d.key); this.lock(true); this.glint = null;
    if (d.go) {
      if (await this.stay()) return;
      if (d.code && !st.open.includes(d.go)) { sfx('elev'); await say(this, d.lock); if (await this.unlock(d) !== 'open') { this.lock(false); if (st.noise >= 3) st.noise = 0; await this.pass(d.m); return; } st.open.push(d.go); }
      if (d.need && !this.has(d.need)) { sfx('locked'); await say(this, d.locked); return this.lock(false); }
      if (this.E.places[d.go].owner && this.boss(st.min + d.m)) { await say(this, [['', '2층에 내리자 문틈으로 불빛이 보인다. 안에서 원장의 목소리가 들린다.'], ['', '지금은 들어갈 수 없다. 원장이 나간 뒤에 다시 오자.']]); await this.pass(1); return this.lock(false); }
      return this.go(d.go, d.m, st.been.includes(d.go) ? null : d.first); }
    let pages = d.look; for (const k of Object.keys(d.missed || {})) for (const n of Object.keys(d.missed[k])) if (save.fate[k]?.[n] === 0) pages = d.missed[k][n]; if (st.moved && d.mv) pages = d.mv.look;
    if (d.lock && first) { await say(this, d.lock); if (await this.unlock(d) !== 'open') { this.lock(false); if (st.noise >= 3) { st.noise = 0; await this.round(); } return; } sfx('drawer'); await this.wait(500); }
    if (d.play && first) { await say(this, d.intro); if (!await openPipes(this)) return this.lock(false); }
    if (d.charge) { st.batt = Math.min(100, st.batt + d.charge); this.battN = null; sfx('tick'); }
    const at = d.dragAt || 0; if (first && at) await this.read(pages.slice(0, at)); if (d.drag && first && !await dragOpen(this, d)) return this.lock(false); await this.read(first ? pages.slice(at) : pages);
    if (first) st.seen.push(d.key); if (d.give && !this.has(d.give)) { st.has.push(d.give); sfx(d.give === 'key' ? 'keys' : d.give === 'lure' ? 'up' : 'write'); this.toast(d.giveText || '7층 열쇠를 챙겼다'); if (d.give2) st.has.push(d.give2); this.show(); } if (d.tell) addClue(d.tell);
    if (d.clue && !st.clues.includes(d.clue)) { st.clues.push(d.clue); addClue(d.clue); sfx('write'); this.toast('수첩에 적었다'); }
    if (d.put && first) { st.out.push(id); this.drawEdge(); }
    this.paint(); await this.pass(first || d.again ? this.cost(d, d.m) : 0); if (!this.leaving) this.lock(false);
  }
  unlock(d) { return dial(this, { hint: d.hint, code: d.code ?? this.E.code, wrong: d.wrong, miss: (v, w, c) => this.miss(c, w) }); }
  async miss(c, w) { const { st } = this; if (w) { c.setVisible(false); sfx('chill'); await say(this, w); c.setVisible(true); return false; } st.noise++; if (!zoneOf(this.place)) return false; if (st.noise === 2) { c.setVisible(false); await say(this, [['', '덜컹거리는 소리가 복도까지 울린다. 한 번 더 틀리면 누가 올 것 같다.']]); c.setVisible(true); } return st.noise >= 3; }
  // 엘리베이터처럼 갈 곳을 고르는 자리
  choose(list) {
    return new Promise(done => {
      const c = this.menu = this.add.container(0, 0).setDepth(42), g = this.add.graphics(), z = this.add.zone(0, 0, W, H).setOrigin(0).setInteractive(), end = v => { c.destroy(); this.menu = null; done(v); }; z.on('pointerdown', (p, a, b, e) => e?.stopPropagation?.()); g.fillStyle(0x030607, 0.82).fillRect(0, 0, W, H);
      c.add([z, g, txt(this, W / 2, 190, '어디로 갈까', 32, '#f3f1e6', { fontStyle: '700' }).setOrigin(0.5), ...list.map((d, i) => button(this, W / 2, 280 + i * 92, 460, 72, `${d.name}   ${d.m}분`, () => end(d), { size: 27 })), button(this, W / 2, 300 + list.length * 92, 240, 58, '그만둔다', c.shut = () => end(null), { size: 23, fill: 0x5a2a25 })]); c.pick = go => end(list.find(d => d.go === go)); sfx('tick');
    });
  }
  async read(pages) {
    for (const p of pages) {
      let c = null, dim = null; if (p.card) { sfx('paper'); dim = this.add.rectangle(0, 0, W, H, 0x030607, 0.72).setOrigin(0).setDepth(39); c = card(this, p.card).setDepth(40).setAlpha(0); const y = c.y; c.y = y + 26; await this.tw({ targets: c, alpha: 1, y, duration: 260 }); }
      await say(this, p.lines); if (c) { await this.tw({ targets: [c, dim], alpha: 0, duration: 180 }); c.destroy(); dim.destroy(); }
    }
  }
  toast(s) { const t = txt(this, W / 2, 104, s, 25, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5).setDepth(45).setAlpha(0); t.setShadow(0, 2, '#000', 6); this.tweens.add({ targets: t, alpha: 1, duration: 300, yoyo: true, hold: 1500, onComplete: () => t.destroy() }); }

  /* ---------- 움직이기와 시간 ---------- */
  back() { const b = this.place.back; if (!b || !this.free()) return; if (this.trail && !this.trail.over && !this.warned) return this.stay(); if (this.place.owner && this.st.out.length) { this.lock(true); say(this, [['', '만진 물건이 흐트러진 채로 있다. 노란 테두리를 눌러 제자리에 두고 나가자.']]).then(() => this.lock(false)); return; } this.lock(true); this.go(b[0], b[1]); }
  async go(to, m, lines) {
    const { st } = this, a = this.place, b = this.E.places[to], cam = this.cameras.main, isNew = !st.been.includes(to); sfx(a.floor === 7 && b.floor === 7 || to === 'hall' ? 'door' : to === 'stairs' || st.at === 'stairs' ? 'climb' : 'elev'); if (to === 'hall' && isNew) sfx('unlock');
    cam.fadeOut(350, 0, 0, 0); await this.wait(420); st.at = to; if (isNew) st.been.push(to); this.show(); cam.fadeIn(500, 0, 0, 0); await this.wait(520); for (const L of [lines, isNew && b.first]) if (L) await say(this, L); await this.pass(m); if (!this.leaving) this.lock(false);
  }
  // 시간이 흐른다. 출근 시각이 되면 끝나고, 7층에 있을 때 순찰 시각이 되면 경비원이 온다
  async pass(m) {
    const { st, E } = this, was = this.away(); st.min = Math.min(END, st.min + m); this.hud(); mark(); if (st.min >= END) return this.timeup();
    if (!was && this.away() && this.place.art === 'lobby') { sfx('steps', 0.6); await this.wait(500); this.show(); await say(this, [['', '경비원이 손전등을 들고 순찰을 나갔다. 경비실에 "순찰 중" 팻말이 걸렸다.']]); }
    if (this.place.owner && this.boss()) return this.caughtBy();
    const T = E.guard.times.map(q => typeof q === 'string' ? [q, '7층'] : q), here = zoneOf(this.place); let hit = false; while (st.round < T.length && st.min >= mins(T[st.round][0])) hit = T[st.round++][1] === here || hit;
    this.hud(); if (!hit) return; if (here === '7층' && this.has('lure') && !st.lured) { st.lured = true; mark(); this.lock(true); sfx('steps'); await this.wait(900); sfx('down', 0.5); await say(this, E.guard.lure); return; } await this.round();
  }
  // 원장이 돌아온다: 만진 물건을 제자리에 두고 빠져나간다
  async caughtBy() {
    const { st, E } = this, cam = this.cameras.main; this.lock(true); this.edge.clear(); music('hide', 1); const L = this.list().filter(d => st.out.includes(d.id)), r = await rush(this, { items: L, restore: d => { st.out = st.out.filter(k => k !== d.id); } }); st.out = [];
    if (r === 'caught') { sfx('flick'); await say(this, E.guard.caught); st.min = Math.min(END, st.min + 30); } sfx('door'); cam.fadeOut(400, 0, 0, 0); await this.wait(450); st.at = E.at; this.show(); cam.fadeIn(500, 0, 0, 0); mark();
    if (r !== 'caught') await say(this, [['', '문을 닫고 돌아서는 순간, 엘리베이터가 2층에 섰다. 아슬아슬했다.']]); if (st.min >= END) return this.timeup(); this.lock(false);
  }
  async round() {
    const { st, E, place } = this, q = E.guard; this.lock(true); mark(); music('hide', 0.8); const r = await patrol(this, { ...(this.pal() ? MODES[st.mode].patrol : {}), hides: place.hides, door: place.door, hall: st.at === 'hall', nth: st.hid + (q.from || 0), help: !st.helped, dark: st.hid ? '' : q.dark });
    music('dark', 0.6);
    if (r === 'caught') { sfx('flick'); await say(this, q.caught); st.at = E.at; st.min = Math.min(END, st.min + 30); const cam = this.cameras.main; cam.fadeOut(400, 0, 0, 0); await this.wait(450); this.show(); cam.fadeIn(500, 0, 0, 0); mark(); if (st.min >= END) return this.timeup(); return this.lock(false); }
    if (r === 'helped') { st.helped = true; sfx('bell'); await say(this, q.help); } else await say(this, st.hid ? [['', '발소리가 멀어졌다. 다시 불을 켰다.']] : q.after);
    st.hid++; st.moved = true; st.min += 3; this.show(); mark();
    // 숨어 있던 동안 방이 조금 달라진다: 아직 못 찾은 단서가 있으면 그쪽에서 기척이 난다
    const d = this.list().find(o => o.clue && !st.clues.includes(o.clue)); if (d) { this.glint = d.id; sfx('rustle1'); await say(this, [['', `불을 켜자, ${d.name} 쪽에서 무언가 스치는 소리가 났다.`]]); }
    if (st.min >= END) return this.timeup(); this.lock(false);
  }

  /* ---------- 수첩, 끝 ---------- */
  notebook() { if (this.free()) this.openBook(); }
  openBook() { openDeduce(this, { E: this.E, CLUES: this.N.CLUES, st: this.st, change: i => { if (i !== undefined) addPair(this.E.room, i); this.hud(); mark(); }, solved: () => this.finale() }); }
  async timeup() {
    this.lock(true); const { st, E } = this, full = E.pairs.every(p => [[p.a, p.b], ...(p.also || [])].some(q => q.every(k => st.clues.includes(k)))); await say(this, E.timeup);
    // 필요한 단서를 다 모았으면, 문을 열기 전에 수첩을 한 번 더 맞춰 볼 수 있다
    if (full && !this.leaving) { await say(this, [['', '약제부 문을 열기 전에, 의자에 앉아 수첩을 다시 폈다.']]); this.openBook(); while (this.book) await this.wait(120); if (this.leaving) return; }
    this.leaving = true; finish(); this.cameras.main.fadeOut(1000, 0, 0, 0); await this.wait(1100); this.input.setDefaultCursor('default'); this.scene.start('Ending', { kind: 'open' });
  }
  // 그날 밤이 병실에서 짧게 되살아난다
  async finale() {
    this.leaving = true; this.lock(true); const { st, E } = this, n = E.night, cam = this.cameras.main; if (!save.solved.includes(G.night)) save.solved.push(G.night); keep(); sfx('door'); cam.fadeOut(700, 0, 0, 0); await this.wait(900);
    st.at = n.at || 'r' + E.room; this.light = true; this.show(); this.trail?.destroy(); this.trail = null; this.edge.clear(); this.bLight?.setVisible(false); this.bPal?.setVisible(false); this.battT?.setVisible(false); music('past', 0.5); this.dots.forEach(o => o.dot.destroy()); this.dots = []; this.nextB.setAlpha(0); [this.bBack, this.bBook, this.bSet].forEach(b => b.setVisible(false)); this.aim = { x: 520, y: 400 }; cam.fadeIn(1200, 0, 0, 0); await say(this, n.intro);
    const tint = this.add.rectangle(0, 0, W, H, 0x2a4a5a, 0).setOrigin(0).setDepth(18); this.tweens.add({ targets: tint, alpha: 1, fillAlpha: 0.32, duration: 1200 }); this.tweens.add({ targets: this.lamp, alpha: 0.72, duration: 1200 }); this.goalT.setText('3년 전, 그날 밤'); this.leftT.setText('');
    for (const [i, l] of n.play.entries()) { this.clockT.setText(n.slots[i][0]); sfx(n.sounds[i]); await this.wait(500); await say(this, [l]); }
    await this.wait(700); sfx('flick'); cam.flash(260, 8, 12, 12); this.clockT.setText(clock(Math.min(END, st.min))); this.goalT.setText(E.label || `${E.room}호`); st.changed = true; tint.destroy(); this.view.destroy(); this.view = drawPlace(this, this.place, st).setDepth(1); sfx('hanger'); this.tweens.add({ targets: this.lamp, alpha: 0.55, duration: 2600 }); await this.wait(900); music('farewell', 0.7); await say(this, n.after); sfx('warm');
    finish(); cam.fadeOut(1600, 0, 0, 0); await this.wait(1700); this.input.setDefaultCursor('default'); this.scene.start('Ending', { kind: 'solved' });
  }
}
