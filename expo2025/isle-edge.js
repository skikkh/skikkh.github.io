import * as T from './lib/three.module.min.js'
import {readModel} from './resources.js'
import {createShips} from './bay-ships.js'
import {createRoadside} from './isle-trees.js'
import {createYumeshimaKonbini} from './isle-shop.js'
import {parkedModels} from './isle-models.js'
import {createVacantLots} from './isle-lots.js'
// 仮設の親を全区画で共有。平面直角座標の北から組立の北に0.35度、縮尺は平面だけに適用。
export async function outside(scene,light,mobile){
 const [cars,plans,blob,junction]=await Promise.all([
   readModel('model/isle-cars.dat','gzip'),readModel('model/isle-yard.dat','gzip'),
   readModel('model/'+(mobile?'m-':'')+'isle-soil.webp','blob'),readModel('model/isle-junction.dat','gzip')
 ])
 const tex=new T.Texture(),image=new Image()
 const url=URL.createObjectURL(blob)
 try{image.src=url;await image.decode();tex.image=image;tex.needsUpdate=true}finally{URL.revokeObjectURL(url)}
 const data=JSON.parse(new TextDecoder().decode(plans))
 parkedModels(JSON.parse(new TextDecoder().decode(cars)))
 const quality=mobile?'low':'high', U=clock(T,light)
 const uniforms=U.uniforms
 const site=new T.Group(), local=new T.PerspectiveCamera(), inv=new T.Matrix4(), scale=new T.Vector3()
 site.name='夢洲港と沿道'
 site.rotation.y=0.006103;site.scale.set(1.0000815,1,1.0000815)
 const ready=new Map()
 function add(x,y){
  const p=new T.Group()
  p.position.y=y;p.add(x);site.add(p)
  function convert(original){
   if(ready.has(original))return ready.get(original)
   const m=localMaterial(T,original,uniforms)
   applyFinish(m,uniforms)
   ready.set(original,m)
   return m
  }
  x.traverse(o=>{
   if(o.material)o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material)
  })
 }
 const store=createYumeshimaKonbini(T,{quality})
 add(store.group,-5.32)
 const lot=createVacantLots(T,data.yard,{軽量:mobile,絵:tex,平ら:true})
 add(lot.群,0)
 const road=createRoadside(T,data.flora,{quality,平らな地面:0,駐輪場:{ずらし:[20.5,1.5]}})
 add(road.group,0)
 const ships=createShips(T,{軽量:mobile,陸で隠す:true})
 add(ships.group,-1.15)
 const move=traffic(T,add,U,mobile,JSON.parse(new TextDecoder().decode(junction)))
 U.subscribe(s=>{
  store.setNight(s.夜);road.setNight(s.夜);lot.夜(s.夜)
  const rgb=v=>new T.Color(v.x/Math.PI,v.y/Math.PI,v.z/Math.PI)
  ships.setLight({夜:s.夜,太陽:s.太陽,日:rgb(uniforms.gkSunC.value),空:rgb(uniforms.gkSkyC.value),地:rgb(uniforms.gkGndC.value),天頂:s.天,水平:s.際})
  ships.setHour(s.時)
 })
 scene.add(site)
 site.updateMatrixWorld(true);inv.copy(site.matrixWorld).invert()
 let secs=0,previous=0
 const before=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,s,cam,rt){
  before.call(this,renderer,s,cam,rt)
  const render=!!cam.isPerspectiveCamera&&!s.overrideMaterial&&(light.uniforms.captureFloor?.value??-200)<-100
  site.visible=render
  if(!render)return
  const h=rt?.height||renderer.domElement.height
  local.matrix.multiplyMatrices(inv,cam.matrixWorld).decompose(local.position,local.quaternion,scale)
  local.projectionMatrix.copy(cam.projectionMatrix)
  local.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
  local.fov=cam.fov;local.zoom=cam.zoom;local.aspect=cam.aspect
  local.near=cam.near;local.far=cam.far;local.updateMatrixWorld(true)
  const p=cam.matrixWorld.elements,d=p[13]+Math.hypot(p[12],p[14])*.52,t=Math.min(1,Math.max(0,(d-290)/770))
  uniforms.gkHzK.value.y=1-.38*t*t*(3-2*t)
  lot.更新(cam,h);road.update(local,secs,h)
  move(secs,cam,local,h)
  ships.update(Math.max(0,secs-previous),cam,h);previous=secs
 }
 U.update(0)
 return seconds=>{if(Number.isFinite(seconds))secs=seconds;U.update(secs)}
}
function applyFinish(m,u){
 const add=m.blending===T.AdditiveBlending
 const f=m.fragmentShader,sky=f.includes('#include <tonemapping_fragment>')
 const has=f.includes('#include <colorspace_fragment>')
 if(!has)return
 const v=m.vertexShader,i=v.lastIndexOf('}')
 m.vertexShader='varying vec3 gkV;\n'+v.slice(0,i)+'\ngkV=vec3(gl_Position.x/projectionMatrix[0][0],gl_Position.y/projectionMatrix[1][1],gl_Position.w);\n'+v.slice(i)
 m.fragmentShader=出力式+かすみ式+f.replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>',
  'gl_FragColor.rgb=gkEnc('+(sky?'gkAces(gl_FragColor.rgb)':'gl_FragColor.rgb')+');'+
  (add?'gl_FragColor.rgb*=gkPoint*(1.-gkHz());':'gl_FragColor.rgb=mix(gl_FragColor.rgb,gkHzC,gkHz());'))
 Object.assign(m.uniforms,{gkExp:u.gkExp,gkPoint:u.gkPoint,gkHzK:u.gkHzK,gkHzC:u.gkHzC})
}


