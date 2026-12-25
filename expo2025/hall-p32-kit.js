// P32の館内専用の部品と材質。形状は一つの頂点色材質へまとめ、描画回数を増やさない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {frame,room,desks,desk,terminals} from './hall-p32-plan.js'
const [X0,Z0,C,S]=frame
export const K={paint:0,metal:1,floor:2,board:4,glow:5,gloss:6,deck:7,cloth:8}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}

export function builder(){
 const pos=[],nor=[],col=[],uv=[],ix=[]
 let o=[0,0,0],ct=1,st=0,cp=1,sp=0
 // 以後の部材の原点と向き。turn は上から見て広場側から右へ、tilt は上端を奥へ倒す角。
 function at(origin=[0,0,0],turn=0,tilt=0){o=origin;ct=Math.cos(turn);st=Math.sin(turn);cp=Math.cos(tilt);sp=Math.sin(tilt)}
 const turned=([x,y,z])=>{const Y=y*cp+z*sp,Z=z*cp-y*sp;return [x*ct+Z*st,Y,Z*ct-x*st]}
 function push(p,n,c,u,v){
  const q=turned(p),m=turned(n),s=q[0]+o[0],z=q[2]+o[2]
  pos.push(X0+C*s+S*z,q[1]+o[1],Z0-S*s+C*z)
  nor.push(C*m[0]+S*m[2],m[1],C*m[2]-S*m[0]);col.push(c[0],c[1],c[2]);uv.push(u,v)
 }
 const rgb=c=>typeof c==='number'?[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]:c
 function face(c,pts,kind=0,param=0,normals){
  c=rgb(c)
  const first=pos.length/3,n=normals?null:unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])))
  for(let i=0;i<pts.length;i++){
   push(pts[i],normals?normals[i]:n,c,kind,Array.isArray(param)?param[i]:param)
   if(i>1)ix.push(first,first+i-1,first+i)
  }
 }
 function box(c,x,y,z,w,h,d,kind=0,param=0){
  const p=(a,b,e)=>[x+a*w/2,y+b*h/2,z+e*d/2]
  face(c,[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],kind,param)
  face(c,[p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1)],kind,param)
  face(c,[p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1)],kind,param)
  face(c,[p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1)],kind,param)
  face(c,[p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)],kind,param)
  if(o[1]+y-h/2>.03)face(c,[p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],kind,param)
 }
 // 範囲で指定する直方体。
 const block=(c,x0,x1,y0,y1,z0,z1,kind,param)=>box(c,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,kind,param)
 // a から b へ渡す梁。h は上下、w は横の厚さ。
 function beam(c,a,b,w,h,kind=0){
  const t=unit(sub(b,a)),r=unit(cross(t,[0,1,0])),u=cross(r,t)
  const p=(e,i,j)=>[0,1,2].map(k=>e[k]+r[k]*i*w/2+u[k]*j*h/2)
  for(const [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])face(c,[p(a,i,j),p(b,i,j),p(b,k,l),p(a,k,l)],kind)
 }
 function rod(c,a,b,r,n=8,kind=K.metal,caps=true){
  const t=unit(sub(b,a)),u=unit(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),v=cross(t,u)
  const dir=i=>{const q=i*2*Math.PI/n,x=Math.cos(q),y=Math.sin(q);return [0,1,2].map(k=>u[k]*x+v[k]*y)}
  const shift=(p,d)=>[p[0]+d[0]*r,p[1]+d[1]*r,p[2]+d[2]*r]
  for(let i=0;i<n;i++){const d=dir(i),e=dir(i+1);face(c,[shift(a,d),shift(a,e),shift(b,e),shift(b,d)],kind,0,[d,e,e,d])}
  if(caps&&r>.012)for(const e of [a,b])face(c,Array.from({length:n},(_,i)=>shift(e,dir(i))),kind)
 }
 // 鉛直軸の回転体。profile は [半径,高さ] の列。
 function lathe(c,[x,y,z],profile,n=16,kind=0,param=0){
  for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++){
   const [r,h]=profile[j-1],[R,H]=profile[j]
   if(r<1e-5&&R<1e-5)continue
   const m=unit([H-h,r-R,0]),a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n
   const p=(q,r,h)=>[x+r*Math.cos(q),y+h,z+r*Math.sin(q)],d=q=>[m[0]*Math.cos(q),m[1],m[0]*Math.sin(q)]
   if(r<1e-5)face(c,[p(a,r,h),p(b,R,H),p(a,R,H)],kind,param,[d(a),d(b),d(a)])
   else if(R<1e-5)face(c,[p(a,r,h),p(b,r,h),p(a,R,H)],kind,param,[d(a),d(b),d(a)])
   else face(c,[p(a,r,h),p(b,r,h),p(b,R,H),p(a,R,H)],kind,param,[d(a),d(b),d(b),d(a)])
  }
 }
 // 印刷の一枚。x0,y0 は正面から見た左下。glow は自ら光る面。
 function show([l,t,r,b],x0,x1,y0,y1,z,glow=0){
  const first=pos.length/3,c=glow?[1,1,1]:[0,0,0]
  for(const [x,y,u,v] of [[x0,y0,l,b],[x1,y0,r,b],[x1,y1,r,t],[x0,y1,l,t]])push([x,y,z],[0,0,1],c,u,v)
  ix.push(first,first+1,first+2,first,first+2,first+3)
 }
 function mesh(material,name){
  const g=new T.BufferGeometry(),many=pos.length/3>65535
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(nor.map(v=>Math.round(v*127))),3,true))
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(col.map(v=>Math.round(Math.min(1,v)*255))),3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(new T.BufferAttribute(new (many?Uint32Array:Uint16Array)(ix),1))
  g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name='P32 当日登録・免税センター　'+name
  return m
 }
 return {at,face,box,block,beam,rod,lathe,show,mesh,get triangles(){return ix.length/3}}
}

