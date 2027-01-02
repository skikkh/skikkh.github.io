import {readModel} from './resources.js'
import * as T from './lib/three.module.min.js'
import {osakaPools} from './osaka.js'
import {batch} from './scenery.js'
import {air,wrap} from './light.js'
import {baselines,worldOcean,seaColour} from './inlet.js'
import {waterLight,feed} from './cascades.js'
const tau=Math.PI*2
const V=(...v)=>new T.Vector3(...v)
const point=([x,z,a,b],u,v,h)=>V(x+a*u-b*v,h,z+b*u+a*v)
const vert=`
 varying vec3 P;
 varying vec2 Q;
 void main(){
   P=position;
   Q=uv;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`
const poolShader=air+waterLight+feed+seaColour+`
 uniform sampler2D reflection,wood;
 uniform mat4 mirrored;
 uniform float kind;
 varying vec3 P;
 varying vec2 Q;
 float wave(vec2 p){
   return sin(dot(p,vec2(3.41,11.45))-time*10.81)*.0026+
          sin(dot(p,vec2(-5.56,18.26))-time*13.42)*.00165+
          sin(dot(p,vec2(18.38,4.5))-time*13.31)*.00091+
          sin(dot(p,vec2(11.3,-33.1))-time*18.37)*.00054+
          turbulence(p*vec2(8.1,22.)+time*.82)*.0017;
 }
 void main(){
   vec2 p=P.xz;
   vec3 view=normalize(cameraPosition-P);
   float r=distance(cameraPosition,P);
   float power=max(night,smoothstep(.05,.91,after));
   float v=Q.y;
   vec2 q=Q;
   float amp=kind==0.?(.118+.321*exp(-abs(v)*2.65)):kind==1.?.391:kind==2.?.264:kind==4.?.182:.077;
   bool timberFloor=kind==1.&&q.x<-.5;
   if(timberFloor)amp=.209;
   float h=wave(p);
   vec2 gradient=(vec2(wave(p+vec2(.004,.0)),wave(p+vec2(.0,.004)))-h)*250.;
   gradient*=amp*(1.-.84*smoothstep(15.,65.,r));
   if(kind==0.){
     float lane=exp(-abs(v)*1.98);
     vec2 rad=p-vec2(19.184,51.502);
     float tap=waterSupply(time-travelFromRim(.0)-.23,atan(rad.y,rad.x));
     float rough=turbulence(p*vec2(22.1,28.13)+time*vec2(1.3,5.6));
     float breaking=turbulence(p*vec2(1.75,1.95)+vec2(2.76*time,1.03*time));
     float phase=54.6*v-25.3*time+2.838*breaking+.957*rough;
     vec2 normalWind=normalize(rad+vec2(.001));
     gradient+=lane*tap*((.023+.043*breaking)*sin(phase)*normalWind+.077*(rough-.5));
   }
   vec3 n=normalize(vec3(-gradient.x,1.,-gradient.y));
   float reflectance=fresnelWater(view,n);
   vec3 ray=reflect(-view,n);
   vec4 screen=mirrored*vec4(P+ray*5.,1.);
   vec2 uv=screen.xy/screen.w*.5+.5;
   vec3 capture=textureLod(reflection,clamp(uv,.002,.998),.15+max(.0,r-18.)*.026).rgb;
   vec3 c=mix(vec3(.064,.102,.125),vec3(.005,.009,.024),power);
   float pebbles=turbulence(p*17.);
   c+=pebbles*.048*(1.-power);
   vec2 seam=abs(fract(p*4.)-.5);
   // 西面の看板前。公式映像11.36秒。浅い水の下で半枚ずれる横目地。
   if(kind==0.&&p.x<.14&&p.x> -1.12&&p.y>56.51&&p.y<60.89){
     vec2 off=p-vec2(-.403,58.70);
     float a=dot(off,vec2(-.9997,-.024))/.071;
     float b=dot(off,vec2(-.024,.9997))/.166+.69+.5*mod(floor(a),2.);
     vec2 gap=abs(fract(vec2(b,a)+.5)-.5)*vec2(.166,.071);
     float edgeWidth=clamp(r*.00063,.0008,.009);
     float joint=1.-smoothstep(.0004,.0018+edgeWidth,min(gap.x,gap.y));
     c=c*vec3(.88,.97,1.02)+vec3(.15,.163,.184)*joint*min(1.,.0025/edgeWidth);
   }else c*=.88+.12*smoothstep(.001,.019,min(seam.x,seam.y));
   float edge=1.-smoothstep(.037,.17,v);
   if(kind==0.){
     // 西側の長方形の敷材は既存の11秒付近に合わせる。南側の水底は実写21の渡りと同じ向き。
     vec2 d=p-vec2(19.184,51.502);
     vec2 axis=vec2(dot(d,vec2(.972621,.232398)),dot(d,vec2(-.232398,.972621)));
     float a=atan(d.y,d.x);
     vec3 light=waterReading(a);
     // 網の下端で遅れて着水。縦の滴が途切れると、その時刻に応じて波紋も収まる。
     float streamed=waterSupply(time-travelFromRim(.0)-.11,a);
     float disturb=exp(-max(.0,v-.029)*8.1)*smoothstep(-.14,.015,v)*streamed;
     float blur=smoothstep(.015,.117,fwidth(v));
     float airBubbles=turbulence(axis*49.9-vec2(.8,6.1)*time);
     float froth=disturb*(.12+.88*airBubbles)*(1.-blur*.76);
     float lightWash=exp(-abs(v-.563)*3.16);
     vec2 uTile=axis/.16;
     // 屈折の分だけ目地を動かす。トンネル側では、水底や縁を通る折返しを他の水盤へ広げない。
     vec3 rayInto=refract(-view,n,.75019);
     uTile+=(.026*rayInto.xz+.331*gradient)*6.25;
     vec2 wid=clamp(fwidth(uTile)*.61,.003,.78);
     uTile.x+=.5*mod(floor(uTile.y),2.);
     vec2 grid=abs(fract(uTile+.5)-.5);
     vec2 mortar=(1.-smoothstep(vec2(.012)-wid,vec2(.012)+wid,grid))*min(vec2(1.),vec2(.019)/wid);
     float joint=max(mortar.x,mortar.y);
     float shade=rnd2(floor(uTile))-.5;
     vec3 slate=vec3(.241,.232,.214)+vec3(.034,.045,.058)*pebbles+shade*.057;
     slate+=vec3(.407,.399,.362)*joint;
     float blockShade=.428+.572*smoothstep(.05,.97,v);
     float south=smoothstep(7.65,12.39,axis.y);
     c=mix(c,slate*blockShade*(1.-.915*power),south);
     c+=light*power*(.042+.149*lightWash);
     c+=mix(vec3(.36,.427,.476),light*.596,power)*froth;
   }
   if(kind==1.){
     vec3 led=vec3(.84,.548,.334);
     float zone=exp(-3.*abs(v-.132));
     c+=power*led*(.135+.379*zone+.11*pulse(v*8.));
     c*=.86+.73*turbulence(p*3.7+h*14.);
   }
   if(kind==2.)c+=power*vec3(1.,.628,.345)*(.058+.094*edge);
   if(kind==3.)c*=.29;
   float f=mix(.29,.58,power)+.64*reflectance;
   if(kind==0.)f=clamp(mix(.081,.498,power)+.844*reflectance,.023,.973);
   if(timberFloor){
     // 共創前の浅い水。反射と屈折を別々に計算し、木目を水面の揺れとともに見せる。
     // 白縁と木目の実測範囲に円弧を合わせ、水中に見える繊維を長手と直交方向に割り付ける。
     vec2 loc=p-vec2(304.537257,-173.419919);
     vec2 d=vec2(dot(loc,vec2(.28497956,-.95853359))-7.475,
                 12.326-dot(loc,vec2(.95853359,.28497956)));
     vec3 refraction=refract(-view,n,.7502);
     d+=.036*vec2(dot(refraction.xz,vec2(.28497956,-.95853359)),
                   -dot(refraction.xz,vec2(.95853359,.28497956)));
     vec2 rings=vec2(atan(d.x,d.y)*9.91,length(d)-9.905);
     // 材の繰返しをずらし、斜めに見るほど細線だけを画素幅に応じてならす。
     float strip=floor(rings.y*9.3);
     float shift=fract(.295*strip+.137*strip*strip);
     vec2 boardUV=rings*vec2(.306,.637);
     vec3 board=texture2D(wood,boardUV).rgb;
     vec2 fibre=rings*vec2(.58,3.46);
     vec3 thread=textureGrad(wood,fibre+vec2(.36+shift,.23),dFdx(fibre),dFdy(fibre)).rgb;
     float seam=abs(fract(rings.y*9.3+.5)-.5);
     float fw=max(fwidth(rings.y)*9.3,.003);
     float joint=(1.-smoothstep(.002,.009+fw*.56,seam))*min(1.,.013/fw);
     vec3 wet=clamp((board*.581+thread*.419-vec3(.605,.466,.333))*2.04+vec3(.682,.512,.398),.045,.94);
     c=wet*(1.-.16*joint)*mix(vec3(.66,.60,.63),vec3(.164),power)+vec3(.105,.052,.026)*power;
     f=clamp(.019+.971*reflectance,.02,.977);
   }
   if(kind==4.){
     vec2 uo=Q-vec2(.842,-.67);
     float along=atan(uo.x,-uo.y)*21.;
     float offset=length(uo)-21.817;
     float lamp=abs(fract(along/2.061+.5)-.5)*2.061;
     float intensity=exp(-offset*offset*131.)*exp(-lamp*lamp*85.);
     vec3 cone=cobaltBeam(along);
     float drop=exp(-abs(offset)*2.)*exp(-lamp*lamp*2.48);
     c*=.51;
     c+=cone*power*(.212*drop+2.351*intensity);
     f=min(.966,mix(.28,.535,power)+.665*reflectance);
     f*=1.-.71*intensity;
   }
   c=sqrt(mix(c*c,capture*capture,min(.983,f)));
   c+=vec3(1.,.917,.73)*pow(sat(dot(ray,sun)),1300.)*1.58*(1.-power);
   gl_FragColor=vec4(haze(c,P),1.);
 }
`
// 屋外の水盤、黒いメッシュ膜の足元のミスト、庇から落ちる水。
// 「いのちの未来」南口で見える11本の噴流。足元の高さに幅があるので列間隔は概算。
// 公式6-0の噴霧停止時の左端と右端を使用。着水点が横に外れるところではノズルも置かない。
function outlets(scene,b,c){
 const row=[]
 let last=null,next=0,along=0
 for(let i=0;i<=c.length;i++){
   const [x,z]=c[i%c.length]
   if(i>15&&i<27||i>61&&i<99||i>124&&i<131||i>230&&i<311||
      z>14.25&&x> -3.25&&x<10.||x< -7&&x> -12.5&&z>12.1){
     last=null
     continue
   }
   const a=c[(i+c.length-1)%c.length],v=c[(i+1)%c.length]
   const n=V(b[2]*(v[1]-a[1])+b[3]*(v[0]-a[0]),0,b[3]*(v[1]-a[1])-b[2]*(v[0]-a[0])).normalize()
   const p=point(b,x,z,.063).addScaledVector(n,i>=111&&i<231?.452:i>=27&&i<=37||i<=15||i>=328?.771:.678)
   // 門脇を通る二本の踏み面と外壁の交点に合わせる。
   if(i===27)p.addScaledVector(V(.97262,0,.2324),.535)
   if(i===15)p.addScaledVector(V(.97262,0,.2324),.08)
   if(last){
     const span=p.distanceTo(last)
     for(;next<along+span-1e-5;next+=i>15&&i<=38?.336:.343){
       const q=last.clone().lerp(p,(next-along)/span)
       if(!lifeWater(scene,q.x,q.z,false))continue
       if(i===c.length&&row.length&&Math.hypot(q.x-row[0][0],q.z-row[0][2])<.234)continue
       row.push([q.x,q.y,q.z,n.x,n.z])
     }
     along+=span
   }else next=along+.018
   last=p
 }
 return row
}
// 霧はノズル直上の圧のある噴流と、速度を失って吹き流される二層に分ける。
// 各噴霧の外接形で視線を切り、立体内の通過長と乱れから減衰を求める。
function spray(scene,group,light,b,curve,curb){
 const row=outlets(scene,b,curve)
 shores.get(scene).outlets=row
 for(const [x,y,z,nx,nz] of row)curb(x,y-.006,z,.027,.042,.027,0x94939a,Math.atan2(nx,nz))
 const geo=new T.InstancedBufferGeometry()
 const cube=new T.BoxGeometry(2,2,2),positions=[],layers=[],idx=[]
 for(let i=0;i<4;i++){
   const start=positions.length/3
   for(const j of cube.index.array)idx.push(start+j)
   positions.push(...cube.attributes.position.array)
   for(let j=0;j<cube.attributes.position.count;j++)layers.push(i)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('cloud',new T.Float32BufferAttribute(layers,1))
 geo.setIndex(idx)
 geo.instanceCount=row.length
 geo.setAttribute('base',new T.InstancedBufferAttribute(new Float32Array(row.flatMap(r=>r.slice(0,3))),3))
 geo.setAttribute('jet',new T.InstancedBufferAttribute(new Float32Array(row.flatMap(([x,,z,n,m],i)=>[n,m,Math.atan2(z-51.502,x-19.184),i%127])),4))
 geo.boundingSphere=new T.Sphere(V(20.8,1.4,51.8),32.2)
 const mist=new T.Mesh(geo,new T.ShaderMaterial({
  depthWrite:false,transparent:true,uniforms:light.uniforms,
  vertexShader:`
   attribute vec3 base;
   attribute vec4 jet;
   attribute float cloud;
   uniform float time;
   varying vec3 shell,centre,radii;
   varying vec4 stream;
   varying vec2 slip;
   void main(){
     float a=jet.z,id=jet.w;
     float puff=step(.5,cloud),loose=step(1.5,cloud);
     // 先に勢いのある噴流が立ち、縁でまとまる霧と風で離れる霧へ移る。
     // 同じ風を受ける範囲を数メートルに。噴き出しごとに散り方を変える。
     vec2 side=vec2(-jet.y,jet.x);
     float seed=fract(2.371*id+.37);
     float grain=fract(id*.618034);
     float gustTime=time-.134*base.x+.053*base.z;
     float variation=sin(3.93*time+id*2.17)+.58*cos(7.73*time+id*.83);
     float gale=.57*sin(.638*gustTime+.87*sin(.426*gustTime))+.262*cos(1.349*gustTime);
     float gust=.41+.49*gale+.08*sin(2.141*time+1.72*a);
     float drift=clamp(.394+.364*sin(.483*gustTime+.19*base.x)+gale*.34,.0,1.);
     float lift=1.-drift;
     float waver=step(2.5,cloud);
     float dur=mix(1.46+.481*grain,3.14+.744*grain-1.01*waver,loose);
     float age=fract(time/dur+.162*seed+grain+.44*loose+.432*waver);
     float dt=age*dur;
     float open=smoothstep(.0,.261,age)*(1.-smoothstep(.526,1.,age));
     float openBasin=smoothstep(1.,4.,base.z-57.);
     float pocket=clamp(.531+gale*.752+.222*sin(.573*gustTime-2.2*a)+.156*variation,.0,1.);
     float rising=(.87+.052*variation+.127*seed)*(1.-.423*drift)*(.827+.261*openBasin);
     float alt=mix(.559*rising,.164+.363*lift*age+.156*seed+
       loose*(.19+(.182+.347*lift)*dt*(.74+.67*seed))+.046*variation+
       openBasin*(.161+.266*age+.222*waver)-.151*waver,puff);
     alt*=mix(1.,mix(.70,.993,openBasin)+(.348-.337*openBasin)*pocket,puff);
     float s=mod(time+.647*sin(a*4.)-.13-.093*grain-puff*dt,36.);
     float run=smoothstep(.0,1.16,s)*(1.-smoothstep(16.9,19.55,s));
     float head=.806+.146*sin(1.91*a+gustTime*.962)+.09*cos(.627*id+.862*time);
     float strength=run*head*mix(.89+.061*variation,open*(.84+.31*seed)*mix(1.153,.501,openBasin)*(.78+.348*pocket),puff);
     vec2 outward=jet.xy*(.148+.071*variation+.173*drift);
     vec2 airFlow=vec2(-.22-.334*gust,.109+.416*gale)+side*(.11+.054*sin(.46*gustTime));
     slip=(outward+.382*airFlow+.034*side*variation)*(1.-puff);
     float spread=.357+.268*age+.024*variation+.056*seed;
     float cap=spread*(1.+loose*(.872+.57*drift));
     float high=spread*(.713+.152*lift+(.292+.288*lift)*loose+.166*openBasin);
     radii=mix(vec3(.131,alt,.131),vec3(cap,high,cap),puff);
     centre=base+vec3(.0,alt,.0);
     centre.xz+=mix(slip*alt,
        (airFlow*(.634+.681*loose)+outward*(.72+.95*waver))*dt+side*.104*(seed-.5),puff);
     shell=position*radii;
     shell.xz+=slip*shell.y;
     stream=vec4(a,id,cloud,strength);
     gl_Position=projectionMatrix*viewMatrix*vec4(centre+shell,1.);
     if(strength<.005)gl_Position=vec4(0.,0.,2.,1.);
   }`,
  fragmentShader:air+waterLight+`
   varying vec3 shell,centre,radii;
   varying vec4 stream;
   varying vec2 slip;
   void main(){
     vec3 direction=normalize(centre+shell-cameraPosition);
     vec3 V=direction;
     vec3 p=shell;
     p.xz-=slip*p.y;
     V.xz-=slip*V.y;
     p/=radii;V/=radii;
     float l2=dot(V,V);
     float d=-dot(p,V)/l2;
     vec3 q=p+d*V;
     float r2=dot(q,q);
     if(r2>=1.)discard;
     vec3 source=centre+shell+d*direction;
     if(source.y<.039)discard;
     float nightMix=max(night,after);
     float seed=stream.y;
     float density=.0;
     float white=.0;
     if(stream.z<.5){
       // 下端の白い芯と上昇方向の渦。射線に対する見かけの太さに幅を持たせる。
       float h=sat(q.y*.5+.5);
       float n=turbulence(vec2(1.56*seed+source.x*6.,h*7.82-time*5.2));
       float r=length(q.xz+vec2(n-.5,sin(12.*n+seed))*.169*h);
       float width=.104+(.741+.15*n)*h;
       float bend=1.-smoothstep(.49,1.,h);
       float v=turbulence(vec2(17.*r+seed,h*47.-time*31.));
       float thin=exp(-3.3*r*r/(width*width));
       density=(.18+.334*n+.266*v)*thin*bend*(1.-smoothstep(.86,1.,r2));
       density+=.134*exp(-2.47*r2)*v;
       white=.81+.11*v;
     }else{
       float loose=step(1.5,stream.z);
       // 三方向の渦。風下へ移るほど粒が散り、霧の密な所だけ背景が乳白色に霞む。
       // 流れを揃えた三段階の渦で、粒子ごとの境界を残さない。
       float gustTime=time-.134*source.x+.053*source.z;
       vec3 airPos=source-vec3(-.275,.285,.095)*time;
       float rolling=turbulence(airPos.xy*2.8+vec2(airPos.z*.95,airPos.z*1.05)+.213*gustTime);
       float mixing=turbulence(airPos.yz*5.12+vec2(2.44,-1.68)*airPos.x+vec2(rolling*1.57,.263*gustTime));
       float eddy=turbulence(airPos.xy*9.87-airPos.zy*6.66+mixing*1.65);
       float dots=turbulence(airPos.yz*20.1+airPos.x*32.7+eddy*2.9);
       float fog=smoothstep(.173,.759,.355*rolling+.264*mixing+.216*eddy+.165*dots);
       float variation=.948+.216*cos(.733*seed+.484*time)+.114*sin(time*2.4+.51*seed);
       float chord=sqrt(max(1.-r2,0.)/l2);
       float thickness0=mix(1.47,.538,loose)*(.866+.18*cos(3.4*stream.x+.673*time));
       density=(.136+1.778*fog)*exp(-2.31*r2)*chord*thickness0*variation;
       density*=smoothstep(.041,.186,source.y);
       white=.773+.126*fog+.092*eddy;
     }
     vec3 led=waterReading(stream.x);
     float blue=smoothstep(.16,.63,led.b-led.r+.183);
     vec3 t=mix(vec3(1.,.766,.626),vec3(.496,.657,1.),blue);
     vec3 lightNight=(led*.398+t*(.618+.22*led.g))*exp(-.397*source.y)+vec3(.078,.094,.149);
     vec3 lightDay=mix(vec3(.747,.766,.801),vec3(.954,.98,1.),sat(dot(-direction,sun)*.45+.55));
     float amber=smoothstep(.01,.36,sun.y)*(1.-smoothstep(.36,.73,sun.y));
     lightDay*=mix(vec3(1.),vec3(1.083,.962,.783),amber);
     float opacity=1.-exp(-stream.w*density*1.17);
     gl_FragColor=vec4(haze(mix(lightDay,lightNight,nightMix)*white,source),opacity);
   }`
 }))
 mist.name='いのちの未来　水盤からの上昇と横風'
 mist.renderOrder=2
 group.add(mist)
 return mist
}

// いのちの未来の水際。描画用の三角形を2m区画に振り分け、入口と渡りの空きも共有する。
const shores=new WeakMap()
export const lifeSources=scene=>shores.get(scene)?.outlets
const square=(i,j)=>i+64*j
const bank=.06
function indexShore(scene,geo){
 const cells=new Map(),p=geo.attributes.position.array,t=geo.index.array
 for(let k=0;k<t.length;k+=3){
   const a=3*t[k],b=3*t[k+1],c=3*t[k+2]
   const x0=Math.floor((Math.min(p[a],p[b],p[c])-bank)/2),x1=Math.floor((Math.max(p[a],p[b],p[c])+bank)/2)
   const z0=Math.floor((Math.min(p[a+2],p[b+2],p[c+2])-bank)/2),z1=Math.floor((Math.max(p[a+2],p[b+2],p[c+2])+bank)/2)
   for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
     const key=square(i,j)
     if(!cells.has(key))cells.set(key,[])
     cells.get(key).push(k)
   }
 }
 shores.set(scene,{cells,p,t})
}
function nearWaterEdge(x,z,u,v){
 const s=Math.min(1,Math.max(0,(x*u+z*v)/(u*u+v*v||1)))
 return (x-u*s)**2+(z-v*s)**2<=bank*bank
}
export function lifeWater(scene,x,z,margin=true){
 if(x< -2||x>47||z<32||z>78)return false
 const shore=shores.get(scene)
 if(!shore)return false
 const {cells,p,t}=shore,list=cells.get(square(Math.floor(x/2),Math.floor(z/2)))
 if(!list)return false
 for(const k of list){
   const a=3*t[k],b=3*t[k+1],c=3*t[k+2]
   const ax=p[a]-x,az=p[a+2]-z,bx=p[b]-x,bz=p[b+2]-z,cx=p[c]-x,cz=p[c+2]-z
   const u=ax*bz-az*bx,v=bx*cz-bz*cx,w=cx*az-cz*ax
   if((u>=0&&v>=0&&w>=0)||(u<=0&&v<=0&&w<=0))return true
   if(!margin)continue
   if(nearWaterEdge(-ax,-az,bx-ax,bz-az)||nearWaterEdge(-bx,-bz,cx-bx,cz-bz)||nearWaterEdge(-cx,-cz,ax-cx,az-cz))return true
 }
 return false
}
export async function basins(scene,light,shared){
 const plans=await readModel('model/basins.json')
 const layer=new T.Group(),water=new T.Group()
 scene.add(layer,water)
 const rimFinish=light.material(5,null,[.88,.92,.98])
 const curb=batch(layer,rimFinish)
 let rebornEdge,mist
 const stands=batch(layer,light.material(5,null,[.82,.87,.99]),new T.SphereGeometry(.5,20,15))
 const led=[],zones=[]
 function apron(kind,paths,{pos=[],idx=[],uv=[]}={}){
   for(const {inner,outer,along,signEnd} of paths){
     let previous=pos.length/3
     for(let i=0;i<inner.length;i++){
       const a=inner[i],b=outer[i]
       let j=pos.length/3
       pos.push(...a.toArray(),...b.toArray());uv.push(along[i],kind===0?-.86:0,along[i],kind===0?a.distanceTo(b)-.86:1)
       if(j!==previous){
         idx.push(j-2,j,j-1,j,j+1,j-1)
         if(!(i<=signEnd&&i>signEnd-8))curb.bar(outer[i-1],b,.071,0x444848,.12)
       }
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
   const mesh=new T.Mesh(geo,new T.ShaderMaterial({
     side:T.DoubleSide,vertexShader:vert,fragmentShader:poolShader,uniforms:{...shared,...light.uniforms,kind:wrap(kind)}
   }))
   water.add(mesh)
   if(kind===0)indexShore(scene,geo)
   geo.computeBoundingSphere()
   zones.push({mesh,bounds:geo.boundingSphere})
 }
 function edge(){return {inner:[],outer:[],along:[]}}
 {
   const pos=[],uv=[],idx=[]
   // 名称サインと橋脚も反射カメラに入れる。歩道・橋・前室は水面の外。
   for(const ring of baselines){
     const base=pos.length/3
     for(const [u,v]of ring){
       pos.push(...worldOcean(u,.036,v).toArray());uv.push(u,v)
     }
     for(const tri of T.ShapeUtils.triangulateShape(ring.map(a=>new T.Vector2(...a)),[]))idx.push(...tri.map(i=>base+i))
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
   const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:poolShader,uniforms:{...shared,...light.uniforms,kind:wrap(4)}}))
   m.name='海の蘇生　水盤と水中灯'
   water.add(m);g.computeBoundingSphere()
   zones.push({mesh:m,bounds:g.boundingSphere})
 }
 {
   let {b,c}=plans.X02
   // 229-0・1・4。西の踏み面で両側の水面を切る。元の膜輪郭と灯具割は保持。
   const westSouth=[[-1.008262,58.43,4.49357,58.1381],[-1.003656,57.83,4.50238,57.3956],[-0.998896,57.21,4.51119,56.6531],[-0.994,56.57228,4.52,55.9106]]
   const westNorth=[[-0.815,44.415735],[-0.816,43.61],[-0.755,42.8],[-0.617,41.94],[-0.438,41.2],[-0.222,40.32],[0.134,39.403],[1.2,39.373],[2.45,39.319],[3.581,39.024],[4.92,38.885],[6.426,38.556]]
   const westEnd=(a,b)=>{
     const dx=b.x-a.x,dz=b.z-a.z
     curb((a.x+b.x)*.5,.018,(a.z+b.z)*.5,Math.hypot(dx,dz),.044,.024,0x36393e,-Math.atan2(dz,dx))
   }
   let paths=[],path=null,length=0,next=0,last=null,phase=0
   for(let i=0;i<=c.length;i++){
     let [x,z]=c[i%c.length]
     let radius=Math.hypot(x,z),theta=Math.atan2(z,x)
     if(theta<-.01&&phase>0.)theta+=tau
     if(i===c.length)theta=tau
     phase=theta
     let entrance=z>14.25&&x> -3.25&&x<10.
     let side=x< -7.&&x> -12.5&&z>12.1
     if(entrance||side){path=null;continue}
     // 228-2。南面の小開口へ届く通路。水中灯の距離だけは元の輪郭で積算する。
     // 竣工図一階の北西出口。上屋の幅内に水面・水中照明・ミストを通さない。
     const bridge=i>15&&i<27||i>124&&i<131||i>230&&i<311
     if(bridge)path=null
     else if(!path){path=edge();paths.push(path)}
     const a=c[(i+c.length-1)%c.length],v=c[(i+1)%c.length]
     let dx=v[1]-a[1],dz=a[0]-v[0],d=Math.hypot(dx,dz)
     dx/=d;dz/=d
     const oldReach=Math.min(4.48,Math.max(1.71,(22.65-Math.abs(x))/Math.max(.1,Math.abs(dx))),(22.93-Math.abs(z))/Math.max(.1,Math.abs(dz)))
     let boundary=point(b,x+dx*oldReach,z+dz*oldReach,.038)
     // 北の細い帯の外に従来の補助石が出ないよう、表示の幅と灯具の積算用外周を分ける。
     const reach=i>110&&i<=230?.93:oldReach
     if(bridge){
       if(last)length+=last.distanceTo(boundary)
       if(length>=next)next=length+1.403
       // 25番の補助石も通路では生成しない。西の石は建物の既存メッシュに含まれる。
       last=boundary
       continue
     }
     const south=westSouth[i-58],north=westNorth[i-99]
     const seat=i===15?V(14.09864,.038,66.07558):i===27?V(11.18775,.038,65.38321):south?V(south[2],.038,south[3]):i===99?V(4.9,.038,45.7359):point(b,x-dx*.86,z-dz*.86,.038)
     path.inner.push(seat)
     // X02西南部。06OC95981Dと228-1・2の直線3辺。元の外周距離で灯具を割り付ける。
     if(i>53&&i<=57){
       // 公式映像11.36秒の直線。看板前8区間を一続きの薄い縁にする。
       const p=[[-1.023047,60.355714],[-1.016093,59.45],[-1.013542,59.117699],[-1.010991,58.785398]][i-54]
       path.outer.push(V(p[0],.038,p[1]))
     }else if(i>27&&i<=53){
       const [j,k,X,Z,u,v]=i<=30?[27,30,8.792907,70.300059,7.75,70.43]:
         i<=42?[30,42,7.75,70.43,2.052,69.088]:i<=48?[42,48,2.052,69.088,-1.03,65.79]:
         [48,55,-1.03,65.79,-1.03,59.45]
       const t=(i-j)/(k-j)
       path.outer.push(V(X+(u-X)*t,.038,Z+(v-Z)*t))
     }else if(i===15||i===27){
       const rim=i===15?V(12.1807,.038,71.10694):boundary
       westEnd(rim,seat)
       path.outer.push(rim)
     }else if(south||north){
       const p=south||north,rim=V(p[0],.038,p[1])
       if(i===61||i===99||i===110)westEnd(rim,seat)
       if(i===61){
         path.signEnd=path.outer.length
         westEnd(path.outer[path.signEnd-8],rim)
       }
       path.outer.push(rim)
     }else if(i>110&&i<=230){
       // 06OC95980D/E。北の灰色の通路が膜際まで続き、東面の通路は水盤が途切れる。
       let rim
       if(i<116){
         rim=V(6.426,.038,38.556).lerp(V(7.520452,.038,38.831287),(i-110)/6)
       }else{
         const band=i<170?.744+.004*(i-116)/54:i<191?.748+.184*(i-170)/21:
           i<209?.932-.123*(i-191)/18:.809-.085*(i-209)/21
         rim=point(b,x+dx*band,z+dz*band,.038)
       }
       if(i===230||i===124||i===131)westEnd(rim,seat)
       path.outer.push(rim)
     }else if(i>=311||i<15){
       // 7-0/1/2・8-1。南の石と点群から復元した角で折り返す。0番と末尾の重複点は共通。
       let rim
       if(i>=311&&i<=324){
         const a=V(36.325061,.038,68.446579),b1=V(36.168584,.038,69.162840)
         const c1=V(35.602560,.038,71.155775),d1=V(33.654670,.038,76.773749)
         rim=i<313?a.lerp(b1,(i-311)/2):i<318?b1.lerp(c1,(i-313)/5):c1.lerp(d1,(i-318)/6)
         if(i===311)westEnd(rim,seat)
       }else{
         const east=((boundary.x-45)+.24*(boundary.z-80.25))/1.02839681
         const u=i>=325&&i<330?-11.843318+(-16.0614353+11.843318)*(i-324)/6:east
         const v=-.72250654+.00084965*u
         rim=V(45+(u-.24*v)/1.02839681,.038,80.25+(v+.24*u)/1.02839681)
       }
       path.outer.push(rim)
     }else path.outer.push(boundary)
     path.along.push(theta)
     if(last)length+=last.distanceTo(boundary)
     if(length>=next){
      const p=point(b,x+dx*.57,z+dz*.57,.083)
       if((i<311||i>=316)&&i!==124&&i!==131){
         led.push([p,Math.atan2(p.z-51.502,p.x-19.184),0])
         curb(p.x,.052,p.z,.184,.074,.135,0x242729,theta)
       }
      next=length+1.403
     }
     // 南東部は点群を照合した四つの石とする。7-0〜2に余分な規則配列を置かない。
     if(i%25===0&&i!==0&&i!==325&&i!==350&&reach>2.12){
       let p=point(b,x+dx*(reach-.58),z+dz*(reach-.58),.092)
       stands(p.x,p.y,p.z,.846,.67,.652,0x161f29,i*.253,.35*Math.cos(i))
     }
     last=boundary
   }
   apron(0,paths)
   mist=spray(scene,layer,light,b,c,curb)
 }
 {
   // E02 の入口側の水盤。水中灯・反射・水面の揺らぎを既存処理に渡す。
   const {border,...shape}=osakaPools(curb,led,layer,rimFinish)
   rebornEdge=border
   apron(1,[],shape)
 }
 {
   const {b}=plans.P34
   let outlines=[-1,1].map(s=>{
     let path=edge()
     for(let i=0;i<=70;i++){
       const u=-17.12+.489*i
       path.inner.push(point(b,u,4.23*s,.037))
       path.outer.push(point(b,u,s*(10.77-.146*(u+17.12)),.037))
       path.along.push(u)
     }
     return path
   })
   apron(2,outlines)
 }
 {
   const {b}=plans.E10,path=edge()
   for(let i=0;i<=160;i++){
     const a=tau*i/160
     path.inner.push(point(b,-3.2,-.74,.036))
     path.outer.push(point(b,-3.2+12.19*Math.cos(a),-.74+12.19*Math.sin(a),.036))
     path.along.push(a)
   }
   apron(3,[path])
 }
 const lights=new T.BufferGeometry()
 lights.setAttribute('position',new T.Float32BufferAttribute(led.flatMap(o=>o[0].toArray()),3))
 lights.setAttribute('source',new T.Float32BufferAttribute(led.flatMap(o=>o.slice(1)),2))
 const glow=new T.Points(lights,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:light.uniforms,
  vertexShader:air+waterLight+`
   attribute vec2 source;
   varying vec3 c;
   void main(){
     float power=max(night,smoothstep(.0,.81,after));
     c=power*(source.y>.5?vec3(.84,.548,.334):waterReading(source.x));
     gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
     gl_PointSize=clamp(204.*projectionMatrix[1][1]/max(.01,gl_Position.w),1.,51.);
   }`,
  fragmentShader:`varying vec3 c;void main(){
    float r=distance(gl_PointCoord,vec2(.5));
    gl_FragColor=vec4(c*(exp(-r*7.5)+1.4*exp(-r*r*151.)),1.-smoothstep(.15,.5,r));
  }`}))
 glow.renderOrder=1
 layer.add(glow)
 curb.add();stands.add()
 water.visible=false;layer.visible=false
 return {water,layer,update(p,frustum){
   let on=false
   for(const {mesh,bounds} of zones){
    mesh.visible=bounds.distanceToPoint(p)<136&&frustum.intersectsSphere(bounds)
    on||=mesh.visible
   }
   rebornEdge.visible=on&&rebornEdge.boundingSphere.distanceToPoint(p)<124
   mist.visible=on&&mist.geometry.boundingSphere.distanceToPoint(p)<114
   layer.visible=on
   return on
 }}
}
