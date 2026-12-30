// 北欧館3階の材質。頂点の finish=(r,g,b,種別) で塗り分け、固体と硝子の2種類の描画にまとめる。
// 印刷面以外の uv は焼き付けた値で、x=夜の灯り、y=家具や壁ぎわの陰。日なたの影は傘・棚屋根・大屋根の形から計算する。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {F,deck,kitchen,pergola,umbrellas} from './p36-food-plan.js'
const g=n=>{const s=String(+n.toFixed(4));return /[.e]/.test(s)?s:s+'.'}
const bays=pergola.bays.map(([a,b])=>`step(${g(a)},p.x)*step(p.x,${g(b)})`).join('+')
const shades=umbrellas.map(([u,w,q,r])=>`lit*=hexShade(p,vec2(${g(u)},${g(w)}),${g(q*Math.PI/180)},${g(r)});`).join('')
export function finish(light,ink,glass=false){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
  uniforms:{...light.uniforms,foodInk:{value:ink}},
  vertexShader:`
   attribute vec4 finish;
   varying vec3 P,Q;varying vec4 tone36;varying vec2 panel;
   void main(){
    P=(modelMatrix*vec4(position,1.)).xyz;Q=vec3(position.xy,-position.z);panel=uv;tone36=finish;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:air+`
   uniform float captureFloor;
   uniform sampler2D grain,wood,foodInk;
   varying vec3 P,Q;varying vec4 tone36;varying vec2 panel;
   float line36(float x,float w){float d=max(fwidth(x),.0001);return (1.-smoothstep(w-d*.45,w+d*.45,abs(fract(x+.5)-.5)))*min(1.,w*2.2/d);}
   float hash36(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*24634.63);}
   // 六角の傘の影。布を透けた光が少し残る。
   float hexShade(vec2 p,vec2 c,float q,float r){
    vec2 d=p-c;float a=mod(atan(d.y,d.x)-q,1.0471976)-.5235988;
    return mix(.30,1.,smoothstep(-.05,.05,length(d)*cos(a)-r*.866));
   }
   // 太陽の直射が届くか。s は館の向きに直した太陽の方向。
   float sunny(vec3 q,vec3 s){
    if(s.y<.03||q.z<${g(deck.w0-.05)}&&q.y<13.5)return 0.;
    float lit=1.,t=(${g(pergola.top-.1)}-q.y)/s.y;
    if(t>.03){vec2 p=q.xz+s.xz*t;lit*=1.-.97*step(${g(pergola.w0)},p.y)*step(p.y,${g(pergola.w1)})*min(1.,${bays});}
    t=(${g(kitchen.low+.05)}-q.y)/s.y;
    if(t>.03){vec2 p=q.xz+s.xz*t;lit*=1.-step(${g(kitchen.r0)},p.x)*step(p.x,${g(kitchen.r1)})*step(${g(kitchen.eave)},p.y);}
    t=(${g(F+2.2)}-q.y)/s.y;
    if(t>.03){vec2 p=q.xz+s.xz*t;${shades}}
    // 南側の大屋根と、左右の側壁の天端。
    if(s.z<-.01){t=(${g(deck.w0)}-q.z)/s.z;lit*=smoothstep(12.45,12.85,q.y+s.y*t);}
    if(s.x<-.01){t=(-5.7-q.x)/s.x;if(t>0.)lit*=mix(.12,1.,smoothstep(10.35,10.75,q.y+s.y*t));}
    if(s.x>.01){t=(12.1-q.x)/s.x;if(t>0.)lit*=mix(.12,1.,smoothstep(10.35,10.75,q.y+s.y*t));}
    return lit;
   }
   void main(){
    if(P.y<captureFloor)discard;
    vec3 N=normalize(cross(dFdx(Q),dFdy(Q))),V=normalize(cameraPosition-P);
    vec3 E=vec3(V.x*.95846419+V.z*.28521289,V.y,V.x*.28521289-V.z*.95846419);
    if(dot(N,E)<0.)N=-N;
    vec3 S=vec3(sun.x*.95846419+sun.z*.28521289,sun.y,sun.x*.28521289-sun.z*.95846419);
    float dark=max(night,smoothstep(.12,.89,after)),day=1.-dark,k=floor(tone36.w+.5),u=Q.x,y=Q.y,w=Q.z;
    vec3 base=tone36.rgb/255.,colour;
    vec2 face=abs(N.x)>.65?Q.zy:abs(N.z)>.65?Q.xy:Q.xz;
    vec3 grit=texture2D(grain,face*.9).rgb;
    float roofed=1.-step(${g(deck.w0-.05)},w),under=step(y,8.4);
    bool printed=k==6.||k==7.;
    float lamp=printed?.35:max(0.,panel.x),shade36=printed?1.:clamp(1.+panel.y,0.,1.);
    // 会場の外光に合わせた天空光と直射。屋根の下は隙間から回る光だけ。
    vec3 skyLight=mix(mix(vec3(.448,.554,.614),vec3(.344,.395,.574),dusk),vec3(.124,.191,.336),after)+N.y*vec3(.13,.125,.105)*(.35+.65*day);
    vec3 key=mix(vec3(.762,.619,.468),vec3(1.05,.72,.32),dusk)*(1.-after*.96)*(1.-night)*(1.-rain*.82);
    float slits=.55*exp(-max(0.,u+5.9)*.34)+.60*exp(-max(0.,w-.4)*.34)+.35*exp(-max(0.,17.1-w)*.42);
    vec3 open=skyLight+vec3(.115,.078,.036)*day*(1.-N.y)+key*sunny(Q,S)*pow(max(0.,dot(N,S)),.72)*1.12;
    vec3 covered=mix(vec3(.44,.45,.44),vec3(.40,.37,.36),dusk)*day*(.68+.95*slits)+vec3(.045,.05,.062)*dark;
    vec3 room=vec3(.60,.565,.50)*(.86+.14*N.y);
    vec3 amount=under>.5?room:mix(open,covered*(.90+.12*N.y+.08*abs(N.x)),roofed);
    // 夜の卓上灯・足元灯・厨房前の投光。昼も屋根の下では薄く見える。
    amount+=vec3(1.16,.83,.47)*lamp*(dark+.16*roofed*day);
    amount*=shade36;
    float opacity=1.;
    colour=base*amount;
    if(k==1.){// 針葉樹合板
     vec3 ply=texture2D(wood,face.yx*vec2(.19,.52)).rgb;float streak=texture2D(grain,vec2(face.x*2.3,face.y*.16)).g;
     colour*=.72+.30*ply+.26*(streak-.5);
     float joint=line36(face.x/.91,.0014)+line36((face.y-${g(F-.32)})/1.82,.0009);
     vec2 pin=abs(vec2(fract(face.x/.91+.5)-.5,fract(face.y/.3)-.5))*vec2(.91,.3);
     float screw=(1.-smoothstep(.004,.009,length(pin-vec2(.024,0.))))*(1.-smoothstep(.004,.02,fwidth(face.x)));
     colour*=1.-.40*min(1.,joint)-.33*screw;
    }else if(k==2.){// 外部の床板。回廊も屋上も左右方向に張る。
     float id=floor(w/.125),cut=u/3.6+hash36(vec2(id,7.))*3.;
     vec3 plank=texture2D(wood,vec2(u*.24,w*1.6)).rgb;float worn=texture2D(grain,vec2(u*.5,w*.7)).r;
     colour*=(.66+.48*plank+.20*(hash36(vec2(id,floor(cut)))-.5)+.24*(worn-.5))*(1.-.62*line36(w/.125,.026))*(1.-.4*line36(cut,.0007));
     vec2 pin=vec2((fract(u/.6+.5)-.5)*.6,(abs(fract(w/.125)-.5)-.28)*.125);
     colour*=1.-.45*(1.-smoothstep(.003,.007,length(pin)))*(1.-smoothstep(.004,.02,fwidth(w)));
    }else if(k==3.||k==16.){// 柿渋と松煙の黒い杉。16 は縦張り
     if(k==16.)face=face.yx;
     vec3 plank=texture2D(wood,face*vec2(.24,.9)).rgb;float id=floor(face.y/.15);
     colour*=(.50+.80*plank)*(.80+.40*hash36(vec2(id,floor(face.x/2.4))))*(1.-.45*line36(face.y/.15,.014));
    }else if(k==4.){colour=base*mix(vec3(1.05,1.,.92),vec3(1.6,1.45,1.18),dark);
    }else if(k==5.){// 硝子。VIP の部屋は淡い膜が掛かり、中は見えない。
     float gleam=pow(max(0.,1.-abs(dot(N,E))),4.),film=step(w,3.);
     colour=mix(vec3(.60,.66,.66)*(.42+.5*day),atmosphere(reflect(-V,normalize(cross(dFdx(P),dFdy(P))))),.35)*mix(1.,.72,film);
     opacity=mix(.10,.80,film)+.4*gleam;
    }else if(printed){
     vec4 mark=texture2D(foodInk,panel);if(mark.a<.3)discard;
     vec3 lit=mix(amount,vec3(1.18,1.08,.92),k==7.?dark:0.);
     colour=mark.rgb*base*lit;
    }else if(k==8.){// 無垢の木の家具
     vec3 plank=texture2D(wood,face*vec2(.6,2.1)).rgb;colour*=.74+.40*plank+.12*(grit.g-.5);
    }else if(k==9.){// 帆布。日なたでは裏へ光が抜ける。
     float weave=.97+.03*sin(face.x*900.)*(1.-smoothstep(.0006,.003,fwidth(face.x)));
     float lift=roofed>.5?0.:day*(1.-dusk*.4)*step(.05,S.y);
     colour=base*weave*(amount*.80+vec3(.60,.52,.40)*lift*(N.y<-.3?1.:.38)+vec3(.34,.23,.12)*lamp*dark);
    }else if(k==10.){// 横材の隙間に見える空と、夜の会場の明かり
     colour=mix(mix(vec3(.88,.93,.97),vec3(.98,.76,.62),dusk),vec3(.03,.045,.11)+vec3(.20,.13,.10)*step(.86,hash36(floor(vec2(u*.7+w*1.3,y*3.)))),dark);
    }else if(k==11.){// 棚屋根の黒い羽板
     colour*=.62+.46*smoothstep(.0,.35,abs(fract(w/.16)-.5))+.1*N.y;
    }else if(k==12.){colour=base*(vec3(.80,.84,.86)*(.62+.38*day)+vec3(.24,.23,.20)*dark)*(.86+.14*N.y);
    }else if(k==13.){colour=base*mix(vec3(.95),vec3(1.7,1.42,1.),dark);
    }else if(k==14.){// きのこ形の卓上灯
     colour=base*mix(amount,vec3(1.75,1.42,.98)*(.72+.28*abs(N.y)),dark*.92);
    }else if(k==17.){// ステンレス
     float sheen=.5+.5*dot(N,E);colour=base*(amount*.55+vec3(.42,.44,.45)*sheen*(under>.5?1.:.5+.5*day));
    }
    // 雨の日は、傘や屋根に覆われない床と卓の上だけが濡れて暗くなる。
    if(rain>.01&&roofed<.5&&under<.5&&N.y>.7&&k!=5.){
     float wet=rain*sunny(Q,vec3(0.,1.,0.));
     colour=colour*(1.-.27*wet)+vec3(.10,.12,.14)*wet*pow(1.-abs(dot(N,E)),3.)*(.2+.8*day);
    }
    gl_FragColor=vec4(haze(colour,P),opacity);
   }`})
}
