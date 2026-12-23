// 1階の三店の店内。醗酵食堂は発表資料の内観図と来店写真、MARE と felissimore は来店写真に合わせる。
// 写真に写らない厨房の奥、棚の品の一点ずつの種類は近似。店の人形や縫いぐるみは特定の商品を写さず、形と色だけで表す。
import {K,IN,OUT} from './water-east-visit-kit.js'
import {F1,P1,P2,P3,P4,P5,X,Y,doors,walls} from './water-east-visit-plan.js'
import {cafe,mare,gift,split,kitchenLine,barrels,pergola,island,till,tall,partition,fixtures} from './water-east-visit-ground-plan.js'
import {along,glaze,wall,sash} from './water-east-visit-court.js'
const tau=Math.PI*2,y=F1,cream=0xe9dfc9,white=0xe8e7e3,brown=0x7c6250,mint=0xc6cfc3,pine=0xd3bf9f,pale=0xd8cbb5,steel=0xb4b7b9,dark=0x2a2b2e,led=0xfff6e6,spotTone=0xfffaf0
const arc=(k,u,v,r0,y0,r1,y1,a,b,n,tone,kind=0)=>{for(let i=0;i<n;i++){const f=a+(b-a)*i/n,g=a+(b-a)*(i+1)/n;k.quad([u+r0*Math.cos(f),y0,v+r0*Math.sin(f)],[u+r0*Math.cos(g),y0,v+r0*Math.sin(g)],[u+r1*Math.cos(g),y1,v+r1*Math.sin(g)],[u+r1*Math.cos(f),y1,v+r1*Math.sin(f)],typeof tone==='function'?tone(i):tone,kind)}}
const hoop=(k,u,v,r,h,a,b,n,t,tone)=>{for(let i=0;i<n;i++){const f=a+(b-a)*i/n,g=a+(b-a)*(i+1)/n;k.tube([u+r*Math.cos(f),h,v+r*Math.sin(f)],[u+r*Math.cos(g),h,v+r*Math.sin(g)],t,tone,0,6)}}
const ball=(k,u,h,v,r,tone,kind=0,n=10,s=1)=>k.turned(u,v,[[0,h-r*s],[r*.62,h-r*.78*s],[r*.97,h-r*.22*s],[r*.94,h+r*.34*s],[r*.55,h+r*.84*s],[0,h+r*s]],tone,kind,n)
const spot=(k,u,h,v)=>{k.tube([u,h,v],[u,h-.16,v],.035,0xe6e6e3,0,8,true);k.turned(u,v,[[0,h-.163],[.03,h-.163]],spotTone,K.lamp,8)}
// 壁の一面。来場者側を v の負側に見る local 座標で掲示を置く。
const facing=(k,a,b,draw,off=0)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);k.within(a[0]+(b[1]-a[1])/l*off,a[1]-(b[0]-a[0])/l*off,Math.atan2(b[1]-a[1],b[0]-a[0]),()=>draw(l))}
// ---- 醗酵食堂 Hasshoku -----------------------------------------------------------
export function cafeRoom(k){
 const {box,quad,card,tube}=k,top=3.0
 k.flat(cafe,y,0xb5afa5,K.tile);k.flat(cafe,top,0xf4efe4)
 // 仕切り壁。腰は白、上は緑の帯、柱型は焦茶
 const panel=(a,b,cells)=>facing(k,a,b,l=>{ // 裏の店の壁と重ねない
  quad([0,y,0],[l,y,0],[l,2.42,0],[0,2.42,0],white);quad([0,2.42,-.06],[l,2.42,-.06],[l,top,-.06],[0,top,-.06],mint);quad([0,2.42,-.06],[l,2.42,-.06],[l,2.42,0],[0,2.42,0],mint)
  box(0,l,2.38,2.46,-.075,0,brown,K.wood);box(0,l,y,y+.88,-.02,0,brown,K.wood);box(0,l,y,y+.12,-.03,0,brown,K.wood)
  const n=cells.length;for(let i=0;i<=n;i++){const x=.09+(l-.18)*i/n;box(x-.13,x+.13,y,2.38,-.07,0,brown,K.wood);for(let j=-2;j<3;j++)box(x+j*.05-.004,x+j*.05+.004,y,2.38,-.073,-.07,0x5f4a3b,K.wood)}
  cells.forEach((c,i)=>{if(c)card(l*(i+.5)/n,1.04,-.022,Math.min(1.5,l/n-.5),Math.min(1.25,(l/n-.5)*.84),c)})
 },.06)
 panel([19.62,15.2],split,['plankYama','plankRound','plankTub','plankYama','plankRound','plankTub'])
 panel([26.8,35.25],[26.8,23.75],['plankTub','plankRound','plankYama','plankTub','plankRound'])
 panel([19.62,12],[19.62,15.2],['plankTub'])
 // 壁際の長椅子
 facing(k,[19.62,15.2],split,l=>{box(1.2,l-2.2,y,y+.4,-.5,-.02,pine,K.wood,'b');box(1.2,l-2.2,y+.4,y+.46,-.5,-.02,0xb4cabc,0);box(1.2,l-2.2,y+.5,y+.86,-.13,-.02,0xb4cabc,0)},.06)
 // 注文と受け取りの長い台。後ろは厨房
 facing(k,...kitchenLine,l=>{
  box(.02,l-.02,y,y+.98,-.78,-.1,brown,K.wood,'b');for(let i=0;i<34;i++)box(.02+i*(l-.04)/34,.04+i*(l-.04)/34,y,y+.94,-.795,-.78,0x5f4a3b,K.wood)
  box(0,l,y+.98,y+1.03,-.83,-.06,pine,K.wood);box(0,l,2.32,top,-.42,-.2,brown,K.wood)
  for(const [x,c] of [[2.2,'cafeMenu'],[4.5,'cafeMenu'],[9.2,'cafeMenu']])card(x,2.36,-.43,1.06,.58,c,K.board)
  card(6.9,2.42,-.43,2.9,.36,'hasshoku',K.board)
  for(const x of [2.2,4.5]){box(x-.17,x+.17,y+1.03,y+1.07,-.6,-.28,dark,K.gloss);quad([x+.16,y+1.07,-.4],[x-.16,y+1.07,-.4],[x-.16,y+1.35,-.47],[x+.16,y+1.35,-.47],0x9cc3d8,K.lamp);quad([x-.16,y+1.07,-.39],[x+.16,y+1.07,-.39],[x+.16,y+1.35,-.46],[x-.16,y+1.35,-.46],dark,K.gloss)}
  // 樽と瓶。物販の棚
  for(let i=0;i<9;i++){const x=10.2+i*.32;k.turned(x,-.42,[[.05,y+1.03],[.052,y+1.22],[.02,y+1.28],[.02,y+1.33],[0,y+1.33]],[0x3b1f14,0x5a2a18,0xc98a2c][i%3],K.gloss,8);box(x-.04,x+.04,y+1.08,y+1.17,-.475,-.47,0xf4efe2)}
  const e=l-1.95 // 隣の MARE の厨房と重ならないよう、奥の壁を斜めに切る
  quad([0,y,3.1],[e,y,3.1],[e,top,3.1],[0,top,3.1],0xdedfdc);quad([0,y+.004,-.1],[l,y+.004,-.1],[e,y+.004,3.1],[0,y+.004,3.1],0x9a9b98,K.tile);quad([0,top-.005,-.1],[l,top-.005,-.1],[e,top-.005,3.1],[0,top-.005,3.1],0xe6e6e2)
  for(const [x,q] of [[0,0],[l,e]])quad([x,y,-.1],[q,y,3.1],[q,top,3.1],[x,top,-.1],0xdedfdc)
  for(let x=.7;x<l-3.8;x+=2.1){for(const h of [.86,1.5,1.9])box(x,x+1.8,y+h-.03,y+h,2.5,3.0,steel,K.metal);for(const a of [.03,1.77])for(const d of [2.53,2.97])tube([x+a,y,d],[x+a,y+1.95,d],.014,steel,K.metal,5);for(let i=0;i<4;i++){const c=x+.25+i*.43;k.turned(c,2.72,[[.13,y+.86],[.14,y+1.12],[0,y+1.13]],0xc3c6c8,K.metal,10);box(c-.15,c+.15,y+1.5,y+1.62+.05*(i%3),2.56,2.9,[0xe2dccd,0xc7a271,0xdadbd8][i%3])}}
  for(let x=1.4;x<l-3;x+=3)box(x,x+1.2,top-.04,top-.008,1.3,1.44,led,K.lamp,'t')
 })
 // 中央の梁造作と注文前の台
 const {u,v,h}=pergola
 for(const s of [-1,1])for(const t of [-1,1])box(u+s*h-.09,u+s*h+.09,y,2.86,v+t*h-.09,v+t*h+.09,brown,K.wood,'tb')
 for(const t of [-1,1]){box(u-h-.9,u+h+.9,2.66,2.86,v+t*h-.07,v+t*h+.07,brown,K.wood);box(u+t*h-.07,u+t*h+.07,2.5,2.66,v-h-.9,v+h+.9,brown,K.wood)}
 box(u-.07,u+.07,2.66,2.84,v-h,v+h,brown,K.wood);box(u-h,u+h,2.52,2.66,v-.07,v+.07,brown,K.wood)
 for(const s of [-1,1])for(const t of [-1,1])for(const [p,q] of [[1,0],[0,1]])tube([u+s*h,2.18,v+t*h],[u+s*(h-p*.55),2.6,v+t*(h-q*.55)],.045,brown,K.wood,6)
 {const [a,b,c,d]=island;box(a-c,a+c,y,y+1.08,b-d,b+d,brown,K.wood,'b');box(a-c-.03,a+c+.03,y+1.08,y+1.13,b-d-.03,b+d+.03,pine,K.wood);for(let i=0;i<12;i++)for(const s of [-1,1])box(a+s*(c+.001)-.008,a+s*(c+.001)+.008,y,y+1.06,b-d+i*2*d/12,b-d+i*2*d/12+.02,0x5f4a3b,K.wood)
  for(const t of [-.85,0,.85]){box(a-.16,a+.16,y+1.13,y+1.17,b+t-.17,b+t+.17,dark,K.gloss);box(a-.02,a+.02,y+1.17,y+1.52,b+t-.15,b+t+.15,dark,K.gloss)}}
 // 杉玉と、窓際の木桶の席
 for(const [a,b] of [[17.2,27.6],[23.4,28.6],[18.2,31.4],[24.0,24.9]]){k.tube([a,2.5,b],[a,top,b],.004,dark,0,4);ball(k,a,2.27,b,.24,0x7f8f66,K.mat,14)}
 for(const [a,b,r] of barrels){
  const s=a<18?-.5:-1.9,o=.62,n=26,stave=i=>[0xdcc39b,0xd4b88c,0xe1caa6][i%3],high=1.34
  arc(k,a,b,r,y,r+.06,y+high,s+o,s+tau-o,n,stave,K.wood);arc(k,a,b,r-.07,y,r-.01,y+high,s+o,s+tau-o,n,stave,K.wood);arc(k,a,b,r-.01,y+high,r+.06,y+high,s+o,s+tau-o,n,pine,K.wood)
  for(const f of [s+o,s+tau-o])quad([a+(r-.07)*Math.cos(f),y,b+(r-.07)*Math.sin(f)],[a+r*Math.cos(f),y,b+r*Math.sin(f)],[a+(r+.06)*Math.cos(f),y+high,b+(r+.06)*Math.sin(f)],[a+(r-.01)*Math.cos(f),y+high,b+(r-.01)*Math.sin(f)],pine,K.wood)
  for(const [q,w] of [[.11,.04],[.3,.045],[.38,.045],[.46,.045]])hoop(k,a,b,r+.03+q*.05,y+q,s+o,s+tau-o,20,w,0xcbb084)
  arc(k,a,b,r-.07,y+.42,r-.55,y+.42,s+o+.1,s+tau-o-.1,18,0xb4cabc);arc(k,a,b,r-.55,y+.42,r-.55,y,s+o+.1,s+tau-o-.1,18,pine,K.wood)
  arc(k,a,b,r-.075,y+.52,r-.06,y+1.12,s+o+.1,s+tau-o-.1,18,0xb4cabc)
  k.turned(a,b,[[.2,y+.01],[.19,y+.03],[.03,y+.05],[.03,y+.68],[.36,y+.68],[.36,y+.71],[0,y+.71]],pale,K.wood,16)
  // 吊った桶の上半分
  arc(k,a,b,r+.05,1.93,r+.14,2.72,0,tau,32,stave,K.wood);arc(k,a,b,r-.03,1.93,r+.06,2.72,0,tau,32,stave,K.wood);arc(k,a,b,r-.03,1.93,r+.05,1.93,0,tau,32,pine,K.wood);arc(k,a,b,r+.06,2.72,r+.14,2.72,0,tau,32,pine,K.wood)
  for(const q of [2.13,2.2,2.27])hoop(k,a,b,r+.07+(q-1.93)*.12,q,0,tau,26,.04,0xcbb084)
  for(let i=0;i<4;i++){const f=i*tau/4+.4;tube([a+r*Math.cos(f),2.7,b+r*Math.sin(f)],[a+r*Math.cos(f),top,b+r*Math.sin(f)],.006,dark,K.metal,4)}
  k.shadow(a,b,r+.35,r+.35,y+.004)
 }
 // 天井の灯りと空調
 for(let i=0;i<9;i++)for(let j=0;j<11;j++){const a=11+i*2,b=14+j*2.2;if(insideRing(cafe,a,b,.6)){for(const q of [-.14,.14])k.turned(a+q,b,[[0,top-.006],[.055,top-.006]],spotTone,K.lamp,10)}}
 for(const [a,b] of [[16.4,24.6],[20.4,28.9],[24.6,30.6],[22.4,21.4]]){box(a-.48,a+.48,top-.03,top-.002,b-.48,b+.48,0xf2efe6);for(let i=-3;i<4;i++)box(a-.34,a+.34,top-.036,top-.03,b+i*.1-.02,b+i*.1+.02,0xa9a69d,0,'t')}
 for(const [a,b] of [[X[3],Y[4]]])box(a-.16,a+.16,y,top,b-.16,b+.16,brown,K.wood,'tb')
}
function insideRing(ring,u,v,r=0){let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit}
 if(!hit)return false;for(let i=0;i<ring.length;i++){const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length],p=c-a,q=d-b,t=Math.min(1,Math.max(0,((u-a)*p+(v-b)*q)/(p*p+q*q)));if(Math.hypot(u-a-t*p,v-b-t*q)<r)return false}return true}
