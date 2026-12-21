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
  vec3 r27=reflect(-V,N);
  vec2 g27=vec2(x-.86*z+.27*y,y-.47*z+.21*x);
  g27+=.029*sin(g27.yx*39.)+.012*cos(g27*106.+g27.yx*68.);
  g27=vec2(g27.x*.97-g27.y*.46,g27.y+.292*g27.x);
  vec2 f27=fract(g27*14.)-.5;
  float cut27=grain27(floor(g27*14.)+step(f27.x,f27.y)*.33);
  float flake27=grain27(floor(59.*g27));
  float glitter27=sat(dot(r27,normalize(vec3(.14,.62,.76)))+.176*(cut27-.5)+.088*flake27);
  float crimp27=.16+.38*cut27+.231*abs(N.y)+.201*flake27;
  vec3 patina27=mix(vec3(.49,.746,.654),vec3(.82,.548,.452),.5+.39*sin(4.*g27.x+sin(8.*g27.y)));
  bounce27=mix(bounce27,patina27,heat27*.61);
  vec3 rim27=mix(bounce27,vec3(.58,.57,.61),smoothstep(2.58,3.39,z));
  rgb=rim27*(crimp27+.61*glitter27)*(.6+.31*abs(r27.x))+
      mix(vec3(.342,.479,.946),vec3(.98,.952,.901),heat27)*pow(glitter27,21.)*pow(cut27,3.)+vec3(.029,.016,.008)*heat27*flake27;
  rgb*=.69+.283*sat(y/4.);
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
