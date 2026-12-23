import {track,nearest,stations,inDoorway} from './chuo-trip.js'

// 既存の歩行ボタンを押したときの経路。手動と同じ衝突判定を通す。到着・発車は別操作。
export function guide(s){
 const path=[],point=(x,z)=>path.push({x,z})
 const offer=label=>({label,path})
 if(s.phase==='run')return null
 if(inDoorway(s)){
   point(s.x,s.side*(s.inside?track:3.25))
   return offer(s.inside?'車内へ進む':'ホームに戻る')
 }
 if(s.inside){
   if(s.phase!=='arrived')return null
   point(s.x,s.side*track)
   point(nearest(s.x),s.side*track)
   point(nearest(s.x),s.side*3.25)
   return offer(stations[s.station]+(s.station?'　進行右側へ降りる':'　進行左側へ降りる'))
 }
 const floor=!s.ramp&&s.level===0
 if(!s.station){
   if(s.returned){
     if(floor){
       point(s.x,s.z<0?-3.25:3.25)
       point(39.2,s.z<0?-3.25:3.25);point(39.2,0)
     }
     if(floor||s.ramp?.to===0)point(55,0)
     if(s.level===1&&!s.ramp)point(s.x,0)
     if(floor||s.level===1&&!s.ramp||s.ramp?.to===0)point(68.6,0)
     point(95,s.ramp?.n===60?s.z:0)
     return offer('出口 1 から会場へ歩く')
   }
   if(!floor){
     if(s.level===2&&!s.ramp)point(s.x,0)
     if(s.ramp?.n===60)point(68.6,s.z)
     if(s.level===2||s.ramp?.n===60)point(68.6,0)
     else if(!s.ramp&&s.x>54)point(s.x,0)
     point(39.2,0);point(39.2,-3.25)
     point(40,-3.25);point(40,-track)
     return offer('1番線まで歩いて乗車')
   }
 }else if(!s.returning){
   if(floor){
     const side=s.z<0?-1:1
     point(s.x,side*3.25);point(48,side*3.25);point(48,0)
   }else if(!s.ramp)point(s.x,0)
   point(6,0)
   return offer('階段から改札へ歩く')
 }else if(!floor){
   if(!s.ramp)point(s.x,0)
   point(48,0);point(48,3.25);point(49,3.25)
   return offer('2番線へ戻る')
 }
 if(s.phase!=='ready')return null
 const x=nearest(s.x)
 if(Math.sign(s.z)!==s.side&&s.station&&s.x>33&&s.x<48){
   point(s.x,-3.25);point(48,-3.25);point(48,3.25)
 }else point(s.x,s.side*3.25)
 point(x,s.side*3.25);point(x,s.side*track)
 return offer((s.station?'2':'1')+'番線から乗る')
}
