// 8月末と10月の車列。来場者の入場制御には接続しない。
import * as T from './lib/three.module.min.js'
import {gates,position,sample,opening,active,summerRoute} from './taxi-dawn-path.js'
import {closure,roadway} from './taxi-dawn-road.js'
import {fleet} from './taxi-dawn-car.js'
import {adaptVolumes} from './volume-layers.js'

// 時間送りでは小数時間のみを使用。手動で通行中の15分刻みを選んだときだけ
// 次の15分区切り直前まで経過秒で再生。時刻変更・逆戻しで前回分を破棄する。
export function dawnClock(){
 let previous=NaN,elapsed=0,manual=false
 return (clock,dt=0,reset=false)=>{
   const hour=clock.hour
   if(reset||previous!==hour||clock.flowing||clock.magic){
     manual=!clock.flowing&&!clock.magic&&hour>=5&&hour<=7&&Number.isInteger(hour*4)
     elapsed=0
   }else if(manual)elapsed=Math.min(899.99,elapsed+Math.max(0,dt))
   previous=clock.magic?NaN:hour
   return hour*3600+elapsed
 }
}
export function taxiDawn({scene,light,camera}){
 const group=new T.Group()
 group.name='早朝のタクシー進入と降車'
 scene.add(group)
 roadway(group,light)
 const open=gates.map(p=>closure(group,light,p))
 adaptVolumes(group)
 const now=dawnClock()
 const view=new T.Frustum(),matrix=new T.Matrix4(),previousView=new T.Matrix4()
 const sphere=new T.Sphere()
 function visible(point,radius=3.3){
   sphere.set(point,radius)
   return view.intersectsSphere(sphere)
 }
 const pivots=gates.map(p=>p.at(p.gate))
 // 画角外だった車だけ直近の実座標を記録。車両のメッシュは保持しない。
 const outside=gates.map(()=>[])
 let missed
 function carVisible(point){
   if(visible(point))return true
   missed=point
   return false
 }
 // 8月末、開門前に停止済みの先頭側だけ。画角外は座標のみでよい。
 const parked=[]
 let cars,prev=NaN,prior=false
 return function update(clock,dt=0,summer=false){
   const time=now(clock,dt,summer!==prior)
   const t=clock.magic?21*3600:time
   // 同じ時刻での地図移動、向き変更、縦横の切替も反映する。
   const checkView=camera&&t>=4*3600&&t<7.25*3600
   if(checkView)matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   if(t===prev&&summer===prior&&(!checkView||previousView.equals(matrix)))return
   if(!summer||t<prev||!checkView)parked.length=0
   if(!checkView||summer!==prior||t<prev)for(const list of outside)list.length=0
   if(checkView){
     previousView.copy(matrix)
     view.setFromProjectionMatrix(matrix,camera.coordinateSystem,camera.reversedDepth)
   }
   let used=false
   prior=summer
   light.taxiMotion=false
   light.summerDrop=summer&&t>=6.5*3600&&t<7*3600
   prev=t
   for(let k=0;k<gates.length;k++){
     if(summer&&!gates[k].first){open[k](1,false);continue}
     const p=summer?summerRoute():gates[k],sec=t-3600*p.open
     if(sec>=0)parked.length=0
     if(sec>=0&&sec<=3.6&&(!checkView||visible(pivots[k],10)))light.taxiMotion=true
     open[k](opening(sec),p.first||(sec>=-2700&&sec<7200))
     if(sec<(p.full?-2800:p.first?-500:-2700)||sec>p.runs.at(-1).offset+p.endTime)continue
     const [lo,hi]=active(p,sec),hidden=outside[k]
     for(let i=lo;i<hi;i++){
       const stop=parked[i]
       let a
       if(stop){
         if(!visible(stop.point))continue
         a=stop.a??=sample(p,i,sec)
       }else{
         const last=hidden[i]
         // 距離表の上限10.85 m/s、発着の加算を含め最大2倍。曲線・橋の補正に
         // 余裕を取り、到達し得る球が今の画角に触れる時点で元の時刻計算に戻す。
         missed=null
         if(last&&!visible(last.point,3.3+32+64*(t-last.t)))a=null
         else{
           a=sample(p,i,sec,checkView?carVisible:null)
           if(missed||last)hidden[i]=missed&&{point:missed,t}
         }
         // 開門前の列は停車位置まで単調に前進。速度算出の始点もそこに着いた車だけ再利用。
         if(p.full&&sec<0&&checkView&&i===parked.length){
           const end=position(p,i,0)
           if(end&&position(p,i,sec-.1)?.s===end.s)parked.push({point:a?.point??missed??p.at(end.s),a})
         }
       }
       if(!a)continue
       if(!cars){
         const vehicles=new T.Group()
         vehicles.name='発進と降車'
         group.add(vehicles)
         cars=fleet(vehicles,light,288)
         adaptVolumes(vehicles)
       }
       if(a.speed>.002||(a.door>0&&a.door<1))light.taxiMotion=true
       cars.put(a,i,p)
       used=true
     }
   }
   if(used)cars.flush()
   else if(cars){cars.dispose();cars=null}
 }
}

// 既存の venue=TAXI と組み合わせる撮影位置。立入可能範囲を変えず俯瞰で表示する。
export function taxiView(spot,key){
 if(spot?.code!=='TAXI')return null
 const [second,first]=gates
 const views={
  'taxi-summer':['第1交通ターミナルの開門',first,first.gate+11,-4.1,3.04,first.gate-4,46],
  'taxi-bridge':['第1へ続く南高架橋の列',first,382,-5.65,4.2,421,51],
  'taxi-bays':['第1交通ターミナルの一斉降車',first,first.bays[0]-7,-10.5,18.8,first.bays[2],58],
  'taxi-slope':['南高架橋の車列',second,418,-4.6,3.72,443,47],
  'taxi-road':['観光外周道路の開放',second,second.gate+12,-7.3,4.45,second.gate-4,48],
  'taxi-turn':['第2への分岐',second,second.gate+920,-12,18,second.gate+942,56],
  'taxi-second':['第2交通ターミナルの降車',second,second.bays[0]+8,-6.4,3.35,second.bays[0]-2,50],
  'taxi-first':['第1交通ターミナルの入口',first,first.gate+12,-5.15,3.7,first.gate-4,46],
  'taxi-drop':['第1交通ターミナルの降車',first,first.bays[0]+4,-4.7,2.44,first.bays[0]-.8,54]
 }
 if(!Object.hasOwn(views,key))return null
 const [name,path,s,q,h,target,fov]=views[key],eye=path.at(s),d=path.along(s),focus=path.at(target)
 const summer=['taxi-summer','taxi-bridge','taxi-bays'].includes(key)
 if(key==='taxi-bays'){
   const dir=path.along(target)
   focus.x-=dir.z*14;focus.z+=dir.x*14
 }
 eye.x-=q*d.z;eye.z+=q*d.x;eye.y+=h;focus.y+=.99
 const p=eye.toArray(),t=focus.toArray()
 return {...spot,name,summerTaxi:summer,zone:summer?'8月末の早朝':'10月13日の早朝',mode:'air',street:null,p,t,mark:t,fov}
}
