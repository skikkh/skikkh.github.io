import {approachPaving} from './approach-paving.js'
// 会場図の区画ごとの配光。表の1行は主色・補助色・外接矩形の中心と間口・軸と奥行。
export const buildingInput=`
#ifdef FACADES
 attribute float venue;
 #ifdef LUMINOUS_SHELL
 attribute float onShell;
 uniform int shellMode;
 flat out float emitter;
 #endif
 uniform highp sampler2D optics;
 flat out vec4 lampsA,lampsB,house,axis;
 flat out float building;
#endif
`
export const receiveLight=`
#ifdef FACADES
  int row=int(venue+.5);
  lampsA=texelFetch(optics,ivec2(0,row),0);
  lampsB=texelFetch(optics,ivec2(1,row),0);
  house=texelFetch(optics,ivec2(2,row),0);
  axis=texelFetch(optics,ivec2(3,row),0);
  building=venue;
  #ifdef LUMINOUS_SHELL
  emitter=shellMode==0?0.:onShell*float(shellMode);
  #endif
#endif
`
import {kuroSurface} from './ceramic.js'
export const lighting=`
const float tau=6.283185307;
const vec3 amber=vec3(1.,.704,.389);
const vec3 ivory=vec3(1.,.907,.743);
const vec3 incandescent=vec3(1.,.802,.548);
float duration(){return max(night,smoothstep(.023,.79,after));}
float band(float p,float line,float w){
 float aa=min(.23,fwidth(p))+.012;
 return 1.-smoothstep(w,w+aa,abs(p-line));
}
float luma(vec3 c){return dot(c,vec3(.227,.687,.086));}
float spacing(float x,float d){return abs(fract(x/d+.5)-.5)*d;}
float peak(float x){return 1./(1.+x*x);}
float glow(float x){return exp(-abs(x));}
float smoothSource(float x,float w){return glow(x*x/(w*w));}
float filament(float p,float freq,float sharp){return pow(sat(.5+.5*cos(p*freq)),sharp);}
vec3 rgbLight(vec3 diffuse,vec3 additive){
 // 自発光と反射光を線形化してからエネルギーを加算。ハイライトは合成パスまでクリップしない。
 return sqrt(max(vec3(0.),diffuse*diffuse+additive*additive));
}
vec3 fillLight(vec3 p,vec3 n,vec3 base){
 vec3 at=vec3((p.xz+n.xz*.874+vec2(684.,456.))/vec2(1368.,864.),clamp((p.y+n.y*.57-.47)/3.55+.5,.5,7.5)/24.+2./3.);
 if(min(at.x,at.y)<0.||max(at.x,at.y)>1.)return base*vec3(.093,.075,.048);
 vec4 energy=texture(bounce,at)*vec4(.693,.693,.693,1.74);
 float oriented=mix(.33,1.,sat(n.y*.8+.2));
 return base*(energy.rgb*(.715-.115*n.y)+incandescent*energy.a*oriented);
}
// 会期中の同一敷材に共通の拡散色。日射、上屋、降雨、夜の照明は材質の後に評価。
// 細粒と小割は共通の基色を使い、割付・粒・凹凸で区別する。
// 日中の実写 306・312・862 と大阪市の2025年の空中写真（X 320 より西）では、区域によらず無彩色に近い灰色。細粒は小割より明るい。
const vec3 walkFine=vec3(.546,.539,.550);
const vec3 walkBlock=vec3(.501,.494,.503);
const vec3 ringFine=vec3(.663,.598,.558);
vec2 gateUV(vec2 point,bool east){
 vec2 delta=point-(east?vec2(556.63,-147.41):vec2(-589.42,-286.1));
 vec2 across=east?vec2(.7759,.6308):vec2(.83236,.55424);
 return vec2(dot(delta,across),dot(delta,vec2(across.y,-across.x)));
}
float gatePavement(vec3 p,bool east){
 vec2 uv=gateUV(p.xz,east);
 return (1.-smoothstep(73.,99.,abs(uv.x)))*smoothstep(-42.,-13.,uv.y)*(1.-smoothstep(88.,115.,uv.y));
}
vec3 wavePaving(vec3 p,vec3 original,bool east,out float roadEntry){
 roadEntry=0.;
 vec2 uv=gateUV(p.xz,east);
 float t=gatePavement(p,east);
 vec2 coord=uv/vec2(.102,.405);
 // 06OC96802A・03A、東の内側。正射補正した長目地の法線は門軸から -22.5度。
 // サイン中央とその両脇の測定域。仕上げ色・短目地のずれ量は未同定。
 vec2 inner=uv*vec2(1.,-1.);
 float insideEast=east?smoothstep(24.,26.,inner.y)*(1.-smoothstep(35.,37.,inner.y))
                    *smoothstep(-19.,-16.,inner.x)*(1.-smoothstep(11.,14.,inner.x)):0.;
 vec2 eastRows=vec2(dot(inner,vec2(.92388,-.382683)),dot(inner,vec2(.382683,.92388)))/vec2(.0753,.300);
 vec2 eastWidth=max(vec2(.002),fwidth(eastRows));
 eastRows.y+=.5*mod(floor(eastRows.x),2.);
 coord.y+=.5*mod(floor(coord.x),2.);
 vec2 a=max(vec2(.002),fwidth(coord));
 vec2 seam=abs(fract(coord+.5)-.5);
 vec2 joint=(1.-smoothstep(vec2(.003),a*.84+vec2(.016,.005),seam))*min(vec2(1.),vec2(.033,.01)/a);
 float wave=sin((uv.x+.57*uv.y)*.61+sin(uv.y*.5)*2.)*.47+.51;
 vec2 q=floor(coord);
 float grainValue=woodSeed(q),stock=woodSeed(q+14.2);
 float pale=smoothstep(.871,.956,grainValue)*smoothstep(.07,.78,wave);
 float color=mix(.894+.289*stock+.447*pale,1.058,smoothstep(.39,1.05,a.x));
 vec3 pavers=walkBlock*(color/1.058);
 pavers*=1.-.46*max(joint.x,joint.y);
 float micro=texture2D(grain,p.xz*1.08).r;
 vec3 fine=walkFine*(1.+.163*(micro-.46555));
 float local=smoothstep(-.035,.035,uv.y+(east?14.51:16.))*(1.-smoothstep(16.21,16.31,uv.y));
 // 西門内側。上屋端から排水帯まで連続する細粒面。
 if(!east&&abs(uv.x)<73.&&uv.y< -15.9)local=1.-smoothstep(20.39,20.47,-uv.y-.0014*uv.x);
 float end=1.-smoothstep((east?60.:73.),(east?62.:75.),abs(uv.x));
 vec3 stone=mix(pavers,fine,local*end);
 if(insideEast>0.){
   vec2 e=abs(fract(eastRows+.5)-.5);
   vec2 g=(1.-smoothstep(vec2(0.),eastWidth*.69+vec2(.022,.006),e))*min(vec2(1.),vec2(.037,.011)/eastWidth);
   float tintTile=mix(.894+.289*woodSeed(floor(eastRows)+14.2),1.058,smoothstep(.39,1.05,eastWidth.x));
   vec3 rowStone=walkBlock*(tintTile/1.058)*(1.+.33*(micro-.46555))*(1.-.42*max(g.x,g.y));
   stone=mix(stone,rowStone,insideEast);
   t=max(t,insideEast);
 }
 ${approachPaving}
 return mix(original,stone,t);
}
vec3 gateBoards(vec3 p,vec3 n,float d){
 bool east=p.x>0.;
 if(n.y>.41)return east?vec3(.856,.869,.867):vec3(.445,.468,.47);
 if(abs(n.y)<.154)return vec3(.557,.428,.314);
 vec2 uv=gateUV(p.xz,east);
 float span=east?119.11:146.;
 float row=east?266.:300.;
 vec2 board=(uv+vec2(span*.5,east?14.51:16.))*vec2((east?60.:73.)/span,row/(east?29.02:32.));
 vec2 cell=floor(board),at=fract(board);
 float seed=woodSeed(cell),b=woodSeed(cell+12.);
 vec2 tile=vec2(uv.x*.21+seed,(floor(b*13.)+.059+.88*at.y)/13.);
 vec2 dx=dFdx(board)*vec2(.411,.0677),dy=dFdy(board)*vec2(.411,.0677);
 vec3 timber=textureGrad(wood,tile,dx,dy).rgb;
 float knotSeed=woodSeed(cell+2.7);
 vec2 axis=(at-vec2(.15+.7*knotSeed,.31+.338*b))*vec2(13.2,1.);
 float knot=length(axis);
 float band=uv.y*211.+.63*sin(uv.x*5.+4.*b)+.47*sin(uv.y*63.);
 band+=2.81*exp(-knot*knot*5.)*sign(axis.y);
 float detail=1.-smoothstep(.16,.88,fwidth(board.y));
 float late=filteredRings(band,fwidth(band));
 float burl=(1.-smoothstep(.068,.161,knot))*step(.716,knotSeed);
 vec2 joints=min(at,1.-at);
 vec2 f=max(fwidth(board),vec2(.0001));
 vec2 slot=(1.-smoothstep(vec2(.0),vec2(.003,.021)+f*.866,joints))*min(vec2(1.),vec2(.006,.037)/f);
 vec3 value=mix(vec3(.764,.614,.434),timber*vec3(1.46,1.53,1.58),.713);
 value*=1.+detail*((seed-.5)*.162-.716*burl+(.282-late)*.178);
 value*=1.-.568*max(slot.x,slot.y);
 return value;
}
// ゲートの横桟の下向き光。光源列からの距離で床の明るさを求める。
vec3 gateGround(vec3 p,vec3 n,vec3 base,vec3 view,bool east){
 vec2 uv=gateUV(p.xz,east);
 float limit=east?59.56:73.03;
 float dist=length(max(vec2(0.),abs(uv)-vec2(limit,11.)));
 vec2 dy=vec2(uv.y)-(east?vec2(-8.58,8.55):vec2(-7.42,8.58));
 dy/=east?vec2(3.5-.0098*(clamp(-uv.x,-58.1,57.86)+2.06)):vec2(2.55,2.58);
 float pools=peak(min(abs(dy.x),abs(dy.y)));
 float q=peak(dist*.143);
 float sheen=sat(dot(reflect(-view,n),normalize(vec3(-n.x,.18,-n.z))));
 return incandescent*((.4+.68*pools)*q*base+vec3(.087,.062,.038)*peak(dist*.21)+.048*q*sheen);
}
// 6列の天井灯、両端の投光器、上部の手すり灯。柱上と足元に同じピッチの明暗を作る。
vec3 timberLight(vec3 p,vec3 n,vec3 view,vec3 base,float r,int object){
 float theta=atan(p.z,p.x)/tau;
 float dist=distance(cameraPosition,p);
 float tangential=spacing((theta*400.-.5),1.)*5.061;
 float side=spacing(r-309.45,5.185);
 float overhead=peak(length(vec2(side,tangential))*.452);
 float rim=abs(r-322.48);
 float span=peak(spacing(theta*350.,1.)*2.96);
 float trim=peak((rim-14.53)*.806);
 float fill=peak((rim-14.)*.211);
 float low=1.-smoothstep(10.9,12.4,p.y);
 if(object==1){
  float edge=1.-smoothstep(14.,25.5,rim);
  float path=.269+.326*overhead+.103*fill+.213*span*trim;
  return (base*vec3(1.,.833,.62)*path+vec3(.052,.036,.027))*edge;
 }
 vec3 reflection=reflect(-view,n);
 float upward=sat(reflection.y);
 vec3 material=base;
 float vertical=1.-abs(n.y);
 float h=p.y;
 float loft=peak((h-10.2)*.392);
 float pillar=(.211+.283*overhead+.342*loft+.097*fill);
 float rimwash=trim*(.212+.84*span)*(.27+.75*loft);
 float sheen=pow(sat(upward),9.)*(.029+.131*overhead);
 vec3 fromCeiling=(material*(pillar+rimwash)+sheen)*vec3(1.,.784,.487);
 float soffit=sat(-n.y)*(.348+.83*overhead);
 fromCeiling+=material*incandescent*soffit;
 fromCeiling+=ivory*overhead*overhead*peak((h-11.8)*2.71)*.139;
 fromCeiling+=vec3(.134,.087,.052)*peak((h-1.34)*.824)*vertical;
 float slope=spacing(theta*800.,1.)*2.54;
 float lip=peak((r-307.9)*1.23)+peak((r-337.)*1.23);
 float rail=peak(slope*1.28);
 float underRoof=1.-smoothstep(2.5,6.4,r-308.);
 float run=peak((r-309.36)*.86)+peak((r-335.69)*.86);
 float along=peak((slope-.04)*.892);
 vec3 seasonal=mix(incandescent,mix(vec3(.219,.902,1.),vec3(1.,.324,.693),.5+.5*cos(50.26*theta+time*.34)),dream*.88);
 vec3 deck=material*seasonal*(lip*(.39+.648*rail)+run*(.217+.42*along)+underRoof*.096);
 deck+=incandescent*material*(.44+.91*span)*trim*(1.-sat(n.y));
 deck+=incandescent*.106*lip*rail*peak((r-308.5)*.7);
 if(object==5)deck*=.175;
 else if(n.y<.6)deck*=.327;
 float waterline=smoothstep(207.,221.,p.z-.292*p.x);
 vec3 softWhite=vec3(1.,.797,.668);
 float wash=.44+.56*peak((h-3.17)*.238);
 float pier=peak(spacing(theta*400.,1.)*3.51);
 fromCeiling+=softWhite*waterline*vertical*(.059+.311*material)*wash*(.719+.428*span);
 fromCeiling+=softWhite*waterline*(.159+.127*span)*peak((h-5.15)*.49)*pier;
 deck+=softWhite*(.16+.41*rail)*peak((h-12.36)*3.)*waterline;
 vec3 lit=mix(deck,fromCeiling,low);
 float bandTop=peak((r-315.)*.64)*(.041+.137*dream);
 lit+=material*seasonal*bandTop;
 // 演出中、水面に面した内周側の上部に細い紫の光だけが残る
 float hush=waterline*spectacle*low;
 lit*=1.-hush*(.812+flying*.127);
 lit+=eventColor*spectacle*(.025+.104*span)*low*(1.-flying);
 if(waterline>.001&&spectacle>.5&&flying<.5&&fire<.5){
   float j=theta*400.-.5-118.;
   float extent=1.-smoothstep(17.,22.,abs(j));
   float station=clamp(3.5+(j-2.5)*.225,0.,6.999);
   vec3 light=mix(quay[int(station)],quay[int(station)+1],fract(station));
   // 舞台側から柱列へ入る光。内周を向く面と貫の下面、柱間の影を分ける。
   float depth=1.-smoothstep(310.,331.,r);
   float facing=sat(dot(-p.xz/r,n.xz));
   float wood=(.42+.48*loft+.43*overhead+.36*pier)*(.72+.29*vertical);
   float grazing=.31+.77*facing+.245*abs(n.y);
   float up=.63+.37*peak((h-5.)*.24);
   float contrast=smoothstep(.15,.38,max(max(light.r,light.g),light.b));
   float cool=smoothstep(.033,.241,light.b-light.r);
   float dyed=contrast*mix(.62,1.,cool);
   vec3 washColor=light*mix(vec3(1.),vec3(.69,1.34,1.15),cool);
   float incoming=wood*up*grazing*depth;
   lit=mix(lit,(.17-.12*dyed)*lit+washColor*(.44*wood+incoming*(.81+.74*dyed)),
     extent*waterline*(1.-smoothstep(11.46,12.18,h)));
   lit*=1.-extent*waterline*.43;
   if(time>=40.&&time<54.4){
     // 柱の根元から横架材へ、各位置で色が立ち上がる。区画間の光を補間して横に送る。
     float x=clamp(j+21.,0.,42.999);
     int a=int(x),b=a+1;
     float pulse=mix(quayCrest[a/4][a%4],quayCrest[b/4][b%4],fract(x));
     float wall=extent*waterline*(1.-smoothstep(11.46,12.18,h));
     vec3 accent=vec3(.123,.595,.87)*(.29+.65*pier+.18*overhead)*pulse;
     lit+=wall*(.26*wood+.71*incoming)*(accent+.32*washColor);
   }
 }
 if(flying>.5&&waterline>.001){
   // 客席から見た方向で、リング内周の見える範囲だけ点灯強度を参照。
   vec2 d=p.xz-vec2(-44.,104.);
   float x=576.-902.*dot(d,vec2(.95959,.28161))/max(1.,.946*dot(d,vec2(-.28161,.95959))+.325*(h-7.4));
   float j=clamp((x-94.)*.069565-.5,0.,62.999);
   float lamp=mix(innerWash[int(j)],innerWash[int(j)+1],fract(j));
   lamp*=smoothstep(82.,107.,x)*(1.-smoothstep(1001.,1024.,x));
   lit+=vec3(.668,.099,1.)*hush*lamp*peak((h-10.74)*1.237)*(.78+1.16*span);
   lit+=incandescent*waterline*low*(.24+.185*span)*(1.-lamp)*(.66+.34*material);
 }
 return lit*vec3(.806,.851,.903);
}
#ifdef FACADES
flat in vec4 lampsA,lampsB,house,axis;
flat in float building;
#ifdef LUMINOUS_SHELL
flat in float emitter;
#endif
`+kuroSurface+`
vec3 facadeLight(vec3 p,vec3 n,vec3 view,vec3 base,vec3 grit){
 int id=int(building+.5);
 float ht=max(2.,house.z);
 float y=max(0.,p.y);
 float h=sat(y/ht);
 vec2 xy=p.xz-house.xy;
 float wide=max(2.,house.w);
 vec2 along=axis.xy;
 vec2 front=vec2(-along.y,along.x);
 float u=dot(along,xy),v=dot(front,xy);
 float q=u/wide+.5;
 float angle=atan(xy.y,xy.x);
 float vertical=1.-abs(n.y);
 float wall=.066+.934*sqrt(max(.0,vertical));
 float floor=peak((y-1.8)*.38);
 float ceiling=peak((h-.881)*7.);
 float fascia=smoothstep(.29,.57,h)*(1.-smoothstep(.96,1.,h));
 float opening=filament(u,1.52,4.);
 float bar=spacing(abs(dot(along,n.xz))>(id==102?.8945:.83)?v:u,4.64);
 float north=sat(dot(front,n.xz));
 float rise=peak(bar/(.237+.154*y));
 float low=peak((y-.561)*.548);
 float lit=(.208+.91*rise)*(.45+.77*floor);
 float warm=lampsA.w;
 vec3 primary=lampsA.rgb;
 vec3 tint2=lampsB.rgb;
 int form=int(lampsB.w+.2);
 float reflectance=luma(base);
 float pale=smoothstep(.32,.86,reflectance);
 float dark=1.-smoothstep(.102,.315,reflectance);
 float chroma=max(max(base.r,base.g),base.b)-min(min(base.r,base.g),base.b);
 vec3 raw=mix(base,vec3(reflectance),.25);
 vec3 shade=vec3(.087,.112,.193);
 // 面を一様に白くせず、元の写真の明度、窓の色、庇の下かどうかに応じて照度を変える。
 vec3 paper=(.145+.808*raw)*(.82+.18*pale);
 vec3 c=primary*raw*(.052+.227*floor);
 float banding=band(y,3.63,.065)+band(h,.96,.009);
 float pane=peak((y-1.84)*.76);
 vec3 bottom=incandescent*(.12+.4*base)*(.2+.68*opening)*pane;
 if(form==0||form==1){
   c+=primary*paper*lit;
   c+=tint2*(.17+.31*base)*low*rise;
 }else if(form==2){
   float layer=.13+.68*pale+.11*filament(u,1.67,2.)+.08*filament(y,.916,2.);
   c+=mix(primary,tint2,ceiling*.57)*paper*(layer+.127)+bottom*.79;
 }else if(form==3){
   c+=primary*paper*(.072+.61*lit*floor)+bottom;
 }else if(form==4){
   float grain=filament(u,6.7,6.)*.132+.87;
   c+=primary*paper*grain*(.39+.276*lit+.29*floor+.27*pale);
   c+=tint2*(.065+.138*ceiling)*rise+bottom*.32;
 }else if(form==5||form==11||form==12){
   float pulse=.5+.5*sin(.38*time+q*2.6+h*1.44);
   vec3 colour=mix(primary,tint2,form==12?smoothstep(.175,.82,1.-h):pulse);
   float w=form==11?.045+.975*pale*pale+.19*grit.r:.25+.526*pale+.12*lit;
   c+=colour*(.163+raw)*w+bottom*.412;
   if(form==11)c+=colour*pow(pale,4.)*.25*opening;
 }else if(form==6){
   c+=primary*paper*(.152+.626*ceiling+.38*floor)+tint2*.293*banding;
 }else if(form==7){
   c+=mix(primary,tint2,.5+.5*sin(.5*time+q*5.1))*paper*(.37+.3*opening+.22*fascia);
 }else if(form==8){
   float row=peak((h-.61)*3.6);
   c+=primary*raw*(.352+.54*row+.458*rise*floor);
   c+=primary*pale*pale*(.166+.22*row)+bottom;
   c+=tint2*raw*band(h,.466,.009)*.227;
 }else if(form==9){
   c+=tint2*paper*(.641*floor+.103)+primary*paper*(h*.972)+bottom*.73;
 }else if(form==10){
   c+=primary*paper*(.581+.348*lit+.135*ceiling);
 }else if(form==13){
   c+=mix(primary,tint2,h)*paper*(.411+.598*lit+.139*opening)+bottom;
 }else{
   float layer=filament(y,1.283,21.);
   c+=incandescent*paper*(.463+.267*lit+.266*ceiling)+bottom*.45;
   c+=primary*paper*(.46*layer)+primary*layer*.151;
 }
 c*=wall;
 // 共同棟の国ごとに異なる間口
 if(id==24||id==19||id==46||id==54||id==67){
   vec3 shade=ivory;
   if(id==24){
     float s=dot(p.xz-vec2(-236.,-111.),vec2(.96,.278));
     shade=s<10.5?vec3(.719,.807,1.):s<22.5?incandescent:s<34.5?ivory:s<46.5?amber:s<58.5?vec3(1.,.565,.479):vec3(1.,.396,.217);
   }
   if(id==46){
     float s=dot(p.xz-vec2(94.,-66.),vec2(.98,-.2));
     shade=s<19.?vec3(1.,.62,.29):s<36.?vec3(1.,.852,.781):s<55.?vec3(.637,.811,1.):ivory;
   }
   if(id==67)shade=p.x>49.&&p.x<64.?vec3(.61,.81,1.):ivory;
   if(id==54)shade=p.x<273.?vec3(.461,.68,1.):p.x<281.?amber:ivory;
   if(id==19)shade=p.x> -181.?amber:ivory;
   c=mix(c,shade*paper*(.717+.586*fascia+.53*rise*floor)*wall,.738);
   c+=incandescent*raw*peak((y-3.61)*1.618)*(.283+.51*rise)*wall;
 }
 if(id==5||id==22||id==23||id==35||id==38||id==45){
   c+=raw*(.073+smoothstep(.07,.35,chroma)*.421)*fascia*wall;
   c+=ivory*pow(pale,5.)*.662*fascia*wall;
 }
 // 入口正面と上部庇。東西の門は外側から見た文字を別部材として取り付ける。
 if(id==117||id==131){
   bool east=id==117;
   vec2 b=gateUV(p.xz,east);
   float per=spacing(b.x,east?5.83:6.45);
   float rect=peak(per*.56);
   float down=sat(-n.y);
   float roof=smoothstep(4.8,6.65,y);
   float battens=spacing(b.x,.147);
   float slat=mix(.37+.42*smoothstep(.006,.027,battens),.751,smoothstep(.041,.15,fwidth(b.x)));
   c=incandescent*(.193+.664*base)*(.11+(.639+.353*rect)*down*slat+.034*floor);
   c+=incandescent*(.211+.17*rect)*roof*vertical*base;
   c+=ivory*min(.221,peak((y-(east?8.1:7.55))*12.)*.371)*vertical;
   if(y<6.)c+=incandescent*base*(.271+.38*ceiling)*wall;
   if(n.y>.75)c*=.21;
   if(y>(east?8.68:7.64))c*=.14;
 }
 // 国別の発光面。スクリーン、天井灯、木組みを一律の発光体にしない。
 if(id==52){
   float x=u+.5;
   float curtains=smoothstep(12.,25.,v)*vertical;
   vec3 tricolor=mix(vec3(.057,.141,1.),vec3(.99,.949,.914),smoothstep(-7.81,-3.12,x));
   tricolor=mix(tricolor,vec3(1.,.108,.139),smoothstep(3.52,7.72,x));
   float fringe=(.616+.44*pale)*(.72+.28*filament(u,5.64,3.));
   vec3 cloth=tricolor*fringe*(.53+.55*rise+.147*sin(h*4.));
   float stairs=smoothstep(.038,.13,base.r-base.b)*.88;
   c=mix(c*vec3(1.,.689,.384),mix(cloth,amber*raw*1.143,stairs),curtains);
   c+=ivory*pow(pale,4.)*.43*curtains+incandescent*peak((h-.93)*27.)*.29*curtains;
 }else if(id==51){
   c=paper*incandescent*(.063+.279*lit)*wall;
 }else if(id==4){
   float gauze=peak((y-11.49)*.394);
   c=base*vec3(.94,.898,.817)*(.076+.194*h+.468*gauze)*(.74+.26*vertical);
   c+=base*incandescent*(.433*peak((y-1.23)*.748)+.09*opening*floor);
 }else if(id==72){
   float led=step(1.96,y)*smoothstep(.06,.31,chroma+.19*dark)*wall;
   vec3 video=mix(lampsA.rgb,lampsB.rgb,.083+.411*smoothstep(.19,1.,sin(.13*u+.31*y-time*.86)));
   float pixels=.74+.26*filament(y,69.,1.);
   vec3 panel=mix(video,base*1.127,smoothstep(.18,.35,chroma))*(.83+.31*reflectance)*pixels;
   c=mix(incandescent*paper*(.08+.482*lit)*wall,panel,led);
 }else if(id==32){
   c=raw*incandescent*wall*(.19+.531*floor+.112*ceiling);
   #ifdef LUMINOUS_SHELL
   if(emitter>.5){
     vec3 radial=normalize(p-vec3(-288.131,7.705,-5.126));
     // S11。実写 FWaerFvVFNw 13.86・27.90秒。上の反射と下の赤を分ける。
     // 縦の光の周期は投影上の目安。遠方と輪郭では周期関数の平均に寄せる。
     float cap=smoothstep(.0,.61,radial.y);
     float a=atan(radial.z,radial.x+1e-7)*165.;
     float b=asin(clamp(radial.y,-1.,1.))*187.;
     vec2 lattice=.5+.5*cos(vec2(a,b));
     float glint=lattice.y*lattice.y*(.18+.82*lattice.x);
     float pitch=length(cameraPosition-p)/max(.19,abs(dot(radial,view)));
     float blur=smoothstep(42.,104.,pitch);
     glint=mix(glint,.22125,blur);
     vec3 red=mix(vec3(.356,.028,.008),vec3(.098,.004,.007),smoothstep(-.15,.59,radial.y));
     vec3 white=vec3(2.25,1.97,1.95)*(.22+1.65*base.r);
     c=red*(.31+1.52*base.r)+mix(vec3(.136,.01,.006),white,cap)*glint;
     c+=ivory*smoothstep(.73,.96,pale)*.726;
   }
   #endif
 }else if(id==34){
   // オランダ館。球はガラスの奥、波打つ横ルーバーと上部見切りはそれぞれ別の受光面。
   vec3 origin=vec3(-275.337,8.275,33.215);
   vec3 delta=p-origin;
   float offset=dot(delta.xz,vec2(.99712,-.07594));
   float depth=dot(delta.xz,vec2(.07594,.99712));
   vec3 pearl=vec3(.638,.599,1.167);
   float roof=smoothstep(.28,.86,abs(n.y))*smoothstep(8.66,9.07,y);
   float distanceToShell=max(.0,length(delta)-5.6);
   vec3 bounce=pearl*exp(-.43*distanceToShell)*(.044+.171*abs(dot(n,normalize(delta))));
   float lantern=exp(-.52*max(.0,abs(offset)-4.9));
   float inside=smoothstep(.62,2.87,depth);
   float rimLight=peak((y-1.15)*.24);
   vec3 lamp=vec3(1.,.783,.412)*(.223+.475*rimLight+.162*pale);
   c=(mix(lamp,pearl*.382,lantern)*(.21+.92*base)*(.52+.48*wall)*(.46+.54*inside)+bounce);
   c*=1.-.899*roof;
   #ifdef LUMINOUS_SHELL
   if(emitter>.5){
     float rim=1.-abs(dot(normalize(delta),view));
     float fold=.906+.086*reflectance+.044*grit.r;
     c=mix(pearl,vec3(.756,.698,1.09),rim*.47)*fold;
   }
   #endif
 }else if(id==39){
   float cedar=pow(sat(.22+(base.r-base.b)*2.1),.82);
   float stave=filament(u+.138*v,9.2,2.);
   c=raw*incandescent*(.243+.297*lit+.42*pale+.23*cedar)*wall;
   c+=vec3(1.,.542,.177)*(.077+.174*stave)*cedar*wall;
   c+=ivory*pale*pale*wall*.41;
 }else if(id==61){
   float f=.5+.5*u/(.5*wide);
   vec3 flag=mix(vec3(1.,.85,.105),vec3(.093,.278,.941),smoothstep(.37,.59,f));
   flag=mix(flag,vec3(1.,.134,.19),smoothstep(.65,.83,f));
   c+=paper*(.43+.31*lit)*flag*wall;
 }else if(id==31||id==33){
   vec3 flag=mix(vec3(.1,.864,.422),ivory,smoothstep(-6.,-.62,u));
   flag=mix(flag,vec3(.993,.164,.124),smoothstep(1.8,6.,u));
   c=paper*ivory*(.179+.771*lit+.21*ceiling)*wall;
   c+=flag*wall*peak(v*.07)*(.226+.157*lit)*fascia;
 }else if(id==12){
   c=tideLight(p,n,raw,view);
 }else if(id==102){
   float sunshade=filament(angle*33.,1.,3.);
   c=raw*amber*(.241+.675*rise+.387*floor+.318*sunshade)*wall;
   c+=raw*ivory*pow(pale,2.)*.305*wall;
   c+=incandescent*floor*rise*.199*wall;
 }else if(id==103){
   float a=atan(p.z-164.,p.x-383.);
   float projection=sin(a*11.+y*.31+sin(y*.61+time*.25)*1.43);
   vec3 dye=mix(vec3(.777,.204,.393),vec3(.142,.281,.735),.5+.5*projection);
   dye=mix(dye,vec3(1.,.615,.263),filament(a+sin(y*.41+time*.18)*.184,17.,5.));
   c=paper*dye*(.416+.457*pale+.293*filament(y+a*9.,1.63,2.));
   c=mix(c,raw*incandescent*1.14,smoothstep(.77,.94,h));
   c+=incandescent*peak((h-.872)*37.)*.644;
   c*=.153+.847*max(wall,sat(-n.y));
 }else if(id==98){
   vec3 blossom=mix(vec3(.324,.64,1.),vec3(1.,.113,.375),.5+.5*sin(.074*u+time*.3));
   c=paper*blossom*(.33+.67*pale+.394*filament(v+u*.554,2.25,4.))*(.4+.6*wall);
   c+=incandescent*paper*peak((y-2.)*.84)*.58;
 }else if(id==95||id==78){
   float edge=.49+.33*filament(y,1.78,7.)+.19*lit;
   vec3 canopyLight=mix(amber,lampsB.rgb,smoothstep(.16,.84,h));
   c=(.17+raw)*canopyLight*edge*(.44+.56*max(wall,sat(-n.y)));
   c+=ivory*paper*(.763*floor+.19*rise)*wall;
 }else if(id==79){
   c=vec3(.0);
 }else if(id==75){
   float rim=filament(y+.023*u,1.53,11.);
   c=ivory*paper*(.524+.532*pale)*wall+raw*amber*rim*.544;
 }else if(id==66||id==44||id==50||id==11){
   c+=amber*paper*(.512*rise+.21*lit)*wall;
   c+=incandescent*paper*(.097+.576*smoothstep(.4,.8,sat(-n.y)));
 }
 c=max(vec3(0.),c)*warm;
 if(id==63){
   float rim=peak((v-5.)*.23)*(.43+.24*peak((u+4.)*.2));
   c=base*mix(vec3(.213,.194,.182),vec3(.413,.288,.188),rim);
   c+=primary*.089*paper*floor;
 }
 if(id==11||id==13||id==15){
   vec3 k=tidePosition(p);
   if(k.z> -3.1&&k.z<52.&&abs(k.x)<27.8){
     float side=smoothstep(41.,52.,k.z)+1.-smoothstep(-3.1,4.,k.z);
     vec3 caustic=vec3(.572,.089,.021)*paper*peak((k.z-13.)*.092)*(.43+.29*rise);
     caustic+=vec3(.669,.377,.142)*paper*.25*peak((p.y-1.)*.391);
     c=mix(.154*c+caustic,c,sat(side));
   }
 }
 if(id==39)c*=vec3(.862,.804,.679);
 float e=max(c.r,max(c.g,c.b));
 c*=mix(.922,.625,smoothstep(.29,1.36,e));
 if(id==23||id==61||id==62||id==59||id==101)c*=.812;
 if(id==76||id==80||id==81)c*=.793;
 if(id==10||id==7||id==34)c*=.875;
 if(id==52)c*=.955;
 if(id==66)c*=vec3(1.,.91,.863);
 return c;
}
#endif
`
export function displayFilter(){return `
#ifdef FACADES
bool frontLED(vec3 p,vec2 n){
  vec2 d=p.xz-vec2(216.17262,-30.34924);
  vec2 a=vec2(-.9853223,.1707044);
  vec2 e=p.xz-vec2(208.711,-53.722);
  vec2 b=vec2(-.9020579,.431615);
  vec2 delta=vec2(dot(d,vec2(-a.y,a.x)),dot(e,vec2(b.y,-b.x)));
  vec2 u=vec2(dot(d,a),dot(e,b));
  return (abs(delta.x)<.024&&u.x>.001&&u.x<27.32&&abs(dot(n,a))<.048)
    || (abs(delta.y)<.024&&u.y>.001&&u.y<27.32&&abs(dot(n,b))<.048);
}
#endif
`}
