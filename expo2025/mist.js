import {waterPath} from './jet-path.js'
import * as T from './lib/three.module.min.js'
import {curtainBands,curtainLight,rimFragment} from './gate-return.js'
import {gateProjection,gateCurtain} from './gate-projection.js'
import {optics,spectrum} from './rainbow.js'
import {moonCode,moonUniforms} from './uplift.js'
import {wrap} from './light.js'
import {floorPlan,waterY,sideScreens,angle} from './basin-layout.js'

// 扇とカーテンの光は粒子が空間内の照射域を横切るときにだけ受ける。
// 区域ごとの照度と、噴流の運動・散乱粒子の密度は独立している。
const photometry=spectrum+moonCode+`
uniform sampler2D beamStart,beamEnd;
uniform float fraction,time,traceWeight;
uniform vec4 grid;
uniform vec2 extent;
uniform float curtain;
uniform vec4 tones[8];
#ifdef GATE_PROJECTION
${gateCurtain}
${curtainLight}
#endif
// 水滴が通る実寸位置に色を投射する。画面に貼るテクスチャを持たず、色と分散だけを参照。
vec3 incident(vec2 uv){
  vec3 E=vec3(0.);
  for(int j=0;j<4;j++){
    vec4 spot=tones[2*j];
    vec2 p=(uv-spot.xy)/max(vec2(.012),spot.zw);
    vec4 tone=tones[2*j+1];
    // 実写上で測った色域の傾き。幕のローカル座標に固定し視点と一緒に回転させない。
    float rho=tone.w;
    p.y=(p.y-rho*p.x)*inversesqrt(max(.14,1.-rho*rho));
    E+=tone.rgb*exp(-.5*dot(p,p));
  }
  return E;
}
vec3 received(vec2 xy){
  if(time>=1344.&&curtain>.5)return curtainRays(xy);
  if(time>=1344.&&curtain<.5)return vec3(0.);
  vec2 uv=xy/extent+vec2(.5,0.);
  if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return vec3(0.);
  vec2 loc=(grid.xy+clamp(uv*grid.zw,vec2(.501),grid.zw-.501))/vec2(132.,76.);
  vec3 a=texture2D(beamStart,loc).rgb;
  vec3 b=texture2D(beamEnd,loc).rgb;
  vec3 field=mix(a,b,fraction);
  float feather=smoothstep(.0,.043,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  if(curtain>.5&&time>1128.91&&time<1145.8){
    float visible=smoothstep(1128.91,1129.65,time)*(1.-smoothstep(1145.02,1145.8,time));
    return mix(field*feather,lunarRadiance(xy,field),visible);
  }
  if(extent.y>31.&&time>=1124.8&&time<=1146.94){
    float side=abs(xy.x)-xy.y*.32;
    float pulse=smoothstep(1124.8,1125.21,time)*(1.-smoothstep(1146.04,1146.94,time));
    field*=1.-pulse*(1.-smoothstep(8.,10.,side));
  }
  if(extent.y>22.&&extent.y<24.&&time>=1132.03&&time<=1146.94)
    field*=1.-smoothstep(1132.03,1132.72,time)*(1.-smoothstep(1146.04,1146.94,time));
  if(extent.y>31.&&time>1134.&&time<1221.2){
    float pulse=smoothstep(1134.,1135.21,time)*(1.-smoothstep(1219.91,1221.2,time));
    field*=1.-.91*pulse*(1.-smoothstep(17.,20.8,abs(xy.x)-xy.y*.34));
  }
  if(extent.y<31.&&time<1212.){
    vec3 beam=incident(uv);
    float strength=max(max(beam.r,beam.g),beam.b);
    // 前列の水柱と重なる下側も、同じ時刻に幕に戻った色があれば受ける。
    float arc=smoothstep(445.6,446.4,time)*(1.-smoothstep(513.65,514.1,time));
    vec3 spot=beam*mix(mix(2.13,1.46,curtain),mix(1.22,1.36,curtain),arc);
    // 白飛びで水滴の暖色と青が溶け合わないよう、重なった色を同じ割合で減衰する。
    spot/=1.+arc*max(0.,strength-.55)*.73;
    field=max(field*(1.-(.58+.21*arc)*smoothstep(.015,.24,strength)),spot);
  }
  #ifdef GATE_PROJECTION
  if(gateMix>0.)field=mix(field,gateDrops(xy),gateWeight(xy.y));
  #endif
  // 梁裏からの漏光は噴流と別に測光している。落下が始まる前の明るい縁を二重に描かない。
  if(curtain>.5){
    float lower=smoothstep(.14,1.25,extent.y-xy.y);
    field*=mix(lower,1.,max(moonLight,smoothstep(.28,.69,max(field.r,max(field.g,field.b)))));
  }
  field*=1.-traceWeight;
  return field*feather;
}
float hash(vec2 p){
  vec3 r=fract(p.xyx*.1031);r+=dot(r,r.yzx+31.32);return fract((r.x+r.y)*r.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
`
// 扇の厚みより細くなる方向で、測光面から立体の飛沫に受光を渡す。
// fanDepth の微分から求めた局所法線は、反対側から見ても同じ投影幅になる。
const fanCoverage=`
float fanArea(vec3 v,float x,float h){
  float slope=13.6*x/(extent.x*extent.x);
  vec3 axis=normalMatrix[2]-slope*normalMatrix[0];
  float facing=abs(dot(normalize(v),normalize(axis)));
  return smoothstep(0.,.23+.42*clamp(h,0.,1.),facing*extent.x/58.);
}
`
const veilVertex=photometry+waterPath+fanCoverage+`
varying vec3 loc;
#ifdef GATE_PROJECTION
varying vec3 gatePoint;
#endif
varying float a;
varying float sheetArea;
void main(){
  float h=uv.y;
  float side=uv.x*2.-1.;
  float age=curtain>.5?fallTime((1.-h)*sill):risingTime(h*extent.y,extent.y);
  vec2 p=(uv-vec2(.5,0.))*extent;
  float wave=sin(p.x*.58+age*4.8-time*2.63);
  float jitter=wave+noise(p*.55-time*.94);
  if(curtain>.5){
    float drift=(.12*side*side+.047*jitter)*age/fallTime(sill);
    loc=curtainPoint(side,h*sill,drift);
  }else{
    float spread=(.23+.42*h)*jitter*age/fallTime(extent.y);
    loc=vec3(p.x,p.y+fanBase(extent.y),fanDepth(p.x,extent.x)+spread);
  }
  a=age;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(loc,1.);
  #ifdef GATE_PROJECTION
  gatePoint=loc;
  #endif
  // 門上の扇を真横から見るとき、奥行き方向で重なる面の寄与を抑える。
  // 1セルの投影幅が既存の飛沫の広がりより小さいときだけ、立体の水粒へ移る。
  sheetArea=1.;
  if(extent.y>31.){
    sheetArea=fanArea((modelViewMatrix*vec4(loc,1.)).xyz,loc.x,h);
  }
  // 投影の採光位置は既存の計測格子を保つ。
  loc.xy=p;
}`
const veilFragment=photometry+`
varying float sheetArea;
varying vec3 loc;
#ifdef GATE_PROJECTION
varying vec3 gatePoint;
#endif
varying float a;
void main(){
  vec2 p=loc.xy;
  float r=length(p);
  float t=time-a;
  float fan=atan(p.x,max(.003,p.y));
  float h=p.y/extent.y;
  float body=curtain>.5?.82:smoothstep(.24,1.36,r)*(1.-smoothstep(1.13,1.54,abs(fan)));
  float c=mix(fan*52.,p.x*3.1,curtain);
  float flow=noise(vec2(c*.56,t*2.03));
  float breakup=noise(vec2(c+.5*flow,t*4.9));
  float spray=noise(vec2(c*3.14,t*11.7));
  float dither=hash(floor(gl_FragCoord.xy)+floor(p.yx*5.));
  float depth=.26+.61*flow+.38*breakup+.345*spray+.14*dither;
  float closing=curtain*step(1344.,time);
  float moon=curtain*moonLight;
  float column=noise(vec2(p.x*18.,a*1.75-time*1.83));
  float fall=noise(vec2(p.x*4.8+flow*.25,4.2*(a-time)));
  float concentration=.23+.54*fall+.68*column;
  float thread=noise(vec2(p.x*8.+.09*flow,time*2.8-a*3.1));
  concentration*=.73+.63*thread;
  // 落水は梁を離れる瞬間の横ずれが小さく、下ほど飛沫が広がる。
  float blur=mix(.36+.63*h,.035+.41*(1.-h),curtain);
  vec2 through=p+vec2(breakup-.5,flow-.5)*mix(blur,.052+.167*(1.-h),max(closing,moon));
  through+=closing*vec2(.044*(column-.5),.092*(fall-.5));
  #ifdef GATE_PROJECTION
  gateRay(gatePoint,p);
  through=mix(through,p+(through-p)*.12,gateWeight(p.y));
  #endif
  vec3 irradiance=received(through);
  vec3 light=irradiance*(1.-exp(-1.2*depth))*body;
  light*=mix(1.,concentration*1.29,closing);
  if(moon>.0)light*=.747+.18*fall+.23*column;
  if(closing>.5){
    // 梁の下から落ちる水の筋の背後に、対岸の光の一部を残す。
    float glow=dot(received(through+vec2(.115,.081))+received(through-vec2(.115,.081)),vec3(.153,.25,.097));
    float fine=.55+.35*column+.54*thread;
    light+=lettering*vec3(.047,.075,.114)*fine*(.47+.53*breakup)*smoothstep(.0,.61,p.y);
    light+=vec3(.145,.175,.224)*glow;
  }
  float opacity=max(closing,moonLight*curtain*1.15)*(1.-exp(-1.46*concentration*depth*max(lettering,moonLight)))*smoothstep(0.,.82,p.y);
  if(time<1212.&&extent.y<31.){
    // 柱の間を透過して見える対岸と、色を受けた滴を別に扱う。
    float signal=max(max(irradiance.r,irradiance.g),irradiance.b);
    float sheet=smoothstep(.009,.415,signal);
    float water=mix(.42+.32*breakup+.48*spray,concentration,curtain);
    float mass=water*depth*mix(.52,1.15,curtain)*body;
    opacity=max(opacity,sheet*(1.-exp(-mass)));
    light*=mix(1.,water*1.21,sheet);
    #ifdef GATE_PROJECTION
    // 受光量に比例して散乱する。既存の滴と面が重なる明部は透過率で減衰。
    vec3 spread=irradiance*(.42+.13*depth+.071*water);
    light=mix(light,spread,.81*gateWeight(p.y)*sheet);
    #endif
  }
  #ifdef GATE_PROJECTION
  ${rimFragment}
  #endif
  gl_FragColor=vec4(light*(1.36+.24*dither),opacity)*sheetArea;
}`
const dropVertex=photometry+waterPath+fanCoverage+`
uniform float pixelHeight;
varying vec3 energy;
void main(){
  float theta=position.x;
  float seed=position.z;
  float speed=sqrt(19.62*extent.y)*(.81+.26*seed);
  float rise=speed*sqrt(max(.013,1.-theta*theta));
  float period=curtain>.5?fallTime(sill):rise/4.905;
  float phase=fract(time/period+position.y);
  float age=period*phase;
  vec3 p;
  if(curtain>.5){
    p=curtainPoint(theta,sill-4.905*age*age,.12*theta*theta*phase+age*(seed-.5)*.91);
  }else{
    float x=extent.x*theta*phase;
    p=vec3(x,fanBase(extent.y)+age*(rise-4.905*age),fanDepth(x,extent.x)+age*(seed-.5)*.91);
  }
  vec4 pos=modelViewMatrix*vec4(p,1.);
  #ifdef GATE_PROJECTION
  vec3 gateGrain=p;
  #endif
  gl_Position=projectionMatrix*pos;
  // 以降の測光は元の位置を参照する。左右の扇は原点・範囲ともそのまま。
  if(curtain>.5)p.xy=vec2(.5*extent.x*theta,extent.y*(1.-phase*phase));
  else p.y-=fanBase(extent.y);
  gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*(.045+.131*phase)/max(1.,-pos.z),1.,19.);
  #ifdef GATE_PROJECTION
  gateRay(gateGrain,p.xy);
  #endif
  energy=received(p.xy)*(.14+.255*position.z)*((curtain>.5&&time>=1344.)?.65:1.);
  // 門上の扇だけ。噴き上がった実際の滴を使い、暗転や幕の投影範囲を守る。
  if(extent.y>31.){
    float edge=1.-fanArea(pos.xyz,p.x,p.y/extent.y);
    float lift=smoothstep(.0,2.4,p.y);
    float widening=1.+.56*edge*lift;
    gl_PointSize=min(19.,gl_PointSize*widening);
    energy*=1.+1.43*edge*lift;
  }
  #ifdef GATE_PROJECTION
  energy*=mix(1.,.13,gateWeight(p.y))*(1.-.935*abs(rimLevel)*rearScatter());
  #endif
  if(dot(energy,energy)<.000003)gl_Position=vec4(3.,3.,1.,1.);
}`
function drops(n){
  const g=new T.BufferGeometry(),d=new Float32Array(n*3)
  // 同じ再生時刻では同じ位置の水滴へ戻る低偏差列
  for(let i=0;i<n;i++){
    d[i*3]=2*(i+.5)/n-1
    d[i*3+1]=(i*.7548776662467)%1
    d[i*3+2]=(i*.569840290998)%1
  }
  g.setAttribute('position',new T.BufferAttribute(d,3))
  return g
}
export function waterScreen(group,light,pixelHeight,mobile){
  const gate=gateProjection(light)
  const traceWeight=wrap(0)
  const opt={...optics(),...moonUniforms(),traceWeight}
  const a=wrap(null),b=wrap(null),u=wrap(0)
  const common={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
  const grains=drops(mobile?6200:16400)
  const sheets=new T.PlaneGeometry(1,1,58,38)
  const wash=Array.from({length:4},()=>wrap(new Float32Array(32)))
  const lower=[]
  function jet(at,y,w,h,grid,fall=false){
    const tones=wash[fall?0:h>31?3:at[0]<0?1:2]
    const defines=fall?{GATE_PROJECTION:1}:{}
    const uniforms={...opt,...(fall?{...gate.sheet,...curtainBands(light)}:{}),tones,time:light.uniforms.time,pixelHeight,beamStart:a,beamEnd:b,fraction:u,
      extent:wrap(new T.Vector2(w,h)),curtain:wrap(fall?1:0),grid:wrap(new T.Vector4(...grid))}
    const cover=new T.Mesh(sheets,new T.ShaderMaterial({...common,uniforms,defines,
      blending:T.NormalBlending,premultipliedAlpha:true,
      side:T.DoubleSide,forceSinglePass:true,vertexShader:veilVertex,fragmentShader:veilFragment}))
    const mist=new T.Points(grains,new T.ShaderMaterial({...common,uniforms,defines,vertexShader:dropVertex,
      fragmentShader:`varying vec3 energy;
      void main(){
        vec2 d=gl_PointCoord-.5;
        gl_FragColor=vec4(energy*max(0.,exp(-dot(d,d)*18.)-.011),1.);
      }`}))
    const [x,z]=floorPlan(...at)
    for(const obj of [cover,mist]){
      obj.position.set(x,waterY+y,z);obj.rotation.y=-angle
      obj.renderOrder=obj===cover?6:7;obj.frustumCulled=false
      if(h<31)lower.push(obj)
      group.add(obj)
    }
  }
  jet([.05,0],17.88,78,32,[22,36,88,40])
  jet(sideScreens[0],.06,46,23,[0,0,54,27])
  jet(sideScreens[1],.06,46,23,[78,0,54,27])
  jet([.06,-.05],.1,12.35,15.32,[54,0,24,36],true)
  // 序盤の観測平面を横切るのは直噴の上端と対岸の灯列。水幕への投影とは分ける。
  function projectionAt(t){
    const active=t<39.8||t>=119.6
    for(const part of lower)part.visible=active
  }
  return {a,b,u,opt,wash,gate,traceWeight,projectionAt}
}
