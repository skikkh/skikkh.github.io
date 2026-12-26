// S15 オマーン館の仕上げ。局所座標 Q は x=東、y=高さ、z=南。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {board,print} from './hall-s15-art.js'
export const pose={x:-164.45718384,z:16.68708038,c:.99990455577,s:-.01381572259}
// 部屋の寸法（m）。回廊の床と幅は既存モデル、二室の内寸は写真の透視から求めた。
export const room={
 west:2.45,glass:8.1,screen:8.2,mirror:-4.6,part:-21.1,film:-21.3,north:-41,
 ceiling:4.95,plinth:.22,rail:2.42,top:4.45,
 entry:[-8.3,-5.3],leave:[-25.3,-22.3],door:2.35,pass:[4.3,6.4],passTop:2.84
}
// 売店と喫茶。玄関の凹みは既存モデル、店内は会期中の写真5枚の撮影位置を逆算して求めた。
export const shop={
 west:-5.6,east:-.12,back:-39.3,door:-35.09,bar:-32.14,rear:-30.12,inner:-3.42,floor:.012,
 porch:{front:-5.71,back:-3.555,north:-34.97,south:-32.26,top:2.45},
 low:2.86,high:3.25,step:-3.5,cafe:2.62,
 niche:{a:-5.25,b:-1.6,top:2.58,r:.5},arch:{a:-38.7,b:-37.77,top:2.5,r:.465},
 counter:{u:-2.05,d:-38.05,half:.72,r:.48},panel:{u:-3.33,y:1.77,r:.85}
}
const f=n=>{const s=String(+n.toFixed(6)),t=/[.e]/.test(s)?s:s+'.';return n<0?`(${t})`:t}
const rect=([x,y,w,h])=>`vec4(${[x/board,1-(y+h)/board,w/board,h/board].map(f).join(',')})`
const common=`
 uniform float captureFloor;
 uniform sampler2D grain,s15Print,s15Etch;
 varying vec3 P,Q;
 varying vec2 panel;
 varying vec4 paint;
 vec3 local15(vec3 w){
   vec2 r=w.xz-vec2(${f(pose.x)},${f(pose.z)});
   return vec3(${f(pose.c)}*r.x-${f(pose.s)}*r.y,w.y,${f(pose.s)}*r.x+${f(pose.c)}*r.y);
 }
 vec3 turn15(vec3 v){return vec3(${f(pose.c)}*v.x-${f(pose.s)}*v.z,v.y,${f(pose.s)}*v.x+${f(pose.c)}*v.z);}
 float floor15(float d){return .502+.0052*(clamp(d,-46.27,-1.93)+1.93);}
 float hash15(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise15(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash15(i),hash15(i+vec2(1.,0.)),u.x),mix(hash15(i+vec2(0.,1.)),hash15(i+vec2(1.,1.)),u.x),u.y);
 }
 float cloud15(vec2 p){return .53*noise15(p)+.27*noise15(p*2.03+7.1)+.13*noise15(p*4.11+3.7)+.07*noise15(p*8.3+1.9);}
 float line15(float x,float w){float d=max(fwidth(x),.0001);return 1.-smoothstep(w,w+d,abs(x));}
 // 回廊の東壁から上映室へ抜ける隠し扉の目地。遠くでは薄めて途切れとちらつきを防ぐ。
 float seam15(float d,float h){
   float w=max(fwidth(d),fwidth(h)),up=max(line15(d+37.4,.004),max(line15(d+36.35,.004),line15(d+35.25,.004)))*step(h,2.384);
   return max(up,line15(h-2.38,.004)*step(-37.4,d)*step(d,-35.25))*min(1.,.010/max(w,.0001));
 }
 // 天井ガラスを流れる水。上の一点の明暗を、光の進む向きに床と壁へ延ばす。
 float water15(vec2 p){
   float t=time*.55;
   vec2 q=p+.11*vec2(noise15(p*3.1+vec2(0.,t)),noise15(p*2.7-vec2(t,4.)));
   float a=noise15(q*vec2(8.8,14.6)+vec2(.3*t,t)),b=noise15(q*vec2(15.,26.)-vec2(t*.4,t*1.4));
   float far=length(fwidth(p))*15.;
   return mix(smoothstep(.34,.75,a*.62+b*.38),.47,smoothstep(.45,1.5,far));
 }
`
// 投影・発光壁・映像。鏡の中と直接見える面で同じ関数を使う。
const shows=`
 // 写真の床の水紋。青地に白い輪郭が巻く。
 vec3 marble15(vec2 p,float fine){
   float t=time*.09;
   vec2 a=vec2(cloud15(p*.55+vec2(t,2.)),cloud15(p*.55+vec2(5.2,-t)));
   vec2 b=vec2(noise15(p*1.3+4.2*a+t),noise15(p*1.3+4.2*a+vec2(8.3,2.8)));
   float n=cloud15(p*(1.05+fine)+3.1*b);
   float ridge=pow(1.-abs(2.*n-1.),7.);
   float pale=smoothstep(.54,.75,n)*smoothstep(.36,.72,a.x);
   vec3 col=mix(vec3(.012,.012,.105),vec3(.075,.105,.70),smoothstep(.26,.63,n));
   col=mix(col,vec3(.31,.55,.90),pale);
   col+=vec3(.46,.61,.63)*ridge*smoothstep(.38,.65,b.y)*.72;
   vec2 cell=floor(p*7.),spot=fract(p*7.)-.5;
   float h=hash15(cell);
   col+=vec3(.68,.75,.86)*step(.93,h)*(1.-smoothstep(.03,.11,length(spot+.3*vec2(h*9.-8.7,.2))));
   return col;
 }
 // 発光壁と床投影の交替。白紫→薄緑→青の順は写真、秒数は動画の目測で約90秒。
 float glow15(){float t=fract(time/90.+.49);return .06+.94*smoothstep(.12,.16,t)*(1.-smoothstep(.83,.88,t));}
 vec3 tone15(){
   float t=fract(time/90.+.49);
   vec3 a=vec3(.80,.80,1.02),b=vec3(.85,.95,.86),c=vec3(.58,.72,1.06);
   return mix(mix(a,b,smoothstep(.36,.44,t)),c,smoothstep(.59,.67,t));
 }
 vec3 etch15(vec2 dy){
   float x=(${f(room.mirror)}-dy.x)/${f((room.mirror-room.part)/14)};
   float lower=step(dy.y,${f(room.rail)});
   float v=lower>.5?(dy.y-${f(room.plinth)})/${f(room.rail-room.plinth)}*.525275:.525275+(dy.y-${f(room.rail)})/${f(room.top-room.rail)}*.474725;
   vec2 at=vec2(1.-x/14.,clamp(v,0.,1.));
   // 刻みの周りに回る光は、粗い段の画素で近似する。
   float ink=min(1.,texture2D(s15Etch,at).r*1.15+.55*textureLod(s15Etch,at,2.6).r+.35*textureLod(s15Etch,at,4.4).r);
   float all=glow15(),alone=step(1.,x)*step(x,2.)*(1.-lower)*(1.-all);
   // 消灯の間は、鏡から二列目の上段だけが藤色に残る。
   float on=max(all,alone*.80);vec3 tone=mix(tone15(),vec3(.80,.76,1.05),step(all,alone*.80));
   // 小口から光が入り、端ほど地が明るい。
   float edge=lower>.5?v/.525275:(v-.525275)/.474725;
   float side=abs(fract(x)-.5)*2.;
   float bright=.20+.24*pow(edge,5.)+.16*pow(1.-edge,4.)+.09*pow(side,6.);
   vec3 col=tone*on*(bright*vec3(.60,.65,.80)+1.18*pow(ink,.82));
   col+=(1.-on)*(vec3(.012,.016,.045)+ink*vec3(.025,.033,.07));
   float mull=1.-smoothstep(.022,.030,min(fract(x),1.-fract(x)));
   float bar=1.-smoothstep(.012,.02,abs(dy.y-${f(room.rail)}));
   return mix(col,vec3(.012,.013,.018),max(mull,bar));
 }
 float slot15(vec2 p,float u,float pitch,float len,float w){
   float z=(fract(p.y/pitch)-.5)*pitch,x=p.x-u;
   float inside=step(abs(z),len*.5)*step(abs(x),w*.5);
   float rim=1.-step(abs(z),len*.5-.018)*step(abs(x),w*.5-.016);
   return inside*(rim>.5?.8:.22+.5*step(.52,fract(x/.0145)));
 }
 // 上映室の床。写真は暗い地に細い水色の縁取りと白い粒が散る。
 vec3 ripple15(vec2 p){
   float t=time*.05;
   vec2 a=vec2(cloud15(p*.8+vec2(t,0.)),cloud15(p*.8+vec2(5.2,-t)));
   vec2 b=p*5.2+3.6*a;b+=.9*vec2(noise15(b*1.7),noise15(b*1.7+9.));
   float n=cloud15(b),wide=cloud15(p*.42+3.)-.5,m=n+.42*wide;
   vec3 col=mix(vec3(.040,.040,.078),vec3(.080,.070,.45),smoothstep(.24,.47,m));
   col=mix(col,vec3(.19,.27,.74),smoothstep(.49,.71,m));
   float w=max(fwidth(n),.0008),thin=min(1.,.022/w);
   float rim=(1.-smoothstep(.005,.013+w,abs(n-.575)))+.6*(1.-smoothstep(.004,.010+w,abs(n-.445)));
   col+=vec3(.27,.52,.70)*rim*thin*smoothstep(.40,.60,a.y);
   for(int i=0;i<2;i++){
     vec2 g=p*(i==0?6.3:2.6),c=floor(g);float h=hash15(c+float(i)*31.);
     vec2 o=vec2(hash15(c+5.3),hash15(c+2.9))*.7+.15;
     col+=vec3(.66,.72,.84)*step(i==0?.80:.86,h)*(1.-smoothstep(.05,.11,length(fract(g)-o)))*min(1.,.3/max(.0001,length(fwidth(g))));
   }
   return col;
 }
 vec3 film15(vec2 p){
   vec2 q=p*vec2(.19,.27);
   float n=cloud15(q*2.2+vec2(time*.012,0.)+1.6*cloud15(q*1.7+3.));
   vec3 col=mix(vec3(.018,.032,.115),vec3(.080,.135,.375),smoothstep(.24,.70,n));
   col+=vec3(.13,.21,.36)*pow(smoothstep(.48,.83,n),1.5);
   for(int i=0;i<2;i++){
     float k=i==0?2.3:5.1;vec2 g=p*k,c=floor(g);float h=hash15(c+float(i)*19.);
     vec2 o=vec2(hash15(c+3.1),hash15(c+8.7))*.7+.15;
     float s=(i==0?.075:.062)*(.55+.45*sin(time*1.1+h*40.));
     col+=mix(vec3(.35,.86,.70),vec3(.75,.85,1.),step(.86,h))*step(.68,h)*(1.-smoothstep(s*.35,s,length(fract(g)-o)));
   }
   return col;
 }
 vec3 word15(vec3 col,vec2 p,vec2 centre,float high,vec4 at,float ratio,float power,float pixel){
   float level=max(0.,log2(max(.0001,pixel*at.w*2048./high)));
   // 画面の座標は北へ増えるので、見る側からは左向き。文字は戻して読む。
   vec2 q=vec2(centre.x-p.x,p.y-centre.y)/vec2(high*ratio,high)+.5;
   if(q.x<-.12||q.x>1.12||q.y<-.12||q.y>1.12)return col;
   float ink=0.,halo=0.;
   if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)ink=textureLod(s15Print,at.xy+q*at.zw,level).a;
   for(int i=0;i<8;i++){
     float a=float(i)*.7854;vec2 r=q+vec2(cos(a)/ratio,sin(a))*.022;
     if(r.x>0.&&r.x<1.&&r.y>0.&&r.y<1.)halo+=textureLod(s15Print,at.xy+r*at.zw,level).a;
   }
   return mix(col+vec3(.33,.25,.36)*halo*.125*power,vec3(1.12,1.04,.98),ink*power);
 }
 // 東の長い面は南端から北へ、北の妻面は東の角から西へ続く一枚の画面。
 vec3 screen15(vec2 p){
   vec3 col=film15(p);
   float pixel=max(length(dFdx(p)),length(dFdy(p)));
   col=word15(col,p,vec2(7.4,2.62),1.92,${rect(print.water)},${f(print.water[2]/print.water[3])},1.,pixel);
   col=word15(col,p,vec2(11.6,3.18),.52,${rect(print.human)},${f(print.human[2]/print.human[3])},.56,pixel);
   col=word15(col,p,vec2(14.7,2.55),1.74,${rect(print.land)},${f(print.land[2]/print.land[3])},1.,pixel);
   vec2 m=p-vec2(10.9,3.75);float along=dot(m,normalize(vec2(1.,-.86)));
   float away=dot(m,normalize(vec2(.86,1.)));
   col+=vec3(.75,.8,1.)*exp(-abs(away)*95.)*smoothstep(-.02,1.15,along)*step(along,1.2);
   return col;
 }
 vec3 roomFloor15(vec3 q){
   float on=glow15(),far=${f(room.glass)}-q.x;
   vec3 lit=tone15()*(.50*exp(-far*.19)+.06)*vec3(.74,.77,.86);
   float patchy=.22+.62*smoothstep(.40,.62,cloud15(q.xz*.42+vec2(time*.02,1.7)));
   vec3 col=lit*on+marble15(q.xz*1.35,.35)*patchy*(1.08-on);
   col*=.92+.16*texture2D(grain,q.xz*1.7).g;
   float a=slot15(q.xz,4.35,2.4,1.02,.13)+slot15(q.xz+vec2(0.,1.2),7.62,2.4,1.05,.045);
   return mix(col,vec3(.17,.18,.23)*(.35+on*a),step(.01,a)*.72);
 }
 vec3 dark15(vec3 q){return vec3(.013,.014,.022)+tone15()*glow15()*.045*exp(-(${f(room.glass)}-q.x)*.2)+(1.-glow15())*vec3(.012,.018,.075);}
`
const store=`
 // 赤い塗り壁。玄関は外光と軒灯、店内は天井の灯で照らす。
 float lamp15(vec2 at,vec2 pitch,float up){vec2 r=(fract(at/pitch+.5)-.5)*pitch;return 1./(1.+1.7*(dot(r,r)+up*up));}
 vec3 light15(vec3 q,vec3 N,float e){
   if(q.x<-5.7){
     float lit=max(0.,dot(N,turn15(sun)));
     return mix((.70+.46*lit*(1.-.35*dusk))*vec3(1.,.985,.96),vec3(.30,.29,.29),e);
   }
   if(q.x<${f(shop.porch.back+.02)}&&q.z>${f(shop.porch.north-.02)}&&q.z<${f(shop.porch.south+.02)}){
     float t=smoothstep(-3.4,-5.9,q.x),h=clamp(q.y/2.45,0.,1.);
     vec3 day=(.74+.24*t+.10*(1.-h)*max(0.,.6-N.y))*vec3(1.,.985,.97);
     float down=lamp15(vec2(q.x+4.2,q.z+33.62),vec2(9.,.93),2.45-q.y);
     return mix(day,vec3(.25),e)+down*mix(.18,.84,e)*vec3(1.,.93,.83);
   }
   float top=q.z<${f(shop.door)}?(q.x<${f(shop.step)}?${f(shop.low)}:${f(shop.high)}):${f(shop.cafe)};
   float a=lamp15(q.xz+vec2(.42,.35),vec2(1.36,1.28),max(.62,top-q.y));
   return (.56+.74*a+.10*max(0.,N.y))*vec3(1.,.955,.90);
 }
 // 壁龕の縁までの距離。内側が正。
 float arch15(vec2 p,float half0,float top,float r){
   vec2 q=vec2(abs(p.x)-(half0-r),p.y-(top-r));
   return r-length(max(q,0.))-min(max(q.x,q.y),0.);
 }
 vec3 slate15(vec2 p,float edge){
   vec2 a=p*vec2(1.25,1.9);a+=.7*vec2(noise15(p*1.7+3.),noise15(p*1.3+11.));
   float n=cloud15(a*1.5),m=cloud15((a+vec2(.035,.06))*1.5);
   // 割れ肌の段と、上からの灯が作る陰影。
   float ledge=smoothstep(.47,.50,n)-smoothstep(.47,.50,m)+.6*(smoothstep(.60,.62,n)-smoothstep(.60,.62,m));
   vec3 col=mix(vec3(.40,.345,.318),vec3(.63,.555,.515),smoothstep(.28,.72,n));
   col*=.92+1.7*(n-m)+.20*ledge+.13*(noise15(p*46.)-.5);
   float x=fract((p.x+3.93)/.96)*.96;
   col*=1.-.82*max(line15(x-.004,.004),line15(x-.39,.004));
   return col*(.60+.80*exp(-edge*4.6))+vec3(1.,.97,.90)*.62*exp(-edge*34.);
 }
 // 喫茶の奥。ヘアラインの金属板に、弧の灯と波打つ光が映る。
 vec3 sheet15(vec2 p){
   float hair=noise15(vec2(p.x*3.,p.y*420.))*.5+noise15(vec2(p.x*9.,p.y*190.))*.5;
   float h=smoothstep(1.1,2.6,p.y);
   vec3 col=mix(vec3(.56,.22,.32),vec3(.50,.33,.41),h);
   col=mix(col,vec3(.73,.33,.50),.6*exp(-pow((p.y-1.56-.05*sin(p.x*2.1))/.17,2.)));
   col=mix(col,vec3(.40,.05,.08),.65*exp(-pow((p.y-2.05)/.17,2.)));
   col*=.88+.24*hair;
   for(int i=0;i<4;i++){
     float j=float(i),y=2.31+.052*j+.030*sin(p.x*(2.2+.35*j)+j*1.9)+.012*sin(p.x*5.3+j);
     float w=max(fwidth(p.y),.0022);
     col+=vec3(1.,.93,.78)*(exp(-pow((p.y-y)/(w*1.4),2.))*.62+.12*exp(-abs(p.y-y)*48.))*smoothstep(-2.75,-3.2,p.x);
   }
   vec2 c=p-vec2(${f(shop.panel.u)},${f(shop.panel.y)});
   float edge=${f(shop.panel.r)}-(c.x>0.?(c.y>0.?length(c):c.x):max(0.,c.y));
   if(c.x>-.02)col+=vec3(.86,.90,1.)*(.95*exp(-max(0.,edge)*38.)+.33*exp(-max(0.,edge)*6.));
   return col*(1.-.35*line15(fract((p.x+4.18)/1.22+.5)-.5,.0012));
 }
`
const main=`
 vec3 metal15(vec3 N,vec3 V,vec3 base,float e){
   vec3 r=reflect(-V,N);
   float up=smoothstep(-.35,.8,r.y);
   vec3 sky=mix(vec3(.62,.69,.77),vec3(.11,.12,.15),e);
   vec3 env=mix(vec3(.32,.30,.30)*(1.-.45*e),sky,up)+.14*sin(r.x*9.+r.y*13.)*(1.-.5*e);
   return base*(.34+.82*env)+.24*pow(1.-abs(dot(N,V)),4.);
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(cross(dFdx(Q),dFdy(Q)));
  vec3 eye=local15(cameraPosition),V=normalize(eye-Q);
  if(dot(N,V)<0.)N=-N;
  float k=floor(paint.w+.5),e=max(night,smoothstep(.12,.89,after));
  vec3 base=paint.rgb/255.,col=base;
  vec2 face=abs(N.x)>.65?Q.zy:abs(N.z)>.65?Q.xy:Q.xz;
  vec3 grit=texture2D(grain,face*.9).rgb;
  float h=Q.y-floor15(Q.z);
  vec3 ray=turn15(sun);
  if(k==9.){
    // 斜路の先。水天井の外なので、日向と天空光だけ。
    col=base*mix((.62+.52*max(0.,dot(N,ray))*(1.-.35*dusk))*vec3(1.,.99,.97),vec3(.30,.29,.29),e)*(.93+.12*grit.g);
  }else if(k==1.||k==2.){
    // 回廊。日向は水を通った光、日陰は天空光。夜は上端の灯で水影を映す。
    float t=(5.3-Q.y)/max(.05,ray.y),top=(6.4-Q.y)/max(.05,ray.y);
    float across=Q.x+ray.x*top;
    float open=smoothstep(-.05,.07,across)*(1.-smoothstep(2.02,2.14,across))*step(.03,ray.y);
    vec2 above=Q.xz+ray.xz*t;
    float incidence=max(0.,dot(N,ray));
    float shimmer=water15(above);
    float sky=.76+.17*clamp(h/4.7,0.,1.)+(k==2.?.10:0.);
    vec3 day=base*(sky*vec3(.95,.985,1.03)+open*(k==2.?incidence*(.16+.80*shimmer):(.35+.9*incidence)*(.20+.50*shimmer))*vec3(1.08,1.02,.92)*(1.-.35*dusk));
    float lamp=.5+.5*cos((Q.z+10.6)*6.2832/2.2);
    float pool=k==2.?.42+.30*lamp:.24+.46*lamp*smoothstep(.2,4.4,h);
    float moving=water15(vec2(Q.x*1.1+(k==2.?0.:h*.25),Q.z)*.92);
    vec3 dark=base*(pool*vec3(.80,.77,.74)+(k==2.?.33:.12)*moving*vec3(.79,.87,1.));
    col=mix(day,dark,e);
    if(k==1.){
      // 塗り壁の細かい凹凸と、二段目の継ぎ目。
      col*=.955+.09*grit.g+.024*(cloud15(face*vec2(.9,2.3))-.5);
      col*=1.-.055*line15(h-2.42,.004)-.10*exp(-h*7.)-.10*smoothstep(4.35,4.72,h);
      if(Q.x>1.5)col*=1.-.72*seam15(Q.z,h);
    }else if(k==2.){
      vec2 p=Q.xz*vec2(170.);
      float speck=noise15(p)*.6+noise15(p*2.1)*.4,shown=1.-smoothstep(.25,1.1,length(fwidth(p)));
      col*=.93+.16*grit.r+.40*(speck-.5)*shown;
      col*=1.-.10*line15(Q.x-1.045,.0016);
      col*=1.-.17*exp(-min(Q.x,2.09-Q.x)*12.);
    }
  }else if(k==3.){
    col=metal15(N,V,base,e);
  }else if(k==4.){
    col=base*(.72+.28*abs(N.y))*(.8+.3*grit.g)*mix(1.,.62,e);
  }else if(k==5.){
    col=base*1.5;
  }else if(k==6.||k==7.){
    // 切文字。写真では壁と同じ灰で、小口が暗く下に影が落ちる。
    vec4 ink=texture2D(s15Print,panel);
    if(ink.a<.42)discard;
    float hung=.76+.15*clamp(h/4.7,0.,1.);
    col=base*(k==6.?hung*1.09:hung*.60)*mix(vec3(1.),vec3(.52,.51,.50),e);
  }else if(k==8.){
    col=mix(base,vec3(.95),texture2D(s15Print,panel).a)*1.12;
  }else if(k==22.){
    if(texture2D(s15Print,panel).a<.42)discard;
    col=base*mix(1.,.5,e);
  }else if(k==10.){
    col=roomFloor15(Q);
  }else if(k==11.){
    col=etch15(vec2(Q.z,h));
    // 面の映り込み。床の投影が下段に沈んで見える。
    vec3 d=reflect(-V,vec3(-1.,0.,0.));
    if(d.y<-.02){vec3 q=Q+d*((floor15(Q.z)-Q.y)/d.y);if(q.x>${f(room.west)})col+=.16*roomFloor15(q)*(1.-glow15());}
  }else if(k==12.){
    col=dark15(Q)*(.8+.4*grit.g);
  }else if(k==13.){
    // 鏡。箱形の室内を折り返した視線で求め、同じ仕上げを読む。
    vec3 d=reflect(-V,vec3(0.,0.,-1.));
    float a=.0052,down=(floor15(Q.z)-Q.y)/min(-.0001,d.y-a*d.z),up=(floor15(Q.z)+${f(room.ceiling)}-Q.y)/max(.0001,d.y-a*d.z);
    float tx=d.x>0.?(${f(room.glass)}-Q.x)/max(.0001,d.x):(${f(room.west)}-Q.x)/min(-.0001,d.x);
    float tz=(${f(room.part)}-Q.z)/min(-.0001,d.z),tf=d.y-a*d.z<0.?down:up;
    float t=min(tx,min(tz,tf));vec3 q=Q+d*t;float y=q.y-floor15(q.z);
    if(t==tf)col=d.y-a*d.z<0.?roomFloor15(q):vec3(.012,.013,.018);
    else if(t==tx&&d.x>0.)col=y<${f(room.plinth)}||y>${f(room.top)}?vec3(.018):etch15(vec2(q.z,y));
    else if(t==tz&&q.x>${f(room.pass[0])}&&q.x<${f(room.pass[1])}&&y<${f(room.passTop)})col=.7*film15(vec2(19.7+${f(room.screen)}-q.x,y));
    else col=dark15(q);
    float joint=max(line15(fract(Q.x/1.413-.734+.5)-.5,.0016),line15(h-3.,.0025));
    col=col*vec3(.83,.86,.88)*(1.-.75*joint);
  }else if(k==14.){
    col=screen15(vec2(panel.x,h));
  }else if(k==15.){
    // 上映室の床。暗い絨毯に細かい水面の投影。
    col=ripple15(Q.xz)*(.9+.2*grit.g);
    float a=slot15(Q.xz,4.35,2.4,1.02,.13)+slot15(Q.xz+vec2(0.,1.2),7.74,2.4,1.05,.045);
    col=mix(col,vec3(.09,.10,.20)*(.4+a),step(.01,a)*.7);
  }else if(k==16.){
    // 画面と床からの青い照り返しを受ける灰色の壁。
    col=base*(vec3(.205,.21,.275)+vec3(.07,.10,.25)*exp(-h*.6))*(.93+.14*grit.g);
    if(abs(N.x)>.65)col*=1.-.72*seam15(Q.z,h);
  }else if(k==17.){
    col=base*(.55+.65*abs(N.z))+vec3(.004,.007,.032);
  }else if(k==18.){
    col=base*(.4+.6*max(0.,N.y))*(.85+.3*texture2D(grain,Q.xz*4.+Q.yy).g)+ripple15(Q.xz)*.22*max(0.,N.y);
  }else if(k==19.){
    // 床の吹出し。乳白の枠と、流れ方向の細い桟。
    float bars=step(.45,fract((panel.x-.5)*7.));
    float rim=1.-step(.15,panel.x)*step(panel.x,.85)*step(.025,panel.y)*step(panel.y,.975);
    col=mix(vec3(.115,.12,.125)+.24*bars,vec3(.74,.73,.68),rim)*mix(1.,.5,e);
  }else if(k==20.){
    // 小室の縦型端末。映像の内容は写真で判読できず、暗い画面とする。
    float fres=pow(1.-abs(dot(N,V)),4.);
    col=vec3(.030,.026,.034)+vec3(.075,.018,.027)*smoothstep(.35,1.,panel.y)+.3*fres;
  }else if(k==21.){
    col=base*(.70+.24*abs(N.y)+.1*grit.g)*mix(1.,.55,e);
  }
  else if(k==23.){
    // 小室。戸口寄りの丸い天井灯が床と壁を照らす。
    vec3 to=vec3(-3.3,2.40,-19.15)-Q;float far=dot(to,to);
    float fall=(.25+.75*abs(dot(N,normalize(to))))/(.55+far*.62);
    col=base*(.24+2.05*fall)*mix(vec3(1.),vec3(1.05,.98,.88),.6)*(.92+.16*grit.g);
  }else if(k==24.){
    // 庇の鏡面の枠。真下の斜路、脇の植え込み、赤い外壁、空を映す。
    vec3 d=reflect(-V,N);
    vec3 seen;
    if(d.y>-.02)seen=atmosphere(vec3(${f(pose.c)}*d.x+${f(pose.s)}*d.z,max(.02,d.y),-${f(pose.s)}*d.x+${f(pose.c)}*d.z));
    else{
      float down=-Q.y/d.y,ew=d.x>0.?(2.09-Q.x)/max(.0001,d.x):1e4,sw=d.z<0.?-Q.z/min(-.0001,d.z):1e4;
      vec3 q=Q+d*down;float lit=mix(.95,.34,e);
      vec3 crimson=vec3(.62,.055,.10)*lit;
      float bush=cloud15(q.xz*2.4);
      vec3 plants=mix(vec3(.07,.085,.05),vec3(.27,.31,.17),smoothstep(.34,.66,bush))*lit;
      seen=q.x>-.1&&q.x<2.2&&q.z<11.9?crimson:q.x<-.1&&q.x>-5.?plants:vec3(.46,.46,.47)*lit;
      if(ew>.0&&ew<down&&Q.z+d.z*ew<6.04)seen=crimson*.8;
      if(sw>.0&&sw<down&&Q.x+d.x*sw<0.&&Q.x+d.x*sw>-1.6)seen=crimson*.8;
    }
    float seam=line15(fract(Q.z/2.1+.13)-.5,.0012);
    // 磨き仕上げのわずかな曇りで、映り込みは少し灰に寄る。
    seen=mix(seen,vec3(dot(seen,vec3(.3,.55,.15))),.38);
    col=base*seen*.92*(1.-.5*seam)+.05;
  }else if(k==34.){
    // 塗り壁の細かい凹凸。
    float skin=noise15(face*92.)*(1.-smoothstep(.25,1.1,length(fwidth(face*92.))));
    col=base*light15(Q,N,e)*(.93+.08*grit.g+.07*skin);
  }else if(k==35.){
    float north=step(.65,abs(N.z));
    vec2 p=vec2(mix(Q.z,Q.x,north),Q.y);
    float edge=north>.5?arch15(vec2(p.x-${f((shop.niche.a+shop.niche.b)/2)},p.y),${f((shop.niche.b-shop.niche.a)/2)},${f(shop.niche.top)},${f(shop.niche.r)})
      :arch15(vec2(p.x-${f((shop.arch.a+shop.arch.b)/2)},p.y),${f((shop.arch.b-shop.arch.a)/2)},${f(shop.arch.top)},${f(shop.arch.r)});
    col=slate15(p,max(0.,edge));
  }else if(k==36.){
    col=sheet15(Q.xy);
  }else if(k==37.){
    // 印刷物。地の色ごと文字の画像から読み、外形の外は抜く。
    vec4 ink=texture2D(s15Print,panel);
    if(ink.a<.5)discard;
    col=ink.rgb/max(.5,ink.a)*base*min(vec3(1.),light15(Q,N,e)*1.22);
  }else if(k==38.){
    // 磨いた金属の切文字。向かいの赤い壁と外の明るさを映す。
    if(texture2D(s15Print,panel).a<.42)discard;
    float band=smoothstep(.10,.36,noise15(Q.zy*vec2(5.3,1.7)+V.xz*2.3+5.));
    col=mix(vec3(.47,.045,.06),vec3(.90,.87,.84),band)*mix(1.,.55,e);
  }else if(k==39.){
    // 銅色の腰板。縦の細かい磨き目。
    float hair=noise15(vec2((Q.x+Q.z)*420.,Q.y*3.))*(1.-smoothstep(.3,1.3,length(fwidth(Q.xz*420.))));
    float glow=pow(max(0.,1.-abs(dot(N,V))),2.);
    vec3 r=reflect(-V,N);
    // 向かいの赤い壁と明るい床が、ぼやけて縦に映る。
    float soft=smoothstep(.25,.75,noise15(vec2(r.x*3.1+Q.x*1.3,2.)+r.z));
    col=base*light15(Q,N,e)*(.80+.28*soft+.07*(hair-.5))+(glow+.22*soft)*vec3(.21,.075,.085)*(.55+.45*smoothstep(.1,.8,Q.y));
  }else if(k==40.){
    // 店内の床。0.6m角の石目タイル。
    vec2 tile=floor(Q.xz/.6),at=fract(Q.xz/.6);
    float n=cloud15(Q.xz*1.9+tile*3.7),joint=max(line15(min(at.x,1.-at.x)*.6,.0014),line15(min(at.y,1.-at.y)*.6,.0014));
    col=mix(vec3(.49,.44,.42),vec3(.70,.645,.61),n)*(.95+.08*hash15(tile))*light15(Q,N,e)*(1.-.32*joint)*(.95+.1*grit.g);
    col+=vec3(.11,.012,.018)*pow(1.-max(0.,V.y),3.);
  }else if(k==41.){
    // 店内の品と設え。
    col=base*light15(Q,N,e)*(.80+.24*abs(N.y)+.05*abs(N.x));
  }else if(k==42.){
    // 冷蔵の陳列台。青白い灯に、横に渡した針金の棚が浮く。
    float wire=line15(fract(panel.y*3.)-.5,.03),post=line15(fract(panel.x*22.)-.5,.05);
    col=vec3(.012,.022,.034)+vec3(.07,.22,.34)*pow(panel.y,2.)+vec3(.42,.50,.54)*(wire+.35*post*step(.30,fract(panel.y*3.))*step(fract(panel.y*3.),.52));
  }
  gl_FragColor=vec4(haze(col,P),1.);
 }`
