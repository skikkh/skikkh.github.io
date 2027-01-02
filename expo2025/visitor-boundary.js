import {eastBridgeWalk230} from './east-bridge-walk.js'
// 会期後半の来場者向け地上通路の外縁。個別建物、植床、実測した柵と水際は通常の判定を併用。
// 施設の未測量箇所は協会地図と正射画像による近似。数cmの継ぎ目だけを吸収し、敷地外への着地は許さない。
import {edges,fromStation,toWest,foot} from './outer-line.js'
import {bashoZone} from './b44-basho-plan.js'
import {eastLotWalk229} from './bus-east-access.js'
import {walk,stand,connection,fence,guidingLines} from './terminal-edges.js'
import {noriZone} from './b44-nori-gate.js'

function zone(points){
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 const x0=Math.min(...xs)-.025,x1=Math.max(...xs)+.025,z0=Math.min(...zs)-.025,z1=Math.max(...zs)+.025
 const rows=Array.from({length:1+Math.floor((z1-z0)/16)},()=>[])
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[j],[c,d]=points[i],u=c-a,v=d-b,l=u*u+v*v
  if(!l)continue
  const line={a,b,c,d,u,v,l}
  for(let k=Math.floor((Math.min(b,d)-.025-z0)/16);k<=Math.floor((Math.max(b,d)+.025-z0)/16);k++)rows[k].push(line)
 }
 return (x,z)=>{
  if(x<x0||x>x1||z<z0||z>z1)return false
  let inside=false
  for(const {a,b,c,d,u,v,l} of rows[Math.floor((z-z0)/16)]){
   if((b>z)!==(d>z)&&x<a+u*(z-b)/v)inside=!inside
   if(x<Math.min(a,c)-.025||x>Math.max(a,c)+.025||z<Math.min(b,d)-.025||z>Math.max(b,d)+.025)continue
   const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/l))
   if((x-a-u*t)**2+(z-b-v*t)**2<=.025*.025)return true
  }
  return inside
 }
}
function strip(points,r){
 const parts=[]
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,d]=points[i],u=c-a,v=d-b,l=u*u+v*v
  if(l)parts.push({a,b,u,v,l,left:Math.min(a,c)-r,right:Math.max(a,c)+r,top:Math.min(b,d)-r,bottom:Math.max(b,d)+r})
 }
 return (x,z)=>{
  for(const p of parts){
   if(x<p.left||x>p.right||z<p.top||z>p.bottom)continue
   const t=Math.min(1,Math.max(0,((x-p.a)*p.u+(z-p.b)*p.v)/p.l))
   if((x-p.a-p.u*t)**2+(z-p.b-p.v*t)**2<=r*r)return true
  }
  return false
 }
}
// 会場北の幹線道路と外周歩道の隙間を埋めない。東西の一般利用区画を実際の折点でつなぐ。
const main=zone([
 [-426,-183],[-386,-219],[-350,-222],[-310,-239],[-276,-276],[-230,-345],[-184,-412],[-139,-403],
 [388,-247],[436,-232],[453,-215],[513,-160],[626,-88],[597,-51],[548,11],[496,79],
 [450,122],[448,199],[486,256],[501,290],[468,340],[415,353],[348,330],
 [278,311],[210,336],[128,356],[-95,360],[-258,290],[-335,189],[-361,69],[-370,-42],[-390,-90],[-427,-115],[-429,-160]
])
// 外周に面する棟では、通路の外縁が建物を横切る。壁の内側と公開側の戸口までを
// 同じ平面に含め、入退場、階の選択、什器との衝突は各施設の判定に委ねる。
// W11 北端から南端、正面から背面へ。南扉の前にも広場につながる幅を取る。
const messe=zone([[0,6],[-72.83,6],[-72.83,-64.6],[0,-64.6]].map(([u,v])=>
 [-350.07+.28519126*u+.95847063*v,-46.25-.95847063*u+.28519126*v]))
