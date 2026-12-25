// P01 アイルランド館。楕円三つの共通座標、立体の組み立て、館内の材質。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

export const FLOOR=.12
// 第166回の外壁の断面(Y1.3)と葉形の壁(Y8.98)へ楕円を当てた値。残差は最大0.09m。
function ellipse(x,z,a,b,deg){
 const c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180)
 return {
  x,z,a,b,c,s,
  // inset は外壁の面から室内側への距離。
  at:(t,inset=0)=>{
   const u=(a-inset)*Math.cos(t),v=(b-inset)*Math.sin(t)
   return [x+c*u-s*v,z+s*u+c*v]
  },
  angle:(px,pz)=>{
   const p=px-x,q=pz-z
   return Math.atan2((-s*p+c*q)/b,(c*p+s*q)/a)
  },
  // 楕円の式の二軸。[x,z,1] との内積の二乗和が1で壁、1未満が内側。
  axes:[new T.Vector3(c/a,s/a,-(c*x+s*z)/a),new T.Vector3(-s/b,c/b,(s*x-c*z)/b)],
  // 外側が正の距離。壁沿いの数mでは誤差1cm未満。
  gap:(px,pz)=>{
   const p=px-x,q=pz-z,u=c*p+s*q,v=-s*p+c*q
   const f=Math.hypot(u/a,v/b)
   if(f<.02)return -Math.min(a,b)
   return (f-1)*f/Math.hypot(u/a/a,v/b/b)
  }
 }
}
export const one=ellipse(259.413,-122.992,8.028,6.985,-174.33)
export const two=ellipse(254.539,-130.391,9.698,7.279,-85.01)
export const three=ellipse(253.519,-118.66,9.8,7.347,-84.42)

// 既存の外壁に描かれている扉の両端。[x,z]
export const entry={a:[264.55,-128.18],b:[266.09,-126.70],top:2.33}
export const exit={a:[246.34,-120.13],m:[246.57,-121.37],b:[246.86,-122.33],top:2.52,sill:.30}
// 外壁の室内側の仕上げ厚と、楕円どうしの間仕切りの半分の厚み。
export const LINING=.32,HALF=.14
export const lime=[.128,.335,.042]
// 会場の最終表示は出力をほぼそのまま画面の明るさに使い、暗部をさらに締める。
// 灯りの当たる暗い材質を持ち上げる量。0は0のまま、0.05で約4倍、1.0の白は1割未満の増加に収まる。
export const LIFT=[.11,.135]
// 開口。I→II、II→葉形、葉形→III。
export const passages={
 first:(x,z)=>z> -127.42&&z< -125.72&&x>259,
 second:(x,z)=>x>253.62&&x<256.45&&z< -126,
 third:(x,z)=>x>254.93&&x<256.40&&z> -123
}
export const doorSpan=(x,z)=>{
 const dx=entry.b[0]-entry.a[0],dz=entry.b[1]-entry.a[1],l=Math.hypot(dx,dz)
 const u=((x-entry.a[0])*dx+(z-entry.a[1])*dz)/l
 return u>-.02&&u<l+.02&&x>263.5&&z< -126
}
export const exitSpan=(x,z)=>x<247.7&&z> -122.36&&z< -120.10

