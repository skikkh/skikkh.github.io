// 3階の喫茶。会期の協会写真（Azerbaijan-06）とTravelVerseの着席写真。
// 三本は赤い実、花、両者を合わせた友好の木。生木か造花かは特定しない。
import {teaHeight,planters,tables,stools} from './az-way.js'
const tau=Math.PI*2
const warmRoom=`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
 float rim=pow(1.-sat(dot(V,n)),3.),power=max(after,night);
 vec3 l=normalize(vec3(-.79,.51,.28));
 float sun=max(0.,dot(l,n)),side=max(0.,dot(vec3(.76,.65,0.),n));
 float k=.66+.36*sun+.22*side+.1*n.y;
 vec2 p=P.xz-vec2(69.757835,-234.61142);
 float u=dot(p,vec2(-.16132155,.9869019)),v=dot(p,vec2(-.9869019,-.16132155));
 float d=min(min(length(vec2(u-34.53,v+2.989))-1.68,length(vec2(u-30.323,v+5.21))-1.21),length(vec2(u-27.824,v+2.353))-1.263);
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
 else{
  // 花序を一つずつ切り抜く。対向する2枚の枝で横からの厚みも残す。
  float r=length(U),a=atan(U.y,U.x);
  if(r>.862+.128*cos(5.*a))discard;
  c=mix(vec3(.667,.293,.178),part<19.5?vec3(1.,.822,.756):vec3(1.,.943,.908),smoothstep(.018,.36,r));
  c*=.964+.036*cos(5.*a);
 }
 if(part>=12.5)k*=.886+.27*smoothstep(8.38,9.82,P.y);
 c*=k*mix(vec3(1.,.982,.972),vec3(.89,.765,.68),power);
 c+=.035*rim;
 gl_FragColor=vec4(haze(c,P),1.);
}`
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
  const at=d=>circle(...mid,a+tau*.25,d*r*.218)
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
  const count=mix?13:18
  for(let i=0;i<count;i++){
   const a=(i+.3*rand())*tau/count,f=.25+.75*rand()
   const base=circle(x,y-.033,z,a,w*.14*f)
   const fork=circle(x,y+.246+.186*rand(),z,a,w*.41*f)
   const rise=mix&&!bloom?.944:1.424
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

function surroundings(g,lathe){
 const y=teaHeight
 g.box(1,31.453,y-.084,-4.089,11.922,.084,7.364)
 g.box(2,31.453,10.117,-4.089,11.922,.069,7.364)
 g.box(2,25.56,y,-4.09,.126,2.905,7.358)
 g.box(2,31.487,y,-7.812,11.797,2.905,.123)
 // 外壁の窓台、室内側の白い柱型。
 for(const [a,b]of [[25.56,25.994],[30.165,31.131],[36.83,37.412]])g.box(2,(a+b)/2,y,-.481,b-a,2.912,.101)
 for(const [a,b]of [[-6.028,-2.897],[-1.232,-.432]])g.box(2,37.359,y,(a+b)/2,.104,2.912,b-a)
 g.box(2,31.47,y,-.483,11.826,.068,.106)
 g.box(2,37.351,y,-4.108,.111,.081,7.344)
 for(const [x,z]of tables){
  lathe(g,5,x,y,z,[[0,.204],[.029,.196],[.079,.096],[.182,.046],[.477,.034],[.585,.072],[.698,.136]],1,16)
  lathe(g,3,x,y,z,[[.685,.128],[.699,.339],[.741,.339],[.75,.329],[.75,0]],1,28)
 }
 for(const [x,z]of stools)lathe(g,7,x,y,z,[[0,.167],[.063,.182],[.414,.187],[.449,.177],[.456,0]],1,16)
 for(const x of [26.46,28.88,33.14,36.34]){
  g.box(2,x,10.064,-6.885,1.1,.051,.724)
  for(let j=0;j<8;j++)g.box(9,x,10.054,-7.142+j*.073,.978,.015,.012)
 }
 for(const [x,w]of [[26.063,.76],[29.927,5.06],[35.433,3.73]]){
  g.box(7,x,10.047,-.78,w,.047,.048)
  for(let j=0;j<Math.max(1,w/1.13);j++){
   const u=x-w/2+.33+j*1.13
   lathe(g,7,u,9.917,-.78,[[0,.034],[.132,.037]],1,8)
   lathe(g,10,u,9.913,-.78,[[0,0],[0,.032]],1,8)
  }
 }
 // ケーキの陳列ケース、曲面の天板、食器棚。品名と値札は判読できない。
 g.box(10,26.736,y,-6.733,1.883,.067,1.98)
 g.box(8,26.753,y+.067,-6.735,2.009,.842,1.984)
 g.box(7,26.754,y+.909,-6.731,2.033,.042,2.038)
 for(let j=0;j<2;j++){
  const v=-7.172+.827*j
  for(let i=0;i<5;i++){
   const x=26.039+.351*i
   lathe(g,2,x,y+.96,v,[[0,.126],[.017,.134],[.018,0]],1,12)
   lathe(g,i%2?4:3,x,y+.977,v,[[0,.104],[.081,.104],[.083,0]],1,12)
   lathe(g,2,x,y+1.061,v,[[0,.11],[.016,.111],[.018,0]],1,12)
   lathe(g,17,x,y+1.077,v,[[0,.026],[.033,.034],[.061,0]],1,8)
  }
 }
 for(const v of [-7.675,-5.799]){
  const at=a=>[27.408+.325*Math.sin(a),y+1.093+.324*Math.cos(a),v]
  g.beam(9,[27.733,y+.946,v],at(tau/4),.025)
  for(let j=0;j<13;j++)g.beam(9,at(tau*j/52),at(tau*(j+1)/52),.026)
  g.beam(9,at(0),[25.719,y+1.417,v],.026)
 }
 for(const h of [.957,1.416])g.box(9,27.421,y+h,-6.747,.029,.027,1.931)
 g.box(4,29.749,y,-7.599,3.467,2.89,.253)
 for(let i=0;i<5;i++){
  const h=y+.646+.381*i
  g.box(3,29.766,h,-7.457,3.441,.044,.203)
  for(let j=0;j<8;j++){
   const x=28.314+.371*j
   if((i+j)%3===1)continue
   lathe(g,(i+j)%2?2:5,x,h+.045,-7.453,[[0,.051],[.067,.084],[.125,.087],[.128,.079],[.046,.044]],1,12)
  }
 }
 for(let j=0;j<3;j++){
  const center=28.638+1.103*j
  for(const sign of [-1,1]){
   let p
   for(let k=0;k<=16;k++){
    const t=k/16,a=[center+sign*.535*Math.sqrt(1-t*t),y+.43+2.305*t,-7.315]
    if(p)g.beam(4,p,a,.044,.037)
    p=a
   }
  }
 }
}
export function cafe({Parts,material,light},lathe){
 const g=new Parts()
 surroundings(g,lathe)
 cafeDoor(g,25.64,teaHeight,-4.649)
 trees(g,lathe)
 return g.mesh('3階・果実と花の円形ベンチ',material(light,warmRoom))
}
export function cafeDoor(g,x,y,v){
 // 売店の表示材とカフェの表示材では扉・枠・点灯の番号が異なる。
 const [frame,door,lit]=y<1?[8,1,16]:[9,7,10]
 g.box(frame,x,y,v,.041,2.35,1.509)
 for(const s of [-1,1])g.box(door,x+.036,y,v+s*.346,.05,2.201,.685)
 g.box(frame,x+.036,y+1.013,v+1.011,.032,.273,.111)
 g.box(lit,x+.056,y+1.154,v+1.011,.012,.044,.044)
 g.box(lit,x+.056,y+1.059,v+1.011,.012,.044,.044)
}
