// P22 スイス館の地上階。設計者が公開した地上階平面図（071_DRW_240206、A1・1:50）の
// 什器・手すり・通路枠を読み取り、外装 swiss.js の各球の中心へ合わせた館内座標 (u,y,v)。
// u は館の右、v は前庭の方向。単位はm。
const X=173.813,Z=127.539,C=.667,S=.745
export const hallPosition=[X,0,Z],hallTurn=-Math.atan2(S,C)
export const toWorld=(u,v)=>[X+C*u-S*v,Z+S*u+C*v]
export const toHall=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
export const FLOOR=.07
const {hypot,sqrt,PI,cos,sin,atan2,max,min,abs}=Math

// 外膜に当てはめた球。80%の頂点が33mm以内。内膜は130mm内側。
const inset=.13
const ball=(u,y,v,r)=>({c:[u,y,v],r:r-inset,outer:r,floor:sqrt((r-inset)**2-(y-FLOOR)**2)})
export const rooms={
  values:ball(-5.554,2.832,5.867,4.89),
  vision:ball(-4.022,4.394,-2.813,6.49),
  future:ball(4.826,1.987,-.467,5.982),
  future2:ball(5.17,1.232,-4.623,4.888),
  joy:ball(6.48,1.409,6.263,4.239),
  shop:ball(5.22,1.084,12.731,3.342)
}

// 円筒の通路。床から1.07m上に軸があり、床の幅は約1.8m。
export const TUBE=1.4,AXIS=1.14
function tube(a,b){
  const l=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l]
  return {a,b,l,d,n:[-d[1],d[0]]}
}
const door=(u,v,d,l)=>tube([u,v],[u+d[0]*l,v+d[1]*l])
export const tubes={
  // 正面左。外装の戸口面と同じ中心・向き。
  entry:door(-4.109,7.384,[.683,.7304],2.9),
  toVision:tube([-4.63,2.95],[-5.42,1]),
  toFuture:tube([-.376,-.735],[2.05,-1.524]),
  toJoy:tube([5.21,3.82],[4.51,5.79]),
  exit:door(9.043,8.643,[.69,.7238],.95),
  shop:door(3.605,14.641,[-.649,.7608],.95)
}
export const along=(t,u,v)=>[(u-t.a[0])*t.d[0]+(v-t.a[1])*t.d[1],(u-t.a[0])*t.n[0]+(v-t.a[1])*t.n[1]]

// ① 切り絵の腰壁。円弧は球1の中心から、平面図の角度と半径で配置。
export const art={from:88*PI/180,to:251*PI/180,wall:2.5,layers:[2.96,3.27,3.43],back:3.5}
export const artSmall={from:-27*PI/180,to:18*PI/180,wall:2.45,layers:[2.62,3.02],back:3.16}
// 腰壁に並ぶ解説札。入口側から順の角度。2枚の写真の間隔から求めた推定で、誤差は約10度。
export const tags=[120,133,157,180,203,225].map(a=>a*PI/180)
export const island={a:[-5.42,6],b:[-3.02,5.6],r:.4}

// ② 水盤の縁。平面図は球の内径が外装より大きいので、球2の中心から0.88倍に収める。
const k=.88/94.84,vision=(x,y)=>[(x-631)*k-4.022,(y-620)*k-2.813]
export const poolRail=[[-4.58,.68],...[
  [530,965],[507,918],[485,875],[455,845],[418,805],[407,770],[403,715],[385,690],[350,660],[325,620],[317,585],[322,540],[335,495],
  [350,460],[385,432],[420,418],[460,418],[505,408],[535,390],[560,355],[590,322],[625,305],[665,303],[710,315],[750,330],
  [785,352],[805,385],[815,430],[822,465],[850,497],[885,520],[905,550],[905,580],[885,625],[862,680],[857,725],[870,780],
  [900,835],[950,885],[990,907]].map(p=>vision(...p)),[-.2,.02]]
