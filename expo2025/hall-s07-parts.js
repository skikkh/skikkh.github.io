import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {world,axes} from './hall-s07-plan.js'

// uv.x は仕上げの番号、uv.y は仕上げごとの補助値。画像を使わず一つの描画にまとめる。
export const K={plain:0,oak:1,concrete:2,curtain:3,veneer:4,glow:5,steel:6,moss:7,sand:8,stack:9,cork:10,desk:11,leaf:13,mirror:14,disc:15,ribs:16,truss:17}
export const TAU=2*Math.PI

export function builder(){
 const pos=[],col=[],uv=[],ix=[]
 function face(k,color,pts,extra=0){
  const j=pos.length/3
  pts.forEach((p,i)=>{
   pos.push(...world(p[0],p[2],p[1]));col.push(...color)
   uv.push(k,Array.isArray(extra)?extra[i]:extra)
   if(i>1)ix.push(j,j+i-1,j+i)
  })
 }
 // [u,y,d] の順。箱は角の二点、向きを持つ箱は中心・半幅・角度で指定する。
 function box(k,color,a,b,extra=0){
  const [x,y,z]=a,[u,v,w]=b
  const p=[[x,y,z],[u,y,z],[u,y,w],[x,y,w],[x,v,z],[u,v,z],[u,v,w],[x,v,w]]
  for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])face(k,color,f.map(i=>p[i]),extra)
 }
 function turned(k,color,c,w,h,t,angle,y,extra=0){
  const a=Math.cos(angle),b=Math.sin(angle)
  const at=(s,v,r)=>[c[0]+a*s*w/2-b*r*t/2,v,c[1]+b*s*w/2+a*r*t/2]
  const p=[at(-1,y,-1),at(1,y,-1),at(1,y,1),at(-1,y,1),at(-1,y+h,-1),at(1,y+h,-1),at(1,y+h,1),at(-1,y+h,1)]
  for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])face(k,color,f.map(i=>p[i]),extra)
 }
 // 床・天井など水平な多角形。凹みのある植え床も三角形に分ける。
 function flat(k,color,poly,y,extra=0,holes=[]){
  const V=p=>p.map(([u,d])=>new T.Vector2(u,d))
  const outline=V(poly),inner=holes.map(V)
  const tri=T.ShapeUtils.triangulateShape(outline,inner),all=[...outline,...inner.flat()]
  const j=pos.length/3
  for(const v of all){pos.push(...world(v.x,v.y,typeof y==='function'?y(v.x,v.y):y));col.push(...color);uv.push(k,extra)}
  for(const t of tri)ix.push(j+t[0],j+t[1],j+t[2])
 }
 // 折れ線に沿う立ち上がり。
 function wall(k,color,line,low,high,extra=0){
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[c,e]=line[i]
   const lo=typeof low==='function'?[low(a,b),low(c,e)]:[low,low],hi=typeof high==='function'?[high(a,b),high(c,e)]:[high,high]
   face(k,color,[[a,lo[0],b],[c,lo[1],e],[c,hi[1],e],[a,hi[0],b]],extra)
  }
 }
 function tube(k,color,a,b,r,n=8,r2=r,extra=0,caps=false){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),w=B.clone().sub(A).normalize()
  const s=new T.Vector3(Math.abs(w.y)>.9?1:0,Math.abs(w.y)>.9?0:1,0).cross(w).normalize(),t=w.clone().cross(s)
  const at=(o,R,i)=>{const f=TAU*i/n;return o.clone().addScaledVector(s,R*Math.cos(f)).addScaledVector(t,R*Math.sin(f)).toArray()}
  for(let i=0;i<n;i++)face(k,color,[at(A,r,i),at(A,r,i+1),at(B,r2,i+1),at(B,r2,i)],extra)
  if(caps)for(const [o,R] of [[A,r],[B,r2]])face(k,color,Array.from({length:n},(_,i)=>at(o,R,i)),extra)
 }
 // 円筒と環。top/bottom は塗る面の種類を別に指定できる。
 function ring(k,color,c,r,R,y,h,{n=48,from=0,to=TAU,top=k,bottom=k,topColor=color,bottomColor=color,extra=0,squash=null}={}){
  const at=(rad,i)=>{const t=from+(to-from)*i/n;return [c[0]+rad*Math.cos(t),c[1]+rad*Math.sin(t)]}
  for(let i=0;i<n;i++){
   const a=at(R,i),b=at(R,i+1),e=at(r,i),f=at(r,i+1)
   const up=(p,v)=>[p[0],v,p[1]]
   if(h)face(k,color,[up(a,y),up(b,y),up(b,y+h),up(a,y+h)],extra)
   if(h&&r>0)face(k,color,[up(e,y),up(f,y),up(f,y+h),up(e,y+h)],extra)
   if(top!==null)face(top,topColor,r>0?[up(e,y+h),up(f,y+h),up(b,y+h),up(a,y+h)]:[up(c,y+h),up(a,y+h),up(b,y+h)],extra)
   if(h&&bottom!==null)face(bottom,bottomColor,r>0?[up(e,y),up(a,y),up(b,y),up(f,y)]:[up(c,y),up(b,y),up(a,y)],extra)
  }
 }
 function curtain(line,low,high,{pitch=.13,depth=.045,open=0,step=.0325}={}){
  // 布の襞を立体で作る。襞の位相を補助値に渡し、谷を暗くする。
  const total=[0]
  for(let i=1;i<line.length;i++)total.push(total[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const n=Math.ceil(total.at(-1)/step),pts=[]
  let j=1
  for(let i=0;i<=n;i++){
   const s=total.at(-1)*i/n
   while(j<line.length-1&&s>total[j])j++
   const [a,b]=line[j-1],[c,e]=line[j],w=total[j]-total[j-1]||1,t=(s-total[j-1])/w
   const f=Math.sin(TAU*s/pitch+.7*Math.sin(s*2.3)),g=depth*(f+.24*Math.sin(TAU*s/pitch*2.1+s))
   pts.push([a+t*(c-a)-(e-b)/w*g,b+t*(e-b)+(c-a)/w*g,.5+.5*f])
  }
  for(let i=1;i<pts.length;i++){
   const [a,b,f]=pts[i-1],[c,e,g]=pts[i]
   face(K.curtain,[1,1,1],[[a,low,b],[c,low,e],[c,high,e],[a,high,b]],[f+open,g+open,g+open,f+open])
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1))
  g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {face,box,turned,flat,wall,tube,ring,curtain,geometry,get faces(){return ix.length/3}}
}

const f4=v=>Number(v).toFixed(6)
export const roomGLSL=`
uniform float captureFloor;
const vec2 roomOrigin=vec2(-167.85186,-89.5786);
vec2 plan(vec3 p){vec2 v=p.xz-roomOrigin;return vec2(dot(v,vec2(${f4(axes.u[0])},${f4(axes.u[2])})),dot(v,vec2(${f4(axes.d[0])},${f4(axes.d[2])})));}
float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float puff(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);}
float seam(float v,float w){float f=fwidth(v);return (1.-smoothstep(w,w+f*1.3,abs(fract(v+.5)-.5)))*(1.-smoothstep(.2,.55,f));}
// 天井の投光器が作る明暗。葉影は写真の床に見える大きさに合わせる。
float lamps(vec2 p){return .93+.13*smoothstep(.32,.7,puff(p*1.9+3.1))-.07*smoothstep(.5,.72,puff(p*4.3));}
vec3 drape(float y,float fold){
 vec3 c=mix(vec3(1.08,.98,.62),vec3(.95,.87,.36),smoothstep(.05,.34,y));
 c=mix(c,vec3(.61,.73,.31),smoothstep(.3,1.02,y));
 c=mix(c,vec3(.22,.56,.36),smoothstep(.86,1.78,y));
 c=mix(c,vec3(.085,.45,.41),smoothstep(1.62,2.72,y));
 c=mix(c,vec3(.062,.345,.372),smoothstep(2.7,4.7,y));
 return c*(.79+.27*fold);
}
vec3 plank(vec2 p){
 float row=floor(p.y/.092),shift=grain(vec2(row,3.7))*1.31;
 float cell=floor((p.x+shift)/1.31);
 vec3 c=vec3(.862,.742,.585)*(.95+.085*grain(vec2(row,cell)));
 c*=.975+.05*puff(vec2(p.x*3.1,p.y*83.));
 c*=1.-.12*seam(p.y/.092,.012)-.1*seam((p.x+shift)/1.31,.0015);
 return c;
}
`
export function solidMaterial(light,extra=''){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms},
  fragmentShader:varying+air+roomGLSL+extra+`
 // 撮影室は合わせ鏡。箱の内側で反射を追い、天井の光の線、床、造花の色面を順に拾う。
 vec3 kaleido(vec3 o,vec3 r){
  vec3 lo=vec3(68.98,.03,.16),hi=vec3(72.44,2.52,2.54),gain=vec3(1.);
  for(int i=0;i<5;i++){
   vec3 t=(mix(lo,hi,step(0.,r))-o)/(r+vec3(1e-5)*(step(0.,r)*2.-1.));
   float m=min(t.x,min(t.y,t.z));
   for(int j=0;j<7;j++){
    float a=float(j)*.897+.3;
    vec3 c=vec3(70.75+1.27*cos(a),.95+.62*fract(float(j)*.618),1.45+.83*sin(a));
    vec3 w=normalize(vec3(cos(a),0.,sin(a)));
    float s=dot(c-o,w)/(dot(r,w)+1e-5);
    if(s>.02&&s<m){
     vec3 h=o+r*s-c;float R=length(h),p=atan(h.y,dot(h,vec3(-w.z,0.,w.x)));
     if(R<.17+.035*abs(cos(p*4.)))return gain*(R<.075?vec3(.71,.85,.91):mod(float(j),3.)<.5?vec3(.05,.13,.55):mod(float(j),3.)<1.5?vec3(.93,.77,.12):vec3(.5,.74,.88));
    }
   }
   vec3 h=o+r*m;
   if(m==t.y){
    if(r.y>0.){
     vec2 g=h.xz*mat2(.866,.5,-.5,.866)/.86;
     float line=min(abs(fract(g.x)-.5),abs(fract(g.y+.37*floor(g.x))-.5));
     return gain*(vec3(.27,.35,.37)+vec3(1.02,1.06,1.1)*(1.-smoothstep(.02,.055,line)));
    }
    float q=distance(h.xz,vec2(70.89,1.745));
    return gain*(q<1.02?plank(h.xz)*.95:mix(vec3(.12,.21,.07),vec3(.3,.42,.14),puff(h.xz*21.)));
   }
   float leaf=puff(vec2((h.x+h.z)*9.,h.y*6.))*(1.-smoothstep(.5,1.35,h.y));
   if(leaf>.5)return gain*mix(vec3(.1,.24,.1),vec3(.38,.58,.2),leaf*leaf);
   if(m==t.x)r.x=-r.x;else r.z=-r.z;
   o=h+r*.002;gain*=vec3(.84,.89,.875);
  }
  return gain*vec3(.6,.69,.68);
 }
 float comb(float v){float f=fwidth(v);return mix(.5+.5*sin(v*6.28318),.5,smoothstep(.25,.7,f));}
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),V=normalize(cameraPosition-P);
  if(dot(n,V)<0.)n=-n;
  vec2 p=plan(P);
  int k=int(U.x+.5);
  float on=max(night,after),rim=pow(1.-sat(dot(n,V)),4.);
  float lit=(.77+.15*n.y+.11*dot(n,normalize(vec3(.42,.35,-.66))))*lamps(p);
  vec3 tint=col;
  if(k==1){
   tint=plank(p)*(.94+.09*lamps(p));
   tint*=mix(.72,1.,smoothstep(.62,1.02,lamps(p)));
   tint+=vec3(.16,.155,.12)*rim;
   // 裾の間接光が床に落ちる黄色。
   tint+=vec3(.11,.085,.0)*(smoothstep(71.55,72.45,p.x)+smoothstep(61.5,60.7,p.x)+smoothstep(14.1,14.95,p.y));
  }else if(k==2){
   tint=vec3(.415,.405,.392)*(.86+.17*puff(p*2.7)+.1*puff(p*19.))*lamps(p);
   tint+=vec3(.1,.08,.0)*smoothstep(61.6,60.7,p.x)+.1*rim;
  }else if(k==3){
   float fold=fract(U.y),sheer=step(1.,U.y);
   tint=drape(P.y,smoothstep(.0,1.,fold))*(.92+.1*puff(vec2(p.x+p.y,P.y*.6)*2.1));
   tint*=.985+.03*sin((p.x+p.y)*900.);
  }else if(k==4){
   vec2 g=vec2((p.x*.9+p.y*.43)*36.,P.y*.72+U.y);
   tint*=(.94+.1*puff(g)+.035*puff(g*vec2(4.,1.6)))*(.9+.19*lit);
  }else if(k==5){
   tint*=1.+.02*sin(P.y);
  }else if(k==6){
   vec3 r=reflect(-V,n);
   float streak=.9+.13*puff(vec2(P.y*410.,p.x*2.));
   tint*=streak*(.55+.75*pow(.5+.5*sin(r.x*4.1+r.z*2.7+1.3),2.)+.32*smoothstep(-.5,.9,r.y));
   tint=mix(tint,vec3(.72,.59,.42),.32*smoothstep(.0,-.6,r.y));
  }else if(k==7){
   float a=puff(p*17.),b=puff(p*61.),c=puff(p*2.4);
   tint=mix(vec3(.075,.155,.045),vec3(.29,.385,.105),a*.55+b*.45);
   tint=mix(tint,vec3(.33,.27,.12),.42*smoothstep(.62,.86,c));
   tint*=(.62+.5*b)*(.68+.42*n.y)*lamps(p);
  }else if(k==8){
   // 砂紋。縁に連なる扇、中ほどの同心円と短い切れ目。コマ 212〜252秒と写真 0000_2 の読み取り。
   vec2 s=p-vec2(69.123,11.704);
   float r=length(s),a=atan(s.y,s.x),m=6.28318/22.;
   float i=floor(a/m+.5),f=1e3;
   for(int j=-1;j<2;j++){float b=(i+float(j))*m;f=min(f,distance(s,1.02*vec2(cos(b),sin(b))));}
   float fan=smoothstep(.79,.86,r),v=f<.17&&r>.82?f/.0205:(r+.012*sin(a*5.))/.0235;
   float cut=f<.17&&r>.82?0.:seam(a*7./(6.28318)*4.+floor((r+.012*sin(a*5.))/.0235)*.37,.018)*step(.42,r);
   float ridge=comb(v);
   for(int j=0;j<4;j++){
    vec2 stone=j==0?vec2(.62,.42):j==1?vec2(-.55,.58):j==2?vec2(-.35,-.72):vec2(.35,-.61);
    float e=distance(s,stone);if(e<.21)ridge=comb(e/.0235);
   }
   tint=vec3(.835,.785,.715)*(.8+.23*ridge+.13*cut)*(.96+.06*grain(floor(p*420.)));
   tint+=vec3(.27,.29,.3)*smoothstep(1.02,1.2,r);
  }else if(k==9){
   float v=P.y/.0135,row=floor(v),e=fract(v);
   float h=grain(vec2(row,U.y*7.));
   tint*=(.8+.26*h)*(1.-.52*(1.-smoothstep(.0,.26,min(e,1.-e)*2.))*(1.-smoothstep(.3,.8,fwidth(v))));
   tint*=n.y>.7?1.02:.72+.36*lit;
  }else if(k==10){
   vec2 g=vec2((p.x+p.y)*150.,(P.y+p.x*.3)*150.);
   tint*=(.83+.2*grain(floor(g))+.14*puff(g*.24))*(.62+.5*lit);
  }else if(k==11){
   // 集成材の台。前面下半には薄い彫り模様が回る。
   float side=p.x+p.y,row=floor(P.y/.068),j=floor((side+row*.37)/.62);
   tint*=(.86+.2*grain(vec2(row,j)))*(.95+.09*puff(vec2(side*3.,P.y*96.)));
   tint*=1.-.2*seam(P.y/.068,.013);
   if(U.y>.5&&abs(n.y)<.3&&P.y<.82){
    vec2 g=vec2(side/.17,P.y/.17),o=fract(g)-.5;
    float w=mod(floor(g.x)+floor(g.y)*2.,4.),l=w<1.?abs(length(o)-.36):w<2.?abs(abs(o.x)+abs(o.y)-.42):w<3.?abs(length(o-.5)-.7):abs(o.x-o.y);
    tint*=1.-.15*(1.-smoothstep(.01,.035+fwidth(g.x),l));
   }
   tint*=.66+.43*lit;
  }else if(k==14){
   vec3 e=vec3(plan(cameraPosition),0.).xzy;e.y=cameraPosition.y;
   vec3 h=vec3(p.x,P.y,p.y),d=normalize(h-e),m=normalize(vec3(plan(P+n)-p,0.)).xzy;
   m.y=0.;m=normalize(m);
   vec3 r=reflect(d,m);
   tint=kaleido(h+m*.01,r)*vec3(.86,.91,.9);
  }else if(k==15){
   vec2 g=p*170.;
   tint*=(.8+.2*grain(floor(g))+.08*puff(p*31.))*(n.y<-.5?.96:.7+.4*lit);
  }else if(k==16){
   // 六角の吸音板。一枚ごとに向きの違う細かな波形。
   float a=floor(U.y+.01)*1.0472,w=dot(p,vec2(cos(a),sin(a)))/.038;
   tint*=n.y<-.5?mix(.74,1.02,comb(w))*(.92+.1*lamps(p)):.55+.4*lit;
  }else if(k==17){
   tint*=.8+.35*n.y*n.y;
  }else tint*=.34+.72*lit;
  if(k!=5&&k!=14)tint*=mix(vec3(1.),vec3(.955,.94,.915),on);
  gl_FragColor=vec4(haze(tint,P),1.);
 }`})
}

