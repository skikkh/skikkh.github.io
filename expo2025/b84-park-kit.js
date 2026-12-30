// SUNTORY PARK CAFE の形状と材質。灯りは組立時に頂点へ焼き、芝・合板・波板・保温材などは計算で描く（画像の追加取得なし）。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export const K={plain:0,wood:1,turf:2,slab:3,osb:4,glow:5,steel:6,foil:7,wave:8,knit:9,moss:10,gravel:11,gloss:12,rock:13,leaf:14,cask:15,deck:16,cloth:17,block:18,resin:19}
const {sin,cos,hypot,abs,min,max,PI,round,ceil}=Math,TAU=2*PI
const inks=new Map()
export const ink=c=>{if(!inks.has(c))inks.set(c,new T.Color(c).toArray());return inks.get(c)}
export const M=(c,k=0,p=0)=>({c:Array.isArray(c)?c:ink(c),k,p})
export function random(seed){return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}

const noise=`
 float hP(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float nP(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hP(i),hP(i+vec2(1.,0.)),f.x),mix(hP(i+vec2(0.,1.)),hP(i+1.),f.x),f.y);}
 float mP(vec2 p){return .6*nP(p)+.4*nP(p*2.07+5.3);}
`
const vertex='attribute vec2 finish;\nattribute vec4 lamp;\nvarying vec2 kindOf;\nvarying vec4 lit;\n'+vert.replace('U=uv;','U=uv;kindOf=finish;lit=lamp;')
// 昼の外光と、夜の露出に合わせた店内灯。
const lights=`
   float dayP=(1.-night)*(1.-after);
   vec3 outP=mix(vec3(.02,.025,.04),mix(vec3(.86,.93,1.),vec3(.95,.66,.44),dusk),dayP);
   vec3 L=lit.rgb*2.*mix(.8,1.,dayP)+lit.a*2.*outP;`
