// X05 いのち動的平衡館 外皮の開口。戸Aと戸B、入口わきの細い溝の鉛直面だけを開け、
// 実物どおり屋根の輪から戸の脇まで1枚で下りる青い膜と、会場の地面へ続く斜路を同じ外装材で足す。
import * as T from './lib/three.module.min.js'
import {doorA,doorB,sleeveA,sleeveB,rampIn,rampOut,shell,within,toLine,curve} from './hall-x05-plan.js'
// 溝の北脚・先端・南脚の線。屋根の縁や隣の外壁は含めない。
const slot=[[[-69.19,118.85],[-69.54,119],[-71.77,119.46],[-74.21,120.56],[-74.54,122.13]],
 [[-74.54,122.13],[-74.16,122.46],[-73.82,122.1],[-73.46,121.75],[-73.08,121.43],[-72.68,121.13],[-72.27,120.85],[-71.85,120.61],[-71.41,120.41],[-70.96,120.26],[-70.51,120.16],[-70.09,120.14]],
 [[-74.54,122.13],[-74.24,122.55],[-74.16,122.46]]]
export const slotArea=[[-69.1,118.8],[-69.54,118.95],[-71.8,119.4],[-74.28,120.5],[-74.7,122.2],[-74.16,122.56],[-73.4,121.78],[-72.27,120.95],[-71.41,120.5],[-70.05,120.24]]
// 外側の膜が掛かる上の縁。北は高く、南は低い。
export const upper=[[-74.21,7.23,120.56],[-73,6.4,120],[-71.77,5.55,119.46],[-70.65,4.95,119.22],[-69.54,4.34,119],[-69.24,3.3,118.88],[-69.19,1.9,118.85],[-69.19,.4,118.85]]
export const lower=[[-74.54,5.54,122.13],[-73.55,4.88,121.84],[-72.68,3.98,121.13],[-71.5,3.12,120.44],[-70.51,2.94,120.16],[-70.16,2.4,120.14],[-70.09,1.5,120.14],[-70.09,.4,120.14]]
// 戸の開口の上端(床から2.35m)と、元の壁面の上の線。開口の上は元の外装と同じ材で残す。
export const HEAD=2.85
const headA=[[-69.33,3.08,116.13],[-69.99,3.58,116.99],[-70.59,4.15,117.79]],headB=[[-68.19,3.3,129.85],[-68.53,3.39,130.06],[-70.08,3.62,131.04],[-70.68,3.67,131.43]]
const edge=points=>curve(points,.24)
export function openSkin(meshes){
 const src=meshes.find(m=>m.userData.label==='3-88-0'),crown=src?.children.find(c=>c.name.startsWith('第18便095'))
 if(!src?.geometry.index)return
 const base=src.geometry,list=[base,...(crown?[crown.geometry]:[])]
 const roof=[],ground=[],e1=new T.Vector3(),e2=new T.Vector3(),n=new T.Vector3()
 let opened=0,blue,stone,near=1e9
 for(const g of list){
  const p=g.attributes.position,uv=g.attributes.uv,I=g.index.array
  for(let j=0;j<I.length;j+=3){
   const t=[I[j],I[j+1],I[j+2]]
   if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue
   const x0=p.getX(t[0]),z0=p.getZ(t[0])
   if(x0< -106||x0> -55||z0<106||z0>142)continue
   const v=t.map(i=>[p.getX(i),p.getY(i),p.getZ(i)])
   e1.set(v[1][0]-v[0][0],v[1][1]-v[0][1],v[1][2]-v[0][2]);e2.set(v[2][0]-v[0][0],v[2][1]-v[0][1],v[2][2]-v[0][2])
   n.crossVectors(e1,e2);const area=n.length();if(area<1e-9)continue;n.divideScalar(area)
   // 入り江の底に残る低い段(盛土の中)も外す
   if(g===base&&v.every(q=>q[1]<1.1&&q[0]< -73.4&&q[0]> -74.6&&q[2]>120.5&&q[2]<122.6)){I[j+1]=I[j+2]=I[j];opened++;continue}
   const steep=Math.abs(n.y),x=(v[0][0]+v[1][0]+v[2][0])/3,y=(v[0][1]+v[1][1]+v[2][1])/3,z=(v[0][2]+v[1][2]+v[2][2])/3
   if(steep<.05&&x> -75&&x< -67.5){
    const on=line=>v.every(q=>toLine(q[0],q[2],line)<.05)
    const door=on(doorA)||on(doorB),wall=!door&&slot.some(on)
    if(door||wall){
     // 北脚の青い面(膜の色)だけを見本にする
     if(wall&&!blue&&v.some(q=>Math.hypot(q[0]+71.77,q[1]-5.55,q[2]-119.46)<.06)&&v.some(q=>Math.hypot(q[0]+74.21,q[1]-7.23,q[2]-120.56)<.06))blue=[uv.getX(t[0]),uv.getY(t[0])]
     I[j+1]=I[j+2]=I[j];opened++
     continue
    }
   }
   if(steep>.12&&y>2&&(within(shell,x,z)||toLine(x,z,doorA)<.5||toLine(x,z,doorB)<1.15)&&!within(slotArea,x,z)&&!v.some(q=>Math.hypot(q[0]+75.2,q[1]-6.77,q[2]-122.95)<.06))roof.push(v)
   if(g===base&&steep>.6&&y<1.1&&y>.02&&x> -70.6&&x< -57.5&&z>115.8&&z<134.6)ground.push(v)
   if(g===base&&steep>.9&&y>.35&&y<.5){const d=Math.hypot(x+59.6,z-117.4);if(d<near){near=d;stone=[uv.getX(t[0]),uv.getY(t[0])]}}
  }
  g.index.needsUpdate=true
 }
 if(crown&&blue)extend(crown.geometry,blue,stone||blue)
 return {opened,roof,ground:heights(ground,[-70.6,-57.5],[115.8,134.6],.2,Math.max),ceiling:heights(roof,[-103,-62],[109,138],.25,Math.min)}
}
function extend(g,blue,stone){
 const P=Array.from(g.attributes.position.array),U=Array.from(g.attributes.uv.array),N=Array.from(g.attributes.normal.array),J=Array.from(g.index.array)
 const a=edge(upper),b=edge(lower),n=26,m=9,first=P.length/3
 const at=(q,t)=>{const f=t*(q.length-1),i=Math.min(q.length-2,Math.floor(f)),u=f-i;return q[i].map((v,k)=>v+(q[i+1][k]-v)*u)}
 const rows=Array.from({length:n+1},(_,i)=>{
  const s=i/n,A=at(a,s),B=at(b,s)
  // 張った膜なので中央がわずかに沈む。戸の脇の鉛直部は平らに納める。
  const sag=.16*Math.sin(Math.PI*Math.min(1,s*1.35))
  return Array.from({length:m+1},(_,j)=>{const t=j/m,k=sag*4*t*(1-t);return [A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-k,A[2]+(B[2]-A[2])*t]})
 })
 const add=(rows,uv,up)=>{
  const o=P.length/3,h=rows.length,w=rows[0].length
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
   const l=rows[i][Math.max(0,j-1)],r=rows[i][Math.min(w-1,j+1)],d=rows[Math.max(0,i-1)][j],e=rows[Math.min(h-1,i+1)][j]
   const u=[r[0]-l[0],r[1]-l[1],r[2]-l[2]],v=[e[0]-d[0],e[1]-d[1],e[2]-d[2]]
   let q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...q)||1
   const f=(q[1]*up<0?-1:1)/L
   P.push(...rows[i][j]);U.push(...uv);N.push(q[0]*f,q[1]*f,q[2]*f)
  }
  for(let i=0;i<h-1;i++)for(let j=0;j<w-1;j++){const k=o+i*w+j;J.push(k,k+w,k+1,k+1,k+w,k+w+1)}
 }
 add(rows,blue,1)
 // 斜路。高い側は既存の舗装の縁の下へ少し差し込み、低い側は地面へ薄く終える。
 const ramp=(q,high)=>{
  const lift=(p,o,y,t)=>[p[0]+(o[0]-p[0])*t,y,p[1]+(o[1]-p[1])*t]
  const top=[lift(q[0],q[3],high[0],-.05),lift(q[1],q[2],high[1],-.05)],end=[lift(q[3],q[0],.006,0),lift(q[2],q[1],.006,0)]
  add([top,end],stone,1)
  for(const [i,k] of [[0,0],[1,1]])add([[top[i],end[k]],[[top[i][0],-.02,top[i][2]],[end[k][0],-.02,end[k][2]]]],stone,1)
 }
 for(const [q,uv] of [[headA,[.7895,.299]],[headB,[-5,.4655]]])add([q.map(p=>[p[0],HEAD,p[2]]),q],uv,1)
 // 戸の前の見込みの床。外壁の青が回り込んでいた面を舗装で覆う。
 for(const [q,r,y] of [[doorA,sleeveA,.534],[doorB,sleeveB,.474]])add([q.map(p=>[p[0],y,p[1]]),r.map(p=>[p[0],y,p[1]])],stone,1)
 ramp(rampIn,[.418,.418]);ramp(rampOut,[.288,.158])
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(J)
 g.computeBoundingSphere();g.userData.x05=first
}
// 三角面を上から見た格子へ落とす。戻り値は双線形で読む高さ(なければ代わりの値)。
function heights(faces,[x0,x1],[z0,z1],step,pick){
 const w=Math.ceil((x1-x0)/step)+1,h=Math.ceil((z1-z0)/step)+1,grid=new Float32Array(w*h).fill(NaN)
 for(const [a,b,c] of faces){
  const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue
  const i0=Math.max(0,Math.ceil((Math.min(a[0],b[0],c[0])-x0)/step-.02)),i1=Math.min(w-1,Math.floor((Math.max(a[0],b[0],c[0])-x0)/step+.02))
  const k0=Math.max(0,Math.ceil((Math.min(a[2],b[2],c[2])-z0)/step-.02)),k1=Math.min(h-1,Math.floor((Math.max(a[2],b[2],c[2])-z0)/step+.02))
  for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){
   const x=x0+i*step,z=z0+k*step,s=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,t=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d
   if(s< -.002||t< -.002||s+t>1.002)continue
   const y=s*a[1]+t*b[1]+(1-s-t)*c[1],o=i+w*k
   grid[o]=Number.isNaN(grid[o])?y:pick(grid[o],y)
  }
 }
 return function(x,z,other){
  const u=(x-x0)/step,v=(z-z0)/step,i=Math.floor(u),k=Math.floor(v)
  if(i<0||k<0||i>=w-1||k>=h-1)return other
  let sum=0,weight=0
  for(let b=0;b<2;b++)for(let a=0;a<2;a++){
   const y=grid[i+a+w*(k+b)];if(Number.isNaN(y))continue
   const f=(a?u-i:1-u+i)*(b?v-k:1-v+k)+1e-6;sum+=y*f;weight+=f
  }
  return weight>.02?sum/weight:other
 }
}