export const railRadius=4.46
const V=rooms.vision.c
export const outerRail=Array.from({length:44},(_,i)=>{
  const a=(128+232*i/43)*PI/180
  return [V[0]+railRadius*cos(a),V[2]+railRadius*sin(a)]
})
export const stubRail=[[.12,-2.24],[-.22,-1.96],[-.44,-1.8],[-.6,-1.6]]
export const pool=(()=>{
  const p=poolRail.slice(),end=p.at(-1),start=p[0]
  const a=atan2(end[1]-V[2],end[0]-V[0]),b=atan2(start[1]-V[2],start[0]-V[0])
  for(let i=1;i<22;i++){const t=a+(b-a)*i/22;p.push([V[0]+railRadius*cos(t),V[2]+railRadius*sin(t)])}
  return p
})()
// 環は平面図の黒い棒（上から見た縦の輪）。向きも図の棒に沿わせる。
export const hoops=[[547,462,-28],[761,510,63],[464,670,63]].map(([x,y,a])=>[...vision(x,y),a*PI/180])
export const lamps=[[520,412],[811,484],[415,697]].map(p=>vision(...p))
// 声を入力する円盤。読む面は通路側。
export const discs=[[492,412],[826,472],[396,712]].map((p,i)=>{
  const [u,v]=vision(...p),h=hoops[i],l=hypot(u-h[0],v-h[1])
  return {p:[u,v],n:[(u-h[0])/l,(v-h[1])/l]}
})

// ③ 展示台。下球と上球の平面図の中心へそれぞれ合わせる。
const low=(x,y)=>[(x-517.6)/94.84+4.826,(y-901.9)/94.84-.467],high=(x,y)=>[(x-562.8)/94.84+5.17,(y-471.2)/94.84-4.623]
export const slant=19.8*PI/180
const L=[-sin(slant),cos(slant)],W=[cos(slant),sin(slant)]
const stand=(name,p,cells,length,width=.56,rows=3,top=true)=>({name,p,cells,length,width,rows,top})
export const stands=[
  stand('探査機の鼻となるセンサー',high(305,352),2,.56),
  stand('レーザーの骨切り装置',high(539,286),4,1.54),
  stand('量子ビット',high(768,346),3,1.14),
  stand('輪を重ねた柔らかい装置',high(432,560),2,.56),
  stand('台と吊り画面',low(644,665),4,1.3,.76,2,false),
  stand('上衣',high(892,578),2,.56),
  stand('協働ロボットの腕',low(881,884),4,1.54),
  stand('小型の展示',low(882,1142),2,.56,.5,3,false),
  stand('保護覆いと球',low(323,1180),3,1.14)
]
export const standAxes=[L,W]
export const screenPanel={p:low(716,868),half:.36}
// 投影面の手前の操作台。写真と公式予想図に台があるが、寸法と台数は未確認。
export const consoleArc={from:-140*PI/180,to:-48*PI/180,inner:3.72,outer:4.12}
export const projection={az:-94*PI/180,el:.2,half:1.2,bottom:.95}

// ④ 円形画は、平面図の球3・球4の境にある幅2.8mの面。球3の膨らみの手前へ合わせる。
// 正面から撮った写真では、円の下端が中心から半径の0.72倍の高さで切れ、白い台に載る。中心はそこから逆算。
export const picture={p:[8,4.61],t:[.883,-.4694],n:[.4694,.883],r:1.31,y:1.07,cut:.945}
export const swings=[{p:[4.86,8.15],a:.62},{p:[5.98,8.98],a:.22}]
export const stamp=[8.98,5.72]

