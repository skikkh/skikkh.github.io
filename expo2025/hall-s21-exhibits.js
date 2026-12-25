// S21 の展示と什器、食堂と売店。2025年7月30日・9月13日・10月3日の来場写真にある品だけを置く。
import {kind} from './hall-s21-build.js'
import {rect} from './hall-s21-prints.js'
import {clad,white,black,steel,dark} from './hall-s21-room.js'
import {base,upper,voidEnd,rearWall,windowWall,frontWall,slant,piano,cases,kimono,stands,metalTable,craftTable,workTables,saltStands,counter,diningTables,shopTable,stair} from './hall-s21-plan.js'

const TAU=Math.PI*2,oak=[.50,.335,.185],shell=[.80,.735,.63],iron=[.085,.082,.084],bright=[.36,.35,.34],brass=[.58,.40,.13],plate=[.30,.205,.075],salt=[.66,.49,.36]
let seed=7
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647

export function exhibits(s,g,mobile){
 seed=7
 grand(s);pictures(s);lower(s,g,mobile);dress(s,mobile);sculptures(s);craft(s);workshop(s);salts(s,g);belts(s);restaurant(s,g);shop(s)
}
function grand(s){
 // グランドピアノ。鍵盤は正面側、曲線の胴は背面側へ延びる。
 const [a0,a1,b0,b1]=piano,ink=[.012,.012,.013],G=kind.gloss,y=base+.60,h=.30
 const plan=[[a1,b0+.34],[a1,b0+.9],[a1-.06,b0+1.12],[a1-.30,b0+1.34],[a1-.48,b0+1.60],[a1-.66,b1-.12],[a1-.88,b1],[a0+.30,b1-.03],[a0+.10,b1-.22],[a0,b0+1.3],[a0,b0+.34]]
 for(const [k,lift] of [[y,0],[y+h,.0]])s.face(plan.map(([a,b])=>[a,k+lift,b]),ink,G)
 plan.forEach((p,i)=>{const q=plan[(i+1)%plan.length];s.face([[p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+h,q[1]],[p[0],y+h,p[1]]],ink,G)})
 // 開いた大屋根と突上げ棒
 const lid=([a,b])=>[a0+(a-a0)*.97,y+h+.03+(a-a0)*.20,b];s.face(plan.slice(1,-1).map(lid),ink,G);s.bar([a1-.18,y+h,b0+.95],[a1-.30,y+h+.29,b0+.95],.010,[.3,.24,.12],kind.metal,5)
 s.face([[a0+.1,y+h+.004,b0+.5],[a1-.1,y+h+.004,b0+.5],[a1-.5,y+h+.004,b0+1.3],[a0+.4,y+h+.004,b1-.25]],[.13,.085,.030],kind.metal)
 s.box(a0,a1,y+.02,y+.16,b0,b0+.36,ink,G);s.box(a0+.10,a1-.10,y+.16,y+.185,b0+.02,b0+.18,[.78,.77,.73]);for(let i=0;i<36;i++)if(![2,6].includes(i%7))s.box(a0+.14+i*.0365,a0+.155+i*.0365,y+.185,y+.198,b0+.08,b0+.18,ink)
 s.box(a0+.36,a1-.36,y+h,y+h+.25,b0+.40,b0+.42,ink,G)
 for(const [a,b] of [[a0+.12,b0+.28],[a1-.12,b0+.28],[a0+.52,b1-.28]]){s.lathe([a,base,b],[[.028,.04],[.045,.10],[.05,.34],[.075,.60]],8,ink,G);s.bar([a-.02,base+.03,b],[a+.02,base+.03,b],.03,brass,kind.metal,8)}
 s.block([a0+.76,base+.07,b0+.40],[.30,.52,.05],0,ink,G);for(const k of [-.06,0,.06])s.bar([a0+.76+k,base+.06,b0+.38],[a0+.76+k,base+.045,b0+.24],.013,brass,kind.metal,5)
 // 黒い椅子
 s.box(2.0,2.65,base+.42,base+.50,10.78,11.14,ink,G);for(const a of [2.04,2.61])for(const b of [10.82,11.10])s.bar([a,base,b],[a,base+.42,b],.024,ink,G,4)
}
function pictures(s){
 const canvas=(p,q,y,h,r,d)=>{ // d は壁から離れる向き
  const P=[p[0]+d[0]*.035,p[1]+d[1]*.035],Q=[q[0]+d[0]*.035,q[1]+d[1]*.035]
  s.picture(P,Q,y,h,r);s.wall(p,P,y,h,[.55,.52,.48]);s.wall(q,Q,y,h,[.55,.52,.48]);for(const k of [y,h])s.face([[...p.slice(0,1),k,p[1]],[q[0],k,q[1]],[Q[0],k,Q[1]],[P[0],k,P[1]]],[.55,.52,.48])
 }
 const label=(a,y,b,d,w=.17)=>s.block([a+d[0]*.01,y,b+d[1]*.01],Math.abs(d[1])>.5?[w,w*1.05,.012]:[.012,w*1.05,w],0,[.62,.62,.60])
 // 背面の白壁。室内から見て左がスクリーン側。
 canvas([10.13,rearWall],[12.87,rearWall],2.12,4.46,rect.face,[0,-1])
 // 正面側の茶色い壁。白鳥の絵、下に山の映像、左に誘導灯。
 canvas([6.35,frontWall],[5.05,frontWall],2.62,4.14,rect.swan,[0,1]);label(4.86,2.66,frontWall,[0,1])
 s.box(4.98,6.42,1.42,2.26,frontWall,frontWall+.06,black,kind.gloss,'n');s.picture([6.39,frontWall+.064],[5.01,frontWall+.064],1.45,2.23,rect.mountain,kind.display,[1.05,1.05,1.05])
 s.box(6.92,7.28,2.44,2.62,frontWall,frontWall+.05,[.8,.8,.8],0,'n');s.picture([7.27,frontWall+.054],[6.93,frontWall+.054],2.45,2.61,rect.leave,kind.display,[1.15,1.15,1.15])
 // 退館口の左の案内板、係の椅子と小卓、消火器
 s.box(3.42,4.02,1.62,2.11,frontWall,frontWall+.02,black,0,'n');s.picture([4.02,frontWall+.024],[3.42,frontWall+.024],1.62,2.11,rect.guide)
 for(const a of [4.05,4.62]){s.block([a,base+.60,1.12],[.42,.07,.40],0,[.20,.215,.20]);s.block([a,base+.67,.93],[.42,.36,.05],0,[.20,.215,.20]);for(const i of [-1,1])for(const j of [-1,1])s.bar([a+i*.19,base,1.12+j*.18],[a+i*.17,base+.60,1.12+j*.16],.014,black,kind.metal,5)}
 s.bar([3.55,base+.92,1.05],[3.55,base+.94,1.05],.24,black,kind.gloss,18);s.bar([3.55,base,1.05],[3.55,base+.92,1.05],.03,black,kind.metal,8);s.bar([3.55,base,1.05],[3.55,base+.018,1.05],.21,black,kind.metal,18)
 s.box(3.12,3.32,base,base+.66,frontWall+.02,frontWall+.22,[.62,.62,.60]);s.bar([3.22,base+.66,frontWall+.12],[3.22,base+.80,frontWall+.12],.055,[.55,.025,.02],kind.gloss,10)
 // 上階の青い壁画と画面は、斜めの壁の茶色い部分
 const S=(a,k=.0)=>[a,slant(a,.16+k)],n=[.21,.978]
 canvas(S(21.75),S(20.25),upper+.86,upper+2.86,rect.sea,n)
 const T0=S(19.98,.05),T1=S(18.98,.05);s.wall(S(20.0),S(18.96),upper+1.12,upper+1.74,black);s.picture(T0,T1,upper+1.15,upper+1.71,rect.mountain,kind.display,[1,1,1])
}
// 花の台座。白い段付きの箱と四隅の飾り脚。
function plinth(s,a,y,b,w=.30){
 s.box(a-w/2,a+w/2,y,y+.085,b-w/2,b+w/2,[.66,.61,.60]);s.box(a-w*.42,a+w*.42,y+.085,y+.10,b-w*.42,b+w*.42,[.70,.65,.63]);s.box(a-w*.33,a+w*.33,y+.10,y+.118,b-w*.33,b+w*.33,[.72,.67,.65])
 for(const i of [-1,1])for(const j of [-1,1]){s.ball([a+i*w*.47,y+.03,b+j*w*.47],.024,brass,kind.metal,8);s.ball([a+i*w*.48,y-.002,b+j*w*.48],.012,[.6,.6,.58],kind.metal,6)}
 return y+.118
}
function lower(s,g,mobile){
 // 1階奥。階段の側面に沿う黒い台と透明の箱。
 const top=base+.98
 cases.forEach(([a0,a1,b0,b1],i)=>{
  const a=(a0+a1)/2,b=(b0+b1)/2,w=a1-a0
  s.block([a,base,b],[w*.86,.50,.54],0,black,kind.gloss,.62);s.block([a,base+.50,b],[w*.86*.62,.44,.54*.62],0,black,kind.gloss,1.62);s.box(a0,a1,top-.05,top,b0,b1,[.022,.021,.023],kind.gloss)
  const c=[[a0+.02,b0+.02],[a1-.02,b0+.02],[a1-.02,b1-.02],[a0+.02,b1-.02]]
  c.forEach((p,j)=>{const q=c[(j+1)%4];g.face([[p[0],top,p[1]],[q[0],top,q[1]],[q[0],top+.60,q[1]],[p[0],top+.60,p[1]]],[.6,.62,.66]);s.bar([p[0],top,p[1]],[p[0],top+.60,p[1]],.0028,[.42,.44,.47],kind.metal,4);s.bar([p[0],top+.60,p[1]],[q[0],top+.60,q[1]],.0028,[.42,.44,.47],kind.metal,4)})
  g.face(c.map(p=>[p[0],top+.60,p[1]]),[.6,.62,.66])
  if(i===0)carved(s,a,top,b,mobile)
  if(i===1)poppies(s,a,plinth(s,a,top,b),b,mobile)
  if(i===2)hydrangea(s,a,top,b,mobile)
  if(i===3)snowdrops(s,a,top,b,mobile)
  if(i===4)forget(s,a,plinth(s,a,top,b),b,mobile)
 })
 // 小型の塩サウナ。卵の台の間で、階段側面の板壁に棚で付く二つの箱。円い窓から中の部屋をのぞく。
 for(const [a,y,kindOf] of [[12.775,1.06,0],[14.175,.82,1]])sauna(s,a,y,stair.front[0],kindOf)
 // 突き当たりの画面
 const z=[3.35,5.05],p=voidEnd-.06;s.box(p,voidEnd,1.42,2.42,z[0]-.03,z[1]+.03,black,kind.gloss,'e');s.picture([p-.004,z[1]],[p-.004,z[0]],1.45,2.39,rect.mountain,kind.display,[.95,.95,.95])
}
function eggProfile(r,tall,n=18){return Array.from({length:n+1},(_,i)=>{const t=Math.PI*i/n;return [Math.max(.0001,r*Math.sin(t)*(1+.075*Math.cos(t))),r*tall*(1-Math.cos(t))]})}
function carved(s,a,y,b,mobile){s.lathe([a,y+.012,b],eggProfile(.125,1.17,mobile?14:22),mobile?28:44,[1,1,1],kind.lantern);s.bar([a,y,b],[a,y+.014,b],.05,[.9,.72,.34],kind.glow,16)}
function poppies(s,a,y,b,mobile){
 s.lathe([a,y,b],[[.085,0],[.055,.022],[.028,.035],[.001,.037]],18,[.018,.012,.016],kind.gloss)
 const n=mobile?16:26
 for(let i=0;i<n;i++){
  const t=i*2.39996,q=Math.sqrt((i+.5)/n),r=.045+.135*q,h=.265-.085*q*q,c=Math.cos(t),d=Math.sin(t)
  s.chain([[a+c*.02,y+.03,b+d*.02],[a+c*r*.62,y+.075+.03*(1-q),b+d*r*.62],[a+c*r*.95,y+h*.62,b+d*r*.95],[a+c*r,y+h-.02,b+d*r]],.0042,[.026,.014,.020],kind.gloss,5)
  for(let j=0;j<4;j++){const u=j*TAU/4+t,o=.021;s.lathe([a+c*r+o*.7*Math.cos(u),y+h-.02,b+d*r+o*.7*Math.sin(u)],[[.004,0],[.017,.010],[.022,.026],[.019,.040]],7,[.66,.022,.022],kind.gloss)}
 }
}
function hydrangea(s,a,y,b,mobile){
 // 白い卵を青紫の花片が斜めに覆う。台は内側から光る。
 s.box(a-.27,a+.27,y,y+.012,b-.27,b+.27,[.95,1.0,.70],kind.glow,'u');const r=.125,c=[a,y+.012+r,b]
 s.ball(c,r,[.74,.73,.68],0,mobile?16:26,1.12)
 const n=mobile?190:360
 for(let i=0;i<n;i++){
  const h=1-2*(i+.5)/n,q=Math.sqrt(1-h*h),t=i*2.39996,d=[q*Math.cos(t),h,q*Math.sin(t)]
  if(d[1]*.72-d[0]*.05-d[2]*.69<-.05)continue
  const p=[c[0]+d[0]*r*1.04,c[1]+d[1]*r*1.17,c[2]+d[2]*r*1.04],e=[-d[2],.2,d[0]],k=.019+.007*rnd(),f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],lift=.008+.012*rnd()
  const v=(x,z,l)=>[p[0]+e[0]*x*k+f[0]*z*k+d[0]*l,p[1]+e[1]*x*k+f[1]*z*k+d[1]*l,p[2]+e[2]*x*k+f[2]*z*k+d[2]*l],tone=.7+.6*rnd()
  s.face([v(-1,-.7,0),v(.2,-1,lift),v(1,.3,lift*1.2),v(-.1,1,lift*.5)],[.030*tone,.075*tone,.30*tone],kind.gloss)
 }
}
function snowdrops(s,a,y,b,mobile){
 s.block([a,y,b],[.24,.13,.24],0,[.66,.61,.60],0,.97);s.block([a,y+.13,b],[.232,.012,.232],0,[.70,.65,.63],0,.93);y+=.142
 const green=[.020,.075,.030],n=mobile?26:44
 for(let i=0;i<n;i++){
  const t=i*2.39996,q=Math.sqrt((i+.5)/n),c=Math.cos(t),d=Math.sin(t),R=.052*q,w=.030*q,r=.040+.085*q,h=.215+.05*rnd()-.05*q
  s.chain([[a+c*R,y,b+d*R],[a+c*w,y+.10,b+d*w],[a+c*r*.7,y+h*.86,b+d*r*.7],[a+c*r,y+h,b+d*r]],.0045,green,0,4)
  if(i%3){const p=[a+c*(r+.012),y+h-.032,b+d*(r+.012)];for(let j=0;j<3;j++){const u=j*TAU/3+t;s.lathe([p[0]+.006*Math.cos(u),p[1]-.012,p[2]+.006*Math.sin(u)],[[.0008,0],[.0095,.012],[.008,.027],[.002,.036]],6,[.80,.77,.76])}s.ball([p[0],p[1]+.026,p[2]],.0055,[.06,.17,.05],0,6)}
 }
 // 束ねた紅白の撚り紐と房（マルツィショール）
 const red=[.60,.035,.045],pale=[.78,.70,.66],rope=pts=>{for(let i=1;i<pts.length;i++)for(let k=0;k<4;k++){const m=(u,v)=>u.map((x,j)=>x+(v[j]-x)*k/4),e=(u,v)=>u.map((x,j)=>x+(v[j]-x)*(k+1)/4);s.bar(m(pts[i-1],pts[i]),e(pts[i-1],pts[i]),.0068,k%2?red:pale,0,6)}}
 const f=b-.046,h=y+.115
 rope([[a,h,f],[a-.04,h+.030,f-.012],[a-.088,h+.026,f-.008],[a-.084,h+.002,f-.010],[a-.03,h-.006,f-.012],[a,h,f],[a+.03,h-.006,f-.012],[a+.084,h+.002,f-.010],[a+.088,h+.026,f-.008],[a+.04,h+.030,f-.012],[a,h,f]])
 for(const [k,c] of [[-1,red],[1,pale]]){rope([[a,h,f],[a+k*.03,h-.045,f-.02],[a+k*.055,h-.085,f-.018]]);for(let i=0;i<8;i++)s.bar([a+k*.055,h-.085,f-.018],[a+k*(.05+i*.005),h-.142,f-.028+i*.003],.0026,c,0,4)}
}
function forget(s,a,y,b,mobile){
 s.lathe([a,y,b],[[.065,0],[.042,.012],[.03,.022]],18,[.74,.68,.66]);const n=mobile?14:22,H=.30,at=t=>{const u=Math.PI*(.10+.70*t);return [.115*Math.sin(u)*(1+.05*Math.cos(u)),.022+H*(1-Math.cos(u))/2]}
 for(let i=0;i<n;i++){const t=i*TAU/n,pts=Array.from({length:8},(_,j)=>{const [r,h]=at(j/7*(.90+.10*(i%2)));return [a+r*Math.cos(t),y+h,b+r*Math.sin(t)]});s.chain(pts,.0052,[.76,.70,.67],0,5)
  const p=pts[7],o=[Math.cos(t),.35,Math.sin(t)];for(let j=0;j<5;j++){const u=j*TAU/5,e=[-Math.sin(t)*Math.cos(u),Math.sin(u),Math.cos(t)*Math.cos(u)];s.ball([p[0]+e[0]*.013+o[0]*.006,p[1]+e[1]*.013+.004,p[2]+e[2]*.013+o[2]*.006],.0085,[.055,.10,.52],kind.gloss,6,.7)}s.ball([p[0]+o[0]*.012,p[1]+.004,p[2]+o[2]*.012],.0045,[.72,.52,.08],0,6)}
}
function sauna(s,a,y,b,type){
 // 前面は正面側（b の小さい側）。枠と奥の箱の間に小部屋を作る。
 const w=.36,h=.40,f=b-.30,r=.068,cx=a,cy=y+h*.5,frame=[.055,.050,.062]
 s.box(a-w/2-.05,a+w/2+.05,y-.10,y,f-.02,b,[.062,.034,.030],kind.panel);s.box(a-w/2,a+w/2,y,y+h,f+.012,b,frame,0,'n')
 for(const [l,q,d,u] of [[-w/2,w/2,0,.022],[-w/2,w/2,h-.022,h],[-w/2,-w/2+.022,0,h],[w/2-.022,w/2,0,h]])s.box(a+l,a+q,y+d,y+u,f-.012,f+.014,[.066,.060,.075],kind.gloss)
 const n=28,ring=i=>[cx+r*Math.cos(i*TAU/n),cy+r*Math.sin(i*TAU/n)],outer=i=>{const c=Math.cos(i*TAU/n),d=Math.sin(i*TAU/n),k=Math.min((w/2-.02)/Math.max(1e-6,Math.abs(c)),(h/2-.02)/Math.max(1e-6,Math.abs(d)));return [cx+c*k,cy+d*k]}
 for(let i=0;i<n;i++){const p=ring(i),q=ring(i+1),u=outer(i),v=outer(i+1);s.face([[p[0],p[1],f],[q[0],q[1],f],[v[0],v[1],f],[u[0],u[1],f]],[.050,.045,.057]);s.face([[p[0],p[1],f-.004],[q[0],q[1],f-.004],[q[0],q[1],f+.03],[p[0],p[1],f+.03]],[.5,.44,.36],kind.metal)}
 const x0=a-w/2+.03,x1=a+w/2-.03,y0=y+.05,y1=y+h-.03,k0=f+.034,k1=b-.02,glow=[1.02,.78,.20],pink=[1.05,.72,.42],c=type?pink:glow
 s.wall([x0,k1],[x1,k1],y0,y1,c,kind.glow);s.wall([x0,k0],[x0,k1],y0,y1,c.map(v=>v*.7),kind.glow);s.wall([x1,k0],[x1,k1],y0,y1,c.map(v=>v*.7),kind.glow);s.face([[x0,y0,k0],[x1,y0,k0],[x1,y0,k1],[x0,y0,k1]],c.map(v=>v*.42),kind.glow)
 for(let i=0;i<60;i++){const t=.4+.7*rnd();s.block([x0+rnd()*(x1-x0),y0,k0+rnd()*(k1-k0)],[.010+.012*rnd(),.006+.010*rnd(),.012],rnd()*3,c.map(v=>v*t*.5),kind.glow,.5)}
 // 岩塩を留める黒い格子。一つは斜め、もう一つは煉瓦積み。
 const e=k1-.004,m=[.030,.022,.014]
 if(!type)for(let i=-4;i<=4;i++)for(const d of [-1,1]){const at=t=>[a+i*.075+d*t,(y0+y1)/2+t],lim=.15,p=at(-lim),q=at(lim),clip=v=>Math.max(x0,Math.min(x1,v));const cut=(u,v,x)=>u[1]+(v[1]-u[1])*((x-u[0])/(v[0]-u[0]));const P=[clip(p[0]),0],Q=[clip(q[0]),0];if(Math.abs(P[0]-Q[0])<.01)continue;P[1]=cut(p,q,P[0]);Q[1]=cut(p,q,Q[0]);s.bar([P[0],P[1],e],[Q[0],Q[1],e],.0055,m,0,4)}
 else for(let i=1;i<8;i++){const v=y0+i*(y1-y0)/8;s.bar([x0,v,e],[x1,v,e],.004,m,0,4);for(let j=0;j<6;j++){const u=x0+(j+(i%2)*.5)*(x1-x0)/6;if(u<x1)s.bar([u,v,e],[u,v-(y1-y0)/8,e],.004,m,0,4)}}
 const toy=[.29,.23,.075];s.lathe([a-.05,y0,k1-.10],[[.022,0],[.030,.036],[.028,.038]],14,toy);s.bar([a-.075,y0+.03,k1-.10],[a-.085,y0+.075,k1-.09],.006,toy,0,6)
 s.bar([a+.055,y0+.060,k1-.10],[a+.055,y0+.066,k1-.10],.042,toy,0,18);for(let i=0;i<3;i++)s.bar([a+.055+.030*Math.cos(i*2.1),y0,k1-.10+.030*Math.sin(i*2.1)],[a+.055+.018*Math.cos(i*2.1),y0+.06,k1-.10+.018*Math.sin(i*2.1)],.004,toy,0,5)
 for(const [u,d] of [[a-.09,k0+.07],[a+.10,k0+.06]]){s.bar([u,y0+.040,d],[u,y0+.046,d],.024,toy,0,12);for(let i=0;i<4;i++)s.bar([u+.02*Math.cos(i*1.57),y0,d+.02*Math.sin(i*1.57)],[u+.014*Math.cos(i*1.57),y0+.04,d+.014*Math.sin(i*1.57)],.003,toy,0,4);for(let i=0;i<5;i++){const t=.6+i*.48;s.bar([u+.022*Math.cos(t),y0+.045,d+.022*Math.sin(t)],[u+.026*Math.cos(t),y0+.080,d+.026*Math.sin(t)],.0022,toy,0,4)}}
 s.picture([a-.115,f-.024],[a+.115,f-.024],y-.092,y-.002,rect.sauna)
}
function dress(s,mobile){
 // 卵殻を貼った着物。正面は客席側（a の小さい側）、帯の太鼓は幕側。
 const [a0,a1,b0,b1]=kimono,a=23.42,b=(b0+b1)/2,y=upper,n=mobile?26:44,E=kind.shell
 // 裾を包む大小の卵。中心ほど小さい。
 s.lathe([a,y,b],[[.61,.0],[.57,.045],[.45,.13],[.30,.195],[.17,.235]],24,[.40,.365,.30],0,{sa:.90,sb:1.03})
 let r=.185
 for(let i=0;r<.655;i++){
  const q=(r-.17)/.5,size=.017+.052*Math.pow(q,1.5)*(.78+.44*rnd()),t=i*2.39996,pa=a+r*.92*Math.cos(t),pb=b+r*1.04*Math.sin(t)
  r=Math.sqrt(r*r+(mobile?1.7:1.02)*size*size)
  if(pa<24.06)s.ball([pa,y+.235-.215*q*q+size*.35,pb],size,[.70,.665,.585],0,size>.05&&!mobile?8:6,1.22,{turn:t})
 }
 const body=[[.185,.20],[.178,.60],[.172,.96],[.180,1.02],[.196,1.05],[.205,1.12],[.198,1.17],[.182,1.20],[.186,1.34],[.205,1.48],[.215,1.58],[.200,1.66],[.150,1.715],[.075,1.745]]
 s.lathe([a,y,b],body,n,shell,E,{sa:.72,sb:1.04})
 s.lathe([a,y,b],[[.052,1.70],[.047,1.80],[.043,1.86],[.052,1.875]],14,[.70,.60,.47]);s.lathe([a,y,b],[[.050,1.875],[.052,1.90],[.020,1.915],[.014,1.965],[.012,2.02],[.001,2.022]],14,[.55,.27,.085],kind.gloss)
 // 襟。首の後ろを抜き、胸で左を上に重ねる。少し浮かせて影の筋を見せる。
 for(const [k,o] of [[1,.018],[-1,.030]]){
  const p=[[a+.075,y+1.80,b+k*.050],[a-.010,y+1.79,b+k*.088],[a-.105,y+1.70,b+k*.070],[a-.158,y+1.56,b+k*.012],[a-.160,y+1.40,b-k*.070]],lay=(v,x,d)=>[v[0]-o-d,v[1],v[2]+k*x]
  for(let i=1;i<p.length;i++){const u=p[i-1],v=p[i];s.face([lay(u,0,0),lay(v,0,0),lay(v,.044,-.004),lay(u,.044,-.004)],[.80,.735,.62],E,[[0,0],[1,0],[1,1],[0,1]]);s.face([lay(u,-.004,-.012),lay(v,-.004,-.012),lay(v,.003,.001),lay(u,.003,.001)],[.20,.165,.13])}
 }
 // 袖。平らな布を折った厚みのある面。実写の左は前へ垂れ、右は肘を張って外へ開く。[横, 高さ]
 for(const out of [[[.11,1.67],[.215,1.53],[.51,1.09],[.47,1.01],[.17,.72],[.15,1.10]],[[-.12,1.67],[-.225,1.55],[-.385,1.12],[-.30,.72],[-.20,.52],[-.09,.66],[-.16,1.04]]]){
  const c=[0,1].map(i=>out.reduce((v,p)=>v+p[i],0)/out.length),at=([x,h],d)=>[a+d,y+h,b-x],lean=x=>-.02-.10*Math.min(1,Math.abs(x)/.3)
  for(const [d,puff] of [[-.055,-.045],[.045,.03]])out.forEach((p,i)=>{const q=out[(i+1)%out.length],o=v=>at(v,lean(v[0])+d),m=at(c,lean(c[0])+d+puff);s.face([o(p),o(q),m],shell,E,[p,q,c])})
  out.forEach((p,i)=>{const q=out[(i+1)%out.length];s.face([at(p,lean(p[0])-.055),at(q,lean(q[0])-.055),at(q,lean(q[0])+.045),at(p,lean(p[0])+.045)],shell,E,[p,q,q,p])})
 }
 // 帯。正面の幾何文様は筒の前半分に、鶴の太鼓は背中に。
 const R=[.208*.72,.208*1.04],m=22,lo=y+1.045,hi=y+1.315
 for(let i=0;i<m;i++){const t=i=>Math.PI/2+Math.PI*i/m,p=t(i),q=t(i+1),c=u=>[a+R[0]*Math.cos(u),b+R[1]*Math.sin(u)],r=rect.obi,x=j=>r[0]+(r[2]-r[0])*j/m,P=c(p),Q=c(q);s.face([[P[0],lo,P[1]],[Q[0],lo,Q[1]],[Q[0],hi,Q[1]],[P[0],hi,P[1]]],[1,1,1],kind.print,[[x(i),r[3]],[x(i+1),r[3]],[x(i+1),r[1]],[x(i),r[1]]]);const P2=[2*a-P[0],P[1]],Q2=[2*a-Q[0],Q[1]];s.face([[P2[0],lo,P2[1]],[Q2[0],lo,Q2[1]],[Q2[0],hi,Q2[1]],[P2[0],hi,P2[1]]],[.030,.045,.060])}
 s.lathe([a,y,b],[[.205,1.30],[.222,1.325],[.214,1.365],[.190,1.375]],n,[.46,.43,.38],E,{sa:.74,sb:1.05})
 for(let k=0;k<3;k++)s.chain(Array.from({length:15},(_,i)=>{const t=Math.PI/2+Math.PI*i/14;return [a+(R[0]+.008)*Math.cos(t),y+1.178+.009*Math.sin(i*1.5+k*2.1),b+(R[1]+.008)*Math.sin(t)]}),.0068,[.42,.23,.115],0,5)
 s.ball([a-R[0]-.012,y+1.18,b-.05],.018,[.42,.23,.115],0,8,.8,{sb:1.8})
 const d=a+.165;s.box(a+.12,d+.03,y+1.06,y+1.42,b-.165,b+.165,[.028,.040,.052],0,'');s.picture([d+.034,b-.165],[d+.034,b+.165],y+1.03,y+1.42,rect.crane)
 // 作者の説明板。読めない本文は行の濃淡だけ。
 {const p=[23.55,9.95],q=[23.55,10.32];s.wall([p[0]+.02,p[1]-.02],[q[0]+.02,q[1]+.02],y+1.02,y+1.46,black);s.picture([q[0],q[1]],[p[0],p[1]],y+1.04,y+1.44,rect.portrait);s.bar([23.6,y,10.13],[23.6,y+1.05,10.13],.013,black,kind.metal,6)}
}
function sculptures(s){
 const y=upper,M=kind.metal
 // 木の台を載せた細い鉄の架台
 const stand=([a0,a1,b0,b1],h)=>{
  const top=[[a0+.05,b0+.05],[a1-.05,b0+.05],[a1-.05,b1-.05],[a0+.05,b1-.05]],foot=[[a0-.03,b0-.03],[a1+.03,b0-.03],[a1+.03,b1+.03],[a0-.03,b1+.03]]
  top.forEach((p,i)=>{const q=foot[i],r=foot[(i+1)%4],m=(u,v)=>u+(v-u)*.1;s.bar([q[0],y,q[1]],[p[0],y+h-.07,p[1]],.013,iron,M,5);s.bar([m(q[0],p[0]),y+.09,m(q[1],p[1])],[m(r[0],top[(i+1)%4][0]),y+.09,m(r[1],top[(i+1)%4][1])],.008,iron,M,4)})
  s.box(a0,a1,y+h-.07,y+h,b0,b1,[.23,.095,.045],kind.table);s.box(a0-.004,a0+.002,y+h-.062,y+h-.012,b0+.1,b1-.1,plate,M);return y+h}
 { // 円環に放射状の角片。着物に最も近い。
  const o=stands[0],h=stand(o,1.0),a=(o[0]+o[1])/2,b=(o[2]+o[3])/2;s.box(a-.09,a+.09,h,h+.20,b-.09,b+.09,black,0,'u');s.lathe([a,h+.20,b],[[.055,0],[.085,.22],[.035,.32]],4,bright,M);const c=h+.80,R=.27,n=34
  for(let i=0;i<n;i++){const p=i*TAU/n,q=(i+1)*TAU/n;s.bar([a,c+R*Math.sin(p),b+R*Math.cos(p)],[a,c+R*Math.sin(q),b+R*Math.cos(q)],.010,bright,M,5);const u=.08+.10*rnd();s.bar([a,c+u*Math.sin(p+.05),b+u*Math.cos(p+.05)],[a+.012*(i%2?1:-1),c+(R-.012)*Math.sin(p+.05),b+(R-.012)*Math.cos(p+.05)],.012,bright,M,4);if(i%2)s.bar([a-.012,c+(R-.11)*Math.sin(p+.13),b+(R-.11)*Math.cos(p+.13)],[a-.012,c+(R-.012)*Math.sin(p+.13),b+(R-.012)*Math.cos(p+.13)],.010,iron,M,4)}
 }
 { // 金色の町を膝に載せる像
  const o=stands[1],h=stand(o,.86),a=(o[0]+o[1])/2,b=(o[2]+o[3])/2;s.box(a-.10,a+.10,h,h+.09,b-.38,b+.38,black,0,'u');const t=h+.09
  const wrap=(p,q,r)=>{s.bar(p,q,r,iron,M,8,r*.8);const n=9;for(let i=1;i<n;i++){const c=p.map((v,j)=>v+(q[j]-v)*i/n),e=c.map((v,j)=>v+(q[j]-p[j])*.012);s.bar(c,e,r*1.22,iron,M,8)}}
  for(const k of [-1,1]){wrap([a-.05,t,b+k*.33],[a-.02,t+.33,b+k*.17],.026);wrap([a-.02,t+.33,b+k*.17],[a+.02,t+.22,b+k*.06],.030);wrap([a,t+.60,b+k*.045],[a-.01,t+.575,b+k*.185],.028);wrap([a-.01,t+.575,b+k*.185],[a-.06,t+.26,b+k*.215],.021);for(let i=0;i<4;i++)s.bar([a-.06,t+.27,b+k*.215],[a-.10,t+.235,b+k*(.14+i*.022)],.006,iron,M,4)}
  wrap([a+.02,t+.22,b],[a,t+.60,b],.034);s.bar([a,t+.60,b],[a,t+.68,b],.018,iron,M,8)
  for(let i=0;i<18;i++){const p=i*TAU/18,q=(i+1)*TAU/18,f=u=>[a,t+.80+.115*Math.sin(u),b+.058*Math.cos(u)*(1-.18*Math.sin(u))];s.bar(f(p),f(q),.016,iron,M,6)}
  s.lathe([a-.06,t+.17,b],[[.02,0],[.12,.03],[.17,.075]],12,iron,M,{sa:.6,sb:1.25});for(let i=0;i<13;i++){const u=(i-6)/6,l=.07+.17*(1-Math.abs(u))+.03*rnd();s.box(a-.075+(i%2)*.03,a-.045+(i%2)*.03,t+.235,t+.235+l,b+u*.165-.011,b+u*.165+.012,[.42,.28,.085],M,'u')}
 }
 { // 塔を頭に載せた横顔
  const o=stands[2],h=stand(o,1.0),a=(o[0]+o[1])/2,b=(o[2]+o[3])/2;s.box(a-.09,a+.09,h,h+.20,b-.09,b+.09,black,0,'u');const t=h+.20
  const side=[[.02,0],[-.06,.05],[-.075,.10],[-.05,.13],[-.062,.17],[-.085,.20],[-.060,.225],[-.066,.25],[-.045,.27],[-.105,.315],[-.060,.36],[-.070,.40],[-.055,.44],[.07,.45],[.085,.34],[.045,.22],[.04,.08]]
  for(const k of [-.035,.035])s.face(side.map(([u,v])=>[a+k,t+v,b+u]),bright,M);side.forEach((p,i)=>{const q=side[(i+1)%side.length];s.face([[a-.035,t+p[1],b+p[0]],[a+.035,t+p[1],b+p[0]],[a+.035,t+q[1],b+q[0]],[a-.035,t+q[1],b+q[0]]],bright,M)})
  s.ball([a-.045,t+.34,b+.045],.026,iron,M,8,1.4);s.lathe([a,t+.445,b],[[.05,0],[.125,.02],[.12,.035]],14,iron,M)
  for(let i=0;i<19;i++){const u=(i%7-3)*.033,v=(Math.floor(i/7)-1)*.045,l=i===10?.60:i===9?.52:i===11?.45:i===3?.38:.06+.13*rnd();s.box(a+v-.013,a+v+.013,t+.47,t+.47+l,b+u-.012,b+u+.012,bright,M,'u')}
  for(const [u,l] of [[.105,.10],[.13,.14],[.155,.07]])s.box(a-.012,a+.012,t+.05,t+.05+l,b+u-.011,b+u+.011,bright,M);s.bar([a,t+.02,b],[a,t+.055,b+.15],.018,bright,M,6)
 }
 // 白い卓の三作。左から弦楽器、星、羽根と顔。
 const [a0,a1,b0,b1]=metalTable,h=y+.74;s.box(a0,a1,h-.035,h,b0,b1,[.70,.66,.60]);for(const a of [a0+.06,a1-.06])for(const b of [b0+.08,b1-.08])s.bar([a,y,b],[a,h-.035,b],.02,iron,M,5)
 const cube=(b,k=.24)=>{const a=23.18,q=k/2;for(const [i,j] of [[-1,-1],[-1,1],[1,-1],[1,1]])s.box(a+i*q-.018,a+i*q+.018,h,h+k,b+j*q-.018,b+j*q+.018,iron,M,'u');for(const u of [0,k-.03])s.box(a-q,a+q,h+u,h+u+.03,b-q,b+q,iron,M);s.box(a-q-.01,a+q+.01,h+k,h+k+.055,b-q-.01,b+q+.01,[.24,.098,.046],kind.table);s.box(a-q-.014,a-q-.008,h+k+.006,h+k+.05,b-q,b+q,plate,M)
  for(const d of [-1,1])for(let i=0;i<16;i++){const p=i*TAU/16,v=(i+1)*TAU/16,r=q*.86;s.bar([a+d*q,h+q+r*Math.sin(p),b+r*Math.cos(p)],[a+d*q,h+q+r*Math.sin(v),b+r*Math.cos(v)],.012,iron,M,4)}return [a,h+k+.055,b]}
 {const [a,t,b]=cube(17.70);for(let i=0;i<4;i++)s.bar([a,t+i*.016,b],[a,t+i*.016+.010,b],.11-.006*i,iron,M,20);const out=[[.0,.06],[.10,.065],[.155,.13],[.145,.22],[.09,.27],[.075,.32],[.115,.37],[.125,.44],[.09,.50],[.0,.52]];for(const d of [-.045,-.02,.02,.045])for(const k of [-1,1])s.chain(out.map(([u,v])=>[a+d,t+v,b+k*u*(1-Math.abs(d)*1.6)]),.0065,iron,M,5);for(const u of [-.012,-.004,.004,.012])s.bar([a-.05,t+.12,b+u],[a-.03,t+1.0,b+u*.7],.0028,bright,M,4);s.bar([a,t+.50,b],[a,t+1.02,b],.013,iron,M,6);for(let i=0;i<3;i++)for(const k of [-1,1])s.bar([a,t+.86+i*.055,b],[a,t+.87+i*.055,b+k*.055],.009,iron,M,6);for(let i=0;i<7;i++)s.ball([a-.045,t+.22+i*.045,b+(i%2?.018:-.018)],.012,bright,M,6)}
 {const [a,t,b]=cube(17.02,.20);for(let i=0;i<4;i++)s.bar([a,t+i*.014,b],[a,t+i*.014+.009,b],.085-.005*i,iron,M,18);const c=t+.24;s.bar([a,t+.05,b],[a,c,b],.012,iron,M,6);for(let i=0;i<5;i++){const p=i*TAU/5+.35,q=p+TAU/10,w=p-TAU/10,f=(r,u)=>[a+.012*(i%2?1:-1),c+r*Math.sin(u),b+r*Math.cos(u)];s.face([f(0,0),f(.075,w),f(.19,p),f(.075,q)],i%2?iron:bright,M)}for(let i=-3;i<=3;i++)s.bar([a-.03,c-.15+i*.010,b-.13],[a-.03,c+.15+i*.010,b+.13],.0055,bright,M,4)}
 {const [a,t,b]=cube(16.32);for(let i=0;i<5;i++)s.bar([a,t+i*.014,b],[a,t+i*.014+.009,b],.10-.004*i,iron,M,20);const u=t+.07;for(const k of [-1,1])for(let i=0;i<4;i++)s.face([[a-.01*i,u,b],[a-.02,u+.10+i*.03,b+k*(.055+.012*i)],[a-.03,u+.25-i*.02,b+k*(.12-i*.022)],[a-.01,u+.12,b+k*.022]],iron,M);s.face([[a-.03,u+.05,b-.012],[a-.03,u+.05,b+.012],[a-.035,u+.36,b+.055],[a-.035,u+.62,b+.050],[a-.035,u+.66,b],[a-.035,u+.62,b-.050],[a-.035,u+.36,b-.055]],bright,M);s.lathe([a-.045,u+.40,b],[[.018,0],[.044,.07],[.050,.14],[.034,.21]],12,iron,M,{sa:.6});s.bar([a-.075,u+.52,b],[a-.090,u+.47,b],.009,bright,M,5);for(const k of [-1,1])s.ball([a-.072,u+.535,b+k*.020],.008,[.02,.02,.02],0,6)
  for(let i=0;i<5;i++)for(const k of [-1,1])s.face([[a-.02,u+.58+i*.065,b],[a-.02,u+.66+i*.065,b+k*.075],[a-.03,u+.76+i*.062,b+k*(.105-.008*i)],[a-.02,u+.68+i*.065,b+k*.018]],i%2?iron:bright,M);for(const k of [-1,1])for(const e of [.10,.125])s.chain([[a,u+.42,b+k*.06],[a,u+.66,b+k*e],[a,u+.90,b+k*(e+.012)],[a,u+1.06,b+k*(e-.03)]],.009,iron,M,4)}
 s.face([[22.88,h+.01,16.86],[22.88,h+.01,16.56],[23.03,h+.13,16.56],[23.03,h+.13,16.86]],plate,M);s.box(22.88,23.05,h,h+.012,16.56,16.86,plate,M)
}
function craft(s){
 // 9月13日の卓。器、青い絵付け皿、木の台座の装身具、砂を敷いた木箱。
 const [a0,a1,b0,b1]=craftTable,y=upper,h=y+.76;s.box(a0,a1,h-.03,h,b0,b1,[.66,.60,.50],kind.table);for(const a of [a0+.06,a1-.06])for(const b of [b0+.08,b1-.08])s.bar([a,y,b],[a,h-.03,b],.02,iron,kind.metal,5)
 const wood=[.23,.080,.045],cup=(a,b,c,inn,z=h)=>s.lathe([a,z,b],[[.026,0],[.044,.022],[.048,.055],[.044,.068],[.040,.060],[.030,.018],[.001,.014]],14,c,0)
 for(const [a,b,w] of [[23.05,7.35,.62],[22.86,7.42,.66]])s.box(a-.055,a+.055,h,h+(a>23?.10:.05),b-w/2,b+w/2,wood,kind.table,'u')
 const tone=[[.33,.24,.13],[.60,.55,.45],[.10,.27,.47],[.42,.33,.20],[.055,.20,.38],[.52,.42,.24],[.52,.10,.045]]
 for(let i=0;i<4;i++){cup(23.05,7.12+i*.155,tone[i%7],0,h+.10);cup(22.86,7.16+i*.155,tone[(i+3)%7],0,h+.05)}
 for(const [a,b,r] of [[23.08,8.25,.10],[22.62,7.25,.115],[22.98,8.95,.12],[23.10,7.88,.085]]){s.lathe([a,h,b],[[r*.5,0],[r,.012],[r*.97,.017],[r*.5,.008],[.001,.007]],22,[.70,.70,.68]);for(let i=0;i<26;i++){const t=rnd()*TAU,q=r*.9*Math.sqrt(rnd());s.ball([a+q*Math.cos(t),h+.010+.006*q/r,b+q*Math.sin(t)],.0045,[.045,.14,.38],0,5,.4)}}
 for(const [a,b,w,d] of [[22.80,7.95,.22,.26],[22.58,7.75,.20,.24],[22.62,8.25,.28,.30],[22.50,7.05,.18,.20]]){s.box(a-w/2,a+w/2,h,h+.03,b-d/2,b+d/2,wood,kind.table,'u');s.face([[a-w*.43,h+.031,b-d*.43],[a+w*.43,h+.031,b-d*.43],[a+w*.43,h+.031,b+d*.43],[a-w*.43,h+.031,b+d*.43]],[.42,.33,.21]);for(let i=0;i<14;i++)s.ball([a+(rnd()-.5)*w*.7,h+.036,b+(rnd()-.5)*d*.7],.008+.008*rnd(),[[.62,.55,.44],[.40,.27,.10],[.55,.36,.26]][i%3],i%3===1?kind.metal:0,6,.45)}
 for(let i=0;i<9;i++){const a=22.52+(i%3)*.16,b=8.62+Math.floor(i/3)*.20+(i%3)*.05,k=.065+.045*((i*7)%3)/2;s.box(a-.042,a+.042,h,h+k,b-.042,b+.042,wood,kind.table,'u');s.lathe([a,h+k+.006,b],[[.013,0],[.017,.004],[.013,.008]],12,i%4?bright:brass,kind.metal)}
 // 掛けた服。レースの縁と黒い縞の前身頃。
 const rail=y+1.62;for(const b of [6.05,6.75])s.bar([23.75,y,b],[23.75,rail,b],.016,black,kind.metal,6);s.bar([23.75,rail,6.0],[23.75,rail,6.8],.016,black,kind.metal,6)
 for(let i=0;i<5;i++){const b=6.12+i*.145,a=23.75;s.chain([[a,rail+.02,b],[a,rail-.05,b],[a-.20,rail-.11,b]],.007,oak,0,5);s.bar([a,rail-.05,b],[a+.20,rail-.11,b],.009,oak,0,5);const c=[[.74,.72,.68],[.55,.48,.35],[.58,.50,.34],[.60,.56,.47],[.56,.60,.66]][i];s.block([a,rail-.72,b],[.44,.60,.05],0,c,0,.86);for(const k of [-1,1])s.block([a+k*.20,rail-.45,b],[.10,.32,.05],0,i===0?black:c,0,.8);if(i<3)s.block([a,rail-.72,b-.028],[.030,.60,.008],0,black)}
}
function workshop(s){
 // 工房の卓、椅子、糸玉と刺し子の見本、卵の箱。読める木札は「ルーマニア」のみなので版面は起こさない。
 const y=upper,h=y+.74
 workTables.forEach(([a0,a1,b0,b1],i)=>{
  s.box(a0,a1,h-.03,h,b0,b1,oak,kind.table);for(const a of [a0+.05,a1-.05])for(const b of [b0+.06,b1-.06])s.bar([a,y,b],[a,h-.03,b],.022,black,kind.metal,4)
  const flat=(a,b,w,d,r,c=[1,1,1])=>s.face([[a-w/2,h+.004,b-d/2],[a+w/2,h+.004,b-d/2],[a+w/2,h+.004,b+d/2],[a-w/2,h+.004,b+d/2]],c,r?kind.print:0,r&&[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])
  if(!i){
   flat(a0+.42,b0+.28,.30,.30,rect.stitch);flat(a0+.86,b0+.42,.26,.36,rect.stitch);flat(a0+1.30,b0+.22,.34,.26,0,[.045,.20,.055])
   s.lathe([a1-.26,h,b1-.24],[[.09,0],[.13,.05],[.135,.075]],18,[.30,.15,.055],kind.table);[[.62,.02,.025],[.03,.13,.045],[.02,.022,.025],[.035,.045,.24],[.62,.40,.05]].forEach((c,j)=>s.ball([a1-.26+.062*Math.cos(j*1.26),h+.085+(j===4?.045:0),b1-.24+.062*Math.sin(j*1.26)],.050,c,0,12))
   s.box(a0+.10,a0+.42,h,h+.07,b1-.30,b1-.06,black,0,'u');for(let j=0;j<5;j++)s.ball([a0+.17+(j%3)*.09,h+.075,b1-.24+Math.floor(j/3)*.10],.045,j%2?[.05,.06,.075]:[.72,.62,.48],0,10,1.2)
  }else{
   flat(a0+.36,b0+.34,.42,.30,0,[.035,.032,.034]);for(let j=0;j<6;j++)flat(a0+.24+(j%3)*.12,b0+.26+Math.floor(j/3)*.15,.10,.12,0,j===1?[.20,.03,.03]:[.025,.085,.045]);flat(a0+1.05,b0+.32,.50,.38,rect.bag)
   s.box(a0+1.10,a0+1.44,h,h+.10,b1-.28,b1-.06,[.32,.19,.085],0,'u');flat(a0+.70,b1-.18,.36,.10,0,[.52,.34,.18])
  }
  for(const [a,b,t] of i?[[a0+.4,b1+.30,-1],[a0+1.2,b1+.30,-1]]:[[a0+.45,b1+.30,-1],[a0+1.35,b1+.30,-1]]){s.block([a,y+.42,b],[.42,.05,.42],0,[.30,.30,.30]);s.block([a,y+.66,b-t*.20],[.42,.17,.03],0,[.62,.50,.36],kind.table);for(const u of [-1,1])for(const v of [-1,1])s.bar([a+u*.21,y,b+v*.21],[a+u*.17,y+(v===-t?.80:.43),b+v*.18],.014,[.62,.50,.36],0,5)}
 })
}
function salts(s,g){
 // 岩塩の像と黒い台。女神像、複葉でない一枚翼の初期飛行機、教会、うずくまる像、渦巻の円盤、結び目。
 const y=upper,S=kind.salt,H=[.92,1.02,.86,1.0,.98,1.04]
 const tops=saltStands.map(([a0,a1,b0,b1],i)=>{const a=(a0+a1)/2,b=(b0+b1)/2,h=H[i];s.box(a-.19,a+.19,y,y+.022,b-.19,b+.19,black,kind.gloss,'u');s.box(a-.10,a+.10,y+.022,y+h-.03,b-.10,b+.10,[.020,.018,.019],kind.gloss);s.box(a-.17,a+.17,y+h-.03,y+h,b-.17,b+.17,black,kind.gloss);s.box(a-.055,a+.055,y+h*.62,y+h*.62+.12,b-.104,b-.100,[.50,.50,.48]);return [a,y+h,b]})
 {const [a,h,b]=tops[0];s.lathe([a,h,b],[[.055,0],[.075,.06],[.082,.10],[.045,.17],[.038,.20],[.066,.26],[.070,.29],[.026,.32],[.030,.345],[.001,.37]],16,[.20,.15,.13],S);for(const k of [-1,1])s.bar([a,h+.285,b+k*.055],[a,h+.30,b+k*.115],.022,[.20,.15,.13],S,7,.012)}
 {const [a,h,b]=tops[1],c=[.62,.50,.37],w=h+.23;s.face([[a-.09,w,b-.30],[a+.07,w+.02,b-.30],[a+.09,w+.035,b],[a+.07,w+.02,b+.30],[a-.09,w,b+.30],[a-.11,w+.02,b]],c,S);for(const k of [-1,1]){s.bar([a-.08,w,b+k*.26],[a-.02,h+.07,b+k*.05],.0035,c,0,4);s.bar([a+.06,w+.02,b+k*.26],[a+.02,h+.07,b+k*.05],.0035,c,0,4);s.bar([a-.10,h+.055,b+k*.07],[a-.10,h+.056,b+k*.085],.042,c,S,14)}s.bar([a-.17,h+.10,b],[a+.20,h+.10,b],.013,c,S,7);s.bar([a-.05,h+.10,b],[a-.03,w,b],.007,c,0,5);s.face([[a+.15,h+.10,b-.09],[a+.24,h+.11,b-.09],[a+.24,h+.11,b+.09],[a+.15,h+.10,b+.09]],c,S);for(const k of [0,1.57,3.14,4.71])s.bar([a-.165,h+.10,b],[a-.165,h+.10+.055*Math.sin(k),b+.055*Math.cos(k)],.005,c,0,4)}
 {const [a,h,b]=tops[2];s.block([a,h,b],[.30,.022,.22],0,salt,S);s.box(a-.10,a+.13,h+.02,h+.15,b-.065,b+.065,salt,S,'u');for(const k of [-1,1])s.face([[a-.10,h+.15,b+k*.075],[a+.13,h+.15,b+k*.075],[a+.13,h+.21,b],[a-.10,h+.21,b]],salt,S);s.box(a-.14,a-.05,h+.02,h+.28,b-.05,b+.05,salt,S,'u');s.lathe([a-.095,h+.28,b],[[.062,0],[.056,.015],[.040,.02],[.040,.09],[.052,.095],[.046,.125],[.018,.155],[.012,.18],[.001,.19]],12,salt,S);s.bar([a-.095,h+.46,b],[a-.095,h+.545,b],.0045,[.62,.52,.34],kind.metal,4);s.bar([a-.095,h+.515,b-.026],[a-.095,h+.515,b+.026],.0045,[.62,.52,.34],kind.metal,4);for(const k of [-1,1])for(let i=0;i<4;i++)s.box(a-.055+i*.05,a-.030+i*.05,h+.05,h+.115,b+k*.0655-.001,b+k*.0655+.001,[.14,.095,.065])
  for(let i=0;i<16;i++)s.block([a+(rnd()-.5)*.30,h,b+(rnd()-.5)*.21],[.03,.03+.03*rnd(),.03],rnd()*3,salt,S,.5)}
 {const [a,h,b]=tops[3],c=[.40,.29,.20];s.bar([a+.08,h+.03,b-.02],[a-.10,h+.04,b-.03],.036,c,S,8);s.bar([a+.08,h+.03,b+.05],[a-.10,h+.04,b+.05],.036,c,S,8);s.bar([a+.09,h+.06,b+.01],[a-.02,h+.15,b+.01],.055,c,S,9,.050);s.bar([a+.02,h+.10,b+.01],[a-.05,h+.33,b+.01],.060,c,S,10,.064);s.ball([a-.085,h+.375,b+.01],.052,c,S,10,1.1);for(const k of [-1,1])s.chain([[a-.05,h+.31,b+.01+k*.065],[a-.13,h+.20,b+.01+k*.055],[a-.10,h+.34,b+.01+k*.040]],.021,c,S,7)}
 {const [a,h,b]=tops[4],c=[.44,.34,.20],m=h+.19;s.box(a-.03,a+.03,h,h+.02,b-.06,b+.06,c,S);s.bar([a-.028,m,b],[a+.028,m,b],.165,c,S,28);const spiral=(u,v,r,d)=>{for(const f of [-1,1])for(let i=0;i<20;i++){const q=j=>[a+f*.032,m+v+r*(1-j/22)*Math.sin(d*j*.62),b+u+r*(1-j/22)*Math.cos(d*j*.62)];s.bar(q(i),q(i+1),.0065,[.20,.145,.080],S,4)}};for(let i=0;i<5;i++)spiral(.095*Math.cos(i*TAU/5),.095*Math.sin(i*TAU/5),.052,i%2?1:-1);spiral(0,0,.034,1)}
 {const [a,h,b]=tops[5],c=[.62,.48,.31];for(const [d,q] of [[[1,0,0],[0,.045,0]],[[1,0,0],[0,-.045,0]],[[0,1,0],[0,0,.045]],[[0,1,0],[0,0,-.045]],[[0,0,1],[.045,0,0]],[[0,0,1],[-.045,0,0]]]){const p=k=>[a+d[0]*k+q[0],h+.16+(d[1]*k+q[1]),b+d[2]*k+q[2]];s.bar(p(-.14),p(.14),.034,c,S,4)}}
}
function belts(s){
 // 青い帯の仕切り。7月と10月の並びに合わせ、展示の手前だけを区切る。
 const y=upper,post=(a,b)=>{s.lathe([a,y,b],[[.16,0],[.15,.018],[.032,.03],[.030,.92],[.036,.93],[.036,.97],[.001,.972]],14,[.50,.50,.50],kind.metal)}
 const line=[[22.15,18.0],[22.1,15.7],[22.1,14.1],[22.1,12.4],[22.1,10.55]]
 line.forEach(p=>post(...p));for(let i=1;i<line.length;i++)s.wall(line[i-1],line[i],y+.88,y+.93,[.015,.13,.36])
 s.wall([22.1,10.55],[23.5,10.35],y+.88,y+.93,[.015,.13,.36])
}
function restaurant(s,g){
 // 食堂「春 HARU」。大窓、客席、L字の調理台、奥の厨房。
 const y=base,W=windowWall,wood=[.36,.205,.110]
 // 大窓。外の既設枠と同じ割付を室内側に返す。
 const cols=[7.89,9.09,10.21,11.32,12.45,13.57,14.72],rows=[.07,2.17,3.99,5.85]
 for(let i=1;i<cols.length;i++)for(let j=1;j<rows.length;j++)s.face([[W+.02,rows[j-1],cols[i-1]],[W+.02,rows[j-1],cols[i]],[W+.02,rows[j],cols[i]],[W+.02,rows[j],cols[i-1]]],[1,1,1],kind.window)
 cols.forEach((b,i)=>s.box(W-.13,W+.03,0,6.05,b-(i%6?.037:.08),b+(i%6?.037:.08),[.030,.032,.038],kind.metal,'ue'));rows.forEach((h,j)=>s.box(W-.12,W+.03,h-(j%3?.039:.07),h+(j%3?.039:.07),7.81,14.79,[.030,.032,.038],kind.metal,'e'))
 // 樹林を印刷した幕と巻いた黒い暗幕
 const veil=(b0,b1,top,n)=>{for(let i=0;i<n;i++){const u=b0+(b1-b0)*i/n,w=b0+(b1-b0)*(i+1)/n,o=x=>W-.24-.045*Math.sin((x-b0)*17);s.face([[o(u),.06,u],[o(w),.06,w],[o(w),top,w],[o(u),top,u]],[1,1,1],kind.forest,[[u,0],[w,0],[w,top],[u,top]])}}
 veil(14.25,16.6,6.15,36);veil(7.75,8.3,6.15,10)
 // 調理台
 for(const [a0,a1,b0,b1] of counter){s.box(a0+.05,a1-.05,y,y+1.0,b0+.05,b1-.02,wood,kind.panel,'u');s.box(a0,a1,y+1.0,y+1.05,b0,b1,[.33,.185,.10],kind.table)}
 for(let i=0;i<8;i++){const b=8.65+i*.78,a=24.62;s.box(a-.19,a+.19,y+.62,y+.67,b-.19,b+.19,oak,kind.table);s.box(a-.18,a+.18,y+.67,y+.70,b-.18,b+.18,[.44,.035,.030]);s.block([a+.18,y+.70,b],[.03,.34,.34],0,oak,kind.table,.82);for(const u of [-1,1])for(const v of [-1,1])s.bar([a+u*.19,y,b+v*.19],[a+u*.15,y+.62,b+v*.15],.017,oak,0,5);if(i<7){s.box(23.93,24.09,y+1.052,y+1.058,b-.13,b+.13,[.70,.70,.69]);s.bar([23.85,y+1.058,b-.06],[24.08,y+1.058,b-.06],.004,steel,kind.metal,4)}}
 // 厨房。奥は淡いタイル、調理台、上部の収納。
 const tile=[.52,.49,.42];s.wall([20.65,8.6],[20.65,15.4],0,2.78,tile);s.wall([20.6,15.4],[23.6,15.4],0,2.78,tile);for(let i=1;i<5;i++)s.box(20.6,23.6,i*.58-.003,i*.58+.003,15.392,15.396,[.34,.32,.28]);for(let i=1;i<6;i++)s.box(20.6+i*.55-.003,20.6+i*.55+.003,0,2.78,15.392,15.396,[.34,.32,.28]);s.wall([23.6,15.4],[23.6,rearWall],0,2.78,clad,kind.panel)
 s.box(20.7,21.35,y,y+.88,9.0,15.0,[.40,.41,.42],kind.metal,'u');s.box(20.68,21.05,1.62,2.30,10.8,15.2,[.62,.64,.66],kind.gloss);s.box(20.8,21.3,y+.88,y+1.34,13.2,14.0,[.15,.15,.155],kind.gloss,'u');s.box(20.75,21.2,y+.88,y+1.30,9.3,9.9,[.02,.02,.022],kind.gloss,'u')
 for(let i=0;i<6;i++)s.lathe([21.75+i*.22,y+1.05,8.22+(i%2)*.10],[[.030,0],[.032,.10],[.030,.105]],10,[[.60,.45,.05],[.05,.32,.45],[.55,.05,.04]][i%3])
 // 上階の床下の化粧梁と、手前に掛かる二枚の画面
 s.box(23.45,23.62,2.02,2.78,8.0,15.4,clad,kind.panel);for(let i=0;i<9;i++)s.bar([23.625,2.52,8.7+i*.8],[23.63,2.52,8.7+i*.8],.085,[.05,.045,.04],kind.metal,14)
 s.box(20.60,20.66,1.42,2.36,6.45,8.55,black,kind.gloss,'s');s.picture([20.668,6.48],[20.668,7.86],1.45,2.32,rect.menu,kind.display,[1.2,1.2,1.2]);s.picture([20.668,7.90],[20.668,8.52],1.45,2.32,rect.plates,kind.display)
 for(const a of [21.4,22.5,24.05])for(let i=0;i<5;i++){const b=a>24?8.6+i*1.55:7.2+i*1.75;s.bar([a,2.775,b],[a,2.768,b],.075,[2.2,2.0,1.6],kind.glow,14)}
 // 客席。丸い天板、赤い座布団、くり抜きのある木の背。
 diningTables.forEach(([a,b],i)=>{
  s.bar([a,y+.70,b],[a,y+.735,b],.37,[.58,.41,.23],kind.table,26);s.lathe([a,y,b],[[.20,0],[.19,.03],[.045,.06],[.040,.66],[.12,.70]],12,oak,kind.table);s.box(a-.05,a+.05,y+.735,y+.90,b-.004,b+.004,[.72,.71,.68])
  for(const k of [-1,1]){const c=b+k*.60;if(i===0&&k<0||i===5&&k>0)continue;s.box(a-.20,a+.20,y+.42,y+.46,c-.19,c+.19,oak,kind.table);s.box(a-.18,a+.18,y+.46,y+.50,c-.17,c+.17,[.46,.040,.032]);for(let j=0;j<5;j++)s.box(a-.16+j*.072,a-.13+j*.072,y+.5005,y+.502,c-.15,c+.15,[.74,.66,.58]);for(const u of [-1,1])for(const v of [-1,1])s.bar([a+u*.20,y,c+v*.20],[a+u*.14,y+.42,c+v*.14],.018,oak,0,5)
   const q=[[-.13,.46],[-.17,.72],[-.10,.90],[-.04,.88],[0,.93],[.04,.88],[.10,.90],[.17,.72],[.13,.46]],d=c+k*.19;for(const e of [-.012,.012])s.face(q.map(([u,h])=>[a+u,y+h,d+e+k*(h-.46)*.12]),oak,kind.table);s.bar([a,y+.70,d+k*.03-.016],[a,y+.70,d+k*.03+.016],.030,[.12,.07,.035],0,12)}
 })
 // 編み目の衝立と奥の扉、誘導灯
 for(let i=0;i<3;i++)s.block([28.2-i*.02,y,7.05-i*.42],[.03,1.55,.42],i%2?.22:-.22,[.050,.040,.034],kind.panel)
 s.box(25.6,26.5,y,2.08,rearWall-.03,rearWall,[.055,.050,.052],0,'uf');s.box(25.7,26.05,2.24,2.42,rearWall-.05,rearWall,[.8,.8,.8],0,'f');s.picture([25.71,rearWall-.054],[26.04,rearWall-.054],2.25,2.41,rect.leave,kind.display,[1.1,1.1,1.1])
 s.box(27.0,28.6,3.5,5.3,rearWall-.06,rearWall,black,kind.gloss,'f')
}
function shop(s){
 // 売店。背の仕切りに HARU の板、両脇に木の棚。
 const y=base,A=20.6,[a0,a1,b0,b1]=shopTable
 s.box(A,A+.03,1.72,2.38,3.95,5.15,black,kind.gloss,'s');s.picture([A+.034,3.95],[A+.034,5.15],1.72,2.38,rect.haru,kind.display,[.95,.95,.95])
 const shelf=(l,r,n)=>{s.box(A+.01,A+.03,y,2.25,l,r,oak,kind.table);for(const b of [l,(l+r)/2,r])s.box(A+.03,A+.36,y,2.25,b-.014,b+.014,oak,kind.table,'u');for(let i=0;i<=n;i++)s.box(A+.03,A+.36,y+.08+i*(2.13/n),y+.105+i*(2.13/n),l,r,oak,kind.table)
  for(let i=1;i<n;i++){const h=y+.105+i*(2.13/n),m=Math.floor((r-l)/.105);for(let j=0;j<m;j++){const b=l+.07+j*(r-l-.1)/m,q=(i*3+Math.floor(j/4))%4;if((j+i)%7===6)continue;goods(s,A+.20,h,b,q)}}}
 shelf(2.35,3.75,6);shelf(5.35,5.95,6)
 // 白木の無限柱形の置物、赤い卵の籠、絵柄の箱
 s.box(a0,a1,y+.80,y+.84,b0,b1,oak,kind.table);s.box(a0+.05,a1-.05,y,y+.80,b0+.05,b1-.05,[.53,.36,.20],kind.table,'u')
 const h=y+.84,pale=[.70,.56,.39];for(const [a,b] of [[21.50,2.95],[21.50,3.12]])s.lathe([a,h,b],Array.from({length:13},(_,i)=>[i%2?.034:.019,i*.036]),4,pale,0)
 {const a=21.52,b=3.45;for(const k of [-.10,.10])s.box(a-.03,a+.03,h,h+.24,b+k-.028,b+k+.028,pale,kind.table,'u');s.box(a-.035,a+.035,h+.24,h+.30,b-.15,b+.15,pale,kind.table)}
 for(let i=0;i<11;i++)goods(s,21.80,h,3.05+i*.12,i%4);for(let i=0;i<7;i++)goods(s,21.95,h,3.75+i*.105,(i+1)%4)
 for(let i=0;i<2;i++){const b=2.92+i*.20;s.box(21.86,22.0,h,h+.10,b-.07,b+.07,[.045,.12,.27],0,'u');s.picture([22.004,b-.07],[22.004,b+.07],h,h+.10,rect.jar)}
 {const a=21.72,b=5.10;s.lathe([a,h,b],[[.13,0],[.19,.07],[.20,.10]],20,[.56,.42,.24],kind.table);for(let i=0;i<30;i++){const q=.16*Math.sqrt((i+.5)/30),t=i*2.4;s.ball([a+q*Math.cos(t),h+.13+.055*(1-q/.16)+(i%3)*.012,b+q*Math.sin(t)],.031,[.58,.018,.020],kind.gloss,9,1.25,{turn:t})}s.chain(Array.from({length:9},(_,i)=>[a,h+.10+.20*Math.sin(i*Math.PI/8),b+.20*Math.cos(i*Math.PI/8)]),.010,[.56,.42,.24],0,5)}
 // 織りの服を着せた胴と従業員用の扉
 s.lathe([A+.36,y,6.12],[[.17,.35],[.14,.95],[.125,1.12],[.16,1.38],[.13,1.52],[.04,1.56]],16,[.34,.045,.050],0,{sa:.7});for(let i=0;i<7;i++)s.lathe([A+.36,y,6.12],[[.171-.004*i,.42+i*.09],[.1705-.004*i,.45+i*.09]],16,[.72,.62,.45],0,{sa:.71})
}
function goods(s,a,h,b,q){
 // 0 木彫りの塩胡椒入れ（赤い鶏冠・茸）、1 黄土の蜜蝋、2 絵柄の缶、3 白木の人形
 if(q===0){s.lathe([a,h,b],[[.026,0],[.032,.03],[.024,.056],[.026,.075],[.001,.094]],10,[.68,.54,.37]);s.ball([a,h+.094,b],.012,[.55,.025,.022],0,7)}
 else if(q===1){s.lathe([a,h,b],[[.022,0],[.034,.034],[.030,.042],[.001,.040]],10,[.40,.24,.028]);s.lathe([a,h+.04,b],[[.016,0],[.018,.026],[.001,.044]],8,[.43,.26,.032])}
 else if(q===2){s.bar([a,h,b],[a,h+.055,b],.036,[.52,.36,.10],kind.metal,14);s.bar([a,h+.055,b],[a,h+.058,b],.030,[.12,.10,.10],0,14)}
 else{s.lathe([a,h,b],[[.024,0],[.027,.045],[.017,.052],[.024,.072],[.001,.094]],10,[.72,.60,.44]);s.lathe([a,h+.070,b],[[.030,0],[.022,.014],[.001,.020]],10,[.50,.028,.022])}
}
