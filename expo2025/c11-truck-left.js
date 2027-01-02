// 左の軽食の車。2025年6月29日の写真と7月4日公開の動画（8〜13秒）で見える側を作る。
// 車体の後ろが受渡し口、広場側は跳ね上げ戸を少し開けた状態、運転席は格子の奥。人物と車の番号は入れない。
import {left,sign,queue} from './c11-truck-plan.js'
import {RED,DEEP,WHITE,ALU,BLACK,PAINT,SATIN,METAL,RUBBER,GLASS,LAMP,ROOM,STEEL,GLOW,CHROME,PAPER,rect,pierced,casing,prism,sweep,wheel,lifted,strut,latch,pole,belt,seam} from './c11-truck-kit.js'
import {areas} from './c11-truck-print.js'

const {long:L,wide:W,body:[B,T],roof,serve,side,back,awning,flap}=left
const H=Math.PI/2
// 跳ね上げ戸の下端より少し上に口の下枠がある。
const mouth=[side[0],side[1],side[2]+.03,side[3]]
const cream=[.86,.87,.86]

function box(a){
 // 広場側
 pierced(a,[-L,0,B,T],mouth,0,PAINT,RED);casing(a,mouth,.022,.006,.045,SATIN,WHITE)
 pierced(a,[-L+.03,-.03,B+.03,T-.04],mouth,-.045,ROOM,cream)
 // 後ろ。uは -z。
 a.at(0,0,0,H,a=>{
  const o=[-serve[1],-serve[0],serve[2],serve[3]]
  pierced(a,[0,W,B,T],o,0,PAINT,RED);casing(a,o,.026,.010,.05,SATIN,WHITE)
  pierced(a,[.045,W-.045,B+.03,T-.04],o,-.05,ROOM,cream)
  // 角の折り返し。
  seam(a,.036,.040,B,T,.0015);seam(a,W-.040,W-.036,B,T,.0015)
  latch(a,o[0]-.045,1.45,.004,-1);latch(a,o[1]+.045,1.45,.004,1)
  lifted(a,-awning.z[1],-awning.z[0],[2.318,.012],awning.out,awning.drop,[SATIN,[.80,.805,.81]])
  strut(a,[o[0]+.012,1.86,.006],[o[0]+.012,2.292,.40]);strut(a,[o[1]-.012,1.86,.006],[o[1]-.012,2.292,.40])
  // 換気口の赤い覆いと、下へ伸びる線。
  const hood=[[0,2.305],[.115,2.285],[.150,2.235],[.150,2.115],[.135,2.085],[0,2.085]]
  a.at(1.262,0,0,-H,a=>prism(a,hood,-.178,.178,PAINT,RED))
  rect(a,1.20,1.31,2.155,2.205,.1512,PAPER,[.72,.72,.70])
  a.path([[1.418,2.09,.012],[1.424,1.55,.010],[1.416,.95,.010],[1.420,.58,.008]],.0055,RUBBER,BLACK,5)
 })
 // 館側
 a.at(0,0,-W,Math.PI,a=>{
  const o=[-back[1],-back[0],back[2],back[3]]
  pierced(a,[0,L,B,T],o,0,PAINT,RED);casing(a,o,.026,.008,.05,SATIN,WHITE)
  pierced(a,[.03,L-.03,B+.03,T-.04],o,-.05,ROOM,cream)
 })
 // 屋根と縁、床、運転席側の仕切り。
 a.poly([[-L,T,0],[0,T,0],[0,T,-W],[-L,T,-W]],PAINT,RED)
 a.box(-L,0,T,roof,-.022,.004,PAINT,RED,'b');a.box(-L,0,T,roof,-W-.004,-W+.022,PAINT,RED,'b')
 a.box(-.022,.004,T,roof,-W+.022,-.022,PAINT,RED,'b')
 a.poly([[-L+.03,T-.04,-.045],[-.05,T-.04,-.045],[-.05,T-.04,-W+.05],[-L+.03,T-.04,-W+.05]],ROOM,cream)
 a.poly([[-L+.03,B+.05,-.045],[-.05,B+.05,-.045],[-.05,B+.05,-W+.05],[-L+.03,B+.05,-W+.05]],ROOM,[.50,.51,.52])
 a.at(-L+.03,0,0,H,a=>rect(a,.045,W-.05,B+.05,T-.04,0,ROOM,cream))
 a.at(-L,0,0,-H,a=>rect(a,-W,0,B,1.70,0,PAINT,RED))
 a.poly([[-L,B,0],[0,B,0],[0,B,-W],[-L,B,-W]],RUBBER,BLACK)
 // 屋根の縁の丸い金具。
 for(const x of [-1.86,-1.155,-.63])a.ball(x,roof+.012,-.026,.028,.028,.028,CHROME,[.62,.63,.65],10,6)
}
// 広場側の跳ね上げ戸。上の蝶番から下端が少し浮く。
function shutter(a){
 const [x0,x1]=flap.x,y0=1.365,y1=2.322,o=flap.out,p=(x,k,d)=>[x,y1+(y0-y1)*k,.012+o*k+d]
 a.poly([p(x0,1,.024),p(x1,1,.024),p(x1,0,.024),p(x0,0,.024)],PAINT,RED)
 a.poly([p(x0,1,0),p(x1,1,0),p(x1,0,0),p(x0,0,0)],SATIN,WHITE)
 for(const x of [x0,x1])a.poly([p(x,1,0),p(x,1,.024),p(x,0,.024),p(x,0,0)],SATIN,WHITE)
 a.poly([p(x0,1,0),p(x1,1,0),p(x1,1,.024),p(x0,1,.024)],PAINT,[.52,.12,.14])
 // 下の水切りと金具。
 a.box(-L+.01,-.01,1.058,1.076,0,.014,PAINT,RED,'n')
 latch(a,-.30,1.066,.014,1);latch(a,-1.625,1.066,.014,-1)
 a.box(-.33,-.27,2.29,2.315,.012,.05,CHROME,[.62,.63,.64],'n')
}
function inside(a){
 const floor=B+.05
 // 蛍光灯。窓の左上に写る。
 a.box(-1.22,-.12,T-.075,T-.045,-1.16,-1.06,GLOW,[1.18,1.22,1.18],'t')
 // 作業台は天板と見付けで明度を分ける。元の上面は省く。
 a.box(-L+.05,-.22,1.31,1.345,-W+.06,-.98,STEEL,[.48,.49,.50],'t')
 a.poly([[-L+.05,1.345,-.98],[-.22,1.345,-.98],[-.22,1.345,-W+.06],[-L+.05,1.345,-W+.06]],STEEL,[.62,.63,.64])
 a.box(-L+.05,-.22,floor,1.31,-W+.06,-1.02,STEEL,[.50,.51,.52],'tb')
 a.box(-L+.05,-.42,1.20,1.235,-.42,-.055,STEEL,[.48,.49,.50],'t')
 a.poly([[-L+.05,1.235,-.055],[-.42,1.235,-.055],[-.42,1.235,-.42],[-L+.05,1.235,-.42]],STEEL,[.62,.63,.64])
 a.box(-L+.05,-.42,floor,1.20,-.40,-.055,STEEL,[.50,.51,.52],'tb')
 // 会計機と決済端末。窓の下枠の上。
 a.at(-.03,0,0,H,a=>{
  const s=serve[2]
  a.box(.505,.838,s+.003,s+.012,-.20,.012,SATIN,WHITE)
  a.box(.505,.66,s+.012,s+.175,-.19,-.035,RUBBER,[.06,.06,.065],'b')
  // 傾斜面の両脇と奥を既存の上面まで閉じる。
  const body=[.06,.06,.065]
  for(const x of [.505,.66]){
   const sideFace=[[x,s+.175,-.035],[x,s+.175,-.13],[x,s+.205,-.13]]
   a.poly(x===.505?sideFace.reverse():sideFace,RUBBER,body)
  }
  a.poly([[.66,s+.175,-.13],[.505,s+.175,-.13],[.505,s+.205,-.13],[.66,s+.205,-.13]],RUBBER,body)
  a.poly([[.505,s+.175,-.035],[.66,s+.175,-.035],[.66,s+.205,-.13],[.505,s+.205,-.13]],GLASS,[.03,.032,.036])
  a.box(.70,.92,s+.012,s+.055,-.16,-.02,RUBBER,[.07,.07,.075],'b');a.box(.74,.80,s+.055,s+.090,-.14,-.05,RUBBER,[.05,.05,.055],'b')
 })
}
// 運転席。側面は輪の逃げを残した一枚、前面は角を丸めて回す。
const nose=[[-3.215,.14],[-3.235,.30],[-3.237,.52],[-3.232,.71],[-3.222,.93],[-3.212,.99],[-2.955,1.57],[-2.89,1.625],[-2.62,1.66],[-1.955,1.63]]
const front=y=>{
 for(let i=1;i<8;i++)if(y<=nose[i][1]){const [x0,y0]=nose[i-1],[x1,y1]=nose[i];return x0+(x1-x0)*Math.max(0,(y-y0)/(y1-y0))}
 return nose[7][0]
}
const lean=y=>.15*Math.max(0,y-.95)
const CZ=[-W+.012,-.012]
function cab(a){
 const hub=left.wheels[1],R=.305,ys=[.14,.24,.34,.44,.55,.72,.95,1.25,1.50,1.62]
 const arch=x=>Math.abs(x-hub)<R?left.wheel.y+Math.sqrt(R*R-(x-hub)**2):.14
 const xs=[-9,-2.90,-2.80,-2.76,-2.70,-2.61,-2.50,-2.39,-2.30,-2.24,-2.20,-2.10,-1.955]
 for(const s of [0,1]){
  const z=y=>s?CZ[1]-lean(y):CZ[0]+lean(y)
  a.grid(xs.length-1,ys.length-1,(u,v,i,j)=>{
   const x=Math.max(front(ys[j])+.07,xs[i]),y=Math.max(ys[j],arch(x));return [x,y,z(y)]
  },PAINT,RED)
  // 扉の窓、継ぎ目、取っ手。
  const e=s?.004:-.004,q=(x,y)=>[x,y,z(y)+e]
  a.poly([q(-3.035,.965),q(-2.155,1.055),q(-2.170,1.475),q(-2.735,1.465)],GLASS,[.035,.038,.045])
  for(const [x,y0,y1] of [[-2.095,.20,1.53],[-3.045,.60,.96]])a.poly([q(x,y0),q(x+.006,y0),q(x+.006,y1),q(x,y1)],PAINT,DEEP)
  a.poly([q(-2.25,.905),q(-2.13,.905),q(-2.13,.955),q(-2.25,.955)],RUBBER,BLACK)
  // 輪の奥。
  const k=s?CZ[1]-.21:CZ[0]+.21;a.poly([[hub-R,.10,k],[hub+R,.10,k],[hub+R,.56,k],[hub-R,.56,k]],RUBBER,[.02,.02,.022])
 }
 const ease=u=>Math.abs(2*u-1)**5*.07
 a.grid(12,nose.length-1,(u,v,i,j)=>{const [x,y]=nose[j],i0=lean(y);return [x+(j<8?ease(u):0),y,CZ[0]+i0+(CZ[1]-CZ[0]-2*i0)*u]},PAINT,RED)
 // 前の窓と灯。
 a.grid(12,1,(u,v)=>{const y=1.02+.51*v,w=.05+.90*u,i0=lean(y);return [front(y)+ease(w)-.005,y,CZ[0]+i0+(CZ[1]-CZ[0]-2*i0)*w]},GLASS,[.035,.038,.045])
 for(const [w0,w1] of [[.03,.16],[.84,.97]])a.grid(3,1,(u,v)=>{const y=.72+.20*v,w=w0+(w1-w0)*u;return [front(y)+ease(w)-.006,y,CZ[0]+(CZ[1]-CZ[0])*w]},LAMP,[.62,.63,.64])
 a.poly([[-1.955,.14,CZ[0]],[-1.955,.14,CZ[1]],[-1.955,1.63,CZ[1]-.1],[-1.955,1.63,CZ[0]+.1]],PAINT,RED)
}
// 運転席の上へ張り出した荷室。
function brow(a){
 const line=[[-3.005,1.68],[-3.005,1.80],[-2.965,1.93],[-2.905,2.14],[-2.845,2.20],[-2.755,2.24],[-2.575,2.29],[-2.305,2.34],[-L,T]]
 sweep(a,line,-W,0,PAINT,RED)
 const shape=[[-L,1.69],...line]
 for(const z of [0,-W])a.poly(shape.map(([x,y])=>[x,y,z]),PAINT,RED)
 a.poly([[-L,1.69,0],[-3.005,1.68,0],[-3.005,1.68,-W],[-L,1.69,-W]],PAINT,DEEP)
}
function chassis(a){
 // 荷台の下枠、後ろの灯火の板、下回り。
 a.box(-L-.02,.03,.475,B,-.045,.012,PAINT,RED);a.box(-L-.02,.03,.475,B,-W-.012,-W+.045,PAINT,RED)
 a.box(-.02,.035,.335,B,-W-.02,.055,PAINT,RED)
 a.at(.036,0,0,H,a=>{
  for(const u of [-.035,1.195]){a.box(u,u+.155,.375,.470,0,.012,LAMP,[.44,.035,.05],'n');a.box(u+(u<0?.105:0),u+(u<0?.155:.05),.380,.465,.012,.014,LAMP,[.70,.42,.12],'n')}
  a.box(.515,.865,.245,.470,.018,.022,PAPER,[.78,.62,.05])
 })
 a.box(-1.70,-.20,.30,.475,-1.10,-.36,RUBBER,[.05,.05,.055],'t')
 a.box(-1.55,-1.02,.24,.47,-.34,-.10,RUBBER,[.06,.06,.065])
 a.path([[-1.645,.49,-.02],[-1.725,.30,-.02],[-1.935,.28,-.02]],.018,PAINT,RED,6)
 for(const x of [-.195,-.555,-1.365])a.box(x-.028,x+.028,.492,.512,.012,.022,LAMP,[.80,.79,.74],'n')
 const {r,w,y}=left.wheel
 for(const x of left.wheels){
  wheel(a,x,y,-.006,r,w,[.50,.51,.53]);a.at(x,0,-W+.006,Math.PI,a=>wheel(a,0,y,0,r,w,[.50,.51,.53]))
  a.tube([x,y,-.14],[x,y,-W+.14],.035,RUBBER,BLACK,6)
 }
 for(const z of [-.155,-W+.01])a.box(-.300,-.290,.14,.47,z,z+.145,RUBBER,[.05,.05,.055])
 // 後ろの床下に吊った予備の車輪。
 a.lathe([[.10,.13],[.23,.115],[.262,.145],[.262,.215],[.23,.245],[.10,.235]],RUBBER,[.055,.055,.06],20,-.405,0,-.475)
}
export function leftTruck(a,b,c){
 a.at(left.at[0],0,left.at[1],left.yaw,a=>{box(a);shutter(a);inside(a);cab(a);brow(a);chassis(a)})
 b.at(left.at[0],0,left.at[1],left.yaw,b=>b.at(0,0,0,H,b=>{
  // 窓の左に吊った品書き、窓の下の飲み物の紙。
  b.card(.3765,1.593,-.012,.297,.207,areas.menu,[1.98,1.98,1.98])
  b.card(.662,1.075,.006,.414,.292,areas.drink,[.99,.99,.99])
 }))
 // 題字は上半分が飲み物の紙に隠れている。紙から出た下の部分だけを置く。
 const [u0,v0,u1,v1]=areas.logo,shown=.0875/.19
 c.at(left.at[0],0,left.at[1],left.yaw,c=>c.at(0,0,0,H,c=>c.card(.667,.985,.003,.36,.0875,[u0,v0,u1,v0+(v1-v0)*shown],[.93,.92,.92])))
}
// 広場側に立つ品書きと、帯を張った支柱。
export function leftSigns(a,b){
 const [w,h]=sign.size,y=sign.mid
 a.lathe([[0,0],[.13,0],[.13,.014],[.11,.026],[.016,.034],[.0125,.05],[.0125,1.02],[0,1.02]],RUBBER,[.06,.06,.065],16,...[sign.at[0],0,sign.at[1]])
 a.at(sign.at[0],0,sign.at[1],sign.yaw,a=>a.box(-w/2,w/2,y-h/2,y+h/2,.013,.018,SATIN,WHITE,'s'))
 b.at(sign.at[0],0,sign.at[1],sign.yaw,b=>b.card(0,y-h/2,.0182,w,h,areas.menu,[1,1,1]))
 for(const p of queue)pole(a,...p)
 belt(a,queue[0],queue[1]);belt(a,queue[1],queue[2])
}