// 楕円の弧のうち条件に合う範囲だけを取り出す。端は二分探索で合わせる。
export function arcs(e,inset,test,steps=220){
 const ok=t=>test(...e.at(t,inset)),list=[]
 let run=null
 const tau=2*Math.PI
 let first=0
 while(first<steps&&ok(first*tau/steps))first++
 if(first===steps){
  const all=[];for(let i=0;i<=steps;i++)all.push(e.at(i*tau/steps,inset))
  return [all]
 }
 for(let i=first;i<=first+steps;i++){
  const t=i*tau/steps,inside=ok(t)
  if(inside!==!!run){
   let a=(i-1)*tau/steps,b=t
   for(let k=0;k<18;k++){const m=(a+b)/2;if(ok(m)===!!run)a=m;else b=m}
   const edge=e.at(run?a:b,inset)
   if(run){run.push(edge);list.push(run);run=null}
   else run=[edge]
  }
  if(inside)run.push(e.at(t,inset))
 }
 if(run)list.push(run)
 return list
}
export function random(seed){
 let a=seed>>>0
 return ()=>{
  a=(a+0x6d2b79f5)>>>0
  let t=Math.imul(a^(a>>>15),1|a)
  t=(t+Math.imul(t^(t>>>7),61|t))^t
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
// 部材の種類。U.x に入れて一つの材質で描き分ける。
export const kind={matte:0,timber:1,floor:2,glow:3,leaf:4,moss:5,cork:6,oak:7,glaze:8,screen:9,porthole:10,metal:11,water:12,glass:13,sky:14}

export function solid(){
 const P=[],N=[],C=[],U=[],J=[]
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 function normal(a,b,c){
  const u=sub(b,a),v=sub(c,a),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  const l=Math.hypot(...n)
  return l>1e-12?n.map(k=>k/l):[0,1,0]
 }
 function vertex(p,n,c,k,s){
  P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);C.push(c[0],c[1],c[2]);U.push(k,s)
  return P.length/3-1
 }
 function face(points,color,k=0,along,n){
  n||=normal(points[0],points[1],points[2])
  const ids=points.map((p,i)=>vertex(p,n,Array.isArray(color[0])?color[i]:color,k,along?along[i]:0))
  for(let i=2;i<ids.length;i++)J.push(ids[0],ids[i-1],ids[i])
 }
 // 折れ線に沿う壁。along は板目と映像の横位置に使う。
 function wall(line,y0,y1,color,k=0,start=0){
  let s=start
  for(let i=1;i<line.length;i++){
   const [a,b]=[line[i-1],line[i]],w=Math.hypot(b[0]-a[0],b[1]-a[1])
   if(w<1e-6)continue
   const lo=typeof y0==='function'?[y0(i-1),y0(i)]:[y0,y0],hi=typeof y1==='function'?[y1(i-1),y1(i)]:[y1,y1]
   face([[a[0],lo[0],a[1]],[b[0],lo[1],b[1]],[b[0],hi[1],b[1]],[a[0],hi[0],a[1]]],color,k,[s,s+w,s+w,s])
   s+=w
  }
  return s
 }
 function flat(line,y,color,k=0){
  const v=line.map(([x,z])=>new T.Vector2(x,z)),n=[0,1,0]
  if(v.length>2&&v[0].distanceTo(v.at(-1))<1e-5)v.pop()
  const ids=v.map(p=>vertex([p.x,y,p.y],n,color,k,0))
  for(const t of T.ShapeUtils.triangulateShape(v,[]))J.push(ids[t[0]],ids[t[1]],ids[t[2]])
 }
 // 二本の折れ線の間を張る。庇、見込み、階段の側面。
 function ribbon(a,b,color,k=0){
  let s=0
  for(let i=1;i<Math.min(a.length,b.length);i++){
   const w=Math.hypot(...sub(a[i],a[i-1]))
   face([a[i-1],a[i],b[i],b[i-1]],color,k,[s,s+w,s+w,s]);s+=w
  }
 }
 function box([x,y,z],[w,h,d],color,k=0,yaw=0,tilt=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt)
  const at=(i,j,l)=>{
   const u=i*w/2,v0=j*h/2,d0=l*d/2,v=ct*v0-st*d0,q=st*v0+ct*d0
   return [x+c*u+s*q,y+v,z-s*u+c*q]
  }
  for(const f of [[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])
   face(f.map(p=>at(...p)),color,k,k===1||k===7?[0,w||d,w||d,0]:undefined)
  return at
 }
 function frame(dir){
  const n=dir.clone().normalize(),u=Math.abs(n.y)<.92?new T.Vector3(0,1,0):new T.Vector3(1,0,0)
  const a=u.cross(n).normalize()
  return [a,n.clone().cross(a)]
 }
 // 曲がった棒。半径と色は位置ごとに変えられる。
 function tube(points,radius,color,k=0,sides=8,closed=false,cap=true){
  const v=points.map(p=>new T.Vector3(...p)),n=v.length,rings=[]
  let [a]=frame(v[1].clone().sub(v[0]))
  for(let i=0;i<n;i++){
   const prev=v[closed?(i+n-1)%n:Math.max(0,i-1)],next=v[closed?(i+1)%n:Math.min(n-1,i+1)]
   const d=next.clone().sub(prev).normalize()
   a=a.clone().addScaledVector(d,-a.dot(d)).normalize()
   const b=d.clone().cross(a),ring=[]
   for(let j=0;j<sides;j++){
    const q=2*Math.PI*j/sides,[r0,r1]=[].concat(typeof radius==='function'?radius(i/(closed?n:n-1),q):radius)
    const dirn=a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b,Math.sin(q))
    const p=v[i].clone().addScaledVector(a,Math.cos(q)*r0).addScaledVector(b,Math.sin(q)*(r1??r0))
    ring.push(vertex(p.toArray(),dirn.toArray(),typeof color==='function'?color(i/(n-1),q):color,k,i/(n-1)))
   }
   rings.push(ring)
  }
  for(let i=closed?0:1;i<n;i++){
   const p=rings[(i+n-1)%n],q=rings[i]
   for(let j=0;j<sides;j++){const l=(j+1)%sides;J.push(p[j],q[j],q[l],p[j],q[l],p[l])}
  }
  if(cap&&!closed)for(const [i,m] of [[0,1],[n-1,n-2]]){
   const d=v[i].clone().sub(v[m]).normalize().toArray(),c=vertex(points[i],d,typeof color==='function'?color(i/(n-1),0):color,k,i/(n-1))
   for(let j=0;j<sides;j++)J.push(c,rings[i][j],rings[i][(j+1)%sides])
  }
 }
 // 回転体。profile は [半径,高さ]。傾きと向きは tip で与える。
 function lathe([x,y,z],profile,color,k=0,sides=28,warp){
  const rings=profile.map(([r,h],i)=>{
   const p=profile[Math.max(0,i-1)],q=profile[Math.min(profile.length-1,i+1)]
   const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nr=(q[1]-p[1])/l,nh=-(q[0]-p[0])/l
   return Array.from({length:sides},(_,j)=>{
    const t=2*Math.PI*j/sides
    let at=[r*Math.cos(t),h,r*Math.sin(t)],n=[nr*Math.cos(t),nh,nr*Math.sin(t)]
    if(warp)[at,n]=warp(at,n,t,i)
    return vertex([x+at[0],y+at[1],z+at[2]],n,typeof color==='function'?color(i/(profile.length-1),t):color,k,h)
   })
  })
  for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){
   const l=(j+1)%sides
   J.push(rings[i-1][j],rings[i][j],rings[i][l],rings[i-1][j],rings[i][l],rings[i-1][l])
  }
 }
 // でこぼこの塊。苔玉、株、石。
 function blob([x,y,z],[rx,ry,rz],color,k,bump=0,seed=1,rows=9,cols=16){
  const ids=[]
  for(let i=0;i<=rows;i++){
   const f=Math.PI*i/rows
   ids.push(Array.from({length:cols},(_,j)=>{
    const t=2*Math.PI*j/cols
    const w=1+bump*(Math.sin(3*t+seed*1.7+2*f)*.45+Math.sin(5*t-f*4+seed*3.1)*.32+Math.sin(9*t+f*7+seed)*.23)*Math.sin(f)
    const n=[Math.sin(f)*Math.cos(t),Math.cos(f),Math.sin(f)*Math.sin(t)]
    return vertex([x+rx*n[0]*w,y+ry*n[1]*w,z+rz*n[2]*w],n,typeof color==='function'?color(i/rows,t):color,k,0)
   }))
  }
  for(let i=1;i<=rows;i++)for(let j=0;j<cols;j++){
   const l=(j+1)%cols
   J.push(ids[i-1][j],ids[i][j],ids[i][l],ids[i-1][j],ids[i][l],ids[i-1][l])
  }
 }
 function disc([x,y,z],normalTo,r,color,k=0,sides=40,coords=false,index=0){
  const n=new T.Vector3(...normalTo).normalize(),up=Math.abs(n.y)>.9?new T.Vector3(0,0,-1):new T.Vector3(0,1,0)
  const a=up.clone().cross(n).normalize(),b=n.clone().cross(a),q=n.toArray()
  const c=vertex([x,y,z],q,coords?[.5,.5,index/8]:color,k,0),ids=[]
  for(let i=0;i<sides;i++){
   const t=2*Math.PI*i/sides,u=Math.cos(t),v=Math.sin(t)
   const p=new T.Vector3(x,y,z).addScaledVector(a,u*r).addScaledVector(b,v*r)
   ids.push(vertex(p.toArray(),q,coords?[.5+u*.5,.5+v*.5,index/8]:color,k,0))
  }
  for(let i=0;i<sides;i++)J.push(c,ids[i],ids[(i+1)%sides])
 }
 // 灯具から見た影を平面へ写す。from 以降に作った面を対象とし、台の外は切り落とす。
 function shadow(from,to,lamp,plane,clip,color,k=0){
  const [px,py,pz,nx,ny,nz]=plane,h=(lamp[0]-px)*nx+(lamp[1]-py)*ny+(lamp[2]-pz)*nz
  for(let i=from;i<to;i+=3){
   let poly=[]
   for(let j=0;j<3;j++){
    const v=J[i+j]*3,p=[P[v],P[v+1],P[v+2]]
    const e=(p[0]-px)*nx+(p[1]-py)*ny+(p[2]-pz)*nz
    if(e>=h-.02){poly=null;break}
    const t=h/(h-e)
    poly.push([0,1,2].map(a=>lamp[a]+(p[a]-lamp[a])*t))
   }
   if(!poly)continue
   for(const [a,b,c,d] of clip){
    const next=[]
    for(let j=0;j<poly.length;j++){
     const p=poly[j],q=poly[(j+1)%poly.length],m=a*p[0]+b*p[1]+c*p[2]-d,l=a*q[0]+b*q[1]+c*q[2]-d
     if(m<=0)next.push(p)
     if(m<=0!==l<=0){const t=m/(m-l);next.push(p.map((w,z)=>w+(q[z]-w)*t))}
    }
    poly=next
    if(poly.length<3)break
   }
   if(poly.length>=3)face(poly,color,k,undefined,[nx,ny,nz])
  }
 }
 function mesh(name,material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(J,1):new T.Uint16BufferAttribute(J,1))
  g.computeBoundingSphere();g.computeBoundingBox()
  const m=new T.Mesh(g,material)
  m.name=name;m.userData={group:13,hall:'P01'}
  return m
 }
 return {P,J,face,wall,flat,ribbon,box,tube,lathe,blob,disc,shadow,mesh,vertex,mark:()=>J.length}
}

