// P22 スイス館 4階のハイジカフェ。地上の入口、赤いホール、昇降機、4階の踊り場、店内の間取りと通行。
// 座標は地上階と同じ館内座標 (u,y,v)。u は館の右、v は前庭の方向。単位はm。
// 外壁・窓・上階の球は外装 swiss.dat の頂点、店内は2025年9月の来場者写真5枚を窓4つと球に合わせて解いた値。
import {toHall} from './hall-p22-plan.js'
const {hypot,min,max,abs,cos,sin,PI}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))

// 床と天井。4階の床は、1階と同じ窓台高0.93mと、写真の扉・卓・壁際の3通りが揃う高さ。
export const F1=.07,F4=11.48,CEIL1=2.66,CEIL4=13.74

// 地上の入口。後部棟の切欠きにある短い壁。t は壁沿い、n は屋外向き。
// 開口の幅と高さは、外装 swiss.dat がこの壁に持つ扉の輪郭（幅1.55m、上端2.28m）に合わせる。
export const entry=(()=>{
  const a=[-7.178,-11.439],b=[-6.099,-9.752],l=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],s0=.16,s1=1.708,s=(s0+s1)/2
  return {a,b,l,t,n:[-t[1],t[0]],s0,s1,m:[a[0]+t[0]*s,a[1]+t[1]*s],half:(s1-s0)/2,h:2.282,top:3.124}
})()
export const atEntry=(u,v)=>[(u-entry.m[0])*entry.n[0]+(v-entry.m[1])*entry.n[1],(u-entry.m[0])*entry.t[0]+(v-entry.m[1])*entry.t[1]]

// 地上の赤いホール。右奥の階段は関係者と避難の経路なので上がらせない。
// lit は前面の縦材ごしの明かり取り [左, 右, 下, 上, 横桟の高さ]
export const hall={u0:-7.06,u1:-.42,v0:-12.25,v1:-9.87,corner:-2.25,lit:[-5.75,-3.9,1.5,2.62,2.17]}
export const stair={u0:-1.62,u1:-.42,v:-11.42,rise:.19,tread:.27}
export const staffDoor={u0:-3.2,u1:-2.42,h:2.03}

// 昇降機。塔屋の中心 u=-4.55 に置く。扉は2枚とも右へ引く。かごの奥行きは推定。
export const cab={u0:-5.4,u1:-3.75,v0:-14.25,v1:-12.72,door0:-5.05,door1:-4.05,h:2.26,doorH:2.1}
export const liftWall=-12.25
// 扉の板の位置 v。[先に動く板, 遅れる板]。瑞訪03の開きかけの扉では、遅れる板が乗場の側に重なる。
export const leaves={hall:[-12.632,-12.600],car:[-12.668,-12.701]}

// 4階の踊り場。赤い扉は客席側の壁の前寄り。
export const landing={u0:-5.75,u1:-.37,v1:-9.83,lobby:-2.75,rail:-10.96}
// cap は腰壁の端に巻いた明るい板 [左, 右, 奥, 手前]（瑞訪04で辺を解いた値）
export const parapet={u0:-1.63,h:1.0,low:.78,cap:[-1.757,-1.31,-11.088,-10.953]}
export const heidi={u:-.25,v0:-10.95,v1:-10.03,h:1.95,slit:[-10.785,-10.64,.135,1.80]}
export const porthole={u:-2.27,y:1.11,r:.125}