// 銀色の太いダクト。角を付けた折れ線で通す
const duct=(k,pts,r,tone=0xd6d8d9)=>{for(let i=1;i<pts.length;i++)k.tube(pts[i-1],pts[i],r,tone,K.duct,12);for(const p of pts.slice(1,-1))ball(k,p[0],p[1],p[2],r*1.02,tone,K.duct,12)}
// 平たい太いダクト。断面は角の丸い長方形で、箔のたるみを付ける
const foil=(k,pts,w,h,tone=0xd6d8d9)=>{
 const sec=[[-.5,-.2],[-.36,-.5],[.36,-.5],[.5,-.2],[.5,.2],[.36,.5],[-.36,.5],[-.5,.2]],line=[]
 for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[2]-p[2])/.55));for(let j=i>1?1:0;j<=n;j++)line.push(p.map((v,a)=>v+(q[a]-v)*j/n))}
 const ring=line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2]),x=(b[0]-a[0])/l,z=(b[2]-a[2])/l;return sec.map(([m,e],j)=>{const g=1+.09*Math.sin(i*2.7+j*1.9);return [p[0]-z*m*w*g,p[1]+e*h*g,p[2]+x*m*w*g]})})
 for(let i=1;i<ring.length;i++)for(let j=0;j<8;j++){const m=(j+1)%8;k.quad(ring[i-1][j],ring[i-1][m],ring[i][m],ring[i][j],tone,K.duct)}
 for(const e of [ring[0],ring.at(-1)])for(let j=1;j<7;j++)k.tri(e[0],e[j],e[j+1],tone,K.duct)
}
// ---- MARE ----------------------------------------------------------------------
export function mareRoom(k){
 const {box,quad,card,tube}=k,ceil=3.96,tone=0xa3a4a4
 k.flat(mare,y,tone,K.floor);k.flat(mare,ceil,0x9b9c9d,K.deck)
 facing(k,split,[19.62,15.2],l=>{quad([0,y,0],[l,y,0],[l,ceil,0],[0,ceil,0],white);for(const [x,c] of [[2.6,'mareMenu'],[5.4,'dondurma'],[8.2,'mareMenu'],[11.2,'dondurma']])card(x,1.45,-.012,c==='mareMenu'?1.5:.62,c==='mareMenu'?.77:.92,c)},.06)
 facing(k,[19.62,15.2],[19.62,12],l=>quad([0,y,0],[l,y,0],[l,ceil,0],[0,ceil,0],white),.06)
 wall(k,[19.62,.2],[19.62,3.75],y,ceil,white);wall(k,[P3[0],.2],[19.62,.2],y,ceil,white)
 // 外壁の内側。窓より上
 for(const [a,b] of [[split,P4],[P4,P3]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*.1,(b[0]-a[0])/l*.1];quad([a[0]+n[0],3.03,a[1]+n[1]],[b[0]+n[0],3.03,b[1]+n[1]],[b[0]+n[0],ceil,b[1]+n[1]],[a[0]+n[0],ceil,a[1]+n[1]],white)}
 // 奥の注文口。木目の台と白い厨房、DRINK の札
 k.within(19.62,12,-Math.PI/2,()=>{
  const l=8.2;box(0,l,y,y+1.0,-1.0,-.35,pale,K.wood,'b');box(-.02,l+.02,y+1.0,y+1.05,-1.04,-.3,white,K.gloss)
  quad([0,3.0,-.3],[l,3.0,-.3],[l,ceil,-.3],[0,ceil,-.3],white)
  quad([0,y,3.4],[l,y,3.4],[l,ceil,3.4],[0,ceil,3.4],0xe4e4e0);quad([0,y+.004,-.35],[l,y+.004,-.35],[l,y+.004,3.4],[0,y+.004,3.4],0xa2a3a1,K.tile);quad([0,2.98,-.3],[l,2.98,-.3],[l,2.98,3.4],[0,2.98,3.4],white)
  for(const x of [0,l])quad([x,y,-.35],[x,y,3.4],[x,ceil,3.4],[x,ceil,-.35],0xe4e4e0)
  card(2.35,2.42,3.38,1.75,.37,'drinkTiles');for(const [x,c] of [[4.25,'mareMenu'],[6.05,'mareMenu']])card(x,2.05,3.38,1.6,.82,c)
  for(let i=0;i<3;i++){const x=.8+i*.62;box(x-.25,x+.25,y+1.05,y+1.72,-.86,-.42,[0x2a2c30,0xdfe0df,0x2a2c30][i],K.gloss);box(x-.2,x+.2,y+1.5,y+1.66,-.865,-.86,[0x5aa7d8,0x2c6f4a,0xd8a53a][i],K.lamp)}
  for(let x=.4;x<l-1.8;x+=2.1){for(const h of [.86,1.45])box(x,x+1.8,y+h-.03,y+h,2.8,3.3,steel,K.metal);for(const a of [.03,1.77])tube([x+a,y,2.84],[x+a,y+1.5,2.84],.014,steel,K.metal,5);for(let i=0;i<4;i++)box(x+.1+i*.43,x+.4+i*.43,y+.86,y+1.02+.06*(i%3),2.88,3.2,[0xe3e4e2,0xc7a271,0xc9ccce][i%3])}
  box(1,2.4,2.93,2.97,1.2,1.34,led,K.lamp,'t');box(4.4,5.8,2.93,2.97,1.2,1.34,led,K.lamp,'t')
 })
 // 入口の右の会計台
 facing(k,till[0],till[1],l=>{const w=till[2];box(0,l,y,y+1.0,-w,w,pale,K.wood,'b');box(-.03,l+.03,y+1.0,y+1.05,-w-.04,w+.04,white,K.gloss)
  box(.3,.64,y+1.05,y+1.09,-.17,.17,dark,K.gloss);quad([.3,y+1.09,.02],[.64,y+1.09,.02],[.64,y+1.38,.08],[.3,y+1.38,.08],0x9cc3d8,K.lamp);for(let i=0;i<5;i++)box(1.1+i*.22,1.25+i*.22,y+1.05,y+1.27,-.28,-.12,[0x3c9a49,0xd98a2b,0x3c9a49,0xc0392b,0xd98a2b][i],K.gloss);for(let i=0;i<7;i++)box(l-.9,l-.45,y+1.05+i*.014,y+1.058+i*.014,-.2,.14,0x8a6a48,K.gloss)})
 // 木の低い仕切り
 {const [a,b,c,d]=partition;box(a-c,a+c,y,y+1.12,b-d,b+d,pale,K.wood,'b');box(a-c-.02,a+c+.02,y+1.12,y+1.15,b-d-.02,b+d+.02,white,K.gloss)}
 // 壁際の背の高い卓
 for(const [u,v,t] of tall)k.within(u,v,t,()=>{box(-.8,.8,y+1.0,y+1.04,-.3,.3,0xb5a08a,K.wood);for(const s of [-.72,.72])for(const d of [-.24,.24])tube([s,y,d],[s,y+1.0,d],.018,dark,K.metal,6)
  for(const s of [-.42,.42])for(const d of [-.52,.52]){box(s-.17,s+.17,y+.7,y+.73,d-.16,d+.16,0xb5a08a,K.wood);for(const p of [-.14,.14])for(const q of [-.13,.13])tube([s+p,y,d+q],[s+p*.8,y+.7,d+q*.8],.012,dark,K.metal,5)}})
 // 柱は白
 for(const [u,v] of [[X[2],Y[3]]])box(u-.24,u+.24,y,ceil,v-.24,v+.24,white,0,'tb')
 for(const [u,v] of [[X[1],24.5],[4.85,Y[3]],[10.05,Y[2]]])k.tube([u,y,v],[u,ceil,v],.13,0xb0b2b4,K.metal,14)
 // 太いダクトと白い吊り格子、投光器、旗
 foil(k,[[2.6,3.53,20.2],[7.4,3.53,14.1],[13.4,3.53,6.6],[16.3,3.53,3.5]],1.05,.5);foil(k,[[7.4,3.55,14.1],[11.2,3.55,17.2],[17.4,3.55,13.7]],.75,.42);foil(k,[[13.4,3.55,6.6],[18.4,3.55,8.2]],.7,.4);duct(k,[[9.6,3.55,24.2],[4.4,3.55,18.0]],.16)
 for(const [a,b] of [[[4.2,3.02,22.6],[17.6,3.02,6.0]],[[2.6,3.02,18.2],[14.2,3.02,3.6]],[[8.8,3.02,24.8],[18.8,3.02,12.4]]]){tube(a,b,.022,white,K.metal,6);for(let i=0;i<=7;i++){const t=i/7,u=a[0]+(b[0]-a[0])*t,v=a[2]+(b[2]-a[2])*t;tube([u,3.02,v],[u,ceil,v],.006,white,K.metal,4);if(i<7)spot(k,u+(b[0]-a[0])/14,3.0,v+(b[2]-a[2])/14)}}
 for(const [u,v] of [[6.4,19.6],[12.2,10.8],[15.6,14.6],[10.7,13.7],[16.3,5.7]]){box(u-.42,u+.42,3.3,3.58,v-.42,v+.42,0xa9abac,K.metal);box(u-.5,u+.5,3.25,3.3,v-.5,v+.5,white);box(u-.26,u+.26,3.244,3.25,v-.26,v+.26,0xb9bab8,0,'t')}
 for(const [a,b] of [[[4.85,Y[3]],[X[2],Y[3]]],[[X[2],Y[3]],[10.05,Y[2]]],[[X[2],Y[3]],[18.6,12.3]]]){const n=16;for(let i=0;i<n;i++){const p=t=>{const s=t/n;return [a[0]+(b[0]-a[0])*s,2.86-.9*s*(1-s),a[1]+(b[1]-a[1])*s]},q=p(i),r=p(i+1),m=p(i+.5);tube(q,r,.004,white,0,4);k.tri([q[0]+(r[0]-q[0])*.12,q[1],q[2]+(r[2]-q[2])*.12],[q[0]+(r[0]-q[0])*.88,r[1],q[2]+(r[2]-q[2])*.88],[m[0],m[1]-.24,m[2]],i%2?0xf2f0ec:0xc22a30)}}
 // 入口の掲示。札は扉の上、掲示は外から読む向き
 along(k,'B',S=>k.zoned(IN,()=>{const c=doors.mare.at;card(S(c),y+2.3,.06,3.1,.45,'takeOutOk');card(S(c-1.55),y+1.62,.07,.68,.36,'mareLogo');card(S(c-1.62),y+.1,.09,.9,1.33,'dondurma',K.board);card(S(c+1.68),y+1.35,.09,.95,.49,'mareMenu',K.board);card(S(c+1.68),y+.62,.09,.95,.49,'mareMenu',K.board)
  box(S(c-2.09),S(c-1.15),y+.05,y+1.46,.095,.2,white);box(S(c+1.19),S(c+2.17),y+.05,y+1.88,.095,.2,white)}))
}
// ---- felissimore ---------------------------------------------------------------
const plush=(k,u,h,v,r,tone,n)=>{const m=6,low=(x,c,q,t,e)=>k.turned(x,v,[[0,c-q*e],[q*.88,c-q*.42*e],[q*.88,c+q*.46*e],[0,c+q*e]],t,0,m);low(u,h+r*.8,r,tone,.8)
 if(n%3<2){const x=u+(n%2?r*.35:-r*.35),e=n%3?tone:0xa08c80;low(x,h+r*1.75,r*.62,tone,.9);for(const d of [-1,1])k.tri([x+d*r*.2,h+r*2.12,v],[x+d*r*.56,h+r*1.96,v],[x+d*r*.5,h+r*2.6,v],e)}}
