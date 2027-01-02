// C10 3階ワインバーの材質。部屋の中を回る光（c10-wine-glow.js）と、湾曲した硝子から直接入る日差し、磨いた面への映り込みを加える。
// 計算は光の量のまま行い、最後に画面の値へ直す。昼の明暗と色は会期写真の白い壁と天井に合わせた。夜は同時刻の写真がなく推定。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {core,cove,rad} from './hall-c10-kit.js'
import {F3,CEIL3,LOW,lowR,TOP,axis,columns,columnR,from,to,pane,tables,tableR,tableH,sofas,hub} from './c10-wine-plan.js'
import {grid,floor,size,top,roof,glowMap} from './c10-wine-glow.js'
import {uv} from './c10-wine-print.js'

// 仕上げ番号。hall-c10-kit.js の mat をそのまま使い、番号だけをこの店で割り当て直す。
export const PLAIN=1,LIT=2,WALNUT=3,COPPER=4,TERRAZZO=5,VELVET=6,VINYL=7,GLOSS=8,OAK=9,METAL=10,GLASSWARE=11,SHADE=12,SEAL=13,LACQUER=14,CELLAR=15

const f=n=>n.toFixed(4),v2=([x,z])=>`vec2(${f(x)},${f(z)})`,list=(name,a)=>`const vec2 ${name}[${a.length}]=vec2[${a.length}](${a.map(v2).join(',')});`
const [ex0,ey0,ex1,ey1]=uv('exit')
// 長椅子の背の厚みの中央（右へu、前へt）。c10-wine-room.js の背と同じ形。
const rear=[[.764,.28],[.785,.14],[.645,.002],[.34,-.041],[-.39,-.049],[-.64,-.007],[-.757,.095]]
const tools=`
uniform sampler2D prints,glow;
uniform float captureFloor;
${list('posts',columns)}
${list('discs',tables)}
${list('rear',rear)}
${list('seatAt',sofas.map(s=>s.m))}
${list('seatTo',sofas.map(s=>s.n))}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float smoothNoise(vec2 p){
 vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),g.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),g.x),g.y);
}
// 光の格子。sは格子の座標、layerは0が昼の窓、1が天井の灯。
vec4 cell(vec3 s,float layer){
 float k=clamp(s.y,0.,${f(grid.ny-1)}),e=min(floor(k),${f(grid.ny-2)});
 vec2 at=vec2(clamp(s.x,0.,${f(grid.nx-1)})+.5,clamp(s.z,0.,${f(grid.nz-1)})+.5+layer*${f(grid.nz)});
 return mix(texture2D(glow,(at+vec2(e*${f(grid.nx)},0.))/${v2(size)}),texture2D(glow,(at+vec2((e+1.)*${f(grid.nx)},0.))/${v2(size)}),k-e);
}
// 平均の強さと向きから、nを向く面が受ける強さ。
float lobe(vec4 v,vec3 n,float high){
 vec3 d=v.gba*2.-1.;
 float r=min(.99,length(d)),q=clamp(.5+.5*dot(d,n)/max(r,.0001),0.,1.),k=(1.-r)/(1.+r);
 return v.r*v.r*high*(k+(1.-k)*(2.+2.*r)*pow(q,1.+2.*r));
}
vec3 place(vec3 p){return (p-vec3(${f(grid.x0)},${f(grid.y0)},${f(grid.z0)}))/vec3(${f(grid.step)},${f(grid.dy)},${f(grid.step)});}
// 床の昼の光と、近くの遮り。
vec2 ground(vec2 p){
 vec2 at=clamp((p-${v2([floor.x0,floor.z0])})/${f(floor.step)},vec2(0.),${v2([floor.nx-1,floor.nz-1])})+.5;
 vec2 e=texture2D(glow,(at+vec2(${f(grid.nx*grid.ny+2)},0.))/${v2(size)}).rg;
 return vec2(e.r*e.r*${f(roof)},e.g);
}
vec3 skyTint(){return mix(vec3(2.05,2.62,2.95),vec3(3.0,1.9,1.2),dusk*.85)*(1.-.35*dusk)*(1.-.30*rain)*(1.-max(after,night));}
// 窓の光のほかに、部屋全体に行き渡る室内の灯。昼は写真の白い壁に残る暖色、夜は下向き灯の分布を足す。
vec3 lampTint(){return mix(vec3(.43,.385,.345),vec3(.58,.485,.39),max(after,night));}
// 点pでnを向く面が受ける光。壁の昼の光は上ほど弱い（写真2枚の壁の明暗）。
vec3 light(vec3 p,vec3 n,float shade){
 vec3 s=place(p+n*.2);
 float dark=max(after,night),wall=1.-smoothstep(.3,.7,abs(n.y));
 // 表は、昼は窓の分、夜は灯の分だけを読む。
 float window=dark>.99?0.:lobe(cell(s,0.),n,${f(top[0])})*mix(1.,mix(1.42,.45,smoothstep(${f(F3+.5)},${f(CEIL3-.1)},p.y)),wall);
 // 格子は50cmおきなので、硝子のすぐ内側で部屋を向く面と、格子の載った低い天井は明るく出過ぎる。直接計算した値との比で抑える。
 vec2 out2=p.xz-${v2(cove)};
 float r=length(out2);
 window*=1.-.52*smoothstep(3.1,3.75,r)*max(0.,-dot(n.xz,out2)/max(r,.0001));
 if(n.y<-.7&&p.y>${f(LOW-.05)}&&p.y<${f(LOW+.02)}&&length(p.xz-${v2(core)})<4.2)window*=.5;
 float down=dark<.01?0.:lobe(cell(s,1.),n,${f(top[1])});
 return skyTint()*window+lampTint()*shade*mix(1.,.52+3.1*down,dark);
}
// 箱を通り抜ける長さ。負なら当たらない。
float through(vec3 q,vec3 k,vec3 lo,vec3 hi){
 vec3 a=(lo-q)*k,c=(hi-q)*k,near=min(a,c),away=max(a,c);
 return min(min(away.x,away.y),away.z)-max(max(near.x,near.y),max(near.z,0.));
}
// 客席へ直接入る日差し。硝子の弧まで戻り、桟、柱、長椅子、円卓に当たれば影にする。
float sunlight(vec2 b,float y){
 float k=dot(sun.xz,sun.xz),B=dot(b,sun.xz),R=${f(pane)};
 float D=B*B-k*(dot(b,b)-R*R);
 if(sun.y<.02||D<0.||k<.0001)return 0.;
 float t=(sqrt(D)-B)/k;
 if(t<0.)return 0.;
 vec2 e=b+sun.xz*t;
 float high=y+sun.y*t,az=degrees(atan(e.y,e.x));if(az<0.)az+=360.;
 float lit=(1.-smoothstep(${f(CEIL3-.04)},${f(CEIL3)},high))*step(${f(from)},az)*step(az,${f(to)});
 // 太陽の大きさの分だけ、硝子から遠いほど影の縁がぼける。
 // 縦桟は幅5cm、奥行10cm。日が斜めに入るほど影が太る。
 float slant=(e.x*sun.z-e.y*sun.x)/max(dot(e,sun.xz),.05),soft=.006+.0047*t;
 float bar=abs((fract((az-64.5)/22.5+.5)-.5)*22.5*${f(rad*pane)}-.035*slant),wide=.026+.05*abs(slant);
 lit*=smoothstep(wide-soft,wide+soft,bar);
 vec2 way=sun.xz/sqrt(k);
 for(int i=0;i<5;i++){vec2 d=posts[i]-${v2(cove)}-b;if(dot(d,way)>.12)lit*=smoothstep(${f(columnR)}-soft,${f(columnR)}+soft,abs(d.x*way.y-d.y*way.x));}
 float low=${f(F3+tableH-.018)}-y;
 if(low>.02)for(int i=0;i<3;i++){vec2 d=discs[i]-${v2(cove)}-b-sun.xz/max(sun.y,.05)*low;lit*=smoothstep(${f(tableR-.012)},${f(tableR+.012)},length(d));}
 // 長椅子。座は箱、背は巻き込みまで含めた折れ線で遮る。光線の脇にある台は調べない。
 if(lit>.01&&y<${f(F3+.86)})for(int i=0;i<${sofas.length};i++){
  vec2 n=seatTo[i],r=vec2(-n.y,n.x),d=b+${v2(cove)}-seatAt[i],m=d-n*.25;
  if(abs(m.x*way.y-m.y*way.x)>.95||dot(m,way)>.95)continue;
  vec3 q=vec3(dot(d,r),y-${f(F3)},dot(d,n)),w=vec3(dot(sun.xz,r),sun.y,dot(sun.xz,n));
  lit*=1.-smoothstep(.0,.05,through(q,1./(w+(step(0.,w)*2.-1.)*.0001),vec3(-.80,0.,.045),vec3(.705,.44,.54)));
  for(int j=0;j<${rear.length-1};j++){
   vec2 a=rear[j]-q.xz,e=rear[j+1]-rear[j];
   float D=w.x*e.y-w.z*e.x;
   if(abs(D)<.0001)continue;
   float t=(a.x*e.y-a.y*e.x)/D,u=(a.x*w.z-a.y*w.x)/D;
   if(t>.04&&u>=0.&&u<=1.)lit*=smoothstep(-.02,.02,q.y+w.y*(t-.06)-.865);
  }
 }
 return lit;
}
// 磨いた面に映る部屋。硝子の円筒、天井、床、壁を順に調べ、当たった所の明るさを返す。blurは面の粗さ。
vec3 around(vec3 p,vec3 ray,float blur){
 vec2 b=p.xz-${v2(cove)},a=p.xz-${v2(core)};
 float A=max(dot(ray.xz,ray.xz),.0001),B=dot(b,ray.xz),D=B*B-A*(dot(b,b)-${f(pane*pane)});
 float side=D>0.?(sqrt(D)-B)/A:3.;if(side<.05)side=3.;
 // 棚の上にいる時、下には床ではなく天板がある。
 bool over=p.y>${f(TOP+.02)}&&dot(a,a)<${f(3.3*3.3)};
 float level=ray.y>0.?(${f(CEIL3)}-p.y)/max(ray.y,.0001):(p.y-(over?${f(TOP)}:${f(F3)}))/max(-ray.y,.0001);
 // 芯とワイン棚の円筒。棒と瓶と隙間をならした値は、写真03の棚の平均（壁の.49,.32,.29倍から.56,.42,.39倍）から決めた。
 float N=dot(a,ray.xz),M=N*N-A*(dot(a,a)-9.),rack=M>0.&&N<0.?(-N-sqrt(M))/A:99.;if(rack<.02)rack=99.;
 float t=min(side,level);
 vec3 hit=p+ray*min(t,rack);
 if(rack<t)return light(hit,-ray,.6)*mix(vec3(.44,.29,.26),vec3(.62,.60,.56),smoothstep(${f(LOW-.25)},${f(LOW)},hit.y));
 if(side<=level){
  vec2 e=hit.xz-${v2(cove)};
  float az=degrees(atan(e.y,e.x));if(az<0.)az+=360.;
  float glass=smoothstep(${f(from)}-1.-9.*blur,${f(from)}+9.*blur,az)*(1.-smoothstep(${f(to)}-9.*blur,${f(to)}+1.+9.*blur,az));
  float bar=abs(fract((az-64.5)/22.5+.5)-.5)*22.5*${f(rad*pane)};
  glass*=mix(1.,smoothstep(.02,.05+.5*blur,bar),1.-.75*blur);
  // 外は上が空、下は建物と広場。
  float up=ray.y/sqrt(dot(ray,ray));
  vec3 view=skyTint()*mix(.22,.72,smoothstep(-.05-blur*.5,.14+blur*.5,up));
  return mix(light(hit,-ray,1.)*.84,view+vec3(.02,.03,.05)*max(after,night),glass);
 }
 if(ray.y>0.)return light(hit,vec3(0.,-1.,0.),1.)*.86;
 if(over)return light(hit,vec3(0.,1.,0.),1.)*.36;
 vec2 e=ground(hit.xz);
 return (skyTint()*e.x+lampTint()*e.y)*.60;
}
vec3 linear(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
`
const main=`
void main(){
 if(P.y<captureFloor)discard;
 // 面の表裏は三角形の向きで決め、丸い物の向きは頂点から受け取る。
 vec3 flatN=normalize(cross(dFdx(P),dFdy(P)));
 vec3 delta=cameraPosition-P;
 float dist=length(delta);
 vec3 eye=delta/max(dist,.0001);
 if(dot(flatN,eye)<0.)flatN=-flatN;
 vec3 n=normalize(toolNormal);
 if(dot(n,flatN)<0.)n=-n;
 float dark=max(after,night),day=1.-dark;
 vec2 a=P.xz-${v2(core)},b=P.xz-${v2(cove)};
 float ra=length(a),rb=length(b);
 vec2 k=vec2(dot(a,${v2([Math.cos(axis*rad),Math.sin(axis*rad)])}),dot(a,${v2([-Math.sin(axis*rad),Math.cos(axis*rad)])}));
 float car=step(3.95,k.x)*step(abs(k.y),.9);
 int kind=U.x<0.?int(floor(.5-U.x)):0;
 float px=max(length(dFdx(P)),length(dFdy(P)));
 if(kind==${LIT}){
  // 銅棚の白い乳白球だけ、外周と下側で光量がゆるやかに落ちる。
  float power=U.y<0.?.75+.18*abs(dot(n,eye))+.06*n.y:1.+U.y;
  gl_FragColor=vec4(haze(col*power,P),1.);return;
 }
 vec3 c=linear(col);
 float facing=clamp(dot(n,eye),0.,1.),grow=pow(1.-facing,5.);
 vec3 ray=reflect(-eye,n);if(dot(ray,flatN)<0.)ray=normalize(ray-2.*dot(ray,flatN)*flatN);
 float shade=1.,gloss=0.,blur=.3,coat=.04,veil=1.;
 // 天井と壁、壁と床の取合い、低い天井の縁の下は、室内の灯が届きにくい。
 float edge=P.y<${f(LOW-.01)}&&ra<${f(lowR)}?${f(LOW)}:${f(CEIL3)};
 if(abs(n.y)<.5)shade*=(.80+.20*smoothstep(0.,.16,edge-P.y))*(.72+.28*smoothstep(0.,.22,P.y-${f(F3)}));
 if(kind==0){
  // 図版。避難口の印だけは内側から光る。
  vec3 ink=texture2D(prints,U).rgb;
  if(U.x>${f(ex0-.0005)}&&U.x<${f(ex1+.0005)}&&U.y>${f(ey0-.0005)}&&U.y<${f(ey1+.0005)}){gl_FragColor=vec4(haze(ink*1.12,P),1.);return;}
  c*=linear(ink);
 }else if(kind==${WALNUT}||kind==${LACQUER}){
  // 突板の木目。立面は縦目、水平面は一方向の目。細かい導管は近くだけ見せる。
  vec2 timber=vec2(dot(a,vec2(.83,.56)),dot(a,vec2(-.56,.83)));
  if(abs(n.y)<.7)timber=vec2(dot(a,vec2(-n.z,n.x)),P.y);
  if(U.y>.5)timber=timber.yx;
  float w=timber.x,along=timber.y,fade=1.-smoothstep(.002,.012,px);
  float bend=smoothNoise(vec2(w*6.,along*.9));
  float g=smoothNoise(vec2(w*53.+3.*bend,along*2.1)),h=smoothNoise(vec2(w*310.+14.*bend,along*7.));
  c*=1.+((g-.5)*.56+(h-.5)*.31)*fade;
  if(kind==${LACQUER}){
   // 窓際の薄い円卓。磨いた木目は直射の中にも残る。
   c*=mix(vec3(.82,.77,.71),vec3(.36,.35,.32),day);gloss=.62;blur=.21;
  }else if(ra<3.3&&P.y<${f(TOP-.035)}&&n.y>.7){
   // ワイン庫の棚板は上段と瓶の陰に入る。ガラスの反射は扉に任せる。
   shade=.35;veil=.16;gloss=.018;
  }else{gloss=.55;blur=.45;}
 }else if(kind==${OAK}){
  // 額と棚の桟。縦材と横材で導管の向きを替える。
  vec2 grain=vec2(dot(a,vec2(-n.z,n.x)),P.y);
  if(U.y>.5)grain=grain.yx;
  c*=1.+.41*(smoothNoise(grain*vec2(284.,10.))-.5)*(1.-smoothstep(.001,.008,px));
 }else if(kind==${COPPER}){
  // 銅色の丸棒。金属なので地の色は出ず、映った部屋に銅の色が付く。影は赤茶に沈み、硝子側の筋は白っぽく光る。
  float deep=ra<3.02&&P.y<7.62?mix(.30,1.,smoothstep(2.6,3.02,ra)):1.;
  vec3 seen=around(P,ray,.12)*deep;
  // 棒どうしが映し合う暗い所は、銅の色が二度掛かって赤くなる。
  float t=smoothstep(.10,.62,seen.g);
  vec3 result=mix(c*c*.85,mix(c,vec3(1.,.93,.90),.30),t)*seen*(.60+.35*t)+c*light(P,n,1.)*.04*deep;
  gl_FragColor=vec4(haze(pow(result,vec3(.4545)),P),1.);return;
 }else if(kind==${TERRAZZO}){
  // 骨材入りの天板。細片は近くだけ見せ、遠くは平均の色へ寄せる。
  vec2 surface=abs(n.y)>.6?a:vec2(dot(a,vec2(-n.z,n.x)),P.y);
  vec2 s=surface/.007,i=floor(s),q=fract(s)-.5;
  float r=hash(i),size=.08+.20*hash(i+3.),aa=min(.16,.35*px/.007);
  q-=(vec2(hash(i+7.),hash(i+11.))-.5)*.39;
  float chip=1.-smoothstep(size-.04-aa,size+.04+aa,length(q*vec2(1.,.76+.6*r)));
  vec3 tone=mix(vec3(3.2,3.1,3.),vec3(.64,.45,.38),step(.53,r));
  tone=mix(tone,vec3(.12,.13,.15),step(.78,r));
  c*=mix(vec3(1.07),mix(vec3(.99),tone,chip),1.-smoothstep(.0015,.005,px));
  gloss=1.;blur=.06;coat=.21;grow=pow(1.-facing,4.2);
  if(abs(n.y)<.5){c*=vec3(.84,.75,.68);coat=.07;}
  else c*=vec3(1.12,1.22,1.29);
 }else if(kind==${VELVET}){
  float nap=smoothNoise(P.xz*170.+P.y*130.);
  c*=1.+.30*(smoothNoise(P.xz*9.+P.y*7.)-.5)+.20*(nap-.5)*(1.-smoothstep(.002,.01,px));
  // 毛足は斜めから見ると明るい。
  c*=1.+1.1*pow(1.-facing,2.5);
  shade*=(.55+.45*smoothstep(${f(F3)},${f(F3+.3)},P.y))*(.68+.32*max(0.,n.y));
  // 座は背に囲まれて光が届きにくい。割合は頂点が持つ。
  veil=1.-U.y;
 }else if(kind==${VINYL}){
  float g=smoothNoise(P.xz*2.7)*.4+smoothNoise(P.xz*19.)*.3+hash(floor(P.xz*240.))*.3*(1.-smoothstep(.002,.007,px));
  c*=1.+.24*(g-.42);
  gloss=.5;blur=.55;
 }else if(kind==${GLOSS}){
  gloss=ra<3.3&&P.y<${f(TOP)}?.06:1.;blur=.03;
 }else if(kind==${METAL}){
  // 細い筋の入った金属。
  vec3 soft=light(P,normalize(n*.6+ray),1.);
  vec3 result=c*(soft*.85+.12*light(P,n,1.))*(.94+.12*smoothNoise(vec2(P.y*230.,ra*3.)))+grow*soft*.25;
  if(car>.5)result=c*vec3(1.,.95,.88)*(.72+.18*n.y+.12*abs(ray.y));
  gl_FragColor=vec4(haze(pow(result,vec3(.4545)),P),1.);return;
 }else if(kind==${GLASSWARE}){
  c*=.7;gloss=1.;blur=.08;
 }else if(kind==${CELLAR}){
  // 冷蔵庫内は暗く、丸い瓶底の縁だけが細く窓を拾う。
  shade=.42;gloss=.046;coat=.021;blur=.18;
 }else if(kind==${SEAL}){
  gloss=.9;blur=.35;
 }else if(kind==${SHADE}){
  shade*=.35;
 }
 // 棚の中は、並んだ瓶と棒が光を遮る。
 if(ra<3.02&&P.y>${f(TOP+.01)}&&P.y<7.62&&ra>${f(hub+.05)}&&(kind==${GLASSWARE}||kind==${SEAL}||kind==${PLAIN})){shade*=mix(.05,.26,smoothstep(2.55,3.02,ra));gloss*=mix(.25,1.2,smoothstep(2.55,3.02,ra));}
 vec3 lamp;
 if(car>.5)lamp=vec3(.92,.86,.78)*(.72+.22*n.y);
 else if(kind==${VINYL}&&n.y>.9&&P.y<${f(F3+.02)}){vec2 e=ground(P.xz);lamp=skyTint()*e.x+lampTint()*(.90+.10*e.y)*(dark<.01?1.:mix(1.,.52+3.1*lobe(cell(place(P+vec3(0.,.3,0.)),1.),n,${f(top[1])}),dark));}
 else lamp=light(P,n,shade)*mix(1.,shade,.6)*veil;
 vec3 result=c*lamp;
 if(gloss>0.&&car<.5)result=result*(1.-gloss*grow*.6)+gloss*(coat+(1.-coat)*grow*(1.-.5*blur))*around(P,ray,blur)*mix(1.,shade,.7);
 // 直射日光は硝子から客席と受付台までに限る。
 if(day>.01&&rb<4.7&&car<.5&&P.y<${f(CEIL3-.05)}){
  float direct=max(0.,dot(n,sun));
  if(kind==${LACQUER})direct*=.82;
  // 摩席03の窓下と床。直射がある時も窓台の水平面と灰色の床を白一色にしない。
  if(kind==${PLAIN}&&abs(P.y-${f(F3+.03)})<.002&&rb>3.84&&n.y>.9)direct*=.17;
  if(kind==${VINYL}&&n.y>.9&&P.y<${f(F3+.02)})direct*=.65;
  // 窓際の柱と桟。面の明暗差を残したまま、直射を受ける側の強さを抑える。
  if(kind==${PLAIN}&&rb>3.65&&abs(n.y)<.1)direct*=.35;
  if(direct>.01)result+=c*mix(vec3(2.6,2.4,2.1),vec3(2.3,1.05,.46),dusk)*direct*sunlight(b,P.y)*day*(1.-rain*.92)*(1.-.35*dusk);
 }
 gl_FragColor=vec4(haze(pow(max(result,vec3(0.)),vec3(.4545)),P),1.);
}`
export function wineLight(light,prints){
 const glow=glowMap(),m=new T.ShaderMaterial({vertexShader:vert,fragmentShader:varying+air+tools+main,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,prints:{value:prints},glow:{value:glow}}})
 m.addEventListener('dispose',()=>glow.dispose())
 return m
}