// W09 PASONA 南側の展示室。凹んだ部分は裏の道路へ張り出さないように辿る。
const pasona=zone([[-376.2,-97.4],[-383.14,-74.07],[-399.9,-79.07],[-399.1,-81.8],[-407.98,-84.42],[-408.79,-81.72],[-417.66,-84.4],[-412.7,-100.9],[-411.5,-100.6],[-412.32,-102.04],[-413.26,-105.54],[-413.53,-109.64],[-390,-111]])
// W07 の中庭側は庇下の退場路まで。駐車場側には外壁を越えて広げない。
const pavilion=zone([[-12.31,23.16],[0,0],[0,-8],[54.9,-12],[54.9,4.03],[72.8,4.03],[72.8,23.16]].map(([u,v])=>
 [-327.222+.55352*u-.83283*v,-219.018-.83283*u-.55352*v]))
// W01 テーマウィークスタジオは舞台側の角。
const studio=zone([[-89.61,-390.69],[-74.65,-386.22],[-77.3,-377.4],[-92.31,-381.63]])
// W41。既設 modular-booths.js の屋外通路だけを来場範囲に含める。
// 便房・傾斜壁は引き続き toiletSites.access が判定。北側の駐車列へは延ばさない。
const w41Walk=zone([[24,308],[725,308],[725,578],[24,578]].map(([u,v])=>
 [76.227977+.0538549245*u-.0159691291*v,-371.036441+.0159691291*u+.0538549245*v]))
// リングサイドマーケットプレイス西、東。道路側の裏壁は外廊下と平行ではない。
const marketW=zone([[-76,-3],[-76,12.9],[80.2,12.9],[80.2,-3]].map(([s,t])=>{
 const d=t+10.846-.00633*s
 return [-17.092+.95975052*s+.28085396*d,-355.799+.28085396*s-.95975052*d]
}))
const marketE=zone([[-68,-14.15],[68.04,-14.15],[68.04,5],[-68,5]].map(([u,v])=>
 [182.858+.95794036*u-.28696737*v,-305.846+.28696737*u+.95794036*v]))
// 大阪ヘルスケアパビリオン北館の曲面は正射画像の外周から近似。
const osaka=zone([[355,-240],[357,-249],[362,-257],[369,-261],[377,-261],[385,-257],[390,-249],[391,-237],[388,-224],[381,-215],[356,-215]])
// 東ゲートの大丸松坂屋の裏通路、隣棟との間の出口、三菱未来館の第2シアター。
const department=zone([[3.5,-14.4],[26.39,-14.4],[26.39,14.74],[3.5,14.74]].map(([u,v])=>
 [581.536-.6340814*u-.7732663*v,-41.62+.7732663*u-.6340814*v]))
// 一般施設215の西壁。既存の店の奥行きと通行格子の境に残った、開口のない区間。
const westWall215=strip([5.9,7.7].map(v=>
 [581.536+.6340814*26.3906-.7732663*v,-41.62-.7732663*26.3906-.6340814*v]),.17)
// 東ゲート店 MARUZEN JUNKUDO の売場、会計の前、側面の出口と、右の店との間の通路。会計の台の奥は含めない。
const bookshop=zone([[-20.4,-13.6],[-.6,-13.6],[-.6,-14.4],[3.7,-14.4],[3.7,-5.8],[-20.4,-5.8]].map(([u,v])=>
 [581.536-.6340814*u-.7732663*v,-41.62+.7732663*u-.6340814*v]))
// 同じ店の壁の内側。内装が届く前は、硝子を抜けて空の建物へ入れないようにする。左の棟（ローソン側）は含めない。
const bookshopShell=zone([[-20.67,-15.42],[-.67,-15.42],[-.67,7.846],[-8.96,7.846],[-8.96,7.396],[-20.67,7.396]].map(([u,v])=>
 [581.536-.6340814*u-.7732663*v,-41.62+.7732663*u-.6340814*v]))
