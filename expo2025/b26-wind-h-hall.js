// 好きやねん大阪 WEST SIDE の共用客席。卓と椅子、給水と分別の台、壁沿いの席、提灯。
import {F,roof,rows,unit,columns,islands,benches,belts} from './b26-wind-h-plan.js'
import {water,beer} from './b26-wind-h-print.js'
const PI=Math.PI,oak=0xd3ac74,iron=0x1f1f21,brown=0x4a3f39
// 焦げ茶の樹脂の椅子。背は細い縁と、上に切り欠きのある中央の板でできている。原点は座面の中心、背は +q 側。
function chair(q){
 const {box,face,rod,K,mobile}=q,k=brown,s=K.plastic
 const seat=[[-.215,-.2],[.215,-.2],[.2,.2],[-.2,.2]],y=F+.455
 face(...seat.map(([a,v])=>[a,y,v]),k,s);if(!mobile)face(...seat.map(([a,v])=>[a,y-.028,v]),k,s)
 for(let i=0;i<4;i++){const a=seat[i],b=seat[(i+1)%4];face([a[0],y-.03,a[1]],[b[0],y-.03,b[1]],[b[0],y,b[1]],[a[0],y,a[1]],k,s)}
 for(const u of [-1,1]){
  rod([u*.195,y-.02,-.175],[u*.215,F,-.215],.017,k,s,4,.012)
  rod([u*.185,y-.02,.18],[u*.205,F,.255],.017,k,s,4,.012)
  rod([u*.19,y-.02,.185],[u*.212,F+.80,.285],.017,k,s,4,.014)
 }
 // 上の横木は中央がわずかに後ろへ反る。
 const top=[[-.212,.285],[0,.312],[.212,.285]]
 for(let i=1;i<3;i++)rod([top[i-1][0],F+.80,top[i-1][1]],[top[i][0],F+.80,top[i][1]],.018,k,s,4)
 // 中央の板。上端の片側に切り欠き。
 const P=(a,h)=>[a,F+h,.19+.105*(h-.45)/.35],plate=(a,b,c,d,h,t)=>{face(P(a,h),P(b,h),P(d,t),P(c,t),k,s)}
 plate(-.15,.15,-.105,.105,.455,.62);plate(-.105,.105,-.1,.1,.62,.68);plate(-.1,-.02,-.1,-.03,.68,.755);plate(.045,.1,.05,.1,.68,.79)
}
// 編み椅子。丸い背と黒い鉄の脚。
function woven(q){
 const {face,rod,K,mobile}=q,n=mobile?6:12,k=0xb9a78c,pt=(i,y,r)=>{const t=-.35+(PI+.7)*i/n;return [r*Math.cos(t)*1.02,y,r*Math.sin(t)*.95]},y=F+.45
 for(let i=0;i<n;i++)face(pt(i,y-.03,.235),pt(i+1,y-.03,.235),pt(i+1,y+.27+.05*Math.sin(PI*(i+1)/n),.275),pt(i,y+.27+.05*Math.sin(PI*i/n),.275),k,K.weave)
 for(let i=0;i<n;i++)rod(pt(i,y+.27+.05*Math.sin(PI*i/n),.275),pt(i+1,y+.27+.05*Math.sin(PI*(i+1)/n),.275),.012,0x8f7f68,K.cloth,4)
 const c=mobile?8:12;for(let i=0;i<c;i++){const a=2*PI*i/c,b=2*PI*(i+1)/c;face([0,y,0],[.235*Math.cos(a),y,.225*Math.sin(a)],[.235*Math.cos(b),y,.225*Math.sin(b)],null,0x6a5d4e,K.cloth);face([.235*Math.cos(a),y-.05,.225*Math.sin(a)],[.235*Math.cos(b),y-.05,.225*Math.sin(b)],[.235*Math.cos(b),y,.225*Math.sin(b)],[.235*Math.cos(a),y,.225*Math.sin(a)],0x5a4f43,K.cloth)}
 for(const u of [-1,1])for(const v of [-1,1])rod([u*.16,y-.04,v*.15],[u*.21,F,v*.2],.011,iron,K.metal,4)
}
// 0.72m角の卓。明るい木目の天板、黒い角の柱と板の脚。
function table(q){
 const {box,face,K}=q,h=unit/2-.004,y=F+.715,b=.028
 face([-h,y,-h],[h,y,-h],[h,y,h],[-h,y,h],oak,K.wood,[[0,0],[0,.71],[.71,.71],[.71,0]])
 for(const [a,c,d,e] of [[-h,-h,h,-h],[h,-h,h,h],[h,h,-h,h],[-h,h,-h,-h]])face([a,y-b,c],[d,y-b,e],[d,y,e],[a,y,c],0xc79d64,K.wood,[[0,0],[0,.7],[b,.7],[b,0]])
 face([-h,y-b,-h],[h,y-b,-h],[h,y-b,h],[-h,y-b,h],0x5d4a33,K.paint)
 box(-.035,.035,F+.02,y-b,-.035,.035,iron,K.metal,'tb');box(-.21,.21,F,F+.018,-.21,.21,iron,K.metal)
 box(-.18,.18,y-b-.02,y-b,-.03,.03,iron,K.metal,'t')
}
export function seating(q){
 const {rand,blob,repeat}=q,tables=[],chairs=[]
 for(const {q:v,sets} of rows)for(const [a,n] of sets){
  for(let i=0;i<n;i++){
   const c=a+unit*(i+.5);tables.push([c,v,0,0])
   for(const s of [-1,1])chairs.push([c+(rand()-.5)*.03,v+s*(unit/2+.09+rand()*.015),(s>0?0:PI)+(rand()-.5)*.05,0])
  }
  blob(a+.05,a+n*unit-.05,v-.6,v+.6,.22,.24)
 }
 repeat('卓',()=>table(q),tables);repeat('椅子',()=>chair(q),chairs)
 const w=[]
 for(const b of benches)for(let i=0;i<b.n;i++)w.push([b.l+(b.r-b.l)*(i+.5)/b.n,b.q0-.13,PI+(rand()-.5)*.12,0])
 repeat('編み椅子',()=>woven(q),w)
 q.counts={tables:tables.length,seats:chairs.length,woven:w.length}
}
export function fittings(q){
 const {box,timber,flat,wall,face,rod,lathe,print,board,stamp,blob,at,K,mobile}=q
 // 壁沿いの長い台。木の天板と黒い脚。
 for(const b of benches){
  timber(b.l,b.r,F+.695,F+.735,b.q0,b.q1-.005,0xcfa66d);const n=Math.round((b.r-b.l)/1.7)
  for(let i=0;i<=n;i++){const a=b.l+.05+(b.r-b.l-.1)*i/n;box(a-.02,a+.02,F,F+.695,b.q0+.08,b.q0+.12,iron,K.metal,'t');box(a-.02,a+.02,F+.655,F+.695,b.q0+.12,b.q1-.01,iron,K.metal,'t')}
 }
 // 給水と分別の台。
 const post=print(100,250,water)
 for(const o of islands){
  const {l,r,q0,q1,cool,post:[pa,pq]}=o,h=.9,n=6
  // 分別の投入口は窓側。口の中は暗く、下は戸。
  timber(l,r,h-.03,h,q0-.01,q1+.01,0xd2aa70);box(l,r,F,h-.03,q0+.02,q1,oak,K.wood,'nt')
  const start=cool>0?l+.06:r-.06-n*.36
  wall(l,q0,start,q0,F+.07,h-.03,oak,K.wood);wall(start+n*.36,q0,r,q0,F+.07,h-.03,oak,K.wood)
  for(let i=0;i<n;i++){
   const a=start+i*.36,b=a+.36
   for(const [y0,y1] of [[F+.07,.55],[.74,h-.03]])wall(a+.004,q0,b-.004,q0,y0,y1,oak,K.wood)
   wall(a,q0+.05,b,q0+.05,.55,.74,0x17171a,K.paint);flat(a,b,q0,q0+.05,.55,0x8a6b40,K.wood);flat(a,b,q0,q0+.05,.74,0x6a5230,K.wood)
   box(a-.006,a+.006,F+.07,h-.03,q0-.002,q0+.05,0xa67f4b,K.wood,'f')
   box(a+.12,a+.24,.41,.53,q0-.006,q0,0xf1efe9,K.paint,'f')
  }
  box(start+n*.36-.006,start+n*.36+.006,F+.07,h-.03,q0-.002,q0+.05,0xa67f4b,K.wood,'f')
  for(const a of [l,r])wall(a,q0+.02,a,q0,F+.07,h-.03,oak,K.wood)
  box(l+.03,r-.03,F,F+.07,q0+.05,q0+.06,0x3a3027,K.paint,'fb')
  // 木を貼った柱と、給水所・手洗い所の札。
  box(pa-.13,pa+.13,h,roof(pq),pq-.13,pq+.13,oak,K.wood,'tb')
  for(const [x0,x1] of [[[pa-.12,pq-.133],[pa+.12,pq-.133]],[[pa-.133,pq+.12],[pa-.133,pq-.12]],[[pa+.133,pq-.12],[pa+.133,pq+.12]]])board(x0,x1,1.74,2.34,post)
  // 青い正面の給水機2台。正面は cool の側。
  for(const v of [q0+.34,q1-.32]){
   const e=cool>0?r-.42:l+.42,f=e+cool*.2
   box(e-.2,e+.2,h,h+.56,v-.16,v+.16,0x35658c,K.plastic);const g=f+cool*.004
   const face0=(v0,v1,y0,y1,k,s,d=0)=>wall(g+cool*d,v0,g+cool*d,v1,y0,y1,k,s)
   face0(v-.15,v+.15,h+.02,h+.54,0x2a84b8,K.plastic);face0(v-.075,v+.075,h+.03,h+.53,0xb9d5e2,K.steel,.003)
   face0(v-.07,v+.07,h+.12,h+.34,0x20282e,K.paint,.006)
   box(Math.min(g,g+cool*.1),Math.max(g,g+cool*.1),h+.06,h+.085,v-.075,v+.075,0x9fa4a6,K.steel)
   rod([g+cool*.05,h+.34,v],[g+cool*.05,h+.29,v],.012,0xd3d6d7,K.metal,5)
   lathe(e-cool*.05,v+(v<(q0+q1)/2?.27:-.27),[[h,.04],[h+.24,.045],[h+.24,.0001]],0xeceae2,8,K.plastic)
  }
  // 盆を重ねる場所。
  const m=start+n*.18;for(let i=0;i<5;i++)box(m-.62,m-.2,h+i*.016,h+.013+i*.016,(q0+q1)/2+.05,(q0+q1)/2+.37,i%2?0x3a2c25:0x4a3a31,K.plastic)
  blob(l,r,q0,q1,.12,.3)
 }
 for(const [a,v] of columns)blob(a-.125,a+.125,v-.125,v+.125,.08,.3)
 // 赤い帯の仕切り。
 for(const {posts,q:v} of belts){
  for(const a of posts){lathe(a,v,[[F,.165],[F+.02,.165],[F+.035,.05],[F+.035,.03],[F+.9,.03],[F+.9,.036],[F+.97,.036],[F+.985,.0001]],0x1d1d1f,mobile?8:14,K.metal);blob(a-.16,a+.16,v-.16,v+.16,.06,.24)}
  for(let i=1;i<posts.length;i++)wall(posts[i-1]+.03,v,posts[i]-.03,v,F+.905,F+.955,0xc6202a,K.cloth)
 }
}
// 提灯。橙の無地と、少し小さい黄の「一番搾り」が交互に4列。右半分と万福の前は写真から求めた位置、残りは同じ間隔で続ける。
const strings=[
 [[.85,5.9],[20.9,15.3,9.7,4.2,-1.8,-6.35,-11.3,-15.75,-20.4]],
 [[3.4,8.4],[21.8,17.9,14,10.2,6.25,2.5,-1.6,-6.2,-9.6,-13.9,-17.7,-21.5]]
]
export function lanterns(q){
 const {lathe,stamp,rod,print,repeat,K,mobile}=q,big=[],small=[]
 for(const [lines,list] of strings)for(const v of lines)list.forEach((a,j)=>(j&1?small:big).push([a,v,0,2.83]))
 const p=print(240,110,beer),n=mobile?9:16
 const body=(r,h,k,s)=>{const o=[];for(let i=0;i<=8;i++){const t=PI*(.13+.74*i/8);o.push([-h*Math.cos(t),r*Math.sin(t)])}
  if(s)for(let i=0;i<n;i++)for(let j=1;j<o.length;j++){const P=(i,j)=>{const t=2*PI*i/n;return [o[j][1]*Math.cos(t),o[j][0],o[j][1]*Math.sin(t)]},V=j=>(o[j][0]-o[0][0])/(o[8][0]-o[0][0]);stamp([P(i,j-1),P(i+1,j-1),P(i+1,j),P(i,j)],[[1-i/n,V(j-1)],[1-(i+1)/n,V(j-1)],[1-(i+1)/n,V(j)],[1-i/n,V(j)]],p,K.lit)}
  else lathe(0,0,o,k,n,K.paper)
  const [y0,r0]=o[0],[y1,r1]=o[8];lathe(0,0,[[y0-.03,.0001],[y0-.03,r0*1.02],[y0+.004,r0*1.02]],iron,n,K.paint);lathe(0,0,[[y1-.004,r1*1.02],[y1+.03,r1*1.02],[y1+.03,.0001]],iron,n,K.paint)
  rod([0,y1+.03,0],[0,1.02,0],.004,iron,K.metal,3)}
 repeat('橙の提灯',()=>body(.155,.185,0xf08a2a,0),big);repeat('黄の提灯',()=>body(.125,.15,0,1),small)
 q.lanterns={orange:big.length,yellow:small.length}
}
