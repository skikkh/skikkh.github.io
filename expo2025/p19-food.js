// P19 右棟の店 La Poutinerie。hall-p19.js から取り付ける。
import * as T from './lib/three.module.min.js'
import {local} from './hall-p19-kit.js'
import {Shop,Q,A} from './p19-food-kit.js'
import {interior,yard,spots} from './p19-food-room.js'
import {surface,power} from './p19-food-light.js'
import {shading} from './p19-food-shade.js'
import {shop,F,sw,se} from './p19-food-plan.js'
// 開ける面と、測量時の頂点 [s, 高さ, v]。入口の扉と敷居、敷居の下の帯、南西の開口の奥の板。
const known={46624:[280.340,2.462,63.998],46625:[280.340,2.462,63.998],46800:[279.412,.294,63.413],46801:[279.911,.294,63.414],46639:[279.911,.294,63.414],46644:[279.911,.294,63.414],46632:[274.788,2.646,61.027],46633:[274.788,2.646,61.027]}
const sill=[[63.41,-1],[65.68,-1],[65.68,.3],[63.41,.3]]
// 面番号の先頭の頂点が測量時と同じ位置にある時だけ、開口の加工を返す。合わなければ殻も床判定も変えない。
export function openings(mesh){
 const none={open:false,cuts:[],faces:[]};if(!mesh)return none
 const p=mesh.geometry.attributes.position,a=mesh.geometry.index.array
 for(const f in known){const q=a[f*3];if(q===undefined)return none;const [s,v]=local(p.getX(q),p.getZ(q)),k=known[f];if(Math.abs(s-k[0])+Math.abs(p.getY(q)-k[1])+Math.abs(v-k[2])>.06)return none}
 return {open:true,cuts:[46639,46644].map(face=>({face,axis:'v',hole:sill})),faces:[46624,46625,46800,46801,46632,46633]}
}
// 遠くから見た開口。店内を描かない間だけ、入口と布の位置を塞ぐ。
function screen(){
 const k=new Shop(),q=(v,y)=>[se(v,y),y,v],r=(s,y)=>[s,y,sw(s,y)+.03]
 k.poly([q(63.41,.03),q(65.68,.03),q(65.55,2.84),q(64.0,2.46)],[.42,.33,.24],Q.matte,A.room)
 k.poly([r(272.49,.29),r(275.02,.29),r(274.79,2.65),r(272.94,3.01)],[.95,.88,.76],Q.cloth,A.room)
 return k
}
export function installFood({open,light,mobile}){
 if(!open)return null
 const look=surface(light,mobile),room=screen(),far=room.x.length,offset=room.size,inside=interior(mobile),front=yard(mobile)
 // 遠景の板と店内を一つの形にまとめ、描く範囲だけを距離で替える。館の床の外では update が呼ばれないため、描画の直前に決める。
 for(const k of ['p','n','c','i'])for(const q of inside[k])room[k].push(q)
 for(const q of inside.x)room.x.push(offset+q)
 const kits=[room,front],near=mobile?48:70,eye=new T.Vector3()
 const meshes=kits.map((k,j)=>{const m=new T.Mesh(k.geometry(),look.material);m.name=['P19 店内','P19 店の前'][j];m.userData.group=56;m.castShadow=m.receiveShadow=false;return m})
 const shape=meshes[0].geometry;shape.setDrawRange(0,far)
 // 近づいてから、最初のこまで掲示の図、続く十数こまに分けて陰りの升目を一度だけ作る。組立の時間を増やさず、どのこまも長く止めない。
 let work=function*(){look.ready();yield;look.shade(yield* shading({p:shape.attributes.position.array,x:shape.index.array.subarray(far),i:shape.attributes.info.array},spots,power,F,mobile))}()
 meshes[0].onBeforeRender=(renderer,scene,camera)=>{
  eye.setFromMatrixPosition(camera.matrixWorld);const [s,v]=local(eye.x,eye.z),d=Math.hypot(s-279,v-64,(eye.y-F)*.7)
  if(d<near){shape.setDrawRange(far,Infinity);if(work?.next().done)work=null}else shape.setDrawRange(0,far)
 }
 let closed=false
 return {
  meshes,vertices:kits.reduce((n,k)=>n+k.size,0),triangles:kits.reduce((n,k)=>n+k.x.length/3,0),
  floor:shop,
  dispose(){if(closed)return;closed=true;work=null;look.dispose()}
 }
}
