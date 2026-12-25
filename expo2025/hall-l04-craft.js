// 展示機 Joby S4 N542JX。車輪・プロペラ軸・胴の輪郭は10月8日の三方向の写真を
// 格納庫の窓に合わせて重ねた位置。公式の全長約7.6m・全幅約14m・全高約3.5mで照合した。
import {K} from './hall-l04-parts.js'
import {tile,paintU,paintY} from './hall-l04-print.js'
export const AXIS=-16.50
const shell=0xd9dcdf,navy=0x16267c,cyan=0x1d93c4,black=0x0b0c10,metal=0xa7abaf,dark=0x24262b
// 胴の断面 [u, 下端, 上端, 半幅]
const body=[[-13.25,.86,.90,.02],[-13.32,.77,1.0,.12],[-13.5,.66,1.13,.27],[-13.9,.565,1.39,.47],[-14.4,.525,1.65,.595],[-15,.515,1.86,.695],[-15.6,.525,1.98,.72],
 [-16.3,.555,2.03,.705],[-16.9,.625,2.02,.63],[-17.5,.76,1.97,.51],[-18.2,.98,1.89,.36],[-18.75,1.18,1.80,.235],[-19.15,1.30,1.735,.135],[-19.5,1.42,1.665,.08],[-19.75,1.525,1.585,.02]]
