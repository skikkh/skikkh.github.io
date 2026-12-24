import * as T from './lib/three.module.min.js'
import {H,LONG,SIDE,ROUND,TEXT,hieroglyphs,muralSouth,muralEnds,columnsRed,writing,photographs,projection,shows,plates,grain} from './hall-c22-art.js'
// C22 エジプト館の館内。東の扉から前室へ入り、二つの四面映像室を抜け、西の回廊を戻って西の扉から出る。
// 寸法は会期中の360度映像 _xzOeSdN_D0 の方位141点から逆算した推定値。公式の内装図は見つかっていない。
// 局所座標は u=正面に向かって右、v=正面の外壁線を0として手前が正。既設の扉の部材と同じ。
const O=[-206.18493,-152.87009],n=[-.0794468,.9968391]
const [uW,uC,uA,uE]=[24.52,26.52,26.71,36.34]                          // 西壁、回廊の東面、映像室の西面、東壁
const [vS,vR,s1,n1,s2,n2,vN]=[-2.27,-4.88,-5.16,-12.27,-12.56,-19.67,-19.75] // 前室南、赤い柱、第1室の南北、第2室の南北、回廊の奥
const gates=[29.5865,32.2867],leafEdge=1.177,lintel=3.02                // 西=出口、東=入口
const [r0,r1,q0,q1,x0,x1]=[30.49,32.49,30.46,32.5,-18.49,-16.6],pass=2.38 // 引戸の開口
const table=[31.55,-8.93,1.28,.525,.8]                                // 文字の台：中心、半分の長さと奥行、高さ
const Y=.02,roof=6.6,L=uE-uW
const toL=(x,z)=>{const a=x-O[0],b=z-O[1];return[a*n[1]-b*n[0],a*n[0]+b*n[1]]}

const VERT=`
attribute vec3 ink;
attribute float kind,part;
uniform float door[5];
varying vec3 P,Q,N,A;
varying vec2 U;
flat out int K;
void main(){
  Q=position;N=normal;A=ink;U=uv;K=int(kind+.5);
  int d=int(part+.5);
  if(d>0&&d<5){
    // 正面の扉。外側の端を軸に外へ開く。
    float s=d==1||d==3?-1.:1.,a=s*1.535*(d<3?door[0]:door[1]),c=cos(a),q=sin(a);
    vec2 h=vec2((d<3?${gates[0]}:${gates[1]})+s*${leafEdge},-1.97),e=Q.xz-h;
    Q.xz=h+vec2(e.x*c+e.y*q,-e.x*q+e.y*c);
    N.xz=vec2(N.x*c+N.z*q,-N.x*q+N.z*c);
  }else if(d>4&&d<9)Q.x+=(d==5||d==7?-.985:.985)*(d<7?door[2]:door[3]);
  else if(d>8)Q.z+=(d==9?-.92:.92)*door[4];
  vec4 w=modelMatrix*vec4(Q,1.);
  P=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const FRAG=`
