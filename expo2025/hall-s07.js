// S07 EU館の館内。受付、話す植物、緑の都市、禅ロボット、折り紙、共に育む撮影室を一続きの経路で結ぶ。
// 平面は館内の触知案内図、形と仕上げは設計者 facts and fiction の竣工写真と会期中の来場動画による。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {K,TAU,builder,solidMaterial,leafMaterial,sheerMaterial,roomGLSL} from './hall-s07-parts.js'
import {FLOOR,world,local,q,len,rooms,floors,beds,nook,arc,bench,sand,terminals,planter,desk,leaves,booth,hallFloor} from './hall-s07-plan.js'
import {prints} from './hall-s07-prints.js'
import {inkGeometry,inkMaterial} from './outline-type.js'
import {planting,random} from './hall-s07-plants.js'

const white=[.93,.93,.905],pale=[.79,.8,.79],black=[.05,.055,.062],one=[1,1,1],pi=Math.PI
const yellow=[.95,.79,.1],blue=[.07,.16,.58],aqua=[.42,.73,.86],teal=[.4,.72,.68]
const unit=([a,b])=>{const l=Math.hypot(a,b);return [a/l,b/l]}
// f は見る人の向き。右手方向は (f.d,-f.u)。
const right=f=>[f[1],-f[0]]