// 吊り灯。奥の3灯は5月8日の写真の視線上（高さ5mの仮定）、手前は同じ間隔で延ばした推定。
export const lamps=[[2.37,-14.8],[2.63,-13.55],[5.61,-14.6],[2.5,-9.6],[5.65,-9.6],[2.5,-4.9],[5.65,-4.9],[8.7,-7.2],[8.7,-12.1]]
export const lampHeight=5
const f=v=>Number(v).toFixed(3)
const common=varying+air+`
uniform float captureFloor;
vec3 inside(vec3 p){vec2 h=p.xz-vec2(${X0},${Z0});return vec3(dot(h,vec2(${C},-${S})),p.y,dot(h,vec2(${S},${C})));}
vec3 swing(vec3 d){return vec3(dot(d.xz,vec2(${C},-${S})),d.y,dot(d.xz,vec2(${S},${C})));}
float seed(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seed(i),seed(i+vec2(1.,0.)),f.x),mix(seed(i+vec2(0.,1.)),seed(i+1.),f.x),f.y);}
float glint;
void bulb(vec3 q,vec3 n,vec3 r,vec2 at,inout float e){
 vec3 l=vec3(at.x,${f(lampHeight)},at.y)-q;float d=dot(l,l);l*=inversesqrt(d);
 e+=(.25+.75*max(0.,dot(n,l)))*max(0.,l.y)/(d+4.);
 glint+=pow(max(0.,dot(r,l)),90.);
}
// 白い壁の照り返しが主で、吊り灯の直下だけ少し明るい。壁より上は奥ほど暗い。
vec3 roomLight(vec3 q,vec3 n,vec3 r){
 float on=max(night,after),e=0.;glint=0.;
${lamps.map(([s,v])=>` bulb(q,n,r,vec2(${f(s)},${f(v)}),e);`).join('\n')}
 float up=mix(.2,.74,smoothstep(-19.,-5.,q.z));
 vec3 sum=vec3(.60,.598,.585)+vec3(2.9,2.88,2.76)*e+.045*n.y;
 sum=min(sum,vec3(1.06,1.055,1.03))*mix(1.,up,smoothstep(3.62,4.3,q.y));
 if(n.y<-.5)sum*=.72;
 // 昼の広場から戸口をのぞくと館内は暗く沈み、夕方以降は明るく見える。中へ入れば目が慣れる。
 float outside=smoothstep(-2.5,2.6,inside(cameraPosition).z);
 sum*=mix(1.,mix(.66,1.,on),outside);
 sum+=vec3(.15,.165,.18)*(1.-on)*exp(-.62*max(0.,${f(room.front)}-q.z))*sat(.3+.7*n.y+.3*n.z);
 return sum;
}
`
export function bodyMaterial(light){
 return new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader:vert,vertexColors:true,side:T.DoubleSide,fragmentShader:common+`
 float cover(vec2 p,vec4 r){vec2 d=max(max(r.xy-p,p-r.zw),0.);return 1.-.62*exp(-dot(d,d)*46.);}
 void main(){
  if(P.y<captureFloor)discard;
  vec3 q=inside(P),n=swing(normalize(toolNormal)),eye=swing(normalize(cameraPosition-P));
  if(dot(n,eye)<0.)n=-n;
  int kind=int(U.x+.5);
  float px=max(fwidth(q.x)+fwidth(q.z),fwidth(q.y)),run=fwidth(U.y);
  vec3 c=col;
  if(kind==5){gl_FragColor=vec4(haze(c*U.y,P),1.);return;}
  vec3 r=reflect(-eye,n),e=roomLight(q,n,r);
  float rim=pow(1.-sat(dot(n,eye)),4.);
  if(kind==1){
   e*=.74+.42*smoothstep(-.5,.95,r.y)+.25*pow(1.-abs(r.y),5.);
   c=c*e+rim*.1*e+glint*.35;
   gl_FragColor=vec4(haze(c,P),1.);return;
  }
  if(kind==2){
   // 長尺の床材。幅1.82mの継ぎ目、戸口近くの横の継ぎ目、流れ方向の淡いむら。
   float near=1.-smoothstep(.02,.16,px);
   c*=1.+near*.05*(soft(vec2(q.x*9.,q.z*1.1))+.6*soft(vec2(q.x*31.,q.z*3.7))-.8);
   float g=min(abs(fract((q.x+2.)/1.82+.5)-.5)*1.82,abs(q.z+3.08)),w=max(.0016,px*.5);
   c*=1.-.24*clamp((.0016-g)/w+.5,0.,1.)*min(1.,.0032/w);
${desks.map(d=>`   e*=cover(q.xz,vec4(${f(desk.back)},${f(d.to)},${f(desk.front)},${f(d.from)}));`).join('\n')}
${terminals.map(({s,v})=>`   e*=cover(q.xz,vec4(${f(s-.24)},${f(v-.2)},${f(s+.14)},${f(v+.2)}));`).join('\n')}
   vec3 color=c*e*(1.-.5*rim)+e*vec3(.9,.89,.85)*rim*.62+glint*.16;
   gl_FragColor=vec4(haze(color,P),1.);return;
  }
  if(kind==4){
   // 外壁の内側の黄土色の下地板。幅0.91mごとの継ぎ目。
   float w=max(.002,run*.6),g=abs(fract(U.y/.91+.5)-.5)*.91;
   c*=(.94+.1*soft(vec2(U.y*1.3,q.y*.8)))*(1.-.35*clamp((.002-g)/w+.5,0.,1.)*min(1.,.004/w));
  }else if(kind==6){
   // 黒い画面。消えた面に白い壁と灯が淡く映る。
   c=c*e+vec3(.045)*e*smoothstep(-.2,.7,r.y)+rim*.3*e+glint*.4;
   gl_FragColor=vec4(haze(c,P),1.);return;
  }else if(kind==7){
   float wave=sin(q.x*20.944);
   c*=mix(1.,.76+.36*smoothstep(-.4,.5,wave),1.-smoothstep(.05,.17,px));
  }else if(kind==8)e*=.9;
  if(q.y<.5&&abs(n.y)<.5)e*=mix(.8,1.,smoothstep(0.,.4,q.y));
  gl_FragColor=vec4(haze(c*e*(1.+.12*rim),P),1.);
 }`})
}
export function printMaterial(light,sheet){
 const m=new T.ShaderMaterial({uniforms:{...light.uniforms,sheet:{value:sheet}},vertexShader:vert,vertexColors:true,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.FrontSide,fragmentShader:common+`
 uniform sampler2D sheet;
 void main(){
  if(P.y<captureFloor)discard;
  vec4 ink=texture2D(sheet,U);
  if(ink.a<.004)discard;
  vec3 c=ink.rgb/ink.a,n=swing(normalize(toolNormal));
  if(col.r<.5)c*=roomLight(inside(P),n,n);
  gl_FragColor=vec4(haze(c,P)*ink.a,ink.a);
 }`})
 m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2
 return m
}
