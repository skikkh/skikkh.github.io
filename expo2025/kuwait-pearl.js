// 協会の360度映像 冒頭～38秒。展示映像・登場人物は用いず、光の分布と床の円弧を再構成。
import {turn,parts27} from './kuwait-parts.js'
const black=[.056,.052,.08,3],foil=[.93,.97,1,0],frame=[.17,.154,.16,4]
export function pearl27(meshes,light,base){
 const {index,attributes:{position,venue}}=base.geometry
 const i=index.getX(2188*3)
 if(venue.getX(i)!==65||Math.abs(position.getY(i)+.025)>.003)return
 // 館名の左の壁。二枚の三角面を外し、元の傾斜を保持したまま袖と上枠を戻す。
 for(const j of [2188,2189])index.array[3*j+1]=index.array[3*j+2]=index.array[3*j]
 index.needsUpdate=true
 const {face,box,beam,grid,ball,finish}=parts27(meshes,light,base)
 const side=(d,y)=>[-8.985+.0851*y,y,d]
 const jamb=(a,b,h,r)=>face(frame,side(a,h),side(b,h),side(b,r),side(a,r))
 jamb(2.954,3.27,-.026,2.63);jamb(5.36,5.7,-.026,2.63);jamb(2.954,5.74,2.63,5.64)
 for(const d of [3.27,5.36]){
  const end=d===3.27?3.078:5.566
  face(foil,side(d,0),side(d,2.63),[-7.87,2.63,end],[-7.87,.025,end])
  beam(black,[-8,1,end],[-8,1.56,end],.023)
  beam(frame,side(d,2.62),[-7.98,2.66,end],.026,5)
 }
 // 黒い袖壁と右の閉じた戸、消火設備の面。
 box(frame,-3.397,2.796,4.014,.081,5.62,2.11)
 box([.225,.21,.23,4],-3.458,1.294,3.72,.055,2.58,1.18)
 box(black,-3.5,1.16,4.14,.045,.338,.04)
 box([.32,.321,.326,4],-3.973,.76,2.987,.78,1.5,.06)
 // 箔の下地と折れ面。四辺を共有し、隅に隙間を作らない。
 let seed=138
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 function crinkle(a,b,c,d,n,m){
  const at=(t,w)=>a.map((x,k)=>x+(b[k]-x)*t+(c[k]-x)*w+(d[k]-x)*((t===0||w===0||t===1||w===1)?0:random()))
  grid(foil,n,m,(t,w)=>at(t,w))
 }
 const wall=(x,z,u,v,n,dx,dz)=>crinkle([x,0,z],[u,0,v],[x,5.26,z],[x+dx,0,z+dz],n,13)
 wall(-13.28,-8.47,-13.28,3.16,28,.35,0)
 wall(-13.28,3.16,-11.53,5.21,7,.17,-.14)
 wall(-11.53,5.21,-9,5.57,7,0,-.11)
 wall(-8.98,2.90,-3.54,2.90,14,0,-.26)
 wall(-3.54,2.9,-3.54,-8.47,27,-.3,0)
 wall(-3.54,-8.47,-9.97,-8.47,17,0,.32)
 wall(-12.41,-8.47,-13.28,-8.47,3,0,.32)
 box(foil,-11.19,3.956,-8.45,2.46,2.619,.24)
 for(const x of [-12.41,-9.97])box(frame,x,1.33,-8.39,.072,2.68,.28)
 box(frame,-11.19,2.64,-8.39,2.49,.076,.28)
 crinkle([-13.28,5.26,-8.47],[-3.54,5.26,-8.47],[-13.28,5.26,2.9],[-13.28,4.95,-8.47],23,28)
 face(foil,[-13.26,3.551,2.89],[-11.53,3.551,5.18],[-8.816,3.551,5.54],[-8.816,3.551,2.89])
 face(foil,[-12.98,3.51,2.9],[-12.98,5.26,2.9],[-8.54,5.26,2.9],[-8.54,3.51,2.9])
 box(foil,-8.91,3.05,4.304,.26,.853,2.66)
 box([.019,.02,.049,1],-8.409,.018,-2.79,9.744,.038,11.38)
 box([.019,.02,.049,1],-10.45,.018,4.042,3.52,.038,2.27)
 // 画角からの推定半径。天井ダクト、スポット、上から吊るす球体。
 for(const z of [-6.93,-3.25,-.34,1.92]){
  box(black,-8.38,4.87,z,8.7,.065,.062)
  for(const x of [-11.75,-10.1,-8.1,-6.17,-4.68]){
   const y=4.71
   beam(black,[x,4.88,z],[x,y,z],.035)
   beam(black,[x,y,z],[x,y-.26,z+.055],.127,9)
   ball([.24,.51,1,5],x,y-.26,z+.055,.081,.023,.081,9,4)
  }
 }
 beam(black,[-8.23,5,-5.04],[-8.23,4.28,-5.04],.09)
 ball([1,1,1,2],-8.23,2.75,-5.04,1.79,1.79,1.79,44,28)
 finish('真珠の導入展示・左の扉',29,pearlescent)
}
const pearlescent=`
 float cue27=mod(time,42.);
 float heat27=smoothstep(8.,10.,cue27)*(1.-smoothstep(31.,35.,cue27));
 float spark27=smoothstep(34.,38.,cue27)*(1.-smoothstep(40.,42.,cue27));
 float sea27=max(0.,1.-heat27-spark27);
 vec3 blue27=vec3(.047,.178,.563);
 vec3 bounce27=sea27*blue27+heat27*vec3(.55,.45,.37)+spark27*vec3(.232,.115,.23);
 vec2 uv27=vec2(x+8.23,z+5.04);
 if(k<.5){
  // 6月2日公開の映像4K 138・147秒。壁と天井は張り直しのない一続きの箔で、折れた小面ごとに
  // 球の映像・天井の灯・向かいの暗がりのどれかを映す。大きな折れ（約30cm）と細かな皺（約10cm）の二段。
  vec3 nl27=vec3(dot(N.xz,vec2(.952521,.304473)),N.y,dot(N.xz,vec2(-.304473,.952521)));
  vec2 s27=abs(nl27.y)>.62?vec2(x,z):abs(nl27.x)>abs(nl27.z)?vec2(z,y):vec2(x,y);
  s27+=.06*vec2(sin(s27.y*4.1+s27.x*2.),sin(s27.x*3.3-s27.y));
  vec2 bend27=vec2(0.);
  float tone27=0.,far27=length(cameraPosition-P);
  // 三角格子の平らな小面を、向きと大きさを変えて四段重ね、値の符号が変わる所で山折りにする。
  for(int o=0;o<4;o++){
   float o27=float(o),f27=1.35*pow(2.2,o27),a27=.6+1.9*o27;
   mat2 spin27=mat2(cos(a27),sin(a27),-sin(a27),cos(a27));
   vec2 p27=spin27*(s27*vec2(1.,.72))*f27+13.7*o27;
   vec2 k27=p27+(p27.x+p27.y)*.3660254,i27=floor(k27),e27=k27-i27;
   bool lower27=e27.x>e27.y;
   float h0=grain27(i27+.31),h1=grain27(i27+(lower27?vec2(1.,0.):vec2(0.,1.))+.31),h2=grain27(i27+1.31);
   float big27=max(e27.x,e27.y),small27=min(e27.x,e27.y);
   float v27=h0*(1.-big27)+h1*(big27-small27)+h2*small27;
   vec2 g27=lower27?vec2(h1-h0,h2-h1):vec2(h2-h1,h1-h0);
   g27=vec2(g27.x*1.3660254+g27.y*.3660254,g27.x*.3660254+g27.y*1.3660254);
   float keep27=1.-smoothstep(.25,.9,f27*far27*.0014);
   bend27+=(v27>.5?1.:-1.)*(g27*spin27)*(.78*pow(.62,o27))*keep27;
   tone27+=.25*mix(.5,v27,keep27);
  }
  vec3 t27=normalize(cross(N,vec3(.13,.98,.11))),m27=normalize(N+t27*bend27.x+cross(N,t27)*bend27.y);
  vec3 r27=reflect(-V,m27);
  r27=vec3(dot(r27.xz,vec2(.952521,.304473)),r27.y,dot(r27.xz,vec2(-.304473,.952521)));
  vec3 to27=vec3(-8.23-x,2.75-y,-5.04-z);
  float off27=length(to27),span27=min(1.35,1.79/off27);
  float ball27=smoothstep(cos(min(1.5,span27*1.9)),cos(span27*.75),dot(r27,to27/off27));
  float lamp27=pow(sat(r27.y),14.)+.8*pow(sat(dot(r27,normalize(vec3(.31,.72,.62)))),30.);
  float cast27=.5+.27*sin(6.1*r27.x+2.3*r27.y)+.23*sin(4.7*r27.z-5.2*r27.y+1.1);
  vec3 light27=sea27*vec3(.13,.66,1.27)+heat27*vec3(1.16,.97,.66)+spark27*vec3(.98,.43,.52);
  vec3 patina27=mix(vec3(.24,.37,.30),vec3(.43,.27,.21),.5+.5*sin(2.3*s27.x+sin(3.1*s27.y)));
  vec3 room27=sea27*vec3(.012,.215,.58)+heat27*mix(vec3(.37,.32,.25),patina27,.62)+spark27*vec3(.2,.11,.25);
  float face27=.14+1.5*cast27*cast27;
  vec3 inside27=room27*face27+light27*(ball27*.52+lamp27*.6);
  // 扉と袖は外の白い光を受ける銀色で、見る角度により紫・緑・桃が差す。
  vec3 irid27=cos(6.2832*(vec3(.62,.95,.28)+.23*sin(1.7*s27.x+2.1*s27.y)+.5*abs(dot(m27,V))));
  vec3 outside27=(vec3(.405,.395,.45)+.07*irid27)*(.2+1.35*cast27*cast27)+vec3(.86,.85,.88)*(lamp27*.6+.55*smoothstep(.78,.98,cast27));
  rgb=mix(inside27,outside27*mix(1.,.62,late),smoothstep(2.58,3.39,z));
 }else if(k<1.5){
  float ring27=length(uv27);
  float edge27=abs(fract((ring27-2.14)/1.16+.5)-.5);
  float trace27=(1.-smoothstep(.008,.018+fwidth(ring27),edge27))*step(1.8,ring27)*step(ring27,5.94);
  float wave27=sin(7.*x+sin(13.*z)+.48*time)*cos(6.*z+sin(8.*x));
  rgb=col+(.06+.073*wave27+.18*glint)*bounce27+trace27*mix(vec3(.063,.412,1.47),vec3(1.33,.63,.12),heat27);
 }else if(k<2.5){
  vec3 d27=normalize(vec3(uv27.x,y-2.75,uv27.y));
  float a27=atan(d27.x,d27.z);
  float caustic27=.5+.5*sin(11.*a27+8.*sin(14.*d27.y+.43*time)+sin(33.*a27));
  float depth27=smoothstep(-.53,.26,d27.y+.084*caustic27);
  vec3 water27=mix(vec3(.018,.665,1.06),vec3(.009,.107,.783),depth27);
  vec2 shore27=vec2(a27,d27.y);
  float fine27=grain27(floor(shore27*106.));
  float branch27=.29*sin(13.*a27+sin(29.*a27))+.148*caustic27+.17*fine27;
  float coral27=smoothstep(.23,.33,-d27.y-.31+branch27);
  water27=mix(water27,vec3(.015,.214,.362)+.13*caustic27,coral27);
  water27+=vec3(.427,.382,.225)*smoothstep(.67,.81,-d27.y+caustic27*.1);
  water27+=vec3(.073,.247,.339)*smoothstep(.47,.96,d27.y)*caustic27+.032*fine27;
  float dusk27=smoothstep(21.,25.,cue27);
  float line27=.38*exp(-abs(a27)*5.)*(.6+.4*grain27(floor(vec2(12.*a27,0.))));
  vec3 ash27=mix(vec3(.45,.487,.522),vec3(.87,.84,.77),smoothstep(-.273,.073,d27.y-line27));
  float sand27=sin(d27.y*32.+2.*sin(a27*6.))*.074;
  ash27=mix(ash27,vec3(.766,.69,.594)+sand27,1.-smoothstep(-.37,-.075,d27.y));
  vec3 gold27=mix(vec3(.954,.853,.53),vec3(.384,.526,.809),smoothstep(.61,.986,abs(d27.x)));
  gold27=mix(gold27,vec3(.517,.843,.797)+.074*caustic27,dusk27);
  float seam27=abs(d27.x-.18*sin(2.87*d27.y));
  gold27+=vec3(.37,.147,.044)*(1.-smoothstep(.004,.018,abs(fract(seam27*11.)-.5)))*dusk27;
  gold27=mix(gold27,ash27,smoothstep(26.,29.,cue27));
  float rosette27=length(d27.xy);
  float ray27=atan(d27.y,d27.x);
  float pulse27=sin(67.*rosette27-2.37*time+1.1*cos(22.*ray27));
  float bloom27=pow(abs(cos(17.*ray27+rosette27*6.)),5.)*smoothstep(-.4,.67,pulse27);
  vec3 rosetteColor27=vec3(.147,.041,.273)+vec3(1.827,.657,.175)*bloom27+vec3(1.,.173,.096)*exp(-abs(rosette27-.32)*48.);
  rgb=water27*sea27+gold27*heat27+rosetteColor27*spark27;
  rgb*=.894+.112*caustic27;
 }else if(k<3.5)rgb=col+.044*bounce27;
 else if(k<4.5)rgb=col*(.67+.16*diffuse)*mix(1.,.6,late);
 else rgb=mix(blue27,vec3(1.,.67,.31),heat27);
`
