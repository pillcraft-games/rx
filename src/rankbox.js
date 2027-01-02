// 끝없는 당직 순위 창: 이번 주 / 전체
import { W, H, txt, fitIn, button } from './ui.js';
import { signedIn, signIn, flush, top } from './rank.js';
export const DAWN = 480;   // 밤 10시부터 8시간 = 새벽 6시
export const lasted = m => `${m >= 60 ? Math.floor(m / 60) + '시간 ' : ''}${m % 60 ? m % 60 + '분' : ''}`.trim() || '0분';
export function openRank(s) {
  if (s.setBox) return;
  const c = s.setBox = s.add.container(0, 0).setDepth(100), g = s.add.graphics(), x = W / 2 - 360, w = 720, y = 24, h = 672; let span = 'week', turn = 0;
  g.fillStyle(0x020506, 0.8).fillRect(0, 0, W, H); g.fillStyle(0x15211f, 1).fillRoundedRect(x, y, w, h, 12); g.lineStyle(2, 0x5d7772, 0.8).strokeRoundedRect(x, y, w, h, 12);
  const z = s.add.zone(0, 0, W, H).setOrigin(0).setInteractive(); z.on('pointerdown', (p, a, b, e) => e?.stopPropagation?.());
  const tabs = s.add.container(0, 0), body = s.add.container(0, 0);
  c.add([z, g, txt(s, W / 2, y + 38, '끝없는 당직 순위', 32, '#eef1e8', { fontStyle: '700' }).setOrigin(0.5), tabs, body]);
  c.shut = () => { turn++; c.destroy(); s.setBox = null; };
  const note = (t, b) => { body.removeAll(true); body.add(txt(s, W / 2, 330, t, 24, '#c8d6cf', { align: 'center', lineSpacing: 10 }).setOrigin(0.5)); if (b) body.add(b); };
  const load = async () => {
    const my = ++turn, live = () => my === turn && c.active; note('순위를 불러오는 중…');
    const ok = await signedIn(); if (!live()) return;
    if (!ok) return note('순위를 보려면 구글 플레이 게임에 로그인해야 합니다.\n로그인하지 않아도 게임은 그대로 할 수 있습니다.', button(s, W / 2, 440, 300, 62, '로그인', async () => {
      const at = ++turn; note('로그인하는 중…'); const yes = await signIn(); if (at !== turn || !c.active) return; yes ? load() : note('로그인하지 못했습니다.', again());
    }, { fill: 0x2f6a58 }));
    await flush(); if (!live()) return;
    const r = await top(span); if (!live()) return;
    if (!r) return note('순위를 불러오지 못했습니다.\n인터넷 연결을 확인해 주세요.', again());
    if (!r.rows?.length) return note(span === 'week' ? '이번 주에는 아직 기록이 없습니다.\n첫 번째가 되어 보세요.' : '아직 기록이 없습니다.\n첫 번째가 되어 보세요.');
    body.removeAll(true); const q = s.add.graphics(), rh = 40, y0 = 140; body.add(q);
    const row = (o, yy, mine) => {
      q.fillStyle(mine ? 0x6a2a24 : 0x22302e, mine ? 1 : 0.75).fillRoundedRect(x + 24, yy - rh / 2 + 2, w - 48, rh - 4, 6);
      body.add([fitIn(txt(s, x + 62, yy, String(o.rank), 22, o.rank < 4 ? '#f3d27a' : '#a9b8b1', { fontStyle: '700' }).setOrigin(0.5), 62), fitIn(txt(s, x + 104, yy, o.name, 21, '#eef1e8').setOrigin(0, 0.5), 350), txt(s, x + w - 44, yy, lasted(o.score), 21, '#eef1e8', { fontStyle: '700' }).setOrigin(1, 0.5)]);
      if (o.score >= DAWN) body.add(txt(s, x + w - 216, yy, '아침', 18, '#f3d27a').setOrigin(0.5));
    };
    r.rows.slice(0, 10).forEach((o, i) => row(o, y0 + i * rh + rh / 2, o.me));
    if (r.me) row({ ...r.me, name: '나' }, 570, true); else body.add(txt(s, W / 2, 570, span === 'week' ? '이번 주에는 내 기록이 없습니다.' : '아직 내 기록이 없습니다.', 20, '#a9b8b1').setOrigin(0.5));
  };
  const again = () => button(s, W / 2, 440, 240, 56, '다시 시도', () => load(), { size: 22 });
  const draw = () => { tabs.removeAll(true); [['week', '이번 주'], ['all', '전체']].forEach(([k, l], i) => tabs.add(button(s, W / 2 + (i ? 110 : -110), y + 88, 200, 44, l, () => { if (span === k) return; span = k; draw(); load(); }, { size: 21, fill: span === k ? 0x8f2b22 : 0x3f4a4a }))); };
  c.add([button(s, W / 2, 634, 240, 52, '닫기', c.shut, { size: 23 }), txt(s, W / 2, 677, '이번 주 순위는 일요일 오후 4시에 새로 시작합니다.', 16, '#82958e').setOrigin(0.5)]);
  draw(); load();
}
