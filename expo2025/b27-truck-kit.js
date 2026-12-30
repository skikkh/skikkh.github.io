// アリーナ北の販売車の組立部品。形は (a, y, c) で受け取り、会場の座標へ置く。
// 昼夜の光・影・天候は会場共通の材質（light.material の印刷面）をそのまま使い、
// 面の仕上げと、車内と庇の灯だけを足す。1つの材質を全部の部品で共有する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
import {X0,Z0,UX,UZ,toWorld,cars} from './b27-truck-plan.js'
const {PI,cos,sin,hypot,min,max,abs,floor,ceil,round}=Math,tau=2*PI
// 面の種類。20番台は印刷。23は切り抜き、24は波板に貼った印刷。
export const K={paint:0,metal:1,rubber:2,wood:3,cloth:4,lamp:5,glass:6,rib:7,ply:8,plain:9,print:20,banner:21,cut:23,wrap:24}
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
   for(let i=0;i<seg;i++){
    const a=pt(p,i),b=pt(p,i+1),g=pt(e,i+1),q=pt(e,i),t=[[i/seg,p[0]],[(i+1)/seg,p[0]],[(i+1)/seg,e[0]],[i/seg,e[0]]]
    if(e[1]<1e-5)face([a,b,q],c,f,t.slice(0,3),[n(i),n(i+1),n(i+.5)])
    else if(p[1]<1e-5)face([a,g,q],c,f,[t[0],t[2],t[3]],[n(i+.5),n(i+1),n(i)])
    else face([a,b,g,q],c,f,t,[n(i),n(i+1),n(i+1),n(i)])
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
 function banner(p,r,s,back,{nx=5,ny=5,sag=()=>0,wide=1}={}){
  if(mobile){nx=max(2,nx-2);ny=max(2,ny-2)}
  const [a,b,c,d]=p,at2=(x,y)=>{const o=[0,1,2].map(j=>(a[j]*(1-x)+b[j]*x)*(1-y)+(d[j]*(1-x)+c[j]*x)*y),n=unit(cross(sub(b,a),sub(d,a))),e=sag(x,y);return o.map((v,j)=>v+n[j]*e)}
  const nr=(x,y)=>{const e=.02;return unit(cross(sub(at2(min(1,x+e),y),at2(max(0,x-e),y)),sub(at2(x,min(1,y+e)),at2(x,max(0,y-e)))))}
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const t=[[i/nx,j/ny],[(i+1)/nx,j/ny],[(i+1)/nx,(j+1)/ny],[i/nx,(j+1)/ny]],q=t.map(o=>at2(...o)),n=t.map(o=>nr(...o))
   stamp(q,r,s,0xffffff,t.map(([x,y])=>[x*wide,y]),n)
   if(back!==undefined){const w=q.map((o,m)=>o.map((v,l)=>v-n[m][l]*.005));face([w[1],w[0],w[3],w[2]],back,K.cloth,null,[1,0,3,2].map(m=>n[m].map(v=>-v)))}
  }
 }
 // 接地の影と、夜の灯の溜まり。会場の舗装は変えず、上に薄く重ねる。
 function blob(a0,a1,c0,c1,e=.16,f=.5){ground.push({p:[[a0-e,c0-e,0,0],[a1+e,c0-e,1,0],[a1+e,c1+e,1,1],[a0-e,c1+e,0,1]].map(([a,c,s,t])=>[...toWorld(...place(a,c)),s,t]),w:e*2/(a1-a0+2*e),h:e*2/(c1-c0+2*e),f})}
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
  const skin=dress(light.material(10,paper,[1,1,1],true)),list=[]
  const add=(m,name)=>{m.name='アリーナ北の販売車 '+name;m.userData.group=27;list.push(m);return m}
  for(const o of parts){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(o.P,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.UV,2))
   g.setAttribute('color',new T.Uint8BufferAttribute(o.C,3,true));g.setAttribute('normal',new T.Int8BufferAttribute(o.N,3,true))
   g.setAttribute('finish',new T.Uint8BufferAttribute(o.S,2));g.setIndex(o.I);g.computeBoundingSphere()
   add(new T.Mesh(g,skin),o.name)
  }
  if(ground.length){
   const p=[],u=[],e=[],ix=[]
   for(const o of ground){const n=p.length/3;for(const [x,z,s,t] of o.p){p.push(x,.006,z);u.push(s,t);e.push(o.w,o.h,o.f)}ix.push(n,n+1,n+2,n,n+2,n+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('edgeT',new T.Float32BufferAttribute(e,3));g.setIndex(ix);g.computeBoundingSphere()
   // 暗さは不透明度、灯は加算。影の描画には加えない。
   const m=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...light.uniforms},
    vertexShader:'attribute vec3 edgeT;varying vec3 rimT;\n'+vert.replace('U=uv;','U=uv;rimT=edgeT;'),
    fragmentShader:varying+air+lamps+`uniform float captureFloor;varying vec3 rimT;
    void main(){if(P.y<captureFloor)discard;
     if(rimT.z<0.){
      float on=max(night,smoothstep(.022,.792,after));
      if(on<.002)discard;
      gl_FragColor=vec4(vec3(.30,.295,.285)*truckLamps(P,vec3(0.,1.,0.))*on,0.);return;
     }
     vec2 d=min(U,1.-U)/max(rimT.xy,vec2(.001));
     gl_FragColor=vec4(vec3(0.),smoothstep(0.,1.,d.x)*smoothstep(0.,1.,d.y)*rimT.z*mix(1.,.6,after));}`})
   m.allowOverride=false
   add(new T.Mesh(g,m),'接地の影と灯の溜まり').renderOrder=1
  }
  return {list,used,draw,paper,dispose(){paper.dispose();skin.dispose()}}
 }
 return {K,mobile,rand,at,onCar,shade,face,box,timber,extrude,slab,spin,lathe,rod,pipe,beam,print,stamp,board,banner,blob,pool,emit,finish,prints,parts}
}
// 車内と庇の灯。[車, a, y, c, 強さ, 色]。壁の向こうへ漏れないよう、販売口の枠を通る光だけを外へ出す。
// くくるは天井の直管、クンテープは庇の裏と車内の電球（北飲85・86の薄暮）。らぽっぽは夜の写真が無く、車内灯だけを弱く置く。赤い車は灯を置かない。
const lampList=[['kukuru',.9,2.44,-.62,.95,0],['kukuru',2.25,2.44,-.62,.95,0],['krungtep',1.63,2.3,.36,.62,1],['krungtep',1.0,2.36,-.85,.7,1],['lapoppo',2,2.28,-1,.5,0],['lapoppo',3.3,2.28,-1,.5,0]]
const holes={kukuru:[.22,2.89,1.55,2.52],krungtep:[.18,2.34,1.52,2.46],lapoppo:[1.25,3.87,1.61,2.35]},ids=Object.keys(holes),f=v=>v.toFixed(4)
const each=(type,name,list,fn)=>`const ${type} ${name}[${list.length}]=${type}[${list.length}](${list.map(o=>type+'('+fn(o).map(f).join(',')+')').join(',')});\n`
const lamps=each('vec4','truckAt',ids,k=>[cars[k].u,cars[k].v,-cos(cars[k].turn),-sin(cars[k].turn)])+each('vec4','truckHole',ids,k=>holes[k])+
 each('vec4','truckLamp',lampList,o=>o.slice(1,5))+each('vec4','truckKind',lampList,o=>[ids.indexOf(o[0]),...(o[5]?[1.18,.86,.52]:[1,.97,.9])])+`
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
  sum+=truckKind[i].yzw*truckLamp[i].w*pass*(.16+.84*max(0.,dot(to,e)))/(.35+r2)*(1.-smoothstep(26.,42.,r2));
 }
 return sum;
}
`
export function dress(mat){
 const swap=(a,b)=>{if(!mat.fragmentShader.includes(a))console.warn('販売車の材質に合わせる行がありません',a.slice(0,40));mat.fragmentShader=mat.fragmentShader.replace(a,b)}
 mat.vertexShader='attribute vec2 finish;varying vec2 finishT;\n'+mat.vertexShader.replace('U=uv;','U=uv;finishT=finish;')
 swap('vec4 printLayer=texture2D(tex,U);','vec4 printLayer=texture2D(tex,U);if(finishT.x<19.5)printLayer=vec4(1.);')
 swap('gloss=kind==10?.153:.077;',`gloss=.05;
    float truckF=floor(finishT.x+.5),truckPx=max(length(dFdx(P)),length(dFdy(P)));
    if(truckF==0.)gloss=.16;
    if(truckF==1.)gloss=.2;
    if(truckF==2.||truckF==4.||truckF==21.)gloss=.012;
    if(truckF==20.||truckF==23.)gloss=.11;
    if(truckF==3.||truckF==8.){
      float truckBend=.03*noise2(vec2(U.x*3.,U.y*.7));
      float truckRing=noise2(vec2((U.x+truckBend)*62.,U.y*1.3))*.55+noise2(vec2((U.x+truckBend)*17.,U.y*.5))*.45;
      base*=1.+(truckRing-.5)*(truckF==3.?.26:.12);
      gloss=truckF==3.?.09:.04;
    }
    if(truckF==4.||truckF==21.)base*=.965+.07*noise2(P.xy*vec2(1.7,2.3)+P.z*1.3);
    if(truckF==7.||truckF==24.){
      // 荷箱の波板。横の溝は 0.085m ごと。画素より細かくなる距離で平らへ戻す。
      float truckW=fract(P.y/.085),truckKeep=1.-smoothstep(.012,.034,truckPx);
      float truckRise=smoothstep(.0,.16,truckW)-smoothstep(.5,.66,truckW);
      base*=mix(.9,mix(.66,1.04,truckRise),truckKeep);
      n=normalize(n+vec3(0.,(1.-smoothstep(.0,.16,truckW)-smoothstep(.5,.58,truckW)*(1.-smoothstep(.58,.66,truckW)))*.5*truckKeep,0.));
      gloss=.13;
    }
    occ*=1.-.74*finishT.y/255.;`)
 swap('if((kind==9||kind==10)&&dist<31.){','if(abs(finishT.x-1.)<.5&&dist<31.){')
 swap('result+=base*power*vec3(.164,.185,.221)*(.63+.68*trough);','result+=base*power*vec3(.164,.185,.221)*(.63+.68*trough)*(finishT.x>19.5?.9:.45)*(1.-.85*finishT.y/255.);')
 swap('if(any(isnan(result))',`{
    float truckG=floor(finishT.x+.5);
    if(power>.001)result+=base*truckLamps(P,n)*power;
    if(truckG==5.)result=base*mix(1.2,1.9,power); // 昼も点いている（6月27日掲載の写真）
    else if(truckG==0.||truckG==6.||truckG==7.||truckG==24.){
      vec3 truckR=reflect(-view,n);
      float truckE=pow(1.-sat(abs(dot(n,view))),4.5),truckA=truckG==6.?.10+.72*truckE:(truckG==0.?.030:.018)+.24*truckE;
      vec3 truckSky=atmosphere(normalize(vec3(truckR.x,abs(truckR.y)+.05,truckR.z)));
      truckSky=mix(vec3(.30,.31,.32)*(1.-.8*power),truckSky*mix(1.,.16,power),smoothstep(-.05,.16,truckR.y));
      result=mix(result,truckSky,truckA*(1.-.9*finishT.y/255.));
    }
  }
  if(any(isnan(result))`)
 mat.fragmentShader='varying vec2 finishT;\n'+mat.fragmentShader.replace('void main(){',lamps+'void main(){')
 return mat
}