export const 回転Y = 0.006103, 縮尺 = 1.0000815;
export const 順 = { 空: -1100, 山: -1000, 街: -965, 消去1: -935, 海: -934, 映り込み: -933, 対岸: -930, 消去2: -900 };

// 空の色の表（太陽の高さごと: 天頂, 太陽側, 反対側）。01・02・10・11 の確認ページと同じ。線形
const 表 = [[-90, [.006, .008, .015], [.040, .036, .036], [.034, .031, .033]], [-12, [.006, .010, .022], [.042, .038, .042], [.034, .032, .036]], [-6, [.010, .020, .055], [.13, .075, .055], [.028, .034, .055]], [-2, [.035, .065, .15], [.62, .29, .12], [.13, .12, .16]], [1, [.075, .13, .27], [1.15, .55, .21], [.30, .24, .27]], [6, [.11, .21, .42], [1.05, .74, .45], [.44, .46, .52]], [18, [.12, .27, .60], [.88, .90, .90], [.62, .74, .86]], [90, [.10, .25, .62], [.72, .86, .98], [.68, .83, .97]]];
const 引く = (a, i) => { let k = 0; while (k < 表.length - 2 && a > 表[k + 1][0]) k++; const t = Math.min(1, Math.max(0, (a - 表[k][0]) / (表[k + 1][0] - 表[k][0]))); return 表[k][i].map((v, j) => Math.exp(Math.log(v) * (1 - t) + Math.log(表[k + 1][i][j]) * t)); };
const 滑 = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

