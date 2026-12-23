// S22 英国館の館内。建物 71 の近景が届いた後、入口・売店の開口と五つの展示室、退場側をつなぐ。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {toHall,hallFloor} from './hall-s22-plan.js'
import {parts} from './hall-s22-parts.js'
import {printAtlas} from './hall-s22-print.js'
import {showRooms} from './hall-s22-show.js'
import {publicRooms,panes} from './hall-s22-public.js'

// 開口に当たる元の面。範囲外の面が一つでも混じれば外装を変えない。
const openings=[
 [[-140.12,-137.85,144.83,144.85],[27805,27806,27885,27886]],
 [[-134.37,-134.35,145.09,149.88],[27835,27836,27837,27838,27887,27888,27955,27956,27957,27958,27959,27960]],
 [[-134.37,-124.4,149.85,149.88],[27786,27787,27788,27789,27829,27830,27933,27934,27935,27936,27937,27938]],
 [[-124.42,-124.4,149.86,154.11],[27847,27848,28069]],
 // 食堂正面の焼き込み写真。外装側のガラスと框は残し、奥に実際の席を見せる。
 [[-123.57,-114.07,154.94,154.96],[27792,27793,27794,27795,27796,27797,27825,27826]]
]
function openShell(meshes){
 const wall=meshes.find(m=>m.userData.label==='3-71-0'),base=meshes.find(m=>m!==wall&&m.userData.group===71&&m.geometry.index?.count===75)
 if(!wall||wall.geometry.index.count!==28095*3||!base)return false
 const p=wall.geometry.attributes.position,I=wall.geometry.index.array
 for(const [[u0,u1,d0,d1],faces]of openings)for(const f of faces)for(let j=0;j<3;j++){
  const i=I[f*3+j],[u,d]=toHall(p.getX(i),p.getZ(i)),y=p.getY(i)
  if(u<u0||u>u1||d<d0||d>d1||y>3.16)return false
 }
 const q=base.geometry.attributes.position,J=base.geometry.index.array
 for(let f=2;f<=22;f++)for(let j=0;j<3;j++)if(Math.abs(q.getY(J[f*3+j])-.107)>.02)return false
 for(const [,faces]of openings)for(const f of faces)I[f*3+1]=I[f*3+2]=I[f*3]
 wall.geometry.index.needsUpdate=true
 // 測量モデルの平らな底板は館内の床より高いので、建物の真下だけ外す。柱の天端4面は残す。
 for(let f=2;f<=22;f++)J[f*3+1]=J[f*3+2]=J[f*3]
 base.geometry.index.needsUpdate=true
 // 外装側が張った売店正面の閉じた戸の反射面。左右の固定ガラスは使い続ける。
 const glazing=meshes.find(m=>m.name==='S22 右端のガラスと框'),index=glazing?.geometry.index
 if(index&&index.count>=24){for(let i=index.count-6;i<index.count;i++)index.array[i]=index.array[index.count-6];index.needsUpdate=true}
 // 同じ戸の召合せだけを外す。両脇の三方枠は開いた戸の枠として残す。
 const front=meshes.find(m=>m.name==='S22 正面折板')
 if(front){
  const v=front.geometry.attributes.position,K=front.geometry.index
  for(let i=0;i<K.count;i+=3){
   const all=[0,1,2].every(j=>{const n=K.array[i+j],[u,d]=toHall(v.getX(n),v.getZ(n)),y=v.getY(n);return u> -129.12&&u< -128.96&&d>149.8&&d<150&&y>.3&&y<2.7})
   if(all)K.array[i+1]=K.array[i+2]=K.array[i]
  }
  K.needsUpdate=true
 }
 return true
}

