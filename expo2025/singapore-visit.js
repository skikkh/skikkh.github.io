// S11。GBRC No.23 の断面、PLATEAU 3-76-0 と協会の360°実写を基準にする。
// u はリングから東へ、v は右（南）。各部の高さは世界座標で扱う。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
const C=.999765,S=.021695,PI=Math.PI,TAU=2*PI
const {sin,cos,hypot,abs,min,max}=Math
const clamp=t=>min(1,max(0,t))
const xyz=(u,y,v)=>[-288.131+C*u+S*v,y,-5.126-S*u+C*v]
const local=(x,z)=>[(x+288.131)*C-(z+5.126)*S,(z+5.126)*C+(x+288.131)*S]
const polar=(a,r,y)=>[cos(a)*r,y,sin(a)*r]
const lerp=(a,b,t)=>a+(b-a)*t
const angleEnd=3.6*PI
function ramp(a){
 const n=a/PI,i=min(3,Math.floor(n))
 const y=[3.1,4.26,5.51,6.82,7.49]
 return lerp(y[i],y[i+1],clamp((n-i)/(i===3?.6:1)))
}
const intro=x=>2.073+.627*clamp((x-5)/8)
const link=x=>3.1-.4*clamp((x-10.1)/6.7)
const upper=x=>7.49+.17*Math.round(3*clamp((x-5.85)/1.17))
const landing=(x,z)=>8-.088*clamp((z-x+8.4)/1.35)
const island=[[10.4,-3.2],[11,-4.25],[15,-4.15],[18.9,-4.6],[20.2,-4.12],[21,-3.15],[20.5,-2.05],[18.65,-1.62],[15.2,-2.02],[11.5,-1.76],[10.55,-2.33],[10.4,-3.2]]
// timber 205の鉢上面。鉢の照合.tsv参照。半径・上端・枝葉の頂高・葉形。
const pots=[
 [-13.206,-12.449,0.212,0.505,0.795,2],
 [-13.059,-7.175,0.527,1.146,2.1,1],
 [-12.913,-8.182,0.447,0.954,1.95,1],
 [-12.382,-12.247,0.447,0.933,3.6,0],
 [-12.266,-11.084,0.527,0.594,3.45,0],
 [-11.908,-8.608,0.522,1.128,3.45,1],
 [-11.792,-9.697,0.527,1.128,3.45,0],
 [-11.085,-10.847,0.527,0.594,4.05,0],
 [-11.062,-11.909,0.447,0.91,3.6,0],
 [-10.092,-11.721,0.527,1.105,3.6,0],
 [-9.156,-11.22,0.527,1.105,3.75,0],
 [-8.14,-11.532,0.527,1.105,3.3,0],
 [-7.105,-11.273,0.522,1.105,3.45,0],
 [-6.215,-10.696,0.522,1.105,3.45,0],
 [-14.236,11.752,0.301,0.862,0.862,5],
 [-14.173,9.489,0.296,0.862,1.35,2],
 [-14.127,12.475,0.372,0.642,1.2,2],
 [-14.126,8.964,0.226,0.717,0.717,5],
 [-14.072,9.935,0.159,0.562,0.562,5],
 [-14.04,11.088,0.156,0.562,0.562,5],
 [-13.68,10.839,0.226,0.717,0.897,2],
 [-13.645,10.246,0.372,0.642,1.242,2],
 [-13.64,11.435,0.367,0.637,1.2,2],
 [-13.564,9.176,0.367,0.857,1.35,2],
 [-13.108,12.192,0.367,0.812,1.412,2],
 [-12.902,8.82,0.367,0.857,1.457,2],
 [-12.365,12.057,0.372,0.792,1.392,2],
 [-12.236,9.136,0.367,0.857,1.457,2],
 [-11.47,12.183,0.527,1.186,3.6,0],
 [-11.429,11.116,0.527,1.186,3.9,0],
 [-11.348,9.025,0.527,1.186,3.75,0],
 [-10.525,11.698,0.522,1.186,1.786,4],
 [-10.39,9.542,0.522,1.186,1.786,4],
 [-9.504,11.965,0.522,1.186,3.75,0],
 [-9.354,9.948,0.522,1.186,3.9,0],
 [-8.452,11.816,0.527,1.141,3.9,0],
 [-8.321,10.272,0.527,1.186,3.74,0],
 [-7.392,11.734,0.522,1.138,3.6,0],
 [-7.298,10.668,0.522,1.186,3.45,0],
 [-6.339,11.585,0.527,1.138,3.6,0],
 [-5.293,11.502,0.527,1.101,3.6,0],
 [-4.241,11.387,0.522,1.123,4.05,0],
 [-3.181,11.287,0.527,1.123,3.6,0],
 [-2.129,11.163,0.522,1.123,3.75,0],
 [-1.069,11.056,0.527,1.123,3.45,0],
 [0.018,10.925,0.522,1.141,3.9,0],
 [1.092,10.814,0.522,1.124,3.75,0],
 [2.17,10.711,0.527,1.146,3.6,0],
 [3.226,10.579,0.527,1.126,4.05,0],
 [4.322,10.472,0.522,1.132,4.35,0],
 [5.382,10.349,0.527,1.123,4.2,0],
 [6.438,10.25,0.527,1.123,1.723,4],
 [7.503,10.134,0.527,1.123,1.723,4],
 [8.559,10.019,0.527,1.123,1.723,4],
 [9.615,9.903,0.527,1.111,1.711,4],
 [10.662,9.796,0.527,1.111,1.711,4],
 [11.722,9.68,0.522,1.111,1.711,4]
]
const beds=[
 [15.7,-5.63,.65,1.12,2.38],[17,-5.61,.68,.83,2.99],[18.42,-5.53,.74,1,2.61],[19.82,-5.54,.64,1,3.04],
 [21.23,-5.47,.76,.88,2.76],[22.61,-5.33,.64,.85,2.8],[23.94,-5.3,.72,.95,2.55],
 [16.3,-4.5,.53,.61,1.09],[17.35,-4.32,.5,.53,.87],[18.49,-4.18,.61,.46,.95],[19.72,-4.2,.58,.49,.98],[20.9,-4.3,.53,.51,1.13],
 [22,-4.28,.49,.6,1.29],[23.22,-4.14,.58,.53,1.09],[24.32,-4.16,.47,.63,1.38],
 [27.38,-4.27,.67,.73,2.54],[28.12,-3.03,.72,.92,2.72],[27.9,-1.65,.59,.6,1.38],
 [18.52,2.8,.65,.76,2.68],[19.88,2.99,.66,.82,2.51],[19.19,1.9,.48,.49,1.01]
]
const shelves=[[12,-3.3,3.3,.53],[14.9,-3.3,1.87,.53],[13.05,-1.43,1.5,.87],[13.42,1.47,2.65,.57]]
const gardenSeats=[[17.95,-2.75,2.15,.75],[21,-2.77,1.84,.77],[26.7,-2.05,.66,1.53]]
const cafeTables=Array.from({length:9},(_,i)=>[3.28*cos(2.36+i*.296),3.28*sin(2.36+i*.296)])
const nearRect=(x,z,[u,v,w,d])=>abs(u-x)<w*.5+.24&&abs(v-z)<d*.5+.24
function nearLine(x,z,line,w){
 for(let j=1;j<line.length;j++){
  const [u,v]=line[j-1],dx=line[j][0]-u,dz=line[j][1]-v
  const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz))
  if((x-u-t*dx)**2+(z-v-t*dz)**2<w*w)return true
 }
 return false
}

// 近景に含まれる実際の坂・踏面を1m格子に索引化。上下に重なる折返し階段を高さで選ぶ。
function treads(mesh){
 const grid=new Map(),p=mesh.geometry.attributes.position,I=mesh.geometry.index.array
 const point=i=>{
  const [x,z]=local(p.getX(i),p.getZ(i))
  return [x,p.getY(i),z]
 }
 for(const [start,end] of [[3120,3909],[47384,47386],[50009,50034],[58266,58306],[60900,61100],[61730,61790],[62150,62207],[62815,62867],[76981,76998]]){
  for(let i=3*start;i<3*end;i+=3){
   const [x,y,z]=point(I[i]),[X,Y,Z]=point(I[i+1]),[u,v,s]=point(I[i+2])
   const A=X-x,B=Z-z,D=u-x,E=s-z,K=B*D-A*E
   if(K<.000015||y<.03||max(y,Y,v)-min(y,Y,v)>.36||i>=150000&&(x<5.64||z<2.98||max(y,Y,v)-min(y,Y,v)>.007))continue
   // 外階段の踏板に重なる支持材の上端を除く。
   if(start===60900&&y<2||start===62815&&abs(y-6.082)<.006)continue
   const face=[x,y,z,-E/K,D/K,B/K,-A/K,Y-y,v-y]
   for(let a=Math.floor(min(x,X,u));a<=max(x,X,u);a++)for(let b=Math.floor(min(z,Z,s));b<=max(z,Z,s);b++){
    const k=a+64*b
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(face)
   }
  }
 }
 return (x,z,h)=>{
  const faces=grid.get(Math.floor(x)+64*Math.floor(z))
  if(!faces)return
  let best,dist=.28
  for(const [u,y,v,a,b,c,d,e,f] of faces){
   const s=a*(x-u)+b*(z-v),t=c*(x-u)+d*(z-v)
   if(s<-.002||t<-.002||s+t>1.002)continue
   const level=y+s*e+t*f,gap=abs(level-h)
   if(gap<dist){dist=gap;best=level}
  }
  return best
 }
}
function access(mesh){
 const tread=treads(mesh)
 return function singaporeFloor(X,Z,eye){
  if(X< -304||X> -256||Z< -18.4||Z>8.4)return
  const [x,z]=local(X,Z),h=eye-1.67,r=hypot(x,z)
  const within=y=>abs(y-h)<.29
  // 北の三連の折返しと正面の短い階段。
  if(h<2.36&&x<4.94&&(z<0||x< -7)){
   if(x>3.15&&x<5&&z> -9.18&&z< -8.05&&within(2.073))return 2.073
   const y=tread(x,z,h)
   if(y!=null){
    if(x>4.53&&(z< -9.18||z> -8.05))return false
    if(z<1.18&&x< -2&&(abs(r-10.2)<.18||abs(r-12.23)<.17)&&z> -8.8)return false
    if(x>-.6&&z< -9.93+.085*x)return false
    return y
   }
  }
  // 外階段は３段の踊り場と連続した踏面。2階の業務口には進めない。
  const side=z-x+7.06
  if(x>5.45&&x<15.9&&z>2.89&&side>0){
   const y=tread(x,z,h)
   if(y!=null){
    if(side<.32&&y<7.8||z>10.1-.103*x-.18||z<7.75-.095*x&&z>7.36-.095*x&&x>8.38&&x<11.54&&abs(y-2.62)>.19&&abs(y-5.27)>.19&&abs(y-7.91)>.19)return false
    return y
   }
   if(x>5.78&&z>7.5&&z<9.38&&x<6.05&&h<.3)return .076
  }
  if(h>7.56&&x>13.85&&x<15.71&&z>5.8&&abs(z+x-21.79)<.77&&abs(side)<2.1)return landing(x,z)
  if(h<.4){
   if(hypot(x+3.91,z-6.49)<.36||pots.some(([u,v,w])=>hypot(x-u,z-v)<w+.18))return false
   const along=.5*x+.866025*z,off=.866025*x-.5*z
   if(along>3.54&&along<7.28&&abs(off-.04)<.84)return .04
   if(r<4.41){
    if(r>4.11||x>2.1&&z> -3.59&&z<2.83||x<.91&&r>3.62||cafeTables.some(([a,b])=>hypot(x-a,z-b)<.48))return false
    return .04
   }
   if(x> -8.28&&x<5.81&&z>5.32&&z<9.29&&r>6.98)return .022
   if(x> -13.9&&x< -7.54&&z>4.68&&z<7.85)return .022
   if(z> -1&&z<1.37&&x< -12.61&&x> -14.85)return .032
   if(x< -8.18&&x> -12.78&&z>3.42&&z<5.3&&h<.23)return .09
   if(r<8.26||x>=5.89&&x<31.46&&z<min(8.43,max(2.57,x-7.06))&&z> -10.23+.092*x)return false
   return
  }
  // 球内の2周弱のらせん。半径5.87mの梁際から外へは口の部分のみ。
  if(x>4.48&&x<8.74&&abs(z)<1.06){
   if(h<3.43&&within(3.1))return 3.1
   if(h>7.18&&within(upper(x)))return upper(x)
  }
  if(r>6.15&&r<7.55){
   let a=Math.atan2(z,x)
   if(a<0)a+=TAU
   for(const t of [a,a+TAU]){
    if(t<=angleEnd&&within(ramp(t)))return ramp(t)
   }
  }
  if(abs(Math.atan2(z,x)+.4*PI)<.14&&r>5.18&&r<7.5&&within(7.49))return 7.49
  if(r<5.62){
   if(within(7.49))return 7.49
   if(within(3.1))return r<2.66||[0,1,2,3].some(i=>hypot(x-cos(PI*.25+i*PI*.5)*4.86,z-sin(PI*.25+i*PI*.5)*4.86)<.44)?false:3.1
  }
  if(h<3.46){
   if(x>4.4&&x<8.81&&z> -9.18+.082*(x-4.86)&&z< -8.05&&within(intro(x)))return intro(x)
   if(x>7.85&&x<25.19&&z> -8.61+.061*(x-8)&&z<(x>16.69?1.36:1.95)){
    if([[17.8,-5.04],[21.36,-1.45],[14.77,-.88]].some(([a,b])=>hypot(x-a,z-b)<.43))return false
    if(x<10.38&&abs(z)>.95&&z> -1.4)return false
    if(x<10.48&&z> -4.97+.8*(x-8.61)&&z< -1.36)return false
    if(nearLine(x,z,island,.88)||x>11.05&&x<20&&z< -2&&z> -4.08)return false
    const y=z< -4.28?intro(x):link(x)
    return within(y)?y:false
   }
  }
  if(h>7.55&&x>8.35&&x<29.7&&z> -6.5&&z<min(6.52,x-7.39)){
   if(x<10.72&&abs(z)>.95||x<16.44&&z< -2.95||x<16.45&&z>2.1&&x<14.1)return false
   if(beds.some(([u,v,w])=>hypot(x-u,z-v)<w+.22)||shelves.some(b=>nearRect(x,z,b))||gardenSeats.some(b=>nearRect(x,z,b)))return false
   if(x>20.03&&z>3.08||hypot(x-27.16,z-.79)<.46||hypot(x-19.16,z-3.83)<.48||hypot(x-16.5,z+3.91)<.47)return false
   return landing(x,z)
  }
  return false
 }
}