function station(u){
 let i=1;while(i<body.length-1&&u<body[i][0])i++
 const a=body[i-1],b=body[i],t=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])))
 return a.map((v,j)=>v+(b[j]-v)*t)
}
const POW=2.5
export function hullWidth(u,y){
 const [,l,h,w]=station(u),c=(l+h)/2,r=(h-l)/2,q=Math.abs((y-c)/r)
 return q>=1?0:w*(1-q**POW)**(1/POW)
}
const [s0,t0,s1,t1]=tile.livery
const paint=(u,y)=>[s0+(u-paintU[0])/(paintU[1]-paintU[0])*(s1-s0),t0+Math.max(.004,Math.min(.996,(paintY[1]-y)/(paintY[1]-paintY[0])))*(t1-t0)]
function hull(p){
 const us=[];for(let u=-13.25;u>-14.2;u-=.12)us.push(u);for(let u=-14.2;u>-19.75;u-=.21)us.push(u);us.push(-19.75)
 const n=40
 const grid=us.map(u=>{
  const [,l,h,w]=station(u),c=(l+h)/2,r=(h-l)/2
  return Array.from({length:n+1},(_,j)=>{
   const g=j*2*Math.PI/n,a=Math.cos(g),b=Math.sin(g),f=(Math.abs(a)**POW+Math.abs(b)**POW)**(-1/POW)
   return [u,c+r*b*f,AXIS+w*a*f]
  })
 })
 p.sheet(grid,0xffffff,K.livery,true,(i,j)=>paint(grid[i][j][0],grid[i][j][1]))
}
// 胴の表面に沿う文字。side=1 は展示写真の手前側、-1 は反対側。
function onHull(p,a,b,l,h,t,side,ink=K.ink){
 const n=16,m=10,[s,v,S,V]=t
 const g=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>{const u=a+(b-a)*i/n,y=l+(h-l)*j/m;return [u,y,AXIS+side*(hullWidth(u,y)+.012)]}))
 p.sheet(g,0xffffff,ink,false,(i,j)=>[side>0?s+(S-s)*i/n:S-(S-s)*i/n,V-(V-v)*j/m])
}
const podC=2.11,podR=u=>{const q=[[-15.98,.02],[-15.7,.125],[-15.2,.235],[-14.7,.285],[-14.3,.283],[-14.07,.255]];let i=1;while(i<q.length-1&&u>q[i][0])i++;const a=q[i-1],b=q[i],t=(u-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,t))}
function onPod(p,r,side,a,b,l,h,t){
 const n=10,m=8,[s,v,S,V]=t
 const g=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>{const u=a+(b-a)*i/n,y=l+(h-l)*j/m,R=podR(u);return [u,y,AXIS+r+side*(Math.sqrt(Math.max(.0004,R*R-(y-podC)**2))+.010)]}))
 p.sheet(g,0xffffff,K.ink,false,(i,j)=>[side>0?s+(S-s)*i/n:S-(S-s)*i/n,V-(V-v)*j/m])
}
// 5枚羽根。先端の白と、その内側の細い白帯は写真から。
function rotor(p,u,d,y,phase,R=1.48){
 const ts=[0,.08,.2,.36,.54,.7,.82,.876,.878,.892,.894,.935,.937,.975,1]
 for(let i=0;i<5;i++){
  const a=phase+i*Math.PI*.4,ca=Math.cos(a),sa=Math.sin(a)
  const grid=ts.map(t=>{
   const r=.13+(R-.13)*t,chord=t<.08?.15:.19+.155*Math.sin(Math.PI*Math.min(1,.13+t*.74))-(t>.93?(t-.93)*1.9:0),pitch=.92-.50*t,thick=.046-.036*t,drop=.028*t-.085*t**3
   return [[-.5,0],[-.2,.5],[.2,.42],[.5,0],[.2,-.38],[-.2,-.42],[-.5,0]].map(([x,z])=>{
    const s=x*chord*Math.cos(pitch)-z*thick*Math.sin(pitch),h=x*chord*Math.sin(pitch)+z*thick*Math.cos(pitch)
    return [u+r*ca-s*sa,y+drop+h,d+r*sa+s*ca]
   })
  })
  p.sheet(grid,i=>(i===8||i===9||i>=12)?0xe4e6e8:black,K.rubber,true)
 }
 // 銀の環、黒い根元、尖った鼻。
 p.lathe(u,d,[[y-.215,.10],[y-.21,.135],[y-.105,.135],[y-.10,.125],[y-.07,.155],[y-.01,.168],[y+.07,.160],[y+.15,.128],[y+.23,.082],[y+.285,.035],[y+.305,.002]],i=>i<3?0xb4b7ba:i<4?0x3a3c40:black,K.black,20)
}
function wing(p){
 const cut=[[0,-15.52,1.18,1.88,.21],[.7,-15.52,1.14,1.895,.195],[1.4,-15.53,1.04,1.985,.175],[2.2,-15.64,.95,2.065,.155],[2.78,-15.76,.80,2.10,.145],[4.1,-15.78,.82,2.035,.115],[5.36,-15.97,.68,1.915,.10]]
 const foil=[[1,0],[.72,.22],[.42,.40],[.17,.40],[.04,.21],[0,0],[.05,-.17],[.2,-.26],[.45,-.26],[.75,-.13],[1,0]]
 for(const s of [-1,1])p.sheet(cut.map(([r,u,c,y,t])=>foil.map(([x,h])=>[u+c*(.5-x),y+t*h*1.35,AXIS+s*r])),shell,K.gloss,true)
}
function pods(p){
 for(const s of [-1,1]){
  const d=AXIS+s*2.77
  const rows=[-15.98,-15.85,-15.7,-15.45,-15.2,-14.95,-14.7,-14.5,-14.3,-14.18,-14.07]
  p.sheet(rows.map(u=>Array.from({length:25},(_,j)=>{const g=-j*Math.PI/12,r=podR(u);return [u,podC+r*Math.sin(g),d+r*Math.cos(g)]})),shell,K.gloss,true)
  // 開いた前端と傾斜機構。写真の腕、ばね、配線の束を細い棒で組む。
  p.tube([-14.075,podC,d],[-14.17,podC,d],.236,0x6d7278,K.steel,24,.2,false);p.tube([-14.19,podC,d],[-14.2,podC,d],.215,dark,K.steel,20)
  const hub=[-13.77,2.5,AXIS+s*2.82]
  for(const e of [-1,1]){
   p.beam([-14.18,podC-.09,d+e*.1],[-13.84,2.26,hub[2]+e*.115],.035,.055,0x5b5f64);p.beam([-13.84,2.26,hub[2]+e*.115],[-13.76,2.52,hub[2]+e*.12],.035,.055,0x5b5f64)
   p.beam([-14.16,podC+.13,d+e*.13],[-13.86,2.4,d+e*.1],.022,.03,0x35383d);p.tube([-14.15,podC+.02,d+e*.05],[-13.9,2.36,d+e*.045],.018,0x8d9195,K.steel,7)
   p.beam([-14.05,2.1,d+e*.11],[-13.95,2.32,d-e*.11],.018,.024,0x3b3e43)
  }
  p.path([[-14.16,2.0,d],[-13.99,2.05,d+.04],[-13.86,2.21,d+.03],[-13.8,2.45,d+.02]],.014,0x191b20,K.rubber)
  p.beam([-13.95,2.2,d-.13],[-13.95,2.2,d+.13],.045,.045,metal)
  // 羽根の下の白い半覆い。手前が低い斜めの切口。
  const cowl=[[2.50,.262,.262],[2.45,.272,.268],[2.37,.258,.24],[2.30,.205,.16],[2.265,.10,.06]]
  p.sheet(cowl.map(([y,a,b],i)=>Array.from({length:19},(_,j)=>{const g=-Math.PI*.93+j*Math.PI*1.86/18,r=(a+b)/2+(a-b)/2*Math.cos(g);return [hub[0]+.02+r*Math.cos(g),y+(i>2?.07*(1-Math.cos(g))*.5:0),hub[2]+r*Math.sin(g)]})),shell,K.gloss,false)
  p.lathe(hub[0],hub[2],[[2.36,.05],[2.38,.12],[2.48,.15],[2.56,.12]],dark,K.steel,16)
  rotor(p,hub[0],hub[2],2.76,s>0?.506:.62)
  // 点検蓋のねじと継ぎ目
  for(let i=0;i<9;i++)p.tube([-15.3+i*.13,podC-.2,d+s*.19],[-15.3+i*.13,podC-.203,d+s*.196],.006,0x9ea2a6,K.steel,5)
  onPod(p,s*2.77,s,-15.29,-14.39,1.985,2.308,tile.joby);onPod(p,s*2.77,-s,-15.33,-14.29,1.955,2.305,tile.ana)
 }
}
// 翼端の筒の表面。g は機首側からの方位、w は半分の開き。
function onTip(p,u,d,g,w,l,h,t){
 const n=4,f=i=>g+w-2*w*i/n
 p.sheet(Array.from({length:n+1},(_,i)=>[l,h].map(y=>{const r=.254+(y-1.62)*.045,a=f(i);return [u+.03*(2.4-y)*.5+r*Math.cos(a)*1.006,y,d+r*.96*Math.sin(a)*1.006]})),t?0xffffff:0x16181c,t?K.ink:K.black,false,(i,j)=>t?[t[0]+(t[2]-t[0])*i/n,j?t[1]:t[3]]:[0,0])
}
function tips(p){
 for(const s of [-1,1]){
  const d=AXIS+s*5.64,u=-16.2
  // 下端は斜めに切れ、腹側に小窓がある。
  const rows=[[1.345,.13],[1.365,.20],[1.43,.236],[1.62,.25],[1.95,.265],[2.3,.277],[2.6,.277],[2.74,.27],[2.785,.225],[2.79,.12]]
  p.sheet(rows.map(([y,r],i)=>Array.from({length:25},(_,j)=>{const g=-j*Math.PI/12,x=Math.cos(g);return [u+r*x+.03*(2.4-y)*.5,y-(i<3?.05*x:0),d+r*.96*Math.sin(g)]})),shell,K.gloss,true)
  p.lathe(u+.02,d,[[1.35,.001],[1.355,.13]],dark,K.steel,16);p.lathe(u,d,[[2.78,.16],[2.87,.13]],dark,K.steel,16)
  rotor(p,u,d,3.06,s>0?.224:.2)
  // 主翼の継手
  p.sheet([[5.28,.08],[5.38,.095],[5.5,.105]].map(([r,h])=>Array.from({length:13},(_,j)=>{const g=j*Math.PI/6;return [-15.96+.34*Math.cos(g),1.915+h*Math.sin(g),AXIS+s*r]})),shell,K.gloss,true)
  onTip(p,u,d,s*.75,.13,1.615,1.69)
 }
 // 写真で読める手前側の番号だけ
 onTip(p,-16.2,AXIS+5.64,.14,.15,1.59,1.70,tile.seven)
}
function tail(p){
 for(const s of [-1,1]){
  // 外側へ上がり前へ寄る尾翼。後縁側は水色。
  const cut=[[.06,-19.72,-18.93,1.60,.10],[.7,-19.47,-18.74,1.95,.095],[1.5,-19.16,-18.5,2.39,.085],[2.2,-18.88,-18.3,2.775,.075]]
  const foil=[[0,0],[.10,.32],[.3,.5],[.62,.45],[.9,.2],[1,0],[.9,-.2],[.62,-.45],[.3,-.5],[.10,-.32],[0,0]]
  const nn=[0,.8765,-.4814*s]
  p.sheet(cut.map(([r,a,b,y,t])=>foil.map(([x,h])=>[a+(b-a)*x,y+t*h*nn[1],AXIS+s*r+t*h*nn[2]])),(i,j)=>j<=1||j>=9?cyan:navy,K.gloss,true)
  // 外側の面の ANA。根元から先端へ読む。
  const t=tile.anaTail,at=(r,x)=>{const i=r<1.5?1:2,a=cut[i],b=cut[i+1],k=(r-a[0])/(b[0]-a[0]),m=a.map((v,j)=>v+(b[j]-v)*k);return [m[1]+(m[2]-m[1])*x,m[3]-(m[4]*.5+.004)*nn[1],AXIS+s*r-(m[4]*.5+.004)*nn[2]]}
  p.face(s>0?[at(.86,.76),at(1.92,.76),at(1.92,.30),at(.86,.30)]:[at(1.92,.76),at(.86,.76),at(.86,.30),at(1.92,.30)],0xffffff,K.inkLight,[[t[0],t[3]],[t[2],t[3]],[t[2],t[1]],[t[0],t[1]]])
  const d=AXIS+s*2.2
  p.lathe(-18.49,d,[[2.32,.001],[2.33,.12],[2.47,.17],[2.75,.208],[2.98,.206],[3.04,.17]],navy,K.gloss,20)
  rotor(p,-18.49,d,3.22,s>0?.623:.75)
 }
}
function gear(p){
 for(const s of [-1,1]){
  const d=AXIS+s*1.26
  p.tube([-15.92,.52,AXIS+s*.42],[-16.38,.18,AXIS+s*1.16],.056,shell,K.gloss,10,.04);p.beam([-16.36,.19,AXIS+s*1.12],[-16.42,.145,AXIS+s*1.38],.05,.07,shell,K.gloss)
  p.tube([-16.40,.144,d-.05],[-16.40,.144,d+.05],.132,0x17181b,K.rubber,20);p.tube([-16.40,.144,d-.055],[-16.40,.144,d+.055],.062,0xb9bcbe,K.steel,14)
 }
 // 首輪は黒い小型の運搬台に載る。
 p.tube([-13.93,.60,AXIS],[-13.42,.36,AXIS],.036,shell,K.gloss,10,.028);p.beam([-13.43,.37,AXIS],[-13.37,.27,AXIS],.075,.10,shell,K.gloss);for(const s of [-1,1])p.block([-13.36,.20,AXIS+s*.075-.018],[-13.28,.30,AXIS+s*.075+.018],shell,K.gloss);p.block([-13.33,.215,AXIS-.09],[-13.27,.25,AXIS+.09],metal,K.steel)
 p.tube([-13.42,.255,AXIS-.04],[-13.42,.255,AXIS+.04],.112,0x17181b,K.rubber,18);p.tube([-13.42,.255,AXIS-.045],[-13.42,.255,AXIS+.045],.05,0xb9bcbe,K.steel,12)
 const C=AXIS-.09
 p.block([-13.66,.045,C-.2],[-12.99,.13,C+.2],0x8f9396,K.steel)
 for(const s of [-1,1]){
  const d=C+s*.215
  p.block([-13.62,.012,d-.06],[-13.03,.13,d+.06],0x202226,K.rubber);for(const u of [-13.62,-13.03])p.tube([u,.071,d-.06],[u,.071,d+.06],.059,0x202226,K.rubber,12)
  for(let i=0;i<14;i++)p.block([-13.61+i*.043,.128,d-.062],[-13.59+i*.043,.139,d+.062],0x33363b,K.rubber,'f')
 }
 p.block([-13.15,.13,C-.13],[-13.0,.175,C+.07],0xa61c22,K.paint);p.block([-13.60,.13,C-.13],[-13.24,.145,C+.13],0x55595e,K.steel)
 for(const s of [-1,1])p.beam([-13.55,.19,AXIS+s*.12],[-13.1,.19,AXIS+s*.12],.03,.05,metal)
 for(let i=0;i<5;i++)p.block([-12.988,.06,C-.17+i*.075],[-12.982,.09,C-.12+i*.075],0x1a1b1e,K.rubber)
}
function details(p){
 // 機首右寄りの計測棒と、飛行前に外す赤い帯
 // 端の位置は25番と26番の画素から求めた（太い管の端 -12.15、先の留め具 -11.46）。
 const at=u=>[u,.794-.004*(u+13.24),AXIS+.27+.028*(u+13.24)]
 p.tube(at(-13.40),at(-12.17),.034,0x101114,K.rubber,12,.031);p.tube(at(-12.17),at(-12.14),.031,0x101114,K.rubber,12,.014);p.tube(at(-12.14),at(-11.50),.008,0x1a1b1e,K.rubber,6)
 {const a=at(-11.72),e=at(-11.46);p.tube(a,[a[0],a[1],a[2]-.054],.004,0x3a3936,K.rubber,5);p.tube([a[0],a[1],a[2]-.05],[a[0],a[1],a[2]-.058],.008,0xd6d6d2,K.paint,6)
  p.tube(at(-11.515),at(-11.475),.013,0xeceeee,K.paint,8,.008)
  for(let i=0;i<9;i++)p.tube([e[0]-.01,e[1]-.012-i*.018,e[2]],[e[0]-.01,e[1]-.03-i*.018,e[2]],.007,i%3===2?0xe4dcda:0xb8222b,K.paint,5)}
 const t=tile.ribbon
 for(const [u,r,y] of [[-13.80,.43,.93],[-13.80,-.43,.93],[-13.95,-.49,.80]]){
  const d=AXIS+r,w=.024,l=.33
  p.tube([u,y+.02,d],[u+.07,y+.02,d+Math.sign(r)*.02],.018,0xc0272f,K.paint,8)
  p.face([[u-w,y-l,d+Math.sign(r)*.03],[u+w,y-l+.01,d+Math.sign(r)*.03],[u+w,y+.01,d+Math.sign(r)*.03],[u-w,y+.01,d+Math.sign(r)*.03]],0xffffff,K.print,[[t[0],t[3]],[t[2],t[3]],[t[2],t[1]],[t[0],t[1]]])
 }
 // 屋根の空中線と腹の小片、翼下の計測器
 p.beam([-15.9,2.03,AXIS],[-15.94,2.33,AXIS],.012,.045,0xdfe1e4,K.gloss,[1,0,0]);p.beam([-16.8,2.02,AXIS],[-16.85,2.13,AXIS],.02,.12,shell,K.gloss,[1,0,0])
 for(const [u,y] of [[-15.35,.51],[-17.2,.68],[-17.9,.88]])p.beam([u,y,AXIS],[u-.04,y-.09,AXIS],.012,.09,shell,K.gloss,[1,0,0])
 for(const s of [-1,1]){p.lathe(-15.25,AXIS+s*4.0,[[1.76,.001],[1.77,.05],[1.86,.085],[2.0,.09],[2.09,.08]],shell,K.gloss,14);p.tube([-15.18,1.84,AXIS+s*4.0],[-15.155,1.84,AXIS+s*4.0],.03,0x101216,K.black,10)}
 // 登録記号の字高は約0.30m。二方向の写真の画素を胴の面へ投影した位置。
 for(const s of [1,-1]){onHull(p,-18.95,-17.01,1.13,1.556,tile.reg,s);onHull(p,-15.80,-15.0,.655,.75,tile.trial,s,K.inkLight);onHull(p,-17.60,-17.10,.99,1.22,tile.aero,s)}
}
export function craft(p){hull(p);wing(p);pods(p);tips(p);tail(p);gear(p);details(p)}
