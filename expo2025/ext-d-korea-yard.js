// 韓国館の南の設備置き場。白い低い囲い、箱形の設備4つ、室外機の列4本。
// 位置と大きさは大阪市の空中写真（1画素約33cm、誤差は約0.4m）。囲いの高さ1.55mと箱の高さ2.3mは、協会の360度実写361番から測った。
// 室外機の高さと1台の幅は会場のほかの室外機に合わせた推定。
import * as T from './lib/three.module.min.js'
const A=[.86763,.49722],N=[-.49722,.86763]
// 囲いの角 [X, Z]
export const fence=[[96.7,-186.3],[90.0,-169.9],[108.6,-168.1]]
// 箱 [中心X, 中心Z, 館の壁に沿う長さ, 奥行, 高さ]
export const boxes=[[97.9,-178.7,4.5,5.2,2.3],[96.6,-172.1,4.5,3.0,2.2],[110.0,-173.9,2.8,4.6,2.3],[112.5,-172.2,1.7,3.6,2.3],[115.0,-171.0,1.8,3.4,2.3]]
// 室外機の列 [中心X, 中心Z]。1列7台
export const rows=[[104.6,-178.7],[104.3,-176.6],[103.5,-174.75],[102.3,-172.45]]
const unit=1.24,count=7
const local=(x,z,c)=>{const a=x-c[0],b=z-c[1];return [a*A[0]+b*A[1],a*N[0]+b*N[1]]}
export function koreaYardBlocked(x,z){
 if(x<89||x>118||z< -188||z> -167)return false
 for(const b of boxes){const [u,v]=local(x,z,b);if(Math.abs(u)<b[2]/2+.25&&Math.abs(v)<b[3]/2+.25)return true}
 for(const r of rows){const [u,v]=local(x,z,r);if(Math.abs(u)<unit*count/2+.25&&Math.abs(v)<.65)return true}
 for(let i=0;i+1<fence.length;i++){const [p,q]=[fence[i],fence[i+1]],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)<.3)return true}
 return false
}
export function koreaYard(scene,light,ground){
 const P=[],K=[],I=[]
 const face=(q,c)=>{const k=P.length/3;for(const p of q){P.push(...p);K.push(...c)}for(let i=1;i+1<q.length;i++)I.push(k,k+i,k+i+1)}
 // 中心c、壁に沿う向きeの箱。底は描かない
 const box=(c,e,u0,u1,v0,v1,y0,y1,t,top=t)=>{const f=[-e[1],e[0]],p=(u,v,y)=>[c[0]+e[0]*u+f[0]*v,y,c[1]+e[1]*u+f[1]*v]
  face([p(u0,v1,y0),p(u1,v1,y0),p(u1,v1,y1),p(u0,v1,y1)],t);face([p(u1,v0,y0),p(u0,v0,y0),p(u0,v0,y1),p(u1,v0,y1)],t)
  face([p(u1,v1,y0),p(u1,v0,y0),p(u1,v0,y1),p(u1,v1,y1)],t);face([p(u0,v0,y0),p(u0,v1,y0),p(u0,v1,y1),p(u0,v0,y1)],t)
  face([p(u0,v1,y1),p(u1,v1,y1),p(u1,v0,y1),p(u0,v0,y1)],top);return p}
 const white=[.80,.81,.81],seam=[.50,.51,.52],kerb=[.60,.59,.57],shell=[.70,.71,.70],dark=[.10,.105,.11],steel=[.52,.53,.53]
 for(let i=0;i+1<fence.length;i++){
  const p=fence[i],q=fence[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),e=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=Math.round(l/1.8),w=l/n
  for(let j=0;j<n;j++){const c=[p[0]+e[0]*w*(j+.5),p[1]+e[1]*w*(j+.5)],G=ground(...c)
   box(c,e,-w/2,w/2,-.11,.11,G-.05,G+.12,kerb);box(c,e,-w/2+.012,w/2-.012,-.025,.025,G+.12,G+1.52,white);box(c,e,-w/2-.012,-w/2+.012,-.032,.032,G+.12,G+1.55,seam);box(c,e,-w/2,w/2,-.032,.032,G+1.52,G+1.55,white)}
 }
 for(const [x,z,l,d,h]of boxes){const G=ground(x,z),c=[x,z]
  box(c,A,-l/2,l/2,-d/2,d/2,G+.10,G+h-.06,shell,white);box(c,A,-l/2-.04,l/2+.04,-d/2-.04,d/2+.04,G+h-.06,G+h,white);box(c,A,-l/2+.05,l/2-.05,-d/2+.05,d/2-.05,G-.05,G+.10,kerb)
  // 1.1mごとの板の継ぎ目
  const n=Math.round(l/1.1),m=Math.round(d/1.1);for(let i=1;i<n;i++)for(const s of[-1,1])box(c,A,-l/2+l*i/n-.008,-l/2+l*i/n+.008,s*d/2-.004,s*d/2+.004,G+.10,G+h-.06,seam)
  for(let i=1;i<m;i++)for(const s of[-1,1])box(c,A,s*l/2-.004,s*l/2+.004,-d/2+d*i/m-.008,-d/2+d*i/m+.008,G+.10,G+h-.06,seam)}
 for(const c of rows){const G=ground(...c)
  for(const v of[-.27,.27])box(c,A,-unit*count/2,unit*count/2,v-.05,v+.05,G-.03,G+.10,steel)
  for(let i=0;i<count;i++){const u=(i-(count-1)/2)*unit,a=.58,d=.385,y0=G+.10,y1=G+1.68,p=box(c,A,u-a,u+a,-d,d,y0,y1,shell)
   // 前後の吸い込みの網と、上の2つの羽根の口
   for(const s of[-1,1]){const v=s*(d+.003),q=(U,y)=>p(U,v,y),r=[q(u-a+.05,y0+.42),q(u+a-.05,y0+.42),q(u+a-.05,y1-.10),q(u-a+.05,y1-.10)];face(s>0?r:r.reverse(),dark)
    for(let k=1;k<6;k++)box(c,A,u-a+.05,u+a-.05,s*(d+.003)-.004,s*(d+.003)+.004,y0+.42+k*.17,y0+.435+k*.17,steel)}
   for(const o of[-.29,.29]){const ring=(r,y,t)=>face(Array.from({length:14},(_,k)=>{const w=-k/14*6.28319;return p(u+o+Math.cos(w)*r,Math.sin(w)*r,y)}).reverse(),t);ring(.265,y1+.004,steel);ring(.245,y1+.007,dark);ring(.075,y1+.010,shell)}
  }}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
 const m=light.material(0,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(g,m);o.name='韓国館の南の設備置き場';o.castShadow=o.receiveShadow=true;scene.add(o)
}
