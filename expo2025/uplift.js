import * as T from './lib/three.module.min.js'
import {wrap} from './light.js'
import {unpack} from './data.js'
import {floorPlan,waterY,angle,originX,originZ} from './basin-layout.js'

// 上梁の噴水、左右から打ち上げる上空の弧、落下する幕の月光は、各々の光路で描く。
export function moonUniforms(){
  return {lunar:wrap(new T.Vector4()),moonLight:wrap(0),dips:wrap(new Float32Array(26*4))}
}
// 正面とリング側で光路が逆になる。世界座標で求め、反射カメラにも同じ値を渡す。
const sideLight=`
float rearScatter(){
 vec3 dir=normalize(cameraPosition-vec3(${originX},12.,${originZ}));
 return smoothstep(-.24,.79,dot(dir,vec3(${-Math.sin(angle)},0.,${Math.cos(angle)})));
}
`
export const moonCode=sideLight+`
uniform vec4 lunar;
uniform float moonLight;
uniform vec4 dips[26];
vec3 lunarRadiance(vec2 p,vec3 scatter){
  vec2 q=p+vec2(.06,.10)-lunar.xy;
  float r=length(q/max(lunar.zw,vec2(.5)));
  float halo=exp(-abs(r-1.)*3.9);
  float cover=1.-smoothstep(.962,1.013,r);
  float depth=0.;
  if(r<1.02){
    for(int i=0;i<26;i++){
      vec2 offset=q-dips[i].xy;
      depth+=dips[i].w*exp(-dot(offset,offset)*dips[i].z);
    }
  }
  float lit=moonLight*(cover*(.91-.64*clamp(depth,0.,1.))+.106*halo);
  float pool=exp(-pow(abs(q.x+.09)*.52,2.))*smoothstep(0.,3.3,q.y);
  return (vec3(.866,.972,1.)*lit+(.43*scatter+vec3(.115)*moonLight)*pool)*mix(1.,.152,rearScatter());
}`
const waves=`
float rand3(vec3 v){
  v=fract(v*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float smoothAir(vec3 p){
  vec3 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  const vec3 J=vec3(1.,0.,0.);
  return mix(mix(mix(rand3(q),rand3(q+J),f.x),mix(rand3(q+J.yxy),rand3(q+J+J.yxy),f.x),f.y),
             mix(mix(rand3(q+J.yyx),rand3(q+J+J.yyx),f.x),mix(rand3(q+J.yyx+J.yxy),rand3(q+1.),f.x),f.y),f.z);
}
`
// 高さ方向72断面。前面と斜めから追った白い上昇部と、落ちる外層の偏心量。
const columnSource=`
uniform sampler2D pulse;
uniform float time;
vec4 profile(float y, float j){
  float p=clamp((y-.06)/31.94,0.,1.)*71.;
  float i=floor(p);
  vec2 x=vec2(i+.5,j+.5)/vec2(72.,2.);
  return mix(texture2D(pulse,x),texture2D(pulse,x+vec2(1./72.,0.)),fract(p));
}
`
const fountainVertex=columnSource+waves+sideLight+`
attribute vec3 phase;
uniform float pixelHeight,count;
varying vec3 power;
void main(){
  float radius=phase.x;
  float az=phase.y;
  float sub=phase.z;
  float peak=28.37+3.27*sub;
  float v=sqrt(19.62*peak);
  float age=fract(position.z+time*(4.905/v))*v/4.905;
  float y=age*(v-4.905*age);
  float run=age*9.81/v;
  float falling=smoothstep(.82,1.2,run);
  vec4 d=profile(y,0.),illum=profile(y,1.);
  float yy=y/31.94;
  float v0=fract(az*.159155+.037*age);
  float spread=.25+.267*age+.065*run*run;
  float u=age-time;
  float slip=smoothAir(vec3(v0*4.,radius*2.81,u*3.4))-.53;
  vec2 offset=position.xy*max(.065,d.y)*spread+vec2(slip*.31,slip*.19)*age;
  float x=d.x+offset.x*mix(.39,.93,falling);
  float z=mix(d.z,d.w,falling)+offset.y;
  vec3 p=vec3(x,y+17.9165,z);
  vec4 pos=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*pos;
  float h=pixelHeight*projectionMatrix[1][1]/max(1.,-pos.z);
  float diam=.11+.096*age+.164*falling;
  float size=clamp(diam*h,1.05,36.);
  gl_PointSize=size;
  float scatter=(.52+.71*sub)*(.78+.35*slip);
  float light=scatter*(1.-.78*falling)*smoothstep(0.,.24,y)*(1.-smoothstep(27.1,31.5,y));
  power=illum.rgb*light*(14200./count)*.261*min(1.,diam*h/size)*mix(1.,.31,rearScatter());
  if(illum.a<.001)gl_Position=vec4(4.,4.,1.,1.);
}`
const fountainFragment=`
varying vec3 power;
void main(){
  vec2 f=gl_PointCoord-.5;
  float r=dot(f,f);
  gl_FragColor=vec4(power*max(0.,exp(-r*21.)-.006),1.);
}`
// 断面ごとに光の吸収と外側への散乱を積分。視線と直交する平面で水の形を決めない。
const veilVertex=`
varying vec3 q;
void main(){
 q=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`
