import { sharpen } from './hires.js';
import { initFit, bindGame } from './fitscreen.js';
import { initApp } from './app.js';
import { W, H } from './ui.js';
import { NIGHTS, NAMES } from '../data/nights.js';
import * as STORY from '../data/story.js';
import * as FOLK from '../data/people.js';
import { build } from './gen.js';
import * as EXTRA from '../data/endless.js';
import { save, keep } from './store.js';
import { applyOpt } from './settings.js';
import { loadArt, makePhotos } from './art.js';
import Title from './scenes/Title.js';
import Prologue from './scenes/Prologue.js';
import Night from './scenes/Night.js';
import Morning from './scenes/Morning.js';
import Evening from './scenes/Evening.js';
import Confront from './scenes/Confront.js';
import Endless from './scenes/Endless.js';
import Ending from './scenes/Ending.js';
import * as FINAL from '../data/final.js';

// 지금 하는 밤. night: 몇 번째 밤(1부터), i: 몇 번째 처방, miss·right: 틀린·맞힌 수, seed: 자동 처방을 정하는 숫자, stage: night 근무 / morning 아침 / eve 저녁 조사 / face 마지막 추리 / endless 끝없는 당직 / floor 예전 저장의 7층, face: 마지막 추리의 진행, eve: 저녁 조사의 상태, sec: 걸린 시간(초), work: 그중 근무에 걸린 시간, on: 진행 중
export const G = { night: 1, i: 0, miss: 0, right: 0, seed: 1, stage: 'night', sec: 0, work: 0, eve: null, face: null, on: false };
export const SCENE = { night: 'Night', morning: 'Morning', eve: 'Evening', floor: 'Evening', face: 'Confront', endless: 'Endless' };
let made = null;
// 지금 밤의 대본. 자동 처방 자리를 채우고, 지난밤에 놓친 이어지는 환자의 대사를 바꾼다
export function data() {
  const bad = Object.keys(save.fate).filter(k => save.fate[k][G.night - 1] === 0), key = [G.night, G.seed, ...bad].join();
  if (made?.key !== key) { const N = NIGHTS[G.night - 1]; made = { key, N: { ...N, SLIPS: build(N, G.seed, bad) } }; }
  return made.N;
}
const newSeed = () => 1 + Math.floor(Math.random() * 1e6);
export const begin = (night, from = {}) => {
  Object.assign(G, { i: 0, miss: 0, right: 0, seed: newSeed(), stage: 'night', sec: 0, work: 0, eve: null, face: null, replay: false }, from, { night, on: true });
  if (G.stage === 'floor') G.stage = 'eve';   // 예전 저장: 근무 뒤 7층에 있던 자리는 저녁 조사로 잇는다
  // 예전 저장(한 밤에 10장)의 자리를 지금 대본의 같은 처방으로 옮긴다
  // replay: 끝낸 밤의 7층만 다시 볼 때. 하던 밤의 저장은 건드리지 않는다
  if (from.i && !from.seed) { const L = NIGHTS[night - 1].SLIPS; G.i = Math.max(0, L.findIndex((s, k) => !s.auto && L.slice(0, k).filter(q => !q.auto).length === from.i)); }
  mark();
};
// 처방 한 장마다 저장
export const mark = () => { if (G.replay) return; const { night, i, miss, right, seed, stage, sec, work, eve, face } = G; save.cur = { night, i, miss, right, seed, stage, sec, work, eve, face }; keep(); };
export const finish = () => { save.cleared = Math.max(save.cleared, G.night); if (!G.replay) save.cur = NIGHTS[G.night] ? { night: G.night + 1, i: 0 } : null; keep(); };
export const addPair = (room, i) => { const k = room + '-' + i; if (!save.pairs.includes(k)) save.pairs.push(k); keep(); };
export const addClue = id => { if (save.clues.includes(id)) return false; save.clues.push(id); keep(); return true; };
// 걸린 시간: 화면을 보고 있고, 최근 1분 반 안에 손을 댄 동안만 센다
let touched = 0; for (const e of ['pointerdown', 'pointermove']) window.addEventListener(e, () => { touched = Date.now(); }, { passive: true });
setInterval(() => { if (G.on && !document.hidden && Date.now() - touched < 90000) G.sec++; }, 1000);

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() { const ld = document.getElementById('loading'); this.load.on('progress', v => { if (ld) ld.textContent = `불을 켜는 중… ${Math.round(v * 100)}%`; }); loadArt(this); }   // 느린 인터넷에서 검은 화면만 보이지 않게
  create() { const ld = document.getElementById('loading'); if (ld) { ld.style.opacity = 0; ld.style.pointerEvents = 'none'; setTimeout(() => ld.remove(), 600); } makePhotos(this); applyOpt(this.game); this.scene.start('Title'); }
}
function start(prev) {
  if (prev?.on && NIGHTS[prev.night - 1]) prev.seed ? Object.assign(G, prev) : begin(prev.night, prev);   // 새 판이 올라와 페이지가 다시 열려도 하던 곳부터 잇는다
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: W, height: H, backgroundColor: '#070b0c',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER }, loader: { imageLoadType: 'HTMLImageElement' },
    fps: { target: 60, forceSetTimeOut: !!window.NP_FAST }, audio: { noAudio: true },
    scene: [Boot, Title, Prologue, Night, Morning, Evening, Confront, Endless, Ending], callbacks: { postBoot: g => { bindGame(g); sharpen(g); initApp(g); } },
  });
  window.claude?.hot?.snapshot?.(() => ({ ...G }));
  window.np = { game, G, save, begin, SCENE };
}
// 한글 글꼴은 쓰는 글자를 미리 받아야 처음부터 제대로 보인다
const strs = o => typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strs) : o && typeof o === 'object' ? Object.values(o).flatMap(strs) : [];
const all = strs([NIGHTS, NAMES, { ...FINAL }, { ...EXTRA }, { ...STORY }, { ...FOLK }]).join('') + '죽은 환자의 처방전 3년 전에 떠난 사람이 약을 부탁한다 야간 약제부 환자 기록 근무 수칙 효과음 음악 불 켜기 끄기 배터리 충전 원장이 방에 있음 돌아옴 바꾸기 제자리에 둔다 흔적 관 길잡이 걸린 통 안 왔어요 원장 지시 쪽지 보낸 사람 나간 약 함께 쓰면 위험 내민다 단서가 없다 넘어간다 결말 모자란 것 증언 추리만 끝없는 당직 최고 기록 남은 기회 버틴 고쳐 쓴다 이름 병실 번호 병명 상태 알레르기 없음 약 의사 날짜 호 세 보내기 돌려보내기 병동에 전화 확인함 긴급 비어 있음 근무 시작 이어서 하기 고르기 처음부터 준비 중입니다 끝냄 설정 소리 크기 화면 밝기 닫기 타이틀로 끔 이번에는 막아 본다 으로 바르게 처리했습니다 걸린 시간 분 초 단서 수첩 내려간다 복도로 번호 지움 그만둔다 건너뛰기 앞 장 다음 덮는다 아직 찾지 못한 만나지 살아 있는 사람들 7층과 어떤 사이인지 모른다 적었다 조사 약사 구인 급여 두 배 밤부터 혼자 바로 출근하실 분 올린 날 카드 병동 경비원 순찰 중 느슨하게 보통 비상계단 경비실 저녁 시 출근까지 시간 그날 밤 맞추기 맞대기 서로 어긋나는 단서 두 개를 맞대 본다 거짓말 누가 무엇을 했나 카드를 알맞은 시각에 놓는다 쓰지 않는 카드도 있다 한 두 세 네 다섯 칸이 맞지 않는다 이 둘은 이제 있었는지 볼 수 숫자를 위아래로 밀어 돌린다 당겨 발소리가 다가온다 숨어야 빛이 여러 번 짧게 지나간다 길게 머문다 멀어지면 놓고 숨을 쉰다 다가오면 화면을 누른 채로 참는다 숨이 찼다 지금 참고 있다 멀어진다 계단 쪽으로 멀어졌다 불을 켰다 켜자 무언가 스치는 소리가 났다 덜컹거리는 복도까지 울린다 더 틀리면 올 것 같다 열쇠를 챙겼다 약제부 문을 열기 전에 의자에 앉아 수첩을 폈다 전 다시 간다 다음 순찰 지하 층 엘리베이터 어디로 갈까 그만둔다 남은 의문 근무 외웠다 보냈다 0123456789.:▼−+';
initFit();
(async () => {
  await Promise.race([Promise.all(['500 20px "Noto Serif KR"', '700 20px "Noto Serif KR"', '400 20px "Nanum Pen Script"', '400 20px "Song Myung"'].map(f => document.fonts.load(f, all))), new Promise(r => setTimeout(r, 5000))]).catch(() => {});
  const hot = window.claude?.hot;
  hot?.ready ? hot.ready(start) : start(hot?.data ?? null);
})();
