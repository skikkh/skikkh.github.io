// C15 屋外舞台。u は舞台を見て右、d は前庭、y は鉛直。単位 m。
// ES Global / Hufton+Crow 004,005,008 と Show Technology 1,3 を照合。
// 数量の資料は館全体。点灯例のない演出、旋回やファン回転は加えない。
const {cos,sin,hypot,PI}=Math,tau=2*PI
const xAxis=[1,0,0],up=[0,1,0],out=[0,0,1]
const add=(p,v,k=1)=>[p[0]+v[0]*k,p[1]+v[1]*k,p[2]+v[2]*k]
const sub=(p,q)=>add(p,q,-1),mid=(p,q,t=.5)=>add(p,sub(q,p),t)
const norm=v=>{const m=hypot(...v);return [v[0]/m,v[1]/m,v[2]/m]}
const cross=([a,b,c],[u,v,w])=>[b*w-c*v,c*u-a*w,a*v-b*u]
const local=(p,x=xAxis,y=up,z=out)=>(a=0,b=0,c=0)=>add(add(add(p,x,a),y,b),z,c)
const ivory=0xe7ddc5,alloy=0xb1afa6,black=0x202024,edge=0x363538,dark=0x0f1014
const metal=34,body=35,glass=36,warm=37,rim=38,skin=39,fascia=40,coa=41
const bar=42,led=43,grille=44,deck=45,vent=46,foot=47,fan=48

function tools(b,mobile){
 const {face,rod}=b
 function box(point,w,h,d,ink,tag=metal,front=tag){
  const x=w*.5,y=h*.5,z=d*.5
  const a=[point(-x,-y,-z),point(x,-y,-z),point(x,y,-z),point(-x,y,-z)]
  const t=[point(-x,-y,z),point(x,-y,z),point(x,y,z),point(-x,y,z)]
  for(let i=0;i<4;i++){const j=(i+1)%4;face(ink,[a[i],a[j],t[j],t[i]],tag)}
  face(ink,a,tag);face(ink,t,front)
 }
 function beam(a,z,w,h,ink,tag=metal,side=xAxis){
  const v=sub(z,a),t=norm(v),y=norm(cross(t,side)),x=cross(y,t)
  box(local(mid(a,z),x,y,t),w,h,hypot(...v),ink,tag)
 }
 // 倒した筒の先にも面を張る。円形光学面は実際の傾きに合わせた UV を使う。
 function cylinder(a,z,r,s,ink,tag=body,end=tag,n=mobile?8:12,cap=ink){
  const t=norm(sub(z,a)),x=norm(cross(Math.abs(t[1])>.91?out:up,t)),y=cross(t,x)
  const f=local(a,x,y),g=local(z,x,y),p=[],q=[],uv=[]
  for(let i=0;i<n;i++){
   const c=cos(tau*i/n),v=sin(tau*i/n)
   p.push(f(r*c,r*v));q.push(g(s*c,s*v));uv.push([.5+c*.5,.5+v*.5])
  }
  for(let i=0;i<n;i++){const j=(i+1)%n;face(ink,[p[i],p[j],q[j],q[i]],tag)}
  face(ink,p,tag,uv);face(cap,q,end,uv)
 }
 function wire(points,r=.009,ink=dark){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,r,ink,body,4)
 }
 return {face,rod,box,beam,cylinder,wire,mobile}
}