const veilFragment=columnSource+waves+`
uniform vec3 eye;
varying vec3 q;
void main(){
 vec3 dir=normalize(q-eye);
 vec3 low=vec3(-9.,17.9165,-12.),high=vec3(9.,49.9165,7.);
 vec3 inv=mix(vec3(-1.),vec3(1.),step(vec3(0.),dir))/max(abs(dir),vec3(.000001));
 vec3 entry=(low-eye)*inv,exitD=(high-eye)*inv;
 vec3 nearP=min(entry,exitD),farP=max(entry,exitD);
 float tStart=max(0.,max(max(nearP.x,nearP.y),nearP.z));
 float span=min(min(farP.x,farP.y),farP.z)-tStart;
 if(span<.0001)discard;
 float stepSize=span/float(STEPS);
 vec3 p=eye+dir*(tStart+stepSize*(.42+.16*rand3(vec3(gl_FragCoord.xy,1.))));
 float T0=1.;
 float rear=smoothstep(-.24,.79,normalize(eye-vec3(0.,13.,0.)).z);
 vec3 light=vec3(0.);
 for(int i=0;i<STEPS;i++){
   float y=p.y-17.9165;
   vec4 a=profile(y,0.),b=profile(y,1.);
   float age=sqrt(max(0.,2.*(29.4-y)/9.81));
   float radius=clamp(a.y*1.62,.34,2.4)+.024*y;
   vec2 delta=p.xz-vec2(a.x,a.w);
   float dist=dot(delta,delta)/(radius*radius);
   if(b.a>.002&&dist<7.){
     vec3 pos=vec3(delta*.82,(age-time)*2.13);
     vec2 rise=p.xz-vec2(a.x,a.z);
     float core=exp(-dot(rise,rise)/(.12+.009*y));
     float advect=(2.456-age-time);
     float flow=.21+.79*smoothAir(vec3(rise*3.,advect*7.8));
     float body=smoothAir(pos)*.73+smoothAir(pos*2.81)*.27;
     float fade=(1.-smoothstep(28.2,31.88,y))*smoothstep(0.,.18,y);
     float mist=((.157+1.56*body*body)*exp(-dist*.88)+1.26*core*flow)*fade;
     float part=1.-exp(-mist*stepSize*.154);
     light+=T0*part*b.rgb*((.456+.92*body)*(.4+.014*y)+core*flow*1.71)*mix(1.,.73,rear);
     T0*=1.-part;
   }
   p+=dir*stepSize;
 }
 gl_FragColor=vec4(light,1.-T0);
}`

