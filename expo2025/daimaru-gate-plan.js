// 東ゲート店（大丸松坂屋百貨店、建物46-12の南棟）の平面と通行域。three を読み込まず、検査からも直接使う。
// 局所座標は一般施設215と共通。u=正面に向かって右、v=広場側、y=高さ。
// 外形はLOD3の壁面、柱間2.4mは公式の正面写真と公式VR East-063の逆算、奥行きは公表面積559.71㎡から求めた。
export const O=[581.536,-41.62],A=[-.6340814,.7732663]
export const world=(u,y,v)=>[O[0]+A[0]*u-A[1]*v,y,O[1]+A[1]*u+A[0]*v]
export const local=(x,z)=>{const a=x-O[0],b=z-O[1];return [A[0]*a+A[1]*b,A[0]*b-A[1]*a]}
export const F=.02
export const L=7.18,R=26.386,front=14.737,back=-14.4,rear=-17.78,bay=2.4
// 屋根の裏面。左が高い片流れ。
export const roofAt=u=>6.62-.0496*(u-7.43)
// 売場とバックヤードの仕切り（波板）。正面の全面ガラスが終わる柱通りに合わせた。
export const partition=21.42
// 自動扉の開口。正面は u、出口は v の範囲。
export const entry=[14.5,16.62],leave=[-13.86,-11.96]
// 側面の閉じた扉の組。
export const shut=[5.14,9.94]
// 提灯壁の5組の中心と、会計台5台の中心は同じ通り。
export const tills=[0,1,2,3,4].map(i=>9.5+2.4*i)
export const lanternWall=-11.6,counter=[-9.95,-9.12]
// 職員側を囲む線。左は六曲屏風（奥の壁へ直角、端と壁の間1.3mが通り道）、右は木の低い仕切り。
// 屏風の向きと長さは来場者写真の消失方向と、提灯・銀の面との前後関係から求めた。
export const fold={u:8.36,v0:-13.06,v1:-9.62},side=20.16,low=-12.14
// 床に接する什器。[名前,u0,u1,v0,v1]
export const stands=[
 ['力士の台',14.3,16.8,9.1,11.35],
 ['ギャラリー01 展示台',9.25,10.25,10.95,11.95],
 ['ギャラリー01 奥の棚',7.62,8.2,12.0,13.3],
 ['ギャラリー01 前の箪笥',8.35,9.7,13.6,14.14],
 ['ギャラリー01 右の箪笥',8.1,10.2,9.72,10.22],
 ['衣料の棚 正面左',10.55,12.35,13.55,14.3],
 ['衣料の棚 正面右',18.35,20.9,13.45,14.3],
 ['大櫓 ようこそ',11.25,13.05,6.2,7.95],
 ['ぬいぐるみの低い棚',11.75,13.15,3.95,5.15],
 ['ぬいぐるみの塔',9.55,12.0,.2,2.65],
 ['五葉松の台',13.55,15.25,1.35,3.05],
 ['松の前の棚',13.7,15.6,4.35,5.55],
 ['大櫓 紺の法被',16.35,18.05,1.55,3.75],
 ['大櫓 赤い法被',17.75,19.25,7.0,9.0],
 ['菓子の島',8.75,10.65,-4.9,-2.6],
 ['菓子の低い台',12.05,13.95,-3.35,-2.05],
 ['雑貨の棚',15.35,17.15,-3.7,-1.9],
 ['側面の棚 前',7.5,8.0,5.5,9.35],
 ['側面の棚 奥',7.5,8.0,-7.9,-2.5],
 ['右壁の衣料',20.85,21.42,5.6,12.4],
 ['右壁の机',20.75,21.42,3.4,4.95],
 ['ギャラリー02 木箱の台',19.4,20.35,-1.2,.35],
 ['右壁の菓子棚',20.9,21.42,-7.6,-3.4]
]
// 店内を区切る線。[u0,v0,u1,v1,半分の厚み]
export const lines=[
 [L+.1,front,entry[0],front,.12],[entry[1],front,partition,front,.12],
 [L+.1,front,L+.1,leave[1],.12],[L+.1,leave[0],L+.1,back,.12],
 [partition,front,partition,back,.1],[L,back,partition,back,.12],
 // 会計台の列。左端は木の低い仕切りで閉じ、右端を通って裏へ回る。
 [L+.1,-9.54,side-.36,-9.54,.42],[side,-9.12,side,low,.1],
 // 裏通路の屏風と低い仕切り。
 [fold.u,low,side,low,.14],[fold.u,fold.v0,fold.u,fold.v1,.13]
]
const pad=.21
function near(u,v,[a,b,c,d,w]){
 const x=c-a,z=d-b,l=x*x+z*z,t=l?Math.max(0,Math.min(1,((u-a)*x+(v-b)*z)/l)):0
 return Math.hypot(u-a-t*x,v-b-t*z)<w+pad
}
// 戸口の内外。入口は広場から、出口は隣棟との間の通路へつながる。
// d は屋外向き（正面は v、側面は -u）。既存のレール上端から通行域の外端で地盤に戻す。
// 測量ではこの高低差を読めないため、勾配は接続用の補間。横から歩ける位置では両端も地盤に合わせる。
const railTop=F+.006
function apron([a,b],start,edge,end){
 const mid=railTop*(end-edge)/(end-start)
 function height(x,d){
  if(d<=start)return railTop
  const slope=railTop*(end-d)/(end-start)
  const margin=Math.max(0,Math.min(x-a,b-x)-pad)
  return Math.min(slope,mid*margin/pad+railTop*Math.max(0,(edge-d)/(edge-start)))
 }
 return {a,b,pad,start,edge,end,height}
}
export const forecourt=apron(entry,front+.19,front+.52,16.4)
export const sideCourt=apron(leave,-(L-.22),-(L-.32),-5.4)
const inside=(u,v)=>u>L&&u<partition&&v>back&&v<front
const porch=(u,v)=>u>entry[0]+pad&&u<entry[1]-pad&&v>=front-.4&&v<forecourt.end
const gate=(u,v)=>v>leave[0]+pad&&v<leave[1]-pad&&u<=L+.5&&-u<sideCourt.end
export function floorAt(u,v){
 if(porch(u,v))return v<front+.13?F:forecourt.height(u,v)
 if(gate(u,v)){
  if(u>=L)return F
  if(u>L-.16)return F+(railTop-F)*(L-u)/.16
  return sideCourt.height(v,-u)
 }
 // 会計台と裏通路に挟まれた職員側。
 if(u>fold.u&&u<side&&v>low&&v<-9.54)return false
 // 閉じたガラスとバックヤードは外からも内からも通さない。
 if(u>L-.32&&u<R+.25&&v>rear&&v<front+.52){
  if(!inside(u,v))return false
  for(const q of lines)if(near(u,v,q))return false
  for(const [,a,b,c,d]of stands)if(u>a-pad&&u<b+pad&&v>c-pad&&v<d+pad)return false
  return F
 }
}
export const floor=(x,z,eye=1.69)=>{
 if(eye>4.2||x<552||x>602||z<-62||z>-2)return
 const [u,v]=local(x,z)
 return floorAt(u,v)
}
// 入口から売場を一巡し、会計の右端から裏通路を抜けて出口へ出る順路。
export const route=[
 [15.56,22],[15.56,16.2],[15.56,12.6],[13.4,12.5],[12.2,11.6],[12.2,9.0],[13.65,8.6],[13.65,6.0],[13.45,5.75],[11.2,5.75],[8.9,4.2],[8.9,-1.2],[11.35,-1.2],
 [11.35,-5.9],[14.6,-5.9],[14.6,-1.1],[16.0,-1.1],[16.0,5.9],[19.7,5.9],[18.7,4.6],[18.7,-6.4],[20.8,-8.4],[20.8,-13.2],[9.3,-13.2],[8.7,-13.75],[7.8,-13.75],[7.8,-12.91],[6.2,-12.91],[4.2,-12.91],[4.2,16.6],[8.2,17.4]
]
export const stops=[
 {title:'入口外　大暖簾と提灯の窓',u:15.56,v:22,t:[15.1,3.1,14.7],fov:62,ground:0},
 {title:'入口内　力士とぬいぐるみの山',u:15.56,v:13.45,t:[15.56,1.55,9.8],fov:72},
 {title:'ギャラリー01　博多人形と箪笥',u:12.65,v:12.2,t:[8.4,1.35,11.5],fov:68},
 {title:'風神・雷神のねぶたと五葉松',u:13.65,v:6.9,t:[15.3,3.2,2.0],fov:74},
 {title:'大櫓と提灯に囲まれた売場',u:16.35,v:7.3,t:[11.6,1.95,.6],fov:70},
 {title:'右壁　ギャラリー02と波板',u:18.7,v:-.55,t:[21.4,1.8,-.55],fov:80},
 {title:'会計　提灯の壁と営業中の輪',u:14.6,v:-4.95,t:[14.2,2.75,-11.6],fov:78},
 {title:'会計の右端　ありがとうの壁',u:19.3,v:-7.9,t:[21.4,2.35,-10.9],fov:72},
 {title:'レジ裏の通路　能面と別れの言葉',u:13.9,v:-13.15,t:[9.4,1.62,-14.0],fov:66},
 {title:'出口の手前　六曲の屏風',u:7.66,v:-10.22,t:[9.0,1.28,-14.0],fov:82},
 {title:'出口　奥の暖簾を抜けた通路',u:4.6,v:-10.2,t:[7.1,1.75,-13],fov:66,ground:0}
]