function frame({face,rod,box,beam,cylinder,wire,mobile},read){
 // 膜断面の表裏を法線で分離する。白い外皮は元の膜の折りを保持し、
 // 既存の黒い縦の押縁より奥、幕の表面から7mmの位置。側壁と館名の面は除外。
 for(const [lo,hi] of [[4938,4938],[4947,4947],[4954,5032],[5036,5112],[5281,6654],[8461,8553]])for(let i=lo;i<=hi;i++){
  const tri=read(i)
  const n=cross(sub(tri[1],tri[0]),sub(tri[2],tri[0]))
  if(n[2]<=.16*hypot(...n)||tri.some(([x,y,d])=>x<.1||x>33.9||d<-.27))continue
  // 館名の左右と左端の三角形は別の列。縦の辺に沿う細い接合をUVに記録する。
  let best=.1,edge=-1
  for(let j=0;j<3;j++){
   const [dx,dy]=sub(tri[j],tri[(j+1)%3])
   if(Math.abs(dx)<.31&&Math.abs(dy)>best){best=Math.abs(dy);edge=j}
  }
  const uv=[[0,1],[0,1],[0,1]]
  if(edge!==-1){
   const a=tri[edge],b=tri[(edge+1)%3],q=tri[(edge+2)%3]
   const w=Math.abs(q[0]-a[0]-(q[1]-a[1])*(b[0]-a[0])/(b[1]-a[1]))
   if(w>.39){
    uv[edge][1]=uv[(edge+1)%3][1]=0
    uv[(edge+2)%3][1]=w
   }
  }
  face(0xf7f6f2,tri.map(p=>add(p,out,.007)),55,uv)
 }
 // 左の側壁に以前の点灯色が残らないよう、面法線が一致する外装だけに重ねる。
 const side=[-.868,0,.497]
 for(let i=9382;i<=9456;i++){
  const p=read(i)
  if(p.some(([x,y,d])=>Math.abs(x-.5725*d)>.013))continue
  face(0xe4e5df,p.map(q=>add(q,side,.012)),60)
 }
 // 左脚の下端。開口のアーチと折返し膜の継ぎにある三角形。
 for(const i of [5145,5146,5147,5148,5159,5160]){
  const p=read(i),n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0])))
  face(ivory,p.map(q=>add(q,n,.012)),49)
 }
 // 内膜は裏面より奥へ張る。
 for(const [start,end]of [[4955,4955],[5036,6654],[8477,8478],[8485,8486],[8493,8500],[8505,8506]])for(let i=start;i<=end;i++){
  const tri=read(i)
  if(tri.some(([x,y,d])=>x>32.5||x<1.85||d<-.008))continue
  const n=cross(sub(tri[1],tri[0]),sub(tri[2],tri[0]))
  if(n[2]>=-.4*hypot(...n))continue
  face(0xf1f0ec,tri.map(p=>add(p,out,-.013)),skin)
 }
 // PLATEAUでは折返しの一部が別の三角形列に分かれる。
 for(const [a,z]of [[5201,5219],[5273,5279],[8554,8602]])for(let i=a;i<=z;i++){
  const tri=read(i),n=norm(cross(sub(tri[1],tri[0]),sub(tri[2],tri[0])))
  if(n[1]>=-.2)continue
  face(ivory,tri.map(p=>add(p,up,-.016)),fascia)
 }
 // 既存の折板端点を結ぶ。外縁の板を4分割し、内外に曲げた端と膜を挟む押さえを作る。
 const sections=[]
 for(let i=5113;i<=5145;i+=2){
  const [base,top]=read(i)
  if(i===5135)sections.push(read(8609).slice(0,2))
  sections.push([base,top])
 }
 const strip=(i,k,t)=>{
  const p=j=>sections[Math.max(0,Math.min(j,sections.length-1))][k]
  const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2)
  return b.map((v,m)=>v+.5*t*((c[m]-a[m])+t*((2*a[m]-5*v+4*c[m]-d[m])+t*(3*(v-c[m])+d[m]-a[m]))))
 }
 let prev
 const count=mobile?3:5
 for(let i=0;i<sections.length-1;i++)for(let j=0;j<=count;j++){
  const p=strip(i,0,j/count),q=strip(i,1,j/count),r=sub(q,p)
  const v=(h,d)=>add(add(p,r,h),out,d)
  const a=[v(.16,-.316),v(-.086,-.026),v(-.086,.059),v(1.012,.059),v(1.012,-.051)]
  if(j){
   for(let k=0;k<4;k++)face(k===2?0xd6dde7:ivory,[prev[k],a[k],a[k+1],prev[k+1]],k===2?49:fascia)
   const end=mid(prev[3],a[3],.91),start=mid(prev[3],a[3],.065)
   const direction=norm(sub(end,start)),upper=norm(r),front=norm(cross(upper,direction))
   const pt=local(add(mid(start,end),upper,.027),direction,upper,front)
   const l=hypot(...sub(end,start))*.5
   box(pt,l*2,.065,.066,alloy)
   face(0xaeb3b2,[pt(-l,-.032,.034),pt(l,-.032,.034),pt(l,.032,.034),pt(-l,.032,.034)],54)
   if(j===count)beam(v(-.027,.061),v(.981,.061),.003,.004,alloy,metal,out)
  }
  prev=a
 }
 for(const i of [9149,9151,9153,9154])face(0xf1eee6,read(i).map(p=>add(p,out,.014)),coa)
 // アーチ内周の曲げ板。下端の奥角から膜へ上がる。薄い押縁・連続金具と締結面。
 const lip=[[3.69,1.31,.51],[4.38,2.62,.825],[5.21,3.77,1.36],[6.21,4.83,1.9],[7.35,5.76,2.4],[8.6,6.54,2.86],[9.95,7.14,3.33],[11.37,7.57,3.69],[12.821,7.823,3.992],[14.239,7.904,4.248],[15.665,7.822,4.448],[17.124,7.572,4.59],[18.583,7.142,4.669],[20.007,6.537,4.689],[21.358,5.76,4.63],[22.61,4.83,4.49],[23.75,3.77,4.28],[24.75,2.62,3.98],[25.59,1.31,3.62]]
 for(let i=1;i<lip.length;i++){
  const a=lip[i-1],z=lip[i]
  const at=(t,h)=>add(mid(a,z,t),[0,1,.334],h)
  face(0xd4cbb7,[at(0,0),at(1,0),at(1,.448),at(0,.448)],fascia)
  for(const h of [.027,.408])beam(at(0,h),at(1,h),.035,.056,alloy,metal,up)
  beam(at(0,.465),at(1,.465),.067,.048,0x655d52,body,up)
  const count=mobile?4:8
  for(let j=0;j<count;j++){
   const p=at((j+.12)/count,.472),q=at((j+.91)/count,.472)
   beam(p,q,.066,.069,0xb9b7ac,metal,up)
   if(!mobile)rod(mid(p,q),add(mid(p,q),out,-.053),.014,.015,edge,body,4)
  }
 }
 // 内膜の断面を6点で標本化。膜の谷ごとに主材・中間の短材、継手、片持ちの支え。
 const profiles=[
  [4.2,3.412,13.998,1.01,0.814,0.631,0.416,0.2,0.005],
  [5.18,4.627,14.056,1.606,1.507,1.358,0.999,0.424,0.017],
  [6.19,5.594,14.115,2.099,1.697,1.287,0.85,0.422,0.017],
  [7.23,6.382,14.177,2.554,2.244,1.877,1.385,0.691,0.03],
  [8.292,7.03,14.239,2.924,2.343,1.783,1.173,0.572,0.034],
  [9.1,7.393,14.287,3.2,2.761,2.331,1.711,0.832,0.045],
  [10.1,7.782,14.346,3.484,2.73,2.025,1.383,0.73,0.046],
  [11.0,8.063,14.399,3.718,3.127,2.643,1.96,0.957,0.056],
  [12.029,8.255,14.46,3.965,3.176,2.439,1.639,0.832,0.055],
  [12.778,8.373,14.504,4.135,3.462,2.909,2.136,1.026,0.067],
  [13.773,8.428,14.563,4.308,3.485,2.643,1.781,0.914,0.063],
  [14.95,8.403,14.632,4.481,3.745,3.182,2.327,1.008,0.179],
  [16.016,8.3,14.695,4.638,3.721,2.82,1.902,0.979,0.064],
  [16.93,8.143,14.749,4.725,3.846,3.287,2.383,1.043,0.063],
  [17.866,7.895,14.804,4.799,3.849,2.909,1.963,1.009,0.064],
  [18.91,7.558,14.866,4.855,3.929,3.325,2.396,1.07,0.058],
  [19.838,7.16,14.92,4.868,3.902,2.966,1.992,1.021,0.057],
  [20.95,6.568,14.986,4.845,3.817,3.28,2.411,1.072,0.051],
  [21.817,6.028,15.037,4.796,3.843,2.905,1.957,0.998,0.054],
  [22.98,5.139,15.106,4.665,3.737,3.06,2.349,1.155,0.043],
  [23.912,4.25,15.161,4.505,3.636,2.768,1.864,0.953,0.042],
  [24.94,3.035,15.221,4.243,3.392,2.798,2.2,1.028,0.044]
 ]
 for(const [i,[x,low,high,...d]] of profiles.entries()){
  const path=d.map((z,k)=>[x,low+(high-low)*k/5,Math.max(.026,z-.113)])
  const main=i%2===0
  for(let j=1;j<path.length;j++){
   const a=path[j-1],z=path[j],start=j===1?[x,low-.08,a[2]-.087]:a
   beam(start,z,main?.125:.083,main?.17:.106,ivory)
   if(!mobile)beam(add(start,out,-.005),add(z,out,-.005),main?.138:.095,.029,alloy)
   if(!main&&j<=4){
    const p=mid(start,z,.42)
    beam(add(p,up,-.051),add(p,out,-.246),.038,.042,ivory)
    wire([add(p,out,-.235),add(mid(start,z,.78),out,-.02)],.008)
   }
  }
  if(!main)continue
  const p=add(path[0],out,-.092),q=path[2]
  const tie=[x,Math.max(7.99,q[1]-.76),.026]
  beam(tie,q,.092,.109,ivory)
  beam(add(tie,up,.5),mid(tie,q,.34),.045,.064,ivory)
  box(local(tie),.206,.234,.036,alloy)
  for(const a of [q,p]){
   box(local(add(a,out,-.04)),.166,.179,.136,0xcfc7b4)
   if(!mobile)for(const k of [-1,1]){
    const t=add(a,xAxis,k*.054)
    cylinder(add(t,out,-.109),add(t,out,-.129),.017,.017,0x635d52,metal,metal,6)
   }
  }
  const start=add(q,up,.055)
  wire([add(start,out,-.09),add(tie,up,.236)],.008,0x756e64)
 }
 // 逆側の ES Global 008 を基準にした8枚羽根。軸受・取付梁、厚みと迎角がある翼。
 for(const [x,d,y,r,j,angle]of [[9.9,1.64,7.343,1.49,5,-.195],[17.81,1.65,7.343,1.505,13,.043]]){
  const p=[x,y,d],q=[x,y+1.72,d]
  const left=[profiles[j][0],q[1],d],right=[profiles[j+1][0],q[1],d]
  beam(left,right,.12,.099,ivory,metal,up)
  for(const k of [j,j+1]){
   const [u,a,z,...v]=profiles[k],h=(q[1]-a)*5/(z-a),i=Math.floor(h)
   beam([u,q[1],.016],[u,q[1],v[i]+(v[i+1]-v[i])*(h-i)-.082],.097,.112,ivory)
  }
  cylinder(q,p,.052,.062,alloy,metal,metal,10)
  for(const side of [-1,1])wire([add(p,up,.23),add(q,xAxis,side*.43)],.008,alloy)
  box(local(q),.213,.119,.184,alloy)
  for(const [a,b,w,t,ink]of [[.16,.088,.098,.145,alloy],[.088,-.012,.167,.171,0x99978b],[-.012,-.058,.172,.161,ivory],[-.058,-.075,.155,.148,0x756e60],[-.075,-.093,.145,.13,ivory]]){
   cylinder(add(p,up,a),add(p,up,b),w,t,ink,metal,metal,mobile?10:18)
  }
  for(let i=0;i<8;i++){
   const a=tau*i/8+angle,axis=[cos(a),0,sin(a)],span=[-sin(a),.125,cos(a)],f=local(p,axis,up,span)
   const ends=[f(.103,.075,-.037),f(.103,.075,.04),f(r,.083,.069),f(r-.016,.083,-.065)]
   const lower=ends.map(v=>add(v,up,-.033))
   face(0xe4dfcc,ends,metal);face(0xd8d3bc,lower,fan)
   for(let k=0;k<4;k++){const t=(k+1)%4;face(k===2?edge:alloy,[ends[k],ends[t],lower[t],lower[k]],metal)}
   beam(f(.251,.081,-.066),f(r-.018,.081,-.066),.016,.026,alloy,metal,up)
  }
 }
}

