// 月化粧とうなぎパイ（公式地図70）。マレーシア館とコモンズAの間の天幕で、位置・段の高さ・歩ける範囲だけを持つ。
// a は広場から見て右、b は奥、どちらも左前柱の芯から m。2025年6月19日配信の夜の全景と、6月1日・6月30日掲載の現地写真に合わせた。
import {toLocal,toWorld,COS,SIN} from './hall-p02-plan.js'
export const U0=-15.2,V0=34.4
export const toTent=(x,z)=>{const [u,v]=toLocal(x,z);return [u-U0,V0-v]}
export const toField=(a,b)=>toWorld(U0+a,V0-b)
// 描画用。会場座標 = 原点 + a*(X,Z) + b*(Z,-X)
export const SITE=[...toField(0,0),COS,SIN]
export const TENT={W:11.82,D:16.76,H:3.29,eave:4.37,ridge:5.27,out:.16}
export const middle=toField(6,9)

// ---- 段と台。車の床や裏には上がれない ----
export const DECK={a0:1.79,a1:2.75,foot:2.44,b0:3.28,b1:6.42,end:7.26,h:.78}
export const STEP={stool:[8.29,8.61,3.82,4.62,.16],low:[8.66,8.97,3.16,6.34,.33],top:[8.97,9.6,3.17,6.25,.55]}
export const CAR={
 yellow:{a:1.79,b0:2.53,b1:6.64},
 bus:{a0:9.8,a1:11.95,b0:1.15,b1:6.6},
 // face=客側の面。x0,x1 は荷台の後端から車首まで
 south:{a:10.4,rear:10.28,nose:6.88},north:{a:10.4,rear:11.7,nose:15.1},back:{b:17.15,rear:7.05,nose:10.45}
}
export const ROWS=[.82,2.94,5.09,7.35,9.55].map(b=>({a0:4.35,a1:6.85,b0:b,b1:b+.75}))
export const SIDE={a:8.27,b:7.95,turn:-.712}
export const HIGH=[[8.87,12.9],[8.78,10.35]]
export const DOME={a:2.14,b:14.82,h:.61,r:2.2,floor:2.1,out:[.7508,-.6605],half:.49,front:[[1.11,13.98],[2.92,16.52]]}
export const GACHA={a:1.1,b:11.4,r:.68}
export const FENCE=19.8

