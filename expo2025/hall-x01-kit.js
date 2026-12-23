// X01 専用の形状組立。面ごとに独立した頂点を持ち、uv.x を仕上げの番号に使う（0未満は通常材）。
import * as T from './lib/three.module.min.js'
export const tone=c=>[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]
export function random(seed){
 return ()=>{
  seed=seed+0x6d2b79f5|0
  let t=Math.imul(seed^seed>>>15,1|seed)
  t=t+Math.imul(t^t>>>7,61|t)^t
  return ((t^t>>>14)>>>0)/4294967296
 }
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
export function smooth(line,closed=false,parts=4){
 const n=line.length,at=i=>closed?line[(i+n)%n]:line[Math.max(0,Math.min(n-1,i))],out=[]
 for(let i=0;i<(closed?n:n-1);i++)for(let k=0;k<parts;k++){
  const t=k/parts,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)]
  out.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))
 }
 if(!closed)out.push(line[n-1])
 return out
}
export function walk(line,gap,start=0,end=0){
 const total=line.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-line[i][0],p[1]-line[i][1]),0),out=[]
 const n=Math.max(1,Math.round((total-start-end)/gap))
 for(let k=0;k<=n;k++){
  let s=start+(total-start-end)*k/n,i=1
  for(;i<line.length-1;i++){const l=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);if(s<=l)break;s-=l}
  const a=line[i-1],b=line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  out.push({x:a[0]+(b[0]-a[0])*s/l,z:a[1]+(b[1]-a[1])*s/l,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l})
 }
 return out
}
export class Kit{
 constructor(){this.P=[];this.C=[];this.U=[];this.J=[]}
 face(pts,col,uv){
  const k=this.P.length/3
  pts.forEach((p,i)=>{
   this.P.push(p[0],p[1],p[2])
   const c=Array.isArray(col[0])?col[i]:col
   this.C.push(c[0],c[1],c[2])
   const u=uv?Array.isArray(uv[0])?uv[i]:uv:[-1,0]
   this.U.push(u[0],u[1])
  })
  for(let i=2;i<pts.length;i++)this.J.push(k,k+i-1,k+i)
 }
 box(x,y,z,w,h,d,col,yaw=0,uv){
  const c=Math.cos(yaw),s=Math.sin(yaw),q=(i,j,k)=>[x+i*w/2*c+k*d/2*s,y+j*h/2,z-i*w/2*s+k*d/2*c]
  for(const f of [[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])this.face(f.map(v=>q(...v)),col,uv)
 }
 pipe(a,b,r,col,n=6,uv,r2=r,caps=true){
  const d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u)
  const ring=(p,r)=>Array.from({length:n},(_,i)=>{const t=i*Math.PI*2/n;return p.map((q,k)=>q+r*(u[k]*Math.cos(t)+v[k]*Math.sin(t)))})
  const s=ring(a,r),e=ring(b,r2)
  for(let i=0;i<n;i++)this.face([s[i],s[(i+1)%n],e[(i+1)%n],e[i]],col,uv)
  if(caps){this.face([...s].reverse(),col,uv);this.face(e,col,uv)}
 }
 rail(points,r,col,n=6){
  for(let i=1;i<points.length;i++)this.pipe(points[i-1],points[i],r,col,n,undefined,r,i===1||i===points.length-1)
 }
 ellipsoid(x,y,z,a,b,c,col,uv,n=12,m=8,lo=0,hi=1){
  const q=(i,j)=>{const t=i*Math.PI*2/n,s=Math.PI*(lo+(hi-lo)*j/m);return [x+a*Math.sin(s)*Math.cos(t),y+b*Math.cos(s),z+c*Math.sin(s)*Math.sin(t)]}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const f=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)]
   if(lo===0&&j===0)f.splice(1,1)
   else if(hi===1&&j===m-1)f.pop()
   this.face(f,col,uv)
  }
 }
 // 平らな区画。縁からの距離を uv.y に入れ、砂利や土の境をちぎれた形にする。
 area(ring,y,col,tag,rim=.45){
  const n=ring.length,pts=ring.map(p=>new T.Vector2(p[0],p[1]))
  const way=T.ShapeUtils.area(pts)>0?1:-1
  const inner=ring.map((p,i)=>{
   const a=ring[(i+n-1)%n],b=ring[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1
   return [p[0]-way*dz/l*rim,p[1]+way*dx/l*rim]
  })
  for(let i=0;i<n;i++){
   const k=(i+1)%n
   this.face([[ring[i][0],y,ring[i][1]],[ring[k][0],y,ring[k][1]],[inner[k][0],y,inner[k][1]],[inner[i][0],y,inner[i][1]]],col,[[tag,0],[tag,0],[tag,rim],[tag,rim]])
  }
  for(const t of T.ShapeUtils.triangulateShape(inner.map(p=>new T.Vector2(p[0],p[1])),[]))this.face(t.map(i=>[inner[i][0],y,inner[i][1]]),col,[tag,rim])
 }
 band(line,half,y,col,tag){
  const at=line.map((p,i)=>{
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1
   return w=>[p[0]-dz/l*w,y,p[1]+dx/l*w]
  })
  for(let i=1;i<line.length;i++)for(const s of [-1,1])
   this.face([at[i-1](0),at[i](0),at[i](s*half),at[i-1](s*half)],col,[[tag,half],[tag,half],[tag,0],[tag,0]])
 }
 // 線画の文字。a: 左下の点、u: 右向き、v: 上向き。t は厚み（0なら片面の印刷）。
 text(string,a,u,v,size,weight,col,uv,t=0,align=0){
  let w=0
  for(const c of string)w+=(glyphs[c]?.[0]??.4)+.2
  let x=-align*(w-.2)*size
  const nrm=unit(cross(u,v))
  for(const c of string){
   const g=glyphs[c]
   if(g)for(const line of g[1])this.stroke(line.map(([i,j])=>[x+i*size,j*size]),a,u,v,nrm,weight*size,col,uv,t)
   x+=((g?.[0]??.4)+.2)*size
  }
  return (w-.2)*size
 }
 stroke(line,a,u,v,nrm,w,col,uv,t){
  const p=(q,h)=>a.map((o,k)=>o+u[k]*q[0]+v[k]*q[1]+nrm[k]*h)
  for(let i=1;i<line.length;i++){
   const s=line[i-1],e=line[i],l=Math.hypot(e[0]-s[0],e[1]-s[1])||1,dx=(e[0]-s[0])/l*w/2,dy=(e[1]-s[1])/l*w/2,k=.72
   const c=[[s[0]-dx*k-dy,s[1]-dy*k+dx],[s[0]-dx*k+dy,s[1]-dy*k-dx],[e[0]+dx*k+dy,e[1]+dy*k-dx],[e[0]+dx*k-dy,e[1]+dy*k+dx]]
   this.face(c.map(q=>p(q,t/2)),col,uv)
   if(t){
    this.face(c.map(q=>p(q,-t/2)).reverse(),col,uv)
    for(let j=0;j<4;j++)this.face([p(c[j],-t/2),p(c[(j+1)%4],-t/2),p(c[(j+1)%4],t/2),p(c[j],t/2)],col,uv)
   }
  }
 }
 geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.U,2))
  g.setIndex(this.P.length/3>65535?new T.Uint32BufferAttribute(this.J,1):new T.Uint16BufferAttribute(this.J,1))
  g.computeBoundingSphere()
  return g
 }
}
const arc=(x,y,rx,ry,from,to,n=8)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)*Math.PI/180;return [x+rx*Math.cos(t),y+ry*Math.sin(t)]})
const bowl=arc(.27,.33,.25,.31,0,360,14)
// 字幅と画。大文字の高さを1とする。漢字は枠に合わせた線の骨格。
export const glyphs={
 ' ':[.2,[]],
 '0':[.56,[arc(.28,.5,.26,.48,0,360,16)]],
 '1':[.34,[[[.04,.76],[.24,.98],[.24,0]]]],
 '2':[.56,[[...arc(.28,.7,.25,.27,165,-35,9),[.03,.03],[.54,.03]]]],
 '3':[.56,[[...arc(.27,.73,.23,.24,150,-90,9)],[...arc(.27,.26,.26,.25,90,-150,9)]]],
 '4':[.6,[[[.44,0],[.44,.98],[.03,.27],[.59,.27]]]],
 '5':[.56,[[[.5,.96],[.11,.96],[.07,.54],...arc(.27,.33,.26,.31,125,-145,10)]]],
 '6':[.56,[[...arc(.28,.32,.25,.3,0,360,14)],[[.45,.97],[.2,.72],[.04,.36]]]],
 '7':[.54,[[[.02,.96],[.52,.96],[.2,0]]]],
 '8':[.56,[arc(.28,.74,.21,.23,0,360,12),arc(.28,.26,.26,.25,0,360,14)]],
 '9':[.56,[arc(.28,.68,.25,.3,0,360,14),[[.52,.64],[.36,.28],[.11,.03]]]],
 '/':[.36,[[[.02,-.08],[.34,1.06]]]],
 '-':[.32,[[[.03,.36],[.29,.36]]]],
 a:[.54,[arc(.26,.33,.24,.31,0,360,14),[[.5,.66],[.5,.02]]]],
 b:[.55,[bowl,[[.04,1],[.04,.02]]]],
 c:[.5,[arc(.28,.33,.25,.31,48,312,12)]],
 d:[.55,[bowl,[[.51,1],[.51,.02]]]],
 e:[.54,[[[.03,.35],[.51,.35],...arc(.27,.33,.24,.31,4,316,12)]]],
 g:[.55,[bowl,[[.51,.66],[.51,-.08],...arc(.27,-.1,.24,.2,0,-150,7)]]],
 h:[.52,[[[.05,1],[.05,.02]],[[.05,.42],...arc(.26,.42,.21,.22,170,0,7),[.47,.02]]]],
 i:[.14,[[[.07,.64],[.07,.02]],[[.07,.86],[.07,.93]]]],
 n:[.52,[[[.05,.65],[.05,.02]],[[.05,.42],...arc(.26,.42,.21,.22,170,0,7),[.47,.02]]]],
 o:[.54,[bowl]],
 p:[.55,[bowl,[[.04,.65],[.04,-.3]]]],
 r:[.34,[[[.05,.65],[.05,.02]],arc(.27,.38,.22,.26,175,80,5)]],
 s:[.46,[[...arc(.23,.49,.18,.155,40,270,8),...arc(.23,.18,.2,.155,90,-140,8)]]],
 t:[.36,[[[.16,.9],[.16,.14],...arc(.27,.14,.11,.12,190,285,4)],[[.01,.64],[.34,.64]]]],
 u:[.52,[[[.05,.65],[.05,.25],...arc(.26,.25,.21,.23,180,350,7)],[[.47,.65],[.47,.02]]]],
 v:[.5,[[[.02,.65],[.25,.03],[.48,.65]]]],
 x:[.48,[[[.03,.65],[.45,.02]],[[.45,.65],[.03,.02]]]],
 y:[.5,[[[.02,.65],[.26,.05]],[[.48,.65],[.2,-.28],[.04,-.28]]]],
 B:[.64,[[[.06,.02],[.06,.98],[.34,.98],...arc(.34,.75,.2,.23,90,-90,7),[.06,.52]],[[.34,.52],...arc(.35,.27,.24,.25,90,-90,7),[.06,.02]]]],
 C:[.74,[arc(.4,.5,.35,.48,46,314,14)]],
 E:[.56,[[[.52,.98],[.06,.98],[.06,.02],[.53,.02]],[[.06,.52],[.47,.52]]]],
 N:[.72,[[[.06,0],[.06,.98],[.65,.02],[.65,1]]]],
 '出':[1,[[[.5,1],[.5,.04]],[[.17,.82],[.17,.53],[.83,.53],[.83,.82]],[[.1,.36],[.1,.04],[.9,.04],[.9,.36]]]],
 '口':[1,[[[.14,.86],[.14,.08],[.86,.08],[.86,.86],[.14,.86]]]],
 '入':[1,[[[.34,.93],[.5,.9],[.47,.55],[.3,.25],[.06,.04]],[[.49,.62],[.66,.28],[.95,.04]]]],
 '止':[1,[[[.52,.95],[.52,.06]],[[.52,.56],[.86,.56]],[[.22,.62],[.22,.06]],[[.04,.06],[.96,.06]]]],
 '進':[1,[[[.13,.93],[.23,.8]],[[.05,.6],[.21,.6],[.21,.24],[.04,.06]],[[.21,.24],[.36,.08],[.6,.04],[.97,.04]],[[.5,.97],[.34,.64]],[[.42,.78],[.42,.18]],[[.42,.78],[.93,.78]],[[.42,.58],[.9,.58]],[[.42,.38],[.9,.38]],[[.42,.18],[.95,.18]],[[.67,.97],[.67,.18]]]],
 '禁':[1,[[[.04,.84],[.47,.84]],[[.25,.98],[.25,.52]],[[.25,.82],[.05,.57]],[[.25,.82],[.45,.6]],[[.53,.84],[.96,.84]],[[.75,.98],[.75,.52]],[[.75,.82],[.55,.6]],[[.75,.82],[.95,.57]],[[.22,.45],[.78,.45]],[[.06,.29],[.94,.29]],[[.5,.29],[.5,.02],[.4,.05]],[[.28,.2],[.11,.05]],[[.71,.2],[.89,.05]]]],
 // 言葉の丘で読めた一文字（デーヴァナーガリーの क と ी）。線の骨格だけを写した。
 'की':[1.05,[[[0,.92],[1.04,.92]],[[.4,.92],[.4,.05]],arc(.22,.5,.17,.17,30,330,9),[[.4,.6],...arc(.56,.56,.15,.16,130,-70,8)],[[.92,.92],[.92,.05]],arc(.68,.96,.25,.2,10,170,7)]]
}
