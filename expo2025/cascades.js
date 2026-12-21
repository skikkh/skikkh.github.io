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

// 設計者の言及は２分ごとの切替と流水、休止。段階の順序・給水量・バルブの遅れは映像からの近似。
// 上部の速度は連続した会期4Kの6面。網に沿う膜の先端が下部へ届くまで時間をずらす。
export const feed=`
float travelFromRim(float height){
 float fall=max(0.,11.87-height);
 return .818*fall+.718*(1.-exp(-.742*fall));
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

export const wallLight=waterLight+`
#ifdef FACADES
`+feed+`
// 外壁の四つの直線と四隅。近景を受信する前も同じ131本の柄、給水、流下の向きを保つ。
float lifeStrip(float az,vec2 xz){
 if(az< -2.70494||az>=2.68445)return 116.+clamp(dot(xz-vec2(3.455,59.239),vec2(.0257,-1.0061)),.0,15.);
 if(az< -2.27781)return (az+2.70494)*18.729;
 if(az< -.61167)return 8.+clamp(dot(xz-vec2(8.643,39.164),vec2(1.0017,-.097)),.0,33.);
 if(az< -.40099)return 41.+(az+.61167)*33.225;
 if(az<.73073)return 48.+clamp(dot(xz-vec2(44.993,40.56),vec2(-.2848,.9564)),.0,28.);
 if(az<1.04273)return 76.+(az-.73073)*25.641;
 if(az<2.26946)return 84.+clamp(dot(xz-vec2(30.599,71.071),vec2(-.9788,-.2339)),.0,24.);
 return 108.+(az-2.26946)*19.278;
}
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
 float az=atan(P.z-51.502,P.x-19.184);
 float band=lifeStrip(az,P.xz);
 float departure=time-travelFromRim(h-.096);
 float supply=waterSupply(departure,az);
 float lane=floor(band),x=fract(band)-.5;
 float seed=rnd2(vec2(lane,-7.310));
 float breadth=lane==111.?.311:lane==110.?.112:.093+.157*seed;
 float drape=1.-pow(abs(2.*x),1.24);
 float crestTime=departure+drape*breadth;
 float crestPhase=crestTime*(3.04+1.685*seed)+.51*turbulence(vec2(lane+120.5,crestTime*1.909))+.181*turbulence(vec2(5.*band,crestTime*4.871));
 float width=max(fwidth(band),.0001);
 float defined=1.-smoothstep(.25,.74,fwidth(crestPhase));
 float breaks=turbulence(vec2(1.36*band,crestTime*.96));
 float live=supply*defined*smoothstep(.014,.33,drape)*(.112+.882*smoothstep(.28,.807,.7*breaks+.3*seed));
 float riffle=.5+.5*cos(6.2831853*crestPhase);
 float splash=pow(riffle,4.612)*(.39+.876*turbulence(vec2(6.*band,crestTime*7.6)));

 float yTrace=4.65*crestTime;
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
 float unit=(.5-abs(x))*1.54;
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
 float sill=1.-smoothstep(.002,.022+width*.71,unit);
 flow*=mesh*(.53+.47*rib)*(.819+.181*supply);
 flow+=mix(vec3(.84,.886,.97),vec3(.087,.142,.221),power)*(.127*live*splash+.031*supply*sill);
 flow*=1.-live*.13*sin(6.2831853*crestPhase);
 vec3 filmSky=mix(vec3(.063,.076,.107),vec3(.34,.381,.469),pow(sat(dot(normalize(n.xz+vec2(.000001)),normalize(sun.xz+vec2(.000001)))),4.));
 flow+=filmSky*(.22+.671*smoothstep(4.5,11.72,h))*(1.-power)*(.25+.75*supply);
 vec3 still=mix(vec3(.019,.024,.032)+.142*filmSky,reading*(.013+.249*foot),power)*mesh*(.63+.37*rib);
 flow=mix(still,flow,smoothstep(.0,.51,supply));
 vec3 wetGlass=mix(color,flow,gradient*outdoor*.961);
 vec3 warm=vec3(1.,.462,.17)*power*pow(dark,1.51)*2.12;
 vec3 port=mix(color*1.04,vec3(.042,.044,.048),.417)+warm;
 wetGlass=mix(wetGlass,port,max(gate,sign*entry));
 if(h>11.72)wetGlass*=.63;
 return wetGlass;
}
#endif
`
