// P15 ベトナム館の平面と通行判定。立体（hall-p15-room.js）と歩行の両方がこの寸法を使う。
// 館内座標は u=正面から見て右、d=正面の外壁から奥、y=上。単位m。
// 棟47の正面（model/sills.json の P14）の原点と法線を使い、三館並びの中央の区画（幅12.19m、奥行25.89m）に合わせる。
// 開口（u 3.62-5.98、6.21-8.57、奥行2.02、高さ2.98）と背面は既存モデルの実測。間仕切りは会期中の写真の見え方から求めた推定。
export const origin=[296.75392,25.38561],normal=[.2849802,-.9585334],bay=12.194
export const WIDTH=12.194,DEPTH=25.89,LEVEL=.012,HEIGHT=3.55,ROOF=6.9
export const doors=[[3.62,5.98],[6.21,8.57]],RECESS=2.02
export function world(u,y,d){
  const a=u+bay
  return [origin[0]+normal[1]*a-normal[0]*d,y,origin[1]-normal[0]*a-normal[1]*d]
}
export function local(x,z){
  const dx=x-origin[0],dz=z-origin[1]
  return [normal[1]*dx-normal[0]*dz-bay,-(normal[0]*dx+normal[1]*dz)]
}
export const arc=(u,d,r,from,to,n=14)=>Array.from({length:n+1},(_,i)=>{
  // 角度は奥(+d)を0度、右(+u)を正とする。
  const t=(from+(to-from)*i/n)*Math.PI/180
  return [u+r*Math.sin(t),d+r*Math.cos(t)]
})
// 54民族の壁とロゴの壁は同じ円の弧。間の隙間から水上舞台へ入る。
export const lobby=[5.9,3.4,3.9]
export const ethnic=arc(...lobby,-58,-18,12)
export const emblem=arc(...lobby,6,52,13)
export const drum={u:5.62,d:5.2,r:.74}
// 舞台の間。左から美術の壁、衣装、LED、舞台裏の街並みの壁画。
export const theatre=[6.6,9.6,3.75]
export const scene=arc(...theatre,-75,47,28)
export const artWall=[[4.69,7.27],[3.72,7.55],[3.08,8.15],[2.93,9.1],[2.978,10.57]]
export const pool={u:7.72,d:10.86,a:1.68,b:1.36,yaw:-.13}
export const screens=[[10.55,6.95],[10.55,11.55]]
// 中央の島。内側が技術革新の部屋、外側は金色の柱、宝飾、都市パネル。
export const island=[6.4,16.65,2.9]
export const roomR=2.42
// 技術の部屋の開口は通路側（角度 95〜150度）。開口の右は通路へ膨らむ金色の壁。
export const gold=arc(8.55,17.35,1.15,165,20,14)
const room=arc(...island.slice(0,2),roomR,150,455,40)
// 都市の画面の下の白い台、灯具会社の展示台
const benches=[[arc(6.4,16.65,3.15,-104,-12,20),.27],[arc(6.4,16.65,2.2,182,246,14),.22]]
// 料理店の壁。通路の方へ少し開いた向き。
export const stall=[[1.5,22.6],[2.75,25.2]]
export const trainWall=[[2.42,5.42],[2.32,7.4],[2.33,10.5]]
export const craftWall=[[2.33,10.5],[2.42,11.5],[2.66,12.6],[3.04,13.7],[3.22,14.25]]
export const paperWall=[[3.22,14.25],[3.56,15.95]]
export const cities=arc(...island,-104,-12,20)
export const jewelry=arc(...island,-12,52,14)
export const boats=[[12.02,16.75],[11.98,18.2],[11.74,19.7],[11.15,21.15],[10.2,22.3],[9.1,22.95]]
export const relations=[[9.1,22.95],[7.6,23.1],[6.1,23.02],[5.05,22.72],[4.35,22.25],[4.02,21.85],[3.98,22.35],[4.05,25.7]]
export const corner=[[.1,17.6],[.14,19.4],[.36,20.9],[.86,22],[1.46,22.62]]
// 卓、棚、器具。[u,d,幅,奥行,向き] の長方形と [u,d,半径] の円。
const boxes=[
  [1.75,2.78,2.95,.72,0],[.21,6.75,.32,6.5,0],
  [11.9,14.85,.42,3.5,0],[11.16,18.9,.86,2.5,.24],
  [.46,18.9,.72,4.05,0],[.42,15.3,.58,2.3,0],
  [1.05,21.35,.7,1.1,.62],
  [3.55,18.05,.46,1.9,.28],[4.55,19.35,1.55,.42,.72],
  [8.02,19.62,1.05,.75,-.6],[9.62,15.72,.42,.42,.5],
  [10.55,3.95,2.2,.62,-.5],
  [5.35,12.42,3.2,1.25,0],[3.62,11.3,1.2,1.7,-.6],
  [3.42,9.4,.56,.62,0],[9.44,11.98,.4,.44,0]
]
const rounds=[
  [drum.u,drum.d,drum.r],[3.93,1.72,.28],[5.35,10.95,.5],[4.3,10.55,.42],
  [8.5,14.26,.24],[11.6,17.45,.3],[5.95,16.7,.55],[7.05,7.62,.1]
]
const partitions=[
  [ethnic,.2],[emblem,.2],[scene,.16],[artWall,.14],[trainWall,.12],[craftWall,.3],[paperWall,.12],
  [cities,.12],[jewelry,.12],[screens,.16],[boats,.1],[relations,.1],[corner,.08],
  [arc(6.4,16.65,2.9,-104,-222,24),.14],[room,.04],[gold,.1],...benches,[stall,.3]
]
// 壁の裏側など、床が見えても人が入れない閉じた部分。
const solids=[
  [...trainWall,...craftWall,...[...scene.slice(0,10)].reverse(),...[...artWall].reverse(),...[...ethnic].reverse()],
  [...scene.slice(6),[9,14],[3.4,14.6]],
  [[0,20.5],[.36,20.9],[.86,22],[1.46,22.62],[2.75,25.2],[2.8,25.8],[0,25.8]],
  [...gold,...arc(...island.slice(0,2),roomR,52,95,8)],
  [[4.05,25.7],[3.98,22.35],[4.02,21.85],[5.05,22.72],[6.1,23.02],[9.1,22.95],[10.2,22.3],[11.15,21.15],[11.74,19.7],[11.98,18.2],[12.2,18],[12.2,25.8]]
]
const inside=(points,u,d)=>{
  let hit=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[x,y]=points[j]
    if(b>d!==y>d&&u<(x-a)*(d-b)/(y-b)+a)hit=!hit
  }
  return hit
}
export {boxes,rounds,partitions}
function near(points,u,d,limit){
  let best=limit
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],x=points[i][0]-a,z=points[i][1]-b
    const t=Math.max(0,Math.min(1,((u-a)*x+(d-b)*z)/(x*x+z*z)))
    best=Math.min(best,Math.hypot(u-a-t*x,d-b-t*z))
  }
  return best
}
// 最寄りの壁・什器の表面までの距離。床の接地影と歩行の余裕に共用する。
export function clearance(u,d,limit=2){
  let best=limit
  best=Math.min(best,u-.1,WIDTH-.1-u,DEPTH-.12-d)
  for(const [points,half] of partitions)best=Math.min(best,near(points,u,d,limit+half)-half)
  for(const [cu,cd,r] of rounds)best=Math.min(best,Math.hypot(u-cu,d-cd)-r)
  for(const [cu,cd,w,l,yaw] of boxes){
    const x=u-cu,z=d-cd,c=Math.cos(yaw),s=Math.sin(yaw)
    const p=Math.abs(c*x+s*z)-w*.5,q=Math.abs(-s*x+c*z)-l*.5
    best=Math.min(best,Math.hypot(Math.max(0,p),Math.max(0,q))+Math.min(0,Math.max(p,q)))
  }
  const c=Math.cos(pool.yaw),s=Math.sin(pool.yaw),x=u-pool.u,z=d-pool.d
  const k=Math.hypot((c*x+s*z)/pool.a,(-s*x+c*z)/pool.b)
  best=Math.min(best,(k-1)*pool.b)
  if(d<RECESS+.15){
    // 前面の左右は店と受付の奥行き。扉の列は開口の間だけ抜ける。
    for(const w of [3.56,6.095,8.63])best=Math.min(best,d<RECESS?Math.abs(u-w)-(w===6.095?.115:.06):Math.hypot(Math.max(0,Math.abs(u-w)-.1),d-RECESS))
  }
  return best
}
export const RADIUS=.24
// 数値=床の高さ、false=壁や展示、undefined=この館の外。
export function hallFloor(x,z,eye){
  if(!(x>266&&x<288&&z>14&&z<52))return
  const [u,d]=local(x,z)
  if(u<0||u>WIDTH||d>DEPTH+.3)return
  if(Number.isFinite(eye)&&(eye<.6||eye>3.2))return
  const door=doors.find(([a,b])=>u>a&&u<b)
  if(d<0){
    // 庇の下から扉までの直線だけを館の床として扱う。列の柵と外の舗装は既存の判定に任せる。
    if(d<-.75||!door)return
    return u>door[0]+RADIUS&&u<door[1]-RADIUS?LEVEL:undefined
  }
  if(d<RECESS&&u<3.62)return false
  if(solids.some(p=>inside(p,u,d)))return false
  return clearance(u,d,RADIUS+.01)>=RADIUS?LEVEL:false
}
