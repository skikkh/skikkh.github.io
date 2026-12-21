// 6/4、7月、8/28の実写。右手のカフェ、段床、SIDRA入口と客席。
import {cafeEdge27,rise27,treads27} from './kuwait-level.js'
import {location27,parts27,turn} from './kuwait-parts.js'
import {glass27} from './kuwait-service.js'
const stone=[.81,.725,.629],wood=[.6,.401,.251],steel=[.68,.69,.722,1],dark=[.118,.125,.152],ivory=[.916,.912,.898],gold=[.787,.585,.305,1],luminous=[1,.88,.68,2]
const finishShell=`
 float gleam27=pow(sat(dot(reflect(-V,N),sun)),29.);
 float sun27=.745+.157*diffuse+.101*N.y;
 vec3 spot27=mix(vec3(.38,.288,.22),vec3(.884,.728,.502),smoothstep(.02,2.,y));
 rgb=col*sun27*mix(vec3(1.),spot27,late);
 if(y>.018&&y<.034&&z>32.19&&z<56.01&&N.y>.8){
  float edge27=12.535-.952*exp(-.085*(z-45.45)*(z-45.45));
  float glow27=exp(-8.*abs(edge27-x))*smoothstep(40.5,42.75,z);
  float apron27=smoothstep(53.4,56.,z);
  vec3 tone27=mix(vec3(.294,.27,.299),vec3(.277,.233,.236),apron27);
  rgb=mix(vec3(.814,.743,.655),tone27+vec3(.46,.287,.13)*glow27,late);
  rgb+=vec3(.044*grain27(floor(vec2(x,z)*167.)));
 }
 if(k>.5)rgb+=vec3(.24*glint+.32*gleam27);
 if(k>1.5&&k<2.5)rgb=col*(1.18+.58*late);
 if(k>2.5&&k<3.5){
  // 実物の円卓は金色の幾何模様と2枚の赤茶の敷物。卓ごとの原点で模様を割り付ける。
  vec2 table27=vec2(k-3.,U.y);
  vec2 p27=table27*23.;
  vec2 mesh27=abs(fract(vec2(.5*p27.x+.866*p27.y,.5*p27.x-.866*p27.y)+.5)-.5);
  float line27=min(min(mesh27.x,mesh27.y),abs(fract(p27.x+.5)-.5));
  // 8月末の窓側の卓。模様は金色の反射で明暗が反転し、遠くでは細線がなじむ。
  float etched27=(1.-smoothstep(.032,.088,line27))*(1.-smoothstep(1.6,5.,length(cameraPosition-P)));
  float panel27=dot(V,vec3(.727,.05,-.683));
  float gloss27=pow(sat(1.-abs(panel27-.187)),6.);
  float band27=pow(sat(1.-abs(panel27+.124)),10.);
  vec3 metal27=vec3(.653,.568,.391)+vec3(.886,.743,.489)*(.115*gloss27+etched27*(.516*gloss27-.364*band27+.046));
  float patch27=length(vec2((abs(table27.x)-.233)*1.29,table27.y));
  rgb=mix(vec3(.667,.364,.196),metal27+vec3(.106*glint+.176*gleam27),smoothstep(.216,.219,patch27))*(1.-.22*late);
 }
 if(k>3.5&&k<4.5){
  // 光沢を抑えた張地の継ぎ目と真鍮の間接光。
  float seam27=smoothstep(.002,.009,abs(fract(z/1.981+.625)-.5));
  rgb=col*(.636+.163*N.y+.125*diffuse+.073*glint+.073*seam27)*mix(vec3(1.),vec3(.964,.8,.666),late);
 }
 if(k>4.5&&k<5.5){
  // 真鍮は窓方向の反射に追従。水平な天板と台座でも方位角を求めずに済む。
  float ray27=dot(reflect(-V,N),vec3(.126,.32,.939));
  float shimmer27=pow(abs(ray27),8.);
  rgb=(col*(.62+.176*glint+.18*diffuse)+vec3(.65,.571,.49)*shimmer27)*mix(vec3(1.),vec3(.875,.778,.655),late);
 }
 if(k>5.5&&k<6.5){
  // すりガラスの点状の濃淡と縦桟の間の光。
  vec2 frit27=fract(vec2(z,y)*61.)-.5;
  float dots27=smoothstep(.26,.34,length(frit27));
  float opening27=smoothstep(0.,.34,abs(fract(z/1.458)-.5));
  rgb=mix(vec3(.76,.819,.877),vec3(.391,.4,.478),late)+vec3(.114*opening27+.051*dots27+.072*glint);
 }
 if(k>6.5){
  rgb=col*(.43+.441*glint+.141*diffuse)+vec3(.485*gleam27+.12*N.y);
 }
 if(z>10.&&y>8.&&k<.5)rgb*=.68;
 if(z<0.&&y>6.72&&y<9.41){
  float pool27=max(0.,1.-.185*abs(mod(z+3.22,1.981)-.99));
  rgb*=vec3(1.,.963,.873)*(.436+.564*pool27);
  if(k<.5&&x>12.99&&abs(N.x)>.8)rgb+=vec3(.238,.234,.234)*(1.-late);
  if(k<.5&&y<6.76){
   float desk27=min(min(abs(x-11.78),abs(x-8.32)),abs(x-6.2));
   float dist27=length(vec2(desk27,mod(z+3.22,1.981)-.99));
   rgb*=.965-.235*exp(-2.*abs(x-9.27))-.251*exp(-2.35*dist27);
  }
  if(y>9.28&&k<.5)rgb+=vec3(.146,.116,.079)*pow(pool27,5.);
 }
`
// d=0の一続きの不透明面から窓と戸の長方形だけを切り出す。高さと奥行きは3-52-0のまま。
function opening(base,face){
 const {index,attributes:{position:p,venue}}=base.geometry
 function trim(poly,k,edge,side){
  const keep=[]
  for(let j=0;j<poly.length;j++){
   const a=poly[j],b=poly[(j+1)%poly.length],f=(a[k]-edge)*side,g=(b[k]-edge)*side
   if(f>=0)keep.push(a)
   if(f*g<0)keep.push(a.map((v,i)=>v+(b[i]-v)*f/(f-g)))
  }
  return keep
 }
 for(let j=1923;j<=1945;j++){
  const ids=[0,1,2].map(k=>index.getX(3*j+k))
  if(venue.getX(ids[0])!==65)continue
  let poly=ids.map(i=>{
   const [x,z]=location27(p.getX(i),p.getZ(i))
   return [x,p.getY(i),z]
  })
  if(poly.some(a=>Math.abs(a[2])>.003)||poly.every(a=>a[0]<5.24))continue
  for(const [k,edge,side]of [[0,5.24,-1],[0,12.86,1],[1,9.19,1],[1,6.728,-1]]){
   const remain=trim(poly,k,edge,side)
   if(remain.length>2)face(ivory,...remain)
   poly=trim(poly,k,edge,-side)
  }
  index.array[j*3+1]=index.array[j*3+2]=ids[0]
 }
 index.needsUpdate=true
}
// 受付の波形の上端と同じ曲率でロゴを付ける。高さは来訪写真からの近似。
export function desk27(t,f,margin=0){
 const x=Math.sin(t),z=Math.cos(t)
 return [9.194+x*(.801+margin),6.73+f*(1.037-.122*x+.026*Math.cos(2*t)),.885+z*(.546+margin+.054*Math.cos(3*t+.4))]
}
export const booth27=z=>9.193+.163*Math.sin(1.12*z)
export function dining27(meshes,light,base){
 const {face,box,beam,ball,grid,finish}=parts27(meshes,light,base)
 opening(base,face)
 // 入り口と窓を囲む枠。ガラスの戸一枚は外開き。
 for(const h of [6.748,9.19])box(steel,9.05,h,0,7.67,.057,.11)
 for(const u of [5.24,6.51,7.78,9.05,10.08,11.61,12.86])box(steel,u,7.96,0,.052,2.47,.11)
 for(const y of [6.81,9.08])beam(steel,[11.61,y,0],[11.62,y,1.43],.035,5)
 for(const z of [.03,1.43])box(steel,11.62,7.95,z,.069,2.31,.063)
 for(const h of [7.589,8.146]){
  box(steel,11.576,h,1.312,.097,.021,.023)
  box(steel,9.966,h,.056,.021,.021,.092)
 }
 box(dark,11.534,7.869,1.312,.026,.682,.028)
 box(dark,9.966,7.869,.107,.028,.682,.026)
 for(const x of [10.013,11.67]){
  for(const h of [6.817,9.102])box(steel,x,h,.021,.108,.092,.072)
 }
 // ラウンジ側へ抜けない。SIDRA側の不透明な奥壁と天井、磨りガラスの側面。
 box(stone,9.12,6.691,-7.32,8.01,.076,14.65)
 box(ivory,5.17,8.047,-7.31,.132,2.66,14.63)
 box(ivory,9.24,8.047,-14.58,8.23,2.67,.077)
 box(ivory,9.11,9.369,-7.31,8.08,.109,14.67)
 box([.776,.815,.824,6],13.111,8.02,-7.34,.091,2.632,14.72)
 for(let j=0;j<=10;j++)box(steel,13.03,8.02,-1.458*j,.09,2.64,.04)
 for(const d of [-3.51,-9.58])beam(steel,[12.83,6.73,d],[12.83,9.35,d],.146,14)
 // 既存立上りの手前の下段。鼻先は一段ごとに銀の見切りを付ける。
 for(let i=0;i<6;i++){
  const [z,x,w]=treads27[i],h=rise27(i)
  box(stone,(x+w)/2,h*.5,z-.15,w-x,h,.3)
 }
 // 3-52-0の上段。6月の横からの写真にある丸く回り込む段鼻を、蹴込み上端183辺に通す。
 const {index,attributes:{position:p,venue}}=base.geometry
 const nosing=(a,b)=>{
  const l=Math.hypot(a[0]-b[0],a[2]-b[2])
  if(l<.001)return
  const x=(b[2]-a[2])*.028/l,z=(a[0]-b[0])*.028/l
  const point=([u,y,d],h,s)=>[u+s*x,y+h,d+s*z]
  face(steel,point(a,.005,-.144),point(b,.005,-.144),point(b,.005,1),point(a,.005,1))
  face(steel,point(a,.005,-.144),point(a,-.013,-.144),point(b,-.013,-.144),point(b,.005,-.144))
 }
 for(let j=888;j<=2271;j++){
  const ids=[index.getX(j*3),index.getX(j*3+1),index.getX(j*3+2)]
  if(venue.getX(ids[0])!==65)continue
  const h=ids.map(i=>p.getY(i)),y=Math.max(...h)
  if(y<1||y>6.75||y-Math.min(...h)<.059)continue
  const top=ids.filter((_,k)=>y-h[k]<.002)
  if(top.length!==2)continue
  const pair=top.map(i=>{
   const [x,d]=location27(p.getX(i),p.getZ(i))
   return [x,y,d]
  })
  if(pair.every(([x,y,d])=>x>4.5&&x<13.34&&d>9.35&&d<33))nosing(...pair.sort((a,b)=>a[0]-b[0]))
 }
 for(let i=0;i<6;i++){
  const [d,x,w]=treads27[i],h=rise27(i)
  nosing([x,h,d],[w,h,d])
 }
 let prev
 for(const i of [0,2,5,7,9,10,14,15,20,21,26,27,29,30,34,35,37,38,40,41,44]){
  const [d,x]=treads27[i],y=rise27(i)
  const tip=[x+.192,y+.911,d-.11]
  if(prev)beam(steel,prev,tip,.029,7)
  beam(steel,[tip[0],y-.021,tip[2]],tip,.025)
  box(steel,tip[0],y+.006,tip[2],.107,.022,.122)
  prev=tip
 }
 // 段床の腰掛け。段端を横断した測線から、x=12.12、12.68での奥行きを採る。
 const benches=[[2.278,30.72,31.01],[2.728,28.34,28.64],[3.178,26.796,27.28],[3.628,23.799,24.632],[4.078,22.072,22.521],[4.528,19.103,19.401],[4.828,16.694,16.777],[5.278,15.701,15.865],[5.728,14.781,14.927],[6.178,13.774,13.894]]
 for(const [y,d,f]of benches){
  const at=(x,z,h)=>[x,y+h,d+(f-d)*(x-12.12)/.56+z]
  for(let j=0;j<4;j++){
   const a=-.042-.084*j,b=a-.078
   face(wood,at(11.91,a,.05),at(12.92,a,.05),at(12.92,b,.05),at(11.91,b,.05))
   face(wood,at(11.91,a,.05),at(11.91,a,0),at(12.92,a,0),at(12.92,a,.05))
  }
 }
 // 別6・7月の階段写真。3-52-0の柱頭の角金物と2本の下向きの筒。
 for(const [d,h]of [[12.478,9.458],[18.087,9.342],[23.683,8.976],[29.299,8.61],[34.889,8.836]]){
  box(steel,12.515,h-.111,d,.396,.218,.404)
  // 見下ろし写真で確認できる柱頭のボルトは3列2段。
  for(const z of [-1,1])for(const x of [-.109,0,.109])for(const dy of [-.079,-.154]){
   const u=12.515+x
   beam(steel,[u,h+dy,d+z*.194],[u,h+dy,d+z*.219],.018,6)
   face([.353,.359,.37],...Array.from({length:6},(_,i)=>[u+.016*Math.cos(i*turn/6),h+dy+.016*Math.sin(i*turn/6),d+z*.219]))
  }
  for(const sign of [-1,1]){
   const u=12.238,z=d+.164*sign
   beam(dark,[12.49,h-.157,d],[u,h-.264,z],.037)
   beam(steel,[u,h-.23,z],[u-.161,h-.347,z+.126*sign],.114,10)
   // 柱頭の対の投光器。金属縁と凹んだ白いレンズ、二方向のうち通路側が明るい。
   const at=(t,r,a)=>[u-.161*t+r*(.616*Math.cos(a)-.329*Math.sin(a)),h-.23-.117*t+.868*r*Math.sin(a),z+sign*(.126*t+r*(.788*Math.cos(a)+.257*Math.sin(a)))]
   grid(dark,12,1,(t,f)=>at(1+.134*f,.113-.008*f,turn*t))
   grid(steel,12,1,(t,f)=>at(1.134,.106-f*.022,turn*t))
   face(sign>0?[.776,.711,.622]:dark,...Array.from({length:12},(_,j)=>at(1.117,.089,turn*j/12)))
   for(const [n,r]of [[1,0],[6,.032],[12,.063]]){
    for(let i=0;i<n;i++){
     const a=turn*(i+.286)/n
     const xyz=at(1.123,r,a)
     face(sign>0?luminous:[.381,.352,.328,1],...Array.from({length:6},(_,j)=>{
      const vec=at(0,.009,turn*j/6),org=at(0,0,0)
      return xyz.map((x,k)=>x+vec[k]-org[k])
     }))
    }
   }
  }
 }
 // 既存の白い段床と下の6段を囲む平場。下り視点で両端に地盤が覗かないようにつなぐ。
 face(stone,[5.045,.026,30.32],[13.135,.026,30.32],[13.135,.026,32.195],[5.045,.026,32.195])
 // カフェ前の砂色の通路と一本の埋込線。植栽帯の内側に限る。
 for(let i=1;i<cafeEdge27.length;i++){
  const [d,x,u]=cafeEdge27[i-1],[e,w,v]=cafeEdge27[i]
  const inside=(x,d)=>d<=36?5.045:x-.76
  face(stone,[inside(x,d),.026,d],[13.135,.026,d],[13.135,.026,e],[inside(w,e),.026,e])
  const mark=(u,x)=>x+Math.min(1.35,(u-x)*.48)
  beam([.418,.318,.226],[mark(u,x),.027,d],[mark(v,w),.027,e],.016,4)
 }
 finish('SIDRA階段・手摺・カフェと開口',126,finishShell)
 // みよか・8月の席と9月掲載の卓上。木の脚、丸い肘掛けと布の座面を別々に作る。
 const ash=[.706,.526,.335],seat=[.602,.594,.59,4],back=[.573,.593,.636,4],brass=[.781,.582,.307,5],rim=[.82,.834,.876,7]
 const round=(mat,x,z,y,r,n=14)=>face(mat,...Array.from({length:n},(_,j)=>[x+r*Math.cos(turn*j/n),y,z+r*Math.sin(turn*j/n)]))
 function chair(x,z,a,terrace){
  const c=Math.cos(a),s=Math.sin(a)
  const pt=(u,h,d)=>[x+c*u-s*d,6.73+h,z+s*u+c*d]
  const hoop=(t,h,r)=>{
   const a=(t-.5)*4.18
   return pt(Math.cos(a)*r,h,Math.sin(a)*(r+.007))
  }
  for(const sign of [-1,1]){
   for(const side of [-1,1])beam(ash,pt(.177*side,0,sign*.182),pt(.148*side,.451,sign*.158),.015,5,.021)
   beam(ash,pt(.148,.422,sign*.158),pt(.149,.723,sign*.197),.019,5,.015)
  }
  for(const [mat,h,r,w]of [[ash,.39,.211,.034],[seat,.421,.201,.048]]){
   grid(mat,12,1,(t,f)=>hoop((t-.5)*turn/4.18+.5,h+f*w,r+.007*f))
   face(mat,...Array.from({length:12},(_,j)=>pt((r+.007)*Math.cos(j*turn/12),h+w,(r+.014)*Math.sin(j*turn/12))))
  }
  if(terrace){
   for(const s of [-1,1])beam(ash,pt(.154,.655,s*.21),pt(.154,.8,s*.21),.018,5)
   grid(ash,6,1,(t,h)=>hoop(.5+(t-.5)*.446,.663+h*.156,.245))
  }else{
   const edge=t=>.734-.117*Math.pow(2*t-1,2)
   for(const sign of [-1,1])grid(ash,12,1,(t,h)=>hoop(t,edge(t)+.034*h,.232+.017*sign))
   for(const h of [0,1])grid(ash,12,1,(t,f)=>hoop(t,edge(t)+.034*h,.215+.034*f))
   for(const t of [0,1]){
    face(ash,...[[0,0],[0,1],[1,1],[1,0]].map(([h,f])=>hoop(t,edge(t)+.034*h,.215+.034*f)))
    beam(ash,pt(-.148,.404,t?.158:-.158),hoop(t,.619,.232),.016,5)
   }
  }
 }
 function table(x,z){
  beam(brass,[x,6.732,z],[x,6.745,z],.229,14)
  round(brass,x,z,6.745,.229)
  beam(wood,[x,6.744,z],[x,7.462,z],.141,12,.088)
  beam(ash,[x,7.46,z],[x,7.501,z],.428,24)
  round(ash,x,z,7.501,.428,24)
  grid(gold,24,1,(t,r)=>{
   const dx=.414*r*Math.cos(t*turn),dz=.414*r*Math.sin(t*turn)
   return [x+dx,7.503,z+dz,dz,3+dx]
  })
  for(const sign of [-1,1]){
   const u=x+sign*.209,d=z+sign*.192
   box(ivory,u,7.508,d,.195,.006,.081)
   for(const s of [-1,1]){
    const h=d+s*.018
    box(steel,u+.012*sign,7.514,h,.127,.005,.007)
    if(s<0)box(steel,u-.067*sign,7.514,h,.056,.006,.012)
    else{
     box(steel,u-.049*sign,7.514,h,.021,.006,.016)
     for(const k of [-.006,0,.006])box(steel,u-.073*sign,7.514,h+k,.032,.005,.003)
    }
   }
  }
  if(z<0){
   // 窓側のテーブルで見えるボトル。カトラリーとメニューから離す。
   const at=h=>[x+.029,h,z-.287]
   beam(rim,at(7.504),at(7.644),.032,8)
   beam(rim,at(7.644),at(7.692),.032,8,.017)
   beam(wood,at(7.692),at(7.717),.019,8)
   round(ash,x+.029,z-.287,7.717,.019,8)
  }
 }
 // 植込みを挟む曲線のベンチ。通路側の最も張り出す座面も歩行域の内側に出さない。
 const center=booth27
 const bed=d=>.19+.037*Math.sin(1.5*d)
 const crest=d=>7.737+.182*Math.sin(d*1.54+.76)
 // GKの客席写真。内側の白壁にも波形の背と連続した座面がある。
 for(let i=0;i<10;i++){
  const d=-1.205-i*1.054
  const point=(t,h,x)=>[x,typeof h==='number'?h:h(d-t),d-1.05*t]
  const high=z=>7.789+.17*Math.cos(z*1.476)
  const profile=[[5.27,6.755],[5.27,high],[5.355,z=>high(z)+.026],[5.402,high],[5.419,7.235],[5.813,7.235],[5.844,7.202],[5.829,7.051],[5.792,7.025],[5.791,6.738],[5.27,6.738]]
  for(let j=1;j<profile.length;j++)grid(j<5?back:j<9?seat:wood,4,1,(t,h)=>{
   const [x,y]=profile[j-1+h]
   return point(t,y,x)
  })
  for(const t of [0,1]){
   face(back,...profile.slice(0,5).map(([x,y])=>point(t,y,x)))
   face(seat,...profile.slice(4).map(([x,y])=>point(t,y,x)),point(t,6.738,5.419))
  }
 }
 for(let i=0;i<6;i++){
  const d=-2.23-i*1.981
  table(11.78,d)
  chair(12.443,d,0)
  if(i>=5)continue
  const x=center(d)-1.008
  table(x,d)
  chair(x-.668,d,Math.PI)
  if(i%2===0){
   table(6.229,d-.941)
   chair(6.871,d-.941,0)
  }
 }
 for(let i=0;i<10;i++){
  const at=(t,offset,y)=>[center(t)+offset,y,t]
  const depth=t=>-1.257-i*.99-.986*t
  const strip=(mat,fn)=>grid(mat,5,1,(t,h)=>fn(depth(t),h))
  strip([.312,.226,.145],(d,h)=>at(d,bed(d)*(2*h-1),7.39))
  for(const sign of [-1,1]){
   const fp=(d,b,h)=>at(d,sign*(bed(d)+b),h)
   const shell=(mat,a,b)=>strip(mat,(d,h)=>fp(d,...(h?b:a)(d)))
   const profile=[()=>[0,7.39],d=>[0,crest(d)-.04],d=>[.027,crest(d)],d=>[.077,crest(d)-.014],d=>[.101,crest(d)-.057],()=>[.101,7.24],()=>[.445,7.24],()=>[.475,7.22],()=>[.487,7.171],()=>[.472,7.036],()=>[.43,7.014],()=>[.426,6.73],()=>[0,6.73]]
   for(let j=1;j<profile.length;j++)shell(j<6?back:j<11?seat:wood,profile[j-1],profile[j])
   for(const d of [depth(0),depth(1)]){
    face(back,...profile.slice(0,6).map(f=>fp(d,...f(d))))
    face(seat,...profile.slice(5).map(f=>fp(d,...f(d))))
   }
  }
  for(let j=1;j<13;j++){
   const d=depth(j/14),x=center(d)+.122*Math.sin(89*d)
   for(let l=0;l<3;l++){
    const a=turn*l/3+d*17,h=.137+.081*Math.cos(d*19)
    face([.215+.109*Math.cos(d*13),.346,.126],[x-.017,7.386,d],[x+.017,7.386,d],[x+.095*Math.cos(a),7.392+h,d+.112*Math.sin(a)])
   }
  }
 }
 for(const d of [-3.13,-7.278,-10.39]){
  const u=center(d)
  beam(brass,[u,7.382,d],[u,8.526,d],.012,6)
  for(const s of [-1,1]){
   let prev
   for(let j=0;j<=16;j++){
    const t=Math.PI*j/16,p=[u+s*(1-Math.cos(t))*(s>0?1.257:.66),8.526+.601*Math.sin(t),d]
    if(prev)beam(brass,prev,p,.011,5)
    prev=p
   }
   // 照明の傾いた半球、内側の白い反射板と口金。
   const point=(r,h,a)=>[prev[0]+s*(.915*r*Math.cos(a)-.403*h),prev[1]+.403*r*Math.cos(a)+.915*h,d+r*Math.sin(a)]
   beam(brass,prev,point(0,-.075,0),.021)
   grid(brass,20,5,(t,f)=>point(.172*Math.sin(f*Math.PI*.5),-.217+.165*Math.cos(f*Math.PI*.5),t*turn))
   grid(luminous,20,1,(t,f)=>point(f*.17,-.129-.086*f,t*turn))
   ball(luminous,...point(0,-.199,0),.055,.052,.055,8,4)
  }
 }
 for(const d of [-2.429,-8.642]){
  const u=center(d)
  beam([.329,.267,.169],[u,7.378,d],[u-.134,8.965,d+.021],.026,6,.012)
  for(let j=0;j<17;j++){
   const h=7.978+j*.055,w=.373+.127*Math.sin(j*5.11),a=j*2.396
   const at=(l,f,b)=>[u-.064-(h-8)*.084+l*w*Math.cos(a)+f*Math.sin(a),h+(.225+.107*Math.cos(j))*l+b,d+l*w*Math.sin(a)-f*Math.cos(a)]
   beam(wood,at(0,0,0),at(1,0,0),.009,3,.003)
   // GKの細かい樹冠。互いに重なる板状の列を避け、枝ごとに葉先の向きを変える。
   for(let k=1;k<=19;k++){
    const phase=2.398*k+j,l=.249+.0378*k
    const f=.054*Math.cos(phase),b=.05*Math.sin(phase),o=at(l,0,0)
    const c=[.263+.087*Math.cos(k),.395+.093*Math.sin(a*k),.226+.055*Math.sin(phase)]
    face(c,o,at(l+.015,f*.5-.012,b*.48+.009),at(l+.061,f,b),at(l+.051,f*.53+.01,b*.49-.012))
   }
  }
 }
 // 天井の黒い帯は壁面まで滑らかに回り込み、溝に沿い2灯ずつが点灯。
 grid(ivory,12,1,(t,h)=>[6.066-.811*Math.cos(t*Math.PI/2),8.5+.811*Math.sin(t*Math.PI/2),-14.53*h])
 for(let i=0;i<6;i++){
  const d=-1.73-i*2.28
  box(dark,9.565,9.301,d,7.02,.032,.098)
  grid(dark,12,1,(t,h)=>[6.066-.79*Math.cos(t*Math.PI/2),8.5+.79*Math.sin(t*Math.PI/2),d+.098*(h-.5)])
  box(dark,5.258,7.613,d,.04,1.79,.098)
  for(const x of [6.52,8.43,10.55,12.252])for(const a of [-.058,.058]){
   beam(brass,[x+a,9.265,d],[x+a,9.302,d],.043,8)
   round(luminous,x+a,d,9.264,.036,8)
  }
 }
 // 客席奥。6月と8月に見える開口の幕、コーヒー機器とカップ、ハイカウンター。
 box(dark,6.976,7.743,-14.507,1.56,2.02,.075)
 for(const sign of [-1,1])for(let i=0;i<4;i++)box([.292,.273,.257],6.976+sign*(.573+.064*i),7.741,-14.44+.029*(i%2),.071,2.023,.088)
 box(wood,9.6,7.165,-14.128,3.327,.868,.728)
 box(brass,9.6,7.629,-14.11,3.408,.061,.799)
 for(const x of [9.82,10.617]){
  box(dark,x,7.926,-14.1,.687,.524,.499)
  box(steel,x,7.681,-13.789,.67,.028,.169)
  box(rim,x,8.049,-13.832,.67,.202,.064)
  for(const sign of [-1,1])beam(dark,[x+.17*sign,7.978,-13.753],[x+.17*sign,7.886,-13.753],.034,6)
  for(let j=0;j<5;j++){
   const u=x-.22+j*.11
   beam(ivory,[u,8.181,-13.918],[u,8.291,-13.918],.048,8,.03)
   round(ivory,u,-13.918,8.291,.032,8)
  }
 }
 box(wood,9.37,7.208,-12.93,3.529,.956,.63)
 box(ash,9.37,7.728,-12.93,3.683,.081,.735)
 for(let i=0;i<4;i++){
  const x=8.137+i*.814
  for(const u of [-.136,.136])for(const d of [-.136,.136])beam(ash,[x+u,6.73,-12.223+d],[x+.83*u,7.427,-12.223+.83*d],.018,5)
  beam(ash,[x,7.426,-12.223],[x,7.471,-12.223],.195,12)
  round(ash,x,-12.223,7.471,.195,12)
 }
 for(const x of [4.98,6.1])for(const z of [1.646,3.51]){
  table(x,z)
  for(const s of [-1,1])chair(x,z+s*.64,s*Math.PI/2,true)
 }
 // 金の受付台。
 grid(brass,44,1,(t,h)=>desk27(turn*t,h))
 grid(dark,44,1,(t,h)=>desk27(turn*t,h*.018,.001))
 grid(wood,44,1,(t,h)=>h?desk27(turn*t,1):[9.194,7.716,.885])
 finish('SIDRAの卓・椅子・真鍮と足元',39,finishShell)
 for(const [a,b] of [[5.24,10.08],[11.61,12.86]])face(steel,[a,6.73,0],[b,6.73,0],[b,9.18,0],[a,9.18,0])
 face(steel,[11.62,6.81,0],[11.62,6.81,1.43],[11.62,9.08,1.43],[11.62,9.08,0])
 finish('SIDRA 開き戸とガラス越しの店内',76,glass27,true)
}