// 売店の円形棚と会計台。最初の6本は平面図の位置。続く5本は、戸口の環と丸窓を基準に店内写真から出した実際の足元で、
// 図面とは35〜58cm違う（誤差は約20cm）。図面の12本目は、写真でいちばん手前の柱と重なるため同じ物とみなす。
const shop=(x,y)=>[(x-360)/94.84+5.22,(y-892)/94.84+12.731]
export const shelves=[[272,675,.31],[212,727,.36],[160,783,.32],[147,860,.36],[143,928,.33],[532,733,.31]].map(([x,y,r])=>[...shop(x,y),r]).concat([[7.86,12.26,.34],[7.76,13.19,.33],[7.22,14.02,.32],[6.34,14.58,.32],[5.26,14.78,.35]])
export const counter={a:shop(322,783),b:shop(433,808),r:.27}
// 丸窓。方位は平面図の枠25.3度、外装の継ぎ目が通る25度、通路側の写真26.5度が揃う。
// 店内写真も、この窓と戸口を基準にすると平均3cmで合う。仰角と内半径は写真2枚の逆算（6.7〜9.3度、0.74〜0.76m）。
export const shopWindow=(()=>{
  const a=25.5*PI/180,e=8.5*PI/180,n=[cos(e)*cos(a),sin(e),cos(e)*sin(a)],t=[-sin(a),0,cos(a)],up=[-sin(e)*cos(a),cos(e),-sin(e)*sin(a)],c=rooms.shop.c
  // 軸方向 d、右 x、上 y。室内から外を向いた右と上
  const at=(d,x,y)=>c.map((v,i)=>v+n[i]*d+t[i]*x+up[i]*y)
  // 軸からの距離と、軸方向の位置
  const from=p=>{const q=p.map((v,i)=>v-c[i]),d=q[0]*n[0]+q[1]*n[1]+q[2]*n[2];return [hypot(...q.map((v,i)=>v-n[i]*d)),d]}
  return {n,t,up,at,from,r:.76,film:.80,edge:.965,skin:.90}
})()
// 棚ごとの [高さ,半径,品]。後ろの5本は店内写真からの実測（誤差は約5cm）。前の6本は写っておらず、
// 同じ品と高さの範囲で置いた推定。写真で品が見えない段は空けておく。
export const shelfStock=[
  [[.40,.27,'card'],[.93,.31,'rose'],[1.55,.28,'kraft']],
  [[.24,.30,'pack'],[.80,.32,'cup'],[1.43,.29,'white']],
  [[.42,.27,'crate'],[.97,.31,'card'],[1.70,.27,'kraft']],
  [[.23,.31,'cow'],[.79,.32,'pack'],[1.45,.29,'cup']],
  [[.43,.29,'rose'],[1.00,.32,'wine'],[1.72,.27,'card']],
  [[.40,.27,'kraft'],[.96,.31,'red'],[1.68,.26,'white']],
  [[.43,.28,'album'],[.99,.33,'card'],[1.73,.27,'']],
  [[.22,.28,'rose'],[.785,.32,'wine'],[1.44,.295,'white'],[1.85,.28,'']],
  [[.43,.275,'cup'],[.985,.315,'red'],[1.73,.275,'kraft']],
  [[.225,.31,'crate'],[.79,.32,'stripe'],[1.46,.28,'kraft']],
  [[.43,.29,'cow'],[.99,.34,'pack'],[1.76,.27,'cow']]
]
// 床の吸気口。写真の四隅を床へ下ろした位置
export const shopVent=[[6.45,14.86],[6.57,14.92],[5.61,15.15],[5.51,15.09]]

