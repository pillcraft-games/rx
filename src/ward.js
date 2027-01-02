// 7층 그림: 복도, 병실, 가까이 본 종이들. art/에 hall7, room703, room703_b(달라진 뒤) 같은 그림이 오면 그것을 쓴다
import { W, H, HAND, SERIF, txt, fitIn } from './ui.js';
import { corridor } from './desk.js';
import { hasArt, part } from './art.js';
const P = (g, c, p, a = 1) => g.fillStyle(c, a).fillPoints(p.map(([x, y]) => ({ x, y })), true);
const full = (s, k) => { const im = s.add.image(W / 2, H / 2, k); return im.setScale(Math.max(W / im.width, H / im.height)); };

// 휴대폰 불빛: 가운데만 비어 있는 큰 어둠. 마우스를 따라 움직인다
export function beam(s) {
  if (!s.textures.exists('beam')) {
    const t = s.textures.createCanvas('beam', 640, 360), q = t.getContext(), g = q.createRadialGradient(320, 180, 14, 320, 180, 84);
    g.addColorStop(0, 'rgba(2,6,7,.04)'); g.addColorStop(0.45, 'rgba(2,6,7,.3)'); g.addColorStop(0.8, 'rgba(2,6,7,.8)'); g.addColorStop(1, 'rgba(2,6,7,.93)'); q.fillStyle = g; q.fillRect(0, 0, 640, 360); t.refresh();
  }
  return s.add.image(W / 2, H / 2, 'beam').setScale(4.05);
}
function wheelchair(g, x, y, k) {
  const R = (c, a, b, w, h) => g.fillStyle(c).fillRect(x + a * k, y + b * k, w * k, h * k);
  g.fillStyle(0x000000, 0.4).fillEllipse(x, y + 2 * k, 150 * k, 18 * k);
  R(0x33484a, -44, -178, 6, 90); R(0x33484a, 38, -178, 6, 90); R(0x41595a, -40, -170, 80, 70); R(0x506b6b, -46, -98, 92, 16); R(0x2b3d3e, -40, -82, 80, 26); R(0x33484a, -30, -56, 6, 44); R(0x33484a, 24, -56, 6, 44); R(0x506b6b, -40, -14, 30, 7); R(0x506b6b, 10, -14, 30, 7);
  for (const d of [-1, 1]) { g.lineStyle(7 * k, 0x5d7676).strokeEllipse(x + d * 52 * k, y - 52 * k, 26 * k, 104 * k); g.lineStyle(2 * k, 0x88a09c).strokeEllipse(x + d * 52 * k, y - 52 * k, 14 * k, 84 * k); R(0x24302f, d * 41 - 6, -190, 12, 16); }
}
// 전기가 끊긴 7층: 그림 속 천장등을 끈다
export function hallOff(s) { const o = s.add.graphics(); P(o, 0x2f3f3c, [[534, 39], [745, 39], [751, 63], [528, 63]]); P(o, 0x2b3a37, [[569, 144], [709, 144], [712, 156], [565, 156]]); P(o, 0x273532, [[590, 202], [686, 202], [688, 209], [588, 209]]); return o; }
export function drawHall(s, room, moved, st) {
  const c = s.add.container(0, 0), k = room === 703;
  if (hasArt('hall7')) { c.add(full(s, 'hall7')); if (!s.bare) c.add(hallOff(s)); } else { const a = corridor(s, 0, 0, W, H); c.add(a.g); }
  const g = s.add.graphics(); c.add(g);
  if (!hasArt('hall7')) {
    // 오른쪽: 조금 열린 병실 문
    P(g, 0x1c2c2d, [[1078, 218], [1216, 160], [1216, 688], [1078, 604]]); P(g, 0x05090a, [[1090, 226], [1206, 178], [1206, 680], [1090, 598]]); P(g, 0x35504f, [[1128, 210], [1206, 178], [1206, 680], [1128, 626]]); P(g, 0x23393a, [[1140, 260], [1194, 240], [1194, 380], [1140, 380]]); g.fillStyle(0xb7c4bd).fillCircle(1142, 440, 6);
    // 왼쪽: 닫힌 문, 에어슈터
    P(g, 0x223536, [[64, 160], [202, 218], [202, 604], [64, 688]]); P(g, 0x2b4243, [[76, 178], [190, 226], [190, 598], [76, 678]]); g.fillStyle(0x9fb0aa).fillCircle(180, 440, 5);
    g.fillStyle(0x44595a).fillRect(238, 60, 44, 330); g.fillStyle(0x6d8482).fillRect(244, 60, 9, 330); g.fillStyle(0x31444a).fillRect(232, 180, 56, 12).fillRect(232, 330, 56, 12); g.fillStyle(0x0a1112).fillEllipse(260, 390, 44, 14); g.fillStyle(0x31444a).fillRoundedRect(230, 440, 60, 44, 5); g.fillStyle(0x0d1516).fillRect(236, 446, 48, 10);
  }
  if (s.bare) return c;   // 그림 주문서의 기준 화면을 찍을 때만
  // 704호 날: 에어슈터 옆에 쌓인 빨간 통. 하나를 보내면 줄어든다
  if (room === 704) for (const [x, y] of st?.has?.includes('lure') ? [[238, 470], [262, 474]] : [[238, 470], [262, 474], [250, 452]]) g.fillStyle(0xa83528).fillRoundedRect(x - 9, y - 26, 20, 40, 4).fillStyle(0xe6e0cc).fillRect(x - 9, y - 12, 20, 8);
  k ? moved ? wheelchair(g, 880, 560, 0.74) : wheelchair(g, 690, 478, 0.42) : moved ? wheelchair(g, 470, 596, 0.84) : wheelchair(g, 880, 560, 0.74);
  for (const [x, y, w, t, z] of [[131, 300, 104, '간호사실', 22], [326, 316, 62, '약 준비실', 13]]) { g.fillStyle(0xdfe6dd).fillRoundedRect(x - w / 2, y - z, w, z * 2, 3); c.add(txt(s, x, y, t, z, '#1f2a2a', { fontStyle: '700' }).setOrigin(0.5)); }
  g.fillStyle(0xdfe6dd).fillRoundedRect(1112, 92, 76, 40, 4); c.add(txt(s, 1150, 112, String(room), 26, '#1f2a2a', { fontStyle: '700' }).setOrigin(0.5));
  return c;
}
export function drawRoom(s, room, changed) {
  const c = s.add.container(0, 0), base = `room${room}`, key = changed && hasArt(base + '_b') ? base + '_b' : base, granny = room === 703;
  if (hasArt(key)) { c.add(full(s, key)); return c; }
  const g = s.add.graphics(); c.add(g);
  g.fillGradientStyle(0x3b4f50, 0x35494a, 0x263536, 0x223031, 1).fillRect(0, 0, W, 480); g.fillStyle(0x20302f).fillRect(0, 372, W, 108); g.fillStyle(0x48605d).fillRect(0, 366, W, 7);
  g.fillGradientStyle(0x223030, 0x223030, 0x111919, 0x111919, 1).fillRect(0, 480, W, 240); g.lineStyle(1, 0x0c1313, 0.7); for (let i = -6; i <= 22; i++) g.lineBetween(W / 2 + (i - 8) * 90, 480, W / 2 + (i - 8) * 190, 720); for (const y of [512, 558, 624]) g.lineBetween(0, y, W, y);
  g.fillStyle(0x15201f).fillRect(0, 474, W, 8);
  // 창문: 맞은편 건물
  g.fillStyle(0x10191b).fillRect(536, 74, 248, 246); g.fillGradientStyle(0x13242f, 0x13242f, 0x1d3338, 0x1d3338, 1).fillRect(546, 84, 228, 226); g.fillStyle(0x0c1619).fillRect(570, 140, 180, 170);
  g.fillStyle(0x15262a); for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) g.fillRect(580 + k * 28, 152 + r * 31, 18, 17); g.fillStyle(0xe9c77a).fillRect(664, 245, 18, 17); g.fillStyle(0xe9c77a, 0.12).fillCircle(673, 253, 26);
  g.fillStyle(0x4d6462).fillRect(656, 80, 8, 234).fillRect(540, 190, 240, 6).fillRect(526, 318, 268, 12);
  for (const [x, d] of [[500, 1], [772, -1]]) for (let i = 0; i < 4; i++) g.fillStyle(i % 2 ? 0x3e5452 : 0x4a615e).fillRect(x + i * 12, 62, 12, 272);
  g.fillStyle(0x5f7773).fillRect(490, 54, 340, 8);
  // 침대
  g.fillStyle(0x000000, 0.35).fillEllipse(570, 610, 580, 40);
  g.fillStyle(0x5e7572).fillRoundedRect(292, 330, 16, 270, 6).fillRoundedRect(840, 420, 14, 180, 6).fillRect(300, 524, 548, 12); g.fillStyle(0x455a58).fillRect(300, 350, 10, 120).fillRect(330, 536, 8, 58).fillRect(800, 536, 8, 58);
  g.fillStyle(0xa9b4ab).fillRoundedRect(304, 456, 540, 68, 12); g.fillStyle(0xc9cfc4).fillRoundedRect(316, 412, 128, 50, 20); g.fillStyle(0xb3bbb0).fillRoundedRect(326, 440, 108, 20, 10);
  g.fillStyle(granny ? 0x7d8f96 : 0x6f8585).fillRoundedRect(452, 440, 392, 90, 14); g.fillStyle(0xffffff, 0.08).fillRoundedRect(452, 440, 392, 16, 8); g.lineStyle(3, 0x4f6265, 0.6); for (const x of [540, 632, 734]) g.lineBetween(x, 456, x + 14, 524);
  // 협탁과 서랍
  g.fillStyle(0x000000, 0.35).fillEllipse(220, 604, 170, 22); g.fillStyle(0x6a5442).fillRect(150, 420, 140, 180); g.fillStyle(0x7d6550).fillRect(142, 410, 156, 14); g.fillStyle(0x584535).fillRect(160, 440, 120, 56).fillRect(160, 508, 120, 82);
  if (changed) { g.fillStyle(0x120c08).fillRect(160, 440, 120, 20); g.fillStyle(0x7d6550).fillRect(154, 458, 132, 48); }
  g.fillStyle(0xb9b08e).fillCircle(220, changed ? 482 : 462, 6); if (!changed) { g.fillStyle(0xa8a58f).fillRoundedRect(204, 470, 32, 24, 3); g.fillStyle(0x3a3a30); for (let i = 0; i < 4; i++) g.fillRect(208 + i * 7, 478, 4, 9); g.fillStyle(0xe6dfc4).fillRect(240, 446, 36, 20); }
  // 이름표, 호출 벨
  g.fillStyle(0xdde2d6).fillRoundedRect(318, 226, 108, 72, 5); g.fillStyle(0x36413f).fillRect(330, 240, 60, 9).fillRect(330, 256, 42, 5); if (granny) g.fillStyle(0xb23226).fillRect(330, 270, 84, 18); else g.fillStyle(0x7e8a85).fillRect(388, 284, 24, 3);
  g.fillStyle(0xc9cfc4).fillRoundedRect(462, 294, 34, 48, 6); g.fillStyle(granny ? 0xe0563c : 0x6f7a74).fillCircle(479, 312, 7); g.lineStyle(3, 0x8b9893).lineBetween(479, 342, 470, 420);
  if (granny) {
    // 달력, 아이 그림, 옷걸이
    g.fillStyle(0xe0dbc8).fillRect(808, 150, 120, 142); g.fillStyle(0xa33a2e).fillRect(808, 150, 120, 26); g.lineStyle(1, 0x8d8a7c); for (let r = 0; r < 5; r++) g.lineBetween(814, 196 + r * 19, 922, 196 + r * 19); g.lineStyle(3, 0xb23226).strokeCircle(886, 242, 11);
    g.fillStyle(0xf0ead6).fillRect(958, 184, 104, 82); g.fillStyle(0xe2b23c).fillCircle(1042, 202, 9); g.fillStyle(0x9b86ad).fillTriangle(990, 212, 976, 252, 1004, 252); g.fillStyle(0x4f8a5c).fillTriangle(1022, 224, 1012, 252, 1032, 252); g.fillStyle(0xd9a98a).fillCircle(990, 208, 8).fillCircle(1022, 220, 7);
    g.fillStyle(0x4d3b2e).fillRect(1168, 170, 9, 420).fillRect(1132, 584, 80, 9).fillRect(1136, 190, 74, 7).fillCircle(1172, 168, 9);
    if (changed) { g.fillStyle(0x59696a, 0.8).fillEllipse(500, 446, 80, 12); g.fillStyle(0x000000, 0.2).fillEllipse(630, 446, 150, 14); g.fillStyle(0x9a87ab).fillRoundedRect(566, 412, 128, 32, 8); g.fillStyle(0xae9cbd).fillRoundedRect(572, 402, 116, 22, 8); g.lineStyle(2, 0x74638a).lineBetween(630, 404, 630, 442); g.fillStyle(0xe6e0ee); for (const y of [412, 424, 436]) g.fillCircle(636, y, 2.5); }
    else { P(g, 0x9a87ab, [[1150, 200], [1194, 200], [1226, 236], [1214, 372], [1200, 372], [1200, 420], [1144, 420], [1144, 372], [1130, 372], [1118, 236]]); P(g, 0x83709a, [[1168, 202], [1178, 202], [1180, 420], [1166, 420]]); g.lineStyle(2, 0x74638a).lineBetween(1144, 260, 1144, 380).lineBetween(1200, 260, 1200, 380); g.fillStyle(0xe6e0ee); for (const y of [250, 290, 330, 370]) g.fillCircle(1186, y, 3); }
  } else {
    // 쪽지, 면회 기록, 혈압 기록표
    const note = (x, y, r = 0) => { const n = s.add.container(x, y).setAngle(r), q = s.add.graphics(); q.fillStyle(0x000000, 0.25).fillRect(-46, -30, 98, 66); q.fillStyle(0xe2dab8).fillRect(-50, -34, 98, 66); n.add([q, txt(s, 0, -2, '1108', 34, '#2b3a63', { fontFamily: HAND }).setOrigin(0.5)]); return n; };
    if (changed) { let r = 7; const rnd = () => (r = (r * 73 + 41) % 997) / 997; for (let y = 40; y < 360; y += 58) for (let x = 846; x < 1270; x += 88) c.add(note(x + rnd() * 26 - 13, y + rnd() * 20 - 10, rnd() * 16 - 8)); }
    c.add(note(890, 226, -3));
    if (!changed) { g.fillStyle(0x6b5a48).fillRect(1032, 164, 116, 148); g.fillStyle(0xe0dbc8).fillRect(1040, 176, 100, 128); g.fillStyle(0x59635f).fillRect(1050, 188, 54, 7); for (let i = 0; i < 3; i++) g.fillRect(1050, 210 + i * 18, 76, 4); g.lineStyle(1, 0xaaa694); for (let i = 3; i < 6; i++) g.lineBetween(1050, 212 + i * 16, 1128, 212 + i * 16); }
    g.fillStyle(0x6b5a48).fillRect(776, 456, 62, 84); g.fillStyle(0xe4dfcd).fillRect(781, 464, 52, 72); g.lineStyle(2, 0xa33a2e).lineBetween(786, 480, 800, 490).lineBetween(800, 490, 814, 500).lineBetween(814, 500, 828, 512); g.fillStyle(0x8b9893).fillRect(796, 450, 22, 10);
    g.fillStyle(0x3b4b4a).fillRect(960, 470, 96, 12).fillRect(964, 482, 8, 112).fillRect(1044, 482, 8, 112).fillRect(1040, 360, 10, 120); g.fillStyle(0x506663).fillRoundedRect(956, 456, 104, 18, 6).fillRoundedRect(1034, 352, 20, 110, 6);
  }
  return c;
}

