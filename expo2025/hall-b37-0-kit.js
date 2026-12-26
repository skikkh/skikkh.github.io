// EARTH TABLE の形状と材質。灯りは組立時に頂点へ焼き、木目・床・土壁などは計算で描く（画像の追加取得なし）。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {GLASS} from './hall-b37-0-plan.js'
export const K={plain:0,wood:1,plank:2,terrazzo:3,carpet:4,glow:5,steel:6,foil:7,tile:8,woven:9,brush:10,outside:11,gloss:12,hide:13,slab:14,wave:15}
const {sin,cos,hypot,abs,min,max,PI,round,ceil}=Math,TAU=2*PI
const inks=new Map()
export const ink=c=>{if(!inks.has(c))inks.set(c,new T.Color(c).toArray());return inks.get(c)}
export const M=(c,k=0,p=0)=>({c:Array.isArray(c)?c:ink(c),k,p})
export function random(seed){return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}

const noise=`
 float hB(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float nB(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hB(i),hB(i+vec2(1.,0.)),f.x),mix(hB(i+vec2(0.,1.)),hB(i+1.),f.x),f.y);}
 float mB(vec2 p){return .6*nB(p)+.4*nB(p*2.07+5.3);}
`
const vertex='attribute vec2 finish;\nattribute vec4 lamp;\nvarying vec2 kindOf;\nvarying vec4 lit;\n'+vert.replace('U=uv;','U=uv;kindOf=finish;lit=lamp;')
// 昼の外光と、夜の露出に合わせた店内灯。
const lights=`
   float dayB=(1.-night)*(1.-after);
   vec3 outB=mix(vec3(.02,.025,.04),mix(vec3(.86,.93,1.),vec3(.95,.66,.44),dusk),dayB);
   vec3 L=lit.rgb*2.*mix(.8,1.,dayB)+lit.a*2.*outB;`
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
    float g=mB(vec2(U.x*2.1+kindOf.y*31.,U.y*58.+kindOf.y*7.)),w=mB(vec2(U.x*.9+kindOf.y*5.,U.y*8.));
    c*=.90+.24*(g-.5)*(1.-smoothstep(.006,.03,px))+.26*(w-.5)+.10*hB(vec2(kindOf.y,3.));
    c=c*L+rim*.10*L;
   }else if(k==2){
    float row=floor(U.y/.15),shift=hB(vec2(row,3.))*1.8,cell=floor((U.x+shift)/1.8),tone=hB(vec2(cell,row));
    float g=mB(vec2(U.x*1.7+tone*31.,U.y*46.));
    c*=.82+.24*tone+.2*(g-.5)*(1.-smoothstep(.006,.03,px));
    float a=min(abs(fract(U.y/.15+.5)-.5)*.15,abs(fract((U.x+shift)/1.8+.5)-.5)*1.8);
    c*=1.-.34*(1.-smoothstep(.0008,.0022+px,a))/(1.+px*170.);
    c=c*L+(rim*.42+.05)*L*vec3(1.,.82,.58);
   }else if(k==3){
    // 灰色の地に黒と白の小石。離れると平均の濃さへ寄せる。
    vec2 q=U*31.,i=floor(q),f=fract(q);float best=9.,id=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec2 g=vec2(float(x),float(y)),o=vec2(hB(i+g),hB(i+g+17.3));float e=length((g+o-f)*vec2(1.,.8+.5*o.x));
     if(e<best){best=e;id=hB(i+g+7.7);}
    }
    float chip=1.-smoothstep(.30,.40,best);
    vec3 stone=id>.62?vec3(.19,.19,.20):id>.36?vec3(1.18):vec3(.80);
    c*=mix(vec3(.90),mix(vec3(1.),stone,chip),1.-smoothstep(.008,.03,px));
    c=c*L+rim*.10*L;
   }else if(k==4){
    c*=.86+.28*mix(.5,nB(U*160.),1.-smoothstep(.003,.012,px))+.10*(nB(U*3.)-.5);
    c=c*L;
   }else if(k==5)c*=kindOf.y*mix(.86,1.,dayB);
   else if(k==6)c=c*(.52+.55*smoothstep(-.6,.8,r.y)+.45*pow(clamp(r.y,0.,1.),8.))*L+rim*.3*L;
   else if(k==7){
    // 皺の寄った銀色の保温材。
    float w=mB(U*vec2(13.,17.)),e=mB(U*vec2(41.,37.)+w*3.),s=.5+.5*sin(r.y*5.+r.x*3.+w*9.+e*4.);
    c=c*(.22+.95*s*s)*(L*.8+.10)+vec3(1.,.86,.62)*pow(s,14.)*.35*(L+.1);
   }else if(k==8){
    vec2 q=U/kindOf.y,t=abs(fract(q)-.5);float gap=smoothstep(.43-px*2./kindOf.y,.47+px*2./kindOf.y,max(t.x,t.y));
    float bevel=smoothstep(.30,.43,max(t.x,t.y));
    c*=mix(1.+.05*(hB(floor(q))-.5)-.09*bevel,.66,gap*(1.-smoothstep(.3,1.2,px/kindOf.y)));
    c=c*L+rim*.22*L+.04*L;
   }else if(k==9){
    vec2 q=U/.0075;float over=mod(floor(q.x)+floor(q.y),2.);vec2 f=abs(fract(q)-.5);
    float w=mix(.78+.30*over,.92,smoothstep(.25,1.,px/.0075))*(1.-.35*smoothstep(.36,.5,max(f.x,f.y))*(1.-smoothstep(.2,.8,px/.0075)));
    c*=w*(.92+.16*nB(U*vec2(90.,7.)));c=c*L;
   }else if(k==10){
    // 細枝を立て込んだ垣。枝ごとの明暗と隙間の影。
    float a=nB(vec2(U.x*150.+3.*nB(U*vec2(9.,13.)),U.y*6.)),b=nB(vec2(U.x*63.+7.,U.y*11.));
    float s=mix(.30,.22+1.05*a*a+.35*b,1.-smoothstep(.004,.02,px)*.7);
    c=c*s*(L*.95+.02)+vec3(.9,.62,.28)*pow(a*b,5.)*L*.9;
   }else if(k==11){
    // 鏡に映る硝子の外。庇の下の日陰と、奥の緑。
    vec3 far=mix(vec3(.33,.37,.31),vec3(.62,.68,.70),smoothstep(1.1,2.6,U.y))*(.8+.4*nB(U*vec2(2.3,3.1)));
    c=far*outB*.8+vec3(.012,.012,.014);
   }else if(k==12)c=c*L*(.95+.05*n.y)+rim*.35*L+pow(clamp(dot(r,normalize(vec3(.2,1.,.1))),0.,1.),50.)*.22*L;
   else if(k==13)c=c*(.95+.10*nB(U*110.))*L+rim*.14*L;
   else if(k==14){c*=.93+.10*nB(U*1.7)+.05*nB(U*9.);c=c*L+(rim*.26+.02)*L;}
   else if(k==15){
    // 青紫から桃色、橙へ移る内照の壁。図柄は写さず、色の場だけを置く。
    vec3 g=mix(vec3(.12,.07,.62),vec3(.62,.04,.50),smoothstep(.1,1.5,U.y));
    g=mix(g,vec3(.95,.07,.30),smoothstep(1.1,2.5,U.y+.35*U.x));
    g=mix(g,vec3(1.,.27,.12),smoothstep(2.1,3.1,U.x)*smoothstep(.9,1.9,U.y));
    c=g*kindOf.y*mix(.8,1.,dayB);
   }else{c*=.985+.03*nB(U*21.);c*=L;}`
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
// 壁一面の鏡。鏡の向こうに置いた同じ部屋を、鏡面のすぐ裏の薄い層へ視線に沿って畳み込む。
// 画面上の位置は変わらず、隣の区画の物とは重ならない。鏡の枠の外は捨てる。
export function mirrorMaterial(light,{plane,normal,gap,y,span,reach}){
 const f=v=>{const s=String(+v.toFixed(5));return /[.e]/.test(s)?s:s+'.'}
 const N=`vec3(${normal.map(f)})`
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,
  vertexShader:vertex.replace('gl_Position=projectionMatrix*viewMatrix*world;',`
  float h=dot(${N},cameraPosition)-(${f(plane)}),w=h-(dot(${N},P)-(${f(plane)}));
  vec4 fold=vec4((P-cameraPosition)*(h+${f(gap)})+cameraPosition*(w+${f(gap)}),w+${f(gap)});
  gl_Position=projectionMatrix*viewMatrix*fold;`),
  fragmentShader:varying+air+noise+`
  uniform float captureFloor;
  varying vec2 kindOf;
  varying vec4 lit;
  void main(){
   vec3 axis=${N};
   float h=dot(axis,cameraPosition)-(${f(plane)}),w=h-(dot(axis,P)-(${f(plane)}));
   vec3 hit=cameraPosition+(P-cameraPosition)*(h/max(.001,w));
   float along=dot(hit.xz,vec2(${span.axis.map(f)}));
   ${body}
   if(h<.02||w<h||hit.y<${f(y[0])}||hit.y>${f(y[1])}||along<${f(span.from)}||along>${f(span.to)})discard;
   float away=smoothstep(${f(reach*.6)},${f(reach)},length(cameraPosition-hit));
   vec3 calm=vec3(.10,.072,.042)*mix(.8,1.,dayB);
   c=mix(c*vec3(.90,.91,.90),calm,away);
   gl_FragColor=vec4(haze(c,hit),1.);
  }`})
}
// 透ける面。1 正面と側面の硝子(遠くでは中を描かないので不透明へ寄せる)、2 透明樹脂、3 厨房と作業台の仕切り、4 飲み物の容器。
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
    // 外側では庇の下の暗がりと明るい前庭が映り、内側では映り込みをほとんど持たない。
    float inner=step(back,0.);
    vec3 env=mix(vec3(.17,.18,.17)*outB,atmosphere(r)*.55,smoothstep(-.02,.30,r.y));
    float far=smoothstep(${(reach*.55).toFixed(1)},${(reach*.94).toFixed(1)},length(ray));
    vec3 inside=col*mix(.62,.30,dayB);
    float a=mix(.10+.52*edge,.035+.25*edge,inner);
    vec3 pane=mix(env,L*.2,inner);
    c=vec4(mix(pane,inside+env*(.20+.6*edge),far),mix(a,1.,far));
   }else if(k==2){
    float line=pow(.5+.5*sin(5.*r.x+9.*r.y+2.*r.z),16.);
    c=vec4(col*L*(.7+.5*line)+line*.25*L,clamp(kindOf.y+.5*edge+.30*line,0.,1.));
   }else if(k==3)c=vec4(col*L*.5+vec3(.30,.28,.25)*edge,kindOf.y+.35*edge);
   else c=vec4(col*L,clamp(kindOf.y+.4*edge,0.,1.));
   gl_FragColor=vec4(haze(c.rgb,P),c.a);
  }`})
 m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
 return m
}
// 印刷面。0 灯りを受ける絵、1 内照の絵、2 灯りを受ける切文字、3 光る切文字。切文字は画像の明るさを抜き型に使う。
export function printMaterial(light){
 const m=new T.ShaderMaterial({uniforms:{...light.uniforms,b37Print:{value:null}},vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:varying+air+`
  uniform float captureFloor;
  uniform sampler2D b37Print;
  varying vec2 kindOf;
  varying vec4 lit;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 t=texture2D(b37Print,U).rgb;
   int k=int(kindOf.x+.5);
   ${lights}
   vec3 c=k<2?pow(t,vec3(2.2))*col:col;
   float a=k<2?1.:smoothstep(.22,.70,t.g);
   if(a<.02)discard;
   c*=k==1||k==3?vec3(kindOf.y*mix(.82,1.,dayB)):L;
   gl_FragColor=vec4(haze(c,P),a);
  }`})
 m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
 return m
}

