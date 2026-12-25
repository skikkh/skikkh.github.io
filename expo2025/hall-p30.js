// P30 国連パビリオンの館内。受付→年表→オーブの部屋→半球シアター→特別展→売店→左の扉。
// 根拠の動画・写真と寸法の区別は 調査/返却/根拠.md。文字は hall-p30-text.js、歩行は hall-p30-plan.js。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {printSet,cells,views,panelCell,yearCell,decadeCell} from './hall-p30-print.js'
import {frame,world,local,floor,level,doors,orb,theatre,table,stools,benches} from './hall-p30-plan.js'
import {sdg} from './hall-p30-text.js'
const tau=2*Math.PI,half=Math.PI/2
const V=(...p)=>new T.Vector3(...p)
const rgb=k=>[(k>>16&255)/255,(k>>8&255)/255,(k&255)/255]
const blue=rgb(0x1f87c4),deep=rgb(0x166ea6),white=rgb(0xe4e6e9),wood=rgb(0xd4b48a),bar=rgb(0xece9e2),dark=rgb(0x1b1d21),steel=rgb(0xa9adb0),greige=rgb(0xb9aa9c),black=rgb(0x050608),grey=rgb(0x63666b),cream=rgb(0xf0dccb)
// 仕上げ番号。頂点のU.xに入れ、材質の数を増やさない。
const MATTE=0,METAL=1,GLOW=2,PLY=3,CARPET=4,GLOSS=5,DECK=6,STARS=7,GALAXY=8,PANEL=9
const place=new T.Matrix4().set(-frame[0],0,frame[1],frame[2],0,1,0,0,-frame[1],0,-frame[0],frame[3],0,0,0,1)

const common=`
 uniform float captureFloor;
 vec3 inside(){vec2 r=P.xz-vec2(${frame[2]},${frame[3]});return vec3(-dot(r,vec2(${frame[0]},${frame[1]})),P.y,dot(r,vec2(-${frame[1]},${frame[0]})));}
 vec3 turned(vec3 n){return vec3(-dot(n.xz,vec2(${frame[0]},${frame[1]})),n.y,dot(n.xz,vec2(-${frame[1]},${frame[0]})));}
 float seed(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seed(i),seed(i+vec2(1.,0.)),f.x),mix(seed(i+vec2(0.,1.)),seed(i+vec2(1.,1.)),f.x),f.y);}
 float ball(vec3 p){return (cloud(p.xy)+cloud(p.yz+7.3)+cloud(p.zx+13.1))/3.;}
 vec3 wash(vec3 q,vec3 n,vec3 at,vec3 c,float reach){vec3 l=at-q;float r=length(l);return c*(.34+.66*max(0.,dot(n,l)/max(.05,r)))/(1.+r*r*reach);}
 vec3 roomLight(vec3 q,vec3 n){
  float show=step(13.195,q.z),past=step(3.66,q.x)*(1.-step(6.6,q.z));
  float ring=smoothstep(6.4,7.3,q.z)*(1.-show)*step(-1.43,q.x);
  float shop=(1.-smoothstep(-2.7,-1.9,q.x))*(1.-show);
  vec3 base=mix(vec3(.72,.74,.76),vec3(.80,.74,.64),shop);
  base=mix(base,vec3(.60,.62,.665),ring);
  base=mix(base,vec3(.075,.08,.092),past);base=mix(base,vec3(.15,.165,.2),show);
  vec3 L=base*(.80+.20*n.y);
  L*=mix(1.,.27,smoothstep(4.35,5.5,q.y));
  if(abs(n.y)<.5)L*=mix(.80,1.,smoothstep(0.,.42,q.y));
  float open=1.-show;
  L+=open*(1.-past)*(1.-ring)*(wash(q,n,vec3(1.5,4.9,4.8),vec3(.62,.58,.52),.34)+wash(q,n,vec3(-.6,5.,3.3),vec3(.72,.67,.6),.30));
  L+=open*shop*(wash(q,n,vec3(-3.8,4.4,4.4),vec3(.82,.73,.58),.30)+wash(q,n,vec3(-3.8,4.4,10.3),vec3(.94,.83,.66),.26));
  L+=ring*wash(q,n,vec3(2.2,3.6,9.7),vec3(.55,.56,.58),.16);
  L+=show*wash(q,n,vec3(0.,2.6,20.),vec3(.12,.26,.42),.03);
  float day=1.-max(night,after);
  float slot=smoothstep(-3.7,-2.3,q.x)*(1.-smoothstep(2.4,3.7,q.x));
  L+=day*open*(1.-past)*slot*exp(-max(0.,q.z-1.7)*.62)*vec3(.27,.30,.34)*(.45+.55*max(n.y,-n.z));
  return L*mix(1.,.9,max(night,after));
 }
`
const surface=varying+air+common+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 q=inside(),n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  vec3 m=turned(n);float kind=floor(U.x+.5),amount=U.y;
  vec3 L=roomLight(q,m),tint=col;
  float face=max(0.,dot(n,eye)),edge=pow(1.-face,4.);
  float away=length(cameraPosition-P);
  if(kind==1.){vec3 r=turned(reflect(-eye,n));tint=col*(.42+.5*smoothstep(-.2,.9,r.y)+.42*pow(max(0.,sin(r.x*5.+r.z*3.)),6.))*L*1.2+edge*.18*L;}
  else if(kind==2.)tint=col*amount*(.82+.18*face);
  else if(kind==3.){
   float u=abs(m.x)>.6?q.z:q.x;vec2 g=vec2(u*1.7,q.y*7.);
   float grain=cloud(g+2.4*cloud(g*.6))*.6+cloud(vec2(u*5.,q.y*46.))*.4;
   tint=col*(1.+(grain-.5)*.2*(1.-smoothstep(5.,14.,away)))*L;
  }
  else if(kind==4.)tint=col*(1.+(seed(floor(q.xz*210.))-.5)*.24*(1.-smoothstep(1.5,5.,away)))*L;
  else if(kind==5.)tint=col*L+edge*L*.42;
  else if(kind==6.){float w=fract(q.x*4.4);tint=col*L*(.52+.62*smoothstep(.04,.2,w)*(1.-smoothstep(.54,.72,w)));}
  else if(kind==7.||kind==8.){
   float u=abs(m.y)>.6?q.x:abs(m.x)>.6?q.z:q.x;vec2 g=vec2(u,abs(m.y)>.6?q.z:q.y);
   vec2 id=floor(g*(kind==7.?6.5:24.)),f=fract(g*(kind==7.?6.5:24.))-.5;
   vec2 off=vec2(seed(id),seed(id+7.3))*.7-.35;
   float dot1=step(kind==7.?.62:.78,seed(id+3.1))*(1.-smoothstep(.0,kind==7.?.05:.16,length(f-off)));
   if(kind==7.)tint=col*L+dot1*vec3(1.05,.97,.86);
   else{float haze1=cloud(g*2.1+3.)*cloud(g*5.3);tint=mix(vec3(.015,.05,.16),vec3(.13,.34,.66),smoothstep(.12,.55,haze1))+dot1*vec3(.62,.8,1.);tint*=amount;}
  }
  else if(kind==9.){float seam=abs(fract(q.y*1.6)-.5);tint=col*L*(1.-.12*smoothstep(.492,.5,seam));}
  else tint=col*L+edge*.035*L;
  gl_FragColor=vec4(haze(tint,P),1.);
 }`
// col.r=照明を受ける割合、col.g=自発光、col.b=特別な処理（1は文字壁の浮き彫り）。
const printed=varying+air+common+`
 uniform sampler2D map;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 q=inside(),n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  vec3 m=turned(n),c=texture2D(map,U).rgb,L=roomLight(q,m);
  if(col.b>.5){
   vec2 t=vec2(1.7/1280.,1.7/1024.);
   float h=c.r,left=texture2D(map,U-vec2(t.x,0.)).r,right=texture2D(map,U+vec2(t.x,0.)).r,up=texture2D(map,U-vec2(0.,t.y)).r,down=texture2D(map,U+vec2(0.,t.y)).r;
   float shade0=max(texture2D(map,U+vec2(-3.6,-4.6)*t).r,texture2D(map,U+vec2(-1.8,-2.4)*t).r);
   vec2 dish=(U-vec2(.49,.29))*vec2(1.25,1.);float bowl=1.-smoothstep(.36,.44,length(dish*vec2(1.,.68)));
   vec3 paint=vec3(${blue.map(v=>v.toFixed(4))});
   float light=1.04+.40*(down-up)+.28*(right-left)-.52*shade0*(1.-h)+.34*h;
   light*=1.-bowl*.22*smoothstep(.2,-.3,dish.y);
   c=mix(paint*light,vec3(.95,.86,.79)*(1.+.2*(down-up)),smoothstep(.3,.7,c.g));
   gl_FragColor=vec4(haze(c*L,P),1.);return;
  }
  gl_FragColor=vec4(haze(c*(L*col.r+vec3(col.g)),P),1.);
 }`
// 上映は1場面の静止表現。地球の縁と星空を球面の向きから計算し、映像のコマは使わない。
const screening=varying+air+common+`
 uniform sampler2D map;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 q=inside(),v=normalize(q-vec3(0.,1.35,15.2));
  vec3 e=normalize(vec3(.05,.30,1.)),r=normalize(cross(vec3(0.,1.,0.),e)),u=cross(e,r);
  float c=dot(v,e),R=.29,s=length(v-e*c),rho=s/sin(R);
  vec2 az=vec2(atan(v.x,v.z),asin(clamp(v.y,-1.,1.)));
  vec3 tint=vec3(.004,.007,.016);
  vec2 g=az*46.,id=floor(g),f=fract(g)-.5;float k=seed(id+1.7);
  tint+=step(.83,k)*(1.-smoothstep(0.,.13,length(f-(vec2(seed(id),seed(id+5.))-.5)*.7)))*vec3(.8,.9,1.)*(k*1.4-.7);
  float band=exp(-pow((az.y-.52+.42*az.x)*4.2,2.));tint+=band*cloud(az*7.)*cloud(az*19.+4.)*vec3(.20,.17,.29);
  float limb=acos(clamp(c,-1.,1.))-R;
  if(c>0.&&rho<1.){
   vec3 p=vec3(dot(v,r)/sin(R),dot(v,u)/sin(R),-sqrt(1.-rho*rho));
   p.yz=mat2(.82,.572,-.572,.82)*p.yz;
   vec2 uv=vec2(atan(p.x,-p.z)/6.2831853+.885,.5-asin(clamp(p.y,-1.,1.))/3.1415927);
   float ground=smoothstep(.35,.65,texture2D(map,uv).r),fine=ball(p*13.);
   vec3 world=mix(vec3(.012,.19,.44)+.07*fine,mix(vec3(.05,.33,.20),vec3(.47,.60,.40),smoothstep(.35,.65,ball(p*5.))),ground);
   float veil=smoothstep(.52,.72,ball(p*4.+1.6*ball(p*7.))*.62+.38*ball(p*17.));
   world=mix(world,vec3(.62,.86,.88),veil*.6);
   float lit=smoothstep(-.35,.75,dot(normalize(vec3(p.x,dot(v,u)/sin(R),-p.z)),normalize(vec3(-.35,.78,.35))));
   tint=world*(.42+.66*lit)+vec3(.16,.50,.62)*pow(rho,14.)*(.4+.6*lit);
  }else tint+=vec3(.22,.55,1.)*exp(-max(0.,limb)*60.)*.22;
  float base=smoothstep(.02,.42,q.y);
  gl_FragColor=vec4(haze(mix(vec3(.02,.022,.027),tint,base),P),1.);
 }`
const clear=varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);float f=abs(dot(n,eye)),e=pow(1.-f,2.6);
  float s=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.3,.9,.2)))),40.);
  gl_FragColor=vec4(col*(.55+.5*e+s),U.y*(.16+.84*e)+.6*s);
 }`

