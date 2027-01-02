// 大阪ヘルスケアパビリオンの水盤を囲む、継ぎ目の無い白い床。3Dでは敷石のままだった。
// 外の縁は大阪市の2025年の空中写真、色と継ぎ目の無いことは空中写真（日なた）と協会の360度実写 145・146番（曇り）で確かめた。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {outlines} from './osaka.js'
// 水面に重なる所は、下の withoutPools で水際の線に沿って切り抜く。
// 外の縁（敷石との境）を西から東へ、続けて水盤と館の下を戻る。
const EDGE=[[307.7,-179.5],[307.5,-176.5],[308.25,-173],[310.5,-170],[313.5,-167.5],[316.75,-165.5],[320.5,-164],[324.5,-163.25],[328.5,-163.1],[332.2,-163.2],[335,-161.5],[338,-159.75],[340.5,-158],[342.25,-156],[344,-154.25],[346.5,-153.25],[349.5,-153.25],[352.25,-154],[354,-155.25],[356,-156.1],[358.5,-156.1],[360.25,-155],[362,-153],[364,-151.75],[366.25,-151.1],[369,-151.5],[371.5,-152.75],[373.5,-155],[375,-158],[375.75,-161.5],[376,-164.5]]
const BACK=[[371,-163],[366,-158],[358,-159.5],[350,-159],[345,-162],[341,-165],[334,-168.6],[326,-168.6],[318,-170],[312.5,-175],[311,-179.5]]
const flat=a=>a.reduce((s,p,i)=>{const q=a[(i+1)%a.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2
// 凸多角形 a を、点 p から q への線で二つに分ける。keep=1 は左、-1 は右。
const cut=(a,p,q,keep)=>{
 const d=c=>keep*((q[0]-p[0])*(c[1]-p[1])-(q[1]-p[1])*(c[0]-p[0])),out=[]
 a.forEach((c,i)=>{const e=a[(i+1)%a.length],u=d(c),v=d(e);if(u>=0)out.push(c);if(u*v<0){const t=u/(u-v);out.push([c[0]+t*(e[0]-c[0]),c[1]+t*(e[1]-c[1])])}})
 return out
}
function withoutPools(pieces){
 const waters=outlines.flatMap(path=>{
  const a=path.map(p=>[p.x,p.z])
  return T.ShapeUtils.triangulateShape(a.map(p=>new T.Vector2(...p)),[]).map(t=>{const w=t.map(i=>a[i]);return flat(w)<0?w.reverse():w}).filter(w=>flat(w)>1e-6)
 })
 waters.push(LINE)
 for(const w of waters){
  const [x0,x1,z0,z1]=[Math.min(...w.map(p=>p[0])),Math.max(...w.map(p=>p[0])),Math.min(...w.map(p=>p[1])),Math.max(...w.map(p=>p[1]))]
  pieces=pieces.flatMap(a=>{
   if(a.every(p=>p[0]<=x0)||a.every(p=>p[0]>=x1)||a.every(p=>p[1]<=z0)||a.every(p=>p[1]>=z1))return [a]
   const left=[];let rest=a
   for(let i=0;i<w.length&&rest.length>2;i++){const p=w[i],q=w[(i+1)%w.length],o=cut(rest,p,q,-1);if(o.length>2&&Math.abs(flat(o))>1e-7)left.push(o);rest=cut(rest,p,q,1)}
   return rest.length>2&&Math.abs(flat(rest))>1e-7?left:[a]
  })
 }
 return pieces
}
export function healthApron(ring,light){
 const name='大阪ヘルスケアパビリオン 水盤のまわりの白い床'
 if(ring.some(m=>m.name===name))return
 // 縁をなめらかにつなぐ。
 const curve=new T.CatmullRomCurve3(EDGE.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal').getPoints(120).map(p=>[p.x,p.z])
 const loop=[...curve,...BACK],P=[],C=[],U=[],I=[]
 const tiles=T.ShapeUtils.triangulateShape(loop.map(q=>new T.Vector2(...q)),[]).map(t=>t.map(i=>loop[i]))
 for(const a of withoutPools(tiles)){
  if(flat(a)>0)a.reverse()
  const n=P.length/3
  for(const [x,z]of a){P.push(x,LEVEL,z);C.push(...TONE);U.push(.02,10)}
  for(let k=2;k<a.length;k++)I.push(n,n+k-1,n+k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
 const mat=accessMaterials(light).pavement;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-4
 const m=new T.Mesh(g,mat);m.name=name;ring.push(m)
}
// 入口へ向かう点字の4本の筋（osaka-court.js、幅26cm）。床に隠れないよう、少し広い幅で切り抜く。
const LINE=(()=>{
 const [x,z,u,v]=[334.98,-168.58,-.3365,.9417],a=[[0,.17],[7,.17],[7,-.17],[0,-.17]].map(([s,w])=>[x+u*s-v*w,z+v*s+u*w])
 return flat(a)<0?a.reverse():a
})()
const LEVEL=.012,TONE=[.80,.80,.80]
