// 風の広場⑪・アリーナ北の販売車4台と、その前の列・卓。位置と、物に触れない範囲。
// 座標は FOH棟（arena-back-plan.js）と同じ軸。u は棟から見て右、v の負の側が広場。単位は m、地面は y=0。
// 協会VR Kaze-67・68 を同時に解いた視点と、会期中の写真（北飲83）の交点。車の位置の食い違いは 0.01〜0.10m。
export const X0=-717.6,Z0=-453.7,UX=.8328,UZ=.5535,F=0,eyeHeight=1.67,body=.2
const S=UX*UX+UZ*UZ
export const toWorld=(u,v)=>[X0+u*UX-v*UZ,Z0+u*UZ+v*UX]
export const toYard=(x,z)=>{const a=x-X0,b=z-Z0;return [(a*UX+b*UZ)/S,(b*UX-a*UZ)/S]}
const {PI,cos,sin,abs,hypot,max,min,floor}=Math,deg=d=>d*PI/180
// 車の座標 (a, y, c)。原点は販売側の側面の地面。a は客から見て右（車の後ろ）、c は客の側。
// くくる・クンテープ・赤い車は荷箱の前端、らぽっぽは前輪の中心を a=0 に置く。
export const cars={
 kukuru:{u:12.48,v:-32.98,turn:deg(17.9),width:1.83,nose:-1.45,tail:3.1,roof:2.7,name:'道頓堀くくる'},
 lapoppo:{u:7.81,v:-35.35,turn:deg(23.2),width:2,nose:-1.05,tail:3.95,roof:2.47,name:'らぽっぽファーム'},
 krungtep:{u:-.447,v:-38.71,turn:deg(24.4),width:1.8,nose:-1.42,tail:3.08,roof:2.68,name:'クンテープ道頓堀本店'},
 // 屋号を車体から直接読める写真が無い。外形だけを置き、名前を付けない。
 red:{u:-4.65,v:-42.25,turn:deg(44.5),width:1.69,nose:-1.52,tail:3.1,roof:2.4,name:'赤い車（屋号は未確定）'}
}
export const spot=(id,a,c)=>{const o=cars[id];return [o.u-a*cos(o.turn)+c*sin(o.turn),o.v-a*sin(o.turn)-c*cos(o.turn)]}
export const intoCar=(id,u,v)=>{const o=cars[id],x=u-o.u,y=v-o.v;return [-x*cos(o.turn)-y*sin(o.turn),x*sin(o.turn)-y*cos(o.turn)]}
// くくるの列。5月28日の写真の脚の接地点。前の列と奥の列の間が体の幅より狭くならないよう、測定の幅（±0.2m）の中で広い側を採る。
export const queue={
 front:[[-.52,.72],[.27,1.24],[1.5,1.77],[2.82,2.06]],
 back:[[1.04,.95],[1.71,1.22],[3.08,1.32]],
 sign:[2.82,2.06],
 // 台座の切り欠きが開く向き（度。0は客から見て右、90は客の側）。IMG_5223 で開口と外縁をともに追える4本。
 notch:{'-0.52,0.72':0,'0.27,1.24':-24,'1.04,0.95':175,'1.71,1.22':-155}
}
// 会計台。天板の手前の縁の3つの画素と、左の短い辺の両端が、天板の高さ0.73mでそろう。
export const till={a0:1.92,a1:2.71,c0:.2,c1:.67,h:.715}
// らぽっぽの折り畳み卓。赤い布は客側へ斜めに張る。
export const stall={a0:1.24,a1:3.12,c0:.08,c1:.68,h:.72,cloth:[.72,1.18]}
export const stand={a0:3.62,a1:4.52,c0:.5,c1:1.02,h:.86}
// 受電箱と台座、黒いごみ箱。らぽっぽの後ろとクンテープの前の間。
export const cabinet={u:1.97,v:-36.455,turn:deg(21),w:1.62,d:.8,h:1.5,base:[1.86,1.06,.2],bin:[1.62,-35.78]}
// 卓と丸座の腰掛け。from:'photo' は北飲83の写真に写る物、'row' は同じ並びの続き。
const TL=1.8,TW=.88,TH=.74
export const tables=[
 {u:5.72,v:-42.74,from:'photo'},{u:8.22,v:-44.22,from:'photo'},{u:.55,v:-43.22,from:'photo'},{u:3.4,v:-45.72,from:'photo'},
 {u:12.1,v:-43.52,from:'photo'},{u:6.9,v:-47.15,from:'row'},{u:-.3,v:-46.1,from:'row'},{u:11.1,v:-46.6,from:'row'}
].map(t=>({...t,l:TL,w:TW,h:TH}))
// 腰掛けは2人用。丸みのある座が2枚並び、両側の合板が3本の足と2つのアーチになる。1卓に片側2台。
export const stool={l:1.1,w:.72,h:.43,gap:.12}
export const stools=tables.flatMap((t,i)=>[-1,1].flatMap(s=>[-1,1].map(e=>({u:t.u+e*(stool.l/2+.02),v:t.v+s*(t.w/2+stool.gap+stool.w/2),table:i}))))
// 片持ちの傘。hub は中心、mast は柱の根元、face は布の辺の向き。卓の上の柱は写真に写らない範囲にあり、卓と重ならない所へ置いた推定。
// 列の側の1本は3.5m角、卓の上は2.7m角。角・辺の中ほど・受けの写る点から、縁の高さ2.5mで解いた。
export const shades=[
 {hub:[13.49,-36.35],mast:[13.67,-38.45],half:1.75,face:deg(-10.3),from:'photo'},
 {hub:[18.42,-41.33],mast:[18.42,-43.08],half:1.33,from:'photo'},{hub:[15.5,-41.4],mast:[15.5,-43.15],half:1.33,from:'photo'},
 {hub:[12.2,-42.5],mast:[13.74,-43.98],half:1.33,from:'photo'},{hub:[8.3,-42.85],mast:[9.8,-44.4],half:1.33,from:'photo'},
 {hub:[3,-45.6],mast:[4.85,-47],half:1.33,from:'photo'},{hub:[6.28,-45.6],mast:[8.33,-46.9],half:1.33,from:'photo'},{hub:[9.4,-45.6],mast:[9.4,-47.35],half:1.33,from:'vr'}
]
export const shadeSize={edge:2.5,peak:2.9,hub:2.32}
// リユース食器の返却台。くくるの車と同じ向き。表示のある長手は卓の側を向き、奥の端に黒いごみ箱が付く。
export const returns={u:15.14,v:-38.375,turn:deg(17.9),l:2.1,w:.82,h:.93,bin:[13.9,-39.05],rack:[12.98,-39.12]}
export const benches=[[[-7.545,-35.33],[-9.05,-34.38]],[[-7.005,-35.82],[-6.07,-36.95]]].map(([a,b])=>({a,b,w:.4,h:.43}))
// クンテープの園路側に置いた白布の台と、帯の柱。
export const cloth={line:[[-4.46,-37.46],[-2.72,-36.74]],d:.62,h:.75,posts:[[-4.35,-37.12],[-3.07,-36.52]]}

