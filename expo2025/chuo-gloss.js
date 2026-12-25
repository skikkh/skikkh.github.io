import * as T from './lib/three.module.min.js'

// 中央線の全材質。画像を使わず、区域ごとの断面（天井・壁・床と線状の灯り）から
// 照度と映り込みを計算する。見る位置に応じて動く反射が得られ、環境画像も目地の画像も要らない。
// プログラムは 不透明・両面・ガラス・印刷 の4本だけを全区域で共用する。
const common=`
 uniform int zone;
 uniform vec3 origin;
 uniform float travel;
 uniform vec4 show,cabin;
 uniform vec4 rail;
 varying vec3 at;
 varying vec3 nrm;
 varying vec2 st;
 flat varying vec4 dye;
 flat varying vec4 kind;
 const vec3 W=vec3(1.,.965,.915);
 const vec3 G=vec3(.012,1.,.36);
 // 線状灯の映り。中心の細い山に、離れても残る弱い裾を足す。
 float strip(float d,float w,float b){float v=w*w+b*b,q=d*d/v;return w*inversesqrt(v)*(.86*exp(-q)+.10/(1.+q));}
 float band(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
 float every(float x,float p){return x-p*floor(x/p+.5);}
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 // 面から見た無限長の線状灯。離れるほど距離に反比例して弱まる。灯りの続く向きに直角な面へも3割ほど届く。
 float ray(vec2 d,vec2 n){return max(dot(d,n)+(.05+.3*sqrt(max(1.-dot(n,n),0.)))*length(d),0.)/(dot(d,d)+.008);}
 float pole(vec2 d,vec3 n,float h){
   float q=dot(d,d)+.012,l=sqrt(q);
   return 1.4*max(dot(d,n.xz),0.)/q+max(n.y,0.)*(1./l-inversesqrt(q+h*h));
 }
 vec3 around(vec3 n,vec3 side,vec3 up,vec3 down){return mix(side,n.y>0.?up:down,n.y*n.y);}
 // 視線の先が壁か天井・床か。荒い面ほど入隅の境をぼかす。
 float corner(float ty,float tz,float s){return smoothstep(-s-.003,s+.003,(ty-tz)/(ty+tz));}

 // 隧道の灯りは17mごと。駅の区域では駅の原点からの位置で同じ灯りを数える。
 float way(vec3 p){return zone==0?p.x-2.5:zone==1?p.x+1.5:p.x+travel-2.5;}
 // 0 夢洲ホーム ／ 1 コスモスクエアホーム（車両の外側も駅の座標で同じ式を使う）
 float reach(vec3 p){return 1.-smoothstep(0.,9.,abs(p.x)-(zone==1?60.:78.));}
 vec3 tunnelLight(vec3 p,vec3 n){
   float k=every(way(p),17.),s=p.z<0.?-1.:1.;
   vec3 d=vec3(-k,2.2-p.y,s*6.54+1.9-p.z);
   return vec3(.016,.017,.018)+W*1.5*max(dot(d,n)+.2*length(d),0.)/(pow(dot(d,d),1.5)+.2);
 }
 vec3 light0(vec3 p,vec3 n){
   vec3 e=vec3(0.);
   // 大きい昇降口のまわりでは、線状灯・柱の灯り・門形の灯りがそれぞれ切れる。
   vec3 on=1.-smoothstep(vec3(-.5,-2.3,3.7),vec3(3.5,-.7,5.3),p.xxx)*(1.-smoothstep(vec3(14.,15.7,15.7),vec3(18.,17.3,17.3),p.xxx));
   float k=every(p.x+52.5,6.);
   for(int i=0;i<2;i++){
     float s=i==0?-1.:1.;
     e+=W*1.12*on.x*ray(vec2(3.93-p.y,s*1.68-p.z),n.yz);
     e+=W*1.05*ray(vec2(3.95-p.y,s*4.54-p.z),n.yz);
     e+=G*.17*ray(vec2(1.68-p.y,s*8.14-p.z),n.yz);
     e+=W*.42*on.y*smoothstep(-.03,.06,1.96-s*p.z)*pole(vec2(-k,s*1.96-p.z),n,3.8);
   }
   e+=W*.9*on.z*ray(vec2(3.87-p.y,-k),n.yx)*(1.-smoothstep(1.6,3.2,abs(p.z)));
   float c=1.-smoothstep(1.6,4.4,abs(p.z));
   return e+around(n,vec3(.075,.074,.073)+.04*c,vec3(.095,.093,.09)+.06*c,vec3(.07,.066,.06)+.13*c);
 }
 vec3 light1(vec3 p,vec3 n){
   vec3 e=vec3(0.);
   for(int i=0;i<2;i++){
     float s=i==0?-1.:1.,k=every(p.x+(s>0.?0.:1.5),3.);
     e+=W*1.05*ray(vec2(3.975-p.y,s*4.6-p.z),n.yz);
     e+=W*.62*ray(vec2(3.98-p.y,-k),n.yx)*(1.-smoothstep(1.1,3.1,abs(s*p.z-1.75)));
   }
   return e+around(n,vec3(.27,.259,.241),vec3(.36,.35,.33),vec3(.22,.205,.186));
 }
 vec3 seen0(vec3 p,vec3 r,float s){
   float side=r.z<0.?-1.:1.,pit=abs(p.z)>5.06?1.1:0.;
   float ty=r.y>0.?max(3.97-p.y,.02)/max(r.y,1e-3):max(p.y+pit,.02)/max(-r.y,1e-3);
   float tz=max(8.19-p.z*side,.02)/max(abs(r.z),1e-3),t=min(ty,tz),w=corner(ty,tz,s);
   vec3 o=vec3(0.);
   if(w>0.){
     vec3 h=p+r*tz;float b=s*tz+.01;
     o=vec3(.017,.018,.02)+.032*exp(-3.*(h.y-2.6)*(h.y-2.6));
     o+=G*7.*strip(h.y-1.68,.052,b)*(1.-smoothstep(70.,82.,abs(h.x)))+G*.10*exp(-3.*abs(h.y-1.68));
     o+=vec3(.05)*strip(every(h.x,3.2),.02,b);
     o*=w;
   }
   if(w<1.){
     vec3 h=p+r*ty,c;float b=s*ty+.01,a=abs(h.z),k=every(h.x+52.5,6.);
     if(r.y>0.){
       // 中央の折り面、その縁の平らな帯、外側の暗い条板。大きい昇降口の範囲は全体が暗い。
       float g=1.-band(h.x,1.5,16.,b);
       c=mix(vec3(.018,.02,.021),mix(vec3(.17,.16,.155),vec3(.36,.34,.31),1.-smoothstep(1.26-b,1.26+b,a)),(1.-smoothstep(1.69-b,1.69+b,a))*g);
       c+=G*.12*band(a,2.4,4.4,.5+b);
       c=mix(c,vec3(.15,.15,.147),band(a,4.6,5.0,b));
       c+=W*(11.*g*strip(a-1.68,.034,b)+10.*strip(a-4.54,.036,b));
       c+=W*9.*strip(k,.03,b)*(1.-smoothstep(1.97-b,1.97+b,a))*(1.-band(h.x,4.5,16.5,b));
     }else{
       c=mix(vec3(.045,.044,.045),vec3(.26,.235,.205),1.-smoothstep(2.58-b,2.58+b,a));
       c=mix(c,vec3(.36,.26,.02),band(a,3.98,4.29,b));
       c*=1.-.9*smoothstep(4.95-b,5.05+b,a);
     }
     o+=c*(1.-w);
   }
   // 折り面は灯具より高い位置にあるため、下向きの視線でも灯りを拾う。
   if(p.y>3.94&&r.y<0.){float t2=(p.y-3.93)/max(-r.y,1e-3),d=abs(p.z+r.z*t2)-1.68;o=o*.62+W*(9.*strip(d,.036,s*t2+.012)+2.4*strip(d,.036,.42*t2+.03));}
   // 車両、可動柵、柱。手前にあるものから順に視線を遮る。
   float tc=(5.14-p.z*side)/max(abs(r.z),1e-3);
   if(tc>.03&&tc<t){
     vec3 q=p+r*tc;float c=s*tc+.01;
     float body=rail.z*step(0.,rail.y*side)*(1.-smoothstep(56.-c,56.+c,abs(q.x-rail.x)))*band(q.y,.0,2.5,c);
     float win=band(q.y,1.02,1.75,c)*band(abs(every(q.x-rail.x-9.35,4.5)),0.,.7,c);
     o=mix(o,mix(vec3(.17,.175,.178),vec3(.10,.115,.115),win),body);
     float gate=band(q.y,-.1,1.36,c)*step(abs(q.x),57.8);
     o=mix(o,vec3(.022,.023,.025),gate);
     o+=vec3(.12)*strip(q.y-1.36,.03,c)*step(abs(q.x),57.8);
   }
   float tp=(1.96-p.z*side)/max(abs(r.z),1e-3);
   if(tp>0.&&tp<t){
     vec3 q=p+r*tp;float c=s*tp+.008,u=every(q.x+52.5,6.);
     o=mix(o,vec3(.035),(1.-smoothstep(.4-c,.4+c,abs(u)))*(1.-smoothstep(3.8,4.,q.y)));
     o+=W*9.*strip(u,.033,c)*band(q.y,.12,3.86,c)*(1.-band(q.x,-1.5,16.5,c));
   }
   return o;
 }
 vec3 seen1(vec3 p,vec3 r,float s){
   float side=r.z<0.?-1.:1.,pit=abs(p.z)>5.06?1.1:0.;
   float ty=r.y>0.?max(4.-p.y,.02)/max(r.y,1e-3):max(p.y+pit,.02)/max(-r.y,1e-3);
   float tz=max(8.19-p.z*side,.02)/max(abs(r.z),1e-3),t=min(ty,tz),w=corner(ty,tz,s);
   vec3 o=vec3(0.);
   if(w>0.){
     vec3 h=p+r*tz;float b=s*tz+.01;
     o=vec3(.30,.285,.255)*(.6+.4*smoothstep(-1.,2.,h.y))*(1.-.35*strip(every(h.y,.9),.012,b))*w;
   }
   if(w<1.){
     vec3 h=p+r*ty,c;float b=s*ty+.01,a=abs(h.z);
     if(r.y>0.){
       c=mix(vec3(.035),vec3(.29,.272,.245),1.-smoothstep(5.03-b,5.03+b,a));
       c+=W*9.*strip(every(h.x+(h.z<0.?1.5:0.),3.),.045,b)*band(a,.5,3.,b);
       c+=W*10.*strip(a-4.6,.044,b);
     }else{
       c=mix(vec3(.21,.195,.178),vec3(.62,.45,.02),band(a,3.98,4.29,b));
       c*=1.-.85*smoothstep(4.95-b,5.05+b,a);
     }
     o+=c*(1.-w);
   }
   float tc=(5.14-p.z*side)/max(abs(r.z),1e-3);
   if(tc>.03&&tc<t){
     vec3 q=p+r*tc;float c=s*tc+.01;
     float body=rail.z*step(0.,rail.y*side)*(1.-smoothstep(56.-c,56.+c,abs(q.x-rail.x)))*band(q.y,.0,2.5,c);
     o=mix(o,vec3(.30,.305,.305),body);
     o=mix(o,vec3(.36,.355,.335),band(q.y,-.1,1.36,c)*step(abs(q.x),57.8));
   }
   float tp=(2.36-p.z*side)/max(abs(r.z),1e-3);
   if(tp>0.&&tp<t){
     vec3 q=p+r*tp;float c=s*tp+.008;
     o=mix(o,vec3(.46,.455,.44),1.-smoothstep(.3-c,.3+c,abs(every(q.x+52.5,6.))));
   }
   return o;
 }
 vec3 seen5(vec3 p,vec3 r,float s){
   float c=p.z<0.?-6.54:6.54,side=r.z<0.?-1.:1.;
   float ty=r.y>0.?max(3.9-p.y,.02)/max(r.y,1e-3):max(p.y+1.15,.02)/max(-r.y,1e-3);
   float tz=max(2.7-(p.z-c)*side,.02)/max(abs(r.z),1e-3),t=min(ty,tz);
   vec3 h=p+r*t;float b=s*t+.02;
   return vec3(.012,.013,.014)+(side>0.?W*7.*strip(h.y-2.2,.06,b)*strip(every(way(h),17.),.5,b):vec3(0.));
 }

 // 2 車内。灯りは吊手棒の内側にある2本。車外の光は窓の高さだけに差す。
 vec3 light2(vec3 p,vec3 n){
   vec3 e=vec3(0.);
   // 灯りのすぐ脇にある吊手の輪などが1画素だけ白く飛ばないよう、近さによる明るさに上限を置く。
   for(int i=0;i<2;i++)e+=vec3(.985,1.,.99)*1.02*min(ray(vec2(2.15-p.y,(i==0?-.535:.535)-p.z),n.yz),1.1);
   float a=abs(p.z),out1=smoothstep(.2,1.25,a)*band(p.y,.3,1.7,.35);
   float k=every(way(p),17.);
   e+=W*cabin.x*out1*exp(-.35*k*k)*step(0.,p.z)*.55;
   e+=vec3(.14,.15,.145)*cabin.y*out1;
   vec3 c=around(n,vec3(.30,.302,.297),vec3(.27,.27,.267),vec3(.21,.21,.206));
   // 座席の下、荷棚の上、床と壁の入隅は光が回らない。
   c*=1.-.5*smoothstep(.62,1.05,a)*smoothstep(.42,.1,p.y);
   float cab=1.-.90*smoothstep(54.5,54.62,abs(p.x));
   return (e*(1.-.75*smoothstep(.72,.95,a)*smoothstep(.40,.22,p.y))+c)*cab;
 }
 vec3 seen2(vec3 p,vec3 r,float s){
   float side=r.z<0.?-1.:1.;
   float ty=r.y>0.?max(2.18-p.y,.01)/max(r.y,1e-3):max(p.y,.01)/max(-r.y,1e-3);
   float tz=max(1.29-p.z*side,.01)/max(abs(r.z),1e-3),w=corner(ty,tz,s);
   vec3 o=vec3(0.);
   if(w>0.){
     vec3 h=p+r*tz;float b=s*tz+.006,u=abs(every(h.x,4.5));
     o=mix(vec3(.50,.50,.49),vec3(.05,.055,.055),band(h.y,1.02,1.76,b)*band(u,0.,.72,b));
     o=mix(o,abs(h.x+9.35)<9.?vec3(.06,.063,.068):vec3(.13,.21,.11),band(h.y,.42,.92,b+.09)*band(u,0.,1.12,b+.07));
     o=mix(o,vec3(.05),smoothstep(1.78-b,1.84+b,h.y));
     o*=w;
   }
   if(w<1.){
     vec3 h=p+r*ty,c;float b=s*ty+.006,a=abs(h.z);
     if(r.y>0.){
       c=mix(vec3(.12,.122,.124),vec3(.02),1.-smoothstep(.21-b,.25+b,a));
       c=mix(c,vec3(.045),smoothstep(.66-b,.72+b,a));
       c+=vec3(1.,1.,.985)*10.*strip(a-.535,.046,b)*(1.-.9*strip(every(h.x,2.25),.03,b));
     }else c=mix(vec3(.19,.187,.19),vec3(.07),smoothstep(.55-b,1.1+b,a));
     o+=c*(1.-w);
   }
   return o;
 }
 // 3 夢洲改札階。折り面の天井と縦の線状灯。show は壁と柱の色が移り変わる演出。
 vec3 light3(vec3 p,vec3 n){
   vec3 e=vec3(0.);
   float k=every(p.x+70.,6.),v=k<0.?k+6.:k-6.;
   e+=W*1.5*(ray(vec2(3.98-p.y,-k),n.yx)+ray(vec2(3.98-p.y,-v),n.yx));
   for(int i=0;i<2;i++)e+=W*.34*pole(vec2(-k,(i==0?-8.4:8.4)-p.z),n,3.9);
   e+=show.rgb*.6*ray(vec2(3.74-p.y,63.97-p.x),n.yx);
   return e+around(n,vec3(.17,.166,.16),vec3(.25,.244,.236),vec3(.15,.143,.135));
 }
 vec3 seen3(vec3 p,vec3 r,float s){
   float side=r.z<0.?-1.:1.;
   float ty=r.y>0.?max(4.35-p.y,.02)/max(r.y,1e-3):max(p.y,.02)/max(-r.y,1e-3);
   float tz=max(8.6-p.z*side,.02)/max(abs(r.z),1e-3),t=min(ty,tz);
   vec3 h=p+r*t,o;
   float b=s*t+.012,a=abs(h.z),k=every(h.x+70.,6.);
   if(tz<ty){
     o=vec3(.05,.053,.06)+W*8.*strip(k,.034,b)*step(h.y,4.)+vec3(.02,.09,.42)*band(h.y,.75,3.7,b)*step(3.7,h.x)*step(h.x,58.7)*step(0.,side)*.5;
   }else if(r.y>0.){
     o=vec3(.25,.222,.20)*(.8+.2*cos(h.x*2.094))+W*9.*strip(k,.038,b);
   }else o=mix(vec3(.30,.272,.245),vec3(.05),smoothstep(4.7-b,7.1+b,a))+W*.7*strip(k,.018,b);
   // 灯りの線より高い折り面は、下向きの視線でも灯りを拾う。
   if(p.y>4.02&&r.y<0.){float t2=(p.y-3.99)/max(-r.y,1e-3),d=every(p.x+r.x*t2+70.,6.);o=o*.8+W*(8.*strip(d,.036,s*t2+.012)+1.2*strip(d,.036,.4*t2+.03));}
   // 改札の上の表示が天井と床へ長く映る。
   if(abs(r.x)>.01){float tx=(63.97-p.x)/r.x;if(tx>0.&&tx<60.){vec3 q=p+r*tx;o+=show.rgb*1.8*band(q.y,3.45,4.02,s*tx+.03)*band(q.z,-8.,8.,s*tx+.05);}}
   return o;
 }
 // 4 コスモスクエアの中間階と改札階
 vec3 light4(vec3 p,vec3 n){
   vec3 e=vec3(0.);
   for(int i=0;i<2;i++)e+=W*.95*ray(vec2(4.30-p.y,(i==0?-2.44:2.44)-p.z),n.yz);
   return e+around(n,vec3(.31,.30,.28),vec3(.36,.35,.335),vec3(.28,.262,.24));
 }
 vec3 seen4(vec3 p,vec3 r,float s){
   float side=r.z<0.?-1.:1.;
   float ty=r.y>0.?max(4.3-p.y,.02)/max(r.y,1e-3):max(p.y,.02)/max(-r.y,1e-3);
   float tz=max(4.6-p.z*side,.02)/max(abs(r.z),1e-3),t=min(ty,tz);
   vec3 h=p+r*t;
   float b=s*t+.012,a=abs(h.z);
   if(tz<ty)return vec3(.44,.42,.375);
   return r.y>0.?vec3(.46,.45,.43)+W*8.*strip(a-2.44,.055,b):vec3(.31,.30,.28);
 }
 // 6 夢洲の地上階。大屋根から入る空の光は時刻で弱まる。
 vec3 light6(vec3 p,vec3 n){
   vec3 e=W*.7*(ray(vec2(5.-p.y,-4.54-p.z),n.yz)+ray(vec2(5.-p.y,4.54-p.z),n.yz));
   return e+show.w*around(n,vec3(.52,.55,.60),vec3(1.02,1.06,1.12),vec3(.36,.36,.355))+around(n,vec3(.15),vec3(.18),vec3(.14));
 }
 vec3 seen6(vec3 p,vec3 r,float s){
   return mix(vec3(.30,.30,.295),mix(vec3(.13,.14,.17),vec3(.95,1.05,1.2),show.w),smoothstep(-.12-s,.42+s,r.y));
 }
 // 7 昇降路。上階からの光が奥まで届き、下ほど暗い。
 vec3 light7(vec3 p,vec3 n){
   float u=smoothstep(-.5,6.5,p.y);
   vec3 e=W*.5*ray(vec2(max(9.7-p.y,3.2),-p.z),n.yz);
   return e+around(n,vec3(.17,.17,.172)+.14*u,vec3(.34,.335,.33)+.24*u,vec3(.10,.098,.095)+.08*u);
 }
 vec3 seen7(vec3 p,vec3 r,float s){
   float u=smoothstep(-.5,6.5,p.y),h=(5.+.6*(5.76-min(p.y,5.76)))/max(abs(r.y),.05);
   vec3 o=mix(vec3(.10,.10,.103)+.16*u,vec3(.05),smoothstep(.0+s,-.4-s,r.y));
   if(r.y>0.)o=mix(o,vec3(.42,.415,.405),smoothstep(.25-s,.7+s,r.y))+W*7.*strip(every(p.x+r.x*h,3.),.05,s*h+.01)*smoothstep(.1,.35,r.y);
   return o;
 }
 vec3 light(vec3 p,vec3 n){
   if(zone<2){
     float w=reach(p);
     vec3 e=w>0.?(zone==0?light0(p,n):light1(p,n)):vec3(0.);
     float a=abs(p.z),deep=smoothstep(.1,-.95,p.y)*smoothstep(4.9,5.15,a);
     float under=rail.z*step(0.,rail.y*p.z)*(1.-smoothstep(55.,57.5,abs(p.x-rail.x)))*band(a,5.15,7.95,.12);
     e*=1.-deep*(.62+.26*under);
     return w<1.?mix(tunnelLight(p,n),e,w):e;
   }
   if(zone==2)return light2(p,n);
   if(zone==3)return light3(p,n);
   if(zone==4)return light4(p,n);
   if(zone==6)return light6(p,n);
   if(zone==7)return light7(p,n);
   return tunnelLight(p,n);
 }
 vec3 seen(vec3 p,vec3 r,float s){
   if(zone<2){
     float w=reach(p);
     vec3 o=w>0.?(zone==0?seen0(p,r,s):seen1(p,r,s)):vec3(0.);
     return w<1.?mix(seen5(p,r,s),o,w):o;
   }
   if(zone==2)return seen2(p,r,s);
   if(zone==3)return seen3(p,r,s);
   if(zone==4)return seen4(p,r,s);
   if(zone==6)return seen6(p,r,s);
   if(zone==7)return seen7(p,r,s);
   return seen5(p,r,s);
 }
 // 荒い面に映る周囲の平均。区域の上・横・下の明るさだけを使う。
 vec3 mean(vec3 r){
   vec3 side=vec3(.055,.056,.058),up=vec3(.20,.195,.19),down=vec3(.13,.12,.105);
   if(zone==1){side=vec3(.23,.22,.20);up=vec3(.38,.37,.345);down=vec3(.16,.15,.136);}
   else if(zone==2){side=vec3(.27,.274,.27);up=vec3(.36,.365,.36);down=vec3(.12,.119,.12);}
   else if(zone==3){side=vec3(.11,.11,.115);up=vec3(.30,.27,.245);down=vec3(.21,.192,.175);}
   else if(zone==4){side=vec3(.36,.345,.31);up=vec3(.52,.51,.49);down=vec3(.23,.22,.205);}
   else if(zone==5){side=vec3(.02);up=vec3(.018);down=vec3(.012);}
   else if(zone>5){side=vec3(.20,.20,.205);up=vec3(.34,.34,.345);down=vec3(.12);}
   return around(r,side,up,down);
 }
 // f は1画素の中で映る向きが変わる幅。細い棒の光が破線にならないよう、その分だけ広げて映す。
 vec3 echo(vec3 p,vec3 r,float s,float f){
   float k=smoothstep(.05,.26,s);
   return k>.995?mean(r):mix(seen(p,r,min(.7,s+f)),mean(r),k);
 }
 // 明るい灯りは白へ、暗部は締まる現像。以後の合成は表示の範囲だけで扱う。
 vec3 tone(vec3 c){
   c*=zone==0?1.14:zone==1?1.02:zone==2?.69:zone==5?1.5:zone<5?1.06:1.2;
   return clamp(c*(2.35*c+.045)/(c*(2.25*c+.66)+.10),0.,1.);
 }
 vec3 veil(vec3 c){return mix(c,vec3(.0024,.003,.0036),smoothstep(88.,207.,distance(at+origin,cameraPosition)));}
`
// 動く部品の番号（grain.x の32の位）: 1・2 側扉の左右、3 貫通扉、4 前照灯、5 尾灯、6 車側灯、7 可動柵の扉。
// 模様31は戸閉め表示灯。箱の縁の値250以上は踏段で、250・251 水平部の上り下り、252以降 傾斜部。
const vertex=`
 uniform vec3 origin;
 uniform vec4 slide,signal;
 uniform vec2 belt;
 attribute vec4 tint,grain;
 varying vec3 at;
 varying vec3 nrm;
 varying vec2 st;
 flat varying vec4 dye;
 flat varying vec4 kind;
 #ifdef SOLID
  varying vec3 rim;
  flat varying vec3 half3,face,ax,ay;
 #endif
 #ifdef PRINT
  attribute vec4 cell;
 #endif
 #ifdef MIRROR
  varying vec4 flat2;
 #endif
 float every(float x,float p){return x-p*floor(x/p+.5);}
 void main(){
   mat4 m=modelMatrix;
   #ifdef USE_INSTANCING
    m=m*instanceMatrix;
   #endif
   vec3 a=m[0].xyz,b=m[1].xyz,c=m[2].xyz;
   vec3 l=max(vec3(length(a),length(b),length(c)),1e-6);
   vec4 w=m*vec4(position,1.);
   float part=floor(grain.x*255./32.+.01);
   if(part>.5){
     // slide は 扉の開き・乗り場の側・列車の中心z・車内の人のx。停車側の扉だけを左右へ送る。
     if(part<2.5){if((w.z-slide.z)*slide.y<0.)w.xyz+=modelMatrix[0].xyz*(part<1.5?-slide.x:slide.x);}
     else if(part<3.5){
       float u=clamp((1.72-abs(.424+18.7*floor((w.x-.424)/18.7+.5)-slide.w))/1.18,0.,1.);
       w.z+=.952*u*u*(3.-2.*u);
     }else if(part>6.5&&(w.z-origin.z)*slide.y>0.){
       // 最寄りの乗降口の中心から外側へ、車両の扉と同時に開く。
       float u=every(m[3].x-origin.x-9.35,18.7);
       w.x+=sign(every(u-2.25,4.5))*2.*slide.x;
     }
   }
   float walk=grain.w*255.-249.5;
   if(walk>0.){
     float u=mod(floor(walk),2.)<.5?belt.x:belt.y;
     w.x+=.304*u;
     if(walk>2.)w.y+=(walk>4.?.1846154:.1745455)*u;
   }
   nrm=a*(normal.x/(l.x*l.x))+b*(normal.y/(l.y*l.y))+c*(normal.z/(l.z*l.z));
   #ifdef SOLID
    rim=position*l;half3=.5*l;face=normal;ax=a/l.x;ay=b/l.y;
   #endif
   at=w.xyz-origin;
   st=uv;
   #ifdef PRINT
    st=mix(cell.xy,cell.zw,uv);
   #endif
   vec3 q=tint.rgb;
   dye=vec4(mix(q/12.92,pow((q+.055)/1.055,vec3(2.4)),step(.04045,q)),tint.a*255.);
   kind=vec4(grain.x*255.-part*32.,grain.yzw*255.);
   if(walk>0.)kind.w=0.;
   if(kind.x>30.5){kind.x=0.;dye=(w.z-origin.z)*slide.y>0.?signal:vec4(.0103,.0159,.0144,60.);}
   // 進む側だけ前照灯、後ろは尾灯。消えた尾灯は暗いレンズ、消えた前照灯は尾灯の赤に染まる。
   if(part>5.5&&part<6.5){if(!(slide.x>.004&&(w.z-slide.z)*slide.y<0.))dye=vec4(.16,.012,.01,14.);}
   else if(part>3.5&&part<5.5&&(part<4.5)!=(modelMatrix[0].x*slide.y<0.))dye=part<4.5?vec4(.50,.012,.007,207.):vec4(.03,.031,.034,9.);
   gl_Position=projectionMatrix*viewMatrix*w;
   #ifdef MIRROR
    flat2=gl_Position;
   #endif
 }`
