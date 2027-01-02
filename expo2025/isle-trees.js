// 夢洲の沿道の草木・電柱と電線・自転車の駐輪場（会場外）。2025年9月の姿に合わせた。
// 座標: リング中心が原点、x=東 y=標高T.P. z=−北（m）。three.js の普通の照明と、今の3Dの「つなぎ役」の両方で使える。
// 作り: 草は1枚の抜き絵を持つ板の株を1回の描画でまとめ、近い株だけを並べる。遠くは何も描かず、地面の色に任せる。
const 乱 = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const 設定 = {
  high: { 板: 3, 近: 62, 遠: 260, 上限: 5200, 絵: 256, 柱の角: 6, 電柱の距離: 1100, 自転車の距離: 240 },
  low: { 板: 2, 近: 40, 遠: 190, 上限: 2600, 絵: 128, 柱の角: 4, 電柱の距離: 700, 自転車の距離: 120 },
};

// ---- 抜き絵。赤=明るさ、緑=色あい(0 茎や枯れ、.5 葉、1 花や穂)、青=抜き。透明を使わないので縁が黒ずまない
function 絵を描く(T) {
  const c = document.createElement('canvas'); c.width = T * 4; c.height = T * 2; const g = c.getContext('2d', { willReadFrequently: false }); g.fillStyle = 'rgb(118,120,0)'; g.fillRect(0, 0, c.width, c.height); g.lineCap = 'round';
  const 色 = (a, h) => `rgb(${Math.max(0, Math.min(255, a * 255)) | 0},${h * 255 | 0},255)`;
  const 枠 = (i, f) => { g.save(); g.beginPath(); g.rect((i % 4) * T + T * .02, (i >> 2) * T + T * .02, T * .96, T * .98); g.clip(); g.translate((i % 4) * T, ((i >> 2) + 1) * T); g.scale(T, -T); f(乱(91 + i * 17)); g.restore(); };
  const 葉 = (x, y, a, l, w, s, h, 垂 = .3) => { const dx = Math.cos(a) * l, dy = Math.sin(a) * l; g.fillStyle = 色(s, h); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx * .5 - dy * w, y + dy * .5 + Math.abs(dx) * w + 垂 * l * .3, x + dx, y + dy - 垂 * l * .3); g.quadraticCurveTo(x + dx * .5 + dy * w, y + dy * .5 - Math.abs(dx) * w, x, y); g.fill(); };
  const 茎 = (p, w, s, h) => { g.strokeStyle = 色(s, h); g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); };
  const 点 = (p, t) => { const u = 1 - t; return [u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]]; };
  // 0: まっすぐ立つ背の高い草（茎に細い葉が密につく）
  枠(0, r => { for (let k = 0; k < 13; k++) { const x = .14 + .72 * r(), H = (.5 + .47 * r()) * (1 - .35 * Math.abs(x - .5)), b = (x - .5) * .22 + (r() - .5) * .12, p = [x, 0, x + b * .3, H * .5, x + b, H], 奥 = .5 + .5 * k / 13; 茎(p, .009, .30 * 奥, .2); for (let t = .02 + .06 * r(); t < 1.01; t += .03 + .012 * r()) { const [a, y] = 点(p, t), l = (.17 - .11 * t) * (.55 + .8 * r()), v = r() < .5 ? 1 : -1; 葉(a, y, v > 0 ? .15 + .9 * r() : Math.PI - .15 - .9 * r(), l, .13 + .08 * r(), (.28 + .36 * t + .26 * r()) * 奥, .40 + .2 * r(), .7); 葉(a, y, v < 0 ? .3 + .7 * r() : Math.PI - .3 - .7 * r(), l * .8, .14, (.30 + .34 * t + .2 * r()) * 奥, .42 + .16 * r(), .6); } } });
  // 1: 細い葉が弓なりに垂れる草の株。穂が少し出る
  枠(1, r => { for (let k = 0; k < 120; k++) { const x = .5 + (r() - .5) * .5, a = (x - .5) * 1.5 + (r() - .5) * .9, H = .45 + .42 * r(), p = [x, 0, x + a * .10, H * .9, x + a * .52, H * (.72 + .25 * r())], q = .5 + .5 * k / 120; 茎(p, .008 + .007 * r(), (.34 + .34 * r()) * q, .3 + .28 * r()); } for (let k = 0; k < 9; k++) { const x = .5 + (r() - .5) * .4, a = (x - .5) * .8 + (r() - .5) * .3, H = .72 + .22 * r(), p = [x, 0, x + a * .1, H * .6, x + a * .6, H]; 茎(p, .006, .5, .2); for (let j = 0; j < 9; j++) { const [u, v] = 点(p, .84 + .16 * j / 9); 葉(u, v, 1.57 - a + (r() - .5) * 1.3, .07, .1, .62 + .2 * r(), .8, .2); } } });
  // 2: 低い草むら
  枠(2, r => { for (let k = 0; k < 190; k++) { const x = .04 + .92 * r(), 山 = Math.sin(Math.PI * Math.min(1, Math.max(0, x))) ** .4, H = (.25 + .6 * r()) * 山, a = (r() - .5) * .3, q = .5 + .5 * k / 190; if (r() < .6) 茎([x, 0, x + a * .3, H * .7, x + a, H], .008 + .006 * r(), (.34 + .4 * r()) * q, .3 + .3 * r()); else 葉(x + a * .3, H * .6 * r(), r() * 3.1, .07 + .06 * r(), .3, (.35 + .4 * r()) * q, .4 + .2 * r()); } });
  // 3: 広めの葉の草
  枠(3, r => { for (let k = 0; k < 14; k++) { const x = .12 + .76 * r(), H = .45 + .45 * r(), b = (r() - .5) * .3, p = [x, 0, x + b * .2, H * .6, x + b, H], q = .5 + .5 * k / 14; 茎(p, .010, .32 * q, .15); for (let t = .02 + .09 * r(); t < 1.02; t += .042) { const [a, y] = 点(p, t); for (const v of [1, -1]) { const l = .125 * (1.15 - .6 * t) * (.7 + .5 * r()), w = v > 0 ? .1 + .7 * r() : Math.PI - .1 - .7 * r(); 葉(a, y, w, l, .32, (.36 + .28 * t + .22 * r()) * q, .4 + .2 * r(), .4); 葉(a, y, w + .5 * v, l * .5, .3, (.4 + .3 * r()) * q, .5, .3); } } } });
  // 4: 葉がこんもり重なる茂みと低木。根元をすぼめ、輪郭をでこぼこにする
  枠(4, r => { const 房 = [...Array(11)].map((_, i) => { const a = Math.PI * (i + .5) / 11; return [.5 + Math.cos(a) * (.24 + .12 * r()), .24 + Math.sin(a) * (.36 + .22 * r()), .10 + .07 * r()]; }); 房.push([.5, .42, .24], [.38, .28, .2], [.63, .28, .2], [.27, .14, .13], [.5, .13, .15], [.73, .15, .13]); for (let k = 0; k < 6; k++) 茎([.46 + .08 * r(), 0, .5, .2, .3 + .4 * r(), .4], .012, .2, .1);
    for (let k = 0; k < 1500; k++) { const f = r() < .34 ? 房[11 + (r() * 3 | 0)] : 房[(r() * 房.length) | 0], a = 6.2832 * r(), R = f[2] * Math.sqrt(r()), x = f[0] + Math.cos(a) * R, y = f[1] + Math.sin(a) * R * 1.05, 深 = k / 1500, 上 = .5 + .5 * Math.sin(a) * R / f[2]; if (y < .02 || y > .97) continue; 葉(x, y, r() * 6.2832, .038 + .03 * r(), .34, (.16 + .34 * 深) * (.55 + .75 * 上) + .16 * r() * 深, .42 + .16 * r(), .3); } });
  // 5: 真上から見た短い草（地面に敷く）
  枠(5, r => { for (let k = 0; k < 2300; k++) { const a = r() * 6.2832, R = .47 * Math.pow(r(), .62), x = .5 + Math.cos(a) * R, y = .5 + Math.sin(a) * R, w = r() * 6.2832, l = .03 + .045 * r(), q = 1 - R * .6; 葉(x, y, w, l, .09, (.22 + .42 * r()) * q, .3 + .3 * r(), 0); } });
  // 6・7: 自転車の横顔（6 = またぎやすい形、7 = まっすぐな枠）。幅1.8m × 高さ1.2m の枠に描く
  const 輪 = (x, 白) => { const y = .275, q = .183, k = 1.5; g.save(); g.translate(x, y); g.scale(1, k); g.strokeStyle = 色(.12, .5); g.lineWidth = .017; g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); g.strokeStyle = 色(.72, .5); g.lineWidth = .006; g.beginPath(); g.arc(0, 0, q - .013, 0, 7); g.stroke(); g.lineWidth = .003; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + .1; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); g.stroke(); } g.fillStyle = 色(.4, .5); g.beginPath(); g.arc(0, 0, .02, 0, 7); g.fill(); g.restore(); };
  const 線 = (P, w, s, h) => { g.strokeStyle = 色(s, h); g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  枠(6, () => { g.translate(0, .035); 輪(.205); 輪(.80); 線([[.205, .275], [.42, .27], [.36, .66], [.205, .275]], .016, .8, 1); 線([[.42, .27], [.55, .36], [.70, .70]], .024, .8, 1); 線([[.40, .42], [.56, .47], [.71, .74]], .016, .8, 1); 線([[.36, .60], [.345, .80]], .012, .7, .5); 線([[.80, .275], [.705, .78], [.69, .90]], .016, .7, .5); 線([[.10, .62], [.33, .60]], .012, .5, .5); 線([[.12, .62], [.205, .275], [.28, .61]], .008, .5, .5); 線([[.205, .275], [.42, .27]], .03, .25, .5); 線([[.42, .27], [.45, .16]], .012, .3, .5); });
  枠(7, () => { g.translate(0, .035); 輪(.205); 輪(.80); 線([[.205, .275], [.42, .27], [.355, .72], [.205, .275]], .014, .8, 1); 線([[.42, .27], [.70, .66], [.69, .76], [.36, .70]], .018, .8, 1); 線([[.355, .72], [.345, .86]], .012, .4, .5); 線([[.80, .275], [.705, .70], [.69, .84]], .014, .75, 1); 線([[.205, .275], [.42, .27]], .02, .25, .5); 線([[.42, .27], [.47, .19]], .012, .3, .5); });
  return c;
}

