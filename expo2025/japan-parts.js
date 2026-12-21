import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
export const C=[394.40,80.70],rad=Math.PI/180
export const plan=(u,v)=>[C[0]+(u-600)/7.5,C[1]+(v-424)/7.5]
export const at=(p,y)=>[p[0],y,p[1]]
export const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
export const step=(p,x,z,a=0)=>[p[0]+x*Math.cos(a)-z*Math.sin(a),p[1]+x*Math.sin(a)+z*Math.cos(a)]
export const polar=(r,a,p=C)=>step(p,r,0,a*rad)
export const bearing=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])
export const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
// 0 内装、1 CLT、2 屋外、3 金属、4 三和土、5 発光、6 波板、7 水鏡、8 投影、9 ガラス、10 天井格子、11 木口、12 照明下の展示床、13 珪藻土の回転盤、14 発酵室の発光面。
const fragment=varying+air+`
uniform float captureFloor;
uniform sampler2D wood;
float hashJP(vec2 p){return fract(52.982*.1*fract(dot(p,vec2(.06711056,.00583715)))*10.);}
void main(){
 vec3 N=normalize(cross(dFdx(P),dFdy(P)));
 vec3 V=normalize(cameraPosition-P);
 float nv=min(abs(dot(N,V)),1.),on=max(night,smoothstep(.1,.9,after));
 vec3 c=col;
 float k=U.x, u=U.y;
 vec2 delta=P.xz-vec2(394.4,80.70);
 float r=length(delta);
 float angle=atan(delta.y,delta.x);
 // 使用材 hinoki_planks の長手方向はテクスチャの x。両側の木目を縦にそろえる。
 vec2 timberUV=vec2(P.y*.114,u*.412);
 vec2 gx=dFdx(timberUV),gy=dFdy(timberUV);
 float boardWidth=fwidth(u),azWidth=fwidth(angle)*104.;
 float diskWidth=fwidth(length(delta-vec2(19.733333,-5.2)));
 vec2 localShop=P.xz-vec2(333.101,106.993);
 vec2 shop=vec2(dot(localShop,vec2(.968416,.249341)),dot(localShop,vec2(-.249341,.968416)));
 vec2 wire=vec2(shop.x*10.,P.y*9.);
 wire=vec2(wire.x+wire.y,wire.x-wire.y);
 vec2 wireDx=fwidth(wire);
 vec2 deltaFarm=P.xz-vec2(369.33333,58.43333);
 vec2 farm=vec2(dot(deltaFarm,vec2(.780869,.624695)),dot(deltaFarm,vec2(-.624695,.780869)));
 float deg=degrees(angle);
 float tankRoom=smoothstep(81.,84.,deg)*(1.-smoothstep(128.,131.,deg))*smoothstep(14.39,14.8,r)*(1.-smoothstep(34.96,35.4,r));
 float throat=min(distance(delta,vec2(30.26667,13.73333)),min(distance(delta,vec2(-32.8,6.66667)),distance(delta,vec2(3.46667,-33.06667))));
 float yardSlat=fract(angle*9.5493);

 if(P.y<captureFloor)discard;
 float outer=smoothstep(34.,39.,r);
 float lit=.42+.58*max(dot(sun,N),0.);
 float rough=hashJP(floor(P.xz*280.))-.5;

 float rim=pow(1.-nv,3.);
 float light=mix(.84,1.,smoothstep(2.1,3.4,P.y));

 float slits=smoothstep(.825,.88,fract((angle-P.y*.013)*164.+r*.61));
 float roof=mix(.93,1.,slits);
 if(k<.5){
  c*=mix(.82,1.09,abs(N.y))*(.83+.17*abs(N.x));
  c*=mix(.95,.63,on);
  c*=mix(1.,.28+.22*smoothstep(.88,2.1,P.y),tankRoom);
  if((shop.x<7.04&&shop.x>.08&&shop.y>.115&&shop.y<5.1)||(shop.x>8.025&&shop.x<14.38&&shop.y>.38&&shop.y<4.68)){
   c*=1.06+.52*on;
   c+=vec3(.145,.109,.069)*on*smoothstep(1.,2.8,P.y);
  }
 }else if(k<1.5||k>10.5&&k<11.5){
  vec3 w=textureGrad(wood,timberUV,gx,gy).rgb;
  float strip=abs(fract(u*6.8)-.5);
  float line=smoothstep(.482,.499,strip)*(1.-smoothstep(.009,.091,boardWidth));
  c*=clamp(.63+.83*w.g,.72,1.33)*(1.-.19*line)*light;
  c*=.936+.064*sin(45.*u+sin(4.*P.y+u*.7));
  float yard=1.-smoothstep(14.6,15.4,r);
  float show=max(yard,outer);
  float wash=exp(-.29*abs(P.y-2.45))*(.72+.28*cos(u*2.3));
  float ray=.53+.47*smoothstep(-.05,1.,dot(N,sun));
  c*=mix(mix(.85,ray+.19,show)*roof,mix(.38,.19,show)+.44*wash,on);
  c+=vec3(.73,.38,.097)*on*wash*show;
  if(r<15.3){
   float side=.21+.79*smoothstep(.09,.774,yardSlat);
   float foot=exp(-.26*abs(P.y-2.36));
   c*=mix(.58+.54*side,.36+.77*side,on);
   c+=vec3(1.,.49,.085)*on*side*foot*.37;
  }
  c*=mix(1.,.34+.34*abs(sin(angle*55.)),tankRoom);
  if(k>10.5)c*=.73;
 }else if(k<2.5){
  c*=mix(lit+.12,.22,on);
 }else if(k<3.5){
  if(P.y>6.24&&throat<6.39)discard;
  vec3 R=reflect(-V,N);
  float glint=pow(max(dot(R,sun),0.),36.);
  c=c*(.59+.37*abs(N.y)+.21*rim)+(.082+.32*glint)*vec3(.91,.92,1.);
  c*=mix(1.,.44,on);
 }else if(k<4.5){
  float d=min(abs(r-37.9),abs(r-42.5));
  float shadow=smoothstep(.0,.17,fract(164.*angle+.54*r-P.y*.496));
  shadow*=smoothstep(.0,.13,fract(1.51*r+angle*25.));
  c*=.84+.13*rough+.08*smoothstep(.0,1.,d);
  c*=mix(mix(.75,1.08,shadow),.38,on);
  c+=on*vec3(.18,.095,.03)*(1.-smoothstep(.1,1.6,d));
 }else if(k<5.5){
  if(P.y>6.24&&throat<6.39)discard;
  c*=1.18+.23*on;
 }else if(k<6.5){
  // 開口付近の屋根裏は暗色。上から見下ろしたときの外装色は残す。
  if(V.y<0.)c*=mix(.028,1.,smoothstep(5.77,7.4,throat));
  float s=angle*104.;
  float rib=mix(1.,.78+.19*smoothstep(.02,.105,fract(s)),1.-smoothstep(.12,.53,azWidth));
  c*=rib*mix(.72+.61*abs(dot(N,sun)),.166,on);
 }else if(k<7.5){
  // 直径19m、水深10cm、底に敷石。視線の鏡像が円筒を横切る高さで木壁と空を分ける。
  vec3 v=reflect(-V,vec3(0.,1.,0.));
  float b=dot(delta,v.xz);
  float t=(-b+sqrt(max(0.,b*b+dot(v.xz,v.xz)*(169.-r*r))))/max(.00001,dot(v.xz,v.xz));
  vec2 hit=delta+v.xz*t;
  float az=atan(hit.y,hit.x);
  float h=t*v.y;
  float panel=fract(az*9.5493);
  float rib=mix(.5,1.,smoothstep(.03,.36,panel))*(1.-.3*smoothstep(.88,.99,panel));
  vec3 face=textureLod(wood,vec2(h*.114,panel*.46),2.32).rgb;
  vec3 refl=mix(face*vec3(.98,.93,.81)*rib,vec3(.65,.32,.076)*rib*exp(-.28*h),on);
  refl=mix(refl,mix(vec3(.41,.61,.79),vec3(.024,.034,.062),on),smoothstep(9.16,9.45,h));
  vec3 bottom=vec3(.17,.185,.175)*(.84+.52*hashJP(floor(P.xz*35.))+.26*rough);
  c=mix(bottom*mix(1.,.22,on),refl,.22+.65*pow(1.-nv,1.3));
 }else if(k<8.5){
  // 粒が集まる青い場面。投影面の両端は間接光だけが残る。
  float sweep=.61+.39*sin(2.7*P.y+.44*time+3.7*sin(u*6.2832+P.y*1.7));
  vec2 seedCoord=vec2(u*195.,P.y*41.-time*.96);
  float beads=hashJP(floor(seedCoord));
  float pointLight=1.-smoothstep(.08,.43,length(fract(seedCoord)-.5));
  float center=pow(nv,.49);
  float field=.086+.7*center*center;
  c=vec3(.004,.013,.036)+vec3(.037,.138,1.)*field*sweep;
  c+=vec3(.51,.87,1.)*pointLight*smoothstep(.91,1.,beads)*(.29+.71*center);
  c+=vec3(.11,.213,.93)*pow(sweep,4.)*field*.48;
 }else if(k<9.5){
  c=mix(col,vec3(.68,.78,.87),.12+.64*rim)*mix(.95,.41,on);
  c+=.12*pow(max(dot(reflect(-V,N),sun),0.),18.);
  gl_FragColor=vec4(haze(c,P),.13+.39*rim);return;
 }else if(k<10.5){
  if(throat<6.39)discard;
  vec2 g=abs(fract(P.xz*vec2(2.48,2.48))-.5);
  float grid=max(g.x,g.y);
  if(grid<.469)discard;
  c*=mix(1.,.6,on);
 }else if(k<12.5){
  // プラント発酵室の折返し床。
  if(tankRoom>.01)c*=mix(1.,.25+.1*abs(cos(r*1.1)),tankRoom);
  if(farm.x>0.&&farm.x<17.08&&abs(farm.y)<1.84){
   float green=exp(-3.5*farm.y*farm.y)*(.5+.43*smoothstep(.0,17.,farm.x));
   float echo=.5+.5*cos(farm.x*3.28+farm.y*28.);
   float mir=smoothstep(.85,1.11,abs(farm.y));
   c=vec3(.031,.057,.029)+vec3(.46,.63,.226)*green+mir*vec3(.12,.34,.10)*(.34+.55*echo);
  }
  if(throat<3.375)discard;
  float pool=1.-smoothstep(0.,.26,r-9.5);
  float direct=mix(.74,1.,smoothstep(0.,1.6,abs(r-14.)));
  c*=mix(.77,.55,on)*(.97+.082*rough)*direct*(1.-.25*pool);
  // 4つの円卓の下端からの漏れ光。展示台の中心は図面角と壁面の内側への調整値。
  float a=atan(-delta.y,-delta.x);
  float b=clamp((a-.378)*9.15,0.,1.);
  float arc=.378+.1092*step(.5,b);
  float rr=r>31.62?33.23:30.01;
  float q=distance(-delta,vec2(cos(arc),sin(arc))*rr);
  c+=vec3(.58,.578,.46)*exp(-4.31*abs(q-.89));
  if(r>28.&&r<35.&&P.x>418.&&P.z<77.)c*=1.15+.47*on;
 }else if(k<13.5){
  // 直径6.2m、5分に1周。目地は同心のタイル。投滴の原プログラムは未入手。
  vec2 p=delta-vec2(19.733333,-5.2);
  float az=atan(p.y,p.x);
  float phase=az-time*.020943951;
  float d=length(p),band=floor(d/.51);
  float seam=abs(fract(phase*(1.+band)*1.909859)-.5);
  c*=1.-.16*smoothstep(.485,.5,seam);
  float litBand=exp(-.79*(p.y+.5*p.x)*(p.y+.5*p.x));
  c*=vec3(.83,.913,.973)*(.23+.69*litBand)*(.944+.108*hashJP(vec2(band,floor(phase*(1.+band)*1.909859))));
  c*=1.-.57*smoothstep(.02,.69,-p.x);
  float trace=abs(fract((d+.004)*35.9712)-.5);
  float row=abs(fract((az+.47-time*.020943951)*62.)-.5);
  float wet=1.-smoothstep(.2,.37,length(vec2(trace,row)));
  float lineRate=1.-smoothstep(.005,.042,abs(az+.47)*d);
  c*=1.-.74*max(wet*(1.-smoothstep(.03,.56,abs(az+.47))),lineRate*.75)*(1.-smoothstep(.011,.036,diskWidth));
 }else if(k<14.5){
  c*=.84+.45*pow(.5+.5*sin(time*1.05+u),2.);
 }else if(k<15.5){
  vec2 f=abs(fract(wire)-.5);
  if(min(f.x,f.y)>.041||max(wireDx.x,wireDx.y)>.44)discard;
  c*=mix(.72,.38,on);
 }else if(k<16.5){
  float halo=exp(-.54*farm.y*farm.y-.14*(P.y-3.8)*(P.y-3.8));
  c*=.56+.65*halo;
 }else{
  // SLIMの多層断熱材。箔面の大きな折れは立体、細かいしわは照明の反射。
  vec3 foilDirection=reflect(-V,N);
  vec2 uv=vec2(P.x+P.z*.67,P.y-P.z*.74);
  float fold=sin(uv.x*126.+uv.y*173.+1.19*sin(uv.x*261.-uv.y*155.));
  float grain=hashJP(floor(uv*280.))-.5;
  float shine=.51+.47*abs(foilDirection.y)+.31*fold+.628*grain;
  c*=max(.27,shine);
  c+=vec3(1.,.923,.582)*smoothstep(1.064,1.36,shine);
 }
 if(k<5.5||k>9.5&&k<12.5){
  float shade=smoothstep(3.42,6.75,throat);
  c*=mix(.167,1.,shade);
  if(k>11.5)c+=vec3(.9,.82,.68)*exp(-5.29*abs(throat-3.45));
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`