const body=`
   int k=int(kindOf.x+.5);
   vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
   if(dot(n,v)<0.)n=-n;
   ${lights}
   vec3 c=col;
   float nv=clamp(dot(n,v),0.,1.),rim=pow(1.-nv,4.);
   // 微分は分岐の前でまとめて取る（WebGPUでは分岐内の微分が使えない）。
   vec2 fw=fwidth(U);float px=max(length(fw),.0002);
   vec3 r=reflect(-v,n);
   if(k==1){
    // U.x が木目の向き。p は板ごとの違い。
    float g=mP(vec2(U.x*2.1+kindOf.y*31.,U.y*58.+kindOf.y*7.)),w=mP(vec2(U.x*.9+kindOf.y*5.,U.y*8.));
    c*=.91+.22*(g-.5)*(1.-smoothstep(.006,.03,px))+.24*(w-.5)+.08*hP(vec2(kindOf.y,3.));
    c=c*L+rim*.10*L;
   }else if(k==2){
    // 人工芝。葉の束の明暗は近くだけ。離れるほど面の色へ寄せる。
    float near=1.-smoothstep(.004,.022,px);
    float b=nP(U*vec2(210.,170.)),s=nP(U*62.+b),t=nP(U*1.7)+.5*nP(U*5.3);
    c*=mix(1.,.56+.52*b+.44*s,near)*(.86+.20*t);
    c=c*L*(.93+.07*nv)+vec3(.30,.36,.10)*rim*.35*L;
   }else if(k==3){
    // 磨いた土間。骨材の濃淡と窓・灯りの照り。
    c*=.90+.12*nP(U*1.3)+.06*nP(U*7.)+.05*(nP(U*90.)-.5)*(1.-smoothstep(.004,.02,px));
    c=c*L+(rim*.62+.05+.10*(1.-nv))*L*vec3(1.,.97,.92);
   }else if(k==4){
    // 木片を圧した合板。向きの違う短冊を二重に重ねる。
    float f=0.,tone=0.;
    for(int j=0;j<2;j++){
     vec2 p=U*(j==0?21.:29.)+float(j)*7.3,i=floor(p);float h=hP(i+3.1),a=h*3.14159,ca=cos(a),sa=sin(a);
     vec2 q=mat2(ca,-sa,sa,ca)*(U*(j==0?vec2(21.):vec2(29.)));
     float e=nP(vec2(q.x*.55,q.y*2.6)+h*17.);f+=e*.5;tone+=h*.5;
    }
    float near=1.-smoothstep(.006,.035,px);
    c*=mix(.93,.62+.52*f+.20*tone,near)*(.94+.10*nP(U*2.3+kindOf.y));
    c=mix(c,c*vec3(1.06,.96,.80),nP(U*3.1+kindOf.y*9.));
    c=c*L+rim*.08*L;
   }else if(k==5)c*=kindOf.y*mix(.86,1.,dayP);
   else if(k==6)c=c*(.52+.55*smoothstep(-.6,.8,r.y)+.45*pow(clamp(r.y,0.,1.),8.))*L+rim*.3*L;
   else if(k==7){
    // 皺の寄った銀色の保温材。
    float w=mP(U*vec2(8.,10.)),e=mP(U*vec2(27.,24.)+w*3.),s=.5+.5*sin(r.y*5.+r.x*3.+w*9.+e*4.);
    c=c*(.20+.85*s*s)*(L*.8+.06)+vec3(1.,.82,.56)*pow(s,14.)*.32*(L+.05);
   }else if(k==8){
    // 波板。U.x が山の並ぶ向き。山谷の陰を面の向きの代わりに置く。
    float a=6.28318*U.x/.076,f=1.-smoothstep(.25,.9,px/.076);
    c*=.86+.20*sin(a)*f+.06*sin(a+1.2)*f;
    c=c*L+pow(max(0.,.5+.5*sin(a+.7)),6.)*.09*L*f+rim*.10*L;
   }else if(k==9){
    // 太い編み目。
    vec2 q=vec2(U.x/.052,U.y/.042);float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 f=fract(q)-.5;
    float near=1.-smoothstep(.2,.9,px/.05);
    c*=mix(.86,.50+.62*(1.-smoothstep(.12,.62,length(f*vec2(1.,.8)))),near);c=c*L+rim*.12*L;
   }else if(k==10){
    float b=nP(U*74.),s=mP(U*9.);c*=.42+.60*b+.50*s;c=c*L;
   }else if(k==11){
    vec2 q=U*24.,i=floor(q),f=fract(q);float best=9.,id=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hP(i+g),hP(i+g+17.3));float e=length(g+o-f);if(e<best){best=e;id=hP(i+g+7.7);}}
    c*=mix(.82,(.72+.42*id)*(1.05-.95*smoothstep(.22,.62,best)),1.-smoothstep(.01,.05,px));c=c*L;
   }else if(k==12)c=c*L*(.95+.05*n.y)+rim*.35*L+pow(clamp(dot(r,normalize(vec3(.2,1.,.1))),0.,1.),50.)*.22*L;
   else if(k==13){
    float w=mP(U*3.1+kindOf.y*3.),e=mP(U*17.),d=nP(U*90.);
    c*=.70+.36*w+.22*e+.10*(d-.5);c=mix(c,c*vec3(1.10,.82,.60),smoothstep(.52,.78,nP(U*4.3+9.+kindOf.y)));c=c*L*(.86+.14*n.y);
   }else if(k==14){
    // 葉。表の艶と、窓を背にした透け。
    c*=.80+.40*nP(U*31.+kindOf.y*7.);c=c*L*(.86+.22*abs(n.y))+vec3(.24,.34,.06)*c*lit.a*2.6*outP+pow(clamp(r.y,0.,1.),14.)*.10*L;
   }else if(k==15){
    // 樽の側板。U.x が板の向き、U.y が周の向き。古い割れと削り跡。
    float row=floor(U.y/.088),tone=hP(vec2(row,5.)),g=mP(vec2(U.x*6.+tone*9.,U.y*70.)),cut=mP(vec2(U.x*31.,U.y*9.+tone*3.));
    float seam=1.-smoothstep(.0008,.004+px,abs(fract(U.y/.088+.5)-.5)*.088);
    c*=.66+.30*tone+.36*(g-.5)+.40*(cut-.5);c*=1.-.45*seam*(1.-smoothstep(.01,.05,px));c=c*L+rim*.08*L;
   }else if(k==16){
    float s=fract(U.x/.30),f=1.-smoothstep(.06,.30,px),e=smoothstep(.06,.12,s)-smoothstep(.46,.52,s);c*=mix(.8,.52+.62*e,f);c=c*(L*.9+.01);
   }else if(k==17){
    vec2 q=U/.006;float w=.9+.14*sin(q.x*3.14159)*sin(q.y*3.14159);c*=mix(1.,w,1.-smoothstep(.2,.9,px/.006))*(.96+.08*nP(U*40.));c=c*L+rim*.10*L;
   }else if(k==18){
    // 木口を並べた天板。
    vec2 q=U/.062,i=floor(q),f=fract(q)-.5;float h=hP(i),d=length(f+vec2(h-.5,hP(i+4.)-.5)*.9);
    c*=.80+.30*h+.12*sin(d*42.)*(1.-smoothstep(.004,.02,px));c*=1.-.25*smoothstep(.44,.5,max(abs(f.x),abs(f.y)));c=c*L+rim*.12*L;
   }else if(k==19){
    // 厚い水色の透ける樹脂。縁で光を集め、芯は淡く濁る。
    float e=pow(1.-nv,1.6),s=pow(.5+.5*sin(r.y*7.+r.x*3.),10.);
    c=mix(c*1.10,c*c*.55+vec3(0.,.05,.05),e*.75)*(L*.80+.14*outP+.06)+(.30*s+.55*pow(nv,12.)*.4+rim*.55)*(L*.6+.05);
   }else{c*=.985+.03*nP(U*21.);c*=L;}`