// 模様は画素より細かくなると平均の濃さに寄せる。遠くの床や天井がちらつかない。
const patterns=`
 varying vec3 rim;
 flat varying vec3 half3,face,ax,ay;
 float seam(float x,float p,float w){
   float f=fwidth(x)+1e-5,d=max(w,f);
   float c=(1.-smoothstep(.5*(d-f),.5*(d+f),abs(every(x,p))))*w/d;
   return mix(c,w/p,clamp(2.*f/p-.5,0.,1.));
 }
 // a から b までの帯が、幅 w の画素を覆う割合。
 float span(float x,float a,float b,float w){return clamp((min(b,x+.5*w)-max(a,x-.5*w))/w,0.,1.);}
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
 }
 void grainy(inout vec3 base,inout float rough,inout vec3 n,vec3 g){
   int id=int(kind.x+.5);
   vec3 b=abs(g);
   bool lie=b.y>.72;
   vec2 q=lie?at.xz:b.z>b.x?at.xy:at.zy;
   vec3 U=!lie&&b.z<=b.x?vec3(0.,0.,1.):vec3(1.,0.,0.),V=lie?vec3(0.,0.,1.):vec3(0.,1.,0.);
   vec2 f=fwidth(q)+1e-5;
   float px=max(f.x,f.y);
   if(id<=2){
     // 1 暗い目地の大判 ／ 2 明るい目地のタイル。a,b は2cm単位の割付。
     vec2 p=max(kind.yz,1.)*.02;
     // コスモスクエアの壁は、実写では目地の太さがはっきり分かる。
     float w=!lie&&(zone==1||zone==4)?.013:.0045,j=1.-(1.-seam(q.x,p.x,w))*(1.-seam(q.y,p.y,w));
     vec2 c=floor(q/p+.5);
     float v=hash(c+7.3),k=1.-smoothstep(.15,.5,max(px/p.x,px/p.y));
     base*=1.+(v-.5)*.09*k;
     base*=1.+.10*(noise(q*2.3)-.5)+.08*(noise(q*31.)-.5)*(1.-smoothstep(.008,.03,px));
     base=id==1?base*(1.-.72*j):mix(base,vec3(.30,.295,.285),j*.8);
     rough=min(1.,rough+.3*j+.09*(noise(q*5.+c)-.5));
     n=normalize(n+(U*(hash(c+1.7)-.5)+V*(hash(c+4.1)-.5))*.0065*k);
     // 夢洲の柱の根元どうしを結ぶ細い見切り
     if(zone==0&&lie){float m=seam(q.x+52.5,6.,.034)*step(abs(q.y),1.97);base=mix(base,vec3(.10,.095,.088),m*.85);rough+=.2*m;}
     // 夢洲の改札階では、天井から壁へ続く灯りの線が床も横切る。
     if(zone==3&&lie)base=mix(base,vec3(2.3,1.95,2.15),seam(q.x+70.,6.,.034)*step(q.x,57.));
   }else if(id<=4){
     // 3 x方向に続く条板 ／ 4 直交する条板。a は5mm単位の幅、b は1mm単位の溝。
     float p=kind.y*.005,w=kind.z*.001,x=id==3?q.y:q.x;
     vec3 A=id==3?V:U;
     float k=1.-smoothstep(.12,.45,(id==3?f.y:f.x)/p),c=floor(x/p+.5);
     float j=seam(x+.5*p,p,w);
     base*=(1.-.86*j)*(1.+.10*(hash(vec2(c,3.))-.5)*k);
     n=normalize(n+A*(every(x,p)/p*.10+(hash(vec2(c,9.))-.5)*.035)*k);
   }else if(id==5){
     // 5 ホーム柱の細かな凹凸
     vec2 c=vec2(atan(g.x,g.z)*.33,at.y);
     float k=1.-smoothstep(.0012,.007,max(fwidth(at.y),.25*px));
     float m=noise(c*330.)*.5+noise(c*vec2(150.,118.)+7.)*.5,l=noise(c*vec2(17.,11.));
     base*=.70+.60*mix(.5,m,k)+.20*(l-.5)+.12*(noise(c*3.1)-.5);
     rough=clamp(rough+.16*(m-.5)*k+.10*(l-.5),.05,1.);
     n=normalize(n+(vec3(g.z,0.,-g.x)*(noise(c*330.+31.)-.5)+vec3(0.,1.,0.)*(m-.5))*.10*k);
   }else if(id<=8){
     // 6 点状 ／ 7 x方向の線状 ／ 8 z方向の線状。30cm角の点字ブロック。
     vec2 c=q+.15,o=vec2(0.);
     float k=1.-smoothstep(.006,.024,px),top=0.;
     if(id==6){
       vec2 u=vec2(every(c.x-.03,.06),every(c.y-.03,.06));
       float r=length(u);
       o=r>1e-4?u/r*band(r,.0062,.0112,.0008):vec2(0.);top=1.-smoothstep(.006,.0115,r);
     }else{
       float l=id==7?c.x:c.y,m=id==7?c.y:c.x;
       float u=every(m-.0375,.075),e=abs(every(l-.15,.3));
       float s=1.-smoothstep(.130,.138,e);
       float y=sign(u)*band(abs(u),.0085,.0135,.0008)*s;
       o=id==7?vec2(0.,y):vec2(y,0.);top=(1.-smoothstep(.008,.0138,abs(u)))*s;
     }
     float j=1.-(1.-seam(c.x,.3,.003))*(1.-seam(c.y,.3,.003));
     base*=mix(.97,.88+.16*top,k)*(1.-.5*j)*(1.+.10*(noise(q*3.1)-.5));
     n=normalize(n+(U*o.x+V*o.y)*.95*k);
   }else if(id==9){
     // 9 車内の床。約34cmの濃淡と細かな滑り止め。
     vec2 c=floor(q/.34);
     float v=mod(c.x+c.y,2.),w=hash(c+2.7),k=1.-smoothstep(.0015,.005,px);
     base*=.90+.13*v+.24*(w-.5);
     vec2 u=vec2(q.x+q.y,q.x-q.y)*150.;
     float m=sin(u.x*6.2832*.5)*sin(u.y*6.2832*.5);
     base*=1.+.09*m*k+.05*(noise(q*300.)-.5)*k;
     n=normalize(n+(U*cos(u.x*3.14)+V*cos(u.y*3.14))*.045*k);
     rough+=.05*(noise(q*8.)-.5);
   }else if(id==10){
     // 10 小孔。a は0.5mm単位の間隔、b は孔の割合。
     float p=kind.y*.0005,r=kind.z/255.*.5;
     vec2 c=q/p;c.x+=.5*mod(floor(c.y),2.);
     float k=smoothstep(.25,.7,px/p),d=length(fract(c)-.5);
     float hole=1.-smoothstep(r-px/p*.5-.03,r+px/p*.5+.03,d);
     base*=1.-.9*mix(hole,3.14*r*r,k);
   }else if(id==11){
     // 11 座席の織地。白い小さな点が並ぶ。法線の長さに縫い目の陰りを持たせてある。
     vec2 u=st*vec2(21.,26.);
     float k=1.-smoothstep(.10,.45,max(fwidth(u.x),fwidth(u.y)));
     vec2 c=u;c.x+=.5*mod(floor(c.y),2.);
     float d=length((fract(c)-.5)*vec2(1.,.9));
     float w=sin(st.x*690.)*sin(st.y*640.),kk=1.-smoothstep(.0006,.002,px);
     base*=.93+.10*w*kk;
     base=mix(base,base*1.18+.05,(1.-smoothstep(.16,.27,d))*k*.55+.05*(1.-k));
     n=normalize(n+(vec3(.05)*w)*kk);
     base*=clamp(length(nrm),.3,1.);
   }else if(id==12){
     // 12 車体の外板。わずかな歪みが線状灯の映りを揺らす。
     float m=noise(vec2(at.x*.62,at.y*2.1)),l=noise(vec2(at.x*2.6,at.y*5.));
     n=normalize(n+U*(m-.5)*.012+V*((m-.5)*.020+(l-.5)*.006));
     rough+=.05*(l-.5);
   }else if(id==13){
     // 13 隧道と道床の打放し。縦の染みと砂粒。
     float m=noise(q*vec2(1.1,.35)),l=noise(q*vec2(7.,5.)),k=1.-smoothstep(.01,.05,px);
     base*=.62+.42*m+.26*(l-.5)+.22*(noise(q*47.)-.5)*k;
     rough+=.12*(l-.5);
   }else if(id==15){
     // 15 荷棚の斜め模様。a は5mm単位の間隔。
     float u=(q.x+abs(q.y))/(kind.y*.005),w=fwidth(u);
     float t=abs(fract(u)-.5)*2.;
     base*=mix(.36,1.,mix(smoothstep(.5-w,.5+w,t),.5,smoothstep(.35,1.1,w)));
   }else if(id==16){
     // 16 長孔の並ぶ板。a は横、b は縦の間隔（1mm単位）。
     vec2 p=kind.yz*.001,c=q/p;c.x+=.5*mod(floor(c.y),2.);
     vec2 d=abs(fract(c)-.5),w=fwidth(c)+1e-4;
     float hole=(1.-smoothstep(.34-w.x,.34+w.x,d.x))*(1.-smoothstep(.26-w.y,.26+w.y,d.y));
     base*=1.-.88*mix(hole,.35,smoothstep(.3,.9,max(w.x,w.y)));
   }else if(id==18){
     // 18 階段の踏面。前の縁に金属の角と滑り止めの帯。a は横の目地（2cm単位）、b は前の向き（1 −x、2 +x）。
     float e=half3.x+(kind.z>1.5?-rim.x:rim.x),t=half3.y-rim.y,w=fwidth(e)+1e-5,h=fwidth(t)+1e-5;
     vec2 c=floor(q/vec2(.3,kind.y*.02)+.5);
     base*=1.+(hash(c+3.1)-.5)*.08+.10*(noise(q*2.3)-.5)+.08*(noise(q*31.)-.5)*(1.-smoothstep(.008,.03,px));
     base=mix(base,vec3(.30,.295,.285),.6*seam(lie?q.y:q.x,kind.y*.02,.0045));
     if(lie){
       float mat=span(e,.012,.052,w);
       base=mix(base,vec3(.026)*(1.-.55*seam(e-.017,.010,.0025)),mat);rough=mix(rough,.62,mat);
     }else base*=.62;
     float lip=lie?span(e,0.,.012,w):b.x>.72?span(t,0.,.012,h):0.;
     base=mix(base,vec3(.46,.455,.44),lip);rough=mix(rough,.34,lip);
   }else if(id==19){
     // 19 踏段。縦の溝と黄色い縁取り。前の縁は踏板の小口と蹴込の上端に続けて見える。b=1 は蹴込。
     float e=half3.x+rim.x,s=half3.z-abs(rim.z),t=half3.y-rim.y;
     base*=1.-.62*seam(rim.z,.009,.0042);
     float edge=lie?max(span(e,0.,.024,fwidth(e)+1e-5),span(s,0.,.024,fwidth(s)+1e-5)):kind.z<.5?1.:span(t,0.,.006,fwidth(t)+1e-5);
     base=mix(base,vec3(.76,.40,.022),edge*(b.z>.72?0.:1.));
   }else if(id==20){
     // 20 側扉の内張り。窓の縁に黒いゴム、明るい帯、細い黒線を重ねる。st は板の中の位置（m）。
     vec2 d=abs(st-vec2(0.,1.233))-vec2(.0965,.428);
     float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.098,w=fwidth(e)+1e-5;
     float ink=span(e,-.05,.0095,w)+span(e,.0195,.026,w);
     base=mix(base*(1.+.3*span(e,.0095,.0195,w)),vec3(.0075,.0086,.0103),ink);rough=mix(rough,.42,ink);
   }else if(id==21){
     // 21 客室の天井中央。両脇に濃い灰色の桟とつまみ、間の溝の奥（7.5cm上）に送風機の箱と横棒、手前に細い縦棒。
     vec3 e=normalize(cameraPosition-origin-at);
     vec2 r=q+e.xz/min(e.y,-.05)*.075,w=fwidth(r)+1e-5;
     float a=abs(q.y),u=every(r.x,.42),deep=span(abs(r.y),-1.,.104,w.y),wide=span(abs(r.y),-1.,.078,w.y);
     vec3 c=mix(vec3(.004),vec3(.125,.126,.127),wide*span(u,-.066,.062,w.x));
     c=mix(c,vec3(.10)*(1.-.8*seam(r.y,.012,.006)),wide*span(u,.062,.140,w.x));
     c=mix(c,vec3(.40),wide*(span(u,-.112,-.105,w.x)+span(u,.157,.164,w.x)));
     c=mix(vec3(.012),c,deep);
     c=mix(c,vec3(.27),seam(q.y+.017,.034,.0045)*span(a,-1.,.094,f.y));
     vec3 rail=mix(base,vec3(.02),span(a,.106,.111,f.y)+span(a,.150,.153,f.y));
     float knob=length(vec2(every(q.x+(q.y>0.?.21:0.),.42),a-.130));
     rail=mix(rail,vec3(.010),1.-smoothstep(.010-px,.010+px,knob));
     float pit=span(a,-1.,.106,f.y);
     base=mix(rail,c,pit);rough=mix(rough,.8,pit);
   }else if(id==22){
     // 22 ホーム縁の反射板。灯具の影になる下側ほど暗い。
     base*=mix(.26,1.,smoothstep(3.40,3.93,at.y));
   }else if(id==14){
     // 14 縦の筋がある金属や塗装
     float k=1.-smoothstep(.002,.008,px),m=noise(vec2(q.x*260.,q.y*3.))-.5;
     base*=1.+.10*m*k;
     n=normalize(n+U*m*.05*k);
   }
 }`
