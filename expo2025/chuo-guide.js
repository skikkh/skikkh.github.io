import {track,nearest,stations,stairs,banks,posts,inDoorway} from './chuo-trip.js'

const wells=[stairs[0][1],...banks[0]]

// 既存の歩行ボタンを押したときの経路。手動と同じ衝突判定を通す。到着・発車は別操作。
export function guide(s){
 const path=[],point=(x,z)=>path.push({x,z})
 const offer=label=>({label,path})
 if(s.phase==='run'||s.ramp?.belt)return null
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
 function toCenter(){
   if(!s.station){
     // 改札の中では同じ通路を抜ける。階段の横と奥からは、開口を回って上り口に戻る。
     let x=s.x
     if(Math.abs(x-62)<1.02)x=s.returned?63.2:60.8
     const post=-71+9*Math.round((x+71)/9)
     if(Math.abs(s.z)>6.36&&Math.abs(x-post)<.6)x=post+.8
     if(x!==s.x)point(x,s.z)
     if(x<54){
       const z=s.z<0?-3.25:3.25
       point(x,z);point(54,z);x=54
     }
     point(x,0)
   }else if(s.level===1&&s.station&&s.x>14&&s.x<27){
     // コスモスクエアは階段脇から踊り場へ回る。柱の外側にいればその側を保つ。
     const z=Math.abs(s.z)>=4.08?s.z:Math.sign(s.z)*2.5
     point(s.x,z);point(28,z);point(28,0)
   }else point(s.x,0)
 }
 // 夢洲で反対側から乗る時は、柱の列を抜けてから昇降口の近い端を回る。
 function platformLane(target){
   let x=s.x
   const z=s.z<0?-3.25:3.25
   if(Math.abs(s.z)<2.83||target!==z){
     const post=posts.find(p=>Math.abs(x-p)<.55)
     if(post!=null){
       // 6号車側の柱は昇降口まで50cm。柱の内側では開口から離れる方へ回る。
       x=post+(x<post||post===posts[0]&&Math.abs(s.z)<1.9?-.74:.74)
       point(x,s.z)
     }
   }
   const well=target!==z&&wells.find(r=>x>r.b&&x<r.a)
   if(well){
     point(x,z)
     x=x<(well.a+well.b)/2?well.b-1.3:well.a+.8
     point(x,z)
   }
   point(x,target)
 }
 if(!s.station){
   if(s.returned){
     if(floor){
       platformLane(s.z<0?-3.25:3.25)
       point(39.2,s.z<0?-3.25:3.25);point(39.2,0)
     }
     if(floor||s.ramp?.to===0)point(55,0)
     if(s.level===1&&!s.ramp)toCenter()
     if(floor||s.level===1&&!s.ramp||s.ramp?.to===0)point(68.6,0)
     point(95,s.ramp?.n===60?s.z:0)
     return offer('出口 1 から会場へ歩く')
   }
   if(!floor){
     if(s.level===2&&!s.ramp)point(s.x,0)
     if(s.ramp?.n===60)point(68.6,s.z)
     if(s.level===2||s.ramp?.n===60)point(68.6,0)
     else if(!s.ramp)toCenter()
     point(39.2,0);point(39.2,-3.25)
     point(40,-3.25);point(40,-track)
     return offer('1番線まで歩いて乗車')
   }
 }else if(!s.returning){
   if(floor){
     const side=s.z<0?-1:1
     point(s.x,side*3.25);point(48,side*3.25);point(48,0)
   }else if(!s.ramp)toCenter()
   point(6,0)
   return offer(floor?'改札へ歩く　夢洲は2番線':'階段から改札へ歩く')
 }else if(!floor){
   if(!s.ramp)toCenter()
   point(48,0);point(48,3.25);point(49,3.25)
   return offer('2番線へ戻る')
 }
 if(s.phase!=='ready')return null
 const x=nearest(s.x)
 if(!s.station)platformLane(s.side*3.25)
 else if(Math.sign(s.z)!==s.side&&s.x>33&&s.x<48){
   point(s.x,-3.25);point(48,-3.25);point(48,3.25)
 }else point(s.x,s.side*3.25)
 point(x,s.side*3.25);point(x,s.side*track)
 return offer((s.station?'2':'1')+'番線から乗る')
}
