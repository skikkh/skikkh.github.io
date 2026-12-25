// C05の材と光。館内の灯は位置の分かる器具と映像面から解析的に求め、昼だけ二つの戸口から外光を入れる。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {S,screenSize} from './hall-c05-print.js'
import {rounds,squares,yurt} from './hall-c05-route.js'
const f=v=>Number(v).toFixed(4)
const rect=([x,y,w,h])=>`vec4(${[x/screenSize[0],y/screenSize[1],w/screenSize[0],h/screenSize[1]].map(f).join()})`
const lights=`
  float sq(float x){return x*x;}
  // 斜めに向けた投光器。位置L、照らす点T、色と強さC、円錐の外と内。
  vec3 spot(vec3 p,vec3 n,vec3 L,vec3 T,vec3 C,float a,float b){
    vec3 r=L-p;float d=length(r);r/=d;
    return C*max(dot(n,r),0.)*smoothstep(a,b,dot(-r,normalize(T-L)))*9./(4.+d*d);
  }
  // 面で光る画面。中心と向き、半径相当。
  vec3 panelLight(vec3 p,vec3 n,vec3 L,vec3 m,vec3 C,float s){
    vec3 r=L-p;float d2=dot(r,r);r/=sqrt(d2);
    return C*max(dot(n,r)*.8+.2,0.)*max(dot(-r,m),0.)*s/(s+d2);
  }
  vec3 dayDoor(vec3 p,vec3 n,vec3 c){
    vec3 r=c-p;float d2=dot(r,r);r/=sqrt(d2);
    return vec3(1.)*max(dot(n,r)*.86+.14,0.)*max(-r.z,0.)*7.2/(7.2+3.1416*d2);
  }
  float stripe(float x,float gap,float w){float a=abs(fract(x/gap+.5)-.5)*gap;return exp(-a*a/(w*w));}
  vec3 roomLight(vec3 q,vec3 n,float day){
    float inside=smoothstep(3.6,3.68,q.x)*step(3.35,q.z);
    vec3 warm=vec3(1.,.86,.68),L=vec3(0.);
    // 通路。線状灯と投光器の光は、区画の口から少しだけ奥へ回る。
    float reach=mix(1.,.36*exp(-(q.x-3.65)*.75),inside);
    vec2 d=vec2(1.75-q.x,5.05-q.y);float dl=length(d);d/=max(dl,.01);
    float wait=1.-step(3.35,q.z);
    vec2 w=vec2(1.55-q.z,5.05-q.y);float wl=length(w);w/=max(wl,.01);
    float line=max(dot(n.xy,d),0.)*2.2/(1.+dl*.62);
    float side=max(dot(n.zy,w),0.)*2.0/(1.+wl*.62);
    float upper=smoothstep(4.7,5.2,q.y);
    L+=warm*reach*(.34+.1*n.y+mix(line,mix(side,line,smoothstep(4.2,2.6,q.x)),wait)*(1.-.75*upper)+.1*upper);
    if(q.x<3.9&&q.z>3.2){
      float hot=stripe(q.z-4.3,2.05,.42);
      L+=vec3(1.,.82,.57)*hot*(n.y>.6&&q.y<1.2?1.25*exp(-sq((q.x-2.25)/.62)):n.x<-.4?0.:.95*exp(-sq((q.y-1.6)/1.25))*smoothstep(1.4,.8,q.x));
    }
    if(q.z<3.35)L+=vec3(1.,.84,.6)*stripe(q.x-.4,2.3,.4)*max(n.y,0.)*.5*exp(-sq((q.z-2.3)/.6));
    // 戸口の昼光。中の壁で遮られる側へは入れない。
    if(day>.02){
      vec3 sky=vec3(.94,1.02,1.12)*3.3*day;
      float open=1.-smoothstep(3.55,4.3,q.x)*step(3.3,q.z);
      L+=sky*dayDoor(q,n,vec3(2.95,1.65,0.))*open;
      if(q.z<3.3)L+=sky*dayDoor(q,n,vec3(12.7,1.65,0.));
    }
    if(inside<.01)return L;
    if(q.z<10.&&q.y>4.5)L*=.14;
    vec3 R=vec3(0.);
    if(q.z<10.){
      // カザフスタン。黒い室内へ、文字壁・自立壁・天幕だけを浮かせる。
      R+=vec3(.155,.163,.185)*(1.+.25*n.y);
      R+=spot(q,n,vec3(4.5,4.4,7.),vec3(5.7,2.9,6.75),vec3(1.,.92,.8)*1.5,.62,.93);
      R+=spot(q,n,vec3(5.3,4.4,4.75),vec3(5.5,3.05,3.48),vec3(1.,.93,.82)*1.05,.52,.94);
      R+=spot(q,n,vec3(8.7,4.4,4.3),vec3(8.6,3.9,3.48),vec3(1.,.93,.82)*.5,.45,.9);
      R+=spot(q,n,vec3(6.2,4.4,8.7),vec3(6.3,3.1,9.87),vec3(1.,.93,.82)*1.05,.5,.94);
      R+=spot(q,n,vec3(4.6,4.4,5.9),vec3(4.2,.8,6.7),vec3(1.,.9,.76)*.85,.72,.96);
      R+=spot(q,n,vec3(7.0,4.4,6.6),vec3(8.5,2.7,6.5),vec3(1.,.95,.86)*1.2,.5,.93);
      R+=spot(q,n,vec3(7.3,4.4,7.1),vec3(6.4,1.,6.8),vec3(1.,.94,.84)*.95,.8,.96);
      R+=panelLight(q,n,vec3(8.15,2.02,3.6),vec3(0.,0.,1.),vec3(.62,.78,.75),1.1);
      R+=panelLight(q,n,vec3(6.6,1.72,9.78),vec3(0.,0.,-1.),vec3(.32,.55,.68),1.8);
      vec2 g=q.xz-vec2(${f(yurt.u)},${f(yurt.v)});float rad=length(g);
      if(rad<2.96&&q.y<4.15&&dot(n.xz,g)<.02*rad+.001||rad<2.8&&q.y<4.15){
        R=vec3(.52,.465,.365)*(1.+.2*n.y);
        vec3 r=vec3(${f(yurt.u)},4.02,${f(yurt.v)})-q;float l=length(r);
        R+=vec3(1.,.95,.86)*max(dot(n,r/l)*.7+.3,0.)*3.4/(3.+l*l);
        R+=panelLight(q,n,vec3(13.85,1.3,7.15),normalize(vec3(-.98,0.,-.18)),vec3(1.05,.7,.3),3.);
      }else if(q.x<8.3)R+=panelLight(q,n,vec3(8.7,1.2,7.2),vec3(-1.,0.,0.),vec3(.75,.55,.28),1.4)*step(.001,q.y);
      if(q.y>4.52)R*=.16;
    }else if(q.z<17.3){
      // アルメニア。壁の投光、低い連続灯、筒の中の灯。
      R+=vec3(.6,.597,.587)*(1.+.24*n.y);
      float wall=min(q.z-10.1,17.2-q.z);
      if(wall>.5&&q.y>2.3&&q.y<4.6)R+=vec3(.42,.4,.37)*(1.-abs(n.y))*(.75+.25*n.x);
      float cone=exp(-sq((q.y-2.95)/1.35));
      R+=vec3(1.,.96,.9)*step(wall,.12)*abs(n.z)*cone*(.22+1.05*stripe(q.x-(q.z<13.?5.2:4.7),2.6,.5+.2*(4.4-q.y)*.5));
      R+=vec3(.9,.95,1.)*exp(-abs(q.y-.36)*4.6)*exp(-wall*2.1)*.55;
      for(int i=0;i<8;i++){
        vec2 c=i<4?vec2(${f(rounds[0][0])}+float(i)*2.1,${f(rounds[0][1])}):vec2(${f(squares[3][0])}+float(i-4)*2.1,${f(squares[0][1])});
        vec3 r=vec3(c.x,3.38,c.y)-q;
        float h=length(r.xz);if(h>1.9||q.y>3.42)continue;
        float l=length(r),edge=h/max(3.38-q.y,.05);
        float beam=q.y>2.33?step(h,.6):1.-smoothstep(.5,.57,edge);
        if(q.y<.8)beam*=smoothstep(.215,.29,edge);
        R+=vec3(1.,.95,.85)*max(dot(n,r/l)*.85+.12,0.)*beam*(q.y>2.33?.55:.95)*5./(3.+l*l);
      }
      if(q.y>4.62)R*=.55;
    }else{
      // ブルネイ。拱の外側は暖色の投光、室内は三方の画面の返り。
      R+=vec3(.41,.385,.35)*(1.+.2*n.y);
      vec3 amber=vec3(1.,.8,.55);
      if(q.x<5.4&&q.y<5.){
        for(int i=0;i<3;i++){
          float z=17.9+float(i)*3.1;
          R+=spot(q,n,vec3(1.5,4.7,z),vec3(4.4,2.3,z+.25),amber*1.15,.42,.9);
        }
        R+=spot(q,n,vec3(5.6,4.4,18.6),vec3(4.4,1.6,19.4),amber*.55,.4,.9)+spot(q,n,vec3(5.6,4.4,23.6),vec3(4.4,1.6,22.9),amber*.55,.4,.9);
      }
      R+=panelLight(q,n,vec3(12.3,2.,21.1),vec3(-1.,0.,0.),vec3(.72,.95,1.1),7.);
      R+=panelLight(q,n,vec3(8.9,2.,17.5),vec3(0.,0.,1.),vec3(.62,.78,.5),7.);
      R+=panelLight(q,n,vec3(8.9,2.,24.8),vec3(0.,0.,-1.),vec3(1.,.78,.58),7.);
      R+=spot(q,n,vec3(7.4,4.25,18.7),vec3(6.1,2.6,17.5),amber*.5,.4,.9)+spot(q,n,vec3(7.4,4.25,23.5),vec3(6.1,2.6,24.8),amber*.5,.4,.9);
      if(q.y>4.62)R*=.4;
    }
    return L+R*inside;
  }
  // 国名の木壁は通路の奥にあるため、区画の光とは別に照らす。
  vec3 welcome(vec3 q,vec3 n){
    if(q.z<21.||q.x>3.75)return vec3(0.);
    return spot(q,n,vec3(2.4,4.95,22.7),vec3(2.27,2.6,24.8),vec3(1.,.84,.6)*1.5,.5,.93)+spot(q,n,vec3(2.3,4.95,23.2),vec3(2.5,.8,23.6),vec3(1.,.88,.7)*.42,.8,.97);
  }`
