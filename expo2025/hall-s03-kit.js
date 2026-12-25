// S03専用の組立。室ごとの灯具を頂点へ焼き込み、昼夜とも館内の照度で描く。
import * as T from './lib/three.module.min.js'
import {toWorld,normal} from './hall-s03-plan.js'
export const K={matte:0,art:1,gloss:2,glow:3,first:4,second:5,desert:6,floor:7,word:8,mosaic:9,cloth:10,lamp:11,deck:12,page1:13,page2:14,tile:15}
export const tau=Math.PI*2
export function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const hex=c=>typeof c==='number'?[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]:c
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
export function kit(rects){
 const P=[],N=[],U=[],C=[],I=[]
 let ambient=[.3,.3,.3],lamps=[]
 const room=(amb,list=[])=>{ambient=amb;lamps=list}
 // 灯具 [a,y,c, r,g,b, 向き(a,y,c)|null, 広がりの余弦]
 function lit(p,n){
  let r=ambient[0]*(.82+.18*n[1]),g=ambient[1]*(.82+.18*n[1]),b=ambient[2]*(.82+.18*n[1])
  for(const [a,y,c,R,G,B,d,cone] of lamps){
   const x=a-p[0],v=y-p[1],z=c-p[2],q=x*x+v*v+z*z,l=Math.sqrt(q)+1e-4
   let e=(n[0]*x+n[1]*v+n[2]*z)/l
   if(e<=0)continue
   if(d){const k=-(d[0]*x+d[1]*v+d[2]*z)/l;if(k<=cone)continue;e*=Math.min(1,(k-cone)/(1-cone)*2.2)}
   e/=.55+q;r+=R*e;g+=G*e;b+=B*e
  }
  return [r,g,b]
 }
 function vertex(p,n,u,v,col,raw){
  const [x,z]=toWorld(p[0],p[2]),e=raw?[1,1,1]:lit(p,n)
  P.push(x,p[1],z)
  N.push(normal[1]*n[0]+normal[0]*n[2],n[1],-normal[0]*n[0]+normal[1]*n[2])
  U.push(u,v);C.push(Math.min(1.5,col[0]*e[0]),Math.min(1.5,col[1]*e[1]),Math.min(1.5,col[2]*e[2]))
  return P.length/3-1
 }
 const place=(name,s,t)=>{const r=rects[name];if(!r)throw Error('絵の割付がありません '+name);return [r[0]+(r[2]-r[0])*s,r[3]+(r[1]-r[3])*t]}
 // 左下・右下・右上・左上の四辺形。表は見る側。
 function quad(q,color,{kind=0,art=null,mark=0,seg=9,raw=false,n=null,tone=null}={}){
  color=hex(color)
  const [a,b,c,d]=q,m=n||unit(cross(sub(b,a),sub(d,a)))
  const w=Math.max(1,Math.ceil(Math.hypot(...sub(b,a))/seg)),h=Math.max(1,Math.ceil(Math.hypot(...sub(d,a))/seg)),s0=P.length/3
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const s=i/w,t=j/h,p=[0,1,2].map(k=>(a[k]*(1-s)+b[k]*s)*(1-t)+(d[k]*(1-s)+c[k]*s)*t)
   const uv=art?place(art,s,t):[0,mark]
   vertex(p,m,kind*4+uv[0],uv[1],tone?tone(s,t,color):color,raw)
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=s0+j*(w+1)+i;I.push(k,k+1,k+w+2,k,k+w+2,k+w+1)}
 }
 // 連続タイル。名前の絵のうち R=[左,右,下,上] だけを割り付ける。
 function tile(q,name,R,kind=0){
  const r=rects[name],w=r[2]-r[0],h=r[3]-r[1]
  rects._part=[r[0]+w*R[0],r[1]+h*(1-R[3]),r[0]+w*R[1],r[1]+h*(1-R[2])]
  quad(q,[1,1,1],{kind:kind===K.gloss?K.tile:kind,art:'_part',seg:.6})
 }
 // 室内側から見て左端Sから右端Eへの壁。openは [始点からの距離,終点,上端]。
 function wall(S,E,y0,y1,color,{open=[],...o}={}){
  const L=Math.hypot(E[0]-S[0],E[1]-S[1]),at=s=>[S[0]+(E[0]-S[0])*s/L,S[1]+(E[1]-S[1])*s/L]
  const art=o.art,cut=[0,...open.flatMap(v=>v.slice(0,2)),L]
  const part=(s0,s1,l,h)=>{
   if(s1-s0<.002||h-l<.002)return
   const p=at(s0),q=at(s1),key='_part'
   if(art){const r=rects[art],f=(s,t)=>[r[0]+(r[2]-r[0])*s/L,r[3]+(r[1]-r[3])*(t-y0)/(y1-y0)],[u0,v0]=f(s0,l),[u1,v1]=f(s1,h);rects[key]=[u0,v1,u1,v0]}
   quad([[p[0],l,p[1]],[q[0],l,q[1]],[q[0],h,q[1]],[p[0],h,p[1]]],color,{...o,art:art?key:null})
  }
  for(let i=1;i<cut.length;i++){const o=open[(i-2)/2];part(cut[i-1],cut[i],i%2===0?o[2]:y0,y1)}
 }
 const flat=(a0,a1,c0,c1,y,color,o={})=>quad(o.down?[[a0,y,c0],[a1,y,c0],[a1,y,c1],[a0,y,c1]]:[[a0,y,c1],[a1,y,c1],[a1,y,c0],[a0,y,c0]],color,o)
 function box(x,y,z,w,h,d,color,{turn=0,pitch=0,roll=0,...o}={}){
  const e=new T.Euler(pitch,turn,roll,'YXZ'),v=new T.Vector3()
  const f=(i,j,k)=>{v.set(i*w/2,j*h/2,k*d/2).applyEuler(e);return [x+v.x,y+v.y,z+v.z]}
  for(const [a,b] of [[[0,0,1],[1,0,0]],[[0,0,-1],[-1,0,0]],[[1,0,0],[0,0,-1]],[[-1,0,0],[0,0,1]]]){
   const g=(s,t)=>f(a[0]+b[0]*s,t,a[2]+b[2]*s)
   quad([g(-1,-1),g(1,-1),g(1,1),g(-1,1)],color,{seg:1.2,...o})
  }
  quad([f(-1,1,1),f(1,1,1),f(1,1,-1),f(-1,1,-1)],color,{seg:1.2,...o})
  quad([f(-1,-1,-1),f(1,-1,-1),f(1,-1,1),f(-1,-1,1)],color,{seg:1.2,...o})
 }
 // 回転体。profileは [半径,高さ,色?]。sxで長円、leanで傾ける。
 function lathe(x,y,z,profile,color,{n=12,kind=0,mark=0,raw=false,sx=1,sz=1,turn=0,pitch=0,roll=0,band=null}={}){
  color=hex(color)
  const e=new T.Euler(pitch,turn,roll,'YXZ'),v=new T.Vector3(),s0=P.length/3,m=profile.length
  for(let j=0;j<m;j++){
   const [r,h,k]=profile[j],p=profile[Math.max(0,j-1)],q=profile[Math.min(m-1,j+1)],dr=q[0]-p[0],dh=q[1]-p[1],l=Math.hypot(dr,dh)||1
   for(let i=0;i<=n;i++){
    const t=i/n*tau,ca=Math.cos(t),sa=Math.sin(t)
    v.set(r*sa*sx,h,r*ca*sz).applyEuler(e);const pt=[x+v.x,y+v.y,z+v.z]
    v.set(dh/l*sa,-dr/l,dh/l*ca).applyEuler(e)
    let c=k!==undefined?hex(k):color
    if(band)c=band(j,i,c)||c
    vertex(pt,[v.x,v.y,v.z],kind*4,mark,c,raw)
   }
  }
  for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const k=s0+j*(n+1)+i;I.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}
 }
 function rod(a,b,r,color,o={}){
  const d=sub(b,a),l=Math.hypot(...d),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...unit(d))),e=new T.Euler().setFromQuaternion(q,'YXZ')
  lathe(a[0],a[1],a[2],[[r,0],[r,l]],color,{n:o.n||6,...o,turn:e.y,pitch:e.x,roll:e.z})
 }
 // 円板に絵を割り付ける。皿・銅鑼・円卓用。
 function plate(x,y,z,r,name,{turn=0,pitch=0,roll=0,n=28,color=[1,1,1],kind=K.art,raw=false,rings=2}={}){
  const e=new T.Euler(pitch,turn,roll,'YXZ'),v=new T.Vector3(),s0=P.length/3,R=rects[name]
  v.set(0,0,1).applyEuler(e);const m=[v.x,v.y,v.z]
  for(let j=0;j<=rings;j++)for(let i=0;i<=n;i++){
   const t=i/n*tau,f=j/rings;v.set(r*f*Math.cos(t),r*f*Math.sin(t),0).applyEuler(e)
   vertex([x+v.x,y+v.y,z+v.z],m,kind*4+(R[0]+R[2])/2+(R[2]-R[0])/2*f*Math.cos(t),(R[1]+R[3])/2-(R[3]-R[1])/2*f*Math.sin(t),hex(color),raw)
  }
  for(let j=0;j<rings;j++)for(let i=0;i<n;i++){const k=s0+j*(n+1)+i;I.push(k,k+n+1,k+n+2,k,k+n+2,k+1)}
 }
 function mesh(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
  g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name=name
  return m
 }
 return {room,lit,quad,tile,wall,flat,box,lathe,rod,plate,mesh,count:()=>I.length/3}
}
