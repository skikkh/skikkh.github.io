import {windVertex,clothAir} from './pavilion-wind.js'
import * as T from './lib/three.module.min.js'
import {loadMeshes} from './data.js'
import {classifyShell} from './globe-surfaces.js'
import {air,shade} from './light.js'

// PLATEAU 81。球心の直下を基準に正面が +z、店の側が +x。
const x0=-275.33687,z0=33.21515,s=.07594,c=Math.sqrt(1-s*s)
const world=(x,y,z)=>[x0+c*x+s*z,y,z0-s*x+c*z]
const local=(a,i)=>{
  const x=a.getX(i)-x0,z=a.getZ(i)-z0
  return [c*x-s*z,a.getY(i),s*x+c*z]
}
const vertex=`
varying vec3 P,Q;
varying float style;
#ifdef DETAILS
 attribute float surface;
#endif
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 P=w.xyz;
 vec2 d=P.xz-vec2(-275.33687,33.21515);
 Q=vec3(dot(d,vec2(.997112,-.07594)),P.y,dot(d,vec2(.07594,.997112)));
 #ifdef DETAILS
 style=surface;
 #else
 style=float(TYPE);
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const fragment=air+shade+`
varying vec3 P,Q;
varying float style;
uniform sampler2D grain;
uniform highp sampler3D bounce;
uniform float captureFloor;
float sq(float x){return x*x;}
float edge(float x,float w){
 float pixel=max(fwidth(x),.0002);
 return clamp((w-abs(x))/pixel+.5,0.,1.)*min(1.,2.*w/pixel);
}
vec3 room(vec3 q){
 // 正面から左の二層、中央の吹抜け、右の店で光源の色と高さが異なる。
 float d=length(q-vec3(0.,8.275,0.))-5.3;
 vec3 warm=vec3(1.,.809,.536);
 vec3 blue=vec3(.661,.639,1.052);
 float gate=1.-smoothstep(5.93,6.55,abs(q.x));
 float counter=1.-smoothstep(3.1,3.9,q.y);
 float shelf=.498+.358*counter+.192*exp(-sq((q.y-4.66)*.54));
 vec3 ambient=warm*mix(.784+.141*cos(q.y*1.45),shelf,step(0.,q.x));
 vec3 cold=blue*(.507+.372*exp(-.374*max(0.,d))+.117*exp(-sq((q.y-2.)*.84)));
 return mix(ambient,cold,gate);
}
vec3 environment(vec3 ray,float power){
 vec3 sky=atmosphere(ray);
 vec3 horizon=mix(vec3(.316,.368,.432),vec3(.074,.082,.117),power);
 vec3 ambient=mix(horizon,sky,smoothstep(.015,.36,ray.y));
 return ambient+vec3(1.,.893,.688)*pow(sat(dot(ray,sun)),238.)*(1.-power)*.72;
}
// 交差した方向だけに大屋根の内周柱列と軒下の明暗を返す。
vec3 metalEnv(vec3 r,float power){
 vec3 sky=environment(r,power);
 float b=dot(P.xz,r.xz),a=max(.001,dot(r.xz,r.xz));
 float t=(sqrt(max(.0,b*b+a*(309.45*309.45-dot(P.xz,P.xz))))-b)/a;
 vec3 q=P+r*t;
 float height=smoothstep(-1.,1.,q.y)*(1.-smoothstep(11.8,13.4,q.y));
 float post=abs(fract(atan(q.z,q.x)*63.661977+.5)-.5);
 float ribs=1.-smoothstep(.039,.139,post);
 float deck=exp(-sq((q.y-11.6)*1.29));
 float light=1.-smoothstep(.024,.099,abs(post-.5));
 vec3 wood=mix(vec3(.48,.384,.287),vec3(.887,.596,.271),power);
 vec3 woodRay=wood*(.283+.542*ribs+.248*deck+.71*deck*light);
 float fall=1.-smoothstep(62.,197.,t);
 return mix(sky,woodRay,fall*height);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 float nv=abs(dot(n,eye));
 vec3 ray=reflect(-eye,n);
 float power=max(night,smoothstep(.04,.93,after));

 vec3 tint=room(Q);
 float floorLine=1.-smoothstep(.0,.45,Q.y);
 float x=Q.x,y=Q.y,z=Q.z;
 float u=abs(n.x)>.707?z:x;
 vec3 ambient=vec3(.688,.792,.906);
 vec3 warm=vec3(1.,.786,.435);
 vec3 silver=vec3(.646,.665,.698);
 vec2 uv=abs(n.y)>.737?Q.xz*.221:vec2(u*.229,y*.239);
 vec3 grit=texture2D(grain,uv).rgb;
 vec3 value;
 float opacity=1.;
 #ifdef GLAZING
   float fresnel=.127+.617*pow(1.-nv,3.);
   float mullion=1.-smoothstep(.0,.089,abs(y-4.254));
   value=mix(metalEnv(ray,power)*vec3(.814,.934,1.047),tint*.812,power*.38);
   // 建築写真の正面。ガラスに映り込む空の低い帯と梁の陰。
   value=mix(value,vec3(.16,.26,.32)+.24*value,(1.-power)*.32);
   value+=vec3(.02,.042,.056);
   opacity=mix(.554+.623*fresnel,.067+.39*fresnel,power)+.06*mullion;
   // 館内の引戸は両側が室内。空を映さず、薄い反射だけにする。
   if(style>.5){value=mix(vec3(.34,.35,.37),tint*.5,.4);opacity=.055+.42*pow(1.-nv,3.);}
 #else
   vec3 direct=mix(vec3(1.077,.991,.827),vec3(1.247,.693,.336),dusk);
   float vis=power>.995?0.:lightAt(P,n)*max(dot(n,sun),0.);
   vec3 daylight=ambient*(.728+.182*n.y)+direct*vis;
   if(style<.5){
     // 既存形状の厚み20mm・奥行き250mmの波。小口、上下面と支持部で反射を分ける。
     float front=step(6.83,z);
     float rail=step(z,6.894)*step(abs(x),19.746);
     float tip=max(smoothstep(7.092,7.137,z),smoothstep(19.939,19.989,abs(x)));
     float vertical=1.-smoothstep(.06,.72,abs(n.y));
     float face=tip*vertical;
     float cavity=mix(.81,1.,max(face,tip*.73));
     vec3 frp=mix(vec3(.704,.701,.649),vec3(.946,.946,.925),tip);
     vec3 day=(daylight+vec3(.191,.166,.131))*frp*cavity+vec3(.066,.056,.047)*face;
     // 上から受けた光が白い板の裏面に返る。薄い小口と支持金物の暗い隙間を分ける。
     float rim=mix(.74,.93,tip)+.16*face;
     day=mix(day,vec3(.952,.957,1.)*rim,.56-.17*dusk);
     day+=vec3(.061)*pow(sat(dot(ray,sun)),31.);
     day*=1.-.108*rail;
     float back=mix(.54,.086,front);
     float shop=smoothstep(6.27,10.,x);
     vec3 lamp=mix(warm*.603,tint,front);
     float bounce=mix(.319,.472,shop)*(.82+.18*max(0.,n.y));
     float shine=front*shop*exp(-sq((y-4.18)*.275));
     vec3 lit=lamp*(bounce+face*(.181+.591*shine)+tip*.124+back);
     lit+=warm*shine*(.192+.122*max(0.,n.y));
     lit+=warm*shop*front*exp(-sq((y-3.33)*1.436))*.081;
     lit+=vec3(.148,.132,.195)*(1.-smoothstep(4.,6.,abs(x)))*(1.-smoothstep(.7,4.3,y));
     lit*=1.-.239*rail;
     lit+=tint*front*(.098+.12*tip)*(1.-smoothstep(4.,6.3,abs(x)));
     // 正面中央の波の小口に球からの青い反射。両端の店舗はそのまま。
     float throat=front*(1.-smoothstep(4.4,6.23,abs(x)));
     lit+=throat*vec3(.087,.138,.29)*(.26+.74*face)*smoothstep(1.,6.,y);
     value=mix(day,lit,power);
     value+=throat*vec3(.247,.076,.146)*dusk;
     value+=vec3(.105,.038,.007)*power*shop*max(0.,n.y);
   }else if(style<1.5){
     // 陰の外壁、中央アトリウムの側壁・床、店舗上部。奥の壁に直接光を投影しない。
     float inside=(1.-step(6.27,abs(x)))*step(-4.12,z);
     float shop=step(6.27,x)*step(6.66,z);
     float skin=step(6.65,z)+step(19.48,abs(x));
     float paving=step(.83,abs(n.y))*step(y,.12);
     float rear=1.-smoothstep(-8.56,-6.,z);
     float panel=edge(fract(u/1.616+.5)-.5,.0028)+edge(y-4.242,.007);
     // 東の外壁は横張りの板（地点856の高精細実写。割り付けは約43cm、縦の継ぎ目は見えない）。壁から1cm以上出た扉や蓋には引かない。
     if(x>19.48&&abs(n.x)>.7)panel=x>19.603?0.:.55*edge(fract((y-2.79)/.4345+.5)-.5,.009)*(1.-step(8.43,y));
     // 北の外壁も同じ板。縦の継ぎ目は3.23mごと（来場者の写真、2025-10-05 08:18、くもり）。
     if(z<-8.5&&abs(n.z)>.7)panel=z<-8.603?0.:.55*(edge(fract((y-2.79)/.4345+.5)-.5,.009)+edge(fract(x/3.232+.5)-.5,.0012))*(1.-step(8.43,y));
     vec3 base=mix(vec3(.761,.729,.672),vec3(.932,.912,.902),inside);
     base=mix(base,vec3(.617,.588,.541),paving);
     vec3 day=base*daylight*(.782+.207*min(1.,skin))*(.95+.093*grit.r);
     // 波の板の奥の正面の壁。日なたの白い板から返る光で、昼は明るい灰色に見える（来場者の写真4枚、2025年4〜9月）。
     float behind=step(6.27,z)*step(.7,n.z)*(1.-inside)*(1.-paving);
     day+=behind*base*direct*.95*sat(dot(vec3(.07594,0.,.997112),sun));
     day+=paving*inside*vec3(.182,.143,.101)*(.616+.827*grit.g);
     day+=vec3(.131,.14,.215)*inside;
     vec3 lit=tint*(.685+.362*inside+.291*shop)*base;
     lit+=vec3(.321,.321,.391)*inside*exp(-sq((y-1.7)*1.13))*smoothstep(2.,5.,z);
     lit=mix(lit,vec3(.082,.079,.072)*(.87+.13*grit.b),rear);
     lit+=vec3(.126,.116,.197)*paving*inside;
     lit+=vec3(.243,.186,.127)*inside*exp(-sq((y-.89)*1.68))*smoothstep(1.94,5.7,abs(x));
     lit+=warm*shop*exp(-sq((y-4.13)*.526))*(.123+.149*sq(cos((x-11.56)*.891)));
     lit*=.841+.257*grit.g;
     value=mix(day,lit,power)*(1.-.217*min(panel,1.)*(1.-paving))*(1.-.16*floorLine*(1.-paving));
     if(inside>.5&&paving>.5){
       float r=length(Q.xz);
       float foot=smoothstep(.96,1.96,r);
       float wall=exp(-sq((abs(x)-6.17)*.819));
       float aperture=smoothstep(3.,6.7,z)*(1.-smoothstep(2.1,4.,abs(x+.58)));
       value*=vec3(.98,.893,.93)*(.672+.27*aperture)*(.604+.396*foot);
       value+=vec3(.074,.042,.127)*exp(-sq((r-2.1)*.38))*foot;
       value+=vec3(.365,.23,.083)*wall*(.58+.42*sq(cos((z+3.04)*3.57)));
       value*=.912+.15*grit.g;
       value*=1.-.42*exp(-sq((z+3.61)*3.5))*(1.-smoothstep(-.8,.01,x));
     }
     if(inside>.5&&abs(n.x)>.96&&abs(x)>6.09){
       // 990a と淺沼組 Mission 03。上部は南半球が映り、下部はレール灯が解説板を照らす。
       if(y>3.69){
         vec3 dp=P-vec3(-275.33687,8.275,33.21515);
         float travel=-dot(dp,ray);
         float sphere=step(.0,travel)*(1.-smoothstep(26.6,29.6,dot(dp,dp)-travel*travel));
         vec3 reflection=mix(vec3(.81,.789,.839),vec3(.56,.506,1.08),power);
         value=mix(value*.73,reflection*(.874+.19*grit.r),sphere*.89);
       }else{
         float beam=exp(-sq((y-1.84)*1.16))*(.61+.39*sq(cos((z+3.04)*3.57)));
         value+=warm*beam*(.56+.28*power);
         value+=vec3(.62,.431,.183)*exp(-sq((y-2.4)*3.7))*(.36+.64*sq(cos((z+3.04)*3.57)));
         value*=1.-.28*exp(-sq(y*3.93));
         if(x>0.)value+=warm*.46*exp(-sq((y-.85)*2.61))*exp(-sq((z-1.69)*.49));
       }
     }
   }else if(style<2.5){
     // 鏡面ステンレス。施工記録の直径10.6m。屋根と吹抜け天井の反射を同じ球で求める。
     // 球内を貫いていた屋根及び軒天の水平面。
     if(abs(n.y)>.9&&length(Q-vec3(0.,8.275,0.))<5.25)discard;
     bool roof=y>9.30&&n.y>.91;
     bool lip=n.y<-.76;
     float seam=edge(fract((u+.001)/1.616+.5)-.5,.0028);
     // 屋上の1.6m角の鏡板は、1枚ずつ傾きとふくらみが違い、映りが板ごとに途切れる（写真館HETGALLERYのオランダ館の屋上の写真と、2025-10-06の歩行動画）。
     vec3 bent=ray;
     if(roof){
       vec2 q=vec2((u+.001)/1.616+.5,z/1.6+.5),f=fract(q)-.5;
       float a=fract(sin(dot(floor(q),vec2(12.99,78.23)))*4375.5),b=fract(a*91.7);
       float close=1.-smoothstep(.12,.5,max(fwidth(q.x),fwidth(q.y)));
       bent=normalize(ray+vec3((a-.5)*.03+.07*f.x,0.,(b-.5)*.03+.07*f.y)*close);
     }
     vec3 reflected=metalEnv(normalize(bent+(grit.rgb-.524)*.039),power);
     float strip=pow(1.-sat(nv),3.);
     value=reflected*(.692+.253*strip)+silver*mix(.172,.063,power);
     value+=vec3(1.,.671,.325)*exp(-sq(ray.y*8.))*(.061+.128*power);
     bool soffit=lip&&abs(y-7.58)<.008&&abs(x)<6.18;
     if(roof||soffit){
       vec3 delta=P-vec3(-275.33687,8.27499,33.21515);
       float along=-dot(bent,delta);
       float m2=dot(delta,delta)-along*along;
       float hit=step(0.,along)*(1.-smoothstep(27.25,28.93,m2));
       hit*=step(0.,roof?ray.y:-ray.y);
       vec3 shell=mix(vec3(.908,.916,.924),vec3(.529,.481,.843),power);
       float spread=.58+.24*smoothstep(.1,.59,abs(ray.y))+.19*grit.g;
       // 屋上は空と球を映す鏡面。2025-10-06午前の歩行動画（745〜790秒）で、青空と雲と球がはっきり映る。
       if(roof)value=mix(value,silver*(.939+.077*grit.g),.367*(1.-power));
       if(soffit)value=mix(value,tint*(.48+.29*max(.0,-ray.y)),.62);
       value=mix(value,shell*.77,hit*spread);
       value*=.898+.21*grit.g;
       seam=max(edge(fract((u+.001)/1.616+.5)-.5,.006),edge(fract(z/1.6+.5)-.5,.006))*1.7;
     }else{
       value*=.87+.21*grit.g;
       // 屋根端部の幅広い梨地の映り。正面では空色を薄く残す。
       if(y>8.35)value=mix(value,vec3(.762,.799,.86)*(.925+.127*grit.g),.59*(1.-power));
       // 垂直の見切りには会場の反射光分布を参照する（light.js の radiance と同じ座標系）。
       if(y>8.41&&abs(n.y)<.32){
         vec3 p=P+ray*min(43.,8.1/max(.05,-ray.y));
         vec3 at=vec3((p.xz+vec2(684.,456.))/vec2(1368.,864.),clamp((p.y-.47)/3.55+.5,.5,7.5)/24.);
         vec3 flux=texture(bounce,at+vec3(0.,0.,1./3.)).rgb;
         value+=flux*power*.467*(1.-smoothstep(.015,.38,ray.y));
       }
       value+=tint*power*(lip?.162:.061);
       if(y<7.62){
         // 吹抜けの天井は軒の外よりも球から受ける青い間接光が大きい。
         value=mix(value,tint*(.48+.29*max(.0,-ray.y)),.62);
       }
       value+=tint*power*exp(-sq((y-9.284)*24.))*.288;
       seam=max(seam,edge(y-8.47,.012));
     }
     value*=1.-.36*seam;
   }else if(style<3.5){
     // サッシと扉框
     value=mix((silver*daylight+.102)*(.804+.178*nv),tint*(.567+.248*abs(n.y))+.069,power);
   }else if(style<4.5){
     // ガラス越しの壁・スラブ・天井
     float shadeRoom=mix(.57,.898,smoothstep(-4.,6.65,z));
     float luminous=.956+.282*abs(n.y)+.172*exp(-sq((y-2.75)*1.05));
     luminous*=.837+.163*smoothstep(.1,2.02,y);
     luminous+=.117*exp(-sq((y-5.95)*.89));
     vec3 surfaceDay=vec3(.563,.551,.505)*daylight*shadeRoom;
     if(abs(x)<6.18)surfaceDay+=vec3(.421,.408,.427);
     value=mix(surfaceDay,tint*luminous,power);
   }else if(style<5.5){
     // 天井に見える線状光源
     value=mix(vec3(1.08,.989,.782),vec3(1.,.852,.602)*2.26,power);
   }else if(style<6.5){
     // 文字の小口
     value=mix(vec3(.728,.714,.657)*daylight,tint*.295+vec3(.145,.143,.13),power);
   }else if(style<7.5){
     // 乳白の正面板
     value=mix(vec3(.879,.892,.935)*(.574+.662*daylight),mix(vec3(1.78,1.72,1.65),vec3(1.739,1.524,1.223),step(8.,x)),power);
   }else if(style<8.5&&length(Q.xz)<1.08&&y<.63){
     // 990a の台側面には、上面と床の反射で明暗の差が残る。
     float turn=abs(dot(normalize(n.xz+vec2(.0001)),vec2(.6,.8)));
     vec3 metal=vec3(.264,.246,.219)*(.55+.27*turn+.33*nv);
     float foot=.61+.39*smoothstep(.022,.162,y);
     value=foot*mix(metal*.86,metal*vec3(.84,.76,1.03)+.086*tint,power);
   }else if(style<8.5){
     value=mix(vec3(.128,.126,.109)*daylight,tint*.083,power);
   }else if(style<9.5){
     // 玉石
     vec3 rock=mix(vec3(.401,.341,.281),vec3(.807,.754,.625),grit.g);
     float front=smoothstep(8.3,9.64,z);
     vec3 bed=mix(tint,vec3(.939,.838,.689),.79*front);
     float occlusion=.43+.57*smoothstep(.017,.092,y);
     float tone=fract(sin(floor(x*8.92)*1.8+floor(z*8.26)*5.2)*192.3);
     value=mix(rock*(.275+.74*daylight),rock*(bed+.126)*(.49+.669*front)*(.884+.203*n.y),power);
     value*=occlusion*(.81+.42*tone);
   }else if(style>14.5){
     // 990a・51.89秒。傾斜路の奥は手前より暗く、床際は開口側からの光を受ける。
     float openSide=smoothstep(-8.22,-4.04,z);
     float bounce=(1.-smoothstep(.1,1.93,y))*.14;
     vec3 rear=vec3(.34,.312,.29)*(.79+.34*daylight);
     value=mix(rear,tint*.51+vec3(.094,.062,.032),power)*(.63+.59*openSide+bounce);
   }else if(style>13.5){
     value=mix(vec3(.548,.553,.569)*(.65+.31*daylight),vec3(.341,.369,.44)+tint*.228,power);
   }else if(style>12.5){
     value=vec3(.012,.011,.014);
   }else if(style>11.95){
     // 円台の上面に球の光が回り込む。鏡面度は990aからの近似。
     float crown=smoothstep(.82,.98,abs(n.y));
     value=mix(silver*.49,tint*.51,power)+tint*(.128+.36*crown)*(.59+.41*nv);
   }else{
     vec3 plant=mix(vec3(.133,.216,.097),vec3(.628,.513,.272),smoothstep(10.,11.5,style));
     value=mix(plant*(daylight+.381),plant*(tint+warm*.37),power)*(.485+.68*smoothstep(.02,.71,y));
   }
 #endif
 gl_FragColor=vec4(haze(value,P),opacity);
}`


function material(light,type){
 const glass=type==='glass'
 const defines=typeof type==='number'?{TYPE:type}:{DETAILS:1}
 if(glass)defines.GLAZING=1
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms},defines,
   side:T.DoubleSide,transparent:glass,depthWrite:!glass,allowOverride:!glass,
   vertexShader:vertex,fragmentShader:fragment})
 mat.forceSinglePass=true
 return mat
}
function draw(group,name,geometry,mat){
 const m=new T.Mesh(geometry,mat)
 m.name='蘭　'+name
 group.add(m)
 return m
}

// 細部は材質番号を持たせ、ガラスと不透明部を各1回で描く。
function pieces(){
 const xyz=[],surface=[],ids=[]
 function point(x,y,z,k){
   xyz.push(x,y,z);surface.push(k)
   return surface.length-1
 }
 function quad(a,b,c,d,k){
   const i=point(...a,k)
   point(...b,k);point(...c,k);point(...d,k)
   ids.push(i,i+1,i+2,i,i+2,i+3)
 }
 function box(x,y,z,w,h,d,k=3,slope=0){
   const i=surface.length
   for(let b=0;b<8;b++){
     const dx=(b&1?.5:-.5)*w
     point(x+dx,y+(b&2?.5:-.5)*h+slope*dx,z+(b&4?.5:-.5)*d,k)
   }
   for(const t of [0,1,2,2,1,3,4,6,5,5,6,7,0,2,4,4,2,6,1,5,3,3,5,7,0,4,1,1,4,5,2,3,6,6,3,7])ids.push(i+t)
 }
 function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('surface',new T.Float32BufferAttribute(surface,1))
   geo.setIndex(ids)
   return geo
 }
 return {point,quad,box,finish,ids}
}

// timber の独立文字は R・A・D の穴も別の面になっている。
// 表側三角形の共有辺を取り去り、内側の輪郭を穴として押し出す。
function letters(ring,solid){
 const source=ring.find(m=>m.userData.group===206)
 if(!source)return null
 const geo=source.geometry,p=geo.attributes.position,idx=geo.index.array
 const boundary=new Map(),target=[]
 const coords=new Map()
 function read(i){
   if(!coords.has(i))coords.set(i,local(p,i))
   return coords.get(i)
 }
 function edge(a,b){
   const key=Math.min(a,b)+'/'+Math.max(a,b)
   if(!boundary.delete(key))boundary.set(key,[a,b])
 }
 for(let i=0;i<idx.length;i+=3){
   const a=idx[i],b=idx[i+1],d=idx[i+2]
   const points=[read(a),read(b),read(d)]
   if(!points.every(([x,y,z])=>((x>2.87&&x<6.59)||(x>9.54&&x<20.71))&&y>-.05&&y<1.02&&z>9.2&&z<9.47))continue
   target.push(i)
   if(points.every(q=>q[2]>9.39)){edge(a,b);edge(b,d);edge(d,a)}
 }
 if(target.length!==1436)return null
 const graph=new Map()
 for(const [a,b] of boundary.values())for(const [i,j] of [[a,b],[b,a]]){
   if(!graph.has(i))graph.set(i,[])
   graph.get(i).push(j)
 }
 if([...graph.values()].some(v=>v.length!==2))return null
 const curves=[]
 while(graph.size){
   const start=graph.keys().next().value
   const path=[]
   let i=start,last=-1
   do{
     const [x,y]=read(i)
     path.push(new T.Vector2(x,y))
     const peers=graph.get(i)
     if(!peers)return null
     graph.delete(i)
     const next=peers[0]===last?peers[1]:peers[0]
     last=i;i=next
   }while(i!==start)
   curves.push({path,bounds:new T.Box2().setFromPoints(path)})
 }
 const shapes=[]
 for(const {path,bounds} of curves){
   if(curves.some(q=>q.path!==path&&q.bounds.containsBox(bounds)))continue
   const shape=new T.Shape(path)
   for(const q of curves)if(q.path!==path&&bounds.containsBox(q.bounds))shape.holes.push(new T.Path(q.path))
   shapes.push(shape)
 }
 if(shapes.length!==22||shapes.reduce((n,h)=>n+h.holes.length,0)!==3)return null
 const sign=new T.ExtrudeGeometry(shapes,{depth:.176,bevelEnabled:true,bevelSegments:2,bevelSize:.009,bevelThickness:.013,steps:1})
 const a=sign.attributes.position
 for(let i=0;i<a.count;i+=3){
   const face=Math.min(a.getZ(i),a.getZ(i+1),a.getZ(i+2))>.185
   for(let j=i;j<i+3;j++)solid.ids.push(solid.point(a.getX(j),a.getY(j),9.246+a.getZ(j),face?7:6))
 }
 sign.dispose()
 // 横棒、濁点などの独立部分を支える細い黒の背面金具。
 for(const [x,h] of [[3.432,.812],[4.162,.839],[4.922,.763],[5.223,.377],[6.139,.717],[6.328,.88],[6.439,.923]]){
   solid.box(x,h/2,9.211,.021,h,.052,8)
 }
 return ()=>{
   for(const i of target)idx[i+2]=idx[i+1]=idx[i]
   geo.index.needsUpdate=true
 }
}

function rooms(solid,glass){
 const close=[]
 const {box,quad}=solid
 // 現況の窓境界。左二層と右一層、中央は通り抜けの開口。
 function panes(a,b,lo,hi,z,count,side=false){
   function panel(x,y,w,h,d){
     if(side)box(z,y,x,d,h,w)
     else box(x,y,z,w,h,d)
   }
   const y=(lo+hi)*.5
   if(side)glass.quad([z,lo,a],[z,lo,b],[z,hi,b],[z,hi,a],0)
   else glass.quad([a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z],0)
   for(const h of [lo+.046,hi-.046])panel((a+b)*.5,h,b-a,.094,.122)
   for(let j=0;j<=count;j++)panel(a+(b-a)*j/count,y,j===0||j===count?.087:.062,hi-lo,.138)
 }
 panes(-19.29,-6.48,.024,7.575,6.694,8)
 panes(-1.315,6.44,3.105,7.575,-19.54,5,true)
 panes(.575,6.44,.02,3.105,-19.54,4,true)
 panes(-1.315,-.705,.02,3.105,-19.54,1,true)
 panes(8.8,19.292,.019,3.14,6.694,7)
 panes(6.48,7.29,.019,3.14,6.694,1)
 close.push(()=>{
   panes(7.29,8.8,.02,3.14,6.201,2)
   box(8.01,1.23,6.304,.032,.633,.052,3)
   box(8.089,1.23,6.304,.032,.633,.052,3)
 })
 panes(-.705,.575,.02,3.10,-18.96,1,true)
 // 階段室と売店の境の引戸。枠は館内側に置く。
 for(const [a,b] of [[6.59,7.26],[9.02,9.56]])glass.quad([a,.13,1.42],[b,.13,1.42],[b,2.905,1.42],[a,2.905,1.42],1)
 // 楼床の鼻先・ガラス背後の天井と室内側の柱
 box(-12.925,4.24,6.644,12.934,.191,.17)
 box(-19.468,4.24,2.58,.18,.191,7.83)
 close.push(()=>{
 box(-12.86,4.213,2.548,13.222,.201,7.962,4)
 })
 box(-12.86,7.566,2.548,13.222,.077,7.962,4)
 close.push(()=>box(12.91,3.145,1.899,13.214,.081,8.754,4))
 for(const x of [-16.52,-9.814])box(x,3.791,5.79,.254,7.55,.25,4)
 for(const x of [10.4,13.4,16.37])box(x,1.565,5.89,.181,3.10,.18,4)
 // 室内の線照明。写真に見えるガラス直後の範囲に限定。
 for(const h of [4.09,7.50])for(const x of [-17.7,-14.57,-11.44,-8.31]){
   for(let j=0;j<6;j++)box(x,h,.585+1.052*j,.118,.046,.941,5)
 }
 for(const x of [9.49,12.67,15.81,18.64])box(x,3.071,3.3,.074,.027,6.25,5)
 close.push(()=>{
 for(const h of [.047,.48,.96,1.4,1.81,2.25,2.66]){
   box(14.011,h,3.009,9.58,.046,.385,4)
 }
 // 右の陳列棚はガラス越しに読める枠と照明まで。商品の銘柄や柄は未確認。
 for(const x of [9.25,11.71,14.10,16.49,18.81]){
   box(x,1.42,3.03,.063,2.82,.493,3)
   box(x,1.438,2.851,.014,2.672,.021,5)
 }
 box(14.011,1.379,2.791,9.58,2.671,.04,3)
 for(const h of [1.815,2.674])box(14.011,h,3.212,9.58,.021,.019,5)
 for(const [x,w] of [[8.075,1.012],[11.26,1.859],[16.614,1.726]]){
   box(x,1.23,4.681,w,2.456,.265,4)
   for(const h of [.47,.842,1.212,1.614,1.956,2.372]){
     box(x,h,4.981,w,.031,.411,3)
     box(x,h-.028,5.152,w,.011,.034,5)
   }
 }
 box(13.12,1.567,-2.431,12.841,3.09,.059,4)
 box(-12.949,3.788,-1.318,12.992,7.55,.057,4)
 // 左室でガラス越しに見える手摺、縦格子、木の框。
 for(let j=0;j<12;j++)box(-7.16-j*.079,2.04,5.06,.034,4.0,.115,8)
 for(const x of [-17.6,-14.73,-11.94,-9.1]){
   box(x,1.396,1.161,.113,2.81,.129,3)
   box(x+1.383,2.799,1.161,2.87,.109,.129,3)
 }
 box(-12.91,5.287,4.9,12.114,.064,.082,3)
 box(-12.91,4.56,4.9,12.114,.041,.062,3)
 for(let j=0;j<=7;j++)box(-18.94+j*1.723,4.837,4.9,.032,.964,.032,3)
 for(const x of [-17.54,-14.14,-10.75]){
   box(x,.414,5.21,1.841,.063,.515,3)
   for(const d of [-.764,.764])box(x+d,.194,5.21,.054,.388,.425,8)
 }
 // 旧渡り廊下の矩形を外した跡。奥に壁を下げ、腰壁の上の手摺を残す。
 for(const d of [-1,1]){
   box(6.438*d,5.635,0,.04,3.90,3.17,8)
   box(6.18*d,3.685,0,.57,.085,3.15,4)
   for(const h of [4.026,4.402,4.706])box(6.16*d,h,0,.04,.039,3.15,3)
   for(const z of [-1.544,0,1.544])box(6.16*d,4.19,z,.042,1.018,.042,3)
 }
 })
 // 球体は不透明。天井との交線より内側は球の中に隠れる。
 quad([-6.18,7.58,-4.08],[-6.18,7.58,6.74],[6.18,7.58,6.74],[6.18,7.58,-4.08],2)
 // 中央の渡り材。球の下を塞いでいた旧直方体は残さない。
 box(0,4.26,6.58,12.36,.211,.21,3)
 box(0,4.131,6.617,12.36,.034,.06,8)
 // VRの奥に見える傾斜路の白い腰壁、両脇の間接光と中央の円形台。
 // 06OC95970E・06OC95980A。実測される手前の斜めの腰壁と奥の壁を分離。
 // 点群の高さは15cm刻み。勾配は幅1mごとの下端から推定。
 close.push(()=>{
 const rise=.061
 box(0,2.579,-4.098,12.35,1.51,.133,4,rise)
 box(0,1.88,-5.147,12.35,.11,1.954,15,rise)
 box(0,1.116,-6.246,12.35,2.185,.108,15)
 box(0,5.929,-4.105,12.35,3.30,.084,4)
 box(0,3.37,-8.22,12.35,2.95,.098,15)
 box(0,4.292,-6.124,12.35,.088,3.94,15)
 box(0,.016,-5.168,12.35,.029,2.215,4)
 for(const x of [-6.175,6.175])box(x,2.144,-6.154,.042,4.286,4.157,15)
 })
 // 990a及びz-11jam9vI4の51.89秒。二組の自立した黒枠の仕切り。
 // 配置と折れ角は画像上の近似。紙面・展示物や通行制限は追加しない。
 for(const x0 of [-6.007,-2.862]){
  let a=x0,z=-3.614
  for(let j=0;j<3;j++){
   const b=a+.756,k=z+(j%2?.123:-.123)
   const at=(t,y,off=0)=>[a+(b-a)*t,y,z+(k-z)*t+off]
   function band(l,r,lo,hi,depth,kind){
    quad(at(l,lo,depth),at(r,lo,depth),at(r,hi,depth),at(l,hi,depth),kind)
    quad(at(l,lo,-depth),at(l,hi,-depth),at(r,hi,-depth),at(r,lo,-depth),kind)
    for(const t of [l,r])quad(at(t,lo,-depth),at(t,lo,depth),at(t,hi,depth),at(t,hi,-depth),kind)
    for(const y of [lo,hi])quad(at(l,y,-depth),at(r,y,-depth),at(r,y,depth),at(l,y,depth),kind)
   }
   band(.028,.972,.127,1.98,.011,14)
   for(const t of [0,.964])band(t,t+.036,.023,2.003,.027,13)
   for(const y of [.083,.426,1.043,1.669,1.978])band(.036,.964,y,y+(y===.083?.07:.025),.026,13)
   for(const [t,lo,hi]of [[.682,.15,.426],[.304,.451,1.043],[.682,1.068,1.669],[.304,1.694,1.978]])band(t,t+.023,lo,hi,.023,13)
   a=b;z=k
  }
 }
 close.push(()=>{
 for(const sign of [-1,1]){
   box(sign*6.136,1.90,4.96,.045,1.473,.114,5)
   box(sign*6.098,.841,2.18,.115,.069,5.675,4)
 }
 })
 function cylinder(r,y,h,k){
   const n=48
   for(let j=0;j<n;j++){
     const at=(i,b)=>[r*Math.cos(i*2*Math.PI/n),b,r*Math.sin(i*2*Math.PI/n)]
     quad(at(j,y),at(j+1,y),at(j+1,y+h),at(j,y+h),k)
     solid.ids.push(solid.point(...at(j,y+h),k),solid.point(...at(j+1,y+h),k),solid.point(0,y+h,0,k))
   }
 }
 // 990a 正面の左右に見える三段の通気口。背面への反復はしない。
 const at=(i,y,r=1.034)=>[r*Math.cos(i*Math.PI/24),y,r*Math.sin(i*Math.PI/24)]
 for(let i=0;i<48;i++){
   const vent=(i>=5&&i<8)||(i>=16&&i<19)
   const strip=(lo,hi,r,k)=>quad(at(i,lo,r),at(i+1,lo,r),at(i+1,hi,r),at(i,hi,r),k)
   if(!vent){strip(.024,.623,1.034,8);continue}
   let last=.024
   for(const h of [.249,.345,.441]){
     const top=h+.035
     strip(last,h,1.034,8)
     strip(h,top,.987,13)
     for(const y of [h,top])quad(at(i,y),at(i+1,y),at(i+1,y,.987),at(i,y,.987),8)
     for(const j of [i,i+1])if([5,8,16,19].includes(j)){
       quad(at(j,h),at(j,top),at(j,top,.987),at(j,h,.987),8)
     }
     last=top
   }
   strip(last,.623,1.034,8)
 }
 cylinder(1.152,.623,.052,12)
 // 手前の小さな掲示台。本文を補わない。
 box(0,.453,1.31,.021,.896,.021,3)
 box(0,.891,1.31,.432,.306,.023,3)
 box(0,.891,1.324,.394,.268,.011,4)
 for(let j=0;j<24;j++){
   const a=at(j*2,.004,.119),b=at((j+1)*2,.004,.119)
   a[2]+=1.31;b[2]+=1.31
   quad(a,b,[b[0],.025,b[2]],[a[0],.025,a[2]],3)
   solid.ids.push(solid.point(a[0],.025,a[2],3),solid.point(b[0],.025,b[2],3),solid.point(0,.025,1.31,3))
 }
 close.push(()=>{
 // 開放入口の下端で見える細い支柱と黒帯。
 for(const x of [-3.2,-1.23,.74,2.71])box(x,.455,6.56,.043,.91,.043,3)
 box(-.245,.861,6.56,5.94,.061,.018,8)
 })
 return ()=>close.forEach(add=>add())
}

// 入口脇の割石と株。位置の帯と高さの分布は点群、石一つずつの形は近似。
// 東の外壁の扉、点検口、管、箱。位置は地点856の高精細実写を、扉と軒の既知の寸法で正面へ直して読んだ（誤差約10cm）。
// 色は外壁と同じ塗り（番号1）。黒い札と壁の前の植木鉢は、色の2つ目の資料が無いため置いていない。
function eastWall(solid){
 const X=19.59
 const plate=(a,b,lo,hi,out,k,from=-.02)=>solid.box(X+(out+from)/2,(lo+hi)/2,(a+b)/2,out-from,hi-lo,Math.abs(b-a),k)
 function leaf(a,b,lo,hi){plate(a-.012,b+.012,lo,hi+.012,.004,8);plate(a+.006,b-.006,lo+.012,hi-.003,.020,1)}
 // 両開き戸。枠、2枚の戸、蝶番、取っ手。
 const frame=(a,b,lo,hi)=>{plate(a-.06,a-.012,lo,hi+.06,.032,1);plate(b+.012,b+.06,lo,hi+.06,.032,1);plate(a-.06,b+.06,hi+.012,hi+.06,.036,1)}
 frame(-6.71,-4.47,.09,2.61)
 leaf(-6.71,-5.593,.09,2.61);leaf(-5.587,-4.47,.09,2.61)
 for(const y of [.42,1.36,2.38])for(const z of [-6.722,-4.458])plate(z-.018,z+.018,y-.07,y+.07,.050,1)
 plate(-5.70,-5.66,1.00,1.20,.030,1);plate(-5.69,-5.67,1.02,1.05,.072,1);plate(-5.69,-5.56,1.02,1.045,.078,1,.060)
 // 片開き戸と、その上の四角い板。
 frame(-2.41,-1.42,.09,2.62)
 leaf(-2.41,-1.42,.09,2.225);leaf(-2.41,-1.42,2.245,2.62)
 plate(-1.60,-1.56,1.00,1.20,.030,1);plate(-1.59,-1.57,1.02,1.05,.072,1);plate(-1.70,-1.57,1.02,1.045,.078,1,.060)
 for(const y of [.42,1.18,1.95])plate(-2.440,-2.404,y-.07,y+.07,.050,1)
 // 軒の下の点検口2つ。
 leaf(-1.54,-.63,7.55,8.04);leaf(-2.78,-1.63,7.55,8.04)
 // 細い縦の管2本と、壁ぎわの白い箱（奥行きは推定）。
 for(const z of [.12,-.10]){solid.box(X+.05,1.25,z,.034,2.26,.034,1);plate(z-.05,z+.05,2.36,2.39,.075,1);for(const y of [.6,1.5])plate(z-.035,z+.035,y,y+.025,.07,1)}
 plate(-8.50,-7.18,.12,1.33,.50,1);plate(-8.53,-7.15,1.33,1.355,.53,1);plate(-8.42,-7.26,0,.12,.44,8)
 plate(-7.843,-7.837,.14,1.32,.503,8,.49)
}
// 北の外壁の、軒下の通気の羽板、2階の高さの片開き戸、折れて進む配管、室外機。
// 位置は来場者の写真（Wikimedia Commons「EXPO2025 Republic of Bulgaria…」、Barsaka2、2025-10-05 08:18、くもり）を、板の割り付けと軒の高さから解いて読んだ。誤差は横約30cm、高さ約10cm。
// 羽板の西の端は写真の外なので、柱割りの1区画分だけ延ばした。
function northWall(solid){
 const Z=-8.59
 const plate=(a,b,lo,hi,out,k,from=-.02)=>solid.box((a+b)/2,(lo+hi)/2,Z-(out+from)/2,Math.abs(b-a),hi-lo,out-from,k)
 const m=1.616,ends=[-19.39,...[-11,-10,-9,-8,-7,-6].map(k=>k*m),-8.93]
 for(let i=1;i<ends.length;i++){
  const a=ends[i-1],b=ends[i]
  plate(a+.03,b-.03,7.57,8.20,.004,8)
  for(let k=0;k<14;k++)plate(a+.03,b-.03,7.585+k*.045,7.603+k*.045,.018,1,.006)
 }
 for(const x of ends)plate(x-.03,x+.03,7.55,8.22,.026,1)
 plate(ends[0]-.03,ends.at(-1)+.03,7.545,7.57,.03,1);plate(ends[0]-.03,ends.at(-1)+.03,8.20,8.22,.03,1)
 // 地面から約4.5mの高さにある戸。
 {const a=-15.45,b=-14.42,lo=4.53,hi=6.95
  plate(a-.05,a-.012,lo,hi+.05,.032,1);plate(b+.012,b+.05,lo,hi+.05,.032,1);plate(a-.05,b+.05,hi+.012,hi+.05,.036,1)
  plate(a-.012,b+.012,lo,hi+.012,.004,8);plate(a+.006,b-.006,lo+.012,hi-.003,.020,1);plate(a-.05,b+.05,lo-.035,lo,.07,8)
  for(const y of[4.78,5.45,6.12,6.76])plate(a-.03,a+.004,y-.07,y+.07,.050,8)
  plate(b-.12,b-.08,5.45,5.62,.030,1);plate(b-.24,b-.09,5.52,5.545,.078,1,.055);plate(b-.11,b-.09,5.52,5.545,.072,1)}
 // 配管。2本の立ち上がりが、3.9mの高さで東へ折れる。
 const run=(x,top,y)=>{plate(x-.05,x+.05,y-.05,top,.13,1,.03);plate(x-.065,x+.065,top,top+.07,.15,1,.01);plate(x-.05,19.4,y-.05,y+.05,.13,1,.03)
  for(let h=y+.7;h<top-.2;h+=.9)plate(x-.075,x+.075,h,h+.03,.135,1,0);for(let u=x+1;u<19.2;u+=1.616)plate(u-.015,u+.015,y-.075,y+.075,.135,1,0)}
 run(-6.99,6.60,3.92);run(1.40,6.05,3.78)
 // 壁の受け金物に載る室外機
 plate(-6.45,-5.62,2.05,2.72,.42,1,.10);plate(-6.33,-5.90,2.12,2.66,.424,8,.41);for(let k=0;k<9;k++)plate(-6.33,-5.90,2.14+k*.06,2.155+k*.06,.432,1,.42)
 for(const x of[-6.35,-5.72])plate(x-.02,x+.02,2.0,2.05,.44,1,0)
}
function planting(solid){
 let seed=861
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const {box,point,quad,ids}=solid
 function stone(x,z){
   const size=.058+rand()*.079
   const v=.43+.295*rand(),theta=rand()*6.28
   const top=point(x+.19*size,.024+size*v,z-.13*size,9)
   const foot=point(x,.004,z,9)
   for(let i=0;i<5;i++){
     const a=theta+i*1.256637
     const r=size*(.621+.36*rand())
     point(x+r*Math.cos(a),.026+.39*size*rand(),z+r*Math.sin(a),9)
   }
   for(let i=0;i<5;i++){
     const a=top+2+i,b=top+2+(i+1)%5
     ids.push(a,top,b,b,foot,a)
   }
 }
 for(const [a,b,end] of [[-20,-12,8.19],[-12,-4,8.62],[2.67,6.964,9.658],[9.33,20.812,9.65]]){
   const l=end-7.18
   box((a+b)/2,.005,end-l*.5,b-a-.082,.011,l-.07,9)
   for(let z=end-.06;z>7.2;z-=.118){
     for(let x=a+.08;x<b-.033;x+=.099+.046*rand())stone(x+.071*(rand()-.5),z+.097*(rand()-.5))
   }
 }
 const tufts=[[-18.62,7.71,.83],[-16.81,7.694,1.14],[-13.11,7.82,1.44],[-12.35,7.84,.83],[-10.1,7.94,.66],[-8.23,7.83,1.30],[-6.84,7.69,.718],[-4.61,7.78,.804],[3.491,8.366,1.068],[4.27,8.374,1.369],[5.18,7.81,.425],[10.84,8.17,.805],[12.49,8.097,1.15],[13.78,7.939,.746],[15.31,8.12,1.495],[17.51,8.339,.798],[18.84,8.238,1.228],[20.08,7.922,1.161]]
 for(const [x,z,h] of tufts)for(let j=0;j<92;j++){
   const a=rand()*6.2831853,u=Math.cos(a),v=Math.sin(a)
   const r=.06+.23*rand(),rise=h*(.235+.78*rand()),w=.003+.014*rand()
   const k=10+.28*rand()+((x>3&&x<5)||j%6===2?1.6:0)
   const near=(d,y,f)=>[x+u*d-v*f,y,z+v*d+u*f]
   const bend=r+.143*rise+.222*rand()
   const left=near(bend,rise*.751,-w),right=near(bend,rise*.751,w)
   quad(near(r,.018,-w*.41),near(r,.018,w*.41),right,left,k)
   ids.push(point(...left,k),point(...right,k),point(...near(bend+.186,rise*(.614+.466*rand()),.041),k))
 }
}

// 81の球だけを細分化。UV境界では元の頂点の区別を維持する。
function refineSun(T,geo){
 const center=new T.Vector3(-275.33687,8.27499,33.21515)
 const {position,uv,venue}=geo.attributes
 const points=[],coords=[],ids=[],faces=[],cache=new Map()
 function add(q,u,v,id){
  q.sub(center).setLength(5.3).add(center)
  points.push(q.x,q.y,q.z)
  coords.push(u,v)
  return ids.push(id)-1
 }
 function original(i){
  if(!cache.has(i))cache.set(i,add(new T.Vector3().fromBufferAttribute(position,i),uv.getX(i),uv.getY(i),venue.getX(i)))
  return cache.get(i)
 }
 function mid(i,j){
  const key=Math.min(i,j)+':'+Math.max(i,j)
  if(!cache.has(key)){
   const q=new T.Vector3().fromArray(points,3*i).lerp(new T.Vector3().fromArray(points,3*j),.5)

   cache.set(key,add(q,(coords[2*i]+coords[2*j])/2,(coords[2*i+1]+coords[2*j+1])/2,ids[i]))
  }
  return cache.get(key)
 }
 const index=geo.index.array
 for(let k=0;k<2880;k+=3){
  const a=original(index[k]),b=original(index[k+1]),c=original(index[k+2])
  if(ids[a]!==ids[b]||ids[b]!==ids[c])return geo
  const x=mid(a,b),y=mid(b,c),z=mid(c,a)
  faces.push(a,x,z,x,b,y,z,y,c,x,y,z)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(ids,1))
 g.setAttribute('onShell',new T.Uint8BufferAttribute(new Uint8Array(ids.length).fill(1),1))
 g.setIndex(faces)
 return g
}

function split(source,group,light){
 const geo=source.geometry
 const idx=geo.index.array,faces=[[],[],[]]
 // b81.dat の実測索引。960面は親が抽出した球、続く76,844面は左右と正面の波型。
 // 2層の窓と右店舗の旧ガラス面、天井・球に食い込む矩形だけを除く。
 for(let i=960;i<idx.length/3;i++){
   if(i===77938||i===77939||i===77816||i===77817||i===77858||i===77859||(i>=77876&&i<=77879)||
      i===77882||i===77883||i===77890||i===77891||(i>=77894&&i<=77899)||
      (i>=77914&&i<=77915)||(i>=77918&&i<=77919)||(i>=77926&&i<=77929))continue
   const metal=i>=77806&&i<=77815||i===77824||i===77825||i===77850||i===77851||
     i===77854||i===77855||i===77884||i===77885
   const type=i<77804?0:metal?2:1
   faces[type].push(idx[i*3],idx[i*3+1],idx[i*3+2])
 }
 for(const [i,triangles] of faces.entries()){
   const g=new T.BufferGeometry()
   g.setAttribute('position',geo.attributes.position)
   g.setIndex(triangles)
   draw(group,['三面の波型FRP','外壁とアトリウム','屋根と見切り'][i],g,material(light,i))
 }
 geo.setIndex(new T.BufferAttribute(idx.slice(0,960*3),1))
 source.geometry=refineSun(T,geo)
 source.material.uniforms.shellMode.value=2
 // 990aの吹抜け側の拡散光。既存の継目と粒状の陰影を通す。
 const seam='if(emitter>1.5){'
 source.material.fragmentShader=source.material.fragmentShader.replace(seam,seam+`
   vec3 shellN=normalize(P-vec3(-275.33687,8.27499,33.21515));
   // S13 専用。東西の渡り廊下の内法のみを切る。
   vec2 gate=P.xz-vec2(-275.33687,33.21515);
   if(P.y>4.25&&P.y<6.71&&abs(dot(gate,vec2(.07594,.997112)))<1.205)discard;
   vec3 shellView=normalize(cameraPosition-P);
   float lower=1.-smoothstep(-.66,.04,shellN.y);
   float edgeLight=1.-abs(dot(shellN,shellView));
   float shellOn=max(night,smoothstep(.04,.93,after));
   vec3 pearlReturn=mix(vec3(.481,.448,.638),vec3(.245,.228,.408),shellOn);
   // 990bと来場記の真下から見た継ぎ目。暗い線を弱め、発光の濃淡を球面に沿わせる。
   float mottled=texture2D(grain,shellN.xz*1.91+shellN.y*.38).r;
   float fine=texture2D(grain,shellN.zy*4.26+shellN.x*.37).g;
   // 832-1・2の昼の球は白い。桃色の灯りは、日が傾いてから入れる（15時は白、16時ごろから）。
   float blush=smoothstep(.72,.97,dusk)*(1.-night);
   result+=pearlReturn*lower*(.75+.25*edgeLight);
   vec3 lamp=mix(vec3(.714,.646,1.06),vec3(.408,.314,1.18),shellOn);
   result=mix(result,lamp*(.61+.53*mottled+.25*fine),lower*.72);
   result=mix(result,vec3(1.12,.424,.897)*(.73+.46*mottled),blush*.548);
   result+=vec3(.041,.083,.265)*shellOn*(.65+.35*shellN.y);
 `)
 source.name='蘭　太陽'
 group.add(source)
}

// 常設する近景データは81だけ。元データの構成が変わった場合は既存の表示に戻す。
export async function dutch(scene,light,low,ring){
 const group=new T.Group()
 group.name='蘭　オランダ館'
 let parts
 try{
   parts=await loadMeshes('b81',(g,t)=>light.material(0,t,undefined,false,true))
 }catch(error){
   console.warn('オランダ館の詳細を取得できないため通常の距離切り替えを使用します',error)
   return false
 }
 const shell=parts.find(m=>m.userData.group===81&&m.userData.label==='3-81-0')
 if(!shell||shell.geometry.index.count!==77942*3)return false
 classifyShell(shell,true)
 const {onShell}=shell.geometry.attributes
 if(shell.userData.shellFaces!==960||!shell.geometry.index.array.subarray(0,2880).every(i=>onShell.getX(i)===1))return false
 split(shell,group,light)
 for(const m of parts)if(m!==shell)group.add(m)
 const front=new T.Group()
 front.position.set(x0,0,z0);front.rotation.y=Math.atan2(s,c)
 const solid=pieces(),glass=pieces()
 const hideOld=letters(ring,solid)
 const distant=rooms(solid,glass)
 planting(solid)
 eastWall(solid);northWall(solid)
 const stop=[solid.ids.length,glass.ids.length]
 distant()
 const fixed=draw(front,'サッシ・文字・石・植栽',solid.finish(),material(light,'solid'))
 const glazing=draw(front,'ガラス',glass.finish(),material(light,'glass'))
 group.userData.sign=!!hideOld
 group.add(front)
 // 文字から舗装への反射光。建物側への光の漏れを制限する。
 if(hideOld)for(const [a,b] of [[2.96,6.48],[9.62,20.61]]){
   light.rig.line(world(a,.432,9.49),world(b,.432,9.49),[1.64,1.45,1.173],2.86,.524,0,[s,-.41,c])
 }
 light.rig.line(world(-3,.772,6.34),world(3,.772,6.34),[.703,.696,1.22],4.72,1.147)
 if(hideOld)hideOld()
 for(const m of low)if(m.userData.group===81)m.visible=false
 scene.add(group)
 // 建物の外皮は従来のまま常駐。館内の生成と解放は距離に余裕を持たせる。
 let visit=null,pending=null,target=null,attempted=false,setupFailed=false
 let retry=0,retryAt=0
 function range(inside){
   fixed.geometry.setDrawRange(0,inside?stop[0]:Infinity)
   glazing.geometry.setDrawRange(0,inside?stop[1]:Infinity)
 }
 function update(camera){
   const p=camera.position
   const d2=(p.x-x0)**2+(p.z-z0)**2+p.y*p.y
   // シンガポール館側へ抜けたら展示用の確保を止める。
   const rear=s*(p.x-x0)+c*(p.z-z0)
   target=d2<(visit?58*58:49*49)&&rear>(visit?-31:-27)?camera:null
   if(!target){
     attempted=false
     if(visit){visit.dispose();visit=null;range(false)}
     return
   }
   if(!visit&&!pending&&!attempted&&!setupFailed){
     // 一度の接近で一回だけ。通信断のまま往復する場合は間隔も空ける。
     if(retryAt&&(performance.now()<retryAt||globalThis.navigator?.onLine===false))return
     attempted=true
     // 版指定.mjs の単一ファイル化でも近景の本体を遅延読込にする。
     const url=new URL('./netherlands-visit.js',import.meta.url)
     url.search='?v=c0161ac2f8'
     // 失敗したモジュールのURLを避け、成功後の再入場では同じURLを使う。
     if(retry)url.searchParams.set('retry',retry)
     pending=import(url.href).then(m=>{
       retryAt=0
       if(!target)return
       visit=m.netherlandsVisit(front,light,{
         Vector3:T.Vector3,Color:T.Color,Mesh:T.Mesh,DoubleSide:T.DoubleSide,
         CanvasTexture:T.CanvasTexture,Float32BufferAttribute:T.Float32BufferAttribute,
         MeshBasicMaterial:T.MeshBasicMaterial,ShaderMaterial:T.ShaderMaterial,
         SphereGeometry:T.SphereGeometry,BufferGeometry:T.BufferGeometry
       },{windVertex,clothAir})
       range(true)
       visit.update(target)
     },error=>{
       retry++
       retryAt=performance.now()+Math.min(30000,1500*2**(retry-1))
       console.warn('オランダ館の展示を読み込めません',error)
     }).catch(error=>{
       setupFailed=true
       console.warn('オランダ館の展示を初期化できません',error)
       if(visit){visit.dispose();visit=null;range(false)}
     }).finally(()=>{pending=null})
   }
   visit?.update(camera)
 }
 return {update,get pending(){return pending},get interiorReady(){return !!visit},level(x,z,y){
   if(!visit||x< -301||x> -253||z<22||z>54)return
   const u=x-x0,v=z-z0
   return visit.level(c*u-s*v,s*u+c*v,y)
 }}
}
