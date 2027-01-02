// 北欧館3階の材質。頂点の finish=(r,g,b,種別) で塗り分け、固体と硝子の2種類の描画にまとめる。
// 灯りと影は画素ごとに計算する。家具の影と空の見え方は p36-food-light.js の配置図から読む。
// 印刷面以外の uv は y=家具や壁ぎわの陰（負、屋根の下の回廊だけ）。bend は丸い棒と布のなめらかな面の向き。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {F,deck,inner,room,kitchen,pergola,umbrellas,teak,bistro,facade,fold,bars} from './p36-food-plan.js'
import {area,levels} from './p36-food-light.js'
const g=n=>{const s=String(+n.toFixed(4));return /[.e]/.test(s)?s:s+'.'}
const v3=(...a)=>`vec3(${a.map(g)})`
const bays=pergola.bays.map(([a,b])=>`step(${g(a)},p.x)*step(p.x,${g(b)})`).join('+')
const shades=umbrellas.map(([u,w,q,r])=>`lit*=hexShade(p,vec2(${g(u)},${g(w)}),${g(q*Math.PI/180)},${g(r)});`).join('')
// 卓上灯 [u,灯りの高さ,w,卓の半分の幅]。いちばん近い1灯だけを計算する。
export const bulbs=[...teak.filter(t=>t[4]).map(([u,w,,,,h=.46])=>[u,F+.87,w,h]),...[...facade.filter(t=>t[3]),bistro[1]].map(([u,w])=>[u,F+fold.high+.13,w,fold.half]),[bars[0][0]-.05,F+bars[0][5]+.13,bars[0][1],bars[0][2]]]
const nearest=bulbs.map(b=>`e=q.xz-vec2(${g(b[0])},${g(b[2])});s=dot(e,e);if(s<m){m=s;c=vec4(${b.map(g)});}`).join('\n    ')
// 軒先の投光器9灯。
export const spots={first:kitchen.r0+.75,pitch:1.28,count:9,y:F+2.8,w:kitchen.eave+.17}
export function finish(light,ink,glass=false,maps={},mobile=false){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
  uniforms:{...light.uniforms,foodInk:{value:ink},foodPlan:{value:maps.foodPlan??null},foodOpen:{value:maps.foodOpen??null}},
  vertexShader:`
   attribute vec4 finish,bend;
   varying vec3 P,Q;varying vec4 tone36,soft36;varying vec2 panel;
   void main(){
    P=(modelMatrix*vec4(position,1.)).xyz;Q=vec3(position.xy,-position.z);panel=uv;tone36=finish;soft36=bend;
    // 板の長手と、それに直交する二方向の和。上面から小口まで座標を連続させる。
    if(bend.w<0.){
     vec3 axis=normalize(bend.xyz);
     vec3 side=normalize(cross(axis,abs(axis.y)>.9?vec3(0.,0.,1.):vec3(0.,1.,0.)));
     soft36.xy=vec2(dot(Q,axis),dot(Q,side+cross(side,axis)));
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:air+`
   uniform float captureFloor;
   uniform sampler2D grain,wood,foodInk,foodPlan,foodOpen;
   varying vec3 P,Q;varying vec4 tone36,soft36;varying vec2 panel;
   float line36(float x,float w){float d=max(fwidth(x),.0001);return (1.-smoothstep(w-d*.45,w+d*.45,abs(fract(x+.5)-.5)))*min(1.,w*2.2/d);}
   float hash36(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*24634.63);}
   vec4 cell36(vec2 p){return texture2D(foodPlan,(p-vec2(${g(area.u)},${g(area.w)}))/vec2(${g(area.du)},${g(area.dw)}));}
   // 六角の傘の影。布を透けた光が少し残る。
   float hexShade(vec2 p,vec2 c,float q,float r){
    vec2 d=p-c;float a=mod(atan(d.y,d.x)-q,1.0471976)-.5235988;
    return mix(.30,1.,smoothstep(-.05,.05,length(d)*cos(a)-r*.866));
   }
   // 南側の大屋根と、左右の側壁の天端。s は館の向きに直した太陽の方向。
   float wall36(vec3 q,vec3 s){
    float lit=1.,t;
    if(s.z<-.01){t=(${g(deck.w0)}-q.z)/s.z;lit*=smoothstep(12.45,12.85,q.y+s.y*t);}
    if(s.x<-.01){t=(-5.7-q.x)/s.x;if(t>0.)lit*=mix(.12,1.,smoothstep(10.35,10.75,q.y+s.y*t));}
    if(s.x>.01){t=(12.1-q.x)/s.x;if(t>0.)lit*=mix(.12,1.,smoothstep(10.35,10.75,q.y+s.y*t));}
    return lit;
   }
   // 太陽の直射が届くか。傘・棚屋根・軒の影。
   float sunny(vec3 q,vec3 s){
    if(s.y<.03||q.z<${g(deck.w0-.05)}&&q.y<13.5)return 0.;
    float lit=1.,t=(${g(pergola.top-.1)}-q.y)/s.y;
    if(t>.03){vec2 p=q.xz+s.xz*t;lit*=1.-.97*step(${g(pergola.w0)},p.y)*step(p.y,${g(pergola.w1)})*min(1.,${bays});}
    t=(${g(kitchen.low+.05)}-q.y)/s.y;
    if(t>.03){vec2 p=q.xz+s.xz*t;lit*=1.-step(${g(kitchen.r0)},p.x)*step(p.x,${g(kitchen.r1)})*step(${g(kitchen.eave)},p.y);}
    t=(${g(F+2.2)}-q.y)/s.y;
    if(t>.03){vec2 p=q.xz+s.xz*t;${shades}}
    return lit*wall36(q,s);
   }
   // 卓・座面・背の横桟が、光の来る向き s をさえぎる量。
   float block36(vec3 q,vec3 s){
    float a=0.,t=(${g(F+.72)}-q.y)/s.y;
    if(t>.03)a=cell36(q.xz+s.xz*t).r;
    t=(${g(F+.44)}-q.y)/s.y;if(t>.03)a=max(a,cell36(q.xz+s.xz*t).g);
    t=(${g(F+.77)}-q.y)/s.y;if(t>.03)a=max(a,cell36(q.xz+s.xz*t).b);
    ${mobile?'':`t=(${g(F+.67)}-q.y)/s.y;if(t>.03)a=max(a,cell36(q.xz+s.xz*t).b);
    t=(${g(F+.56)}-q.y)/s.y;if(t>.03)a=max(a,cell36(q.xz+s.xz*t).b);`}
    return a;
   }
   // 木目や織り目の浅い凹凸を、面の向きの揺れにする。h は高さ（m）。
   vec3 bump36(vec3 n,float h){
    vec3 a=dFdx(Q),b=dFdy(Q),r=cross(b,n),s=cross(n,a);float d=dot(a,r);
    return normalize(abs(d)*n-(dFdx(h)*r+dFdy(h)*s)*sign(d)+n*.0000001);
   }
   // いちばん近い卓上灯。笠の下から出るので、天板の外の低い所へは天板が影を落とす。
   float bulb36(vec3 q,vec3 n){
    float m=9.,s;vec2 e;vec4 c=vec4(0.);
    ${nearest}
    if(m>6.)return 0.;
    vec3 d=c.xyz-q;float r=dot(d,d)+.012;
    if(d.y<-.02)return 0.;
    if(d.y>.16&&sqrt(m)*.13/d.y<c.w)return 0.;
    float e1=min(1.5,(c.z>17.2&&c.z<19.6?.018:.036)*max(0.,dot(n,d)/sqrt(r))/r);
    // 奥の列から先の灯りの載った卓は、灯りから離れた縁まで一様に明るい（北席04で5卓を測定）。卓の0.6m上から広く照らす分を足す。
    if(c.z>19.6&&c.z<24.){d.y+=.47;r=dot(d,d)+.012;if(sqrt(m)*.6/d.y>c.w||d.y<.6)e1+=(c.x>5.?.22:.50)*max(0.,dot(n,d)/sqrt(r))/r*smoothstep(19.6,20.3,q.z)*(1.-smoothstep(3.,5.8,m));}
    return e1;
   }
   // 夜の床は、列の帯のあたりがいちばん明るく、右へ暗くなる（北席04）。帯より左の側壁ぎわは急に暗い（北席06）。
   float side36(float u){return (.36+.64*(1.-smoothstep(-2.,2.6,u)))*(1.-.6*smoothstep(3.,8.5,u))*(.05+.95*smoothstep(-3.3,-2.6,u));}
   // 夜の屋上を照らす灯り。軒先の投光器と、左奥から回り込む光。
   float glow36(vec3 q,vec3 n){
    float i=clamp(floor((q.x-(${g(spots.first)}))/${g(spots.pitch)}+.5),0.,${g(spots.count-1)});
    vec3 d=vec3(${g(spots.first)}+i*${g(spots.pitch)},${g(spots.y)},${g(spots.w)})-q;float r=dot(d,d);d/=sqrt(r);
    float aim=max(0.,.70*d.y-.714*d.z),e;aim*=aim;e=5.9*aim*aim*aim*max(0.,dot(n,d))/max(r,.25)*(1.-.42*smoothstep(${g(F+2.35)},${g(F+2.5)},q.y));
    // 返却台のまわり。夜の写真で塀・返却台と、その前1mほどの床が明るい。器具は写っていないので、明るさだけを合わせる。
    d=vec3(-4.3,${g(F+2.6)},24.9)-q;r=dot(d,d)+.05;e+=1.*max(0.,dot(n,d)/sqrt(r))/r*smoothstep(.76,.95,d.y/sqrt(r));
    if(q.z>25.3&&q.x<${g(kitchen.u0)})e+=.22*max(0.,-n.z);
    vec3 s=vec3(-.2577,.8246,.5036);
    float left=side36(q.x)*(1.-.75*smoothstep(24.7,26.1,q.z)*(1.-smoothstep(${g(F+.8)},${g(F+1.2)},q.y)))*(1.-.35*smoothstep(${g(F+1.6)},${g(F+3.2)},q.y));
    // 棚屋根の下へは回り込む光が届かず、天井からの弱い照り返しだけになる。塀の近くは元の強さのまま。
    float t=(${g(pergola.top-.1)}-q.y)/s.y,near=1.-smoothstep(24.3,25.2,q.z);vec2 p=q.xz+s.xz*max(t,0.);
    float roof=step(0.,t)*step(${g(pergola.w0)},p.y)*step(p.y,${g(pergola.w1)})*min(1.,${bays});
    roof=max(roof,step(${g(pergola.bays[0][0])},q.x)*(1.-smoothstep(18.9,19.3,q.z))); // 手前の列には、左からの光も届いていない（北席04の卓・椅子・床）
    return e+left*mix(mix(.87,.61,near)*max(0.,dot(n,s))*(1.-mix(.92,.66,near)*block36(q,s)),.23*max(0.,n.y),roof);
   }
   // 手前と左を向く木の面への照り返し。影の中の椅子や卓の脚も、夜の写真では真っ暗にならない（北席04・06の334か所で当てはめ）。
   float softLamp36(vec3 q,vec3 n){
    float e=mix(.6,1.,smoothstep(18.7,19.6,q.z))*smoothstep(-3.3,-2.6,q.x)*(1.-.75*clamp((q.x-5.)/4.,0.,1.))*(1.-smoothstep(24.3,25.2,q.z))*(1.-smoothstep(${g(F+1.5)},${g(F+2)},q.y))*(.36*max(0.,-n.z)+.26*max(0.,-n.x)+.11*max(0.,n.y));
    // 左の棚屋根の右奥。北席04 では卓の右側、床、柱の幕がそろって明るい。器具は写っていないので、明るさだけを合わせる。
    vec3 d=vec3(1.45,${g(F+2.6)},20.9)-q;float a=length(d.xz),r=dot(d,d)+.05;
    return a<1.2&&d.y>0.?e+3.4*max(0.,dot(n,d))/(r*sqrt(r))*(1.-smoothstep(.55,1.2,a))*(1.-smoothstep(${g(F+.8)},${g(F+1.2)},q.y)):e;
   }
   // 回廊の足元の線状の灯り2本。床を強く照らし、壁へは低い所だけに届く。卓や座面の上の面は灯りより高いので、床からの照り返しだけを受ける。
   float foot36(vec3 q,vec3 n){
    vec3 a=vec3(clamp(q.x,-5.7,4.7),${g(F+.05)},.40)-q,b=vec3(-5.7,${g(F+.05)},clamp(q.z,.42,16.6))-q;float r=length(a)+.001,s=length(b)+.001,f=max(0.,n.y),z=smoothstep(.06,.30,q.y-${g(F)}),c=.22+.34*f*z;f*=1.-z;
    return 1.13*exp(-1.1*max(0.,q.y-${g(F)}))*min(1.9,mix(c+.55*max(0.,dot(n,a)/r),1.,f)/(r+.22)*exp(-r*.03)+mix(c+.55*max(0.,dot(n,b)/s),1.,f)/(s+.22)*exp(-s*.12));
   }
   // 夜の傘。内側は橙の光で、同じ1枚の中でも厨房の側が明るく、左の側壁の側へ暗くなる（北席04・06の159か所で当てはめ）。外側は南からの白い光を受ける。
   vec3 cloth36(vec3 n,float u,float w,bool inside){
    float g=exp(-(u-2.3)*(u-2.3)/12.);
    if(inside)return vec3(1.18,.83,.27)*(.33+.09*smoothstep(-4.6,-2.6,u)+g*(.10+.86*exp(min(0.,w-25.2))))*(1.+.35*n.x);
    return vec3(.27,.187,.07)+vec3(1.71,1.80,2.03)*max(0.,n.x*.6-n.z*.8);
   }
   vec3 warm36(float e){return vec3(1.,.80,.41)*e+vec3(0.,.07,.31)*e*smoothstep(.70,1.20,e);}
   void main(){
    if(P.y<captureFloor)discard;
    vec3 N=normalize(cross(dFdx(Q),dFdy(Q))),V=normalize(cameraPosition-P);
    vec3 E=vec3(V.x*.95846419+V.z*.28521289,V.y,V.x*.28521289-V.z*.95846419);
    if(dot(N,E)<0.)N=-N;
    if(soft36.w>.5){vec3 b=normalize(soft36.xyz+N*.001);b*=dot(b,N)<0.?-1.:1.;if(dot(b,N)>.5)N=b;}
    vec3 S=vec3(sun.x*.95846419+sun.z*.28521289,sun.y,sun.x*.28521289-sun.z*.95846419);
    float dark=max(night,smoothstep(.12,.89,after)),day=1.-dark,k=floor(tone36.w+.5),u=Q.x,y=Q.y,w=Q.z,h=y-${g(F)};
    vec3 base=tone36.rgb/255.,colour;
    vec2 face=abs(N.x)>.65?Q.zy:abs(N.z)>.65?Q.xy:Q.xz;
    vec3 grit=texture2D(grain,face*.9).rgb;
    float roofed=1.-step(${g(deck.w0-.05)},w),under=step(y,8.4),terrace=(1.-roofed)*(1.-under);
    bool printed=k==6.||k==7.;
    float shade36=printed?1.:clamp(1.+panel.y,0.,1.),gloss=0.;
    // 木や布の目。近くだけ面の向きも揺らし、板の角を丸める。
    if(k==1.){// 針葉樹合板
     vec3 ply=texture2D(wood,face.yx*vec2(.19,.52)).rgb;float streak=texture2D(grain,vec2(face.x*2.3,face.y*.16)).g,far=smoothstep(.004,.02,fwidth(face.x));
     float joint=line36(face.x/.91,.0014)+line36((face.y-${g(F-.32)})/1.82,.0009);
     vec2 pin=abs(vec2(fract(face.x/.91+.5)-.5,fract(face.y/.3)-.5))*vec2(.91,.3);
     float screw=(1.-smoothstep(.004,.009,length(pin-vec2(.024,0.))))*(1.-far);
     base*=(.72+.30*ply+.26*(streak-.5))*(1.-.40*min(1.,joint)-.33*screw);
     N=bump36(N,(ply.r*.0012+streak*.0008)*(1.-far));gloss=.18;
    }else if(k==2.){// 外部の床板。左右方向に張り、幅12cmごとに9mmほどの深い隙間が空く（北訪04で測定）。
     float id=floor(w/.12),cut=u/3.6+hash36(vec2(id,7.))*3.,far=smoothstep(.006,.03,fwidth(w)),e=fract(w/.12)-.5;
     vec3 plank=texture2D(wood,vec2(u*.24,w*1.6)).rgb;float worn=texture2D(grain,vec2(u*.5,w*.7)).r;
     base*=(.79+.44*plank+.22*(hash36(vec2(id,floor(cut)))-.5)+.24*(worn-.5))*(1.-.90*line36(w/.12,.036))*(1.-.4*line36(cut,.0007));
     vec2 pin=vec2((fract(u/.6+.5)-.5)*.6,(abs(e)-.28)*.12);
     base*=1.-.45*(1.-smoothstep(.003,.007,length(pin)))*(1.-far);
     if(N.y>.7){N=bump36(N,plank.g*.0014*(1.-far));N=normalize(N+vec3(0.,0.,(e<0.?-.55:.55)*smoothstep(.38,.46,abs(e))*(1.-far)));}
     gloss=.34;
    }else if(k==3.||k==16.){// 柿渋と松煙の黒い杉。16 は縦張り
     if(k==16.)face=face.yx;
     vec3 plank=texture2D(wood,face*vec2(.24,.9)).rgb;float id=floor(face.y/.15),e=fract(face.y/.15)-.5,far=smoothstep(.006,.03,fwidth(face.y));
     base*=(.50+.80*plank)*(.80+.40*hash36(vec2(id,floor(face.x/2.4))))*(1.-.55*line36(face.y/.15,.014));
     N=bump36(N,(plank.g*.0016-.004*smoothstep(.44,.5,abs(e)))*(1.-far));gloss=terrace>.5?(k==16.?1.15:.75):.25;
    }else if(k==8.){// 無垢の木の家具
     vec2 boardUV=soft36.w<0.?soft36.xy:face;
     vec3 plank=texture2D(wood,boardUV*vec2(.6,2.1)).rgb;base*=.74+.40*plank+.12*(grit.g-.5);
     N=bump36(N,plank.g*.0007*(1.-smoothstep(.002,.012,fwidth(boardUV.y))));gloss=.30;
    }else if(k==0.){gloss=.45;
    }else if(k==18.){// 軒裏の格子。目は奥行き方向に約7.5cm、間は奥まって暗い。
     // 斜めから見ると、間から上の段の側面がのぞく。
     float rise=w-E.z*.035/max(.35,abs(E.y));base*=mix(.20+.26*line36(rise/.075,.29),1.15,line36(w/.075,.29));
    }else if(k==11.)gloss=.35;
    float facing=clamp(dot(N,E),0.,1.),fr=pow(1.-facing,5.)*gloss;
    // 会場の外光に合わせた天空光と直射。屋根の下は隙間から回る光だけ。
    vec3 skyDay=mix(vec3(.448,.554,.614),vec3(.344,.395,.574),dusk),skyLight=mix(skyDay,vec3(.052,.063,.092),after)*(1.-.35*night*(1.-after));
    vec3 key=mix(vec3(.762,.619,.468),vec3(1.05,.72,.32),dusk)*(1.-after*.96)*(1.-night)*(1.-rain*.82);
    vec3 amount,env,veil=vec3(0.);float reach=0.,e=0.;vec4 cell=vec4(0.);
    if(terrace>.5){
     // 屋上。空の見え方と家具の下の陰を配置図から読み、直射と夜の灯りにも家具の影を落とす。
     vec4 o=texture2D(foodOpen,(Q.xz-vec2(${g(area.u)},${g(area.w)}))/vec2(${g(area.du)},${g(area.dw)}));cell=cell36(Q.xz);
     float open=h<${g(levels[1])}?mix(o.r,o.g,clamp(h/${g(levels[1])},0.,1.)):h<${g(levels[2])}?mix(o.g,o.b,(h-${g(levels[1])})/${g(levels[2]-levels[1])}):mix(o.b,o.a,clamp((h-${g(levels[2])})/${g(levels[3]-levels[2])},0.,1.));
     float press=1.-.66*cell.a*(1.-smoothstep(.12,.46,h))-.40*cell.r*(1.-step(.70,h))*smoothstep(.12,.46,h);
     skyLight*=mix(mix(.62,1.10,day),1.22,open)*(.80+.20*N.y);
     float strip=1.-.65*dark*(1.-smoothstep(-3.3,-2.6,u))*step(h,1.8);skyLight*=strip; // 夜の左の側壁ぎわは、空の明かりもほとんど届かない（北席06）
     if(S.y>.03&&day>.01){reach=sunny(Q,S);if(reach>.02&&h<.76)reach*=1.-.95*block36(Q,S);}
     amount=(skyLight+vec3(.36,.33,.285)*day*(1.-.55*dusk)*(1.-.45*N.y+.9*max(0.,-N.y)))*press+key*reach*pow(max(0.,dot(N,S)),.72)*.86;
     if(dark>.01){e=(glow36(Q,N)+bulb36(Q,N)+softLamp36(Q,N)+.045*strip+.13*max(0.,-N.y))*mix(1.,press,.6);amount+=warm36(e)*dark;
      if(k==3.&&w>24.7&&h>2.4)amount+=warm36(.33*smoothstep(-2.,1.5,u))*dark; // 軒の下の角材は、窓口の明かりで少し見える（北席04）
      // 回廊の足元灯は、口から少し先の床まで届く。
      if(w<21.&&u<${g(inner+1)})amount+=vec3(.98,.95,.91)*foot36(Q,N)*dark*exp(-max(0.,w-${g(deck.w0-.05)})*.55)*(1.-smoothstep(${g(inner)},${g(inner+1)},u))*(1.-smoothstep(19.5,21.,w));}
     env=skyDay*day*mix(.55,1.35,open)*press+key*reach*(.35+.65*max(0.,dot(N,S)))+warm36(e*.35)*dark;
    }else if(roofed>.5&&under<.5){
     float slits=.55*exp(-max(0.,u+5.9)*.34)+.60*exp(-max(0.,w-.4)*.34)+.35*exp(-max(0.,17.1-w)*.42);
     // 横材の隙間からの外光は横向きに入るので、隙間へ向いた壁が床や横材の裏よりずっと明るい。
     float toward=max(0.,max(-N.z,-N.x))*(1.-smoothstep(3.,7.4,u));
     amount=(mix(vec3(.44,.45,.44),vec3(.40,.37,.36),dusk)*day*(.68+.95*slits)*(1.+1.38*toward)+vec3(.045,.05,.062)*dark*(k==3.?3.2:1.))*(.90-.10*max(0.,N.y)-.12*max(0.,-N.y)+.08*abs(N.x));
     // 昼の床は、左の側壁の足元ほど暗く、部屋の側へ明るくなる（北訪03で測定）。
     if(k==2.)amount*=mix(1.,.18+1.2*smoothstep(-5.4,-2.3,u),day*(1.-exp(-max(0.,${g(deck.w0-.05)}-w)*.75)));
     // 屋上へ開いた口からの光。境目で床の明るさが急に変わらないようにする。
     float mouth=exp(-max(0.,${g(deck.w0-.05)}-w)*.75)*(1.-smoothstep(${g(inner)},${g(inner+.1)},u))*(.55+.45*max(0.,max(N.y,N.z)));
     amount+=vec3(.37,.39,.38)*mouth*day*(1.-.45*dusk)+warm36(.03*mouth)*dark;
     // 昼の左の側壁は、正面側ほど青白い空の光を受けて明るく、奥と足元は暗い（北訪03で測定）。
     if(k==3.&&u<max(-4.3,-4.4+(h-3.21)*1.25)&&day>0.){
      float high=smoothstep(.29,1.51,h)*(1.-.6*smoothstep(3.3,4.2,h)),near=1.-smoothstep(4.,7.6,w);
      veil=vec3(.25,.36,.48)*day*(1.-.3*dusk)*near*max(step(.5,max(N.x,-N.z))*high,.30*step(.5,-N.y));
      amount*=mix(1.,.55+.45*smoothstep(0.,.63,h),day);
     }
     env=amount*1.2;float f=foot36(Q,N);if(dark>.01)e=bulb36(Q,N);
     amount=(amount+(vec3(1.,.97,.93)*f+warm36(e))*(dark+.03*day))*shade36;env+=vec3(1.,.93,.82)*f*dark*.4;
    }else{amount=vec3(.60,.565,.50)*(.86+.14*N.y)*shade36;env=amount;}
    float opacity=1.;
    // 浅い角度では、木の表面も空と日なたを照り返す。
    colour=base*amount*(1.-fr*.5)+env*fr+veil;
    if(reach>0.&&gloss>0.)colour+=key*reach*gloss*.55*pow(max(0.,dot(N,normalize(S+E))),46.);
    // 写真で残った差。日陰の黒い杉は空の青みを照り返し、夜の黒い塗装と羽板は真っ黒にはならない。
    if(terrace>.5&&k==16.)colour+=vec3(.05,.10,.155)*day*(1.-.5*dusk);
    if(terrace>.5&&k==3.&&N.y>-.5)colour*=mix(vec3(1.),vec3(.74,.86,1.08),day);
    if(terrace>.5&&k==18.)colour*=mix(vec3(1.),vec3(.92,1.03,1.30),day);
    if(k==0.)colour+=mix(vec3(.045,.043,.040),vec3(.075,.060,.058),terrace)*dark*(1.-under);
    if(k==11.)colour+=vec3(.028,.012,.008)*dark;
    if(k==4.){colour=base*mix(vec3(1.05,1.,.92),vec3(1.6,1.45,1.18),dark);
    }else if(k==5.){// 硝子。VIP の部屋は淡い膜が掛かり、中は見えない。
     float gleam=pow(max(0.,1.-abs(dot(N,E))),4.),film=step(w,3.5);
     colour=mix(vec3(.60,.66,.66)*(.42+.5*day),atmosphere(reflect(-V,normalize(cross(dFdx(P),dFdy(P))))),.35)*mix(1.,.72,film);
     opacity=mix(.10,.80,film)+.4*gleam;
     // 夜の写真では、膜が足元の灯りを受けて床から0.9mまで白く光り、上へ行くほど暗い。左の1枚は足元が沈む。
     if(film>.5&&dark>0.){
      float shine=mix(.95,clamp(1.33-.55*h,.05,.8),smoothstep(.88,1.02,h)),low=1.-step(1.98,u);
      shine*=mix(.60,1.,smoothstep(.07,.11,h));shine=(shine+.08*low*smoothstep(.95,1.1,h)*(1.-smoothstep(1.8,2.3,h)))*mix(1.,.30+.70*smoothstep(.12,.80,h),low);
      colour=mix(colour,mix(vec3(1.,1.,.97),vec3(1.,.98,.87),low)*shine,dark);opacity=mix(opacity,.96,dark);
     }
    }else if(printed){
     vec4 mark=texture2D(foodInk,panel);if(mark.a<.3)discard;
     vec3 lit=mix(amount,vec3(1.18,1.08,.92),k==7.?dark:0.);
     colour=mark.rgb*base*lit;
    }else if(k==9.||k==15.){// 帆布。9 は束ねた幕、15 は傘。日の当たる面の光は裏へ抜ける。
     float weave=.965+.035*sin(face.x*900.)*(1.-smoothstep(.0006,.003,fwidth(face.x))),f=dot(N,S),pass=max(0.,-f);
     // 幕の谷だけを薄く暗くする。裏から見たときは山と谷が入れ替わる。
     if(k==9.&&soft36.w>.5){
      float relief=(soft36.w*127.-96.)/30.*sign(dot(soft36.xyz,E));
      weave*=1.-.14*smoothstep(.05,.95,-relief);
     }
     vec3 through=vec3(1.,.90,.74);
     if(k==15.){
      float c=S.y>.03?wall36(Q,S)*step(.02,S.y):0.;
      amount=skyLight*(N.y<0.?.92:1.06)+vec3(.30,.255,.185)*day*(1.-.5*dusk)*(N.y<0.?1.:.35)+key*c*(max(0.,f)*.92+pass*.62*through)+cloth36(N.y<0.?-N:N,u,w,N.y<0.)*dark;
     }else if(terrace>.5)amount=amount*mix(.94,.80,day)+key*reach*pass*.55*through+(warm36(.5*glow36(Q,-N)+.11+.27*side36(u))*(1.-.75*smoothstep(7.2,8.8,u))+vec3(1.,.95,.88)*max(.27*(1.-smoothstep(-.6,.4,u))+.50*smoothstep(1.48,1.56,u)*(1.-smoothstep(1.7,2.1,u)),max(.60*smoothstep(5.75,5.95,u)*(1.-smoothstep(6.6,7.6,u)),.62*smoothstep(3.0-.42*(1.-smoothstep(10.2,10.75,Q.y)),3.16-.42*(1.-smoothstep(10.2,10.75,Q.y)),u)*(1.-smoothstep(3.5,3.7,u)))))*dark; // 夜は、左の棚屋根の柱と右の棚屋根の左の柱の幕、中央の左の柱の幕の外の縁だけが白く明るい（北席04で柱ごとに測定）
     // 夜の左の棚屋根の柱の幕は、右へ折り返した側の上と下が奥まって暗い（北席04。幅0.3mほどの所で写真.13〜.44、折り目を付けないと.52〜.58）。
     // 幕の裾は、どの柱でも目の高さより暗い（北席04の3柱で、高さ0.3〜0.9mが0.9m以上の0.6〜0.9倍）。
     if(k==9.)amount*=1.-.27*dark*(1.-smoothstep(.55,1.35,h));
     if(k==9.&&u<-.8)amount*=1.-dark*smoothstep(-1.36,-1.24,u)*max(.72*smoothstep(1.75,2.3,h),.55*(1.-smoothstep(.75,1.05,h)));
     colour=base*weave*amount*(.95+.12*(grit.g-.3));
    }else if(k==10.){// 横材の隙間に見える空と、夜の会場の明かり
     colour=mix(mix(vec3(.88,.93,.97),vec3(.98,.76,.62),dusk),vec3(.03,.045,.11)+vec3(.20,.13,.10)*step(.86,hash36(floor(vec2(u*.7+w*1.3,y*3.)))),dark);
     // 夜の写真では、左の側壁の目の高さの2段から外の明かりが白く強く差し、上の2段は弱い。測れたのは w4.1 までで、奥は弱めた推定。
     if(u<-4.3&&dark>0.)colour=mix(colour,vec3(1.,.98,.94)*(h>1.3&&h<1.95?.96:h>1.95&&h<2.6?.24:h<1.3?.12:.055)*(1.-.6*smoothstep(4.5,9.,w)),dark);
    }else if(k==12.){colour=base*(vec3(.80,.84,.86)*(terrace>.5?.62-.17*day:.62+.38*day)+vec3(.42,.37,.28)*dark)*(.86+.14*N.y);
    }else if(k==13.){colour=base*mix(vec3(.95),vec3(1.7,1.42,1.),dark);
    }else if(k==14.){// きのこ形の卓上灯。笠の内と軸が明るく、笠の上面は透けた光だけ。
     colour=base*mix(amount,vec3(1.85,1.52,1.04)*(N.y>.15?.70:1.),dark*.92);
    }else if(k==17.){// ステンレス
     float sheen=.5+.5*dot(N,E);colour=base*(amount*.55+vec3(.42,.44,.45)*sheen*(under>.5?1.:.18+.82*day));
    }
    // 雨の日は、傘や屋根に覆われない床と卓の上だけが濡れて暗くなる。
    if(rain>.01&&terrace>.5&&N.y>.7&&k!=5.){
     float wet=rain*sunny(Q,vec3(0.,1.,0.))*(1.-cell.r*(1.-step(.70,h)));
     colour=colour*(1.-.27*wet)+vec3(.10,.12,.14)*wet*pow(1.-facing,3.)*(.2+.8*day);
    }
    gl_FragColor=vec4(haze(colour,P),opacity);
   }`})
}
