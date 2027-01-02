// 牛カツ京都勝牛 大阪・関西万博店。根拠は施工者の写真（勝設03）と来店者の写真8枚。
// 祭り絵は位置と大きさだけを面で示し、図柄は描かない。左端の区画（戸1）と厨房の中は写真が無いため作らない。
import {K as S,M,builder,random} from './b26-wind-g-kit.js'
import {COLUMNS,COW,FLOOR as F,K,PLANT,katsu} from './b26-wind-g-plan.js'
const {PI,sin,cos,abs,min,max}=Math
const TOP=K.top,L=K.left,R=K.right,B=K.back,W=K.wing
// 折り上げ天井。横2列×奥行き3列。
export const COFFERS=[[-8.05,-4.2],[-2.85,1.0]].flatMap(([a0,a1])=>[[3.5,7.35],[9.7,13.83],[16.1,20.23]].map(([q0,q1])=>[a0,a1,q0,q1]))
const oak=M(0xc08c50,S.wood,.3),pale=M(0xcfa36a,S.wood,.7),bamboo=M(0xc9a968,S.bamboo),navy=M(0x1c2a4a,S.cloth),black=M(0x17181a,S.gloss),char=M(0x2f3033),wall=M(0xcbbfae),brown=M(0x7d5f42,S.wood,.35),white=M(0xe3ded4),steel=M(0xa9adb0,S.steel),rib=M(0xcfc3ae,S.rib)
// 奥の壁を洗う天井の灯6個。勝客08の灯の位置を、奥の壁の面で逆算した間隔2m。
const WASH=[-13.3,-11.25,-9.2,-7.2,-5.2,-3.3]
const lampsOf=()=>{
 const l=[]
 for(const [a0,a1,q0,q1] of COFFERS)for(const i of [.25,.75])for(const j of [.2,.5,.8])l.push([a0+(a1-a0)*i,2.94,q0+(q1-q0)*j,.30,.20,.085,2.1])
 // 傘の壁、祭り絵、奥の壁の照明。
 for(let q=1.5;q<23;q+=1.5)l.push([2.85,2.86,q,.20,.165,.11,1.3])
 for(const q of [7,8.7,10.4,12.1])l.push([-8.95,2.86,q,.24,.20,.145,1.35])
 for(const a of WASH)l.push([a,2.95,B-.36,2.1,1.55,.80,.75]);for(const a of [-1,2])l.push([a,2.86,B-.6,.07,.05,.03,1])
 for(const q of [2,3.4,4.8,6])l.push([-9.2,2.8,q,.22,.19,.14,1.3])
 for(const [a,q] of [[-6.1,1.2],[-2.6,1.6],[.1,1.2],[-6.1,8.9],[-3.8,9.5],[-3.8,15],[-3.8,21],[2.4,.8]])l.push([a,2.94,q,.13,.10,.065,1.5])
 for(const a of [-12.4,-13.9,-15.4])l.push([a,2.2,14.35,.16,.12,.075,1.3])
 for(const [a,q] of [[-12,17],[-15,17],[-12,20],[-15,20],[-9.4,15],[-9.4,18.5],[-9.4,22]])l.push([a,2.82,q,.18,.135,.08,1.7])
 return l
}
export const light={ambient:[.135,.105,.072],lamps:lampsOf(),sun:[[-6.1,1.6,.1,2.0,.42],[-2.5,1.6,.1,2.2,.42],[.1,1.6,.1,2.0,.42],[2.7,1.6,.1,2.2,.42]]}