export function solidMaterial(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:varying+air+noise+`
  uniform float captureFloor;
  varying vec2 kindOf;
  varying vec4 lit;
  void main(){
   if(P.y<captureFloor)discard;
   ${body}
   gl_FragColor=vec4(haze(c,P),1.);
  }`})
}
// 透ける面。1 窓と戸の硝子(遠くでは中を描かないので不透明へ寄せる)、2 膨らんだ座、3 樽の琥珀の板、4 飲み物の器、5 波打つ透明板。
export function clearMaterial(light,reach){
 const m=new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:varying+air+noise+`
  uniform float captureFloor;
  varying vec2 kindOf;
  varying vec4 lit;
  void main(){
   if(P.y<captureFloor)discard;
   int k=int(kindOf.x+.5);
   vec3 n=normalize(toolNormal),ray=cameraPosition-P,v=normalize(ray);
   float back=dot(n,v);
   if(back<0.)n=-n;
   ${lights}
   float edge=pow(1.-clamp(dot(n,v),0.,1.),4.);
   vec3 r=reflect(-v,n);
   vec4 c;
   if(k==1){
    // 外側では庇の下の暗がりと明るい水辺が映り、内側では映り込みをほとんど持たない。
    float inner=step(back,0.);
    vec3 env=mix(vec3(.17,.18,.17)*outP,atmosphere(r)*.55,smoothstep(-.02,.30,r.y));
    float far=smoothstep(${(reach*.55).toFixed(1)},${(reach*.94).toFixed(1)},length(ray));
    vec3 inside=col*mix(.62,.30,dayP);
    float a=mix(.10+.52*edge,.035+.25*edge,inner);
    vec3 pane=mix(env,L*.2,inner);
    c=vec4(mix(pane,inside+env*(.20+.6*edge),far),mix(a,1.,far));
   }else if(k==2){
    // 灯りの列が伸びて映る薄い膜。
    float line=pow(.5+.5*sin(9.*r.x+13.*r.y+5.*r.z+2.*nP(U*7.)),18.),spot=pow(nP(U*vec2(19.,27.)),7.);
    c=vec4(col*L*(.72+.4*line)+(line*.30+spot*1.3)*L*vec3(1.,.92,.78),clamp(kindOf.y+.55*edge+.32*line+spot*.6,0.,1.));
   }else if(k==3){
    float up=smoothstep(.30,1.25,P.y);
    c=vec4(mix(col*vec3(1.10,.62,.40),col*vec3(.92,.98,1.05),up)*(L*.75+.05)+vec3(1.,.55,.18)*pow(.5+.5*sin(r.y*6.+r.x*4.),12.)*.10*L,clamp(kindOf.y+.3*edge,0.,1.));
   }else if(k==5){
    float w=nP(U*vec2(16.,7.)+nP(U*5.)*2.),line=smoothstep(.62,.78,w)-smoothstep(.78,.95,w);
    c=vec4(col*L+line*.55*L,clamp(kindOf.y+.45*line+.4*edge,0.,1.));
   }else c=vec4(col*L,clamp(kindOf.y+.4*edge,0.,1.));
   gl_FragColor=vec4(haze(c.rgb,P),c.a);
  }`})
 m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
 return m
}
// 印刷面。0 灯りを受ける絵、1 内照の絵、2 灯りを受ける切文字、3 光る切文字。切文字は画像の明るさを抜き型に使う。
export function printMaterial(light){
 const m=new T.ShaderMaterial({uniforms:{...light.uniforms,parkPrint:{value:null}},vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:varying+air+`
  uniform float captureFloor;
  uniform sampler2D parkPrint;
  varying vec2 kindOf;
  varying vec4 lit;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 t=texture2D(parkPrint,U).rgb;
   int k=int(kindOf.x+.5);
   ${lights}
   vec3 c=k<2?pow(t,vec3(2.2))*col:col;
   float a=k<2?1.:smoothstep(.22,.70,t.g);
   if(a<.02)discard;
   c*=k==1||k==3?vec3(kindOf.y*mix(.82,1.,dayP)):L;
   gl_FragColor=vec4(haze(c,P),a);
  }`})
 m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
 return m
}

