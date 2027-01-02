// 큰 모니터에서도 선명하게: 게임 안의 좌표는 1280×720 그대로 두고, 실제로 그리는 점의 수만 화면 크기에 맞춘다
const MAX = 2;   // 가로 2560까지. 그 이상은 느려지기만 해서 늘려 보여 준다

export function sharpen(game) {
  const r = game.renderer, gl = r.gl;
  if (!gl || r.type !== Phaser.WEBGL) return;
  const { width: w, height: h } = game.scale.baseSize, canvas = game.canvas;
  const view = gl.viewport.bind(gl), cut = gl.scissor.bind(gl);
  let sx = 1, sy = 1, bound = null, fbH = h, vpReq = [0, 0, w, h], scReq = null;
  // 화면에 바로 그릴 때만 키운다 (중간 그림판은 그대로). GL에 실제로 묶인 대상으로 판단한다.
  // Phaser는 그림판에 그릴 때 viewport를 먼저 정하고 그다음 그림판을 묶기도 한다. 그때 화면 기준으로 키운 값이 그림판에 그대로 남아
  // 그림판 속 배경이 배율만큼 커지고 아래로 밀렸다(배율이 1이 아닌 폰·고화질 화면). 그래서 요청값을 기억해 두고, 묶는 대상이 바뀔 때마다 맞는 배율로 다시 적용한다
  const main = () => !bound;
  const applyVp = () => { const [x, y, a, b] = vpReq; main() ? view(Math.round(x * sx), Math.round(y * sy), Math.round(a * sx), Math.round(b * sy)) : view(x, y, a, b); };
  const applySc = () => { if (!scReq) return; const [x, y, a, b] = scReq; main() ? cut(Math.floor(x * sx), Math.floor(y * sy), Math.ceil(a * sx), Math.ceil(b * sy)) : cut(x, y, a, b); };
  const bind = gl.bindFramebuffer.bind(gl);
  gl.bindFramebuffer = (t, fb) => {
    const r0 = bind(t, fb);
    if (t === gl.FRAMEBUFFER || t === gl.DRAW_FRAMEBUFFER) { const was = bound; bound = fb || null; if (!was !== !bound) { applyVp(); applySc(); } }
    return r0;
  };
  // Phaser는 이 높이로 자르는 위치를 계산한다. 화면이면 게임 좌표(720)로 알려 주고 아래에서 한꺼번에 키운다. 그림판이면 Phaser가 넣은 그 높이
  Object.defineProperty(r, 'drawingBufferHeight', { configurable: true, get: () => main() ? h : fbH, set(v) { fbH = v; } });
  gl.viewport = (x, y, a, b) => { vpReq = [x, y, a, b]; applyVp(); };
  gl.scissor = (x, y, a, b) => { scReq = [x, y, a, b]; applySc(); };
  // 세로로 든 폰에서는 게임을 눕혀 보여 주므로(fitscreen.js) 긴 쪽이 게임의 가로다
  const fit = () => {
    const k = Math.min(MAX, Math.max(1, Math.max(canvas.getBoundingClientRect().width, canvas.getBoundingClientRect().height) * (window.devicePixelRatio || 1) / w));
    const cw = Math.round(w * k), ch = Math.round(h * k);
    if (cw === canvas.width && ch === canvas.height) return;
    canvas.width = cw; canvas.height = ch; sx = cw / w; sy = ch / h;
    gl.viewport(0, 0, w, h); gl.scissor(0, 0, w, h);
  };
  fit();
  game.scale.on('resize', fit);
  window.addEventListener('resize', () => setTimeout(fit, 60));
}

// 큰 그림을 게임 안에서는 w×h로 쓰기. sw×sh는 빈 자리까지 합친 그림 전체의 게임 크기
export function asSize(scene, key, w, h, sw = w, sh = h) {
  const tex = scene.textures.get(key), src = tex.source[0];
  if (scene.game.renderer.type !== Phaser.WEBGL) {   // 구형 브라우저: 미리 줄여 둔다
    const c = document.createElement('canvas'), im = src.image; c.width = w; c.height = h;
    c.getContext('2d').drawImage(im, 0, 0, im.width * w / sw, im.height * h / sh, 0, 0, w, h);
    scene.textures.remove(key); scene.textures.addCanvas(key, c); return;
  }
  src.width = sw; src.height = sh;
  tex.get().setSize(w, h, 0, 0);
}