// 庇の内側。Fusion Wash Q XLVIII の取扱図 (W563、D93、H314)。
// 実測7組と両端を写した側面写真に基づく補間。全館80台、庇60台をこの列に集めない。
function canopyWash({face,rod,box,beam,cylinder,wire,mobile}){
 const stations=[[3.49,4.11],[5.39,6.02],[7.29,7.916],[9.19,9.807],[11.16,11.798],[13.02,13.65],[14.862,15.50],[16.84,17.46],[18.68,19.31],[20.66,21.283],[22.54,23.17],[24.39,25.013]]
 beam([3.21,7.639,.03],[25.31,7.639,.03],.038,.047,0x393938,body,up)
 for(const [i,pair] of stations.entries())for(const [j,x]of pair.entries()){
  // 点群の出幅と夜間の斜め前からの投影を併用。手前の客席では光学面が隠れ、
  // 後方からは右側のガラスが横長に見える。壁へ固定した金具は回さない。
  const y=j?7.787:7.718,z=j?.337:.282,tilt=j?.51:1.13
  const a=local([x,y,z]),t=[0,cos(tilt),-sin(tilt)],n=[0,sin(tilt),cos(tilt)]
  const r=(u,h,d)=>local(add(add(a(u),t,h),n,d),xAxis,t,n)
  box(local(a(0,0,-.173)),.553,.093,.094,black,body)
  for(const side of [-1,1]){
   const u=.264*side
   box(local(a(u,0,-.087)),.017,.087,.204,black,body)
   cylinder(a(u,0,0),a(.283*side),.033,.031,edge,body,body,8)
   beam(a(side*.179,0,-.19),[x+side*.179,7.64,.02],.037,.044,black,body)
  }
  box(r(0,0,-.012),.5,.185,.062,black,body)
  box(r(0,0,.021),.477,.154,.009,edge,body,j?led:bar)
  const point=r(0,0,0)
  // 筐体裏のヒートシンク、電源口とループ。三つの送出域は光学面に残す。
  face(0x2b292a,[point(-.232,-.081,-.044),point(.232,-.081,-.044),point(.232,.081,-.044),point(-.232,.081,-.044)],vent)
  if(!mobile){
   for(let k=-10;k<=10;k+=2)box(r(k*.022,0,-.05),.007,.151,.016,black,body)
   for(const j of [-1,1])box(local(a(j*.211,0,-.218)),.057,.077,.021,edge,body)
  }
  wire([a(-.21,0,-.19),a(-.248,-.065,-.135),point(-.176,-.056,-.066),point(-.174,0,-.037)])
  if(j||i)wire([a(.177,0,-.168),a(.23,-.08,-.197),[x+.1,7.624,.049]])
 }
}

