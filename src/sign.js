// 타이틀 간판의 불빛: 간판 색으로 은은하게 번지고, 꺼진 '은'이 지직거리며 켜졌다 꺼진다. 가끔 나머지가 모두 꺼지고 '죽은'만 남는다
// 조각 그림은 tools/art/sign.mjs가 만든다
import { hasArt } from './art.js';
import { sfx } from './audio.js';
const EUN = [0.1946, 0.0098, 0.2554, 0.5549];   // '은' 조각의 자리와 크기(간판에 대한 비율). sign.mjs가 알려 주는 값
const R = Math.random, pick = (a, b) => a + R() * (b - a);

export function lightSign(s, im, shade) {
  if (!['logo_eun', 'logo_eunglow', 'logo_glow', 'logo_dark'].every(hasArt) || s.sys.renderer.type !== Phaser.WEBGL) return;
  const k = im.scaleX, w = im.width * k, h = im.height * k, x = im.x, y = im.y - h / 2, ADD = Phaser.BlendModes.ADD, calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const put = (key, a, b, c, d) => s.add.image(a, b, key).setOrigin(0).setDisplaySize(c, d), dark = put('logo_dark', x, y, w, h);
  // '은'에서 번지는 빛(halo)은 글자 밑에 깐다. 위에 겹치면 '은'만 옆 글자보다 밝아진다
  const halo = put('logo_eunglow', x - w / 2, y - w / 2, w * 2, h + w).setBlendMode(ADD), eun = put('logo_eun', x + EUN[0] * w, y + EUN[1] * h, EUN[2] * w, EUN[3] * h);
  const glow = put('logo_glow', x - w / 2, y - w / 2, w * 2, h + w).setBlendMode(ADD), floor = put('logo_eunglow', 40, 400, 1300, 420).setBlendMode(ADD);   // floor: 바닥에 어리는 빛
  const L = s.sign = { main: 1, eun: 0, showMain: 1, showEun: 0, n: 0, what: '' }; let t = 0;
  const near = (a, b, ms, up, down) => a + (b - a) * Math.min(1, ms / (calm ? 500 : b > a ? up : down));   // 켜질 때는 확, 꺼질 때는 잔상이 남게
  const paint = (q, ms) => {
    t += ms; L.showMain = near(L.showMain, L.main, ms, 30, 90); L.showEun = near(L.showEun, L.eun, ms, 18, 75);
    const breath = 0.86 + 0.1 * Math.sin(t / 1500) + 0.04 * Math.sin(t / 410), m = L.showMain, e = L.showEun;
    dark.setAlpha(1 - m); eun.setAlpha(e); glow.setAlpha(breath * 0.8 * m); halo.setAlpha(e * 0.8); floor.setAlpha(breath * 0.4 * m + e * 0.08); shade.setAlpha((1 - m) * 0.5);
  };
  s.events.on('update', paint); s.events.once('shutdown', () => s.events.off('update', paint)); paint(0, 0);

  const wait = ms => new Promise(r => s.time.delayedCall(ms, r)), run = async (key, list) => { for (const [v, ms] of list) { if (v - L[key] > 0.35 && !calm) sfx('zap', key === 'eun' ? 0.5 + v * 0.5 : 1); L[key] = v; await wait(ms); } };
  const spark = () => run('eun', [[pick(0.3, 0.6), 50], [0, pick(70, 180)], [pick(0.2, 0.5), 45], [0, 0]]);   // 켜지려다 만다
  const catchOn = async hold => {   // 몇 번 지직거리다 들어온다
    if (!calm) await run('eun', [[0.45, 55], [0, 130], [0.75, 50], [0.08, pick(120, 320)], [0.55, 60], [0.1, 90], [0.9, 70], [0.35, 110]]);
    L.eun = 1; sfx('mains'); await wait(hold);
  };
  const die = () => calm ? run('eun', [[0, 900]]) : run('eun', [[0.55, 80], [1, 150], [0.25, 70], [0.8, pick(160, 420)], [0.3, 90], [0.5, 60], [0.14, pick(350, 800)], [0, 0]]);   // 흔들리다 희미하게 남았다가 꺼진다
  const onlyDead = async () => {   // 나머지가 꺼지고 '죽은'만 남는다
    L.what = '죽은'; await catchOn(1100); if (!calm) await run('main', [[0.6, 90], [1, 260]]); sfx('powerdown'); L.main = 0; await wait(2300);
    if (!calm) await run('main', [[0.35, 80], [0.05, 190], [0.6, 70], [0.2, 130]]); L.main = 1; await wait(260); await die();
  };
  (async () => {
    await wait(1700); let next = 3;   // 처음에는 20초 안쪽에 한 번, 그다음부터는 드물게
    for (;;) { L.n++; L.what = '은'; if (L.n > next) { next = L.n + 6 + Math.floor(R() * 4); await onlyDead(); } else if (L.n > 1 && R() < 0.35) await spark(); else { await catchOn(pick(700, 2800)); await die(); } L.what = ''; await wait(pick(1300, 4200)); }
  })();
}