// 店内の矩形部分と、前へ膨らむ球。
export const room={u0:-.13,u1:10.4,v0:-15.9,v1:-10.05,open:-9.65,jamb:8.6}
export const ball={c:[3.925,11.617,-10.145],r:4.62,film:4.66}
export const atrium={c:[3.78,-9.9],r:2.53}
// 球面の角度は、大きな円窓の軸からの開き θ と、上を0とする方位 φ（右が正）。単位は度。
const A=[0,.669,.743],up=[0,.743,-.669]
export function onBall(th,ph,r=4.56){
  const a=th*PI/180,p=ph*PI/180,s=sin(a),c=cos(a)
  return [ball.c[0]+r*s*sin(p),ball.c[1]+r*(c*A[1]+s*cos(p)*up[1]),ball.c[2]+r*(c*A[2]+s*cos(p)*up[2])]
}
// 円窓の環の飾り。葉と小旗はどちらも2025年8月12日の写真（瑞席11）にあり、9月17日の写真にはない。付いた日と外した日は分からない。
// 小旗は7月10日当日の有無が分からないので、既定では出さない。true にすると写真の位置へ左右1枚ずつ出る。
export const ringDecor={ivy:true,flags:false}
export const ring={axis:A,up,d:4.02,r:2.34}
// 写真08と05から球面へ戻した鉄骨。左右対称は、右側の3本が左と2度以内で揃うことから。
const side=[
  [[29,-49.5],[36,-51],[41.5,-52.4],[49.4,-55]],
  [[29.5,-47.5],[38,-43.8],[45.7,-41.2],[54.7,-38.4],[66.5,-35.5]],
  [[49.4,-55],[52.4,-60.5],[54.8,-67],[54.6,-74],[58,-84]],
  [[29.6,-126],[35,-118],[38.8,-98],[43.3,-82],[48.4,-68],[49.4,-55]],
  [[63,-122],[55.3,-112],[50.3,-95.3],[48.4,-78.6]],
  [[29.8,-131],[41,-136],[55,-139]]
]
export const beams=[...side,...side.map(l=>l.map(([a,p])=>[a,-p])),
  [[49.4,-55],[53.9,-46.3],[57.2,-38],[61.5,-28],[65.3,-16.6],[60.5,-2.4],[57.5,10.9],[56.5,22.8],[55.2,34],[49.4,55]],
  [[71.5,-30],[67.4,-22.2],[65.3,-16.6],[69.5,-11.5],[75.8,-3.3],[82,8]]]

// 後ろの窓。外装の開口そのまま。
export const windows=[[-.01,.94],[2,3.66],[4.98,6.64],[8.23,9.89]]
export const sill=12.41
export const posts=[[3.72,4.12],[6.7,7.05]]
export const columns=[[6.86,7.18,-10.02,-9.7],[-.13,.42,-9.95,-9.55]]