// 材質を色と仕上げでまとめる。0 外部、1 室内、2 発光、3 光球、4 鏡面、5 床、6 印刷・映像、7 葉、8 手すり・ガラス、9 庭の灯、10 既設鉢への投光。
function builder(meshes,light,mobile){
 const runs=[],paint=new Map()
 let seed=31,atlas
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function ink(c){
  if(!paint.has(c))paint.set(c,new T.Color(c).toArray())
  return paint.get(c)
 }
 const shader=varying+air+`
 uniform float captureFloor;
 uniform sampler2D singaporePrint;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P);
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  float edge=1.-abs(dot(n,eye));
  float kind=floor(U.x+.01);
  float illum=0.62+.31*abs(n.y)+.11*n.x-.09*n.z;
  float duskLevel=max(night,after);
  vec3 result=col*illum;
  vec2 d=P.xz+vec2(288.131,5.126);
  vec2 room=mat2(.999765,.021695,-.021695,.999765)*d;
  float opacity=1.;
  if(kind>9.5){
   // 既設面と等しい深度の画素にだけ加算。足元の落ち影と奥の方の減衰を残す。
   float up=smoothstep(.012,.46,P.y);
   float face=.57+.42*max(0.,dot(n,normalize(vec3(-.79,.46,.31))));
   float front=1.-smoothstep(-13.,-9.3,room.x);
   float sign=smoothstep(8.5,10.25,room.y)*(1.-smoothstep(12.2,13.,room.y));
   float hot=exp(-1.32*abs(room.x+13.17))*sign;
   vec3 reflected=mix(vec3(.261,.252,.243),vec3(.126,.106,.092)*(.59+.51*sign),duskLevel);
   result=reflected*(.69+.31*up)*face*(.31+.77*front)+hot*up*vec3(.213,.176,.154)*duskLevel;
  }else if(kind>8.5){
   result=mix(vec3(.82,.835,.85),col*2.12,duskLevel)+.27*edge*edge;
  }else if(kind>7.5){
   float lateral=dot(eye.xz,normalize(d));
   float line=pow(.5+.5*sin(6.*P.x+3.*P.z+4.*lateral),19.);
   float glint=pow(max(dot(n,normalize(vec3(-.45,.89,.25))),0.),16.);
   result=col*(.27+.25*edge)+vec3(.53,.45,.36)*line+.97*glint;
   opacity=.19+.52*pow(edge,3.)+.15*line+glint*.2;
  }else if(kind<.5||kind>6.5){
    float f=.43+.52*max(0.,dot(sun,n))+.14*abs(n.y);
    if(kind>6.5)f=.94+.87*abs(dot(n,sun));
    vec3 lit=col*vec3(.51,.425,.36)*(.69+.42*abs(n.y));
    float uplight=exp(-1.5*abs(room.x+13.12)-1.4*max(0.,abs(room.y-11.07)-1.26)-.74*abs(P.y-1.21));
    result=mix(col*f,lit+uplight*col*3.57,duskLevel);
  }else if(kind>5.5){
    vec3 rgb=texture2D(singaporePrint,vec2((U.x-6.)*2.,U.y)).rgb;
    result=rgb*rgb*col;
  }else if(kind>4.5){
    float r=length(d);
    float gold=exp(-6.*abs(r-2.16));
    result+=vec3(.28,.14,.039)*gold+vec3(.058,.044,.092)*exp(-1.2*abs(r-2.8));
    result+=.018*edge*edge;
  }else if(kind>3.5){
    float stripe=sin((P.x+P.z)*5.+3.*eye.x-4.*eye.z);
    result=mix(col*vec3(.32,.36,.45),col*(1.23-.45*n.y),.51+.48*stripe)+.23*pow(edge,3.);
  }else if(kind>2.5){
    result=col*(1.18+.36*n.y)+.46*pow(edge,4.);
  }else if(kind>1.5)result=col*1.57;
  // 上階は北側の高窓からの昼光。夜はバーの腰壁、天井縁と花の内照が床に落ちる。
  if(room.x>9.7&&P.y>7.87&&P.y<11.51&&kind>.5&&kind<5.5){
   float shelf=exp(-.75*max(0.,abs(room.x-25.1)-2.85)-.5*abs(room.y-4.38));
   float high=exp(-1.82*abs(P.y-10.91));
   float pink=exp(-.83*abs(room.y+3.78-.95*sin(room.x*.54)));
   float garden=exp(-.79*abs(room.y+4.82));
   float gold=exp(-1.03*abs(room.y-3.34)-1.54*max(0.,abs(room.x-25.09)-3.02));
   vec3 nightFill=vec3(.28,.247,.246)+vec3(.45,.54,.274)*garden;
   nightFill+=vec3(1.,.77,.46)*shelf+vec3(.47,.22,.43)*high*(.2+pink);
   if(room.y< -6.73)nightFill*=.078;
   if(room.x<16.4)nightFill+=vec3(.434,.391,.322);
   if(room.y< -3.26&&room.y> -6.72){
    float hot=pow(.5+.5*cos(3.5*room.x-.75*P.y),2.);
    nightFill+=vec3(.96,.72,.43)*hot*garden;
    if(col.g>col.r*1.13)result*=1.72+.83*hot;
   }
   if(kind<1.5||kind>3.5)result*=mix(vec3(.87+.21*garden),nightFill,duskLevel);
   if(P.y<8.02&&n.y>.8){
    result+=.16*edge*edge*vec3(.92,.84,.86);
    result+=vec3(.217,.135,.068)*gold*(1.+duskLevel);
    result+=vec3(.053,.021,.046)*pink*duskLevel;
   }
   if(room.y>3.3&&room.y<3.4&&kind>3.5)result+=vec3(.11,.131,.164)*n.z*n.z;
   result+=vec3(.13,.048,.109)*high*pink;
  }
  if(P.y<7.72&&P.y>2.33&&room.x>9.53&&kind>.5&&kind<5.5){
   float warm=smoothstep(17.8,22.9,room.x);
   float trunk=max(0.,1.-.42*distance(room,vec2(21.36,-1.45)));
   float cove=exp(-1.68*abs(min(25.38-room.x,1.57-room.y)));
   result*=1.+.84*warm+.49*trunk;
   if(kind<1.5){
    result+=vec3(.077,.054,.051)*warm+vec3(.121,.092,.054)*trunk;
    if(P.y<3.14&&n.y>.75)result+=vec3(.206,.147,.086)*cove;
   }
  }
  if(P.y<3.02&&kind>.5&&kind<1.5&&length(d)<4.85){
   float radius=length(d);
   float wash=smoothstep(3.57,4.43,radius)*smoothstep(.31,1.65,P.y);
   result*=vec3(1.27,1.17,1.08)*(1.+wash*(.07+.19*cos(atan(d.y,d.x)*14.)));
   if(P.y<.09)result*=.81+.18*exp(-abs(radius-2.58));
  }
  gl_FragColor=vec4(haze(result,P),opacity);
 }`
 function batch(title,zone='内',glass=false){
  let pos=[],colors=[],uv=[],idx=[]
  const vertex=([x,y,z],color,k,p)=>{
   pos.push(...(k===10?[x,y,z]:xyz(x,y,z)));colors.push(...ink(color))
   if(p)uv.push(6+.5*p[0]/2048,p[1]/1024)
   else uv.push(k,0)
   return pos.length/3-1
  }
  function quad(a,b,c,d,color,k=1,rect){
   const [u,v,w,h]=rect||[]
   const i=vertex(a,color,k,rect&&[u,v+h])
   vertex(b,color,k,rect&&[u+w,v+h]);vertex(c,color,k,rect&&[u+w,v])
   vertex(d,color,k,rect&&[u,v]);idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function wall(a,b,low,top,c,k=1,rect){
   quad([a[0],low,a[1]],[b[0],low,b[1]],[b[0],top,b[1]],[a[0],top,a[1]],c,k,rect)
  }
  function slab(x,z,w,d,y,c,k=1){
   quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,k)
  }
  function box(x,y,z,w,h,d,c,k=1){
   const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
   wall([a,l],[a,r],y,y+h,c,k);wall([b,l],[b,r],y,y+h,c,k)
   wall([a,l],[b,l],y,y+h,c,k);wall([a,r],[b,r],y,y+h,c,k)
   slab(x,z,w,d,y+h,c,k);slab(x,z,w,d,y,c,k)
  }
  function pipe(a,b,r,c,k=1,n=6,end=r,cap=true){
   const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z,L=hypot(dx,dy,dz)
   if(L<.00001)return
   const d=hypot(dx,dz),u=d?dz/d:1,v=d?-dx/d:0
   const i=pos.length/3
   for(let j=0;j<n;j++){
    const t=TAU*j/n,l=cos(t),s=sin(t)/L
    const U=u*l+dy*v*s,V=(dz*u-dx*v)*s,W=v*l-dy*u*s
    vertex([x+r*U,y+r*V,z+r*W],c,k);vertex([b[0]+end*U,b[1]+end*V,b[2]+end*W],c,k)
    const m=i+j*2,o=i+((j+1)%n)*2
    idx.push(m,o,m+1,o,o+1,m+1)
    if(cap&&j>0&&j<n-1)idx.push(i,o,m,i+1,m+1,o+1)
   }
  }
  const pillar=(x,z,y,h,r,c,k=1,n=10,a=r)=>pipe([x,y,z],[x,y+h,z],r,c,k,n,a)
  function orb(x,y,z,r,c,k=3,n=mobile?9:12){
   const i=pos.length/3,m=Math.round(n*.62)
   for(let j=0;j<=m;j++){
    const a=PI*j/m,R=r*sin(a)
    for(let t=0;t<n;t++){
     const b=TAU*t/n
     vertex([x+R*cos(b),y+r*cos(a),z+R*sin(b)],c,k)
     if(j){const k0=i+j*n+t,l=i+j*n+(t+1)%n;idx.push(k0,l,k0-n,l,l-n,k0-n)}
    }
   }
  }
  function reflectedFace(a,b,c){
   const i=vertex(a,0xffffff,10)
   vertex(b,0xffffff,10);vertex(c,0xffffff,10);idx.push(i,i+1,i+2)
  }
  function finish(){
   if(!idx.length)return
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(idx)
   const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:shader,vertexColors:true,side:T.DoubleSide,
    uniforms:{...light.uniforms,singaporePrint:{value:atlas}}})
   if(glass){mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true}
   if(zone==='鉢'){mat.depthFunc=T.EqualDepth;mat.blending=T.AdditiveBlending}
   const part=new T.Mesh(geo,mat)
   part.name='S11 '+title;part.userData.group=76
   meshes.push(part);runs.push([part,zone])
   pos=colors=uv=idx=null
  }
  return {quad,wall,slab,box,pipe,pillar,orb,reflectedFace,finish}
 }
 function print(){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=1024
  drawPrint(canvas.getContext('2d'),random)
  atlas=new T.CanvasTexture(canvas);atlas.flipY=false;atlas.anisotropy=4
 }
 function done(){
  runs[0][0].material.addEventListener('dispose',()=>{atlas.dispose();atlas.image.width=atlas.image.height=1})
  meshes.singaporeView=eye=>{
   const [x,z]=local(eye.x,eye.z),y=eye.y
   const inside=x> -8.9&&x<32&&abs(z)<10.5&&y<17
   for(const [part,zone] of runs){
    part.visible=zone==='外'||zone==='鉢'&&hypot(x,z)<45&&(!inside||y<3.24||abs(z)>6.5)||zone==='口'&&hypot(x,z)<53||
     inside&&(zone==='内'||zone==='下'&&y<3.26&&x<8||zone==='中'&&y>1.65&&y<8.44||
      zone==='上'&&y>6.45||zone==='庭'&&y>7.53&&x> -6.83)
   }
  }
 }
 return {random,batch,print,done,mobile}
}
const milk=0xeeeae5,ivory=0xe4dfd6,coal=0x181723,glow=0xffd49d

