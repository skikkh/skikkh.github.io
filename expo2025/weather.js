// 時刻は季節の日没時刻を厳密に再現するものではなく、演出用の地方時。
export const phases=[
  [4.75,'夜明け前'],[6,'早朝'],[9,'朝'],[12,'昼'],[16.5,'午後'],[17.75,'夕焼け'],[18.5,'薄暮'],[20,'夜']
]
export const clockText=h=>String(Math.floor(Math.round(h*60)/60)).padStart(2,'0')+':'+String(Math.round(h*60)%60).padStart(2,'0')
export function dayCurve(h){
  const mix=(a,b,k)=>a+k*(b-a)
  const ease=(a,b)=>{let u=Math.max(0,Math.min(1,(h-a)/(b-a)));return u*u*(3-2*u)}
  const morning=h<10
  const dusk=morning?1-ease(5.7,9.2):ease(13,17.55)
  const after=h<5.5?1-.23*ease(5.25,5.5):morning?(1-ease(5.5,6.7))*.77:ease(17.26,19.20)
  const night=h<5.25||h>=19.25
  // 早朝と午後を既存の正午の太陽方向で連続に接続。10時の影の反転を防ぐ。
  const midday=Math.atan2(1.18,Math.hypot(.88,.49)),south=Math.atan2(.49,-.88)
  const altitude=h<5.5?mix(-.19,.021,(Math.max(h,4.5)-4.5)):h<12?mix(.021,midday,Math.sin((h-5.5)/6.5*Math.PI*.5)):Math.max(-.19,midday*Math.cos((h-12)*.25134))
  const az=mix(.226+.087*(h-6.),south+Math.min(6.7,h-12)*.0435,ease(8.5,12,h))
  return {dusk,after,night,dir:[Math.cos(az)*Math.cos(altitude),Math.sin(altitude),Math.sin(az)*Math.cos(altitude)]}
}