// ---- 面をためる箱（電柱、舗装、自転車の立体部分）
class 箱 { constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.l = []; this.i = []; this.m = 0; }
  面(q, n, c, uv) { const b = this.p.length / 3; q.forEach((v, k) => { this.p.push(...v); this.n.push(...n); this.c.push(c[0], c[1], c[2]); this.u.push(...(uv ? uv[k] : [.5, .5])); this.l.push(this.m); }); for (let k = 2; k < q.length; k++) this.i.push(b, b + k - 1, b + k); }
  柱(x, y, z, r0, r1, h, 角, c, 蓋 = true) { const P = (a, r, H) => [x + Math.cos(a) * r, y + H, z - Math.sin(a) * r], A = i => (i + .5) / 角 * Math.PI * 2; for (let i = 0; i < 角; i++) { const a = A(i), b = A(i + 1); const B = this.p.length / 3; for (const [t, r, H] of [[a, r0, 0], [b, r0, 0], [b, r1, h], [a, r1, h]]) { this.p.push(...P(t, r, H)); this.n.push(Math.cos(t), 0, -Math.sin(t)); this.c.push(...c); this.u.push(.5, .5); this.l.push(this.m); } this.i.push(B, B + 1, B + 2, B, B + 2, B + 3); } if (蓋) this.面([...Array(角)].map((_, i) => P(A(i), r1, h)), [0, 1, 0], c); }
  直方(o, X, Y, Z, w, h, d, c, 面 = 63) { const v = (a, b, e) => [0, 1, 2].map(k => o[k] + X[k] * a * w / 2 + Y[k] * b * h / 2 + Z[k] * e * d / 2), m = a => a.map(k => -k); [[[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1], X], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], m(X)], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1], Y], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], m(Y)], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], Z], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1], m(Z)]].forEach((f, i) => { if (面 >> i & 1) this.面(f.slice(0, 4).map(q => v(...q)), f[4], c); }); }
  形(THREE) { const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('uv', new F(this.u, 2)); g.setAttribute('aLamp', new F(this.l, 1)); g.setIndex(this.i); return g; } }

