// S20 の両階で繰り返す造作。組木の板、階段、手すり、掲示、籐の台と腰掛け。
import {at,UNIT,F1,RISE,smooth,along,stepHeight} from './hall-s20-plan.js'
import {K,side} from './hall-s20-kit.js'
export const tone={
 white:{k:K.plain,c:[.93,.915,.89]},ceiling:{k:K.plain,c:[.9,.885,.86]},black:{k:K.plain,c:[.07,.063,.06]},night:{k:K.cloth,c:[.085,.078,.076]},
 oak:{k:K.oak,c:[.83,.64,.45]},tread:{k:K.veneer,c:[.84,.65,.45]},veneer:{k:K.veneer,c:[.6,.405,.255]},pale:{k:K.veneer,c:[.83,.61,.385]},dark:{k:K.veneer,c:[.36,.215,.14]},
 hammer:{k:K.hammer,c:[.83,.62,.42]},steel:{k:K.steel,c:[.74,.73,.71]},frame:{k:K.steel,c:[.27,.265,.26]},brass:{k:K.steel,c:[.72,.56,.31]},cane:{k:K.wicker,c:[.76,.55,.335]},caneDark:{k:K.wicker,c:[.5,.355,.215]},
 resin:{k:K.resin,c:[.83,.765,.745]},felt:{k:K.plain,c:[.5,.47,.44]},cloth:{k:K.cloth,c:[.93,.915,.89]}
}
export const mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t)
// 組木：上広がりの厚板を左右に振り、段ごとに半枚ずらす。すき間から灰色の下地が見える。
export function lattice(s,curve,y0,y1,toward,{off=.1,glow=0,from=0,to=1e9,skip}={}){
 const p=smooth(curve,5),n=side(p,toward),f=along(p),L=f(0).length*UNIT,w=.62,h=.458,placed=[],count=Math.floor(L/w),pitch=L/count,rows=Math.round((y1-y0)/h)
 if(glow)s.boost=(q)=>{const k=Math.exp(-Math.max(0,q[1]-y0)*1.75)*glow;return [k,k*.76,k*.41]}
 for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
  const d=(i+.5+(j%2?.5:0))*pitch
  if(d>L-.12||d<from||d>to||skip?.(d,j))continue
  const {p:[X,Y],t}=f(d/UNIT),[x,z]=at(X,Y),m=n[Math.min(n.length-1,Math.round(d/L*(p.length-1)))],sign=(i+j)%2?1:-1
  const yaw=Math.atan2(m[0],m[1])+sign*.36,y=y0+(j+.52)*h,o=off+.09
  const c=[x+m[0]*o,y,z+m[1]*o],seed=((i*37+j*91)%97)/97
  s.block(c,[.68,.545,.055],{k:K.plank,p:seed,c:mix([.8,.55,.29],[.88,.66,.4],((i*13+j*29)%11)/11)},{yaw,pitch:.17,taper:.74})
  placed.push({i,j,d,c,yaw,pitch:.17})
 }
 s.boost=null
 return placed
}
// 踏板・蹴込み・軒裏。段線は図面のまま。
// padは壁へ差し込む幅。曲線の壁と直線の段の間に隙間を残さない。
export function stairs(s,flights,landings,{under=.2,pad=[0,0]}={}){
 const out=(l,r)=>{const e=[r[0]-l[0],r[1]-l[1]],k=Math.hypot(...e)*UNIT;return [[l[0]-e[0]*pad[0]/k,l[1]-e[1]*pad[0]/k],[r[0]+e[0]*pad[1]/k,r[1]+e[1]*pad[1]/k]]}
 flights=flights.map(f=>{const q=f.left.map((l,i)=>out(l,f.right[i]));return {...f,left:q.map(p=>p[0]),right:q.map(p=>p[1])}})
 const top=tone.tread,riser={k:K.plain,c:[.93,.91,.88]}
 for(const f of flights){
  const n=f.left.length
  for(let i=0;i<n;i++){
   const y=stepHeight(f,i),a=at(...f.left[i]),b=at(...f.right[i]),e=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...e),q=[e[1]/l,-e[0]/l]
   const next=i<n-1?[f.left[i+1],f.right[i+1]]:null,g=next?at(...next[0]):null
   const sign=g&&((g[0]-a[0])*q[0]+(g[1]-a[1])*q[1])>0?-1:g?1:s.face
   s.face=sign
   const N=[q[0]*sign,0,q[1]*sign]
   s.quad([[a[0],y-RISE,a[1]],[b[0],y-RISE,b[1]],[b[0],y-.035,b[1]],[a[0],y-.035,a[1]]],N,[[0,0],[l,0],[l,RISE],[0,RISE]],riser)
   // 踏板の鼻先は2.5cm出る。
   const o=[N[0]*.025,N[2]*.025]
   s.quad([[a[0]+o[0],y-.035,a[1]+o[1]],[b[0]+o[0],y-.035,b[1]+o[1]],[b[0]+o[0],y,b[1]+o[1]],[a[0]+o[0],y,a[1]+o[1]]],N,[[0,0],[0,l],[.035,l],[.035,0]],top)
   if(!next){s.quad([[a[0]+o[0],y,a[1]+o[1]],[b[0]+o[0],y,b[1]+o[1]],[b[0],y,b[1]],[a[0],y,a[1]]],[0,1,0],[[0,0],[0,l],[.03,l],[.03,0]],top);continue}
   const h=at(...next[1])
   s.quad([[a[0]+o[0],y,a[1]+o[1]],[b[0]+o[0],y,b[1]+o[1]],[h[0],y,h[1]],[g[0],y,g[1]]],[0,1,0],[[0,0],[0,l],[.3,l],[.3,0]],top)
   const u=y-under-RISE
   s.quad([[a[0],u,a[1]],[b[0],u,b[1]],[h[0],u+RISE,h[1]],[g[0],u+RISE,g[1]]],[0,-1,0],[[0,0],[l,0],[l,.3],[0,.3]],riser)
   for(const [p,r] of [[a,g],[b,h]]){const w=[r[1]-p[1],p[0]-r[0]],k=Math.hypot(...w)||1
    s.quad([[p[0],u,p[1]],[r[0],u+RISE,r[1]],[r[0],y,r[1]],[p[0],y,p[1]]],[w[0]/k,0,w[1]/k],[[0,0],[.3,0],[.3,.3],[0,.3]],riser)}
  }
 }
 for(const {base,poly:line,walls} of landings){
  // 壁に接する頂点だけを外へ寄せる。
  const mid=line.reduce((a,p)=>[a[0]+p[0]/line.length,a[1]+p[1]/line.length],[0,0]),poly=line.map((p,i)=>{if(!walls.includes(i))return p;const e=[p[0]-mid[0],p[1]-mid[1]],k=Math.hypot(...e)*UNIT;return [p[0]+e[0]*.1/k,p[1]+e[1]*.1/k]})
  const y=F1+RISE*base
  s.level(poly,y,1,tone.oak,{angle:.6});s.level(poly,y-under-.05,-1,riser)
  poly.forEach((p,i)=>{const a=at(...p),b=at(...poly[(i+1)%poly.length]),w=[b[1]-a[1],a[0]-b[0]],l=Math.hypot(...w);if(l>.05)s.quad([[a[0],y-under-.05,a[1]],[b[0],y-under-.05,b[1]],[b[0],y,b[1]],[a[0],y,a[1]]],[w[0]/l,0,w[1]/l],[[0,0],[l,0],[l,.25],[0,.25]],riser)})
 }
}
// 階段線の片側に沿う高さ付きの線。踊り場も含める。
export function railLine(flights,name,height){
 const out=[]
 for(const f of flights)for(let i=0;i<f[name].length;i++){
  const p=f[name][i],[x,z]=at(...p);out.push({p,w:[x,stepHeight(f,i)+height,z],floor:stepHeight(f,i)})
 }
 return out
}
// 壁側の丸手すりと、裏に入る線状の灯。glowは壁に広がる光。
export function wallRail(s,glow,flights,name,toward,fine,wall){
 const base=railLine(flights,name,.9)
 // 段線の端と壁の曲線の数cmのずれを、壁の面へそろえる。
 if(wall){const c=smooth(wall,3);for(const q of base){let d=1e9,r=q.p;for(const p of c){const e=Math.hypot(p[0]-q.p[0],p[1]-q.p[1]);if(e<d){d=e;r=p}}q.p=r;const [x,z]=at(...r);q.w=[x,q.w[1],z]}}
 const n=side(base.map(q=>q.p),toward),r=base.map((q,i)=>[q.w[0]+n[i][0]*.075,q.w[1],q.w[2]+n[i][1]*.075])
 s.path(r,.021,tone.brass,fine?10:6)
 r.forEach((q,i)=>{if(i%4===1)s.tube(q,[q[0]-n[i][0]*.075,q[1]-.05,q[2]-n[i][1]*.075],.008,tone.steel,5)})
 for(let i=1;i<r.length;i++){
  const a=base[i-1].w,b=base[i].w,u=n[i-1],v=n[i],m={k:3,p:1.7,c:[.95,.76,.5],light:[1,1,1,0]}
  for(const [lift,h] of [[-.03,-.62],[-.02,.2]])
   glow.quad([[a[0]+u[0]*.03,a[1]+lift,a[2]+u[1]*.03],[b[0]+v[0]*.03,b[1]+lift,b[2]+v[1]*.03],[b[0]+v[0]*.03,b[1]+lift+h,b[2]+v[1]*.03],[a[0]+u[0]*.03,a[1]+lift+h,a[2]+u[1]*.03]],[u[0],0,u[1]],[[.5,0],[.5,0],[.5,1],[.5,1]],m)
  s.tube([r[i-1][0]-u[0]*.02,r[i-1][1]-.022,r[i-1][2]-u[1]*.02],[r[i][0]-v[0]*.02,r[i][1]-.022,r[i][2]-v[1]*.02],.008,{k:K.glow,p:1.5,c:[1,.86,.62]},4)
 }
}
// 縦桟の手すり。
export function balustrade(s,flights,name){
 const p=railLine(flights,name,0)
 s.path(p.map(q=>[q.w[0],q.w[1]+.95,q.w[2]]),.021,tone.brass,8)
 for(let i=1;i<p.length;i++){
  const a=p[i-1].w,b=p[i].w,l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(l/.115))
  for(let j=0;j<n;j++){const t=j/n,q=mix(a,b,t);s.tube([q[0],a[1]-.1,q[2]],[q[0],q[1]+.94,q[2]],.0065,tone.steel,4)}
 }
}
// 掲示を曲面に貼る。dは曲線の始点からの中心位置(m)。
export function sheet(b,curve,toward,d,y,w,h,box,m,off=.006,cols=6,flip=false){
 const p=smooth(curve,5),n=side(p,toward),f=along(p),L=f(0).length,at0=x=>{const q=f(x/UNIT),i=Math.min(n.length-1,Math.round(x/UNIT/L*(p.length-1)));return {p:at(...q.p),n:n[i],t:q.t}}
 const c=at0(d),right=c.t[0]*c.n[1]-c.t[1]*c.n[0]>0!==flip
 const row=[]
 for(let i=0;i<=cols;i++){
  const e=at0(d-w/2+w*i/cols),u=right?i/cols:1-i/cols
  row.push([0,1].map(j=>b.v([e.p[0]+e.n[0]*off,y+(j-.5)*h,e.p[1]+e.n[1]*off],[e.n[0],0,e.n[1]],[box[0]+(box[2]-box[0])*u,box[1]+(box[3]-box[1])*j],m)))
 }
 for(let i=0;i<cols;i++){b.tri(row[i][0],row[i+1][0],row[i+1][1]);b.tri(row[i][0],row[i+1][1],row[i][1])}
}
// 平らな掲示。yawは表の向き（sin,cos）。
export function card(b,c,yaw,w,h,box,m,pitch=0){
 const n=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],r=[Math.cos(yaw),0,-Math.sin(yaw)],u=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch)]
 b.quad([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[0,1,2].map(k=>c[k]+r[k]*i*w/2+u[k]*j*h/2)),n,[[box[0],box[1]],[box[2],box[1]],[box[2],box[3]],[box[0],box[3]]],m)
}
export const facing=(from,to)=>{const a=at(...from),b=at(...to);return Math.atan2(b[0]-a[0],b[1]-a[1])}
// 籐の腰掛け。
export function pouf(s,X,Y,floor,r=.235,h=.42,seg=20){
 const [x,z]=at(X,Y)
 s.lathe([x,floor,z],[[r*.8,0],[r*.97,.05],[r*1.04,h*.4],[r*1.03,h*.65],[r*.95,h*.9],[r*.8,h],[r*.35,h+.012],[.01,h+.012]],tone.cane,seg,{strands:22})
}
// 「心象の緑」の操作台。写真の二種（椀と円柱、重ねた輪）を交互に置く。
export function pedestal(s,X,Y,floor,type,seg=20){
 const [x,z]=at(X,Y),c=[x,floor,z]
 if(type)s.lathe(c,[[.165,0],[.17,.16],[.225,.2],[.235,.25],[.2,.32],[.165,.345],[.2,.39],[.232,.45],[.215,.52],[.165,.555],[.2,.6],[.245,.68],[.255,.8],[.252,.885]],tone.caneDark,seg,{strands:26})
 else s.lathe(c,[[.135,0],[.14,.42],[.13,.54],[.165,.575],[.22,.66],[.248,.77],[.25,.885]],tone.caneDark,seg,{strands:26})
 s.lathe(c,[[.252,.885],[.254,.905],[.246,.915],[.01,.915]],{k:K.satin,c:[.95,.94,.92]},seg)
}
// ── レストランの家具と食器 ──
// 図面座標の点を原点に、右・前・上(m)で置くための枠。
export function local(X,Y,yaw,floor=F1){
 const [x,z]=at(X,Y),c=Math.cos(yaw),d=Math.sin(yaw)
 return {yaw,q:(a,b,y)=>[x+c*a+d*b,floor+y,z-d*a+c*b],way:(a,b,y)=>[c*a+d*b,y,-d*a+c*b]}
}
const black={k:K.satin,c:[.06,.058,.056]},light={k:K.veneer,c:[.74,.575,.4]}
// 曲げ合板の椅子。背が座を抱き、縁は明るく内側は濃い。highは足掛けの付いた高い椅子。
export function shell(s,X,Y,to,fine,high=false){
 const {q,way}=local(X,Y,facing([X,Y],to)),h=high?.75:.45,M=fine?10:6,G=1.95,ring=[]
 for(let i=0;i<=M;i++){
  const g=-G+2*G*i/M,u=Math.sin(g),v=-Math.cos(g),top=h+.05+.27*Math.max(0,Math.cos(g*.78)),low=h-.02+.035*(g/G)**2
  ring.push([u,v,low,top])
 }
 for(let i=0;i<M;i++){
  const a=ring[i],b=ring[i+1],pt=(e,r,y)=>q(e[0]*r,.02+e[1]*r,y),n=(e,k)=>way(e[0]*k,e[1]*k,.12),t=[[a[2],i*.09],[b[2],i*.09+.09],[b[3],i*.09+.09],[a[3],i*.09]]
  s.quad([pt(a,.222,a[2]),pt(b,.222,b[2]),pt(b,.242,b[3]),pt(a,.242,a[3])],[n(a,-1),n(b,-1),n(b,-1),n(a,-1)],t,{k:K.veneer,c:[.43,.285,.18]})
  s.quad([pt(a,.236,a[2]),pt(b,.236,b[2]),pt(b,.256,b[3]),pt(a,.256,a[3])],[n(a,1),n(b,1),n(b,1),n(a,1)],t,{k:K.veneer,c:[.6,.43,.28]})
  s.quad([pt(a,.242,a[3]),pt(b,.242,b[3]),pt(b,.256,b[3]),pt(a,.256,a[3])],[0,1,0],[[0,0],[0,.1],[.014,.1],[.014,0]],light)
 }
 s.lathe(q(0,.02,0),[[.2,h-.02],[.214,h+.012],[.195,h+.036],[.01,h+.04]],{k:K.plain,c:[.72,.65,.58]},fine?14:8)
 const foot=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[a*(high?.2:.21),b*(high?.2:.21)+.01])
 for(const [a,b] of foot)s.tube(q(a*.72,b*.72,h-.02),q(a,b,0),.0105,black,fine?5:4)
 if(high)foot.forEach(([a,b],i)=>{const [c,d]=foot[(i+1)%4],k=.89;s.tube(q(a*k,b*k,.3),q(c*k,d*k,.3),.009,black,4)})
}
// 二人用の小卓。天板は写真の明るいナラ。脚は写真に写らないため、黒い一本脚の推定。
export function smallTable(s,X,Y,yaw){
 const {q}=local(X,Y,yaw)
 s.block(q(0,0,.73),[.61,.028,.61],light,{yaw});s.tube(q(0,0,.012),q(0,0,.718),.026,black,8);s.block(q(0,0,.008),[.4,.016,.4],black,{yaw})
}
// 陶器。kind は 0 藍地に白点、1 白地に藍点、2 白地に小花。
const around=r=>({strands:Math.max(6,Math.round(6.283*r/.0125))/6.28319})
const glaze=(kind,c=[1,1,1])=>({k:K.glaze,p:kind,c})
export const ware={
 // 重ねた鉢や皿。縁が1枚ごとに張り出す。
 pile(s,p,r,n,pitch,kind,seg){
  const f=[[r*.45,0]];for(let i=0;i<n;i++)f.push([r*.84,i*pitch+pitch*.12],[r,(i+1)*pitch])
  s.lathe(p,[...f,[r*.93,n*pitch],[r*.55,n*pitch-pitch*.5],[.004,n*pitch-pitch*.62]],glaze(kind),seg,around(r))
 },
 cup(s,p,r,h,kind,yaw,seg,foot){
  s.lathe(p,[[r*.72,0],[r*.96,h*.35],[r,h],[r*.93,h],[r*.86,h*.25],[.003,h*.2]],glaze(kind),seg,around(r))
  if(foot)s.lathe(p,[[r*.73,.001],[r*.985,h*.36]],{k:K.satin,c:foot},seg)
  const c=Math.cos(yaw),d=Math.sin(yaw),m={k:K.satin,c:kind?[.88,.86,.81]:[.07,.1,.27]},t=[[.95,.8],[1.45,.78],[1.6,.5],[1.35,.25],[.92,.22]].map(([a,b])=>[p[0]+c*a*r,p[1]+b*h,p[2]-d*a*r])
  s.path(t,r*.13,m,4)
 },
 pot(s,p,r,kind,yaw,seg,base){
  s.lathe(p,[[r*.62,0],[r,r*.55],[r*.98,r*.95],[r*.6,r*1.38],[r*.5,r*1.42],[r*.34,r*1.62],[.07*r,r*1.7],[.12*r,r*1.8],[.003,r*1.92]],glaze(kind),seg,around(r))
  if(base)s.lathe(p,[[r*.63,.001],[r*1.004,r*.53]],{k:K.satin,c:base},seg)
  const c=Math.cos(yaw),d=Math.sin(yaw),g=(a,b)=>[p[0]+c*a*r,p[1]+b*r,p[2]-d*a*r],m={k:K.satin,c:kind?[.88,.86,.81]:[.07,.1,.27]}
  s.tube(g(.8,.6),g(1.5,1.2),r*.14,m,5);s.path([g(-.7,1.2),g(-1.35,1.25),g(-1.6,.85),g(-1.3,.45),g(-.92,.4)],r*.085,m,4)
 },
 bottle(s,p,h,m,label,seg){
  const r=h*.122
  s.lathe(p,[[r*.9,0],[r,h*.03],[r,h*.6],[r*.42,h*.76],[r*.36,h*.95],[r*.42,h*.955],[r*.42,h],[.002,h]],m,seg)
  if(label)s.lathe(p,[[r*1.02,h*.18],[r*1.02,h*.46]],{k:K.plain,c:label},seg)
 },
 // 立て掛けた皿。yawは表の向き。
 plate(s,p,r,kind,yaw,seg,rim=[.06,.09,.3]){
  const tilt=[Math.sin(yaw),Math.cos(yaw),1.36],c=[p[0],p[1]+r*.98,p[2]]
  s.lathe(c,[[.004,0],[r*.6,.004],[r*.72,.012]],glaze(kind),seg,{...around(r*.5),tilt});s.lathe(c,[[r*.72,.012],[r*.985,.024],[r,.02],[r*.6,-.012]],{k:K.satin,c:rim},seg,{tilt})
 },
 glass(clear,p,profile,seg){clear.lathe(p,[[profile[0][0]*.9,profile[0][1]],...profile],{k:5,p:.2,c:[1,1,1]},seg)}
}
export const cupShape={tumbler:[[.027,.004],[.029,.02],[.033,.088]],wine:[[.03,.001],[.004,.008],[.004,.075],[.028,.1],[.037,.135],[.031,.185]],flute:[[.027,.001],[.004,.006],[.004,.08],[.018,.1],[.023,.21]]}
