// 円形の広場の東、柄入りの塀の前にある植え込みの島。低木の茂みを外し、短い芝の低い築山と、縁の赤みのある砕石にする。
// 輪郭は大阪市の2025年の空中写真（1画素約0.4m）、草の丈と縁は協会の360度実写 296-3・296-4・297-3。誤差は0.5m前後。木は元の2株のまま。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
const N=40
const edge=[[-684.1,-370.7],[-685,-371.7],[-686.5,-370.7],[-688,-368.5],[-689.2,-366.7],[-689.7,-364.5],[-689.2,-363.8],[-687.5,-364.7],[-685.3,-365.8],[-684.3,-367.7]]
// 角のない閉じた線。
const ring=[]
for(let i=0;i<edge.length;i++){
  const [a,b,c,d]=[-1,0,1,2].map(k=>edge[(i+k+edge.length)%edge.length])
  for(let k=0;k<5;k++){const t=k/5;ring.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t)))}
}
const inside=(x,z)=>{let k=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
const away=(x,z)=>{
  let d=99
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[j],u=ring[i][0]-a,v=ring[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-t*u,z-b-t*v))}
  return d
}
// 元の植え床の升は、輪郭の外1.6mまでをこの島の物として置き換える。塀の側（北西）は0.6mで止める。
export function islandLawn(cells,last){
  for(const t of cells.values()){
    if(t.shadowOnly||t.x+8<-692||t.x>-682||t.z+8<-374||t.z>-362)continue
    const own=(x,z)=>inside(x,z)||away(x,z)<1.6
    let any=false
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1,k=4*i
      if(!own(x,z))continue
      any=true
      if(t.grass)t.grass[i]=0
      if(!inside(x,z)){
        if(t.data[k]||last)(t.interior??=new Uint8Array(N*N))[i]=2
        t.data[k]=t.data[k+1]=t.data[k+2]=t.data[k+3]=0
        continue
      }
      const d=away(x,z),s=Math.max(0,Math.min(1,(d-.5)/1.5)),g=(Math.imul(Math.round(x*5),73856093)^Math.imul(Math.round(z*5),19349663))>>>0
      const f=.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6)
      if(last)t.data[k+2]=Math.max(1,Math.round(16*s*s*(3-2*s)))
      t.data[k]=60<<2|3
      t.data[k+1]=Math.round(8+9*f*(.55+.45*(g%97)/96))
      t.data[k+3]=20
      ;(t.interior??=new Uint8Array(N*N))[i]=1
    }
    if(any&&t.bank){const keep=[];for(let i=0;i<t.bank.length;i+=9)if(!own(t.bank[i],t.bank[i+2]))for(let j=0;j<9;j++)keep.push(t.bank[i+j]);t.bank=keep}
  }
}
// 縁の砕石。幅約0.4m。
export function islandRim(scene,light,ground){
  const P=[],U=[],C=[],J=[],n=ring.length
  ring.forEach(([x,z],i)=>{
    const [a,b]=ring[(i+n-1)%n],[c,d]=ring[(i+1)%n],l=Math.hypot(c-a,d-b),u=(b-d)/l,v=(c-a)/l,s=inside(x+u*.2,z+v*.2)?1:-1
    for(const [w,h]of [[-.1,.01],[.34,.035]]){const X=x+s*u*w,Z=z+s*v*w;P.push(X,ground(X,Z)+h,Z);U.push(11+X*.001,Z);C.push(.60,.565,.625)}
  })
  const at=i=>[P[3*i],P[3*i+2]]
  const tri=(a,b,c)=>{const [p,q,r]=[at(a),at(b),at(c)];J.push(a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[b,c]:[c,b]))}
  for(let i=0;i<n;i++){const a=2*i,b=2*((i+1)%n);tri(a,b,b+1);tri(a,b+1,a+1)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
  g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
  const m=accessMaterials(light).pavement;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
  const o=new T.Mesh(g,m);o.name='円形の広場の東の島の縁の砕石';scene.add(o)
  return o
}