// 3階の窓は従来の glazing(light,null) の無地の硝子と同じ式。
// 同じ描画で冷蔵庫・額・瓶も透過させる。店専用なので印刷膜を読まない。
const transparent=varying+air+`
uniform float captureFloor;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 float dark=max(after,night);
 float edge=pow(1.-clamp(dot(n,eye),0.,1.),4.);
 vec3 ray=reflect(-eye,n);
 float alpha=.045+.44*edge*(1.-.6*dark);
 vec3 c;
 if(U.x> -1.5){
  ray.y=abs(ray.y)+.02;
  c=atmosphere(normalize(ray))*(1.-.86*dark);
 }else{
  // 摩訪03の明るい帯から、窓側の光を拾う方位の幅を近似。
  // 右扉で木の棚をまたぐ明るい映りを、扉の地色として固定しない。
  float az=ray.z/max(.001,length(ray.xz));
  float open=smoothstep(.46,.55,az)*smoothstep(-.1,.3,-ray.x);
  c=mix(vec3(.79,.85,.92)*(1.-.34*rain),vec3(.35,.29,.23),dark);
  if(U.x> -2.5){
   alpha=.018+.61*open*(1.-.92*dark)+.16*edge;
  }else if(U.x> -3.5){
   alpha=.017+.038*open+.17*edge;
  }else{
   float rim=1.-abs(dot(normalize(toolNormal),eye));
   alpha=.065+.32*rim*rim;
  }
 }
 gl_FragColor=vec4(haze(c,P),alpha);
}`
export function wineGlass(light){
 return new T.ShaderMaterial({vertexShader:vert,fragmentShader:transparent,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...light.uniforms}})
}
