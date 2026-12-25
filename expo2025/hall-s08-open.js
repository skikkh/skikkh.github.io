// S08 の開口。館自身の面だけを対象に、既存の頂点属性を保ったまま扉の範囲を切り抜く。
import * as T from './lib/three.module.min.js'
import {local} from './hall-s08-plan.js'
const HALL=30 // model/facades.dat の頂点属性 venue。ベルギー館の区画。
// 吹き抜けの閉じた扉葉と、2階窓辺の両端を塞いでいた仮の見込みを外す。
export function openHeart(mesh){
 if(!mesh)return 0
 const g=mesh.geometry,I=g.index.array,p=g.attributes.position,keep=[];let gone=0
 for(let i=0;i<I.length;i+=3){
  let a=0,b=0,y=0;for(let k=0;k<3;k++){const v=I[i+k],[m,n]=local(p.getX(v),p.getZ(v));a+=m/3;b+=n/3;y+=p.getY(v)/3}
  // 扉葉・召し合わせ・引手・注意印。枠と天井灯は残す。
  const leaf=(d,u,w)=>d>4.62&&d<4.76&&Math.abs(u)<w-.02&&y<2.672
  const closed=leaf(-a,b,.96)||leaf(.5*a+.8660254*b,-.8660254*a+.5*b,1.03)
  // 両端の扉枠と開いた扉葉(東西6.80～6.93m)は残し、仮の奥の面だけを外す。
  const stub=a>4.8&&a<7.2&&Math.abs(b)>2.44&&Math.abs(b)<4.7&&y>4.85&&y<9.1&&!(b<0&&a>6.8&&a<6.95&&b>-3.4)
  if(closed||stub)gone++;else keep.push(I[i],I[i+1],I[i+2])
 }
 g.setIndex(new T.BufferAttribute(new I.constructor(keep),1));return gone
}
export function carve(mesh,boxes){
 if(!mesh)return 0
 const g=mesh.geometry,I=g.index.array,p=g.attributes.position,venue=g.attributes.venue,extra=[],out=[],L=new Map()
 const at=i=>{if(!L.has(i)){const [a,b]=local(p.getX(i),p.getZ(i));L.set(i,{id:i,v:[a,b,p.getY(i)]})}return L.get(i)}
 let cut=0
 const join=(u,v,t)=>{const m={id:p.count+extra.length,v:u.v.map((x,k)=>x+(v.v[k]-x)*t),u,w:v,t};extra.push(m);return m}
 for(let i=0;i<I.length;i+=3){
  const tri=[at(I[i]),at(I[i+1]),at(I[i+2])]
  if(venue&&venue.getX(I[i])!==HALL){out.push(I[i],I[i+1],I[i+2]);continue}
  let list=[tri],hit=false
  for(const c of boxes){
   const next=[]
   for(const poly of list){
    if([0,1,2].some(k=>Math.max(...poly.map(q=>q.v[k]))<=c[2*k]+1e-5||Math.min(...poly.map(q=>q.v[k]))>=c[2*k+1]-1e-5)){next.push(poly);continue}
    hit=true;let rest=poly
    for(let k=0;k<3&&rest.length>2;k++)for(const [s,w] of [[-1,-c[2*k]],[1,c[2*k+1]]]){
     const inside=[],outside=[],gap=q=>s*q.v[k]-w
     for(let j=0;j<rest.length;j++){const u=rest[j],v=rest[(j+1)%rest.length],e=gap(u),f=gap(v);(e>0?outside:inside).push(u);if((e>0)!==(f>0)){const m=join(u,v,e/(e-f));inside.push(m);outside.push(m)}}
     if(outside.length>2)next.push(outside);rest=inside
    }
   }
   list=next
  }
  if(hit)cut++
  for(const poly of list)for(let k=2;k<poly.length;k++)out.push(poly[0].id,poly[k-1].id,poly[k].id)
 }
 if(!cut)return 0
 for(const [key,A] of Object.entries(g.attributes)){
  const m=A.itemSize,old=A.array,B=new old.constructor((A.count+extra.length)*m);B.set(old)
  for(const {id,u,w,t} of extra)for(let k=0;k<m;k++)B[id*m+k]=B[u.id*m+k]+(B[w.id*m+k]-B[u.id*m+k])*t
  g.setAttribute(key,new T.BufferAttribute(B,m,A.normalized))
 }
 const N=p.count+extra.length>65535?Uint32Array:I.constructor;g.setIndex(new T.BufferAttribute(new N(out),1));return cut
}