// 館内は窓のない暗室。灯具の位置と向きは写真の光の落ち方に合わせ、外光は開いた扉からだけ入れる。
export function interior(light,{lamps,ambient=[.02,.022,.026],door=null,glow=null,screen=null,lift=null,inside=null,outside=null}){
 const n=lamps.length
 const spotP=[],spotD=[],spotC=[]
 for(const {p,t,inner=14,outer=26,c} of lamps){
  const d=new T.Vector3(...t).sub(new T.Vector3(...p)).normalize()
  spotP.push(new T.Vector4(...p,Math.cos(outer*Math.PI/180)))
  spotD.push(new T.Vector4(...d.toArray(),Math.cos(inner*Math.PI/180)))
  spotC.push(new T.Vector3(...c))
 }
 const uniforms={...light.uniforms,spotP:{value:spotP},spotD:{value:spotD},spotC:{value:spotC},ambientRoom:{value:new T.Vector3(...ambient)}}
 const defines={SPOTS:n}
 if(door){
  defines.DOORWAY=1
  uniforms.doorAt={value:new T.Vector3(...door.p)}
  uniforms.doorFacing={value:new T.Vector3(...door.n).normalize()}
 }
 if(glow){
  defines.GLOW=1
  uniforms.glowAt={value:new T.Vector3(...glow.p)}
  uniforms.glowColor={value:new T.Vector3(...glow.c)}
 }
 if(screen){
  defines.SCREEN=1
  uniforms.screenEllipse={value:new T.Vector4(screen.x,screen.z,screen.a,screen.b)}
  uniforms.screenAxis={value:new T.Vector2(screen.c,screen.s)}
  uniforms.screenSpan={value:new T.Vector4(screen.t0,screen.t1,screen.y0,screen.y1)}
 }
 if(lift){
  defines.LIFT=1
  uniforms.lift={value:new T.Vector2(...lift)}
  // 通路や映像の部屋と同じ形にまとめた面は、部屋の楕円の内側だけに限る。
  if(inside){
   defines.LIFT_ROOM=1
   uniforms.liftIn={value:inside.axes};uniforms.liftOut={value:outside.axes}
  }
 }
 return new T.ShaderMaterial({defines,uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+shading})
}