// 店の灯り。[a,y,q,r,g,b,届く距離]。ambient は面の向きに依らない分、window は硝子からの外光 [a,y,q,届く距離,強さ]。
export function lighting({ambient,lamps=[],window:sun=[]}){
 const list=lamps.map(([x,y,z,r,g,b,reach=2])=>({x,y,z,r,g,b,q:reach*reach}))
 return (x,y,z,a,b,c)=>{
  const o=[ambient[0]*(.93+.07*b),ambient[1]*(.93+.07*b),ambient[2]*(.93+.07*b),0]
  for(const l of list){
   const u=l.x-x,v=l.y-y,w=l.z-z,d=u*u+v*v+w*w+.0004
   if(d>l.q*24)continue
   const k=(max(0,(u*a+v*b+w*c)/Math.sqrt(d))*.85+.15)/(1+d/l.q)
   o[0]+=l.r*k;o[1]+=l.g*k;o[2]+=l.b*k
  }
  for(const [px,py,pz,reach,gain] of sun){
   const u=px-x,v=py-y,w=pz-z,d=u*u+v*v+w*w+.0004
   o[3]+=gain*(max(0,(u*a+v*b+w*c)/Math.sqrt(d))*.75+.25)/(1+d/(reach*reach))
  }
  return o
 }
}

