// 月化粧とうなぎパイの天幕で使う形と塗り。近づいたときだけ p02-sweets.js から読む。
// 座標は天幕の左前柱の芯が原点。x は右（東）、y は上、d は奥（北）、単位 m。
import {pen} from './outline-share.js'
const tau=Math.PI*2
export const gothic='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
export const round='"Hiragino Maru Gothic ProN","Zen Maru Gothic","Noto Sans JP",sans-serif'
export const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'
export const brush='"YuKyokasho","Klee One","Hiragino Mincho ProN","Yu Mincho",serif'
export const latin='"Avenir Next","Gill Sans",Arial,sans-serif'

// ---- 印刷面。全部で1枚。背の高い順に詰める ----
export function printPage(T,mobile,list,side=2048){
 const canvas=document.createElement('canvas'),k=mobile?.5:1,cells={}
 canvas.width=canvas.height=side*k
 const c=pen(canvas.getContext('2d'));c.scale(k,k)
 let x=4,y=4,line=0
 for(const [name,w,h,draw] of [...list].sort((a,b)=>b[2]-a[2]||b[1]-a[1])){
  if(x+w+4>side){x=4;y+=line+6;line=0}
  if(y+h+4>side)throw new Error('印刷面が不足 '+name)
  cells[name]=[(x+.5)/side,(y+.5)/side,(x+w-.5)/side,(y+h-.5)/side]
  c.save();c.beginPath();c.rect(x-1.5,y-1.5,w+3,h+3);c.clip();c.translate(x,y);draw(c,w,h);c.restore()
  x+=w+6;line=Math.max(line,h)
 }
 const texture=new T.CanvasTexture(canvas)
 texture.flipY=false;texture.anisotropy=mobile?2:8;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true
 return {cells,texture,used:(y+line)/side}
}
export function fill(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
export function words(c,text,x,y,size,color='#fff',{align='center',weight=600,face=gothic,max,line=0,width=2,gap}={}){
 c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='alphabetic'
 if(gap!==undefined)c.letterSpacing=gap+'px'
 if(line){c.strokeStyle=line;c.lineWidth=width;c.lineJoin='round';c.strokeText(text,x,y,max)}
 c.fillStyle=color;c.fillText(text,x,y,max)
 if(gap!==undefined)c.letterSpacing='0px'
}
export function shape(c,points,color,line,width=1){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 if(color){c.fillStyle=color;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.lineJoin='round';c.stroke()}
}
export function dot(c,x,y,a,b,color,turn=0,line,width=1){
 c.beginPath();c.ellipse(x,y,a,b,turn,0,tau);if(color){c.fillStyle=color;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}
export function curve(c,points,color,width){
 c.beginPath();c.moveTo(...points[0])
 for(let i=1;i<points.length;i++){const p=points[i];p.length===6?c.bezierCurveTo(...p):p.length===4?c.quadraticCurveTo(...p):c.lineTo(...p)}
 c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.stroke()
}
export function pill(c,x,y,w,h,r,color,line,width=1){
 c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}
 if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
}

// ---- 形 ----
export function sweetsKit(T,mobile,site,cells){
 const batch=()=>({p:[],c:[],k:[],u:[],n:[],i:[]}),solid=batch(),clear=batch()
 const [X,Z,dx,dz]=site
 let ox=0,od=0,ca=1,sa=0,seed=70016
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 // rot 0 は広場から見た向き。d は見る人から離れる向き
 function within(x,d,rot,draw){
  const old=[ox,od,ca,sa],c=Math.cos(rot),s=Math.sin(rot)
  ox+=x*ca-d*sa;od=old[1]+x*sa+d*ca
  ca=old[2]*c-old[3]*s;sa=old[3]*c+old[2]*s
  draw();[ox,od,ca,sa]=old
 }
 const layer=kind=>kind>=9&&kind<=11||kind===16?clear:solid
 function vertex(b,q,tone,kind,u=0,v=0,n){
  const a=ox+q[0]*ca-q[2]*sa,e=od+q[0]*sa+q[2]*ca
  b.p.push(X+dx*a+dz*e,q[1],Z+dz*a-dx*e);b.c.push(tone>>16,tone>>8&255,tone&255,kind);b.u.push(u,v)
  if(n){const f=n[0]*ca-n[2]*sa,g=n[0]*sa+n[2]*ca,l=127/(Math.hypot(f,n[1],g)||1);b.n.push((dx*f+dz*g)*l,n[1]*l,(dz*f-dx*g)*l,0)}else b.n.push(0,0,0,0)
 }
 const uvOf=cell=>typeof cell==='string'?cells[cell]:cell||[0,0,0,0]
 // 左下、右下、右上、左上。normals は丸い面だけ
 function quad(a,b,c,e,tone,kind=0,cell,normals){
  const g=layer(kind),n=g.p.length/3,[l,t,r,h]=uvOf(cell)
  vertex(g,a,tone,kind,l,h,normals?.[0]);vertex(g,b,tone,kind,r,h,normals?.[1]);vertex(g,c,tone,kind,r,t,normals?.[2]);vertex(g,e,tone,kind,l,t,normals?.[3])
  g.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 function tri(a,b,c,tone,kind=0,uv,normals){
  const g=layer(kind),n=g.p.length/3
  ;[a,b,c].forEach((q,j)=>vertex(g,q,tone,kind,...(uv?.[j]||[0,0]),normals?.[j]));g.i.push(n,n+1,n+2)
 }
 // skip に含めた面を省く。f=手前 k=奥 l r t b
 function box(l,r,b,h,f,k,tone,kind=0,skip=''){
  if(!skip.includes('f'))quad([l,b,f],[r,b,f],[r,h,f],[l,h,f],tone,kind)
  if(!skip.includes('k'))quad([r,b,k],[l,b,k],[l,h,k],[r,h,k],tone,kind)
  if(!skip.includes('l'))quad([l,b,k],[l,b,f],[l,h,f],[l,h,k],tone,kind)
  if(!skip.includes('r'))quad([r,b,f],[r,b,k],[r,h,k],[r,h,f],tone,kind)
  if(!skip.includes('t'))quad([l,h,f],[r,h,f],[r,h,k],[l,h,k],tone,kind)
  if(!skip.includes('b'))quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],tone,kind)
 }
 function card(x,y,d,w,h,cell,kind=2,lean=0,tone=0xffffff){
  quad([x-w/2,y,d],[x+w/2,y,d],[x+w/2,y+h,d+lean],[x-w/2,y+h,d+lean],tone,kind,cell)
 }
 // 大きな絵の一部だけを貼る。area は絵全体の [左,右,下,上]
 function skin(l,r,b,h,d,cell,area,kind=2,tone=0xffffff){
  const [u,v,s,t]=uvOf(cell),[L,R,B,H]=area,p=x=>u+(s-u)*(x-L)/(R-L),q=y=>v+(t-v)*(H-y)/(H-B)
  quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],tone,kind,[p(l),q(h),p(r),q(b)])
 }
 // 開口を避けて面を張る。holes は [左,右,下,上]
 function wall(l,r,b,h,holes,draw){
  const xs=[l,r],ys=[b,h]
  for(const o of holes){xs.push(o[0],o[1]);ys.push(o[2],o[3])}
  const sort=(a,p,q)=>[...new Set(a.filter(v=>v>=p&&v<=q))].sort((m,n)=>m-n),x=sort(xs,l,r),y=sort(ys,b,h)
  for(let j=1;j<y.length;j++){
   let from=-1
   for(let i=1;i<=x.length;i++){
    const open=i<x.length&&holes.some(o=>(x[i-1]+x[i])/2>o[0]&&(x[i-1]+x[i])/2<o[1]&&(y[j-1]+y[j])/2>o[2]&&(y[j-1]+y[j])/2<o[3])
    if(i<x.length&&!open){if(from<0)from=i-1}
    else if(from>=0){draw(x[from],x[i-1],y[j-1],y[j]);from=-1}
   }
  }
 }
 function tube(p,q,r,tone,kind=1,n=mobile?5:8,cap=true,r2=r){
  const a=q[0]-p[0],b=q[1]-p[1],c=q[2]-p[2],l=Math.hypot(a,b,c);if(l<1e-6)return
  const t=[a/l,b/l,c/l],m=Math.abs(t[1])<.9?[0,1,0]:[1,0,0]
  const s=[t[1]*m[2]-t[2]*m[1],t[2]*m[0]-t[0]*m[2],t[0]*m[1]-t[1]*m[0]],e=Math.hypot(...s);s.forEach((v,i)=>s[i]=v/e)
  const v=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],g=layer(kind),o=g.p.length/3
  for(let i=0;i<=n;i++){
   const w=tau*i/n,x=Math.cos(w),y=Math.sin(w),out=s.map((z,j)=>x*z+y*v[j])
   vertex(g,p.map((z,j)=>z+r*out[j]),tone,kind,0,0,out);vertex(g,q.map((z,j)=>z+r2*out[j]),tone,kind,0,0,out)
   if(i<n)g.i.push(o+2*i,o+2*i+2,o+2*i+1,o+2*i+1,o+2*i+2,o+2*i+3)
  }
  if(cap)for(const [w,rr,sign] of [[p,r,0],[q,r2,1]]){
   const z=g.p.length/3
   for(let i=0;i<n;i++){const f=tau*i/n;vertex(g,w.map((zz,j)=>zz+rr*(Math.cos(f)*s[j]+Math.sin(f)*v[j])),tone,kind)}
   for(let i=1;i<n-1;i++)g.i.push(z,z+i,z+i+1)
  }
 }
 const post=(x,d,b,h,r,tone,kind=1,r2=r,n)=>tube([x,b,d],[x,h,d],r,tone,kind,n,true,r2)
 function path(points,r,tone,kind=1,n){for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,tone,kind,n,i===1||i===points.length-1)}
 // 楕円体。from,to は高さ方向の範囲（-1 下端、1 上端）
 function ball(x,y,d,r,tone,kind=8,ry=r,n=mobile?10:18,rz=r,from=-1,to=1){
  const m=Math.max(2,Math.round(n/2*(to-from)/2)),g=layer(kind),o=g.p.length/3,A=Math.asin(from),B=Math.asin(to)
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const p=A+(B-A)*j/m,t=tau*i/n,q=[Math.cos(p)*Math.cos(t),Math.sin(p),Math.cos(p)*Math.sin(t)]
   vertex(g,[x+r*q[0],y+ry*q[1],d+rz*q[2]],tone,kind,0,0,[q[0]/r,q[1]/ry,q[2]/rz])
   if(i<n&&j<m){const a=o+i+j*(n+1);g.i.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}
  }
 }
 // 球面に沿って絵を貼る。a0..a1 は水平角、b0..b1 は仰角（正面が 0）
 function decal(x,y,d,r,ry,a0,a1,b0,b1,cell,kind=15,rz=r,n=mobile?6:12){
  const [l,t,q,h]=uvOf(cell),g=layer(kind),o=g.p.length/3
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const a=a0+(a1-a0)*i/n,b=b0+(b1-b0)*j/n,w=[Math.cos(b)*Math.sin(a),Math.sin(b),-Math.cos(b)*Math.cos(a)]
   vertex(g,[x+r*w[0],y+ry*w[1],d+rz*w[2]],0xffffff,kind,l+(q-l)*i/n,h+(t-h)*j/n,w)
   if(i<n&&j<n){const k=o+i+j*(n+1);g.i.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}
  }
 }
 // 断面 loop [[x,d],...] を高さごとの倍率で積む。sections は [高さ,倍率x,倍率d,中心x,中心d]
 function stack(loop,sections,tone,kind=8,{cap=true,smooth=true}={}){
  const n=loop.length,at=(s,i)=>{const [y,a,b=a,u=0,v=0]=s,p=loop[(i+n)%n];return [u+p[0]*a,y,v+p[1]*b]}
  for(let j=1;j<sections.length;j++)for(let i=0;i<n;i++){
   const s=sections[j-1],t=sections[j],p=[at(s,i),at(s,i+1),at(t,i+1),at(t,i)]
   let normals
   if(smooth){const f=k=>{const a=at(s,k-1),b=at(s,k+1);return [b[2]-a[2],0,a[0]-b[0]]};normals=[f(i),f(i+1),f(i+1),f(i)]}
   quad(...p,tone,kind,null,normals)
  }
  if(cap)for(const s of [sections[0],sections.at(-1)])for(let i=1;i<n-1;i++)tri(at(s,0),at(s,i),at(s,i+1),tone,kind)
 }
 const ring=(n,a=1,b=a,turn=0)=>Array.from({length:n},(_,i)=>[a*Math.cos(tau*i/n+turn),b*Math.sin(tau*i/n+turn)])
 // 角の丸い矩形の輪郭（x,y）
 function rounded(l,r,b,h,k,n=mobile?2:4){
  const out=[]
  for(const [x,y,s] of [[r-k,b+k,-1],[r-k,h-k,0],[l+k,h-k,1],[l+k,b+k,2]])for(let i=0;i<=n;i++){const a=Math.PI/2*(s+i/n);out.push([x+k*Math.cos(a),y+k*Math.sin(a)])}
  return out
 }
 // 窓枠。外側から w だけ内へ入る縁を、d から手前へ t だけ出す
 function frame(l,r,b,h,k,w,d,t,tone,kind=8,inner=.05){
  const A=rounded(l,r,b,h,k),B=rounded(l+w,r-w,b+w,h-w,Math.max(.01,k-w)),n=A.length
  for(let i=0;i<n;i++){
   const a=A[i],c=A[(i+1)%n],e=B[i],f=B[(i+1)%n]
   quad([a[0],a[1],d-t],[c[0],c[1],d-t],[f[0],f[1],d-t],[e[0],e[1],d-t],tone,kind)
   quad([a[0],a[1],d],[c[0],c[1],d],[c[0],c[1],d-t],[a[0],a[1],d-t],tone,kind)
   quad([e[0],e[1],d-t],[f[0],f[1],d-t],[f[0],f[1],d+inner],[e[0],e[1],d+inner],tone,kind)
  }
  return B
 }
 // 輪郭の内側を平らに塗る
 function plate(points,d,tone,kind=8){for(let i=1;i<points.length-1;i++)tri([...points[0],d],[...points[i],d],[...points[i+1],d],tone,kind)}
 // 正面を向く円環と円板
 function wheelRing(x,y,d,r,w,t,tone,kind=1,n=mobile?14:28){
  const at=(q,i,z)=>[x+q*Math.cos(tau*i/n),y+q*Math.sin(tau*i/n),z],out=i=>[Math.cos(tau*i/n),Math.sin(tau*i/n),0]
  for(let i=0;i<n;i++){
   quad(at(r,i,d-t),at(r,i+1,d-t),at(r-w,i+1,d-t),at(r-w,i,d-t),tone,kind)
   quad(at(r,i,d),at(r,i+1,d),at(r,i+1,d-t),at(r,i,d-t),tone,kind,null,[out(i),out(i+1),out(i+1),out(i)])
   if(w<r-.002)quad(at(r-w,i,d-t),at(r-w,i+1,d-t),at(r-w,i+1,d),at(r-w,i,d),tone,kind)
  }
 }
 const disc=(x,y,d,r,tone,kind=8,t=.01,n=mobile?10:20)=>wheelRing(x,y,d,r,r-.001,t,tone,kind,n)
 function tyre(x,y,d,r,w,hub=0xb9bbbd,cover=false){
  // d が外側の面。奥へ w
  const n=mobile?14:26
  tube([x,y,d+.01],[x,y,d+w],r,0x17181a,0,n,true)
  wheelRing(x,y,d+.01,r*.97,r*.36,.012,0x1d1e20,0,n)
  disc(x,y,d+.012,r*.62,hub,1,.006)
  if(cover)ball(x,y,d+.012,r*.42,0xc9cbcd,1,r*.42,mobile?8:14,.06)
  else{disc(x,y,d+.004,r*.2,0x8b8d90,1,.02);if(!mobile)for(let i=0;i<6;i++)disc(x+r*.4*Math.cos(tau*i/6),y+r*.4*Math.sin(tau*i/6),d+.004,r*.07,0x4c4e52,0,.003,8)}
 }
 const shadow=(x,d,a,b,y=.022)=>quad([x-a,y,d-b],[x+a,y,d-b],[x+a,y,d+b],[x-a,y,d+b],0,9,[0,0,1,1])
 const pane=(l,r,b,h,d,tone=0xffffff)=>quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],tone,10)
 const film=(l,r,b,h,d,cell,tone=0xffffff)=>quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],tone,11,cell)
 return {T,mobile,cells,random,within,quad,tri,box,card,skin,wall,tube,post,path,ball,decal,stack,ring,rounded,frame,plate,wheelRing,disc,tyre,shadow,pane,film,solid,clear}
}