// 映像面はそれぞれVR 8秒、78秒、168秒の静止した構成。実写や文字入り画像をテクスチャにしない。
function drawPrint(g,rnd){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function spot(x,y,w,h,c,a=0){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()
 }
 const text=(s,x,y,size,c='#332e31')=>{
  g.font='600 '+size+'px sans-serif';g.fillStyle=c;g.textAlign='center';g.fillText(s,x,y)
 }
 const grad=g.createLinearGradient(0,0,0,510)
 for(const [a,c] of [[0,'#130f39'],[.36,'#291648'],[.7,'#183884'],[1,'#388cb4']])grad.addColorStop(a,c)
 rect(0,0,2048,512,grad)
 for(let i=0;i<3100;i++){
  const r=rnd()**5*1.14+.18
  spot(rnd()*2048,rnd()*489,r,r,'#ffffffbd')
 }
 function tree(x,y,h){
  for(let a=-1;a<=1;a++){
   const X=x+.27*h*a,Y=y-h*(1-.21*abs(a))
   g.strokeStyle='#90374d';g.lineWidth=h*.086;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-.1*h,y-h*.55,X,Y);g.stroke()
   for(let j=0;j<39;j++){
    const t=rnd()*TAU,r=h*.425*rnd(),z=r*sin(t)*.37
    spot(X+r*cos(t),Y+z,h*(.068+rnd()*.062),h*.058,z>0?'#1b5c52':rnd()>.6?'#a7d241':'#508842')
   }
   for(let j=0;j<22;j++)spot(X+(.5-rnd())*.67*h,Y-(.11+rnd()*.056)*h,h*.065,h*.037,'#e6e764')
  }
 }
 for(let i=0;i<27;i++){
  const x=rnd()*2048,y=140+rnd()*158
  for(let j=0;j<28;j++){
   const v=y-11*sin(j*.21)-rnd()*10
   spot(x+j*3.1,v,16,10,'#b19ab4',.15)
   spot(x+j*3.1,v-6,14,7,'#fff6bc',.15)
  }
 }
 // 168秒の静止場面に合わせ、樹冠の重なる島と手前の花を描く。
 for(let j=-1;j<5;j++){
  const x=88+j*510
  spot(x,473,269,34,'#73dbcb',-.04);spot(x,472,246,35,'#09254a',-.04)
  spot(x,454,215,47,'#285539')
  for(let i=0;i<12;i++)tree(x+(i-5.5)*36,438+15*rnd(),39+rnd()*56)
  for(let i=0;i<4;i++)tree(x+(i-1.5)*96,451+12*rnd(),74+rnd()*92)
  for(let i=0;i<215;i++){
   const X=x+(rnd()-.5)*392,Y=435+rnd()*37
   spot(X,Y,4+rnd()*7,4,rnd()>.8?'#cd6cb6':'#559a3e')
   if(i%4===0)spot(X,Y-6,2.5,2.5,'#fc9cbd')
  }
 }
 rect(0,512,2048,512,'#efeee9')
 rect(0,512,710,329,'#201d33')
 for(const [x,y,r] of [[74,134,19],[167,201,23],[232,104,16],[341,71,27],[387,169,14],[302,247,16],[488,76,11],[541,160,20],[660,155,28],[416,100,6]]){
  const a=g.createRadialGradient(x-r*.27,512+y-r*.27,1,x,512+y,r)
  a.addColorStop(0,'#e7f6ff');a.addColorStop(.7,y===247?'#36956a':'#72cbff');a.addColorStop(1,y>130?'#dc439d':'#532bb8')
  spot(x,y+512,r,r,a)
 }
 ;['大きな志が生まれ育つ場所。','ここは私たちの希望や'].forEach((s,i)=>{
  Array.from(s).forEach((t,j)=>text(t,583+16*i,592+14*j,12,'white'))
 })
 rect(720,512,480,298,'#94d8ec')
 for(let j=0;j<40;j++){
  const H=rnd()*98,X=723+rnd()*450
  rect(X,664-H,12,H,'#ebfbff');rect(X,666-H,3,H,'#7cb5d5')
 }
 for(let i=0;i<1200;i++)spot(720+rnd()*480,663+rnd()*140,rnd()*13+3,9,rnd()<.52?'#287643':'#88b840')
 g.lineWidth=9;g.strokeStyle='#dbe1bd';g.beginPath();g.moveTo(830,808);g.bezierCurveTo(1173,661,865,705,1142,638);g.stroke()
 text('あなたの夢を描きましょう',350,911,42);text('CREATE YOUR DREAMS',350,975,45)
 // 写真8-3の三層の案内。左の平面図と小字は輪郭・行のまとまりだけ。
 rect(719,841,160,166,'#f5f3ee')
 for(let i=0;i<3;i++){
  const y=852+43*i
  rect(733,y,47,31,'#9b9488');rect(734,y+1,45,29,'#f6f5ef')
  for(let j=0;j<3-i;j++){
   spot(746,y+15,18-j*4,15-j*3,'#958e8b')
   spot(746,y+15,17-j*4,14-j*3,'#f6f5ef')
  }
  text(String(3-i),790,y+10,14,'#9b3432')
  for(let j=0;j<[6,4,5][i];j++)rect(804,y+1+j*6,[51,48,32,46,39,47][j],2,'#726e6b')
 }
 text('SINGAPORE',797,998,11)
 // 北側の赤い幕。写真1-1、6-4。白抜きの円と館名。
 rect(883,814,311,69,'#c53146')
 spot(926,848,25,25,'white');spot(926,848,22,22,'#c53146')
 text('SG',926,855,21,'white');text('SINGAPORE',1062,861,36,'white')
 text('SHIOK  CAFÉ',1041,938,39,'#bb2534')
 rect(893,893,292,3,'#bb2534');rect(893,953,292,3,'#bb2534')
 for(let j=0;j<2;j++)for(let i=0;i<6;i++)rect(899+j*144,965+5*i,119+9*sin(i*23),1.4,'#84736b')
 rect(1208,836,810,172,'#f8f8f5')
 text('クラウド・バー',1334,886,26)
 text('CLOUD BAR',1334,915,19)
 text('↙',1494,905,44)
 text('ドリーム・ブティック',1657,881,25)
 text('DREAM BOUTIQUE',1632,912,18)
 text('出口',1863,881,24)
 text('EXIT',1863,912,18)
 text('→',1940,901,39)
 text('消火器',1314,992,27,'#af1723')
 // 写真8-4の受取口から月替わりまで。判読できない説明文は行の長さと濃淡を残す。
 const paper='#f8f4ea',red='#ad413a',grey='#938076'
 rect(1211,515,828,307,paper)
 function rows(x,y,w,n,c){
  for(let j=0;j<n;j++)for(let m=0;m<6;m++)rect(x+w*m/6,y+4*j,w*(.088+.067*abs(sin(j*5+m*31))),1.43,c)
 }
 function dish(x,y,j){
  spot(x,y,29,35,'#dbcaba',-.22);spot(x,y,27,33,'#fffaf4',-.22)
  spot(x,y,22,28,['#dd6b39','#e5bb6d','#edd78c','#da9b43','#b76031','#c95c2f'][j])
  for(let a=0;a<18;a++)spot(x+15*cos(a*2.4),y+19*sin(a*3.64),3,6,['#c67943','#ecd48d','#9a542d','#55904a'][a%4],a)
 }
 text('PICK UP HERE',1275,598,11)
 rows(1249,566,52,2,grey)
 text('フードメニュー',1380,541,10)
 text('FOOD MENU',1371,552,8)
 for(let i=0;i<5;i++){
  const x=1424+i*122
  rect(x,518,1,144,'#c7c3bf')
  const label=['ラクサ','チキンライス','','','チキンサテー'][i]
  if(label)text(label,x+34,544,9)
  else rows(x+6,534,48,3,grey)
  rows(x+6,555,44,2,grey);rows(x+6,615,107,3,grey);rows(x+6,635,104,2,grey)
  dish(x+86,568,i)
 }
 text('ドリンクメニュー',1285,689,13)
 text('DRINKS MENU',1270,702,10)
 ;['アイスカフェラテ','アイスティー','ミネラルウォーター','カラマンシーソーダ','ジンジャーエール','オレンジジュース','パイナップルジュース'].forEach((s,i)=>{
  const x=i<3?1288:1483,y=i<3?726+32*i:691+31*(i-3)
  text(s,x,y,11);rows(x-51,y+7,67,1,grey)
 })
 text('今月の限定メニュー',1692,692,15)
 text('DISH OF THE MONTH',1688,706,12)
 rect(1608,714,320,105,red);dish(1667,765,5)
 text('チリクラブ・ソース',1789,737,12,paper)
 text('（揚げパン付き）',1783,752,11,paper)
 for(let i=0;i<5;i++)spot(1742+i*18,765,5,5,'#f3c194')
 rows(1734,778,164,3,paper);rows(1734,796,170,3,paper)
 // 赤い腰壁の白タイル。四弁の花とつるを繰り返す。
 rect(1440,949,67,67,'#f9eae1')
 for(let j=0;j<4;j++){
  const a=j*PI/2
  spot(1473+cos(a)*14,982+sin(a)*14,11,3,'#a83d3a',a)
  for(const sign of [-1,1]){
   const x=1473+cos(a)*22+sign*sin(a)*12,y=982+sin(a)*22-sign*cos(a)*12
   spot(x,y,8,6,'#a83d3a',a)
   spot(x+cos(a),y+sin(a),7,4,'#f9eae1',a)
  }
 }
 spot(1473,982,4,4,'#942d2b')
}

function landscape(b){
 const {random:r,mobile}=b
 const out=b.batch('外坂沿いと館名の白鉢の枝葉','外'),garden=b.batch('窓際の高木・下草・ランとまわり縁','庭')
 function foliage(B,x,z,y,radius,H,type,room){
  const k=room?1:7
  const colors=room?[0x51843c,0x80a654,0x719d42,0x387332,0x69a534]:type===1?[0x254824,0x335427,0x537132,0x32532d]:[0x526c2e,0x8c9949,0x566f38,0x95a555,0x415628,0x667e38]
  function leaf(u,v,h,t,L,w,up,c){
   const a=L*cos(t),d=L*sin(t),j=w*sin(t),o=-w*cos(t),Y=h+up
   const m=[u+a*.54,Y*.51+h*.49+L*.24,v+d*.54]
   B.quad([u,h,v],[m[0]+j,m[1],m[2]+o],[u+a,Y,v+d],[m[0]-j,m[1],m[2]-o],c,k)
   if(room)B.quad([u,h+.003,v],[m[0]+j*.08,m[1]+.028,m[2]+o*.08],[u+a,Y+.002,v+d],[m[0]-j*.08,m[1]+.028,m[2]-o*.08],0x8ca557,1)
  }
  const size=H-y,low=type>1
  for(let j=0;j<(low?66:36);j++){
   const a=j*2.39996,d=radius*r()*.81,w=radius*(.27+r()*.63)
   leaf(x+d*cos(a),z+d*sin(a),y,a+r()*1.57,w,w*(.06+r()*.19),(.13+.83*r())*min(.36,size),colors[j%colors.length])
  }
  if(low&&room){
   // 窓側の低い鉢から前へ垂れる細い葉とシダ。
   for(let i=0;i<6;i++){
    const t=.53+.358*i+r()*.24,Z=z+radius*.53,u=x+.44*radius*cos(t)
    for(let j=0;j<8;j++){
     const f=j/8,v=Z+.42*f*sin(t),h=y+.155*sin(f*PI)-.19*f
     B.pipe([u+.52*f*cos(t),h,v],[u+.52*(f+.125)*cos(t),y+.155*sin((f+.125)*PI)-.19*(f+.125),v+.0525*sin(t)],.004,0x52772b,1,3,.003,false)
     for(const side of [-1,1])leaf(u+.52*f*cos(t),v,h,t+side*1.3,.098,.022,.035,colors[(i+j)%5])
    }
   }
  }
  if(low)return
  for(let j=0;j<(radius<.16?2:5);j++){
   const a=TAU*j/5,x0=x+radius*.31*cos(a),z0=z+radius*.31*sin(a)
   const height=size*(j===0?.94:.55+.36*r()),u=x0+.26*cos(a),v=z0+.26*sin(a)
   B.pipe([x0,y,z0],[u,y+height,v],room?.024:.034,room?0x526331:0x67533d,k,5,.012)
   for(let f=0;f<7;f++){
    const t=f*2.4+j,w=.31+.23*r(),s=f/7,L=.43+s*.44
    const m=lerp(x0,u,L),n=lerp(z0,v,L),h=y+height*L
    const end=[m+w*cos(t),h+.19,n+w*sin(t)]
    B.pipe([m,h,n],end,.009,room?0x62802e:0x594e38,k,3,.004,false)
    if(room){
     for(let q=0;q<9;q++){
      const g=q/10,F=t+(q%2?1:-1)*.95
      leaf(m+g*w*cos(t),n+g*w*sin(t),h+.19*g,F,.27,.034,.13-.3*g,colors[q%colors.length])
     }
    }else{
     for(let q=0;q<(mobile?9:16);q++){
      const A=q*2.39996,g=.19+.81*r(),d=.115+.139*r()
      leaf(m+g*w*cos(t),n+g*w*sin(t),h+.19*g,A,d,.039+.027*r(),r()*.285-.096,colors[Math.floor(r()*colors.length)])
     }
    }
   }
  }
 }
 for(const [x,z,R,y,H,t] of pots){
  if(t===5)continue
  out.pillar(x,z,y-.022,.027,R+.004,0xf4f2ef,0,24)
  out.pillar(x,z,y+.005,.006,R*.87,0x3e3924,0,22)
  foliage(out,x,z,y+.011,R,H,t,false)
 }
 // カフェ側の地被。204の弧状の既設白柵を内側からたどり、球の下側に納める。
 const fence=[5.86,6.01,6.22,6.42,6.6,6.74,6.86,6.98,7.09,7.2,7.29,7.33,7.4,7.59]
 for(let i=0;i<26;i++){
  const a=1.51+.04*i,R=lerp(fence[i>>1],fence[(i>>1)+1],i%2*.5)-.185
  const [x,,z]=polar(a,R,0)
  const y=7.705-Math.sqrt(9.32**2-R**2)
  const top=min(.59,y-.25)
  if(top>.08){
   const u=polar(a-.022,R,top),v=polar(a+.022,R,top)
   out.quad(polar(a-.022,R,.018),polar(a+.022,R,.018),v,u,ivory,0)
   out.pillar(x,z,top-.024,.025,.163,0x6b603b,0,12)
   foliage(out,x,z,top,.179,min(y-.031,top+.44),2,false)
   if(y>1.14)foliage(out,x,z,top,.158,min(y-.12,1.17+.21*sin(i*.86)),1,false)
  }
 }
 for(const [x,z,R,h,H] of beds){
  garden.pillar(x,z,8,h,R,milk,1,28)
  garden.pillar(x,z,8+h,.008,R-.04,0x423a25,1,28)
  foliage(garden,x,z,8+h,R,8+H,H<1.5?2:0,true)
 }
 for(let j=0;j<5;j++){
  const x=17.02+j*.77,y=9.1+sin(j*.96)*.11
  garden.box(x,8,-4.76,.77,y-8,.59,milk)
  garden.pillar(x,-4.76,y,.22,.105,ivory,1,12,.154)
  garden.pipe([x,y+.2,-4.76],[x+.12,y+.76,-4.76],.008,0x4f7125)
  for(let i=0;i<6;i++){
   const u=x+.12+.119*cos(i*3.14+j*.46)+.038*sin(i*.7),Y=y+.5+i*.058
   garden.pipe([x+.12,Y-.066,-4.76],[u,Y,-4.71],.005,0x6f8429,1,4)
   for(let l=0;l<5;l++)garden.orb(u+.041*cos(TAU*l/5),Y+.037*sin(TAU*l/5),-4.7,.035,[0xffbb96,0xdd87db,0xffb7d2,0xd280d5,0xfff2de][j],1,6)
   garden.orb(u,Y,-4.67,.021,0xc88434,1,6)
  }
 }
 for(const [x,z,h] of [[16.16,-4.2,1.33],[17.36,-3.96,1.29],[18.73,-4.3,1.89],[20.53,-4.22,1.02],[21.83,-4.12,1.62],[24.47,-4.07,1.27],[27.2,-4.31,1.32],[18.82,2.82,1.67]]){
  garden.pillar(x,z,8.42,h-.42,.012,0x8b633f)
  garden.orb(x,8+h,z,h>1.5?.128:.079,h>1.5?0xffcd7e:0xff98e6,9)
 }
 out.finish();garden.finish()
}

