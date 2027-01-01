// 公式360度 Hikari-08。キューブは映像の順に再構成し、ほかの展示は代表場面を描く。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import {captions,mural,observation,webbhall,portals,entryLights,canopy,joinHall} from './usa-gallery.js'
import * as T from './lib/three.module.min.js'
import {vertex,parts} from './usa-court.js'
import {rooms,screens,rail,galleryAt,shelves,rack,posts,table,gate,rear} from './usa-route.js'

const fragment=`
varying vec3 P,Q,C;
varying vec2 U;
varying float kind;
uniform sampler2D exhibit11,panels11;
float rnd11(vec2 v){
 vec3 a=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float field11(vec2 v){
 vec2 a=floor(v),b=fract(v);b=b*b*(3.-2.*b);
 return mix(mix(rnd11(a),rnd11(a+vec2(1.,0.)),b.x),
            mix(rnd11(a+vec2(0.,1.)),rnd11(a+1.),b.x),b.y);
}
float cloud11(vec2 v){
 float n=0.,w=.57;
 for(int j=0;j<6;j++){n+=w*field11(v);v=mat2(1.6,1.26,-1.26,1.6)*v;w*=.49;}
 return n;
}
vec3 stars11(vec2 v){
 vec2 g=v*90.;
 float star=step(.94,rnd11(floor(g)))*(1.-smoothstep(.012,.14,length(fract(g)-.5)));
 return vec3(.001,.003,.009)+vec3(.91,1.1,1.4)*star;
}
// 協会360°の156〜228秒を境に、室内のスクリーン、天井と床を一つの時計で動かす。
uniform float exhibitClock;
uniform vec3 exhibitEye;
vec3 pulse11(float t){
 vec3 c=mix(vec3(1.3,1.16,1.26),vec3(1.95,.63,.094),smoothstep(2.,4.4,t)*(1.-smoothstep(7.,10.6,t)));
 float cloud=smoothstep(33.,38.,t)*(1.-smoothstep(44.,46.,t));
 float sea=smoothstep(52.,55.,t)*(1.-smoothstep(63.,65.,t));
 return mix(mix(c,vec3(1.6,.17,.78),cloud+smoothstep(64.,67.,t)),vec3(.015,1.15,1.66),sea);
}
vec3 world11(vec2 uv){
 float r=length(uv);
 vec3 normal=vec3(uv,sqrt(max(0.,1.-r*r)));
 vec2 tex=normal.xy*4.+normal.z*1.62;
 float shelf=cloud11(tex);
 float clouds=cloud11(tex*1.64+vec2(2.,1.));
 vec3 land=mix(vec3(.009,.108,.34),vec3(.17,.249,.163),smoothstep(.538,.568,shelf));
 vec3 lit=mix(land,vec3(1.),smoothstep(.54,.78,clouds))*(.11+max(dot(normal,vec3(.84,.66,.32)),0.));
 return lit+vec3(.032,.294,.72)*pow(min(r,1.),9.);
}
vec3 jet11(vec2 v,float t,float core){
 vec2 p=v*vec2(1.,1.4);
 float cloud=cloud11(vec2(2.,3.)*p+vec2(.04,.47)*t);
 float hot=smoothstep(1.3,3.82,t)*(1.-smoothstep(5.05,7.,t));
 float sky=smoothstep(4.7,9.,t),rise=max(0.,t-4.9);
 float level=smoothstep(-.81,.32,cloud+p.y*.4-.42);
 vec3 g=mix(vec3(.61,.224,.136),vec3(.151,.62,1.22),sky);
 g=mix(g,vec3(.95,.92,1.02),smoothstep(.24,.82,cloud-.08*p.y));
 vec3 c=mix(vec3(.28,.087,.013),g,level);
 c+=vec3(1.5,.36,.026)*hot*pow(max(0.,1.-abs(p.x)*.82),1.55);
 if(core>.5){
   float axis=.073+.13*smoothstep(6.9,9.77,t);
   float a=abs(p.x),y=p.y+1.18-.129*rise*rise;
   float red=abs(p.x)/(.298+.13*axis);
   float shade=.16+.88*sqrt(max(0.,1.-red*red))+.13*sin(3.*p.x+1.);
   if(red<1.&&y>-.14){
     c=vec3(1.26,.31,.076)*shade;
     if(y<.4||y>3.33)c=vec3(.84,.89,1.)*(.22+.77*shade);
     c*=.87+.12*smoothstep(.0,.013,abs(fract(y*7.)-.48));
     if(abs(y-.416)<.023||abs(y-1.8)<.017)c*=.37;
   }
   float stripe=abs(a-.379)/.136;
   if(stripe<1.&&y>0.&&y<3.25-.16*stripe*stripe){
     c=vec3(.81,.91,1.)*(.23+.84*sqrt(1.-stripe*stripe))*(.98-.4*smoothstep(.48,.497,abs(fract(y*3.3)-.5)));
     if(abs(y-.12)<.023||abs(y-.25)<.044)c*=.13;
   }
   float nozzle=abs(abs(a-.316)-.106);
   if(y>-.232&&y<-.075&&nozzle<.093)c=vec3(.13,.16,.25)*(1.-nozzle*7.);
   float heat=smoothstep(3.55,4.33,t)*smoothstep(.0,.27,-y);
   float plasma=1.-smoothstep(.041,.161,nozzle/(1.+abs(y)*.93));
   c+=heat*plasma*vec3(3.,1.76,.84)*max(0.,1.+y*.19);
 }
 float smoke=cloud11(vec2(p.x*3.2+t*.21,p.y*2.42-.5*t)+.44*cloud);
 c=mix(c,vec3(1.3,1.02,.98)*(.35+smoke)+hot*vec3(1.6,.56,.11),
      smoothstep(.41,.89,smoke-.245*p.y)*smoothstep(1.9,4.,t)*(1.-smoothstep(6.4,10.45,t)));
 return c;
}
vec3 flight11(vec2 v,float t,float mainFace,float lid){
 vec2 uv=v*vec2(1.,1.47-.47*lid);
 vec3 base=stars11(uv+Q.xz*.18);
 if(t<10.92){
   vec3 c=jet11(v,t,mainFace);
   c*=mix(.135,1.,smoothstep(.5,4.,t));
   if(t<4.&&lid<.5){
     vec2 clock=vec2(v.x*.76+.5,(.621-v.y)*1.155+.5);
     if(max(abs(clock.x-.5),abs(clock.y-.5))<.5&&clock.y>.17*clamp((clock.x-.6)/.14,0.,1.)){
       vec2 at=(vec2(727.+136.*mod(floor(t),2.),368.+116.*floor(t*.5))+clock*vec2(134.,88.))/vec2(1536.,1024.);
       vec3 digits=texture2D(exhibit11,vec2(at.x,1.-at.y)).rgb;
       c=digits*digits*1.54+vec3(.024,.21,.344);
     }
   }
   return mix(c,base,smoothstep(10.46,10.92,t));
 }
 if(t<29.4){
   vec2 loc=uv+vec2(t*.126,0.);
   float high=-.13+.19*sin(t*.43)+.21*field11(loc*2.2)+.047*field11(loc*9.);
   if(uv.y<high&&lid<.5){
     float depth=1./(.57+high-uv.y);
     vec2 q=vec2(loc.x*depth,depth*3.31-.24*t);
     float y=cloud11(q*3.77)+.16*field11(q*129.);
     base+=vec3(.78,.75,.82)*smoothstep(.16,.81,y);
     vec2 crater=(fract(q*vec2(2.4,1.68))-.5)*vec2(1.,1.6);
     base*=1.-.64*(1.-smoothstep(.102,.149,length(crater)))*step(.65,rnd11(floor(q*vec2(2.4,1.68))));
   }
   return base*(1.-smoothstep(27.4,29.37,t));
 }
 if(t>34.5&&t<45.4){
   vec2 q=(uv+Q.xz*.088)*(.76+.223*cos((t-38.25)*.715))+vec2(.095*(t-39.),.0);
   float h=cloud11(q*2.6+cloud11(q*2.1)*.742);
   float fog=cloud11(q*4.34+h*1.65);
   vec3 hue=mix(vec3(.006,.067,.272),vec3(.051,.62,1.27),smoothstep(.386,.604,fog));
   hue=mix(hue,vec3(1.55,.439,.102),smoothstep(.586,.734,h));
   hue=mix(hue,vec3(1.48,.073,.39),.71*smoothstep(.32,.83,h)*(.5+.5*cos(1.96*(t-39.))));
   float grain=field11(q*163.);
   vec3 cloud=hue*(.09+1.72*fog*fog)*(.4+grain)+pow(fog,6.)*vec3(2.2,2.,1.75);
   float star=rnd11(floor(q*87.));
   float sparkle=(1.-smoothstep(.018,.237,length(fract(q*87.)-.5)))*smoothstep(.67,1.,star);
   return base+(cloud+vec3(1.44,1.51,1.78)*sparkle)*smoothstep(34.52,36.7,t)*(1.-smoothstep(43.14,45.317,t));
 }
 if(t>=52.4&&t<=63.59){
   float far=smoothstep(55.,62.,t);
   float rad=mix(3.9,.66,far);
   vec2 q=(uv+vec2(0.,rad+1.63-2.4*smoothstep(52.36,55.,t)-2.11*smoothstep(59.,63.6,t)))/rad;
   if(length(q)<1.)base=world11(q);
   else base+=vec3(.06,.58,.91)*exp(-max(0.,length(q)-1.)*94.);
 }
 if(t>63.6){
   vec2 q=uv+vec2(.1*sin(t),.456);
   float r=length(q);
   base+=vec3(.83,.27,.078)*exp(-22.*abs(r-.42));
   base+=vec3(.69,.21,.81)*exp(-13.*abs(length(q+vec2(.58,-1.247))-.35));
   base+=vec3(.29,.5,1.1)*exp(-22.*abs(length(q-vec2(.47,.86))-.38));
   base*=smoothstep(63.6,65.74,t)*(1.-smoothstep(70.11,72.,t));
 }
 return base;
}
// 協会の館内360度、160～166秒。四隅の上部から下がる蒸気を視線に沿って積分する。
// 出口付近を覆わない。明るさは上端の灯と発射の投影に連動、個々の噴出口の圧力は概算。
vec3 vapour11(vec3 light,vec3 eye,vec3 point,float t){
 if(t<3.25||t>11.8||point.y<9.4)return light;
 vec3 at=point-eye;
 if(at.y<.1)return light;
 vec3 ray=at/at.y;
 float sum=0.;
 float front=min((t-3.25)*2.41,4.82),top=max(0.,(t-7.51)*1.42);
 float first=max(0.,15.46-point.y);
 if(first>front||front<top)return light;
 float dt=(front-first)*.143;
 float jitter=rnd11(floor(point.xz*231.));
 for(int i=0;i<7;i++){
    float depth=first+(float(i)+jitter)*dt;
    vec3 q=eye+ray*(15.46-depth-eye.y);
    vec2 local=abs(q.xz+vec2(0.,29.37))-vec2(3.52,3.47);
    float r=.15+.20*depth+.08*(t-3.25);
    if(dot(local,local)>r*r*1.65)continue;
    vec2 wind=local+.079*depth*vec2(sin(3.*depth-4.73*t),cos(2.*depth-1.82*t));
    vec2 advect=wind*2.3+vec2(depth*.36-t*.48,depth*1.37-t*2.14);
    float mass=.36+.62*field11(advect)+.28*field11(3.11*advect);
    float k=1.-smoothstep(.04,r*mass,length(wind));
    sum+=k*(1.-smoothstep(front-.78,front,depth))*smoothstep(top-.42,top+.24,depth);
 }
 float cover=(1.-exp(-sum*dt*.73*length(ray)))*(1.-smoothstep(9.51,11.8,t));
 return mix(light,mix(vec3(.54,.52,.61),pulse11(t),.4),cover);
}
// 協会360度の245〜251秒。写真ごとの灯だまり、手すり下の暗がり、足元の青い線の照り返し。
vec3 wall11(float n){
 float h=Q.y-1.16-.385*clamp((33.1+Q.z)/8.2,0.,1.);
 float lamp=.24*exp(-1.6*(Q.z+33.34)*(Q.z+33.34)-4.*(h-1.42)*(h-1.42));
 for(int i=-1;i<2;i++){
   float j=floor((32.39+Q.z)/.74+.5)+float(i);
   if(j<-.5||j>9.5)continue;
   vec2 a=vec2(Q.z+32.39-.74*j,h-(mod(j,2.)<.5?1.56:1.98));
   lamp+=exp(-9.*a.x*a.x-(a.y>0.?5.:3.4)*a.y*a.y);
 }
 vec3 c=vec3(.0084,.0091,.0088)*(.7+.6*n)+vec3(.235,.216,.186)*min(lamp,1.1);
 return mix(vec3(.010,.0156,.025)*(.8+.4*n),c,smoothstep(.83,.89,h))+vec3(.004,.045,.21)*exp(-9.*max(h,0.));
}
vec3 facing11(){
 vec3 a=normalize(cross(dFdx(Q),dFdy(Q)));
 return dot(a,exhibitEye-Q)<0.?-a:a;
}
${mural}
void main(){
 int k=int(kind+.5);
 vec2 v=U*2.-1.;
 vec3 col=C;
 float n=rnd11(floor((Q.xz+Q.y*vec2(.66,.98))*360.));
 if(k==0){
   col*=.64+.34*U.y+.11*n;
 }else if(k==1){
   col*=1.83;
 }else if(k==2){
   float edge=pow(abs(v.x),10.);
   col*=.46+n*.19+.37*edge+.14*cos(Q.z*3.66);
   col+=vec3(.012,.034,.103)*edge+vec3(.009,.011,.021)*pow(max(0.,1.-abs(v.x)),1.4);
   col+=C*.46*(.5+.5*cos(Q.z*1.9+Q.x*.64));
   if(-Q.z>72.4)col+=vec3(.146,.042,.057)*(.67+.36*cos(Q.x*1.63));
   if(abs(Q.x)<6.01&&Q.y>5.)col+=vec3(.032,.022,.045)*pow(max(0.,1.-abs(v.y)),.62);
 }else if(k==3){
   col*=.35+.41*U.y+.3*n;
   col+=C*(1.1*pow(abs(v.y),10.)+.67*pow(abs(v.x),9.));
   if(Q.x>13.7||(-Q.z>32.2&&Q.x< -12.7))col+=vec3(.064,.051,.04)*pow(max(0.,U.y),1.24)*(.55+.47*cos(Q.z*2.61));
 }else if(k==4){
   vec3 ink=texture2D(exhibit11,U).rgb;
   col=ink*ink;
 }else if(k==6||k==10){
   if(k==10?length(v)>1.:length(max(abs(v)-vec2(.72,.82),0.)*vec2(.64,1.))>.178)discard;
   float x=abs(Q.x);
   float lid=k==10?1.:0.;
   float mainFace=(1.-step(5.62,x))*(1.-lid);
   if(k==6&&v.y<-.46&&abs(v.x)<.306&&length(vec2(v.x/.306,max(0.,v.y+.639)/.18))<1.)discard;
   col=flight11(v,exhibitClock,mainFace,lid);
 }else if(k==5||k==7){
   float r=length(v);
   if(k==5&&r>1.)discard;
   vec2 uv=v+Q.xz*.037;
   col=stars11(uv);
   if(k==5){
     float f=cloud11(uv*1.27);
     col=vec3(.006,.027,.061)+.81*col;
     col+=vec3(.012,.024,.297)*(.37+.62*f);
     col+=vec3(.043,.072,.293)*smoothstep(.18,.96,f);
     float phase=atan(v.y,v.x)*35.;
     float h1=fract(sin(floor(phase)*56.05)*255.);
     float seq=smoothstep(.19,.48,r)*(1.-smoothstep(.84,1.,r));
     col+=vec3(.022,.028,.15)*seq*(.85+.45*cos(v.x*4.4+v.y*3.1)+.41*cos(phase*.056)+.085*cos(phase));
     col+=vec3(.15,.35,.81)*seq*max(0.,1.-abs(fract(phase)-.5)*22.)*pow(max(0.,1.-abs(h1-r)*5.),3.);
     col+=vec3(.084,.201,.71)*pow(r,13.);
     col+=vec3(.06,.036,.22)*exp(-3.*dot(v,v));
     vec2 grid=fract(mat2(2.53,1.7,-1.7,2.53)*v+.5)-.5;
     float stripe=abs(length(max(abs(grid)-.18,0.))-.083);
     col+=vec3(.021,.042,.075)*exp(-127.*stripe);
   }else{
     vec2 s=v*vec2(1.43,2.51);
     float h=length(s);
     if(h<1.){
       float spin=sqrt(max(.0001,1.-h*h));
       vec2 globe=s/(.76+.59*spin);
       float grey=.5+.23*spin+.27*cloud11(globe*6.)-.27*cloud11(globe*3.17);
       grey-=.19*smoothstep(.53,.61,field11(globe*3.3));
       col=vec3(.94,1.,1.36)*grey;
     }
   }
 }else if(k==15){
   float a=atan(Q.x,-Q.z-29.37);
   col=pulse11(exhibitClock)*(.71+.28*sin(4.*a-exhibitClock*1.52)+.33);
 }else if(k==16){
   col=C*(.55+.44*U.y)+pulse11(exhibitClock)*smoothstep(1.6,4.6,exhibitClock)*.089;
 }else if(k==17){
   vec2 p=Q.xz+vec2(0.,29.37);
   float r=length(p);
   vec3 glow=pulse11(exhibitClock);
   float f=cos(atan(p.x,p.y)*4.)*.5+.5;
   float shine=exp(-abs(r-3.91)*5.)+exp(-abs(r-2.16)*7.)+exp(-abs(r-.78)*9.);
   col=C*(.62+.24*n)+glow*(.093*shine+.112*smoothstep(1.,6.7,r)*f);
 }else if(k==19||k==22){
   // 写真の高さに落ちるスポット。移動に追従せず天井の器具の真下に置く。
   float j=fract((-Q.z-44.77)*8./18.23)-.5;
   float pool=exp(-j*j*18.);
   if(k==22){
     float light=pool*exp(-5.*(U.y-.592)*(U.y-.592));
     col=vec3(.054,.052,.061)*(.33+U.y*.37)+vec3(.35,.275,.193)*light;
     col*=(.90+.18*n);
   }else col=vec3(.066,.052,.048)*(.54+.71*pool+.54*abs(v.x)+.25*n);
 }else if(k==20||k==23){
   float p=.5+.5*cos((Q.x-6.)*4.966);
   vec3 hue=mix(vec3(.86,.071,.062),vec3(.69,.116,.43),p);
   if(k==23)col=vec3(.003,.002,.006)+hue*.42*exp(-3.1*abs(v.y))+
      vec3(.034,.187,1.)*.12*pow(abs(v.y),8.);
   else col=vec3(.028,.009,.018)+hue*(.057+.022*n+.114*abs(v.y));
 }else if(k==21||k==24){
   vec3 a=vec3(Q.x+8.09,Q.y-5.04,Q.z+59.04);
   col=vec3(.011,.015,.067)*(.68+.50*n)+vec3(.072,.051,.537)*exp(-.29*dot(a,a));
   if(k==24){
     col+=vec3(.004,.012,.052)*(.52+.4*cos(a.y*13.));
     col+=mix(vec3(.008,.052,.39),vec3(.31,.008,.034),smoothstep(-3.,2.,a.x))*.36*exp(-abs(a.y-1.79));
   }
 }else if(k==25){
   // 左右の円形スクリーン、白い舞台灯、柵が青い床に映る範囲
   vec3 pt=Q-exhibitEye;
   vec2 xz=Q.xz+vec2(12.,66.97);
   float spot=length(vec2(xz.x,(xz.y+4.1)*1.38));
   float wash=smoothstep(2.5,5.1,abs(xz.x));
   float side=xz.x<0.?-1.:1.;
   vec3 hit=Q+pt*(side*5.29-xz.x)/(side*max(.027,pt.x*side));
   float halo=length(vec2(hit.z+66.97,hit.y-0.90));
   float refl=smoothstep(-.1,1.1,pt.x*side)*(1.-smoothstep(1.8,3.32,halo));
   col=vec3(.021,.033,.22)*(.34+.39*wash+n*.12)+vec3(.027,.052,.28)*refl;
   col+=vec3(.044,.038,.34)*pow(.5+.5*cos(24.*halo),3.)*refl;
   col+=vec3(.089,.111,.39)*exp(-.34*spot*spot);
   float floorR=length(xz+vec2(0.,4.13));
   float sp=atan(xz.x,xz.y+4.13);
   float guard=abs(fract(sp*3.18+.5)-.5);
   float shadow=max(exp(-guard*19.),.9*exp(-65.*abs(floorR-2.49)));
   col*=(1.-.68*shadow*smoothstep(1.7,2.2,floorR)*(1.-smoothstep(2.61,2.81,floorR)));
   col+=vec3(.053,.013,.35)*exp(-9.*abs(floorR-1.69));
 }else if(k==26){
   vec2 h=Q.zy+vec2(66.97,-6.5);
   float arc=abs(length(h)-2.38);
   col=vec3(.012,.006,.127)*(.51+.3*n)+vec3(.022,.04,.24)*exp(-arc*2.25);
   col+=vec3(.051,.048,.26)*exp(-max(0.,Q.y-3.7)*1.5);
   col+=vec3(.41,.28,.17)*exp(-.65*dot(Q-vec3(-12.,5.,-71.65),Q-vec3(-12.,5.,-71.65)));
   vec2 uv=vec2(Q.x+12.,Q.y-3.7);
   if(-Q.z>72.15){
     float g1=abs(length(uv-vec2(.11,4.132))-.76);
     float g2=abs(length(uv-vec2(1.253,3.12))-.494);
     float g3=abs(length(uv-vec2(-1.21,2.5))-.46);
     float g=min(g1,min(g2,g3));
     col+=vec3(.166,.195,1.24)*exp(-6.34*g)+vec3(.48,.45,.63)*exp(-1.33*dot(uv-vec2(0.,1.52),uv-vec2(0.,1.52)));
   }
 }else if(k==27){
   vec3 dir=normalize(cross(dFdx(Q),dFdy(Q)));
   if(dot(dir,exhibitEye-Q)<0.)dir=-dir;
   float l=max(0.,dot(dir,normalize(vec3(-.31,.58,.74))));
   col=C*vec3(.87,.76,.73)*(.43+.57*l);
   col+=vec3(.067,.092,.24)*max(.0,dot(dir,normalize(vec3(-.34,-.33,-.21))));
   if(C.r>.62&&C.g<.21)col*=.83+.13*cos(Q.y*28.);
 }else if(k==28){
   float l=length((U-.5)*vec2(.76,1.2));
   float band=1.-smoothstep(.0,.063,abs(l-.52));
   float hue=.5+.5*cos((U.y+.4*U.x)*6.);
   col=mix(vec3(.004,.058,.201),vec3(.006,.016,.067),hue);
   float arrows=fract(3.2*U.x-abs(U.y-.5)*.93);
   col+=vec3(.05,.68,1.36)*(1.-smoothstep(.17,.188,abs(arrows-.5)))+band*vec3(.034,.074,.11);
 }else if(k==12){
   vec4 rgba=texture2D(exhibit11,U);
   if(rgba.a<.48)discard;
   col=rgba.rgb*rgba.rgb;
   col*=.42+.5*smoothstep(5.4,7.8,Q.y)+.2*cos((Q.z-30.79)*2.);
 }else if(k==13){
   vec3 l=normalize(cameraPosition-P);
   float depth=length(vec2(Q.z+30.79,Q.y-6.16));
   col=mix(vec3(.757,.332,.156),vec3(.014,.009,.023),smoothstep(.163,.888,depth));
   col*=.71+.46*exp(-abs(depth-.255)*8.);
   col+=vec3(.19,.125,.058)*exp(-7.*abs(Q.y-6.33)-2.9*abs(Q.z-30.79))*(.29+abs(l.z));
 }else if(k==14){
   col=C*(.58+.18*sin(Q.y*116.+Q.z*45.)+.39*n);
   col+=C*(.08+.13*cos(Q.y*45.)*cos(Q.z*121.));
   col=max(col,vec3(.029,.028,.027));
 }else if(k==33){
   col=mix(vec3(.094,.116,.79),vec3(.41,.79,1.55),smoothstep(.1,1.,U.y));
 }else if(k==34){
   float h=abs(length(v*vec2(2.89,2.8))-2.56);
   col=vec3(.009,.012,.151)+vec3(.061,.082,.76)*exp(-h*2.5);
 }else if(k==35){
   if(length(v)>1.)discard;
   vec3 reflect11=reflect(normalize(Q-exhibitEye),vec3(0.,-1.,0.));
   vec3 hit=Q+reflect11*(3.64/max(.26,-reflect11.y));
   float bar=length(hit.zy+vec2(68.48,-6.52));
   col=vec3(.015,.032,.36)+vec3(.31,.47,.66)*exp(-17.*abs(bar-2.44));
   col+=vec3(.033,.136,.32)*pow(length(v),3.);
 }else if(k==36){
   float fade11=pow(max(0.,1.-abs(v.x)),.73);
   col=vec3(.006,.013,.046)+vec3(.064,.081,.23)*exp(-5.*abs(v.x-.22));
   vec2 z11=v*vec2(14.,18.)/(.25+fade11);
   col+=vec3(.074,.296,.56)*stars11(z11*.09);
 }else if(k==37){
   if(abs(v.x)+.5*abs(v.y)>1.)discard;
   vec2 q=vec2((810.5+C.x*80.+v.x*36.)/1536.,1.-(124.5-v.y*21.)/1024.);
   vec3 image11=texture2D(exhibit11,q).rgb;
   float spot11=.56+.41*v.y+.12*cos(Q.y*3.42);
   col=image11*image11*spot11*vec3(.56,.59,.68)+vec3(.022,.018,.017);
   col+=vec3(.12,.13,.19)*exp(-5.*abs(v.x+.32*v.y-.62));
 }else if(k==38){
   vec3 ink11=texture2D(exhibit11,U).rgb;
   col=ink11*ink11*vec3(.43,.38,.56)+vec3(.062,.036,.071);
 }else if(k==39){
   float j=clamp(floor((Q.y-2.38)/.4+.5),-2.,2.);
   float beam11=abs(Q.y-2.38-j*.4);
   float light11=exp(-beam11*9.)*smoothstep(34.,39.,Q.z+73.);
   col=vec3(.006,.011,.02)+vec3(.017,.05,.182)*light11;
   col+=vec3(.063,.106,.227)*exp(-.44*abs(Q.z+30.));
 }else if(k==40||k==41){
   if(Q.x>11.9&&Q.z< -24.9){
     // 外壁側の下り。床の桃色と上下の青い線だけが暗い壁に返る。
     col=vec3(.0082,.0076,.0108)*(.7+.6*n)+vec3(.115,.006,.054)*exp(-5.2*U.y)*smoothstep(25.,30.,-Q.z);
     col+=vec3(.004,.038,.19)*(exp(-26.*U.y)+exp(-26.*(1.-U.y)));
   }else col=wall11(n);
   if(k==41){vec3 ink=texture2D(exhibit11,U).rgb;col+=ink*ink;}
 }else if(k==42){
   float s=42.36+Q.z;
   col=vec3(.284,.148,.0865)*(.84+.22*n);
   if(Q.x>11.9){
     col*=.55;s=9.;
     col=mix(col,vec3(.33,.012,.15)*(.72+.34*abs(v.x)+.2*n),smoothstep(26.,30.5,-Q.z));
   }
   col*=mix(.36+.3*(.5+.5*cos(s*4.2)),1.,smoothstep(5.5,8.6,s));
   if(abs(s-11.85)<.35){
     float f=1.-smoothstep(.12,.5,abs(dFdx(Q.x))+abs(dFdy(Q.x))+abs(dFdx(Q.z))+abs(dFdy(Q.z)));
     float stud=1.-smoothstep(.17,.25,length(fract(vec2(Q.x,s)*16.67)-.5));
     col=mix(col,vec3(.47,.43,.40),stud*f*step(.04,abs(s-11.85)));
   }
   col+=vec3(.004,.055,.27)*pow(abs(v.x),26.)*step(0.,s);
 }else if(k==43){
   // 56cm角の穴あき板。5×15mmの長穴を40mm間隔、半分ずらした二組で抜く。
   vec2 p=U*14.;
   vec2 a=abs(fract(p)-.5),b=abs(fract(p+.5)-.5);
   vec2 e=step(abs(U-.5),vec2(.47));
   float w=abs(dFdx(p.x))+abs(dFdy(p.x))+.012;
   float slot=min(length(vec2(a.x,max(a.y-.125,0.))),length(vec2(b.x,max(b.y-.125,0.)))+(1.-e.x*e.y));
   float hole=mix(1.-smoothstep(.0625-w*.5,.0625+w*.5,slot),.092,smoothstep(.34,.8,w));
   col=mix(C*(.60+.12*U.y),vec3(.045,.045,.043),hole);
 }else if(k==44){
   vec3 ink=texture2D(exhibit11,U).rgb;
   col=ink*ink*C;
 }else if(k==45){
   vec3 a=facing11();
   col=C*(.62+.23*a.y+.10*abs(a.x))*(.96+.08*n);
   col*=mix(vec3(1.),vec3(1.02,.97,1.05),smoothstep(1.6,3.6,Q.y));
 }else if(k==46){
   // 透明フィルムの傘。見る角度で色が移る。
   float a=abs(dot(facing11(),normalize(exhibitEye-Q)));
   float f=1.7*a+1.3*Q.y+.8*field11(vec2(Q.x+Q.z,Q.y)*11.);
   col=(vec3(.40,.45,.55)+vec3(.27,.25,.29)*cos(6.283*(f+vec3(0.,.33,.67))))*(.52+.48*a);
 }else if(k==29){
   col=mural11(v);
 }else if(k==30){
   col=texture2D(panels11,U).rgb;
   col=col*col*vec3(.83,.92,1.06)+vec3(.009,.008,.063);
 }else if(k==31){
   float r=length(v);
   if(r>1.)discard;
   float coast=v.x+.28*v.y+.32*(field11(v*3.45)-.51);
   float w=cloud11(v*8.1);
   col=mix(vec3(.013,.44,.89)+vec3(.67,1.,1.)*smoothstep(.39,.78,w),
      vec3(.034,.095,.039)*(.66+w)+vec3(.23,.17,.05)*w,smoothstep(.05,.078,coast));
   col+=vec3(.89,.73,.36)*exp(-46.*abs(.073-coast))+.52*pow(r,9.);
 }else if(k==32){
   float a=dot(normalize(exhibitEye-Q),vec3(.625,.63,.449));
   col=C*(.26+.69*abs(a))+.31*pow(abs(a),22.);
 }else if(k==8){
   float p=abs(v.y-v.x*.61);
   col=C*(.18+.92*field11(floor(U*vec2(9.,7.)))+.24*field11(v*4.));
   col+=vec3(.26,.36,.54)*exp(-p*9.);
 }else if(k==9){
   col*=.62+.26*cos(Q.x*1.46+Q.z*1.73)+.18*n;
 }
 if(exhibitClock>3.25&&exhibitClock<11.8&&abs(Q.x)<6.04&&abs(Q.z+29.37)<5.87)col=vapour11(col,exhibitEye,Q,exhibitClock);
 gl_FragColor=vec4(col,1.);
}`