// ---- 塗り ----
const common=`
varying float layer;
varying vec3 roundN;
uniform sampler2D sweetsPage;
uniform float captureFloor;
uniform vec4 sweetsSite;
float grainS(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float grainV(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grainS(i),grainS(i+vec2(1.,0.)),f.x),mix(grainS(i+vec2(0.,1.)),grainS(i+1.),f.x),f.y);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
 if(dot(roundN,roundN)>.2){n=normalize(roundN);if(dot(n,eye)<0.)n=normalize(n-1.02*dot(n,eye)*eye);}
 float face=abs(dot(eye,n)),rim=pow(clamp(1.-face,0.,1.),4.);
 vec2 e=P.xz-sweetsSite.xy,q=vec2(dot(e,sweetsSite.zw),dot(e,vec2(sweetsSite.w,-sweetsSite.z)));
 vec3 m=vec3(dot(n.xz,sweetsSite.zw),n.y,dot(n.xz,vec2(sweetsSite.w,-sweetsSite.z)));
 int k=int(layer+.5);
 float on=max(night,smoothstep(.13,.82,after));
 // 幕の下かどうか。縁は光が回り込むので幅を持たせる
 float under=smoothstep(-.5,.5,q.x)*smoothstep(12.4,11.4,q.x)*smoothstep(-.6,.7,q.y)*smoothstep(17.6,16.4,q.y)*step(P.y,5.4);
 vec3 R=reflect(-eye,n);
 // 昼。白い幕を通った光が上から、開いた正面と奥から空の光が入る
 vec3 tent=vec3(.545,.54,.515)*(.76+.24*n.y)+vec3(.13,.142,.16)*(exp(-.32*max(0.,q.y))*max(0.,-m.z)+.6*exp(-.3*max(0.,16.8-q.y))*max(0.,m.z)+.45*exp(-.5*max(0.,q.x))*max(0.,-m.x)+.45*exp(-.5*max(0.,11.8-q.x))*max(0.,m.x));
 tent*=mix(vec3(1.),vec3(1.02,.82,.66),dusk);
 // 夜。棟の両側に並ぶ2列の投光器
 vec3 lamps=vec3(.105,.102,.094);
 for(int i=0;i<2;i++){
  vec3 L=vec3((i==0?4.61:7.05)-q.x,4.3-P.y,clamp(q.y,1.6,14.2)-q.y);float r=dot(L,L);
  lamps+=vec3(1.,.965,.89)*(.24+.76*max(0.,dot(m,L)/sqrt(r+.001)))*5.7/(r+2.4);
 }
 vec3 E=mix(vec3(.37,.40,.445)*(.74+.26*n.y),vec3(.026,.031,.047),on);
 if(on<.98)E+=lightAt(P,n)*max(dot(n,sun),0.)*mix(vec3(.88,.83,.74),vec3(.62,.36,.2),dusk)*(1.-on);
 vec2 off=max(vec2(-q.x,-q.y),max(q-vec2(11.8,16.8),0.));
 E+=vec3(.36,.345,.31)*on*exp(-.42*length(max(off,0.))-.5*max(0.,P.y-3.4))*(.7+.3*n.y);
 float low=lightAt(P,n)*max(dot(n,sun),0.)*(1.-on);
 E=mix(E,mix(tent+low*mix(vec3(.7,.66,.59),vec3(.55,.32,.18),dusk),lamps,on),under);
`
const solidMain=common+`
 vec3 base=col;
 if(k==2||k==5||k==14||k==15)base=texture2D(sweetsPage,U).rgb*col;
 float along=abs(m.x)>abs(m.z)?q.y:q.x,far=exp(-.075*length(cameraPosition-P));
 if(k==3){
  // 黒い舗装。骨材の粒と、補修の継ぎ目に沿うわずかな濃淡
  base*=.86+.17*grainV(q*2.3)+.2*(grainS(floor(q*150.))-.5)*far+.1*(grainV(q*34.)-.5)*far;
 }
 if(k==6){
  float s=abs(n.y)>.5?q.x+q.y*.13:P.y,w=abs(n.y)>.5?q.y:along;
  base*=.95+.06*sin(w*96.+5.*sin(s*3.1+w*11.))*far+.05*(grainV(vec2(s*3.,w*60.))-.5);
 }
 if(k==18){
  // 裏の縦格子。見分けられない距離では平均の濃さへ
  float w=along/.105,px=max(fwidth(w),.001),gap=smoothstep(.5+px,.5,fract(w));
  if(px<.45&&fract(w)>.55)discard;
  base*=mix(1.,.8,step(.45,px));
 }
 if(k==17){float w=along/.19,px=max(.05,fwidth(w));base*=1.-.16*step(fract(w),px)*(.05/px);}
 vec3 lit=base*base*E;
 if(k==7){
  // 白い幕。内側は透けた光、外側は空と日を受ける
  vec3 inward=vec3(5.9,2.4,8.4)-vec3(q.x,P.y,q.y);
  float inside=step(0.,dot(inward,m));
  vec3 through=mix(mix(vec3(.80,.79,.75),vec3(.80,.60,.45),dusk)*(.9+.1*smoothstep(3.2,5.2,P.y)),vec3(.36,.35,.32)*(1.+.35*exp(-.5*abs(q.x-5.8))),on);
  vec3 outside=mix(vec3(.40,.425,.465)*(.8+.2*n.y),vec3(.03,.034,.046)+vec3(.115,.108,.09),on);
  if(on<.98)outside+=lightAt(P,n)*max(dot(n,sun),0.)*mix(vec3(.84,.8,.72),vec3(.62,.36,.2),dusk)*(1.-on);
  lit=base*base*mix(outside,through,inside);
 }
 if(k==13||k==14){
  // 横に細かい凹凸のある箱の側面
  float w=P.y/.046,px=fwidth(w),bump=cos(w*6.2832)*(1.-smoothstep(.25,.7,px));
  lit*=1.+.11*bump;
 }
 if(k==20){float w=sin(along*41.+1.7*sin(along*9.+P.y*.6));lit*=.72+.3*w;}
 if(k==21){vec2 g=fract((q+vec2(q.y,-q.x))*17.)-.5;lit*=.86+.3*smoothstep(.2,.08,abs(g.x)+abs(g.y)*.5)*far;}
 if(k==1||k==21){
  float brushed=grainV(vec2(along*3.,P.y*170.))*far;
  lit*=.62+.3*face+.1*brushed;lit+=E*(.03+.34*rim);
  lit+=E*.2*pow(max(0.,dot(R,normalize(vec3(.12,1.,.1)))),18.);
 }
 if(k==8||k==13||k==14||k==15){
  lit+=E*(.045*rim+.15*pow(max(0.,dot(R,normalize(vec3(.1,1.,-.08)))),34.));
 }
 if(k==12)lit=base*base*mix(vec3(.40,.39,.36),vec3(.92,.88,.79),on)*(.82+.18*n.y);
 if(k==4)lit=base*base*mix(1.2,2.1,on);
 if(k==5)lit=base*base*mix(.95,1.3,on);
 if(k==19)lit=base*base*mix(vec3(.9),vec3(2.4,2.34,2.2),on);
 gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),1.);
}`
const clearMain=common+`
 vec3 lit;float alpha;
 if(k==9){
  alpha=.42*(1.-smoothstep(.06,1.,length((U-.5)*2.)));lit=vec3(.008);
 }else if(k==11){
  vec4 art=texture2D(sweetsPage,U);alpha=art.a*.97;if(alpha<.02)discard;
  lit=art.rgb*art.rgb*col*E;
 }else{
  vec3 scene;
  if(under>.5)scene=mix(vec3(.60,.59,.56),vec3(.30,.29,.265),on)*smoothstep(-.5,.7,R.y)+vec3(.09)*(1.-on);
  else if(R.y>0.)scene=atmosphere(normalize(vec3(R.x,max(.02,R.y),R.z)))*.85;
  else scene=mix(vec3(.30,.31,.33),vec3(.014,.017,.028),on);
  float f=.045+.955*pow(clamp(1.-face,0.,1.),k==16?3.2:5.);
  // 棚に並ぶ投光器の映り込みだけを小さく置く
  float spark=on*pow(max(0.,dot(R,normalize(vec3(.0,1.,.0)))),60.);
  alpha=clamp(f*(k==16?.85:.9)+(k==16?.045:.03)+spark*.35,0.,.93);
  lit=scene*mix(vec3(1.),col*col,.4)+vec3(1.,.97,.9)*spark;
 }
 gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),alpha);
}`
export function sweetsMeshes(T,env,site,kit,texture,name='月化粧とうなぎパイ'){
 const {light,air,shade,vert,varying}=env
 const uniforms={...light.uniforms,sweetsPage:{value:texture},sweetsSite:{value:new T.Vector4(...site)}}
 const anchor=['U=uv;','col=vec3(1.);'];for(const a of anchor)if(!vert.includes(a))throw new Error('頂点シェーダーの差し込み位置がありません')
 const vertexShader='attribute vec4 tones;\nattribute vec4 soft;\nvarying float layer;\nvarying vec3 roundN;\n'+vert.replace(anchor[0],'U=uv;layer=tones.w*255.;roundN=soft.xyz;').replace(anchor[1],'col=tones.rgb;')
 const parts=[]
 for(const [b,glass] of [[kit.solid,false],[kit.clear,true]]){
  if(!b.i.length)continue
  const g=new T.BufferGeometry(),n=b.p.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('tones',new T.BufferAttribute(new Uint8Array(b.c),4,true))
  g.setAttribute('soft',new T.BufferAttribute(Int8Array.from(b.n,v=>Math.round(v)),4,true))
  g.setAttribute('uv',new T.BufferAttribute(Uint16Array.from(b.u,v=>Math.round(v*65535)),2,true))
  g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(b.i):new Uint16Array(b.i),1))
  g.computeBoundingSphere()
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:varying+air+shade+(glass?clearMain:solidMain),side:T.DoubleSide,transparent:glass,depthWrite:!glass})
  if(glass)material.forceSinglePass=true
  const mesh=new T.Mesh(g,material)
  mesh.name=name+(glass?' 透明板と接地影':'');if(glass)mesh.renderOrder=2
  parts.push(mesh)
 }
 return parts
}
