// 奥行きバッファで積分を打ち切り、柱と樹木の遮光を光路上で評価する。
export const hazePass=`
  uniform mat4 eye,shadowTransform,nearTransform;
  uniform sampler2D shadow,closeShadow;
  uniform highp sampler3D vapor;
  uniform vec3 sun,spill,eventColor;
  uniform float spectacle,thickness;
  float through(vec3 p){
    vec3 w=(nearTransform*vec4(p,1.)).xyz*.5+.5;
    if(max(abs(w.x-.5),abs(w.y-.5))<.497&&w.z<1.&&w.z>0.)
      return smoothstep(-.00023,.00011,textureLod(closeShadow,w.xy,0.).r-w.z);
    w=(shadowTransform*vec4(p,1.)).xyz*.5+.5;
    if(max(abs(w.x-.5),abs(w.y-.5))>.498)return 1.;
    return smoothstep(-.00042,.00015,textureLod(shadow,w.xy,0.).r-w.z);
  }
  float sat(float a){return clamp(a,0.,1.);}
  void main(){
    vec3 view=point(v,1.);
    vec3 dir=mat3(eye)*normalize(view),origin=eye[3].xyz;
    float limit=z(v)*length(view);
    float top=mix(115.,69.,night);
    float incline=abs(dir.y)<.001?.001:dir.y;
    float h1=(top-origin.y)/incline,h2=(-1.21-origin.y)/incline;
    float start=max(.13,min(h1,h2)),end=min(min(limit,1370.),max(h1,h2));
    if(end<start||thickness<.01){gl_FragColor=vec4(0.);return;}
    float upDist=max(0.,origin.y-35.);
    float aerial=smoothstep(25.,132.,upDist);

    // 太陽高度と散乱角から霧の色と光の筋を決める。空の深度でも手前の霧は残す。
    float cosSun=dot(dir,sun);
    float low=(1.-smoothstep(.10,.55,sun.y))*dusk;
    float sunlight=(1.-rain*.86)*smoothstep(-.052,.051,sun.y);
    float bluehour=night*(.227+.773*dream);
    float g=.68;
    float lobe=max(.01,1.+g*g-2.*g*cosSun);
    float phase=(1.-g*g)*inversesqrt(lobe)/lobe;
    vec3 sunColor=mix(vec3(1.,.923,.79),vec3(1.,.52,.16),.26*dusk+.74*low);
    vec3 base=mix(vec3(.51,.614,.752),vec3(.397,.414,.615),dusk);
    vec3 ambient=mix(base,vec3(.29,.344,.492),after);
    vec3 sunFog=sunColor*sunlight*(.47+.75*dusk)*(.48+2.88*phase/(phase+4.));
    // 地面近くの薄い層を飛び越えないように、各区間の幅を両端から計算する。
    // 空を向いた光線では微小なサンプルのずれが筋にならないよう変動幅を抑える。
    float openSky=smoothstep(760.,1800.,limit)*smoothstep(-.023,.095,dir.y);
    float jitter=mix(.5,hash(gl_FragCoord.xy),mix(.27,.022,openSky));
    float strength=thickness<=1.?thickness:1.+.82*(thickness-1.);
    float air=1.;
    vec3 sum=vec3(0.);
    vec3 wind=vec3(-time*.0071,time*.0021,time*.0048);
    float span=end-start;
    float bias=mix(5.86,.94,smoothstep(3.,105.,start));
    float den=span/(exp2(bias)-1.);
    float a=start;
    for(int k=0;k<STEPS;k++){
      float b=start+(exp2(bias*float(k+1)/float(STEPS))-1.)*den;
      float s=mix(a,b,jitter);
      float seg=b-a;
      a=b;
      vec3 p=origin+dir*s;
      float y=max(0.,p.y);
      float radius=length(p.xz);
      float bay=smoothstep(174.,191.,p.z-.292*p.x)*(1.-smoothstep(240.,480.,abs(p.x+63.)));
      float grove=1.-smoothstep(38.,78.,length(p.xz-vec2(9.,-101.)));
      float ring=1.-smoothstep(5.,42.,abs(radius-321.));
      float near=exp(-max(0.,s-6.)*.024)*(1.-aerial);
      float pond=1.-smoothstep(9.,18.,length(p.xz-vec2(12.,-102.)));
      float floorH=exp(-y*.243);
      float higher=exp(-y*.033);
      vec3 uv=p*vec3(.0048,.025,.0063)+wind;
      float shape=textureLod(vapor,uv,0.).r;
      float noise=textureLod(vapor,uv*3.25-wind*1.55+vec3(.24,.55,.18),0.).r;
      float bank=smoothstep(.382,.733,.73*shape+.27*noise);
      float clear=mix(through(p),.76,smoothstep(63.,175.,s)*.84+openSky*.12);
      float glow=ring*.77+grove*.51;
      float local=(.29+.94*bank)*(.47+.53*higher);
      float density=.00027*higher+.00066*local*floorH;
      vec3 fog;
      if(night<.5){
        float canopy=1.-smoothstep(7.,23.,y);
        float ray=(.32+ring*.81+grove*.55+bay*.18)*near;
        // 低い層の濃淡を風で流す。遠景の上空まで同じ濃さで染めない。
        float curtain=.32+.68*bank;
        float husk=exp(-abs(y-1.8)*.44);
        float aerialFog=higher*(.00032+.00072*curtain)*(.39+.61*dusk);
        float rays=(.0008+.0038*dusk+.0024*low)*ray*local;
        float drift=(.0014+.0068*dusk)*curtain*curtain*(.56+.44*noise);
        density=(density+aerialFog)*(1.-.67*openSky)+rays*(.5+.5*canopy);
        density+=drift*(husk+.31*canopy)*(.33+bay+.43*grove);
        density+=pond*exp(-.89*y)*(.006+bank*.014);
        float soft=1.-.67*smoothstep(7.,18.,origin.y);
        float beam=clear*(.16+(.36+ray+.94*canopy)*near*soft);
        fog=ambient*(.62+.155*clear)+sunFog*beam*(1.-.44*openSky);
      }else{
        float layer=exp(-abs(p.y-.34)*(.69-.32*bank));
        float ripples=smoothstep(.43,.68,noise*.32+shape*.68);
        float pool=1.-smoothstep(61.,164.,length(p.xz-vec2(-81.,224.)));
        float volume=(.24+.87*bank)*exp(-.095*y);
        density+=volume*(.00213+.012*near)*(.52+.66*grove+ring*.42);
        density+=layer*(.064+1.5*ripples)*(.025+.028*bay+.032*grove)*(.34+near*.76);
        float flutter=.5+.5*sin(p.x*.36-p.z*.21+1.27*time+noise*3.);
        density+=pond*(.022+.094*bank)*exp(-abs(y-.21-flutter*.33)*1.82);
        density+=(.00124+.00166*glow)*higher*bank;
        density*=bluehour*(1.-spectacle*.44);
        float varied=.5+.5*cos(.037*p.x+.016*p.z+.14*time);
        vec3 tint=mix(vec3(.118,.603,.73),vec3(.489,.285,.79),varied);
        vec3 highSky=vec3(.142,.252,.471)+vec3(.13,.19,.29)*clear;
        float wood=.5+.5*cos(atan(p.x,p.z)*250.);
        vec3 warm=vec3(.985,.576,.338)*(.87+.47*wood);
        vec3 lunar=mix(tint,warm,ring*(.91-.53*bay));
        lunar=mix(lunar,vec3(.274,.274,.344)+warm*ring*.18,bay*.76*(1.-dream)*(1.-spectacle));
        lunar=mix(lunar,vec3(.19,.62,.56),grove*.76);
        lunar=mix(lunar,eventColor,pool*spectacle*.45);
        fog=mix(highSky,lunar,.25+.58*exp(-.052*y));
        fog+=warm*.17*ring*clear+spill*.32*bay;
        fog+=pond*vec3(.08,.229,.244)*(.6+.51*noise);
        fog+=vec3(.31,.38,.54)*clear*(.22+.73*near);
      }
      float distanceFade=1.-.79*smoothstep(370.,1230.,s);
      float absorption=1.-exp(-seg*strength*density*distanceFade);
      sum+=fog*absorption*air;
      air*=1.-absorption;
      if(air<.054)break;
    }
    // 屋上や水辺の逆光でも雲と反射の輪郭を残す。
    if(night<.5)sum*=1./(1.+.84*max(0.,sum.r-.138));
    gl_FragColor=vec4(sum,1.-air);
  }`
