// L08 の寸法と歩行面。u,v は館内座標（m）、高さは会場の Y。
// 「面」は既存建物の面、「写」は竣工・来場写真からの逆算、「推」は写真に写らない間取りの推定。
const rad=Math.PI/180
export const GROUND=.03
export const ROOM=.49          // 面: 受付棟の扉の下端
export const DECK=1.0          // 写: 熱室の扉箱の天端2.90mから有効高1.85〜1.95mを引いた値、階段6段
export const TERRACE=1.50      // 写: 天幕の下で椅子が載る面。竣工写真11・18でラウンジの膜の下端とほぼ同じ高さ
export const BLOOM=1.475       // 面: ラウンジの膜の下端1.465m
export const heat={u:24.10,v:9.23,door:-157,floor:DECK}
export const bath={u:16.96,v:9.30,rim:1.14,water:1.07,bed:.06}
export const lounge={u:5.19,v:9.41,floor:BLOOM}
export const wall={v:11.34,u0:30.99,u1:45.10,in0:31.07,in1:45.02,back:5.59,front:11.26}
export const rooms={
  men:[31.07,34.58],women:[34.66,40.36],shop:[40.44,45.02]
}
// 面: 扉の位置。open は通れる扉。
export const doors=[
  {u0:32.46,u1:33.22,top:2.29},
  {u0:33.76,u1:34.55,top:2.26,open:'men'},
  {u0:34.70,u1:35.49,top:2.26,open:'women'},
  {u0:36.19,u1:36.96,top:2.45},
  {u0:37.08,u1:37.84,top:2.45},
  {u0:40.80,u1:41.56,top:2.27},
  {u0:43.00,u1:44.73,top:2.33,open:'shop'}
]
export const passage={v0:11.42,mid:12.65,v1:13.95,noren:39.7,top:39.1,foot:45.3,end:45.6,down:37.0,exit:31.7,landing:32.2}
// 写: 海側から水風呂へ上がる階段。e は上る向き、f は幅の向き。
export const stairs={foot:[20.55,11.70],top:[18.92,10.95],half:.85,count:6}
export const ramp=[[18.8,12.02],[19.0,12.98],[11.0,11.40],[11.2,10.42]]
export const seaSteps={u0:8.95,u1:10.35,v:11.40,count:7,run:.26}
// 写: 竣工写真11・18。床は折れ面でラウンジへ緩やかに上がり、敷居はほぼ平ら。段は無い。
export const rise={u0:13.6,u1:10.6,top:1.40}
export const deckAt=u=>DECK+(rise.top-DECK)*Math.min(1,Math.max(0,(rise.u0-u)/(rise.u0-rise.u1)))
export const terrace={u0:8.75,u1:15.0,v0:2.42,v1:5.35,slope:.72}
export const tent={u0:8.6,u1:21.1,v0:2.35,v1:5.35}
const arc=(c,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*rad;return [c.u+Math.cos(t)*r,c.v+Math.sin(t)*r]})
export const deckLoop=[
  [8.35,2.35],[21.2,2.35],[21.2,5.62],...arc(heat,3.46,-130,-188,8),
  [19.28,10.18],[18.56,11.72],[11.2,10.42],[11.0,11.40],[8.35,11.40]
]
export const chairs=[10.0,10.95,11.9,12.85].map(u=>[u,4.15])
// 空中写真では車道の縁石、防護柵、植え込みが v=13.1 より海側に並ぶ。寝椅子はその内側。
export const loungers=[7.9,11.4,12.5,13.6].map(u=>[u,12.75])
export const beds=Array.from({length:10},(_,i)=>18+36*i)
// 写: 竣工写真20の根元と先端の6点から逆算。60度ごとの六枠のうち、長棟側の一枠を入口として空ける。
export const petals=[-30,30,90,150,210]
// 写: 水風呂の縁。骨の前でくびれ、骨の間で外へふくらみ、入口側は厚い一枚になる。s は 0=内側、1=外側。
export function poolEdge(a,s){
  const t=Math.abs(((a/rad+90)%360+540)%360-180),k=Math.pow(Math.abs(Math.sin(3*t*rad)),.6)
  const w=Math.min(1,Math.max(0,(t-46)/9)),m=w*w*(3-2*w)
  const inner=.92+(.75+.25*k-.92)*m,outer=1.29+(.93+.27*k-1.29)*m
  return inner+(outer-inner)*s
}

