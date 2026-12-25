// W05「宴～UTAGE～」館内の部材。b は左側壁からの距離、d は正面左端からの奥行き（m）。
// 1階平面の図面角（正面の法線から約9度）と PLATEAU の側壁線が一致する軸を使う。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
const O=[-200.99362,-283.66358],n=[.5561566070270916,.8310775105007434]
const turn=-Math.atan2(44,281),C=Math.cos(turn),S=Math.sin(turn)
// 立面の x（右）、z（手前）から館の軸へ。
export const front=(x,z)=>[C*x-S*z,-S*x-C*z]
const flat=(b,d)=>[C*b-S*d,-S*b-C*d]
const world=(x,z)=>[O[0]+n[1]*x+n[0]*z,O[1]-n[0]*x+n[1]*z]
export const plan=(b,d)=>world(...flat(b,d))
export function local(X,Z){
 const x=X-O[0],z=Z-O[1]
 return front(n[1]*x-n[0]*z,n[0]*x+n[1]*z)
}
const B=(([x,z])=>[x-O[0],z-O[1]])(plan(1,0)),D=(([x,z])=>[x-O[0],z-O[1]])(plan(0,1))
export const F1=.474,F2=5.06
export const lerp=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
export const len=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
export const arc=(c,r,a,b,k=18,s=r)=>Array.from({length:k+1},(_,i)=>{
 const t=(a+(b-a)*i/k)*Math.PI/180
 return [c[0]+r*Math.cos(t),c[1]+s*Math.sin(t)]
})
// 2階の高天井灯。施工写真の配列を基に、位置は約0.5mの近似。
export const lamps=[[3.1,12.6],[5.6,17.8],[8.2,6.3],[8.1,13.3],[9.3,16.9],[10.6,3.2+3.5],[12.3,10.6],[12.8,18.6],[14.4,6.1],[15.2,13],[15.9,17.4],[3.6,2.6]]
const glsl=v=>v.map(p=>'vec2('+p.map(x=>x.toFixed(3)).join(',')+')').join(',')
const head=varying+air+`
uniform float captureFloor;
float hashU(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noiseU(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashU(i),hashU(i+vec2(1.,0.)),f.x),mix(hashU(i+vec2(0.,1.)),hashU(i+vec2(1.,1.)),f.x),f.y);}
vec2 roomU(vec3 p){vec2 q=p.xz-vec2(${O});return vec2(dot(q,vec2(${B})),dot(q,vec2(${D})));}
const vec2 lampU[${lamps.length}]=vec2[](${glsl(lamps)});
// 明暗の基準は1階の暖色の面光源と、2階の高天井灯。外の時刻では大きく変えない。
vec3 roomLight(vec3 p,vec3 N,vec2 q){
 if(p.y<4.86){
  vec2 cell=abs(fract((q-vec2(1.2,3.5))/vec2(4.4,3.1))-.5);
  float pool=1.-smoothstep(.1,.72,length(cell)*1.5);
  float stair=1.-smoothstep(2.3,3.6,q.x);
  return vec3(1.,.916,.79)*(.50+.24*max(N.y,0.)+.12*abs(N.x)+.2*pool*(.4+.6*abs(N.y))+.1*stair);
 }
 float sum=0.;
 for(int i=0;i<${lamps.length};i++){
  vec3 l=vec3(lampU[i].x-q.x,8.05-p.y,lampU[i].y-q.y);
  float r2=dot(l,l);
  l*=inversesqrt(r2);
  vec3 m=vec3(dot(N.xz,vec2(${B})),N.y,dot(N.xz,vec2(${D})));
  sum+=max(0.,dot(m,l)*.82+.18)/(1.+.19*r2);
 }
 float up=1.-smoothstep(7.6,8.7,p.y);
 return vec3(1.,.968,.915)*(.31+.12*max(N.y,0.)+.93*sum*mix(.28,1.,up));
}
`
// 0 塗装 1 木目 2 展示床 3 金属 4 発光 5 黒皮鉄 6 提灯 8 布の輪 9 畳 10 砂利
// 12 階段床材 13 折板 14 炭色の羽目板 15 調理台の濃淡 16 黄緑の壁紙 17 金の市松 18 画面枠
const fragment=head+`
// 画面上の幅は分岐の外で求めて渡す。
float petals(vec2 uv,float w){
 vec2 cell=floor(uv),f=fract(uv)-.5;
 f-=(vec2(hashU(cell),hashU(cell+7.3))-.5)*.52;
 float a=atan(f.y,f.x)+6.28*hashU(cell+3.1),r=length(f);
 float edge=.112+.058*abs(cos(a*2.5));
  return (1.-smoothstep(edge-w,edge+w,r))*smoothstep(.018,.036+w,r);
}
void main(){
 vec3 N=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
 vec2 q=roomU(P),wide=fwidth(q);
 float k=U.x,u=U.y,uW=fwidth(u),yW=fwidth(P.y);
 if(P.y<captureFloor)discard;
 if(dot(N,V)<0.)N=-N;
 vec3 c=col,light=roomLight(P,N,q);
 float rim=pow(1.-clamp(dot(N,V),0.,1.),4.);
 float grit=hashU(floor(P.xz*260.)+floor(P.y*240.))-.5;
 if(k<.5){
  c*=light*(1.+.018*grit);
 }else if(k<1.5){
  float y=P.y,plank=floor(u*5.6);
  float g=noiseU(vec2(u*92.+4.*noiseU(vec2(u*7.,y*1.4)),y*2.1+plank*9.))*.6+noiseU(vec2(u*230.,y*7.))*.4;
  c*=light*(.855+.25*g)*(1.-.05*hashU(vec2(plank,2.)));
 }else if(k<2.5){
  // 円の内外は竣工写真に写る面。調理体験側は木目が内、試食・映像側は灰白が内。
  vec3 grey=vec3(.405,.42,.435)*(.96+.075*noiseU(q*1.7)+.03*grit),pale=vec3(.79,.785,.755)*(1.+.02*grit);
  vec2 board=vec2(q.x*1.02+.18*q.y,q.y*7.1-.6*q.x);
  float row=floor(board.y);
  board.x+=hashU(vec2(row,4.))*3.;
  float vein=noiseU(vec2(board.x*3.2,q.y*66.))*.6+noiseU(vec2(board.x*13.,q.y*145.))*.4;
  vec3 oak=vec3(.79,.645,.462)*(.82+.27*vein)*(.955+.09*hashU(vec2(row,floor(board.x*.9))));
  float w=wide.x+wide.y+.0008;
  float a=length(q-vec2(8.1,13.3)),b=length((q-vec2(15.05,14.9))/vec2(1.,1.42));
  float e=length(q-vec2(7.75,6.15)),f=length(q-vec2(13.4,5.5));
  c=grey;
  #define DISK(v,R,tone) c=mix(c,tone,1.-smoothstep(-w,w,(v)-(R)));
  DISK(e,2.42,oak) DISK(e,1.62,pale)
  DISK(f,2.55,oak) DISK(f,1.75,pale)
  DISK(a,3.02,pale) DISK(a,2.06,oak)
  DISK(b,3.18,pale) DISK(b,2.36,oak)
  c*=light;
  vec3 R=reflect(-V,N);
  c+=(.026+.17*rim)*vec3(.93,.96,1.)*(.4+.6*light.x);
 }else if(k<3.5){
  vec3 R=reflect(-V,N);
  c=c*(.36+.72*light)+(.07+.34*pow(max(0.,R.y),6.)+.25*rim)*vec3(.95,.97,1.);
 }else if(k<4.5){
  c*=1.12+.16*dot(N,V);
 }else if(k<5.5){
  float cloud=noiseU(vec2(u*1.8,P.y*1.35))*.62+noiseU(vec2(u*6.,P.y*4.2))*.38;
  c*=light*(.78+.44*cloud);
  c+=(.018+.21*rim)*vec3(.87,.92,1.)*light;
 }else if(k<6.5){
  float rib=.88+.12*smoothstep(.08,.42,abs(fract(u*17.)-.5));
  c*=(.83+.42*pow(max(dot(N,V),0.),.7))*rib;
 }else if(k<8.5){
  float fold=.965+.035*sin(u*7.3+1.7*sin(u*1.9))+.02*sin(u*31.);
  c*=fold*(.42+.66*light);
 }else if(k<9.5){
  float weave=.93+.07*sin(q.y*520.)*(1.-smoothstep(.001,.006,wide.y));
  vec2 mat=vec2(q.x/.92,q.y/1.84);
  float seam=max(smoothstep(.468,.476,abs(fract(mat.x)-.5)),0.);
  c*=mix(1.,.27,seam)*weave*light*.62;
 }else if(k<10.5){
  float s=.74+.42*noiseU(q*95.)+.16*noiseU(q*230.);
  float rake=.955+.045*sin(length(q-vec2(1.6,12.1))*42.);
  c*=s*rake*light;
 }else if(k<12.5){
  c*=light*(.93+.1*noiseU(P.xz*170.));
  c+=.05*rim;
 }else if(k<13.5){
  float s=abs(fract(q.x*3.33)-.5);
  c*=(.6+.3*smoothstep(.1,.2,s))*(.3+.5*light);
 }else if(k<14.5){
  float s=fract(u*7.4),board=floor(u*7.4);
  float w=uW*7.4;
  float g=noiseU(vec2(u*110.,P.y*3.+board*11.));
  c*=light*(.72+.4*g)*(.88+.24*hashU(vec2(board,1.)))*(1.-.72*(1.-smoothstep(.02,.05+w,min(s,1.-s))));
 }else if(k<15.5){
  float t=.5+.5*sin(u*.82+1.1);
  c=mix(vec3(.115,.185,.285),vec3(.165,.335,.29),smoothstep(.12,.88,t))*(.5+.75*light)+.045*rim;
 }else if(k<16.5){
  vec2 g=vec2(u,P.y)/.232;
  float tile=hashU(floor(g)+floor(g*.5)*3.);
  c*=.945+.075*tile;
  float size=uW+yW;
  float flower=petals(vec2(u,P.y)*11.5,size*11.5+.004)*(1.-smoothstep(.012,.04,size))+.13*smoothstep(.012,.04,size);
  c=mix(c,vec3(.93,.95,.68),flower*.78)*light;
 }else if(k<17.5){
  vec2 g=vec2(u,P.y)/.093;
  float tile=hashU(floor(g)+floor(g*.5)*5.);
  c*=.88+.17*tile;
  c=mix(c,vec3(.98,.88,.48),.6*petals(vec2(u,P.y)*17.,(uW+yW)*17.+.004))*(.45+.62*light);
 }else{
  c=c*(.4+.5*light)+.06*rim;
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`
const pane=head+`
void main(){
 vec3 N=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
 if(P.y<captureFloor)discard;
 float rim=pow(1.-abs(dot(N,V)),3.);
 gl_FragColor=vec4(haze(col*(.55+.6*rim),P),.075+.44*rim);
}`
const print=head+`
uniform sampler2D sheetU;
void main(){
 vec4 t=texture2D(sheetU,U);
 vec3 N=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
 if(P.y<captureFloor||t.a<.02)discard;
 if(dot(N,V)<0.)N=-N;
 // 頂点色の赤は自発光の割合。画面と内照箱だけ周囲の照度から切り離す。
 vec3 c=t.rgb/max(t.a,.001);
 c*=mix(.14+.86*roomLight(P,N,roomU(P)),vec3(1.1),col.r);
 gl_FragColor=vec4(haze(c,P),t.a);
}`
export function builder(){
 const buckets=new Map()
 let slot='床と壁'
 // 上階の面は、館の中か階段の近くにいるときだけ描く。印刷も階ごとに分ける。
 const paper=()=>slot.startsWith('上階')?'上階の印刷面':'印刷面'
 function part(name){slot=name}
 const at=(p,y)=>{const [x,z]=plan(p[0],p[1]);return [x,y,z]}
 function put(points,color,k=0,u=0,uv=null,key=slot){
  let o=buckets.get(key)
  if(!o)buckets.set(key,o={p:[],c:[],v:[],i:[]})
  const s=o.p.length/3
  points.forEach((v,i)=>{
   o.p.push(...v);o.c.push(color>>16&255,color>>8&255,color&255)
   if(uv)o.v.push(...uv[i]);else o.v.push(k,Array.isArray(u)?u[i]:u)
  })
  for(let i=2;i<points.length;i++)o.i.push(s,s+i-1,s+i)
 }
 // 点は [b,d,y]。
 const face=(pts,color,k,u)=>put(pts.map(([b,d,y])=>at([b,d],y)),color,k,u)
 function sheet(p,q,y,t,color,k=0,u=0){
  const l=len(p,q)
  const [y0,y1]=Array.isArray(y)?y:[y,y],[t0,t1]=Array.isArray(t)?t:[t,t]
  put([at(p,y0),at(q,y1),at(q,t1),at(p,t0)],color,k,[u,u+l,u+l,u])
 }
 function slab(pts,y,color,k=2){
  const shape=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[])
  for(const f of shape)put(f.map(i=>at(pts[i],y)),color,k,0)
 }
 // 折れ線の板壁。t は [始端, 終端] の高さも取れる。
 function wall(pts,y,t,w,color,k=0,cap=color){
  const m=pts.map((p,i)=>{
   const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=len(a,b)||1
   return [-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2]
  })
  const L=pts.map((p,i)=>[p[0]+m[i][0],p[1]+m[i][1]]),R=pts.map((p,i)=>[p[0]-m[i][0],p[1]-m[i][1]])
  const h=i=>Array.isArray(t)?t[0]+(t[1]-t[0])*i/(pts.length-1):t
  const g=i=>Array.isArray(y)?y[0]+(y[1]-y[0])*i/(pts.length-1):y
  let u=0
  for(let i=1;i<pts.length;i++){
   sheet(L[i-1],L[i],[g(i-1),g(i)],[h(i-1),h(i)],color,k,u);sheet(R[i-1],R[i],[g(i-1),g(i)],[h(i-1),h(i)],color,k,u)
   put([at(L[i-1],h(i-1)),at(L[i],h(i)),at(R[i],h(i)),at(R[i-1],h(i-1))],cap,0,0)
   if(g(i)>5.4||g(i)<5&&g(i)>.8)put([at(L[i-1],g(i-1)),at(L[i],g(i)),at(R[i],g(i)),at(R[i-1],g(i-1))],color,0,0)
   u+=len(pts[i-1],pts[i])
  }
  const e=pts.length-1
  sheet(L[0],R[0],g(0),h(0),color,k);sheet(L[e],R[e],g(e),h(e),color,k)
 }
 function box(p,w,z,y,t,color,k=0,a=0){
  const c=Math.cos(a),s=Math.sin(a)
  const v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[p[0]+i*w/2*c-j*z/2*s,p[1]+i*w/2*s+j*z/2*c])
  let u=0
  for(let i=0;i<4;i++){const j=(i+1)%4;sheet(v[i],v[j],y,t,color,k,u);u+=len(v[i],v[j])}
  put(v.map(q=>at(q,t)),color,k,[0,w,w,0]);put(v.map(q=>at(q,y)),color,k,[0,w,w,0])
 }
 function rod(a,b,r,color,k=3,m=6){
  const p=at(a,a[2]),q=at(b,b[2]),v=q.map((x,i)=>x-p[i]),l=Math.hypot(...v)||1
  const e=v.map(x=>x/l),f=Math.abs(e[1])>.93?[1,0,0]:[0,1,0]
  const x=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],h=Math.hypot(...x)
  for(let i=0;i<3;i++)x[i]/=h
  const z=[e[1]*x[2]-e[2]*x[1],e[2]*x[0]-e[0]*x[2],e[0]*x[1]-e[1]*x[0]]
  const ring=Array.from({length:m},(_,i)=>{const t=i/m*2*Math.PI;return x.map((w,j)=>r*(w*Math.cos(t)+z[j]*Math.sin(t)))})
  for(let i=0;i<m;i++){
   const j=(i+1)%m
   put([p.map((w,c)=>w+ring[i][c]),p.map((w,c)=>w+ring[j][c]),q.map((w,c)=>w+ring[j][c]),q.map((w,c)=>w+ring[i][c])],color,k,0)
  }
 }
 const path=(pts,r,color,k=3,m=6)=>{for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,color,k,m)}
 // 回転体。rows は [高さ, 半径]。
 function turnBody(p,rows,color,k=0,m=18,s=1){
  let last
  for(const [y,r,tone]of rows){
   const line=arc(p,r,0,360,m,r*s)
   if(last)for(let i=0;i<m;i++)put([at(last.line[i],last.y),at(last.line[i+1],last.y),at(line[i+1],y),at(line[i],y)],tone??color,k,k===6?[last.t,last.t,y-rows[0][0],y-rows[0][0]].map(v=>v/(rows.at(-1)[0]-rows[0][0])):[i/m*6*r,(i+1)/m*6*r,(i+1)/m*6*r,i/m*6*r])
   last={line,y,t:y-rows[0][0]}
  }
  for(const e of [rows[0],rows.at(-1)])if(e[1]>.012)put(arc(p,e[1],0,360,m,e[1]*s).slice(0,m).map(q=>at(q,e[0])),color,k,0)
 }
 const cyl=(p,r,y,t,color,k=0,m=14)=>turnBody(p,[[y,r],[t,r]],color,k,m)
 function ball(p,y,r,color,k=0,m=12,h=r){
  const rows=[]
  for(let i=0;i<=8;i++){const t=(i/8-.5)*Math.PI;rows.push([y+h*Math.sin(t),Math.max(.001,r*Math.cos(t))])}
  turnBody(p,rows,color,k,m)
 }
 // 水平の環。棚板・天井の輪。
 function ring(c,r,R,a,b,y,t,color,k=0,m=40){
  const p=arc(c,r,a,b,m),q=arc(c,R,a,b,m)
  let u=0
  for(let i=0;i<m;i++){
   const v=u+len(q[i],q[i+1])
   put([at(p[i],t),at(p[i+1],t),at(q[i+1],t),at(q[i],t)],color,k,[u,v,v,u])
   put([at(p[i],y),at(p[i+1],y),at(q[i+1],y),at(q[i],y)],color,k,[u,v,v,u])
   sheet(p[i],p[i+1],y,t,color,k,u);sheet(q[i],q[i+1],y,t,color,k,u);u=v
  }
  if(Math.abs(b-a)<359)for(const j of [0,m])sheet(p[j],q[j],y,t,color,k)
 }
 // 印刷面。横は p→q が読み取り方向。wide は折れ線（曲面）にも使う。
 function image(area,pts,y,h,glow=0,part=[0,0,1,1]){
  const line=typeof pts[0][0]==='number'?pts:pts[0]
  const total=line.slice(1).reduce((s,p,i)=>s+len(line[i],p),0)
  let u=0
  const [x0,y0,w,l]=area,[a,b,s,t]=part
  const tone=Math.round(glow*255)<<16
  for(let i=1;i<line.length;i++){
   const v=u+len(line[i-1],line[i])/total
   const X=f=>x0+w*(a+s*f)
   const Y=f=>1-(y0+l*(b+t*f))
   put([at(line[i-1],y),at(line[i],y),at(line[i],y+h),at(line[i-1],y+h)],tone,0,0,
    [[X(u),Y(1)],[X(v),Y(1)],[X(v),Y(0)],[X(u),Y(0)]],paper())
   u=v
  }
 }
 // 水平・傾斜の印刷面。隅の順は読み取り方向の左上、右上、右下、左下。
 function board(area,four,glow=0){
  const [x,y,w,l]=area
  put([3,2,1,0].map(i=>at(four[i],four[i][2])),Math.round(glow*255)<<16,0,0,[[x,1-y-l],[x+w,1-y-l],[x+w,1-y],[x,1-y]],paper())
 }
 function finish(light,texture){
  const out=[]
  for(const [name,o]of buckets){
   if(!o.i.length)continue
   const g=new T.BufferGeometry(),printed=name.endsWith('印刷面'),clear=name.endsWith('ガラス')
   g.setAttribute('position',new T.Float32BufferAttribute(o.p,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(o.c,3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(o.v,2))
   g.setIndex(o.i);g.computeBoundingSphere()
   const mat=new T.ShaderMaterial({vertexColors:true,side:printed?T.FrontSide:T.DoubleSide,
    uniforms:printed?{...light.uniforms,sheetU:{value:texture}}:light.uniforms,
    transparent:printed||clear,depthWrite:!(printed||clear),
    polygonOffset:printed,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:vert,fragmentShader:printed?print:clear?pane:fragment})
   mat.forceSinglePass=true
   const m=new T.Mesh(g,mat)
   m.name='W05 宴　'+name
   m.userData.group=30
   // 2階の面は互いに近い。印刷は壁の後、ガラスは最後。
   m.renderOrder=printed?1:clear?2:0
   out.push(m)
  }
  return out
 }
 return {part,at,put,face,sheet,slab,wall,box,rod,path,turnBody,cyl,ball,ring,image,board,finish}
}
