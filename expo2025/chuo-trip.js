import {stationDrop,court} from './yumeshima.js'

// x は長田方向、z はその右手。各駅の停止中心を原点とし、乗客と車内は同じ局所座標で動く。
export const stations=['夢洲','コスモスクエア']
export const cars=Array.from({length:6},(_,i)=>(2.5-i)*18.7)
export const doorX=[-6.75,-2.25,2.25,6.75]
export const doors=cars.flatMap(x=>doorX.map(u=>x+u))
export const posts=Array.from({length:19},(_,i)=>-52.5+6*i)
// 夢洲の c・b・a の順。両端は既存の開口内で階段と1列を並べる。
// 号車と台数は乗降位置案内と9月の運用図、並びの幅と端点は近似。
export const yumeWells=[{a:53,b:40,w:3.1},{a:16,b:4,w:4.32},{a:-40,b:-53,w:3.1}]
const pair=(i,d)=>({...yumeWells[i],count:1,w:1.44,z:d*.83,up:d>0})
export const banks=[
 [pair(0,1),{...yumeWells[1],count:3},pair(2,-1)],
 [{a:15.8,b:3.8,count:2,w:2.88},{a:-4,b:-16,count:2,w:2.88}]
]
export const track=6.54, edge=5, distance=3200
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const nearest=x=>doors.reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b)
export const car=x=>clamp(Math.floor(3-x/18.7),0,5)
export const stairs=[
 // 始点、終点、始点の階、終点の階、段数、幅。地上大階段の踏面は既存の夢洲駅に合わせる。
 [{a:court.foot+21.714,b:court.foot,from:2,to:1,n:60,w:10.97,z:court.z+3.245},
  {...yumeWells[0],from:1,to:0,n:36,w:1.50,z:-.80},
  {...yumeWells[2],from:1,to:0,n:36,w:1.50,z:.80}],
 [{a:47,b:34,from:0,to:1,n:36,w:3.1,z:0},
  {a:27,b:14,from:1,to:2,n:36,w:3.1,z:0}]
]
export function height(station,level){return [0,5.76,station?11.52:15.36][level]}
// chuo-stations の bank と同じ幅・向き・水平部。夢洲の1号車側は上り、6号車側は下り。
// 通れるのは乗り口から降り口まで。側板と、別の階にある同じ平面位置は開けない。
function lanes({a,b,w,count,z=0,up},from=1,left=z-w/2){
 const pitch=w/count,n=from===2?52:33
 return Array.from({length:count},(_,j)=>({
   a,b,from,to:from-1,z:left+(j+.5)*pitch,w:Math.min(1.04,pitch-.40),
   belt:!up&&j===count-1?-1:1,flat:(a-b-n*.304)/2
 }))
}
const ways=[
 [...stairs[0],...lanes({...stairs[0][0],w:6.49,count:4},2,court.z-8.73),...banks[0].flatMap(r=>lanes(r))],
 stairs[1]
]
function fits(r,z){
 if(Math.abs(z-r.z)>r.w/2-.24)return false
 // 踊り場と同じ幅を全段で保つ。降り切ってから外の壁に閉じ込めない。
 const u=z-court.z
 return r.n!==60||Math.abs(u)<=8.2&&Math.abs(u-1.25)>=.23&&Math.abs(u-4.81)>=.23
}
export function tread(r,i){
 const landing=r.n===60?15:12,depth=r.n===60?.309:.31
 const rests=r.n/landing-1
 return r.a-i*depth-Math.min(rests,Math.floor(i/landing))*((r.a-r.b-r.n*depth)/rests)
}
export function floorY(s){
 if(!s.ramp){
   if(inDoorway(s)){
     // 可動柵の金属板、黄線、渡り、車両の踏み段、敷居。隙間では両縁の高さをつなぐ。
     const d=s.z*s.side
     if(d<4.65)return 0
     if(d<4.94)return .016
     if(d<track-1.442)return .022-.012*clamp((d-4.97)/(track-1.442-4.97),0,1)
     if(d<track-1.392)return .010
     return d<track-1.295?.004:d<track-1.21?.006:.005
   }
   return height(s.station,s.level)
 }
 const r=s.ramp
 if(r.from===2&&!s.station)return height(0,2)-stationDrop(r.a-s.x,!!r.belt)
 if(r.belt){
   const t=clamp((r.a-r.flat-s.x)/(r.a-r.b-2*r.flat),0,1)
   return height(s.station,r.from)*(1-t)+height(s.station,r.to)*t
 }
 let i=0
 while(i<r.n&&s.x<tread(r,i))i++
 return height(s.station,r.from)+Math.sign(r.to-r.from)*i*.16
}
// 前面展望の駅間を基準とした近似。加速、定速、惰行、制動を連続速度でつなぐ。
const profile=[[0,0],[20,13],[48,18],[90,19],[165,18],[207,15],[231,8],[241,4],[248,0]]
const area=profile.reduce((sum,[t,v],i)=>i?sum+(t-profile[i-1][0])*(v+profile[i-1][1])/2:0,0)
export const duration=profile.at(-1)[0]
export function motion(time){
 let x=0
 for(let i=1;i<profile.length;i++){
   const [start,v]=profile[i-1],[end,w]=profile[i],dt=clamp(time-start,0,end-start)
   const speed=v+(w-v)*dt/(end-start)
   x+=dt*(v+speed)*.5
   if(time<=end)return {x:x*distance/area,speed:speed*distance/area}
 }
 return {x:distance,speed:0}
}
export function trip(offset=0,aboard=false){
 const s={station:0,level:2,x:stairs[0][0].a+1.586,z:court.z+clamp(offset,-8.2,8.2),ramp:null,
   phase:'ready',side:-1,door:1,elapsed:0,distance:0,speed:0,inside:false,limit:false,notice:'',hold:0}
 if(aboard){
   // 徒歩案内で乗る1号車の同じ扉。夢洲の停車位置から通常の戸閉め予告を始める。
   Object.assign(s,{level:0,x:nearest(40),z:s.side*track,inside:true,direct:true,fast:false})
   action(s)
 }
 return s
}
const say=(s,t)=>{s.notice=t;s.hold=3}
const platformEdge=4.61,aisleEdge=5.5
export const inDoorway=s=>s.level===0&&!s.ramp&&s.z*s.side>platformEdge&&s.z*s.side<aisleEdge
export const canSkip=s=>(s.direct||s.fast)&&s.inside&&!inDoorway(s)&&
 (s.phase==='warn'||s.phase==='closing'||s.phase==='locked'||s.phase==='run'&&s.elapsed<duration-10)