/** 作る。データ = 沿道.json。opts: { quality: 'high'|'low', 平らな地面: 数値(今の3Dは0), 地面(東, 北, 元の高さ) => 高さ, 草, 電柱, 駐輪場: false で外す。駐輪場: { 舗装, 高さ } で舗装と白線の有無、床の高さを選ぶ（平らな地面 の時は、今の3Dに舗装があるので描かない） } */
export function createRoadside(THREE, データ, opts = {}) {
  const 軽 = opts.quality === 'low', K = { ...設定[軽 ? 'low' : 'high'], ...opts.設定 }, 群 = new THREE.Group(); 群.name = '沿道の草木と設備';
  const 平 = opts.平らな地面 != null, 高 = 平 ? () => opts.平らな地面 : opts.地面 || ((e, n, y) => y), 捨て = [], col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
  const U = { uCam: { value: new THREE.Vector3() }, uNight: { value: 0 }, uTime: { value: 0 }, uLOD: { value: new THREE.Vector2(K.近, K.遠) }, uLampC: { value: new THREE.Color(1, .86, .66) }, uPx: { value: 1e-3 }, uTex: { value: new THREE.Vector2(K.絵 * 4, K.絵 * 2) } };
  const 絵 = new THREE.CanvasTexture(絵を描く(K.絵)); 絵.anisotropy = 軽 ? 1 : 4; 絵.colorSpace = THREE.NoColorSpace; 捨て.push(絵);
  // 抜きの縁: 縮小した絵で細い葉が消えないよう、縮小の段に合わせて抜きを太らせる
  const 抜き = `vec4 tx=texture2D(map,vMapUv); { vec2 dx=dFdx(vMapUv)*uTex, dy=dFdy(vMapUv)*uTex; float lv=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))); diffuseColor.a=tx.b*(1.+lv*.28); }`;
  const 夜の灯 = 'totalEmissiveRadiance+=diffuseColor.rgb*uLampC*(uNight*vLamp);';

  // ===== 草
  let 草 = null; const 株 = データ.株, 区 = [], 状 = { 数: 0, 鍵: null };
  if (opts.草 !== false) {
    const b = Uint8Array.from(atob(株.データ), c => c.charCodeAt(0)), q = new Uint16Array(b.buffer), N = 株.数, 元a = new Float32Array(N * 4), 元b = new Uint8Array(N * 4), 元c = new Uint8Array(N * 2);
    for (let i = 0; i < N; i++) { const e = q[i * 7] / 20 - 1000, n = q[i * 7 + 1] / 20 - 900, y = q[i * 7 + 2] / 100 - 30; 元a.set([e, 高(e, n, y) - .04, -n, q[i * 7 + 5] / 65535], i * 4); 元b.set([q[i * 7 + 3] >> 8, q[i * 7 + 3] & 255, q[i * 7 + 4] >> 8, q[i * 7 + 4] & 255], i * 4); 元c.set(平 ? [128, 128] : [q[i * 7 + 6] >> 8, q[i * 7 + 6] & 255], i * 2); }
    let i0 = 0; for (const c of データ.区画) { let a = 1e9, z = -1e9; for (let i = i0; i < i0 + c[1]; i++) { a = Math.min(a, 元a[i * 4 + 1]); z = Math.max(z, 元a[i * 4 + 1]); } 区.push({ i0, n: c[1], x: c[2], y: (a + z) / 2 + .8, z: c[4], r: c[5] }); i0 += c[1]; }
    const g = new THREE.InstancedBufferGeometry(), p = [], uv = [], ix = []; for (let k = 0; k < K.板; k++) { const a = k * Math.PI / K.板, x = Math.cos(a) / 2, z = Math.sin(a) / 2, s = k * 4; p.push(-x, 0, -z, x, 0, z, x, 1, z, -x, 1, -z); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(s, s + 1, s + 2, s, s + 2, s + 3); }
    { const s = K.板 * 4; p.push(-.5, -1, .5, .5, -1, .5, .5, -1, -.5, -.5, -1, -.5); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(s, s + 1, s + 2, s, s + 2, s + 3); } // 地面に敷く1枚
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix);
    const M = Math.min(N, K.上限), A = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4), B = new THREE.InstancedBufferAttribute(new Uint8Array(M * 4), 4); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); const D = new THREE.InstancedBufferAttribute(new Uint8Array(M * 2), 2); D.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iC', D); g.setAttribute('iA', A); g.setAttribute('iB', B); g.instanceCount = 0; 捨て.push(g);
    const m = new THREE.MeshLambertMaterial({ map: 絵, alphaTest: .5, side: THREE.DoubleSide }); 捨て.push(m); if (!軽) m.alphaToCoverage = opts.なめらかな縁 === true;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = `attribute vec4 iA,iB; attribute vec2 iC; uniform vec3 uCam; uniform float uTime; uniform vec2 uLOD; varying vec3 vCol; varying float vLamp,vH;
float gkF(float d){ return min(1.,pow(uLOD.x/max(d,1.),1.35))*(1.-smoothstep(uLOD.y*.72,uLOD.y,d)); }
` + s.vertexShader.replace('#include <uv_vertex>', `int ty=int(iB.x+.5); float rk=iA.w, h1=fract(rk*97.13), h2=fract(rk*313.7), dc=distance(uCam,iA.xyz), f=gkF(dc);
 float gr=clamp((f-rk)/(.10+.25*f),0.,1.)*mix(1.,smoothstep(.5,1.7,length(uCam.xz-iA.xz)),step(abs(uCam.y-iA.y-1.),1.8)); vec2 wh=ty==0?vec2(1.75,1.75):ty==1?vec2(1.9,1.5):ty==2?vec2(1.7,.62):ty==3?vec2(1.5,1.0):vec2(2.3,1.75);
 bool mat=position.y<-.5; vec2 sl=(iC-128.)/100.; sl*=min(1.,.7/max(length(sl),.01)); int tl=mat?5:ty; wh*=iB.y/150.*vec2(min(2.1,pow(max(f,.05),-.42)),1.)*vec2(.9+.25*h1,1.); wh.y*=gr; wh.x*=.4+.6*gr;
 vMapUv=vec2((float(tl-(tl/4)*4)+(h1>.5?uv.x:1.-uv.x))/4.,(1.-float(tl/4)+uv.y*.985)*.5); vH=mat?.42:uv.y; vLamp=iB.w/255.*2.*(mat?.6:.55+.6*uv.y);
 float tn=iB.z/255.; vCol=mix(vec3(.100,.128,.024),vec3(.185,.158,.040),tn*tn); vCol=mix(vCol,vec3(.062,.098,.020),ty==4?.75:h2*.45);`)
        .replace('#include <beginnormal_vertex>', 'float an=h1*6.2832, ca=cos(an), sa=sin(an); vec3 pr=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca); vec3 objectNormal=normalize(vec3(pr.x*1.1*float(!mat)-sl.x*.3,.75,pr.z*1.1*float(!mat)+sl.y*.3));')
        .replace('#include <begin_vertex>', `vec3 transformed; if(mat){ vec2 o=pr.xz*gr*(2.3+.9*h2)*min(1.7,pow(max(f,.05),-.35)); transformed=iA.xyz+vec3(o.x,.06+.05*h1+o.x*sl.x-o.y*sl.y,o.y); } else { transformed=iA.xyz+vec3(pr.x*wh.x,pr.y*wh.y,pr.z*wh.x); float w=uv.y*uv.y*wh.y, a=uTime*1.7+iA.x*.21+iA.z*.13; transformed.x+=w*(.045*sin(a)+.02*sin(a*2.7+h2*6.)); transformed.z+=w*.04*sin(a*.83+1.3); transformed.xz+=(vec2(h1,h2)-.5)*w*.35; }`);
      s.fragmentShader = 'uniform vec2 uTex; uniform float uNight; uniform vec3 uLampC; varying vec3 vCol; varying float vLamp,vH;\n' + s.fragmentShader
        .replace('#include <map_fragment>', 抜き + ` vec3 dry=vec3(.19,.135,.055), top=vec3(.36,.29,.14); vec3 cc=mix(dry,vCol,smoothstep(.08,.42,tx.g)); cc=mix(cc,top,smoothstep(.62,.9,tx.g)); diffuseColor.rgb=cc*(.25+1.75*tx.r)*mix(.40,1.12,smoothstep(0.,.75,vH));`)
        .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
        .replace('#include <emissivemap_fragment>', 夜の灯); };
    m.customProgramCacheKey = () => '沿道の草' + K.板; 草 = new THREE.Mesh(g, m); 草.name = '草の株'; 草.frustumCulled = false; 群.add(草); Object.assign(状, { 元a, 元b, 元c, A, B, D, M });
  }
  const F = new THREE.Frustum(), M4 = new THREE.Matrix4(), S = new THREE.Sphere(), 前向 = new THREE.Vector3(), 今向 = new THREE.Vector3(), 前位 = new THREE.Vector3(1e9, 0, 0); let 前角 = 0;
  const 残る = d => Math.min(1, Math.pow(K.近 / Math.max(d, 1), 1.35)) * (d >= K.遠 ? 0 : 1);
  function 並べ直す(cam, 位) {
    F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const L = []; for (const c of 区) { const d = Math.hypot(c.x - 位.x, c.y - 位.y, c.z - 位.z); if (d - c.r > K.遠) continue; S.center.set(c.x, c.y, c.z); S.radius = c.r + 5 + d * .11; if (F.intersectsSphere(S)) L.push([Math.max(0, d - c.r - 4), c]); }
    L.sort((a, b) => a[0] - b[0]); let n = 0; const { 元a, 元b, 元c, A, B, D, M } = 状; for (const [d, c] of L) { const f = 残る(d); for (let i = c.i0; i < c.i0 + c.n && n < M; i++) { if (元a[i * 4 + 3] > f) break; for (let k = 0; k < 4; k++) { A.array[n * 4 + k] = 元a[i * 4 + k]; B.array[n * 4 + k] = 元b[i * 4 + k]; } D.array[n * 2] = 元c[i * 2]; D.array[n * 2 + 1] = 元c[i * 2 + 1]; n++; } if (n >= M) break; }
    状.数 = n; 草.geometry.instanceCount = n; 草.visible = n > 0; A.clearUpdateRanges(); B.clearUpdateRanges(); A.addUpdateRange(0, n * 4); B.addUpdateRange(0, n * 4); D.clearUpdateRanges(); D.addUpdateRange(0, n * 2); A.needsUpdate = B.needsUpdate = D.needsUpdate = true;
  }

  // ===== 動かない物（電柱、駐輪場の舗装と設備）
  const 固材 = new THREE.MeshLambertMaterial({ vertexColors: true }); 捨て.push(固材); const 灯を足す = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'attribute float aLamp; varying float vLamp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLamp=aLamp;'); s.fragmentShader = 'uniform float uNight; uniform vec3 uLampC; varying float vLamp;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 夜の灯); }; m.customProgramCacheKey = () => '沿道の固い物'; }; 灯を足す(固材);
  let 柱物 = null, 電線 = null; const 灰 = col('#a8a59c'), 鉄 = col('#7f8688'), 碍 = col('#d9d9d2'), 変色 = col('#9aa3a6');
  if (opts.電柱 !== false) {
    const B = new 箱(), 線 = [], 太 = []; for (const l of データ.電線) { const 端 = l.柱.map(([e0, n0, y0, a, 変, 灯, e1, n1]) => { const [e, n] = 平 ? [e1, n1] : [e0, n0], y = 高(e, n, y0), x = e, z = -n, H = l.高, X = [-Math.sin(a), 0, -Math.cos(a)], Z = [Math.cos(a), 0, -Math.sin(a)], Y = [0, 1, 0]; B.m = 灯 * 1.4; B.柱(x, y - .3, z, .19, .115, H + .3, K.柱の角 + (軽 ? 1 : 0), 灰); B.直方([x, y + H - .45, z], X, Y, Z, 1.9, .09, .09, 鉄, 軽 ? 55 : 63); const 点 = [-.85, .1, .85].map(d => [x + X[0] * d, y + H - .45, z + X[2] * d]);
        for (const p of 点) { if (!軽) B.柱(p[0], p[1] + .04, p[2], .06, .05, .2, 4, 碍, false); p[1] += .24; }
        if (変) { const q = [x + X[0] * .48, y + H - 2.7, z + X[2] * .48]; B.柱(...q, .3, .3, 1.0, 軽 ? 6 : 8, 変色); B.直方([x, y + H - 2.75, z], X, Y, Z, 1.5, .1, .1, 鉄); }
        const 下 = [[x + X[0] * .16, y + 6.1, z + X[2] * .16]]; if (l.通信 > 1) 下.push([x - X[0] * .16, y + 6.9, z - X[2] * .16]); return { 点, 下 }; });
      for (let i = 1; i < 端.length; i++) { const 結ぶ = (p, q, w, た) => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]); if (L > 60) return; const s = 軽 ? 4 : 7; for (let k = 0; k < s; k++) for (const t of [k / s, (k + 1) / s]) { 線.push(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 4 * た * L * t * (1 - t), p[2] + (q[2] - p[2]) * t); 太.push(w); } }; for (let k = 0; k < l.線数; k++) 結ぶ(端[i - 1].点[k], 端[i].点[k], .016, .011); 端[i].下.forEach((q, k) => 結ぶ(端[i - 1].下[k], q, .03, .014)); } }
    const g = B.形(THREE); 捨て.push(g); 柱物 = new THREE.Mesh(g, 固材); 柱物.name = '電柱'; 群.add(柱物); g.computeBoundingSphere();
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(線, 3)); w.setAttribute('aW', new THREE.Float32BufferAttribute(太, 1)); 捨て.push(w);
    // 電線は1画素の線。実際の太さが1画素より細い分だけ薄くする
    const m = new THREE.LineBasicMaterial({ color: '#1d1f20', transparent: true, depthWrite: false }); 捨て.push(m); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'attribute float aW; uniform vec3 uCam; uniform float uPx; varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float d=distance(uCam,position); vA=min(1.,aW/(d*uPx))*(1.-smoothstep(260.,420.,d)); }'); s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a*=vA; if(vA<.02) discard;'); }; m.customProgramCacheKey = () => '沿道の電線'; 電線 = new THREE.LineSegments(w, m); 電線.name = '電線'; 電線.renderOrder = 2; 群.add(電線);
  }
  // ===== 駐輪場
  const 輪 = opts.駐輪場 !== false && データ.駐輪場 ? 駐輪場を作る(THREE, データ.駐輪場, { 箱, K, 軽, 高, col, 絵, 抜き, 夜の灯, U, 捨て, 固材, 群, opts, 平 }) : null;

  const 位 = new THREE.Vector3();
  /** 毎コマ1回、本番のカメラで呼ぶ。camera の位置は部品の座標（つなぎ役の 部品カメラ）。秒は通算 */
  function update(camera, 秒 = 0, 画面の高さ = 0) {
    位.setFromMatrixPosition(camera.matrixWorld); U.uCam.value.copy(位); U.uTime.value = 秒 % 3600; const e = camera.projectionMatrix.elements[5]; U.uPx.value = 2 / (e * (画面の高さ || 900));
    if (草 && 見せる.草) { 今向.set(0, 0, -1).transformDirection(camera.matrixWorld); if (前位.distanceToSquared(位) > 9 || 前向.dot(今向) < .996 || Math.abs(前角 - e) > .02) { 前位.copy(位); 前向.copy(今向); 前角 = e; 並べ直す(camera, 位); } }
    if (柱物) { const b = 柱物.geometry.boundingSphere, d = 位.distanceTo(b.center) - b.radius; 柱物.visible = 見せる.電柱 && d < K.電柱の距離; 電線.visible = 見せる.電柱 && d < 420; }
    if (輪) { const d = 位.distanceTo(輪.中心); 輪.固.visible = 見せる.駐輪場 && d < 900; 輪.車.visible = 見せる.駐輪場 && d < K.自転車の距離; }
  }
  const 見せる = { 草: true, 電柱: true, 駐輪場: true };
  return { group: 群, 群, update, 見せる(名, b) { 見せる[名] = b; if (名 === '草' && 草) { 草.visible = b && 状.数 > 0; if (b) 前位.x = 1e9; } }, setNight(n) { U.uNight.value = n; }, uniforms: U, 設定: K, 自転車: 輪, get 株の数() { return 状.数; }, 数: { 株: 株.数, 電柱: データ.電線.reduce((s, l) => s + l.柱.length, 0) },
    dispose() { 群.removeFromParent(); for (const x of 捨て) x.dispose(); } };
}

