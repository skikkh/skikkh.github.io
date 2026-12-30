// C10 3階ワインバーの材質。昼は湾曲した硝子から入る光と桟・柱の影、夜は天井と吊り玉の暖色を場所ごとの式で加える。
// 昼の明暗は会期写真、夜は同時刻の写真が見つかっていないため推定。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {core,cove,rad} from './hall-c10-kit.js'
import {F3,CEIL3,TOP,axis,columns,columnR,from,to,pane,sofas,tables,tableR,place,barOut,barEnd,hub} from './c10-wine-plan.js'

// 仕上げ番号。hall-c10-kit.js の mat と builder をそのまま使い、番号だけをこの店で割り当て直す。
export const PLAIN=1,LIT=2,WALNUT=3,COPPER=4,TERRAZZO=5,VELVET=6,VINYL=7,GLOSS=8,OAK=9,METAL=10,GLASSWARE=11,SHADE=12

const f=n=>n.toFixed(4),v2=([x,z])=>`vec2(${f(x)},${f(z)})`,list=(name,a)=>`const vec2 ${name}[${a.length}]=vec2[${a.length}](${a.map(v2).join(',')});`
const shade=varying+air+`
uniform sampler2D prints;
uniform float captureFloor;
${list('posts',columns)}
${list('discs',tables)}
${list('seatA',sofas.map(s=>place(s,-.5,.28)))}
${list('seatB',sofas.map(s=>place(s,.5,.28)))}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float smoothNoise(vec2 p){
 vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),g.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),g.x),g.y);
}
float segment(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
// 客席へ直接入る日差し。硝子の弧まで戻り、桟と柱に当たれば影にする。
float sunlight(vec2 b,float y){
 float k=dot(sun.xz,sun.xz),B=dot(b,sun.xz),R=${f(pane)};
 float D=B*B-k*(dot(b,b)-R*R);
 if(sun.y<.02||D<0.||k<.0001)return 0.;
 float t=(sqrt(D)-B)/k;
 if(t<0.)return 0.;
 vec2 e=b+sun.xz*t;
 float high=y+sun.y*t,az=degrees(atan(e.y,e.x));if(az<0.)az+=360.;
 float lit=(1.-smoothstep(${f(CEIL3-.04)},${f(CEIL3)},high))*step(${f(from)},az)*step(az,${f(to)});
 float bar=abs(fract((az-64.5)/22.5+.5)-.5)*22.5*${f(rad*pane)};
 lit*=smoothstep(.02,.034,bar);
 vec2 way=sun.xz/sqrt(k);
 for(int i=0;i<5;i++){vec2 d=posts[i]-${v2(cove)}-b;if(dot(d,way)>.12)lit*=smoothstep(${f(columnR-.012)},${f(columnR+.012)},abs(d.x*way.y-d.y*way.x));}
 // 円卓の影だけは床へ落とす。長椅子は足元の陰で表す。
 if(y<${f(F3+.02)})for(int i=0;i<3;i++){vec2 d=discs[i]-${v2(cove)}-b-sun.xz/max(sun.y,.05)*.49;lit*=smoothstep(${f(tableR-.02)},${f(tableR+.03)},length(d));}
 return lit;
}
`
const main=`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 delta=cameraPosition-P;
 float dist=length(delta);
 vec3 eye=delta/max(dist,.0001);
 if(dot(n,eye)<0.)n=-n;
 float dark=max(after,night),day=1.-dark;
 vec2 a=P.xz-${v2(core)},b=P.xz-${v2(cove)};
 float ra=length(a),rb=length(b);
 vec2 k=vec2(dot(a,${v2([Math.cos(axis*rad),Math.sin(axis*rad)])}),dot(a,${v2([-Math.sin(axis*rad),Math.cos(axis*rad)])}));
 float car=step(3.95,k.x)*step(abs(k.y),.9);
 int kind=U.x<0.?int(floor(.5-U.x)):0;
 vec3 c=col;
 float px=max(length(dFdx(P)),length(dFdy(P)));
 // 硝子の面から離れるほど弱まる空の光。向きは弧の中央。
 vec3 toward=vec3(-.80,.28,.53);
 float deep=pane3(b);
 float open=1.-smoothstep(.2,8.6,deep);
 float face=max(0.,dot(n,toward)*.62+.38);
 vec3 heaven=mix(vec3(.97,1.,1.03),vec3(1.04,.80,.62),dusk*.85);
 vec3 dayLamp=vec3(1.,.985,.96)*(.53+.06*n.y)+heaven*open*face*.56*(1.-.45*dusk);
 float spot=.5+.5*smoothstep(3.1,.4,abs(ra-3.7));
 vec3 nightLamp=vec3(1.,.83,.65)*(.42+.20*spot+.12*max(0.,n.y)+.05*smoothstep(${f(F3)},${f(CEIL3)},P.y));
 vec3 lamp=mix(dayLamp,nightLamp,dark);
 lamp=mix(lamp,vec3(1.,.965,.91)*(.84+.16*n.y),car);
 float form=.95+.05*n.y-.02*n.x;
 float shine=0.,mirror=0.;
 vec3 ray=reflect(-eye,n);
 float grow=pow(1.-clamp(dot(n,eye),0.,1.),4.);
 float window=smoothstep(.15,.85,dot(ray,normalize(toward)))*open;
 if(kind==0){
  c*=texture2D(prints,U).rgb;
 }else if(kind==${LIT}){
  gl_FragColor=vec4(haze(c*(1.+U.y),P),1.);return;
 }else if(kind==${WALNUT}){
  // 胡桃の突板。立面は縦目、水平面は一方向の目。
  float w=dot(P.xz,vec2(.83,.56)),along=abs(n.y)>.7?dot(P.xz,vec2(-.56,.83)):P.y;
  float fade=1.-smoothstep(.002,.012,px);
  float g=smoothNoise(vec2(w*46.+3.*smoothNoise(vec2(w*6.,along*.9)),along*2.1)),h=smoothNoise(vec2(w*210.,along*8.));
  c*=.88+(.26*g-.02+.09*h)*fade;shine=.10;mirror=.05;
 }else if(kind==${OAK}){
  float w=dot(P.xz,vec2(.61,.79))+P.y;
  c*=.93+.14*smoothNoise(vec2(w*150.,dot(P.xz,vec2(.79,-.61))*9.))*(1.-smoothstep(.002,.01,px));
 }else if(kind==${COPPER}){
  // 銅色の丸棒。昼は窓側だけ明るく、夜は灯りの筋が残る。
  float side=max(0.,dot(n,normalize(toward)));
  c=c*(.62+.30*n.y+.85*side*open*day)+vec3(.95,.66,.52)*window*.55*day;
  c+=vec3(1.,.70,.50)*pow(max(0.,ray.y),12.)*(.16+.30*dark);
 }else if(kind==${TERRAZZO}){
  // 骨材入りの天板。細片は近くだけ見せる。
  vec2 s=(abs(n.y)>.6?P.xz:vec2(dot(P.xz,vec2(.7,.71)),P.y))/.011;
  vec2 i=floor(s),q=fract(s)-.5;
  float r=hash(i),chip=(1.-smoothstep(.14+.22*hash(i+3.),.24+.22*hash(i+3.),length(q-(vec2(hash(i+7.),hash(i+11.))-.5)*.3)))*step(.55,r);
  vec3 tone=mix(vec3(.60,.50,.43),vec3(.42,.30,.25),step(.82,r));tone=mix(tone,vec3(.13,.12,.12),step(.93,r));
  c=mix(mix(c,c*1.13,.5),mix(c,tone,chip),1.-smoothstep(.003,.010,px));
  mirror=.30;shine=.22;
 }else if(kind==${VELVET}){
  float nap=smoothNoise(P.xz*170.+P.y*130.);
  c*=.90+.14*smoothNoise(P.xz*9.+P.y*7.)+.10*nap*(1.-smoothstep(.002,.01,px));
  c+=vec3(.06,.13,.20)*pow(1.-clamp(dot(n,eye),0.,1.),2.2);
 }else if(kind==${VINYL}){
  float g=smoothNoise(P.xz*2.7)*.4+smoothNoise(P.xz*19.)*.3+hash(floor(P.xz*240.))*.3*(1.-smoothstep(.002,.007,px));
  c*=.93+.12*g;
  float contact=1.;
  for(int i=0;i<6;i++)contact=min(contact,.56+.44*smoothstep(.22,.62,segment(P.xz,seatA[i],seatB[i])));
  for(int i=0;i<3;i++)contact=min(contact,.80+.20*smoothstep(.05,.42,length(P.xz-discs[i])));
  float turn=degrees(atan(a.y,a.x));if(turn<0.)turn+=360.;
  if(turn>${f(barEnd)}&&turn<174.)contact=min(contact,.66+.34*smoothstep(0.,.34,abs(ra-4.)-.3));
  contact=min(contact,.72+.28*smoothstep(0.,.3,ra-${f(hub)}));
  c*=contact;mirror=.07;shine=.03;
 }else if(kind==${GLOSS}){
  mirror=.42;shine=.35;
 }else if(kind==${METAL}){
  c=c*(.74+.34*abs(dot(n,normalize(vec3(.3,.62,.5)))))+.10*smoothNoise(vec2(P.y*230.,ra*3.));mirror=.22;shine=.3;
 }else if(kind==${GLASSWARE}){
  mirror=.55;shine=.6;c+=vec3(.05,.06,.045)*grow;
 }else if(kind==${SHADE}){
  gl_FragColor=vec4(haze(c*lamp*.55,P),1.);return;
 }
 vec3 result=c*lamp*form;
 if(mirror>0.)result+=mirror*(.16+.84*grow)*(heaven*day*(.10+.95*window)+vec3(1.,.78,.55)*dark*(.04+.35*pow(max(0.,ray.y),6.)));
 result+=shine*lamp*pow(max(0.,dot(ray,normalize(vec3(.2,1.,.1)))),18.)*.5;
 // 直射日光は硝子から客席と受付台までに限る。
 if(day>.01&&rb<4.7&&car<.5&&P.y<${f(CEIL3-.05)}){
  float direct=max(0.,dot(n,sun));
  if(direct>.01)result+=c*mix(vec3(1.28,1.17,.98),vec3(1.2,.68,.40),dusk)*direct*sunlight(b,P.y)*day*(1.-rain*.92)*(1.-.35*dusk);
 }
 gl_FragColor=vec4(haze(result,P),1.);
}`
// 弧の中央の向きへ測った、硝子からの深さ。
const depth=`float pane3(vec2 b){return ${f(pane)}+dot(b,vec2(.866,-.5));}
`
export function wineLight(light,prints){
 return new T.ShaderMaterial({vertexShader:vert,fragmentShader:shade+depth+main,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,prints:{value:prints}}})
}