// 客席と什器。写真05・07・08は同じ日の同じ来場者。椅子の向きは角度（u から v へ）。
export const counter={a:[1.2,-12.88],b:[5.32,-12.88],r:.44,h:1.03}
export const cabinet=[-.13,.35,-12.35,-11.15,1.86]
export const bench={seat:3.6,back:4.08,top:4.26,h:.43,H:.93,from:9,to:173}
export const endPanel={u0:7.18,u1:8.4,v:-9.56,h:.72}
export const tables=[
  {p:[1.48,-9.03],r:.40,k:'wire'},{p:[3.3,-7.55],r:.36,k:'wire'},{p:[5.78,-8.92],r:.55,k:'wire'},{p:[6.1,-7.42],r:.35,k:'wire'},
  {p:[4.25,-8.92],r:.42,k:'high'},{p:[2.95,-10.1],r:.42,k:'high'},
  {p:[5.35,-11.5],r:.42,k:'legs'},{p:[8.18,-11.93],r:.39,k:'wire'},{p:[9.53,-12.1],r:.38,k:'wire'},
  {p:[9.4,-13.42],r:.38,k:'wire'},{p:[7.3,-13.12],r:.42,k:'legs'},{p:[8.25,-14.6],r:.40,k:'wire'}
]
const seat=(u,v,q,k='panton')=>({p:[u,v],a:Math.atan2(q[1]-v,q[0]-u),k})
const T=tables.map(t=>t.p)
export const seats=[
  seat(.93,-8.86,T[0]),seat(1.62,-8.42,T[0]),
  seat(2.72,-7.42,T[1]),seat(3.42,-6.98,T[1]),
  seat(5.32,-8.24,T[2]),seat(6.28,-8.28,T[2]),seat(6.43,-9.1,T[2]),
  seat(3.72,-8.72,T[4],'stool'),seat(4.42,-8.37,T[4],'stool'),seat(4.78,-9.1,T[4],'stool'),
  seat(2.62,-9.58,T[5],'stool'),seat(3.47,-9.86,T[5],'stool'),seat(2.42,-10.3,T[5],'stool'),
  seat(5.95,-11.42,T[6]),seat(4.76,-11.42,T[6]),
  // 右奥の3卓は写真05の画素から。卓8の奥側（看板と柱の前）は床が写っていて椅子はなく、壁との間には1脚ある
  seat(7.79,-12.12,T[7]),seat(8.55,-11.54,T[7]),
  seat(8.84,-12.36,T[8]),seat(9.95,-12.22,T[8]),
  seat(9.28,-12.96,T[9]),seat(9.42,-14.02,T[9]),
  seat(7.3,-13.74,T[10]),seat(6.86,-12.7,T[10]),
  seat(7.68,-14.75,T[11]),seat(8.3,-15.2,T[11]),
  ...[1.95,2.55,3.15,3.75,4.35,4.95].map(u=>seat(u,-12.02,[u,-13],'stool'))
]
// 赤い腰掛け。片仮名の「ス」の形で、店の側から正しく読める向き。輪郭・大きさ・置き場所は瑞別02を測り直した（幅50cm、高さ44cm、奥行37cm）。
// line は字の外周、cells は面を張るための分け方で、どちらも [右へ, 高さ]。
export const letters=[{p:[4.84,-7.14],a:2.48},{p:[4.19,-6.87],a:2.69}]
export const glyph={half:.187,reach:.31,
  line:[[-.235,.44],[.15,.44],[.15,.335],[.12,.335],[.115,.25],[.209,.20],[.25,.122],[.147,0],[.011,.13],[-.10,.045],[-.169,0],[-.254,.09],[-.118,.185],[-.062,.232],[-.02,.335],[-.235,.335]],
  cells:[[[-.235,.335],[.15,.335],[.15,.44],[-.235,.44]],[[-.02,.335],[-.062,.232],[.011,.13],[.115,.25],[.12,.335]],[[.011,.13],[-.062,.232],[-.118,.185],[-.254,.09],[-.169,0],[-.10,.045]],[[.115,.25],[.011,.13],[.147,0],[.25,.122],[.209,.20]]]}
export const lamps=[{p:[2.75,-10.5],y:13.78,a:.35},{p:[3.85,-10.8],y:14.12,a:1.2},{p:[5.12,-10],y:13.79,a:-.45}]
export const outlets=[[2.65,-12.16],[3.34,-12.39],[4.26,-12.38],[4.93,-12.16]]
export const spots=[[2.58,-12.84,.095],[1.36,-14,.07],[2.88,-13.93,.07],[3.88,-13.87,.06],[5.76,-14.18,.06],[5.26,-13.81,.06],[4.44,-13.02,.05],[8.39,-13.35,.06],[8.74,-10.77,.06],[8.83,-12.24,.06]]

