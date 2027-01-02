// 夢洲の会場外の駐車場に置く車（乗用車4種と大型の箱形トラック）。外部ファイルなし。
// 前=+x、上=+y、車の右側=+z、単位m、原点=後輪の車軸の真下の地面。社名・車名・番号の文字は入れていない。
// kin: 0 固定の色 / 1 塗装（白で入っている。実際の色を掛ける） / 2 ガラス / 3 前照灯 / 4 尾灯・制動灯 / 6 橙の灯り / 7 アルミの箱 / 8 めっき・ホイール / 11 アルミの箱の波板（中間と遠く用のトラックだけ。縞は材質が描く）
let DATA
export function parkedModels(models){DATA=models}

const bin = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };

export const carInfo = (name) => DATA.v[name].info;
const memo = {};
/** 形を返す（three.js に依存しない）。level: 'near'=目の前用 / 'mid'=中間 / 'far'=遠く用 / 'tiny'=ごく遠く用 */
export function carShape(name, level = 'near') {
  const key = name + level; if (memo[key]) return memo[key];
  const d = DATA.v[name][level], p = new Int16Array(bin(d.p)), n = new Int8Array(bin(d.n)), c = new Uint8Array(bin(d.c)), idx = new Uint16Array(bin(d.i));
  const N = c.length, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), kin = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const q = DATA.pal[c[i]]; kin[i] = q[0]; let l = Math.hypot(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]) || 1;
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p[i * 3 + k] / 2000; nor[i * 3 + k] = n[i * 3 + k] / l; col[i * 3 + k] = q[1 + k]; }
  }
  return (memo[key] = { pos, nor, col, kin, idx });
}
/** three.js の形にする */
export function carGeometry(THREE, name, level) {
  const s = carShape(name, level), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(s.col, 3)); g.setAttribute('kin', new THREE.BufferAttribute(s.kin, 1)); g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  return g;
}
/** 塗装とガラスに空と地平線の映り込みを足した材質。InstancedMesh の instanceColor が塗装の色になる。uniforms.uNight: 0=昼 1=夜 */
export function carMaterial(THREE) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const u = { uNight: { value: 0 }, uWarm: { value: new THREE.Vector3(0, 0, 1) } };
  m.userData.uniforms = u; m.customProgramCacheKey = () => 'yumeshima-car-3';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kin; varying float vKin; varying float vH;')
      .replace('#include <color_vertex>', `#include <color_vertex>
        vKin = kin; vH = position.y;
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb = color.rgb * (kin > .5 && kin < 1.5 ? instanceColor.rgb : vec3(1.));
        #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vKin; varying float vH; uniform float uNight; uniform vec3 uWarm;
      vec3 carEnv(vec3 d) {
        float y = d.y, a = atan(d.z, d.x);
        vec3 sky = mix(vec3(.80, .86, .92), vec3(.20, .36, .66), smoothstep(.0, .75, y));
        float cl = sin(a * 3. + y * 5.) * sin(a * 5.3 - y * 9.) + .5 * sin(a * 11. + y * 17.); sky = mix(sky, vec3(.95), smoothstep(.15, 1., cl) * .55 * smoothstep(.05, .3, y));
        float hill = .045 + .016 * sin(a * 7.) + .006 * sin(a * 17. + 1.);
        vec3 gr = mix(vec3(.17, .175, .175), vec3(.10, .10, .105), smoothstep(0., -.7, y));
        vec3 day = mix(gr, mix(vec3(.10, .12, .11), sky, smoothstep(hill, hill + .035, y)), smoothstep(-.012, .012, y));
        float w = max(dot(normalize(vec3(d.x, 0., d.z) + 1e-4), uWarm), 0.);
        vec3 ngt = mix(vec3(.010, .011, .013), vec3(.012, .016, .028), smoothstep(-.02, .02, y));
        ngt += vec3(1., .93, .80) * (smoothstep(.55, .8, w) * smoothstep(.03, .06, y) * smoothstep(.26, .22, y) * .85 + smoothstep(.3, 1., w) * smoothstep(-.5, .0, y) * smoothstep(.05, -.02, y) * .10);
        ngt += vec3(1., .82, .55) * smoothstep(.985, .999, sin(a * 6. + .7)) * smoothstep(.045, .0, abs(y - .33)) * 1.2;
        return mix(day, ngt, uNight);
      }`)
      .replace('#include <opaque_fragment>', `
        {
          vec3 vd = normalize(vViewPosition), rn = normalize(normal); float f = pow(1. - clamp(dot(vd, rn), 0., 1.), 5.);
          vec3 r = inverseTransformDirection(reflect(-vd, rn), viewMatrix); float k = floor(vKin + .5);
          float dh = fwidth(vH); float low = mix(.35, 1., smoothstep(.12, .55, vH));
          if (k == 1.) outgoingLight = outgoingLight * mix(.55, 1., smoothstep(.10, .50, vH)) + carEnv(r) * (.045 + .75 * f) * low;
          else if (k == 2.) outgoingLight += carEnv(r) * (.10 + .85 * f);
          else if (k == 3. || k == 4. || k == 6.) outgoingLight += carEnv(r) * (.035 + .6 * f);
          else if (k == 11.) { float w = clamp(1.4 - dh * 28., 0., 1.); outgoingLight = (outgoingLight * .72 + carEnv(r) * .12) * (1. + .34 * w * sin(vH * 91.7)); }
          else if (k == 7.) outgoingLight = outgoingLight * .80 + carEnv(r) * .13;
          else if (k == 8.) outgoingLight = outgoingLight * .35 + carEnv(r) * diffuseColor.rgb * .85;
          else outgoingLight += carEnv(r) * (.004 + .06 * f) * low;
        }
        #include <opaque_fragment>`);
  };
  return m;
}
/** 車の置き場。list: [{ name, x, z, r(向き), color }]。目の前の count 台（near m以内）だけ細かい形、mid m以内は中間の形、far m以内は軽い形、その先はごく軽い形。画面の外の車は描かない。
 *  返り値の group を足し、setNight(0..1) で昼夜を変える */
