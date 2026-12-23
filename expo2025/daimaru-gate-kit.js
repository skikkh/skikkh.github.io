// 東ゲート店の形状と材質の部品。座標は店の局所座標（u,y,v）で受け、会場座標の頂点へ変換する。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {A,O,world} from './daimaru-gate-plan.js'
const {PI,sin,cos,hypot,min,max}=Math,TAU=2*PI,C=new T.Color()
export const paint=hex=>{C.setHex(hex).convertLinearToSRGB();return [C.r,C.g,C.b]}
// 仕上げの番号。0 塗装、1 磨いたコンクリート、2 発光、3 木、4 波板、5 折板の裏、6 黒い鉄、7 布、8 鏡面の金物、9 松葉
export const K={paint:0,floor:1,glow:2,wood:3,tin:4,deck:5,iron:6,cloth:7,mirror:8,leaf:9}

const lightVert='attribute vec4 fin;varying vec4 mark;\n'+vert.replace('void main(){','void main(){mark=vec4(fin.x*255.,fin.yzw);')
// 照明器具の位置を一つずつ持たず、配灯の間隔と、ガラス面・提灯壁からの距離で室内の明るさを決める。
export const roomLight=`
uniform float captureFloor;
float lampOn(){return max(night,smoothstep(.022,.792,after));}
vec3 inShop(vec3 p){vec2 d=p.xz-vec2(${O});return vec3(dot(d,vec2(${A})),p.y,dot(d,vec2(${-A[1]},${A[0]})));}
vec3 turnIn(vec3 n){return vec3(dot(n.xz,vec2(${A})),n.y,dot(n.xz,vec2(${-A[1]},${A[0]})));}
float grain2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float soft2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain2(i),grain2(i+vec2(1.,0.)),f.x),mix(grain2(i+vec2(0.,1.)),grain2(i+1.),f.x),f.y);}
vec3 shopLight(vec3 q,vec3 m){
  float day=1.-lampOn();
  float face=exp(-max(0.,14.7-q.z)*.27),flank=exp(-max(0.,q.x-7.2)*.44)*smoothstep(-12.4,-11.,q.z);
  float low=.35+.65*smoothstep(5.2,1.4,q.y);
  vec3 sky=vec3(.86,.95,1.06)*day*low*(.66*face*(.42+.58*max(0.,m.z))+.40*flank*(.42+.58*max(0.,-m.x)));
  vec2 c=fract(q.xz/vec2(1.8,2.4)+vec2(.22,.31))-.5;
  float pool=exp(-dot(c,c)*6.),under=.30+.70*smoothstep(6.2,3.6,q.y);
  vec3 lamp=vec3(1.,.915,.79)*under*((.44+.16*pool)*(.30+.70*max(0.,m.y))+.33*(1.-abs(m.y)));
  float w=exp(-abs(q.z+11.5)*.36)*smoothstep(6.,2.5,q.y);
  vec3 paper=vec3(1.,.83,.58)*w*(.34+.30*max(0.,q.z>-11.6?-m.z:m.z));
  float up=max(0.,-m.y)*.40+.16;
  return sky+lamp+paper+vec3(1.,.90,.77)*up;
}
// 店の外を向く看板・案内板・建具。昼は空と日、夜は看板下の4灯と案内板の上の2灯。
vec3 outLight(vec3 q,vec3 n){
  vec3 d=vec3(.80,.84,.90)*(.74+.14*n.y)+vec3(1.12,1.,.84)*.62*sat(dot(sun,n));
  if(q.x<7.18)d*=.74;
  float board=step(4.2,q.y)*exp(-(q.y-4.2)*.24),guide=step(21.3,q.x)*step(q.y,3.4)*exp(-(3.3-q.y)*.26);
  return mix(d,vec3(1.,.93,.82)*(.17+.86*max(board,guide)),lampOn());
}
bool outer(vec3 q){return q.z>14.745||q.x<7.12;}
// 床と金物に映る、スポットの列・提灯の壁・ガラスの明るさ。
float rim(float d,float blur){return smoothstep(-blur*1.6-.02,blur*1.6+.02,d);}
vec3 shopMirror(vec3 q,vec3 r,float blur){
  vec3 seen=vec3(.105,.085,.065);
  float day=1.-lampOn();
  if(r.y>.02){
    vec3 h=q+r*(4.2-q.y)/r.y;
    vec2 c=(fract(h.xz/vec2(1.8,.8)+vec2(.22,.1))-.5)*vec2(1.8,.8);
    seen+=vec3(1.,.90,.74)*exp(-dot(c,c)*mix(95.,9.,blur))*mix(2.2,.42,blur)*step(7.4,h.x)*step(h.x,21.4)*step(-14.,h.z)*step(h.z,14.4);
    seen+=vec3(.30,.18,.09)*mix(step(.55,fract(h.z/.9)),.45,smoothstep(.12,.5,blur))*.55;
  }
  if(r.z<-.02){
    vec3 h=q+r*(-11.5-q.z)/r.z;float t=step(q.z,-11.5);
    float g=(h.x-8.3)/2.4,s=smoothstep(.0,.08,fract(g))*(1.-smoothstep(.76,.9,fract(g)));
    seen+=vec3(1.,.85,.6)*(1.-t)*s*smoothstep(.8,1.2,h.y)*(1.-smoothstep(3.8,4.2,h.y))*rim(h.x-8.2,blur)*rim(20.2-h.x,blur)*mix(.55+.75*step(.3,fract(h.y/.42)),.8,blur);
  }
  if(r.z>.02){vec3 h=q+r*(14.7-q.z)/r.z;seen+=vec3(.75,.86,1.)*day*1.1*rim(3.1-h.y,blur)*rim(h.x-7.4,blur)*rim(21.4-h.x,blur);}
  if(r.x<-.02){vec3 h=q+r*(7.2-q.x)/r.x;seen+=vec3(.75,.84,.95)*day*.62*rim(3.1-h.y,blur)*rim(h.z+11.6,blur)*rim(14.6-h.z,blur);}
  return seen;
}
`
const bodyFrag=varying+air+roomLight+`
varying vec4 mark;
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  float kind=floor(mark.x+.5),dist=length(cameraPosition-P),fine=1.-smoothstep(7.,30.,dist);
  vec3 q=inShop(P),m=turnIn(n),ray=turnIn(reflect(-view,n)),base=col,extra=vec3(0.);
  float gloss=mark.z,edge=pow(1.-sat(dot(n,view)),5.);
  if(kind==1.){
    float big=soft2(q.xz*.42),mid=soft2(q.xz*2.3+3.),small=soft2(q.xz*11.);
    base*=.86+.16*big+.13*mid+.07*(small-.5)*fine;
    vec2 g=abs(fract(q.xz/vec2(4.8,4.8)+.5)-.5)*4.8;float line=min(g.x,g.y),w=max(fwidth(line),.004);
    base*=1.-.30*(1.-smoothstep(.003,.003+w,line))*(1.-smoothstep(.02,.05,w));
    extra=shopMirror(q,ray,.95)*(.12+.62*edge)*(.80+.25*mid);
  }else if(kind==3.){
    float len=U.x*.9+floor(U.y/.21)*7.3,vein=soft2(vec2(len*1.4,U.y*46.)),wide=soft2(vec2(len*.5,U.y*9.));
    base*=1.+((vein-.5)*.24+(wide-.5)*.20)*fine;
    vec2 k=vec2(len*1.7,U.y*7.),i=floor(k);float s=grain2(i);vec2 d=fract(k)-.5-(vec2(grain2(i+3.),grain2(i+9.))-.5)*.5;
    base*=1.-.45*step(.86,s)*(1.-smoothstep(.04,.11,length(d*vec2(.6,1.))))*fine;
    extra=shopMirror(q,ray,1.)*.035*gloss;
  }else if(kind==4.){
    float h=abs(m.x)>.5?q.z:q.x,a=h/.063*6.2832,w=fwidth(a);
    float k=1.-smoothstep(1.2,3.4,w);
    base*=1.+k*(.17*sin(a)+.10*sin(a*2.+.7));
    extra=vec3(.9,.95,1.)*.05*k*pow(.5+.5*sin(a+1.1),6.);
  }else if(kind==5.){
    float a=fract(q.z/.30),w=fwidth(q.z/.30),k=1.-smoothstep(.35,.9,w);
    base*=mix(.92,.66+.40*smoothstep(.0,.06,a)*(1.-smoothstep(.70,.78,a)),k);
  }else if(kind==6.){
    extra=shopMirror(q,ray,.8)*(.045+.30*edge);
  }else if(kind==7.){
    vec2 t=vec2(q.x+q.z,q.y)*260.;float w=max(fwidth(t.x),fwidth(t.y));
    base*=1.+.07*(sin(t.x)*sin(t.y))*(1.-smoothstep(.7,2.4,w))+.05*(soft2(vec2(q.x+q.z,q.y)*7.)-.5);
  }else if(kind==8.){
    extra=shopMirror(q,ray,.22+.5*gloss)*base*1.5+base*edge*.4;base*=.42;
  }else if(kind==9.){
    base*=.74+.5*soft2(q.xz*31.+q.y*17.);
  }
  vec3 result;
  if(kind==2.)result=base*mix(mark.y*2.2,mark.y*2.55,lampOn());
  else{
    result=base*(outer(q)?outLight(q,n):shopLight(q,m))*mark.w+extra+base*mark.y*1.6;
    if(kind!=1.&&gloss>.01)result+=shopMirror(q,ray,1.-gloss*.7)*gloss*(.07+.35*edge);
  }
  if(any(isnan(result)))result=vec3(0.);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
}`
// 印刷面。mark.y は自発光、mark.w は明るさ。
const printFrag=varying+air+roomLight+`
varying vec4 mark;uniform sampler2D ink;uniform float cut;
void main(){
  if(P.y<captureFloor)discard;
  vec4 t=texture2D(ink,U);
  if(t.a<cut)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  vec3 q=inShop(P),m=turnIn(n),base=t.rgb/max(t.a,.004)*col;
  bool lit=abs(mark.x-2.)<.5;
  vec3 light=lit?vec3(1.):(outer(q)?outLight(q,n):shopLight(q,m))*mark.w;
  vec3 result=base*light+base*mark.y*mix(1.75,2.05,lampOn());
  if(lit)result=base*mix(mark.w,mark.y*2.05,lampOn())*(.70+.36*sat(dot(n,view)));
  result+=shopMirror(q,turnIn(reflect(-view,n)),.5)*mark.z*(.05+.5*pow(1.-sat(dot(n,view)),4.));
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.)*t.a,t.a);
}`
const paneFrag=varying+air+roomLight+`
varying vec4 mark;
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);if(dot(n,view)<0.)n=-n;
  vec3 ray=reflect(-view,n),q=inShop(P);float on=lampOn(),edge=pow(1.-sat(dot(n,view)),4.);
  vec3 cam=inShop(cameraPosition);bool within=cam.x>7.18&&cam.z<14.74;
  vec3 ground=mix(vec3(.30,.29,.28),vec3(.03,.03,.04),on);
  vec3 env=within||mark.x>.5?shopMirror(q,turnIn(ray),.6)*.8:mix(ground,atmosphere(ray)*mix(.74,.42,on),smoothstep(-.07,.13,ray.y));
  float r=(mix(within?.05:.20,.07,on)+.52*edge)*mark.y,a=r+(1.-r)*mark.z;
  vec3 result=mix(col*mix(.55,.5,on),env,sat(r/max(a,.001)));
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),a);
}`