function batch(){
 const pos=[],nor=[],col=[],uv=[],ix=[]
 const e=V(),f=V(),n=V(),v=V(),normal=new T.Matrix3()
 // 点は [a,高さ,d]。座標の変換は最後に一度だけ行う。
 function quad(points,color,kind=MATTE,power=1,coords){
  const j=pos.length/3
  e.set(points[1][0]-points[0][0],points[1][1]-points[0][1],points[0][2]-points[1][2])
  f.set(points[2][0]-points[0][0],points[2][1]-points[0][1],points[0][2]-points[2][2])
  n.crossVectors(e,f).normalize()
  for(const [i,p] of points.entries()){pos.push(p[0],p[1],-p[2]);nor.push(n.x,n.y,n.z);col.push(...color);uv.push(...(coords?coords[i]:[kind,power]))}
  for(let i=2;i<points.length;i++)ix.push(j,j+i-1,j+i)
 }
 function geo(g,m,color,kind=MATTE,power=1){
  const p=g.attributes.position,q=g.attributes.normal,j=pos.length/3,I=g.index
  normal.getNormalMatrix(m)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z)
   v.fromBufferAttribute(q,i).applyMatrix3(normal).normalize();nor.push(v.x,v.y,v.z)
   col.push(...color);uv.push(kind,power)
  }
  if(I)for(let i=0;i<I.count;i++)ix.push(j+I.getX(i));else for(let i=0;i<p.count;i++)ix.push(j+i)
 }
 const m=new T.Matrix4(),turn=new T.Quaternion(),euler=new T.Euler(),up=V(0,1,0)
 // 中心、寸法、左右の回転（正面から見て反時計回り）、俯仰。
 function box(a,y,d,w,h,t,color,kind=MATTE,power=1,yaw=0,pitch=0,roll=0){
  geo(shapes.box,m.compose(V(a,y,-d),turn.setFromEuler(euler.set(pitch,yaw,roll,'YXZ')),V(w,h,t)),color,kind,power)
 }
 function span(l,r,b,t,n,f,color,kind,power){box((l+r)/2,(b+t)/2,(n+f)/2,r-l,t-b,f-n,color,kind,power)}
 function rod(p,q,r,color,kind=METAL,power=1,r2=r){
  const a=V(p[0],p[1],-p[2]),b=V(q[0],q[1],-q[2]),g=r2===r?shapes.rod:shapes.cone(r2/r)
  turn.setFromUnitVectors(up,v.copy(b).sub(a).normalize())
  geo(g,m.compose(a.clone().lerp(b,.5),turn,V(r,a.distanceTo(b),r)),color,kind,power)
 }
 function ball(a,y,d,x,h,z,color,kind=MATTE,power=1,g=shapes.ball){geo(g,m.compose(V(a,y,-d),turn.identity(),V(x,h,z)),color,kind,power)}
 function mesh(material,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.applyMatrix4(place);g.computeBoundingSphere()
  const o=new T.Mesh(g,material);o.name='P30 '+name;return o
 }
 return {quad,geo,box,span,rod,ball,mesh,get count(){return ix.length/3}}
}
let shapes
function toolkit(){
 const cones=new Map()
 return {
  box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,10),ball:new T.SphereGeometry(1,12,8),dome:new T.SphereGeometry(1,16,10),
  cone:k=>{if(!cones.has(k))cones.set(k,new T.CylinderGeometry(k,1,1,14));return cones.get(k)},
  dispose(){this.box.dispose();this.rod.dispose();this.ball.dispose();this.dome.dispose();for(const g of cones.values())g.dispose()}
 }
}
// 円い穴の壁。始点から終点へ向かって右手に見える側が部屋の内側になるよう、in は内向きの単位ベクトル。
function perforated(b,from,to,bottom,top,holes,extra,color,curve=20){
 const dx=to[0]-from[0],dz=to[1]-from[1],len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len
 const shape=new T.Shape([[0,bottom],[len,bottom],[len,top],[0,top]].map(p=>new T.Vector2(...p)))
 for(const [s,y,r] of holes)shape.holes.push(new T.Path().absarc(s,y,r,0,tau,true))
 for(const path of extra)shape.holes.push(new T.Path(path.map(p=>new T.Vector2(...p))))
 const g=new T.ShapeGeometry(shape,curve),p=g.attributes.position,q=g.attributes.normal,nx=uz,nz=-ux
 for(let i=0;i<p.count;i++){const s=p.getX(i);q.setXYZ(i,nx,0,-nz);p.setXYZ(i,from[0]+ux*s,p.getY(i),-(from[1]+uz*s))}
 b.geo(g,new T.Matrix4(),color);g.dispose()
 return (s,y,out=0)=>[from[0]+ux*s+nx*out,y,from[1]+uz*s+nz*out]
}
// 角の丸い縦長・横長の輪郭。
function capsule(x0,x1,y0,y1,r,n=10){
 const p=[]
 for(const [cx,cy,s] of [[x1-r,y0+r,-half],[x1-r,y1-r,0],[x0+r,y1-r,half],[x0+r,y0+r,Math.PI]])for(let i=0;i<=n;i++)p.push([cx+r*Math.cos(s+i*half/n),cy+r*Math.sin(s+i*half/n)])
 return p
}