// ---- 通行 ----
const body=.2
const inRect=(u,v,a,b,c,d)=>u>a&&u<b&&v>c&&v<d
function segment(u,v,a,b){
  const x=b[0]-a[0],y=b[1]-a[1],t=clamp(((u-a[0])*x+(v-a[1])*y)/(x*x+y*y))
  return hypot(u-a[0]-t*x,v-a[1]-t*y)
}
// 後部棟の地上階の外形。外装の壁の頂点から取った。
const block=[-10.82,10.72,-16.09,-9.76]
// 地上。屋外の歩行格子から短い壁の扉を通ってホールへ。館内と無関係な所は undefined。
// 歩行格子は棟の東の壁が開いているため、ホール以外の棟内（店の下の関係者区画）はここで閉じる。
export function lower(u,v){
  if(u<block[0]||u>block[1]||v<block[2]||v>-8.6)return
  const [s,w]=atEntry(u,v)
  if(s>-.45&&s<1.25&&abs(w)<entry.half-.24)return F1*clamp((1.25-s)/.9)
  if(s>-.06&&v>-11.6)return
  if(v>block[3])return
  if(s<-.36&&inRect(u,v,hall.u0+.22,hall.u1-.22,hall.v0+.2,hall.v1-.22)){
    if(u>stair.u0-.2&&v<stair.v+.22)return false
    return F1
  }
  return false
}
// 椅子は人が横を抜けると少し動くので、体の幅を狭めに見る
const chairs=seats.map(s=>[...s.p,s.k==='stool'?.27:.31])
const rounds=[...tables.map(t=>[...t.p,t.r+.15]),...letters.map(s=>[...s.p,glyph.reach+.13]),...chairs]
// 最後の2つは冷蔵の棚と、右の壁際の自立看板。看板の裏は行き止まりなので壁まで閉じる
const boxes=[[...columns[0]],[...columns[1]],[-.13,.35,-12.35,-11.15],[6.9,7.65,-15.9,-15.35],[9.35,room.u1,-11.2,room.v1]]
export function dining(u,v){
  const d=hypot(u-ball.c[0],v-ball.c[2])
  if(!(d<bench.seat-body&&v>-10.32)&&!inRect(u,v,room.u0+.22,room.u1-.24,room.v0+.35,-10.27))return false
  // 厨房と、その両脇から入る所
  if(segment(u,v,counter.a,counter.b)<counter.r+body)return false
  if(v<-12.4&&u<1.1||v<-12.88&&u<6.95)return false
  if(boxes.some(([a,b,c,e])=>inRect(u,v,a-body,b+body,c-body,e+body)))return false
  return rounds.every(([a,b,r])=>hypot(u-a,v-b)>r)
}
export function upper(u,v){
  if(u<-10.9||u>10.9||v<-16.3||v>-5)return
  if(inRect(u,v,-1.4,.5,-10.75,-10.25))return F4
  if(u<heidi.u){
    if(inRect(u,v,landing.u0+.22,landing.lobby-.2,liftWall+.2,landing.v1-.22))return F4
    if(inRect(u,v,landing.lobby-.3,-1.3,landing.rail+.2,landing.v1-.22))return F4
    return false
  }
  return dining(u,v)?F4:false
}