export function action(s){
 if(canSkip(s)){s.fast=!s.fast;return}
 // 徒歩で乗車した場合も到着案内とホーム進入を残す。
 if(s.phase==='run'){
   if(s.inside&&s.elapsed<duration-10)s.fast=true
   return
 }
 if(s.phase==='ready'&&s.inside&&!inDoorway(s)){s.phase='warn';s.elapsed=0;return}
 if(s.phase==='arrived'&&!s.inside&&!inDoorway(s)){s.phase=s.station?'shut':'ready';s.elapsed=0}
}
export function advance(s,dt){
 s.hold=Math.max(0,s.hold-dt)
 s.elapsed+=dt
 const next=p=>{s.phase=p;s.elapsed=0}
 switch(s.phase){
 case 'warn':
 case 'shut':
   if(inDoorway(s)||s.inside!==(s.phase==='warn')){
     s.direct=s.fast=false
     say(s,'扉から離れてください');next(s.phase==='warn'?'ready':'arrived')
   }else if(s.elapsed>=2)next(s.phase==='warn'?'closing':'leaving')
   break
 case 'closing':
 case 'leaving':
   if(inDoorway(s)||s.reopen){
     s.reopen=false
     // 降車側の列車が再び開いた場合、反対線の出発待ちには切り替えない。
     s.direct=s.fast=false
     s.arrival=s.phase==='leaving'
     next('opening');say(s,'扉から離れてください');break
   }
   s.door=Math.max(0,1-s.elapsed/2.4)
   if(!s.door)next(s.phase==='closing'?'locked':'clear')
   break
 case 'locked':
   if(s.elapsed>=1)next('run')
   break
 case 'run':{
   // 発車を見せてから到着放送の直前へ。以降は2倍速でホームへ連続進入し、最後の10秒は等速。
   // 206.15〜232秒の放送区間は2倍速でも約13秒残す。音声自体の速度は変えない。
   if(s.fast&&s.elapsed>=4.5){
     if(s.elapsed<duration-42)s.elapsed=duration-42
     else if(s.elapsed<duration-10)s.elapsed=Math.min(s.elapsed+dt,duration-10)
     else s.fast=false
   }
   const m=motion(s.elapsed)
   s.speed=m.speed;s.distance=m.x
   if(s.elapsed>=duration){
     s.direct=s.fast=false
     s.station=1-s.station;s.distance=s.speed=0
     // 10月7日の展望で、夢洲進入時にホームが進行左側に見える運用。終端で折り返す。
     s.returned=!s.station;s.returning=false
     if(!s.station){s.z-=2*track;s.side=-1}
     s.arrival=true
     next('stop')
   }
   break
 }
 case 'stop':
   if(s.elapsed>=1)next('opening')
   break
 case 'opening':
   s.door=Math.min(1,s.door+dt/2.4)
   if(s.door===1){next(s.arrival?'arrived':'ready');s.arrival=false}
   break
 case 'arrived':
   if(!s.inside&&!inDoorway(s)&&s.elapsed>=5)next(s.station?'shut':'ready')
   else if(s.inside||inDoorway(s))s.elapsed=0
   break
 case 'clear':
   // 乗客が降りた側が発車し、反対線の別列車が入線する。
   if(s.elapsed>=18){s.side=-s.side;next('approach')}
   break
 case 'approach':
   if(s.elapsed>=18)next('stop')
   break
 }
}
// 渡り線の位置は暫定。車内を原点としたまま夢洲の島式ホームを進行左側へ接続する。
export function alignment(s){
 if(!s.station||s.phase!=='run')return 0
 const u=clamp((s.distance-2840)/210,0,1)
 return 2*track*u*u*(3-2*u)
}
export const trainOffset=s=>s.phase==='clear'?-s.side*.45*s.elapsed**2:
 s.phase==='approach'?s.side*.45*(18-s.elapsed)**2:0