// 店内座標 [a,y,q] で面を積む。at で原点と向きを移すと、その中では [x,y,z] が局所座標になる。
export function builder(mobile,lamp=()=>[.5,.5,.5,0]){
 const pos=[],nor=[],uv=[],fin=[],col=[],lit=[],ix=[]
 let oa=0,oy=0,oq=0,co=1,si=0
 const api={
  mobile,get count(){return ix.length/3},
  at(a,q,t,f,y=0){const old=[oa,oy,oq,co,si],c=cos(t),s=sin(t);oa+=co*a-si*q;oq+=si*a+co*q;oy+=y;[co,si]=[co*c-si*s,si*c+co*s];f(api);[oa,oy,oq,co,si]=old;return api},
  v(p,n,t,m){
   const a=oa+co*p[0]-si*p[2],q=oq+si*p[0]+co*p[2],y=oy+p[1],na=co*n[0]-si*n[2],nq=si*n[0]+co*n[2]
   pos.push(a,y,-q);nor.push(na,n[1],-nq);uv.push(t[0],t[1]);fin.push(m.k,m.p||0);col.push(m.c[0],m.c[1],m.c[2])
   const l=m.l||lamp(a,y,q,na,n[1],nq);lit.push(l[0],l[1],l[2],l[3]||0)
   return pos.length/3-1
  },
  tri(a,b,d){ix.push(a,b,d)},
  quad(p,n,t,m){const i=p.map((q,j)=>api.v(q,Array.isArray(n[0])?n[j]:n,t[j],m));ix.push(i[0],i[1],i[2],i[0],i[2],i[3])},
  // 原点 o から a・b の向きへ広がる面。cell ごとに分けて灯りの濃淡を受ける。
  sheet(o,a,b,n,m,{cell=.8,ua,ub}={}){
   const la=hypot(...a),lb=hypot(...b),na=max(1,ceil(la/cell)),nb=max(1,ceil(lb/cell)),first=pos.length/3
   for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){
    const s=i/na,t=j/nb;api.v([0,1,2].map(k=>o[k]+a[k]*s+b[k]*t),n,[(ua??0)+la*s,(ub??0)+lb*t],m)
   }
   for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const q=first+j*(na+1)+i;ix.push(q,q+1,q+na+2,q,q+na+2,q+na+1)}
  },
  // 水平面・左右の壁・正対する壁。
  flat(a0,a1,q0,q1,y,up,m,o){api.sheet([a0,y,q0],[a1-a0,0,0],[0,0,q1-q0],[0,up,0],m,{ua:a0,ub:q0,...o})},
  side(a,y0,y1,q0,q1,face,m,o){api.sheet([a,y0,q0],[0,0,q1-q0],[0,y1-y0,0],[face,0,0],m,{ua:q0,ub:y0,...o})},
  face(q,a0,a1,y0,y1,toward,m,o){api.sheet([a0,y0,q],[a1-a0,0,0],[0,y1-y0,0],[0,0,toward],m,{ua:a0,ub:y0,...o})},
  // 軸に沿う箱。grain は木目の向き(0 x,1 y,2 z)。skip に書いた面は張らない（xXyYzZ）。
  box(a0,a1,y0,y1,q0,q1,m,{grain,skip='',cell=1.6}={}){
   if(abs(y0-.03)<.003)skip+='y' // 床に着く底は張らない
   const L=[a1-a0,y1-y0,q1-q0],g=grain??L.indexOf(max(...L)),lo=[a0,y0,q0],hi=[a1,y1,q1]
   for(let k=0;k<3;k++)for(const e of [0,1]){
    if(skip.includes('xXyYzZ'[k*2+e]))continue
    const A=k===g?(g+1)%3:g,B=3-k-A,o=[...lo];o[k]=e?hi[k]:lo[k]
    const a=[0,0,0],b=[0,0,0],n=[0,0,0];a[A]=L[A];b[B]=L[B];n[k]=e?1:-1
    api.sheet(o,a,b,n,m,{cell,ua:lo[A],ub:lo[B]})
   }
  },
  // 向きを持つ箱。yaw は上から見た回転、pitch は x 軸、roll は z 軸まわり。
  block(o,size,m,{yaw=0,pitch=0,roll=0,taper=1}={}){
   const e=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).elements
   const turn=(x,y,z)=>[e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z],h=size.map(q=>q/2),g=size.indexOf(max(...size))
   for(let k=0;k<3;k++)for(const f of [-1,1]){
    const A=k===g?(g+1)%3:g,B=3-k-A,p=[],t=[],n=[0,0,0];n[k]=f
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const q=[0,0,0];q[k]=f*h[k];q[A]=i*h[A];q[B]=j*h[B]
     const w=q[1]<0?1:taper;const r=turn(q[0]*w,q[1],q[2]*w);p.push([o[0]+r[0],o[1]+r[1],o[2]+r[2]]);t.push([i*h[A],j*h[B]])
    }
    api.quad(p,turn(...n),t,m)
   }
  },
  tube(a,b,r,m,n=6,r2=r){
   const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,q=d.map(x=>x/l),g=abs(q[1])>.9?[1,0,0]:[0,1,0]
   let s=[q[1]*g[2]-q[2]*g[1],q[2]*g[0]-q[0]*g[2],q[0]*g[1]-q[1]*g[0]];const sl=hypot(...s);s=s.map(x=>x/sl)
   const w=[s[1]*q[2]-s[2]*q[1],s[2]*q[0]-s[0]*q[2],s[0]*q[1]-s[1]*q[0]],first=pos.length/3,rows=l>2.4?ceil(l/1.4):1
   for(let i=0;i<=n;i++){const e=TAU*i/n,u=[0,1,2].map(k=>cos(e)*s[k]+sin(e)*w[k])
    for(let j=0;j<=rows;j++){const t=j/rows,R=r+(r2-r)*t;api.v([0,1,2].map(k=>a[k]+d[k]*t+R*u[k]),u,[l*t,e*r],m)}}
   for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const k=first+i*(rows+1)+j;ix.push(k,k+1,k+rows+2,k,k+rows+2,k+rows+1)}
  },
  path(p,r,m,n=5){for(let i=1;i<p.length;i++)api.tube(p[i-1],p[i],r,m,n)},
  // 継ぎ目のない管。点列を通す楕円の断面。wide は面内、deep は normal の向きの半径。
  sweep(p,normal,wide,deep,m,n=8){
   const first=pos.length/3,w=p.length;let len=0
   for(let j=0;j<w;j++){
    const a=p[max(0,j-1)],b=p[min(w-1,j+1)],d=[0,1,2].map(k=>b[k]-a[k]),l=hypot(...d)||1,t=d.map(x=>x/l)
    if(j)len+=hypot(...[0,1,2].map(k=>p[j][k]-p[j-1][k]))
    const s=[t[1]*normal[2]-t[2]*normal[1],t[2]*normal[0]-t[0]*normal[2],t[0]*normal[1]-t[1]*normal[0]]
    for(let i=0;i<=n;i++){const e=TAU*i/n,x=cos(e),y=sin(e);api.v([0,1,2].map(k=>p[j][k]+s[k]*x*wide+normal[k]*y*deep),(v=>{const l=hypot(...v)||1;return v.map(c=>c/l)})([0,1,2].map(k=>s[k]*x/wide+normal[k]*y/deep)),[len,e*wide],m)}
   }
   for(let j=0;j<w-1;j++)for(let i=0;i<n;i++){const q=first+j*(n+1)+i;ix.push(q,q+1,q+n+2,q,q+n+2,q+n+1)}
   for(const j of [0,w-1]){const o=p[j],a=p[j?w-2:1],d=[0,1,2].map(k=>o[k]-a[k]),l=hypot(...d)||1,t=d.map(x=>x/l),c=api.v([0,1,2].map(k=>o[k]+t[k]*wide*.55),t,[0,0],m),q=first+j*(n+1);for(let i=0;i<n;i++)ix.push(c,q+i,q+i+1)}
  },
  // 回転体。profile は [半径,高さ]。axis に2 を渡すと z 軸まわりに回す。
  lathe(o,profile,m,n=16,{rx=1,rz=1,from=0,to=TAU,axis=1}={}){
   const first=pos.length/3,w=profile.length;let len=0
   for(let j=0;j<w;j++){
    const [r,y]=profile[j],a=profile[max(0,j-1)],b=profile[min(w-1,j+1)];if(j)len+=hypot(r-a[0],y-a[1])
    let x=b[1]-a[1],z=a[0]-b[0];const l=hypot(x,z)||1;x/=l;z/=l
    for(let i=0;i<=n;i++){const e=from+(to-from)*i/n,p=cos(e),q=sin(e),t=axis===1?[e*max(.05,profile[0][0],r),len]:[y,e*max(.05,r)]
     if(axis===1)api.v([o[0]+p*r*rx,o[1]+y,o[2]+q*r*rz],[x*p,z,x*q],t,m)
     else api.v([o[0]+y,o[1]+p*r,o[2]+q*r],[z,x*p,x*q],t,m)}
   }
   for(let j=0;j<w-1;j++)for(let i=0;i<n;i++){const a=first+j*(n+1)+i;ix.push(a,a+n+1,a+n+2,a,a+n+2,a+1)}
  },
  // 平たい板。outline は [a,q] の輪郭。cell を渡すと内側も灯りの刻みで割る。
  slab(outline,y0,y1,m,edge=m,cell=0){
   const q=outline.map(([a,b])=>new T.Vector2(a,b)),n=outline.length
   const put=(y,up)=>{
    if(cell){grid(outline,cell,(p)=>api.v([p[0],y,p[1]],[0,up,0],[p[0],p[1]],m));return}
    const f=T.ShapeUtils.triangulateShape(q,[]),i=outline.map(p=>api.v([p[0],y,p[1]],[0,up,0],[p[0],p[1]],m));for(const t of f)ix.push(i[t[0]],i[t[1]],i[t[2]])}
   put(y1,1);if(y0===null)return;if(y0>.05)put(y0,-1)
   let s=0;const dir=T.ShapeUtils.area(q)>0?1:-1
   for(let i=0;i<n;i++){const a=outline[i],b=outline[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])||1,g=[dir*(b[1]-a[1])/l,0,-dir*(b[0]-a[0])/l]
    api.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],g,[[s,y0],[s+l,y0],[s+l,y1],[s,y1]],edge);s+=l}
  },
  // 天井。下を向く面だけ。
  roof(outline,y,m,cell){grid(outline,cell,p=>api.v([p[0],y,p[1]],[0,-1,0],[p[0],p[1]],m))},
  // 起伏のある地面。h(a,q) が高さ。向きは高さの傾きから求める。
  hill(outline,cell,h,m){grid(outline,cell,p=>{const e=.03,x=(h(p[0]-e,p[1])-h(p[0]+e,p[1]))/(2*e),z=(h(p[0],p[1]-e)-h(p[0],p[1]+e))/(2*e),l=hypot(x,1,z);return api.v([p[0],h(...p),p[1]],[x/l,1/l,z/l],[p[0],p[1]],m)})},
  // 輪郭の内側へ幅を取った縁。
  band(outline,wide,y0,y1,m){
   const p=grow(outline,-wide),n=outline.length;let s=0
   for(let i=0;i<n;i++){const a=outline[i],b=outline[(i+1)%n],c=p[(i+1)%n],d=p[i],l=hypot(b[0]-a[0],b[1]-a[1])||1,g=[(b[1]-a[1])/l,-(b[0]-a[0])/l],f=(a[0]+g[0]*.01-d[0])**2+(a[1]+g[1]*.01-d[1])**2>(a[0]-d[0])**2+(a[1]-d[1])**2?1:-1
    api.quad([[a[0],y1,a[1]],[b[0],y1,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],[0,1,0],[[s,0],[s+l,0],[s+l,wide],[s,wide]],m)
    api.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[g[0]*f,0,g[1]*f],[[s,y0],[s+l,y0],[s+l,y1],[s,y1]],m)
    api.quad([[d[0],y0,d[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],[-g[0]*f,0,-g[1]*f],[[s,y0],[s+l,y0],[s+l,y1],[s,y1]],m);s+=l}
  },
  // 印刷面。e は印刷表の1区画、o は左上、a は右向き、b は下向き。
  print(e,o,a,b,n,m,cell=9){
   if(!e)throw Error('印刷面がありません')
   const i1=max(1,ceil(hypot(...a)/cell)),j1=max(1,ceil(hypot(...b)/cell)),first=pos.length/3
   for(let j=0;j<=j1;j++)for(let i=0;i<=i1;i++){const s=i/i1,t=j/j1;api.v([0,1,2].map(k=>o[k]+a[k]*s+b[k]*t),n,[e.x+e.w*s,e.y+e.h*t],m)}
   for(let j=0;j<j1;j++)for(let i=0;i<i1;i++){const q=first+j*(i1+1)+i;ix.push(q,q+1,q+i1+2,q,q+i1+2,q+i1+1)}
  },
  // outdoor は会場共通の材質で描く屋外の部材。灯りの属性を持たず、色は共通材質の約束(sRGB値)に合わせる。
  geometry(outdoor=false){
   const g=new T.BufferGeometry(),F=(a,n)=>new T.BufferAttribute(new Float32Array(a),n)
   if(outdoor){const q=new T.Color();for(let i=0;i<col.length;i+=3){q.setRGB(col[i],col[i+1],col[i+2]).convertLinearToSRGB();q.toArray(col,i)}}
   g.setAttribute('position',F(pos,3));g.setAttribute('normal',F(nor,3));g.setAttribute('uv',F(uv,2));g.setAttribute('color',F(col,3))
   const index=()=>g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(ix):new Uint16Array(ix),1))
   if(outdoor){index();g.computeBoundingSphere();return g}
   g.setAttribute('finish',F(fin,2))
   const l=new Uint16Array(lit.length);for(let i=0;i<l.length;i++)l[i]=round(65535*max(0,min(1,lit[i]*.5)))
   g.setAttribute('lamp',new T.BufferAttribute(l,4,true));index();g.computeBoundingSphere()
   return g
  }
 }
 // 輪郭を格子で切り、縁は輪郭どおりの多角形のまま三角に割る。
 function grid(outline,cell,put){
  const as=outline.map(p=>p[0]),qs=outline.map(p=>p[1]),a0=Math.floor(min(...as)/cell),a1=ceil(max(...as)/cell),q0=Math.floor(min(...qs)/cell),q1=ceil(max(...qs)/cell),memo=new Map()
  const at=p=>{const k=round(p[0]*2000)+','+round(p[1]*2000);if(!memo.has(k))memo.set(k,put(p));return memo.get(k)}
  // 凹みのある輪郭でも崩れないよう、先に三角へ割ってから格子で切る。
  const tri=T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[])
  for(const t of tri){
   const base=t.map(i=>outline[i])
   const b0=Math.max(a0,Math.floor(min(...base.map(p=>p[0]))/cell)),b1=min(a1,ceil(max(...base.map(p=>p[0]))/cell)),c0=Math.max(q0,Math.floor(min(...base.map(p=>p[1]))/cell)),c1=min(q1,ceil(max(...base.map(p=>p[1]))/cell))
   for(let i=b0;i<b1;i++)for(let j=c0;j<c1;j++){
    let p=base
    for(const [k,at0,s] of [[0,i*cell,1],[0,(i+1)*cell,-1],[1,j*cell,1],[1,(j+1)*cell,-1]]){
     const out=[]
     for(let e=0;e<p.length;e++){const u=p[e],v=p[(e+1)%p.length],m=(u[k]-at0)*s,n=(v[k]-at0)*s;if(m>=0)out.push(u);if(m>=0!==n>=0)out.push([u[0]+(v[0]-u[0])*m/(m-n),u[1]+(v[1]-u[1])*m/(m-n)])}
     p=out;if(p.length<3)break
    }
    if(p.length<3)continue
    const id=p.map(at);for(let e=2;e<id.length;e++)if(id[0]!==id[e-1]&&id[e-1]!==id[e]&&id[0]!==id[e])ix.push(id[0],id[e-1],id[e])
   }
  }
 }
 return api
}
// 角の丸い輪郭。点列を通る閉じた曲線。
export function blob(points,n=4){
 const out=[],w=points.length
 for(let i=0;i<w;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>points[(i+k+w)%w])
  for(let j=0;j<n;j++){const t=j/n,q=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);out.push([q(0),q(1)])}}
 return out
}
// 開いた曲線。
export function curve(points,n=3){
 const out=[],w=points.length
 for(let i=0;i<w-1;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>points[min(w-1,max(0,i+k))])
  for(let j=0;j<n;j++){const t=j/n;out.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}}
 out.push(points[w-1]);return out
}
// 輪郭を外へ広げる（正が外）。
export function grow(points,by){
 const n=points.length;let s=0;for(let i=0;i<n;i++){const [a,b]=points[i],[c,d]=points[(i+1)%n];s+=a*d-c*b}
 const f=s>0?1:-1
 return points.map(([a,b],i)=>{
  const [x,y]=points[(i-1+n)%n],[u,v]=points[(i+1)%n]
  let p=[(b-y)*f,-(a-x)*f],q=[(v-b)*f,-(u-a)*f];const l=hypot(...p)||1,m=hypot(...q)||1;p=[p[0]/l,p[1]/l];q=[q[0]/m,q[1]/m]
  let e=[p[0]+q[0],p[1]+q[1]];const k=hypot(...e)||1;e=[e[0]/k,e[1]/k];const g=by/max(.45,e[0]*p[0]+e[1]*p[1]);return [a+e[0]*g,b+e[1]*g]
 })
}
export const circle=(a,q,r,n=20)=>Array.from({length:n},(_,i)=>[a+r*cos(TAU*i/n),q+r*sin(TAU*i/n)])
