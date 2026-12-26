// P13 フェスティバル・ステーションの平面と通行判定。立体と歩行の両方がこの寸法を使う。
// 館の座標は u=奥の妻壁から正面（光の広場側）へ、y=上、s=棟の中心線から搬入口側へ。単位m。
// 協会の利用ガイド（2025年2月）8〜20頁の平面・断面・照明図を、既存外殻 55.016×22.47m に重ねて読んだ値。
export const X0=180.94017,Z0=43.67002,CA=.84179,SA=.5398052
export const toWorld=(u,s)=>[X0+CA*u+SA*s,Z0-SA*u+CA*s]
export const toHall=(x,z)=>[CA*(x-X0)-SA*(z-Z0),SA*(x-X0)+CA*(z-Z0)]
export const YAW=Math.atan2(SA,CA)
// 1FLは建物角の地盤より60mm高いが、戸口まで1/100で上がるため敷居では約30mmになる。
export const FL=.03
export const FACE=55.016,HALF=11.235,INNER=11.095
// 通り芯 Y1〜Y11。間隔5.4m。
export const axis=k=>.508+5.4*k
export const deck=s=>7.47-.0463*Math.abs(s)
// 入口①②。既存外殻で扉の面だけが独立している範囲。[s0,s1,上端]
export const ENTRY=[[-9.565,-6.765,3.17],[6.625,9.425,3.11]]
// 赤と黒の仕切り幕と入口③④（W2100×H2400）、倉庫、操作卓。
export const VEIL=[36.68,36.98],GATE=[2.85,4.95,2.4],STORE=[34.56,36.62,5.165,10.12],DESK=[34.56,35.58,3.01]
// 舞台。黒幕、LED、主舞台、袖、スピーカーの足場。
export const BACK=7.74,LED=9.07,STAGE=[9.09,15.42,5.4,.9],WING=[9.09,11.82,7.2],STEP=.9
export const TOWER=[12.94,14.49,5.52,7.42],WEIGHT=[11.95,12.92]
// 前室のブース。奥行3.05m、間口2.97mが片側4区画ずつ。
// 間仕切りは図の実線だけ。入口①側は手前3区画、入口②側は手前2区画が共同で使う続き間。
export const STALL={u0:36.98,w:2.97,n:4,in:6.61,out:9.66,walls:{'-1':[0,3,4],1:[0,2,3,4]}}
// 客席。8席×3列群。前6列、通路、後6列、最後の2列は中央4席だけで両脇が車いす席。
export const rows=[...Array.from({length:6},(_,i)=>18.02+i),...Array.from({length:8},(_,i)=>24.82+i)]
export const blocks=[-6,0,6]
export function seats(){
  const list=[]
  rows.forEach((u,j)=>{for(const c of blocks)for(let i=j<12?0:2;i<(j<12?8:6);i++)list.push([u+.24,c+(i-3.5)*.6])})
  return list
}
export const wheelchairs=blocks.flatMap(c=>[[31.55,c-1.95],[31.55,c+1.95]])
// 広場の体験型イベントブース①②。[中心u,中心s,向き]。向きは正面の法線の角度で、0が+u、-90度が-s。
export const CABINS=[{u:59.612,s:-.002,f:[1,0]},{u:64.11,s:15.016,f:[0,-1]}]
export const CABIN={half:2.6,depth:1.24,floor:.55,top:2.96,open:.96}
// 正面を手前(b)、正面へ向かって右手を a とする。
export const cabinToHall=(c,a,b)=>[c.u+c.f[0]*b+c.f[1]*a,c.s+c.f[1]*b-c.f[0]*a]
export const hallToCabin=(c,u,s)=>{const p=u-c.u,q=s-c.s;return [c.f[1]*p-c.f[0]*q,c.f[0]*p+c.f[1]*q]}

const R=.25
// 立ち入れない範囲。[u0,u1,s0,s1]。体の半径は判定側で加える。
const both=(u0,u1,a,b)=>[[u0,u1,a,b],[u0,u1,-b,-a]]
export const solids=[
  // 舞台から奥、足場、袖。袖の外側はチェーンで閉じ、控室と搬入口には通じない。
  [0,STAGE[1],-7.55,7.55],[0,14.78,-HALF,HALF],
  // 客席。通路は列群の間1.2m、前後の間、壁際2.2m。
  ...blocks.flatMap(c=>[[18.02,23.5,c-2.38,c+2.38],[24.82,30.3,c-2.38,c+2.38],[30.82,32.32,c-1.18,c+1.18]]),
  // 倉庫と操作卓。
  ...both(STORE[0],STORE[1],STORE[2],HALF),[DESK[0],VEIL[0],-DESK[2],DESK[2]],
  // 仕切り幕。
  ...both(VEIL[0]-.02,VEIL[1]+.02,GATE[1],HALF),[VEIL[0]-.02,VEIL[1]+.02,-GATE[0],GATE[0]],
  // ブースの背面と奥の通路、間仕切り。
  ...both(STALL.u0,STALL.u0+STALL.w*STALL.n+.05,STALL.out-.03,HALF),
  ...[-1,1].flatMap(d=>STALL.walls[d].map(i=>[STALL.u0+i*STALL.w-.03,STALL.u0+i*STALL.w+.03,...(d<0?[-STALL.out,-STALL.in]:[STALL.in,STALL.out])])),
  // 共同区画の前に立つ上枠の支柱。
  ...[-1,1].flatMap(d=>Array.from({length:STALL.n+1},(_,i)=>{const u=STALL.u0+i*STALL.w;return [u-.03,u+.03,d*STALL.in-.03,d*STALL.in+.03]})),
  // 外周の壁と柱。
  ...both(0,FACE,10.72,HALF)
]
const near=(b,u,s,r)=>Math.hypot(Math.max(0,b[0]-u,u-b[1]),Math.max(0,b[2]-s,s-b[3]))<r
function cabinFloor(u,s){
  for(const c of CABINS){
    const [a,b]=hallToCabin(c,u,s),m=Math.abs(a)
    if(m>3.3||Math.abs(b)>1.75)continue
    if(m<CABIN.half-R-.03&&b>-CABIN.depth+R+.03&&b<CABIN.depth-R-.09)return CABIN.floor
    // 引き戸の間だけ、踊り場まで続ける。
    if(m<CABIN.open-R&&b>0)return CABIN.floor
    if(Math.abs(b)<1.37&&m<3.24)return false
  }
}
// 数値=床の高さ、false=壁や客席、undefined=この館の外。
export function hallFloor(x,z,eye){
  if(!(x>172&&x<252&&z>0&&z<56))return
  // 上空と屋根の上は扱わない。
  if(Number.isFinite(eye)&&(eye<.9||eye>3.1))return
  const [u,s]=toHall(x,z),a=Math.abs(s)
  if(u>56)return cabinFloor(u,s)
  if(u<-.24||a>HALF+.24)return
  const door=ENTRY.some(([p,q])=>s>p+.06+R&&s<q-.06-R)
  if(u>FACE-.45){
    // 敷居の前後。扉の幅だけ外の舗装へ下る。
    if(door)return FL*Math.max(0,Math.min(1,(FACE+.42-u)/.42))
    return u<FACE+.3?false:undefined
  }
  for(const b of solids)if(near(b,u,s,R))return false
  return FL
}
