// 夢洲の周りの海を行く船・停泊中の船・浮標。three.js 用。画像の読み込みも通信もしない。
// 座標: リング中心が原点、x=東、y=標高T.P.、z=−北、m（平面直角座標第VI系）。海面は y=0
import { 船型, 船の形, GRAPHIC_AREAS } from './bay-hulls.js';
import { 航路, 浮標表, 桟橋, 門, 対岸の輪郭 } from './bay-routes.js';
export { 船型, GRAPHIC_AREAS, 航路, 浮標表, 桟橋, 門 };

/* ---------- 動き: 段の並びを、時刻つきの点の列に直す ---------- */
const 角 = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
export function 行程(T, 段) { // 点=[秒, 東, 北, 向き(ラジアン、東から反時計回り), 速さ]
  const o = []; let t = 0, h = null; const 押す = (e, n, a, v) => { h = h === null ? a : h + 角(h, a); o.push([t, e, n, h, v]); };
  for (const s of 段) {
    if (s.待 !== undefined) { const q = o.at(-1); if (q) { q[4] = 0; t += s.待; o.push([t, q[1], q[2], q[3], 0]); } continue; }
    if (s.回 !== undefined) { const q = o.at(-1), k = 8, d = 角(q[3], s.回), 秒 = s.秒 ?? Math.abs(d) * 22; for (let i = 1; i <= k; i++) { t += 秒 / k; const u = i / k; h = q[3] + d * u * u * (3 - 2 * u); o.push([t, q[1], q[2], h, .3]); } continue; }
    const 点 = s.線.map(([e, n]) => new T.Vector3(e, 0, n)), c = new T.CatmullRomCurve3(点, false, 'centripetal'), P = c.getPoints(s.線.length * 24), S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + P[i].distanceTo(P[i - 1]));
    const L = S.at(-1), V = d => { let v = s.速; if (s.着く) v = Math.min(v, .45 + Math.sqrt(2 * .035 * Math.max(0, L - d))); if (s.出る) v = Math.min(v, .5 + Math.sqrt(2 * .05 * d)); for (const [a, b, w] of s.徐行 || []) if (d / L > a && d / L < b) v = Math.min(v, w); return v; };
    const 前向 = h; let 前 = 0; for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let g = Math.atan2(b.z - a.z, b.x - a.x); if (s.退) g += Math.PI; if (h !== null && 前向 !== null && S[i] < 30) { const u = S[i] / 30; g = 前向 + 角(前向, g) * u * u * (3 - 2 * u); } const v = V(S[i]); if (i) t += (S[i] - S[i - 1]) / ((v + 前) / 2); 前 = v; if (i || !o.length || s.継ぐ === false) 押す(P[i].x, P[i].z, g, v * (s.退 ? -1 : 1)); }
  }
  return { 点: o, 長さ: t };
}
export function 位置(行, t, 出 = {}) {
  const p = 行.点; if (t < p[0][0] || t > p.at(-1)[0]) return null; let a = 0, b = p.length - 1; while (b - a > 1) { const m = (a + b) >> 1; p[m][0] <= t ? a = m : b = m; }
  const A = p[a], B = p[b], u = B[0] > A[0] ? (t - A[0]) / (B[0] - A[0]) : 0; 出.e = A[1] + (B[1] - A[1]) * u; 出.n = A[2] + (B[2] - A[2]) * u; 出.h = A[3] + (B[3] - A[3]) * u; 出.v = A[4] + (B[4] - A[4]) * u; return 出;
}

export const 周期 = 3600;

/* ---------- 共通の計算式 ---------- */
const 光の式 = `uniform vec3 fSun,fSunE,fSkyE,fGnd,fZen,fHor; uniform float fNight,fTime,fHaze;`;
const 霞の式 = `vec3 kasumi(vec3 c,vec3 p){ float D=length(p-cameraPosition); return mix(c,fHor*vec3(.8,.92,1.),1.-exp(-D*fHaze)); }`;
const 仕上げ = 表示 => 表示 ? `gl_FragColor.rgb=pow(clamp(gl_FragColor.rgb,0.,1.),vec3(1./2.2));` : `#include <tonemapping_fragment>
#include <colorspace_fragment>`;

