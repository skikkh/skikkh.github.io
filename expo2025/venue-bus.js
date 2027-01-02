// 手動便の停車順。協会9月会場図と Osaka Metro の運行案内。
// 運行実績のない時刻へ実車を常駐させない。乗降場で選択した便だけを実演する。
import * as T from './lib/three.module.min.js'
import {stationBusLine} from './bus-east-road.js'
import {at as stationPoint} from './bus-east-parts.js'
import {westBusSection} from './yumeshima-road.js'
import {edges} from './outer-line.js'
import {contacts} from './contacts.js'
import {linkCabin,linkCoach} from './mover-coach.js'
export const codes=['A11','A12','A13','B46-5','B0-4','A15']
const names=['West Gate North Terminal','West Gate South','Ring East','East Gate South','East Gate North','Ring West Terminal']
export function departures(hour,from){
  if(!(hour>=9&&hour<=21.25))return []
  const routes=hour<11.5?[[0,1,2,3],[3,0]]:[[0,1,2,3,4,5],[5,3,0]]
  return routes.flatMap((run,direction)=>{
    const i=run.indexOf(from)
    return i<0?[]:run.slice(i+1).map((to,k)=>({direction,to,via:run.slice(i+1,i+k+1)}))
  })
}
// 歩道端からの離隔。各標柱の座標は既存の地図に残す。①は白枠、②④は縁石、③は上屋脇の白枠、⑤は駅裏、⑥は膜の柱列を基準にする。
function at(x,z,a,u,v,turn=0){
  return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),a+turn]
}
export const bays=[
  at(-600.133,-501.829,.588,-8.9,-2.59,Math.PI),
  at(-420,-110,2.10,-1.3,2.07),
  at(275.75,271.1,-.218,0,0),
  at(481.875,52.378,-.154,16.6,13.18),
  at(467.789,-239.886,.24825,-10.1,-2.03,Math.PI),
  at(-259,-307,.588,6.64,-8.6,Math.PI/2)
]

export const cabinLayout=Object.freeze({
  length:6.99,width:2.105,height:3.10,floor:.310,axles:Object.freeze([2.545,-2.255]),
  portals:Object.freeze([
    Object.freeze({key:'front',xmin:.985,xmax:2.035,bottom:.28,top:2.59,z:-1.0525}),
    Object.freeze({key:'middle',xmin:-1.395,xmax:-.395,bottom:.28,top:2.59,z:-1.0525})
  ])
})
import {buildCabin} from './mover-cabin.js'
let cabinBuilder=null
installMoverCabin(buildCabin)
export function installMoverCabin(build){
  if(build!==null&&typeof build!=='function')throw new TypeError('車内の生成関数が必要です')
  cabinBuilder=build
}
function attachMoverCabin(root,T,light,build=cabinBuilder){
  if(!build)return null
  const result=build({T,light,layout:cabinLayout})
  if(!result?.group?.isObject3D)throw new TypeError('車内の group が必要です')
  root.add(result.group)
  // 任意の update に {front,middle,speed,station}。開度は 0..1、速度は m/s、停留所は 0..5、走行中 null。
  // 任意の eye と target は車体に固定した視点と注視点 [x,y,z]。視点が未登録なら外側から表示する。
  return result
}

