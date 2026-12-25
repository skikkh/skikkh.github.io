// P05 ペルー館。同じ棟の外装・隣館を残し、二つの入口から館内を歩けるようにする。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {axis,local,level,drum} from './hall-p05-plan.js'
import {kit} from './hall-p05-kit.js'
import {glow} from './hall-p05-light.js'
import {prints} from './hall-p05-prints.js'
import {rooms} from './hall-p05-rooms.js'
const vertex=`
 attribute vec4 finish;
 attribute vec3 lumen;
 varying vec3 P,Q,face3,lit;
 varying vec4 tone;
 varying vec2 mark;
 void main(){
  P=(modelMatrix*vec4(position,1.)).xyz;
  Q=position;face3=normal;lit=lumen*2.5;tone=finish;mark=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
// 共通の舗装素材にはひび割れが含まれるため使わず、格子の乱数を補間した粒で質感を付ける。
const speckle=`
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float speck(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
 }
`
const shared=`
 uniform float captureFloor;
 uniform sampler2D p05Ink;
 varying vec3 P,Q,face3,lit;
 varying vec4 tone;
 varying vec2 mark;
 const vec2 heading=vec2(${axis.k},${axis.s});
 const vec3 hub=vec3(${drum.a.toFixed(2)},0.,${drum.c.toFixed(2)});
 // 世界の向きを館内の軸へ戻す。
 vec3 indoors(vec3 w){return vec3(heading.x*w.x-heading.y*w.z,w.y,heading.y*w.x+heading.x*w.z);}
 // 明るい面でも色味が黄色へ寄らないよう、最大の成分で抑えてから各色を合わせる。
 vec3 knee(vec3 c){
  vec3 soft=mix(c,1.12-exp(-c*1.15+.02),smoothstep(vec3(.7),vec3(1.25),c));
  float top=max(c.r,max(c.g,c.b)),held=mix(top,1.12-exp(-top*1.15+.02),smoothstep(.7,1.25,top));
  return mix(soft,c*held/max(top,.001),.72);
 }
