// L05 未来の都市の部材。館内座標 [u,y,v] で形を積み、最後に会場座標へ移す。
// 灯具と画面の明るさは平面の分布図に一度だけ配り、全ての面が法線の向きに沿ってそこから受け取る。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {attachDetail} from './detail-assets.js'
import {F,world,origin,eu,ev,height,code} from './hall-l05-plan.js'

const pi=Math.PI
export const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]
export const tint=c=>typeof c==='number'?hex(c):c
export const mul=(c,t)=>tint(c).map(x=>x*t)
export const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
export const seeded=n=>()=>{n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return ((n^n>>>14)>>>0)/4294967296}
// 面の仕上げ。uv.x=-2-番号、uv.y=付随値。
export const K={matte:0,glow:1,gloss:2,metal:3,floor:4,paver:5,wool:6,carpet:7,film:8,velvet:9,card:10,turf:11,flow:12,water:13,black:14,pulse:15,stone:16,wood:17,chrome:18}
const kind=k=>Array.isArray(k)?[-2-k[0],k[1]]:[-2-k,0]
// (u,v) に置き、forward を正面とする。x は正面に向かって右、z は前、y は床から。
export function place(u,v,forward=[0,1],y=F){
 const l=Math.hypot(...forward),f=[forward[0]/l,forward[1]/l]
 return (x,h,z)=>[u-f[1]*x+f[0]*z,y+h,v+f[0]*x+f[1]*z]
}
// M の正面（+z）を見る人から見て、左下・右下・右上・左上の順の四隅。
export const front=(M,x0,x1,y0,y1,z)=>[M(x1,y0,z),M(x0,y0,z),M(x0,y1,z),M(x1,y1,z)]
const still=(x,y,z)=>[x,y,z]
export function along(a,b){
 const l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l]
 return {l,d,at:(s,off=0)=>[a[0]+d[0]*s-d[1]*off,a[1]+d[1]*s+d[0]*off]}
}
export function track(list){
 const s=[0];for(let i=1;i<list.length;i++)s.push(s[i-1]+Math.hypot(list[i][0]-list[i-1][0],list[i][1]-list[i-1][1]))
 const length=s.at(-1)
 const at=(t,off=0)=>{
  t=Math.max(0,Math.min(length,t));let i=1;while(i<s.length-1&&s[i]<t)i++
  const a=list[i-1],b=list[i],l=s[i]-s[i-1]||1,f=(t-s[i-1])/l,d=[(b[0]-a[0])/l,(b[1]-a[1])/l]
  return [a[0]+(b[0]-a[0])*f-d[1]*off,a[1]+(b[1]-a[1])*f+d[0]*off]
 }
 const dir=t=>{const a=at(t-.05),b=at(t+.05),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 return {length,at,dir,s}
}

export function builder(){
 const P=[],N=[],C=[],X=[],I=[]
 const put=(p,n,c,t)=>{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);C.push(c[0],c[1],c[2]);X.push(t[0],t[1]);return P.length/3-1}
 function normal(v){
  let x=0,y=0,z=0
  for(let i=0,j=v.length-1;i<v.length;j=i++){const a=v[j],b=v[i];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])}
  const l=Math.hypot(x,y,z);return l<1e-10?null:[x/l,y/l,z/l]
 }
 // c は一色か頂点ごとの配列、uv を渡すと刷り面。
 function face(v,c,k=0,uv){
  const n=normal(v);if(!n)return
  const each=Array.isArray(c)&&(Array.isArray(c[0])||c.length===v.length&&v.length!==3&&typeof c[0]==='number'&&c[0]>1),one=each?null:tint(c),t=uv?null:kind(k),s=P.length/3
  v.forEach((p,i)=>put(p,n,each?tint(c[i]):one,uv?uv[i]:t))
  for(let i=2;i<v.length;i++)I.push(s,s+i-1,s+i)
 }
 const spread=(r,e=0)=>[[r[0]+e,r[1]],[r[2]+e,r[1]],[r[2]+e,r[3]],[r[0]+e,r[3]]]
 const wall=(a,b,y,h,c,k=0)=>face([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],h,b[1]],[a[0],h,a[1]]],c,k)
 // 刷り面。a が見る人から左、b が右。glow=2 は画面・内照、0 は光を受ける印刷。
 const board=(a,b,y,h,rect,c=[1,1,1],glow=0)=>face([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],h,b[1]],[a[0],h,a[1]]],c,0,spread(rect,glow))
 const sheet=(v,rect,c=[1,1,1],glow=0)=>face(v,c,0,spread(rect,glow))
 // 屋根と傾斜面の内張りに突き当たるまで立ち上げる壁。
 function shell(a,b,h,c,k=0,y=F,step=1.3){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/step)),q=i=>{
   const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];return [...p,Math.max(y,Math.min(h,height(...p)))]
  }
  for(let i=0;i<n;i++){const p=q(i),r=q(i+1);face([[p[0],y,p[1]],[r[0],y,r[1]],[r[0],r[2],r[1]],[p[0],p[2],p[1]]],c,k)}
 }
 function clip(v,axis,x,s){
  const out=[]
  for(let i=0;i<v.length;i++){
   const a=v[i],b=v[(i+1)%v.length],l=(a[axis]-x)*s,h=(b[axis]-x)*s
   if(l>=0)out.push(a)
   if(l>=0!==h>=0)out.push([a[0]+(b[0]-a[0])*l/(l-h),a[1]+(b[1]-a[1])*l/(l-h)])
  }
  return out
 }
 // 凸多角形の天井。低い側は傾斜した外皮の内張りに沿う。
 function lid(poly,h,c,k=0,step=1.6){
  const U=poly.map(p=>p[0]),V=poly.map(p=>p[1]),u0=Math.min(...U),u1=Math.max(...U),v0=Math.min(...V),v1=Math.max(...V)
  const m=Math.ceil((u1-u0)/step),n=Math.ceil((v1-v0)/step)
  for(let i=0;i<m;i++){
   const l=clip(clip(poly,0,u0+(u1-u0)*i/m,1),0,u0+(u1-u0)*(i+1)/m,-1);if(l.length<3)continue
   for(let j=0;j<n;j++){
    const q=clip(clip(l,1,v0+(v1-v0)*j/n,1),1,v0+(v1-v0)*(j+1)/n,-1)
    if(q.length>2)face(q.map(([u,v])=>[u,Math.max(F,Math.min(h,height(u,v))),v]),c,k)
   }
  }
 }
 const triangles=poly=>T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(p[0],p[1])),[])
 // 水平の面。凹んだ輪郭も受ける。
 function flat(poly,y,c,k=0,M=still){
  const s=P.length/3,col=tint(c),t=kind(k)
  for(const [u,v] of poly)put(M(u,y,v),[0,1,0],col,t)
  for(const [a,b,d] of triangles(poly))I.push(s+a,s+b,s+d)
 }
 function prism(poly,y,h,c,k=0,top=c,topK=k,M=still){
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length]
   face([M(a[0],y,a[1]),M(b[0],y,b[1]),M(b[0],h,b[1]),M(a[0],h,a[1])],c,k)
  }
  if(top!==null)flat(poly,h,top,topK,M)
  if(y>F+.06)flat(poly,y,c,k,M)
 }
 function box(x0,x1,y0,y1,z0,z1,c,k=0,M=still){
  prism([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y0,y1,c,k,c,k,M)
 }
 // 点 a から b へ向かう幅 w の角材。
 function bar(a,b,y,h,w,c,k=0){
  const {l,at}=along(a,b);prism([at(0,-w/2),at(l,-w/2),at(l,w/2),at(0,w/2)],y,h,c,k)
 }
 function rod(a,b,r,c,k=0,n=8,r2=r,caps=true){
  if(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])<1e-5)return
  const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),e=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),f=new T.Vector3().crossVectors(d,e)
  const s=P.length/3,col=tint(c),t=kind(k)
  for(let i=0;i<=n;i++){
   const g=i/n*2*pi,q=[0,1,2].map(j=>Math.cos(g)*e.getComponent(j)+Math.sin(g)*f.getComponent(j))
   put(a.map((x,j)=>x+q[j]*r),q,col,t);put(b.map((x,j)=>x+q[j]*r2),q,col,t)
   if(i)I.push(s+2*i-2,s+2*i-1,s+2*i+1,s+2*i-2,s+2*i+1,s+2*i)
  }
  if(caps)for(const [p,w,g] of [[a,r,-1],[b,r2,1]]){
   if(w<.012)continue
   const o=P.length/3,q=[d.x*g,d.y*g,d.z*g]
   for(let i=0;i<n;i++){const x=i/n*2*pi;put([0,1,2].map(j=>p[j]+w*(Math.cos(x)*e.getComponent(j)+Math.sin(x)*f.getComponent(j))),q,col,t)}
   for(let i=2;i<n;i++)I.push(o,o+i-1,o+i)
  }
 }
 const pipe=(list,r,c,k=0,n=6)=>{for(let i=1;i<list.length;i++)rod(list[i-1],list[i],r,c,k,n,r,i===1||i===list.length-1)}
 // f(s,t)→点。滑らかな法線を差分で求める。
 function grid(f,m,n,c,k=0,uv,wrap=false){
  const q=[];for(let j=0;j<=n;j++)for(let i=0;i<=m;i++)q.push(f(i/m,j/n))
  const get=(i,j)=>q[Math.max(0,Math.min(n,j))*(m+1)+(wrap?(i+m)%m:Math.max(0,Math.min(m,i)))]
  const s=P.length/3,one=typeof c==='function'?null:tint(c),t=kind(k)
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   const a=get(i+1,j),b=get(i-1,j),d=get(i,j+1),e=get(i,j-1),x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[d[0]-e[0],d[1]-e[1],d[2]-e[2]]
   let g=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];const l=Math.hypot(...g);g=l<1e-9?[0,1,0]:g.map(w=>w/l)
   put(q[j*(m+1)+i],g,one||tint(c(i/m,j/n)),uv?uv(i/m,j/n):t)
   if(i&&j){const o=s+j*(m+1)+i;I.push(o-m-2,o-m-1,o,o-m-2,o,o-1)}
  }
 }
 // 軸 M(0,0,0) まわりの回転体。profile=[[半径,高さ],…]
 function lathe(M,profile,c,k=0,n=24,part=1){
  const {length,at}=track(profile)
  grid((s,t)=>{const [r,y]=at(t*length),a=s*2*pi*part;return M(r*Math.cos(a),y,r*Math.sin(a))},n,Math.max(1,profile.length-1)*2,c,k,null,part===1)
 }
 function orb([u,y,v],r,c,k=0,n=16,h=r){
  grid((s,t)=>{const a=s*2*pi,b=(t-.5)*pi;return [u+r*Math.cos(b)*Math.cos(a),y+h*Math.sin(b),v+r*Math.cos(b)*Math.sin(a)]},n,Math.max(4,n>>1),c,k,null,true)
 }
 const disc=([u,v],r,y,c,k=0,n=32)=>flat(Array.from({length:n},(_,i)=>[u+r*Math.cos(i/n*2*pi),v+r*Math.sin(i/n*2*pi)]),y,c,k)
 // 点列に沿う曲面壁。top は数値か弧長の関数。uv は (弧長の割合, 高さの割合)→刷り面。
 function ribbon(list,y,top,c,k=0,uv,rows=1,step=0){
  const q=track(list),m=step?Math.ceil(q.length/step):list.length-1,h=typeof top==='function'?top:()=>top,low=typeof y==='function'?y:()=>y
  grid((s,t)=>{const p=step?q.at(s*q.length):list[Math.round(s*m)],a=low(s*q.length);return [p[0],a+(h(s*q.length)-a)*t,p[1]]},m,rows,c,k,uv)
 }
 // 厚みのある切り抜き板。outline は x,y の輪郭、M は (x,y,z)→館内座標。
 function plate(outline,w,M,c,k=0,edge=c){
  const tri=triangles(outline),col=tint(c),t=kind(k)
  const o=M(0,0,0),z=M(0,0,1),g=[z[0]-o[0],z[1]-o[1],z[2]-o[2]]
  for(const f of [w/2,-w/2]){
   const s=P.length/3,n=f>0?g:g.map(x=>-x)
   for(const [x,y] of outline)put(M(x,y,f),n,col,t)
   for(const [a,b,d] of tri)I.push(s+a,s+b,s+d)
  }
  const e=tint(edge)
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length]
   face([M(a[0],a[1],w/2),M(b[0],b[1],w/2),M(b[0],b[1],-w/2),M(a[0],a[1],-w/2)],e,k)
  }
 }
 // 面の立った岩や雲。M(x,y,z) で置く。
 function facet(M,[a,b,d],[p,q,r],c,k=0,rnd=Math.random,detail=1,rough=.3){
  const g=new T.IcosahedronGeometry(1,detail),v=g.attributes.position,seen=new Map,at=i=>{const w=[v.getX(i),v.getY(i),v.getZ(i)],n=w.map(x=>x.toFixed(2)).join();if(!seen.has(n))seen.set(n,1-rough*rnd());const s=seen.get(n);return M(a+w[0]*p*s,b+w[1]*q*s,d+w[2]*r*s)}
  for(let i=0;i<v.count;i+=3)face([at(i),at(i+1),at(i+2)],mul(c,.88+.18*rnd()),k)
  g.dispose()
 }
 function finish(make,name,group=25){
  if(!I.length)return null
  const n=P.length/3,pos=new Float32Array(n*3),nor=new Float32Array(n*3)
  const o=world(0,0,0),x=world(1,0,0),z=world(0,0,1),a=x[0]-o[0],b=x[2]-o[2],c=z[0]-o[0],d=z[2]-o[2]
  for(let i=0;i<n;i++){
   const j=i*3
   pos[j]=o[0]+a*P[j]+c*P[j+2];pos[j+1]=P[j+1];pos[j+2]=o[2]+b*P[j]+d*P[j+2]
   nor[j]=a*N[j]+c*N[j+2];nor[j+1]=N[j+1];nor[j+2]=b*N[j]+d*N[j+2]
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(X,2))
  g.setIndex(n>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1));g.computeBoundingSphere();g.computeBoundingBox()
  const mesh=new T.Mesh(g,make());mesh.name=name;mesh.userData.group=group
  return mesh
 }
 return {face,wall,board,sheet,shell,lid,flat,prism,box,bar,rod,pipe,grid,lathe,orb,disc,ribbon,plate,facet,finish,get size(){return I.length/3}}
}

