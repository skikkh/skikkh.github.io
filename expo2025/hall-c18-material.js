// C18 の材。土の壁、レンガ、釉薬タイル、骨材床、乳白アクリル、円筒の映像を数枚のプログラムにまとめる。
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'
import {frame,HUB,FL,DECK,WALL_IN,stair} from './hall-c18-plan.js'
// U.x の整数部が材の番号。U.y は材ごとの値。
export const K={clay:1,cave:2,floor:3,black:4,glow:5,plinth:6,glass:7,brick:8,tile:9,deck:10,wood:11,metal:12,lamp:13,niche:14,goods:15,glaze:16,epilogue:17,gravel:18}
const f=n=>n.toFixed(6)
const place=`
 const vec4 grid=vec4(${f(frame.X0)},${f(frame.Z0)},${f(frame.C)},${f(frame.S)});
 vec2 plan(vec3 p){vec2 q=p.xz-grid.xy;return vec2(dot(q,grid.zw),q.x*grid.w-q.y*grid.z);}
 float chaos(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float cloudy(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
  return mix(mix(chaos(i),chaos(i+vec2(1,0)),q.x),mix(chaos(i+vec2(0,1)),chaos(i+1.),q.x),q.y);}
`
const solid=varying+air+shade+`
 uniform float captureFloor;
 uniform vec2 rideC18;
 `+place+`
 float course(vec2 p,vec2 unit,float dist,out float id){
  // レンガ・タイルの半枚ずらし。遠くでは目地の面積比だけを残す。
  vec2 q=p/unit;q.x+=.5*mod(floor(q.y),2.);id=chaos(floor(q));
  // 目地7mm。画素の幅で平均し、細かくなりすぎたら面積比へ移して縞を防ぐ。
  vec2 w=max(fwidth(p),vec2(.0004)),g=(.5-abs(fract(q)-.5))*unit;
  vec2 far=smoothstep(unit*.30,unit*.75,w);
  vec2 line=mix(clamp((.0035+.5*w-g)/w,0.,1.),.007/unit,far);
  id=mix(id,.5,max(far.x,far.y));
  return 1.-(1.-line.x)*(1.-line.y);
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec2 L=plan(P);
  vec3 eye=cameraPosition-P;float dist=length(eye);eye/=dist;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,eye)<0.)n=-n;
  int kind=int(U.x+.5);
  float late=max(night,after),up=n.y;
  vec2 side=normalize(n.xz+vec2(.00001,0.));
  float run=dot(P.xz-grid.xy,vec2(-side.y,side.x));
  float r=distance(L,vec2(${f(HUB[0])},${f(HUB[1])}));
  vec3 base=col,result;
  // 屋外の面は共通の太陽と影で受ける。夜は柱頭の投光と壁際の灯。
  bool open=kind==8||kind==10||kind==11||kind==16||kind==17||kind==18;
  vec3 outside=vec3(0.);
  if(open){
   float direct=lightAt(P,n)*max(0.,dot(n,sun))*(1.-late);
   vec3 skyFill=mix(vec3(.33,.37,.43),vec3(.30,.24,.27),dusk)*(.62+.38*up)*(1.-late);
   outside=skyFill+direct*mix(vec3(1.02,.93,.79),vec3(.92,.53,.28),dusk);
  }
  if(kind==1||kind==2||kind==6||kind==17){
   // 横に櫛引きした土の仕上げ。
   float fine=1.-smoothstep(3.,13.,dist);
   float comb=cloudy(vec2(run*2.3+3.*cloudy(vec2(run*.7,P.y*9.)),P.y*86.))-.5;
   float broad=cloudy(vec2(run*.8,P.y*3.1))-.5;
   base*=1.+fine*.30*comb+.09*broad;
  }
  if(kind==1){
   // 前室から廊下。外光は口からの距離で落ち、奥は埋込灯と水面のような光が揺れる。
   float depth=max(0.,L.x-7.5)+max(0.,L.y-11.);
   float day=(1.-late)*exp(-.34*depth);
   vec2 w=abs(up)>.7?L*1.4:vec2(run*.9,P.y*1.5);
   float flow=cloudy(w+vec2(time*.07,-time*.05))*cloudy(w*1.7-vec2(time*.05,time*.08));
   float dapple=smoothstep(.22,.55,flow)*smoothstep(1.,6.,depth);
   float cone=.5+.5*cos((L.x-5.)*4.654);
   vec3 warm=vec3(1.,.76,.44)*(.19+.075*cone*smoothstep(3.3,1.2,P.y)+.24*dapple);
   result=base*(warm+vec3(.60,.56,.47)*day);
   result*=mix(1.,.68,step(.7,-up));
  }else if(kind==2){
   // 展示室。壁の上側だけが琥珀色に浮き、床際は暗い。
   float high=smoothstep(.1,3.7,P.y);
   result=base*vec3(.86,.78,.46)*(.022+.150*high*high)*(.72+.28*cloudy(vec2(run*.35,1.)));
  }else if(kind==3){
   float sand=cloudy(L*41.)*.5+cloudy(L*113.)*.5-.5;
   base*=1.+sand*.24*(1.-smoothstep(4.,18.,dist))+.13*(cloudy(L*.9)-.5);
   bool corridor=L.y<6.8||L.x>28.4&&L.y<12.6||.7666*L.x-.6421*L.y<.3;
   float depth=max(0.,L.x-7.5)+max(0.,L.y-11.);
   if(corridor){
    float day=(1.-late)*exp(-.34*depth);
    float flow=cloudy(L*1.1+vec2(time*.07,-time*.05))*cloudy(L*1.9-vec2(time*.05,time*.08));
    result=base*(vec3(1.,.77,.46)*(.16+.27*smoothstep(.2,.55,flow)*smoothstep(1.,6.,depth))+vec3(.62,.58,.49)*day);
   }else{
    float ring=exp(-1.1*max(0.,r-3.56));
    result=base*(vec3(.043,.035,.021)+vec3(.010,.036,.045)*ring);
   }
  }else if(kind==4)result=base*(.012+.03*max(0.,up));
  else if(kind==5){
   // 下から照らした乳白アクリル。台に接する縁が最も明るい。
   float edge=pow(1.-abs(dot(n,eye)),2.);
   // 面の向きで濃淡を残し、実写の座席や円盤のように稜線が読める明るさにする。
   float face=.62+.38*abs(dot(n,normalize(vec3(.42,.55,.72))));
   result=col*(vec3(.40,.35,.30)*face+vec3(1.15,.93,.62)*exp(-U.y*30.)+.10*edge);
  }else if(kind==6)result=base*vec3(.92,.80,.52)*(.030+.045*exp(-2.4*max(0.,1.1-P.y)));
  else if(kind==7){
   float edge=pow(1.-max(0.,dot(n,eye)),4.);
   result=vec3(.007,.0065,.006)+edge*vec3(.075,.052,.03);
  }else if(kind==8){
   float id,seam=course(abs(up)>.7?L:vec2(run,P.y),vec2(.24,.039),dist,id);
   base*=(.90+.20*id)*(1.-.62*seam);
   float foot=exp(-.95*max(0.,P.y-.15));
   result=base*(outside+late*vec3(.62,.41,.21)*(.10+.75*foot));
  }else if(kind==9){
   float id,seam=course(abs(up)>.7?L:vec2(run,P.y),vec2(.24,.0585),dist,id);
   vec3 h=normalize(eye+normalize(vec3(.2,.9,.1)));
   float gloss=pow(max(0.,dot(n,h)),30.)*(1.-seam);
   base=mix(base*(.55+.9*id),vec3(.46,.36,.23),seam);
   result=base*(vec3(.66,.60,.52)+.45*max(0.,up)+.30*(1.-late)*exp(-.8*max(0.,.7666*L.x-.6421*L.y)))+gloss*vec3(.55,.52,.45);
  }else if(kind==10||kind==18){
   if(kind==10&&L.x>${f(stair[0])}&&L.x<${f(stair[1])}&&L.y>${f(stair[2])}&&L.y<${f(stair[3])})discard;
   // 樹脂で固めた明るい骨材。粒は近くだけ、離れると平均色にする。
   float grit=cloudy(L*160.)*.6+chaos(floor(L*230.))*.4-.5;
   base*=1.+grit*.62*(1.-smoothstep(2.,9.,dist))+.09*(cloudy(L*1.3)-.5);
   vec3 lamp=vec3(.021,.025,.029);
   if(kind==10){
    // 夜の木漏れ日。柱頭の灯が床に落とす葉形の濃淡。
    float leaf=smoothstep(.36,.62,cloudy(L*3.1)*.6+cloudy(L*7.3)*.4);
    lamp+=vec3(.19,.215,.215)*leaf*(.35+.65*cloudy(L*.31))+vec3(1.05,.86,.60)*exp(-3.4*max(0.,r-4.12));
   }else lamp+=vec3(.20,.135,.072);
   result=base*(outside+late*lamp);
  }else if(kind==11){
   float grain=cloudy(vec2(run*70.,P.y*1.7+run*9.));
   base*=.80+.38*grain;
   result=base*(outside+late*vec3(.72,.46,.22)*(.10+.9*exp(-1.5*max(0.,P.y-${f(DECK)}))));
  }else if(kind==12){
   float edge=pow(1.-abs(dot(n,eye)),3.);
   float sheen=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(-.3,.9,.2)))),18.);
   result=base*(.10+.12*(1.-late)*max(0.,up)+.55*sheen)+edge*vec3(.045,.041,.034);
  }else if(kind==13)result=col;
  else if(kind==14)result=base*(.74+.36*max(0.,-up)+.22*smoothstep(.5,2.6,P.y));
  else if(kind==15)result=base*(vec3(.52,.47,.40)+.34*max(0.,up)+.10*n.x);
  else if(kind==16){
   // 青緑の流し釉。上縁から濃淡が垂れ、上面は明るい。
   float drip=cloudy(vec2(atan(n.x,n.z)*9.,4.))*.16;
   float h=U.y;
   base=mix(base,vec3(.006,.029,.045),smoothstep(.42+drip,.60+drip,h)*(1.-smoothstep(.93,.99,h))*.72);
   float g=pow(max(0.,dot(reflect(-eye,n),normalize(sun+vec3(0.,.35,0.)))),24.);
   result=base*(outside+.05+late*vec3(.24,.21,.17))+g*(.5*(1.-late)+.12);
  }else if(kind==17)result=base*(outside+late*vec3(.42,.27,.13)*(.18+.62*exp(-1.1*fract(U.y)*4.)));
  else result=base*(outside+.03);
  // 昼に外から見ると、目が外の明るさに慣れているので奥は暗く沈む（360度実写539、動画530秒）。入口へ近づくほど中の見え方へ戻す。
  if(!open&&P.y<4.6){
   vec2 E=plan(cameraPosition);
   float away=(1.-late)*smoothstep(1.5,9.,.6421*E.y-.7666*E.x),deep=smoothstep(0.,2.5,.7666*L.x-.6421*L.y);
   result*=mix(1.,mix(.40,.07,deep)*(kind==9||kind==14?.45:1.),away);
  }
  // 屋上の円筒の足元の線灯は、昼は光って見えない。
  if(kind==13&&P.y>4.6)result*=mix(.28,1.,late);
  // 計算は線形、会場の仕上げは表示値で受けるので、ここで直す。
  gl_FragColor=vec4(haze(pow(max(result,vec3(0.)),vec3(.4545)),P),1.);
 }`
