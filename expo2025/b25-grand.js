// B25-2 グランドフードコート（風の広場マーケットプレイスD、会場25-2）。近景に入ったときだけ作る店内と入口。
// 既存の正面の壁は、戸の間口だけを抜く。ガラスの面は外から見る間はそのまま、店内に入ると外が見えるように休ませる。
import * as T from './lib/three.module.min.js'
import {kit} from './b25-grand-kit.js'
import {art} from './b25-grand-print.js'
import {room,ceiling,shell,counters} from './b25-grand-room.js'
import {seats,hanging,queue,entrance,facing} from './b25-grand-seats.js'
import {access,door,facade,inside,toFront,toHall} from './b25-grand-plan.js'

// 正面の下段の壁（元の面234・235）だけを、間口の外・ガラスの範囲・無地の壁に切り分ける。
export function openFront(base){
 const {attributes:{position:p,uv,venue},index}=base.geometry,I=index.array,solid=[],glazed=[];let count=0
 const cut=(poly,f)=>{
  const a=[],b=[]
  for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length],m=f(u),n=f(v);(m>=0?a:b).push(u);if(m>=0!==n>=0){const c=u.map((x,j)=>x+(v[j]-x)*m/(m-n));a.push(c);b.push(c)}}
  return [a,b]
 }
 for(let t=0;t<I.length;t+=3){
  if(I[t]===I[t+1])continue
  const v=[0,1,2].map(k=>{const i=I[t+k],x=p.getX(i),z=p.getZ(i),[s,d]=toHall(x,z),[a,q]=toFront(s,d);return [a,p.getY(i),q,x,z,uv.getX(i),uv.getY(i),venue?venue.getX(i):0]})
  if(!v.every(c=>Math.abs(c[2]-facade.q)<.012&&c[1]<facade.top+.01&&c[0]>facade.a0-.02&&c[0]<facade.a1+.02))continue
  if(Math.max(...v.map(c=>c[0]))<facade.a1-.02)continue
  I[t+1]=I[t+2]=I[t];count++
  // 無地の壁、ガラスの範囲、戸の間口の順に分ける。
  let [rest,wall]=cut(v,c=>c[0]-facade.glass);if(wall.length>2)solid.push(wall)
  for(const f of [c=>c[0]-door.a0,c=>door.a1-c[0],c=>door.top-c[1]]){if(rest.length<3)break;const [a,b]=cut(rest,f);if(b.length>2)glazed.push(b);rest=a}
 }
 if(!count)return null
 index.needsUpdate=true
 const make=(list,name)=>{
  const P=[],U=[],V=[]
  for(const poly of list)for(let i=2;i<poly.length;i++)for(const c of [poly[0],poly[i-1],poly[i]]){P.push(c[3],c[1],c[4]);U.push(c[5],c[6]);V.push(c[7])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(venue)g.setAttribute('venue',new T.BufferAttribute(new venue.array.constructor(V),1,venue.normalized))
  g.computeBoundingSphere();const m=new T.Mesh(g,base.material);m.name=name;m.userData.group=25;return m
 }
 return {count,solid:make(solid,'B25-2 正面の無地の壁'),glazed:make(glazed,'B25-2 正面のガラスの外観')}
}
export function installHall({meshes,light,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-25-0'),opened=base&&openFront(base)
 const q=kit(mobile),sheets={},print=name=>sheets[name]||=q.print(...art[name])
 facing(q,print);const outer=q.parts.length
 entrance(q,print);room(q);ceiling(q);shell(q,print);counters(q,print);seats(q);hanging(q,print);queue(q)
 const {list,dispose}=q.finish(light),veil=list[outer-1],rooms=list.slice(outer)
 meshes.push(...list)
 if(opened){meshes.push(opened.solid,opened.glazed);meshes.grandFood=true}
 let last
 // 外からは開いた戸の口だけから中が見える。遠い間は店内を描かず、暗い面で口をふさぐ。
 function update(camera){
  const {x,y,z}=camera.position,[s,t]=toHall(x,z),[a,q]=toFront(s,t)
  const within=y<5.4&&inside(s,t)&&q>facade.q,span=last===undefined?46:last&2?50:44
  const near=within||q<1.5&&Math.hypot(a-24.4,q,y-1.6)<span,state=(within?1:0)|(near?2:0)
  if(state===last)return
  last=state;veil.visible=!near;for(const m of rooms)m.visible=near
  if(opened)opened.glazed.visible=!within
 }
 return {floor:access,update,dispose}
}
