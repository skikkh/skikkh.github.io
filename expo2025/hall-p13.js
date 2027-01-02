// P13 フェスティバル・ステーションの来場者区画。棟47の近景と一緒に取り付け、離れると解放する。
// 立体は正面側へ近づいてから数回に分けて組み、隣館だけを見ている間は作らない。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {X0,Z0,YAW,FL,FACE,HALF,ENTRY,CABINS,VEIL,hallFloor,toHall,seats} from './hall-p13-plan.js'
import {kit} from './hall-p13-kit.js'
import {shell,frames,openings,veil,stalls,houseLights,entrance} from './hall-p13-room.js'
import {stage,towers,rig,desk,chains,chair,haze} from './hall-p13-stage.js'
import {cabins,cabinDoors,openEntries} from './hall-p13-cabin.js'

const SHOW=44,HIDE=52,FINE=22
// 平時の客席灯が基本。240秒ごとに80秒だけ、仕込み写真の青い舞台照明へ替わる。公演の進行ではない。
const CYCLE=240,CUE=150,END=230,FADE=5
export function cueAt(seconds){
  const t=((seconds%CYCLE)+CYCLE)%CYCLE,v=Math.max(0,Math.min(1,(t-CUE)/FADE,(END-t)/FADE))
  return v*v*(3-2*v)
}
const vertex=`
attribute vec4 tone,glow;
varying vec3 P,L,N,C,S;
varying vec2 K;
void main(){
  vec4 q=vec4(position,1.);
  vec3 n=normal;
  vec4 g=glow*4.;
  #ifdef USE_INSTANCING
    q=instanceMatrix*q;
    n=mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    g.rgb*=instanceColor;
  #endif
  L=q.xyz;
  vec4 world=modelMatrix*q;
  P=world.xyz;
  N=mat3(modelMatrix)*n;
  C=tone.rgb;S=g.rgb;K=vec2(tone.a*255.,g.a);
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const head=`
float sq(float x){return x*x;}
varying vec3 P,L,N,C,S;
varying vec2 K;
uniform float captureFloor,cue;
`
// 微分は全て分岐の前で取る。WebGPUへ変換しても同じ結果になるようにする。
const solid=head+air+`
float grit(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float drift(vec2 p){
  vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  return mix(mix(grit(i),grit(i+vec2(1.,0.)),f.x),mix(grit(i+vec2(0.,1.)),grit(i+1.),f.x),f.y);
}
float seam(float x,float w,float px){
  float a=abs(fract(x+.5)-.5);
  return (1.-smoothstep(w,w+max(px,.0005),a))*min(1.,w*2./max(px,.0005)+.1);
}
// 仕込み写真の青い霞。視線が舞台の上を通る長さを三点で拾う。
vec3 smoke(vec3 p){
  vec3 w=cameraPosition-vec3(${X0},${FL},${Z0}),o=vec3(w.x*.84179-w.z*.5398052,w.y,w.x*.5398052+w.z*.84179),d=p-o;
  d+=(1.-step(1e-4,abs(d)))*1e-4;
  vec3 a=(vec3(9.2,.9,-7.)-o)/d,b=(vec3(15.6,5.6,7.)-o)/d,lo=min(a,b),hi=max(a,b);
  float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(min(hi.x,hi.y),min(hi.z,1.)),run=max(0.,t1-t0)*length(d);
  vec3 sum=vec3(0.);
  for(int i=0;i<3;i++){
    vec3 q=o+d*mix(t0,t1,(float(i)+.5)/3.);
    float body=exp(-q.z*q.z/22.)*exp(-sq((q.y-2.5)/2.1));
    float white=exp(-sq((q.z+2.2-(2.6-q.y)*.75)/1.5)-sq((q.y-2.5)/1.5));
    sum+=vec3(.045,.19,.80)*body+vec3(.42,.50,.42)*white;
  }
  return sum*run*.052;
}
void main(){
  vec3 wide=fwidth(L);
  if(P.y<captureFloor)discard;
  vec3 n=normalize(N),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float kind=floor(K.x+.5),nv=clamp(dot(n,eye),0.,1.),day=(1.-night)*(1.-.82*after)*(1.-.4*dusk);
  float across=abs(n.x*.84179-n.z*.5398052)>.5?L.z:L.x,span=max(wide.x,wide.z);
  vec3 lamp=mix(vec3(1.,.955,.875)*K.y,S,cue),c=C;
  // 日中だけ、開いた入口①②から外光が前室の床と区画へ届く。
  float reach=max(0.,54.9-L.x);
  float door=max(exp(-sq((L.z+8.165)/(1.5+reach*.24))),exp(-sq((L.z-8.025)/(1.5+reach*.24))));
  float inside=step(L.x,54.95);
  lamp+=inside*day*door*exp(-reach*.21)*vec3(.62,.67,.72)*(.35+.65*max(n.y,0.));
  // 広場のブースはガラス越しに外光が回る。扉の外面は庇の陰。
  lamp+=step(58.,L.x)*day*vec3(.20,.22,.24);
  float porch=step(54.95,L.x)*step(L.x,56.);
  if(kind<5.5||kind>6.5)lamp=mix(lamp,mix(vec3(.13,.125,.13),vec3(.60,.63,.67),day),porch);
  vec3 r=reflect(-eye,n);
  // 灯りの付いた天井と、青い舞台の側をぼかした映り込み。
  vec3 mirror=mix(vec3(.055,.055,.06)+.20*smoothstep(.35,1.,r.y),vec3(.012,.022,.07)+vec3(.05,.17,.80)*smoothstep(.0,.95,-(r.x*.84179-r.z*.5398052))*smoothstep(-.1,.35,r.y)*step(L.x,36.7),cue);
  if(kind<.5)c*=lamp;
  else if(kind<1.5){
    // 灰色の塗り床。写真では継ぎ目が目立たず、舞台の光を鈍く返す。
    float mark=.90+.13*drift(L.xz*.55)+.07*(drift(L.xz*7.)-.5)*(1.-smoothstep(.02,.16,span));
    c*=lamp*mark;
    c+=mirror*(.05+.62*pow(1.-nv,3.));
  }else if(kind<2.5){
    // 襞のある幕。遠くでは平均の明るさへ寄せる。
    float phase=across*31.+1.3*sin(across*2.7+L.y*.13)+.7*sin(across*7.1),fade=1.-smoothstep(.02,.11,span);
    float fold=sin(phase),deep=.72+fade*(.30*fold+.10*sin(phase*2.3+1.));
    c*=lamp*deep*(.86+.14*smoothstep(0.,.5,L.y));
    c+=C*lamp*.55*pow(1.-nv,3.);
  }else if(kind<3.5){
    // 約0.6m幅の金属壁。縦の継ぎ目だけに影が入る。
    c*=lamp*(1.-.42*seam(across/.6,.011,span/.6))*(.97+.05*drift(vec2(floor(across/.6),2.)));
  }else if(kind<4.5){
    // 折板の屋根。0.42mごとの台形の山。
    float w=fract(L.x/.42),fade=1.-smoothstep(.10,.42,wide.x/.42);
    float slope=smoothstep(.0,.05,w)*(1.-smoothstep(.20,.25,w))-smoothstep(.50,.55,w)*(1.-smoothstep(.70,.75,w)),low=smoothstep(.70,.76,w)*(1.-smoothstep(.96,1.,w));
    c*=lamp*(1.+fade*(-.42*slope*sign(eye.x*.84179-eye.z*.5398052)+.12*low-.06));
  }else if(kind<5.5){
    c*=lamp*(.72+.42*nv);
    c+=mirror*C*(.35+1.1*pow(1.-nv,4.));
  }else if(kind<6.5)c=C*mix(vec3(1.,.95,.86)*K.y,S,cue);
  else if(kind<7.5){
    // 消灯したLED。0.64m角の筐体の継ぎ目と、画素の粗い艶だけが残る。
    float g=max(seam(L.z/.64,.0035,wide.z/.64),seam((L.y-.97)/.6425,.0035,wide.y/.6425));
    float dots=(1.-smoothstep(.0015,.006,max(wide.y,wide.z)))*(sin(L.y*785.4)*sin(L.z*785.4));
    c*=lamp*(1.+.35*dots);c=mix(c,c*.35,g);c+=mirror*(.10+.35*pow(1.-nv,4.))*(1.-.6*g);
  }else if(kind<8.5){
    // 黒い舞台床。平台の継ぎ目は1.8×0.9m。
    float g=max(seam((L.x-9.09)/1.8,.0016,wide.x/1.8),seam(L.z/.9,.0032,wide.z/.9));
    c*=lamp*(.93+.14*drift(L.xz*2.3))*(1.-.45*g);
    c+=mirror*(.09+.55*pow(1.-nv,3.));
  }else{
    c*=lamp;c+=mirror*(.02+.30*pow(1.-nv,4.));
  }
  c+=smoke(L)*cue;
  gl_FragColor=vec4(haze(c,P),1.);
}`
const pane=head+air+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(N),eye=normalize(cameraPosition-P);
  float edge=pow(clamp(1.-abs(dot(n,eye)),0.,1.),3.),day=(1.-night)*(1.-.8*after);
  float outer=step(56.,L.x);
  vec3 c=mix(vec3(.10,.105,.11)*(.4+K.y)*(1.-.6*cue),C*mix(vec3(.10,.12,.17),vec3(.80,.90,1.05),day),outer);
  gl_FragColor=vec4(haze(c,P),min(1.,mix(.10,.80,outer)+.42*edge));
}`
const ray=head+`
void main(){
  if(P.y<captureFloor)discard;
  float core=pow(abs(dot(normalize(N),normalize(cameraPosition-P))),2.4),along=K.x/255.;
  float a=core*S.r*.25*(1.-smoothstep(.15,1.,along))*cue;
  gl_FragColor=vec4(C*a,1.);
}`

export function installHall({meshes,light,mobile}){
  if(!openEntries(meshes))return {floor(){}}
  const cue={value:0},looks=[]
  const make=(fragmentShader,extra)=>{const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader,side:T.DoubleSide,uniforms:{...light.uniforms,cue},...extra});looks.push(m);return m}
  // 組立が済むまでの仮の形。一点に集めた三角形なので何も描かれない。
  const blank=()=>{
    const g=new T.BufferGeometry()
    for(const [name,n] of [['position',3],['normal',3],['tone',4],['glow',4]])g.setAttribute(name,new T.BufferAttribute(new Float32Array(3*n),n))
    return g
  }
  const place=(mesh,name)=>{
    mesh.name='P13　'+name;mesh.position.set(X0,FL,Z0);mesh.rotation.y=YAW;mesh.updateMatrixWorld();mesh.matrixAutoUpdate=false
    mesh.visible=false;meshes.push(mesh);return mesh
  }
  const list=seats(),parts={
    shell:place(new T.Mesh(blank(),make(solid)),'館内'),
    gear:place(new T.Mesh(blank(),make(solid)),'舞台と吊り灯具'),
    seat:place(new T.InstancedMesh(blank(),make(solid),list.length),'客席'),
    glass:place(new T.Mesh(blank(),make(pane,{transparent:true,depthWrite:false})),'ガラス'),
    haze:place(new T.Mesh(blank(),make(ray,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})),'舞台照明の筋')
  }
  parts.glass.renderOrder=2;parts.haze.renderOrder=3
  // 館内を描かない距離では、外した扉の位置を同じ濃灰の閉じた扉で埋める。
  const shut=place(new T.Mesh(closed(),make(solid)),'入口の扉（遠景）');shut.visible=true
  {
    const m=new T.Matrix4(),c=new T.Color()
    // 同じ列でもわずかに向きが揃わない写真の様子を、決まった並びで再現する。
    list.forEach(([u,s],i)=>{
      const j=Math.sin(i*12.9898)*43758.5453,f=j-Math.floor(j)
      m.makeRotationY((f-.5)*.07).setPosition(u+(f-.5)*.03,0,s);parts.seat.setMatrixAt(i,m)
      const e=.10+.62*Math.exp(-(u-16)/6.5);parts.seat.setColorAt(i,c.setRGB(.10+.20*e,.14+.55*e,.24+1.25*e))
    })
  }
  const doors=cabinDoors()
  let work=null,ready=false,shown=false,done=false
  function plan(){
    const k=kit(mobile),near=[shell,frames,openings,veil,stalls,houseLights,entrance,cabins],far=[stage,towers,rig,desk,chains]
    return {k,steps:[
      ...near.map(f=>()=>f(k)),()=>swap(k,'shell'),()=>swap(k,'glass'),
      ...far.map(f=>()=>{k.into('gear');return f(k)}),()=>swap(k,'gear'),
      ()=>{chair(k);return swap(k,'seat')},()=>{parts.haze.geometry.dispose();parts.haze.geometry=haze(mobile)}
    ]}
  }
  function* swap(k,name){const g=yield* k.geometry(name),m=parts[name];m.geometry.dispose();m.geometry=g;if(m.isInstancedMesh)m.computeBoundingSphere()}
  // 各工程は途中で区切れる。1コマの持ち時間を超えたら次の更新で続きから組む。
  function build(limit){
    const start=performance.now()
    work??=plan()
    while(work.now||work.steps.length){
      if(!work.now){const run=work.steps.shift()();if(run?.next)work.now=run}
      else if(work.now.next().done)work.now=null
      if(performance.now()-start>limit)return
    }
    work=null;ready=true
  }
  function reveal(on){
    if(shown===on)return
    shown=on;shut.visible=!on
    for(const id of ['shell','glass'])parts[id].visible=on
    if(on)doors.open(parts.shell.parent);else{doors.close();for(const id of ['gear','seat','haze'])parts[id].visible=false}
  }
  let last=performance.now()
  return {
    floor:(x,z,eye)=>done?undefined:hallFloor(x,z,eye),
    update(camera,seconds=0){
      if(done)return
      const now=performance.now(),gap=Math.min(600,now-last);last=now
      const p=camera.position,[u,s]=toHall(p.x,p.z),a=Math.abs(s)
      // 開口は正面と広場のブースにしかない。側面や裏の館から見ている間は作らず、描かない。
      const inside=u>0&&u<FACE&&a<HALF&&p.y<7.5,front=Math.hypot(Math.max(0,u-68),Math.max(0,a-HALF),Math.max(0,p.y-6))
      const far=inside?0:u>FACE-1?front:CABINS.reduce((d,c)=>Math.min(d,Math.hypot(u-c.u,s-c.s,Math.max(0,p.y-4))-3),1e9)
      if(far>HIDE){reveal(false);return}
      if(far>SHOW&&!shown)return
      // 館内へ直接移ったときは一度に、歩いて近づくときは1コマの一部だけを使う。
      if(!ready){build(inside||far<.01&&u<FACE+3?Infinity:Math.max(6,gap*.4));if(!ready)return}
      reveal(true)
      // 舞台と客席は、館内か入口の前にいるときだけ描く。
      const fine=inside||u<FACE+FINE&&a<HALF+6
      parts.gear.visible=parts.seat.visible=fine
      cue.value=cueAt(seconds)
      parts.haze.visible=fine&&cue.value>.01&&inside&&u<VEIL[1]+14
    },
    dispose(){
      if(done)return
      reveal(false);done=true;work=null
    }
  }
}
function closed(){
  const g=new T.BufferGeometry(),pos=[],nor=[],tone=[],glow=[],idx=[]
  for(const [a,b,top] of ENTRY)for(const [p,q] of [[a,(a+b)/2-.006],[(a+b)/2+.006,b]]){
    const n=pos.length/3
    for(const [y,s] of [[-FL,p],[-FL,q],[top-FL,q],[top-FL,p]]){pos.push(FACE,y,s);nor.push(1,0,0);tone.push(.155,.165,.18,5/255);glow.push(0,0,0,.1)}
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  for(const [name,data,n] of [['position',pos,3],['normal',nor,3],['tone',tone,4],['glow',glow,4]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(idx);g.computeBoundingSphere()
  return g
}