const glass=`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 N=normalize(cross(dFdx(Q),dFdy(Q))),V=normalize(local15(cameraPosition)-Q);
  if(dot(N,V)<0.)N=-N;
  float e=max(night,smoothstep(.12,.89,after)),k=floor(paint.w+.5);
  float edge=pow(1.-abs(dot(N,V)),4.);
  vec3 r=reflect(-V,N);
  vec3 world=vec3(${f(pose.c)}*r.x+${f(pose.s)}*r.z,abs(r.y),-${f(pose.s)}*r.x+${f(pose.c)}*r.z);
  vec3 col=atmosphere(world);float alpha;
  if(k==30.){
    // 水膜。両縁ほど泡が濃く、中央は薄い流れ。
    float foam=water15(Q.xz*vec2(.92,.62)+vec2(0.,time*.22));
    float rim=exp(-min(Q.x,2.09-Q.x)*19.);
    vec3 drop=mix(vec3(.73,.82,.91),vec3(.20,.23,.29),e);
    col=mix(col*.8,drop,.35+.5*foam);
    alpha=.10+.17*foam+.38*rim*(.5+.5*foam)+.38*edge;
  }else if(k==33.){
    // 消灯中だけ見える映写機の光。薄い霧の中で、根元ほど明るい。
    float side=1.-pow(abs(panel.x*2.-1.),2.),off=1.-glow15();
    float grainy=.62+.38*noise15(vec2(panel.x*7.+paint.x,panel.y*2.-time*.05));
    col=paint.rgb/255.;alpha=off*side*grainy*.46*exp(-panel.y*2.0)*smoothstep(0.,.03,panel.y);
  }else if(k==32.){
    vec4 ink=texture2D(s15Print,panel);
    float soft=ink.a;for(int i=0;i<6;i++){float a=float(i)*1.0472;soft+=texture2D(s15Print,panel+vec2(cos(a),sin(a))*.0032).a;}
    col=vec3(.05,.055,.06);alpha=soft*.040;
  }else if(k==34.){
    // 店内の硝子棚。空は映らず、小口だけが濃い。
    alpha=.17+.42*edge;
    col=paint.rgb/255.*(1.+.55*edge);
  }else{
    alpha=.10+.48*edge;
    col=mix(paint.rgb/255.,col,.45+.5*edge);
  }
  gl_FragColor=vec4(haze(col,P),alpha);
 }`
const vertex=`
 attribute vec4 finish;
 varying vec3 P,Q;
 varying vec2 panel;
 varying vec4 paint;
 void main(){
  Q=position;panel=uv;paint=finish;
  P=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
export function finishes(light,letters,etched){
 const uniforms={...light.uniforms,s15Print:{value:letters},s15Etch:{value:etched}}
 const solid=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:air+common+shows+store+main,side:T.DoubleSide})
 const clear=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:air+common+shows+glass,side:T.DoubleSide,transparent:true,depthWrite:false})
 clear.forceSinglePass=true
 return {solid,clear}
}