function doors(b){
 const D=b.batch('閉扉を引いた三つの開口と入口カーテン','口')
 // 入口・バーからの出口・カフェ。壁厚内の戸当りと枠、天井、床を隙間なくつなぐ。
 for(const [x,z,y,dx,dz,w,h] of [[4.865,-8.564,2.073,-.093,.995,1.83,2.30],[14.427,7.362,7.912,.708,.706,1.5,2.2],[2.433,4.129,.04,.866,-.5,2.3,2.23]]){
  const pt=(t,Y,s=0)=>[x+dx*t+dz*s,y+Y,z+dz*t-dx*s]
  for(const side of [-1,1]){
   const j=side*(w*.5-.041)
   D.pipe(pt(j,0),pt(j,h),.05,milk,0,8)
   D.pipe(pt(j,h),pt(-j,h),.045,ivory,0,8)
   if(z<0)for(let i=0;i<10;i++){
    const a=j-side*.013*i
    D.pipe(pt(a,0,-.024*sin(i*1.8)),pt(a,h,-.024*sin(i*1.8)),.022,i%2?0xece3db:0xcfc5bc,0)
   }
  }
  D.quad(pt(-w*.5,0,-.24),pt(w*.5,0,-.24),pt(w*.5,0,.18),pt(-w*.5,0,.18),ivory,0)
  if(z<0){
   D.quad(pt(-.85,0),pt(-.67,0),pt(-.67,h),pt(-.85,h),milk)
   D.pipe(pt(-.71,.93,-.024),pt(-.71,1.08,-.024),.017,coal)
   D.pipe(pt(-.71,.84,-.024),pt(-.71,.86,-.024),.01,coal)
   D.slab(4.21,-8.62,1.01,1.53,2.082,0x363539)
  }
 }
 // 北の白い格子に沿う幕。両端を留め、裾をわずかにたわませる。
 const cloth=(t,w)=>{
  const x=3.4-3.07*t
  return [x,4.03+1.07*w-.055*sin(PI*t),-10.51+.094*x-(.086+.056*sin(15*t+w))*sin(PI*t)]
 }
 for(let j=0;j<24;j++)for(let i=0;i<4;i++){
  const x=j/24,u=(j+1)/24,y=i/4,v=(i+1)/4
  const tone=1-.12*(1+sin(15*x+v))
  D.quad(cloth(x,y),cloth(u,y),cloth(u,v),cloth(x,v),0x010101*Math.round(245*tone),6,[888+300*x,818+60*(1-v),12.5,15])
 }
 // 館前の白い床と茶色の園路の境。館前階段には赤い段鼻と点状の警告を置く。
 D.quad([-14.34,.022,-6.52],[-11.5,.022,-6.21],[-11.5,.022,4.63],[-14.34,.022,4.84],0xd5d2cc,0)
 D.quad([-14.34,.022,4.84],[-11.5,.022,4.63],[5.85,.022,4.63],[5.85,.022,9.18],0xd8d4cf,0)
 D.quad([-14.34,.022,4.84],[5.85,.022,9.18],[-4.86,.022,9.18],[-14.34,.022,8.36],0xd8d4cf,0)
 for(let i=0;i<18;i++)for(let j=0;j<5;j++){
  const x=-12.36+i*.073-j*.026,z=4.72+i*.029+j*.065
  D.pillar(x,z,.023,.008,.016,0x955457,0,6)
 }
 // 写真8-3の白柵際の案内盤。上から3階、2階、1階を縦に並べている。
 D.pillar(-3.91,6.49,.023,.029,.163,milk,0,22)
 D.pillar(-3.91,6.49,.048,1.161,.026,milk,0,9)
 D.pipe([-3.894,1.535,6.478],[-3.926,1.535,6.502],.342,milk,0,42)
 D.wall([-4.061,6.327],[-3.797,6.679],1.31,1.757,0xffffff,6,[720,842,155,165])
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
  const x=-4.1-.39*j,z=7.17+.082*i
  D.box(x,.024,z,.356,.013,.024,0x982126,0)
 }
 for(let i=0;i<15;i++)for(let j=0;j<6;j++)D.pillar(-3.88+.058*j,6.75+.056*i,.023,.009,.014,0xb7a6a2,0,5)
 // 竣工写真6-3・6-4の三つの投光器と北西の舗装、排水格子。
 for(const [x,z,y] of [[-13.645,10.246,.642],[-13.64,11.435,.637],[-13.108,12.192,.812]]){
  D.pillar(x,z,y,.123,.024,0x262528,0,8)
  D.pipe([x,y+.107,z],[x+.051,y+.328,z-.022],.061,0x29292a,0,10,.077)
  D.pipe([x+.051,y+.328,z-.022],[x+.053,y+.331,z-.023],.065,0xffecc4,2,10)
 }
 D.quad([-13.82,.024,-6.41],[-13.56,.024,-12.89],[-11,.024,-13.09],[-11,.024,-6.37],0xdedcd5,0)
 D.quad([-11,.024,-13.09],[-3.81,.024,-12.44],[-3.81,.024,-10.33],[-11,.024,-9.98],0xdedcd5,0)
 D.quad([-14.46,.024,8.34],[-14.68,.024,13.01],[-10.7,.024,12.8],[-10.8,.024,8.3],0xdedcd5,0)
 D.quad([-10.7,.024,12.8],[-10.8,.024,8.3],[11.72,.024,9.06],[11.72,.024,10.37],0xd4cfc8,0)
 D.slab(-13.27,-11.72,.38,.525,.027,0x494944,0)
 for(let j=0;j<13;j++)D.box(-13.27,.028,-11.96+.04*j,.39,.009,.013,0x94938e,0)
 D.finish()
}

function exhibit(b){
 const A=b.batch('入口の映像壁・白い切り絵と樹冠の展示','中')
 const {random:r}=b
 const dark=0x22202e
 // 入口から上がる通路と、展示室1を巡って球内へつながる通路
 for(const [s,t] of [[4.84,8.8],[8.8,13],[13,26.42]]){
  A.quad([s,intro(s),-9.39+(s-5)*.081],[t,intro(t),-9.39+(t-5)*.081],[t,intro(t),-3.43],[s,intro(s),-3.43],0x575567)
 }
 for(const [s,t] of [[5.76,10.1],[10.1,16.7],[16.7,26.41]]){
  const width=s<10?1.2:2.32
  A.quad([s,link(s),-3.46],[t,link(t),-3.46],[t,link(t),width],[s,link(s),width],0x535263)
 }
 A.wall([4.86,-9.36],[26.3,-7.61],2,7.8,0x312841)
 A.wall([4.85,-7.69],[8.64,-4.62],2.03,7.83,0x4a2734)
 A.wall([8.61,-4.65],[10.42,-3.21],2,7.83,dark)
 A.wall([26.2,-7.62],[26.2,2.4],2,7.8,dark)
 A.wall([10.07,2.28],[26.2,2.28],2,7.8,dark)
 for(const s of [-1,1])A.wall([7.84,s*1.14],[10.15,s*1.14],3.09,5.35,0xc4c1c2)
 // 北壁は奥へ向かって狭まる。
 A.quad([8.67,7.645,-9.06],[26.4,7.645,-7.59],[26.4,7.645,2.34],[8.67,7.645,2.34],0x0f0d16)
 A.slab(7.1,-7.04,4.77,4.8,5.32,coal)
 function border(a,b,y){
  const [x,z]=a,[X,Z]=b,L=hypot(X-x,Z-z),n=Math.ceil(L/.117),u=(Z-z)/L,v=(x-X)/L
  A.wall(a,b,y,7.65,dark)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,U=lerp(x,X,t),V=lerp(z,Z,t)
   for(let j=0;j<3;j++){
    const d=.17+j*.18,H=.43+.26*sin(U*2.1+V+j*.22)+.13*(2-j)
    A.pillar(U+u*d,V+v*d,y,.16+H,.065,j===0?0x767183:0xb0a8b6,1,6)
   }
  }
  for(const [h,R,c,k] of [[.083,.021,glow,2],[.78,.022,ivory,1]]){
   A.pipe([x+u*.63,y+h,z+v*.63],[X+u*.63,y+h,Z+v*.63],R,c,k)
  }
  for(let i=0;i<n;i+=9)A.pillar(lerp(x,X,i/n)+u*.63,lerp(z,Z,i/n)+v*.63,y,.78,.015,milk)
 }
 for(let i=1;i<island.length;i++)border(island[i-1],island[i],2.7)
 border([26.11,2.16],[26.11,-7.35],2.7)
 border([16.74,2.16],[26.11,2.16],2.7)
 A.wall([21.05,2.131],[18.6,2.131],3.98,5.35,0xe6ffff,6,[724,517,466,287])
 A.wall([26.08,-4.23],[26.08,-.53],3.82,6.02,0xd8faff,6,[726,514,461,288])
 A.wall([14.96,-4.17],[11.02,-4.27],3.59,5.83,0xffffff,6,[2,515,705,320])
 A.wall([18.8,-4.63],[15.04,-4.18],3.73,5.82,0xf9fffd,6,[727,516,464,287])
 A.wall([15.18,-1.98],[18.6,-1.59],3.75,5.86,0xffffff,6,[727,516,464,287])
 A.wall([21.02,-3.09],[20.54,-2.03],3.92,5.33,0xffffff,6,[725,516,465,287])
 // 白い紙の幹と葉。細い葉軸に切れ込みのある葉身を左右に吊るす。
 for(let i=0;i<161;i++){
  const a=r()*TAU,x=i<43?10+r()*11:i>=106?21.58+r()*3.91:16.5+7.89*cos(a),z=i<43?-8.06+max(0,x-12)*.062+r()*.55:i>=106?-5.28+6.18*r():-2.87+4.47*sin(a)
  const Y=7.58-r()*1.49,L=.77+r()*1.04,F=Y-L,dx=.55*cos(i),dz=.55*sin(i)
  const c=i<43?[0xab83e6,0xbaa7ef,0x715693][i%3]:[0xede4ce,0xbdb5c2,0xffffff][i%3]
  A.pipe([x,7.66,z],[x,Y,z],.004,0x615673,1,3)
  A.pipe([x,Y,z],[x+dx,F,z+dz],.016,c,1,4)
  for(let j=1;j<12;j++){
   const s=j/12,u=x+s*dx,v=z+s*dz,h=Y-s*L
   for(const sign of [-1,1]){
    const w=sign*sin(PI*s)*(.53+r()*.35)
    A.quad([u,h,v],[u+dz*w*.68,h+.025,v-dx*w*.68],[u+dz*w,h-.14,v-dx*w],[u,h-.065,v],c)
   }
  }
 }
 for(const [x,z] of [[17.8,-5.04],[21.36,-1.45],[14.77,-.88]]){
  A.pillar(x,z,2.7,3.88,.176,0x968c8b,1,20)
  A.pillar(x,z,6.56,.12,1.47,milk,1,40)
  A.pillar(x,z,6.55,.009,1.392,0x699e95,1,40)
  for(let j=0;j<245;j++){
   const t=j*2.39996,h=2.77+3.74*r()
   A.quad([x+.18*cos(t),h,z+.18*sin(t)],[x+.18*cos(t+.113),h,z+.18*sin(t+.113)],[x+.18*cos(t+.113),h+.024,z+.18*sin(t+.113)],[x+.18*cos(t),h+.024,z+.18*sin(t)],0xffeedf,2)
  }
  for(let j=0;j<46;j++){
   const a=j*2.4,h=.91+r()*.47
   A.pipe([x,6.53,z],[x+cos(a)*h,6.53,z+sin(a)*h],.015,0x284949,1,4,.005)
  }
 }
 for(let i=0;i<65;i++){
  const x=6.24+r()*3.67,z=r()*1.6-.8,Y=5.22-r()*.16
  A.pillar(x,z,Y,5.37-Y,.051,i%4?0xabb1b6:0xb2e9ee,4,6)
 }
 for(let i=0;i<52;i++)A.pillar(10.2+15*r(),1.24-r()*8.15,7.616,.04,.042,ivory,2)
 A.finish()
}