varying vec3 P,Q,N,A;
varying vec2 U;
flat in int K;
uniform float captureFloor,night,after;
uniform sampler2D mural,ends,gate,photos,words,glyphs,showA,showB,plates,grain;
uniform vec4 lamp[LAMPS];
uniform vec3 aimed[LAMPS];
uniform float door[5];
uniform vec3 lit;
uniform vec3 eyeL;
vec2 gx,gy;
#define TEX(t,q,s) textureGrad(t,q,gx*(s),gy*(s))
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec4 noise(vec2 p){return textureLod(grain,p,clamp(log2(max(length(dFdx(p)),length(dFdy(p)))*256.),0.,8.));}
// 四面の映像。s は北西の角から時計回りの長さ、2段に折り返して収めてある。
vec2 ring(float s,float y){
  s=mod(s,${ROUND.toFixed(2)});
  float k=step(${(ROUND/2).toFixed(2)},s);
  return vec2((s-k*${(ROUND/2).toFixed(2)})/${(ROUND/2).toFixed(2)},(k+clamp(1.-y/${H.toFixed(1)},.006,.994))*.5);
}
vec3 show(int r,float s,float y,float lod){
  vec2 q=ring(s,y);
  vec3 c=r==1?textureLod(showA,q,lod).rgb:textureLod(showB,q,lod).rgb;
  return c*c*(r==1?lit.x:lit.y);
}
// 映像室の壁からの照り返し。四面をそれぞれ最も近い位置の平均色で受ける。
vec3 spill(int r,vec3 p){
  float north=r==1?${n1}:${n2},a=clamp((p.x-${uA})/${LONG},0.,1.),b=clamp((p.z-north)/${(s1-n1).toFixed(2)},0.,1.);
  vec4 d=vec4(b*7.11,(1.-a)*9.63,(1.-b)*7.11,a*9.63),w=1./(1.3+.34*d*d);
  return show(r,a*${LONG},1.9,6.)*w.x+show(r,${LONG}+b*${SIDE},1.9,6.)*w.y
        +show(r,${(LONG+SIDE).toFixed(2)}+(1.-a)*${LONG},1.9,6.)*w.z+show(r,${(2*LONG+SIDE).toFixed(2)}+(1.-b)*${SIDE},1.9,6.)*w.w;
}
// 床の鈍い映り込み。反射した視線が当たる壁の位置を引く。
vec3 mirrored(int r,vec3 p,vec3 d,float lod){
  float north=r==1?${n1}:${n2},south=r==1?${s1}:${s2};
  float tx=d.x>0.?(${uE}-p.x)/d.x:(${uA}-p.x)/min(d.x,-1e-4),tz=d.z>0.?(south-p.z)/d.z:(north-p.z)/min(d.z,-1e-4);
  float t=min(tx,tz),y=p.y+d.y*t;
  if(y>${H.toFixed(1)}||y<0.)return vec3(0.);
  vec3 h=p+d*t;
  float a=clamp((h.x-${uA})/${LONG},0.,1.),b=clamp((h.z-north)/7.11,0.,1.),s;
  if(tx<tz)s=d.x>0.?${LONG}+b*${SIDE}:${(2*LONG+SIDE).toFixed(2)}+(1.-b)*${SIDE};
  else s=d.z>0.?${(LONG+SIDE).toFixed(2)}+(1.-a)*${LONG}:a*${LONG};
  return show(r,s,y,lod)*smoothstep(${H.toFixed(1)},${(H-.5).toFixed(1)},y);
}
vec3 spots(vec3 p,vec3 n,bool gallery){
  float e=0.;
  int a=gallery?FRONT:0,b=gallery?LAMPS:FRONT;
  for(int i=a;i<b;i++){
    vec3 d=lamp[i].xyz-p;
    float r=dot(d,d);
    if(r>34.)continue;
    d*=inversesqrt(r);
    e+=lamp[i].w*smoothstep(.77,.985,dot(-d,aimed[i]))*max(0.,dot(n,d))/(r+.2);
  }
  return e*vec3(1.,.865,.67);
}
void main(){
  if(P.y<captureFloor)discard;
  gx=dFdx(U);gy=dFdy(U);
  vec3 n=normalize(N),view=normalize(eyeL-Q);
  if(dot(n,view)<0.)n=-n;
  bool gallery=Q.x<${uC+.08}&&Q.z<${vR-.005};
  int room=(Q.x>${uC+.1}||Q.y>${H+.05})&&Q.z<${s1+.01}&&Q.y>-.5?(Q.z>${(n1+s2)/2}?1:2):0;
  float dark=max(night,smoothstep(.08,.96,after));
  // 開いた扉から前室へ入る外光。
  vec2 e0=Q.xz-vec2(${gates[0]},-2.1),e1=Q.xz-vec2(${gates[1]},-2.1);
  float day=Q.z>${vR-.01}?(door[0]/(1.+1.7*dot(e0,e0))+door[1]/(1.+1.7*dot(e1,e1)))*mix(.95,.07,dark):0.;
  vec3 c=A*A,light,glow=vec3(0.);
  if(room>0){
    light=spill(room,Q)*.2+vec3(.0032,.0033,.0038);
    if(room==1){
      vec3 d=vec3(${table[0]},4.9,${table[1]})-Q;
      light+=vec3(1.,.93,.8)*.5*smoothstep(.90,.985,d.y/length(d))*max(0.,dot(n,normalize(d)))/(1.+.1*dot(d,d));
    }
  }else{
    light=spots(Q,n,gallery)+(gallery?vec3(.07,.058,.047):vec3(.045,.038,.032))*(.72+.28*n.y);
    light+=vec3(.75,.88,1.)*day*(.35+.65*max(0.,n.y+.4));
  }
  if(K==1){ // 前室と回廊の灰ベージュの床
    vec2 g=Q.xz;vec4 m=noise(g*.21),f=noise(g*1.7);
    vec2 j=abs(fract(g/.4572)-.5)*.4572,w=fwidth(g);
    float seam=max(smoothstep(.2286-.0012-w.x,.2286,j.x),smoothstep(.2286-.0012-w.y,.2286,j.y))*.2;
    c=vec3(.42,.375,.315)*(.86+.2*m.r+.12*(f.g-.5))*(1.-seam*(1.-smoothstep(.003,.02,max(w.x,w.y))));
    float near=gallery?1.:0.;
    light=light*mix(.34,.36,near)+vec3(1.,.84,.64)*mix(.03,.1,near);
    float q=pow(1.-max(0.,view.y),4.);
    glow+=(gallery?vec3(.21,.14,.08):vec3(.055,.034,.024))*q*.5;
  }else if(K==2){ // 映像室の濃い灰の床
    vec4 m=noise(Q.xz*.27);
    c=vec3(.052,.05,.05)*(.8+.45*m.r);light*=1.6;
    vec3 d=reflect(-view,vec3(0.,1.,0.));
    if(room>0)glow+=mirrored(room,Q,d,4.4)*(.022+.26*pow(1.-max(0.,view.y),4.));
  }else if(K==3||K==4||K==5){
    vec3 t=K==3?TEX(mural,U,1.).rgb:K==4?TEX(ends,U,1.).rgb:TEX(gate,U,1.).rgb;
    c=t*t;
    if(K<5){
      // 写しの浅浮彫り。上からの灯りで輪郭の上端が明るく、下端が沈む。
      vec2 o=vec2(0.,.0024);
      float a=lum(t),b=lum(K==3?TEX(mural,U-o,1.).rgb:TEX(ends,U-o,1.).rgb),near=1.-smoothstep(.002,.012,length(fwidth(Q)));
      float relief=clamp((a-b)*2.3,-.6,.7)*near;
      vec2 p=vec2(Q.x+Q.z,Q.y);
      vec4 m=noise(p*.31),f=noise(p*1.3);
      float worn=smoothstep(.53,.7,m.g*.55+f.b*.3+m.r*.28);
      c=mix(c,vec3(.17,.125,.08)*(.4+1.1*f.g),worn*.34);
      c*=1.+relief;c*=.34+.95*f.g*m.r+.3*f.b*f.b+.22*f.a*near;
      c=mix(c,c*vec3(1.12,.95,.72),.5);
    }else{glow+=c*.05;c*=.8;}
  }else if(K==6){ // 回廊の石肌。下ほど濃く、褐色の古い写しが混じる
    vec2 p=vec2(Q.z+Q.x*.7,Q.y);vec4 m=noise(p*.24),f=noise(p*vec2(1.1,1.5)),h=noise(p*vec2(.9,.33)+.37);
    c=mix(vec3(.34,.245,.17),vec3(.60,.50,.395),smoothstep(.2,.75,m.r*.6+f.g*.4));
    c*=.76+.4*f.b+.16*(f.a-.5);
    float low=1.-smoothstep(.35,1.6,Q.y+(h.g-.5)*1.3);
    c=mix(c,vec3(.19,.108,.06)*(.5+1.1*f.g),low*.62);
    vec2 b=vec2(p.x/.62+.5*floor(p.y/.34),p.y/.34),j=abs(fract(b)-.5);
    c*=1.-.2*max(smoothstep(.472,.497,j.x),smoothstep(.455,.49,j.y))*(1.-low)*smoothstep(.35,.6,m.g);
  }else if(K==7){ // 橙黄の解説板
    vec4 m=noise(vec2(Q.z,Q.y)*.3),f=noise(vec2(Q.z,Q.y)*1.3);
    c=vec3(.70,.30,.062)*(.62+.5*m.r+.3*(f.g-.5)+.14*(f.b-.5));
    float y=1.-(U.y-${TEXT.bottom})/${TEXT.height};
    float k=y>0.&&y<1.?TEX(words,vec2(U.x/7.,y),vec2(1./7.,-1./${TEXT.height})).r:0.;
    c=mix(c,vec3(.052,.022,.009),k*.95);
  }else if(K==8){
    vec3 t=TEX(photos,U,1.).rgb;c=t*t;light=light*.9+.05;
  }else if(K==9){ // 黒地に金の垂れ幕
    float k=TEX(glyphs,U,1.).r;vec4 f=noise(U*vec2(3.,1.6));
    c=mix(vec3(.010,.009,.008),vec3(.36,.22,.07)*(.2+1.1*f.g),k*.3);light=light*.5+.05;
  }else if(K==10){ // 台の天板。内側から文字が光る
    vec2 k=TEX(glyphs,U,1.).rg;vec4 f=noise(U*vec2(1.7,.8));
    // 文字は上映の合間だけ光り、上映中はほぼ消える（58秒・198秒と81・104・150秒）。
    c=vec3(.012,.010,.011);glow+=(vec3(.92,.80,.27)*k.x*(.7+.6*f.r)+vec3(.58,.54,.48)*k.y+vec3(.030,.022,.022))*lit.z;
  }else if(K==11||K==12){
    int r=K-10;vec2 q=ring(U.x,U.y),s=vec2(1./${(ROUND/2).toFixed(2)},-.5/${H.toFixed(1)});
    vec3 t=r==1?TEX(showA,q,s).rgb:TEX(showB,q,s).rgb;
    glow+=t*t*(r==1?lit.x:lit.y)*.7;
    c=vec3(.2);light*=.5;
  }else if(K==13){
    vec3 t=TEX(plates,U,1.).rgb;glow+=t*t*1.25;c=vec3(.01);
  }else if(K==14)glow+=c*2.6;
  else if(K==15){
    vec3 t=TEX(plates,U,1.).rgb;glow+=t*t*.92;c=vec3(.02);
  }else if(K==16){ // 波板の天井
    float w=fwidth(Q.x)/.2,a=fract(Q.x/.2),far=smoothstep(.25,.8,w);
    float ridge=smoothstep(.08,.2,a)-smoothstep(.55,.67,a);
    c*=mix(.42+.75*ridge,.76,far);light=room>0?light*2.6+.004:light*.5+spill(1,Q)*.35;
  }else if(K==17){ // 点字の突起
    vec2 j=fract(Q.xz/.06)-.5;float w=fwidth(Q.x)/.06;
    c*=mix(.72+.5*(1.-smoothstep(.16,.3,length(j))),.85,smoothstep(.3,.9,w));light+=.2;
  }else if(K==18){
    vec3 t=TEX(plates,U,1.).rgb;c=t*t;light+=.05;
  }else if(K==19)glow+=vec3(.78,.93,1.)*mix(1.35,.09,dark); // 扉の縦窓から見える外
  vec3 o=c*light+glow;
  gl_FragColor=vec4(sqrt(1.-exp(-o*1.18)),1.);
}`

// 立体は一枚の面群にまとめる。扉だけ part で動かす。
function geometry(lamps){
  const pos=[],nor=[],ink=[],kind=[],part=[],uv=[],idx=[]
  function quad(a,b,c,d,k,col,t,p=0){
    const i=kind.length,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
    const m=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...m)
    for(const [j,q] of [a,b,c,d].entries()){
      pos.push(...q);nor.push(m[0]/l,m[1]/l,m[2]/l);ink.push(col>>16,col>>8&255,col&255);kind.push(k);part.push(p)
      uv.push(...(t?t[j]:[0,0]))
    }
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  // look は見る向き。a が見て左、b が右。map は (位置, 高さ) から図柄の座標を返す。
  function wall(look,at,a,b,y0,y1,k,col=0xffffff,map,p=0){
    const f=look==='n'||look==='s'?(t,y)=>[t,y,at]:(t,y)=>[at,y,t]
    quad(f(a,y0),f(b,y0),f(b,y1),f(a,y1),k,col,map&&[map(a,y0),map(b,y0),map(b,y1),map(a,y1)],p)
  }
  const flat=(u0,u1,v0,v1,y,k,col=0xffffff,t,up=true)=>up
    ?quad([u0,y,v1],[u1,y,v1],[u1,y,v0],[u0,y,v0],k,col,t):quad([u0,y,v0],[u1,y,v0],[u1,y,v1],[u0,y,v1],k,col,t)
  function box(u0,u1,y0,y1,v0,v1,col,k=0,p=0,skip=''){
    if(!skip.includes('s'))wall('n',v1,u0,u1,y0,y1,k,col,0,p)
    if(!skip.includes('n'))wall('s',v0,u1,u0,y0,y1,k,col,0,p)
    if(!skip.includes('e'))wall('w',u1,v1,v0,y0,y1,k,col,0,p)
    if(!skip.includes('w'))wall('e',u0,v0,v1,y0,y1,k,col,0,p)
    if(!skip.includes('t'))quad([u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0],k,col,0,p)
    if(!skip.includes('b'))quad([u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1],k,col,0,p)
  }
  function tube(a,b,r,col,k=0,sides=8,cap){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize()
    const x=new T.Vector3(...(Math.abs(d.y)>.9?[1,0,0]:[0,1,0])).cross(d).normalize(),y=d.clone().cross(x)
    const at=(c,i)=>{const t=i/sides*Math.PI*2;return[0,1,2].map(j=>c.getComponent(j)+r*(Math.cos(t)*x.getComponent(j)+Math.sin(t)*y.getComponent(j)))}
    for(let i=0;i<sides;i++)quad(at(A,i),at(A,i+1),at(B,i+1),at(B,i),k,col)
    if(cap!==undefined)for(let i=0;i<sides;i+=2)quad(b,at(B,i),at(B,i+1),at(B,i+2),cap[1],cap[0])
  }
  const black=0x100f0f,steel=0x4b4640

  // 床
  flat(uW,uE,vR,vS,Y,1);flat(uW,uC,vN,vR,Y,1)
  for(const c of gates)flat(c-leafEdge,c+leafEdge,vS,-2.03,Y,1)
  flat(uA,uE,n1,s1,Y,2);flat(uA,uE,n2,s2,Y,2);flat(r0,r1,s1,vR,Y,2);flat(q0,q1,s2,n1,Y,2);flat(uC,uA,x0,x1,Y,1)
  for(const c of gates)flat(c-.3,c+.3,-3.2,-2.6,Y+.005,17,0xd9b21c)

  // 前室の南：扉の内面まで壁画が続く。
  const south=(u,y)=>[(uE-u)/L,1-y/H]
  const cuts=[uE,gates[1]+leafEdge,gates[1]-leafEdge,gates[0]+leafEdge,gates[0]-leafEdge,uW]
  for(let i=0;i<5;i++)wall('s',vS,cuts[i],cuts[i+1],i%2?lintel:0,H,3,0xffffff,south)
  gates.forEach((c,g)=>{
    const a=c-leafEdge,b=c+leafEdge,cream=0xcfc7b6
    wall('e',b,vS,-2.0,0,lintel,0,cream);wall('w',a,-2.0,vS,0,lintel,0,cream)
    quad([a,lintel,vS],[b,lintel,vS],[b,lintel,-2.0],[a,lintel,-2.0],0,cream)
    for(const [s,p] of [[-1,g*2+1],[1,g*2+2]]){
      const inner=c+s*.006,outer=c+s*(leafEdge-.006),[l,r]=s<0?[inner,outer]:[outer,inner]
      wall('s',-2.046,l,r,.03,lintel-.03,3,0xffffff,south,p)
      const m=c+s*.27;box(m-.105,m+.105,1.165,1.81,-2.056,-2.047,0x2a2623,0,p,'s');wall('s',-2.058,m+.08,m-.08,1.19,1.786,19,0xffffff,0,p)
      box(c+s*.09-.012,c+s*.09+.012,.86,1.3,-2.095,-2.07,0x35302b,0,p)
    }
  })
  // 前室の東西
  wall('e',uE,vR,vS,0,H,4,0xffffff,(v,y)=>[(v-vR)/2.65*.5,1-y/H])
  const mEnd=-4.745;wall('w',uW,vS,mEnd,0,H,4,0xffffff,(v,y)=>[.5+(vS-v)/2.65*.5,1-y/H])
  // 赤い柱の面と引戸
  const red=(u,y)=>[(u-uC)/(uE-uC),1-y/H]
  wall('n',vR,uC,r0,0,H,5,0xffffff,red);wall('n',vR,r1,uE,0,H,5,0xffffff,red);wall('n',vR,r0,r1,pass+.04,H,5,0xffffff,red)
  // 映像室の壁。U は北西角からの長さ、V は高さ。
  const ringN=(u,y)=>[u-uA,y],ringS=(u,y)=>[LONG+SIDE+(uE-u),y]
  const rooms=[[n1,s1,11],[n2,s2,12]]
  for(const [a,b,k] of rooms){
    const e=(v,y)=>[LONG+(v-a)/(b-a)*SIDE,y],w=(v,y)=>[2*LONG+SIDE+(b-v)/(b-a)*SIDE,y]
    wall('e',uE,a,b,0,H,k,0xffffff,e)
    if(k===11)wall('w',uA,b,a,0,H,k,0xffffff,w)
    else{wall('w',uA,b,x1,0,H,k,0xffffff,w);wall('w',uA,x1,x0,pass,H,k,0xffffff,w);wall('w',uA,x0,a,0,H,k,0xffffff,w)}
    const open=(look,at,p,q,map)=>{
      const [l,r]=look==='n'?[uA,uE]:[uE,uA],[c,d]=look==='n'?[p,q]:[q,p]
      wall(look,at,l,c,0,H,k,0xffffff,map);wall(look,at,c,d,pass,H,k,0xffffff,map);wall(look,at,d,r,0,H,k,0xffffff,map)
    }
    if(k===11){open('n',a,q0,q1,ringN);open('s',b,r0,r1,ringS)}
    else{wall('n',a,uA,uE,0,H,k,0xffffff,ringN);open('s',b,q0,q1,ringS)}
  }
  // 引戸の枠・レール・扉。扉の面には両側の図柄が続く。
  const slab=(u0,u1,v,p,front,back,s)=>{
    box(u0,u1,.03,pass+.02,v-.026,v+.026,0x1a1716,0,p,'sn')
    wall('n',v+.027,u0,u1,.03,pass+.02,front[0],0xffffff,front[1],p);wall('s',v-.027,u1,u0,.03,pass+.02,back[0],0xffffff,back[1],p)
    const h=s<0?u1-.075:u0+.075
    for(const d of [-1,1])box(h-.015,h+.015,.85,1.35,v+d*.045-.012,v+d*.045+.012,0x0b0b0c,0,p)
  }
  const m1=(r0+r1)/2,m2=(q0+q1)/2,m3=(x0+x1)/2,d1=(vR+s1)/2,d2=(n1+s2)/2,d3=(uC+uA)/2
  slab(r0-.02,m1-.004,d1,5,[5,red],[11,ringS],-1);slab(m1+.004,r1+.02,d1,6,[5,red],[11,ringS],1)
  slab(q0-.02,m2-.004,d2,7,[11,ringN],[12,ringS],-1);slab(m2+.004,q1+.02,d2,8,[11,ringN],[12,ringS],1)
  const west2=(v,y)=>[2*LONG+SIDE+(s2-v)/(s2-n2)*SIDE,y],stoneUV=(v,y)=>[v,y]
  for(const [a,b,p,h] of [[x0-.02,m3-.004,9,m3-.08],[m3+.004,x1+.02,10,m3+.08]]){
    box(d3-.02,d3+.02,.03,pass+.02,a,b,0x1a1716,0,p,'ew')
    wall('w',d3+.021,b,a,.03,pass+.02,12,0xffffff,west2,p);wall('e',d3-.021,a,b,.03,pass+.02,6,0xffffff,stoneUV,p)
    for(const d of [-1,1])box(d3+d*.036-.01,d3+d*.036+.01,.85,1.35,h-.015,h+.015,0x0b0b0c,0,p)
  }
  const jamb=0x141212
  for(const [a,b,v0,v1,d] of [[r0,r1,s1,vR,d1],[q0,q1,s2,n1,d2]]){
    for(const [c,look] of [[a,'w'],[b,'e']])for(const [p,q] of [[v0,d-.034],[d+.034,v1]])look==='w'?wall('w',c,q,p,0,pass,0,jamb):wall('e',c,p,q,0,pass,0,jamb)
    flat(a,b,v0,v1,pass,0,jamb,0,false);box(a-.1,b+.1,pass+.02,pass+.055,v1+.002,v1+.04,0x0c0b0b)
  }
  for(const [c,look] of [[x0,'n'],[x1,'s']])for(const [p,q] of [[uC,d3-.03],[d3+.03,uA]])look==='n'?wall('n',c,p,q,0,pass,0,jamb):wall('s',c,q,p,0,pass,0,jamb)
  flat(uC,uA,x0,x1,pass,0,jamb,0,false);box(uA+.002,uA+.04,pass+.02,pass+.055,x0-.1,x1+.1,0x0c0b0b)
  // 前室側の黒い見込み枠
  box(r0-.11,r0,0,pass+.13,vR,vR+.12,0x0d0c0c,0,0,'n');box(r1,r1+.11,0,pass+.13,vR,vR+.12,0x0d0c0c,0,0,'n');box(r0-.11,r1+.11,pass+.1,pass+.22,vR,vR+.12,0x0d0c0c,0,0,'n')

  // 回廊。西は一部が12cm張り出す。
  const swell=[-11.75,-15.2],out=.12
  wall('w',uW,mEnd,swell[0],0,H,6,0xffffff,stoneUV);wall('w',uW+out,swell[0],swell[1],0,H,6,0xffffff,stoneUV);wall('w',uW,swell[1],vN,0,H,6,0xffffff,stoneUV)
  wall('n',swell[0],uW,uW+out,0,H,6);wall('s',swell[1],uW+out,uW,0,H,6)
  wall('e',uC,x1,vR,0,H,6,0xffffff,stoneUV);wall('e',uC,x0,x1,pass,H,6,0xffffff,stoneUV);wall('e',uC,vN,x0,0,H,6,0xffffff,stoneUV)
  wall('n',vN,uW,uC,0,H,6)
  const west=[[8,0,-5.32,-6.87],[7,0,-7.08,-8.11],[8,1,-8.63,-10.08],[7,1,-10.32,-11.38],[8,2,-11.9,-13.55],[7,2,-13.86,-15.02],[8,3,-15.94,-17.31],[7,3,-17.53,-18.5]]
  const east=[[7,4,-7.47,-6.44],[8,4,-9.15,-7.69],[7,5,-10.8,-9.71],[8,5,-12.5,-11],[7,6,-14.21,-13.04],[8,6,-16.2,-14.49]]
  const strip=0x5d2f20
  for(const [list,look] of [[west,'w'],[east,'e']])for(const [k,i,a,b] of list){
    const s=look==='w'?1:-1,bulge=look==='w'&&a<swell[0]&&b>swell[1]?out:0,at=(look==='w'?uW+bulge:uC)+s*.012,t=v=>(v-a)/(b-a)
    const map=k===7?(v,y)=>[i+t(v),y]:(v,y)=>[(i+.006+t(v)*.988)/7,1-y/H]
    wall(look,at,a,b,Y,H,k,0xffffff,map)
    if(k===8)for(const e of [a,b]){const o=e===a?(b>a?-1:1):(b>a?1:-1);wall(look,at-s*.002,look==='w'?Math.max(e,e+o*.045):Math.min(e,e+o*.045),look==='w'?Math.min(e,e+o*.045):Math.max(e,e+o*.045),Y,H,0,strip)}
  }
  // 垂れ幕。黒地に金の文字、15枚。
  for(let i=0;i<15;i++){
    const v=-5.3-.93*i,o=(i*7%20)/20,u0=uW+(v<swell[0]&&v>swell[1]?out:0)+.015,u1=uC-.015
    wall('n',v+.008,u0,u1,3.04,3.66,9,0xffffff,(u,y)=>[o+(u-u0)/2,(3.66-y)/1.24]);wall('s',v-.008,u1,u0,3.04,3.66,9,0xffffff,(u,y)=>[o+(u1-u)/2,(3.66-y)/1.24])
    box(u0,u1,3.655,3.69,v-.018,v+.018,black)
  }
  // 回廊の奥の関係者用扉
  box(24.6,25.68,0,2.18,vN,vN+.03,0x2a2521,0,0,'n');box(24.66,25.62,.03,2.12,vN+.03,vN+.05,0xd9d2c4,0,0,'n')
  for(let i=0;i<9;i++)box(24.68,25.6,.24+i*.215,.246+i*.215,vN+.05,vN+.052,0x8d867b,0,0,'nb')
  tube([25.54,1.0,vN+.05],[25.54,1.0,vN+.1],.012,0x8f8f8f);box(25.44,25.55,.99,1.01,vN+.095,vN+.115,0x9a9a9a)

  // 第1室の文字の台
  {const [u,v,a,b,h]=table
    box(u-a,u+a,Y,h-.012,v-b,v+b,0x17161a);box(u-a+.03,u+a-.03,h-.03,h,v-b+.03,v+b-.03,0x0b0b0c,0,0,'t')
    flat(u-a+.03,u+a-.03,v-b+.03,v+b-.03,h,10,0xffffff,[[0,1],[1.55,1],[1.55,0],[0,0]])
    for(const [p,q,r,s] of [[u-a,u+a,v+b-.03,v+b],[u-a,u+a,v-b,v-b+.03],[u-a,u-a+.03,v-b,v+b],[u+a-.03,u+a,v-b,v+b]])flat(p,q,r,s,h-.004,0,0x202024)}
  // 前室の備品
  box(24.76,26.27,1.18,2.02,vS-.062,vS-.004,0x111214);wall('s',vS-.064,26.245,24.785,1.205,1.995,13,0xffffff,(u,y)=>[(26.245-u)/1.46*.5,.5+(1.995-y)/.79*.5])
  box(24.8,26.2,Y,.74,vS-.42,vS-.01,0xd7d4cc);for(const u of [25.25,25.73])box(u-.003,u+.003,.06,.7,vS-.424,vS-.42,0x77746d)
  {const a=26.55,v=vS-.36,g=0x3a3d42 // 折畳椅子
    box(a,a+.42,.43,.46,v-.2,v+.2,0x26282c);box(a,a+.42,.62,.82,v+.17,v+.2,0x26282c)
    for(const x of [a+.02,a+.4]){tube([x,Y,v-.2],[x,.82,v+.19],.011,g,0,5);tube([x,Y,v+.2],[x,.45,v-.18],.011,g,0,5)}}
  tube([uE-.14,Y+.03,-2.62],[uE-.14,.52,-2.62],.075,0xb3161b,0,12,[0x8c1015,0]);tube([uE-.14,.52,-2.62],[uE-.14,.6,-2.62],.022,0x17181a);box(uE-.24,uE-.04,Y,Y+.03,-2.72,-2.52,0xb8b8b4)
  wall('e',uE-.012,-2.74,-2.5,1.28,1.52,18,0xffffff,(v,y)=>[.5+(v+2.74)/.24*.25,(1.52-y)/.24*.5])
  const sign=(look,at,c,y,arrow)=>{
    const s=.12,[a,b]=look==='s'||look==='w'?[c+s,c-s]:[c-s,c+s],o=look==='n'||look==='w'?1:-1,x=arrow?.25:0,t=p=>(p-a)/(b-a)
    look==='n'||look==='s'?box(c-s-.012,c+s+.012,y-.132,y+.132,Math.min(at,at+o*.04),Math.max(at,at+o*.04),0xd8dcd8):box(Math.min(at,at+o*.04),Math.max(at,at+o*.04),y-.132,y+.132,c-s-.012,c+s+.012,0xd8dcd8)
    wall(look,at+o*.042,a,b,y-s,y+s,15,0xffffff,(p,q)=>[x+t(p)*.25,(y+s-q)/(2*s)*.5])
  }
  sign('s',vS,32.3,3.4);sign('s',vS,29.55,3.4);sign('s',s1,31.5,3.15);sign('w',uA,-17.53,3.2);sign('w',uW+.012,-10.91,2.82,true)

  // 天井。壁の上は開き、黒い鉄骨と波板が見える。高さは推定。
  flat(uW-.04,uE+.04,vR,-2.0,roof,16,0xaeb0b4,0,false);flat(uW-.04,uC+.1,-19.9,vR,roof,16,0xaeb0b4,0,false);flat(uC+.1,uE+.04,-19.9,vR,roof,16,0xaeb0b4,0,false)
  wall('s',-2.0,uE+.04,uW-.04,H,roof,0,0x3a3632);wall('n',-19.9,uW-.04,uE+.04,H,roof,0,0x3a3632)
  wall('e',uE+.03,-19.9,-2.0,H,roof,0,0x3a3632);wall('w',uW-.03,-2.0,-19.9,H,roof,0,0x3a3632)
  for(const [a,b,c,d] of [[uC,uE+.03,s1,vR],[uC,uE+.03,s2,n1],[uC,uA,-19.9,s1],[uW-.03,uE+.03,vS,-2.0],[uA,uE+.03,-19.9,n2],[uW-.03,uC,-19.9,vN]])flat(a,b,c,d,H,0,black)
  wall('n',-2.0,uW,uE,H,roof,0,0x0d0d0f)
  for(let i=0;i<10;i++){ // 大梁：上下のフランジとウェブ
    const v=-3.55-i*1.78
    box(uW,uE,5.98,6.0,v-.075,v+.075,steel);box(uW,uE,5.72,5.74,v-.075,v+.075,steel);box(uW,uE,5.74,5.98,v-.006,v+.006,steel,0,0,'tb')
  }
  for(let u=27.4;u<36.3;u+=1.45)box(u-.035,u+.035,6.42,6.56,-19.8,s1,steel)
  for(let i=1;i<9;i++)for(const u of [28.2,32.6]){const v=-3.55-i*1.78;tube([u,5.86,v],[u+3.2,5.86,v-1.78],.014,steel,0,5);tube([u+3.2,5.86,v],[u,5.86,v-1.78],.014,steel,0,5)}
  for(const [a,b] of [[-11.9,-5.5],[-19.4,-12.9]]){
    for(const u of [29.0,29.3])box(u-.012,u+.012,5.36,5.42,a,b,0x3b3e44)
    for(let v=a+.2;v<b;v+=.45)box(29.0,29.3,5.37,5.385,v-.015,v+.015,0x3b3e44)
    tube([33.6,5.28,a],[33.6,5.28,b],.17,0x55585e,0,12) // スパイラルダクト
    const c=(a+b)/2;box(30.9,31.85,5.36,5.62,c-.47,c+.47,0xa9aaa8);for(const [p,q] of [[-.36,.05],[.05,.36]])box(31.0,31.75,5.352,5.36,c+p+.02,c+q-.02,0x5b5d5f)
    for(const [u,v,du,dv] of [[28.4,c+1.7,0,-1],[31.4,c+2.1,0,-1],[34.5,c+1.7,0,-1],[28.4,c-1.7,0,1],[31.4,c-2.1,0,1],[34.5,c-1.7,0,1],[29.9,c,-1,0],[32.9,c,1,0]]){
      // 投影機。白い筐体、投写口は壁を向く。
      box(u-.24,u+.24,4.78,4.95,v-.22,v+.22,0x8b8c8d);tube([u,4.95,v],[u,5.72,v],.018,0x2b2d31,0,6);box(u-.13,u+.13,4.95,4.97,v-.13,v+.13,0x2b2d31)
      tube([u+du*.22,4.865,v+dv*.2],[u+du*.3,4.85,v+dv*.28],.05,0x1a1b1e,0,8,[0xcfe0ff,14])
    }
  }
  // 前室と回廊のレールとスポット
  box(uW+.2,uE-.2,4.86,4.9,-3.57,-3.53,0x17171a);box(25.5,25.54,4.66,4.7,vN+.3,vR,0x17171a)
  for(const {at,aim} of lamps){
    const b=at.map((q,i)=>q+aim[i]*.1),a=at.map((q,i)=>q-aim[i]*.08)
    tube(a,b,.045,0x1b1b1d,0,8,[0xffe9c4,14]);tube([a[0],a[1],a[2]],[at[0],a[1]+.12,at[2]],.012,0x1b1b1d,0,5)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('ink',new T.Uint8BufferAttribute(ink,3,true));g.setAttribute('kind',new T.Uint8BufferAttribute(kind,1));g.setAttribute('part',new T.Uint8BufferAttribute(part,1))
  g.setIndex(idx);g.computeBoundingSphere();g.computeBoundingBox()
  return g
}
function lights(){
  const list=[],add=(at,to,power)=>{const d=to.map((q,i)=>q-at[i]),l=Math.hypot(...d);list.push({at,aim:d.map(q=>q/l),power})}
  // 前室。壁画と赤い柱を交互に照らす。
  for(const u of [25.6,27.55,30.95,34.0,35.6])add([u,4.74,-3.55],[u,2.55,vS],15)
  for(const u of [27.4,29.4,33.6,35.5])add([u,4.74,-3.55],[u,2.9,vR],17)
  add([35.0,4.74,-3.55],[uE,2.5,-3.55],11);add([25.7,4.74,-3.55],[uW,2.5,-3.55],11)
  const front=list.length
  for(const v of [-6.1,-7.6,-9.35,-10.85,-12.72,-14.44,-16.62,-18.02])add([25.52,4.56,v],[uW,2.35,v],7.5)
  for(const v of [-6.95,-8.42,-10.25,-11.75,-13.62,-15.35])add([25.52,4.56,v],[uC,2.35,v],7.5)
  return{list,front}
}

const between=(a,b,p)=>p>=a&&p<=b
// 通行できる矩形。壁から約25cm、体の幅を残す。
const ways=[
  [uW+.28,uE-.28,vR+.26,vS-.26],
  ...gates.map(c=>[c-.88,c+.88,vS-.27,-2.0]),
  [uW+.28,uC-.26,vN+.3,vR+.27],
  [r0+.27,r1-.27,s1-.27,vR+.27],[uA+.27,uE-.27,n1+.27,s1-.26],
  [q0+.27,q1-.27,s2-.27,n1+.28],[uA+.27,uE-.27,n2+.27,s2-.26],
  [uC-.27,uA+.28,x0+.27,x1-.27]
]
const solids=[ // 台、モニター下の棚と椅子、消火器、張り出した壁
  [table[0]-table[2]-.22,table[0]+table[2]+.22,table[1]-table[3]-.22,table[1]+table[3]+.22],
  [uW,27.2,vS-.68,vS],[uE-.48,uE,-2.95,vS],[uW,uW+.4,-15.45,-11.5]
]
function level(x,z,eye){
  const [u,v]=toL(x,z)
  if(!between(24.47,36.75,u)||!between(-26.1,1.05,v)||Number.isFinite(eye)&&eye>3.4)return
  if(v>-2.0){
    const inside=gates.some(c=>Math.abs(u-c)<=.88)
    return inside?0:v>0?undefined:false
  }
  if(solids.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d))return false
  return ways.some(([a,b,c,d])=>between(a,b,u)&&between(c,d,v))?Y:false
}

// 既設の外壁は扉の奥を一枚の面で閉じている。館に近い間だけ二つの開口の面を外す。
function closedWall(meshes){
  const found=[]
  for(const m of meshes){
    const p=m.geometry?.attributes?.position,index=m.geometry?.index
    if(!p||!index||m.isInstancedMesh)continue
    const flag=new Uint8Array(p.count)
    let any=false
    for(let i=0;i<p.count;i++){
      const y=p.getY(i);if(y<-.12||y>3.16)continue
      const [u,v]=toL(p.getX(i),p.getZ(i));if(Math.abs(v+2)>.03)continue
      const g=gates.findIndex(c=>Math.abs(u-c)<1.29);if(g>=0){flag[i]=g+1;any=true}
    }
    if(!any)continue
    for(let i=0;i<index.count;i+=3){
      const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
      if(flag[a]&&flag[a]===flag[b]&&flag[a]===flag[c])found.push([index,i,a,b,c])
    }
  }
  return open=>{
    for(const [index,i,a,b,c] of found){index.setXYZ?.(i,a,open?a:b,open?a:c);index.needsUpdate=true}
    return found.length
  }
}
// 既設の扉（庇と入口の部材）を、蝶番を軸に動かす。元の配置は必ず戻す。
function outerDoors(root){
  const moving=[],back=[],m=new T.Matrix4(),p=new T.Vector3()
  root.traverse(o=>{
    if(!o.isInstancedMesh)return
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);p.setFromMatrixPosition(m)
      const scale=Math.hypot(m.elements[0],m.elements[1],m.elements[2])
      gates.forEach((c,g)=>{
        const u=p.x-c
        if(Math.abs(u)>1.6||p.z>-1.7||p.z<-2.4)return
        if(p.z<-2.15&&scale>1.8)back.push({o,i,m:m.clone()})
        else if(p.z>-2.12&&Math.abs(u)<1.168&&p.y>.03&&p.y<2.95&&scale<1.4)moving.push({o,i,g,s:u<0?-1:1,m:m.clone()})
      })
    }
  })
  const turn=new T.Matrix4(),a=new T.Matrix4(),b=new T.Matrix4(),gone=new T.Matrix4().makeScale(0,0,0)
  const dirty=()=>{for(const {o} of [...moving,...back])o.instanceMatrix.needsUpdate=true}
  return{
    counts:[moving.length,back.length],
    reveal(open){for(const q of back)q.o.setMatrixAt(q.i,open?gone:q.m);dirty()},
    swing(door){
      for(const q of moving){
        const h=gates[q.g]+q.s*leafEdge
        turn.makeRotationY(q.s*1.535*door[q.g]);a.makeTranslation(h,0,-1.97);b.makeTranslation(-h,0,1.97)
        q.o.setMatrixAt(q.i,m.copy(a).multiply(turn).multiply(b).multiply(q.m))
      }
      dirty()
    },
    restore(){for(const q of [...moving,...back])q.o.setMatrixAt(q.i,q.m);dirty()}
  }
}

export function installHall({meshes,light,renderer,mobile}){
  const {list,front}=lights(),wall=closedWall(meshes)
  const blank=(r,g,b)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.needsUpdate=true;return t}
  const empty={mural:blank(92,74,52),ends:blank(92,74,52),gate:blank(78,26,12),photos:blank(70,70,72),words:blank(0,0,0),glyphs:blank(0,0,0),showA:blank(20,17,15),showB:blank(150,140,190),plates:blank(16,120,72)}
  const noise=new T.DataTexture(grain(256),256,256);noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true
  const door=new Float32Array(5),lit=new T.Vector3(1,1,1),eyeL=new T.Vector3()
  const uniforms={
    captureFloor:light.uniforms.captureFloor,night:light.uniforms.night,after:light.uniforms.after,
    door:{value:door},lit:{value:lit},eyeL:{value:eyeL},grain:{value:noise},
    lamp:{value:list.map(q=>new T.Vector4(...q.at,q.power))},aimed:{value:list.map(q=>new T.Vector3(...q.aim))}
  }
  for(const k in empty)uniforms[k]={value:empty[k]}
  const material=new T.ShaderMaterial({uniforms,vertexShader:VERT,fragmentShader:FRAG,side:T.DoubleSide,defines:{LAMPS:list.length,FRONT:front}})
  const mesh=new T.Mesh(geometry(list),material)
  mesh.name='C22 館内';mesh.position.set(O[0],0,O[1]);mesh.rotation.y=Math.atan2(n[0],n[1]);mesh.updateMatrix();mesh.updateMatrixWorld(true)
  mesh.userData={group:36};mesh.visible=false
  meshes.push(mesh)

  // 図柄は近づいた順に一枚ずつ描く。描画装置へ送った後は元の画布を縮めて手放す。
  const owned=new Map(),failed=new Set()
  function put(key,canvas,{single=false,wrap=false,sharp=4}={}){
    let t=owned.get(key)
    if(!t){
      t=new T.Texture();t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
      t.anisotropy=Math.min(mobile?2:sharp,renderer?.capabilities?.getMaxAnisotropy?.()||1)
      if(single)t.format=T.RedFormat
      if(wrap)t.wrapS=T.RepeatWrapping
      owned.set(key,t)
    }
    t.image=canvas;t.needsUpdate=true
    t.onUpdate=()=>{if(t.image===canvas&&canvas.width>1)canvas.width=canvas.height=1}
    uniforms[key].value=t
  }
  const state=[{index:-1,next:0,clock:0,fade:0,inside:false},{index:-1,next:0,clock:0,fade:0,inside:false}]
  const names=['ancient','modern'],slots=['showA','showB'],hold=[[9,15,24,20,18],[8,20,20,22]]
  const jobs=[
    ['mural',d=>d<17,()=>put('mural',muralSouth(mobile,L),{sharp:8})],
    ['gate',d=>d<17,()=>put('gate',columnsRed(mobile,uE-uC,[r0-uC,r1-uC]),{sharp:8})],
    ['ends',d=>d<13,()=>put('ends',muralEnds(mobile))],
    ['plates',d=>d<13,()=>put('plates',plates())],
    ['glyphs',d=>d<9,()=>put('glyphs',hieroglyphs(mobile),{wrap:true,sharp:8})],
    ['photos',d=>d<9,()=>put('photos',photographs(mobile))],
    ['words',d=>d<9,()=>put('words',writing(mobile),{single:true,sharp:8})]
  ]
  let near=false,kit,last,swung=[-1,-1],dead=false
  function approach(on){
    if(on===near)return
    near=on;mesh.visible=on;wall(on)
    if(on){
      let root=mesh.parent;while(root?.parent)root=root.parent
      const doors=root?.getObjectByName('庇と入口　C20')
      kit=doors&&outerDoors(doors);kit?.reveal(true);swung=[-1,-1]
    }else{kit?.restore();kit=null;door.fill(0)}
  }
  function drop(){
    for(const [key,t] of owned){uniforms[key].value=empty[key];t.dispose()}
    owned.clear();failed.clear();for(const s of state)Object.assign(s,{index:-1,next:0,clock:0,fade:0,inside:false})
  }
  function make(key,run){
    try{run();return true}catch(e){failed.add(key);console.warn('エジプト館の図柄を描けません '+key,e);return false}
  }
  function update(camera,seconds){
    if(dead)return
    const {x,y,z}=camera.position,[u,v]=toL(x,z),dt=last===undefined?0:Math.max(0,Math.min(.1,seconds-last))
    last=seconds
    // 建物の外形までの距離。離れたら既設の姿へ戻し、図柄も手放す。
    const d=Math.hypot(Math.max(24.47-u,0,u-36.7),Math.max(v,0,-20-v),Math.max(0,y-6))
    approach(d<(near?28:24))
    if(d>38&&owned.size)drop()
    if(!near)return
    eyeL.set(u,y,v)
    const inside=v<-2&&v>-20&&u>24.4&&u<36.4
    const reach=[[gates[0],-2,4.6],[gates[1],-2,6.2],[m(r0,r1),m(vR,s1),2.6],[m(q0,q1),m(n1,s2),2.6],[m(uC,uA),m(x0,x1),2.5]]
    reach.forEach(([a,b,r],i)=>{
      // 正面の扉は、館内からは目の前へ来た時だけ開く。普段は閉じて壁画が続いて見える。
      const open=y<4&&(i<2&&v<-2?Math.abs(u-a)<1.25&&v>-3.9:Math.hypot(u-a,v-b)<r)?1:0
      door[i]+=Math.max(-dt/1.15,Math.min(dt/.95,open-door[i]))
    })
    // 直接その部屋へ来た場合は、最初から扉の開閉を待たせない。
    if(kit&&(Math.abs(door[0]-swung[0])>.0005||Math.abs(door[1]-swung[1])>.0005)){kit.swing(door);swung=[door[0],door[1]]}
    let drawn=false
    for(const [key,want,run] of jobs)if(!drawn&&!owned.has(key)&&!failed.has(key)&&want(inside?0:d))drawn=make(key,run)
    state.forEach((s,i)=>{
      const [a,b]=i?[n2,s2]:[n1,s1],here=u>uA-.1&&u<uE&&v>a&&v<b
      if(here&&!s.inside&&s.index<0)s.next=i?1:camera.matrixWorld.elements[9]>.16?0:2 // 直行した時は代表の場面から。台を見下ろす時は文字が光る石片の場面
      else if(here&&!s.inside&&s.index===0)s.clock=4      // 扉から入った時は石片・雲を短く見せてから始める
      s.inside=here
      const seen=here||(i?u>uA&&v<-8&&v>-20||u<uA&&v<-13:u>uA&&v<vR+2.6&&v>n2)
      if(!seen&&s.index<0)return
      if(s.index<0||s.fade<=0&&s.next!==s.index){
        if(drawn||failed.has(slots[i]))return
        drawn=make(slots[i],()=>put(slots[i],projection(names[i],s.next,mobile)))
        s.index=s.next;s.clock=0
      }
      if(here){s.clock+=dt;if(s.clock>hold[i][s.index]&&s.next===s.index)s.next=(s.index+1)%shows[names[i]]}
      else if(!seen&&s.index!==0)s.next=0                   // 退室後は次の回の待受けへ
      s.fade=Math.max(0,Math.min(1,s.fade+(s.next===s.index?1:-1)*(dt||.016)/.8))
      lit[i?'y':'x']=s.fade*s.fade*(3-2*s.fade)
    })
    lit.z+=((state[0].index<1?1:.1)-lit.z)*Math.min(1,(dt||.016)*2.2)
  }
  const m=(a,b)=>(a+b)/2
  return{
    floor:level,update,
    dispose(){
      if(dead)return
      approach(false);dead=true;drop()
      for(const k in empty)empty[k].dispose()
      noise.dispose();mesh.geometry.dispose();material.dispose()
      const i=meshes.indexOf(mesh);if(i>=0&&!mesh.parent)meshes.splice(i,1)
    }
  }
}