export function finishC05(light,ink,film,clear=false){
 return new T.ShaderMaterial({
  side:T.DoubleSide,transparent:clear,depthWrite:!clear,
  uniforms:{...light.uniforms,c05Ink:{value:ink},c05Film:{value:film}},
  vertexShader:`
   attribute vec4 finish;
   varying vec3 P,Q,E,J;
   varying vec4 tone;
   varying vec2 page;
   void main(){
     P=(modelMatrix*vec4(position,1.)).xyz;
     Q=position;page=uv;tone=finish;J=normal;
     // 鏡映を含む直交行列なので、転置で目の位置を館内座標へ戻せる。
     E=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:air+`
   uniform float captureFloor;
   uniform sampler2D grain,wood,c05Ink,c05Film;
   varying vec3 P,Q,E,J;
   varying vec4 tone;
   varying vec2 page;
   ${lights}
   float seam(float x,float gap,float w){
     x/=gap;w/=gap;float d=max(fwidth(x),1e-4);
     return (1.-smoothstep(w-d*.5,w+d*.5,abs(fract(x+.5)-.5)))*min(1.,2.*w/d);
   }
   // 磨いた黒い床と受付台に映る画面。鏡像の行き先を壁の画面と比べる。
   vec3 mirrored(vec3 q,vec3 r){
     vec3 c=vec3(0.);
     if(r.z>.02){
       vec3 h=q+r*(9.79-q.z)/r.z;
       for(int i=0;i<3;i++){
         float u=i==0?4.95:i==1?6.75:8.25,b=i==0?.52:.43;
         vec2 e=vec2((h.x-u)/b,(h.y-1.72)/(b*1.75));
         float m=(1.-smoothstep(.9,1.12,abs(e.x)))*(1.-smoothstep(.93,1.06,abs(e.y)));
         vec4 s=i==0?${rect(S.find)}:i==1?${rect(S.menu)}:${rect(S.film)};
         if(m>0.)c+=m*textureLod(c05Film,s.xy+s.zw*vec2(.5+.5*clamp(e.x,-1.,1.),.5-.5*clamp(e.y,-1.,1.)),3.5).rgb;
       }
     }
     if(r.z<-.02){
       vec3 h=q+r*(3.57-q.z)/r.z;
       vec2 e=vec2((h.x-8.15)/1.31,(h.y-2.02)/.71);
       c+=vec3(.66,.72,.62)*(1.-smoothstep(.55,1.,length(e)));
     }
     if(r.x>.02){
       vec3 h=q+r*(8.6-q.x)/r.x;
       float m=smoothstep(5.0,5.5,h.z)*(1.-smoothstep(7.9,8.4,h.z))*smoothstep(.0,.3,h.y)*(1.-smoothstep(2.2,2.5,h.y));
       c+=vec3(.62,.44,.2)*m*step(q.x,8.6);
     }
     return c;
   }
   void main(){
     if(P.y<captureFloor)discard;
     float k=floor(tone.w+.5),e=max(night,smoothstep(.12,.89,after));
     vec3 base=tone.rgb/255.,V=normalize(E-Q),N=normalize(J);
     if(dot(N,V)<0.)N=-N;
     float facing=sat(dot(N,V)),edge=pow(1.-facing,4.);
     float day=(1.-e)*(1.-.45*dusk);
     ${clear?`
     if(k==15.){
       // 網目のLED。表の点は明るく、裏は桟と背後が透ける。
       vec3 t=texture2D(c05Film,page).rgb;
       float lum=dot(t,vec3(.333)),front=step(E.z,Q.z);
       float mesh=.74+.26*(1.-seam(Q.x,.031,.006))*(1.-.5*seam(Q.y,.031,.005));
       vec3 c=vec3(.082,.088,.1)+vec3(.05,.055,.065)*edge+front*vec3(.95,.97,1.)*smoothstep(.12,.9,lum)*.93*mesh;
       // 低い灯と天井の灯が網の面へ細く映る。
       vec3 r=reflect(-V,N),h=Q+r*(Q.z-10.12)/max(.02,abs(r.z));
       c+=front*vec3(.75,.8,.86)*.5*exp(-sq((h.y-.36)/.03))*step(5.,h.x);
       gl_FragColor=vec4(haze(c,P),mix(.62,.84,front)+.12*edge);
       return;
     }
     // 透明覆い。正面は抜け、浅い角度と縁だけに光が残る。
     vec3 L=roomLight(Q,N,day);
     vec3 r=reflect(-V,N);
     float flare=smoothstep(.93,.995,r.y)*.35+smoothstep(.55,.9,sin(r.x*9.+r.z*7.))*.05;
     gl_FragColor=vec4(haze(base*(.35+.5*L),P),.055+.42*edge+flare);
     `:`
     if(k==14.){gl_FragColor=vec4(haze(base*1.42,P),1.);return;}
     if(k==7.){
       vec4 t=texture2D(c05Film,page);
       if(t.a<.42)discard;
       gl_FragColor=vec4(haze(t.rgb/t.a*base*1.08*(.86+.14*facing),P),1.);return;
     }
     vec4 print=vec4(1.);
     if(k==6.||k==12.&&page.x+page.y>0.||k==9.&&page.x>=0.){
       print=texture2D(c05Ink,page);
       if(print.a<.42)discard;
       print.rgb/=print.a;
     }
     vec3 L=roomLight(Q,N,day)+welcome(Q,N);
     // 戸口の外へ出る葉と敷居だけは、館内の灯ではなく空の明るさに合わせる。
     if(Q.z<.06)L=mix(L,vec3(.76,.8,.86)*(1.-.86*night)*(1.-.4*after)+vec3(.1,.085,.06)*e,smoothstep(.06,-.12,Q.z));
     vec2 face=abs(N.y)>.7?Q.xz:abs(N.x)>abs(N.z)?Q.zy:Q.xy;
     vec3 grit=texture2D(grain,face*.83).rgb;
     float mottled=texture2D(grain,face*.117).g;
     vec3 colour=base*L;
     if(k==0.)colour*=.965+.07*grit.r;
     else if(k==1.){
       float j=seam(face.x,1.,.0035)+seam(face.y-2.35,40.,.0035);
       colour*=(.95+.1*grit.g)*(1.-.5*min(j,1.));
       colour+=L*edge*.05;
     }else if(k==2.){
       float j=seam(Q.z-1.9,4.,.0025)+seam(Q.x-1.9,4.,.0025);
       colour*=(.79+.32*mottled+.13*(grit.r-.5))*(1.-.42*min(j,1.));
       colour+=L*edge*.1;
     }else if(k==4.)colour=base*(.2*L+.62+.38*abs(N.y));
     else if(k==5.){
       vec3 g=texture2D(wood,vec2(Q.y*.23,(Q.x+Q.z)*.73)).rgb;
       g=mix(vec3(dot(g,vec3(.36,.42,.22))),g,.35);
       colour*=.6+.78*g;
     }else if(k==6.)colour=print.rgb*base*(L+.05);
     else if(k==8.)colour=base*(L+.12)*(.78+.32*facing)*(.95+.1*grit.r);
     else if(k==9.){
       if(page.x>=0.)colour=print.rgb*(Q.x<3.6?L*1.25+.3:L*1.1+.08)*(.95+.05*grit.g);
       else colour*=.93+.12*grit.g;
     }else if(k==10.){
       vec3 r=reflect(-V,N);
       float joint=N.y>.9?seam(Q.x-.4,1.21,.0022)+seam(Q.z-.3,1.21,.0022):0.;
       colour*=(.9+.2*mottled)*(1.-.35*min(joint,1.));
       if(Q.x>3.6&&Q.z>3.4&&Q.z<10.)colour+=mirrored(Q,r)*(.05+.62*edge+.12*(1.-facing));
       colour+=L*edge*.16+vec3(1.,.9,.74)*pow(sat(r.y),28.)*.16*step(N.y,.8);
     }else if(k==11.){
       float w=fract(Q.z/.26),rib=smoothstep(.0,.13,w)*(1.-smoothstep(.5,.63,w));
       float soft=clamp(1.-fwidth(Q.z/.26)*1.4,0.,1.);
       colour*=mix(.72,.46+.56*rib,soft)*(.92+.16*grit.r);
     }else if(k==12.){
       vec3 r=reflect(-V,N);
       colour=base*print.rgb*(.16+L*(.66+.5*pow(sat(r.y*.5+.5),3.)))+vec3(1.,.83,.5)*edge*.18*L;
     }else if(k==13.)colour=colour*(.93+.12*grit.g)+L*edge*.09;
     else if(k==16.)colour*=.94+.09*grit.g;
     else if(k==17.)colour=colour*(.93+.13*grit.g)+L*edge*.03;
     if(any(isnan(colour)))colour=vec3(0.);
     gl_FragColor=vec4(haze(max(colour,vec3(0.)),P),1.);
     `}
   }`
 })
}
