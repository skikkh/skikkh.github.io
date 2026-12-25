// S08 館内の形状生成。座標は局所 [a,高さ,b]。色は見かけの値で渡し、部屋の明るさを頂点へ焼き込む。
import * as T from './lib/three.module.min.js'
import {world} from './hall-s08-plan.js'
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],add=(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k]
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)}
const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]
function finish(pos,uv,col,idx,mat,name){
 const g=new T.BufferGeometry()
 for(const [k,a,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
 g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1));g.computeBoundingSphere()
 const m=new T.Mesh(g,mat);m.name=name;m.userData.group=40;return m
}
// 画像を張る面
export function sheet(){
 const pos=[],uv=[],col=[],idx=[]
 return {
  quad(p,q,r,s,a,b,c,d,gain=1){const i=pos.length/3;for(const [v,t] of [[p,a],[q,b],[r,c],[s,d]]){const [x,z]=world(v[0],v[2]);pos.push(x,v[1],z);uv.push(...t);col.push(gain,gain,gain)}idx.push(i,i+1,i+2,i,i+2,i+3)},
  mesh:(mat,name)=>finish(pos,uv,col,idx,mat,name)
 }
}
export function builder(){
 const pos=[],uv=[],col=[],idx=[]
 // 面の両側から照らされ得る薄い部材が多いので、向きは絶対値で扱う。
 function shade(p,n,l){
  if(!l)return [1,1,1]
  const up=.80+.20*n[1],o=l.amb.map(v=>v*up)
  for(const [a,y,b,r,g,u] of l.spots){const x=a-p[0],h=y-p[1],z=b-p[2],d=x*x+h*h+z*z,k=Math.abs(x*n[0]+h*n[1]+z*n[2])/Math.sqrt(d+.05)*.85/(1+d*.36)+.05/(1+d*.36);o[0]+=r*k;o[1]+=g*k;o[2]+=u*k}
  return o
 }
 function vertex(p,n,c,o){
  const [x,z]=world(p[0],p[2]),k=o.kind||0;pos.push(x,p[1],z);uv.push(k,o.at||0)
  if(k===1)col.push(...c.map(Math.sqrt));else{const s=shade(p,n,o.l);col.push(...c.map((v,i)=>v*Math.sqrt(s[i])))}
 }
 function quad(p,q,r,s,c,o={}){
  const n=unit(cross(sub(q,p),sub(s,p))),fine=o.l?.spots.length?1.15:0
  const nu=fine?Math.min(14,Math.max(1,Math.ceil(Math.max(Math.hypot(...sub(q,p)),Math.hypot(...sub(r,s)))/fine))):1,nv=fine?Math.min(14,Math.max(1,Math.ceil(Math.max(Math.hypot(...sub(s,p)),Math.hypot(...sub(r,q)))/fine))):1,i=pos.length/3
  for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++)vertex(mix(mix(p,q,u/nu),mix(s,r,u/nu),v/nv),n,c,o.u===undefined?o:{...o,at:o.u*u/nu})
  for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){const a=i+v*(nu+1)+u;idx.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}
 }
 function floor(points,y,c,o={}){
  const pts=points.filter((p,i)=>{const q=points[(i+1)%points.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-4}),tri=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]),limit=o.l?.spots.length?1.3:99,n=[0,1,0]
  const cache=new Map(),at=p=>{const k=p[0].toFixed(4)+','+p[1].toFixed(4);if(!cache.has(k)){cache.set(k,pos.length/3);vertex([p[0],y,p[1]],n,c,o)}return cache.get(k)}
  const cut=(p,q,r,deep)=>{const l=[[p,q,r],[q,r,p],[r,p,q]].map(t=>[Math.hypot(t[0][0]-t[1][0],t[0][1]-t[1][1]),t]).sort((u,v)=>v[0]-u[0])[0]
   if(l[0]<=limit||!deep){idx.push(at(p),at(q),at(r));return}
   const [u,v,w]=l[1],m=[(u[0]+v[0])/2,(u[1]+v[1])/2];cut(u,m,w,deep-1);cut(m,v,w,deep-1)}
  for(const [i,j,k] of tri)cut(pts[i],pts[j],pts[k],13)
 }
 const wall=(points,y0,y1,c,o={})=>{for(let i=1;i<points.length;i++){const p=points[i-1],q=points[i];quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],c,o)}}
 function box(a,b,y0,y1,w,d,turn,c,o={}){
  const k=Math.cos(turn),s=Math.sin(turn),v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([m,n])=>[a+m*w/2*k-n*d/2*s,b+m*w/2*s+n*d/2*k])
  const flat=o.l?{...o,l:{amb:o.l.amb,spots:near(o.l.spots,[a,(y0+y1)/2,b])}}:o
  for(let i=0;i<4;i++){const p=v[i],q=v[(i+1)%4];one([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],c,flat)}
  for(const y of [y0,y1])one(...v.map(p=>[p[0],y,p[1]]),c,flat)
 }
 // 小物は一番近い光源だけで十分
 const near=(spots,p)=>spots.length<5?spots:[...spots].sort((u,v)=>dist(u,p)-dist(v,p)).slice(0,4),dist=(s,p)=>(s[0]-p[0])**2+(s[1]-p[1])**2+(s[2]-p[2])**2
 function one(p,q,r,s,c,o){const n=unit(cross(sub(q,p),sub(s,p))),i=pos.length/3;for(const v of [p,q,r,s])vertex(v,n,c,o);idx.push(i,i+1,i+2,i,i+2,i+3)}
 function cyl(p,q,r0,r1,c,o={}){
  const n=o.n||8,d=unit(sub(q,p)),x=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),z=cross(d,x),i=pos.length/3,oo=o.l?{...o,l:{amb:o.l.amb,spots:near(o.l.spots,p)}}:o
  for(let j=0;j<=n;j++){const t=j/n*Math.PI*2,m=add(x.map(v=>v*Math.cos(t)),z,Math.sin(t));vertex(add(p,m,r0),m,c,oo);vertex(add(q,m,r1),m,c,oo)}
  for(let j=0;j<n;j++){const a=i+j*2;idx.push(a,a+1,a+3,a,a+3,a+2)}
  if(o.cap)for(const [e,r] of [[p,r0],[q,r1]]){const k=pos.length/3;vertex(e,d,c,oo);for(let j=0;j<=n;j++){const t=j/n*Math.PI*2;vertex(add(e,add(x.map(v=>v*Math.cos(t)),z,Math.sin(t)),r),d,c,oo)}for(let j=0;j<n;j++)idx.push(k,k+1+j,k+2+j)}
 }
 const tube=(points,r,c,o={})=>{for(let i=1;i<points.length;i++)cyl(points[i-1],points[i],r,r,c,{n:6,...o})}
 function ball(a,y,b,rx,ry,rz,c,o={}){
  const n=o.n||10,m=Math.max(3,n>>1),i=pos.length/3,k=Math.cos(o.turn||0),s=Math.sin(o.turn||0),oo=o.l?{...o,l:{amb:o.l.amb,spots:near(o.l.spots,[a,y,b])}}:o
  for(let v=0;v<=m;v++)for(let u=0;u<=n;u++){const f=v/m*Math.PI,t=u/n*Math.PI*2,p=[Math.sin(f)*Math.cos(t),Math.cos(f),Math.sin(f)*Math.sin(t)],q=[p[0]*rx,p[1]*ry,p[2]*rz],w=unit([p[0]/rx,p[1]/ry,p[2]/rz]),g=e=>[e[0]*k-e[2]*s,e[1],e[0]*s+e[2]*k],x=g(q);vertex([a+x[0],y+x[1],b+x[2]],g(w),c,oo)}
  for(let v=0;v<m;v++)for(let u=0;u<n;u++){const p=i+v*(n+1)+u;idx.push(p,p+1,p+n+2,p,p+n+2,p+n+1)}
 }
 // 像。関節の位置は実写の姿勢から読み取った比率。前=相手の方向、右=像の左手側から見た右。
 const POSES={
  stand:{hip:[0,.96,0],chest:[0,1.34,.02],neck:[0,1.52,.02],head:[0,1.68,.04],sh:[[.19,1.45,0],[-.19,1.45,0]],el:[[.33,1.18,.02],[-.33,1.18,.02]],ha:[[.44,.92,.10],[-.44,.92,.10]],hj:[[.09,.92,0],[-.09,.92,0]],kn:[[.12,.50,.05],[-.11,.50,.03]],an:[[.13,.09,-.02],[-.13,.09,0]]},
  reach:{hip:[0,.98,.04],chest:[.02,1.36,.10],neck:[.04,1.53,.05],head:[.08,1.67,.0],sh:[[.17,1.50,.05],[-.16,1.44,.06]],el:[[.13,1.77,.03],[-.32,1.27,-.10]],ha:[[-.02,1.96,.02],[-.18,1.06,-.16]],hj:[[.08,.94,.03],[-.08,.94,.03]],kn:[[.05,.52,.10],[-.09,.52,.0]],an:[[.02,.10,-.02],[-.09,.10,-.09]]},
  seat:{hip:[0,.10,-.10],chest:[0,.47,-.02],neck:[0,.63,.03],head:[0,.78,.08],sh:[[.18,.57,0],[-.18,.57,0]],el:[[.20,.42,.27],[-.20,.42,.27]],ha:[[.13,.45,.50],[-.13,.45,.50]],hj:[[.09,.10,-.05],[-.09,.10,-.05]],kn:[[.11,.32,.32],[-.11,.32,.32]],an:[[.09,-.10,.20],[-.09,-.10,.20]],orb:[[0,.60,.56,.165]]},
  dance:{hip:[.02,.94,-.06],chest:[.0,1.24,.12],neck:[0,1.36,.26],head:[0,1.44,.40],sh:[[.20,1.32,.16],[-.20,1.32,.16]],el:[[.50,1.36,.12],[-.50,1.36,.12]],ha:[[.76,1.30,.14],[-.76,1.30,.14]],hj:[[.10,.90,-.06],[-.08,.90,-.06]],kn:[[.26,.86,.32],[-.06,.50,.12]],an:[[.02,.60,.28],[-.03,.10,-.04]],orb:[[.86,1.30,.15,.13],[-.86,1.30,.15,.13]]}
 }
 function figure(a,b,y,t,pose,scale,c,o={}){
  const f=[Math.cos(t),Math.sin(t)],r=[Math.sin(t),-Math.cos(t)],J=POSES[pose],w=([x,h,z])=>[a+(r[0]*x+f[0]*z)*scale,y+h*scale,b+(r[1]*x+f[1]*z)*scale]
  const limb=(p,q,u,v)=>{cyl(w(p),w(q),u*scale,v*scale,c,{...o,n:10})},joint=(p,q,h=1)=>{const v=w(p);ball(...v,q*scale,q*h*scale,q*scale,c,{...o,n:10})}
  const e=([x,h,z],dx,rx,ry,rz)=>{const v=w([x+dx,h,z]);ball(...v,rx*scale,ry*scale,rz*scale,c,{...o,n:14,turn:t-Math.PI/2})}
  e(J.head,0,.083,.118,.10);limb(J.neck,J.head,.052,.05)
  // 胴は上下二つの楕円とくびれ
  e(J.chest,0,.165,.20,.115);e(J.hip,0,.150,.135,.115);limb(J.hip,J.chest,.118,.128);limb(J.chest,J.neck,.12,.055)
  for(let i=0;i<2;i++){limb(J.sh[i],J.el[i],.048,.038);limb(J.el[i],J.ha[i],.037,.024);joint(J.sh[i],.062);joint(J.el[i],.040);joint(J.ha[i],.034,1.5)
   limb(J.hj[i],J.kn[i],.083,.052);limb(J.kn[i],J.an[i],.052,.030);joint(J.hj[i],.086);joint(J.kn[i],.054);joint(J.an[i],.034)
   const s=J.kn[i],k=J.an[i],m=mix(s,k,.32);e([m[0],m[1],m[2]-.022],0,.045,.10,.05);limb(k,[k[0],k[1]-.055,k[2]+.17],.030,.016)}
  for(const [x,h,z,q] of J.orb||[]){const v=w([x,h,z]);ball(...v,q*scale,q*scale,q*scale,[1.25,1.15,.98],{kind:1,n:18})}
 }
 // 不整形の置きソファ。座と背を潰した楕円で重ねる。
 function lounge(a,b,y,t,c,l,s=1,kind=0){const o={l,kind,n:12,turn:t},k=Math.cos(t),m=Math.sin(t);ball(a,y+.24*s,b,.78*s,.25*s,.52*s,c,o);ball(a-k*.12*s-m*-.34*s,y+.46*s,b-m*.12*s-k*.34*s,.62*s,.32*s,.22*s,c.map(v=>v*1.06),o)}
 function bench(a,b,y,t,len,l,line){const o={l},k=Math.cos(t),s=Math.sin(t),wood=[.50,.27,.15];box(a,b,y+.40,y+.45,len,.40,t,wood,o);for(const m of [-1,1])for(const n of [-1,1])box(a+k*m*(len/2-.05)-s*n*.16,b+s*m*(len/2-.05)+k*n*.16,y,y+.40,.06,.06,t,wood,o);if(line)box(a-s*.1,b+k*.1,y+.452,y+.458,len*.92,.018,t+.05,[1.3,.72,.3],{kind:1})}
 function arcBench(a,b,y,r,t0,t1,l){const wood=[.46,.24,.13],n=12,at=(q,t)=>[a+Math.cos(t)*q,b+Math.sin(t)*q];for(let i=0;i<n;i++){const u=t0+(t1-t0)*i/n,v=t0+(t1-t0)*(i+1)/n,p=[at(r-.2,u),at(r-.2,v),at(r+.2,v),at(r+.2,u)];for(const h of [.40,.45])one(...p.map(q=>[q[0],y+h,q[1]]),wood,{l});for(const j of [0,2])one([p[j][0],y+.40,p[j][1]],[p[j+1][0],y+.40,p[j+1][1]],[p[j+1][0],y+.45,p[j+1][1]],[p[j][0],y+.45,p[j][1]],wood,{l})}for(const t of [t0+.03,(t0+t1)/2-.03,(t0+t1)/2+.03,t1-.03])for(const q of [r-.16,r+.16])cyl([...at(q,t).slice(0,1),y,at(q,t)[1]],[at(q,t)[0],y+.4,at(q,t)[1]],.022,.03,wood,{l,n:6})}
 function chair(a,b,y,t,c,l,h=.45){const k=Math.cos(t),s=Math.sin(t),o={l};box(a,b,y+h-.07,y+h,.50,.52,t,c,o);for(let i=0;i<5;i++){const u=-1.1+i*.55,x=-Math.cos(u)*.25,z=Math.sin(u)*.27;box(a+k*x-s*z,b+s*x+k*z,y+h-.02,y+h+.36-.05*Math.abs(i-2),.05,.17,t-u,c,o)}for(const m of [-1,1])for(const n of [-1,1])cyl([a+k*m*.2-s*n*.2,y,b+s*m*.2+k*n*.2],[a+k*m*.17-s*n*.17,y+h-.06,b+s*m*.17+k*n*.17],.011,.016,[.10,.09,.085],{l,n:5})}
 function platform(a,b,y,r,h,l){const n=9,c=[.21,.21,.22],o={l},p=j=>[a+Math.cos(j/n*6.283)*r,b+Math.sin(j/n*6.283)*r];floor(Array.from({length:n},(_,j)=>p(j)),y+h,c,{l});for(let j=0;j<n;j++){const u=p(j),v=p(j+1);one([u[0],y,u[1]],[v[0],y,v[1]],[v[0],y+h,v[1]],[u[0],y+h,u[1]],c,o)}}
 function flower(a,y,b,t,s,c,o){const n=[Math.cos(t*2.3),Math.sin(t*1.7)*.7,Math.sin(t*2.3)],d=unit(n),x=unit(cross(d,[.1,1,.2])),z=cross(d,x),p=[a,y,b],i=pos.length/3;vertex(add(p,d,-s*.25),d,c.map(v=>v*.62),o);for(let j=0;j<10;j++){const u=j/10*6.283,k=j&1?s:s*.72;vertex(add(add(add(p,x,Math.cos(u)*k),z,Math.sin(u)*k),d,j&1?s*.35:0),d,c.map(v=>v*(j&1?1:.8)),o)}for(let j=0;j<10;j++)idx.push(i,i+1+j,i+1+(j+1)%10)}
 return {quad,floor,wall,box,cyl,tube,ball,figure,lounge,bench,arcBench,chair,platform,flower,count:()=>pos.length/3,mesh:(mat,name)=>finish(pos,uv,col,idx,mat,name)}
}
