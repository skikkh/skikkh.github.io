// W05 ORA外食パビリオン「宴～UTAGE～」の館内。2025年4月13日〜20日の姿を対象にする。
// 1階の店頭・柱・照明は feast.js の既設を使い、出入口、階段、エレベーター前、2階と通行だけを足す。
import * as T from './lib/three.module.min.js'
import {builder,plan,front,local} from './hall-w05-parts.js'
import {sheet} from './hall-w05-print.js'
import {lower} from './hall-w05-lower.js'
import {plaza} from './hall-w05-plaza.js'
import {upper} from './hall-w05-upper.js'
import {walkway} from './hall-w05-walk.js'

// 開いた扉に当たる既設の建具と、階段の上に重なる1階の天井・梁。
// 位置は宴の立面座標。色や形は変えず、該当する個体の行列だけを離脱時まで差し替える。
function openings(scene){
 const kit=scene.children.find(o=>o.name==='庇と入口　W05')
 if(!kit)return null
 const saved=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
 const near=(a,b,e=.004)=>Math.abs(a-b)<e
 const doors=[[6.119,1.0662],[14.6875,.98175]]
 let hidden=0,cut=0
 for(const mesh of kit.children){
  if(!mesh.isInstancedMesh)continue
  let touched=false
  for(let i=0;i<mesh.count;i++){
   const at=i*16,a=mesh.instanceMatrix.array
   const x=a[at+12],y=a[at+13],z=a[at+14]
   if(y<.3||y>4.95||z>.05||z< -26.5)continue
   let next=null
   for(const [x0,w]of doors){
    if(x<x0+.04||x>x0+2*w-.04||z< -.13)continue
    const leaf=near(y,1.659)&&near(z,-.096)||near(y,.531)&&near(z,-.098)||near(y,1.634)&&near(z,-.111)
     ||near(y,1.48)&&near(z,.027)||(near(y,1.195)||near(y,1.752))&&near(z,-.019)
    if(leaf)next='扉'
   }
   m.fromArray(a,at).decompose(p,q,s)
   const [b,d]=front(x,z)
   if(near(y,4.91)&&s.x>17&&s.z>23)next='天井'
   else if(near(y,4.708)&&s.x>16&&d>6&&d<10.3)next='梁'
   else if(near(y,4.557)&&s.x>16&&d>6&&d<10.3)next='梁'
   if(!next)continue
   saved.push([mesh,i,Array.from(a.subarray(at,at+16))])
   if(next==='扉'){m.makeScale(0,0,0).setPosition(x,y,z);hidden++}
   else{
    // 階段の上だけ左端を右へ寄せる。右端は動かさない。
    const left=next==='天井'?2.4:2.3,right=b+s.x/2,mid=(left+right)/2
    const [X,Z]=plan(mid,d),[x0,z0]=plan(b,d),n=[.5561566070270916,.8310775105007434]
    const dx=X-x0,dz=Z-z0
    p.x+=n[1]*dx-n[0]*dz;p.z+=n[0]*dx+n[1]*dz
    s.x=right-left;m.compose(p,q,s);cut++
   }
   mesh.setMatrixAt(i,m);touched=true
  }
  if(touched)mesh.instanceMatrix.needsUpdate=true
 }
 return {hidden,cut,restore(){
  for(const [mesh,i,v]of saved){
   if(!mesh.instanceMatrix.array)continue
   mesh.instanceMatrix.array.set(v,i*16);mesh.instanceMatrix.needsUpdate=true
  }
  saved.length=0
 }}
}
export function installHall({meshes,light,mobile}){
 const o=builder(),route=walkway()
 lower(o,route)
 plaza(o,route,mobile)
 upper(o,route,mobile)
 const paper=sheet(mobile),center=[...plan(9.4,11)]
 const added=o.finish(light,paper.texture)
 for(const mesh of added){
  if(mesh.name.endsWith('印刷面'))paper.watch(mesh,[center[0],0,center[1]])
  meshes.push(mesh)
 }
 let gate,closed=false
 return {
  floor:route.floor,
  update(camera){
   if(closed)return
   if(!gate){
    let scene=added[0].parent
    while(scene?.parent)scene=scene.parent
    if(scene)gate=openings(scene)
   }
   // 2階は屋外から見えない。階段の近くか上階にいるときだけ描く。
   const {x,y,z}=camera.position,[b,d]=local(x,z)
   const inside=b> -1&&b<19.6&&d> -1&&d<34&&y<9.6
   const show=inside&&(y>3.1||b<8.5&&d<13)
   for(const mesh of added)if(mesh.name.includes('上階'))mesh.visible=show
  },
  dispose(){
   if(closed)return
   closed=true
   gate?.restore();gate=null
   for(const mesh of added)mesh.onBeforeRender=()=>{}
   paper.dispose()
  }
 }
}