const solid=`
 // 不透明な面の alpha には光のにじむ強さを入れ、合成側だけが読む。
 void main(){
   vec3 base=dye.rgb,g=normalize(nrm);
   #ifdef DOUBLE_SIDED
    if(!gl_FrontFacing)g=-g;
   #endif
   if(dye.a>200.){
     gl_FragColor=vec4(veil(tone(base*(dye.a-200.)*.12)),(dye.a-200.)/55.);
     #include <colorspace_fragment>
     return;
   }
   float metal=step(99.5,dye.a),rough=fract(dye.a*.01+.0001);
   vec3 n=g;
   // 箱の縁を数mmだけ丸めた法線。細い光が角に乗る。
   if(kind.w>.5){
     vec3 d=half3-abs(rim)+abs(face)*9.,f=fwidth(rim)*1.1+1e-5;
     float r=kind.w*.0004;
     vec3 R=max(vec3(r),f),t=clamp(1.-d/R,0.,1.)*sqrt(clamp(r/R,0.,1.));
     vec3 o=face+sign(rim)*t*.85;
     n=normalize(ax*o.x+ay*o.y+cross(ax,ay)*o.z);
     if(dot(n,g)<0.)n=g;
   }
   float turn=length(fwidth(n));
   if(kind.x>.5)grainy(base,rough,n,g);
   vec3 v=normalize(cameraPosition-origin-at);
   // 輪郭の1画素だけが強く光って破線にならないよう、斜めの反射も画素の幅で平均する。
   float nv=abs(dot(n,v))+.02+.5*turn;
   rough=clamp(rough,.03,1.);
   vec3 F0=mix(vec3(abs(kind.x-9.)<.5?.27:.04),base,metal);
   vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-min(nv,1.),5.);
   vec3 c=base*(1.-metal)*(1.-F.g*.6)*light(at,n);
   c+=F*echo(at,reflect(-v,n),rough*rough*1.05+.002,.8*turn)*(1.-.45*rough*(1.-metal));
   if(metal>.5)c+=base*mix(.05,.62,rough)*light(at,n);
   gl_FragColor=vec4(veil(tone(c)),0.);
   #include <colorspace_fragment>
 }`
