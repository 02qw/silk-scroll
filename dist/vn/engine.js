// 寻佛西行 · 2.5D 电影渲染器
// 多层平面 + 真实透视相机（3D 视差）+ 着色器转场 + 尘埃/体积光/颗粒
// 纯 WebGL2，无第三方依赖。

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const LAYER_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTex;
uniform vec3 uCamPos;
uniform vec3 uCamRot;
uniform float uFov;
uniform float uAspect;
uniform vec3 uCenter;
uniform vec2 uSize;
uniform float uAlpha;
uniform vec3 uTint;
uniform float uTintMix;
uniform float uFog;
uniform vec3 uFogColor;
uniform float uInk;      // 0 正常，1 墨色压暗
uniform float uDesat;    // 去饱和
uniform float uGlow;     // 描金增益

vec3 rotY(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(c*v.x + s*v.z, v.y, -s*v.x + c*v.z); }
vec3 rotX(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x, c*v.y - s*v.z, s*v.y + c*v.z); }
vec3 rotZ(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(c*v.x - s*v.y, s*v.x + c*v.y, v.z); }

void main(){
  vec2 ndc = vUv * 2.0 - 1.0;
  float th = tan(uFov * 0.5);
  vec3 dir = vec3(ndc.x * th * uAspect, ndc.y * th, -1.0);
  dir = rotX(dir, uCamRot.y);
  dir = rotY(dir, uCamRot.x);
  dir = rotZ(dir, uCamRot.z);
  float t = (uCenter.z - uCamPos.z) / dir.z;
  if (t <= 0.0) discard;
  vec3 p = uCamPos + dir * t;
  vec2 uv = (p.xy - uCenter.xy) / uSize + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;

  vec4 c = texture(uTex, uv);
  if (c.a < 0.004) discard;

  // 远雾：越远越沉入青灰
  float depthFog = clamp((abs(uCenter.z) - 1.4) / 4.5, 0.0, 1.0) * uFog;
  c.rgb = mix(c.rgb, uFogColor, depthFog);

  // 调色：去饱和 + 墨压 + 描金
  float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  c.rgb = mix(c.rgb, vec3(lum), uDesat);
  c.rgb *= mix(1.0, 0.55, uInk);
  float gilt = smoothstep(0.52, 0.92, c.r) * smoothstep(0.30, 0.72, c.g) * smoothstep(0.18, 0.55, c.b);
  c.rgb += vec3(0.10, 0.072, 0.022) * gilt * uGlow;

  outColor = vec4(c.rgb, c.a * uAlpha);
}`;

const COMP_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uNext;
uniform sampler2D uPrev;
uniform sampler2D uGrain;
uniform sampler2D uInkTex;
uniform float uProg;      // 0 = 旧，1 = 新
uniform float uMode;      // 0 无，1 墨染，2 绢卷，3 壁画裂，4 金扫，5 溶，6 推镜
uniform float uTime;
uniform float uAspect;
uniform vec2 uRes;
uniform float uShake;
uniform float uFlash;
uniform float uDust;
uniform float uInk;
uniform float uGrade;
uniform vec3 uTint;
uniform float uTintAmt;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

vec2 zoom(vec2 uv, float z){ return (uv - 0.5) * z + 0.5; }

void main(){
  vec2 uv = vUv;
  uv.x += sin(uv.y * 11.0 + uTime * 0.7) * 0.0011 * uShake;

  vec2 uvPrev = uv, uvNext = uv;
  float reveal = uProg;

  if (uMode == 1.0) {
    // 墨染：噪声阈值从 1.25 压到 -0.30
    float n = fbm(uv * 3.2 + 11.0);
    float th = 1.25 - uProg * 1.55;
    reveal = smoothstep(th - 0.12, th + 0.12, n);
    uvPrev = zoom(uv, 1.0 + 0.05 * uProg);
  } else if (uMode == 2.0) {
    // 绢卷：竖向展开，边缘有布纹与高光
    float wave = 0.014 * sin(uv.y * 26.0 + uTime * 1.4) + 0.008 * sin(uv.y * 61.0);
    float x = (uv.x + wave) * 0.96 + 0.02;
    reveal = 1.0 - smoothstep(uProg - 0.05, uProg + 0.05, x);
    uvNext = vec2(uv.x - 0.006 * (1.0 - reveal), uv.y);
  } else if (uMode == 3.0) {
    // 壁画裂纹：沿噪声脊线剥落
    float n = fbm(uv * 7.0);
    float ridge = abs(n - 0.5) * 2.0;
    float crack = smoothstep(0.22, 0.0, ridge);
    float blot = fbm(uv * 2.4 + 23.0);
    float th = 1.2 - uProg * 1.45;
    reveal = smoothstep(th - 0.18, th + 0.18, blot);
    reveal = clamp(reveal + crack * smoothstep(0.1, 0.6, uProg), 0.0, 1.0);
  } else if (uMode == 4.0) {
    // 金扫：斜向光带
    float band = uv.x * 0.72 + uv.y * 0.5;
    float th = 1.35 - uProg * 1.55;
    reveal = smoothstep(th - 0.12, th + 0.12, band);
  } else if (uMode == 5.0) {
    float th = 1.2 - uProg * 1.45;
    reveal = smoothstep(th - 0.14, th + 0.14, fbm(uv * 5.0));
    uvNext = zoom(uv, 1.0 + 0.04 * uProg);
  } else if (uMode == 6.0) {
    reveal = smoothstep(0.35, 0.75, uProg + (1.0 - uv.y) * 0.2);
    uvPrev = zoom(uv, 1.0 + 0.16 * uProg);
    uvNext = zoom(uv, 1.20 - 0.20 * uProg);
  }

  vec3 a = texture(uPrev, clamp(zoom(uvPrev, 1.0 + 0.02 * (1.0 - uProg)), 0.0, 1.0)).rgb;
  vec3 b = texture(uNext, clamp(uvNext, 0.0, 1.0)).rgb;
  vec3 col = mix(a, b, reveal);

  // 墨边 / 金边
  if (uMode == 1.0) {
    float n = fbm(uv * 3.2 + 11.0);
    float th = 1.25 - uProg * 1.55;
    float rim = smoothstep(th - 0.10, th, n) - smoothstep(th, th + 0.09, n);
    col = mix(col, vec3(0.05, 0.055, 0.05), clamp(rim, 0.0, 1.0) * 0.65);
  }
  if (uMode == 2.0) {
    float x = uv.x + 0.014 * sin(uv.y * 26.0 + uTime * 1.4);
    float glow = smoothstep(0.06, 0.0, abs(x - uProg * 0.92 + 0.02));
    col += vec3(0.16, 0.13, 0.08) * glow * 0.6;
  }

  // 体积光（左上斜射）
  float beam = 0.0;
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float x = uv.x + uv.y * 0.55 - 0.18 - fi * 0.26 + sin(uTime * 0.11 + fi) * 0.03;
    beam += smoothstep(0.20, 0.0, abs(x - 0.5)) * 0.5;
  }
  col += vec3(0.12, 0.10, 0.065) * beam * uDust * 0.16;

  // 浮尘：屏幕空间粒子，向上漂浮
  vec2 sp = uv * uRes / 90.0;
  sp.y -= uTime * 0.25;
  float dust = 0.0;
  for (int j = 0; j < 2; j++){
    vec2 cellId = floor(sp + float(j) * 7.31);
    vec2 cellUv = fract(sp + float(j) * 7.31);
    vec2 c = vec2(hash(cellId), hash(cellId + 3.7));
    float d = length(cellUv - c);
    float tw = 0.35 + 0.65 * sin(uTime * 1.6 + hash(cellId) * 6.28);
    dust += smoothstep(0.026, 0.0, d) * tw * step(0.55, hash(cellId + 9.1));
  }
  col += vec3(0.95, 0.80, 0.53) * dust * 0.30 * uDust;

  // 壁画颗粒 + 绢纹
  vec3 grainTex = texture(uGrain, uv * vec2(1.0, 1.0) * 1.6 + vec2(uTime * 0.002, 0.0)).rgb;
  col = mix(col, col * (0.82 + grainTex * 0.36), 0.55 * uGrade);
  float paper = texture(uInkTex, vec2(uv.x * 1.3, uv.y)).r;
  col *= 0.97 + paper * 0.06;

  // 颗粒噪点
  float g = hash(gl_FragCoord.xy + fract(uTime) * 431.0);
  col += (g - 0.5) * 0.035;

  // 调色（青绿阴影 + 暖高光）
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, col * vec3(0.90, 0.99, 0.97), 0.45 * uGrade);
  col = (col - 0.5) * 1.075 + 0.5;
  col = pow(max(col, 0.0), vec3(1.02));
  col += vec3(0.004, 0.005, 0.004);
  col = mix(vec3(lum), col, 1.06);
  col = mix(col, col * uTint, uTintAmt);

  // 暗角
  vec2 v = (uv - 0.5) * vec2(uAspect, 1.0);
  float vig = smoothstep(1.05, 0.30, length(v));
  col *= mix(0.55, 1.0, vig);

  col += uFlash;
  outColor = vec4(col, 1.0);
}`;

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', premultipliedAlpha: false });
  if (!gl) return null;

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  function program(fs) {
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, VERT); gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(vs));
    const f = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(f, fs); gl.compileShader(f);
    if (!gl.getShaderParameter(f, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(f));
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, f); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.deleteShader(vs); gl.deleteShader(f);
    const loc = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      loc[info.name] = gl.getUniformLocation(p, info.name);
    }
    return { p, loc };
  }

  let layerProg, compProg;
  try {
    layerProg = program(LAYER_FRAG);
    compProg = program(COMP_FRAG);
  } catch (error) {
    console.error('[vn] shader', error);
    return null;
  }

  function bindQuad(prog) {
    const a = gl.getAttribLocation(prog.p, 'aPos');
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  }
  bindQuad(layerProg);
  gl.useProgram(layerProg.p);

  // ── 纹理 ───────────────────────────────────────────────
  const textures = new Map();
  const pending = new Map();
  function loadTexture(id, url, { srgb = false } = {}) {
    if (textures.has(id)) return textures.get(id);
    if (pending.has(id)) return pending.get(id);
    const rec = { id, tex: null, w: 0, h: 0, ready: false, alpha: /\.png$/.test(url) };
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (srgb) gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    rec.tex = tex;
    const promise = new Promise(resolve => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        rec.w = img.naturalWidth; rec.h = img.naturalHeight; rec.ready = true;
        rec.aspect = rec.w / rec.h;
        resolve(rec);
      };
      img.onerror = () => resolve(rec);
      img.src = url;
    });
    textures.set(id, rec);
    pending.set(id, promise);
    return promise;
  }

  // ── 离屏目标 ───────────────────────────────────────────
  function makeTarget() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const target = { tex, fb, w: 0, h: 0 };
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return target;
  }
  const targetA = makeTarget();
  const targetB = makeTarget();

  function sizeTarget(t, w, h) {
    if (t.w === w && t.h === h) return;
    t.w = w; t.h = h;
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }

  // ── 状态 ───────────────────────────────────────────────
  const state = {
    scene: [],
    prevScene: null,
    camera: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, fov: 38 },
    camFrom: null, camTo: null, camT: 1, camDur: 1, camEase: t => t, camStart: 0,
    transition: { active: false, t: 0, dur: 1, mode: 0, start: 0, flash: 0 },
    time: 0,
    aspect: 1,
    dmouse: { x: 0, y: 0 },
    opts: { dust: 1, grade: 1, ink: 0, shake: 1 },
    quality: { scale: 0.72, avg: 16, cooldown: 0 },
    mood: { tint: [1.02, 0.99, 0.95], amt: 0.25 },
    dirtyPrev: true
  };

  const GRAIN_ID = 'fx-fresco', INK_ID = 'fx-silk';

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    state.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const q = state.quality.scale;
    const fw = Math.max(2, Math.round(w * q));
    const fh = Math.max(2, Math.round(h * q));
    sizeTarget(targetA, fw, fh);
    sizeTarget(targetB, fw, fh);
  }

  function sceneLayers(scene, cam) {
    const th = Math.tan((cam.fov * Math.PI) / 180 * 0.5);
    const out = [];
    for (const layer of scene) {
      const rec = textures.get(layer.id);
      if (!rec || !rec.ready) continue;
      const z = layer.z ?? -2.4;
      const halfH = Math.abs(z - cam.z) * th;
      const texAspect = rec.aspect || 1.777;
      let w, h;
      if (layer.fit === 'cover') {
        const zoom = layer.zoom || 1.14;
        h = halfH * 2 * zoom;
        w = h * texAspect;
        const needW = halfH * 2 * state.aspect * 1.02;
        if (w < needW) { w = needW; h = w / texAspect; }
        if (h < halfH * 2) { h = halfH * 2 * 1.02; w = h * texAspect; }
      } else {
        h = halfH * 2 * (layer.scale ?? 0.8);
        w = h * texAspect;
      }
      layer._geom = { cx: layer.cx ?? 0, cy: layer.cy ?? 0, z, w, h };
      out.push({
        tex: rec.tex,
        cx: layer.cx ?? 0,
        cy: layer.cy ?? 0,
        z,
        w, h,
        alpha: layer.alpha ?? 1,
        tint: layer.tint || [1, 1, 1],
        tintMix: layer.tintMix || 0,
        fog: layer.fog ?? 0.85,
        ink: layer.ink ?? 0,
        desat: layer.desat ?? 0,
        glow: layer.glow ?? 1
      });
    }
    return out;
  }

  function drawScene(scene, cam) {
    gl.useProgram(layerProg.p);
    bindQuad(layerProg);
    const L = layerProg.loc;
    gl.uniform3f(L.uCamPos, cam.x, cam.y, cam.z);
    gl.uniform3f(L.uCamRot, cam.yaw, cam.pitch, cam.roll);
    gl.uniform1f(L.uFov, (cam.fov * Math.PI) / 180);
    gl.uniform1f(L.uAspect, state.aspect);
    gl.uniform3f(L.uFogColor, 0.40, 0.49, 0.47);
    const layers = sceneLayers(scene, cam);
    // 先画远景
    layers.sort((a, b) => a.z - b.z);
    for (const layer of layers) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, layer.tex);
      gl.uniform1i(L.uTex, 0);
      gl.uniform3f(L.uCenter, layer.cx, layer.cy, layer.z);
      gl.uniform2f(L.uSize, layer.w, layer.h);
      gl.uniform1f(L.uAlpha, layer.alpha);
      gl.uniform3f(L.uTint, ...layer.tint);
      gl.uniform1f(L.uTintMix, layer.tintMix);
      gl.uniform1f(L.uFog, layer.fog);
      gl.uniform1f(L.uInk, layer.ink);
      gl.uniform1f(L.uDesat, layer.desat);
      gl.uniform1f(L.uGlow, layer.glow);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  function renderTo(target, scene, cam) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
    gl.viewport(0, 0, target.w, target.h);
    gl.clearColor(0.05, 0.06, 0.055, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    drawScene(scene, cam);
    gl.disable(gl.BLEND);
  }

  function composite() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(compProg.p);
    bindQuad(compProg);
    const L = compProg.loc;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targetA.tex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targetB.tex);
    const grain = textures.get(GRAIN_ID), ink = textures.get(INK_ID);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, grain && grain.ready ? grain.tex : targetA.tex);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, ink && ink.ready ? ink.tex : targetA.tex);
    gl.uniform1i(L.uNext, 0);
    gl.uniform1i(L.uPrev, 1);
    gl.uniform1i(L.uGrain, 2);
    gl.uniform1i(L.uInkTex, 3);
    const tr = state.transition;
    gl.uniform1f(L.uProg, tr.active ? tr.t : 1);
    gl.uniform1f(L.uMode, tr.active ? tr.mode : 0);
    gl.uniform1f(L.uTime, state.time);
    gl.uniform1f(L.uAspect, state.aspect);
    gl.uniform2f(L.uRes, canvas.width, canvas.height);
    gl.uniform1f(L.uShake, state.opts.shake);
    gl.uniform1f(L.uFlash, tr.flash || 0);
    gl.uniform1f(L.uDust, state.opts.dust);
    gl.uniform1f(L.uGrade, state.opts.grade);
    gl.uniform1f(L.uInk, state.opts.ink);
    gl.uniform3f(L.uTint, ...state.mood.tint);
    gl.uniform1f(L.uTintAmt, state.mood.amt);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function updateCamera() {
    if (!state.camFrom) return;
    state.camT = Math.min(1, (performance.now() - state.camStart) / (state.camDur * 1000));
    const e = state.camEase(state.camT);
    const a = state.camFrom, b = state.camTo, c = state.camera;
    for (const k of ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 'fov']) {
      c[k] = a[k] + (b[k] - a[k]) * e;
    }
  }

  const renderer = {
    gl,
    load(id, url) { return loadTexture(id, url); },
    ready(id) { const t = textures.get(id); return !!(t && t.ready); },
    has(id) { return textures.has(id); },
    setScene(scene, { mode = 0, duration = 1.0, flash = 0 } = {}) {
      const first = state.scene.length === 0;
      if (!first && state.dirtyPrev) {
        // 冻结旧镜头
        renderTo(targetB, state.scene, { ...state.camera });
        state.dirtyPrev = false;
      }
      state.scene = scene;
      if (!first) {
        state.transition = { active: true, t: 0, dur: Math.max(0.001, duration), mode, flash, start: performance.now() };
      } else {
        state.transition = { active: false, t: 1, dur: 0, mode: 0, flash: 0 };
      }
    },
    setCamera(to, { duration = 1.4, ease = 'easeInOut' } = {}) {
      const cur = { ...state.camera };
      const target = { ...cur, ...to };
      state.camFrom = cur;
      state.camTo = target;
      state.camT = 0;
      state.camStart = performance.now();
      state.camDur = Math.max(0.001, duration);
      state.camEase = ease === 'linear' ? (t => t) : ease === 'out' ? (t => 1 - Math.pow(1 - t, 3)) : (t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      if (duration <= 0) { state.camera = target; state.camT = 1; state.camFrom = null; }
    },
    jumpCamera(to) {
      Object.assign(state.camera, to);
      state.camFrom = null; state.camT = 1;
    },
    markCamera() { state.dirtyPrev = true; },
    setCharacterAlpha(id, alpha) {
      const layer = state.scene.find(l => l.id === id);
      if (layer) layer.alpha = alpha;
    },
    setOpts(opts) { Object.assign(state.opts, opts); },
    unproject(nx, ny, planeZ) {
      const cam = state.lastCam;
      if (!cam) return null;
      const th = Math.tan((cam.fov * Math.PI) / 360);
      const aspect = state.aspect;
      let dx = nx * th * aspect, dy = ny * th, dz = -1;
      let c = Math.cos(cam.pitch), s = Math.sin(cam.pitch);
      let ty = c * dy - s * dz; dz = s * dy + c * dz; dy = ty;
      c = Math.cos(cam.yaw); s = Math.sin(cam.yaw);
      let tx = c * dx + s * dz; dz = -s * dx + c * dz; dx = tx;
      c = Math.cos(cam.roll); s = Math.sin(cam.roll);
      tx = c * dx - s * dy; dy = s * dx + c * dy; dx = tx;
      const t = (planeZ - cam.z) / dz;
      if (t <= 0) return null;
      return { x: cam.x + dx * t, y: cam.y + dy * t, z: planeZ };
    },
    project(ref, u, v) {
      const cam = state.lastCam;
      let layer = null;
      if (ref && typeof ref === 'object') layer = ref;
      else if (ref === 'bg') layer = state.scene.find(l => l.fit === 'cover');
      else if (ref === 'char') layer = state.scene.find(l => typeof l.id === 'string' && l.id.indexOf('char-') === 0);
      else layer = state.scene.find(l => l.id === ref);
      const g = layer && layer._geom;
      if (!g || !cam) return null;
      const px = g.cx + (u - 0.5) * g.w;
      const py = g.cy + (0.5 - v) * g.h;
      const pz = g.z;
      let dx = px - cam.x, dy = py - cam.y, dz = pz - cam.z;
      const rz = -cam.roll, ry = -cam.yaw, rx = -cam.pitch;
      let c = Math.cos(rz), n = Math.sin(rz);
      let tx = c * dx - n * dy; dy = n * dx + c * dy; dx = tx;
      c = Math.cos(ry); n = Math.sin(ry);
      tx = c * dx + n * dz; dz = -n * dx + c * dz; dx = tx;
      c = Math.cos(rx); n = Math.sin(rx);
      const ty = c * dy - n * dz; dz = n * dy + c * dz; dy = ty;
      if (dz >= -0.0001) return null;
      const th = Math.tan((cam.fov * Math.PI) / 360);
      const nx = (dx / -dz) / (th * state.aspect);
      const ny = (dy / -dz) / th;
      const W = canvas.clientWidth, H = canvas.clientHeight;
      return {
        x: (nx * 0.5 + 0.5) * W,
        y: (0.5 - ny * 0.5) * H,
        scale: Math.max(0.86, Math.min(1.22, 2.8 / -dz)),
        on: nx > -1.15 && nx < 1.15 && ny > -1.15 && ny < 1.15
      };
    },
    setMood(m) { if (m) state.mood = m; },
    pointer(nx, ny) {
      state.dmouse.x += (nx - state.dmouse.x) * 0.05;
      state.dmouse.y += (ny - state.dmouse.y) * 0.05;
    },
    render(dt) {
      state.time += dt;
      resize();
      updateCamera();
      if (state.transition.active) {
        state.transition.t = Math.min(1, (performance.now() - state.transition.start) / (state.transition.dur * 1000));
        if (state.transition.t >= 1) {
          state.transition.active = false;
          state.dirtyPrev = true;
        }
      }
      const idle = state.time;
      const cam = {
        ...state.camera,
        x: state.camera.x + state.dmouse.x * 0.03 + Math.sin(idle * 0.17) * 0.003,
        y: state.camera.y + state.dmouse.y * 0.018 + Math.cos(idle * 0.13) * 0.0018,
        yaw: state.camera.yaw + state.dmouse.x * 0.006 + Math.sin(idle * 0.11) * 0.0008,
        pitch: state.camera.pitch + state.dmouse.y * 0.006
      };
      state.lastCam = cam;
      renderTo(targetA, state.scene, cam);
      composite();
    }
  };
  return renderer;
}
