import {cityEntrance} from './city-entrance.js'
import {exhibits,exhibitsBlock} from './wind-exhibits.js'
// 未来の都市。歩道側のメッシュ膜とガラス面。高さ別の実測から折れごとに直線を当てた。
// [地面近くの奥行、通り方向の位置、1m上がる間の奥行差、列方向差]。基準標高は9.315m。
import {along,at,buildPart,length,mix,rad,side,site,inside,within} from './wind-forms.js'
const measured=[
 [-19.74,87.41,-0.501,-0.2808],[-20.718,86.19,-0.5044,-0.2691],[-19.756,85.299,-0.4996,-0.2621],
 [-20.71,84.171,-0.5067,-0.2529],[-19.748,83.253,-0.5013,-0.2421],[-20.728,82.168,-0.5049,-0.2375],
 [-19.753,81.248,-0.5011,-0.2287],[-20.732,80.142,-0.5055,-0.2202],[-19.776,79.215,-0.4978,-0.21],
 [-20.728,78.118,-0.5079,-0.2022],[-19.777,77.176,-0.4981,-0.1907],[-20.73,76.082,-0.5058,-0.1799],
 [-19.76,75.142,-0.5005,-0.1721],[-20.739,74.065,-0.5058,-0.1621],[-19.787,73.123,-0.4967,-0.1545],
 [-20.748,72.047,-0.5044,-0.1462],[-19.792,71.075,-0.497,-0.1339],[-20.754,70.001,-0.5052,-0.1243],
 [-19.782,69.056,-0.5,-0.1168],[-20.747,67.981,-0.5059,-0.1052],[-19.797,67.01,-0.4973,-0.0957],
 [-20.783,65.969,-0.4964,-0.0911],[-19.791,64.964,-0.4984,-0.0747],[-20.782,63.914,-0.4972,-0.0625],
 [-19.797,62.941,-0.498,-0.0561],[-20.768,61.907,-0.5044,-0.0487],[-19.813,60.91,-0.4962,-0.0368],
 [-20.772,59.861,-0.5033,-0.0256],[-19.807,58.868,-0.498,-0.0166],[-20.782,57.845,-0.5036,-0.0084],
 [-19.808,56.826,-0.4989,0.0051],[-20.793,55.796,-0.5009,0.0153],[-19.813,54.79,-0.4982,0.0256],
 [-20.794,53.771,-0.5013,0.0356],[-19.809,52.738,-0.4991,0.0475],[-20.785,51.741,-0.5027,0.0579],
 [-19.823,50.696,-0.4985,0.0706],[-20.804,49.703,-0.4991,0.0787],[-19.833,48.645,-0.4972,0.0923],
 [-20.799,47.65,-0.5014,0.106],[-19.836,46.611,-0.497,0.1135],[-20.802,45.613,-0.5018,0.1283],
 [-19.83,44.57,-0.4986,0.1345],[-20.804,43.584,-0.502,0.1494],[-19.831,42.508,-0.4993,0.1597],
 [-20.796,41.546,-0.5038,0.1721],[-19.842,40.456,-0.4979,0.1833],[-20.801,39.514,-0.5007,0.1925],
 [-19.827,38.412,-0.5005,0.2077],[-20.809,37.484,-0.5005,0.2141],[-19.837,36.372,-0.4998,0.2302],
 [-20.806,35.446,-0.5042,0.2372],[-19.841,34.305,-0.5005,0.2556],[-20.809,33.385,-0.5039,0.2656],
 [-19.844,32.258,-0.5009,0.2808],[-20.813,31.357,-0.5026,0.286],[-19.84,30.218,-0.5014,0.3032],
 [-20.804,29.294,-0.5047,0.3156],[-19.851,28.159,-0.5002,0.3297],[-20.821,27.257,-0.501,0.3392],
 [-19.855,26.101,-0.4996,0.3548],[-20.833,25.176,-0.4995,0.3724],[-19.851,24.035,-0.5012,0.3826],
 [-20.824,23.133,-0.4988,0.399],[-19.862,22.004,-0.4996,0.4038],[-20.828,21.096,-0.498,0.4217],
 [-19.866,19.936,-0.4993,0.4322],[-20.858,19.096,-0.4928,0.4316],[-19.882,17.885,-0.4974,0.4588],
 [-19.706,94.422,-0.5018,-0.278],[-20.727,95.006,-0.4999,-0.2637],[-19.722,95.926,-0.4997,-0.2491],
 [-20.72,96.611,-0.5008,-0.2344],[-19.714,97.513,-0.5005,-0.218],[-20.721,98.22,-0.5001,-0.2059],
 [-19.721,99.121,-0.4984,-0.1918],[-20.721,99.823,-0.4995,-0.1769],[-19.719,100.703,-0.4991,-0.1623],
 [-20.705,101.448,-0.5015,-0.1514],[-19.716,102.308,-0.4985,-0.1344],[-20.693,103.057,-0.5023,-0.1231],
 [-19.713,103.91,-0.4983,-0.108],[-20.682,104.662,-0.5027,-0.0955],[-19.702,105.515,-0.4989,-0.0811],
 [-20.689,106.296,-0.5005,-0.0723],[-19.691,107.118,-0.5015,-0.0533],[-20.692,107.926,-0.4973,-0.0502],
 [-19.691,108.711,-0.502,-0.026],[-20.7,109.526,-0.4919,-0.0258],[-19.686,110.329,-0.5044,-0.0037]
,
 [-20.6887,111.129,-0.4999,0.0084],[-19.7022,111.9286,-0.4976,0.0253],[-20.7078,112.7511,-0.4949,0.0335],
 [-19.7024,113.5323,-0.4976,0.0509],[-20.6915,114.3514,-0.4985,0.0646],[-19.6904,115.1271,-0.4996,0.0786],
 [-20.6975,115.9697,-0.4972,0.0912],[-19.6896,116.7372,-0.4985,0.1028],[-20.6789,117.583,-0.4995,0.1179],
 [-19.6875,118.3457,-0.4983,0.1283],[-20.6655,119.2112,-0.5011,0.1383],[-19.6813,119.9608,-0.4994,0.1525],
 [-20.6733,120.8081,-0.4989,0.1708],[-19.6783,121.5756,-0.4984,0.1757],[-20.7134,122.4594,-0.4856,0.1857],
 [-19.6734,123.1844,-0.4991,0.2004],[-20.6742,124.0954,-0.4972,0.2069],[-19.6762,124.7356,-0.4973,0.2222]
]
const fabric=0xeeeef0,foldEdge=0xd7d6da,frame=0xc9c8cc
const lerp=(a,b,t)=>a+(b-a)*t
function ridge(line,h){
 const [a,b,x,z]=line
 return [a+x*h,b+z*h,h-(.00429*b-.294)]
}
const height=b=>b<88?.353+.00083*(b-18):.46
const a0=[-20.884,88.63,-.502,-.278],a1=[-20.898,93.206,-.503,-.275]
// 共有する既存の屋根端の座標まで戻す。膜の下端には地面から実測した隙間を残す。
function outer(g,part){
 const P=g.attributes.position,I=g.index.array
 function edge(first,last,rev){
  const v=[]
  for(let i=first*3;i<last*3;i++){
   const k=I[i],h=P.getY(k)
   if(h<5)continue
   const [a,b]=along(P.getX(k),P.getZ(k))
   if(!v.some(p=>Math.abs(p[1]-b)<.015))v.push([a,b,h])
  }
  return v.sort((a,b)=>rev?b[1]-a[1]:a[1]-b[1])
 }
 const left=edge(1130,1266,true),right=edge(680,758,false)
 if(left.length!==69||right.length!==40)return false
 const leftEnd=edge(1127,1129,true)[0],rightEnd=right.shift()
 const {polygon}=part
 function panel(A,B,k=8,tint=fabric){
  for(let j=1;j<A.length;j++)polygon([A[j-1],A[j],B[j],B[j-1]],tint,k,1)
 }
 function path(row,top){
  return [height(row[1]),2.56,5.56,Math.min(8.6,top[2]-.98)].map(h=>ridge(row,h)).concat([top])
 }
 function skin(aa,bb){
  panel(aa,bb)
  const inner=x=>[x[0]-.078,x[1],x[2]]
  // 内側の層と下端の折返し
  const I=aa.map(inner),J=bb.map(inner)
  panel(J,I,0,0xa8a6ad)
  polygon([aa[0],bb[0],J[0],I[0]],foldEdge)
  // 縫い目。細く見える距離では面の色となじませる。
  const band=bb.map((v,i)=>mix3(aa[i],v,.013,.0026))
  panel(aa.map(v=>[v[0]+.0026,v[1],v[2]]),band,9,foldEdge)
 }
 function mix3(v,w,t,off=0){return [lerp(v[0],w[0],t)+off,lerp(v[1],w[1],t),lerp(v[2],w[2],t)]}
 function row(lines,edgeLine,edgeIndex,anchorIndex){
  const first=path(measured[anchorIndex],lines[0]),which=path(edgeLine,edgeIndex)
  skin(which,first)
  let last=first
  for(let j=1;j<lines.length;j++){
   const next=path(measured[anchorIndex+j],lines[j])
   skin(last,next);last=next
  }
  return [which,last]
 }
 const [L,A]=row(left,a0,leftEnd,0)
 const [R,B]=row(right,a1,rightEnd,69)
 function endCap(t,face){
  const e=face.map(i=>{
   const k=I[i]
   return [...along(P.getX(k),P.getZ(k)),P.getY(k)]
  })
  for(let j=1;j<t.length-1;j++){
   polygon([t[j-1],t[j],e[0]],fabric,8,1)
  }
  polygon([t[t.length-2],t[t.length-1],e[0]],fabric,8,1)
  polygon([t[0],e[0],e[1]],foldEdge)
 }
 endCap(A,[1266*3+1,1430*3+2])
 endCap(B,[677*3+1,763*3+2])
 // 開口の両脇。実測でガラス面と膜の間に生じる奥行き
 for(const [u,sign]of [[L,-1],[R,1]]){
  const inner=u.map(({0:a,1:b,2:h})=>[Math.min(a-.08,-22.435-Math.max(0,h-2.677)*.502),sign<0?87.824-.276*Math.max(0,h-2.65):92.48-.276*Math.max(0,h-2.65),h])
  panel(u,inner,0,0xc6c6ca)
 }
 // 実測の端部が接続する側面は、従来の屋根の座標、開口を保持して色・光をつなぐ。
 for(const [i,j] of [[677,679],[758,764],[1266,1279],[1430,1443]]){
  for(let t=i*3;t<j*3+3;t+=3){
   const v=[I[t],I[t+1],I[t+2]]
   polygon(v.map(k=>[...along(P.getX(k),P.getZ(k)),P.getY(k)]),fabric,8,1)
   I[t+1]=I[t+2]=I[t]
  }
 }
 for(const [i,j] of [[680,757],[765,848],[1127,1128],[1130,1265],[1285,1287],[1290,1429]]){
  for(let t=i*3;t<j*3+3;t+=3)I[t+1]=I[t+2]=I[t]
 }
 g.index.needsUpdate=true
 return true
}
// 閉じた状態の側扉。実測した6本の位置。中央の2枚・両側の固定面と上の格子は別部材。
const lower=[87.99,88.82,89.66,90.559,91.402,92.252]
const metal=0xa8a9ae,jet=0x303037
function doorway(part){
 const {polygon,wall,bar,lid,pole}=part
 const face=(b,x=-22.352)=>[x,b]
 const sill=.149,head=2.298
 const top=(z,h,off=0)=>[-22.225-.501*(h-2.3)+off,z-.276*(h-2.3),h]
 const post=(z,w=.06)=>bar(face(z-w/2,-22.354),face(z+w/2,-22.354),sill,head,.111,metal)
 const cross=(z,t,y,h,w=.066)=>bar(face(z,-22.335),face(t,-22.335),y,h,w,frame)
 for(let i=1;i<lower.length;i++){
  const left=lower[i-1],right=lower[i]
  wall(face(right),face(left),sill,head,0x1a2334,10)
  cross(left,right,sill,sill+.117,.09)
  cross(left,right,head-.064,head)
 }
 for(const z of lower)post(z,z===89.66||z===90.559?.089:.052)
 cross(87.63,92.53,head,head+.149,.232)
 cross(87.62,92.55,head+.15,head+.17,.248)
 for(const z of [89.715,90.502]){
  bar(face(z,-22.314),face(z,-22.224),1.115,1.16,.055,metal)
  bar(face(z-.103,-22.22),face(z+.017,-22.22),1.121,1.153,.03,jet)
 }
 for(const [z,c] of [[87.99,87.41],[92.252,92.71]]){
  wall(face(c,-22.36),face(z,-22.36),sill,head+.016,0x60616c)
  bar(face(z-.017,-22.307),face(z+.021,-22.307),sill,head+.16,.108,frame)
 }
 // 階上の斜面は写真から読める方立と横桟、外枠の奥に暗いガラス。
 function pane(b,d,y,h,depth,c,k=0){
  polygon([top(b,y,depth),top(b,h,depth),top(d,h,depth),top(d,y,depth)],c,k)
 }
 pane(87.51,92.659,2.385,10.54,0,0x4a556c,11)
 for(const z of [87.744,89.308,90.925,92.486]){
  const w=z===87.744||z===92.486?.076:.031
  pane(z-w,z+w,2.377,10.54,.03,frame)
  for(const j of [z-w,z+w])polygon([top(j,2.381),top(j,10.533),top(j,10.533,.032),top(j,2.381,.032)],0x848799)
 }
 for(let i=0;i<=6;i++){
  const y=2.451+1.296*i
  pane(87.645,92.565,y,y+.059,.039,frame)
  polygon([top(87.65,y),top(92.565,y),top(92.565,y,.039),top(87.65,y,.039)],0x7b7c8c)
 }
 for(const side of [-1,1]){
  const k=side<0?87.675:92.519
  pane(k-.086,k+.086,2.38,10.542,.052,frame)
 }
 cross(89.848,90.39,head+.163,head+.258,.108)
 // 管の脇の設備箱。赤い表示部と、写真で白く見える部分を区別する。
 const dot=sideLine(-22.16,92.02,.854,.52)
 bar(dot(.008,.114),dot(.761,.114),.122,1.535,.277,0x292930)
 bar(dot(.005,.114),dot(.764,.114),1.534,1.553,.289,0x3a363c)
 bar(dot(.236,.06),dot(.535,.06),1.554,1.594,.116,0x822126)
 wall(dot(.727,-.029),dot(.044,-.029),.185,1.488,0x323137)
 bar(dot(.069,-.03),dot(.095,-.03),.67,.788,.03,frame)
 bar(dot(.045,-.03),dot(.725,-.03),1.21,1.217,.012,jet)
 bar(dot(.348,-.038),dot(.408,-.038),1.317,1.371,.059,0xb01d29)
 for(const t of [.09,.57])for(let i=0;i<3;i++){
   const y=.246+.017*i
   wall(dot(t,-.031),dot(t+.091,-.031),y,y+.009,jet)
 }
 // 白管。点群で読める二つの曲がりと箱への取合い。
 const line=[[.712,.851],[1.234,.851]]
 for(let i=1;i<5;i++){
   const t=i*Math.PI/8
   line.push([1.234+.102*Math.sin(t),.749+.102*Math.cos(t)])
 }
 line.push([1.336,.426])
 for(let i=1;i<5;i++){
   const t=i*Math.PI/8
   line.push([1.438-.102*Math.cos(t),.426-.102*Math.sin(t)])
 }
 line.push([1.456,.324])
 for(let i=1;i<=4;i++){
   const t=i*Math.PI/8
   line.push([1.456+.109*Math.sin(t),.215+.109*Math.cos(t)])
 }
 line.push([1.565,.071])
 const ring=(k,j)=>{
  const p=line[Math.max(0,k-1)],v=line[Math.min(k+1,line.length-1)],t=Math.atan2(v[1]-p[1],v[0]-p[0])
  const a=j*Math.PI/6,r=.079*Math.cos(a)
  return [...dot(line[k][0]-Math.sin(t)*r,.102+.079*Math.sin(a)),line[k][1]+Math.cos(t)*r]
 }
 for(let k=1;k<line.length;k++)for(let j=0;j<12;j++){
  polygon([ring(k-1,j),ring(k-1,j+1),ring(k,j+1),ring(k,j)],k===2||k===4||k===7||k===9||k===12?0xb4b5bb:0xcbd0da,12)
 }
}
function sideLine(a,b,c,s){
 return (t,u)=>[a+c*t-s*u,b+s*t+c*u]
}
export function surface(light){
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  // 昼の二重膜。奥側の影と折れ目に沿うわずかな暗部を別にする。
  if(U.x< -1.5&&U.y>7.5&&U.y<9.5){
   float seam=step(8.5,U.y);
   float ridge=clamp(-n.x*.55653+n.z*.83083,-1.,1.);
   float d=clamp(1.-abs(U.x+2.5)*2.,0.,1.);
   float net=1.+.014*cos(P.y*364.)*(1.-smoothstep(.4,.95,dist));
   vec3 milk=vec3(.975,.972,.966)*(.819+.027*ridge-.079*seam+.006*d);
   float under=smoothstep(.115,1.61,P.y);
   result=mix(result,milk*net,mix(.735,.842,under)*(1.-power));
   // 写真で確認した発色。色の補間周期と各瞬間の明るさは近似。
   float cycle=sin(time*.054);
   vec3 tint=mix(vec3(.314,.305,.627),vec3(.285,.697,.784),smoothstep(.0,1.,cycle));
   tint=mix(tint,vec3(.361,.029,.307),smoothstep(.0,1.,-cycle));
   float glow=(.22+.54*under)*(.872+.152*ridge-.285*seam+.102*d);
   vec2 weave=P.xz+vec2(-.21,.36)*P.y;
   float moire=(.055*cos(P.y*9.1+weave.x*5.9+1.43*sin(P.y*4.13-weave.y*5.64))+.037*sin(P.y*11.2+4.86*weave.y))*(1.-smoothstep(.065,.14,length(fwidth(weave))));
   float wallD=dot(P.xz+vec2(579.94689,680.955632),vec2(-.55652887,.83082827))+.276*P.y;
   float cool=smoothstep(85.,93.4,wallD);
   tint+=mix(vec3(.29,.39,.299),vec3(.114,.316,.246),cool)*(.67+.33*smoothstep(-.94,-.41,cycle));
   tint*=1.-.264*smoothstep(6.,10.71,P.y);
   result+=power*tint*(glow+.114+.19*under+moire)*(1.-.21*seam);
  }
  if(U.x< -1.5&&abs(U.y-10.)<.1){
   vec3 look=reflect(-view,n);
   float shine=smoothstep(.24,.47,look.y+.042*look.x);
   float reflection=.42+.24*cos(look.x*3.+.42)+.25*shine;
   float line=smoothstep(.21,.4,P.y)*(1.-smoothstep(1.46,1.62,P.y));
   float mist=.014+.063*line;
   result=result*.29+vec3(.012,.022,.041)+vec3(.038,.063,.129)*reflection;
   result+=vec3(.32,.54,.77)*mist*(.59+.56*cos(look.y*52.));
   result+=vec3(.179,.18,.174)*(1.-smoothstep(.34,.94,P.y))*(.8+.24*look.x);
   result+=vec3(.109,.17,.234)*pow(max(0.,cos(look.y*31.8-.716)),8.)*line;
   result+=vec3(.115,.123,.12)*(1.-smoothstep(.63,.696,P.y))*(.45+.29*sin(look.z*8.));
   result+=vec3(.045,.073,.096)*pow(max(0.,cos(look.y*15.+.67)),4.);
   // ガラスの奥に見える下階の照らされた床、奥壁の継ぎと白い反射線。
   vec2 room=P.xz+vec2(579.94689,680.955632);
   float span=dot(room,vec2(-.55652887,.83082827))-90.135;
   float nearView=max(.21,dot(view.xz,vec2(.83082827,.55652887)));
   float h=P.y-view.y*8.41/nearView;
   float b=span-8.41*dot(view.xz,vec2(-.55652887,.83082827))/nearView;
   float floorRay=1.-smoothstep(.014,.115,h+.029);
   float ledge=smoothstep(.109,.13,h)*(1.-smoothstep(.476,.50,h));
   float gleam=pow(max(0.,cos(8.12*h)),18.)*(1.-smoothstep(.91,1.83,h));
   float bar=1.-smoothstep(.016,.034,abs(fract(.278*b)-.62));
   vec3 entry=vec3(.324,.307,.275)+vec3(.486,.358,.224)*floorRay+vec3(.293,.225,.14)*ledge;
   entry+=vec3(.155,.18,.218)*gleam+vec3(.49,.499,.48)*bar;
   entry+=vec3(.154,.126,.095)*(1.-smoothstep(.266,1.711,h));
   entry*=.74+.26*smoothstep(.17,.38,nearView);
   result=mix(result,result*.26+entry,power);
  }else if(U.x< -1.5&&abs(U.y-11.)<.1){
   vec3 look=reflect(-view,n);
   float gloss=smoothstep(-.95,-.24,look.z)*.55+.45;
   result=mix(result,vec3(.325,.381,.49)*(.5+.5*gloss),.78);
   // 斜めのガラス面から奥の水平な照明と天井を見上げる。視線に応じて横桟の陰に入る。
   vec2 room=P.xz+vec2(579.94689,680.955632);
   float d=dot(room,vec2(-.55652887,.83082827))-90.135;
   float perp=max(.24,dot(view.xz,vec2(.83082827,.55652887))-.5*view.y);
   float u=d-dot(view.xz,vec2(-.55652887,.83082827))*.419/perp;
   float v=P.y-view.y*.419/perp;
   float upper=smoothstep(4.58,5.94,v);
   float y=(v-2.46)/1.296,ey=clamp(fwidth(y),.005,.079);
   float bulb=1.-smoothstep(.024,.024+ey,abs(fract(y)-.837));
   float ceiling=1.-smoothstep(.018,.059,abs(fract(y-u*.178)-.34));
   float truss=1.-smoothstep(.024,.062,abs(fract(y+u*.346)-.11));
   vec3 warm=vec3(.847,.748,.526);
   vec3 behind=vec3(.122,.108,.112)+warm*upper*(.174+.104*cos(1.43*u));
   behind*=1.-.51*max(ceiling,truss);
   behind+=warm*bulb*(.12+upper*.87);
   float slit=pow(max(0.,cos(u*12.57)),42.);
   behind+=vec3(.726,.902,1.19)*slit*(1.-smoothstep(3.18,4.13,v));
   behind+=vec3(.057,.076,.099)*(1.-smoothstep(3.43,3.88,v));
   result=mix(result,result*.101+behind,power);
  }else if(U.x< -1.5&&abs(U.y-12.)<.1){
   result=result*(.64+.14*abs(n.y))+vec3(.122,.128,.143)*(1.-power);
  }
  if(U.x< -1.5&&U.y>15.5&&U.y<17.5){
   vec2 dArt=P.xz-vec2(-579.94689,-680.955632);
   float a=dot(dArt,vec2(.83082827,.55652887))+14.15;
   float b=dot(dArt,vec2(-.55652887,.83082827))-93.323;
   float q=P.y;
   float az=atan(b,a+.001);
   vec3 look=reflect(-view,n);
   float stripe=.36+.31*cos(5.6*look.x+2.7*look.z)+.21*sin(2.5*look.z);
   float gleam=smoothstep(.0,.57,look.y)+.6*pow(max(0.,look.x*.74+look.z*.64),12.);
   float back=smoothstep(.086,.345,-a+q*.014);
   float variance=1.+.365*(sampleGrit.g-.5)+.053*cos(3.115*b+q*6.1);
   vec3 oxide=mix(vec3(.334,.472,.455),vec3(.267,.424,.42),back);
   float hair=sin(az*33.+2.03*q+2.2*cos(q*8.95+sin(az*13.7))+.78*sin(17.5*az));
   oxide*=(1.+back*(.121*hair+.143*pow(hair*hair,3.)))*variance;
   float silver=U.y>16.5?1.:1.-smoothstep(1.185,1.20,q-.09*a-.021*cos(7.*az));
   float facet=1.;
   float detail=1.-smoothstep(5.4,13.,dist);
   if(U.y<16.5){
    vec2 bead=vec2(az*3.45,6.92*q);
    float v=fract(bead.y);
    float x=fract(bead.x+floor(bead.y)*.5)-.5;
    float edge=min(abs(v-.68*x*x-.115),abs(1.-v+.68*x*x+.115));
    float toe=1.-smoothstep(.046,.103,abs(edge));
    facet=1.+detail*(.134*(v-.5)-.21*toe);
    // 左右で反射の明暗の違う、腹部の銀の放射形と三日月
    vec2 rel=vec2(b+.093-.09*(q-1.664),q-1.664);
    float angle=atan(rel.y,rel.x+.0001),r=length(rel);
    float wave=(.5+.5*cos(angle*12.+13.*r));
    float outer=.205+.13*wave*wave*wave;
    float sign=(1.-smoothstep(outer-.008,outer+.008,r))*smoothstep(.129,.146,length(rel-vec2(.051,.014)));
    silver=max(silver,sign*smoothstep(.143,.273,a));
   }else{
    float stripeTail=sin(37.*atan(q-.514,b-.641)+.85*a+1.1*q);
    facet=.881+(.16+.134*detail)*stripeTail*smoothstep(.48,1.24,q);
   }
   vec3 plate=vec3(.615,.568,.611)*facet*variance*(.676+.22*stripe+.46*gleam);
   oxide*=.834+.211*stripe+.188*gleam;
   float sunk=1.-smoothstep(.15,.95,q);
   vec3 finish=mix(oxide,plate,silver)*(.93+.166*n.y+.063*n.x-.32*sunk);
   if(U.y>16.5){
    float spine=1.-smoothstep(.93,1.17,q);
    float band=smoothstep(1.575,1.79,q-.36*a);
    float away=smoothstep(.11,.71,-dot(view.xz,vec2(.83082827,.55652887)));
    finish*=.89+.29*band+.91*spine-away*.242;
    finish+=vec3(.288,.282,.31)*spine;
   }else{
    vec2 c=vec2(.5-(b+.094)/.884,(q-1.47)/1.511);
    vec4 ink=texture2D(tex,vec2(.43945+.559*clamp(c.x,0.,1.),clamp(c.y,0.,1.)));
    float show=step(.003,c.x)*step(c.x,.997)*step(.013,c.y)*step(c.y,.986)*smoothstep(-.09,.115,a);
    float alloy=smoothstep(.28,.48,a)*smoothstep(.4,1.21,q);
    finish=mix(finish,ink.rgb,ink.a*show*.894);
    finish=mix(finish,vec3(.44,.255,.232),.192*alloy*(.9+.54*sin(21.65*q)));
    finish+=vec3(.02,.022,.038)*alloy;
   }
   result=mix(result,finish,.902)+vec3(.014,.019,.025)*gleam;
   float headroom=smoothstep(.48,2.33,q);
   float spot=clamp(.41+.42*headroom+.38*n.x-.33*n.z+.19*gleam,0.,1.);
   vec3 lit=finish*vec3(.754,.684,.536)+vec3(.185,.164,.128);
   float contour=pow(1.-clamp(abs(dot(n,view)),.0,1.),3.);
   lit+=vec3(.155,.172,.187)*contour;
   if(U.y>16.5){
    lit=finish*vec3(.262,.185,.147)+vec3(.123,.099,.105);
    spot=(.48+.35*n.y+.271*contour)*(.419+.581*smoothstep(.69,1.31,q));
   }else{
    lit=mix(lit,vec3(.223,.215,.175),back*.478);
    float jaw=smoothstep(2.51,3.21,q);
    float locks=jaw*max(smoothstep(.176,.239,abs(b+.026))*(1.-smoothstep(.238,.316,a)),smoothstep(3.971,4.097,q));
    float metalHair=.346+.117*hair+.115*cos(37.*az+.46*sin(q*16.));
    lit+=vec3(.134,.144,.127)*gleam;
    lit=mix(lit*mix(vec3(.895,.791,.762),vec3(.738,.629,.589),smoothstep(1.98,2.259,q)),lit*vec3(1.21,1.24,1.233),jaw);
    lit*=mix(1.,metalHair,locks);
    spot=spot*.67+.243*(1.-locks*.98);
    lit+=vec3(.18,.144,.108)*pow(max(0.,n.y*.83+n.z*.35+n.x*.41),14.);
   }
   result=mix(result,finish*.118+lit*spot,power);
  }
  if(U.x< -1.5&&abs(U.y-18.)<.1){
   float fleck=texture2D(grain,P.xz*1.29+P.yy*vec2(.84,.41)).g;
   vec3 chip=vec3(.093,.092,.095)+base*vec3(1.275,1.261,1.182);
   float crust=texture2D(grain,P.xz*4.166+P.yy*vec2(.6,1.6)).r;
   result=chip*(.863+.156*n.y+.083*n.z)*(.615+1.164*fleck)*(.396+1.602*crust)*(.59+.951*sampleGrit.r)*mix(vec3(1.),vec3(.581,.412,.345),power);
  }
  if(U.x< -1.5&&abs(U.y-19.)<.1){
   result=mix(result,mix(vec3(.871,.876,.951),vec3(.785,.66,.559),power),.83);
  }
  if(U.x< -1.5&&abs(U.y-20.)<.1){
   vec2 face=vec2((-U.x-2.)*.4375,(P.y-.349)/2.885);
   vec3 guide=texture2D(tex,face).rgb;
   result=guide*(.829-.688*power);
  }
  if(U.x< -1.5&&abs(U.y-21.)<.1){
   float s=(dot(P.xz-vec2(-579.94689,-680.955632),vec2(.83082827,.55652887))+10.126)/.72;
   float t=(P.y-2.672)/1.649;
   float u=distance(vec2(s,t),vec2(.225,.51));
   float aa=clamp(fwidth(s)+fwidth(t),.006,.12);
   vec3 printColor=mix(vec3(.119,.632,.776),vec3(.982,.955,.602),smoothstep(.43,.84,t));
   printColor=mix(printColor,vec3(.06,.264,.622),smoothstep(.288,.306,.68*s-.42*t+.041*sin(t*21.)));
   printColor=mix(printColor,vec3(.884,.95,.902),smoothstep(.21,.27,abs(t-.51)+.16*(s-.53)));
   printColor=mix(printColor,vec3(.996,.96,.928),1.-smoothstep(.14-aa,.14+aa,u));
   printColor=mix(printColor,vec3(.041,.21,.317),1.-smoothstep(.066-aa,.066+aa,u));
   result=printColor*(.786-.558*power);
  }
  if(U.x< -1.5&&abs(U.y-22.)<.1)result=vec3(.53,.574,.597)+power*vec3(.65,.55,.48);
  // 奥の戸。既存の配光を受け、斜めで白い反射が増す。新たな内照は置かない。
  if(U.x< -1.5&&abs(U.y-24.)<.1){
    float grazing=1.-abs(dot(n,view));
    result=mix(result,vec3(.56,.65,.72)*(1.-.85*power),.165+.54*grazing*grazing);
  }
  if(U.x< -1.5&&abs(U.y-23.)<.1)result=vec3(.368,.383,.419)+power*vec3(.813,.725,.635);
  if(any(isnan(result))`)
 return mat
}
const cache=new WeakMap()
const adjusted=new WeakSet()
export function windStreet(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-25-0')
 if(!base||base.geometry?.index?.count!==7950)return
 const g=base.geometry
 if(!adjusted.has(g)){
  const part=buildPart()
  if(!outer(g,part))return
  doorway(part)
  const mat=surface(light)
  const mesh=part.mesh(mat,'膜の前のガラス戸と管・歩道側の白い折れ')
  mesh.userData.group=25
  cache.set(g,[mesh,...exhibits(mat,light),...cityEntrance(base,mat)]);adjusted.add(g)
 }
 for(const mesh of cache.get(g))if(!meshes.includes(mesh))meshes.push(mesh)
}

// 背面の建物と独立した折れ。膜の下端と戸の左右を実測輪郭で止める。
const hems=[measured.slice(0,69).reverse().concat([a0]),[a1,...measured.slice(69)]]
  .map(set=>set.map(s=>ridge(s,height(s[1]))))
const cabinet=[[-22.168,91.948],[-21.465,92.354],[-21.609,92.668],[-22.334,92.232]]
export function wallOnWalk(x,z){
 // 270〜273。白管・戸・立札とロープの実体だけ。従来の遮断を解除しない。
 if(x< -664&&x> -722&&z> -582&&z< -553){
   const [a,b]=along(x,z)
   if(within(a,b,[-19.229,135.34],[-19.4931,157.5796],.111))return true
   const s=(-a-19.445+.18*(b-157.7))*.98418332,t=(b-157.7+.18*(a+19.445))*.98418332
   if(within(s,t,[.026,-.127],[26.044,-.127],.111)||within(s,t,[26.044,-.127],[26.044,-1.80],.111))return true
   if(s>25.39&&s<35&&t> -4.77&&t<.08){
     if(within(s,t,[25.58,-4.50],[34.82,-4.50],.17)||within(s,t,[26.36,-.62],[25.58,-4.57],.106)||within(s,t,[34.67,-.58],[34.82,-4.57],.106))return true
     if(s>29.035&&s<29.77&&t> -2.93&&t< -2.39)return true
     const posts=[[26.62,-1.23],[28.71,-1.52],[30.25,-1.37],[31.75,-1.34],[32.98,-1.87]]
     for(let j=1;j<posts.length;j++)if(within(s,t,posts[j-1],posts[j],.152))return true
   }
 }
 if(z> -569&&z< -562&&x> -681&&x< -674)return exhibitsBlock(...along(x,z))
 if(x< -674||x> -596||z< -683||z> -584)return false
 const [a,b]=along(x,z)
 if(exhibitsBlock(a,b))return true
 if(a> -19.622||a< -24.12||b<17.744||b>126.1)return false
 if(b>87.2&&b<93.71){
  if(a< -22.116||b>92.22&&b<93.53&&a< -21.557||inside(a,b,cabinet,.184)||within(a,b,[-21.46,92.574],[-20.76,92.96],.239))return true
 }
 if(b>124.79&&b<126.1&&a< -20.08)return true
 const edge=b<90?hems[0]:hems[1]
 let i=0,j=edge.length-1
 if(b<edge[0][1]-.24||b>edge[j][1]+.31)return false
 while(j-i>1){
  const mid=(i+j)>>1
  if(b<edge[mid][1])j=mid
  else i=mid
 }
 const u=edge[i],v=edge[j]
 return a<lerp(u[0],v[0],Math.max(0,Math.min(1,(b-u[1])/(v[1]-u[1]))))+.232||
  within(a,b,u,v,.21)
}
