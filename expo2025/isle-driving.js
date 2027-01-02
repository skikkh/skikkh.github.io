// 夢洲の幹線を走る一般の車とコンテナトレーラー (three.js 用の独立した部品)
// const 車 = 走る車を作る(THREE, { 線: 道路の線(道路のJSON) }); scene.add(車.群); 毎フレーム 車.更新(秒, camera, { 時: 13.5, 夜: 0 });
// 位置は「秒」だけで決まる。道路の信号と合わせるため、道路の部品へ渡している経過秒の合計と同じ値を渡す
import { 線 as 道線, 道路の線, 車線を作る, つなぐ } from './isle-paths.js';
import { 動きを作る, 進み, 周期, 信号の色, 車種 } from './isle-timetable.js';
import { 光の値, 車の材, 形を渡す } from './isle-finish.js';
import { 乗用の形, バンの形, 中型の形, 大型の形, 頭の形, 台の形, 箱の台 } from './isle-shape.js';
import { 作る as 細かく作る } from './isle-catalog.js';
export { 道路の線, 車線を作る, つなぐ, 道線, 信号の色, 周期, 車種, 進み, 動きを作る };

// 1時間ごとの台数(往復の合計)[小さい車, 大きい車]。0〜1時、1〜2時…の順。大阪市の事後調査(2024年10月24日12時〜25日12時)の、
// 夢舞大橋の先(臨港道路 舞洲4号線)と夢咲トンネルの先(臨港道路 コスモ北線)の平均。開幕の半年前の平日で、会期中の値ではない
export const 時間ごとの台数 = [[86, 110], [54, 98], [58, 104], [63, 116], [108, 162], [212, 252], [832, 412], [1209, 510], [598, 646], [450, 950], [399, 996], [448, 997], [460, 458], [462, 764], [484, 949], [490, 888], [752, 735], [1128, 387], [594, 217], [346, 172], [262, 135], [206, 121], [160, 130], [94, 98]];
const 台数を読む = (表, h, k) => { const x = (((h - .5) % 24) + 24) % 24, i = x | 0, a = 表[i][k], b = 表[(i + 1) % 24][k]; return a + (b - a) * (x - i); };
// 会期中の夜は帰りの車が多い(北ルート退場の実績 2025年10月10日21時台 2,087pcu)。内訳が分からないので、北行きの小さい車だけを2.5倍にした推定
const 帰り = h => { h = ((h % 24) + 24) % 24; return 1 + 1.5 * Math.max(0, Math.min(1, (h - 19.2) / .8, (22.8 - h) / .8)); };
const 札 = (a, b, c) => { let h = Math.imul(a + 1, 374761393) + Math.imul(b + 7, 668265263) + Math.imul(c + 3, 2147483647 ^ 0x5bd1e995) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const 線形 = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
const 色表 = {
  乗用: '#eceae4 #eceae4 #e6e6e3 #c3c6c8 #c3c6c8 #16171a #16171a #1d1f24 #6e7276 #54585d #24344f #7d1f22 #b7a88c #3d5a6e'.split(' ').map(線形), バン: '#ecebe6 #ecebe6 #ecebe6 #e3e4e2 #c5c8ca #b9bdc0 #2a2c30 #8d9aa3'.split(' ').map(線形),
  頭: '#ecebe6 #ecebe6 #e8e9e8 #2c62a8 #2f74b8 #1f4a86 #a83228 #c9ccce #2f6a4e #c9ccce #3b3f46'.split(' ').map(線形), 積: '#8e3a2c #8e3a2c #7a2f2a #a8483a #2b5a94 #2b5a94 #35719f #2f7650 #3b8a63 #b5652c #8b9196 #d8d7d0 #d8d7d0 #5a3b34'.split(' ').map(線形) };
const 箱色 = 線形('#e2e2de'), 台色 = [.05, .051, .054];
// 遠くの車: 底のない箱の組。[後, 前, 下, 上, 半幅, 色]
const 遠い形 = { 乗用: [[-.85, 3.42, .22, .93, .84, '塗'], [-.72, 1.95, .93, 1.5, .68, '窓']], バン: [[-1.07, 3.6, .26, 1.1, .84, '塗'], [-1.03, 2.9, 1.1, 1.96, .8, '窓']], 中型: [[2.88, 4.52, .4, 2.16, .93, '塗'], [-1.6, 2.72, .8, 2.95, 1.0, '箱']], 大型: [[7.14, 9.16, .45, 3.3, 1.22, '塗'], [-2.77, 7.0, .65, 3.77, 1.25, '箱']], 頭: [[2.68, 4.98, .45, 3.12, 1.22, '塗'], [-.9, 2.68, .45, 1.02, 1.15, '台']], 台: [[-2.45, 9.7, .6, 1.13, 1.1, '台'], [-2.4, 9.79, 1.15, 4.04, 1.22, '積']] };
// 灯りの位置 [前照灯の高さ, 横, 尾灯の高さ, 横]
const 灯の所 = { 乗用: [.61, .74, .76, .7], ミニバン: [.83, .8, 1.04, .82], ワゴン: [.62, .66, .87, .74], 小型: [.63, .67, .95, .75], 小型2: [.62, .75, .85, .78], バン: [.9, .67, 1.07, .8], 中型: [.9, .8, .77, .64], 大型: [.75, .99, .94, .85], けん引: [.86, .98, .8, .92] };

export function 走る車を作る(THREE, 設定 = {}) {
  const 軽 = 設定.画質 === '軽', 限 = { 近: 軽 ? 95 : 210, 遠: 設定.見える距離 || (軽 ? 2600 : 4200), 数: 軽 ? { 乗用: 5, 大型: 4, 頭: 5, 台: 5 } : { 乗用: 22, バン: 12, 中型: 10, 大型: 14, 頭: 16, 台: 16 }, 灯: 軽 ? 130 : 260, 細: 軽 ? 26 : 42, 極細: 軽 ? -1e9 : 12, 細三: 軽 ? 15000 : 48000, 照: 軽 ? 380 : 900, ...設定.限り };
  const 群 = new THREE.Group(); 群.name = '走る車'; const 捨て = [];
  const 線たち = (設定.線 || []).filter(l => l?.点?.length > 1 && l.点.some(p => Math.hypot(p[0] - l.点[0][0], p[2] - l.点[0][2]) > 5)); if (!線たち.length || 線たち.length < 設定.線.length) console.warn('走る車: 使える線は ' + 線たち.length + ' / ' + (設定.線 || []).length + ' 本');
  const 道 = 動きを作る(線たち, 設定), 台数上 = 道.reduce((a, d) => a + d.車.reduce((b, v) => b + Math.ceil(v.寿 / 周期), 0), 0);
  const U = 光の値(THREE); U.uGlow.value = 設定.灯の強さ ?? 1;
  const 出力 = 設定.出力 === '表示' ? '表示' : 'three'; // かすみ: { glsl:'vec3 f(vec3 c, vec3 w){…}', 式:'gl_FragColor.rgb=f(gl_FragColor.rgb,vW);', uniforms }
  const 材 = 車の材(THREE, U, 出力, 設定.かすみ); 捨て.push(材);
  const 形を = g => { const b = 形を渡す(THREE, g); 捨て.push(b); return b; };
  const 順 = 設定.描画順 || { 車: -9.5, 光: 6 };
  const 並び = (g, 数, 名) => { const m = new THREE.InstancedMesh(g, 材, 数); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(数 * 3).fill(1), 3).setUsage(THREE.DynamicDrawUsage); const s = new THREE.InstancedBufferAttribute(new Float32Array(数 * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iS', s); m.frustumCulled = false; m.renderOrder = 順.車; m.name = 名; m.count = 0; 群.add(m); return { m, 数, n: 0, M: m.instanceMatrix.array, C: m.instanceColor.array, S: s.array, 属: [m.instanceMatrix, m.instanceColor, s] }; };
  const 細 = 軽 ? 8 : 12, 作 = { 乗用: 乗用の形, バン: バンの形, 中型: 中型の形, 大型: 大型の形, 頭: 頭の形, 台: 台の形 }, 近 = {}; for (const k in 限.数) 近[k] = 並び(形を(作[k](細)), 限.数[k], '走る車_近_' + k);
  { const p = [[0, 0, .5], [1, 0, .5], [1, 1, .5], [0, 1, .5], [1, 0, -.5], [0, 0, -.5], [0, 1, -.5], [1, 1, -.5], [1, 0, .5], [1, 0, -.5], [1, 1, -.5], [1, 1, .5], [0, 0, -.5], [0, 0, .5], [0, 1, .5], [0, 1, -.5], [0, 1, .5], [1, 1, .5], [1, 1, -.5], [0, 1, -.5]], n = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0]], I = []; for (let i = 0; i < 5; i++) I.push(...[0, 1, 2, 0, 2, 3].map(v => v + i * 4));
    近.遠 = 並び(形を({ pos: new Float32Array(p.flat()), nor: new Float32Array(p.flatMap((_, i) => n[i / 4 | 0])), col: new Float32Array(60).fill(1), kin: new Float32Array(20).fill(1), idx: new Uint16Array(I) }), 台数上 * 4, '走る車_遠'); }
  // 近くで見る細かい形。一番細かい形(すぐそば。スマホでは使わない)と、少し省いた形(-中)の2段。使う時に作り、省いた形は1コマに1つずつ先に用意しておく
  const 細目 = 設定.細かい形 === false ? [] : ['頭', '台四十', '台二十', '台空', 'バン', '中型', '小型', 'ミニバン', 'ワゴン', '小型2', '大型'], 細か = {}, 待ち = 細目.map(k => k + '-中'), 細を = k => 細か[k] ||= (() => { const g = 細かく作る(k.replace('-中', ''), k.endsWith('-中') ? 1 : 0), o = 並び(形を(g), 軽 ? 2 : 4, '走る車_細_' + k); o.三 = g.idx.length / 3; return 近['細_' + k] = o; })();
  let 残三 = 0; const 細に置ける = (a, b) => { if (!細目.length) return false; const p = 細を(a), q = b ? 細を(b) : null, t = p.三 + (q ? q.三 : 0); if (p.n >= p.数 || q && q.n >= q.数 || t > 残三) return false; 残三 -= t; return true; };
  // 灯りの光・路面の照らし・車の下の影を、1回の描画にまとめる。色は足し算、影は引き算になる混ぜ方
  const 光数 = Math.min(1200, 台数上 * 5), 光g = new THREE.BufferGeometry(); 光g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); 光g.setIndex([0, 1, 2, 0, 2, 3]); const 光T = new THREE.InstancedBufferAttribute(new Float32Array(光数 * 2), 2).setUsage(THREE.DynamicDrawUsage); 光g.setAttribute('iT', 光T); 捨て.push(光g);
  const 光足 = 設定.光のかすみ || {}; // { glsl, 式:'gl_FragColor.rgb*=…(vW);', uniforms }
  const 光材 = new THREE.ShaderMaterial({ name: '走る車の光と影', fog: !設定.かすみ && !設定.光のかすみ, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), 光足.uniforms || {}), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec2 iT;varying vec2 v;varying vec3 vC,vW;varying vec2 vT;
#include <fog_pars_vertex>
void main(){v=position.xy*2.;vT=iT;vC=instanceColor;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec2 v;varying vec3 vC,vW;varying vec2 vT;
#include <common>
#include <fog_pars_fragment>
//HOOK
void main(){float r=length(v),a=0.;vec3 c=vC;
if(vT.x<.5){float h=max(0.,1.-r);a=(exp(-r*r*5.)*.42+exp(-r*r*38.)*1.1)*smoothstep(0.,.25,h);}
else if(vT.x<1.5){float x=v.x*.5+.5,w=.16+.62*x,y=v.y/w;a=exp(-y*y*1.7)*smoothstep(0.,.16,x)*pow(1.-x,1.5)*(1.-smoothstep(.8,1.,abs(v.y)));}
else if(vT.x<2.5){vec2 q=max(abs(v)-vec2(.72,.55),0.)/vec2(.28,.45);float d=1.-smoothstep(0.,1.,length(q));gl_FragColor=vec4(0.,0.,0.,d*vT.y);return;}
else{a=pow(max(0.,1.-r),1.6);}
c*=a*vT.y;
#ifdef USE_FOG
#ifdef FOG_EXP2
c*=exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
#else
c*=1.-smoothstep(fogNear,fogFar,vFogDepth);
#endif
#endif
gl_FragColor=vec4(c,0.);
//HOOK2
}`.replace('//HOOK', 光足.glsl || '').replace('//HOOK2', 光足.式 || '') }); 捨て.push(光材);
  const 光 = new THREE.InstancedMesh(光g, 光材, 光数); 光.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(光数 * 3), 3).setUsage(THREE.DynamicDrawUsage); 光.instanceMatrix.setUsage(THREE.DynamicDrawUsage); 光.frustumCulled = false; 光.renderOrder = 順.光; 光.name = '走る車_光と影'; 光.count = 0; 群.add(光); let 光n = 0;
  // 影の描画(scene.overrideMaterial)では、光の板を影として落とさない
  光.onBeforeRender = (_r, _s, _c, _g, m) => { 光.count = m === 光材 ? 光n : 0; }; 光.onAfterRender = () => { 光.count = 光n; };
  const LM = 光.instanceMatrix.array, LC = 光.instanceColor.array, LT = 光T.array;
  const 板 = (cx, cy, cz, ax, ay, az, bx, by, bz, r, g, b, 型, 強) => { if (光n >= 光数) return; const i = 光n * 16, j = 光n * 3; LM[i] = ax; LM[i + 1] = ay; LM[i + 2] = az; LM[i + 3] = 0; LM[i + 4] = bx; LM[i + 5] = by; LM[i + 6] = bz; LM[i + 7] = 0; LM[i + 8] = 0; LM[i + 9] = 1; LM[i + 10] = 0; LM[i + 11] = 0; LM[i + 12] = cx; LM[i + 13] = cy; LM[i + 14] = cz; LM[i + 15] = 1; LC[j] = r; LC[j + 1] = g; LC[j + 2] = b; LT[光n * 2] = 型; LT[光n * 2 + 1] = 強; 光n++; };

  // ===== 毎フレーム
  const F = [0, 0, 0], Rr = [0, 0, 0], T3 = [0, 0, 0], K3 = [0, 0, 0], 視点 = new THREE.Vector3(), 逆 = new THREE.Matrix4(), PM = new THREE.Matrix4(), 錐 = new THREE.Frustum(), 球 = new THREE.Sphere(new THREE.Vector3(), 1);
  const 姿 = new Float32Array(16), 姿2 = new Float32Array(16);
  const 組む = (P, Q, m) => { let x = Q[0] - P[0], y = Q[1] - P[1], z = Q[2] - P[2]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const h = Math.hypot(x, z) || 1, rx = -z / h, rz = x / h; m[0] = x; m[1] = y; m[2] = z; m[3] = 0; m[4] = -rz * y; m[5] = rz * x - rx * z; m[6] = rx * y; m[7] = 0; m[8] = rx; m[9] = 0; m[10] = rz; m[11] = 0; m[12] = P[0]; m[13] = P[1]; m[14] = P[2]; m[15] = 1; };
  const 置く = (o, m, 色, a, b, c, d) => { const i = o.n++; o.M.set(m, i * 16); o.C[i * 3] = 色[0]; o.C[i * 3 + 1] = 色[1]; o.C[i * 3 + 2] = 色[2]; const s = i * 4; o.S[s] = a; o.S[s + 1] = b; o.S[s + 2] = c; o.S[s + 3] = d; };
  const 仮 = new Float32Array(16), 仮2 = new Float32Array(16), 仮色 = [0, 0, 0];
  const 遠くに置く = (型, m, 色, 積色, a, b, 荷, d) => { for (const [x0, x1, y0, y1, w, 何] of 遠い形[型]) { let X0 = x0, X1 = x1; if (何 === '積') { if (荷 < .01) continue; const c = (x0 + x1) / 2; X0 = c + (x0 - c) * 荷; X1 = c + (x1 - c) * 荷; } if (近.遠.n >= 近.遠.数) return; const l = X1 - X0, h = y1 - y0, v = 仮; for (let i = 0; i < 3; i++) { v[i] = m[i] * l; v[4 + i] = m[4 + i] * h; v[8 + i] = m[8 + i] * w * 2; v[12 + i] = m[12 + i] + m[i] * X0 + m[4 + i] * y0; } v[3] = v[7] = v[11] = 0; v[15] = 1; const c = 何 === '塗' ? 色 : 何 === '積' ? 積色 : 何 === '箱' ? 箱色 : 台色; if (何 === '窓') { for (let i = 0; i < 3; i++) 仮色[i] = 色[i] * .42 + .012; 置く(近.遠, v, 仮色, a, b, 1, d); } else 置く(近.遠, v, c, a, b, 1, d); } };
  const 候 = []; for (let i = 0; i < 台数上; i++) 候.push({ v: null, l: null, s: 0, d2: 0, i: 0, 周: 0, 制: 0, 坑: 0, 薄: 1, 体: true, 見: true }); let 候n = 0; const 順並 = (a, b) => a.d2 - b.d2;
  const 結果 = { 群, 道, 数: { 登録: 台数上, 見えている: 0, 近くの形: 0 }, 光U: U, 材, 光材 }; let 前時 = 12;
  // その時刻に出す割合 = 調査の台数 ÷ 用意した枠。枠が足りない朝夕の一番多い時間は全部出す
  const 台数表 = 設定.時間ごとの台数 || 時間ごとの台数, 車線数 = 設定.往復の車線数 || 4, 上乗せ = 設定.会期の夜 !== false; for (const d of 道) { d.枠 = [0, 0]; for (const v of d.車) d.枠[v.種.大 ? 1 : 0] += 3600 / 周期; d.帰り = 上乗せ && d.線.向き === '北行'; }
  const 濃さ = (h, k, d) => 台数を読む(台数表, h, k) / 車線数 * (k || !d.帰り ? 1 : 帰り(h)) / d.枠[k];
  const 出る = (v, 周, h, d) => 札(v.印, 周, 1) < 濃さ(h, v.種.大 ? 1 : 0, d); // v=枠の車、周=何周目か、h=線の端を出た時刻
  // 秒: 続けて増える秒。時: 0〜24。夜: 0〜1
  function 更新(秒, カメラ, o = {}) {
    const 時 = o.時 ?? 前時, 夜 = o.夜 ?? U.uNight.value; 前時 = 時; U.uNight.value = 夜; 光を読む(); for (const k in 近) 近[k].n = 0; 光n = 0; 候n = 0; 残三 = 限.細三; if (待ち.length) 細を(待ち.shift());
    群.updateWorldMatrix(true, false); カメラ.updateMatrixWorld(); 逆.copy(群.matrixWorld).invert(); 視点.setFromMatrixPosition(カメラ.matrixWorld).applyMatrix4(逆); PM.multiplyMatrices(カメラ.projectionMatrix, カメラ.matrixWorldInverse).multiply(群.matrixWorld); 錐.setFromProjectionMatrix(PM, カメラ.coordinateSystem);
    const vx = 視点.x, vy = 視点.y, vz = 視点.z, 点灯 = THREE.MathUtils.smoothstep(夜, .12, .5), 画素 = 2 / (カメラ.projectionMatrix.elements[5] * (o.画面高 || 設定.画面高 || 800)), e = カメラ.matrixWorld.elements, 倍 = 1 / (Math.hypot(e[0], e[1], e[2]) || 1);
    // 画面に平行な向き(灯りの丸に使う)。群が回っていても合うよう、群の中の向きに直す
    const w = 逆.elements, 向 = (a, b, c) => { const x = w[0] * a + w[4] * b + w[8] * c, y = w[1] * a + w[5] * b + w[9] * c, z = w[2] * a + w[6] * b + w[10] * c, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }, R = 向(e[0] * 倍, e[1] * 倍, e[2] * 倍), Up = 向(e[4] * 倍, e[5] * 倍, e[6] * 倍);
    const 遠2 = 限.遠 * 限.遠; let 坑中 = 0; 道.forEach((d, li) => { const q = d.線.坑内; if (!q || 坑中) return; for (const [a, b] of q) { const r = d.坑表 ||= (() => { const 点 = []; for (let s = a; s <= b; s += 20) 点.push([...d.路.位(s, F)]); return 点; })(); for (const p of r) if (Math.abs(p[0] - vx) < 30 && Math.abs(p[2] - vz) < 30 && vy > p[1] - 1 && vy < p[1] + 6) { 坑中 = 1; return; } } });
    for (let li = 0; li < 道.length; li++) { const d = 道[li], 坑 = d.線.坑内, 長 = d.路.長;
      for (const v of d.車) { const 経 = 秒 - v.出, 回 = Math.floor(経 / 周期); let age = 経 - 回 * 周期;
        for (let j = 0; age < v.寿; j++, age += 周期) { const 周 = 回 - j; if (!出る(v, 周, 時 - age / 3600, d)) continue; const s = 進み(v, age); if (s < .5) continue;
          const 中 = s - v.種.長 / 2; d.路.位(Math.min(長, Math.max(0, 中)), F); const dx = F[0] - vx, dy = F[1] - vy, dz = F[2] - vz, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 遠2) continue;
          let 穴 = 0; if (坑) for (const [a, b] of 坑) 穴 = Math.max(穴, Math.min(1, Math.max(0, Math.min((中 - a) / 14 + .3, (b - 中) / 14 + .3)))); if (穴 >= 1 && d2 > (坑中 ? 640000 : 90000)) continue;
          球.center.set(F[0], F[1] + 1.5, F[2]); 球.radius = 点灯 || 穴 ? 32 : v.種.長 * .6 + (d2 < 22500 ? 14 : 2); /* 近くは、画面の外の車の影が画面へ伸びる分を残す */ if (!錐.intersectsSphere(球)) continue;
          球.radius = v.種.長 * .6 + (d2 < 22500 ? 14 : 2); const 体 = 錐.intersectsSphere(球); 球.radius = v.種.長 * .55 + 1.5; const 見 = 体 && 錐.intersectsSphere(球); // 体: 車体を描く 見: 画面に入っているので細かい形にしてよい
          const c = 候[候n++]; c.v = v; c.d = d; c.s = s; c.d2 = d2; c.周 = 周; c.制 = v.制[age | 0]; c.坑 = 穴; c.体 = 体; c.見 = 見; c.薄 = Math.min(1, s / 14, Math.max(0, (長 + v.種.長 - s) / 14)); } } }
    // 近い順。上限を超えた分と遠い分は箱にする
    for (let i = 1; i < 候n; i++) { const c = 候[i]; let j = i - 1; while (j >= 0 && 候[j].d2 > c.d2) { 候[j + 1] = 候[j]; j--; } 候[j + 1] = c; }
    const 照らす = (c, p, r, g, b) => { if (p < .004) return; const B = 路に沿う(c.d.路, c.s + 1, 26); 板(B[0], B[1], B[2], B[3], B[4], B[5], B[6], 0, B[7], r * p, g * p * .95, b * p * .85, 1, 1); };
    // 視点が車の中に入る間は、その車を描かない(前の路面の照らしだけ残す)
    const 中にいる = (m, x0, x1) => { const x = vx - m[12], y = vy - m[13], z = vz - m[14], l = x * m[0] + y * m[1] + z * m[2], o = x * m[8] + y * m[9] + z * m[10], u = x * m[4] + y * m[5] + z * m[6]; return l > x0 && l < x1 && Math.abs(o) < 1.7 && u > -.5 && u < 4.4; };
    let 近数 = 0, 細数 = 0; const 昼影 = (o.影の濃さ ?? 設定.影の濃さ ?? .5) * (1 - 夜 * .45);
    for (let i = 0; i < 候n; i++) { const c = 候[i], v = c.v, K = v.種, r = c.d.路, D = Math.sqrt(c.d2), 名 = K.名, z1 = v.印 * 7 + 1, 類 = K.類, 色 = 引く(色表[類 === '乗用' ? '乗用' : 名 === 'バン' ? 'バン' : '頭'], 札(z1, c.周, 2)), 連 = K.連 !== undefined, 描く名 = 近[名] || 連 ? 名 : 類 === '乗用' || 名 === 'バン' ? '乗用' : '大型', 詳 = D < 限.近, 間近 = c.見 && D - K.長 * .4 < 限.細, 段 = D - K.長 * .4 < 限.極細 ? '' : '-中';
      r.位(c.s - K.前, F); r.位(c.s - K.前 - K.輪, Rr); 組む(Rr, F, 姿); const b = c.制, a = c.坑, w1 = c.薄; if (D < 16 && 中にいる(姿, -K.後 - .5, K.輪 + K.前 + .5)) { 照らす(c, .36 * Math.max(点灯, a) * (設定.灯の強さ ?? 1) * w1 * (a > .5 ? .45 : 1), 1, .95, .9); continue; }
      let 後x, 後y, 後z; const 荷r = 札(z1, c.周, 3), 荷 = 荷r < .22 ? 0 : 荷r < .38 ? .497 : 1, 積色 = 引く(色表.積, 札(z1, c.周, 4)); let 尾 = 姿, 尾x = -K.後 - .02;
      if (連) { r.位(c.s - K.前 - K.輪 + K.連, K3); r.位(c.s - K.前 - K.輪 + K.連 - K.台輪, T3); 組む(T3, K3, 姿2); 尾 = 姿2; 尾x = -K.台後 - .08; if (D < 16 && 中にいる(姿2, -K.台後 - .5, K.台輪 + 1)) { 照らす(c, .36 * Math.max(点灯, a) * (設定.灯の強さ ?? 1) * w1 * (a > .5 ? .45 : 1), 1, .95, .9); continue; }
        const 台名 = 荷 < .01 ? '台空' : 荷 < .6 ? '台二十' : '台四十'; if (!c.体) ; else if (間近 && 細に置ける('頭' + 段, 台名 + 段)) { 置く(細か['頭' + 段], 姿, 色, a, b, 1, w1); 置く(細か[台名 + 段], 姿2, 積色, a, b, 1, w1); 近数++; 細数++; } else if (間近 && 近.台.n < 近.台.数 && 細に置ける('頭' + 段)) { /* 枠が足りない時は、目につく運転台だけ細かくする */ 置く(細か['頭' + 段], 姿, 色, a, b, 1, w1); 置く(近.台, 姿2, 積色, a, b, 荷, w1); 近数++; 細数++; } else if (詳 && 近.頭.n < 近.頭.数 && 近.台.n < 近.台.数) { 置く(近.頭, 姿, 色, a, b, 1, w1); 置く(近.台, 姿2, 積色, a, b, 荷, w1); 近数++; } else { 遠くに置く('頭', 姿, 色, 積色, a, b, 荷, w1); 遠くに置く('台', 姿2, 色, 積色, a, b, 荷, w1); } }
      else { const o2 = 近[描く名]; if (!c.体) ; else if (間近 && 細に置ける(名 + 段)) { 置く(細か[名 + 段], 姿, 色, a, b, 1, w1); 近数++; 細数++; } else if (詳 && o2 && o2.n < o2.数) { if (描く名 !== 名) { 伸ばす(姿, 名); 置く(o2, 仮2, 色, a, b, 1, w1); } else 置く(o2, 姿, 色, a, b, 1, w1); 近数++; } else if (類 !== 名) { 伸ばす(姿, 名); 遠くに置く(類, 仮2, 色, 積色, a, b, 1, w1); } else 遠くに置く(名, 姿, 色, 積色, a, b, 1, w1); }
      // 影と灯り。遠くの灯りは、橋の欄干の簡略形に全部隠れてしまわないよう最大0.9m上げる
      const 上げ = Math.min(.9, Math.max(0, (D - 限.灯) / 500));
      const m = 姿, 灯 = Math.max(点灯, a), hy = 灯の所[名][0], hw = 灯の所[名][1], 前x = K.輪 + K.前 - (K.大 ? 0 : .12);
      if (D < 限.灯 * .7 && a < .5) { const 影 = (q, x0, x1, w2) => { const l = x1 - x0 + 1.1, c2 = (x0 + x1) / 2; 板(q[12] + q[0] * c2 + q[4] * .05, q[13] + q[1] * c2 + q[5] * .05, q[14] + q[2] * c2 + q[6] * .05, q[0] * l, q[1] * l, q[2] * l, q[8] * w2, 0, q[10] * w2, 0, 0, 0, 2, 昼影 * w1); }; if (連) { 影(姿, 1, 前x, K.幅 + 1.3); 影(姿2, -K.台後, K.台輪 + .5, K.幅 + 1.3); } else 影(姿, -K.後, 前x, K.幅 + 1.2); }
      if (灯 > .01 || (b && D < 限.灯)) {
        const tx = (vx - m[12]) / D, ty = (vy - m[13]) / D, tz = (vz - m[14]) / D, 向前 = m[0] * tx + m[1] * ty + m[2] * tz, 向後 = -(尾[0] * tx + 尾[1] * ty + 尾[2] * tz), g = (設定.灯の強さ ?? 1) * w1, 熱 = 札(z1, c.周, 5) < .4, lr = 1, lg = 熱 ? .84 : .95, lb = 熱 ? .58 : .9;
        const 丸 = (q, x, y, z, 大, 細か, r1, g1, b1, 強) => { const px = q[12] + q[0] * x + q[4] * y + q[8] * z, py = q[13] + q[1] * x + q[5] * y + q[9] * z, pz = q[14] + q[2] * x + q[6] * y + q[10] * z, ex = vx - px, ey = vy - py, ez = vz - pz, 近さ = Math.hypot(ex, ey, ez) || 1, t = Math.min(近さ * .42, Math.max(大, D * 画素 * 細か)), f = Math.min(1, .55 + 大 / t) * Math.min(1, 近さ / 2.5), 寄 = Math.min(t * .55, 近さ * .3) / 近さ; /* 灯りの所から視点へまっすぐ寄せる。視点のすぐ前の灯りで画面が真っ白にならないよう、見かけの大きさに上限 */ 板(px + ex * 寄, py + ey * 寄, pz + ez * 寄, R[0] * t, R[1] * t, R[2] * t, Up[0] * t, Up[1] * t, Up[2] * t, r1, g1, b1, 0, 強 * f); };
        if (灯 > .01 && 向前 > -.3) { const p6 = Math.max(0, 向前) ** 6, q = Math.min(1, (向前 + .3) * 2.2) * (.34 + .66 * p6) * 灯 * g, 大 = 1.5 + 2.6 * p6; if (D < 限.灯) { 丸(m, 前x + .06, hy, hw, 大, 11, lr, lg, lb, q); 丸(m, 前x + .06, hy, -hw, 大, 11, lr, lg, lb, q); } else 丸(m, 前x + .06, hy + 上げ, 0, 4.2, 12, lr, lg, lb, Math.min(1.5, q * 2.1)); }
        if (向後 > -.2) { const q = Math.min(1, (向後 + .2) * 2.4) * (.45 + .55 * 向後 * 向後) * g * (灯 * .6 + b * .8), y = 灯の所[名][2], z = 灯の所[名][3]; if (D < 限.灯) { 丸(尾, 尾x, y, z, 1.2, 8, 1, .06, .03, q); 丸(尾, 尾x, y, -z, 1.2, 8, 1, .06, .03, q); } else if (灯 > .01) 丸(尾, 尾x, y + 上げ, 0, 2.6, 9, 1, .07, .035, Math.min(1.5, q * 2.6)); }
        if (D < 限.照 && 灯 > .01) { 照らす(c, .36 * 灯 * g * (a > .5 ? .45 : 1), lr, lg, lb); if (b || D < 限.灯 * .4) { const t = (b ? .16 : .05) * 灯 * g; 板(尾[12] + 尾[0] * (尾x - 1.1) + 尾[4] * .06, 尾[13] + 尾[1] * (尾x - 1.1) + 尾[5] * .06, 尾[14] + 尾[2] * (尾x - 1.1) + 尾[6] * .06, 尾[0] * 4, 尾[1] * 4, 尾[2] * 4, 尾[8] * 4.4, 0, 尾[10] * 4.4, t, t * .04, t * .02, 3, 1); } }
      } }
    結果.数.見えている = 候n; 結果.数.近くの形 = 近数; 結果.数.細かい形 = 細数; 結果.数.光の板 = 光n;
    for (const k in 近) { const q = 近[k]; q.m.count = q.n; q.m.visible = q.n > 0; if (!q.n) continue; for (const x of q.属) { x.clearUpdateRanges(); x.addUpdateRange(0, q.n * x.itemSize); x.needsUpdate = true; } }
    光.count = 光n; 光.visible = 光n > 0; if (光n) for (const x of [光.instanceMatrix, 光.instanceColor, 光T]) { x.clearUpdateRanges(); x.addUpdateRange(0, 光n * x.itemSize); x.needsUpdate = true; }
  }
  const 引く = (T, r) => T[r * T.length | 0], BB = new Float32Array(8), P1 = [0, 0, 0], P2 = [0, 0, 0], 幅板 = 10.5;
  const 路に沿う = (r, s, l) => { r.位(s, P1); r.位(s + l, P2); const x = P2[0] - P1[0], y = P2[1] - P1[1], z = P2[2] - P1[2], h = Math.hypot(x, z) || 1; BB[0] = (P1[0] + P2[0]) / 2; BB[1] = (P1[1] + P2[1]) / 2 + .09; BB[2] = (P1[2] + P2[2]) / 2; BB[3] = x; BB[4] = y; BB[5] = z; BB[6] = -z / h * 幅板; BB[7] = x / h * 幅板; return BB; };
  // 軽い形は種類を減らし、長さ・高さ・幅を伸び縮みさせて使う
  const 伸び = { バン: [1.09, 1.3, 1], 中型: [.52, .79, .81], ミニバン: [1.153, 1.3, 1.08], ワゴン: [1.028, .985, 1], 小型: [.963, 1.02, 1], 小型2: [.914, 1, 1.02] }, 伸ばす = (m, 名) => { const k = 伸び[名], 種 = 車種[名], 元 = 名 === '中型' ? 車種.大型 : 車種.乗用, x = 元.後 * k[0] - 種.後; 仮2.set(m); for (let i = 0; i < 3; i++) { 仮2[i] *= k[0]; 仮2[4 + i] *= k[1]; 仮2[8 + i] *= k[2]; 仮2[12 + i] += m[i] * x; } };
  function 光を読む() { const q = 設定.周り; if (!q) return; if (q.太陽光) { U.uSun.value.copy(q.太陽光.position); if (q.太陽光.target) U.uSun.value.sub(q.太陽光.target.position); U.uSun.value.normalize(); U.uSunC.value.copy(q.太陽光.color).multiplyScalar(q.太陽光.visible === false ? 0 : q.太陽光.intensity); } if (q.環境光) { U.uSky.value.copy(q.環境光.color).multiplyScalar(q.環境光.intensity); if (q.環境光.groundColor) U.uGnd.value.copy(q.環境光.groundColor).multiplyScalar(q.環境光.intensity); else U.uGnd.value.copy(U.uSky.value).multiplyScalar(.5); } }
  // three.js の照明が無い場面では、これで太陽と空の色(線形)を渡す
  function 光を渡す({ 太陽の向き, 太陽の色, 空の色, 地面の色, 街路灯の色 }) { if (太陽の向き) U.uSun.value.copy(太陽の向き).normalize(); for (const [k, v] of [['uSunC', 太陽の色], ['uSky', 空の色], ['uGnd', 地面の色], ['uLamp', 街路灯の色]]) if (v) Array.isArray(v) ? U[k].value.setRGB(...v) : U[k].value.copy(v); }
  function 片づける() { for (const x of 捨て) x.dispose(); 群.traverse(x => x.isInstancedMesh && x.dispose()); 群.removeFromParent(); }
  // 車窓用: 1台を選んで追う。返り値 { 位置, 向き } は群の中の座標
  // 1台を追う。周(何周目か)を渡すと、その回に走っている車を追う。渡さなければ一番新しい周
  function 追う(道番, 車番, 秒, 周) { const d = 道[道番], v = d.車[車番], 経 = 秒 - v.出, age = 経 - (周 ?? Math.floor(経 / 周期)) * 周期, s = age < v.寿 ? 進み(v, age) : Infinity, t = Math.min(s, d.路.長); return { s, 種: v.種.名, 長: v.種.長, 終わり: s > d.路.長, 点: [...d.路.位(t, F)], 先: [...d.路.位(t + 25, Rr)], 中: [...d.路.位(Math.max(0, t - v.種.長 / 2), Rr)] }; }
  // その時に走っている車の一覧
  function いま走る(秒, 時) { const 出 = []; 道.forEach((d, i) => d.車.forEach((v, j) => { const 経 = 秒 - v.出, 回 = Math.floor(経 / 周期); let age = 経 - 回 * 周期; for (let k = 0; age < v.寿; k++, age += 周期) if (出る(v, 回 - k, 時 - age / 3600, d)) 出.push({ 道: i, 車: j, 周: 回 - k, 種: v.種.名, s: 進み(v, age), 長: d.路.長 }); })); return 出; }
  return Object.assign(結果, { 出る, 更新, 光を渡す, 片づける, 追う, いま走る });
}
