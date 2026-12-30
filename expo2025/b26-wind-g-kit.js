// G棟2店の形状と材質。灯りは組立時に頂点へ焼き、木目・床・傘紙・波板などは計算で描く（画像の追加取得なし）。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export const K={plain:0,wood:1,rib:2,concrete:3,plank:4,glow:5,steel:6,foil:7,bamboo:8,butcher:9,deck:10,umbrella:11,gloss:12,hide:13,slat:14,field:15,cloth:16}
const {sin,cos,hypot,abs,min,max,PI,round,ceil}=Math,TAU=2*PI
const inks=new Map()
export const ink=c=>{if(!inks.has(c))inks.set(c,new T.Color(c).toArray());return inks.get(c)}
export const M=(c,k=0,p=0)=>({c:Array.isArray(c)?c:ink(c),k,p})
export function random(seed){return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}

const noise=`
 float hG(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float nG(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hG(i),hG(i+vec2(1.,0.)),f.x),mix(hG(i+vec2(0.,1.)),hG(i+1.),f.x),f.y);}
 float mG(vec2 p){return .6*nG(p)+.4*nG(p*2.07+5.3);}
`
const vertex='attribute vec2 finish;\nattribute vec4 lamp;\nvarying vec2 kindOf;\nvarying vec4 lit;\n'+vert.replace('U=uv;','U=uv;kindOf=finish;lit=lamp;')
// 昼の外光と、夜の露出に合わせた店内灯。
const lights=`
   float dayG=(1.-night)*(1.-after);
   vec3 outG=mix(vec3(.02,.025,.04),mix(vec3(.86,.93,1.),vec3(.95,.66,.44),dusk),dayG);
   vec3 L=lit.rgb*2.*mix(.8,1.,dayG)+lit.a*2.*outG;`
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
    // U.x が木目の向き。p は材ごとの違い。
    float g=mG(vec2(U.x*2.1+kindOf.y*31.,U.y*58.+kindOf.y*7.)),w=mG(vec2(U.x*.9+kindOf.y*5.,U.y*8.));
    c*=.90+.24*(g-.5)*(1.-smoothstep(.006,.03,px))+.24*(w-.5);
    c=c*L*(.94+.06*n.y)+rim*.10*L;
   }else if(k==2){
    // 仕切りと腰壁の細い縦うね。離れると平均の濃さへ寄せる。
    float t=abs(fract(U.x/.028)-.5)*2.,weave=nG(vec2(U.x*190.,U.y*120.));
    c*=mix(.90,.74+.30*smoothstep(.08,.75,t),1.-smoothstep(.006,.022,px))*(.95+.10*weave);
    c=c*L;
   }else if(k==3){
    // 磨いたコンクリート。大きなむらと淡い映り込み。
    c*=.90+.12*nG(U*.55)+.07*nG(U*3.1)+.05*(nG(U*37.)-.5)*(1.-smoothstep(.004,.02,px));
    c=c*L+(rim*.34+.03)*L;
   }else if(k==4){
    float row=floor(U.y/.12),shift=hG(vec2(row,3.))*1.2,cell=floor((U.x+shift)/1.2),tone=hG(vec2(cell,row));
    float g=mG(vec2(U.x*1.7+tone*31.,U.y*46.));
    c*=.84+.24*tone+.18*(g-.5)*(1.-smoothstep(.006,.03,px));
    float a=min(abs(fract(U.y/.12+.5)-.5)*.12,abs(fract((U.x+shift)/1.2+.5)-.5)*1.2);
    c*=1.-.32*(1.-smoothstep(.0008,.0022+px,a))/(1.+px*170.);
    c=c*L+(rim*.36+.03)*L*vec3(1.,.86,.68);
   }else if(k==5)c*=kindOf.y*mix(.86,1.,dayG);
   else if(k==6)c=c*(.52+.55*smoothstep(-.6,.8,r.y)+.45*pow(clamp(r.y,0.,1.),8.))*L+rim*.3*L;
   else if(k==7){
    // 皺の寄った銀色の保温材。
    float w=mG(U*vec2(13.,17.)),e=mG(U*vec2(41.,37.)+w*3.),s=.5+.5*sin(r.y*5.+r.x*3.+w*9.+e*4.);
    c=c*(.22+.95*s*s)*(L*.8+.10)+vec3(1.,.93,.80)*pow(s,14.)*.35*(L+.1);
   }else if(k==8){
    // 割竹を縦に並べた帯。節は少しずつずらす。
    float i=floor(U.x/.021),t=abs(fract(U.x/.021)-.5)*2.,tone=hG(vec2(i,2.)),knot=abs(fract(U.y/.33+tone*3.)-.5)*.33;
    float near=1.-smoothstep(.004,.018,px);
    c*=mix(.93,(1.-.55*smoothstep(.72,1.,t))*(.86+.24*tone)*(1.-.20*(1.-smoothstep(.002,.007,knot))),near);
    c=c*L+rim*.08*L;
   }else if(k==9){
    // 細い材を継いだ天板。
    float row=floor(U.y/.042),shift=hG(vec2(row,5.))*.5,cell=floor((U.x+shift)/.42),tone=hG(vec2(cell,row));
    float g=mG(vec2(U.x*3.+tone*31.,U.y*90.));
    c*=.74+.46*tone+.16*(g-.5)*(1.-smoothstep(.004,.02,px));
    c=c*L*(.94+.06*n.y)+rim*.22*L+.02*L;
   }else if(k==10){
    // 波板の折り返し。
    float t=abs(fract(U.x/.30)-.5)*2.;
    c*=mix(.80,.52+.55*smoothstep(.28,.40,t),1.-smoothstep(.05,.2,px));c=c*(L+.02);
   }else if(k==11){
    // 白い和傘。U.x は角度、U.y は中心からの割合。骨の間がわずかに膨らむ。
    float t=abs(fract(U.x*5.7296)-.5)*2.,near=1.-smoothstep(.02,.09,fw.x);
    c*=mix(.90,.80+.18*(1.-t*t),near)*(1.-.30*smoothstep(.955,1.,U.y))*(1.-.26*(1.-smoothstep(.10,.13,U.y)));
    c=c*(L+kindOf.y*mix(.86,1.,dayG)*vec3(1.,.90,.66)*(1.-.35*U.y));
   }else if(k==12)c=c*L*(.95+.05*n.y)+rim*.35*L+pow(clamp(dot(r,normalize(vec3(.2,1.,.1))),0.,1.),50.)*.22*L;
   else if(k==13)c=c*(.72+.34*max(0.,n.y)+.10*nG(U*70.))*L+(rim*.30+.14*pow(clamp(r.y,0.,1.),6.))*L;
   else if(k==14){
    // 注文台の細い縦桟。
    float i=floor(U.x/.045),t=abs(fract(U.x/.045)-.5)*2.,g=mG(vec2(U.y*2.3+hG(vec2(i,1.))*31.,U.x*60.));
    c*=mix(.80,(1.-.72*smoothstep(.62,.80,t)),1.-smoothstep(.010,.04,px))*(.88+.24*g);c=c*L;
   }else if(k==15){
    // 祭り絵の位置と大きさだけを示す面。絵柄は写さず、縦の濃淡だけを置く。
    float h=U.y/1.76;c=mix(c,vec3(.45,.17,.27),smoothstep(.80,1.,h)*.55);c=mix(c,vec3(.24,.22,.36),(1.-smoothstep(0.,.30,h))*.45);
    c*=.94+.12*nG(U*vec2(5.,3.));c=c*L;
   }else if(k==16)c=c*(.90+.14*nG(U*vec2(120.,130.))*(1.-smoothstep(.003,.012,px))+.05*sin(U.x*21.))*L;
   else{c*=.985+.03*nG(U*21.);c*=L;}`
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
// 透ける面。1 正面と側面の硝子(遠くでは中を描かないので不透明へ寄せる)、2 透明樹脂、3 什器の硝子。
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
    // 外側では庇の下の暗がりと明るい広場が映り、内側では映り込みをほとんど持たない。
    float inner=step(back,0.);
    vec3 env=mix(vec3(.15,.16,.17)*outG,atmosphere(r)*.55,smoothstep(-.02,.30,r.y));
    float far=smoothstep(${(reach*.55).toFixed(1)},${(reach*.94).toFixed(1)},length(ray));
    vec3 inside=col*mix(.62,.30,dayG);
    float a=mix(.10+.52*edge,.035+.25*edge,inner);
    vec3 pane=mix(env,L*.2,inner);
    c=vec4(mix(pane,inside+env*(.20+.6*edge),far),mix(a,1.,far));
   }else if(k==2){
    float line=pow(.5+.5*sin(5.*r.x+9.*r.y+2.*r.z),16.);
    c=vec4(col*L*(.7+.5*line)+line*.25*L,clamp(kindOf.y+.5*edge+.30*line,0.,1.));
   }else c=vec4(col*L*.5+vec3(.30,.30,.29)*edge,kindOf.y+.35*edge);
   gl_FragColor=vec4(haze(c.rgb,P),c.a);
  }`})
 m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
 return m
}
// 印刷面。0 灯りを受ける絵、1 内照の絵、2 灯りを受ける切文字、3 光る切文字。切文字は画像の明るさを抜き型に使う。
export function printMaterial(light){
 const m=new T.ShaderMaterial({uniforms:{...light.uniforms,windPrint:{value:null}},vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:varying+air+`
  uniform float captureFloor;
  uniform sampler2D windPrint;
  varying vec2 kindOf;
  varying vec4 lit;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 t=texture2D(windPrint,U).rgb;
   int k=int(kindOf.x+.5);
   ${lights}
   vec3 c=k<2?pow(t,vec3(2.2))*col:col;
   float a=k<2?1.:smoothstep(.22,.70,t.g);
   if(a<.02)discard;
   c*=k==1||k==3?vec3(kindOf.y*mix(.82,1.,dayG)):L;
   gl_FragColor=vec4(haze(c,P),a);
  }`})
 m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
 return m
}

