import {galleryAt,galleryBlocked} from './usa-route.js'
import {exhibition} from './usa-exhibit.js'
import {inRoom,courtBlocked,deck,edge} from './usa-path.js'
import {arcade,openings} from './usa-court.js'
import * as T from './lib/three.module.min.js'
import {air,shade} from './light.js'
import {unpack} from './data.js'
import {batch} from './scenery.js'
import {screens,insignia} from './orbits.js'

const x0=212.44181,z0=-42.03571,angle=Math.atan2(.95266,-.30403)
const s=Math.sin(angle),c=Math.cos(angle)
const world=(x,y,z)=>[x0+c*x+s*z,y,z0-s*x+c*z]
function local(p,i){
  const x=p.getX(i)-x0,z=p.getZ(i)-z0
  return [c*x-s*z,p.getY(i),s*x+c*z]
}
// 47 番タイルはフランス館の面番号も兼ねるため、P11のみ縮退させて番地を保つ。
function removeShell(meshes,near){
  const parts=meshes.filter(m=>m.userData.group===47)
  const ranges=near?[['3-47-0',26641,10485,11809]]:[['',305,235,251],['2-2-0',2425,1609,1661]]
  for(const [name,count,first,end] of ranges){
    const index=parts.find(m=>m.userData.label===name)?.geometry.index
    if(index?.count!==3*count)throw Error('米国館のタイル構成が変わりました '+name)
    for(let i=first*3;i<end*3;i+=3)index.array[i+2]=index.array[i+1]=index.array[i]
    index.needsUpdate=true
  }
}
// 入口の切文字と国旗は建物とは別の signs。前面の図柄だけを再構成する。
function entrance(ring){
  const {attributes:{position:p},index}=ring.find(m=>m.userData.group===103&&m.userData.label==='signs').geometry
  const v=index.array,list=[]
  for(let i=0;i<v.length;i+=3){
    const a=v[i]
    if(Math.abs(p.getX(a)-x0)>4||Math.abs(p.getZ(a)-z0)>4)continue
    const q=[a,v[i+1],v[i+2]].map(j=>local(p,j))
    if(!q.every(([x,y,z])=>Math.abs(x)<2.56&&y<1.39&&z<-.08&&z>-.57))continue
    const front=q.every(a=>a[2]>-.16)
    const style=front?(q.every(a=>a[0]<-1.37)?9:q.every(a=>a[0]>1.27&&a[1]>.942)?10:8):7
    for(const a of q)list.push(...a,style)
    v[i+1]=v[i+2]=a
  }
  index.needsUpdate=true
  return list
}
const vertex=`
varying vec3 P,Q;
varying float kind;
#ifdef USE_INSTANCING
  attribute float finish;
#else
  attribute float pattern;
#endif
void main(){
  vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    kind=finish;
  #else
    kind=pattern;
  #endif
  if(kind==3.||(kind>=13.&&kind<=15.)||kind==17.)p.y+=.016-.0295*p.z;
  Q=p.xyz;
  vec4 w=modelMatrix*p;
  P=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const fragment=air+shade+insignia+`