// raw は複製して並べる部品用。会場座標へ移さず、原点まわりの形のまま残す。
export function kit(raw=false){
 const make=()=>({pos:[],nor:[],col:[],fin:[],uv:[],ix:[],cells:[]})
 const sets={solid:make(),print:make(),decal:make(),pane:make()}
 let frames=[],fin=[0,0,0,255]
 // 置き場所。回転は縦軸まわり。tip は前へ倒す角度。
 const point=p=>{let q=p;for(let i=frames.length;i--;)q=frames[i].p(q);return q}
 const turn=n=>{let q=n;for(let i=frames.length;i--;)q=frames[i].n(q);return q}
 function within(u,y,v,a,fn,s=1,tip=0){
  const c=cos(a),d=sin(a),e=cos(tip),f=sin(tip),S=Array.isArray(s)?s:[s,s,s]
  frames.push({p:([x,h,z])=>{x*=S[0];h*=S[1];z*=S[2];[h,z]=[h*e-z*f,z*e+h*f];return [u+c*x+d*z,y+h,v-d*x+c*z]},n:([x,h,z])=>{x/=S[0];h/=S[1];z/=S[2];[h,z]=[h*e-z*f,z*e+h*f];const l=hypot(x,h,z)||1;return [(c*x+d*z)/l,h/l,(c*z-d*x)/l]}})
  try{fn()}finally{frames.pop()}
 }
 function use(kind=0,{glow=0,gloss=0,shade=1}={}){fin=[kind,Math.round(255*min(1,glow)),Math.round(255*gloss),Math.round(255*min(1,shade))];return api}
 function add(b,p,n,c,uv){
  const q=point(p),m=turn(n)
  if(raw){b.pos.push(...q);b.nor.push(...m)}else{b.pos.push(...world(...q));b.nor.push(A[0]*m[0]-A[1]*m[2],m[1],A[1]*m[0]+A[0]*m[2])};b.col.push(...c);b.fin.push(...fin);b.uv.push(...uv)
  return b.pos.length/3-1
 }
 const flat=(p,q,r)=>{const a=q.map((v,i)=>v-p[i]),b=r.map((v,i)=>v-p[i]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=hypot(...n)||1;return n.map(v=>v/l)}
 function quad(p,q,r,s,hex,{n,uv,set='solid'}={}){
  const b=sets[set],c=typeof hex==='number'?paint(hex):hex,m=n||flat(p,q,r)
  const w=hypot(...q.map((v,i)=>v-p[i])),h=hypot(...s.map((v,i)=>v-p[i])),t=uv||(w>=h?[[0,0],[w,0],[w,h],[0,h]]:[[0,0],[0,w],[h,w],[h,0]])
  const i=add(b,p,m,c,t[0]);add(b,q,m,c,t[1]);add(b,r,m,c,t[2]);add(b,s,m,c,t[3])
  b.ix.push(i,i+1,i+2,i+2,i+3,i)
  return api
 }
 function box(a,b,y,h,c,d,hex,{skip=''}={}){
  const f=(k,...q)=>skip.includes(k)||quad(...q,hex)
  f('f',[a,y,d],[b,y,d],[b,h,d],[a,h,d]);f('b',[b,y,c],[a,y,c],[a,h,c],[b,h,c])
  f('l',[a,y,c],[a,y,d],[a,h,d],[a,h,c]);f('r',[b,y,d],[b,y,c],[b,h,c],[b,h,d])
  f('t',[a,h,d],[b,h,d],[b,h,c],[a,h,c]);f('u',[a,y,c],[b,y,c],[b,y,d],[a,y,d])
  return api
 }
 // 二点を結ぶ角材。w は水平幅、h は高さ方向の見付け。
 function beam(p,q,w,h,hex){
  const d=q.map((v,i)=>v-p[i]),l=hypot(...d),t=d.map(v=>v/l)
  let s=[t[2],0,-t[0]],k=hypot(...s);if(k<1e-4){s=[1,0,0];k=1}s=s.map(v=>v/k*w/2)
  const u=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],m=hypot(...u)||1,o=u.map(v=>v/m*h/2)
  const at=(e,i,j)=>e.map((v,x)=>v+s[x]*i+o[x]*j),ring=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){const [a,b]=ring[i],[c,e]=ring[(i+1)%4];quad(at(p,a,b),at(q,a,b),at(q,c,e),at(p,c,e),hex)}
  quad(at(p,-1,-1),at(p,1,-1),at(p,1,1),at(p,-1,1),hex);quad(at(q,-1,-1),at(q,1,-1),at(q,1,1),at(q,-1,1),hex)
  return api
 }
 function tube(points,r,hex,n=6){
  const b=sets.solid,c=paint(hex);let side=null,last=null,run=0
  points.forEach((p,i)=>{
   const a=points[max(0,i-1)],e=points[min(points.length-1,i+1)],d=e.map((v,x)=>v-a[x]),l=hypot(...d)||1,t=d.map(v=>v/l)
   let s=side||(Math.abs(t[1])>.9?[1,0,0]:[t[2],0,-t[0]]);const k=s[0]*t[0]+s[1]*t[1]+s[2]*t[2];s=s.map((v,x)=>v-k*t[x]);const m=hypot(...s)||1;s=s.map(v=>v/m);side=s
   const o=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],R=Array.isArray(r)?r[i]:r,ring=[]
   if(i)run+=hypot(...p.map((v,x)=>v-points[i-1][x]))
   for(let j=0;j<=n;j++){const w=j*TAU/n,g=s.map((v,x)=>v*cos(w)+o[x]*sin(w));ring.push(add(b,p.map((v,x)=>v+g[x]*R),g,c,[run,j/n*TAU*R]))}
   if(last)for(let j=0;j<n;j++)b.ix.push(last[j],ring[j],ring[j+1],ring[j+1],last[j+1],last[j])
   last=ring
  })
  return api
 }
 // 縦軸の回転体。profile は [半径,高さ] を下から。
 function lathe(u,y,v,profile,hex,n=14){
  const b=sets.solid,c=paint(hex);let last=null
  profile.forEach(([r,h],i)=>{
   const a=profile[max(0,i-1)],e=profile[min(profile.length-1,i+1)],l=hypot(e[0]-a[0],e[1]-a[1])||1,nr=(e[1]-a[1])/l,ny=(a[0]-e[0])/l,ring=[]
   for(let j=0;j<=n;j++){const t=j*TAU/n;ring.push(add(b,[u+r*sin(t),y+h,v+r*cos(t)],[nr*sin(t),ny,nr*cos(t)],c,[j/n,h]))}
   if(last)for(let j=0;j<n;j++)b.ix.push(last[j],last[j+1],ring[j+1],ring[j+1],ring[j],last[j])
   last=ring
  })
  return api
 }
 function ball(x,y,z,a,b,c,hex,n=8,m=5){
  const s=sets.solid,t=paint(hex);let last=null
  for(let j=0;j<=m;j++){
   const p=PI*(j/m-.5),ring=[]
   for(let i=0;i<=n;i++){const q=i*TAU/n,d=[cos(p)*sin(q),sin(p),cos(p)*cos(q)],g=[d[0]/a,d[1]/b,d[2]/c],l=hypot(...g);ring.push(add(s,[x+a*d[0],y+b*d[1],z+c*d[2]],g.map(v=>v/l),t,[i/n,j/m]))}
   if(last)for(let i=0;i<n;i++){if(j>1)s.ix.push(last[i],last[i+1],ring[i+1]);if(j<m)s.ix.push(ring[i+1],ring[i],last[i])}
   last=ring
  }
  return api
 }
 // 計算済みの曲面。uvOf があれば印刷の平面投影に使う。
 function form(m,hex,{set='solid',cell,uvOf}={}){
  const b=sets[set],c=typeof hex==='number'?paint(hex):hex,start=b.pos.length/3,from=b.ix.length
  for(let i=0;i<m.p.length;i+=3){
   const p=[m.p[i],m.p[i+1],m.p[i+2]]
   add(b,p,[m.n[i],m.n[i+1],m.n[i+2]],m.c?[m.c[i],m.c[i+1],m.c[i+2]]:c,uvOf?uvOf(p):[p[0],p[1]])
  }
  for(const i of m.i)b.ix.push(start+i)
  if(cell)b.cells.push([cell,start,b.pos.length/3])
  return api
 }
 // 印刷の四隅は左下、右下、右上、左上。decal は下地を残す重ね刷り。
 function card(cell,p,q,r,s,{decal=false,hex=0xffffff,span=[0,1,0,1],n}={}){
  const b=sets[decal?'decal':'print'],i=b.pos.length/3,[a,e,c,d]=span
  quad(p,q,r,s,hex,{n,set:decal?'decal':'print',uv:[[a,c],[e,c],[e,d],[a,d]]});b.cells.push([cell,i,i+4]);return api
 }
 function pane(p,q,r,s,{indoor=0,mirror=1,film=.03,hex=0xdfe8e6}={}){const keep=fin;fin=[indoor?1:0,Math.round(255*mirror),Math.round(255*film),255];quad(p,q,r,s,hex,{set:'pane'});fin=keep;return api}
 const api={sets,within,use,quad,box,beam,tube,lathe,ball,form,card,pane,point}
 return api
}

