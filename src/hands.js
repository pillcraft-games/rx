// 손으로 하는 일: 가까이 당겨 본 화면에서 끌기(서랍·베개·종이), 번호를 돌려 맞추는 자물쇠. 마우스와 손가락이 똑같이 한다
import { W, H, HAND, txt, button } from './ui.js';
import { sfx } from './audio.js';
import { part } from './art.js';
const K = 1.5, Z = 2.3;   // K: 찍어 두는 그림의 배율, Z: 가까이 본 배율
const DIR = { up: [0, -1], down: [0, 1], side: [1, 0] }, FAR = 130;
// 끝까지 끌면 true, 그만두면 false
export function dragOpen(s, d) {
  return new Promise(done => {
    const key = 'closeup', [cx, cy, cw, ch] = d.cut, [dx, dy] = DIR[d.drag], c = s.pull = s.add.container(0, 0).setDepth(41);
    if (s.textures.exists(key)) s.textures.remove(key); const t = s.textures.addDynamicTexture(key, W * K, H * K); s.view.setScale(K); t.draw(s.view); s.view.setScale(1);
    // 화면에 보일 네모: 끌 조각이 가운데 오게
    const vw = 900 / Z, vh = 440 / Z, vx = Phaser.Math.Clamp(cx + cw / 2 - vw / 2, 0, W - vw), vy = Phaser.Math.Clamp(cy + ch / 2 - vh / 2, 0, H - vh), ox = 190 - vx * Z, oy = 96 - vy * Z;
    const pic = (x, y, w, h, n) => { t.add(n, 0, x * K, y * K, w * K, h * K); return s.add.image(ox + x * Z, oy + y * Z, key, n).setOrigin(0).setScale(Z / K); };
    const g = s.add.graphics(), z = s.add.zone(0, 0, W, H).setOrigin(0).setInteractive({ useHandCursor: true });
    g.fillStyle(0x030607, 0.96).fillRect(0, 0, W, H); const back = pic(vx, vy, vw, vh, 'back'), hole = s.add.rectangle(ox + cx * Z, oy + cy * Z, cw * Z, ch * Z, d.under ?? 0x0a1112).setOrigin(0), piece = pic(cx, cy, cw, ch, 'piece'), px = piece.x, py = piece.y;
    const lip = s.add.rectangle(px, py, cw * Z, ch * Z).setOrigin(0).setStrokeStyle(3, 0xf3e7b8, 0.8), fr = s.add.graphics().lineStyle(3, 0x5d7772, 0.9).strokeRect(190, 96, 900, 440);
    const arrow = s.add.graphics({ x: px + cw * Z / 2, y: py + ch * Z / 2 }); arrow.fillStyle(0xf3e7b8).fillTriangle(30, 0, 6, -16, 6, 16).fillRect(-26, -5, 34, 10).setRotation(Math.atan2(dy, dx)); s.tweens.add({ targets: arrow, x: arrow.x + dx * 34, y: arrow.y + dy * 34, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    c.add([z, g, back, hole, piece, lip, fr, arrow, txt(s, W / 2, 56, d.dragName, 28, '#f3f1e6', { fontStyle: '700' }).setOrigin(0.5)]);
    let from = null, v = 0, last = 0; const put = n => { v = Phaser.Math.Clamp(n, 0, FAR); piece.setPosition(px + dx * v, py + dy * v); lip.setPosition(piece.x, piece.y); };
    const end = ok => { s.input.off('pointermove', mv); s.input.off('pointerup', up); s.tweens.killTweensOf(arrow); c.destroy(); s.pull = null; done(ok); };
    const mv = p => { if (!from || !p.isDown) return; put(from[2] + (p.x - from[0]) * dx + (p.y - from[1]) * dy); if (Math.abs(v - last) > 26) { last = v; sfx(d.drag === 'side' ? 'rustle1' : 'scrape'); } if (v >= FAR) { from = null; sfx(d.drag === 'down' ? 'drawer' : 'paper'); s.time.delayedCall(180, () => end(true)); } };
    const up = () => { if (!from) return; from = null; s.tweens.add({ targets: { v }, v: 0, duration: 160, onUpdate: (q, o) => c.active && put(o.v) }); };
    z.on('pointerdown', (p, a, b, e) => { e?.stopPropagation?.(); if (v < FAR) { from = [p.x, p.y, v]; arrow.setVisible(false); } }); s.input.on('pointermove', mv); s.input.on('pointerup', up);
    const stop = button(s, W / 2, 604, 240, 60, '그만둔다', c.shut = () => end(false), { size: 24, fill: 0x5a2a25 }); c.add(stop); s.pull.finish = () => end(true); sfx('tick');
  });
}
// 숫자 네 개를 돌려 맞춘다. 돌아오는 값: 'open' / 'quit'. miss()는 틀릴 때마다 부른다
export function dial(s, { hint, code, wrong = {}, miss }) {
  return new Promise(done => {
    const c = s.pad = s.add.container(0, 0).setDepth(42), g = s.add.graphics(), z = s.add.zone(0, 0, W, H).setOrigin(0).setInteractive(), n = [0, 0, 0, 0]; let hold = null, busy = false;
    g.fillStyle(0x030607, 0.95).fillRect(0, 0, W, H); const body = part(s, 'lock', W / 2 - 280, 79, 560, 411); if (!body) { g.lineStyle(34, 0x9aa6a0).beginPath().arc(W / 2, 214, 118, Math.PI, 0).strokePath(); g.fillStyle(0x59686a).fillRoundedRect(W / 2 - 280, 210, 560, 280, 26); g.lineStyle(3, 0x9fb0aa, 0.6).strokeRoundedRect(W / 2 - 280, 210, 560, 280, 26); }
    c.add([z, g, ...(body ? [body] : []), txt(s, W / 2, 244, hint, 26, '#e9dfba', { fontFamily: HAND, fontSize: '40px' }).setOrigin(0.5)]);
    const cols = n.map((_, i) => { const x = W / 2 - 180 + i * 120, b = s.add.graphics(); b.fillStyle(0x0d1516).fillRoundedRect(x - 48, 282, 96, 180, 10); b.fillStyle(0xd9dccd).fillRect(x - 42, 338, 84, 68); const f = (y, sz, a) => txt(s, x, y, '', sz, a === 1 ? '#1d2526' : '#8fa09a', { fontStyle: '700' }).setOrigin(0.5), t = [f(310, 30, 0), f(372, 54, 1), f(436, 30, 0)]; c.add([b, ...t]); return { x, t }; });
    const draw = i => { const { t } = cols[i]; t[0].setText((n[i] + 9) % 10); t[1].setText(n[i]); t[2].setText((n[i] + 1) % 10); }; n.forEach((_, i) => draw(i));
    const turn = (i, d) => { n[i] = (n[i] + d + 10) % 10; draw(i); sfx('tick'); }, near = p => p.y > 270 && p.y < 474 ? cols.findIndex(q => Math.abs(p.x - q.x) < 56) : -1;
    z.on('pointerdown', (p, a, b, e) => { e?.stopPropagation?.(); const i = near(p); if (i >= 0 && !busy) hold = { i, y: p.y, far: false }; });
    const mv = p => { if (!hold || !p.isDown) return; const d = p.y - hold.y; if (Math.abs(d) >= 34) { turn(hold.i, d > 0 ? -1 : 1); hold.y += Math.sign(d) * 34; hold.far = true; } }, up = p => { if (hold && !hold.far) turn(hold.i, p.y < 372 ? -1 : 1); hold = null; };
    s.input.on('pointermove', mv); s.input.on('pointerup', up);
    const end = v => { s.input.off('pointermove', mv); s.input.off('pointerup', up); c.destroy(); s.pad = null; done(v); };
    const pull = async () => {
      if (busy) return; busy = true; const v = n.join(''); if (v === code) { sfx('unlock'); s.time.delayedCall(450, () => end('open')); return; }
      sfx('locked'); await new Promise(r => s.tweens.add({ targets: c, x: 10, duration: 50, yoyo: true, repeat: 3, onComplete: r })); c.x = 0; const over = await miss?.(v, wrong[v], c); busy = false; if (over) end('quit');
    };
    c.add([button(s, W / 2 - 130, 560, 230, 66, '당겨 본다', pull, { size: 26 }), button(s, W / 2 + 130, 560, 230, 66, '그만둔다', c.shut = () => { if (!busy) end('quit'); }, { size: 24, fill: 0x5a2a25 }), txt(s, W / 2, 512, '숫자를 위아래로 밀어 돌린다', 20, '#a9b8b1').setOrigin(0.5)]);
    Object.assign(c, { code, set: v => { [...v].forEach((q, i) => { n[i] = +q; draw(i); }); }, pull });
  });
}