const shading=`
uniform float captureFloor;
uniform vec4 spotP[SPOTS],spotD[SPOTS];
uniform vec3 spotC[SPOTS],ambientRoom;
#ifdef DOORWAY
uniform vec3 doorAt,doorFacing;
#endif
#ifdef GLOW
uniform vec3 glowAt,glowColor;
#endif
#ifdef SCREEN
uniform vec4 screenEllipse,screenSpan;
uniform vec2 screenAxis;
#endif
#ifdef LIFT
uniform vec2 lift;
#ifdef LIFT_ROOM
uniform vec3 liftIn[2],liftOut[2];
#endif
#endif
float cell(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float soft(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),mix(cell(i+vec2(0.,1.)),cell(i+vec2(1.,1.)),f.x),f.y);
}
float cloudy(vec2 p){
 float v=0.,a=.5;
 for(int i=0;i<4;i++){v+=a*soft(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}
 return v;
}
// 曲面の上映。映像の複写ではなく、夕景の荒野・丘・草むらの印象だけを残す独自の静止画。
vec3 moor(vec2 q){
 float x=q.x*9.,y=q.y;
 vec3 low=vec3(1.05,.52,.27),mid=vec3(.68,.40,.56),high=vec3(.20,.25,.52);
 vec3 c=mix(mix(low,mid,smoothstep(.20,.52,y)),high,smoothstep(.45,1.,y));
 float veil=cloudy(vec2(x*.8,y*5.+x*.16));
 c=mix(c,c*1.34+vec3(.10,.055,.045),smoothstep(.48,.74,veil)*(.35+.65*y));
 float sunset=exp(-pow((q.x-.53)*9.,2.)*.55-pow((y-.27)*6.,2.));
 c+=vec3(1.15,.62,.18)*sunset;
 float far=.255+.075*soft(vec2(x*.72,3.))+.022*soft(vec2(x*3.1,8.));
 float near=.17+.10*soft(vec2(x*.46+5.,1.))+.018*soft(vec2(x*4.3,2.));
 float w=max(fwidth(y),.0015);
 c=mix(c,vec3(.235,.155,.235)+.25*sunset*vec3(1.,.5,.2),1.-smoothstep(far-w,far+w,y));
 c=mix(c,vec3(.105,.075,.085)*(.75+.6*cloudy(vec2(x*6.,y*30.))),1.-smoothstep(near-w,near+w,y));
 float blade=0.;
 for(int i=0;i<3;i++){
  float k=float(i),g=x*(17.+k*9.)+k*3.7+sin(y*7.+k)*.32,id=floor(g);
  float tall=(.10+.25*pow(cell(vec2(id,k)),2.4))*(1.-.13*k);
  float edge=abs(fract(g)-.5)-.17*(1.-y/tall);
  blade=max(blade,(1.-smoothstep(-.02,max(.03,fwidth(g)),edge))*step(y,tall));
 }
 return mix(c,vec3(.028,.020,.027),blade*.92);
}
// 丸窓の映像三面。海岸、海鳥のいる浜、上空からの町。
vec3 porthole(vec3 q){
 int id=int(q.z*8.+.5);
 vec2 p=q.xy;
 if(id==0){
  vec3 c=mix(vec3(.30,.60,.88),vec3(.62,.83,.98),smoothstep(.55,1.,p.y));
  float wave=cloudy(vec2(p.x*5.,p.y*34.));
  if(p.y<.62)c=mix(vec3(.10,.36,.62),vec3(.68,.88,1.),smoothstep(.50,.72,wave)*smoothstep(.66,.2,p.y));
  float stones=soft(p*vec2(26.,34.));
  return p.y<.3?mix(c,vec3(.20,.29,.37)*(.55+stones),smoothstep(.31,.24,p.y+.05*soft(vec2(p.x*7.,1.)))):c;
 }
 if(id==1){
  vec3 c=mix(vec3(.70,.88,.98),vec3(.40,.70,.94),p.y);
  c=mix(c,vec3(.27,.36,.34)*(.6+.8*soft(p*31.)),smoothstep(.36,.30,p.y+.07*soft(p*6.)));
  for(int i=0;i<4;i++){
   vec2 e=p-vec2(.27+.15*float(i),.66-.06*cell(vec2(float(i),4.)));
   float wing=abs(e.y-.9*abs(e.x)*(.35+.3*cell(vec2(float(i),1.))))-.006;
   if(wing<0.&&abs(e.x)<.045)c=vec3(.05,.07,.10);
  }
  return c;
 }
 vec2 g=mat2(.86,.51,-.51,.86)*p*vec2(15.,11.),k=floor(g),f=fract(g);
 float street=step(min(min(f.x,1.-f.x),min(f.y,1.-f.y)),.10);
 vec3 c=mix(vec3(.30,.42,.56),vec3(.76,.83,.90),cell(k));
 c=mix(c,vec3(.17,.24,.33),street);
 float river=abs(p.y-.52-.17*sin(p.x*4.1))-.055;
 return river<0.?vec3(.16,.44,.70):c;
}
#ifdef SCREEN
float angleOf(vec2 p){
 vec2 d=p-screenEllipse.xy;
 return atan(dot(d,vec2(-screenAxis.y,screenAxis.x))/screenEllipse.w,dot(d,screenAxis)/screenEllipse.z);
}
float spanOf(float t){
 float a=mod(t-screenSpan.x,6.2831853);
 return a/(screenSpan.y-screenSpan.x);
}
// 黒い床に映る画面。反射した視線と楕円の曲面の交点を求める。
vec3 reflected(vec3 p,vec3 ray){
 vec2 d=p.xz-screenEllipse.xy;
 vec2 o=vec2(dot(d,screenAxis),dot(d,vec2(-screenAxis.y,screenAxis.x)))/screenEllipse.zw;
 vec2 r=vec2(dot(ray.xz,screenAxis),dot(ray.xz,vec2(-screenAxis.y,screenAxis.x)))/screenEllipse.zw;
 float a=dot(r,r),b=dot(o,r),c=dot(o,o)-1.,h=b*b-a*c;
 if(h<=0.||a<.000001)return vec3(0.);
 float s=(-b+sqrt(h))/a;
 vec3 q=p+ray*s;
 float u=spanOf(angleOf(q.xz)),v=(q.y-screenSpan.z)/(screenSpan.w-screenSpan.z);
 float inside=smoothstep(-.05,.05,v)*smoothstep(1.05,.95,v)*smoothstep(0.,.045,u)*smoothstep(1.,.955,u);
 return inside>0.?moor(vec2(u,clamp(v,0.,1.)))*inside:vec3(0.);
}
#endif
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 int m=int(U.x+.5);
 vec3 base=col,extra=vec3(0.);
 float shine=.06,tight=22.,wrap=0.;
 if(m==3){gl_FragColor=vec4(haze(col,P),1.);return;}
 #ifdef SCREEN
 if(m==9){gl_FragColor=vec4(haze(moor(vec2(U.y,(P.y-screenSpan.z)/(screenSpan.w-screenSpan.z)))*.92,P),1.);return;}
 #endif
 if(m==10){gl_FragColor=vec4(haze(porthole(col)*vec3(.52,.74,.95),P),1.);return;}
 if(m==14){
  // 天窓。昼は空の明るさ、夜は消灯した暗いガラス。
  float day=(1.-night)*(1.-.8*after);
  gl_FragColor=vec4(haze(mix(vec3(.018,.022,.030),vec3(.95,1.02,1.08)*mix(1.,.55,dusk),day),P),1.);return;
 }
 if(m==1){
  // 黒く染めた杉の縦張り。幅約10.5cm、板ごとの濃淡と縦の擦れ。
  float w=.105,k=floor(U.y/w),f=fract(U.y/w),aa=max(fwidth(U.y/w),.001);
  float joint=floor((P.y+cell(vec2(k,7.))*2.4)/2.6);
  float tone=.46+1.05*pow(cell(vec2(k,joint)),1.4);
  float grainy=soft(vec2(U.y*84.,P.y*2.1+k*5.3))*.62+soft(vec2(U.y*230.,P.y*5.2+k))*.38;
  float detail=clamp(1.-aa*1.3,0.,1.);
  base*=mix(1.,tone*(.55+.9*grainy),detail);
  base*=1.-.72*detail*(1.-smoothstep(.018,.018+aa,min(f,1.-f)));
  shine=.16;tight=16.;
 }else if(m==2){
  float cloud=cloudy(P.xz*1.4);
  base*=.78+.46*cloud;
  shine=.30;tight=70.;
 }else if(m==4){
  wrap=.55;base*=.72+.56*cell(floor(P.xz*61.)+floor(P.y*53.));shine=.05;
 }else if(m==5){
  float g=cloudy(P.xz*23.+P.y*17.),fine=soft(P.xz*190.+P.y*150.);
  base*=.35+.95*g+.42*fine;
  n=normalize(n+.55*vec3(soft(P.xz*47.+3.)-.5,0.,soft(P.zx*47.+9.)-.5));wrap=.25;shine=.02;
 }else if(m==6){
  float g=cloudy(vec2(P.x+P.z,P.y*.7)*31.),pit=soft(vec2(P.x-P.z,P.y)*64.);
  base*=.30+1.15*g*pit+.25*g;shine=.03;
 }else if(m==7){
  float g=soft(vec2(U.y*46.,dot(P.xz,vec2(3.1,2.2))*1.7)),k=floor(U.y/.13);
  base*=.80+.24*g+.16*cell(vec2(k,2.));shine=.14;tight=30.;
 }else if(m==8){
  float g=soft(P.xz*170.+P.y*90.);
  base*=.93+.11*g;shine=.26;tight=46.;
 }else if(m==11){shine=.55;tight=34.;}
 else if(m==12){
  n=normalize(vec3(0.,1.,0.)+.035*vec3(soft(P.xz*21.)-.5,0.,soft(P.zx*23.)-.5));shine=.9;tight=190.;
 }else if(m==13){shine=.6;tight=120.;}
 vec3 sum=ambientRoom*(.72+.28*n.y),spark=vec3(0.);
 for(int i=0;i<SPOTS;i++){
  vec3 l=spotP[i].xyz-P;
  float d2=dot(l,l);
  l*=inversesqrt(d2);
  float beam=smoothstep(spotP[i].w,spotD[i].w,dot(-l,spotD[i].xyz));
  if(beam<=0.)continue;
  float a=dot(n,l),lit=mix(max(a,0.),.34+.66*abs(a),wrap);
  vec3 e=spotC[i]*beam/(d2+.15);
  sum+=e*lit;
  spark+=e*pow(max(dot(n,normalize(l+eye)),0.),tight)*step(0.,a);
 }
 #ifdef DOORWAY
 {
  // 開いた扉から届く外光。夜は庇の下の弱い灯りに落ちる。
  vec3 l=doorAt-P;
  float d2=dot(l,l);l*=inversesqrt(d2);
  float day=(1.-night)*(1.-.82*after);
  vec3 out_=mix(vec3(.030,.030,.036),mix(vec3(1.05,1.12,1.2),vec3(1.1,.72,.48),dusk),day);
  float reach=max(dot(l,doorFacing),0.);
  sum+=out_*(max(dot(n,l),0.)*.85+.15)*reach*4.6/(d2+2.4);
 }
 #endif
 #ifdef GLOW
 {
  vec3 l=glowAt-P;float d2=dot(l,l);l*=inversesqrt(d2);
  sum+=glowColor*(.42+.58*max(dot(n,l),0.))/(1.+d2*.05);
 }
 #endif
 vec3 c=base*sum+shine*spark+extra;
 float rim=pow(1.-max(dot(n,eye),0.),5.);
 #ifdef SCREEN
 if(m==2){
  float cloud=soft(P.xz*3.1);
  c+=reflected(P,reflect(-eye,n))*(.055+.62*rim)*(.86+.2*cloud);
 }
 #endif
 if(m==12)c+=vec3(.05,.075,.085)*rim;
 #ifdef LIFT
 {
  vec3 low=c+lift.y,gain=lift.x/(low*low);
  #ifdef LIFT_ROOM
  vec3 q=vec3(P.xz,1.);
  vec2 r=vec2(dot(q,liftIn[0]),dot(q,liftIn[1])),s=vec2(dot(q,liftOut[0]),dot(q,liftOut[1]));
  gain*=(1.-smoothstep(.93,1.,dot(r,r)))*smoothstep(.97,1.02,dot(s,s));
  #endif
  c*=1.+gain;
 }
 #endif
 gl_FragColor=vec4(haze(c,P),1.);
}`
