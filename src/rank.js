// 끝없는 당직 순위(이번 주·전체): 구글 플레이 게임즈. 안드로이드 앱의 부품 PlayRank(android/.../PlayRank.java)가 다리 역할
// 켜는 법: 플레이 콘솔에서 순위표를 하나 만들고 그 번호를 BOARD에, 게임즈 앱 번호를 android/.../values/strings.xml의 game_services_project_id에 넣는다
// 점수는 버틴 시간(분). 번호가 없거나 안드로이드 앱이 아니면 rankOn()이 false라 순위 버튼이 나오지 않는다. 시험은 window.NP_FAKE로 가짜 순위를 쓴다
import { save, rank, keepRank } from './store.js';
const BOARD = '';
const plug = () => window.NP_FAKE?.PlayRank || window.Capacitor?.Plugins?.PlayRank, board = () => window.NP_FAKE?.board || BOARD;
export const rankOn = () => !!(plug() && board());
const call = (p, ms = 8000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
// 구글의 한 주는 일요일 0시(UTC-7)에 바뀐다 = 한국 시간 일요일 오후 4시
export const weekOf = (ms = Date.now()) => Math.floor((ms - 7 * 36e5 - 3 * 864e5) / (7 * 864e5));
export async function signedIn() { try { return !!(await call(plug().isSignedIn())).signedIn; } catch (e) { return false; } }
export async function signIn() { try { return !!(await call(plug().signIn(), 60000)).signedIn; } catch (e) { return false; } }
// 보낼 점수: 이번 주의 못 보낸 기록, 또는 아직 한 번도 안 보낸 내 최고 기록. 지난주의 평범한 기록은 이번 주에 섞이지 않게 버린다
export const owed = (week = weekOf()) => Math.max(rank.wait && rank.wait.week === week ? rank.wait.min : 0, save.best && save.best.min > rank.sent ? save.best.min : 0);
let going = null;
export function flush() {
  return going ||= (async () => {
    try {
      for (let min; rankOn() && (min = owed());) {
        if (!await signedIn()) return false;
        await call(plug().submit({ board: board(), score: min }));
        rank.sent = Math.max(rank.sent, min); if (rank.wait && (rank.wait.week !== weekOf() || rank.wait.min <= min)) rank.wait = null; keepRank();
      }
      return true;
    } catch (e) { return false; }
  })().finally(() => { going = null; });
}
// 당직이 끝날 때마다 부른다. 못 보내면 폰에 남겨 두었다가 타이틀이나 순위 창을 열 때 다시 보낸다
export async function submit(min) {
  if (!rankOn() || min <= 0) return false;
  const week = weekOf(); if (!rank.wait || rank.wait.week !== week || rank.wait.min < min) { rank.wait = { min, week }; keepRank(); }
  if (going) await going; return flush();
}
// span: 'week' | 'all'. { rows: [{ rank, name, score, me }], me: { rank, score } } 또는 null(못 불러옴)
export async function top(span) { try { return await call(plug().top({ board: board(), span })); } catch (e) { return null; } }
