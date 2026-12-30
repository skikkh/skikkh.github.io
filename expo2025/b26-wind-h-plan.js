// 好きやねん大阪 フードコート WEST SIDE（風の広場 H棟、台帳48-1〜48-6）。店内の平面と歩ける範囲。
// 店の座標: a は店へ向かって右、q は正面の硝子から店の奥、y は会場の高さ。単位は m。
// 建物の外形と方立は既存のモデル、店内は開業時の写真8枚の透視から同時に解いた値。±0.2〜0.5m の幅がある。
export const X=-609.71451,Z=-476.16089,A=-.55385924,B=.83261032,F=.02,eyeHeight=1.67
export const toWorld=(a,q)=>[X+a*A+q*B,Z+a*B-q*A]
export const toShop=(x,z)=>{const u=x-X,v=z-Z;return [u*A+v*B,u*B-v*A]}
export const side=25.25,deep=19.06,body=.2
export const front=10.95,wallQ=11.15,back=13.5
// 屋根の下面は通り側が高い片流れ。
export const roof=q=>4.13-.0263*(q-.42)
// 正面の方立（既存の windFoodPanes と同じ値）と、両側へ開く4つの引戸。
export const panes=[-16.95,-15.84,-14.75,-13.71,-12.65,-11.59,-10.5,-9.46,-8.4,-7.35,-6.3,-5.25,-4.2,-3.15,-2.1,-1.05,.04,1.01,2.02,3.03,4.03,5.01,6.02,7.03,8.04,9.06,10.08,11.11,12.28,13.39,14.56,15.74,16.57,17.81,18.86,20.03,21.22,22.17,23.13,24.12,24.94]
export const doors=[2,6,29,34].map(j=>({j,l:panes[j-1],m:panes[j],r:panes[j+1]}))
// 左から順に6店。order は注文、pick は受け取りの札の中心。gap は従業員が出入りする低い戸。
export const shops=[
 {id:'meimon',name:'北新地 肉料理 名門',l:-16.05,r:-10.55,order:-12.42,pick:-14.77},
 {id:'manpuku',name:'万福うどん',l:-10.5,r:-4.55,order:-5.9,pick:-9.53},
 {id:'gifuya',name:'新世界 ぎふや',l:-3.9,r:.68,order:-.66,pick:-2.58},
 {id:'yokozuna',name:'日本一の串かつ 横綱',l:.72,r:5.32,order:1.63,pick:4.86},
 {id:'largo',name:'LARGO',l:5.98,r:11.18,order:7.26,pick:10.5},
 {id:'craftman',name:'CRAFTMAN UMAMI',l:11.22,r:16.5,order:13.23,pick:14.96}
]
export const gaps=[[-4.55,-3.9],[5.32,5.98]]
// 名門の左は返却口、その左と CRAFTMAN の右は従業員用の黒い両開き戸。
export const returns={l:-19.2,r:-16.85,sill:.85,top:2.08}
export const staffDoors=[[-21.2,-19.9],[16.8,18.14]]
export const columns=[-20.7,-11.72,-2.4,6.8,15.97].map(a=>[a,8])
export const wing=[-2.8,-2.66] // 天井から下がる灰色の間仕切り
// 給水と分別の台。cool は給水機が向く側、post は木を貼った柱。
export const islands=[
 {l:-23.6,r:-20.85,q0:7.05,q1:8.3,cool:1,post:[-21.55,7.72]},
 {l:-7.5,r:-3.97,q0:6.62,q1:7.89,cool:-1,post:[-6.68,7.3]},
 {l:14.9,r:17.3,q0:6.45,q1:7.7,cool:-1,post:[15.72,7.08]}
]
// 0.72m角の2人席を2台か3台つなぐ。[左端, 台数]。写真で読めた区間はその位置、写らない区間は同じ並びで続ける。
export const unit=.72
export const rows=[
 {q:2.12,sets:[[-23.4,2],[-21.4,2],[-19.5,2],[-13.4,2],[-9.1,3],[-6.6,3],[-1.9,3],[.62,3],[3.1,3],[5.6,3],[8.1,3],[10.66,2],[14.9,3],[20.2,3],[22.7,2]]},
 {q:4.49,sets:[[-23.4,2],[-21.4,2],[-19.5,2],[-17.5,2],[-15.7,2],[-14,2],[-11.5,3],[-9,3],[-6.5,3],[-1.9,3],[.6,2],[2.4,3],[4.98,3],[7.68,3],[10.43,2],[14.9,3],[20.2,3],[22.7,2]]},
 {q:6.92,sets:[[-19.4,2],[-17.5,2],[-15.7,2],[-14,2],[-11.5,2],[-1.98,2],[-.28,2],[1.54,2],[3.32,2],[4.96,2],[6.86,2],[8.76,2],[10.4,2],[20.2,2],[22,2]]}
]
export const chairOut=.41 // 卓の縁から椅子の背の外側まで
// 壁沿いの席。編み椅子が店側の壁へ向く。
export const benches=[{l:-25.2,r:-21.45,n:6},{l:18.45,r:25.2,n:11}].map(b=>({...b,q0:wallQ-.55,q1:wallQ}))
export const boards=[['meimon',-17.05],['manpuku',-10.3],['gifuya',-3.32],['yokozuna',.94],['largo',6.73],['craftman',12]].map(([id,a])=>({id,a,w:.66,q0:10.2,q1:10.84}))
export const stand={a:-19.55,w:.56,q0:10.72,q1:11.05}
// 会期の映像で名門と万福の前にあった赤い帯。
export const belts=[[-14.2,-13.05,-11.9],[-9.55,-8.45,-7.35]].map(posts=>({posts,q:9.62}))

