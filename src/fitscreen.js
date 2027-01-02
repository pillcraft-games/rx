// 게임 자리(#game)를 지금 화면에 꼭 맞춘다 (웹·홈 화면 앱·휴대폰 앱 공통).
// - 노치, 둥근 모서리, 홈 바를 피한 안쪽에서 가장 큰 16:9 네모를 구해 가운데에 둔다 → 어떤 폰에서도 잘리지 않는다
// - 늘 가로로만 나온다: 터치 화면이 세로면 게임을 90도 눕힌다. 그래서 '화면 회전 잠금'을 켠 폰도 눕혀 들기만 하면 된다
// - 아이폰은 폰을 돌린 직후 크기와 여백을 잠깐 옛날 값으로 알려 주거나 페이지를 조금 확대한 채 남기기도 한다.
//   그래서 여러 번 다시 재고, 알려 준 크기 가운데 작은 것을 쓰고, 확대가 남았으면 푼다
import { W, H } from './ui.js';

const APP = !!window.Capacitor?.isNativePlatform?.() || navigator.standalone === true || !!window.matchMedia?.('(display-mode: standalone)').matches;
const IPHONE = /iPhone|iPod/.test(navigator.userAgent);
const touchy = () => !!window.matchMedia?.('(pointer: coarse)').matches;
let game = null, probe = null, last = '', timers = [];
export const box = { x: 0, y: 0, w: W, h: H, turned: false };   // 화면 위의 게임 자리. turned면 (x, y)는 눕힌 게임의 왼쪽 위 = 화면의 오른쪽 위

// 노치·홈 바 여백 (CSS만 아는 값이라 안 보이는 상자로 잰다)
function insets() {
  if (!probe) {
    probe = document.createElement('div'); const v = k => `max(env(safe-area-inset-${k},0px),var(--safe-area-inset-${k},0px))`;
    probe.style.cssText = `position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:${v('top')} ${v('right')} ${v('bottom')} ${v('left')}`;
    document.body.appendChild(probe);
  }
  const c = getComputedStyle(probe), n = k => parseFloat(c[k]) || 0;
  return { t: n('paddingTop'), r: n('paddingRight'), b: n('paddingBottom'), l: n('paddingLeft') };
}

// 아이폰 홈 화면 앱: 세로인 채 열리면 위에 시계·배터리 줄이 뜨고, 화면 길이와 여백을 가로일 때와 다르게 알려 준다(돌리면 낫는다).
// 이 앱은 늘 화면 전체를 쓰므로 그 값 대신 폰 화면 크기와 정해 둔 여백을 쓴다 → 세로·가로, 시계 줄이 있든 없든 늘 같은 자리·같은 크기
function iphoneApp(long, short, i) {
  const notch = long / short > 2; return { L: long, S: short, side: notch ? Math.max(47, i.l, i.r, i.t) : 20, t: 12, b: notch ? 21 : 0 };
}

function measure() {
  const vv = window.visualViewport, z = vv?.scale || 1; let w = window.innerWidth, h = window.innerHeight;
  if (vv) { w = Math.min(w, vv.width * z); h = Math.min(h, vv.height * z); }
  const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height), wide = w >= h;
  if (APP && long && short) { w = Math.min(w, wide ? long : short); h = Math.min(h, wide ? short : long); }
  const turned = !wide && touchy(), i = insets();
  // 게임을 눕힌 방향에서 본 여백: 게임의 왼쪽은 화면의 위, 게임의 위는 화면의 오른쪽
  let [L, S, l, r, t, b] = turned ? [h, w, i.t, i.b, i.r, i.l] : [w, h, i.l, i.r, i.t, i.b], side = Math.max(l, r);   // 양옆은 큰 쪽으로 똑같이 → 어느 쪽으로 돌려도 같은 자리
  if (APP && IPHONE && long && short && (wide || turned)) { ({ L, S, side, t, b } = iphoneApp(long, short, i)); w = turned ? S : L; }
  const size = () => { const k = Math.min((L - side * 2) / W, (S - t - b) / H); return [Math.max(1, W * k), Math.max(1, H * k)]; };
  let [gw, gh] = size();
  // 아이폰은 가로일 때 화면 맨 위 10px쯤의 터치를 웹에 넘기지 않는 일이 있다 → 게임 맨 윗줄을 그 아래로 내린다
  if (IPHONE && wide && t + (S - t - b - gh) / 2 < 12) { t = 12; [gw, gh] = size(); }
  const u = (L - gw) / 2, v = t + (S - t - b - gh) / 2;
  return { x: turned ? w - v : u, y: turned ? u : v, w: gw, h: gh, turned, z };
}

// 확대가 남아 있으면 화면 설정을 다시 써서 1배로 돌린다 (앱에서만: 웹에서 일부러 확대한 것은 그대로)
function unzoom(z) {
  if (!APP || Math.abs(z - 1) < 0.01) return; const m = document.querySelector('meta[name=viewport]'); if (!m) return;
  const keep = m.content; m.content = keep + ',minimum-scale=1'; setTimeout(() => { m.content = keep; }, 50);
}

export function refit(force = false) {
  const el = document.getElementById('game'); if (!el) return;
  const a = measure(); unzoom(a.z); if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  const key = [a.x, a.y, a.w, a.h, a.turned].map(v => typeof v === 'number' ? Math.round(v * 10) / 10 : v).join();
  if (key !== last) {
    last = key; force = true; Object.assign(box, a);
    Object.assign(el.style, { position: 'fixed', left: a.x + 'px', top: a.y + 'px', width: a.w + 'px', height: a.h + 'px', transformOrigin: '0 0', transform: a.turned ? 'rotate(90deg)' : 'none' });
  }
  if (force && game?.canvas && game.scale) { game.scale.getParentBounds(); game.scale.refresh(); }
}

export function settle() { timers.forEach(clearTimeout); timers = [0, 60, 150, 300, 500, 800, 1200, 2000].map((ms, i) => setTimeout(() => refit(i === 3 || i === 6), ms)); }

// 게임을 만들기 전에 한 번: 불러오는 화면도 같은 자리에 나오게
export function initFit() {
  ['resize', 'orientationchange', 'pageshow'].forEach(e => window.addEventListener(e, settle));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) settle(); });
  window.visualViewport?.addEventListener('resize', settle); screen.orientation?.addEventListener?.('change', settle);
  setInterval(() => refit(), 1000);   // 신호가 아예 안 오는 경우
  refit(); settle();
}

// 게임이 만들어진 뒤: 크기는 위에서 정한 자리를 그대로 쓰고, 누른 자리는 눕힌 것까지 계산해 게임 좌표로 바꾼다
export function bindGame(g) {
  game = g; const s = g.scale, im = g.input;
  s.getParentBounds = function () { const p = this.parentSize, w = box.w, h = box.h; if (p.width === w && p.height === h) return false; p.setSize(w, h); return true; };
  s.updateCenter = () => {}; g.canvas.style.margin = '0';
  s.transformX = s.transformY = v => v; const old = im.transformPointer;
  im.transformPointer = function (p, px, py, moved) {
    const x = px - window.scrollX - box.x, y = py - window.scrollY - box.y, [u, v] = box.turned ? [y, -x] : [x, y];
    old.call(this, p, u * W / box.w, v * H / box.h, moved);
  };
  s.getParentBounds(); s.refresh(); settle();
}
