// W11 EXPOメッセ「WASSE」館内の寸法と通行域。
// 枠は既設の外装 messe.js と同じ。u=正面に沿って北端0から南端-72.8、v=正面から外が正。
// 平面と断面は大阪府の催事資料 35頁（1px=0.0588m）を、外装の測量幅72.829mで換算した。
export const origin=[-350.07,-46.25],C=.9584706281176449,S=.2851912604477333
export const toWorld=(u,v)=>[origin[0]+S*u+C*v,origin[1]-C*u+S*v]
export const toLocal=(x,z)=>{const a=x-origin[0],b=z-origin[1];return [S*a-C*b,C*a+S*b]}
export const F=.03
// 内装の仕上げ面。北、南、奥、正面側。
export const north=-.36,south=-72.47,rear=-64.1,front=-8.2
export const mid=-36.45
export const doorsU=[-69.35,-45.35,-27.4,-3.35]
// 南から2番目が催事の入口、南端が退出、北端がホール1。-27.4 は開閉を確認できる写真がなく閉じておく。
export const opened=[true,true,false,true]
export const doorV=-1.283,passage=2.70
export const soffit=4.5,band=6.4,hang=3.5
export const face={north:-3.24,south:-69.6,rear:-60.8,front:-10.6}
// 屋根は外装の片流れの内側。トラスせい2.35m、格間は14。
export const deck=v=>9.79+.03187*(v+35.468)
export const chord=v=>deck(v)-2.35
export const panel=(front-rear)/14
export const bays=[-5,-4,-3,-2,-1,1,2,3,4,5].map(k=>mid+6.04*k)
export const nodes=Array.from({length:13},(_,i)=>rear+panel*(i+1))
// 床の配線ピット
export const lanes=[-3.24,-17.5,-31.8,-40.8,-55.1,-69.4],cross=[-48.06,-24.06]
// 側壁から出る設備の囲いと、閉じた扉 [中心, 幅]
export const cabinets=[[-52.4,-43.8],[-40.3,-31.8],[-28.4,-19.8]]
export const sideDoors=[[-61.45,2.6],[-58.1,2.4],[-53.6,1],[-42.3,1],[-29.7,1],[-18.6,1],[-14.05,2.4],[-10.05,2.6]]
export const frontDoors=[[-7.2,.9],[-17,.9],[-30.6,.9],[-34.2,1.8],[-38.6,1.8],[-41.6,.9],[-55.8,.9],[-65.6,.9]]
export const shutters=[-18.37,-54.4]
export const store={u0:-39.4,u1:-33.1,v:-60.8}
// 二つのホールの間。閉じた可動壁のうち、入口側の1枚分だけを空けて行き来させる（位置は推定）。
export const link=[-14.2,-8.6]

// ---- 代表の催事（会期中の「未来…ロボットWEEK」。対象日は資料で未確認）。配置は写真の見え方に合わせた推定 ----
export const title={u0:-51,u1:-43.1,v:-15.1,h:4.05}
export const theatre={u0:-50.5,u1:-36.62,v0:-49,v1:-26,h:3,gaps:[[-49.5,-46.5],[-40.4,-37.4]]}
export const screen={u0:-48.4,u1:-38.4,y0:.8,y1:4.85,v:-48.86}
export const stage={u0:-48.4,u1:-38.4,v0:-49,v1:-46.6,h:.3}
export const blue={u0:-60,u1:-54,v:-16.5,side:-19.5,h:3}
export const pier={u:-56.5,v0:-23.5,v1:-20.5,h:3.6}
export const care={u:-65.5,v0:-33,v1:-25,white:-28.3,wing:-62.3,h:3,r:2.75}
export const teal={u0:-64,u1:-55.5,v:-47,v1:-41.5,h:3.4,pier:-57.3}
export const info={u0:-67.6,u1:-65,v:-48.5,h:3}
export const pen={u0:-64,u1:-55,v0:-60,v1:-53.4}
export const bench={u:-61.9,v:-45.35,w:1.55,d:.75}
export const guide={u:-59.3,v:-45.3}
export const greeter={u:-51.35,v:-29.6}
// 帯の柱と、結ぶ順番
export const belts=[
  [[-52.5,-28.5],[-52.6,-29.7],[-52.5,-30.9],[-50.95,-31.1]],
  [[-62.9,-43.75],[-61.1,-43.7],[-59.4,-43.7],[-58.05,-44.1]],
  [[-62.45,-25.3],[-62.4,-27.2],[-63.4,-28.7]],
  [[-43.1,-4.1],[-43.1,-6.4]]
]

