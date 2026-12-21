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
 if(k>1.5)rgb=col*(1.13+.58*late);
 if(k>2.5){
  vec2 table27=vec2(x-(x<5.55?4.98:(x<7.?6.18:(x<10.?8.63:11.733))),mod(z+3.22,1.981)-.99);
  float fabric27=.5+.5*sin(4.*atan(table27.y,table27.x)+1.64*length(table27));
  vec2 tess27=abs(fract(vec2(.5*table27.x+.87*table27.y,.5*table27.x-.87*table27.y)*33.)-.5);
  float line27=1.-smoothstep(.015,.064,min(min(tess27.x,tess27.y),abs(tess27.x-tess27.y)));
  vec3 tone27=mix(vec3(.419,.486,.657),vec3(.663,.281,.135),step(.32,table27.x+.46+table27.y));
  rgb=mix(tone27,vec3(.735,.557,.312)-.083*line27,smoothstep(.43,.49,fabric27))*(1.-.32*late);
 }
 if(z<0.&&y>6.72&&y<9.41){
  float pool27=max(0.,1.-.185*abs(mod(z+3.22,1.981)-.99));
  rgb*=vec3(1.,.963,.873)*pool27;
  if(k<.5&&x>12.99&&abs(N.x)>.8)rgb+=vec3(.238,.234,.234)*(1.-late);
  if(k<.5&&y<6.76)rgb*=.84-.19*exp(-2.*abs(x-9.47));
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
export function dining27(meshes,light,base){
 const {face,box,beam,ball,grid,finish}=parts27(meshes,light,base)
 opening(base,face)
 // 入り口と窓を囲む枠。ガラスの戸一枚は外開き。
 for(const h of [6.748,9.19])box(steel,9.05,h,0,7.67,.057,.11)
 for(const u of [5.24,6.51,7.78,9.05,10.08,11.61,12.86])box(steel,u,7.96,0,.052,2.47,.11)
 for(const y of [6.81,9.08])beam(steel,[11.61,y,0],[11.62,y,1.43],.035,5)
 for(const z of [.03,1.43])box(steel,11.62,7.95,z,.069,2.31,.063)
 box(steel,11.54,7.85,1.31,.04,.53,.039)
 // ラウンジ側へ抜けない。SIDRA側の不透明な奥壁と天井、磨りガラスの側面。
 box(stone,9.12,6.691,-7.32,8.01,.076,14.65)
 box(ivory,5.17,8.047,-7.31,.132,2.66,14.63)
 box(dark,9.24,8.047,-14.58,8.23,2.67,.077)
 box(ivory,9.11,9.369,-7.31,8.08,.109,14.67)
 box([.776,.815,.824],13.111,8.02,-7.34,.091,2.632,14.72)
 for(let j=0;j<=10;j++)box(steel,13.03,8.02,-1.458*j,.09,2.64,.04)
 for(const d of [-3.51,-9.58])beam(steel,[12.83,6.73,d],[12.83,9.35,d],.146,14)
 // 既存立上りの手前の下段。鼻先は一段ごとに銀の見切りを付ける。
 for(let i=0;i<6;i++){
  const [z,x,w]=treads27[i],h=rise27(i)
  box(stone,(x+w)/2,h*.5,z-.15,w-x,h,.3)
 }
 for(let i=0;i<treads27.length;i++){
  const [d,x,w]=treads27[i],h=rise27(i)
  box(steel,(x+w)/2,h+.003,d-.013,w-x,.018,.041)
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
  for(const sign of [-1,1]){
   const u=12.238,z=d+.164*sign
   beam(dark,[12.49,h-.157,d],[u,h-.264,z],.037)
   beam(steel,[u,h-.23,z],[u-.161,h-.347,z+.126*sign],.114,10)
   ball(dark,u-.167,h-.363,z+.132*sign,.111,.081,.098,9,5)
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
 // 店内。曲線の背、木の丸い卓、張地、真鍮の照明、黒い天井溝。
 const blue=[.497,.511,.541],ash=[.716,.552,.36],seat=[.578,.58,.583]
 function table(x,z,left){
  const y=6.73
  beam(wood,[x,y,z],[x,y+.729,z],.158,9,.084)
  beam(ash,[x,y+.729,z],[x,y+.771,z],.407,18)
  grid([.818,.627,.448,z<0?3:0],24,1,(t,r)=>[x+.408*r*Math.cos(t*turn),y+.773,z+.408*r*Math.sin(t*turn)])
  for(const dx of [-.16,.16]){box(ivory,x+dx,y+.782,z,.151,.014,.2);beam(steel,[x+dx,y+.791,z+.152],[x+dx,y+.901,z+.152],.034,7)}
  const u=x+left*.72
  box(seat,u,y+.455,z,.457,.074,.473)
  for(const dx of [-.187,.187])for(const dz of [-.19,.19])box(ash,u+dx,y+.225,z+dz,.04,.46,.04)
  for(const s of [-1,1])box(ash,u+.14*left,y+.579,z+s*.194,.033,.258,.036)
  grid(ash,9,1,(t,f)=>[u+left*(.252*Math.cos(t*3.43-1.715)-.024),y+.719+.067*f,z+.236*Math.sin(t*3.43-1.715)])
 }
 for(let i=0;i<6;i++){
  const d=-2.23-i*1.981
  table(11.733,d,1);table(8.63,d,-1);table(6.23,d,1)
  const u=9.42+.102*Math.sin(i*1.2)
  box(blue,u,7.187,d,.392,.922,2)
  for(const s of [-1,1]){
   box(seat,u+.357*s,7.18,d,.357,.193,1.981)
   if(i%2){
    let prev
    for(let j=0;j<=13;j++){
     const t=Math.PI*j/13,p=[u+s*(1-Math.cos(t))*1.063,8.61+.571*Math.sin(t),d]
     if(prev)beam(gold,prev,p,.014,4)
     prev=p
    }
    ball(gold,...prev,.161,.122,.167,10,6)
    ball(luminous,prev[0],prev[1]-.104,d,.065,.053,.065,8,5)
   }
  }
  if(i%2)beam(gold,[u,7.62,d],[u,8.64,d],.017,5)
  // 8月28日の客席。背の間の植え込みに立つ細い幹と小葉。
  if(i===2||i===4){
   beam([.329,.267,.169],[u,7.53,d],[u-.184,8.965,d+.021],.028,5,.012)
   for(let j=0;j<15;j++){
    const h=7.991+j*.066,w=.33+.158*Math.sin(j*5.11),a=j*2.396
    const at=(l,f,b)=>[u-.128+l*w*Math.cos(a)+f*Math.sin(a),h+.243*l+b,d+l*w*Math.sin(a)-f*Math.cos(a)]
    beam(wood,at(0,0,0),at(1,0,0),.011,3,.005)
    for(let k=1;k<13;k++){
     const f=(k%2?1:-1)*.112,l=k*.069
     face([.185+.068*Math.cos(k),.376+.095*Math.sin(a*k),.194],at(l,0,0),at(l+.133,f,.036),at(l+.077,1.42*f,-.051),at(l-.051,.634*f,-.047))
    }
   }
  }
  box(dark,9.12,9.309,d,7.91,.042,.106)
  for(const x of [6.52,8.43,10.55,12.252])for(const a of [-.074,.074])ball(luminous,x+a,9.274,d,.037,.029,.043,7,3)
  for(let j=0;j<7;j++)face([.19,.35,.237],[u,7.6,d+j*.24-.79],[u+.13*Math.cos(j),7.831,d+j*.24-.75],[u+.096,7.62,d+j*.24-.64])
 }
 for(const x of [4.98,6.1])for(const d of [1.646,3.51])table(x,d,-1)
 // 金の受付台。
 grid(gold,24,1,(t,h)=>[9.194+Math.cos(t*turn)*.755,6.73+1.04*h,.885+.56*Math.sin(t*turn)])
 grid(wood,24,1,(t,h)=>[9.194+.756*h*Math.cos(t*turn),7.781,.885+.561*h*Math.sin(t*turn)])
 finish('SIDRAの卓・椅子・真鍮と足元',39,finishShell)
 for(const [a,b] of [[5.24,10.08],[11.61,12.86]])face(steel,[a,6.73,0],[b,6.73,0],[b,9.18,0],[a,9.18,0])
 face(steel,[11.62,6.81,0],[11.62,6.81,1.43],[11.62,9.08,1.43],[11.62,9.08,0])
 finish('SIDRA 開き戸とガラス越しの店内',76,glass27,true)
}
