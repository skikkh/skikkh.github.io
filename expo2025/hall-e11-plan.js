// E11 EXPOホール「シャインハット」　館内の平面・断面と歩行。造形側と同じ数値を共有する。
// 局所座標は建物の中心を原点に u(舞台の方向), y(床からの高さ), v(舞台に向かって右＝南)。床は会場の0m。
// 平面と断面は大阪府公表の催事資料（2023年時点の案）を採寸。三つの入口・翼壁の取付角が既設外装の実測と
// 0.2度以内で合うことを確かめ、壁の折れ・丸い穴・手すり・卓・舞台は会期の写真の撮影位置を逆算して直した。
export const {PI,sin,cos,hypot,abs,min,max,sqrt,floor,atan2}=Math
export const rad=PI/180
const turn=16.6*rad,C=cos(turn),S=sin(turn)
export const O=[380.78,161.35]
export const place=(u,y,v)=>[O[0]+C*u-S*v,y,O[1]+S*u+C*v]
export const local=(x,z)=>[C*(x-O[0])+S*(z-O[1]),C*(z-O[1])-S*(x-O[0])]
// 角度は入口側の軸を0度、南まわりを正とする。at は建物の中心、row は舞台の中心からの極座標。
export const at=(r,t)=>[-r*cos(t*rad),r*sin(t*rad)]
export const stage={u:9.74,r:9.1,h:.9}
export const row=(r,t)=>[stage.u-r*cos(t*rad),r*sin(t*rad)]
export function between(list,k){
 if(k<=list[0][0])return list[0][1]
 for(let i=1;i<list.length;i++)if(k<=list[i][0]){const [a,b]=list[i-1],[c,d]=list[i];return b+(d-b)*(k-a)/(c-a)}
 return list.at(-1)[1]
}
// 内張り。高さ3mまでは外壁と平行、そこで折れて頭上へ倒れ込む（03_003・03_005・07_008）。
const skin=[[0,30.5],[3,29.55],[4.5,28.5],[6.6,27.2],[9.1,26.32],[12,25.5],[14,25.09],[16.5,24.74],[17.32,24.7]]
export const lining=h=>between(skin,h)
export const shell=h=>31.493-.319*h
export const rim=24.7,ceiling=r=>14.9+2.42*(r/rim)**2
// 客席。列の間隔0.9m、下段10列・上段7列。蹴上げは下段0.304m、上段0.302m、最上段だけ0.61m。
export const first=14.54,second=24.25,pitch=.9,deck=3.04,top=5.46
export const lower=Array.from({length:10},(_,i)=>[first+pitch*i,.304*(i+1)])
export const upper=Array.from({length:7},(_,i)=>[second+pitch*i,i<6?deck+.302*(i+1):top])
export const treads=[...lower,...upper]
export function tread(r){let h=0;for(const [R,y] of treads)if(r>=R)h=y;return h}
export const outline=27
// 客席の外形。側面は83度の線、後ろは半径27mの円弧で、その間は平面図の曲線をたどる。
const end=[[70.1,28.75],[74.4,27.3],[77.1,25.85],[79.85,24.07],[81.8,22.2],[82.7,20],[83,17.5]]
export const side=83
export function reach(t){
 t=abs(t);if(t>side)return 0
 const s=stage.u*sin(t*rad),r=stage.u*cos(t*rad)+sqrt(outline**2-s*s)
 return t<70.1?r:min(r,between(end,t))
}
// reach の逆。半径 q の段が届く角度。
export function amax(q){
 if(q<=17.5)return side
 if(q>28.75)return Math.acos(min(1,(stage.u**2+q*q-outline**2)/(2*stage.u*q)))/rad
 return between(end.map(([t,r])=>[r,t]).reverse(),q)
}
// 通路の中心角と半幅。両端の通路は外形に沿う。
export const aisles=[-51.4,-30.6,-10.4,10.4,30.6,51.4],half=.6
export const endAisle=1.17
// 段を半分に割った踏面。最上段だけ4つに割る。
const halves=[]
for(let i=0;i<treads.length;i++){
 const [R,h]=treads[i],b=i?treads[i-1][1]:0,n=i===16?4:2
 for(let k=1;k<n;k++)halves.push([n===2?R-.45:R-.235*(n-k),b+(h-b)*k/n])
 halves.push([R,h])
}
export const steps=halves
export function aisleHeight(r){let h=0;for(const [R,y] of steps)if(r>=R)h=y;return h}
// 回廊の内側の壁と、二階へ上がる左右の階段。二階平面の踏面線の範囲を39段に割った。
export const inner=27.05,porch=[12,15.6]
export const stair={r:24.9,R:26.8,from:15.8,run:.305,flight:19,rest:1.4,rise:top/39,hole:22.8}
const arc=1/((stair.r+stair.R)/2*rad)
export const landing=[stair.from+stair.flight*stair.run*arc,stair.from+(stair.flight*stair.run+stair.rest)*arc]
stair.to=landing[1]+18*stair.run*arc
export function stairHeight(t){
 t=abs(t);if(t<stair.from)return 0
 if(t<landing[0])return stair.rise*(floor((t-stair.from)/(stair.run*arc))+1)
 if(t<landing[1])return stair.rise*20
 return min(top,stair.rise*(floor((t-landing[1])/(stair.run*arc))+21))
}
// 操作室と調整卓。
export const booth={u:-20.8,v:8.2,back:-26.6},desk={r:29.72,a:-29.2,b:-13.6,h:1}
// 入口。t は戸口から奥へ進む角度。戸の列は0度と4.6度、壁の開口は9〜27度。
export const gates=[
 {key:'B',t:9,way:1,start:36.96,stops:[.012,.622,1.559,1.767,2.561,3.608,3.812,4.599,5.315],fin:[366.4873,154.6897,22.7315],head:3,at:[344.15,156.44,.1323,-1]},
 {key:'C',t:-44.7,way:-1,start:37.31,stops:[.376,.973,1.908,2.118,2.918,3.958,4.165,4.952,5.662],fin:[369.3676,150.6033,22.8911],head:2.86,at:[362.892,128.612,1.07365,1]},
 {key:'A',t:44.85,way:1,start:36.88,stops:[.002,.594,1.497,1.721,2.506,3.556,3.761,4.55,5.264],fin:[365.37858,164.21076,22.878435],head:2.86,at:[348.285,178.788,-.4887,-1]}
]
export const second_door=4.6,mouth=[9,27]
// 二列目の戸。中央の組を開ける。[内端, 外端] は建物の中心からの半径。
export const innerPair=()=>[33.02,34.66]
export const outerPair=g=>[g.start-g.stops[5],g.start-g.stops[3]]
export const finGap=(g,x,z)=>g.fin[2]-.405-hypot(x-g.fin[0],z-g.fin[1])
// 舞台側の壁の口。136度は灰色の扉で閉じた搬入側の口、116度は青緑の灯りの戸口（03_001・04_002）。どちらも閉鎖。
export const ports=[{t:136,w:2,h:2.86},{t:-136,w:2,h:2.86},{t:116,w:2.2,h:2.2,teal:1},{t:-116,w:2.2,h:2.2,teal:1}]
export const finRadius=(g,d)=>{let a=31,b=42;for(let i=0;i<40;i++){const r=(a+b)/2,[u,v]=at(r,g.t+g.way*d),[x,,z]=place(u,0,v);finGap(g,x,z)>0?a=r:b=r}return a}
// 舞台まわりの固定した置物。会期中の2025年7月17日掲載の写真（03_001）に合わせた一状態。
export const flats=[
 [[12.6,16.9],[15.2,17.9]],[[15.2,17.9],[16.9,15.4]],[[16.9,15.4],[19.3,16.2]],[[19.3,16.2],[21,13.4]],
 [[12.6,-16.9],[15.2,-17.9]],[[15.2,-17.9],[16.9,-15.4]],[[16.9,-15.4],[19.3,-16.2]],[[19.3,-16.2],[21,-13.4]]
]
// 床の椅子。平面図の3列と、車椅子のために空けた角度。
export const loose=[10.4,11.29,12.18]
export const looseBlocks=[[-79,-58],[-54,-37],[-10,10],[37,54],[58,79]]
export const looseGap=.52
export const deg=(u,v)=>atan2(v,-u)/rad
function gateFloor(x,z,r,t){
 for(const g of gates){
  let d=(t-g.t)*g.way;const across=r*sin(d*rad),along=r*cos(d*rad)
  if(d<-3||d>mouth[1]+1||r>39)continue
  // 一列目の戸。外の地面は従来の判定に任せ、戸の面から0.42mだけ受け持つ。
  if(across<-.42){
   if(across>-1.12&&along>outerPair(g)[0]-.16&&along<outerPair(g)[1]+.16&&(abs(along-outerPair(g)[0])<.24||abs(along-outerPair(g)[1])<.24))return false
   continue
  }
  const [a,b]=outerPair(g),gap=finGap(g,x,z)
  if(across<.36){if(along>g.start+.36||along<31.3)continue;return along>a+.25&&along<b-.25?0:false}
  // 翼壁の厚みより外は、従来の外の判定に任せる。
  if(gap<-.4)continue
  if(gap<.25)return false
  const s=(d-second_door)*rad,m=r*sin(s),l=r*cos(s)
  if(m>-.98&&m<-.05&&d>0){const [p,q]=innerPair(g);if(abs(l-p-.05)<.24||abs(l-q+.05)<.24)return false}
  if(abs(m)<.3){const [p,q]=innerPair(g);return l>p+.23&&l<q-.23?0:false}
  if(d<mouth[0]+.5||d>mouth[1]-.5)return r>31.74?0:false
  return 0
 }
}
function chairs(r,t){
 if(r<loose[0]-.3||r>loose[2]+.66)return false
 return looseBlocks.some(([a,b])=>{const m=.28/r/rad;return t>a-m&&t<b+m})
}
const near=(u,v,[a,b],[c,d])=>{const x=c-a,y=d-b,k=max(0,min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)));return hypot(u-a-k*x,v-b-k*y)}
// 平土間。舞台の正面と左右だけを歩ける。舞台、板の裏、楽屋口側には入れない。
function pit(u,v,r,stand){
 if(stand>2.4)return false
 const q=hypot(u-stage.u,v)
 if(q<stage.r+.28)return false
 const t=atan2(v,stage.u-u)/rad
 if(chairs(q,t))return false
 if(u>12.35&&abs(v)<17.1+.3*(u-12.35)||u>18.2)return false
 if(flats.some(([a,b])=>near(u,v,a,b)<.28))return false
 return r<29.5?0:false
}
function bowl(u,v,r,low){
 const q=hypot(u-stage.u,v),t=atan2(v,stage.u-u)/rad,a=abs(t),k=reach(t)
 let hit=false,h
 if(q<k-.24&&q<upper[6][0]){
  if(aisles.some(p=>abs(q*sin((t-p)*rad))<half-.2)&&q>first-.5)hit=true
  if(q>lower[9][0]+.68&&q<second-.22&&(amax(q)-a)*rad*q>.36)return aisles.some(p=>abs(q*sin((t-p)*rad))<half)||(amax(q)-a)*rad*q<endAisle?aisleHeight(q):deck
  const lat=(amax(q)-a)*rad*q
  if(q>first-.5&&lat>.34&&(q<17||q<reach(a+.32/q/rad)-.1)&&lat<endAisle-.18&&a>60)hit=true
  if(hit)return aisleHeight(q)
 }
 // 最上段の通路。階段の囲い、操作室、調整卓、座席を除く。
 if(!low&&q>=upper[6][0]-.02){
  const w=abs(deg(u,v)),near27=outline-.32
  if(r>near27)return false
  if(q<upper[6][0]+.2)return aisles.some(p=>abs(q*sin((t-p)*rad))<half-.2)||k-q<endAisle-.18&&k-q>.24?top:false
  if(u<booth.u+.9&&abs(v)<booth.v+1.5)return false
  if(r>stair.r-.3&&w>stair.hole-.6&&w<stair.to+.1)return onStair(r,w)?stairHeight(w):false
  if(r>stair.r-.3&&w>=stair.to+.1&&w<stair.to+.6&&(r<stair.r+.22||r>stair.R-.22))return false
  if(t>desk.a-1&&t<desk.b+1&&q<desk.r+1.5)return false
  if(a<10.4&&q<30.9)return false
  if(q<30.95&&k-q>1.2&&seatTop(t))return false
  return top
 }
 return false
}
export const seatTop=t=>t>11.8&&t<29.2||t>32&&t<50||t< -32&&t> -50
const onStair=(r,w)=>r>stair.r+.24&&r<stair.R-.24&&w>=stair.from-1&&w<=stair.to+.4
export function hallFloor(x,z,eye){
 if(x<338||x>416||z<123||z>198||eye>14)return
 const [u,v]=local(x,z),r=hypot(u,v),t=deg(u,v),w=abs(t),stand=eye-1.67
 if(r>31.12)return gateFloor(x,z,r,t)
 // 壁の開口。両脇の厚い壁から0.25m離す。
 if(r>29.5){
  for(const g of gates){const d=(t-g.t)*g.way;if(d>mouth[0]+.5&&d<mouth[1]-.5&&finGap(g,x,z)>.25)return 0}
  return false
 }
 if(stand<4.2&&w<92&&r>inner+.24)return 0
 // 階段の下の入口と、上がる途中。上の通路とは目の高さで分ける。
 if(w>porch[0]+.55&&w<porch[1]+.2&&r>stair.r+.24&&stand<3)return w<porch[1]-.5||r<stair.R-.2?0:false
 if(onStair(r,w)&&w>porch[1]&&(w>stair.hole-.6||stand<3))return stairHeight(w)
 const q=hypot(u-stage.u,v),a=abs(atan2(v,stage.u-u)/rad)
 if(a<=side&&q>=first-.5&&q<=reach(a)+.05)return bowl(u,v,r,stand<3.9)
 if(a<=side+2.2&&a>side&&q>first-.3&&q<24)return false
 // 側面の壁は半径と斜めに交わるので、角度の向きにも0.3mの余裕を取る。
 if(a>60&&a<side+2.5&&q>first-.3&&q<=reach(max(60,a-.3/q/rad))+.26)return false
 if(w<92&&r<=inner+.24&&a<=side&&q>first)return false
 return pit(u,v,r,stand)
}