const loop=(u,U,v,V)=>[[u,v,U,v],[U,v,U,V],[U,V,u,V],[u,V,u,v]]
// [u1,v1,u2,v2,厚みの半分]
export const walls=[]
const wall=(a,b,c,d,t=.06)=>walls.push([a,b,c,d,t])
// 正面側の壁。通路の開口で切る。
{
  let left=south
  for(const c of doorsU){wall(left,front,c-passage,front,.02);left=c+passage}
  wall(left,front,north,front,.02)
}
for(const [a,b] of cabinets){for(const q of loop(south,south+.8,a,b))wall(...q,.01);for(const q of loop(north-.8,north,a,b))wall(...q,.01)}
for(const q of loop(store.u0,store.u1,rear,store.v))wall(...q,.01)
wall(mid,rear,mid,link[0],.08);wall(mid,link[1],mid,front,.08)
wall(title.u0,title.v-.2,title.u1,title.v-.2,.2)
{
  const t=theatre
  wall(t.u0,store.v,t.u0,t.v1)
  let left=t.u0
  for(const [a,b] of t.gaps){wall(left,t.v1,a,t.v1);left=b}
  wall(left,t.v1,mid,t.v1)
  wall(t.u0,stage.v1,mid,stage.v1,.05)
}
wall(blue.u0,blue.v,blue.u1,blue.v,.1);wall(blue.u0,blue.v,blue.u0,blue.side,.1)
wall(pier.u,pier.v0,pier.u,pier.v1,.2)
wall(care.u,care.v0,care.u,care.v1,.1);wall(care.u,care.v1,care.wing,care.v1,.1)
wall(teal.u0,teal.v,teal.u1,teal.v,.1);wall(teal.u1,teal.v,teal.u1,teal.v1,.1);wall(teal.u1,teal.v1,teal.pier,teal.v1,.12)
wall(info.u0,info.v,info.u1,info.v,.1)
for(const q of loop(pen.u0,pen.u1,pen.v0,pen.v1))wall(...q,.05)
for(const line of belts)for(let i=1;i<line.length;i++)wall(...line[i-1],...line[i],.05)
for(const line of belts)for(const [u,v] of line)wall(u,v,u,v,.17)
for(const w of walls){w.push(w[2]-w[0],w[3]-w[1]);w.push(w[5]**2+w[6]**2||1)}
// 展示物の足元 [u0,u1,v0,v1]。帯の内側へは囲いの外からも入れない。
export const solids=[
  [bench.u-1.0,bench.u+1.0,teal.v,bench.v+.55],[guide.u-.6,guide.u+.6,teal.v,guide.v+.6],
  [-62.9,-58.05,teal.v,-44.0],
  [greeter.u-1.05,theatre.u0,-30.95,-28.45],
  [care.u,-62.45,-28.45,care.v1],
  [info.u0+.2,info.u1-.2,info.v,info.v+1.15],
  [pen.u0,pen.u1,pen.v0,pen.v1],
  [stage.u0-2.2,mid,store.v,stage.v1],
  [-54.95,-54.45,-19.3,-18.8],[store.u0,store.u1,rear,store.v],
  ...cabinets.flatMap(([a,b])=>[[south,south+.8,a,b],[north-.8,north,a,b]])
]
export const body=.22
function hit(u,v){
  for(const [a,b,,,t,x,y,l] of walls){
    const k=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/l)),r=t+body
    if((u-a-k*x)**2+(v-b-k*y)**2<r*r)return true
  }
  for(const [a,b,c,d] of solids)if(u>a-body&&u<b+body&&v>c-body&&v<d+body)return true
  return false
}
// 建物の枠の中で、床の高さ・障害・対象外を決める。
export function level(u,v){
  if(u>0||u<-72.83||v<-64.6||v>-.55)return
  if(v>front){
    for(let i=0;i<4;i++){
      const a=Math.abs(u-doorsU[i])
      if(a>passage+.05)continue
      if(!opened[i])return v>-1.75?false:a<passage-body?F:false
      // 既設の扉の判定は v=-0.91 から外側。そこから先は外装の床へ渡す。
      if(v>-.9)return
      if(v>-2.45)return Math.abs(a-1.235)<.72?F:v>-1.0&&a<2.3?F:false
      if(i===1&&hit(u,v))return false
      return a<passage-body?F:false
    }
    return false
  }
  if(u>north-body||u<south+body||v<rear+body)return false
  return hit(u,v)?false:F
}
export function hallFloor(x,z,eye){
  if(!(x>-433&&x<-349&&z>-66&&z<25&&eye<4&&eye>-1))return
  return level(...toLocal(x,z))
}
