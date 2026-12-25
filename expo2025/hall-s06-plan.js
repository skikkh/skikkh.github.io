// S06 バルト館の平面。描画と通行判定で同じ寸法を使う。
// X: 館の中心線から来場者の右へ。D: 標本の立方体の正面から奥へ。単位m。
// 基準は既設b38の扉2枚の中央(a=54.32)と、設計者写真6枚の逆投影、公式VRの360度静止画12地点の測量。割付けは0.45m角。
export const tile=.45
const origin=[-167.85186,-89.5786],n=[.2846072,-.9586442],center=54.32,front=5.35
export const world=(x,d)=>{
 const a=x+center,b=d+front
 return [origin[0]+n[1]*a-n[0]*b,origin[1]-n[0]*a-n[1]*b]
}
export const local=(x,z)=>{
 const p=x-origin[0],q=z-origin[1]
 return [n[1]*p-n[0]*q-center,-(n[0]*p+n[1]*q)-front]
}
// 立体の向き。[X, D] 方向の世界成分。
export const axisX=[n[1],-n[0]],axisD=[-n[0],-n[1]]
export const level=.02
// 外形15目・内側13目の立方体。高さ8段。左(西)の壁に高さ5段・幅3目の開口。
export const cube={half:3.375,depth:6.75,inner:2.925,high:3.6,door:[2.7,4.05],lintel:2.25}
// 天井は4.5m。4枚の写真で目地と照明溝が同じ位置に解ける高さ。
// 奥の壁は、公式VRの69秒で床際の33点を円に当てると中心D9.26・半径5.94m（残差6mm）。側壁とは join で接する。
export const room={half:5.85,front:-3.2,arc:9.26,radius:5.945,high:4.5,shell:5.3,bright:4.75}
export const sweep=Math.asin(room.half/room.radius),join=room.arc+room.radius*Math.cos(sweep)
// 天井板の割付け。板の間は幅4cmの、奥の見える隙間。列は中央と照明溝の外側の線、行は1.755m間隔。
export const canopy={half:5.22,front:-2.69,arc:9.56,slot:[2.42,2.63],middle:3.37,gap:.04,seams:[-.93,.745,2.5,4.22,5.995,7.74,9.49,11.24,12.97]}
// 既設の開口。左が出口、右が入口。奥の面は扉の位置。
export const doors=[[-2.63,-.11],[.07,2.6]]
export const sill=-3.325,street=-5.35
// 扉の上端と、その上の暗い壁の下端。
export const head=2.93,ledge=3.38
export const pilasters=[[.05,1.05],[2.78,3.785],[5.5,6.5]],relief=.105
export const counter={half:2.925,front:-1.485,back:-1.035,high:.9}
// 白い段状の座席 [X左,X右,D手前,D奥,上端]。公式VRの69秒で角を解くと、すべて0.45mの格子に乗る。
// 竣工写真で部屋に散らしてあった一人掛けの箱は、公開後の公式VRでは段の前へ寄せられている。
export const steps=[
 [2.475,3.375,6.75,7.2,.45],[2.025,2.475,7.65,8.1,.45],[1.575,2.025,7.65,8.55,.45],[-.225,1.125,7.65,8.55,.45],[-.675,-.225,7.65,8.1,.45],
 [-2.025,-.675,7.65,8.55,.45],[-2.475,-2.025,7.65,8.1,.45],[-2.925,-2.475,6.75,7.65,.45],[-2.475,2.475,6.75,7.65,.9],[-.675,1.125,6.75,7.2,1.35]
]
// 右の通路の東壁際に立つ黒い角柱 [X左,X右,D手前,D奥]。公式VRの59・62・79秒の三方向から解いた。
export const post=[5.2,5.35,7.335,7.485]
// 中室の壁から張り出す木の箱の出
export const niche=.26
export const glass={radius:5.925,spread:47.6*Math.PI/180,panes:7,low:.035,high:3.55}
const between=(v,a,b)=>v>=a&&v<=b
const hit=(x,d,[l,r,f,b],m)=>x>l-m&&x<r+m&&d>f-m&&d<b+m
export function floor(X,Z){
 const u=X+219.925,v=Z+105.038
 if(u*u+v*v>31*31)return
 const [x,d]=local(X,Z)
 // 扉の前から扉まで。両開き戸は通路側へ90度開いた厚みを除く。
 if(d<room.front){
  if(d<street-1.2||!between(x,-2.8,2.8))return
  for(const [l,r]of doors)if(between(x,l+.33,r-.33))return level
  return d>street?false:undefined
 }
 if(Math.abs(x)>6.1||d>20.6)return
 const wall=.24,person=.2
 if(d<room.front+wall){
  return doors.some(([l,r])=>between(x,l+.33,r-.33))?level:false
 }
 if(d<join){if(Math.abs(x)>room.half-relief-wall)return false}
 else if(Math.hypot(x,d-room.arc)>glass.radius-wall)return false
 // 受付台と標本棚の間は係員側。来場者は台の左右から通路へ回る。
 if(hit(x,d,[-counter.half,counter.half,counter.front,.01],person))return false
 const c=cube
 if(between(x,-c.half-.17-person,c.half+.17+person)&&between(d,-.17-person,c.depth+person)){
  const passage=between(d,c.door[0]+person,c.door[1]-person)&&x<-c.inner+person
  const inside=Math.abs(x)<c.inner-person&&between(d,.45+person,c.depth-.45-person)
  if(!passage&&!inside)return false
  if(inside&&x<-c.inner+.08+person&&between(d,1.35,c.door[0]))return false
  // 映像の枠は壁から12cm出る
  if(inside&&d<.45+.12+person&&Math.abs(x)<1.14+person)return false
  // 壁から張り出す木製展示の箱
  if(inside&&(x>c.inner-niche-person||x<-c.inner+niche+person&&d>4.5-person&&d<5.85+person))return false
  if(inside&&d>c.depth-.45-niche-person&&Math.abs(x)<.675+person)return false
  return level
 }
 if(hit(x,d,post,person))return false
 for(const s of steps)if(hit(x,d,s,person))return false
 return level
}
// 屋外から入り、右の通路、絆の壁、左の通路、中室を見て屋外へ戻る。
export const route=[
 [1.33,-7.4],[1.33,-3.9],[1.33,-2.35],[3.3,-2.3],[4.55,-.6],[4.55,6.9],[4.4,10.2],[2.6,12.9],[0,14.2],[-2.2,13.3],
 [-4.1,12.2],[-4.6,10.2],[-4.55,6.9],[-4.55,3.38],[-2.3,3.38],[0,3.4],[.4,2.2],[0,3.4],[-2.3,3.38],[-4.55,3.38],[-4.55,-.6],[-3.4,-2.3],[-1.37,-2.35],[-1.37,-3.9],[-1.37,-7.4]
]