function passage(s,x,z){
 const d=z*s.side
 // 夢洲で到着線が入れ替わっても、閉扉側の乗客を戸袋の中へ置かない。
 if(d< -platformEdge||d>2*track-aisleEdge)return false
 if(d>platformEdge&&d<aisleEdge){
   // ホームドアの開口は車両扉より広い。停車側の両方が開き切った区間だけ渡す。
   if(s.door===1&&(s.phase==='closing'||s.phase==='leaving')&&Math.abs(nearest(x)-x)<=.39)s.reopen=true
   if(s.door!==1||!['ready','arrived','warn','shut'].includes(s.phase)||Math.abs(nearest(x)-x)>.39)return false
 }
 if(d>=aisleEdge){
   // 車端の優先席は袖仕切りが扉の中心から0.75mにあるので、その手前で止める。
   const seat=Math.abs(x-nearest(x))>.81||Math.abs(x-cars[car(x)])>7.38
   const end=Math.abs(x-cars[car(x)])>8.55
   if(Math.abs(x)>53.96||Math.abs(d-track)>(end?.32:seat?.49:track-aisleEdge))return false
 }
 return true
}
function step(s,x,z){
 const {level,station,ramp}=s
 if(ramp){
   if(!fits(ramp,z)||ramp.belt&&(x-s.x)*ramp.belt<0)return false
   if(x>=ramp.a||x<=ramp.b){s.level=x>=ramp.a?ramp.from:ramp.to;s.ramp=null}
 }else{
   for(const r of ways[station]){
     if(level!==r.from&&level!==r.to)continue
     // ホームでは階段の上端の下に壁、改札階では下端の上にガラス柵がある。
     if(!station&&!r.belt&&r.to===0&&Math.abs(z-r.z)<r.w/2+.24&&
        (level===0&&x>=r.a&&x<r.a+.24||level===1&&x<=r.b&&x>r.b-.24))return false
     if(x>r.b&&x<r.a&&fits(r,z)){
       if(r.from===level?s.x<r.a:s.x>r.b)return false
       if(r.belt&&(x-s.x)*r.belt<=0)return false
       s.ramp=r;break
     }
     if(!r.belt&&x>r.b&&x<r.a&&Math.abs(z-r.z)<r.w/2+.24)return false
   }
   if(!s.ramp){
     // 夢洲の乗り口だけを開け、反対階の壁とガラス柵には従来の余裕を残す。
     if(level<2&&(station?banks[1]:yumeWells).some(r=>x>r.b-(station||level ? .19 : 0)&&
        x<r.a+(station||!level ? .19 : 0)&&Math.abs(z)<r.w/2+.19))return false
     if(!level){
       if(Math.abs(x)>(station?60:78)||!passage(s,x,z))return false
       if(Math.abs(Math.abs(z)-2.36)<.46&&posts.some(p=>Math.hypot(x-p,Math.abs(z)-2.36)<.46))return false
       if(station&&Math.abs(z)<.48&&[-40,-24,24].some(p=>Math.hypot(x-p,z)<.48))return false
     }else if(!station){
       if(level===2){
         if(x<stairs[0][0].a||Math.abs(z-court.z)>8.2)return false
         if(x>=stairs[0][0].a+2.886&&x>s.x)s.exit=true
       }else{
         // 側壁を横切れるのは開口の内側だけ。手前で直進しても改札へは入れない。
         if(Math.abs(z-court.wall)<.53){
           if(x<court.from+.35||x>court.to-.35)return false
         }else if(z<court.wall){
           if(x<court.back+.38||x>court.foot||z<court.z-8.2)return false
         }else if(x< -74||x>79.5||z>8.2)return false
         if(Math.abs(Math.abs(z)-5.8)<.56&&x<68&&Math.abs(x+71-9*Math.round((x+71)/9))<.56)return false
         // 改札の両端は機器の外側。16台の間にある開いた15通路を使う。
         if(z>court.wall&&Math.abs(x-62)<1.02&&(Math.abs(z)>7*1.02+.31||Math.abs(z-1.02*Math.round(z/1.02))>.31))return false
       }
     }else{
       if(level===1&&Math.abs(Math.abs(z)-3.6)<.48&&Math.abs(x+53-6*Math.round((x+53)/6))<.48)return false
       // 階段の上から3.44 m。縦画面でも改札機と「東改札」の吊り看板を同時に見渡せる位置。
       if(level===2&&x<=10.56){
         if(!s.limit)say(s,'これ以上進めません')
         s.limit=true;s.returning=true;return false
       }
       if(Math.abs(z)>4.35||x>(level===1?50:32)||x< -56)return false
       if(x>11.76)s.limit=false
     }
   }
 }
 s.x=x;s.z=z
 s.inside=s.level===0&&!s.ramp&&z*s.side>5.04
 return true
}
export function move(s,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07))
 for(let i=0;i<n&&!s.exit;i++){
   const x=s.x+dx/n,z=s.z+dz/n
   if(!step(s,x,z)&&!step(s,x,s.z))step(s,s.x,z)
 }
}