export function japanParts(path){
 const buckets=[]
 let group=0,seed=56
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function section(i){group=i}
 function face(points,tint,kind=0,u=0,walk=false,uv=null){
  const id=uv?8:kind===9?7:group
  const b=buckets[id]??={p:[],c:[],v:[],i:[]}
  const start=b.p.length/3
  for(let i=0;i<points.length;i++){
   b.p.push(...points[i])
   b.c.push((tint>>16)&255,(tint>>8)&255,tint&255)
   if(uv)b.v.push(...uv[i])
   else b.v.push(kind,Array.isArray(u)?u[i]:u)
  }
  for(let i=2;i<points.length;i++){
   b.i.push(start,start+i-1,start+i)
   if(walk)path.floor(points[0],points[i-1],points[i])
  }
 }
 function panel(p,q,b,t,c,k,off=0){
  const L=len(p,q)
  face([at(p,b),at(q,b),at(q,t),at(p,t)],c,k,[off,off+L,off+L,off])
 }
 function bar(p,q,w,b,t,c,k=0,block=false){
  const a=bearing(p,q),m=step(p,0,-w/2,a),n=step(q,0,-w/2,a),o=step(q,0,w/2,a),l=step(p,0,w/2,a)
  panel(m,n,b,t,c,k);panel(o,l,b,t,c,k);panel(n,o,b,t,c,k);panel(l,m,b,t,c,k)
  face([m,n,o,l].map(v=>at(v,t)),c,k)
  face([l,o,n,m].map(v=>at(v,b)),c,k)
  if(block)path.block(p,q,w/2)
 }
 function box(p,w,d,b,t,c,k=0,a=0,block=false){
  bar(step(p,-w/2,0,a),step(p,w/2,0,a),d,b,t,c,k,block)
 }
 function rod(p,q,w,c,k=3,n=5){
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dx,dy,dz)||1
  const a=Math.atan2(dz,dx),s=Math.sin(a),h=Math.cos(a)
  const ring=[]
  for(let i=0;i<n;i++){
   const angle=2*Math.PI*i/n,x=w*Math.cos(angle),y=w*Math.sin(angle)
   ring.push([-s*x-h*dy*y/l,y*(h*dx+s*dz)/l,h*x-s*dy*y/l])
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,add=(p,u)=>p.map((x,m)=>x+ring[u][m])
   face([add(p,i),add(p,j),add(q,j),add(q,i)],c,k)
  }
 }
 function turn(p,rings,c,k=0,n=18,caps=true){
  let prev
  for(const [y,r] of rings){
   const line=Array.from({length:n},(_,i)=>at(polar(r,360*i/n,p),y))
   if(prev){
    for(let i=0;i<n;i++){
     const j=(i+1)%n
     face([prev[i],prev[j],line[j],line[i]],c,k,[i/n*6,(i+1)/n*6,(i+1)/n*6,i/n*6])
    }
   }else if(caps)face(line,c,k)
   prev=line
  }
  if(caps)face(prev,c,k)
 }
 function cyl(p,r,b,t,c,k=0,n=12){turn(p,[[b,r],[t,r]],c,k,n)}
 function print(p,q,y,h,u,v,w,d){
  face([at(p,y),at(q,y),at(q,y+h),at(p,y+h)],0xffffff,0,0,false,
   [[u,v+d],[u+w,v+d],[u+w,v],[u,v]].map(([x,z])=>[x/2048,z/2304]))
 }
 function meshes(light,letters){
  const result=[]
  for(const [i,b] of buckets.entries()){
   if(!b)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(b.c,3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(b.v,2))
   g.setIndex(b.i);g.computeBoundingSphere()
   const glass=i===7
   const m=new T.ShaderMaterial({vertexColors:true,side:i===8?T.FrontSide:T.DoubleSide,transparent:glass,
    depthWrite:!glass,uniforms:i===8?{...light.uniforms,jpPrint:{value:letters},jpStart:{value:0}}:light.uniforms,
    vertexShader:vert,fragmentShader:i!==8?fragment:varying+air+`
    uniform sampler2D jpPrint;
    uniform float jpStart;
    uniform float captureFloor;
    void main(){
     vec2 coord=U;
     bool screen=U.y>.4445&&U.y<.7222;
     if(screen){
      // 連続映像で隣接する表示を確認した時刻の中点。実際のループ長は不明。
      float elapsed=max(time-jpStart,0.);
      float index=step(1.75,elapsed)+step(5.,elapsed)+step(8.25,elapsed)+step(11.25,elapsed)+step(14.5,elapsed);
      coord.x+=index*.166015625;
     }
     vec4 tex=texture2D(jpPrint,coord);
     if(P.y<captureFloor||tex.a<.41)discard;
     float on=max(night,after);
     vec3 colorJP=tex.rgb*mix(.99,.83,on);
     if(screen){
      vec3 V=normalize(cameraPosition-P);
      float glint=.19*pow(1.-abs(V.z),2.);
      colorJP=tex.rgb*mix(.63,.96,on)+glint*vec3(.7,.86,.94);
     }
     gl_FragColor=vec4(haze(colorJP,P),1.);
    }`})
   m.forceSinglePass=true
   const mesh=new T.Mesh(g,m)
   mesh.name='E10 '+['屋根・外周','折返し通路','中庭と躯体','Plant','Farm','Factory','植栽と物販','ガラス','案内表示'][i]
   mesh.userData.group=46
   if(i===8)mesh.userData.label='japan-letter'
   result.push(mesh)
  }
  return result
 }
 return {face,panel,bar,box,rod,turn,cyl,print,section,meshes,random,...path}
}
