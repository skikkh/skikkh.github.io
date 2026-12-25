// P14 ロボット＆モビリティステーション。2025年6月（4日・24日の実写）を基準にした一般公開室。
// 入口は正面から見て左、出口は右。運用室は位置が確認できないため、扉も通路も設けない。
import * as T from './lib/three.module.min.js'
import {X0,Z0,NX,NZ,toWorld,toLocal,FLOOR,ARC,LEFT,RIGHT,FRONT,NICHE,BACK,DECK,DOORS,arc,outline,lamps,layLamps,floorShade,builder} from './hall-p14-kit.js'
import {printRects,layPrints,printer} from './hall-p14-print.js'
import {drawMural} from './hall-p14-mural.js'
import {solids,layProps,buildProps,inDemo} from './hall-p14-props.js'
const EYE=1.67,GAP=.27,HEAD=2.979
const wallWhite=[.80,.785,.755],black=[.018,.018,.02],zinc=[.36,.365,.37]
// 床の右端と左端。奥の円弧と正面側の袖をつなぐ。
const [endU,endV]=arc(ARC.s1)
const rightAt=v=>v<endV?33.62+(endU-33.62)*(v-FRONT)/(endV-FRONT):ARC.u+Math.sqrt(Math.max(0,ARC.r**2-(v-ARC.v)**2))
const leftAt=v=>v>20.66?ARC.u-Math.sqrt(Math.max(0,ARC.r**2-(v-ARC.v)**2)):LEFT

function room(b,lite){
 const up=[0,1,0],step=lite?.3:.15,wall=lite?.6:.24
 const level=(n,h0,h1)=>Math.max(1,Math.ceil((h1-h0)/(lite?.7:.32)))
 function ground(v0,v1,lo,hi){
  const rows=Math.ceil((v1-v0)/step),cols=Math.ceil((hi((v0+v1)/2)-lo((v0+v1)/2))/step),start=[]
  for(let j=0;j<=rows;j++){
   const v=v0+(v1-v0)*j/rows,a=lo(v),e=hi(v)
   for(let i=0;i<=cols;i++){const u=a+(e-a)*i/cols,k=floorShade(u,v);start.push(b.vert(u,FLOOR,v,...up,[k,k,k],u,v,3,.2))}
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*(cols+1)+i;b.tri(start[k],start[k+cols+2],start[k+1]);b.tri(start[k],start[k+cols+1],start[k+cols+2])}
 }
 ground(NICHE,FRONT,()=>LEFT,()=>28.3)
 ground(FRONT,20.748,leftAt,rightAt)
 for(const [a,e] of DOORS)ground(2.02,FRONT,()=>a,()=>e)
 const plane=(a,e,h0,h1,n,rgb=wallWhite)=>b.quad(rgb,[[a[0],h0,a[1]],[e[0],h0,e[1]],[e[0],h1,e[1]],[a[0],h1,a[1]]],{n,nx:Math.max(1,Math.ceil(Math.hypot(e[0]-a[0],e[1]-a[1])/wall)),ny:level(0,h0,h1)})
 // 左壁は折板まで立ち上がる。円弧の壁は4.3mで止まり、その奥に暗い天井裏が見える。
 plane([LEFT,NICHE],[LEFT,BACK],0,DECK,[1,0,0])
 plane([LEFT,NICHE],[28.3,NICHE],0,DECK,[0,0,1])
 plane([28.3,NICHE],[28.3,FRONT],0,DECK,[-1,0,0])
 let u=28.3
 for(const [a,e] of [...DOORS,[RIGHT,RIGHT]]){plane([u,FRONT],[a,FRONT],0,DECK,[0,0,1]);if(a<e)plane([a,FRONT],[e,FRONT],HEAD,DECK,[0,0,1]);u=e}
 // 出入口の壁厚。既設の奥行きと室内の仕上げをつなぐ。
 for(const [a,e] of DOORS){
  for(const [x,n] of [[a,1],[e,-1]])b.quad(wallWhite,[[x,0,2.0],[x,0,FRONT],[x,HEAD,FRONT],[x,HEAD,2.0]],{n:[n,0,0]})
  b.quad(wallWhite,[[a,HEAD,2.0],[e,HEAD,2.0],[e,HEAD,FRONT],[a,HEAD,FRONT]],{n:[0,-1,0]})
 }
 plane([33.62,FRONT],[endU,endV],0,ARC.h,[-1,0,0])
 const n=Math.ceil((ARC.s1-ARC.s0)/(lite?.5:.28)),rows=lite?7:15,first=b.count
 for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
  const s=ARC.s0+(ARC.s1-ARC.s0)*i/n,[x,z]=arc(s),t=s/ARC.r;b.vert(x,ARC.h*j/rows,z,-Math.sin(t),0,-Math.cos(t),wallWhite)
 }
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=first+j*(n+1)+i;b.tri(k,k+1,k+n+2);b.tri(k,k+n+2,k+n+1)}
 for(let i=0;i<n;i++){const p=i=>ARC.s0+(ARC.s1-ARC.s0)*i/n,[a,c]=arc(p(i)),[e,f]=arc(p(i+1)),[g,h]=arc(p(i+1),-.1),[k,l]=arc(p(i),-.1);b.quad(wallWhite,[[a,ARC.h,c],[e,ARC.h,f],[g,ARC.h,h],[k,ARC.h,l]],{n:up})}
 // 円弧の壁の上から見える、外装側の暗い面。
 const dark=[.035,.035,.038]
 plane([RIGHT,FRONT],[RIGHT,BACK],3.9,DECK,[-1,0,0],dark);plane([LEFT,BACK],[RIGHT,BACK],3.9,DECK,[0,0,-1],dark)
}

