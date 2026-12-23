import * as T from './lib/three.module.min.js'
import {onboardAudio} from './chuo-audio.js'
import {interiorLight} from './chuo-light.js'
import {sideGlass} from './chuo-mirror.js'
import {guide} from './chuo-guide.js'
import {workshop} from './chuo-build.js'
import {station} from './chuo-stations.js'
import {series400} from './chuo-series400.js'
import {trip,move,advance,action,alignment,nearest,stations,car,duration,track,inDoorway,trainOffset,distance,floorY,clamp} from './chuo-trip.js'

function tunnel(group,round){
 const b=group(),{box,bar}=b
 const sections=round?20:4
 for(let i=0;i<sections;i++){
   const a=(i+(round?.5:0))*2*Math.PI/sections,r=round?2.767:2.77
   box(0,1.15+r*Math.cos(a),r*Math.sin(a),16.003,.144,2*r*Math.tan(Math.PI/sections)+.05,round?0x3f4145:0x363632,'',0,a)
   for(let k=0;k<4;k++)box(k*4-8,1.15+(r-.085)*Math.cos(a),(r-.085)*Math.sin(a),.086,.052,2*r*Math.tan(Math.PI/sections),0x26282b,'',0,a)
 }
 box(0,-1.32,0,16,.214,4.2,0x363432)
 for(const t of [-1,1]){
   box(0,-1.114,t*.717,16,.155,.075,0x969698)
   for(let i=0;i<5;i++)box(0,.49+.153*i,t*2.367,16,.064,.095,0x202023)
   box(0,.127,t*2.04,16,.088,.429,0x72716e)
   for(let i=-8;i<8;i+=2){
     bar([i,.14,t*2.112],[i,1.41,t*2.112],.044,0x797976)
     box(i,-1.235,0,.247,.126,2.13,0x656460)
   }
   box(0,1.374,t*2.112,16,.044,.044,0x939494)
 }
 box(-6,2.22,1.915,.956,.118,.128,0xede4cc,'灯')
 box(-6,2.22,2.083,1.142,.185,.211,0x616265)
 return b.finish()
}
function surroundings(group){
 const square=tunnel(group,false),round=tunnel(group,true)
 // 共用の単位断面だけを複製。位置は走行距離を基準に固定し、遠方を循環利用する。
 const sections=Array.from({length:27},(_,i)=>i?[square.clone(),round.clone()]:[square,round])
 sections.slice(1).forEach(pair=>pair.forEach(o=>square.parent.add(o)))
 return (x,side)=>{
   for(let i=0;i<sections.length;i++){
     const center=(Math.floor((x-79)/16)+i-13)*16+87
     const arc=center>2350&&center<3139
     sections[i].forEach((o,k)=>{
       o.visible=k===Number(arc)&&center>=87&&center<3139
       o.position.set(center-x,0,side*track)
     })
   }
 }
}
function prompt(s){
 const target=stations[1-s.station]
 if(s.hold>0)return s.notice
 const offer=guide(s)
 if(offer)return offer.label
 if(s.ramp)return s.station?'階段　改札 ↑ · 中央線 ↓':'階段　出口 ↑ · 中央線 ↓'
 if(s.station&&s.level)return s.level===2?'改札手前まで　戻るには階段へ':'ニュートラム階　改札 ↑ · 中央線 ↓'
 if(!s.station&&s.level)return s.level===2?'大階段から中央線へ':'南改札　中央線 ↓ · 出口 1 ↑'
 if(inDoorway(s))return '扉から離れてください'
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
export function createRide(offset,caption,clips=null){
 const w=workshop(),{scene,camera,group}=w
 const s=trip(offset),line=[station(group,0),station(group,1)],light=interiorLight(),mirror=sideGlass(),train=series400(group,mirror.mat),tubes=surroundings(group)
 const pa=onboardAudio(s,caption,clips)
 let clock=0,sceneHour=12,steps=[],walking=false,blocked=0
 function stop(){goal=null;steps=[];walking=false;blocked=0}
 function act(){
   if(walking){stop();return}
   const offer=guide(s)
   stop()
   if(!offer){
     if(clips&&s.station===1&&s.phase==='run'&&s.elapsed<duration-44)s.elapsed=duration-44
     else action(s)
     return
   }
   steps=offer.path;walking=true;s.hold=0
 }
 let yaw=-Math.PI/2,pitch=-.23,fov=67,walk=0,goal=null,eye=floorY(s)
 // 案内からの乗車で一度だけ、停車直前に降り口へ向ける。見回しと自分での歩行を優先する。
 let guideDoor=false,turn=null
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
   const at=s.station*distance-s.side*s.distance
   for(const [i,l] of line.entries()){
     l.root.position.set(i*distance-at,0,i?0:alignment(s))
     l.root.visible=Math.abs(l.root.position.x)<300
     if(l.root.visible)l.display(clock,s,sceneHour)
     l.gates(s.side,s.station===i?s.door:0,s.station===i&&(s.phase==='warn'||s.phase==='shut'),clock)
   }
   train.root.position.set(trainOffset(s),0,s.side*track)
   train.update(s.side,s.door,s.inside?s.x:null,clock,s)
   tubes(at,s.side)
   eye+=(floorY(s)-eye)*(1-Math.exp(-dt*26))
   camera.position.set(s.x,eye+1.62+.011*Math.sin(walk*3.72),s.z)
   camera.rotation.set(pitch,-yaw,0,'YXZ')
   camera.updateMatrixWorld()
   return walking?'歩行を止める':prompt(s)
 }
 function render(renderer,aspect,hour=12){
   sceneHour=hour
   line[0].hour(hour)
   camera.aspect=aspect;camera.fov=clamp(fov+(aspect<1?15:0),35,98)
   camera.updateProjectionMatrix()
   mirror.reflect(renderer,camera,s,train.root,scene)
   light.draw(renderer,scene,camera)
 }
 return {tick,render,look,tap,sound:pa.sound,dispose(){pa.stop();light.dispose();mirror.dispose();w.dispose()},state:s,scene,camera,zoom:d=>{if(d)freeLook();fov=clamp(fov*Math.exp(d),35,83)},
   act,stop}
}