const half=unit/2
// 物に触れない範囲。[左, 右, 手前, 奥]。形を作る側と同じ配列から求める。
export const stops=[
 // 正面の壁と硝子。戸の開口の両側にある開いた扉の分も含む。
 ...doors.reduce((o,d)=>{o.at(-1)[1]=d.l+.05;o.push([d.r-.05,0]);return o},[[-26,0]]).map(([a,b],i,o)=>[a,i===o.length-1?26:b,-.2,.13]),
 [-26,-side,-.2,20],[side,26,-.2,20],
 // 店の台は通路側へ出ている。返却口と両端の壁は一段奥。
 [-26,-16.05,wallQ-.02,20],[-16.06,16.56,front-.02,20],[16.55,26,wallQ-.02,20],[returns.l-.03,returns.r+.03,wallQ-.12,20],
 ...rows.flatMap(({q,sets})=>sets.map(([a,n])=>[a,a+n*unit,q-half-chairOut,q+half+chairOut])),
 ...columns.map(([a,q])=>[a-.125,a+.125,q-.125,q+.125]),
 ...islands.map(o=>[o.l,o.r,o.q0,o.q1]),
 ...benches.map(b=>[b.l,b.r,b.q0-.45,b.q1]),
 ...boards.map(b=>[b.a-b.w/2,b.a+b.w/2,b.q0,b.q1]),
 [stand.a-stand.w/2,stand.a+stand.w/2,stand.q0,stand.q1],
 ...belts.map(b=>[b.posts[0]-.17,b.posts.at(-1)+.17,b.q-.17,b.q+.17])
]
const cells=new Map(),size=2
for(const s of stops)for(let i=Math.floor((s[0]-body)/size);i<=Math.floor((s[1]+body)/size);i++){
 if(!cells.has(i))cells.set(i,[])
 cells.get(i).push(s)
}
// 体の中心から body の円が、どの物にも重ならないか。
export function clear(a,q){
 for(const [l,r,n,f] of cells.get(Math.floor(a/size))??[]){
  const x=Math.max(l-a,0,a-r),y=Math.max(n-q,0,q-f)
  if(x*x+y*y<body*body)return false
 }
 return true
}
const sill=-.95
// 数は床の高さ、false は進入不可、undefined は会場側の判定に任せる。
export function floorAt(x,z,eye,open=true){
 const [a,q]=toShop(x,z)
 if(Math.abs(a)>25.39||q>deep||q<sill||eye!==undefined&&Math.abs(eye-eyeHeight)>.75)return
 const door=doors.some(d=>a>=d.l+.05+body&&a<=d.r-.05-body)
 // 敷居の外。会場の格子は壁際を広めにふさぐため、開いた戸の幅だけ通す。
 if(q<-.2-body)return door&&open?0:undefined
 if(q<.13+body)return door&&open?q<-.18?0:F:q<-.2?undefined:false
 return open&&clear(a,q)?F:false
}
// 検査と案内に使う立ち位置。
export const outside=doors.map(d=>[d.m,-1.9])
export const counterAt=shops.map(s=>({id:s.id,name:s.name,order:[s.order+({yokozuna:.12,largo:.17}[s.id]??0),10.55],pick:[s.pick,10.55]}))
export const waterAt=islands.map(o=>o.cool>0?[o.r+.45,o.q0+.35]:[o.l-.45,(o.q0+o.q1)/2])
export const returnAt=[(returns.l+returns.r)/2+.35,10.6]
