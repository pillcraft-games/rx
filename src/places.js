// 저녁에 돌아다니는 장소 그림. art/에 그림이 있으면 그것을 쓰고, 없으면 여기서 그린 임시 그림을 쓴다. 물건 자리는 data/eve1.js의 좌표와 같다
import { W, H, txt } from './ui.js';
import { hasArt, part } from './art.js';
import { drawHall, drawRoom } from './ward.js';
import { DRAW2 } from './places2.js';
export const P = (g, c, p, a = 1) => g.fillStyle(c, a).fillPoints(p.map(([x, y]) => ({ x, y })), true);
export const R = (g, c, x, y, w, h, r = 0, a = 1) => (g.fillStyle(c, a), r ? g.fillRoundedRect(x, y, w, h, r) : g.fillRect(x, y, w, h));
export const room = (g, lit, floor = 500) => {
  const [a, b, c, d] = lit ? [0x5f7773, 0x40544f, 0x3a4b48, 0x222e2d] : [0x3b4f50, 0x263536, 0x223030, 0x111919];
  g.fillGradientStyle(a, a, b, b, 1).fillRect(0, 0, W, floor); g.fillGradientStyle(c, c, d, d, 1).fillRect(0, floor, W, H - floor); g.lineStyle(1, 0x0c1313, 0.45); for (let i = -8; i <= 24; i++) g.lineBetween(W / 2 + (i - 8) * 90, floor, W / 2 + (i - 8) * 190, H); for (const k of [0.13, 0.36, 0.68]) g.lineBetween(0, floor + (H - floor) * k, W, floor + (H - floor) * k); R(g, 0x15201f, 0, floor - 6, W, 8);
};
export const person = (g, x, y, k, top, hair, skin = 0xc9a88c) => { R(g, top, x - 46 * k, y - 118 * k, 92 * k, 150 * k, 30 * k); g.fillStyle(hair).fillEllipse(x, y - 160 * k, 70 * k, 80 * k); g.fillStyle(skin).fillEllipse(x, y - 152 * k, 54 * k, 64 * k); R(g, skin, x - 10 * k, y - 126 * k, 20 * k, 20 * k); g.fillStyle(hair).fillEllipse(x, y - 182 * k, 60 * k, 30 * k); g.lineStyle(2, 0x2a2320).lineBetween(x - 17 * k, y - 152 * k, x - 7 * k, y - 152 * k).lineBetween(x + 7 * k, y - 152 * k, x + 17 * k, y - 152 * k); };
const DRAW = {
  lobby(s, c, g) {
    room(g, true, 540); for (const x of [180, 560, 940]) { R(g, 0xe6f1e6, x, 20, 220, 14); R(g, 0xe6f1e6, x - 20, 34, 260, 40, 0, 0.06); }
    // 비상계단 문, 엘리베이터, 안내판
    R(g, 0x26393a, 84, 208, 168, 336); R(g, 0x3f5c58, 96, 220, 144, 324); R(g, 0x24403a, 130, 250, 76, 90); R(g, 0x2f9a68, 122, 176, 92, 26, 4); c.add(txt(s, 168, 189, '비상계단', 17, '#f0f6ea', { fontStyle: '700' }).setOrigin(0.5)); g.fillStyle(0xb9c7bf).fillCircle(226, 390, 7);
    R(g, 0x2b3a3b, 326, 210, 208, 334); R(g, 0x8fa19c, 338, 224, 90, 320); R(g, 0x84968f, 432, 224, 90, 320); g.lineStyle(3, 0x2b3a3b).lineBetween(430, 224, 430, 544); R(g, 0x16201f, 392, 178, 76, 26, 4); c.add(txt(s, 430, 191, '▲ 1', 17, '#e0785e', { fontStyle: '700' }).setOrigin(0.5));
    R(g, 0xd9ddd0, 588, 186, 108, 168, 4); R(g, 0x2f4f4c, 588, 186, 108, 26); for (let i = 0; i < 5; i++) R(g, 0x6b7a74, 600, 230 + i * 24, i ? 72 : 50, 6); R(g, 0xf1ecd8, 596, 222, 92, 22);
    // 경비실
    R(g, 0x2d3c3b, 736, 210, 336, 334); R(g, 0x16211f, 752, 250, 304, 186); R(g, 0x26332f, 960, 262, 86, 118); for (let i = 0; i < 6; i++) { const x = 976 + (i % 3) * 26, y = 276 + Math.floor(i / 3) * 52; if (i !== 4) { g.fillStyle(0xb9a25f).fillCircle(x, y, 5); R(g, 0xb9a25f, x - 2, y + 4, 4, 22); } }
    R(g, 0x4a5d59, 736, 432, 336, 20); R(g, 0x37494a, 744, 452, 320, 92); c.add(txt(s, 852, 230, '경비실', 22, '#e6ece0', { fontStyle: '700' }).setOrigin(0.5)); R(g, 0x0c1413, 776, 366, 96, 62, 4); R(g, 0x5d8a80, 782, 372, 84, 48);
    // 의자, 화분, 유리문
    R(g, 0x35514f, 350, 588, 260, 26, 8); R(g, 0x2a4140, 350, 552, 260, 40, 8); for (const x of [372, 580]) R(g, 0x1d2a2a, x, 614, 8, 34);
    R(g, 0x101b20, 1106, 200, 174, 344); R(g, 0x1b2d36, 1118, 212, 162, 332); g.lineStyle(5, 0x5d7672).lineBetween(1200, 212, 1200, 544); for (const [x, y] of [[1140, 300], [1170, 330], [1228, 288], [1256, 340]]) g.fillStyle(0xd8c27c, 0.6).fillCircle(x, y, 4);
  },
  room306(s, c, g) {
    room(g, true, 500); R(g, 0xf1e6c0, 0, 0, W, 500, 0, 0.08);
    R(g, 0x10191b, 552, 72, 216, 236); g.fillGradientStyle(0x15242f, 0x15242f, 0x1d3338, 0x1d3338, 1).fillRect(562, 82, 196, 216); R(g, 0x0c1619, 582, 120, 156, 178); for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) R(g, r === 0 ? 0x101c1f : 0xcdb36a, 592 + k * 29, 130 + r * 32, 18, 18, 0, r && (r * 3 + k) % 4 ? 0.7 : 0.25); R(g, 0x9fb3a8, 655, 78, 8, 224); R(g, 0x9fb3a8, 540, 304, 240, 12);
    R(g, 0xf0ead6, 138, 168, 124, 104); R(g, 0x7c8d96, 160, 200, 80, 66); for (let i = 0; i < 6; i++) R(g, 0xe6d48a, 168 + (i % 3) * 24, 214 + Math.floor(i / 3) * 24, 12, 12); g.fillStyle(0xa58fc0).fillTriangle(222, 180, 212, 202, 232, 202); g.fillStyle(0xf0c9a8).fillCircle(222, 178, 6);
    g.fillStyle(0x000000, 0.3).fillEllipse(440, 612, 520, 34); R(g, 0x8fa39e, 200, 340, 14, 262, 6); R(g, 0x8fa39e, 676, 420, 12, 180, 6); R(g, 0xc7d0c6, 208, 462, 476, 66, 12); R(g, 0xe9ebe0, 222, 400, 126, 70, 24); g.fillStyle(0x2f2622).fillEllipse(318, 402, 64, 60); g.fillStyle(0xe0b596).fillEllipse(326, 412, 52, 52); g.lineStyle(2, 0x2a2320).lineBetween(314, 412, 322, 412).lineBetween(334, 412, 342, 412); R(g, 0x7fa3b5, 352, 438, 330, 96, 16); R(g, 0xffffff, 352, 438, 330, 16, 8, 0.12); for (const [x, y] of [[430, 480], [520, 496], [610, 476]]) g.fillStyle(0xe9d58a).fillCircle(x, y, 9);
    R(g, 0x5b6f6b, 858, 420, 150, 18, 6); R(g, 0x4a5d5a, 866, 438, 10, 150); R(g, 0x4a5d5a, 990, 438, 10, 150); person(g, 930, 432, 1.15, 0xb58a72, 0x3a2c27); R(g, 0x4b5668, 884, 430, 92, 60, 14); R(g, 0x4b5668, 888, 480, 34, 108, 10); R(g, 0x4b5668, 938, 480, 34, 108, 10);
    R(g, 0x7d6550, 1080, 420, 130, 176); R(g, 0x8f7660, 1072, 410, 146, 14); R(g, 0xdfe6dd, 1110, 372, 20, 38, 4); R(g, 0xc65b4a, 1150, 378, 34, 32, 16);
  },
  stairs(s, c, g) {
    g.fillGradientStyle(0x42544f, 0x42544f, 0x202c2a, 0x202c2a, 1).fillRect(0, 0, W, H); R(g, 0x1a2423, 0, 560, W, 160); R(g, 0x53665f, 0, 552, W, 10);
    for (let i = 0; i < 9; i++) { P(g, i % 2 ? 0x2f3d3a : 0x394a46, [[900 + i * 44, 552 - i * 44], [W, 552 - i * 44], [W, 508 - i * 44], [900 + i * 44, 508 - i * 44]]); P(g, i % 2 ? 0x1c2726 : 0x232f2d, [[0, 562 + i * 22], [360 - i * 40, 562 + i * 22], [340 - i * 40, 584 + i * 22], [0, 584 + i * 22]]); }
    g.lineStyle(8, 0x6b7f78).lineBetween(880, 470, 1280, 70); for (let i = 0; i < 9; i++) g.lineStyle(4, 0x586b65).lineBetween(900 + i * 44, 450 - i * 44, 900 + i * 44, 552 - i * 44);
    R(g, 0x1a2625, 530, 146, 220, 410); R(g, 0x3e5a55, 542, 158, 196, 398); R(g, 0x162422, 590, 200, 100, 90); R(g, 0xb9c7bf, 700, 356, 14, 50, 5); R(g, 0x9c8a4a, 690, 408, 32, 32, 4); g.lineStyle(5, 0xa9b0a8).strokeCircle(706, 404, 11); c.add(txt(s, 640, 118, '7', 60, '#dfe6d8', { fontStyle: '700' }).setOrigin(0.5));
    R(g, 0xe9e5d5, 392, 262, 96, 136); for (let i = 0; i < 5; i++) R(g, 0x6b736c, 406, 288 + i * 18, i === 4 ? 34 : 68, 5); R(g, 0xe6f1e6, 560, 40, 160, 12); R(g, 0xe6f1e6, 520, 52, 240, 40, 0, 0.05);
  },
  station7(s, c, g) {
    room(g, false, 520); R(g, 0x1a2726, 120, 126, 260, 190, 4); R(g, 0x26363a, 130, 136, 240, 170); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) g.fillStyle(r === 1 && k === 2 ? 0xe0563c : 0x51635f).fillCircle(162 + k * 44, 164 + r * 38, 8);
    R(g, 0x15201f, 780, 140, 310, 210); R(g, 0x0a1213, 790, 150, 290, 92); R(g, 0x0a1213, 790, 252, 290, 90); for (let i = 0; i < 9; i++) { R(g, [0x4c6a72, 0x6f5a4a, 0x59705c, 0x7a6a48][i % 4], 798 + i * 31, 166, 26, 76); R(g, 0xd9d6c4, 804 + i * 31, 184, 14, 22); if (i !== 3) R(g, [0x59705c, 0x4c6a72, 0x7a6a48, 0x6f5a4a][i % 4], 798 + i * 31, 262, 26, 80); } R(g, 0x8a3b30, 890, 214, 34, 92); R(g, 0xe6e0cc, 897, 232, 20, 26);
    R(g, 0x000000, 100, 600, 1080, 24, 12, 0.35); R(g, 0x54696a, 90, 476, 1100, 26); R(g, 0x33474a, 110, 502, 1060, 110); g.lineStyle(2, 0x26373a).lineBetween(460, 502, 460, 612).lineBetween(820, 502, 820, 612);
    R(g, 0x6b5a48, 466, 420, 190, 56, 4); R(g, 0x1b2726, 476, 412, 170, 44); for (const [x, y] of [[482, 430], [490, 424]]) R(g, 0xe4dfcd, x, y, 140, 28); R(g, 0x0c1413, 200, 380, 130, 90, 6); R(g, 0x1a2a2a, 208, 388, 114, 74); R(g, 0x26373a, 254, 470, 22, 8);
    R(g, 0xb8a58e, 778, 432, 42, 44, 6); g.lineStyle(6, 0xb8a58e).strokeCircle(826, 452, 12); R(g, 0xe6dfc4, 784, 446, 30, 14); R(g, 0x3b4b4a, 980, 446, 120, 30, 3);
  },
  prep7(s, c, g) {
    room(g, false, 520); R(g, 0x20302f, 180, 90, 260, 330); R(g, 0x2b3f40, 190, 100, 240, 310); for (let i = 0; i < 3; i++) R(g, 0x22312f, 200, 106 + i * 102, 220, 4); R(g, 0x6b5a48, 268, 156, 124, 166); R(g, 0xe4dfcd, 276, 172, 108, 144); R(g, 0x8b9893, 310, 148, 40, 16); for (let i = 0; i < 6; i++) R(g, 0x6b736c, 288, 192 + i * 18, i % 2 ? 60 : 82, 4);
    R(g, 0x1a2726, 500, 110, 330, 170); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) R(g, [0xa8794a, 0x8fa5a0, 0xb9bfae][(i + r) % 3], 512 + i * 35, 134 + r * 80, 24, 46, 4, 0.75); R(g, 0x3e5452, 500, 190, 330, 8); R(g, 0x3e5452, 500, 272, 330, 8);
    g.fillStyle(0x000000, 0.35).fillEllipse(640, 596, 320, 26); R(g, 0x7d918d, 510, 340, 260, 20, 5); R(g, 0x56696a, 518, 360, 244, 220, 6); for (let r = 0; r < 4; r++) { R(g, 0x6b8080, 530, 372 + r * 50 - (r ? 0 : 0), 220, 42, 4); R(g, 0xd9dccd, 546, 384 + r * 50, 60, 16); R(g, 0x35494a, 690, 390 + r * 50, 40, 6); } for (const x of [540, 740]) g.fillStyle(0x1a2524).fillCircle(x, 588, 12);
    R(g, 0x000000, 890, 560, 190, 20, 10, 0.35); P(g, 0x6b5a45, [[900, 462], [1064, 462], [1052, 566], [912, 566]]); R(g, 0x15201f, 906, 452, 152, 22); P(g, 0xe4dbbd, [[930, 474], [946, 446], [980, 456], [1010, 444], [1020, 474]]);
    R(g, 0x44595a, 1126, 60, 68, 230); R(g, 0x6d8482, 1134, 60, 12, 230); R(g, 0x31444a, 1118, 140, 84, 14); R(g, 0x31444a, 1108, 280, 104, 56, 6); R(g, 0x0a1112, 1118, 290, 84, 34);
  },
};
Object.assign(DRAW, {
  // 604호: 침대 끝에 앉은 윤다정
  room604(s, c, g) {
    room(g, true, 500); for (const x of [420, 860]) { R(g, 0xe6f1e6, x, 20, 200, 12); R(g, 0xe6f1e6, x - 20, 32, 240, 36, 0, 0.05); }
    R(g, 0x10191b, 96, 92, 218, 256); g.fillGradientStyle(0x15242f, 0x15242f, 0x1d3338, 0x1d3338, 1).fillRect(106, 102, 198, 236); R(g, 0x9fb3a8, 200, 98, 8, 244); R(g, 0x9fb3a8, 84, 344, 242, 12); for (let i = 0; i < 5; i++) { R(g, 0x6f8a86, 76 + i * 9, 80, 9, 278, 0, 0.9 - i * 0.12); R(g, 0x6f8a86, 296 + i * 9, 80, 9, 278, 0, 0.5 + i * 0.1); }
    g.fillStyle(0x000000, 0.3).fillEllipse(760, 616, 640, 34); R(g, 0x8fa39e, 1056, 330, 14, 270, 6); R(g, 0x8fa39e, 490, 430, 12, 170, 6); R(g, 0xc7d0c6, 498, 470, 562, 60, 12); R(g, 0xe9ebe0, 920, 408, 130, 68, 24); R(g, 0x7d99a4, 700, 452, 290, 80, 14); R(g, 0x8fa39e, 498, 528, 562, 12);
    R(g, 0x7d6550, 316, 430, 120, 172); R(g, 0x8f7660, 308, 420, 136, 14); R(g, 0xb8a58e, 350, 376, 42, 44, 6); g.lineStyle(6, 0xb8a58e).strokeCircle(398, 396, 11); R(g, 0xf0e8cc, 356, 390, 30, 14);
    // 윤다정: 환자복, 묶은 머리
    R(g, 0x9db3b5, 598, 500, 40, 104, 12); R(g, 0x9db3b5, 646, 500, 40, 104, 12); g.fillStyle(0x2a211d).fillEllipse(676, 286, 44, 90); person(g, 640, 432, 1.2, 0xa9bdbd, 0x2a211d, 0xd0ad92); g.lineStyle(3, 0x8aa0a2, 0.7); for (let i = -3; i < 4; i++) g.lineBetween(640 + i * 14, 306, 640 + i * 14, 480); R(g, 0xa9bdbd, 606, 440, 68, 60, 12); g.fillStyle(0xd0ad92).fillEllipse(626, 478, 26, 20).fillEllipse(654, 478, 26, 20);
    for (const x of [868, 916]) { R(g, 0xe9ece6, x, 578, 38, 20, 8); R(g, 0xb9c2bd, x, 592, 38, 6, 3); }
    R(g, 0x35514f, 1130, 430, 100, 14, 6); R(g, 0x35514f, 1220, 320, 10, 120); R(g, 0x2a4140, 1136, 444, 9, 150); R(g, 0x2a4140, 1216, 444, 9, 150);
  },
  // 지하 의무기록실
  records(s, c, g) {
    room(g, false, 560); R(g, 0x141d1c, 30, 90, 450, 470); const tone = [0x4a5b58, 0x5c5546, 0x47565f, 0x57614f, 0x655c4c];
    for (let r = 0; r < 4; r++) { R(g, 0x0a1112, 42, 100 + r * 112, 426, 100); if (r < 3) for (let i = 0; i < 16; i++) if ((i * 7 + r * 5) % 11) { const h = 78 + (i * 13 + r * 7) % 18; R(g, tone[(i * 3 + r) % 5], 46 + i * 26, 200 + r * 112 - h, 23, h); R(g, 0xcfcab4, 51 + i * 26, 214 + r * 112 - h, 13, 20); } R(g, 0x32433f, 30, 200 + r * 112, 450, 12); }
    R(g, 0x0a1112, 238, 212, 50, 100); R(g, 0x9a3c30, 243, 214, 40, 98); R(g, 0xe0d9bf, 251, 230, 24, 30);
    for (const [x, w] of [[94, 142], [270, 170]]) { R(g, 0x6b5a45, x, 456, w, 80); R(g, 0x7d6b53, x - 4, 448, w + 8, 14); R(g, 0xd9d2b8, x + w / 2 - 34, 480, 68, 26); } c.add(txt(s, 165, 493, '706', 20, '#3a2f22', { fontStyle: '700' }).setOrigin(0.5));
    R(g, 0xe0dbc8, 575, 130, 180, 122); R(g, 0x9a3c30, 575, 130, 180, 20); for (let i = 0; i < 4; i++) R(g, 0x6b736c, 592, 168 + i * 18, i === 3 ? 70 : 146, 5);
    R(g, 0x000000, 510, 610, 320, 20, 10, 0.4); R(g, 0x5a4838, 500, 462, 330, 20, 3); R(g, 0x463728, 516, 482, 20, 136); R(g, 0x463728, 794, 482, 20, 136); R(g, 0x3a2d21, 536, 482, 258, 40); R(g, 0x6b5a48, 556, 418, 188, 46, 3); R(g, 0x1c1712, 566, 410, 168, 20); for (const [x, y] of [[574, 398], [570, 388]]) R(g, 0xe4dfcd, x, y, 156, 30); R(g, 0x7d918d, 777, 400, 6, 62); R(g, 0x7d918d, 758, 456, 44, 7, 3); P(g, 0x3f5a55, [[752, 372], [808, 372], [822, 404], [738, 404]]);
    R(g, 0x26343a, 872, 170, 228, 420); for (let r = 0; r < 4; r++) { R(g, r === 1 ? 0x5a6f6e : 0x4b5f60, 885, 180 + r * 102 - (r === 1 ? 18 : 0) + (r > 1 ? -18 : 0), 200, r === 1 ? 78 : 78); } R(g, 0x26343a, 885, 160, 200, 16); for (let r = 0; r < 4; r++) { const y = [180, 264, 366, 468][r]; R(g, 0xd9dccd, 945, y + 14, 80, 24, 2); R(g, 0x26343a, 955, y + 52, 60, 7); c.add(txt(s, 985, y + 26, ['703', '704', '706', '708'][r], 17, '#26312f', { fontStyle: '700' }).setOrigin(0.5)); }
    R(g, 0x39484b, 1130, 500, 100, 110, 5); R(g, 0x4d5f62, 1122, 440, 116, 62, 6); R(g, 0x0a1112, 1138, 462, 84, 8); for (let i = 0; i < 9; i++) R(g, 0xd9d4c0, 1140 + i * 9, 520, 4, 30 + (i * 7) % 18); R(g, 0xb23226, 1216, 482, 10, 8, 3);
  },
});
// 경비원이 자리를 비웠을 때 거는 팻말, 자리에 있을 때 유리 안의 모습. 받은 그림 위에도 그린다
function booth(s, c, st) {
  const g = s.add.graphics(); c.add(g); const { away } = st;
  if (hasArt('lobby')) {
    R(g, 0x1f8a5a, 122, 138, 96, 26, 4); const T = (x, y, t, z, col) => c.add(txt(s, x, y, t, z, col, { fontStyle: '700' }).setOrigin(0.5)); T(170, 151, '비상계단', 17, '#f0f6ea'); T(848, 174, '경비실', 17, '#dfe6d8');
    const ka = !st.has.includes('key') && part(s, 'key', 927, 284, 24, 42); if (ka) { c.add(ka); T(939, 320, '7', 11, '#8f2b22'); } else if (!st.has.includes('key')) { g.fillStyle(0xc9ae62).fillCircle(939, 290, 5); g.fillStyle(0x1f2e2b).fillCircle(939, 288, 1.4); R(g, 0xc9ae62, 937, 294, 4, 19); R(g, 0xe9e2c8, 929, 312, 20, 13, 2); T(939, 318, '7', 12, '#8f2b22'); }
    if (away) { R(g, 0xe0d9bf, 784, 404, 128, 44, 4); T(848, 426, '순찰 중', 23, '#26313a'); }
    else { R(g, 0x14202e, 842, 298, 88, 62, { tl: 26, tr: 26, bl: 0, br: 0 }); g.fillStyle(0x8a705e).fillEllipse(886, 278, 36, 44); R(g, 0x101925, 864, 250, 44, 20, 7); R(g, 0x0a111a, 860, 266, 52, 6, 3); g.lineStyle(2, 0x2a3a4c).lineBetween(886, 304, 886, 358); }
    return;
  }
  if (!st.has.includes('key')) { g.fillStyle(0xc9ae62).fillCircle(1014, 316, 7); R(g, 0xc9ae62, 1011, 320, 6, 30); R(g, 0xc9ae62, 1015, 338, 10, 5); R(g, 0xe9e2c8, 1002, 350, 24, 14, 2); c.add(txt(s, 1014, 357, '7', 13, '#8f2b22', { fontStyle: '700' }).setOrigin(0.5)); }
  if (away) { R(g, 0xe9e2c8, 806, 380, 112, 44, 4); c.add(txt(s, 862, 402, '순찰 중', 22, '#26313a', { fontStyle: '700' }).setOrigin(0.5)); }
  else { R(g, 0x1c2a3a, 806, 352, 108, 80, 26); g.fillStyle(0xb08e74).fillEllipse(860, 326, 46, 56); R(g, 0x16212e, 832, 292, 56, 22, 8); R(g, 0x0e1620, 828, 310, 64, 7, 3); }
}
// 받은 그림에서 형광등이 있는 자리 [x, y, w, h], 이름표가 붙을 자리
const LAMPS = { station7: [[136, 8, 246, 16], [515, 8, 260, 16], [931, 8, 262, 16]], prep7: [[126, 13, 268, 16], [525, 13, 264, 16], [906, 13, 262, 16]], records: [[150, 16, 304, 18], [868, 16, 290, 18]], room508: [[200, 14, 302, 22], [830, 14, 306, 22]], room706: [[214, 30, 280, 20], [848, 30, 272, 20]], room708: [[174, 26, 296, 18], [906, 26, 292, 18]], store: [[228, 26, 302, 18], [820, 26, 304, 18]] };
const LABELS = { machine: [[391, 183], [1115, 551]], locker: [[564, 253]], booth5: [[1117, 434]], records: [[174, 516], [990, 208], [990, 295], [990, 389], [990, 488]] };
export function drawPlace(s, pl, st) {
  if (pl.art === 'hall7') return drawHall(s, pl.room || 703, st.moved, st);
  if (/^room70[34]$/.test(pl.art)) return drawRoom(s, +pl.art.slice(4), st.changed);
  const c = s.add.container(0, 0);
  if (hasArt(pl.art)) { const im = s.add.image(W / 2, H / 2, pl.art); c.add(im.setScale(Math.max(W / im.width, H / im.height)));
    // 전기가 끊긴 곳, 손전등만 쓰는 곳: 그림의 형광등을 끈다
    const off = s.bare ? null : LAMPS[pl.art]; if (off && !pl.lit) { const g = s.add.graphics(); c.add(g); for (const [x, y, w, h] of off) R(g, 0x33423f, x, y, w, h, 2); }
    if (pl.art === 'room604' && pl.spots?.some(q => q.id === 'photo')) { const g = s.add.graphics(); c.add(g); R(g, 0x0a1213, 1003, 450, 80, 68, 3, 0.45); R(g, 0x6b4f38, 1000, 448, 80, 66, 3); R(g, 0xb9b08f, 1007, 455, 66, 52); R(g, 0x54696b, 1010, 458, 60, 46); for (const x of [1028, 1052]) { R(g, 0x9fb2b8, x - 11, 484, 22, 20, 6); g.fillStyle(0xc9a98f).fillCircle(x, 475, 7); g.fillStyle(0x241d1a).fillEllipse(x, 470, 15, 8); } R(g, 0xf0ede0, 1036, 490, 8, 7, 1); } } else { const g = s.add.graphics(); c.add(g); (DRAW[pl.art] || DRAW2[pl.art])(s, c, g); }
  if (hasArt(pl.art) && ['machine', 'locker', 'booth5', 'records'].includes(pl.art)) { const g = s.add.graphics(), n = c.list.length; (DRAW[pl.art] || DRAW2[pl.art])(s, c, g); g.destroy(); const at = LABELS[pl.art]; let q = 0; for (const o of c.list.slice(n)) if (o.type !== 'Text') o.destroy(); else if (at[q]) o.setPosition(...at[q++]); }
  if (s.bare) for (const o of [...c.list]) if (o.type === 'Text') o.destroy();
  if (pl.spots?.some(q => q.id === 'socket') && pl.art === 'lobby') { const g = s.add.graphics(); c.add(g); R(g, 0x9fa9a0, 572, 403, 42, 42, 5); R(g, 0xd9dccd, 575, 406, 36, 36, 4); for (const x of [586, 600]) g.fillStyle(0x26312f).fillCircle(x, 424, 3.5); }
  if (pl.art === 'lobby' && !s.bare) booth(s, c, pl.noKey && !st.has.includes('key') ? { ...st, has: [...st.has, 'key'] } : st);
  return c;
}
