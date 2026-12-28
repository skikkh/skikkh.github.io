// 会期後半の来場者向け地上通路の外縁。個別建物、植床、実測した柵と水際は通常の判定を併用。
// 施設の未測量箇所は協会地図と正射画像による近似。数cmの継ぎ目だけを吸収し、敷地外への着地は許さない。
import {edges,fromStation,toWest,foot} from './outer-line.js'
import {walk,stand,connection,fence,guidingLines} from './terminal-edges.js'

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
const theater=zone([[15.8,-5.6],[15.8,5.7],[29,5.7],[29,-5.6]].map(([u,v])=>
 [514.410461+.94129*(67.35-u)+.33757*v,-17.280861+.33757*(67.35-u)-.94129*v]))
const westCourt=zone([
 [-878,-367],[-645,-719],[-628,-714],[-565,-714],[-528,-697],[-564,-635],[-610,-571],[-616,-549],[-611,-522],[-571,-492],[-562,-477],[-586,-430],[-611,-387],[-641,-365],[-506,-262],[-437,-223],[-388,-191],[-396,-163],
 [-469,-180],[-577,-188],[-676,-234],[-773,-297],[-823,-334]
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
 if(v<425||v>750||u< -209||u> -16)return false
 if(v<=440.45&&(v>=430.32||u< -146))return true
 if(v<490&&u>=-202&&u< -146)return true
 if(u>=-146.1&&u<=-132.82)return true
 if(v<=455.7&&u>=-132.82&&u<=-32.37)return true
 for(const x of guidingLines)if(Math.abs(u-x)<=1.62&&v<=745.4)return true
 return false
}
export function visitorZone(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 if(x*x+z*z<290*290||main(x,z)||westCourt(x,z))return true
 // W06 BLUE OCEAN DOME は中央ドームの半径21mを使用。
 if(x< -280&&(messe(x,z)||pasona(x,z)||pavilion(x,z)||(x+273.88249)**2+(z+251.17668)**2<=21*21))return true
 if(z< -275&&(marketW(x,z)||marketE(x,z)||studio(x,z)))return true
 if(x>340&&(osaka(x,z)||department(x,z)||theater(x,z)))return true
 if(z> -42)return false
 if(link(x,z)||stationPath(x,z)||gatePath(x,z))return true
 if(x>400){
  const a=x-556.63,b=z+147.41,u=-.77591*a-.63085*b,v=.63085*a-.77591*b
  return east(u,v)||buses(u,v)
 }
 const a=x+589.42,b=z+286.1,u=-.83236*a-.55424*b,v=.55424*a-.83236*b
 if(west(u,v)||firstWalk(u,v)||dropOff(u,v)||covered(u,v)||second(u,v))return true
 const t=(z+289.77-2*(x+313.46))/Math.sqrt(5),q=(-x-313.46-2*(z+289.77))/Math.sqrt(5)
 return t>=1.2&&t<=57&&q>=32.28&&q<=40.25
}
