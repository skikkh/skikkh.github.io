// アリーナ北の販売車の組立部品。形は (a, y, c) で受け取り、会場の座標へ置く。
// 昼夜の光・影・天候は会場共通の材質（light.material の印刷面）をそのまま使い、
// 面の仕上げと、車体・庇による空の遮り、周りの映り込み、車内と庇の灯だけを足す。1つの材質を全部の部品で共有する。
import * as T from './lib/three.module.min.js'
import {air,shade as sunShade,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
import {X0,Z0,UX,UZ,toWorld,cars} from './b27-truck-plan.js'
const {PI,cos,sin,hypot,min,max,abs,floor,ceil,round}=Math,tau=2*PI,APRON=2.2
// 面の種類。metal は細かい筋のある銀、steel は磨いた銀、vinyl は張った樹脂の布。20番台は印刷。23は切り抜き、24は波板に貼った印刷。
export const K={paint:0,metal:1,rubber:2,wood:3,cloth:4,lamp:5,glass:6,rib:7,ply:8,plain:9,steel:10,vinyl:11,print:20,banner:21,cut:23,wrap:24}
export function kit(mobile){
 let P=[],UV=[],C=[],N=[],S=[],I=[],marks=[],cover=0
 const parts=[],ground=[],prints=[]
 let M=[0,0,1,0],seed=52
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const place=(a,c)=>[M[0]+a*M[2]-c*M[3],M[1]+a*M[3]+c*M[2]]
 // その場所の座標と向きで組む。angle は a 軸の向き（u から v へ）。
 function at(a,c,angle,fn){
  const prev=M,[u,v]=place(a,c),x=cos(angle),y=sin(angle)
  M=[u,v,prev[2]*x-prev[3]*y,prev[3]*x+prev[2]*y];fn();M=prev
 }
 const onCar=(id,fn)=>at(cars[id].u,cars[id].v,cars[id].turn+PI,fn)
 // 空の見えない所ほど暗くする。0〜1。
 function shade(v,fn){const p=cover;cover=v;fn();cover=p}
 function push(p,t,k,s,n){
  const [x,z]=toWorld(...place(p[0],p[2])),u=n[0]*M[2]-n[2]*M[3],v=n[0]*M[3]+n[2]*M[2]
  P.push(x,p[1],z);UV.push(t[0],t[1]);C.push(k>>16&255,k>>8&255,k&255);S.push(s,round(255*(p[3]??cover)))
  N.push(round(127*(u*UX-v*UZ)),round(127*n[1]),round(127*(u*UZ+v*UX)))
 }
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=hypot(...v)||1;return v.map(o=>o/l)}
 // 点は [a, y, c, 暗さ?]。uv を省くと実寸。
 function face(list,k,s=0,uv=null,ns=null){
  const n=P.length/3,[a,b,c]=list,d=list[3],m=ns?null:unit(cross(sub(b,a),sub(d??c,a)))
  if(!uv){const w=hypot(...sub(b,a)),h=hypot(...sub(d??c,d?a:b));uv=[[0,0],[w,0],[w,h],[0,h]]}
  list.forEach((p,i)=>push(p,uv[i],Array.isArray(k)?k[i]:k,s,ns?ns[i]:m))
  for(let i=2;i<list.length;i++)I.push(n,n+i-1,n+i)
 }
 // open は省く面。t 上、b 下、n 客側、f 奥、l 左、r 右。
 function box(a0,a1,y0,y1,c0,c1,k,s=0,open=''){
  const f=(o,...p)=>{if(!open.includes(o))face(p,k,s)}
  f('n',[a0,y0,c1],[a1,y0,c1],[a1,y1,c1],[a0,y1,c1]);f('f',[a1,y0,c0],[a0,y0,c0],[a0,y1,c0],[a1,y1,c0])
  f('l',[a0,y0,c0],[a0,y0,c1],[a0,y1,c1],[a0,y1,c0]);f('r',[a1,y0,c1],[a1,y0,c0],[a1,y1,c0],[a1,y1,c1])
  f('t',[a0,y1,c1],[a1,y1,c1],[a1,y1,c0],[a0,y1,c0]);f('b',[a0,y0,c0],[a1,y0,c0],[a1,y0,c1],[a0,y0,c1])
 }
 // 木の部材。繊維を一番長い向きへ通し、部材ごとに木目をずらす。
 function timber(a0,a1,y0,y1,c0,c1,k,s=K.wood,open=''){
  const d=[a1-a0,y1-y0,c1-c0],m=d.indexOf(max(...d)),o=rand()*40,p=rand()*9,lo=[a0,y0,c0],hi=[a1,y1,c1]
  const one=(tag,i,j,f,v,flip)=>{
   if(open.includes(tag))return
   const e=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>{const r=[0,0,0];r[f]=v;r[i]=s?hi[i]:lo[i];r[j]=t?hi[j]:lo[j];return r}),g=i===m?i:j===m?j:i,c=g===i?j:i
   if(flip)e.reverse();face(e,k,s,e.map(r=>[r[c]-lo[c]+p,r[g]-lo[g]+o]))
  }
  one('n',0,1,2,c1);one('f',0,1,2,c0,1);one('l',2,1,0,a0);one('r',2,1,0,a1,1);one('t',0,2,1,y1,1);one('b',0,2,1,y0)
 }
 // 側面の輪郭 poly（[a, y]、客側から見て左回り）を c0 から c1 まで押し出す。lean(a,y) は屋根側の絞り。
 function extrude(poly,c0,c1,k,s=0,{lean=()=>0,rim=true,near=true,far=true,skip=[],smooth=.5}={}){
  const q=poly.map(([a,y])=>[[a,y,c0+lean(a,y)],[a,y,c1-lean(a,y)]]),n=poly.length
  const tri=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[])
  for(const [x,y,z] of tri){
   const flip=(poly[y][0]-poly[x][0])*(poly[z][1]-poly[x][1])-(poly[y][1]-poly[x][1])*(poly[z][0]-poly[x][0])<0,o=flip?[x,z,y]:[x,y,z]
   if(near)face(o.map(i=>q[i][1]),k,s,o.map(i=>poly[i]));if(far)face([o[2],o[1],o[0]].map(i=>q[i][0]),k,s,[o[2],o[1],o[0]].map(i=>poly[i]))
  }
  if(!rim)return
  const edge=poly.map((p,i)=>{const e=poly[(i+1)%n];return unit([e[1]-p[1],p[0]-e[0],0])})
  poly.forEach((p,i)=>{
   if(skip.includes(i))return
   const j=(i+1)%n,b=edge[(i+n-1)%n],f=edge[j],m=edge[i],mix=(o)=>o[0]*m[0]+o[1]*m[1]>smooth?unit([o[0]+m[0],o[1]+m[1],0]):m
   const A=mix(b),B=mix(f);face([q[i][1],q[i][0],q[j][0],q[j][1]],k,s,null,[A,A,B,B])
  })
 }
 // 平面の輪郭 poly（[a, c]）を y0 から y1 まで立ち上げる。
 function slab(poly,y0,y1,k,s=0,{top=true,bottom=true,smooth=.5}={}){
  let area=0;poly.forEach(([a,c],i)=>{const [x,z]=poly[(i+1)%poly.length];area+=a*z-x*c})
  if(area>0)poly=[...poly].reverse()
  const n=poly.length,tri=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[])
  for(const t of tri){
   const [p,q,r]=t.map(i=>poly[i]),up=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])<0,o=up?t:[t[0],t[2],t[1]]
   if(top)face(o.map(i=>[poly[i][0],y1,poly[i][1]]),k,s,o.map(i=>poly[i]));if(bottom)face([o[0],o[2],o[1]].map(i=>[poly[i][0],y0,poly[i][1]]),k,s,[o[0],o[2],o[1]].map(i=>poly[i]))
  }
  const edge=poly.map((p,i)=>{const e=poly[(i+1)%n];return unit([p[1]-e[1],0,e[0]-p[0]])})
  poly.forEach((p,i)=>{
   const j=(i+1)%n,m=edge[i],mix=o=>o[0]*m[0]+o[2]*m[2]>smooth?unit([o[0]+m[0],0,o[2]+m[2]]):m,A=mix(edge[(i+n-1)%n]),B=mix(edge[j]),e=poly[j]
   face([[p[0],y0,p[1]],[e[0],y0,e[1]],[e[0],y1,e[1]],[p[0],y1,p[1]]],k,s,null,[A,B,B,A])
  })
 }
 // 軸 w に沿って回した形。profile は [軸方向, 半径, 色?, 種類?]。
 function spin(o,w,profile,k,s=0,seg=12){
  if(mobile&&seg>10)seg=max(8,round(seg*.66))
  w=unit(w);const h=abs(w[1])>.9?[1,0,0]:[0,1,0],u=unit(cross(w,h)),v=cross(w,u)
  const dir=i=>{const t=tau*i/seg;return [0,1,2].map(j=>cos(t)*u[j]+sin(t)*v[j])},pt=(p,i)=>{const d=dir(i);return o.map((x,j)=>x+w[j]*p[0]+d[j]*p[1])}
  for(let j=1;j<profile.length;j++){
   const p=profile[j-1],e=profile[j],c=e[2]??k,f=e[3]??s,x=e[0]-p[0],r=e[1]-p[1],l=hypot(x,r)||1
   const n=i=>{const d=dir(i);return unit([0,1,2].map(m=>d[m]*x/l-w[m]*r/l))}
   // 隣り合う帯の端を共有する。段の法線の切替と、円周のUVの継ぎ目は分離する。
   if(p[1]>=1e-5&&e[1]>=1e-5){
    for(let i=0;i<=seg;i++){
     const b=P.length/3,d=n(i)
     push(pt(p,i),[i/seg,p[0]],c,f,d);push(pt(e,i),[i/seg,e[0]],c,f,d)
     if(i)I.push(b-2,b,b+1,b-2,b+1,b-1)
    }
   }else for(let i=0;i<seg;i++){
    const a=pt(p,i),b=pt(p,i+1),g=pt(e,i+1),q=pt(e,i),t=[[i/seg,p[0]],[(i+1)/seg,p[0]],[(i+1)/seg,e[0]],[i/seg,e[0]]]
    if(e[1]<1e-5)face([a,b,q],c,f,t.slice(0,3),[n(i),n(i+1),n(i+.5)])
    else face([a,g,q],c,f,[t[0],t[2],t[3]],[n(i+.5),n(i+1),n(i)])
   }
  }
 }
 const lathe=(a,c,profile,k,s,seg)=>spin([a,0,c],[0,1,0],profile,k,s,seg)
 // 2点を結ぶ丸棒。
 function rod(p,e,r,k,s=K.metal,seg=6,r1=r,caps=false){
  const d=sub(e,p),l=hypot(...d);spin(p,d,caps?[[0,0],[0,r],[l,r1],[l,0]]:[[0,r],[l,r1]],k,s,seg)
 }
 const pipe=(list,r,k,s,seg)=>{for(let i=1;i<list.length;i++)rod(list[i-1],list[i],r,k,s,seg)}
 // 2点を結ぶ角材。w は横、h は縦の太さ。
 function beam(p,e,w,h,k,s=0){
  const d=unit(sub(e,p)),side=unit(cross(d,abs(d[1])>.95?[1,0,0]:[0,1,0])),up=cross(side,d)
  const c=o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>o.map((v,j)=>v+side[j]*x*w/2+up[j]*y*h/2)),A=c(p),B=c(e)
  for(let i=0;i<4;i++){const j=(i+1)%4;face([A[i],B[i],B[j],A[j]],k,s)}
  face([...A],k,s);face([...B].reverse(),k,s)
 }
 // 印刷面。寸法（画素）と描き方だけを預かり、近づいたときに1枚の画布へ描く。
 function print(w,h,draw){const r={w:round(w),h:round(h),draw};prints.push(r);return r}
 function stamp(list,r,s=K.print,k=0xffffff,uv=[[0,0],[1,0],[1,1],[0,1]],ns=null){
  const n=S.length/2;face(list,k,s,uv,ns);for(let i=0;i<list.length;i++)marks.push([n+i,r])
 }
 // 縦に貼る表示。a0 は読む人の左、c は客側へ向く面の位置。back は裏の色。
 function board(a0,a1,y0,y1,c,r,s=K.print,back){
  stamp([[a0,y0,c],[a1,y0,c],[a1,y1,c],[a0,y1,c]],r,s)
  if(back!==undefined)face([[a1,y0,c-.004],[a0,y0,c-.004],[a0,y1,c-.004],[a1,y1,c-.004]],back,K.cloth)
 }
 // 布の幕。風と自重の皺を縦横に細かく分ける。sag は面の出入り、wide は折り込まずに見える横幅の割合。
 function banner(p,ink,s,back,{nx=5,ny=5,sag=()=>0,drop=()=>0,wide=1,ridges=[]}={}){
  if(mobile){nx=max(2,round(nx*.6));ny=max(2,round(ny*.6))}
  const [a,b,c,d]=p,at2=(x,y)=>{const o=[0,1,2].map(j=>(a[j]*(1-x)+b[j]*x)*(1-y)+(d[j]*(1-x)+c[j]*x)*y),n=unit(cross(sub(b,a),sub(d,a))),e=sag(x,y),g=drop(x,y);return o.map((v,j)=>v+n[j]*e-(j===1?g:0))}
  const nr=(x,y)=>{const e=.02;return unit(cross(sub(at2(min(1,x+e),y),at2(max(0,x-e),y)),sub(at2(x,min(1,y+e)),at2(x,max(0,y-e)))))}
  // 留め具のそばほど細かく刻む。皺は同じ印刷面を曲げ、表裏の対応する点を一度だけ作る。
  // 山ごとに3列を確保し、左右を引いた幕でも中央のたるみに6区間を残す。
  if(ridges.length)nx=max(nx,6+3*ridges.length)
  const step=t=>ridges.length ? .5-.5*cos(PI*t) : t
  // 斜めの引き皺の山と両脇に頂点を通す。端を越えた列はそのまま下まで延ばす。
  const rows=Array.from({length:ny+1},(_,j)=>{
   const y=step(j/ny)
   if(!ridges.length)return Array.from({length:nx+1},(_,i)=>i/nx)
   const left=[0],right=[1]
   for(const [x0,y0,x1,y1,r] of ridges){
    const x=x0+(x1-x0)*min(1,max(0,(y-y0)/(y1-y0)))
    if(x0<.5)left.push(x-r,x,x+r)
    else right.unshift(x-r,x,x+r)
   }
   const a=left.at(-1),b=right[0],n=nx-left.length-right.length+2
   return [...left,...Array.from({length:n-1},(_,i)=>a+(b-a)*step((i+1)/n)),...right]
  })
  const grid=Array.from({length:nx+1},(_,i)=>Array.from({length:ny+1},(_,j)=>{
   const x=rows[j][i],y=step(j/ny),v=at2(x,y),n=nr(x,y),id=P.length/3
   marks.push([id,ink]);push(v,[x*wide,y],0xffffff,s,n)
   const w=v.map((b,k)=>b-.005*n[k])
   if(back!==undefined)push(w,[x,y],back,K.cloth,n.map(b=>-b))
   return {id,v,w}
  }))
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const a=grid[i][j].id,b=grid[i+1][j].id,c=grid[i+1][j+1].id,d=grid[i][j+1].id
   I.push(a,b,c,a,c,d)
   if(back!==undefined)I.push(b+1,a+1,d+1,b+1,d+1,c+1)
  }
  if(back!==undefined){
   const edge=(a,b)=>face([a.v,b.v,b.w,a.w],back,K.cloth)
   for(let i=0;i<nx;i++){edge(grid[i+1][0],grid[i][0]);edge(grid[i][ny],grid[i+1][ny])}
   for(let j=0;j<ny;j++){edge(grid[0][j],grid[0][j+1]);edge(grid[nx][j+1],grid[nx][j])}
  }
  // 鳩目の芯は、携帯でも実際の三角形の上に載せる。
  return (u,v)=>{
   const j=min(ny-1,floor(ny*(ridges.length?Math.acos(1-2*v)/PI:v)))
   const y=(v-step(j/ny))/(step((j+1)/ny)-step(j/ny))
   const at=i=>rows[j][i]*(1-y)+rows[j+1][i]*y
   let i=0
   while(i<nx-1&&at(i+1)<u)i++
   const mid=rows[j][i]*(1-y)+rows[j+1][i+1]*y
   const w=u<mid?rows[j+1]:rows[j],x=y+(u-mid)/(w[i+1]-w[i])
   const a=grid[i][j].v,b=grid[i+1][j].v,c=grid[i+1][j+1].v,d=grid[i][j+1].v
   return a.map((q,k)=>q*(1-max(x,y))+b[k]*max(0,x-y)+c[k]*min(x,y)+d[k]*max(0,y-x))
  }
 }
 // 接地の影と、夜の灯の溜まり。会場の舗装は変えず、上に薄く重ねる。
 function blob(a0,a1,c0,c1,e=.16,f=.5){ground.push({p:[[a0-e,c0-e,0,0],[a1+e,c0-e,1,0],[a1+e,c1+e,1,1],[a0-e,c1+e,0,1]].map(([a,c,s,t])=>[...toWorld(...place(a,c)),s,t]),w:e*2/(a1-a0+2*e),h:e*2/(c1-c0+2*e),f})}
 // 車体の壁が空を隠すぶん、周りの地面を暗くする。lite は車体の明るさ（白い車は照り返す）。
 const skyline=(a0,a1,c0,c1,lite)=>ground.push({p:[[a0-APRON,c0-APRON,0,0],[a1+APRON,c0-APRON,1,0],[a1+APRON,c1+APRON,1,1],[a0-APRON,c1+APRON,0,1]].map(([a,c,s,t])=>[...toWorld(...place(a,c)),s,t]),w:a1-a0,h:c1-c0,f:-2-lite})
 // 庇の下の地面。日なたでは弱まるよう、濃さに1を足して区別する。
 const eaves=(a0,a1,c0,c1,f)=>blob(a0,a1,c0,c1,.45,1+f)
 const pool=(a0,a1,c0,c1)=>ground.push({p:[[a0,c0],[a1,c0],[a1,c1],[a0,c1]].map(([a,c])=>[...toWorld(...place(a,c)),0,0]),w:0,h:0,f:-1})
 function emit(name){if(I.length)parts.push({name,P,UV,C,N,S,I,marks});P=[];UV=[];C=[];N=[];S=[];I=[];marks=[]}
 // 印刷面を1枚の画布へ詰める。長い辺の大きい物から順に、下にできるすき間も数えて一番低く収まる所へ置く。
 const SIZE=2048
 let used=0
 function layout(){
  const top=new Uint16Array(SIZE/4)
  for(const r of [...prints].sort((a,b)=>max(b.w,b.h)-max(a.w,a.h))){
   const n=ceil((r.w+4)/4),h=r.h+4
   let x=0,y=0,least=1e9
   for(let i=0;i+n<=top.length;i++){let m=0,sum=0;for(let j=i;j<i+n;j++){m=max(m,top[j]);sum+=top[j]}const cost=m+(m-sum/n)*.5;if(cost<least){least=cost;x=i;y=m}}
   if(y+h>SIZE)throw Error('アリーナ北の販売車の印刷面が画布に入りません '+(y+h))
   top.fill(y+h,x,x+n);used=max(used,y+h)
   r.x=x*4+2;r.y=y+2;r.at=[(r.x+.5)/SIZE,(r.w-1)/SIZE,1-(r.y+r.h-.5)/SIZE,(r.h-1)/SIZE]
  }
 }
 function finish(light){
  layout()
  for(const o of parts)for(const [i,r] of o.marks){const [a,b,c,d]=r.at;o.UV[2*i]=a+b*o.UV[2*i];o.UV[2*i+1]=c+d*o.UV[2*i+1]}
  // 画布は初めて近づいたときに描く。会場の初回の読込には加えない。
  const paper=new T.Texture();paper.anisotropy=mobile?4:8
  function draw(){
   if(paper.image)return
   const k=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE*k
   const c=canvas.getContext('2d');c.scale(k,k)
   for(const r of prints){c.save();c.beginPath();c.rect(r.x-2,r.y-2,r.w+4,r.h+4);c.clip();c.translate(r.x,r.y);r.draw(c,r.w,r.h);c.restore()}
   paper.image=canvas;fixedPrint(paper);paper.needsUpdate=true
  }
  const skin=dress(light.material(10,paper,[1,1,1],true),mobile),list=[]
  const add=(m,name)=>{m.name='アリーナ北の販売車 '+name;m.userData.group=27;list.push(m);return m}
  for(const o of parts){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(o.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.UV,2))
   g.setAttribute('color',new T.Uint8BufferAttribute(o.C,3,true));g.setAttribute('normal',new T.Int8BufferAttribute(o.N,3,true))
   g.setAttribute('finish',new T.Uint8BufferAttribute(o.S,2));g.setIndex(o.I);g.computeBoundingSphere()
   add(new T.Mesh(g,skin),o.name)
  }
  let groundMask
  if(ground.length){
   const p=[],u=[],e=[],ix=[]
   for(const o of ground){const n=p.length/3;for(const [x,z,s,t] of o.p){p.push(x,.006,z);u.push(s,t);e.push(o.w,o.h,o.f)}ix.push(n,n+1,n+2,n,n+2,n+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('edgeT',new T.Float32BufferAttribute(e,3));g.setIndex(ix);g.computeBoundingSphere()
   // 暗さは不透明度、灯は加算。影の描画には加えない。
   const m=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...light.uniforms},
    vertexShader:'attribute vec3 edgeT;varying vec3 rimT;\n'+vert.replace('U=uv;','U=uv;rimT=edgeT;'),
    fragmentShader:varying+air+sunShade+lamps+`uniform float captureFloor;varying vec3 rimT;
    void main(){if(P.y<captureFloor)discard;
     if(rimT.z<-1.5){
      // 高さ2.6mの壁のすぐ前では空の半分が隠れ、離れるほど戻る。日なたでは天空光の割合が小さい。
      vec2 d=max(abs((U-.5)*(rimT.xy+${f(2*APRON)}))-.5*rimT.xy,0.);
      float l=length(d),shut=.5*(1.-l/sqrt(l*l+6.76))*(1.-.5*smoothstep(0.,.7,min(d.x,d.y)/(l+.001)));
      shut*=(1.-smoothstep(${f(APRON*.45)},${f(APRON)},l))*(1.+.55*(rimT.z+2.))*mix(1.,.6,lightAt(P,vec3(0.,1.,0.))*(1.-after));
      gl_FragColor=vec4(vec3(0.),(1.-sqrt(1.-shut))*mix(1.,.7,max(after,night)));return;
     }
     if(rimT.z<0.){
      float on=max(night,smoothstep(.022,.792,after));
      if(on<.002)discard;
      gl_FragColor=vec4(vec3(.30,.295,.285)*truckLamps(P,vec3(0.,1.,0.))*on,0.);return;
     }
     vec2 d=min(U,1.-U)/max(rimT.xy,vec2(.001));
     float deep=rimT.z>1.?(rimT.z-1.)*mix(1.,.35,lightAt(P,vec3(0.,1.,0.))*(1.-after)):rimT.z;
     gl_FragColor=vec4(vec3(0.),smoothstep(0.,1.,d.x)*smoothstep(0.,1.,d.y)*deep*mix(1.,.6,after));}`})
   const overlay=add(new T.Mesh(g,m),'接地の影と灯の溜まり')
   overlay.renderOrder=1
   // lightAt が読む広域影・近影の作成中だけ、地面の重ね描きを描画リストから外す。
   // 深度材質に置き換えるだけだと、透明な四角形自体が影を落とす。
   if(light.cutouts){
    groundMask={m:overlay,mat:m,cutout:new T.MeshBasicMaterial({visible:false})}
    light.cutouts.push(groundMask)
   }
  }
  return {list,used,draw,paper,dispose(){
   if(groundMask){
    const i=light.cutouts.indexOf(groundMask)
    if(i>=0)light.cutouts.splice(i,1)
    groundMask.cutout.dispose()
    groundMask=null
   }
   paper.dispose();skin.dispose()
  }}
 }
 return {K,mobile,rand,at,onCar,shade,face,box,timber,extrude,slab,spin,lathe,rod,pipe,beam,print,stamp,board,banner,blob,skyline,eaves,pool,emit,finish,prints,parts}
}
// 車内と庇の灯。[車, a, y, c, 強さ, 色]。壁の向こうへ漏れないよう、販売口の枠を通る光だけを外へ出す。
// くくるは天井の直管、クンテープは庇の裏の電球2つ（IMG_8971 の位置、北飲85・86の薄暮の色）。らぽっぽは夜の写真が無く、車内灯だけを弱く置く。赤い車は灯を置かない。
const lampList=[['kukuru',.9,2.44,-.62,.95,0],['kukuru',2.25,2.44,-.62,.95,0],['krungtep',1.557,2.262,.166,.8,1],['krungtep',.89,2.25,.166,.8,1],['lapoppo',2,2.28,-1,.5,0],['lapoppo',3.3,2.28,-1,.5,0]]
const holes={kukuru:[.22,2.89,1.55,2.52],krungtep:[.18,2.34,1.52,2.46],lapoppo:[1.25,3.87,1.61,2.35]},ids=Object.keys(holes),bodies=[...ids,'red'],f=v=>v.toFixed(4)
const each=(type,name,list,fn)=>`const ${type} ${name}[${list.length}]=${type}[${list.length}](${list.map(o=>type+'('+fn(o).map(f).join(',')+')').join(',')});\n`
const lamps=each('vec4','truckAt',bodies,k=>[cars[k].u,cars[k].v,-cos(cars[k].turn),-sin(cars[k].turn)])+each('vec4','truckHole',ids,k=>holes[k])+
 each('vec4','truckLamp',lampList,o=>o.slice(1,5))+each('vec4','truckKind',lampList,o=>[ids.indexOf(o[0]),...(o[5]?[1.18,.86,.52]:[1,.97,.9])])+`
vec2 truckYard(vec2 g){return vec2(g.x*${f(UX)}+g.y*${f(UZ)},g.y*${f(UX)}-g.x*${f(UZ)});}
vec3 truckIn(int k,vec3 a){vec4 w=truckAt[k];return vec3(dot(a.xz,w.zw),a.y,dot(a.xz,vec2(-w.w,w.z)));}
vec3 truckLamps(vec3 p,vec3 n){
 vec2 g=p.xz-vec2(${f(X0)},${f(Z0)});
 vec2 yard=vec2(g.x*${f(UX)}+g.y*${f(UZ)},g.y*${f(UX)}-g.x*${f(UZ)});
 if(yard.x<-9.||yard.x>16.||yard.y>-30.||yard.y<-47.)return vec3(0.);
 vec2 m=vec2(n.x*${f(UX)}+n.z*${f(UZ)},n.z*${f(UX)}-n.x*${f(UZ)});
 vec3 sum=vec3(0.);
 for(int i=0;i<${lampList.length};i++){
  int k=int(truckKind[i].x+.5);vec4 w=truckAt[k],hole=truckHole[k];
  vec2 d=yard-w.xy;
  vec3 q=vec3(dot(d,w.zw),p.y,dot(d,vec2(-w.w,w.z))),e=vec3(dot(m,w.zw),n.y,dot(m,vec2(-w.w,w.z)));
  vec3 to=truckLamp[i].xyz-q;
  float r2=dot(to,to)+.06;
  if(r2>42.||q.z<-1.82||(q.z<0.&&q.y<.6))continue; // 車体の床と奥の壁が遮る
  float pass=1.;
  if((q.z-.012)*(truckLamp[i].z-.012)<0.){
   vec3 h=mix(q,truckLamp[i].xyz,(q.z-.012)/(q.z-truckLamp[i].z));
   pass=smoothstep(-.05,.05,h.x-hole.x)*smoothstep(-.05,.05,hole.y-h.x)*smoothstep(-.05,.05,h.y-hole.z)*smoothstep(-.05,.05,hole.w-h.y);
  }else if(q.z<0.&&(q.x<-.03||q.x>4.))pass=0.;
  to/=sqrt(r2);
  sum+=truckKind[i].yzw*truckLamp[i].w*pass*(.16+.84*max(0.,dot(to,e)))/((k==1?1.1:.35)+r2)*(1.-smoothstep(26.,42.,r2));
 }
 return sum;
}
`
// 車体の外形 [車首, 後ろ, 幅, 屋根]、庇 [左, 右, 出, 先の高さ]、庇の付け根の高さ、周りの面に映る車体の色。
const visor={kukuru:[.23,2.87,.79,2.01,2.48],krungtep:[.16,2.36,1.02,2.445,2.505],lapoppo:[1.2,4,.75,2.26,2.42],red:[.1,2.74,.7,2.23,2.35]},tone={kukuru:[.13,.13,.135],krungtep:[.8,.81,.82],lapoppo:[.82,.80,.80],red:[.66,.1,.12]}
// 面ごとの粗さと、日の当たる所のてかりの強さ。値は見本の写真に合わせる前の、材料の種類からの見積もり。実測ではない。
export const grade={paint:[.28,.9],metal:[.36,9],rubber:[.72,.6],wood:[.62,.5],cloth:[.9,.15],lamp:[.9,0],glass:[.2,1],rib:[.36,.7],ply:[.6,.5],plain:[.48,.7],steel:[.24,12],vinyl:[.5,.8],print:[.42,.7],banner:[.58,.6],cut:[.42,.7],wrap:[.36,.7]}
const gradeOf=Array.from({length:25},(_,i)=>grade[Object.keys(K).find(k=>K[k]===i)]??[.6,.3])
const surround=each('vec4','truckBody',bodies,k=>[cars[k].nose,cars[k].tail,cars[k].width,cars[k].roof])+each('vec4','truckVisor',bodies,k=>visor[k].slice(0,4))+
 each('vec4','truckTone',bodies,k=>[...tone[k],visor[k][4]])+each('vec2','truckGrade',gradeOf,v=>v)+`
// 車体と庇に隠れずに残る空の割合。会場の天空光の表はこの区画の外で、どこも94%の一定値になるため、ここで補う。
float truckOpen(vec3 p,vec3 n){
 vec2 y=truckYard(p.xz-vec2(${f(X0)},${f(Z0)})),m=truckYard(n.xz);
 float open=1.;
 for(int k=0;k<4;k++){
  vec4 w=truckAt[k],b=truckBody[k],s=truckVisor[k],c=truckTone[k];
  vec3 q=truckIn(k,vec3(y.x-w.x,p.y,y.y-w.y));
  float d=max(q.z,-b.z-q.z),side=q.z>-.5*b.z?1.:-1.;
  if(d<-.02||d>4.||q.x<b.x-4.||q.x>b.y+4.)continue;
  vec3 e=truckIn(k,vec3(m.x,n.y,m.y));
  d=max(d,0.);
  // 車体の壁。上を向く面は空の半分まで、壁を向く面は壁より低い空を失う。車体そのものの面は失わない。
  float h=max(b.w-p.y,0.),l=sqrt(d*d+h*h+.0004),reach=.25+d;
  float shut=smoothstep(-reach,reach,q.x-b.x)*smoothstep(-reach,reach,b.y-q.x)*(.5*max(e.y,0.)*(1.-d/l)+.55*max(-e.z*side,0.)*h/l)*(1.-.55*c.g);
  // 客側の庇。先の下端から上の空が隠れる。
  if(side>0.&&q.z<s.z&&p.y<mix(c.w,s.w,q.z/s.z)-.04){
   float up=max(s.w-p.y,.02),out1=s.z-q.z,v=sqrt(up*up+out1*out1),r=.1+.5*up;
   shut=max(shut,smoothstep(-r,r,q.x-s.x)*smoothstep(-r,r,s.y-q.x)*max(max(e.y,0.)*(.5+.5*out1/v),.55*max(e.z,0.)*(1.-up/v)));
  }
  open*=1.-min(shut,.94);
 }
 return open;
}
// 面に映る周り。空、日なたと影の地面、4台の車体。amb は天空光、key は日の光、on は灯の点いた度合い。
vec3 truckRoom(vec3 p,vec3 r,vec3 amb,vec3 key,float on){
 float sunny=dot(key,vec3(.3,.6,.1));
 vec3 c=mix(vec3(.46,.48,.47)*amb,atmosphere(vec3(r.x,abs(r.y)+.02,r.z))*mix(1.,.5,on),smoothstep(.0,.16,r.y));
 float best=1.e5;
 if(r.y<-.004){
  best=p.y/-r.y;
  vec3 g=vec3(p.x+r.x*best,.01,p.z+r.z*best);
  float lit=best<30.?TRUCK_LIT:1.;
  // 日なたの舗装は写真で .82、影は .24〜.33。遠くは木立や建物の暗さへ寄せる。
  c=mix(vec3(.46,.465,.47)*amb+mix(key,vec3(sunny),.7)*.76*lit,vec3(.46,.48,.47)*amb,smoothstep(12.,60.,best));
 }
 vec2 y=truckYard(p.xz-vec2(${f(X0)},${f(Z0)})),m=truckYard(r.xz),z=truckYard(sun.xz);
 for(int k=0;k<4;k++){
  vec4 w=truckAt[k],b=truckBody[k];
  vec3 o=truckIn(k,vec3(y.x-w.x,p.y,y.y-w.y)),d=truckIn(k,vec3(m.x,r.y,m.y))+vec3(.00007,.00011,.00013);
  vec3 a=(vec3(b.x,.5,-b.z)-o)/d,e=(vec3(b.y,b.w,0.)-o)/d,lo=min(a,e),hi=max(a,e);
  float t=max(max(lo.x,lo.y),lo.z);
  if(t<.05||t>best||t>min(min(hi.x,hi.y),hi.z))continue;
  best=t;
  vec3 wall=-sign(d)*step(lo.yzx,lo)*step(lo.zxy,lo);
  c=truckTone[k].rgb*(amb*.86+key*max(0.,dot(wall,truckIn(k,vec3(z.x,sun.y,z.y)))));
  if(k<3&&wall.z>.5){
   // 販売口は、昼は暗い穴、夜は灯の色。
   vec3 at=o+d*t;vec4 h=truckHole[k];
   if(at.x>h.x&&at.x<h.y&&at.y>h.z&&at.y<h.w)c=mix(c*.35+amb*.06,vec3(.95,.86,.7),on*.8);
  }
 }
 return c;
}
`
export function dress(mat,mobile=false){
 const swap=(a,b)=>{if(!mat.fragmentShader.includes(a))console.warn('販売車の材質に合わせる行がありません',a.slice(0,40));mat.fragmentShader=mat.fragmentShader.replace(a,b)}
 mat.vertexShader='attribute vec2 finish;varying vec2 finishT;\n'+mat.vertexShader.replace('U=uv;','U=uv;finishT=finish;')
 swap('vec4 printLayer=texture2D(tex,U);','vec4 printLayer=texture2D(tex,U);if(finishT.x<19.5)printLayer=vec4(1.);')
 swap('gloss=kind==10?.153:.077;',`gloss=.05;
    float truckF=floor(finishT.x+.5),truckPx=max(length(dFdx(P)),length(dFdy(P)));
    if(truckF==0.)gloss=.16;
    if(truckF==1.)gloss=.2;
    if(truckF==2.||truckF==4.||truckF==21.)gloss=.012;
    if(truckF==20.||truckF==23.)gloss=.11;
    if(truckF==11.)gloss=.03;
    if(truckF==3.||truckF==8.){
      float truckBend=.03*noise2(vec2(U.x*3.,U.y*.7));
      float truckRing=noise2(vec2((U.x+truckBend)*62.,U.y*1.3))*.55+noise2(vec2((U.x+truckBend)*17.,U.y*.5))*.45;
      base*=1.+(truckRing-.5)*(truckF==3.?.26:.12);
      gloss=truckF==3.?.09:.04;
    }
    if(truckF==4.||truckF==21.)base*=.965+.07*noise2(P.xy*vec2(1.7,2.3)+P.z*1.3);
    if(truckF==7.||truckF==24.){
      // 荷箱の横筋。写真の明るい線は、上の8本と下の4本を壁の面へ戻すと 0.0438m の等間隔でそろう（残り2mm）。平らな面に細い山が並ぶ。画素より細かくなる距離で平らへ戻す。
      float truckW=fract(P.y/.0438+.25)-.5,truckKeep=1.-smoothstep(.007,.02,truckPx);
      base*=1.+.13*exp(-truckW*truckW*70.)*truckKeep+.03*(1.-truckKeep);
      n=normalize(n-vec3(0.,truckW*exp(-truckW*truckW*60.)*1.6*truckKeep,0.));
      gloss=.1;
    }
    occ*=(1.-.74*finishT.y/255.)*sqrt(truckOpen(P,n));`)
 // 粗さとてかりは面ごとに分ける。共通の式は全部の面に同じ粗さ（0.34〜0.70）を使う。
 swap('float grainRough=.34+.36*','float grainRough=truckGrade[int(finishT.x+.5)].x+.05*')
 swap('float coat=(kind==0?1.25:kind==2?.64:kind==5?1.51:.26);','float coat=truckGrade[int(finishT.x+.5)].y;')
 // 筋のある銀。奥や庇の下では空の映り込みを弱める。
 swap('if((kind==9||kind==10)&&dist<31.){','if(abs(finishT.x-1.)<.5&&dist<31.){')
 swap('*metal*(kind==10?1.56:.87)*','*metal*.6*(1.-.9*finishT.y/255.)*occ*')
 swap('result+=base*power*vec3(.164,.185,.221)*(.63+.68*trough);','result+=base*power*vec3(.164,.185,.221)*(.63+.68*trough)*(finishT.x>19.5?.9:.45)*(1.-.85*finishT.y/255.);')
 swap('if(any(isnan(result))',`{
    float truckG=floor(finishT.x+.5);
    if(power>.001)result+=base*truckLamps(P,n)*power;
    if(truckG==5.)result=mix(result,base*mix(1.02,1.9,power),max(power,.95*rain)); // 晴れた昼は消えている（7月の写真）。外が明るい曇りの日に点いた例（6月27日掲載）は、会場に曇りだけの設定が無いので雨の昼に当てる
    else{
      float truckN=abs(dot(n,view)),truckE=pow(1.-sat(truckN),5.),truckD=(1.-.88*finishT.y/255.)*(.4+.6*occ);
      vec3 truckAmb=mix(light,vec3(.11,.135,.19),power),truckKey=key*(1.-power);
      if(truckG==1.||truckG==10.){
        // 銀は、地の色ではなく周りを映す。磨いた銀ほど強い。
        float truckP=(truckG==10.?.88:.62)*mix(1.,.45,power);
        vec3 truckR=truckRoom(P,reflect(-view,n),truckAmb,truckKey,power);
        result=mix(result,min(base*1.28,vec3(.96))*truckR*truckD,truckP)+truckKey*direct*min(1.13,spec*coat)*truckP;
      }else if(truckG==0.||truckG==6.||truckG==7.||truckG==11.||truckG>19.5){
        // 塗膜、ガラス、樹脂の幕と印刷面の表面の反射。正面で約4%、斜めで増える。明るさは二乗で足す。
        float truckF=(truckG==7.||truckG==24.?.03:.04)+(truckG==6.?.8:truckG==11.?.7:truckG==21.?.62:truckG==0.?.55:.35)*truckE;
        vec3 truckR=truckRoom(P,reflect(-view,n),truckAmb,truckKey,power)*truckD;
        result=sqrt(result*result*(1.-truckF)+truckR*truckR*truckF);
      }else if(truckG==4.&&power<.99){
        // 薄い布は、裏に当たる日を通す。
        float truckB=sat(-dot(n,sun));
        if(truckB>.02)result=sqrt(result*result+pow(base*truckKey*vec3(.76,.80,.80)*sqrt(truckB)*lightAt(P-n*.024,-n),vec3(2.)));
      }
    }
  }
  if(any(isnan(result))`)
 mat.fragmentShader='varying vec2 finishT;\n'+mat.fragmentShader.replace('void main(){',lamps+surround.replace('TRUCK_LIT',mobile?'.8':'lightAt(g,vec3(0.,1.,0.))')+'void main(){')
 return mat
}
