import * as T from './lib/three.module.min.js'
import {builder} from './hall-x04-parts.js'
import {PLACE,NOISE,FILM,BLACK,VERTEX} from './hall-x04-room.js'

// 回廊・階段・扉の光。壁のLED面と展示室のガラスを、多角形の面光源として足し合わせる。
const LIGHT=`
uniform sampler2D floorMap,ceilMap,sideMap;
uniform vec4 power;
uniform float porch,night,after,dusk;
vec3 edge(vec3 a,vec3 b){
  vec3 k=cross(a,b);
  float l=length(k);
  return l<.00001?vec3(0.):k/l*acos(clamp(dot(a,b),-1.,1.));
}
// 四角い光源からの照度の向きと強さ。半球をすべて覆うと長さが1になる。
vec3 beam(vec3 p,vec3 a,vec3 b,vec3 c,vec3 d){
  vec3 A=normalize(a-p),B=normalize(b-p),C=normalize(c-p),D=normalize(d-p);
  vec3 f=edge(A,B)+edge(B,C)+edge(C,D)+edge(D,A);
  return f*(dot(f,A+B+C+D)<0.?-1.:1.)/6.2832;
}
vec3 band(float s){
  s=clamp(s,.02,.98);
  return (textureLod(sideMap,vec2(s,.5),6.).rgb*.5+(textureLod(sideMap,vec2(max(.02,s-.07),.5),7.).rgb+textureLod(sideMap,vec2(min(.98,s+.07),.5),7.).rgb)*.25)*power.w;
}
vec3 chamber(){
  return .5*(textureLod(ceilMap,vec2(.5),9.).rgb*power.y+textureLod(floorMap,vec2(.5),9.).rgb*power.x*.6);
}
// 吹抜けの回廊。ステージの縁より低い場所からは、LED面の下側が見えない。
vec3 aisle(vec3 p,vec3 n){
  vec3 sum=vec3(0.),room=chamber()*.8;
  if(p.x>-14.5){
    float low=2.21,far=-3.1;
    if(p.x>-13.14&&p.y<1.96)low=clamp(p.y+(1.96-p.y)*(p.x+14.5)/(p.x+13.12),2.21,4.46);
    if(p.x>-10.73)far=clamp(p.z+(-11.8-p.z)*(p.x+14.5)/(p.x+10.72),-15.5,-3.1);
    if(low<4.45&&far>-15.4){
      vec3 f=beam(p,vec3(-14.5,low,-15.6),vec3(-14.5,low,far),vec3(-14.5,4.46,far),vec3(-14.5,4.46,-15.6));
      sum+=max(0.,dot(f,n))*band((-3.1-clamp(p.z,-15.6,far))/25.1);
    }
  }
  if(p.z>-15.58){
    float low=2.21,far=-2.03;
    if(p.z>-14.22&&p.y<1.96)low=clamp(p.y+(1.96-p.y)*(p.z+15.58)/(p.z+14.20),2.21,4.46);
    if(p.z>-11.8)far=clamp(p.x+(-10.73-p.x)*(p.z+15.58)/(p.z+11.79),-14.4,-2.03);
    if(low<4.45&&far>-14.3){
      vec3 f=beam(p,vec3(-14.5,low,-15.58),vec3(far,low,-15.58),vec3(far,4.46,-15.58),vec3(-14.5,4.46,-15.58));
      sum+=max(0.,dot(f,n))*band(.5+(clamp(p.x,-14.5,far)+14.57)/25.08);
    }
  }
  if(p.x<-10.74){
    vec3 f=beam(p,vec3(-10.73,.03,-11.8),vec3(-10.73,.03,-2.99),vec3(-10.73,6.03,-2.99),vec3(-10.73,6.03,-11.8));
    sum+=max(0.,dot(f,n))*room;
  }
  if(p.z<-11.81){
    vec3 f=beam(p,vec3(-10.73,.03,-11.8),vec3(-1.92,.03,-11.8),vec3(-1.92,6.03,-11.8),vec3(-10.73,6.03,-11.8));
    sum+=max(0.,dot(f,n))*room;
  }
  // 天井の小さな灯と、暗がりの中の照り返し。
  sum+=vec3(.0075,.0070,.0065)*max(0.,.3+.7*n.y)+vec3(.016,.024,.034)*(band(.25)+band(.75))+vec3(.045,.060,.068)*room;
  return sum;
}
vec3 lampAt(vec3 p,vec3 n,vec3 q,vec3 aim,float tight,float strength){
  vec3 d=q-p;
  float r=max(.05,dot(d,d));
  d/=sqrt(r);
  return vec3(1.,.80,.62)*strength*max(0.,dot(d,n))*pow(max(0.,-dot(d,aim)),tight)/r;
}
// 扉の外の明るさ。昼は空と舗装、夜は会場の灯。
vec3 outside(){
  float on=max(night,after);
  return mix(mix(vec3(.62,.70,.78),vec3(.60,.42,.36),dusk*.7),vec3(.050,.044,.052),on);
}
vec3 west(vec3 p,vec3 n){
  vec3 sum=vec3(0.),down=vec3(0.,-1.,0.);
  for(int i=0;i<6;i++){
    float u=i==0?-12.1:i==1?-10.2:i==2?-8.2:i==3?-6.05:i==4?-4.07:-2.7;
    sum+=lampAt(p,n,vec3(u,2.77,-1.55),down,2.2,.73)*porch;
  }
  // 入口の協賛の壁へ向けた四つの灯。
  for(int i=0;i<4;i++)sum+=lampAt(p,n,vec3(-9.07-.7233*float(i),2.63,-.94),normalize(vec3(0.,-1.,.42)),6.,.34)*porch;
  // 一覧の掲示へ向けた灯。
  vec3 q=vec3(-12.1,2.74,-1.76);
  sum+=lampAt(p,n,q,normalize(vec3(-.99,-1.0,0.)),9.,.9)*porch;
  vec3 f=beam(p,vec3(-4.594,0.,-.05),vec3(-3.544,0.,-.05),vec3(-3.544,2.,-.05),vec3(-4.594,2.,-.05));
  if(p.z<-.06)sum+=max(0.,dot(f,n))*outside();
  if(p.z>-2.98){
    vec3 g=beam(p,vec3(-13.09,0.,-2.99),vec3(-10.81,0.,-2.99),vec3(-10.81,2.46,-2.99),vec3(-13.09,2.46,-2.99));
    sum+=max(0.,dot(g,n))*(chamber()*.10+band(.1)*.06);
  }
  // 狭い通路の中の照り返し。
  sum+=vec3(.034,.028,.024)*porch+outside()*.045*exp(-1.1*length(p-vec3(-4.07,1.,-.9)));
  return sum;
}
vec3 leave(vec3 p,vec3 n){
  vec3 sum=vec3(.012,.0105,.009);
  sum+=lampAt(p,n,vec3(-1.35,2.76,-12.55),normalize(vec3(-.12,-.86,-1.)),5.,1.35);
  sum+=lampAt(p,n,vec3(-.25,2.76,-12.55),normalize(vec3(-.18,-.86,-1.)),5.,.95);
  if(p.x<.95){
    vec3 f=beam(p,vec3(.97,0.,-13.555),vec3(.97,0.,-12.505),vec3(.97,2.,-12.505),vec3(.97,2.,-13.555));
    sum+=max(0.,dot(f,n))*outside()*.8;
  }
  // 照らされた壁から向かいの面へ戻る光。
  vec3 g=beam(p,vec3(-1.9,.3,-14.08),vec3(.3,.3,-14.08),vec3(.3,2.4,-14.08),vec3(-1.9,2.4,-14.08));
  sum+=max(0.,dot(g,n))*vec3(.050,.040,.031);
  return sum;
}
// 金属と扉に映る周囲。LED面の帯とガラスの明るさだけを見る。
vec3 mirrorAisle(vec3 p,vec3 d,float blur){
  vec3 c=vec3(.004,.005,.007);
  float t=1000.,s=-1.,y=0.;
  if(d.x<-.001&&p.x>-14.45){t=(-14.5-p.x)/d.x;s=(-3.1-p.z-d.z*t)/25.1;}
  if(d.z<-.001&&p.z>-15.5){float k=(-15.58-p.z)/d.z;if(k<t){t=k;s=.5+(p.x+d.x*k+14.57)/25.08;}}
  y=p.y+d.y*t;
  if(s>0.&&s<1.&&t<30.)c+=textureLod(sideMap,vec2(s,clamp((y-2.21)/2.25,.05,.95)),blur).rgb*power.w*smoothstep(2.05,2.35,y)*smoothstep(4.62,4.32,y);
  if(d.x>.001&&p.x<-10.75){float k=(-10.73-p.x)/d.x;y=p.y+d.y*k;if(y>0.&&y<6.03&&p.z+d.z*k>-11.8&&p.z+d.z*k<-3.)c+=chamber()*.6;}
  if(d.z>.001&&p.z<-11.82){float k=(-11.8-p.z)/d.z;y=p.y+d.y*k;if(y>0.&&y<6.03&&p.x+d.x*k>-10.73&&p.x+d.x*k<-1.92)c+=chamber()*.6;}
  return c;
}
`
export function paintMaterials(shared){
  const head='varying vec3 P;varying vec3 L;varying vec3 N;varying vec3 tone;varying vec4 kind;varying vec2 U;'+PLACE+NOISE+FILM+LIGHT
  const make=print=>new T.ShaderMaterial({
    defines:print?{PRINT:1}:{},uniforms:shared,vertexColors:true,vertexShader:VERTEX,
    fragmentShader:head+`
    uniform sampler2D printMap;
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      #ifdef PRINT
      vec4 page=texture2D(printMap,U);
      #endif
      if(P.y<captureFloor)discard;
      vec3 n=normalize(N),base=tone;
      int k=int(kind.x+.5),zone=int(kind.y+.5);
      vec3 p=L+n*.004;
      float gloss=.0,blur=5.;
      if(k==4){gl_FragColor=vec4(film(tone*kind.w*(zone==1?porch*1.6:1.)*1.5),1.);return;}
      if(k==1){
        // 50cm角の敷物。目の向きを一枚ごとに変えて張る。
        vec2 q=vec2(L.x,L.z)/.5,i=floor(q),f=fract(q);
        float turnTile=mod(i.x+i.y,2.),view=turnTile<.5?abs(ray.x):abs(ray.z);
        base*=.80+.44*view*view+.10*(hash(i)-.5);
        float near=1.-smoothstep(1.6,4.5,far);
        vec2 g=vec2(L.x,L.z)*(turnTile<.5?vec2(420.,150.):vec2(150.,420.));
        base*=1.+.55*near*(hash(floor(g))-.5)+.14*(hash(floor(vec2(L.x,L.z)*46.))-.5);
        vec2 e=min(f,1.-f);
        base*=1.-.22*(1.-smoothstep(.004,.012,min(e.x,e.y)))*near;
      }else if(k==2){gloss=.045;blur=4.;}
      else if(k==3){gloss=.60;blur=4.;base*=.86+.28*hash(floor(vec2(dot(U,vec2(900.,900.)),3.)));}
      else if(k==5){
        float s=fract(U.y/.033);
        base*=s<.42?.10:.75+.9*(s-.42);
        if(min(U.x,.6-U.x)<.022||min(U.y,.52-U.y)<.022)base=tone*1.25;
        gloss=.03;
      }else if(k==6)base*=.97+.05*hash(floor(U*220.))*(1.-smoothstep(1.5,4.,far));
      else if(k==7)base*=.86+.28*hash(floor(U*vec2(700.,240.)))*(1.-smoothstep(1.,3.,far));
      else if(k==8){gloss=.07;blur=6.;}
      else if(k==0){gloss=.010;blur=6.;base*=.97+.06*hash(floor(U*170.))*(1.-smoothstep(1.2,3.5,far));}
      #ifdef PRINT
      base=mix(base,page.rgb*page.rgb,page.a);
      #endif
      vec3 lit=zone==1?west(p,n):zone==2?leave(p,n):zone==3?west(vec3(p.x,p.y,-2.5),n)*.8+chamber()*.75:aisle(p,n);
      // 床際と入隅の陰り。
      if(abs(n.y)<.5)lit*=.72+.28*smoothstep(kind.z,kind.z+.22,L.y);
      vec3 c=base*lit;
      #ifdef PRINT
      // 自ら光る掲示は、周囲が暗くても一定の明るさを保つ。
      c+=page.rgb*page.rgb*page.a*kind.w;
      #endif
      if(gloss>0.){
        vec3 r=reflect(ray,n);
        float f=gloss+(1.-gloss)*pow(1.-min(1.,abs(dot(ray,n))),5.)*(k==0?.05:.42);
        if(zone==0)c+=f*mirrorAisle(p,r,blur);
        else c+=f*lit*.35;
      }
      gl_FragColor=vec4(film(c),1.);
    }`
  })
  // 壁のLED面。近くでは素子の並びが見える。
  const led=new T.ShaderMaterial({
    uniforms:shared,vertexColors:true,vertexShader:VERTEX,
    fragmentShader:head+`
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      vec3 c=texture2D(sideMap,U).rgb*power.w;
      if(P.y<captureFloor)discard;
      if(kind.y>.5){gl_FragColor=vec4(film(vec3(.006,.007,.010)+tone*aisle(L+N*.004,normalize(N))),1.);return;}
      vec2 g=vec2(U.x*25.09,U.y*2.25)/.0039;
      float fine=1.-smoothstep(.45,2.1,far);
      if(fine>.001){
        vec2 q=fract(g)-.5;
        float d=dot(q,q);
        c*=mix(1.,2.35*exp(-d*13.),fine*.8);
      }
      // 盤の継ぎ目は500mm角。点灯した面ではごく薄い。
      vec2 s=abs(fract(vec2(U.x*25.09,U.y*2.25+.125)/.5)-.5)*.5;
      c*=1.-.10*(1.-smoothstep(.001,.003,min(.25-s.x,.25-s.y)))*(1.-smoothstep(2.,6.,far));
      c*=.72+.28*smoothstep(.0,.45,abs(dot(ray,normalize(N))));
      gl_FragColor=vec4(film(c+vec3(.0025,.003,.0042)),1.);
    }`
  })
  // 黒い塗装の腕。上下のLEDの明るさを鈍く返す。
  const machine=new T.ShaderMaterial({
    defines:{LINKS:5},uniforms:shared,vertexColors:true,vertexShader:VERTEX,
    fragmentShader:head+BLACK+`
    void main(){
      if(P.y<captureFloor)discard;
      gl_FragColor=vec4(film(paintBlack(L,normalize(N),normalize(L-hall(cameraPosition)),tone)),1.);
    }`
  })
  return {still:make(false),print:make(true),led,machine}
}

