// L04 格納庫の専用部材。座標は館の (u,y,d)。u=正面の横、d=正面の外向き、奥は負。
// 27号棟の既設壁 mobility-gable.js と同じ原点と向き。単位 m。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
export const pose=[-579.94689,-680.955632,-.83082827,-.55652887]
const [px,pz,nx,nz]=pose
export const local=(x,z)=>[(x-px)*nz-(z-pz)*nx,(x-px)*nx+(z-pz)*nz]
export const world=(u,d,y=0)=>[px+u*nz+d*nx,y,pz-u*nx+d*nz]
export const RIDGE=-10.483,SLOPE=.2504,TOP=9.29
export const roofAt=u=>TOP-SLOPE*Math.abs(u-RIDGE)
// 面の種別。材質は1本で、種別ごとに館内の光と映り込みを変える。
export const K={paint:0,steel:1,wall:2,roof:3,floor:4,gloss:5,black:6,print:7,sky:8,lamp:9,cloth:10,rubber:11,screen:12,livery:13,duct:14,ink:15,inkLight:16}

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
export const vec={sub,add,cross,unit}
const rgb=c=>typeof c==='number'?[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]:c

export function parts(){
 const pos=[],nor=[],col=[],uv=[],kind=[],ix=[]
 function vertex(p,n,c,k,t){
  pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);col.push(c[0],c[1],c[2]);uv.push(t?t[0]:0,t?t[1]:0);kind.push(k)
  return pos.length/3-1
 }
 // 多角形。法線は並びの右ねじ。材質側は両面で、見えている側へ反転する。
 function face(pts,color,k=0,coords){
  const c=rgb(color)
  let n=[0,0,0]
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length]
   n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])
  }
  n=unit(n)
  const s=pts.map((p,i)=>vertex(p,n,c,k,coords?.[i]))
  for(let i=2;i<s.length;i++)ix.push(s[0],s[i-1],s[i])
 }
 // 軸に沿う箱。a〜b の範囲。
 function block(a,b,color,k=0,skip=''){
  const [x,y,z]=a,[X,Y,Z]=b
  if(!skip.includes('d'))face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],color,k)
  if(!skip.includes('b'))face([[X,y,z],[x,y,z],[x,Y,z],[X,Y,z]],color,k)
  if(!skip.includes('l'))face([[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]],color,k)
  if(!skip.includes('r'))face([[X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z]],color,k)
  if(!skip.includes('t'))face([[x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z]],color,k)
  if(!skip.includes('f'))face([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]],color,k)
 }
 // 二点を結ぶ角材。up は断面の h の向き。
 function beam(a,b,w,h,color,k=1,up=[0,1,0],caps=false){
  const t=unit(sub(b,a))
  let s=cross(t,up)
  if(Math.hypot(...s)<.01)s=cross(t,[1,0,0])
  s=unit(s);const v=cross(s,t)
  const at=(p,i,j)=>add(add(p,s,i*w/2),v,j*h/2)
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){const m=q[i],n=q[(i+1)%4];face([at(a,...m),at(a,...n),at(b,...n),at(b,...m)],color,k)}
  if(caps){face(q.map(m=>at(b,...m)),color,k);face([...q].reverse().map(m=>at(a,...m)),color,k)}
 }
 // 円筒・円錐。法線は滑らか。
 function tube(a,b,r,color,k=1,n=8,R=r,caps=true){
  const t=unit(sub(b,a));let s=cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0]);s=unit(s);const v=cross(t,s),c=rgb(color)
  const ring=[]
  for(let i=0;i<=n;i++){
   const g=i*2*Math.PI/n,o=[s[0]*Math.cos(g)+v[0]*Math.sin(g),s[1]*Math.cos(g)+v[1]*Math.sin(g),s[2]*Math.cos(g)+v[2]*Math.sin(g)]
   ring.push([vertex(add(a,o,r),o,c,k),vertex(add(b,o,R),o,c,k),o])
  }
  for(let i=0;i<n;i++){const [p,q]=ring[i],[m,l]=ring[i+1];ix.push(p,m,q,q,m,l)}
  if(caps)for(const [e,rr,g] of [[b,R,t],[a,r,[-t[0],-t[1],-t[2]]]]){
   if(rr<.004)continue
   const z=vertex(e,g,c,k),w=ring.map(([,,o])=>vertex(add(e,o,rr),g,c,k))
   for(let i=0;i<n;i++)ix.push(z,w[i],w[i+1])
  }
 }
 function path(points,r,color,k=1,n=6){for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,color,k,n)}
 // 格子状の点列をつなぐ曲面。法線は隣り合う点から平均。wrap で周方向を閉じる。
 function sheet(grid,color,k=0,wrap=false,coords){
  const N=grid.length,M=grid[0].length,base=pos.length/3
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
   const jm=wrap?(j-1+M-1)%(M-1):Math.max(0,j-1),jp=wrap?(j+1)%(M-1):Math.min(M-1,j+1)
   let du=sub(grid[Math.min(N-1,i+1)][j],grid[Math.max(0,i-1)][j]),dv=sub(grid[i][jp],grid[i][jm])
   let n=cross(du,dv)
   if(Math.hypot(...n)<1e-7){
    const o=i===0?1:N-2
    n=cross(sub(grid[Math.min(N-1,o+1)][j],grid[Math.max(0,o-1)][j]),sub(grid[o][jp],grid[o][jm]))
   }
   const c=typeof color==='function'?rgb(color(i,j)):rgb(color)
   vertex(grid[i][j],unit(n),c,k,coords?.(i,j))
  }
  for(let i=0;i<N-1;i++)for(let j=0;j<M-1;j++){
   const a=base+i*M+j,b=a+1,c=a+M,d=c+1
   ix.push(a,c,b,b,c,d)
  }
 }
 // 鉛直軸の回転体。[y,r] を下から上へ。
 function lathe(x,z,rows,color,k=0,n=16){
  sheet(rows.map(([y,r])=>Array.from({length:n+1},(_,j)=>{const g=-j*2*Math.PI/n;return [x+r*Math.cos(g),y,z+r*Math.sin(g)]})),color,k,true)
 }
 // 立てた印刷面。左下・右下の床位置と上下の高さ、原図の範囲。
 function poster(a,b,y,Y,tile,color=0xffffff,k=K.print,lean=0){
  const [s,t,S,V]=tile,n=[-(b[1]-a[1]),b[0]-a[0]],l=Math.hypot(...n)
  const o=[-n[0]/l*lean,-n[1]/l*lean]
  face([[a[0],y,a[1]],[b[0],y,b[1]],[b[0]+o[0],Y,b[1]+o[1]],[a[0]+o[0],Y,a[1]+o[1]]],color,k,[[s,V],[S,V],[S,t],[s,t]])
 }
 function mesh(material,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('sort04',new T.Float32BufferAttribute(kind,1))
  g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1))
  g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name=name;m.position.set(px,0,pz);m.rotation.y=Math.atan2(nx,nz)
  m.userData.group=24
  m.updateMatrixWorld()
  return m
 }
 return {face,block,beam,tube,path,sheet,lathe,poster,mesh,get count(){return ix.length/3}}
}

