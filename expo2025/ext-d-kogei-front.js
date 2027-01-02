import * as T from './lib/three.module.min.js'
import {store} from './ext-d-small-blocks.js'
// 「夜の地球」（C09）の正面で抜けていた物: 看板の下の波板の屋根、看板を留める鋼管と金具、入口の前の点字ブロック。
// 形は来場者3人の写真（曇り2、晴れ1）で確かめ、床の位置は曇りの1枚の立ち位置を看板の角と柱の根元から解いて測った。
// 局所の座標は nuri-flags.js と同じ。x=外から見て左が大きい、z=奥が大きい（正面の面は -37.1）。
export function kogeiFront(scene,light,ground){
 const root=new T.Group();root.name='夜の地球・正面の波板と点字ブロック'
 const W=(x,y,z)=>[24.303709+.97171229*x-.23616767*z,y,-200.0357+.23616767*x+.97171229*z]
 const add=(k,name,far,m)=>{
  const g=k.geometry(),lod=new T.LOD();g.translate(-37,0,234);lod.position.set(37,0,-234);lod.name=name
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;lod.addLevel(o,0,.04);lod.addLevel(new T.Object3D(),far,.04);root.add(lod);return o
 }
 {
  const k=store(),c=[.150,.152,.160],d=[.115,.117,.124],iron=[.165,.168,.176],tie=[.62,.63,.64]
  // 角波の板。20cmごとの山、下から見える面だけ。写真では左の柱から右端まで続く
  const pitch=.2,low=3.425,high=3.51,z0=-37.0,z1=-34.86
  for(let x=.12;x<14.3;x+=pitch){
   const e=[[0,low],[.045,low],[.095,high],[.15,high],[.2,low]]
   for(let i=0;i<4;i++){const [a,p]=e[i],[b,q]=e[i+1],t=i&1?d:c;k.quad(W(x+a,p,z0),W(x+b,q,z0),W(x+b,q,z1),W(x+a,p,z1),t,t)
    k.quad(W(x+a,p,z0),W(x+b,q,z0),W(x+b,q+.012,z0),W(x+a,p+.012,z0),iron,iron)}
  }
  const tube=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),n=B.clone().sub(A).normalize(),u=new T.Vector3(0,1,0);if(Math.abs(n.y)>.9)u.set(1,0,0);u.cross(n).normalize();const v=n.clone().cross(u)
   const at=(P,i)=>{const t=i*Math.PI/4;return P.clone().addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t)).toArray()};for(let i=0;i<8;i++)k.quad(at(A,i),at(B,i),at(B,i+1),at(A,i+1),iron,iron)}
  const block=(x,y,z,a,b,e,t)=>{const P=(i,j,l)=>W(x+i*a/2,y+j*b/2,z+l*e/2);for(const [p,q,r,s]of [[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]]])k.quad(P(...p),P(...q),P(...r),P(...s),t,t)}
  // 看板の下と上を通る直径48.6mmの鋼管、直交の留め具、看板の幕を引く細い金具
  for(const y of [3.605,7.105]){tube(W(5.42,y,-37.19),W(14.52,y,-37.19),.0243)
   for(let i=0;i<6;i++)block(5.62+i*1.74,y,-37.18,.085,.1,.1,d)
   for(let i=0;i<5;i++)block(6.45+i*1.76,y+(y<5?.045:-.045),-37.215,.011,.075,.008,tie)}
  for(const x of [5.46,14.48]){tube(W(x,3.5,-37.19),W(x,7.16,-37.19),.0243);for(const y of [4.3,5.38,6.45])block(x,y,-37.18,.1,.085,.1,d)}
  const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
  add(k,'夜の地球・看板の下の波板と鋼管',90,m)
 }
 {
  // 入口から外へまっすぐ伸びる30cm幅の列。両端は横に3枚。黒い縁は45mm
  const k=store(),c=[175/255,144/255,111/255],b=[.20,.20,.205],up=[.70,.585,.455],E=.045,y=(x,z,h)=>{const p=W(x,0,z);return [p[0],ground(p[0],p[2])+h,p[2]]}
  const flat=(x0,x1,z0,z1,h,t)=>k.quad(y(x0,z0,h),y(x1,z0,h),y(x1,z1,h),y(x0,z1,h),t,t)
  const X=7.27,A=-36.12,B=-41.92,n=Math.round((A-.3-(B+.3))/.3),step=(A-.3-(B+.3))/n
  for(const [x0,x1,z0,z1]of [[X-.45,X+.45,A-.3,A],[X-.45,X+.45,B,B+.3]]){const out=z0<-40;if(out)flat(x0-E,x1+E,z0-E,z0,.006,b);else{flat(x0-E,X-.15,z0-E,z0,.006,b);flat(X+.15,x1+E,z0-E,z0,.006,b)}flat(x0-E,x0,z0,z1,.006,b);flat(x1,x1+E,z0,z1,.006,b);if(out){flat(x0-E,X-.15,z1,z1+E,.006,b);flat(X+.15,x1+E,z1,z1+E,.006,b)}else flat(x0-E,x1+E,z1,z1+E,.006,b);flat(x0,x1,z0,z1,.006,c)
   for(let i=0;i<15;i++)for(let j=0;j<5;j++){const u=x0+.03+i*.06,v=z0+.03+j*.06,f=(r,h,t)=>y(u+Math.cos(t)*r,v+Math.sin(t)*r,h)
    for(let s=0;s<8;s++){const p=s*.7854,q=p+.7854;k.quad(f(.0125,.006,p),f(.0125,.006,q),f(.007,.011,q),f(.007,.011,p),up,up);k.tri(y(u,v,.011),f(.007,.011,p),f(.007,.011,q),up)}}}
  for(let i=0;i<n;i++){const z1=A-.3-i*step,z0=z1-step
   {const p=Math.max(z0,B+.3+E),q=Math.min(z1,A-.3-E);flat(X-.15-E,X-.15,p,q,.006,b);flat(X+.15,X+.15+E,p,q,.006,b)}flat(X-.15,X+.15,z0,z1,.006,c)
   for(let j=0;j<4;j++){const u=X+(j-1.5)*.075,a=z0+.009,e=z1-.009,V=(o,z,h)=>y(u+o,z,h)
    k.quad(V(-.0135,a,.006),V(-.0135,e,.006),V(-.0085,e,.011),V(-.0085,a,.011),up,up);k.quad(V(-.0085,a,.011),V(-.0085,e,.011),V(.0085,e,.011),V(.0085,a,.011),up,up);k.quad(V(.0085,a,.011),V(.0085,e,.011),V(.0135,e,.006),V(.0135,a,.006),up,up)}}
  const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-4;m.polygonOffsetUnits=-60
  add(k,'夜の地球・入口の点字ブロック',110,m)
 }
 root.updateMatrixWorld(true);scene.add(root);return root
}