// ---- 明るさの分布図 ----
export const FIELD=[-9,-3,156,40]
export function lightField(mobile){
 const G=mobile?.5:.25,W=FIELD[2]/G,H=FIELD[3]/G,sum=new Float32Array(W*H*4),day=new Float32Array(W*H),data=new Uint8Array(W*H*8)
 const texture=new T.DataTexture(data,W,H*2,T.RGBAFormat)
 texture.minFilter=texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;texture.needsUpdate=true
 // 通れない所の割合をぼかし、壁際と什器の足元の接触影に使う。
 const shade=new Float32Array(W*H)
 {
  const raw=new Float32Array(W*H)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=world(FIELD[0]+(i+.5)*G,0,FIELD[1]+(j+.5)*G);raw[i+W*j]=code(p[0],p[2])>=2?1:0}
  const r=mobile?1:2
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   let s=0,n=0
   for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const a=i+x,b=j+y,w=1/(1+x*x+y*y);if(a>=0&&b>=0&&a<W&&b<H)s+=raw[a+W*b]*w;n+=w}
   shade[i+W*j]=s/n
  }
 }
 // poly の中だけに配る。screen:[a,b,高さ,色,両面]、spot:[点,半径,強さ,色]、day:[a,b,強さ]
 function add(poly,{screens=[],spots=[],days=[]}){
  const cells=[]
  let v0=1e9,v1=-1e9;for(const [,v] of poly){v0=Math.min(v0,v);v1=Math.max(v1,v)}
  for(let j=Math.max(0,Math.floor((v0-FIELD[1])/G));j<Math.min(H,Math.ceil((v1-FIELD[1])/G));j++){
   const v=FIELD[1]+(j+.5)*G,cut=[]
   for(let i=0,k=poly.length-1;i<poly.length;k=i++){const [a,b]=poly[i],[c,d]=poly[k];if((b>v)!==(d>v))cut.push(a+(v-b)*(c-a)/(d-b))}
   cut.sort((a,b)=>a-b)
   for(let i=0;i+1<cut.length;i+=2)for(let x=Math.max(0,Math.ceil((cut[i]-FIELD[0])/G-.5));x<W&&FIELD[0]+(x+.5)*G<cut[i+1];x++)cells.push(x+W*j)
  }
  const points=[]
  for(const [a,b,h,c,both] of screens){
   const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/1.4)),e=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
   // 面の表は a から b を左右に見る側。
   for(let i=0;i<n;i++)points.push([a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n,-e[0],-e[1],l/n*h/pi,tint(c),both])
  }
  for(const o of cells){
   const u=FIELD[0]+(o%W+.5)*G,v=FIELD[1]+((o/W|0)+.5)*G
   let r=0,g=0,b=0,w=0
   for(const [x,y,nx,ny,s,c,both] of points){
    const a=u-x,d=v-y,q=a*a+d*d;if(q>190)continue
    let cos=(a*nx+d*ny)/Math.sqrt(q+.01);cos=both?Math.abs(cos):cos;if(cos<=0)continue
    const e=s*(.18+.82*cos)*cos/(q+.75);r+=c[0]*e;g+=c[1]*e;b+=c[2]*e
   }
   for(const [[x,y],R,s,c] of spots){
    const q=((u-x)**2+(v-y)**2)/(R*R);if(q>5)continue
    const e=s*Math.exp(-q*1.5);if(c){r+=c[0]*e;g+=c[1]*e;b+=c[2]*e}else w+=e
   }
   sum[o*4]+=r;sum[o*4+1]+=g;sum[o*4+2]+=b;sum[o*4+3]+=w
   for(const [a,b,s] of days){
    const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=(u-m[0])**2+(v-m[1])**2;day[o]+=s/(1+q*.055)
   }
  }
 }
 function commit(){
  const put=x=>Math.max(0,Math.min(255,Math.round(Math.sqrt(x/3)*255)))
  for(let i=0;i<W*H;i++){
   for(let k=0;k<4;k++)data[i*4+k]=put(sum[i*4+k])
   data[(W*H+i)*4]=Math.round(shade[i]*255);data[(W*H+i)*4+1]=put(day[i]);data[(W*H+i)*4+2]=0;data[(W*H+i)*4+3]=255
  }
  texture.needsUpdate=true
 }
 return {texture,add,commit,W,H,sum,day,dispose(){texture.dispose()}}
}

