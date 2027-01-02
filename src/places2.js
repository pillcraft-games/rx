// 셋째 밤부터 나오는 장소의 임시 그림. 물건 자리는 data/eve3~6.js의 좌표와 같다. art/에 그림이 오면 그것을 쓴다
import { W, H, HAND, txt } from './ui.js';
import { P, R, room, person } from './places.js';
const lamp = (g, xs) => { for (const x of xs) { R(g, 0xe6f1e6, x, 18, 210, 13); R(g, 0xe6f1e6, x - 20, 31, 250, 38, 0, 0.05); } };
const bed = (g, x, y, w, col, flip) => { g.fillStyle(0x000000, 0.35).fillEllipse(x + w / 2, y + 100, w * 1.05, 30); R(g, 0x7d918d, x, y - 90, 12, 184, 5); R(g, 0x7d918d, x + w - 12, y - 30, 12, 124, 5); R(g, 0xb4beb4, x + 8, y - 6, w - 16, 58, 12); R(g, 0xd9ddd0, flip ? x + w - 150 : x + 18, y - 46, 128, 48, 20); R(g, col, flip ? x + 14 : x + 152, y - 22, w - 170, 76, 14); R(g, 0xffffff, flip ? x + 14 : x + 152, y - 22, w - 170, 14, 7, 0.1); R(g, 0x7d918d, x + 6, y + 50, w - 12, 10); };
const win = (g, x, y, w, h, day) => { R(g, 0x10191b, x - 8, y - 8, w + 16, h + 16); g.fillGradientStyle(day ? 0xb7c4c0 : 0x13242f, day ? 0xb7c4c0 : 0x13242f, day ? 0xe0cfa8 : 0x1d3338, day ? 0xe0cfa8 : 0x1d3338, 1).fillRect(x, y, w, h); if (!day) { R(g, 0x0c1619, x + w * 0.12, y + h * 0.3, w * 0.76, h * 0.7); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) R(g, (r * 3 + k) % 5 ? 0x15262a : 0xcdb36a, x + w * 0.17 + k * w * 0.14, y + h * 0.36 + r * h * 0.15, w * 0.08, h * 0.08); } R(g, 0x6c827f, x + w / 2 - 4, y - 6, 8, h + 12); R(g, 0x6c827f, x - 16, y + h + 4, w + 32, 12); };
const drape = (g, x, y, h, col, n = 5) => { for (let i = 0; i < n; i++) R(g, i % 2 ? col : col - 0x0a0c0c, x + i * 13, y, 13, h); };
const paper = (g, x, y, w, h, n = 4) => { R(g, 0x000000, x + 3, y + 4, w, h, 0, 0.3); R(g, 0xe4dfcd, x, y, w, h); for (let i = 0; i < n; i++) R(g, 0x6b736c, x + w * 0.12, y + h * 0.2 + i * h * 0.17, w * (i % 2 ? 0.5 : 0.74), 4); };
const seated = (g, x, y, k, top, hair, legs) => { person(g, x, y, k, top, hair); R(g, legs, x - 46 * k, y - 4 * k, 92 * k, 54 * k, 14 * k); R(g, legs, x - 42 * k, y + 36 * k, 34 * k, 100 * k, 10 * k); R(g, legs, x + 8 * k, y + 36 * k, 34 * k, 100 * k, 10 * k); };
export const DRAW2 = {
  room508(s, c, g) {
    room(g, false, 500); win(g, 170, 110, 220, 220); drape(g, 126, 96, 250, 0x4a615e); for (let i = 0; i < 6; i++) { R(g, 0xe6e0cc, 196 + i * 23, 346 - (i % 2) * 3, 19, 34); R(g, 0x3f6a66, 196 + i * 23, 346 - (i % 2) * 3, 19, 9); }
    bed(g, 780, 510, 380, 0x6f8585, true); R(g, 0x7d6550, 976, 440, 130, 60); R(g, 0x8f7660, 968, 430, 146, 12);
    R(g, 0x6b4a34, 990, 366, 96, 64, 8); R(g, 0x2a1d16, 1000, 378, 44, 42, 4); g.fillStyle(0xd8c59a).fillCircle(1066, 398, 13); R(g, 0xb23226, 1064, 388, 3, 11); g.lineStyle(3, 0xa9b0a8).lineBetween(1078, 366, 1116, 306);
    R(g, 0x35514f, 566, 442, 150, 18, 6); R(g, 0x2a4140, 574, 460, 10, 140); R(g, 0x2a4140, 698, 460, 10, 140); seated(g, 640, 436, 1.2, 0x8aa0a2, 0x5b5752, 0x7c9294); g.lineStyle(2, 0x6f8688, 0.7); for (let i = -3; i < 4; i++) g.lineBetween(640 + i * 14, 306, 640 + i * 14, 430);
  },
  room604e(s, c, g) {
    room(g, true, 500); lamp(g, [420, 860]); win(g, 106, 102, 198, 236); drape(g, 70, 86, 270, 0x6f8a86, 4); bed(g, 490, 500, 580, 0x7d99a4, true); R(g, 0x7d6550, 316, 430, 120, 172); R(g, 0x8f7660, 308, 420, 136, 14); for (const x of [336, 384]) { R(g, 0xb8a58e, x, 378, 36, 42, 6); R(g, 0xf0e8cc, x + 5, 392, 26, 13); }
    R(g, 0xf0ead6, 690, 452, 92, 58); R(g, 0x27396b, 702, 468, 60, 4); R(g, 0x27396b, 702, 482, 46, 4); for (const x of [868, 916]) { R(g, 0xe9ece6, x, 578, 38, 20, 8); R(g, 0xb9c2bd, x, 592, 38, 6, 3); }
  },
  machine(s, c, g) {
    room(g, true, 560); lamp(g, [300, 900]); for (let i = 0; i < 9; i++) { const x = 40 + i * 24; R(g, i % 2 ? 0x5d7070 : 0x7d918d, x, 0, 18, 560); R(g, 0x31444a, x - 2, 130 + (i % 3) * 120, 22, 14); }
    // 관 길잡이 판
    R(g, 0x1a2426, 214, 134, 412, 332, 10); R(g, 0x2b3a3c, 226, 146, 388, 308, 6); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 250 + k * 90, y = 168 + r * 94; R(g, 0x17221f, x, y, 78, 82); const h = (k * 3 + r) % 3; if (h) R(g, 0x7d918d, x, y + 32, 78, 18); if (h !== 1) R(g, 0x7d918d, x + 30, y, 18, 82); } R(g, 0xd9dccd, 340, 116, 160, 26, 3); c.add(txt(s, 420, 129, '관 길잡이', 17, '#26312f', { fontStyle: '700' }).setOrigin(0.5));
    paper(g, 738, 154, 120, 152, 4); R(g, 0xf2d45c, 756, 262, 84, 26);
    // 바람 기계, 작업대, 상자
    g.fillStyle(0x000000, 0.35).fillEllipse(842, 606, 240, 26); R(g, 0x44595a, 740, 420, 206, 180, 12); g.fillStyle(0x263638).fillCircle(812, 508, 62); g.lineStyle(7, 0x6d8482); for (let i = 0; i < 4; i++) g.lineBetween(812, 508, 812 + Math.cos(i * 1.57 + 0.4) * 52, 508 + Math.sin(i * 1.57 + 0.4) * 52); g.fillStyle(0xe4dfcd).fillCircle(910, 462, 22); g.lineStyle(3, 0xb23226).lineBetween(910, 462, 922, 448);
    R(g, 0xd9dccd, 974, 414, 62, 62, 6); for (const x of [992, 1016]) g.fillStyle(0x26312f).fillCircle(x, 445, 5);
    R(g, 0x6b5a45, 1060, 510, 170, 116); R(g, 0x7d6b53, 1052, 500, 186, 16); R(g, 0xd9d2b8, 1096, 546, 100, 34); c.add(txt(s, 1146, 563, '걸린 통', 18, '#3a2f22', { fontStyle: '700' }).setOrigin(0.5)); R(g, 0x35494a, 1060, 210, 170, 14); for (const x of [1076, 1120, 1164]) R(g, 0xbfd4cd, x, 156, 30, 54, 6);
  },
  room706(s, c, g) {
    room(g, false, 500); win(g, 700, 84, 190, 210); drape(g, 660, 70, 240, 0x4a615e, 3); R(g, 0xe8ebe2, 188, 186, 124, 80, 4); R(g, 0x36413f, 200, 200, 60, 10); R(g, 0xb23226, 200, 232, 98, 22); R(g, 0xf0ead6, 420, 180, 100, 76); R(g, 0x4f7a9a, 428, 188, 40, 28); R(g, 0x6b736c, 476, 196, 36, 4); R(g, 0x6b736c, 430, 228, 78, 4);
    bed(g, 200, 480, 330, 0x7d8f96); R(g, 0x59686a, 78, 378, 82, 196, 10); R(g, 0x1a2628, 90, 394, 58, 40, 4); g.fillStyle(0x8b9893).fillCircle(119, 470, 17); g.lineStyle(4, 0x9fb0aa).beginPath().arc(150, 380, 62, 3.4, 5.6).strokePath(); R(g, 0xe4dfcd, 98, 506, 44, 30);
    R(g, 0x6a5442, 446, 446, 96, 156); R(g, 0x7d6550, 440, 436, 108, 13); R(g, 0x584535, 452, 460, 84, 48); R(g, 0xa8a58f, 480, 474, 28, 22, 3); R(g, 0x6b4a34, 456, 396, 72, 40, 5); g.fillStyle(0xd8c59a).fillCircle(512, 416, 8);
    R(g, 0x8b9893, 588, 84, 230, 6); for (let i = 0; i < 7; i++) R(g, i % 2 ? 0x6f8a86 : 0x5f7a76, 598 + i * 13, 90, 13, 420); bed(g, 740, 480, 340, 0x6f8585, true); g.lineStyle(2, 0x1d2a2a); for (let i = 0; i < 6; i++) g.lineBetween(1100 + i * 9, 330 + i * 3, 1106 + i * 9, 372);
    R(g, 0x20302f, 1150, 170, 130, 400); R(g, 0x2f4443, 1164, 184, 116, 386);
  },
  locker(s, c, g) {
    room(g, true, 540); lamp(g, [260, 780]); R(g, 0x7a5f45, 114, 150, 232, 180); R(g, 0xa98a62, 122, 158, 216, 164); for (const [x, y, w, h] of [[136, 170, 70, 60], [216, 176, 50, 44], [276, 168, 54, 70], [150, 244, 80, 62]]) paper(g, x, y, w, h, 3);
    for (let i = 0; i < 4; i++) { const x = 412 + i * 98, old = i === 1; R(g, 0x26343a, x, 130, 92, 410); R(g, old ? 0x6f8480 : 0x516a6c, x + 5, 136, 82, 398); for (let k = 0; k < 4; k++) R(g, 0x35494a, x + 20, 160 + k * 11, 52, 5); R(g, old ? 0xd8cfae : 0xe8ebe2, x + 20, 218, 52, 20); g.fillStyle(0xb9c7bf).fillCircle(x + 74, 336, 5); }
    R(g, 0xa8a58f, 566, 322, 32, 26, 4); c.add(txt(s, 556, 228, '한수진', 14, '#3a2f22', { fontStyle: '700' }).setOrigin(0.5));
    R(g, 0x6c827f, 796, 156, 134, 192, 6); g.fillGradientStyle(0x9fb8b4, 0x7f9a96, 0x6d8884, 0x8ea8a3, 1).fillRect(806, 166, 114, 172); paper(g, 878, 176, 36, 46, 3);
    R(g, 0x5a4838, 812, 420, 238, 156); for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { R(g, 0x2a1f18, 822 + k * 57, 430 + r * 72, 50, 62); if ((k + r) % 3) { R(g, 0xe9ece6, 828 + k * 57, 472 + r * 72, 18, 14, 5); R(g, 0xe9ece6, 848 + k * 57, 472 + r * 72, 18, 14, 5); } } R(g, 0x35514f, 116, 556, 370, 26, 8); for (const x of [142, 452]) R(g, 0x1d2a2a, x, 582, 9, 40); R(g, 0xe8ebe2, 330, 604, 44, 22);
    R(g, 0x26393a, 1110, 190, 150, 350); R(g, 0x3f5c58, 1122, 202, 126, 338);
  },
  room708(s, c, g) {
    room(g, false, 500); win(g, 600, 90, 200, 210); drape(g, 556, 74, 244, 0x4a615e, 3); drape(g, 804, 74, 244, 0x4a615e, 3); R(g, 0xe8ebe2, 238, 192, 124, 80, 4); R(g, 0x36413f, 250, 206, 66, 10); R(g, 0xf7f6ee, 250, 230, 96, 24);
    bed(g, 250, 478, 540, 0x7d8f96); R(g, 0x0a1112, 290, 542, 470, 46, 0, 0.7); R(g, 0xe4dfcd, 500, 566, 54, 10);
    R(g, 0x5a4838, 876, 482, 270, 18, 3); R(g, 0x463728, 886, 500, 250, 88); R(g, 0x584535, 916, 510, 188, 48); g.fillStyle(0xb9b08e).fillCircle(1010, 534, 6); R(g, 0x3a2d21, 890, 588, 18, 34); R(g, 0x3a2d21, 1112, 588, 18, 34); paper(g, 930, 440, 90, 40, 3); for (const [x, col] of [[1040, 0x27396b], [1058, 0x1d2526], [1078, 0xb23226]]) R(g, col, x, 460, 40, 5, 2); R(g, 0xb8a58e, 1100, 444, 32, 38, 5); R(g, 0x7d918d, 884, 330, 6, 150); P(g, 0x3f5a55, [[860, 330], [914, 330], [926, 362], [848, 362]]);
    for (const [x, y] of [[760, 240], [772, 236], [784, 240]]) g.fillStyle(0x8fa39e, 0.4).fillEllipse(x, y, 9, 20);
  },
  store(s, c, g) {
    room(g, false, 540); R(g, 0x2b3a3b, 154, 160, 164, 180, 6); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { R(g, 0x141c1b, 168 + k * 48, 176 + r * 82, 40, 68); if (r || k < 2) R(g, 0xe4dfcd, 172 + k * 48, 172 + r * 82, 32, 50); }
    R(g, 0x8b9893, 392, 196, 190, 9); g.lineStyle(4, 0x8b9893).lineBetween(470, 200, 470, 222); P(g, 0x5a4636, [[424, 266], [516, 266], [528, 392], [412, 392]]); g.lineStyle(7, 0x46362a).beginPath().arc(470, 268, 34, Math.PI, 0).strokePath(); R(g, 0x6d5644, 420, 300, 100, 34); P(g, 0xcfd5cb, [[546, 214], [582, 214], [600, 400], [532, 400]]);
    R(g, 0x54696a, 650, 480, 230, 12); R(g, 0x6b5a45, 668, 384, 190, 98); R(g, 0x7d6b53, 660, 374, 206, 14); R(g, 0xe4dfcd, 684, 362, 156, 20); R(g, 0xd9d2b8, 716, 416, 94, 32); R(g, 0x3a4b4a, 662, 492, 10, 90); R(g, 0x3a4b4a, 858, 492, 10, 90);
    R(g, 0x20302f, 940, 120, 260, 220); for (let r = 0; r < 3; r++) { R(g, 0x3e5452, 940, 186 + r * 72, 260, 8); for (let k = 0; k < 7; k++) R(g, [0xa8794a, 0x8fa5a0, 0xb9bfae][(k + r) % 3], 950 + k * 35, 140 + r * 72, 26, 46, 4, 0.7); }
    R(g, 0x54696a, 950, 442, 210, 12); R(g, 0x31464a, 968, 344, 168, 98, 8); R(g, 0x0c1413, 980, 354, 144, 60); R(g, 0xe4dfcd, 1000, 412, 104, 30); R(g, 0x3a4b4a, 960, 454, 10, 130); R(g, 0x3a4b4a, 1142, 454, 10, 130); R(g, 0x7d6550, 1108, 590, 120, 34); R(g, 0xe9ece6, 1142, 530, 38, 60, 6); R(g, 0x3f6a66, 1142, 544, 38, 26); R(g, 0xc9cfc4, 1138, 520, 46, 14, 4);
  },
  booth5(s, c, g) {
    room(g, true, 540); lamp(g, [500]); R(g, 0x16211f, 60, 130, 250, 260); R(g, 0x2f4644, 70, 140, 230, 240); for (const x of [120, 210]) R(g, 0xbfcfc4, x, 160, 60, 10, 0, 0.5); paper(g, 702, 160, 118, 110, 4); R(g, 0x26332f, 600, 150, 76, 110); for (let i = 0; i < 6; i++) { g.fillStyle(0xb9a25f).fillCircle(616 + (i % 3) * 22, 172 + Math.floor(i / 3) * 44, 5); R(g, 0xb9a25f, 614 + (i % 3) * 22, 176 + Math.floor(i / 3) * 44, 4, 20); }
    R(g, 0x0a1112, 896, 180, 228, 172, 6); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) R(g, r === 0 && k === 1 ? 0x05090a : 0x3f625c, 904 + k * 73, 188 + r * 82, 66, 74);
    R(g, 0x35514f, 396, 440, 150, 20, 6); R(g, 0x2a4140, 404, 460, 10, 140); R(g, 0x2a4140, 528, 460, 10, 140); seated(g, 470, 430, 1.25, 0x3a4a63, 0x77746e, 0x27303f); R(g, 0x26314a, 432, 178, 76, 24, 8); R(g, 0x1b2336, 424, 200, 92, 9, 4);
    R(g, 0x6b5240, 620, 496, 560, 20, 3); R(g, 0x4b382b, 636, 516, 530, 84); R(g, 0x4f3f63, 660, 444, 164, 50, 3); R(g, 0xe4dfcd, 668, 440, 148, 40); R(g, 0x31464a, 846, 450, 70, 46, 6); R(g, 0x6b5a45, 946, 452, 180, 118); R(g, 0x7d6b53, 938, 442, 196, 16); R(g, 0xd9d2b8, 996, 488, 82, 34); c.add(txt(s, 1037, 505, '706', 20, '#3a2f22', { fontStyle: '700' }).setOrigin(0.5));
  },
  office(s, c, g) {
    g.fillGradientStyle(0x4a3f38, 0x4a3f38, 0x2f2723, 0x2f2723, 1).fillRect(0, 0, W, 540); for (let i = 0; i < 10; i++) R(g, 0x000000, i * 136, 0, 3, 540, 0, 0.18); g.fillGradientStyle(0x4b2f29, 0x4b2f29, 0x2a1a17, 0x2a1a17, 1).fillRect(0, 540, W, 180); R(g, 0x1f1815, 0, 532, W, 10);
    win(g, 140, 130, 200, 240); for (const x of [92, 330]) for (let i = 0; i < 4; i++) R(g, i % 2 ? 0x5c2620 : 0x4a1e19, x + i * 14, 104, 14, 330);
    R(g, 0x2a1d14, 768, 134, 208, 152); R(g, 0xc4a765, 774, 140, 196, 140); R(g, 0x4e6264, 786, 152, 172, 116); R(g, 0x8fa09a, 820, 186, 104, 82); R(g, 0xe9ece4, 858, 206, 30, 60, 8); g.fillStyle(0xc9a88c).fillCircle(873, 200, 12);
    R(g, 0x3a312c, 990, 276, 122, 210); R(g, 0x59686a, 996, 282, 110, 100, 5); g.fillStyle(0x9fb0aa).fillCircle(1050, 332, 20); g.lineStyle(4, 0x26312f).lineBetween(1050, 332, 1064, 320); R(g, 0x1a1412, 996, 398, 110, 80); R(g, 0xe4dfcd, 1012, 452, 78, 20);
    R(g, 0x100d0c, 500, 270, 170, 210, 46); g.fillStyle(0x000000, 0.35).fillEllipse(590, 640, 640, 30); R(g, 0x6b4a34, 330, 496, 520, 22, 3); R(g, 0x4b3324, 348, 518, 484, 116); R(g, 0x5a3e2c, 466, 536, 228, 58); g.fillStyle(0xc4a765).fillCircle(580, 566, 7); R(g, 0x23201c, 406, 444, 128, 50, 3); R(g, 0xe9e4d2, 414, 448, 112, 40); R(g, 0xe9e4d2, 622, 462, 140, 30); R(g, 0x27396b, 634, 472, 90, 4); R(g, 0x1d2526, 786, 460, 50, 6, 2);
    R(g, 0x23201c, 776, 380, 8, 110); P(g, 0x2f5a4c, [[736, 384], [824, 384], [802, 340], [758, 340]]); g.fillStyle(0xffe6a8, 0.1).fillCircle(780, 430, 110); R(g, 0x3a2d21, 1150, 150, 130, 400); for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) R(g, [0x5c2620, 0x2f4a4c, 0x6d5a35, 0x3c3350][(k + r) % 4], 1160 + k * 23, 162 + r * 76, 19, 62);
  },
  // 아침: 병원 앞 의자의 윤다정
  morn_a(s, c, g) {
    g.fillGradientStyle(0xa9b6b8, 0xa9b6b8, 0xe3cfa6, 0xe3cfa6, 1).fillRect(0, 0, W, 470); R(g, 0x5d6b6c, 0, 80, 420, 400); for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) R(g, (r + k) % 4 ? 0x7f8f90 : 0xe9cf8a, 24 + k * 64, 104 + r * 70, 40, 40); R(g, 0x8a8f86, 0, 470, W, 250); R(g, 0x777d75, 0, 470, W, 10);
    for (const [x, h] of [[900, 250], [1080, 300], [1210, 220]]) { R(g, 0x5a4a3a, x - 6, 470 - h * 0.5, 12, h * 0.5); g.fillStyle(0xb98a4a, 0.85).fillEllipse(x, 470 - h * 0.72, h * 0.6, h * 0.62); } R(g, 0x6b4f38, 520, 470, 330, 20, 5); R(g, 0x6b4f38, 520, 400, 330, 18, 5); for (const x of [544, 818]) R(g, 0x3f4a4a, x, 400, 10, 170); seated(g, 680, 456, 1.15, 0x7c6a5a, 0x2a211d, 0xa9bdbd); g.fillStyle(0x2a211d).fillEllipse(712, 320, 40, 80); for (const x of [640, 684]) R(g, 0xe9ece6, x, 590, 40, 18, 7);
  },
  // 아침: 구급차, 2층 창가의 그림자
  morn_b(s, c, g) {
    g.fillGradientStyle(0x93a5ad, 0x93a5ad, 0xdcc7a0, 0xdcc7a0, 1).fillRect(0, 0, W, 500); R(g, 0x5d6b6c, 120, 0, 700, 510); for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) R(g, r === 2 && k === 4 ? 0xf0d48a : 0x7f8f90, 156 + k * 82, 24 + r * 104, 52, 66); person(g, 510, 288, 0.42, 0x23282b, 0x3a3a3a, 0x5a5a58); R(g, 0x3c4a4b, 380, 424, 190, 86); R(g, 0x80867e, 0, 510, W, 210);
    R(g, 0xe9ece6, 700, 380, 420, 200, 18); R(g, 0xe9ece6, 1080, 440, 120, 140, 18); R(g, 0x35494f, 1096, 456, 76, 60, 6); R(g, 0xb23226, 700, 490, 500, 26); R(g, 0xb23226, 850, 410, 14, 54); R(g, 0xb23226, 830, 430, 54, 14); R(g, 0xe05a48, 900, 362, 70, 20, 6); for (const x of [800, 1110]) { g.fillStyle(0x1d2526).fillCircle(x, 584, 38); g.fillStyle(0x8b9893).fillCircle(x, 584, 16); }
    person(g, 620, 560, 0.95, 0xa9bdbd, 0x2a211d); R(g, 0xa9bdbd, 588, 580, 64, 60, 8);
  },
  // 마지막 추리: 약제부 유리창 너머의 원장
  face(s, c, g) {
    g.fillStyle(0x1d2a2b).fillRect(0, 0, W, H); g.fillGradientStyle(0x2d3f40, 0x1a2829, 0x121c1d, 0x121c1d, 1).fillRect(60, 40, 1160, 500); R(g, 0x3d5150, 60, 40, 1160, 30); for (const x of [220, 900]) R(g, 0xdfeae0, x, 56, 160, 8, 0, 0.7); R(g, 0x0d1516, 900, 130, 180, 410); R(g, 0x0a1112, 430, 170, 90, 370);
    person(g, 250, 540, 1.95, 0x2c313a, 0xa3a4a2); P(g, 0xe9ece4, [[226, 352], [274, 352], [250, 420]]); P(g, 0x5c2620, [[243, 356], [257, 356], [261, 416], [250, 430], [239, 416]]);
    g.fillStyle(0xbfe0d8, 0.07).fillRect(60, 40, 1160, 500); g.fillStyle(0xffffff, 0.05).fillPoints([[470, 40], [600, 40], [400, 540], [270, 540]].map(([x, y]) => ({ x, y })), true); R(g, 0x4d6261, 40, 20, 1200, 20); R(g, 0x4d6261, 40, 20, 20, 540); R(g, 0x4d6261, 1220, 20, 20, 540); R(g, 0x4d6261, 640, 20, 14, 540); g.lineStyle(5, 0x7d918d).strokeCircle(420, 460, 30);
    R(g, 0x5a6d68, 0, 548, W, 26); R(g, 0x31423f, 0, 574, W, 146); for (const [x, y] of [[120, 590], [300, 604], [470, 588]]) paper(g, x, y, 130, 84, 3); R(g, 0x23201c, 640, 600, 90, 46, 6); g.fillStyle(0xe05a48).fillCircle(716, 612, 6);
  },
  end_quiet(s, c, g) { room(g, false, 520); R(g, 0x6b5240, 180, 480, 920, 26, 3); R(g, 0x4b382b, 200, 506, 880, 120); R(g, 0x2f3b3c, 520, 390, 240, 92, 8); R(g, 0x0d1415, 548, 402, 184, 10); for (let i = 0; i < 16; i++) R(g, 0xe4dfcd, 552 + i * 11, 484, 6, 60 + (i * 37) % 60); paper(g, 566, 322, 148, 80, 3); g.fillStyle(0xffe6a8, 0.07).fillCircle(640, 400, 240); },
  end_names(s, c, g) { g.fillGradientStyle(0xb9c6c4, 0xb9c6c4, 0xe8d3a6, 0xe8d3a6, 1).fillRect(0, 0, W, 540); R(g, 0x7d918d, 0, 540, W, 180); R(g, 0x7a5f45, 200, 110, 880, 380, 6); R(g, 0xa98a62, 214, 124, 852, 352); for (let i = 0; i < 5; i++) { paper(g, 246 + i * 162, 180 + (i % 2) * 24, 136, 200, 4); g.fillStyle(0x9c2f26).fillCircle(314 + i * 162, 190 + (i % 2) * 24, 7); } },
  end_home(s, c, g) { g.fillGradientStyle(0x5d6b6c, 0xe8c88e, 0x3f4d4e, 0xc9a56c, 1).fillRect(0, 0, W, 540); R(g, 0x6b5240, 0, 520, W, 200); R(g, 0x4b382b, 0, 520, W, 10); R(g, 0x7d918d, 180, 0, 60, 430, 10); R(g, 0xbfd4cd, 192, 0, 36, 430, 0, 0.5); R(g, 0x2f3b3c, 168, 430, 84, 40, 6); R(g, 0xf0ead6, 520, 430, 250, 150, 4); for (let i = 0; i < 4; i++) R(g, 0x6b736c, 544, 462 + i * 24, i === 3 ? 90 : 190, 5); R(g, 0xb23226, 680, 526, 66, 30, 4); R(g, 0xe9ece6, 900, 160, 20, 330); P(g, 0xe9ece6, [[850, 190], [970, 190], [1000, 480], [820, 480]]); },
};