export function geometry(b){
 const g=new T.BufferGeometry(),n=b.pos.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
 g.setAttribute('normal',new T.Int8BufferAttribute(Int8Array.from(b.nor,v=>Math.round(127*max(-1,min(1,v)))),3,true))
 g.setAttribute('color',new T.Uint8BufferAttribute(Uint8Array.from(b.col,v=>Math.round(255*max(0,min(1,v)))),3,true))
 g.setAttribute('fin',new T.Uint8BufferAttribute(Uint8Array.from(b.fin),4,true))
 g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
 g.setIndex(n>65535?new T.Uint32BufferAttribute(b.ix,1):new T.Uint16BufferAttribute(b.ix,1))
 g.computeBoundingSphere()
 return g
}
export const materials=(light,ink)=>{
 const uniforms={...light.uniforms},base={vertexShader:lightVert,vertexColors:true,side:T.DoubleSide}
 const solid=new T.ShaderMaterial({...base,uniforms,fragmentShader:bodyFrag})
 const print=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,ink,cut:{value:.5}},fragmentShader:printFrag})
 const decal=new T.ShaderMaterial({...base,uniforms:{...light.uniforms,ink,cut:{value:.01}},fragmentShader:printFrag,transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const pane=new T.ShaderMaterial({...base,uniforms,fragmentShader:paneFrag,transparent:true,depthWrite:false})
 for(const m of [decal,pane]){m.allowOverride=false;m.forceSinglePass=true}
 return {solid,print,decal,pane}
}
export {lightVert,varying,air}

// 印刷原稿の割付。高い順に棚へ詰め、縁を4画素あける。
export function sheet(size,scale=1){
 const cells=[];let W=size,H=0
 return {
  cells,
  cell(w,h,draw,fine=1){const k=fine*scale,c={w:Math.ceil(w*k),h:Math.ceil(h*k),k,draw,W:w,H:h};cells.push(c);return c},
  pack(){
   let x=4,y=4,row=0
   for(const c of [...cells].sort((a,b)=>b.h-a.h)){if(x+c.w+4>W){x=4;y+=row+4;row=0}c.x=x;c.y=y;x+=c.w+4;row=max(row,c.h)}
   H=Math.ceil((y+row+4)/4)*4;return [W,H]
  },
  // 面ごとの0〜1の座標を、割付後の位置へ直す。
  place(b){for(const [c,i,j]of b.cells)for(let k=i;k<j;k++){b.uv[2*k]=(c.x+c.w*b.uv[2*k])/W;b.uv[2*k+1]=1-(c.y+c.h*(1-b.uv[2*k+1]))/H}},
  rect:c=>[c.x/W,1-(c.y+c.h)/H,c.w/W,c.h/H],
  draw(ctx,c){ctx.save();ctx.beginPath();ctx.rect(c.x,c.y,c.w,c.h);ctx.clip();ctx.translate(c.x,c.y);ctx.scale(c.k,c.k);c.draw(ctx,c.W,c.H);ctx.restore()},
  size:()=>[W,H]
 }
}

// 距離関数の零面を格子上の四角形でつなぐ。力士・ねぶた・人台の丸みに使う。
export function surface(f,[x0,y0,z0],[x1,y1,z1],s){
 const nx=Math.ceil((x1-x0)/s)+1,ny=Math.ceil((y1-y0)/s)+1,nz=Math.ceil((z1-z0)/s)+1,D=new Float32Array(nx*ny*nz),at=(i,j,k)=>i+nx*(j+ny*k)
 // 4×4×4点ごとに中心を先に調べ、面が確実に通らない区画は一つの値で埋める。距離関数の傾きが1を超えないことを使う。
 for(let c=0;c<nz;c+=4)for(let b=0;b<ny;b+=4)for(let a=0;a<nx;a+=4){
  const X=min(nx,a+4),Y=min(ny,b+4),Z=min(nz,c+4),m=f(x0+(a+1.5)*s,y0+(b+1.5)*s,z0+(c+1.5)*s),skip=Math.abs(m)>4.6*s
  for(let k=c;k<Z;k++)for(let j=b;j<Y;j++)for(let i=a;i<X;i++)D[at(i,j,k)]=skip?m:f(x0+i*s,y0+j*s,z0+k*s)
 }
 const V=new Int32Array(nx*ny*nz).fill(-1),p=[],n=[],ix=[],e=s*.4
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const o=at(i,j,k),w=D[o]<0
  if(w===D[o+1]<0&&w===D[o+nx]<0&&w===D[o+nx+1]<0&&w===D[o+nx*ny]<0&&w===D[o+nx*ny+1]<0&&w===D[o+nx*ny+nx]<0&&w===D[o+nx*ny+nx+1]<0)continue
  let c=0,X=0,Y=0,Z=0
  const d=[D[o],D[o+1],D[o+nx],D[o+nx+1],D[o+nx*ny],D[o+nx*ny+1],D[o+nx*ny+nx],D[o+nx*ny+nx+1]]
  for(const [a,b]of [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]){
   if(d[a]<0===d[b]<0)continue
   const t=d[a]/(d[a]-d[b]);c++
   X+=(a&1)+t*((b&1)-(a&1));Y+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));Z+=(a>>2)+t*((b>>2)-(a>>2))
  }
  const x=x0+(i+X/c)*s,y=y0+(j+Y/c)*s,z=z0+(k+Z/c)*s,g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=hypot(...g)||1
  V[at(i,j,k)]=p.length/3;p.push(x,y,z);n.push(g[0]/l,g[1]/l,g[2]/l)
 }
 const put=(a,b,c,d)=>{if(min(a,b,c,d)>=0)ix.push(a,b,c,c,d,a)}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const o=D[at(i,j,k)]<0
  if(o!==D[at(i+1,j,k)]<0)put(V[at(i,j-1,k-1)],V[at(i,j,k-1)],V[at(i,j,k)],V[at(i,j-1,k)])
  if(o!==D[at(i,j+1,k)]<0)put(V[at(i-1,j,k-1)],V[at(i,j,k-1)],V[at(i,j,k)],V[at(i-1,j,k)])
  if(o!==D[at(i,j,k+1)]<0)put(V[at(i-1,j-1,k)],V[at(i,j-1,k)],V[at(i,j,k)],V[at(i-1,j,k)])
 }
 return {p,n,i:ix}
}
// 形の部品。いずれも座標から距離を返す。
export const oval=(x,y,z,a,b,c)=>(X,Y,Z)=>{const p=(X-x)/a,q=(Y-y)/b,r=(Z-z)/c,k=hypot(p,q,r);return (k-1)*min(a,b,c)}
export const limb=(p,q,r,s=r)=>{const d=q.map((v,i)=>v-p[i]),l=d[0]**2+d[1]**2+d[2]**2;return (x,y,z)=>{const t=max(0,min(1,((x-p[0])*d[0]+(y-p[1])*d[1]+(z-p[2])*d[2])/l));return hypot(x-p[0]-t*d[0],y-p[1]-t*d[1],z-p[2]-t*d[2])-r-(s-r)*t}}
export const melt=(k,...fs)=>(x,y,z)=>{let d=fs[0](x,y,z);for(let i=1;i<fs.length;i++){const e=fs[i](x,y,z),h=max(0,min(1,.5+.5*(e-d)/k));d=e+(d-e)*h-k*h*(1-h)}return d}