// ---- 材質 ----
const f3=(a)=>`vec2(${a[0].toFixed(9)},${a[1].toFixed(9)})`
export const common=`
uniform float captureFloor;
uniform sampler2D hMap;
const vec2 HO=${f3(origin)},HA=${f3(eu)},HB=${f3(ev)};
vec2 planOf(vec3 p){vec2 d=p.xz-HO;return vec2(dot(d,HA),dot(d,HB));}
vec2 planDir(vec3 n){return vec2(dot(n.xz,HA),dot(n.xz,HB));}
vec2 cellOf(vec2 q){return clamp((q-vec2(-9.,-3.))/vec2(156.,40.),vec2(.002,.006),vec2(.998,.994))*vec2(1.,.5);}
vec4 lampAt(vec2 q){vec4 m=textureLod(hMap,cellOf(q),0.);return m*m*3.;}
vec2 restAt(vec2 q){vec2 m=textureLod(hMap,cellOf(q)+vec2(0.,.5),0.).rg;return vec2(m.x,m.y*m.y*3.);}
float hash2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float soft2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),mix(hash2(i+vec2(0.,1.)),hash2(i+vec2(1.,1.)),f.x),f.y);}
vec3 daylight(){return mix(mix(vec3(.93,1.,1.07),vec3(1.,.68,.47),dusk),vec3(.03,.038,.06),max(night,after*.85));}
// 後段は表示値をそのまま受け取る。光を受ける面だけ、光の量を表示値へ直す。
vec3 enc(vec3 c){return pow(max(c*.62,vec3(0.)),vec3(.4545));}
vec3 gather(vec2 q,vec3 n,float y){
 vec2 d=planDir(n);
 vec4 a=lampAt(q+d*.9),b=lampAt(q+d*2.4);
 a=min(a,b*1.5+.05);
 float high=smoothstep(2.6,8.5,y);
 vec3 side=(a.rgb+b.rgb)*.62*mix(1.,.3,high);
 float top=(a.a*.66+b.a*.34)*(.3+.7*max(n.y,0.)+.16*length(d))*mix(1.,.5,high);
 return side+top*vec3(1.,.965,.905)+restAt(q+d*.6).y*daylight()*(.62+.38*abs(n.y))+mix(vec3(.010,.011,.014),vec3(.026,.029,.040),high);
}
// 光沢面へ映る、近くの画面と灯の色。
vec3 glints(vec2 q,vec3 r,float reach){
 vec2 d=planDir(r);
 return lampAt(q+d*.8*reach).rgb*.4+lampAt(q+d*2.1*reach).rgb*.36+lampAt(q+d*4.4*reach).rgb*.3;
}
`
const solidShader=varying+air+common+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 float k=floor(-U.x-1.5),p=U.y,lit=1.;
 vec2 q=planOf(P);
 vec3 c,glow=vec3(0.);
 if(k<.5)c=col*gather(q,n,P.y);
 else if(k<1.5){c=col;lit=0.;}
 else if(k<3.5||k>17.5){
  // 塗装・樹脂の光沢、金属、鏡面。
  vec3 r=reflect(-eye,n);
  float edge=pow(1.-sat(dot(n,eye)),4.);
  vec3 g=glints(q,r,1.),light=gather(q,n,P.y);
  float lamp=smoothstep(.955,.995,r.y)*lampAt(q).a+pow(sat(r.y),9.)*lampAt(q+planDir(r)*1.4).a*.3;
  if(k<2.5)c=col*light+(.026+.32*edge)*g+lamp*vec3(.24);
  else if(k<3.5)c=col*(light*.45+g*.9+lamp*.8)+edge*g*.25;
  else c=col*(g*1.2+light*.22+lamp*1.2)+edge*g*.4;
 }else if(k<4.5||(k>6.5&&k<7.5)||(k>11.5&&k<14.5)){
  // 磨いた暗い床、絨毯、流線の床、水面、黒い鏡面の壁。
  vec3 light=gather(q,n,P.y);
  float ao=n.y>.7?mix(.3,1.,smoothstep(.16,.95,restAt(q).x)):1.;
  vec3 r=reflect(-eye,n);
  vec2 d=planDir(r);float slope=max(.09,abs(r.y)),run=length(d);
  vec2 aim=d/max(.05,run);
  float reach=min(11.,1.25*run/slope);
  vec3 far=lampAt(q+aim*reach*.55).rgb*.55+lampAt(q+aim*reach).rgb*.65+lampAt(q+aim*min(13.,reach*1.7)).rgb*.35;
  float fres=.045+.955*pow(1.-sat(abs(dot(n,eye))),5.);
  if(k<4.5){
   float grain=.93+.14*soft2(q*19.)*soft2(q*3.1);
   c=col*light*ao*grain+far*(.030+.40*fres)*ao;
  }else if(k<7.5){
   // 三角の色片を散らした絨毯。
   vec2 g=q*vec2(1.55,1.79),cell=floor(g),f=fract(g);
   float flip=step(f.x+f.y,1.);
   float id=hash2(cell+flip*17.3);
   vec3 hue=id<.2?vec3(.80,.60,.10):id<.4?vec3(.10,.32,.62):id<.6?vec3(.72,.26,.36):id<.8?vec3(.14,.46,.24):vec3(.78,.32,.09);
   float on=step(.88,hash2(cell*1.7+flip*5.1+3.));
   vec2 e=flip>.5?f:1.-f;float rim=min(min(e.x,e.y),1.-e.x-e.y);
   float fibre=.84+.32*hash2(floor(q*160.));
   c=(mix(vec3(.062,.058,.062),hue*.42,on*smoothstep(.05,.075,rim)))*light*ao*fibre;
  }else if(k<12.5){
   // 光の流線が渦を巻く床。
   vec2 o=q-vec2(115.1,14.54);float w=atan(o.y,o.x),l=length(o);
   float line=0.;
   for(int i=0;i<3;i++){float s=float(i);float wave=l*(2.3+s*.9)-w*(1.+s)+sin(w*3.+s*2.1+time*.12)*.55-time*(.10+.05*s);line+=smoothstep(.93,.995,cos(wave*3.1416));}
   c=col*light*ao+far*(.05+.4*fres);glow=mix(vec3(.10,.50,.52),vec3(.55,.90,.78),sat(.5+.5*sin(w*2.+l)))*line*.36*smoothstep(4.6,.9,l);
  }else if(k<13.5){
   // 水中工事の床。揺らした升目の境界を二重に重ね、水面の網目の光にする。
   float net=0.;
   for(int i=0;i<2;i++){
    float s=float(i),t=time*(.42+.11*s);vec2 a=q*(1.5+1.1*s)+s*7.3;a+=vec2(sin(a.y*1.3+t),cos(a.x*1.2-t*.9))*.34;
    vec2 cell=floor(a),f=fract(a);float d1=9.,d2=9.;
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));float h=hash2(cell+g+s*3.1);vec2 o=g+.5+.42*vec2(sin(6.283*h+t),cos(11.7*h+t*1.1))-f;float d=dot(o,o);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
    net+=smoothstep(.34,.0,sqrt(d2)-sqrt(d1))*(.7-.3*s);
   }
   c=mix(vec3(.004,.15,.31),vec3(.010,.27,.50),soft2(q*.6+vec2(time*.05,0.)))+vec3(.05,.25,.31)*net*net+far*fres*.4;lit=0.;
  }else c=col*light+far*(.10+.55*fres);
 }else if(k<5.5){
  // 回廊の平板。目地と骨材。
  vec2 g=vec2(q.x*.94-q.y*.341,q.x*.341+q.y*.94)/.3;vec2 f=abs(fract(g)-.5);
  float joint=smoothstep(.484,.497,max(f.x,f.y)),tone=.93+.1*hash2(floor(g))+.06*(soft2(q*47.)-.5);
  c=col*tone*mix(1.,.42,joint)*gather(q,n,P.y)*mix(.34,1.,smoothstep(.1,.9,restAt(q).x));
 }else if(k<6.5)c=col*(.88+.2*soft2(q*vec2(31.,31.)+P.y*29.))*gather(q,n,P.y);
 else if(k<8.5){
  // 白い膜の天井。昼は外光が透け、夜は内側の光だけを受ける。
  float fold=.93+.07*cos(q.x*3.1416/1.02);
  c=col*fold*(daylight()*p+gather(q,n,P.y)*.8);
 }else if(k<9.5)c=col*gather(q,n,P.y)*(.55+.65*pow(sat(1.-abs(dot(n,eye))),1.3)+.25);
 else if(k<10.5){
  // 頭部の板。床際に置いた橙と紫の灯を、場所と向きに応じて受ける。
  c=col*(gather(q,n,P.y)*(.75+1.9*smoothstep(6.4,.3,P.y))+vec3(.012,.010,.014));
 }else if(k<11.5)c=col*(.62+.75*hash2(floor(q*70.)))*(.7+.5*soft2(q*5.))*gather(q,n,P.y);
 else if(k<15.5){c=col*(.55+.45*sin(time*1.1+p*6.2832));lit=0.;}
 else if(k<16.5){
  // 骨材の見えるコンクリートの腰掛け。
  float grain=soft2(vec2(q.x+P.y*.7,q.y-P.y*.6)*62.),spot=smoothstep(.78,.86,grain);
  c=col*(.9+.18*soft2((q+P.y)*9.)-.2*spot)*gather(q,n,P.y)*mix(.5,1.,smoothstep(0.,.3,P.y-.045));
 }else{
  float ring=soft2(vec2(q.x*2.3+P.y*3.,q.y*31.));
  c=col*(.82+.3*ring)*gather(q,n,P.y);
 }
 if(lit>.5)c=enc(c);
 gl_FragColor=vec4(haze(c+glow,P),1.);
}`
// 刷り面と画面。uv.x が 0–1 は光を受ける印刷、2–3 は発光、4–5 は波で揺れる発光。負は手続きの映像。
const printShader=varying+air+common+`
uniform sampler2D hArt;
float bubble(vec2 g,float s){vec2 i=floor(g),f=fract(g)-.5;vec2 o=vec2(hash2(i+s),hash2(i+s+7.))-.5;return smoothstep(.13,.02,length(f-o*.7))*step(.62,hash2(i+s+3.));}
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 vec2 q=planOf(P);vec3 c;
 if(U.x>=0.){
  float mode=floor(U.x*.5+.0001);
  vec2 w=vec2(U.x-2.*mode,U.y);
  if(mode>1.5)w+=vec2(sin(w.y*90.+time*.9),cos(w.x*70.-time*.7))*.00045;
  vec4 s=texture2D(hArt,w);
  if(s.a<.42)discard;
  if(mode<.5)c=s.rgb*enc(col*gather(q,n,P.y)*1.15);
  else{
   float scan=mode>1.5?1.:.985+.015*sin(time*2.3+P.y*3.);
   c=s.rgb*col*scan;
   if(mode>1.5){vec2 g=vec2(dot(q,vec2(.8,.6)),P.y-time*.16)*5.;c+=vec3(.35,.62,.8)*(bubble(g,1.)+bubble(g*1.7,5.)*.6)*.4;}
  }
 }else{
  float k=floor(-U.x-1.5),p=U.y,h=P.y;
  if(k<.5){
   // 海中の壁：上は水色、中ほどは藤色がかった青、下は暗い青。斜めの光の筋と、線だけの海底の起伏。
   float s=q.x+q.y,f=soft2(vec2(s*.35+time*.03,h*.5))*.6+soft2(vec2(s*.9,h*1.3+time*.05))*.4;
   c=mix(vec3(.17,.31,.55),vec3(.44,.57,.79),smoothstep(.2,2.3,h));
   c=mix(c,vec3(.44,.80,.87),smoothstep(1.9,4.8,h+f*1.8-.9));
   float slant=soft2(vec2((s*.30-h*.8)*1.2,(s*.8+h*.35)*9.+time*.1));
   c+=vec3(.26,.30,.28)*smoothstep(.62,.95,slant)*smoothstep(1.4,4.4,h);
   float land=.55+.85*soft2(vec2(s*.8,2.)),low=smoothstep(land+.3,land-.2,h);
   vec2 g=vec2(s*2.1+h*1.3,h*3.1-s*.6),e=abs(fract(g)-.5);
   float wire=smoothstep(.455,.495,max(max(e.x,e.y),abs(fract(g.x+g.y)-.5)))*low;
   c=mix(c,vec3(.13,.29,.47),low*.6)+vec3(.30,.50,.62)*wire*.6;
   vec2 z=vec2(s,h-time*.23)*3.;c+=vec3(.5,.8,.86)*(bubble(z,2.)*.22+bubble(z*2.1,9.)*.16);
   c*=col;
  }else{
   // 船底形の天蓋に淡く流れる雲。
   vec2 a=q*vec2(.19,.29)+vec2(time*.010,0.);float f=soft2(a*2.)*.5+soft2(a*4.3+3.)*.27+soft2(a*9.1+7.)*.15+soft2(a*19.)*.08;
   c=mix(mix(vec3(.24,.36,.40),vec3(.40,.52,.55),p),vec3(.72,.79,.79),smoothstep(.38,.78,f)*.85)*col;
  }
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`
// 透ける物。色と不透明さは頂点色と uv.y。uv.x=-3 は淡い発光の膜。
const glassShader=varying+air+common+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 vec2 q=planOf(P);float k=floor(-U.x-1.5);
 float edge=pow(1.-sat(dot(n,eye)),3.4);
 vec3 r=reflect(-eye,n);
 if(k>.5){gl_FragColor=vec4(haze(col,P),U.y);return;}
 vec3 g=glints(q,r,1.)*.55+vec3(1.,.96,.9)*(smoothstep(.93,.99,r.y)*lampAt(q).a*.5+.006);
 float a=clamp(U.y+edge*.45,0.,.96);
 gl_FragColor=vec4(haze(enc(mix(col*gather(q,n,P.y),g,sat(edge+.12))),P),a);
}`

export function materials(light,map){
 const base=()=>({...light.uniforms,hMap:{value:map.texture}})
 return {
  solid:()=>new T.ShaderMaterial({vertexShader:vert,uniforms:base(),side:T.DoubleSide,vertexColors:true,fragmentShader:solidShader}),
  print:art=>()=>new T.ShaderMaterial({vertexShader:vert,uniforms:{...base(),hArt:{value:art}},side:T.DoubleSide,vertexColors:true,fragmentShader:printShader}),
  glass:()=>new T.ShaderMaterial({vertexShader:vert,uniforms:base(),side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,fragmentShader:glassShader})
 }
}

// 区画ひとつ分。不透明・刷り面・透明の三束を親のメッシュへ取り付ける。
export function section(name,draw,{base,light,map,mats,art,mobile,extra}){
 const s=builder(),p=builder(),g=builder(),glow=[]
 const lights=(poly,list)=>map.add(poly,list)
 draw({s,p,g,lights,rect:art?.rect||{},mobile,extra})
 const out=[]
 for(const [b,m,label] of [[s,mats.solid,'造作'],[p,art&&mats.print(art.texture),'掲示と映像'],[g,mats.glass,'ガラス']]){
  if(!b.size||!m)continue
  const mesh=b.finish(m,'L05 '+name+' '+label);if(!mesh)continue
  if(b===g)mesh.renderOrder=3
  attachDetail(base,mesh);out.push(mesh)
 }
 return out
}

// ---- 刷り面の台紙 ----
export const face='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic","Meiryo",sans-serif'
// 空きの矩形を管理しながら左上へ詰める。並べる順を四通り試し、最も低く収まるものを使う。
function pack(list,width){
 const area=c=>c.w*c.h,long=c=>Math.max(c.w,c.h);let best=null
 for(const sort of [(a,b)=>b.h-a.h||b.w-a.w,(a,b)=>b.w-a.w||b.h-a.h,(a,b)=>area(b)-area(a),(a,b)=>long(b)-long(a)]){
  let free=[[4,4,width-8,1e5]],top=0;const spot=new Map
  for(const c of [...list].sort(sort)){
   const w=c.w+8,h=c.h+8;let at=null;for(const [x,y,p,q] of free)if(p>=w&&q>=h&&(!at||y<at[1]||y===at[1]&&x<at[0]))at=[x,y]
   if(!at)throw Error('L05 台紙より広い枠 '+c.name)
   const [x,y]=at;spot.set(c,at);top=Math.max(top,y+h)
   free=free.flatMap(r=>{const [a,b,p,q]=r;if(x>=a+p||x+w<=a||y>=b+q||y+h<=b)return [r];const o=[];if(x>a)o.push([a,b,x-a,q]);if(x+w<a+p)o.push([x+w,b,a+p-x-w,q]);if(y>b)o.push([a,b,p,y-b]);if(y+h<b+q)o.push([a,y+h,p,b+q-y-h]);return o})
   free=free.filter((r,i)=>!free.some((g,k)=>k!==i&&r[0]>=g[0]&&r[1]>=g[1]&&r[0]+r[2]<=g[0]+g[2]&&r[1]+r[3]<=g[1]+g[3]&&(k<i||r.some((v,n)=>v!==g[n]))))
  }
  if(!best||top<best.top)best={top,spot}
 }
 return best
}
// 枠をいったん集めてから詰める。描画は小分けにでき、必要な高さだけ画面を確保する。
export function sheet(width,limit,renderer,mobile){
 const q=mobile?.5:1,list=[]
 function cell(name,w,h,draw){list.push({name,w,h,draw})}
 function finish(){
  const {top,spot}=pack(list,width),order=list;for(const c of list)[c.x,c.y]=spot.get(c)
  if(top-4>limit)throw Error('L05 台紙に入りきりません '+top+' / '+limit)
  const height=Math.ceil(top/8)*8,canvas=document.createElement('canvas');canvas.width=width*q;canvas.height=height*q
  const x=pen(canvas.getContext('2d'),letters),rect={};for(const {name,x:a,y:b,w,h} of order)rect[name]=[(a+.7)/width,1-(b+h-.7)/height,(a+w-.7)/width,1-(b+.7)/height]
  const texture=new T.CanvasTexture(canvas);texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter
  texture.anisotropy=Math.min(mobile?4:8,renderer?.capabilities?.getMaxAnisotropy?.()||1)
  let next=0
  // 制限時間まで描き、残りがあれば false を返す。
  function paint(ms=Infinity){
   const end=performance.now()+ms
   while(next<list.length){const c=list[next++];x.save();x.scale(q,q);x.translate(c.x,c.y);x.beginPath();x.rect(-2,-2,c.w+4,c.h+4);x.clip();c.draw(x,c.w,c.h);x.restore();if(performance.now()>end)break}
   if(next<list.length)return false
   texture.needsUpdate=true;return true
  }
  return {texture,rect,canvas,used:top,cells:order,paint,dispose(){texture.dispose();canvas.width=canvas.height=1}}
 }
 return {cell,finish}
}
export function write(x,text,px,py,size,color='#fff',{align='left',weight=700,width,family=face,spacing}={}){
 x.font=`${weight} ${size}px ${family}`;x.textAlign=align;x.textBaseline='alphabetic';x.fillStyle=color
 if(spacing!==undefined&&'letterSpacing'in x)x.letterSpacing=spacing+'px'
 if(width)x.fillText(text,px,py,width);else x.fillText(text,px,py)
 if('letterSpacing'in x)x.letterSpacing='0px'
}
export {T,pi}