// ---- 歩ける範囲 ----
const body=.19
// [a0,a1,b0,b1]
const solid=[
 // 左の機器側と、つきろーくん号の車体
 [-3.2,.13,.3,FENCE+.2],[-.4,1.79,.95,6.74],[1.75,1.95,.86,.96],
 // うなくん号の車体と段の下、春華堂の棚
 [9.6,12,1,6.7],[11.9,12.15,.95,1.05],[8.52,9.8,1.35,2.5],[2.7,2.8,2.46,7.24],[1.85,1.95,6.6,7.1],
 // 和栗の車2台と間の板、竹側の通路
 [10.4,15.4,6.6,15.2],[11.96,15.4,6.2,FENCE+.2],[9.6,10.5,6.42,6.88],
 // 奥の和栗の車、手前の布の卓と間の作業場所、裏の柵
 [6.9,12.1,16.95,FENCE+.2],[6.95,8.75,15.98,17],[-3.2,15.4,FENCE-.12,FENCE+.12],
 // 右奥の2台の注文台。車体から20cm出る
 [10.24,10.5,7.05,14.9],[10.2,10.5,8.25,10.1],[10.2,10.5,11.88,13.72],
 // 右外の進入禁止の札
 [12.49,12.95,.44,.8],
 // 天幕の柱と、正面の両柱の外につく雨どい
 [11.69,12.21,-.2,.13],[-.39,.13,-.2,.13],[-.13,.13,16.63,16.89],[11.69,11.95,16.63,16.89],
 ...ROWS.map(r=>[r.a0-.02,r.a1+.02,r.b0-.34,r.b1+.34])
]
// 中心 a,b と半幅 w,d、向き turn（a軸から反時計回り）
const turned=[
 [SIDE.a,SIDE.b,.64,.72,SIDE.turn],[...HIGH[0],.36,.36,0],[...HIGH[1],.36,.36,0],[8.65,11.74,.27,.25,-.7],
 // 正面左の受付台、立て看板2枚
 [-.1,.85,.7,.24,-.206],[1.97,1.4,.29,.25,.13],[2.44,1.59,.29,.25,.5],
 // 正面右の黒い看板4枚、ステンレスの箱、うなくん像
 [8.86,-.24,1.3,.26,-.74],[8.5,.96,.6,.21,-.53],[11.42,-.96,.13,.29,.38],[11.14,-.26,.4,.54,.38],[11.72,-.78,.27,.05,.05],
 // ドームの開いた戸
 [4.38,13.55,.48,.06,-.722],
 // ガチャの看板
 [1.1,10.26,.33,.29,0]
]
const round=[[1.28,-.13,.46],[2.08,-.1,.32],[11.4,-.72,.16],[GACHA.a,GACHA.b,GACHA.r],[3.0,2.42,.06],[-.25,.12,.18]]
const near=(v,l,r)=>Math.max(l-v,0,v-r)
function dome(a,b){
 const x=a-DOME.a,y=b-DOME.b,r=Math.hypot(x,y)
 if(r>DOME.r+body)return
 const [p,q]=DOME.out,out=x*p+y*q,side=x*q-y*p
 if(Math.abs(side)<DOME.half-body-.03&&out>1.3)return true
 if(r>DOME.floor-body-.2||out>1.3)return false
 // 会計台の手前だけ。台の裏と空調機の側は店の人の場所
 const [[l,f],[m,k]]=DOME.front,u=m-l,v=k-f,n=Math.hypot(u,v)
 return ((a-l)*v-(b-f)*u)/n>body+.05
}
// true=台や店の中を通れる、false=通れない、undefined=ふつうの地面
function way(a,b){
 if(a< -3.2||a>15.4||b< -1.9||b>FENCE+.2)return
 if(a>DECK.a0&&a<DECK.a1&&b>DECK.foot&&b<DECK.end)return a>DECK.a0+body+.13&&a<DECK.a1-body
 const s=STEP
 if(a>s.stool[0]-.2&&a<=s.top[1]&&b>s.low[2]-body&&b<s.low[3]+body){
  const mid=b>s.stool[2]+.12&&b<s.stool[3]-.12
  if(a<s.low[0]+.06)return mid?a>=s.stool[0]?true:undefined:a<s.stool[0]?undefined:a<s.low[0]-body&&(b<s.stool[2]-body||b>s.stool[3]+body)?undefined:false
  if(b<s.low[2]+body+.03||b>s.low[3]-body-.03)return false
  if(a>s.top[1]-body)return false
  return !(a>8.8&&b>5.02)
 }
 const d=dome(a,b)
 if(d!==undefined)return d
 for(const [l,r,f,k] of solid){const x=near(a,l,r),y=near(b,f,k);if(x*x+y*y<body*body)return false}
 for(const [u,v,w,h,t] of turned){
  const c=Math.cos(t),e=Math.sin(t),x=a-u,y=b-v,p=Math.max(Math.abs(x*c+y*e)-w,0),q=Math.max(Math.abs(y*c-x*e)-h,0)
  if(p*p+q*q<body*body)return false
 }
 for(const [u,v,r] of round)if((a-u)**2+(b-v)**2<(r+body)**2)return false
}
function height(a,b){
 if(a>DECK.a0&&a<DECK.a1&&b>DECK.foot&&b<DECK.end){
  const up=Math.min(1,(b-DECK.foot)/(DECK.b0-DECK.foot),(DECK.end-b)/(DECK.end-DECK.b1))
  return DECK.h*up
 }
 for(const [l,r,f,k,h] of [STEP.top,STEP.low,STEP.stool])if(a>=l&&a<r&&b>f&&b<k)return h
 if(a>=STEP.stool[1]&&a<STEP.low[0]&&b>STEP.stool[2]&&b<STEP.stool[3])return STEP.stool[4]
}
const close=(x,z)=>{const p=x-middle[0],q=z-middle[1];return p*p+q*q<225}
export function sweetsWay(x,z){if(close(x,z))return way(...toTent(x,z))}
export function sweetsHeight(x,z){if(close(x,z))return height(...toTent(x,z))}
export {way as tentWay,height as tentHeight}
// 案内用。広場から入り、3つの業態と物販を回り、席を通って広場へ戻る
export const ROUTE={
 enter:[[5.4,-3.2],[5.4,-.6],[3.5,.15]],
 yellow:[[3.5,.15],[3.45,1.9],[2.95,2.06],[2.77,2.18],[2.45,2.26],[2.4,2.5],[2.4,3.3],[2.4,4.6],[2.4,6.4],[2.4,7.5],[3.5,7.75]],
 gacha:[[3.5,7.75],[3.4,9.6],[2.3,11.4]],
 dome:[[2.3,11.4],[4.05,12.1],[4.16,13.04],[3.4,13.71],[2.75,14.28]],
 chestnut:[[2.75,14.28],[3.4,13.71],[4.16,13.04],[5.2,12.4],[7.6,13.6],[7.7,15.3],[7.7,13.6],[9.75,13.7],[9.75,11.6],[9.75,8.7]],
 eel:[[9.75,8.7],[9.3,7.1],[9.15,6.76],[7.6,6.56],[7.6,4.22],[8.2,4.22],[8.75,4.22],[9.2,4.22],[9.2,3.5]],
 leave:[[9.2,3.5],[9.2,4.22],[8.75,4.22],[8.2,4.22],[7.5,4.22],[7.4,2.25],[4.6,2.25],[7.4,2.25],[7.2,.0],[6.6,-3.2]]
}
