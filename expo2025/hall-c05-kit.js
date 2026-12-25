// C05の部材を館内座標（u,y,v）で組む。面ごとの法線と、色＋材の番号を頂点に持たせて描画回数を抑える。
import * as T from './lib/three.module.min.js'
import {origin,U as AX,V as AZ} from './hall-c05-route.js'
const tau=2*Math.PI
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
// 材の番号。シェーダーの分岐と対応する。
export const M={paint:0,panel:1,concrete:2,vinyl:3,glow:4,wood:5,print:6,screen:7,curtain:8,canvas:9,gloss:10,deck:11,gold:12,steel:13,light:14,led:15,felt:16,model:17}
export function kit(){
 const P=[],N=[],C=[],W=[],I=[]
 function vert(p,n,col,k,u=0,v=0){
   P.push(p[0],p[1],p[2])
   N.push(Math.round(n[0]*127),Math.round(n[1]*127),Math.round(n[2]*127),0)
   C.push(col>>16&255,col>>8&255,col&255,k);W.push(u,v)
   return P.length/3-1
 }
 function quad(a,b,c,d,col,k=0,uv,n){
   n??=unit(cross(sub(b,a),sub(d,a)))
   const s=[a,b,c,d].map((p,i)=>vert(p,n,col,k,uv?.[2*i],uv?.[2*i+1]))
   I.push(s[0],s[1],s[2],s[0],s[2],s[3])
 }
 // 既に置いた四頂点を面にする
 const join=(a,b,c,d)=>I.push(a,b,c,a,c,d)
 // 三辺の半分のベクトルで置く直方体
 function solid(o,x,y,z,col,k=0,skip=''){
   for(const [n,a,b,name] of [[x,y,z,'x'],[y,z,x,'y'],[z,x,y,'z']])for(const s of [-1,1]){
     if(skip.includes((s<0?'-':'+')+name))continue
     const f=add(o,n,s)
     quad(add(add(f,a,-1),b,-1),add(add(f,a,1),b,-1),add(add(f,a,1),b,1),add(add(f,a,-1),b,1),col,k,null,unit([n[0]*s,n[1]*s,n[2]*s]))
   }
 }
 function box(u0,u1,y0,y1,v0,v1,col,k=0,skip){
   solid([(u0+u1)/2,(y0+y1)/2,(v0+v1)/2],[(u1-u0)/2,0,0],[0,(y1-y0)/2,0],[0,0,(v1-v0)/2],col,k,skip)
 }
 // 鉛直軸で回した直方体。中心・幅・高さ・奥行・角度
 function turned(u,y,v,w,h,d,a,col,k=0){
   const c=Math.cos(a)/2,s=Math.sin(a)/2
   solid([u,y,v],[w*c,0,w*s],[0,h/2,0],[-d*s,0,d*c],col,k)
 }
 function bar(a,b,w,h,col,k=0){
   const d=unit(sub(b,a)),x=unit(cross(Math.abs(d[1])>.99?[1,0,0]:[0,1,0],d)),y=cross(d,x)
   const half=sub(b,a).map(t=>t/2)
   solid(add(a,half),half,x.map(t=>t*w/2),y.map(t=>t*h/2),col,k)
 }
 // 曲線に沿う丸材
 function tube(path,r,col,k=0,n=8,cap=true){
   let x=null,prev=null
   for(let i=0;i<path.length;i++){
     const d=unit(sub(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]))
     x=x?unit(sub(x,d.map(t=>t*(x[0]*d[0]+x[1]*d[1]+x[2]*d[2])))):unit(cross(Math.abs(d[1])>.9?[1,0,0]:[0,1,0],d))
     const y=cross(d,x),q=Array.isArray(r)?r[i]:r,ring=[]
     for(let j=0;j<n;j++){
       const a=tau*j/n,m=add(x.map(t=>t*Math.cos(a)),y,Math.sin(a))
       ring.push(vert(add(path[i],m,q),m,col,k))
     }
     if(prev)for(let j=0;j<n;j++){const h=(j+1)%n;I.push(prev[j],prev[h],ring[h],prev[j],ring[h],ring[j])}
     if(cap&&(i===0||i===path.length-1)){
       const m=i?d:d.map(t=>-t),o=vert(path[i],m,col,k),e=ring.map(j=>vert([P[3*j],P[3*j+1],P[3*j+2]],m,col,k))
       for(let j=0;j<n;j++)I.push(o,e[j],e[(j+1)%n])
     }
     prev=ring
   }
 }
 // 回転体。rows=[半径,高さ]。a0〜a1 は -u 方向を0とし、入口側（-v）へ正に測る。
 const polar=(u,v,r,a)=>[u-r*Math.cos(a),v-r*Math.sin(a)]
 function lathe(u,v,rows,col,k=0,{seg=32,a0=0,a1=tau,uv,flat=false,inside=false}={}){
   for(let i=1;i<rows.length;i++){
     const [r0,y0]=rows[i-1],[r1,y1]=rows[i],s=inside?-1:1
     const l=Math.hypot(r1-r0,y1-y0)||1,nr=(y1-y0)/l*s,ny=(r0-r1)/l*s
     let last
     for(let j=0;j<=seg;j++){
       const a=a0+(a1-a0)*j/seg,mid=flat?a0+(a1-a0)*(Math.min(j,seg-1)+.5)/seg:a
       const n=[-nr*Math.cos(mid),ny,-nr*Math.sin(mid)],p=polar(u,v,r0,a),q=polar(u,v,r1,a)
       const t=j/seg,w=uv?[uv[0]+(uv[2]-uv[0])*t,uv[1],uv[0]+(uv[2]-uv[0])*t,uv[3]]:[0,0,0,0]
       const e=[vert([p[0],y0,p[1]],n,col,k,w[0],w[1]),vert([q[0],y1,q[1]],n,col,k,w[2],w[3])]
       if(last&&r0>1e-6)I.push(last[0],e[0],e[1]);if(last&&r1>1e-6)I.push(last[0],e[1],last[1])
       last=e
     }
   }
 }
 const cyl=(u,v,r,y0,y1,col,k=0,seg=24,top=true)=>lathe(u,v,top?[[r,y0],[r,y1],[0,y1]]:[[r,y0],[r,y1]],col,k,{seg})
 // 平らな円盤。uvは印刷面の矩形。文字の右は面を見下ろす人（視線の角 t）から見た右。
 function disc(u,y,v,r,col,k=0,rect,t=0,seg=48,up=1){
   const n=[0,up,0],o=vert([u,y,v],n,col,k,rect?rect[0]+rect[2]/2:0,rect?rect[1]+rect[3]/2:0)
   let last
   for(let j=0;j<=seg;j++){
     const a=tau*j/seg,x=Math.cos(a),z=Math.sin(a)
     // x:右, z:奥
     const p=[u+r*(x*Math.sin(t)+z*Math.cos(t)),y,v+r*(-x*Math.cos(t)+z*Math.sin(t))]
     const i=vert(p,n,col,k,rect?rect[0]+rect[2]*(.5+x/2):0,rect?rect[1]+rect[3]*(.5-z/2):0)
     if(last!==undefined)I.push(o,last,i)
     last=i
   }
 }
 // 水平に置く四角い印刷面
 function sheet(u,y,v,w,d,t,rect,col=0xffffff,k=M.print,lift=0){
   const r=[Math.sin(t)*w/2,-Math.cos(t)*w/2],f=[Math.cos(t)*d/2,Math.sin(t)*d/2]
   const p=(a,b)=>[u+a*r[0]+b*f[0],y+lift*(b+1)/2,v+a*r[1]+b*f[1]]
   quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col,k,region(rect),lift?undefined:[0,1,0])
 }
 function region([x,y,w,h]){return [x,y+h,x+w,y+h,x+w,y,x,y]}
 // 視線の向き t（u軸0、v軸へ正）で正面に読める鉛直の面。turnは時計回りの四半回転。
 function sign(u,y,v,w,h,t,rect,k=M.print,col=0xffffff,turn=0,slope=0){
   const r=[Math.sin(t)*w/2,-Math.cos(t)*w/2],n=[-Math.cos(t),0,-Math.sin(t)]
   const p=(a,b)=>[u+a*r[0]+slope*b*Math.cos(t),y+b*h/2,v+a*r[1]+slope*b*Math.sin(t)]
   let uv=region(rect)
   for(let i=0;i<turn;i++)uv=[uv[2],uv[3],uv[4],uv[5],uv[6],uv[7],uv[0],uv[1]]
   quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col,k,uv,slope?undefined:n)
 }
 // 切り文字。壁から離した同形の面を重ね、斜めから厚みと影の隙間が見えるようにする。
 function raised(u,y,v,w,h,t,rect,depth=.045,k=M.gold,col=0xd6a24a,layers=6){
   const n=[-Math.cos(t),-Math.sin(t)]
   for(let i=0;i<layers;i++){
     const d=.012+depth*i/(layers-1)
     sign(u+n[0]*d,y,v+n[1]*d,w,h,t,rect,k,i===layers-1?col:0x7d5a24)
   }
 }
 // 平面の輪郭を持つ板。pts=[横,縦]、at(横,縦,出)=[u,y,v]
 function plate(pts,at,depth,col,k,edge=col,ek=0,uvOf){
   const loop=pts.map(p=>new T.Vector2(...p)),faces=T.ShapeUtils.triangulateShape(loop,[])
   const a=at(...pts[0],1),b=at(...pts[0],0),n=unit(sub(a,b))
   const ids=pts.map(p=>vert(at(p[0],p[1],depth),n,col,k,...(uvOf?uvOf(...p):[0,0])))
   for(const f of faces)I.push(...f.map(i=>ids[i]))
   if(depth>0)for(let i=0;i<pts.length;i++){
     const p=pts[i],q=pts[(i+1)%pts.length]
     quad(at(...p,0),at(...q,0),at(...q,depth),at(...p,depth),edge,ek)
   }
 }
 function mesh(mat,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),4,true))
   g.setAttribute('finish',new T.BufferAttribute(new Uint8Array(C),4))
   g.setAttribute('uv',new T.Float32BufferAttribute(W,2))
   g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
   g.computeBoundingSphere()
   const m=new T.Mesh(g,mat)
   m.name='C05 '+name
   m.matrix.set(AX[0],0,AZ[0],origin[0],0,1,0,0,AX[1],0,AZ[1],origin[1],0,0,0,1)
   m.matrixAutoUpdate=false
   return m
 }
 return {vert,quad,join,solid,box,turned,bar,tube,lathe,cyl,disc,sheet,sign,raised,plate,polar,mesh,get size(){return I.length/3}}
}
export {T,tau,unit,add,sub,cross}