const pale2=c=>[16,8,0].reduce((a,b)=>a|Math.round((c>>b&255)*.7+76)<<b,0),soft=[0xf0eae0,0xd6b493,0xead6d2,0xb3c5d0,0xb9ab9a,0xe4d79c,0xcfd2d6,0xd8a7a5,0x9a8875,0xc4d0b5].map(pale2)
export function giftRoom(k){
 const {box,quad,card,tube}=k,ceil=3.96,wallTone=0xdad5d0
 k.flat(gift,y,0xdcb6af,K.floor);k.flat(gift,ceil,0x97989a,K.deck)
 const g=gift;for(const [a,b] of [[g[1],g[0]],[g[2],g[1]],[g[3],g[2]],[g[4],g[3]],[g[5],g[4]]])wall(k,a,b,y,ceil,wallTone)
 quad([g[0][0]-.1,3.03,12],[g[0][0]-.1,3.03,4.86],[g[0][0]-.1,ceil,4.86],[g[0][0]-.1,ceil,12],wallTone)
 box(39.6418-.16,39.6418+.16,y,ceil,Y[2]-.16,Y[2]+.16,0x9c9ea0,0,'tb')
 let n=0
 const goods=(l,d,h,r=.075,depth=2)=>{const m=Math.floor(l*2/(r*2.35));for(let i=0;i<m;i++)for(let j=0;j<depth;j++)plushOrBox(-l+r*1.2+i*(2*l-r*2.4)/Math.max(1,m-1),h,d+(j-(depth-1)/2)*r*2.1,r)}
 const plushOrBox=(x,h,d,r)=>{const c=soft[(n*7+3)%soft.length];if((n>>3)%3===1)box(x-r*.8,x+r*.8,h,h+r*(1+.5*(n%2)),d-r*.8,d+r*.8,c);else plush(k,x,h,d,r*.8,c,n);n++}
 for(const [u,v,a,b,kind] of fixtures)k.within(u,v,0,()=>{
  if(kind==='white'){ // 車輪付きの白い木箱を収めた台
   for(const s of [-1,1])for(const d of [-1,1])box(s*a-.025*(s+1),s*a-.025*(s-1),y,y+.84,d*b-.025*(d+1),d*b-.025*(d-1),0xf1f0ec,K.metal);box(-a,a,y+.84,y+.88,-b,b,0xf1f0ec)
   for(const s of [-1,1])for(const f of [-b+.05,b-.05])for(let i=0;i<6;i++){const x=s*a/2-.42+i*.14;box(x,x+.13,y+.1,y+.76,f-.01,f+.01,0xeceae5,K.wood)}
   for(const s of [-.7,-.3,.3,.7])tube([s*a,y+.04,-b+.08],[s*a+.03,y+.04,-b+.08],.04,0xd98a9b,0,8,true)
   box(-a+.02,a-.02,y+.88,y+.93,-b+.02,-b+.03,0xffffff,K.glass);goods(a-.08,-b*.35,y+.88,.085,3)
   box(-a*.6,a*.6,y+1.02,y+1.04,b*.1,b*.8,0xf1f0ec);for(const s of [-.55,.55])box(s*a-.02,s*a+.02,y+.88,y+1.02,b*.2,b*.7,0xf1f0ec);goods(a*.52,b*.45,y+1.04,.1,1)
  }else if(kind==='rack'){for(const h of [.28,.66,1.02,1.36]){box(-a,a,y+h-.02,y+h,-b,b,0xf1f0ec,K.metal);for(const s of [-1,1])for(let i=0;i<7;i++){const c=soft[(i*3+Math.round(h*10))%soft.length];k.quad([-a+.06+i*.3,y+h+.005,s*b],[-a+.31+i*.3,y+h+.005,s*b],[-a+.31+i*.3,y+h+.2,s*.05],[-a+.06+i*.3,y+h+.2,s*.05],c);k.quad([-a+.1+i*.3,y+h+.055,s*b*.76],[-a+.27+i*.3,y+h+.055,s*b*.76],[-a+.27+i*.3,y+h+.13,s*b*.42],[-a+.1+i*.3,y+h+.13,s*b*.42],0xf6f4ee)}}
   for(const s of [-1,1])for(const d of [-1,1])tube([s*a,y,d*b],[s*a,y+1.4,d*b],.018,0xf1f0ec,K.metal,6);box(-a,a,y,y+.24,-b,b,0xf1f0ec,0,'b')
   if(v>9){box(-.55,.55,y+1.42,y+1.72,-.02,.02,0xd3202c);card(0,y+1.42,-.024,1.1,.3,'giftLimited');k.within(0,0,Math.PI,()=>card(0,y+1.42,-.024,1.1,.3,'giftLimited'));for(const [x,h,r,t] of [[-.5,2.12,.4,0xe39ab2],[.42,1.98,.26,0xc22a30]]){k.tube([x,y+h,-.05],[x,y+h,.05],r,t,0,20,true);for(let i=0;i<8;i++){const f=i*tau/8;for(const d of [-.056,.056])k.tri([x,y+h,d],[x+r*Math.cos(f),y+h+r*Math.sin(f),d],[x+r*Math.cos(f+.4),y+h+r*Math.sin(f+.4),d],0xf7ded9)}}}
  }else if(kind==='wall'){const long=a>b,l=long?a:b,d=long?b:a,turn=long?(v>8?0:Math.PI):Math.PI/2
   k.within(0,0,turn,()=>{for(const h of [.42,.82,1.2,1.58,1.94])box(-l,l,y+h-.02,y+h,-d,d,0xf3f2ee);for(let x=-l;x<=l+.01;x+=l/2)box(x-.012,x+.012,y,y+2.3,d-.02,d,0xdededa,K.metal);for(const [i,h] of [.42,.82,1.2,1.58,1.94].entries())goods(l-.05,-.04,y+h,i>3?.13:.08,1)})
  }else if(kind==='grid')k.within(0,0,Math.PI/2,()=>{for(let i=0;i<=8;i++)box(-b+i*b/4-.015,-b+i*b/4+.015,y,y+2.5,-a,a,0xc8ad8a,K.wood);for(let j=0;j<=5;j++)box(-b,b,y+j*.5-.015,y+j*.5+.015,-a,a,0xc8ad8a,K.wood);quad([-b,y,a],[b,y,a],[b,y+2.5,a],[-b,y+2.5,a],0xb89d7e,K.wood);card(0,y+1.02,-a-.012,1.28,.96,'henai');for(let i=0;i<8;i++)for(let j=0;j<5;j++)if(!((i===3||i===4)&&(j===2||j===3))&&(i+j*2)%3)plush(k,-b+(i+.5)*b/4,y+j*.5+.016,0,.13,soft[(i*3+j)%10],i+j)})
  else if(kind==='cat'){box(-a,a,y,y+.5,-b,b,0xb89d7e,K.wood);const q=0xf0eae2;ball(k,0,y+1.05,0,.5,q,0,16,1.1);ball(k,0,y+1.92,0,.37,q,0,16,.9);for(const s of [-1,1]){k.tri([s*.12,y+2.2,0],[s*.34,y+2.1,0],[s*.28,y+2.46,0],0xd98f86);k.tube([s*.3,y+1.4,-.2],[s*.2,y+.95,-.5],.12,q,0,10,true);ball(k,s*.14,y+1.97,-.34,.07,0x9fb545,K.gloss,10);ball(k,s*.14,y+1.97,-.4,.035,0x1f1b1a,K.gloss,8)}
   ball(k,0,y+1.84,-.36,.03,0xd98f86,0,6);k.turned(0,-.42,[[.24,y+.82],[.34,y+1.12],[.31,y+1.12],[.22,y+.86]],0xb98a55,K.wood,16);for(const s of [-.13,.13]){ball(k,s,y+1.16,-.42,.12,s<0?0xe0a94c:0xc9c0b2,0,10);box(s-.05,s+.05,y+.86,y+1.08,-.8,-.72,s<0?0xe0a94c:0xc9c0b2)}for(let i=0;i<7;i++)plush(k,-a+.15+i*.27,y+.5,-b+.12,.09,soft[i],i)}
  else if(kind==='seal'){box(-a,a,y,y+.46,-b,b,0xf3f2ee);for(const [d,t] of [[-.42,0xaab6bd],[.36,0xb9bcbb]]){ball(k,0,y+.72,d,.32,t,0,14,.76);ball(k,0,y+1.1,d,.19,0xd9d6cd,0,12);for(const s of [-.07,.07])ball(k,.17,y+1.13,d+s,.022,0x26211f,K.gloss,6)}}
  else {box(-a,a,y,y+1.0,-b,b,0xf1f0ec,0,'b');box(-a-.03,a+.03,y+1.0,y+1.04,-b-.03,b+.03,pine,K.wood);box(-.2,.2,y+1.04,y+1.08,-.2,.14,dark,K.gloss);box(-.18,.18,y+1.08,y+1.38,.02,.04,dark,K.gloss)}
 })
 // 白い観覧車の飾り棚
 k.within(42.5,9.35,0,()=>{const h=y+1.78,r=.62;for(const d of [-.09,.09]){for(let i=0;i<20;i++){const f=i/20*tau,g=(i+1)/20*tau;quad([r*Math.cos(f),h+r*Math.sin(f),d],[r*Math.cos(g),h+r*Math.sin(g),d],[(r-.14)*Math.cos(g),h+(r-.14)*Math.sin(g),d],[(r-.14)*Math.cos(f),h+(r-.14)*Math.sin(f),d],0xf4f2ee);k.tube([(r+.02)*Math.cos(f),h+(r+.02)*Math.sin(f),d],[(r+.02)*Math.cos(g),h+(r+.02)*Math.sin(g),d],.009,0xf0bfda,K.lamp,5)}for(let i=0;i<4;i++){const f=i*tau/8;k.tube([-r*Math.cos(f),h-r*Math.sin(f),d],[r*Math.cos(f),h+r*Math.sin(f),d],.018,0xf4f2ee,0,5)}for(const s of [-1,1])quad([s*.62,y+.9,d],[s*.5,y+.9,d],[s*.02,h,d],[s*.12,h,d],0xf4f2ee)}
  for(let i=0;i<8;i++){const f=i*tau/8+.2,x=r*Math.cos(f),e=h+r*Math.sin(f)-.12;box(x-.12,x+.12,e-.02,e,-.13,.13,0xf0b6cc);plush(k,x,e,0,.085,soft[i],i)}})
 // 窓際の顔出しと白い文字、紫の文字灯
 k.within(46.55,9.0,Math.PI/2,()=>{box(-.62,.62,y+.32,y+1.9,-.03,.03,0xf3f2ee);card(0,y+.42,-.034,1.2,1.33,'photoSpot');for(const s of [-.5,.5])tube([s,y,0],[s,y+.4,0],.02,0xf3f2ee,K.metal,6)})
 k.within(43.4,6.7,Math.PI/2,()=>{card(0,3.12,0,2.2,.38,'neon',K.decal);for(const s of [-1,1])tube([s,3.45,0],[s,ceil,0],.004,dark,K.metal,4)})
 along(k,'X7',S=>k.zoned(IN,()=>card(S(10.35),y+1.5,.06,2.0,.67,'felissimore',K.decal)))
 // 天井のダクト、投光器、紙の鳥
 duct(k,[[46.2,3.5,10.8],[40.4,3.5,10.8],[36.0,3.5,9.2]],.17);duct(k,[[45.8,3.62,6.4],[40.6,3.62,6.4],[36.6,3.62,3.4]],.13)
 for(const v of [6.1,8.4,10.6]){tube([35.2,3.2,v],[46.4,3.2,v],.016,white,K.metal,6);for(let u=35.9;u<46.2;u+=1.45){spot(k,u,3.18,v);tube([u+.5,3.2,v],[u+.5,ceil,v],.005,white,K.metal,4)}}
 for(let i=0;i<22;i++){const u=35.6+(i*37%103)/10,v=5.5+(i*53%62)/10,h=2.72+(i%5)*.09,f=i*1.9,c=Math.cos(f)*.38,s=Math.sin(f)*.38;k.tri([u,h,v],[u+c,h+.09,v+s],[u+c*.55-s*.28,h+.05,v+s*.55+c*.28],0xfbfaf7);k.tri([u,h,v],[u-c,h+.09,v-s],[u-c*.55-s*.28,h+.05,v-s*.55+c*.28],0xfbfaf7);tube([u,h,v],[u,3.9,v],.0022,0xcfd0d0,0,3)}
 for(const [u,v] of [[44.6,8.6],[38.4,8.8]]){box(u-.42,u+.42,3.4,3.68,v-.42,v+.42,0x8f9294,K.metal);box(u-.5,u+.5,3.35,3.4,v-.5,v+.5,white);box(u-.26,u+.26,3.344,3.35,v-.26,v+.26,0xb9bab8,0,'t')}
}
// 1階の窓と自動扉
export function shopFront(k){
 const D=doors,b=13.46,o={pitch:.92},w={...o,heads:[2.28],tone:sash}
 glaze(k,'C',20.9,27.86,F1,3.04,{...o,gate:[D.food.at,D.food.half,4]})
 glaze(k,'B',.03,b,F1,3.04,{...w,gate:[D.foodB.at,D.foodB.half,5]});glaze(k,'B',b,25.88,F1,3.04,{...w,gate:[D.mare.at,D.mare.half,6]})
 glaze(k,'A',.03,26.6,F1,3.04,w);glaze(k,'X7',5.5,12.18,F1,3.04,{...o,gate:[D.shop.at,D.shop.half,7]})
 // 醗酵食堂の青緑の暖簾。扉の上
 for(const [w,d] of [['C',D.food],['B',D.foodB]])along(k,w,S=>k.zoned(IN,()=>k.card(S(d.at),F1+2.3,.06,2.6,.33,'hasshoku')))
}
// ---- 繰り返す家具 ---------------------------------------------------------------
export function cafeTable(k){k.local(()=>{const {box}=k;box(-.6,.6,.70,.735,-.35,.35,pale,K.wood);for(const s of [-.36,.36])k.turned(s,0,[[.2,.0],[.19,.02],[.028,.035],[.028,.7]],0xb9b4aa,K.metal,12);k.shadow(0,0,.8,.55,.004)})}
export function mareTable(k){k.local(()=>{const {box}=k;box(-.32,.32,.715,.74,-.32,.32,0xf3f3f1,K.gloss);k.tube([0,0,0],[0,.715,0],.032,steel,K.metal,10);box(-.2,.2,0,.012,-.2,.2,steel,K.metal,'b');k.shadow(0,0,.5,.5,.004)})}
// 低い背の椅子。前は +x
export function cafeChair(k){k.local(()=>{const {box,quad}=k,c=0xcfc4b0;box(-.21,.2,.42,.45,-.2,.2,c,K.gloss);for(const v of [-.19,.19]){k.tube([.17,0,v],[.15,.42,v*.95],.012,0xa9a59b,K.metal,5);k.tube([-.24,0,v],[-.2,.44,v],.012,0xa9a59b,K.metal,5);k.tube([-.2,.44,v],[-.26,.8,v],.012,0xa9a59b,K.metal,5)}for(const s of [0,.018])quad([-.225-s,.56,-.21],[-.225-s,.56,.21],[-.262-s,.81,.21],[-.262-s,.81,-.21],c,K.gloss);k.shadow(0,0,.28,.28,.004)})}
export const mareChair=tone=>k=>{k.local(()=>{const {quad}=k
 // 背もたれの高い合皮の椅子。背から脇へ低くなる角の丸い囲み
 k.turned(0,0,[[0,.40],[.18,.40],[.245,.44],[.235,.475],[.18,.49],[0,.485]],tone,K.gloss,12)
 const n=12,at=(i,t,d=0)=>{const g=(i/n-.5)*2,f=Math.PI+g*1.8,c=Math.cos(f),e=Math.sin(f),R=(.232+d)/Math.pow(c**4+e**4,.25),m=Math.min(1,Math.max(0,(Math.abs(g)-.42)/.58)),up=.36-.27*m*m*(3-2*m);return [R*c*(1+.04*t)-.055*t*Math.max(0,-c),.44+t*up,R*e*(1+.05*t)]}
 for(let i=0;i<n;i++){for(const d of [0,.03])for(const [t,s] of [[0,.55],[.55,1]])quad(at(i,t,d),at(i+1,t,d),at(i+1,s,d),at(i,s,d),tone,K.gloss);quad(at(i,1),at(i+1,1),at(i+1,1,.03),at(i,1,.03),tone,K.gloss)}
 for(const i of [0,n])quad(at(i,0),at(i,0,.03),at(i,1,.03),at(i,1),tone,K.gloss)
 for(const s of [-1,1])for(const t of [-1,1])k.tube([s*.165,.42,t*.165],[s*.215,0,t*.215],.014,0x1d1d1f,0,6)
 k.shadow(0,0,.3,.3,.004)
})}
