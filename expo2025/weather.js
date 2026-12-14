// 時刻は季節の日没時刻を厳密に再現するものではなく、演出用の地方時。
export const phases=[
  [6,'早朝'],[12,'昼'],[16.5,'午後'],[17.75,'夕焼け'],[18.5,'薄暮'],[20,'夜']
]
export const clockText=h=>String(Math.floor(Math.round(h*60)/60)).padStart(2,'0')+':'+String(Math.round(h*60)%60).padStart(2,'0')
export function dayCurve(h){
  const mix=(a,b,k)=>a+k*(b-a)
  const ease=(a,b)=>{let u=Math.max(0,Math.min(1,(h-a)/(b-a)));return u*u*(3-2*u)}
  const morning=h<10
  const dusk=morning?1-ease(5.7,9.2):ease(13,17.55)
  const after=morning?(1-ease(5.5,6.7))*.77:ease(17.26,19.20)
  const night=h>=19.25
  const altitude=h<12?mix(.021,.868,Math.sin((h-5.5)/6.5*1.57)):Math.max(-.19,.868*Math.cos((h-12)*.25134))
  const az=morning?.226+.087*(h-6.):2.622+Math.min(6.7,h-12)*.0435
  return {dusk,after,night,dir:[Math.cos(az)*Math.cos(altitude),Math.sin(altitude),Math.sin(az)*Math.cos(altitude)]}
}

// 高層雲、雲底、光を透かす積雲を別々に評価。雲量、直達光の透過率、上方への開放度は3D格子から取得。
export const cloudShader=`
uniform highp sampler3D cloud;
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
  float fiber=(1.-exp(-light))-.64;
  vec3 horizon=mix(vec3(.895,.582,.51),vec3(1.125,.692,.332),gold);
  vec3 high=mix(vec3(.116,.251,.542),vec3(.348,.291,.553),pow(forward,2.));
  high=mix(high,vec3(.059,.129,.329),after);
  horizon=mix(horizon,mix(vec3(.25,.352,.575),vec3(.822,.329,.302),gold),after);
  vec3 c=mix(horizon,high,elevation);
  c+=vec3(.535,.193,.157)*(1.-.48*after)*exp(-abs(alt-.109)*7.)*(.17+forward*.79);
  c+=vec3(.26,.24,.27)*fiber*(1.-after*.62);
  c+=vec3(1.,.569,.188)*(pow(align,10.)*.26+pow(align,55.)*.30+pow(align,450.)*.78)*dusk*(1.-after);
  c=mix(softDay(d),c,dusk);
  c+=vec3(3.,2.46,1.92)*smoothstep(.999849,.99995,align)*(1.-after);
  float trans=1.;vec3 billow=vec3(0.);
  if(alt>.008&&alt<.714){
    float slope=d.y/max(.05,length(d.xz));
    vec2 unitRay=normalize(d.xz);
    float jitter=skyRand(gl_FragCoord.xy);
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
      float thick=sampleCloud.r;
      float tau=1.-exp(-thick*stride*.0136);
      float silver=sampleCloud.g;
      float skyAccess=sampleCloud.b;
      float deep=1.-smoothstep(.06,.83,sampleCloud.a);
      vec3 ambient=mix(vec3(.301,.312,.475),vec3(.68,.531,.615),skyAccess);
      ambient*=.86+.15*deep;
      ambient=mix(ambient,vec3(.135,.171,.348)+skyAccess*vec3(.216,.202,.265),after*.96);
      vec3 sunset=mix(vec3(.756,.339,.295),vec3(1.04,.561,.318),silver);
      vec3 warm=sunset*(.21+.97*silver)*(1.-after*.73);
      warm+=vec3(1.,.82,.546)*gold*deep*silver*.34;
      vec3 day=vec3(.392,.467,.566)+vec3(.16,.145,.14)*skyAccess+vec3(.43,.427,.399)*silver;
      vec3 lit=mix(day,ambient+warm,dusk);
      lit+=vec3(.113,.092,.149)*fiber*deep;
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
