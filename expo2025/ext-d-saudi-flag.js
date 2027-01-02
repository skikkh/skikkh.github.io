// サウジアラビア館の前庭、中央の東の植え床に立つ高い旗竿と国旗。案内板は ext-d-saudi-sign.js。
// 根拠: 協会の360度実写31番と、Wikimedia Commons の撮影者の違う写真（大阪・関西万博 サウジアラビアパビリオン、Expo 2025 Saudi Arabia Pavilion 01・02、EXPO2025-kingdom-of-saudi-arabia、サウジアラビア館2025）。
// 位置は31番の方位と植え床の縁から（誤差約0.4m）。高さは仰角から（誤差約0.6m）。国旗の図柄は既にある国旗の作図を使う。
// 国旗は竿に沿って垂れ、長さは約3m（撮影者の違う2枚で共通）。
import * as T from './lib/three.module.min.js'
import {poleCloths} from './pavilion-cloth.js'
const POLE=[-85.25,-285.80],TOP=11.6,BED=.94
export function saudiFlag(scene,light){
 const P=[],C=[],I=[]
 const face=(l,c)=>{const i=P.length/3;for(const p of l){P.push(...p);C.push(...c)}for(let k=2;k<l.length;k++)I.push(i,i+k-1,i+k)}
 const lathe=([x,z],rings,c,n=18)=>{for(let r=1;r<rings.length;r++)for(let j=0;j<n;j++){const p=(k,[R,y])=>[x+R*Math.cos(k*2*Math.PI/n),y,z+R*Math.sin(k*2*Math.PI/n)];face([p(j,rings[r-1]),p(j,rings[r]),p(j+1,rings[r]),p(j+1,rings[r-1])],c)}}
 const pole=[.135,.118,.108],bronze=[.150,.118,.098]
 lathe(POLE,[[.17,BED],[.17,BED+.03],[.105,BED+.04],[.100,4],[.062,TOP-.14],[.045,TOP-.12],[.045,TOP-.09],[.125,TOP-.07],[.135,TOP-.03],[.10,TOP+.03],[0,TOP+.05]],pole)
 // 案内板の左後ろにある、つや消しの茶色の無地の箱（実写 RL-in31。中身は未確認）
 {const n=[.903,.430],a=[-n[1],n[0]],c=[-79.63,-288.50],q=(s,y,t)=>[c[0]+a[0]*s+n[0]*t,y,c[1]+a[1]*s+n[1]*t],v=[[-1,-1],[1,-1],[1,1],[-1,1]],h=.15
  for(let i=0;i<4;i++){const u=v[i],w=v[(i+1)%4];face([q(u[0]*h,BED,u[1]*h),q(w[0]*h,BED,w[1]*h),q(w[0]*h,BED+.79,w[1]*h),q(u[0]*h,BED+.79,u[1]*h)],bronze)}
  face(v.map(u=>q(u[0]*h,BED+.79,u[1]*h)),bronze)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
 const mat=light.material(9,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='サウジアラビア館・旗竿';m.castShadow=true;scene.add(m)
 scene.add(poleCloths(light,'サウジアラビア館・国旗',[['sa',POLE[0],TOP-.25,POLE[1],1.5,.40,.06,1.55]]))
}
