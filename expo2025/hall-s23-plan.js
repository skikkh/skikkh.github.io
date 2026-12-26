// S23 アンゴラ館。既存外壁303・304の両端を基準に、u=正面沿い（左→右）、v=館内への奥行き。
// 間取りは現地掲示の館内図（2025年6月・9月の来場者写真2種）を、外壁の幅41.63m・奥行14.66mに合わせて読み取った。
export const origin=[-150.9154,122.7378]
const right=[.9587386,.284289]
export const WIDTH=41.626,DEPTH=14.656,FLOOR=.008
export const toWorld=(u,v)=>[origin[0]+right[0]*u+right[1]*v,origin[1]+right[1]*u-right[0]*v]
export const toPlan=(x,z)=>{
 const a=x-origin[0],b=z-origin[1]
 return [a*right[0]+b*right[1],a*right[1]-b*right[0]]
}
// 両入口は庇（既存面549・544）の中心に一致。扉一枚は既設の黄土色の扉と同じ1.22m。
export const DOOR={height:2.76,leaf:1.22,entry:[7.95,10.39],exit:[29.65,32.09]}
export const SIDE=[1.8,9.3,.1,3.08]
// 物販の斜め壁。C が幕板との出隅、a が正面へ下る向き、b が幕板に沿う向き。
export const CORNER=[25.71,10]
const A=[.3237,-.9462],B=[.9462,.3237]
export const along=(t,b)=>[CORNER[0]+A[0]*t+B[0]*b,CORNER[1]+A[1]*t+B[1]*b]
export const toShop=(u,v)=>{
 const x=u-CORNER[0],y=v-CORNER[1]
 return [x*A[0]+y*A[1],x*B[0]+y*B[1]]
}
export const FRIEZE=14.38
export const PASS=[4.06,6.74]
// 館内図に描かれた映写面7枚。[始点,中間点,終点] を円弧で結ぶ。
export const SCREENS=[
 [[.66,5.98],[1.14,4.34],[2.49,2.62]],
 [[1.41,9.43],[1.04,7.84],[1.04,6.25]],
 [[3.52,12.98],[2.01,11.61],[.98,9.81]],
 [[7.02,13.69],[5.3,13.36],[3.68,12.65]],
 [[10.2,12.71],[8.75,13.22],[7.02,13.47]],
 [[13.6,11.83],[12.52,12.98],[11.07,13.91]],
 [[14.02,6.9],[13.92,9.1],[13.22,10.9]]
]
export const DRUM=[[5.67,2.53],[7.56,2.2],[9.72,2.75],[11.01,3.84]]
export function arc([a,b,c],n=12){
 const d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]))
 const s=p=>p[0]*p[0]+p[1]*p[1]
 const x=(s(a)*(b[1]-c[1])+s(b)*(c[1]-a[1])+s(c)*(a[1]-b[1]))/d
 const y=(s(a)*(c[0]-b[0])+s(b)*(a[0]-c[0])+s(c)*(b[0]-a[0]))/d
 const r=Math.hypot(a[0]-x,a[1]-y),angle=p=>Math.atan2(p[1]-y,p[0]-x)
 const from=angle(a),turn=2*Math.PI
 let mid=angle(b)-from,to=angle(c)-from
 mid=((mid%turn)+turn)%turn;to=((to%turn)+turn)%turn
 if(mid>to)to-=turn
 return Array.from({length:n+1},(_,i)=>[x+r*Math.cos(from+to*i/n),y+r*Math.sin(from+to*i/n)])
}
export const drumWall=[...arc(DRUM.slice(0,3),14),...arc([DRUM[2],[10.4,3.23],DRUM[3]],6).slice(1),[13.28,3.84],[14.5,3.84]]
// 館内図の座席は同心の三重。中央の文字の下は見えないため、公称50席に合わせた配置を推定とする。
export const HEART=[7.29,7.29]
export const stools=[[3,.42,.4],[9,1.17,.1],[16,2,.06],[22,2.87,.02]].flatMap(([n,r,k])=>
 Array.from({length:n},(_,i)=>[HEART[0]+r*Math.cos(k+i*2*Math.PI/n),HEART[1]+r*Math.sin(k+i*2*Math.PI/n)]))