export function build({B:b,C,P,at,mobile,lamp}){
 const cell=mobile?1.5:.75
 // 床。
 b.flat(L,R,0,B,F,1,M(0x6f5239,S.plank),{cell});b.flat(W.left,L,W.front,B,F,1,M(0x6f5239,S.plank),{cell})
 // 天井。折り上げの穴を残して張る。
 const as=[L,...new Set(COFFERS.flatMap(c=>[c[0],c[1]])),R].sort((x,y)=>x-y),qs=[.06,...new Set(COFFERS.flatMap(c=>[c[2],c[3]])),B].sort((x,y)=>x-y)
 for(let i=1;i<as.length;i++)for(let j=1;j<qs.length;j++)if(!COFFERS.some(c=>as[i-1]>=c[0]&&as[i]<=c[1]&&qs[j-1]>=c[2]&&qs[j]<=c[3]))b.flat(as[i-1],as[i],qs[j-1],qs[j],TOP,-1,char,{cell})
 b.flat(W.left,L-.1,W.front,B,2.92,-1,char,{cell});b.face(.06,L,R,2.96,TOP+.02,1,char,{cell:3})
 for(const c of COFFERS)coffer(b,c,mobile)
 // 壁。祭り絵の壁、注文台の壁、奥の壁、傘の壁、左奥の部屋。
 b.side(L,F,TOP,.05,W.front,1,wall,{cell});b.face(B,W.left,R,F,1.9,-1,brown,{cell});b.face(B,W.left,-14.4,1.9,TOP,-1,brown,{cell});b.face(B,-14.4,-2.2,1.9,TOP,-1,brown,{cell:mobile?.4:.24});b.face(B,-2.2,R,1.9,TOP,-1,brown,{cell});b.side(R,F,TOP,.05,B,-1,white,{cell})
 b.face(W.front,W.left,L,F,TOP,1,wall,{cell});b.side(W.left,F,TOP,W.front,B,1,wall,{cell})
 b.box(L-.2,L,2.73,TOP,W.front,B,wall,{cell:2,skip:'Y'});b.face(.052,L,R,2.97,TOP,1,wall,{cell:3})
 const [m0,m1]=K.mural
 b.sheet([L+.035,1.2,m0],[0,0,m1-m0],[0,1.76,0],[1,0,0],M(0xb08a72,S.field),{cell,ua:0,ub:0})
 for(const [y0,y1,q0,q1] of [[1.17,1.2,m0,m1],[2.96,2.985,m0,m1]])b.box(L+.005,L+.05,y0,y1,q0,q1,oak,{cell:4,skip:'a'})
 // 腰壁の割竹。
 b.side(L+.03,.95,1.18,m0+.2,W.front,1,bamboo,{cell});b.box(L,L+.07,1.165,1.2,m0+.2,W.front,oak,{cell:3,skip:'a'})
 b.side(R-.03,.95,1.18,2.25,B,-1,bamboo,{cell});b.box(R-.07,R,1.165,1.2,2.25,B,oak,{cell:3,skip:'A'});b.box(R-.05,R,2.95,TOP,.3,B,oak,{cell:3,skip:'AY'})
 b.box(L+.004,L+.03,1.24,1.84,5.6,6.24,white,{cell:2,skip:'a'});b.box(L+.03,L+.045,1.26,1.82,5.915,5.925,M(0x9b958a),{cell:2,skip:'a'})
 // 柱。
 for(const [a,q] of COLUMNS)b.box(a-.2,a+.2,F,TOP,q-.2,q+.2,white,{cell:1,skip:'yY'})
 umbrellas(b,mobile);fences(b,mobile);benches(b,mobile);counter(b,C,P,at,mobile);entrance(b,P,at,mobile);wing(b,P,at,mobile);fittings(b,mobile)
 for(const [a0,a1,q] of katsu.posts){b.box(a0,a0+.09,F,1.55,q-.045,q+.045,oak,{cell:1});b.box(a0+.09,a1,F,1.18,q-.02,q+.02,pale,{cell:1});b.box(a0,a1,1.18,1.215,q-.045,q+.045,oak,{cell:1,skip:'A'})}
 return b
}
// 縁の内側をなだらかに持ち上げ、縁だけを光らせた格子の天井。
function coffer(b,[a0,a1,q0,q1],mobile){
 const h=.40,d=.52,n=mobile?4:6,arc=[],glow=M([1,.56,.13],S.glow,1.05),panel=M(0xb27a3d,S.wood,.4)
 for(let i=0;i<=n;i++){const t=PI/2*i/n;arc.push([d*(1-cos(t)),.05+(h-.05)*sin(t)])}
 for(const [o,s] of [[a0,1],[a1,-1]])b.sweep(arc.map(([x,y])=>[o+s*x,TOP+y]),q0,q1,glow,'q',[(a0+a1)/2,TOP],mobile?2:1)
 for(const [o,s] of [[q0,1],[q1,-1]])b.sweep(arc.map(([x,y])=>[o+s*x,TOP+y]),a0,a1,glow,'a',[(q0+q1)/2,TOP],mobile?2:1)
 b.flat(a0+d,a1-d,q0+d,q1-d,TOP+h,-1,panel,{cell:mobile?1.4:.8})
 // 見付の木枠と、格子の桟。桟は曲面に沿って縁まで下りる。
 for(const [x0,x1,y0,y1] of [[a0-.05,a0+.03,q0-.05,q1+.05],[a1-.03,a1+.05,q0-.05,q1+.05],[a0,a1,q0-.05,q0+.03],[a0,a1,q1-.03,q1+.05]])b.box(x0,x1,TOP-.025,TOP+.055,y0,y1,oak,{cell:2,skip:'Y'})
 const rib=arc.filter((_,i)=>mobile?i%2===0:true)
 for(let i=1;i<5;i++){const a=a0+(a1-a0)*i/5;b.box(a-.02,a+.02,TOP+h-.045,TOP+h,q0+d,q1-d,oak,{cell:2,skip:'Y'})
  for(const [o,s] of [[q0,1],[q1,-1]])for(let k=1;k<rib.length;k++)b.block([a,TOP+(rib[k][1]+rib[k-1][1])/2-.02,o+s*(rib[k][0]+rib[k-1][0])/2],[.04,.045,Math.hypot(rib[k][0]-rib[k-1][0],rib[k][1]-rib[k-1][1])+.01],oak,{pitch:-s*Math.atan2(rib[k][1]-rib[k-1][1],rib[k][0]-rib[k-1][0])})}
 for(let i=1;i<4;i++){const q=q0+(q1-q0)*i/4;b.box(a0+d,a1-d,TOP+h-.045,TOP+h,q-.02,q+.02,oak,{cell:2,skip:'Y'})
  for(const [o,s] of [[a0,1],[a1,-1]])for(let k=1;k<rib.length;k++)b.block([o+s*(rib[k][0]+rib[k-1][0])/2,TOP+(rib[k][1]+rib[k-1][1])/2-.02,q],[Math.hypot(rib[k][0]-rib[k-1][0],rib[k][1]-rib[k-1][1])+.01,.045,.04],oak,{roll:s*Math.atan2(rib[k][1]-rib[k-1][1],rib[k][0]-rib[k-1][0])})}
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)b.lathe([a0+(a1-a0)*(.3+.4*i),TOP+h-.012,q0+(q1-q0)*(.375+.25*j)],[[.0,0],[.055,0],[.055,.012]],M([1,.86,.62],S.glow,1.4),mobile?8:12)
}
// 白い和傘。大小を2〜3段に互い違い（勝客02・03）。
// 傘の壁。q11.4より奥の21枚は、勝客02と勝客03に写る11枚の対応で壁の面へ戻した位置（ずれ0.1m以内）。手前の5枚は同じ並びの続きとして推定。
// [奥行き,高さ,半径,灯 0:手前から照る大きい傘 1:中から光る傘 2:小さく暗い傘]
export const PARASOLS=[[8.75,2.40,.36,1],[9.05,1.76,.36,1],[9.85,2.02,.50,0],[10.62,1.78,.36,1],[10.72,2.47,.36,1],
 [11.47,2.44,.34,1],[11.84,2.02,.48,0],[12.70,2.41,.36,1],[12.72,1.80,.36,1],[13.41,2.47,.36,1],[13.85,1.95,.50,0],[14.62,1.72,.38,2],[14.86,2.41,.36,1],[15.36,1.76,.35,1],
 [16.06,2.41,.50,0],[16.58,1.74,.37,1],[16.91,2.36,.36,1],[17.57,1.87,.50,0],[18.22,2.46,.35,1],[18.39,1.75,.36,1],[19.05,2.41,.37,1],[19.52,1.95,.47,0],[20.41,2.33,.34,1],[20.39,1.73,.35,1],[21.33,2.37,.50,0],[21.91,1.74,.36,1],[22.53,2.04,.36,1]]
