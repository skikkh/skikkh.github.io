// S20 の形状と材質。部屋ごとの照明を頂点へ焼き、木目・籐・打ち出し金属は計算で描く（画像の追加取得なし）。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {at,smooth,along,inside,F1} from './hall-s20-plan.js'

export const K={plain:0,oak:1,plank:2,veneer:3,wicker:4,hammer:5,mirror:6,steel:7,glow:8,cloth:9,season:10,resin:11,birch:12,satin:13,globe:14,twig:15,glaze:16}
const noise=`
 float h21(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+1.),f.x),f.y);}
 float fbm(vec2 p){return .55*vn(p)+.28*vn(p*2.03+7.1)+.17*vn(p*4.1+3.7);}
`
export const shaderNoise=noise
const vertex='attribute vec2 finish;\nattribute vec4 lamp;\nvarying vec2 kindOf;\nvarying vec4 lit;\n'+vert.replace('U=uv;','U=uv;kindOf=finish;lit=lamp;')
export function solidMaterial(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:varying+air+noise+`
  uniform float captureFloor;
  varying vec2 kindOf;
  varying vec4 lit;
  // なめらかな槌目。粗い山と、向きを変えた半分の山だけを重ねる。
  float swell(vec2 p){return .68*vn(p)+.32*vn(mat2(.8,.6,-.6,.8)*p*1.63+5.3);}
  vec3 dents(vec2 p,float k){
   float e=.012,a=swell(p*k),x=swell((p+vec2(e,0.))*k),y=swell((p+vec2(0.,e))*k);
   return vec3(a,(x-a)/e,(y-a)/e);
  }
  void main(){
   if(P.y<captureFloor)discard;
   int k=int(kindOf.x+.5);
   vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
   if(dot(n,v)<0.)n=-n;
   float day=(1.-night)*(1.-after);
   vec3 L=lit.rgb*2.+lit.a*2.*mix(vec3(.02,.025,.04),mix(vec3(.86,.93,1.),vec3(.95,.66,.44),dusk),day);
   vec3 c=col;
   float nv=clamp(dot(n,v),0.,1.),rim=pow(1.-nv,4.);
   // 微分は分岐の前でまとめて取る（WebGPUでは分岐内の微分が使えない）。
   vec2 fw=fwidth(U),ga=dFdx(P.xz),gb=dFdy(P.xz);float da=dFdx(U.x),db=dFdy(U.x),far=length(fw),wide=length(fwidth(P));
   if(k==1){
    // ナラの幅広板。幅17cm、長さ約1.9m。板ごとの色と木口のずれを残す。
    float row=floor(U.y/.17),shift=h21(vec2(row,3.))*1.9,cell=floor((U.x+shift)/1.9);
    float tone=h21(vec2(cell,row));
    float g=fbm(vec2(U.x*1.7+tone*31.,U.y*38.)),ring=fbm(vec2(U.x*.8+tone*9.,U.y*9.+tone*5.));
    c*=.83+.2*tone+.2*(g-.5)*smoothstep(.03,.0,far)+.17*(ring-.5);
    c=mix(c,c*vec3(1.04,.97,.86),tone);
    float a=abs(fract(U.y/.17+.5)-.5)*.17,b=abs(fract((U.x+shift)/1.9+.5)-.5)*1.9;
    c*=1.-.4*(1.-smoothstep(.0008,.0022+far,min(a,b)))/(1.+far*180.);
    c=c*L+rim*.27*L;
   }else if(k==2){
    // 国産材の集成板。積層の線、節、木口を付ける。
    float seed=kindOf.y,lam=floor(U.y/.105+seed*3.);
    float g=fbm(vec2(U.x*3.+lam*7.+seed*41.,U.y*70.+seed*13.));
    c*=.86+.16*h21(vec2(lam,seed*97.))+.26*(g-.5)*smoothstep(.02,.0,far);
    vec2 q=vec2(U.x*3.1+lam*2.7+seed*17.,lam+seed*11.),id=floor(q);
    float knot=length((fract(q)-vec2(.5,.5))*vec2(.32,.105)*vec2(1.,1.)+vec2(0.,fract(U.y/.105+seed*3.)-.5)*vec2(0.,.105));
    if(h21(id)>.56)c*=1.-.5*(1.-smoothstep(.006,.015,knot));
    c*=1.-.16*(1.-smoothstep(.001,.003+far,abs(fract(U.y/.105+seed*3.+.5)-.5)*.105));
    c=c*L*(.93+.07*n.y);
   }else if(k==3){
    float g=fbm(vec2(U.x*85.,U.y*1.3+floor(U.x/.31)*9.)),w=fbm(vec2(U.x*11.,U.y*.55));
    c*=.94+.2*(g-.5)*smoothstep(.02,.0,far)+.18*(w-.5);
    c=c*L+rim*.12*L;
   }else if(k==4){
    // 籐の編み目。縦の芯に交互に掛かる横材。
    float row=U.y/.0125,i=floor(row),s=sin(U.x+i*3.14159);
    float lift=.5+.5*s,edge=abs(fract(row)-.5)*2.;
    float w=mix(1.,(.58+.42*lift)*(1.-.45*edge*edge),1.-smoothstep(.2,.9,fw.y/.0125));
    c*=w*(.88+.24*h21(vec2(i,floor(U.x/6.28318))));
    c=c*L+rim*.08*L;
   }else if(k==5||k==6){
    // 金色の打ち出し板（5）と入口の波打つ鏡面（6）。
    vec3 side=abs(n.y)>.6?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),n)),up=abs(n.y)>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);
    vec2 q=abs(n.y)>.6?P.xz:vec2(dot(P,side),P.y);
    vec3 d=k==5?dents(q,7.6):dents(q*vec2(.8,1.),1.5);
    float soft=1./(1.+wide*wide*(k==5?9000.:20.));
    vec3 m=normalize(n-(side*d.y+up*d.z)*(k==5?.058:.05)*soft),r=reflect(-v,m);
    if(k==5){
     // 部屋の灯と明るい面が、うねりごとに帯になって映る。
     float spark=smoothstep(.3,.82,.65*vn(r.xz*2.3+r.y*1.9+q*.13)+.35*vn(r.xy*4.1+r.z*2.7+3.));
     vec3 gold=mix(col,vec3(.86,.75,.58),.42);
     c=gold*(.45+.84*spark)*mix(1.1,.86,smoothstep(-.4,.5,r.y))+vec3(1.,.9,.72)*spark*spark*spark*spark*.24;
     c*=min(L,vec3(1.12));
     c+=min(lit.a,.5)*day*vec3(.62,.72,.8)*smoothstep(.55,.95,abs(r.z))*spark*.35;
    }else{
     // 床までの反射先を求め、組木側の足元の灯・白い壁・床の順に映す。Uは広間の幅方向と奥行き。
     float t=U.x;
     float D=ga.x*gb.y-ga.y*gb.x;
     vec2 g=abs(D)>1e-9?vec2(da*gb.y-db*ga.y,db*ga.x-da*gb.x)/D:vec2(0.);
     vec2 hit=r.xz*((P.y-.11)/max(.06,-r.y));
     float to=t+dot(g,hit),y;
     vec3 seen=vec3(.74,.49,.27);
     if(to<0.){
      y=mix(P.y,.11,clamp(t/max(.001,t-to),0.,1.));
      seen=mix(vec3(.61,.36,.15),vec3(.8,.5,.22),fbm(vec2(dot(P.xz,vec2(.7,.7))*2.,y*3.)));
      seen+=vec3(1.15,.86,.5)*exp(-abs(y-.42)*5.5);
     }else if(to>1.){
      y=mix(P.y,.11,clamp((1.-t)/max(.001,to-t),0.,1.));
      seen=vec3(.93,.8,.64)*(.72+.3*smoothstep(.3,2.2,y));
     }else seen*=.8+.34*fbm((P.xz+hit)*vec2(1.6,7.));
     c=seen*vec3(1.,.81,.6)+vec3(.05,.025,.008);
     vec2 seam=abs(fract(vec2(dot(P.xz,vec2(.909,.417)),dot(P.xz,vec2(-.417,.909)))/vec2(1.22,2.44)+.5)-.5)*vec2(1.22,2.44);
     c*=1.-.35*(1.-smoothstep(.001,.004+far,min(seam.x,seam.y)));
     c*=mix(vec3(1.),L,.35);
    }
   }else if(k==7){
    vec3 r=reflect(-v,n);
    c*=(.55+.55*smoothstep(-.6,.8,r.y)+.5*pow(clamp(r.y,0.,1.),8.))*L+rim*.3*L;
   }else if(k==8)c*=kindOf.y;
   else if(k==10)c*=kindOf.y*mix(vec3(1.),vec3(1.,.56,.15),smoothstep(.45,.95,.5+.5*sin(time*.11)));
   else if(k==9){c*=(.9+.2*vn(U*vec2(42.,5.)))*L;}
   else if(k==11){
    c*=.985+.03*vn(P.xz*31.);
    c=c*L+(.05+.3*rim)*L*vec3(.95,.78,.7);
   }else if(k==12){
    float g=fbm(vec2(U.x*2.4,U.y*26.));
    c*=.95+.1*(g-.5);c=c*L;
   }else if(k==13)c=c*L*(.72+.34*smoothstep(-1.,1.,n.y))+rim*.22*L+pow(clamp(dot(reflect(-v,n),normalize(vec3(.2,1.,.1))),0.,1.),40.)*.25;
   else if(k==14){
    // 色ガラスの球。内側の電球が上寄りに透ける。
    float bulb=smoothstep(.955,.985,dot(n,normalize(v+vec3(0.,.2,0.))));
    c=c*(.79+.26*nv+.09*n.y)+bulb*vec3(.34,.27,.2)+pow(clamp(dot(reflect(-v,n),normalize(vec3(.3,1.,.2))),0.,1.),60.)*.3;
   }else if(k==16){
    // 陶器の絵付け。0 藍地に白点、1 白地に藍点、2 白地に小花。Uは周方向の目数と縁沿いの長さ(m)。
    int kind=int(kindOf.y+.5);
    float size=kind==2?.026:.0115;
    vec2 q=vec2(kind==2?U.x*.44:U.x,U.y/size),f=fract(q)-.5;
    float seed=h21(floor(q)+3.7),aa=length(fw*vec2(kind==2?.44:1.,1./size)),close=1.-smoothstep(.2,.7,aa);
    vec3 navy=vec3(.05,.08,.25),milk=vec3(.9,.885,.84),ink=kind==0?milk:navy;
    float r=kind==0?.185:.22;
    if(kind==2){
     r=(.2+.17*seed)*(.78+.22*cos(5.*atan(f.y,f.x+.0001)));
     ink=seed>.62?vec3(.72,.12,.1):seed>.2?navy:vec3(.42,.5,.55);
    }
    float soft=min(aa,.2),mark=mix(kind==2?.2:.11,1.-smoothstep(r-.03-soft*.5,r+.03+soft*.5,length(f)),close);
    c=mix(kind==0?navy:milk,ink,mark)*col;
    c=c*L*(.78+.26*smoothstep(-1.,1.,n.y))+rim*.2*L+pow(clamp(dot(reflect(-v,n),normalize(vec3(.25,1.,.15))),0.,1.),34.)*.3*L;
   }else if(k==15)c*=L*(.7+.6*h21(floor(P.xz*90.)+floor(P.y*70.)));
   else{c*=.985+.03*vn(P.xz*17.+P.yy*13.);c*=L;}
   gl_FragColor=vec4(haze(c,P),1.);
  }`})
}
// 透ける面：1 ガラス、2 半球の蓋、3 足元の灯のにじみ、4 銅色の鎖幕、5 布。
export function clearMaterial(light,additive=false){
 const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:varying+air+noise+`
  uniform float captureFloor;
  varying vec2 kindOf;
  varying vec4 lit;
  void main(){
   if(P.y<captureFloor)discard;
   int k=int(kindOf.x+.5);
   vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
   if(dot(n,v)<0.)n=-n;
   vec2 fw=fwidth(U);
   float edge=pow(1.-clamp(dot(n,v),0.,1.),k==2?2.4:4.);
   vec3 L=lit.rgb*2.;
   vec4 c;
   if(k==1){
    vec3 r=reflect(-v,n);
    vec3 env=mix(vec3(.2,.185,.155),atmosphere(r),smoothstep(-.075,.23,r.y));
    c=vec4(mix(env,L*col,kindOf.y),mix(.055+.5*edge,.03+.3*edge,kindOf.y));
   }else if(k==2){
    float shine=pow(clamp(dot(reflect(-v,n),normalize(vec3(.25,1.,.1))),0.,1.),36.);
    c=vec4(vec3(.98,.92,.86)*(.75+.5*shine)*col,.05+.55*edge+.5*shine);
   }else if(k==3){
    float f=pow(clamp(1.-U.y,0.,1.),kindOf.y);
    c=vec4(col*f*smoothstep(0.,.04,U.x)*smoothstep(0.,.04,1.-U.x),1.);
   }else if(k==4){
    // 鎖は左右に振れる環の列。遠くでは平均の濃さへ寄せる。
    vec2 q=vec2(U.x/.0135,U.y/.021);
    float i=floor(q.x),z=abs(fract(q.y+mod(i,2.)*.5)-.5)*2.;
    float wire=1.-smoothstep(.12,.3,abs(fract(q.x)-.5-(z-.5)*.34));
    float detail=1.-smoothstep(.25,1.1,max(fw.x/.0135,fw.y/.021));
    float fold=.5+.5*sin(U.x*21.+sin(U.x*4.7)*1.6);
    float a=mix(.46,wire,detail);
    vec3 metal=col*(.55+.75*fold)*(.75+.5*mix(.5,z,detail));
    c=vec4((metal+vec3(.22,.13,.07)*edge)*L,clamp(a*kindOf.y,0.,1.));
   }else{
    float fold=.5+.5*sin(U.x*19.+sin(U.x*5.)*1.7);
    c=vec4(col*L*(.93+.07*fold),kindOf.y);
   }
   if(k!=3)c.rgb=haze(c.rgb,P);
   gl_FragColor=c;
  }`})
 m.uniforms=light.uniforms
 m.transparent=true;m.depthWrite=false
 if(additive){m.blending=T.AdditiveBlending;m.fragmentShader=m.fragmentShader.replace('gl_FragColor=c;','gl_FragColor=vec4(c.rgb*c.a,1.);')}
 return m
}
// 部屋の照明。位置は図面座標、届く距離はm。暖色の器具と窓明かりを分ける。
export function lighting(rooms){
 const made={}
 for(const [name,{ambient,lights=[],window=[]}] of Object.entries(rooms))made[name]={ambient,
  lights:lights.map(([X,Y,y,c,reach,down])=>{const [x,z]=at(X,Y);return {x,y,z,c,r:reach*reach,down}}),
  window:window.map(([X,Y,y,reach,gain=1])=>{const [x,z]=at(X,Y);return {x,y,z,r:reach*reach,gain}})}
 return (name,x,y,z,a,b,c)=>{
  const o=made[name],out=[...o.ambient,0]
  for(let i=0;i<3;i++)out[i]*=.93+.07*b
  for(const l of o.lights){
   const u=l.x-x,v=l.y-y,w=l.z-z,d=u*u+v*v+w*w+.0001,s=Math.sqrt(d)
   let k=Math.max(0,(u*a+v*b+w*c)/s)*.88+.12
   if(l.down){const e=v/s;k*=Math.max(0,Math.min(1,(e-l.down)/.22))}
   k/=1+d/l.r
   out[0]+=l.c[0]*k;out[1]+=l.c[1]*k;out[2]+=l.c[2]*k
  }
  for(const l of o.window){
   const u=l.x-x,v=l.y-y,w=l.z-z,d=u*u+v*v+w*w+.0001
   out[3]+=l.gain*(Math.max(0,(u*a+v*b+w*c)/Math.sqrt(d))*.8+.2)/(1+d/l.r)
  }
  return out
 }
}
export function batch(lamp){
 const pos=[],nor=[],uv=[],fin=[],col=[],lit=[],ix=[]
 let room='entry'
 const api={
  get count(){return ix.length/3},
  // 部屋名、または位置から部屋名（境目は[部屋,部屋,割合]）を返す関数。
  in(name){room=name;return api},
  boost:null,
  // 頂点を1つ置く。色は表示色、光は部屋の照明から決まる。
  v(p,n,t,m){
   pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);uv.push(t[0],t[1]);fin.push(m.k,m.p??0)
   col.push(m.c[0],m.c[1],m.c[2])
   let l=m.light
   if(!l){
    const r=typeof room==='function'?room(p[0],p[2]):room
    if(typeof r==='string')l=lamp(r,...p,...n)
    else{const a=lamp(r[0],...p,...n),b=lamp(r[1],...p,...n);l=a.map((q,i)=>q+(b[i]-q)*r[2])}
    if(api.boost){const e=api.boost(p,n);for(let i=0;i<3;i++)l[i]+=e[i]}
   }
   lit.push(l[0],l[1],l[2],l[3]||0)
   return pos.length/3-1
  },
  tri(a,b,c){ix.push(a,b,c)},
  quad(p,n,t,m){
   const i=p.map((q,j)=>api.v(q,Array.isArray(n[0])?n[j]:n,t[j],m))
   ix.push(i[0],i[1],i[2],i[0],i[2],i[3])
  },
  // 曲線に沿う壁。towardは見える側の図面座標。
  wall(curve,y0,y1,toward,m,{dy=.55,off=0,step=11,raw=false,scale=1,lift}={}){
   const p=raw?curve:smooth(curve,step),n=side(p,toward),rows=Math.max(1,Math.round((y1-y0)/dy)),first=pos.length/3
   let s=0
   for(let i=0;i<p.length;i++){
    if(i)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])*.02127883
    const [x,z]=at(p[i][0],p[i][1]),o=typeof off==='function'?off(s):off
    for(let j=0;j<=rows;j++){
     const y=y0+(y1-y0)*j/rows+(lift?lift(i/(p.length-1)):0)
     api.v([x+n[i][0]*o,y,z+n[i][1]*o],[n[i][0],0,n[i][1]],[s*scale,y-y0],m)
    }
   }
   const w=rows+1
   for(let i=0;i<p.length-1;i++)for(let j=0;j<rows;j++){
    const a=first+i*w+j
    ix.push(a,a+w,a+w+1,a,a+w+1,a+1)
   }
   return {p,n,length:s}
  },
  // 水平面。格子で切り分け、照明の変化を頂点で受ける。
  level(poly,y,up,m,{cell=.62,angle=0,coord}={}){
   const w=poly.map(q=>at(q[0],q[1])),xs=w.map(q=>q[0]),zs=w.map(q=>q[1]),n=[0,up,0],ca=Math.cos(angle),sa=Math.sin(angle)
   const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
   const nx=Math.ceil((x1-x0)/cell),nz=Math.ceil((z1-z0)/cell),seen=new Map()
   const put=(x,z)=>{
    const id=Math.round(x*500)+','+Math.round(z*500)
    if(!seen.has(id))seen.set(id,api.v([x,y,z],n,coord?coord(x,z):[x*ca+z*sa,-x*sa+z*ca],m))
    return seen.get(id)
   }
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const a=x0+i*cell,b=z0+j*cell,q=clip(w,a,b,a+cell,b+cell)
    if(q.length<3)continue
    const flat=q.map(([x,z])=>new T.Vector2(x,z))
    for(const f of T.ShapeUtils.triangulateShape(flat,[]))ix.push(...f.map(k=>put(q[k][0],q[k][1])))
   }
  },
  // 穴のある水平面。長い辺から二つに割り、照明を受ける頂点を足す。
  pierced(poly,holes,y,up,m,size=1.1){
   const w=q=>{const [x,z]=at(q[0],q[1]);return new T.Vector2(x,z)},outer=poly.map(w),inner=holes.map(h=>h.map(w)),all=[...outer,...inner.flat()],seen=new Map()
   const put=p=>{const id=Math.round(p.x*500)+','+Math.round(p.y*500);if(!seen.has(id))seen.set(id,api.v([p.x,y,p.y],[0,up,0],[p.x,p.y],m));return seen.get(id)}
   const cut=(a,b,c)=>{
    const e=[a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)],k=e.indexOf(Math.max(...e))
    if(e[k]<size){ix.push(put(a),put(b),put(c));return}
    const [p,q,r]=[[a,b,c],[b,c,a],[c,a,b]][k],h=p.clone().add(q).multiplyScalar(.5);cut(p,h,r);cut(h,q,r)
   }
   for(const f of T.ShapeUtils.triangulateShape(outer,inner))cut(...f.map(i=>all[i]))
  },
  // 向きと傾きを持つ直方体。topとbottomで幅を変えると台形板になる。
  block(center,size,m,{yaw=0,pitch=0,roll=0,taper=1,grain}={}){
   const e=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).elements
   const turn=(x,y,z)=>[e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z]
   const [w,h,d]=size.map(q=>q/2),faces=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]]
   for(const f of faces){
    const a=f[0]?[0,0,-f[0]]:[f[2]||1,0,0],b=f[1]?[0,0,-f[1]]:[0,1,0],p=[],t=[]
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const q=[0,1,2].map(k=>f[k]+i*a[k]+j*b[k]),k=q[1]<0?taper:1
     const l=turn(q[0]*w*k,q[1]*h,q[2]*d)
     p.push([center[0]+l[0],center[1]+l[1],center[2]+l[2]])
     t.push(f[1]?[q[0]*w,q[2]*d]:f[0]?[q[2]*d,q[1]*h]:grain?[q[1]*h,q[0]*w]:[q[0]*w,q[1]*h])
    }
    api.quad(p,turn(...f),t,m)
   }
  },
  tube(a,b,r,m,sides=6){
   const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,q=d.map(x=>x/l)
   let u=Math.abs(q[1])>.9?[1,0,0]:[0,1,0]
   let s=cross(q,u);const sl=Math.hypot(...s);s=s.map(x=>x/sl);u=cross(s,q)
   const first=pos.length/3
   for(let i=0;i<=sides;i++){
    const g=2*Math.PI*i/sides,n=[0,1,2].map(k=>Math.cos(g)*s[k]+Math.sin(g)*u[k])
    for(const [p,j] of [[a,0],[b,l]])api.v([0,1,2].map(k=>p[k]+r*n[k]),n,[j,g*r],m)
   }
   for(let i=0;i<sides;i++){const j=first+2*i;ix.push(j,j+1,j+3,j,j+3,j+2)}
  },
  path(p,r,m,sides=6){for(let i=1;i<p.length;i++)api.tube(p[i-1],p[i],r,m,sides)},
  // 回転体。profileは[半径,高さ]の並び。strandsは籐の周方向の目数。
  lathe(c,profile,m,seg=18,{strands,tilt,squash=1}={}){
   const first=pos.length/3,w=profile.length
   let len=0
   const turn=tilt?(x,y,z)=>{const [ax,az,g]=tilt,cg=Math.cos(g),sg=Math.sin(g),d=x*ax+z*az;return [x+ax*(d*(cg-1)+y*sg),y*cg-d*sg,z+az*(d*(cg-1)+y*sg)]}:(x,y,z)=>[x,y,z]
   for(let j=0;j<w;j++){
    const [r,y]=profile[j],a=profile[Math.max(0,j-1)],b=profile[Math.min(w-1,j+1)]
    if(j)len+=Math.hypot(r-a[0],y-a[1])
    let nr=b[1]-a[1],ny=a[0]-b[0];const nl=Math.hypot(nr,ny)||1;nr/=nl;ny/=nl
    for(let i=0;i<=seg;i++){
     const g=2*Math.PI*i/seg,cs=Math.cos(g),sn=Math.sin(g),q=turn(r*cs,y,r*sn*squash),n=turn(nr*cs,ny,nr*sn)
     api.v([c[0]+q[0],c[1]+q[1],c[2]+q[2]],n,[strands?g*strands:g*Math.max(.05,r),len],m)
    }
   }
   for(let j=0;j<w-1;j++)for(let i=0;i<seg;i++){
    const a=first+j*(seg+1)+i
    ix.push(a,a+seg+1,a+seg+2,a,a+seg+2,a+1)
   }
  },
  ball(c,r,m,seg=14,from=0,to=Math.PI,opt){
   const rows=Math.max(3,Math.round(seg/2*(to-from)/Math.PI)),p=[]
   for(let j=0;j<=rows;j++){const g=from+(to-from)*j/rows;p.push([r*Math.sin(g),-r*Math.cos(g)])}
   api.lathe(c,p,m,seg,opt)
  },
  // zoneOf(x,y,z)で面を区画へ分け、区画ごとの形を返す。離れた部屋を個別に隠せる。
  pieces(zoneOf){
   const lists=new Map()
   for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,z=zoneOf?zoneOf((pos[a]+pos[b]+pos[c])/3,(pos[a+1]+pos[b+1]+pos[c+1])/3,(pos[a+2]+pos[b+2]+pos[c+2])/3):'all'
    if(!lists.has(z))lists.set(z,[]);lists.get(z).push(ix[i],ix[i+1],ix[i+2])
   }
   return [...lists].map(([zone,list])=>({zone,geometry:gather(list)}))
  },
  geometry(){return gather(ix)}
 }
 const byte=(a,n,k,pick)=>{
  const o=new Uint8Array(pick.length*4)
  pick.forEach((i,j)=>{for(let q=0;q<4;q++)o[j*4+q]=q<n?Math.max(0,Math.min(255,Math.round(a[i*n+q]*k*255))):255})
  return new T.BufferAttribute(o,4,true)
 }
 const real=(a,n,pick)=>{const o=new Float32Array(pick.length*n);pick.forEach((i,j)=>{for(let q=0;q<n;q++)o[j*n+q]=a[i*n+q]});return new T.BufferAttribute(o,n)}
 function gather(list){
  const to=new Int32Array(pos.length/3).fill(-1),pick=[],out=new Array(list.length)
  list.forEach((i,j)=>{if(to[i]<0){to[i]=pick.length;pick.push(i)}out[j]=to[i]})
  const g=new T.BufferGeometry()
  g.setAttribute('position',real(pos,3,pick));g.setAttribute('normal',real(nor,3,pick));g.setAttribute('uv',real(uv,2,pick));g.setAttribute('finish',real(fin,2,pick))
  g.setAttribute('color',byte(col,3,1,pick));g.setAttribute('lamp',byte(lit,4,.5,pick))
  g.setIndex(pick.length>65535?new T.Uint32BufferAttribute(out,1):new T.Uint16BufferAttribute(out,1))
  g.computeBoundingSphere()
  return g
 }
 return api
}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// 曲線の法線（会場座標のX・Z）。towardへ近い側を表にする。
export function side(p,toward){
 const w=p.map(q=>at(q[0],q[1])),n=w.map((_,i)=>{
  const a=w[Math.max(0,i-1)],b=w[Math.min(w.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  return [(b[1]-a[1])/l,-(b[0]-a[0])/l]
 })
 const t=at(...toward);let best=0,d=1e9
 for(let i=0;i<w.length;i++){const e=(w[i][0]-t[0])**2+(w[i][1]-t[1])**2;if(e<d){d=e;best=i}}
 const s=(t[0]-w[best][0])*n[best][0]+(t[1]-w[best][1])*n[best][1]<0?-1:1
 return n.map(q=>[q[0]*s,q[1]*s])
}
function clip(poly,x0,z0,x1,z1){
 let q=poly
 for(const [a,e,s] of [[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){
  const out=[]
  for(let i=0;i<q.length;i++){
   const p=q[i],r=q[(i+1)%q.length],u=s*(p[a]-e)>=0,v=s*(r[a]-e)>=0
   if(u)out.push(p)
   if(u!==v){const t=(e-p[a])/(r[a]-p[a]);out.push([p[0]+t*(r[0]-p[0]),p[1]+t*(r[1]-p[1])])}
  }
  q=out
  if(q.length<3)return []
 }
 const r=[]
 for(const p of q)if(!r.length||Math.hypot(p[0]-r.at(-1)[0],p[1]-r.at(-1)[1])>1e-4)r.push(p)
 while(r.length>2&&Math.hypot(r[0][0]-r.at(-1)[0],r[0][1]-r.at(-1)[1])<1e-4)r.pop()
 return r
}
export const seeded=n=>()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}
export {along,inside,F1}