function ceiling(b,lite){
 const deck=[.66,.66,.65],shade=[.22,.22,.225],w=RIGHT-LEFT
 // 折板。溝は奥へ通る。山と谷の明暗を面で分ける。
 const n=lite?20:40,pitch=w/n
 for(let i=0;i<n;i++){
  const u=LEFT+i*pitch,h=DECK
  b.quad(deck,[[u,h,NICHE],[u+pitch*.45,h,NICHE],[u+pitch*.45,h,BACK],[u,h,BACK]],{n:[0,-1,0],ny:lite?6:14})
  b.quad(shade,[[u+pitch*.45,h,NICHE],[u+pitch*.55,h+.085,NICHE],[u+pitch*.55,h+.085,BACK],[u+pitch*.45,h,BACK]],{n:[-.7,-.7,0]})
  b.quad([.44,.44,.435],[[u+pitch*.55,h+.085,NICHE],[u+pitch*.9,h+.085,NICHE],[u+pitch*.9,h+.085,BACK],[u+pitch*.55,h+.085,BACK]],{n:[0,-1,0],ny:lite?3:7})
  b.quad(shade,[[u+pitch*.9,h+.085,NICHE],[u+pitch,h,NICHE],[u+pitch,h,BACK],[u+pitch*.9,h+.085,BACK]],{n:[.7,-.7,0]})
 }
 // 黒いラチス母屋と大梁。写真の見え掛かりから母屋は約1.2m間隔、大梁は奥行き方向。
 for(let v=1.1;v<BACK;v+=1.2){
  b.box(black,(LEFT+RIGHT)/2,DECK-.09,v,w,.05,.07);b.box(black,(LEFT+RIGHT)/2,DECK-.38,v,w,.035,.05)
  if(!lite||Math.round(v/1.2)%2)for(let u=LEFT+.1,i=0;u<RIGHT-.3;u+=.3,i++)b.rod(black,[u,DECK-(i%2?.08:.36),v],[u+.3,DECK-(i%2?.36:.08),v],.011,{n:lite?3:4})
 }
 for(const u of [26.6,29.4,32.2,35]){
  for(const h of [DECK-.56,DECK-.17])b.box(black,u,h,(NICHE+BACK)/2,.19,.022,BACK-NICHE);b.box(black,u,DECK-.55,(NICHE+BACK)/2,.03,.4,BACK-NICHE)
 }
 // 銀色の保温管3本と、奥で折れる横引き。固定帯と吊り材を付ける。
 const silver=[.63,.64,.65]
 for(const [u,r] of [[30.2,.062],[30.6,.075],[31.0,.062]]){
  const end=14+(u-30.2)*.55
  b.rod(silver,[u,5.9,.4],[u,5.9,end],r,{n:lite?6:10,gloss:1.7});b.ball(silver,u,5.9,end,r*1.12,r*1.12,r*1.12,{n:8,rows:4,gloss:1.7})
  b.rod(silver,[u,5.9,end],[u<30.5?25.9:u<30.9?27.3:32.9,5.9,end],r,{n:lite?6:10,gloss:1.7})
  for(let v=1;v<end;v+=1.7){b.rod(zinc,[u,5.9,v-.018],[u,5.9,v+.018],r+.007,{n:lite?6:10,gloss:1.4,caps:true});b.rod(black,[u,5.9,v],[u,DECK-.05,v],.006,{n:3})}
 }
 for(const [u,v] of [[27.4,12.2],[32.3,10.3],[27.4,17.3],[32.4,17]])cassette(b,u,v)
 // 照明用の黒い配管と灯具。左壁沿い、円弧沿い、室内を渡る吊り管。
 const pipe=(list)=>b.chain(black,list.map(([u,v])=>[u,5.67,v]),.024,{n:lite?4:6})
 pipe([[25.3,1],[25.3,20.2]]);pipe(Array.from({length:lite?14:26},(_,i,k=lite?13:25)=>arc(-.9+22.7*i/k,1.18)))
 for(const v of [4.6,7.4,11.5,13.7,16.8])pipe([[25.3,v],[Math.min(rightAt(v)-1.2,34.6),v]])
 for(const u of [28.6,31.3,33.6])pipe([[u,2.6],[u,17.6]])
 for(let v=2.4;v<20;v+=2.4)for(const u of [25.3,28.6,31.3])b.rod(black,[u,5.67,v],[u,DECK-.04,v],.007,{n:3})
 for(const l of lamps){
  const [u,y,v]=l.p,e=t=>[u+l.d[0]*t,y+l.d[1]*t,v+l.d[2]*t]
  b.box(black,u,y+.03,v,.045,.1,.1);b.rod(black,e(-.03),e(.19),.047,{n:lite?6:10,caps:true})
  b.rod([.09,.085,.08],e(.189),e(.196),.041,{n:lite?6:10,caps:true});b.rod([1.75,1.6,1.32],e(.19),e(.198),.03,{n:lite?6:10,caps:true,kind:2})
 }
 // 円盤形の感知器と小型機器。
 for(const [u,v] of [[26.4,5.2],[33.1,5.8],[29.3,9.4]]){b.rod([.55,.54,.5],[u,5.98,v],[u,6.09,v],.12,{n:12,caps:true});b.rod(black,[u,6.09,v],[u,DECK,v],.009,{n:3})}
}
function cassette(b,u,v){
 const cream=[.74,.73,.69],dark=[.06,.06,.06]
 b.box([.31,.32,.33],u,5.33,v,.86,.27,.86,{gloss:1.2});b.box(cream,u,5.285,v,.96,.045,.96,{bevel:.018})
 b.box([.36,.36,.35],u,5.279,v,.54,.008,.54);for(let i=0;i<9;i++)b.box(cream,u,5.27,v-.24+i*.06,.52,.009,.021)
 for(const s of [-1,1]){b.box(dark,u+s*.36,5.279,v,.05,.008,.62);b.box(dark,u,5.279,v+s*.36,.62,.008,.05);b.box(cream,u+s*.385,5.272,v,.026,.012,.6);b.box(cream,u,5.272,v+s*.385,.6,.012,.026)}
 for(const a of [-1,1])for(const c of [-1,1])b.rod(black,[u+a*.4,5.6,v+c*.4],[u+a*.4,DECK,v+c*.4],.006,{n:3})
}