// 館内の光。幕屋根を透ける日中の光、側窓と戸口、夜は投光器。映り込みは同じ寸法の室形から求める。
export function hallMaterial(light,sheet){
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
  uniforms:{...light.uniforms,print04:{value:sheet},door04:{value:new T.Vector2(-15.65,-8.92)},slide04:{value:0}},
  vertexShader:'attribute float sort04;varying float part04;varying vec3 room04;varying vec3 face04;\n'+
   vert.replace('U=uv;','U=uv;part04=sort04;room04=position;face04=normal;'),
  fragmentShader:'varying float part04;varying vec3 room04;varying vec3 face04;\n'+varying+air+`
 uniform float captureFloor;
 uniform sampler2D print04;
 uniform vec2 door04;
 uniform float slide04;
 const float ridge=${RIDGE.toFixed(4)},pitch=${SLOPE.toFixed(4)},high=${TOP.toFixed(3)};
 float grain04(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float soft04(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(grain04(i),grain04(i+vec2(1,0)),f.x),mix(grain04(i+vec2(0,1)),grain04(i+vec2(1,1)),f.x),f.y);
 }
 // 周期線。幅は m。遠くでは面積の平均へ移す。
 float rule04(float x,float period,float width){
  float p=x/period,a=max(fwidth(p),.00001),w=width/period;
  float n=abs(fract(p+.5)-.5);
  return mix(clamp((w*.5-n)/a+.5,0.,1.),w,smoothstep(.25,.8,a));
 }
 // 館の座標から世界の向きへ。
 vec3 toWorld04(vec3 r){return vec3(r.x*(${nz.toFixed(8)})+r.z*(${nx.toFixed(8)}),r.y,-r.x*(${nx.toFixed(8)})+r.z*(${nz.toFixed(8)}));}
 vec3 toRoom04(vec3 r){return vec3(r.x*(${nz.toFixed(8)})-r.z*(${nx.toFixed(8)}),r.y,r.x*(${nx.toFixed(8)})+r.z*(${nz.toFixed(8)}));}
 vec3 outside04(vec3 ray){
  vec3 w=toWorld04(ray);
  vec3 c=atmosphere(normalize(vec3(w.x,max(w.y,.012),w.z)));
  return ray.y<0.?mix(vec3(.23,.235,.245)*mix(1.,.16,max(night,after)),c,exp(ray.y*30.)):c;
 }
 float span04(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*smoothstep(b+e,b-e,x);}
 // 戸口・側窓・妻窓・幕屋根・床までの距離を比べた簡略な室内の映り込み。
 vec3 around04(vec3 p,vec3 r,float blur){
  float on=max(night,after);
  float a=r.x>0.?(2.0-p.x)/max(r.x,.0001):(-22.98-p.x)/min(r.x,-.0001);
  float b=r.z>0.?(0.-p.z)/max(r.z,.0001):(-28.75-p.z)/min(r.z,-.0001);
  float s=p.x<ridge?-1.:1.;
  float side=r.y+pitch*s*r.x,c=(high-.1-pitch*s*(p.x-ridge)-p.y)/max(side,.0001);
  if(side<=0.)c=1e5;
  float other=r.y-pitch*s*r.x,e=(high-.1+pitch*s*(p.x-ridge)-p.y)/max(other,.0001);
  if(other<=0.)e=1e5;
  c=max(0.,min(c,e));
  float f=r.y<0.?-p.y/r.y:1e5;
  float t=min(min(max(a,0.),max(b,0.)),min(c,f));
  vec3 q=p+r*t;
  float soft=.015+blur*1.1;
  vec3 roof=mix(vec3(.93,.92,.85),vec3(.225,.21,.175),on),wall=mix(vec3(.77,.76,.715),vec3(.20,.185,.15),on);
  if(t==f)return mix(vec3(.47,.50,.50),vec3(.13,.13,.125),on);
  if(t==c){
   float k=smoothstep(.05+blur,.0,abs(fract(q.z/4.753+.5)-.5)*4.753-.05)+.7*smoothstep(.05+blur,.0,abs(fract((q.x-ridge)/2.527+.5)-.5)*2.527-.045);
   vec3 col=mix(roof,vec3(.07,.073,.08),min(.82,k)*(1.-.75*min(1.,blur)));
   vec2 lamp=vec2(abs(abs(q.x-ridge)-2.95),abs(fract(q.z/7.25+.969)-.5)*7.25);
   lamp.x=min(lamp.x,abs(abs(q.x-ridge)-8.7));
   return col+vec3(1.,.95,.83)*(.35+.65*on)*exp(-dot(lamp,lamp)*(blur>.3?1.2:7.));
  }
  float up=smoothstep(1.86+soft*.5,1.8-soft*.5,q.y);
  if(t==a){
   float w=mix(step(.055,fract((q.z+28.48)/2.3765))*step(fract((q.z+28.48)/2.3765),.945),.89,min(1.,blur*3.));
   w*=span04(q.y,3.83,5.02,soft*.5);
   return mix(mix(wall,wall*.72,up),outside04(r)*1.12,w);
  }
  if(r.z>0.){
   float w=span04(q.x,door04.x,door04.y,soft)*smoothstep(5.02+soft,5.02-soft,q.y);
   return mix(wall*.86,outside04(r),w);
  }
  float g=abs(q.x-(-10.62)),h=g<5.?6.97:5.95;
  float w=mix(step(fract((q.x+20.52)/2.51),.9),.84,min(1.,blur*3.))*span04(q.y,3.95,h,soft*.5)*smoothstep(9.9+soft,9.9-soft,g);
  return mix(mix(wall,wall*.72,up),outside04(r)*1.1,w);
 }
 // 戸口から差し込む直射。外の陽と同じ向きで、開口に当たる光線だけを通す。
 float beam04(vec3 p,vec3 n){
  vec3 s=toRoom04(sun);
  if(s.z<.02)return 0.;
  float t=-p.z/s.z;vec3 q=p+s*t;
  float e=.02+.012*t;
  float w=smoothstep(door04.x-e,door04.x+e,q.x)*smoothstep(door04.y+e,door04.y-e,q.x)*smoothstep(5.02+e,5.02-e,q.y);
  return w*sat(dot(n,s))*(1.-max(night,after));
 }
 void main(){
  if(P.y<captureFloor)discard;
  float on=max(night,after),k=part04;
  vec3 p=room04,N=normalize(face04),eye=toRoom04(normalize(cameraPosition-P));
  if(dot(N,eye)<0.)N=-N;
  float facing=sat(dot(N,eye)),fres=pow(1.-facing,5.);
  vec3 base=col,c;
  // 上からの拡散、床からの照り返し、戸口と窓の横の光。
  float in04=smoothstep(-26.,0.,p.z);
  float sky04=.5+.5*N.y;
  vec3 day=mix(vec3(.46,.475,.485),vec3(.93,.93,.90),sky04)+vec3(.13,.145,.165)*sat(N.z)*in04+.05*abs(N.x);
  day*=.94+.09*in04;
  vec3 lamps=mix(vec3(.21,.20,.18),vec3(.62,.59,.52),sat(.35+.65*N.y))+.07*abs(N.x);
  vec3 E=mix(day,lamps,on);
  float ground=1.-.24*exp(-3.4*max(0.,p.y))*(1.-sat(N.y));
  E*=ground;
  float sunHit=beam04(p,N);
  E+=sunHit*vec3(.56,.52,.45);
  if(k<.5){                                     // 塗装・樹脂
   c=base*E+.05*fres;
  }else if(k<1.5){                              // 塗装した鉄骨
   c=base*E*1.04+(.035+.20*fres)*around04(p,reflect(-eye,N),.6);
  }else if(k<2.5){                              // 外壁の裏面。約0.95mの継ぎ目。
   float run=abs(N.x)>abs(N.z)?p.z:p.x;
   float seam=rule04(run,.95,.016);
   c=base*(E*.93+.05)*(1.-.24*seam)*(.985+.03*soft04(vec2(run*.7,p.y*.5)));
   c+=mix(vec3(.05,.047,.035),vec3(0.),on)*smoothstep(1.,6.,p.y);
  }else if(k<3.5){                              // 透光する白い幕屋根。細い継ぎ目。
   float seam=max(rule04(p.z+.396,1.5843,.028),.8*rule04(p.z+.24,1.5843,.014));
   vec3 through=mix(vec3(.945,.935,.86),vec3(.93,.76,.60),dusk*.55);
   through*=.91+.06*soft04(p.xz*vec2(.42,.63))+.045*smoothstep(0.,12.,abs(p.x-ridge));
   vec3 lit=vec3(.30,.283,.236);
   vec2 lamp=vec2(min(abs(abs(p.x-ridge)-2.95),abs(abs(p.x-ridge)-8.7)),abs(fract(p.z/7.25+.969)-.5)*7.25);
   lit+=vec3(.21,.19,.145)*exp(-dot(lamp,lamp)*.9);
   c=mix(through,lit,on)*(1.-.21*seam);
  }else if(k<4.5){                              // 灰色の塗り床。弱い艶、機体下の陰。
   float mark=soft04(p.xz*vec2(.7,1.9))*.55+soft04(p.xz*vec2(5.1,3.7))*.27+soft04(p.xz*17.)*.18;
   c=base*(.93+.13*mark);
   float worn=smoothstep(.72,.86,soft04(p.xz*vec2(.31,.27)+4.7))*smoothstep(.45,.75,soft04(p.xz*vec2(2.2,.8)));
   c=mix(c,c*vec3(.94,.915,.86),worn*.55);
   vec2 q=(p.xz-vec2(-16.05,-16.55))/vec2(3.1,1.15);
   float shade=.36*exp(-dot(q,q)*1.1)+.12*exp(-dot((p.xz-vec2(-15.7,-16.55))/vec2(1.5,6.4),(p.xz-vec2(-15.7,-16.55))/vec2(1.5,6.4)));
   float wallShade=.20*exp(-1.6*min(p.x+22.95,min(2.0-p.x,p.z+28.7)));
   c*=E*(1.-shade*(1.-.35*on)-wallShade);
   vec3 r=reflect(-eye,N);
   r=normalize(r+vec3(soft04(p.xz*9.)-.5,0.,soft04(p.zx*8.)-.5)*.018);
   c=mix(c,around04(p,r,1.15)*mix(vec3(.96,.99,1.03),vec3(1.),on),(.05+.60*fres)*.66);
   // 戸口に近い床ほど、空の青い拡散光を受ける。
   c*=mix(mix(vec3(1.),vec3(.93,.985,1.05),in04*in04),vec3(1.),on);
  }else if(k<6.5){                              // 5 白い艶塗装と6 黒い風防。室内を映す。
   vec3 r=reflect(-eye,N);
   float f0=k<5.5?.055:.11;
   c=base*E+(f0+(1.-f0)*fres)*around04(p,r,.03);
   if(k>5.5)c+=.006;
  }else if(k<7.5){                              // 印刷板
   c=texture2D(print04,U).rgb*base*(E*.92+.05)+.025*fres;
  }else if(k<8.5){                              // 高窓。屋外の空だけが見える高さ。
   vec3 r=-eye;
   c=outside04(vec3(r.x,abs(r.y)+.02,r.z))*mix(1.04,.95,on);c=mix(c,vec3(.90,.955,1.),.38*(1.-on));
   c=mix(c,around04(p,reflect(-eye,N),.1),.05+.45*fres);
  }else if(k<9.5){                              // 投光器の発光面
   c=vec3(1.42,1.36,1.21)*mix(1.,.94,on);
  }else if(k<10.5){                             // 幕と帯の布。文字と地色は原図から。
   float fold=.045*sin(p.x*2.3+p.z*2.9+.7*sin(p.y*1.3))+.02*sin(p.x*7.+p.z*8.1);
   vec3 cloth=U.x>0.?texture2D(print04,U).rgb:vec3(1.);
   c=cloth*base*E*(.97+fold);
  }else if(k<11.5){                             // ゴム・黒い樹脂
   c=base*E+(.015+.10*fres)*around04(p,reflect(-eye,N),.8);
  }else if(k<12.5){                             // 大型画面。三枚の静止画を順に示す。
   vec2 st=U;
   if(U.x<.5)st.y+=slide04*.22265625;
   c=texture2D(print04,st).rgb*mix(.95,.80,on);
   c+=(.03+.5*fres)*around04(p,reflect(-eye,N),.02)*.55;
  }else if(k<13.5){                             // 機体。側面から見た塗り分けを原図から投影。
   vec4 paint=texture2D(print04,U);
   vec3 r=reflect(-eye,N);
   float dark=1.-smoothstep(.18,.45,dot(paint.rgb,vec3(.33)));
   float f0=mix(.05,.13,dark);
   // 前の風防の上半分は、写真では幕屋根と梁をはっきり映す。
   f0=mix(f0,.36,dark*smoothstep(-15.02,-14.72,p.x)*smoothstep(1.02,1.34,p.y));
   c=paint.rgb*E+(f0+(1.-f0)*fres)*around04(p,r,.03);
  }else if(k<14.5){                             // 亜鉛鉄板の風管
   c=base*E*(.96+.07*soft04(p.zy*vec2(3.1,2.3)))+(.10+.3*fres)*around04(p,reflect(-eye,N),.7);
  }else{                                        // 塗装面に載る文字。地色の画素は捨て、下の塗装を見せる。
   vec3 ink=texture2D(print04,U).rgb;
   if(k<15.5?min(ink.r,min(ink.g,ink.b))>.62:ink.r<.45)discard;
   c=ink*E+(.05+.95*fres)*around04(p,reflect(-eye,N),.03);
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 return material
}
