// 둘이서(넷째 저녁): 윤다정에게 망보기나 같이 찾기를 맡긴다. 망보기 = 순찰을 일찍 알고 숨기 쉽다 / 같이 찾기 = 7층에서 찾는 시간이 절반, 대신 숨을 오래 못 참는다
export const MODES = { watch: { label: '망보기', next: 'seek', tip: '망을 본다. 누가 오면 일찍 알려 준다', patrol: { lead: 1.7, ease: true, call: '윤다정 님이 벽을 두 번 두드렸다. 누가 온다.' } }, seek: { label: '같이 찾기', next: 'watch', tip: '같이 찾는다. 찾는 시간이 절반으로 줄지만, 둘이 숨어야 한다', patrol: { air: 0.78, call: '발소리가 다가온다. 둘 다 숨어야 한다.' } } };
export const half = m => Math.ceil(m / 2);
