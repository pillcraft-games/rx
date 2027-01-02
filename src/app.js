// 휴대폰 앱(Capacitor)에서만 쓰는 것: 안드로이드 뒤로 가기 버튼. 웹에서는 아무것도 하지 않는다
import { G, mark } from './main.js';
import { openSettings } from './settings.js';

export function initApp(game) {
  if (!window.Capacitor?.isNativePlatform?.()) return;
  const P = window.Capacitor.Plugins || {}; P.SystemBars?.hide?.()?.catch?.(() => {});
  P.App?.addListener?.('backButton', () => {
    const s = game.scene.getScenes(true).slice(-1)[0]; if (!s) return;
    const top = [s.setBox, s.book, s.pad, s.pipe, s.pull, s.menu, s.box].find(c => c?.active);
    if (top) return top.shut?.();   // 열린 창이 있으면 그것부터 닫는다
    if (s.scene.key === 'Title') return P.App.minimizeApp();
    if (s.talk || s.busy) return;   // 대사가 나오는 중에는 그대로 둔다
    openSettings(s, () => { mark(); G.on = false; s.scene.start('Title'); });
  });
}
