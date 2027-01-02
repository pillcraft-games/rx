// 수칙으로 정답을 계산한다. 게임·자동 처방(gen.js)·점검(tools/check.mjs)이 모두 이 계산 하나를 쓴다
// 지나가게 하는 수칙(pass)이 덮어 주는 실수: '의사 확인함'은 이름·병실, "안 왔어요" 딱지는 이미 나간 약. 나머지 실수와 부딪치면 'choose'
const COVER = { doctor: ['match'], again: ['sent'] };
// 앓는 병에 쓰면 안 되는 약 [병, 약, 까닭]
export const TABLE = [['천식', 'beat', '숨길이 좁아진다'], ['위 출혈', 'pain', '피가 더 난다'], ['폐 질환', 'sleep', '숨이 약해진다']];
export function judge(s, RULES) {
  const { rx, rec } = s, hit = [], on = id => RULES.some(r => r.id === id && !r.struck), ills = rec.ill + (rec.illWas || ''), all = RULES.some(r => r.id === 'match' && r.no);
  if (rx.name !== rec.name || rx.room !== rec.room || all && rx.no && rx.no !== rec.no) hit.push('match');
  if (/퇴원|사망/.test(rec.state)) hit.push('gone');
  if (rec.allergy && rec.allergy === rx.drug) hit.push('allergy');
  if (on('number') && rx.no && rx.no !== rec.no) hit.push('number');
  if (on('sent') && rec.sent && rec.sent === rx.drug) hit.push('sent');
  if (on('lung') && /폐/.test(ills) && rx.drug === 'sleep' && rec.sent === 'sleep') hit.push('lung');
  if (on('ill') && TABLE.some(([ill, d]) => ills.includes(ill) && d === rx.drug)) hit.push('ill');
  if (on('seven') && s.from7) hit.push('seven');
  const pass = on('doctor') && rx.stamp ? 'doctor' : on('urgent') && s.urgent ? 'urgent' : on('again') && s.again ? 'again' : on('order') && s.order ? 'order' : on('staff') && s.staff ? 'staff' : on('trust') && (rx.stamp || s.urgent || s.order) ? 'trust' : null;
  const rest = hit.filter(h => !(COVER[pass] || []).includes(h));
  return { hit, pass, answer: !rest.length ? 'send' : pass ? 'choose' : 'back' };
}
