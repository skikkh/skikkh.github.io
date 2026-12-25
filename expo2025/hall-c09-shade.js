// C09 館内の材質。頂点の種別で壁・床・漆・蒔絵・布・画面を描き分け、照明は館座標で計算する。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {origin,cosine,sine,vitrine,cities,story,drape,lobby,partition,inner} from './hall-c09-plan.js'
export const globe={x:vitrine.x,y:1.28,z:vitrine.z,r:.5,tilt:23.4*Math.PI/180,lon:140}
const f=v=>v<0?`(${Number(v).toFixed(5)})`:Number(v).toFixed(5)
const vertexShader=`
attribute vec4 ink;
varying vec3 P,L,N;
varying vec2 U;
varying vec4 K;
void main(){
  L=position;N=normal;U=uv;K=ink;
  vec4 w=modelMatrix*vec4(position,1.);
  P=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
// 展示室のガラス箱の天井にある4組8灯。実写の組の向きに合わせる。
const lamps=[]
for(const [x,z,a] of [[0,1.62,0],[0,-1.62,0],[1.62,0,1],[-1.62,0,1]])for(const s of [-1,1])
  lamps.push([vitrine.x+x+(a?0:s*.2),vitrine.top-.24,vitrine.z+z+(a?s*.2:0)])
export {lamps}
const lampCode=lamps.map(p=>`light+=lampGlint(d,vec3(${p.map(f).join()})-p);`).join('\n    ')
const cityCode=cities.map(({x,z,n})=>n[0]
  ?`if(d.x*${f(-n[0])}>0.){float t=(${f(x+n[0]*.1)}-p.x)/d.x;vec2 h=vec2(p.z+t*d.z-${f(z)},p.y+t*d.y-1.52);if(t>0.)light+=cityGlow(h);}`
  :`if(d.z>0.){float t=(${f(z+n[1]*.1)}-p.z)/d.z;vec2 h=vec2(p.x+t*d.x-${f(x)},p.y+t*d.y-1.52);if(t>0.)light+=cityGlow(h);}`).join('\n    ')
// 都市パネルの箱。天板の小さな灯りが箱の内側と背板だけを照らす。
const caseCode='float box=0.;'+cities.map(({x,z,n})=>`box+=exp(-dot(p.xz-vec2(${f(x+n[0]*.28)},${f(z+n[1]*.28)}),p.xz-vec2(${f(x+n[0]*.28)},${f(z+n[1]*.28)}))*2.4);`).join('')+'a+=vec3(.92,.97,1.)*box*(.12+1.05*smoothstep(.85,.9,p.y)*(1.-smoothstep(2.35,2.37,p.y))*(.62+.3*p.y/2.3));'
const common=`
varying vec3 P,L,N;
varying vec2 U;
varying vec4 K;
uniform float captureFloor;
float hash1(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float soft(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hash1(i),hash1(i+vec2(1.,0.)),q.x),mix(hash1(i+vec2(0.,1.)),hash1(i+1.),q.x),q.y);}
float cloudy(vec2 p){return soft(p)*.52+soft(p*2.07+3.1)*.28+soft(p*4.3+7.7)*.2;}
vec3 eyeLocal(){vec3 d=cameraPosition-vec3(${f(origin[0])},0.,${f(origin[1])});return vec3(${f(cosine)}*d.x+${f(sine)}*d.z,d.y,${f(cosine)}*d.z-${f(sine)}*d.x);}
vec3 lampGlint(vec3 d,vec3 to){
  float c=max(0.,dot(d,normalize(to)));
  float a=1.-c;
  return vec3(1.,.985,.95)*(9.*exp(-a*1500.)+.9*exp(-a*230.)+.085*exp(-a*26.));
}
// 暗幕に散る青白い小さな灯り。漆とガラスの映り込みにも同じ並びを使う。
float starDots(vec2 p){
  vec2 cell=floor(p/.62);
  float r=hash1(cell+17.3);
  if(r<.56)return 0.;
  vec2 at=(cell+.18+.64*vec2(hash1(cell+3.7),hash1(cell+9.1)))*.62;
  return step(r,1.)*(1.-smoothstep(.008,.021,length(p-at)));
}
vec3 cityGlow(vec2 h){
  return vec3(.3,.18,.055)*(1.-smoothstep(.34,.54,abs(h.x)))*(1.-smoothstep(.26,.44,abs(h.y)))*(.25+1.3*soft(h*34.));
}
vec3 hallMirror(vec3 p,vec3 d){
  vec3 light=vec3(.008,.0085,.011);
  if(p.z>${f(drape)}){
    ${lampCode}
    ${cityCode}
    float tx=d.x>0.?(${f(inner.x1)}-p.x)/max(d.x,.0001):(${f(inner.x0)}-p.x)/min(d.x,-.0001);
    float tz=d.z>0.?(${f(inner.z1)}-p.z)/max(d.z,.0001):(${f(drape)}-p.z)/min(d.z,-.0001);
    float t=min(tx,tz);vec3 h=p+t*d;
    if(h.y>1.5&&h.y<4.1){
      vec2 q=vec2(tx<tz?h.z:h.x+40.,h.y);
      vec2 cell=floor(q/.62);float r=hash1(cell+17.3);
      if(r>.56){vec2 at=(cell+.18+.64*vec2(hash1(cell+3.7),hash1(cell+9.1)))*.62;light+=vec3(.24,.52,.86)*(1.-smoothstep(.012,.045,length(q-at)))*.8;}
    }
    // 床際の明るい絨毯が球の下半分に映る。
    if(d.y<-.05){float t2=(${f(vitrine.base)}-p.y)/d.y;vec2 h2=abs((p+t2*d).xz-vec2(${f(vitrine.x)},${f(vitrine.z)}));light+=vec3(.058,.056,.053)*(1.-smoothstep(1.4,2.1,max(h2.x,h2.y)));}
  }else{
    float y=p.y+d.y*2.;
    light+=vec3(.05,.049,.046)*smoothstep(2.4,3.6,y);
  }
  return light;
}
// 壁際の床に埋めた電球色の帯照明。プロローグ・映像・エピローグの両壁。
float bandDistance(vec3 p){
  float d=9.;
  if(p.z<${f(drape)}){
    if(p.x>${f(partition[1]-.02)}){d=min(p.x-${f(partition[1])},${f(inner.x1)}-p.x);}
    else if(p.x<${f(partition[0]+.02)})d=min(${f(partition[0])}-p.x,p.x-${f(inner.x0)});
  }
  return max(d,0.);
}
float zone(vec3 p){
  if(p.z>${f(drape)})return .16;
  if(p.x<${f(partition[0]+.05)})return 1.62;
  return p.z>${f(story[1])}?.84:p.z<${f(lobby)}?1.18:.94;
}
float doorLight(vec3 p){
  // 扉からの外光。昼だけ床と手前の壁へ届き、暖簾と幕の内側では減る。
  float day=(1.-night)*(1.-.72*after);
  float exitSide=1.-smoothstep(1.9,3.6,abs(p.x-3.66));
  float entrySide=1.-smoothstep(1.9,3.4,abs(p.x-10.83));
  float a=p.x<${f(partition[0]+.05)}?exitSide*exp(-max(0.,p.z+34.3)*.15):entrySide*exp(-max(0.,p.z+34.3)*(p.z<${f(lobby)}?.35:1.2));
  return day*a*step(p.z,${f(drape)});
}
`
const fragmentShader=air+common+`
uniform sampler2D sheet,town,nights,rule;
vec3 lit(vec3 base,vec3 n,vec3 p){
  float z=zone(p),d=bandDistance(p);
  float up=.62+.38*max(0.,n.y);
  float sky=smoothstep(2.6,5.4,p.y);
  vec3 a=vec3(.5,.51,.53)*z*(.72+.5*sky)*up;
  float strip=exp(-p.y*1.55)*exp(-d*1.25);
  a+=vec3(1.,.77,.46)*strip*(p.z<${f(drape)}?1.5:0.);
  a+=vec3(.82,.9,1.)*doorLight(p)*(.35+.65*max(0.,-n.z*.6+n.y*.5));
  if(p.z>${f(drape)}){
    vec2 h=(p.xz-vec2(${f(vitrine.x)},${f(vitrine.z)}));
    float inside=1.-smoothstep(1.9,2.25,max(abs(h.x),abs(h.y)));
    a+=vec3(1.,.97,.92)*(inside*.92*(.45+.55*max(0.,n.y))+.34*exp(-dot(h,h)*.09));
    ${caseCode}
  }
  return base*a;
}
void main(){
  if(P.y<captureFloor)discard;
  float k=floor(K.a+.5);
  vec3 eye=eyeLocal(),view=normalize(eye-L),n=normalize(N);
  if(dot(n,view)<0.)n=-n;
  vec3 base=K.rgb,c;
  float facing=max(0.,dot(n,view));
  if(k<.5||k>15.5)c=lit(base,n,L);
  else if(k<1.5)c=base;
  else if(k<3.5){
    float g=soft(L.xz*46.)*.5+soft(L.xz*140.)*.5;
    c=lit(base*(k<2.5?.965+.07*g:.8+.4*g),n,L);
    if(k>2.5&&base.r>.3){
      // 四方の灯りが球・環・台の影を床の反対側へ重ねる。
      vec2 h=L.xz-vec2(${f(vitrine.x)},${f(vitrine.z)});
      float s=0.;
      s+=smoothstep(.98,1.34,length(h-vec2(1.1,0.)))+smoothstep(.98,1.34,length(h+vec2(1.1,0.)))+smoothstep(.98,1.34,length(h-vec2(0.,1.1)))+smoothstep(.98,1.34,length(h+vec2(0.,1.1)));
      c*=(.2+.2*s)*(.55+.45*smoothstep(.45,.75,length(h)));
    }
    if(k<2.5){
      // 艶のある灰色の床。帯照明、天井、扉の光を伸ばして映す。
      vec3 r=reflect(-view,n);
      float gloss=.05+.5*pow(1.-facing,4.);
      float d=bandDistance(L);
      c+=vec3(1.,.83,.56)*exp(-d*3.2)*(L.z<${f(drape)}?.34:0.);
      c+=vec3(1.,.8,.52)*gloss*exp(-abs(d-.35)*.9)*(L.z<${f(drape)}?.32:0.);
      float spill=(1.-night)*(1.-.7*after);
      float toDoor=L.x<${f(partition[0])}?3.66:10.83;
      float t=(-34.36-L.z)/min(r.z,-.02);
      float hit=L.x+t*r.x;
      float open=1.-smoothstep(.1,1.75,abs(hit-toDoor)+.3*soft(L.xz*2.6));
      if(r.z<0.&&(L.x<${f(partition[0])}||L.z<${f(lobby)})&&L.z<${f(drape)})c+=vec3(.86,.93,1.)*gloss*1.9*spill*open;
      c+=vec3(.42,.43,.45)*gloss*.22*zone(L);
    }
  }
  else if(k<4.5){
    vec3 r=reflect(-view,n);
    float wrinkle=.62+.38*sin(U.y*260.);
    c=lit(base,n,L)*(L.y>4.5&&base.r>.6?wrinkle:1.)+vec3(.34,.35,.37)*pow(max(0.,r.y),2.)*zone(L)*base;
    c+=vec3(.5)*pow(max(0.,dot(r,normalize(vec3(.2,.9,-.3)))),24.)*zone(L)*.5;
  }
  else if(k<5.5){
    float weave=.93+.07*sin(L.y*760.)*sin((L.x+L.z)*760.);
    // 区画の境の幕は、見ている側の部屋の明るさだけを受ける。
    vec3 side=L;
    if(abs(L.z-${f(drape)})<.14)side.z=${f(drape)}+(eye.z>${f(drape)}?.14:-.14);
    c=lit(base*weave,n,side)*(.74+.42*facing);
    if(U.x>1.){
      // 暖簾の金の点。大小が不規則に散る。
      vec2 q=vec2(U.x-2.,U.y);
      for(int i=0;i<2;i++){
        float s=i==0?.135:.071;
        vec2 cell=floor(q/s);float r=hash1(cell+float(i)*31.);
        vec2 at=(cell+.2+.6*vec2(hash1(cell+4.1),hash1(cell+8.6)))*s;
        float rad=(i==0?.0082:.0045)*(.55+.75*r);
        if(r>.34)c=mix(c,vec3(.62,.49,.25)*(.45+.8*facing)*(.42+.58*min(1.,zone(L)+doorLight(L))),1.-smoothstep(rad*.75,rad*1.15,length(q-at)));
      }
    }
    if(eye.z>${f(drape)}&&L.y>1.5&&U.x>=0.&&U.x<=1.)c+=vec3(.33,.62,.95)*starDots(vec2(L.x<${f(inner.x0+.3)}||L.x>${f(inner.x1-.3)}?L.z:L.x+40.,L.y))*1.3;
  }
  else if(k<6.5){
    vec3 t=texture2D(sheet,U).rgb;
    // 紙と印刷面。額ごとの電灯は上からの照度の勾配で表す。
    c=t*base*(.86+.24*smoothstep(1.,2.1,L.y));
    c+=vec3(.05)*pow(1.-facing,3.);
  }
  else if(k<7.5){
    vec3 t=texture2D(sheet,U).rgb;
    c=t*base*(.8+.2*facing)+vec3(.012,.013,.016);
  }
  else if(k<8.5||(k>8.5&&k<9.5)){
    vec3 r=reflect(-view,n);
    float fres=.045+.72*pow(1.-facing,5.);
    if(k<8.5){
      vec3 key=normalize(vec3(-.45,.8,.25));
      float lamp=max(0.,dot(n,key));
      float show=L.z<${f(drape)}&&L.y>.9?1.:0.;
      c=lit(base,n,L)*(1.-.4*show)+base*show*(.26+.78*lamp)+vec3(1.,.98,.93)*show*(.34*pow(max(0.,dot(r,key)),60.)+.1*pow(max(0.,dot(r,key)),9.));
      c+=hallMirror(L,r)*fres*.4;
    }else{
      c=base*(.55+.5*max(0.,n.y))+hallMirror(L,r)*(fres*1.5+.1);
    }
  }
  else if(k<10.5){
    // 額の上の小さな電灯が壁に落とす山形の光。端では周囲の壁と一致する。
    // Uは灯具から測った横と下のm、Kは半幅、高さ、狙う点の深さ。
    vec3 d=vec3(U.x,U.y,.46);
    float far=dot(d,d),aim=dot(d,normalize(vec3(0.,K.b,.46)))/sqrt(far);
    float cone=smoothstep(.74,.985,aim)*.46/(far*sqrt(far));
    float edge=smoothstep(1.,.7,abs(U.x)/K.r)*smoothstep(0.,.16,min(U.y,K.g-U.y));
    c=lit(L.x<${f(partition[0]+.05)}?vec3(.235,.237,.25):vec3(.17,.172,.182),n,L)+vec3(.4,.392,.374)*min(1.35,cone)*edge;
  }
  else if(k<11.5){
    // 都市パネル。黒漆の地に金の線と粒、上からの灯りの反射。
    vec4 t=texture2D(town,U);
    vec3 r=reflect(-view,n);
    float grain=hash1(floor(U*vec2(2048.,1640.)));
    float m=t.r;
    vec3 gold=mix(vec3(.62,.33,.09),vec3(1.,.77,.3),t.g);
    c=vec3(.012,.013,.018)+gold*m*(.86+.6*grain)*(.78+.3*facing);
    c+=vec3(.04,.07,.12)*pow(1.-facing,2.)+hallMirror(L,r)*.05;
  }
  else if(k<12.5){
    // 研出し蒔絵と沈金の地球。光の強い所は面、弱い所は粒で表す。
    vec3 r=reflect(-view,n);
    float fres=.05+.7*pow(1.-facing,5.);
    float v=texture2D(nights,U).r,wide=textureLod(nights,U,3.).r;
    vec2 cell=U*vec2(2600.,1300.);
    cell.x*=max(.2,sin(3.14159*U.y));
    float grain=hash1(floor(cell));
    float reach=length(fwidth(cell));
    // 明るい都市圏は蒔絵の面、周りは密度を変えた沈金の粒。遠目には粒の平均の濃さに移る。
    float w=max(smoothstep(.002,.12,v),.66*smoothstep(.035,.17,wide)),keep=clamp(w*(.42+1.15*soft(cell*.23)),0.,1.);
    float dots=mix(step(1.-keep,grain),keep,smoothstep(.55,1.6,reach));
    float metal=clamp(dots+.75*smoothstep(.16,.36,v),0.,1.);
    vec3 up=normalize(vec3(0.,1.7,0.)+n*.2);
    float lamp=.34+.66*max(0.,dot(n,up));
    if(L.y<${f(globe.y-.03)})lamp*=.5;
    vec3 gold=mix(vec3(.6,.31,.07),vec3(1.,.7,.25),smoothstep(.08,.5,v+.5*wide)*.7+.3*grain);
    c=mix(vec3(.007,.0065,.0075),gold*lamp*(.7+.4*facing),metal);
    vec3 m=hallMirror(L,r);
    c+=m*(fres*1.35+.13+.16*metal)+vec3(.05,.056,.066)*fres;
  }
  else if(k<13.5){
    // 水平環。黒漆に朱の雲形、縁に近いほど黒い。
    vec3 r=reflect(-view,n);
    float fres=.05+.75*pow(1.-facing,5.);
    vec2 q=L.xz-vec2(${f(globe.x)},${f(globe.z)});
    float a=atan(q.y,q.x),s=length(q);
    vec2 w=vec2(a*3.1,s*15.);
    w+=1.5*vec2(cloudy(w*.9),cloudy(w*.9+5.2));
    float band=.5+.5*sin(9.*cloudy(vec2(w.x*.8,w.y*.62))+w.y*.45);
    float red=smoothstep(.42,.86,band)*smoothstep(.56,.585,s)*(1.-smoothstep(.735,.768,s));
    red*=smoothstep(.34,.66,cloudy(vec2(a*1.3+2.,s*4.)));
    c=mix(vec3(.011,.007,.008),vec3(.27,.02,.036),red)*(.75+.5*n.y);
    c+=hallMirror(L,r)*(fres*1.2+.09);
  }
  else if(k<14.5)c=base;
  else{
    // 子午環の金の目盛と数字。
    vec3 r=reflect(-view,n);
    float m=texture2D(rule,U).r;
    c=mix(vec3(.009,.008,.008),vec3(.8,.52,.19)*(.6+.4*facing)*(L.y<${f(globe.y-.04)}?.4:1.),m)+hallMirror(L,r)*(.14+.6*pow(1.-facing,5.));
  }
  gl_FragColor=vec4(haze(c,P),1.);
}`
const glassFragment=air+common+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(eyeLocal()-L),n=normalize(N);
  if(dot(n,view)<0.)n=-n;
  float facing=max(0.,dot(n,view)),f=.035+.8*pow(1.-facing,5.);
  vec3 r=reflect(-view,n);
  vec3 c=K.rgb*K.a;
  float a=.03+.05*K.a;
  if(K.a<.5){vec3 m=hallMirror(L,r);m/=1.+.32*max(m.r,m.b);c=m*(f*1.6+.05)+vec3(.012,.016,.018)*f*4.;a=.02+f*.3;}
  else{a=.3+.5*pow(1.-facing,2.);c=K.rgb*a*1.04+vec3(.9)*pow(max(0.,dot(r,normalize(vec3(-.45,.8,.25)))),40.)*.5;}
  gl_FragColor=vec4(c,a);
}`
export function materials(light,textures){
  const uniforms={...light.uniforms}
  for(const [k,v] of Object.entries(textures))uniforms[k]={value:v}
  const solid=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide})
  const glass=new T.ShaderMaterial({uniforms:{...light.uniforms},vertexShader,fragmentShader:glassFragment,side:T.DoubleSide,
    transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
  return {solid,glass}
}