function sphere(b){
 const W=b.batch('球内のらせん・内周手すりと渡り口','内')
 const A=b.batch('円盤形の端末・天井渦巻と光球','中')
 const H=b.batch('半球スクリーン・周回手すりと暗床','上')
 const F=b.batch('内周のガラス・透明な球体','中',true)
 const floor=0x47444e,pale=0xcec8c9
 W.pillar(0,0,2.94,.16,7.76,floor,5,84)
 W.pillar(0,0,7.27,.22,5.92,0x191624,1,84)
 H.pillar(0,0,7.491,.009,5.93,0x1a1721,1,84)
 for(let j=0;j<120;j++){
  const t=TAU*j/120,s=t+TAU/120,a=min(t,TAU-s)
  if(a>.132)W.quad(polar(t,7.855,3.1),polar(s,7.855,3.1),polar(s,7.855,9.56),polar(t,7.855,9.56),0x494455)
  else W.quad(polar(t,7.855,5.35),polar(s,7.855,5.35),polar(s,7.855,7.98),polar(t,7.855,7.98),0x484353)
  if(a>.174&&abs(t-1.6*PI)>.204){
   for(const h of [.43,1.06])H.pipe(polar(t,5.88,7.49+h),polar(s,5.88,7.49+h),.021,0x5d5863)
   if(j%4===0)H.pipe(polar(t,5.88,7.49),polar(t,5.88,8.54),.018,0x756c72)
  }
  if(a>.185){
   W.quad(polar(t,7.815,3.08),polar(s,7.815,3.08),polar(s,7.815,5.22),polar(t,7.815,5.22),0xb6afb0)
  }
 }
 // 半径は梁と外殻に収める。断面の踊場 4.26 / 5.51 / 6.82 mを通る。
 for(let j=0;j<216;j++){
  const a=j*PI/60,t=(j+1)*PI/60
  const point=(f,r,h)=>polar(f,r,ramp(f)+h)
  const p=(r,h)=>point(a,r,h),q=(r,h)=>point(t,r,h)
  W.quad(p(5.96,0),p(7.84,0),q(7.84,0),q(5.96,0),a>TAU?0x292634:floor)
  W.quad(p(5.96,-.087),p(7.84,-.087),q(7.84,-.087),q(5.96,-.087),0x514b59)
  W.quad(p(5.96,-.09),q(5.96,-.09),q(5.96,0),p(5.96,0),pale)
  if(j>3&&j<213){
   W.quad(p(5.96,0),q(5.96,0),q(5.96,.37),p(5.96,.37),0x96959e)
   W.pipe(p(5.98,1.08),q(5.98,1.08),.03,pale)
   F.quad(p(5.98,.364),q(5.98,.364),q(5.98,1.19),p(5.98,1.19),0x87aaa8,8)
   W.pipe(p(5.98,1.19),q(5.98,1.19),.006,0x7d9595,1,4)
   W.pipe(p(7.73,.81),q(7.73,.81),.027,pale)
   if(j%3===1)W.pipe(p(5.98,0),p(5.98,1.08),.022,0xb0a8ae)
   W.pipe(p(7.74,.055),q(7.74,.055),.016,0xf5bd65,2)
  }
 }
 for(let j=0;j<3;j++){
  const x=6.045+j*.39
  W.box(x,7.54+j*.17,0,.393,.12,2.4,0x272431)
 }
 W.box(8.61,7.84,0,3.7,.16,2.4,0x3e3940)
 W.box(6.75,2.96,0,1.98,.14,2.27,floor)
 for(const side of [-1,1]){
  W.wall([6.76,side*1.14],[10.52,side*1.14],7.975,10.58,0x413943)
  W.pipe([5.65,8.51,side*1.12],[7.21,9.04,side*1.12],.038,pale)
  W.pipe([7.21,9.04,side*1.12],[10.43,9.04,side*1.12],.038,pale)
 }
 W.slab(8.62,0,3.77,2.34,10.54,coal)
 const nearEnd=angleEnd+.135
 W.quad(polar(angleEnd-.14,5.82,7.487),polar(nearEnd,5.82,7.487),polar(nearEnd,6.15,7.487),polar(angleEnd-.14,6.15,7.487),floor)
 W.quad(polar(angleEnd,5.81,7.49),polar(nearEnd,5.81,7.49),polar(nearEnd,7.84,7.49),polar(angleEnd,7.84,7.49),floor)
 W.pipe(polar(nearEnd,5.85,8.56),polar(nearEnd,7.79,8.56),.03,pale)
 // 文字面もらせん外周に沿わせ、平板の角を通路に出さない。
 for(let j=0;j<12;j++){
  const t=3.497+.051*j,q=t+.051
  W.quad(polar(t,5.917,4.93),polar(q,5.917,4.93),polar(q,5.917,5.73),polar(t,5.917,5.73),0xdad3d4,6,[6+j*58,849,58,160])
 }
 W.finish()
 for(let j=0;j<4;j++){
  const [x,,z]=polar((j+.5)*PI/2,4.86,0)
  A.pillar(x,z,3.1,4.17,.175,0xd6cdd2,1,16)
 }
 // 渦状の白い短冊と天井からの吊線。
 for(let j=0;j<264;j++){
  const a=j*.033,r=5.59-.45*a,h=6.31-.39*sin(a*.67)
  const [x,,z]=polar(a,r,0)
  A.pillar(x,z,h,7.27-h,.024,pale,1,5)
  if(j%4===0){
   const y=h-.15-.39*b.random()
   A.pillar(x,z,y,h-y,.005,0x9c9aaa,1,3)
   ;(j%3?A:F).orb(x,y,z,.053+.112*b.random(),j%3?0xe9e5ff:0xebfaff,j%3?3:8,9)
  }
 }
 A.pillar(0,0,3.11,.052,2.12,0xffbc48,2,56)
 A.pillar(0,0,3.162,.16,2.17,0xd5c9cf,1,56)
 const pastel=[0xbec8ff,0xf2f1ff,0xf1acbb,0xecc7ed,0x87c3ea,0xf6d9ed]
 for(let i=0;i<76;i++){
  const a=2.39996*i,r=Math.sqrt((i+.5)/76)*1.84
  const [x,,z]=polar(a,r,0),y=3.6+b.random()*1.12+(1.9-r)*.59
  A.pillar(x,z,3.32,y-3.32,.009,0xb0a9b8,4,4)
  ;(i%4?A:F).orb(x,y,z,.069+.094*b.random(),i%4?pastel[i%6]:0xeafaff,i%4?3:8)
 }
 for(let i=0;i<10;i++){
  const a=TAU*i/10,u=cos(a),v=sin(a)
  A.pipe(polar(a,1.98,3.32),polar(a,2.16,4.04),.049,milk)
  A.pipe(polar(a,2.14,4.01),polar(a,2.19,4.105),.309,pale,1,32)
  A.pipe(polar(a,2.19,4.105),polar(a,2.196,4.116),.269,0xcdffff,2,32)
  A.pipe([2.197*u,4.116,2.197*v],[2.204*u,4.13,2.204*v],.239,0xabc6c3,1,32)
  const panel=(r,t)=>[u*(2.21+r)-t*v,4.134-r*.5,v*(2.21+r)+t*u]
  for(let j=0;j<13;j++){
   const marker=t=>panel(.089+.018*sin(t),.022*cos(t))
   A.pipe(marker(TAU*j/13),marker(TAU*(j+1)/13),.004,milk,2,4)
  }
  A.pipe(panel(-.101,-.067),panel(-.101,.067),.007,milk,2,4)
  A.pipe(panel(-.057,-.086),panel(-.057,.086),.004,milk,2,4)
  A.pipe(panel(.008,-.027),panel(.008,.027),.004,milk,2,4)
 }
 A.finish();F.finish()
 // 投影は上半球。協会実写168秒の雲、樹、島の位置関係を静止図にする。
 for(let j=0;j<96;j++){
  const a=TAU*j/96,t=TAU*(j+1)/96
  if(min(a,TAU-t)>.132)H.quad(polar(a,7.84,8.63),polar(t,7.84,8.63),polar(t,7.84,9.66),polar(a,7.84,9.66),0x15141d)
  for(let k=0;k<20;k++){
   if(k<2&&min(a,TAU-t)<=.132)continue
   const point=(s,n)=>polar(s,7.84*cos(n*PI/40),9.65+6.75*sin(n*PI/40))
   H.quad(point(a,k),point(t,k),point(t,k+1),point(a,k+1),0xffffff,6,[1+(j+48)%96*2045/96,1+(19-k)*508/20,2045/96,508/20])
  }
 }
 H.finish()
}

