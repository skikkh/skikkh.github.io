// 3階の喫茶。会期の協会写真（Azerbaijan-06）とTravelVerseの着席写真。
// 三本は赤い実、花、両者を合わせた友好の木。生木か造花かは特定しない。
import {teaHeight,planters,tables,stools,landing} from './az-way.js'
const tau=Math.PI*2
// 昇降口の網入りガラス。針金の間隔は扉の接写から約2 cm。
export const wiredGlass=`
vec3 wired(float across,vec3 V,vec3 n){
 vec2 q=vec2(across+P.y,across-P.y)/.0213;
 vec2 d=abs(fract(q)-.5),w=fwidth(q);
 vec2 wire=clamp((d-.462+w*.5)/max(w,vec2(.001)),0.,1.)*min(vec2(1.),.076/max(w,vec2(.076)));
 vec3 R=reflect(-V,n);
 return vec3(.047,.051,.056)+.075*max(wire.x,wire.y)+vec3(.11,.108,.1)*smoothstep(-.1,.62,R.y)+.19*pow(1.-sat(dot(V,n)),3.);
}
`
const warmRoom=wiredGlass+`
uniform sampler2D teaPrint;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
 float rim=pow(1.-sat(dot(V,n)),3.),power=max(after,night);
 vec3 l=normalize(vec3(-.79,.51,.28));
 float sun=max(0.,dot(l,n)),side=max(0.,dot(vec3(.76,.65,0.),n));
 float k=.66+.36*sun+.22*side+.1*n.y;
 vec2 p=P.xz-vec2(69.757835,-234.61142);
 float u=dot(p,vec2(-.16132155,.9869019)),v=dot(p,vec2(-.9869019,-.16132155));
 float d=min(min(length(vec2(u-34.91,v+2.717))-1.68,length(vec2(u-31.348,v+5.431))-1.21),length(vec2(u-31.504,v+2.094))-1.263);
 vec3 wood=vec3(.71,.484,.314)*(.922+.066*sin(48.*u+sin(3.*v)+.48*sin(u*183.)));
 vec3 c;
 if(part<.5){
  float speckle=.022*fract(sin(dot(floor(vec2(u+v,P.y)*257.),vec2(5.86,4.22)))*319.);
  c=vec3(.886,.84,.786)+speckle;
 }else if(part<1.5){
  c=vec3(.613,.55,.499)*(.909+.032*sin(8.*u+sin(4.*v)));
  c+=vec3(.49,.29,.057)*exp(-abs(d+.24)*9.);
  k*=.84+.14*smoothstep(-.21,.25,d);
 }else if(part<2.5)c=vec3(.919,.883,.822);
 else if(part<3.5)c=wood;
 else if(part<4.5)c=vec3(.263,.179,.137);
 else if(part<5.5)c=vec3(.754,.431,.134)*(.69+.32*sin(8.*reflect(-V,n).x))+.33*rim;
 else if(part<6.5)c=vec3(.815,.077,.103);
 else if(part<7.5)c=vec3(.16,.13,.146);
 else if(part<8.5)c=vec3(.929,.888,.843)*(.835+.145*smoothstep(.07,.18,abs(sin(9.*u+11.*P.y+sin(7.*v)))));
 else if(part<9.5)c=vec3(.487,.484,.46)+.247*rim;
 else if(part<10.5)c=vec3(1.56,1.37,1.189);
 else if(part<11.5)c=vec3(.191,.13,.068);
 else if(part<12.5)c=vec3(.217,.292,.056)*(.875+.125*sin(58.*u)*cos(76.*v));
 else if(part<13.5)c=vec3(.556,.458,.302);
 else if(part<14.5)c=vec3(.142,.309,.046);
 else if(part<15.5)c=vec3(.331,.538,.073);
 else if(part<16.5)c=vec3(.494,.618,.125);
 else if(part<17.5){
  c=vec3(.734,.039,.07)*(.67+.46*sun+.18*n.y);
  c+=.39*pow(sat(dot(V,reflect(-l,n))),9.);
 }else if(part<18.5)c=vec3(.302,.047,.061);
 else if(part<20.5){
  // 花序を一つずつ切り抜く。対向する2枚の枝で横からの厚みも残す。
  float r=length(U),a=atan(U.y,U.x);
  if(r>.862+.128*cos(5.*a))discard;
  c=mix(vec3(.667,.293,.178),part<19.5?vec3(1.,.822,.756):vec3(1.,.943,.908),smoothstep(.018,.36,r));
  c*=.964+.036*cos(5.*a);
 }else{
  // 金属の色と木目は会期中の客席からの見え方。材種は未確定。
  vec3 R=reflect(-V,n);
  float slit=pow(.5+.5*cos(15.*R.x+6.*R.z+1.9*R.y),8.);
  float bounce=.205+.18*R.y+.46*smoothstep(.039,.156,abs(R.z)+.15*R.x)+.3*slit;
  float speckle=fract(sin(dot(floor(vec2(u+v,P.y)*257.),vec2(5.86,4.22)))*319.);
  if(part<21.5)c=vec3(.059,.051,.047)+.064*rim;
  else if(part<22.5){
   vec2 panel=vec2(u+v,P.y);
   float joint=.11*smoothstep(.492,.498,abs(fract(panel.x/1.246)-.5));
   c=vec3(.286,.222,.19)*(.959+.07*sin(17.*panel.x+sin(panel.y*16.))+.109*speckle-joint);
   c+=.14*exp(-length(vec2(v+6.79,P.y-8.657))*2.);
  }else if(part<23.5){
   vec2 q=vec2(v,P.y)/.0254;
   vec2 line=smoothstep(vec2(.229)-.44*fwidth(q),vec2(.229)+.44*fwidth(q),abs(fract(q)-.5));
   c=vec3(.718,.678,.604)*(.67+.315*slit+.119*R.y)*(.235+.765*max(line.x,line.y));
   c+=vec3(.97,.576,.181)*exp(-8.*abs(P.y-9.559))*pow(.5+.5*cos(6.72*(v+2.36)),4.);
  }else if(part<24.5)c=vec3(.643,.448,.253)*bounce+.162*rim+.074*slit;
  else if(part<25.5){
   float black=1.-.71*pow(.5+.5*sin(R.y*28.+sin(R.x*8.)+.5*sin(R.z*13.)),2.);
   c=vec3(.836,.876,.885)*bounce*black+.21*rim+vec3(.61,.453,.235)*slit;
  }else if(part<26.5){
   // 白いカウンターに写る不規則で分岐する灰色の筋。
   vec2 q=vec2(v+.27*u,P.y+.5*u);
   float X=3.288*q.x-2.43*q.y;
   X+=.093*sin(14.*q.y+11.*q.x)+.042*cos(28.*q.x-39.*q.y)+.018*cos(61.*q.y+88.*q.x);
   float thin=pow(abs(cos(5.34*X+.29*sin(q.x*6.73)+.5*sin(q.y*7.16))),57.);
   float vein=pow(abs(cos(1.43*X+.9*sin(q.y*5.73+.83*q.x))),83.);
   float cloud=.5+.48*sin(q.x+2.13*q.y+4.33*cos(6.*q.x-7.*q.y));
   c=vec3(.904,.904,.919)-(.067*thin+.159*vein)*cloud-.033*sin(X*.6)+.022*speckle+.077*rim;
  }else if(part<27.5)c=wired(v,V,n);
  else if(part<28.5)c=vec3(.51,.476,.43)+.03*speckle;
  else if(part<29.5)c=vec3(.06,.22,.62);
  else if(part<30.5)c=vec3(.93,.885,.72);
  else if(part<31.5)c=vec3(.8,.36,.13);
  else if(part<32.5)c=vec3(.02,.36,.31);
  else if(part<34.5)c=vec3(.224,.166,.139);
  else if(part<35.5)c=vec3(.863,.856,.831);
  else if(part<36.5)c=vec3(.758,.717,.634)*(.952+.037*speckle);
  else if(part<39.5)c=vec3(.12,.184,.206)+.112*slit;
  else if(part<44.5)c=vec3(.979,.851,.672);
  else if(part<45.5)c=vec3(.871,.445,.139)+.062*speckle;
  else if(part<46.5)c=vec3(.257,.133,.075)*(.854+.167*speckle);
  else if(part<47.5)c=vec3(.482,.147,.042)+vec3(.364,.222,.063)*slit;
  else if(part<48.5)c=vec3(.748,.038,.05);
  else if(part<49.5)c=vec3(.988,.533,.566);
  else if(part<50.5)c=vec3(.539,.681,.152);
  else if(part<51.5)c=vec3(.986,.739,.196)+vec3(.036,.14,.019)*speckle;
  else if(part<52.5){
   // 弧の法線から、向かいの黒い壁、格子の窓、白い天板と線状の照明が映る帯を置く。
   vec2 t=vec2(cos(U.x),sin(U.x))*cos(U.y);
   vec3 N=vec3(-.16132155*t.x-.9869019*t.y,sin(U.y),.9869019*t.x-.16132155*t.y);
   vec3 B=reflect(-V,N);
   vec2 A=vec2(dot(B.xz,vec2(-.16132155,.9869019)),dot(B.xz,vec2(-.9869019,-.16132155)));
   float tint=smoothstep(-.18,.34,A.y);
   float sky=.24+.64*tint+.16*B.y;
   float counter=1.-smoothstep(-.54,-.36,B.y);
   float grid=pow(.5+.5*sin(47.*A.x+17.*B.y),3.)*tint;
   float hide=1.-smoothstep(.06,.32,abs(B.y+.19));
   c=mix(vec3(.18,.166,.164),vec3(.742,.87,.955),sky)*(1.-.615*hide-.221*grid);
   c+=vec3(.392,.46,.512)*smoothstep(-.24,.263,B.y);
   c=mix(c,vec3(.8,.789,.772),counter);
   c+=pow(sat(.5+.5*cos(B.y*15.+.6)),17.)*.617+.2*pow(sat(.5+.5*cos(7.*A.x)),8.);
   c+=vec3(.883,.747,.601)*pow(sat(dot(B,normalize(vec3(.46,.66,.61)))),31.);
  }
  else if(part<53.5)c=vec3(1.27,.994,.528);
  else if(part<54.5){
   float mark=1.-smoothstep(.27,.77,texture2D(teaPrint,U).g);
   c=vec3(1.,.727,.294)*(.85+.26*bounce+.14*slit-.51*mark)+.12*rim;
  }
  else{
   vec3 artColor=texture2D(teaPrint,U).rgb;
   if(part<70.5)c=artColor;
   else{
    if(artColor.r<.129)discard;
    c=artColor*1.957;
   }
  }
  k*=.89+.12*smoothstep(7.53,9.21,P.y);
  if(part>43.5&&part<51.5||part>69.5)k*=1.17;
 }
 if(part>=12.5&&part<20.5)k*=.886+.27*smoothstep(8.38,9.82,P.y);
 // ホールの戸の上だけ、天井際の間接照明が壁を染める。
 if(part>1.5&&part<2.5&&v> -7.9&&v< -7.86)c=mix(c,vec3(1.05,.77,.42),.64*smoothstep(8.86,10.06,P.y));
 if(part<.5)c*=.957+.067*fract(sin(dot(floor(vec2(u+v,P.y)*799.),vec2(12.,58.)))*341.);
 if(part>.5&&part<1.5){
  vec2 q=vec2(u,v)/.917;
  vec2 line=1.-smoothstep(vec2(.0007),vec2(.002)+fwidth(q),abs(fract(q+.5)-.5));
  c*=.961-.154*max(line.x,line.y)+.035*fract(sin(dot(floor(q*491.),vec2(7.4,52.)))*193.);
  c+=vec3(.551,.287,.067)*exp(-abs(u-27.53)*5.)*smoothstep(-5.148,-4.991,v)*(1.-smoothstep(-1.12,-.93,v));
  c*=.68+.32*smoothstep(.11,.46,min(min(abs(v+.451),abs(u-37.311)),abs(d+.052)));
 }
 if(part>2.5&&part<3.5){
  float q=(u+.23*v+sin(10.*v+.56*sin(8.*u))*.0034)*718.;
  c=vec3(.508,.334,.204)*(.924+.039*sin(q)+.044*sin(.328*q)+.031*sin(.4*q+v*4.));
 }
 if(part>5.5&&part<6.5)c*=.899+.096*fract(sin(dot(floor(vec2(u,v)*826.),vec2(7.41,31.)))*264.);
 if(part>6.5&&part<7.5)c=vec3(.226,.153,.14)*(.88+.18*n.y)+.074*rim;

 float ac=.05;
 ac+=.094*exp(-1.4*abs(d+.9));
 ac+=.116*exp(-abs(u-26.8));
 ac+=.086*pow(abs(sin(3.61*u+v)),6.)*max(n.y,0.);
 c*=max(.6,k+ac-.046)*mix(vec3(1.,.977,.949),vec3(.932,.821,.728),power);
 c+=.042*rim;
 gl_FragColor=vec4(haze(c,P),1.);
}
`
function trees(g,lathe){
 let seed=20250918
 const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 const circle=(x,y,z,a,r)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)]
 const point=(p,q,f)=>p.map((x,i)=>x+(q[i]-x)*f)
 const twig=(a,b,r)=>{
  const at=(p,k,r)=>circle(p[0],p[1],p[2],k*tau/3,r)
  for(let k=0;k<3;k++)g.face(11,[at(a,k,r),at(a,k+1,r),at(b,k+1,r*.6),at(b,k,r*.6)])
 }
 function flower(p){
  const [x,y,z]=p,r=.034+.022*rand(),a=tau*rand()
  for(let j=0;j<2;j++){
   const at=(k,l)=>circle(x,y+l*r,z,a+j*tau/4,k*r)
   g.face(rand()<.46?19:20,[at(-1,-1),at(1,-1),at(1,1),at(-1,1)],[[-1,-1],[1,-1],[1,1],[-1,1]])
  }
 }
 function leaf(p,a){
  const [x,y,z]=p,r=.055+.061*rand(),dy=r*(rand()-.3)
  const mid=circle(x,y+dy*.63,z,a,r*.46)
  const at=d=>circle(...mid,a+tau*.25,d*r*.194)
  g.face(14+Math.floor(2.34*rand()),[p,at(1),circle(x,y+dy,z,a,r),at(-1)])
 }
 function fruit(p){
  const [x,y,z]=p,r=.026+.019*rand()
  const profile=[[-1,.21],[-.65,.82],[.07,1],[.77,.73],[1,0]]
  lathe(g,17,x,y-r,z,profile.map(([y,s])=>[y*r,s*r]),1,6)
  for(let i=0;i<4;i++)g.face(18,[circle(x,y-1.81*r,z,i*tau/4,r*.27),circle(x,y-1.81*r,z,(i+1)*tau/4,r*.27),circle(x,y-2.36*r,z,(i+.5)*tau/4,r*.32)])
 }
 function cluster(x,z,w,bloom,mix){
  const y=teaHeight+1.212
  const count=mix?16:24
  for(let i=0;i<count;i++){
   const a=(i+.3*rand())*tau/count,f=.25+.75*rand()
   const base=circle(x,y-.033,z,a,w*.14*f)
   const fork=circle(x,y+.246+.186*rand(),z,a,w*.41*f)
   const rise=mix&&!bloom?1.029:1.474
   const end=circle(x,y+rise*(.998-.36*f*f+.08*rand()),z,a,w*f)
   twig(base,fork,.016);twig(fork,end,.009)
   if(!bloom){
    for(let m=0;m<7;m++){
     const p=point(base,fork,m/7),end=circle(...p,a+2.41*m,.17+.081*rand())
     end[1]+=.185;twig(p,end,.004)
     for(let k=0;k<7;k++){
      const q=point(p,end,(k+1)/7)
      leaf(q,2.27*k);leaf(q,2.27*k+3.14)
     }
    }
   }
   for(let j=0;j<10;j++){
    const b=a+2.38*j,t=.04+.088*j
    const p=point(fork,end,t),q=circle(...point(fork,end,t+.156),b,w*(.141+.283*rand()))
    q[1]+=.119*rand();twig(p,q,.004)
    if(!bloom&&rand()<.46)fruit(point(p,q,.88))
    for(let k=0;k<7;k++){
     const s=point(p,q,.142*(k+1)),ang=b+2.39*k
     if(bloom){
      if(rand()>.18)flower(s)
     }else{
      leaf(s,ang);leaf(s,ang+Math.PI)
     }
    }
   }
  }
 }
 for(const [i,[x,z,w]]of planters.entries()){
  const y=teaHeight,r=w-.605
  // 足元の間接照明、座盤、上すぼまりの白い鉢、内側の縁と土を別に作る。
  lathe(g,10,x,y,z,[[0,w-.296],[.098,w-.296]],1,40)
  lathe(g,0,x,y,z,[[.098,w-.31],[.224,w-.19],[.32,w-.19],[.32,w-.025],[.357,w],[.43,w],[.454,w-.023],[.454,r+.117],[1.236,r],[1.24,r-.026],[1.24,r-.093],[1.198,r-.098]],1,48)
  lathe(g,11,x,y,z,[[1.201,r-.097],[1.201,0]],1,36)
  const n=Math.floor((w-.25)*tau/.47)
  for(let j=0;j<n;j++){
   const a=j*tau/n
   // 赤い角丸の座布団。背もたれ側の辺は鉢の包絡円の外に取る。
   const at=(l,h,s)=>{
    const t=tau*l/16
    const bend=q=>Math.sign(q)*Math.sqrt(Math.abs(q))
    return circle(...circle(x,y+h,z,a,w-.246+s*.187*bend(Math.cos(t))),a+tau*.25,s*.203*bend(Math.sin(t)))
   }
   for(let k=0;k<16;k++){
    const edge=(i,p)=>at(i,[.454,.481,.503][p],[.95,1,.883][p])
    for(let m=0;m<2;m++)g.face(6,[edge(k,m),edge(k+1,m),edge(k+1,m+1),edge(k,m+1)])
    g.face(6,[edge(k,2),edge(k+1,2),at(0,.51,0)])
   }
  }
  for(let j=0;j<77;j++){
   const a=j*2.4,l=Math.sqrt((j+.5)/77)*(r-.161)
   const [u,h,v]=circle(x,y+1.198,z,a,l)
   const rad=.052+.063*rand()
   lathe(g,j%8?12:13,u,h,v,[[0,rad],[rad*.64,rad*.74],[rad*1.26,0]],.74,6)
  }
  if(!i){
   cluster(x+.298,z-.16,.847,true,true)
   cluster(x-.379,z+.04,.74,false,true)
  }else cluster(x,z,i===1?.921:1.02,i===2,false)
  lathe(g,10,x,10.076,z,[[0,0],[0,.744],[.044,.758]],1,48)
 }
}

