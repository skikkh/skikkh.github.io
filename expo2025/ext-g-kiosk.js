// 休憩所3の北の折れ屋根（48-0）の足元と、高床の棟（20-1）の屋根の黄色い面。区域G。
// 円い床の中心と半径は、弧の5本の柱から求めた（残差3mm以内。中心は屋根の支柱と一致）。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'

const centre=[66.96,-36.08],N=64
const slab=[.60,.61,.61],mint=[.396,.855,.757],yellow=[.66,.585,.265]
// 売店のまわりの黒い舗装の縁。東の4点は前庭の舗装（ext-g-courts.js）と同じ点でつながる
export const seam=[[61,-31.5],[64.9,-29.6],[70.4,-30.6],[73.3,-34.6],[75.3,-39.2]]
const rest=[[73.6,-43],[71.2,-47.4],[66.8,-45.7],[66.7,-42.6],[64.4,-41.1],[60.1,-42.7],[56.1,-41],[51.9,-38.4],[54.4,-34]]
// 中心から見た向きで輪切りにし、4点の面だけで敷く。どの面も重ねないので、距離で入れ替わらない
const edge=[...rest,...seam],angle=([x,z])=>Math.atan2(z-centre[1],x-centre[0])
const turns=[...Array.from({length:N},(_,i)=>(i/N*2-1)*Math.PI),...edge.map(angle)].sort((a,b)=>a-b).filter((t,i,l)=>!i||t-l[i-1]>1e-4)
const on=(r,t)=>[centre[0]+r*Math.cos(t),centre[1]+r*Math.sin(t)]
const reach=t=>{const c=Math.cos(t),s=Math.sin(t);let far=0
 edge.forEach(([ax,az],i)=>{const [bx,bz]=edge[(i+1)%edge.length],ex=bx-ax,ez=bz-az,d=c*ez-s*ex;if(Math.abs(d)<1e-9)return
  const px=ax-centre[0],pz=az-centre[1],r=(px*ez-pz*ex)/d,k=(px*s-pz*c)/d;if(r>0&&k>=-1e-6&&k<=1+1e-6)far=Math.max(far,r)})
 return on(far,t)}
export function kioskFloors(asphalt){
 const lift=.016,out=[]
 turns.forEach((a,i)=>{const b=turns[(i+1)%turns.length],strip=(tone,p,q)=>out.push([tone,[on(p,a),on(p,b),on(q,b),on(q,a)],lift])
  out.push([asphalt,[on(4.72,a),on(4.72,b),reach(b),reach(a)],lift],[slab,[centre,on(3.48,b),on(3.48,a)],lift])
  strip(mint,4.35,4.72);strip(asphalt,4.15,4.35);strip(slab,3.8,4.15);strip(mint,3.48,3.8)})
  // 空中写真では、黒い床は西と南へさらに続き、草の縁に直に接する。灰色の床は間に無い
 for(const q of verge)out.push([asphalt,q,lift])
 return out
}
const verge=[
 [[56.1,-41],[53.4,-41.6],[50.9,-39.6],[51.9,-38.4]],[[51.9,-38.4],[50.9,-39.6],[51.1,-35.4],[54.4,-34]],
 [[54.4,-34],[51.1,-35.4],[53.4,-32.8],[58.3,-29.9]],[[54.4,-34],[58.3,-29.9],[61,-31.5]],
 [[53.4,-41.6],[53,-44],[51.4,-43.2],[50.9,-39.6]],[[53,-44],[53.33,-46.03],[52.06,-48.32],[51.4,-43.2]]]
// 黒い床の南西の縁の外。草と低木。範囲は空中写真、株の並びと丈は近似
const bank=[[49.3,-44],[51.2,-43],[50.7,-39.6],[50.9,-35.2],[53.3,-32.5],[58,-29.6],[56.8,-28.2],[53.7,-25.8],[52,-20],[51,-13],[48.8,-13],[49,-22],[49.5,-30],[48.6,-36]]
export function kioskBank(scene,light,mobile){
 let s=48061;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
 const inside=(x,z)=>{let k=false;bank.forEach(([a,b],i)=>{const [c,d]=bank[(i+1)%bank.length];if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))k=!k});return k}
 const spots=(n,make)=>{const l=[];while(l.length<n){const x=48.6+9.4*r(),z=-44+31*r();if(inside(x,z))l.push([x,z,...make()])}return l}
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 for(const [name,geo,list]of [['休憩所3の売店の南の草',longTuft(false,true),spots(mobile?220:620,()=>[.24+.14*r(),.22+.3*r()])],['休憩所3の売店の南の低木',shrubTuft(0),spots(mobile?16:44,()=>[.3+.16*r(),.4+.35*r()])]]){
  const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
  const mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([x,z,w,h],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,-.02,z),q.setFromAxisAngle(up,i*2.4),new T.Vector3(w,h,w))))
  mesh.name=name;mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;scene.add(mesh)}
}
// 屋根の2つの面の高さ（測量の面の式に1.2cm足す）。棟は (59.1,-54) と (62.9,-46.2) を結ぶ
const west=(x,z)=>-10.4733+.22024*x-.10857*z,east=(x,z)=>31.1222-.26714*x+.12809*z
export function yellowRoof(scene,light){
 const P=[],J=[]
 for(const [h,ring] of [[west,[[59.137,-53.976],[60.83,-50.49],[56.443,-52.685]]],[east,[[59.137,-53.976],[60.339,-53.998],[63.595,-52.011],[64.962,-50.371],[60.83,-50.49]]]]){
  const o=P.length/3;for(const [x,z] of ring)P.push(x,h(x,z),z)
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])<0;J.push(o+a,o+(up?b:c),o+(up?c:b))}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setAttribute('color',new T.Float32BufferAttribute(P.map((_,i)=>yellow[i%3]),3));g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(17,null,[1,1,1],true));m.name='高床の棟の黄色い屋根';scene.add(m)
}
