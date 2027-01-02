// 경비원 순찰: 발소리가 다가온다 → 숨을 곳을 고른다 → 빛이 지나가는 동안 누른 채로 숨을 참는다
// 돌아오는 값: 'safe' 무사함 / 'helped' 들킬 뻔했는데 누가 벨을 울려 줌 / 'caught' 들킴
import { hallOff } from './ward.js';
import { W, H, txt, button } from './ui.js';
import { sfx } from './audio.js';
import { opt } from './store.js';
import { hasArt } from './art.js';
// 순찰 차례마다, 숨는 곳마다 빛이 지나가는 [시작 초, 머무는 초]. 앞은 낮은 곳: 여러 번 짧게, 뒤는 옆: 한 번 길게. 갈수록 쉴 틈이 줄어든다
export const SWEEPS = [
  [[[2.6, 2.1], [6.6, 2.1], [10.6, 2.4]], [[3, 4.2], [9.4, 1.8]]],
  [[[2, 2.6], [5.8, 1.6], [8.4, 2.8]], [[2.4, 4.6], [9, 2.6]]],
  [[[2.4, 1.6], [5, 1.8], [7.8, 3.4]], [[3.4, 2], [6.6, 4.4]]],
];
export const AIR = 6.2, REST = 2.4;   // 참을 수 있는 초, 쉴 때 차오르는 빠르기
const NOTE = ['빛이 여러 번 짧게 지나간다', '빛이 한 번 길게 머문다'];
export function patrol(s, { hides, door = [1290, 390], help, dark, hall, nth = 0, lead = 1, air: lung = 1, ease = false, call = '발소리가 다가온다. 숨어야 한다.' }) {
  return new Promise(done => {
    const c = s.add.container(0, 0).setDepth(35), slow = opt.easy ? 1.8 : 1, warn = 9 * slow * lead, MAX = AIR * lung; let t = 0, step = 0, mode = 'warn', pick = 0, air = AIR * lung, noise = 0, gasp = 0, beat = 0, was = false;
    if (!s.textures.exists('glow')) { const q = s.textures.createCanvas('glow', 256, 256), x = q.getContext(), r = x.createRadialGradient(128, 128, 6, 128, 128, 128); r.addColorStop(0, 'rgba(255,238,190,1)'); r.addColorStop(0.35, 'rgba(255,226,160,.5)'); r.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = r; x.fillRect(0, 0, 256, 256); q.refresh(); }
    const pic = hall && hasArt('hall7_guard') ? s.add.image(W / 2, H / 2, 'hall7_guard') : null; if (pic) pic.setScale(Math.max(W / pic.width, H / pic.height));
    const lit = pic && s.add.container(0, 0, [pic, hallOff(s)]).setAlpha(0);
    const black = s.add.rectangle(0, 0, W, H, 0x010304, 0).setOrigin(0), glow = s.add.image(door[0], door[1], 'glow').setScale(3).setAlpha(0).setBlendMode('ADD'), cover = s.add.graphics().setAlpha(0), red = s.add.rectangle(0, 0, W, H, 0x7a1510, 0).setOrigin(0);
    const say = txt(s, W / 2, 120, call, 32, '#f3e7b8', { fontStyle: '700' }).setOrigin(0.5), bar = s.add.graphics(), tip = txt(s, W / 2, 634, '', 24, '#e6ece0', { fontStyle: '700' }).setOrigin(0.5), feel = txt(s, W / 2, 250, '', 26, '#b9c7c2', { align: 'center' }).setOrigin(0.5).setAlpha(0);
    c.add([lit, black, glow, cover, red, say, bar, tip, feel].filter(Boolean)); sfx('steps', 0.5);
    const bs = hides.map((n, i) => { const b = button(s, W / 2 + (i ? 230 : -230), 350, 400, 92, n, () => hide(i), { size: 32 }); c.add([b, txt(s, b.x, 424, NOTE[i], 21, '#c8d6cf').setOrigin(0.5)]); return b; });
    const S = s.hide = { mode, danger: false, hold: null, pick: i => hide(i) };
    function hide(i) {
      if (mode !== 'warn') return; mode = S.mode = 'hide'; pick = i; t = 0; step = 0; sfx('rustle'); say.setText(''); c.list.filter(o => o.y === 424 || bs.includes(o)).forEach(o => o.setVisible(false)); bar.clear(); s.lamp?.setVisible(false);
      black.setAlpha(1); black.setFillStyle(0x010304, 0.9); cover.fillStyle(0x000000, 1); i ? cover.fillRect(0, 0, W * 0.4, H).fillGradientStyle(0, 0, 0, 0, 1, 0, 1, 0).fillRect(W * 0.4, 0, 90, H) : cover.fillRect(0, 0, W, H * 0.44).fillGradientStyle(0, 0, 0, 0, 1, 1, 0, 0).fillRect(0, H * 0.44, W, 80); cover.setAlpha(1);
      tip.setText('빛이 다가오면 화면을 누른 채로 숨을 참는다'); if (dark) { feel.setText(dark); s.tweens.add({ targets: feel, alpha: 1, duration: 900, delay: 500, hold: 2600, yoyo: true }); }
    }
    const end = r => { s.events.off('update', tick); s.events.off('shutdown', off); s.tweens.killTweensOf(feel); s.hide = null; s.lamp?.setVisible(s.dark ?? true); c.destroy(); done(r); }, off = () => s.events.off('update', tick);
    // 화면이 느려도 결과가 같도록 잘게 나누어 계산한다
    function tick(_, ms) { let r = Math.min(ms, 100) / 1000 * s.time.timeScale; while (r > 0 && s.hide === S) { const d = Math.min(r, 1 / 50); r -= d; part(d); } }
    function part(dt) {
      t += dt;
      if (mode === 'warn') {
        const k = Math.min(1, t / warn); glow.setAlpha(k * (lit ? 0.08 : 0.5)); lit?.setAlpha(Math.min(1, k * 1.6)); bar.clear().fillStyle(0x0b1213, 0.8).fillRoundedRect(W / 2 - 240, 160, 480, 14, 7).fillStyle(0xe0a45a).fillRoundedRect(W / 2 - 240, 160, 480 * (1 - k) + 1, 14, 7); if (t > step * 3 + 3) { step++; sfx('steps', 0.5 + step * 0.25); }
        if (k >= 1) end('caught'); return;
      }
      const L = SWEEPS[ease ? 0 : Math.min(nth, SWEEPS.length - 1)][pick], [t0, len] = L.find(([a, b]) => t < a + b + 0.6) || [99, 1], u = (t - t0) / len, near = u > -0.35 && u < 1.2 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (u + 0.35) / 1.55))) : 0, danger = S.danger = u > 0 && u < 1;
      const hold = air > 0 && gasp <= 0 && ((S.hold === 'auto' ? u > -0.12 && u < 1 : S.hold) ?? s.input.activePointer.isDown); if (hold !== was) { was = hold; sfx(hold ? 'breathIn' : 'breathOut'); }
      glow.setPosition(door[0] + (pick ? 60 - 500 * u : -900 * Math.min(1, Math.max(0, u)) + 40), door[1] + (pick ? 0 : 150)).setAlpha(near * (lit ? 0.55 : 0.95)).setScale(2.4 + near * 1.6); black.setFillStyle(0x010304, 0.92 - near * 0.3); lit?.setAlpha(near * 0.75);
      air = Math.min(MAX, air + (hold ? -dt : dt * REST)); gasp -= dt; if (air <= 0 && was) { gasp = 1; noise += 0.45; sfx('gasp'); was = false; }
      if (danger && !hold && u * len > 0.3) noise += dt / (1.2 * slow); else noise = Math.max(0, noise - dt * 0.05);
      beat -= dt; if (beat < 0) { beat = danger ? 0.62 : 1.1; sfx('heart', danger ? 1 : 0.5); } if (t > step * 3) { step++; sfx('steps', 0.4 + near * 0.8); }
      red.setFillStyle(0x7a1510, Math.min(0.4, noise * 0.42)); tip.setText(gasp > 0 ? '숨이 찼다' : danger ? (hold ? '숨을 참고 있다' : '지금, 누른 채로 숨을 참는다') : hold ? '빛이 멀어지면 놓고 숨을 쉰다' : t0 < 99 ? '빛이 다가오면 화면을 누른 채로 숨을 참는다' : '발소리가 멀어진다');
      bar.clear().fillStyle(0x0b1213, 0.85).fillRoundedRect(W / 2 - 200, 664, 400, 18, 9).fillStyle(air < 1.6 ? 0xc65b4a : 0x8fd0bb).fillRoundedRect(W / 2 - 200, 664, Math.max(10, 400 * air / MAX), 18, 9);
      if (noise > 0.7 && help) return end('helped'); if (noise >= 1) return end('caught'); const z = L[L.length - 1]; if (t > z[0] + z[1] + 1.3) end('safe');
    }
    s.events.on('update', tick); s.events.once('shutdown', off);
  });
}