function lighting(k){
 const {face,box,beam,cylinder,rod,wire,mobile}=k
 // 点群06OC95880B/C の65〜69層。主列17点、左右4点ずつに直線を当てた。
 const height=7.228,onRail=x=>[x,height,.00567*x-1.341]
 function truss(a,b){
  const x=norm(sub(b,a)),n=cross(x,up),f=(t,h=0,d=0)=>add(add(mid(a,b,t),up,h),n,d)
  const size=hypot(...sub(b,a)),steps=Math.round(size/.224)
  // 竣工005の平トラス。主弦の間を斜めに結び、天井側に吊元を出す。
  for(const y of [0,.217])rod(f(0,y),f(1,y),.022,.022,ivory,metal,mobile?5:7)
  for(let i=0;i<steps;i++){
   const h=i%2?.217:0
   rod(f(i/steps,h),f((i+1)/steps,.217-h),.011,.011,ivory,metal,4)
  }
  const count=Math.ceil(size/2.09)
  for(let i=0;i<=count;i++){
   const t=i/count
   rod(f(t,0),f(t,.25),.019,.019,alloy,metal,6)
   box(local(f(t,.244),x,up,n),.105,.05,.104,ivory)
   for(const j of [-1,1])rod(f(t,.149,j*.021),f(t,.236,j*.021),.009,.009,edge,body,4)
   if(i)wire([f((i-1)/count,.21,-.024),f((i-.6)/count,.171,-.034),f((i-.27)/count,.185,-.03),f(t,.221,-.026)],.012,0x655f57)
  }
  return f
 }
 truss(onRail(5.61),onRail(21.36))
 function hang(p,pale=false){
  const f=local(p),color=pale?alloy:black
  box(local(f(0,-.03)),.053,.131,.06,color,metal)
  rod(f(0,-.006,-.04),f(0,-.006,.04),.015,.015,0x726c61,metal,5)
  rod(f(-.103,-.094),f(.103,-.094),.025,.025,color,metal,6)
  wire([f(-.132,-.156,-.053),f(-.21,-.127,-.081),f(-.19,.048,-.03),f(-.09,.014,.02),f(-.051,.185,-.021)],.007,0x332f29)
  if(!mobile)wire([f(.082,-.122),f(.136,.033,.057),f(.127,.039,-.054),f(.062,-.142,-.092)],.005,alloy)
 }
 // 19眼の短いウォッシュと、長胴で先端を絞る単眼のスポット。後者は型番未確認。
 function mover(p,aim,wash){
  hang(p)
  const n=norm(sub(aim,p)),x=norm(cross(up,n)),v=cross(n,x),z=cross(x,up)
  const f=local(p,x,up,z),r=wash?1:1.17,a=f(0,-.397*r),lamp=local(a,x,v,n)
  box(local(f(0,-.151),x,up,z),.37*r,.103*r,.226*r,black,body,vent)
  cylinder(f(0,-.197),f(0,-.239),.094,.099,edge,body)
  box(local(f(0,-.245),x,up,z),.349*r,.059,.136,black,body)
  for(const j of [-1,1]){
   const u=.174*r*j
   beam(f(u,-.234),f(u,-.401*r),.051,.13,black,body,x)
   cylinder(f(u,-.397*r),f(u+j*.033,-.397*r),.066,.056,black,body,body,9)
   cylinder(f(u+j*.031,-.397*r),f(u+j*.037,-.397*r),.026,.025,edge,body,metal,8)
  }
  const ring=(u,w,l,r,ink,tag=body,end=tag,cap=ink)=>cylinder(lamp(0,0,u),lamp(0,0,w),l,r,ink,tag,end,mobile?10:16,cap)
  if(wash){
   ring(-.128,-.06,.102,.142,black)
   ring(-.06,.097,.142,.149,0x282729)
   ring(.096,.119,.153,.155,black,body,rim)
   ring(.118,.124,.137,.137,dark)
   // 単一の発光板を避け、六方最密配列のレンズを円形面で分ける。
   for(let i=-2;i<=2;i++){
    const count=5-Math.abs(i)
    for(let j=0;j<count;j++){
     const u=(j-(count-1)*.5)*.054,h=i*.0468
     if(mobile)face(0xffe3cc,[lamp(u-.026,h-.026,.126),lamp(u+.026,h-.026,.126),lamp(u+.026,h+.026,.126),lamp(u-.026,h+.026,.126)],glass)
     else cylinder(lamp(u,h,.122),lamp(u,h,.129),.026,.024,edge,body,glass,8,0xffe3cc)
    }
   }
  }else{
   ring(-.196,-.106,.094,.151,black)
   ring(-.106,.106,.151,.143,black)
   ring(.106,.15,.143,.127,edge)
   ring(.15,.226,.127,.119,black)
   ring(.226,.242,.12,.117,dark)
   ring(.239,.246,.073,.071,edge,body,glass,0xf7aa84)
  }
  if(!mobile)for(let i=0;i<12;i++){
   const t=i*tau/12,r=wash?.139:.151
   rod(lamp(r*cos(t),r*sin(t),-.064),lamp(r*cos(t),r*sin(t),.018),.006,.006,dark,body,4)
  }
 }
 // 灰色の単眼投光器。納入機の Mosaico 系に似た角落ち、ヨーク、冷却溝。
 function projection(p,aim){
  hang(p,true)
  const n=norm(sub(aim,p)),x=norm(cross(up,n)),y=cross(n,x),z=cross(x,up)
  const f=local(p,x,up,z),l=local(f(0,-.323),x,y,n)
  const caseColor=0xbdbab2
  for(const j of [-1,1]){
   beam(f(j*.166,-.099),f(j*.166,-.323),.019,.067,ivory,metal,x)
   beam(f(j*.166,-.099),f(0,-.099),.02,.055,ivory,metal,up)
   cylinder(f(j*.139,-.323),f(j*.185,-.323),.043,.03,alloy,metal,body,8,edge)
  }
  const section=(z,r)=>[[-.66,-1],[.66,-1],[1,-.66],[1,.66],[.66,1],[-.66,1],[-1,.66],[-1,-.66]].map(([u,v])=>l(u*r,v*r,z))
  let a=section(-.225,.116)
  face(alloy,a,metal)
  for(const [d,r] of [[-.187,.143],[.154,.143],[.196,.15],[.226,.132]]){
   const b=section(d,r)
   for(let i=0;i<8;i++){
    const j=(i+1)%8
    face(caseColor,[a[i],a[j],b[j],b[i]],d===.154&&i%2===0?vent:metal)
   }
   a=b
  }
  face(caseColor,a,metal)
  cylinder(l(0,0,.224),l(0,0,.24),.074,.066,alloy,metal,body,12,dark)
  cylinder(l(0,0,.239),l(0,0,.244),.055,.053,edge,body,glass,12,0xff9860)
  wire([f(-.09,-.101),l(-.152,.092,-.162),l(-.119,.08,-.246),l(.027,.046,-.286),l(.048,.012,-.223)],.008,edge)
 }
 // 舞台左右の短辺に暖色の2列レンズと小型の遮光板。庇の48眼とは発光面が異なる。
 function lightBar(p,target){
  hang(p)
  const n=norm(sub(target,p)),x=norm(cross(up,n)),y=cross(n,x)
  const parent=local(p,x,up,cross(x,up)),l=local(parent(0,-.304),x,y,n)
  for(const j of [-1,1]){
   beam(parent(j*.197,-.098),parent(j*.197,-.304),.017,.038,black,body,x)
   beam(parent(j*.197,-.098),parent(0,-.098),.016,.038,black,body,up)
   beam(l(-.19,j*.08,.038),l(.19,j*.08,.038),.099,.012,black,body,n)
   beam(l(-.18,j*.103,.121),l(.18,j*.103,.121),.082,.008,black,body,n)
   beam(l(-.184,j*.08,.082),l(.184,j*.08,.082),.022,.049,black,body,n)
  }
  box(local(parent(0,-.304),x,y,n),.376,.137,.123,black,body,warm)
 }
 for(const x of [6.5,10.02,15.765,18.977])mover(onRail(x),[x<13?11.88:14.28,.94,-4.79],false)
 for(const x of [9.504,11.818,13.981,16.404])mover(onRail(x),[x<13?11.04:14.93,1.26,-4.12],true)
 for(const [x,u,d] of [[6.079,4.03,-3.38],[8.28,13,-4],[9.006,11.9,-3.79],[11.133,8.39,-3.66],[14.527,16.16,-3.5],[16.898,15.26,-4.01],[17.768,12.5,-3.96],[19.83,17.06,-3.11],[21.105,21.51,-4.48]]){
  projection(onRail(x),[u,x<6.2||x>20?4.39:1.57,d])
 }
 for(const dir of [-1,1]){
  const a=onRail(dir<0?10.96:14.65),b=dir<0?[6.824,height,-4.36]:[19.215,height,-4.36]
  const side=truss(a,b),anchor=(l,r)=>side(((dir<0?l:r)-a[0])/(b[0]-a[0]))
  mover(anchor(7.408,18.301),[12.94+dir*2.24,1.21,-4.9],true)
  mover(anchor(8.965,16.668),[12.9+dir*2.85,1.28,-4.24],false)
  lightBar(anchor(9.472,16.198),[12.94+dir*5.36,1,2.71])
  lightBar(anchor(8.286,17.521),[12.94+dir*6.48,1,1.22])
 }
}

