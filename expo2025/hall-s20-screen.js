// S20 の文字、植物の投影、計算で描く風景。実写や映像の画素は使わない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {shaderNoise} from './hall-s20-kit.js'
const vertex='attribute vec2 finish;\nattribute vec4 lamp;\nvarying vec2 kindOf;\nvarying vec4 lit;\n'+vert.replace('U=uv;','U=uv;kindOf=finish;lit=lamp;')
const head=varying+air+`
 uniform float captureFloor;
 varying vec2 kindOf;
 varying vec4 lit;
`
const build=(light,uniforms,body,set={})=>Object.assign(new T.ShaderMaterial({uniforms:uniforms?{...light.uniforms,...uniforms}:light.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vertex,fragmentShader:head+body}),set)
// 1 壁の文字、2 光る題字、3 端末の画面、4 二次元コードの代わりに置く模様のない紙面、5 二色刷りの品書き。
export function printMaterial(light,map){
 return build(light,{tex:{value:map}},`
  uniform sampler2D tex;
  void main(){
   if(P.y<captureFloor)discard;
   int k=int(kindOf.x+.5);
   vec2 both=texture2D(tex,U).rg;
   float ink=both.r;
   vec3 L=lit.rgb*2.;
   vec4 c;
   if(k==2)c=vec4(col*kindOf.y,smoothstep(.12,.72,ink));
   else if(k==3)c=vec4(mix(vec3(.88,.9,.9),col,ink),1.);
   else if(k==5){
    // 品書き。赤成分が黒の墨、緑成分が赤の墨。紙は不透明で、屋外の札は日中の空の光も受ける。
    vec3 light=L+lit.a*2.*mix(vec3(.02,.025,.04),mix(vec3(.86,.93,1.),vec3(.95,.66,.44),dusk),(1.-night)*(1.-after));
    c=vec4(mix(mix(col,vec3(.13,.12,.13),ink),vec3(.66,.17,.16),both.g)*light,1.);
   }
   else if(k==4){
    vec2 q=abs(U-.5);
    float edge=1.-smoothstep(.45,.47,max(q.x,q.y));
    vec2 e=abs(abs(U-.5)-vec2(.31));float mark=step(max(e.x,e.y),.09)-step(max(e.x,e.y),.06)+step(max(e.x,e.y),.034);
    if(U.x>.5&&U.y<.5)mark=0.;
    c=vec4(mix(col,vec3(.12,.12,.16),mark*.8),edge);
   }else c=vec4(col*L,ink);
   if(c.a<.02)discard;
   gl_FragColor=vec4(haze(c.rgb,P),c.a);
  }`,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
}
// 植物。投影では黒地が消え、株ごとに穂先が揺れる。明るい壁でも色が飛ばないよう、濃い所は壁の色を抑える。
export function plantMaterial(light,map,projected){
 return build(light,{tex:{value:map}},`
  uniform sampler2D tex;
  void main(){
   if(P.y<captureFloor)discard;
   ${projected?`vec2 cell=vec2(.125,.25),id=floor(U/cell),f=U/cell-id;
   f.x+=sin(time*.55+kindOf.y*31.+f.y*1.9)*.035*f.y*f.y;
   vec3 c=texture2D(tex,(id+clamp(f,.02,.98))*cell).rgb*col;
   c*=.93+.07*sin(time*.23+kindOf.y*17.);
   gl_FragColor=vec4(c,.74*max(c.r,max(c.g,c.b)));`
   :`vec3 c=texture2D(tex,U).rgb*col*kindOf.y;
   gl_FragColor=vec4(haze(kindOf.y>1.?c:c*lit.rgb*2.,P),1.);`}
  }`,projected?{transparent:true,depthWrite:false,premultipliedAlpha:true}:{})
}
// 1 「ポーランドの原風景」、2 創意の園の惑星。どちらも実際の映像の写しではなく、写真に見える要素からの計算画。
export function sceneMaterial(light,mobile=false){
 return build(light,null,shaderNoise+`
  float ridge(float x,float s){return .5*vn(vec2(x*1.3,s))+.3*vn(vec2(x*3.1,s+4.))+.2*abs(2.*vn(vec2(x*7.3,s+9.))-1.);}
  // 草の原。中央右を小川が奥へ曲がって入り、手前ほど丈の高い草の列が重なる。
  float bend(float d){return kindOf.y*(.52+.26*d+.07*sin(d*5.2+.5));}
  float broad(float d){return .012+.05*d+.3*d*d;}
  vec3 meadow(vec2 q){
   float h=.6,d=clamp((h-q.y)/h,0.,1.);
   if(q.y>h){
    vec3 sky=mix(vec3(.68,.62,.84),vec3(.24,.42,.86),smoothstep(.6,.96,q.y));
    sky=mix(sky,vec3(.86,.83,.93),smoothstep(.52,.82,fbm(vec2(q.x*1.1,q.y*6.)))*.4);
    float trees=h+.006+.034*vn(vec2(q.x*2.3,4.))*(.55+.45*vn(vec2(q.x*31.,1.)));
    return q.y<trees?mix(vec3(.31,.33,.36),vec3(.45,.44,.56),vn(q*vec2(40.,60.))):sky;
   }
   vec3 g=mix(vec3(.6,.54,.42),vec3(.42,.41,.2),smoothstep(0.,.55,d))*(.84+.32*fbm(vec2(q.x*9.,q.y*42.)));
   if(abs(q.x-bend(d))<broad(d)){
    g=mix(vec3(.64,.62,.86),vec3(.24,.37,.74),smoothstep(0.,.8,d));
    g+=.1*(vn(vec2(q.x*7.,q.y*110./(1.+2.*d)))-.5);
   }
   g=mix(g,vec3(.66,.52,.52),.3*smoothstep(.5,.8,vn(vec2(q.x*2.1,d*9.)))*step(broad(d),abs(q.x-bend(d))));
   // 葉は1本ずつ先細り。根元は地の色に溶け、先だけが明るい。
   for(int i=0;i<${mobile?9:15};i++){
    float k=(float(i)+.5)/${mobile?9:15}.,e=k*k*1.12,y0=h*(1.-e),tall=.02+.23*k*k,f=mix(330.,95.,sqrt(k)),u=(q.y-y0)/tall;
    if(u>0.&&u<1.&&abs(q.x-bend(e))>broad(e)+.008){
     float x=(q.x+.014*k*u*u*sin(time*.7+q.x*2.6+k*9.))*f+k*71.+u*u*2.2*(vn(vec2(q.x*7.,k*31.))-.5),j=floor(x);
     float len=(.3+.7*h21(vec2(j,i)))*(.5+.6*vn(vec2(q.x*2.6+k*19.,k*7.))),thin=1.-u/len;
     if(u<len&&abs(fract(x)-.5)<.12+.36*thin){
      float tone=h21(vec2(j+5.,i));
      vec3 c=mix(vec3(.36,.38,.16),vec3(.92,.8,.55),tone*.75+.25*u);
      if(k>.4&&u>len*.78&&tone>.93)c=vec3(.5,.45,.9);
      g=mix(g,c*(.7+.4*u),smoothstep(.0,.55,u/len)*.9);
     }
    }
   }
   return g;
  }
  // 左上から光を受ける岩肌。
  vec3 stone(vec2 p,float l){
   float s=clamp(.52+l+(fbm(p)-fbm(p+vec2(-.12,.15)))*2.4,0.,1.);
   return mix(vec3(.45,.35,.28),vec3(.96,.86,.73),s)*(.9+.18*vn(p*7.3));
  }
  vec3 dunes(vec2 q){
   vec3 c=mix(vec3(.93,.86,.78),vec3(.42,.62,.84),smoothstep(.5,1.,q.y));
   for(int i=0;i<4;i++){
    float k=float(i),x=q.x*(.55+k*.18)+k*3.7,h=.68-k*.16+.15*(vn(vec2(x,k))-.5)+.05*(vn(vec2(x*2.7,k+5.))-.5);
    if(q.y<h){
     float s=vn(vec2(x+.06,k))-vn(vec2(x-.06,k)),r=.5+.5*sin((h-q.y)*95.*(1.-k*.15)+fbm(q*vec2(5.,9.)+k)*9.);
     c=mix(vec3(.94,.79,.58),vec3(.67,.49,.35),smoothstep(-.12,.12,s)*.7)*(.9+.1*r)*(.95+.1*fbm(q*40.));
     float grass=smoothstep(.62,.8,fbm(vec2(q.x*38.,q.y*7.+k*9.)))*smoothstep(.13,.0,h-q.y);
     c=mix(c,vec3(.42,.44,.22),grass*.7);
    }
   }
   return c;
  }
  vec3 peaks(vec2 q){
   vec3 c=mix(vec3(.8,.86,.9),vec3(.3,.5,.78),smoothstep(.45,1.,q.y));
   c=mix(c,vec3(.95),smoothstep(.5,.78,fbm(vec2(q.x*1.1+2.,q.y*3.2)))*.6);
   float a=.52+.34*ridge(q.x*1.5,11.);
   if(q.y<a){
    // 斜めの稜と谷。高い所と日陰側に雪が残る。
    vec2 p=vec2(q.x*4.6+q.y*1.8,q.y*5.4-q.x*1.1);
    float f=fbm(p*1.7),t=clamp(.5+(fbm(p)-fbm(p+vec2(-.14,.12)))*2.6+(f-fbm(p*1.7+vec2(-.1,.1)))*1.1,0.,1.);
    c=mix(mix(vec3(.3,.33,.4),vec3(.79,.77,.74),t),vec3(.66,.75,.84),.28);
    c=mix(c,vec3(.94,.96,.98)*(.72+.3*t),smoothstep(.47,.62,f+.22*(q.y-.55))*smoothstep(.5,.72,q.y));
   }
   float b=.33+.12*vn(vec2(q.x*1.8,5.));
   if(q.y<b+.05*vn(vec2(q.x*60.,3.)))c=mix(vec3(.1,.2,.14),vec3(.2,.33,.18),fbm(q*vec2(50.,20.)));
   if(q.y<b-.05){float w=.5*sin(q.y*13.+q.x*.8),d=abs(fract(q.x*.45+w*.16)-.5);c=mix(vec3(.3,.42,.19),vec3(.52,.58,.28),fbm(q*vec2(24.,11.)));c=mix(vec3(.5,.66,.76),c,smoothstep(.04,.075,d+.03*vn(q*20.)));}
   return c;
  }
  // 緑がかった空、輪のある小さな星、左の崖、遠い尖った岩、砂地と転石。
  vec3 orbit(vec2 q,float w){
   float x=q.x/w;
   vec3 haze0=vec3(.8,.89,.84),c=mix(vec3(.42,.7,.67),vec3(.62,.66,.65),smoothstep(.55,1.,q.y));
   c=mix(c,vec3(.84,.81,.67),smoothstep(.45,1.,x)*.65);
   c=mix(c,haze0,(1.-smoothstep(.34,.64,q.y))*.6);
   c+=.06*(fbm(vec2(q.x*2.+time*.01,q.y*6.))-.5);
   vec2 g=q*46.,id=floor(g);
   c+=step(.975,h21(id))*(1.-smoothstep(.05,.16,length(fract(g)-.5)))*smoothstep(.55,.8,q.y)*.35;
   vec2 o=q-vec2(w*.42,.6),e=mat2(.94,-.34,.34,.94)*o;
   if(length(o)<.05)c=mix(c,vec3(.94,.89,.88),.85*smoothstep(-.6,.6,dot(o/.05,vec2(-.6,.8))));
   c=mix(c,vec3(.92,.96,.95),.5*(1.-smoothstep(.002,.007,abs(length(e*vec2(1.,3.6))-.11))));
   for(int i=0;i<2;i++){
    float k=float(i),t=(q.y-.35)/(.1+.045*k),m=(q.x-w*(.71+.085*k)-.075*t*t)/(.042*(1.-t)+.002);
    if(t>0.&&t<1.&&abs(m)<1.)c=mix(stone(q*vec2(26.,17.)+k*5.,-.12-.25*m),haze0,.3*(1.-t));
   }
   float cliff=.33+.2*pow(max(0.,1.-x/.5),.75)+.05*(vn(vec2(q.x*7.,3.))-.5)+.028*(vn(vec2(q.x*21.,8.))-.5)*step(x,.6);
   if(q.y<cliff)c=mix(stone(vec2(q.x*4.+q.y*1.6,q.y*12.),.1),haze0,.2+.3*x);
   float edge=.345+.02*vn(vec2(q.x*5.,1.))-.02*x;
   if(q.y<edge){
    float z=1./(edge-q.y+.1);vec2 s=vec2(q.x*z,z);
    c=mix(vec3(.95,.87,.72),vec3(.7,.57,.43),clamp(.12+.5*fbm(s*vec2(1.3,2.1))+.09*sin(z*10.+fbm(s*vec2(.9,1.6))*8.),0.,1.));
    c=mix(c,haze0,.45*smoothstep(edge-.07,edge,q.y));
   }
   for(int i=0;i<4;i++){
    float k=float(i),size=.12+.05*k+.06*k*k,base=.31-.09*k,p=q.x/size+k*3.7+.4,j=floor(p);
    float a=h21(vec2(j,k+.5)),b=h21(vec2(j+9.,k+2.5));
    if(a>.36){
     float r=.24+.1*b;vec2 d=vec2((p-j-.5-(a-.68)*.25)/r,(q.y-base)/(size*r*(.55+.4*a)));
     float l=length(d)+(fbm(d*1.8+j*3.)-.5)*.6;
     if(l<1.&&d.y>-.3)c=mix(stone(vec2(p*2.6,q.y/size*4.),d.y*.24-d.x*.2-.12),haze0,.14*(3.-k)/3.);
     else if(l<1.12&&d.y>-.5&&d.y<=-.3)c*=.76;
    }
   }
   return c;
  }
  void main(){
   if(P.y<captureFloor)discard;
   vec2 q=vec2(U.x*kindOf.y,U.y);
   vec3 c;
   if(kindOf.x>1.5)c=orbit(q,kindOf.y);
   else{
    // 約15秒ごとに次の土地へ、むらを伴って移る。周期は推定。
    float t=mod(time/15.,3.),k=floor(t),f=smoothstep(.72,1.,fract(t)),m=smoothstep(f*1.5-.5,f*1.5,1.-(.5*fbm(q*2.3+k)+.5*U.x));
    q+=.012*vec2(fbm(q*3.+time*.05)-.5,fbm(q*3.+9.-time*.05)-.5)*(1.+5.*f*(1.-f));
    vec3 a=k<.5?meadow(q):k<1.5?dunes(q):peaks(q);
    c=a;
    if(f>.0){vec3 b=k<.5?dunes(q):k<1.5?peaks(q):meadow(q);c=mix(b,a,m);}
   }
   vec2 e=min(U,1.-U);
   c=c*(.8+.2*smoothstep(0.,.03,min(e.x*kindOf.y,e.y)))*.93+.03;
   gl_FragColor=vec4(haze(c,P),1.);
  }`)
}
