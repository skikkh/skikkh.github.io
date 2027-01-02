// C01 / 11-2。11-5 の正面入口と11-0 のルクセンブルク館から独立した中庭側。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export function nepalCourt(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-11-0')
 if(!m||meshes.some(o=>o.name==='C01 中庭窓'))return
 const g=m.geometry,I=g.index.array,p=g.attributes.position
 const cuts=[3798,3799,3802],doors=[3951,3952,3955,3956,4034,4035,4036,4037]
 const wall=[215.0770569,-161.8961487,.84091611,.5411655]
 const door=[229.95169,-187.82686,.80617315,-.59167968]
 const vertex=(i,[x,z,s,c])=>[(p.getX(i)-x)*c-(p.getZ(i)-z)*s,p.getY(i),(p.getX(i)-x)*s+(p.getZ(i)-z)*c]
 if(I.length<4038*3)return
 for(const t of cuts.concat(doors)){
  const isDoor=t>3900
  if(I[t*3]===I[t*3+1])return
  for(let k=0;k<3;k++){
   const [u,h,d]=vertex(I[t*3+k],isDoor?door:wall)
   if(Math.abs(d)>.009||u<-.01||u>(isDoor?4.77:27.97)||h>(isDoor?2.49:6.43))return
  }
 }
 const P=[],U=[],J=[]
 let basis=wall
 function quad(k,a,b,c,d){
  const [X,Z,s,r]=basis,i=P.length/3
  for(const [x,y,z]of [a,b,c,d]){P.push(X+r*x+s*z,y,Z+r*z-s*x);U.push(k,0)}
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 function front(k,l,r,y,h,z){quad(k,[l,y,z],[r,y,z],[r,h,z],[l,h,z])}
 function bead(k,l,r,y,h,z,w){
  // 11-2の下の縦窓。ガラスの位置はそのまま、枠の見付けから細い面を落とす。
  if(k===3){
   const t=.0035
   front(k,l+t,r-t,y+t,h-t,w)
   const a=[[l,y],[r,y],[r,h],[l,h]],b=[[l+t,y+t],[r-t,y+t],[r-t,h-t],[l+t,h-t]]
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    if((i%2===1)===(h-y>r-l))quad(k,[...a[i],z],[...a[j],z],[...a[j],w-t],[...a[i],w-t])
    quad(k,[...a[i],w-t],[...a[j],w-t],[...b[j],w],[...b[i],w])
   }
   return
  }
  front(k,l,r,y,h,w)
  for(const x of [l,r])quad(k,[x,y,z],[x,y,w],[x,h,w],[x,h,z])
  for(const t of [y,h])quad(k,[l,t,z],[r,t,z],[r,t,w],[l,t,w])
 }
 // 旧窓だけを切り取り、残りの煉瓦面の全属性を同じ三角形内で補間する。
 const props=Object.entries(g.attributes),extra=props.map(()=>[]),refs=[]
 function point(i){
  const [x,y]=vertex(i,wall)
  return [x,y,...props.flatMap(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))]
 }
 function slice(poly,j,b,sign){
  const out=[]
  for(let k=0;k<poly.length;k++){
   const a=poly[k],d=poly[(k+1)%poly.length],f=(a[j]-b)*sign,h=(d[j]-b)*sign
   if(f>=0)out.push(a)
   if(f*h<0)out.push(a.map((v,i)=>v+(d[i]-v)*f/(f-h)))
  }
  return out
 }
 function keep(poly){
  if(poly.length<3)return
  const base=p.count+extra[0].length/props[0][1].itemSize
  for(const [j,t]of poly.entries()){
   let k=2
   props.forEach(([,a],i)=>{for(let h=0;h<a.itemSize;h++)extra[i].push(t[k++])})
   if(j>1)refs.push(base,base+j-1,base+j)
  }
 }
 const ranges=[[10.207,12.908],[13.54,16.224],[16.864,19.55],[20.15,22.866]]
 for(const i of cuts){
  let poly=[0,1,2].map(k=>point(I[i*3+k]))
  keep(slice(poly,1,4.374,-1));keep(slice(poly,1,6.219,1))
  poly=slice(slice(poly,1,4.374,1),1,6.219,-1)
  for(const [l,r]of ranges){keep(slice(poly,0,l,-1));poly=slice(poly,0,r,1)}
  keep(poly)
 }
 for(const [l,r]of ranges){
  const t=4.374,h=6.219
  for(const x of [l,r-.046])bead(0,x,x+.046,t,h,-.053,.012)
  for(const y of [t,h-.049])bead(0,l+.046,r-.046,y,y+.049,-.053,.012)
  bead(0,l-.005,r+.005,h,h+.027,-.007,.075)
  for(let j=0;j<3;j++){
   const a=l+(r-l)*j/3,b=l+(r-l)*(j+1)/3
   front(1,a+(j?.028:.046),b-(j===2?.046:.028),t+.049,h-.049,-.049)
   // NAMASTE ねぱーる 図8。大枠の中央にも細い縦桟、上窓に横桟。
   const mid=(a+b)*.5
   bead(2,mid-.018,mid+.018,t+.049,h-.049,-.048,.005)
   bead(0,a+(j?.028:.046),b-(j===2?.046:.028),5.405,5.433,-.047,.004)
   if(j>0)bead(2,a-.028,a+.028,t+.049,h-.049,-.052,.009)
  }
 }
 // 連続する赤い垂れ幕。窓の範囲内だけに留め、店舗表示や下の出入口には触れない。
 const l0=ranges[0][0],l1=ranges.at(-1)[1]
 bead(0,l0,l1,4.335,4.374,-.003,.103)
 for(let i=0;i<280;i++){
  const u=l0+(l1-l0)*i/280,v=l0+(l1-l0)*(i+1)/280
  const fold=j=>.118+.019*(j%2)+.006*Math.sin(.43*j)
  const drop=j=>4.147+.012*Math.sin(j*.47)+.008*(j%2)
  quad(5,[u,drop(i),fold(i)],[v,drop(i+1),fold(i+1)],[v,4.345,.101],[u,4.345,.101])
  quad(6,[u,drop(i)-.011,fold(i)],[v,drop(i+1)-.011,fold(i+1)],[v,drop(i+1),fold(i+1)],[u,drop(i),fold(i)])
 }
 basis=door
 for(const l of [0,3.857]){
  const r=l+.895,d=l?.004:0
  for(const x of [l,r-.047])bead(3,x,x+.047,.102,2.476,d,d+.029)
  for(const y of [.102,2.026,2.413])bead(3,l+.047,r-.047,y,y+.063,d,d+.029)
  for(let j=0;j<3;j++){
   const x=l+.047+j*.283
   front(1,x,x+.235,2.089,2.413,d+.002)
   if(j<2)bead(3,x+.235,x+.283,2.089,2.413,d,d+.029)
  }
  front(4,l+.047,r-.047,.165,2.026,d+.002)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(J)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  vec3 color=U.x<.5?vec3(.219,.156,.112):U.x<2.5?vec3(.617,.502,.375):vec3(.17,.108,.077);
  if(U.x>4.5)color=U.x>5.5?vec3(.68,.416,.157):vec3(.716,.039,.063);
  float dusk=max(after,night);
  color*=mix(.725+.34*max(dot(n,sun),0.),.34+.53*exp(-.26*P.y),dusk);
  if(U.x==1.||U.x==4.){
   float edge=pow(1.-abs(dot(n,v)),3.);
   color=mix(vec3(.205,.178,.16)*(U.x==4.?.62:1.)*(1.-.41*dusk),atmosphere(reflect(-v,n)),.09+.37*edge);
  }
  // 上部4組の窓のうち、庇の下と下枠に沿うガラス面だけ接触陰。
  if(U.x==1.&&P.y>4.374&&P.y<6.219){
   float d=min(P.y-4.423,6.17-P.y);
   color*=.78+.22*smoothstep(0.,.084,d);
  }
  gl_FragColor=vec4(haze(color,P),1.);
 }`})
 const mesh=new T.Mesh(geo,mat);mesh.name='C01 中庭窓';mesh.userData.group=11
 const next=Array.from(I)
 for(const i of cuts.concat(doors))next[i*3+1]=next[i*3+2]=next[i*3]
 props.forEach(([key,a],i)=>{
  const array=new a.array.constructor(a.array.length+extra[i].length)
  array.set(a.array);array.set(extra[i],a.array.length)
  g.setAttribute(key,new T.BufferAttribute(array,a.itemSize,a.normalized))
 })
 g.setIndex(next.concat(refs))
 meshes.push(mesh) // 既存の窓は外壁の置換から独立させる。
}

// C01 11-2　リング沿いの短い端壁。座標は旧画像の中心直下から右・実高・通路側。
// 06OC95891B 原密度の横断面。各行は高さ、半幅、左右21点の前後位置（mm）。
const c01MaskSections=[
 [350,324,-163,-251,-204,-152,-106,-85,-67,-54,-46,-39,-32,-39,-45,-51,-60,-81,-98,-123,-169,-209,-277],
 [390,318,-295,-266,-213,-151,-104,-86,-69,-56,-48,-40,-37,-41,-45,-51,-63,-79,-103,-128,-173,-211,-289],
 [430,301,-299,-281,-219,-157,-128,-97,-85,-63,-57,-55,-54,-54,-56,-66,-74,-92,-119,-146,-189,-239,-257],
 [470,269,-299,-276,-199,-179,-146,-119,-106,-78,-73,-63,-65,-70,-75,-79,-91,-110,-126,-150,-180,-228,-270],
 [500,246,-282,-277,-249,-192,-152,-132,-119,-108,-99,-79,-72,-79,-89,-101,-111,-122,-142,-162,-203,-241,-282],
 [530,228,-286,-275,-258,-190,-161,-146,-137,-119,-113,-103,-72,-97,-109,-116,-126,-137,-162,-180,-208,-250,-299],
 [570,203,-281,-268,-235,-195,-167,-148,-139,-128,-120,-117,-118,-117,-123,-128,-135,-151,-169,-189,-203,-268,-284],
 [600,207,-274,-253,-175,-151,-127,-114,-118,-96,-94,-94,-97,-101,-95,-105,-109,-130,-162,-206,-253,-274,-257],
 [625,223,-239,-243,-139,-120,-100,-88,-78,-55,-38,-33,-42,-41,-56,-63,-86,-105,-131,-167,-218,-232,-227],
 [650,250,-282,-223,-142,-119,-94,-84,-69,-47,-25,-20,-16,-20,-28,-54,-78,-99,-122,-156,-199,-246,-308],
 [680,268,-280,-180,-137,-111,-87,-75,-69,-49,-26,-15,-14,-17,-26,-46,-73,-95,-114,-141,-194,-247,-307],
 [715,277,-230,-171,-123,-97,-81,-67,-59,-43,-35,-28,-33,-31,-37,-47,-59,-90,-112,-142,-179,-280,-304],
 [750,284,-254,-176,-119,-98,-80,-76,-59,-51,-49,-53,-54,-52,-52,-56,-70,-99,-107,-137,-173,-265,-310],
 [770,286,-244,-169,-121,-94,-80,-77,-90,-63,-63,-74,-67,-70,-66,-63,-87,-99,-104,-132,-167,-250,-310],
 [785,288,-242,-168,-120,-97,-82,-74,-133,-82,-70,-148,-67,-71,-76,-71,-64,-99,-107,-138,-172,-246,-295],
 [815,286,-226,-173,-128,-96,-80,-71,-68,-59,-66,-71,-45,-59,-79,-62,-89,-93,-106,-131,-165,-262,-283],
 [842,285,-239,-192,-135,-92,-72,-68,-63,-49,-51,-46,-35,-45,-57,-56,-87,-91,-105,-126,-171,-232,-278],
 [860,280,-241,-200,-123,-93,-74,-62,-58,-47,-49,-46,-46,-50,-56,-58,-70,-83,-102,-125,-160,-233,-277],
 [890,274,-244,-186,-132,-100,-76,-61,-54,-49,-50,-47,-46,-51,-58,-61,-67,-82,-102,-127,-169,-234,-280],
 [915,263,-238,-206,-148,-111,-87,-71,-63,-54,-49,-37,-18,-36,-58,-66,-74,-88,-105,-127,-174,-238,-279],
 [936,256,-240,-217,-173,-119,-102,-87,-77,-68,-43,-27,-14,-35,-52,-78,-91,-99,-110,-134,-183,-255,-275],
 [950,249,-237,-217,-170,-131,-106,-97,-83,-74,-45,-33,-19,-36,-58,-83,-94,-107,-121,-144,-188,-253,-278],
 [969,244,-239,-203,-180,-142,-118,-94,-82,-76,-71,-65,-41,-52,-83,-87,-95,-113,-135,-161,-212,-259,-275],
 [990,238,-245,-204,-170,-144,-120,-91,-80,-77,-78,-73,-61,-74,-83,-88,-92,-110,-143,-168,-224,-264,-272],
 [1013,234,-243,-206,-168,-141,-111,-93,-83,-78,-76,-74,-71,-75,-81,-86,-91,-114,-131,-166,-227,-263,-271],
 [1039,227,-236,-198,-153,-126,-105,-91,-83,-78,-77,-76,-74,-77,-79,-83,-92,-104,-122,-147,-218,-263,-271],
 [1067,223,-229,-198,-156,-127,-111,-96,-87,-83,-82,-76,-76,-78,-83,-88,-95,-104,-129,-144,-214,-261,-271],
 [1100,213,-234,-200,-170,-142,-120,-110,-100,-93,-87,-79,-79,-85,-90,-97,-105,-116,-134,-161,-204,-244,-256],
 [1130,195,-228,-209,-167,-151,-137,-124,-113,-104,-101,-95,-97,-101,-104,-108,-115,-122,-148,-163,-204,-255,-262],
 [1160,167,-215,-217,-171,-169,-150,-143,-136,-133,-138,-127,-126,-126,-129,-125,-134,-148,-166,-173,-207,-234,-256],
 [1180,135,-219,-217,-212,-203,-176,-177,-163,-169,-169,-176,-157,-154,-154,-159,-159,-183,-188,-180,-219,-228,-224],
 [1196,92,-216,-215,-209,-210,-204,-202,-192,-187,-184,-183,-185,-188,-200,-200,-199,-199,-205,-216,-222,-222,-218],
 [1207,51,-207,-204,-202,-191,-185,-183,-183,-183,-185,-190,-194,-194,-199,-202,-204,-206,-209,-209,-212,-216,-219],
 [1218,21,-182,-182,-182,-182,-182,-183,-183,-183,-187,-190,-193,-194,-197,-197,-198,-201,-206,-206,-208,-209,-210]
]
// 65.2mmごとの測量色の階級。窓・遮蔽の欠測は同じ壁の中間色。
const c01Courses=[
 '------------------------------750-',
 '-76656540062220----00000003432210-',
 '6543432---0356----00000-002433220-',
 '-5555644---4565----0000---2566543-',
 '-555545---0454----00000--1455544--',
 '-5455453---24400--00000---2455442-',
 '-555454---04420--000000--1455443--',
 '-5455444---35500-000000---2554452-',
 '-555444---045000-000000--1454454--',
 '-5554454---44400-000000---1454442-',
 '4545444---05410--000000--0345444--',
 '-5444444---2450--100000---0344442-',
 '-444454---0440000000000--0344444--',
 '-4444444---344070-00002---1444343-',
 '-445454---04420--000030--0344443--',
 '-4454544---2440---00003---1454433-',
 '4444454---13420--000030--0454433--',
 '-4454443---34507-700002---1344332-',
 '-445444---03420--000020--0244422--',
 '-4454444---23400-000042---1334221-',
 '-445444---03400-7000031--0234332--',
 '-5455443---245007000032---1344332-',
 '-554443---04420-0000320--0344323--',
 '-5544454---344000000232---1443332-',
 '3544444---0431000003330--0444333--',
 '-5454443---244000001332---1444432-',
 '7455434---03450--003330--0343343--',
 '-5444344---24500-002223---1434442-',
 '4444434---0452400002330--0344433--',
 '-5444344---243322222232---1444332-',
 '5554444---0443433323320--0344433--',
 '-6444443---234343334432---1444332-',
 '-544443---0343333344440--0244433--',
 '-5444433---134334344433---0344342-',
 '5434444---0334344343341--0244334--',
 '-6344432---234443443433---0343333-',
 '6544433---0344443444431--0244444--',
 '-64444320003434444444433321443343-',
 '-5444432000234434344331000333443--',
 '-64444443201244343344444310233433-',
 '554444443002343434443444100334335-',
 '-65444432000244444443443200233333-',
 '76454442000034444444443000023333--',
 '-64544420000244444444441000033334-',
 '75545440000044444444442000023333--',
 '-65444300000344444444320000134434-',
 '75444347007244344445440000034433--',
 '-64543473470343344444447000244333-',
 '75544431000133344444340000133433--',
 '-64543330000244444444443000134334-',
 '75444332000034444444443000023444--',
 '-65544420000244444444440000034444-',
 '75554440000044444444442000024444--',
 '-74544430010343444444433000034444-',
 '755544477-3044444444445050034444--',
 '-64554477770344444444437-76044445-',
 '76454444422344444444437554144444--',
 '-74544311113444444455422222344446-',
 '75554443443444444454444544444445--',
 '-75444444434444444444444444444446-',
 '75454444444444454445444444444445--',
 '-75544444444454454454444444444456-',
 '75554443444445454454454444444455--',
 '-65555443444444544444454444444556-',
 '76555444444444544454445444445556--',
 '-75645444444444444544455444444557-',
 '75554544444444444544445454444456--',
 '-64554444444444444444455444445456-',
 '75555444444454444444455444444455--',
 '-75554444445444544444554454445566-',
 '75444444444444444445455555545556--',
 '-54443444444546444554455445454457-',
 '13222222234444423334444444444446--',
 '-21100011332344223334444444434467-',
 '----4--5----7-7-77--7-7--77---67--'
]
export function nepalOuterMaskRelief(meshes,light,mobile){
 const base=meshes.find(m=>m.userData.label==='3-11-0')
 if(!base||!meshes.some(m=>m.name==='C01 中庭窓'))return
 const old=base.geometry,I=old.index.array,p=old.attributes.position
 const X=228.979019,Z=-189.999123,c=-.590408517,s=.807104568
 const remove=[[2247,2322,-2.45,-1.32,2.98,3.69],[2563,2638,1.49,2.62,2.98,3.69],
  [3203,3522,-1.02,1.02,.10,1.88],[3999,4012,-3.89,4.03,-.03,4.83]]
 if(I.length<4013*3||meshes.some(m=>m.name==='C01 屋外の金色の顔と妻壁'))return
 for(const [a,b,l,r,h,k] of remove)for(let j=3*a;j<3*b+3;j++){
  const i=I[j],x=p.getX(i)-X,z=p.getZ(i)-Z,u=c*x-s*z,d=s*x+c*z,y=p.getY(i)
  if(!(u>=l&&u<=r&&y>=h&&y<=k&&d>=-.304&&d<=.208)||i===I[3*Math.floor(j/3)+(j+1)%3])return
 }
 // 旧窓の見込みと開口は残す。3389・3390は必ず平面のときだけ置換する。
 for(let j=3389*3;j<3391*3;j++){
  const i=I[j]
  if(Math.abs(s*(p.getX(i)-X)+c*(p.getZ(i)-Z))>.002)return
 }
 const pos=[],colors=[],uv=[],index=[],pi=Math.PI,cos=Math.cos,sin=Math.sin
 const brown=0x583121,chestnut=0x774632,shade=0x301912,edge=0x915d3f
 const gold=0xeeb737,polish=0xffd279,ochre=0xaa6224,lip=0xba3927,dark=0x2c1113
 const lerp=(a,b,t)=>a+(b-a)*t
 function dot([x,y,z],rgb,kind=0,a=1){
  const id=pos.length/3
  pos.push(X+c*x+s*z,y,Z-s*x+c*z)
  colors.push(rgb>>16,(rgb>>8)&255,rgb&255)
  uv.push(kind,a)
  return id
 }
 function pair(a,b,d,e){index.push(a,b,d,a,d,e)}
 function quad(a,b,d,e,k,t=0,o=1){
  pair(dot(a,k,t,o),dot(b,k,t,o),dot(d,k,t,o),dot(e,k,t,o))
 }
 function front(l,r,b,h,z,k,t=0,o=1){quad([l,b,z],[r,b,z],[r,h,z],[l,h,z],k,t,o)}
 // 平らな裏面のない木枠。各断面は奥の面から手前の面へ。
 function trim(l,r,b,h,z,v,k,bottom=true,top=true){
  front(l,r,b,h,v,k)
  for(const x of [l,r])quad([x,b,z],[x,b,v],[x,h,v],[x,h,z],k,0,.78)
  if(bottom)quad([l,b,z],[r,b,z],[r,b,v],[l,b,v],k,0,.62)
  if(top)quad([l,h,z],[r,h,z],[r,h,v],[l,h,v],k)
 }
 function patch(n,m,f,k,t=1,ao=1){
  const start=pos.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const a=dot(f(i/n,j/m),k,t,ao)
   if(i&&j)pair(a-n-2,a-n-1,a,a-1)
  }
  return start
 }
 // 細長い部材の端。閉じた輪郭の端点同士に蓋を重ねない。
 function lid(fn,n,b,k,t=1){
  const pts=Array.from({length:n},(_,j)=>fn(j/n,b))
  const mid=dot([0,1,2].map(i=>pts.reduce((v,p)=>v+p[i],0)/n),k,t)
  const rim=pts.map(p=>dot(p,k,t))
  for(let j=0;j<n;j++)index.push(mid,rim[j],rim[(j+1)%n])
 }
 // 彫りの稜線。断面を変えながら中心線に沿わせる。
 function cord(path,k,t=1,depth=1){
  const n=mobile?5:7
  const ring=(a,b)=>{
   const i=Math.round(b*(path.length-1)),[x,y,z,r]=path[i]
   const p=path[Math.max(i-1,0)],q=path[Math.min(i+1,path.length-1)]
   const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1,w=r*cos(2*pi*a)/d
   return [x-w*dy,y+w*dx,z+r*depth*sin(2*pi*a)]
  }
  patch(n,path.length-1,ring,k,t)
  if(path[0].some((v,i)=>v!==path.at(-1)[i])){
   lid(ring,n,0,k,t);lid(ring,n,1,k,t)
  }
 }
 // 近くで読める彫金・木彫のみ、共通面とは別に索引番号を集約する。
 const details=[]
 function closeWork(f){
  const begin=index.length
  f()
  for(let i=begin;i<index.length;i++)details.push(index[i])
  index.length=begin
 }
 // 一周の継ぎ目で法線を共有する。起伏を付けた同心の断面の間を一度だけ結ぶ。
 function rounds(n,rings,sample,palette,kind=1,center=null){
  const start=pos.length/3
  for(let j=0;j<rings;j++){
   for(let i=0;i<n;i++){
    const q=sample(2*pi*i/n,j)
    const id=dot(q,palette[j],kind,q[3]??1)
    if(j){const a=i===0?id+n-1:id-1;pair(a-n,id-n,id,a)}
   }
  }
  if(center){
   const k=dot(center,palette.at(-1),kind),l=start+n*(rings-1)
   for(let i=0;i<n;i++)index.push(k,l+i,l+(i+1)%n)
  }
 }
 function boss(x,y,z,w,h,d,paint=gold,kind=1){
  rounds(mobile?6:9,2,(a,j)=>{
   const r=j?.73:1
   return [x+cos(a)*w*r,y+sin(a)*h*r,z+d*(j?.72:-.32),j?1:.67]
  },[paint,paint],kind,[x,y,z+d])
 }
 function curve(points,steps=mobile?2:3){
  const out=[]
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],p=points[i-2]||a,q=points[i+1]||b
   for(let j=0;j<steps;j++){
    const t=j/steps
    out.push(a.map((v,k)=>v+.5*t*((b[k]-p[k])+t*(2*p[k]-5*v+4*b[k]-q[k]+t*(3*(v-b[k])+q[k]-p[k])))))
   }
  }
  return [...out,points.at(-1)]
 }
 // 正面の写真（1238×825）の読取座標を局所面に変換。深さは会場の断面から与える。
 const Xp=x=>cx+(x-609)/421,Yp=y=>dy+.936+(409-y)/421
 // 断面を共有してつなぐ浮彫。中央の稜から両縁までを一続きにする。
 function relief(path,k,t=1,h=.73){
  const n=path.length-1
  patch(mobile?2:3,n,(a,b)=>{
   const i=Math.round(b*n),[x,y,z,r]=path[i],l=path[Math.max(0,i-1)],v=path[Math.min(n,i+1)]
   const u=v[0]-l[0],w=v[1]-l[1],f=(2*a-1)*r/(Math.hypot(u,w)||1)
   return [x-w*f,y+u*f,z+r*h*(sin(pi*a)-.23)]
  },k,t)
 }
 function swirl(x,y,z,w,h,turn,k,t=1,sign=1,scale=.005,phase=0){
  const m=mobile?10:15
  relief(Array.from({length:m+1},(_,i)=>{
   const f=i/m,a=phase+turn*f*2*pi,r=1-.91*f
   return [x+sign*w*r*cos(a),y+h*r*sin(a),z,scale*(1-.52*f)]
  }),k,t)
 }
 function oval(x,y,z,w,h,k,t=1,deep=.006){
  const n=mobile?10:16
  rounds(n,2,(a,i)=>[x+w*cos(a)*(i?.78:1),y+h*sin(a)*(i?.78:1),z+(i?.72:0)*deep],[k,k],t,[x,y,z+deep])
 }
 const wallD=x=>-.2992-.00055*x
 // れんが。3か所で高さ周期65mm、4月29日の斜め写真から横の割付約25cm。
 // 側端・上下端は既存壁の高さ、縦窓は既存の見込みに合わせる。
 const clay=[0x704b40,0x825949,0x936354,0x9c6b54,0xa87760,0xb88870,0xc69478,0xcfa88a]
 for(let row=-1;row<74;row++){
  const y0=.027+row*.0652,offset=.071+(row&1)*.127
  const floors=[Math.max(y0,-.026),Math.min(y0+.0652,4.822)]
  for(const t of [.1025,2.4764])if(t>floors[0]&&t<floors.at(-1))floors.splice(1,0,t)
  for(let i=1;i<floors.length;i++){
   const b=floors[i-1],h=floors[i]
   const spans=b>=.1025&&h<=2.4764?[[-3.8849,-2.3275],[-1.4324,1.5294],[2.4249,4.0186]]:[[-3.8849,4.0186]]
   for(const [l,r] of spans)for(let j=Math.floor((l-offset)/.254);j<Math.ceil((r-offset)/.254);j++){
    const a=offset+j*.254,L=Math.max(l,a),R=Math.min(r,a+.254)
    if(R-L<.00001)continue
    const color=clay[c01Courses[row+1][j+17]]??clay[3]
    const levels=mobile?[b,(b+h)*.5,h]:[b,b+.12*(h-b),h-.12*(h-b),h]
    patch(1,levels.length-1,(f,t)=>{
     const x=lerp(L,R,f),y=levels[Math.round(t*(levels.length-1))]
     return [x,y,wallD(x)+.0008*Math.min(1,Math.max(0,Math.min(y-y0,y0+.0652-y)/.008))]
    },color,2)
   }
  }
 }
 const nearWall=index.length
 // 左右の小窓。旧格子写真と裏蓋を残さず、引っ込んだ地と交差する木桟、上下の庇を分ける。
 function lattice(x){
  const z=wallD(x)
  const bands=[[2.986,.559,.117,brown],[3.016,.548,.104,chestnut],[3.077,.559,.118,edge],
   [3.097,.559,.095,brown],[3.136,.479,.094,brown],[3.165,.349,.089,brown],
   [3.435,.479,.094,brown],[3.465,.555,.12,chestnut],[3.502,.559,.123,brown],
   [3.558,.552,.126,chestnut],[3.64,.559,.14,brown],[3.685,0,0,brown]]
  const w=.241,y=3.2995,h=.2025
  let pl=0,pd=0
  for(let j=0;j<bands.length;j++){
   const [b,l,d,k]=bands[j],upper=bands[j+1]?.[0]
   const span=b>=y-h-.0001&&b<y+h-.0001
   if(upper){
    if(span){
     for(const t of [-1,1])trim(x+(t===1?w:-l),x+(t===1?l:-w),b,upper,z-.001,z+d,k,false,false)
    }else trim(x-l,x+l,b,upper,z-.001,z+d,k,false,false)
   }
   const slab=(a,b1,f,g)=>{if(b1-a>1e-6&&Math.abs(g-f)>1e-6)quad([x+a,b,z+f],[x+b1,b,z+f],[x+b1,b,z+g],[x+a,b,z+g],brown)}
   const m=Math.min(l,pl),M=Math.max(l,pl)
   if(b<3.097||b>3.502)slab(-m,m,pd,d)
   else{
    slab(-m,-w,pd,d);slab(w,m,pd,d)
    if(b===3.097||b===3.502)slab(-w,w,.008,b===3.097?pd:d)
   }
   slab(m,M,0,l>pl?d:pd);slab(-M,-m,0,l>pl?d:pd)
   pl=l;pd=d
  }
  for(const sign of [-1,1]){
   const u=x+sign*.295
   trim(u-.026,u+.026,3.124,3.525,z+.086,z+.127,chestnut)
   for(const v of [-.036,.036])trim(u+v-.006,u+v+.006,3.158,3.482,z+.084,z+.117,edge)
  }
  front(x-w,x+w,y-h,y+h,z+.008,0x231613)
  // 菱形の両方向を別の深さで交差させる。端は内枠で切る。
  for(const t of [-1,1])for(let i=-6;i<=6;i++){
   const a=.068*i,z0=z+(t<0?.052:.067),z1=z0+.015
   function pt(right,v,depth){
    const u=right?Math.min(w,h-a-v):Math.max(-w,-h-a-v)
    return [x+u,y+t*(u+a+v),depth]
   }
   quad(pt(false,-.011,z1),pt(true,-.011,z1),pt(true,.011,z1),pt(false,.011,z1),chestnut)
   for(const v of [-.011,.011])quad(pt(false,v,z0),pt(true,v,z0),pt(true,v,z1),pt(false,v,z1),brown)
  }
 }
 lattice(-1.887);lattice(2.052)
 // 額の内法。赤地は壁との位置差を補正し、旧板の位置から約29cm奥へ。
 // 背面付近の測量値。欠測と外周は基準面。側飾りの混入を抑える。
 const back=-.2925
 const panel=[
  [-2,-2,-2,-2,-2,-2,0,0,0,0,0,0,0,0,0,0,-2,-2,-2,-2,-2,-2,-2],
  [-2,1,6,16,11,-2,4,0,0,0,0,0,0,0,0,0,-2,-2,-2,-2,-2,-2,0],
  [-2,2,16,21,26,27,-2,5,0,0,0,0,0,0,14,-2,-2,12,18,13,10,-2,12],
  [-1,4,16,24,29,33,-2,-2,0,0,0,0,0,0,-1,-2,13,18,14,14,13,0,3],
  [-1,2,18,24,31,35,32,0,0,0,0,0,0,0,-2,10,20,13,13,12,7,-2,6],
  [-2,-1,15,22,0,0,0,0,0,0,0,0,0,0,12,23,21,36,27,8,-1,-2,2],
  [-1,-1,19,24,0,0,6,1,3,12,4,3,0,-1,15,23,24,0,7,2,0,-2,4],
  [-1,1,18,25,0,0,0,6,8,3,4,6,3,5,6,31,0,30,10,-1,-2,-2,2],
  [-2,1,19,27,0,0,0,0,0,0,0,0,0,0,0,0,0,36,16,2,-2,-2,5],
  [-2,2,16,21,28,0,0,0,0,0,0,0,0,0,0,0,0,24,21,-2,-2,-2,-2],
  [-2,2,14,19,24,0,0,0,0,0,0,0,0,0,0,25,0,9,3,-2,-2,-2,2],
  [-2,5,11,13,22,29,25,0,0,0,0,0,0,0,22,26,0,8,1,-2,-2,-2,7],
  [1,0,7,8,18,23,0,0,0,0,0,0,0,30,0,0,8,5,-1,-2,-2,-2,7],
  [1,-1,4,7,11,20,30,0,0,0,0,0,36,0,19,11,7,4,-2,-2,-2,-2,0],
  [-1,-1,0,5,9,17,28,35,0,0,0,-2,25,21,15,7,6,4,-2,-2,-2,-2,-1],
  [-1,-1,-1,3,9,23,30,31,30,30,33,24,22,16,13,7,6,-2,-2,-2,-2,-2,-1],
  [-2,-1,0,-1,3,13,20,25,27,26,25,18,16,13,10,4,-2,-2,-2,-2,-2,-2,5],
  [1,-1,-1,0,-1,0,3,10,15,15,19,12,10,3,-1,-2,-2,-2,-2,-2,-2,-2,1],
  [0,-1,-1,1,0,0,-1,-1,1,0,4,1,0,-1,-2,-2,-2,-2,-2,-2,-2,-2,6]
 ]
 // 赤い地の起伏とその手前にある、上向きの筋および左右で下へ流れる鬣。
 const panelStart=pos.length/3,W=24,H=20
 closeWork(()=>patch(W,H,(a,b)=>{
  const mm=panel[Math.round(18*b)][Math.round(22*a)]
  return [lerp(-.638,.638,a),lerp(.386,1.644,b),back+.001*Math.min(11,mm)]
 },0x971419,3))
 for(let i=-15;i<=15;i++){
  const a=i*.106,dx=sin(a),v=cos(a),L=.50+.099*v*v
  const shape=(f,t)=>{
   const r=.312+t*(L-.312),w=(f*2-1)*(.011+.018*sin(pi*t))*(1-.95*t**7)
   const bend=.026*sin(t*pi)*(i<0?-1:1)
   return [-.042+dx*r+v*(w+bend),1.007+v*r-dx*(w+bend),
    back+.028+.017*(1-t)+.012*sin(pi*f)-.024*t**7]
  }
  patch(mobile?2:4,6,shape,0xc4320c,12)
 }
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   patch(mobile?2:4,6,(a,t)=>{
    const w=(a-.5)*.099*(1-.93*t**5),q=i/7
    const u=.26+.015*q+t*(.245+.14*sin(q*pi)-.102*q)+.013*sin(pi*t)
    return [s*(u+w*(.18+.54*q))-.015,1.04-.22*q-t*(.165+.175*q+.065*sin(pi*q))+w,
     back+.023+.039*q+.018*sin(pi*a)-.019*t**5]
   },0xae280c,12)
  }
 }
 const columns=[
  [
   [93,97,95,91,41,18,0,0,-1],
   [93,93,94,93,64,13,1,1,-1],
   [93,94,94,90,66,2,1,1,-1],
   [88,91,91,85,65,2,0,0,-4],
   [86,89,88,80,67,3,2,1,-6],
   [84,88,88,76,48,3,3,17,-6],
   [86,88,87,81,44,4,3,14,-10],
   [84,89,87,84,42,3,2,1,-3],
   [77,89,89,76,41,2,2,9,8],
   [84,91,88,78,40,4,4,2,3],
   [85,95,88,84,68,5,4,2,-4],
   [86,95,90,87,67,7,3,2,-3],
   [91,91,90,89,82,3,2,0,-3],
   [91,91,91,89,78,4,2,-1,-6],
   [88,89,90,84,70,4,3,2,-6],
   [88,91,89,85,48,3,3,2,-3],
   [87,92,93,86,36,3,3,3,6],
   [82,93,91,87,51,3,4,2,-4],
   [69,90,89,80,39,4,4,2,-9],
   [75,91,90,76,37,5,5,1,-11],
   [83,91,90,78,27,4,4,4,-12],
   [80,91,90,76,38,3,3,14,5],
   [86,95,95,77,32,4,4,3,-5],
   [88,96,97,86,42,7,7,3,-5],
   [91,97,97,84,30,5,6,6,-5],
   [87,97,96,86,44,4,4,4,-7],
   [88,97,97,85,46,3,3,3,-6],
   [90,98,97,83,65,4,3,2,-6],
   [90,99,98,89,53,5,4,1,-6],
   [91,99,99,86,63,5,4,2,-8],
   [92,99,99,86,66,5,5,3,-6],
   [90,98,97,88,57,6,6,4,-7],
   [92,98,96,86,56,6,6,3,-6],
   [94,100,98,81,63,5,5,2,-9],
   [90,100,97,81,51,4,5,3,-8],
   [91,99,96,79,44,5,6,4,-9],
   [91,98,96,79,45,6,6,4,-5],
   [88,96,96,85,56,7,7,5,-4],
   [87,94,91,82,65,5,5,7,-5],
   [83,90,89,77,50,5,6,5,-3],
   [78,89,89,72,40,6,7,7,-5],
   [77,89,87,72,21,7,8,6,-3],
   [90,93,92,84,23,5,6,5,-4],
   [88,94,91,86,47,4,5,3,-5],
   [87,95,92,89,46,5,5,3,-7],
   [89,93,92,88,45,9,6,3,-4],
   [88,93,93,86,53,6,6,4,-8],
   [85,93,92,87,71,6,6,3,-6],
   [87,92,90,75,51,7,5,1,-5],
   [88,91,90,81,40,7,6,4,-3],
   [88,93,93,78,55,6,6,5,-6],
   [88,95,93,80,37,5,6,4,-5],
   [92,94,93,84,39,4,4,3,-3],
   [92,95,94,86,28,4,4,2,-8],
   [91,95,93,80,55,9,5,4,-5],
   [90,92,91,66,48,5,5,3,-7],
   [93,94,93,81,54,6,4,2,-5],
   [96,98,97,85,58,14,3,3,0],
   [97,98,98,93,56,6,4,4,3],
   [98,98,98,92,71,10,4,4,3],
   [99,100,101,95,55,4,4,4,3]
  ],
  [
   [-6,-8,-9,-4,72,88,87,88,84],
   [-6,-6,-7,-7,80,88,86,90,78],
   [-8,-6,-6,-5,66,85,85,84,78],
   [-10,-8,-6,-7,57,79,83,83,67],
   [-8,-6,-8,-1,37,75,80,79,68],
   [-10,-6,-6,-5,33,74,80,79,73],
   [-11,-5,-8,-6,52,77,82,81,73],
   [-11,-8,-7,-3,51,78,82,81,63],
   [-10,-6,-5,-7,45,76,80,80,60],
   [-9,-6,-6,-5,16,73,78,80,67],
   [-9,-7,-6,-5,33,78,80,80,68],
   [-10,-6,-7,-7,57,79,81,80,70],
   [-10,-5,-7,-2,59,82,81,81,72],
   [-9,-4,-6,-4,65,83,84,83,75],
   [-12,-6,-6,-3,66,82,82,80,76],
   [-11,-6,-4,-5,54,79,79,77,69],
   [-6,-5,-8,-7,46,81,82,80,62],
   [-8,-6,-9,-7,47,81,82,79,66],
   [-8,-6,-4,-3,56,78,81,80,64],
   [-8,-7,-3,-6,28,74,81,80,61],
   [-9,-6,-7,-5,49,70,81,84,61],
   [-10,-6,-6,-2,39,75,82,78,58],
   [-9,-6,-5,-2,48,80,84,84,66],
   [-9,-6,-4,-2,47,82,93,93,71],
   [-9,-4,-6,-3,54,84,89,97,79],
   [-7,-6,-8,-3,53,82,89,88,75],
   [-7,-7,-7,-4,56,85,89,90,72],
   [-8,-2,-5,-4,53,86,87,89,80],
   [-6,-1,-3,-4,62,83,86,92,81],
   [-8,-4,-5,-2,58,84,87,92,76],
   [-8,-5,-4,2,60,84,87,90,73],
   [-6,-5,-5,3,55,82,90,90,69],
   [-6,-5,-7,1,51,82,89,89,72],
   [-9,-5,-8,-6,63,84,88,88,74],
   [-9,-7,-8,-4,60,85,92,87,74],
   [-9,-7,-7,-5,57,85,89,88,77],
   [-8,-6,-6,-5,56,85,89,92,78],
   [-11,-4,-4,-4,54,84,88,87,76],
   [-9,-5,-4,-3,47,79,84,81,67],
   [-9,-5,-5,-3,51,75,81,79,60],
   [-7,-5,-5,-4,40,76,82,79,59],
   [-9,-6,-4,-2,34,77,82,85,58],
   [-7,-3,-4,-2,38,79,83,84,69],
   [-6,-4,-6,-4,59,82,90,89,75],
   [-7,-4,-5,-4,39,82,88,84,68],
   [-7,-3,-3,2,61,81,85,83,66],
   [-11,-3,-4,-3,61,83,85,84,71],
   [-11,-5,-3,16,67,83,86,85,75],
   [-9,-6,-5,-2,69,82,86,84,74],
   [-9,-3,-3,3,39,81,84,83,76],
   [-9,-4,-2,6,55,84,85,83,67],
   [-12,-3,-2,-3,62,85,86,84,74],
   [-7,-4,-4,-4,47,85,86,85,67],
   [-7,-4,-4,-4,65,85,85,84,63],
   [-6,-3,-2,30,67,81,83,82,60],
   [-6,-2,-2,1,31,81,82,82,68],
   [-6,-3,-2,0,59,83,86,88,77],
   [-6,-5,-5,-2,79,88,91,92,78],
   [-5,-4,-3,-1,82,90,91,92,82],
   [-5,-4,2,14,85,90,90,90,79],
   [-5,-3,0,14,84,92,94,96,81]
  ]
 ]
 // 平均化する前の点群から、縦材断面を左右独立に集計。側柱と奥行きのある見込みを接続。
 for(let side=0;side<2;side++){
  const col=columns[side],l=side?.638:-.818,r=side?.818:-.638,rows=mobile?30:60
  const column=(i,j)=>[lerp(l,r,i),lerp(.29,1.753,j),.037+.001*col[Math.round(j*60)][Math.round(i*8)]]
  patch(8,rows,column,chestnut,0)
  // 上下に集中する横帯と、柱身の周囲へ折り返す段。側柱の実測端より外へ膨らませない。
  closeWork(()=>{
   const sign=side?1:-1
   const bands=[[.31,.35],[.359,.389],[.4,.43],[.453,.478],[.50,.53],[.557,.591],[.62,.651],[.68,.709],
     [1.29,1.314],[1.327,1.354],[1.367,1.389],[1.409,1.435],[1.464,1.49],[1.52,1.546],[1.575,1.60],[1.63,1.666],[1.709,1.747]]
   for(const [b,h] of bands){
    const n=mobile?3:5,rows=mobile?3:5
    patch(n,rows,(i,t)=>{
     const y=lerp(b,h,t),u=side?.48+i*.52:.52-i*.52
     const x=lerp(l,r,u)
     const z=column(u,(y-.29)/1.463)[2]
     return [x,y,z-.004+.012*Math.min(1,sin(pi*t)*1.4)]
    },0x865136,7)
   }
   // 内側の縦の見切りと腰の細い縁。
   for(const u of [.65,.69]){
    trim(sign*u-.006,sign*u+.006,.305,1.722,.029,.048,brown,true,true)
   }
  })
  for(const t of [0,1]){
   const outer=t===side
   patch(1,rows,(a,b)=>{
    const [x,y,z]=column(t,b)
    return [x,y,lerp(outer?-.301:back,z,a)]
   },outer?brown:0x9b0d1d,outer?0:8,outer?.83:.72)
  }
 }
 // 上下の框。口縁から背面まで連続する見込み。
 function rail(b,h,top){
  const f=top?[.038,.041,.033,.04,.038,.034]:[.038,.036,.028,.034,.032,.038]
  const row=[0,.085,.16,.78,.91,1]
  for(let i=0;i<5;i++){
   const y=lerp(b,h,row[i]),w=lerp(b,h,row[i+1])
   quad([-.638,y,f[i]],[.638,y,f[i]],[.638,w,f[i+1]],[-.638,w,f[i+1]],i===1||i===3?edge:brown)
  }
  const y=top?b:h
  quad([-.638,y,back],[.638,y,back],[.638,y,.038],[-.638,y,.038],top?brown:0x961623,top?0:8,top?.59:.94)
 }
 rail(.29,.386,false);rail(1.644,1.753,true)
 // 庇先の中央と左右の実測張り出し。帯の上ほど通路側にせり出す。
 const ledge=[69,90,113,132,135,136,135,129,109,79,60,47,50,68,70,59,45,47,65,85,111,131,155,160,145,124,100,75,52,41,46,67,69,55,44,43,59,83,110,129,129,129,128,119,90,66,45]
 const ledgeProfile=[[1.753,-.024],[1.775,-.012],[1.786,-.014],[1.792,-.007],[1.837,.001],[1.847,.008],[1.871,.01]]
 const cap=(a,b)=>{
  const i=Math.round(a*(ledge.length-1)),[y,v]=ledgeProfile[Math.round(6*b)]
  return [lerp(-1.015,1.014,a),y,.037+.001*ledge[i]+v-(Math.abs(i-23)<=1?.031:0)]
 }
 patch(46,6,cap,chestnut,0)
 for(const t of [0,1]){
  patch(46,1,(a,b)=>{const [x,y,d]=cap(a,t);return [x,y,lerp(-.301,d,b)]},brown,0,t?1:.57)
  patch(1,6,(a,b)=>{const [x,y,d]=cap(t,b);return [x,y,lerp(-.301,d,a)]},brown,0,.75)
 }
 // 台輪は中央に隙間を残し、両端の脚を地面まで下ろす。
 const foot=[[.103,.15],[.119,.168],[.139,.186],[.171,.194],[.215,.193],[.254,.179],[.27,.154],[.29,.15]]
 const lipAt=(b)=>foot[Math.round(7*b)]
 patch(24,7,(a,b)=>{const [y,d]=lipAt(b);return [lerp(-.898,.898,a),y,d-((b>0&&b<1&&Math.abs(a-.5)<.045)?.028:0)]},chestnut,0)
 for(const t of [0,1]){
  const x=t?.898:-.898
  patch(1,7,(a,b)=>{const [y,d]=lipAt(b);return [x,y,lerp(-.301,d,a)]},brown,0,.77)
  const y=t?.29:.103
  quad([-.898,y,-.301],[.898,y,-.301],[.898,y,.15],[-.898,y,.15],brown,0,t?.93:.54)
  const l=t?.72:-.898,r=t?.898:-.72
  trim(l+.001,r-.001,.01,.103,-.30,.19,brown,false,false)
  trim(l+.004,r-.004,.103,.232,.141,.205,brown,false,true)
 }
 // 木彫の斜めの稜。下の台輪は中央の起伏に沿い、枠の細い帯は反対方向の筋と交差する。
 const zOn=(y,profile)=>{
   let i=1
   while(i<profile.length-1&&profile[i][0]<y)i++
   const [a,p]=profile[i-1],[b,q]=profile[i]
   return lerp(p,q,(y-a)/(b-a))
  }
 // 木枠。正面実写で追える連続した唐草の稜、上隅と下隅の花、台輪の左右の彫像。
 const wood=0x966143
 function flower(x,y,z,w,h){
  rounds(mobile?16:24,4,(a,j)=>{
   const f=[1,.84,.52,.17][j],r=1-.11*cos(8*a)
   return [x+w*r*f*cos(a),y+h*r*f*sin(a),z+.009*sin(j*pi/3)+.004*cos(a*8)]
  },[shade,wood,chestnut,edge],7,[x,y,z+.009])
 }
 closeWork(()=>{
  for(const top of [true,false]){
   const y=top?1.699:.334
   for(let i=0;i<12;i++){
    const x=(i-5.5)*.106
    for(const s of [-1,1]){
     swirl(x+s*.019,y+s*.009,.043,.045,.036,1.45,wood,7,1,.008,s>0?0:pi)
     if(!mobile)swirl(x+s*.02,y+s*.005,.041,.049,.044,1.10,edge,7,1,.0045,s>0?.27:pi+.27)
    }
   }
  }
  for(const s of [-1,1]){
   for(let i=0;i<11;i++){
    const y=.36+.13*i
    for(const t of [-1,1])swirl(s*(.675+.007*t),y+.022*t,.048,.036,.053,1.38,edge,7,s,.008,t>0?.5*pi:-.5*pi)
   }
   for(const y of [.33,1.702])flower(s*.768,y,.133,.045,.043)
   for(let i=-1;i<=1;i++){
    const u=s*(.768+i*.029)
    if(!mobile)for(let j=0;j<4;j++){
     const h=.828+.092*j
     swirl(u,h,.14,.014,.031,1.08,edge,7,s,.004,.4*pi)
    }
    relief([[u,.788,.128,.002],[u,.83,.129,.009],[u,.975,.126,.012],[u,1.116,.128,.01],[u,1.207,.123,.002]],wood,7)
   }
   flower(s*.77,.604,.135,.037,.039)
  }
  // 台輪の籠目のある円形の飾り。中央と左右の脚上には人物の頭部・胴と腕の輪郭。
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const x=s*(.072+.187*i)
   oval(x,.24,.19,.052,.038,chestnut,11,.014)
   swirl(x,.166,.203,.081,.038,1.01,edge,7,s,.007,.2)
   for(const t of [-1,1])swirl(x+.048*t,.187,.2,.046,.043,1.39,wood,7,t,.008)
  }
  for(const i of [-1,0,1]){
   const x=i*.797,y=.177,z=i?.206:.17
   oval(x,y,z,.041,.049,wood,7,.023)
   oval(x,y+.051,z+.009,.022,.024,wood,7,.024)
   boss(x,y+.055,z+.023,.026,.013,.011,edge,7)
   for(const t of [-1,1]){
    const shape=curve([[.022,.021],[.051,.005],[.079,.021],[.084,.038]])
    relief(shape.map(([u,v])=>[x+u*t,y+v,z+.013,.011]),wood,7)
    if(i)patch(5,5,(a,b)=>[x+t*(.022+.086*b),y+.025+.052*b+a*.035,z+.003+.006*sin(5*pi*a)],wood,7)
   }
  }
  // 台輪の下端に連なる丸い彫りと庇の下の帯。
  if(!mobile)for(let i=-17;i<=17;i++){
   boss(i*.037,.127,.177,.013,.011,.008,wood,7)
   const at=Math.round((i*.055+1.015)*46/2.029)
   boss(i*.055,1.776,.028+.001*ledge[at],.017,.01,.008,chestnut,7)
  }
  for(const y of [1.78,1.848]){
   const edging=ledge.map((v,i)=>[lerp(-1.015,1.014,i/46),y,.037+.001*v+zOn(y,ledgeProfile)-(Math.abs(i-23)<=1?.031:0),.006])
   relief(edging,edge,7)
  }
  for(const i of [8,23,38]){
   const x=lerp(-1.015,1.014,i/46),z=.037+.001*ledge[i]-(i===23?.042:0)
   trim(x-.04,x+.04,1.77,1.869,z-.025,z+.019,chestnut)
   flower(x,1.82,z+.023,.037,.039)
  }
 })
 // 顔と首の連続面。旧額との上下差45mm、壁との前後差37mmを局所補正。
 const cx=-.027,dy=.045,dz=.037
 const sections=c01MaskSections
 const depth=(i,j)=>dz+.001*Math.max(-316,(j===0?sections[1]:sections[j])[i+2])
 function depthAt(x,y){
  let k=1
  while(k<sections.length-1&&sections[k][0]<1000*y)k++
  const v=(y*1000-sections[k-1][0])/(sections[k][0]-sections[k-1][0])
  const d=j=>{
   const f=Math.max(0,Math.min(20,10+10000*(x-cx)/sections[j][1])),i=Math.min(19,Math.floor(f))
   return lerp(depth(i,j),depth(i+1,j),f-i)
  }
  return lerp(d(k-1),d(k),Math.min(1,Math.max(0,v)))
 }
 // 口の隅から顎にかけて赤い縁の輪郭で開口を切る。鼻先・顎先・首の測量断面は保持する。
 // 幅は赤い鬣を除いた金の輪郭から採る。鼻・頬・首の中央は測量位置を動かさない。
 const widths=[320,316,294,260,238,217,192,181,179,192,219,237,249,254,257,259,259,256,249,242,236,232,228,225,222,219,213,202,191,170,133,92,51,24]
 // 口角から眼下の頬までの測量値を平滑化。口の縁に向かう長い斜面を分割する。
 function cheek(x,y,z){
  const u=Math.abs(x-cx),v=Math.min(1,Math.max(0,(y-.79)/.18))
  const w=Math.min(1,Math.max(0,(u-.057)/.072))*Math.min(1,Math.max(0,(1.07-y)/.10),Math.max(0,(y-.71)/.095))
  const a=u/(.258-.027*v)
  return lerp(z,-.018-.012*v-(.153+.015*v)*a*a*a,w*.93)
 }
 function skin(i,j){
  const row=sections[j],f=(i-10)/10
  const k=widths[j]??row[1]
  const x=cx+f*.001*(row[1]+(k-row[1])*f*f)
  const y=.001*row[0]
  let z=depth(i,j)
  if(Math.abs(f)>.38&&j>=7&&j<29){
   const side=Math.min(1,(Math.abs(f)-.38)/.6)
   const smooth=(depth(i,j-1)+2*z+depth(i,j+1))*.25
   z=lerp(z,smooth,side*.88)
  }
  return [x,y+dy,cheek(x,y,z)]
 }
 const head=[]
 for(let j=0;j<sections.length;j++){
  const row=[];head.push(row)
  for(let i=0;i<=20;i++){
   if(j>10&&j<21&&i>1&&i<19)continue
   const a=skin(i,j),rim=Math.abs(i-10)/10
   row[i]=dot(a,gold,13,(1-.26*rim**3)*(j===7?.74:j===6?.85:1))
   if(!i||!j||(j>10&&j<=21&&i>1&&i<=19))continue
   if(j<3||j>7)pair(head[j-1][i-1],head[j-1][i],row[i],row[i-1])
  }
 }
 // 首の帯状の面を置き換え、3本の横段を左右端まで途切れさせない。くびれは元断面のまま。
 for(let j=3;j<=7;j++){
  const steps=mobile?5:8
  let prev=head[j-1]
  for(let k=1;k<=steps;k++){
   const f=k/steps,row=k===steps?head[j]:[]
   for(let i=0;i<=20;i++){
    if(k<steps){
     const a=skin(i,j-1),b=skin(i,j),t=(i-10)/10,x=lerp(a[0],b[0],f),y=lerp(a[1],b[1],f)
     const sy=y-dy-.006*t*t
     let relief=0,shade=1
     for(const level of [.464,.522,.562]){
      const h=(sy-level)/.008
      relief+=.004*Math.exp(-h*h)-.002*Math.exp(-((h+1.05)**2))
      shade-=.21*Math.exp(-((h+1.15)**2))
     }
     row[i]=dot([x,y,lerp(a[2],b[2],f)+relief*(1-t*t)],gold,13,shade*(1-.28*Math.abs(t)**3))
    }
    if(i)pair(prev[i-1],prev[i],row[i],row[i-1])
   }
   prev=row
  }
 }
 const recess=([x,y])=>[x,y,back]
 function turn(a,b){quad(a,b,recess(b),recess(a),ochre,1,.64)}
 for(const i of [0,20])for(let j=1;j<head.length;j++)turn(skin(i,j-1),skin(i,j))
 for(const j of [0,head.length-1])for(let i=1;i<=20;i++)turn(skin(i-1,j),skin(i,j))
 // 上下唇の間は面を抜く。口腔の奥は観測できた陰の範囲で止める。
 // 朱の輪郭と唐草の金縁。実写の上唇のくぼみ、丸い口角と中央の反りを分ける。
 const rim=[],outer=[],red=[],inside=[]
 const lerpPoint=(a,b,q)=>a.map((v,i)=>lerp(v,b[i],q))
 function addLip(n,edge,r0,r1,r2){
  const lines=[r0,r1,r2].map(p=>curve(p,6))
  for(let j=0;j<n;j++){
   rim.push(edge(j))
   const f=j/n
   for(let i=0;i<3;i++){
    const line=lines[i],u=f*(line.length-1),l=Math.floor(u)
    const [x,y]=lerpPoint(line[l],line[l+1],u-l)
    const a=Xp(x),b=Yp(y),dx=Math.abs(a-cx)
    const z=i===0?Math.max(-.079,Math.min(-.010,depthAt(a,b-dy)))-.002:
     (i===1?-.003:-.014)-dx*dx*1.22
    const loop=i===0?outer:i===1?red:inside
    loop.push([a,b,i===0?cheek(a,b-dy,z):z])
   }
  }
 }
 addLip(18,i=>head[10][i+1],
  [[519,494],[536,513],[557,513],[590,503],[611,501],[642,503],[669,512],[686,508],[697,491]],
  [[538,485],[547,496],[566,493],[588,490],[610,490],[635,490],[654,491],[674,493],[681,484]],
  [[545,475],[549,484],[567,484],[588,483],[610,483],[633,482],[652,485],[668,484],[673,475]])
 addLip(11,i=>head[i+10][19],
  [[697,491],[694,464],[685,437],[673,416],[653,407]],
  [[681,484],[678,463],[668,438],[661,425],[650,419]],
  [[673,475],[668,463],[659,446],[652,434],[647,430]])
 addLip(18,i=>head[21][19-i],
  [[653,407],[640,408],[631,411],[620,415],[609,416],[596,413],[582,409],[569,407],[554,409]],
  [[650,419],[639,420],[631,426],[621,428],[609,430],[596,429],[584,425],[574,421],[565,420]],
  [[647,430],[639,433],[631,434],[620,435],[609,435],[598,435],[588,434],[577,432],[568,431]])
 addLip(11,i=>head[21-i][1],
  [[554,409],[539,417],[527,441],[521,472],[519,494]],
  [[565,420],[553,426],[544,447],[536,475],[538,485]],
  [[568,431],[562,440],[555,454],[549,468],[546,476]])
 for(let i=0;i<red.length;i++)red[i]=lerpPoint(red[i],inside[i],.32)
 const mouthCenter=dot([cx,Yp(458),-.082],0x170d0b,4)
 const lipBack=inside.map(([x,y,z])=>[lerp(x,cx,.12),lerp(y,Yp(457),.12),z-.043])
 // 口縁と眼下の間を測量断面で補間する。両端の頂点を共有し、一枚の曲面に保つ。
 let prevLip=rim
 const cutsLip=mobile?4:7
 for(let j=1;j<=cutsLip;j++){
  const f=j/cutsLip
  const next=outer.map((v,i)=>{
   const k=rim[i],dx=pos[3*k]-X,dz=pos[k*3+2]-Z
   const a=[dx*c-dz*s,pos[3*k+1],dx*s+dz*c]
   const p=lerpPoint(a,v,f)
   const map=b=>cheek(b[0],b[1]-dy,depthAt(b[0],b[1]-dy))
   if(j<cutsLip){
    const u=Math.min(1,Math.max(0,(Math.abs(p[0]-cx)-.062)/.061))
    p[2]+=u*(map(p)-lerp(map(a),map(v),f))
   }
   return dot(p,gold,13,lerp(uv[2*k+1],1,f))
  })
  for(let i=0;i<rim.length;i++){
   const t=(i+1)%rim.length
   pair(prevLip[i],prevLip[t],next[t],next[i])
  }
  prevLip=next
 }
 for(let i=0;i<rim.length;i++){
  const j=(i+1)%rim.length
  const a=inside[i],b=inside[j],c=lipBack[i],d=lipBack[j]
  quad(a,b,d,c,0x180807,4,.68)
  index.push(mouthCenter,dot(c,0x150809,4),dot(d,0x150809,4))
 }
 for(const [a,b,t,k,d] of [[outer,red,9,0xe59334,.012],[red,inside,10,0xe85220,.004]]){
  const rows=mobile?3:5
  rounds(a.length,rows+1,(theta,j)=>{
   const i=Math.round(theta*a.length/(2*pi)),pt=lerpPoint(a[i],b[i],j/rows)
   pt[2]+=d*sin(pi*j/rows);return pt
  },Array(rows+1).fill(k),t)
 }
 const ivory=0xfff9e7
 // 短い前歯と上下の牙。上の中央は金具を避ける。
 for(const sign of [-1,1]){
  for(const top of [true,false]){
   const x=Xp(610+sign*(top?34:37)),y=Yp(top?432:482)
   const layers=top?[[0,.015],[.009,.0205],[.020,.019],[.041,.014],[.061,.007],[.072,.001]]:
    [[0,.018],[.016,.014],[.036,.008],[.050,.001]]
   const tooth=(a,b)=>{
    const [h,r]=layers[Math.round(b*(layers.length-1))]
    return [x-sign*(top?.014:.01)*sin(b*pi*.72)+r*cos(a*2*pi),y+(top?-h:h),-.018+.016*sin(1.72*b)+.65*r*sin(a*2*pi)]
   }
   const n=mobile?8:12
   patch(n,layers.length-1,tooth,ivory,5)
   lid(tooth,n,0,ivory,5);lid(tooth,n,1,ivory,5)
  }
 }
 for(const top of [true,false])for(let i=0;i<(top?5:6);i++){
  const dx=(i-(top?2:2.5))*(top?.024:.023)
  const y=Yp(top?441:477)+dx*dx*(top?.9:-1.24)
  patch(4,2,(s,t)=>[cx+.005+dx+(s-.5)* .022,y+(t-.5)*(top?.019:.017),-.006+.003*sin(pi*s)-dx*dx],ivory,5)
 }
 // 矩形の歯列の中央に見える輪と下がり。写真で読める表側のみ。
 const pin=Xp(611)
 relief([[pin,Yp(444),-.002,.008],[pin,Yp(464),-.01,.008]],gold)
 oval(pin,Yp(443),-.005,.012,.012,polish)
 oval(pin,Yp(443),.002,.008,.008,0x2a0d09,4,.002)
 patch(10,4,(a,b)=>[pin+.048*(2*a-1)*(.12+.88*b),Yp(462+14*b),-.018+.017*sin(pi*a)-.002*b],gold)
 // 瞳は虹彩と黒い芯を分離。両目の白目の内隅は下がり、上まぶたは弓形。
 const brownInk=0x5d2e1d,ink=0x411c16
 function eye(px,py,sign){
  const third=!sign,n=mobile?20:32,x=Xp(px),y=Yp(py)
  const lens=(a,j)=>{
   const [r,z]=[[1.10,-.004],[1.03,.003],[.98,.006],[.922,.009],[.862,.010],[.54,.014],[.15,.017]][j]
   const u=cos(a),v=sin(a),dx=third?14.3*u*(1-.065*v*v):22.4*u*(1-.092*v*v)
   const yy=third?18.1*v*(1-.28*Math.abs(u)):14.5*v*(1-.16*Math.abs(u))+.154*sign*dx-.66*u*u
   const a0=x+dx*r/421,b=y+yy*r/421
   return [a0,b,cheek(a0,b-dy,depthAt(a0,b-dy))+z]
  }
  rounds(n,4,lens,[ochre,rust,ink,brownInk],10)
  rounds(n,4,(a,j)=>lens(a,j+3),[ink,ivory,ivory,ivory],5,[x,y,cheek(x,y-dy,depthAt(x,y-dy))+.018])
  const colors=[0x3e2623,0x463334,0xa54820,0xc95923,0x5a2f27,0x322226]
  const rads=[1,.86,.77,.66,.58,.51]
  rounds(n,6,(a,j)=>{
   const r=rads[j]*(third?.0193:.0227),X=x+r*cos(a),Y=y+r*sin(a)
   return [X,Y,cheek(X,Y-dy,depthAt(X,Y-dy))+.019+.00084*j]
  },colors,6,[x,y,depthAt(x,y-dy)+.024])
  closeWork(()=>oval(x-.003,y+.004,cheek(x,y-dy,depthAt(x,y-dy))+.025,.003,.003,ivory,5,.001))
 }
 const rust=0xc0420a
 eye(569,386,-1);eye(649,385,1);eye(608,338,0)
 for(const s of [-1,1]){
  // 眉の外端は約26mm幅の折返しを経てこめかみへ。内端は額へ巻く。
  const brow=curve([[14,366,3],[24,364,7],[37,358,11],[52,358,12],[67,359,12],[78,353,7],[79,346,.45]],mobile?3:5)
  const arch=(a,b)=>{
   const [p,q,r]=brow[Math.round((brow.length-1)*a)]
   const x=Xp(609+s*(p-b*5.3)),y=Yp(q+(b*2-1)*r)
   return [x,y,depthAt(x,y-dy)+.002+.009*sin(pi*b)]
  }
  patch(brow.length-1,5,arch,0xe5650f,9)
  for(const t of [0,1]){
   const path=brow.map((w,i)=>[...arch(i/(brow.length-1),t),.0025])
   relief(path,0xbe420d,10)
  }
  const x=Xp(609+s*17),y=Yp(367)
  swirl(x,y,depthAt(x,y-dy)+.006,.017,.016,-1.1,rust,10,s,.0047)
  // 両側の鼻翼は顔の曲率に合わせ、朱色の鼻孔を下側へ入れる。
  const lobe=(a,j)=>{
   const [r,d]=[[1.10,-.009],[.96,.003],[.77,.013],[.42,.017],[.16,.019]][j]
   const x=Xp(609+s*(19+r*13*cos(a))),y=Yp(412-9*r*sin(a))
   return [x,y,Math.min(.015,depthAt(x,y-dy)+d)]
  }
  rounds(mobile?12:20,5,lobe,[ochre,gold,polish,gold,gold],1,[Xp(609+19*s),Yp(410),.005])
  oval(Xp(609+s*21),Yp(413),.013,.014,.0075,0xc74510,10,.004)
 }
 const nose=curve([[374,13,-.043],[389,14,-.023],[401,16,.013],[408,17,.023],[417,13,.020],[421,9,.006],[423,4,-.009]],3)
 patch(14,nose.length-1,(a,b)=>{
  const [y,w,z]=nose[Math.round((nose.length-1)*b)],u=2*a-1
  const x=Xp(609+w*u),h=Yp(y)
  return [x,h,lerp(z,depthAt(x,h-dy)-.005,u*u)]
 },gold)
 // 首の斜めの金の筋。前面に見える二本の縁を別に採る。
 const knot=curve([[614,574,5],[609,594,8],[599,607,7],[572,616,6],[552,633,1]])
 for(const off of [-1,1])relief(knot.map(([u,v,w])=>{
  const x=Xp(u+off*w*.43),y=Yp(v)
  return [x,y,depthAt(x,y-dy)+.006,.0017+w/590]
 }),polish,1,.75)
 // 金の冠。中央から外側へ緑3、赤6の飾りと金の浮彫を正面実写から配置。
 const ornaments=[
  [470,356,458,315,22,-.20],[495,310,483,269,23,-.187],[528,270,520,229,23,-.18],
  [558,245,552,222,15,-.173],[599,248,596,197,29,-.152],[642,237,648,215,15,-.179],
  [672,266,684,225,23,-.187],[710,305,724,266,23,-.20],[734,347,744,308,22,-.22]]
 for(const [i,[px,py,tx,ty,w,z]] of ornaments.entries()){
  const x=Xp(px),y=Yp(py),L=py-ty,n=mobile?16:24
  const petal=(a,j)=>{
   const t=sin(a),h=t>0?t*.59+.41*t**7:t*(w<19?1.83:.82)
   const [r,d]=[[.96,back-.002],[1,z-.025],[.96,z-.008],[.91,z+.002],[.79,z],[.55,z+.004],[.31,z+.006]][j]
   const u=cos(a)*w*(1-.13*t-.43*Math.max(t,0)**5)
   return [Xp(px+r*(u+(tx-px)*h)),Yp(py-r*h*L),d+(j>3?.003*cos(a*12):0)]
  }
  rounds(n,7,petal,[ochre,gold,ochre,polish,gold,polish,ochre],1,[x,y,z+.008])
  const r=w/1570
  oval(x,y,z+.007,r*1.1,r*1.13,ochre)
  oval(x,y,z+.012,r*.84,r, i>=3&&i<=5?0x058b78:0xd83a17,10)
  closeWork(()=>{
   for(let j=0;j<12;j++){
    const a=j*pi/6,p=[]
    for(const [v,t] of [[.37,.002],[.56,.0035],[.76,.001]]){
     const h=sin(a)*v
     p.push([x+w*.00224*v*cos(a)+.002*(tx-px)*h,y+w*.00215*h,z+.008,t])
    }
    relief(p,j%2?polish:ochre,1)
   }
   for(const sign of [-1,1])swirl(x+sign*w*.00075+(tx-px)*.00087,y+.00093*L,z+.007,w*.00062,.00038*L,1,ochre,1,sign,.0028,.37)
  })
 }
 const headband=curve([[463,422,-.192],[476,365,-.178],[509,338,-.150],[538,302,-.128],[579,288,-.124],
  [607,284,-.117],[639,285,-.123],[667,296,-.146],[693,330,-.16],[730,368,-.183],[751,414,-.212]],mobile?2:4)
 for(const a of [-1,0,1]){
  const pts=headband.map(([p,q,z],j)=>{
   const near=headband[Math.max(0,j-1)],far=headband[Math.min(j+1,headband.length-1)]
   const u=far[0]-near[0],v=far[1]-near[1],f=10*a/Math.hypot(u,v)
   return [Xp(p-v*f),Yp(q+u*f),z+(a?.009:0),a?.0045:.026]
  })
  cord(pts,a?0xa96711:gold,1,a?1:.72)
 }
 // 額上の小像、帯上の四つの小さな頭飾り、赤地右上の同じ形。
 for(const [x,y,z] of [[509,338,-.13],[538,302,-.107],[667,296,-.122],[694,330,-.135],[680,207,-.23]]){
  oval(Xp(x),Yp(y),z,.024,.027,gold,1,.016)
  closeWork(()=>{
   for(const s of [-1,1])oval(Xp(x+s*4),Yp(y+s*(610-x)*.014),z+.016,.006,.008,0xa3420b,10,.002)
   relief([[Xp(x-8),Yp(y+11-(610-x)*.03),z+.012,.003],[Xp(x),Yp(y+12),z+.013,.005],[Xp(x+7),Yp(y+11+(610-x)*.03),z+.012,.003]],0xffe7af,5)
  })
 }
 const small=Xp(601)
 oval(small,Yp(278),-.125,.043,.061,gold,1,.045)
 closeWork(()=>{
  for(const s of [-1,1]){
   relief([[small+s*.004,Yp(274),-.078,.001],[small+s*.014,Yp(272),-.079,.003],[small+s*.024,Yp(272),-.087,.001]],brownInk,10)
   relief([[small+s*.004,Yp(269),-.078,.001],[small+s*.017,Yp(266),-.08,.002],[small+s*.025,Yp(267),-.087,.001]],ochre,10)
   swirl(small+s*.045,Yp(289),-.122,.017,.02,1,polish,1,s,.005)
  }
  oval(small,Yp(279),-.08,.005,.011,polish)
  oval(small,Yp(287),-.081,.011,.003,rust,10,.002)
  for(let i=-2;i<=2;i++)relief([[small+i*.012,Yp(264),-.09,.009],[small+i*.014,Yp(243+Math.abs(i)*5),-.11,.001]],polish)
  const crescent=[]
  for(let i=0;i<=12;i++){
   const a=pi*(.95+i/10)
   crescent.push([Xp(483+13*cos(a)),Yp(222-13*sin(a)),-.235,.001+.007*sin(pi*i/12)])
  }
  relief(crescent,polish)
 })
 // 耳の内側は渦を一筆で引かず、折れ返る縁の内側を窪ませる。
 for(const s of [-1,1]){
  const left=s<0,z=left?-.159:-.178
  const pt=(u,y)=>[Xp(608+s*u),Yp(y-(left?0:7))]
  const outline=curve([[106,380,24],[116,390,28],[118,424,23],[124,448,17],[143,486,16]],3)
  cord(outline.map(([u,y,r])=>[...pt(u,y),z-(y-385)*.00049,r/421]),gold,1,.61)
  const ridge=curve([[101,415,1],[99,395,4],[104,381,5],[117,379,5],[126,394,4],[122,414,4],[122,430,4],[116,438,2],[112,431,2]])
  relief(ridge.map(([u,y,r])=>[...pt(u,y),z+.036-(y-385)*.00049,r/578]),ochre)
  closeWork(()=>relief(ridge.map(([u,y,r])=>[...pt(u-4,y-3),z+.039-(y-385)*.00049,r/474]),polish))
  const [x,y]=pt(150,496),d=left?-.193:-.218
  rounds(mobile?14:24,6,(a,j)=>{
   const [r,t]=[[.053,back-.003],[.061,d-.02],[.058,d],[.05,d+.004],[.038,d-.003],[.023,d+.003]][j]
   const f=Math.max(0,cos(a+.66))**8
   return [x+s*r*(1.14*cos(a)+.82*f),y+r*(1.08*sin(a)-.41*f),t]
  },[ochre,gold,polish,gold,ochre,gold],1,[x,y,d+.004])
  swirl(x,y,d+.006,.053,.053,1.37,polish,1,s,.007,-.58)
  // 耳の後ろで上向きに巻く朱と金の飾り
  const wing=curve([[142,437,10],[154,451,14],[167,439,15],[162,417,16],[177,407,13],[185,390,2]])
  cord(wing.map(([u,v,w])=>[...pt(u,v),z-.061,w/421]),0xb5250b,10,.57)
  closeWork(()=>{
   relief(wing.map(([u,v,w])=>[...pt(u,v),z-.043,w/1410]),polish)
   const [a,b]=pt(157,441)
   swirl(a,b,z-.041,.026,.026,1.22,polish,1,s,.005)
   for(let k=0;k<3;k++){
    const [e,f]=pt(165+4*k,427-12*k)
    swirl(e,f,z-.039,.016,.017,1.12,polish,1,s,.004,-.7)
   }
   for(let j=0;j<9;j++){
    const a=j*pi/6+1.8
    relief([[x+s*.02*cos(a),y+.02*sin(a),d+.01,.002],[x+s*.036*cos(a+.33),y+.036*sin(a+.33),d+.012,.005]],gold)
   }
  })
 }
 // 遠くでは目地の起伏と彫りの細部を省く。窓の開口、像と外枠は同じ索引群を使う。
 // [細部・至近用の壁][共通の造形][遠方用の壁]のどちらか一続きの範囲だけを出す。
 const firstCommon=details.length+nearWall
 const fullIndex=details.concat(index)
 const nearCount=fullIndex.length
 for(const [l,r,b,h] of [[-3.8849,4.0186,-.026,.1025],[-3.8849,-2.3275,.1025,2.4764],
   [-1.4324,1.5294,.1025,2.4764],[2.4249,4.0186,.1025,2.4764],[-3.8849,4.0186,2.4764,4.822]]){
  quad([l,b,wallD(l)],[r,b,wallD(r)],[r,h,wallD(r)],[l,h,wallD(l)],clay[3],2)
 }
 // 遠景の赤地は同じ頂点のうち縦横の輪郭だけを粗くたどる。
 const sy=mobile?2:5
 const panelLow=W/4*(H/sy)*2
 for(let h=0;h<H;h+=sy)for(let w=0;w<W;w+=4){
  const a=panelStart+h*(W+1)+w,b=a+sy*(W+1)
  pair(a,a+4,b+4,b)
 }
 for(let i=nearCount-details.length;i<index.length;i++)fullIndex.push(index[i])
 const farCount=fullIndex.length-firstCommon
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(fullIndex)
 geo.setDrawRange(0,nearCount)
 geo.computeVertexNormals()
 const N=geo.attributes.normal
 // 反射が測量断面の三角形ごとに途切れないよう、頬から額の法線を同じ面の隣点と平均する。
 for(let pass=0;pass<2;pass++){
  const pending=[]
  for(let j=9;j<head.length-1;j++)for(let i=1;i<20;i++){
   const k=head[j][i]
   if(k===undefined||Math.abs(i-10)<=2&&(j>=18&&j<=22))continue
   const n=new T.Vector3().fromBufferAttribute(N,k).multiplyScalar(2)
   for(const id of [head[j][i-1],head[j][i+1],head[j-1][i],head[j+1][i]]){
    if(id!==undefined)n.add(new T.Vector3().fromBufferAttribute(N,id))
   }
   pending.push([k,n.normalize()])
  }
  for(const [id,n] of pending)N.setXYZ(id,n.x,n.y,n.z)
 }
 geo.computeBoundingSphere()
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{...light.uniforms},
  vertexShader:vert,fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
   if(dot(n,v)<0.)n=-n;
   vec2 q=P.xz-vec2(228.979019,-189.999123);
   float u=dot(q,vec2(-.590408517,-.807104568)),h=P.y;
   float k=floor(U.x+.5),dim=max(after,night);
   vec3 base=col;
   float ao=U.y;
   if(k==2.){
    float row=(h-.027)/.0652;
    vec2 cell=fract(vec2((u-.071)/.254-.5*mod(floor(row),2.),row));
    vec2 margin=min(cell,1.-cell)*vec2(.254,.0652);
    float dist=min(margin.x,margin.y);
    float aa=max(.00035,.5*max(fwidth(u),fwidth(h)));
    float mortar=1.-smoothstep(.004-aa,.004+aa,dist);
    // 624-1。顔の周りの煉瓦も、隣の棟と同じ赤茶、灰茶、焦げ茶が一枚ごとに混じる。
    float lot=fract(sin(dot(floor(vec2((u-.071)/.254-.5*mod(floor(row),2.),row)),vec2(4.278,56.119)))*891.57);
    base=mix(mix(vec3(.672,.578,.517),vec3(.628,.548,.494),smoothstep(.3,.62,lot)),vec3(.492,.42,.382),smoothstep(.79,.85,lot))*(.93+.14*fract(lot*37.7));
    base=mix(base,vec3(.665,.60,.558),mix(mortar,.15,smoothstep(.005,.022,aa)));
    float distant=smoothstep(23.,32.,length(cameraPosition-vec3(228.979,1.02,-189.999)));
    base=mix(base,vec3(.632,.55,.495),distant*smoothstep(.01,.03,aa));
    float frame=max(abs(u)-.83,max(h-1.88,.03-h));
    float win=max(abs(abs(u-.082)-1.97)-.55,abs(h-3.335)-.35);
    ao*=1.-.34*exp(-13.*max(0.,min(frame,win)));
    ao*=.72+.28*smoothstep(.0,.24,h);
   }else if(k==3.){
    float inset=max(abs(u)/.638,abs(h-1.015)/.629);
    ao*=.73+.36*smoothstep(.23,.48,length(vec2(u,(h-1.)*.78)));
    ao*=1.-.21*smoothstep(.78,1.,inset);
   }else if(k==8.){
    float depth=dot(q,vec2(.807104568,-.590408517));
    base=mix(vec3(.75,.054,.062),vec3(.52,.018,.029),smoothstep(-.32,.04,depth));
    ao=.91;
   }else if(k==9.){
    // 朱の地に金の唐草。局所曲面の反復を使い、外部画像を参照しない。
    vec2 a=vec2(abs(u+.024),h)*61.;
    a.x+=.16*sin(4.*a.y)+.36*a.y+.09*sin(3.4*a.x);
    a.y+=.14*sin(3.2*a.x);
    vec2 b=fract(a)-.5;
    float r=length(b);
    float twist=cos(19.*r-atan(b.y,b.x));
    float tendril=smoothstep(-.78,-.18,twist)*(1.-smoothstep(.35,.46,r));
    float branch=1.-smoothstep(.065,.15,abs(b.y-.28*sin(6.283*b.x)));
    float paint=mix(max(tendril,branch),.52,smoothstep(.08,.40,fwidth(h)*43.));
    base=mix(vec3(.77,.227,.027),vec3(1.,.806,.28),paint);
   }else if(k==11.){
    vec2 pat=abs(sin(258.*vec2(h+u,h-u)));
    ao*=.59+.44*smoothstep(.26,.63,min(pat.x,pat.y));
   }else if(k==7.||(k==0.&&abs(u)<1.023&&h<1.89&&min(base.r,base.g)>.108&&max(base.r,base.g)<.64)){
    float v=abs(u)>.63&&h>.30&&h<1.755?u:h;
    float grain=sin(513.*v+2.*sin(21.*u+31.*h))+.62*sin(865.*v+5.*sin(14.*h-7.*u));
    base*=1.+.055*grain*(1.-smoothstep(.002,.009,fwidth(v)));
    ao*=k==7.?mix(.58,1.24,clamp(.47+n.y*.57,0.,1.)):.91;
   }
   if(k==13.&&h>.66){
    // 頬の内側で荒い測量断面による反射の折れを抑え、金箔が回り込む広い反射にする。
    float Ux=clamp((u+.027)/(.249-.042*smoothstep(1.,1.19,h)),-.98,.98);
    float Ny=.68*smoothstep(1.03,1.215,h)-.58*(1.-smoothstep(.646,.744,h));
    Ny+=.36*exp(-pow(abs(h-.756)/.031,2.))*exp(-27.*abs(u+.027));
    vec3 nn=vec3(-.590408517*Ux,Ny,-.807104568*Ux)+vec3(.807104568,0.,-.590408517)*sqrt(max(.025,1.-Ux*Ux));
    nn.y+=.23*exp(-pow(abs(abs(Ux)-.57)/.32,2.)-pow(abs(h-.964)/.054,2.));
    n=normalize(nn);
   }
   float key=max(0.,dot(n,sun));
   float under=clamp(.52+.48*n.y,.0,1.);
   vec3 color=base*ao*mix(.63+.27*under+.28*key,.19+.13*under,dim);
   if(k==1.||k==13.){
    // やや曇った金色。空・地面と背後の赤の境界をなだらかにつなぐ。
    vec3 refl=reflect(-v,n);
    float front=dot(refl.xz,vec2(.807104568,-.590408517));
    float openAir=smoothstep(-.76,.67,front);
    float lift=clamp(.48+.46*refl.y,0.,1.);
    float lit=1.-.745*dim;
    vec3 skyTint=mix(vec3(.86,.81,.70),atmosphere(refl),.18);
    vec3 environment=mix(vec3(.46,.148,.049),mix(vec3(.68,.48,.23),skyTint,lift),openAir);
    float wide=pow(max(0.,dot(refl,normalize(vec3(.54,.79,-.25)))),5.);
    float shine=pow(max(0.,dot(refl,sun)),19.);
    float sunMask=smoothstep(.23,.61,base.g);
    vec3 body=base*(vec3(.45,.384,.198)+.22*under+.07*key+environment*.60);
    color=ao*lit*(body+vec3(.36,.34,.28)*sunMask*(.96*wide+.56*shine+.11*lift));
    if(k==13.){
     float x=abs(u+.027);
     float t=(x-.024)/.193;
     float arc=.735-.057*sin(3.14159*clamp(t,0.,1.));
     float line=(1.-smoothstep(.002,.005,abs(h-arc)))*smoothstep(.017,.031,x)*(1.-smoothstep(.185,.223,x));
     color=mix(color,vec3(.87,.25,.03)*lit,line*.88);
    }
   }else if(k==5.||k==6.||k==9.||k==10.){
    float l=k==5.?1.03:k==6.?.96:.99;
    color=base*ao*mix(.90+.15*under+.08*key,.25+.07*under,dim)*l;
   }else if(k==12.){
    color=base*ao*mix(.50+.47*under,.25,dim);
   }
   gl_FragColor=vec4(haze(color,P),1.);
  }`})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='C01 屋外の金色の顔と妻壁';mesh.userData.group=11;mesh.userData.c01Detail=details.length/3;mesh.userData.c01FarPanel=panelLow
 mesh.onBeforeRender=(_renderer,_scene,camera)=>{
  const e=camera.matrixWorld.elements
  const far=(e[12]-X)**2+(e[13]-1.02)**2+(e[14]-Z)**2>32*32
  geo.setDrawRange(far?firstCommon:0,far?farCount:nearCount)
 }
 // 同じ11群が参照する索引を詰めず、すべての部材ができてから旧面を止める。
 for(const [a,b] of remove)for(let j=a*3;j<b*3+3;j+=3)I[j+1]=I[j+2]=I[j]
 old.index.needsUpdate=true
 meshes.push(mesh)
}
