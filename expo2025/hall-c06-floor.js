// C06 の歩ける面。戻り値は床の世界高、障害は false、敷地の外は undefined。
import {site} from './hall-c06-kit.js'
export const deckLevel=.54,turfLevel=.02,riser=.135,tread=.30
const {F,A,B,R}=site
const body=.17
export const front={u:[2.29,4.88],edge:.5},back={u:[-2.44,2.10],edge:10}
// 撮影室の扉と、ラウンジ西面の引き違い戸の開いた側。
export const studioDoor=[2.72,3.66],loungeDoor=[.62,1.40]
// 細い柵。[u0,v0,u1,v1]（F 座標）
export const rails=[
  [2.23,-.42,2.23,10.02],[4.94,-.42,4.94,.5],[4.94,.5,5.6,.5],
  [-5.1,10,-2.5,10],[-5.1,10,-5.1,41.6],[-2.5,9.05,-2.5,10],[2.13,9.05,2.13,10],[-5.1,41.45,4.9,43.12],
  [8.98,20.4,8.12,23.4],[8.12,23.4,4.86,43.12]
]
function near(u,v,[a,b,c,d],r){
  const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)))
  return Math.hypot(u-a-x*t,v-b-y*t)<r
}
export function ground(blocks){
  const inBlock=(x,z)=>blocks.some(([f,a,b,c,d])=>{const [u,v]=f.inside(x,z);return u>a-body&&u<b+body&&v>c-body&&v<d+body})
  return (x,z,eye)=>{
    const [u,v]=F.inside(x,z)
    if(u< -5.7||u>11.3||v< -5.2||v>43.8||eye>4.6)return undefined
    // 撮影室
    const [a,b]=A.inside(x,z)
    if(a> -.14&&a<5.02&&b> -.1&&b<9.72){
      if(a<.30)return b>studioDoor[0]+body&&b<studioDoor[1]-body?deckLevel:false
      if(a>4.62||b<.30||b>8.02)return false
      return inBlock(x,z)?false:deckLevel
    }
    // ラウンジ
    const [c,d]=B.inside(x,z)
    if(c> -.14&&c<7.51&&d> -.1&&d<9.86){
      if(c<.34)return d>loungeDoor[0]+body&&d<loungeDoor[1]-body?deckLevel:false
      if(c>7.02||d<.28||d>9.46)return false
      return inBlock(x,z)?false:deckLevel
    }
    let height
    const [r,s]=R.inside(x,z)
    const onDeck=v>=back.edge?u> -5.1&&(v<20.6?u<1.6||v<10.95&&u<5.6:(u<8.98-(v-20.6)*.31&&s<20.1&&r<5.0)):v>=front.edge&&u>=2.23&&u<5.6
    if(onDeck)height=deckLevel
    else if(u>=front.u[0]-.06&&u<=front.u[1]+.06&&v<front.edge&&v>front.edge-3*tread)height=deckLevel-riser*Math.ceil((front.edge-v)/tread)
    else if(u>=back.u[0]-.06&&u<=back.u[1]+.06&&v<back.edge&&v>back.edge-3*tread)height=deckLevel-riser*Math.ceil((back.edge-v)/tread)
    else if(v> -4.8&&(v<.5?u<4.94:u<2.23&&v<back.edge)&&u> -5.25)height=turfLevel
    // 柵は床の外側の縁でも通さない。
    if(rails.some(e=>near(u,v,e,.2)))return false
    if(height===undefined)return undefined
    return inBlock(x,z)?false:height
  }
}