const glass=`
 #ifdef MIRROR
  uniform sampler2D mirror;
  uniform vec3 axis;
  uniform float planePos,amount;
  varying vec4 flat2;
 #endif
 void main(){
   vec3 n=normalize(nrm);
   vec3 v=normalize(cameraPosition-origin-at);
   if(dot(n,v)<0.)n=-n;
   float f=.042+.958*pow(1.-min(1.,abs(dot(n,v))+.01),5.),a=dye.a/255.;
   int id=int(kind.x+.5);
   if(id==17){
     // 袖仕切りの白い点の印刷。上へ行くほど小さい。
     vec2 u=st*vec2(64.,116.);
     float k=max(fwidth(u.x),fwidth(u.y));
     u.x+=.5*mod(floor(u.y),2.);
     float r=mix(.37,.12,smoothstep(.05,.95,st.y)),d=length(fract(u)-.5);
     float dot1=mix(1.-smoothstep(r-.5*k-.04,r+.5*k+.04,d),3.14*r*r,smoothstep(.3,.8,k));
     a=.035+.66*dot1;
   }
   vec3 c=dye.rgb*light(at,n)*a,o=seen(at,reflect(-v,n),.004)*f;
   #ifdef MIRROR
    // 視線の先の一面だけは、実際の車内やホームを鏡映した像を重ねる。
    float valid=amount*(1.-smoothstep(.035,.09,abs(dot(at+origin,axis)-planePos)));
    vec2 uv=flat2.xy/flat2.w*.5+.5;
    uv.x=1.-uv.x;
    vec2 e=vec2(.0011,.0014);
    vec3 back=.25*(texture2D(mirror,uv+e).rgb+texture2D(mirror,uv-e).rgb+texture2D(mirror,uv+vec2(e.x,-e.y)).rgb+texture2D(mirror,uv+vec2(-e.x,e.y)).rgb);
    float k=min(1.,f*1.9+.035);
    float b=clamp(a+mix(f,k,valid),0.,1.);
    gl_FragColor=vec4(veil((tone((c+o*(1.-valid))/max(b,.001))+back*valid*k/max(b,.001))),b);
   #else
    a=clamp(a+f,0.,1.);
    gl_FragColor=vec4(veil(tone((c+o)/max(a,.001))),a);
   #endif
   #include <colorspace_fragment>
 }`