export function installHall({meshes,light,mobile}){
 const B=builder(),S=builder(),R=random(1907),sheet=prints(mobile),added=[]
 // 画面と標題は透ける幕より先に描き、深度も残す。板に載る本文は小さい字が欠けないよう深度を書かない。
 const front={pos:[],uv:[],col:[],ix:[]},text={pos:[],uv:[],col:[],ix:[]}
 function quad(name,pts,{glow=0,shade=1,crop=[0,1]}={}){
  const {pos,uv,col,ix}=glow||name.startsWith('t-')?front:text
  const c=sheet.cells[name];if(!c)throw Error('S07の版がありません '+name)
  const [a,b,e,f]=c.uv,j=pos.length/3,lo=b+(f-b)*crop[0],hi=b+(f-b)*crop[1]
  for(const [p,t] of pts.map((p,i)=>[p,[[a,lo],[e,lo],[e,hi],[a,hi]][i]])){pos.push(...world(p[0],p[2],p[1]));uv.push(...t);col.push(glow,shade,0)}
  ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 // 縦の面。中心、見る向き、下端の高さで置く。
 function sign(name,[u,d],f,y,{s=1,crop=[0,1],...o}={}){
  const c=sheet.cells[name],r=right(f),w=c.w*s/2,h=c.h*s*(crop[1]-crop[0])
  quad(name,[[u-r[0]*w,y,d-r[1]*w],[u+r[0]*w,y,d+r[1]*w],[u+r[0]*w,y+h,d+r[1]*w],[u-r[0]*w,y+h,d-r[1]*w]],{crop,...o})
 }
 // 白い切文字は厚み24mm。奥の層を暗くして小口を見せ、吊り線で天井へつなぐ。
 function title(name,[u,d],f,y,s=1){
  for(let i=4;i>=0;i--)sign(name,[u+f[0]*i*.006,d+f[1]*i*.006],f,y,{s,shade:i?.62:1.02})
  const r=right(f),w=sheet.cells[name].w*s/2-.12
  for(const e of [-1,1])B.tube(K.plain,[.5,.52,.52],[u+r[0]*w*e,y+sheet.cells[name].h*s-.12,d+r[1]*w*e],[u+r[0]*w*e,5.9,d+r[1]*w*e],.0025,3)
 }
 // 白樺合板の解説板。本文は上から四分の一の所で始まり、飾りは右下に付く。
 function board(name,[u,d],f,{low=.36,h=2,w=.72,text=.44,mark=false}={}){
  const r=right(f),a=Math.atan2(r[1],r[0])
  B.turned(K.veneer,[.84,.765,.685],[u,d],w,h,.032,a,low,u)
  const at=[u-f[0]*.0195,d-f[1]*.0195]
  sign(name,at,f,low+h-text+.01-sheet.cells[name].h)
  if(mark)sign('marks',[at[0]+r[0]*(w/2-.172),at[1]+r[1]*(w/2-.172)],f,low+.033)
  for(const e of [-1,1])B.tube(K.plain,[.45,.46,.46],[u+r[0]*.3*e,low+h,d+r[1]*.3*e],[u+r[0]*.3*e,5.9,d+r[1]*.3*e],.002,3)
 }
 // 縦型画面。木の側箱と淡い額縁、発光面。
 function screen(name,[u,d],toward){
  const f=unit([u-toward[0],d-toward[1]]),r=right(f),a=Math.atan2(r[1],r[0]),c=sheet.cells[name]
  B.turned(K.veneer,[.77,.61,.44],[u+f[0]*.05,d+f[1]*.05],1.07,2.18,.3,a,.12)
  B.turned(K.plain,[.83,.79,.71],[u-f[0]*.105,d-f[1]*.105],1.07,2.18,.022,a,.12)
  sign(name,[u-f[0]*.119,d-f[1]*.119],f,.12+(2.18-c.h)/2,{glow:1})
 }
 const disc=(k,color,[u,y,d],n,r,t,sides=20)=>B.tube(k,color,[u-n[0]*t/2,y,d-n[1]*t/2],[u+n[0]*t/2,y,d+n[1]*t/2],r,sides,r,0,true)

 // 床と外周。既設の棟の壁・屋根を残し、内側に仕切りと仕上げを置く。
 const slab=(k,p,y=FLOOR)=>B.flat(k,one,p,y)
 for(const name of ['A','C','D','P'])slab(K.oak,arc(name,0,TAU,mobile?40:64).slice(0,-1),FLOOR+.0006*' ACDP'.indexOf(name))
 Object.entries(floors).forEach(([name,p],i)=>slab(name==='reception'?K.concrete:K.oak,p,FLOOR+(name==='reception'?.0045:.0008+.0004*i)))
 B.box(K.concrete,[.36,.36,.37],[62.57,.018,-.02],[64.97,FLOOR,2.06]);B.box(K.concrete,[.36,.36,.37],[65.26,.018,-.02],[67.64,FLOOR,2.06])
 const shell=(k,c,p)=>B.wall(k,c,p,0,6.72)
 shell(K.plain,pale,[[60.655,.08],[60.655,15.02],[64.36,15.02]]);shell(K.plain,pale,[[68.4,15.02],[72.5,15.02],[72.5,.08],[68.94,.08],[68.94,2.06],[67.655,2.06]])
 shell(K.plain,pale,[[62.56,2.06],[60.66,2.06]])
 B.face(K.plain,pale,[[62.55,3.36,2.06],[67.66,3.36,2.06],[67.66,6.72,2.06],[62.55,6.72,2.06]]);B.face(K.plain,pale,[[64.97,0,2.061],[65.26,0,2.061],[65.26,3.37,2.061],[64.97,3.37,2.061]])
 B.face(K.plain,pale,[[64.36,3.05,15.02],[68.4,3.05,15.02],[68.4,6.72,15.02],[64.36,6.72,15.02]])
 B.face(K.truss,black,[[60.64,6.72,.06],[72.52,6.72,.06],[72.52,6.72,15.04],[60.64,6.72,15.04]])
 for(let i=0;i<5;i++){
  const d=1.6+2.95*i,grey=[.36,.38,.39]
  for(const y of [5.82,6.5])B.tube(K.plain,grey,[60.7,y,d],[72.45,y,d],.04,4)
  for(let j=0;j<12;j++)B.tube(K.plain,grey,[60.7+j*.98,j%2?6.5:5.82,d],[61.68+j*.98,j%2?5.82:6.5,d],.022,4)
 }
 for(const u of [63.2,67.1,70.9])B.tube(K.plain,[.17,.18,.19],[u,5.5,.4],[u,5.5,14.8],.03,4)
 // 扉。写真と動画345秒の白い葉、縦の小窓、引手。
 for(const [u,a,b] of leaves){
  const e=u===65.28?1:-1
  B.box(K.plain,[.9,.915,.92],[u-.025,.045,a],[u+.025,3.2,b]);B.box(K.plain,[.13,.17,.2],[u-.028,1.16,b-.36],[u+.028,1.72,b-.24])
  B.tube(K.steel,[.72,.74,.74],[u+e*.07,.95,b-.12],[u+e*.07,1.35,b-.12],.013,6);for(const y of [.98,1.32])B.tube(K.steel,[.72,.74,.74],[u,y,b-.12],[u+e*.07,y,b-.12],.009,5)
 }
 // 床の点字鋲。受付の前、A の入口、出口の手前（写真 0007_1・0005_4・0002_1）。鋲の数は写真の概数。
 for(const [[u,d],along,color] of [[[62.42,3.72],[0,1],[.86,.87,.86]],[q(303,872),[1,0],[.55,.56,.55]],[q(598,985),[.83,.56],[.55,.56,.55]]])
  for(let i=0;i<14;i++)for(let j=0;j<4;j++){const s=(i-6.5)*.062,t=(j-1.5)*.062;B.ring(K.plain,color,[u+along[0]*s-along[1]*t,d+along[1]*s+along[0]*t],0,.0125,FLOOR+.004,.004,{n:6,bottom:null})}
 // 植え床。白い見切りは高さ16cm、苔は一段下げる。
 const curb=(p,open=false)=>{
  const line=open?p:[...p,p[0]]
  B.wall(K.plain,white,line,FLOOR-.02,.172)
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[c,e]=line[i],w=Math.hypot(c-a,e-b);if(w<1e-4)continue
   const n=[-(e-b)/w*.024,(c-a)/w*.024]
   B.face(K.plain,white,[[a-n[0],.172,b-n[1]],[c-n[0],.172,e-n[1]],[c+n[0],.172,e+n[1]],[a+n[0],.172,b+n[1]]])
  }
 }
 for(const p of [...beds,nook]){B.flat(K.moss,one,p,.145);curb(p)}
 // 幕。足元の黄色い間接光から頭上の青緑へ移る。
 const drapes=[
  [[62.42,2.2],[61.6,2.22],[61.05,2.45],[60.86,3],[60.83,4.12]],[[60.83,4.94],[60.83,9.75]],
  [[60.86,11.0],[60.83,13.2],[60.93,14.05],[61.4,14.68],[62.2,14.87],[64.3,14.88]],
  [[69.05,14.86],[71.2,14.86],[71.95,14.6],[72.3,14.0],[72.36,13.0],[72.37,3.55]],
  [q(487,425),q(496,470),q(512,525)],[q(330,336),q(400,352),q(478,368)],[[68.92,2.17],[68.62,2.15]],[[67.74,2.15],[67.92,2.17]]
 ]
 const high=mobile?.05:.0325
 for(const p of drapes)B.curtain(p,.06,5.15,{pitch:mobile?.16:.135,step:high})
 const strip=(p,c=[1.25,1.12,.62])=>{for(let i=1;i<p.length;i++)B.tube(K.glow,c,[p[i-1][0],.07,p[i-1][1]],[p[i][0],.07,p[i][1]],.011,4)}
 for(const p of drapes.slice(0,4))strip(p.map(([u,d])=>[u+(u<62?-.06:u>72?.06:0),d+(d>14?.06:0)]))
 S.curtain([q(368,905),q(430,868),q(505,812)],.17,5.1,{pitch:.18,depth:.05,open:1})
 // 透ける白布の帯。上部に幾何学の線がある受付と出口の二枚。
 B.box(K.plain,[.93,.94,.95],[60.93,.06,4.13],[60.945,5.1,4.93]);B.box(K.plain,[.9,.92,.92],[67.93,.06,2.125],[68.62,5.1,2.14])
 B.ring(K.plain,white,[61.02,10.38],0,.16,.03,6.6,{n:20});B.ring(K.plain,white,[61.36,10.72],0,.13,.03,6.6,{n:20})

 // 受付。
 {
  const [a,b,c,e]=desk.box,[g,h,i,j]=desk.table
  B.box(K.desk,[.7,.49,.32],[a,.09,b],[c,1.08,e],1);B.box(K.plain,[.16,.14,.12],[a+.04,FLOOR,b+.04],[c-.05,.09,e-.04])
  B.box(K.desk,[.66,.45,.29],[g,.74,h],[i+.03,.79,j]);B.box(K.desk,[.45,.27,.16],[g,FLOOR,h],[i-.02,.74,h+.045]);B.box(K.desk,[.42,.26,.16],[g,FLOOR,h],[g+.03,.74,j])
  const f=[-1,0];sign('desk',[c+.004,e-.27],f,.7)
  // 触知案内図。平面の座標をそのまま縮めた板で、奥が壁側になる。
  const s=.0322,m=(u,d)=>[c-.1-(d+.35)*s,h+.05+(u-60.55)*s],lay=(k,color,p,y)=>B.flat(k,color,p.map(v=>m(...v)),y)
  B.box(K.plain,[.055,.06,.06],[m(0,15.4)[0],.79,h+.045],[c-.095,.798,h+.445]);B.box(K.plain,[.74,.77,.76],[m(0,15.4)[0],.79,h+.445],[c-.095,.797,h+.76])
  for(const p of beds)lay(K.cork,[.66,.43,.27],p,.8)
  for(const p of [...Object.values(floors),...['A','C','D','P'].map(v=>arc(v,0,TAU,24).slice(0,-1))])lay(K.plain,[.86,.89,.89],p,.8012)
  const dot3=(o,r)=>B.ring(K.plain,[.24,.18,.13],m(...o),0,r*s,.801,.008,{n:16});dot3(sand.c,1.2)
  B.ring(K.plain,[.24,.18,.13],m(...planter.c),.6*s,1.2*s,.801,.008,{n:18});for(const t of terminals)B.box(K.plain,[.24,.18,.13],[m(t.c[0]-t.w/2,t.c[1]+t.d/2)[0],.801,m(t.c[0]-t.w/2,0)[1]],[m(0,t.c[1]-t.d/2)[0],.809,m(t.c[0]+t.w/2,0)[1]])
  B.ring(K.plain,[.24,.18,.13],m(...bench.c),bench.inner*s,bench.outer*s,.801,.008,{n:16,from:bench.from+pi/2,to:bench.to+pi/2})
 }
 sign('welcome',[60.953,4.53],[-1,0],.96,{s:1.27});title('t-welcome',[61.09,4.02],[-1,0],2.32)

 // A 話す植物。穴のある円い天井と三つの画面。
 const A=rooms.A.c,C=rooms.C.c,D=rooms.D.c,P=rooms.P.c,n=mobile?44:72
 B.ring(K.plain,[.87,.86,.83],A,1.2,2.42,3.42,.3,{n})
 for(let i=0;i<9;i++){const t=i*TAU/9+.2,p=[A[0]+1.82*Math.cos(t),A[1]+1.82*Math.sin(t)];B.tube(K.plain,white,[p[0],3.42,p[1]],[p[0]-.05*Math.cos(t),3.3,p[1]-.05*Math.sin(t)],.036,8);B.ring(K.glow,[1.5,1.44,1.26],[p[0]-.05*Math.cos(t),p[1]-.05*Math.sin(t)],0,.03,3.298,0,{n:8})}
 screen('alliance',[61.33,6.02],A);screen('sustain',[61.47,8.96],A);screen('food',q(545,620),q(400,880))
 function leafSign([u,d],f,h=1.32){const r=right(f);B.tube(K.plain,[.1,.22,.72],[u,.12,d],[u+r[0]*.09,h,d+r[1]*.09],.012,6);disc(K.plain,[.65,.88,.74],[u+r[0]*.09,h+.1,d+r[1]*.09],f,.12,.01,24);sign('leaflabel',[u+r[0]*.09-f[0]*.0065,d+r[1]*.09-f[1]*.0065],f,h-.02)}
 leafSign([61.95,6.7],[-.9,-.43]);leafSign([61.75,9.45],[-.75,.66]);leafSign(q(520,585),[.6,.8])
 // 新欧州バウハウスの透ける幕、解説板、素材見本台。
 {
  const f=unit([-.56,.83]),r=right(f),c=q(492,905)
  title('t-bauhaus',[q(437,868)[0]-f[0]*.13,q(437,868)[1]-f[1]*.13],f,2.5);board('bauhaus',q(388,874),unit([.5,.87]),{text:.36})
  const W=1.5,H=.78,top=(x,y,z=0)=>{const s=x-W/2,t=H/2-y;return [c[0]+r[0]*s+f[0]*t,.885+t*.2+z,c[1]+r[1]*s+f[1]*t]}
  const under=(x,y)=>{const p=top(x,y);return [p[0],p[1]-.022,p[2]]}
  const e=[[0,H],[W,H],[W,0],[0,0]]
  B.face(K.plain,white,e.map(v=>top(...v)));B.face(K.plain,white,e.map(v=>under(...v)));for(let i=0;i<4;i++){const g=e[i],h=e[(i+1)%4];B.face(K.plain,white,[under(...g),under(...h),top(...h),top(...g)])}
  quad('table',e.map(v=>top(...v,.0015)))
  for(const [x,z] of [[.03,.72],[W-.5,.72]]){const g=under(x,.7),h=under(x,.14);B.face(K.plain,white,[[g[0],.14,g[2]],[h[0],.14,h[2]],h,g])}
  {const g=under(.03,.7),h=under(W-.5,.7);B.face(K.plain,[.88,.87,.85],[[g[0],.14,g[2]],[h[0],.14,h[2]],h,g])}
  const sample=(k,color,pts,z)=>{B.face(k,color,pts.map(p=>top(...p,z)));pts.forEach((p,i)=>{const o=pts[(i+1)%pts.length];B.face(k,color.map(v=>v*.82),[top(...p),top(...o),top(...o,z),top(...p,z)])})}
  const round=(x,y,s,a=0,b=TAU,m=18)=>Array.from({length:m},(_,i)=>[x+s*Math.cos(a+(b-a)*i/(m-1)),y+s*Math.sin(a+(b-a)*i/(m-1))])
  const brown=[.67,.43,.28]
  sample(K.cork,brown,round(.13,.13,.085,pi/2,pi*1.5),.022);sample(K.cork,brown,round(.155,.13,.085,-pi/2,pi/2),.022)
  sample(K.disc,[.93,.88,.77],[[.27,.1],[.33,.075],[.38,.11],[.375,.17],[.31,.185],[.265,.16]],.02)
  for(let i=0;i<4;i++){const a=pi/4+i*pi/2;sample(K.moss,one,round(.47+.055*Math.cos(a),.13+.055*Math.sin(a),.043,0,TAU,10),.026)}
  sample(K.desk,brown,Array.from({length:10},(_,i)=>{const s=i%2?.032:.078,a=-pi/2+i*pi/5;return [.115+s*Math.cos(a),.335+s*Math.sin(a)]}),.024)
  sample(K.disc,[.9,.84,.71],[[.325,.255],[.415,.245],[.415,.32],[.33,.33]],.04);sample(K.disc,[.46,.45,.42],round(.505,.315,.078,0,TAU,24),.03)
  sample(K.cork,brown,[[.3,.43],...round(.3,.43,.085,-pi/2,0,8)],.008);sample(K.cork,brown,[[.4,.43],...round(.4,.43,.085,-pi/2,0,8)],.008)
  sample(K.disc,[.88,.55,.09],[...round(.11,.56,.09,.5,pi*1.35,14),[.17,.5]],.007)
  for(const p of [[[.27,.5],[.42,.5],[.345,.5],[.27,.575]],[[.42,.5],[.42,.65],[.42,.575],[.345,.5]],[[.42,.65],[.27,.65],[.345,.65],[.42,.575]],[[.27,.65],[.27,.5],[.27,.575],[.345,.65]]])sample(K.plain,[.055,.06,.06],p,.016)
  sample(K.disc,[.93,.74,.28],[[.46,.6],[.52,.47],[.555,.61]],.008);sample(K.disc,[.13,.58,.3],[[.545,.455],[.595,.58],[.525,.46]],.008)
  // 吊り見本の「ボール紙」。青い細い支柱に掛かる。
  const p=[q(566,897)[0]-.06,q(566,897)[1]];B.tube(K.plain,[.09,.2,.66],[p[0],.1,p[1]],[p[0],1.26,p[1]],.011,6);B.ring(K.plain,[.09,.2,.66],p,0,.11,.15,.012,{n:18})
  B.turned(K.plain,[.74,.75,.72],[p[0]-f[0]*.03,p[1]-f[1]*.03],.145,.034,.018,Math.atan2(r[1],r[0]),1.22);B.turned(K.disc,[.83,.56,.12],[p[0]-f[0]*.03,p[1]-f[1]*.03],.135,.28,.016,Math.atan2(r[1],r[0]),.945);sign('cardboard',[p[0]-f[0]*.0395,p[1]-f[1]*.0395],f,.95)
 }
 {const f=unit([.94,.34]);board('people',q(470,497),f,{text:.5,mark:true});title('t-people',q(462,480),f,2.52)}

 // B 緑の都市。コルクの円弧席と、頭上の円筒の下面にある円形映像。
 {
  const {c,from,to,inner,mid,outer}=bench,o={n:mobile?22:40,from,to},brown=[.63,.42,.295]
  B.ring(K.cork,brown,c,inner,1.09,FLOOR,.43,o);B.ring(K.cork,brown,c,1.06,outer,FLOOR,.86,o)
  for(const t of [from,to]){const p=v=>[c[0]+v*Math.cos(t),c[1]+v*Math.sin(t)],[a,b,e]=[p(inner),p(1.06),p(outer)];B.face(K.cork,brown,[[a[0],FLOOR,a[1]],[b[0],FLOOR,b[1]],[b[0],.46,b[1]],[a[0],.46,a[1]]]);B.face(K.cork,brown,[[b[0],FLOOR,b[1]],[e[0],FLOOR,e[1]],[e[0],.89,e[1]],[b[0],.89,b[1]]])}
  const g=[c[0]+.12,c[1]-.1];B.ring(K.plain,[.92,.92,.91],g,0,1.31,2.98,1.75,{n,bottom:null});B.ring(K.plain,[.86,.82,.72],g,1.22,1.36,2.95,.1,{n})
  const h=2.962,w=1.22;quad('flag',[[g[0]+w,h,g[1]+w],[g[0]-w,h,g[1]+w],[g[0]-w,h,g[1]-w],[g[0]+w,h,g[1]-w]],{glow:1})
  board('cities',[60.95,10.55],[-1,0],{text:.38});title('t-cities',[61.02,11.72],[-1,0],2.08)
 }

 // C 禅ロボット。白い円卓の砂紋、石、六関節の腕、六角の吸音天井。
 {
  const [u,d]=sand.c,steel=[.7,.71,.72]
  B.ring(K.steel,[.75,.76,.76],sand.c,0,.62,FLOOR,.62,{n,top:null,bottom:null});B.ring(K.plain,[.94,.94,.93],sand.c,1.12,1.22,.6,.26,{n});B.ring(K.plain,[.9,.9,.9],sand.c,.5,1.2,.58,.03,{n,top:null})
  B.ring(K.sand,one,sand.c,0,1.13,.795,0,{n});B.ring(K.glow,[1.35,1.4,1.42],sand.c,1.105,1.12,.8,.045,{n})
  B.ring(K.plain,[.86,.85,.82],sand.c,0,.36,.795,.055,{n:36});B.ring(K.glow,[.12,1.1,.33],sand.c,.12,.135,.85,.012,{n:24})
  for(const [x,y,r] of [[.62,.42,.13],[-.55,.58,.11],[-.35,-.72,.125],[.35,-.61,.09]]){
   const m=9,at=(i,j)=>{const a=TAU*i/m,f=[1,.86,.45,0][j],w=r*f*(1+.24*Math.sin(i*2.7+x*9+j));return [u+x+w*Math.cos(a)*1.25,.79+r*.92*[0,.52,.94,1.0][j],d+y+w*Math.sin(a)]}
   for(let i=0;i<m;i++)for(let j=0;j<3;j++)B.face(K.concrete,[.32,.34,.36],[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)])
  }
  // 腕の姿勢は写真 0002_3 の一場面。肩から上がり、肘で折れ、熊手が砂に届く。
  const joint=(p,q2,r,c=steel)=>B.tube(K.steel,c,p,q2,r,14,r,0,true),a=.86,x=Math.cos(a),z=Math.sin(a),at=(s,y,o=0)=>[u+x*s-z*o,y,d+z*s+x*o]
  joint(at(0,.85),at(0,1.0),.108);joint(at(0,1.03,-.12),at(0,1.03,.14),.1,[.58,.77,.88]);joint(at(.02,1.05,.09),at(.18,1.68,.09),.08);joint(at(.19,1.7,-.07),at(.19,1.7,.18),.092,[.58,.77,.88])
  joint(at(.2,1.7,.01),at(.6,1.21,.01),.062);joint(at(.61,1.2,-.06),at(.61,1.2,.1),.062,[.58,.77,.88]);joint(at(.61,1.18,.06),at(.66,1.05,.06),.044);joint(at(.66,1.06,.06),at(.665,.95,.06),.04,[.11,.12,.13])
  B.tube(K.plain,[.33,.38,.42],at(.665,.95,.06),at(.69,.81,.06),.011,6);B.tube(K.plain,[.33,.38,.42],at(.69,.808,-.0),at(.69,.808,.12),.012,5)
  // 目地の間隔は約62cm。中央は開き、縁は板ごとに欠けて不規則になる。
  const s=.36,cc=[C[0],C[1]]
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   const p=[cc[0]+s*1.732*(i+j/2),cc[1]+s*1.5*j],r=Math.hypot(p[0]-cc[0]-.12,p[1]-cc[1]),e=R()
   if(r<.98+.3*e||r>2.72-.25*e||p[0]>72.2||p[1]>14.6||p[1]<8.75)continue
   const y=3.36+.075*e,tilt=.05*(R()-.5),hex=Array.from({length:6},(_,m)=>{const t=pi/6+m*pi/3;return [p[0]+(s-.008)*Math.cos(t),p[1]+(s-.008)*Math.sin(t)]}),h=v=>y+tilt*(v[0]-p[0])
   const g=Math.floor(R()*3)
   B.face(K.ribs,[.93,.92,.885],hex.map(v=>[v[0],h(v),v[1]]),g);B.face(K.plain,[.8,.8,.77],hex.map(v=>[v[0],h(v)+.055,v[1]]))
   hex.forEach((v,m)=>{const w=hex[(m+1)%6];B.face(K.plain,[.84,.83,.8],[[v[0],h(v),v[1]],[w[0],h(w),w[1]],[w[0],h(w)+.055,w[1]],[v[0],h(v)+.055,v[1]]])})
  }
  screen('digital',q(598,522),C)
  // 画面の横で取り上げる筒型の受話器。薄緑の胴と放射状の穴のある頭（写真 0001_2）。
  {const o=q(598,522),f=unit([o[0]-C[0],o[1]-C[1]]),r=right(f),h=[o[0]+r[0]*.585-f[0]*.05,o[1]+r[1]*.585-f[1]*.05];B.box(K.plain,[.87,.86,.83],[h[0]-.045,1.02,h[1]-.045],[h[0]+.045,1.045,h[1]+.045]);B.tube(K.plain,[.5,.78,.64],[h[0],1.045,h[1]],[h[0],1.19,h[1]],.036,16,.036,0,true);B.ring(K.plain,[.2,.38,.31],h,.012,.014,1.1905,0,{n:12});for(let i=0;i<8;i++)for(const s of [.018,.026])B.ring(K.plain,[.16,.3,.25],[h[0]+s*Math.cos(i*pi/4),h[1]+s*Math.sin(i*pi/4)],0,.002,1.1906,0,{n:5})}
  screen('avatar1',[C[0]+2.83*Math.cos(.86),C[1]+2.83*Math.sin(.86)],C);screen('avatar2',[C[0]+2.8*Math.cos(.1),C[1]+2.8*Math.sin(.1)],C)
  // 円い撮影端末。白い輪の中に黄色い案内円と写真の丸が並ぶ。画面の実写と読めない文字は載せない。
  const f=unit([-.36,.93]),r=right(f),o=[66.5,1.36,13.5],face=(a,b,rad,color,z)=>disc(K.glow,color,[o[0]+r[0]*a-f[0]*z,o[1]+b,o[2]+r[1]*a-f[1]*z],f,rad,.004,28)
  B.tube(K.plain,white,[o[0]-f[0]*.09,o[1],o[2]-f[1]*.09],[o[0]+f[0]*.09,o[1],o[2]+f[1]*.09],.43,36,.43,0,true);B.tube(K.plain,white,[o[0],.1,o[2]],[o[0],1,o[2]],.05,10)
  face(0,0,.375,[.62,.83,.9],.094);face(-.12,-.02,.19,[.95,.88,.2],.099)
  for(const [a,b,rad,c2] of [[.16,.2,.085,[.33,.49,.62]],[.25,.0,.09,[.72,.55,.42]],[.13,-.21,.095,[.35,.56,.4]],[-.06,.25,.075,[.55,.62,.72]],[-.1,-.28,.06,[.68,.42,.45]]])face(a,b,rad,c2,.099)
  board('diversity',[64.98,14.78],[0,1],{text:.42});title('t-diversity',[66.35,14.7],[0,1],2.45);board('communities',[68.72,14.78],[0,1],{text:.5});title('t-communities',[70.3,14.62],[0,1],2.5)
 }
 // 奥のガラス越しの催事室。入室できない側として、窓から見える床、壁、腰掛けまでに限る。
 S.face(0,one,[[64.36,.04,14.95],[68.4,.04,14.95],[68.4,3.05,14.95],[64.36,3.05,14.95]])
 for(const u of [64.36,65.7,67.05,68.4])B.box(K.plain,[.62,.65,.66],[u-.014,.03,14.935],[u+.014,3.05,14.97]);B.box(K.plain,[.62,.65,.66],[64.36,3.02,14.93],[68.4,3.06,14.98])
 quad('film',[[64.4,.05,14.94],[68.36,.05,14.94],[68.36,.77,14.94],[64.4,.77,14.94]])
 B.face(K.oak,one,[[63.6,FLOOR,14.98],[69.2,FLOOR,14.98],[69.2,FLOOR,17.6],[63.6,FLOOR,17.6]]);B.wall(K.plain,[.84,.85,.84],[[63.6,15.03],[63.6,17.6],[69.2,17.6],[69.2,15.03]],0,3.07);B.face(K.plain,[.86,.87,.86],[[63.6,3.07,15.03],[69.2,3.07,15.03],[69.2,3.07,17.6],[63.6,3.07,17.6]])
 for(const [u,d,g] of [[65,15.9,0],[65.7,16.3,1],[66.5,15.85,1],[67.2,16.4,0],[67.9,15.9,1]]){const c=g?[.17,.56,.44]:[.76,.5,.38];B.tube(K.plain,c,[u,FLOOR,d],[u,.24,d],.17,14,.1);B.tube(K.plain,c,[u,.24,d],[u,.45,d],.1,14,.18);B.ring(K.plain,c,[u,d],0,.18,.45,.02,{n:14})}

 // D 折り紙。黄色い板を重ねた三つの端末、天井の円板、鳩と鶴。
 for(const [i,t] of terminals.entries()){
  const [u,d]=t.c,layers=Math.round(t.h/.045)
  for(let j=0;j<layers;j++){const a=.007*(R()-.5),b=.007*(R()-.5),e=.012*R(),y=FLOOR+.035+j*(t.h-.05)/layers;B.box(K.stack,yellow,[u-t.w/2+a+e,y,d-t.d/2+b+e],[u+t.w/2+a-e,y+(t.h-.05)/layers-.0015,d+t.d/2+b-e],i+j*.13)}
  B.box(K.plain,[.12,.11,.07],[u-t.w/2+.04,FLOOR,d-t.d/2+.04],[u+t.w/2-.04,FLOOR+.035,d+t.d/2-.04])
  const y=t.h+FLOOR-.015,v=.045,at=(x,z,o=0)=>[u+x*(t.w/2),y+v*z*.5+v*.5+o,d+z*(t.d/2)],e=[[-1,-1],[1,-1],[1,1],[-1,1]]
  B.face(K.plain,yellow,e.map(p=>at(...p)));for(let j=0;j<4;j++){const a=at(...e[j]),b=at(...e[(j+1)%4]);B.face(K.plain,yellow,[[a[0],y-.01,a[2]],[b[0],y-.01,b[2]],b,a])}
  quad('origami',e.map(([a,b])=>at(a*.84,b*.84,.002)),{glow:1})
 }
 const plates=[]
 for(let i=0;i<900&&plates.length<(mobile?42:56);i++){
  const r=.21+.2*R(),t=R()*TAU,l=1.28+1.42*Math.sqrt(R()),p=[D[0]+l*Math.cos(t),D[1]+l*Math.sin(t)]
  if(p[0]>72.0||p[1]<2.95||plates.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<o[2]+r+.025))continue
  plates.push([...p,r])
 }
 for(const [u,d,r] of plates){const y=3.02+.62*(.5+.5*Math.sin(u*2.1+d*1.37))+.12*R();B.ring(K.plain,white,[u,d],r-.03,r,y,.05,{n:mobile?18:26});B.ring(K.disc,[.83,.77,.64],[u,d],0,r-.03,y+.012,.03,{n:mobile?18:26});B.tube(K.plain,[.55,.56,.55],[u,y+.05,d],[u,5.8,d],.0025,3)}
 for(let i=0;i<=16;i++){const v=i*.165;B.box(K.plain,[.8,.82,.81],[68.1,4.42,4.1+v],[70.75,4.428,4.108+v]);B.box(K.plain,[.8,.82,.81],[68.1+v,4.42,4.1],[68.108+v,4.428,6.75])}
 function bird([u,y,d],a,s,color,flap){
  // 折り面のある鳩。胴、左右の翼、尾、頭を別の折りとして閉じる。
  const c=Math.cos(a),e=Math.sin(a),p=(x,h,z)=>[u+s*(c*x-e*z),y+s*h,d+s*(e*x+c*z)],k=K.plain,l=color.map(v=>Math.min(1.1,v*1.1)),m=color.map(v=>v*.74)
  for(const z of [-1,1]){B.face(k,z>0?l:color,[p(-.42,.02,0),p(.3,-.2,z*.05),p(.52,.12,0)]);B.face(k,m,[p(-.42,.02,0),p(.0,-.27,0),p(.3,-.2,z*.05)]);B.face(k,z>0?color:l,[p(-.16,.06,0),p(.34,.09,0),p(-.02,flap,z*.62)]);B.face(k,m,[p(-.16,.06,0),p(-.02,flap,z*.62),p(-.36,flap*.62,z*.4)])}
  B.face(k,color,[p(-.36,.04,0),p(-.84,.15,.16),p(-.84,.15,-.16)]);B.face(k,l,[p(.36,.1,.05),p(.36,.1,-.05),p(.78,.31,0)]);B.tube(k,[.62,.63,.6],p(0,.12,0),[u,5.7,d],.0014,3)
 }
 for(let i=0;i<(mobile?26:38);i++){const t=R()*TAU,r=1.45*Math.sqrt(R());bird([D[0]+r*Math.cos(t),2.32+1.55*R(),D[1]+r*Math.sin(t)],R()*TAU,.21+.06*R(),i%5===1?blue:yellow,.18+.42*R())}
 board('lives',[72.27,5.42],[1,0],{text:.48});title('t-lives',[72.17,6.62],[1,0],2.52)
 board('together',[68.27,2.2],[0,-1],{text:.62});title('t-together',[68.38,2.33],[0,-1],2.5)

 // 花形の問い。C と D の間の植え床に立つ。
 function flower([u,d],f,h,r,petals,petal,core,name){
  B.tube(K.plain,teal,[u,.1,d],[u,h,d],.014,6)
  for(const [z,s] of [[.03,1.08],[0,1]])for(let i=0;i<petals;i++){const a=i*TAU/petals+z*4,g=right(f),o=r*.78*Math.cos(a)*s;disc(K.plain,z?petal.map(v=>v*.72):petal,[u+g[0]*o+f[0]*z,h+r*.78*Math.sin(a)*s,d+g[1]*o+f[1]*z],f,r*.315,.014,14)}
  disc(K.plain,core,[u-f[0]*.014,h,d-f[1]*.014],f,r*.58,.014,26);if(name)sign(name,[u-f[0]*.0225,d-f[1]*.0225],f,h-.19*r*2.96,{s:r*2.96})
 }
 const look=([u,d])=>unit([u-C[0],d-C[1]])
 for(const [p,h,r,m,a,b,e] of [[q(800,533),1.36,.34,10,aqua,[.09,.1,.36],'euro'],[q(838,505),1.0,.36,11,[.62,.86,.73],yellow,'question'],[q(876,478),1.28,.3,9,yellow,[.93,.93,.9],'motto'],[q(905,440),.94,.3,10,aqua,blue],[q(640,560),1.12,.3,10,yellow,blue]])flower(p,look(p),h,r,m,a,b,e)

 // 撮影室。木の壁の円い開口をくぐる。内側は鏡、頭上は白い線状の光。
 {
  const [a,b]=booth.wall,g=[b[0]-a[0],b[1]-a[1]],w=Math.hypot(...g),r=unit(g),f=[r[1],-r[0]],s=(booth.center[0]-a[0])*r[0]+(booth.center[1]-a[1])*r[1],H=5.15
  const base=Math.asin((booth.y-.03)/booth.r),m=mobile?32:56
  const edge=Array.from({length:m+1},(_,i)=>{const t=-base+(pi+2*base)*i/m;return [s+booth.r*Math.cos(t),Math.max(.03,booth.y+booth.r*Math.sin(t))]})
  // 床に達する円は穴ではなく、下辺を切り欠いた輪郭になる。
  const shape=new T.Shape([[0,.03],...[...edge].reverse(),[w,.03],[w,H],[0,H]].map(p=>new T.Vector2(...p)))
  const flat=new T.ShapeGeometry(shape),v=flat.attributes.position,I=flat.index.array,put=(x,y,z)=>[a[0]+r[0]*x+f[0]*z,y,a[1]+r[1]*x+f[1]*z]
  for(const [z,k,c] of [[0,K.veneer,[.79,.675,.555]],[.14,K.plain,[.32,.36,.35]]])for(let i=0;i<I.length;i+=3)B.face(k,c,[I[i],I[i+1],I[i+2]].map(j=>put(v.getX(j),v.getY(j),z)))
  flat.dispose()
  for(let i=0;i<m;i++)B.face(K.steel,[.88,.9,.88],[put(...edge[i],0),put(...edge[i+1],0),put(...edge[i+1],.14),put(...edge[i],.14)])
  const back=put(0,0,.14),far=put(w,0,.14),L=68.965,Rt=72.46,F=.13
  for(const l of [[[L,back[2]],[L,F]],[[L,F],[Rt,F]],[[Rt,F],[Rt,far[2]]]])B.wall(K.mirror,one,l,.03,2.55)
  B.face(K.truss,black,[[L,2.56,F],[Rt,2.56,F],[Rt,2.56,far[2]],[L,2.56,back[2]]])
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   // 斜めの木壁の裏面で線を止める。壁から外へ出る線は残さない。
   const inner=(u,d)=>(u-a[0])*f[0]+(d-a[1])*f[1]-.16,u=L+.45+i*.87+(j%2)*.43,d=.5+j*.75;if(u>Rt-.3||inner(u,d)<.02)continue
   for(let e=0;e<3;e++){
    const t=e*TAU/3+pi/6,A=Math.max(L+.02,Math.min(Rt-.02,u+.47*Math.cos(t))),D=Math.max(F+.02,d+.47*Math.sin(t)),i0=inner(u,d),i1=inner(A,D),k=i1<0?i0/(i0-i1):1
    B.tube(K.glow,[1.32,1.36,1.4],[u,2.52,d],[u+(A-u)*k,2.52,d+(D-d)*k],.012,4)
   }
  }
  // 円い床と通路の外側に苔を敷く。
  const path=[q(776,1052),q(868,1012)],ang=p=>Math.atan2(p[1]-P[1],p[0]-P[0]);let t0=ang(path[0]),t1=ang(path[1]);while(t0>t1)t1+=TAU
  const loop=[[L,back[2]+.02],...arc('P',t0,t1,30),[Rt,far[2]+.02],[Rt,F],[L,F]]
  B.flat(K.moss,one,loop,.13);B.wall(K.plain,white,arc('P',t0,t1,30),FLOOR,.15)
  const kinds=[[aqua,yellow],[yellow,[.94,.94,.9]],[blue,aqua],[yellow,blue],[aqua,[.94,.94,.9]]]
  for(let i=0;i<11;i++){
   const t=t0+(t1-t0)*(i+.5)/11,l=1.2+.3*R(),o=[Math.min(Rt-.2,Math.max(L+.2,P[0]+l*Math.cos(t))),Math.max(F+.16,P[1]+l*Math.sin(t))],n2=unit([o[0]-P[0],o[1]-P[1]]),h=.85+.95*R()
   if(i%4===2){B.tube(K.plain,teal,[o[0],.1,o[1]],[o[0],2.1,o[1]],.011,6);for(let j=0;j<8;j++)disc(K.plain,[.66,.86,.84],[o[0],.62+j*.19,o[1]],n2,.082,.016,14)}
   else if(i%4===0&&i){B.tube(K.plain,teal,[o[0],.1,o[1]],[o[0],1.35,o[1]],.012,6);disc(K.plain,[.62,.83,.92],[o[0],1.55,o[1]],n2,.24,.03,24);disc(K.plain,white,[o[0]-n2[0]*.02,1.5,o[1]-n2[1]*.02],n2,.13,.03,20)}
   else flower(o,n2,h,.2+.05*R(),9,...kinds[i%5])
  }
 }

 const plants=planting(B,mobile)
 const base=meshes.find(m=>m.userData.label==='3-38-0')
 const add=(m,name)=>{m.name='S07 '+name;m.userData.group=base?.userData.group??38;meshes.push(m);added.push(m);return m}
 add(new T.Mesh(B.geometry(),solidMaterial(light)),'館内の床・壁・什器・天井')
 const leaf=leafMaterial(light)
 add(plants.long.mesh(plants.geometry.long,leaf,'葉'),'細長い葉と羽状葉')
 // 共通の解放処理が材質を個別に破棄するため、二つ目は独立させる。
 add(plants.broad.mesh(plants.geometry.broad,leafMaterial(light),'葉'),'モンステラの切れ葉')
 function printed({pos,uv,col,ix},solid){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
 const print=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:solid,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,uniforms:{...light.uniforms,sheet:{value:sheet.texture}},
  fragmentShader:'uniform sampler2D sheet;\n'+varying+air+roomGLSL+`
  void main(){
   if(P.y<captureFloor)discard;
   vec4 c=texture2D(sheet,U);if(c.a<${solid?'.28':'.012'})discard;
   vec3 tint=c.rgb/max(c.a,.02);
   tint=mix(tint*col.g*(.9+.1*lamps(plan(P))),tint*1.04,step(.5,col.r));
   gl_FragColor=vec4(haze(tint,P),c.a);
  }`})
 if(sheet.texture){sheet.texture.premultiplyAlpha=true;print.blending=T.CustomBlending;print.blendSrc=T.SrcAlphaFactor;print.blendDst=T.OneMinusSrcAlphaFactor;print.blendSrcAlpha=T.OneFactor;print.blendDstAlpha=T.OneMinusSrcAlphaFactor}
 return new T.Mesh(g,print)
 }
 const heads=add(printed(front,true),'標題と展示画面'),body=add(printed(text,false),'解説本文と素材台の版');heads.renderOrder=2;body.renderOrder=3
 add(new T.Mesh(S.geometry(),sheerMaterial(light)),'透ける幕と奥のガラス').renderOrder=4

 // 字は画像にせず、輪郭から塗る。版の画像には地と絵だけが残る。
 const inks=sheet.type?[[heads,'.28',3.1],[body,'.012',3.2]].map(([m,cut,order])=>{
  const {runs,glyphs,size}=sheet.type,{geometry,texture}=inkGeometry(m.geometry,runs,glyphs,size)
  const ink=add(new T.Mesh(geometry,inkMaterial(m.material,texture,{sample:'texture2D(sheet,U)',premultiplied:true,swap:[['c.a<'+cut,'c.a<.004']]})),m===heads?'標題と画面の字（輪郭）':'板と札の字（輪郭）')
  ink.renderOrder=order;return ink
 }):[]
 // 既設の入口背面は奥行2.5mの仮の行き止まり。館内がある間だけ、扉線より奥の部材を畳む。
 let hidden=null,tries=0
 function clearThreshold(){
  const scene=added[0].parent;if(!scene)return
  const kit=scene.children.find(o=>o.name==='庇と入口　S02');if(!kit)return
  hidden=[]
  const e=new T.Matrix4(),p=new T.Vector3()
  for(const m of kit.children){
   if(!m.isInstancedMesh)continue
   let changed=false
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,e);p.setFromMatrixPosition(e)
    if(p.x<62.4||p.x>67.82||p.z>-2.2||p.z<-4.75)continue
    hidden.push([m,i,e.clone()]);m.setMatrixAt(i,e.makeScale(0,0,0).setPosition(p));changed=true
   }
   if(changed)m.instanceMatrix.needsUpdate=true
  }
 }
 let last=null
 return {
  floor:hallFloor,
  update(camera){
   if(!hidden&&tries++<900)clearThreshold()
   const [u,d]=local(camera.position.x,camera.position.z)
   // 館の外から見えるのは二つの開口の奥だけ。離れた時は葉と文字を先に止める。
   const away=Math.hypot(Math.max(0,60.6-u,u-72.6),Math.max(0,-d,d-17.6),Math.max(0,camera.position.y-8)),near=away<34,close=away<20
   if(last===near+2*close)return
   last=near+2*close
   added[0].visible=near;added[1].visible=near;added[2].visible=close;added[3].visible=near;added[4].visible=close;added[5].visible=near
   if(inks.length)inks[0].visible=near,inks[1].visible=close
  },
  dispose(){
   if(hidden)for(const [m,i,e] of hidden){m.setMatrixAt(i,e);m.instanceMatrix.needsUpdate=true}
   hidden=null;sheet.release()
  }
 }
}
