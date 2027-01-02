// 休憩所2の石の日よけの車路側にある、むき出しの砂地。
// 位置: 大阪市の2025年の空中写真（車路の砂利と石の列の間に幅約2mの淡い茶色の帯）と、360度実写536（会場の方位320〜335度）。
// 色: 空中写真と実写536の両方で、手前の舗装より赤みと黄みが強く、ほぼ同じか少し明るい。2つの比の中間を使った。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {road} from './ext-c-one.js'
// 車路側の縁と、石の列の側の縁。同じ数の点を向かい合わせに並べる。
export const low=[[-231.2,-279],[-228.3,-276],[-225,-273.7],[-222.5,-271.5],[-220,-269.8],[-216.1,-266.6]]
export const high=[[-230.6,-278.6],[-228.5,-277.8],[-225,-276.1],[-222.4,-274],[-219.4,-271],[-215.3,-268]]
export const sand=[.465,.440,.430]
export function inside(x,z){
 const q=[...low,...[...high].reverse()];let c=false
 for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[d,e]=q[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}
 return c
}
const wave=(x,z)=>Math.sin(x*3.1+z*1.7)*.5+Math.sin(x*7.3-z*5.9)*.3+Math.sin(x*17+z*13)*.2
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
// 密な低木を外す。実写536に見える草のまばらな株として、1%ほどを残す。
export function sandBeds(cells){
 const N=40,own=(x,z)=>inside(x,z)&&hash(Math.round(x*5),Math.round(z*5))>.012
 for(const t of cells.values()){
  if(t.shadowOnly||t.x+8<-232||t.x>-214||t.z+8<-280||t.z>-266)continue
  let any=false
  for(let i=0;i<N*N;i++)if(own(t.x+i%N/5+.1,t.z+Math.floor(i/N)/5+.1)){any=true;t.data[4*i+1]=0;t.data[4*i+2]=0;if(t.grass)t.grass[i]=0}
  if(!any)continue
  const limit=t.bankLimit
  t.bankLimit=rows=>{
   if(limit)rows=limit(rows)
   const keep=[];for(let i=0;i<rows.length;i+=9)if(!own(rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
   return keep.length===rows.length?rows:new Float32Array(keep)
  }
 }
}
export function sandBank(scene,light,ground){
 const N=72,R=8,P=[],F=[],at=(l,t)=>{const d=t*(l.length-1),i=Math.min(l.length-2,Math.floor(d)),k=d-i;return [l[i][0]+(l[i+1][0]-l[i][0])*k,l[i][1]+(l[i+1][1]-l[i][1])*k]}
 for(let i=0;i<=N;i++){
  const a=at(low,i/N),b=at(high,i/N)
  for(let j=0;j<=R;j++){
   // 両側の縁は約15cmの幅で波打たせ、砂地は石の側へ緩く上がる。
   const e=j===0?-.12*wave(a[0],a[1]):j===R?.18*wave(b[0],b[1]):0,k=j/R,w=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=k+e/w
   const x=a[0]+(b[0]-a[0])*s,z=a[1]+(b[1]-a[1])*s
   P.push([x,ground(x,z)+.06+.09*k*k+.012*wave(x*1.7,z*1.7)*Math.min(1,k*6),z])
  }
 }
 for(let i=0;i<N;i++)for(let j=0;j<R;j++){const p=i*(R+1)+j,q=p+R+1;F.push(p,p+1,q,q,p+1,q+1)}
 const mid=F.length/2-F.length/2%6,[a,b,c]=F.slice(mid,mid+3).map(i=>P[i])
 if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0)for(let i=0;i<F.length;i+=3)[F[i+1],F[i+2]]=[F[i+2],F[i+1]]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.setIndex(F);g.computeVertexNormals()
 g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap(([x,,z])=>[11+x*.001,z]),2))
 g.setAttribute('color',new T.Float32BufferAttribute(P.flatMap(([x,,z])=>sand.map(v=>v*(1+.05*wave(x*.6,z*.6)))),3))
 const m=road(accessMaterials(light).pavement,0,0,1);m.polygonOffsetFactor=-4;m.polygonOffsetUnits=-24
 const o=new T.Mesh(g,m);o.name='石の日よけの西の砂地';scene.add(o)
}