function shops(b){
 const G=b.batch('自然光の庭・物販・クラウドバー','庭'),D=b.batch('シオック・カフェ','下')
 const steel=0xbabfc1
 // サポート棟。屋上の太陽光パネルは既存の原版を維持する。
 // 階段に沿った斜めの外壁で床・天井とルーバーをそろえる。
 for(const [y,c] of [[8,0xc8c3ba],[11.48,0x99968f]]){
  G.quad([10.19,y,-7.05],[30.11,y,-7.05],[30.11,y,2.98],[10.19,y,2.98],c)
  G.quad([10.19,y,2.98],[30.11,y,2.98],[30.11,y,6.76],[13.97,y,6.76],c)
 }
 G.slab(10.2,0,1.36,2.3,8.002,0xc8c3ba)
 for(let i=0;i<40;i++){
  const z=-6.82+i*.338
  const x=max(10.22,z+7.19)
  G.box((30.09+x)/2,11.24,z,30.09-x,.24,.105,0xc5c2bb)
  if(i%5===0)G.box(20,11.28,z+.14,12,.023,.053,milk,2)
 }
 G.wall([29.97,-6.99],[29.97,6.8],8,11.46,milk)
 G.wall([10.28,-6.95],[10.28,-1.13],8,11.46,ivory)
 G.wall([10.28,1.13],[10.28,3.21],8,11.46,ivory)
 G.wall([10.25,-1.14],[10.25,1.14],10.5,11.46,ivory)
 G.wall([16.36,6.74],[30,6.74],8,11.45,ivory)
 G.wall([10.32,3.21],[13.86,6.75],7.98,11.43,ivory)
 G.wall([13.86,6.75],[15,7.87],10.11,11.42,ivory)
 G.wall([15,7.87],[16.36,6.74],7.98,11.43,ivory)
 G.quad([13.48,8,5.04],[16.72,8,5.04],[16.36,7.911,6.74],[14.93,7.911,7.96],0xc8c3ba)
 G.wall([10.22,-6.87],[30,-6.87],8,11.4,0xf6fbfb)
 for(let j=0;j<13;j++)G.box(10.25+j*1.627,8,-6.79,.081,3.4,.118,steel)
 for(const y of [8.08,10.74,11.17])G.box(20.05,y,-6.76,19.66,.095,.13,milk)
 // 庭の曲線に沿う天井ルーバー、丸柱、腰掛け
 for(let i=0;i<103;i++){
  const x=10.6+i*.183
  const z=-3.78+.95*sin(x*.54)
  G.pillar(x,z,10.79,.62,.026,milk,1,5)
  if(i<102)G.pipe([x,11.16,z],[x+.183,11.16,-3.78+.95*sin((x+.183)*.54)],.028,0xfec3ee,2,5)
 }
 for(const [x,z] of [[16.5,-3.91],[23.02,-4.92],[19.16,3.83],[27.16,.79]])G.pillar(x,z,8,3.32,.227,milk,1,24)
 for(const [x,z,w,d] of gardenSeats){
  for(let i=0;i<12;i++)G.box(x-w/2+w*(i+.5)/12,8.04,z,w*.078,.414+.066*sin(i*.37),d*(1-.47*((i-5.5)/6)**2),i%3?0xa97650:0xbc9363)
 }
 for(const [x,z,w,d] of shelves){
  const h=z< -2?2.09:1.08
  G.box(x,8,z,w,.115,d,milk)
  for(const t of [-1,1])G.box(x+t*(w-.04)/2,8,z,.041,h,d,milk)
  for(let j=0;j<4;j++){
   const y=8.16+(h-.22)*j/3
   G.box(x,y,z,w,.049,d,milk)
   if(j===3&&h>1.5)continue
   for(let i=0;i<Math.floor(w/.23);i++){
    const X=x-w*.5+.145+i*.228,Z=z+.024*sin(j*4+i)
    const c=[0xd47178,0x53828c,0xede3d0,0x95bcc8,0xf4bb86][(i+3*j)%5]
    const kind=(i*3+j)%8
    if(z> -2&&j===3&&X>13.18)continue
    if(kind<2){
     G.pillar(X,Z,y+.05,.14,.068,ivory,1,11)
     G.pillar(X,Z,y+.163,.024,.069,c,1,11)
     G.pillar(X,Z,y+.19,.003,.061,0x736659,1,11)
     G.box(X+.077,y+.081,Z,.037,.077,.023,ivory)
    }else if(kind<4){
     for(let r=0;r<4;r++)G.box(X+.006*sin(i*r),y+.051+r*.033,Z,.182,.031,.152,r%2?c:milk)
    }else if(kind===4||kind===5){
     G.orb(X,y+.13,Z,.083,0xb5d6e8,1,9)
     G.orb(X,y+.154,Z+.071,.034,0xd44e63,1,7)
     for(const k of [-1,1]){
      G.orb(X+.055*k,y+.18,Z+.008,.035,milk,1,6)
      G.orb(X+.029*k,y+.176,Z+.061,.009,coal,1,5)
     }
    }else{
     G.box(X,y+.052,Z,.149,.178,.116,ivory)
     G.box(X,y+.067,Z,.151,.052,.117,c)
     G.pipe([X-.042,y+.23,Z],[X,y+.298,Z],.009,0x777371)
     G.pipe([X+.042,y+.23,Z],[X,y+.298,Z],.009,0x777371)
     G.orb(X,y+.19,Z+.06,.032,c,1,7)
    }
   }
  }
 }
 // 写真3-14、赤い花柄の展示衣類と木の首台。
 const fx=13.45,fz=-1.41
 G.pillar(fx,fz,9.069,.051,.174,0x886a49,1,13)
 G.pillar(fx,fz,9.12,.71,.043,0x976f4b)
 G.pillar(fx,fz,9.77,.16,.074,0xca9a63,1,14)
 const shirt=0xc42642
 for(let i=0;i<22;i++){
  const t=TAU*i/22,T0=TAU*(i+1)/22
  const cloth=(s,z)=>[fx+.133*cos(s)*(1.-.19*sin(z*PI)),9.185+z*.572,fz+.214*sin(s)*(1.-.12*sin(z*PI))]
  for(let j=0;j<5;j++){
   const a=j*.2
   G.quad(cloth(t,a),cloth(T0,a),cloth(T0,a+.2),cloth(t,a+.2),i%5?shirt:0xb8243b)
   const [x,y,z]=cloth(t,a+.11)
   for(let n=0;n<5;n++)G.orb(x+.009*cos(n*1.26),y+.008*sin(n*1.26),z,.0054,0xffdcc7,1,4)
  }
  const neck=t=>[fx+.074*cos(t),9.818,fz+.083*sin(t)]
  G.quad(cloth(t,1),cloth(T0,1),neck(T0),neck(t),shirt)
 }
 for(const side of [-1,1]){
  G.pipe([fx,9.694,fz+side*.172],[fx,9.518,fz+side*.295],.091,shirt,1,12,.098)
  G.pipe([fx,9.52,fz+side*.295],[fx-.028,9.336,fz+side*.306],.046,0xc4915b,1,9,.04)
  G.pipe([fx-.028,9.336,fz+side*.306],[fx-.132,9.354,fz+side*.174],.04,0xbe935b,1,8,.032)
 }
 for(let j=0;j<5;j++)G.orb(fx-.132,9.29+j*.092,fz,.009,milk,1,5)
 G.box(25.09,8,3.87,6.1,1.09,1,steel,4)
 G.box(25.09,9.06,3.88,6.32,.084,1.15,milk)
 G.box(25.09,8.05,3.348,6.04,.066,.03,glow,2)
 G.box(25.09,8,6.15,6.32,3.2,.25,0xdfc5a5)
 // 9-6 の消火器側と棚上の積層材。
 for(const x of [20.48,29.32]){
  G.box(x,8.01,4.231,.96,2.24,.015,0xaaa7a5)
  G.box(x,8.01,4.22,.949,2.233,.014,0xe8e5df)
  G.box(x+.32,8.97,4.171,.175,.027,.077,steel,4)
 }
 for(const y of [9.64,10.25]){
  G.box(25.09,y,5.81,6.21,.078,.47,0x93795e)
  G.box(25.09,y-.051,5.86,6.16,.042,.11,glow,2)
  for(let j=0;j<39;j++){
   const x=22.22+j*.151,h=.14+(j%4)*.026
   G.pillar(x,5.81,y+.078,h,.051,j%3?0x6a3924:0x344941,1,8)
   G.pillar(x,5.81,y+.077+h,.078,.023,0x4d3020,1,8)
   G.pillar(x,5.81,y+.104,.056,.052,j%2?ivory:0xbf9343,1,8)
  }
 }
 G.box(22.72,9.144,3.91,.51,.218,.08,coal)
 G.box(21.086,8,4.35,1.84,3.29,.18,milk)
 G.box(29.03,8,4.35,1.85,3.29,.18,milk)
 G.wall([21.995,4.241],[20.21,4.241],9.12,10.11,0xffffff,6,[725,515,460,287])
 G.wall([21.77,4.256],[21.17,4.256],10.17,10.42,0xffffff,6,[1217,844,235,99])
 G.box(20.99,9.049,4.09,1.86,.096,.49,milk)
 G.box(24.94,10.75,3.15,2.2,.39,.07,milk)
 G.wall([26.03,3.11],[23.85,3.11],10.77,11.138,0xffffff,6,[1454,843,549,96])
 for(const x of [24.04,25.84])G.pillar(x,3.15,11.14,.29,.013,steel)
 G.wall([28.74,4.25],[28.39,4.25],8.59,8.75,0xffffff,6,[1243,954,142,51])
 G.pillar(28.58,4.08,8,.43,.084,0xaf2225)
 G.pillar(28.58,4.08,8.43,.075,.046,coal)
 G.box(28.58,8.49,4.08,.23,.032,.038,coal)
 for(let i=0;i<33;i++)G.box(22.15+i*.184,8.14,3.36,.007,.903,.016,0x948b81)
 for(const h of [9.54,10.03,10.52])G.box(25.12,h,5.67,6.1,.026,.056,0xffd6a0,2)
 G.finish()
 // 球下の別入口。半径4.76m。扉と同じ法線の両側に円形の内壁を戻す。
 D.pillar(0,0,0,.04,4.795,0xb3a798,1,72)
 D.pillar(0,0,2.89,.027,4.657,coal,1,72)
 for(let j=0;j<72;j++){
  const a=j*TAU/72,t=(j+1)*TAU/72
  if(j<9||j>=15)D.quad(polar(a,4.649,.04),polar(t,4.649,.04),polar(t,4.649,2.92),polar(a,4.649,2.92),milk)
  if(j%4===0){
   const [x,,z]=polar(a,3.14,0)
   D.pillar(x,z,2.826,.071,.078,0xfff0de,2)
  }
 }
 // 弧状の腰掛けと小卓。壁には複数段の絵皿、カウンターの赤い腰壁には菱形の透かし。
 for(let i=0;i<46;i++){
  const a=2.19+.061*i,d=a+.061
  D.quad(polar(a,3.84,.48),polar(d,3.84,.48),polar(d,4.62,.48),polar(a,4.62,.48),0xead0a6)
  D.quad(polar(a,3.84,.04),polar(d,3.84,.04),polar(d,3.84,.48),polar(a,3.84,.48),0xcfa87a)
  if(i%2)continue
  for(let j=0;j<3;j++){
   const y=.96+.439*j,c=i%3||j%2?0xad3625:0x784332
   D.pipe(polar(a,4.644,y),polar(a,4.585,y),.182,c,1,16)
   D.pipe(polar(a,4.585,y),polar(a,4.58,y),.153,0xf4d6b0,1,16)
   D.pipe(polar(a,4.58,y),polar(a,4.575,y),.051,c,1,10)
   for(let k=0;k<8;k++){
    const t=k*PI/4
    D.pipe(polar(a+.012*cos(t),4.57,y+.058*sin(t)),polar(a+.03*cos(t),4.57,y+.139*sin(t)),.021,c,1,4,.007)
   }
  }
  if(i%8===0)D.pipe(polar(a,4.62,2.42),polar(a,4.565,2.42),.12,0x3b3734,1,20)
 }
 D.box(2.84,.04,0,.93,.99,5.02,0xb33634)
 D.box(2.84,1.02,0,1.06,.078,5.15,ivory)
 D.box(2.83,2.28,0,.94,.61,5.16,milk)
 D.wall([2.354,-2.56],[2.354,0],2.289,2.871,0xffffff,6,[1215,518,820,146])
 D.wall([2.354,0],[2.354,2.56],2.289,2.871,0xffffff,6,[1215,672,820,146])
 D.box(2.75,.04,-2.91,.71,2.84,.74,milk)
 D.wall([2.389,-3.276],[2.389,-2.548],1.31,1.923,0xffffff,6,[888,886,305,118])
 D.wall([2.389,-3.276],[2.389,-2.548],1.923,2.13,0xefeee9)
 for(const z of [-1.71,.83,1.52]){
  D.pillar(2.57,z,2.142,.142,.049,ivory,1,10,.031)
  D.pillar(2.57,z,2.141,.004,.042,0xffefcc,2)
 }
 D.box(2.73,1.11,1.57,.12,.24,.46,coal)
 D.box(3.67,2.14,-.05,.943,.175,2.21,steel,4)
 for(let i=0;i<6;i++){
  const z=-.63+i*.516
  D.pillar(2.99,z,1.097,.115,.09,milk)
  D.pillar(3.41,z,1.085,.194,.128,steel,4,10)
 }
 D.box(3.46,.04,-.23,.68,1.03,4.47,steel,4)
 D.box(3.29,1.068,0,.84,.035,4.39,steel)
 // 厨房の炊飯器と棚、グラス類。人とメニューの更新状態は含めない。
 D.box(3.68,.15,-1.67,.34,1.94,.98,0x7f858c,4)
 for(const y of [1.28,1.66,2.02]){
  D.box(3.41,y,-1.66,.45,.046,.99,steel,4)
  for(let i=0;i<5;i++)D.pillar(3.32,-2.02+i*.168,y+.046,.13,.065,i%2?milk:0x978473)
 }
 D.pillar(3.21,-2.24,1.12,.29,.179,ivory,1,18)
 D.pillar(3.21,-2.24,1.41,.04,.193,steel,4,18)
 D.pillar(3.21,-2.24,1.45,.029,.067,coal)
 D.pillar(3.77,-.81,1.10,.22,.113,0xaa7b46,1,12)
 D.box(4.257,1.63,-.42,.17,.14,.49,0x313741)
 for(let j=0;j<6;j++)D.pillar(3.06,.245+.18*j,1.099,.143,.051,j%2?0x8e3930:0xe4c985)
 D.box(2.56,1.105,-.27,.26,.074,.41,coal)
 D.box(2.66,1.171,-.27,.103,.19,.38,coal)
 D.box(2.603,1.199,-.27,.024,.141,.34,0x7689a8)
 D.box(2.354,.67,0,.064,.361,5.12,milk)
 for(let j=0;j<20;j++)for(let i=0;i<2;i++){
  const z=-2.5+j*.25,y=.188+.242*i
  D.wall([2.37,z],[2.37,z+.248],y,y+.24,0xffffff,6,[1441,950,65,65])
 }
 for(const [x,z] of cafeTables){
  D.pillar(x,z,.04,.43,.128,0xead2b3,1,9,.247)
  D.pillar(x,z,.47,.034,.247,0xf6e0c4,1,9)
 }
 D.finish()
}