const inkShader=varying+air+`
 uniform float captureFloor;uniform sampler2D inkC18;
 void main(){
  if(P.y<captureFloor)discard;
  float a=texture2D(inkC18,U).r;
  if(a<.004)discard;
  gl_FragColor=vec4(haze(col,P),a);
 }`
const filmShader=varying+air+`
 uniform float captureFloor;uniform sampler2D filmC18;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 c=texture2D(filmC18,U).rgb;
  gl_FragColor=vec4(haze(c*col,P),1.);
 }`
// 円筒。U.x は全周で0〜1（2以上は展示室側）、U.y は床からの高さ。
const showShader=varying+air+`
 uniform float captureFloor;uniform sampler2D showC18;uniform vec2 rideC18;
 void main(){
  if(P.y<captureFloor)discard;
  float outer=step(1.5,U.x),a=fract(U.x),y=U.y;
  vec2 dx=vec2(dFdx(U.x),0.),dy=vec2(dFdy(U.x),0.);
  float k=1./2048.;
  vec3 root=textureGrad(showC18,vec2(a,mix(510.,2.,clamp(y/3.94,0.,1.))*k),dx,dy).rgb;
  vec3 result;
  if(outer>.5)result=root*vec3(.92,1.02,1.08)+vec3(.010,.019,.021);
  else{
   float s=rideC18.x;
   vec3 iwan=textureGrad(showC18,vec2(a,mix(1276.,516.,clamp(y/8.12,0.,1.))*k),dx,dy).rgb;
   vec3 vale=textureGrad(showC18,vec2(a,mix(2044.,1284.,clamp((y-1.2)/6.9,0.,1.))*k),dx,dy).rgb;
   result=mix(root*(1.-smoothstep(3.2,3.94,y)),iwan,smoothstep(.03,.16,s));
   result=mix(result,vale,smoothstep(.52,.72,s));
   result*=mix(1.05,.80,smoothstep(.03,.16,s))*(1.-.75*smoothstep(7.2,8.1,y));
  }
  // 18枚の面の継ぎ目。
  float joint=abs(fract(a*18.+.5)-.5)*1.16;
  result*=.16+.84*smoothstep(.006,.014+.0015*distance(cameraPosition,P),joint);
  gl_FragColor=vec4(haze(result,P),1.);
 }`