const 出力式 = /* glsl */`
uniform float gkExp, gkPoint;
vec3 gkAces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*(c*gkExp/.6);
 c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
 return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
vec3 gkEnc(vec3 c){ c=max(c,0.); return mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308)))); }
`;
// 今の3Dのかすみ（00-今の3D/3-つなぎ役の照合.md の値から作った式）。885mを超えると濃くなり、表示用の色へ混ぜる
const かすみ式 = /* glsl */`
varying vec3 gkV; uniform vec3 gkHzC; uniform vec3 gkHzK;
float gkHz(){ float d=length(gkV); return 1.-exp(-(d*gkHzK.x+max(0.,d-885.)*.000677)*gkHzK.y*(d>875.?gkHzK.z:1.)); }
`;
function clock(THREE,light){
 const opts={},L=light.uniforms
  const V3 = THREE.Vector3, U = { gkExp: { value: opts.露出 ?? 1 }, gkInvExp: { value: 1 / (opts.露出 ?? 1) }, gkOne: { value: 1 }, gkPoint: { value: opts.点の強さ ?? .6 }, gkSunC: { value: new V3() }, gkSunD: { value: new V3(0, 1, 0) }, gkSkyC: { value: new V3() }, gkGndC: { value: new V3() },
    gkFogC: { value: new THREE.Color() }, gkFogD: { value: 1e-4 }, gkSea: { value: 0 }, gkHzC: { value: new V3(.67, .805, .896) }, gkHzK: { value: new V3(.00016, 1, 1) }, gkM: { value: new THREE.Matrix4() }, gkCam: { value: new V3() } };
  const 組 = new Map(), 済 = new WeakSet(), 聞く = [], 状態 = { 夜: 0, 高度: 90, 時: 12, 太陽: new V3(0, 1, 0), 日色: new THREE.Color(), 天: new THREE.Color(), 際: new THREE.Color(), 太陽側: new THREE.Color(), 反対側: new THREE.Color(), 秒: 0 };
 let 前鍵=''
  function 更新(秒 = 0) {
    状態.秒 = 秒; const s = L.sun?.value, 夜旗 = L.night?.value ?? 0, 後 = L.after?.value ?? 0, 雨 = L.rain?.value ?? 0; if (s) 状態.太陽.copy(s).normalize();
    let a = Math.asin(Math.max(-1, Math.min(1, 状態.太陽.y))) * 180 / Math.PI; if (夜旗 > .5) a = Math.min(a, -12); else if (後 > 0) a = Math.min(a, 1 - 7 * 後); // 夜は太陽の向きの値を当てにしない
    const 夜 = 夜旗 > .5 ? 1 : Math.max(後 * (opts.薄明の夜 ?? .8), 滑(-a, -3, 7)), 時 = light.sceneHour ?? 状態.時, かすみ無し = (L.thickness?.value ?? 1) < .01, 鍵 = [a.toFixed(1), 状態.太陽.x.toFixed(2), 状態.太陽.z.toFixed(2), 夜.toFixed(2), 雨, (L.dusk?.value ?? 0).toFixed(2), 後.toFixed(2), 時.toFixed?.(2), かすみ無し, U.gkExp.value].join(); if (鍵 === 前鍵) return 状態; 前鍵 = 鍵;
    { const c = [[.67, .805, .896], [.578, .57, .702], [.262, .345, .536], [.039, .065, .112]], 混 = (x, y, k) => x.map((v, i) => v + (y[i] - v) * k), 夕 = L.dusk?.value ?? 0; U.gkHzC.value.set(...(夜旗 > .5 ? c[3] : 混(混(c[0], c[1], 夕), c[2], 後))); U.gkHzK.value.x = かすみ無し ? 0 : .00016 + .00009 * 夕; U.gkHzK.value.z = 夜旗 > .5 ? .74 : 1; if (かすみ無し) U.gkHzK.value.z = 0; }
    const t = 引く(a, 1), h1 = 引く(a, 2), h2 = 引く(a, 3), 曇 = 1 - .55 * 雨, m = 1 / (Math.max(Math.sin(a * Math.PI / 180), 0) + .05), f = 滑(a, -1.2, 1.5) * 曇;
    状態.夜 = 夜; 状態.高度 = a; 状態.時 = 時; 状態.天.setRGB(...t); 状態.太陽側.setRGB(...h1); 状態.反対側.setRGB(...h2); 状態.際.setRGB(...h2);
    状態.日色.setRGB(...[.05, .11, .24].map(x => Math.exp(-x * m) * 3.6 * f)); U.gkSunC.value.set(状態.日色.r, 状態.日色.g, 状態.日色.b); U.gkSunD.value.copy(状態.太陽); if (a < 0) { U.gkSunD.value.y = Math.max(.02, U.gkSunD.value.y); U.gkSunD.value.normalize(); }
    const g = t.map((x, i) => (x * .34 + h2[i] * .51) * Math.PI), 照 = 状態.日色.toArray().map((x, i) => .22 * (g[i] + x * Math.max(0, Math.sin(a * Math.PI / 180)))); U.gkSkyC.value.set(...g); U.gkGndC.value.set(...照); // 日陰と下向きの面が青や紫に沈まないよう、日なたの地面の照り返しを足す
    const ex = U.gkExp.value; U.gkInvExp.value = 1 / ex; U.gkFogC.value.setRGB(...表示色(h2, ex)); U.gkFogD.value = かすみ無し ? 0 : opts.かすみ ?? 1e-4;
    for (const f of 聞く) f(状態); return 状態;
  }
  const 表示色 = (c, e) => { const A = [[.59719, .35458, .04823], [.076, .90834, .01566], [.0284, .13383, .83777]], B = [[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]], x = A.map(r => r.reduce((s, k, i) => s + k * c[i] * e / .6, 0)).map(v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081)); return B.map(r => Math.min(1, Math.max(0, r.reduce((s, k, i) => s + k * x[i], 0)))).map(v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); };
 return {uniforms:U,subscribe(fn){聞く.push(fn)},update:更新}
}
// 部品固有のUV、形の変形、車窓や夜の式を保ったまま、両方の描画で同一の材質を使う。
// THREEの標準の照明を別途シーンに足さず、会場の太陽から得た空と地面の拡散光を使う。
const VS=`
#include <common>
#include <color_pars_vertex>
varying vec2 vMapUv;
varying vec3 vNormal,vViewPosition;
void main(){
 #include <uv_vertex>
 #include <color_vertex>
 #include <beginnormal_vertex>
 #include <begin_vertex>
 mat4 M=modelViewMatrix;
 #ifdef USE_INSTANCING
 M=modelViewMatrix*instanceMatrix;
 mat3 R=mat3(instanceMatrix);
 objectNormal=R*(objectNormal/max(vec3(dot(R[0],R[0]),dot(R[1],R[1]),dot(R[2],R[2])),vec3(1.e-12)));
 #endif
 vNormal=normalMatrix*objectNormal;
 vec4 eye=M*vec4(transformed,1.);
 vViewPosition=-eye.xyz;
 gl_Position=projectionMatrix*eye;
}
`
const colorPhotos=new WeakSet()
const FS=`
#include <common>
#include <color_pars_fragment>
varying vec2 vMapUv;
varying vec3 vNormal,vViewPosition;
vec3 sampleColor(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),vec3(greaterThan(c,vec3(.04045))));}
uniform vec3 baseRGB,glowRGB;
uniform float baseAlpha,glowStrength;
#ifdef DETAIL_MAP
uniform sampler2D map;
#endif
#ifdef GLOW_MAP
uniform sampler2D glowMap;
#endif
#ifdef SUNLIT
uniform vec3 gkSunD,gkSunC,gkSkyC,gkGndC;
#endif
void main(){
 vec4 diffuseColor=vec4(baseRGB,baseAlpha);
 #include <map_fragment>
 #include <color_fragment>
 #ifdef CUTOUT
 if(diffuseColor.a<CUTOUT) discard;
 #endif
 vec3 totalEmissiveRadiance=glowRGB*glowStrength;
 #include <emissivemap_fragment>
 #ifdef SUNLIT
 #include <normal_fragment_begin>
 vec3 nw=inverseTransformDirection(normal,viewMatrix);
 vec3 bounce=mix(gkGndC,gkSkyC,nw.y*.5+.5);
 vec3 outgoingLight=totalEmissiveRadiance+diffuseColor.rgb*(bounce+gkSunC*max(0.,dot(nw,gkSunD)))*RECIPROCAL_PI;
 #else
 vec3 outgoingLight=diffuseColor.rgb;
 #endif
 #include <opaque_fragment>
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`
function localMaterial(T,m,U){
 if(m.isShaderMaterial)return m
 if(!m.isMeshLambertMaterial&&!m.isMeshBasicMaterial&&!m.isLineBasicMaterial)throw Error('会場外の材質 '+m.type)
 const u={baseRGB:{value:m.color},baseAlpha:{get value(){return m.opacity}},glowRGB:{value:m.emissive||new T.Color(0)},glowStrength:{get value(){return m.emissiveIntensity??0}}}
 const d={}
 if(m.isMeshLambertMaterial){
  d.SUNLIT=1
  for(const k of ['gkSunD','gkSunC','gkSkyC','gkGndC'])u[k]=U[k]
 }
 if(m.map){u.map={value:m.map};d.DETAIL_MAP=1}
 if(m.emissiveMap){u.glowMap={value:m.emissiveMap};d.GLOW_MAP=1}
 if(m.alphaTest>0)d.CUTOUT=m.alphaTest
 for(const image of [m.map,m.emissiveMap])if(image&&image.colorSpace===T.SRGBColorSpace){colorPhotos.add(image);image.colorSpace=T.NoColorSpace}
 const x={uniforms:u,defines:d,vertexShader:VS,fragmentShader:FS}
 roadLamps(x,m)
 m.onBeforeCompile(x)
 x.vertexShader=x.vertexShader.replace('#include <uv_vertex>','vMapUv=uv;')
 x.fragmentShader=x.fragmentShader.replace('#include <map_fragment>',m.map?('vec4 mid=texture2D(map,vMapUv);diffuseColor*=vec4('+(colorPhotos.has(m.map)?'sampleColor(mid.rgb)':'mid.rgb')+',mid.a);'):'')
  .replace('#include <emissivemap_fragment>',m.emissiveMap?('totalEmissiveRadiance*='+(colorPhotos.has(m.emissiveMap)?'sampleColor(texture2D(glowMap,vMapUv).rgb)':'texture2D(glowMap,vMapUv).rgb')+';'):'')
  .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal)*(gl_FrontFacing?1.:-1.);')
  .replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,diffuseColor.a);')
 if(!m.toneMapped)x.fragmentShader=x.fragmentShader.replace('#include <tonemapping_fragment>','')
 const material=new T.ShaderMaterial(x)
 for(const key of ['vertexColors','transparent','blending','side','premultipliedAlpha','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','depthWrite','depthTest','colorWrite','toneMapped','forceSinglePass','name'])material[key]=m[key]
 if(material.transparent&&material.side===T.DoubleSide)material.forceSinglePass=true
 return material
}