function jet(group,clock,pulse,mobile,pixelHeight){
 const n=mobile?8300:18400
 const data=new Float32Array(n*3),phase=new Float32Array(n*3)
 for(let i=0;i<n;i++){
  const a=2.3999632297*i
  const v=(i*.7548776662)%1
  const radius=Math.sqrt(-2*Math.log(Math.max(.005,1.-v)))
  data.set([radius*Math.cos(a),radius*Math.sin(a),(i*.569840290998)%1],i*3)
  phase.set([radius,a%(2*Math.PI),(i*.43857902142)%1],i*3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(data,3))
 geo.setAttribute('phase',new T.BufferAttribute(phase,3))
 const eye=wrap(new T.Vector3())
 const uniforms={time:clock,pulse:wrap(pulse),count:wrap(n),pixelHeight,eye}
 const mist=new T.Mesh(new T.BoxGeometry(18,32,19).translate(0,33.9165,-2.5),
   new T.ShaderMaterial({uniforms,vertexShader:veilVertex,fragmentShader:veilFragment,
     defines:{STEPS:mobile?14:26},transparent:true,premultipliedAlpha:true,side:T.FrontSide,depthWrite:false}))
 const drops=new T.Points(geo,new T.ShaderMaterial({uniforms,vertexShader:fountainVertex,fragmentShader:fountainFragment,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 mist.onBeforeRender=(_r,_s,camera)=>{mist.worldToLocal(eye.value.setFromMatrixPosition(camera.matrixWorld))}
 mist.renderOrder=5
 drops.renderOrder=6
 drops.frustumCulled=false
 const light=new T.Group()
 light.name='上梁の白い噴流と外縁の水煙'
 group.add(light)
 light.add(mist,drops)
 return light
}

// u=±37.5 m 付近の二口から中央へ。曲線は放物運動、点灯波面は測光の時刻。
const crownVertex=waves+`
uniform float time;
attribute vec2 emitter;
varying vec3 p,phase;
varying vec2 spray;
void main(){
 float side=emitter.x,layer=emitter.y;
 float r=uv.x,lo=uv.y;
 float top=25.75+layer*.32;
 float speed=sqrt(19.62*top);
 float vx=37.5*9.81/speed;
 float age=r*1.215*speed/9.81;
 float x=37.5-vx*age;
 float vy=speed*(.685+.31*lo);
 float y=.102+age*(vy-4.905*age);
 float z=clamp(x/26.,-1.,1.);
 float z2=z*z;
 float curve=.965-.276*side*z-12.691*z2+7.72*z2*z2;
 float v=mix(-4.,curve,smoothstep(.01,.72,age));
 vec3 path=vec3(lo*4.51,layer*6.,2.*(time-age));
 y+=.21*age*(smoothAir(path)-.52);
 v+=age*(.62*layer+.27*(smoothAir(path*2.)-.42));
 p=vec3(side*x,y,v);
 phase=vec3(x,lo,age);
 spray=vec2(side,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const crownFragment=waves+sideLight+`
uniform sampler2D arc;
uniform float time,pump;
varying vec3 p,phase;
varying vec2 spray;
void main(){
 if(p.y<.03)discard;
 float x=phase.x,lo=clamp(phase.y,0.,1.),age=phase.z;
 float arrival=1134.2+(25.-x)*.116+(spray.x<0.?.14:0.);
 float t=time-age;
 float front=smoothstep(-.24,.18,time-arrival);
 float tail=1.-smoothstep(1146.08,1146.53,time);
 float visible=front*tail*(1.-smoothstep(3.1,8.06,-x));
 visible*=smoothstep(.0,.23,lo);
 if(visible<.001)discard;
 vec3 lane=vec3(lo*57.,spray.y*9.,t*6.5);
 float foam=.64*smoothAir(lane)+.36*smoothAir(lane*4.1);
 float speed=abs(19.8-9.81*age);
 float bead=.89+.31*rand3(vec3(floor(gl_FragCoord.xy),floor(age*12.)));
 float grain=bead*(.33+1.55*foam*foam+.48*foam);
 float rim=pow(max(.00001,lo),59.);
 vec3 tint=vec3(.729,.673,.699)*(.016+.065*lo*lo+.189*rim);
 float ratio=clamp(p.x/26.,-1.23,1.23);
 float xx=ratio*ratio;
 float h=22.664-.249*ratio-8.309*xx-2.227*xx*xx;
 float band=(p.y-h+.13*(foam-.5))/5.88;
 vec2 pos=vec2(.5+p.x/63.,.5+band);
 vec2 d=min(pos,1.-pos);
 vec2 uv=(clamp(pos,0.,1.)*vec2(144.,12.)+.5)/vec2(145.,13.);
 vec3 field=texture2D(arc,uv).rgb;
 float edge=smoothstep(0.,.08,d.x)*smoothstep(.0,.162,d.y);
 float center=1.-smoothstep(0.,4.75,abs(x));
 float split=smoothstep(-2.99,2.99,x);
 float rear=rearScatter();
 tint*=1.+1.11*rear;
 float fringe=max(max(field.r,field.g),field.b);
 vec3 spectral=max(vec3(0.),1.21*field-.21*fringe);
 spectral=mix(spectral,.079*spectral+.042*fringe,rear);
 vec3 illum=vec3(.97,.967,.992)*spectral*(1.008-.39*center)*edge;
 // 1138 秒に中央の水煙に集まる白い光。白飛びしていない周囲の緑と青から強さを求める。
 float glint=smoothstep(.37,.716,min(field.r,min(field.g,field.b)));
 vec2 q=vec2(p.x-.43,p.y-h+.31);
 float scatter=.76*exp(-dot(q,q)*2.63)+.197*exp(-dot(q,q)*.57);
 illum+=glint*scatter*vec3(1.,1.,.852)*1.434*(1.-rear);
 float drift=1.-smoothstep(0.,4.72,-x);
 vec3 light=(tint*(.5+.42*lo+.17*speed*.04)*drift+illum*split)*visible*grain*pump;
 gl_FragColor=vec4(light,1.);
}`
function crossing(group,clock,arc,mobile){
 const n=mobile?4:7
 const q=new T.PlaneGeometry(1,1,mobile?81:135,mobile?59:85)
 const g=new T.InstancedBufferGeometry()
 g.index=q.index
 g.setAttribute('uv',q.attributes.uv)
 g.setAttribute('position',q.attributes.position)
 const src=new Float32Array(4*n)
 for(let i=0;i<n;i++)src.set([1,2*i/(n-1)-1,-1,2*i/(n-1)-1],4*i)
 g.setAttribute('emitter',new T.InstancedBufferAttribute(src,2))
 g.instanceCount=2*n
 const material=new T.ShaderMaterial({
  uniforms:{time:clock,arc:wrap(arc),pump:wrap(1/n)},vertexShader:crownVertex,fragmentShader:crownFragment,
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true})
 const fan=new T.Mesh(g,material)
 fan.frustumCulled=false
 fan.name='夜の虹　交差する噴流'
 fan.renderOrder=6
 group.add(fan)
 return fan
}
export async function upper(group,opt,clock,height,mobile){
 const raw=await unpack('uplift')
 const probe=72,total=4+121+104+66*probe*8
 const layer=145*13
 if(raw.byteLength!==4*total+131*layer*3)throw Error('上空の噴流と照明の計測数')
 const m=new Float32Array(raw,0,total)
 const beam=new Uint8Array(raw,4*total)
 opt.lunar.value.fromArray(m,0)
 opt.dips.value.set(m.subarray(125,229))
 const vapor=new T.DataTexture(new Float32Array(probe*8),probe,2,T.RGBAFormat,T.FloatType)
 const arc=new T.DataTexture(new Uint8Array(layer*4),145,13,T.RGBAFormat)
 arc.minFilter=arc.magFilter=T.LinearFilter
 const local=new T.Group()
 const [x,z]=floorPlan(0,0)
 local.position.set(x,waterY,z)
 local.rotation.y=-angle
 const shaft=jet(local,clock,vapor,mobile,height)
 const fans=crossing(local,clock,arc,mobile)
 group.add(local)
 let last=-1
 function update(t){
   if(last===t)return
   last=t
   local.visible=t>=1125&&t<1147
   shaft.visible=t>=1125&&t<1138
   fans.visible=t>=1132.48&&t<1147
   if(!local.visible){opt.moonLight.value=0;return}
   const k=(t-1124)*5,j=Math.floor(k)
   opt.moonLight.value=m[4+j]+(m[5+j]-m[4+j])*(k-j)
   if(shaft.visible){
     const a=(t-1125)*5,b=Math.floor(a),f=a-b
     const data=vapor.image.data
     for(let i=0;i<probe;i++){
       const ofs=229+8*(b*probe+i)
       for(let c=0;c<8;c++){
         let y=ofs+c
         data[(c>>2)*4*probe+4*i+(c&3)]=m[y]+f*(m[y+probe*8]-m[y])
       }
     }
     vapor.needsUpdate=true
   }
   if(fans.visible){
     const a=Math.max(0,(t-1134)*10),b=Math.min(129,Math.floor(a)),f=a-b
     const data=arc.image.data
     for(let i=0,r=3*layer*b;i<layer;i++){
      for(let c=0;c<3;c++,r++)data[i*4+c]=beam[r]+f*(beam[r+layer*3]-beam[r])+.5
      data[i*4+3]=255
     }
     arc.needsUpdate=true
   }
 }
 return {update}
}