export function createParkedCars(THREE, list, { near = 14, mid = 34, far = 70, count = 2, midCount = 8, y = 0, warm = null } = {}) {
  const mat = carMaterial(THREE), g = new THREE.LOD(), sets = [], all = [], T = new THREE.Matrix4(), W = new THREE.Matrix4(), F = new THREE.Frustum(), e = new THREE.Vector3(), sp = new THREE.Sphere(); g.name = '停まっている車'; if (warm) mat.userData.uniforms.uWarm.value.copy(warm);
  const LV = ['near', 'mid', 'far', 'tiny'];
  for (const name of Object.keys(DATA.v)) {
    const L = list.filter((c) => c.name === name); if (!L.length) continue; const I = carInfo(name), cx = (I.min[0] + I.max[0]) / 2, R = (I.max[0] - I.min[0]) / 2;
    const items = L.map((c) => ({ m: new THREE.Matrix4().makeRotationY(c.r).setPosition(c.x, y, c.z).multiply(T.makeTranslation(-cx, 0, 0)), c: new THREE.Color(c.color), p: new THREE.Vector3(c.x, y + 1, c.z), r: R, d: 0, n: 2, o: -9 })); all.push(...items);
    const q = LV.map((lv, k) => { const q = new THREE.InstancedMesh(carGeometry(THREE, name, lv), mat, L.length); q.name = name + '-' + lv; q.castShadow = q.receiveShadow = true; items.forEach((o, i) => { q.setMatrixAt(i, o.m); q.setColorAt(i, o.c); }); q.computeBoundingSphere(); q.computeBoundingBox && q.computeBoundingBox(); q.count = k === 2 ? L.length : 0; q.visible = k === 2; g.add(q); return q; });
    sets.push({ items, q });
  }
  const order = all.slice();
  g.update = (cam) => { // three.js が描画のたびに呼ぶ。割り当てが変わった時だけ並べ直す
    W.copy(g.matrixWorld).invert(); e.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(W); F.setFromProjectionMatrix(T.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(g.matrixWorld));
    for (const o of all) { o.d = Math.max(0, e.distanceTo(o.p) - o.r); sp.center.copy(o.p); sp.radius = o.r + 1.5; o.s = F.intersectsSphere(sp); }
    order.sort((a, b) => a.d - b.d); let k = 0, j = 0; const w = (o, l) => (o.o >= 0 && o.o <= l ? 1.08 : 1); for (const o of order) o.n = !o.s ? -1 : k < count && o.d < near * w(o, 0) * (o.r > 4 ? .55 : 1) ? (k++, 0) : j < midCount && o.d < mid * w(o, 1) ? (j++, 1) : o.d < far * w(o, 2) ? 2 : 3;
    for (const s of sets) {
      if (s.items.every((o) => o.n === o.o)) continue; const c = [0, 0, 0, 0];
      for (const o of s.items) { o.o = o.n; if (o.n < 0) continue; const i = c[o.n]++; s.q[o.n].setMatrixAt(i, o.m); s.q[o.n].setColorAt(i, o.c); }
      s.q.forEach((q, i) => { q.count = c[i]; q.visible = c[i] > 0; q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; });
    }
  };
  return { group: g, material: mat, setNight(n) { mat.userData.uniforms.uNight.value = Math.min(1, Math.max(0, n)); }, dispose() { g.removeFromParent(); for (const s of sets) for (const q of s.q) { q.geometry.dispose(); q.dispose(); } mat.dispose(); } };
}
