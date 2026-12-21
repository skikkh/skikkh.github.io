// 「いのちの未来」の黒い二重膜に流れる水と二つの光の波。建物寸法は会場モデルから計算。
// 応答の経過は観察用の合成信号。会期中の大気計・水質計の測定ログは使用していない。
export const waterLight=`
float pulse(float x){return exp(-abs(x)*1.21);}
float rnd2(vec2 q){
 vec3 t=fract(q.xyx*vec3(.1031,.11369,.13787));t+=dot(t,t.yzx+23.172);
 return fract((t.x+t.y)*t.z);
}
float turbulence(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(rnd2(i),rnd2(i+vec2(1.,0.)),f.x),mix(rnd2(i+vec2(0.,1.)),rnd2(i+1.),f.x),f.y);
}
vec3 waterReading(float angle){
 float air=time*.236+sin(time*.54)*.28;
 float water=time*.142+sin(time*.173)*.52;
 float a=pow(.5+.5*cos(angle*2.+air),5.);
 float b=pow(.5+.5*cos(angle*3.-water),7.);
 vec3 temp=mix(vec3(.51,.686,1.),vec3(1.,.665,.407),.50+.48*sin(angle*3.+water*.633));
 return temp*(.324+.31*(a+b))+.61*vec3(a+b+.345*a*b);
}
vec3 poolLight(float phase){
 vec3 dawn=vec3(1.,.591,.387),lilac=vec3(.524,.472,1.),ice=vec3(.187,.808,1.);
 float t=sin(phase+.14*time)*.5+.5;
 return mix(mix(dawn,lilac,smoothstep(.0,.54,t)),ice,smoothstep(.53,1.,t));
}
float fresnelWater(vec3 v,vec3 n){return .0204+.9796*pow(1.-sat(dot(v,n)),5.);}
`
export const wallLight=waterLight+`
#ifdef FACADES
vec3 wetWall(vec3 color,vec3 n,vec3 view,vec3 base,float power,float r){
 vec2 xy=P.xz-house.xy;
 vec2 a=axis.xy;
 vec2 uv=vec2(dot(a,xy),dot(vec2(-a.y,a.x),xy));
 float h=max(.0,P.y);
 float angle=atan(uv.y,uv.x);
 float u=angle*20.554;
 float gradient=smoothstep(.0,.103,h)*(1.-smoothstep(11.3,12.14,h));
 float outdoor=smoothstep(11.3,12.42,length(uv));
 float gate=1.-smoothstep(5.28,6.38,abs(uv.x-3.7)+max(h-2.,0.)*.88);
 gate*=smoothstep(16.8,18.63,uv.y)*(1.-smoothstep(4.82,7.2,h));
 float entry=(1.-smoothstep(.0,.2,abs(uv.y-19.1)-1.9))*(1.-smoothstep(5.6,6.21,abs(uv.x-3.4)));
 float sign=1.-smoothstep(1.3,2.,h);
 float dark=max(.02,dot(base,vec3(.247,.576,.177)));
 if(h<.087)return color*.72;
 if(outdoor<.05)return color*.78;
 float liftTime=mod(time*.267,5.);
 float cascade=8.4-sqrt(max(.0,12.8-h))*4.47;
 float yTrace=cascade+time*4.65;
 float rivulet=turbulence(vec2(u*1.6,yTrace*.295));
 float sheet=turbulence(vec2(u*14.+.22*sin(yTrace*.96+u*7.),yTrace*.93));
 float spray=turbulence(vec2(u*35.+rivulet,yTrace*13.396));
 float fineLine=1.-smoothstep(.0,.37,abs(fract(u*16.+.076*sin(yTrace))-.5));
 float fleck=pow(sat(.13+.33*sheet+.62*spray),8.);
 float needle=pow(sat(sheet*1.05),4.)*fineLine;
 vec2 woven=vec2(u*25.,h*27.);
 vec2 seam=abs(fract(woven)-.5);
 float antiAlias=1.-smoothstep(.23,.78,max(fwidth(woven.x),fwidth(woven.y)));
 float mesh=1.-antiAlias*smoothstep(.25,.48,max(seam.x,seam.y))*.24;
 float unit=abs(fract(angle*13.369015+.3)-.5)*1.54;
 float rib=smoothstep(.004,.026+min(.08,.0012*r),unit);
 float variation=.093+.136*sheet+.099*rivulet;
 vec3 slope=n+vec3(-a.x,0.,-a.y)*(needle-.153)*.13;
 slope.y+=(rivulet-.57)*.059+spray*.017;
 slope=normalize(slope);
 vec3 ray=reflect(-view,slope);
 vec3 skyLight=mix(vec3(.173,.196,.214),atmosphere(ray),.73*smoothstep(.0,.412,ray.y));
 float skyTerm=.112+.603*fresnelWater(view,slope);
 vec3 fabric=base*vec3(.203,.241,.292)*(.51+.3*sheet);
 vec3 shine=vec3(1.,.891,.67)*pow(sat(dot(sun,ray)),111.)*(.154+needle*5.);
 vec3 daylight=skyLight*(skyTerm+variation*dark)+fabric+shine;
 daylight+=vec3(.799,.912,1.)*(needle*.41+.69*fleck)*(.32+.68*dark)*(1.-smoothstep(5.,56.,r));
 vec3 reading=waterReading(angle);
 float focus=exp(-unit/(.047+.131*h));
 float foot=exp(-h*.71);
 vec3 bulbs=reading*(.087+.47*focus+.179*rivulet)*(.31+.839*exp(-.25*h))*(1.-smoothstep(3.38,5.,h));
 bulbs+=vec3(.975,.659,.363)*dark*(.05+.321*exp(-abs(h-4.2)*.41));
 bulbs+=reading*(.104+.62*focus)*foot;
 bulbs+=vec3(.124,.221,.386)*(needle*.37+fleck*1.21+skyTerm*.26);
 vec3 flow=mix(daylight,bulbs,power);
 flow*=mesh*(.47+.53*rib);
 vec3 wetGlass=mix(color,flow,gradient*outdoor*.961);
 vec3 warm=vec3(1.,.462,.17)*power*pow(dark,1.51)*2.12;
 vec3 port=mix(color*1.04,vec3(.042,.044,.048),.417)+warm;
 wetGlass=mix(wetGlass,port,max(gate,sign*entry));
 if(h>11.72)wetGlass*=.63;
 return wetGlass;
}
#endif
`

// 設計者の言及は２分ごとの切替と流水、休止。段階の順序・給水量・バルブの遅れは映像からの近似。
// 上部の速度は連続した会期4Kの6面。網に沿う膜の先端が下部へ届くまで時間をずらす。
export const feed=`
float travelFromRim(float height){
 float fall=max(0.,11.87-height);
 return .775*fall+.718*(1.-exp(-.742*fall));
}
float waterSupply(float release,float angle){
 vec2 dir=vec2(cos(angle),sin(angle));
 float spreading=turbulence(3.4*dir+4.79);
 float t=mod(release-.38*spreading,480.);
 float low=.085+.397*smoothstep(.17,.74,spreading);
 float quiet=.984-.37*turbulence(5.337*dir+1.76);
 float amount=mix(low,.99,smoothstep(.0,1.161,t));
 amount=mix(amount,.0,smoothstep(120.,121.56,t));
 amount=mix(amount,quiet,smoothstep(240.,241.055,t));
 return mix(amount,low,smoothstep(360.,361.27,t));
}
`
