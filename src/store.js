// 저장: 브라우저에 둔다. 이름이 night-pharmacy-로 시작해 약국 타이쿤 저장과 섞이지 않는다. 저장이 막힌 곳에서는 켜 둔 동안만 기억한다
const mem = {}, K = 'night-pharmacy-';
const get = (k, d) => { try { const v = localStorage.getItem(K + k); return v ? { ...d, ...JSON.parse(v) } : mem[k] || d; } catch (e) { return mem[k] || d; } };
const put = (k, v) => { mem[k] = v; try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} };
// cur: 하던 밤 { night, i, miss, right, seed, stage, sec, eve } 또는 없음, cleared: 끝낸 밤 수, clues: 찾은 단서, fate: 이어지는 환자 { 이름: { 밤: 1 바르게 / 0 놓침 } }, intro: 처음 이야기를 봤나, pairs: 찾은 거짓말('703-0'), solved: 그날 밤을 맞춘 밤, ends: 본 결말, best: 끝없는 당직의 가장 긴 기록 { min, n }
export const save = get('save', { cur: null, cleared: 0, clues: [], fate: {}, intro: false, pairs: [], solved: [], ends: [], best: null });
export const keep = () => put('save', save);
// rank: 구글 순위에 보낸 가장 긴 기록(sent)과 아직 못 보낸 기록 { min, week }
export const rank = get('rank', { sent: 0, wait: null });
export const keepRank = () => put('rank', rank);
export const opt = get('opt', { vol: 8, mus: 7, bright: 2, easy: false });
export const keepOpt = () => put('opt', opt);