// LED面は壁から70mm前へ出る。二面は北東の隅で一枚の帯としてつながる。
export function bands(){
  const b=builder(),{quad}=b,lo=2.21,hi=4.46,u=-14.5,v=-15.58,frame={c:[.03,.032,.04],k:0,z:1}
  const s=x=>(-3.1-x)/25.1,r=x=>.5+(x+14.57)/25.08
  const faces=[[[u,lo,-3.1],[u,lo,v],[u,hi,v],[u,hi,-3.1],s(-3.1),s(v)],[[u,lo,v],[-2.03,lo,v],[-2.03,hi,v],[u,hi,v],r(u),r(-2.03)]]
  for(const [a,c,d,e] of faces)quad(a,c,d,e,{c:[1,1,1],k:0})
  // 縁の返り。
  for(const [y,z,w] of [[lo,-.012,0],[hi,.0,.012]]){
    quad([u-.07,y+z,-3.1],[u-.07,y+z,v],[u,y+z,v],[u,y+z,-3.1],frame);quad([u,y+z,-3.1],[u,y+z,v],[u,y+w,v],[u,y+w,-3.1],frame)
    quad([u,y+z,v-.07],[-2.03,y+z,v-.07],[-2.03,y+z,v],[u,y+z,v],frame);quad([u,y+z,v],[-2.03,y+z,v],[-2.03,y+w,v],[u,y+w,v],frame)
  }
  quad([u-.07,lo,-3.1],[u,lo,-3.1],[u,hi,-3.1],[u-.07,hi,-3.1],frame);quad([-2.03,lo,v],[-2.03,lo,v-.07],[-2.03,hi,v-.07],[-2.03,hi,v],frame)
  const g=b.geometry(),q=g.attributes.uv
  for(let i=0;i<2;i++){
    const [,,,,a,c]=faces[i]
    for(const [j,x,y] of [[0,a,0],[1,c,0],[2,c,1],[3,a,1]])q.setXY(i*4+j,x,y)
  }
  return g
}
