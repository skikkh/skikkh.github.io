// C06 の歩ける面。戻り値は床の世界高、障害は false、敷地の外は undefined。
import {site} from './hall-c06-kit.js'
import {fence} from './ext-d-wallet-front.js'
export const deckLevel=.54,turfLevel=.02,riser=.135,tread=.30
const {F,A,B,R}=site
const body=.17
// 正面の階段の上端。来場者の写真3枚の立ち位置から、テントの柱の筋より手前へ約0.55m出る。
export const front={u:[2.29,4.88],edge:-.55},back={u:[-2.44,2.10],edge:10}
// 撮影室の扉と、ラウンジ西面の引き違い戸の開いた側。
export const studioDoor=[2.72,3.66],loungeDoor=[.62,1.40]
// 西の手すり。前庭側の北西角から、奥の小部屋の西壁へ一直線に延びる（F 座標の u）。
export const west=v=>-5.1-.0138*(v-10),westEnd=44.3
// テラス南端の飲み物の小部屋（R 座標）。door は開いた戸の範囲、inner は来場者側の内法。
export const rest={u:[-4.93,4.42],v:[21.10,24.80],door:[-2.86,-2.11],inner:[-4.81,.50,21.22,24.68]}
const toF=(u,v)=>{const p=R.at(u,0,v);return F.inside(p[0],p[2])}
// 細い柵。[u0,v0,u1,v1]（F 座標）
export const rails=[
  [2.23,-1.47,2.23,10.02],[4.94,-1.47,4.94,-.55],[4.94,-.55,5.6,-.55],
  [-5.1,10,-2.5,10],[-5.1,10,west(westEnd),westEnd],[-2.5,9.05,-2.5,10],[2.13,9.05,2.13,10],
  [8.98,20.4,8.12,23.4],[8.12,23.4,4.86,43.12],
  // テントの南東の柱と小部屋の角を結ぶ鎖。
  [...toF(4.95,20),...toF(4.42,21.1)]
]
function near(u,v,[a,b,c,d],r){
  const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)))
  return Math.hypot(u-a-x*t,v-b-y*t)<r
}
export function ground(blocks){
  const inBlock=(x,z)=>blocks.some(([f,a,b,c,d])=>{const [u,v]=f.inside(x,z);return u>a-body&&u<b+body&&v>c-body&&v<d+body})
  return (x,z,eye)=>{
    const [u,v]=F.inside(x,z)
    // 正面と西の白い柵は人工芝の外にある。
    if(eye<4.6&&[fence.west,fence.front].some(e=>near(u,v,e,.2)))return false
    if(u< -5.95||u>11.3||v< -5.2||v>48.8||eye>4.6)return undefined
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
    // 飲み物の小部屋。一般の入口は西の戸の開いた側だけ。東の戸と間仕切りの奥は開けない。
    const [r,s]=R.inside(x,z)
    if(r>rest.u[0]-body&&r<rest.u[1]+body&&s>rest.v[0]-body&&s<rest.v[1]+body){
      const [a,b,c,d]=rest.inner
      if(s<c+body)return r>rest.door[0]+body&&r<rest.door[1]-body?deckLevel:false
      if(r<a+body||r>b-body||s>d-body)return false
      return inBlock(x,z)?false:deckLevel
    }
    // 東の斜めの縁は北東の角まで。その先はテントの柱筋（R 座標）が縁になる。
    let height
    const onDeck=v>=back.edge?u>west(v)&&(v<20.6?u<1.6||v<10.95&&u<5.6:(v>23.4||u<8.98-(v-20.6)*.31)&&s<rest.v[0]&&r<5.0):v>=front.edge&&u>=2.23&&u<5.6
    if(onDeck)height=deckLevel
    else if(u>=front.u[0]-.06&&u<=front.u[1]+.06&&v<front.edge&&v>front.edge-3*tread)height=deckLevel-riser*Math.ceil((front.edge-v)/tread)
    else if(u>=back.u[0]-.06&&u<=back.u[1]+.06&&v<back.edge&&v>back.edge-3*tread)height=deckLevel-riser*Math.ceil((back.edge-v)/tread)
    else if(v> -4.8&&(v<front.edge?u<4.94:u<2.23&&v<back.edge)&&u> -5.25)height=turfLevel
    // 柵は床の外側の縁でも通さない。
    if(rails.some(e=>near(u,v,e,.2)))return false
    if(height===undefined)return undefined
    return inBlock(x,z)?false:height
  }
}