function surface(light,map,clear){
 return new T.ShaderMaterial({
  side:T.DoubleSide,transparent:clear,depthWrite:!clear,
  uniforms:{paper:{value:map},night:light.uniforms.night||{value:0},captureFloor:light.uniforms.captureFloor||{value:-1000}},
  vertexShader:`
   attribute vec3 tone;
   attribute vec4 mark;
   varying vec3 P,N,C,L;
   varying vec4 M;
   void main(){
    vec4 w=modelMatrix*vec4(position,1.);
    P=w.xyz;L=position;N=mat3(modelMatrix)*normal;C=tone;M=mark;
    gl_Position=projectionMatrix*viewMatrix*w;
   }`,
  fragmentShader:`
   uniform sampler2D paper;
   uniform float night,captureFloor;
   varying vec3 P,N,C,L;
   varying vec4 M;
   float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
   float side(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(d.y,-d.x));}
   // 濃灰の波形の右端。実写の床から拾った点をつなぐ。
   float wave(float v){
    vec2 k[8];k[0]=vec2(26.82,10.25);k[1]=vec2(26.88,11.1);k[2]=vec2(26.92,11.79);k[3]=vec2(26.93,12.25);k[4]=vec2(26.85,12.55);k[5]=vec2(26.61,12.88);k[6]=vec2(26.17,13.14);k[7]=vec2(25.63,13.07);
    float u=26.82;
    for(int i=0;i<6;i++){float t=clamp((v-k[i].y)/(k[i+1].y-k[i].y),0.,1.);if(v>k[i].y)u=mix(k[i].x,k[i+1].x,t);}
    return u;
   }
   // 室内の映り込み。黒い天井、白い壁、列になった灯具。
   vec3 room(vec3 r){
    vec3 c=mix(vec3(.29,.285,.275),vec3(.045,.045,.05),smoothstep(.12,.55,r.y));
    c=mix(c,vec3(.33,.33,.325),1.-smoothstep(-.5,-.05,r.y));
    vec2 q=r.xz/max(r.y,.08)*2.1;q=abs(fract(q)-.5);
    return c+vec3(1.9,1.75,1.5)*step(.3,r.y)*(1.-smoothstep(.05,.13,length(q)));
   }
   void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(N),eye=normalize(cameraPosition-P);
    if(dot(n,eye)<0.)n=-n;
    float u=L.x,v=-L.z,day=1.-night,kind=floor(M.z+.5),a=1.;
    vec3 c=C;
    // 日中だけ二つの開口から屋外光が差す。
    float door=1.-min(smoothstep(.6,1.7,abs(u-29.6)),smoothstep(.6,1.7,abs(u-32.19)));
    float spill=day*door*exp(-max(v-1.9,0.)*.62)*(.35+.65*max(n.y,0.)+.25*abs(n.z));
    if(kind>.5&&kind<1.5||kind>3.5&&kind<4.5)c*=pow(texture2D(paper,M.xy).rgb,vec3(2.2));
    else if(kind>4.5&&kind<5.5)c*=pow(texture2D(paper,M.xy).rgb,vec3(2.2));
    else if(kind>2.5&&kind<3.5){
     vec2 p=M.xy;float w=max(fwidth(p.x),fwidth(p.y))+.004;
     vec3 pale=vec3(.67,.665,.65),mid=vec3(.465,.462,.45),deep=vec3(.185,.188,.195);
     vec3 base=pale;
     base=mix(base,mid,1.-smoothstep(-w,w,length(p-vec2(23.6,11.66))-5.44));
     float e=p.y>10.25&&p.y<13.14?p.x-wave(p.y):p.y>=13.14?p.y-13.14+max(0.,p.x-26.17):p.x-26.82-(10.25-p.y)*.05;
     e=max(e,length(p-vec2(23.6,11.66))-5.44);
     base=mix(base,deep,1.-smoothstep(-w,w,e));
     // 6月24日に見えた奥の中灰色。輪郭は3点からの折れ線、見えない奥側は壁まで延長した推定。
     float f=max(p.y<17.06?side(p,vec2(30.66,15.75),vec2(31.32,17.06)):side(p,vec2(31.32,17.06),vec2(32.06,18.63)),15.75-p.y);
     base=mix(base,vec3(.395,.395,.39),(1.-smoothstep(-w,w,f))*step(15.7,p.y));
     float g=noise(p*3.1)*.6+noise(p*17.)*.25+hash(floor(p*210.))*.15;
     c*=base*(.965+.07*g);
     float fres=.035+.32*pow(1.-max(dot(n,eye),0.),4.);
     vec3 r=reflect(-eye,n);r.xz+=(noise(p*6.)-.5)*.05;
     c+=room(normalize(r))*fres*.55;
    }
    else if(kind>5.5){vec2 q=L.xz;float g=noise(q*vec2(170.,210.))*.55+noise(q*vec2(420.,390.))*.3+noise(q*9.)*.25,near=exp(-length(cameraPosition-P)*.12);c*=mix(1.,.45+g*1.05,near);}
    c*=1.+spill*vec3(.92,1.,1.12);
    if(kind<2.5&&M.w>.001||kind>3.5&&M.w>.001){
     vec3 r=reflect(-eye,n);float f=pow(1.-max(dot(n,eye),0.),5.);
     if(M.w>1.)c=c*.42+C/max(.18,max(C.r,max(C.g,C.b)))*room(r)*min(M.w-1.,1.)*max(C.r,.35);
     else c+=room(r)*(.04+.62*f)*M.w;
    }
    ${clear?'a=.09+.55*pow(1.-max(dot(n,eye),0.),3.);c=room(reflect(-eye,n))*.8+C*.25;a=max(a,M.w-1.);':''}
    gl_FragColor=vec4(max(c,vec3(0.)),a);
   }`
 })
}