// 昇降機の動き。客が呼べるのは地上と4階だけ。2階・3階には止めない。
// かごの高さをそのまま床として返すので、共通の歩行を変えずに乗って昇れる。
// 目の位置は足元より少し遅れて届く。戸口にいるかどうかは、床を尋ねられた事実（hold）で決め、
// 人がいる戸口の床が消えないようにする。
export function elevator(){
  const s={y:F1,from:F1,to:F1,phase:'rest',clock:0,last:null,open:[0,0],rider:false,served:false,way:0,hold:false,asked:undefined}
  const near=(p,q,r)=>abs(p-q)<r,Y=[F1,F4],mid=(cab.door0+cab.door1)/2
  const inside=(u,v,m=0)=>u>cab.u0+m&&u<cab.u1-m&&v>cab.v0+m&&v<cab.v1-m
  const swing=(i,to,dt)=>{s.open[i]+=max(-dt/1.5,min(dt/1.5,to-s.open[i]))}
  function start(to){s.phase='move';s.clock=0;s.from=s.y;s.to=to;s.way=Math.sign(to-s.y)}
  function update(u,v,h,seconds){
    const dt=s.last===null?0:min(.1,max(0,seconds-s.last))
    // 読み直した直後に人がかごの中にいれば、その高さから再開する。
    if(s.last===null&&inside(u,v,-.4)){
      const i=s.asked??(near(h,F4,1)?1:near(h,F1,1)?0:-1)
      if(i>=0){s.y=Y[i];s.open[i]=1}
      else{s.y=clamp(h,F1,F4);start(F4)}
    }
    s.last=seconds
    const here=near(s.y,F4,.01)?1:near(s.y,F1,.01)?0:-1,hold=s.hold
    s.hold=false
    const aboard=inside(u,v,-.02)&&near(h,s.y,.8)
    s.rider=aboard&&!hold&&v<cab.v1-.24
    s.clock+=dt
    if(s.phase==='move'){
      const span=abs(s.to-s.from),t=min(1,s.clock/(aboard?max(1,span/1.02):4))
      s.y=s.from+(s.to-s.from)*t*t*(3-2*t)
      if(t===1){s.y=s.to;s.phase='rest';s.clock=0;s.way=0;s.served=aboard}
      return
    }
    // 戸口に人がいる間は閉めない。閉まりかけなら開け直す。
    if(hold){s.phase='rest';s.clock=0;swing(here,1,dt);return}
    if(s.phase==='shut'){
      swing(here,0,dt)
      if(s.open[here]===0)start(Y[1-here])
      return
    }
    if(!aboard)s.served=false
    if(s.rider&&!s.served){
      swing(here,1,dt)
      if(s.open[here]<1)s.clock=0
      if(s.clock>1.2){s.phase='shut';s.clock=0}
      return
    }
    if(!s.rider)s.clock=0
    const calls=i=>near(h,Y[i],1.2)&&hypot(u-mid,v-liftWall)<2.7&&v>cab.v1-.1&&(i?u<-1.2:u<-1.7)
    if(calls(1-here)){
      swing(here,0,dt)
      if(s.open[here]===0)start(Y[1-here])
      return
    }
    swing(here,aboard||calls(here)?1:0,dt)
    s.open[1-here]=0
  }
  // かごの床と両階の戸口。閉まった扉は通さない。
  function floor(u,v,h){
    if(u<cab.u0-.3||u>cab.u1+.3||v<cab.v0-.3||v>liftWall+.2)return
    const i=h>(F1+F4)/2?1:0,still=s.last===null
    const gate=u>cab.door0+.18&&u<cab.door1-.18
    const ajar=()=>{
      if(still)return true
      if(!(s.open[i]>.8&&s.phase!=='move'&&near(s.y,Y[i],.01)&&near(h,s.y,.8)))return false
      return s.hold=true
    }
    if(inside(u,v,-.001)){
      if(u<cab.u0+.2||u>cab.u1-.2||v<cab.v0+.2)return false
      if(still){s.asked=i;return Y[i]}
      if(!near(h,s.y,.8))return false
      if(v>cab.v1-.2&&!(gate&&ajar()))return false
      return s.y
    }
    if(v<=cab.v1||!gate)return false
    return ajar()?Y[i]:false
  }
  // 表示器の階。通過する階も数える。
  const level=()=>s.y<2?1:s.y<5.9?2:s.y<9.8?3:4
  return {state:s,update,floor,level}
}
export function cafeFloor(lift){
  return (x,z,eye)=>{
    const [u,v]=toHall(x,z)
    if(u<-10.9||u>10.9||v<-16.3||v>-5)return
    const h=Number.isFinite(eye)?eye-1.67:F1
    const car=h>-.6&&h<F4+1.6?lift.floor(u,v,h):undefined
    if(car!==undefined)return car
    if(h>-.6&&h<1.4)return lower(u,v)
    if(h>F4-.9&&h<F4+1.6)return upper(u,v)
  }
}
// 見えている場所。'hall' は地上、'cab' は昇降中、'cafe' は4階。
export function place(u,v,y){
  if(u>-6.4&&u<10.8&&v>-16.2&&v<-5.2&&y>F4-.4&&y<16.6)return 'cafe'
  if(u>cab.u0-.2&&u<cab.u1+.2&&v>cab.v0-.2&&v<cab.v1+.1&&y>3.4&&y<F4)return 'cab'
  if(y>-.5&&y<4.4&&hypot(u-entry.m[0],v-entry.m[1])<8.5&&v<-3.5)return 'hall'
  return ''
}
