import {rayGardenLevel} from './ray-garden-way.js'
import {southStageAccess} from './south-stage-way.js'
// 一階の半開放ホールと階段上を分ける。階下を歩いても上階へ吸い上げない。
import {rayLevel} from './ray-steps.js'
import {apron,chairAt,columns,counterWall,deck,furniture,island,lip,monitors,nearTable,plan,railPosts,roomFloor,seaAt,stageSteps,terraceAt,upper,wallEast,wallNorth,wallSouth} from './ray-plan.js'
const c=.88448605*Math.cos(.179)-.46656664*Math.sin(.179)
const d=.46656664*Math.cos(.179)+.88448605*Math.sin(.179)
function upstairs(a,b){
 // 東壁、海側の連窓、テラスの手すりから控える。
 if(a<wallEast+.22||a>31.75||b<wallSouth+.26||a>seaAt(b)-.42)return false
 // テラスとの境は図の開口（2枚分）だけ通す。
 const edge=a-terraceAt(b)
 if(Math.abs(edge)<.3&&(b<7.45||b>8.75))return false
 if(edge>0)return b<13.75?upper:false
 if(counterWall(a,b))return false
 if(columns.some(([x,z])=>(x-a)**2+(z-b)**2<.14))return false
 if(island.some(([x,X,z,Z])=>a>x-.17&&a<X+.17&&b>z-.17&&b<Z+.17))return false
 const {tables,chairs}=furniture()
 if(tables.some(([x,z,w,d,r])=>nearTable(a,b,x,z,w,d,r,.16))||chairs.some(([x,z])=>Math.abs(x-a)<.33&&Math.abs(z-b)<.33))return false
 return roomFloor(a,b)
}
export function rayAccess(x,z,eye){
 if(x<225||x>337||z<190||z>291)return
 const u=-.88448605*(x-286.008)+.46656664*(z-253.556)
 const w=-.46656664*(x-286.008)-.88448605*(z-253.556),v=w-.06235*u
 const ramp=rayGardenLevel(u,v,eye)
 if(ramp!==undefined)return ramp
 const stage=southStageAccess(x,z,eye)
 if(stage!==undefined)return stage
 if(u>2.5&&u<34&&v>-12&&v<27){
  const s=(u-12.7)*c-(w-23.5)*d,t=(u-12.7)*d+(w-23.5)*c
  // 上階。階段の上端から先は建物の軸 (a,b) へ移り、ガラス面の両開き戸だけを通す。
  if(eye>5.98){
   const [a,b]=plan(u,w)
   if(b<=wallNorth-.24)return upstairs(a,b)
   if(t<=-8.91){
    if(b<=wallNorth+.24)return a>7.9&&a<8.86?upper:false
    // 階段の上端と建物の間の三角の踊り場。両側の手すりから0.2m控える。
    if(t> -9.26)return s>-.46&&s<1.74?upper:false
    return b<16.6&&a>7+(b-14.3)*.305+.2&&a<9.36?upper:false
   }
  }
  if(s> -2.58&&s< -1.63&&t>3.15&&t<3.71)return false
  const stair=rayLevel(x,z)
  if(stair!==undefined)return stair
  if(t>3.13&&t<4.38&&s>-1.1&&s<3.02)return 0
 }
 if(u< -38.5||u>-.3||v>22.65||v< -9.64)return
 if(u< -37.07&&v<18.61)return false
 if(railPosts.some(([a,b])=>Math.hypot(u-a,v-b)<.45))return false
 if(v>18.46){
  if(u> -11.43&&v<19.04)return false
  if(u< -27.03&&u> -33.79&&v>22.324+.13891*(u+33.74))return false
  return deck
 }
 const wall=-4.8+.425*Math.max(0,v-7.65)
 // 壁沿いに床まで下がる布。座席列と舞台袖の間は通す。
 if(v>=8.59&&v<=17.98&&(u< -36.535||u>wall-.755))return false
 if(u>wall-.22){
  if(v>4.87&&v<6.09)return deck
  if(u<wall+.26||v<8)return false
  return
 }
 if(v< -6.63||v< -5.20&&u> -8.7||v< -2.9&&Math.abs(u+21.55)>8.71)return false
 if(stageSteps.some(x=>Math.abs(u-x)<.67)&&v>=4.65&&v<6.25)
  return deck+Math.min(5,1+Math.floor((6.25-v)/.32))*.15
 const edge=apron(u)
 if(v<edge){
  if(monitors.some(([x,z])=>Math.hypot(x-u,z-v)<.443)||lip.some(([x,z])=>Math.hypot(x-u,z-v)<.368))return false
  if(v< -1.53&&Math.abs(Math.abs(u+21.55)-10.43)<.604)return false
  return .90+deck
 }
 if(v<edge+.14&&!stageSteps.some(x=>Math.abs(u-x)<.67))return false
 if(chairAt(u,v))return false
 return deck
}