const head=varying+air+`
uniform float captureFloor;
float cellNoise(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
`
// 外の折板と同じ620×630mm、一枚に9孔。遠くでは孔と板の面積平均へ移す。会期写真の赤い一段を含む。
const plate=`
vec3 facade(vec2 t,vec2 edge,float on){
 vec2 f=fract(t),q=abs(fract(f*3.333-.1667)-.5)*.3,hole=1.-smoothstep(vec2(.066)-edge*.5,vec2(.066)+edge*.5,q);
 float open=hole.x*hole.y*step(.05,f.x)*step(f.x,.95)*step(.05,f.y)*step(f.y,.95);
 open=mix(open,.1568*2.2,smoothstep(.15,.5,max(edge.x,edge.y)));
 float tilt=.82+.26*cellNoise(floor(t)),band=step(10.,t.y)*step(t.y,11.);
 vec3 paint=mix(vec3(.56,.565,.55),vec3(.72,.31,.30),band)*tilt;
 return mix(mix(paint,paint*vec3(.24,.23,.27),on),mix(vec3(.93,.97,1.),vec3(.045,.055,.12),on),open);
}`
function surface(light,print){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,hallPrint:{value:print}},fragmentShader:head+plate+`
 uniform sampler2D hallPrint;
 void main(){
  if(P.y<captureFloor)discard;
  float group=floor(U.x*.1+.001);
  vec3 ink=texture2D(hallPrint,vec2(U.x-group*10.,U.y)).rgb;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float on=max(night,smoothstep(.15,.8,after));
  vec2 plan=vec2(dot(P.xz,vec2(.958820,.284015)),dot(P.xz,vec2(-.284015,.958820)));
  vec2 pixel=max(fwidth(plan),vec2(.0001));
  float side=.5+.5*dot(n.xz,vec2(.8,.6));
  float k=floor(U.x+.5),h=max(0.,U.y);
  vec3 c=col;
  // 来場者写真の露出。前庭は軒の陰、夜は青い升目の照り返し。
  vec3 porch=mix(vec3(.60+.12*side+.20*max(0.,n.y)),vec3(.25,.29,.46)+vec3(.10,.10,.17)*side,on);
  vec3 room=vec3(.70+.13*side+.17*max(0.,n.y)-.16*max(0.,-n.y))*vec3(1.02,1.,.965);
  if(group>.5){
   if(group<1.5)c=ink*col;
   else if(group<2.5)c=ink*vec3(.80,.78,.92);
   else if(group<3.5)c=ink*.93;
   else if(group<4.5)c=ink*porch*1.12;
   // 波の投影。暗い面を場所の色に染め、泡だけ白く残す。
   else c=mix(col*(.18+1.35*ink.g),vec3(1.,.97,.94),smoothstep(.58,.94,ink.g));
  }else if(k<.5){
   // 青い展示室。足元の線状の光と、壁の上へ薄れる青い間接光。
   float wash=.60+.34*exp(-.62*h)+.08*side+.09*max(0.,n.y);
   c=c*wash+vec3(.012,.055,.40)*exp(-3.4*h)*(.45+.55*abs(1.-n.y));
  }else if(k<1.5)c*=U.y;
  else if(k<2.5)c*=room;
  else if(k<3.5){
   // 幅広の木目調の床板。長手を半分ずつずらす。
   vec2 size=U.y>1.5?vec2(.9,.45):vec2(.92,.23);
   float row=floor(plan.y/size.y);
   vec2 t=vec2(plan.x/size.x+.37*row,plan.y/size.y),cell=floor(t),f=abs(fract(t)-.5);
   vec2 joint=smoothstep(vec2(.5)-max(vec2(.004)/size,pixel/size),vec2(.5),f)*min(vec2(1.),vec2(.007)/pixel);
   float vein=cellNoise(vec2(floor(plan.y*90.),floor(plan.x*3.)+cell.x*7.))-.5;
   vein*=1.-smoothstep(.006,.03,pixel.y);
   c*=(.86+.18*cellNoise(cell)+.09*vein)*(1.-.34*max(joint.x,joint.y));
   c*=.94+.10*pow(1.-max(0.,dot(n,eye)),3.);
  }else if(k<4.5)c=c*(.55+.35*side)+vec3(.001,.004,.012);
  else if(k<5.5)c*=porch;
  else if(k<6.5){
   float graze=pow(1.-max(0.,dot(n,eye)),3.);
   c=c*.34+vec3(.012,.045,.17)*U.y*(.32+1.25*graze)+vec3(.010,.055,.070)*max(0.,U.y-1.5)*(.4+2.2*graze);
  }else if(k<7.5){
   // 波打つ鏡。反射した視線が正面の穴あき板に届けばその孔と赤い段を、届かなければ床と家具の暗い色を映す。
   vec3 bend=.022*vec3(sin(plan.x*5.3+2.1*sin(plan.y*3.1+P.y*2.)),sin(P.y*6.+plan.x*3.),sin(plan.y*4.7+1.6*sin(plan.x*2.9)));
   vec3 r=reflect(-eye,normalize(n+bend));
   vec2 run=vec2(dot(r.xz,vec2(.958820,.284015)),dot(r.xz,vec2(-.284015,.958820)));
   float reach=(154.86-plan.y)/max(run.y,.0005),hit=P.y+r.y*reach,across=plan.x+run.x*reach;
   vec2 t=vec2(across/.62,hit/.63);
   float seen=step(.001,run.y)*step(5.32,hit)*step(hit,7.95)*step(-123.7,across)*step(across,-114.);
   vec3 near=mix(vec3(.20,.165,.14),vec3(.10,.095,.09),cellNoise(floor(plan*1.7+r.xz*3.)))*(.8+.3*side)*mix(1.,.72,on);
   // 店の側を向いた反射には酒棚の琥珀色の光が入る。
   float away=(144.8-plan.y)/min(run.y,-.0005),shelf=P.y+r.y*away,along=plan.x+run.x*away;
   near=mix(near,vec3(.66,.43,.20)*(.55+.6*cellNoise(floor(vec2(along*5.,shelf*6.)))),step(run.y,-.001)*smoothstep(5.1,5.5,shelf)*(1.-smoothstep(6.6,7.05,shelf))*smoothstep(-120.1,-119.6,along)*(1.-smoothstep(-115.5,-115.,along)));
   c=mix(near,facade(t,clamp(fwidth(t),vec2(.0005),vec2(1.)),on)*.86,seen);
  }else if(k<8.5){
   vec2 t=vec2(plan.x/.62,P.y/.63);
   c=facade(t,max(fwidth(t),vec2(.0005)),on);
  }else{
   float row=plan.y/.145,f=abs(fract(row)-.5);
   float gap=smoothstep(.5-max(.028,pixel.y/.145),.5,f)*min(1.,.012/pixel.y);
   c*=(.80+.15*cellNoise(vec2(floor(row),floor(plan.x/2.4+.4*floor(row)))))*(1.-.55*gap)*mix(1.,.72,on);
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
}
function glass(light){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...light.uniforms},fragmentShader:head+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float on=max(night,smoothstep(.15,.8,after)),edge=pow(1.-max(0.,dot(n,eye)),4.);
  vec3 r=reflect(-eye,n),c=mix(vec3(.34,.37,.38)*(1.-.8*on),atmosphere(r),smoothstep(-.05,.25,r.y));
  gl_FragColor=vec4(haze(c,P),.075+.55*edge);
 }`})
}
export function installHall({meshes,light,mobile}){
 if(!openShell(meshes)){
  console.warn('S22 英国館：外壁の元の面が一致しないため、館内を取り付けません')
  return {floor:()=>undefined}
 }
 const print=printAtlas(mobile),solid=parts(),clear=parts()
 showRooms(solid);publicRooms(solid);panes(clear)
 const inside=solid.mesh(surface(light,print),'S22 英国館 館内と前庭'),glazing=clear.mesh(glass(light),'S22 英国館 開いた戸と売店のガラス')
 meshes.push(inside,glazing)
 return {floor:hallFloor,dispose(){print.dispose()}}
}