// 가까이 본 종이. 가운데 (640, 300)에 그린 상자를 돌려준다
export function card(s, d) {
  const c = s.add.container(W / 2, 306), g0 = s.add.graphics(), g = s.add.graphics(); c.add([g0, g]); let pic = null;
  const sheet = (w, h, col, k) => { g0.fillStyle(0x000000, 0.45).fillRect(-w / 2 + 9, -h / 2 + 11, w, h); pic = part(s, k, -w / 2, -h / 2, w, h); if (pic) c.addAt(pic, 1); else g.fillStyle(col).fillRect(-w / 2, -h / 2, w, h); }, INK = '#23282a', T = (x, y, t, size, col, o = {}) => { const e = txt(s, x, y, t, size, col, { lineSpacing: 8, ...o }); c.add(e); return e; };
  if (d.kind === 'note') {
    sheet(560, 300, 0xe9dfba, 'paper_note'); g.lineStyle(1, 0xc2b48a, 0.8); if (!pic) for (let y = -84; y < 130; y += 44) g.lineBetween(-250, y, 250, y); c.setAngle(-2);
    fitIn(T(0, d.sign ? -36 : 0, d.body, d.size || 46, '#27396b', { fontFamily: HAND, align: 'center' }).setOrigin(0.5), 510);
    if (d.sign) { T(96, 92, '- ' + d.sign, 36, '#27396b', { fontFamily: HAND }).setOrigin(1, 0.5); if (d.named) return c; g.fillStyle(0x8f845f, 0.75).fillEllipse(166, 94, 120, 34); g.fillStyle(0x6d6447, 0.6).fillEllipse(150, 90, 74, 18).fillEllipse(188, 99, 60, 16); }
  } else if (d.kind === 'print') {
    sheet(500, 480, 0xeeebe0, 'paper_print'); g.lineStyle(2, 0x4b5553).lineBetween(-210, -150, 210, -150);
    T(0, -190, d.title, 34, INK, { fontStyle: '700' }).setOrigin(0.5); fitIn(T(d.sign ? 0 : -196, d.sign ? 0 : -116, d.body, 25, INK, d.sign ? { align: 'center', lineSpacing: 12 } : { lineSpacing: 14 }).setOrigin(d.sign ? 0.5 : 0, d.sign ? 0.5 : 0), 420);
    if (d.sign) T(0, 184, d.sign, 24, INK, { fontStyle: '700' }).setOrigin(0.5); if (d.red) T(0, 150, d.red, 52, '#b3271c', { fontFamily: HAND }).setOrigin(0.5).setAngle(-4);
  } else if (d.kind === 'rx') {
    sheet(460, 520, 0xe6dcbc, 'rx_old'); if (!pic) g.fillStyle(0xb39d6b, 0.35).fillEllipse(130, 170, 120, 90); T(-206, -238, '처방전', 38, INK, { fontStyle: '700' }); T(206, -226, d.date || '2023. 11. 14', 20, INK).setOrigin(1, 0); g.lineStyle(2, 0x4b5553).lineBetween(-206, -178, 206, -178);
    [['환자', d.name], ['병실', d.room + '호'], ['약', d.drug], ['의사', '권도식']].forEach(([a, b], i) => { const y = -162 + i * 48; T(-206, y + 4, a, 20, '#5b6663'); fitIn(T(-140, y, b, 25, INK, { fontStyle: '700' }), 340); g.lineStyle(1, 0x9c9270, 0.6).lineBetween(-206, y + 41, 206, y + 41); }); if (d.memo) T(-200, 44, d.memo, 34, '#27396b', { fontFamily: HAND, lineSpacing: 2 });
    for (const [a, b] of d.stamps) { const st = s.add.container(60, 176).setAngle(-7), q = s.add.graphics(), t1 = txt(s, 0, -16, a, 36, '#b3271c', { fontStyle: '700' }).setOrigin(0.5), t2 = txt(s, 0, 24, b, 22, '#b3271c', { fontStyle: '700' }).setOrigin(0.5), w = Math.max(t1.width, t2.width) + 40; q.lineStyle(4, 0xb3271c, 0.9).strokeRoundedRect(-w / 2, -46, w, 92, 8); st.add([q, t1, t2]); c.add(st); }
  } else if (d.kind === 'bag') {   // 약 봉투
    sheet(430, 500, 0xf1ece0, 'bag'); if (!pic) g.fillStyle(0x3f6a66).fillRect(-215, -250, 430, 74); T(0, -213, '약 봉투', 36, '#f4f3ea', { fontStyle: '700' }).setOrigin(0.5); T(-180, -146, d.name, 58, INK, { fontStyle: '700' }); T(-178, -62, '환자번호', 22, '#5b6663'); T(-70, -78, d.no, 46, '#b3271c', { fontStyle: '700' }); g.lineStyle(2, 0x9aa39c).lineBetween(-180, -6, 180, -6); fitIn(T(-180, 16, d.drug, 28, INK, { fontStyle: '700' }), 360); T(-180, 66, d.how, 24, INK); g.lineStyle(1, 0xb9b4a4).lineBetween(-215, 168, 215, 168); T(0, 206, '해온종합병원 약제부', 21, '#5b6663').setOrigin(0.5);
  } else if (d.kind === 'plate') {
    sheet(560, 330, 0xe8ebe2, 'plate_bed'); if (!pic) g.fillStyle(0x3f5a58).fillRect(-280, -165, 560, 20); T(-240, -120, d.name, 74, INK, { fontStyle: '700' }); T(-236, -8, d.sub, 32, INK);
    if (d.sticker) { g.fillStyle(0xb23226).fillRect(-240, 60, 400, 72); T(-40, 96, d.sticker, 42, '#fff6ea', { fontStyle: '700' }).setOrigin(0.5); } if (d.small) T(240, 134, d.small, 13, '#6d7672').setOrigin(1, 0.5);
  } else if (d.kind === 'card') {
    sheet(600, 330, 0xf0e3c8, 'plate_card'); if (!pic) g.lineStyle(6, 0xb23226).strokeRoundedRect(-284, -149, 568, 298, 14); fitIn(T(0, 10, d.body, 34, INK, { fontStyle: '700', align: 'center', lineSpacing: 12 }).setOrigin(0.5), 520); T(-250, -122, d.head || '알레르기 카드', 24, '#b23226', { fontStyle: '700' }); T(250, 116, d.name, 28, INK, { fontStyle: '700' }).setOrigin(1, 0.5);
  } else if (d.kind === 'cal') {
    sheet(620, 500, 0xeeead9, 'paper_print'); g.fillStyle(0xa33a2e).fillRect(-310, -250, 620, 70); T(0, -215, d.title, 34, '#fff6ea', { fontStyle: '700' }).setOrigin(0.5);
    for (let i = 1; i <= d.days; i++) {
      const p = d.first + i - 1, x = -258 + (p % 7) * 86, y = -138 + Math.floor(p / 7) * 74; T(x, y, String(i), 26, p % 7 ? INK : '#b23226').setOrigin(0.5);
      if (i <= d.crossed) g.lineStyle(3, 0x5b6663, 0.7).lineBetween(x - 15, y + 13, x + 15, y - 13); if (i === d.circle) { g.lineStyle(5, 0xb23226).strokeCircle(x, y, 27); g.lineStyle(3, 0x27396b, 0.8).lineBetween(x + 30, y + 24, 150, 128); T(178, 184, d.memo, 44, '#27396b', { fontFamily: HAND, lineSpacing: -6, align: 'center' }).setOrigin(0.5).setAngle(-3); }
    }
  } else if (d.kind === 'kid') {
    sheet(620, 460, 0xf4eeda, 'kid'); c.setAngle(1.5); if (pic) return c; const L = (w, col, ...p) => { g.lineStyle(w, col, 0.9); for (let i = 0; i < p.length; i += 4) g.lineBetween(p[i], p[i + 1], p[i + 2], p[i + 3]); };
    g.fillStyle(0xe2b23c).fillCircle(228, -156, 34); for (let a = 0; a < 10; a++) L(5, 0xe2b23c, 228 + Math.cos(a * 0.63) * 44, -156 + Math.sin(a * 0.63) * 44, 228 + Math.cos(a * 0.63) * 62, -156 + Math.sin(a * 0.63) * 62);
    for (let x = -290; x < 290; x += 14) L(5, 0x5c9a63, x, 200, x + 7, 176);
    g.fillStyle(0xa58fc0).fillTriangle(-110, -50, -186, 130, -34, 130); g.fillStyle(0xf0c9a8).fillCircle(-110, -92, 48); g.lineStyle(12, 0x9a9a98).strokeCircle(-110, -100, 48); g.fillStyle(0x9a9a98).fillCircle(-110, -158, 18); g.fillStyle(0xf0c9a8).fillCircle(-110, -84, 40);
    g.fillStyle(0x4f8fc4).fillTriangle(90, 20, 40, 140, 140, 140); g.fillStyle(0xf0c9a8).fillCircle(90, -14, 38); g.lineStyle(12, 0x3a2c25).beginPath().arc(90, -18, 36, Math.PI, 0).strokePath();
    for (const [x, y] of [[-110, -84], [90, -10]]) { g.fillStyle(0x2a2320).fillCircle(x - 13, y - 5, 4).fillCircle(x + 13, y - 5, 4); g.lineStyle(4, 0xb23226).beginPath().arc(x, y + 6, 14, 0.2, Math.PI - 0.2).strokePath(); }
    L(9, 0xf0c9a8, -72, 20, 10, 66, 62, 58, 10, 66, -148, 20, -200, 70, 118, 58, 168, 90); L(8, 0x6b5a48, -128, 130, -128, 174, -92, 130, -92, 174, 76, 140, 76, 176, 104, 140, 104, 176);
  }
  return c;
}