// 店の灯り。lamps は [a,y,q,r,g,b,届く距離,下向きの絞り]、sun は硝子からの外光。
export function lighting({ambient,lamps=[],sun=[]}){
 const list=lamps.map(([x,y,z,r,g,b,reach=2,down])=>({x,y,z,r,g,b,q:reach*reach,down}))
 return (x,y,z,a,b,c)=>{
  const f=.94+.06*b,o=[ambient[0]*f,ambient[1]*f,ambient[2]*f,0]
  for(const l of list){
   const u=l.x-x,w=l.z-z,near=u*u+w*w;if(near>l.q*20)continue
   const v=l.y-y,d=near+v*v+.0004,s=Math.sqrt(d)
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

// 店内座標 [a,y,q] で面を積む。網の座標では奥行きを負にして右手系を保つ。
export function builder(mobile,lamp=()=>[.5,.5,.5,0]){
 const pos=[],nor=[],uv=[],fin=[],col=[],lit=[],ix=[]
 const api={
  mobile,lamp,get count(){return ix.length/3},
  v(p,n,t,m){
   pos.push(p[0],p[1],-p[2]);nor.push(n[0],n[1],-n[2]);uv.push(t[0],t[1]);fin.push(m.k,m.p||0);col.push(m.c[0],m.c[1],m.c[2])
   const l=m.l||api.lamp(p[0],p[1],p[2],n[0],n[1],n[2]);lit.push(l[0],l[1],l[2],l[3]||0)
   return pos.length/3-1
  },
  tri(a,b,d){ix.push(a,b,d)},
  quad(p,n,t,m){const i=p.map((q,j)=>api.v(q,Array.isArray(n[0])?n[j]:n,t[j],m));ix.push(i[0],i[1],i[2],i[0],i[2],i[3])},
  // 原点 o から a・b の向きへ広がる面。cell ごとに分けて灯りの濃淡を受ける。
  sheet(o,a,b,n,m,{cell=.6,ua,ub}={}){
   const la=hypot(...a),lb=hypot(...b),na=max(1,ceil(la/cell)),nb=max(1,ceil(lb/cell)),first=pos.length/3
   if(la<1e-6||lb<1e-6)return
   for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){
    const s=i/na,t=j/nb;api.v([0,1,2].map(k=>o[k]+a[k]*s+b[k]*t),n,[(ua??0)+la*s,(ub??0)+lb*t],m)
   }
   for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const q=first+j*(na+1)+i;ix.push(q,q+1,q+na+2,q,q+na+2,q+na+1)}
  },
  // 水平面・間口に直交する壁・正面に平行な壁。
  flat(a0,a1,q0,q1,y,up,m,o){api.sheet([a0,y,q0],[0,0,q1-q0],[a1-a0,0,0],[0,up,0],m,{ua:q0,ub:a0,...o})},
  side(a,y0,y1,q0,q1,face,m,o){api.sheet([a,y0,q0],[0,0,q1-q0],[0,y1-y0,0],[face,0,0],m,{ua:q0,ub:y0,...o})},
  face(q,a0,a1,y0,y1,toward,m,o){api.sheet([a0,y0,q],[a1-a0,0,0],[0,y1-y0,0],[0,0,toward],m,{ua:a0,ub:y0,...o})},
  // 軸に沿う箱。grain は木目の向き(0 a,1 y,2 q)。skip に書いた面は張らない。
  box(a0,a1,y0,y1,q0,q1,m,{grain,skip='',cell=1.2}={}){
   const D=[a1-a0,y1-y0,q1-q0],g=grain??D.indexOf(max(...D)),lo=[a0,y0,q0],hi=[a1,y1,q1]
   for(let k=0;k<3;k++)for(const e of [0,1]){
    if(skip.includes('aAyYqQ'[k*2+e]))continue
    const A=k===g?(g+1)%3:g,B=3-k-A,o=[...lo];o[k]=e?hi[k]:lo[k]
    const a=[0,0,0],b=[0,0,0],n=[0,0,0];a[A]=D[A];b[B]=D[B];n[k]=e?1:-1
    api.sheet(o,a,b,n,m,{cell,ua:lo[A],ub:lo[B]})
   }
  },
  // 向きを持つ箱。yaw は上から見た回転、pitch は a 軸、roll は q 軸まわり。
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
  tube(a,b,r,m,n=6,r2=r,rows=1){
   const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,q=d.map(x=>x/l),g=abs(q[1])>.9?[1,0,0]:[0,1,0]
   let s=[q[1]*g[2]-q[2]*g[1],q[2]*g[0]-q[0]*g[2],q[0]*g[1]-q[1]*g[0]];const sl=hypot(...s);s=s.map(x=>x/sl)
   const w=[s[1]*q[2]-s[2]*q[1],s[2]*q[0]-s[0]*q[2],s[0]*q[1]-s[1]*q[0]],first=pos.length/3
   for(let i=0;i<=n;i++){const e=TAU*i/n,u=[0,1,2].map(k=>cos(e)*s[k]+sin(e)*w[k])
    for(let j=0;j<=rows;j++){const t=j/rows,R=r+(r2-r)*t;api.v([0,1,2].map(k=>a[k]+d[k]*t+R*u[k]),u,[l*t,e*r],m)}}
   for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const k=first+i*(rows+1)+j;ix.push(k,k+1,k+rows+2,k,k+rows+2,k+rows+1)}
  },
  path(p,r,m,n=5){for(let i=1;i<p.length;i++)api.tube(p[i-1],p[i],Array.isArray(r)?r[i-1]:r,m,n,Array.isArray(r)?r[i]:r)},
  // 回転体。profile は [半径,高さ]。
  lathe(o,profile,m,n=16,{ra=1,rq=1}={}){
   const first=pos.length/3,w=profile.length;let len=0
   for(let j=0;j<w;j++){
    const [r,y]=profile[j],a=profile[max(0,j-1)],b=profile[min(w-1,j+1)];if(j)len+=hypot(r-a[0],y-a[1])
    let x=b[1]-a[1],z=a[0]-b[0];const l=hypot(x,z)||1;x/=l;z/=l
    for(let i=0;i<=n;i++){const e=TAU*i/n,p=cos(e),q=sin(e);api.v([o[0]+p*r*ra,o[1]+y,o[2]+q*r*rq],[x*p,z,x*q],[e*max(.05,profile[0][0],r),len],m)}
   }
   for(let j=0;j<w-1;j++)for(let i=0;i<n;i++){const a=first+j*(n+1)+i;ix.push(a,a+n+1,a+n+2,a,a+n+2,a+1)}
  },
  ball(o,r,m,n=8,sy=1){const rows=max(3,round(n*.6)),p=[];for(let j=0;j<=rows;j++)p.push([r*sin(PI*j/rows),-r*sy*cos(PI*j/rows)]);api.lathe(o,p,m,n)},
  // 間口方向へ連なる楕円の断面 [a,高さの中心,奥行きの中心,縦半径,横半径]。
  loft(list,m,n=14){
   const first=pos.length/3,w=list.length
   for(let j=0;j<w;j++){const [a,y,q,ry,rq]=list[j],p=list[max(0,j-1)],s=list[min(w-1,j+1)],da=s[0]-p[0]||1e-6,dr=(s[3]+s[4]-p[3]-p[4])/2
    for(let i=0;i<=n;i++){const e=TAU*i/n,c=cos(e),d=sin(e);let N=[-dr*Math.sign(da),c*abs(da)*rq/(rq+ry)*2,d*abs(da)*ry/(rq+ry)*2];const l=hypot(...N)||1;N=N.map(x=>x/l)
     api.v([a,y+c*ry,q+d*rq],N,[a,e*.3],m)}}
   for(let j=0;j<w-1;j++)for(let i=0;i<n;i++){const a=first+j*(n+1)+i;ix.push(a,a+n+1,a+n+2,a,a+n+2,a+1)}
  },
  // 間口に直交する壁へ付ける和傘。face は表の向き、c は [y,q]。
  parasol(a,c,R,face,m,n=30){
   const first=pos.length/3,rings=[[.0,.16],[.12,.15],[.13,.125],[1,.03]]
   for(const [t,h] of rings)for(let i=0;i<=n;i++){const e=TAU*i/n;api.v([a+face*h*R/.45,c[0]+sin(e)*R*t,c[1]+cos(e)*R*t],[face*.96,sin(e)*.28,cos(e)*.28],[e,t],m)}
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const q=first+j*(n+1)+i;ix.push(q,q+n+1,q+n+2,q,q+n+2,q+1)}
  },
  // 断面 [横,高さ] を奥行きまたは間口へ通す。at は断面の置き方。
  sweep(profile,from,to,m,at,toward,cell=.8){
   const n=max(1,ceil(abs(to-from)/cell)),first=pos.length/3,w=profile.length;let len=0
   for(let j=0;j<w;j++){
    const a=profile[max(0,j-1)],b=profile[min(w-1,j+1)],p=profile[j];if(j)len+=hypot(p[0]-profile[j-1][0],p[1]-profile[j-1][1])
    let x=b[1]-a[1],y=a[0]-b[0];const l=hypot(x,y)||1;x/=l;y/=l;if(x*(toward[0]-p[0])+y*(toward[1]-p[1])<0){x=-x;y=-y}
    for(let i=0;i<=n;i++){const t=from+(to-from)*i/n;api.v(at==='q'?[p[0],p[1],t]:[t,p[1],p[0]],at==='q'?[x,y,0]:[0,y,x],[t,len],m)}
   }
   for(let j=0;j<w-1;j++)for(let i=0;i<n;i++){const q=first+j*(n+1)+i;ix.push(q,q+1,q+n+2,q,q+n+2,q+n+1)}
  },
  // 平たい板。outline は [横,高さ]、面は間口に直交(at a)か正面に平行(at q)。穴も切れる。
  plate(outline,holes,at,s0,s1,m,edge=m){
   const all=[outline,...holes],f=T.ShapeUtils.triangulateShape(outline.map(q=>new T.Vector2(...q)),holes.map(h=>h.map(q=>new T.Vector2(...q)))),flat=all.flat()
   const P=(q,s)=>at==='a'?[s,q[1],q[0]]:[q[0],q[1],s],N=(x,y,s)=>at==='a'?[s,y,x]:[x,y,s]
   for(const s of [s0,s1]){const e=s===s1?Math.sign(s1-s0):-Math.sign(s1-s0),i=flat.map(q=>api.v(P(q,s),N(0,0,e),q,m));for(const t of f)ix.push(i[t[0]],i[t[1]],i[t[2]])}
   for(const [j,o] of all.entries()){const dir=(T.ShapeUtils.area(o.map(q=>new T.Vector2(...q)))>0?1:-1)*(j?-1:1)
    for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],l=hypot(b[0]-a[0],b[1]-a[1])||1
     api.quad([P(a,s0),P(b,s0),P(b,s1),P(a,s1)],N(dir*(b[1]-a[1])/l,-dir*(b[0]-a[0])/l,0),[[0,0],[l,0],[l,.03],[0,.03]],edge)}}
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
   if(!outdoor){
    g.setAttribute('finish',F(fin,2))
    const l=new Uint16Array(lit.length);for(let i=0;i<l.length;i++)l[i]=round(65535*max(0,min(1,lit[i]*.5)))
    g.setAttribute('lamp',new T.BufferAttribute(l,4,true))
   }
   g.setIndex(new T.BufferAttribute(pos.length/3>65535?new Uint32Array(ix):new Uint16Array(ix),1));g.computeBoundingSphere()
   return g
  }
 }
 return api
}
// 同じ形の椅子や卓を並べる。灯りと色は1つごとの色で渡す。spots は [a,q,yaw,幅,奥行き,色,高さ]。
export function repeat(name,geometry,material,spots,lamp){
 const m=new T.InstancedMesh(geometry,material,spots.length),q=new T.Quaternion(),up=new T.Vector3(0,1,0),x=new T.Matrix4(),c=new T.Color(),p=new T.Vector3(),s=new T.Vector3()
 spots.forEach(([a,k,yaw=0,w=1,d=1,tone=[1,1,1],y=0],i)=>{
  m.setMatrixAt(i,x.compose(p.set(a,y,-k),q.setFromAxisAngle(up,yaw),s.set(w,1,d)))
  const l=lamp(a,.75,k,0,1,0),day=l[3]*.7;m.setColorAt(i,c.setRGB(tone[0]*(l[0]+day),tone[1]*(l[1]+day),tone[2]*(l[2]+day)))
 })
 m.computeBoundingSphere();m.name=name
 return m
}
export const circle=(o,r,n=20,rv=r)=>Array.from({length:n},(_,i)=>[o[0]+r*cos(TAU*i/n),o[1]+rv*sin(TAU*i/n)])
export function rounded(s0,s1,v0,v1,r,n=4){
 const out=[];for(const [a,b,e] of [[s1-r,v1-r,0],[s0+r,v1-r,1],[s0+r,v0+r,2],[s1-r,v0+r,3]])for(let i=0;i<=n;i++){const t=PI/2*(e+i/n);out.push([a+r*cos(t),b+r*sin(t)])}
 return out
}