export function vehicle(light,build){
  const root=new T.Group()
  root.name='e Mover'
  const cabin=attachMoverCabin(root,T,light,build)
  linkCabin(cabin)
  linkCoach(T,root,light,cabinLayout,cabin)
  const shade=contacts(root)
  shade(0,0,6.38,1.83,.62,0,.009,.49)
  for(const a of cabinLayout.axles)for(const i of [-1,1])shade(a,i*.91,.38,.173,.84,0,.011,.21)
  shade.add().name='接地影'
  root.visible=false
  return root
}
// 起終点を固定した7区間。時計回りも走行順の点列を返す。道路測線間、構内の転回は航空写真からの推定。
const topSpeed=20/3.6
function roads(from,to){
  const reverse=from>to,west=westBusSection()
  const lane=(i,j)=>west.slice(i,j+1).map(({at,line})=>at(reverse?1.78:-Math.min(1.76,line/2)).slice(0,2))
  const point=(i,u)=>{
    const [x,z,a]=bays[i]
    return [x+u*Math.cos(a),z+u*Math.sin(a)]
  }
  const align=(p,first=5,last=5)=>[point(from,0),point(from,first),...p,point(to,-last),point(to,0)]
  const westBay=reverse?
    [[-601,-505.53],[-585,-495],[-578,-494],[-571,-497],[-566,-502],[-564,-508],[-566,-514],[-573,-520],[-597,-536],[-610,-541],[-616,-544],[-619,-550],[-616,-557]]:
    [[-617,-518],[-623,-527],[-626.6,-536],...lane(12,14)]
  if(from===0)return align([...westBay,...lane(15,78),[-417.3,-128],[-417.9,-120]],5,4)
  const polar=(r,d)=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)]
  function ring(){
    // 海上部は柱列の間を方向別に通る。西・東の横断箇所で法線方向へ曲がる。
    const r=reverse?326.14:315.34,a=reverse?161.47:162.03,b=reverse?52.06:51.51
    const line=[polar(r+13,a),polar(r+9,a),polar(r+4.6,a-.14),polar(r+1.32,a-.62),polar(r,a-1.52)]
    for(let d=a-2;d>b+1.9;d-=.8)line.push(polar(r,d))
    return [...line,polar(r,b+1.52),polar(r+1.32,b+.62),polar(r+4.6,b+.14),polar(r+9,b),polar(r+13,b)]
  }
  const quay=x=>[x,12+(652+x)*295/1011+(reverse?8.31:3.54)]
  const approach=reverse?[[214,273],quay(226),quay(258),quay(284)]:
    [[209,264],[218,269.2],quay(226),[244,275],[255,275],[266,273.2]]
  if(from===1)return align([[-429,-102],[-435,-96],...lane(85,109),...ring(),...approach])
  // リング東の停車枠を出て海側を回り、EXPOホールの南東角から北上。
  // 会期の前面展望 vbI2PSUJ34s 12:46→13:38→14:26。駐車場の手前では曲がらない。
  // 海沿いの橙線をたどり、二棟間の横断歩道を経て、港の上屋の手前で左へ。
  // 航空写真の中央線上の点。各方向で左車線を使う（対向車は同映像14:08）。
  const edge=[
    [345,310.6],[354,317.8],[383,340.9],[410,362.4],[430,378.3],[449,393.4],
    [454.8,398],[458.5,400.3],[462.3,401.1],[466.5,400.8],[470.5,398.9],[474.6,394.7],
    [485,381.7],[499.6,363.5],[509.3,351.5],[522.5,335.1],[533.7,321.2],
    [537.5,316.3],[539.3,312.2],[539.8,308],[539.2,303.6],[537.2,299.5],
    [534,296],[522.5,286.94],[500,269.1],[486.8,258.5],[481.1,253.4],
    [476.4,248.2],[472.7,242.7],[469.8,236.1],[468.3,229.6],[468.1,223.1],[468.9,216]
  ]
  const shore=edge.map(([x,z],i)=>{
    const [l,u]=edge[Math.max(i-1,0)],[r,v]=edge[Math.min(i+1,edge.length-1)]
    const k=(reverse?-1:1)*(i<12?2.05:i<24?2.68:2.16)/Math.hypot(r-l,v-u)
    return [x+(v-u)*k,z-(r-l)*k]
  })
  const hall=reverse?
    [quay(313),quay(330),...shore,[478.2,184],[484.5,156]]:
    [[285,271],[290,277],[301,285],quay(314),quay(332),...shore,[472.9,184.7],[477.4,150]]
  const depot=[[475,142],[470.6,127],[464,90],[463,81],[465,75],[471,70.5],[482,68.3],[491,64.5]]
  if(from===2)return align([...hall,...depot])
  if(from===3&&to===0){
    const merge=[[513,61],[523,59.8],[529,60.8],[532.2,65.2],[532.3,70],[528,76.7],[517.7,90],[506,106],[495.8,123],[488.8,142]]
    return align([...merge,...hall.reverse(),...approach.reverse(),...ring().reverse(),...lane(15,108).reverse(),...westBay.slice(1).reverse()])
  }
  // 東ゲートと同じ局所座標。駅前の高架と北側の測線へ同じ方向でつなぐ。
  const localPoint=(t,q)=>{const p=stationPoint(t,q);return [p.x,p.z]}
  function east(){
    const t=reverse?-122.05:-118.4,q=reverse?172.88:169.24
    return [
      ...[-158,-135,-80,-15,70,117,137,147].map(u=>localPoint(t,u)),
      localPoint(t+3.7, q-13),localPoint(t+10.3,q-5.8),localPoint(t+18,q-1.7),
      ...[-93,-78,-65,-48,-24,9,38].map(u=>localPoint(u,q)),
      ...stationBusLine(reverse).map(([u,v])=>localPoint(u,v))]
  }
  const middle=reverse?[[480,-253.7],[468,-253.8],[455,-256.2],[440,-259.7],[431,-261.9]]:
    [[481,-249.4],[476,-245.3],[469,-242.5],[464,-243.0]]
  if(from===3)return align([[511,61.2],[524,59.5],[534,58.3],[541,53.8],...east(),...middle],5,3)
  function north(){
    return edges.slice(30,79).map(([x,z,u,v])=>{
      const q=(reverse?1.92:5.57)/Math.hypot(u-x,v-z)
      return [u+(u-x)*q,v+(v-z)*q]
    })
  }
  const end=[[-258.4,-357],[-260.7,-349.8],[-258.9,-344.5],[-253.4,-340.3],[-244,-334],[-241.1,-328.4],[-242.1,-322.1]]
  if(from===4)return align([[448,-247.1],[439,-252.7],[433,-257.8],...north(),...end])
  if(from===5&&to===3){
    // ⑥の島を発車し、南西端を回って北へ。④は往復とも同一の乗降場を使用。
    const loop=[[-258,-298.5],[-265.5,-294.8],[-273,-295.4],[-280,-300],[-282.4,-306.5],[-281.2,-312.3],[-271,-328.2],[-265,-338.4],[-262,-350],[-261,-358.3]]
    const enter=[[548,52],[540.5,59],[531,63.0],[502,68.8],[484,71.6],[476,77],[471.8,81.6],[467,83.7],[463,83.2],[459.7,80.5],[458.3,76.7],[459.4,72.8],[462.5,70],[467,68.9],[482,67.5],[491,64.5]]
    return align([...loop,...north().reverse(),...middle.reverse(),...east().reverse(),...enter])
  }
  throw new RangeError('運行区間外')
}
const incline=[[-114,.02],[-98,.26],[-91.5,.94],[-82.8,1.83],[-70.65,3.17],[-70.5,3.35],[-61.5,3.35],[-61.35,3.17],[-47.82,2.38],[-32.4,1.2],[-18.4,.5],[1,.009]]
function elevation(x,z){
  if(x<640||z> -145)return .022
  const a=Math.atan2(.63085,.77591),c=Math.cos(a),s=Math.sin(a)
  const t=-c*(x-556.63)-s*(z+147.41),q=s*(x-556.63)-c*(z+147.41)
  if(t< -114||t>1||q<141||q>184)return .022
  for(let i=1;i<incline.length;i++){
    const [b,k]=incline[i],[d,h]=incline[i-1]
    if(t<=b)return .013+T.MathUtils.lerp(h,k,(t-d)/(b-d))
  }
  return .022
}
// 振れを均す距離は固定。交差点の細かい打点と長い直線の両方で同じ加減速を使う。
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
function section(points,from,profile){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal')
  curve.arcLengthDivisions=points.length*36
  const count=Math.ceil(curve.getLength()/.35)
  let nodes=curve.getSpacedPoints(count)
  for(let pass=0;pass<3;pass++){
    const smooth=[]
    for(let i=0;i<=count;i++){
      const m=Math.min(i,count-i,6),p=new T.Vector3()
      for(let k=i-m;k<=i+m;k++)p.add(nodes[k])
      smooth.push(p.multiplyScalar(1/(2*m+1)))
    }
    nodes=smooth
  }
  const v=new Float64Array(count+1),t=new Float64Array(count+1)
  const dist=new Float64Array(count+1),turn=new Float64Array(count+1),dir=new Float64Array(count+1)
  const slope=new Float64Array(count+1),underRing=new Uint8Array(count+1)
  for(let i=0;i<=count;i++){
    const a=nodes[Math.max(0,i-4)],b=nodes[Math.min(count,i+4)]
    dir[i]=Math.atan2(b.z-a.z,b.x-a.x)
    if(i)dist[i]=dist[i-1]+Math.hypot(nodes[i-1].x-nodes[i].x,nodes[i-1].z-nodes[i].z)
  }
  for(const i of [0,count]){
    const a=points[i?points.length-2:0],b=points[i?points.length-1:1]
    dir[i]=Math.atan2(b[1]-a[1],b[0]-a[0])
  }
  const length=dist[count]
  for(let i=0;i<=count;i++){
    const a=Math.max(0,i-5),b=Math.min(count,i+5)
    turn[i]=angle(dir[b]-dir[a])/(dist[b]-dist[a])
    const p=nodes[i],c=Math.cos(dir[i]),s=Math.sin(dir[i])
    const front=elevation(p.x+2.545*c,p.z+2.545*s),rear=elevation(p.x-2.255*c,p.z-2.255*s)
    p.y=rear+(front-rear)*2.255/4.8
    slope[i]=Math.atan2(front-rear,4.8)
    // リング下の柱間から得た速さを海上の直線で使い、構内・横断部と高架では速度を落とす。
    const distanceToStop=Math.min(dist[i],length-dist[i])
    const sea=p.z>94&&p.z<330&&Math.abs(Math.hypot(p.x,p.z)-320.74)<7
    underRing[i]=sea?1:0
    const hall=p.x>278&&p.x<489&&p.z>80&&p.z<245
    const coast=p.z>245&&p.x>305
    const crossing=Math.hypot(p.x-508,p.z-354)<11
    const openRoad=(from===3||from===4)&&profile&&(p.x>539||p.z< -254)
    const slow=distanceToStop<36?9:distanceToStop<65?13:
      crossing?13:hall?15:p.y>.05?15:sea||coast||openRoad?20:18
    v[i]=Math.min(topSpeed,slow/3.6,Math.sqrt(1.12/Math.max(.0001,Math.abs(turn[i]))))
  }
  // 停留所を増やさず、道路上で停まる点の前と後を別々に積分する。
  // 発車からの秒数を単純に伸縮せず、各区間の上限速度で映像時分に寄せる。
  // 急カーブ、発進・制動に要する時間の方が長ければ物理側の下限を取る。
  const limit=v.slice()
  let pause=-1
  if(profile?.wait){
    let best=Infinity
    for(let i=1;i<count;i++){
      const p=nodes[i]
      const d=profile.crosswalk?Math.hypot(p.x-profile.crosswalk[0],p.z-profile.crosswalk[1]):
        Math.abs(length-dist[i]-profile.beforeBay)
      if(d<best){best=d;pause=i}
    }
  }
  turn[0]=turn[count]=0
  function run(start,end,seconds){
    function integrate(cap){
      v[start]=v[end]=0
      for(let i=start+1;i<end;i++){
        const cruise=underRing[i]?topSpeed:cap
        v[i]=Math.min(limit[i],cruise,Math.sqrt(v[i-1]**2+1.44*(dist[i]-dist[i-1])))
      }
      for(let i=end-1;i>start;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+1.66*(dist[i+1]-dist[i])))
      for(let i=start+1;i<=end;i++)t[i]=t[i-1]+2*(dist[i]-dist[i-1])/(v[i]+v[i-1])
      return t[end]-t[start]
    }
    if(integrate(topSpeed)>=seconds||!seconds)return
    let low=.55,high=topSpeed
    for(let k=0;k<18;k++){
      const mid=(low+high)*.5
      if(integrate(mid)>seconds)low=mid
      else high=mid
    }
    integrate(high)
  }
  if(pause>0){
    run(0,pause,profile.approach)
    run(pause,count,profile.seconds-profile.approach-profile.wait)
    for(let i=pause+1;i<=count;i++)t[i]+=profile.wait
  }else run(0,count,profile?.seconds)
  return {length,seconds:t[count],at(seconds){
    let lo=0,hi=count
    while(lo+1<hi){const mid=(lo+hi)>>1;if(t[mid]<seconds)lo=mid;else hi=mid}
    const start=lo===pause?t[lo]+profile.wait:t[lo]
    const dt=Math.min(t[hi]-start,Math.max(0,seconds-start)),speed=T.MathUtils.lerp(v[lo],v[hi],dt/(t[hi]-start))
    const step=dist[hi]-dist[lo],q=T.MathUtils.clamp((v[lo]+speed)*.5*dt/step,0,1),a=nodes[lo],b=nodes[hi]
    const mix=(a,b)=>T.MathUtils.lerp(a,b,q)
    return {x:mix(a.x,b.x),y:mix(a.y,b.y),z:mix(a.z,b.z),pitch:mix(slope[lo],slope[hi]),
      yaw:dir[lo]+angle(dir[hi]-dir[lo])*q,s:dist[lo]+q*step,speed,turn:mix(turn[lo],turn[hi]),front:0,middle:0,station:null}
  }}
}
// 手動便の映像内の秒。区間は発車から到着まで（走行中の一時停止を含む）。
// 各便の代表値。時計回りは反時計回りと停車順が異なり、この時分を転用しない。
// 19:15 は会場の夜表示と同じ境界。途中で時刻表示が変わっても発車時の一便を維持。
const daytime={
  // vbI2PSUJ34s 0:29, 6:06–6:48, 11:39–12:05, 15:53–16:13, 20:10–20:45, 23:52
  dwell:[0,42,26,20,35,0],
  legs:[
    {seconds:337},
    // 白い縦格子の手前でいったん止まり、前へ詰める。扉の操作は乗降位置でのみ行う。
    {seconds:291,wait:9,approach:273,beforeBay:11},
    // 13:37 頃に停止、14:06 頃に発進。車両中心は停止線の手前。
    {seconds:228,wait:29,approach:92,crosswalk:[499,361.8]},
    {seconds:237},{seconds:187}
  ]
}
const evening={
  // FFrtbO90JDg 2:30–4:00, 8:20–9:20, 12:57–13:35, 16:22 頃。両端は昼の値。
  dwell:[0,90,60,38,35,0],
  legs:[daytime.legs[0],{seconds:260},
    {seconds:217,wait:19,approach:73,crosswalk:[499,361.8]},
    {seconds:167},daytime.legs[4]]
}
const clockwise={dwell:[0,0,0,40,0,0],legs:[]}
// 会期の夜間映像（FFrtbO90JDg 2:30.16〜2:32.43）を参考に開扉の時間差と所要を近似。
// 戸口灯が点く順は前、中。閉扉は2:40.59〜2:43.90を参考にした代表値。
const opening=2.05,closing=2.20
const easeDoor=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function atBay(i,s=0,front=0,middle=0){
  const [x,z,yaw]=bays[i]
  return {x,y:elevation(x,z),z,yaw,pitch:0,s,speed:0,turn:0,station:i,front,middle}
}
const busSections=new Map()
function journey(from,route,hour=12){
  const {dwell,legs}=route.direction===1?clockwise:hour>=19.25?evening:daytime
  let current=from,sum=0
  const parts=[]
  function stop(i,first,last){
    const offset=sum,seconds=last?4.25:first?7.5:dwell[i]
    parts.push({seconds,station:i,at(t){
      const amount=delay=>easeDoor((t-.45-delay)/opening)*(last?1:easeDoor((seconds-.64-t)/closing))
      // 西ゲート南に途中停車した04-7523。降車時は両扉、一旦閉じた後は中扉だけで乗車。
      // 他の停留所、当停留所で乗り始める場合・降りる場合にはこの一便の扱いを流用しない。
      if(i===1&&!first&&!last){
        const front=amount(0)*easeDoor((13.2-t)/closing)
        const off=amount(.18)*easeDoor((14.2-t)/closing)
        const on=amount(26.65)
        const p=atBay(i,offset,front,Math.max(off,on))
        p.hold=t>=11&&t<18.5
        return p
      }
      return atBay(i,offset,first?0:amount(0),last?0:amount(first?0:.18))
    }})
  }
  stop(from,true,false)
  for(const to of [...route.via,route.to]){
    const profile=legs[current],key=profile??(current*10+to),offset=sum
    if(!busSections.has(key))busSections.set(key,section(roads(current,to),current,profile))
    const part=busSections.get(key)
    parts.push({length:part.length,seconds:part.seconds,from:current,to,at(t){
      const p=part.at(t);p.s+=offset;return p
    }})
    sum+=part.length
    stop(to,false,to===route.to)
    current=to
  }
  return parts
}
// bus-stops.js の待機列・上屋と tour.js の標柱・地図視点を車両座標で囲む。
// 進行方向の下限・上限、扉側への下限・上限（m）。①④⑥は標柱と乗車端が離れる。
// 幅は操作のための余裕を含む。車道を挟んだ反対側まで円形に広げない。
const platforms=[
  [[-14,8,1.4,6],[-15,-9,4,13]],
  [[-7,9,1.6,6.5]],
  [[-10,6,1.3,7]],
  [[-10,6,1.3,8],[-22,-7,7,15],[-8,-5,7,10]],
  [[-8,6,1.4,9],[-5,2,8,12]],
  [[-9,8,1.4,7],[-10,-5,0,3],[-2,7,6,10],[1,7,9,14]]
]
function atPlatform(i,eye){
  const [x,z,a]=bays[i],dx=eye.x-x,dz=eye.z-z,c=Math.cos(a),s=Math.sin(a)
  const u=dx*c+dz*s,v=dx*s-dz*c
  return platforms[i].some(([l,r,near,far])=>u>=l&&u<=r&&v>=near&&v<=far)
}
export function stopService({world,chart,nav,go,hour}){
  const button=document.createElement('button'),panel=document.createElement('dialog')
  button.hidden=true;button.type='button';button.className='glass';button.id='moverBoard'
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','moverRoutes')
  panel.className='paper';panel.id='moverRoutes';panel.setAttribute('aria-labelledby','moverTitle')
  button.classList.add('tour')
  document.body.append(panel)
  const en=()=>document.documentElement.lang==='en'
  const stops=codes.map(code=>chart.all.find(s=>s.code===code))
  const title=i=>'①②③④⑤⑥'[i]+' '+(en()?names[i]:stops[i].name.replace(/^e Mover /,''))
  let mesh,current=-1,time=0,arrivedDistance=0,leaving=null,arriving=false,source
  const serving=(i,h)=>i>=0&&h>=9&&h<=21.25&&(i<4||h>=11.5)
  // nav.spot は歩き始めた地点のまま。会場の歩行視点から車両を先に見せ、
  // 乗車口・待機列に着いた時だけボタンを出す。駅の乗車中は地上の座標を使わない。
  const onFoot=()=>nav.spot?.mode==='walk'&&(nav.focus.mode??nav.spot.mode)==='walk'&&!world.chuo?.active
  function nearby(){
    const {base}=nav.focus
    if(!onFoot()||!Number.isFinite(base.y)||Math.abs(base.y-1.67)>.9)return -1
    for(let i=0;i<bays.length;i++){
      const [x,z]=bays[i]
      if((base.x-x)**2+(base.z-z)**2<=32**2&&stops[i])return i
    }
    return -1
  }
  const blocked=()=>document.body.matches('.loading,.failed,.visiting,.riding,.vtol,.uncluttered,[data-act]')||
    document.body.dataset.mode!=='walk'||document.querySelector('dialog[open]:not(#moverRoutes),#morePanel:not([hidden]),#weather:not([hidden]),#eventsMenu.expand,#speedMenu:not([hidden])')
  const ready=i=>i>=0&&!leaving&&i===current&&nearby()===i&&atPlatform(i,nav.focus.base)&&!blocked()
  function frame(s){
    const i=s?.mode==='walk'?codes.indexOf(s.code):-1
    if(!serving(i,hour())||!atPlatform(i,{x:s.p[0],z:s.p[2]}))return s
    const [x,z]=bays[i],t=[x,1.55,z]
    return {...s,t,street:[s.p,t],fov:Math.max(s.fov,innerWidth<innerHeight?84:i===2?88:i===1?69:61)}
  }
  let previousLanguage,forward=false,waiting=false,service=0,alighting=null,layover=null
  const trip=document.createElement('div'),view=document.createElement('button'),cancel=document.createElement('button')
  trip.id='moverTrip';trip.className='tour';trip.hidden=true
  const exit=document.createElement('button')
  exit.id='moverExit'
  for(const el of [view,cancel,exit]){
    el.type='button';el.className='glass'
    Object.assign(el.style,{padding:'0 7px',fontSize:'13px',height:'36px',borderRadius:'18px',margin:'2px'})
  }
  const overlay=(document.getElementById('viewer')||document.body)
  const stopName=document.createElement('div')
  stopName.className='glass';stopName.setAttribute('role','status')
  stopName.style.cssText='border-radius:14px;margin:4px auto;padding:4px 12px;width:max-content;max-width:94vw;font-size:13px'
  trip.append(view,cancel,stopName)
  overlay.append(button,trip)
  // 乗車中だけ車内で視線を変える。歩行の向きと保存される現在地は変えない。
  // 小画面で歩行ボタンが車窓の中央を覆う。乗車中だけ歩行操作と出発地点の表示を隠す。
  // 目的地変更、取消、降車で trip が閉じれば、会場側の表示条件に直ちに戻る。
  const ridingStyle=document.createElement('style')
  ridingStyle.textContent=`
    #moverBoard,#moverTrip{position:fixed;left:0;right:0;margin:auto;top:calc(var(--top) + 62px);z-index:5;width:max-content;max-width:96vw;text-align:center;pointer-events:auto}
    .handheld :is(#moverBoard,#moverTrip){top:calc(var(--top) + 52px)}
    #moverBoard,#moverExit{background:white;color:#142c39;height:42px;padding:0 16px;font-size:14px;border-radius:22px}
    #moverTrip{display:flex;flex-wrap:wrap;align-items:center;justify-content:center}
    #moverTrip [role=status]{flex-basis:100%;overflow-wrap:anywhere}
    body:is(.loading,.failed,.visiting,.riding,.vtol,.uncluttered,[data-act],:not([data-mode=walk])) :is(#moverBoard,#moverTrip),
    body:has(dialog[open],#morePanel:not([hidden]),#weather:not([hidden]),#eventsMenu.expand) :is(#moverBoard,#moverTrip),
    #viewer:has(#speedMenu:not([hidden])) #moverBoard,
    #viewer:has(>#moverTrip:not([hidden])) :is(#walking,#walk,#paceTip,#speedMenu,#spot,#hint,#radar,#lensTools,#liftAction,#enterFrance){display:none!important}
    #viewer:has(>#moverBoard:not([hidden])) #notify{top:calc(var(--top) + 112px)}
    #viewer:has(>#moverTrip:not([hidden])) #notify{top:calc(var(--top) + 192px)}
    @media(max-width:1024px) and (orientation:portrait){
      #viewer:has(>#audio:not([hidden])) #moverBoard{top:auto;bottom:calc(var(--bottom) + 144px)}
      #viewer:has(>#audio:not([hidden])) #moverTrip{top:auto;bottom:calc(var(--bottom) + 128px)}
    }
    @media(max-width:1024px) and (orientation:landscape){
      #viewer:has(>#audio:not([hidden])) :is(#moverBoard,#moverTrip){margin-left:var(--edge);max-width:calc(50vw - 2 * var(--edge))}
    }`
  trip.append(ridingStyle)
  const seat=document.createElement('select')
  seat.id='moverSeat';seat.className='glass'
  seat.style.cssText='max-width:31vw;min-width:70px;background-color:#12394e;color:white;font:inherit;font-size:13px;border-radius:18px;height:36px;margin:2px;padding:0 6px;vertical-align:middle'
  trip.prepend(seat)
  const viewpoints=[
    ['通路','通路','Aisle'],['着座左1人席','左の席','Left seat'],['着座右2列目窓側','右の席','Right seat'],
    ['着座右車窓','右の車窓','Right window'],['後方から前','後部席','Rear seat'],['前方から後ろ','後ろ向き','Facing back']
  ]
  const scene=document.getElementById('scene')
  let lookX=0,lookY=0,gesture=null,tap=null
  function clearLook(){
    if(gesture&&scene?.hasPointerCapture(gesture.id))scene.releasePointerCapture(gesture.id)
    lookX=lookY=0;gesture=tap=null
  }
  function seatMenu(){
    const last=seat.value,v=mesh?.userData.cabin?.views
    seat.replaceChildren()
    for(const [key,ja,english] of viewpoints){
      if(!v?.[key]?.eye||!v[key].target)continue
      seat.add(new Option(previousLanguage?english:ja,key))
    }
    if(v?.[last]&&[...seat.options].some(o=>o.value===last))seat.value=last
    seat.hidden=!forward||seat.length<2
    seat.setAttribute('aria-label',previousLanguage?'View inside the bus':'車内の視点')
    seat.title=previousLanguage?'Drag the scene to look around. Double-click to reset the view.':'画面をドラッグして見回す。ダブルクリックで元の向きに戻す'
  }
  seat.onchange=clearLook
  const inside=()=>!!(leaving&&forward&&mesh?.userData.cabin?.eye)
  function look(e){
    if(!leaving)return
    // 乗車中は歩行側へ指の操作を渡さないため、操作を隠した後のタップ復帰もここで扱う。
    if(e.type==='pointerdown'&&e.isPrimary&&e.button===0&&document.body.matches('.uncluttered'))tap=e
    if(tap&&tap.pointerId===e.pointerId){
      if(Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)>7)tap=null
      if(tap&&e.type==='pointerup'){
        document.body.classList.remove('uncluttered')
        document.getElementById('reveal').textContent=''
      }
      if(e.type!=='pointermove'&&e.type!=='pointerdown')tap=null
    }
    if(!inside()){e.stopImmediatePropagation();return}
    if(e.type==='pointermove'&&!gesture)return
    e.stopImmediatePropagation()
    if(e.type==='pointerdown'&&!gesture&&e.button===0){
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,pan:lookX,tilt:lookY}
      scene.setPointerCapture(e.pointerId)
    }else if(gesture&&gesture.id===e.pointerId){
      if(e.type==='pointermove'){
        const k=2.05/Math.max(260,scene.clientHeight)
        lookX=gesture.pan+(gesture.x-e.clientX)*k
        lookY=T.MathUtils.clamp(gesture.tilt+(e.clientY-gesture.y)*k,-1.25,1.25)
      }else gesture=null
    }
  }
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])scene?.addEventListener(type,look,true)
  scene?.addEventListener('dblclick',e=>{if(inside()){e.stopImmediatePropagation();clearLook()}},true)
  window.addEventListener('keydown',e=>{
    if(!leaving||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||
        e.target?.closest?.('select,input,textarea,[contenteditable],video'))return
    if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)||!inside()&&e.code.startsWith('Arrow')){
      e.preventDefault();e.stopImmediatePropagation();return
    }
    if(!inside())return
    if(e.code==='Home')clearLook()
    else if(e.code==='ArrowLeft'||e.code==='ArrowRight')lookX+=e.code==='ArrowLeft'?-.09:.09
    else if(e.code==='ArrowUp'||e.code==='ArrowDown')lookY=T.MathUtils.clamp(lookY+(e.code==='ArrowUp'?.07:-.07),-1.25,1.25)
    else return
    e.preventDefault();e.stopImmediatePropagation()
  },true)
  let nearStop
  function stationLabel(i){
    if(nearStop===i&&stopName.lang===document.documentElement.lang)return
    nearStop=i;stopName.lang=document.documentElement.lang
    stopName.hidden=i==null
    stopName.textContent=i==null?'':title(i)
  }
  view.onclick=()=>{forward=!forward;clearLook();caption()}
  cancel.onclick=()=>{if(leaving&&!blocked())place(nav.spot)}
  exit.onclick=()=>{
    if(!leaving||!alighting||blocked())return
    // 同じ停車の残りを地上から見る。すぐに乗り直しても閉扉を早めない。
    layover=alighting
    finishTrip(layover.part.at(layover.elapsed))
  }
  // 車外は各系統の終点。途中下車しても車両の行先は変わらない。
  function destination(direction,h){
    const terminal=direction===1?0:h<11.5?3:5
    const s=stops[terminal]
    if(s?.name)mesh?.userData.destination(s.name.replace(/^e Mover /,''),names[terminal])
  }
  function caption(){
    previousLanguage=en();seatMenu()
    button.textContent=service?(previousLanguage?'Take e Mover':'e Mover に乗る'):(previousLanguage?'e Mover hours':'e Mover 運行時間')
    button.title=current<0?'':title(current)
    button.hidden=!waiting||!!leaving
    trip.hidden=!leaving
    exit.textContent=previousLanguage?'Get off here':'ここで降りる'
    stationLabel(leaving?nearStop:null)
    view.textContent=previousLanguage?(forward?'Follow bus':'Inside the bus'):(forward?'車両を見る':'車内から見る')
    cancel.textContent=previousLanguage?'Cancel':'乗車を取り消す'
  }
  const place=s=>{
    clearLook();leaving=alighting=null
    trip.hidden=button.hidden=true;exit.remove()
    if(panel.open)panel.close()
    if(mesh)mesh.visible=false
    current=-1
    if(!arriving)layover=null
    if(s?.mode==='walk')park(0)
  }
  function park(dt){
    const i=nearby(),changed=i!==current
    if(changed){
      current=i
      if(panel.open)panel.close()
      if(!arriving){time=5;arrivedDistance=0;layover=null}
      else time=0
    }
    if(i<0){
      if(changed){button.hidden=true;if(mesh)mesh.visible=false}
      return
    }
    const h=hour(),run=serving(i,h)?(h<11.5?1:2):0
    const show=atPlatform(i,nav.focus.base)
    if(changed||run!==service||show!==waiting||previousLanguage!==en()){
      if(run&&!mesh){mesh=vehicle(world.light);world.scene.add(mesh)}
      if(mesh){
        mesh.visible=!!run
        if(changed)mesh.userData.cabin?.notice?.()
        if(run&&!arriving&&(changed||run!==service))destination(departures(h,i)[0].direction,h)
      }
      waiting=show;service=run;caption()
      if(panel.open){
        if(!ready(i))panel.close()
        else open()
      }
    }
    if(!run)return
    if(!panel.open)time+=dt
    if(layover){
      if(!panel.open)layover.elapsed+=dt
      if(layover.elapsed<layover.part.seconds){drive(layover.part.at(layover.elapsed));return}
      layover=null;time=5
    }
    drive(atBay(i,arrivedDistance,easeDoor((4.5-time)/closing)))
  }
  function open(){
    const from=current
    if(!ready(from))return
    nav.stop()
    const lang=en(),h=hour(),runs=departures(h,current)
    const close=document.getElementById('notes').querySelector('form').cloneNode(true)
    const closeButton=close.querySelector('button')
    closeButton.setAttribute('aria-label',lang?'Close':'閉じる')
    if(!closeButton.querySelector('svg')){closeButton.textContent='×';closeButton.style.fontSize='24px'}
    const name=document.createElement('h2'),intro=document.createElement('p')
    name.id='moverTitle';name.style.paddingRight='24px';name.textContent='e Mover · '+title(current)
    intro.textContent=!runs.length?(current>=4?
      (lang?'Stops ⑤ and ⑥ were served from 11:30 to about 21:15. Change the time to board.':'⑤・⑥の運行は11時30分から21時15分頃までです。「時刻と天気」で時刻を変えると乗車できます。'):
      (lang?'The 2025 manual service ran from 9:00 to about 21:15. Change the time to board.':'会期中の手動便は9時から21時15分頃まで。「時刻と天気」で時刻を変えると乗車できます。')):
      (h<11.5?(lang?'From July 1, only stops ①–④ were served before 11:30. ':'7月1日以降の11時30分までは①〜④の区間運行。'):'')+
      (lang?'Choose your stop to ride inside the bus. Drag to look around. At intermediate stops, select “Get off here” when the front door opens. Timings and turns are approximate.':'行き先を選ぶと車内に移ります。ドラッグで見回せます。途中の停留所で前扉が開いたら「ここで降りる」を選べます。走行時間・停車時間と曲がり方には推定を含みます。')
    panel.replaceChildren(close,name,intro)
    for(const dir of [0,1]){
      const destinations=runs.filter(r=>r.direction===dir)
      if(!destinations.length)continue
      const heading=document.createElement('h3')
      heading.textContent=(lang?['Counterclockwise','Clockwise']:['反時計回り','時計回り'])[dir]
      panel.append(heading)
      for(const route of destinations){
        const b=document.createElement('button')
        b.type='button';b.textContent=title(route.to)
        if(route.via.length){
          const via=route.via.map(i=>'①②③④⑤⑥'[i]).join(' → ')
          const line=document.createElement('span')
          line.textContent=lang?'via '+via:via+' 経由'
          line.style.cssText='display:block;font-size:13px;line-height:1.4;margin-top:3px;color:#d2e7ef'
          b.append(line)
        }
        b.style.cssText='display:block;white-space:normal;overflow-wrap:anywhere;text-align:left;padding:.58em .9em;margin:.42em 0;width:100%;height:auto;line-height:1.4;border-radius:9px;background:#123d58;color:white'
        b.onclick=()=>{
          if(!panel.open||b.parentNode!==panel||!ready(from))return
          if(!mesh?.visible||!departures(hour(),current).some(r=>r.to===route.to&&r.direction===dir)){open();return}
          panel.close()
          const parts=journey(current,route,hour())
          destination(dir,hour())
          const remaining=easeDoor((4.5-time)/closing)
          if(layover){
            const {part,elapsed}=layover
            parts[0]={seconds:part.seconds-elapsed,at:t=>part.at(t+elapsed)}
            layover=null
          }else if(remaining>0){
            const i=current,s=arrivedDistance
            parts.unshift({seconds:closing,at:t=>atBay(i,s,remaining*easeDoor(1-t/closing))})
          }
          source=nav.spot;leaving={...route,parts,after:current};time=0;stationLabel(null)
          updateNotice(current)
          forward=!!mesh?.userData.cabin?.eye
          clearLook();caption();seat.selectedIndex=0
          const start=parts[0].at(0)
          drive(start);rideCamera(start);stationLabel(start.station)
          if(forward)scene?.focus({preventScroll:true})
        }
        panel.append(b)
      }
    }
    if(!panel.open)panel.showModal()
  }
  button.onclick=open
  function finishTrip(p){
    const dest=stops[p.station]
    arrivedDistance=p.s
    arriving=true
    try{go(dest)}finally{arriving=false}
  }
  function updateNotice(station){
    const order=[current,...leaving.via,leaving.to],i=order.indexOf(station)
    if(i<0)return
    const next=order[Math.min(i+1,order.length-1)],stop=stops[next]
    if(stop?.name)mesh.userData.cabin?.notice?.('',stop.name.replace(/^e Mover /,''),names[next])
    leaving.after=station
  }
  function drive(p){
    if(leaving&&p.station!=null&&leaving.after!==p.station)updateNotice(p.station)
    mesh.position.set(p.x,p.y,p.z)
    mesh.rotation.set(0,-p.yaw,p.pitch,'YXZ')
    mesh.userData.motion(p.s,p.turn)
    mesh.userData.doors(p.front,p.middle,p.speed,p.station,p.hold)
  }
  function rideCamera(p){
    const cabin=mesh.userData.cabin
    const local=v=>mesh.localToWorld(new T.Vector3(...v)).toArray()
    if(forward&&cabin?.eye&&cabin.target){
      const v=cabin.views?.[seat.value]??cabin
      const [x,y,z]=v.eye,[a,b,c]=v.target
      const yaw=Math.atan2(c-z,a-x)+lookX
      const pitch=T.MathUtils.clamp(Math.atan2(b-y,Math.hypot(a-x,c-z))+lookY,-1.47,1.47)
      // 近くの手すりを欠かさないよう、会場カメラの接写距離に注視点を置く。
      const r=.6*Math.cos(pitch)
      world.aim(local(v.eye),local([x+Math.cos(yaw)*r,y+.6*Math.sin(pitch),z+Math.sin(yaw)*r]),innerWidth<innerHeight?84:v.fov??67,0)
      return
    }
    // ①②④⑥は低い上屋の下で乗降口を見る。⑤は白い膜が車道の縁まで覆う。
    const stop=easeDoor(1-p.speed/2)
    const distance=i=>Math.hypot(p.x-bays[i][0],p.z-bays[i][1])
    let platform=-1,cover=0
    if(!forward)for(const i of [0,1,3,5]){
      const amount=easeDoor(((i===3?42:32)-distance(i))/12)
      if(amount>0){platform=i;cover=amount;break}
    }
    const west=platform===0?cover:0,low=cover-west
    // ⑤だけは車両の後方を経て反対側へ回る。
    const east=forward?0:easeDoor((38-distance(4))/20)
    const facing=1-2*east
    const d=forward?3.61:-8.5+stop*(5.9*facing*facing+2.52*west+1.5*low)
    const side=forward?0:-facing*(3.8+stop*(3.4-3.1*west-2.68*low-.5*east))
    const height=forward?1.91:3.6-stop*(.95+.53*east)
    const eye=local([d,height,side])
    if(cover){
      // 車体が曲がっても上屋の縁からの離れは停留所の軸で測る。
      // 屋根を過ぎてから視点を上げる。車道側へ寄せる間も支柱や屋根は残す。
      const [x,z,a]=bays[platform],nx=-Math.sin(a),nz=Math.cos(a)
      const across=(eye[0]-x)*nx+(eye[2]-z)*nz
      const shift=cover*Math.max(0,-1.55-(platform===0?2.55:2.97)*stop-across)
      eye[0]+=nx*shift
      eye[2]+=nz*shift
      eye[1]+=cover*((platform===0?1.66:1.54)-height)
    }
    const lead=forward?14:4.2*(1-stop)+.25*low*stop
    const portrait=innerWidth<innerHeight
    const fov=forward?(portrait?77:58):portrait?98+stop*(32*west+27*low+10*east):61+stop*(16*west+5*low)
    world.aim(eye,local([lead,1.38+(.08*low-.1*west)*stop,0]),fov,0)
  }
  function tick(dt){
    if(!leaving){park(dt);return}
    if(nav.spot!==source||!onFoot()){place(null);return}
    if(previousLanguage!==en())caption()
    time+=dt
    let elapsed=time
    for(const part of leaving.parts){
      if(elapsed>=part.seconds){elapsed-=part.seconds;continue}
      const p=part.at(elapsed)
      const canExit=p.station!=null&&leaving.via.includes(p.station)&&p.front===1
      if(canExit!==!!alighting){
        if(canExit)trip.append(exit)
        else exit.remove()
      }
      alighting=canExit?{part,elapsed}:null
      drive(p);stationLabel(p.station);rideCamera(p)
      return
    }
    const last=leaving.parts.at(-1),p=last.at(last.seconds)
    drive(p);finishTrip(p)
  }
  return {place,tick,frame,get riding(){return !!leaving}}
}
