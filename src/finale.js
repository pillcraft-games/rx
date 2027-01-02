// 결말 고르기와 끝없는 당직의 처방: 화면과 상관없는 계산. 게임과 점검(tools/check.mjs)이 같이 쓴다
import { make, rng } from './gen.js';
import { judge } from './rules.js';
import { PEOPLE, ILLS, DOCTORS } from '../data/people.js';
import { DRUGS } from '../data/night1.js';
import { LINKS } from '../data/story.js';
import { SAYS, NOTES } from '../data/final.js';
import { BASE, MORE, TEXT } from '../data/endless.js';
export const EACH = 4, STEP = 15;   // 끝없는 당직: 한 시간에 네 장, 한 장에 15분
// 증언하러 오는 사람: 마지막에 약을 바르게 챙겼고, 놓친 것이 한 번 이하
export const comes = (fate, q) => { const v = Object.keys(q.nights).map(n => fate[q.id]?.[n]).filter(x => x !== undefined); return v.length > 0 && v[v.length - 1] === 1 && v.filter(x => !x).length <= 1; };
export const has = (clues, q) => [...q.ok, ...q.also].some(k => clues.includes(k));
export const endOf = (clues, fate) => SAYS.some(q => !has(clues, q)) ? 'stamp' : LINKS.every(q => comes(fate, q)) && NOTES.every(k => clues.includes(k)) ? 'home' : 'names';
// h시간째의 수칙. 같은 숫자(seed)면 늘 같다
export function rulesAt(seed, h) {
  const R = rng(seed * 17 + 5), pick = a => a[Math.floor(R() * a.length)], L = []; let left = [...MORE];
  for (let k = 0; k <= h; k++) {
    if (L.length === 3) { const i = Math.floor(R() * 3); left.push(L.splice(i, 1)[0].id); }
    const id = pick(k ? left.filter(q => q !== left[left.length - 1] || left.length < 7) : left); left = left.filter(q => q !== id);
    const v = id === 'floor' ? pick([3, 4, 5, 6]) : id === 'doctor' ? pick(DOCTORS) : id === 'drug' ? pick(['pain', 'sleep', 'anti', 'stomach', 'press', 'fever']) : null; L.push({ id, v, at: k, text: TEXT[id].replace('{v}', id === 'drug' ? DRUGS[v][0] + '(' + DRUGS[v][1] + ')' : v) });
  }
  return [...BASE, ...L.map(r => ({ ...r, fresh: r.at === h }))];
}
const TEST = { floor: (s, v) => Math.floor(s.rx.room / 100) === v, doctor: (s, v) => s.rx.doctor === v, drug: (s, v) => s.rx.drug === v, urgent: s => !!s.urgent, stamp: s => !!s.rx.stamp, old: s => s.rec.age > 70, four: s => s.rx.room % 10 === 4 };
// 걸리는 수칙의 번호들. 하나라도 있으면 돌려보내는 것이 맞다
export function hits(s, RULES) { const j = judge(s, RULES).hit; return RULES.map((r, i) => (TEST[r.id] ? TEST[r.id](s, r.v) : j.includes(r.id)) ? i : -1).filter(i => i >= 0); }
export function slipAt(seed, n) {
  const h = Math.floor(n / EACH), RULES = rulesAt(seed, h), R = rng(seed * 101 + n * 7907), pick = a => a[Math.floor(R() * a.length)], bad = R() < 0.52, want = bad ? pick([...RULES, ...RULES.filter(r => r.fresh), ...RULES.slice(3)]) : null, on = id => RULES.find(r => r.id === id), T = 1320 + n * STEP, t = `${String(Math.floor(T / 60) % 24).padStart(2, '0')}:${String(T % 60).padStart(2, '0')}`;
  for (let k = 0; ; k++) {
    let p = pick(PEOPLE), ill = pick(ILLS.filter(q => q[1] !== 'beat')), kind = 'ok'; const used = new Set();
    if (want?.id === 'old') p = pick(PEOPLE.filter(q => q[1] > 70)); if (want?.id === 'drug') ill = pick(ILLS.filter(q => q[1] === want.v));
    const room = () => { let r; do r = (want?.id === 'floor' ? want.v : 3 + Math.floor(R() * 4)) * 100 + (want?.id === 'four' ? 4 : 1 + Math.floor(R() * 12)); while (used.has(r)); used.add(r); return r; };
    if (want?.id === 'match') kind = pick(['room', 'name', 'number']); else if (['gone', 'allergy', 'sent', 'ill'].includes(want?.id)) kind = want.id; else if (R() < 0.25) kind = 'allergyOther';
    const s = make({ R, RULES, p, ill, room, date: '2026. 11. ' + (21 + Math.floor(T / 1440)), kind, t }); s.rx.doctor = want?.id === 'doctor' ? want.v : pick(DOCTORS); if (want?.id === 'urgent' || !bad && R() < 0.08) s.urgent = true; if (want?.id === 'stamp' || !bad && R() < 0.08) s.rx.stamp = '오늘 확인';
    const hit = hits(s, RULES); if (bad ? !hit.length : hit.length && k < 200) continue; return { ...s, hit, answer: hit.length ? 'back' : 'send' };
  }
}
