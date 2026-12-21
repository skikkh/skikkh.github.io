import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {azBanks,azFigures,pathHeight} from './az-way.js'
import {buildVenueNormals} from './normal-fast.js'

// 4203 にはフランス館の彫刻なども含まれる。C07 の7基だけを一時的に縮退させる。
function hideProxies(ring,local){
 const g=ring.find(m=>m.userData.group===208)?.geometry
 if(!g?.index?.array)return
 const idx=g.index.array,p=g.attributes.position,save=[]
 const inside=Array.from({length:p.count},(_,j)=>{
  const [u,y,v]=local([p.getX(j),p.getY(j),p.getZ(j)])
  return u>1&&u<20&&v> -13&&v< -1.9&&y<3.4
 })
 for(let j=0;j<idx.length;j+=3)if(inside[idx[j]]&&inside[idx[j+1]]&&inside[idx[j+2]])save.push([j,idx[j+1],idx[j+2]])
 if(save.length!==996)return
 for(const [j] of save)idx[j+1]=idx[j+2]=idx[j]
 g.index.needsUpdate=true
 return ()=>{
  for(const [j,a,b] of save){idx[j+1]=a;idx[j+2]=b}
  g.index.needsUpdate=true
 }
}
const copper=`
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=normalize(cameraPosition-P),N=normalize(toolNormal);
 if(dot(N,V)<0.)N=-N;
 float r=pow(1.-sat(dot(V,N)),3.);
 float spot=sat(dot(N,normalize(vec3(.32,.85,-.48))));
 vec3 R=reflect(-V,N);
 float edge=pow(sat(abs(R.x)),10.)+.75*pow(sat(abs(R.z)),13.);
 vec3 c=vec3(.638,.341,.212)*(.312+.525*spot+.179*N.y)+vec3(.69,.45,.249)*(.64*edge+.3*r);
 float hem=1.-smoothstep(.86,2.4,P.y);
 float sheen=pow(sat(dot(R,normalize(vec3(-.17,.27,.95)))),32.);
 vec3 gold=vec3(.717,.331,.128)*(.31+.74*spot+edge)+vec3(.79,.497,.141)*sheen;
 gold+=hem*vec3(.251,.027,.164)*pow(max(0.,-N.y),2.);
 c=mix(c,gold,max(after,night));
 gl_FragColor=vec4(haze(c,P),1.);
}`
// 水鏡は七像の形状を共有する。水面と視線の交点に投影して水盤内だけに制限。
// 地面より低い仮想像を通常の深度で描くと舗装に隠れるため、実際の反射面に置く。
const reflected=`
void main(){
 if(cameraPosition.y<.16||cameraPosition.y>13.||P.y<captureFloor)discard;
 vec2 delta=P.xz-vec2(69.757835,-234.61142);
 float u=dot(delta,vec2(-.16132155,.9869019)),v=dot(delta,vec2(-.9869019,-.16132155));
 float bankR=u<.275?-4.076:u<3.21?-4.626:u<5.88?-2.878:u<8.79?-4.626:u<11.683?-3.939:u<14.612?-5.176:u<17.27?-4.589:-5.95;
 float bankL=u<.382?-10.504:u<3.302?-11.121:u<6.303?-9.764:u<8.996?-11.266:u<11.795?-10.364:u<14.596?-10.654:u<17.683?-9.506:-8.999;
 if(u< -3.046||u>20.18||v>2.39-.044*u||v< -14.19||v<bankR&&v>bankL)discard;
 vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
 float f=abs(dot(eye,n));
 vec3 c=mix(vec3(.303,.164,.106),vec3(.38,.175,.069),max(after,night));
 gl_FragColor=vec4(haze(c*(.37+.45*f)+.068*pow(1.-f,3.),P),1.);
}`
function mirror(g,material,light){
 const mat=material(light,reflected,{allowOverride:false})
 mat.vertexShader=mat.vertexShader.replace('P=world.xyz;',`
  float h=.1165+.0032/(1.+world.y);
  vec3 target=vec3(world.x,.227-world.y,world.z);
  world.xyz=mix(cameraPosition,target,(cameraPosition.y-h)/max(.01,cameraPosition.y-target.y));
  P=world.xyz;
 `)
 const m=new T.Mesh(g,mat)
 m.name='C07 水盤に映る七像'
 return m
}
export async function sculpture({xyz,material,light,local,ring,signal}){
 const buf=await unpack('az-figures',signal)
 if(signal.aborted)return
 const [n,f]=new Uint32Array(buf,0,2)
 if(n>65535||buf.byteLength!==8+6*(n+f))throw Error('C07 七像の形状データ')
 const raw=new Int16Array(buf,8,n*3),pos=new Float32Array(n*3)
 for(let j=0;j<raw.length;j+=3)pos.set(xyz([raw[j]/1500,raw[j+1]/1500,raw[j+2]/1500]),j)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf,8+n*6,f*3),1))
 buildVenueNormals(g)
 const m=new T.Mesh(g,material(light,copper))
 const restore=hideProxies(ring,local)
 if(!restore){g.dispose();m.material.dispose();return}
 m.geometry.addEventListener('dispose',restore)
 m.userData.group=4;m.name='C07 水盤の七像'
 const image=mirror(g,material,light)
 m.add(image)
 m.material.addEventListener('dispose',()=>image.material.dispose())
 return m
}
const paving=`
uniform mat4 nearTransform;
uniform sampler2D closeShadow;
float stripe(vec2 q,float width){
 vec2 w=max(fwidth(q),vec2(.0001)),d=abs(fract(q+.5)-.5);
 vec2 line=clamp((width-d)/w+.5,0.,1.);
 return max(line.x,line.y);
}
float shadeAt(vec3 p){
 vec3 a=(nearTransform*vec4(p,1.)).xyz*.5+.5;
 if(max(abs(a.x-.5),abs(a.y-.5))>.493)return .3;
 vec2 px=1./vec2(textureSize(closeShadow,0));
 float answer=0.;
 for(int i=0;i<4;i++)answer+=smoothstep(-.00005,.00004,texture2D(closeShadow,a.xy+vec2(float(i%2)-.5,float(i/2)-.5)*px).r-a.z+.000073);
 return .25*answer;
}
void main(){
 if(P.y<captureFloor)discard;
 float power=max(night,after);
 vec3 V=normalize(cameraPosition-P),N=normalize(cross(dFdx(P),dFdy(P)));
 vec2 q=U;
 float f=pow(1.-sat(dot(N,V)),4.);
 vec3 c;
 if(part<.5){
  float cloud=sin(6.2*q.y+sin(5.*q.x)+1.6*sin(2.*q.x+q.y))*.5+.5;
  float vein=sin(22.*q.x-14.*q.y+6.*cloud+sin(14.*q.x))*.5+.5;
  float seams=stripe(q/vec2(1.2,.6),.002);
  float shade=mix(shadeAt(P),.85,power);
  float arch=abs(fract((q.x-.65)/2.8+.5)-.5)*2.8;
  float tone=.74+.28*shade-.088*seams-.03*cloud-.034*pow(vein,6.)*cloud;
  vec3 day=vec3(.931,.935,.953)*tone;
  vec3 dark=vec3(.422,.414,.458)*tone+vec3(.109,.095,.123)*arch;
  c=mix(day,dark,power)+.094*f;
 }else if(part<1.5){
  // 水平面上で反射した視線を最寄りのアーチ面と交差させる。
  vec3 R=reflect(-V,vec3(0.,1.,0.));
  vec2 ray=vec2(dot(R.xz,vec2(-.16132155,.9869019)),dot(R.xz,vec2(-.9869019,-.16132155)));
  float side=sign(ray.x);
  float x0=side>0.?max(0.,ceil((q.x-3.1)/2.8)*2.8+3.1):floor((q.x-1.)/2.8)*2.8+1.;
  if(q.x<0.&&side>0.)x0=0.;
  if(q.x>1.1&&q.x<3.1&&side<0.)x0=1.1;
  float a=(x0-q.x)/max(abs(ray.x),.0001)*side;
  float b=(ray.y>0.?0.-q.y:-13.79-q.y)/max(abs(ray.y),.0001)*sign(ray.y);
  float u=q.x+b*ray.x;
  float col=min(abs(u-.55)-.55,abs(fract((u-.65)/2.8+.5)-.5)*2.8-.35);
  bool end=b>0.&&b<a&&col<=.0&&u>0.&&u<18.;
  float d=end?b:a;
  float h=P.y+d*R.y,z=q.y+d*ray.y;
  vec2 at=vec2(h,end?u:z)/.231;
  float grid=max(stripe(at,.073),stripe(vec2(at.x+at.y,at.x-at.y)*.7071,.069));
  float lattice=(1.-smoothstep(11.5,12.1,h))*smoothstep(.32,.45,h);
  if(!end)lattice*=smoothstep(-13.85,-13.71,z)*(1.-smoothstep(-.13,0.,z))*step(0.,x0)*step(x0,20.);
  if(!end&&(z< -1.6&&z> -11.2))lattice*=smoothstep(2.4,8.2,h);
  c=mix(vec3(.027,.032,.048)+mix(.094,.31,f)*vec3(.78,.89,1.)*(.46+.54*R.y),vec3(.022,.019,.027),power);
  float inside=step(q.x,20.2);
  vec3 metallic=mix(vec3(.28,.297,.319),vec3(.338,.243,.162),power);
  c=mix(c,mix(vec3(.027,.033,.042),metallic,grid),.71*lattice*inside);
  float base=length(vec2(abs(fract((q.x-.65)/2.8+.5)-.5)*2.8,min(abs(q.y+.73),abs(q.y+13.05))));
  c*=.49+.51*smoothstep(.16,.69,base);
 }else if(part<2.5)c=vec3(.036,.031,.041)+.1*f;
 else if(part<3.5)c=mix(vec3(.738,.736,.722),vec3(.355,.344,.32),power);
 else if(part<4.5)c=vec3(.266,.275,.292)+.39*f+.234*max(N.y,.0);
 else if(part<5.5)c=vec3(.57,.038,.060)*(.54+.44*abs(N.y));
 else c=vec3(.092,.095,.099);
 gl_FragColor=vec4(haze(c,P),1.);
}`
function floor(g,x1,x2,z1,z2,y1,y2){
 const q=[[x1,y1,z1],[x2,y2,z1],[x2,y2,z2],[x1,y1,z2]]
 g.face(0,q,q.map(([u,,v])=>[u,v]))
}
export function court({Parts,material,light},pools){
 const g=new Parts()
 for(const tri of pools){
  const top=tri.every(q=>q[1]>.107&&q[1]<.119)
  g.face(top?1:3,tri,tri.map(([u,,v])=>[u,v]))
 }
 // 水盤の左右で異なる折れに沿って白い床を張る。
 const steps=[...new Set(azBanks.flatMap(a=>a.map(q=>q[0])))].sort((a,b)=>a-b)
 const edge=(a,x)=>a.filter(row=>row[0]<=x).at(-1)[1]
 const y=pathHeight
 for(let i=1;i<steps.length;i++){
  const a=steps[i-1],b=steps[i],l=edge(azBanks[1],a),r=edge(azBanks[0],a)
  floor(g,a,b,l,r,y(a),y(b))
  for(const z of [l,r])g.beam(3,[a,y(a)+.013,z],[b,y(b)+.013,z],.115,.079)
 }
 for(const bank of azBanks)for(let j=1;j<bank.length-1;j++){
  const [a,z]=bank[j]
  g.beam(3,[a,y(a)+.013,bank[j-1][1]],[a,y(a)+.013,z],.115,.079)
 }
 for(let i=0;i<7;i++){
  const [a,c]=azFigures[i]
  g.box(2,a,.114,c,1.07,.094,1.02)
  g.box(6,a,.207,c,1.025,.023,.996)
 }
 floor(g,30.96,37.64,-.42,.48,.114,.114)
 g.face(0,[[30.96,.114,.48],[37.64,.114,.48],[37.64,.018,1.49],[30.96,.018,1.49]],[[30.96,.48],[37.64,.48],[37.64,1.49],[30.96,1.49]])
 return g.mesh('回廊の床・二つの水盤',material(light,paving))
}
