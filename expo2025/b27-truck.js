// アリーナ北（風の広場⑪）の販売車4台、列、卓、返却台。客側だけを会場へ足す。
// 床の高さと既存の歩行は変えず、物に触れる所と従業員の場所だけを進入不可で返す。
import {kit} from './b27-truck-kit.js'
import {carKit,kukuruCar,lapoppoCar,krungtepCar,redCar} from './b27-truck-cars.js'
import {yard} from './b27-truck-yard.js'
import {toWorld,toYard,floorAt,touching,body,eyeHeight} from './b27-truck-plan.js'
export {places,cars,zones,stops,toWorld,toYard} from './b27-truck-plan.js'
const [cx,cz]=toWorld(4,-40)
export function installHall({meshes,light,mobile=false}){
 const q=kit(mobile),g=carKit(q)
 kukuruCar(q,g);lapoppoCar(q,g);krungtepCar(q,g);redCar(q,g);yard(q,g)
 const made=q.finish(light),list=made.list,near=mobile?70:110
 let seen=false,closed=false,caught=null
 for(const m of list)m.visible=false
 meshes.push(...list)
 function update(camera){
  if(closed)return
  const p=camera.position??camera,d=Math.hypot(p.x-cx,p.z-cz)
  // 前回の続きなどで、読み込む前に車のある所へ立っていたときは、外へ出るまでだけ周りを通す。
  if(Math.abs(p.y-eyeHeight)<.4){const q=toYard(p.x,p.z);caught=touching(...q,body-.02)?q:null}else caught=null
  // 看板の画布は、近づいて表示する直前に一度だけ描く。会場の初回の読込には加えない。
  if(d<near+14)made.draw()
  if(d<(seen?near+4:near)!==seen)show(!seen)
 }
 // 表示を切り替えたときは、車と傘の影も描き直させる。
 function show(on){if(seen===on)return;seen=on;for(const m of list)m.visible=on;light.nearChanged?.()}
 const free=(x,z)=>{const [u,v]=toYard(x,z);return Math.hypot(u-caught[0],v-caught[1])<1}
 return {
  floor:(x,z,eye)=>caught&&free(x,z)?undefined:floorAt(x,z,eye),update,list,used:made.used,
  dispose(){if(closed)return;show(false);closed=true;made.dispose()}
 }
}
