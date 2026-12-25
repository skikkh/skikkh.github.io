// 隣棟（s<26.3）の光と、1階の店先の絵の見え方。式だけを置き、材質は market-west-visit-kit.js が組み立てる。
// 夜は営業中の店内の灯りが外廊下へ漏れる。灯具の数と位置は写真で見えた軒天の小さな丸い灯りだけ。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
export const west=`
// 建具の線は棟ごとに南へ折れる。戻り値は外側が負、内側が正の、ガラスからの距離。
float westDepth(vec2 q){
  if(q.x>23.5)return q.y+2.4;
  if(q.x>8.3)return q.y+8.;
  if(q.x>4.09)return q.y>-8.?q.y+8.:-min(q.x-4.09,-8.-q.y);
  if(q.x>-12.5)return q.y<-13.35?q.y+13.35:q.y<-8.?min(q.y+13.35,4.09-q.x):q.y+13.35;
  return q.y+18.5;
}
vec3 west(vec2 q,float h,vec3 n){
  float ns=dot(n.xz,ES),nt=dot(n.xz,ET),d=westDepth(q),deep=max(0.,d);
  float day=(1.-night)*(1.-.62*dusk)*(1.-.75*after);
  vec3 sky=mix(vec3(.93,.985,1.05),vec3(1.12,.86,.64),dusk);
  if(h<5.2){
    // 1階の庇の下。店先から漏れる光と、昼の空の光。
    vec3 eve=vec3(1.,.93,.82)*(.34+.10*max(0.,n.y)+.16*max(0.,-n.y));
    return mix(eve*(.35+.65*night),sky*(.62+.22*max(0.,n.y)+.16*max(0.,-nt)),day);
  }
  if(d<0.&&h<8.68){
    float leak=exp(d*.42),up=max(0.,n.y),down=max(0.,-n.y);
    vec3 eve=vec3(1.,.95,.87)*(.40+.36*leak)*(.82+.16*up+.12*down+.10*max(0.,nt));
    vec3 noon=vec3(.90,.93,.98)*(.66+.16*up+.20*max(0.,-nt)+.12*max(0.,ns)+.10*down)*mix(vec3(1.),sky,.6);
    return mix(eve*(.30+.70*night),noon,day)+vec3(1.,.95,.87)*.05*leak*day;
  }
  // 店内。白い灯りが天井全体に並び、奥まで暗くならない。
  vec3 lit=vec3(1.,.975,.925)*(.85+.05*night)*(.82+.20*max(0.,n.y)+.05*abs(ns)+.04*max(0.,-nt)-.02*max(0.,-n.y));
  lit+=sky*day*exp(-deep*.16)*(.12+.18*max(0.,n.y)+.26*max(0.,-nt)+.08*abs(ns));
  return lit*mix(mix(.88,1.08,night),1.,max(within,1.-smoothstep(.1,.6,deep)));
}
`
// 椅子の山形編み、樽、旗の模様。solid() の材質種別 21〜26。
export const patterns=`
  else if(kind==21.){
    // 二色の樹脂の山形編み。amt は縞の位相。近くだけ編み目の段を見せる。
    float near=1.-smoothstep(1.2,3.6,far),e=fwidth(amt),u=amt+.10*near*(step(.5,fract(amt*4.))-.5);
    float band=mix(smoothstep(.5-e,.5+e,abs(fract(u)-.5)*2.),.5,smoothstep(.45,1.1,e));
    vec3 pale=col.g>col.r+.12?vec3(.93,.85,.58):vec3(.93,.93,.91);
    base=mix(col,pale,band);base*=1.-.10*near*step(.5,fract(amt*8.));shine=.10;
  }else if(kind==22.){
    // 積んだ樽。銀の胴、赤い帯、白い札の線。amt は下端0・上端1。
    float w=fwidth(amt)+.01,red=smoothstep(.27-w,.27+w,amt)*(1.-smoothstep(.66-w,.66+w,amt)),lineW=smoothstep(.43-w,.43+w,amt)*(1.-smoothstep(.50-w,.50+w,amt));
    vec3 ray=reflect(-eye,n);
    base=mix(vec3(.72,.73,.74)*(.62+.5*smoothstep(-.7,.9,ray.y+dot(ray.xz,ES)*.6)),vec3(.70,.10,.10),red);
    base=mix(base,vec3(.92,.90,.86),lineW*red);
    base*=1.-.55*(1.-smoothstep(.0,.07,amt))-.35*smoothstep(.94,1.,amt);shine=.16;
  }else if(kind==23.){
    // 卓の銀色の縁。天板の色を受けない。
    vec3 ray=reflect(-eye,n);base=vec3(.74,.75,.76)*(.74+.4*smoothstep(-.4,.8,ray.y));shine=.2;
  }else if(kind==24.){
    // 紐に下がる旗と札。col.rg は面の中の位置、col.b は種類（青い旗・グラスの旗・丸い札・グラス形・絵の札）。
    vec2 g=col.rg;float id=floor(col.b*255.+.5),e=max(fwidth(g.x),fwidth(g.y));vec2 c=(g-vec2(.5,.66))*vec2(1.,1.35);
    float r=length(id==2.?(g-.5):c);
    if(id<2.&&abs(g.x-.5)>.5*g.y+.01)discard;
    if(id==2.&&r>.5)discard;
    if(id==3.&&abs(g.x-.5)>mix(.18,.40,smoothstep(.25,.9,g.y))+.10*(1.-smoothstep(.0,.08,g.y)))discard;
    vec3 blue=vec3(.13,.20,.55),cream=vec3(.95,.90,.74),gold=vec3(.95,.66,.10);
    if(id==0.){base=mix(cream,blue,smoothstep(.25-e,.25+e,r));base=mix(base,blue*.8,(1.-smoothstep(.16-e,.16+e,r))*step(.05,abs(c.y)));}
    else if(id==1.)base=mix(blue,mix(gold,vec3(.97),step(.80,g.y)),step(abs(g.x-.5),.14)*step(.46,g.y)*step(g.y,.90));
    else if(id==2.){base=mix(cream,blue,smoothstep(.38,.38+e,r));base=mix(base,vec3(.80,.81,.82),smoothstep(.45,.45+e,r));base=mix(base,blue*.7,step(abs(g.y-.52),.055)*step(abs(g.x-.5),.33));base=mix(base,gold,step(length(g-vec2(.5,.32)),.07));}
    else if(id==3.)base=g.y>.80?vec3(.98,.97,.93):g.y<.10?vec3(.80,.76,.62):gold*(.86+.2*g.y);
    else{base=g.y>.62?vec3(.45,.68,.86):vec3(.28,.46,.25);base=mix(base,vec3(.93,.84,.62),step(abs(g.x-.5),.24)*step(.16,g.y)*step(g.y,.52));base=mix(base,vec3(.95),step(.90,max(abs(g.x-.5),abs(g.y-.5))*2.));}
    base*=.92+.10*soft(g*7.+q);
  }else if(kind==25.){
    // 水色の紙の飾り。蜂の巣状の切れ目を透かす。amt は長手の位置。
    float w=abs(sin(amt*38.))*abs(cos(h*52.));if(w<.20&&far<9.)discard;
    base*=.86+.24*soft(vec2(amt*21.,h*17.));
  }
`
// 1階の店先。既存の絵をそのまま使い、営業中の店内の明るさで照らす。
export function frontage(light,tex){
  const m=new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms,sheet:{value:tex}},fragmentShader:varying+air+`
uniform float captureFloor;
uniform sampler2D sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec3 c=texture2D(sheet,U).rgb,n=normalize(toolNormal),eye=normalize(cameraPosition-P);if(dot(n,eye)<0.)n=-n;
  float lum=dot(c,vec3(.3,.59,.11)),day=(1.-night)*(1.-.5*dusk);
  // 夜は暗い硝子の奥を店内の灯りで起こし、明るい品書きは白飛びさせない。
  vec3 eve=pow(max(c,vec3(.02)),vec3(.62))*vec3(1.,.94,.84)*mix(1.02,.90,smoothstep(.35,.8,lum));
  eve+=vec3(.20,.165,.115)*(1.-smoothstep(.10,.42,lum))*smoothstep(.2,2.6,P.y);
  vec3 noon=pow(max(c,vec3(.02)),vec3(.86))*.92;
  float f=pow(1.-abs(dot(n,eye)),4.);vec3 ray=reflect(-eye,n);ray.y=abs(ray.y);
  vec3 sky=atmosphere(normalize(ray+vec3(0.,.02,0.)));
  c=mix(eve,noon,day);c=mix(c,sky,(.05+.5*f)*mix(.35,1.,day)*(1.-smoothstep(.45,.75,lum)));
  gl_FragColor=vec4(haze(c,P),1.);
}`,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  return m
}
// 店先から地面・庇へ漏れる光。加算の薄い面で、col.r が強さ。
export function leakage(light){
  return new T.ShaderMaterial({vertexShader:vert,side:T.DoubleSide,uniforms:{...light.uniforms},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fragmentShader:varying+air+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor||night<.02)discard;
  float a=(1.-smoothstep(0.,1.,U.y))*smoothstep(0.,.08,U.x)*(1.-smoothstep(.92,1.,U.x));
  gl_FragColor=vec4(vec3(1.,.86,.62)*a*a*col.r*night,1.);
}`})
}
