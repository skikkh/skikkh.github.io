// 10月の観光外周道路と第1交通ターミナル。来場者の入場制御には接続しない。
import * as T from './lib/three.module.min.js'
import {gates,sample,opening,active} from './taxi-dawn-path.js'
import {closure,roadway} from './taxi-dawn-road.js'
import {fleet} from './taxi-dawn-car.js'
import {adaptVolumes} from './volume-layers.js'

// 時間送りでは小数時間のみを使用。手動で通行中の15分刻みを選んだときだけ
// 次の15分区切り直前まで経過秒で再生。時刻変更・逆戻しで前回分を破棄する。
export function dawnClock(){
 let previous=NaN,elapsed=0,manual=false
 return (clock,dt=0)=>{
   const hour=clock.hour
   if(previous!==hour||clock.flowing||clock.magic){
     manual=!clock.flowing&&!clock.magic&&hour>=5&&hour<=7&&Number.isInteger(hour*4)
     elapsed=0
   }else if(manual)elapsed=Math.min(899.99,elapsed+Math.max(0,dt))
   previous=hour
   return hour*3600+elapsed
 }
}
export function taxiDawn({scene,light}){
 const group=new T.Group()
 group.name='10月13日早朝・タクシー進入と降車'
 scene.add(group)
 roadway(group,light)
 const open=gates.map(p=>closure(group,light,p))
 adaptVolumes(group)
 const now=dawnClock()
 let cars,prev=NaN
 return function update(clock,dt=0){
   const time=now(clock,dt)
   const t=clock.magic?21*3600:time
   if(t===prev)return
   prev=t
   for(let k=0;k<gates.length;k++){
     const p=gates[k],sec=t-3600*p.open
     open[k](opening(sec))
     if(sec<(p.first?-500:-2700)||sec>p.runs.at(-1).offset+p.endTime)continue
     const [lo,hi]=active(p,sec)
     for(let i=lo;i<hi;i++){
       const a=sample(p,i,sec)
       if(!a)continue
       if(!cars){
         const vehicles=new T.Group()
         vehicles.name='10月・発進と降車'
         group.add(vehicles)
         cars=fleet(vehicles,light,256)
         adaptVolumes(vehicles)
       }
       cars.put(a,i)
     }
   }
   cars?.flush()
 }
}

// 既存の venue=TAXI と組み合わせる撮影位置。立入可能範囲を変えず俯瞰で表示する。
export function taxiView(spot,key){
 if(spot?.code!=='TAXI')return null
 const [second,first]=gates
 const views={
  'taxi-slope':['南高架橋の車列',second,418,-4.6,3.72,443,47],
  'taxi-road':['観光外周道路の開放',second,second.gate+12,-7.3,4.45,second.gate-4,48],
  'taxi-turn':['第2への分岐',second,second.gate+920,-12,18,second.gate+942,56],
  'taxi-second':['第2交通ターミナルの降車',second,second.bays[0]+8,-6.4,3.35,second.bays[0]-2,50],
  'taxi-first':['第1交通ターミナルの入口',first,first.gate+12,-5.15,3.7,first.gate-4,46],
  'taxi-drop':['第1交通ターミナルの降車',first,first.bays[0]+4,-4.7,2.44,first.bays[0]-.8,54]
 }
 if(!Object.hasOwn(views,key))return null
 const [name,path,s,q,h,target,fov]=views[key],eye=path.at(s),d=path.along(s),focus=path.at(target)
 eye.x-=q*d.z;eye.z+=q*d.x;eye.y+=h;focus.y+=.99
 const p=eye.toArray(),t=focus.toArray()
 return {...spot,name,zone:'10月13日の早朝',mode:'air',street:null,p,t,mark:t,fov}
}