// ===== 駐輪場。横 u（北東へ、0 = 駐車場側の黒い柵）、奥 v（北西へ、0 = 入口側の白線の端）の升で組む
function 駐輪場を作る(THREE, D, X) {
  const { 箱, K, 軽, 高, col, 絵, 抜き, 夜の灯, U, 捨て, 固材, 群, opts, 平 } = X, o = typeof opts.駐輪場 === 'object' ? opts.駐輪場 : {}, 舗装 = o.舗装 ?? !平, 床 = 舗装 ? .05 : .012, W = D.幅, L = D.長さ;
  const 所 = (u, v) => [D.原点[0] + D.横[0] * u + D.奥[0] * v, D.原点[1] + D.横[1] * u + D.奥[1] * v], y地 = v => Math.max(...[0, W / 2, W].map(u => 高(...所(u, v), D.高さ)));
  let 傾 = 0, y0 = o.高さ; if (y0 == null) { const a = y地(8), b = y地(L); 傾 = (b - a) / (L - 8); y0 = a - 傾 * 8; let 上 = 0; for (let v = 8; v < L; v += 9) 上 = Math.max(上, y地(v) - y0 - 傾 * v); y0 += 上; }
  const H = [D.横[0], 0, -D.横[1]], Oく = [D.奥[0], 0, -D.奥[1]], Y = [0, 1, 0], P = (u, v, h = 0) => { const [e, n] = 所(u, v); return [e, y0 + 傾 * v + h, -n]; };
  const B = new 箱(), 板 = (u0, u1, v0, v1, h, c) => B.面([P(u0, v0, h), P(u1, v0, h), P(u1, v1, h), P(u0, v1, h)], Y, c), 白 = col('#d6d6d0'), 銀 = col('#b9bdbf'); B.m = .22;
  if (舗装) { const 黒 = col('#5b5a59'); 板(-.28, W, -.6, L, .05, 黒); // 入口側は道へ下る
    const 坂 = [...Array(軽 ? 8 : 11)].map((_, i, a) => { const v = -.6 - 14.8 * i / (a.length - 1); return [v, i ? Math.max(...[-.8, 0, .8].flatMap(d => [0, .2, .4, .6, .8, 1].map(t => 高(...所(-.28 + (W + .28) * t, v + d), D.高さ)))) + .07 : y0 + 傾 * v + .05]; }), q = (u, v, y) => { const [e, n] = 所(u, v); return [e, y, -n]; }; for (let i = 1; i < 坂.length; i++) { const [a, ya] = 坂[i - 1], [b, yb] = 坂[i]; B.面([q(-.28, b, yb), q(W, b, yb), q(W, a, ya), q(-.28, a, ya)], Y, 黒); }
    for (const [列, v0, v1, n] of D.白線) { for (const u of 列) 板(u - .06, u + .06, v0, v1, .066, 白); for (let i = 0; i <= n; i++) { const v = v0 + (v1 - v0) * i / n; 板(列[0], 列[列.length - 1], v - .06, v + .06, .066, 白); } } }
  // 奥の柵ぎわの、サドルを掛ける銀色の台（三角の脚と横棒）
  for (let v = D.台[0]; v < D.台[1]; v += 2.1) { const u0 = D.台[2]; for (const e of [0, 1.85]) for (const s of [-1, 1]) { const a = P(u0 + s * .5, v + e, 床), b = P(u0, v + e, 1.18), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), Z = d.map(k => k / l), X2 = Oく, N = [Z[2] * X2[1] - Z[1] * X2[2], Z[0] * X2[2] - Z[2] * X2[0], Z[1] * X2[0] - Z[0] * X2[1]]; B.直方([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], X2, Z, N, .04, l, .05, 銀, 軽 ? 48 : 51); } B.直方(P(u0, v + .92, 1.2), Oく, Y, H, 2.0, .045, .045, 銀, 軽 ? 52 : 60); }
  // 赤白の三角コーン（2025年5月の写真で入口側に6本）
  for (const [u, v] of [[9.6, 1.2], [9.65, 2.7], [9.6, 4.4], [11.6, .8], [11.7, 2.3], [11.4, 5.2]]) { const p = P(u, v, 床); B.直方([p[0], p[1] + .02, p[2]], H, Y, Oく.map(k => -k), .38, .04, .38, col('#c8402a'), 55); let r = .15, h = p[1] + .04; for (let i = 0; i < 4; i++) { const r1 = r - .031, c = col(i % 2 ? '#dedbd2' : '#d2452c'); B.柱(p[0], h, p[2], r, r1, .165, 5, c, i === 3); r = r1; h += .165; } }
  const g = B.形(THREE); 捨て.push(g); const 固 = new THREE.Mesh(g, 固材); 固.name = '駐輪場の舗装と設備'; 群.add(固);
  // 自転車: 横顔の板1枚と、ハンドル・サドル・かごの箱
  const C = new 箱(), 黒 = [.03, .03, .032], I = [1, 0, 0], K3 = [0, 0, 1]; C.m = 0; C.面([[-.9, -.042, 0], [.9, -.042, 0], [.9, 1.158, 0], [-.9, 1.158, 0]], K3, [1, 1, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]); C.m = 1; C.直方([.35, 1.02, 0], I, Y, K3, .05, .035, .54, 黒, 軽 ? 7 : 55); C.直方([-.28, .94, 0], I, Y, K3, .24, .06, .15, 黒, 55); C.m = 2; C.直方([.61, .86, 0], I, Y, K3, .25, .2, .31, [.022, .022, .024], 軽 ? 55 : 63);
  const cg = C.形(THREE), n = D.車.length, 塗 = ['#1b1c1e', '#25272b', '#c9cccd', '#dedfda', '#27405f', '#8f2a26', '#3f4a3a', '#6d7174', '#8fb0c4'].map(col), T = new Float32Array(n * 4); 捨て.push(cg);
  const m = new THREE.MeshLambertMaterial({ map: 絵, alphaTest: .42, side: THREE.DoubleSide, vertexColors: true }); 捨て.push(m);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'attribute float aLamp; attribute vec4 iT; varying float vLamp,vS; varying vec3 vP;\n' + s.vertexShader.replace('#include <uv_vertex>', 'vMapUv=vec2((2.+iT.w+uv.x)/4.,uv.y*.488); vS=aLamp; vP=iT.rgb; vLamp=.25;').replace('#include <begin_vertex>', 'vec3 transformed=position; if(aLamp>1.5&&iT.w>.5) transformed=vec3(.35,1.,0.);'); s.fragmentShader = 'uniform vec2 uTex; uniform float uNight; uniform vec3 uLampC; varying float vLamp,vS; varying vec3 vP;\n' + s.fragmentShader.replace('#include <map_fragment>', 抜き + ' if(vS<.5){ diffuseColor.rgb=mix(vec3(.55)*tx.r*tx.r,vP*(.35+.8*tx.r),smoothstep(.7,.95,tx.g)); } else diffuseColor.a=1.;').replace('#include <color_fragment>', 'if(vS>.5) diffuseColor.rgb=vColor.rgb;').replace('#include <emissivemap_fragment>', 夜の灯); }; m.customProgramCacheKey = () => '沿道の自転車';
  const 車 = new THREE.InstancedMesh(cg, m, n), M = new THREE.Matrix4(), a0 = Math.atan2(D.横[1], D.横[0]); D.車.forEach(([u, v, r, c, 型], i) => { M.makeRotationY(a0 + r); M.setPosition(...P(u, v, 床)); 車.setMatrixAt(i, M); T.set([...塗[c], 型], i * 4); }); cg.setAttribute('iT', new THREE.InstancedBufferAttribute(T, 4)); 車.computeBoundingSphere(); 車.name = '自転車'; 群.add(車); 捨て.push(車);
  return { 固, 車, 中心: new THREE.Vector3(...P(W / 2, L / 2)), 台数: n };
}
