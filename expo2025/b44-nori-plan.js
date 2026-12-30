// のり結び 大森屋のおむすび専門店（西ゲート K棟＝一般施設206 の右端、台帳56）の位置と歩ける範囲。
// a は店先から見て右が正の棟の局所X、q は硝子の面から店内へ正。どちらもm。
// 会期中の写真8枚（7月の西結01・02を基準、5月・6月・9月の公開写真で補った）の撮影位置を解き、店内の物を同じ座標に置いた。
export const X0=-537.99498,Z0=-184.38083,dx=-.98900646,dz=-.1478723
export const toWorld=(a,q)=>[X0+dx*a+dz*q,Z0+dz*a-dx*q]
export const toLocal=(x,z)=>[dx*(x-X0)+dz*(z-Z0),dz*(x-X0)-dx*(z-Z0)]
export const eye=1.67,F=.03,ceiling=3.2
// 棟の右端 47.95 から左へ数える方立。1区画は 95.9/92 で、店は12区画。左の壁は写真4枚とも a=35.5 前後になる。
export const pitch=95.9/92,right=47.95,bay=n=>right-(12-n)*pitch
export const left=bay(0),wall={l:left+.06,r:right-.05},shop=[41.7,3]
// 正面の引き分け戸は6・7枚目。既存の店先の戸より 1.04m 左になる。
export const door={l:bay(5),r:bay(7),c:bay(6),h:2.353}
export const leaf={l:door.l+.03,r:door.r-.03,w:door.c-door.l-.03,q0:.035,q1:.075,run:.895} // 開くと両脇の固定窓の内側へ入る
export const body=.19
// 会計台。左の端 39.06 と前面・高さは写真3枚で一致。44.7 から右は写真に無く、右の壁までの続きとした。
export const counter={l:39.06,r:right-.05,q0:6.5,q1:7.12,h:1.05,joint:40.638,step:.504}
export const back=8.9
export const pole={a:38.02,q:6.58,w:.15}
export const ledge={l:38.09,r:39.06,q0:6.5,q1:7.75,h:1}
const T=1.12,D=.64
// 卓。[左, 右, 手前, 奥, 天板の数, 分ける向き]
export const tables=[
 [38.10,40.34,1.42,1.42+D,2,'a'],[38.22,40.46,3.80,3.80+D,2,'a'],
 [43.04,45.28,1.33,1.33+D,2,'a'],[43.03,45.27,3.17,3.17+D,2,'a'],
 [46.08,46.08+D,.52,.52+2*T,2,'q'],[45.95,45.95+D,3.08,3.08+2*T,2,'q'],
 [36.62,36.62+D,.52,.52+2*T,2,'q'],[36.62,36.62+D,3.04,3.04+2*T,2,'q'],[36.72,36.72+D,5.56,5.56+2*T,2,'q']
]
export const tableH=.72
const K='黒',R='朱',Y='黄緑',B='生成'
// 椅子。[a, q, 向き, 色]。向きは座る人が見る方で、0＝奥、1＝左（aが減る向き）、2＝窓、3＝右。
// 写真では背が卓の縁から 0.2〜0.25m 出ている。座の中心を縁に合わせ、残りは卓の下に入れる。
const along=(i,side,list)=>list.map(([at,c])=>side===0?[at,tables[i][2],0,c]:side===2?[at,tables[i][3],2,c]:side===1?[tables[i][1],at,1,c]:[tables[i][0],at,3,c])
export const chairs=[
 ...along(0,0,[[38.46,K],[38.98,R],[39.52,Y],[40.05,K]]),...along(0,2,[[38.46,R],[38.98,K],[39.47,R],[39.98,B]]),
 ...along(1,0,[[38.50,Y],[39.02,K],[39.57,B],[40.08,Y]]),...along(1,2,[[38.50,R],[39.02,K],[39.57,R],[40.08,B]]),
 ...along(2,0,[[43.42,R],[43.95,R],[44.50,Y],[45.03,R]]),...along(2,2,[[43.40,Y],[43.90,K],[44.49,R],[45.00,K]]),
 ...along(3,0,[[43.36,K],[43.88,K],[44.44,B],[44.98,B]]),...along(3,2,[[43.36,K],[43.88,R],[44.44,Y],[44.98,K]]),
 ...along(4,1,[[.92,Y],[1.46,K],[1.99,R],[2.52,K]]),...along(4,3,[[.92,K],[1.42,Y],[1.99,B],[2.48,R]]),
 ...along(5,1,[[3.42,R],[3.92,K],[4.55,R],[5.05,K]]),...along(5,3,[[3.39,K],[3.90,B],[4.55,K],[5.05,Y]]),
 ...along(6,1,[[.86,K],[1.40,B],[1.96,R],[2.48,K]]),...along(6,3,[[.86,Y],[1.40,R],[1.96,K],[2.48,Y]]),
 ...along(7,1,[[3.36,K],[3.88,R],[4.42,Y],[4.98,B]]),...along(7,3,[[3.36,B],[3.88,K],[4.42,K],[4.98,R]]),
 ...along(8,1,[[5.92,K],[6.46,Y],[7.00,B],[7.50,K]]),...along(8,3,[[5.92,K],[6.46,R],[7.00,K],[7.50,R]])
]
// 椅子の外形（中心から左右 w、前 f、背の側 b）。
export const seat={w:.24,f:.24,b:.24}
export const lamp=[42.70,.60,.17]                       // 戸の右内側のソフトクリームの灯り
export const flags=[[39.62,40.05],[40.13,40.56]],flagQ=.085 // 戸の左の窓の内側に立つ縦の旗2本
export const pipes=[bay(0)+.025,bay(3)+.02,bay(4)+.02,bay(8)+.03],pipeQ=-.17 // 店先の黒い竪管4本。左端は公式店との境
export const exitLamp=[41.45,41.98,1.29,1.38,2.89]      // 戸の真上、のれんの内側の誘導灯。のれんの文字から撮影位置を解いた
export const vases=[[wall.r-.03,4.14],[36.06,back-.03]]                    // 壁の一輪挿し。胸の高さで壁から出ている
export const mat=[40.70,42.20,.12,1.02]
// 立ち止まる所。注文と支払いは左のレジの前、受取は「受渡口」の札の前（5月・6月の写真）。返却口は資料に無い。
export const spots={外:[door.c,-3],入口:[door.c,.6],注文と支払い:[40.5,5.95],受取:[42.41,5.95],窓側の席:[44.2,2.57],壁側の席:[45.61,2.6],左の席:[40.0,2.93],左奥の席:[37.72,5.42]}
const turn=[[1,0,0,1],[0,1,-1,0],[-1,0,0,-1],[0,-1,1,0]]
// 椅子の外形を a,q の枠で返す。
export function chairBox([a,q,t]){
 const {w,f,b}=seat
 return t===0?[a-w,a+w,q-b,q+f]:t===2?[a-w,a+w,q-f,q+b]:t===1?[a-f,a+b,q-w,q+w]:[a-b,a+f,q-w,q+w]
}
export const heading=t=>turn[t]
const stops=[...tables.map(t=>t.slice(0,4)),...chairs.map(chairBox),...vases.map(([a,q])=>[a-.07,a+.07,q-.07,q+.07])]
const near=(a,q,[l,r,f,b],m)=>a>l-m&&a<r+m&&q>f-m&&q<b+m
export const mouth=leaf.run-body // 戸の中央から人の中心が通れる幅
// 店内だけの判定。壁・卓・椅子・会計台・灯りに身幅を足す。
export function room(a,q){
 if(a<wall.l+body||a>wall.r-body)return false
 if(q<.10+body)return Math.abs(a-door.c)<mouth&&q>=0&&Math.hypot(a-lamp[0],q-lamp[1])>lamp[2]+body-.04
 // 柱から左は奥の壁まで客席、右は会計台と低い台の手前まで。
 if(a<pole.a-pole.w/2-body){if(q>back-body)return false}
 else if(q>pole.q-pole.w/2-body)return false
 if(a>counter.l-body&&q>counter.q0-body)return false
 if(Math.hypot(a-lamp[0],q-lamp[1])<lamp[2]+body-.04)return false
 for(const s of stops)if(near(a,q,s,body))return false
 return true
}
const sill=[-.30,.10+body]
// open: 店内を取り付けて営業している状態。inside: 見る人が店の中にいる。
// undefined は店の外。元の判定へ返す。
export function way(a,q,open,inside=true){
 if(a<left-.02||a>right+.10||q<sill[0]||q>back+.4)return undefined
 if(q<sill[1]){
  if(!open)return false
  if(Math.abs(a-door.c)>=mouth)return false
  return q<0?F*(q-sill[0])/-sill[0]:room(a,q)?F:false
 }
 if(!open&&!inside)return false
 return room(a,q)?F:false
}
// 床の赤いテープ。7月の写真には左の線だけが残り、矢印は5月の写真にしか無い。混ぜずに時期で分ける。
export const period='7月'
export const tapes={'7月':{bars:[[41.46,41.90,4.67]],arrows:[]},'5月':{bars:[[41.06,41.54,4.64],[42.53,42.93,4.70]],arrows:[[41.37,3.51,4.0],[42.64,3.52,4.01]]}}
