// リングサイドマーケットプレイス東 C-105〜C-108 の面・材質・版面。座標は hall-n02-plan.js の [u,y,v]。
// 実写真は使わない。木目・れんが・タイル・床は計算の模様、文字と図は描き直し。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {C,S,X,Z,world,P1,P2,P3,CORNER,LOW,TOP} from './hall-n02-plan.js'
export const K={matte:0,concrete:1,wood:2,metal:3,glow:4,parquet:5,brick:6,diamond:7,split:8,slate:9,panel:10,deck:11,plank:12,plastic:13,wash:14,block:15,tile:16,paper:17,mat:18,duct:19}
const tau=Math.PI*2
const turn=(a,y,b)=>[C*a-S*b,y,S*a+C*b]
// local=true は繰り返し置く家具用。会場へ移さず、原点まわりの形のまま返す。
export function builder(local=false){
  const P=[],N=[],I=[],U=[],J=[]
  const spin=local?(...v)=>v:turn,move=local?(...v)=>v:world
  function put(p,n,c,k,a){P.push(...move(...p));N.push(...n);I.push(c>>16&255,c>>8&255,c&255);U.push(k,a)}
  function flat(a,b,c){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const i=y*w-z*v,j=z*u-x*w,k=x*v-y*u,l=Math.hypot(i,j,k)||1
    return spin(i/l,j/l,k/l)
  }
  // 頂点は見る側から左下・右下・右上・左上の順。
  function quad(a,b,c,d,col,k=0,p=0,normals){
    const s=P.length/3,n=normals?null:flat(a,b,c)
    ;[a,b,c,d].forEach((q,i)=>put(q,normals?spin(...normals[i]):n,col,k,Array.isArray(p)?p[i]:p))
    J.push(s,s+1,s+2,s,s+2,s+3)
  }
  function tri(a,b,c,col,k=0,p=0){const s=P.length/3,n=flat(a,b,c);for(const q of [a,b,c])put(q,n,col,k,p);J.push(s,s+1,s+2)}
  // 中心 u,v、下端 l、上端 h、幅 w（u）、奥行 d（v）。faces: 1北 2東 4南 8西 16上 32下。
  function box(u,v,l,h,w,d,col,k=0,p=0,r=0,faces=63){
    const c=Math.cos(r),e=Math.sin(r),q=(i,j,y)=>[u+i*w/2*c-j*d/2*e,y,v+i*w/2*e+j*d/2*c]
    const m=[[-1,-1],[1,-1],[1,1],[-1,1]],L=m.map(([i,j])=>q(i,j,l)),H=m.map(([i,j])=>q(i,j,h))
    for(let i=0;i<4;i++)if(faces>>i&1){const j=(i+1)%4;quad(L[j],L[i],H[i],H[j],col,k,p)}
    if(faces&16)quad(H[3],H[2],H[1],H[0],col,k,p)
    if(faces&32)quad(L[0],L[1],L[2],L[3],col,k,p)
  }
  // 範囲で置く箱。u0〜u1、v0〜v1。
  const slab=(u0,u1,v0,v1,l,h,col,k,p,faces)=>box((u0+u1)/2,(v0+v1)/2,l,h,u1-u0,v1-v0,col,k,p,0,faces)
  // 斜めも扱う細い角材。
  function rod(a,b,r,col,k=K.metal,p=0,n=6,q=r){
    const d=[0,1,2].map(i=>b[i]-a[i]),l=Math.hypot(...d);if(l<1e-5)return
    const t=d.map(v=>v/l),e=Math.abs(t[1])<.9?[0,1,0]:[1,0,0]
    let f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];const m=Math.hypot(...f);f=f.map(v=>v/m)
    const g=[t[1]*f[2]-t[2]*f[1],t[2]*f[0]-t[0]*f[2],t[0]*f[1]-t[1]*f[0]]
    const at=i=>{const w=i/n*tau;return f.map((v,j)=>v*Math.cos(w)+g[j]*Math.sin(w))}
    for(let i=0;i<n;i++){const v=at(i),w=at(i+1);quad(a.map((c,j)=>c+v[j]*r),a.map((c,j)=>c+w[j]*r),b.map((c,j)=>c+w[j]*q),b.map((c,j)=>c+v[j]*q),col,k,p,[v,w,w,v])}
  }
  function line(points,r,col,k=K.metal,p=0,n=6){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,col,k,p,n)}
  // 鉛直の円筒・円錐台。cap 1上 2下。
  function cyl(u,v,l,h,r,q,col,k=0,p=0,n=14,cap=3){
    const e=(r-q)/Math.max(.001,h-l),at=i=>[Math.cos(i/n*tau),Math.sin(i/n*tau)]
    for(let i=0;i<n;i++){
      const a=at(i),b=at(i+1)
      quad([u+b[0]*r,l,v+b[1]*r],[u+a[0]*r,l,v+a[1]*r],[u+a[0]*q,h,v+a[1]*q],[u+b[0]*q,h,v+b[1]*q],col,k,p,[[b[0],e,b[1]],[a[0],e,a[1]],[a[0],e,a[1]],[b[0],e,b[1]]])
      if(cap&1&&q>.001)tri([u,h,v],[u+b[0]*q,h,v+b[1]*q],[u+a[0]*q,h,v+a[1]*q],col,k,p)
      if(cap&2&&r>.001)tri([u,l,v],[u+a[0]*r,l,v+a[1]*r],[u+b[0]*r,l,v+b[1]*r],col,k,p)
    }
  }
  // 回転体。[半径,高さ] を下から並べる。
  function lathe(u,v,rows,col,k=0,p=0,n=14){for(let i=1;i<rows.length;i++)cyl(u,v,rows[i-1][1],rows[i][1],rows[i-1][0],rows[i][0],col,k,p,n,0)}
  function ball(u,y,v,r,col,k=0,p=0,n=10,m=6,e=r){
    const at=(i,j)=>{const a=i/n*tau,b=(j/m-.5)*Math.PI,x=Math.cos(a)*Math.cos(b),z=Math.sin(a)*Math.cos(b),h=Math.sin(b);return [[u+x*r,y+h*e,v+z*r],[x,h,z]]}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[at(i+1,j),at(i,j),at(i,j+1),at(i+1,j+1)];quad(...q.map(w=>w[0]),col,k,p,q.map(w=>w[1]))}
  }
  // 円板。面の向き d=[u,v] は見る側へ。厚みの縁も付ける。
  function disc(u,y,v,r,t,d,col,k=0,p=0,n=30,rim=col){
    const s=[d[1],-d[0]],at=(i,o)=>{const a=i/n*tau;return [u+s[0]*Math.cos(a)*r+d[0]*o,y+Math.sin(a)*r,v+s[1]*Math.cos(a)*r+d[1]*o]}
    for(let i=0;i<n;i++){tri([u+d[0]*t,y,v+d[1]*t],at(i,t),at(i+1,t),col,k,p);quad(at(i,0),at(i+1,0),at(i+1,t),at(i,t),rim,k,p)}
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Uint8BufferAttribute(I,3,true))
    g.setIndex(J);g.computeBoundingSphere()
    return g
  }
  return {quad,tri,box,slab,rod,line,cyl,lathe,ball,disc,geometry,get faces(){return J.length/3}}
}
// 家具を [u,v,向き] の並びへ置く。向きは u 軸から v 軸への角度。
export function place(geometry,material,spots,colors){
  const m=new T.InstancedMesh(geometry,material,spots.length),q=new T.Matrix4(),c=new T.Color()
  let lo=[1e9,1e9],hi=[-1e9,-1e9]
  spots.forEach(([u,v,r=0,y=0],i)=>{
    const a=turn(Math.cos(r),0,Math.sin(r)),b=turn(-Math.sin(r),0,Math.cos(r)),p=world(u,y,v)
    q.set(a[0],0,b[0],p[0],0,1,0,p[1],a[2],0,b[2],p[2],0,0,0,1)
    m.setMatrixAt(i,q)
    if(colors){const k=colors[i%colors.length];m.setColorAt(i,c.setRGB((k>>16&255)/255,(k>>8&255)/255,(k&255)/255))}
    lo=[Math.min(lo[0],p[0]),Math.min(lo[1],p[2])];hi=[Math.max(hi[0],p[0]),Math.max(hi[1],p[2])]
  })
  m.boundingSphere=new T.Sphere(new T.Vector3((lo[0]+hi[0])/2,.6,(lo[1]+hi[1])/2),Math.hypot(hi[0]-lo[0],hi[1]-lo[1])/2+1.6)
  return m
}
const f=n=>n.toFixed(7)
const frame=`
uniform float captureFloor,within;
uniform sampler2D sheet;
const vec2 ORG=vec2(${f(X)},${f(Z)}),EU=vec2(${f(C)},${f(S)}),EV=vec2(-${f(S)},${f(C)});
float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float soft(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*(3.-2.*w);return mix(mix(grain(i),grain(i+vec2(1.,0.)),w.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.,1.)),w.x),w.y);}
// 目地。遠くでは面積の比に合わせて薄める。
float seam(float x,float w){float a=abs(fract(x)-.5),e=max(.0005,fwidth(x));return smoothstep(.5-w-e,.5-w+e*.2,a)*min(1.,w*3./e+.12);}
// 壁の小さな灯りの周りの広がり。gap は灯りの間隔で、v=0 から数える。灯りの高さは 2.28m。
vec3 wash(float run,float h,float gap){
  float u=(fract(run/max(.2,gap)+.5)-.5)*gap,d=length(vec2(u,(h-2.28)*.86));
  return vec3(1.,.55,.20)*exp(-d*d*4.6)*.42*(.75+.25*night);
}
// 店ごとの灯りの色と強さ。昼は広場側の窓から空の光が入り、奥へ弱まる。
vec3 indoor(vec2 q,float h,vec3 n){
  float ns=dot(n.xz,EU),nv=dot(n.xz,EV);
  float line=q.x<${f(CORNER)}?${f(LOW)}:${f(TOP)},deep=max(0.,line-q.y);
  float day=(1.-night)*(1.-.62*dusk)*(1.-.40*rain)*(1.-.7*after);
  vec3 lamp=q.x<${f(P1)}?vec3(.86,.835,.79):q.x<${f(P2)}?vec3(.84,.755,.63):q.x<${f(P3)}?vec3(.82,.735,.62):vec3(.86,.765,.625);
  vec3 lit=lamp*(.93+.18*max(0.,n.y)+.05*abs(ns)+.03*max(0.,nv)-.10*max(0.,-n.y))*(1.+.05*night);
  vec3 sky=mix(vec3(.93,.985,1.05),vec3(1.12,.86,.64),dusk);
  lit+=sky*day*exp(-deep*.20)*(.13+.20*max(0.,n.y)+.34*max(0.,nv)+.10*abs(ns));
  float seen=mix(mix(.74,.90,1.-smoothstep(.1,4.,deep)),1.06,night);
  return lit*mix(seen,1.,within);
}
`
const start=`
  if(P.y<captureFloor)discard;
  vec2 d0=P.xz-ORG;vec2 q=vec2(dot(d0,EU),dot(d0,EV));
  float h=P.y,far=distance(P,cameraPosition);
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
`
const surface=start+`
  float kind=floor(U.x+.5),amt=U.y;
  vec2 nq=vec2(dot(n.xz,EU),dot(n.xz,EV));
  float run=-q.x*nq.y+q.y*nq.x;
  bool level=abs(n.y)>.6;
  vec3 base=col,add=vec3(0.);
  float shine=0.;
  if(kind==1.){
    // 磨いたコンクリート。ゆるい斑と目地。
    float w=soft(q*1.7)*.5+soft(q*6.1+3.)*.3+soft(q*31.)*.2;
    base*=.86+.24*w;base*=1.-.06*smoothstep(.62,.8,soft(q*.55+4.));
    base*=1.-.18*max(seam(q.x/2.7+.5,.0016),seam(q.y/2.7+.5,.0016));shine=.10;
  }else if(kind==2.){
    vec2 b=level?(amt>.5?q.yx:q):(amt>.5?vec2(h,run):vec2(run,h));
    float r=soft(vec2(b.x*2.1,b.y*34.))*.55+soft(vec2(b.x*7.,b.y*130.))*.45;
    base*=.84+.27*r;base*=1.-.07*soft(vec2(b.x*.8,b.y*9.));shine=.05;
  }else if(kind==3.){
    vec3 ray=reflect(-eye,n);float u=ray.y;
    base*=.64+.40*smoothstep(-.3,.9,u)+.28*pow(sat(1.-abs(u-.35)*2.6),3.);shine=.12;
  }else if(kind==4.){
    add=base*amt;base=vec3(0.);
  }else if(kind==5.){
    // 寄木。90cm の枠の中を斜めの板で埋め、隣と向きを変える。
    vec2 b=q/.90,c=floor(b),w=fract(b)-.5;
    float t=mod(c.x+c.y,2.);if(t>.5)w=w.yx;
    float edge=max(abs(w.x),abs(w.y)),band=step(.40,edge);
    vec2 p=band>.5?(abs(w.x)>abs(w.y)?w:w.yx):vec2(w.x+w.y,w.x-w.y)*.7071;
    float id=grain(c*7.+floor(p.x*8.)+band*13.),g=soft(vec2(p.y*5.+id*9.,p.x*52.));
    base*=.86+.15*id+.12*g;
    base*=1.-.30*max(seam(p.x*8.+.5,.022),max(seam(b.x+.5,.006),seam(b.y+.5,.006)));
    base*=1.-.20*(1.-smoothstep(0.,.022,abs(edge-.40)));shine=.10;
  }else if(kind==6.){
    vec2 b=vec2(run/.225,h/.075);b.x+=.5*mod(floor(b.y),2.);
    vec2 c=floor(b);float id=grain(c),j=max(seam(b.x+.5,.030),seam(b.y+.5,.085));
    vec3 clay=mix(base*.70,base*1.18,id);clay=mix(clay,vec3(.66,.49,.40),step(.86,grain(c+7.))*.5);
    clay*=.90+.18*soft(vec2(run*38.,h*47.));
    base=mix(clay,vec3(.62,.55,.48),j*.80);
    if(amt>.1)add=wash(run,h,amt)*(.45+base);
  }else if(kind==7.){
    // 仕切りの菱形タイル。
    vec2 b=vec2(run/.155,h/.225),c=vec2(b.x+b.y,b.x-b.y),i=floor(c);float id=grain(i),g=grain(i+31.);
    vec3 a=id<.22?vec3(.30,.43,.20):id<.40?vec3(.13,.33,.33):id<.56?vec3(.33,.18,.13):id<.72?vec3(.52,.42,.17):id<.86?vec3(.22,.24,.18):vec3(.45,.24,.24);
    a*=.72+.50*g;a*=.84+.30*soft(vec2(run*24.,h*21.)+id*9.);
    base=mix(a,vec3(.10,.09,.08),max(seam(c.x+.5,.030),seam(c.y+.5,.030)));shine=.22;
  }else if(kind==8.){
    // 割肌の石タイル。
    float r=floor(h/.066),len=.30+.22*grain(vec2(r,3.));float x=run/len+grain(vec2(r,9.));vec2 c=vec2(floor(x),r);
    float id=grain(c);base*=.70+.36*id;base*=.86+.24*soft(vec2(run*17.,h*46.));
    base*=1.-.36*max(seam(h/.066+.5,.055),seam(x+.5,.012));
  }else if(kind==9.){
    // 注文台の石目。層が波打つ。
    float w=h*17.+1.7*soft(vec2(run*.9,h*2.))+.7*soft(vec2(run*3.7,h*5.));
    float r=soft(vec2(w,run*.7))*.55+soft(vec2(w*3.7,run*1.9+4.))*.45;
    base*=.62+.66*r;base=mix(base,vec3(.42,.27,.13),smoothstep(.62,.86,soft(vec2(run*1.2,w*.42)))*.5);
    base*=1.-.30*max(seam(run/1.2+.5,.0016),seam(h/.6+.13,.002));shine=.08;
  }else if(kind==10.){
    // 縦目の木質パネル。
    float b=run/max(.1,amt),id=grain(vec2(floor(b),2.));
    float r=soft(vec2(run*42.+id*9.,h*.8))*.6+soft(vec2(run*150.,h*2.6))*.4;
    base*=.86+.14*id+.13*r;base*=1.-.16*seam(b+.5,.006);shine=.03;
  }else if(kind==11.){
    // 屋根のデッキプレートの下面。
    float w=q.x/.2,a=1.-smoothstep(.2,.8,fwidth(w));base*=1.-.30*a*(1.-smoothstep(0.,.12,abs(fract(w)-.5)-.26));base*=.9+.12*soft(q*2.);
  }else if(kind==12.){
    vec2 b=amt>.5?q.yx:q;b=vec2(b.x/1.7,b.y/.15);b.x+=.37*floor(b.y);
    float id=grain(floor(b)),g=soft(vec2(b.x*5.,b.y*8.)+id*17.);
    base*=.82+.20*id+.14*g;base*=1.-.30*max(seam(b.y+.5,.022),seam(b.x+.5,.004));shine=.06;
  }else if(kind==13.){
    vec3 ray=reflect(-eye,n);shine=.18;add=vec3(1.,.99,.96)*.07*smoothstep(.45,.95,ray.y);
  }else if(kind==14.){
    base*=.88+.05*soft(vec2(run*2.,h*1.3));add=wash(run,h,amt);
  }else if(kind==15.){
    vec2 b=vec2(run/.40,h/.20);b.x+=.5*mod(floor(b.y),2.);
    base*=.90+.12*grain(floor(b))+.09*soft(vec2(run*61.,h*63.));base*=1.-.22*max(seam(b.x+.5,.010),seam(b.y+.5,.018));
  }else if(kind==16.){
    vec2 g=(level?q:vec2(run,h))/max(.05,amt);base*=.95+.07*grain(floor(g));base*=1.-.18*max(seam(g.x+.5,.01),seam(g.y+.5,.01));shine=.08;
  }else if(kind==17.){
    // 紙を通した灯り。amt は明るさ。
    add=base*amt*(.94+.06*soft(vec2(run*31.,h*27.)))*(.84+.16*max(within,night));base*=.12;
  }else if(kind==18.){
    base*=.80+.28*grain(floor(q*210.))*(1.-smoothstep(2.,7.,far));base*=1.-.10*seam(q.y/.035,.2);
  }else if(kind==19.){
    // 銀色の断熱ダクト。皺の反射。
    vec3 ray=reflect(-eye,n);float w=soft(vec2(q.x*9.,q.y*31.)+h*22.);
    base*=.50+.42*w+.40*pow(sat(1.-abs(ray.y+.25-.5*w)*1.8),2.);shine=.14;
  }
  vec3 light=indoor(q,h,n);
  light*=1.-.17*exp(-max(0.,h-.02)*7.)*(1.-abs(n.y));
  vec3 result=base*light+add*(kind==4.?mix(.88,1.,max(within,night)):1.);
  result+=light*shine*pow(1.-sat(dot(n,eye)),4.);
`
export function materials(light){
  const cue={within:{value:0}}
  const make=(body,extra={},options={})=>new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms,...cue,...extra},fragmentShader:varying+air+frame+'void main(){\n'+body+'\n}',...options})
  return {cue,
    solid:()=>make(surface+'  gl_FragColor=vec4(haze(max(result,vec3(0.)),P),1.);',{},{vertexColors:true}),
    // 店先のガラスと天井の網。U.y が 1 なら網。外から見る昼は空を映し、館内と夜は透ける。
    glass:()=>{const m=make(start+`
  if(U.y>.5){
    float w=soft(vec2(q.x*7.,q.y*2.));
    gl_FragColor=vec4(haze(col*indoor(q,h,n)*(.7+.4*w),P),.34+.16*w);return;
  }
  float r=pow(1.-abs(dot(n,eye)),4.);
  vec3 ray=reflect(-eye,n);ray.y=abs(ray.y);
  vec3 sky=atmosphere(normalize(ray+vec3(0.,.02,0.)));
  float day=(1.-night)*(1.-.5*dusk);
  float mirror=mix(mix(.04,.12,day),mix(.045,.028,day),within)+r*mix(.58,.38,within);
  vec3 tint=mix(vec3(.60,.70,.72)*mix(.25,1.,day),sky,.72)*mix(1.,.55,within*day);
  gl_FragColor=vec4(haze(tint*col,P),clamp(mirror,0.,.9));`,{},{vertexColors:true,transparent:true,depthWrite:false});m.forceSinglePass=true;return m},
    // 版面。col.r は自発光の割合、col.g は明るさの半分、col.b が .5 より大きい面は裏から見えない。
    print:tex=>make(start+`
  vec4 s=texture2D(sheet,U);
  if(s.a<.30||col.b>.5&&dot(toolNormal,cameraPosition-P)<0.)discard;
  vec3 c=s.rgb/max(s.a,.001)*mix(indoor(q,h,n)*1.02,vec3(mix(.84,1.,max(within,night))),col.r)*(col.g*2.);
  gl_FragColor=vec4(haze(c,P),s.a);`,{sheet:{value:tex}},{vertexColors:true,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    // 什器の足元の接地影。
    shade:()=>make(`
  if(P.y<captureFloor)discard;
  vec2 b=abs(U*2.-1.);float a=(1.-smoothstep(.45,1.,b.x))*(1.-smoothstep(.45,1.,b.y));
  gl_FragColor=vec4(vec3(.05,.04,.035),a*col.r);`,{},{vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  }
}
export function shadows(){
  const P=[],N=[],I=[],U=[],J=[]
  return {
    under(u,v,w,d,a=.42,y=.018){
      const i=P.length/3
      for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){P.push(...world(u+(s-.5)*w,y+.005,v+(t-.5)*d));N.push(0,1,0);I.push(a*255,a*255,a*255);U.push(s,t)}
      J.push(i,i+1,i+2,i,i+2,i+3)
    },
    geometry(){const g=new T.BufferGeometry();for(const [k,v,n] of [['position',P,3],['normal',N,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.setAttribute('color',new T.Uint8BufferAttribute(I,3,true));g.setIndex(J);g.computeBoundingSphere();return g}
  }
}
// 版面。確認できた文言だけを置き、読めない本文は行の位置だけを薄い線で残す。
export function press(size,mobile){
  const canvas=document.createElement('canvas'),W=mobile?size*.625:size
  canvas.width=canvas.height=W
  const g=pen(canvas.getContext('2d'),letters);g.scale(W/size,W/size)
  // 空いている低い所から詰める。4画素ごとの高さを持つ。
  const Q=4,sky=new Uint16Array(size/Q).fill(4)
  const sets=new Map()
  let P,N,I,U,J
  // 店ごとに形を分け、画像は共有する。
  function use(name){if(!sets.has(name))sets.set(name,{P:[],N:[],I:[],U:[],J:[]});({P,N,I,U,J}=sets.get(name))}
  function sheet(w,h,draw){
    const n=Math.ceil((w+6)/Q);let x=0,y=1e9
    for(let i=1;i+n<sky.length;i++){let t=0;for(let j=0;j<n&&t<y;j++)t=Math.max(t,sky[i+j]);if(t<y){y=t;x=i}}
    if(y+h+4>size)throw Error('東市場の版面の領域不足 '+[w,h,y])
    sky.fill(y+h+6,x,x+n);x*=Q
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(g,w,h);g.restore()
    const r=[x/size,1-(y+h)/size,(x+w)/size,1-y/size]
    return r
  }
  function lay(r,q,n,glow=0,level=1,single=0){
    const s=P.length/3,uv=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]
    q.forEach((p,i)=>{P.push(...world(...p));N.push(...turn(...n));I.push(glow*255,Math.min(255,level*127.5),single*255);U.push(...uv[i])})
    J.push(s,s+1,s+2,s,s+2,s+3)
  }
  // a→b は見る側から左→右の [u,v]。l,h は下端と上端。off は面からの離れ。
  function hang(r,a,b,l,h,off=.012,glow=0,level=1,single=0){
    const d=[b[0]-a[0],b[1]-a[1]],m=Math.hypot(...d),n=[-d[1]/m,d[0]/m],e=(p,y)=>[p[0]+n[0]*off,y,p[1]+n[1]*off]
    lay(r,[e(a,l),e(b,l),e(b,h),e(a,h)],[n[0],0,n[1]],glow,level,single)
  }
  function both(r,a,b,l,h,off=.006,glow=0,level=1){hang(r,a,b,l,h,off,glow,level,1);hang(r,b,a,l,h,off,glow,level,1)}
  function finish(){
    const t=new T.CanvasTexture(canvas);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.premultiplyAlpha=true
    const out={texture:t,used:Math.max(...sky)/size}
    for(const [name,s] of sets){
      if(!s.J.length)continue
      const o=new T.BufferGeometry()
      for(const [k,v,n] of [['position',s.P,3],['normal',s.N,3],['uv',s.U,2]])o.setAttribute(k,new T.Float32BufferAttribute(v,n))
      o.setAttribute('color',new T.Uint8BufferAttribute(s.I,3,true));o.setIndex(s.J);o.computeBoundingSphere();out[name]=o
    }
    return out
  }
  return {sheet,hang,both,lay,use,finish}
}
