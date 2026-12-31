// P19 右棟の持ち帰り店 La Poutinerie。寸法と、人が通れる床。
// s は広場から奥(北西)へ減り、v は北東へ増える。高さは床からの値で書き、置くときに床高 F を足す。
// 外形は近景56の測量面、室内と屋外の寸法は 2025-07-25 と 07-30 の来場者写真から逆算した。
export const F=.035
export const body=.25
// 測量面の内側50cmの面。a+b*s+c*(y-.29) が v（南西の壁）または s（南東の壁）になる。
export const sw=(s,y=.29)=>60.25+(s-272.49)*.13439+(y-.29)*.19836
export const se=(v,y=.29)=>279.41+(v-63.41)*.14097+(y-.29)*.39024
export const back=272.1,ne=67.0
// 右棟の外周（床の高さ）
export const hull=[[271.5,59.55],[279.40,60.60],[280.31,67.2],[271.5,67.2]]
// 南東の入口。測量した開口の下端と上端。奥行きは s 方向に50cm。
export const entry={low:[[279.41,.29,63.41],[279.73,.29,65.68]],top:[[280.34,2.46,64.00],[280.70,2.84,65.55]],deep:.5}
// 南西の開口。会期の写真では白い布で塞がれている。
export const window={low:[[272.49,.29,60.25],[275.02,.29,60.59]],top:[[272.94,3.01,60.85],[274.79,2.65,61.03]]}
export const roof=[[269.8,5.61,67.16],[269.53,6.58,60.61],[282.93,8.27,62.74],[283.3,7.64,67.17]]
// 屋根の下面。測量した二枚の三角形の低い方。
const plane=(p,q,r)=>{const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],b=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];return (s,v)=>p[1]-(n[0]*(s-p[0])+n[2]*(v-p[2]))/n[1]}
const r1=plane(roof[0],roof[1],roof[2]),r2=plane(roof[0],roof[2],roof[3])
export const ceiling=(s,v)=>Math.min(r1(s,v),r2(s,v))-.14

// 店内の什器。[s,v] と大きさ [s,v]、鉛直軸まわりの向き
const tilt=.1336
export const counter={s0:273.12,s1:273.8,v0:62.2,v1:63.97,h:1.0}
export const barrier={s0:274.42,s1:277.45,v0:64.5,v1:64.64,h:.99}
export const table={s0:277.45,s1:278.28,v0:64.55,v1:65.28,h:.81}
export const near={s0:278.32,s1:278.60,v0:64.56,v1:ne,h:.99}
export const bench={s0:274.9,s1:277.45,v0:64.66,v1:65.3,h:.81}
export const poles=[[274.23,64.37],[275.81,64.35],[277.12,64.36]]
// 小物棚。写真08では手前の柱が画面の下端を越えて続き、右の床際の線が奥の角まで見える。柱、横棒、床際の15点から求めた（ずれ平均0.6画素）。
export const racks=[{o:[276.819,63.078],d:[1.09,.325],turn:tilt,h:1.085}]
export const slim={o:[273.97,62.66],d:[.26,.3],h:1.19}
export const fridge={o:[275.98,61.47],d:[.7,.62],turn:tilt,h:2.0}
export const shelf={o:[273.2,61.15],d:[.4,.98],turn:tilt,h:.92}
export const cooler={o:[272.63,60.86],d:[.62,.5],turn:0,h:2.0}
export const hood={s0:273.71,s1:276.27,v0:66.1,v1:ne,y0:1.82,y1:2.2}
export const fryers={s0:274.3,s1:276.15,v0:66.3,v1:66.94,h:.83,n:6}

// 屋外。07-30 19:13 の献立の写真を測量面へ合わせて求めた。
export const menu={o:[292.2,57.5],turn:.1,y:1.17,w:.31,h:.43}
// 帯は献立から入口の左へ曲がりながら続き、列はその北東側。四本目は写真の右端に台座だけが写る。その先は画面外で未確認。
export const line=[[290.3,57.8],[287.55,58.42],[285.1,59.24],[283.1,60.68]]
// 白い卓。先頭は 19:14 の写真から直接測った。残る四台は 19:15 の写真の互いの並びだけが確かで、全体の位置は±3mの推定。
const deck=-.35
export const decks=[{o:[278.1,57.7],turn:-.25},{o:[290.0,65.6],turn:deck},{o:[293.7,64.7],turn:deck},{o:[293.4,61.5],turn:deck},{o:[297.4,63.1],turn:deck}]
export const deckSize={l:2.2,w:.92,h:.74,bench:.45,reach:.80}