// 展示板4枚。中心、板に沿う向き、肖像面の向き。
export const PANEL={half:.635,thick:.165,height:3.3}
export const panels=[
 {id:'plants',at:[16.62,3.42],dir:[.5494,.8355],face:[-.8355,.5494]},
 {id:'child',at:[22.2,4.76],dir:[.5494,.8355],face:[-.8355,.5494]},
 {id:'women',at:[19.69,1.82],dir:[.805,-.5933],face:[.5933,.805]},
 {id:'health',at:[23.34,1.82],dir:[.805,-.5933],face:[.5933,.805]}
]
// 食卓。列は幕板と平行。舞台寄りの赤い列は実写で5卓、ほかは4卓。色は椅子（0黒、1黄、2赤）。
export const tables=[[7.6,3.1,4,1,1.75],[7.3,5.4,4,0,1.75],[5.9,7.5,5,2,1.6]].flatMap(([b,t,n,tone,pitch])=>
 Array.from({length:n},(_,i)=>({t,b:b+i*pitch,tone,i})))
// 衣装台の脇の黒い長椅子（t,b の範囲）。
export const BENCH=[1.7,3.5,3.78,4.36]
// 舞台は角を丸めた赤い台。外の台は既存・別担当のため、館内側だけ。
export const STAGE={height:.8,points:(()=>{
 const p=[[35.3,.09]]
 for(let i=0;i<=8;i++){
  const k=i/8,a=[34.62,1.5],b=[34.2,2.95],c=[35.7,3.0]
  p.push([a[0]*(1-k)**2+2*b[0]*k*(1-k)+c[0]*k*k,a[1]*(1-k)**2+2*b[1]*k*(1-k)+c[1]*k*k])
 }
 p.push([41.5,4.16],[41.5,.09])
 return p
})()}
export const PLATFORM=[[.75,2.15],[1.15,1.75],[4.0,1.75],[4.55,2.2],[4.62,3.1],[4.1,3.7],[1.2,3.7],[.75,3.25]]
// 台の脇に立つ黒い羚羊2体。体の中心と、館の座標で頭が向く角度。
export const antelopes=[[4.9,2.7,-1.5],[4.85,3.7,-.85]].map(([t,b,turn])=>({at:along(t,b),turn}))
// 線状の障害。衣装掛け、列の仕切り（t,b）、入口の寄せた幕（u,v）。
export const RACK={at:[26.95,10.62],half:.44}
// 注文の列は腰壁から1.5mほど離れて客席との間を区切る。
export const ropes=[[[1.0,1.55],[2.85,1.55]],[[2.85,1.55],[4.55,1.62]],[[1.55,8.95],[1.55,10.75]],[[1.55,10.75],[1.55,12.55]]]
export const TABLE={at:[27.95,11.55],radius:.35}
// 衣装3体の足元（t,b）。写真2方向の前後関係から、中央の白いブラウスだけ手前に立つ。
export const FIGURES={floral:[1.45,2.12],white:[2.7,2.86],violet:[1.75,3.38]}
export const MENU=[1.55,8.55]
export const COUNTER={from:7.95,to:13.65,depth:.68}
// 幕板の柱型の前に並ぶ、ガラス扉の冷蔵庫2台（t,b）。
export const fridges=[[.43,7.4],[.43,8.05]]
// 正面側の壁の柱間は約1.9m。舞台前の灯具の梁は4枚の実写から逆算し、壁に対して約17度開く。
export const BAY={corner:41.5,step:1.876}
export const RIG={from:[31.9,1.57],to:[41.2,4.36],low:5.6,high:6.0}
// 舞台の下手（出口側）の床に立つ拡声器2台、窓前の仕切り、北東の飲み物台と厨房機器。[u,v,半幅u,半幅v]
export const SPEAKERS=[[33.5,2.5],[33.42,3.24]]
export const WINDOW_ROPE=[[41.0,4.75],[41.0,6.85],[41.0,8.95]]
export const SERVICE=[[39.75,13.5,.62,.3],[39.75,14.24,.68,.28],[41.14,13.35,.33,.78]]
export const inside=(poly,x,y)=>{
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j]
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit
 }
 return hit
}
export const gap=(x,y,a,b)=>{
 const d=b[0]-a[0],e=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*d+(y-a[1])*e)/(d*d+e*e||1)))
 return Math.hypot(x-a[0]-k*d,y-a[1]-k*e)
}
const chain=list=>list.slice(1).map((b,i)=>[list[i],b])
export const ROOM={u:[14.56,25.38],v:[0,6.78],entry:[5.12,6.66],exit:[4.42,6.1]}
// 来場者が歩ける域。壁・調度・舞台・厨房は別に除く。
const shopEdge=along(0,0),lower=along(10.5,0)
const zones=[
 [[2.71,-.02],[10.86,-.02],[9.74,2.72],[2.71,2.66]],
 [[.3,2.86],[2.71,2.86],[2.71,2.4],[5.67,2.4],[9.72,2.9],[11.05,3.9],[14.56,3.9],[14.56,6.85],[14,6.85],[14,14.5],[.3,14.5]],
 [[14.4,0],[25.5,0],[25.5,6.78],[14.4,6.78]],
 [[25.2,3.62],[28,3.62],[27.1,6.17],[25.2,6.17]],
 [[lower[0],-.05],[41.6,-.05],[41.6,14.6],[25.4,14.6],[25.4,10.1],shopEdge]
]
const walls=[
 [[-.05,0],[DOOR.entry[0]+DOOR.leaf,0]],[[DOOR.entry[1],0],[DOOR.exit[0],0]],[[DOOR.exit[1],0],[41.63,0]],
 [[41.55,0],[41.55,14.66]],[[0,14.6],[41.63,14.6]],[[.05,0],[.05,14.66]],
 [[2.71,0],[2.71,2.62]],[[2.71,2.64],[3.34,2.64]],[[5.0,2.64],[5.7,2.64]],[[14.58,0],[14.58,3.84]],[[10.86,0],[9.74,2.75]],
 ...chain(drumWall),
 ...SCREENS.flatMap(s=>chain(arc(s,6))),
 [[14.02,6.9],[14.5,6.78]],[[13.22,10.9],[13.6,11.83]],[[11.07,13.91],[10.2,12.71]],
 [[14.5,3.84],[14.5,ROOM.entry[0]]],[[14.5,ROOM.entry[1]],[14.5,6.9]],
 [[14.5,6.78],[25.38,6.78]],
 [[25.38,0],[25.38,ROOM.exit[0]]],[[25.38,ROOM.exit[1]],[25.38,6.78]],
 [[25.38,3.62],along(PASS[1],0)],[[25.38,6.17],along(PASS[0],0)],
 [along(0,0),along(PASS[0],0)],[along(PASS[1],0),along(10.52,0)],
 [[25.42,10],[25.42,14.6]],[[27.25,11.05],[27.25,14.6]],[[30.87,11.8],[30.87,14.6]],[[32.87,13.9],[32.87,14.6]]
]
// 棚と物販台は壁からの奥行き。t,b は斜め壁の座標、u,v は館の座標。
const shopRects=[[.02,2.95,0,.4]],planRects=[[27.3,30.85,14.18,14.62],[30.4,30.87,11.8,14.6]]
const near=(x,a,b,m)=>x>a-m&&x<b+m
const MARGIN=.24
// 外開きの扉。写真では壁へほぼ折り返し、外側の端が少し手前に浮く。入口の左扉は閉。
const tilt=.3,swing=(hinge,sign)=>[[hinge,-.05],[hinge+sign*DOOR.leaf*Math.cos(tilt),-.05-DOOR.leaf*Math.sin(tilt)]]
export const openLeaves=[swing(DOOR.exit[0],-1),swing(DOOR.exit[1],1),swing(DOOR.entry[1],1)]
// 数値＝床高、false＝壁や調度、undefined＝館の範囲外。x,z は会場座標。
export function level(x,z,eyeY,base=0){
 if(x< -152.5||x> -105.5||z<107||z>136.6)return
 if(Number.isFinite(eyeY)&&(eyeY<base+.7||eyeY>base+3.6))return
 const [u,v]=toPlan(x,z)
 if(u< -.32||u>WIDTH+.32||v< -1.3||v>DEPTH+.32)return
 if(v<.02){
  if(u>DOOR.entry[0]+DOOR.leaf+.2&&u<DOOR.entry[1]-.2||u>DOOR.exit[0]+.2&&u<DOOR.exit[1]-.2)return base+FLOOR*Math.min(1,Math.max(0,(v+1.3)/1.1))
  // 開いた扉が張り出す範囲。
  for(const [a,b] of openLeaves)if(gap(u,v,a,b)<.2)return false
  return v>-.3?false:undefined
 }
 if(!zones.some(z=>inside(z,u,v)))return false
 for(const [a,b] of walls)if(gap(u,v,a,b)<MARGIN)return false
 for(const [x,y] of stools)if((u-x)**2+(v-y)**2<.29**2)return false
 for(const p of panels){
  const du=u-p.at[0],dv=v-p.at[1],a=du*p.dir[0]+dv*p.dir[1],b=du*p.face[0]+dv*p.face[1]
  if(Math.abs(a)<PANEL.half+.2&&Math.abs(b)<PANEL.thick+.2)return false
 }
 if(u>25){
  const [t,b]=toShop(u,v)
  for(const [p,q,m,n] of shopRects)if(near(t,p,q,.18)&&near(b,m,n,.18))return false
  for(const [p,q,m,n] of planRects)if(near(u,p,q,.18)&&near(v,m,n,.18))return false
  // 物販左の奥は関係者の扉だけなので、衣装掛けの先へは入れない。
  if(u<27.25&&v>10.6)return false
  if(inside(PLATFORM,t,b))return false
  for(let i=0;i<PLATFORM.length;i++)if(gap(t,b,PLATFORM[i],PLATFORM[(i+1)%PLATFORM.length])<.24)return false
  for(const {at:[x,y],turn} of antelopes){const c=Math.cos(turn),s=Math.sin(turn);if(gap(u,v,[x-.46*c,y-.46*s],[x+.68*c,y+.68*s])<.33)return false}
  for(const [p,q] of ropes)if(gap(t,b,p,q)<.27)return false
  if((u-TABLE.at[0])**2+(v-TABLE.at[1])**2<(TABLE.radius+.22)**2||(t-MENU[0])**2+(b-MENU[1])**2<.38**2)return false
  if(gap(u,v,[RACK.at[0]-.9462*RACK.half,RACK.at[1]-.3237*RACK.half],[RACK.at[0]+.9462*RACK.half,RACK.at[1]+.3237*RACK.half])<.42)return false
  // カウンターの内側は従業員の区画。
  if(b>7&&t<.24)return false
  if(near(t,BENCH[0],BENCH[1],.18)&&near(b,BENCH[2],BENCH[3],.18))return false
  for(const [p,q] of fridges)if(near(t,p-.33,p+.33,.18)&&near(b,q-.31,q+.31,.18))return false
  for(const [x,y] of SPEAKERS)if(near(u,x-.31,x+.31,.2)&&near(v,y-.33,y+.33,.2))return false
  for(const [x,y,w,d] of SERVICE)if(near(u,x-w,x+w,.2)&&near(v,y-d,y+d,.2))return false
  // 飲み物台の奥は従業員側。
  if(u>38.95&&v>13.1)return false
  for(let i=1;i<WINDOW_ROPE.length;i++)if(gap(u,v,WINDOW_ROPE[i-1],WINDOW_ROPE[i])<.27)return false
  for(const p of tables)if(near(t,p.t-.62,p.t+.62,.16)&&near(b,p.b-.72,p.b+.72,.12))return false
  if(inside(STAGE.points,u,v))return false
  for(let i=1;i<STAGE.points.length;i++)if(gap(u,v,STAGE.points[i-1],STAGE.points[i])<.24)return false
  if(near(u,34.35,35.25,.16)&&v<1.3)return false
 }
 return base+FLOOR
}