// スロープの手すり。PLATEAUの曲がり、折り返し、角支柱を共用し、
// 斜めから黒くつぶれていた表面だけを頂点法線に沿って外に出す。
function handRail({face},read){
 const vertices=new Map(),faces=[]
 for(let i=3721;i<=4730;i++){
  const q=read(i)
  if(q.some(p=>p[0]<16)||q.every(p=>p[1]<.666))continue
  const n=norm(cross(sub(q[1],q[0]),sub(q[2],q[0])))
  faces.push(q.map(p=>{
   const key=p.join(',')
   if(!vertices.has(key))vertices.set(key,{p,normal:[0,0,0]})
   const v=vertices.get(key)
   v.normal=add(v.normal,n)
   return v
  }))
 }
 if(faces.length!==666||vertices.size!==355)return
 for(const v of vertices.values())v.p=add(v.p,norm(v.normal),.003)
 for(const q of faces)face(0xaaa8a3,q.map(v=>v.p),23)
}

function platform({face,box,rod,cylinder,wire,beam,mobile},read){
 // PLATEAU の舞台天端 y=.655。既存のスロープ床と柵は保持し、小口と埋込灯を分ける。
 const edgeLine=[[8.68,-5.393],[8.847,-4.775],[9.108,-4.175],[9.46,-3.617],[9.892,-3.124],[10.388,-2.7],[10.929,-2.36],[11.493,-2.117],[12.063,-1.954],[12.647,-1.878],[13.264,-1.877],[13.895,-1.964],[14.519,-2.153],[15.113,-2.44],[15.659,-2.809],[16.138,-3.248],[16.538,-3.741],[16.85,-4.28],[17.038,-4.851]]
 for(let i=4731;i<=4772;i++){
  const tri=read(i)
  if(tri.every(([x,y])=>y>.65&&y<.66&&x>=8.59&&x<17.8))face(0x30303a,tri.map(p=>add(p,up,.011)),deck)
 }
 for(let i=1;i<edgeLine.length;i++){
  const a=edgeLine[i-1],b=edgeLine[i]
  const locate=([u,d],t,h)=>{
   const dir=norm([u-12.886,0,d+6.2])
   return add([u,h,d],dir,t)
  }
  const v=(q,h,k=.016)=>locate(q,k,h)
  const panel=(lo,hi,k,j,ink,tag)=>face(ink,[v(a,lo,k),v(b,lo,k),v(b,hi,j),v(a,hi,j)],tag)
  panel(.009,.695,.017,.017,0x1c1c26,deck)
  panel(.694,.773,.022,.022,black,body)
  panel(.773,.773,.022,-.048,edge,metal)
  panel(.656,.772,-.048,-.048,dark,body)
  panel(.672,.672,-.286,-.046,0x101015,body)
  beam(v(a,.661,-.285),v(b,.661,-.285),.026,.029,edge,metal,up)
  if(!mobile)rod(v(a,.058,.017),v(a,.682,.017),.003,.003,dark,body,4)
  if(i<3||i>16)continue
  const x=mid([a[0],0,a[1]],[b[0],0,b[1]])
  const dir=norm([12.88-x[0],0,-6.22-x[2]]),right=cross(up,dir)
  // 外周の小口の裏に筐体の最後端とフィンを収める。
  const lens=add(add(x,up,.765),dir,.179)
  if(i%2===0){
   const n=norm(add(up,dir,1.13))
   const low=add(lens,n,-.121)
   cylinder(low,lens,.107,.114,black,body)
   const basis=local(low,right,cross(n,right),n)
   if(!mobile)for(let j=0;j<15;j++){
    const a=tau*j/15,x=.108*cos(a),y=.108*sin(a)
    rod(basis(x,y,.004),basis(x*1.03,y*1.03,.09),.004,.004,edge,body,4)
   }
   cylinder(lens,add(lens,n,.009),.096,.089,edge,body,foot,mobile?10:16,0xffcfb2)
   for(const j of [-1,1]){
    const t=add(lens,right,j*.115)
    beam(add(t,up,-.08),t,.024,.045,black,body,right)
   }
  }
 }
 // 会期中の舞台両袖。動画3.003秒とXOmGTT_tYDAの503〜509秒。
 // 台形の上箱2台が支柱の横桟に載り、床の低域用とみられる箱の上に立つ。
 for(const [x,z,sign]of [[8.762,-3.509,-1],[17.239,-3.673,1]]){
  const n=norm([sign*.42,0,1]),t=cross(up,n),f=local([x,.032,z],t,up,n)
  for(const j of [-1,1]){
   box(local(f(.309*j,.013),t,up,n),.057,.026,.499,dark,body)
  }
  box(local(f(0,.306),t,up,n),.797,.564,.627,black,body,53)
  box(local(f(0,.594),t,up,n),.786,.014,.611,edge,body)
  for(const side of [-1,1])for(const d of [-.143,.143]){
   box(local(f(.398*side,.262,d),n,up,t),.182,.161,.008,dark,body)
   for(const y of [.18,.34])beam(f(.406*side,y,d-.09),f(.406*side,y,d+.09),.011,.013,edge,body,up)
   rod(f(.408*side,.267,d-.09),f(.408*side,.267,d+.09),.014,.014,edge,body,7)
  }
  cylinder(f(0,.6),f(0,.617),.065,.065,edge)
  for(const [a,b,r]of [[.613,1.46,.022],[1.46,1.668,.018],[1.418,1.486,.031]]){
   cylinder(f(0,a),f(0,b),r,r,black)
  }
  rod(f(0,1.453),f(-.078,1.453),.012,.012,edge,body,6)
  beam(f(-.171,1.634),f(.171,1.634),.036,.042,black,body,up)
  for(const j of [-1,1]){
   const anchor=f(j*.16,1.697),front=norm(add(n,t,j*.287)),right=cross(up,front),g=local(anchor,right,up,front)
   cylinder(f(j*.16,1.632),anchor,.019,.019,black)
   const section=(h)=>[[-.079,-.158],[.079,-.158],[.137,.062],[.137,.15],[-.137,.15],[-.137,.062]].map(([u,d])=>g(u,h,d))
   const a=section(0),b=section(.552)
   face(black,a,body);face(black,b,body)
   for(let i=0;i<6;i++){const k=(i+1)%6;face(black,[a[i],a[k],b[k],b[i]],body)}
   box(local(g(0,.275,.153),right,up,front),.263,.528,.019,0x29282a,body,44)
   box(local(g(0,.043,.164),right,up,front),.04,.022,.003,0x97928a,metal)
   box(local(g(0,.223,-.159),right,up,front),.091,.194,.011,dark,body)
   cylinder(g(0,.181,-.161),g(0,.181,-.202),.019,.017,edge)
   wire([g(0,.181,-.198),g(.017,.061,-.213),f(j*.16,1.517,-.161),f(.023,1.266,-.059),f(.028,.622,-.075),f(j*.141,.613,-.225),f(j*.199,.6,-.357),f(j*.17,.064,-.376)],.007)
  }
 }
 for(let i=0;i<4;i++){
  const d=-4.468-i*.247
  box(local([8.002,.032+.0778*(i+1),d]),1.078,.1556*(i+1),.249,black,body)
  box(local([8.002,.03+.1556*(i+1),d+.104]),1.072,.016,.045,edge,metal)
 }
}