// 葉は一枚ごとの実体。重なる葉先に光が抜けるため、裏からの透過を別に加える。
export function leafMaterial(light){
 return new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms},
  fragmentShader:varying+air+roomGLSL+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),V=normalize(cameraPosition-P);
  float back=step(dot(n,V),0.);if(back>.5)n=-n;
  vec3 L=normalize(vec3(.32,.86,-.4));
  float up=dot(n,L),low=smoothstep(.0,1.5,P.y);
  vec3 tint=col*(.42+.42*abs(up)+.26*low);
  tint+=col*vec3(.62,.72,.15)*back*max(0.,.45+.5*up);
  tint*=1.-.16*smoothstep(.42,.5,abs(U.x-.5));
  tint+=vec3(.11,.13,.09)*pow(max(0.,dot(reflect(-V,n),L)),14.);
  gl_FragColor=vec4(haze(tint*mix(1.,.94,max(night,after)),P),1.);
 }`})
}

// 透ける布、ガラス、天井の格子。奥の植物が見えるよう深度は書かない。
export function sheerMaterial(light){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,uniforms:{...light.uniforms},
  fragmentShader:varying+air+roomGLSL+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),V=normalize(cameraPosition-P);
  float f=pow(1.-abs(dot(n,V)),3.);
  if(U.x<.5){
   vec3 c=vec3(.75,.87,.88);
   gl_FragColor=vec4(haze(c,P),.07+.4*f);return;
  }
  float fold=smoothstep(.0,1.,fract(U.y));
  vec3 c=mix(drape(P.y,fold),vec3(.32,.76,.6),.3);
  gl_FragColor=vec4(haze(c*1.08,P),sat(.54+.2*fold+.3*f));
 }`})
}