// 店の灯り。[s,y,v,r,g,b,届く距離,下向きの絞り]。ambient は面の向きに依らない分、window は硝子からの外光。
export function lighting({ambient,lamps=[],window:sun=[]}){
 const list=lamps.map(([x,y,z,r,g,b,reach=2,down])=>({x,y,z,r,g,b,q:reach*reach,down}))
 return (x,y,z,a,b,c)=>{
  const o=[ambient[0]*(.94+.06*b),ambient[1]*(.94+.06*b),ambient[2]*(.94+.06*b),0]
  for(const l of list){
   const u=l.x-x,v=l.y-y,w=l.z-z,d=u*u+v*v+w*w+.0004,s=Math.sqrt(d)
   if(d>l.q*30)continue
   let k=max(0,(u*a+v*b+w*c)/s)*.9+.1
   if(l.down){const e=v/s;k*=max(0,min(1,(e-l.down)/.2))}
   k/=1+d/l.q
   o[0]+=l.r*k;o[1]+=l.g*k;o[2]+=l.b*k
  }
  for(const [px,py,pz,reach,gain] of sun){
   const u=px-x,v=py-y,w=pz-z,d=u*u+v*v+w*w+.0004
   o[3]+=gain*(max(0,(u*a+v*b+w*c)/Math.sqrt(d))*.75+.25)/(1+d/(reach*reach))
  }
  return o
 }
}