// U.x の整数 1=展示の硝子、2=ステンレスの網。
const clearShader=varying+air+place+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=cameraPosition-P;float dist=length(eye);eye/=dist;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  float a;vec3 c;
  if(U.x>1.5){
   vec2 side=normalize(n.xz+vec2(.00001,0.));
   vec2 q=vec2(dot(P.xz,vec2(-side.y,side.x)),P.y*.62);
   vec2 m=abs(fract(vec2(q.x+q.y,q.x-q.y)*13.)-.5);
   float w=.026+dist*.0065;
   a=mix(1.-smoothstep(w*.5,w,min(m.x,m.y)),.10,smoothstep(5.,16.,dist))*.72;
   c=mix(vec3(.42,.43,.44),vec3(.058,.05,.043),max(night,after));
  }else{
   float edge=pow(1.-abs(dot(n,eye)),3.);
   a=.055+.45*edge;c=vec3(.11,.15,.17)*(.25+edge)*col;
  }
  gl_FragColor=vec4(haze(c,P),a);
 }`
export function materials(light,maps){
 const uniforms={...light.uniforms,rideC18:{value:new T.Vector2()},inkC18:{value:maps.ink},filmC18:{value:maps.film},showC18:{value:maps.show}}
 const make=(fragmentShader,clear)=>{
  const m=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader,vertexColors:true,side:T.DoubleSide})
  if(clear){m.transparent=true;m.depthWrite=false;m.forceSinglePass=true}
  return m
 }
 return {ride:uniforms.rideC18.value,solid:()=>make(solid),ink:()=>make(inkShader,true),film:()=>make(filmShader),show:()=>make(showShader),clear:()=>make(clearShader,true)}
}
export {FL,WALL_IN}