export const bookshopShut=(x,z)=>x>574&&x<607&&z> -64&&z< -31&&bookshopShell(x,z)
const theater=zone([[15.8,-5.6],[15.8,5.7],[29,5.7],[29,-5.6]].map(([u,v])=>
 [514.410461+.94129*(67.35-u)+.33757*v,-17.280861+.33757*(67.35-u)-.94129*v]))
// 専用道の夢洲側の白線・路肩から歩行者の半径20cmを引く。位置は westBusSection の断面から。
const westCourt=zone([
 [-864.511,-358.906],[-866.092,-361.454],[-867.635,-365.633],[-868.214,-369.195],[-868.03,-372.64],
 [-866.698,-376.654],[-862.281,-384.319],[-824.755,-440.504],[-775.754,-514.206],[-668.655,-676.022],
 [-640.804,-717.766],[-628,-714],[-565,-714],[-528.915,-697.421],[-611.429,-573.755],
 [-627.177,-552.087],[-629.198,-547.855],[-629.876,-543.19],[-628.143,-538.47],[-624.719,-534.965],
 [-620.201,-533.037],[-614.285,-531.868],[-612.842,-531.949],[-611,-522],[-571,-492],
 [-562,-477],[-586,-430],[-611,-387],[-641,-365],[-506,-262],
 [-437,-223],[-388,-191],[-396,-163],[-469,-180],[-577,-188],
 [-676,-234],[-773,-297],[-823,-334]
])
// 道の両縁をそのまま使い、屈曲部でバスの車路まで丸く広げない。
const link=zone([...edges.map(e=>[e[0],e[1]]),...edges.map(e=>[e[2],e[3]]).reverse()])
const stationPath=strip([...fromStation,foot[0]],1.28)
const gatePath=strip([foot.at(-1),...toWest],1.65)
const east=zone([[-113,-16],[-113,159],[-107,164.5],[77,164.5],...fence.slice(1),[113,24],[138,20],[138,-37],[64,-47]])
const buses=zone([[-74,160],[-62.4,160],[-62.4,225.8],[-102,225.8],[-115.6,240.4],[-115.6,271.4],
 [-52.2,271.4],[-52.2,282.85],[-91,282.85],[-91,289.6],[-95.4,289.6],[-95.4,279.3],[-120.18,279.3],
 [-120.18,239],[-103,222],[-74,222]])
const firstWalk=zone(walk),dropOff=zone(stand),covered=zone(connection[0])
const west=zone([[-209,-29],[-209,68],[-200,98],[-170.9179,121.6274],[24.3,121.63],[24.3,114.6],[54.6,114.6],[54.6,125.6],[74,125.6],[74,-35]])
function second(u,v){
 if(v<425||v>guidingLines.aEnd+.02||u< -209||u> -16)return false
 if(v>750.003)return guidingLines.platform(u,v)
 // 発電所側の窪みを回るのは connection の歩道。団体テント側の手すりの裏には降ろさない。
 if(v<430.32)return false
 if(v<=440.45)return true
 if(v<490&&u>=-202&&u< -146)return true
 // 団体テント北の既設誘導帯。表示器の脚までは広げず、東端で待機列側へ曲がる。
 if(u>=-193.71&&u< -146&&v<=496.77&&(v>=494.97||u<=-191.91))return true
 if(u>=-146.1&&u<=-132.82)return true
 // 南端を回る車道を横切れるのはB・Cの白い横断帯。AとDはそれぞれ外側から入る。
 if(v<=448.3&&u>=-132.82&&u<=-32.37)return true
 if(v<=455.7&&u>=-88.862&&u<=-78.398)return true
 return guidingLines.platform(u,v)
}
// 西ゲート J棟の神戸養蜂場カフェ。戸口と店の床だけ。什器と戸の開閉は b44-honey.js が決める。
const honeyRoom=zone([[-46.4,-.4],[-44.95,-.4],[-44.95,-.26],[-31.25,-.26],[-31.25,11.1],[-47.95,11.1],[-47.95,-.26],[-46.4,-.26]].map(([a,q])=>
 [-627.42219-.83168084*a-.55525398*q,-218.80315-.55525398*a+.83168084*q]))