// ---- 通行 ----
function segment(p,a,b){
  const x=b[0]-a[0],y=b[1]-a[1],t=max(0,min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)))
  return hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)
}
const lineDistance=(p,list)=>{let d=9;for(let i=1;i<list.length;i++)d=min(d,segment(p,list[i-1],list[i]));return d}
export function within(p,ring){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j]
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<a[0]+(p[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]))inside=!inside
  }
  return inside
}
const far=(p,room)=>hypot(p[0]-room.c[0],p[1]-room.c[2])
const body=.22
function box(p,o,half,axes=standAxes){
  const x=p[0]-o[0],y=p[1]-o[1]
  const a=abs(x*axes[0][0]+y*axes[0][1])-half[0],b=abs(x*axes[1][0]+y*axes[1][1])-half[1]
  return max(a,b)<0?max(a,b):hypot(max(0,a),max(0,b))
}
// 各通路の、部屋側へ延ばす長さ。戸口は外の歩行格子へ接続するところまで。
const spans={entry:[-1.1,4.35],toVision:[-1.15,2.72],toFuture:[-.55,3.2],toJoy:[-.7,2.75],exit:[-.9,2.75],shop:[-.9,2.25]}
export function onRoute(u,v){
  const p=[u,v]
  for(const key in tubes){
    const [s,w]=along(tubes[key],u,v),[a,b]=spans[key]
    // 目の高さで両脇の枠に触れない幅。①から②へ下りる所は、球の切り口が内側へ出ている
    if(s>a&&s<b&&abs(w)<(key==='toVision'?.45:.53)&&(key!=='toFuture'||lineDistance(p,poolRail)>body&&lineDistance(p,stubRail)>body))return true
  }
  // 円筒の外側は、筒の厚みに体の幅を加えて避ける。
  for(const key of ['toVision','toFuture','toJoy','entry','exit','shop']){
    const t=tubes[key],[s,w]=along(t,u,v)
    if(s>-.2&&s<t.l+.2&&abs(w)<1.5+body)return false
  }
  if(far(p,rooms.values)<art.wall-body)return segment(p,island.a,island.b)>island.r+body
  if(far(p,rooms.vision)<railRadius-body)return !within(p,pool)&&lineDistance(p,poolRail)>body&&lineDistance(p,stubRail)>body
  if(far(p,rooms.joy)<rooms.joy.floor-.42&&far(p,rooms.future)>rooms.future.floor+.45){
    const q=picture,ahead=(u-q.p[0])*q.n[0]+(v-q.p[1])*q.n[1]
    if(abs((u-q.p[0])*q.t[0]+(v-q.p[1])*q.t[1])<1.75&&ahead<.5)return false
    if(hypot(u-stamp[0],v-stamp[1])<.27+body)return false
    return swings.every(w=>hypot(u-w.p[0],v-w.p[1])>.5)
  }
  const lower=far(p,rooms.future)<rooms.future.floor-.42,upper=far(p,rooms.future2)<rooms.future2.floor-.4
  // ②の外膜は、目の高さでは床の円より1.3m外へ張り出す
  if((lower||upper)&&far(p,rooms.vision)>rooms.vision.floor+1.45){
    const e=rooms.future2.c,a=atan2(v-e[2],u-e[0]),r=far(p,rooms.future2)
    if(v<e[2]&&r>consoleArc.inner-body&&a>consoleArc.from-.06&&a<consoleArc.to+.06)return false
    if(box(p,screenPanel.p,[screenPanel.half,.03])<body)return false
    return stands.every(o=>box(p,o.p,[o.length/2,o.width/2])>body)
  }
  if(far(p,rooms.shop)<rooms.shop.floor-.3&&far(p,rooms.joy)>rooms.joy.r+.24){
    if(segment(p,counter.a,counter.b)<counter.r+body)return false
    return shelves.every(o=>hypot(u-o[0],v-o[1])>o[2]+.16)
  }
  return false
}
const hull=Object.values(rooms).map(o=>[o.c[0],o.c[2],sqrt(o.outer**2-(1.2-o.c[1])**2)+.04])
export function hallFloor(x,z,eye){
  if(x<154||x>190||z<108||z>153)return
  if(Number.isFinite(eye)&&(eye<.7||eye>3.6))return
  const [u,v]=toHall(x,z)
  if(onRoute(u,v))return FLOOR
  if(hull.some(([a,b,r])=>hypot(u-a,v-b)<r))return false
}
