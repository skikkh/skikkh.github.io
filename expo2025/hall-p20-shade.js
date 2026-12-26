// P20 の材質。会期写真の見え方に合わせた画面上の明るさを、部屋ごとの光で組む。
// 映像は上映の再現ではなく、青緑の魚群と水面の光を題材にした静止の描き起こし。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {islands,spline} from './hall-p20-plan.js'
// 材の番号
export const K={plain:0,glow:1,floorOne:2,ribbonIn:3,ribbonOut:4,wallTwo:5,floorTwo:6,mirror:7,wood:8,rope:10,globe:11,gold:12,sea:13,concrete:14,soffit:15,mesh:16,yarn:17,deep:18,porch:19,tile:20,glass:0}
const vertex=`
attribute vec3 tone;
attribute vec4 mark;
uniform float time;
varying vec3 P,Q,N20,tint20,eye20;
varying vec2 at20;
varying vec3 mark20;
void main(){
  Q=position;
  float sway=mark.w/255.;
  if(sway>0.){
    // 風と来場者で触れる程度の小さな揺れ。振幅は推定で、下端でも約2cm。
    float phase=dot(position.xz,vec2(.83,.47));
    Q.x+=sway*.021*(sin(time*.83+phase)+.4*sin(time*1.71+phase*2.3));
    Q.z+=sway*.017*(cos(time*.71+phase*1.4)+.35*sin(time*1.39+phase));
  }
  P=(modelMatrix*vec4(Q,1.)).xyz;
  N20=normal;tint20=tone;at20=uv;mark20=vec3(mark.x,mark.y,mark.z/255.);
  vec3 c=cameraPosition-modelMatrix[3].xyz;
  eye20=vec3(dot(c,modelMatrix[0].xyz),dot(c,modelMatrix[1].xyz),dot(c,modelMatrix[2].xyz));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const common=`
