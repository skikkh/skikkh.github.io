// S11。GBRC No.23 の断面、PLATEAU 3-76-0 と協会の360°実写を基準にする。
// u はリングから東へ、v は右（南）。各部の高さは世界座標で扱う。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {attachDetail} from './detail-assets.js'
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
 [16.3,-4.5,.53,.61,1.09],[17.15,-4.01,.36,.48,.87],[18.13,-3.55,.332,.407,.79],[19.26,-3.56,.335,.412,.807],[20.9,-4.3,.53,.51,1.13],
 [22,-4.28,.49,.6,1.29],[23.22,-4.14,.58,.53,1.09],[24.32,-4.16,.47,.63,1.38],
 [27.38,-4.27,.67,.73,2.54],[28.12,-3.03,.72,.92,2.72],[27.9,-1.65,.59,.6,1.38],
 [18.52,2.8,.65,.76,2.68],[19.88,2.99,.66,.82,2.51],[19.19,1.9,.48,.49,1.01]
]
const shelves=[[12,-3.3,3.3,.53],[14.9,-3.3,1.87,.53],[13.05,-1.43,1.5,.87],[13.42,1.47,2.65,.57]]
const gardenSeats=[[17.95,-2.75,2.15,.75],[21,-2.77,1.84,.77],[26.7,-2.05,.66,1.53]]
// 鉢列の足元の縁石(写真0-8)、バー向かって左の曲面壁(写真9-6・9-15)、会計台(会期4-36)。
const curbLine=[[14.95,-4.8],[15.7,-4.1],[16.4,-3.66],[17.1,-3.3],[18.1,-3.18],[19.3,-3.18],[20.2,-3.42],[21.1,-3.56],[22.2,-3.6],[23.3,-3.4],[24.4,-3.5],[25.1,-4],[25.35,-4.75]]
const sleeve=[[28.2,4.255],[29.15,4.255],[29.45,4.15],[29.66,3.9],[29.76,3.5],[29.87,1.42],[29.93,1]]
const till=[11.25,1.95,1.3,.56]
const cafeTables=Array.from({length:9},(_,i)=>[3.28*cos(2.36+i*.296),3.28*sin(2.36+i*.296)])
// 公式VR109秒の柱4本の方位・見かけの幅から、撮影点は中心から3.76m、柱は60度間隔6本。
// 断面図の通り芯±3.75mに合わせると半径4.33m。調査/返却/実写比較.tsv 参照。
const roomPosts=Array.from({length:6},(_,i)=>polar(PI/6+i*PI/3,4.33,0)).map(([x,,z])=>[x,z])
// 公式VR168秒。出口の階段を0度として、手すり際の黒い台と丸い機器8基。
// 既設のらせんの口は実物より約15度南北にずれるため、その両側の2基だけ口に合わせて寄せる。
const fans=[28,70,105,151,202,263,311,338].map(a=>a*PI/180)
// 吊り管の下端。同じ109秒の仰角から求めた [角度,高さ]。
const waveNear=[[0,6.1],[45,5.95],[70,5.75],[96,5.48],[118,5.12],[132,5],[147,5.08],[157,5.2],[180,5.5],[212,5.53],[231,5.52],[269,5.45],[302,5.95],[330,6.1],[360,6.1]]
const waveFar=[[0,5.2],[72,5.25],[83,5],[102,4.84],[126,4.63],[144,4.53],[180,4.43],[222,4.44],[276,4.55],[302,4.78],[335,5.1],[360,5.2]]
function wave(list,a){
 const d=a*180/PI,i=list.findIndex(v=>v[0]>d),[x,y]=list[i-1],[X,Y]=list[i],t=(d-x)/(X-x)
 return lerp(y,Y,t*t*(3-2*t))
}
// 導入展示の北壁と、入口脇で球の外皮に接する側の縁。公式VR8・63・78秒。
const northEdge=[[22.2,-7.9],[21,-7.98],[19.8,-8.08],[18.6,-8.2],[17.4,-8.2],[16.2,-8.18],[15.1,-8.36],[13.9,-8.55],[12.7,-8.62],[11.5,-8.68],[10.3,-8.82],[9.3,-8.97]]
const westEdge=[[6.9,-5.65],[7.9,-4.85],[9.1,-4.5],[10.4,-4.45],[11,-4.28]]
// 光の通路の壁。公式VR92秒の床際から、幅2.1〜2.3m、北側の壁が南側より約0.9m展示室へ長い。
const hallNorth=[[7.84,-1.14],[10.2,-1.13],[11.2,-1.08],[12.1,-1.05],[12.8,-1.07],[13.2,-1.13]]
const hallSouth=[[7.84,1.14],[10.2,1.14],[11.1,1.12],[11.7,1.13],[12.08,1.17],[12.3,1.24]]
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
   if(within(7.49))return fans.some(a=>hypot(x-5.62*cos(a),z-5.62*sin(a))<.62)?false:7.49
   if(within(3.1))return r<2.2||r>5.02||roomPosts.some(([u,v])=>hypot(x-u,z-v)<.43)?false:3.1
  }
  if(h<3.46){
   if(x>4.4&&x<8.81&&z> -9.18+.082*(x-4.86)&&z< -8.05&&within(intro(x)))return intro(x)
   if(x>7.85&&x<25.19&&z> -8.61+.061*(x-8)&&z<(x>16.69?1.36:1.95)){
    if([[17.8,-5.04],[21.36,-1.45],[14.77,-.88]].some(([a,b])=>hypot(x-a,z-b)<.43))return false
    if(x<10.38&&abs(z)>.95&&z> -1.4)return false
   if(x<13.44&&z< -.83&&z> -1.95||x<13.3&&z>.93+.72*max(0,x-12.3))return false
    if(x<10.48&&z> -4.97+.8*(x-8.61)&&z< -1.36)return false
    if(nearLine(x,z,northEdge,.88)||nearLine(x,z,westEdge,.88))return false
    if(nearLine(x,z,island,.88)||x>11.05&&x<20&&z< -2&&z> -4.08)return false
    const y=z< -4.28?intro(x):link(x)
    return within(y)?y:false
   }
  }
  if(h>7.55&&x>8.35&&x<29.7&&z> -6.5&&z<min(6.52,x-7.39)){
   if(x<10.72&&abs(z)>.95||x<16.44&&z< -2.95||x<16.45&&z>2.1&&x<14.1)return false
   if(z< -3.75&&z> -4.984&&x>17.32&&x<20.263)return false
   if(beds.some(([u,v,w])=>hypot(x-u,z-v)<w+.22)||shelves.some(b=>nearRect(x,z,b))||gardenSeats.some(b=>nearRect(x,z,b)))return false
   if(x>26.394&&x<28.64&&z>2.743||x>29.4&&z>1.1)return false
   if(nearRect(x,z,till)||x<11.12&&z< -1.1||z< -3&&nearLine(x,z,curbLine,.2)||x>15&&x<25.4&&z< -4)return false
   if(x>20.03&&z>3.08||hypot(x-29.678,z-.79)<.46||hypot(x-19.16,z-3.83)<.48||hypot(x-16.5,z+3.91)<.47)return false
   return landing(x,z)
  }
  return false
 }
}