const art={"menu":[1,1,744,916],"prov":[1,923,588,383],"seal":[593,923,150,150],"k0":[750,1,254,116],"k1":[1009,1,254,116],"k2":[1268,1,254,116],"k3":[1527,1,254,116],"k4":[1786,1,254,116],"k5":[750,122,254,116],"k6":[1009,122,254,116],"k7":[1268,122,254,116],"k8":[1527,122,254,116],"k9":[1786,122,254,116],"lit":[750,248,1220,366],"end":[751,625,945,89],"book":[1703,623,280,290],"cab":[595,1081,146,211],"fire":[595,1301,146,75],"tapestry":[754,721,940,644],"rug":[1,1312,587,733],"cushion0":[596,1397,379,379],"cushion1":[981,1397,379,379],"notice":[1370,1382,313,220],"call":[1692,1381,217,203],"land0":[596,1787,717,254],"land1":[1319,1787,717,254],"clothNote":[1370,1611,125,168],"sample":[1503,1611,202,81],"sold":[1712,1611,194,119],"teapot":[1704,925,339,350]}
// 3階の室内は長窓・角の2枚の窓と格子が写った客席、入口、正面の棚から推定。
// 係員側、厨房、別の階は通行対象に含めない。
const y0=teaHeight
function picture(g,k,key,q){
 const [x,y,w,h]=art[key]
 g.face(k,q,[[0,1],[1,1],[1,0],[0,0]].map(([s,t])=>[(x+w*s)/2048,(y+h*t)/2048]))
}
// 見る側が +u にあるとき画面の右手は -v。
function poster(g,key,x,h,z,w,d,side=1,k=70){
 const q=(s,t)=>[x,h+t*d,z-s*w*side]
 picture(g,k,key,[q(-.5,0),q(.5,0),q(.5,1),q(-.5,1)])
}
function crossWall(g,key,x,h,z,w,d,side=1,k=70){
 const q=(s,t)=>[x+s*w*side,h+t*d,z]
 picture(g,k,key,[q(-.5,0),q(.5,0),q(.5,1),q(-.5,1)])
}
// 任意の四隅（見る側の左下・右下・右上・左上）に、横方向だけ切り出して張る。
export function hangTea(g,key,pts,[from,to]=[0,1]){
 const [x,y,w,h]=art[key]
 g.face(70,pts,[[from,1],[to,1],[to,0],[from,0]].map(([s,t])=>[(x+w*s)/2048,(y+h*t)/2048]))
}
function sheet(g,key,x,h,z,w,d,side=1){
 const q=(s,t)=>[x-t*d*side,h,z-s*w*side]
 picture(g,70,key,[q(-.5,-.5),q(.5,-.5),q(.5,.5),q(-.5,.5)])
}
function surround(g,G,lathe){
 const y=y0
 g.box(1,31.453,y-.084,-4.089,11.922,.084,7.364)
 g.box(2,31.453,10.117,-4.089,11.922,.069,7.364)
 g.box(2,25.56,y,-4.09,.126,2.905,7.358)
 for(const [a,b]of [[25.60,28.03],[30.75,37.412]])g.box(2,(a+b)/2,y,-7.82,b-a,2.905,.127)
 for(const [a,b]of [[25.56,25.994],[30.165,31.131],[36.83,37.412]])g.box(2,(a+b)/2,y,-.481,b-a,2.912,.101)
 for(const [a,b]of [[-6.028,-2.897],[-1.232,-.432]])g.box(2,37.359,y,(a+b)/2,.104,2.912,b-a)
 g.box(2,31.47,y,-.483,11.826,.068,.106)
 g.box(2,37.351,y,-4.108,.111,.081,7.344)
 for(const h of [.12,2.317,2.801]){
  for(const [a,b]of [[25.99,30.165],[31.131,36.83]])g.box(35,(a+b)/2,y+h,-.508,b-a,.057,.069)
  for(const a of [-7.693,-2.897])g.box(35,37.314,y+h,a+.832,.067,.057,1.665)
 }
 for(const [a,b]of [[25.99,30.165],[31.131,36.83]])for(let j=0;j<=Math.round((b-a)/1.42);j++){
  g.box(35,a+(b-a)*j/Math.round((b-a)/1.42),y+.08,-.515,.047,2.786,.066)
 }
 for(const x of [26.46,28.88,33.14,36.34]){
  g.box(2,x,10.064,-6.885,1.1,.051,.724)
  for(let j=0;j<8;j++)g.box(9,x,10.054,-7.142+j*.073,.978,.015,.012)
 }
 for(const [x,w,z]of [[27.06,2.09,-.862],[31.96,5.23,-.805],[35.85,2.32,-.805]]){
  g.box(21,x,10.057,z,w,.047,.048)
  for(let j=0;j<Math.max(1,w/1.13);j++){
   const u=x-w/2+.33+j*1.13
   lathe(g,21,u,9.917,z,[[0,.034],[.149,.037]],1,8)
   lathe(g,10,u,9.913,z,[[0,0],[0,.032]],1,8)
  }
 }
 for(const x of [28.55,31.23,33.21,36.29])for(const z of [-1.13,-4.1,-6.35]){
  lathe(g,21,x,10.1,z,[[0,0],[0,.049],[.017,.049]],1,14)
  lathe(g,10,x,10.098,z,[[0,0],[0,.026]],1,12)
 }
 // カーペット。奥の壁と長窓の吊り下げ展示は異なる柄。
 g.box(4,37.258,y+.37,-4.36,.05,2.156,1.822)
 poster(g,'rug',37.23,y+.387,-4.36,1.795,2.139,-1)
 for(const x of [28.356,29.52])g.beam(9,[x,10.105,-.727],[x,9.268,-.727],.005)
 crossWall(g,'end',28.938,9.213,-.73,1.672,.171,-1)
 crossWall(g,'tapestry',28.938,8.086,-.73,1.672,1.139,-1)
 crossWall(g,'clothNote',28.253,7.772,-.742,.259,.294,-1)
 for(let i=0;i<77;i++){
  const x=28.115+i*.021
  g.beam(2,[x,8.104,-.732],[x-.002,8.052+.01*Math.sin(i),-.735],.011)
 }
 // 3階ホール。客室側の自動扉は通れる状態。金属建具、掲示、消火設備を分離。
 g.box(36,30.16,y-.086,-9.533,5.23,.086,3.45)
 g.box(2,30.16,10.106,-9.533,5.23,.071,3.45)
 g.box(2,32.74,y,-9.533,.101,2.9,3.45)
 g.box(2,30.16,y,-11.23,5.23,2.903,.121)
 g.box(2,29.39,y+2.36,-7.814,2.79,.544,.149)
 const doorY=y+2.344
 for(const h of [y+.019,doorY])g.box(24,29.39,h,-7.812,2.744,.037,.093)
 for(const x of [28.059,29.422,30.729])g.box(24,x,y,-7.808,.044,2.346,.073)
 g.box(21,28.766,doorY-.04,-7.84,.301,.067,.09)
 g.box(21,29.422,y+.828,-7.837,.052,.261,.046)
 for(const h of [y+.911,y+1.232])g.box(25,29.422,h,-7.874,.047,.014,.022)
 g.box(21,29.414,y+2.33,-7.87,2.577,.032,.032)
 g.box(9,28.322,y+2.382,-7.863,.159,.079,.05)
 g.box(21,27.901,y+1.472,-7.901,.08,.138,.031)
 for(const z of [-7.85,-7.797])G.face(1,[[29.447,y,z],[30.7,y,z],[30.7,doorY,z],[29.447,doorY,z]])
 crossWall(g,'notice',29.877,y+1.265,-7.871,.343,.237,-1)
 g.box(2,27.903,y,-7.924,.558,1.192,.134)
 for(const x of [27.776,28.031])g.box(35,x,y+.036,-7.998,.252,1.102,.013)
 for(const x of [27.862,27.945])g.box(9,x,y+.482,-8.011,.026,.132,.026)
 g.box(6,27.771,y+1.019,-8.012,.057,.062,.018)
 crossWall(g,'cab',27.97,y+.904,-8.011,.138,.135,-1)
 poster(g,'fire',27.627,y+.543,-8.309,.153,.083)
 lathe(g,6,27.798,y,-8.324,[[0,.061],[.318,.061],[.37,.024],[.421,.018]],1,15)
 g.beam(21,[27.703,y+.412,-8.334],[27.852,y+.406,-8.323],.022)
 // 昇降口の壁は扉の三方枠だけを開ける。3階側の接写はなく、1階と同じ型とみなした。
 const liftX=27.6205,liftZ=-9.893
 for(const [a,b,h]of [[-11.258,liftZ-.514,0],[liftZ+.514,-7.808,0],[liftZ-.514,liftZ+.514,2.116]])g.box(2,27.57,y+h,(a+b)/2,.101,2.9-h,b-a)
 cafeDoor(g,(x,h,z)=>[liftX+z,y+h,liftZ-x],{leaf:2,steel:9,dark:21,pane:27,blue:29,note:30,warn:31,white:35,green:32})
 // 巾木。消火設備の箱と戸の開口を避ける。
 for(const [a,b]of [[-11.169,liftZ-.514],[liftZ+.514,-7.991]])g.box(28,27.6245,y,(a+b)/2,.008,.065,b-a)
 g.box(28,31.72,y,-7.8875,1.94,.065,.008)
 g.box(28,32.6855,y,-9.526,.008,.065,3.285)
 g.box(28,30.155,y,-11.1655,5.069,.065,.008)
 // 戸の上の天井際に下がり壁と間接照明。
 g.box(2,30.155,y+2.71,-8.05,5.069,.18,.024)
 g.box(53,30.155,y+2.858,-7.967,4.93,.012,.034)
 for(const v of [-8.796,-10.634]){
  g.box(21,30.168,10.044,v,4.691,.056,.051)
  for(let i=0;i<5;i++){
   lathe(g,21,28.235+i*.899,9.91,v,[[0,.034],[.139,.035]],1,8)
   lathe(g,10,28.235+i*.899,9.907,v,[[0,0],[0,.032]],1,8)
  }
 }
 // 黒い目隠し壁と白色の発光文字
 g.box(22,27.872,y,-6.431,.108,2.905,2.64)
 g.box(2,27.935,y,-6.431,.029,.049,2.634)
 poster(g,'lit',27.933,y+1.207,-6.792,1.359,.442,1,71)
}
function furniture(g,lathe){
 const y=y0
 for(const [x,z]of tables){
  lathe(g,5,x,y,z,[[0,.241],[.024,.237],[.075,.126],[.145,.061],[.244,.04],[.47,.034],[.608,.066],[.691,.136]],1,24)
  lathe(g,3,x,y,z,[[.68,.128],[.703,.343],[.733,.343],[.741,.339],[.741,0]],1,36)
 }
 for(const [x,z]of stools){
  lathe(g,7,x,y,z,[[0,.161],[.026,.173],[.409,.179],[.441,.176],[.458,.157],[.465,0]],1,24)
  lathe(g,34,x,y,z,[[.413,.179],[.419,.18]],1,24)
 }
 // 革座と同じ位置で背当てを傾け、四辺をふくらませる。
 for(const [j,[x,z,r]]of planters.entries()){
  const n=Math.floor((r-.25)*tau/.47)
  for(const i of [[2,5,9],[0,1,6],[2,7]][j]){
   const t=i*tau/n,c=Math.cos(t),s=Math.sin(t)
   const p=(a,b,f=0)=>[x+c*(r-.311-.145*b+f)-s*a,y+.501+.426*b,z+s*(r-.311-.145*b+f)+c*a]
   const v=(a,b)=>p((a-.5)*.426,b,.066*Math.sin(a*Math.PI)*Math.sin(b*Math.PI))
   for(let row=0;row<5;row++)for(let col=0;col<6;col++){
    const range=[[col,row],[col+1,row],[col+1,row+1],[col,row+1]]
    const [u,h,w,d]=art['cushion'+i%2]
    g.face(70,range.map(([a,b])=>v(a/6,b/5)),range.map(([a,b])=>[(u+w*a/6)/2048,(h+d*(1-b/5))/2048]))
   }
   for(let j=0;j<6;j++)for(const side of [-1,1]){
    const a=(j/6-.5)*.426,b=((j+1)/6-.5)*.426
    const p0=(x,y)=>p(x,y,-.061)
    g.face(4,[p(a,.5+.5*side),p(b,.5+.5*side),p0(b,.5+.5*side),p0(a,.5+.5*side)])
    g.face(4,[p(.213*side,j/6),p(.213*side,(j+1)/6),p0(.213*side,(j+1)/6),p0(.213*side,j/6)])
   }
   g.face(4,[p(-.213,0,-.061),p(.213,0,-.061),p(.213,1,-.061),p(-.213,1,-.061)])
   for(const a of [-1,1])g.beam(3,p(a*.208,0),p(a*.208,1),.019)
   for(const b of [0,1])g.beam(3,p(-.211,b),p(.211,b),.019)
  }
 }
}