// 触れない範囲。中心、長手の向き、半分の幅と奥行。形を作る側と同じ数値から求める。
export const stops=[],zones=[]
const rect=(u,v,c,s,w,d,tag)=>stops.push({u,v,c,s,w:w/2,d:d/2,tag})
function onCar(id,a0,a1,c0,c1,tag){const [u,v]=spot(id,(a0+a1)/2,(c0+c1)/2),t=cars[id].turn;rect(u,v,-cos(t),-sin(t),a1-a0,c1-c0,id+' '+tag)}
const box=(u0,u1,v0,v1,tag)=>rect((u0+u1)/2,(v0+v1)/2,1,0,u1-u0,v1-v0,tag)
const bar=(p,q,w,tag)=>rect((p[0]+q[0])/2,(p[1]+q[1])/2,(q[0]-p[0])/hypot(q[0]-p[0],q[1]-p[1]),(q[1]-p[1])/hypot(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,tag)
for(const [id,o] of Object.entries(cars))onCar(id,o.nose,o.tail,-o.width,0,'車体')
// 開いた後ろ戸、幕、台。
onCar('kukuru',3.1,3.99,-.05,.07,'後ろ戸');onCar('kukuru',-1.1,-.14,0,.14,'幕')
onCar('kukuru',till.a0,till.a1,till.c0,till.c1,'会計台')
onCar('lapoppo',3.95,4.98,-.05,.1,'後ろ戸');onCar('lapoppo',stall.a0,stall.a1,0,stall.c1+.06,'台');onCar('lapoppo',stall.a0+.05,stall.a1+.24,stall.c1,stall.cloth[1]+.04,'赤い布')
onCar('lapoppo',stand.a0,stand.a1,.1,stand.c1,'右の台');onCar('lapoppo',3.9,5.02,-2.05,-1.95,'園路側の戸')
onCar('krungtep',3.08,3.86,-.04,.07,'後ろ戸');onCar('krungtep',-1.8,-.02,-.04,.2,'大幕');onCar('krungtep',-1.72,-1.38,-.02,.24,'重し')
onCar('red',.0,2.7,0,.34,'木の台')
// 口の下の受け棚と、後写鏡。胸から目の高さに出ているので、体が重ならない所で止める。
onCar('kukuru',.2,2.92,0,.2,'受け棚');onCar('kukuru',.28,.33,0,.38,'庇の支え');onCar('kukuru',2.78,2.84,0,.42,'庇の支え 右');onCar('lapoppo',1.95,3.95,0,.3,'受け棚');onCar('krungtep',.13,2.56,0,.28,'受け棚')
for(const [id,a] of [['kukuru',-1.325],['lapoppo',-.525],['krungtep',-1.295],['red',-1.395]]){const w=cars[id].width;onCar(id,a-.04,a+.04,0,.24,'後写鏡');onCar(id,a-.04,a+.04,-w-.24,-w,'後写鏡')}
// 車と車の間、荷物、配線は従業員の場所。置いた物で道がふさがるように組み、残るすき間だけをここで閉じる。
const staff=(...o)=>{onCar(...o);zones.push(stops.at(-1))}
staff('kukuru',3.1,4.12,-1.75,-.05,'くくるの後ろ');onCar('kukuru',.4,2.2,-2.46,-1.86,'園路側の台');staff('kukuru',2.2,4.62,-2.46,-1.6,'園路側の荷物')
staff('lapoppo',3.95,5.02,-2,0,'らぽっぽの後ろ');onCar('lapoppo',.08,4.86,-2.5,-2,'園路側の荷物')
staff('krungtep',3.08,3.62,-1.8,0,'クンテープの後ろ');staff('krungtep',-2.02,-1.42,-1.1,0,'クンテープの前の箱')
staff('krungtep',.44,3.14,-2.95,-1.8,'クンテープの園路側');onCar('krungtep',-.16,.5,-1.98,-1.8,'看板の支え');bar(cloth.line[0],cloth.line[1],cloth.d,'白布の台');bar(...cloth.posts,.1,'白布の台の帯')
rect(cabinet.u,cabinet.v,cos(cabinet.turn),sin(cabinet.turn),cabinet.base[0],cabinet.base[1],'受電箱');rect(...cabinet.bin,1,0,.95,.44,'ごみ箱')
// 帯の間は体が抜けない。柱は台座ではなく胴の太さで判定する。
const belts=[...queue.front.slice(1).map((p,i)=>[queue.front[i],p]),...queue.back.slice(1).map((p,i)=>[queue.back[i],p])]
// 腰の高さの帯は、通る人が身を寄せられるぶんだけ近くまで許す。一歩の上限（0.21m）では越えられない。
onCar('kukuru',queue.sign[0]-.12,queue.sign[0]+.12,queue.sign[1]-.02,queue.sign[1]+.02,'列の札')
for(const [p,q] of belts){bar(spot('kukuru',...p),spot('kukuru',...q),.06,'帯');stops.at(-1).r=.12}
for(const t of tables){
 // 卓と両側の腰掛けの間は、座る人の足の場所。通り抜けの場所にしない。
 const out=t.w/2+stool.gap+stool.w-.04
 box(t.u-stool.l-.01,t.u+stool.l+.01,t.v-out,t.v+out,'卓')
}
for(const s of shades)box(s.mast[0]-.3,s.mast[0]+.3,s.mast[1]-.3,s.mast[1]+.3,'傘の台座')
const face=[cos(returns.turn),sin(returns.turn)];rect(returns.u,returns.v,...face,returns.l,returns.w,'返却台');rect(...returns.bin,...face,.48,.48,'ごみ箱');rect(...returns.rack,...face,1.1,.5,'ごみ袋の台')
for(const b of benches)bar(b.a,b.b,b.w,'長椅子')
const cells=new Map(),size=2
for(const s of stops){
 const r=hypot(s.w,s.d)+body
 for(let i=floor((s.u-r)/size);i<=floor((s.u+r)/size);i++)for(let j=floor((s.v-r)/size);j<=floor((s.v+r)/size);j++){const k=i+'|'+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s)}
}
export function touching(u,v,r=body){
 for(const s of cells.get(floor(u/size)+'|'+floor(v/size))??[]){
  const x=u-s.u,y=v-s.v,a=max(0,abs(x*s.c+y*s.s)-s.w),b=max(0,abs(y*s.c-x*s.s)-s.d)
  if(a*a+b*b<min(r,s.r??r)**2)return s
 }
}
export const bounds=[-11,20,-50,-29]
// false は進入不可。何も無い所は会場の判定に任せ、床の高さや既存の通行は変えない。
export function floorAt(x,z,eye){
 const [u,v]=toYard(x,z)
 if(u<bounds[0]||u>bounds[1]||v<bounds[2]||v>bounds[3]||eye!==undefined&&abs(eye-eyeHeight)>.75)return
 return touching(u,v)?false:undefined
}
// 検査と案内に使う立ち位置（u, v）。
export const places={
 plaza:[18.6,-41],middle:[10.6,-38.9],
 kukuruIn:spot('kukuru',3.62,1.78),kukuruTurn:spot('kukuru',.62,.98),kukuruWindow:spot('kukuru',1.35,.5),kukuruTill:spot('kukuru',2.36,.97),kukuruOut:spot('kukuru',4.05,.98),
 lapoppoFront:spot('lapoppo',2.3,1.72),lapoppoSide:spot('lapoppo',3.48,1.62),
 krungtepOrder:spot('krungtep',1.45,.62),krungtepRight:spot('krungtep',2.7,.7),
 redFront:spot('red',1.8,1.15),
 seat:[9.95,-43.6],returns:[15.4,-39.15],path:[-5.2,-34.2]
}
