// 右のアイスの車。2025年7月4日公開の動画（15〜21秒）と、6月15日掲載の現地写真で見える側を作る。
// 受渡し口は戸口側と館の壁側の二面。広場側は出入り用の戸が開いていて、客は入れない。人物と車の番号は入れない。
import {right,poles,blocksAt} from './c11-truck-plan.js'
import {RED,DEEP,WHITE,ALU,BLACK,PAINT,SATIN,METAL,RUBBER,GLASS,LAMP,ROOM,STEEL,GLOW,CHROME,PAPER,rect,pierced,casing,reveal,wheel,lifted,strut,pole,belt,seam} from './c11-truck-kit.js'
import {areas} from './c11-truck-print.js'

const {long:L,wide:W,body:[B,T],round:R,serve,back,door,awning,flap,leaf}=right
const H=Math.PI/2,LOW=.295,warm=[.80,.78,.72]

function shell(a){
 // 内張りは角の丸みより内側で斜めに折る。外へ出すと角に細い光の筋が見える。
 const c0=.06,c1=.11,cz=.05+(W-.10)*.8/12,edge=z=>c0+(c1-c0)*Math.max(0,1-Math.min(-z-.05,W-.05+z)/(cz-.05))
 // 接客面。uは z。
 a.at(0,0,0,-H,a=>{
  pierced(a,[-W+R,-R,B,T],serve,0,PAINT,RED);reveal(a,serve,{},SATIN,[.80,.80,.78],[.62,.62,.60])
  pierced(a,[-W+cz,-cz,B+.05,T-.05],serve,-c0,ROOM,warm)
 })
 // 縦の角の丸み。左右とも裾まで下がる。
 for(const s of [0,1])a.grid(Math.max(5,Math.round(9*a.fine)),1,(u,v)=>{
  const t=u*H,x=R-R*Math.cos(t),z=s?-W+R-R*Math.sin(t):-R+R*Math.sin(t);return [x,v?T:LOW,z]
 },PAINT,RED)
 // 広場側。輪の逃げと戸口を抜く。
 const [d0,d1,,dt]=door,db=right.sill
 rect(a,R,.64,LOW,T,0,PAINT,RED);rect(a,.64,d0,.50,T,0,PAINT,RED)
 a.poly([[.64,LOW,0],[.784,.50,0],[.64,.50,0]],PAINT,RED);a.poly([[1.115,.50,0],[1.33,.30,0],[1.336,.50,0]],PAINT,RED)
 rect(a,d0,d1,dt,T,0,PAINT,RED);rect(a,d0,d1,LOW,db,0,PAINT,RED);rect(a,d1,L,LOW,T,0,PAINT,RED)
 casing(a,[d0,d1,db,dt],.004,.004,.05,METAL,ALU)
 rect(a,c1,d0,B+.05,T-.05,-.05,ROOM,warm);rect(a,d0,d1,dt,T-.05,-.05,ROOM,warm);rect(a,d1,L-.04,B+.05,T-.05,-.05,ROOM,warm)
 // 館側。
 a.at(0,0,-W,Math.PI,a=>{
  const o=[-back[1],-back[0],back[2],back[3]]
  pierced(a,[-L,-R,LOW,T],o,0,PAINT,RED);reveal(a,o,{step:.035,deep:.10,lip:.020,head:.015},SATIN,[.58,.59,.60],[.66,.67,.67])
  pierced(a,[-L+.04,-c1,B+.05,T-.05],o,-.05,ROOM,warm)
 })
 for(const [p,q] of [[-cz,-.05],[-W+cz,-W+.05]])a.poly([[c0,B+.05,p],[c1,B+.05,q],[c1,T-.05,q],[c0,T-.05,p]],ROOM,warm)
 a.at(L,0,0,H,a=>{rect(a,0,W,LOW,T,0,PAINT,RED);rect(a,.05,W-.05,B+.05,T-.05,-.05,ROOM,warm)})
 // 屋根、床、床下。角の丸みに合わせる。
 const arc=(s,n=5)=>Array.from({length:n+1},(_,i)=>{const t=i/n*H;return s?[R-R*Math.cos(t),-W+R-R*Math.sin(t)]:[R-R*Math.sin(t),-R+R*Math.cos(t)]})
 const plan=[...arc(0),...arc(1),[L,-W],[L,0]]
 a.poly(plan.map(([x,z])=>[x,T,z]),PAINT,RED);a.poly(plan.map(([x,z])=>[x,B+.005,z]),RUBBER,BLACK)
 a.poly([[c1,-.05],[L-.05,-.05],[L-.05,-W+.05],[c1,-W+.05],[c0,-W+cz],[c0,-cz]].map(([x,z])=>[x,B+.05,z]),ROOM,[.44,.44,.43])
 // 天井は溝の入ったアルミ。
 const n=12,x1=L-.05
 for(let i=0;i<n;i++){
  const z0=-.05-(W-.10)*i/n,z1=-.05-(W-.10)*(i+.8)/n,z2=-.05-(W-.10)*(i+1)/n
  a.poly([[edge(z0),T-.05,z0],[x1,T-.05,z0],[x1,T-.05,z1],[edge(z1),T-.05,z1]],STEEL,[.58,.58,.57])
  a.poly([[edge(z1),T-.05,z1],[x1,T-.05,z1],[x1,T-.036,z2],[edge(z2),T-.036,z2]],STEEL,[.38,.38,.37])
 }
 // 塗装板の継ぎ目。
 seam(a,R+.004,R+.007,LOW,T,.0015);seam(a,d0-.030,d0-.027,LOW+.21,T,.0015)
 a.at(0,0,0,-H,a=>{seam(a,-W+R-.007,-W+R-.004,B,T,.0015);seam(a,-R+.004,-R+.007,B,T,.0015)})
}
function lids(a){
 a.at(0,0,0,-H,a=>{
  lifted(a,awning.z[0],awning.z[1],[2.272,.010],awning.out,awning.drop,[METAL,[.50,.51,.52]],2)
  for(const u of [serve[0]+.018,serve[1]-.018])strut(a,[u,1.84,-.016],[u,2.232,.42])
 })
 // 館側の戸。壁に触れない所まで跳ね上げ、手前の下角に白と黄の当て物。
 a.at(0,0,-W,Math.PI,a=>{
  const u0=-back[1]-.08,u1=-back[0]-.006
  lifted(a,u0,u1,[2.318,.008],flap.out,2.318-flap.low,[METAL,[.19,.195,.20]],1,.012,.006)
  strut(a,[u1-.012,1.86,-.010],[u1-.030,2.184,.050])
  a.box(u1-.085,u1+.012,flap.low-.075,flap.low-.028,flap.out-.055,flap.out+.040,PAPER,[.80,.79,.74])
  a.box(u1-.087,u1+.014,flap.low-.028,flap.low+.026,flap.out-.057,flap.out+.042,PAPER,[.78,.64,.12])
 })
 // 広場側の戸。蝶番は接客面寄り、開いた戸の外面が戸口側へ向く。
 a.at(door[0],0,.004,-leaf.turn,a=>{
  a.box(.004,leaf.wide,door[2],door[3],-.030,0,PAINT,RED,'n')
  rect(a,.004,leaf.wide,door[2],door[3],-.0301,SATIN,WHITE)
  for(const [y,r] of [[1.403,.030],[1.477,.013]])a.ring(.536,y,.003,.012,r,r*.82,CHROME,[.60,.60,.58],14)
  a.ring(.536,1.403,.012,.012,.0246,0,CHROME,[.44,.44,.43],14)
  for(const y of [.75,1.42,2.10])a.box(-.012,.030,y-.035,y+.035,-.004,.010,PAINT,RED,'n')
 })
}
function inside(a){
 const top=1.452,floor=B+.05
 // 接客口の下の台と、丸い容器の列。
 // 天板を各容器の中心間で区切る。丸い口を一枚板で塞がない。
 const rim=Array.from({length:16},(_,k)=>[.112*Math.cos(k*H/4),-.112*Math.sin(k*H/4)])
 const steel=[.60,.60,.59]
 a.at(.62,0,0,H,a=>rect(a,.06,W-.06,floor,top,0,STEEL,[.46,.46,.45]))
 for(let j=0;j<4;j++)for(let i=0;i<2;i++){
  const x=.20+i*.235,z=-.47-j*.245
  const left=i?x-.235/2:.06,right=i ? .62 : x+.235/2
  const front=j?z+.245/2:-.06,rear=j===3?-W+.06:z-.245/2
  const corners=[[right,top,rear],[left,top,rear],[left,top,front],[right,top,front]]
  const lip=rim.map(([dx,dz])=>[x+dx,top,z+dz])
  // 四隅から各90度分を張り、辺の中央は三角形でつなぐ。
  for(let k=0;k<4;k++){
   const corner=corners[k],start=4*k
   a.poly([corners[(k+3)%4],corner,lip[start]],STEEL,steel)
   for(let m=start;m<start+4;m++)a.poly([corner,lip[(m+1)%16],lip[m]],STEEL,steel)
  }
  a.lathe([[.112,0],[.112,.016],[.098,.018],[.089,-.030]],STEEL,[.70,.70,.69],16,x,top,z)
  a.lathe([[.089,-.030],[.055,-.012],[0,-.006]],ROOM,[.86,.84,.77],16,x,top,z)
 }
 // 窓の右の壁際に重ねた、紙を巻いたコーン。
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){
  const x=.135+i*.090,z=-.125-j*.095,n=[9,11,10,8,6][(i+j)%5],line=[]
  for(let k=0;k<n;k++){const y=k*.058;line.push([.026,y],[.041,y+.052],[.043,y+.056],[.030,y+.058])}
  a.lathe([...line,[0,n*.058]],ROOM,[[.74,.40,.17],[.67,.33,.13]][(i+j)%2],8,x,top+.002,z)
 }
 // 館側の口の下の台。
 a.box(.62,L-.06,1.33,1.365,-W+.06,-W+.50,STEEL,[.58,.58,.57]);a.box(.66,L-.06,floor,1.33,-W+.06,-W+.46,STEEL,[.46,.46,.45],'tb')
 // 電球色の小さな灯。
 for(const [x,z] of [[.62,-.42],[1.42,-1.02]]){
  a.tube([x,T-.05,z],[x,T-.105,z],.016,RUBBER,[.10,.10,.10],8)
  a.ball(x,T-.135,z,.034,.036,.034,GLOW,[1.75,1.28,.66],10,7)
 }
}
function under(a){
 // 接客面の下の黒い横木、灯火、番号のない白い板、支えの足。
 a.box(.03,.13,.285,B,-W+.10,-.10,RUBBER,[.050,.050,.056])
 a.at(.03,0,0,-H,a=>{
  for(const [u0,u1] of [[-.320,-.140],[-1.480,-1.300]]){
   a.box(u0,u1,.265,.455,0,.030,RUBBER,[.060,.060,.066],'n')
   a.box(u0+.018,u1-.018,.375,.440,.030,.036,LAMP,[.42,.040,.055],'n');a.box(u0+.018,u1-.018,.290,.335,.030,.034,LAMP,[.56,.56,.55],'n')
  }
  a.box(-1.380-.0,-1.050,.185,.350,.034,.040,PAPER,[.64,.65,.63])
 })
 // 三角の反射板。
 a.at(0,0,0,-H,a=>{for(const u of [-.215,-W+.215])a.poly([[u-.062,.488,.006],[u+.062,.488,.006],[u,.592,.006]],LAMP,[.50,.045,.06])})
 a.tube([.13,-.02,-.907],[.13,.345,-.907],.024,CHROME,[.50,.51,.52],10);a.tube([.13,.18,-.907],[.13,.36,-.907],.032,CHROME,[.42,.43,.44],10)
 a.lathe([[0,.02],[.055,.016],[.060,0]],CHROME,[.42,.42,.43],10,.13,0,-.907)
 const {x,r,w,y}=right.wheel
 wheel(a,x,y,-.035,r,w,[.10,.10,.11],[.36,.36,.37]);a.at(x,0,-W+.035,Math.PI,a=>wheel(a,0,y,0,r,w,[.10,.10,.11],[.36,.36,.37]))
 a.tube([x,y,-.17],[x,y,-W+.17],.030,RUBBER,BLACK,6)
 for(const z of [-.42,-W+.42])a.box(.13,L-.05,.33,B,z-.03,z+.03,RUBBER,BLACK)
 // 輪の奥の暗がり。
 a.poly([[.62,.20,-.24],[1.36,.20,-.24],[1.36,.52,-.24],[.62,.52,-.24]],RUBBER,[.02,.02,.022]);a.poly([[.64,.50,0],[1.336,.50,0],[1.336,.50,-.24],[.64,.50,-.24]],RUBBER,[.03,.03,.033])
}
export function rightTruck(a,b,c){
 a.at(right.at[0],0,right.at[1],right.yaw,a=>{shell(a);lids(a);inside(a);under(a)})
 c.at(right.at[0],0,right.at[1],right.yaw,c=>{
  c.at(0,0,0,-H,c=>c.card(-.838,1.060,.003,.324,.166,areas.logo,[.93,.92,.92]))
  c.card(.4585,1.485,.003,.333,.170,areas.logo,[.93,.92,.92])
 })
}
// 開いた戸の前に寄せた支柱3本と、戸の下の白い踏み石2段。
export function rightThings(a){
 poles.forEach((p,i)=>pole(a,...p,i===2))
 a.at(blocksAt[0],0,blocksAt[1],.10,a=>{
  a.box(-.20,.20,0,.155,-.20,.20,PAPER,[.52,.51,.47],'b');a.at(.02,.158,-.01,-.09,a=>a.box(-.20,.20,0,.150,-.20,.20,PAPER,[.57,.56,.52],'b'))
 })
}
