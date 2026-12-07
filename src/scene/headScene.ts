import * as THREE from 'three';
import { buildShapes, flowA, kind, N, shade } from './shapes';

const DISP = `uniform float uTime,uLit,uMStr;uniform vec3 uMouse;
 vec3 disp(vec3 p,float sd,float fl,out float fade){p+=.012*vec3(sin(uTime*1.3+sd*40.),cos(uTime*1.1+sd*30.),sin(uTime*.9+sd*20.));
  float tr=.006+.022*pow(max(0.,sin(uTime*1.3+p.y*1.5)),12.);p+=uLit*tr*vec3(sin(uTime*31.+sd*91.),cos(uTime*27.+sd*57.),sin(uTime*29.+sd*73.));
  float f=fract(uTime*.06+sd*7.);fade=1.-fl*f;p+=fl*uLit*(vec3(.9,.55,-.6)*f*f*1.8+.06*vec3(sin(sd*50.+uTime),cos(sd*23.+uTime*.7),cos(sd*31.+uTime)));
  vec3 d=p-uMouse;float L=length(d);p+=d/(L+.001)*smoothstep(.55,0.,L)*.24*uMStr*uLit;return p;}`;

const POINT_VS = DISP + `attribute vec3 aColor;attribute float aSize;attribute float aSeed;attribute float aShade;attribute float aFlow;uniform float uPx,uScan;varying vec3 vC;varying float vA;
 void main(){float fade;vec3 p=disp(position,aSeed,aFlow,fade);
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  float scan=uScan*smoothstep(.035,0.,abs(p.y-(mod(uTime*.45,4.4)-2.2)))*1.4;
  vC=mix(aColor,vec3(.6,1.,.95),scan);gl_PointSize=(aSize+scan*2.)*uPx*(6.5/-mv.z);
  vA=clamp(1.5-(-mv.z-4.6)*.55,.18,1.)*(.85+.15*sin(uTime*2.+aSeed*60.))*mix(1.,.2+1.6*aShade,uLit)*fade+scan;}`;
const POINT_FS = `uniform float uAlpha;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC,smoothstep(.5,.05,d)*vA*uAlpha*.9);}`;
const LINE_VS = DISP + `attribute float aSeed;varying float vA;void main(){float fade;vec3 p=disp(position,aSeed,0.,fade);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);vA=.5+.5*sin(uTime*1.7+aSeed*40.);}`;
const LINE_FS = `uniform float uLit,uAlpha;varying float vA;void main(){gl_FragColor=vec4(.37,.9,.82,vA*vA*.32*uLit*uAlpha);}`;

// Read once per page load, so a remount (React StrictMode in dev) can't use up the greeting.
let firstVisit: boolean | null = null;
const isFirstVisit = () => {
  if (firstVisit === null) {
    try {
      firstVisit = !localStorage.getItem('hallo');
      localStorage.setItem('hallo', '1');
    } catch {
      firstVisit = false;
    }
  }
  return firstVisit;
};

type Opts = {
  canvas: HTMLCanvasElement;
  hallo: HTMLElement;
  /** Index of the shape for the section in view (0 = head). */
  target: { current: number };
  reduce: boolean;
};

