// E09 館内の造形。受付、映像室、三つの道、間、からくり箱、最終室、階段と天窓。
import * as T from './lib/three.module.min.js'
import {place,upper,at,rate,PI,sin,cos,hypot,abs,min,max,sqrt,lining,south,entrance,exit,nameRoom,nameRing,film,gate,gates,filmDoor,ma,well,table,stools,sectors,maOpen,
 splitN,splitS,puzzle,pillar,posts,partition,hand,facets,handOpen,flight,store,stands,pleatN,pleatS,stairHeight,edge} from './hall-e09-plan.js'
import {K,V} from './hall-e09-shade.js'
import {cells} from './hall-e09-print.js'
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),mul=(a,k)=>a.map(v=>v*k)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const sub=(a,b)=>a.map((v,i)=>v-b[i]),lerp=(a,b,t)=>a+(b-a)*t
const unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)}
function builder(){
 const pos=[],color=[],uv=[],index=[]
 // 灯りの差が見える間隔で面を割り、色は位置と向きから求める。
 function quad(q,k,c,o={}){
  const [a,b,e,d]=q,n=o.n||unit(cross(sub(b,a),sub(d,a))),w=max(hypot(...sub(b,a)),hypot(...sub(e,d))),h=max(hypot(...sub(d,a)),hypot(...sub(e,b)))
  const paint=typeof c==='function'
  const nu=o.nu||(paint?max(1,Math.ceil(w/(o.du||.5))):1),nv=o.nv||(paint?max(1,Math.ceil(h/(o.dv||.5))):1),i0=pos.length/3
  const [s0,s1,t0,t1]=o.st||[0,w,0,h]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const x=i/nu,y=j/nv,p=[0,1,2].map(m=>lerp(lerp(a[m],b[m],x),lerp(d[m],e[m],x),y))
   pos.push(...place(...p));color.push(...(paint?c(p,n,x,y):c));uv.push(k*64+8+lerp(s0,s1,x),lerp(t0,t1,y))
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const v=i0+j*(nu+1)+i;index.push(v,v+1,v+nu+2,v,v+nu+2,v+nu+1)}
 }
 const wall=(a,b,y,Y,k,c,o={})=>quad([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]]],k,c,{st:[o.s||0,(o.s||0)+hypot(b[0]-a[0],b[1]-a[1]),y,Y],...o})
 // 向きの付いた箱。c は平面の中心、ax は長手の向き。
 function block(c0,ax,hw,hd,y,Y,k,c,o={}){
  const [x,z]=unit(ax),p=(u,d)=>[c0[0]+x*u-z*d,c0[1]+z*u+x*d]
  const r=[p(-hw,-hd),p(hw,-hd),p(hw,hd),p(-hw,hd)]
  for(let i=0;i<4;i++){const j=(i+1)%4;wall(r[j],r[i],y,Y,k,c,o)}
  for(const h of [Y,y])if(h===Y||!o.open)quad(r.map(([u,d])=>[u,h,d]),k,c,{...o,n:[0,h===Y?1:-1,0]})
 }
 const box=(u,U,d,D,y,Y,k,c,o)=>block([(u+U)/2,(d+D)/2],[1,0],(U-u)/2,(D-d)/2,y,Y,k,c,o)
 // 任意の外形の水平面。長い辺を割って灯りを焼く。
 function sheet(ring,y,k,c,o={}){
  const V2=q=>q.map(([a,b])=>new T.Vector2(a,b)),holes=(o.holes||[]).map(V2),flat=[...ring,...(o.holes||[]).flat()]
  const limit=o.du||.7,todo=T.ShapeUtils.triangulateShape(V2(ring),holes).map(t=>t.map(i=>flat[i]))
  const known=new Map(),height=typeof y==='function'?y:()=>y
  const put=p=>{const key=p[0].toFixed(4)+','+p[1].toFixed(4);let i=known.get(key);if(i===undefined){i=pos.length/3;known.set(key,i);const q=[p[0],height(...p),p[1]];pos.push(...place(...q));color.push(...(typeof c==='function'?c(q,[0,o.down?-1:1,0]):c));uv.push(k*64+8+min(54,max(-7,p[0])),o.t??p[1])}return i}
  while(todo.length){
   const t=todo.pop();let far=0,m=0
   for(let i=0;i<3;i++){const l=hypot(t[i][0]-t[(i+1)%3][0],t[i][1]-t[(i+1)%3][1]);if(l>far+1e-9){far=l;m=i}}
   if(typeof c==='function'&&far>limit){const a=t[m],b=t[(m+1)%3],e=t[(m+2)%3],h=[(a[0]+b[0])/2,(a[1]+b[1])/2];todo.push([a,h,e],[h,b,e])}
   else index.push(...t.map(put))
  }
 }
 function tube(a,b,r,k,c,sides=8){
  const dir=unit(sub(b,a)),n=unit(cross(dir,abs(dir[1])<.8?[0,1,0]:[1,0,0])),m=cross(dir,n)
  const p=(q,i)=>q.map((v,j)=>v+r*(cos(i*2*PI/sides)*n[j]+sin(i*2*PI/sides)*m[j]))
  for(let i=0;i<sides;i++)quad([p(a,i),p(a,i+1),p(b,i+1),p(b,i)],k,c)
 }
 // 回転体。横断面は楕円と傾きを取れる。
 function lathe(c0,rows,n,k,c,o={}){
  const sx=o.sx||1,sz=o.sz||1,q=o.turn||0,p=([r,y],i)=>{const t=i*2*PI/n,x=r*sx*cos(t),z=r*sz*sin(t);return [c0[0]+x*cos(q)-z*sin(q),y,c0[1]+x*sin(q)+z*cos(q)]}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const A=p(rows[j-1],i),B=p(rows[j-1],i+1),D=p(rows[j],i),E=p(rows[j],i+1),t=(i+.5)*2*PI/n+q
   quad([A,B,E,D],k,c,{nu:1,nv:1,n:unit([cos(t),(rows[j-1][0]-rows[j][0])/(abs(rows[j][1]-rows[j-1][1])+.001),sin(t)]),st:[i*.1,i*.1+.1,rows[j-1][1],rows[j][1]]})
  }
 }
 // 版面。左上から右下へ読む向きに置く。
 function print(q,key,power=1,k=K.print){
  const [x,y,w,h]=cells[key]
  quad(q,k,[power,power,power],{st:[x/2048*32,(x+w)/2048*32,1-(y+h)/2048,1-y/2048]})
 }
 return {quad,wall,block,box,sheet,tube,lathe,print,data:()=>({pos,color,uv,index})}
}
// 縦の灯りの列が作る明るさ。[u,d,強さ,色]
const lamps=(list,amb,tone)=>(p,n)=>{
 let r=amb[0],g=amb[1],b=amb[2]
 for(const [u,d,w,q] of list){
  const x=u-p[0],z=d-p[2],l=x*x+z*z+.05,f=w*(n[1]?.62:.35+.65*max(0,(x*n[0]+z*n[2])/sqrt(l)))/(l+.22)
  r+=f*q[0];g+=f*q[1];b+=f*q[2]
 }
 return [r*tone[0],g*tone[1],b*tone[2]]
}
const arc=(e,g,a,b,n)=>Array.from({length:n+1},(_,i)=>at(e,a+(b-a)*i/n,g))
const amber=[1,.67,.31],pearl=[1,.93,.82],scarlet=[1,.055,.045],cool=[.86,.92,1]
export function buildHall(mobile){
 const s=builder(),g=builder(),black=[.012,.012,.014]
 // ── 受付。白い曲面壁、天井際の間接光、縁の光る楕円鏡。
 const room=nameRing,white=[.86,.85,.83]
 const cove=(y)=>.70+.66*Math.exp(-(2.86-y)/.26)+.08*Math.exp(-y/.6)
 const pale=p=>mul(white,cove(p[1]))
 {
  const near=p=>min(...room.map((a,i)=>edge(p[0],p[2],a,room[(i+1)%room.length])))
  s.sheet(room,0,K.gloss,p=>mul([.61,.61,.605],.84+.20*Math.exp(-near(p)/.7)),{du:.8})
  s.sheet(room,2.98,K.matte,p=>mul(white,.64+.46*Math.exp(-near(p)/.34)),{du:.45,down:1})
  let run=0
  room.forEach((a,i)=>{
   const b=room[(i+1)%room.length],len=hypot(b[0]-a[0],b[1]-a[1]),dir=unit([b[0]-a[0],b[1]-a[1]])
   const cut=(lo,hi,top)=>{const p=t=>[a[0]+dir[0]*t,a[1]+dir[1]*t]
    if(lo>0)s.wall(a,p(lo),0,2.86,K.matte,pale,{dv:.2,s:run});if(hi<len)s.wall(p(hi),b,0,2.86,K.matte,pale,{dv:.2})
    s.wall(p(lo),p(hi),top,2.86,K.matte,pale,{dv:.2})}
   if(a[1]===lining&&b[1]===lining)cut(a[0]-entrance[1],a[0]-entrance[0],2.3)
   else if(a[0]===-7.1&&b[0]===-7.1&&len>2)cut(film.c[1]-.65-a[1],film.c[1]+.65-a[1],2.3)
   else s.wall(a,b,0,2.86,K.matte,pale,{dv:.2,s:run})
   const m=[(-dir[1])*.035,dir[0]*.035]
   s.quad([[a[0],2.86,a[1]],[b[0],2.86,b[1]],[b[0]+m[0],2.98,b[1]+m[1]],[a[0]+m[0],2.98,a[1]+m[1]]],K.glow,[1.6,1.58,1.5])
   run+=len
  })
  const mirror=(c,ax)=>{ // 中心、壁に沿う向き。高さ1.02m、幅0.84m
   const [x,z]=unit(ax),n=[-z,x],p=(t,k,off)=>[c[0]+x*.42*k*cos(t)+n[0]*off,1.4+.51*k*sin(t),c[1]+z*.42*k*cos(t)+n[1]*off]
   for(let i=0;i<40;i++){
    const a=i*PI/20,b=a+PI/20
    s.quad([p(a,0,.05),p(a,0,.05),p(b,1,.05),p(a,1,.05)],K.glass,[1,1,1],{nu:1,nv:1})
    s.quad([p(a,1,.05),p(b,1,.05),p(b,1,.012),p(a,1,.012)],K.glow,[1.7,1.68,1.62])
    for(const [u,v] of [[.99,1.1],[1.1,1.24],[1.24,1.44]]){
     const tone=(q,m,X,Y)=>{const r=lerp(u,v,Y);return mul(white,cove(q[1])+.95*Math.exp(-(r-.99)/.13)*(1.44-r)/.45)}
     s.quad([p(a,u,.006),p(b,u,.006),p(b,v,.006),p(a,v,.006)],K.matte,tone,{nu:1,nv:1})
    }
   }
  }
  const w=[nameRoom[0],nameRoom[1]],dir=unit([w[1][0]-w[0][0],w[1][1]-w[0][1]])
  for(const t of [2,4.4])mirror([w[0][0]+dir[0]*t,w[0][1]+dir[1]*t],dir)
  mirror([-9,-12.3],[1,0])
  // 映像室へ折れる暗い小通路。
  for(const d of [film.c[1]-.65,film.c[1]+.65])s.wall([-7.1,d],[-6.27,d],0,2.3,K.matte,black)
  s.box(-7.1,-6.28,film.c[1]-.65,film.c[1]+.65,2.3,2.34,K.matte,black);s.box(-7.1,-6.24,film.c[1]-.65,film.c[1]+.65,-.02,.003,K.matte,[.05,.052,.055])
  // 入口の見込み。
  for(const u of [entrance[0],entrance[1]])s.wall([u,south],[u,lining],0,2.3,K.outside,[.72,.62,.51],{st:[0,.33,.5,.5]})
  s.quad([[entrance[0],2.3,south],[entrance[1],2.3,south],[entrance[1],2.3,lining],[entrance[0],2.3,lining]],K.outside,[.72,.62,.51],{st:[0,1,.4,.4]})
  s.box(entrance[0],entrance[1],lining,south+.02,-.02,.002,K.steps,[.62,.52,.44],{st:[0,1,.6,.6]})
 }
 // ── 映像室。窪んだ壁に三つの楕円扉。
 const doorAt=(k,x,off)=>at(film,gates[k]+x/rate(film,gates[k]),off)
 {
  const H=2.95,holes=[...gates.map(t=>[t-gate.half/rate(film,t),t+gate.half/rate(film,t)]),[PI-filmDoor,PI+filmDoor]]
  const arcLen=t=>5*t
  const solid=[[holes[0][1],holes[1][0]],[holes[1][1],holes[2][0]],[holes[2][1],holes[3][0]],[holes[3][1],2*PI+holes[0][0]]]
  const strip=(a,b,y,Y,off,k,c)=>s.wall(at(film,a,off),at(film,b,off),y,Y,k,c,{s:min(16,max(-7.5,arcLen(a>PI?a-2*PI:a))),st:[min(16,max(-7.5,arcLen(a>PI?a-2*PI:a))),min(16,max(-7.5,arcLen(b>PI?b-2*PI:b))),y,Y]})
  for(const [a,b] of solid){const n=Math.ceil((b-a)/.07);for(let i=0;i<n;i++)strip(a+(b-a)*i/n,a+(b-a)*(i+1)/n,0,H,0,K.film,[1,1,1])}
  strip(PI-filmDoor,PI+filmDoor,2.3,H,0,K.film,[1,1,1])
  const outer=[[.03,.03,.034],[.30,.018,.016],[.40,.27,.13]]
  gates.forEach((t0,k)=>{
   const n=20,r=rate(film,t0),yt=x=>gate.mid+gate.rise*sqrt(max(0,1-(x/gate.half)**2)),yb=x=>max(0,gate.mid-gate.rise*sqrt(max(0,1-(x/gate.half)**2)))
   for(let i=0;i<n;i++){
    const x=-gate.half*cos(PI*i/n),X=-gate.half*cos(PI*(i+1)/n),a=t0+x/r,b=t0+X/r
    const piece=(off,kk,c)=>{
     const A=at(film,a,off),B=at(film,b,off)
     const st=(y,Y)=>[arcLen(a),arcLen(b),y,Y]
     const q=(y,Y,z,Z,w)=>s.quad([[A[0],y,A[1]],[B[0],Y,B[1]],[B[0],Z,B[1]],[A[0],z,A[1]]],kk,c,{st:st(y,w)})
     // 上端までの高さで陰影を合わせるため、境の両側を縦に割る。
     for(const [f0,f1] of [[0,.35],[.35,.7],[.7,1]]){const l=(x,f)=>yt(x)+(H-yt(x))*f;s.quad([[A[0],l(x,f0),A[1]],[B[0],l(X,f0),B[1]],[B[0],l(X,f1),B[1]],[A[0],l(x,f1),A[1]]],kk,c,{nu:1,nv:1,st:[arcLen(a),arcLen(b),(l(x,f0)+l(X,f0))/2,(l(x,f1)+l(X,f1))/2]})}
     if(yb(x)>.002||yb(X)>.002)q(0,0,yb(x),yb(X),(yb(x)+yb(X))/2)
    }
    piece(0,K.film,[1,1,1]);piece(film.t,K.matte,outer[k])
    // 扉の見込みと、中ほどの引分け扉。
    for(const y of [yt,yb]){
     if(y===yb&&yb(x)<.002&&yb(X)<.002)continue
     const A=at(film,a),B=at(film,b),D=at(film,b,film.t),E=at(film,a,film.t)
     s.quad([[A[0],y(x),A[1]],[B[0],y(X),B[1]],[D[0],y(X),D[1]],[E[0],y(x),E[1]]],K.matte,mixc([.10,.10,.13],outer[k],.6))
    }
    const A=at(film,a,.09),B=at(film,b,.09)
    s.quad([[A[0],yb(x),A[1]],[B[0],yb(X),B[1]],[B[0],yt(X),B[1]],[A[0],yt(x),A[1]]],K.doors,[1,1,1],{nu:1,nv:1,st:[4*k+2+x,4*k+2+X,0,1]})
    // 四辺形の上下が斜めなので、扉の座標は頂点の実寸で書き直す。
    const d=s.data(),m=d.uv.length/2-4
    ;[[x,yb(x)],[X,yb(X)],[x,yt(x)],[X,yt(X)]].forEach(([u,y],j)=>{d.uv[(m+j)*2]=K.doors*64+8+4*k+2+u;d.uv[(m+j)*2+1]=y})
   }
   // 左の縦の灯り。
   const tone=[[1.5,1.52,1.6],[1.9,.12,.12],[1.75,1.3,.66]][k],x=-gate.half*.985
   const [a,b]=[doorAt(k,x+.02,.03),doorAt(k,x+.02,.115)]
   s.wall(a,b,.36,1.36,K.glow,tone);s.box(a[0]-.012,a[0]+.012,a[1]-.012,a[1]+.012,.36,1.36,K.glow,tone)
  })
  const floorRing=arc(film,0,0,2*PI,56).slice(0,-1)
  s.sheet(floorRing,.004,K.filmFloor,[1,1,1]);s.sheet(arc(film,.03,0,2*PI,56).slice(0,-1),3.15,K.matte,[.016,.013,.018],{down:1})
  for(let i=0;i<56;i++)s.wall(floorRing[i].map((v,j)=>v),floorRing[(i+1)%56],H,3.15,K.matte,black)
  // 中央の扉の上に出る字幕。
  const n=16,span=1.34
  for(let i=0;i<n;i++){
   const x=-span+2*span*i/n,X=-span+2*span*(i+1)/n,A=doorAt(1,x,-.012),B=doorAt(1,X,-.012),[cx,cy,w,h]=cells.sub
   g.quad([[A[0],2.42,A[1]],[B[0],2.42,B[1]],[B[0],2.685,B[1]],[A[0],2.685,A[1]]],V.white,[1.5,1.5,1.52],{st:[(cx+w*i/n)/64,(cx+w*(i+1)/n)/64,1-(cy+h)/2048,1-cy/2048]})
  }
 }
 // 道の床・天井の外形。映像室と「間」の外周をなぞる。
 const fA=d=>Math.asin((d-film.c[1])/(film.b+film.t)),mA=d=>PI-Math.asin((d-ma.c[1])/(ma.b+ma.t))
 const zone={
  n:[...arc(film,film.t,fA(splitN[1]),-.98,10),[.017,-15.6],[15.17,-15.6],...arc(ma,ma.t-.09,PI+1.25,mA(splitN[1]),10)],
  m:[...arc(film,film.t,fA(splitN[2]),fA(-8.68),8),...arc(ma,ma.t-.09,mA(-9.93),mA(splitN[2]),6)],
  s:[...arc(film,film.t,fA(-8.52),.98,10),[.017,lining],[15.17,lining],...arc(ma,ma.t-.09,PI-1.25,mA(-9.76),10)]
 }
 // 映像室の外側の壁。扉の左右を、面する道の色で閉じる。
 for(const [a,b,k,c] of [[-.985,-.856,K.black,[.006,.006,.008]],[-.494,fA(splitN[1])+.006,K.black,[.006,.006,.008]],[fA(splitN[2])-.006,-.167,K.matte,[.085,.014,.013]],[.167,fA(-8.68)+.006,K.matte,[.085,.014,.013]],[fA(-8.52)-.006,.494,K.matte,[.10,.066,.034]],[.856,.985,K.matte,[.10,.066,.034]]])
  for(let i=0;i<3;i++)s.wall(at(film,a+(b-a)*i/3,film.t),at(film,a+(b-a)*(i+1)/3,film.t),0,2.95,k,c)
 // 門の抜けの床。
 gates.forEach((t,k)=>{const q=[doorAt(k,-.74,-.02),doorAt(k,.74,-.02),doorAt(k,.74,film.t+.03),doorAt(k,-.74,film.t+.03)];s.sheet(q,.006,K.matte,[[.05,.05,.06],[.35,.02,.02],[.42,.28,.13]][k])})
 // ── 左の道。黒い鏡と縦の灯り、模型・眼鏡・アルバム。
 {
  s.sheet(zone.n,0,K.black,[.010,.010,.012]);s.sheet(zone.n,2.95,K.black,[.006,.006,.008],{down:1})
  s.wall([.02,-15.55],[15.17,-15.55],0,2.95,K.black,[.006,.006,.008]);s.wall([1.45,splitN[1]],[13.25,splitN[1]],0,2.95,K.black,[.006,.006,.008])
  s.wall([.02,-15.56],[.02,-14.5],0,2.95,K.black,[.006,.006,.008]);s.wall([15.16,-14.4],[15.16,-15.56],0,2.95,K.black,[.006,.006,.008])
  for(let i=0;i<11;i++){
   const a=2.42+1.15*i,b=2.99+1.15*i
   const free=(u,k)=>u<stands[k][0]-.05||u>stands[k][1]+.05
   if(free(a,'house')&&free(a,'album')&&a<14.2)s.box(a-.018,a+.018,-15.55,-15.49,.12,2.42,K.glow,[1.75,1.8,1.86])
   if(free(b,'glasses')&&b<12.9)s.box(b-.018,b+.018,splitN[1]-.06,splitN[1],.12,2.42,K.glow,[1.75,1.8,1.86])
  }
  // 白い三階の家の模型。背の壁へ窓の光が伸びる。
  const [u,U,d,D]=stands.house,warm=p=>{const k=Math.exp(-((p[0]-5.95)**2)/.34-((p[1]-1.35)**2)/.62);return [.035+.36*k,.026+.25*k,.017+.125*k]}
  for(const x of [u,U])s.box(x-.05,x+.05,d,D,0,2.95,K.matte,[.018,.018,.02])
  s.box(u,U,d,D,2.45,2.95,K.matte,[.014,.014,.016]);s.box(u,U,d,D,0,.56,K.matte,[.020,.017,.015])
  for(let i=0;i<12;i++){const f=i=>[u+.05+(U-u-.1)*i/12,d+.06+.30*(2*i/12-1)**2];s.wall(f(i),f(i+1),.56,2.45,K.matte,warm,{dv:.18})}
  const c=[5.95,-14.98],plaster=(p,n)=>mul([.92,.86,.74],.5+.34*max(0,n[2])+.2*max(0,n[1])),win=[2.1,1.38,.48]
  s.tube([c[0],.56,c[1]],[c[0],.93,c[1]],.014,K.metal,[.18,.17,.16]);s.box(5.72,6.18,-15.17,-14.79,.93,.955,K.matte,plaster)
  for(let i=0;i<3;i++){
   const y=.955+i*.145,h=y+.135,w=.17-.012*i
   s.box(c[0]-w,c[0]+w,c[1]-.13,c[1]+.12,y,h,K.matte,plaster);s.box(c[0]-w-.02,c[0]+w+.02,c[1]-.15,c[1]+.14,h,h+.012,K.matte,plaster)
   for(const x of [-.10,0,.10])s.box(c[0]+x-.034,c[0]+x+.034,c[1]+.119,c[1]+.124,y+.03,y+.115,K.glow,win)
   s.box(c[0]+w-.001,c[0]+w+.004,c[1]-.06,c[1]+.06,y+.03,y+.11,K.glow,win)
  }
  for(const k of [-1,1])s.quad([[c[0]-.18,1.39,c[1]+k*.16],[c[0]+.18,1.39,c[1]+k*.16],[c[0]+.18,1.53,c[1]],[c[0]-.18,1.53,c[1]]],K.matte,[.80,.73,.62])
  for(const x of [-.155,.155])s.quad([[c[0]+x,1.39,c[1]-.13],[c[0]+x,1.39,c[1]+.13],[c[0]+x,1.525,c[1]],[c[0]+x,1.525,c[1]]],K.matte,[.84,.78,.66])
  for(let i=0;i<7;i++)s.box(c[0]+.18,c[0]+.25,c[1]+.10-i*.03,c[1]+.13-i*.03,.955+i*.02,.965+i*.02,K.matte,plaster)
  for(const [x,y,w,h,k] of [[5.62,1.78,.40,.44,.07],[6.10,1.92,.50,.38,-.05],[6.18,1.42,.26,.30,.03]]){
   const z=-15.50,cell=(a,b,e,f)=>s.quad([[x+w*a,y+h*e+k*a,z+.03],[x+w*b,y+h*e+k*b,z+.03],[x+w*b,y+h*f+k*b,z+.03],[x+w*a,y+h*f+k*a,z+.03]],K.glow,[1.02,.74,.30])
   for(const a of [0,.36,.70])for(const e of [0,.53])cell(a+.02,a+.30,e+.02,e+.45)
  }
  // 吊られた丸眼鏡と二つの楕円の光。
  const [a,b,e,f]=stands.glasses,mid=(a+b)/2
  s.box(a,b,f-.03,f,0,2.95,K.matte,black);for(const x of [a,b])s.box(x-.03,x+.03,e,f,0,2.95,K.matte,[.015,.015,.017]);s.box(a,b,e,f,0,.5,K.matte,black);s.box(a,b,e,f,2.4,2.95,K.matte,black)
  for(const [x,y,r] of [[mid-.36,1.55,.2],[mid+.2,1.57,.25]])for(let i=0;i<28;i++){
   const p=(t,k)=>[x+k*(r*cos(t)+.05*sin(t)),y+k*(r*1.13*sin(t)),f-.045]
   s.quad([p(0,0),p(0,0),p((i+1)*PI/14,1),p(i*PI/14,1)],K.glow,[.52,.66,.47],{nu:1,nv:1})
  }
  for(const x of [-.052,.052])for(let i=0;i<18;i++){const p=t=>[mid+x+.040*cos(t),1.33+.037*sin(t),e+.36];s.tube(p(i*PI/9),p((i+1)*PI/9),.0032,K.metal,[.62,.52,.36],4)}
  s.tube([mid-.014,1.336,e+.36],[mid+.014,1.336,e+.36],.003,K.metal,[.62,.52,.36],4)
  for(const x of [-.092,.092]){s.tube([mid+x,1.34,e+.36],[mid+x*1.02,1.325,e+.48],.0026,K.metal,[.6,.5,.34],4);s.tube([mid+x,1.34,e+.36],[mid+x*.5,2.4,e+.36],.0008,K.matte,[.3,.3,.3],3)}
  // 開いたアルバム。貼られた写真は位置と色面のみ。
  const [p,P,q,Q]=stands.album;s.box(p,P,q,Q,0,.86,K.matte,black)
  const page=(x,X,y,Y,h,color)=>{const m=t=>[lerp(p+.13,P-.13,t),.90+.02*(1-abs(2*t-1))+h];s.quad([[m(x)[0],m(x)[1],lerp(Q-.14,q+.2,y)],[m(X)[0],m(X)[1],lerp(Q-.14,q+.2,y)],[m(X)[0],m(X)[1],lerp(Q-.14,q+.2,Y)],[m(x)[0],m(x)[1],lerp(Q-.14,q+.2,Y)]],K.glow,color)}
  page(0,.495,0,1,0,[.78,.76,.66]);page(.505,1,0,1,0,[.72,.22,.13])
  for(const r of [[.04,.27,.55,.95,[.86,.60,.18]],[.07,.24,.60,.90,[.40,.30,.24]],[.29,.46,.42,.70,[.70,.47,.36]],[.05,.22,.08,.46,[.12,.11,.09]],[.25,.45,.06,.34,[.24,.34,.18]],[.56,.72,.56,.92,[.62,.24,.16]],[.76,.96,.50,.86,[.16,.14,.20]],[.55,.74,.08,.46,[.12,.24,.25]],[.78,.95,.08,.42,[.58,.40,.20]]])page(r[0],r[1],r[2],r[3],.003,r[4])
  for(let i=0;i<15;i++)s.tube([(p+P)/2-.012,.924,lerp(Q-.16,q+.22,i/14)],[(p+P)/2+.012,.924,lerp(Q-.16,q+.22,i/14)],.004,K.metal,[.5,.5,.5],4)
 }
 // ── 中央の道。赤い折戸の列、灯る隙間、立ち上がる路面。
 {
  const [A,B]=splitS.red,at2=t=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)]
  const lights=[[2.2,-11.6,.10,scarlet],...[4.9,5.65,6.4,7.15,7.9].map(u=>[u,-11.9,.26,scarlet]),[3.55,-11.7,.20,[1,.72,.36]],[8.4,-9.4,.26,[1,.62,.22]],[10.4,-11.5,.14,scarlet],[12.3,-10.9,.13,[1,.42,.16]]]
  const red=lamps(lights,[.24,.045,.042],[.62,.30,.27]),deep=lamps(lights,[.09,.02,.02],[.5,.2,.2])
  s.sheet(zone.m,0,K.gloss,lamps(lights,[.16,.028,.026],[.62,.34,.32]),{du:.5});s.sheet(zone.m,2.95,K.gloss,deep,{du:.7,down:1})
  s.wall([1.5,splitN[2]],[13.25,splitN[2]],0,2.95,K.matte,deep,{du:.5});s.wall(A,B,0,2.95,K.matte,deep,{du:.5})
  // 北側の折戸。一枚は少し開き、奥の明るい小室がのぞく。
  const lit=[4.86,5.62,6.38,7.14,7.90]
  for(let u=2,i=0;u<12.9;i++){
   const slit=lit.some(v=>abs(v-u)<.2),w=.66
   if(slit){s.box(u-.05,u+.05,splitN[2],splitN[2]+.10,.05,2.5,K.glow,[1.75,.17,.15]);u+=.05}
   if(u>2.6&&u<3.3){
    s.box(u,u+.8,splitN[2],splitN[2]+.02,.02,2.44,K.glow,[.92,.67,.34]);s.block([u+1.02,splitN[2]+.33],[.42,.91],.35,.022,.02,2.46,K.lacquer,red)
    s.tube([u+1.12,1.03,splitN[2]+.62],[u+1.04,1.03,splitN[2]+.66],.011,K.metal,[1.05,.72,.27]);u+=1.25;continue
   }
   const skew=i%2?.05:-.05
   s.block([u+w/2,splitN[2]+.13],[1,skew],w/2-.008,.022,.02,2.5,K.lacquer,red,{du:.33,dv:.8})
   u+=w
  }
  s.box(1.75,13,splitN[2]+.0,splitN[2]+.17,2.52,2.95,K.matte,deep)
  // 南側の赤い板と展示の凹み。
  const dir=unit([B[0]-A[0],B[1]-A[1]])
  for(let t=.02;t<.985;t+=.066){const c=at2(t+.033);if(c[0]>stands.road[0]-.45&&c[0]<stands.road[1]+.42)continue;s.block([c[0]+dir[1]*.12,c[1]-dir[0]*.12],dir,.37,.022,.02,2.5,K.lacquer,red,{du:.37,dv:.8})}
  const [u,U,d,D]=stands.road,y0=.92,back=u=>lerp(A[1],B[1],(u-A[0])/(B[0]-A[0]))
  for(const x of [u,U])s.block([x,(d+back(x))/2],[0,1],(back(x)-d)/2,.04,0,2.55,K.lacquer,red)
  s.quad([[u,2.5,d],[U,2.5,d],[U,2.5,back(U)],[u,2.5,back(u)]],K.matte,[.30,.13,.12]);s.box(u,U,d,d+.05,2.3,2.95,K.lacquer,red)
  s.wall([u,d+.1],[U,d+.1],0,y0-.12,K.matte,p=>mixc([.30,.16,.06],[.05,.03,.05],p[1]))
  const n=14,curve=v=>[lerp(d-.02,back((u+U)/2)-.16,Math.pow(v,.8)),y0-.05*sin(v*PI)+1.02*max(0,v-.42)**2.1]
  for(let i=0;i<n;i++){
   const [z,y]=curve(i/n),[Z,Y]=curve((i+1)/n),q=(x,X,e=0)=>[[x,y+e,z],[X,y+e,z],[X,Y+e,Z],[x,Y+e,Z]]
   s.quad(q(u+.04,U-.04),K.matte,p=>mixc([.022,.026,.055],[.10,.115,.21],i/n));s.quad(q(u+.04,U-.04,-.014),K.matte,[.05,.05,.07])
   if(i%2)s.quad(q(8.38,8.42,.003),K.glow,[.92,.92,.9])
  }
  s.quad([[u,y0+.1,back(u)-.02],[U,y0+.1,back(U)-.02],[U,2.5,back(U)-.02],[u,2.5,back(u)-.02]],K.dusk,[.92,.92,.92],{st:[0,U-u,0,1]})
  // 路面を歩く小さな人と荷物。
  const m=curve(.17),glow=[1.25,1.05,.78];s.lathe([8.32,m[0]],[[.004,m[1]],[.010,m[1]+.03],[.016,m[1]+.062],[.007,m[1]+.072]],7,K.glow,glow);s.lathe([8.32,m[0]],[[.002,m[1]+.073],[.008,m[1]+.081],[.002,m[1]+.090]],7,K.glow,mul(glow,.7));s.box(8.342,8.362,m[0]-.006,m[0]+.006,m[1]+.002,m[1]+.028,K.glow,mul(glow,.8))
 }
 // ── 右の道。布張りの折れ壁と足元の霧。
 {
  const folds=(line,side)=>{ // 折れ壁の板。端ごとに奥の灯りが漏れる。
   const out=[]
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.6),dir=unit([b[0]-a[0],b[1]-a[1]]),m=[-dir[1]*side,dir[0]*side]
    for(let j=0;j<n;j++){const p=[a[0]+dir[0]*l*j/n,a[1]+dir[1]*l*j/n],q=[a[0]+dir[0]*l*(j+1)/n,a[1]+dir[1]*l*(j+1)/n];out.push([[p[0]+m[0]*.17,p[1]+m[1]*.17],q,m])}
   }
   return out
  }
  const all=[...folds(pleatN,1),...folds(pleatS,-1)],lights=all.map(([a,,m])=>[a[0]+m[0]*.12,a[1]+m[1]*.12,.036,amber])
  const tone=lamps(lights,[.115,.075,.036],[.80,.72,.60]),floor=lamps(lights,[.13,.085,.045],[.56,.48,.40])
  s.sheet(zone.s,0,K.gloss,floor,{du:.55});s.sheet(zone.s,2.95,K.matte,lamps(lights,[.05,.032,.016],[.42,.36,.28]),{du:.7,down:1})
  s.wall(...splitS.gold,0,2.95,K.matte,[.05,.032,.016]);s.wall([.02,lining],[15.17,lining],0,2.95,K.matte,[.05,.032,.016]);s.wall([.02,lining],[.02,-5.9],0,2.95,K.matte,[.05,.032,.016]);s.wall([15.16,lining],[15.16,-7.65],0,2.95,K.matte,[.05,.032,.016])
  // 展示の凹みで抜く板。
  const gaps=[[6.2,7.5,-1],[8.7,10.35,-1],[7.9,9.15,1]]
  for(const [a,b,m] of all){
   const side=m[1]>0?1:-1,x=(a[0]+b[0])/2,south2=b[1]>-7.6&&a[1]>-7.8&&x<13.6&&side<0
   if(gaps.some(([u,U,k])=>x>u&&x<U&&(k<0)===south2))continue
   const wash=(p,n,X)=>{const c=tone(p,n),k=1.05*Math.exp(-X*.58/.085)+.20*Math.exp(-X*.58/.3);return [c[0]+k*1.02,c[1]+k*.70,c[2]+k*.33]}
   s.wall(a,b,.02,2.5,K.linen,wash,{nu:7,dv:1.2,n:[m[0],0,m[1]]})
   const back=[a[0]-m[0]*.045,a[1]-m[1]*.045];s.wall(back,a,.02,2.5,K.matte,[.62,.44,.22]);s.box(a[0]-m[0]*.07-.012,a[0]-m[0]*.07+.012,a[1]-m[1]*.07-.012,a[1]-m[1]*.07+.012,.02,2.5,K.glow,[1.7,1.24,.62])
  }
  for(const l of [pleatN,pleatS])for(let i=1;i<l.length;i++)s.wall(l[i-1],l[i],2.5,2.95,K.matte,[.035,.024,.014])
  // 楕円扉と「間」の戸口へ、折れ壁の端をつなぐ。
  for(const [a,b] of [[[1.37,-7.68],pleatN[0]],[[.42,-6.13],pleatS[0]],[pleatN.at(-1),at(ma,mA(-9.7),ma.t)],[pleatS.at(-1),at(ma,PI*13/18,ma.t)]])s.wall(a,b,0,2.95,K.linen,tone,{du:.3,dv:.7})
  // 湿地の楕円映像。
  s.wall([6.15,-5.32],[7.55,-5.32],0,2.95,K.matte,[.016,.020,.028]);for(const x of [6.15,7.55])s.wall([x,-5.72],[x,-5.32],0,2.5,K.matte,[.03,.03,.035])
  for(let i=0;i<40;i++){const p=t=>[6.85-.44*cos(t),1.5+.62*sin(t),-5.335],a=i*PI/20,b=a+PI/20;s.quad([[6.85,1.5,-5.335],[6.85,1.5,-5.335],p(b),p(a)],K.wetland,[1.1,1.1,1.1],{nu:1,nv:1});const d=s.data(),m=d.uv.length/2-4;[[0,0],[0,0],[a],[b]].forEach((v,j)=>{const q=j<2?[0,0]:[.44*cos(v[0]),.62*sin(v[0])];d.uv[(m+j)*2]=K.wetland*64+8+q[0];d.uv[(m+j)*2+1]=q[1]})}
  // 幼い頃の部屋。机、灯り、描いた絵、籠。
  s.wall([8.65,-4.68],[10.4,-4.68],0,2.95,K.matte,p=>{const k=Math.exp(-((p[0]-9.65)**2+(p[1]-1.35)**2)/.30);return mixc([.055,.058,.066],[.62,.58,.48],k*.8)},{du:.2,dv:.2})
  for(const x of [8.65,10.4])s.wall([x,-5.72],[x,-4.68],0,2.95,K.matte,[.055,.052,.054]);s.quad([[8.65,.006,-5.72],[10.4,.006,-5.72],[10.4,.006,-4.68],[8.65,.006,-4.68]],K.matte,[.075,.070,.066])
  const oak=p=>mul([.27,.125,.058],.55+.75*Math.exp(-((p[0]-9.65)**2+(p[1]-.9)**2)/.4))
  s.box(9.02,9.98,-5.24,-4.76,.30,.76,K.wood,oak,{du:.2});s.box(8.99,10.01,-5.27,-4.73,.76,.79,K.wood,oak,{du:.2})
  for(const x of [9.06,9.94])for(const z of [-5.2,-4.8])s.lathe([x,z],[[.024,0],[.018,.10],[.032,.15],[.022,.30]],8,K.wood,[.20,.09,.045])
  for(const x of [9.26,9.74])for(const y of [.42,.62]){s.box(x-.21,x+.21,-5.252,-5.24,y-.085,y+.085,K.wood,[.30,.14,.066]);s.box(x-.04,x+.04,-5.266,-5.252,y-.008,y+.008,K.metal,[.42,.33,.17])}
  s.lathe([9.70,-4.95],[[.055,.835],[.05,.85],[.012,.87],[.012,1.05]],12,K.metal,[.66,.60,.48]);s.lathe([9.70,-4.95],[[.115,1.02],[.066,1.21]],20,K.glow,[1.85,1.68,1.28])
  s.box(9.56,9.82,-5.04,-4.85,.79,.835,K.matte,[.52,.42,.26]);for(const [x,z,w,h,c] of [[9.77,-5.10,.17,.13,[.18,.42,.54]],[9.15,-5.08,.33,.23,[.86,.79,.62]],[9.33,-5.04,.10,.08,[.80,.33,.20]],[9.19,-5.0,.09,.09,[.92,.66,.18]],[9.08,-4.88,.12,.09,[.26,.48,.24]]])s.box(x,x+w,z,z+h,.79,.796,K.matte,c)
  for(const [x,c] of [[9.40,[.30,.55,.30]],[9.28,[.85,.50,.24]]]){s.lathe([x,-4.86],[[.01,.79],[.042,.81],[.045,.85],[.02,.885]],10,K.matte,c);s.lathe([x,-4.86],[[.012,.88],[.036,.905],[.03,.94],[.004,.955]],10,K.matte,c)}
  s.lathe([10.14,-5.12],[[.10,.01],[.17,.07],[.18,.15],[.135,.24],[.13,.26]],20,K.linen,[.36,.22,.12]);s.lathe([10.14,-5.12],[[.176,.10],[.184,.125],[.182,.15]],20,K.matte,[.45,.13,.08])
  // 枝影を抜いた円板。
  s.wall([7.85,-7.62-1.3],[9.2,-7.75-1.3],0,2.5,K.matte,[.13,.125,.12]);for(const x of [7.85,9.2])s.wall([x,-8.95],[x,-8.35],0,2.5,K.matte,[.20,.15,.09]);s.box(7.85,9.2,-8.98,-8.36,0,.10,K.matte,[.04,.04,.045])
  s.tube([8.52,.1,-8.68],[8.52,1.02,-8.68],.018,K.metal,[.42,.42,.42]);const plate=(x,y,X,Y,w,W,c)=>{const l=hypot(X-x,Y-y),a=-(Y-y)/l,b=(X-x)/l,z=-8.655;s.quad([[8.52+x-a*w,1.46+y-b*w,z],[8.52+X-a*W,1.46+Y-b*W,z],[8.52+X+a*W,1.46+Y+b*W,z],[8.52+x+a*w,1.46+y+b*w,z]],K.glow,c)}
  for(let i=0;i<36;i++){const p=(t,r)=>[8.52+r*.33*cos(t),1.46+r*.45*sin(t),-8.67],a=i*PI/18,b=a+PI/18;s.quad([p(a,0),p(a,0),p(b,1),p(a,1)],K.glow,[.80,.79,.86],{nu:1,nv:1});s.quad([p(a,1),p(b,1),p(b,1.05),p(a,1.05)],K.glow,[1.5,1.48,1.5],{nu:1,nv:1})}
  const ink=[.012,.012,.016];for(const b of [[-.10,-.38,-.05,-.05,.040,.026],[-.05,-.05,.10,.17,.026,.013],[-.05,-.05,-.18,.13,.022,.010],[.02,.06,.19,.03,.014,.007],[.10,.17,.17,.29,.012,.006],[.10,.17,.0,.31,.010,.005],[-.18,.13,-.25,.17,.009,.005],[-.18,.13,-.14,.28,.009,.004],[-.27,-.24,.24,-.27,.018,.022],[-.24,-.30,.16,-.35,.022,.020]])plate(...b,ink)
  g.wall([7.88,-8.42],[9.17,-8.42],.1,2.5,V.case,[1,1,1])
  // 霧。厚みは重ねた層で持たせる。
  for(let i=0;i<(mobile?6:9);i++){const y=.05+i*(mobile?.10:.068);g.quad([[-2,y,-9.1],[3.4,y,-9.1],[3.4,y,-4.9],[-2,y,-4.9]],V.fog,[1,1,1],{st:[0,1,0,1]})}
 }
 // ── 「間」。塗り壁の重なりから灯りが漏れ、中央の水の卓へ天窓の光が落ちる。
 {
  const D=PI*2/sectors,H=2.72,open=i=>maOpen.includes(i),halo=p=>{const k=1-hypot((p[0]-ma.c[0])/ma.a,(p[2]-ma.c[1])/ma.b);return Math.exp(-max(0,k)*3/.42)}
  const base=[.25,.183,.112]
  for(let i=0;i<sectors;i++){
   const a=(i-.5)*D,b=a+D
   const wash=(p,n,X)=>{const k=1.05*Math.exp(-X*1.12/.075)+.42*Math.exp(-X*1.12/.30);const f=.93+.07*sin(p[1]*1.1);return [(base[0]+k*.86)*f,(base[1]+k*.585)*f,(base[2]+k*.32)*f]}
   if(open(i)){
    for(const t of [a,b]){const p=at(ma,t,.0),q=at(ma,t,ma.t+.02);s.wall(p,q,0,2.3,K.matte,[.19,.135,.08])}
    s.quad([at(ma,a),at(ma,b),at(ma,b,ma.t),at(ma,a,ma.t)].map(([u,d])=>[u,2.3,d]),K.matte,[.12,.085,.05])
    s.sheet([at(ma,a,-.02),at(ma,b,-.02),at(ma,b,ma.t+.02),at(ma,a,ma.t+.02)],.006,K.matte,[.16,.12,.08])
    s.wall(at(ma,a,-.02),at(ma,b,-.06),2.3,H,K.plaster,wash,{nu:9})
   }else{
    const p=at(ma,a,-.005),q=at(ma,b,-.105)
    s.wall(p,q,0,H,K.plaster,wash,{nu:12,dv:.7})
    const e=at(ma,b,-.005),f=at(ma,b,-.06);s.wall(q,e,0,H,K.matte,[.40,.28,.16]);s.box(f[0]-.012,f[0]+.012,f[1]-.012,f[1]+.012,.02,H,K.glow,[1.65,1.18,.62])
   }
   s.wall(at(ma,a,-.02),at(ma,b,-.02),H,2.9,K.matte,[.012,.010,.009])
   // 外側は面する道の色。
   const mid=i*D,k=mid>PI-1.5&&mid<PI-.36?2:abs(mid-PI)<.36?1:mid>PI&&mid<PI+1.5?0:-1
   if(k>=0){const tone=[black,[.17,.012,.012],[.24,.165,.085]][k];s.wall(at(ma,a,ma.t),at(ma,b,ma.t),open(i)?2.3:0,2.95,k?K.matte:K.black,tone)}
  }
  const ring=arc(ma,0,0,2*PI,54).slice(0,-1)
  s.sheet(ring,.004,K.maFloor,p=>{const k=halo(p);return [.185+.30*k,.142+.205*k,.096+.115*k]},{du:.45})
  // 緩く上がる天井と天窓の筒。
  const turn=well.r,inner=(t,k=0)=>{const x=(well.a-.17+k)*cos(t),z=(well.b-.17+k)*sin(t);return [well.c[0]+x*cos(turn)-z*sin(turn),well.c[1]+x*sin(turn)+z*cos(turn)]}
  const N=54,rim=t=>{let q=t;for(let i=0;i<6;i++){const p=at(ma,q);q+=Math.atan2(sin(t-Math.atan2(p[1]-ma.c[1],p[0]-ma.c[0])),cos(t-Math.atan2(p[1]-ma.c[1],p[0]-ma.c[0])))}return at(ma,q,-.01)}
  for(let i=0;i<N;i++){
   const t=i*2*PI/N,v=t+2*PI/N,a=inner(t),b=inner(v),c=rim(v+turn),d=rim(t+turn)
   s.quad([[d[0],2.9,d[1]],[c[0],2.9,c[1]],[b[0],3.14,b[1]],[a[0],3.14,a[1]]],K.plaster,(p,n,X,Y)=>mul([.30,.218,.134],.62+.66*Math.exp(-Y*2.2/.5)),{nu:1,nv:6})
   s.quad([[a[0],3.14,a[1]],[b[0],3.14,b[1]],[b[0],4.36,b[1]],[a[0],4.36,a[1]]],K.plaster,[.05,.042,.032],{nu:1,nv:2})
   // 上庭に出る丸い縁。
   const e=inner(t,.17),f=inner(v,.17),A=inner(t,.105),B=inner(v,.105),stone=[.70,.71,.67]
   s.quad([[e[0],3.8,e[1]],[f[0],3.8,f[1]],[f[0],4.30,f[1]],[e[0],4.30,e[1]]],K.outside,stone,{st:[0,.1,1,1],nu:1,nv:1})
   s.quad([[e[0],4.30,e[1]],[f[0],4.30,f[1]],[B[0],4.30,B[1]],[A[0],4.30,A[1]]],K.outside,stone,{st:[0,.1,1,1]});s.quad([[A[0],4.30,A[1]],[B[0],4.30,B[1]],[B[0],4.40,B[1]],[A[0],4.40,A[1]]],K.outside,stone,{st:[0,.1,1,1]});s.quad([[A[0],4.40,A[1]],[B[0],4.40,B[1]],[b[0],4.40,b[1]],[a[0],4.40,a[1]]],K.metal,[.62,.64,.62])
   g.quad([[well.c[0],4.405,well.c[1]],[well.c[0],4.405,well.c[1]],[b[0],4.39,b[1]],[a[0],4.39,a[1]]],V.pane,[1,1,1],{nu:1,nv:1})
  }
  // 卓。浅い水、縁、椀形の下がり、周りの砂利。
  const {a,b}=table,bowl=[[a*.34,.05],[a*.56,.12],[a*.80,.30],[a*.94,.52],[a,.70],[a,.775],[a*.975,.782]],sz=b/a
  s.lathe(table.c,bowl,44,K.matte,(p,n)=>mul([.075,.074,.072],.55+.6*p[1]),{sz});s.lathe(table.c,[[a,.70],[a+.004,.735],[a,.778],[a*.972,.780]],44,K.metal,[.15,.155,.165],{sz})
  s.sheet(arc({c:table.c,a:a*.975,b:b*.975},0,0,2*PI,44).slice(0,-1),.772,K.water,[1,1,1])
  const bed={c:table.c,a:1.06,b:1.42};s.sheet(arc(bed,0,0,2*PI,44).slice(0,-1),.018,K.gravel,[.15,.105,.064]);for(let i=0;i<44;i++){const t=i*PI/22,v=t+PI/22,q=(t,k,y)=>{const p=at(bed,t,k);return [p[0],y,p[1]]};s.quad([q(t,0,.026),q(v,0,.026),q(v,.016,.005),q(t,.016,.005)],K.metal,[.12,.11,.10])}
  // 黒い小石。撮影ごとに散り方が異なるため、中央へ集まる配列だけを合わせる。
  let seed=917;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<(mobile?70:112);i++){
   const r=.62*Math.pow(rnd(),.72)*(i%11===0?1.28:1),t=rnd()*2*PI,u=table.c[0]+r*cos(t)*.92,d=table.c[1]+r*sin(t)*1.18,w=.020+.022*rnd(),q=rnd()*PI,tint=mul([.070,.076,.082],.7+1.2*rnd())
   s.lathe([u,d],[[.002,.768],[w,.779],[w*.74,.779+w*.55],[.002,.779+w*.70]],6,K.maFloor,(p,n)=>mul(tint,.7+.9*max(0,n[1])),{sz:.62+.25*rnd(),turn:q})
  }
  // 丸太の椅子18脚。上端の張り出しと裾の広がり。
  stools.forEach(([u,d],i)=>{
   const v=.86+.22*((i*7)%5)/5,wood=(p,n)=>{const l=.21+.34*halo(p)+.10*max(0,n[1]);return [1.0*v*l*1.5,.62*v*l*1.5,.33*v*l*1.5]}
   s.lathe([u,d],[[.178,.0],[.158,.18],[.140,.375],[.158,.385],[.163,.45],[.156,.462]],16,K.wood,wood)
   s.sheet(Array.from({length:16},(_,j)=>[u+.157*cos(j*PI/8),d+.157*sin(j*PI/8)]),.462,K.wood,p=>wood(p,[0,1,0]))
  })
  // 次室へ。
  const y=ma.c[1];for(const d of [y-.6,y+.6])s.wall([19.1,d],[19.56,d],0,2.3,K.matte,[.20,.14,.085]);s.box(19.1,19.56,y-.6,y+.6,2.3,2.34,K.matte,[.12,.09,.06]);s.box(19.1,19.56,y-.6,y+.6,-.02,.003,K.gloss,[.20,.16,.13])
 }
 // ── からくり箱。木の折れ壁、文字の帯、金色の目地、縦長の版面。
 {
  const lights=[[23.3,-12.6,.42,pearl],[21.6,-7.4,.40,pearl],[25.4,-8.5,.42,pearl],[23.4,-6.6,.34,pearl],[20.6,-8.2,.20,cool],[24.2,-5.7,.24,cool],[25.6,-13.6,.30,amber],[22.2,-13.6,.30,amber],[26.6,-12,.26,amber]]
  const blush=lamps(lights,[.47,.405,.385],[.78,.70,.635]),ground=lamps(lights,[.42,.355,.335],[.60,.505,.45])
  const H=2.42,ring=puzzle
  s.sheet(ring,.0,K.gloss,ground,{du:.6});s.sheet(ring,3.15,K.matte,lamps(lights,[.20,.165,.18],[.40,.36,.38]),{du:.9,down:1})
  const spans=[]
  ring.forEach((a,i)=>{
   const b=ring[(i+1)%ring.length],gap=a[0]===b[0]&&(a[1]===-10.42||a[1]===-10.3)
   if(gap){s.wall(a,b,2.3,3.15,K.wood,blush);return}
   const l=hypot(b[0]-a[0],b[1]-a[1]),dir=unit([b[0]-a[0],b[1]-a[1]]),m=[-dir[1],dir[0]] // 室内側
   const q=(t,off=0)=>[a[0]+dir[0]*t+m[0]*off,a[1]+dir[1]*t+m[1]*off];spans.push({i,l,q,dir,m})
   s.wall(a,b,.095,H-.09,K.wood,blush,{du:.4,dv:.6,s:i*3});s.wall(q(0,.004),q(l,.004),0,.09,K.wood,blush,{s:i*3});s.wall(q(0,.003),q(l,.003),.09,.105,K.matte,black)
   s.wall(q(0,.004),q(l,.004),H-.085,H,K.wood,blush,{s:i*3+1});s.wall(q(0,.003),q(l,.003),H-.10,H-.085,K.matte,black)
   s.wall(a,b,H,3.15,K.matte,lamps(lights,[.17,.14,.15],[.44,.38,.38]),{du:.8})
  })
  const side=n=>spans.find(v=>v.i===n)
  const page=(v,t,w,y,Y,key,power=1.18)=>{ // 壁の進む向きが、室内から見た左→右
   const p=v.q(t,.014),q=v.q(t+w,.014),lo=v.q(t-.012,.01),hi=v.q(t+w+.012,.01)
   s.wall(lo,hi,y-.012,Y+.012,K.matte,[.06,.045,.035]);s.print([[p[0],y,p[1]],[q[0],y,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]]],key,power)
  }
  const seam=(v,t,T0,y,Y)=>{const p=v.q(t,.008),q=v.q(T0,.008);t===T0?s.wall(v.q(t-.008,.012),v.q(t+.008,.012),y,Y,K.glow,[1.55,1.02,.40]):s.wall(p,q,y-.008,y+.008,K.glow,[1.55,1.02,.40])}
  const grid=(v,xs,ys)=>{for(const x of xs)seam(v,x,x,.12,H-.12);for(const y of ys)seam(v,xs[0]-.3>0?xs[0]-.3:0,min(v.l,xs.at(-1)+.3),y)}
  const N1=side(2),N2=side(3),NE=side(4),E1=side(5),E2=side(7),SE=side(8),S1=side(9),SW=side(10),W1=side(11)
  page(N1,1.75,.44,.42,2.18,'y2020');page(N1,.72,.44,.42,2.18,'y2159');grid(N1,[.62,1.24,1.66,2.28],[.98,1.62])
  page(N2,1.75,.46,.30,2.14,'fall');page(N2,.55,.46,.30,2.14,'marry');grid(N2,[.45,1.10,1.65,2.30],[.24,2.2])
  page(NE,.52,.66,.92,1.76,'gandhi');grid(NE,[.48,1.22],[.87,1.81])
  page(E1,1.85,.46,.30,2.14,'du');page(E1,.55,.66,.92,1.76,'woolf');grid(E1,[.50,1.26,1.78,2.38],[.87,1.81])
  page(E2,.72,.46,.30,2.14,'goals');grid(E2,[.66,1.24],[.87,1.81])
  page(SE,1.30,.46,.30,2.14,'ali');page(SE,.30,.56,.80,1.72,'type');grid(SE,[.24,.92],[.76,1.77])
  // 高さ1.08〜1.30mの文字の帯。英文は二つの壁をまたぎ、右隣の壁に和文が続く。
  const band=(v,t0,t1,key,f0,f1)=>{const [x,y,w,h]=cells[key],p=v.q(t0,.012),q=v.q(t1,.012);s.wall(v.q(t0,.008),v.q(t1,.008),1.065,1.315,K.matte,[.05,.04,.04]);s.quad([[p[0],1.08,p[1]],[q[0],1.08,q[1]],[q[0],1.30,q[1]],[p[0],1.30,p[1]]],K.print,[1.35,1.35,1.33],{st:[(x+w*f0)/64,(x+w*f1)/64,1-(y+h)/2048,1-y/2048]})}
  const k=(S1.l-.86)/4.69
  band(S1,.86,S1.l,'bandEn',0,k);band(SW,0,SW.l,'bandEn',k,k+SW.l/4.69);band(W1,0,2.22,'bandJp',.37,1)
  {const [x,y,w,h]=cells.credit,p=W1.q(.12,.013),q=W1.q(2.2,.013);g.quad([[p[0],1.60,p[1]],[q[0],1.60,q[1]],[q[0],1.714,q[1]],[p[0],1.714,p[1]]],V.ink,[.045,.036,.034],{st:[x/64,(x+w)/64,1-(y+h)/2048,1-y/2048]})}
  // 柱と、下面が光る梁。
  s.block(pillar,[1,0],.21,.21,0,H+.05,K.wood,blush)
  const beam=(a,b)=>{const c=[(a[0]+b[0])/2,(a[1]+b[1])/2],dir=[b[0]-a[0],b[1]-a[1]],l=hypot(...dir)/2;s.block(c,dir,l,.21,H+.05,H+.36,K.wood,blush,{du:.6});s.block(c,dir,l-.05,.075,H+.042,H+.052,K.glow,[1.7,1.46,1.04])}
  for(const p of posts.slice(0,4))beam(pillar,p)
  beam(posts[4],posts[5]);beam(posts[5],posts[6])
  posts.forEach((p,i)=>{const q=i<4?pillar:posts[i===5?4:5];s.block(p,[p[0]-q[0],p[1]-q[1]],.17,.21,0,H+.05,K.wood,blush)})
  // 奥へ立つ板壁。短い帯だけが光る。
  {const [a,b]=partition,c=[(a[0]+b[0])/2,(a[1]+b[1])/2],l=hypot(b[0]-a[0],b[1]-a[1])/2,v=[b[0]-a[0],b[1]-a[1]];s.block(c,v,l,.07,0,H,K.wood,blush,{du:.4,dv:.6});s.block(c,v,l*.62,.076,1.08,1.30,K.glow,[1.2,1.2,1.18])}
  // 天井の投影機。
  for(const p of [[21.6,-9.6],[25.4,-7.2],[24.8,-12.6]]){s.block(p,[1,.4],.17,.10,2.92,3.04,K.matte,[.40,.36,.37]);s.tube([p[0],3.04,p[1]],[p[0],3.15,p[1]],.02,K.metal,[.3,.3,.3],6)}
  const [a,b]=[hand.c[1]-.70,hand.c[1]+.70];for(const d of [a,b])s.wall([27.1,d],[27.59,d],0,2.3,K.matte,[.045,.035,.034]);s.box(27.1,27.56,a,b,2.3,2.34,K.matte,black);s.box(27.1,27.6,a,b,-.02,.003,K.matte,[.075,.065,.064])
 }
 // ── 最終室。20面の鏡、14人の帯、手を差し入れる丸い開口。
 {
  const D=2*PI/facets,H=3.12
  for(let i=0;i<facets;i++){
   const a=at(hand,(i-.5)*D),b=at(hand,(i+.5)*D),open=handOpen.includes(i)
   s.wall(a,b,open?2.12:0,H,K.hand,[1,1,1])
   s.box(a[0]-.022,a[0]+.022,a[1]-.022,a[1]+.022,0,H,K.metal,[.34,.37,.42])
   if(!open){s.box(a[0]-.05,a[0]+.05,a[1]-.05,a[1]+.05,0,.07,K.metal,[.06,.06,.07])}
  }
  const ring=Array.from({length:facets},(_,i)=>at(hand,(i-.5)*D))
  s.sheet(ring,.003,K.handFloor,[1,1,1]);s.sheet(ring,H,K.handTop,[1,1,1],{down:1})
  // 階段前へ抜ける短い通路。
  const a=at(hand,2.5*D),b=at(hand,3.5*D),out=[.36,.29,.21]
  s.wall(a,[33.4,-6.28],0,2.3,K.outside,out,{st:[0,1,.1,.3]});s.wall(b,[33.4,-4.70],0,2.3,K.outside,out,{st:[0,1,.1,.3]})
  s.sheet([a,[33.4,-6.28],[33.4,-4.7],b],2.3,K.outside,out,{down:1,t:.15});s.sheet([a,[33.42,-6.28],[33.42,-4.7],b],.002,K.steps,[.42,.35,.29],{t:.25})
 }
 // ── 階段前と上庭への階段。塗り壁のくぼみに葉の作品。
 {
  const f=flight,clay=[.76,.655,.53],pave=[.66,.56,.475],W=33.4
  const light=(y)=>min(1,.18+.82*max(0,(y-2.6)/2.2))
  const lit=(a,b,y,Y,o={})=>s.wall(a,b,y,Y,K.outside,clay,{st:[0,hypot(b[0]-a[0],b[1]-a[1]),light(y),light(Y)],...o})
  const tall=(a,b,from=0)=>{for(const [y,Y] of [[0,2.6],[2.6,4.8],[4.8,7.94]])if(Y>from)lit(a,b,max(y,from),Y)}
  // 1階の溜まり。天井は2階床の下面。
  s.sheet([[W,-6.75],[f.west,-6.75],[f.west,f.foot],[f.east,f.foot],[f.east,lining],[W,lining]],0,K.steps,pave,{t:.5});s.sheet([[exit[0],lining],[exit[1],lining],[exit[1],south],[exit[0],south]],.002,K.steps,pave,{t:.75})
  lit([W,-6.75],[f.west,-6.75],0,3.24);lit([W,-6.28],[W,-6.75],0,3.24);lit([W,lining],[W,-4.7],0,3.24);s.wall([W,-4.7],[W,-6.28],2.3,3.24,K.outside,clay,{st:[0,1,.2,.3]})
  lit([exit[0],lining],[W,lining],0,3.24);lit([f.east,lining],[exit[1],lining],0,3.24);s.wall([exit[1],lining],[exit[0],lining],2.6,3.24,K.outside,clay,{st:[0,1,.3,.3]})
  for(const u of [exit[0],exit[1]])s.wall([u,south],[u,lining],0,2.6,K.outside,clay,{st:[0,.3,.6,.6]});s.quad([[exit[0],2.6,south],[exit[1],2.6,south],[exit[1],2.6,lining],[exit[0],2.6,lining]],K.outside,clay,{st:[0,1,.5,.5]})
  s.quad([[W,3.235,-6.8],[f.east,3.235,-6.8],[f.east,3.235,lining],[W,3.235,lining]],K.outside,clay,{st:[0,1,.18,.3]})
  // 踏面と蹴上げ。
  const o={st:[0,1,.5,.5]},step=(a,b,y)=>s.quad([a,b,[b[0],y,b[2]],[a[0],y,a[2]]],K.steps,mul(pave,.80),o)
  for(let j=0;j<18;j++){
   const d=f.foot-j*f.run,y=j*f.rise,Y=y+f.rise,e=j===17?f.turn[1]+.0:d-f.run,k=light(Y+.6)
   s.quad([[f.west,y,d],[f.east,y,d],[f.east,Y,d],[f.west,Y,d]],K.steps,mul(pave,.78),{st:[0,1.7,k*.7,k*.7]})
   if(j<17)s.quad([[f.west,Y,d],[f.east,Y,d],[f.east,Y,e],[f.west,Y,e]],K.steps,pave,{st:[0,1.7,k,k]})
  }
  const land=18*f.rise,q=f.turn,curve=(r,n=12)=>Array.from({length:n+1},(_,i)=>[q[0]+r*sin(i*PI/2/n),q[1]-r*cos(i*PI/2/n)]) // 北から東へ
  s.sheet([[34,f.north],...curve(f.R),[f.east,f.foot-17*f.run],[f.west,f.foot-17*f.run],[34.9,-12.6],[34.82,-12.9],[34.6,-13.12],[34.3,-13.2],[34,-13.2]],land,K.steps,pave,{t:.72})
  let y=land;const edges=[...f.risers,30.9]
  f.risers.forEach((u,i)=>{const Y=y+f.rise;s.quad([[u,y,f.north],[u,y,f.inner],[u,Y,f.inner],[u,Y,f.north]],K.steps,mul(pave,.78),{st:[0,1.7,.7,.7]});s.quad([[u,Y,f.north],[u,Y,f.inner],[edges[i+1],Y,f.inner],[edges[i+1],Y,f.north]],K.steps,pave,{st:[0,1.7,.9,.9]});y=Y})
  // 段裏。最終室の上に当たる部分は天井より上で閉じる。
  s.quad([[30.9,3.2,f.north],[33.2,3.2,f.north],[33.2,3.2,f.inner],[30.9,3.2,f.inner]],K.matte,black)
  // 壁。直進部の東壁と丸い角に八つのくぼみ。
  const path=[[f.east,lining],[f.east,q[1]],...curve(f.R).reverse(),[33.43,f.north],[30.9,f.north]]
  const marks=[]
  for(const j of [3,6,9,12,15])marks.push([f.east,f.foot-(j-.5)*f.run,j*f.rise+1.52])
  for(const t of [.30,.72,1.16]){const a=PI/2-t;marks.push([q[0]+f.R*sin(a),q[1]-f.R*cos(a),land+1.52,a])}
  const hole={w:.17,h:.23}
  const recess=(a,b,k,y)=>{ // 壁の一片を矩形にくり抜き、奥行き0.14mの箱を付ける。
   const l=hypot(b[0]-a[0],b[1]-a[1]),d=unit([b[0]-a[0],b[1]-a[1]]),m=[-d[1],d[0]],p=(t,off=0)=>[a[0]+d[0]*t+m[0]*off,a[1]+d[1]*t+m[1]*off],lo=k-hole.w,hi=k+hole.w,e=y-hole.h,E=y+hole.h
   tall(p(0),p(lo));tall(p(hi),p(l));for(const [v,V2] of [[0,e],[E,7.94]])lit(p(lo),p(hi),v,V2)
   const inner=[1.05,.80,.46],r=.14
   s.wall(p(lo,r),p(hi,r),e,E,K.glow,[.98,.86,.62]);for(const t of [lo,hi])s.wall(p(t),p(t,r),e,E,K.glow,mul(inner,.62));for(const v of [e,E])s.quad([p(lo),p(hi),p(hi,r),p(lo,r)].map(w=>[w[0],v,w[1]]),K.glow,mul(inner,v===e?.9:.5))
   // 葉。人物像は複写せず、葉脈と濃淡だけ。
   const tint=(k*10|0)%3===0?[.86,.52,.10]:[.25,.50,.12],leaf=(t,yy,h,lean)=>{const n=9;for(let i=0;i<n;i++){const s0=i/n,s1=(i+1)/n,wd=x=>.040*h/.13*sin(PI*Math.pow(x,.72)),A=x=>[t+lean*x,yy+h*x];for(const g2 of [-1,1]){const [x,y0]=A(s0),[X,Y0]=A(s1),P=(t,y)=>{const w=p(t,r-.03);return [w[0],y,w[1]]};s.quad([P(x,y0),P(x+g2*wd(s0),y0),P(X+g2*wd(s1),Y0),P(X,Y0)],K.glow,mul(tint,g2>0?.95:.72))}}s.tube([p(t,r-.03)[0],yy-.06,p(t,r-.03)[1]],[p(t,r-.03)[0],yy,p(t,r-.03)[1]],.0015,K.matte,[.20,.16,.06],4)}
   leaf(k-.05,e+.12,.20,.02);leaf(k+.06,e+.09,.16,-.02)
  }
  const straight=[lining,...marks.slice(0,5).map((m,i,a)=>i<4?(m[1]+a[i+1][1])/2:q[1])]
  marks.slice(0,5).forEach(([u,d,y],i)=>recess([u,straight[i]],[u,straight[i+1]],straight[i]-d,y))
  const cv=curve(f.R,9).reverse()
  for(let i=0;i<9;i++){const a=cv[i],b=cv[i+1],l=hypot(b[0]-a[0],b[1]-a[1]);if(i===1||i===4||i===7)recess(a,b,l/2,land+1.52);else tall(a,b)}
  tall([q[0],f.north],[33.43,f.north]);tall([33.43,f.north],[33.2,f.north],2.75);tall([33.2,f.north],[30.9,f.north],3.2);s.wall([30.9,f.north],[30.9,-15.89],upper,7.94,K.outside,clay,{st:[0,1,.9,.9]})
  // 庭側の倉庫の壁。段側は下まで、庭側は2階から。
  store.forEach((a,i)=>{const b=store[(i+1)%store.length];if(!i){tall(a,[33.2,a[1]],3.2);tall([33.2,a[1]],b,2.75)}else if(i<5)tall(a,b);else for(const [y,Y] of [[upper-.03,5.8],[5.8,7.94]])s.wall(a,b,y,Y,K.outside,clay,{st:[0,hypot(b[0]-a[0],b[1]-a[1]),.92,.92]})})
  // 吹抜けの南の腰壁。
  s.box(f.west,f.east,-6.8,-6.66,upper,4.94,K.outside,clay,{st:[0,1,.95,.95]});s.box(f.west,f.east,-6.80,-6.79,3.245,upper,K.outside,clay,{st:[0,1,.6,.6]})
  // 壁に沿う細い手すり。
  const rail=[[f.east-.075,f.foot+.25,.92]];for(let j=0;j<=17;j+=1)rail.push([f.east-.075,f.foot-j*f.run,(j+1)*f.rise+.88])
  for(let i=1;i<=8;i++){const a=i*PI/16;rail.push([q[0]+(f.R-.075)*cos(a),q[1]-(f.R-.075)*sin(a),land+.88])}
  for(const u of f.risers)rail.push([u-.15,f.north+.075,stairHeight(u-.15,-14)+.88])
  for(let i=1;i<rail.length;i++){const [a,b]=[rail[i-1],rail[i]].map(p=>[p[0],p[2],p[1]]);s.tube(a,b,.017,K.metal,[.78,.76,.71]);if(i%4===1){const n=i<19?[1,0]:i<27?[cos((i-18)*PI/16),-sin((i-18)*PI/16)]:[0,-1];s.tube([b[0],b[1]-.06,b[2]],[b[0]+n[0]*.075,b[1]-.06,b[2]+n[1]*.075],.007,K.metal,[.6,.58,.54],5);s.tube(b,[b[0],b[1]-.06,b[2]],.007,K.metal,[.6,.58,.54],5)}}
 }
 return {solid:s.data(),clear:g.data(),marks:{wellHole:Array.from({length:40},(_,i)=>{const t=i*PI/20,x=(well.a-.05)*cos(t),z=(well.b-.05)*sin(t);return [well.c[0]+x*cos(well.r)-z*sin(well.r),well.c[1]+x*sin(well.r)+z*cos(well.r)]})}}
}