function umbrellas(b,mobile){
 // 開幕日公式写真「全長10m以上の和傘アート」。大傘の外周に分割を多く配分する。
 // 分割数は描画用。実物の骨数を示すものではない。
 const cap=M(0xd8d0c0)
 for(const [q,y,r,g] of PARASOLS){
  const a=R-(g===0?.13:.02),large=r>.4
  const n=mobile?(large?24:18):(large?48:32)
  b.parasol(a,[y,q],r,-1,M(0xeee7da,S.umbrella,[.10,.42,.18][g]),n)
  if(!mobile)b.ball([a-.17*r/.45,y,q],.022,cap,6)
 }
}
// 仕切り。下はうねのある板、上は割竹の格子と木の手すり。
function fences(b,mobile){
 const step=mobile?.16:.098
 for(const [a0,q0,a1,q1] of katsu.fences){
  const along=a0===a1,s=along?q0:a0,e=along?q1:a1,o=along?a0:q0,n=max(1,Math.round((e-s)/1.9))
  const put=(u0,u1,y0,y1,t,m,x)=>along?b.box(o-t,o+t,y0,y1,u0,u1,m,x):b.box(u0,u1,y0,y1,o-t,o+t,m,x)
  put(s,e,F,.075,.022,black,{cell:3,skip:'yY'});put(s,e,.12,.80,.025,rib,{cell:1,skip:'yY',grain:along?2:0});put(s,e,.075,.125,.03,oak,{cell:3});put(s,e,.79,.835,.035,oak,{cell:2});put(s-.03,e+.03,1.14,1.20,.055,oak,{cell:1.5})
  for(let i=0;i<=n;i++){const u=s+(e-s)*i/n;put(max(s,u-.035),min(e,u+.035),F,1.15,.035,oak,{cell:2,skip:'yY'})}
  const c=max(2,Math.round((e-s)/step));for(let i=1;i<c;i++){const u=s+(e-s)*i/c;b.tube(along?[o,.83,u]:[u,.83,o],along?[o,1.145,u]:[u,1.145,o],.0165,M(0xc6a45e,S.wood,.2+.6*((i*7)%5)/5),mobile?4:5)}
 }
}
function benches(b,mobile){
 const c={cell:mobile?2:1}
 for(const [a0,a1,q0,q1,back] of katsu.benches){
  b.box(a0+.03,a1-.03,F,.24,q0+.03,q1-.03,black,{cell:3,skip:'yY'});b.box(a0,a1,.24,.44,q0,q1,navy,c)
  const t=.12,at={Q:[a0,a1,q1-t,q1],q:[a0,a1,q0,q0+t],a:[a0,a0+t,q0,q1],A:[a1-t,a1,q0,q1]}[back];b.box(at[0],at[1],.44,back==='a'||back==='A'?.94:.80,at[2],at[3],navy,c)
 }
}
// 注文台。のれんは壁から2m手前に下がる（勝設03・勝客04）。
function counter(b,C,P,at,mobile){
 const {a0,a1,q0,q1}=K.counter
 b.box(a0,a1+.02,.92,.965,q0,q1,oak,{cell:.8});b.side(a1-.03,.08,.92,q0,q1,1,M(0xb98a52,S.slat),{cell:.8});b.box(a0+.05,a1-.07,F,.92,q0+.02,q1-.02,M(0x3a2f26),{cell:2,skip:'yY'})
 b.face(q1-.01,a0,a1-.03,.08,.92,1,M(0xb98a52,S.slat),{cell:1});b.face(q0+.01,a0,a1-.03,.08,.92,-1,M(0xb98a52,S.slat),{cell:1})
 // 裏の作業台と、写真で見える機械。
 b.box(L+.02,L+.62,F,.86,1.0,6.2,steel,{cell:1.4});b.box(L+.02,L+.66,.86,.90,1.0,6.2,steel,{cell:1.4})
 b.box(L+.06,L+.60,.90,1.92,1.35,2.35,black,{cell:1});C.side(L+.615,.98,1.86,1.40,1.84,1,M([.10,.13,.14],3,.42),{cell:2});C.side(L+.615,.98,1.86,1.86,2.30,1,M([.10,.13,.14],3,.42),{cell:2});b.side(L+.58,1.0,1.84,1.42,2.28,1,M([.35,.40,.42],S.glow,.55),{cell:2})
 b.box(L+.10,L+.52,.90,1.24,2.62,2.95,M(0xcfd6da,S.gloss),{cell:2});b.box(L+.10,L+.55,.90,1.50,3.02,3.36,black,{cell:2});b.box(L+.10,L+.55,.90,1.50,3.42,3.78,M(0x9b8f7d,S.steel),{cell:2});b.box(L+.08,L+.56,.90,1.10,4.25,5.1,M(0x1f2423,S.gloss),{cell:2})
 for(let i=0;i<4;i++)b.tube([L+.60,1.20,2.66+i*.07],[L+.52,1.24,2.66+i*.07],.012,steel,5)
 // 台の上の端末と盆。端末は写真の黒い機器で、画面は読めない。
 b.box(a0+.18,a0+.30,.965,1.30,1.62,1.98,black,{cell:2});b.box(a0+.30,a0+.315,1.0,1.27,1.65,1.95,M(0x2c3438,S.gloss),{cell:2});b.box(a0+.1,a0+.38,.965,.985,1.58,2.02,black,{cell:2})
 for(const q of [3.6,4.3,5.0,5.7])b.box(a0+.12,a1-.10,.965,.985,q-.2,q+.2,M(0x2a2320,S.gloss),{cell:2})
 b.box(L+.005,L+.03,1.58,1.94,5.06,5.34,black,{cell:2,skip:'a'});b.side(L+.034,1.61,1.91,5.09,5.31,1,M(0xd9d6cd),{cell:2})
 // のれん5枚、棒、内照の献立板2枚、窓寄りの白い箱。
 const a=-8.05,names=['norenCow','noren1','noren2','noren3','norenEnd']
 b.tube([a,2.905,2.36],[a,2.905,6.49],.014,black,6);for(const q of [2.40,4.42,6.45])b.tube([a,2.905,q],[a,TOP,q],.008,black,5)
 names.forEach((k,i)=>{const s=2.405+.81*i;P.print(at[k],[a,2.885,s],[0,0,.785],[0,-.885,0],[1,0,0],M(0xffffff,0))
  for(let j=0;j<3;j++)b.box(a-.006,a+.006,2.88,2.925,s+.12+j*.27,s+.16+j*.27,white,{cell:3})})
 for(const q of [1.20,1.79]){b.box(a-.07,a-.012,2.26,2.70,q,q+.56,black,{cell:2});P.print(at.lit,[a-.008,2.685,q+.015],[0,0,.53],[0,-.41,0],[1,0,0],M(0xffffff,1,1.25));for(const s of [.12,.44])b.tube([a-.04,2.70,q+s],[a-.04,TOP,q+s],.006,black,4)}
 b.box(a-1.9,a,2.34,TOP,.32,1.12,white,{cell:1.2,skip:'Y'})
}
// 入口の黒い牛、戸の上の提灯と店名、右の戸の献立板、暗い写真の幕。
function entrance(b,P,at,mobile){
 cow(b,P,at,mobile)
 for(const c of [-6.084,.121]){
  for(const e of [-.86,-.60,.60,.86]){const o=[c+e,2.60,.34];b.lathe(o,[[.05,-.17],[.105,-.13],[.135,-.05],[.135,.05],[.105,.13],[.05,.17]],M([1,.30,.07],S.glow,.95),mobile?8:14);for(const y of [-.185,.17])b.lathe([o[0],o[1]+y,o[2]],[[0,0],[.055,0],[.055,.022],[0,.022]],black,8);b.tube([o[0],2.79,.34],[o[0],TOP,.34],.004,black,4)}
  P.print(at.shop,[c-.46,2.74,-.012],[.92,0,0],[0,-.145,0],[0,0,-1],M(0x1a1a1c,2))
 }
 b.box(-.01,.25,2.72,2.94,.60,.645,M(0xe8e8e4),{cell:2});P.print(at.exit,[.24,2.93,.648],[-.24,0,0],[0,-.20,0],[0,0,1],M(0xffffff,1,.9));b.tube([.12,2.94,.62],[.12,TOP,.62],.012,white,5)
 b.box(-1.78,-1.14,.98,2.18,.12,.15,M(0x1c2c55),{cell:2});P.print(at.navy,[-1.16,2.16,.154],[-.60,0,0],[0,-1.16,0],[0,0,1],M(0xffffff,0))
 P.print(at.meat,[-3.24,2.2,.075],[-.70,0,0],[0,-1.95,0],[0,0,1],M(0xffffff,0));b.box(-3.95,-3.23,.24,2.21,.05,.07,M(0x241318),{cell:2,skip:'Q'})
 // 右の壁際の黒い機械。用途は写真から分からない。
 b.box(3.38,3.98,F,1.42,.42,1.05,black,{cell:1});b.box(3.33,3.38,.75,1.30,.48,.98,M(0x3a3e42,S.gloss),{cell:1})
}
function cow(b,P,at,mobile){
 const {a,q}=COW,n=mobile?10:18,hide=M(0x1d1e21,S.hide),horn=M(0x8f8572,S.gloss),hoof=M(0x101012),H=.86,W=.92
 const X=u=>a+u,Y=y=>y*H,Q=z=>q+z*W,ring=l=>l.map(([u,y,ry,rq])=>[X(u),Y(y),q,ry*H,rq*W])
 b.loft(ring([[1.04,.98,.05,.05],[.98,.97,.26,.18],[.80,.96,.37,.27],[.42,.93,.37,.30],[-.05,.93,.40,.31],[-.38,.99,.44,.29],[-.60,1.05,.40,.235],[-.76,1.09,.32,.185],[-.90,1.12,.24,.15]]),hide,n)
 b.loft(ring([[-.76,1.19,.16,.135],[-.86,1.20,.18,.15],[-.97,1.16,.165,.13],[-1.08,1.09,.13,.095],[-1.17,1.035,.105,.088],[-1.215,1.015,.075,.07],[-1.225,1.01,.02,.02]]),hide,n)
 for(const s of [-1,1]){
  b.path([[X(-.83),Y(1.31),Q(s*.08)],[X(-.84),Y(1.36),Q(s*.20)],[X(-.93),Y(1.42),Q(s*.27)],[X(-1.05),Y(1.51),Q(s*.24)],[X(-1.12),Y(1.60),Q(s*.17)]],[.040,.035,.027,.018,.005],horn,mobile?5:8)
  b.block([X(-.78),Y(1.235),Q(s*.235)],[.055,.075,.17],hide,{roll:.2,yaw:s*.35});b.ball([X(-.985),Y(1.225),Q(s*.118)],.016,M(0x050506,S.gloss),6);b.ball([X(-1.215),Y(1.045),Q(s*.040)],.012,M(0x08080a),5)
  for(const [u,r] of [[-.42,.095],[.80,.10]]){b.path([[X(u),Y(.78),Q(s*.15)],[X(u+(u>0?.05:0)),Y(.50),Q(s*.16)],[X(u+(u>0?.0:.01)),Y(.30),Q(s*.16)],[X(u),Y(.14),Q(s*.16)]],[r+.03,r*.72,r*.50,r*.46],hide,mobile?6:9);b.tube([X(u-.01),Y(.14),Q(s*.16)],[X(u-.02),F,Q(s*.16)],r*.48,hoof,mobile?6:9,r*.60)}
 }
 b.path([[X(1.02),Y(1.18),q],[X(1.08),Y(1.0),q],[X(1.07),Y(.62),q]],[.024,.018,.014],hide,5);b.ball([X(1.07),Y(.56),q],.045,hide,6,1.7)
 // 赤い縁の白い布。背の稜から胴の両側へ垂らす。
 const c0=X(.15),c1=X(.56),top=Y(1.335)+.004,y=Y(1.255),z=.245
 for(const s of [-1,1]){P.print(at.cape,s<0?[c0,y,q-z]:[c1,y,q+z],[s<0?c1-c0:c0-c1,0,0],[0,-.40,s*.062],[0,.15,s],M(0xffffff,0));
  b.quad([[c0,top,q],[c1,top,q],[c1,y,q+s*z],[c0,y,q+s*z]],[0,.95,s*.3],[[0,0],[.41,0],[.41,.25],[0,.25]],M(0xe9e4da,S.cloth))}
}
// 左奥の部屋。勝設03の右端に見える、額2枚、白い提灯、鉢植え、低い仕切り。
function wing(b,P,at,mobile){
 for(const c of [-12.35,-14.15]){const q=W.front+.02;b.box(c-.62,c+.62,1.60,2.36,q,q+.035,oak,{cell:2,skip:'q'});b.face(q+.04,c-.56,c+.56,1.66,2.30,1,M(0xd8cdb8),{cell:1})}
 b.box(-16.6,-11.2,2.86,2.89,14.33,14.37,black,{cell:3})
 for(const a of [-12.4,-13.9,-15.4]){b.tube([a,2.86,14.35],[a,2.60,14.35],.005,black,4);b.ball([a,2.42,14.35],.205,M([1,.90,.72],S.glow,1.05),mobile?10:16,.92);b.tube([a,2.22,14.35],[a,2.04,14.35],.008,M(0x9c2b24),5);spot(b,a+.55,2.86,14.35,-.4,mobile)}
 const [pa,pq,r]=PLANT,rand=random(26),leaf=M(0x47662f)
 b.lathe([pa,F,pq],[[0,0],[r*.72,0],[r,.42],[r*.9,.42],[r*.86,.36],[0,.36]],M(0x4a4038,S.gloss),mobile?10:16)
 for(let i=0;i<5;i++){const e=i*1.31,h=1.15+.30*rand();b.path([[pa,.38,pq],[pa+.10*cos(e),.8,pq+.08*sin(e)],[pa+.30*cos(e),.38+h,pq+.2*sin(e)]],[.012,.009,.005],M(0x5a4a34),4)}
 for(let i=0,n=mobile?70:170;i<n;i++){const e=6.283*rand(),h=.95+.95*rand(),w=.10+.40*Math.sqrt(rand())*(1.25-abs(h-1.4)),o=[pa+cos(e)*w,h,max(W.front+.05,pq+sin(e)*w*.8)],t=6.283*rand(),s=.035+.03*rand()
  b.quad([[o[0]-cos(t)*s,o[1],o[2]-sin(t)*s],[o[0]+sin(t)*s*.4,o[1]+.012,o[2]-cos(t)*s*.4],[o[0]+cos(t)*s,o[1]-.02,o[2]+sin(t)*s],[o[0]-sin(t)*s*.4,o[1]+.012,o[2]+cos(t)*s*.4]],[.3*cos(t),.9,.3*sin(t)],[[0,0],[.05,0],[.05,.05],[0,.05]],leaf)}
}
function spot(b,a,y,q,tilt,mobile,lens){
 const dx=tilt*.16,x=a+dx,h=y-.20
 b.tube([a,y,q],[a,y-.07,q],.012,black,4)
 b.tube([a,y-.05,q],[x,h,q],.036,black,mobile?6:9)
 // 傘側の黒い筒の内側に見える白い発光面。筒の軸に沿って端面から離す。
 if(lens)b.tube([x+dx*.01,h-.0015,q],[x+dx*.015,h-.00225,q],.027,lens,8,.0005)
}
// 天井の黒い照明レール、空調、感知器。
function fittings(b,mobile){
 const down=M([1,.88,.68],S.glow,1.5)
 const rail=(a,q0,q1,tilt,step,lens)=>{b.box(a-.017,a+.017,TOP-.045,TOP-.015,q0,q1,black,{cell:4});for(let q=q0+.4,i=0;q<q1;q+=i++%2?step:.22)spot(b,a,TOP-.04,q,tilt,mobile,lens)}
 rail(-8.95,5.2,13.0,-.6,1.55);rail(2.85,1.2,22.9,.6,mobile?2.8:1.5,mobile?null:down)
 for(const [a,q] of [[-3.55,3.0],[-3.55,8.5],[1.9,14.6],[-9.2,17]]){b.box(a-.47,a+.47,TOP-.035,TOP-.002,q-.47,q+.47,M(0x3b3c3f),{cell:2,skip:'Y'});b.box(a-.29,a+.29,TOP-.055,TOP-.035,q-.29,q+.29,M(0x232426),{cell:2,skip:'Y'});for(const s of [-1,1])b.box(a-.33,a+.33,TOP-.043,TOP-.034,q+s*.385-.03,q+s*.385+.03,M(0x111214),{cell:2,skip:'Y'})}
 for(const a of WASH)b.lathe([a,(a<L?2.92:TOP)-.06,B-.22],[[0,0],[.045,0],[.045,.06]],black,mobile?6:9)
 for(const [a,q] of [[-3.5,1.4],[-3.5,14.9],[1.9,8.6],[-9.2,14.8]])b.lathe([a,TOP-.045,q],[[0,0],[.05,.008],[.055,.045]],M(0xe6e4df),mobile?6:10)
 for(const [a,q] of [[-6.1,1.2],[-4.9,2.6],[-2.6,1.6],[.1,1.2],[-1.0,2.7],[1.9,2.2],[-3.55,4.7],[-3.55,10.8],[-3.55,13.0],[-3.55,18.2],[-3.55,21.5],[-6.1,21.7],[-6.1,8.6],[-6.1,15.0],[1.9,5.2],[1.9,11.2],[1.9,17.6],[1.9,21.2]])b.lathe([a,TOP-.008,q],[[0,0],[.042,0],[.05,.006]],down,mobile?6:10)
}
// 並べる椅子と卓。椅子は背に細い丸棒の並ぶ木製、卓は黒い一本脚。
export function chair(mobile){
 const b=builder(mobile),m=M(0xffffff,S.wood,.4),n=mobile?3:6
 const seat=[];for(let i=0,k=mobile?8:16;i<k;i++){const e=2*PI*i/k,c=cos(e),s=sin(e);seat.push([.205*Math.sign(c)*Math.pow(abs(c),.7)+.0,.215*Math.sign(s)*Math.pow(abs(s),.7)])}
 {const top=seat.map(([x,z])=>b.v([x,.455,z],[0,1,0],[x,z],m)),low=mobile?null:seat.map(([x,z])=>b.v([x*.93,.422,z*.93],[0,-1,0],[x,z],m));for(let i=2;i<seat.length;i++){b.tri(top[0],top[i-1],top[i]);if(low)b.tri(low[0],low[i-1],low[i])}
  for(let i=0;i<seat.length;i++){const p=seat[i],r=seat[(i+1)%seat.length];b.quad([[p[0],.455,p[1]],[r[0],.455,r[1]],[r[0]*.93,.422,r[1]*.93],[p[0]*.93,.422,p[1]*.93]],[p[0]*4.6,0,p[1]*4.6],[[0,0],[.08,0],[.08,.03],[0,.03]],m)}}
 for(const x of [-1,1])for(const z of [-1,1])b.tube([x*.13,.43,z*.14],[x*.195,F,z*.20],.017,m,n,.012)
 for(const z of [-1,1])if(!mobile)b.tube([-.165,.20,z*.17],[.165,.20,z*.17],.010,m,5);if(!mobile)b.tube([0,.20,-.17],[0,.20,.17],.010,m,5)
 // 背。前は +a。
 const k=mobile?4:6;for(let i=0;i<=k;i++){const z=-.17+.34*i/k,o=i===0||i===k;b.tube([-.165-.015*cos(z*6),.45,z],[-.265+.05*z*z*8,.835,z*1.17],o?.013:.0075,m,mobile?3:5)}
 const rail=[];for(let i=0,g=mobile?3:6;i<=g;i++){const z=-.225+.45*i/g;rail.push([-.27+1.1*z*z,.86-.35*z*z,z])}
 for(let i=1;i<rail.length;i++){const p=rail[i-1],r=rail[i],c=p.map((x,j)=>(x+r[j])/2);b.block(c,[.026,.066,Math.hypot(r[0]-p[0],r[2]-p[2])+.006],m,{yaw:Math.atan2(r[0]-p[0],r[2]-p[2])})}
 return b.geometry()
}
export function table(mobile){
 const b=builder(mobile),m=M(0xffffff,S.wood,.6),k=M(0x1a1a1c)
 b.box(-.5,.5,.700,.738,-.5,.5,m,{cell:9,grain:0});b.box(-.04,.04,.05,.70,-.055,.055,k,{cell:9,skip:'yY'});b.box(-.26,.26,F,.055,-.31,.31,k,{cell:9,skip:'y'});b.box(-.22,.22,.675,.70,-.27,.27,k,{cell:9,skip:'Y'})
 return b.geometry()
}
// 卓上の調味料と紙の箱。
export function caddy(mobile){
 const b=builder(mobile),n=mobile?6:9
 b.box(-.05,.05,.738,.86,-.06,.06,M(0xc9b48e),{cell:9,skip:'y'});b.box(-.035,.035,.86,.90,-.045,.045,M(0xf2f1ee),{cell:9,skip:'y'})
 b.lathe([.0,.738,.13],[[.028,0],[.028,.11],[.012,.135],[.012,.16],[0,.16]],M(0x30201a,S.gloss),n);b.lathe([.0,.738,-.13],[[.03,0],[.03,.075],[.0,.08]],M(0x222326,S.gloss),n)
 return b.geometry()
}