export function installHall({meshes,light,renderer,mobile}){
 shapes=toolkit();boards.length=0
 const own=[],prints=printSet(mobile),spin=[],exits=[]
 const material=(fragmentShader,extra={},options={})=>new T.ShaderMaterial({vertexShader:vert,fragmentShader,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...extra},...options})
 const solid=material(surface),paper=name=>material(printed,{map:{value:prints.map(name)}})
 function add(mesh,zone){mesh.userData.group=60;mesh.userData.zone=zone;meshes.push(mesh);own.push(mesh);return mesh}
 // 印刷面。左上・右上・右下・左下の順、rectは設計寸法の範囲。
 function page(name){
  const b=batch(),[w,h]=prints.size(name)
  return {b,put(points,[x,y,ww,hh],lit=1,glow=0,special=0){
   b.quad(points,[lit,glow,special],0,0,[[x/w,y/h],[(x+ww)/w,y/h],[(x+ww)/w,(y+hh)/h],[x/w,(y+hh)/h]])
  }}
 }
 const card=(a0,a1,d,y0,y1)=>[[a0,y1,d],[a1,y1,d],[a1,y0,d],[a0,y0,d]]
 const side=(a,d0,d1,y0,y1)=>[[a,y1,d0],[a,y1,d1],[a,y0,d1],[a,y0,d0]]
 const flat=(a0,a1,d0,d1,y)=>[[a0,y,d1],[a1,y,d1],[a1,y,d0],[a0,y,d0]]
 lobby();orbRoom();cinema();special()
 shapes.dispose();shapes=null

 function lobby(){
  const b=batch(),sign=page('signs')
  // 床、入口の敷物、天井の折板と梁。
  b.quad(flat(-6,6,0,6.9,level),greige,GLOSS);b.quad(flat(-6,-1.6,6.9,13.05,level),greige,GLOSS)
  for(const [l,r] of [doors.entry,doors.exit])b.quad(flat(l+.1,r-.1,1.95,3.05,level+.004),rgb(0x6b4a39),CARPET)
  b.quad([[-6,7.55,.08],[6,7.55,.08],[6,7.1,14],[-6,7.1,14]],rgb(0x8d9196),DECK)
  for(const d of [3.4,6.4,9.4,12.4]){
   for(const y of [6.28,6.42])b.box(0,y,d,12,.02,.2,dark,METAL)
   b.box(0,6.35,d,12,.13,.02,dark,METAL)
   for(let i=0;i<4;i++){const s=i%2?1:-1;b.rod([-6+i*3,6.5,d-s*1.45],[-3+i*3,6.5,d+s*1.45],.028,dark)}
  }
  // シアターの手前で天井裏を閉じる暗い壁。上映側を隠している間も奥が抜けない。
  b.quad(card(-6,6,13.188,4.3,7.4),rgb(0x17191d))
  for(const s of [-1,1]){
   b.span(s>0?5.97:-6.01,s>0?6.01:-5.97,0,7.5,.1,14,rgb(0x2a2c31))
   for(const d of [1.95,7,13])b.span(s>0?5.7:-5.98,s>0?5.98:-5.7,4.5,7.2,d-.1,d+.1,dark)
  }
  b.rod([-5.8,5.6,4.2],[5.8,5.6,4.2],.13,rgb(0x8f9296))
  // レールとスポット灯。
  for(const [a0,a1,d] of [[-5.6,3.3,3.1],[-1.7,3.3,5.25],[-5.6,-2.1,5.3],[-5.6,-2.1,9]]){
   b.box((a0+a1)/2,5.02,d,a1-a0,.035,.035,black,METAL)
   for(let i=0,n=Math.round((a1-a0)/1.15);i<n;i++){
    const a=a0+(i+.5)*(a1-a0)/n
    b.rod([a,5,d],[a,4.86,d],.012,black);b.rod([a,4.92,d-.05],[a,4.74,d+.11],.045,dark);b.ball(a,4.735,d+.115,.036,.012,.036,[1,.93,.78],GLOW,1.9)
   }
  }
  // 正面の壁の館内側と、外へ開いた4枚の扉。
  for(const [l,r] of [[-5.97,doors.exit[0]],[doors.exit[1],doors.entry[0]],[doors.entry[1],5.97]])b.span(l,r,0,3.12,1.71,1.86,blue,PANEL)
  b.span(-5.97,5.97,3.12,7.4,1.71,1.86,blue,PANEL)
  for(const [l,r] of [doors.exit,doors.entry]){
   b.span(l,r,0,.018,1.45,1.9,steel,METAL)
   for(const [x,s] of [[l+.045,1],[r-.045,-1]]){
    b.span(x-.022,x+.022,.02,3.08,.4,1.62,rgb(0x4b5360),PANEL)
    b.rod([x+s*.05,.94,.62],[x+s*.05,.94,.78],.011,steel);b.rod([x+s*.02,.94,.62],[x+s*.05,.94,.62],.014,steel)
    b.quad(side(x+s*.024,1.02,1.16,.13,.84),rgb(0x2c3440),METAL)
    for(const y of [.25,1.5,2.86])b.rod([x,y-.06,1.64],[x,y+.06,1.64],.016,steel)
   }
  }
  // 扉の間の柱。協賛への謝辞と、棚に載せた八角形の盾。
  const [l,r]=[doors.exit[1],doors.entry[0]]
  sign.put(card(r,l,1.868,1.72,3.02).map(([a,y,d])=>[a,y,d]),cells.pillar)
  for(let row=0;row<3;row++){
   const y=1.36-row*.36
   b.span(l+.02,r-.02,y-.05,y-.012,1.86,2.0,rgb(0x7a4a30),PLY)
   for(let i=0;i<3;i++){
    const a=r-.095-i*.187,w=cells.award[2]/3,h=cells.award[3]/3
    // 手前・裏・小口のある厚み15mmの八角形。
    const oct=[];for(let k=0;k<8;k++){const t=(k+.5)*tau/8;oct.push([a-.083*Math.cos(t),y+.115+.083*Math.sin(t)])}
    const uv=([p,q])=>[(cells.award[0]+(i+.5+(a-p)/.187)*w)/2048,(cells.award[1]+(row+.5-(q-y-.115)/.187)*h)/1536]
    sign.b.quad(oct.map(([p,q])=>[p,q,1.955]),[.45,.62,0],0,0,oct.map(uv))
    for(let k=0;k<8;k++){const p=oct[k],q=oct[(k+1)%8];b.quad([[...p,1.94],[...q,1.94],[...q,1.955],[...p,1.955]],[.55,.86,.9],GLOW,.86)}
    b.span(a-.05,a+.05,y-.01,y+.024,1.915,1.975,[.62,.86,.88],GLOW,.8)
   }
  }
  for(const [p,q] of [doors.entry,doors.exit])sign.put(card((p+q)/2+.17,(p+q)/2-.17,1.89,3.2,3.4),cells.exit,.2,.95)
  // 多言語の一文を浮き彫りにした青い壁と、その下の縦目地の壁。側面は館内資料の棚。
  b.span(-2,.85,0,4.4,6.14,6.88,deep)
  const relief=page('relief')
  relief.put(card(-2,.85,6.1,2,4.28),[0,0,1280,1024],1,0,1)
  b.span(-2,.85,4.28,4.4,6.1,6.15,blue);b.quad(card(-2,.85,6.1,0,2),blue)
  for(let i=1;i<9;i++)b.quad(card(-2+i*2.85/9-.004,-2+i*2.85/9+.004,6.097,0,1.93),deep)
  b.quad(card(-2,.85,6.097,1.926,1.934),deep)
  for(const [a,s] of [[.852,1],[-2.002,-1]]){
   b.span(a-.004,a+.004,0,4.4,6.1,6.2,blue);b.span(a-.004,a+.004,0,4.4,6.8,6.9,bar);b.span(a-.004,a+.004,2.25,4.4,6.2,6.8,blue)
   for(let i=0;i<4;i++){const y=.55+i*.42;b.span(Math.min(a,a+s*.09),Math.max(a,a+s*.09),y,y+.016,6.22,6.78,steel,METAL);b.rod([a+s*.08,y+.09,6.22],[a+s*.08,y+.09,6.78],.006,steel);b.quad(side(a+s*.006,6.22,6.78,y+.02,y+.36),rgb(0x8f9aa2),METAL)
    if(i>1)for(let k=0;k<2;k++)sign.put([[a+s*.05,y+.26,6.27+k*.26],[a+s*.05,y+.26,6.47+k*.26],[a+s*.085,y+.02,6.47+k*.26],[a+s*.085,y+.02,6.27+k*.26]],cells.goods)}
  }
  add(relief.b.mesh(paper('relief'),'多言語の浮き彫り'),'front')
  // 吊り下げの円筒灯。胴は青、内側に数段の光の環。
  const axis=V(0,-.43,.903),mid=V(-.61,3.93,-4.95),turn=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis),drum=new T.CylinderGeometry(.86,.86,.52,40,1,true)
  b.geo(drum,new T.Matrix4().compose(mid,turn,V(1,1,1)),blue);drum.dispose()
  const spinTo=(r,t,h)=>mid.clone().add(V(r*Math.cos(t),h,r*Math.sin(t)).applyQuaternion(turn))
  const at=p=>[p.x,p.y,-p.z]
  for(let i=0;i<40;i++){
   const s=i*tau/40,t=(i+1)*tau/40
   b.quad([at(spinTo(.86,s,.26)),at(spinTo(.86,t,.26)),at(spinTo(.80,t,.26)),at(spinTo(.80,s,.26))],deep)
   b.quad([at(spinTo(.86,s,-.26)),at(spinTo(.86,t,-.26)),at(spinTo(0,t,-.26)),at(spinTo(0,s,-.26))],deep)
   for(const [k,h] of [.16,.08,0,-.08].entries())b.quad([at(spinTo(.80-k*.012,s,h)),at(spinTo(.80-k*.012,t,h)),at(spinTo(.80-k*.012,t,h+.024)),at(spinTo(.80-k*.012,s,h+.024))],[.36,.86,1],GLOW,1.35)
  }
  {
   const [x,y,w,h]=cells.lamp,rim=Array.from({length:40},(_,i)=>[Math.cos(i*tau/40),Math.sin(i*tau/40)])
   sign.b.quad(rim.map(([p,q])=>at(mid.clone().add(V(p*.8,-.12,-q*.8).applyQuaternion(turn)))),[0,1.15,0],0,0,rim.map(([p,q])=>[(x+w/2+p*w*.476)/2048,(y+h/2-q*h*.476)/1536]))
  }
  for(const s of [-.5,.5])b.rod(at(spinTo(.84,s>0?0:Math.PI,-.2)),[-.61+s*1.3,6.3,5.2],.006,steel)
  // L字の受付。正面の文字は二段の館名、上面は手前へ張り出す。
  b.span(-2,.35,0,1.02,3.55,4.05,blue);b.span(-.2,.35,0,1.02,4.05,4.98,blue)
  b.span(-2.03,.4,1.02,1.055,3.48,4.1,rgb(0x2a9ad6),GLOSS);b.span(-.25,.4,1.02,1.055,4.1,5.02,rgb(0x2a9ad6),GLOSS)
  sign.put(card(-1.96,.31,3.545,.12,.98),cells.counter)
  for(let i=0;i<3;i++)b.span(-1.55+i*.62,-1.28+i*.62,1.055,1.07,3.7,3.9,[.9,.9,.88])
  // 国連平和の鐘の縮小複製、木の架台、説明の額。
  b.span(-.24,.36,0,.76,5.08,5.74,rgb(0xe6e2d8));b.span(-.2,.32,.76,.79,5.12,5.7,rgb(0x6f8a3a))
  for(const d of [5.2,5.62]){b.span(.035,.085,.79,1.36,d-.025,d+.025,wood,PLY);b.span(-.09,.21,.79,.84,d-.035,d+.035,wood,PLY)}
  b.span(.03,.09,.9,.96,5.2,5.62,wood,PLY);b.span(.0,.12,1.36,1.41,5.1,5.72,wood,PLY)
  const bronze=rgb(0x3b4239),profile=[[0,.0],[.055,.0],[.072,-.02],[.079,-.07],[.083,-.15],[.09,-.2],[.093,-.215],[.081,-.215]].map(([x,y])=>new T.Vector2(x,y)),bell=new T.LatheGeometry(profile,24)
  b.geo(bell,new T.Matrix4().setPosition(.06,1.3,-5.41),bronze,METAL);bell.dispose()
  b.rod([.06,1.36,5.41],[.06,1.29,5.41],.012,bronze)
  for(const y of [1.155,1.12,1.245])b.geo(new T.TorusGeometry(.086,.003,5,24).rotateX(half),new T.Matrix4().setPosition(.06,y,-5.41),bronze,METAL)
  b.rod([-.12,.83,5.3],[-.12,.83,5.6],.012,wood,PLY)
  b.box(.06,1.245,4.72,.31,.40,.022,wood,PLY,1,0,.16);sign.put([[.19,1.42,4.735],[-.07,1.42,4.735],[-.07,1.07,4.677],[.19,1.07,4.677]].map(([a,y,d])=>[a,y,d+.018]),cells.bell)
  // 年表室。青い垂れ壁と両袖、黒い二面の壁、足元の低い結界。
  b.span(3.6,3.72,2.75,4.4,1.86,6.9,blue);b.span(3.58,3.72,0,2.75,6.38,6.9,blue);b.span(3.58,3.72,0,2.75,1.86,2.24,blue)
  sign.put([[3.596,4.4,6.76],[3.596,4.4,1.86],[3.596,2.755,1.86],[3.596,2.755,6.76]],cells.header)
  b.quad(flat(3.6,5.97,1.86,6.45,level+.003),rgb(0x17181b),CARPET);b.quad(flat(3.72,5.97,1.86,6.45,3.3),black,STARS)
  b.quad(side(5.955,1.86,6.45,0,3.3),black,STARS);b.quad(card(3.72,5.97,1.875,0,3.3),black,STARS);b.quad(card(3.72,5.97,6.44,0,3.3),rgb(0x24262b))
  // 年表は幅0.65mの列を奥の角から並べ、手前の壁へ折れて続く。上下は星空と年号の立体表示。
  const history=page('timeline'),low=.96,high=1.832
  for(let i=0;i<7;i++)history.put([[5.945,high,6.43-i*.65],[5.945,high,5.78-i*.65],[5.945,low,5.78-i*.65],[5.945,low,6.43-i*.65]],decadeCell(i),.1,.94)
  history.put(card(5.94,5.29,1.885,low,high),decadeCell(7),.1,.94);history.put(card(5.29,3.99,1.885,low,high),decadeCell(8),.1,.94)
  add(history.b.mesh(paper('timeline'),'国連80年の年表'),'front')
  const holo=page('screens')
  for(const [k,d,y] of [[5,6.05,2.3],[4,4.95,2.34],[3,3.95,2.3],[2,2.95,2.34],[7,5.5,.56],[1,3.45,.56]])holo.put([[5.9,y+.23,d+.31],[5.9,y+.23,d-.31],[5.9,y-.23,d-.31],[5.9,y-.23,d+.31]],yearCell(k),0,1.25)
  for(const [k,a,y] of [[0,4.55,2.32],[6,5.0,.56]])holo.put(card(a+.31,a-.31,1.94,y-.23,y+.23),yearCell(k),0,1.25)
  add(holo.b.mesh(paper('screens'),'年号の立体表示'),'front')
  const posts=[[3.86,2.84],[5.02,2.84],[5.02,3.95],[5.02,5.1],[5.02,6.25]]
  for(const [i,[a,d]] of posts.entries()){b.rod([a,.012,d],[a,.03,d],.11,bar);b.rod([a,.03,d],[a,.62,d],.016,bar);if(i)b.rod([posts[i-1][0],.57,posts[i-1][1]],[a,.57,d],.008,bar,MATTE)}
  // 売店。白い格子に合板、左壁の棚と正面脇の有孔板。
  shelves(b,sign)
  add(b.mesh(solid,'受付・年表・売店の造作'),'front');add(sign.b.mesh(paper('signs'),'館名・謝辞・掲示'),'front')
 }

 function shelves(b,sign){
  b.span(-5.97,-5.93,0,4.4,1.86,7.5,wood,PLY)
  for(let i=0;i<=9;i++){const d=1.92+i*.62;b.span(-5.95,-5.62,.02,2.42,d-.016,d+.016,bar);b.span(-5.95,-5.92,2.42,4.4,d-.016,d+.016,bar)}
  for(const y of [.14,.58,1.02,1.46,1.9,2.42])b.span(-5.95,-5.62,y-.014,y+.014,1.9,7.5,bar)
  for(const y of [2.95,3.45,3.95,4.4])b.span(-5.95,-5.92,y-.015,y+.015,1.86,7.5,bar)
  const tones=[0x2b7fb8,0xf0ede4,0x8fc0dc,0x1d4f86,0xe9d9b8,0x3aa0c9]
  for(let i=0;i<9;i++)for(let k=0;k<5;k++){
   const d=1.98+i*.62,y=[.154,.594,1.034,1.474,1.914][k],n=(i*7+k*5)%6
   if(k===4){for(let j=0;j<2;j++){const s=(i*2+j)%17,x=(s%9)*430/9,v=s>8?52:0
     b.box(-5.76,y+.075,d+.13+j*.27,.15,.15,.15,rgb(parseInt(sdg[s].slice(1),16)));sign.put([[-5.684,y+.15,d+.055+j*.27],[-5.684,y+.15,d+.205+j*.27],[-5.684,y,d+.205+j*.27],[-5.684,y,d+.055+j*.27]],[cells.tiles[0]+x,cells.tiles[1]+v,47,51])}}
   else if(n<3){for(let j=0;j<8;j++)b.span(-5.87,-5.69,y,y+.21+.02*((j+i)%3),d+.05+j*.032,d+.077+j*.032,rgb(tones[(j+i+k)%6]));
     sign.put([[-5.66,y+.23,d+.34],[-5.66,y+.23,d+.52],[-5.66,y,d+.52],[-5.66,y,d+.34]],[cells.books[0]+((i+k)%6)*73,cells.books[1],71,100])}
   else if(n<5){for(let j=0;j<4;j++)b.box(-5.76,y+.04+(j>>1)*.08,d+.17+(j%2)*.26,.2,.075,.22,rgb(tones[(i+j)%6]));sign.put([[-5.655,y+.32,d+.2],[-5.655,y+.32,d+.42],[-5.655,y+.18,d+.42],[-5.655,y+.18,d+.2]],cells.goods)}
   else for(let j=0;j<3;j++){b.ball(-5.76,y+.05,d+.12+j*.18,.075,.05,.08,rgb(0x4ea3d2));b.box(-5.69,y+.02,d+.12+j*.18,.07,.008,.1,rgb(0x2c7fb4))}
  }
  // 正面壁の脇、有孔板と布袋。海亀の図柄は形を確かめられた範囲だけの単純な輪郭。
  b.span(-5.6,-3.2,0,2.5,1.86,1.9,wood,PLY)
  for(let i=0;i<14;i++)for(let k=0;k<9;k++)b.quad(card(-5.46+i*.16,-5.445+i*.16,1.904,.82+k*.19,.835+k*.19),rgb(0x5f4425))
  for(let i=0;i<5;i++)b.span(-5.55,-3.25,.1+i*.12,.16+i*.12,1.92,2.1,wood,PLY)
  b.span(-5.55,-3.25,.7,.73,1.9,2.14,wood,PLY)
  for(const [a,k] of [[-5,0x2f86ad],[-4.35,0xe9e5dc],[-3.7,0x24415f]]){
   b.span(a-.2,a+.2,1.18,1.62,1.93,1.955,rgb(k));for(const s of [-1,1])b.rod([a+s*.1,1.62,1.945],[a+s*.04,1.9,1.94],.009,rgb(k),MATTE)
   if(k===0x2f86ad){b.ball(a,1.4,1.957,.075,.1,.008,rgb(0x5b4a2c));for(const [x,y,t] of [[-.1,.06,.6],[.1,.06,-.6],[-.075,-.09,-.5],[.075,-.09,.5]])b.box(a+x,1.4+y,1.958,.09,.03,.006,rgb(0x5b4a2c),MATTE,1,0,0,t);b.ball(a,1.525,1.957,.028,.036,.008,rgb(0x5b4a2c))}
  }
  // 通路の間に立つ両面の有孔棚。
  b.span(-4.72,-3.38,0,1.62,6.98,7.04,wood,PLY)
  for(const s of [-1,1])for(let k=0;k<3;k++){
   const y=.42+k*.4,d=7.01+s*.12
   b.span(-4.72,-3.38,y-.025,y,d-.1,d+.1,wood,PLY)
   for(let j=0;j<5;j++){const a=-4.56+j*.27;if((j+k)%2)b.box(a,y+.08,d,.2,.16,.05,rgb(tones[(j*2+k)%6]),MATTE,1,0,-s*.2);else{b.ball(a,y+.05,d,.075,.05,.08,rgb(0x55a9d6));b.span(a-.07,a+.07,y+.1,y+.17,d-.005,d+.005,rgb(0xdfe9ee))}}
  }
 }

 function orbRoom(){
  const b=batch(),{center:c,half:w,flat:e,front:n,back:f,bend}=orb,top=5.05,r=.215,rows=[.38,1.06,1.75,2.43,3.1,3.79,4.47]
  const niches=[]
  const seg=mobile?14:20
  function wall(from,to,holes,extra=[]){
   const point=perforated(b,from,to,.0,top,holes.map(([s,y])=>[s,y,r]),extra,white,seg)
   for(const hole of holes)niches.push([point,...hole])
   return point
  }
  // 奥の壁。扉の上に8列、両脇に2列ずつ。
  const across=[-2.2,-1.57,-.94,-.32,.3,.92,1.57,2.2]
  const opening=[[e-1.05,.001],[e+1.05,.001],...capsule(e-1.05,e+1.05,.1,2.76,.26,6).slice(7,21)]
  const back=[]
  for(const [i,x] of across.entries())for(let k=0;k<7;k++)if(k>3||i<2||i>5)back.push([x+e,rows[k],'back',i,k])
  // Shapeは床線で外周と接しないよう、開口の下端を1mm上げて小口で塞ぐ。
  wall([c-e,f],[c+e,f],back,[opening])
  const chamfer=Math.hypot(w-e,f-bend)
  wall([c-w,bend],[c-e,f],rows.map((y,k)=>[chamfer/2,y,'cornerL',0,k]));wall([c+e,f],[c+w,bend],rows.map((y,k)=>[chamfer/2,y,'cornerR',0,k]))
  // 左右の壁。横長の操作画面と、上端まで続く星空の縦窓を避けて7列に置く。
  const middle=bend-2.25
  for(const s of [-1,1]){
   const col=[],len=bend-n,mid=s<0?middle-n:bend-middle
   for(let i=-3;i<=3;i++)for(let k=0;k<7;k++){
    if(i===0&&k>0)continue
    if(Math.abs(i)<3&&(k===1||k===2))continue
    col.push([mid+i*.6*(s<0?1:-1),rows[k],s<0?'left':'right',i+3,k])
   }
   const screen=capsule(mid-1.4,mid+1.4,.74,1.98,.56,10),slot=capsule(mid-.19,mid+.19,2.24,top-.12,.19,8)
   const p=s<0?wall([c-w,n],[c-w,bend],col,[screen,slot]):wall([c+w,bend],[c+w,n],col,[screen,slot])
   touch(p,mid,screen,slot)
  }
  // 正面側の白い無地の壁と開口の小口。
  b.quad(card(c-w,orb.open[0],n+.004,0,top),white);b.quad(card(orb.open[1],c+w,n+.004,0,top),white)
  for(const [a,s] of [[orb.open[0],-1],[orb.open[1],1]])b.span(Math.min(a,a+s*.03),Math.max(a,a+s*.03),0,top,n-.06,n+.03,white)
  for(const a of [-.3,4.6])b.quad(card(a-.002,a+.002,n+.007,0,top),rgb(0x9b9ea3))
  b.span(c-w,c+w,top,top+.05,n-.06,n+.02,white)
  // 床。機関名の環は印刷面、周囲の余白は同じ白。
  b.quad([[c-w,level,n],[c+w,level,n],[c+w,level,bend],[c+e,level,f],[c-e,level,f],[c-w,level,bend]],rgb(0xdcdee2),GLOSS)
  b.quad(flat(orb.door[0],orb.door[1],f,theatre.front,level),rgb(0xc9ccd0),GLOSS)
  const plan=page('floor'),R=2.72,m=9.72;plan.put(flat(c-R,c+R,m-R,m+R,level+.003),[0,0,1536,1536],1.05,0)
  add(plan.b.mesh(paper('floor'),'機関名の床の環'),'orb')
  for(const [p,q] of [[[c-w,n],[c-w,bend]],[[c-w,bend],[c-e,f]],[[c-e,f],[c-1.05,f]],[[c+1.05,f],[c+e,f]],[[c+e,f],[c+w,bend]],[[c+w,bend],[c+w,n]]])b.rod([p[0],.022,p[1]],[q[0],.022,q[1]],.014,black,MATTE)
  // 扉の抱き。白い縁が前に出て、奥にシアターの暗い壁が続く。
  const jamb=capsule(c-1.05,c+1.05,.1,2.76,.26,6).slice(7,21),inner=capsule(c-.95,c+.95,.1,2.66,.2,6).slice(7,21)
  const outline=[[c+1.05,0],...jamb,[c-1.05,0]],lining=[[c+.95,0],...inner,[c-.95,0]]
  for(let i=1;i<outline.length;i++){
   const [p,q,s,t]=[outline[i-1],outline[i],lining[i],lining[i-1]]
   b.quad([[...p,f],[...q,f],[...s,f+.11],[...t,f+.11]],white);b.quad([[...t,f+.11],[...s,f+.11],[...s,f+.34],[...t,f+.34]],rgb(0x8f9298))
  }
  b.ball(c,2.93,f-.03,.045,.035,.045,steel,METAL)
  // 引き分けの白い扉。来場者が近づくと左右の壁裏へ逃がす。印字は合わせ目で分かれる。
  const text=[]
  for(const s of [-1,1]){
   const leaf=batch(),d=f+.17,x0=s<0?c-.955:c+.006,x1=s<0?c-.006:c+.955
   leaf.span(x0,x1,.02,2.68,d-.02,d+.02,rgb(0xd3d6db))
   const l=add(leaf.mesh(solid,'シアターの扉 '+(s<0?'左':'右')),'orb')
   const p=page('signs'),[x,y,ww,hh]=cells.door;p.put(card(x0,x1,d-.023,1.17,1.68),[x+(s<0?0:ww/2),y,ww/2,hh])
   const t=add(p.b.mesh(paper('signs'),'扉の印字 '+(s<0?'左':'右')),'orb')
   text.push([l,t,s])
  }
  spin.push(...text)
  b.box(c+1.0,1.35,f+.09,.05,.12,.014,dark)
  // 穴の奥行きと縁、乳白の背板、透明な棚板、展示物。
  const glass=batch()
  for(const [point,s,y,where,i,k] of niches){
   const N=seg,ring=(rad,out)=>Array.from({length:N+1},(_,j)=>point(s+rad*Math.cos(j*tau/N),y+rad*Math.sin(j*tau/N),out))
   const a=ring(r+.022,.004),q=ring(r+.018,.014),o=ring(r,.014),z=ring(r*.985,-.27)
   for(let j=0;j<N;j++){
    b.quad([a[j],a[j+1],q[j+1],q[j]],white);b.quad([q[j],q[j+1],o[j+1],o[j]],white)
    b.quad([o[j],o[j+1],z[j+1],z[j]],[.97,.97,.95],GLOW,.86)
   }
   b.quad(z.slice(0,N),[1,1,.985],GLOW,1.04)
   const h=y-.105,l=Math.sqrt(r*r-.105*.105)-.006
   glass.quad([point(s-l,h,.0),point(s+l,h,0),point(s+l,h,-.26),point(s-l,h,-.26)],[.86,.95,.98],0,.5)
   const front=point(s,h,0),behind=point(s,h,-1),dir=[front[0]-behind[0],front[2]-behind[2]]
   exhibit(b,where,i,k,point,s,h,dir)
  }
  add(b.mesh(solid,'オーブの部屋'),'orb')
  const pane=add(glass.mesh(material(clear,{},{transparent:true,depthWrite:false}),'展示棚の透明板'),'orb');pane.renderOrder=3
  if(boards.length){const p=page('signs');for(const [points,cell] of boards)p.put(points,cell,.55,.5);add(p.b.mesh(paper('signs'),'展示棚の札'),'orb')}
  chandelier()

  function touch(point,mid,screen,slot){
   const view=views.touch,show=page('screens'),out=-.035
   const uv=([s,y])=>[(view[0]+(s-mid+1.4)/2.8*view[2])/1024,(view[1]+(1.98-y)/1.24*view[3])/1024]
   show.b.quad(screen.map(([s,y])=>point(s,y,out)),[0,1.12,0],0,0,screen.map(uv))
   add(show.b.mesh(paper('screens'),'操作画面'),'orb')
   const rim=(path,color,kind,power)=>{for(let i=0;i<path.length;i++){const p=path[i],q=path[(i+1)%path.length];b.quad([point(...p,0),point(...q,0),point(...q,out-.01),point(...p,out-.01)],color,kind,power)}}
   rim(screen,dark);rim(slot,white)
   b.quad(slot.map(([s,y])=>point(s,y,out)),[1,1,1],GALAXY,1.05)
   for(const x of [-.47,.47])b.rod(point(mid+x,.75,out+.004),point(mid+x,1.97,out+.004),.0025,black,MATTE)
   for(const [p,q] of [[[-1.56,.64],[1.56,.64]],[[-1.56,2.09],[1.56,2.09]],[[-1.56,.64],[-1.56,2.09]],[[1.56,.64],[1.56,2.09]]])b.rod(point(mid+p[0],p[1],.001),point(mid+q[0],q[1],.001),.0022,rgb(0x9b9ea3),MATTE)
  }
  function chandelier(){
   // 天井の環。内外の縁は白、斜めの帯は星空の画面。
   const ringY=4.92,ro=2.35,ri=1.98,N=mobile?40:64,x=c,z=9.72
   const frameRing=batch(),at=(q,t,y)=>[x+q*Math.cos(t),y,z+q*Math.sin(t)]
   for(let i=0;i<N;i++){
    const s=i*tau/N,t=(i+1)*tau/N
    frameRing.quad([at(ro,s,ringY+.24),at(ro,t,ringY+.24),at(ro,t,ringY-.02),at(ro,s,ringY-.02)],white)
    frameRing.quad([at(ro,s,ringY-.02),at(ro,t,ringY-.02),at(ro-.07,t,ringY-.02),at(ro-.07,s,ringY-.02)],white)
    frameRing.quad([at(ro-.07,s,ringY-.02),at(ro-.07,t,ringY-.02),at(ri,t,ringY+.24),at(ri,s,ringY+.24)],[1,1,1],GALAXY,1.1)
   }
   for(let i=0;i<6;i++){const t=(i+.5)*tau/6;frameRing.rod(at(2.2,t,ringY+.2),at(2.2,t,6.5),.008,steel)}
   let state=20250413;const rand=()=>{state=(state*48271)%2147483647;return state/2147483647}
   const kinds=[[],[],[]],total=mobile?210:330
   for(let i=0;i<total;i++){
    // 中央は下へ細る密な房、外側はまばらな小球。
    const core=i<total*.62,u=rand(),t=rand()*tau,rad=core?1.02*Math.sqrt(rand())*(.42+.58*u):.85+1.05*rand()
    const y=core?2.98+1.95*u:3.15+1.75*rand(),pick=rand(),kind=core?(pick<.56?0:pick<.9?1:2):(pick<.2?0:pick<.84?1:2)
    const size=kind===0?.052+.03*rand():.034+.05*rand()
    kinds[kind].push([x+rad*Math.cos(t),y,z+rad*Math.sin(t),size])
    frameRing.rod([x+rad*Math.cos(t),y,z+rad*Math.sin(t)],[x+rad*Math.cos(t),6.4,z+rad*Math.sin(t)],.0011,[.55,.57,.6],MATTE)
   }
   add(frameRing.mesh(solid,'環状の画面と吊り線'),'orb')
   for(const [k,list] of kinds.entries()){
    const g=new T.SphereGeometry(1,mobile?12:16,mobile?8:12),p=g.attributes.position.count,tone=k===0?[1.02,1,.86]:k===1?[.92,.97,1]:[.82,.86,.92]
    g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:p},()=>tone).flat(),3))
    for(let i=0;i<p;i++)g.attributes.uv.setXY(i,k===0?GLOW:k===1?0:METAL,k===0?1.24:.62)
    const o=new T.InstancedMesh(g,k===1?material(clear,{},{transparent:true,depthWrite:false}):material(surface),list.length),mat=new T.Matrix4()
    for(const [i,[a,y,d,s]] of list.entries()){const [X,Z]=world(a,d);o.setMatrixAt(i,mat.makeScale(s,s,s).setPosition(X,y,Z))}
    o.computeBoundingSphere();o.name='P30 吊り球 '+['乳白の灯','透明','銀'][k];if(k===1)o.renderOrder=4
    add(o,'orb')
   }
  }
 }
 // 棚の中の品。位置と品目が確認できたものだけを置き、判別できない穴は空のままにする。
 function exhibit(b,where,i,k,point,s,h,dir){
  const key=where+i+k,draw=items[key];if(!draw)return
  const o=point(s,h,-.13),ax=point(s+1,h,-.13),u=[ax[0]-o[0],ax[2]-o[2]]
  // t=壁に沿う右、y=高さ、v=手前。
  const z=1.24,at=(t,y,v=0)=>[o[0]+u[0]*t*z+dir[0]*v*z,h+y*z,o[2]+u[1]*t*z+dir[1]*v*z]
  const yaw=Math.atan2(u[1],u[0])
  draw({
   box:(t,y,v,w,H,d,color,kind=MATTE,roll=0,pitch=0)=>{const p=at(t,y,v);b.box(p[0],p[1],p[2],w*z,H*z,d*z,rgb(color),kind,1,yaw,pitch,roll)},
   rod:(p,q,r,color,kind=MATTE,r2=r)=>b.rod(at(...p),at(...q),r*z,rgb(color),kind,1,r2*z),
   ball:(t,y,v,r,color,kind=MATTE,sy=1,sx=1,sv=1)=>{const p=at(t,y,v);b.ball(p[0],p[1],p[2],z*r*(Math.abs(u[0])>.7?sx:sv),z*r*sy,z*r*(Math.abs(u[0])>.7?sv:sx),rgb(color),kind)},
   card:(cell,w,H,y=0,v=0)=>boards.push([[at(-w/2,y+H,v),at(w/2,y+H,v),at(w/2,y,v),at(-w/2,y,v)],cell])
  })
 }

 function cinema(){
  const b=batch(),{front:f,center:m,width:w,depth:D,height:H,exit}=theatre,door=orb.door
  // 正面側の平らな灰色の壁と、半球の切り口。
  b.quad([[-6,level,f],[6,level,f],[6,level,21],[-6,level,21]],rgb(0x3d3f44),CARPET)
  const wall=(l,r,y0,y1)=>b.quad(card(l,r,f+.02,y0,y1),grey)
  wall(-6,exit[0],0,H+.4);wall(exit[1],door[0],0,H+.4);wall(door[1],6,0,H+.4);wall(exit[0],exit[1],2.5,H+.4);wall(door[0],door[1],2.66,H+.4)
  for(const [l,r,t] of [[...exit,2.5],[...door,2.66]]){
   for(const [p,q,y0,y1] of [[l-.05,l,0,t],[r,r+.05,0,t],[l-.05,r+.05,t,t+.05]])b.span(p,q,y0,y1,f+.0,f+.06,rgb(0x85888d))
   // 丸い上隅は三角の小片で欠く。
   for(const s of [0,1])b.quad(s?[[r,t,f+.05],[r,t-.2,f+.05],[r-.06,t-.06,f+.05],[r-.2,t,f+.05]]:[[l,t,f+.05],[l,t-.2,f+.05],[l+.06,t-.06,f+.05],[l+.2,t,f+.05]],grey)
  }
  const dome=batch(),N=mobile?40:64,M=mobile?14:22
  const p=(i,j)=>{
   // 横断面は床から立ち上がる半楕円、奥は1.4mの直線部のあと半円で閉じる。
   const t=i*Math.PI/N,e=j*half/M,y=H*Math.sin(e),k=Math.cos(e)
   return [-w*k*Math.cos(t),y,m+D*k*Math.sin(t)]
  }
  for(let j=0;j<M;j++){
   for(let i=0;i<N;i++)dome.quad([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],white)
   for(const i of [0,N]){const q=p(i,j),r=p(i,j+1);dome.quad([[q[0],q[1],f+.03],q,r,[r[0],r[1],f+.03]],white)}
  }
  const show=add(dome.mesh(material(screening,{map:{value:prints.map('land')}}),'半球の上映面'),'show');show.renderOrder=-1
  // 座面の色が混じる丸椅子と、前方の低い長椅子。
  const tones=[0xb5342f,0xd9a520,0x3b8a4a,0x2c66a8,0xcf6b2c,0x6d2430]
  for(const [i,[a,d]] of stools.entries()){
   b.rod([a,.43,d],[a,.455,d],.165,rgb(tones[(i*5+(i>>2))%6]),MATTE);b.rod([a,.40,d],[a,.43,d],.15,wood,PLY)
   for(let k=0;k<4;k++){const t=(k+.5)*half;b.rod([a+.115*Math.cos(t),.4,d+.115*Math.sin(t)],[a+.17*Math.cos(t),.012,d+.17*Math.sin(t)],.013,wood,PLY)}
  }
  for(const [a,d] of benches)b.span(a-.75,a+.75,.012,.36,d-.28,d+.28,rgb(0xcbbfa6),CARPET)
  // 操作卓、椅子、帯の仕切り、壁の投影機。
  b.span(-1.9,-.76,0,.98,13.26,13.98,rgb(0x55585d));b.span(-1.95,-.72,.98,1.01,13.24,14.02,rgb(0x2a2c30));b.box(-1.3,1.14,13.6,.42,.26,.02,black,METAL,1,0,-.2)
  b.quad([[-1.5,1.25,13.625],[-1.1,1.25,13.625],[-1.1,1.03,13.58],[-1.5,1.03,13.58]],[.12,.2,.3],GLOW,.7)
  for(const [a,y] of [[-.5,3.35],[-3.1,3.75],[3.75,3.55]]){b.span(a-.26,a+.26,y-.2,y-.17,f+.02,f+.5,dark);for(const s of [0,.21]){b.span(a-.2,a+.2,y-.16+s,y+.02+s,f+.08,f+.46,rgb(0x9da0a4));b.rod([a+.08,y-.07+s,f+.46],[a+.08,y-.07+s,f+.5],.045,black)}}
  const sign=page('signs');for(const [l,r,t] of [[...exit,2.5],[...door,2.66]])sign.put(card((l+r)/2+.15,(l+r)/2-.15,f+.075,t+.12,t+.30),cells.exit,.2,.9)
  add(sign.b.mesh(paper('signs'),'シアターの誘導灯'),'show')
  b.span(-6,6,H+.4,H+.45,f-.1,f+.1,dark);b.quad([[-6,H+.4,f],[6,H+.4,f],[6,7.1,f],[-6,7.1,f]],dark)
  add(b.mesh(solid,'シアターの床・壁・席'),'show')
 }

 function special(){
  const b=batch(),sign=page('signs'),panel=page('exhibit'),screen=page('screens')
  const top=4.4,right=-1.62,back=13.02,left=-5.93
  // 合板の壁と白い格子。右は展示板、左は横目地だけの上壁と映像。
  b.span(right,right+.05,0,top,6.95,back,wood,PLY);b.span(left-.04,left,0,top,7.5,back,wood,PLY)
  const ex=theatre.exit,y0=2.52
  for(const [l,r,p,q] of [[left,ex[0],0,top],[ex[1],right,0,top],[ex[0],ex[1],y0,top]])b.span(l,r,p,q,back,back+.045,wood,PLY)
  for(let i=0;i<10;i++){const d=back-.02-i*.62;b.span(right-.035,right,.02,top,d-.016,d+.016,bar)}
  for(let k=0;k<8;k++){const y=.36+k*.56;b.span(right-.035,right,y-.016,y+.016,6.98,back,bar);for(const [l,r] of [[left,ex[0]-.06],[ex[1]+.06,right]])if(y<2.6)b.span(l,r,y-.016,y+.016,back-.035,back,bar);if(y>=2.6)b.span(left,right,y-.016,y+.016,back-.035,back,bar)}
  for(let i=0;i<8;i++){const a=left+.02+i*.61;if(a<ex[0]-.05||a>ex[1]+.05)b.span(a-.016,a+.016,.02,top,back-.035,back,bar);else b.span(a-.016,a+.016,2.6,top,back-.035,back,bar)}
  b.span(right-.05,right+.06,0,top,6.93,6.99,bar);b.span(left,right,top,top+.05,back-.03,back+.05,wood,PLY)
  {
   const outer=[[ex[1]+.09,0],...capsule(ex[0]-.09,ex[1]+.09,.1,2.59,.3,6).slice(7,21),[ex[0]-.09,0]],inner=[[ex[1],0],...capsule(ex[0],ex[1],.1,2.5,.24,6).slice(7,21),[ex[0],0]]
   for(let i=1;i<outer.length;i++){const [p,q,s,t]=[outer[i-1],outer[i],inner[i],inner[i-1]],near=back-.055;b.quad([[...p,near],[...q,near],[...s,near],[...t,near]],white);b.quad([[...t,near],[...s,near],[...s,back+.03],[...t,back+.03]],rgb(0xc9ccd0));b.quad([[...p,near],[...q,near],[...q,back],[...p,back]],white)}
   for(const [x,s] of [[ex[0],1],[ex[1],-1]])b.quad([[x,2.5,back-.03],[x,2.26,back-.03],[x+s*.07,2.43,back-.03],[x+s*.24,2.5,back-.03]],white)
  }
  for(const s of [-1,1]){
   const leaf=batch(),m=(ex[0]+ex[1])/2,x0=s<0?ex[0]-.01:m+.004,x1=s<0?m-.004:ex[1]+.01
   leaf.span(x0,x1,.02,2.52,back+.065,back+.1,rgb(0xb9c6d2));leaf.span(s<0?x1-.1:x0+.07,s<0?x1-.07:x0+.1,.95,1.2,back+.055,back+.065,steel,METAL)
   exits.push([add(leaf.mesh(solid,'シアター出口の戸 '+(s<0?'左':'右')),'special'),s])
  }
  b.quad(flat(ex[0],ex[1],back,theatre.front+.02,level+.002),rgb(0x85807a),GLOSS)
  // 左の映像壁。黒い枠と5面分の継ぎ目。
  b.span(left,left+.1,.3,2.62,8.72,12.45,black);screen.put([[left+.106,2.5,8.98],[left+.106,2.5,12.3],[left+.106,.55,12.3],[left+.106,.55,8.98]],views.wall,0,1.08)
  for(let i=1;i<5;i++)b.rod([left+.108,.55,8.98+i*.664],[left+.108,2.5,8.98+i*.664],.0018,black,MATTE);b.rod([left+.108,1.525,8.98],[left+.108,1.525,12.3],.0018,black,MATTE)
  b.span(left,left+.13,2.62,top,8.62,back,wood,PLY)
  // 机形の操作画面と、足元を一周する17色の輪。
  const [ta,td,tw,tl]=table
  for(let i=0;i<17;i++){
   const g=.035,s=i*tau/17+g,t=(i+1)*tau/17-g,k=rgb(parseInt(sdg[i].slice(1),16)),P=(r,q)=>[ta+r*Math.sin(q),level+.006,td+r*Math.cos(q)]
   for(let j=0;j<4;j++){const u=s+(t-s)*j/4,v=s+(t-s)*(j+1)/4;b.quad([P(1.2,u),P(1.2,v),P(1.92,v),P(1.92,u)],k,GLOSS)}
  }
  for(let i=0;i<48;i++){const s=i*tau/48,t=(i+1)*tau/48,P=(r,q)=>[ta+r*Math.sin(q),level+.003,td+r*Math.cos(q)];b.quad([P(1.14,s),P(1.14,t),P(1.98,t),P(1.98,s)],rgb(0xe4dfd8),GLOSS)}
  b.span(ta-.34,ta+.34,0,.74,td-.62,td+.62,white);b.span(ta-tw/2,ta+tw/2,.74,.86,td-tl/2,td+tl/2,white);b.span(ta-tw/2+.025,ta+tw/2-.025,.86,.866,td-tl/2+.025,td+tl/2-.025,black,GLOSS)
  for(const s of [-1,1])screen.put([[ta-.46,.869,td+(s<0?-.9:.03)],[ta-.46,.869,td+(s<0?-.03:.9)],[ta+.46,.869,td+(s<0?-.03:.9)],[ta+.46,.869,td+(s<0?-.9:.03)]],views.table,0,.92)
  // 2025年10月上旬の防災機関（UNDRR）の回。左奥から右手前へ並ぶ。
  // 3段。右の壁は奥の角から、危険とは何か→インフラ→コロンビア…の順（来場映像812・850〜914秒）。
  const wide=.58,tall=.726,row=[.31,1.055,1.8]
  const onRight=(d,k,name)=>{const y=row[k];panel.put([[right-.055,y+tall,d+wide/2],[right-.055,y+tall,d-wide/2],[right-.055,y,d-wide/2],[right-.055,y,d+wide/2]],panelCell(name),1.04);b.span(right-.052,right-.03,y,y+tall,d-wide/2,d+wide/2,white)}
  const post=i=>back-.33-i*.62
  for(const [i,k,name] of [[0,1,'risk'],[0,0,'whatif'],[1,1,'infra'],[1,0,'barbados'],[2,2,'colombia'],[2,1,'infraJa'],[2,0,'somalia'],[4,1,'sendai'],[4,0,'about'],[5,1,'japan'],[5,0,'didyou'],[6,1,'law']])onRight(post(i),k,name)
  const onBack=(a,y,name)=>{panel.put(card(a-wide/2,a+wide/2,back-.055,y,y+tall),panelCell(name),1.04);b.span(a-wide/2,a+wide/2,y,y+tall,back-.052,back-.03,white)}
  for(const [k,name] of [[2,'title'],[1,'intro'],[0,'everybody']])onBack(-1.98,row[k],name)
  onBack(-4.95,row[1],'head');onBack(-4.95,row[0],'tsunami')
  // 手前へ斜めに張り出す白い箱形の映像端末。
  const monitor=(point,w)=>{
   const q=(s,y,v)=>point([s,y,v]),f=[[-w,1.66,.02],[w,1.66,.02],[w,1.3,.16],[-w,1.3,.16]],e=[[-w,1.3,.16],[w,1.3,.16],[w,.96,.16],[-w,.96,.16]]
   b.quad(f.map(p=>q(...p)),white);b.quad(e.map(p=>q(...p)),white);b.quad([[-w,.96,.16],[w,.96,.16],[w,.96,0],[-w,.96,0]].map(p=>q(...p)),white)
   for(const s of [-w,w])b.quad([[s,1.66,.02],[s,1.3,.16],[s,.96,.16],[s,.96,0],[s,1.66,0]].map(p=>q(...p)),white)
   screen.put([[-.19,1.255,.164],[.19,1.255,.164],[.19,1.02,.164],[-.19,1.02,.164]].map(p=>q(...p)),views.monitor,0,1.1)
  }
  monitor(([s,y,v])=>[right-.03-v,y,back-.33-3*.62-s],.28);monitor(([s,y,v])=>[-2.56+s,y,back-.03-v],.24)
  // 吹き出し形の札。青い縁を含む立体の板。
  function bubble(point,cell){
   const path=capsule(-.42,.42,2.1,2.62,.13,5),tail=[[.1,2.1],[.02,1.96],[-.06,2.1]]
   const shape=grow=>[...path.slice(0,6).map(([x,y])=>[x*grow,(y-2.36)*grow+2.36]),...path.slice(6).map(([x,y])=>[x*grow,(y-2.36)*grow+2.36])]
   b.quad(shape(1.05).map(([x,y])=>point(x,y,.05)),rgb(0x2f86c0));b.quad(tail.map(([x,y])=>point(x,y-.012,.05)),rgb(0x2f86c0));b.quad(tail.map(([x,y])=>point(x*.8,y+.016,.055)),bar)
   sign.b.quad(path.map(([x,y])=>point(x,y,.056)),[1.05,0,0],0,0,path.map(([x,y])=>[(cell[0]+(x+.42)/.84*cell[2])/2048,(cell[1]+(2.62-y)/.52*cell[3])/1536]))
   const rim=shape(1.05);for(let i=0;i<rim.length;i++){const p=rim[i],q=rim[(i+1)%rim.length];b.quad([point(...p,.05),point(...q,.05),point(...q,0),point(...p,0)],rgb(0x2f86c0))}
  }
  bubble((x,y,v)=>[right-.03-v,y+.05,10.2-x],cells.bubbleB);bubble((x,y,v)=>[-5.2+x,y-.1,back-.03-v],cells.bubbleA)
  // 特別展の吊り布は展示側が表。受付側からは裏返しに透ける。
  const [x,y,w,h]=cells.banner
  for(let i=0;i<5;i++){const a=-1.98-i*.72;sign.put([[a,4.22,7.46+(i%2)*.04],[a-.68,4.22,7.46+(i%2)*.04],[a-.68,2.78,7.5],[a,2.78,7.5]],[x+i*w/5+7,y,w/5-14,h],1.05);for(const s of [.06,.62])b.rod([a-s,4.22,7.48],[a-s,6.4,7.48],.003,steel)}
  // 質問に答えて回すカプセル機。水色と白の球を窓の奥まで積む。
  const g0=7.56,g1=8.58,face=-5.16
  b.span(left,face-.3,0,2.2,g0,g1,rgb(0x1482bd));for(const [p,q,r,s] of [[0,1.16,g0,g1],[1.98,2.2,g0,g1],[1.16,1.98,g0,g0+.07],[1.16,1.98,g1-.07,g1]])b.span(face-.3,face,p,q,r,s,rgb(0x1482bd))
  b.span(face-.29,face-.02,1.955,1.975,g0+.1,g1-.1,[.62,.92,1],GLOW,1.5)
  sign.put([[face+.004,1.96,g0+.26],[face+.004,1.96,g1-.26],[face+.004,1.8,g1-.26],[face+.004,1.8,g0+.26]],cells.gacha,.3,.8)
  sign.b.quad(Array.from({length:32},(_,i)=>[face+.006,.66+.42*Math.sin(-i*tau/32),(g0+g1)/2+.42*Math.cos(-i*tau/32)]),[1.02,0,0],0,0,Array.from({length:32},(_,i)=>[(cells.goal[0]+220+214*Math.cos(i*tau/32))/2048,(cells.goal[1]+220+214*Math.sin(i*tau/32))/1536]))
  b.rod([face,.66,(g0+g1)/2],[face+.012,.66,(g0+g1)/2],.19,rgb(0x1482bd),MATTE);b.rod([face+.01,.66,(g0+g1)/2],[face+.05,.66,(g0+g1)/2],.085,steel);b.rod([face+.012,.66,(g0+g1)/2],[face+.018,.66,(g0+g1)/2],.12,[.7,.92,1],GLOW)
  b.span(face-.01,face+.1,.12,.2,8.0,8.16,rgb(0x0e6ba0))
  for(let i=0;i<13;i++)for(let j=0;j<6;j++)for(let k=0;k<2;k++){const d=g0+.12+i*.066+(j%2)*.03,yy=1.2+j*.058+.014*Math.sin(i*1.7+j);b.ball(face-.05-k*.07,yy,d,.034,.034,.034,(i*5+j*3+k)%2?rgb(0x3f9fc0):rgb(0xeae4d4),MATTE,1,tiny)}
  add(b.mesh(solid,'特別展の造作'),'special');add(sign.b.mesh(paper('signs'),'特別展の札と吊り布'),'special');add(panel.b.mesh(paper('exhibit'),'防災機関の展示板'),'special');add(screen.b.mesh(paper('screens'),'特別展の画面'),'special')
 }

 // 近くの棟だけに属する既存の閉扉。最初の更新で親場面から正面の部材を探し、開口の中の戸板だけを畳む。
 let folded=null
 function openDoors(){
  const front=own[0].parent?.getObjectByName('P30 国連パビリオン正面')
  if(!front)return
  folded=[]
  const m=new T.Matrix4(),p=V(),s=V(),r=new T.Quaternion()
  for(const o of front.children){
   if(!o.isInstancedMesh||!o.instanceMatrix.array)continue
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);m.decompose(p,r,s)
    const a=p.x-30.26
    const leaf=[doors.exit,doors.entry].some(([l,r])=>a>l+.03&&a<r-.03)&&p.z<-1.58&&p.z>-1.82&&p.y>.04&&p.y<2.1&&p.y+s.y/2<3.27
    if(!leaf)continue
    folded.push([o,i,m.clone()]);o.setMatrixAt(i,m.makeScale(0,0,0).setPosition(p));o.instanceMatrix.needsUpdate=true
   }
  }
 }
 function closeDoors(){for(const [o,i,m] of folded||[])if(o.instanceMatrix?.array){o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true}folded=null}
 // 引き分け戸。0が閉、1が開。前後3m以内で開き、離れると閉じる。
 const gates=[{d:13,a:orb.center,travel:.955,open:0,parts:()=>spin.flatMap(([l,t,s])=>[[l,s],[t,s]])},{d:13.1,a:(theatre.exit[0]+theatre.exit[1])/2,travel:.86,open:0,parts:()=>exits}]
 let last
 function update(camera,seconds){
  if(!folded)openDoors()
  const {x,y,z}=camera.position,[a,d]=local(x,z),away=Math.hypot(Math.max(0,Math.abs(a)-6),Math.max(0,-d,d-21),Math.max(0,y-6))
  const within=away<.01&&d>1.2,dt=last===undefined?1:Math.min(.1,Math.max(0,seconds-last));last=seconds
  let ajar=false
  for(const gate of gates){
   const near=Math.abs(a-gate.a)<2.6&&Math.abs(d-gate.d)<3.1,before=gate.open
   gate.open=near?Math.min(1,before+dt*1.4):Math.max(0,before-dt*1.1)
   if(gate.open!==before){
    const ease=gate.open*gate.open*(3-2*gate.open)*gate.travel
    for(const [m,s] of gate.parts()){m.position.set(-frame[0]*s*ease,0,-frame[1]*s*ease);m.updateMatrix()}
   }
   ajar||=gate.open>0
  }
  for(const m of own){
   const zone=m.userData.zone
   m.visible=zone==='front'?away<48:zone==='show'?within&&(ajar||d>13):zone==='orb'?away<34&&(d<13.6||a>-1):away<30&&(d<13.6||a<0)
  }
  if(away>34)return
  prints.next(d>13?['land','signs']:d>6.9&&a>-1.4?['floor','screens','signs']:d>6.9?['exhibit','screens','signs']:['relief','signs','timeline'])
 }
 return {
  floor,update,
  dispose(){
   closeDoors();prints.dispose();spin.length=exits.length=0
   for(const m of own)if(m.isInstancedMesh)m.dispose()
  }
 }
}
const tiny=new T.IcosahedronGeometry(1,1)
const boards=[]
// 奥の壁は左から0〜7列、下から0〜6段。映像39・42秒と35〜37秒で判別した品。
const items={
 back00:o=>{o.box(0,.085,0,.075,.15,.012,0x15171b,METAL)},
 back10:o=>{o.box(0,.07,.02,.16,.085,.085,0x1c1e22,MATTE);o.ball(0,.07,-.03,.08,0x25282d,MATTE,.6);o.rod([-.08,.07,0],[.08,.07,0],.05,0x15171a)},
 back01:o=>{o.box(0,.1,0,.026,.2,.02,0xe9eaea)},
 back11:o=>o.card(cells.people,.24,.13,.03),
 back02:o=>{o.box(0,.1,0,.23,.16,.02,0x101216,METAL);o.box(0,.012,0,.12,.012,.08,0x2a2d31)},
 back12:o=>{for(let i=0;i<6;i++)o.box(-.066+(i%3)*.066,.05+(i>2?.094:0),0,.06,.088,.04,[0xc93b8f,0x4c9f38,0x26a0d0,0xe5243b,0xf0b323,0xfd6925][i])},
 back03:o=>{o.box(.05,.085,0,.17,.022,.022,0x2e3033,METAL);o.rod([-.01,.075,0],[.035,.075,0],.026,0x3a3d40,METAL);o.box(-.05,.045,0,.034,.085,.022,0x3b2a20,MATTE,.42);o.rod([-.01,.045,-.006],[-.01,.045,.006],.02,0x2e3033,METAL)},
 back13:o=>{o.ball(0,.085,0,.085,0xeceae4);for(let i=0;i<9;i++){const t=i*2.4,y=1-(i+.5)*2/9,r=Math.sqrt(1-y*y);o.ball(.066*r*Math.cos(t),.085+.066*y,.066*r*Math.sin(t),.026,[0xe5243b,0xfcc30b,0x4c9f38,0x26bde2,0xdd1367][i%5])}},
 back04:o=>{o.ball(0,.105,0,.082,0x2fa3b4);o.ball(-.02,.12,.03,.056,0x6faa58);o.rod([0,.0,0],[0,.03,0],.045,0x2a7f92)},
 back14:o=>{o.ball(-.045,.105,0,.068,0xc21b26);o.ball(.045,.105,0,.068,0xc21b26);o.ball(0,.062,0,.07,0xc21b26,MATTE,.8,1.25)},
 back24:o=>{o.rod([0,0,0],[0,.19,0],.006,0xc09a45,METAL);o.rod([-.09,.175,0],[.09,.175,0],.005,0xc09a45,METAL);o.rod([0,0,0],[0,.012,0],.05,0xc09a45,METAL);for(const s of [-1,1]){o.rod([s*.09,.175,0],[s*.09,.085,0],.0025,0xc09a45,METAL);o.ball(s*.09,.075,0,.04,0xc09a45,METAL,.32)}},
 back34:o=>o.card(cells.wifi,.18,.18,.01),
 back44:o=>{o.box(0,.1,0,.15,.17,.012,0x9bb93f);o.rod([.03,.09,.02],[.03,.09,.026],.05,0xd9e2d8,METAL);o.rod([.06,.05,.022],[.1,.0,.022],.008,0x33363a)},
 back54:o=>{o.ball(0,.09,0,.085,0x365d86,MATTE,1,1,.7);for(let i=0;i<14;i++){const t=i*.7,r=.012+i*.0046;o.ball(r*Math.cos(t),.09+r*Math.sin(t),.056,.012,0x8fb6d2)}},
 back64:o=>{o.box(0,.05,0,.16,.06,.07,0x15181d);for(const s of [-1,1])o.rod([s*.04,.05,.035],[s*.04,.05,.05],.027,0x2f6fb0,METAL)},
 back74:o=>{o.ball(-.04,.045,0,.055,0xd3b48b,MATTE,.7);o.ball(.045,.06,0,.06,0xe6d6bd,MATTE,.9)},
 back05:o=>{for(const [t,k] of [[-.045,0xd0303a],[.05,0xe79a9d]]){o.ball(t,.05,0,.045,k);o.ball(t,.115,0,.04,0xf0cdb4);o.ball(t,.135,-.008,.04,k,MATTE,.7)}},
 back25:o=>{for(let i=0;i<17;i++){const t=i*tau/17;o.box(.07*Math.sin(t),.1+.07*Math.cos(t),0,.021,.046,.01,parseInt(sdg[i].slice(1),16),MATTE,-t)}},
 back45:o=>o.card(cells.icoca,.16,.112,.03),
 back65:o=>{o.box(0,.09,0,.19,.13,.02,0x1d5fae);o.box(0,.1,.011,.12,.02,.002,0xe9f0f6)},
 back75:o=>{o.ball(0,.05,0,.05,0xe9b9ae);o.ball(0,.115,0,.04,0xf0cbb8);for(const s of [-1,1])o.ball(s*.055,.05,.02,.02,0xe9b9ae)},
 back63:o=>{o.rod([0,0,0],[0,.06,0],.05,0x1c55a4);o.rod([0,.06,0],[0,.16,0],.034,0xcfdde3,METAL,.055);o.rod([0,.16,0],[0,.168,0],.075,0xe2e8ea,METAL)},
 back73:o=>{o.box(0,.05,0,.15,.05,.12,0x191b1f);o.box(0,.11,-.045,.14,.13,.03,0x202227,MATTE,0,.18);for(const s of [-1,1]){o.box(s*.07,.08,0,.022,.075,.11,0x26282e);o.box(s*.05,.17,-.04,.03,.045,.05,0x26282e)}},
 back62:o=>{const k=0x3b3d42;for(const [y0,y1,r0,r1] of [[0,.05,.05,.03],[.05,.11,.03,.014],[.11,.2,.012,.003]])for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])o.rod([s*r0,y0,t*r0],[s*r1,y1,t*r1],.004,k);for(const [y,r] of [[.05,.034],[.11,.018]])o.box(0,y,0,r*2,.006,r*2,k)},
 back72:o=>o.card(cells.zeros,.17,.14,.02),
 back61:o=>{o.box(0,.032,0,.19,.036,.08,0x5f8fb8,METAL);o.box(-.008,.064,0,.1,.036,.07,0x34495c,METAL);for(const s of [-1,1])for(const t of [-1,1])o.rod([s*.058,.018,t*.034],[s*.058,.018,t*.044],.018,0x17181a)},
 back71:o=>{o.rod([0,0,0],[0,.045,0],.03,0x4a3421);o.rod([-.05,.045,0],[.06,.05,0],.009,0x4a3421);o.ball(0,.1,0,.032,0x2f8f7a,METAL,1.7);o.ball(.012,.165,0,.024,0x6a3fae,METAL);o.rod([.03,.17,0],[.095,.187,0],.004,0x17181a);o.rod([-.01,.07,0],[-.05,.0,0],.012,0x24517f,METAL,.02)},
 back60:o=>{for(const t of [-.06,0,.06])o.rod([t,.02,0],[t*1.15,.19,0],.007,0x3fa2dc);for(const y of [.03,.08,.13,.18])o.box(0,y,0,.16+.02*Math.sin(y*16),.009,.012,0x3fa2dc);o.box(0,.105,-.012,.19,.2,.006,0x8fd0ee)},
 back70:o=>{o.rod([0,0,0],[0,.008,0],.05,0x26282b);o.rod([0,.0,0],[0,.1,0],.005,0x26282b);for(const s of [-1,1]){o.rod([0,.1,0],[s*.045,.13,0],.004,0x26282b);o.rod([s*.045,.13,0],[s*.05,.2,0],.004,0x26282b)}o.ball(.03,.02,.03,.018,0x8f9498,METAL,.5)},
 cornerL00:o=>{const k=0xe64c86;o.box(-.03,.07,0,.13,.012,.05,k,MATTE,.7);o.box(.04,.08,0,.13,.012,.05,k,MATTE,-.75);o.box(0,.05,0,.05,.05,.03,k,MATTE,.78);o.rod([.05,.05,0],[.1,.13,0],.007,k,MATTE,.012);o.rod([-.04,.05,0],[-.1,.11,0],.007,k,MATTE,.012)},
 cornerL01:o=>{o.box(0,.03,0,.19,.012,.12,0x24416e,METAL,0,.5);for(let i=0;i<4;i++)o.box(-.07+i*.047,.04,.0,.002,.014,.115,0xb8c7d6,METAL,0,.5)},
 cornerL02:o=>{o.rod([0,0,0],[0,.04,0],.05,0x2a2622);o.rod([0,.04,0],[0,.09,0],.018,0xb08a3c,METAL,.03);o.ball(0,.13,0,.05,0xc39a42,METAL,1.1);for(const s of [-1,1])o.ball(s*.055,.14,0,.02,0xc39a42,METAL,1.3)},
 cornerL03:o=>{for(const t of [-.05,.015]){o.rod([t,0,0],[t,.085,0],.024,0xdfe7ea,METAL);o.rod([t,.085,0],[t,.11,0],.016,0x9aa3a8,METAL)}o.rod([.03,.02,.04],[.1,.02,.03],.008,0xe9eef0)},
 cornerL04:o=>{o.rod([0,.1,-.01],[0,.1,.002],.09,0xeef1f3);for(let i=0;i<10;i++){const t=i*tau/10;o.rod([.06*Math.cos(t),.1+.06*Math.sin(t),.004],[.06*Math.cos(t+.63),.1+.06*Math.sin(t+.63),.004],.004,0x33548a)}o.rod([-.045,.1,.004],[.045,.1,.004],.003,0x33548a);o.rod([0,.055,.004],[0,.145,.004],.003,0x33548a)},
 left60:o=>{o.ball(0,.075,0,.04,0x17191c,MATTE,1.5);o.ball(.0,.075,.014,.032,0xeef0ee,MATTE,1.45);o.ball(.005,.15,0,.028,0x17191c);o.ball(.018,.152,.012,.02,0xeef0ee);o.rod([.03,.15,.0],[.062,.143,0],.012,0xe2732a,MATTE,.004);for(const s of [-1,1])o.box(s*.06,.1,0,.075,.02,.03,0x17191c,MATTE,s*.8)},
 left50:o=>{o.rod([0,0,0],[0,.08,0],.004,0x5f8f4b);for(const s of [-1,1])o.ball(s*.042,.105,0,.045,0x3f9b62,MATTE,.62,1.1,.25)},
 left40:o=>{o.box(0,.1,0,.14,.18,.014,0xb9c0c5,METAL);o.box(0,.1,.009,.1,.14,.004,0xf2f3f3);o.box(0,.11,.013,.035,.07,.008,0xdfe2e4)},
 left64:o=>{o.ball(0,.085,0,.044,0xf4f3ef,MATTE,.8,1.4);o.ball(.055,.125,0,.024,0xf4f3ef);for(const s of [-1,1])o.box(-.01,.13,s*.035,.08,.012,.07,0xf4f3ef,MATTE,.3);o.box(-.08,.085,0,.05,.01,.04,0xf4f3ef)},
 left54:o=>{o.rod([0,.02,0],[0,.17,0],.01,0x2a2d31,METAL);o.rod([-.045,.135,0],[.045,.135,0],.007,0x2a2d31,METAL);for(let i=0;i<8;i++){const t=.35+i*.306;o.rod([-.07*Math.cos(t),.075-.06*Math.sin(t),0],[-.07*Math.cos(t+.306),.075-.06*Math.sin(t+.306),0],.01,0x2a2d31,METAL)}o.ball(0,.18,0,.017,0x2a2d31,METAL)},
 left63:o=>o.card(cells.safety,.15,.21,.0),
 left53:o=>{o.box(0,.12,0,.17,.008,.17,0x15171c,MATTE,.06);o.rod([0,.075,0],[0,.115,0],.055,0x15171c);o.rod([-.05,.115,.06],[-.05,.02,.075],.003,0x2341a0);o.rod([-.05,.03,.075],[-.05,-.03,.075],.008,0x2341a0)},
 left02:o=>{o.ball(0,.05,0,.075,0x2f86c4,MATTE,.72);o.box(0,.028,.075,.1,.008,.06,0x2676b0);o.box(0,.06,.068,.04,.016,.012,0xeaf4fa)},
 left03:o=>{o.rod([0,0,0],[0,.14,0],.021,0xeff0f0);o.rod([0,.14,0],[0,.19,0],.021,0x2d3035,MATTE,.002);o.box(0,.03,.0,.09,.04,.008,0x2d3035);for(const s of [-1,1])o.rod([s*.033,0,0],[s*.033,.1,0],.009,0xe88436)},
 left23:o=>{for(let i=0;i<17;i++){const t=i*tau/17;o.box(.066*Math.sin(t),.1+.066*Math.cos(t),0,.02,.044,.01,parseInt(sdg[i].slice(1),16),MATTE,-t)}},
 left13:o=>{o.rod([0,.1,-.006],[0,.1,.006],.075,0xb38a3a,METAL);o.rod([0,.1,.006],[0,.1,.008],.05,0xc7a55c,METAL)},
 left04:o=>{o.ball(0,.13,0,.05,0xf0e6bf,METAL);o.rod([0,.06,0],[0,.09,0],.026,0xb7a47c,METAL);o.rod([0,.03,0],[0,.06,0],.022,0x9b9ea1,METAL)},
 cornerR00:o=>{o.box(0,.09,0,.13,.17,.01,0xe9e9e6);o.box(0,.1,.006,.1,.11,.003,0xb9bfc6)},
 cornerR01:o=>o.card(cells.es,.19,.12,.03),
 cornerR02:o=>{o.ball(-.03,.09,0,.045,0xf1f1ee,MATTE,1.3);o.ball(.03,.09,0,.045,0xf1f1ee,MATTE,1.3)},
 cornerR03:o=>{const k=0x26292d;o.box(0,.02,0,.15,.02,.07,k);o.box(0,.055,0,.08,.05,.05,k);o.box(0,.09,0,.11,.012,.06,k);o.box(0,.115,0,.05,.035,.035,k);o.box(0,.14,0,.075,.01,.045,k)},
 cornerR04:o=>{o.rod([0,0,0],[0,.03,0],.04,0x4b3a2c);o.rod([0,.03,0],[.03,.11,0],.012,0x2b221c);for(const [t,y,r] of [[-.05,.1,.03],[.06,.12,.035],[.01,.15,.04],[-.02,.12,.026]])o.ball(t,y,0,r,0x1f2a22,MATTE,.7)},
 cornerR05:o=>{o.box(0,.1,0,.045,.19,.02,0x2a9fd0);o.box(0,.12,0,.14,.045,.02,0x2a9fd0)},
 right60:o=>{const k=0xa745a8;for(let i=0;i<14;i++){const t=-.55+i*.32,x=.036*Math.cos(t),y=.14+.036*Math.sin(t);if(t<3.7)o.rod([x,y,0],[.036*Math.cos(t+.32),.14+.036*Math.sin(t+.32),0],.01,k)}o.rod([-.03,.12,0],[.055,.0,.006],.01,k);o.rod([.03,.12,0],[-.055,.0,-.006],.01,k)},
 right64:o=>{const k=0xc4161c;o.box(0,.09,0,.12,.17,.08,k);o.box(0,.182,0,.135,.016,.092,k);o.box(0,.135,.042,.075,.014,.006,0x1a1a1c);o.box(0,.08,.042,.06,.05,.003,0xe9e4d8)},
 right63:o=>{o.rod([0,0,0],[0,.13,0],.048,0xe9ecee);o.rod([0,.13,0],[0,.165,0],.032,0x2a55a5);o.rod([.05,.03,0],[.085,.07,0],.009,0xe9ecee);o.rod([.085,.07,0],[.05,.115,0],.009,0xe9ecee)},
 right65:o=>{o.ball(0,.09,0,.08,0x4aa6a4,MATTE,.9);o.ball(.02,.12,.02,.055,0x8a6a45,MATTE,.7)}
}
