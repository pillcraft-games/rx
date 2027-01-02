// 밤 목록. nightN.js(근무)와 eveN.js(저녁 조사). 일곱째 밤은 저녁이 없고 마지막 추리(final.js)로 이어진다
import * as n1 from './night1.js';
import * as n2 from './night2.js';
import * as n3 from './night3.js';
import * as n4 from './night4.js';
import * as n5 from './night5.js';
import * as n6 from './night6.js';
import * as n7 from './night7.js';
import * as e1 from './eve1.js';
import * as e2 from './eve2.js';
import * as e3 from './eve3.js';
import * as e4 from './eve4.js';
import * as e5 from './eve5.js';
import * as e6 from './eve6.js';
export const NIGHTS = [{ ...n1, ...e1 }, { ...n2, ...e2 }, { ...n3, ...e3 }, { ...n4, ...e4 }, { ...n5, ...e5 }, { ...n6, ...e6 }, { ...n7 }];
export const NAMES = ['첫째 밤', '둘째 밤', '셋째 밤', '넷째 밤', '다섯째 밤', '여섯째 밤', '일곱째 밤'];
// 수첩의 한 장 제목
export const pageName = k => { const { EVE: E, NIGHT: N } = NIGHTS[k - 1]; return NAMES[k - 1] + ', ' + (E.label || E.room + '호 ' + N.who.split(',')[0]); };
