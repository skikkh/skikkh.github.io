// 土の峡谷と文明の森の間の車路（リングの北）。舗装の色の境、両脇の縁石、停止線、中央の破線、東の砂利の帯。
// 位置: 360度実写536（会場の方位320度の高精細の切り出し）で線と縁の足元を読み、大阪市の2025年の空中写真に重ねて確かめた。両者の差は約0.5m以内。
// 路面の字「止まれ」は ext-l-lane-words.js（担当L）。
// 色: 手前は奥より明るい青灰色、縁石はその手前より明るく、砂利は手前よりわずかに暗い灰色。360度実写536と空中写真の両方で同じ順。
import * as T from './lib/three.module.min.js'
import {plainFloor} from './ext-c-uzbek-front.js'
import {accessMaterials} from './service-lanes.js'
import {near} from './ext-c-india-lane.js'
import {road} from './ext-c-one.js'
import {laneWords} from './ext-l-lane-words.js'
const C=-.637,S=-.771
// r は会場の中心から道に沿うm、u は左右（正が東）。
export const place=(r,u)=>[r*C-u*S,r*S+u*C]
const Q=C*C+S*S
export const polar=([x,z])=>[(x*C+z*S)/Q,(z*C-x*S)/Q]
// 元の車路（service-lanes.js の22番）の両端 [r, 西, 東]。
export const edge=[[341.08,-3.81,3.03],[348.5,-5.99,1.14],[367.83,-12.25,-4.94]]
export const side=(r,k)=>{let j=1;while(j<edge.length-1&&r>edge[j][0])j++;const a=edge[j-1],b=edge[j];return a[k]+(b[k]-a[k])*(r-a[0])/(b[0]-a[0])}
// 手前の端は門の線（340.16）のすぐ内側。元の車路は341.08から。
// 舗装の色の境。西の端と東の端で少しずれる。
export const from=340.25,border=[360.7,361.8]
const inner=[[341.08,2.05],[343.6,1],[351.15,-.84],[362.3,-4.05]]
export const curb=r=>{let j=1;while(j<inner.length-1&&r>inner[j][0])j++;const a=inner[j-1],b=inner[j];return a[1]+(b[1]-a[1])*(r-a[0])/(b[0]-a[0])}
// 実写536と空中写真では、縁石は手前の舗装よりわずかに明るいだけ。
export const kerb=[.475,.525,.580],gravel=[.400,.420,.435],white=[.80,.80,.785]
export const stop=[[-219.62,-263.92],[-218.02,-265.55]]
export const dashes=[[[-217.85,-262.73],[-217.03,-262.29]],[[-219.61,-263.87],[-218.85,-263.46]],[[-221.25,-264.91],[-220.58,-264.6]],[[-223.3,-266.3],[-222.5,-265.84]],[[-225.1,-267.44],[-224.36,-267.05]],[[-226.96,-268.64],[-226.23,-268.27]],
 ...Array.from({length:4},(_,i)=>[[-228.62-i*1.66,-269.78-i*1.13],[-227.89-i*1.66,-269.38-i*1.13]])]
// 砂利の帯の東の縁（文明の森の植え床の下へ少し入る）。
export const bank=[[-216.2,-266.4],[-218.6,-268.3],[-222.2,-271.6],[-224.7,-274.8],[-228.6,-277],[-231,-279],[-235.2,-279.9]]
const strip=([p,q],w)=>{const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),n=[-d[1]/l*w/2,d[0]/l*w/2];return [[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]],[q[0]-n[0],q[1]-n[1]],[p[0]-n[0],p[1]-n[1]]]}
// 面 [角4つ(x,z), 色, 高さ]
export function faces(){
 const out=[],n=14
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n,west=t=>from+(border[0]-from)*t,east=t=>from+(border[1]-from)*t
  const W=t=>place(west(t),side(west(t),1)),E=t=>place(east(t),side(east(t),2)),mid=t=>{const p=W(t),q=E(t);return [(p[0]+q[0])/2,(p[1]+q[1])/2]}
  out.push([[W(a),mid(a),mid(b),W(b)],near,.016],[[mid(a),E(a),E(b),mid(b)],near,.016])
  out.push([[place(east(a),curb(east(a))),E(a),E(b),place(east(b),curb(east(b)))],kerb,.020])
  const l=(t,d)=>place(west(t),side(west(t),1)+d)
  out.push([[l(a,.22),l(a,.55),l(b,.55),l(b,.22)],kerb,.020])
 }
 out.push([strip(stop,.27),white,.024])
 for(const d of dashes)out.push([strip(d,.15),white,.024])
 return out
}
export function forestLane(scene,light,ground){
 const P=[],K=[],J=[],U=[]
 for(const [q,tone,y]of faces()){
  const o=P.length/3,area=q.reduce((s,[x,z],i)=>{const [a,b]=q[(i+1)%4];return s+x*b-a*z},0)
  for(const [x,z]of q){P.push(x,ground(x,z)+y,z);U.push(11+x*.001,z);K.push(...tone)}
  J.push(...(area<0?[0,1,2,0,2,3]:[0,2,1,0,3,2]).map(i=>i+o))
 }
 // 路面の「止まれ」（担当L）。同じ面にまとめ、描く回数を増やさない。
 const word=laneWords(),start=P.length/3
 for(const [x,z]of word.pts){P.push(x,ground(x,z)+.026,z);U.push(11+x*.001,z);K.push(...white)}
 J.push(...word.faces.map(i=>i+start))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=plainFloor(light);m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-18
 const floor=new T.Mesh(g,m);floor.name='土の峡谷の東の車路の舗装と縁石と線';scene.add(floor)
 const N=60,R=5,V=[],F=[]
 const total=bank.slice(1).reduce((s,p,i)=>[...s,s[i]+Math.hypot(p[0]-bank[i][0],p[1]-bank[i][1])],[0])
 const along=t=>{const d=t*total.at(-1);let j=1;while(j<total.length-1&&d>total[j])j++;const k=(d-total[j-1])/(total[j]-total[j-1]),a=bank[j-1],b=bank[j];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
 for(let i=0;i<=N;i++){
  const r=342.2+(367.5-342.2)*i/N,p=place(r,side(r,2)-.02),q=along(i/N)
  for(let j=0;j<=R;j++){const k=j/R,x=p[0]+(q[0]-p[0])*k,z=p[1]+(q[1]-p[1])*k;V.push([x,ground(x,z)+(j?.05:.022)+.02*Math.sin(Math.PI*k),z])}
 }
 for(let i=0;i<N;i++)for(let j=0;j<R;j++){const p=i*(R+1)+j,q=p+R+1;F.push(p,p+1,q,q,p+1,q+1)}
 const [a,b,c]=F.slice(0,3).map(i=>V[i]),up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
 if(up<0)for(let i=0;i<F.length;i+=3)[F[i+1],F[i+2]]=[F[i+2],F[i+1]]
 const G=new T.BufferGeometry()
 G.setAttribute('position',new T.Float32BufferAttribute(V.flat(),3));G.setIndex(F);G.computeVertexNormals()
 G.setAttribute('uv',new T.Float32BufferAttribute(V.flatMap(([x,,z])=>[11+x*.001,z]),2));G.setAttribute('color',new T.Float32BufferAttribute(V.flatMap(()=>gravel),3))
 const M=road(accessMaterials(light).pavement,0,0,2.8);M.polygonOffsetFactor=-3;M.polygonOffsetUnits=-16
 const stones=new T.Mesh(G,M);stones.name='土の峡谷の東の車路の砂利';scene.add(stones)
}