// 夢咲トンネルの掘割・側道、舞洲側の取付部。既設の車道をそのままつなぐ。
import {道路と橋を作る,今の3Dの幹線へ寄せる,今の3Dに無い区間} from './isle-highway.js'
import {走る車を作る} from './isle-driving.js'
function traffic(T,add,U,mobile,data){
 const D=今の3Dの幹線へ寄せる(data.road)
 const link=道路と橋を作る(T,D,{軽量:mobile,...今の3Dに無い区間(D)})
 const glow={glsl:'uniform vec3 kurumaK;float kurumaHz(vec3 w){float d=length(cameraPosition-w);return 1.-exp(-(d*kurumaK.x+max(0.,d-885.)*.000677)*kurumaK.y*(d>875.?kurumaK.z:1.));}',式:'gl_FragColor.rgb*=1.-kurumaHz(vW);',uniforms:{kurumaK:U.uniforms.gkHzK}}
 const cars=走る車を作る(T,{線:data.lanes.線||data.lanes,画質:mobile?'軽':'高',見える距離:mobile?2000:3200,灯の強さ:.6,光のかすみ:glow,かすみ:{}})
 let hour=12,night=0
 const height={value:1}
 link.群.traverse(o=>{
   if(o.isPoints){
    const orig=o.material
    const mat=new T.ShaderMaterial({
     name:o.name,transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,
     uniforms:{pixelHeight:height,baseSize:{value:orig.size},map:{value:orig.map},glow:{value:orig.opacity}},
     vertexShader:`uniform float baseSize,pixelHeight;
varying vec3 vC;
void main(){
 vC=color;
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=max(2.2,baseSize*.5*pixelHeight/max(.1,-p.z));
}`,
     fragmentShader:`varying vec3 vC;
uniform sampler2D map;
uniform float glow;
void main(){
 gl_FragColor=vec4(vC,glow)*texture2D(map,gl_PointCoord);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
    })
    mat.opacity=orig.opacity
    mat.uniforms.glow={get value(){return mat.opacity}}
    o.material=mat
   }
 })
 cars.群.traverse(o=>{
   if(o.isInstancedMesh&&o.material.blending===T.CustomBlending){
    // 光の部分はα=0、影は黒。描画方式をまたいでもRGB + 背景×(1−α) の計算を合わせる。
    o.material.premultipliedAlpha=true
   }
 })
 add(link.群,0)
 add(cars.群,0)
 U.subscribe(s=>{
  hour=s.時;night=s.夜
  link.夜(night)
  const u=U.uniforms
  cars.光を渡す({太陽の向き:u.gkSunD.value,太陽の色:u.gkSunC.value.toArray(),空の色:u.gkSkyC.value.toArray(),地面の色:u.gkGndC.value.toArray()})
 })
 return (time,cam,local,h)=>{
  height.value=h
  link.更新(0,local,time)
  cars.更新(time,cam,{時:hour,夜:night,画面高:h})
 }
}
function roadLamps(x,m){
 if(!m.lightMap)return
 x.uniforms.roadLux={value:m.lightMap}
 x.uniforms.roadPower={get value(){return m.lightMapIntensity}}
 x.vertexShader='attribute vec2 uv1;varying vec2 roadUV;\n'+x.vertexShader.replace('void main(){','void main(){roadUV=uv1;')
 x.fragmentShader='uniform sampler2D roadLux;\nuniform float roadPower;\nvarying vec2 roadUV;\n'+x.fragmentShader.replace('#include <opaque_fragment>',(m.isMeshBasicMaterial?'outgoingLight=':'outgoingLight+=')+'diffuseColor.rgb*texture2D(roadLux,roadUV).rgb*roadPower*RECIPROCAL_PI;\n #include <opaque_fragment>')
}