// 高層雲、雲底、光を透かす積雲を別々に評価。雲量、直達光の透過率、上方への開放度は3D格子から取得。
export const cloudShader=`
// glsl-studies/volumes/animated/20_second_scatter_cloud.glsl より位相関数を使用。
// 二次散乱の入射光は高さ別に積分した天空の透過量と密度場から近似する。
float phaseHG(float mu, float g) {
    float d = 1. + g * g - 2. * g * clamp(mu, -1., 1.);
    return (1. - g * g) / (12.5663706 * d * sqrt(d));
}
uniform highp sampler3D cloud;
uniform highp sampler3D vapor;
uniform sampler2D cirrus;
uniform float skyReady;
float skyRand(vec2 pixel){return fract(52.982*fract(dot(pixel,vec2(.06711056,.00583715))));}
vec3 daylightSky(vec3 d,vec3 previous){
  if(night>.5||skyReady<.5||max(rain,dusk)<.008)return previous;
  float alt=asin(clamp(d.y,-.99,1.))*.63661977;
  float align=max(0.,dot(d,sun));
  float east=dot(normalize(vec2(sun.x,sun.z)),normalize(d.xz+vec2(.00001)));
  float forward=.5+.5*east;
  float gold=pow(forward,5.);
  float elevation=1.-exp(-abs(alt)*5.);
  float arclon=atan(d.z,d.x)-atan(sun.z,sun.x);
  vec2 uv=vec2(.60449+.15915494*arclon+time*.00005,clamp(1.-alt,.0,.999));
  vec3 hdr=exp2(textureLod(cirrus,uv,.41).rgb*4.8)-1.;
  float light=dot(hdr,vec3(.23,.67,.1));
  float fiber=log(1.+light*2.5)-.76;
  float textureContrast=log(1.+light*1.9)-log(1.+dot(exp2(textureLod(cirrus,uv,4.9).rgb*4.8)-1.,vec3(.23,.67,.1))*1.9);
  vec3 horizon=mix(vec3(.895,.582,.51),vec3(1.125,.692,.332),gold);
  vec3 high=mix(vec3(.116,.251,.542),vec3(.348,.291,.553),pow(forward,2.));
  high=mix(high,vec3(.059,.129,.329),after);
  horizon=mix(horizon,mix(vec3(.25,.352,.575),vec3(.822,.329,.302),gold),after);
  vec3 c=mix(horizon,high,elevation);
  c+=vec3(.535,.193,.157)*(1.-.48*after)*exp(-abs(alt-.109)*7.)*(.17+forward*.79);
  c+=vec3(.154,.161,.201)*(fiber+.91*textureContrast)*(1.-after*.62);
  c+=vec3(.234,.169,.117)*smoothstep(.0,.341,fiber)*exp(-abs(alt)*4.)*dusk;
  c+=vec3(.024,.048,.088)*smoothstep(.18,.72,alt);
  c+=vec3(1.,.569,.188)*(pow(align,10.)*.26+pow(align,55.)*.30+pow(align,450.)*.78)*dusk*(1.-after);
  c=mix(softDay(d),c,dusk);
  c+=vec3(3.,2.46,1.92)*smoothstep(.999849,.99995,align)*(1.-after);
  float trans=1.;vec3 billow=vec3(0.);
  if(alt>.008&&alt<.714){
    float slope=d.y/max(.05,length(d.xz));
    vec2 unitRay=normalize(d.xz);
    float jitter=mix(.5,skyRand(gl_FragCoord.xy),.068);
    float angular=clamp(phaseHG(dot(d,sun),.49)*5.21,.14,1.96);
    vec3 dither=vec3(.15,.49,.7)*time*.0023;
    float start=1150.;
    float span=clamp(2025./slope-start,1.,3540.);
    float stride=span/float(CLOUD_STEPS);
    for(int i=0;i<CLOUD_STEPS;i++){
      float range=start+(float(i)+jitter)*stride;
      vec2 position=range*unitRay+cameraPosition.xz*.39+vec2(1.47,.842)*time;
      float az=atan(position.x,position.y)*.15915494;
      float h=(range*slope+cameraPosition.y*.43);
      vec3 coord=vec3(az,(h/23.75+.5)/88.,((length(position)-1080.)/46.+.5)/80.);
      if(coord.y<.001||coord.y>.998||coord.z<.001||coord.z>.999)continue;
      vec4 sampleCloud=textureLod(cloud,coord,0.);
      if(sampleCloud.r<.012)continue;
      // 粗い密度格子を、風に沿う小渦から侵食。粒はカメラに固定しない。
      vec3 samplePosition=vec3(position.x,h,position.y)*.00117;
      float cap=textureLod(vapor,samplePosition+dither,0.).r-.5;
      float fine=textureLod(vapor,samplePosition*3.83-dither*.59+vec3(.214,.34,.253),0.).r-.5;
      float ripple=textureLod(vapor,samplePosition*9.31+dither*1.42,0.).r-.5;
      float fold=.91*cap+.52*fine+.24*ripple;
      float gate=smoothstep(.01,.061,sampleCloud.r);
      float thick=smoothstep(.021,.671,sampleCloud.r+fold*.72-.026)*gate;
      float tau=1.-exp(-thick*stride*.0107);
      float silver=clamp(sampleCloud.g*(1.03-.23*fold)-.121*fold,0.,1.);
      float skyAccess=clamp(sampleCloud.b-.12*fold,0.,1.);
      float deep=1.-smoothstep(.06,.83,sampleCloud.a);
      float scatter=skyAccess*(.051+.093*angular)*(1.-.69*after)*(.81+.41*deep);
      vec3 ambient=mix(vec3(.181,.205,.376),vec3(.547,.426,.576),skyAccess);
      ambient*=.86+.15*deep;
      ambient=mix(ambient,vec3(.135,.171,.348)+skyAccess*vec3(.216,.202,.265),after*.96);
      vec3 sunset=mix(vec3(.756,.339,.295),vec3(1.04,.561,.318),silver);
      vec3 warm=sunset*(.149+.841*pow(silver,1.49))*(1.-after*.73);
      warm+=scatter*vec3(1.,.77,.621)+vec3(.158,.225,.273)*skyAccess*after;
      warm+=vec3(1.,.82,.546)*gold*deep*silver*.34;
      vec3 day=vec3(.392,.467,.566)+vec3(.16,.145,.14)*skyAccess+vec3(.43,.427,.399)*silver;
      vec3 lit=mix(day,ambient+warm,dusk);
      lit+=vec3(.145,.113,.175)*(fiber+textureContrast)*deep;
      lit*=clamp(.994+.162*fold+.126*ripple,.819,1.112);
      billow+=trans*tau*lit;trans*=1.-tau;
      if(trans<.018)break;
    }
  }
  c=mix(c,c*trans+billow,smoothstep(.01,.096,d.y));
  c=mix(horizon*.87,c,smoothstep(-.05,.012,d.y));
  return mix(previous,c,max(dusk,rain*.81));
}`.replace('vec3 daylightSky',`
vec3 softDay(vec3 ray){
  vec3 skyColor=mix(vec3(.76,.837,.896),vec3(.19,.405,.68),1.-exp(-max(0.,ray.y)*2.7));
  return skyColor+vec3(.186,.143,.104)*pow(max(0.,dot(ray,sun)),17.);
}
vec3 daylightSky`)
