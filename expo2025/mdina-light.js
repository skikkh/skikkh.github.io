// P37 曲面LED。26秒の実景で観測した門の発光分布を、画面の弧長と高さから求める。
// アーチ、積石、飾り台、獅子は実体の入口の外に置く建築物ではない。
// ラスター画像、映像、他人のメッシュは読み込まない。再生周期は不明なので固定。
export const relief=`
float maskMd(float edge,float x,float aa){return smoothstep(edge-aa,edge+aa,x);}
float slabMd(float t,float a,float b,float aa){return maskMd(a,t,aa)*(1.-maskMd(b,t,aa));}
float seedMd(vec2 v){
 vec3 a=fract(v.xyx*vec3(.1092,.1013,.0963));
 a+=dot(a,a.yzx+32.11);
 return fract((a.x+a.y)*a.z);
}
float grainMd(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(seedMd(i),seedMd(i+vec2(1.,0.)),f.x),mix(seedMd(i+vec2(0.,1.)),seedMd(i+1.),f.x),f.y);
}
float seamMd(float p,float width,float aa){
 return (1.-smoothstep(width,width+aa,abs(p)))*min(1.,1.67*width/aa);
}
float ellipseMd(vec2 p,vec2 extent,float aa){
 return 1.-maskMd(1.,length(p/extent),aa/min(extent.x,extent.y));
}
vec3 gateMd(vec2 q,float aa){
 float x=q.x-.192,y=q.y;
 float u=abs(x);
 float large=grainMd(q*2.31)-.5;
 float mid=(grainMd(q*10.73)-.5)*(1.-smoothstep(.029,.111,aa));
 float grit=(grainMd(q*51.3)-.5)*(1.-smoothstep(.005,.032,aa));
 float sand=(.089*large+.114*mid+.122*grit*(1.-smoothstep(.004,.036,aa)));
 vec3 sunny=vec3(.995,.875,.759),warm=vec3(.823,.688,.620),shade=vec3(.342,.29,.307);
 vec3 wall=mix(shade,sunny,.421+.057*y+.255*exp(-1.64*(y-2.129)*(y-2.129))+large*.108);
 wall*=.954+.047*mid+.064*grit;
 // 外周の荒い石肌と水平の天端
 float band=slabMd(y,3.145,3.325,aa);
 wall+=.057*band-.085*seamMd(y-3.137,.021,aa);
 wall*=1.-.31*smoothstep(5.9,8.55,u);
 float lit=.78+.23*smoothstep(1.17,3.26,y);
 float side=step(0.,x);
 vec3 c=wall*(1.+sand*1.38);
 // 中央の門扉。開口は画面側のポリゴンを切り抜く。
 float yy=y-4.401;
 vec2 arc=vec2(u,max(0.,yy));
 float r=length(arc);
 float arch=1.-maskMd(1.602,r,aa);
 float gate=1.-maskMd(4.28-.038*(5.-y),u,aa);
 vec3 stone=mix(shade,sunny,.769-.16*side);
 stone*=.87+.056*large+.093*grit;
 // 目地と交互に張り出した隅石。左右の明暗の差は映像内の太陽方向に対応。
 float layer=(y-3.201)/.349;
 float offset=mod(floor(layer),2.)*.37;
 float yd=fract(layer)*.349;
 float seam=min(yd,.349-yd);
 float joint=abs(fract((u+.154+offset)/.773+.5)-.5)*.773;
 float g=min(joint,seam);
 float edge=seamMd(g,.024,aa);
 stone*=1.-edge*.402+.106*seamMd(yd-.317,.012,aa);
 stone*=.88+.091*seedMd(vec2(floor(layer),floor((u+.154+offset)/.773)));
 stone*=1.-.31*slabMd(u,1.68,1.89,aa)-(.135+.25*side)*slabMd(u,2.387,3.28,aa);
 c=mix(c,stone,gate);
 vec3 plaster=vec3(.889,.769,.672)*(.91+large*.13);
 c=mix(c,plaster,1.-maskMd(1.58,u,aa));
 vec3 trim=mix(shade,sunny,.789+.17*arc.y);
 float theta=atan(arc.y,max(.0001,arc.x));
 float join=abs(fract(theta*6.+.5)-.5);
 trim*=.94+.079*sin(theta*7.41)-.154*seamMd(join,.022,aa);
 trim*=1.-.27*seamMd(r-1.501,.022,aa)-.19*seamMd(r-1.356,.011,aa);
 trim+=vec3(.19,.166,.139)*seamMd(r-1.454,.038,aa);
 c=mix(c,trim,arch);
 c=mix(c,vec3(.34,.28,.25)*(.75+.23*large),1.-maskMd(1.233,r,aa));
 float head=ellipseMd(vec2(x,yy-1.),vec2(.196,.154),aa);
 head=max(head,slabMd(yy,.689,.969,aa)*(1.-maskMd(.22-.33*(yy-.765),u,aa)));
 // 弓形の上半分と中央の石飾り。投影面内で丸みと面取りを区別する。
 float carving=slabMd(yy,.654,1.169,aa)*(1.-maskMd(.473,abs(x),aa));
 float scallop=cos(8.0*atan(abs(x),yy-.43));
 c=mix(c,vec3(.887,.763,.68)*(.69+mid*.31+.23*scallop),carving*.63);
 c=mix(c,sunny*(.866+grit*.17+.134*scallop),head);
 c*=1.-.181*seamMd(yy-1.061,.015,aa)*head;
 c+=vec3(.072,.051,.02)*slabMd(r,1.37,1.43,aa);
 float lintel=slabMd(y,6.002,6.362,aa)*(1.-maskMd(1.15,u,aa));
 c=mix(c,warm*(.84+.062*mid+.131*smoothstep(6.123,6.175,y)),lintel);
 // 層ごとの突出量と影の境界
 float tier=(y-2.182)/.708;
 float sy=fract(tier)*.708;
 float a=abs(u-2.347),b=abs(u-3.799);
 float rim=slabMd(sy,.569,.702,aa);
 float foot=slabMd(sy,.023,.11,aa);
 float width=.353+.069*rim+.045*foot;
 float pillar=min(a,b)-width;
 float lightSide=.5+.5*(a<b?sign(2.347-u):sign(3.799-u));
 c*=1.-.386*(1.-smoothstep(.0,.215,max(pillar,0.)))*(.62+.36*side);
 vec3 pale=mix(shade,sunny,.882-.133*side);
 float shadow=.27*slabMd(sy,.362,.57,aa)+.265*slabMd(sy,.0,.033,aa);
 pale*=.998+.19*rim+.049*foot-shadow;
 pale*=1.-.205*slabMd(pillar,-.086,0.,aa)*(.4+.6*abs(lightSide-side));
 pale+=sunny*.15*seamMd(sy-.632,.012,aa);
 pale*=.95+grit*.126+.026*large;
 c=mix(c,pale,1.-maskMd(0.,pillar,aa));
 // 両側の植栽の明暗と床から照らされる壁
 float leaf=grainMd(q*4.29)+.48*grainMd(q*17.8)+.31*grit;
 float envelope=1.924+.143*sin(u*4.86)+.47*(grainMd(q.xx*1.68)-.5);
 float plant=maskMd(4.764,u+.22*mid,aa)*maskMd(y,envelope+.37*(leaf-.685),aa+.018);
 float core=abs((x-.177)-6.944);
 float post=seamMd(core,.018,aa)*slabMd(y,2.19,3.966,aa);
 post=max(post,slabMd(y,2.394,2.815,aa)*(seamMd(core-.218,.016,aa)+seamMd(y-2.718,.015,aa)*(1.-maskMd(.224,core,aa))));
 c*=1.-.331*clamp(post,0.,1.);
 c=mix(c,mix(vec3(.075,.126,.067),vec3(.382,.448,.176),clamp(.41+.53*mid+.48*grit-.26*large,0.,1.)),plant);
 // 欄干、台輪、台座
 float bx=abs(x-.044),tx=bx-2.541;
 float top=1.601-.218*(bx-2.5);
 float rail=maskMd(1.867,bx,aa)*(1.-maskMd(top,y,aa));
 float stepLine=slabMd(y,top-.137,top,aa);
 vec3 railColour=mix(warm,shade,.225+.472*side);
 c=mix(c,railColour*(.933+sand*1.46)+sunny*stepLine*.312,rail);
 float pedestal=slabMd(y,1.17,3.418,aa);
 float sw=.458+.193*clamp((2.01-y)*4.3,0.,1.);
 sw+=.174*slabMd(y,3.212,3.39,aa)+.123*slabMd(y,3.,3.173,aa)+.061*slabMd(y,1.64,1.791,aa);
 float ex=abs(tx);
 vec3 column=vec3(.943,.815,.724)*(.923-.064*side+.051*mid);
 column*=1.-.287*maskMd(.29,tx,aa)-.09*maskMd(.36,-tx,aa);
 column*=1.-.27*slabMd(y,2.764,2.927,aa);
 column+=sunny*.14*slabMd(y,3.19,3.252,aa);
 column+=sunny*.117*slabMd(y,1.711,1.805,aa);
 column*=1.-.219*seamMd(y-1.599,.029,aa)-.24*seamMd(y-1.911,.024,aa);
 column*=1.-.137*slabMd(y,3.01,3.173,aa)-.116*slabMd(y,2.96,3.01,aa);
 column*=1.-.147*seamMd(y-2.537,.009,aa)-.091*seamMd(tx-.087,.005,aa)*slabMd(y,2.528,2.96,aa);
 column+=sunny*(.12*seamMd(y-1.847,.032,aa)+.117*seamMd(y-3.369,.026,aa));
 c=mix(c,column,pedestal*(1.-maskMd(sw,ex,aa)));
 // 2体の石像の外形と盾の量感まで。認識できない紋章の細部は足さない。
 vec2 v=vec2(tx,y-3.44);
 float shield=ellipseMd(vec2(v.x+.076,v.y-.55),vec2(.259,.438),aa);
 float mane=ellipseMd(v-vec2(.024,.942),vec2(.298,.329),aa);
 float lion=max(ellipseMd(v-vec2(.202,.48),vec2(.193,.483),aa),mane);
 lion=max(lion,max(ellipseMd(v-vec2(.231,.081),vec2(.192,.097),aa),ellipseMd(v-vec2(-.208,.075),vec2(.156,.077),aa)));
 lion=max(lion,ellipseMd(vec2(v.x+.221,v.y-.782),vec2(.156,.172),aa));
 float relief=length((v-vec2(-.079,.56))/vec2(.224,.397));
 vec3 carved=mix(shade,sunny,clamp(.391-.78*tx+.347*mid+.334*grit+.164*v.y,.096,1.1));
 float headY=v.y-1.057;
 float crown=atan(v.x,headY);
 carved*=1.-.123*(.5+.5*cos(9.*crown))*mane;
 float snout=ellipseMd(vec2(v.x+.064,headY+.026),vec2(.136,.131),aa);
 carved=mix(carved,warm*(1.11-v.x*.38),snout);
 carved*=1.-.316*ellipseMd(vec2(v.x+.072,headY+.013),vec2(.063,.03),aa);
 carved+=sunny*(.093+.144*grit)*mane;
 carved=mix(carved,warm*(.701+grit*.32+mid*.233-.62*tx+.241*seamMd(relief-1.,.075,aa*2.)-.136*seamMd(relief-.794,.021,aa*1.2)),shield);
 c=mix(c,carved,max(lion,shield));
 c*=lit*(.985+.081*grit);
 c+=vec3(1.,.73,.482)*(.149*exp(-1.674*pow(abs(u-1.59),2.)-1.33*(y-5.17)*(y-5.17))+.336*exp(-3.8*(u-3.169)*(u-3.169)-1.86*(y-2.447)*(y-2.447)));
 c*=1.-.164*clamp(side,0.,1.)*slabMd(u,1.589,2.007,aa);
 return max(c,vec3(.016));
}
`