function threshold(list){
 // 既設の開口には館内を作る前の仮の奥板と天井板がある。館内が見える間だけ畳み、離脱時に元へ戻す。
 let saved=null
 const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),none=new T.Matrix4().makeScale(0,0,0)
 const goal=[]
 for(const u of [29.5989,32.1911])goal.push([u,1.4895,-3.234,2.3634,2.979],[u,2.886,-2.592,2.2154,.034])
 return {
  open(root){
   if(saved)return
   const group=root?.getObjectByName('庇と入口　P14');if(!group)return
   saved=[]
   group.traverse(o=>{
    if(!o.isInstancedMesh)return
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m);m.decompose(p,q,s)
     if(goal.some(g=>Math.abs(p.x-g[0])<.03&&Math.abs(p.y-g[1])<.03&&Math.abs(p.z-g[2])<.03&&Math.abs(s.x-g[3])<.03&&Math.abs(s.y-g[4])<.03)){saved.push([o,i,m.clone()]);o.setMatrixAt(i,none);o.instanceMatrix.needsUpdate=true}
    }
   })
  },
  close(){
   if(!saved)return
   for(const [o,i,k] of saved){o.setMatrixAt(i,k);o.instanceMatrix.needsUpdate=true}
   saved=null
  },
  get count(){return saved?.length||0}
 }
}

