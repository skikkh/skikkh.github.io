import {POSTS,LAMPS,LAMP_TOP,postAt,underRoof} from './ext-b-cloth-roof.js'
// 86-5 W76。RL-out54・55と点群で揃う広場側の柱。
// 柱頭は、布の屋根の下面の高さに合わせる。
// 草地の縁から、柱の頭を外へ引く斜めの控え柱（公式VR 580番と、来場者の昼の動画の両方に2本）。足元は白い円い金具。
const struts=[[-342.2,78.3,-344.9,78.75],[-341.8,73.35,-344.035,73.44]]
export function fukuColumns(kit){
  const radius=.057,sides=12
  const points=[],faces=[]
  const lens=[],lit=[]
  for(const [n,at] of POSTS.entries()){
    const [x,under,z]=postAt(...at),lamp=LAMPS.includes(n),h=lamp?LAMP_TOP:under
    if(lamp)lamps(x,h,z)
    const start=points.length
    for(let i=0;i<sides;i++){
      const angle=2*Math.PI*i/sides
      const a=radius*Math.cos(angle),b=radius*Math.sin(angle)
      points.push([x+a,-.026,z+b],[x+a,h,z+b])
      const p=start+2*i,q=start+2*((i+1)%sides)
      faces.push(p,p+1,q,q,p+1,q+1)
    }
    kit.collide([x-radius,z],[x+radius,z],2*radius)
  }
  // 柱の上の投光器2台。1台は下へ、もう1台は屋根の裏へ向く。向きは動画の見え方からの推定。
  function lamps(x,h,z){
    const m=Math.hypot(x+354.1,z-74.3),v=[-(z-74.3)/m,0,(x+354.1)/m]
    for(const [s,dir] of [[-1,[-.12,-.97,-.2]],[1,[.62,.50,.60]]]){
      const c=[x+v[0]*s*.17,h-.14,z+v[2]*s*.17],l=Math.hypot(...dir),d=dir.map(k=>k/l),p0=Math.hypot(d[0],d[2]),p=[-d[2]/p0,0,d[0]/p0]
      const q=[d[1]*p[2]-d[2]*p[1],d[2]*p[0]-d[0]*p[2],d[0]*p[1]-d[1]*p[0]],N=12
      const ring=(t,r,to)=>{const f=to.length;for(let i=0;i<N;i++){const a=2*Math.PI*i/N;to.push([0,1,2].map(k=>c[k]+d[k]*t+r*(Math.cos(a)*p[k]+Math.sin(a)*q[k])))}return f}
      const both=(a,b,c,d,to)=>to.push(a,b,c,a,c,d,a,c,b,a,d,c)
      const R=[[-.17,.055],[-.17,.066],[-.03,.066],[-.025,.058],[-.01,.058],[-.005,.072],[.16,.072],[.16,.064]].map(([t,r])=>ring(t,r,points))
      for(let k=1;k<R.length;k++)for(let i=0;i<N;i++){const j=(i+1)%N;both(R[k-1]+i,R[k-1]+j,R[k]+j,R[k]+i,faces)}
      for(let i=1;i+1<N;i++)faces.push(R[0],R[0]+i,R[0]+i+1,R[0],R[0]+i+1,R[0]+i)
      const g=ring(.152,.064,lens);for(let i=1;i+1<N;i++)lit.push(g,g+i,g+i+1,g,g+i+1,g+i)
      // 柱とつなぐ短い腕
      const a=points.length;for(const [e,y]of [[0,-.02],[0,.02],[1,.02],[1,-.02]])points.push([x+v[0]*s*(e?.12:.05),h-.14+y,z+v[2]*s*(e?.12:.05)]);both(a,a+1,a+2,a+3,faces)
    }
  }
  for(const [x0,z0,x1,z1] of struts){
    const h=(underRoof(x1,z1)??3)-.18,dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,h,dz),r=.038,start=points.length
    // 軸に直交する2本の向き
    const m=Math.hypot(dx,dz),p=[-dz/m,0,dx/m],q=[-dx*h/(m*l),m/l,-dz*h/(m*l)]
    for(let i=0;i<sides;i++){
      const angle=2*Math.PI*i/sides,o=[0,1,2].map(k=>r*(Math.cos(angle)*p[k]+Math.sin(angle)*q[k]))
      points.push([x0+o[0],o[1]+.02,z0+o[2]],[x1+o[0],h+o[1],z1+o[2]])
      const a=start+2*i,b=start+2*((i+1)%sides);faces.push(a,b,a+1,b,b+1,a+1)
    }
    const c=points.length;points.push([x0,.075,z0])
    for(let i=0;i<sides;i++){const angle=2*Math.PI*i/sides;points.push([x0+.17*Math.cos(angle),.075,z0+.17*Math.sin(angle)],[x0+.17*Math.cos(angle),0,z0+.17*Math.sin(angle)])}
    for(let i=0;i<sides;i++){const a=c+1+2*i,b=c+1+2*((i+1)%sides);faces.push(c,b,a,a,b,a+1,b,b+1,a+1)}
    kit.collide([x0-.12,z0],[x0+.12,z0],.24)
  }
  // 右の口の先を、売店の屋根の上から突き上げる短い柱と、四方の控えの綱（動画 eKdufRjREC8 のリングの上から、Jpl8EsuNpAQ）。位置は写真からの推定。
  {
    const [x,h,z]=postAt(-345.5,63.5),base=3.3
    const rod=(a,b,r)=>{
      const d=b.map((v,k)=>v-a[k]),l=Math.hypot(...d),m=Math.hypot(d[0],d[2]),p=m>1e-6?[-d[2]/m,0,d[0]/m]:[1,0,0]
      const q=[(d[1]*p[2]-d[2]*p[1])/l,(d[2]*p[0]-d[0]*p[2])/l,(d[0]*p[1]-d[1]*p[0])/l],start=points.length,n=r>.03?sides:5
      for(let i=0;i<n;i++){const t=2*Math.PI*i/n,o=[0,1,2].map(k=>r*(Math.cos(t)*p[k]+Math.sin(t)*q[k]));points.push(a.map((v,k)=>v+o[k]),b.map((v,k)=>v+o[k]))}
      for(let i=0;i<n;i++){const e=start+2*i,f=start+2*((i+1)%n);faces.push(e,e+1,f,f,e+1,f+1,e,f,e+1,f,f+1,e+1)}
    }
    rod([x,base,z],[x,h,z],.075)
    for(const [dx,dz] of [[.55,-.95],[-.75,-.8],[-.95,.35],[.2,-1.1]])rod([x+dx,base,z+dz],[x,h-.25,z],.011)
  }
  kit.surface(points,faces,0xede9dc,'普通')
  kit.surface(lens,lit,0xfffaf0,'普通')
}