const print=`
 uniform sampler2D map;
 void main(){
   vec4 ink=texture2D(map,st);
   #ifdef DECAL
    if(ink.a<.02)discard;
    ink.rgb=vec3(1.);
   #else
    ink.a=dye.a>200.?.09:0.;
   #endif
   vec3 n=normalize(nrm),v=normalize(cameraPosition-origin-at),c=ink.rgb*dye.rgb;
   float nv=abs(dot(n,v))+.02;
   float f=.04+.55*pow(1.-min(nv,1.),5.);
   // 発光面は表示そのままの明るさ、印刷面は駅や車内の灯りで見せる。保護面の映りは両方に重ねる。
   vec3 o=dye.a>200.?c*(dye.a-200.)*.02:tone(c*light(at,n));
   o+=tone(seen(at,reflect(-v,n),.012+.0004*kind.y)*f)*(dye.a>200.?.30:.8);
   gl_FragColor=vec4(veil(o),ink.a);
   #include <colorspace_fragment>
 }`

export function finishes(){
 // travel 走行位置、show 演出や窓外の光、rail 停車中の車両（ずれ・側・有無）、signal 戸閉め表示灯、belt 踏段の送り
 const mirror={mirror:{value:null},axis:{value:new T.Vector3(0,0,1)},planePos:{value:0},amount:{value:0}}
 const shared={travel:{value:0},show:{value:new T.Vector4(0,0,0,1)},cabin:{value:new T.Vector4()},rail:{value:new T.Vector4(0,-1,1,0)},slide:{value:new T.Vector4(0,-1,-6.54,1e4)},
   signal:{value:new T.Vector4(.0103,.0159,.0144,60)},belt:{value:new T.Vector2()}}
 const zones=new Map(),mats=new Set()
 function area(name,zone=0){
   if(!zones.has(name))zones.set(name,{zone:{value:zone},origin:{value:new T.Vector3()},kinds:new Map()})
   return zones.get(name)
 }
 function make(a,kind,map=null){
   const key=kind+(map?map.uuid:'')
   if(a.kinds.has(key))return a.kinds.get(key)
   const uniforms={zone:a.zone,origin:a.origin,travel:shared.travel,rail:shared.rail,show:shared.show,cabin:shared.cabin,slide:shared.slide,signal:shared.signal,belt:shared.belt}
   const opts={uniforms,vertexShader:vertex,fragmentShader:common}
   if(kind==='ガラス'||kind==='側窓'){
     Object.assign(opts,{transparent:true,depthWrite:false,side:kind==='側窓'?T.FrontSide:T.DoubleSide,defines:{GLASS:1}});opts.fragmentShader+=glass
     if(kind==='側窓'){opts.defines.MIRROR=1;Object.assign(uniforms,mirror)}
   }else if(kind==='印刷'||kind==='転写'){
     uniforms.map={value:map};opts.defines={PRINT:1}
     if(kind==='転写'){opts.defines.DECAL=1;Object.assign(opts,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})}
     opts.fragmentShader+=print
   }else{
     opts.defines={SOLID:1};opts.side=kind==='両面'?T.DoubleSide:T.FrontSide
     opts.fragmentShader+=patterns+solid
   }
   // 透ける面は、奥にある灯りのにじみの強さを変えない。
   if(opts.transparent)Object.assign(opts,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
   const mat=new T.ShaderMaterial(opts)
   mat.forceSinglePass=true;mat.name='中央線 '+kind
   if(map)mat.map=map
   a.kinds.set(key,mat);mats.add(mat)
   return mat
 }
 return {shared,mirror,area,make,dispose(){for(const m of mats)m.dispose();mats.clear();zones.clear()}}
}
