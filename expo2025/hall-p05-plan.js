// P05 ペルー館の平面。a は正面に向かって右、c は正面の外向き、y は館内の床から上。
// 原点と軸は sills.json の P04（同じ棟の入口列）と共有し、扉の面は c=-2.08。
// 間仕切りは設計・施工会社の写真の床線を、戸の高さと互いの写真で合わせた推定（誤差は調査/返却/実測と根拠.md）。
export const axis={x:160.82603,z:-79.11242,s:-.211898,k:-.9772918,floor:.075}
export const local=(X,Z)=>{const u=X-axis.x,v=Z-axis.z;return [axis.k*u-axis.s*v,axis.s*u+axis.k*v]}
export const world=(a,c)=>[axis.x+axis.k*a+axis.s*c,axis.z-axis.s*a+axis.k*c]
const rad=Math.PI/180
// 円形の映像室。角度は +a から +c（正面側）へ測る。
export const drum={a:45.3,c:-10,r:3.05,wall:3.4,out:4.25,led:[78*rad,286*rad],way:[50*rad,78*rad],relief:[-33*rad,50*rad],leave:[-74*rad,-33*rad],shell:[119*rad,257*rad]}
export const polar=(r,t)=>[drum.a+r*Math.cos(t),drum.c+r*Math.sin(t)]
// 観覧者から見て左端→右端。U×上=手前になる向きで統一する。
export const walls={
 welcome:[[41.75,-4.25],[46.1,-6.65]],
 gateway:[[47.35,-7.6],[48.3,-6.75]],
 mural:[[48.3,-6.75],[48.3,-2.2]],
 inner:[[48.3,-2.2],[45.95,-2.2]],
 back:[[38.75,-18.55],[44.5,-18.55]],
 history:[[44.5,-17.9],[48.45,-17.9]],
 future:[[48.45,-17.9],[48.45,-12.1]],
 wishes:[[46.25,-13.1],[44.35,-13.35]],
 craft:[[38.75,-6.25],[38.75,-13.2]],
 flavour:[[38.75,-13.2],[38.75,-18.55]],
 journey:[[43.2,-6.25],[38.75,-6.25]],
 gold:[[38.75,-2.25],[38.75,-6.1]],
 lord:[[41.1,-2.25],[38.75,-2.25]],
 sacred:[[43.1,-5.17],[41.68,-4.39]]
}
export const gate={left:39.4,right:41.7,top:2.9}
export const exitWall=[[41.1,-2.2],[41.68,-4.3]],exitGap=[.12,.84]
export const partition=[[42.2,-4.15],[43.35,-3]]
export const doors=[[41.2,43.34],[43.72,45.86]]
export const kitchen={a0:38.75,a1:42.5,front:-15.95,rear:-16.75,h:1.1}
export const desk=[45.42,-13.9,.58,.36,.96]
// 通れない線。[a0,c0,a1,c1,余裕]
const line=(p,q,r=.2)=>[p[0],p[1],q[0],q[1],r]
const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
const block=(a0,c0,a1,c1,r=.17)=>({a0:Math.min(a0,a1),a1:Math.max(a0,a1),c0:Math.min(c0,c1),c1:Math.max(c0,c1),r})
const stops=[
 line(...walls.welcome),line(...walls.gateway),line(...walls.mural),line(...walls.sacred),
 line([43.1,-5.17],[43.2,-6.25]),
 line([46.1,-6.65],polar(3.05,78*rad),.1),line([47.35,-7.6],polar(3.05,50*rad),.1),
 line([48.4,-2.2],[45.86,-2.2]),line([43.72,-2.2],[43.34,-2.2],.17),line([41.2,-2.2],[38.7,-2.2]),
 line(exitWall[0],mix(...exitWall,exitGap[0]),.15),line(mix(...exitWall,exitGap[1]),exitWall[1],.15),
 line(...partition,.27),
 line([43.2,-6.25],[gate.right,-6.25],.17),line([gate.left,-6.25],[38.7,-6.25],.17),
 line(...walls.back),line(...walls.flavour),line([44.5,-17.9],[44.5,-18.6]),
 line(...walls.wishes),line([44.35,-13.35],polar(4.25,257*rad)),
 // 調理台の内側は係員の場所。右端の出入口から先は見通すだけにする。
 line([42.5,-16.3],[42.6,-17.9]),
 line([46.25,-13.1],polar(3.05,-74*rad),.1),line([48.45,-12.1],polar(3.05,-33*rad),.12)
]
const solids=[
 block(43.36,.36,43.7,-2.2,.17),
 block(kitchen.a0,kitchen.front,kitchen.a1,kitchen.rear),
 block(39.4,-17.8,42.65,-18.55),
 block(desk[0]-desk[2]/2,desk[1]-desk[3]/2,desk[0]+desk[2]/2,desk[1]+desk[3]/2),
 // 工芸の展示台、吊りひも、食品棚の足元
 block(38.7,-6.3,39.36,-13.42),
 // シパン王の台、犬の台、木の台、傾斜した二つの展示ケース
 block(38.7,-2.2,40.5,-2.95),block(40.5,-2.55,40.95,-3.0,.1),block(39.95,-3.72,40.35,-4.1,.12),block(38.7,-2.85,39.38,-6.0)
]
function gap(a,c,[x,z,u,v]){
 const p=u-x,q=v-z,l=p*p+q*q,t=l?Math.max(0,Math.min(1,((a-x)*p+(c-z)*q)/l)):0
 return Math.hypot(a-x-t*p,c-z-t*q)
}
const inside=(a,c,b)=>a>b.a0-b.r&&a<b.a1+b.r&&c>b.c0-b.r&&c<b.c1+b.r
const turn=2*Math.PI
export const between=(t,[p,q])=>((t-p)%turn+turn)%turn<=q-p
function belowWelcome(a,c){
 const [[x,z],[u,v]]=walls.welcome,l=Math.hypot(u-x,v-z)
 // 正面側（歓迎の映像を見る側）だけを床にする。
 return (-(v-z)*(a-x)+(u-x)*(c-z))/l>.2
}
// 館内で立てる場所なら真。円の外の殻、展示台、裏方の区画は閉じる。
export function open(a,c){
 if(a<38.7||a>48.25||c>-2.2||c< -18.6)return false
 const u=a-drum.a,v=c-drum.c,r=Math.hypot(u,v),t=Math.atan2(v,u)
 if(r<drum.r+.12){
  if(between(t,drum.relief))return r<2.75
  if(between(t,drum.led))return r<drum.r-.22
 }else{
  if(r<drum.wall+.2&&between(t,drum.relief))return false
  if(r<drum.out+(between(t,[238*rad,257*rad])?.42:.24)&&between(t,drum.shell))return false
  if(r<drum.r+.4&&between(t,[drum.led[0],drum.shell[1]]))return false
  // 右の外壁と円の間、歓迎の映像壁と円の間の隙間には入れない。
  if(a>46.5&&c< -7.4&&c> -12.4&&!between(t,drum.way)&&!between(t,drum.leave))return false
  if(c< -4.3&&c> -9&&a>43.1&&a<46.1&&!belowWelcome(a,c))return false
 }
 if(a>44.3&&c< -17.68)return false
 for(const b of solids)if(inside(a,c,b))return false
 for(const s of stops)if(gap(a,c,s)<s[4])return false
 return true
}
// 世界座標での床。館内と二つの風除室、扉前の短い範囲だけを扱う。
export function level(x,z,eye,ground){
 if(x<108||x>129||z< -84||z> -49)return
 const [a,c]=local(x,z)
 if(a<36.55||a>48.95||c< -26.1||c>1.15)return
 if(eye!==undefined&&eye>axis.floor+1.67+1.4)return
 if(c>-2.4){
  const bay=doors.findIndex(([p,q])=>a>p+.17&&a<q-.17)
  if(c>.02){
   // 庇の下で歩行用の粗い地図が壁に含めている帯。扉の前だけを開く。
   if(bay<0)return
   const h=ground?.(x,z)
   return Number.isFinite(h)?h:0
  }
  if(bay<0)return c>-2.2?false:open(a,c)?axis.floor:false
  return axis.floor
 }
 return open(a,c)?axis.floor:false
}