uniform float captureFloor;
varying vec3 P,Q,N20,tint20,eye20;
varying vec2 at20;
varying vec3 mark20;
float rnd20(vec2 p){p=fract(p*vec2(.1031,.1097));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float noise20(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(rnd20(i),rnd20(i+vec2(1.,0.)),f.x),mix(rnd20(i+vec2(0.,1.)),rnd20(i+vec2(1.,1.)),f.x),f.y);
}
float fbm20(vec2 p){return .55*noise20(p)+.3*noise20(p*2.07+7.1)+.15*noise20(p*4.3+3.7);}
// 等間隔の線。w は半幅、値は fract の単位。
float line20(float x,float w){
  float d=max(fwidth(x),.0004),a=abs(fract(x+.5)-.5);
  return (1.-smoothstep(w-d*.6,w+d*.6,a))*min(1.,w*2.4/d);
}`
function chain(){
  // 床の光と等高線に使う、展示台の背骨と半幅。
  return islands.flatMap(o=>spline(o.spine.map((p,i)=>[...p,o.width[i]]),5).map(p=>new T.Vector3(p[0],p[1],p[2])))
}
const sea=`
uniform vec3 stand20[30];
float stands20(vec2 p){
  float near=9.;
  for(int i=0;i<30;i++){
    if(i==5||i==11||i==17||i==23||i==29)continue;
    vec3 a=stand20[i],b=stand20[i+1];
    vec2 e=b.xy-a.xy;
    float t=clamp(dot(p-a.xy,e)/max(dot(e,e),.0001),0.,1.);
    float d=length(p-a.xy-e*t)-mix(a.z,b.z,t);
    near=min(near,d);
  }
  return near;
}
// 第2室の壁と床で続く静止画。w=(弧長, 高さ)、床では (u, d)。
vec3 school20(vec2 w,float px){
  vec3 c=vec3(0.);
  for(int k=0;k<2;k++){
    float s=k==0?1.:.63;
    vec2 cell=vec2(.66,.27)*s,q=w+float(k)*vec2(3.7,1.1);
    q.y+=.16*sin(q.x*.55+float(k)*2.)+.05*sin(q.x*1.7);
    float row=floor(q.y/cell.y);
    q.x+=row*.37*s;
    vec2 id=vec2(floor(q.x/cell.x),row),f=fract(q/cell)-.5;
    float r=rnd20(id+float(k)*17.);
    f.x+=(r-.5)*.34;f.y+=(rnd20(id+41.)-.5)*.42;
    vec2 m=f*cell/s;
    float lean=.3*sin(q.x*.41+q.y*.9)+.22*(r-.5);
    m=vec2(m.x*cos(lean)+m.y*sin(lean),m.y*cos(lean)-m.x*sin(lean));
    float body=length(m*vec2(1.,3.1+r))-.12-.035*rnd20(id+3.);
    float tail=max(abs(m.y)-(m.x-.12)*.62,abs(m.x-.16)-.045);
    float fish=min(body*.42,tail);
    float swarm=smoothstep(.34,.72,fbm20(w*vec2(.17,.42)+vec2(4.3,1.7)));
    float ink=(1.-smoothstep(-px,px+.004,fish))*step(r,.1+.72*swarm)*(.45+.55*rnd20(id+23.))*(k==0?1.:.55);
    c+=ink*mix(vec3(.05,.33,.33),vec3(.24,.78,.71),smoothstep(-.03,.03,m.y)*rnd20(id+9.));
  }
  return c;
}
vec3 water20(vec3 q,float ground,float px){
  vec2 mid=q.xz-vec2(-5.9,13.2);
  float arc=atan(mid.y,mid.x)*7.4;
  if(ground>.5){
    float a=noise20(q.xz*vec2(1.5,3.1)+fbm20(q.xz*.8)*2.4),b=noise20(q.zx*vec2(2.7,1.3)+5.+fbm20(q.xz*1.3)*2.);
    float glint=pow(1.-abs(2.*a-1.),5.)*.75+pow(1.-abs(2.*b-1.),7.)*.6;
    float broad=fbm20(q.xz*.36+2.);
    vec3 c=mix(vec3(.008,.085,.135),vec3(.03,.29,.33),broad);
    return c+vec3(.05,.47,.46)*glint*(.35+broad);
  }
  float y=q.y/3.9;
  vec3 c=mix(vec3(.012,.2,.225),vec3(.014,.25,.36),smoothstep(0.,.62,y));
  c=mix(c,vec3(.06,.42,.6),smoothstep(.62,1.05,y));
  float streak=noise20(vec2(arc*.8+fbm20(vec2(arc*.6,q.y))*1.4,q.y*5.2));
  c+=vec3(.02,.33,.32)*pow(streak,2.2);
  c*=.82+.6*fbm20(vec2(arc*.23,q.y*.45)+1.3);
  // 斜めに差す水面からの光。
  float ray=pow(noise20(vec2(arc*1.15+q.y*.55,.7)),3.);
  c+=vec3(.07,.26,.31)*ray*smoothstep(.1,1.,y);
  return c+school20(vec2(arc,q.y),px);
}`
const light=`
vec3 lamp20(float zone,vec3 q,vec3 n,float e){
  if(zone<.5){
    float day=exp(-.62*length(q.xz-vec2(20.,13.4)));
    float art=exp(-.42*dot(q-vec3(17.9,2.5,12.6),q-vec3(17.9,2.5,12.6)));
    return vec3(.33,.34,.37)*(.72+.28*n.y)+vec3(.62,.68,.74)*day*mix(1.,.16,e)+vec3(.74,.69,.61)*art;
  }
  if(zone<1.5){
    float up=.5+.5*n.y;
    // 入口側は紫、西側は青緑。会期写真二枚の床と台側面の画素値へ合わせた。
    vec3 c=mix(vec3(.19,.16,.4),vec3(.5,.45,.82),up);
    c=mix(c,mix(vec3(.02,.27,.52),vec3(.12,.5,.85),up),.85*smoothstep(12.,5.,q.x));
    return c+vec3(.82,.84,.95)*exp(-7.5*max(0.,q.y-.05))*(1.-.6*up);
  }
  if(zone<2.5)return vec3(.07,.12,.78)*(.7+.3*n.y)+vec3(.05,.42,.4)*exp(-1.1*length(q.xz-vec2(.8,9.9)));
  if(zone<3.5){
    vec3 c=vec3(.055,.33,.37)*(.8+.2*n.y);
    return c*mix(1.,.42,smoothstep(3.6,4.5,q.y));
  }
  if(zone<4.5){
    float front=exp(-.5*max(0.,q.z-15.9));
    return vec3(.2,.23,.29)*(.75+.25*n.y)+vec3(.02,.2,.23)*front;
  }
  if(zone>5.5){
    // 飲食店。白い壁と間接光で明るく、昼は正面の硝子から外光が入る。
    float glassy=smoothstep(-14.,-12.2,q.x)*(1.-smoothstep(-8.4,-5.,q.x));
    float sun=(1.-e)*glassy*exp(-.62*max(0.,31.4-.075*q.x-q.z));
    vec3 c=vec3(.89,.87,.835)*(.86+.09*n.y);
    c+=vec3(.2,.24,.29)*sun*(.55+.45*abs(n.z));
    // 夜は店内写真に合わせて全体を落とし、間接光と、棒状の灯りを受ける水平面を際立たせる。
    return c*(1.-mix(.14,.36,e)*smoothstep(2.6,4.4,q.y))*mix(1.,.76+.26*max(0.,n.y),e);
  }
  // 売店。正面からの外光と、棚の裏の温かい灯りで奥行きを作る。
  float open=smoothstep(21.,31.,q.z)*(.55+.45*smoothstep(-8.,-1.,q.x));
  vec3 c=vec3(.42,.44,.46)*(.72+.28*n.y);
  c+=vec3(.36,.41,.46)*open*mix(1.,.1,e)*(.7+.3*n.z);
  vec2 rack=q.xz-clamp(dot(q.xz-vec2(-3.9,23.1),vec2(.972,-.235)),0.,5.3)*vec2(.972,-.235)-vec2(-3.9,23.1);
  float warm=exp(-1.05*length(rack))+.75*exp(-.9*length(q.xz-vec2(2.9,24.6)));
  c+=vec3(.46,.37,.24)*warm*smoothstep(4.4,1.2,q.y);
  return c*mix(1.,.86,e);
}`
const body=`
void main(){
  if(P.y<captureFloor)discard;
  float kind=floor(mark20.x+.5),zone=mark20.y,aux=mark20.z;
  vec3 n=normalize(N20),ray=Q-eye20;
  float dist=length(ray);
  vec3 v=ray/max(dist,.001);
  if(dot(n,v)>0.)n=-n;
  float e=max(night,smoothstep(.12,.89,after)),alpha=1.;
  float px=max(dist*.0011,.0009);
  vec3 base=tint20,c;
  vec3 lit=lamp20(zone,Q,n,e);
  float edge=pow(1.-abs(dot(n,v)),3.);
  if(kind<.5){
    c=base*lit*(zone>5.5?.985+.03*noise20(Q.xz*31.+Q.y*17.):.96+.08*noise20(Q.xz*31.+Q.y*17.));
    c+=lit*edge*.05;
    // 飲食店の間接光。長椅子の背から上へ、円形の台では天板の下から下へ弱まる。
    if(zone>5.5)c+=base*aux*vec3(.42,.405,.37)*mix(1.,1.35,e)*(Q.y>.92?exp(-1.35*(Q.y-.92)):exp(-3.6*(.92-Q.y)));
  }else if(kind<1.5){
    c=base*(.35+1.5*aux);
  }else if(kind<2.5){
    // 第1室。台の足元から広がる白い灯り。等高線は別の帯で床に載せる。
    float d=stands20(Q.xz);
    vec3 paint=mix(vec3(.29,.255,.5),vec3(.03,.27,.68),smoothstep(12.,5.,Q.x));
    paint*=.78+.24*fbm20(Q.xz*1.7);
    vec3 r=reflect(v,vec3(0.,1.,0.));
    // 映像帯の映り込みを、磨いた塗り床の低い反射として足す。
    paint+=vec3(.15,.14,.36)*pow(1.-max(0.,-v.y),3.)*(.6+.4*sin(dot(Q.xz+r.xz*2.4,vec2(.9,.7))));
    paint+=vec3(.86,.87,.98)*(exp(-3.6*max(0.,d))*.85+.13*exp(-1.1*max(0.,d)));
    c=paint;
  }else if(kind<3.5){
    // 映像帯の内側。紫の地に細い等高線、台の真上には静止した海の光。
    float s=at20.x,t=at20.y,iso=fbm20(vec2(s*.34,t*.9+s*.05));
    vec3 violet=mix(vec3(.31,.2,.9),vec3(.55,.46,1.),smoothstep(.2,.95,t)*.6+.4*iso);
    vec3 aqua=vec3(.07,.68,.73);
    c=mix(violet,aqua,smoothstep(.56,.72,noise20(vec2(s*.19+3.1,2.3))));
    float show=smoothstep(.12,.5,aux);
    vec3 picture=mix(vec3(.05,.42,.62),vec3(.9,.95,.86),pow(fbm20(vec2(s*2.1+t,t*3.4+fbm20(vec2(s,t*2.))*2.)),2.3)*1.7);
    c=mix(c,picture,show*.86);
    c*=1.-.2*line20(iso*15.,.045)*(1.-.5*show);
    c*=.72+.28*smoothstep(0.,.1,t)*smoothstep(1.,.9,t);
  }else if(kind<4.5){
    float s=at20.x,t=at20.y,wave=t*21.+2.6*sin(s*.42)+1.7*fbm20(vec2(s*.31,t*.8))*3.;
    c=mix(vec3(.05,.085,.17),vec3(.13,.2,.31),smoothstep(0.,1.,1.-t));
    c*=1.-.62*line20(wave,.1);
  }else if(kind<5.5){
    c=water20(Q,0.,px);
  }else if(kind<6.5){
    c=water20(Q,1.,px)*(.86+.14*noise20(Q.xz*23.));
  }else if(kind<7.5){
    // 天井の不定形の鏡。視線を下へ折り返し、床か壁のどちらに届くかを部屋の楕円で判定。
    vec3 r=vec3(v.x,-abs(v.y),v.z);
    vec2 k=vec2(7.25,8.),o=(Q.xz-vec2(-5.9,13.2))/k,g=r.xz/k;
    float a=dot(g,g),b=dot(o,g),h=dot(o,o)-1.;
    float side=(-b+sqrt(max(0.,b*b-a*h)))/max(a,.00001),down=(Q.y-.03)/max(.001,-r.y);
    vec3 hit=Q+r*min(side,down);
    c=water20(hit,step(down,side),px+.004)*.8+vec3(.012,.02,.026);
  }else if(kind<8.5){
    vec2 g=abs(n.y)>.6?Q.xz:vec2(Q.x+Q.z,Q.y*2.);
    g=mat2(.972,.235,-.235,.972)*g;
    float grain=fbm20(vec2(g.x*2.3,g.y*21.)),ring=line20(g.y*8.5+grain*1.8,.1);
    // 飲食店の家具は木目の淡い明るい板。
    c=base*lit*mix(1.,.86+.23*grain-.09*ring,zone>5.5?.42:1.);
    if(zone>5.5)c*=mix(1.,1.25,e*aux);
  }else if(kind<10.5){
    float twist=at20.y*13.+at20.x*2.,f=fwidth(twist);
    float strand=1.+.27*sin(twist*6.2831853)*(1.-smoothstep(.14,.5,f));
    if(at20.x>1.2)strand=.82;
    float side=.62+.38*max(0.,dot(n,-v));
    c=base*lit*strand*side*mix(.68,1.12,smoothstep(4.2,1.6,Q.y));
    // 昼の店内では、硝子に近い綱ほど外光を受けて明るい青灰色に見える。
    if(zone>5.5)c*=mix(mix(vec3(1.34,1.42,1.46),vec3(.9),smoothstep(-6.6,-3.6,Q.x)),vec3(1.),e);
  }else if(kind<11.5){
    vec4 map=texture2D(ink20,vec2(.367-at20.x,.5+at20.y*.5));
    c=map.rgb*(.9+.35*max(0.,-dot(n,v)))+vec3(.35,.5,.95)*edge*.6;
    c+=vec3(.55)*pow(max(0.,dot(reflect(v,n),normalize(vec3(.3,.9,.25)))),60.);
  }else if(kind<12.5){
    // 南蛮屏風の雲と霞。人物・船の図柄は描かず、金地の濃淡だけを残す。
    float cloud=fbm20(Q.xz*7.3);
    c=base*(.72+.5*cloud)*mix(vec3(1.),vec3(1.12,1.02,.82),aux);
    c+=vec3(.3,.24,.13)*exp(-9.*max(0.,.97-Q.y));
  }else if(kind<13.5){
    vec2 w=at20;
    float swell=fbm20(w*vec2(3.1,2.2)+fbm20(w*1.9)*1.6);
    c=mix(vec3(.015,.36,.46),vec3(.07,.7,.71),swell);
    float crest=pow(1.-abs(2.*noise20(w*vec2(2.3,4.1)+swell*2.6)-1.),9.);
    c=mix(c,vec3(.86,.98,.96),clamp(crest*(.35+swell)+.5*smoothstep(.66,.9,swell),0.,1.));
  }else if(kind<14.5){
    vec3 grit=vec3(noise20(Q.xz*39.)+noise20(Q.xz*13.))*.5;
    c=base*lit*(.86+.18*grit.r+.09*fbm20(Q.xz*.9));
    c+=lit*edge*.12;
  }else if(kind<15.5){
    // 折板の天井。ほぼ黒で、山谷だけがわずかに見える。
    float rib=line20(Q.x/.3,.17);
    c=base*lit*(1.-.45*rib);
  }else if(kind<16.5){
    // 綱を吊る格子。線のない所は抜く。
    vec2 g=Q.xz/.1;
    float bar=max(line20(g.x,.05),line20(g.y,.05));
    if(bar<rnd20(gl_FragCoord.xy)*.72+.18)discard;
    c=base*lit*.8;
  }else if(kind<17.5){
    float fuzz=.7+.5*noise20(at20*vec2(77.,61.)+Q.y*53.);
    c=base*lit*fuzz*(.7+.42*max(0.,dot(n,normalize(vec3(-.3,.75,-.6)))+.25));
    c+=base*lit*edge*.35;
  }else if(kind<18.5){
    // 海洋技術の画面。空・深い水・海底の光を一枚に置いた静止図。
    float y=at20.y;
    c=mix(vec3(.03,.09,.24),vec3(.02,.22,.42),smoothstep(.1,.8,y));
    c=mix(c,vec3(.62,.8,.93),smoothstep(.83,.87,y));
    c+=vec3(.16,.62,.78)*smoothstep(.2,0.,y+.07*noise20(vec2(at20.x*9.,1.)))*(.6+.6*fbm20(at20*11.));
    c+=vec3(.6,.62,.42)*exp(-26.*dot(at20-vec2(.63,.36),at20-vec2(.63,.36)));
  }else if(kind<19.5){
    // 正面側の床。既設の床の昼の濃淡と境で揃える。
    float open=1.-smoothstep(1.83,3.6,abs(Q.x-1.01));
    vec3 day=mix(vec3(.133,.152,.192),vec3(.503,.601,.72),smoothstep(26.48,32.17,Q.z));
    day=max(day,vec3(.17,.185,.205)*(.9+.2*fbm20(Q.xz*.9)));
    vec3 dark=vec3(.15,.15,.15)*(.9+.2*fbm20(Q.xz*.9));
    c=mix(day,dark,e)*(.93+.12*noise20(Q.xz*37.));
    vec2 rack=Q.xz-clamp(dot(Q.xz-vec2(-3.9,23.1),vec2(.972,-.235)),0.,5.3)*vec2(.972,-.235)-vec2(-3.9,23.1);
    c+=vec3(.25,.18,.1)*(exp(-1.3*length(rack))+.7*exp(-1.25*length(Q.xz-vec2(.18,26.2)))+.6*exp(-1.4*length(Q.xz-vec2(2.8,24.6))));
    c*=mix(1.,.94,open);
  }else{
    // 飲食店の床。店内写真の目地を床面へ戻し、約28×56cmの板の半分ずらしと約22度の傾きを得た。
    vec2 g=vec2(dot(Q.xz,vec2(.924,.383))/.56-.1,dot(Q.xz,vec2(-.383,.924))/.28+.4);
    g.x+=.5*mod(floor(g.y),2.);
    float joint=max(line20(g.x,.0035),line20(g.y,.007)),grit=noise20(Q.xz*47.);
    c=base*lit*(.9+.14*fbm20(Q.xz*2.6)+.07*grit+.04*(rnd20(floor(g))-.5))*(1.-.2*joint)*mix(vec3(1.06,1.12,1.18),vec3(.63,.61,.57),e);
    c+=vec3(.12,.115,.1)*pow(1.-max(0.,-v.y),4.);
  }
  gl_FragColor=vec4(haze(max(c,vec3(0.)),P),alpha);
}`
export function interior(lights,ink){
  return new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vertex,
    uniforms:{...lights.uniforms,ink20:{value:ink.globe},stand20:{value:chain()}},
    fragmentShader:air+'uniform sampler2D ink20;\n'+common+sea+light+body})
}
// 文字と版面。地を抜いた透過面を、わずかに浮かせた位置へ置く。
export function lettering(lights,ink){
  const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:vertex,
    uniforms:{...lights.uniforms,ink20:{value:ink.sheet}},
    fragmentShader:air+'uniform sampler2D ink20;\n'+common+light+`
void main(){
  if(P.y<captureFloor)discard;
  vec4 t=texture2D(ink20,at20);
  if(t.a<.02)discard;
  float e=max(night,smoothstep(.12,.89,after));
  vec3 lit=mark20.x>.5?vec3(1.):lamp20(mark20.y,Q,normalize(N20),e)*1.15+.06;
  gl_FragColor=vec4(haze(t.rgb*tint20*lit,P),t.a*mix(1.,mark20.z,step(.004,mark20.z)));
}`})
  m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2
  return m
}