`
const solid=air+speckle+shared+`
 uniform vec4 nazcaAt,skyAt,historyAt,futureAt;
 vec3 frame(vec4 at,vec2 u,float lod){return textureLod(p05Ink,mix(at.xy,at.zw,clamp(u,vec2(.004),vec2(.996))),lod).rgb;}
 // 円筒の映像。砂地の線画に、細かな砂の粒を重ねた静止画。
 vec3 desert(vec2 u,float detail){
  vec4 line=textureLod(p05Ink,mix(nazcaAt.xy,nazcaAt.zw,clamp(u,vec2(.002,.004),vec2(.998,.996))),0.);
  // 横11.07m、縦2.55mの面に、約2cmの礫と低い陽で出る陰を置く。
  vec2 m=vec2(u.x*11.07,u.y*2.55);
  float a=speck(m*46.),g=(a-speck(m*46.+vec2(.42,-.5)))*1.05+(speck(m*108.)-.5)*.42-.34*smoothstep(.72,.95,speck(m*21.+7.)),h=speck(m*1.7)-.5;
  vec3 sand=vec3(.51,.503,.476)*max(.14,1.+g*detail+.3*h);
  return sand*(1.-line.a*.9)+line.rgb*.93;
 }
 vec3 dome(vec2 q){return frame(skyAt,.5+q/4.26,0.);}
 // 黒い床へ映る円筒・円盤・平面の映像を、反射した視線と実際の面の交点から取る。
 vec3 mirrored(vec3 p,vec3 r){
  vec3 q=p-hub;
  if(length(q.xz)<3.1){
   float a=dot(r.xz,r.xz),b=dot(q.xz,r.xz),c=dot(q.xz,q.xz)-9.3025;
   float t=(-b+sqrt(max(0.,b*b-a*c)))/max(a,.00001),y=q.y+t*r.y;
   float up=(3.7-q.y)/max(r.y,.001);vec2 disc=q.xz+r.xz*up;
   if(length(disc)<2.13&&up<t)return dome(disc);
   vec2 e=q.xz+r.xz*t;float turn=atan(-e.y,-e.x)+3.14159265;
   float u=(turn-1.3613568)/3.6302848;
   if(u>0.&&u<1.&&y>.05&&y<2.6)return desert(vec2(u,(y-.05)/2.55),.4);
   return u>=0.&&u<=1.?vec3(.012):vec3(.13,.125,.12)*(1.-smoothstep(0.,4.,y));
  }
  float ta=(-17.855-p.z)/min(r.z,-.0001),tb=(48.405-p.x)/max(r.x,.0001),t=min(ta,tb);
  vec3 h=p+r*t;
  if(h.y>3.3)return vec3(.05,.03,.03);
  if(ta<tb)return h.x<44.86||h.x>48.45?vec3(.04):h.y<2.36?frame(historyAt,vec2((h.x-44.86)/3.59,h.y/2.36),1.):vec3(.42,.09,.07);
  return h.z>-15.93?vec3(.05,.03,.04):h.y<2.36?frame(futureAt,vec2((h.z+17.88)/1.95,h.y/2.36),1.):vec3(.42,.09,.07);
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec3 V=indoors(normalize(cameraPosition-P)),N=normalize(face3);
  if(dot(N,V)<0.)N=-N;
  float k=floor(tone.w+.5),e=max(night,smoothstep(.12,.89,after)),upright=1.-smoothstep(.5,.8,abs(N.y));
  vec3 base=tone.rgb/255.,q=Q-hub;
  // 円筒の壁は中心角から、平らな壁は面に沿う長さから木目と織り目の位置を決める。
  float radius=length(q.xz);
  bool curved=upright>.5&&radius<4.4&&radius>2.9&&abs(dot(N.xz,q.xz))/max(radius,.01)>.985;
  float along=curved?(atan(-q.z,-q.x)+3.14159265)*radius:dot(Q.xz,normalize(vec2(-N.z,N.x)+vec2(.00001,0.)));
  vec2 f=upright>.5?vec2(along,Q.y):Q.xz;
  vec4 art=texture2D(p05Ink,mark);
  vec2 dx=max(fwidth(f),vec2(.0001));
  // x は細かな粒、y は大きなむら。遠くで粒が画素より細かくなる前に平均へ戻す。
  float near=1.-smoothstep(.25,.9,max(dx.x,dx.y)*170.);
  vec2 grit=vec2(mix(.5,speck(f*170.),near),speck(f*3.1)*.6+speck(f*9.7)*.4);
  float fiber=mix(.5,speck(vec2(f.x*190.,f.y*2.1)),1.-smoothstep(.3,1.,dx.x*190.)),strand=mix(.5,speck(vec2(f.x*42.,f.y*.8)),1.-smoothstep(.3,1.,dx.x*42.));
  vec3 L=lit;
  float ndv=abs(dot(N,V)),rim=pow(1.-ndv,4.);
  // 昼は開いた扉の周りだけ外光が入る。
  float door=(1.-e)*smoothstep(-6.2,-1.8,Q.z)*step(40.9,Q.x)*step(Q.x,48.4);
  L+=door*vec3(.24,.255,.28)*(.45+.55*max(0.,N.z)+.3*max(0.,N.y));
  if(k!=9.&&k!=6.&&k!=7.&&k!=13.)L*=mix(1.,mix(.77,1.,smoothstep(0.,.3,Q.y)),upright);
  vec3 colour=base*L*(.975+.05*grit.x);
  if(k==1.||k==2.){
   float w=k==2.?.142:.6,plank=floor(f.x/w),seat=abs(fract(f.x/w)-.5);
   float seam=k==2.?smoothstep(.5-.018-dx.x/w,.5-.006,seat):smoothstep(.5-.004-dx.x/w,.5-.001,seat)*min(1.,.012*w/dx.x*3.);
   float shift=hash(vec2(plank,k*3.1));
   vec3 timber=base*(.86+.17*fiber+.13*strand+(k==2.?.13:.045)*(shift-.5));
   if(k==2.){
    vec2 g=vec2((fract(f.x/w)-.35-.3*shift)*w,(fract(f.y*1.7+shift*3.7)-.5)/1.7);
    float knot=length(g*vec2(1.,.72));
    timber*=mix(vec3(.66,.52,.4),vec3(1.),smoothstep(.005,.016,knot));
    timber*=1.-.1*smoothstep(.6,1.,sin(knot*170.))*(1.-smoothstep(.02,.12,knot));
   }
   colour=timber*(1.-.5*seam)*L+rim*.05*L;
  }else if(k==3.){
   // 灰みのある床材。継ぎ目は写真でも目立たない。
   colour=base*L*(.9+.12*grit.y+.05*grit.x)+rim*.16*L;
  }else if(k==4.){
   vec3 r=reflect(-V,vec3(0.,1.,0.));r.xz+=(vec2(speck(f*2.3),speck(f*2.3+19.))-.5)*.014;
   float sheen=mix(.3,.86,pow(1.-abs(V.y),2.2));
   colour=base*L*.45+mirrored(Q,normalize(r))*sheen;
  }else if(k==5.){
   colour=art.rgb*(L*.98+.035);
  }else if(k==6.){
   colour=art.rgb*max(L.r,.2)*1.1;
  }else if(k==7.){
   colour=desert(mark,1.)*1.13;
  }else if(k==8.){
   // 金銀の面。灯具の映りを上方の帯と面の向きで付ける。
   vec3 r=reflect(-V,N);
   float streak=.34+.5*smoothstep(-.1,.8,r.y)+.5*pow(max(0.,.5+.5*sin(r.x*5.+r.z*4.)),6.);
   colour=base*(L*.72+.12)*streak*1.5+vec3(1.,.93,.78)*pow(max(0.,dot(r,normalize(vec3(.3,.85,.35)))),24.)*.7*max(L.g,.3);
  }else if(k==9.){
   colour=base*max(L.r,.9);
  }else if(k==10.){
   colour=base*L*(.6+.42*strand+.6*pow(1.-ndv,2.))+rim*.12*L*base;
  }else if(k==11.){
   colour=base*L*(.7+.6*grit.x);
  }else if(k==13.){
   colour=dome(q.xz)*1.18;
  }else if(k==15.){
   colour=base*mix(vec3(.93,.95,.98)*(.8+.2*max(0.,N.z)+.12*N.y),L*.86+.08,max(e,smoothstep(-1.,-2.1,Q.z)*.5))*(.97+.06*grit.x)+rim*.08;
  }else if(k==16.){
   vec2 stitch=abs(fract(f*vec2(96.,118.)+vec2(.5*step(.5,fract(f.y*59.)),0.))-.5);
   float show=1.-smoothstep(.15,.5,max(dx.x*96.,dx.y*118.));
   colour=base*L*(.85+.2*grit.x+show*(.18-.6*dot(stitch,stitch)));
  }else if(k==18.){
   vec2 cell=fract(Q.xz/.06)-.5;float dot34=1.-smoothstep(.2,.32,length(cell)),show=1.-smoothstep(.2,.6,max(dx.x,dx.y)/.06);
   colour=base*L*(.9+show*(dot34*.24-.05));
  }else if(k==19.){
   float band=fract(mark.x+mark.y*.5),w=max(fwidth(mark.x),.001);
   colour=mix(vec3(.05),base,smoothstep(.5-w,.5+w,band)*(1.-smoothstep(1.-w,1.,band)))*L;
  }
  gl_FragColor=vec4(haze(knee(colour),P),1.);
 }`
const lettering=air+shared+`
 void main(){
  vec4 art=texture2D(p05Ink,mark);
  if(P.y<captureFloor||art.a<.03)discard;
  // 透過の縁は下地の黒と混ざるため、濃さで割って本来の色へ戻す。
  gl_FragColor=vec4(haze(knee(min(art.rgb/max(art.a,.03),1.)*(lit*.98+.035)),P),smoothstep(.03,.75,art.a));
 }`
const pane=air+shared+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 V=indoors(normalize(cameraPosition-P)),N=normalize(face3),r=reflect(-V,dot(N,V)<0.?-N:N);
  float edge=pow(1.-abs(dot(N,V)),3.),strip=smoothstep(.93,.99,sin(r.x*3.1+r.y*5.3+r.z*2.3))*.16;
  gl_FragColor=vec4(haze(tone.rgb/255.*(.5+.5*edge)+strip,P),.055+.32*edge+strip*.6);
 }`