// 店内座標 [s,y,v] で面を積む。c は扉の中心の u。
export function builder(mobile,c=0,lamp=()=>[.5,.5,.5,0]){
 const pos=[],nor=[],uv=[],fin=[],col=[],lit=[],ix=[]
 const api={
  mobile,lamp,get count(){return ix.length/3},
  // 次に積む物の店と灯り。
  place(center,light){c=center;if(light)api.lamp=light;return api},
  v(p,n,t,m){
   pos.push(c+p[0],p[1],GLASS-p[2]);nor.push(n[0],n[1],-n[2]);uv.push(t[0],t[1]);fin.push(m.k,m.p||0);col.push(m.c[0],m.c[1],m.c[2])
   const l=m.l||api.lamp(p[0],p[1],p[2],n[0],n[1],n[2]);lit.push(l[0],l[1],l[2],l[3]||0)
   return pos.length/3-1
  },
  tri(a,b,d){ix.push(a,b,d)},
  quad(p,n,t,m){const i=p.map((q,j)=>api.v(q,Array.isArray(n[0])?n[j]:n,t[j],m));ix.push(i[0],i[1],i[2],i[0],i[2],i[3])},
  // 原点 o から a・b の向きへ広がる面。cell ごとに分けて灯りの濃淡を受ける。
  sheet(o,a,b,n,m,{cell=.6,ua,ub}={}){
   const la=hypot(...a),lb=hypot(...b),na=max(1,ceil(la/cell)),nb=max(1,ceil(lb/cell)),first=pos.length/3
   for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){
    const s=i/na,t=j/nb;api.v([0,1,2].map(k=>o[k]+a[k]*s+b[k]*t),n,[(ua??0)+la*s,(ub??0)+lb*t],m)
   }
   for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const q=first+j*(na+1)+i;ix.push(q,q+1,q+na+2,q,q+na+2,q+na+1)}
  },
  // 水平面・左右の壁・正対する壁。
  flat(s0,s1,v0,v1,y,up,m,o){api.sheet([s0,y,v0],[0,0,v1-v0],[s1-s0,0,0],[0,up,0],m,{ua:v0,ub:s0,...o})},
  side(s,y0,y1,v0,v1,face,m,o){api.sheet([s,y0,v0],[0,0,v1-v0],[0,y1-y0,0],[face,0,0],m,{ua:v0,ub:y0,...o})},
  face(v,s0,s1,y0,y1,toward,m,o){api.sheet([s0,y0,v],[s1-s0,0,0],[0,y1-y0,0],[0,0,toward],m,{ua:s0,ub:y0,...o})},
  // 軸に沿う箱。grain は木目の向き(0 s,1 y,2 v)。skip に書いた面は張らない。
  box(s0,s1,y0,y1,v0,v1,m,{grain,skip='',cell=1.2}={}){
   const L=[s1-s0,y1-y0,v1-v0],g=grain??L.indexOf(max(...L)),lo=[s0,y0,v0],hi=[s1,y1,v1]
   for(let k=0;k<3;k++)for(const e of [0,1]){
    if(skip.includes('sSyYvV'[k*2+e]))continue
    const A=k===g?(g+1)%3:g,B=3-k-A,o=[...lo];o[k]=e?hi[k]:lo[k]
    const a=[0,0,0],b=[0,0,0],n=[0,0,0];a[A]=L[A];b[B]=L[B];n[k]=e?1:-1
    api.sheet(o,a,b,n,m,{cell,ua:lo[A],ub:lo[B]})
   }
  },
  // 向きを持つ箱。yaw は上から見た回転、pitch は s 軸、roll は v 軸まわり。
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
   const w=[s[1]*q[2]-s[2]*q[1],s[2]*q[0]-s[0]*q[2],s[0]*q[1]-s[1]*q[0]],first=pos.length/3,rows=m.k===K.wood&&l>1.2?ceil(l/.7):1
   for(let i=0;i<=n;i++){const e=TAU*i/n,u=[0,1,2].map(k=>cos(e)*s[k]+sin(e)*w[k])
    for(let j=0;j<=rows;j++){const t=j/rows,R=r+(r2-r)*t;api.v([0,1,2].map(k=>a[k]+d[k]*t+R*u[k]),u,[l*t,e*r],m)}}
   for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const k=first+i*(rows+1)+j;ix.push(k,k+1,k+rows+2,k,k+rows+2,k+rows+1)}
  },
  path(p,r,m,n=5){for(let i=1;i<p.length;i++)api.tube(p[i-1],p[i],Array.isArray(r)?r[i-1]:r,m,n,Array.isArray(r)?r[i]:r)},
  // 回転体。profile は [半径,高さ]。rs・rv で楕円にする。
  lathe(o,profile,m,n=16,{rs=1,rv=1,from=0,to=TAU}={}){
   const first=pos.length/3,w=profile.length;let len=0
   for(let j=0;j<w;j++){
    const [r,y]=profile[j],a=profile[max(0,j-1)],b=profile[min(w-1,j+1)];if(j)len+=hypot(r-a[0],y-a[1])
    let x=b[1]-a[1],z=a[0]-b[0];const l=hypot(x,z)||1;x/=l;z/=l
    for(let i=0;i<=n;i++){const e=from+(to-from)*i/n,p=cos(e),q=sin(e);api.v([o[0]+p*r*rs,o[1]+y,o[2]+q*r*rv],[x*p,z,x*q],[e*max(.05,profile[0][0],r),len],m)}
   }
   for(let j=0;j<w-1;j++)for(let i=0;i<n;i++){const a=first+j*(n+1)+i;ix.push(a,a+n+1,a+n+2,a,a+n+2,a+1)}
  },
  ball(o,r,m,n=8,sy=1){const rows=max(3,round(n*.6)),p=[];for(let j=0;j<=rows;j++)p.push([r*sin(PI*j/rows),-r*sy*cos(PI*j/rows)]);api.lathe(o,p,m,n)},
  // 平たい板。outline は [s,v] の輪郭。
  slab(outline,y0,y1,m,edge=m){
   const q=outline.map(([a,b])=>new T.Vector2(a,b)),f=T.ShapeUtils.triangulateShape(q,[]),n=outline.length
   for(const [y,up] of y0===null?[[y1,1]]:[[y1,1],[y0,-1]]){const i=outline.map(p=>api.v([p[0],y,p[1]],[0,up,0],[p[0],p[1]],m));for(const t of f)ix.push(i[t[0]],i[t[1]],i[t[2]])}
   if(y0===null)return
   let s=0;const dir=T.ShapeUtils.area(q)>0?1:-1
   for(let i=0;i<n;i++){const a=outline[i],b=outline[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])||1,g=[dir*(b[1]-a[1])/l,0,-dir*(b[0]-a[0])/l]
    api.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],g,[[s,y0],[s+l,y0],[s+l,y1],[s,y1]],edge);s+=l}
  },
  // 正面を向く板。輪郭と穴は [s,y]、v0 から v1 までの厚み。
  plate(outline,holes,v0,v1,m,edge=m){
   const all=[outline,...holes],f=T.ShapeUtils.triangulateShape(outline.map(q=>new T.Vector2(...q)),holes.map(h=>h.map(q=>new T.Vector2(...q)))),flat=all.flat()
   for(const [v,n] of [[v0,-1],[v1,1]]){const i=flat.map(([a,y])=>api.v([a,y,v],[0,0,n],[a,y],m));for(const t of f)ix.push(i[t[0]],i[t[1]],i[t[2]])}
   for(const [j,o] of all.entries()){const dir=(T.ShapeUtils.area(o.map(q=>new T.Vector2(...q)))>0?1:-1)*(j?-1:1)
    for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],l=hypot(b[0]-a[0],b[1]-a[1])||1
     api.quad([[a[0],a[1],v0],[b[0],b[1],v0],[b[0],b[1],v1],[a[0],a[1],v1]],[dir*(b[1]-a[1])/l,-dir*(b[0]-a[0])/l,0],[[0,v0],[l,v0],[l,v1],[0,v1]],edge)}}
  },
  // 横の壁に貼る薄い板。輪郭は [v,y]。s0 は壁側、s1 は表。m に関数を渡すと位置ごとに色を変える。
  decal(outline,s0,s1,m,edge){
   const face=Math.sign(s1-s0),q=outline.map(e=>new T.Vector2(...e)),of=typeof m==='function'?m:()=>m,i=outline.map(([v,y])=>api.v([s1,y,v],[face,0,0],[v,y],of(v,y)))
   for(const t of T.ShapeUtils.triangulateShape(q,[]))ix.push(i[t[0]],i[t[1]],i[t[2]])
   if(!edge)return
   const dir=T.ShapeUtils.area(q)>0?1:-1
   for(let j=0;j<outline.length;j++){const a=outline[j],b=outline[(j+1)%outline.length],l=hypot(b[0]-a[0],b[1]-a[1])||1
    api.quad([[s0,a[1],a[0]],[s0,b[1],b[0]],[s1,b[1],b[0]],[s1,a[1],a[0]]],[0,-dir*(b[0]-a[0])/l,dir*(b[1]-a[1])/l],[[0,0],[l,0],[l,.03],[0,.03]],edge)}
  },
  // 店内座標の折れ線の断面を奥行き方向へ通す。profile は [s,y]、toward は表の向きの基準点。
  sweep(profile,v0,v1,m,toward,cell=.6){
   const n=max(1,ceil((v1-v0)/cell)),first=pos.length/3,w=profile.length;let len=0
   for(let j=0;j<w;j++){
    const a=profile[max(0,j-1)],b=profile[min(w-1,j+1)],p=profile[j];if(j)len+=hypot(p[0]-profile[j-1][0],p[1]-profile[j-1][1])
    let x=b[1]-a[1],y=a[0]-b[0];const l=hypot(x,y)||1;x/=l;y/=l;if(x*(toward[0]-p[0])+y*(toward[1]-p[1])<0){x=-x;y=-y}
    for(let i=0;i<=n;i++){const v=v0+(v1-v0)*i/n;api.v([p[0],p[1],v],[x,y,0],[v,len],m)}
   }
   for(let j=0;j<w-1;j++)for(let i=0;i<n;i++){const q=first+j*(n+1)+i;ix.push(q,q+1,q+n+2,q,q+n+2,q+n+1)}
  },
  // 印刷面。e は印刷表の1区画、o は左上、a は右向き、b は下向き。
  print(e,o,a,b,n,m){
   if(!e)throw Error('印刷面がありません')
   const p=[[0,0],[1,0],[1,1],[0,1]];api.quad(p.map(([i,j])=>[0,1,2].map(k=>o[k]+a[k]*i+b[k]*j)),n,p.map(([i,j])=>[e.x+e.w*i,e.y+e.h*j]),m)
  },
  // outdoor は会場共通の材質で描く屋外の部材。灯りの属性を持たず、色は共通材質の約束(sRGB値)に合わせる。
  geometry(outdoor=false){
   const g=new T.BufferGeometry(),F=(a,n)=>new T.BufferAttribute(new Float32Array(a),n)
   if(outdoor){const q=new T.Color();for(let i=0;i<col.length;i+=3){q.setRGB(col[i],col[i+1],col[i+2]).convertLinearToSRGB();q.toArray(col,i)}}
   g.setAttribute('position',F(pos,3));g.setAttribute('normal',F(nor,3));g.setAttribute('uv',F(uv,2));g.setAttribute('color',F(col,3))
   if(outdoor){g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(ix):new Uint16Array(ix),1));g.computeBoundingSphere();return g}
   g.setAttribute('finish',F(fin,2))
   const l=new Uint16Array(lit.length);for(let i=0;i<l.length;i++)l[i]=round(65535*max(0,min(1,lit[i]*.5)))
   g.setAttribute('lamp',new T.BufferAttribute(l,4,true))
   g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(ix):new Uint16Array(ix),1));g.computeBoundingSphere()
   return g
  }
 }
 return api
}
// 角の丸い板の輪郭。
export function blob(o,points,n=5){
 const out=[],w=points.length
 for(let i=0;i<w;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>points[(i+k+w)%w])
  for(let j=0;j<n;j++){const t=j/n,q=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);out.push([o[0]+q(0),o[1]+q(1)])}}
 return out
}
export const circle=(o,r,n=20,rv=r)=>Array.from({length:n},(_,i)=>[o[0]+r*cos(TAU*i/n),o[1]+rv*sin(TAU*i/n)])
export function rounded(s0,s1,v0,v1,r,n=4){
 const out=[];for(const [a,b,e] of [[s1-r,v1-r,0],[s0+r,v1-r,1],[s0+r,v0+r,2],[s1-r,v0+r,3]])for(let i=0;i<=n;i++){const t=PI/2*(e+i/n);out.push([a+r*cos(t),b+r*sin(t)])}
 return out
}
