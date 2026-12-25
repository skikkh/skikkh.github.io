// S21 の立体をまとめて積む。引数はすべて館内座標 (a, 高さ, b)。
import * as T from './lib/three.module.min.js'
import {toWorld} from './hall-s21-plan.js'

export const kind={plain:0,floor:1,panel:2,glow:3,screen:4,motif:5,drape:6,print:7,gloss:8,metal:9,display:10,lantern:11,shell:12,salt:13,window:14,table:15,forest:16}
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
const unit=p=>{const l=Math.hypot(...p)||1;return [p[0]/l,p[1]/l,p[2]/l]}

export function builder(){
 const pos=[],nor=[],col=[],uv=[],mark=[],ix=[]
 function vertex(p,n,c,m,t){
  const [x,z]=toWorld(p[0],p[2]),[u,w]=toWorld(n[0],n[2]),[o,q]=toWorld(0,0)
  pos.push(x,p[1],z);nor.push(u-o,n[1],w-q);col.push(...c);mark.push(m);uv.push(t?.[0]??0,t?.[1]??0)
  return pos.length/3-1
 }
 function face(points,c,m=0,t){
  let n=[0,0,0]
  for(let i=2;i<points.length;i++){
   const e=cross(sub(points[i-1],points[0]),sub(points[i],points[0]))
   n=[n[0]+e[0],n[1]+e[1],n[2]+e[2]]
  }
  if(Math.hypot(...n)<1e-9)return
  n=unit(n)
  const j=points.map((p,i)=>vertex(p,n,c,m,t?.[i]))
  for(let i=2;i<j.length;i++)ix.push(j[0],j[i-1],j[i])
 }
 const square=[[0,0],[1,0],[1,1],[0,1]]
 // 面の並びは左下・右下・右上・左上。印刷面は atlas の [u0,v0,u1,v1] を渡す。
 function picture(p,q,y,h,rect,m=kind.print,c=[1,1,1]){
  const [l,t,r,b]=rect
  face([[p[0],y,p[1]],[q[0],y,q[1]],[q[0],h,q[1]],[p[0],h,p[1]]],c,m,[[l,b],[r,b],[r,t],[l,t]])
 }
 const wall=(p,q,y,h,c,m=0)=>{
  const d=Math.hypot(q[0]-p[0],q[1]-p[1])
  face([[p[0],y,p[1]],[q[0],y,q[1]],[q[0],h,q[1]],[p[0],h,p[1]]],c,m,[[0,y],[d,y],[d,h],[0,h]])
 }
 function box(a0,a1,y0,y1,b0,b1,c,m=0,skip=''){
  const v=(i,j,k)=>[i?a1:a0,j?y1:y0,k?b1:b0]
  if(!skip.includes('t'))face([v(0,1,0),v(0,1,1),v(1,1,1),v(1,1,0)],c,m,square)
  if(!skip.includes('u'))face([v(0,0,0),v(1,0,0),v(1,0,1),v(0,0,1)],c,m,square)
  if(!skip.includes('s'))face([v(0,0,0),v(0,0,1),v(0,1,1),v(0,1,0)],c,m,square)
  if(!skip.includes('e'))face([v(1,0,1),v(1,0,0),v(1,1,0),v(1,1,1)],c,m,square)
  if(!skip.includes('n'))face([v(1,0,0),v(0,0,0),v(0,1,0),v(1,1,0)],c,m,square)
  if(!skip.includes('f'))face([v(0,0,1),v(1,0,1),v(1,1,1),v(0,1,1)],c,m,square)
 }
 // 中心と幅・高さ・奥行、向き（上から見て a 軸からの角度）の箱。上面を絞ると台形になる。
 function block([a,y,b],[w,h,d],turn,c,m=0,taper=1){
  const s=Math.sin(turn),k=Math.cos(turn),v=(i,j,l)=>{
   const f=j?taper:1,u=(i-.5)*w*f,e=(l-.5)*d*f
   return [a+u*k-e*s,y+j*h,b+u*s+e*k]
  }
  for(const q of [[[0,1,0],[0,1,1],[1,1,1],[1,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],
   [[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]])face(q.map(e=>v(...e)),c,m,square)
 }
 // 任意方向の角材・丸棒。
 function bar(p,q,r,c,m=0,n=6,end=r){
  const d=unit(sub(q,p)),e=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),f=cross(d,e),A=[],B=[]
  for(let i=0;i<=n;i++){
   const t=2*Math.PI*(i+.5)/n,s=Math.sin(t),k=Math.cos(t),o=[e[0]*k+f[0]*s,e[1]*k+f[1]*s,e[2]*k+f[2]*s]
   A.push(vertex([p[0]+o[0]*r,p[1]+o[1]*r,p[2]+o[2]*r],o,c,m,[i/n,0]))
   B.push(vertex([q[0]+o[0]*end,q[1]+o[1]*end,q[2]+o[2]*end],o,c,m,[i/n,1]))
  }
  for(let i=0;i<n;i++)ix.push(A[i],A[i+1],B[i+1],A[i],B[i+1],B[i])
  // 天板・灯具・台座のように太さに比べて短いものは両端をふさぐ。
  if(Math.hypot(...sub(q,p))<4*Math.max(r,end))for(const [o,w,h] of [[p,r,-1],[q,end,1]])if(w>.012){
   const ring=[];for(let i=0;i<n;i++){const t=2*Math.PI*(i+.5)/n,s=Math.sin(t),k=Math.cos(t);ring.push(vertex([o[0]+(e[0]*k+f[0]*s)*w,o[1]+(e[1]*k+f[1]*s)*w,o[2]+(e[2]*k+f[2]*s)*w],d.map(v=>v*h),c,m,[.5+.4*k,.5+.4*s]))}
   for(let i=2;i<n;i++)ix.push(ring[0],ring[i-1],ring[i])
  }
 }
 const chain=(points,r,c,m=0,n=6)=>{for(let i=1;i<points.length;i++)bar(points[i-1],points[i],r,c,m,n)}
 // 断面が楕円の回転体。profile は [半径, 高さ]。
 function lathe([a,y,b],profile,n,c,m=0,{sa=1,sb=1,turn=0,lean}={}){
  const s=Math.sin(turn),k=Math.cos(turn),rows=[]
  profile.forEach(([r,h],j)=>{
   const p=profile[Math.max(0,j-1)],q=profile[Math.min(profile.length-1,j+1)]
   const tr=q[0]-p[0],th=q[1]-p[1],l=Math.hypot(tr,th)||1,row=[]
   for(let i=0;i<=n;i++){
    const t=2*Math.PI*i/n,x=Math.cos(t),z=Math.sin(t),shift=lean?lean(h):[0,0]
    const u=x*r*sa+shift[0],w=z*r*sb+shift[1],nn=unit([x*th/l/sa,-tr/l,z*th/l/sb])
    row.push(vertex([a+u*k-w*s,y+h,b+u*s+w*k],[nn[0]*k-nn[2]*s,nn[1],nn[0]*s+nn[2]*k],c,m,[i/n,j/(profile.length-1)]))
   }
   rows.push(row)
  })
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)ix.push(rows[j-1][i],rows[j-1][i+1],rows[j][i+1],rows[j-1][i],rows[j][i+1],rows[j][i])
 }
 const ball=(p,r,c,m=0,n=10,tall=1,o)=>lathe(p,Array.from({length:Math.max(5,n/2+2|0)},(_,i,l=Math.max(5,n/2+2|0)-1)=>[Math.max(.0001,r*Math.sin(Math.PI*i/l)),-r*tall*Math.cos(Math.PI*i/l)]),n,c,m,o)
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('mark',new T.Float32BufferAttribute(mark,1))
  g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1))
  g.computeBoundingSphere()
  return g
 }
 return {face,picture,wall,box,block,bar,chain,lathe,ball,geometry,get size(){return ix.length/3}}
}
// 手すり: 黒い角柱、上桟、一段低い握り棒と透明板。points は [a, 床高, b]。
export function railing(solid,glass,points,{gap=1.15,height=1.1,hand=true}={}){
 const black=[.022,.022,.025]
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],l=Math.hypot(q[0]-p[0],q[2]-p[2]),n=Math.max(1,Math.round(l/gap))
  const at=(t,h)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+h,p[2]+(q[2]-p[2])*t]
  for(let j=i===1?0:1;j<=n;j++){
   const [a,y,b]=at(j/n,0),turn=Math.atan2(q[2]-p[2],q[0]-p[0])
   solid.block([a,y,b],[.05,height,.07],turn,black,kind.gloss)
   for(const h of [.24,.86])solid.block([a,y+h,b],[.13,.045,.045],turn,[.35,.34,.32],kind.metal)
  }
  solid.bar(at(0,height),at(1,height),.028,black,kind.gloss,6)
  if(hand)solid.bar(at(0,height-.2),at(1,height-.2),.018,black,kind.gloss,6)
  for(let j=0;j<n;j++){
   const s=(j+.06)/n,e=(j+.94)/n
   glass.face([at(s,.12),at(e,.12),at(e,height-.05),at(s,height-.05)],[.6,.65,.68],0)
  }
 }
}