// 既設鉢の色は会場全体の205と共通。共有材質と元の面には触れず、
// 天端から照合した同じ面の同じ深度だけを対象に、写真6-3、6-4の反射光を重ねる。
// 常駐メッシュは転送後に頂点を解放する。timber.dat の該当57鉢だけ量子化値で保持。
// 1鉢101バイト = 側面番号、天端と底、24点のXZ。末尾は各側面48三角形の頂点番号。
function potReflection(b){
 const light=b.batch('白鉢の照り返し','鉢',true)
 const raw=Uint8Array.from(atob(
  'APsUpg1VALuHTwC4h0oAtIdGAK+HRACoh0MAoodEAJuHRgCUh0oAj4dPAIuHVQCIh1sAh4dhAIiHZwCLh2wAj4dwAJSHcgCah3MAoYdyAKiHcACuh2wAtIdn'+
  'ALiHYQC7h1sAvIcBJx6mDXkAaYpqAGeKWwBhik8AVopFAEmKPwA6ij0AKYo/ABiKRQAJik4A+4lbAPGJaQDqiXgA6ImIAOqJlgDxiaIA+4msAAiKsgAYirQA'+
  'KIqyADmKrABJiqMAVoqXAGCKiABnigJoG6YNWwDIiVYAu4lUAK2JVgCfiVsAkoljAIaJbQB9iXoAeImHAHaJlAB4iaAAfYmqAIaJsgCRibcAnom5AKyJuAC7'+
  'ibMAyImrANOJoADciZQA4YmHAOOJegDiiW4A3IljANSJAxsbpg2GALiHiACqh40AnYeVAJGHnwCJh6wAg4e5AIGHxgCDh9IAiIfcAJGH5ACch+oAqYfrALeH'+
  '6gDGh+UA04fdAN6H0gDnh8YA7Ye5AO+HrADth6AA54eVAN+HjQDTh4gAxocDQhamDY0AR4iPADaIlQAmiJ8AGYirAA+IuQAIiMgABojYAAiI5gAOiPIAGIj8'+
  'ACaIAgE1iAQBRogCAVaI/ABmiPMAdIjnAH6I2ACEiMkAh4i6AIWIqwB+iJ8AdIiWAGeIkABXiATmHaYNvgCHibwAdom+AGaJxABWic0ASYnZAD6J5wA4ifcA'+
  'NYkGATiJFAE+iSEBSIkqAVWJMAFliTIBdokxAYaJKwGWiSEBo4kVAa6JBwG0ifcAtonoALSJ2gCuic0ApInEAJeJAeYdpg0CATCJ8wAuieQAKInYAB6JzgAR'+
  'icgAAYnGAPCIyADgiM4A0IjXAMOI5AC4iPIAsogBAa+IEQGyiB8BuIgrAcKINQHPiDsB34g9AfCIOwEAiTUBEIksAR2JIAEoiREBLokBQhamDU8BoYg/AZ+I'+
  'MQGZiCUBj4gbAYGIFQFyiBMBYYgVAVGIGwFBiCQBNIgwASmIPwEjiE4BIIhdASOIbAEpiHgBM4iBAUCIiAFQiIoBYYiIAXGIggGBiHkBjohsAZmIXgGfiAHJ'+
  'GqYNTwEViEEBE4g1AQ2IKwEFiCMB+YceAeyHHAHehx0B0IciAcOHKgG3hzUBrodBAamHTgGnh1sBqYdnAa6HcgG3h3oBwod/Ac+HgQHdh38B7Id6AfmHcgEE'+
  'iGgBDYhcAROIAJQdpg2uATGInwEriJMBIYiKARSIhAEEiIEB84eDAeOHiQHTh5MBxoefAbuHrQG1h7wBsofMAbWH2gG7h+YBxYfwAdKH9gHih/gB84f2AQOI'+
  '8AETiOcBIIjbASuIzAExiL0BM4gAlB2mDRgCbIgKAmWI/gFbiPQBTojuAT6I7AEuiO4BHYj0AQ6I/QEAiAkC9ocYAu+HJwLthzYC74dFAvWHUQIAiFsCDYhh'+
  'AhyIYwItiGECPohbAk2IUgJbiEUCZYg3AmyIKAJuiAOUHaYNXgIFiGAC9IdmAuWHbwLXh3wCzYeKAsaHmQLEh6kCxoe3AsyHwwLXh80C5IfTAvOH1QIEiNMC'+
  'FYjNAiSIxAIyiLgCPIipAkOImgJFiIsCQ4h8Aj2IcAIyiGYCJYhgAhaIAJQdpg0AA2CI8gJaiOUCUIjcAkKI1gIziNQCIojWAhKI3AICiOUC9YfxAuqH/wLk'+
  'hw8D4YceA+OHLAPqhzkD9IdCAwGISAMRiEoDIYhJAzKIQwNCiDkDT4gtA1mIHwNgiA8DYogElB2mDTwDd4g6A2aIOwNWiEEDRohLAzmIVwMuiGUDKIh1AyaI'+
  'hAMoiJIDLoifAziIqANFiK4DVYiwA2aIrgN2iKgDhoifA5OIkwOeiIUDpIh1A6aIZgOkiFgDnohLA5SIQgOHiAUWGqYNCgBZkwUAUpMBAEmTAAA/kwEANpME'+
  'AC2TCgAlkxEAH5MZAByTIgAakyoAG5MzAB+TOgAlkz8ALZNDADWTRAA/k0MASJM/AFGTOgBZkzMAX5MrAGOTIgBkkxkAY5MRAF+TABYapg0bAE2SEwBJkgwA'+
  'Q5IGADySAwAzkgIAKZIDACCSBgAXkgsAD5ISAAmSGgAFkiMABJIsAAWSNAAJkjsAD5JBABaSRAAfkkUAKZJEADKSQQA7kjwAQ5I1AEmSLABMkiQATpIA8ham'+
  'DSUAxJMbAL+TEgC4kwwAr5MIAKSTBgCYkwcAjJMMAIGTEgB4kxsAcJMlAGyTMABqkzoAbJNFAHCTTQB3k1QAgZNYAIyTWgCXk1gAo5NUAK6TTgC4k0UAv5M7'+
  'AMOTMADFkwAFGKYNIQADkhsAAJIVAPyREQD2kQ8A8JEOAOmRDwDhkREA25EVANWRGgDRkSEAzpEnAM2RLgDOkTQA0JE5ANWRPQDakUAA4ZFBAOiRQADvkT0A'+
  '9pE5APyRNAAAki4AA5InAASSBswVpg0nAHCSJABtkiEAaZIfAGWSHgBgkh8AW5IhAFaSJABSkicAT5IrAE2SMABMkjUATZI5AE+SPQBSkkAAVpJBAFqSQgBf'+
  'kkEAZJJAAGmSPQBtkjkAcJI1AHKSMABzkiwAcpIAzBWmDTIAAJMuAP6SKgD7kicA95IlAPKSJQDtkiUA6JInAOOSKgDfki0A3JIyANqSNgDakjsA2pI/ANyS'+
  'QwDfkkYA45JIAOiSSADtkkgA8pJGAPaSQwD6kj8A/pI7AACTNwAAkwAFGKYNWADpklIA5pJMAOKSSADckkYA1ZJFAM6SRgDHkkgAwJJMALqSUQC2klcAs5Je'+
  'ALKSZQCzkmsAtpJwALqSdADAkncAx5J4AM6SdwDVknQA3JJwAOGSawDmkmUA6JJeAOmSBvIWpg1MAKySQwClkj0AnJI4AJGSNwCFkjgAeZI8AG6SQwBlkkwA'+
  'XpJWAFmSYQBXkmsAWZJ1AF2SfgBkkoUAbpKJAHmSiwCFkokAkJKFAJuSfwClknYArJJsALGSYQCyklYAsZIB3xamDWUARJNaAEOTUAA+k0cAN5NAAC6TPAAj'+
  'kzsAF5M8AAuTQAAAk0cA95JPAO+SWQDrkmQA6ZJvAOuSeQDvkoIA9pKIAACTjQALk44AFpONACKTiQAtk4IAN5N5AD6TbwBCkwcGGqYNSgDhkVIA2pFcANWR'+
  'ZwDUkXIA1ZF8ANqRhQDhkYwA6pGQAPWRkQABkpAADZKMABiShQAhkn0AKJJzAC2SaAAukl0ALZJTACmSSgAhkkMAGJI/AA2SPgABkj8A9pFDAOuRAWEZpg2j'+
  'AJ+TmACek44AmpOFAJKTfwCJk3oAfpN5AHKTegBnk34AXJOFAFKTjQBLk5gARpOiAEWTrQBGk7cAS5PAAFKTxwBbk8sAZpPMAHKTywB+k8cAiJPAAJKTuACZ'+
  'k64AnpMGBhqmDZ0A+5GUAPSRjQDrkYkA4JGIANSRiQDIkY0AvZGUALSRnACtkaYAqJGxAKaRvACokcYArJHPALSR1QC9kdoAyJHbANSR2gDfkdYA6pHPAPSR'+
  'xgD7kbwAAJKyAAGSpwAAkgcYGaYN2ABAk+EAOJPrADST9QAykwABM5MKATiTEwE/kxoBSJMeAVOTIAFfkx4Ba5MaAXaTEwF/kwsBh5MBAYuT9gCNk+sAi5Ph'+
  'AIeT2ACAk9IAdpPNAGuTzABgk80AVJPRAEmTAQYapg3+ACaS8wAlkukAIJLgABmS2gAQktUABZLUAPmR1QDtkdkA4pHgANmR6QDRkfMAzZH9AMuRCAHNkRIB'+
  '0ZEbAdiRIgHikSYB7ZEnAfiRJgEEkiIBD5IbARiSEwEgkgkBJJIGuh6mDT4BpZMyAZuTKAGOkyIBfpMgAW2TIgFdkygBTZMxAUCTPQE1k0wBL5NbASyTagEv'+
  'k3kBNZOFAT+TjwFMk5UBXJOXAW2TlQF9k48BjZOGAZqTeQGlk2sBq5NcAa2TTAGrkwG6HqYNXgEqk04BKJNAASKTNAEYkyoBC5MkAfuSIgHqkiQB2pIqAcqS'+
  'MwG9kj8BspJOAaySXQGpkmwBrJJ7AbKShwG8kpEByZKXAdmSmQHqkpcB+pKRAQqTiAEXk3sBIpNtASiTBboepg04ARaSLgEJkigB+pEmAemRKAHYkS4ByZE3'+
  'AbuRRAGxkVIBqpFhAaiRcQGqkX8BsZGLAbuRlQHIkZsB2JGdAeiRmwH5kZUBCJKMARaSfwEgknEBJ5JiASmSUwEnkkQBIZIAuh6mDbYBbZOoAWeTmwFdk5IB'+
  'T5OMAUCTigEvk4wBHpOSAQ+TmwEBk6cB95K1AfGSxQHuktQB8JLiAfeS7wEBk/gBDpP+AR6TAAIuk/4BP5P5AU+T7wFck+MBZpPVAW2TxQFvkwS6HqYNlgE3'+
  'kpQBJpKWARaSmwEGkqUB+ZGxAe6RvwHokc8B5ZHeAeiR7AHukfkB+JECAgWSCAIVkgoCJZIIAjaSAgJGkvkBU5LtAV6S3wFkks8BZpLAAWSSsgFekqUBVJKc'+
  'AUaSBLoepg0AAl6T/gFNkwACPZMFAi2TDwIgkxsCFZMpAg+TOQIMk0gCDpNWAhWTYwIfk2wCLJNyAjyTdAJMk3ICXZNsAm2TYwJ6k1cChJNJAouTOQKNkyoC'+
  'i5McAoWTDwJ7kwYCbZMEuh6mDQwCZpIKAlWSDAJEkhICNZIbAieSJwIdkjUCFpJFAhSSVAIWkmICHZJvAieSeAI0kn4CQ5KAAlSSfgJlknkCdJJvAoKSYwKM'+
  'klUCk5JFApWSNgKTkigCjZIbAoKSEgJ1kgEVHqYNsAJ4k6ACdpOSAnCThgJmk3wCWJN2AkmTdAI4k3YCKJN8AhiThQILk5ECAJOgAvqSrwL3kr4C+pLNAgCT'+
  '2QIKk+ICF5PoAieT6wI4k+kCSJPjAliT2QJlk80CcJO/AnaTALoepg2sAriSnQKxkpECp5KIApqSggKKkn8CepKBAmmShwJZkpECTJKdAkKSqwI7kroCOZLK'+
  'AjuS2AJBkuQCS5LuAlmS9AJokvYCeZL0AoqS7gKZkuUCp5LZArGSygK3krsCupIACx6mDRgDaJMKA2KT/QJYk/QCS5PuAjuT7AIqk+4CGpPzAgqT/QL9kgkD'+
  '8pIXA+ySJwPqkjYD7JJEA/KSUQP8kloDCZNgAxmTYgMqk2ADOpNbA0qTUQNXk0UDYpM3A2iTJwNrkwC6HqYNIAPmkhID4JIFA9WS/ALIkvYCuZL0AqiS9gKX'+
  'kvsCiJIFA3qSEQNwkh8DaZIvA2eSPgNpkkwDb5JZA3qSYgOHkmgDlpJqA6eSaAO4kmIDx5JZA9WSTQPfkj8D5pIvA+iSBgsepg2AA06TdANEk2oDNpNkAyeT'+
  'YgMWk2QDBZNqA/aScwPokn8D3pKOA9iSnQPVkqwD15K7A96SxwPoktED9ZLXAwWT2QMVk9cDJpPRAzaTyANDk7sDTZOtA1STngNWk44DVJMAgh2mDQQER5P2'+
  'A0CT6gM2k+ADKZPaAxmT2AMJk9oD+JLgA+mS6QPbkvUD0ZIEBMqSEwTIkiIEypIxBNCSPQTbkkcE6JJNBPeSTwQIk00EGZNHBCiTPgQ2kzEEQJMjBEeTFARJ'+
  'kwDWHaYNewQ2k20EMJNgBCWTVwQYk1EECZNPBPiSUQTnklcE2JJgBMqSbATAknoEuZKKBLeSmQS5kqcEv5K0BMqSvQTXksME5pLFBPeSxAQIk74EF5O0BCWT'+
  'qAQvk5oENpOLBDiTANYdpg3yBCeT5AQgk9gEFpPOBAmTyAT5ksYE6ZLIBNiSzgTIktcEu5LjBLGS8gSqkgEFqJIQBaqSHwWwkisFupI1BciSOwXXkj0F6JI7'+
  'BfiSNQUIkywFFZMfBSCTEQUmkwIFKZMA1h2mDWkFFZNbBQ6TTgUEk0UF95I/BeeSPQXXkj8FxpJFBbeSTgWpkloFn5JoBZiSeAWWkocFmJKVBZ6SogWpkqsF'+
  'tpKxBcWSswXWkrEF55KsBfaSogUEk5YFDpOIBRWTeAUXkwXWHaYNxgX0krwF55K2BdeStAXHkrYFtpK8BaaSxQWZktEFjpLgBYiS7wWGkv4FiJINBo6SGQaY'+
  'kiMGppIpBrWSKwbGkikG1pIjBuaSGgbzkg0G/pL/BQST8AUHk+AFBJPSBf6SABUepg1bBvKSTQbrkkAG4ZI3BtSSMQbFki8GtJIwBqOSNgaUkkAGhpJMBnyS'+
  'WgZ1kmoGc5J5BnWShwZ7kpQGhpKdBpOSowaikqUGs5KjBsSSnQbTkpQG4ZKIBuuSegbykmoG9JIE2B2mDaoGtJKoBqOSqgaTkq8Gg5K5BnaSxQZrktMGZZLj'+
  'BmOS8gZlkgAHa5INB3WSFgeCkhwHkpIeB6OSHAezkhYHw5INB9CSAQfbkvMG4ZLjBuOS1AbhksYG25K5BtGSsAbEkgAnHqYNTQfSkj8Hy5IzB8GSKQe0kiMH'+
  'pJIhB5SSIweDkikHc5IyB2aSPgdckk0HVZJcB1OSawdVknoHW5KGB2WSkAdzkpYHgpKYB5OSlgekkpAHs5KHB8GSegfLkmwH0ZJdB9SSAOAdpg3EB7+Stge4'+
  'kqoHrpKgB6GSmgeRkpgHgZKaB3CSoAdgkqkHU5K1B0mSxAdCktMHQJLiB0KS8QdIkv0HUpIGCGCSDAhvkg8IgJINCJGSBwigkv0HrpLxB7iS4we+ktQHwZID'+
  '9R2mDRQIcZIVCGCSGwhQkiUIQ5IxCDmSPwgykk4IMJJeCDKSbAg4knkIQpKCCFCSiAhfkooIcJKICIGSggiQknkInpJtCKiSXwiukk8IsZJACK+SMgiokiUI'+
  'npIcCJGSFgiBkgTTHaYNjQhwkosIX5KNCE6Skwg/kpwIMZKpCCeStwggksYIHpLWCCCS5AgnkvAIMZL6CD6SAAlNkgIJXpIACW+S+gh+kvEIjJLlCJaS1gid'+
  'kscIn5K4CJ2SqQiXkp0IjJKTCH+SBNMdpg0FCWCSAglQkgQJP5IKCTCSFAkikiAJGJIuCRGSPQkPkk0JEZJbCReSZwkiknEJL5J3CT6SeQlPkncJYJJxCW+S'+
  'aAl9klwJh5JNCY6SPgmQki8JjpIgCYeSFAl9kgsJcJIA0x2mDaYJfZKYCXeSjAlskoIJX5J8CVCSegk/knwJLpKCCR+SiwkRkpcJB5KmCQCStQn+kcQJAJLT'+
  'CQeS3wkRkukJHpLvCS6S8Qk+ku8JT5LpCV+S4AlsktMJdpLFCX2Stgl/kgHTHaYNLQpukh0KbJIPCmWSAwpbkvkJTpLzCT6S8QkukvMJHZL5CQ2SAgoAkg4K'+
  '9pEdCu+RLArtkTsK75FKCvWRVgr/kWAKDZJmChySaAotkmYKPpJgCk2SVwpbkkoKZZI8CmuSAKcdpg2UCluShgpVknoKSpJwCj2SagoukmgKHZJqCgyScAr9'+
  'kXkK75GFCuWRlArekaMK3JGyCt6RwQrlkc0K75HXCvyR3QoMkt8KHJLdCi2S1wo9ks4KSpLBClSSswpbkqQKXZIApx2mDQsLSpL8CkSS8Ao6kuYKLZLgCh2S'+
  '3goMkuAK/JHmCuyR7wrfkfwK1JEKC86RGQvMkSkLzpE3C9SRQwvekU0L65FTC/uRVQsMklMLHJJNCyySRAs5kjgLRJIpC0qSGgtNkgGnHaYNkQs8koILOpJ0'+
  'CzSSZwsqkl4LHJJYCw2SVgv8kVgL65FeC9yRZwvOkXMLxJGBC76RkQu7kaALvZGuC8SRuwvOkcQL25HKC+uRzAv7kcoLDJLFCxySuwspkq8LM5KhCzqSEBEp'+
  'KSgQDxAoKCcPDg8nJyYOJQ0ODiYlJAwNDSUkIwsMDCQjIgoLCyMiIQkKCiIhIAgJCSEgBwggIB8HBgcfHx4GBQYeHh0FBAUdHRwEAwQcHBsDAgMbGxoCAQIa'+
  'GhkBAAEZGRgAFwAYGC8XFhcvLy4WFRYuLi0VFBUtLSwUExQsLCsTEhMrKyoSERIqKikRERIqKikREBEpKSgQDxAoKCcPJg4PDycmJQ0ODiYlJAwNDSUkIwsM'+
  'DCQjIgoLCyMiIQkKCiIhCAkhISAIBwggIB8HBgcfHx4GBQYeHh0FBAUdHRwEAwQcHBsDAgMbGxoCAQIaGhkBAAEZGRgAFwAYGC8XFhcvLy4WFRYuLi0VFBUt'+
  'LSwUExQsLCsTEhMrKyoSDQ4mJiUNDA0lJSQMCwwkJCMLIgoLCyMiIQkKCiIhIAgJCSEgHwcICCAfHgYHBx8eHQUGBh4dBAUdHRwEAwQcHBsDAgMbGxoCAQIa'+
  'GhkBAAEZGRgAFwAYGC8XFhcvLy4WFRYuLi0VFBUtLSwUExQsLCsTEhMrKyoSERIqKikREBEpKSgQDxAoKCcPDg8nJyYOCwwkJCMLCgsjIyIKCQoiIiEJIAgJ'+
  'CSEgHwcICCAfHgYHBx8eHQUGBh4dHAQFBR0cGwMEBBwbAgMbGxoCAQIaGhkBAAEZGRgAFwAYGC8XFhcvLy4WFRYuLi0VFBUtLSwUExQsLCsTEhMrKyoSERIq'+
  'KikREBEpKSgQDxAoKCcPDg8nJyYODQ4mJiUNDA0lJSQMDA0lJSQMCwwkJCMLCgsjIyIKIQkKCiIhIAgJCSEgHwcICCAfHgYHBx8eHQUGBh4dHAQFBR0cAwQc'+
  'HBsDAgMbGxoCAQIaGhkBAAEZGRgAFwAYGC8XFhcvLy4WFRYuLi0VFBUtLSwUExQsLCsTEhMrKyoSERIqKikREBEpKSgQDxAoKCcPDg8nJyYODQ4mJiUNDg8n'+
  'JyYODQ4mJiUNDA0lJSQMIwsMDCQjIgoLCyMiIQkKCiIhIAgJCSEgHwcICCAfHgYHBx8eBQYeHh0FBAUdHRwEAwQcHBsDAgMbGxoCAQIaGhkBAAEZGRgAFwAY'+
  'GC8XFhcvLy4WFRYuLi0VFBUtLSwUExQsLCsTEhMrKyoSERIqKikREBEpKSgQDxAoKCcPDxAoKCcPDg8nJyYODQ4mJiUNJAwNDSUkIwsMDCQjIgoLCyMiIQkK'+
  'CiIhIAgJCSEgHwcICCAfBgcfHx4GBQYeHh0FBAUdHRwEAwQcHBsDAgMbGxoCAQIaGhkBAAEZGRgAFwAYGC8XFhcvLy4WFRYuLi0VFBUtLSwUExQsLCsTEhMr'+
  'KyoSERIqKikREBEpKSgQCAkhISAIBwggIB8HBgcfHx4GHQUGBh4dHAQFBR0cGwMEBBwbGgIDAxsaGQECAhoZGAABARkYFwAYGC8XFhcvLy4WFRYuLi0VFBUt'+
  'LSwUExQsLCsTEhMrKyoSERIqKikREBEpKSgQDxAoKCcPDg8nJyYODQ4mJiUNDA0lJSQMCwwkJCMLCgsjIyIKCQoiIiEJ'
 ),v=>v.charCodeAt(0))
 const view=new DataView(raw.buffer)
 const origin=[-302.4092712402344, -0.9601749777793884, -300.0703430175781],span=[580.044677734375, 17.877553939819336, 533.7339477539062]
 let off=0
 function point(d){
  off+=2
  return origin[d]+span[d]*view.getUint16(off-2,true)/65534
 }
 for(let j=0;j<pots.length;j++){
  let index=101*57+raw[off++]*144
  const y=point(1),floor=point(1),pts=[]
  for(let k=0;k<24;k++){
   const x=point(0),z=point(2)
   pts[k]=[x,y,z];pts[k+24]=[x,floor,z]
  }
  for(let k=0;k<48;k++)light.reflectedFace(pts[raw[index++]],pts[raw[index++]],pts[raw[index++]])
  if(pots[j][5]===5)for(let k=1;k<23;k++)light.reflectedFace(pts[0],pts[k],pts[k+1])
 }
 light.finish()
}