import {onPad} from './vertiport-pad.js'
export function visitorZone(x,z){
 if(onPad(x,z))return true
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 if(x>592&&x<594&&z> -68&&z< -65&&westWall215(x,z))return false
 // e Mover ②。白膜の七本柱、待機帯とその背後の既設点字まで。車道側の縁は v=.435。
 if(x> -432&&x< -410&&z> -121&&z< -101){
  const u=-.5048461*(x+420)+.8632094*(z+110),v=-.8632094*(x+420)-.5048461*(z+110)
  // H駐車場との境。斜めの網まで広がる部分だけを追加し、停留所側の縁石は従来どおり残す。
  if(u>=-8.07&&u<=7.545&&v>=Math.min(-4.52,-4.50234-.24384*u)&&v<=6.6)return v<=.105
 }
 // 東棟3。点字終端からたどれる黒い仮囲いの手前まで。戸・仮囲い本体は serviceWalls の判定を使う。
 // visitor-walk.js の eastAlley.place。奥の業務側に入る部分と銀柵の折返しをここで開けない。
 if(x>612&&x<618.2&&z> -76.8&&z< -70.6){
  const a=x-609.7478,b=z+74.8318,u=-.775496*a-.631353*b,v=.631353*a-.775496*b
  if(u>=-6.5&&u<=-3.65&&v>=.02&&v<=5.25)return true
 }
 if(bashoZone(x,z))return true
 if(x*x+z*z<290*290||main(x,z)||westCourt(x,z))return true
 if(x< -580&&x> -609&&z< -181&&z> -202&&honeyRoom(x,z))return true
 // W06 BLUE OCEAN DOME は中央ドームの半径21mを使用。
 if(x< -280&&(messe(x,z)||pasona(x,z)||pavilion(x,z)||(x+273.88249)**2+(z+251.17668)**2<=21*21))return true
 if(z< -275&&(marketW(x,z)||marketE(x,z)||studio(x,z)||w41Walk(x,z)))return true
 if(x>583&&x<606&&z> -54&&z< -29&&bookshop(x,z))return true
 if(x>340&&(osaka(x,z)||department(x,z)||theater(x,z)))return true
 if(noriZone(x,z))return true
 if(z> -42)return false
 if(link(x,z)||stationPath(x,z)||gatePath(x,z))return true
 if(x>400){
  const a=x-556.63,b=z+147.41,u=-.77591*a-.63085*b,v=.63085*a-.77591*b
  // 東の二連函。旗列と金網の間の平場、左の開口、外の待機通路を別々に含める。
  // 高架の桁の投影は地上の境界ではない。金網・縁石・規制具の手前は gate-approach が判定。
  return east(u,v)||buses(u,v)||eastLotWalk229(u,v)||eastBridgeWalk230(u,v)||
    (u>=-98&&u<=-18.4&&v>=164.48&&v<=167.11)||
    (u>=-62.44&&u<=-61.35&&v>=167.08&&v<=175.20)||
    (u>=-98&&u<=-61.35&&v>=174.96&&v<=180.52)
 }
 const a=x+589.42,b=z+286.1,u=-.83236*a-.55424*b,v=.55424*a-.83236*b
 if(west(u,v)||firstWalk(u,v)||dropOff(u,v)||covered(u,v)||second(u,v))return true
 const t=(z+289.77-2*(x+313.46))/Math.sqrt(5),q=(-x-313.46-2*(z+289.77))/Math.sqrt(5)
 return t>=1.2&&t<=57&&q>=32.28&&q<=40.25
}