// 8月3日公開の公演写真と同記事映像3.003秒。演者へ向く返し2台。
// 客席側の矩形の凹みと、演者側の斜めの金網を混同しない。
function monitors({face,rod,beam,box,cylinder,wire,mobile}){
 const floor=.666
 for(const [u,d,a]of [[11.27,-2.81,-.14],[13.98,-2.61,.24]]){
  const right=[cos(a),0,sin(a)],front=[-sin(a),0,cos(a)]
  const f=local([u,floor,d],right,up,front)
  // 前後の傾斜面の折れと下端のゴム足
  const profile=[[.124,.029],[.202,.109],[.024,.35],[-.008,.35],[-.216,.117],[-.17,.036]]
  const edgeAt=(i,x)=>f(x,profile[i][1],profile[i][0])
  for(let i=0;i<profile.length;i++){
   const j=(i+1)%profile.length
   face(i===1?0x303035:black,[edgeAt(i,-.25),edgeAt(i,.25),edgeAt(j,.25),edgeAt(j,-.25)],body)
  }
  for(const side of [-1,1]){
   const x=side*.25
   face(black,profile.map((_,i)=>edgeAt(i,x)),body)
   for(const z of [.091,-.12])box(local(f(side*.208,.018,z),right,up,front),.048,.036,.055,dark,body)
   const sideBox=local(f(x+side*.002,.144,-.02),front,up,right)
   box(sideBox,.123,.131,.006,dark,body)
   cylinder(f(x,.167,-.02),f(x+side*.01,.167,-.02),.027,.027,edge,body,body,8,dark)
   cylinder(f(x,.11,-.02),f(x+side*.024,.11,-.02),.02,.017,edge)
   wire([f(x+side*.021,.11,-.02),f(x+side*.045,.099,-.02),f(x+side*.066,.018,.03),f(x,.009,.114),f(.142*side,.008,.168)])
  }
  const back=(x,t,xtra=0)=>add(mid(edgeAt(1,x),edgeAt(2,x),t),front,xtra)
  face(0x252529,[back(-.187,.086,.002),back(.187,.086,.002),back(.187,.838,.002),back(-.187,.838,.002)],body)
  for(const t of [.082,.834])rod(back(-.186,t,.003),back(.186,t,.003),.004,.004,t>.5?dark:edge,body,4)
  for(const x of [-.188,.188])rod(back(x,.083,.003),back(x,.831,.003),.004,.004,edge,body,4)
  const mesh=(x,t)=>add(mid(edgeAt(3,x),edgeAt(4,x),t),front,-.004)
  face(0x29282a,[mesh(-.239,.035),mesh(.239,.035),mesh(.239,.965),mesh(-.239,.965)],50)
  for(const x of [-.24,.24])rod(mesh(x,.037),mesh(x,.965),.007,.007,dark,body,5)
  wire([f(.17,.01,.124),f(.21,.01,.196),f(.126,.01,.23),f(.054,.012,.22),f(-.174,.015,.154),f(-.24,.015,.234),f(-.21,.022,.31)])
 }
 // 2本のブームスタンド。開脚、締めねじ、重り、ヘッドの区別。
 for(const [x,z,h,tilt]of [[10.88,-4.31,1.63,-.06],[11.91,-3.88,1.526,-.149]]){
  const f=local([x,floor,z])
  for(let i=0;i<3;i++){
   const dx=.33*cos(.19+i*tau/3),dz=.33*sin(.19+i*tau/3)
   cylinder(f(0,.092),f(dx,.011,dz),.013,.011,black,body,body,5)
   rod(f(dx*.9,.018,dz*.9),f(dx,.009,dz),.016,.015,dark,body,5)
  }
  for(const [a,b,w]of [[.061,.134,.032],[.123,.797,.012],[.78,.845,.021],[.845,1.219,.009]]){
   cylinder(f(0,a),f(0,b),w,w,black,body,body,7)
  }
  cylinder(f(-.031,1.217),f(.035,1.217),.03,.03,edge)
  cylinder(f(-tilt,.81,.073),f(tilt,h,-.147),.008,.008,black,body,body,6)
  cylinder(f(-tilt,.782,.082),f(-tilt*.86,.873,.059),.018,.018,black)
  cylinder(f(tilt,h,-.071),f(tilt,h+.04,-.219),.014,.021,black)
  cylinder(f(tilt,h+.04,-.219),f(tilt,h+.053,-.256),.024,.025,edge,metal)
  wire([f(tilt,h,-.074),f(tilt,h-.09,-.02),f(.016,1.213,-.015),f(.02,.72,.011),f(0,.07,.041),f(-.133,.009,.108),f(-.41,.009,-.102),f(-.673,.009,-.201)],.004)
 }
 // ギター用のコンボアンプ。銀色のネット、ノブ列、取手とキャスター台。
 const g=local([10.026,floor,-6.06])
 for(const x of [-.304,.304])for(const z of [-.143,.143]){
  cylinder(g(x-.017,.033,z),g(x+.017,.033,z),.033,.033,edge,body,body,7)
  box(local(g(x,.064,z)),.042,.044,.03,alloy)
  box(local(g(x,.135,z)),.117,.031,.062,alloy)
 }
 box(local(g(0,.108)),.731,.069,.403,black,body)
 for(const y of [.083,.131])box(local(g(0,y)),.748,.014,.413,alloy)
 box(local(g(0,.374)),.633,.47,.284,black,body)
 box(local(g(0,.347,.144)),.591,.368,.014,0xabaca7,body,51)
 for(let i=0;i<11;i++){
  const x=-.261+.047*i
  cylinder(g(x,.565,.143),g(x,.565,.156),.013,.012,alloy,metal,body,7,edge)
 }
 wire([g(-.096,.606),g(-.068,.637),g(.068,.637),g(.096,.606)],.012,black)
 wire([g(-.26,.56,.149),g(-.321,.439,.179),g(-.362,.021,.263),g(-.134,.011,.307),g(.417,.01,.199),g(.68,.009,.409)])
 // 竣工008の溝の口金。公演時にも見える細い白線と前方へのケーブル。
 for(const j of [-1,1]){
  const n=norm([-.74*j,0,-1]),x=cross(up,n),f=local([12.86+j*2.527,.708,-2.892],x,up,n)
  for(const t of [-.078,.078]){
   box(local(f(t),x,up,n),.139,.078,.04,0x9d9689)
   cylinder(f(t,0,.019),f(t,0,.03),.024,.021,edge,body,body,8,dark)
  }
 }
 wire([[10.42,.676,-3.248],[10.64,.679,-2.822],[10.65,.707,-2.56],[10.642,.794,-2.414],[10.629,.786,-2.4],[10.55,.413,-2.425],[10.339,.046,-2.473],[9.931,.04,-2.592],[9.461,.04,-2.928],[8.46,.043,-3.632]],.013,dark)
 for(let k=0;k<2;k++){
  const loop=[]
  for(let i=0;i<=14;i++)loop.push([10.079+.184*cos(i*tau/14),.676+.009*k,-3.633+.12*sin(i*tau/14)+.042*k])
  wire(loop,.006)
 }
 // 右袖の床置き送風機。傾いた保護網の両面と支持枠、奥のモーター。
 for(const [x,z,a,y,r]of [[15.324,-2.885,.58,.795,.255],[16.63,-4.282,1.11,.784,.208]]){
  const right=[cos(a),0,-sin(a)],dir=norm([-sin(a),.6,-cos(a)]),v=cross(right,dir)
  const f=local([x,y,z],right,v,dir),point=(i,h,t)=>f(cos(i*tau)*h,sin(i*tau)*h,t)
  const steps=mobile?14:24
  for(const s of [-1,1]){
   for(let i=0;i<steps;i++)rod(point(i/steps,r,.039*s),point((i+1)/steps,r,.039*s),.006,.006,black,body,4)
   const grid=(u,h)=>f(u*r,h*r,.044*s)
   face(edge,[grid(-1,-1),grid(1,-1),grid(1,1),grid(-1,1)],52)
   for(let i=0;i<8;i++)rod(point(i/8,.04,.045*s),point(i/8,r,.04*s),.003,.003,black,body,4)
  }
  for(let i=0;i<3;i++){
   const a=i/3
   face(0x45474a,[point(a,.027,.002),point(a+.082,r*.93,.015),point(a+.189,r*.88,-.018),point(a+.11,.035,-.006)],body)
  }
  for(const j of [-1,1]){
   const t=f(j*r,0)
   rod(t,[t[0],.664,t[2]],.009,.009,black,body,5)
  }
  cylinder(f(0,0,-.131),f(0,0,.063),.055,.049,black,body,body,10)
  box(local(f(0,.01,-.124),right,v,dir),.084,.093,.049,black,body)
  wire([f(.025,0,-.131),f(.05,-.132,-.082),f(.16,-.168,-.047)],.007)
 }
}