const imagine=[4,4,760,144],dream=[1020,4,504,604]
function pictures(){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1024
  const c=pen(canvas.getContext('2d'),letters)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function text(s,x,y,size,color='#ffffff',w=990){
    c.font='bold '+size+'px Helvetica Neue, Hiragino Sans, sans-serif'
    c.fillStyle=color;c.fillText(s,x,y,w)
  }
  rect(0,0,1536,1024,'#060a17')
  c.shadowBlur=15;c.shadowColor='#a7cbff'
  text('Imagine!',68,114,127)
  c.shadowBlur=4
  text('想像してみよう！',771,84,29,'#ffffff',239)
  c.shadowBlur=0
  let seed=47
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  c.clearRect(1,161,1010,454)
  // 協会の映像236秒・240秒。月面に立つ2人は壁の図。地球を向いた背中と機器、腕の旗を描く。
  for(const s of [-1,1]){
    c.save()
    c.translate(s<0?84:258,166)
    if(s>0)c.scale(-1,1)
    function arc(x,y,rx,ry,col){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()
    }
    function piece(x,y,w,h,r,dark='#434958',bright='#fcf9f1'){
      const g=c.createLinearGradient(x,y,x+w,y+h*.05)
      for(const [pos,t] of [[0,dark],[.17,'#717786'],[.6,'#adb3bf'],[.96,bright],[1,'#788190']])g.addColorStop(pos,t)
      c.beginPath();c.roundRect(x,y,w,h,r)
      c.fillStyle=g;c.fill()
      c.strokeStyle='rgba(28,31,48,.35)';c.lineWidth=1.6;c.stroke()
    }
    for(const j of [-1,1]){
      c.save();c.translate(j*22,222);c.rotate(j*-.047+.021)
      piece(-21,-46,44,164,19)
      for(const y of [-25,4,20,44,57,65,70,82,97,106]){
        c.beginPath();c.moveTo(-19,y-3);c.quadraticCurveTo(6,y+8,21,y-3)
        c.lineWidth=1.8;c.strokeStyle='#30384c77';c.stroke()
      }
      piece(-21,97,44,76,7,'#41455a','#b5c1ca')
      piece(-22,153,52,26,6,'#232a38','#879596')
      rect(-21,173,49,5,'#1a2231')
      c.restore()
    }
    piece(-41,47,86,166,35)
    piece(-21,8,65,76,33)
    arc(28,42,21,23,'#274450');arc(27,38,20,20,'#151e2a')
    arc(40,34,6,15,'#419198');arc(43,31,2.5,10,'#eefafa')
    for(const j of [-1,1]){
      c.save();c.translate(j*35,73);c.rotate(-j*.23)
      piece(-18,0,38,84,18)
      for(const y of [12,20,25,45,53,59,73])rect(-15,y,29,1,'#46536777')
      rect(-17,47,34,6,'#323642');rect(-16,54,31,3,'#e0e6ef')
      if(j===1){
        rect(-6,20,23,16,'#eef3fa')
        if(s===-1)arc(5,28,6,6,'#b9233e')
        else{
          for(let n=0;n<=6;n++)rect(-6,20+n*2.33,23,1.28,'#b9233e')
          rect(-6,20,11,9,'#172b59')
        }
      }
      c.translate(0,77);c.rotate(.37*j)
      piece(-17,-10,35,78,17,'#262f3e','#a3afbf')
      for(let n=0;n<4;n++)rect(-15,n*6,30,2,'#25283a77')
      rect(-15,49,32,13,'#38415b')
      rect(-15,53,32,3,'#b63a43')
      piece(-13,60,27,35,11)
      arc(-11*j,69,5,10,'#a5b2ba')
      c.restore()
    }
    piece(-54,29,73,141,10,'#48515e','#c9d1df')
    rect(-49,39,56,124,'#47516457');rect(-48,111,55,1,'#4a5968')
    rect(-45,37,4,124,'#a23d4c')
    rect(-51,66,2,29,'#293646')
    arc(-28,56,10,10,'#2b4c70')
    c.font='600 6px Helvetica';c.fillStyle='#dce2ec';c.fillText('NASA',-36,58)
    /* 読めない行。文字に見せかけないため描かない（未確認） */
    c.restore()
  }
  // 月面解説の脇にある地図の白線と、写真の明暗の輪郭。
  c.save();c.translate(348,166);c.beginPath();c.rect(0,0,372,422);c.clip()
  c.fillStyle='#17191e';c.fillRect(0,0,372,422)
  c.lineWidth=4.2;c.strokeStyle='#e3dbc9'
  c.beginPath();c.arc(77,202,188,0,Math.PI*2);c.stroke()
  for(const [x,y,w,h,p]of [[80,160,72,60,0],[160,226,43,49,3],[92,279,51,46,9],[202,157,29,29,4]]){
    c.beginPath()
    for(let j=0;j<69;j++){
      const t=j*Math.PI/34,l=.9+.11*Math.cos(t*7+p)+.063*Math.sin(t*15+p)+.13*Math.sin(t*4)
      c.lineTo(x+w*l*Math.cos(t),y+h*l*Math.sin(t))
    }
    c.stroke()
  }
  arcDot(195,119)
  function arcDot(x,y){
    c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fillStyle='#fffad4';c.fill()
    c.beginPath();c.moveTo(x,y);c.lineTo(311,y+41);c.lineTo(372,y+41);c.stroke()
  }
  c.restore()
  for(const j of [0,1]){
    c.save();c.translate(727+141*j,166)
    rect(0,0,130,184,'#0a0b0e')
    for(let x=0;x<130;x++){
      const y=41+Math.sin(x*.04+j)*11
      rect(x,y,1,166-y,'#a49590')
      for(let t=0;t<15;t++)rect(x,y+Math.abs(Math.sin(t*45+x*12.7))*96,2,1,'#524b565f')
    }
    if(!j){
      polygon([[11,113],[26,112],[58,134],[100,157],[66,151]],'#181824')
      rect(49,36,26,61,'#c9b8ac');oval(72,46,13,17,'#eee8db')
      rect(60,57,24,52,'#f4ebdb')
      for(const x of [63,80])rect(x,103,10,35,'#e5dccc')
      rect(93,62,2,82,'#313244')
      polygon([[64,72],[95,88],[96,77],[68,62]],'#d5c5b6')
    }else{
      for(const t of [1,-1])polygon([[64,69],[64+t*52,125],[64+t*38,124]],'#373445')
      rect(34,53,61,32,'#b9794e');rect(51,34,29,25,'#f3e3c7');rect(71,23,2,18,'#ada19b')
      rect(86,49,7,56,'#efede1')
    }
    c.restore()
  }
  for(let j=0;j<4;j++){
    // 秒読みの盤。来場者の写真で「T - MINUS」「分 MINUTES」「秒 SECONDS」と右上の欠けた形を確かめた。
    const x=726+136*(j%2),y=367+116*(j>>1)
    rect(x,y,136,116,'#17538e')
    c.font='bold 9px Arial';c.fillStyle='#ebffff';c.fillText('T - MINUS',x+22,y+15)
    c.font='bold 41px Menlo, monospace';c.fillText('00:0'+(4-j),x+7,y+60,122)
    c.fillStyle='#7fe6ff';c.font='bold 8px "Hiragino Sans",sans-serif';c.fillText('分',x+16,y+78);c.fillText('秒',x+78,y+78)
    c.font='bold 6px Arial';c.fillText('MINUTES',x+28,y+77.5);c.fillText('SECONDS',x+90,y+77.5)
  }
  rect(1020,4,504,604,'#fff2d7')
  rect(1034,16,476,571,'#aa1d36')
  const g=c.createLinearGradient(0,22,0,426)
  g.addColorStop(0,'#ffe08f');g.addColorStop(1,'#fc9959')
  rect(1034,16,476,410,g)
  function oval(x,y,w,h,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
  }
  // 参加案内の棚、瓶、エプロンと店先。判読できた題字だけを置く。
  for(const side of [-1,1]){
    const a=side<0?1042:1330
    rect(a,133,169,10,'#b87169')
    for(let j=0;j<5;j++){
      const x=a+j*34,y=55+23*(j%2)
      rect(x+9,y-14,10,24,'#a94650')
      rect(x+2,y+5,26,128-y,['#d68356','#e8ab81','#ae3f56'][j%3])
      rect(x+4,y+18,22,20,'#ffe7bc')
    }
  }
  oval(1273,88,45,53,'#653353')
  oval(1273,101,40,47,'#ea9159')
  oval(1274,123,11,3,'#923844')
  rect(1258,141,31,32,'#d87151')
  oval(1274,242,99,88,'#ee9a39')
  rect(1216,169,7,56,'#ae614d');rect(1321,169,7,56,'#ae614d')
  polygon([[1211,211],[1332,211],[1349,382],[1191,382]],'#ffcc54')
  for(const j of [-1,1])oval(1273+j*17,99,5,4,'#693c44')
  oval(1268,308,105,19,'#dc7646')
  rect(1035,377,475,26,'#aa5451')
  for(const j of [0,1])rect(1393+j*49,297+j*25,51,78-j*25,'#ffe4be')
  c.save();c.translate(1461,258);c.rotate(.42)
  for(let j=0;j<13;j++)rect(-23,j*5,48,5,j%2?'#fff7df':'#bf4550')
  rect(-23,0,24,32,'#343768');c.restore()
  text('CREATE',1047,503,80,'#ffffff',302);text('夢を創ろう',1355,490,25)
  text('YOUR DREAM',1047,568,71,'#ffffff',447)
  // 五面にまたがる旅行展示。現地の映像の代替として都市の輪郭を静止表示。
  const sky=c.createLinearGradient(0,620,0,1024)
  for(const [t,v]of [[0,'#b8dcf1'],[.38,'#ffe7ce'],[.75,'#cd709e'],[1,'#8d637e']])sky.addColorStop(t,v)
  rect(0,620,1536,404,sky)
  for(let j=0;j<3;j++)for(let u=-10;u<1536;){
    const w=7+rand()*26,h=19+rand()**3*151
    rect(u,916-h+j*22,w,h,['#cc8195','#a75c88','#724971'][j])
    for(let q=4;q<w-2;q+=4)for(let r=6;r<h;r+=6)
      if(rand()>.72)rect(u+q,916-h+j*22+r,1.9,2.6,'#ffd7ad')
    u+=w
  }
  for(let j=0;j<800;j++)rect(rand()*1536,964+rand()*58,rand()*37,1,'#eba9b677')
  // 協会89秒で中央面に見える自由の女神の背面、トーチと地名。
  function polygon(a,c0){
    c.fillStyle=c0;c.beginPath()
    for(const [x,y]of a)c.lineTo(x,y)
    c.closePath();c.fill()
  }
  const dusk=c.createLinearGradient(628,824,712,956)
  dusk.addColorStop(0,'#a9326a');dusk.addColorStop(1,'#6d5491')
  polygon([[609,1022],[613,870],[635,857],[643,831],[655,831],[659,855],[681,864],[696,797],[723,726],[732,727],[711,821],[693,884],[708,1004],[719,1022]],dusk)
  polygon([[638,834],[616,821],[642,827],[632,803],[649,822],[656,801],[659,825],[681,813],[660,834]],'#9e3567')
  polygon([[722,731],[714,715],[739,715],[732,731]],'#924263')
  polygon([[719,713],[715,693],[725,699],[727,685],[737,701],[732,713]],'#ef8d45')
  text('New York City, New York',715,952,10,'#fffafa',113)
  text('ニューヨーク市、ニューヨーク州',715,966,8,'#fffafa',113)
  // 写真壁。245秒付近の集合写真の大まかな色と輪郭まで。個々の人物の特定はしない。
  for(let i=0;i<3;i++){
    const x=772+i*80
    rect(x,100,77,49,['#eccca1','#cabcc5','#e4a07d'][i])
    for(let k=0;k<6;k++)rect(x+k*13,101,3,31,k%2?'#996753':'#fff4dd')
    for(let j=0;j<3+i;j++){
      const a=x+11+(j+.1)*56/(i+2),b=111+6*((j+i)%3)
      oval(a,b,4,6,'#be845e')
      oval(a,b-3,4.3,2.92,'#5c4041')
      rect(a-6,b+6,13,141-b,j%2?'#45486a':'#252c45')
      polygon([[a-4,b+6],[a+4,b+6],[a,b+20]],'#f7f0e8')
      rect(a-1,b+7,2,7,i%2?'#479bea':'#cc5356')
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  return map
}
// 1階右棟の表示と商品。読めない行は長さと濃さだけの線、二次元コードは枠だけにする。
// 星形のキャラクター、ミャクミャク、各ロゴは描かない。
const tags=[
  ['Typhoon Umbrella','傘 （タイフーン）','9,900yen'],['Rainbow Umbrella','傘 （虹色）','4,800yen'],
  ['Furoshiki Cloth','風呂敷','4,500yen'],['Pins','ピンバッジ','1,250yen'],['Fridge Magnet','マグネット','1,600yen'],[]
]
const label=i=>[992+i%3*180,2+Math.floor(i/3)*108,176,104]
const goodbye=[0,0,985,262],sayonara=[0,264,985,262],guide=[0,530,741,262],plain=[372,536,4,4]
const cloth=[992,220,268,268],bag=[1264,220,268,268],towel=[992,492,268,268]
const magnet=[1264,492,102,138],pin=[1370,492,80,106],sticker=[1454,492,78,118],limit=[1264,634,268,80]
const stamp=[0,796,158,224],nft=[162,796,176,224]
function goods(){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1024
  const c=pen(canvas.getContext('2d'),letters)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function text(s,x,y,size,color,align='left',weight='bold',w=990){
    c.font=weight+' '+size+'px Helvetica Neue, Hiragino Sans, sans-serif'
    c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y,w)
  }
  function shape(a,color){
    c.fillStyle=color;c.beginPath();for(const q of a)c.lineTo(...q)
    c.closePath();c.fill()
  }
  // 館の立体マーク。上辺が平らな六角形を、一点を共有して三つ並べる。
  function cube(x,y,r,color,w){
    c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round'
    const at=(i,a=x,b=y)=>[a+r*Math.cos(i*Math.PI/3),b+r*Math.sin(i*Math.PI/3)]
    c.beginPath()
    for(let i=0;i<7;i++)c.lineTo(...at(i))
    for(const i of [0,2,4]){c.moveTo(x,y);c.lineTo(...at(i))}
    c.stroke()
  }
  function trio(x,y,r){
    for(const a of [-60,60,180])cubeFrom(x+r*Math.cos(a*Math.PI/180),y+r*Math.sin(a*Math.PI/180),r,a+180)
  }
  function cubeFrom(x,y,r,a){
    c.strokeStyle='#fff';c.lineWidth=7;c.lineJoin='round';c.beginPath()
    for(let i=0;i<7;i++)c.lineTo(x+r*Math.cos(i*tau/6),y+r*Math.sin(i*tau/6))
    for(let i=0;i<3;i++){
      const b=a*Math.PI/180+i*tau/3
      c.moveTo(x,y);c.lineTo(x+r*Math.cos(b),y+r*Math.sin(b))
    }
    c.stroke()
  }
  function code(x,y,w,color){
    rect(x,y,w,w,color)
    c.strokeStyle='#30343c';c.lineWidth=Math.max(1,w*.035)
    for(const [a,b]of [[.08,.08],[.70,.08],[.08,.70]])c.strokeRect(x+a*w,y+b*w,w*.22,w*.22)
  }
  rect(0,0,1536,1024,'#000')
  // 協会251秒を壁に直した図から。左の壁は英語、向かいは日本語で、マークの向きは同じ。
  trio(170,130,75)
  text('Goodbye!',314,148,143,'#fff','left','900',672)
  text('Thank you for visiting the USA Pavilion',304,200,14,'#b9bccb','left','500')
  rect(562,191,276,7,'#555a6c')
  text('create together with your',304,223,14,'#b9bccb','left','500');rect(470,214,370,7,'#555a6c')
  text('learn more.',304,246,14,'#b9bccb','left','500')
  code(878,188,62,'#9da3b8')
  trio(828,394,75)
  text('さようなら！',8,412,118,'#fff','left','900',668)
  rect(14,457,170,8,'#555a6c');text('をご訪問いただきありがとうございました。',188,466,14,'#b9bccb','left','500')
  rect(14,480,120,8,'#555a6c');text('一緒に何を創り出せるか想像してみよう！',138,489,14,'#b9bccb','left','500')
  rect(14,503,150,8,'#555a6c');text('QRコードをスキャンしてください。',168,512,14,'#b9bccb','left','500')
  code(610,452,62,'#9da3b8')
  // 2025年5月の来場記の案内壁。左の開き戸が出口、右が売場。
  rect(...guide,'#1b2433')
  for(const j of [-1,1])for(let i=0;i<3;i++){
    const x=j<0?-22+i*35:611+i*34,q=j<0?-38:39
    shape([[x+(j<0?46:0),547],[x+(j<0?65:19),547],[x+(j<0?27:58),656],[x+(j<0?65:19),765],[x+(j<0?46:0),765],[x+(j<0?8:39),656]],'#1083d0')
  }
  text('EXIT',227,594,54,'#fff','center','900');text('PASSPORT STAMP',225,624,27,'#fff','center','bold',246)
  text('& RESTAURANT',226,656,27,'#fff','center','bold',211)
  text('出口およびパスポー',223,718,26,'#fff','center','bold',240);text('トスタンプ',226,749,26,'#fff','center','bold',132)
  text('GIFT',519,619,52,'#fff','center','900',122);text('SHOP',517,670,52,'#fff','center','900',152)
  text('ショップ',520,726,25,'#fff','center','bold',100)
  for(let i=0;i<tags.length;i++){
    const [x,y,w,h]=label(i),[name,ja,price]=tags[i]
    rect(x,y,w,h,'#f4f4f6')
    cube(x+70,y+17,11,'#20242f',1.8);text('USA',x+87,y+22,15,'#20242f','left','900')
    if(!name){rect(x+42,y+43,92,6,'#a2a4ac');rect(x+58,y+59,60,6,'#a2a4ac');rect(x+55,y+84,66,8,'#85888f');continue}
    text(name,x+w/2,y+46,15,'#20242f','center','bold',160);text(ja,x+w/2,y+64,13,'#20242f','center','bold',150)
    rect(x+22,y+72,w-44,1,'#8d9098');text(price,x+w/2,y+93,18,'#20242f','center','bold',130)
  }
  // 風呂敷の青海波。
  c.save();c.beginPath();c.rect(...cloth);c.clip()
  rect(...cloth,'#223a72');c.lineWidth=1.5
  for(let j=0;j<21;j++)for(let i=-1;i<11;i++){
    const x=992+i*28+(j%2)*14,y=220+j*14
    c.fillStyle='#223a72';c.beginPath();c.arc(x,y+14,14,Math.PI,tau);c.fill()
    c.strokeStyle='#4c69a8'
    for(const r of [13,9,5]){c.beginPath();c.arc(x,y+14,r,Math.PI,tau);c.stroke()}
  }
  rect(992,482,268,6,'#c2354b');c.restore()
  // 折り畳み袋。赤から青への移り変わりと、繰り返しの OSAKA。
  const g=c.createLinearGradient(1264,220,1330,488)
  for(const [t,v]of [[0,'#e05648'],[.42,'#d2606c'],[.7,'#7fa4d6'],[1,'#2f6fbf']])g.addColorStop(t,v)
  c.fillStyle=g;c.fillRect(...bag)
  for(let i=0;i<4;i++)text('OSAKA',1398,282+i*62,66,'#1d2b52','center','900',250)
  // 手ぬぐいの色面。隅の丸い印は未再現。
  for(const [x,y,w,h,a,b]of [[0,0,268,268,'#1b2f6d','#16204d'],[0,48,92,120,'#1f86c8','#1b4b9a'],[92,18,96,36,'#d8393f','#e2604c'],[118,72,74,42,'#c3323f','#d9473f'],[192,42,76,118,'#2a93cf','#1d5cab'],[0,190,120,78,'#2169b5','#1c2f70'],[126,168,142,100,'#c42f3d','#e0493c']]){
    const q=c.createLinearGradient(992+x,492+y,992+x+w,492+y+h);q.addColorStop(0,a);q.addColorStop(1,b)
    c.fillStyle=q;c.fillRect(992+x,492+y,w,h)
  }
  // 台紙。キャラクターの付いた商品部分は空ける。
  for(const [x,y,w,h]of [magnet,sticker]){
    const top=y+(x===1454?26:0),q=c.createLinearGradient(x,top,x+w,y+h)
    q.addColorStop(0,'#a9acba');q.addColorStop(.5,'#c9cbd4');q.addColorStop(1,'#8e92a6')
    c.fillStyle=q;c.fillRect(x,y,w,h)
    if(top>y)rect(x,y,w,26,'#d9dade')
    rect(x,top,w,h*.32,'#171d31');cube(x+w*.34,top+h*.16,w*.085,'#fff',1.4);text('USA',x+w*.48,top+h*.2,w*.16,'#fff','left','900')
  }
  rect(...pin,'#151b30');rect(1370,492,3,106,'#2f79c9');rect(1447,492,3,106,'#c23546');rect(1370,594,80,4,'#2f79c9')
  cube(1384,584,6,'#fff',1);text('USA',1393,588,9,'#fff','left','900')
  rect(...limit,'#f4f4f6');rect(1302,656,192,9,'#a2a4ac');text('per customer',1398,694,22,'#30343c','center','bold')
  // 台上の札。スタンプの絵と読み取り用の図は入れない。
  rect(...stamp,'#f5f5f7');shape([[0,960],[36,1020],[0,1020]],'#1477c4');shape([[118,796],[158,796],[158,884]],'#e0322f')
  shape([[158,900],[158,1020],[128,1020]],'#1477c4')
  rect(22,850,114,18,'#1b8f55');c.strokeStyle='#30343c';c.lineWidth=1.4;c.strokeRect(22,850,114,46)
  text('P11',79,864,13,'#fff','center');text('アメリカ館',79,883,14,'#20242f','center');text('USA Pavilion',79,893,8,'#20242f','center')
  c.strokeStyle='#d34a4a';c.lineWidth=2;c.beginPath();c.arc(79,952,41,0,tau);c.stroke()
  rect(...nft,'#1a5fae');text('スタンプをNFTで',170,828,19,'#fff','left','bold',160);text('もらおう！',170,850,19,'#fff')
  code(190,862,120,'#eceef2');text('Get the stamp as NFT!',250,1006,16,'#fff','center','bold',160)
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  return map
}
const navy=0x15183c,blue=0x3858ff,white=0xe9f5ff,steel=0x6e738f,red=0xf52951,black=0x090b18
const point=(x,y,d)=>[x,y,-d]
const tau=2*Math.PI
function ring(p,pos,rad,col,w=.023,k=1,n=40){
  let a=pos(rad,0)
  for(let j=1;j<=n;j++){
    const b=pos(rad*Math.cos(tau*j/n),rad*Math.sin(tau*j/n))
    p.beam(a,b,w,col,k,4)
    a=b
  }
}
function panel(p,f,w,h,k=0,col=white,area){
  p.quad(f(-w/2,-h/2),f(w/2,-h/2),f(w/2,h/2),f(-w/2,h/2),col,k,area)
}
// 1階右棟の [床,壁] の材質と [床,壁,天井] の色。
const ramp=[42,40,white,navy,black],walk=[42,40,white,navy,0x212029]
const skin={
  '下り奥':ramp,'下り':ramp,'先端':[2,40,0x23233f,black,black],'写真':walk,'別れ':walk,
  '広間':[42,3,white,0x1b1f33,0x212029],'売店':[45,45,0x72686a,0xefecee,0x212029]
}
function lining(p,r){
  const {id,a,b,left,right,floor,h}=r,own=skin[id]
  const v=(x,d,t)=>[x,floor(x,d)+t,d]
  const dark=['旅','交流','回廊','横断','出口','参加'].includes(id)
  const wallCol=own?own[3]:dark?0x2a2533:id==='革新'?0x222666:navy
  for(const dy of [0,h])p.quad(v(left(a),a,dy),v(right(a),a,dy),v(right(b),b,dy),v(left(b),b,dy),own?own[dy?4:2]:dy?black:dark?0x644858:0x363872,dy?0:own?own[0]:id==='打上げ'?17:id==='参加'?19:id==='右舷'?20:id==='宇宙'?21:id==='革新'?25:2)
  for(const gap of [false,true])for(const [x,d,u,e,face] of gap?r.gaps:r.walls){
    // 続いた通路の継ぎ目に垂れ壁は無い。案内壁の前だけ高さ2.08mの開口。
    const lo=gap?own&&x>7.24&&d<60?face%2===0&&d===gate?2.08:h:Math.min(h,2.57):0
    if(lo===h)continue
    // 掲示の裏に残る二室共通の壁面を1mmずつ室内側へ寄せる。
    const dx=face===1?-.001:face===3?.001:0,dz=face===0?.001:face===2?-.001:0
    const A=(y)=>v(x+dx,d+dz,y),B=(y)=>v(u+dx,e+dz,y)
    p.quad(A(lo),B(lo),B(h),A(h),wallCol,own?own[1]:id==='導入'?39:id==='参加'?22:id==='右舷'?23:id==='宇宙'?24:id==='革新'?26:3)
    if(gap||own&&(id==='広間'||id==='売店'||Math.hypot(u-x,e-d)<.25))continue
    const line=(j,col,w,t=1)=>{
      const z=(a)=>[a[0]+dx*31,a[1],a[2]+dz*31]
      p.beam(z(A(j)),z(B(j)),w,col,t,4)
    }
    if(id!=='打上げ'&&id!=='旅'&&id!=='月')line(.042,id==='交流'?white:own===walk?0x9cd7f6:blue,.012)
    if(h<3&&id!=='導入'){
      line(.87,steel,.034,0)
      if(id==='入口'||id==='連絡'||id==='右舷'||own===ramp)line(h-.066,blue,.015)
    }
  }
}
function corridor(p,r){
  const {left,right,a,b,h,id,floor}=r
  const tunnel=id==='導入',hex=id==='交流',photos=id==='参加'
  if(tunnel){
    panel(p,(u,v)=>[-9.575,2.63+v,41.19-u],1.64,.31,4,white,imagine)
    panel(p,(u,v)=>[-11.816,2.63+v,41.19+u],1.91,.38,4,white,[768,47,246,48])
    entryLights(p,panel)
    return
  }
  const count=Math.floor((b-a)/2.15)
  for(let i=0;i<count;i++){
    const d=a+(i+.5)*(b-a)/count,x=(left(d)+right(d))*.5,y=floor(x,d)
    if(photos)for(const s of [-1,1]){
      const side=s>0?right:left
      const wall=(z,h)=>[side(z)-s*.044,floor(side(z),z)+h,z]
      const start=a+i*(b-a)/count,end=start+(b-a)/count
      p.beam(wall(start,h-.33),wall(end,h-.33),.018,0x96877b,0,4)
    }
    if(hex&&i%3===0){
      for(const j of [-1,1]){
        const t=j*((right(d)-left(d))*.5-.049)
        const front=(height,off)=>[x+t-off*j,y+height,d-.043]
        for(const v of [0,h]){
          p.beam(front(v,.0),front(1.28,.037),.044,black,0,4)
          p.beam(front(v,.027),front(1.28,.066),.021,0xfff0df,1,4)
        }
      }
      p.box(x,y+.015,d-.036,right(d)-left(d),.018,.086,0xfff5e2,1)
    }
    if(hex&&i%3===1){
      const y0=y+h-.505
      for(const s of [-1,1]){
        p.beam([x+s*.243,y0+.28,d],[x+s*.243,y+h,d],.014,0x9d2433)
        p.beam([x+s*.243,y+h-.019,d],[x+s*.243,y+h,d],.044,0xb72533)
      }
      p.box(x,y0,d,1.019,.632,.245,0xb32039)
      p.box(x,y0,d-.124,.916,.502,.015,black)
      panel(p,(u,v)=>[x+u,y0+v,d-.133],.887,.486,4,white,[853,101,75,47])
      panel(p,(u,v)=>[x-u,y0+v,d+.125],.887,.486,4,white,[853,101,75,47])
    }
    if(photos)for(const s of [-1,1]){
      p.beam([x+s*.11,y+h-.2,d],[x+s*.129,y+h-.237,d],.047,0xffe0aa,1)
    }
    if(!hex){
      p.box(x,y+h-.045,d,.075,.064,.74,black)
      for(const s of [-1,1])p.beam([x,y+h-.04,d],[x+s*.11,y+h-.2,d],.053,steel)
    }
    for(const s of [-1,1]){
      const side=s>0?right:left
      const F=(u,v)=>[side(d-s*u)-s*.067,y+1.56+v,d-s*u]
      if(hex){
        // 実写26秒の黒い小口、厚みの違う六角パネル、横の説明。写真の色と構図は概略。
        const shift=i%2?1:-1
        for(const [u,v,r]of [[-.268,0,.612],[.374,.315*shift,.266],[.477,-.212*shift,.313],[.916,-.169*shift,.182]]){
          const at=(a,b)=>F(u+a,v+b)
          for(let j=0;j<6;j++){
            const vertex=(n,off)=>{
              const t=tau*n/6,z=at(r*Math.cos(t),r*Math.sin(t))
              z[0]+=s*off
              return z
            }
            p.quad(vertex(j,0),vertex(j+1,0),vertex(j+1,.067),vertex(j,.067),black)
          }
          panel(p,at,r*2,r*1.732,37,[((i+3+s+(u<0?1:0))%3),r,s])
        }
        for(let l=0;l<3;l++){
          const w=l===2?.265:.367,k=.338*shift-.034*l
          p.beam(F(.654,k),F(.654+w,k),.005,0x9baeb6,0,4)
        }
      }else if(photos||id==='回廊'){
        panel(p,(u,v)=>F(u,v+((i+s)%2?.22:-.19)),.91,.59,4,white,[773+80*((i+s+3)%3),101,75,47])
      }
    }
  }
}
function innovation(p){
  const cx=-12,cz=71.1
  panel(p,(u,v)=>[-15.272+u,5.414+v,72.416],1.187,1.183,30,white,[14,539,484,477])
  portals(p,ring,panel)
  ring(p,(u,v)=>[cx+u,3.741,cz+v],1.64,0x604bf6,.019,1,40)
  for(let i=0;i<18;i++){
    const arc=(n,h,r=1.66)=>[cx-r*Math.cos(Math.PI*n/18),3.7+h,cz-r*Math.sin(Math.PI*n/18)]
    p.quad(arc(i,0),arc(i+1,0),arc(i+1,.72),arc(i,.72),0x3b44af,26)
    p.quad(arc(i,.72),arc(i+1,.72),arc(i+1,.72,0),arc(i,.72,0),0xc0bdf5)
    for(const h of [.75,1.07,1.36,1.68])p.beam(arc(i,h),arc(i+1,h),.026,steel)
    if(i%3===0)p.beam(arc(i,.72),arc(i,1.68),.034,steel)
  }
  for(let j=1;j<10;j++){
    const a=j*Math.PI/10
    p.beam([cx+1.66*Math.cos(a),4.04,cz-1.66*Math.sin(a)],[cx+1.686*Math.cos(a),4.04,cz-1.686*Math.sin(a)],.043,black,0,9)
  }
}
function travel(p){
  const arc=screens
  for(let i=0;i<5;i++){
    const [x,d]=arc[i],[u,e]=arc[i+1]
    const face=(v,y,bar=false)=>{
      const a=x+(u-x)*v,b=d+(e-d)*v
      const [px,pd]=bar?rail(a,b):[a,b]
      return [px,3.7+y,pd]
    }
    p.quad(face(.012,1.04),face(.988,1.04),face(.988,4.69),face(.012,4.69),white,4,[4+306*i,622,304,398])
    canopy(p,face,rail,i)
    for(let j=0;j<4;j++)p.beam(face(0,.075+.106*j),face(1,.075+.106*j),.046,0x4c3f4b,0,4)
    for(const v of [0,.5,1])p.beam(face(v,0,true),face(v,1,true),.039,black)
    for(const h of [.194,.33,.466,.602,.738,.874,1.01])p.beam(face(0,h,true),face(1,h,true),h>1?.029:.011,h>1?steel:black)
  }
}
function space(p){
  const y=5.05
  for(const s of [1,-1]){
    const x=s<0?-12.39:-4.1,col=s<0?0x498fff:red
    const at=(v,h)=>[x-(s>0?.69*(2.59-v)/5.55:0),5.7+h,59.26+v]
    for(const [a,h,b,k,c] of [[-2.63,-.32,-1.57,-.32,-.12],[-2.02,.33,-1.46,.01,.31],[-2.59,.8,-1.044,1.114,2.45],[-2.6,1.49,-.58,1.21,1.88],[-1.66,2.01,-1,2.34,.46],[-.15,2.34,.22,1.87,2.44],[.82,-.41,1.19,.0,2.55],[.612,.372,1.31,.372,2.55]]){
      const tint=h<1.12&&h>.67?0x5dd8ff:col
      const bend=b+Math.abs(h-k)
      p.beam(at(a,h),at(b,h),.012,tint,1)
      if(k!==h)p.beam(at(b,h),at(bend,k),.012,tint,1)
      p.beam(at(bend,k),at(c,k),.012,tint,1)
      p.globe(...at(c,k),.036,tint,1,6)
    }
    for(const [a,h] of [[1.62,2.345],[-1.944,1.793]]){
      const turn=i=>at(a+.164*Math.sign(Math.cos(i*tau/20))+.141*Math.cos(i*tau/20),h+.107*Math.sin(i*tau/20))
      for(let i=0;i<20;i++)p.beam(turn(i),turn(i+1),.009,col,1,4)
    }
  }
  const x=-8.09,d=59.04
  observation(p,ring,panel)
  webbhall(p,ring,panel)
  const px=-5.8,pz=57.12
  p.box(px,5.19,pz,1.18,.56,1.11,0x282548)
  p.beam([px,5.36,pz],[px,7.62,pz],.208,0xb0471f,27,24)
  for(const s of [-1,1]){
    p.beam([px+s*.284,5.41,pz],[px+s*.284,7.06,pz],.083,white,27,14)
    p.globe(px+s*.284,7.04,pz,.083,white,27,12,2.61)
  }
  p.globe(px,7.64,pz,.208,white,27,18,1.31)
  p.beam([px,7.65,pz],[px,8.43,pz],.115,white,27,18)
  p.globe(px,8.43,pz,.115,white,27,12,2.23)
  p.beam([px,8.52,pz],[px,8.94,pz],.026,white)
  const f=(u,v)=>[-8.49-u,y+2.12+v,56.38]
  // 公式360度の139〜154秒。壁面の映像に沿った青い矢印、吊り輪、展示台。
  panel(p,f,3.79,2.89,28)
  for(const [X,D,R]of [[x,d,.8],[px,pz,.64]]){
    p.beam([X,D<58.?9.035:8.73,D],[X,D<58.?9.17:8.86,D],R,0x272056,0,24)
    ring(p,(a,b)=>[X+a,D<58.?9.016:8.706,D+b],R*.87,0x7064ff,.034,1,32)
    p.beam([X,D<58.?9.17:8.86,D],[X,9.51,D],.067,black,0,6)
    ring(p,(a,b)=>[X+a,(D<58.?5.47:5.655),D+b],R*.97,0x80b3ff,.018,1,28)
  }
  for(const h of [5.64,8.62])p.beam([-10.4,h,56.35],[-6.58,h,56.35],.036,0x3a2457,0,6)
  p.beam([px,5.38,pz],[px,5.475,pz],.642,0x303161,0,28)
  for(let i=0;i<4;i++){
    const H=5.567+i*.177
    ring(p,(a,b)=>[px+a,H,pz+b],.213,0x8e351d,.012,27,22)
  }
  for(let j=-1;j<=1;j++){
    const X=-11.1+j*.18
    p.box(X,5.31,61.817,.11,.10,.064,0x6293fd,1)
  }
  // 月の面を横目に進む通路
  const edge=(u,y)=>[-12.339,y+6.61,58.38-u]
  panel(p,edge,1.53,2.68,7)
}
function launch(p){
  const d=29.37
  for(const r of [.78,2.16,3.91]){
    ring(p,(u,v)=>[u,5.067,d+v],r,r===3.91?0x9780f7:white,.031,15,72)
  }
  for(const s of [-1,1]){
    const side=(u,v)=>[s*5.82,10.61+v,d-1.52-s*u]
    panel(p,side,6.62,9.71,6)
    const cross=(u,v)=>[s*u,10.61+v,d+s*5.59]
    panel(p,cross,6.68,9.71,6)
    for(const j of [-1,1]){
      const x=3.52*j,z=d+3.47*s
      for(const r of [.44,.76,1.16])ring(p,(u,v)=>[x+u,15.42+r*.21,z+v],r,steel,.039,0,20)
      for(let k=0;k<21;k++){
        const y=5.54+k*.466
        p.beam([j*3.42,y,d+s*5.6],[j*5.66,y,d+s*(s>0&&k<6?5.6:3.51)],.087,0x292039,16,6)
      }
    }
  }
  panel(p,(u,v)=>[u,15.67,d+v],7.02,7.02,10)
}
// 協会245・249秒。両壁に10枚ずつ、中心の高さは1.48mと1.90mが交互。写真の内容は既設の概略図を使う。
function passage(p,r){
  const {left,right,floor,h}=r,mid=d=>(left(d)+right(d))/2
  const up=(x,d,t)=>[x,floor(x,d)+t,d]
  p.beam(up(mid(25.2),25.2,h-.03),up(mid(33.05),33.05,h-.03),.021,black,0,4)
  for(let i=0;i<10;i++){
    const d=32.39-.74*i,x=mid(d),y=floor(x,d)
    for(const s of [-1,1]){
      const at=(u,v,off=.032)=>{const e=d-s*u;return [(s>0?right(e):left(e))-s*off,y+(i%2?1.9:1.48)+v,e]}
      panel(p,at,.62,.45,4,white,[773+80*((2*i+s+1)%3),101,75,47])
      for(const [a,b,u,v]of [[-.31,-.225,.31,-.225],[.31,-.225,.31,.225],[.31,.225,-.31,.225],[-.31,.225,-.31,-.225]])
        p.quad(at(a,b,.002),at(u,v,.002),at(u,v),at(a,b),0x1b1a20)
      const z=d-.13*s
      p.beam([x+s*.02,y+h-.08,z],[x+s*.115,y+h-.2,z],.04,black,0,8)
      p.beam([x+s*.116,y+h-.201,z],[x+s*.12,y+h-.206,z],.033,0xfff0d6,1,8)
    }
  }
  // 天井際の吹出口、灰色の機器、売店側の手すり下に並ぶ丸い換気口。
  for(const d of [29.26,32.66])for(const s of [-1,1]){
    const at=(u,e)=>up((s>0?right(e):left(e))-s*u,e,h-.004)
    const a=d-.75,b=Math.min(d+.75,33.09)
    p.quad(at(.16,a),at(.33,a),at(.33,b),at(.16,b),0x030305)
  }
  p.box(mid(28.86)-.46,floor(9,28.86)+h-.075,28.86,.29,.15,.26,0x5a5553)
  for(const s of [14.5,14.8,15.15,15.4]){
    const d=gate-s
    p.beam(up(right(d)-.001,d,.69),up(right(d)-.014,d,.69),.075,0x24232c,0,12)
  }
}
// 別れの表示。協会251秒の左右の壁。
function farewell(p,{left,right}){
  for(const s of [-1,1])panel(p,(u,v)=>{
    const d=34.125-s*u
    return [(s>0?right(d):left(d))-s*.012,2.512+v,d]
  },2.167,.576,41,white,s>0?sayonara:goodbye)
}
// 開口の先の案内壁と台。壁の上のキャラクターは描かない。
function crossing(p){
  const wood=0x3d322d,back=rear-.012
  for(const x of [7.27,9.28])p.box(x,2.225,gate,.06,2.13,.16,wood)
  p.box(8.275,3.265,gate,1.95,.05,.16,wood)
  const wall=(x,y,off=0)=>[x,1.16+y,back-off],light=[.9,.9,.9]
  p.quad(wall(7.24,0),wall(9.15,0),wall(9.15,2.81),wall(7.24,2.81),light,44,plain)
  panel(p,(u,v)=>wall(7.87+u,1.29+v,.004),1.26,.4455,44,light,guide)
  for(const x of [7.40,8.25,9.1])p.quad(wall(x,0,.006),wall(x+.004,0,.006),wall(x+.004,2.81,.006),wall(x,2.81,.006),0x59606e)
  p.quad(wall(7.90,.02,.008),wall(8.06,.02,.008),wall(8.62,.66,.008),wall(8.47,.74,.008),0xe22a48)
  p.quad(wall(8.13,.02,.008),wall(8.145,.02,.008),wall(8.725,.68,.008),wall(8.71,.69,.008),0xe22a48)
  const [a,b,d,e]=table
  p.box((a+b)/2,1.56,(d+e)/2,b-a,.8,e-d,0x31537b,45)
  for(const [x,w,h,area]of [[7.46,.21,.268,nft],[7.857,.21,.297,stamp]])
    panel(p,(u,v)=>[x+u,1.97+h/2+v,44.89+.2*v],w,h,44,[.86,.86,.86],area)
}
// 来場記の売場。棚は幅60・奥行40cmの白い箱を上下に重ねた高さ1.8m、穴あき板は56cm角。
function shop(p){
  const shell=0xf4f5f5,peg=[.79,.785,.76],paper=[.84,.84,.84],oak=0xb98d62,film=0x1c2749
  for(const [row,s]of shelves.entries()){
    const at=(u,h,v)=>{const [x,d]=s.at(u,v);return [x,1.16+h,d]}
    function slab(a,b,c,d,e,f,col=shell,k=45){
      p.quad(at(a,c,f),at(b,c,f),at(b,d,f),at(a,d,f),col,k)
      p.quad(at(a,c,e),at(a,c,f),at(a,d,f),at(a,d,e),col,k)
      p.quad(at(b,c,f),at(b,c,e),at(b,d,e),at(b,d,f),col,k)
      p.quad(at(a,d,f),at(b,d,f),at(b,d,e),at(a,d,e),col,k)
      p.quad(at(a,c,e),at(b,c,e),at(b,c,f),at(a,c,f),col,k)
    }
    const card=(u,h,v,w,t,area,light=paper,lean=0)=>panel(p,(a,b)=>at(u+a,h+b,v-lean*b),w,t,44,light,area)
    const hook=(u,h,v=.07,l=.09)=>p.beam(at(u,h,v),at(u,h+.008,v+l),.0025,white,0,4)
    // 台紙の束。手前の一枚と、後ろに重なる厚み。
    const bundle=(u,h,w,t,area,l=.07)=>{
      hook(u,h+t/2-.012);slab(u-w/2,u+w/2,h-t/2,h+t/2,.075,.07+l,0x20263c,0)
      card(u,h,.073+l,w,t,area)
    }
    const stack=(u,h,w,n,col=film)=>{for(let j=0;j<n;j++)slab(u-w/2+(j%2)*.008,u+w/2-(j%3)*.006,h+j*.026,h+j*.026+.021,.07,.31-(j%2)*.012,j%4===3?0x5b6684:col,45)}
    const price=(u,h,v,i)=>card(u,h+.026,v,.088,.052,label(i),paper,.3)
    const hanger=(u,h,v,w)=>{p.beam(at(u-w/2,h,v),at(u+w/2,h,v),.011,oak,45,6);p.beam(at(u,h,v),at(u,h+.09,v),.004,steel,0,4)}
    const w=s.count*s.size
    p.quad(at(0,0,.012),at(w,0,.012),at(w,1.8,.012),at(0,1.8,.012),shell,45)
    for(let i=0;i<=s.count;i++)slab(i*s.size-(i?.018:0),i*s.size+(i<s.count?.018:0),0,1.8,.01,.4)
    for(let i=0;i<s.count;i++){
      const u=i*s.size,a=u+.018,b=u+s.size-.018,m=(a+b)/2
      const kind=(row?['留め具','磁石','手拭い']:['袋','札入り','鍵飾り','風呂敷','空'])[i]
      const pegged=['札入り','鍵飾り','留め具','磁石'].includes(kind)
      slab(a,b,.60,.64,.012,.395);slab(a,b,1.765,1.8,.012,.395)
      // 下段は風呂敷の下で引出し3段、右端で2枚扉。隠れた区画は扉にそろえる。
      if(kind==='風呂敷'||kind==='袋')for(let j=0;j<3;j++)slab(a+.002,b-.002,.03+j*.19,.213+j*.19,.38,.4)
      else for(const j of [0,1])slab(a+.002+j*(b-a)/2,a-.002+(j+1)*(b-a)/2,.03,.593,.38,.4)
      if(pegged)for(const h of [.925,1.488])panel(p,(x,y)=>at(m+x,h+y,.05),.56,.555,43,peg)
      else{
        slab(a,b,1.185,1.205,.012,.385)
        p.beam(at(m,1.764,.2),at(m,1.757,.2),.036,0xfffbe8,1,10)
      }
      const X=v=>m-.28+.56*v
      if(kind==='札入り'){
        for(const h of [1.60,1.385])for(const v of [.12,.37,.63,.88])bundle(X(v),h,.1,.148,sticker,.03)
        for(const v of [.38,.62])bundle(X(v),1.05,.1,.148,sticker,.03)
        for(const v of [.12,.37])bundle(X(v),.75,.1,.148,sticker,.03)
        card(X(.52),1.70,.13,.34,.1,limit);card(X(.5),1.165,.075,.088,.052,label(5))
      }else if(kind==='鍵飾り'){
        // 掛かっていた商品は星形のキャラクターなので、掛け具までにする。
        for(const h of [1.68,1.44,1.12,.86])for(const v of [.2,.6,.86])hook(X(v),h)
      }else if(kind==='留め具'){
        for(const h of [1.03,.86])for(const v of [.18,.46,.77])bundle(X(v),h,.075,.1,pin)
        for(const [a1,b1]of [[-.26,-.01],[.01,.26]]){
          slab(m+a1,m+b1,1.40,1.405,.055,.17);p.beam(at(m+a1,1.425,.17),at(m+b1,1.425,.17),.003,white,0,4)
        }
        card(m-.18,1.462,.1,.075,.1,pin,paper,.2);card(m-.08,1.462,.1,.075,.1,pin,paper,.2)
        price(m+.05,1.407,.14,3);card(m-.01,1.17,.075,.088,.052,label(3))
      }else if(kind==='磁石')for(const h of [0,.563]){
        for(const v of [.21,.5,.78])bundle(X(v),1.045+h,.102,.138,magnet)
        for(const v of [.175,.39,.6,.82])bundle(X(v),.80+h,.102,.138,magnet)
        card(X(.38),1.165+h,.075,.088,.052,label(4))
      }else if(kind==='袋'||kind==='手拭い'){
        const big=kind==='袋'
        hanger(m,big?1.70:1.69,.2,big?.36:.34)
        p.quad(at(m-(big?.22:.17),big?1.235:1.33,.22),at(m+(big?.2:.17),big?1.235:1.33,.22),at(m+(big?.19:.17),1.69,.2),at(m-(big?.19:.17),1.69,.2),paper,44,big?bag:towel)
        stack(m,.642,.34,big?7:9,big?0x7c3f52:film);price(m+.2,1.207,.33,5)
      }else if(kind==='風呂敷'){
        hanger(m+.04,1.70,.2,.32)
        p.quad(at(m-.17,1.30,.24),at(m+.27,1.25,.22),at(m+.2,1.69,.2),at(m-.12,1.69,.2),paper,44,cloth)
        slab(m-.17,m+.08,1.207,1.232,.12,.34,film);price(m+.2,1.207,.34,2)
        stack(m-.13,.642,.22,5);stack(m+.14,.642,.22,8)
      }
    }
    if(row)p.quad(at(w+.07,.18,.03),at(w+.41,.18,.03),at(w+.41,1.72,.03),at(w+.07,1.72,.03),0xc4b4bd,32)
  }
  // 白い掛け具の傘。取っ手を上に吊るため布は上へ開く。
  const at=(u,h,v)=>{const [x,d]=shelves[0].at(u,v);return [x,1.16+h,d]}
  const [a,b,e,f]=rack,v=(e+f)/2,tube=(q,w,col=0xeeeef2)=>p.beam(...q,w,col,45,7)
  const bend=[[a+.02,.03],[a+.02,1.16],[a+.06,1.26],[a+.16,1.30],[b-.16,1.30],[b-.06,1.26],[b-.02,1.16],[b-.02,.03]]
  for(let i=1;i<bend.length;i++)tube([at(bend[i-1][0],bend[i-1][1],v),at(...bend[i],v)],.014)
  for(const u of [a+.02,b-.02])tube([at(u,.03,e),at(u,.03,f)],.014)
  function canopy(u,top,len,r,col,k){
    const q=(j,t)=>{
      const g=r*[.1,.74,1][t]*(t&&j%2?.55:1),y=[0,.62,1][t]*len-(t===2&&j%2?.06:0)
      return at(u+g*Math.cos(j*tau/16),top-len-.2+y,v+g*Math.sin(j*tau/16))
    }
    for(let j=0;j<16;j++)for(const t of [0,1])p.quad(q(j,t),q(j+1,t),q(j+1,t+1),q(j,t+1),Array.isArray(col)?col[j>>1&1]:col,k)
    p.beam(at(u,top-len-.25,v),at(u,top-.12,v),.007,black,0,5)
  }
  canopy(a+.3,1.2,.42,.15,[0x17171c,0x3a1b23],45);p.beam(at(a+.3,1.1,v),at(a+.3,1.23,v),.019,0x15151a,45,8)
  p.beam(at(a+.3,1.23,v),at(a+.3,1.3,v),.004,0x15151a,0,4)
  canopy(a+.64,1.14,.5,.17,white,46)
  const grip=(u,w)=>{
    const q=[[1.02,0],[1.29,0],[1.325,.02],[1.33,.05],[1.29,.075],[1.24,.075]]
    for(let i=1;i<q.length;i++)p.beam(at(u,q[i-1][0],v+q[i-1][1]-.025),at(u,q[i][0],v+q[i][1]-.025),w,0x15151a,45,6)
  }
  grip(a+.64,.013)
  for(let i=0;i<5;i++){
    const u=a+.86+i*.062
    p.beam(at(u,.42,v),at(u,1.03,v),.021,white,46,7);grip(u,.009)
  }
  for(const [u,i]of [[a+.17,0],[a+.76,1]])panel(p,(x,y)=>at(u+x,1.245+y,v+.022),.132,.078,44,paper,label(i))
  // 黒い帯の仕切り。
  for(const [u,w]of posts){
    p.beam(at(u,.012,w),at(u,.03,w),.165,0x131318,45,18);p.beam(at(u,.03,w),at(u,.96,w),.031,0x17171c,45,10)
  }
  const [q,z]=posts
  p.quad(at(q[0],.88,q[1]),at(z[0],.88,z[1]),at(z[0],.93,z[1]),at(q[0],.93,q[1]),0x121216,45)
}
// 取材写真（Rvw 315142）に写る月の石の説明板。行送り、綴り、原文と日本語の段落数を合わせた。
function moonNotice(){
  const canvas=document.createElement('canvas')
  canvas.width=1856;canvas.height=1584
  const c=pen(canvas.getContext('2d'),letters)
  const g=c.createLinearGradient(0,0,151,1560)
  g.addColorStop(0,'#15171b');g.addColorStop(.58,'#0b0e19');g.addColorStop(1,'#102052')
  c.fillStyle=g;c.fillRect(0,0,1856,1584)
  function write(s,y,size,m=1810,heavy=false){
    c.font=(heavy?'600 ':'500 ')+size+'px Helvetica Neue, Hiragino Sans, sans-serif'
    c.fillStyle=heavy?'#fff9da':'#fff5dc'
    c.fillText(s,21,y,m)
  }
  write('Lunar Sample No. 70035,41 (021)',104,106,1806,true)
  write('月のサンプル No. 70035,41 (021)',215,99,1806,true)
  let top=331
  for(const s of [
    'This is a portion of a rock brought back from the moon by Apollo 17 astronauts Harrison Schmitt,',
    'Eugene Cernan and Ronald Evans. It was collected from a boulder on the rim of a subdued crater',
    'about 45 meters east northeast of the Lunar Module in the Taurus-Littrow valley. The total weight',
    'of the rock as returned to Earth was 5765 grams (over 12 pounds). This sample weighs 118',
    'grams. The rock is a gray color with rounded surfaces and a flat bottom. It was opened in the',
    'Command Module and studied by Schmitt who had permission to pick it up with his bare hands.',
    'It is a basalt rock with medium grain. The age of the rock is approximately 3.7 billion years as',
    'determined by radiogenic dating methods.',
    '',
    'NASA conducts ongoing research on lunar samples and shares them publicly with institutions',
    'worldwide, allowing people to experience a piece of the Moon.',
    '',
    'The Artemis campaign aims to return humans to the Moon for the first time in 50 years, with our',
    'first international partner astronauts. Japan’s JAXA will contribute a pressurized rover and',
    'components for the Gateway lunar station, with opportunities for Japanese astronauts to',
    'participate. Japan has also signed the Artemis Accords, a common set of principles to enhance',
    'the governance of the civil exploration and use of outer space.',
    '',
    'これは、アポロ17号の宇宙飛行士、ハリソン・シュミット、ユージン・サーナン、およびロナルド・エバンス',
    'が月から持ち帰った岩石の一部です。これは、タウルス・リトロウ谷にある月着陸船から東北東約45',
    'メートルの小規模なクレーターの縁にある岩から採取されました。地球に持ち帰られた岩石の重さは',
    '5,765グラム（12ポンド以上）でした。このサンプルの重さは118グラムです。岩石は灰色で、表面は',
    '丸く、底は平らです。これは宇宙船の司令船内で開かれ、この岩石を素手で扱う許可を得た',
    'シュミットによって調べられました。これは中粒の玄武岩です。放射性年代測定法によると、この岩石の年代は',
    '約37億年前のものです。',
    '',
    'NASAは現在も月のサンプルの研究を続けており、サンプルを世界中の機関と共有することで、',
    '人々が月の一部を体験できるようにしています。',
    '',
    'アルテミス計画は、50年ぶりに人類を月に送り、初の国際パートナーの宇宙飛行士が参加することを目指しています。',
    '日本の宇宙航空研究開発機構（JAXA）は、与圧ローバーと月周回有人拠点ゲートウェイの部品を提供し、',
    '日本人宇宙飛行士が参加する機会を得ています。日本はまた、民間による宇宙空間の探査と利用の',
    'ガバナンスを強化するための共通の原則であるアルテミス合意にも署名しています。'
  ]){
    if(!s){top+=24;continue}
    write(s,top,/^[A-Zadfgoptw]/.test(s)&&!/[ぁ-鿿]/.test(s)?37:33)
    top+=39
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  return map
}
function moon(p){
  const x=12.43,z=30.79
  const face=(u,v)=>[13.811,7.29+v,z-u]
  panel(p,face,5.72,4.41,29)
  // 会期の来場者写真の天井灯と帆状の月面壁。左右へも星点が回り込む。
  for(let j=0;j<74;j++){
    const X=9+(j*2.917)%4.63,D=28.2+(j*1.515)%5.74,H=9.76-.81*(.5+.5*Math.cos(j*54.))
    p.beam([X,9.877,D],[X,H,D],.0026,steel,0,3)
    p.globe(X,H,D,.009+.009*(j%4),white,1,5)
  }
  for(const s of [-1,1]){
    // 背景の絵は同一面。足も月面の陰に接する位置。
    panel(p,(u,v)=>[13.8,6.92+v,z-u-s*1.42],1.47,3.59,12,white,[s<0?2:176,167,165,408])
  }
  // キューブを出た後、月の石へ進む側と出口へ下る側の分かれ目。
  panel(p,(u,v)=>[12.674+u,6.625+v,34.325],1.662,1.458,30,white,[523,579,488,437])
  panel(p,(u,v)=>[11.226+u,6.422+v,34.318],.649,2.298,30,white,[1017,580,123,437])
  p.box(11.23,6.358,34.337,.863,2.575,.022,0x10132c)
  p.box(12.3,5.099,34.317,3.13,.029,.026,blue,1)
  const map=(u,v)=>[13.024-u,6.722+v,27.901]
  panel(p,map,1.706,1.98,4,white,[349,167,370,420])
  for(let j=0;j<2;j++)panel(p,(u,v)=>[9.461-.621*j-u,6.391+v,27.903],.585,.886,4,white,[727+141*j,166,130,184])
  for(let i=0;i<4;i++){
    const a=9.08+i*1.43
    p.beam([a,9.84,28.46],[a,9.72,28.46],.101,black)
    p.beam([a,9.716,28.46],[a,9.709,28.46],.078,0xffdfa5,1,9)
  }
  for(const j of [-1,1]){
    p.beam([11.75,5.11,z+j*1.26],[11.75,5.89,z+j*1.26],.028,steel)
    p.beam([11.75,5.89,z+j*1.26],[13.73,5.89,z+j*1.26],.024,steel)
  }
  p.box(x+.081,5.438,z,.536,.776,1.075,black)
  for(const j of [-1,1]){
    const base=(a,b)=>[x-.391,5.05+b,z+j*a]
    p.quad(base(0,0),base(.886,0),base(.886,1.114),base(0,.548),0x130f1b)
    p.box(x-.06,5.603,z+j*.874,.622,1.106,.026,0x191522)
  }
  const gem=(u,v,t=0)=>[x-.398-t,6.16+(v-u)*.7071,z-(v+u)*.7071]
  // 反射を織り込んだ奥行のある菱形窓。中央の一個と上下左右に映る像を区別。
  function edge(a,b,y,h,col,k=0){
    for(let j=0;j<4;j++){
      const at=(r,t,i)=>gem(Math.cos((j+i+.5)*Math.PI/2)*r*.707107,Math.sin((j+i+.5)*Math.PI/2)*r*.707107,t)
      p.quad(at(a,y,0),at(a,y,1),at(b,h,1),at(b,h,0),Array.isArray(col)?col[j]:col,k)
    }
  }
  edge(1.254,1.254,-.649,-.011,0x271a25)
  edge(1.254,1.202,-.011,.022,0x403544)
  edge(1.202,.651,.022,.022,0xbc6d4f,13)
  edge(.651,.598,.022,.019,0xcbe8bb,1)
  edge(.598,.334,.019,-.106,[0xb4d6bc,0xa9cdba,0xc7e6c6,0xe3fadc])
  panel(p,(u,v)=>gem(u,v,-.107),.336,.336,0,0xe2fac8)
  const shard=(a,b,h,s,col)=>{
    const at=(i,r,k)=>{
      const t=i*tau/9
      return [x-.398-h-.034*s*k,6.16+a+s*(r*(.056*Math.sin(t)+.013*Math.cos(3*t))-.012*k),z+b+s*(r*(.073*Math.cos(t)+.011*Math.sin(2*t))+.009*k)]
    }
    for(let i=0;i<9;i++){
      p.quad(at(i,1,0),at(i+1,1,0),at(i+1,.76,1),at(i,.76,1),col,14)
      p.quad(at(i,.76,1),at(i+1,.76,1),at(0,0,1.45),at(0,0,1.45),col,14)
    }
  }
  shard(0,0,-.064,1,0x988a7f)
  for(const s of [-1,1])for(const j of [-1,1])
    shard(.163*s,j*.163,-.015,.83,0xaba889)
}
// 1階右棟は続けて見える範囲ごとに一つのメッシュへまとめる。
const joined={'下り奥':'下り','下り':'下り','先端':'写真','写真':'写真','別れ':'売店','出口':'売店','広間':'売店','売店':'売店'}
const landing=['曲角','横断','帰路'],doorway=['入口','導入']
export function exhibition(root,mobile){
  const group=new T.Group(),view=new T.Vector3(),axis=root.quaternion.clone().invert()
  const zones=[]
  let notice
  const clock={value:0}
  let start=0,wasHere=false
  const forward=new T.Vector3()
  group.name='P11 左棟・キューブ・右棟の展示'
  root.add(group)
  function build(){
    const map=pictures(),panels=captions()
    const mat=new T.ShaderMaterial({uniforms:{exhibit11:{value:map},panels11:{value:panels},exhibitClock:clock,exhibitEye:{value:view}},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})
    mat.addEventListener('dispose',()=>{map.dispose();panels.dispose()})
    const sale=goods(),retail=new T.ShaderMaterial({uniforms:{...mat.uniforms,exhibit11:{value:sale}},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})
    retail.addEventListener('dispose',()=>sale.dispose())
    let p
    for(const [i,r]of rooms.entries()){
      const id=joined[r.id]||r.id,near=rooms[i-1],next=rooms[i+1]
      if(!near||(joined[near.id]||near.id)!==id)p=parts(group,id==='売店'?retail:mat,'展示 '+id,point)
      lining(p,r)
      if(r.id==='写真')passage(p,r)
      else if(r.id==='別れ')farewell(p,r)
      else if(r.id==='広間')crossing(p)
      else if(r.id==='売店')shop(p)
      if(r.id==='右舷')joinHall(p,panel,dream)
      if(r.id==='革新')innovation(p)
      else if(r.id==='旅')travel(p)
      else if(r.id==='宇宙')space(p)
      else if(r.id==='打上げ')launch(p)
      else if(r.id==='月')moon(p)
      else if(['導入','交流','回廊','参加','連絡','旋回'].includes(r.id))corridor(p,r)
      if(!next||(joined[next.id]||next.id)!==id)zones.push([id,p.end()])
    }
  }
  return (camera,seconds)=>{

    view.copy(camera.position).sub(root.position).applyQuaternion(axis)
    const d=-view.z
    const inside=view.y<16.9&&galleryAt(view.x,d,view.y)
    group.visible=!!inside||(view.y<9&&d>18&&d<79&&Math.abs(view.x)<16)
    const inCube=inside&&inside.id==='打上げ'
    if(!wasHere&&inCube)start=seconds
    wasHere=inCube
    clock.value=inCube?Math.max(0,seconds-start)%72:0
    if(notice)notice.visible=false
    if(!group.visible)return
    if(!zones.length)build()
    // 高解像度の説明板は上階の展示に近づいてから生成。
    if(inside&&view.y>4.7&&view.x>1.3&&d<41){
      if(!notice){
        const pic=moonNotice()
        const printed=new T.ShaderMaterial({uniforms:{exhibit11:{value:pic},panels11:{value:pic},exhibitClock:clock,exhibitEye:{value:view}},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})
        printed.addEventListener('dispose',()=>pic.dispose())
        const plate=parts(group,printed,'月試料の解説板',point)
        panel(plate,(u,v)=>[10.97-u,6.45+v,27.905],2.352,2.006,4)
        notice=plate.end()
      }
      notice.visible=true
    }
    camera.getWorldDirection(forward).applyQuaternion(axis)
    // 上の階と1階右棟は床で隔たるので、互いに見えない側は描かない。
    const lower=inside&&joined[inside.id],turn=inside&&landing.includes(inside.id)
    for(const [id,mesh]of zones){
      const b=mesh.geometry.boundingSphere
      // 中庭から直接見通せる二つの戸と各折返しまで。室内の全壁は別々の包囲球で判定。
      const across=doorway.includes(id)
      const seen=joined[id]?lower||(id==='売店'?!inside||doorway.includes(inside.id):id==='下り'&&turn):across||inside&&(!lower||landing.includes(id))
      const dot=(b.center.x-view.x)*forward.x+(b.center.y-view.y)*forward.y+(b.center.z-view.z)*forward.z
      mesh.visible=!!seen&&dot> -b.radius-1&&b.center.distanceTo(view)<b.radius+(mobile?33:41)
    }
  }
}
