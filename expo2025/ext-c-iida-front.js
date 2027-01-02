// 飯田グループ館（W04）の前庭。青い床、アスファルト、館の東側の長い斜路、二段の植え床、黒い箱。
// 元の3Dは、床が灰色がかった青で、手前は全部砂色の舗装、斜路と二段の植え床は無く、庇の柱が実物に無い手前の列に立っていた。
// 寸法: 大阪市の2025年の空中写真、360度実写 525・526・527・528・529 を会場の座標で重ねた交点。誤差は約0.3〜0.5m。
// 色: 青い床とアスファルトは、来場者の写真（2025年6月20日、晴れ）、360度実写527（朝）、空中写真の3種類。アスファルトは共通の表の値。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {workbench} from './facility-kit.js'
import {part,road} from './ext-c-one.js'
export const toWorld=(u,v)=>[-162.26+.8735437*u+.4867457*v,-333.41-.4867457*u+.8735437*v]
const sat=v=>Math.min(1,Math.max(0,v)),RISE=.768
// 館の軸の座標(u,v)で、青い床の手前の縁と、斜路の左右の縁。
export const edge=u=>23.6+.1*u
export const grade=(u,v)=>RISE*sat((edge(u)-v)/14.496)
export const FOOT=31.5,HEAD=7.9,rampLeft=v=>17.95+.075*(FOOT-v),rampRight=v=>rampLeft(v)+2.1
export const rampRise=v=>RISE*sat((FOOT-v)/(FOOT-11.05))
export const onRamp=(u,v)=>v<=FOOT&&v>=HEAD&&u>=rampLeft(v)&&u<=rampRight(v)
const cross=[8.35,edge(8.35)-14.496],side=v=>[rampLeft(v),v],V1=11.05
// 青い床。手前は一枚の斜面、奥は水平。
export const slope=[[-6.962,edge(-6.962)],cross,side(V1),side(25.42)]
export const top=[cross,[9.612,8.848],[16.554,3.851],[22.1,3.851],[rampRight(HEAD),HEAD],side(HEAD),side(V1)]
export const ramp=[[FOOT,V1],[V1,HEAD]].map(([a,b])=>[[rampLeft(a),a],[rampRight(a),a],[rampRight(b),b],[rampLeft(b),b]])
// 手前の低い縁（植え床の外側）と、館名の壁から続く上の縁
export const curbLow=[[-36.3,22.6],[-6.98,edge(-6.98)]],curbHigh=[[-35.4,20.8],[-6.98,21.05]]
const TAR=[.353,.370,.384],BLUE=[.400,.560,.840],R=340.2
export function asphalt(){
 const ring=[];for(let x=-181.4;x<=-128.2;x+=2.8)ring.push([x,-Math.sqrt(R*R-x*x)])
 ring.push([-127.3,-315.4],[-130.3,-321.75],[-133.4,-326.3],toWorld(rampRight(20.4),20.4),toWorld(rampRight(FOOT),FOOT),toWorld(rampLeft(FOOT),FOOT),toWorld(...side(25.42)),toWorld(...slope[0]),toWorld(...curbLow[1]),toWorld(...curbLow[0]))
 return ring
}
export function iidaGround(scene,light,ground){
 const P=[],U=[],C=[],N=[],J=[]
 const lay=(points,tone)=>{
  const from=P.length/3
  for(const [x,y,z]of points){P.push(x,y,z);C.push(...tone);U.push(11+x*.001,z);N.push(0,1,0)}
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(points.map(p=>new T.Vector2(p[0],p[2])),[])){
   const [p,q,r]=[points[a],points[b],points[c]],up=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])
   J.push(from+a,...(up>0?[from+b,from+c]:[from+c,from+b]))
  }
 }
 lay(asphalt().map(([x,z])=>[x,ground(x,z)>.02?.012:ground(x,z)+.012,z]),TAR)
 // 近くで目地つきの床に替わるので、ここの青は2.5cm低く敷く。
 const blue=(ring,y)=>lay(ring.map(([u,v])=>{const [x,z]=toWorld(u,v);return [x,y(u,v)-.025,z]}),BLUE)
 blue(slope,grade);blue(top,()=>RISE);for(const r of ramp)blue(r,(u,v)=>rampRise(v)+.03)
 const g=new T.BufferGeometry()
 for(const [k,a,n]of [['position',P,3],['uv',U,2],['color',C,3],['normal',N,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
 g.setIndex(J)
 const m=road(accessMaterials(light).pavement,0,0,1);m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-4
 const floor=new T.Mesh(g,m);floor.name='飯田グループ館の前の舗装';scene.add(floor)
 return floor
}
const arc=[];for(let x=-174;x<=-156;x+=2)arc.push([x,-Math.sqrt(343*343-x*x)])
export const ropes=[arc,[[-150.4,-307.3],[-150.8,-308.7],[-150.8,-310.8]],[[-146.8,-309],[-147.3,-310.2],[-148.6,-312.5],[-149.3,-314.3],[-150,-316.1]],[[-145.3,-311.4],[-143.2,-311.2],[-141.2,-311.2],[-139.4,-312.1],[-137.6,-313]]]
export const crate=[[-132.75,-313.97],[-133.675,-317.552]]
export function iidaFront(scene,light,ground){
 iidaGround(scene,light,ground)
 const kit=workbench(scene,light,'飯田グループ館の斜路と植え床の縁',-150,-315,42,ground)
 const at=(u,v,y)=>{const [x,z]=toWorld(u,v);return [x,y,z]}
 // 斜路の両側の白い縁と、東側のガラスの手すり、西側の鋼の手すり。
 const N=9,step=(FOOT-HEAD)/N
 for(let i=0;i<N;i++){
  const a=FOOT-i*step,b=a-step
  for(const [f,o,w]of [[rampRight,.07,.14],[rampLeft,-.06,.11]]){
   const p=at(f(a)+o,a,0),q=at(f(b)+o,b,0)
   const s=(k,h)=>{const [x1,,z1]=p,[x2,,z2]=q,l=Math.hypot(x2-x1,z2-z1),nx=-(z2-z1)/l*k,nz=(x2-x1)/l*k;return [[x1+nx,rampRise(a)+h,z1+nz],[x2+nx,rampRise(b)+h,z2+nz]]}
   const box=(k,lo,hi,c)=>{const [A,B]=s(-k,lo),[D,E]=s(-k,hi),[F,G]=s(k,hi),[H,I]=s(k,lo);const V=[A,B,D,E,F,G,H,I],K=[0,1,3,0,3,2,2,3,5,2,5,4,4,5,7,4,7,6,0,2,4,0,4,6,1,7,5,1,5,3];kit.surface(V,K,c,'普通');kit.surface(V,K.toReversed(),c,'普通')}
   box(w/2,-.12-rampRise(b),.09,0xd9dadb)
   if(f===rampRight){
    const [A,B]=s(0,.09),[D,E]=s(0,1.0)
    // 厚みの代わりに、表と裏を別の面にする。
    kit.surface([A,B,E,D],[0,1,2,0,2,3],0x4a666e,'色ガラス');kit.surface([A,B,E,D],[0,2,1,0,3,2],0x4a666e,'色ガラス')
    kit.pipe(D,E,.022,0xb9bcbf,'普通',8)
    if(!i)kit.pipe(A,D,.02,0xb9bcbf,'普通',8)
   }else for(const h of [.62,.86])kit.pipe(s(0,h)[0],s(0,h)[1],.02,0xc6c9cb,'普通',8)
   if(f===rampLeft)kit.pipe(s(0,.05)[0],s(0,.86)[0],.022,0xc6c9cb,'普通',8)
  }
 }
 const flat=(u,v)=>toWorld(u,v)
 // 植え床の手前の低い縁、上の縁、その間の土の斜面
 kit.strip(flat(...curbLow[0]),flat(...curbLow[1]),-.05,.13,.14,0xcfd1d2,'普通',true)
 kit.strip(flat(...curbHigh[0]),flat(...curbHigh[1]),.2,.84,.14,0xcfd1d2)
 kit.strip(flat(...curbHigh[0]),flat(curbLow[0][0],curbLow[0][1]),-.05,.13,.14,0xcfd1d2)
 const bed=[at(-35.4,22.58,.10),at(-7.1,22.80,.10),at(-6.1,21.8,.78),at(-7,21.1,.78),at(-35.35,20.86,.78)]
 for(const F of [[0,1,3,0,3,4,1,2,3]]){kit.surface(bed,F,0x5a5140,'普通');kit.surface(bed,F.toReversed(),0x5a5140,'普通')}
 // 斜路の脇の黒い箱（幅0.65m、長さ3.7m、高さ2.43m）。何の設備かは未確認。面は縦の継ぎ目で4枚に割れる。
 const [a,end]=crate,d=[-.25,-.968]
 kit.strip(a,end,.05,2.43,.65,0x44474a,'普通',true)
 for(let i=1;i<4;i++){const c=[a[0]+d[0]*.925*i,a[1]+d[1]*.925*i];kit.box(c[0],1.24,c[1],.662,2.40,.008,Math.atan2(d[1],d[0])+Math.PI/2,0x121315)}
 // 来場者の列を分ける白い鎖の柵。空中写真に写る白い点の並び。
 for(const line of ropes)line.forEach(([x,z],i)=>{
  const y=ropeFloor(x,z)
  kit.pipe([x,y,z],[x,y+.04,z],.13,0xd6d7d8,'普通',12);kit.pipe([x,y+.04,z],[x,y+.94,z],.02,0xeceded,'普通',8)
  if(!i)return
  const [u,v]=line[i-1],h=ropeFloor(u,v),q=t=>[u+(x-u)*t,h+(y-h)*t+.92-.22*4*t*(1-t),v+(z-v)*t]
  for(let k=0;k<6;k++)kit.pipe(q(k/6),q((k+1)/6),.011,0xf2f1ec,'普通',5)
 })
 const item=kit.end()
 item.group.traverse(m=>{if(m.name!=='色ガラス')return
  part(m.material,'色ガラス');m.material.transparent=true;m.castShadow=false})
 return item
}
export const ropeFloor=(x,z)=>{const a=x+162.26,b=z+333.41,u=.8735437*a-.4867457*b,v=.4867457*a+.8735437*b;return onRamp(u,v)?rampRise(v):v<edge(u)?grade(u,v):0}