// 材質を色と仕上げでまとめる。0 外部、1 室内、2 発光、3 光球、4 鏡面、5 床、6 印刷・映像、7 葉、8 手すり・ガラス、9 庭の灯、10 既設鉢への投光。
function builder(meshes,light,mobile){
 const runs=[],paint=new Map()
 let seed=31,atlas
 const restart=n=>{seed=n}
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
  bool hall=room.x>7.86&&room.x<13.3&&abs(room.y)<1.34&&P.y>2.86&&P.y<7.64;
  if(kind>11.5){
   // 壁に直に刷った文字。印刷画像の濃い画素だけを残し、下の壁の陰影を隠さない。
   float ink=smoothstep(.16,.74,1.-texture2D(singaporePrint,vec2((U.x-12.)*2.,U.y)).g);
   result=col*(.72+.2*abs(n.y));opacity=.93*ink;
  }else if(kind>10.5){
   // 小球だけに球面の法線を補間。窓状の白い短冊と桃色・青の球の反射を重ねる。
   vec3 R=reflect(-eye,normalize(col*2.-1.));
   float a=atan(R.z,R.x);
   float rod=.17*pow(.5+.5*cos(a*78.),6.)*smoothstep(.06,.21,R.y)*(1.-smoothstep(.33,.45,R.y));
   float lower=exp(-22.*abs(R.y+.36));
   vec3 glint=vec3(rod)+lower*vec3(.27,.23,.36);
   for(int j=0;j<4;j++){
    float k=float(j);
    vec3 ref=normalize(vec3(sin(k*1.77),.41+.35*sin(k*2.63),cos(k*1.77)));
    glint+=mix(vec3(.79,.95,1.),vec3(1.,.55,.77),.5+.5*cos(k*4.))*pow(max(dot(ref,R),0.),94.);
   }
   result=glint+vec3(.19,.186,.35)+.36*edge*edge;
   opacity=clamp(.135+.48*edge*edge+dot(glint,vec3(.75)),.14,.96);
  }else if(kind>9.5){
   // 既設面と等しい深度の画素にだけ加算。足元の落ち影と奥の方の減衰を残す。
   float up=smoothstep(.012,.46,P.y);
   float face=.57+.42*max(0.,dot(n,normalize(vec3(-.79,.46,.31))));
   float front=1.-smoothstep(-13.,-9.3,room.x);
   float sign=smoothstep(8.5,10.25,room.y)*(1.-smoothstep(12.2,13.,room.y));
   float hot=exp(-1.32*abs(room.x+13.17))*sign;
   vec3 reflected=mix(vec3(.261,.252,.243),vec3(.126,.106,.092)*(.59+.51*sign),duskLevel);
   float northwest=(1.-smoothstep(-9.9,-7.4,room.y))*smoothstep(-13.,-9.87,room.x);
   result=reflected*(.46+.67*up)*face*(.44+.76*front+.61*northwest)+hot*up*vec3(.26,.21,.186)*duskLevel;
  }else if(kind>8.5){
   result=mix(mix(vec3(.82,.835,.85),col*1.15,.91),col*2.12,duskLevel)+.17*edge*edge;
  }else if(kind>7.5){
   float lateral=dot(eye.xz,normalize(d));
   float line=pow(.5+.5*sin(6.*P.x+3.*P.z+4.*lateral),19.);
   float glint=pow(max(dot(n,normalize(vec3(-.45,.89,.25))),0.),16.);
   result=col*(.27+.25*edge)+vec3(.53,.45,.36)*line+.97*glint;
   opacity=.19+.52*pow(edge,3.)+.15*line+glint*.2;
  }else if(kind<.5||kind>6.5){
    float f=.43+.52*max(0.,dot(sun,n))+.14*abs(n.y);
    if(kind>6.5)f=(.73+.71*abs(dot(n,sun))+.45*abs(n.y))*(.83+.21*smoothstep(.83,2.44,P.y));
    vec3 lit=col*vec3(.51,.425,.36)*(.69+.42*abs(n.y));
    float uplight=exp(-1.5*abs(room.x+13.12)-1.4*max(0.,abs(room.y-11.07)-1.26)-.74*abs(P.y-1.21));
    result=mix(col*f,lit+uplight*col*3.57,duskLevel);
  }else if(kind>5.5){
    vec3 rgb=texture2D(singaporePrint,vec2((U.x-6.)*2.,U.y)).rgb;
    result=rgb*rgb*col;
    // 入口右の札は壁と一緒に夜は暗くなる。
    if(room.x<4.8&&room.y< -7.&&room.y> -9.&&P.y>3.)result*=mix(vec3(.93),vec3(.42,.36,.32),duskLevel);
    if(room.x>10.5&&P.y>3.&&P.y<6.2&&U.y*${printH}.>512.&&U.y*${printH}.<841.){
     // 壁への投影は角が丸く、縁がにじむ。印刷画像の枠はそのまま使う。
     vec2 px=vec2((U.x-6.)*4096.,U.y*${printH}.);
     vec2 half_=px.x>716.?vec2(231.,144.):vec2(353.,160.);
     vec2 q=abs(px-(px.x>716.?vec2(957.,659.5):vec2(354.5,675.)))-half_+64.;
     result=mix(result,vec3(.012,.011,.019),smoothstep(-34.,-2.,length(max(q,0.))+min(max(q.x,q.y),0.)-64.));
    }
  }else if(kind>4.5){
    float r=length(d);
    float gold=exp(-6.*abs(r-1.65));
    result+=vec3(.28,.14,.039)*gold+vec3(.058,.044,.092)*exp(-1.2*abs(r-2.3));
    result+=.018*edge*edge;
  }else if(kind>3.5){
    float stripe=sin((P.x+P.z)*5.+3.*eye.x-4.*eye.z);
    result=mix(col*vec3(.32,.36,.45),col*(1.23-.45*n.y),.51+.48*stripe)+.23*pow(edge,3.);
    if(hall){
     // 光の通路の輪。銀色の帯の一部だけが、見る角度で虹色に変わる。
     float h=P.y*1.3+room.x*.7+room.y*.9+eye.x*1.7-eye.z*1.3+eye.y*2.1;
     vec3 hue=.5+.5*cos(6.28318*(h*1.4+vec3(0.,.67,.33)));
     float sheen=pow(abs(dot(n,normalize(vec3(.42,.36,.83)))),3.);
     result=mix(col*(.24+.66*sheen),hue*.94+.08,.76*smoothstep(.45,.93,sin(h*5.3+room.y*4.)))+.3*pow(edge,4.);
    }
  }else if(kind>2.5){
    result=col*(1.46+.59*n.y)+.32*pow(edge,4.);
    result+=vec3(.026,.01,.034);

  }else if(kind>1.5)result=col*1.57;
  // 上階は北側の高窓からの昼光。夜はバーの腰壁、天井縁と花の内照が床に落ちる。
  if(room.x>9.7&&P.y>7.87&&P.y<11.51&&kind>.5&&kind<5.5){
   float shelf=exp(-.75*max(0.,abs(room.x-25.1)-2.85)-.5*abs(room.y-4.38));
   float high=exp(-1.82*abs(P.y-10.91));
   float pink=exp(-.83*abs(room.y+3.78-.95*sin(room.x*.54)));
   float garden=exp(-.79*abs(room.y+4.82));
   float gold=exp(-1.03*abs(room.y-3.34)-1.54*max(0.,abs(room.x-25.09)-3.02));
   vec3 nightFill=vec3(.38,.344,.321)+vec3(.65,.69,.428)*garden;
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
   // 写真9-15。バー向かって左の壁は上部の管の裏から桃色に照らされる。
   if(kind<1.5&&room.x>28.1&&room.y>.9&&room.y<4.3)result+=vec3(.17,.055,.16)*(.25+.75*smoothstep(8.4,11.2,P.y))*(.16+duskLevel);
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
  // 3.10mの暗い展示室はディスクの周りに黄の光と透けた球の色を残す。
  if(P.y>3.05&&P.y<7.32&&dot(d,d)<62.){
   float radius=length(d);
   if(kind<1.5||kind>4.5&&kind<5.5){
    float bath=exp(-1.27*abs(radius-1.13));
    float point=exp(-.93*abs(P.y-4.25));
    if(P.y<3.39&&radius<1.63){
     vec3 glowS=mix(vec3(.15,.13,.54),vec3(.67,.09,.335),.5+.5*sin(1.82*room.x+2.31*room.y));
     result+=glowS*(.23+.37*bath)*(1.-.61*smoothstep(1.36,1.62,radius));
    }
    if(P.y<3.113&&radius>1.62){
     float g=exp(-6.4*(radius-1.62));
     result*=.86+.23*smoothstep(1.61,1.99,radius);
     result+=vec3(.47,.262,.043)*g;
     result+=vec3(.141,.093,.195)*bath*(.8+.2*cos(10.*atan(room.y,room.x)));
    }
    if(radius>5.73){
     // 外壁の足元の黄色い線は坂に沿って上がり、透明板越しに帯状ににじむ。
     float turn=atan(room.y,room.x);
     float slope=3.1+.3836*(turn<0.?turn+6.283185:turn);
     float s=exp(-4.6*abs(P.y-slope-.13))*smoothstep(7.5,7.78,radius);
     result+=vec3(.31,.189,.034)*s;
     if(P.y>5.55&&P.y<6.8&&radius<5.98)result*=1.42;
     if(radius>7.59)result+=vec3(.14,.105,.087)*point;
    }
   }
   if(kind<1.5&&P.y>6.33&&radius<5.88)result*=.56+.36*abs(n.y);
  }
  if(hall&&kind<1.5){
   float open=smoothstep(10.1,10.7,room.x);
   if(n.y>.84){
    // 輪の影は床では短い四角に落ちる。
    float cut=smoothstep(.1,.5,sin(room.x*8.3+1.7*sin(room.y*3.1)))*smoothstep(0.,.4,sin(room.y*14.+room.x*3.));
    vec2 q=room-vec2(12.,-.25);
    result=mix(result,result*(1.42-.4*cut*open)+vec3(.17,.14,.12)*exp(-1.5*dot(q,q)),1.-smoothstep(12.3,13.3,room.x));
   }else if(abs(n.y)<.5){
    // 上から下がる丸い先の影と、輪に跳ね返った斜めの光の筋。
    float lane=room.x*4.7+.6*sin(room.x*2.3)+.31*sign(room.y);
    float low=4.35+1.1*fract(sin(floor(lane)*12.99+room.y*.01)*43.7);
    float cut=open*(1.-smoothstep(.17,.34,length(vec2(fract(lane)-.5,.4*min(0.,P.y-low)))));
    float ray=pow(.5+.5*sin(room.x*8.4-P.y*2.7+1.3*sin(P.y*1.9)),22.)*smoothstep(3.4,4.6,P.y)*(1.-smoothstep(5.5,6.6,P.y));
    result=result*(1.16-.33*cut)+vec3(.31,.235,.145)*ray*(1.-.7*cut);
   }
  }
  if(!hall&&room.x>10.31&&room.x<26.25&&P.y>2.56&&P.y<7.66&&kind<1.5){
   if(P.y<3.25&&n.y>.84){
    float path=min(abs(room.y+3.18),2.01);
    float curve=1.-smoothstep(1.67,2.45,path);
    float stripe=exp(-3.24*abs(path-1.77));
    result*=.73+.095*cos(P.x*2.+P.z);
    result+=vec3(.133,.093,.077)*stripe+vec3(.09,.054,.059)*curve;
   }
   if(P.y>4.82&&P.y<7.62){
    float lamp=pow(.5+.5*cos(room.x*2.75+room.y+P.y*.92),3.);
    float paperS=smoothstep(.33,.68,col.g);
    result*=1.-.53*paperS+.52*paperS*lamp;
    result+=vec3(.083,.045,.029)*lamp*paperS;
   }
  }
  if(kind<1.5&&kind>.5&&P.y>2.&&P.y<7.66&&room.x>4.8&&room.x<18.&&room.y< -2.){
   // 63秒。北壁の切り絵に当たる紫の光と、足元の暖色。
   float wash=smoothstep(9.1,10.3,room.x)*(1.-smoothstep(14.7,15.6,room.x))*(1.-smoothstep(-7.8,-7.3,room.y));
   if(wash>0.){
    float pool=.35+.65*pow(.5+.5*cos(room.x*2.1+.7*sin(P.y*1.3)),2.);
    result=result*(1.-.4*wash)+wash*exp(-.33*abs(P.y-4.9))*(vec3(.05,.013,.15)+col*vec3(.68,.37,1.66)*pool);
    result+=wash*vec3(.15,.075,.045)*exp(-3.4*abs(P.y-3.3));
   }
   // 8秒。暗い臙脂の球面に、赤い光が一か所当たる。
   if(col.g<.006&&col.r>.06){
    vec3 q=vec3(room.x,P.y,room.y)-vec3(7.3,6.5,-5.75);
    result=col*(.3+.4*edge)+vec3(.61,.011,.016)*exp(-1.35*dot(q,q));
   }
   // 暖色に照らされた解説面。文は読み取れないため、行の濃淡だけを出す。
   if(col.r<.02&&room.x>15.6&&abs(P.y-4.33)<.72){
    vec2 q=vec2(room.x-(room.y< -6.?16.7:16.95),P.y-4.33);
    float lit=1.-smoothstep(.05,.36,length(max(abs(q)-vec2(.5,.28),0.)));
    float row=P.y*23.;
    float ink=step(.45,fract(row))*step(.2,fract(sin(floor(row)*7.13+floor(q.x*31.)*1.7)*43.7))*step(abs(abs(q.x)-.33),.26)*step(-.12,q.y)*step(q.y,.3);
    result=mix(result,vec3(.73,.53,.33)*(1.-.5*ink*(1.-smoothstep(.2,.55,fwidth(row)))),lit);
   }
  }
  // 下がり天井の温白色照明、壁付近の陰、壁と木目の反射を分ける。
  if(P.y<2.96&&dot(d,d)<22.&&kind>.5&&kind<6.5){
   float r=length(d);
   float angle=atan(room.y,room.x);
   float wash=pow(.5+.5*cos(angle*5.76+1.27),4.);
   float table=(angle<0.?angle+6.283185:angle)-2.36;
   if(P.y<.066&&abs(n.y)>.84){
    float dr=r-3.28;
    float stepS=mod(table+.148,.296)-.148;
    float shade=1.-smoothstep(.146,.44,length(vec2(dr,3.26*stepS)));
    float aisle=smoothstep(-.17,-.01,table)*(1.-smoothstep(2.386,2.508,table));
    float counter=exp(-4.15*abs(room.x-2.38))*(1.-smoothstep(2.38,2.77,abs(room.y)));
    float leg=exp(-5.1*abs(r-3.84))*aisle;
    float reflected=1.-smoothstep(.13,1.32,abs(r-2.61));
    result*=vec3(.91,.89,.87)*(1.-.58*shade*aisle-.61*counter-.56*leg);
    result+=vec3(.35,.27,.155)*reflected*wash;
    result+=vec3(.105,.055,.031)*edge*edge;
   }else if(r>3.75&&abs(n.y)<.48&&kind<1.5){
    float cove=exp(-5.*abs(P.y-2.71));
    result*=.78+.44*wash-.35*cove;
    result*=.63+.37*smoothstep(.04,.56,P.y);
    if(P.y<.5)result*=.94+.05*sin(P.y*574.+sin(P.x*4.)*2.1);
   }else if(abs(r-3.28)<.39&&P.y<.57){
    result*=vec3(.82,.68,.51)+vec3(.32,.41,.59)*smoothstep(.04,.51,P.y);
    result*=.98+.02*sin(220.*(room.x+room.y)+sin(P.y*5.));
   }
   if(room.x>2.27&&kind<1.5){
    float lamp=exp(-1.6*abs(P.y-1.5));
    result*=vec3(1.173,1.106,.991)*(.89+.38*lamp);
   }
  }
  if(room.x>10.18&&P.y>=7.91&&P.y<11.51&&kind>.5&&kind<6.5){
   float sunRoom=1.-duskLevel;
   float windowS=smoothstep(1.,6.86,-room.y);
   float edgeS=exp(-1.38*abs(room.y+3.78-.95*sin(room.x*.54)));
   float pool=exp(-.88*max(0.,abs(room.x-25.1)-2.94));
   if(abs(room.y+6.87)<.019&&P.y>8.77&&P.y<10.87){
    result=mix(vec3(2.25,2.45,2.61)*(.71+.37*smoothstep(9.,10.21,P.y)),vec3(.024,.027,.044),duskLevel);
   }
   if(kind<1.5){
    float low=1.-smoothstep(8.,8.335,P.y);
    float under=1.-smoothstep(11.21,11.49,P.y);
    float leafS=smoothstep(.015,.078,col.g-col.r);
    float spotS=.21+.28*exp(-.48*abs(room.y-3.56))*exp(-1.26*max(0.,abs(room.x-25.1)-2.79));
    spotS+=.075*pow(.5+.5*cos(3.44*room.x+.91*room.y),3.)*smoothstep(10.52,11.36,P.y);
    vec3 illumS=mix(vec3(.948,.947,.991),vec3(1.043,1.008,.921),spotS);
    result*=1.-.31*low*(1.-abs(n.y));
    result*=.69+.31*under;
    result*=mix(vec3(1.),illumS*(1.23+.75*windowS+.62*max(0.,-n.z)),sunRoom);
    if(leafS>.0){
     float trans=.53+.65*abs(n.y)+.34*max(0.,-n.z);
     result*=mix(1.,trans,leafS);
     result+=sunRoom*leafS*windowS*vec3(.04,.056,.013)*edge;
    }
    if(P.y>10.78&&room.y< -2.7)result+=vec3(.26,.077,.164)*edgeS*(.5+1.25*duskLevel);
    if(P.y<8.011&&abs(n.y)>.84){
     float bench=abs(room.y+2.774);
     float seat=1.-smoothstep(.91,1.55,min(abs(room.x-17.95),abs(room.x-21.)));
     float rail=1.-smoothstep(.07,.61,distance(room,vec2(19.16,3.83)));
     float goods=exp(-3.*abs(room.y+1.43))*exp(-2.9*max(0.,abs(room.x-13.05)-.71));
     float potsS=exp(-1.73*abs(room.y+3.9));
     float floorOcclusion=.63*rail+.65*seat*exp(-2.84*bench)+.41*goods+.51*potsS;
     result*=1.-min(.89,floorOcclusion);
     float penumbra=exp(-.69*abs(room.y-2.94))*(.32+.058*sin(room.x*2.31+.69*eye.x));
     result+=vec3(.33,.18,.076)*penumbra*pool*(.66+1.54*duskLevel);
     result+=vec3(.118,.147,.176)*sunRoom*edge*windowS;
     if(room.y< -1.92)result+=vec3(.095,.026,.065)*duskLevel*edgeS;
    }
   }
   if(kind>3.5&&kind<4.5&&abs(room.y-3.37)<.07&&room.x>21.978&&P.y<9.06){
    // バーの反射板。庭側の高窓、縦目地、下端の発光が視点でずれる。
    float u=room.x+eye.x*4.26;
    float v=P.y-.99*eye.y;
    float rail=abs(fract(room.x*5.45)-.5);
    float white=.55+.45*cos(u*2.08+.13*sin(4.376*u));
    float wobble=.975+.042*sin(u*11.+2.1*sin(v*1.16));
    float inside=exp(-5.*abs(v-8.741));
    vec3 panel=mix(vec3(.36,.42,.435),vec3(.635,.67,.695),white);
    panel=mix(panel,vec3(.17,.259,.19),inside*.54);
    result=panel*wobble*(1.-.56*duskLevel)*(.915+.093*smoothstep(0.,.05,rail));
    result+=vec3(.34,.211,.091)*exp(-7.45*abs(P.y-8.05));
   }
  }
  gl_FragColor=vec4(haze(result,P),opacity);
 }`
 function batch(title,zone='内',glass=false){
  let pos=[],colors=[],uv=[],idx=[]
  const vertex=([x,y,z],color,k,p)=>{
   pos.push(...(k===10?[x,y,z]:xyz(x,y,z)));colors.push(...ink(color))
   if(p)uv.push((k===12?12:6)+.5*p[0]/2048,p[1]/printH)
   else uv.push(k,0)
   return pos.length/3-1
  }
  function quad(a,b,c,d,color,k=1,rect){
   const [u,v,w,h]=rect||[]
   const i=vertex(a,color,k,rect&&[u,v+h])
   vertex(b,color,k,rect&&[u+w,v+h]);vertex(c,color,k,rect&&[u+w,v])
   vertex(d,color,k,rect&&[u,v]);idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  // 印刷円板や斜めの円形端末の表示を周囲の円に沿って張る。
  function printCircle(center,right,up,area,tint=0xffffff,n=24){
   const [x,y,w,h]=area
   const i=vertex(center,tint,6,[x+w*.5,y+h*.5])
   for(let j=0;j<n;j++){
    const a=TAU*j/n,u=cos(a),v=sin(a)
    vertex(center.map((k,m)=>k+u*right[m]+v*up[m]),tint,6,[x+w*(.5+.5*u),y+h*(.5-.5*v)])
    idx.push(i,i+j+1,i+(j+1)%n+1)
   }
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
    if(k===11){
     const j=colors.length-3
     colors[j]=.5+.5*sin(a)*cos(b);colors[j+1]=.5+.5*cos(a);colors[j+2]=.5+.5*sin(a)*sin(b)
    }
     if(j){const k0=i+j*n+t,l=i+j*n+(t+1)%n;idx.push(k0,l,k0-n,l,l-n,k0-n)}
    }
   }
  }
  // 水平に向きを変えた箱。tは館のu軸からの角度で、wがその向き。
  function block(x,z,y,w,h,d,t,c,k=1){
   const u=cos(t),v=sin(t),at=(p,q,Y)=>[x+p*u*w/2-q*v*d/2,Y,z+p*v*w/2+q*u*d/2]
   const P=[[-1,-1],[1,-1],[1,1],[-1,1]]
   for(let i=0;i<4;i++){const [p,q]=P[i],[m,n]=P[(i+1)%4];quad(at(p,q,y),at(m,n,y),at(m,n,y+h),at(p,q,y+h),c,k)}
   for(const Y of [y,y+h])quad(at(-1,1,Y),at(1,1,Y),at(1,-1,Y),at(-1,-1,Y),c,k)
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
  return {quad,printCircle,wall,slab,box,block,pipe,pillar,orb,reflectedFace,finish}
 }
 function print(){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=printH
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
 return {random,restart,batch,print,done,mobile}
}
const printH=1488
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
 // 追加印刷は同じ近景画像の下256行。別の館の色や画面を参照しない。
 let rng=928
 const rr=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296}
 const line=(x,y,X,Y,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 // 5月3日掲載の来場記、端末の誘導画面。右端で切れる英文の末尾は行の濃淡だけを残す。
 rect(0,1024,516,256,'#737988')
 // 円形パネルの割付は横510、縦253画素。縦横比を戻す。
 g.save()
 g.scale(2,1)
 text('ドリーム・リポジトリまで',105,1126,10,'white')
 text('夢を追いかけましょう。',100,1139,10,'white')
 text('Follow your',156,1172,10,'white')
 text('up to the Dream',146,1185,10,'white')
 for(let k=0;k<2;k++)for(let j=0;j<10+k*4;j++)rect(186-2*k+j*2.62,1168+k*13-(j%3),1.9,3+j%3,'#dbdce1')
 g.restore()
 // 納入1、写真7-0。赤・白・多色の図案と赤い縁。判読不能の細部は草花・線・色の比率を優先。
 for(let i=0;i<10;i++){
  const x=578+110*i,y=1081
  const red='#b52727',paper='#fff1d9',denim='#21475c',bg=i%3===0?red:paper
  const ink=i%3===0?paper:red
  spot(x,y,54,54,red);spot(x,y,49,49,paper);spot(x,y,47,47,bg)
  const stroke=(a,b,u,v,w,c)=>line(x+a,y+b,x+u,y+v,w,c)
  for(let j=0;j<38;j++){
   const a=j*TAU/38
   spot(x+44*cos(a),y+44*sin(a),1.7,1.05,i===1?denim:ink,a)
  }
  if(i===1||i===7){
   const c=i===1?denim:ink
   for(let j=0;j<4;j++){
    stroke(-26+j*16,22,-23+j*16,-11,5,c)
    stroke(-26+j*16,9,-18+j*16,9,2,c)
   }
   for(let j=0;j<3;j++)stroke(-34+j*2,-16+j*4,33-j,-22+j*4,3,j===1?red:c)
   stroke(-21,24,23,19,2,ink)
  }else if(i%3===2){
   for(let j=0;j<11;j++){
    const a=TAU*j/11
    spot(x+21*cos(a),y+21*sin(a),19,5,[red,'#d89732',denim,'#408b71'][j%4],a+.37)
    spot(x+23*cos(a),y+23*sin(a),11,2,paper,a+.37)
   }
   spot(x,y,11,11,denim);spot(x,y,6,6,paper)
  }else{
   for(let j=0;j<6;j++){
    const t=j*.8+.15*i
    let a=-28*cos(t),b=19
    for(let k=0;k<8;k++){
     const u=a+4*sin(t+k*.39),v=b-6
     stroke(a,b,u,v,1.6,ink)
     if(k%2===1)spot(x+u,y+v,5,2.2,ink,k*.38+i)
     a=u;b=v
    }
   }
   for(let j=0;j<18;j++){
    const a=.2*j+i,t=21+rr()*13
    spot(x+t*cos(a),y+t*sin(a),2.6,2.2,ink)
   }
  }
 }
 // ショップの白い紙袋と花柄シャツ、陳列ワゴンに刷られたシダと大きな葉。
 rect(526,1140,256,137,'#fcf5ed')
 text('Singapore',656,1168,15,'#a13842')
 text('Expo 2025',656,1259,14,'#a13842')
 for(let j=0;j<90;j++){
  const a=j*2.4,R=Math.sqrt(j/90)*36
  spot(656+R*cos(a),1209+R*sin(a),2.6,2.5,'#ad2938')
 }
 text('SG',656,1216,16,'#fcf5ed')
 rect(790,1140,268,138,'#b42643')
 for(let i=0;i<140;i++){
  const x=795+258*rr(),y=1146+127*rr()
  for(let j=0;j<5;j++)spot(x+3*cos(j*1.257),y+3*sin(j*1.257),1.9,1,'#ffe7d0',j*1.257)
  spot(x,y,1.6,1.6,'#fff4dd')
 }
 rect(1063,1140,556,140,'#e3e6e8')
 for(let i=0;i<10;i++){
  const x=1089+54*i,y=i%2?1142:1276
  const dx=(rr()-.5)*46,dy=(i%2?1:-1)*(41+rr()*78),c=['#335859','#375047','#628383'][i%3]
  line(x,y,x+dx,y+dy,2,c)
  for(let k=1;k<16;k++)for(const l of [-1,1]){
   const s=k/16
   spot(x+dx*s+l*11*sin(PI*s),y+dy*s,14*sin(PI*s)+2,i%4?2.7:4.5,c,l*dy*.006)
  }
 }
 // SHIOKの壁画のうち視認できる飲食物の位置、印刷色と縁を描き起こす。
 for(let j=0;j<2;j++){
  const x=1629+j*208
  rect(x,1028,201,244,'#fff2d5')
  for(let i=0;i<6;i++)rect(x+3,1031+i*5,195,2,i%2?'#9f5941':'#815033')
  rect(x+3,1059,195,35,'#c99d66')
  for(let i=0;i<4;i++){
   spot(x+28+48*i,1077,18,15,'#663724')
   spot(x+28+48*i,1074,14,12,'#f3d399')
  }
  for(let i=0;i<14;i++)line(x+8,1102+i*7,x+194,1102+i*7,.9,'#cb9466')
  spot(x+98,1193,93,49,'#7e4230');spot(x+98,1186,91,48,'#faf8e5')
  spot(x+98,1183,78,40,j?'#c6905d':'#a9562c')
  for(let i=0;i<36;i++)spot(x+52+95*rr(),1158+38*rr(),9,6,['#f3d692','#e5a05c','#f7ece2','#7f994d'][i%4],rr())
  for(let i=0;i<15;i++)rect(x+4+i*13,1242,11,21,i%2?'#467985':'#90babc')
 }
 // 168秒の星空。前景の樹は奥の樹より低いところまで枝が延び、根が透ける。
 function gradient(x,y,u,v,colors){
  const a=g.createLinearGradient(x,y,u,v)
  colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
 }
 const sky=gradient(0,0,0,510,['#160e30','#24183a','#162749','#194d60','#3d8572'])
 rect(0,0,2048,512,sky)
 for(let i=0;i<48;i++){
  const x=rr()*2048,y=rr()*361,a=g.createRadialGradient(x,y,1,x,y,153)
  a.addColorStop(0,i%2?'#fcaaca1e':'#3ad8d619');a.addColorStop(1,'#321a6400')
  spot(x,y,151,144,a)
 }
 for(let i=0;i<1560;i++){
  const x=rr()*2048,y=rr()*430,r=rr()**6*.91+.27
  spot(x,y,r,r,'#f7f7ffca')
  if(i%53===0){line(x-3,y,x+3,y,.6,'#ffffff77');line(x,y-3,x,y+3,.6,'#ffffff77')}
 }
 function spray(x,y,w,h,tone,steps){
  // 日光側だけに明るい細かい縁が出るよう上下で変える。
  const light=gradient(x-w*.2,y+h,x+w*.2,y-h,tone)
  g.fillStyle=light;g.beginPath()
  for(let j=0;j<steps;j++){
   const t=j/steps*TAU,u=.96+.05*sin(11*t)+.125*rr()
   g.lineTo(x+w*cos(t)*u,y+h*sin(t)*u)
  }
  g.closePath();g.fill()
 }
 const clouds=['#aa8eac','#ead6d3','#fff2a8','#fffcd4']
 for(let i=0;i<17;i++){
  const x=i*129+rr()*91,y=101+rr()*158
  for(let j=0;j<8;j++)spray(x+j*10,y-14*sin(j*.46)+j*1.1,23-1.5*j,3+9*sin(j*.42),clouds,23)
 }
 const grove=[['#132937','#216053','#92c93c','#f8cb5c'],['#1d2044','#2b585c','#54a869','#e2ee74'],['#342444','#245852','#8ed246','#e6f551'],['#201e44','#40536b','#63934b','#e4f779']]
 function branch(x,y,X,Y,w,top){
  for(let j=0;j<3;j++){
   const offset=.32*w*j
   g.strokeStyle=['#401633','#962d5e','#f36d8b'][j];g.lineWidth=w*[1,.6,.09][j]
   g.beginPath();g.moveTo(x+offset,y)
   g.bezierCurveTo(x+offset+.08*(Y-y),lerp(y,Y,.69),X,lerp(y,Y,.66),X,Y);g.stroke()
  }
  if(top)for(let i=-1;i<=1;i++)line(x,y-3,x+i*w*1.4,y+6-rr()*5,.29*w,'#aa3b62')
 }
 function tree(x,y,h,w,index){
  const a=grove[index%4],X=x+(rr()-.5)*h*.37
  branch(x,y,X,y-h*.63,h*.114,true)
  for(let j=-2;j<3;j++){
   const u=X+w*j*.39,Y=y-h*(1-.071*j*j-rr()*.054)
   branch(lerp(x,X,.68),y-h*.43,u,Y,h*.046)
   for(let k=0;k<4;k++){
    const t=k/4,v=u+w*(t-.5)*.5
    line(u,Y+h*.102,v,Y-h*.02,h*.018,'#96254d')
   }
   spray(u,Y,w*.39,h*.192,a,66)
   for(let k=0;k<8;k++){
    const v=u+w*(rr()-.5)*.61,f=Y-h*(.036+rr()*.111)
    spray(v,f,w*(.054+.134*rr()),h*(.044+.072*rr()),a,27)
   }
   for(let k=0;k<35;k++){
    const u0=(rr()-.5)*.69
    spot(u+w*u0,Y-h*(.183+rr()*.091-.53*u0*u0),rr()*2.9+.6,rr()*1.83+.58,index%5===2?['#ffa3eb','#b322be','#f65fde'][k%3]:a[k%2+2],rr()*2.4)
   }
  }
 }
 rect(0,451,2048,60,gradient(0,451,0,512,['#396d48','#081c24']))
 for(let i=0;i<21;i++){
  const x=i*104
  spray(x,453,112,42,['#0c3128','#195337','#658d31'],53)
  tree(x,447,77+90*rr(),43+31*rr(),i)
 }
 for(const [x,h,w,i] of [[52,187,131,1],[330,215,96,2],[475,194,125,0],[650,163,83,3],[850,228,106,0],[1002,171,112,1],[1160,203,79,2],[1324,226,124,1],[1530,189,118,3],[1699,221,100,2],[1919,185,123,1]])tree(x,462,h,w,i)
 // 左の樹上の小さな発光部と回廊、薄い水色の帯。窓割りは絵の近似。
 for(let j=0;j<4;j++){
  const x=792+sin(j*2.4)*48,y=298+j*26
  spot(x,y,18,6,'#663229',.12)
  for(let i=0;i<6;i++)rect(x-14+5*i,y-4+.51*i,4,5,'#ffc958')
  line(x-19,y+3,x+18,y+7,1.3,'#50213c')
 }
 for(const x of [142,707,1420,1770]){
  g.strokeStyle='#a0fff0';g.lineWidth=7;g.beginPath()
  g.moveTo(x-14,394);g.bezierCurveTo(x-152,414,x+22,499,x+143,490)
  g.quadraticCurveTo(x+185,490,x+206,460);g.stroke()
 }
 for(let i=0;i<212;i++){
  const x=rr()*2048,y=435+rr()*41,h=5+rr()*15
  for(let j=0;j<7;j++)spot(x+4*sin(j),y-h*.44,1.7,h*.58,['#21582f','#82ba36','#459f34','#acd958'][j%4],j*.38-1.14)
  if(i%3===1)for(let j=0;j<5;j++)spot(x+rr()*13-6,y-h+rr()*4,1.8,2.1,j%2?'#f6519a':'#fbc3aa')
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
 // 78秒。奥に水平の市街、手前に暗い樹冠を貫く白い通路。
 rect(720,512,480,298,gradient(720,512,720,804,['#9ecef2','#e6ffff','#4f9c7c','#0a4141']))
 for(let j=0;j<125;j++){
  const x=730+rr()*451,y=624-rr()*(91-abs(x-895)*.25),w=4+rr()*12
  rect(x,y,w,690-y,'#aec5d7');rect(x,y,w*.41,680-y,'#6886a0')
  for(let u=y+2;u<659;u+=4)rect(x+w*.39,u,w*.61,1.36,'#effbfe')
 }
 for(let i=0;i<658;i++){
  const x=735+rr()*448,y=609+rr()*184,h=4+(y-609)*.037
  spray(x,y,h*1.34,h,['#031d20','#034332',i%2?'#629959':'#85b267'],17)
 }
 for(let i=0;i<2;i++){
  g.lineWidth=i?5:12;g.strokeStyle=i?'#d2dfd9':'#526869'
  g.beginPath();g.moveTo(817,810);g.bezierCurveTo(990,654,857,713,1135,632);g.stroke()
 }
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
 for(let j=0;j<4;j++)rect(1783+j*7,902-j*7,9,3,'#262033')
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
 text('注文口',1980,741,16)
 text('ORDER HERE',1980,758,11)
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
 // 1秒の入口右壁。角の丸い白い札4枚の実際の文言。
 rect(0,1280,2048,208,'#f3f3f6')
 const sign=[
  [['パビリオン内飲食禁止',26,25],['NO FOOD AND DRINKS',52,15],['IN THE PAVILION',69,15]],
  [['こちらの展示には、一部の来場者に対して不快',18,11.6],['症状を引き起こす可能性のある、点滅する光、',32,11.6],['動く画像、音響効果が含まれております。',46,11.6],['THIS EXPERIENCE CONTAINS FLASHING LIGHTS,',63,10],['MOVING IMAGES AND SOUND EFFECTS THAT',75,10],['MAY CAUSE DISCOMFORT TO SOME VISITORS.',87,10]],
  [['館内では、非常誘導灯は消灯しておりますが、',14,11],['火災、もしくは緊急時には点灯いたします。',27,11],['係員の指示と避難誘導案内に従ってください。',40,11],['IN THE PAVILION, THE EMERGENCY GUIDE LIGHTS ARE TURNED OFF.',56,9.4],['HOWEVER, IN THE EVENT OF A FIRE, OR ANOTHER EMERGENCY,',67,9.4],['THEY WILL BE TURNED ON. PLEASE FOLLOW THE OPERATOR’S',78,9.4],['INSTRUCTIONS AND GUIDANCE TO THE EVACUATION ROUTE.',89,9.4]],
  [['本パビリオン内では、広告・宣伝目的で写真・',18,11],['動画の撮影を行う場合があります。ご入場をもって、',31,11],['撮影・使用同意いただいたものとみなします。',44,11],['BY ENTERING THIS PAVILION, YOU CONSENT TO',61,9.8],['THE CAPTURE AND USE OF YOUR PHOTO AND',73,9.8],['VIDEO FOR MARKETING PURPOSES.',85,9.8]]
 ]
 sign.forEach((list,i)=>{
  const x=404*(i%2),y=1282+103*(i>>1)
  for(const [t,Y,size] of list){
   if(i>1){text(t,x+200,y+Y+5,size,'#26262b');continue}
   g.font='600 '+size+'px sans-serif';g.fillStyle='#26262b';g.textAlign='left';g.fillText(t,x+(i?120:110),y+Y+5)
  }
  if(i===0){
   spot(x+62,y+50,31,31,'#1d1d21');spot(x+62,y+50,25,25,'#f3f3f6')
   rect(x+48,y+49,21,4,'#1d1d21');rect(x+47,y+56,23,4,'#1d1d21');rect(x+49,y+63,19,4,'#1d1d21')
   rect(x+63,y+37,16,14,'#1d1d21');rect(x+66,y+40,10,9,'#f3f3f6');line(x+71,y+38,x+68,y+30,2,'#1d1d21')
   line(x+43,y+31,x+81,y+69,6,'#1d1d21')
  }else if(i===1){
   line(x+62,y+17,x+31,y+76,4,'#1d1d21');line(x+31,y+76,x+93,y+76,4,'#1d1d21');line(x+93,y+76,x+62,y+17,4,'#1d1d21')
   line(x+62,y+36,x+62,y+58,6,'#1d1d21');spot(x+62,y+67,3.4,3.4,'#1d1d21')
  }
 })
 // 写真0-8の株名札。右は読めない札の行。
 text('ヤブラン',1312,1310,19,'#2c2b30');text('LILY TURF',1312,1326,11,'#3b3a40')
 for(let j=0;j<9;j++)rect(1279+7.4*j,1334,5.6,2.2,'#8d8b90')
 for(let j=0;j<5;j++)rect(1446+14*j,1296,11,13,j%2?'#6b696e':'#57555b')
 for(let j=0;j<11;j++)rect(1434+8.6*j,1320,6.8,5,'#77757a')
 for(let j=0;j<9;j++)rect(1447+7.4*j,1334,5.6,2.2,'#98969b')
 // 白い格子に下がる赤い円札。題名だけを文字にし、本文は行の長さと濃淡で示す。
 for(let i=0;i<2;i++){
  const x=812+208*i
  rect(x,1282,204,204,'#b80f17')
  const a=g.createRadialGradient(x+102,1290,2,x+102,1290,74)
  a.addColorStop(0,'#ff9a2ad0');a.addColorStop(1,'#d8202000');spot(x+102,1290,60,74,a)
  ;(i?['シンガポール','パビリオンについて']:['ABOUT THE','SINGAPORE PAVILION']).forEach((t,j)=>text(t,x+102,1321+14*j,12.5,'#fff3ee'))
  ;[104,154,140,0,158,150,0,146,150,146,112,0,96,88,102].forEach((w,j)=>{
   for(let k=0;k*13<w;k++)rect(x+102-w/2+k*13,1346+6.4*j,min(11,w-k*13),2.1,'#f3c9c4')
  })
 }
}

function landscape(b){
 const {random:r,mobile}=b
 const out=b.batch('外坂沿いと館名の白鉢の枝葉','外'),garden=b.batch('窓際の高木・下草・ランとまわり縁','庭')
 function foliage(B,x,z,y,radius,H,type,room){
  const k=room?1:7
  const colors=room?[0x27502e,0x567b31,0x364b14,0x294419,0x8fab45]:type===1?[0x254824,0x335427,0x537132,0x32532d]:[0x526c2e,0x8c9949,0x566f38,0x95a555,0x415628,0x667e38]
  function leaf(u,v,h,t,L,w,up,c){
   const a=L*cos(t),d=L*sin(t),j=w*sin(t),o=-w*cos(t),Y=h+up
   const m=[u+a*.54,Y*.51+h*.49+L*.24,v+d*.54]
   B.quad([u,h,v],[m[0]+j,m[1],m[2]+o],[u+a,Y,v+d],[m[0]-j,m[1],m[2]-o],c,k)
   if(room)B.quad([u,h+.003,v],[m[0]+j*.08,m[1]+.028,m[2]+o*.08],[u+a,Y+.002,v+d],[m[0]-j*.08,m[1]+.028,m[2]-o*.08],0x8ca557,1)
  }
  const size=H-y,low=type>1
  // 写真6-4。北西の角には上部が細枝だけの木、奥には下枝の密な円錐状の木。
  const sparse=!room&&x< -10.5&&z< -9.24&&!low
  const taper=!room&&z< -9.4&&x> -10.22&&x< -7.8
  for(let j=0;j<(low?66:36);j++){
   const a=j*2.39996,d=radius*r()*.81,w=radius*(.27+r()*.63)
   leaf(x+d*cos(a),z+d*sin(a),y,a+r()*1.57,w,w*(.06+r()*.19),(.13+.83*r())*min(.36,size),colors[j%colors.length])
  }
  if(sparse){
   // 細い分枝を頂上まで。葉は写真で枝が透けて見える上部には点在させる。
   for(let j=0;j<9;j++){
    const a=2.39996*j+z,dx=cos(a),dz=sin(a)
    const F=.61+.27*(.5+.5*sin(j*14.2+x)),P=t=>[x+dx*(radius*.31+t*.32)+.05*sin(t*11),y+size*F*t,z+dz*(radius*.31+t*.32)]
    for(let m=0;m<5;m++){
     const t=m*.2
     B.pipe(P(t),P(t+.2),.01-.006*t,0x79634b,k,4,.008-.006*t,false)
     if(m===0)continue
     for(const side of [-1,1]){
      const [u,h,v]=P(t),U=u+.156*dz*side,V=v-.156*dx*side,Y=min(H,h+.49)
      B.pipe([u,h,v],[U,Y,V],.004,0x90704f,k,3,.002,false)
      if(m<3||(j+m)%3===1)for(let i=0;i<5;i++)leaf(U,V,Y,a+i*2.39,.142,.034,min(H-Y,.101*sin(i)),i===3?0x766332:0x405c1f)
     }
    }
   }
  }
  if(!room&&!low&&radius>.4)for(let j=0;j<9;j++){
   const a=j*2.4+z,c=cos(a),s=sin(a),h=radius*.32
   const p=(f)=>[x+c*(h+f*radius*.82),y+.17*sin(f*PI)+.011*f,z+s*(h+f*radius*.82)]
   for(let m=0;m<4;m++){
    const t=.25*m,[u,v,w]=p(t+.25)
    B.pipe(p(t),p(t+.25),.005,0x564028,k,3,.003,false)
    for(let i=0;i<3;i++)leaf(u,w,v,a+1.48-i*1.3,.163,.046,.19-(t+.25)*.293,colors[(j+i)%colors.length])
   }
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
   const a=TAU*j/5+(room?0:2.12*x+z),x0=x+radius*.31*cos(a),z0=z+radius*.31*sin(a)
   const height=size*(j===0?.94:.55+.36*r()),spread=room?.26:taper?.073:.148+.079*sin(5*x-j)
   const u=x0+spread*cos(a),v=z0+spread*sin(a)
   B.pipe([x0,y,z0],[u,y+height,v],room?.024:.019,room?0x526331:0x67533d,k,5,.012)
   for(let f=0;f<7;f++){
    const s=f/7,t=f*2.4+j+(room?0:x*.57+z*.34)
    const w=(.31+.23*r())*(room?1:taper?1.16-.94*s:sparse?1.08-.42*s:1.17-.18*s)
    const L=room?.43+s*.44:(.077+.057*sin(j*2.47+t))+(sparse?.67:.93)*s
    const m=lerp(x0,u,L),n=lerp(z0,v,L),h=y+height*L
    const rise=room?.19:min(size*.26,H-h-.032,taper?.343:.211)
    const end=[m+w*cos(t),h+rise,n+w*sin(t)]
    B.pipe([m,h,n],end,.009,room?0x62802e:0x594e38,k,3,.004,false)
    if(room){
     for(let q=0;q<9;q++){
      const g=q/10,F=t+(q%2?1:-1)*.95
      leaf(m+g*w*cos(t),n+g*w*sin(t),h+.19*g,F,.27,.034,.13-.3*g,colors[q%colors.length])
     }
    }else{
     for(let q=0;q<(mobile?9:16);q++){
      const A=t+q*2.39996,g=.09+.91*r(),d=(.117+.113*r())*(taper?1.26-s*.63:1.)
      const W=.024+.023*r(),up=r()*.265-.124,col=colors[Math.floor(r()*colors.length)]
      const Y=h+rise*g
      leaf(m+g*w*cos(t),n+g*w*sin(t),Y,A,d,taper?W*.75:W,min(up,H-Y),taper?(q%3?0x34421d:0x516226):sparse&&q%4?0x324222:col)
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
 // 3段の白い独立台と黒い鉢は会期2-9。写真0-8の白い鉢の時期とは区別する。
 const rose=[0xd7a22a,0xa01965,0xfff6e3]
 for(let j=0;j<3;j++){
  const x=18.79+.858*(j-1),z=-4.354,y=j===1?9.218:9.024
  garden.box(x,8,z,.763,y-8,.79,0xf5f2ec)
  garden.slab(x,z,.709,.728,y+.005,ivory)
  garden.pillar(x,z,y+.008,.038,.141,0x191617,1,18)
  garden.pillar(x,z,y+.046,.117,.151,0x272426,1,26,.238)
  garden.pillar(x,z,y+.163,.089,.238,0x161517,1,26,.239)
  garden.pillar(x,z,y+.253,.004,.229,0x60402f,1,26)
  garden.box(x,y-.223,z+.411,.26,.123,.024,0xe7e1db)
  garden.box(x,y+.373,z+.138,.225,.078,.011,ivory)
  garden.pillar(x,z+.138,y+.25,.134,.006,0x82756a)
  for(let q=0;q<4;q++){
   garden.box(x,y-.154-.016*q,z+.425,.156-.012*q,.005,.002,0x8d847b)
   if(q<2)garden.box(x,y+.41-.019*q,z+.145,.172-.031*q,.006,.002,0x7b7779)
  }
  for(let i=0;i<11;i++){
   const a=i*2.4,s=sin(a),c=cos(a),d=.189+.135*r()
   garden.quad([x,y+.248,z],[x+d*c*.55-s*.056,y+.42,z+d*s*.55+c*.056],[x+d*c,y+.34+.115*r(),z+d*s],[x+d*c*.53+s*.052,y+.411,z+d*s*.53-c*.052],i%2?0x33591c:0x4c7a28)
  }
  for(let i=0;i<5;i++){
   const a=i*2.4,t=cos(a)*(.13+.115*r()),w=sin(a)*.189,h=.466+.184*r()
   const pt=f=>[x+t*(.28+f*f),y+.242+h*f,z+w*(.36+f)]
   for(let s=0;s<5;s++)garden.pipe(pt(s*.2),pt(s*.2+.2),.006,0x4a6425,1,4,.004,false)
   for(let k=0;k<5;k++){
    const f=.5+k*.123,[X,Y,Z]=pt(f),u=X+.058*cos(k*2.76+i),v=Z+.051
    garden.pipe([X,Y,Z],[u,Y+.038,v],.003,0x647328,1,3,.004,false)
    for(let n=0;n<5;n++){
     const q=n*TAU/5,c=cos(q),s=sin(q),p=Y+.038
     garden.quad([u,p,v],[u+.031*c-.02*s,p+.034*s+.022*c,v+.024],[u+.057*c,p+.058*s,v+.01],[u+.03*c+.021*s,p+.03*s-.019*c,v+.017],n%2?rose[j]:[0xffcf4c,0xe3509e,0xfffef6][j])
    }
    garden.orb(u,Y+.034,v+.014,.014,j===0?0x8f3621:0xffc485,1,5)
   }
  }
 }
 // 高窓に沿った扇状の葉。鉢底が隠れるシダ、低いピンクの光、やや高い透明カバー。
 for(const [x,z,R,h,H] of beds){
  if(H>1.69)for(let j=0;j<5;j++){
   const t=j*2.38+.45*x,u=x+.46*cos(t),v=z+.45*sin(t),top=8+H-.34*r()
   garden.pipe([x,8+h,z],[u,top,v],.012,0x4c672b,1,4,.008,false)
   for(let k=0;k<22;k++){
    const a=t-.89+.086*k,l=.311+.201*r(),c=cos(a),s=sin(a),e=top+.115+sin(k*.14)*.21
    const leaf=[u+c*l,e,v+s*l]
    garden.quad([u,top,v],[u+c*l*.57-s*.022,e-.038,v+s*l*.57+c*.022],leaf,[u+c*l*.57+s*.018,e-.041,v+s*l*.57-c*.018],k%3?0x355c24:0x64832e)
   }
  }
  if(H<=1.39)for(let k=0;k<10;k++){
   const t=k*2.4,s=sin(t),c=cos(t),Y=8+h-.012,u=x+R*c*.56,v=z+R*s*.56,L=R*(.53+.43*r())
   garden.quad([u,Y,v],[u+c*L*.44-s*.111,Y+.31,v+s*L*.44+c*.111],[u+c*L,Y+.192,v+s*L],[u+c*L*.51+s*.101,Y+.28,v+s*L*.51-c*.101],k%2?0x65873e:0x467132)
   if(k%4===0){
    garden.pipe([u,Y,v],[u+.135,Y+.483,v+.145],.008,0x80624c,1,4)
    garden.orb(u+.135,Y+.483,v+.145,.046,0xfb89b0,9,8)
   }
  }
 }
 for(const [x,z,h] of [[16.16,-4.2,1.33],[17.18,-3.83,1.29],[20.53,-4.22,1.02],[21.83,-4.12,1.62],[24.47,-4.07,1.27],[27.2,-4.31,1.32],[18.82,2.82,1.67]]){
  garden.pillar(x,z,8.42,h-.42,.012,0x8b633f)
  if(h>1.5){
   garden.pipe([x,8+h,z-.009],[x,8+h,z+.009],.139,0xe4b368,1,21)
   for(let k=0;k<23;k++)garden.orb(x+.087*cos(k*2.4)*Math.sqrt(k/23),8+h+.097*sin(k*2.4)*Math.sqrt(k/23),z+.013,.016,k%2?0xffdf78:0xfecc94,9,5)
  }else garden.orb(x,8+h,z,.068,0xff91c6,9)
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
   if(z<0){
    // 協会360度冒頭。右側だけ帯で束ねる。縦ひだが裾と上で広がる。
    const point=(u,v)=>{
     const fall=1.-Math.exp(-24.*(v-.4)**2)
     const span=side<0?.218:.058+.157*fall
     const depth=.106+.022*cos(u*36.8+.57*sin(v*6))+.007*cos(11*u+v*4)
     return pt(j-side*(.017+span*u),.012+(h-.02)*v,-depth)
    }
    for(let k=0;k<31;k++)for(let m=0;m<12;m++){
     const v=m/12,u=k/31,U=(k+1)/31
     D.quad(point(u,v),point(U,v),point(U,v+1/12),point(u,v+1/12),k%5===0?0xd3c6bb:0xf9ece1)
    }
    if(side>0)D.pipe(pt(j-.041,.886,-.109),pt(j-.041,.931,-.109),.059,milk,1,12)
   }
  }
  D.quad(pt(-w*.5,0,-.24),pt(w*.5,0,-.24),pt(w*.5,0,.18),pt(-w*.5,0,.18),ivory,0)
  if(z<0){
   D.quad(pt(-.85,0),pt(-.624,0),pt(-.624,h),pt(-.85,h),milk)
   D.quad(pt(-.716,.952,-.033),pt(-.667,.952,-.033),pt(-.667,1.044,-.033),pt(-.716,1.044,-.033),0x4b4546)
   D.pipe(pt(-.69,.958,-.036),pt(-.69,1.029,-.036),.006,0x1e2020)
   D.pipe(pt(-.71,.84,-.024),pt(-.71,.86,-.024),.01,coal)
   D.slab(4.21,-8.62,1.01,1.53,2.082,0x363539)
  }
 }
 // 1秒。入口右の壁に貼った角の丸い札4枚。壁は原版の実面に沿わせる。
 for(let i=0;i<4;i++){
  const u=3.9,y=3.93-.137*i,h=.053,w=.206,e=[-.9957,0,-.0926]
  const at=(p,q,d)=>[u+e[0]*p+.0926*d,y+q,-7.735+e[2]*p-.9957*d]
  const [X,Y]=[404*(i%2),1282+103*(i>>1)],m=w-h
  D.quad(at(-m,-h,.012),at(m,-h,.012),at(m,h,.012),at(-m,h,.012),0xffffff,6,[X+51,Y,298,102])
  for(const j of [-1,1]){
   D.pipe(at(j*m,0,-.004),at(j*m,0,.0118),h,0xd3d3d9,0,20)
   D.printCircle(at(j*m,0,.0122),[e[0]*h,0,e[2]*h],[0,h,0],[X+(j<0?0:298),Y,102,102],0xffffff,20)
   D.quad(at(-m,j*h,-.004),at(m,j*h,-.004),at(m,j*h,.012),at(-m,j*h,.012),0xbdbdc4,0)
  }
 }
 // 同じく左手。白い縦格子に下がる赤い円札3枚と、上から照らす曲がった腕の灯。
 for(let i=0;i<3;i++){
  const u=[1.9,.93,-.14][i],v=-9.925+.096*(u-1.9),y=3.68,at=(p,q,d)=>[u+p-.096*d,y+q,v+.096*p+d]
  D.pipe(at(0,0,-.012),at(0,0,.012),.242,i<2?0x9c1116:0xb80f17,0,40)
  // 3枚目の題名は写真で読めないため、赤い無地のままにする。
  if(i<2)D.printCircle(at(0,0,.0125),[.24,0,.023],[0,.24,0],[i===1?1022:814,1284,200,200],0xffffff,40)
  const arm=t=>at(.105-.115*(1-cos(t))*.9,.235+.105*sin(t),-.03+.035*t)
  for(let k=0;k<7;k++)D.pipe(arm(k*.4),arm(k*.4+.4),.0095,0xe9e9ec,0,6,.0095,false)
  D.pipe(arm(2.8),at(-.105,.225,.085),.026,0xe5e5e8,0,10);D.pipe(at(-.105,.2255,.085),at(-.1045,.2235,.085),.021,0xffd9a0,2,10)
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
 // 写真6-4、舗装の縁の大小の網と、鉢からこぼれた礫の帯。
 D.slab(-13.281,-10.768,.284,.312,.026,0x4c4b46,0)
 for(let i=0;i<10;i++)D.box(-13.281,.027,-10.904+.03*i,.273,.004,.011,0x86857e,0)
 for(let i=0;i<9;i++)D.box(-13.41+i*.032,.028,-10.768,.012,.004,.308,0x737372,0)
 for(let i=0;i<275;i++){
  const x=-13.455+.699*(.5+.5*sin(i*35.17)),z=-12.726+5.458*(.5+.5*cos(i*18.57))
  D.slab(x,z,.02+.012*cos(i),.02,.0257,i%3?0xbab5ac:0x98948b,0)
 }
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
 // 8・63秒。暗い壁から、展示室2・3を収めた球の赤い外皮が張り出す。球の中心と外径は原版の外皮と同じ。
 A.wall([4.9,-6.6],[7.7,-4],2,7.65,dark)
 A.wall([7.7,-4],[10.42,-3.2],2,7.65,dark)
 A.wall([4.9,-9.4],[4.9,-6.6],4.42,7.65,dark)
 A.wall([4.9,-7.62],[4.9,-6.6],2,4.42,dark)
 const skin=(i,j)=>{
  const y=3.1+4.54*j/12,R=Math.sqrt(9.32**2-(y-7.705)**2)
  return polar(-lerp(Math.acos(4.91/R),.42,i/26),R,y)
 }
 for(let i=0;i<26;i++)for(let j=0;j<12;j++)A.quad(skin(i,j),skin(i+1,j),skin(i+1,j+1),skin(i,j+1),0x5a0d16)
 A.wall([26.2,-7.62],[26.2,2.4],2,7.8,dark)
 A.wall([10.07,2.28],[26.2,2.28],2,7.8,dark)
 // 北壁は奥へ向かって狭まる。
 A.quad([8.67,7.645,-9.06],[26.4,7.645,-7.59],[26.4,7.645,2.34],[8.67,7.645,2.34],0x0f0d16)
 A.quad([4.86,7.645,-9.38],[8.67,7.645,-9.06],[8.67,7.645,-3.7],[4.86,7.645,-6.6],0x0f0d16)
 // rail=手すりの有無。wall=falseは既にある壁の前へ山だけを置く。
 function border(a,b,y,rail=true,wall=true){
  const [x,z]=a,[X,Z]=b,L=hypot(X-x,Z-z),n=Math.ceil(L/.117),u=(Z-z)/L,v=(x-X)/L
  if(wall)A.wall(a,b,y-.1,7.65,dark)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,U=lerp(x,X,t),V=lerp(z,Z,t)
   for(let j=wall?0:-3;j<3;j++){
    const d=.17+j*.18,H=.43+.26*sin(U*2.1+V+j*.22)+.13*(2-j)
    A.pillar(U+u*d,V+v*d,y,.16+H,.065,j===0?0x767183:0xb0a8b6,1,6)
   }
  }
  // 63・78・8秒。壁の上部に並ぶ細い管。下端は緩やかに波打つ。
  if(wall)fringe(a,b)
  for(const [h,R,c,k] of rail?[[.083,.021,glow,2],[.78,.022,ivory,1]]:[[.083,.021,glow,2]]){
   A.pipe([x+u*.63,y+h,z+v*.63],[X+u*.63,y+h,Z+v*.63],R,c,k)
  }
  if(rail)for(let i=0;i<n;i+=9)A.pillar(lerp(x,X,i/n)+u*.63,lerp(z,Z,i/n)+v*.63,y,.78,.015,milk)
 }
 function fringe([x,z],[X,Z]){
  const L=hypot(X-x,Z-z),n=Math.ceil(L/(b.mobile?.19:.13)),u=(Z-z)/L,v=(x-X)/L
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,U=lerp(x,X,t)+.055*u,V=lerp(z,Z,t)+.055*v
   const low=6.2+.3*sin(U*1.25+V*.8)+.11*sin(U*2.7-V)
   A.pipe([U,low,V],[U,7.36,V],.029,0x8b8695,1,5,.029,false)
  }
 }
 // 手すりは入口側の広間だけ。78秒の白い森の縁にはない。
 for(let i=1;i<island.length;i++)border(island[i-1],island[i],2.7,i<4)
 border([26.11,2.16],[26.11,-7.35],2.7,false)
 border([16.74,2.16],[26.11,2.16],2.7,false)
 for(let i=1;i<northEdge.length;i++)border(northEdge[i-1],northEdge[i],intro(northEdge[i][0]),i>5)
 for(let i=1;i<westEdge.length;i++)border(westEdge[i-1],westEdge[i],intro(westEdge[i-1][0]),true,false)
 fringe([4.93,-6.7],[4.93,-9.3]);fringe([8.5,-3.76],[10.4,-3.2])
 A.wall([21.05,2.131],[18.6,2.131],3.98,5.35,0xe6ffff,6,[724,517,466,287])
 A.wall([26.08,-4.23],[26.08,-.53],3.82,6.02,0xd8faff,6,[726,514,461,288])
 A.wall([14.96,-4.17],[11.02,-4.27],3.59,5.83,0xffffff,6,[2,515,705,320])
 A.wall([18.55,-8.15],[21.1,-7.93],3.75,5.33,0xf9fffd,6,[727,516,464,287])
 A.wall([15.18,-1.98],[18.6,-1.59],3.75,5.86,0xffffff,6,[727,516,464,287])
 A.wall([21.02,-3.09],[20.54,-2.03],3.92,5.33,0xffffff,6,[725,516,465,287])
 // 会期0-2、2-3の白い紙。透き彫りの籠状の連なりと、両側を細く切った葉を吊るす。
 for(let i=0;i<152;i++){
  const a=r()*TAU,x0=i<43?10+r()*11:i>=106?21.58+r()*3.91:16.5+7.89*cos(a),z=i<43?-8.06+max(0,x0-12)*.062+r()*.55:i>=106?-5.28+6.18*r():-2.87+4.47*sin(a)
  const x=x0<14.2&&abs(z)<1.9?x0+4.1:x0
  const Y=7.58-r()*1.06,L=min(.85+r()*1.22,Y-(x<16?5.13:4.82)),dx=.56*cos(i),dz=.56*sin(i)
  const c=i<43?[0xa585c5,0xcbbaea,0x827399][i%3]:[0xeee6d0,0xded6d4,0xf7eee9][i%3]
  A.pipe([x,7.66,z],[x,Y,z],.003,0x615673,1,3)
  if(i%7===1){
   for(let m=0;m<3;m++){
    const h=Y-L*m/3,w=.186+.049*sin(i+m)
    const point=(u,v)=>[x+dz*u*w*2+.11*v,h-v*L/3,z-dx*u*w*2]
    for(let j=0;j<14;j++){
     const v=j/14,v1=(j+1)/14,u=sin(v*PI)**.47,U=sin(v1*PI)**.47
     if(j%2===0)A.quad(point(-u,v),point(u,v),point(u,v+.025),point(-u,v+.025),c)
     for(const s of [-1,1])A.quad(point(s*u,v),point(s*U,v1),point(s*U*.92,v1),point(s*u*.92,v),c)
    }
    for(let j=-3;j<=3;j++){
     const u=j*.24,v=Math.asin(abs(u)**2.1)/PI
     A.quad(point(u,v),point(u+.038,v),point(u+.038,1-v),point(u,1-v),c)
    }
   }
  }else{
   const stem=(s,w=0,h=0)=>[x+dx*sin(s*1.51)+dz*w,Y-L*s+h,z+dz*sin(s*1.51)-dx*w]
   const n=i%3?14:23
   for(let j=0;j<n;j++){
    const s=j/n,p=(j+1)/n
    A.quad(stem(s,-.015),stem(p,-.015),stem(p,.015),stem(s,.015),c)
    if(j===0)continue
    for(const side of [-1,1]){
     const w=side*sin(PI*s)**.58*(.36+r()*.32),fall=.11+.21*s
     A.quad(stem(s),stem(s,w*.68,-.035),stem(s,w,-fall),stem(s,w*.44,-.083),c)
     A.quad(stem(s),stem(s,w*.44,-.083),stem(p,w*.19,-.085),stem(p-.019),i%3===2?milk:c)
    }
   }
  }
 }
 for(const [x,z] of [[17.8,-5.04],[21.36,-1.45],[14.77,-.88],[21.5,-7.42]]){
  A.pillar(x,z,2.7,3.88,.176,0x968c8b,1,20)
  A.pillar(x,z,6.56,.12,1.47,milk,1,40)
  A.pillar(x,z,6.55,.009,1.392,0xb7c27c,1,40)
  for(let j=0;j<144;j++){
   const a=j*2.4,R=.16+1.18*Math.sqrt((j+.5)/144)
   const u=x+R*cos(a),v=z+R*sin(a)
   A.quad([u-.089,6.546,v],[u,6.546,v+.084],[u+.087,6.546,v],[u,6.546,v-.043],j%3?0x618548:0x41632d)
  }
  for(let j=0;j<245;j++){
   const t=j*2.39996,h=2.77+3.74*r()
   A.quad([x+.18*cos(t),h,z+.18*sin(t)],[x+.18*cos(t+.113),h,z+.18*sin(t+.113)],[x+.18*cos(t+.113),h+.024,z+.18*sin(t+.113)],[x+.18*cos(t),h+.024,z+.18*sin(t)],0xffeedf,2)
  }
  for(let j=0;j<46;j++){
   const a=j*2.4,h=.91+r()*.47
   A.pipe([x,6.53,z],[x+cos(a)*h,6.53,z+sin(a)*h],.015,0x284949,1,4,.005)
  }
 }
 // 光の通路。公式VR92秒と会期2-5。床上0.68〜0.86mの溝が手すりを兼ね、口の手前で終わる。
 const chalk=0xc6c0b8
 function hallWall(line,side){
  const at=u=>{
   const i=min(line.length-2,line.findIndex((v,j)=>j+1<line.length&&u<=line[j+1][0])),[x,z]=line[i],[X,Z]=line[i+1]
   return lerp(z,Z,(u-x)/(X-x))
  }
  const last=line[line.length-1][0],n=Math.round((last-7.84)/.223)
  for(let i=0;i<n;i++){
   const u=lerp(7.84,last,i/n),U=lerp(7.84,last,(i+1)/n),v=at(u),V=at(U)
   const y=u<10.1?3.1:link(u),Y=U<10.1?3.1:link(U)
   const face=(l,h,e,f,c,k=1)=>A.quad([u,y+l,v+side*e],[U,Y+l,V+side*e],[U,Y+h,V+side*f],[u,y+h,v+side*f],c,k)
   const top=u<10.14?5.35:7.64
   const groove=i>0&&i<n-1
   face(-.02,groove?.68:.86,0,0,chalk)
   if(groove){face(.68,.683,0,.06,0xfff1d6,2);face(.683,.86,.06,.06,0x8d8780);face(.86,.861,.06,0,0x6d6863)}
   A.quad([u,y+.86,v],[U,Y+.86,V],[U,top,V],[u,top,v],chalk)
  }
 }
 hallWall(hallNorth,-1);hallWall(hallSouth,1)
 A.wall([13.2,-1.13],[13.23,-1.89],2.88,7.64,0x8c8a8c)
 A.wall([12.3,1.24],[12.33,1.42],2.94,7.64,0x8c8a8c)
 // 断面図の踊り場の下面と、その小口にある誘導標識。会期2-5の奥に写る。
 A.slab(8.99,0,2.32,2.28,5.35,0x37343b)
 A.wall([10.15,-1.14],[10.15,1.14],5.35,7.64,0x17151c)
 A.box(10.185,5.5,.45,.03,.19,.38,0xc9c9c4)
 A.wall([10.202,.51],[10.202,.352],5.587,5.604,0x1d2f22)
 for(const j of [-1,1])A.quad([10.202,5.5955,.338],[10.202,5.5955,.364],[10.202,5.5955+j*.052,.416],[10.202,5.5955+j*.052,.39],0x1d2f22)
 A.pipe([10.2,5.612,.575],[10.202,5.612,.575],.032,0xa6a6a2,1,14)
 // 折り返した銀色の帯の輪。横桟に列で下がり、下端は口に近いほど高い。
 const steel=[0xc9ccd2,0xaeb2ba,0xdfe2e6,0xbfc7cc]
 for(let j=0;j<11;j++){
  const row=10.48+.265*j
  if(j%2===0)A.pipe([row,7.24,-1.1],[row,7.24,1.1],.021,0x121116,1,5)
  for(let k=0;k<7;k++){
   const x=row+.13*(r()-.5),z=-.84+.265*k+(j%2)*.09+.07*(r()-.5)
   const low=5.62+.022*j+.62*r()**2,top=min(7.2,low+.55+.85*r()),L=top-low,R=.075+.055*r()
   const t=(k<2?.5:k>4?-.5:0)+1.1*(r()-.5),u=cos(t),v=sin(t),w=.036
   const line=[[-.006,0],[-.62*R,-.45*L]]
   for(let m=0;m<=6;m++)line.push([-R*cos(m*PI/6),-L+R-R*sin(m*PI/6)])
   line.push([.62*R,-.45*L],[.006,0])
   for(let m=1;m<line.length;m++){
    const [a,b]=line[m-1],[c,d]=line[m],p=(e,f,q)=>[x-e*v+q*u,top+f,z+e*u+q*v]
    A.quad(p(a,b,-w),p(c,d,-w),p(c,d,w),p(a,b,w),steel[(j+k)%4],4)
   }
   if(top<7.18)A.pipe([x,top,z],[x,7.24,z],.003,0x1b1a1f,1,3,.003,false)
  }
 }
 for(const [x,z] of [[10.9,.5],[11.6,-.45],[12.35,.35],[13,-.4]])A.pillar(x,z,7.34,.05,.055,0xfff3dc,2,12)
 // 口の床の黒い細帯と、その展示室側の点状の突起。
 A.quad([12.28,link(12.28)+.004,1.2],[12.33,link(12.33)+.004,1.2],[12.33,link(12.33)+.004,-1.05],[12.28,link(12.28)+.004,-1.05],0x0e0d11)
 const stud=(x,z,y)=>{
  const p=k=>[x+.0135*cos(k*PI/3),y,z+.0135*sin(k*PI/3)]
  A.quad(p(0),p(1),p(2),p(3),0x9a969c);A.quad(p(0),p(3),p(4),p(5),0x9a969c)
 }
 for(let i=0;i<5;i++)for(let j=0;j<30;j++)stud(12.44+.066*i,-.98+.07*j,link(12.44+.066*i)+.007)
 // 63秒。広間と白い森の境にも、黒い帯と幅約0.4mの突起の列がある。
 A.quad([16.37,2.704,-7.55],[16.43,2.704,-7.55],[16.43,2.704,-4.95],[16.37,2.704,-4.95],0x0e0d11)
 for(let i=0;i<6;i++)for(let j=0;j<37;j++)stud(16.53+.066*i,-7.5+.07*j,2.707)
 // 北壁の切り絵。63秒の画面にある動物や看板は再現せず、間を埋める蔓・細葉・広葉だけを三層に重ねる。
 const wallAt=u=>{
  const i=northEdge.findIndex((v,j)=>j>0&&u>=v[0]),[x,z]=northEdge[i-1],[X,Z]=northEdge[i]
  return lerp(z,Z,(u-x)/(X-x))
 }
 function vine(u,top,L,off,lean,c,shade){
  const at=(s,w=0,h=0)=>{
   const x=u+lean*s*s+.17*sin(s*5+u*3)+w
   return [x+(shade?.1:0),top-L*s+h-(shade?.13:0),wallAt(clamp((x-9.35)/6.3)*6.3+9.35)+(shade?.012:off)]
  }
  const col=shade?0x1a1030:c,n=12,broad=Math.floor(u*7)%3===0
  for(let j=0;j<n;j++){
   const f=j/n,g=(j+1)/n
   A.quad(at(f,-.013),at(g,-.013),at(g,.013),at(f,.013),col)
   for(const side of [-1,1]){
    const w=side*(broad?.21:.135)*(.55+.6*sin(PI*(f+.06)))*(.8+.4*abs(sin(j*2.7+u*9))),d=broad?.05:-.1,e=broad?.055:.02
    A.quad(at(f),at(f,w*.5,d*.4+e),at(f,w,d),at(f,w*.55,d*.6-e),col)
    if(broad)A.quad(at(f,w*.2,.015),at(f,w*.62,.115),at(f,w*.8,.14),at(f,w*.42,.02),col)
   }
  }
 }
 const lilac=[0xd9cff6,0xb8a4ee,0xefe9fb,0xa995e2]
 for(let i=0;i<(b.mobile?22:30);i++){
  const u=9.75+5.4*((i*.618034)%1),top=5.35+1.35*r(),L=min(top-3.35,1.1+1.3*r()),off=.09+.14*(i%3),lean=.5*(r()-.5)
  vine(u,top,L,off,lean,lilac[i%4],true);vine(u,top,L,off,lean,lilac[i%4],false)
 }
 // 足元から立つ細葉の株。
 for(let i=0;i<17;i++){
  const u=9.8+.33*i,v=wallAt(u)+.12+.1*(i%3),y=intro(u)+.66,H=.36+.5*r()
  for(let k=0;k<7;k++){
   const t=(k-3)*.27+.1*(r()-.5),h=H*(1-.13*abs(k-3)),w=.034
   const q=f=>[u+sin(t*(.6+1.1*f))*h*f,y+cos(t*f)*h*f,v+.02*k*f]
   for(let m=0;m<3;m++){
    const [a,b,c]=q(m/3),[d,e,f]=q((m+1)/3),W=w*(1-m*.2),V=w*(.8-m*.4)
    A.quad([a-W,b,c],[a+W,b,c],[d+V,e,f],[d-V,e,f],lilac[(i+k)%4])
   }
  }
 }
 // 支柱に載る傾いた円形の解説札。文字は読み取れないため行だけを置く。
 function plate(x,z,h,t,y=2.7){
  const c=cos(t),q=sin(t),n=[.4*c,.917,.4*q],at=(a,b,d=.021)=>[x-q*a-.917*c*b+n[0]*d,y+h+.4*b+n[1]*d,z+c*a-.917*q*b+n[2]*d]
  A.pillar(x,z,y,h,.013,0xc9c4cb,1,5)
  A.pipe([x,y+h,z],at(0,0,.017),.168,0xe9e5e2,1,18)
  for(let j=0;j<5;j++){const w=j?.115-.012*abs(j-2):.075,b=.085-.04*j;A.quad(at(-w,b),at(w,b),at(w,b-.011),at(-w,b-.011),0x77716f)}
 }
 // 63秒の北側7枚、78秒の島の東端3枚と白い森の奥の3枚・2枚。
 for(const [x,z,h] of [[16.15,-7.72,.86],[16.42,-7.96,1.02],[16.72,-7.72,.88],[17,-7.94,1.04],[17.26,-7.74,.9],[17.55,-7.97,1.1],[17.86,-7.76,.92]])plate(x,z,h,PI/2)
 for(const [x,z,h] of [[20.62,-4.28,.9],[20.93,-4.02,1.02],[21.15,-3.7,.88]])plate(x,z,h,-.6)
 for(const [x,z,h] of [[25.68,-2.5,.86],[25.88,-2.15,1.02],[25.66,-1.8,.9]])plate(x,z,h,PI)
 plate(22.05,-7.42,.9,PI/2);plate(22.1,-7.05,.78,PI/2)
 // 細い柱に浅い輪皿を二段に載せた什器。78秒で樹の右隣と東側に見える。
 for(const [x,z] of [[22.45,-7.52],[25.72,-3.6]]){
  A.pillar(x,z,2.7,2.86,.014,0xc9c3c4,1,6)
  for(const h of [2.36,2.74]){
   A.pillar(x,z,2.7+h,.055,.36,0xd9d3cf,1,26,.385)
   A.pillar(x,z,2.698+h,.004,.33,0x8a6a58,1,24)
  }
 }
 // 78秒の北東の非常口。暗い扉、赤い表示灯、上の誘導標識。人形の細部は省く。
 A.box(23.45,2.7,-7.76,1.04,2.1,.05,0x2b2932);A.box(23.05,3.68,-7.72,.03,.16,.03,0x86828a)
 A.box(23.45,5.02,-7.72,.42,.2,.03,0xd6d6cf);A.box(23.53,5.045,-7.7,.13,.15,.012,0x1c4a35)
 A.box(22.72,3.62,-7.78,.16,.3,.05,0x3a3740);A.pipe([22.72,3.86,-7.75],[22.72,3.86,-7.728],.042,0xff2a24,2,14)
 // 8・63秒。球に近い縁の前に立つ消火器と標示。
 A.pillar(10.72,-5.22,intro(10.72),.42,.068,0xb0161b,1,14);A.pillar(10.72,-5.22,intro(10.72)+.42,.07,.045,0x8f1216,1,10,.02)
 A.pillar(10.72,-5.22,intro(10.72)+.49,.05,.018,0x1b1a1d,1,6)
 A.wall([10.86,-5.13],[10.58,-5.13],intro(10.72)+.8,intro(10.72)+.91,0xffffff,6,[1268,966,92,35])
 // 南側の口の脇から続く暗色の幕。92秒の左手、床際まで細かいひだが下がる。
 const drape=(t,y)=>{
  const c=clamp(t/.9),u=t<.9?12.34+.72*sin(c*PI/2):13.06+t-.9,v=t<.9?2.12-.76*cos(c*PI/2):2.12
  return [u,y,v+.045*sin(t*31)+.018*sin(t*13+y*.4)]
 }
 for(let i=0;i<108;i++){
  const t=i*4.18/108,T=(i+1)*4.18/108
  A.quad(drape(t,link(12.4+t)-.02),drape(T,link(12.4+T)-.02),drape(T,7.62),drape(t,7.62),i%3?0x2f2f36:0x24242a)
 }
 for(let i=0;i<52;i++)A.pillar(10.2+15*r(),1.24-r()*8.15,7.616,.04,.042,ivory,2)
 A.finish()
 // 展示室の部材数が変わっても、後に続く球内・庭・外構の枝葉の形を変えない。
 b.restart(404335404)
}

function sphere(b){
 const W=b.batch('球内のらせん・内周手すりと渡り口','内')
 const A=b.batch('円盤形の端末・天井渦巻と光球','中')
 const H=b.batch('半球スクリーン・周回手すりと暗床','上')
 const F=b.batch('内周のガラス・透明な球体','中',true)
 const floor=0x635f67,pale=0xcec8c9
 W.pillar(0,0,2.94,.16,7.76,floor,5,84)
 W.pillar(0,0,7.27,.22,5.92,0x191624,1,84)
 H.pillar(0,0,7.491,.009,5.93,0x1a1721,1,84)
 for(let j=0;j<120;j++){
  const t=TAU*j/120,s=t+TAU/120,a=min(t,TAU-s)
  if(a>.132)W.quad(polar(t,7.855,3.1),polar(s,7.855,3.1),polar(s,7.855,9.56),polar(t,7.855,9.56),0x494455)
  else W.quad(polar(t,7.855,5.35),polar(s,7.855,5.35),polar(s,7.855,7.98),polar(t,7.855,7.98),0x484353)
  if(a>.174&&abs(t-1.6*PI)>.204){
   // 公式VR168秒。上端1.11m、中桟0.78mと足元の白い格子。縦は12度ごと。
   for(const h of [.06,.78,1.11])H.pipe(polar(t,5.88,7.49+h),polar(s,5.88,7.49+h),.019,0x8f8a8b,1,5)
   if(j%4===0)H.pipe(polar(t,5.88,7.49),polar(t,5.88,8.6),.024,0x9a9595,1,4)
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
  if(j>3&&j<117)W.quad(polar(a,5.955,3.1),polar(t,5.955,3.1),q(5.955,0),p(5.955,0),0xb9b3ba)
  if(j>3&&j<213){
   W.pipe(p(5.96,.02),q(5.96,.02),.024,0xc8c3c9,1,4)
   W.pipe(p(5.98,1.08),q(5.98,1.08),.03,pale)
   F.quad(p(5.98,.03),q(5.98,.03),q(5.98,1.19),p(5.98,1.19),0x87aaa8,8)
   W.pipe(p(5.98,1.19),q(5.98,1.19),.006,0x7d9595,1,4)
   W.pipe(p(7.73,.81),q(7.73,.81),.027,pale)
   // 109秒の縦桟7本は中心から見て平均12度間隔。床から約1.45m。
   if(j%4===1&&j>4&&j<116)W.pipe(p(5.95,0),p(5.95,1.45),.034,0xc9c4ca,1,4)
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
 // 坂の立上りの足元にある横長の黒い開口。109秒で18度ごと、長さ約12度。
 for(let k=0;k<6;k++)for(let m=0;m<4;m++){
  const a=(143.2+18.4*k+3*m)*PI/180,t=a+PI/60
  W.quad(polar(a,5.94,3.102),polar(t,5.94,3.102),polar(t,5.94,3.168),polar(a,5.94,3.168),0x09090d)
 }
 W.finish()
 // 文字はらせんの外壁に直に刷られている。109秒の左右端が角度40.1度と67.4度、124秒では坂を上る左手。
 for(let j=0;j<12;j++){
  const t=.637+.05*j,q=t+.05,h=(f,y)=>polar(f,7.792,ramp(f)+y)
  F.quad(h(t,.95),h(q,.95),h(q,1.88),h(t,1.88),0x2b2a2f,12,[6+j*58,849,58,160])
 }
 const tube=b.mobile?5:6
 for(const [x,z] of roomPosts){
  A.pillar(x,z,3.1,4.17,.172,0xd9d4d9,1,20)
  A.pillar(x,z,3.101,.03,.192,0x56535a,1,20)
 }
 // 柱のすぐ外と坂の内側に、二重の白い管。下端は別々の波で、手前の管は短い。
 for(let j=0;j<208;j++){
  const a=(j+.5)*TAU/208,[x,,z]=polar(a,4.62,0),[u,,v]=polar(a+.012,5.4,0)
  const y=wave(waveNear,a),h=wave(waveFar,a)
  A.pipe([x,y,z],[x,min(7.26,y+1.17),z],.026,0xeceaef,1,tube,.026,false)
  A.pipe([u,h,v],[u,7.16,v],.026,0xd3cfd8,1,tube,.026,false)
 }
 // 中央上の輪。外周2.72mで四分の三周し、内側へ巻き込む。109秒の左右端と124秒の輪で照合。
 for(let s=0,j=0;s<8.9;j++){
  const t=clamp((s-4.1)/3.4),r=lerp(2.72,.62,t*t*(3-2*t)),a=-.45-s,[x,,z]=polar(a,r,0)
  A.pipe([x,5.66+.07*sin(a),z],[x,6.24+.07*sin(a),z],.026,0xf1eff5,1,tube,.026,false)
  const q=s+.092/r,T=clamp((q-4.1)/3.4),R=lerp(2.72,.62,T*T*(3-2*T)),Y=6.27+.07*sin(a)
  A.quad(polar(a,r-.03,Y),polar(-.45-q,R-.03,Y),polar(-.45-q,R+.05,Y),polar(a,r+.05,Y),0x0f0e15)
  s=q
 }
 // 吊り球。手前の頭上から左右二筋で中央へ下がる。
 b.restart(20250509)
 const rnd=b.random,opal=[0xf5f3ff,0xdfe3ee,0xffffff,0xcfd3df]
 for(const side of [-1,1])for(let j=0;j<30;j++){
  const t=(j+.35*rnd())/30,a=side*lerp(2.92,1.36,t)+.13*(rnd()-.5),r=lerp(3.36,2.05,t)+.42*(rnd()-.5)
  const R=lerp(.158,.1,t)*(.8+.42*rnd()),y=5.92-.72*t**.7+.24*(rnd()-.5),[x,,z]=polar(a,r,0)
  A.pipe([x,y+R*.9,z],[x,7.26,z],.004,0x2a282f,1,3,.004,false)
  ;(j%3===1?F:A).orb(x,y,z,R,j%3===1?0xebfaff:opal[j%4],j%3===1?11:3,j<9?13:10)
 }
 // 台。床際の黄色い光、白い側面、内側の透明な立上り。
 A.pillar(0,0,3.105,.042,1.6,0xffc046,2,56)
 A.pillar(0,0,3.15,.19,1.61,0xe5dfe9,1,56)
 A.pillar(0,0,3.34,.006,1.58,0xdac9ef,1,56)
 for(let j=0;j<40;j++){
  const a=j*TAU/40,t=a+TAU/40
  F.quad(polar(a,1.42,3.348),polar(t,1.42,3.348),polar(t,1.42,3.74),polar(a,1.42,3.74),0xb9b4cf,8)
  A.pipe(polar(a,1.42,3.352),polar(t,1.42,3.352),.006,0x8f86a5,1,3,.006,false)
 }
 // 台から立つ球と、天井から下がる球。色は109秒の白・薄紫・桃・水色の割合。
 const pastel=[0xf4f1ff,0xe5b5ed,0xb2c2fa,0xf3b4c4,0x68d5ff,0xf6c9ee]
 for(let i=0;i<58;i++){
  const hung=i>=34,k=hung?i-34:i,a=2.39996*k+(hung?.7:0),r=Math.sqrt((k+.5)/(hung?24:34))*1.24
  const [x,,z]=polar(a,r,0),R=(hung?.093:.078)+.055*rnd(),clear=i%5>2
  const y=hung?4.56+.72*rnd()+.16*r:3.72+.5*rnd()+(1.24-r)*.24
  if(hung)A.pipe([x,y+R*.9,z],[x,7.26,z],.004,0x2a282f,1,3,.004,false)
  else A.pipe([x,3.346,z],[x,y-R*.9,z],.008,0xc6bfd2,1,4,.008,false)
  ;(clear?F:A).orb(x,y,z,R,clear?0xeafaff:pastel[(i+k)%6],clear?11:3,b.mobile?10:13)
 }
 // 端末は45度間隔の8台。会期2-6と109秒では盤面は灰色で、水色の縁取りはない。
 for(let i=0;i<8;i++){
  const a=TAU*i/8,u=cos(a),v=sin(a),at=(r,y)=>[r*u,y,r*v]
  A.pipe(at(1.5,3.34),at(1.68,3.87),.036,0xd8d2da,1,9)
  A.pipe(at(1.694,3.872),at(1.724,3.94),.258,0xdcd7dc,1,32)
  A.pipe(at(1.724,3.94),at(1.726,3.9446),.238,0x7d8587,1,32)
  A.printCircle(at(1.7275,3.948),[.236*v,0,-.236*u],[-.215*u,.095,-.215*v],[2,1025,510,253],0xffffff,32)
 }
 b.restart(1054041428)
 A.finish();F.finish()
 // 投影は上半球。協会実写168秒の雲、樹、島の位置関係を静止図にする。
 for(let j=0;j<96;j++){
  const a=TAU*j/96,t=TAU*(j+1)/96
  // 中央に立つ168秒で映像の下端は全周とも仰角8.5度。手すり半径との比から高さ10.22m。
  if(min(a,TAU-t)>.132)H.quad(polar(a,7.84,8.63),polar(t,7.84,8.63),polar(t,7.84,10.23),polar(a,7.84,10.23),0x15141d)
  for(let k=0;k<20;k++){
   if(k<1&&min(a,TAU-t)<=.132)continue
   const point=(s,n)=>polar(s,7.84*cos(n*PI/40),10.22+6.18*sin(n*PI/40))
   H.quad(point(a,k),point(t,k),point(t,k+1),point(a,k+1),0xffffff,6,[1+(j+48)%96*2045/96,1+(19-k)*508/20,2045/96,508/20])
  }
 }
 // 映像の下端に載る投写機。168秒の光点15か所の方位で、台数はPanasonic Connectの15台と合う。
 for(const [d,c] of [[11,0xffd9ea],[23,0xffe27a],[43,0xffffff],[61,0xfff0b4],[101,0xe9e6ff],[107,0xffffff],[156,0xffffff],[163,0xf5f2ff],[201,0xffffff],[226,0xfff6e2],[240,0xffffff],[286,0xffe6f2],[291,0xffffff],[335,0xfff0a8],[345,0xffe9b8]]){
  const a=d*PI/180,[x,,z]=polar(a,7.53,0)
  H.block(x,z,10.12,.34,.3,.46,a,0x0d0c12)
  H.pipe(polar(a,7.357,10.29),polar(a,7.345,10.29),.047,c,2,9)
 }
 // 黒い台に載る円形の機器。用途は断定できず、円い網と首・台の外形だけを置く。
 for(const a of fans){
  const [x,,z]=polar(a,5.62,0),u=cos(a),v=sin(a),R=5.6
  H.block(x,z,7.499,.32,.32,.8,a,0x0c0b10)
  H.pipe([x,7.82,z],[x,7.99,z],.017,0x4a474b,1,6)
  for(let k=0;k<20;k++){
   const t=k*TAU/20,q=t+TAU/20,at=(w,r,d=0)=>[(R-d)*u-r*cos(w)*v,8.19+r*sin(w),(R-d)*v+r*cos(w)*u]
   H.quad(at(t,.205),at(q,.205),at(q,.205,.09),at(t,.205,.09),0x3a383d)
   H.quad(at(t,.205,.09),at(q,.205,.09),at(q,.045,.12),at(t,.045,.12),k%2?0x2e2c32:0x242228)
  }
  H.pipe(polar(a,R,8.19),polar(a,R-.13,8.19),.047,0x353339,1,9)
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
  if(i%5===0)for(let x=12.61;x<29.66;x+=2.64){
   if(x<z+7.2)continue
   G.box(x,11.287,z+.163,.239,.078,.149,0x373739)
   for(const side of [-1,1])G.pillar(x+side*.061,z+.163,11.274,.022,.048,0xfff3dc,2,9)
  }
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
 // 5月3日の来場記。高窓と見上げたときの採光、桟、横引き管。
 for(let i=0;i<12;i++){
  const x=10.25+1.627*i
  for(const y of [8.75,10.88])G.box(x+.816,y,-6.712,1.61,.054,.066,milk)
  G.box(x+.808,8.75,-6.717,.046,2.13,.075,steel)
 }
 G.pipe([10.28,11.02,-6.378],[29.76,11.02,-6.378],.086,milk,1,12)
 for(let i=0;i<12;i++)G.pipe([10.53+i*1.629,11.02,-6.378],[10.65+i*1.629,11.02,-6.378],.097,steel,1,12)
 for(let j=0;j<13;j++)G.box(10.25+j*1.627,8,-6.79,.081,3.4,.118,steel)
 for(const y of [8.08,10.74,11.17])G.box(20.05,y,-6.76,19.66,.095,.13,milk)
 // 庭の曲線に沿う天井ルーバー、丸柱、腰掛け
 for(let i=0;i<103;i++){
  const x=10.6+i*.183
  const z=-3.78+.95*sin(x*.54)
  if(i<102){
   const Z=-3.78+.95*sin((x+.183)*.54)
   G.quad([x,11.06,z],[x+.183,11.06,Z],[x+.183,11.45,Z],[x,11.45,z],0xffdbe7)
   G.quad([x,11.06,z],[x+.183,11.06,Z],[x+.183,11.06,Z+.105],[x,11.06,z+.105],milk)
  }
  G.pillar(x,z,10.79,.62,.026,milk,1,5)
  if(i<102)G.pipe([x,11.16,z],[x+.183,11.16,-3.78+.95*sin((x+.183)*.54)],.028,0xfec3ee,2,5)
 }
 for(const [x,z] of [[16.5,-3.91],[23.02,-4.92],[19.16,3.83],[29.678,.79]])G.pillar(x,z,8,3.32,.227,milk,1,24)
 // 写真9-15・9-13。角の丸い天板と、まわりを一周する縦材の腰掛け。
 for(const [x,z,w,d] of gardenSeats){
  const n=b.mobile?36:52,rim=(i,f)=>{
   const c=cos(TAU*i/n),q=sin(TAU*i/n)
   return [x+f*w*.5*Math.sign(c)*Math.sqrt(abs(c)),z+f*d*.5*Math.sign(q)*Math.sqrt(abs(q))]
  }
  for(let i=0;i<n;i++){
   const [u,v]=rim(i,1),[U,V]=rim(i+1,1),[e,f]=rim(i,.9),[E,F]=rim(i+1,.9)
   G.pipe([u,8.015,v],[u,8.4,v],.015,i%3?0xa4693f:0xb67a4a,1,4,.015,false)
   G.wall([e,f],[E,F],8.02,8.4,0x2b1c13);G.wall([u,v],[U,V],8.392,8.44,0x99603a)
   if(i<n/2){const A=rim(-i,1),B=rim(-i-1,1);G.quad([u,8.44,v],[U,8.44,V],[B[0],8.44,B[1]],[A[0],8.44,A[1]],0xa0643b)}
  }
 }
 for(const [x,z,w,d] of shelves){
  const h=z< -2?2.09:1.08
  G.box(x,8.093,z,w,.066,d,milk)
  for(const t of [-1,1])G.box(x+t*(w-.04)/2,8.099,z,.041,h-.099,d,milk)
  for(let j=0;j<4;j++){
   const y=8.16+(h-.22)*j/3
   G.box(x,y,z,w,.049,d,milk)
   if(j===3&&h>1.5)continue
   for(let i=0;i<Math.floor(w/.23);i++){
    const X=x-w*.5+.145+i*.228,Z=z+.024*sin(j*4+i)
    const c=[0xd47178,0x53828c,0xede3d0,0x95bcc8,0xf4bb86][(i+3*j)%5]
    const kind=(i*3+j)%(h>1.5?8:6)
    if(z> -2&&j===3&&(X>13.18||z<0))continue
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
   G.quad(cloth(t,a),cloth(T0,a),cloth(T0,a+.2),cloth(t,a+.2),i%5?0xffffff:0xe1dada,6,[792+(21-i)*11.96,1142+(4-j)*26.5,11.96,26.5])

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
 // 会期4-36、4-37。下段の紙袋、ワゴンの印刷、車輪、棚の上にも白い袋。
 for(const [x,z,w,d] of shelves){
  const height=z< -2?2.09:1.08
  const surface=z+d*.5+.004
  G.wall([x-w*.5,surface],[x+w*.5,surface],8.052,8.287,0xfffefe,6,[1064,1142,551,134])
  for(const i of [-1,1]){
   G.wall([x+i*(w*.5+.003),z-d*.5],[x+i*(w*.5+.003),z+d*.5],8.052,8.287,0xe9e9ec,6,[1064,1142,347,134])
   for(const side of [-1,1]){
    const a=x+i*(w*.5-.057),q=z+side*(d*.5-.059)
    G.pillar(a,q,8.042,.073,.016,steel,4,5)
    G.pipe([a,8.037,q-.018],[a,8.037,q+.018],.034,coal,1,8)
   }
  }
  if(z< -2)for(let j=0;j<Math.floor(w/.393);j++){
   const X=x-w/2+.24+j*.38,Z=z+.059*cos(1.4*j),Y=8+height
   G.box(X,Y-.012,Z,.324,.402,.123,milk)
   G.wall([X-.145,Z+.063],[X+.145,Z+.063],Y+.024,Y+.334,0xf9f1e8,6,[528,1141,252,134])
   for(const off of [-.045,.045])for(let k=0;k<8;k++){
    const handle=t=>[X+.067*cos(t),Y+.383+.113*sin(t),Z+off]
    G.pipe(handle(PI*k/8),handle(PI*(k+1)/8),.0042,ivory,1,4,.0042,false)
   }
   G.box(X,Y+.389,Z,.303,.003,.11,0xd5caba)
  }
 }
 // 陳列台の手前の菓子の袋、白枠のカードと本。
 for(let i=0;i<6;i++){
  const x=12.48+i*.17,z=-1.078
  G.box(x,9.072,z,.157,.177,.087,[0x186351,0x236477,0xaf2959,0x693e55,0xa53c3e,0xe7c090][i])
  G.box(x,9.247,z,.152,.018,.029,milk)
  G.box(x,9.147,z+.046,.055,.011,.005,0xe6d7b8)
 }
 for(let j=0;j<11;j++){
  const x=11.039+j*.173,z=-3.081
  G.box(x,9.455,z,.147,.144,.034,milk)
  G.wall([x-.063,z+.018],[x+.063,z+.018],9.463,9.589,0xf3e6dd,6,[524+110*(j%10),1027,108,108])
 }
 // 写真3-16、9-6。向かって左の表示と、右の消火器。棚下の細い光と缶の列。
 for(let j=0;j<40;j++){
  const x=22.17+j*.15
  G.pillar(x,5.642,9.067,.173,.061,j%2?0x9d4630:0xaa7759,1,8)
  G.pillar(x,5.642,9.226,.018,.063,steel,4,8)
 }
 for(let j=0;j<4;j++){
  const x=24.46+j*.17
  G.pillar(x,4.108,9.145,.174,.051,j%2?0x584231:0x535449)
  G.pillar(x,4.108,9.172,.087,.052,milk)
  G.pillar(x,4.108,9.31,.068,.021,0x453728)
 }
 for(const x of [23.416,26.291])for(const t of [-.083,.083]){
  G.pipe([x,11.33,3.47],[x+t,11.139,3.559],.036,coal)
  G.pipe([x+t,11.139,3.559],[x+t,11.132,3.562],.033,glow,2)
 }
 G.box(25.09,8,3.87,6.1,1.09,1,steel,4)
 G.box(25.09,9.06,3.88,6.32,.084,1.15,milk)
 G.box(25.09,8.05,3.348,6.04,.066,.03,glow,2)
 G.box(25.09,8,5.71,6.092,1.012,.697,steel,4)
 G.box(25.09,9.012,5.71,6.125,.055,.761,ivory)
 G.box(25.09,8,6.15,6.32,3.2,.25,0xdfc5a5)
 // 9-6 の消火器側と棚上の積層材。
 for(const [x,w,t] of [[20.618,.842,1]]){
  G.box(x,8.002,4.242,w+.056,2.234,.033,0xcccbc7)
  G.box(x,8.014,4.209,w,2.201,.031,0xebece8)
  const X=x+t*(w/2-.104)
  G.pipe([X,8.971,4.198],[X,8.971,4.132],.029,steel,4,10)
  G.pipe([X,8.972,4.132],[X-t*.117,8.972,4.132],.012,0x717172,4,9)
  G.pipe([X,9.064,4.198],[X,9.064,4.177],.016,steel,4,10)
  for(const y of [8.246,9.011,9.911])G.pillar(x-t*w/2,4.187,y,.112,.012,steel,4)
 }
 // 壁から張り出す表示の黒い縁と、右壁の細い印刷行。
 G.box(28.685,9.176,4.232,1.124,.668,.076,0x29272b)
 for(const x of [20.618,21.653]){
  const z=x===20.618?4.178:4.251
  G.box(x,9.333,z,.287,.109,.012,0xe5e5e2)
  for(let i=0;i<3;i++)G.box(x,9.357+.021*i,z-.008,.184+.039*sin(i),.007,.005,0x707381)
 }
 G.box(21.62,8.801,4.238,.27,.058,.01,milk)
 for(let i=0;i<5;i++)G.box(21.54+i*.04,8.825,4.229,.013,.016,.009,0x8f564f)
 G.pipe([21.611,8.461,4.063],[21.71,8.437,4.063],.014,coal)
 G.pipe([21.71,8.437,4.063],[21.73,8.113,4.063],.013,coal)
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
 G.wall([29.232,4.192],[28.14,4.192],9.192,9.827,0xffffff,6,[725,515,460,287])
 G.wall([28.78,4.227],[28.28,4.227],9.937,10.159,0xffffff,6,[1217,844,235,99])
 G.box(27.52,8.781,3.151,1.888,.046,.442,milk)
 G.box(24.94,10.75,3.15,2.2,.39,.07,milk)
 G.wall([26.03,3.11],[23.85,3.11],10.77,11.138,0xffffff,6,[1454,843,549,96])
 for(const x of [24.04,25.84])G.pillar(x,3.15,11.14,.29,.013,steel)
 G.wall([21.792,4.212],[21.442,4.212],8.59,8.75,0xffffff,6,[1243,954,142,51])
 G.pillar(21.62,4.08,8,.43,.084,0xaf2225)
 G.pillar(21.62,4.08,8.43,.075,.046,coal)
 G.box(21.62,8.49,4.08,.23,.032,.038,coal)
 for(let i=0;i<33;i++)G.box(22.15+i*.184,8.14,3.36,.007,.903,.016,0x948b81)
 G.box(25.09,9.549,5.671,6.1,.031,.065,0xffdb94,2)
 for(const [x,w] of [[23.24,2.29],[26.994,2.225]]){
  G.box(x,9.31,5.86,w,.041,.25,0x6e5d53)
  for(let j=0;j<15;j++){
   const u=x-.469*w+j*w/15
   G.pillar(u,5.797,9.351,.167,.065,0xbd7244,1,8)
   G.pillar(u,5.797,9.511,.011,.067,steel,1,8)
  }
 }
 G.slab(25.08,4.98,6.19,2.46,10.983,0xb0a69a,4)
 for(const x of [22.81,24.34,25.87,27.4])for(const d of [-.07,.07])G.pillar(x+d,4.853,10.977,.008,.028,0xffefcc,2)
 for(const x of [23.46,23.568,23.656]){
  G.box(x,9.146,3.74,.11,.21,.13,0xb35361)
  G.box(x,9.231,3.663,.073,.045,.011,0xeedad9)
 }

 // バー向かって左の白壁。画面の先で手前へ曲がり、両開き扉の上まで細い管が下がる。
 for(let j=2;j<sleeve.length;j++)G.wall(sleeve[j-1],sleeve[j],8,11.29,0xf0ebe7)
 for(let j=1;j<sleeve.length;j++){
  const [x,z]=sleeve[j-1],[X,Z]=sleeve[j],L=hypot(X-x,Z-z),n=Math.max(1,Math.round(L/.118)),u=(Z-z)/L,v=(x-X)/L
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,U=lerp(x,X,t)+.045*u,V=lerp(z,Z,t)+.045*v
   G.pipe([U,10.58+.05*sin(U*3+V*2),V],[U,11.22,V],.023,0xf6e6f0,1,6,.023,false)
  }
  G.pipe([x+.02*u,11.23,z+.02*v],[X+.02*u,11.23,Z+.02*v],.018,0xfec3ee,2,5)
 }
 const leaf=(s,y,d=0)=>[lerp(29.76,29.87,s)-.998*d,y,lerp(3.5,1.42,s)-.053*d]
 G.quad(leaf(.13,8.004,.006),leaf(.87,8.004,.006),leaf(.87,10.232,.006),leaf(.13,10.232,.006),0x5a5456)
 for(const [l,r,k] of [[.137,.4975,.475],[.5025,.863,.525]]){
  G.quad(leaf(l,8.014,.014),leaf(r,8.014,.014),leaf(r,10.22,.014),leaf(l,10.22,.014),0xf4efeb)
  const hinge=l<.2?l:r
  for(const y of [8.22,9.1,9.98])G.pipe(leaf(hinge,y,.02),leaf(hinge,y+.11,.02),.011,0x77747a,4,6)
  if(l>.2)for(const y of [8.95,9.05])G.pipe(leaf(k,y,.014),leaf(k,y,.032),.026,0x6d6a6e,4,12)
 }
 // 写真9-15。バーの両端の床に置かれた黒い投光器。
 for(const [x,z,t] of [[28.4,3.84,-.5],[21.86,3.84,.5]]){
  G.pillar(x,z,8.004,.022,.085,coal,1,14);G.box(x,8.02,z,.13,.11,.02,coal)
  G.pipe([x,8.13,z+.05],[x+.07*t,8.24,z-.11],.066,0x1c1b20,1,14,.074);G.pipe([x+.07*t,8.24,z-.11],[x+.072*t,8.243,z-.114],.06,0x8d5c86,2,14)
 }
 // 写真3-14。シダ柄の展示台2基と、棚の脇の姿見。
 const fern=(x,z,w,d,h,base=8)=>{
  G.box(x,base,z,w,h,d,0xe7e9ea);const px=min(540,134*w/h),py=min(540,134*d/h)
  G.wall([x-w/2,z-d/2-.004],[x+w/2,z-d/2-.004],base+.01,base+h-.03,0xffffff,6,[1070,1142,px,134])
  G.wall([x-w/2,z+d/2+.004],[x+w/2,z+d/2+.004],base+.01,base+h-.03,0xffffff,6,[1070,1142,px,134])
  for(const j of [-1,1])G.wall([x+j*(w/2+.004),z-d/2],[x+j*(w/2+.004),z+d/2],base+.01,base+h-.03,0xffffff,6,[1190,1142,py,134])
 }
 fern(10.6,-2.24,.5,.5,1.2);fern(10.6,-1.6,.52,.5,.95)
 G.box(10.6,8.95,-1.6,.6,.035,.58,milk)
 fern(10.6,-2.24,.2,.3,.13,9.2);G.box(10.6,9.33,-2.24,.024,.006,.302,0x31486f);G.box(10.6,9.33,-2.24,.202,.006,.024,0x31486f)
 G.pipe([10.6,9.12,-1.6],[10.612,9.121,-1.6],.115,0xf3ede4,1,22);G.printCircle([10.6135,9.121,-1.6],[0,0,-.108],[0,.108,0],[744+110,1027,108,108],0xffffff,22)
 G.box(10.6,8.985,-1.6,.09,.025,.12,milk)
 G.quad([10.52,8.02,-2.98],[10.52,8.02,-2.6],[10.4,9.56,-2.6],[10.4,9.56,-2.98],0xe9e7e4)
 G.quad([10.532,8.06,-2.95],[10.532,8.06,-2.63],[10.414,9.53,-2.63],[10.414,9.53,-2.95],0xc7d0d3,4)
 // 会期4-36。シダ柄の会計台。高い袖と、黒い画面・読取機が載る。
 fern(till[0]-.05,till[1],1.2,till[3],.95);fern(till[0]+.46,till[1],.38,till[3]+.02,1.12)
 G.box(till[0]-.16,8.95,till[1],1.0,.03,.6,milk);G.box(till[0]+.46,9.12,till[1],.42,.03,.62,milk)
 G.box(11.05,8.98,2.05,.17,.03,.15,coal);G.quad([10.93,9.02,1.99],[11.17,9.02,1.99],[11.17,9.2,2.08],[10.93,9.2,2.08],0x17181c)
 G.box(10.76,8.98,1.93,.13,.11,.17,0xe9e9e9);G.box(11.35,8.98,1.86,.075,.03,.13,0x26272b)
 // 写真0-8。鉢列の前の低い縁石と、鉢のすき間を埋める白い礫。
 const cr=(p,q,r,s,t)=>.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t*t*t)
 const curb=t=>{
  const n=curbLine.length-1,i=min(n-1,Math.floor(t)),f=t-i,g=j=>curbLine[max(0,min(n,j))]
  return [0,1].map(k=>cr(g(i-1)[k],g(i)[k],g(i+1)[k],g(i+2)[k],f))
 }
 for(let i=0;i<48;i++){
  const [x,z]=curb(i/4),[X,Z]=curb((i+1)/4),L=hypot(X-x,Z-z),u=.075*(Z-z)/L,v=.075*(x-X)/L
  G.wall([x,z],[X,Z],8,8.07,0xb9b6b5)
  G.quad([x,8.07,z],[X,8.07,Z],[X+u,8.07,Z+v],[x+u,8.07,z+v],0xcbc8c6)
  G.quad([x+u,8.034,z+v],[X+u,8.034,Z+v],[X,8.034,-5.25],[x,8.034,-5.25],0xb4b0aa)
 }
 const hash=n=>{const v=sin(n*127.1+31.7)*43758.55;return v-Math.floor(v)}
 for(let i=0;i<(b.mobile?300:560);i++){
  const [x,z0]=curb(12*hash(i)),z=z0-.1-1.15*hash(i+.37)**1.6
  if(z< -5.2||beds.some(([u,v,w])=>hypot(x-u,z-v)<w+.02)||abs(x-18.79)<1.26&&abs(z+4.354)<.42)continue
  const t=TAU*hash(i+.71),k=.014+.017*hash(i+.13),c=k*cos(t),q=k*sin(t),y=8.036
  G.quad([x+c,y+k*.6,z+q],[x-.8*q,y,z+.8*c],[x-c,y+k*.6,z-q],[x+.8*q,y,z-.8*c],[0xf1efea,0xdfdcd5,0xc9c5bd,0xfaf8f4][i%4])
 }
 // 写真0-8・会期2-10。株名札。読めたのはヤブランの1枚で、他は行だけ。
 beds.filter(v=>v[4]<1.5&&v[1]< -3&&v[0]<25).forEach(([x,z,R,h],i)=>{
  const X=x+.1*(i%3-1),Z=z+R*.72,y=8+h+.13
  G.pillar(X,Z,8+h-.03,.15,.005,0xd9d7d6,1,4)
  G.quad([X-.088,y,Z+.012],[X+.088,y,Z+.012],[X+.088,y+.068,Z-.02],[X-.088,y+.068,Z-.02],0xffffff,6,[x===20.9?1232:1400,1286,160,62])
 })
 // 会期2-10。麻縄で吊ったしずく形の硝子器。底に土と小さな葉が入る。
 const Q=b.batch('庭に吊られたしずく形の硝子器','庭',true)
 for(const [x,z,y,R] of [[16.2,-4.95,9.86,.17],[22.4,-4.82,9.7,.15],[22.92,-5.05,10,.2],[24.02,-4.8,9.78,.16]]){
  const n=b.mobile?12:18,drop=[[.05,.02],[.62,.07],[.95,.3],[1,.5],[.84,.78],[.52,1.12],[.27,1.48],[.17,1.86]]
  G.pipe([x,y+1.8*R,z],[x,11.05,z],.007,0xa17c55,1,5,.007,false);G.pillar(x,z,y+1.76*R,.2*R,.2*R,0x7a5a3c,1,8)
  G.pipe([x,y+.09*R,z],[x,y+.5*R,z],.6*R,0x36281e,1,14,.955*R)
  for(let i=0;i<9;i++){
   const a=i*2.4,c=cos(a),q=sin(a),l=R*(.35+.4*hash(i+x))
   G.quad([x+.2*R*c,y+.5*R,z+.2*R*q],[x+.5*l*c-.02*q,y+.8*R,z+.5*l*q+.02*c],[x+l*c,y+R*(.85+.3*hash(i-x)),z+l*q],[x+.5*l*c+.02*q,y+.78*R,z+.5*l*q-.02*c],i%3?0x5d7a35:0x6f3a35)
  }
  for(let j=1;j<drop.length;j++)for(let i=0;i<n;i++){
   const [r,h]=drop[j-1],[S,H]=drop[j],p=(e,k,g)=>[x+R*e*cos(TAU*k/n),y+R*g,z+R*e*sin(TAU*k/n)]
   Q.quad(p(r,i,h),p(r,i+1,h),p(S,i+1,H),p(S,i,H),0xb9cfd0,8)
  }
 }
 G.finish();Q.finish()
 // 球下の別入口。半径4.76m。扉と同じ法線の両側に円形の内壁を戻す。
 // STUDIO KARYN LIM 納入写真1・2の環状下がり天井と壁付きの吹出口。
 D.pillar(0,0,0,.04,4.795,0xc0b7aa,1,80)
 D.pillar(0,0,2.91,.027,4.657,0x0b0b0f,1,80)
 for(let j=0;j<96;j++){
  const a=j*TAU/96,t=(j+1)*TAU/96
  if(j<12||j>=20)D.quad(polar(a,4.649,.04),polar(t,4.649,.04),polar(t,4.649,2.92),polar(a,4.649,2.92),0xf7f1e4)
  D.quad(polar(a,4.666,2.706),polar(t,4.666,2.706),polar(t,3.32,2.706),polar(a,3.32,2.706),0xfff7e9)
  D.quad(polar(a,3.32,2.706),polar(t,3.32,2.706),polar(t,3.32,2.918),polar(a,3.32,2.918),ivory)
  if(j%8===0){
   const [x,,z]=polar(a,3.72,0)
   D.pillar(x,z,2.698,.009,.029,0xfff6e5,2)
  }
  if(j%17===0){
   const [x,,z]=polar(a,2.62,0)
   D.pipe([x,2.907,z],polar(a,2.87,2.684),.049,0x161316,1,9)
   D.pipe(polar(a,2.87,2.683),polar(a,2.881,2.67),.038,0xffe6bc,2,10)
  }
 }
 for(let i=-2;i<=2;i++)D.box(i,2.806,0,.082,.103,2*Math.sqrt(10.84-i*i),0x131317)
 D.pillar(.32,.14,2.776,.073,.086,milk,1,12)
 D.orb(.32,2.767,.14,.068,0x171819,4,11)
 // 60 Dreamsの外装と同じ円板の赤い縁、図柄の異なる印刷面。壁に沿って内側を向く。
 for(let i=0;i<48;i++){
  const a=2.047+.062*i,d=a+.062
  D.quad(polar(a,3.84,.493),polar(d,3.84,.493),polar(d,4.64,.493),polar(a,4.64,.493),0xe1bd8e)
  D.quad(polar(a,3.84,.07),polar(d,3.84,.07),polar(d,3.84,.493),polar(a,3.84,.493),0xc9a070)
  D.quad(polar(a,3.91,.035),polar(d,3.91,.035),polar(d,3.91,.071),polar(a,3.91,.071),0x463831)
  if(i%2||i>=40)continue
  const t=2.178+.068*i,u=sin(t),v=cos(t)
  for(let j=0;j<3;j++){
   const y=.964+.428*j,id=(i*3.5+j*3+Math.floor(i*.27))%10
   D.pipe(polar(t,4.651,y),polar(t,4.636,y),.144,0xaa2727,1,20,.17)
   D.printCircle(polar(t,4.634,y),[-.168*u,0,.168*v],[0,.168,0],[524+110*id,1027,108,108],0xefdfce,20)
  }
  if(i%12===4){
   for(const [R,r,color] of [[4.607,.142,0xcdc8b9],[4.591,.127,0xf6f2e9],[4.576,.111,0x17171a],[4.566,.087,0x999892],[4.557,.068,0x191819]]){
    D.pipe(polar(t,R+.024,2.277),polar(t,R,2.277),r,color,1,21)
   }
  }
 }
 // 入口両袖の料理の絵、分別用の開口と足元。色付きの縁まで写真に合わせる。
 for(const [a,id] of [[.637,0],[1.476,1]]){
  const u=cos(a),v=sin(a)
  const q=(dx,h,d=0)=>[(4.519-d)*u-dx*v,h,(4.519-d)*v+dx*u]
  D.quad(q(-.503,.03),q(.503,.03),q(.503,2.761),q(-.503,2.761),milk)
  D.quad(q(-.476,1.083,.012),q(.476,1.083,.012),q(.476,2.49,.012),q(-.476,2.49,.012),0xffffff,6,[1629+208*id,1028,201,244])
  for(const c of [-.25,.25]){
   const t=(x,y,d=.629)=>q(x+c,y,d)
   D.quad(t(-.242,.05),t(.242,.05),t(.242,1.024),t(-.242,1.024),ivory)
   D.quad(t(-.242,1.024),t(.242,1.024),t(.242,1.024,.05),t(-.242,1.024,.05),milk)
   for(const f of [-.242,.242])D.quad(t(f,.05),t(f,1.024),t(f,1.024,.05),t(f,.05,.05),ivory)
   D.quad(t(-.163,.71,.633),t(.163,.71,.633),t(.163,.957,.633),t(-.163,.957,.633),0x3c3730)
   for(let j=0;j<8;j++){
    const x=-.114+j*.03
    D.quad(t(x,.606,.636),t(x+.018,.606,.636),t(x+.018,.631,.636),t(x,.631,.636),0x69606a)
   }
  }
 }
 for(const v of [.79,1.303])D.pipe(polar(v,4.543,.048),polar(v,4.543,2.46),.038,0xd0cabe,4,9)
 D.pipe(polar(.79,4.543,2.398),polar(1.303,4.543,2.398),.068,0xc3b8ab,1,8)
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
 D.box(2.73,1.098,1.686,.12,.24,.46,coal)
 D.box(3.67,2.14,-.05,.943,.175,2.21,steel,4)
 D.box(3.684,2.315,-.05,.647,.441,1.993,0xb8bbbd,4)
 for(let i=0;i<38;i++)D.box(3.185,2.151,-1.087+i*.055,.03,.079,.015,0x5d5f67,4)
 for(let i=0;i<6;i++){
  const z=-.63+i*.516
  if(i<5)D.pillar(2.99,z,1.098,.115,.09,milk)
  if(i<4)D.pillar(3.41,z,1.103,.194,.128,steel,4,10)
 }
 D.box(3.46,.04,-.23,.68,1.03,4.47,steel,4)
 D.box(3.29,1.068,0,.84,.035,4.39,steel)
 // 厨房の炊飯器と棚、グラス類。人とメニューの更新状態は含めない。
 D.box(3.68,.04,-1.67,.34,2.05,.98,0x7f858c,4)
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
 D.box(2.56,1.098,-.27,.26,.074,.41,coal)
 D.box(2.66,1.171,-.27,.103,.19,.38,coal)
 D.box(2.603,1.199,-.27,.024,.141,.34,0x7689a8)
 // 写真8-4、納入2。受け渡しが長く続く二段の白い天板と下の帯。
 D.box(2.354,.67,0,.064,.361,5.12,milk)
 D.box(2.231,.702,0,.28,.044,5.11,ivory)
 D.box(2.301,1.024,0,.096,.08,5.121,milk)
 for(const z of [-2.54,0,2.54])D.box(2.349,2.29,z,.014,.579,.008,steel)
 for(const z of [-2.22,1.33]){
  D.box(2.638,1.098,z,.187,.04,.249,coal)
  D.box(2.676,1.144,z,.043,.154,.175,0x33333a)
  D.box(2.652,1.175,z,.011,.08,.144,0x648a91)
 }
 for(let j=0;j<6;j++){
  const z=.01+.144*j
  D.pillar(2.529,z,1.098,.132,.044,j%2?0x782b24:0xefebd8)
  D.pillar(2.529,z,1.231,.02,.044,0xd60011)
 }
 D.box(4.011,.083,-.364,.629,1.061,1.543,0x999fa4,4)
 D.box(4.024,1.141,-.365,.676,.049,1.512,steel,4)
 for(const x of [3.81,4.184])for(const z of [-.914,.14])D.pillar(x,z,.04,.054,.034,steel,4)
 for(const x of [3.8,4.2])for(const z of [-.92,-.4,.18]){
  D.pillar(x,z,1.19,.324,.14,0xbac1ca,4,16)
  D.pillar(x,z,1.5,.03,.145,0xcccccc,4,16)
 }
 for(let i=0;i<3;i++){
  const x=2.95+i*.36,z=2.18-i*.261
  for(let j=0;j<8;j++)D.pillar(x,z,(i===0?1.098:1.103)+.022*j,.034,.098,ivory,1,16,.115)
 }
 for(let j=0;j<20;j++)for(let i=0;i<2;i++){
  const z=-2.5+j*.25,y=.188+.242*i
  D.wall([2.37,z],[2.37,z+.248],y,y+.24,0xffffff,6,[1441,950,65,65])
 }
 // Studio Karyn Lim の Cloud。四角い天板の下で、四面の白木が弧を描いて絞られる。
 for(const [x,z] of cafeTables){
  const theta=Math.atan2(z,x),u=cos(theta),v=sin(theta)
  const pt=(a,b,y)=>[x+a*u-b*v,y,z+a*v+b*u]
  for(let side=0;side<4;side++){
   const angle=side*PI/2,c=cos(angle),s=sin(angle)
   const foot=(t,h)=>pt(.176*c-t*s,.176*s+t*c,h)
   for(let i=0;i<10;i++){
    const θ=i*PI/10,w=(i+1)*PI/10
    const a=.176*cos(θ),b=.176*cos(w),H=.309-.268*sin(θ),Y=.309-.268*sin(w)
    D.quad(foot(a,H),foot(b,Y),foot(b,.559),foot(a,.559),0xead8b7)
   }
  }
  D.quad(pt(-.176,-.176,.56),pt(.176,-.176,.56),pt(.176,.176,.56),pt(-.176,.176,.56),0xf4e5d3)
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
 singaporeFence(base)
}

// 正面で実際に見える白い縦材。各棒は別々の四つの四角面に分かれている。
// 近景の原版から位置・高さの一致する４面だけをまとめ、版が異なれば変更しない。
export function singaporeFence(base){
 const g=base?.geometry,p=g?.getAttribute('position'),index=g?.getIndex(),n=p?.count
 if(n!==105276||index?.count!==77264*3||base.userData.singaporeFence)return false
 const parent=Int32Array.from({length:n},(_,i)=>i),used=new Uint8Array(n),I=index.array
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 for(let j=0;j<I.length;j+=3){const a=I[j],b=I[j+1],c=I[j+2],x=find(a),y=find(b),z=find(c);parent[y]=x;parent[z]=x;used[a]=used[b]=used[c]=1}
 const parts=new Map()
 for(let i=0;i<n;i++)if(used[i]){const root=find(i);if(!parts.has(root))parts.set(root,[]);parts.get(root).push(i)}
 const items=[]
 for(const ids of parts.values()){
  if(ids.length!==4)continue
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(const i of ids){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)}
  const x=(x0+x1)*.5,z=(z0+z1)*.5,dx=x1-x0,dy=y1-y0,dz=z1-z0
  if(x> -303&&x< -292&&z> -10&&z<.5&&y0> -.05&&y1<4.5&&dy>.4&&dy<3.8&&Math.max(dx,dz)<.075&&Math.min(dx,dz)<.015)items.push({ids,x0,y0,z0,x1,y1,z1})
 }
 if(items.length!==814)return false
 const roots=Int32Array.from({length:items.length},(_,i)=>i)
 const root=i=>{while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i]}return i}
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
  const a=items[i],b=items[j]
  if(Math.abs(a.y0-b.y0)>.035||Math.abs(a.y1-b.y1)>.035||a.x0>b.x1+.006||b.x0>a.x1+.006||a.z0>b.z1+.006||b.z0>a.z1+.006)continue
  roots[root(j)]=root(i)
 }
 const groups=new Map()
 for(let i=0;i<items.length;i++){const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(items[i])}
 if(groups.size!==208)return false
 const selected=new Uint8Array(n),centres=new Float32Array(n*4);let bars=0
 for(const group of groups.values()){
  if(group.length!==4)continue
  const x0=Math.min(...group.map(a=>a.x0)),x1=Math.max(...group.map(a=>a.x1)),z0=Math.min(...group.map(a=>a.z0)),z1=Math.max(...group.map(a=>a.z1))
  if(x1-x0>.075||z1-z0>.075)return false
  bars++
  for(const a of group)for(const i of a.ids){selected[i]=1;centres.set([(x0+x1)*.5,(z0+z1)*.5,(x1-x0)*.5,(z1-z0)*.5],i*4)}
 }
 if(bars!==199)return false
 const faces=[]
 for(let j=0;j<I.length;j+=3){const sum=selected[I[j]]+selected[I[j+1]]+selected[I[j+2]];if(sum!==0&&sum!==3)return false;if(sum===3)faces.push(j)}
 if(faces.length!==1592)return false
 const original=base.material,anchor='  gl_Position=projectionMatrix*viewMatrix*world;',finish='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!original?.vertexShader?.includes(anchor)||!original.fragmentShader?.includes(finish))return false
 const vertex='attribute vec4 slatCentre;\nuniform vec2 slatViewport;\nvarying float slatAcross,slatHalf,slatRisk;\n'+original.vertexShader.replace(anchor,`${anchor}
  vec3 mid=vec3(slatCentre.x,position.y,slatCentre.y);
  vec4 C=projectionMatrix*viewMatrix*modelMatrix*vec4(mid,1.);
  vec4 X=projectionMatrix*viewMatrix*modelMatrix*vec4(mid+vec3(slatCentre.z,0.,0.),1.);
  vec4 Z=projectionMatrix*viewMatrix*modelMatrix*vec4(mid+vec3(0.,0.,slatCentre.w),1.);
  vec4 Y=projectionMatrix*viewMatrix*modelMatrix*vec4(mid+vec3(0.,1.,0.),1.);
  slatAcross=0.;slatHalf=2.;slatRisk=0.;
  if(slatViewport.x>=1.&&slatViewport.y>=1.&&min(min(C.w,X.w),min(Z.w,Y.w))>.15&&gl_Position.w>.15){
   vec2 up=(Y.xy/Y.w-C.xy/C.w)*slatViewport;
   vec2 across=normalize(vec2(-up.y,up.x)+vec2(.000001,0.));
   float halfWidth=.5*(abs(dot((X.xy/X.w-C.xy/C.w)*slatViewport,across))+abs(dot((Z.xy/Z.w-C.xy/C.w)*slatViewport,across)));
   slatRisk=(1.-smoothstep(3.5,5.5,halfWidth))*mix(1.1,1.95,smoothstep(.28,1.05,halfWidth));
   float scale=1.+.5*slatRisk/max(.0001,halfWidth);
   vec2 offset=.5*(gl_Position.xy/gl_Position.w-C.xy/C.w)*slatViewport;
   float along=dot(offset,across);
   slatAcross=along*scale;slatHalf=halfWidth;
   offset+=across*along*(scale-1.);
   gl_Position.xy=(C.xy/C.w+2.*offset/slatViewport)*gl_Position.w;
  }`)
 const fragment='varying float slatAcross,slatHalf,slatRisk;\n'+original.fragmentShader.replace(finish,finish+'\n  gl_FragColor.a*=pow(clamp(min(2.*slatHalf,slatHalf+.5*slatRisk-abs(slatAcross))/max(.0001,slatRisk),0.,1.),mix(1.,1.15,smoothstep(.16,.8,slatHalf)));\n  if(gl_FragColor.a<.01)discard;')
 const map=new Int32Array(n).fill(-1),ordered=[]
 for(let i=0;i<n;i++)if(selected[i]){map[i]=ordered.length;ordered.push(i)}
 const geo=new T.BufferGeometry()
 for(const [name,a] of Object.entries(g.attributes)){
  if(a.isInterleavedBufferAttribute||!a.array)return false
  const values=new a.array.constructor(ordered.length*a.itemSize)
  for(let j=0;j<ordered.length;j++)for(let k=0;k<a.itemSize;k++)values[j*a.itemSize+k]=a.array[ordered[j]*a.itemSize+k]
  geo.setAttribute(name,new T.BufferAttribute(values,a.itemSize,a.normalized))
 }
 const shapes=new Float32Array(ordered.length*4)
 for(let i=0;i<ordered.length;i++)shapes.set(centres.subarray(ordered[i]*4,ordered[i]*4+4),i*4)
 geo.setAttribute('slatCentre',new T.BufferAttribute(shapes,4))
 geo.setIndex(faces.flatMap(j=>[map[I[j]],map[I[j+1]],map[I[j+2]]]));geo.computeBoundingSphere()
 const mat=new T.ShaderMaterial({uniforms:{...original.uniforms,slatViewport:{value:new T.Vector2(1,1)}},defines:{...original.defines},vertexShader:vertex,fragmentShader:fragment,side:T.FrontSide,vertexColors:original.vertexColors,transparent:true,depthWrite:true})
 mat.onBeforeCompile=original.onBeforeCompile;mat.customProgramCacheKey=original.customProgramCacheKey
 const mesh=new T.Mesh(geo,mat),viewport=new T.Vector4();mesh.name='S11 正面白柵の画素幅';mesh.userData.group=76
 mesh.onBeforeRender=renderer=>{
  if(renderer.getCurrentViewport){renderer.getCurrentViewport(viewport);mat.uniforms.slatViewport.value.set(viewport.z,viewport.w)}
  else{const target=renderer.getRenderTarget();if(target)mat.uniforms.slatViewport.value.set(target.width,target.height);else renderer.getDrawingBufferSize(mat.uniforms.slatViewport.value)}
 }
 attachDetail(base,mesh)
 for(const j of faces)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;base.userData.singaporeFence=mesh
 return true
}

// 既存の円盤の立体外縁とFRPは残す。接近時にアルミの折返しを赤から白に変化させる。
// 協会VR冒頭とHUNE夜景。光量の時間変化はfacade-lamps.jsが担う。
function shellFinish(base,meshes){
 const mat=base.material,anchor='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!mat.fragmentShader?.includes(anchor))return
 mat.fragmentShader=mat.fragmentShader.replace(anchor,`
 #ifdef LUMINOUS_SHELL
 // 会期の昼の接写では、球は朱みの赤、下半分と日陰は茶みの赤で、白い格子と階段は無彩色の明るい白に見える。
 float dayS=1.-smoothstep(.1,.7,max(night,after));
 if(emitter>.5){
   float redS=dayS*(1.-smoothstep(.34,.6,base.g/max(.02,base.r)));
   float topS=smoothstep(-.55,.9,(P.y-7.705)/8.6);
   float litS=.35+.41*result.r;
   result=mix(result,litS*vec3(1.,mix(.165,.28,topS),mix(.09,.38,topS)),redS);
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
   result+=fade*(S11*vec3(.08,.03,.018)*(1.-energy)+arc*amount*mix(vec3(.088,.025,.012),vec3(.48,.54,.62)*cap,energy));
   result+=vec3(.119,.017,.009)*energy*(1.-smoothstep(2.6,6.95,P.y));
   // 写真6-3。階段から見た球の足元に幅広い斜光、頭頂付近は円板ごとに反射が白く切れる。
   float crestS=smoothstep(.16,.74,nS.y);
   float gleamS=.45+.55*amount;
   float overS=.36+.64*mix(1.,gleamS,fade);
   float footS=dot(nS,normalize(vec3(-.871,-.47,.17)));
   float floodS=pow(max(0.,footS),47.);
   float beamS=pow(max(0.,dot(nS,normalize(vec3(-.789,-.451,.422)))),239.);
   float metalS=fade*(.95*arc+.22*(1.-smoothstep(.04,.32,d)));
   vec3 toneS=mix(vec3(.87,.79,.81),vec3(.61,.96,1.73),crestS);
   result*=mix(vec3(1.),toneS*(.88+.19*amount),energy);
   result+=energy*(overS*(vec3(.998,.903,.82)*floodS+vec3(.55,.45,.405)*beamS)+
     vec3(.375,.493,.72)*crestS*metalS*overS);
   // 大きい鏡面反射の中に、わずかに角度の違う円板の反射を残す。
   float highlightS=pow(max(0.,dot(reflect(-view,nS),sun)),17.);
   result+=dayS*redS*fade*highlightS*vec3(.38,.23,.19)*gleamS;
 }else{
   if(emitter<.1&&P.x< -283.&&P.y<4.4&&P.z< -1.&&base.r>.25&&base.g>base.r*.7){
     float fill=1.-smoothstep(15.,33.,dist);
     result+=base*fill*mix(vec3(.132)*(1.-dayS),vec3(.083,.122,.191),max(night,after));
   }
   float hueS=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
   if(P.y<4.9&&P.x< -293.&&emitter<.1){
    float nearS=1.-smoothstep(20.,50.,dist);
    float rimS=smoothstep(.27,.55,base.g)*(1.-smoothstep(.057,.19,hueS));
    float foldS=1.-smoothstep(3.25,4.9,P.y);
    float stairS=exp(-.45*abs(P.z+.63)-.91*abs(P.y-1.12));
    float spillS=.63+.37*smoothstep(.0,1.4,P.y);
    result+=nearS*rimS*foldS*max(night,after)*vec3(.156,.211,.27)*(spillS+.6*stairS);
   }
   float whiteS=dayS*smoothstep(.5,.66,base.g)*(1.-smoothstep(.06,.12,hueS));
   float lightS=dot(result,vec3(.3333))/max(.02,dot(base,vec3(.3333)));
   float shadeS=1.-smoothstep(.42,.86,lightS);
   result=mix(result,base*(lightS+.23*shadeS)*mix(vec3(1.),vec3(1.05,.99,.95),shadeS),whiteS*.9);
 }
 #endif
 `+anchor)
 mat.needsUpdate=true
 const lip=meshes.find(m=>m.name==='第14便 091 円盤の重なり')?.material
 if(lip)lip.fragmentShader=lip.fragmentShader
  .replace('vec3(.188,.032,.038)','vec3(.114,.017,.018)')
  .replace('vec3(1.7,1.03,.55)','vec3(1.57,1.49,1.51)')
  .replace('vec3(1.48,.81,.352)','vec3(1.27,1.16,1.18)')
}