export function singaporeVisit(meshes,light,mobile){
 const base=meshes.find(m=>m.userData.label==='3-76-0')
 if(base?.geometry?.index?.count!==77264*3||meshes.singaporeFloor)return
 const I=base.geometry.index
 const doorsOnly=[856,857,1302,1303,1405,1406]
 if(!doorsOnly.every(i=>base.geometry.attributes.venue.getX(I.getX(3*i))===32))return
 meshes.singaporeFloor=access(base)
 shellFinish(base,meshes)
 const b=builder(meshes,light,mobile)
 b.print();doors(b);exhibit(b);sphere(b);shops(b);landscape(b);potReflection(b);b.done()
 // 他部材の面番号は変えない。文字・ディスクの処理の後にこの扉だけを退避する。
 for(const i of doorsOnly)I.array.fill(I.getX(i*3),i*3+1,i*3+3)
 I.needsUpdate=true
}

// 既存の円盤の立体外縁とFRPは残す。接近時にアルミの折返しを赤から白に変化させる。
// 協会VR冒頭とHUNE夜景。光量の時間変化はfacade-lamps.jsが担う。
function shellFinish(base,meshes){
 const mat=base.material,anchor='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!mat.fragmentShader?.includes(anchor))return
 mat.fragmentShader=mat.fragmentShader.replace(anchor,`
 #ifdef LUMINOUS_SHELL
 if(emitter>.5){
   vec3 nS=normalize(P-vec3(-288.131,7.705,-5.126));
   float t=asin(clamp(nS.y,-1.,1.));
   float h=t*35.8;
   float row=floor(h);
   float cells=max(8.,floor(209.*cos((row+.5)/35.8)+.5));
   float k=atan(nS.x,nS.z)*.159154943*cells+row*.5;
   float d=abs(fract(k)-.5);
   float edge=fract(h)-.035-.87*d*d;
   float blur=min(.24,.038+dist*.0026);
   float occ=1.-smoothstep(.015,blur+.032,abs(edge));
   float arc=1.-smoothstep(.018,blur+.041,abs(edge-.093));
   float fade=1.-smoothstep(26.,59.,dist);
   float cap=smoothstep(.08,.69,nS.y);
   float amount=.58+.36*sin(floor(k)*37.+row*28.);
   float energy=smoothstep(.4,.96,max(night,after));
   float S11=pow(max(.0,dot(reflect(-view,nS),sun)),32.);
   result*=1.+fade*(.09*amount-.33*occ);
   result+=fade*(S11*vec3(.177,.136,.095)*(1.-energy)+arc*amount*mix(vec3(.088,.025,.012),vec3(.48,.54,.62)*cap,energy));
   result+=vec3(.119,.017,.009)*energy*(1.-smoothstep(2.6,6.95,P.y));
 }else if(emitter<.1&&P.x< -283.&&P.y<4.4&&P.z< -1.&&base.r>.25&&base.g>base.r*.7){
   float fill=1.-smoothstep(15.,33.,dist);
   result+=base*fill*mix(vec3(.132),vec3(.083,.122,.191),max(night,after));
 }
 #endif
 `+anchor)
 mat.needsUpdate=true
 const lip=meshes.find(m=>m.name==='第14便 091 円盤の重なり')?.material
 if(lip)lip.fragmentShader=lip.fragmentShader.replace('vec3(.188,.032,.038)','vec3(.114,.017,.018)')
}
