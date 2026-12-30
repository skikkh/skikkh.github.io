// P36 北欧館の館内。近景の取付直前に一度だけ組み、既存の正面・裏面の専用処理はそのまま残す。
import {localAt,floorAt} from './hall-p36-plan.js'
import {printing} from './hall-p36-print.js'
import {finish} from './hall-p36-finish.js'
import {interior} from './hall-p36-build.js'
import {installFood} from './p36-food.js'
// 正面1階の壁・硝子・店舗の箱と、その範囲の内側だけを開ける。軒天（2.71m）と横材、隣館、床は触らない。
export function openFront(base){
 const {index,attributes:{position:p,venue}}=base.geometry,I=index.array,removed=[]
 for(let j=0;j<I.length;j+=3){
  if(I[j]===I[j+1]||venue.getX(I[j])!==73)continue
  let low=9,high=-9,near=9,far=-9,left=99,right=-99
  for(let k=0;k<3;k++){const v=I[j+k],y=p.getY(v),[u,w]=localAt(p.getX(v),p.getZ(v));low=Math.min(low,y);high=Math.max(high,y);near=Math.min(near,w);far=Math.max(far,w);left=Math.min(left,u);right=Math.max(right,u)}
  if(high>2.72||high-low<2.6||near<.88||far>2.7)continue
  if(left<-7.41||right>13.86)continue
  // 右の黒い板壁は外から見える既存の面を残し、開いた扉口の1.5mだけを抜く。
  if(near>2.48&&left>4.2&&(left<10.2||right>11.78))continue
  removed.push(j,I[j+1],I[j+2]);I[j+1]=I[j+2]=I[j]
 }
 if(removed.length)index.needsUpdate=true
 return removed
}
export function installHall({meshes,light,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-59-0')
 if(!base)throw Error('P36 の外殻が見つかりません')
 openFront(base)
 const {solid,glass,paper}=interior(),ink=printing(mobile)
 // 3階の飲食店と昇降機。内装を mesh にする前に、塞いでいる面を外してもらう。
 const food=installFood({base,solid,light,mobile})
 const parts=[solid.mesh(finish(light,ink),'P36 館内の部屋・展示台・階段'),paper.mesh(finish(light,ink),'P36 吊り紙の渦'),glass.mesh(finish(light,ink,true),'P36 館内の硝子')]
 parts[2].renderOrder=2
 meshes.push(...parts,...food.parts)
 return {
  floor(x,z,eye){const [u,w]=localAt(x,z),y=food.floor(u,w,eye);return y===undefined?floorAt(u,w,eye):y},
  update(camera,seconds){
   // 離れた場所や上空では、外壁に隠れる館内を描かない。
   const [u,w]=localAt(camera.position.x,camera.position.z),d=Math.hypot(Math.max(-7.7-u,0,u-14),Math.max(-w,0,w-28.6))
   const show=d<46&&camera.position.y<19
   for(const part of parts)part.visible=show
   parts[1].visible=show&&(w>-14&&d<16)
   food.update(camera,u,w,seconds)
  },
  dispose(){ink.dispose();food.dispose()}
 }
}
