// 北欧館3階「The Nordic Food Bar（ザ・ノルディック・フード・バー）」と、1階から上がる昇降機。
// 館の内装を mesh にする前に呼び、外殻と館内の塞いでいる面を外して同じ位置に実物の作りを置く。
import {matrix,localAt} from './hall-p36-plan.js'
import {F,G,EYE,cab,deck,elevator,foodFloor} from './p36-food-plan.js'
import {openShell,openHall,build,bake,under} from './p36-food-build.js'
import {printing} from './p36-food-print.js'
import {finish} from './p36-food-finish.js'
import {lightMaps} from './p36-food-light.js'
export function installFood({base,solid,light,mobile}){
 const opened={...openShell(base,localAt),...openHall(solid)}
 const m=build(mobile),ink=printing(mobile),maps=lightMaps(mobile),paint=finish(light,ink,false,maps,mobile),clear=finish(light,ink,true,maps,mobile),lift=elevator()
 const part=(maker,name,material=paint)=>maker.mesh(material,'P36 '+name)
 const shape=part(m.shape,'3階の屋上の外形'),roof=part(m.roof,'3階の屋上の客席と厨房'),aisle=part(m.aisle,'3階の屋根の下の回廊'),hallway=part(m.hallway,'1階の昇降機前')
 const car=part(m.car,'昇降機のかご'),glass=part(m.clear,'3階の注文口の硝子',clear),pane=part(m.pane,'3階の正面の硝子',clear)
 // 扉 [階, mesh, 奥行, かごと一緒に動くか]
 const doors=[[0,part(m.leaf0,'昇降機のかごの扉1'),4.70,true],[1,part(m.leaf0,'昇降機のかごの扉3'),2.76,true],[0,part(m.leaf1,'昇降機の1階の扉'),4.90,false],[1,part(m.leaf1,'昇降機の3階の扉'),2.60,false]]
 bake(aisle,under)
 for(const o of [shape,roof,hallway,car,glass,pane,...doors.map(d=>d[1])])bake(o)
 glass.renderOrder=pane.renderOrder=2
 const parts=[shape,roof,aisle,hallway,car,glass,pane,...doors.map(d=>d[1])]
 // 館の座標 [右u, 高さ, -奥w] での平行移動と、扉の幅の縮みを行列へ直す。
 const [a,,c,x,,,,,d,,e,z]=matrix
 const move=(o,u,y,w,s=1)=>{o.matrix.set(a*s,0,c,x+a*u-c*w,0,1,0,y,d*s,0,e,z+d*u-e*w,0,0,0,1);o.matrixWorldNeedsUpdate=true}
 function pose(){
  const {y,open}=lift.state
  move(car,0,y,0)
  for(const [level,o,w,rides] of doors)move(o,cab.door1,rides?y:level?F:G,w,Math.max(.06,1-.94*open[level]))
 }
 pose()
 return {parts,opened,lift,
  floor:(u,w,eye)=>foodFloor(u,w,eye,lift),
  // 足の高さは視点から戻す。描画は、外形は常に、ほかは見える場所にいるときだけ。
  update(camera,u,w,seconds){
   const y=camera.position.y
   lift.update(u,w,y-EYE,seconds);pose()
   const gap=(a,b,c,d)=>Math.hypot(Math.max(a-u,0,u-b),Math.max(c-w,0,w-d)),high=y>7
   roof.visible=glass.visible=high&&gap(deck.u0,deck.u1,deck.w0,deck.w1)<46
   const indoor=u>-7&&u<14&&w>-1&&w<deck.w0
   aisle.visible=pane.visible=high&&y<26&&(indoor||gap(-6.2,12.3,.3,deck.w0)<26)
   hallway.visible=y<5&&gap(4.7,13.4,.5,9.4)<9
   const shaft=gap(cab.u0,cab.u1,cab.w0,cab.w1)<12&&(high||hallway.visible||Math.abs(y-EYE-lift.state.y)<.8)
   car.visible=shaft;for(const [level,o,,rides] of doors)o.visible=shaft&&(rides||(level?high:hallway.visible))
  },
  dispose(){
   ink.dispose()
   for(const t of Object.values(maps)){t.dispose();t.image.data=null;t.image.width=t.image.height=0}
  }
 }
}
