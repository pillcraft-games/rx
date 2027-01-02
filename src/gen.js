// 자동 처방: 대본의 { auto: 'ok' | 'mix' } 자리를 채운다. 같은 seed면 언제나 같은 밤이 나와서 이어서 하기가 어긋나지 않는다
import { PEOPLE, ILLS, DOCTORS, LEFT, SAY, CHAT } from '../data/people.js';
import { judge, TABLE } from './rules.js';
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 이 수칙들로 낼 수 있는 실수와, 겉보기만 이상한 멀쩡한 처방
export const faultsOf = on => ['room', 'name', 'gone', 'allergy', ...(on('number') || on('nums') ? ['number'] : []), ...(on('number') ? ['number'] : []), ...(on('sent') ? ['sent', 'sent'] : []), ...(on('ill') ? ['ill', 'ill'] : [])];
export const oddsOf = on => [...(on('doctor') || on('trust') ? ['moved'] : []), ...(on('urgent') || on('trust') ? ['urgent'] : []), ...(on('again') ? ['again'] : []), ...(on('order') || on('trust') ? ['order'] : [])];
export const onOf = RULES => id => id === 'nums' ? RULES.some(r => r.id === 'match' && r.no) : RULES.some(r => r.id === id && !r.struck);
// 처방 한 장. p: 사람, ill: [병명, 약], room: 빈 병실을 주는 함수
export function make({ R, RULES, p, ill: [ill, drug], room, date, kind = 'ok', t }) {
  const pick = a => a[Math.floor(R() * a.length)], int = (a, b) => a + Math.floor(R() * (b - a + 1)), on = onOf(RULES), [name, age, twin] = p, r0 = room(), no = int(1100, 2900);
  const rx = { date, name, no, room: r0, ill, drug, doctor: pick(DOCTORS) }, rec = { name, no, age, room: r0, ill, state: '입원 중', allergy: null }, ALL = ['pain', 'sleep', 'anti', 'stomach', 'press', 'fever']; let urgent = false, again = false, order = false;
  if (on('sent')) rec.sent = R() < 0.4 ? pick(ALL.filter(d => d !== drug)) : null;
  if (kind === 'room') rec.room = room();
  if (kind === 'name') rec.name = twin;
  if (kind === 'gone') rec.state = pick(LEFT);
  if (kind === 'allergy') rec.allergy = drug;
  if (kind === 'number') { const a = String(no).split(''), i = a[2] !== a[3] ? 2 : a[1] !== a[2] ? 1 : 0;[a[i], a[i + 1]] = [a[i + 1], a[i]]; rec.no = +a.join(''); if (rec.no === no) rec.no = no + 10; }
  if (kind === 'allergyOther') rec.allergy = pick(ALL.filter(d => d !== drug));
  if (kind === 'moved') { rec.room = on('trust') ? r0 : room(); rx.stamp = '오늘 병실 옮김'; }
  if (kind === 'urgent') { urgent = true; rx.no = null; }
  if (kind === 'order') { order = true; rx.no = null; }
  if (kind === 'sent') rec.sent = drug;
  if (kind === 'again') { again = true; rec.sent = drug; }
  if (kind === 'ill') { const q = pick(TABLE); rx.drug = q[1]; rx.ill = q[1] === 'beat' ? '두근거림' : q[1] === 'pain' ? '골절' : '불면'; rec.ill = rx.ill + ', ' + q[0]; if (rec.sent === rx.drug) rec.sent = null; }
  if (kind === 'illOther') { const q = pick(TABLE.filter(q => q[1] !== drug)); rec.ill = ill + ', ' + q[0]; }
  const who = Math.floor(rx.room / 100) + '층 간호사', fill = q => q.replaceAll('{n}', rx.name).replaceAll('{m}', rec.name).replaceAll('{r}', rx.room).replaceAll('{q}', rec.room).replaceAll('{b}', rec.ill.split(', ')[1] || ''), say = a => [[who, fill(pick(a))]];
  const out = { t, kind, urgent, again, order, rx, rec, phone: say(SAY[kind].phone), wrong: say(SAY[kind].wrong) }, j = judge(out, RULES);
  out.answer = j.answer; out.why = j.pass || j.hit[0] || null; return out;
}
// N: 밤 대본, seed: 숫자, bad: 지난밤에 약을 잘못 챙긴 이어지는 환자의 이름 목록
export function build(N, seed, bad = []) {
  const { SLIPS, RULES, NIGHT, DATES } = N, R = rng(seed * 31 + NIGHT.id * 7919), int = (a, b) => a + Math.floor(R() * (b - a + 1));
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const on = onOf(RULES), people = mix(PEOPLE), chat = { early: mix(CHAT.early), late: mix(CHAT.late) }, rooms = new Set(SLIPS.filter(s => !s.auto).flatMap(s => [s.rx.room, s.rec.room]));
  const faults = mix(faultsOf(on)), odds = mix(oddsOf(on)), ills = mix(ILLS);
  const room = () => { let r; do r = int(3, 6) * 100 + int(1, 12); while (rooms.has(r)); rooms.add(r); return r; };
  let k = 0, f = 0, o = 0;
  return SLIPS.map(s => {
    if (!s.auto) return s.bad && bad.includes(s.link) ? { ...s, ...s.bad } : s;
    const late = +s.t.slice(0, 2) < 12; let kind = 'ok';
    if (s.auto === 'mix' && R() < 0.75) kind = faults[f++ % faults.length];
    else { const d = R(); if (d < 0.35) kind = on('ill') && d < 0.17 ? 'illOther' : 'allergyOther'; else if (d < 0.55 && (late || s.t > '23:30') && odds.length) kind = odds[o++ % odds.length]; }
    const out = { ...make({ R, RULES, p: people[k], ill: ills[k % ills.length], room, date: DATES[late ? 1 : 0], kind, t: s.t }), auto: s.auto }; k++;
    if (R() < 0.45) { const c = chat[late ? 'late' : 'early'].pop(); if (c) out.nice = [[Math.floor(out.rx.room / 100) + '층 간호사', c]]; }
    return out;
  });
}
