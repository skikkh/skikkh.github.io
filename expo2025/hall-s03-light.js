// 館内の仕上げ。床・壁の照度は頂点に焼き込み済み。映写、砂漠、鏡、艶だけをここで描く。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {origin,normal,table} from './hall-s03-plan.js'
// 客間と花の回廊の間の窓 [奥,手前,下,上]。091341 の右壁の二つ。
export const windows=[[-5,-4.02,1.36,2.86],[-6.32,-5.74,1.36,2.86]]
const num=v=>Number(v).toFixed(6)
const common=`
uniform float captureFloor;
const vec2 hallO=vec2(${origin.map(num)}),hallN=vec2(${normal.map(num)});
vec3 hallAt(vec3 p){vec2 q=p.xz-hallO;return vec3(dot(q,vec2(hallN.y,-hallN.x)),p.y,dot(q,hallN));}
vec3 hallDir(vec3 v){return vec3(dot(v.xz,vec2(hallN.y,-hallN.x)),v.y,dot(v.xz,hallN));}
float hashS(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noiseS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hashS(i),hashS(i+vec2(1.,0.)),f.x),mix(hashS(i+vec2(0.,1.)),hashS(i+vec2(1.,1.)),f.x),f.y);}
float fbmS(vec2 p){return .5*noiseS(p)+.25*noiseS(p*2.03+7.1)+.125*noiseS(p*4.1+3.7)+.0625*noiseS(p*8.3+1.9);}
`
export function surfaces(light,rects){
 const blank=()=>{const t=new T.DataTexture(new Uint8Array([120,112,104,255]),1,1);t.needsUpdate=true;return t}
 const own={art:{value:blank()},words:{value:blank()},showA:{value:blank()},showB:{value:blank()}}
 const uniforms=own
 const R=k=>'vec4('+rects[k].slice(0,4).map(num).join(',')+')'
 const finish=new T.ShaderMaterial({
  uniforms:{...light.uniforms,...own},vertexColors:true,side:T.DoubleSide,vertexShader:vert,
  fragmentShader:varying+air+common+`
  uniform sampler2D art,words,showA,showB;
  // 二つの場面を約24秒ごとに、4秒かけて入れ替える。
  float sceneS(){float t=mod(time,56.);return smoothstep(24.,28.,t)*(1.-smoothstep(52.,56.,t));}
  float ridge(float s,float seed){return .98+.40*sin(s*.55+seed)+.13*sin(s*1.31+seed*2.1)+.05*sin(s*3.3+seed);}
  // 羽状の葉十二枚と幹。203804 の細い幹のヤシと、IMG_8762 の根元から広がる株を高さで描き分ける。
  float palmS(vec2 q,float size,float tall){
   q/=size;
   float bend=.05*sin(q.y*1.9),trunk=step(abs(q.x-bend),.017+.012*(1.-q.y))*step(0.,q.y)*step(q.y,tall)*(.78+.22*step(.4,fract(q.y*31.)));
   vec2 d=q-vec2(.05*sin(tall*1.9),tall);
   float leaf=0.;
   if(abs(d.x)<.36&&abs(d.y)<.36){
    for(int i=0;i<12;i++){
     float w=(float(i)-5.5)/5.5,reach=.35*sin(w*1.5),t=d.x/reach;
     if(t>0.&&t<1.){
      float rise=.62*cos(w*1.35),drop=rise*.62+.08+.24*abs(w),y=rise*t-drop*t*t,slope=(rise-2.*drop*t)/reach;
      float far=(d.y-y)/sqrt(1.+slope*slope),wide=.052*sin(3.1416*min(1.,t*.86+.12));
      float comb=step(.30,fract(t*17.+abs(far)*26.));
      leaf=max(leaf,step(abs(far),wide)*max(comb,step(abs(far),.006))*(.62+.38*sat(.5+far*9.)));
     }
    }
   }
   return max(trunk*.8,leaf);
  }
  vec3 starsS(vec2 q,vec3 sky){
   float px=sqrt(fwidth(q.x)*fwidth(q.y));
   for(int k=0;k<2;k++){
    float f=k==0?9.:23.;vec2 g=q*f+float(k)*17.,i=floor(g),o=vec2(hashS(i+3.1),hashS(i+8.7))*.7+.15;
    float h=hashS(i),r=(k==0?.0085:.0045)*(.45+h),d=length(fract(g)-o)/f;
    float on=step(k==0?.84:.70,h),w=max(r,px*.62);
    sky+=on*(1.-smoothstep(w*.35,w,d))*vec3(.8,.9,1.12)*min(1.,r*r/(w*w)*1.6)*(.45+.75*h);
   }
   return sky;
  }
  vec3 nightS(vec2 q){
   float band=fbmS(vec2(q.x*.33+q.y*.24,q.y*.16)*3.),veil=smoothstep(.42,.72,band);
   vec3 sky=mix(vec3(.040,.035,.36),vec3(.11,.085,.80),smoothstep(.2,.65,fbmS(q*.42+4.)));
   sky+=vec3(.17,.03,.10)*smoothstep(.38,.62,fbmS(q*.31+11.));
   sky+=vec3(.08,.27,.52)*veil*smoothstep(.3,.75,fbmS(vec2(q.x*2.1,q.y*.7)));
   return starsS(q,sky);
  }
  vec3 dunesS(vec3 q,float s,float seed){
   float h=q.y-.12;
   vec3 c=nightS(vec2(s,h));
   for(int k=0;k<3;k++){
    float z=float(k),top=ridge(s*(1.+.14*z),seed+z*2.4)*(1.10-.27*z);
    float edge=fwidth(h)+.002;
    float m=1.-smoothstep(top-edge,top+edge,h);
    float slope=ridge((s+.12)*(1.+.14*z),seed+z*2.4)-ridge((s-.12)*(1.+.14*z),seed+z*2.4);
    float n=fbmS(vec2(s*1.6+z*9.,(h-top)*4.6)),rip=sin((h*34.+s*7.+n*9.))*(1.-smoothstep(.004,.03,fwidth(h)));
    // 稜線に沿う浸食の筋と、斜面の陰
    float strata=fbmS(vec2(s*.55+z*3.,(h-top*.8)*6.5+n*1.6)),cliff=smoothstep(.40,.62,fbmS(vec2(s*.38+z*5.+seed,h*.8)));
    vec3 sand=mix(vec3(.18,.125,.105),vec3(.76,.575,.39),smoothstep(-.10,.14,slope+(n-.5)*.24+(strata-.46)*(.16+.55*cliff)));
    sand*=(.60+.2*z)+.04*rip+.30*exp(-abs(h-top)*4.);
    c=mix(c,sand,m);
    if(k<2){
     float cell=2.9+z*1.3,i=floor(s/cell),x=(fract(s/cell)-.5)*cell+(hashS(vec2(i,seed+z))-.5)*1.4;
     float some=hashS(vec2(i+4.,seed+z)),low=step(.62,some),foot=top-mix(.40,.22,low),size=mix(1.55,1.9,low)+.5*some;
     if(hashS(vec2(i,seed+3.+z))>.30&&abs(x)<.8){
      float p=palmS(vec2(x,h-foot),size,mix(1.,.10,low));
      c=mix(c,(vec3(.10,.17,.17)+.22*p*vec3(.75,.95,.70))*(.8+.4*noiseS(vec2(x,h)*40.)),step(.02,p)*(.80+.15*z));
     }
    }
   }
   return c;
  }
  vec3 polish(vec3 c,vec3 n,vec3 q,vec3 view,float gloss){
   vec3 r=hallDir(reflect(-view,n)),l=normalize(vec3(${num(table[0])},3.1,${num(table[1])})-q);
   float f=pow(1.-sat(dot(n,view)),4.);
   float strip=smoothstep(.80,.97,r.y)*.34+pow(sat(dot(r,l)),90.)*.72+smoothstep(.93,.99,sat(dot(r,normalize(vec3(.35,.9,.2)))))*.35;
   return c+gloss*(vec3(1.,.93,.82)*strip+f*vec3(.21,.2,.2));
  }
  void main(){
   if(P.y<captureFloor)discard;
   vec3 view=normalize(cameraPosition-P),n=normalize(toolNormal);
   if(dot(n,view)<0.)n=-n;
   float kind=floor(U.x*.25+.001);
   vec2 at=vec2(U.x-kind*4.,U.y);
   vec3 q=hallAt(P),c=col;
   if(kind<.5){}
   else if(kind<1.5){vec4 m=texture2D(art,at);if(m.a<.5)discard;c*=m.rgb;}
   else if(kind<2.5)c=polish(c,n,q,view,.62);
   else if(kind<3.5){}
   else if(kind<5.5){
    bool one=kind<4.5;
    float k=sceneS();
    vec3 a=one?texture2D(showA,at).rgb:texture2D(showB,at).rgb,b=one?texture2D(showA,at+vec2(0.,.5)).rgb:texture2D(showB,at+vec2(0.,.5)).rgb;
    c=mix(a,b,k);
    // 塗装面に残る投影機の黒浮きと、継ぎ目付近のわずかな濃淡
    c=c*(.95+.05*noiseS(q.xz*1.3+q.y))+vec3(.012,.012,.018);
   }
   else if(kind<6.5){
    vec3 m=hallDir(n);
    if(U.y>.5&&at.x<.0001){
     vec2 g=q.xz*21.;vec2 i=floor(g),f=fract(g)-.5;float stone=1.-smoothstep(.31,.5,length(f+.16*(vec2(hashS(i),hashS(i+5.))-.5)));
     float fine=1.-smoothstep(.15,.9,fwidth(g.x)+fwidth(g.y)),wave=fbmS(q.xz*vec2(.9,.62)+vec2(0.,.02*time));
     c=mix(vec3(.17,.155,.21),vec3(.70,.51,.34),smoothstep(.33,.62,wave));
     c*=mix(.86,.66+.42*stone*(.7+.5*hashS(i+2.)),fine);
     vec2 z=q.xz-vec2(23.+.4*sin(floor(q.z*.5)*2.3),0.);z.y=mod(z.y,2.)-1.;
     c*=1.-.55*(1.-smoothstep(.12,.3,length(z*vec2(1.,1.6))+.08*noiseS(q.xz*6.)));
     c*=.8+.35*smoothstep(-21.,-25.,q.z);
    }else if(at.x>.0001){
     c=texture2D(art,at).rgb;
     float sky=smoothstep(.12,.3,c.b-c.r);
     c=mix(c,starsS(vec2(q.x,q.y),c),sky*step(c.r,.5));
    }else if(abs(m.x)>.5)c=dunesS(q,-q.z,m.x>0.?1.3:4.1);
    else c=dunesS(q,q.x+30.,2.2);
   }
   else if(kind<7.5){
    float fine=1.-smoothstep(.002,.02,fwidth(q.x)+fwidth(q.z));
    c*=.95+.1*fbmS(q.xz*2.6)+fine*.075*(hashS(floor(q.xz*310.))-.5);
    float j=abs(mod(q.z+.62,2.13)-1.065);c*=1.-.2*(1.-smoothstep(.002,.002+fwidth(q.z),j))*min(1.,.004/max(.0005,fwidth(q.z)));
    c=polish(c,n,q,view,.12);
   }
   else if(kind<8.5||(kind>12.5&&kind<14.5)){
    float show=kind<8.5?1.:kind<13.5?1.-sceneS():sceneS();
    if(show<.03)discard;
    float d=texture2D(words,at).r,w=max(.004,fwidth(d)*.75),m=smoothstep(.5-w,.5+w,d);
    if(m<.42)discard;
    c*=(kind<8.5?1.:show*(.72+.28*m));
   }
   else if(kind<9.5){
    // 石片：樹皮と葉は細長い片、地は小さな角片。幅5〜9mm、目地1mm。
    vec3 base=texture2D(art,at).rgb;
    float turn=6.283*noiseS(vec2(q.z,q.y)*2.3);
    vec2 g=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*vec2(q.z,q.y)*vec2(48.,128.);
    g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=abs(fract(g)-.5);
    float px=fwidth(g.y),near=1.-smoothstep(.25,.95,px);
    float chip=hashS(i),joint=max(smoothstep(.40,.48,f.x),smoothstep(.36,.47,f.y));
    c*=base*(1.+near*(.46*(chip-.5)-.42*joint));
    vec3 r=normalize(n+near*.22*(vec3(chip,hashS(i+4.),hashS(i+9.))-.5));
    c+=base*pow(sat(dot(reflect(-view,r),normalize(vec3(-.1,.93,-.2)))),18.)*.5;
   }
   else if(kind<10.5){
    float mapped=step(.0001,at.x);
    if(mapped>.5){vec4 m=texture2D(art,at);if(m.a<.4)discard;c*=m.rgb;}
    vec2 g=abs(n.y)>.6?q.xz:vec2(abs(hallDir(n).x)>.6?q.z:q.x,q.y);
    float fine=1.-smoothstep(.0015,.011,fwidth(g.x)+fwidth(g.y));
    float weave=sin(g.x*1500.)*sin(g.y*1300.);
    c*=1.+fine*(.055*weave+.13*(hashS(floor(g*420.))-.5));
    if(mapped<.5&&U.y>.4)c*=.62+.78*noiseS(g*92.)*(.6+.6*hashS(floor(g*150.)));
   }
   else if(kind<11.5){
    // 透ける黄褐の硝子筒。colの赤に筒の下端からの高さを入れてある。
    float f=sat(dot(n,view)),core=smoothstep(.80,.97,f)*smoothstep(.12,.34,col.r)*(1.-smoothstep(.62,.86,col.r));
    c=mix(vec3(.24,.205,.085),vec3(.60,.50,.22),smoothstep(.15,.9,f)*(.45+.55*smoothstep(.0,.5,col.r)*(1.-.5*col.r)));
    c+=vec3(1.05,.86,.50)*core+vec3(.20,.16,.07)*step(f,.22);
   }
   else if(kind<12.5){
    float w=q.z/.2,px=fwidth(w),rib=mix(.5+.5*smoothstep(.12,.32,abs(fract(w)-.5)),.86,smoothstep(.3,1.1,px));
    c*=rib*(.86+.22*noiseS(q.xz*.8));
   }
   else{c*=texture2D(art,at).rgb;c=polish(c,n,q,view,.42);}
   gl_FragColor=vec4(haze(c,P),1.);
  }`
 })
 const mirror=new T.ShaderMaterial({
  uniforms:{...light.uniforms,...own},vertexColors:true,side:T.DoubleSide,vertexShader:vert,
  fragmentShader:varying+air+common+`
  uniform sampler2D art;
  vec3 tunnel(vec3 p,vec3 v){
   float W=2.42,speed=max(abs(v.x),.0006),A=0.;
   vec3 sum=vec3(0.),rest=vec3(.05,.06,.052);
   for(int i=0;i<16;i++){
    float j=mod(float(i),6.),x=floor(float(i)/6.)*W+(j<2.5?.12+j*.17:W-.12-(5.-j)*.17),t=x/speed;
    vec3 h=p+v*vec3(0.,t,t);
    float fade=pow(.84,x/W);
    if(h.z>-3.36){rest=mix(vec3(.80,.84,.87),vec3(.24,.19,.25),max(night,after))*fade;break;}
    if(h.z<-9.8){rest=vec3(.36,.27,.18)*fade;break;}
    if(h.y<.14){rest=vec3(.34,.35,.37)*fade;break;}
    if(h.y>4.0){rest=vec3(.03);break;}
    float s=h.z/.105+float(i)*3.71,id=floor(s),k=hashS(vec2(id,float(i)));
    float low=.24+.55*k*k,px=.0011*t+.0005;
    if(h.y>low){
     float cell=h.y/.034+k*9.,e=hashS(vec2(floor(cell),id)),off=(fract(s)-.5)*.105+.013*sin(h.y*5.+k*6.3)+.012*(e-.5);
     float wide=.021+.016*e*sin(3.1416*fract(cell)),m=(1.-smoothstep(wide-px,wide+px,abs(off)))*min(1.,.62+.38*step(.002,abs(off)));
     vec3 bloom=mix(vec3(.50,.55,.41),vec3(.93,.94,.88),e)*(.56+.34*exp(-abs(h.y-3.1)*.6))*fade;
     sum+=(1.-A)*m*bloom;A+=(1.-A)*m;
    }
    if(A>.97)break;
   }
   return sum+(1.-A)*rest;
  }
  vec3 room(vec3 p,vec3 r){
   float t=40.;vec3 c=vec3(.05);int face=0;
   if(r.x>.0001){float k=(21.8-p.x)/r.x;if(k<t){t=k;face=1;}}
   if(r.x<-.0001){float k=(12.26-p.x)/r.x;if(k<t){t=k;face=2;}}
   if(r.z>.0001){float k=(-9.8-p.z)/r.z;if(k<t){t=k;face=3;}}
   if(r.y<-.0001){float k=(.12-p.y)/r.y;if(k<t){t=k;face=4;}}
   if(r.y>.0001){float k=(6.3-p.y)/r.y;if(k<t){t=k;face=5;}}
   vec3 h=p+r*t;
   if(face==1){
    vec4 m=${R('mosaic')};
    float s=(h.z+16.8)/6.,y=(h.y-.12)/5.;
    c=s<1.&&y<1.?textureLod(art,vec2(mix(m.x,m.z,s),mix(m.w,m.y,y)),1.).rgb*(.52+.75*exp(-abs(h.y-3.1)*.55)):h.y<4.6?vec3(.5,.46,.4):vec3(.05);
   }else if(face==2){
    c=h.y<4.32?vec3(.60,.55,.49)*(.7+.5*exp(-abs(h.y-3.)*.9)):vec3(.05);
    if(h.z>-12.95&&h.y<4.1&&h.y>.95){c=vec3(.95,.88,.74)*(.72+.3*fract((h.y-.98)/.53));c*=step(.075,abs(mod(h.z+9.92,1.01)))*.5+.5;c=mix(c,vec3(.5,.36,.25),step(.45,noiseS(vec2(h.z*9.,h.y*7.)))*step(fract((h.y-.98)/.53),.6)*.7);}
    vec4 m=${R('carpet1')},w=${R('carpet2')};
    vec2 s=vec2((-13.02-h.z)/1.5,(h.y-.77)/1.78),v=vec2((-14.76-h.z)/1.44,(h.y-.82)/1.62);
    if(min(s.x,s.y)>0.&&max(s.x,s.y)<1.)c=textureLod(art,vec2(mix(m.x,m.z,s.x),mix(m.w,m.y,s.y)),1.).rgb;
    if(min(v.x,v.y)>0.&&max(v.x,v.y)<1.)c=textureLod(art,vec2(mix(w.x,w.z,v.x),mix(w.w,w.y,v.y)),1.).rgb;
   }else if(face==3){
    c=h.y<4.62?vec3(.56,.52,.46):vec3(.05);
    if(h.x>15.74&&h.x<18.16&&h.y<4.02){float s=hashS(vec2(floor(h.x/.045),floor(h.y/.05)));c=mix(vec3(.16,.27,.27),vec3(.62,.82,.80),s);if(abs(h.x-16.95)<.55&&h.y<2.4)c=mix(vec3(.80,.86,.9),vec3(.2,.18,.27),max(night,after));}
   }else if(face==4){
    c=vec3(.40,.385,.37);
    if(length(h.xz-vec2(${table.slice(0,2).map(num).join(',')}))<1.9)c=vec3(.20,.17,.15);
   }else{
    c=vec3(.075,.072,.078);
    vec2 g=vec2(mod(h.x,2.7)-1.3,mod(h.z,1.75)-.8);if(abs(g.x)<.16&&abs(g.y)<.62)c=vec3(.52,.47,.40);
   }
   // 円卓の天板と座布団
   if(r.y<0.){float k=(.5-p.y)/r.y;vec2 d=(p+r*k).xz-vec2(${table.slice(0,2).map(num).join(',')});if(k>0.&&k<t&&length(d)<${num(table[2])}){c=vec3(.45,.29,.17)*(.85+.3*noiseS(d*vec2(4.,40.)));t=k;}}
   vec3 glow=vec3(0.);
   for(int i=0;i<18;i++){
    float a=(float(i)+.5)*.349066,up=mod(float(i),2.);
    vec3 l=vec3(${num(table[0])}+(1.04+.18*up)*sin(a),2.78+.26*up,${num(table[1])}+(1.04+.18*up)*cos(a))-p;
    float k=dot(l,r),d=dot(l,l)-k*k;
    if(k>0.&&k<t)glow+=vec3(1.25,.92,.45)*(exp(-d*420.)+.10*exp(-d*26.));
   }
   return c*vec3(.60,.505,.40)+glow*.62;
  }
  void main(){
   if(P.y<captureFloor)discard;
   vec3 p=hallAt(P),v=hallDir(normalize(P-cameraPosition)),c;
   if(U.y<.5){
    c=tunnel(p,v)*vec3(.93,.96,.95);
    float j=abs(mod(p.z+3.36,1.07)-.535);j=.535-j;
    c*=1.-.8*(1.-smoothstep(.003,.003+fwidth(p.z),j));
   }else c=room(p,vec3(v.xy,-v.z));
   gl_FragColor=vec4(haze(c,P),1.);
  }`
 })
 return {finish,mirror,uniforms,windows,blanks:Object.values(own).map(u=>u.value)}
}
export function petals(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:vert,
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 view=normalize(cameraPosition-P);
   float f=abs(dot(normalize(toolNormal),view));
   vec3 c=col*(.70+.24*f+.12*pow(1.-f,3.));
   gl_FragColor=vec4(haze(c,P),1.);
  }`})
}