function inside(loop,x,y){
  let hit=false
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const [a,b]=loop[i],[c,d]=loop[j]
    if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
  }
  return hit
}
const near=(x,a,b)=>x>=a&&x<=b
const around=(u,v,c)=>[Math.hypot(u-c.u,v-c.v),Math.atan2(v-c.v,u-c.u)/rad]
const turn=a=>((a%360)+540)%360-180
const body=.17

// 扉箱の軸に沿う距離と左右のずれ。
export function portalAt(u,v){
  const c=Math.cos(heat.door*rad),s=Math.sin(heat.door*rad),a=u-heat.u,b=v-heat.v
  return [a*c+b*s,-a*s+b*c]
}
export const apothem=(u,v)=>{
  let best=-9
  for(let i=0;i<10;i++){const t=(heat.door+36*i)*rad;best=Math.max(best,(u-heat.u)*Math.cos(t)+(v-heat.v)*Math.sin(t))}
  return best
}
function hot(u,v){
  const [r]=around(u,v,heat)
  if(r>4.2)return
  const [along,side]=portalAt(u,v)
  if(along>1.3&&along<4.12&&Math.abs(side)<.5)return Math.abs(side)<.33?DECK:false
  const q=apothem(u,v)
  if(q<1.62-body)return r>.46+body?DECK:false
  return r<3.62?false:undefined
}
function cold(u,v){
  const [r]=around(u,v,bath)
  return r<1.62?false:undefined
}
function bloom(u,v){
  const [r,a]=around(u,v,lounge)
  if(r>4)return
  if(r>3.12){
    if(Math.abs(v-lounge.v)<.40&&u>lounge.u)return BLOOM
    // 膜の外側の縁。入口の幅だけは床へ渡す。
    return r<3.95?false:undefined
  }
  if(r<.62+body)return false
  for(const t of beds){
    const d=turn(a-t)*rad,x=r*Math.cos(d),y=r*Math.sin(d)
    if(x>1.38&&x<1.78&&Math.abs(y)<.25)return false
    if(x>1.3&&x<3.1&&Math.abs(y)<.38)return BLOOM+.06
  }
  return BLOOM
}
function flight(u,v){
  const {foot,top,half,count}=stairs,x=top[0]-foot[0],y=top[1]-foot[1],len=Math.hypot(x,y)
  const a=((u-foot[0])*x+(v-foot[1])*y)/len,b=(-(u-foot[0])*y+(v-foot[1])*x)/len
  if(a<0||a>len||Math.abs(b)>half)return
  if(Math.abs(b)>half-.12)return false
  const run=len/(count-1),i=Math.min(count-1,Math.floor(a/run)+1)
  return GROUND+(DECK-GROUND)*i/count
}
function slope(u,v){
  if(!inside(ramp,u,v))return
  const [a,b]=[[(ramp[0][0]+ramp[1][0])/2,(ramp[0][1]+ramp[1][1])/2],[(ramp[2][0]+ramp[3][0])/2,(ramp[2][1]+ramp[3][1])/2]]
  const x=b[0]-a[0],y=b[1]-a[1],t=((u-a[0])*x+(v-a[1])*y)/(x*x+y*y)
  return GROUND+(deckAt(11.1)-GROUND)*Math.min(1,Math.max(0,t))
}
function toSea(u,v){
  const s=seaSteps,len=(s.count-1)*s.run
  if(!near(u,s.u0,s.u1)||v<s.v||v>s.v+len)return
  if(u<s.u0+.1||u>s.u1-.1)return false
  return rise.top-(rise.top-GROUND)*(Math.floor((v-s.v)/s.run)+1)/s.count
}
function platform(u,v){
  // 椅子の段。海側と北側は斜めの面で床へ下りる。
  const t=terrace,d=Math.max(0,v-t.v1,u-t.u1),y=deckAt(u)
  if(u>=t.u0&&v>=t.v0&&d<t.slope)return y+(TERRACE-y)*(1-d/t.slope)
  return y
}
function onDeck(u,v){
  if(!inside(deckLoop,u,v))return
  // 天幕の背面・妻面、手すり枠、シャワー、椅子。
  if(v<tent.v0+.5||(u<tent.u0+.25&&v<tent.v1+.1)||(u>tent.u1-.25&&v<tent.v1+.1))return false
  if(near(u,19.15,20.5)&&near(v,9.55,10.3)&&Math.abs((v-9.75)-(20.35-u)*.4)<.2)return false
  for(const [a,b] of [[20.72,5.45],[19.55,5.38],[8.6,5.35]])if(Math.hypot(u-a,v-b)<.24)return false
  for(const [a,b] of chairs)if(Math.abs(u-a)<.42&&Math.abs(v-b)<.5)return false
  if(u<8.75&&v<5.6)return false
  // 斜路とラウンジ側へ落ちる端。段と斜路の口は開ける。
  if(v>11.40-body&&!near(u,seaSteps.u0+.1,seaSteps.u1-.1))return false
  if(u>11.2&&u<18.56){const edge=10.42+(u-11.2)*(11.72-10.42)/(18.56-11.2);if(v>edge-body)return false}
  return platform(u,v)
}
function indoor(u,v){
  // 受付棟の海側の壁に開く三つの扉。
  if(v>wall.front-.02){
    for(const d of doors)if(d.open&&near(u,d.u0+.12,(d.open==='shop'?43.86:d.u1)-.08))return ROOM
    return false
  }
  for(const [name,[a,b]] of Object.entries(rooms)){
    if(!near(u,a+body,b-body))continue
    if(v<wall.back+body)return false
    for(const q of furniture[name])if(near(u,q[0]-body,q[1]+body)&&near(v,q[2]-body,q[3]+body))return false
    return ROOM
  }
  return false
}
// 推: 家具の占有範囲 [u0,u1,v0,v1]。描画と通行で共用する。
export const furniture={
  shop:[[44.55,45.02,5.95,10.35],[41.45,44.45,5.59,5.98],[40.44,41.08,6.4,9.9]],
  women:[[39.92,40.36,5.95,9.55],[34.66,37.62,5.59,6.66],[38.05,39.75,5.59,6.08],[37.2,38.6,8.15,8.55],[34.66,35.0,7.4,8.9]],
  men:[[31.07,31.52,6.95,10.4],[31.75,34.58,5.59,6.62],[34.08,34.58,7.2,8.9],[32.3,33.4,8.35,8.72]]
}
function corridor(u,v){
  const p=passage
  if(v>p.v1-.12)return false
  // 壁際は開いた扉の幅だけを敷居として通す。受付のガラス扉は壁側へ開いている。
  if(v<p.v0+body&&!doors.some(d=>d.open&&near(u,d.u0+.12,(d.open==='shop'?43.86:d.u1)-.08)))return false
  if(near(u,42.05,43.08)&&v<11.86)return false
  if(u<p.exit)return GROUND
  // 斜路の両脇の段差は越えない。
  if(v>p.mid){
    if(u>p.top)return ROOM-(ROOM-GROUND)*Math.min(1,(u-p.top)/(p.foot-p.top))
    if(u<p.down)return GROUND+(ROOM-GROUND)*(u-p.exit)/(p.down-p.exit)
    return ROOM
  }
  if(u<p.landing)return GROUND+(ROOM-GROUND)*(u<p.landing-.25?1:2)/3
  if(u>p.end-.3)return u>p.end?GROUND:GROUND+(ROOM-GROUND)/3
  if(u>p.end-.6)return GROUND+(ROOM-GROUND)*2/3
  return ROOM
}
function yard(u,v){
  // 熱室の海側を回る樹脂舗装と、寝椅子の並ぶ舗装。植え込み側は通さない。
  if(u>18.7){
    if(u>30.9)return
    if(v>13.0||v<11.0)return false
    if(u>29.5&&v<11.5)return false
    return GROUND
  }
  if(near(u,7.2,14.2)&&v>(u>8.95&&u<10.35?12.7:12.1)&&v<13.08){
    for(const [a,b] of loungers)if(Math.abs(u-a)<.42&&Math.abs(v-b)<.92)return false
    return GROUND
  }
  if(near(u,8.95,10.35)&&v>=12.7&&v<13.1)return GROUND
}
// 会場の X,Z と目の高さから、床の高さ・通れない(false)・対象外(undefined) を返す。
export function level(u,v){
  if(u<.9||u>46.0||v<2.2||v>15.6)return
  if(u>=30.9){
    if(v<5.45||v>14.12||(u>45.1&&v<11.38))return
    return v<wall.v?indoor(u,v):corridor(u,v)
  }
  if(u>21.35&&v<5.2)return
  const c=hot(u,v);if(c!==undefined)return c
  const w=cold(u,v);if(w!==undefined)return w
  const b=bloom(u,v);if(b!==undefined)return b
  const s=flight(u,v);if(s!==undefined)return s
  const r=slope(u,v);if(r!==undefined)return r
  const t=toSea(u,v);if(t!==undefined)return t
  const d=onDeck(u,v);if(d!==undefined)return d
  const y=yard(u,v);if(y!==undefined)return y
  return false
}