// 歩行。壁から体の幅を空け、什器の周囲と実演区画の帯の内側へは入れない。
const shape=outline(.5)
function wallGap(u,v){
 let inside=false,best=1e9
 for(let i=0,j=shape.length-1;i<shape.length;j=i++){
  const [a,b]=shape[i],[c,d]=shape[j],x=c-a,y=d-b
  if(b>v!==d>v&&u<x*(v-b)/y+a)inside=!inside
  const t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y||1)));best=Math.min(best,(u-a-x*t)**2+(v-b-y*t)**2)
 }
 return inside?Math.sqrt(best):-Math.sqrt(best)
}
export function walk(u,v){
 if(u<24.2||u>36.8||v<-1.05||v>26)return
 const door=DOORS.some(([a,b])=>u>a+.26&&u<b-.26)
 if(door&&v<1.95)return 0
 if(v<0)return
 if(!(door&&v<2.45)&&wallGap(u,v)<GAP||inDemo(u,v))return false
 for(const [a,b,w,d,t] of solids){
  const x=u-a,z=v-b,c=Math.cos(t),s=Math.sin(t),p=Math.max(0,Math.abs(x*c-z*s)-w*.5),q=Math.max(0,Math.abs(x*s+z*c)-d*.5)
  if(p*p+q*q<.0484)return false
 }
 return FLOOR
}
export function installHall({meshes,light,mobile}){
 layPrints();layProps();layLamps()
 const map=printer(mobile),solid=builder(),clear=builder(),R=name=>printRects[name].uv
 room(solid,mobile);ceiling(solid,mobile);drawMural(solid,mobile);buildProps(solid,clear,R,mobile)
 const added=[solid,clear].map((b,i)=>{
  const mesh=new T.Mesh(b.geometry(),surface(light,map,!!i))
  mesh.name='P14　館内'+(i?'　透明部':'');mesh.position.set(X0,0,Z0);mesh.rotation.y=Math.atan2(NX,NZ);mesh.updateMatrixWorld()
  mesh.renderOrder=i?3:0;meshes.push(mesh)
  return mesh
 })
 const door=threshold(),[x,z]=toWorld(30.9,2)
 let near=true
 return {
  floor(px,pz,eyeY){
   if(eyeY-EYE>2.4||eyeY-EYE< -1.5)return
   const [u,v]=toLocal(px,pz)
   return walk(u,v)
  },
  update(camera){
   const d=Math.hypot(camera.position.x-x,camera.position.z-z)
   if(near?d>74:d<66)near=!near
   for(const m of added)m.visible=near
   if(near)door.open(added[0].parent);else door.close()
  },
  dispose(){door.close();map.dispose()}
 }
}