const hanging=air+speckle+`
 uniform float captureFloor;
 varying vec3 P,dye;
 varying vec2 mark;
 varying float turned;
 void main(){
  if(P.y<captureFloor)discard;
  float weave=speck(vec2(mark.x*9.+dye.r*31.,mark.y*2.6+dye.b*17.));
  gl_FragColor=vec4(haze(dye*(.62+.42*turned)*(.8+.34*weave)*(1.12-.62*mark.y),P),1.);
 }`
const drift=`
 varying vec3 P,dye;
 varying vec2 mark;
 varying float turned;
 void main(){
  vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
  P=world.xyz;mark=uv;dye=instanceColor;
  vec3 n=normalize((modelMatrix*instanceMatrix*vec4(normal,0.)).xyz);
  turned=abs(dot(n,normalize(cameraPosition-P)));
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
const place=new T.Matrix4().set(axis.k,0,axis.s,axis.x, 0,1,0,axis.floor, -axis.s,0,axis.k,axis.z, 0,0,0,1)
// 扉の位置をふさぐ四枚の三角形だけを退化させる。棟の他の面・隣館の面は動かさない。
function openDoors(meshes){
 let cut=0
 for(const mesh of meshes){
  if(!String(mesh.userData.label||'').startsWith('3-19-'))continue
  const p=mesh.geometry.attributes.position,index=mesh.geometry.index
  if(!p||!index)continue
  for(let i=0;i<index.count;i+=3){
   let ok=true,low=9,high=-9,left=99,right=0
   for(let j=0;j<3&&ok;j++){
    const v=index.getX(i+j),X=p.getX(v)
    if(X<112||X>123){ok=false;break}
    const y=p.getY(v),[a,c]=local(X,p.getZ(v))
    if(Math.abs(c+2.08)>.03||a<41||a>46.05||y>3.06||y<.02){ok=false;break}
    low=Math.min(low,y);high=Math.max(high,y);left=Math.min(left,a);right=Math.max(right,a)
   }
   if(!ok||high-low<2.5||right-left<2)continue
   const v=index.getX(i);index.setX(i+1,v);index.setX(i+2,v);index.needsUpdate=true;cut++
  }
 }
 return cut
}
// 遠景用に置かれていた扉の奥の仮室内だけを畳む。枠・敷居・庇と隣の開口は残す。
function clearStandIn(scene){
 const changed=[],m=new T.Matrix4(),at=new T.Vector3()
 for(const group of scene.children){
  if(!group.isGroup||!/^庇と入口\s*P04$/.test(group.name||''))continue
  group.updateMatrixWorld(true)
  for(const mesh of group.children){
   if(!mesh.isInstancedMesh)continue
   const kept=[]
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m)
    const old=m.toArray();at.setFromMatrixPosition(m.premultiply(mesh.matrixWorld))
    const [a,c]=local(at.x,at.z)
    if(a<40.9||a>46.16||c>-2.2||c< -4.9)continue
    kept.push([i,old]);mesh.setMatrixAt(i,m.makeScale(0,0,0).setPosition(old[12],old[13],old[14]))
   }
   if(kept.length){mesh.instanceMatrix.needsUpdate=true;changed.push([mesh,kept])}
  }
 }
 return changed
}
export function installHall({meshes,light,renderer,mobile,terrainMap}){
 const {canvas,spots}=prints(mobile)
 const ink=new T.CanvasTexture(canvas)
 ink.premultiplyAlpha=true
 ink.anisotropy=Math.min(mobile?4:8,renderer?.capabilities?.getMaxAnisotropy?.()||4)
 const at=n=>({value:new T.Vector4(...spots[n])})
 const uniforms={...light.uniforms,p05Ink:{value:ink},nazcaAt:at('nazca'),skyAt:at('sky'),historyAt:at('history'),futureAt:at('future')}
 const parts={solid:kit(glow,mobile),decal:kit(glow),clear:kit(glow)},strips=[]
 rooms({...parts,cloth:(...v)=>strips.push(v)},spots,mobile)
 const own=[]
 function add(mesh,name,order=0){
  mesh.name='ペルー館 '+name;mesh.userData.group=19;mesh.renderOrder=order
  mesh.matrix.copy(place);mesh.matrixAutoUpdate=false
  own.push(mesh);meshes.push(mesh)
 }
 const paint=(fragmentShader,more={})=>new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:vertex,fragmentShader,...more})
 add(new T.Mesh(parts.solid.geometry(),paint(solid)),'館内')
 add(new T.Mesh(parts.decal.geometry(),paint(lettering,{transparent:true,depthWrite:false})),'文字',1)
 add(new T.Mesh(parts.clear.geometry(),paint(pane,{transparent:true,depthWrite:false})),'硝子',2)
 // 天井を隠す布片。一枚の細い面を並べ、色と向きだけを変える。
 const ribbon=new T.PlaneGeometry(1,1,1,mobile?1:2);ribbon.translate(0,.5,0)
 {const p=ribbon.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.22*(1-p.getY(i))*(p.getX(i)>0?1:-1)+.3*(1-p.getY(i))**2)}
 ribbon.computeVertexNormals()
 const cloth=new T.InstancedMesh(ribbon,new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:drift,fragmentShader:hanging}),strips.length)
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),tint=new T.Color()
 strips.forEach(([a,y,c,w,h,turn,colour],i)=>{
  m.compose(new T.Vector3(a,y,c),q.setFromAxisAngle(up,turn),new T.Vector3(w,h,w));cloth.setMatrixAt(i,m)
  const l=glow([a,y,c],[0,-1,0]).map(v=>Math.min(1.35,.34+.62*v))
  tint.r=(colour>>16)/255*l[0];tint.g=(colour>>8&255)/255*l[1];tint.b=(colour&255)/255*l[2];cloth.setColorAt(i,tint)
 })
 cloth.computeBoundingSphere()
 add(cloth,'天井の布')
 const cut=openDoors(meshes)
 let hidden
 return {
  floor:(x,z,eye)=>level(x,z,eye,terrainMap?.ground),
  update(camera){
   const scene=own[0].parent
   if(!hidden&&scene)hidden=clearStandIn(scene)
   const [a,c]=local(camera.position.x,camera.position.z)
   // 屋根の上や棟の裏からは見えない。扉の正面側と館内だけで描く。
   const near=a>18&&a<68&&c> -22&&c<48&&camera.position.y<14
   for(const mesh of own)mesh.visible=near
  },
  dispose(){
   for(const [mesh,kept] of hidden||[]){for(const [i,old] of kept)mesh.setMatrixAt(i,m.fromArray(old));mesh.instanceMatrix.needsUpdate=true}
   hidden=null
   cloth.dispose();ink.dispose()
  },
  // 組立検査で使う実測値。
  state:()=>({cut,hidden:(hidden||[]).reduce((n,[,v])=>n+v.length,0),strips:strips.length})
 }
}
