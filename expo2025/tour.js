import {planTrip} from './s16-ride.js'
import {onPad,padWalk,padPlace} from './vertiport-pad.js'
import {visitorZone} from './visitor-boundary.js'
import {originalLabel} from './visitor-english.js'
import {bookshopShut} from './visitor-boundary.js'
import {cellWestBlocked} from './cell-west.js'
import {waveFloor} from './theatre.js'
import {eastLinesBlocked} from './east-lines.js'
import {electricityFloor} from './electricity-visit.js'
import {bahrainFloor} from './bahrain-route.js'
import {azFloor,cafeLift,changeFloor} from './az-way.js'
import {kuwaitWay,kuwaitFloor,kuwaitLanding} from './kuwait-path.js'
import {japanWestBlocked} from './japan-board.js'
import {belgiumBarrier} from './belgium-heart.js'
import {philippinesLevel} from './philippines-visit.js'
import {exhibitLevel,approachHeight} from './exhibit-route.js'
import {retailWay} from './australia-retail.js'
import {manekiBlocked} from './maneki-menus.js'
import {brazilCourtBlocked,brazilQueueClear} from './brazil-edge.js'
import {apronBlocks} from './arena-apron.js'
import {italianKiosksBlocked} from './italian-kiosks.js'
import {waterReturnsBlocked} from './water-returns.js'
import {tablesBlocked} from './waterside-tables.js'
import {luxRetailWay,luxRetailHeight} from './lux-retail.js'
import {sweetsWay,sweetsHeight} from './p02-sweets-plan.js'
import {bashoWay,bashoHeight} from './b44-basho-plan.js'
import {convenienceWay,convenienceHeight,convenienceUpstairs} from './convenience.js'
import {honeyWay,honeyHeight} from './b44-honey.js?v=240a'
import {kuraWay,kuraHeight} from './kura-visit.js'
import {myakuServiceBlocked} from './myaku-service.js'
import {coEntryBlocked} from './co-cloud.js'
import {myakuSideBlocked} from './myaku-entry.js'
import {commonsCLeaf} from './commons-c-open.js'
import {commonsSideBlocked} from './commons-corners.js'
import {nomoFanBlocked} from './nomo-fan.js'
import {marbleLampBlock} from './side-marbles.js'
import {eastGableBlocked} from './east-gable.js'
import {lifeWater} from './basins.js'
import {japanFloor} from './japan-path.js'
import {australiaFloor} from './australia-visit.js'
import {hungaryWay} from './hungary-posts.js'
import {lifeWay} from './life-entrance.js'
import {lifeFloor} from './life-hall.js'
import {rayAccess} from './ray-access.js'
import {diningWay,oppositeBlocked} from './emirates-dining-way.js'
import {emiratesCourtBlocked} from './emirates-court-data.js'
import {emiratesInteriorBlocked,emiratesInteriorEntrance} from './emirates-interior-data.js'
import {shinePass} from './shine-porch.js'
import {womenPoolBank} from './women-pool-crown.js'
import {womenWay} from './women-house.js'
import {womenBarrier} from './women-ground.js'
import {terraceLevel,terraceClear} from './water-terraces.js'
import {originX,originZ,angle as stageBearing} from './basin-layout.js'
import {frame as gateFrame} from './arch-layout.js'
import {linkLevel,linkBarrier} from './roof-links.js'
import {stationLevel} from './yumeshima.js'
import {monumentAt,photoLevel} from './monuments.js'
import {rinnBlocked} from './rinn-form.js'
import {portugalFrontBlocked} from './portugal-front.js'
import {seatBlocked} from './seat-rows.js'
import {queueBlocked} from './portalGlass.js'
import {ringStreetBlocked} from './ring-street.js'
import {plinthBlock} from './statues.js'
import {hallPass,hallStandBlocked} from './hall-counter.js'
import {counterAccess} from './registration.js'
import {boothBlock} from './stalls.js'
import {courtFront} from './village-court.js'
import {northCourt} from './village-north.js'
import {serviceBlock} from './joinery.js'
import {access as elevatorAccess,atElevator} from './elevator-ride.js'
import {journey,onLanding,boardingHeight} from './escalators.js'
import {route} from './path.js'
import {breadBlocked} from './france-line.js'
import {franceAccess,francePick} from './france-walk.js'
import {turkmenLevel} from './turkmen-visit.js'
import {walkPace} from './walk-pace.js'
import {walkLimit,walkSetting} from './walk-limit.js'
import {chuo} from './chuo-link.js'
import * as T from './lib/three.module.min.js'
const V=(...p)=>new T.Vector3(...p)
const clamp=T.MathUtils.clamp,rad=T.MathUtils.degToRad
export const spots=[
  ['大屋根リング','夢洲上空','air',[210,212,614],[0,-12,0],47,[279,16,155]],
  ['リングの木組み','リンググラウンドウォーク','walk',[317,1.68,-8],[314,4.5,21],62,[317,5,-8]],
  ['スカイウォーク','大屋根リング屋上','roof',[-45,14.18,307.1],[-91,14.6,298],59,[-174,14,259]],
  ['静けさの森','会場中央','walk',[-2,3.05,-102],[11,2.72,-104],67,[10.61,13,-103.85]],
  ['フランス館','エンパワーリングゾーン','walk',[232,1.69,-37],[211,7.7,-9],58,[202,17,-9]],
  ['ポーランド館','セービングゾーン','walk',[-193,1.69,49],[-151,6.5,74],53,[-146,13,74]],
  ['オランダ館','セービングゾーン','walk',[-278,1.69,64],[-274,6,32],47,[-275,14,32]],
  ['シンガポール館','セービングゾーン','air',[-327,30,-13],[-277,6,-4],45,[-279,17,-5]],
  ['日本館','東ゲートゾーン','air',[333,35,125],[395,7,77],53,[397,14,82]],
  ['ウォータープラザ','水上ステージ','seat',[-61,5.9,171],[-78,7.55,229],53,[-78,19,229]],
  ['水辺のたこ焼き','ウォータープラザの水際','food',[-56.868,1.035,182.866],[-57,.88,183.22],33,[-57,1.3,183]],
  ['夕暮れの大阪湾','大屋根リング海上部','air',[-84,38,375],[-225,14,269],44,[-241,18,214]],
  ['いのちパーク','霧の彫刻','walk',[-33.74,1.36,84.6],[-27.8,.75,66],65,[-28.54,7,68.55]],
  ['森東の自動販売機','静けさの森・東側','walk',[87.9791,1.66,-108.0094],[85.7129,1.43,-105.4747],71.99,[87.71,2,-104.91]],
  ['Infinite Garden','静けさの森・レアンドロ・エルリッヒ','walk',[38.751,1.685,-50.0904],[36.691,1.44,-54.448],71,[36.98,3,-54.4]],
  ['ポップアップステージ 東内','アメリカ館前','walk',[278,1.8,-56.18],[271,1.70,-61.58],62,[271.011,7.3,-61.287]],
  ['光のひろば','遊び場','walk',[280.13,1.67,-32.05],[270,1.35,-24],69,[270,4,-24]]
].map(([name,zone,mode,p,t,fov,mark],index)=>({name,zone,mode,p,t,fov,mark,index,dusk:index===11}))
export function catalogue(db,guide){
  const direct=new Map([['P12',4],['S20',5],['S13',6]])
  // 会期の乗り場標と、乗り場へ向かう通路の視点を分ける。
  const busStops={"A11":["①","西ゲート北ターミナル",[-601.7,1.67,-493.1147],[-599.0569,1.85,-498.9723],52,[-598.778,-498.185]],"A12":["②","西ゲート南停留所",[-414.9293,1.67,-112.82675],[-418.7787,1.32,-110.4442],57,[-417.419,-109.073]],"A13":["③","リング東停留所",[278.2314,1.67,267.6072],[270.9005,1.98,269.0698],56,[271.93,268.99]],"B46-5":["④","東ゲート南停留所",[483.3421,1.67,57.787],[488.8866,1.69,52.5647],64,[489.45,52.397]],"B0-4":["⑤","東ゲート北停留所",[457.5102,1.67,-233.929],[462.7237,1.61,-236.5895],59,[462.529,-235.727]],"A15":["⑥","リング西ターミナル",[-243.5183,1.67,-316.4854],[-243.8151,1.64,-310.3615],61,[-240.741,-300.465]]}
  const portrait=globalThis.innerWidth<globalThis.innerHeight
  // 展示室の正面と飲食の入口。地図から歩き出せるよう、各館の入口を望む目線を使う。
  const galleryAndDining={
    'E13':[[255.792,1.67,241.501],[262.265,1.9,248.566],60,75],
    'L01':[[-647.478,1.674,-594.515],[-635.675,2.7,-588.776],60,75],
    'B18-1':[[-39.474,1.67,-146.507],[-37.796,1.15,-152.187],60,75],
    'B35-0':[[-49.232,1.67,-143.899],[-48.619,1.55,-150.973],60,75],
    'B37-0':[[-58.091,1.67,-89.356],[-54.948,1.75,-73.136],60,75],
    'B84-0':[[-237.752,1.67,131.226],[-244.825,1.55,129.05],60,75]
  }
  return guide.map(info=>{
    const {name,id,at,code}=info
    if(busStops[code]){
      const [number,title,p,t,base,at]=busStops[code]
      const fov=portrait?Math.min(87,base+19):base
      return {...info,name:'e Mover '+title,alias:'バス停 バス乗り場 場内バス 外周バス 移動バス イームーバー ebass e-bus ebus e mover bus stop '+number+' '+info.name,at,p,t,street:[p,t],mark:[at[0],3.1,at[1]],mode:'walk',index:-1,fov}
    }
    if(info.spot!=null)return {...spots[info.spot],...info}
    if(code==='C07'){
      const p=[78.87834,1.67,-245.27982],t=[76.94248,5.27,-233.437]
      return {...info,p,t,street:[p,t],mark:[73.93,12,-216.6],mode:'walk',index:-1,fov:globalThis.innerWidth<globalThis.innerHeight?69:58,rise:.049}
    }
    if(code==='X04'){
      const p=[-42.0454,1.67,158.7693],t=[-22.97668,1.67,147.78828]
      return {...info,p,t,street:[p,t],mark:[-19.09,12.8,149.35],mode:'walk',index:-1,fov:48.5,rise:.258}
    }
    if(code==='P23'||code==='P32'){
      const at=code==='P23'
      const p=at?[127.63,1.67,119.53]:[83.8,1.67,112.18]
      const t=at?[150.25,8.6,115.64]:[81.14,3.56,120.28]
      return {...info,p,t,street:[p,t],mark:[t[0],at?17:7.6,t[2]],mode:'walk',index:-1,fov:at?49:59}
    }
    if(code==='B0-7'||code==='C11'){
      const station=code==='B0-7'
      const p=station?[531.38554,1.67,-261.08370]:[14.13471,1.67,-306.33955]
      const t=station?[540.83794,3.83,-272.60161]:[13.79743,4.021,-296.75586]
      return {...info,p,t,street:[p,t],mark:[t[0],6,t[2]],mode:'walk',index:-1,fov:station?51:64}
    }
    if(code==='B35-1'){
      const [p,t,wide,tall]=[[-62.523,1.67,-136.902],[-62.59,1.89,-140.722],60,75],street=[p,t]
      return {...info,p,t,street,door:street,mark:[t[0],5,t[2]],mode:'walk',index:-1,fov:portrait?tall:wide,rise:0}
    }
    if(Object.hasOwn(galleryAndDining,code)){
      const [p,t,wide,tall]=galleryAndDining[code],street=[p,t]
      return {...info,p,t,street,door:street,mark:[t[0],5,t[2]],mode:'walk',index:-1,fov:portrait?tall:wide,rise:0}
    }
    // リングサイドマーケットプレイス西。広場から外階段と二階の飲食店へ。
    if(code==='B3-0'){
      const p=[50.261,1.67,-334.943],t=[49.659,5.2,-347.128]
      return {...info,alias:[info.alias,'アフリカンフード アフリカンフードアンドグッズ PANAF’'].filter(Boolean).join(' '),
        p,t,street:[p,t],mark:[t[0],10,t[2]],mode:'walk',index:-1,fov:portrait?97:64}
    }
    if(code==='B0-9'||code==='B44-3'){
      const east=code==='B0-9'
      const p=east?[579.8532,1.67,-176.4726]:[-571.029,1.67,-318.3062]
      const t=east?[556.3856,4.65,-147.6087]:[-591.5359,3.87,-287.5089]
      return {...info,p,t,street:[p,t],mark:[t[0],10,t[2]],mode:'walk',index:-1,fov:54}
    }
    const i=direct.get(code)
    const [group,n]=id?.split('-')||[],box=db[group]?.[n]
    const street=info.door||box?.street
    const common={...info,street,index:-1}
    if(!info.door&&i!==undefined)return {...spots[i],...common}
    if(info.door||street&&/^[CSPXWEL]\d/.test(code)){
      const [p,t]=street
      const mark=[t[0],(box?.max[1]||t[1])+1,t[2]]
      return {...common,mark,p,t,mode:'walk',fov:info.fov||(info.door?56:60)}
    }
    const [x,y,z]=at?[at[0],2,at[1]]:box.max.map((v,j)=>(v+box.min[j])/2)
    const h=at?42:Math.max(31,...box.max.map((v,j)=>(v-box.min[j])*.68),box.max[1]*1.8)
    const theta=Math.atan2(x,z)
    const p=[x+Math.sin(theta+.85)*h*1.04,h,z+Math.cos(theta+.85)*h*1.04]
    return {...common,p,t:[x,y,z],mark:[x,(box?.max[1]??3)+1,z],fov:53,mode:'air'}
  })
}
// 門の中心から正面板の法線上に観覧位置を取る。客席からの距離と従来の仰角を保つ。
// 記録映像の撮影位置は軸から外れているため、実写照合のカメラとは分ける。
function gateView(distance,height,rise,fov){
  const yaw=stageBearing+gateFrame.skew
  const seat=[originX+Math.sin(yaw)*distance,height,originZ-Math.cos(yaw)*distance]
  return [seat,[originX,height+rise*distance,originZ],fov]
}
export const watch={
  blue:[
    [[87,18,-298],[-117,730,401],79],
    [[-309,18,-15],[140,619,100],75],
    [[0,146,-40],[135,740,392],86]
  ],
  fire:[
    [[-60.8417,9.5,159],[-166,269,594],66],
    [[36,18,186],[-138,270,594],66],
    [[-76,141,18],[-166,294,584],68]
  ],
  drone:[
    [[-44,7.4,104],[-168.42936,159.42186,528],39.542601],
    [[32,12,186],[-146,134,528],49],
    [[-206,87,154],[-146,119,528],51]
  ],
  day:[
    gateView(60.86744,5.9,0.0272998,53),
    [[-150,8,143],[-77,5.6,230],43],
    [[-34,88,105],[-80,1,229],48]
  ],
  night:[
    gateView(45.39936,2.179,Math.tan(.2014964),59.637),
    [[-151,9,139],[-77,10.5,230],47],
    [[-41,80,111],[-78,5,229],52]
  ]
}
function pose(spot){
  const {mode,p,t,fov}=spot
  const dir=V(...t).sub(V(...p)),range=dir.length()
  return {mode,base:V(...(mode==='air'?t:p)),yaw:Math.atan2(dir.x,-dir.z),pitch:Math.asin(dir.y/range),range,fov}
}
function along(p){
  return V(Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch))
}
function camera(pos){
  const dir=along(pos)
  return pos.mode==='air'?[pos.base.clone().addScaledVector(dir,-pos.range),pos.base.clone()]:[pos.base.clone(),pos.base.clone().add(dir)]
}
const grid=(x,z)=>Math.floor(x/8)+Math.floor(z/8)*500
export function controls(world,canvas,ui){
  let aim=pose(spots[0]),view=pose(spots[0]),saved=null
  let point=spots[0],moved=false
  const keys=new Set(),stick={x:0,y:0},touches=new Map(),stumps=new Map()
  for(const t of [...world.landscape.trees,...world.fittings.posts.map(([x,,z])=>[x,z])]){
    const k=grid(t[0],t[1])
    if(!stumps.has(k))stumps.set(k,[])
    stumps.get(k).push(t)
  }
  let lastTap=0,pan=0,foot=0,sway=0,tiltShift=0
  const steady=matchMedia('(prefers-reduced-motion: reduce)')
  const nav=world.terrainMap
  const philippinesGroup=world.groups.find(g=>g.key==='14')
  const nepalGroup=world.groups.find(g=>g.key==='11')
  const nepalFloor=(x,z)=>aim.mode==='walk'&&x>201&&x<255&&z> -207&&z< -130?nepalGroup?.hi?.nepalAccess?.(x,z,aim.base.y):undefined
  const brazil=world.groups.find(g=>g.key==='52'),bulgaria=world.groups.find(g=>g.key==='77')
  const az=world.groups.find(g=>g.key==='4')
  const saudi=world.groups.find(g=>g.key==='31')
  const lux=world.groups.find(g=>g.key==='11')
  const italiaGroup=world.groups.find(g=>g.key==='40')
  const italiaFloor=(x,z)=>aim.mode==='walk'&&x> -290&&x< -218&&z> -83&&z< -34?italiaGroup?.hi?.italia?.level(x,z,aim.base.y,point.italiaReceipt===true,aim.base):undefined
  const electricityGroup=world.groups.find(g=>g.key==='46')
  const austria=world.austria.walk
  // 25-2と68-0の閉じたガラス面に沿って、通行セルの隙間だけを塞ぐ。
  function atUtilityGlass(x,z){
    if(x< -660&&x> -672&&z> -562&&z< -531){
      const dx=x+659.62808,dz=z+566.98166
      const u=-.308249*dx+.9513057*dz,d=-.9513057*dx-.308249*dz
      return u>6.48&&u<37.08&&d>-.18&&d<.256
    }
    if(x> -64&&x< -60&&z>77&&z<82){
      const dx=x+60.61375,dz=z-81.32777
      const u=-.599674*dx-.8002444*dz,d=.8002444*dx-.599674*dz
      return u>.11&&u<4.89&&d>-.18&&d<.249
    }
    return false
  }
  // いのちの未来、通り庭の南北。水面の両端と縁材の外に入口を残す。
  const westPoolSouth=[[-1.071446,58.84436],[4.544041,58.941634],[4.580808,55.842873],[-1.053593,56.519001]]
  const westPoolNorth=[[-0.874941,44.463469],[4.958195,45.810923],[5.008658,43.734154],[5.071366,43.458667],[5.156905,43.182765],[5.263451,42.906346],[5.387599,42.636883],[5.529348,42.374327],[5.686099,42.123162],[5.857509,41.885444],[6.043656,41.662334],[6.24592,41.45194],[6.485136,41.235868],[6.486024,38.481472],[4.91047,38.825667],[3.570269,38.964792],[2.441033,39.259331],[1.197861,39.313036],[0.092486,39.344145],[-0.279342,40.301916],[-0.67587,41.928175],[-0.814641,42.792982],[-0.876003,43.607781]]
  const smallPoolEast=[[14.031726,71.612475],[15.296238,66.300798],[14.061354,66.004947],[12.100319,71.149357]]
  const smallPoolWest=[[8.832605,70.355577],[11.274434,65.342261],[8.604734,64.703119],[7.202328,70.362653],[7.74673,70.490871]]
  function inWestPool(x,z,ring){
    let inside=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[i],b=ring[j]
      if((a[1]>z)!==(b[1]>z)&&x<a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]))inside=!inside
    }
    return inside
  }
  // 上階を直接選ぶと、最初のフレームではまだ館内の床と調度品が届いていない。
  // 読み込み中だけ選択した地点の高さを保ち、床が届くまで壁の内外へ踏み出させない。
  // 近景5または67が外れたら、モナコ館とミシュカのうち実際に立っていた床だけを再装着まで保つ。
  // 地図などから別の視点を選べば aim が替わる。周囲を探るだけの判定では立ち位置を更新しない。
  let upperHallFoot
  function holdingUpperHall(){
    const s=upperHallFoot,a=aim.base
    return s&&s.pose===aim&&aim.mode==='walk'&&a.x===s.x&&a.z===s.z&&
      Math.abs(a.y-s.y-1.67)<.001&&world.halls.waiting(s.code)
  }
  function awaitingRoom(){
    if(aim.mode!=='walk'||(!point.hallEntry&&!point.roomFloor))return false
   // 上階の読み込み待ちは、選んだ地点で最初の床を取得するまでに限る。
   if(Math.hypot(aim.base.x-point.p[0],aim.base.z-point.p[2])>.03)return false
   if(point.code==='S16')return !hungaryGroup?.hi?.hungaryVisit
   if(point.hallEntry)return world.halls.waiting(point.code)
   if(point.code==='E10')return !japanGroup?.hi?.japanVisibility
   if(point.code==='C16')return !indonesiaGroup?.hi?.indonesia
   if(point.code==='E07')return !world.sumitomoHall.interiorReady
   if(point.code==='S09')return !italiaGroup?.hi?.italia
   if(point.code==='S11')return !singaporeGroup?.hi?.singaporeFloor
   if(point.code==='S13')return !world.netherlands?.interiorReady
   if(point.code==='P35')return turkmenLevel(world.scene,point.p[0],point.p[2],point.p[1])===undefined
    if(point.code==='C01')return !nepalGroup?.hi?.nepalAccess
    if(point.code==='C07')return !az?.hi?.azView
    return point.code==='C14'&&saudi?.hi?.saudiRetailLevel?.(point.p[0],point.p[2],point.p[1])===undefined
  }
  const japanGroup=world.groups.find(g=>g.key==='46')
  const indonesiaGroup=world.groups.find(g=>g.key==='31')
  const indonesiaLevel=(x,z)=>aim.mode==='walk'?indonesiaGroup?.hi?.indonesia?.level(x,z,aim.base.y):undefined
  const hungaryGroup=world.groups.find(g=>g.key==='67')
  const singaporeGroup=world.groups.find(g=>g.key==='76')
  function singaporeLevel(x,z){
    if(aim.mode==='walk'&&x> -304&&x< -256&&z> -18.4&&z<8.4)return singaporeGroup?.hi?.singaporeFloor?.(x,z,aim.base.y)
  }
  function netherlandsLevel(x,z){
    if(aim.mode==='walk'&&x> -301&&x< -253&&z>22&&z<54)return world.netherlands?.level(x,z,aim.base.y)
  }
  // 棟84の地上。店舗が受け持つ戸を先に通し、トイレの前室は両脇の袖壁だけを拾う。
  function westMarketEdge(x,z){
    if(x< -282.31||x> -246.2||z<87.06||z>127.54||aim.mode!=='walk'||aim.base.y>2.6)return false
    // 3-84-0の外壁線。片側16.5cmはトイレと同じ歩行半径。
    function near(ax,az,bx,bz){
      const u=bx-ax,v=bz-az,t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v),0,1)
      return (x-ax-t*u)**2+(z-az-t*v)**2<.165**2
    }
    return near(-246.405,94.496,-267.704,87.265)||near(-267.704,87.265,-268.142,87.505)||
      near(-268.142,87.505,-267.244,89.146)||near(-270.722,91.051,-271.621,89.409)||
      near(-271.621,89.409,-282.108,95.151)||near(-282.108,95.151,-269.150,127.332)
  }
  function ground(x,z){
    // 仮想の発着場は会場側から離した専用歩行域。実際の見学通路と門の判定は既存のまま。
    if(onPad(x,z))return padWalk(x,z)
    if(!visitorZone(x,z))return false
    if(cellWestBlocked(x,z))return false
    if(holdingUpperHall())return x===aim.base.x&&z===aim.base.z
    if(awaitingRoom())return Math.hypot(x-point.p[0],z-point.p[2])<.001
    const hallLevel=aim.mode==='walk'?world.halls.level(x,z,aim.base.y):undefined
    if(hallLevel!==undefined)return hallLevel!==false
    if(aim.mode==='walk'&&bookshopShut(x,z))return false
    const japan=japanFloor(x,z)
    if(japan!==undefined)return japan!==false
    const storefront=retailWay(x,z)
    if(storefront!==undefined)return storefront
    const luxRoom=lux?.hi?.luxLevel?.(x,z)
    if(luxRoom!=null)return luxRoom!==false
    const nepalPath=nepalFloor(x,z)
    if(nepalPath!==undefined)return nepalPath!==false
    const indonesia=indonesiaLevel(x,z)
    if(indonesia!==undefined)return indonesia!==false
    const singapore=singaporeLevel(x,z)
    if(singapore!==undefined)return singapore!==false
    const netherlands=netherlandsLevel(x,z)
    if(netherlands!==undefined)return netherlands!==false
    if(aim.mode==='walk'){
      const electricity=electricityFloor(x,z,aim.base.y)
      if(electricity!==undefined)return electricity!==false
    }
    if(aim.mode==='walk'){
      const turkmen=turkmenLevel(world.scene,x,z,aim.base.y)
      if(turkmen!==undefined)return turkmen!==false
    }
    if(aim.mode==='walk'){
      const bahrainLevel=bahrainFloor(x,z,aim.base.y)
      if(bahrainLevel!==undefined)return bahrainLevel!==false
    }
    if(aim.mode==='walk'&&oppositeBlocked(x,z))return false
    if(aim.mode==='walk'&&x>243&&x<263&&z>113&&z<134){
      const entry=diningWay(x,z)
      if(entry!==undefined)return entry
    }
    if(emiratesInteriorBlocked(x,z))return false
    if(emiratesCourtBlocked(x,z))return false
    const australia=australiaFloor(x,z)
    if(australia!==undefined)return australia!==false
    if(emiratesInteriorEntrance(x,z))return true
    const retail=aim.mode==='walk'?saudi?.hi?.saudiRetailLevel?.(x,z,aim.base.y):undefined
    if(retail!==undefined)return retail!==false
    const saudiRoom=aim.mode==='walk'?saudi?.hi?.saudiLevel?.(x,z):undefined
    if(saudiRoom!==undefined)return saudiRoom!==false
    const kuwait=kuwaitWay(x,z)
    if(kuwait!==undefined)return kuwait
    if(aim.mode==='walk'){
      const level=rayAccess(x,z,aim.base.y)
      if(level!==undefined)return level!==false
    }
    if(japanWestBlocked(x,z)||belgiumBarrier(x,z))return false
    if(aim.mode==='walk'&&breadBlocked(x,z,aim.base.y))return false
    const france=aim.mode==='walk'?franceAccess(x,z,aim.base.y):undefined
    if(france!==undefined)return france!==false
    if(hallStandBlocked(x,z))return false
    if(waterReturnsBlocked(x,z)||tablesBlocked(x,z))return false
    if(italianKiosksBlocked(x,z))return false
    const luxShop=luxRetailWay(x,z)
    if(luxShop!==undefined)return luxShop
    const bashoShop=bashoWay(x,z)
    if(bashoShop!==undefined)return bashoShop
    if(eastLinesBlocked(x,z))return false
    // 棟84の右の入口・共用階段・2階の2店。目の高さで階を分け、関与しない所は従来の判定へ進む。
    const upstairs=aim.mode==='walk'?convenienceUpstairs(x,z,aim.base.y):undefined
    if(upstairs!==undefined)return upstairs!==false
    const honey=honeyWay(x,z)
    if(honey!==undefined)return honey
    const sweetsStep=sweetsWay(x,z)
    if(sweetsStep!==undefined)return sweetsStep
    const shop=convenienceWay(x,z)
    if(shop!==undefined)return shop
    // 一般施設207。西ゲートの芭蕉堂の右に続くガラス。右の戸の縦枠より手前で止める。
    if(aim.mode==='walk'&&aim.base.y<2.8&&x> -621&&x< -613&&z> -214&&z< -209){
      const dx=x+627.42219,dz=z+218.80315
      const a=-.83168084*dx-.55525398*dz,q=-.55525398*dx+.83168084*dz
      if(a>=-15.52&&a<=-9.73&&Math.abs(q-.012)<.19)return false
    }
    if(westMarketEdge(x,z))return false
    const sushi=kuraWay(x,z)
    if(sushi!==undefined)return sushi
    const italia=italiaFloor(x,z)
    if(italia!==undefined)return italia!==false
    if(coEntryBlocked(x,z))return false
    if(myakuSideBlocked(x,z))return false
    if(myakuServiceBlocked(x,z))return false
    if(commonsSideBlocked(x,z))return false
    if(world.siteFences.blocked(x,z,aim.mode==='walk'?aim.base:null))return false
    if(apronBlocks(x,z))return false
    if(commonsCLeaf(x,z))return false
    if(nomoFanBlocked(x,z))return false
    if(marbleLampBlock(x,z))return false
    if(eastGableBlocked(x,z))return false
    if(aim.mode==='walk'&&x>1.91&&x<45.48&&z>34.94&&z<72.25){
      const floor=lifeFloor(x,z,aim.base.y)
      if(floor!==undefined)return floor!==false
    }
    if(atUtilityGlass(x,z)||lifeWater(world.scene,x,z))return false
    if(x>7.16&&x<15.37&&z>64.66&&z<71.68&&(inWestPool(x,z,smallPoolWest)||inWestPool(x,z,smallPoolEast)))return false
    if(x> -1.10&&x<6.52&&z>38.46&&z<59.0){
      if(z<45.82&&inWestPool(x,z,westPoolNorth)||z>55.82&&inWestPool(x,z,westPoolSouth))return false
    }
    // X02の西南の水際。建物の出入口の外で、水の中と縁材の上だけを除く。
    if(x> -1.09&&x<8.793&&z>58.7854&&z<70.49){
      const west=-1.09+.0076773*Math.max(0,61.261429-z)
      const shore=Math.min(66.98+1.0701*x,68.6701+.23552*x,70.49-.1246*(x-7.75))
      if(x>west&&z<shore)return false
    }
    if(x>338.7&&x<441.39&&z>12.35&&z<49){
      if(womenBarrier(x,z)||womenPoolBank(x,z))return false
      const way=womenWay(x,z)
      if(way!==undefined)return way
    }
    const stair=aim.mode==='walk'?austria.access(x,z,aim.base.y):undefined
    if(stair!==undefined)return stair!==false
    if(manekiBlocked(x,z))return false
    if(brazilCourtBlocked(x,z))return false
    const azCourtyard=azFloor(x,z,aim.base.y)
    if(azCourtyard!==undefined&&(azCourtyard===false||az?.hi?.azView))return azCourtyard!==false
    const exhibit=exhibitLevel(x,z)
    if(exhibit!==undefined){
      if(exhibit===false)return false
      if((x>0?brazil:bulgaria)?.hi?.exhibitView)return true
    }
    if((x>257.6&&x<276.82&&z>-129.9&&z<-107.6&&rinnBlocked(x,z))||world.crossings.blocked(x,z))return false
    const hall=elevatorAccess(x,z,false)
    if(hall!==undefined)return hall!==false
    if(boardingHeight(x,z,false)!==undefined)return true
    if(world.drinks.blocked(x,z)||world.helvetia.blocked(x,z)||world.eastNtt.blocked(x,z)||world.reborn.blocked(x,z,aim.base.y))return false
    if(world.reborn.level(x,z,aim.base.y)!==undefined)return true
    if(world.sumitomoHall.blocked(x,z,aim.base.y))return false
    if(portugalFrontBlocked(x,z)||world.court.blocked(x,z)||seatBlocked(x,z)||ringStreetBlocked(x,z)||queueBlocked(world.scene,x,z))return false
    if(x< -131.53&&x> -154&&z> -33.96&&z<33){
      const path=hungaryWay(x,z)
      if(path!==undefined)return path!==false
    }
    const opening=lifeWay(x,z)
    if(opening!==undefined)return opening
    const philippinesFloor=philippinesLevel(x,z)
    if(philippinesFloor!==undefined&&(philippinesFloor===false||philippinesGroup?.hi?.philippinesReady))return philippinesFloor!==false
    if(world.hill.blocked(x,z))return false
    if(world.hill.level(x,z)!==undefined)return true
    if(world.sumitomoHall.level(x,z,aim.base.y)!==undefined)return true
    const outer=world.eastOuter.access(x,z)??world.portable.access(x,z)
    if(outer!==undefined)return outer!==false
    if(world.eastInner.blocked(x,z))return false
    if(world.eastInner.deck(x,z))return true
    if(world.infinity.level(x,z)!==undefined)return !world.infinity.blocked(x,z)
    if(world.usa.level(x,z,aim.base.y)!==undefined)return !world.usa.blocked(x,z,aim.base.y)
    if(world.parkMist.level(x,z)!==undefined)return !world.parkMist.blocked(x,z)
    if(world.entries.rampLevel(x,z)!==undefined)return !world.entries.blocked(x,z)
    if(world.pergola.block(x,z))return false
    if(world.westPlay.block(x,z))return false
    if(world.schoolTents.block(x,z))return false
    if(world.gardenToilet.block(x,z))return false
    const siteAccess=world.toiletSites.access(x,z,aim.base.y)
    if(siteAccess!==undefined)return siteAccess
    if(world.spanish.walkable(x,z))return true
    if(world.spanish.boundary(x,z))return false
    const terrace=terraceLevel(x,z)
    if(terrace!==undefined)return terrace!==false
    const counter=counterAccess(x,z)
    if(counter!==null)return counter
    const village=northCourt(x,z)??courtFront(x,z)
    if(village===false)return false
    const hallEdge=x>300.96&&x<330&&z>158.84&&z<179.25?hallPass(x,z):shinePass(x,z)
    if(hallEdge===false)return false
    if(!Number.isFinite(x+z)||plinthBlock(x,z)||monumentAt(x,z)||(hallEdge!==true&&village!==true&&nav.blocked(x,z)&&stationLevel(x,z)===undefined)||serviceBlock(x,z)||boothBlock(x,z)||world.entries.blocked(x,z)||world.gateways.block(x,z)||nav.park.block(x,z))return false
    if(Math.hypot(x+57,z-183.22)<1)return false
    for(const a of [-.55,0,.55])for(const b of [-.55,0,.55]){
      const tree=stumps.get(grid(x+a,z+b))
      if(tree?.some(([u,v])=>(x-u)**2+(z-v)**2<.23))return false
    }
    return true
  }
  function near(x,z,limit=90){
    // 管理柵の外からの着地点探索で内側へ滑らせない。機体そのものを選んだら外縁に着地。
    if(onPad(x,z)){
      if(padWalk(x,z))return [x,z]
      return [padPlace.p[0],padPlace.p[2]]
    }
    if(visitorZone(x,z)&&Number.isFinite(lux?.hi?.luxLevel?.(x,z)))return [x,z]
    const clear=(u,v)=>!onPad(u,v)&&ground(u,v)&&(aim.mode==='walk'&&Number.isFinite(world.halls.level(u,v,aim.base.y))||Number.isFinite(japanFloor(u,v))||Number.isFinite(indonesiaLevel(u,v))||Number.isFinite(italiaFloor(u,v))||Number.isFinite(electricityFloor(u,v,aim.base.y))||luxRetailWay(u,v)===true||convenienceWay(u,v)===true||sweetsWay(u,v)===true||honeyWay(u,v)===true||aim.mode==='walk'&&Number.isFinite(convenienceUpstairs(u,v,aim.base.y))||kuraWay(u,v)===true||Number.isFinite(world.portable.access(u,v))||Number.isFinite(australiaFloor(u,v))||az?.hi?.azView&&Number.isFinite(azFloor(u,v,aim.base.y))||kuwaitWay(u,v)===true||Number.isFinite(lifeFloor(u,v,aim.base.y))||lifeWay(u,v)===true||womenWay(u,v)===true||hallPass(u,v)===true||shinePass(u,v)===true||typeof terraceLevel(u,v)==='number'||stationLevel(u,v)!==undefined||world.sumitomoHall.level(u,v,aim.base.y)!==undefined||world.reborn.level(u,v,aim.base.y)!==undefined||Number.isFinite(world.eastOuter.access(u,v))||world.eastInner.deck(u,v)||world.infinity.level(u,v)!==undefined||world.usa.level(u,v,aim.base.y)!==undefined||world.parkMist.level(u,v)!==undefined||northCourt(u,v)===true||courtFront(u,v)===true||nav.elevation(u,v)<8||world.spanish.walkable(u,v))
    if(philippinesGroup?.hi?.philippinesReady&&Number.isFinite(philippinesLevel(x,z))&&ground(x,z))return [x,z]
    if(clear(x,z)||bashoWay(x,z)===true&&ground(x,z))return [x,z]
    for(let r=.66;r<=limit;r+=.86)for(let j=0;j<40;j++){
      const a=j*2.39996,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
      if(clear(u,v)||bashoWay(u,v)===true&&ground(u,v))return [u,v]
    }
    return null
  }
  const walking=()=>aim.mode==='walk'||aim.mode==='roof'
  const forward=document.getElementById('forward'),loop=document.getElementById('circuit'),pace=document.getElementById('pace')
  const lap=document.getElementById('lap'),lapPos=document.getElementById('lapPos'),distance=document.getElementById('distance')
  const R=310.5,L=R*2*Math.PI
  let assist='',goal=null,travel=0,origin=0,turn=0,panOffset=0,rate=2
  function drive(id,target=null){
    if(id!=='target'){stops=[];hover=null;marker=null;landing.w=0}
    goal=target
    assist=id
    forward.setAttribute('aria-pressed',String(!!id))
    forward.querySelector('span').textContent=id?'停止':'自動で歩く'
    loop.setAttribute('aria-pressed',String(id==='lap'))
    loop.querySelector('span').textContent=id==='lap'?'一周を中断':'屋上を一周'
    lap.hidden=id!=='lap'
    ui.engaged()
  }
  function guided(){
    const a=origin+turn/R
    let x=R*Math.cos(a),z=R*Math.sin(a)
    aim.base.set(x,(nav.sky.slab(x,z)??nav.height(x,z))+1.67,z)
    aim.yaw=Math.PI+a+panOffset
    lapPos.value=String(Math.round(1000*turn/L))
    document.getElementById('lapMark').textContent=Math.floor(100*turn/L)+'%'
    distance.textContent=Math.round(turn)+' m'
  }
  function startLap(){
    if(assist==='lap'){drive('');return}
    const {x,z}=aim.base
    origin=Math.atan2(z,x)
    let a=origin
    place({...spots[2],p:[R*Math.cos(a),14,R*Math.sin(a)],t:[R*Math.cos(a+.062),14.65,R*Math.sin(a+.062)]})
    panOffset=.063;turn=0
    drive('lap');guided()
    view={...aim,base:aim.base.clone()}
  }
  loop.onclick=startLap
  forward.onclick=()=>drive(assist?'':'forward')
  const walkButton=document.getElementById('walk')
  const paceMenu=walkPace(walkButton,pace,n=>{rate=n})
  const limiter=walkLimit(world.walkQueue)
  function walkingRate(dx,dz,speed,dt,seconds,heldFrame,target=rate){
    const now=performance.now()
    const actual=limiter.advance(target,aim.base,dx,dz,view.yaw,speed,dt,seconds,heldFrame,now)
    paceMenu.limit(target,actual,now)
    return actual
  }
  function pausePace(){
    limiter.idle()
    paceMenu.limit()
  }
  function resetPace(){
    limiter.reset()
    paceMenu.limit()
  }
  lapPos.oninput=()=>{
    resetPace()
    turn=Number(lapPos.value)*L*.001
    guided();view={...aim,base:aim.base.clone()}
  }
  const liftButton=document.getElementById('liftAction')
  const liftText=liftButton.querySelector('span'),liftTime=liftButton.querySelector('small')
  const metro=world.chuo=chuo(world,canvas,liftButton,ui,stop)
  let ride,available,rideNow=0,stationDoor
  function setRide(r,arrived=false){
    if(ride?.elevator)world.elevators.settle(ride,rideNow,arrived)
    ride=r
    available=null
    metro.offer(null)
    liftButton.hidden=!ride
    document.body.classList.toggle('riding',!!ride)
  }
  function nearbyLift(state){
    const station=metro.near(state)
    if(station)return station
    if(az?.hi?.azView&&state.mode==='walk'&&!assist){
      const stop=cafeLift(state.base)
      if(stop)return stop
    }
    if(state.mode==='walk'&&!assist){
      const italia=italiaGroup?.hi?.italia?.lift(state.base)
      if(italia)return italia
    }
    return world.reborn.visit.prompt(state)??atElevator(state)??onLanding(state)??(state.mode==='walk'&&!assist?austria.prompt(state.base,point.code==='P23'):null)
  }
  function promptLift(){
    const next=walking()&&assist!=='lap'&&!document.body.dataset.act?nearbyLift(aim):null
    if(next===available)return
    available=next
    liftButton.hidden=!next
    metro.offer(next)
    if(!next)return
    ui.engaged()
    if(next===metro.plaza)return
    liftText.textContent=next.label??(next.elevator?'エレベーターで':'')+(next.dir===1?'屋上へ上る':'地上へ下りる')
    liftTime.textContent=''
    liftButton.classList.toggle('descending',next.dir<0)
    liftButton.classList.remove('skip')
  }
  // 地図からの乗車でも既存の駅入口と同じボタンを使い、駅を出た時の復帰先を残す。
  function boardTrain(){
    promptLift()
    if(available===metro.entrance)metro.enter({...aim,aboard:true})
  }
  metro.shortcut.onclick=e=>{
    if(e?.detail>1||metro.shortcut.hidden||!walking()||document.body.dataset.act)return
    if(metro.active&&!metro.canJump()){
      stop();metro.close()
      if(stationDoor){
        aim.base.copy(stationDoor)
        view={...aim,base:aim.base.clone()}
        stationDoor=null
      }
      ui.message('夢洲駅前に戻りました。')
      return
    }
    return metro.enter({...aim,cosmosquare:true})
  }
  function board(){
    if(!available||!walking()||document.body.dataset.act)return
    if(available===metro.entrance||available===metro.plaza)return metro.enter(aim)
    const choice=nearbyLift(view)
    if(!choice||choice!==available)return
    stop()
    if(choice.code==='E02'){place(choice);ui.engaged();return}
    if(choice.az){changeFloor(aim,view,choice);promptLift();return}
    if(choice.italia){place(choice.italia);ui.engaged();return}
    if(choice.stairs){flyTo(choice);return}
    const trip=choice.elevator?world.elevators.start(choice,view.base,rideNow):journey(choice,view.base.clone(),rideNow)
    const delta=trip.yaw-view.yaw
    trip.angle=view.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))
    trip.start=rideNow;trip.tilt=0
    setRide(trip)
    liftText.textContent=trip.elevator?'乗車をやめる':choice.dir>0?'屋上の降り口へ':'地上の降り口へ'
    liftButton.classList.add('skip')
    point={...choice.stop,mode:'lift',name:trip.elevator?'エレベーター'+trip.b.no+'号機':'エスカレーター',zone:choice.stop.zone+(choice.dir>0?'　上り':'　下り')}
    optical=normal=0
    aim={mode:'lift',base:view.base.clone(),yaw:trip.angle,pitch:0,range:5,fov:65}
    view.mode='lift'
    tiltShift=sway=0
    ui.spot(point)
  }
  function arrive(){
    if(!ride)return
    const {landing}=ride
    const a=along(aim)
    landing.t=landing.p.map((q,i)=>q+a.getComponent(i)*5)
    if(ride.elevator)setRide(null,true)
    place(landing)
    ui.engaged()
  }
  function leaveLift(){
    if(ride?.elevator&&rideNow<ride.begin)place(ride.origin)
    else arrive()
  }
  liftButton.onclick=()=>{if(ride)leaveLift();else board()}
  function rideStep(now){
    if(now>=ride.done){arrive();return}
    const {p,tilt,turn}=ride.point(now)
    if(ride.elevator){
      aim.yaw+=turn-(ride.turn??0)
      ride.turn=turn
      const label=now<ride.begin?'乗車をやめる':'降り口へ'
      if(originalLabel(liftText)!==label)liftText.textContent=label
    }
    aim.base.fromArray(p)
    aim.pitch=clamp(aim.pitch+tilt-ride.tilt,-1.43,1.44)
    ride.tilt=tilt
    const wait=Math.ceil(ride.done-now)+'秒'
    if(originalLabel(liftTime)!==wait)liftTime.textContent=wait
  }
  const landing=world.post.landing
  let hover=null,stops=[],marker=null
  function floorAt(x,z){
    if(aim.mode==='walk'&&onPad(x,z))return nav.ground(x,z)
    if(holdingUpperHall())return upperHallFoot.y
    if(awaitingRoom())return point.roomFloor
    const hallLevel=aim.mode==='walk'?world.halls.level(x,z,aim.base.y):undefined
    if(x===aim.base.x&&z===aim.base.z){
      // 床の回答があるときだけ記録する。ハンガリー館の展示側や隣のオマーン館とは分ける。
      const code=hallLevel>.03&&x>=17&&x<=40.6&&z>=-275&&z<=-233?'C10':
        hallLevel>=1.185&&hallLevel<=11.186&&x>=-147&&x<=-132&&z>=-13&&z<=24?'S16-1':null
      if(code&&Number.isFinite(hallLevel)){
        const s=upperHallFoot??(upperHallFoot={})
        s.pose=aim;s.x=x;s.z=z;s.y=hallLevel;s.code=code
      }else upperHallFoot=undefined
    }
    if(Number.isFinite(hallLevel))return hallLevel
    const japan=aim.mode==='walk'?japanFloor(x,z):undefined
    if(Number.isFinite(japan))return japan
    const australia=aim.mode==='walk'?australiaFloor(x,z):undefined
    if(Number.isFinite(australia))return australia
    const france=aim.mode==='walk'?franceAccess(x,z,aim.base.y):undefined
    if(typeof france==='number')return france
    if(aim.mode==='walk'&&az?.hi?.azView){
      const level=azFloor(x,z,aim.base.y)
      if(Number.isFinite(level))return level
    }
    const retail=aim.mode==='walk'?saudi?.hi?.saudiRetailLevel?.(x,z,aim.base.y):undefined
    if(typeof retail==='number')return retail
    const saudiRoom=aim.mode==='walk'?saudi?.hi?.saudiLevel?.(x,z):undefined
    if(typeof saudiRoom==='number')return saudiRoom
    const luxRoom=aim.mode==='walk'?lux?.hi?.luxLevel?.(x,z):null
    if(typeof luxRoom==='number')return luxRoom
    const nepalHeight=nepalFloor(x,z)
    if(typeof nepalHeight==='number')return nepalHeight
    const indonesia=indonesiaLevel(x,z)
    if(Number.isFinite(indonesia))return indonesia
    const italia=italiaFloor(x,z)
    if(Number.isFinite(italia))return italia
    const singapore=singaporeLevel(x,z)
    if(Number.isFinite(singapore))return singapore
    const netherlands=netherlandsLevel(x,z)
    if(typeof netherlands==='number')return netherlands
    const electricity=aim.mode==='walk'?electricityFloor(x,z,aim.base.y):undefined
    if(Number.isFinite(electricity))return electricity
    if(aim.mode==='walk'){
      const turkmen=turkmenLevel(world.scene,x,z,aim.base.y)
      if(Number.isFinite(turkmen))return turkmen
    }
    if(aim.mode==='walk'){
      const bahrainLevel=bahrainFloor(x,z,aim.base.y)
      if(Number.isFinite(bahrainLevel))return bahrainLevel
    }
    const kuwait=aim.mode==='walk'?kuwaitFloor(x,z):undefined
    const bashoLevel=aim.mode==='walk'?bashoHeight(x,z):undefined
    if(bashoLevel!==undefined)return bashoLevel
    const luxCounter=aim.mode==='walk'?luxRetailHeight(x,z):undefined
    if(luxCounter!==undefined)return luxCounter
    const upstairs=aim.mode==='walk'?convenienceUpstairs(x,z,aim.base.y):undefined
    if(typeof upstairs==='number')return upstairs
    const honeyFloor=aim.mode==='walk'?honeyHeight(x,z):undefined
    if(honeyFloor!==undefined)return honeyFloor
    const sweetsFloor=aim.mode==='walk'?sweetsHeight(x,z):undefined
    if(sweetsFloor!==undefined)return sweetsFloor
    const shopFloor=aim.mode==='walk'?convenienceHeight(x,z):undefined
    if(shopFloor!==undefined)return shopFloor
    const sushiFloor=aim.mode==='walk'?kuraHeight(x,z):undefined
    if(sushiFloor!==undefined)return sushiFloor
    if(kuwait!==undefined)return kuwait
    if(aim.mode==='walk'){
      const level=rayAccess(x,z,aim.base.y)
      if(typeof level==='number')return level
    }
    const philippinesFloor=aim.mode==='walk'&&philippinesGroup?.hi?.philippinesReady?philippinesLevel(x,z):undefined
    if(typeof philippinesFloor==='number')return philippinesFloor
    const exhibit=aim.mode==='walk'?exhibitLevel(x,z):undefined
    if(typeof exhibit==='number')return exhibit
    if(aim.mode==='walk'&&x< -286&&x> -303){
      const approach=approachHeight(x,z)
      if(approach!==undefined)return approach
    }
    if(aim.mode==='walk'&&x< -131.53&&x> -154&&z> -33.96&&z<33){
      const path=hungaryWay(x,z)
      if(typeof path==='number')return path
    }
    if(aim.mode==='walk'){
      const floor=lifeFloor(x,z,aim.base.y)
      if(Number.isFinite(floor))return floor
      if(lifeWay(x,z)===true)return x>3.71?.096:Math.max(0,(x-2.42)*.0744)
    }
    const stair=aim.mode==='walk'?austria.access(x,z,aim.base.y):undefined
    if(typeof stair==='number')return stair
    const hall=elevatorAccess(x,z,aim.mode==='roof',aim.base.y)
    if(typeof hall==='number')return hall
    const link=aim.mode==='roof'&&world.toiletSites.roof?.(x,z,aim.base.y)
    if(typeof link==='number')return link
    const platform=boardingHeight(x,z,aim.mode==='roof')
    if(platform!==undefined)return platform
    if(aim.mode==='roof')return linkLevel(x,z,aim.base.y)??nav.sky.level(x,z,aim.base.y)??nav.height(x,z)
    const outer=world.eastOuter.access(x,z)??world.portable.access(x,z)
    if(Number.isFinite(outer))return outer
    const seat=terraceLevel(x,z)
    if(typeof seat==='number')return seat
    return (photoLevel(x,z)??world.toiletSites.height(x,z,aim.base.y)??stationLevel(x,z)??world.sumitomoHall.level(x,z,aim.base.y)??world.hill.level(x,z)??world.reborn.level(x,z,aim.base.y)??world.eastInner.level(x,z)??world.infinity.level(x,z)??world.usa.level(x,z,aim.base.y)??world.parkMist.level(x,z)??world.entries.rampLevel(x,z)??waveFloor?.(x,z)??world.spanish.level(x,z,nav.ground))
  }
  function passable(x,z){
    if(aim.mode!=='roof')return ground(x,z)
    if(nav.sky.blocked(x,z,aim.base.y))return false
    const hall=elevatorAccess(x,z,true,aim.base.y)
    if(hall!==undefined)return hall!==false
    if(linkBarrier(x,z,aim.base.y))return false
    const link=world.toiletSites.roof?.(x,z,aim.base.y)
    if(link!==undefined)return link!==false
    const r=Math.hypot(x,z),h=floorAt(x,z)
    return ((r>308.28&&r<336.54)||boardingHeight(x,z,true)!==undefined)&&h>10.6&&Math.abs(h+1.67-aim.base.y)<.62
  }
  function castGround(e){
    const origin=world.camera.position
    const ray=V(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight,.4).unproject(world.camera).sub(origin).normalize()
    if(aim.mode==='walk'){
      const step=francePick(origin,ray)??austria.pick(origin,ray)??kuwaitLanding(origin,ray)
      if(step)return step
    }
    if(ray.y>=(aim.mode==='walk'&&origin.x< -31&&origin.x> -64&&origin.z< -243&&origin.z> -308?.238:-.03))return null
    const ground=aim.mode==='roof'?aim.base.y-1.67:0
    const target=origin.clone().addScaledVector(ray,Math.min(52,(ground-origin.y)/ray.y))
    if(aim.mode==='walk'){
      // 斜面の手前側の交点を採る。丘の裏への飛び越しを防ぐ。
      const test=(d)=>origin.y+d*ray.y-floorAt(origin.x+d*ray.x,origin.z+d*ray.z)
      let q=0
      while(q<52&&test(q)>.0)q+=.48
      if(q>=52&&ray.y>=-.03)return null
      if(q<52)for(let s=.24;s>.002;s*=.5){if(test(q-s)<0)q-=s}
      target.copy(origin).addScaledVector(ray,Math.min(q,52))
    }
    if(aim.mode==='roof'){
      const roof=floorAt(target.x,target.z)
      if(Math.abs(roof-ground)<.7)target.copy(origin).addScaledVector(ray,(roof-origin.y)/ray.y)
    }
    return target
  }
  function drawTarget(){
    const p=marker||hover
    if(!p||!walking()||document.body.classList.contains('uncluttered')){landing.w=0;return}
    const h=p.stairs?p.y:floorAt(p.x,p.z)
    const d=Math.hypot(p.x-world.camera.position.x,p.z-world.camera.position.z)
    const radius=clamp(d*.045,.18,.83)
    landing.set(p.x,h,p.z,marker?radius:-radius)
  }
  canvas.addEventListener('pointermove',e=>{
    if(metro.active||!walking()||e.pointerType==='touch'||e.buttons||assist){hover=null;return}
    const p=castGround(e);hover=p&&(p.stairs||passable(p.x,p.z))?p:null
  })
  canvas.addEventListener('pointerleave',()=>{hover=null})
  // 駅の乗降場では、経路を短縮する直線も柱と手すりの判定に通す。
  function walkClear(a,b){
    if(!terraceClear(a,b)||!brazilQueueClear(a,b))return false
    // 経路探索の15cm間隔より手前に手すりの端が入ると、実際の一歩目で止まる。
    // 出発地点に接する辺だけを細かく確かめ、進める隣の格子へ回り込む。
    if(a.x===aim.base.x&&a.z===aim.base.z){
      const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
      for(let s=.04;s<Math.min(.15,len);s+=.04){
        if(!passable(a.x+dx*s/len,a.z+dz*s/len))return false
      }
    }
    if(Math.max(a.x,b.x)<785||Math.min(a.z,b.z)>-252||Math.max(a.z,b.z)<-337)return true
    const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.025)
    for(let i=1;i<n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
      if(world.gateways.block(x,z))return false
    }
    return true
  }
  function destination(e){
    const target=castGround(e)
    if(!target){
      if(assist){drive('');return}
      const ahead=V(Math.sin(aim.yaw),0,-Math.cos(aim.yaw))
      const p=aim.base.clone().addScaledVector(ahead,4.3)
      flyTo(p)
    }else flyTo(target)
  }
  function flyTo(target){
    const climb=target.france?[target]:aim.mode==='walk'?austria.routeTo(aim.base,target,route,passable):undefined
    const path=climb??route(aim.base,target,passable,aim.mode==='walk'?walkClear:null)
    drive('')
    if(!path.length){
      ui.message('通路や広場の地面を選んでください。',1650);return
    }
    marker=target.dir?null:path[path.length-1];stops=path
    drive('target',stops.shift())
    moved=true
  }
  function assisted(dt,seconds,heldFrame){
    if(!walking()||!assist)return
    if(assist==='forward'&&awaitingRoom()){pausePace();return}
    if(assist==='lap'){
      const a=origin+turn/R
      const actual=walkingRate(-Math.sin(a),Math.cos(a),1.79,dt,seconds,heldFrame)
      turn=Math.min(L,turn+1.79*actual*dt)
      guided()
      if(turn>=L){drive('');ui.message('大屋根リングを一周しました')}
      return
    }
    let x=aim.base.x,z=aim.base.z
    let dx=goal?goal.x-x:Math.sin(aim.yaw)
    let dz=goal?goal.z-z:-Math.cos(aim.yaw)
    const len=Math.hypot(dx,dz)
    if(goal?.guide)austria.steer(aim,goal,dt)
    // 曲がり角を省くと列柵に接触する時だけ、経由点まで進んでから向きを変える。
    if(len<.076&&(!stops.length||len<1e-5||aim.mode!=='walk'||brazilQueueClear(aim.base,stops[0]))){
      pausePace()
      if(stops.length)goal=stops.shift()
      else drive('')
      return
    }
    // 自動前進の方向は単位ベクトル。処理の重いフレームでも 1m に制限せず、step 内で細分する。
    const speed=goal?.guide?1.55:2.16
    const stride=dt*speed*walkingRate(dx/len,dz/len,speed,dt,seconds,heldFrame)
    const ds=goal?Math.min(len,stride):stride
    step(dx*ds/len,dz*ds/len);moved=true
    if(assist&&Math.hypot(aim.base.x-x,aim.base.z-z)<ds*.054){
      drive('')
      ui.message('この先は通れません。進む方向を変えてください。',1900)
    }
  }
  function stop(){
    resetPace()
    metro.stop()
    drive('')
    clearInput()
  }
  function clearInput(){
    keys.clear()
    cancelGestures()
    resetStick()
  }
  function cancelLook(id){
    const v=touches.get(id)
    if(!v)return
    // 通常の指離しは追従を保つ。視点ドラッグが奪われた時だけ未表示分を破棄。
    if(v.looking&&!ride&&!metro.active&&assist!=='lap'){
      aim.yaw=view.yaw;aim.pitch=view.pitch
    }
    touches.delete(id)
    if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id)
  }
  function clearLook(){
    for(const id of touches.keys())cancelLook(id)
    pan=0;lastTap=-Infinity
  }
  function resetStick(){
    padPointer=null
    padRect=null
    stick.x=stick.y=0
    setKnob('none')
  }
  function place(spot,snap=true,resuming=false){
    if(nextBoundary>=0){
      if(originalLabel(document.getElementById('notify'))===outside)ui.message('')
      nextBoundary=-1
    }
    metro.close()
    stationDoor=null
    setRide(null)
    // 芝庭と出口の案内だけ、従来の着地点から同じ方向を見る。元の案内と館の入口は書き換えない。
    if(spot.mode==='walk'&&spot.p===spot.street?.[0]){
      const [x,y,z]=spot.p
      const garden=spot.code==='E07'&&x===441.4221425&&y===.945&&z===-20.6173811
      const exit=spot.code==='P09'&&x===177.5421&&y===1.67&&z===-77.69505
      if(garden||exit){
        const p=garden?[442.0821425,y,z]:[177.05543798036,y,-77.249224834]
        const t=[spot.t[0]+(p[0]-x),spot.t[1],spot.t[2]+(p[2]-z)]
        spot={...spot,p,t,street:[p,t]}
      }
    }
    // トルコ館脇の全景は、リングの柱の手前で左右の販売車が見える範囲に収める。
    const trucks=spot.code==='C11-1'&&spot.mode==='walk'&&spot.p===spot.street?.[0]&&
      spot.p[0]===14.683&&spot.p[2]===-304.468&&innerWidth<innerHeight*1.45
    if(trucks){
      const p=[15.034,1.67,-306.743]
      spot={...spot,p,street:[p,spot.t],fov:76}
    }
    stop();point=spot;moved=false
    planTrip(spot.code==='S16-1'&&spot.communityRide)
    world.halls.focus(spot.mode==='walk'?spot.code:null,spot.p)
    travel=0;distance.textContent='0 m'
    // クウェート館の正面は、縦画面では両翼が入る前庭から始める。館内からの移動先はそのまま。
    const front=spot.code==='P27'&&spot.mode==='walk'&&spot.p===spot.street?.[0]&&spot.p[0]===90.42&&innerWidth<innerHeight*1.1
    aim=pose(front?{...spot,p:[84,1.69,112.8],t:[87,1.69,70],fov:55}:spot)
    if(front)aim.fit={side:.467,base:55,maxFov:104}
    if(trucks)aim.fit={side:.94,base:76,maxFov:129}
    optical=normal=0
    // 東西の像を選んだ最初の歩行視点。画面の横幅に収まる位置までだけ後退する。
    if((spot.code==='MY-E'||spot.code==='MY-W')&&spot.mode==='walk'&&spot.p===spot.street?.[0]){
      const ratio=innerWidth/innerHeight
      const tangent=Math.min(Math.tan(rad(48)),Math.tan(rad(aim.fov*.5))*Math.max(1,(1.28/ratio)**.58))
      const range=Math.min(19.6,3.64+4.52/(ratio*tangent))
      if(range>aim.range){
        aim.base.x=spot.t[0]-Math.sin(aim.yaw)*range
        aim.base.z=spot.t[2]+Math.cos(aim.yaw)*range
        aim.pitch=Math.atan2(spot.t[1]-aim.base.y,range)
        aim.range=Math.hypot(spot.t[1]-aim.base.y,range)
      }
    }
    tiltShift=spot.mode==='walk'&&spot.rise&&spot.p===spot.street?.[0]?2*spot.rise*Math.tan(rad(spot.fov*.5)):0
    aim.pitch+=Math.atan(tiltShift)
    if(aim.mode==='walk'&&!ground(aim.base.x,aim.base.z)){
      const t=near(aim.base.x,aim.base.z)
      if(!t&&!visitorZone(aim.base.x,aim.base.z)){
        place(spots[1],snap)
        boundaryNotice()
        return
      }
      if(t){
        const [x,z]=t
        const keepLevel=resuming&&Number.isFinite(lifeFloor(x,z,aim.base.y))
        aim.base.set(x,keepLevel?aim.base.y:1.68,z)
      }
    }
    if(aim.mode==='roof'||aim.mode==='walk')aim.base.y=floorAt(aim.base.x,aim.base.z)+1.67
    if(snap)view={...aim,base:aim.base.clone()}
    ui.spot(spot)
  }
  function land(x,z,selection){
    if(Math.hypot(x,z)>306.9&&Math.hypot(x,z)<338.2&&nav.height(x,z)>11){
      const a=Math.atan2(z,x)
      place({...spots[2],p:[310.5*Math.cos(a),14.2,310.5*Math.sin(a)],t:[310.5*Math.cos(a+.13),14.9,310.5*Math.sin(a+.13)]})
      return
    }
    // 上空で選んだ座標には元の施設の入口や館内情報を引き継がない。「歩く」は現在の行先を使う。
    const which=selection?.mode==='air'
      ?{name:selection.name,zone:selection.zone,index:-1,mark:[x,0,z]}
      :selection??point
    if(which.street&&which.mode!=='walk'){
      const [p,t]=which.street
      place({...which,p,t,mode:'walk',fov:61})
      return
    }
    if(which.index===0||which.index===11){place(spots[1]);return}
    if(which.index===9){place({...spots[9],mode:'walk',p:[-55,1.68,165],t:[-78,7.55,229]});return}
    if(which.index===10){place({...spots[9],mode:'walk',p:[-55,1.68,165],t:[-78,7.55,229]});return}
    if(which.index===-1&&!visitorZone(x,z)){boundaryNotice();return}
    const found=near(x,z,which.index===-1?90:128)
    if(!found){ui.message('ここには降りられません。地上の通路を選んでください。');return}
    const [a,b]=found,fy=aim.yaw
    const t=Math.hypot(x-a,z-b)>1.6?[x,5.1,z]:[a+Math.sin(fy)*20,2.1,b-Math.cos(fy)*20]
    place({...which,p:[a,1.68,b],t,mode:'walk',fov:62})
  }
  function walk(){
    if(ride){arrive();return}
    if(aim.mode==='camera'){land(...point.ground,{...point,name:point.name,zone:'カメラ付近',index:-1});return}
    if(walking()){drive(assist?'':'forward');return}
    land(aim.base.x,aim.base.z)
  }
  function sky(){
    if(ride)arrive()
    if(!walking()&&aim.mode!=='food'){place(spots[0]);return}
    if(point.street&&point.index!==10){
      const [x,y,z]=point.mark
      place({...point,p:[x+50,74,z+73],t:[x,y*.4,z],mode:'air',fov:47});return
    }
    const {x,z}=aim.base
    place({...point,p:[x+60,92,z+85],t:[x,4,z],mode:'air',fov:51})
  }
  let stepped=false
  const outside='この先は来場者エリアの外です。'
  let nextBoundary=-1
  function boundaryNotice(message=outside){
    const t=performance.now()
    if(t<nextBoundary)return
    nextBoundary=t+3600
    ui.message(message,1900)
  }
  function step(dx,dz){
    const a=aim.base
    if(aim.mode==='air'){
      // 地図などから範囲外で始まった軸は、外向きだけ止めて入力分ずつ戻れるようにする。
      a.x=clamp(a.x+dx,Math.min(-970,a.x),Math.max(800,a.x))
      a.z=clamp(a.z+dz,Math.min(-819,a.z),Math.max(600,a.z))
      return
    }
    if(!walking())return
    const valid=(x,z)=>{
      if(!passable(x,z))return false
      if(aim.mode==='walk'&&(Number.isFinite(world.halls.level(x,z,a.y))||Number.isFinite(world.halls.level(a.x,a.z,a.y)))&&Math.abs(floorAt(x,z)+1.67-a.y)>.212)return false
      // 棟84の共用階段。1段（0.157m）を超える段差は越えない。
      if(aim.mode==='walk'&&(Number.isFinite(convenienceUpstairs(x,z,a.y))||Number.isFinite(convenienceUpstairs(a.x,a.z,a.y)))&&Math.abs(floorAt(x,z)+1.67-a.y)>.212)return false
      if(aim.mode==='walk'&&x>331&&x<441&&z>33&&z<127){
        const from=japanFloor(a.x,a.z),to=japanFloor(x,z)
        if(Number.isFinite(from)||Number.isFinite(to))return Math.abs(floorAt(x,z)+1.67-a.y)<.18
      }
      if(aim.mode==='walk'&&x>=225&&x<=337&&z>=190&&z<=291&&
        (rayAccess(x,z,a.y)!==undefined||rayAccess(a.x,a.z,a.y)!==undefined)&&
        Math.abs(floorAt(x,z)+1.67-a.y)>.185)return false
      if(aim.mode==='walk'&&x> -304&&x< -256&&z> -18.4&&z<8.4&&singaporeLevel(a.x,a.z)!==undefined&&Math.abs(floorAt(x,z)+1.67-a.y)>.223)return false
      if(aim.mode==='walk'&&x>=347&&x<=391&&z>=-57&&z<=9&&
        (Number.isFinite(electricityFloor(x,z,a.y))||Number.isFinite(electricityFloor(a.x,a.z,a.y))))
        return Math.abs(floorAt(x,z)+1.67-a.y)<.166
      if(aim.mode==='walk'&&((x>1.58&&x<45.96&&z>34.1&&z<72.9)||(x> -154.3&&x< -133.7&&z>3.7&&z<33.3))){
        return Math.abs(floorAt(x,z)+1.67-a.y)<.166
      }
      // 西の坂・四段で、通路の横から高い段差を越えて落ちないようにする。
      if(aim.mode!=='walk'||x< -19.36||x>4.53||z<85.49||z>128.1)return true
      if(world.hill.level(a.x,a.z)===undefined&&world.hill.level(x,z)===undefined)return true
      return Math.abs(floorAt(x,z)-floorAt(a.x,a.z))<.166
    }
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.21))
    for(let j=0;j<count;j++){
      // 自動前進だけを乗降板の手前で止め、壁沿いに乗り場を通り過ぎないようにする。
      const entry=assist==='forward'&&(aim.mode==='roof'?(atElevator(aim)??onLanding(aim)):onLanding(aim))
      if(entry){
        const {b}=entry,u=(a.x-b.x)*b.c+(a.z-b.z)*b.s
        // 有効幅が狭まる1.52mまでに、最長の一歩（0.21m）ぶんの余裕を取る。
        if((entry.elevator?-u:entry.dir>0?b.comb-u:u-b.exit)<=1.75){drive('');break}
      }
      let x=a.x+dx/count,z=a.z+dz/count
      // 住友館の中では縁に沿って向きを回す。ほかの場所（undefined）は従来どおり東西か南北の片方だけ進む。
      const p=valid(x,z)?[x,z]:aim.mode==='walk'?world.sumitomoHall.slide?.(a.x,a.z,x,z,a.y,valid):undefined
      if(!p&&aim.mode==='walk'){
        if(onPad(a.x,a.z)){
          if(!onPad(x,z))boundaryNotice('発着場の見学範囲はここまでです。')
          else if(!padWalk(x,z))boundaryNotice('機体の近くは「機体を見る」で見学できます。')
        }else if(!visitorZone(x,z))boundaryNotice()
      }
      if(p){a.x=p[0];a.z=p[1]}
      else if(p===undefined&&valid(x,a.z))a.x=x
      else if(p===undefined&&valid(a.x,z))a.z=z
      a.y=floorAt(a.x,a.z)+1.67
    }
    stepped=true
  }
  function drag(dx,dy,slide=false){
    if(metro.active)return metro.look(dx,dy)
    if(aim.mode==='camera')return
    ui.engaged()
    moved=true
    if(slide&&aim.mode==='air'){
      const k=Math.tan(rad((optical||view.fov)*.5))*view.range*2/innerHeight
      step(-k*(dx*Math.cos(aim.yaw)+dy*Math.sin(aim.yaw)),k*(dy*Math.cos(aim.yaw)-dx*Math.sin(aim.yaw)))
      return
    }
    const air=aim.mode==='air',food=aim.mode==='food',event=aim.mode==='show'
    const k=(air?3.05:1.57)*rad(view.fov/58)*62/Math.max(320,Math.min(innerHeight,innerWidth))
    if(assist==='lap')panOffset-=dx*k
    aim.yaw-=dx*k
    aim.pitch=clamp(aim.pitch+dy*k,air?-1.535:food?-1.35:event?-.53:-1.48,air&&!document.body.dataset.act?-.058:1.475)
    if(air&&document.body.dataset.act)aim.pitch=Math.min(aim.pitch,Math.asin(clamp((aim.base.y-Math.min(4,point.p[1]))/aim.range,-.999,.999)))
    if(air&&!document.body.dataset.act)aim.pitch=Math.min(aim.pitch,-Math.asin(clamp((Math.min(26,point.p[1])-aim.base.y)/aim.range,0,.95)))
  }
  // 35mm判の長辺36mmを基準にする。縦持ちでは画面の縦が長辺。
  const halfFilm=()=>18/Math.max(1,world.camera.aspect)
  const fromMm=mm=>T.MathUtils.radToDeg(2*Math.atan(halfFilm()/mm))
  const toMm=f=>halfFilm()/Math.tan(rad(f*.5))
  let optical=0,normal=0
  function zoom(d){
    if(metro.active)return metro.zoom(d)
    if(aim.mode==='camera')return
    ui.engaged();moved=true
    if(aim.mode==='air'){
      const safe=document.body.dataset.act?7:Math.max(7,(Math.min(point.p[1],28)-aim.base.y)/-Math.sin(aim.pitch))
      const limit=document.body.dataset.act&&aim.pitch>.0001?(aim.base.y-Math.min(4,point.p[1]))/Math.sin(aim.pitch):1500
      const maxRange=Math.min(document.body.dataset.act?1500:1080,limit)
      const ratio=Math.exp(d),base=toMm(normal||aim.fov)
      // 高度の上限から先は、位置を変えずに画角を広げる。戻すときは逆順。
      const factor=aim.range*ratio*(aim.mm?base/aim.mm:1)
      aim.range=clamp(factor,Math.min(981,safe),maxRange)
      aim.mm=factor>maxRange?Math.max(10,base*maxRange/factor):0
    }else if(aim.mode==='show'){
      aim.fov=clamp(aim.fov*Math.exp(d),19,86)
    }else{
      aim.mm=clamp((aim.mm||toMm(normal||world.camera.fov))*Math.exp(-d),10,Math.max(10,toMm(19)))
    }
  }
  function down(e){
    if(aim.mode==='camera')return
    ui.engaged()
    canvas.setPointerCapture(e.pointerId)
    const x=e.clientX,y=e.clientY
    touches.set(e.pointerId,{x,y,x0:x,y0:y,dist:0,start:performance.now(),finger:e.pointerType==='touch'?null:undefined})
    pan=e.button!==0||e.shiftKey
    if(touches.size>1){
      // 二本目を動かす前に離しても、どちらの指もタップには戻さない。
      for(const point of touches.values()){point.turn=null;point.dist=100}
    }else if(!metro.active&&!pan&&aim.mode==='walk'){
      touches.get(e.pointerId).turn=world.court.grab(world.camera,{x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight})
    }
  }
  canvas.addEventListener('pointerdown',down)
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointermove',e=>{
    const v=touches.get(e.pointerId)
    if(!v)return
    const dx=e.clientX-v.x,dy=e.clientY-v.y
    v.dist+=Math.hypot(dx,dy)
    if(touches.size===1&&v.turn&&aim.mode==='walk'){
      v.turn({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight})
    }else if(touches.size===1){
      if(e.pointerType==='touch'&&(dx||dy)&&(walking()||(aim.mode==='air'&&!pan)))v.looking=true
      drag(dx,dy,pan)
    }else if(touches.size===2){
      const other=[...touches.values()].find(t=>t!==v)
      const before=Math.hypot(v.x-other.x,v.y-other.y)
      const after=Math.hypot(e.clientX-other.x,e.clientY-other.y)
      if(Math.min(before,after)>5)zoom(Math.log(before/after))
      if(aim.mode==='air')drag(dx*.5,dy*.5,true)
    }
    v.x=e.clientX;v.y=e.clientY
  })
  canvas.addEventListener('pointerup',e=>{
    const v=touches.get(e.pointerId)
    touches.delete(e.pointerId)
    const now=performance.now()
    if(!v||v.turn||now-v.start>450||pan)return
    // 最後の移動通知が間引かれた場合も、指を離した位置までを測る。
    if(e.pointerType==='touch')v.dist+=Math.hypot(e.clientX-v.x,e.clientY-v.y)
    if(v.dist>=7)return
    if(e.pointerType==='touch'&&walking()&&!metro.active){
      // 左右の縁から内向きの短い水平操作だけを除外。静止タップ、縦操作とドラッグは残す。
      const dx=e.clientX-v.x0,dy=e.clientY-v.y0
      if(Math.abs(dx)>Math.abs(dy)&&((v.x0<=8&&dx>=3)||(v.x0>=innerWidth-8&&dx<=-3)))return
    }
    if(document.body.classList.contains('uncluttered'))return
    if(metro.active){drive('');metro.tap(e);return}
    const sumitomoAction=aim.mode==='walk'&&world.sumitomoHall.touch?.(world.camera,{x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight})
    if(sumitomoAction){drive('');ui.message(sumitomoAction);return}
    if(aim.mode==='walk'&&electricityGroup?.hi?.electricityTake?.(world.camera,{x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight})){
      drive('')
      ui.message('タマゴを受け取りました。',1500)
      return
    }
    if(aim.mode==='walk'&&world.sumitomoHall.receive(world.camera,{x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight})){
      drive('')
      ui.message('左へ進んで説明室へ。画面に触れると案内が変わります。画面に向かって左へ抜けると、暗い折返しの先が森です。')
      return
    }
    if(aim.mode==='walk'&&world.sumitomoHall.plant?.(world.camera,{x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight})){
      drive('')
      ui.message('ヒノキの苗を東側の棚に置きました。')
      return
    }
    if(aim.mode==='walk'&&lux?.hi?.luxTouch?.(world.camera,{x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight})){
      drive('');return
    }
    if(walking()){destination(e);return}
    if(now-lastTap<345&&aim.mode==='air'){
      const origin=world.camera.position
      const ray=V(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight,.4).unproject(world.camera).sub(origin).normalize()
      if(ray.y<-.01){
        const dest=origin.clone().addScaledVector(ray,-origin.y/ray.y)
        land(dest.x,dest.z,{...point,name:'会場散策',zone:'夢洲',index:-1})
      }
      lastTap=0
    }else lastTap=now
  })
  for(const evt of ['pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>cancelLook(e.pointerId))
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(clamp(e.deltaY*(e.deltaMode? .033:e.ctrlKey?.009:.00132),-.35,.35))},{passive:false})
  const pad=ui.knob.parentElement,padHint=document.getElementById('hint')
  let padPointer=null,padRect=null,knobTransform
  // 同じ指の操作中だけ位置を使い回す。収納や公演切替では寸法が同じでも位置が変わる。
  const invalidatePad=()=>{padRect=null}
  const padResize=new ResizeObserver(invalidatePad)
  for(const node of [pad,document.getElementById('walking'),document.getElementById('moving')])padResize.observe(node)
  new MutationObserver(invalidatePad).observe(document.body,{attributeFilter:['class','data-mode','data-act']})
  addEventListener('scroll',invalidatePad,{capture:true,passive:true})
  for(const type of ['resize','scroll'])window.visualViewport?.addEventListener(type,invalidatePad,{passive:true})
  function setKnob(transform){
    if(knobTransform===transform)return
    ui.knob.style.transform=transform
    knobTransform=transform
  }
  function tilt(e){
    if(e.pointerId!==padPointer||!pad.hasPointerCapture(e.pointerId))return
    const b=padRect??pad.getBoundingClientRect()
    if(!padRect&&b.width&&b.height)padRect=b
    const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
    const l=b.width*.32,r=Math.max(l,Math.hypot(x,y))
    stick.x=x/r;stick.y=y/r
    setKnob('translate('+stick.x*l+'px,'+stick.y*l+'px)')
    // drive('') が押下時に案内を消す。途中で新しい案内が出た場合だけ再度消す。
    if(padHint?.textContent!=='')ui.engaged()
  }
  pad.onpointerdown=e=>{drive('');pad.setPointerCapture(e.pointerId);padPointer=e.pointerId;padRect=null;tilt(e)}
  pad.onpointermove=tilt
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===padPointer)resetStick()
  }
  function cancelGestures(){
    paceMenu.close()
    clearLook()
  }
  // 指が全部離れたときは、pointercancel が欠けても歩行・長押しと視点を一緒に戻す。
  addEventListener('touchcancel',e=>{
    if(!e.touches?.length)cancelGestures()
  },{capture:true,passive:true})
  // 一部の指だけ取り消されたら、別の操作を続けられるよう対象の捕捉だけを取り消す。
  // Touch.identifier と pointerId は同じとは限らない。各操作が受け付けた ID を使う。
  for(const control of [pad,walkButton,document.getElementById('speedRange')]){
    let captured=null,finger=null
    control.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch'||!control.hasPointerCapture(e.pointerId))return
      if(captured!==null&&captured!==e.pointerId&&control.hasPointerCapture(captured))return
      captured=e.pointerId;finger=null
    })
    for(const type of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(type,e=>{
      if(e.pointerId===captured)captured=null
    })
    control.addEventListener('touchstart',e=>{
      if(captured!==null&&finger===null&&e.changedTouches?.length===1)finger=e.changedTouches[0].identifier
    },{passive:true})
    control.addEventListener('touchcancel',e=>{
      if(!e.touches?.length||captured===null)return
      if(Array.from(e.touches).some(t=>finger===null?control.contains(t.target):t.identifier===finger))return
      const pointerId=captured
      captured=null
      control.dispatchEvent(new PointerEvent('pointercancel',{pointerId,pointerType:'touch'}))
      if(control.hasPointerCapture(pointerId))control.releasePointerCapture(pointerId)
    },{passive:true})
  }
  // 二指での拡大中に片方が取り消されても、残る指で視点操作を続ける。
  canvas.addEventListener('touchstart',e=>{
    const pending=[...touches.values()].filter(v=>v.finger===null)
    for(const t of e.changedTouches){
      const v=pending.length===1&&e.changedTouches.length===1?pending[0]:
        pending.find(p=>p.finger===null&&Math.abs(t.clientX-p.x0)<1&&Math.abs(t.clientY-p.y0)<1)
      if(v)v.finger=t.identifier
    }
  },{passive:true})
  canvas.addEventListener('touchcancel',e=>{
    if(!e.touches?.length)return
    const live=Array.from(e.touches)
    for(const [id,v] of touches)if(v.finger!==undefined&&!live.some(t=>t.identifier===v.finger))cancelLook(id)
  },{passive:true})
  // walkPace が resize に登録した close だけを差し替える。アドレスバーの伸縮では止めない。
  window.removeEventListener?.('resize',paceMenu.close)
  let inputWidth=innerWidth
  addEventListener('resize',()=>{
    invalidatePad()
    if(inputWidth===innerWidth)return
    inputWidth=innerWidth
    cancelGestures()
  })
  addEventListener('orientationchange',clearLook)
  window.screen?.orientation?.addEventListener?.('change',cancelGestures)
  for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,cancelGestures)
  addEventListener('keydown',e=>{
    if(aim.mode==='camera'||e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open]')||e.target.matches('select,input,video'))return
    if(e.code==='Escape'&&metro.pending){stop();metro.close();return}
    if(e.code==='Escape'&&ride?.elevator){leaveLift();return}
    if(e.code==='Escape'&&assist){drive('');return}
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyA','KeyW','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){
      keys.add(e.code);ui.engaged();e.preventDefault()
    }
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  addEventListener('blur',stop)
  // 撮影が受理されてプレビューにフォーカスが移ると、パッドの解放が届かないことがある。
  document.addEventListener('focusin',()=>{
    if((padPointer!==null||keys.size||assist==='forward')&&document.getElementById('photoPreview')?.open)stop()
  },true)
  // タブ離脱時に指を離した通知が届かない場合は、復帰側でも手動入力だけを解除する。
  document.addEventListener('visibilitychange',clearInput)
  addEventListener('pagehide',clearInput)
  addEventListener('pageshow',clearInput)
  const before=V(0,0,0)
  const held=(key,a)=>Number(keys.has(key)||keys.has(a))
  function tick(dt,showTime=0,venueTime=rideNow+dt,seconds=dt,heldFrame=false){
    rideNow=venueTime
    // 遮断棒は視点の追従を待たず、移動判定に使う現在位置で降下を保留する。
    world.crossings.walker=aim.mode==='walk'?aim.base:null
    if(ride)rideStep(venueTime)
    if(aim.mode==='camera'){
      landing.w=0
      world.post.focus.set(0,0)
      world.post.lens.value=0
      world.aim(point.p,point.t,point.fov,point.roll||0)
      return
    }
    stepped=false
    let dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stick.x
    let dz=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')-stick.y
    if(ride||metro.active||!walking()||(!dx&&!dz&&!assist))pausePace()
    if(metro.active&&(dx||dz)&&assist)drive('')
    const forwardInput=dz+(assist==='forward'?1:0)
    if(metro.tick(dt,dx,forwardInput,2.25*rate,venueTime,leaveStation))return
    function leaveStation(x,z,yaw,pitch,field){
      if(aim.mode!=='walk'||!ground(x,z))return false
      stationDoor=null
      drive('');dx=dz=0
      aim.base.set(x,floorAt(x,z)+1.67,z)
      aim.yaw=yaw;aim.pitch=pitch
      // 地上の縦横補正を逆算し、改札から上ってきた画角を出口で変えない。
      const ratio=innerWidth/innerHeight
      aim.fov=ratio<1.42?T.MathUtils.radToDeg(2*Math.atan(Math.tan(rad(field*.5))/Math.max(1,(1.28/ratio)**.58))):
        ratio>2.1?field/.94:field
      aim.fit=null;aim.mm=0;optical=normal=tiltShift=sway=0
      view={...aim,base:aim.base.clone()}
      return true
    }
    const aboveLip=available===metro.entrance&&!metro.belowLip(aim)
    before.copy(view.base)
    if(!ride&&(dx||dz)){
      if(assist)drive('')
      moved=true
      const len=Math.hypot(dx,dz),a=aim.yaw
      const x=dx*Math.cos(a)+dz*Math.sin(a),z=dx*Math.sin(a)-dz*Math.cos(a)
      let speed=(aim.mode==='air'?Math.max(8,aim.range*.23):2.25)*dt/Math.max(1,len)
      const boost=held('ShiftLeft','ShiftRight')?2.42:1
      speed*=walking()?walkingRate(x/len,z/len,2.25,dt,seconds,heldFrame,walkSetting(rate*boost)):boost
      if(aim.mode==='show'||aim.mode==='food'||aim.mode==='seat')drag(-dx*dt*180,dz*dt*180)
      else step(x*speed,z*speed)
    }
    if(!ride){
      assisted(dt,seconds,heldFrame)
      if(stationDoor&&!metro.belowLip(aim)){
        stationDoor=null
        if(metro.descending)metro.close()
      }
      promptLift()
    }
    // 歩行の各小区間で既に高さを更新した。ここで再び段差を上げると中間の足場を飛び越す。
    if(aim.mode==='walk'&&!stepped)aim.base.y=floorAt(aim.base.x,aim.base.z)+1.67
    const u=1-Math.exp(-24*dt)
    view.base.lerp(aim.base,ride?1:u)
    // 緩い地面を速く歩くときも、追従中の水平位置の標高を使う。
    // 階段・乗り物・建物の床をまたぐ移動は元の高さ補間を保つ。
    if(!ride&&aim.mode==='walk'&&view.mode==='walk'&&(before.x!==aim.base.x||before.z!==aim.base.z)&&
        aim.base.y===nav.ground(aim.base.x,aim.base.z)+1.67&&before.y===nav.ground(before.x,before.z)+1.67){
      const eye=nav.ground(view.base.x,view.base.z)+1.67
      if(Math.abs(eye-view.base.y)<.035)view.base.y=eye
    }
    const turnSpeed=ride&&rideNow-ride.start<1.55?1-Math.exp(-3.1*dt):u
    for(const key of ['yaw','pitch','range','fov'])view[key]+=(aim[key]-view[key])*turnSpeed
    // 建築写真のような上方シフト。歩き出しと視線操作では画面中央の方向を保って通常の投影に戻す。
    if(moved||assist||!walking())tiltShift*=Math.exp(-5.82*dt)
    if(tiltShift<.0001)tiltShift=0
    // 水上ショーの正面だけ、上梁の白い水柱が上がる間、最高点が枠内に入るようにする。
    // 見上げ量を毎回時刻から決め、カメラを動かした分もそのまま残す。
    const follow=view.mode==='show'&&point.p===watch.night[0][0]?
      T.MathUtils.smoothstep(showTime,1123.6,1129.13)*(1-T.MathUtils.smoothstep(showTime,1134.23,1139.64)):0
    const [p,t]=camera(tiltShift||follow?{...view,pitch:view.pitch-Math.atan(tiltShift)+.1403*follow}:view)
    const lens=view.fov+6.763*follow
    let f=lens,ratio=innerWidth/innerHeight
    if(ratio<1.42){
      const scale=view.mode==='show'?1.11:view.mode==='food'?.96:1.28
      f=clamp(T.MathUtils.radToDeg(2*Math.atan(Math.tan(rad(f*.5))*Math.max(1,(scale/ratio)**.58))),16,96)
    }
    if(view.fit){
      // 端末を横持ちから縦持ちへ戻しても、左右の文字を含む演出幅を切らない。手動の拡大率を保つ。
      const zoomRatio=Math.tan(rad(view.fov*.5))/Math.tan(rad(view.fit.base*.5))
      const tanFov=view.fit.side*zoomRatio/ratio
      f=Math.min(view.fit.maxFov||111,Math.max(f,T.MathUtils.radToDeg(2*Math.atan(tanFov))))
    }
    let offsetX=0,offsetY=0
    if(ratio>2.1&&view.mode!=='show')f*=.94
    if(view.mode==='show'){
      // 小窓の開閉・移動・伸縮、操作表示の切り替えでは投影を変えない。
      const {x,y,w,h}=screenBounds()
      const base=Math.tan(rad(lens*.5))
      const width=view.fit?view.fit.side*base/Math.tan(rad(view.fit.base*.5)):base*1.16
      const span=Math.max(base*innerHeight/h,width*innerHeight/w)
      f=Math.min(view.fit?.maxFov||116,Math.max(f,T.MathUtils.radToDeg(2*Math.atan(span))))
      offsetX=.5*(innerWidth-w)-x
      offsetY=.5*(innerHeight-h)-y
    }
    const stride=walking()?view.base.distanceTo(before):0
    if(walking()&&stride>.001&&stride<4&&assist!=='lap'){
      travel+=stride
      const label=(travel<10?travel.toFixed(1):Math.floor(travel))+' m'
      if(distance.textContent!==label)distance.textContent=label
    }
    const walkingNow=walking()&&stride>.001&&stride<1.6
    const floating=walkingNow&&!steady.matches
    sway+=((floating?1:0)-sway)*(1.-Math.exp(-12.*dt))
    if(walkingNow)foot+=stride*3.53
    let roll=0
    world.post.lens.value=walking()?1-clamp(tiltShift*16,0,1):0
    if(walking()){
      const lift=Math.sin(foot*2.)*.0224*sway
      const lateral=Math.sin(foot)*.0267*sway
      const x=Math.cos(view.yaw)*lateral,z=Math.sin(view.yaw)*lateral
      p.x+=x;t.x+=x;p.z+=z;t.z+=z
      p.y+=lift;t.y+=lift+Math.cos(foot*2.)*.0043*sway
      roll=Math.cos(foot)*.0067*sway
      f+=.48*sway
    }else sway=0
    normal=f
    if(aim.mm||optical){
      const target=aim.mm?fromMm(aim.mm):f
      const previous=optical||f
      optical=previous+(target-previous)*turnSpeed
      if(steady.matches||Math.abs(optical-target)<.001)optical=aim.mm?target:0
      f=optical||f
    }
    world.aim(p.toArray(),t.toArray(),f,roll)
    // 踊り場では準備しない。会場の一段目へ実際に踏み出したとき、同じ視線のまま下りる。
    if(aboveLip&&available===metro.entrance&&metro.belowLip(aim)){
      stationDoor=before.clone()
      metro.enter({...aim,walkingAim:aim})
    }
    if(offsetX||offsetY)world.camera.setViewOffset(innerWidth,innerHeight,offsetX,offsetY,innerWidth,innerHeight)
    if(tiltShift)world.camera.setViewOffset(innerWidth,innerHeight,0,-innerHeight*.5*tiltShift/Math.tan(rad(f*.5)),innerWidth,innerHeight)
    drawTarget()
    if(aim.mode==='food')world.post.focus.set(aim.range,Math.min(17,innerHeight*.016))
    else world.post.focus.set(0,0)
  }
  // 観覧席への切り替え中も、最後に歩いた位置とその時の視線を保持する。
  function remember(){
    if(ride?.elevator)leaveLift()
    if(aim.mode!=='show')saved={point,pose:{...aim,base:aim.base.clone()},travel,moved,ride}
  }
  function restore(){
    if(!saved||aim.mode!=='show')return
    stop();point=saved.point
    setRide(saved.ride)
    aim={...saved.pose,base:saved.pose.base.clone()};view={...aim,base:aim.base.clone()}
    optical=normal=0
    travel=saved.travel;distance.textContent=(travel<10?+travel.toFixed(1):Math.floor(travel))+' m'
    moved=saved.moved
    ui.spot(point)
  }
  let bounds
  const buttons=document.getElementById('showControls'),clean=document.getElementById('cleanView')
  const invalidate=()=>{bounds=null}
  const reserve=new ResizeObserver(invalidate)
  for(const node of [buttons,clean])reserve.observe(node)
  window.addEventListener('resize',invalidate)
  function screenBounds(){
    if(bounds)return bounds
    const head=clean.getBoundingClientRect()
    const end=buttons.getBoundingClientRect()
    const top=head.height?Math.ceil(head.bottom)+6:6
    const bottom=end.height?Math.floor(end.top)-9:innerHeight-4
    const frame={x:0,y:top,w:innerWidth,h:Math.max(innerHeight*.33,bottom-top)}
    return bounds=frame
  }
  function fit(id,p,t,base){
    if(id==='night'&&Math.abs(p.x-watch.night[0][0][0])<.01&&Math.abs(p.z-watch.night[0][0][2])<.01){
      // 正面は記録の16:9の投影幅を基準にする。縦画面ではレンズの上限内で左右の扇を残す。
      return {side:Math.tan(rad(base*.5))*16/9,base,maxFov:134}
    }
    if(id==='fire'){
      // 閉幕日の全時刻を各定点に投影したときの最大水平比。現在地は利用者の視野を保つ。
      const i=watch.fire.findIndex(([eye])=>p.distanceToSquared(V(...eye))<1e-6)
      return i<0?undefined:{side:[.81,.73,.81][i],base,maxFov:137}
    }
    if(id!=='drone')return
    const dir=t.clone().sub(p).normalize()
    const right=dir.clone().cross(V(0,1,0)).normalize()
    let side=0
    for(const u of [-175,181])for(const d of [-17,54]){
      const edge=V(-146-.96*u-.28*d,211,528-.28*u+.96*d).sub(p)
      side=Math.max(side,Math.abs(edge.dot(right))/Math.max(50,edge.dot(dir)))
    }
    return {side:side*1.061,base}
  }
  function face(id){
    if(aim.mode==='camera'||aim.mode==='show')return
    stop()
    const [eye]=camera(aim)
    const target=V(...watch[id][0][1]),dir=target.clone().sub(eye),d=dir.length()
    if(d<.3)return
    const yaw=Math.atan2(dir.x,-dir.z)
    aim.yaw+=Math.atan2(Math.sin(yaw-aim.yaw),Math.cos(yaw-aim.yaw))
    aim.pitch=clamp(Math.asin(dir.y/d),-1.54,1.54)
    // 地面と屋上では位置を一切変えずに視線だけを向ける。
    // 上空は旋回中心を変更し、視点の座標は保つ。
    if(aim.mode==='air'){aim.base.copy(target);aim.range=d}
    const halfSpan=id==='blue'?800:id==='fire'?187:id==='drone'?168:67
    aim.fov=clamp(T.MathUtils.radToDeg(2*Math.atan(halfSpan/d))*(id==='day'||id==='night'?.67:1.12),22,73)
    aim.fit=fit(id,eye,target,aim.fov)
    view={...aim,base:aim.base.clone()}
  }
  function show(id,i){
    if(i<0){
      restore()
      face(id)
      return
    }
    remember()
    const [p,t,fov]=watch[id][i]
    place({mode:'show',p,t,fov})
    aim.fit=view.fit=fit(id,V(...p),V(...t),fov)
  }
  function exit(){restore();saved=null}
  place(spots[0]);tick(.03)
  function resume(location,origin,progress={}){
    // 旧版で車路や港に保存した場所からは、当時の行先へ戻る。行先も範囲外ならリングへ。
    if(location.mode==='walk'&&!visitorZone(location.p[0],location.p[2])){
      const back=origin.mode==='walk'&&visitorZone(origin.p[0],origin.p[2])?origin:spots[1]
      place(back,true)
      paceMenu.restore(progress.rate)
      ui.message('保存した場所が来場者エリアの外のため、'+back.name+'に戻りました。',3200)
      ui.engaged()
      return
    }
    place(location,true,true)
    paceMenu.restore(progress.rate)
    if(walking()&&Number.isFinite(progress.travel)&&progress.travel>0&&progress.travel<1e6){
      travel=progress.travel
      distance.textContent=(travel<10?travel.toFixed(1):Math.floor(travel))+' m'
    }
    if(origin.mode===location.mode)point=origin
    moved=true
    ui.engaged()
  }
  return {place,boardTrain,resume,
    get photoMotion(){return !!(ride||assist||keys.size||touches.size||padPointer!==null)},
    get progress(){return {rate,travel:assist==='lap'?turn:travel}},walk,sky,show,face,exit,stop,zoom,tick,land,near,home:()=>ride?.elevator?leaveLift():place(point),get focus(){return view},get spot(){return point},get moved(){return moved}}
}