export function australiaStage(b,mobile,read){
 const k=tools(b,mobile)
 frame(k,read)
 canopyWash(k)
 lighting(k)
 handRail(k,read)
 platform(k,read)
 monitors(k)
}

export const stageLight=`
   if(id>=34.){
    vec3 r=reflect(-eye,n);
    float gloss=pow(max(0.,dot(r,normalize(vec3(-.38,.73,-.64)))),15.);
    float graze=pow(1.-clamp(dot(n,eye),0.,1.),3.);
    float day=.67+.19*abs(n.y)+.17*dot(n,normalize(vec3(.06,.46,-.82)));
    vec3 tint=washTone;
    vec3 reflected=mix(vec3(.63,.54,.45),vec3(.55,.77,1.),smoothstep(-.12,.68,r.y));
    float edge=.05+.19*graze;
    float wash=smoothstep(-6.,2.,f.y);
    float lightness=mix(day,.39+.19*wash,nightfall);
    if(id==34.||id==40.||id==48.){
     float sheen=id==34.?1.:.58;
     c=col*lightness*(.96+.06*field(vec2(f.x+h,f.y)*21.));
     c+=sheen*reflected*(edge+.15*gloss)*(1.-.36*nightfall);
     c+=nightfall*tint*(.06+.29*wash+.17*graze);
    }
    if(id==54.){
     vec2 q=vec2(fract(uv.x*4.),uv.y)-.5;
     c=col*(lightness+.17*graze);
     c*=.41+.59*smoothstep(.13,.235,length(q));
    }
    if(id==49.){
     float open=smoothstep(1.3,7.8,h);
     c=mix(col*(.78+.111*open)+vec3(.06,.08,.098)*gloss,
           vec3(.25,.208,.233)+.127*tint*open+.04*graze,nightfall);
     c+=.063*reflected*smoothstep(-.42,.4,r.y);
    }
    if(id==35.||id==44.||id==46.){
     c=col*lightness+reflected*(.013+.06*graze+.047*gloss);
     c+=nightfall*vec3(.15,.041,.064)*(.22+graze);
     if(id==44.){
      vec2 q=(uv-.5)*vec2(.58,1.);
      float bass=length(q-vec2(0.,-.167));
      c*=.76+.19*smoothstep(.16,.23,bass)+.08*smoothstep(.11,.13,bass);
      vec2 holes=uv*vec2(48.,79.);
      holes.x+=.5*mod(floor(holes.y),2.);
      float a=length(fract(holes)-.5);
      c+=.042*smoothstep(.26,.49,a)*(1.-smoothstep(.14,.85,fwidth(holes.y)));
     }
     if(id==46.){
      float s=uv.x*28.,v=abs(fract(s)-.5);
      c*=.73+.26*mix(smoothstep(.1,.23,v),.71,smoothstep(.18,.8,fwidth(s)));
     }
    }
    if(id==36.||id==47.){
     if(length(uv-.5)>.501)discard;
     vec2 a=uv-.5;
     float v=length(a);
     float hot=1.-smoothstep(.16,.52,v);
     c=vec3(.045,.045,.058)+vec3(.43,.37,.36)*exp(-67.*dot(a-.169,a-.169));
     c+=col*(.08+.073*hot+.04*sin(v*24.)+nightfall*(.56+.39*hot));
     if(id==47.)c=col*(1.09+.75*hot+nightfall*.31);
    }
    if(id==38.)c=vec3(.094,.091,.084)+nightfall*vec3(.68,.22,.13);
    if(id==37.||id==42.||id==43.){
     vec2 size=id==37.?vec2(8.,2.):vec2(12.,4.);
     vec2 q=uv*size;
     float fov=smoothstep(.21,1.14,max(fwidth(q.x),fwidth(q.y)));
     float ring=length(fract(q)-.5);
     float bulb=mix(1.-smoothstep(.343,.475,ring),.56,fov);
     float glint=pow(max(0.,1.-length(fract(q)-vec2(.43,.64))*2.9),2.)*(1.-fov);
     vec3 color=mix(vec3(.18,.166,.151),vec3(.33,.365,.39),graze);
     if(id==37.)color=vec3(1.97,.916,.399);
     if(id==43.)color=mix(color,mix(vec3(1.29,2.54,1.34),vec3(3.3,1.76,1.32),redPhase),nightfall);
     c=mix(vec3(.037,.039,.047),color+.36*glint,bulb);
     if(id==43.)c+=nightfall*(vec3(.18)+.54*tint);
    }
    if(id==39.||id==41.){
     float wall=id==41.?1.:0.;
     float seam=abs(fract((f.x-.165)/1.935)-.5);
     float glow=exp(-.18*(h-7.79)*(h-7.79))*exp(-.79*abs(f.y));
     float back=wall*mix(.15,.72,glow);
     float daylight=.84+.09*abs(n.y)+.025*field(vec2(f.x,h)*2.)-.062*back;
     float drop=1.-smoothstep(.02,.25,min(seam,.5));
     vec3 white=col*(daylight-.05*drop*(1.-wall));
     vec3 red=vec3(.929,.132,.428)+glow*vec3(.31,.19,.196);
     vec3 green=mix(vec3(.28,.924,.586),vec3(.976,.879,.506),.39*glow+.46*smoothstep(8.,12.9,h));
     c=mix(white,mix(green,red,redPhase)*(.91+.105*field(vec2(f.x,h)*.9)-.13*drop),nightfall);
    }
    if(id==50.||id==51.||id==53.){
     vec2 freq=vec2(71.,45.);
     vec2 q=uv*freq;
     float fade=smoothstep(.19,.88,max(fwidth(q.x),fwidth(q.y)));
     q.x+=mod(floor(q.y),2.)*.5;
     float grid=mix(smoothstep(.24,.49,length(fract(q)-.5)),.55,fade);
     float cone=length((uv-vec2(.376,.515))*vec2(1.45,1.));
     float unit=1.-smoothstep(.328,.36,cone);
     c=col*(lightness+.073*graze)*(.57+grid*.41-.119*unit);
     c+=vec3(.055,.061,.068)*grid*(.4+.6*graze);
     c+=nightfall*vec3(.047,.017,.028);
    }
    if(id==52.){
     vec2 q=uv*2.-1.;
     float d=length(q);
     if(d>1.)discard;
     float r=abs(fract(atan(q.y,q.x)*16.552)-.5);
     float mesh=smoothstep(.031,.157,r);
     if(mesh>.5&&abs(fract(d*4.)-.5)>.02)discard;
     c=vec3(.087,.08,.079)+.063*graze;
    }
    if(id==45.){
     vec2 seam=abs(fract((f-vec2(.54,.33))/1.22)-.5);
     float line=1.-smoothstep(.001,.006,min(seam.x,seam.y));
     c=col*(.61+.17*n.y+.041*field(f*53.))*(1.-.32*line);
     if(n.y>.84){
      float r=distance(f,vec2(12.89,-6.2));
      float lightPool=exp(-abs(r-3.84)*5.);
      c+=vec3(.88,.85,.74)*(1.-smoothstep(.005,.015,abs(r-3.61)));
      c+=(.069+.093*graze)*reflected;
      c+=vec3(.134,.087,.074)*lightPool;
      c*=.74+.26*smoothstep(.17,.41,min(distance(f,vec2(11.27,-2.81)),distance(f,vec2(13.98,-2.61))));
     }
     c+=tint*.18*nightfall*(.26+.49*max(n.y,0.));
     if(n.y>.84){
      float uvSide=abs(f.x-12.97);
      float distanceFromScreen=abs(f.y+7.729-.056*uvSide*uvSide);
      float sheen=exp(-.37*distanceFromScreen);
      vec2 waterUV=vec2((f.x-7.56)/10.77,.042+distanceFromScreen*.16);
      vec2 ripple=vec2(.032,.045)*field(f*19.);
      vec3 pool=tide(waterUV+ripple);
      c+=mix(vec3(.195,.189,.184),vec3(.119,.178,.195)+.083*pool,dusk>.76&&nightfall<.36?0.:1.)*sheen;
      c+=vec3(.07,.065,.064)*(1.-smoothstep(.009,.041,abs(length(f-vec2(12.9,-6.18))-4.068)));
      float aa=fwidth(f.x)*315.;
      c*=1.-.117*(1.-smoothstep(.22,.87,aa))*smoothstep(.61,.84,fract(f.x*315.));
     }
    }
   }
`
