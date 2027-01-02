import * as T from './lib/three.module.min.js'
import {onboardAudio} from './chuo-audio.js'
import {complete,look,lamp,workshop} from './chuo-build.js'
import {interiorLight} from './chuo-light.js'
import {sideGlass} from './chuo-mirror.js'
import {court} from './yumeshima.js'
import {guide} from './chuo-guide.js'
import {rails} from './chuo-platform.js'
import {station} from './chuo-stations.js'
import {series400} from './chuo-series400.js'
import {trip,move,advance,action,alignment,nearest,stations,stairs,car,duration,track,inDoorway,canSkip,trainOffset,distance,floorY,clamp} from './chuo-trip.js'

// 51mを1単位とする隧道の断面。灯りは17mごとに片側へ並ぶ。
const SPAN=51,START=79
function tunnel(group,round){
 const b=group(undefined,'隧道',5),{box,bar,sheet}=b,l=SPAN,h=l/2,wall=look(80,13)
 if(round)for(let i=0;i<20;i++){
   const a=(i+.5)*Math.PI/10,r=2.767,w=2*r*Math.tan(Math.PI/20)+.03
   box(0,1.15+r*Math.cos(a),r*Math.sin(a),l,.144,w,0x6d6c69,wall,0,a)
   for(let k=0;k<17;k++)box(k*3-24,1.15+(r-.078)*Math.cos(a),(r-.078)*Math.sin(a),.05,.016,w,0x3c3d3e,look(70),0,a)
 }else{
   for(const s of [-1,1]){sheet(0,1.09,s*2.70,l,5.48,0x74726c,wall,s>0?Math.PI:0);for(let k=0;k<6;k++)box(k*9-22.5,1.05,s*2.69,.05,5.4,.03,0x3d3d3b,look(76))}
   sheet(0,3.78,0,l,5.5,0x63625e,wall,0,Math.PI/2)
 }
 const wide=round?2.12:2.42,edge=round?2.64:2.70,foot=round?2.25:2.70
 for(const s of [-1,1]){
   // 壁に沿う電線の束、受け金具、点検通路
   for(let i=0;i<5;i++)bar([-h,.52+.135*i,s*(wide+.10)],[h,.52+.135*i,s*(wide+.10)],i%2?.052:.068,[0x1d1e20,0x2b2d2f,0x17181a][i%3],look(52))
   for(let k=0;k<17;k++)box(k*3-24,.80,s*(wide+.11+edge)/2,.05,.74,edge-wide-.11,0x5b5c5a,'梨地')
   box(0,-.42,s*(wide-.49+foot)/2,l,.10,foot-wide+.49,0x6b6964,wall);box(0,-.78,s*(wide-.03),l,.64,.28,0x595752,wall)
 }
 bar([-h,.62,1.93],[h,.62,1.93],.034,0x8f9293,'金属');for(let k=0;k<17;k++)bar([k*3-24,-.38,1.93],[k*3-24,.62,1.93],.030,0x8f9293,'金属')
 for(let k=-1;k<=1;k++){
   box(k*17,2.23,round?2.30:2.56,1.24,.05,.10,0xfff1dc,lamp(5.4));box(k*17,2.275,round?2.365:2.615,1.30,.05,.17,0x8c8d8b,'梨地')
   box(k*17+3.4,1.30,-(round?2.60:2.64),.34,.46,.12,0x9b9d9b,look(46));box(k*17+3.4,1.72,-(round?2.615:2.67),.30,.12,.05,0x3aa564,lamp(.5))
 }
 rails(b,-h,h,0,1)
 b.finish()
 return b.object
}
// 単位断面は行列ごと共用して並べ、走行距離に合わせて前後へ送る。
function surroundings(w){
 const kinds=[tunnel(w.group,false),tunnel(w.group,true)]
 const sets=kinds.map(o=>[o,...Array.from({length:8},()=>w.repeat(o,w.scene))])
 return (at,side)=>{
   const first=Math.round((at-START)/SPAN)-4
   for(let i=0;i<9;i++){
     const k=first+i,arc=k>=44
     sets.forEach((set,j)=>{
       const o=set[((k%9)+9)%9]
       if(j===0)o.visible=!arc&&k>=0&&k<60
       else o.visible=arc&&k<60
       o.position.set(START+SPAN*(k+.5)-at,0,side*track)
     })
   }
 }
}
function prompt(s){
 const target=stations[1-s.station]
 if(s.hold>0)return s.notice
 if(s.ramp?.belt)return s.ramp.belt>0?'エスカレーター　上り':'エスカレーター　下り'
 const offer=guide(s)
 if(offer)return offer.label
 if(s.ramp)return s.station?'階段　改札 ↑ · 中央線 ↓':'階段　出口 ↑ · 中央線 ↓'
 if(s.station&&s.level)return s.level===2?'改札手前まで　戻るには階段へ':'ニュートラム階　改札 ↑ · 中央線 ↓'
 if(!s.station&&s.level)return s.level===2?'大階段から中央線へ':'南改札　中央線 ↓ · 出口 1 ↑'
 if(inDoorway(s))return '扉から離れてください'
 if(canSkip(s)){
   if(s.fast)return s.phase==='run'&&s.elapsed>=duration-42?'ここから通常走行':'早送りを取り消す'
   return s.phase==='run'?target+'へ早送り　'+Math.ceil(duration-s.elapsed)+' 秒':'出発後に早送り'
 }
 if(s.phase==='run'&&(s.direct||s.elapsed>=duration-10))return 'まもなく'+target
 if(s.phase==='run')return target+' 到着前へ　'+Math.ceil(duration-s.elapsed)+' 秒'
 if(s.phase==='warn'||s.phase==='shut')return '扉が閉まります'
 if(['closing','leaving','locked'].includes(s.phase))return '閉扉中'
 if(['stop','opening'].includes(s.phase))return '停車　扉が開きます'
 if(s.phase==='clear'||s.phase==='approach')return target+'方面　'+(s.station?'2':'1')+'番線でお待ちください'
 if(s.phase==='arrived')return s.inside?stations[s.station]+(s.station?'　進行右側から降車':'　進行左側から降車'):s.station?'夢洲へは反対側の2番線':'出口 1 へ'
 if(s.inside)return car(s.x)+1+'号車　'+target+'へ出発'
 const d=nearest(s.x)-s.x
 return (s.station?'2':'1')+'番線　'+target+'方面　'+(Math.abs(d)<.395?'乗車口':('扉まで '+Math.abs(d).toFixed(1)+' m'))
}
// 駅・車両・隧道を順に作る。区切りごとに画面へ制御を返せ、途中でやめた時は作りかけを解放する。
function* assemble(state,caption,clips,samples){
 const w=workshop()
 let whole=false
 try{
   const line=[]
   for(const id of [0,1]){line.push(yield* station(w.group,id,w.shared));yield}
   const train=yield* series400(w)
   yield
   const tubes=surroundings(w)
   whole=true
   return run(w,line,train,tubes,state,caption,clips,samples)
 }finally{if(!whole)w.dispose()}
}
export const createRide=(offset,caption,clips=null,samples=0,aboard=false)=>complete(assemble(trip(offset,aboard),caption,clips,samples))
const platformStart=()=>({...trip(),station:1,level:0,phase:'arrived',x:nearest(40),z:-3.25})
export async function prepareRide(offset,caption,clips=null,samples=0,alive=()=>true,signal,aboard=false,cosmosquare=false){
 // 夢洲からの1号車を降り切った位置。扉・折返し・2番線への入線は通常の降車後と同じ。
 const start=cosmosquare?platformStart():trip(offset,aboard)
 const steps=assemble(start,caption,clips,samples),page=signal&&globalThis.document
 // 次のタイマーを待たず、閉じた時点で組みかけの駅・車両を解放する。
 let timer,wake
 function cancel(){
   if(timer!=null)clearTimeout(timer)
   else if(wake)page.removeEventListener('visibilitychange',wake)
   steps.return()
   wake?.()
 }
 signal?.addEventListener('abort',cancel)
 try{
   for(;;){
     if(signal?.aborted)return null
     // 非表示の間は次の組立に進まず、復帰か取消のどちらかで待機を解く。
     if(page?.hidden){
       timer=null
       await new Promise(next=>{wake=next;page.addEventListener('visibilitychange',next,{once:true})})
       continue
     }
     const r=steps.next()
     if(r.done)return r.value
     await new Promise(next=>{wake=next;timer=setTimeout(next)})
     if(!signal?.aborted&&!alive()){steps.return();return null}
   }
 }finally{signal?.removeEventListener('abort',cancel)}
}
function run(w,line,train,tubes,s,caption,clips,samples){
 const {scene,camera,shared}=w,light=interiorLight(samples),mirror=sideGlass(w.mirror)
 const outside=w.area('車外'),room=w.area('車内'),panes=w.area('窓')
 const pa=onboardAudio(s,caption,clips)
 let clock=0,sceneHour=12,steps=[],walking=false,blocked=0
 function stop(){goal=null;steps=[];walking=false;blocked=0}
 function act(){
   if(walking){stop();return}
   if(s.ramp?.belt)return
   const offer=guide(s)
   stop()
   if(!offer){
     action(s)
     return
   }
   steps=offer.path;walking=true;s.hold=0
 }
 let yaw=s.station?Math.PI/2:-Math.PI/2,pitch=-.23,fov=67,walk=0,goal=null,eye=floorY(s)
 // 車内開始では開いた右扉とホームを少し進行方向へ向いて見る。
 if(s.direct){yaw=Math.PI-.22;pitch=-.08}
 // 案内からの乗車で一度だけ、停車直前に降り口へ向ける。見回しと自分での歩行を優先する。
 let guideDoor=!!s.direct,turn=null,groundLens=null,follow=null
 function freeLook(){guideDoor=false;turn=null}
 function approach(dt){
   if(!s.inside){freeLook();return}
   if(!guideDoor||walking)return
   if(!turn){
     if(s.phase!=='run'||s.elapsed<duration-11)return
     // 夢洲の到着線は往路の折り返し側。車両と向きが変わる前に、到着線のホーム側を向く。
     const side=s.station?-1:s.side
     const angle=Math.atan2(nearest(s.x)-s.x,side*(track-5))-yaw
     turn={yaw,pitch,d:Math.atan2(Math.sin(angle),Math.cos(angle)),time:0}
   }
   const u=Math.min(1,(turn.time+=dt)/2.8),m=u*u*(3-2*u)
   yaw=turn.yaw+turn.d*m
   pitch=turn.pitch+(-.09-turn.pitch)*m
   if(u===1)freeLook()
 }
 function look(dx,dy){
   if(dx||dy)freeLook()
   const k=1.74/Math.max(300,Math.min(innerWidth,innerHeight))
   yaw-=dx*k;pitch=clamp(pitch+dy*k,-1.4,1.38)
 }
 function tap(e,canvas){
   freeLook();stop()
   const r=canvas.getBoundingClientRect()
   const ray=new T.Vector3((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,.5).unproject(camera).sub(camera.position).normalize()
   if(ray.y>=-.035)return
   const len=Math.min(8,-1.62/ray.y)
   goal={x:s.x+ray.x*len,z:s.z+ray.z*len}
 }
 // 駅・車両・隧道の位置と、材質が灯りを数えるための原点をそろえる。
 function place(){
   const at=s.station*distance-s.side*s.distance,x=trainOffset(s)
   for(const [i,l] of line.entries()){
     l.root.position.set(i*distance-at,0,i?0:alignment(s))
     l.root.visible=Math.abs(l.root.position.x)<300
     if(l.root.visible){
       l.display(clock,s,sceneHour);l.see(s)
       for(const [g,y] of l.areas)g.area.origin.value.set(l.root.position.x,y,l.root.position.z)
     }
   }
   train.root.position.set(x,0,s.side*track)
   train.update(s.side,s.door,s.inside?s.x:null,clock,s)
   tubes(at,s.side)
   // 車体の外側は近い方の駅の灯りで見せ、駅の範囲を出ると隧道の灯りへ移る。
   const near=Math.abs(line[0].root.position.x)<Math.abs(line[1].root.position.x)?0:1,home=line[near].root.position
   outside.zone.value=near;outside.origin.value.copy(home)
   room.origin.value.copy(train.root.position)
   panes.zone.value=s.inside?2:near;panes.origin.value.copy(s.inside?train.root.position:home)
   const inStation=clamp(1-(Math.abs(s.x+x-home.x)-(near?60:78))/9,0,1)
   // 戸閉め表示灯は停車側だけ。予告と開閉の間は点滅し、開いている間は緑。踏段は0.8秒で1段進む。
   const call=s.phase==='warn'||s.phase==='shut'||s.door>0&&s.door<1,u=clock/.8%1
   shared.signal.value.set(...(call?[1,.144,.013,Math.floor(clock*3)%2?222:203]:s.door?[.036,.745,.262,216]:[.0103,.0159,.0144,60]))
   shared.belt.value.set(u,1-u)
   shared.travel.value=at
   shared.rail.value.set(x-home.x,s.side,1,0)
   shared.cabin.value.set(1-inStation,inStation*(near?1.25:.8),0,0)
 }
 function tick(dt,dx,dz,speed,seconds=dt){
   let a=dx*Math.cos(yaw)+dz*Math.sin(yaw),b=dx*Math.sin(yaw)-dz*Math.cos(yaw)
   const beforeX=s.x,beforeZ=s.z
   let step=Math.min(5,speed)*dt
   if(a||b){freeLook();stop()}
   if(walking&&!goal){
     while(steps.length&&!goal){
       const next=steps.shift()
       if(Math.hypot(next.x-s.x,next.z-s.z)>.03)goal=next
     }
     if(!goal)stop()
   }
   if(goal){
     a=goal.x-s.x;b=goal.z-s.z
     step=Math.min(Math.hypot(a,b),step)
     if(Math.hypot(a,b)<.035){goal=null;a=b=0}
     else if(walking){
       const delta=Math.atan2(a,-b)-yaw,u=1-Math.exp(-dt*7)
       yaw+=u*Math.atan2(Math.sin(delta),Math.cos(delta))
       pitch+=u*((s.ramp?Math.sign(a)*(s.station?-.34:.34):-.12)-pitch)
     }
   }
   // 動く踏段は入力を離しても進む。描画と同じ0.8秒で1段。横には乗り移れない。
   if(s.ramp?.belt)move(s,s.ramp.belt*.304*seconds/.8,0)
   if(a||b){
     const m=step/Math.max(goal ? .01 : 1,Math.hypot(a,b))
     const boarding=walking&&!s.inside
     move(s,a*m,b*m)
     if(boarding&&s.inside)guideDoor=true
     const d=Math.hypot(beforeX-s.x,beforeZ-s.z)
     blocked=d<.001?blocked+dt:0
     if(blocked>.18||s.limit&&a<0)stop()
     walk+=d
   }
   clock+=seconds
   advance(s,seconds)
   approach(dt)
   pa.update()
   place()
   eye+=(floorY(s)-eye)*(1-Math.exp(-dt*26))
   const above=!s.station?clamp((eye-5.76)/9.6,0,1):0
   camera.position.set(s.x,eye+1.62+.05*above+.011*Math.sin(walk*3.72),s.z)
   camera.rotation.set(pitch,-yaw,0,'YXZ')
   if(follow){
     const k=follow.weight*=Math.exp(-24*dt)
     camera.position.addScaledVector(follow.offset,k)
     camera.rotation.set(pitch+k*follow.pitch,-yaw+k*follow.yaw,k*follow.roll,'YXZ')
     if(k<.0001)follow=null
   }
   camera.updateMatrixWorld()
   return walking?'歩行を止める':prompt(s)
 }
 function lens(aspect,hour){
   sceneHour=hour
   shared.show.value.w=line[0].hour(hour)
   camera.aspect=aspect
   const normal=clamp(fov+(aspect<1?15:0),35,98)
   const same=groundLens&&groundLens.portrait===(aspect<1)
   camera.fov=same?clamp(groundLens.value+fov-67,10,140):normal
   camera.updateProjectionMatrix()
 }
 function render(renderer,aspect,hour=12,joined=false,overlay=false){
   lens(aspect,hour)
   mirror.reflect(renderer,camera,s,train.root,scene,train.panes)
   light.draw(renderer,scene,camera,joined,overlay)
 }
 return {tick,render,look,tap,sound:pa.sound,dispose(clean=fn=>fn()){
   clean(()=>pa.stop())
   clean(()=>light.dispose())
   clean(()=>mirror.dispose())
   clean(()=>w.dispose())
 },state:s,scene,camera,zoom:d=>{if(d)freeLook();fov=clamp(fov*Math.exp(d),35,83)},
   act,stop,lens,entryX:stairs[0][0].a,
   toPlatform(){
     stop();freeLook()
     Object.assign(s,platformStart())
     yaw=Math.PI/2;pitch=-.23;walk=eye=0;groundLens=follow=null;fov=67
   },
   enterOnFoot(side,distance,bearing,tilt,field,aspect,previous){
     s.z=court.z+side
     s.x=stairs[0][0].a+Math.max(0,distance)
     if(distance<0)move(s,distance,0)
     yaw=bearing;pitch=tilt;eye=floorY(s)
     const angle=previous.yaw+yaw
     follow={weight:1,pitch:previous.pitch-pitch,yaw:Math.atan2(Math.sin(angle),Math.cos(angle)),roll:previous.roll,
       offset:new T.Vector3(previous.x-s.x,previous.y-eye-1.62-.05*clamp((eye-5.76)/9.6,0,1),previous.z-s.z)}
     if(Number.isFinite(field))groundLens={value:field,portrait:aspect<1}
   },
   // 初めて見せる前に、最初の位置へ置いてからプログラムだけを用意しておく。
   // 閉じた後も待機中の Promise が乗車用オブジェクトを保持しないよう、準備の結果を直接返す。
   warm(renderer,aspect,hour=12){lens(aspect,hour);tick(0,0,0,0);return light.warm(renderer,scene,camera)}}
}
