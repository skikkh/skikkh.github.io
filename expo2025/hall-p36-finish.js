// P36 館内の材質。finish=(r,g,b,種別) を頂点に持たせ、固体と硝子の2回の描画にまとめる。
// 展示室は昼夜とも暗室。木の部屋だけ外光の量で少し変わる。上映は時間で進めない静止の配色。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
export function finish(light,ink,glass=false){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
  uniforms:{...light.uniforms,nordicInk:{value:ink}},
  vertexShader:`
   attribute vec4 finish;
   varying vec3 P,Q;varying vec4 tone36;varying vec2 panel;
   void main(){
    P=(modelMatrix*vec4(position,1.)).xyz;Q=vec3(position.xy,-position.z);panel=uv;tone36=finish;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:air+`
   uniform float captureFloor;
   uniform sampler2D grain,wood,nordicInk;
   varying vec3 P,Q;varying vec4 tone36;varying vec2 panel;
   float line36(float x,float w){float d=max(fwidth(x),.0001);return (1.-smoothstep(w-d*.45,w+d*.45,abs(fract(x+.5)-.5)))*min(1.,w*2.2/d);}
   float sq36(float x){return x*x;}
   float hash36(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*24634.63);}
   // 展示室の床に落ちる灯体の輪郭。岩形・腰掛けの周囲と通路の実写の明部。
   float pools36(vec2 p){
    float a=0.;
    a+=1.0*exp(-pow(length((p-vec2(3.3,20.3))*vec2(0.5,0.62)),4.));
    a+=0.95*exp(-pow(length((p-vec2(4.7,17.7))*vec2(0.55,0.62)),4.));
    a+=1.0*exp(-pow(length((p-vec2(-0.45,16.2))*vec2(0.6,0.62)),4.));
    a+=0.9*exp(-pow(length((p-vec2(8.9,20.5))*vec2(0.62,0.62)),4.));
    a+=0.8*exp(-pow(length((p-vec2(11.2,16.1))*vec2(0.62,0.6)),4.));
    a+=1.0*exp(-pow(length((p-vec2(-4.9,19.3))*vec2(0.62,0.55)),4.));
    a+=0.85*exp(-pow(length((p-vec2(-4.4,16.2))*vec2(0.62,0.62)),4.));
    a+=0.85*exp(-pow(length((p-vec2(3.1,13.5))*vec2(0.45,0.7)),4.));
    a+=0.8*exp(-pow(length((p-vec2(10.6,23.3))*vec2(0.6,0.7)),4.));
    a+=0.85*exp(-pow(length((p-vec2(-1.2,20.8))*vec2(0.55,0.62)),4.));
    a+=0.8*exp(-pow(length((p-vec2(-3.2,13.4))*vec2(0.6,0.7)),4.));
    a+=0.7*exp(-pow(length((p-vec2(6.6,12.1))*vec2(0.38,0.85)),4.));
    return a;
   }
   // 港町の並ぶ家。壁の色と白い窓だけを四角で組む独自の図で、実際の映像は使わない。
   vec3 town36(vec2 p){
    float id=floor(p.x),h=hash36(vec2(id,2.)),roof=1.5+.55*hash36(vec2(id,8.));vec2 f=vec2(fract(p.x),p.y);
    vec3 c=h<.22?vec3(.87,.60,.17):h<.45?vec3(.72,.34,.23):h<.62?vec3(.88,.78,.69):h<.8?vec3(.48,.64,.72):vec3(.79,.50,.42);
    vec2 win=vec2(fract(f.x*3.),fract(f.y*2.4));float hole=step(.24,win.x)*step(win.x,.76)*step(.2,win.y)*step(win.y,.78);
    float frame=step(.32,win.x)*step(win.x,.68)*step(.28,win.y)*step(win.y,.70);
    c=mix(c,vec3(.93,.91,.87),hole*.85);c=mix(c,vec3(.30,.33,.37),frame*hole);
    return mix(c,vec3(.80,.88,.95),step(roof+.35*abs(f.x-.5),f.y));
   }
   vec3 film36(float t,vec2 p){
    float big=texture2D(grain,p*vec2(.021,.036)).r,small=texture2D(grain,p*vec2(.11,.17)).g,mixd=mix(big,small,.36),lit=smoothstep(.24,.76,mixd);
    vec3 wood36=mix(vec3(.34,.52,.10),vec3(.99,.88,.36),lit);// 若葉と日差し
    vec3 snow=mix(vec3(.50,.62,.70),vec3(.96,.97,.98),lit);// 雪原
    vec3 ice=mix(vec3(.10,.36,.52),vec3(.42,.84,.95),lit);// 氷と水
    vec3 dusk36=mix(vec3(.03,.08,.52),vec3(.20,.42,.98),lit);// 青い夜
    vec3 c=mix(mix(vec3(.60,.57,.50)*(.62+.55*lit),wood36,smoothstep(.02,.12,t)),town36(p*vec2(.95,1.05)),smoothstep(.27,.34,t));
    c=mix(c,snow,smoothstep(.92,1.02,t));c=mix(c,ice,smoothstep(1.32,1.42,t)*(1.-smoothstep(1.58,1.68,t)));
    return mix(c,dusk36,smoothstep(1.72,1.86,t));
   }
   void main(){
    if(P.y<captureFloor)discard;
    vec3 N=normalize(cross(dFdx(Q),dFdy(Q))),V=normalize(cameraPosition-P);
    vec3 eye=(vec4(cameraPosition-P,0.)).xyz;
    vec3 E=normalize(vec3(eye.x*.95846419+eye.z*.28521289,eye.y,eye.x*.28521289-eye.z*.95846419));
    if(dot(N,E)<0.)N=-N;
    float dark=max(night,smoothstep(.12,.89,after)),k=floor(tone36.w+.5),y=Q.y,u=Q.x,w=Q.z;
    vec3 base=tone36.rgb/255.,colour;
    vec2 face=abs(N.x)>.65?Q.zy:abs(N.z)>.65?Q.xy:Q.xz;
    vec3 grit=texture2D(grain,face*.9).rgb;
    float show=step(9.97,w)*step(w,28.7)*step(y,8.6);
    float day=1.-dark;
    float lam=.8+.14*N.y+.06*N.x-.05*N.z;
    float warm=mix(1.,.86,dark);
    // 天井際と床際の落ち込み。
    float room=1.-.2*exp(-max(0.,y-.02)*4.)-.12*exp(-max(0.,2.68-y)*5.)*step(y,2.7);
    float opacity=1.;
    colour=base*lam*room*warm;
    if(k==1.){// 針葉樹合板。縦の木目と910幅の目地、ビス。
     vec3 ply=texture2D(wood,face.yx*vec2(.19,.52)).rgb;
     float streak=texture2D(grain,vec2(face.x*2.3,face.y*.16)).g;
     colour*=.70+.30*ply+.26*(streak-.5);
     float joint=line36(face.x/.91,.0014)+line36((face.y-.02)/2.43,.0008);
     vec2 pin=abs(vec2(fract(face.x/.91+.5)-.5,fract(face.y/.3)-.5))*vec2(.91,.3);
     float screw=(1.-smoothstep(.004,.009,length(pin-vec2(.024,0.))))*(1.-smoothstep(.004,.02,fwidth(face.x)));
     colour*=1.-.42*min(1.,joint)-.33*screw;
     // 階段室は外壁の隙間から光が横縞で入る。
     float stair=step(7.6,u)*step(w,9.5)*step(2.8,y);
     colour*=mix(1.,.57+.55*day*(.72+.28*sin(y*39.))+.1*dark,stair);
     if(show>.5)colour*=.16; // 開いた扉の展示室側は暗い
    }else if(k==2.){// 杉の羽目板天井
     vec3 plank=texture2D(wood,face*vec2(.31,1.7)).rgb;float id=floor(face.y/.135);
     colour*=.62+.52*plank+.2*(hash36(vec2(id,floor(face.x/1.9+hash36(vec2(id,3.)))))-.5);
     colour*=1.-.5*line36(face.y/.135,.012);
     float knot=smoothstep(.73,.86,texture2D(grain,face*vec2(1.1,2.6)).r);colour*=1.-.28*knot;
     colour*=.93+.14*day;
    }else if(k==3.){// 幅広のオーク床
     float id=floor(w/.19);float cut=floor(u/1.86+hash36(vec2(id,7.))*3.);
     vec3 plank=texture2D(wood,vec2(u*.27,w*1.3)).rgb;
     float seam=line36(w/.19,.007)+line36(u/1.86+hash36(vec2(id,7.))*3.,.0009);
     vec3 oak=base*(.72+.38*plank+.12*(hash36(vec2(id,cut))-.5))*(1.-.34*min(1.,seam));
     colour=oak*(.80+.13*grit.g)*warm;
     if(show>.5){
      float spot=min(1.2,pools36(vec2(u,w)));
      float edge=smoothstep(-7.7,-6.,u)*(1.-smoothstep(12.4,14.,u));
      vec3 bounce=vec3(.055,.05,.07)+vec3(.012,.022,.11)*(1.-edge);
      colour=oak*(vec3(.17,.155,.17)+bounce+vec3(1.02,.90,.70)*min(1.,spot)*.98);
     }else colour*=1.+.12*day*exp(-max(0.,w-1.)*.45);
     float skim=pow(max(0.,1.-max(0.,E.y)),5.);
     colour+=skim*(show>.5?vec3(.03,.035,.07):vec3(.12,.11,.10)*(.4+.6*day));
    }else if(k==4.){colour=base*vec3(1.55,1.46,1.3);
    }else if(k==5.){// 透明硝子
     float gleam=pow(max(0.,1.-abs(dot(N,E))),4.);
     colour=mix(vec3(.60,.66,.68)*(.3+.7*day),atmosphere(reflect(-V,normalize(cross(dFdx(P),dFdy(P))))),.45*(1.-show));
     opacity=.09+.5*gleam;
    }else if(k==6.||k==7.){
     vec4 mark=texture2D(nordicInk,panel);
     if(mark.a<.3)discard;
     colour=mark.rgb*(k==7.?base*1.32:base*(show>.5?.52:.92)*warm);
    }else if(k==8.){// 暗室の黒壁。題字の上だけ青い洗い光が広がる。
     float a=0.;
     if(u<-7.4)a=exp(-sq36((w-12.6)/2.6))+.55*exp(-sq36((w-19.5)/2.5));
     else if(u>13.7)a=exp(-sq36((w-20.)/3.6));
     else if(w>25.)a=.95*exp(-sq36((u-2.8)/3.4))+.5*exp(-sq36((u-9.4)/1.6));
     else a=.62*exp(-sq36((u-5.5)/4.4));
     float up=smoothstep(.9,2.1,y)*exp(-max(0.,y-2.25)*.62);
     colour=base*(.20+.10*grit.g)*vec3(.92,.95,1.12)+vec3(.010,.020,.36)*a*up;
     // 紙の隙を抜けた投影の矩形が壁の上段に細く映る。
     vec2 cell=vec2(face.x*.52+floor(y*1.45)*.37,y*1.45);float on=step(.95,hash36(floor(cell)+vec2(floor(u*.1),4.)));
     vec2 f=fract(cell);float slab=step(.08,f.x)*step(f.x,.86)*step(.62,f.y)*step(f.y,.78);
     colour+=vec3(.16,.17,.25)*on*slab*smoothstep(2.9,3.4,y)*(1.-smoothstep(6.2,7.4,y));
     colour*=1.-.35*line36(face.x/1.22,.0022)*(1.-smoothstep(4.2,4.4,y));
    }else if(k==9.){// 吊り紙。色=(回転数/2.3, 帯の中の高さ, 乱数)
     float t=base.r*2.3;vec2 q=vec2(u-2.02,w-16.98);
     vec2 outward=normalize(q);bool inner=dot(E.xz,outward)<0.;
     float ang=atan(q.x,q.y);
     vec2 beam=vec2(ang*5.4,y*1.72-length(q)*.21);
     // 手前の紙が作る直角の影。1枚ごとに明るさも変わる。
     vec2 cell=floor(beam*vec2(1.3,1.7)+hash36(floor(beam*.31))*.2);float cover=step(.33,hash36(cell));
     vec3 film=film36(t,vec2(ang*(5.2+t),y-1.14-t*1.2)+vec2(.22,.16)*(base.b-.5));
     float weave=.955+.045*sin(face.x*620.)*(1.-smoothstep(.0008,.004,fwidth(face.x)));
     vec3 sheet=vec3(.80,.755,.72)*weave*(.72+.42*base.b);
     if(panel.x>=0.){vec4 mark=texture2D(nordicInk,panel);sheet*=mark.rgb*.95;}
     vec3 glow36=mix(vec3(.60,.50,.45),film36(t,vec2(ang*.6,1.1)),.38+.5*smoothstep(1.72,1.86,t));
     colour=inner?sheet*(glow36*.24+film*mix(.24,1.16,cover)):sheet*(glow36*.60+film*.22*cover*step(.55,base.b));
     colour*=.88+.12*abs(N.y)+.05*N.x;
    }else if(k==10.){// 黒い岩形。面ごとの反射だけで折れを出す。
     float spot=min(1.,pools36(vec2(u,w)));
     float wash=exp(-sq36((y-1.9)/.75));
     colour=base*(.20+.42*max(0.,N.y)-.16*N.x-.10*N.z+.10*grit.r);
     colour+=vec3(.30,.235,.165)*max(0.,N.y)*spot*.42+vec3(.18,.12,.065)*spot*exp(-y*3.4)*.22;
     colour+=vec3(.010,.022,.17)*wash*(.35+.65*max(0.,N.y))*step(length(tone36.rgb),124.);
     float sheen=pow(max(0.,1.-dot(N,E)),4.);colour+=vec3(.035,.042,.075)*sheen;
    }else if(k==11.){// 起毛革の腰掛け
     float spot=min(1.,.35+pools36(vec2(u,w)));
     colour=base*(.075+.86*spot*max(0.,.24+.76*N.y)+.12*spot*(1.-abs(N.y)))*(.9+.2*grit.g)*vec3(.86,.79,.70);
    }else if(k==12.){// 床の点検溝の細目格子
     float spot=min(1.,pools36(vec2(u,w)));vec2 g=vec2(line36(u/.018,.2),line36(w/.026,.2));
     float lit=.42+.58*max(g.x,g.y);colour=base*lit*(.20+.80*spot);
    }else if(k==13.){// 柿渋と松煙の黒い杉
     vec3 plank=texture2D(wood,face*vec2(.24,.9)).rgb;float id=floor(face.y/.15);
     colour=base*(.42+.88*plank)*(.78+.42*hash36(vec2(id,floor(face.x/2.4))))*lam*(1.-.4*line36(face.y/.15,.014));
     colour*=.42+.62*day+.16*dark;
    }else if(k==14.){// 縞鋼板
     vec2 g=vec2(face.x+face.y,face.x-face.y)/.034;vec2 f=abs(fract(g)-.5);float odd=mod(floor(g.x)+floor(g.y),2.);
     float bar=odd>.5?(1.-smoothstep(.1,.17,f.x)):(1.-smoothstep(.1,.17,f.y));bar*=1.-smoothstep(.006,.024,fwidth(face.x));
     colour=base*(.55+.5*max(0.,N.y)+.5*bar)*(.5+.6*day+.13*dark);
    }else if(k==15.){// 外壁の横材の隙間に見える空。夜は庇の青い照明だけが薄く残る。
     colour=mix(vec3(.86,.92,.97),vec3(.03,.05,.16),dark);
    }else if(k==16.){// 小さい商品・陶器
     colour=base*(.62+.28*max(0.,N.y)+.1*N.x+.12*grit.g)*1.12*warm;
    }else if(k==17.){// 前室の吊り紙。群れの粒が環を描く水面の静止画。
     vec2 a=vec2(w-5.9,(y-1.6)*1.25);float r=length(a);
     float wave=texture2D(grain,vec2(w*.16+y*.05,y*.31)).r,silk=.5+.5*sin(w*3.1+7.*wave+y*4.7);
     colour=mix(vec3(.36,.66,.78),vec3(.90,.93,.96),smoothstep(.22,.92,silk*.65+wave*.5))*.94;
     vec2 c=vec2(w,y)/.034;float dot36=hash36(floor(c));float flock=exp(-sq36((r-.92-.23*sin(atan(a.y,a.x)*2.+1.))/.34));
     float bird=(1.-smoothstep(.16,.36,length(fract(c)-.5)*(1.4-dot36*.5)))*step(1.-.78*flock,hash36(floor(c)+9.));
     colour=mix(colour,vec3(.09,.12,.16),bird);
    }else if(k==18.){// 白い足跡
     float spot=min(1.,pools36(vec2(u,w)));colour=base*(.22+.72*spot);
    }else if(k==19.){// 吊り材と曲げ管
     float t=clamp((y-1.9)/6.,0.,1.);colour=base*(.13+.16*(1.-t)+.10*abs(N.y));
    }
    gl_FragColor=vec4(haze(colour,P),opacity);
   }`})
}
