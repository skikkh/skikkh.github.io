// 一階の半開放ホールと階段上を分ける。階下を歩いても上階へ吸い上げない。
import {rayLevel} from './ray-steps.js'
import {apron,chairAt,columns,counterWall,deck,furniture,island,lip,monitors,nearTable,railPosts,roomFloor,stageSteps,terraceEdge,upper,waterEdge} from './ray-plan.js'
const c=.88448605*Math.cos(.179)-.46656664*Math.sin(.179)
const d=.46656664*Math.cos(.179)+.88448605*Math.sin(.179)
export function rayAccess(x,z,eye){
 if(x<242||x>332||z<211||z>281)return
 const u=-.88448605*(x-286.008)+.46656664*(z-253.556)
 const w=-.46656664*(x-286.008)-.88448605*(z-253.556),v=w-.06235*u
 if(u>2.5&&u<34&&v>-12&&v<27){
  const s=(u-12.7)*c-(w-23.5)*d,t=(u-12.7)*d+(w-23.5)*c
  if(eye>5.98&&(v<14.24||t<=-8.91&&v<16.5)){
   if(t<=-8.91&&t>=-11.84&&v>=14.02&&s>-.81&&s<2.11){
    if(t>-9.63)return s>.11&&s<1.22?upper:false
    return s>-.46&&s<1.74?upper:false
   }
   if(u<4.72||u>31.54||v<waterEdge(u)+.27||v>14.02)return false
   // ガラス沿いの開口のみ通す。斜辺の外はテラス。
   if(u>22.35&&Math.abs(v-terraceEdge(u))<.31&&(u<25.82||u>27.04))return false
   if(counterWall(u,v))return false
   if(columns.some(([a,b])=>(a-u)**2+(b-v)**2<.14))return false
   if(island.some(([a,b,y,Y])=>u>a-.17&&u<b+.17&&v>y-.17&&v<Y+.17))return false
   const {tables,chairs}=furniture()
   if(tables.some(q=>nearTable(u,v,...q,.16))||chairs.some(([a,b])=>Math.abs(a-u)<.355&&Math.abs(b-v)<.355))return false
   return roomFloor(u,v)
  }
  if(s> -2.58&&s< -1.63&&t>3.15&&t<3.71)return false
  const stair=rayLevel(x,z)
  if(stair!==undefined)return stair
  if(t>3.13&&t<4.38&&s>-1.1&&s<3.02)return 0
 }
 if(u< -38.5||u>-.3||v>22.65||v< -9.64)return
 if(u< -37.07&&v<18.61)return false
 if(railPosts.some(a=>Math.hypot(u-a,v-18.72)<.45))return false
 if(v>18.46){
  if(u> -11.43&&v<19.04)return false
  if(v>19.35&&v<22.62&&u> -28.65&&u< -14.45)return false
  if(u< -27.03&&u> -33.79&&v>22.324+.13891*(u+33.74))return false
  return deck
 }
 const wall=-4.8+.425*Math.max(0,v-7.65)
 if(u>wall-.22){
  if(v>4.87&&v<6.09)return deck
  if(u<wall+.26||v<8)return false
  return
 }
 if(v< -6.63||v< -5.20&&u> -8.7||v< -2.9&&Math.abs(u+21.55)>8.71)return false
 if(stageSteps.some(x=>Math.abs(u-x)<.67)&&v>=3.18&&v<4.78)
  return deck+Math.min(5,1+Math.floor((4.78-v)/.32))*.15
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