// 点と、向きのある矩形との距離
function away(s,v,o,d,turn=0){
 const a=s-o[0],b=v-o[1],c=Math.cos(turn),e=Math.sin(turn)
 return Math.hypot(Math.max(0,Math.abs(a*c+b*e)-d[0]/2),Math.max(0,Math.abs(b*c-a*e)-d[1]/2))
}
const slab=({s0,s1,v0,v1})=>({o:[(s0+s1)/2,(v0+v1)/2],d:[s1-s0,v1-v0],turn:0})
function along(s,v,a,b){const p=b[0]-a[0],q=b[1]-a[1],t=Math.min(1,Math.max(0,((s-a[0])*p+(v-a[1])*q)/(p*p+q*q)));return Math.hypot(s-a[0]-t*p,v-a[1]-t*q)}
function within(s,v,shape){for(let j=0;j<shape.length;j++){const a=shape[j],b=shape[(j+1)%shape.length];if((b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(s-a[0])<0)return false}return true}
// 客が入れない物。厨房は境の台ごと一続きに塞ぐ。
const kitchen=[{s0:271.5,s1:counter.s1,v0:counter.v0,v1:67.2},{s0:271.5,s1:barrier.s1,v0:barrier.v0,v1:67.2},{s0:277,s1:table.s1,v0:table.v0,v1:67.2},near].map(slab)
const solid=[...kitchen,...racks,slim,fridge,shelf,cooler]
const lines=[[poles[0],poles[1]],[poles[1],poles[2]],[[counter.s1,counter.v1],poles[0]]]
const base=.17
// 入口の間口。左の縁は上へ行くほど右へ寄るので、頭の高さで狭める。
export const throat={v0:63.9,v1:65.43}
// 店の床。床高、通れない所は false、担当の範囲外は undefined。
export function shop(s,v){
 if(s<271.5||s>299||v<56||v>67.25)return undefined
 const door=v>throat.v0&&v<throat.v1,face=se(v)+entry.deep
 if(within(s,v,hull)||s<face&&s>276&&v>60.9&&v<67.2){
  if(s>=se(v)-body)return door?F:false
  if(s<273.4||v<sw(s,1.55)+.2||v>ne-body)return false
  for(const o of solid)if(away(s,v,o.o,o.d,o.turn)<body)return false
  for(const [a,b] of lines)if(along(s,v,a,b)<body)return false
  for(const p of poles)if(Math.hypot(s-p[0],v-p[1])<base+.09)return false
  return F
 }
 // 入口の前。傾いた壁の下へは入れず、間口の幅だけ前庭へつなぐ。
 if(s<282.7&&v>62.6&&v<66.6&&s>=face-.05){
  if(s<281.15)return door?F*Math.max(0,Math.min(1,(281-s)/.55)):false
  return 0
 }
 // 列の柱と帯、献立、白い卓
 for(let j=1;j<line.length;j++)if(along(s,v,line[j-1],line[j])<body)return false
 for(const p of line)if(Math.hypot(s-p[0],v-p[1])<base+.09)return false
 if(away(s,v,menu.o,[.3,.4],menu.turn)<body||along(s,v,menu.o,line[0])<body)return false
 for(const o of decks)if(away(s,v,o.o,[deckSize.l,deckSize.reach*2],o.turn)<body)return false
 return undefined
}
// 案内と検査に使う歩行経路。列は帯の北東側、持帰りと卓への通路は入口の右で分ける。
export const walk=[
 {id:'献立の前',at:[293.2,57.5]},{id:'列の入口',at:[292.8,58.6]},{id:'列の始まり',at:[290.5,58.8]},{id:'列の中ほど',at:[287.8,59.4]},{id:'列の折れ',at:[285.6,60.15]},{id:'列の先頭',at:[283.7,61.6]},{id:'入口の正面',at:[282.4,63.8]},
 {id:'店の入口',at:[281.2,64.65]},{id:'入口の内側',at:[279.2,64.5]},{id:'小物棚の角',at:[278.55,63.95]},{id:'棚と境の間',at:[276.9,63.76]},{id:'棚の奥',at:[274.95,63.6]},{id:'注文',at:[274.2,63.35]},
 {id:'棚の奥',at:[274.95,63.6]},{id:'棚と境の間',at:[276.9,63.76]},{id:'受取',at:[277.9,64.05]}]
const out=[{id:'受取',at:[277.9,64.05]},{id:'小物棚の角',at:[278.55,63.95]},{id:'入口の内側',at:[279.2,64.7]},{id:'店の入口',at:[281.2,64.8]},{id:'店の前',at:[283.9,64.9]}]
// 持帰り。卓の南西を抜けて広場へ。
export const leave=[...out,{id:'卓の手前',at:[286.6,62.9]},{id:'卓の南西',at:[290.6,60.35]},{id:'卓の角',at:[292.7,59.9]},{id:'卓の先',at:[295.2,59.2]},{id:'広場',at:[299.6,58.6]}]
// 卓へ着き、食べ終えて卓の間を抜けて広場へ。
export const seat=[...out,{id:'卓への通路',at:[287.6,64.2]},{id:'店の前の卓',at:[289.8,64.2]}]
export const after=[{id:'店の前の卓',at:[289.8,64.2]},{id:'卓の間',at:[291.6,63.7]},{id:'卓の間の端',at:[295.2,62.35]},{id:'奥の卓の角',at:[296.0,61.2]},{id:'広場の北東',at:[299.6,60.2]}]
// 写真の先頭に写る、右棟の南西の壁に沿う卓
export const side=[...out,{id:'前庭の角',at:[282.4,61.9]},{id:'右棟の角',at:[281.1,60.0]},{id:'壁側の卓',at:[279.7,59.15]}]
// 店内の左、冷蔵庫と低い棚の前
export const browse=[{id:'小物棚の角',at:[278.55,63.95]},{id:'棚の左',at:[277.3,62.3]},{id:'冷蔵庫の前',at:[276.2,62.17]},{id:'冷蔵庫の角',at:[275.45,62.07]},{id:'低い棚の前',at:[274.8,61.7]}]
export const routes={列から注文と受取:walk,持帰り:leave,店の前の卓へ:seat,食後に広場へ:after,壁側の卓へ:side,店内の左の棚:browse}
