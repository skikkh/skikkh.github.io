// W02 TECH WORLD 館内の間取りと歩行面。
// 局所座標 u=正面に向かって右、v=前庭側。原点と向きは detail.json の W02 と同じ。
// 階の並び・各室の順序は会期中の現地映像(2025-08-07公開 z1t5DKdIqQ0、2025-04-22公開 ozd_uvGB3d8)、
// 2025-09-03の写真、設計者の解説による。各階の床高と室の寸法は公表図がなく、外殻の内法・人物・扉幅から割り付けた推定。
export const origin={x:-98.782,z:-362.297,c:.9588682615968638,s:.2838514697904672}
export const toWorld=(u,v)=>[origin.x+origin.c*u+origin.s*v,origin.z-origin.s*u+origin.c*v]
export const toLocal=(x,z)=>{
 const a=x-origin.x,b=z-origin.z
 return [origin.c*a-origin.s*b,origin.s*a+origin.c*b]
}
export const F1=.532,F2=4.7,F3=8.85,F4=12.1,LAND=10.7
// 1階の劇場。中央の幹と、その内側の昇降機
export const life={u0:-12.1,u1:7.4,v0:-15.2,v1:5.2,top:11.55,cu:-2.5,cv:-5,trunk:2.6,field0:3.35,field1:7.05,bed:7.95}
export const lift={u:-2.5,half:1.15,v0:-7,v1:-3.1,front:-7.3,rear:-2.85,portal:-8.35}
// wall は昇降口の左に続く、映像のない暗い曲面壁の角度(ozd_uvGB3d8 9:30-11:00。長さは推定)。
export const nature={cu:-.9,cv:2.55,a:7.65,b:5.3,low:.24,high:3.75,exit:.62,wall:.62}
export const lobby={u0:-8.6,u1:6.5,v0:10.2,v1:20.3,top:4.35}
export const table={u:-2.7,v:14.1,a:1.42,b:.78,skew:.42,h:.92}
export const desk={u0:-.87,u1:2.36,v0:18.97,v1:19.7}
// 青い斜路。4階→蘭の踊り場→3階
// 進行方向の右の壁は crease から上が室内側へ倒れる。turn より先は左が腰壁になる(ozd_uvGB3d8 16:30-16:40、IMG_4840)。
export const rampA={u0:8,u1:10.05,v0:-10.3,v1:6,turn:-1.9,crease:1.5,lean:.6}
export const rampB={u0:10.35,u1:12.3,v0:-10.3,v1:10.6,turn:7.6,crease:1.5,lean:.6}
export const orchid={u0:8,u1:11.85,v0:-13.4,v1:-11.95}
export const gallery={u0:-11.3,u1:12.3,v0:8.3,v1:12.6,top:11.28}
export const down3={from:-9.75,to:-2.56,v0:6.15,v1:7.55}
export const chips={u0:-2.3,u1:11.6,v0:5.65,v1:11.6,top:8.2}
export const side={u0:7.65,u1:9.9,v0:-17.6,v1:5.65}
export const future={u0:-3.6,u1:9.9,v0:-24.4,v1:-17.6,top:8.2}
export const led={u0:-3.4,u1:9.6,v:-24.28,low:.55,high:2.95}
export const kiosks={u0:-11.6,u1:-3.8,v0:-24.4,v1:-17.6,top:7.6}
export const down2={from:-10.15,to:-2.93,v0:-17.25,v1:-15.75}
export const hall={u0:-2.9,u1:10.4,v0:-20.2,v1:-15.65,top:4.25}
export const shop={u0:7.65,u1:14.1,v0:-15.65,v1:20.4,mid:-2,back:11.2,top:4.25}
// 軽食の対面台。右端の二つは冷蔵の陳列箱(ozd_uvGB3d8 32:30-32:40、z1t5DKdIqQ0 29:40)
export const counter={u0:8.62,u1:9.3,v0:14.6,v1:20.3,cases:16.75}
export const exit={u0:11.024,u1:12.438,v:23.043}
// 正面の斜めのガラスにある入口。既存の外装の割付と同じ端点。
export const entry={u:.829,v:22.198,du:.9281,dv:.3721,half:.52}