/** Starts the WebGL point cloud. Returns a cleanup function. */
export function mountHeadScene({ canvas, hallo, target, reduce }: Opts): () => void {
  const rnd = Math.random;
  const shapes = buildShapes();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  cam.position.set(0, 0, 6);

  const geo = new THREE.BufferGeometry(), pos = new Float32Array(shapes[0]);
  const col = new Float32Array(N * 3), size = new Float32Array(N), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const k = kind[i], g = k === 2 || (k === 3 && rnd() < 0.6) || rnd() < 0.11;
    col.set(g ? [0.37, 0.9, 0.82] : [0.88, 0.93, 0.97], i * 3);
    size[i] = k === 2 ? 2.6 + rnd() : k === 3 ? 0.6 + rnd() * 1.2 : g ? 1.5 + rnd() * 1.5 : 0.7 + rnd() * 1.2;
    seed[i] = rnd();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aShade', new THREE.BufferAttribute(shade, 1));
  geo.setAttribute('aFlow', new THREE.BufferAttribute(flowA, 1));
  // the scene never leaves the viewport; skip bounding-sphere culling while points morph
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);

  const uni = {
    uTime: { value: 0 }, uPx: { value: 1 }, uAlpha: { value: 1 }, uScan: { value: 1 }, uLit: { value: 1 },
    uMouse: { value: new THREE.Vector3(9, 9, 9) }, uMStr: { value: 0 },
  };
  const additive = { uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const mat = new THREE.ShaderMaterial({ ...additive, vertexShader: POINT_VS, fragmentShader: POINT_FS });
  const grp = new THREE.Group();
  grp.add(new THREE.Points(geo, mat));
  scene.add(grp);

  // faint lines between nearby points on the face
  const H = shapes[0], face: number[] = [];
  for (let i = 0; i < N; i++) if (kind[i] < 2 && H[i * 3 + 2] > 0.15) face.push(i);
  const lp: number[] = [], ls: number[] = [];
  for (let n = 0; n < 420 && lp.length < 2400; n++) {
    const a = face[(rnd() * face.length) | 0];
    let best = -1, bd = 9;
    for (let t = 0; t < 60; t++) {
      const b = face[(rnd() * face.length) | 0];
      const d = Math.hypot(H[a * 3] - H[b * 3], H[a * 3 + 1] - H[b * 3 + 1], H[a * 3 + 2] - H[b * 3 + 2]);
      if (d > 0.06 && d < bd) { bd = d; best = b; }
    }
    if (best < 0 || bd > 0.28) continue;
    for (const q of [a, best]) { lp.push(H[q * 3], H[q * 3 + 1], H[q * 3 + 2]); ls.push(seed[q]); }
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  lg.setAttribute('aSeed', new THREE.Float32BufferAttribute(ls, 1));
  const lm = new THREE.ShaderMaterial({ ...additive, vertexShader: LINE_VS, fragmentShader: LINE_FS });
  grp.add(new THREE.LineSegments(lg, lm));

  let W = 0, Hh = 0;
  const resize = () => {
    W = innerWidth; Hh = innerHeight;
    renderer.setSize(W, Hh, false);
    cam.aspect = W / Hh; cam.updateProjectionMatrix();
    uni.uPx.value = Math.min(devicePixelRatio, 2) * Math.min(1.4, Math.max(0.8, Hh / 800));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(document.documentElement);
  resize();

  const mouse = { x: 0, y: 0, sx: 0, sy: 0, t: -1e9 };
  const onMove = (e: PointerEvent) => { mouse.x = (e.clientX / W) * 2 - 1; mouse.y = (e.clientY / Hh) * 2 - 1; mouse.t = performance.now(); };
  addEventListener('pointermove', onMove);
  const mv3 = new THREE.Vector3(), mdir = new THREE.Vector3(), hv = new THREE.Vector3();

  // first visit: the head greets the visitor with "Hallo!" (bubble + German voice where the browser allows it)
  let talkT = -1, spoke = false;
  const timers: number[] = [];
  const speak = () => {
    if (spoke || !('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance('Hallo!');
      u.lang = 'de-DE'; u.rate = 0.95; u.pitch = 0.8;
      const v = speechSynthesis.getVoices().find((v) => /^de/i.test(v.lang));
      if (v) u.voice = v;
      u.onstart = () => { spoke = true; };
      speechSynthesis.speak(u);
    } catch { /* speech not allowed */ }
  };
  const greet = () => {
    if (target.current !== 0) return;
    talkT = performance.now();
    hallo.classList.add('on');
    speak();
    timers.push(window.setTimeout(() => hallo.classList.remove('on'), 3200));
  };
  const again = () => {
    removeEventListener('pointerdown', again);
    removeEventListener('keydown', again);
    if (!spoke && scrollY < innerHeight * 0.6) greet();
  };
  if (isFirstVisit()) {
    timers.push(window.setTimeout(greet, 1400));
    timers.push(window.setTimeout(() => { addEventListener('pointerdown', again); addEventListener('keydown', again); }, 1600));
  }

  let cur = 0, t0 = -1, spin = 0, last = performance.now(), raf = 0;
  const from = new Float32Array(pos);
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    uni.uTime.value = now / 1000;
    const tgt = target.current;
    if (tgt !== cur && t0 < 0) { from.set(pos); t0 = now; }
    if (t0 >= 0) {
      const T = reduce ? 1 : Math.min(1, (now - t0) / 1700), to = shapes[tgt];
      for (let i = 0; i < N; i++) {
        const s = seed[i], k = ease(Math.min(1, Math.max(0, T * 1.45 - s * 0.45))), b = Math.sin(k * Math.PI) * 0.5;
        for (let j = 0; j < 3; j++) { const q = i * 3 + j; pos[q] = from[q] + (to[q] - from[q]) * k + b * Math.sin(s * 90 + j * 2.1) * 0.35; }
      }
      geo.attributes.position.needsUpdate = true;
      if (T >= 1) { t0 = -1; cur = tgt; }
    }
    mouse.sx += (mouse.x - mouse.sx) * 0.05;
    mouse.sy += (mouse.y - mouse.sy) * 0.05;
    const isHead = tgt === 0, wide = W > 900, vw = 2 * 6 * Math.tan((17.5 * Math.PI) / 180) * cam.aspect;
    const tx = isHead && wide ? vw * 0.27 : wide ? vw * 0.17 : 0;
    grp.scale.setScalar(wide ? (isHead ? 0.92 : 1) : 0.62 * Math.min(1.4, (W / Hh) * 2.2));
    grp.position.y = wide ? 0 : 0.35;
    grp.position.x += (tx - grp.position.x) * 0.04;
    if (!reduce) spin += dt * (isHead ? 0 : 0.12);
    const ry = isHead ? -0.5 + mouse.sx * 0.7 + Math.sin(now / 4200) * 0.28 : spin + mouse.sx * 0.3;
    grp.rotation.y += (ry - grp.rotation.y) * 0.06;
    grp.rotation.x += ((isHead ? mouse.sy * 0.25 : mouse.sy * 0.15 + 0.1) - grp.rotation.x) * 0.06;
    const ta = isHead ? (wide ? 1 : 0.4) : tgt === 3 ? 0.3 : wide ? 0.75 : 0.35;
    uni.uAlpha.value += (ta - uni.uAlpha.value) * 0.05;
    uni.uScan.value += ((isHead ? 1 : 0.4) - uni.uScan.value) * 0.05;
    uni.uLit.value += ((isHead ? 1 : 0) - uni.uLit.value) * 0.05;
    // pointer position on the head's plane, so points nearby can scatter away from it
    mv3.set(mouse.x, -mouse.y, 0.5).unproject(cam);
    mdir.copy(mv3).sub(cam.position).normalize();
    mv3.copy(cam.position).addScaledVector(mdir, -cam.position.z / mdir.z);
    grp.updateMatrixWorld();
    grp.worldToLocal(mv3);
    mv3.z = 0.6;
    uni.uMouse.value.copy(mv3);
    uni.uMStr.value += ((!reduce && now - mouse.t < 2500 ? 1 : 0) - uni.uMStr.value) * 0.06;
    const talking = talkT > 0 && now - talkT < 1400;
    grp.scale.y *= talking && !reduce ? 1 + Math.abs(Math.sin((now - talkT) / 70)) * 0.025 : 1;
    if (wide && hallo.classList.contains('on')) {
      hv.set(-0.35, -0.1, 0.85);
      grp.localToWorld(hv);
      hv.project(cam);
      const x = (hv.x * 0.5 + 0.5) * W, y = (-hv.y * 0.5 + 0.5) * Hh;
      hallo.style.transform = `translate(${x}px,${y}px) translate(-100%,-100%)`;
    }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    ro.disconnect();
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerdown', again);
    removeEventListener('keydown', again);
    geo.dispose(); lg.dispose(); mat.dispose(); lm.dispose();
    renderer.dispose();
  };
}