varying vec3 P,Q;
varying float kind;
uniform sampler2D movie,grain,wood;
uniform float captureFloor;
float line(float x,float w){
  float dx=max(.00001,fwidth(x));
  return stripeLine(abs(fract(x+.5)-.5),w,dx);
}
vec3 wall(float side,float u,float y,float lod){
  float dv=min(.36,exp2(lod)*.0014);
  return textureLod(movie,vec2(sat(u),clamp(y,dv,1.-dv)*.5+(side>0.?.5:0.)),lod).rgb;
}
vec3 display(float side,float d,float y){
  vec2 uv=vec2((d-1.445)/25.864,(y-3.977)/6.645);
  vec2 diodes=uv*vec2(3072.,790.);
  vec2 pitch=fwidth(diodes);
  float w=1.-smoothstep(.21,.83,max(pitch.x,pitch.y));
  float fill=1.-w*(.32-.16*cos(6.2832*diodes.x)-.16*cos(6.2832*diodes.y));
  vec3 color=texture2D(movie,vec2(uv.x,clamp(uv.y,.003,.997)*.5+(side>0.?.5:0.))).rgb;
  return color*fill*mix(1.07,1.22,night)+vec3(.053,.047,.05)*(1.-night);
}
vec3 cube(vec3 eye,vec3 n,float power,float direct){
  // 半透明の外皮の内側にずらした格子。手前の細い縦継ぎと間隔を分ける。
  float sideFace=step(.85,abs(n.x*.30403+n.z*.95266));
  vec2 xy=sideFace>.5?vec2(-Q.z-22.653,Q.y-3.518):vec2(Q.x+6.6,Q.y-3.518);
  vec2 panel=xy/vec2(sideFace>.5?1.489:1.467,1.5);
  // 側面では横方向が -Z、奥行きが X。格子の視差も面ごとに回す。
  vec3 paneEye=sideFace>.5?vec3(-eye.z,eye.y,eye.x):eye;
  vec2 frame=panel-.119*paneEye.xy/max(.42,abs(paneEye.z));
  // 174-1 の元の細かさの画像では、面は横に9段、縦に27本の細い継ぎ。約49cmごとの縦継ぎが目立ち、1.47mごとの太い縦線は無い。
  float grid=max(line(frame.x,.036)*.12,line(frame.y,.045));
  float edge=max(line(panel.x*3.,.030)*1.35,line(panel.y,.012)*.4);
  float ribs=cos(xy.x*513.)*(1.-smoothstep(.002,.014,fwidth(xy.x)));
  vec3 skyLight=mix(vec3(.775,.82,.896),vec3(.085,.122,.219),power);
  vec3 c=skyLight*(.902+.081*direct+.023*ribs-.084*edge-(.063+.219*power)*grid);
  // 縦の一枚ごとに、わずかに丸い面が空の明るさを変える。
  float bow=fract(panel.x*3.)-.5,haze9=1.-smoothstep(.08,.45,fwidth(panel.x*3.));
  c*=1.+haze9*(.055*bow-.05*bow*bow)+.03*sin(xy.y*1.7+.8*sin(xy.x*.55)+2.*eye.x)*(1.-power);
  float height=(Q.y-3.67)/6.645;
  float band=exp(-max(0.,height-.21)*2.38)*(1.-smoothstep(.91,1.3,height));
  float base=.68-.028*abs(Q.x)+.33*eye.x;
  float phase=height-.157*eye.y+.007*sin(xy.x*4.);
  vec3 glow=mix(wall(-1.,base,phase,4.2),wall(1.,1.33-base,phase,4.2),smoothstep(-6.,6.,Q.x));
  c+=glow*band*(.145+.38*power)*(.84+.16*line(panel.x*3.,.091));
  c+=vec3(.37,.195,.117)*exp(-abs(Q.y-3.518)*1.84)*(.47+.53*power);
  float rim=1.-sat(abs(dot(n,normalize(cameraPosition-P))));
  return c+vec3(.097,.139,.201)*rim*rim;
}
vec3 courtyardLight(vec3 eye,float power,float direct){
  float d=-Q.z;
  float width=12.267-.13824*d;
  float left=width+Q.x-.373,right=width-Q.x-2.118;
  float rear=smoothstep(35.,36.,d);
  // 板は正面と平行に張る（174-1）。
  float planks=d/.144;
  float grain=texture2D(wood,vec2(Q.x*.258,d*1.758)).r;
  float joint=line(planks,.021)*.66+line((Q.x+.827*floor(planks))/3.74,.00043)*.44;
  float variation=sin(floor(planks)*13.2+floor((Q.x+.827*floor(planks))/3.74)*7.);
  float v=(.726+grain*.497+.038*variation)*(1.-joint);
  float shade=smoothstep(20.,24.,d)*(1.-smoothstep(33.,39.,d));
  float ambient=1.-shade*.283;
  vec3 c=vec3(.85,.735,.62)*v*ambient*vec3(.841,.897,.986)*(.772+.413*direct);
  float foot=max(exp(-abs(left)*2.62),1.68*exp(-abs(right)*3.72));
  vec3 indirect=mix(wall(-1.,d/27.31,.48,6.),wall(1.,d/27.31,.48,6.),smoothstep(-8.,8.,Q.x));
  vec3 light=vec3(.099,.094,.112)+indirect*vec3(.128,.102,.128)*(1.-smoothstep(20.,32.,d));
  light+=vec3(1.,.641,.286)*foot*.588*(1.-smoothstep(31.,34.,d));
  light+=vec3(.44,.431,.53)*exp(-d*1.82)*sat(3.68-abs(Q.x));
  float glow=max(exp(-length(vec2(d-43.5,width+Q.x))*.69),exp(-length(vec2(max(0.,abs(d-48.7)-5.3),width-Q.x))*.82));
  float aisle=smoothstep(55.,57.,d)*(1.-smoothstep(78.,81.,d));
  light+=vec3(.149,.081,.035)*aisle;
  light+=vec3(.08,.054,.19)*exp(-abs(d-50.)*.37)*exp(-abs(width+Q.x)*.38);
  light+=vec3(.638,.478,.318)*glow;
  light+=vec3(.183,.126,.079)*shade;
  vec3 cBack=vec3(.24,.164,.106)*power*exp(-abs(d-40.)*.17);
  light+=cBack;
  float occ=smoothstep(.008,.541,mix(min(left,abs(right)),width-abs(Q.x),rear));
  c=mix(c,light*v,power);
  c*=1.-.21*rear*(1.-smoothstep(.3,2.5,width-abs(Q.x)));
  return c*(.741+.259*occ);
}
vec3 soffit(vec3 eye,float power){
  // 散乱のある金属天井。視線を反射し、映り込む床と左右の植栽の境界を解く。
  vec3 r=vec3(-eye.x,eye.y,-eye.z);
  vec3 p=Q+r*((Q.y+.0295*Q.z-.016)/max(.025,-r.y-.0295*r.z));
  float wallD=abs(p.x)-12.267-.13824*p.z;
  float planting=exp(-abs(wallD+(p.x>0.?1.8:.37))*.88);
  float joints=max(line((Q.x+6.6)/1.467,.006),line((-Q.z-22.653)/1.49,.008));
  float scuff=texture2D(grain,Q.xz*vec2(.41,1.12)).r;
  float flutes=texture2D(grain,Q.xz*vec2(.46,3.1)).g;
  float seam=line((-Q.z-22.653)/.374,.018);
  // 竣工写真の下面は(143,138,128)。灰みの白い中空板で、木の色ではない。
  vec3 c=mix(vec3(.527,.531,.512),vec3(.236,.189,.158),power);
  c*=.826+.149*scuff+.186*flutes-.186*joints-.079*seam-.34*smoothstep(-.8,.71,wallD);
  c+=mix(vec3(.61,.57,.40),vec3(.74,.56,.224),power)*planting*(.083+.53*power);
  c+=wall(sign(Q.x),.84,.21,6.)*.114*sat(1.+(Q.z+22.65)*.116);
  float row=abs(fract((p.x+6.22)/1.66+.5)-.5);
  float fence=(1.-smoothstep(.016,.097+fwidth(row),row))*smoothstep(10.,11.,-p.z)*(1.-smoothstep(31.,34.,-p.z))*(1.-smoothstep(3.,3.68,abs(p.x+2.9)));
  c*=1.-fence*.44;
  float returnGlow=exp(-abs(p.z+41.)*.27)*exp(-abs(wallD)*.4);
  c+=vec3(.43,.316,.184)*returnGlow*power;
  c+=vec3(.111,.086,.063)*power*(.95+.39*flutes);
  return c;
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 eye=normalize(cameraPosition-P);
  vec3 localEye=vec3(-.30403*eye.x-.95266*eye.z,eye.y,.95266*eye.x-.30403*eye.z);
  float power=max(night,smoothstep(.053,.923,after));
  float side=sign(Q.x);
  float d=(12.267-abs(Q.x))*.13694-Q.z*.99058;
  int k=int(kind+.5);
  vec3 color;
  if(k==6){
    color=display(side,d,Q.y);
  }else if(k==8){
    color=mix(vec3(.852,.864,.876),vec3(1.63,1.84,1.96),power);
  }else if(k==9){
    color=vec3(.043,.045,.06)+emblem((Q.xy-vec2(-1.909,.715))/vec2(.637,.634),1.)*(.84+power);
  }else if(k==10){
    color=banner(vec2((Q.x-1.296)/.65,(1.364-Q.y)/.4))*(.85+power);
  }else if(k==2){
    color=soffit(localEye,power);
  }else{
    float direct=lightAt(P,n)*sat(dot(n,sun))*(1.-power);
    float top=sat(.5+.5*n.y);
    float ao=.61+.39*smoothstep(0.,.46,Q.y);
    vec3 daylight=vec3(.518,.599,.714)*(.58+.444*top)+direct*vec3(.54,.492,.408);
    vec3 illumination=mix(daylight,vec3(.147,.187,.268)*(.54+.66*top),power)*ao;
    vec3 warm=vec3(1.,.648,.302);
    if(k==18)color=courtyardLight(localEye,power,direct);
    else if(k==19)color=mix(vec3(.643,.621,.597),vec3(2.3,2.12,2.02),power);
    else if(k==1)color=cube(localEye,n,power,direct);
    else if(k==13)color=warm*(.52+1.45*power);
    else if(k==14)color=vec3(1.,.867,.607)*(.573+1.27*power);
    else if(k==7||k==15){
      color=mix(vec3(.085,.092,.117),vec3(.139,.135,.139),float(k==15))*illumination;
      color+=vec3(.04,.04,.05)*pow(1.-sat(dot(eye,n)),3.);
      if(k==15){
       float base11=1.-smoothstep(.051,.072,Q.y-.016+.0295*Q.z);
       color+=vec3(.077,.073,.07)*base11*max(0.,n.y)*(.87-.47*power);
      }
    }else if(k==5){
      color=vec3(.70,.746,.764)*illumination*(1.-.20*line(Q.z*.591,.009));
      // 上から見える屋根は濃い灰色の膜。約4.95mごとの折り目が光る（大阪市の2025年の空中写真）。立方体の屋上は白い縁を残す。
      if(n.y>.6&&(Q.y<16.5||abs(Q.x)<5.7&&Q.z> -35.1&&Q.z< -23.6)){
        float fold=(Q.z+77.63)/4.95,crest=abs(fract(fold+.5)-.5);
        float mid=.5+.5*cos((abs(Q.x)-13.5)*.62);
        color=vec3(.265,.275,.265)*illumination*(.86+.24*fract(fold)+(.22+.75*mid*mid)*exp(-crest*13.));
      }
    }else if(k==16){
      color=vec3(.31,.368,.426)*illumination+vec3(.061)*top;
    }else if(k==20){
      float smoothGlass=sat(dot(n,eye));
      float h=Q.y-1.114;
      float room=sat(.66+.3*cos(Q.z*4.9)+.24*sin(3.*h-2.1*localEye.z));
      float reflector=pow(1.-smoothGlass,3.);
      color=vec3(.038,.052,.064)+room*vec3(.13,.11,.084)*(.55+power);
      color+=vec3(.282,.174,.076)*exp(-abs(h-2.56)*.671)*room*power;
      color+=reflector*(wall(-side,.8,.384,5.)*.2+vec3(.093));
    }else{
      float t=Q.y;
      if(k==3||k==17)t+=.0295*Q.z-.016;
      float outer=abs(Q.x)>.3+12.267+Q.z*.13824?1.:0.;
      float gx=abs(n.y)>.6?Q.x:abs(Q.z)>.01?Q.z:Q.x;
      float pitch=k==3?.133:.1188;
      float slat=fract(t/pitch);
      float stain=texture2D(wood,vec2(gx*.19,t*1.374)).r;
      float lamella=.71+.29*sat(.35+stain);
      vec3 albedo=vec3(.382,.274,.214)*lamella;
      if(k==3)albedo=vec3(.843,.64,.428)*(.74+.42*stain)*(1.-.396*line(t/pitch,.021));
      else if(k==4||k==0){
        float slots=smoothstep(.013,.128,slat)*(1.-smoothstep(.613,.747,slat));
        slots=mix(slots,.617,smoothstep(.266,.798,fwidth(t/pitch)));
        if(k==4&&d<27.29&&Q.z> -27.06)slots=.063;
        albedo*=.421+.579*slots;
        if(k==4)albedo=mix(albedo,vec3(.239,.243,.260)*mix(1.62,1.,power)*lamella*(.20+.80*slots),smoothstep(27.,36.,d));
        if(t>9.94&&t<10.35&&k==0)albedo=vec3(.381,.411,.479);
      }else if(k==11)albedo=vec3(.43,.318,.251)*(.827+.43*stain)*(.65+.35*top);
      else if(k==12)albedo=vec3(.096,.092,.112);
      else if(k==17)albedo=vec3(.245,.324,.099)*(.76+.37*sin(Q.x*17.7+Q.z*4.8));
      float rail=side>0.?1.384:.0;
      float dz=t-rail;
      if(k==11||k==4)dz+=Q.z*.0295;
      float accent=exp(-abs(dz-.08)*2.01)*sat((t-rail+.44)*2.7);
      if(k==3)accent+=.827*exp(-abs(t-.106)*15.);
      float bright=power*accent*(1.-outer)*(1.-smoothstep(31.,35.,d));
      vec3 spill=wall(-side,d/27.3,.362,6.)*exp(-abs(t-3.98)*.47)*(1.-outer)*(.31+.29*power);
      color=albedo*(illumination+spill+warm*bright*.873);
      float behind=smoothstep(32.,39.,d)*(1.-smoothstep(43.,56.,d));
      if(k==4&&d>36.){
        float slot11=fract(t/pitch);
        float edge11=exp(-abs(slot11-.72)*13.)*(1.-smoothstep(.44,1.14,fwidth(t/pitch)));
        color+=(vec3(.077,.092,.131)*edge11+vec3(.034,.034,.038)*stain)*(1.-power);
        if(d>56.)color+=warm*power*.44*exp(-abs(Q.y-1.05)*1.45)*(.35+.28*lamella+.57*edge11);
      }
      if(k==4)color+=behind*warm*power*(.056+.183*exp(-abs(Q.y-2.35)*.58))*lamella;
      if(k==17)color+=vec3(1.16,.96,.322)*(.19+.131*sin(Q.y*9.+Q.z*12.))*power+vec3(.306,.224,.106)*bright;
    }
  }
  gl_FragColor=vec4(haze(color,P),1.);
}`

function facets(values,material,name,parent){
  const n=values.length/4,p=new Float32Array(3*n),patterns=new Float32Array(n)
  for(let i=0;i<n;i++){
    p[3*i]=values[4*i];p[3*i+1]=values[4*i+1];p[3*i+2]=values[4*i+2]
    patterns[i]=values[4*i+3]
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setAttribute('pattern',new T.BufferAttribute(patterns,1))
  geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,material)
  mesh.name=name
  parent.add(mesh)
  return mesh
}
function fixtures(parent,material,geometry){
  const styles=[]
  const box=batch(parent,material,geometry)
  function put(k,x,y,z,w,h,d,angle=0){
    styles.push(k)
    box(x,y,z,w,h,d,0xffffff,angle)
  }
  put.add=()=>{
    const m=box.add()
    m.geometry.setAttribute('finish',new T.InstancedBufferAttribute(new Float32Array(styles),1))
    return m
  }
  return put
}
function lineOfQueue(parent,material){
  const tube=fixtures(parent,material,new T.CylinderGeometry(.5,.5,1,12)),belt=fixtures(parent,material)
  // 7.02秒、9.22秒。底の黒い縁と上面の小さな丸み。元の占有半径と床勾配は変えない。
  const sole=fixtures(parent,material,new T.LatheGeometry([
    [0,0],[.1705,0],[.1705,.034],[.164,.045],[.145,.050],[.0285,.066],[0,.066]
  ].map(([r,y])=>new T.Vector2(r,y)),16))
  for(const [x,locations] of columns){
    for(const [i,z] of locations.entries()){
      sole(15,x,0,z,1,1,1)
      tube(15,x,.492,z,.057,.937,.057)
      tube(15,x,.927,z,.082,.111,.082)
      if(i>0)belt(15,x,.931,(z+locations[i-1])*.5,.009,.05,locations[i-1]-z)
    }
  }
  sole.add();tube.add();belt.add()
}
function wings(root,detail,material,light,mobile){
  const box=fixtures(root,material)
  const rails=fixtures(detail,material)
  const plants=[]
  let seed=11
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const side of [-1,1]){
    const point=(d,y,o)=>[side*(12.267-.13694*d-.99058*o),y,-.99058*d+.13694*o]
    const angle=Math.atan2(.99058,-side*.13694)
    const add=(k,d,y,o,w,h,t)=>box(k,...point(d,y,o),w,h,t,angle)
    const trim=(k,d,y,o,w,h,t)=>rails(k,...point(d,y,o),w,h,t,angle)
    // LED本体と取付材。面の正面にだけ映像を出す。
    add(12,14.377,7.299,.052,25.93,6.69,.117)
    for(const d of [1.428,27.326])add(12,d,7.298,.077,.032,6.684,.138)
    add(12,14.377,3.947,.082,25.946,.061,.156)
    for(let i=0;i<33;i++)add(11,13.66,.066+.1188*i,.051,27.31,.071,.101)
    for(let i=0;i<56;i++)add(11,.71,3.986+.1188*i,.051,1.419,.071,.101)
    for(let i=0;i<17;i++)trim(12,(i+.5)*1.602,1.96,.014,.041,3.919,.025)
    const y=side>0?1.378:.035
    const start=side>0?2.945:.536,end=side>0?34.5:35.12
    const wide=side>0?1.126:.312
    const off=wide*.5+.133
    add(12,(start+end)*.5,y,off,end-start,.032,wide)
    add(14,(start+end)*.5,y+.026,off+wide*.434,end-start,.018,.046)
    const lamp=(a,b,height,o,rgb,range,soft,down=0)=>light.rig.line(
      world(...point(a,height+.0295*a,o)),world(...point(b,height+.0295*b,o)),rgb,range,soft,down)
    lamp(start,end,y+.104,off+wide*.471,[5.726,3.86,1.32],2.61,.222)
    if(side>0){
      // 右の腰掛けはPLATEAUにあり、座板下の見付・間接照明だけを補う。
      add(13,18.33,.118,2.114,31.871,.039,.069)
      lamp(2.053,33.97,.156,2.165,[6.84,3.421,1.238],2.732,.24,.58)
      const a=[9.876,.126,-2.052],b=[12.266,.126,0]
      const L=Math.hypot(a[0]-b[0],a[2]-b[2])
      box(13,(a[0]+b[0])*.5,.126,(a[2]+b[2])*.5,L,.038,.041,Math.atan2(a[2]-b[2],b[0]-a[0]))
      light.rig.line(world(...a),world(...b),[.682,.338,.113],1.58,.199)
    }
    // 植栽は細い葉の束。写真の切り抜きを使わず、各葉に異なる傾きと中折れを付ける。
    const count=(mobile?1420:2430)*(side>0?1.73:1)
    for(let i=0;i<count;i++){
      const d=start+rand()*(end-start),o=.133+rand()*wide
      const h=(side>0?.273:.145)*(.5+1.56*rand()),w=.014+rand()*.023
      const dx=h*(rand()-.5)*1.42,dz=h*(rand()-.5)*.83
      const p=(u,v)=>point(d+dx*u*u+v*w,y+.014+h*u,o+dz*u*u)
      const a=p(0,-.5),b=p(0,.5),m=p(.57,-.51),n=p(.57,.51),t=p(1,0)
      for(const q of [a,b,m,m,b,n,m,n,t])plants.push(...q,17)
    }
  }
  // 前縁、両端の押縁。拡散する格子と独立して端面を見せる。
  box(16,0,3.547,-22.643,13.21,.06,.041)
  box(16,0,16.99,-22.64,13.21,.057,.04)
  for(const side of [-1,1]){
    box(16,side*6.597,10.271,-22.649,.047,13.49,.056)
    box(16,side*6.597,3.549,-29.354,.047,.06,13.394)
  }
  facets(plants,material,'植栽帯の葉',detail)
  box.add();rails.add()
}

export async function america(renderer,scene,light,low,ring,mobile){
  const packed=new Int16Array(await unpack('america'))
  const panels=screens(renderer,mobile)
  const root=new T.Group(),detail=new T.Group()
  root.name='アメリカ館　外装と中庭'
  root.position.set(x0,0,z0);root.rotation.y=angle
  root.add(detail)
  const material=new T.ShaderMaterial({
    uniforms:{...light.uniforms,movie:{value:panels.texture}},
    vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide
  })
  const shell=[]
  for(let i=0;i<packed.length;i+=4){
    // P11 の内側の六面だけを差し替える。共用47番タイルと外周の三角形は保持。
    const face=Math.floor(i/12)
    if(face===1215||face===1217||face===1218||face===1222||face===1224||face===1225)continue
    shell.push(packed[i]*.001,packed[i+1]*.001,packed[i+2]/320,packed[i+3])
  }
  openings(shell)
  for(const side of [-1,1]){
    const q=(d,y)=>[side*(12.267-.13694*d-.99058*.118),y,-.99058*d+.13694*.118,6]
    const a=q(1.445,3.977),b=q(27.309,3.977),f=q(1.445,10.622),g=q(27.309,10.622)
    shell.push(...a,...b,...f,...f,...b,...g)
  }
  decking(shell)
  facets(shell,material,'P11 外壁、二面のLED、キューブ、トラス',root)
  facets(entrance(ring),material,'入口の発光サイン',root)
  light.rig.line(world(-2.32,.536,.039),world(2.27,.536,.039),[1.27,1.698,2.12],4.8,.53,.41,[s,-.362,c])
  wings(root,detail,material,light,mobile)
  lineOfQueue(detail,material)
  removeShell(low,false)
  const showCourt=arcade(root,light,mobile,rise)
  const showRooms=exhibition(root,mobile)
  scene.add(root)
  const center=new T.Vector3(...world(0,6,-14.6))
  const options={auto:-1,space:0,blue:1,flag:2}
  let mode=-1
  return {
    level:usaLevel,blocked:usaBlocked,
    split(key,meshes){if(key==='47')removeShell(meshes,true)},
    setMode(name){if(Object.hasOwn(options,name))mode=options[name]},
    update(camera,seconds){
      showCourt(camera)
      lastEye=camera.position.y
      showRooms(camera,seconds)
      const distance=center.distanceTo(camera.position)
      detail.visible=distance<(mobile?66:93)
      panels.draw(seconds,mode<0?(light.uniforms.night.value>.5?1:0):mode,distance)
    }
  }
}

// 断面06OC95894A/Bで台座と支柱が連続した5列のみ。手前の広場の行列は含めない。
const columns=[
  [-6.22,[-11.31,-12.94,-14.71,-17.43,-19.94,-22.39,-24.49,-26.44,-28.47,-30.3]],
  [-4.397,[-11.23,-12.98,-14.65,-17.39,-19.986,-22.39,-24.51,-26.39,-28.44,-30.27,-32.09,-33.71,-35.4]],
  [-2.88,[-11.25,-12.92,-14.65,-17.44,-19.96,-22.38,-24.53,-26.29,-28.44,-30.23,-32.06,-33.79]],
  [-1.34,[-11.25,-12.96,-14.68,-17.31,-20.03,-22.29,-24.48,-26.5,-28.81,-30.32,-32.11,-33.94]],
  [.45,[-10.68,-12.93,-14.79,-17.13,-19.39,-21.67,-24.12,-26.59,-28.82,-31.13]]
]
// 実測ボクセルの地表層19→27。中庭の木デッキのみ。広場 (z >= 0) は含めない。
const section=[[0,.016],[36,1.078],[42,deck],[56,deck],[78,.38],[88.25,.23]]
function rise(d){
  for(let i=1;i<section.length;i++)if(d<=section[i][0]){
    const [x,a]=section[i-1],[y,b]=section[i]
    return a+(b-a)*(d-x)/(y-x)
  }
}
let lastEye=2.83
function courtyard(x,z,eye){
  const u=x-x0,v=z-z0
  const d=-s*u-c*v,a=c*u-s*v
  if(d<0||d>88.25||Math.abs(a)>18.4)return
  const room=galleryAt(a,d,eye??(lastEye<9?lastEye:2.83))
  if(room||Math.abs(a)<=edge(d)||inRoom(a,d))return [a,d,room]
}
export function usaLevel(x,z,eye){
  const q=courtyard(x,z,eye)
  if(q)return q[2]?q[2].floor(q[0],q[1]):rise(q[1])
}
export function usaBlocked(x,z,eye){
  const q=courtyard(x,z,eye)
  if(!q)return false
  const [a,d,room]=q
  if(room)return galleryBlocked(a,d,room)
  if(d>42.83&&d<44.27&&Math.abs(a)>5.5)return false
  if(d>=36)return courtBlocked(a,d)
  const width=edge(d)
  if(width-Math.abs(a)<.34)return true
  if(a>width-2.38&&d>1.89&&d<33.93)return true
  if(a<.79-width&&d<34.7)return true
  if(Math.abs(a)<2.72&&d<.773||Math.hypot(a-9.02,d-.77)<.358)return true
  return columns.some(([u,v])=>Math.abs(a-u)<.2&&d>=-v[0]-.22&&d<=-v.at(-1)+.22)
}
function decking(shell){
  for(let i=1;i<section.length;i++){
    const quad=[]
    for(const j of [i-1,i]){
      const [d,h]=section[j],w=12.267-.13824*d
      quad.push([-w,h,-d,18],[w,h,-d,18])
    }
    for(const k of [0,1,2,2,1,3])shell.push(...quad[k])
  }
  // 公式の夜景「米0」の床の短い光条。看板に隠れた端は描かない。
  const lights=[
    [4.22,-.18,1.70],[7.91,-2.52,1.11],[11.59,-1.98,-1.45,-.5,.10,1.12,1.58],
    [15.25,-2.64,-2.17],[18.98,-2.47,-2.09,0,1.04,1.30,1.47],[21.6,-2.18,-1.52,-.49,.82,1.27,1.57],
    [24.21,-3.45,-2.91,-2.07,-1.33,-.12,1.55,2.43,2.98],[26.44,-3.24,-2.68,-1.66,.34,1.08,1.59,2.48,3.06],
    [29.03,-2.78,-2.25,-1.64,1.5,2.45,3.02],[31.18,-2.95,-2.43,-1.42,-.07,.47,1.53,2.61,3.12],[33.9,-3.07,-2.57,-1.11,-.69,2.69,3.18]
  ]
  for(const [d,...xs] of lights)for(let i=0;i<xs.length;i+=2){
    const q=(k,t)=>[xs[i+k],rise(d+t)+.004,-d-t,19]
    shell.push(...q(0,-.042),...q(1,-.042),...q(0,.042),...q(0,.042),...q(1,-.042),...q(1,.042))
  }
}