// 昇降口の左、棚の前に立つ献立。卓上とは別で、会期中に紙が貼り替えられた例がある。
export function cafeMenu(g){
 const y=.116,x=landing.u+.53,z=landing.v+5.6
 for(const s of [-1,1]){
  g.box(1,x+s*.295,y,z,.036,1.353,.044)
  g.beam(1,[x+s*.289,y+1.337,z-.005],[x+s*.289,y,z-.217],.036)
 }
 for(const h of [.115,.469,1.348])g.box(1,x,y+h,z,.617,.035,.044)
 g.box(1,x,y+.495,z+.004,.568,.855,.035)
 g.box(1,x,y+.145,z+.004,.422,.304,.035)
 crossWall(g,'menu',x,y+.506,z+.024,.553,.832)
 crossWall(g,'prov',x,y+.15,z+.026,.419,.299)
}
// 冷蔵ケース。手前から奥への奥行、商品の向きは棚ごとに変える。
function tray(g,x,h,z,w,l){
 g.box(25,x,h,z,w,.006,l)
 for(const sign of [-1,1]){
  g.box(25,x+sign*w*.497,h+.006,z,.007,.016,l)
  g.box(25,x,h+.006,z+sign*l*.497,w,.016,.007)
 }
}
function pastry(g,lathe,x,h,z,j,a){
 const body=[46,46,51,44,46,51,46,49,50,51][j],icing=[44,47,45,44,44,45,51,44,50,45][j]
 const v=(u,k,w)=>[x+Math.cos(a)*u+Math.sin(a)*w,h+k,z+Math.cos(a)*w-Math.sin(a)*u]
 if(j===3||j===7){
  g.box(j===7?49:2,x,h+.006,z,.096,.047,.089)
  for(let i=0;i<9;i++){
   const q=j===7?.031:.042-i*.003
   lathe(g,j===7?2:44,x+.004*Math.cos(i),h+.052+.005*i,z+.004*Math.sin(i),[[0,q],[.004,q+.001],[.007,q-.003]],1,10)
  }
  if(j===7){
   for(let k=0;k<4;k++)lathe(g,k%2?47:48,x+.021*Math.cos(k*1.75),h+.078,z+.021*Math.sin(k*1.75),[[0,.01],[.012,.013],[.023,.006],[.023,0]],1,6)
  }
 }else{
  const layer=(k,base,height)=>{
   const pts=[[.068,0],[-.054,.044],[-.065,.028],[-.067,-.029],[-.055,-.045]]
   const grow=(base>.006&&base<.052)?1.009:1
   for(const p of pts){p[0]*=grow;p[1]*=grow}
   const low=pts.map(([u,w])=>v(u,base,w)),hi=pts.map(([u,w])=>v(u,base+height,w))
   for(let i=0;i<5;i++){const n=(i+1)%5;g.face(k,[low[i],low[n],hi[n],hi[i]])}
   for(let i=1;i<4;i++)g.face(k,[hi[0],hi[i],hi[i+1]])
  }
  layer(body,.005,.048)
  if(j!==2&&j!==5)layer(44,.029,.0045)
  if(j===9||j===6)for(let r=0;r<4;r++)layer(j===9?44:45,.011+.01*r,.002)
  layer(icing,.053,.006)
  if(j===0||j===4){
   for(let k=0;k<3;k++)g.beam(j===0?44:46,v(-.055+.024*k,.059,.033),v(-.049+.024*k,.059,-.032),.003)
  }
 }
 if(j===0){
  layerStripe(g,v)
  for(let q=0;q<2;q++)lathe(g,44,x-.019+.027*q,h+.057,z-.011+.021*q,[[0,.017],[.013,.012],[.017,.004]],1,8)
 }
 if(j===1||j===8)for(let q=0;q<7;q++){
  g.beam(j===8?2:44,v(-.052+.012*q,.059,-.031+.004*q),v(-.042+.012*q,.059,.03-.004*q),.0017)
 }
 if(j===3){
  g.beam(45,v(-.017,.089,.008),v(-.015,.119,.005),.021,.002)
  g.beam(44,v(-.052,.044,.035),v(.05,.044,.035),.004)
 }
}
function layerStripe(g,v){
 g.face(2,[v(-.061,.06,-.029),v(-.048,.061,.021),v(.017,.06,.009),v(.026,.062,-.01)])
 g.face(48,[v(-.034,.064,-.022),v(-.033,.064,.025),v(.009,.064,.011),v(.019,.064,-.012)])
}
function caseAndCounter(g,G,lathe){
 const y=y0,H=y+.914,x=27.02
 g.box(10,27.109,y,-3.047,.632,.079,4.234)
 g.box(26,27.104,y+.079,-3.047,.759,.787,4.294)
 g.box(26,27.093,y+.866,-3.047,.825,.048,4.364)
 const z1=-1.558,z2=-3.535,z=(z1+z2)/2
 g.box(25,x,H,z,.682,.065,z1-z2)
 g.box(25,x-.246,H+.503,z,.219,.032,z1-z2)
 g.box(9,x,H+.268,z,.648,.021,z1-z2)
 for(let j=0;j<10;j++){
  const b=j<5?.282:.071,c=z1-.195-(j%5)*.391
  const h=H+b
  tray(g,x-.006,h,c,.445,.341)
  const count=[5,6,6,6,4,4,6,5,3,5][j]
  for(let i=0;i<count;i++){
   const u=x-.148+Math.floor(i/2)*.136,v=c+.07-i%2*.139
   pastry(g,lathe,u,h+.011,v,j,(i%2?-.39:.39)+(i%4===2?.213:0))
   for(const sign of [-1,1]){
    const off=sign*.048
    G.face(0,[[u-.064,h+.016,v+off],[u+.064,h+.016,v+off],[u+.056,h+.078,v+off*1.12],[u-.065,h+.085,v+off*1.1]])
   }
  }
  g.box(9,x+.252,h,c,.009,.059,.147)
  poster(g,'k'+j,x+.258,h+.001,c,.145,.061)
 }
 const bend=(i,v)=>{
  const a=i*Math.PI/28
  return [x+.081+.263*Math.sin(a),H+.237+.279*Math.cos(a),v]
 }
 for(const v of [z1,z2]){
  g.beam(25,[x+.344,H+.045,v],bend(14,v),.025)
  for(let i=0;i<14;i++)g.beam(25,bend(i,v),bend(i+1,v),.023)
  g.beam(25,bend(0,v),[x-.323,H+.516,v],.023)
  g.beam(25,[x-.33,H+.047,v],[x-.33,H+.516,v],.023)
  const p=[x-.321,H+.052,v]
  for(let i=0;i<14;i++)G.face(0,[p,bend(i,v),bend(i+1,v)])
  G.face(0,[p,[x-.32,H+.514,v],bend(0,v)])
  G.face(0,[p,[x+.344,H+.05,v],bend(14,v)])
 }
 for(let i=0;i<14;i++)G.face(0,[bend(i,z1),bend(i,z2),bend(i+1,z2),bend(i+1,z1)])
 G.face(0,[bend(14,z1),bend(14,z2),[x+.344,H+.07,z2],[x+.344,H+.07,z1]])
 for(const dy of [.228,.466])g.box(10,x+.074,H+dy,z,.02,.014,1.937)
 for(const dy of [.01,.464])g.box(25,x+.093,H+dy,z,.469,.024,1.973)
 g.box(25,x-.061,H+.512,z,.414,.034,1.98)
 sheet(g,'menu',x-.028,H+.549,-1.774,.222,.275)
 sheet(g,'sold',x+.008,H+.552,-2.082,.109,.06)
 sheet(g,'prov',x-.028,H+.549,-2.058,.276,.184)
 sheet(g,'prov',27.325,H+.003,-3.741,.252,.182)
 poster(g,'prov',27.496,y+.629,-3.954,.36,.228)
 g.box(21,27.318,H,-4.96,.19,.044,.226)
 g.box(21,27.253,H+.039,-4.959,.029,.119,.236)
 g.box(38,27.27,H+.045,-4.959,.007,.096,.206)
 // 料理見本の透明な三角容器、袋と丸い封緘
 for(const v of [-3.968,-4.131])onigiri(g,G,lathe,27.32,H+.005,v)
}
function onigiri(g,G,lathe,x,h,z){
 const q=(i,H,r)=>{
  const t=i*Math.PI/3
  return [x+Math.cos(t)*r*(i%2?.63:1),h+H,z+Math.sin(t)*r*(i%2?.63:1)]
 }
 for(let i=0;i<6;i++){
  const layer=(mesh,k,h,H,r,s)=>mesh.face(k,[q(i,h,r),q(i+1,h,r),q(i+1,H,s),q(i,H,s)])
  layer(g,2,0,.006,.082,.085)
  layer(g,51,.006,.033,.074,.071)
  layer(g,45,.033,.047,.071,.063)
  layer(g,45,.047,.051,.063,.002)
  layer(G,0,.006,.057,.083,.075)
  layer(G,0,.057,.06,.075,0)
 }
 g.face(21,[[x+.071,h+.029,z-.026],[x+.071,h+.029,z+.026],[x+.041,h+.052,z+.026],[x+.041,h+.052,z-.026]])
 g.face(21,[[x+.04,h+.052,z-.026],[x+.04,h+.052,z+.026],[x-.023,h+.052,z+.026],[x-.023,h+.052,z-.026]])
 for(let i=0;i<36;i++){
  const a=(i*.376)%1,b=((i*2.41)%1-.5)*(.099-.073*a)
  const y=h+.05-.012*Math.abs(b)
  g.beam(i%4===0?45:51,[x-.041+.069*a,y,z+b],[x-.034+.069*a,y+.005,z+b+.004],.006)
 }
 sheet(g,'seal',x+.005,h+.064,z,.063,.063)
 if(h>8.08)sheet(g,'sample',x+.048,h+.065,z,.064,.021)
}
function glassOfTea(g,G,lathe,x,h,z,plate=true){
 if(plate){
  lathe(g,5,x,h,z,[[0,.059],[.009,.073],[.015,.074],[.015,.072],[.012,0]],1,24)
  lathe(g,2,x,h+.012,z,[[0,.018],[.004,.059],[.004,.064]],1,24)
  for(let i=0;i<14;i++){
   const a=i*tau/14,b=(i+.47)*tau/14
   g.beam(4,[x+.061*Math.cos(a),h+.017,z+.061*Math.sin(a)],[x+.067*Math.cos(b),h+.017,z+.067*Math.sin(b)],.003)
  }
 }
 h+=plate?.012:0
 lathe(g,47,x,h,z,[[.003,.032],[.031,.029],[.063,.024],[.081,.028],[.086,.029],[.086,0]],1,18)
 lathe(g,5,x,h,z,[[.088,.03],[.09,.031]],1,18)
 lathe(g,9,x,h,z,[[.123,.044],[.125,.044],[.125,.042]],1,20)
 if(plate){
  lathe(G,0,x,h,z,[[0,.031],[.012,.035],[.059,.026],[.096,.032],[.124,.044],[.125,.042]],1,18)
 }else{
  // 料理見本横の茶だけ金帯と菱形のカット。客席では無地のグラスも写っている。
  const ring=(i,y,r)=>[x+Math.cos(i)*r,h+y,z-Math.sin(i)*r]
  const at=(a,b,m=0)=>ring(a*tau/22,.009+.052*b/6,.034-.008*b/6+.0016*m)
  for(let i=0;i<22;i++)for(let j=0;j<6;j++){
   const points=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],tip=at(i+.5,j+.5,1)
   for(let k=0;k<4;k++)G.face(0,[points[k],points[(k+1)%4],tip])
  }
  lathe(G,0,x,h,z,[[0,.032],[.009,.034]],1,22)
  lathe(G,0,x,h,z,[[.072,.028],[.096,.032],[.124,.044],[.125,.042]],1,28)
  lathe(g,5,x,h,z,[[.059,.027],[.062,.028],[.071,.029],[.073,.029]],1,32)
  lathe(g,5,x,h,z,[[.123,.0445],[.125,.0445],[.125,.042]],1,28)
  for(let j=0;j<36;j++){
   const mark=(j,k)=>ring((j-18)*tau/36,.061+.011*k,.0283+.0011*k)
   const uv=(j,k)=>[(1703+35+271*Math.max(0,Math.min(1,(j-12)/12)))/2048,(924+219-62*k)/2048]
   g.face(54,[mark(j,0),mark(j+1,0),mark(j+1,1),mark(j,1)],[uv(j,0),uv(j+1,0),uv(j+1,1),uv(j,1)])
  }
 }
}
function urn(g,G,lathe,x,h,z){
 // 台輪、注ぎ口、把手、上蓋と給電線を別部材にする。
 const body=[[.034,.123],[.054,.123],[.078,.089],[.081,.098],[.093,.095],[.104,.081],[.166,.078],[.177,.117],[.19,.151],[.233,.174],[.272,.177],[.313,.142],[.343,.126],[.386,.136],[.401,.145],[.424,.143],[.436,.133],[.441,.139],[.448,.141],[.457,.107],[.48,.075],[.49,.071],[.508,.082],[.523,.105],[.53,.107],[.532,0]]
 // 胴の肩・皿の折れ目でだけ反射を折り、回転方向には法線を滑らかに補間。
 for(let i=1;i<body.length;i++){
  const point=(k,j)=>[x+body[k][1]*Math.cos(j*tau/40),h+body[k][0],z+body[k][1]*Math.sin(j*tau/40)]
  const normal=(k,j)=>{
   const lo=Math.max(k-1,0),hi=Math.min(k+1,body.length-1)
   const slope=(a,b)=>Math.atan2(body[a][1]-body[b][1],body[b][0]-body[a][0])
   const avg=slope(lo,hi)
   return [j*tau/40,slope(i-1,i)*.38+.62*avg]
  }
  for(let j=0;j<40;j++){
   const at=[[i-1,j],[i-1,j+1],[i,j+1],[i,j]]
   g.face(52,at.map(a=>point(...a)),at.map(a=>normal(...a)))
  }
 }
 for(let i=0;i<22;i++){
  const a=tau*i/22
  g.box(21,x+.137*Math.cos(a),h+.41,z+.137*Math.sin(a),.012,.026,.013)
 }
 for(const [l,r] of [[.047,.123],[.178,.134],[.366,.135],[.446,.144],[.516,.097]])lathe(g,25,x,h+l,z,[[0,r],[.005,r+.003],[.009,r]],1,28)
 for(const a of [0,1.57,3.14,4.71]){
  const pt=(l,t)=>[x+l*Math.cos(a),h+t,z+l*Math.sin(a)]
  g.beam(25,pt(.142,.012),pt(.092,.067),.036)
  g.beam(9,pt(.152,.011),pt(.117,.011),.021)
 }
 for(const side of [-1,1]){
  const at=(v,l)=>[x,h+l,z+side*v]
  g.beam(25,at(.134,.347),at(.201,.37),.016)
  g.beam(21,at(.202,.362),at(.224,.423),.026)
  g.beam(25,at(.121,.414),at(.111,.477),.011)
  lathe(g,21,x,h+.468,z+side*.111,[[0,.016],[.021,.025],[.026,0]],1,9)
 }
 g.beam(25,[x+.123,h+.259,z],[x+.222,h+.261,z],.025)
 g.beam(25,[x+.222,h+.261,z],[x+.222,h+.216,z],.022)
 g.beam(21,[x+.181,h+.261,z],[x+.18,h+.301,z],.02)
 lathe(g,21,x+.18,h+.294,z,[[0,.028],[.01,.025],[.01,0]],1,8)
 let p=[x+.035,h+.092,z+.093]
 for(let i=1;i<=15;i++){
  const t=i/15,q=[x+.234*t+.048*Math.sin(i),h+.008+.076*(1-t)**4,z+.099+.09*Math.sin(7*t)]
  g.beam(21,p,q,.006);p=q
 }
 g.box(2,p[0],h+.002,p[2],.041,.015,.095)
}
function teaware(g,G,lathe){
 const h=y0+.915
 for(const v of [-4.323,-4.795])urn(g,G,lathe,v> -4.6?27.007:26.913,h,v)
 lathe(g,2,26.922,h,-4.014,[[0,.062],[.052,.088],[.109,.056],[.122,.061],[.144,.013],[.16,0]],1,18)
 g.beam(2,[26.922,h+.065,-4.071],[26.922,h+.123,-4.151],.033)
 for(let j=0;j<14;j++){
  const a=j*Math.PI/14,b=(j+1)*Math.PI/14
  const r=t=>[26.922,h+.069+.052*Math.cos(t),-3.955+.071*Math.sin(t)]
  g.beam(2,r(a),r(b),.013)
 }
 poster(g,'teapot',27.015,h+.034,-4.014,.09,.059)
 tray(g,27.324,h,-4.449,.206,.286)
 for(const s of [-1,1])glassOfTea(g,G,lathe,27.317,h+.009,-4.449+s*.068,false)
 const [x,z]=tables[1],a=y0+.744
 tray(g,x,a,z,.369,.317)
 glassOfTea(g,G,lathe,x-.103,a+.013,z-.058)
 onigiri(g,G,lathe,x+.092,a+.016,z-.074)
 lathe(g,2,x+.03,a+.012,z+.065,[[0,.072],[.008,.097],[.016,.097],[.016,0]],1,16)
 pastry(g,lathe,x+.03,a+.029,z+.073,7,0)
 for(const i of [4,8]){
  const [x,z]=tables[i]
  glassOfTea(g,G,lathe,x,a,z)
 }
}
function display(g,lathe){
 const y=y0
 // 背面は小さな四角の連続孔、前は細い三つのアーチ。左端の扉を塞がない。
 g.box(23,25.708,y,-3.227,.124,2.883,5.414)
 for(const [x,z]of [[25.739,-.567],[25.739,-5.887]])g.box(24,x,y,z,.222,2.896,.092)
 g.box(2,25.86,y,-1.481,.09,2.372,.94)
 g.box(9,25.916,y+2.03,-1.481,.05,.147,.927)
 g.box(22,25.919,y,-3.975,.295,.764,3.913)
 for(const h of [.763,1.222,1.548,1.869,2.192,2.527]){
  g.box(25,25.946,y+h,-3.981,.338,.025,3.879)
  if(h>2.4)g.box(25,25.914,y+h,-1.27,.269,.026,1.475)
 }
 for(let i=0;i<3;i++){
  const z=-1.476-1.739*i
  for(const s of [-1,1]){
   const at=(x,t)=>[x,y+.05+2.792*(1-Math.pow(1-t,1.76)),z+s*.86*(1-Math.pow(t,1.66))]
   for(let k=0;k<24;k++){
    const a=k/24,b=(k+1)/24
    g.face(24,[at(25.775,a),at(26.157,a),at(26.157,b),at(25.775,b)])
    g.beam(24,at(26.15,a),at(26.15,b),.019)
   }
  }
 }
 for(let j=0;j<4;j++){
  const z=-2.36-j*.935
  for(let i=0;i<30;i++){
   const at=(a,r)=>[25.792,y+2.36+Math.sin(a*tau/30)*r,z+Math.cos(a*tau/30)*r]
   g.face(53,[at(i,0),at(i,.087),at(i+1,.087)])
   g.face(24,[at(i,.087),at(i,.094),at(i+1,.094),at(i+1,.087)])
  }
 }
 for(let i=0;i<4;i++){
  const z=-2.104-i*1.171
  const h=y+2.337
  const point=(a,l,t)=>[26.016+l,h+t*Math.cos(a),z+t*Math.sin(a)]
  for(let j=0;j<30;j++){
   const a=j*tau/30,b=(j+1)*tau/30
   g.face(i%2?7:2,[point(a,0,0),point(a,.034,.112),point(b,.034,.112)])
   g.face(5,[point(a,.034,.112),point(a,.043,.127),point(b,.043,.127),point(b,.034,.112)])
   g.face(j%2?5:2,[point(a,.007,.026),point(a,.032,.095),point(b,.032,.095)])
  }
 }
 for(let i=0;i<2;i++)for(let j=0;j<12;j++){
  if((j+3*i)%7===0)continue
  const h=y+[1.574,1.896][i],z=-2.24-j*.303,x=25.976
  if(j%4===1){
   lathe(g,j%3?4:5,x,h,z,[[0,.037],[.074,.066],[.105,.064],[.143,.026],[.154,.022]],.94,11)
  }else if(j%3===0){
   for(let q=-1;q<2;q++)lathe(g,i?17:5,x,h,z+q*.063,[[0,.024],[.042,.037],[.073,.019],[.078,0]],1,10)
  }else{
   lathe(g,i?24:35,x,h,z,[[0,.035],[.009,.055],[.086,.073],[.09,.069],[.031,.044]],1,12)
   g.beam(24,[x,h+.075,z+.061],[x,h+.051,z+.105],.012)
   g.beam(24,[x,h+.051,z+.105],[x,h+.015,z+.049],.012)
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<5+j;i++)lathe(g,2,26.016,y+.793+i*.012,-3.38-j*.218,[[0,.074],[.01,.094],[.012,0]],1,13)
 g.box(4,26.076,y+.789,-4.33,.056,.294,.275)
 poster(g,'book',26.107,y+.788,-4.33,.276,.293)
 // ケースの隣に見える積み重ねたグラス。
 tray(g,25.978,y+.794,-4.874,.233,.423)
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  const x=25.941+.083*k
  lathe(g,9,x,y+.806,-4.973+.104*j,[[0,.031],[.011,.036],[.062,.028],[.114,.033],[.117,.029]],1,9)
 }
 g.box(21,26.842,10.032,-3.228,.047,.048,4.978)
 for(let i=0;i<5;i++){
  const z=-1.011-i*1.088
  g.beam(21,[26.844,10.038,z],[26.791,9.889,z],.048)
  lathe(g,10,26.791,9.888,z,[[0,0],[0,.022]],1,8)
 }
}
const vitrine=`
void main(){
 if(P.y<captureFloor)discard;
 vec3 N=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
 vec3 R=reflect(-eye,N);
 float rim=pow(1.-sat(dot(eye,N)),3.);
 float strip=pow(sat(dot(R,normalize(vec3(-.58,.699,.42)))),27.);
 float lamp=pow(sat(dot(R,normalize(vec3(.29,.73,-.52)))),52.);
 vec3 c=vec3(.787,.871,.932)+vec3(.263,.22,.089)*(lamp+strip);
 float panel=pow(.5+.5*sin(8.*R.z+7.*R.x+2.*R.y),9.);
 float glint=pow(.5+.5*sin(23.*R.y),71.);
 if(part>.5)c=vec3(.36,.552,.689)+.082*panel;
 float alpha=.067+.23*rim+.184*lamp+.139*strip+.046*panel+.071*glint;
 if(part>.5)alpha=.21+.07*panel+.058*glint;
 gl_FragColor=vec4(haze(c,P),alpha);
}`
export function cafe({Parts,material,light},lathe,teaPrint){
 const g=new Parts(),glass=new Parts()
 surround(g,glass,lathe)
 trees(g,lathe)
 furniture(g,lathe)
 display(g,lathe)
 caseAndCounter(g,glass,lathe)
 teaware(g,glass,lathe)
 const mat=material(light,warmRoom)
 mat.uniforms.teaPrint=teaPrint
 const m=g.mesh('3階・果実と花の円形ベンチ',mat)
 const pane=glass.mesh('陳列の曲面ガラスと紅茶の器',material(light,vitrine,{transparent:true,depthWrite:false,forceSinglePass:true,allowOverride:false}))
 m.add(pane)
 m.geometry.addEventListener('dispose',()=>{
  pane.geometry.dispose();pane.material.dispose()
 })
 return m
}
// 昇降口の三方枠、閉じた二枚の扉、操作盤と案内札。
// p は [扉の中心から右, 床から上, 壁から手前] を館内座標へ移す。寸法は会期の正面写真、
// 部品の割付は6月28日初出の接写による。かごの中と扉の開く向きは写真がないので作らない。
export function cafeDoor(g,p,skin,calls=0){
 const {leaf,steel,dark,pane,blue,note,warn,white,green,lamp}=skin
 const quad=(k,a,b,c,d,z)=>g.face(k,[p(a,c,z),p(b,c,z),p(b,d,z),p(a,d,z)])
 const plate=(k,a,b,c,d,z,back=0)=>{
  quad(k,a,b,c,d,z)
  for(const x of [a,b])g.face(k,[p(x,c,back),p(x,c,z),p(x,d,z),p(x,d,back)])
  for(const y of [c,d])g.face(k,[p(a,y,back),p(b,y,back),p(b,y,z),p(a,y,z)])
 }
 const disc=(k,x,y,r,z,n=14)=>{
  const at=i=>p(x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n),z)
  for(let i=0;i<n;i++)g.face(k,[p(x,y,z),at(i),at(i+1)])
 }
 const stroke=(k,pts,w,z)=>{
  for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[c,d]=pts[i],l=Math.hypot(c-a,d-b),u=(b-d)/l*w/2,v=(c-a)/l*w/2
   g.face(k,[p(a+u,b+v,z),p(a-u,b-v,z),p(c-u,d-v,z),p(c+u,d+v,z)])
  }
 }
 // 前縁、奥へわずかに狭まる見込み、枠上
 const F=.49,O=.514,W=.4625,H=2.095,back=-.24
 for(const s of [-1,1]){
  quad(steel,s*F,s*O,0,2.116,.012)
  g.face(steel,[p(s*O,0,0),p(s*O,0,.012),p(s*O,2.116,.012),p(s*O,2.116,0)])
  g.face(steel,[p(s*F,0,.012),p(s*W,0,back),p(s*W,H,back),p(s*F,H,.012)])
  // 扉は縦長の窓を抜き、奥に網入りガラスを納める
  const a=.157,b=.37,c=1.084,d=1.787
  quad(leaf,s*.002,s*a,.008,H,back);quad(leaf,s*b,s*W,.008,H,back)
  quad(leaf,s*a,s*b,.008,c,back);quad(leaf,s*a,s*b,d,H,back)
  for(const x of [a,b])g.face(dark,[p(s*x,c,back),p(s*x,c,back-.014),p(s*x,d,back-.014),p(s*x,d,back)])
  for(const y of [c,d])g.face(dark,[p(s*a,y,back),p(s*b,y,back),p(s*b,y,back-.014),p(s*a,y,back-.014)])
  quad(pane,s*a,s*b,c,d,back-.014)
  // 注意札は配色と位置だけ。絵柄と文字は写さない。
  const x=s*.264
  quad(note,x-.0415,x+.0415,1.12,1.244,back-.01)
  quad(warn,x-.024,x+.024,1.155,1.206,back-.006)
  quad(dark,x-.0415,x+.0415,1.12,1.137,back-.006)
 }
 quad(steel,-O,O,H,2.116,.012)
 g.face(steel,[p(-O,2.116,0),p(O,2.116,0),p(O,2.116,.012),p(-O,2.116,.012)])
 g.face(steel,[p(-F,H,.012),p(F,H,.012),p(W,H,back),p(-W,H,back)])
 quad(dark,-W,W,0,H,back-.02)
 // 操作盤。表示窓、上下二つの呼びボタン、鍵、車いす印
 plate(steel,.634,.743,.829,1.528,.01)
 plate(dark,.6635,.7115,1.256,1.453,.013,.01)
 for(const y of [.851,1.509])disc(dark,.6885,y,.004,.013,8)
 for(const y of [.923,1.166]){
  disc(white,.6865,y,.0208,.015,20);disc(steel,.6865,y,.0168,.019,20)
  if(calls){
   stroke(dark,[[.6865,y-.0085*calls],[.6865,y+.0085*calls]],.0026,.022)
   stroke(dark,[[.679,y+.001*calls],[.6865,y+.0085*calls],[.694,y+.001*calls]],.0026,.022)
  }
 }
 quad(white,.669,.7,1.029,1.058,.014);disc(dark,.6845,1.0435,.0068,.017,10)
 quad(blue,.6685,.7,.98,1.01,.014)
 disc(white,.6815,1.0045,.0024,.017,8)
 stroke(white,[[.6815,1.0015],[.682,.9945],[.6885,.9945],[.6915,.9865]],.0017,.017)
 stroke(white,Array.from({length:9},(_,i)=>[.6838+.0068*Math.cos(1.95+i*.5),.9905+.0068*Math.sin(1.95+i*.5)]),.0015,.017)
 // 6月28日初出の接写にある、下降中の「2」。点灯は接写の一瞬で、運行とは連動しない。
 if(lamp){
  stroke(lamp,[[.688,1.433],[.688,1.408]],.0032,.017)
  stroke(lamp,[[.6775,1.418],[.688,1.407],[.6985,1.418]],.0032,.017)
  stroke(lamp,[[.6785,1.377],[.682,1.3835],[.694,1.3835],[.6985,1.377],[.697,1.369],[.6785,1.3445],[.6985,1.3445]],.0028,.017)
 }
 // 四隅の留め具で浮かせた昇降機の案内札
 plate(white,.847,1.112,1.27,1.533,.014,.009)
 for(const x of [.859,1.1])for(const y of [1.281,1.522])disc(steel,x,y,.0075,.019,10)
 const at=(x,y)=>[.847+(x-412)*.000512,1.533-(y-18)*.000557]
 const bar=(a,b,c,d)=>quad(green,at(a,c)[0],at(b,c)[0],at(a,d)[1],at(a,c)[1],.018)
 bar(582,605,68,180);bar(716,740,88,196)
 stroke(green,[at(530,136),at(593,188),at(653,130)],.0125,.0185)
 stroke(green,[at(668,130),at(733,76),at(795,126)],.0125,.0185)
 bar(520,546,212,452);bar(766,792,212,452)
 for(const [a,b]of [[212,238],[430,452]]){bar(546,653,a,b);bar(659,766,a,b)}
 for(const x of [589,655,720]){
  const [u,h]=at(x,285);disc(green,u,h,.0062,.018,12)
  bar(x-29,x+29,302,358);bar(x-19,x-2,358,419);bar(x+2,x+19,358,419)
 }
}