// 24台の端末。[u,v,向き]。向きは0=+v 1=-u 2=-v 3=+u。壁ごとの台数は映像で並んで見える数からの推定。
export const terminals=(()=>{
 const a=[],r=kiosks
 for(let i=0;i<8;i++)a.push([r.u0+.62+i*.93,r.v0,0])
 for(let i=0;i<7;i++)a.push([r.u0,r.v0+.68+i*.9,3])
 for(let i=0;i<7;i++)a.push([r.u0+1.96+i*.87,r.v1,2])
 for(let i=0;i<2;i++)a.push([r.u1,r.v0+.7+i*.93,1])
 return a
})()
export const escalator=[
 {...down3,high:F3,low:F2},
 {...down2,high:F2,low:F1}
]
const inside=(r,u,v,m=0)=>u>=r.u0+m&&u<=r.u1-m&&v>=r.v0+m&&v<=r.v1-m
const M=.27
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function ellipse(u,v,k=0){
 return ((u-nature.cu)/(nature.a-k))**2+((v-nature.cv)/(nature.b-k))**2
}
export const exitPoint=[nature.cu+nature.a*Math.cos(nature.exit),nature.cv+nature.b*Math.sin(nature.exit)]
// 正面ガラスの折れ線より内側か
export function behindGlass(u,v,m=.36){
 if(u<-2.684)return v<lobby.v1-m
 if(u<2.936)return v<20.79+(u+2.684)*.40089-m*1.08
 if(u<12.438)return v<23.043-m
 return v<23.043-(u-12.438)*.57439-m*1.15
}
const solids1=[
 [desk.u0,desk.u1,desk.v0,desk.v1,.22],
 [9.0,9.95,3.1,7.1,.24],[9.0,9.95,9.3,12.9,.24],[10.6,11.5,14.7,15.6,.3],[7.65,counter.u1,counter.v0-.05,20.4,.24],[-8.35,-7.2,10.2,11.1,.12]
]
const hit=(list,u,v)=>list.some(([a,b,c,d,m])=>u>a-m&&u<b+m&&v>c-m&&v<d+m)
// car={y,open,at}。各高さの床を一つずつ調べ、目高に最も近いものを返す。
export function floors(u,v,car){
 const out=[]
 const add=y=>out.push(y)
 // --- 1階
 {
  const e=entry,a=(u-e.u)*e.du+(v-e.v)*e.dv,b=-(u-e.u)*e.dv+(v-e.v)*e.du
  // 斜めの扉の外側を前庭の舗装（mountainGround の v=23.024）までつなぐ。
  if(Math.abs(a)<e.half&&b>-.75&&(b<.75||v<=23.024))add(F1)
  else if(u>exit.u0+.24&&u<exit.u1-.24&&v>22.2&&v<exit.v+.75)add(F1)
  else if(u>lobby.u0+M&&u<lobby.u1-M&&v>lobby.v0+M&&(v<lobby.v1-.3||u>-2.4&&u<3.5)&&behindGlass(u,v)){
   const t=table,k=(v-t.v)*t.skew
   if(!hit(solids1,u,v)&&!(Math.abs(u-t.u-k)<t.a+.3&&Math.abs(v-t.v)<t.b+.28))add(F1)
  }else if(u>3.35&&u<5.55&&v>9.4&&v<10.8)add(F1) // ロビー奥の開口
  else if(inside({u0:2.5,u1:6.5,v0:5.6,v1:9.9},u,v,M))add(F1) // 遮光の前室
  else if(u>3.05&&u<5.15&&v>4.7&&v<6.1)add(F1)
  else if(inside(life,u,v,M)){
   const r=Math.hypot(u-life.cu,v-life.cv)
   if(r>life.bed+.2)add(F1)
   else if(Math.abs(u-lift.u)<1&&v<lift.portal+.2)add(F1)
  }
  if(Math.abs(u-lift.u)<.68&&v>=lift.portal+.2&&v<lift.v0+.25&&!(Math.hypot(u-life.cu,v-life.cv)>life.bed+.2)&&car.at===1&&car.open>.75)add(F1)
  if(inside(hall,u,v,M)||u>down2.to-.02&&u<hall.u0+.5&&v>down2.v0+.2&&v<down2.v1-.2)add(F1)
  else{
   const right=v<shop.mid?shop.back:shop.u1
   if(u>shop.u0+M&&u<right-(v<shop.mid?M:.75)&&v>shop.v0-.5&&(v<shop.v1||u>9.7)&&v>-16&&behindGlass(u,v)&&!hit(solids1,u,v))add(F1)
  }
 }
 // --- 昇降機
 if(Math.abs(u-lift.u)<lift.half-.22&&v>lift.v0+.18&&v<lift.v1-.18)add(car.y)
 // --- 4階
 if(Math.abs(u-lift.u)<.68&&v>=lift.v1-.25&&v<nature.cv-nature.b+.62&&car.at===4&&car.open>.75)add(F4)
 else if(ellipse(u,v,.42)<1)add(F4)
 else{
  const du=u-exitPoint[0],dv=v-exitPoint[1]
  // 楕円の切れ目と、斜路上端の前室
  const nx=Math.cos(nature.exit)/nature.a,ny=Math.sin(nature.exit)/nature.b,l=Math.hypot(nx,ny)
  const along=(du*nx+dv*ny)/l,cross=(-du*ny+dv*nx)/l
  if(along>-.7&&along<.75&&Math.abs(cross)<.72)add(F4)
  else if(u>5.7&&u<rampA.u1-M&&v>6-.05&&v<8.35&&ellipse(u,v,-.3)>1)add(F4)
 }
 if(u>rampA.u0+M&&u<rampA.u1-(v<rampA.turn?.4:M)&&v>=rampA.v0&&v<=rampA.v1)add(LAND+(F4-LAND)*(v-rampA.v0)/(rampA.v1-rampA.v0))
 if(u>rampA.u0+M&&u<rampB.u1-M&&v<rampA.v0&&v>orchid.v1+.18)add(LAND)
 if(u>rampB.u0+(v<rampB.turn?.4:M)&&u<rampB.u1-M&&v>=rampB.v0&&v<=rampB.v1)add(LAND+(F3-LAND)*(v-rampB.v0)/(rampB.v1-rampB.v0))
 // --- 3階
 if(u>rampB.u0+M&&u<rampB.u1-M&&v>rampB.v1&&v<gallery.v1-M)add(F3)
 else if(u>gallery.u0+M&&u<=(v<rampB.v1+.1?rampB.u0-.3-M:rampB.u0+M)&&v>gallery.v0+M&&v<gallery.v1-M)add(F3)
 else if(u>gallery.u0+M&&u<down3.from+(v<down3.v0+.2||v>down3.v1-.2?-.25:.02)&&v>down3.v0+.15&&v<gallery.v0+M+.02)add(F3)
 for(const e of escalator)if(u>=e.from&&u<=e.to&&v>e.v0+.2&&v<e.v1-.2)add(e.high+(e.low-e.high)*(u-e.from)/(e.to-e.from))
 // --- 2階
 if(u>down3.to&&u<chips.u0+M&&v>down3.v0+.2&&v<down3.v1-.2)add(F2)
 if(inside(chips,u,v,M)&&!hit([[1.2,6.6,10.65,11.6,.2]],u,v))add(F2)
 else if(u>side.u0+M&&u<side.u1-M&&v>side.v0-.6&&v<side.v1+.6)add(F2)
 else if(inside(future,u,v,M)&&v>led.v+.62)add(F2)
 else if(u>kiosks.u1-.6&&u<future.u0+.6&&v>-20.9&&v<-18.6)add(F2)
 else if(inside(kiosks,u,v,.34)||u>kiosks.u0+.25&&u<down2.from+(v<down2.v0+.2?-.25:.02)&&v>=kiosks.v1-.4&&v<down2.v1-.22)add(F2)
 return out
}
// 館内の上下どの階でも入り得ない位置。前庭は既存の地形へ返す。
export function footprint(u,v){
 if(v<-25.4||u<-12.4||u>14.9)return false
 return behindGlass(u,v,-.24)
}
export function level(u,v,eye,car){
 let best,gap=1.05
 for(const y of floors(u,v,car)){
  const d=Math.abs(y+1.67-eye)
  if(d<gap){gap=d;best=y}
 }
 if(best!==undefined)return best
 return footprint(u,v)&&eye<18?false:undefined
}
export {clamp}
