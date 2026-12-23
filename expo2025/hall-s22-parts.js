// S22 英国館の面をためる組み立て部品。種別は UV に入れ、一つの材質で全室を描く。
import * as T from './lib/three.module.min.js'
import {toWorld,fromRamp} from './hall-s22-plan.js'
import {at} from './hall-s22-print.js'
// 0 青い展示室 1 発光 2 明るい室内 3 目地のある床 4 黒い天井 5 前庭 6 展示室の床
// 7 鏡 8 正面の穴あき板 9 木のデッキ
export const kind={show:0,glow:1,room:2,tile:3,black:4,porch:5,dark:6,mirror:7,mesh:8,deck:9}
export function hex(v){return typeof v==='number'?[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]:v}
export function seeded(n){return()=>{n=(n*16807)%2147483647;return n/2147483647}}
export function parts(){
 const pos=[],col=[],uv=[],idx=[]
 const main=(u,y,d)=>{const [x,z]=toWorld(u,d);return [x,y,z]}
 const slant=(a,y,b)=>{const [u,d]=fromRamp(a,b);return main(u,y,d)}
 let place=main,base=0
 const b={
  // 以後の高さの基準。壁際の光は床からの高さで決まる。
  floor(y){base=y;return b},
  main(){place=main;return b},ramp(){place=slant;return b},
  // 壁に沿う局所座標。x は壁の右、z は手前。
  wall(u,d,angle){const c=Math.cos(angle),s=Math.sin(angle);place=(x,y,z)=>main(u+c*x-s*z,y,d+s*x+c*z);return b},
  face(points,color,k,param,coords){
   const start=pos.length/3,rgb=hex(color)
   points.forEach((p,i)=>{
    pos.push(...place(...p));col.push(...(Array.isArray(rgb[0])?rgb[i]:rgb))
    if(coords)uv.push(...coords[i])
    else uv.push(k,param===undefined?p[1]-base:Array.isArray(param)?param[i]:param)
    if(i>1)idx.push(start,start+i-1,start+i)
   })
   return b
  },
  // 二点を結ぶ垂直面。上下端に傾きを付けられる。
  panel(a,c,y0,y1,color,k,param){
   const [l,r]=Array.isArray(y0)?y0:[y0,y0],[L,R]=Array.isArray(y1)?y1:[y1,y1]
   return b.face([[a[0],l,a[1]],[c[0],r,c[1]],[c[0],R,c[1]],[a[0],L,a[1]]],color,k,param)
  },
  // 矩形の穴を残した壁。holes は [始点からの距離,終点,下端,上端]
  opened(a,c,y0,y1,holes,color,k){
   const len=Math.hypot(c[0]-a[0],c[1]-a[1]),p=t=>[a[0]+(c[0]-a[0])*t/len,a[1]+(c[1]-a[1])*t/len]
   let x=0
   for(const [s,e,l,h] of holes){
    if(s>x+.001)b.panel(p(x),p(s),y0,y1,color,k)
    if(l>y0+.001)b.panel(p(s),p(e),y0,l,color,k)
    if(h<y1-.001)b.panel(p(s),p(e),h,y1,color,k)
    x=e
   }
   if(x<len-.001)b.panel(p(x),p(len),y0,y1,color,k)
   return b
  },
  flat(x0,x1,z0,z1,y,color,k,param){return b.face([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],color,k,param)},
  sheet(points,y,color,k,param){return b.face(points.map(([x,z])=>[x,y,z]),color,k,param)},
  box(x0,x1,y0,y1,z0,z1,color,k,param){
   const p=(x,y,z)=>[x,y,z]
   b.face([p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)],color,k,param)
   b.face([p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0)],color,k,param)
   b.face([p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0)],color,k,param)
   b.face([p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1)],color,k,param)
   b.face([p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0)],color,k,param)
   return b.face([p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1)],color,k,param)
  },
  // 面ごとに明るさを変える投影用の立方体。[上,前,右,左]
  lit(x0,x1,y0,y1,z0,z1,color,tone,power=1){
   const c=hex(color),shade=t=>c.map(v=>v*t)
   b.face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],shade(tone[0]),1,power)
   b.face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],shade(tone[1]),1,power)
   b.face([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],shade(tone[1]),1,power)
   b.face([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],shade(tone[2]),1,power)
   b.face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],shade(tone[3]),1,power)
   return b.face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],shade(tone[4]??tone[1]),1,power)
  },
  round(x,z,y0,y1,r0,r1,color,k,n=16,param){
   const p=(i,r,y)=>[x+r*Math.cos(i*2*Math.PI/n),y,z+r*Math.sin(i*2*Math.PI/n)],lid=[]
   for(let i=0;i<n;i++){b.face([p(i,r0,y0),p(i+1,r0,y0),p(i+1,r1,y1),p(i,r1,y1)],color,k,param);lid.push(p(i,r1,y1))}
   return b.face(lid,color,k,param)
  },
  // 細い棒。どの向きでも四角い断面で結ぶ。
  rod(p,s,w,color,k,param){
   const d=s.map((v,i)=>v-p[i]),l=Math.hypot(...d),n=d.map(v=>v/l)
   const a=Math.abs(n[1])>.8?[1,0,0]:[0,1,0]
   const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
   let e=cross(n,a);const m=Math.hypot(...e);e=e.map(v=>v/m*w/2);const f=cross(n,e)
   const at=(o,i)=>o.map((v,j)=>v+[e[j]+f[j],e[j]-f[j],-e[j]-f[j],f[j]-e[j]][i])
   for(let i=0;i<4;i++)b.face([at(p,i),at(s,i),at(s,(i+1)%4),at(p,(i+1)%4)],color,k,param)
   return b
  },
  // 印刷面。p は左下・右下・右上・左上。種別 10 発光、20 展示室、30 明るい室内、40 前庭
  print(name,p,light){
   const coords=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>{const [x,y]=at(name,s,t);return [light+x,y]})
   return b.face(p,[1,1,1],0,0,coords)
  },
  sign(name,x0,x1,y0,y1,z,light){return b.print(name,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],light)},
  get triangles(){return idx.length/3},
  mesh(material,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
   const m=new T.Mesh(g,material);m.name=name;m.userData.group=71
   return m
  }
 }
 return b
}