function 船の材質(T, U, o) {
  return new T.ShaderMaterial({ name: '船', uniforms: U, vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 aCol; attribute vec2 aUv; attribute vec4 aK;
varying vec3 vW,vN,vC; varying vec2 vU; varying float vY; flat varying vec4 vK; flat varying vec3 vI;
void main(){
mat4 m=modelMatrix*instanceMatrix; vI=instanceColor;
vec4 w=m*vec4(position,1.); vW=w.xyz; vN=mat3(m)*normal; vC=aCol*aCol; vU=aUv; vK=aK; vY=position.y; gl_Position=projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
${光の式}
${o.霞 ? o.霞.glsl : ''}
${霞の式}
varying vec3 vW,vN,vC; varying vec2 vU; varying float vY; flat varying vec4 vK; flat varying vec3 vI;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float I(float t,float p,float w){ return floor(t)*w+min(fract(t)*p,w); }
float bar(float x,float p,float w,float f){ f=max(f,1e-4); return clamp((I((x+.5*f)/p,p,w)-I((x-.5*f)/p,p,w))/f,0.,1.); } // 間隔pごとに幅wの帯。画素の幅でならす
vec3 hako(float h){ return h<.27?vec3(.27,.045,.035):h<.46?vec3(.03,.11,.27):h<.60?vec3(.02,.17,.09):h<.74?vec3(.52,.52,.5):h<.86?vec3(.27,.28,.29):h<.94?vec3(.09,.30,.42):vec3(.46,.14,.03); }
void main(){
#include <logdepthbuf_fragment>
 if(vI.x<.995){ float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(g>vI.x) discard; }
 vec3 N=normalize(vN),V=cameraPosition-vW; float D=length(V); V/=D; vec3 c=vC,E=vec3(0.); float k=vK.x,gl=0.; vec2 fw=fwidth(vU);
 if(k>.5&&k<1.5){ // 窓: 間隔 vK.y、枠 vK.z。夜は一部だけ灯る
  float g=bar(vU.x+vK.y-vK.z*.5,vK.y,vK.y-vK.z,fw.x); vec2 id=vec2(floor(vU.x/vK.y),floor(vI.y*97.)+vK.y); float on=mix(step(h1(id),vK.w),vK.w,smoothstep(.4,1.2,fw.x/vK.y));${String.fromCharCode(32)}
  c=mix(vec3(.55),vC,g); gl=g; E=g*fNight*on*vec3(1.,.78,.48)*(.55+.5*h1(id+3.))*(.75+.5*clamp(vU.y,0.,1.)); }
 else if(k>1.5&&k<2.5){ float a=max(bar(vU.x,vK.y,vK.z,fw.x),max(bar(vU.y+.02,vK.w*.333,.045,fw.y),step(vK.w-.06,vU.y)*.95)); if(a<.42) discard; }
 else if(k>2.5&&k<3.5){ // コンテナ: 1本ずつ色を変える
  bool top=vK.z>5.; vec2 cell=top?vec2(vK.y,2.44):vec2(abs(N.x)>.0&&abs(dot(N,vN))>0.&&vK.y<0.?2.44:vK.y,2.6); vec2 id=floor(vU/cell+1e-3); float far=smoothstep(.35,1.1,max(fw.x/cell.x,fw.y/cell.y));
  float h=h1(id*vec2(.71,.37)+vK.w*.137+(top?5.:0.)); vec3 q=hako(h); c=mix(q*(.82+.3*h1(id+9.)),vec3(.17,.15,.15),far);
  float gap=1.-(1.-bar(vU.x,cell.x,.12,fw.x))*(1.-bar(vU.y,cell.y,.09,fw.y)); c*=1.-.75*gap; float wv=fw.x/.28; if(wv<.6&&!top){ N=normalize(N+.22*(1.-wv/.6)*sin(vU.x*22.44)*normalize(cross(N,vec3(0.,1.,0.))+1e-4)); } }
 else if(k>3.5&&k<4.5){ c=mix(vec3(.02,.022,.026),vC,bar(vU.y,vK.y,vK.z,fw.y)); }
 else if(k>4.5&&k<5.5){ E=vC*fNight; }
 float nl=max(dot(N,fSun),0.); if(k>5.5) nl=max(nl,.75*max(dot(-N,fSun),0.));
 vec3 A=mix(fGnd,fSkyE,.5+.5*N.y); vec3 col=c*(fSunE*nl+A);
 col*=mix(.62,1.,smoothstep(.0,.35,vY)); // 水ぎわは濡れて暗い
 vec3 R=reflect(-V,N); vec3 sky=mix(fHor,fZen,1.-exp(-(abs(R.y)+.05)*3.7)); if(R.y<0.) sky=mix(fHor*.6,fGnd,.5);
 float F=.04+.96*pow(1.-max(dot(N,V),0.),5.); if(gl>0.){ col=mix(col,vC*A+sky*(F+.05),gl); col+=gl*fSunE*pow(max(dot(R,fSun),0.),180.)*4.; } else if(k<.5) col+=sky*F*.16+fSunE*pow(max(dot(R,fSun),0.),40.)*.10*step(.1,dot(c,vec3(.33)));
 col+=E+c*fNight*(vec3(.030,.026,.020)+vI.z*vec3(.26,.23,.17)*(.35+.65*max(N.y,0.)+.4*abs(N.x)));
 ${o.霞 ? 'col=dlHaze(col,cameraPosition,vW);' : 'col=kasumi(col,vW);'}
 gl_FragColor=vec4(col,1.);
 ${仕上げ(o.表示)}
}` });
}

function 航跡の材質(T, U, o) {
  return new T.ShaderMaterial({ name: '航跡', uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec4 aW; attribute float aH; varying vec4 vA; varying float vH; varying vec3 vW;
void main(){ vA=aW; vH=aH; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
${光の式}
${o.霞 ? o.霞.glsl : ''}
${霞の式}
varying vec4 vA; varying float vH; varying vec3 vW; // vA: 船尾からの距離, 横, 強さ, 濃さ
float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+1.),f.x),f.y); }
void main(){
#include <logdepthbuf_fragment>
 float d=vA.x,s=abs(vA.y),F=vA.z,fw=max(fwidth(vW.x),fwidth(vW.z)); vec2 p=mod(vW.xz,1000.);
 float n=mix(vn(p*.45),.5,smoothstep(.6,2.2,fw*.45))*.55+mix(vn(p*1.6+7.),.5,smoothstep(.6,2.,fw*1.6))*.45, f=0.,ad=0.;
 if(d>0.){ float wc=vH*.72+d*.014; f=exp(-s*s/(wc*wc))*exp(-d/(35.+190.*F))*1.25; float a=vH*.95+d*.052,b=.8+d*.0065; f+=exp(-(s-a)*(s-a)/(b*b))*exp(-d/420.)*.62*smoothstep(0.,25.,d+8.); f+=.25*exp(-pow((s-a*.55)/(1.4+d*.012),2.))*exp(-d/260.); ad=.10*exp(-s*s/(wc*wc*2.))*exp(-d/500.); }
 else { float u=smoothstep(-3.,-2.45,d),h=vH*mix(.25,1.,u); f=exp(-pow((s-h*1.02)/(.7+vH*.05),2.))*.7*smoothstep(-3.,-2.8,d); ad=.5*(1.-smoothstep(h*.92,h*1.3+1.,s))*smoothstep(-2.98,-2.6,d); }
 f*=min(F*1.15,1.); float af=smoothstep(.16,.78,f+(n-.5)*.62*smoothstep(0.,.15,f))*vA.w*min(1.,F*2.5); ad*=vA.w;
 vec3 c=vec3(.80,.85,.86)*(fSunE*max(fSun.y,0.)*.9+fSkyE)+fNight*vec3(.012,.014,.016); ${o.霞 ? 'c=dlHaze(c,cameraPosition,vW);' : 'c=kasumi(c,vW);'}
 gl_FragColor=vec4(c,1.);
 ${仕上げ(o.表示)}
 gl_FragColor=vec4(gl_FragColor.rgb*af,1.-(1.-af)*(1.-ad));
}` });
}

function 灯りの材質(T, U, o) {
  return new T.ShaderMaterial({ name: '船の灯り', uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 aC; attribute vec4 aL; attribute vec2 aD; uniform float fPx,fSeaY; varying vec3 vC; varying float vG,vB; // aL: 大きさ, 種, 海の映り, 海面からの高さ
void main(){ vec4 w=modelMatrix*vec4(position,1.); vec3 r=cameraPosition-w.xyz; float D=length(r); vec2 q=normalize(r.xz+1e-4); float a=dot(aD,q),b=dot(vec2(-aD.y,aD.x),q),s=1.; const float K=-.38268;
 if(aL.y>.5&&aL.y<1.5) s=smoothstep(K-.03,K+.03,a); else if(aL.y>1.5&&aL.y<2.5) s=smoothstep(K-.03,K+.03,a)*smoothstep(-.06,-.01,b); else if(aL.y>2.5&&aL.y<3.5) s=smoothstep(K-.03,K+.03,a)*smoothstep(-.06,-.01,-b); else if(aL.y>3.5&&aL.y<4.5) s=1.-smoothstep(K-.03,K+.03,a);
 vG=aL.z; if(vG>.5){ float H=max(cameraPosition.y-fSeaY,.5),h=max(aL.w,.3),t=H/(H+h); vec3 m=vec3(w.x,fSeaY-h,w.z); w.xyz=mix(cameraPosition,m,t*.9995); }
 else w.xyz+=r/D*min(.8,D*.02); vec4 v=viewMatrix*w; float px=aL.x*fPx/max(-v.z,1.),g=vG>.5?3.2:1.; vB=min(1.,px/2.6); vB=max(vB*vB,.85)*s*exp(-D*5e-5)*(vG>.5?.34*smoothstep(9000.,1500.,D):1.); vC=aC; gl_PointSize=clamp(px*g,vG>.5?7.:3.,vG>.5?110.:64.); gl_Position=projectionMatrix*v; if(s<.01||dot(aC,vec3(1.))<.002) gl_Position=vec4(2.,2.,2.,1.);
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
uniform float fLamp,fTime; varying vec3 vC; varying float vG,vB;
void main(){
#include <logdepthbuf_fragment>
 vec2 p=(gl_PointCoord-.5)*2.; float a; if(vG>.5){ float y=p.y; a=exp(-pow(p.x*(5.5+3.*sin(y*21.+fTime*2.3)),2.))*exp(-y*y*3.2)*(.55+.45*sin(y*34.-fTime*3.1+gl_FragCoord.y*.35)); } else { float d=length(p); a=pow(max(1.-d,0.),2.6)+.95*smoothstep(.26,.06,d); }
 gl_FragColor=vec4(vC*a*vB*fLamp,1.);
 ${o.表示 ? '' : '#include <colorspace_fragment>'}
}` });
}

/* ---------- 本体 ---------- */
export function createShips(THREE, opt = {}) {
  const T = THREE, o = { 軽量: false, 運航: '見せる', 接岸のコンテナ船: true, 遠い船: true, 旅客船: true, 作業船: true, 浮標: true, 表示: false, 霞: null, 海面: 0, 陸で隠す: false, 予算: 0, 除く: [], ...opt }; const 予算 = o.予算 || (o.軽量 ? 9000 : 22000);
  const group = new T.Group(); group.name = '船と浮標'; group.position.y = o.海面;
  const U = { fSun: { value: new T.Vector3(.4, .7, .5).normalize() }, fSunE: { value: new T.Color(1.05, 1, .9) }, fSkyE: { value: new T.Color(.42, .5, .62) }, fGnd: { value: new T.Color(.06, .1, .12) }, fZen: { value: new T.Color(.1, .25, .6) }, fHor: { value: new T.Color(.62, .74, .86) }, fNight: { value: 0 }, fLamp: { value: 0 }, fTime: { value: 0 }, fHaze: { value: o.霞の濃さ ?? 3e-5 }, fPx: { value: 800 }, fSeaY: { value: o.海面 }, ...(o.霞?.uniforms || {}) };

  // 船の一覧
  const 種類 = { 旅客: o.旅客船, 停泊: o.接岸のコンテナ船, 遠: o.遠い船, 作業: o.作業船, 帆: o.作業船 }, 船 = 航路.filter(s => (種類[s.類] ?? true) && !o.除く.includes(s.名) && !(o.軽量 && s.軽量では除く)).map((s, i) => ({ ...s, 番: i, 型情: 船型[s.型], 状: { e: 0, n: 0, h: 0, v: 0 }, 見: false, 薄: 0, 段階: -1, 行: s.段 ? 行程(T, s.段) : s.入 ? 行程(T, [...s.入, { 待: s.係留 }, ...s.出]) : null }));
  for (const s of 船) { if (s.入) s.入秒 = 行程(T, s.入).長さ; if (s.行) { if (s.閉) { const k = s.閉 / s.行.長さ; s.行.点.forEach(p => { p[0] *= k; p[4] /= k; }); s.行.長さ = s.閉; } s.周 = s.閉 || 周期; } // 全部の船が同じ1時間で一巡する。船どうしが当たらない並びを検査してある
    if (s.従) s.主 = 船.find(q => q.名 === s.従); }
  const 浮 = o.浮標 ? 浮標表.map((b, i) => ({ ...b, 番: 船.length + i, 型: '浮標' + b.色, 型情: 船型['浮標' + b.色], 状: { e: b.位[0], n: b.位[1], h: 0, v: 0 }, 見: true, 薄: 1, 段階: -1 })) : [], 全 = [...船.filter(s => !s.従 || s.主), ...浮]; 全.forEach((s, i) => s.番 = i);

  // 形: 種類ごとに3段階（近・中・遠）。全部を1つの描画にまとめる
  const 使 = [...new Set(全.map(s => s.型))], 形表 = {}; let nv = 0, ni = 0; for (const k of 使) 形表[k] = [0, 1, 2].map(d => { const m = 船の形(T, k, o.軽量 && d === 2 ? 1 : d), g = m.出す(); nv += g.attributes.position.count; ni += g.index.count; return { g, 三角: g.index.count / 3 }; });
  const 船材 = 船の材質(T, U, o), 束 = fleet(T,全,船材); 束.name = '船体'; 束.frustumCulled = false; 束.sortObjects = false; 束.perObjectFrustumCulled = true; 束.userData.distant = true;
  for (const k of 使) for (const f of 形表[k]) { f.id = 束.addGeometry(f.g,k); f.g = null; } const 色 = new T.Color(); for (const s of 全) { s.id = 束.addInstance(形表[s.型][0].id); 束.setColorAt(s.id, 色.setRGB(1, (s.番 * .377 + .13) % 1, s.係留中 ? 1 : 0)); } group.add(束);

  // 航跡と船べりの影: 1つの帯の集まり
  const 帯船 = 全.filter(s => !s.型情.浮), 行数 = o.軽量 ? 10 : 14, 前行 = 3, V = 帯船.length * 行数 * 3, 帯g = new T.BufferGeometry(), Pw = new Float32Array(V * 3), Aw = new Float32Array(V * 4), Hw = new Float32Array(V), ix = [];
  帯船.forEach((s, i) => { for (let r = 0; r < 行数 - 1; r++) for (let c = 0; c < 2; c++) { const a = (i * 行数 + r) * 3 + c, b = a + 3; ix.push(a, a + 1, b + 1, a, b + 1, b); } for (let r = 0; r < 行数 * 3; r++) Hw[(i * 行数) * 3 + r] = s.型情.幅 / 2; });
  帯g.setAttribute('position', new T.BufferAttribute(Pw, 3).setUsage(T.DynamicDrawUsage)); 帯g.setAttribute('aW', new T.BufferAttribute(Aw, 4).setUsage(T.DynamicDrawUsage)); 帯g.setAttribute('aH', new T.BufferAttribute(Hw, 1)); 帯g.setIndex(ix);
  const 帯材 = 航跡の材質(T, U, o), 帯 = new T.Mesh(帯g, 帯材); 帯材.side = T.DoubleSide; 帯.name = '航跡'; 帯.frustumCulled = false; 帯.renderOrder = o.航跡の順 ?? 2; group.add(帯);

  // 灯り: 1つの点の集まり。半分は海の映り
  const 灯種 = { 両: 0, 檣: 1, 右: 2, 左: 3, 尾: 4, 作: 0 }, 灯色 = { 両: [1, .95, .82], 檣: [1, .95, .82], 右: [.02, 1, .28], 左: [1, .04, .02], 尾: [1, .93, .8], 作: [1, .74, .40] }, 灯 = [];
  for (const s of 全) { if (s.型情.浮) { 灯.push({ s, p: [0, 3.95, 0], 種: 0, 色: s.色 === '左' ? [.02, 1, .28] : s.色 === '右' ? [1, .04, .02] : s.色 === '西' ? [1, .95, .85] : [1, .72, .08], 大: 1.5, 明滅: s.灯 }); continue; } const k = s.型情, 大 = Math.min(2.4, 1 + k.長 / 120); if (s.投錨) for (const p of k.投錨 || []) 灯.push({ s, p, 種: 0, 色: 灯色.両, 大: 大 * 1.1 }); else if (!s.係留中) for (const [n, ...p] of k.灯) 灯.push({ s, p, 種: 灯種[n], 色: 灯色[n], 大, 航: true }); for (const p of k.作業) 灯.push({ s, p, 種: 0, 色: 灯色.作, 大: 大 * 1.25, 明: s.投錨 || s.係留中 || k.長 > 150 && !k.灯 ? 1 : .7 }); }
  const n = 灯.length, 点g = new T.BufferGeometry(), Pp = new Float32Array(n * 6), Pc = new Float32Array(n * 6), Pl = new Float32Array(n * 8), Pd = new Float32Array(n * 4), 動 = (a, k) => new T.BufferAttribute(a, k).setUsage(T.DynamicDrawUsage); 灯.forEach((l, i) => { for (const g of [0, 1]) Pl.set([l.大, l.種, g, l.p[1]], (i + g * n) * 4); });
  点g.setAttribute('position', 動(Pp, 3)); 点g.setAttribute('aC', 動(Pc, 3)); 点g.setAttribute('aL', new T.BufferAttribute(Pl, 4)); 点g.setAttribute('aD', 動(Pd, 2)); const 点材 = 灯りの材質(T, U, o), 点 = new T.Points(点g, 点材); 点.name = '船の灯り'; 点.frustumCulled = false; 点.renderOrder = o.灯りの順 ?? 7; 点.visible = false; group.add(点);

  let 経過 = 0, 時 = null, 三角数 = 0; const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), 位 = new T.Vector3(), 一 = new T.Vector3(1, 1, 1), 目 = new T.Vector3(), 仮 = {}, 逆 = new T.Matrix4(), 前時 = { h: null };
  const 営業 = () => 時 === null || 時 >= 8.6 && 時 < 21.2;
  // 船ごとの時計。null なら居ない
  function 船時計(s, 遅 = 0) {
    if (s.主) return 船時計(s.主, 遅);
    if (o.運航 === '時刻表' && s.類 === '旅客') { if (時 === null) return null; const t = (時 * 3600 + 経過 - 遅), A = s.入秒, B = s.係留; for (const a of s.便着 || []) { const q = t - a * 3600 + A; if (q >= 0 && q <= A + B) return q; } for (const b of s.便発 || []) { const q = t - b * 3600; if (q >= -600 && q <= s.行.長さ - A - B) return A + B + Math.min(q, 1e9) * (q < 0 ? 0 : 1); } return null; }
    if (!s.周) return 0; const q = (((経過 - 遅 + (s.初め ?? 0) * s.周) % s.周) + s.周) % s.周; if (遅 && q > ((((経過 + (s.初め ?? 0) * s.周) % s.周) + s.周) % s.周)) return null; return q <= s.行.長さ ? q : null;
  }
  function 姿(s, 遅, 出) { const t = 船時計(s, 遅); if (t === null) return null; if (s.主) { if (!位置(s.主.行, t, 出)) return null; const c = Math.cos(出.h), n = Math.sin(出.h); 出.e += c * s.差[0] + n * s.差[1]; 出.n += n * s.差[0] - c * s.差[1]; 出.h += s.差[2] || 0; return 出; } if (!s.行) { 出.e = s.位[0]; 出.n = s.位[1]; 出.h = (90 - (s.方位 ?? 90)) * Math.PI / 180; 出.v = 0; return 出; } return 位置(s.行, t, 出); }
  const 端の薄さ = (s, t) => { if (!s.周 && !s.主 || s.閉) return 1; const r = (s.主 || s).行, f = s.端 ?? 12; return Math.min(1, Math.max(0, Math.min(t, r.長さ - t) / f)); };

  // 対岸を先に描いて奥行きを消す組み込み方では、対岸の裏の船が手前に出てしまう。視線が陸を横切り、陸の木や建物より低い所を通る船を消す
  const 陸 = o.陸で隠す ? 対岸の輪郭.map((p, i) => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return { p, 高: [4, 15, 20, 15, 25][i] ?? 15, 箱: [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)] }; }) : [];
  function 見通し(ax, ay, 目高, bx, by, 船高) { let k = 1; for (const l of 陸) { const [x0, x1, y0, y1] = l.箱; if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(ay, by) < y0 || Math.min(ay, by) > y1) continue; const p = l.p, dx = bx - ax, dy = by - ay; let t = -1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ex = p[i][0] - p[j][0], ey = p[i][1] - p[j][1], w = dx * ey - dy * ex; if (Math.abs(w) < 1e-9) continue; const cx = p[j][0] - ax, cy = p[j][1] - ay, u = (cx * ey - cy * ex) / w, v = (cx * dy - cy * dx) / w; if (u > 0 && u < 1 && v >= 0 && v <= 1 && u > t) t = u; } if (t > 0) { const h = 目高 * (1 - t) + 船高 * t; k = Math.min(k, Math.max(0, Math.min(1, (h - l.高) / 6))); } } return k; }

  function update(dt, camera, 画面高 = 800) {
    経過 += Math.min(dt || 0, 1); U.fTime.value = 経過 % 1000; group.updateWorldMatrix(true, false); U.fSeaY.value = group.matrixWorld.elements[13]; 逆.copy(group.matrixWorld).invert(); camera.updateMatrixWorld(); 目.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(逆); const px = 画面高 / (2 * Math.tan(camera.fov * Math.PI / 360)); U.fPx.value = px; const 夜 = U.fNight.value; 点.visible = U.fLamp.value > .01;
    // 1. 位置と段階
    三角数 = 0; const 候 = []; for (const s of 全) { if (s.型情.浮) { s.距 = Math.hypot(s.状.e - 目.x, -s.状.n - 目.z, 目.y); s.見 = s.距 < (夜 > .3 ? 9000 : 3500); s.薄 = 1; } else { const t = 船時計(s), p = t === null ? null : 姿(s, 0, s.状); s.見 = !!p && !(s.類 === '旅客' && o.運航 !== '時刻表' && !営業()) && !(s.昼だけ && 夜 > .55) && !(s.時 && 時 !== null && !(時 >= s.時[0] && 時 < s.時[1])); s.薄 = s.見 ? 端の薄さ(s, t) : 0; s.距 = Math.hypot(s.状.e - 目.x, -s.状.n - 目.z, 目.y); }
      const 大 = s.型情.長 / Math.max(s.距 - s.型情.長 * .4, 1) * px, A = o.軽量 ? [320, 60] : [210, 38]; let d = 大 > A[0] ? 2 : 大 > A[1] ? 1 : 0; if (s.段階 >= 0 && d !== s.段階 && 大 > A[0] * .88 && 大 < A[0] * 1.12) d = s.段階; if (s.見 && 大 < 1.2) s.見 = false; s.次 = d; if (s.見 && 陸.length) { s.薄 *= 見通し(目.x, -目.z, 目.y, s.状.e, s.状.n, Math.min(20, 2 + s.型情.長 * .08)); if (s.薄 < .02) s.見 = false; } if (s.見) { 三角数 += 形表[s.型][d].三角; 候.push([大, s]); } }
    if (三角数 > 予算) { 候.sort((a, b) => a[0] - b[0]); for (let 回 = 0; 回 < 2 && 三角数 > 予算; 回++) for (const [, s] of 候) { if (三角数 <= 予算) break; if (s.次 > 0) { 三角数 -= 形表[s.型][s.次].三角; s.次--; 三角数 += 形表[s.型][s.次].三角; } } }
    // 2. 船体
    for (const s of 全) { if (束.getVisibleAt(s.id) !== s.見) 束.setVisibleAt(s.id, s.見); if (!s.見) continue; if (s.次 !== s.段階) { s.段階 = s.次; 束.setGeometryIdAt(s.id, 形表[s.型][s.次].id); } const k = s.型情, w = k.揺, a = s.番 * 1.7, v = Math.abs(s.状.v), 横 = w * (Math.sin(経過 * 1.5 / Math.sqrt(1 + k.長 / 20) + a) + .5 * Math.sin(経過 * 2.3 + a * 2)) * .022 + (k.傾 || 0) * Math.PI / 180 * (.85 + .15 * Math.sin(経過 * .4 + a)), 縦 = w * Math.sin(経過 * 1.1 / Math.sqrt(1 + k.長 / 30) + a * 1.3) * .012 + Math.min(1, v / 11) * Math.min(1, 34 / k.長) * .018, 上 = w * Math.sin(経過 * 1.25 + a) * .07; E.set(横, s.状.h, 縦, 'YZX'); Q.setFromEuler(E); 位.set(s.状.e, 上, -s.状.n); s.行列 = (s.行列 || new T.Matrix4()).compose(位, Q, 一); 束.setMatrixAt(s.id, s.行列); if (s.薄 !== s.前薄) { 束.setColorAt(s.id, 色.setRGB(s.薄, (s.番 * .377 + .13) % 1, s.係留中 ? 1 : 0)); s.前薄 = s.薄; } }
    束.finish();
    // 3. 航跡: 船が過去に居た点をつなぐ
    帯船.forEach((s, i) => { const k = s.型情, B = k.幅 / 2, L = k.長 / 2; let d = 0, pe = 0, pn = 0; for (let r = 0; r < 行数; r++) { const j = (i * 行数 + r) * 3; let e, n, h, F, A = 0, W; if (!s.見) { for (let c = 0; c < 3; c++) Pw.set([0, -50, 0], (j + c) * 3); continue; }
        const v = s.状.v, 強 = Math.min(1, Math.max(0, v) / (k.長 > 60 ? 6.5 : 7.5)); if (r < 前行) { const x = [L * 1.04, 0, -L * .96][r]; h = s.状.h; e = s.状.e + Math.cos(h) * x; n = s.状.n + Math.sin(h) * x; d = r === 2 ? 0 : -1 - (2 - r); F = 強; A = 1; W = B * 1.35 + 1.6; if (r === 0) W *= .55; pe = e; pn = n; }
        else { const u = (r - 前行 + 1) / (行数 - 前行), 遅 = Math.pow(u, 1.7) * (o.軽量 ? 55 : 75), q = 姿(s, 遅, 仮); if (q) { h = q.h; e = q.e - Math.cos(h) * L * .96; n = q.n - Math.sin(h) * L * .96; F = Math.min(1, Math.max(0, q.v) / (k.長 > 60 ? 6.5 : 7.5)); A = 1 - Math.pow(u, 2.2); d += Math.hypot(e - pe, n - pn); pe = e; pn = n; s.末 = [e, n, h]; } else { [e, n, h] = s.末 || [s.状.e, s.状.n, s.状.h]; F = 0; A = 0; } W = B + d * .085 + 3; }
        const nx = -Math.sin(h), ny = Math.cos(h); A *= s.薄; for (let c = 0; c < 3; c++) { const l = (c - 1) * W; Pw.set([e + nx * l, .05, -(n + ny * l)], (j + c) * 3); Aw.set([d, l, F, A], (j + c) * 4); } } }); 帯g.attributes.position.needsUpdate = 帯g.attributes.aW.needsUpdate = true;
    // 4. 灯り
    if (点.visible) { 灯.forEach((l, i) => { const s = l.s; let b = s.見 ? s.薄 * (l.明 ?? 1) : 0; if (l.明滅) { const { 周, 回, 間, 光, ずれ } = l.明滅, t = (経過 + ずれ) % 周; b *= t < 回 * 間 && t % 間 < 光 ? 1 : 0; } 位.set(...l.p); if (s.行列) 位.applyMatrix4(s.行列); const c = Math.cos(s.状.h), z = -Math.sin(s.状.h); for (const g of [0, 1]) { const j = i + g * n; Pp.set([位.x, 位.y, 位.z], j * 3); Pc.set([l.色[0] * b, l.色[1] * b, l.色[2] * b], j * 3); Pd.set([c, z], j * 2); } }); for (const k of ['position', 'aC', 'aD']) 点g.attributes[k].needsUpdate = true; }
    三角数 += 帯船.length * (行数 - 1) * 4;
  }
  return {
    group, uniforms: U, 船, 浮標: 浮,
    get 三角形() { return 三角数; },
    /** 光。色は線形RGB。日 = 太陽光の強さ（白い面に正面から当たった時の明るさ）、空・地 = 上と下から来る光、天頂・水平 = 見える空の色、夜 = 0〜1 */
    setLight({ 夜, 太陽, 日, 空, 地, 天頂, 水平, 灯 } = {}) { if (夜 !== undefined) { U.fNight.value = 夜; U.fLamp.value = 灯 ?? T.MathUtils.smoothstep(夜, .25, .7); } if (太陽) U.fSun.value.copy(太陽).normalize(); for (const [k, c] of [['fSunE', 日], ['fSkyE', 空], ['fGnd', 地], ['fZen', 天頂], ['fHor', 水平]]) if (c) U[k].value.copy(c); },
    /** three.js の平行光と半球光から写す（11-全部を並べる 用） */
    setLights({ sun, hemi, 夜, 天頂, 水平 }) { this.setLight({ 夜, 太陽: sun.position, 日: sun.color.clone().multiplyScalar(sun.intensity / Math.PI), 空: hemi.color.clone().multiplyScalar(hemi.intensity / Math.PI), 地: hemi.groundColor.clone().multiplyScalar(hemi.intensity / Math.PI), 天頂, 水平 }); },
    /** 場面の時刻（0〜24）。旅客船の運航時間帯と時刻表に使う */
    setHour(h) { if (h !== 時) { 時 = h; if (o.運航 === '時刻表') 経過 = 0; } },
    update, 進める(秒) { 経過 += 秒; }, 姿: (名, 遅 = 0) => { const s = 全.find(q => q.名 === 名); return s ? 姿(s, 遅, {}) : null; },
    dispose() { 束.dispose(); 船材.dispose(); 帯g.dispose(); 帯材.dispose(); 点g.dispose(); 点材.dispose(); group.removeFromParent(); },
  };
}

// 行列をテクスチャとして引くBatchedMeshを、船型と詳細度ごとにまとめて描く。
// 同じ形を共有し、配列の先頭から可視分だけ使う。位置と退色を同じ順で更新する。
export function fleet(T,entries,material){
 const group=new T.Group(), models=[], ships=[], sizes=new Map()
 for(const s of entries)sizes.set(s.型,(sizes.get(s.型)||0)+1)
 group.addGeometry=(geo,key)=>{
  const m=new T.InstancedMesh(geo,material,sizes.get(key))
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.count*3),3)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.instanceColor.setUsage(T.DynamicDrawUsage)
  m.count=0;m.visible=false;m.frustumCulled=false;m.name='船体・'+key
  group.add(m)
  return models.push(m)-1
 }
 group.addInstance=index=>ships.push({index,show:false,rgb:new T.Color(),world:new T.Matrix4()})-1
 group.setMatrixAt=(id,m)=>ships[id].world.copy(m)
 group.setColorAt=(id,t)=>ships[id].rgb.copy(t)
 group.getVisibleAt=id=>ships[id].show
 group.setVisibleAt=(id,v)=>{ships[id].show=v}
 group.setGeometryIdAt=(id,i)=>{ships[id].index=i}
 group.finish=()=>{
  for(const m of models){m.visible=false;m.count=0}
  for(const e of ships)if(e.show){
   const m=models[e.index],i=m.count++
   m.setMatrixAt(i,e.world);m.setColorAt(i,e.rgb)
  }
  for(const m of models)if(m.count){
   m.visible=true;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
 group.dispose=()=>{for(const m of models){m.geometry.dispose();m.dispose()}}
 return group
}
