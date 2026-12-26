// L01の建物。既存の外装から、開いていた扉・仮の柵・誤った屋根の面だけを外し、同じ板色で開口の周りを張り直す。
import {along,buildPart,side} from './wind-forms.js'
import {endBoards,southBoards} from './gallery-boards.js'
import {small,large,leaves,stacks,partitions,extent,paved,level} from './hall-l01-plan.js'
import {PAINT,BRICK,METAL,BOARD,RAIL,GLOW,LENS} from './hall-l01-kit.js'
export const coat='木の壁前の列と杉板・屋根'
const iron=0xb4aeb0,shade=0x9e9693,sole=0x504846,dark=0x36343b
const boards=[0x592823,0x682c25,0x78352c,0x8d3b2c,0xa45137,0xb76d4a,0xc58659]
const white=0xe9e6df,inner=0xded8cc,screen=0xdfe2e4,ceiling=0xbdb8b0,alloy=0xc9c9c6

// 三角形の全頂点が一つの条件に入った面だけを畳む。元の番号は戻すために残す。
const all=(v,f)=>f(v[0])&&f(v[1])&&f(v[2])
const near=(v,c,d=.004)=>Math.abs(v-c)<d
const span=v=>[0,1,2].map(i=>Math.max(v[0][i],v[1][i],v[2][i])-Math.min(v[0][i],v[1][i],v[2][i]))
const removed=[
 // 小さい展示室の扉列70枚と、上の一枚色の幕板。
 v=>span(v)[2]>.01&&all(v,([a,b,y])=>a>3.61&&a<13.1&&b>101.398&&b<101.436&&y>.366&&y<3.731),
 v=>span(v)[2]>.5&&all(v,([a,b,y])=>a>3.61&&a<13.1&&near(b,101.54,.115)&&(near(y,3.725)||near(y,4.57))),
 // 大きい展示室の中庭側108枚、同じ面に重なる二つの三角、上端の金物。
 v=>all(v,([a,b,y])=>a>5.77&&a<20.55&&near(b,115.667)&&y>.25&&y<5.08),
 v=>all(v,([a,b,y])=>a>5.77&&a<20.55&&near(b,115.667,.06)&&y>4.505&&y<4.665),
 // 奥で天井より低くなっていた屋根と、段の暗い三角。
 v=>span(v)[2]>.5&&span(v)[0]>5&&all(v,([a,b,y])=>(near(a,5.783)||a>20.51&&a<20.54)&&b>115.66&&b<130.49&&(near(y,5.072)||near(y,3.73))),
 v=>span(v)[2]>.5&&all(v,([a,b,y])=>near(b,130.484)&&(near(y,3.697)||near(y,5.073)||near(y,3.733))),
 // 角の柱が地面まで見える欠き込み。街路側と背面の最初の数枚、上端の金物、足元の金物。
 v=>all(v,([a,b,y])=>near(a,5.783)&&b<116.10&&b>115.66&&y>.25),
 v=>all(v,([a,b,y])=>near(a,20.534)&&b<116.10&&b>115.66&&y>.25),
 v=>all(v,([a,b,y])=>near(a,5.811,.05)&&b>115.69&&b<130.47&&y>5.05&&y<5.12),
 v=>all(v,([a,b,y])=>(near(a,5.783,.052)||near(a,20.534,.052))&&b>115.66&&b<130.49&&y<.2545),
 // 催事の無い日の青い手すり三列と、中央の掲示。
 v=>all(v,([a,b,y])=>a>-1.32&&a<-.80&&b>105.24&&b<115.90&&y<1.30),
 v=>all(v,([a,b,y])=>a>-1.32&&a<6.12&&(b>105.24&&b<105.47||b>115.52&&b<115.78)&&y<1.30)
]
export function openings(meshes){
 let coated
 for(const m of meshes)m.traverse(o=>{if(!coated&&o.isMesh&&o.name===coat)coated=o})
 const g=coated?.geometry,P=g?.attributes.position,I=g?.index?.array
 if(!I||!P?.array)return {mesh:null,counts:[],restore(){}}
 const at=i=>[...along(P.getX(i),P.getZ(i)),P.getY(i)],kept=[],counts=removed.map(()=>0)
 for(let k=0;k<I.length;k+=3){
  if(I[k]===I[k+1]&&I[k]===I[k+2])continue
  const v=[at(I[k]),at(I[k+1]),at(I[k+2])]
  if(v[0][0]>21||v[0][1]<101||v[0][1]>131||v[0][2]>5.2)continue
  const n=removed.findIndex(f=>f(v));if(n<0)continue
  counts[n]++;kept.push(k,I[k+1],I[k+2]);I[k+1]=I[k+2]=I[k]
 }
 if(kept.length)g.index.needsUpdate=true
 // 外装は訪問の間も使い回されるので、離れるときに元の面へ戻す。
 return {mesh:coated,counts,restore(){
  for(let i=0;i<kept.length;i+=3){I[kept[i]+1]=kept[i+1];I[kept[i]+2]=kept[i+2]}
  if(kept.length)g.index.needsUpdate=true
  kept.length=0
 }}
}
// 板の列を、開口の四角を避けて張る。holesは[端,端,下,上]。
function planks(part,p,q,data,bottom,top,code,{holes=[],from=0,to=Infinity,extend}={}){
 const list=data.split('.'),pos=side(p,q),l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=l/list.length
 for(let i=0;i<list.length;i++){
  const cuts=[...new Set([i*u,(i+1)*u,from,to,...holes.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=i*u-1e-6&&v<=(i+1)*u+1e-6).sort((a,b)=>a-b)
  for(let c=1;c<cuts.length;c++){
   const a=cuts[c-1],b=cuts[c],m=(a+b)/2;if(b-a<.002||m<from||m>to)continue
   const gaps=holes.filter(h=>m>h[0]&&m<h[1]);let y=bottom
   const put=(lo,hi,color)=>{
    let parts=[[lo,hi]]
    for(const [,,s,e]of gaps)parts=parts.flatMap(([v,w])=>[[v,Math.min(w,s)],[Math.max(v,e),w]].filter(([x,z])=>z-x>.002))
    for(const [v,w]of parts)part.wall(pos(a),pos(b),v,w,color,code)
   }
   let color=boards[3]
   for(let j=0;j<list[i].length;j+=2){const v=bottom+(top-bottom)*(1+parseInt(list[i][j],16))/16;color=boards[Number(list[i][j+1])];put(y,v,color);y=v}
   if(extend)put(top,extend,color)
  }
 }
}
const flip=(s,n)=>s.split('.').slice(0,n).reverse().join('.')
export function facade(){
 const part=buildPart(),{wall,lid,bar,round,polygon}=part
 // 小さい展示室。扉列は60〜130mm前へ出た幕板の下に収まる。
 const s=[3.62,101.405],t=[13.092,101.429],door=flip(endBoards,70)
 const u=a=>a-3.62
 planks(part,s,t,door,.373,3.725,31,{holes:[[0,u(small.stack[1]),0,9],[u(small.panel[1]),u(small.openings[1][1]),0,9]]})
 planks(part,[3.62,101.54],[13.092,101.54],endBoards.split('.').slice(20,90).join('.'),3.725,4.57,31)
 // 右の板壁の下端の沓金、開口の左右と上の見込み。
 wall([small.panel[0],101.37],[small.panel[0],101.42],.40,3.725,dark)
 wall([small.panel[1],101.44],[small.panel[1],101.34],.40,3.725,alloy)
 wall([small.openings[1][1],101.34],[small.openings[1][1],101.44],.40,3.725,boards[3],30)
 // 左の扉の内側に見える、厚い壁の小口の板。
 planks(part,[small.pier,101.40],[small.pier,small.thick],southBoards[1].split('.').slice(3,7).join('.'),.40,3.735,30)
 // 大きい展示室の中庭側。角の柱の分を欠き、扉二か所を抜く。
 const o=[5.783,115.667],d=[20.534,115.667],v=a=>a-5.783,L=large.openings
 planks(part,o,d,southBoards[2],.254,4.524,31,{from:v(6.22),to:v(20.03),extend:4.60,
  holes:[[v(6.22),v(L[0][1]),0,large.door],[v(L[1][0]),v(large.stack[1]),0,large.door]]})
 bar([6.22,115.667],[20.03,115.667],4.51,4.66,.106,iron)
 for(const a of L[0].concat(L[1][0],large.stack[1]))wall([a,115.66],[a,115.83],.28,large.door,a===L[0][1]||a===L[1][0]?alloy:boards[3],a===L[0][1]||a===L[1][0]?0:30)
 lid([6.22,115.745],[large.wing,115.745],.156,large.door,shade)
 // 閉じた四枚の板の合わせ目。
 for(let i=1;i<4;i++){const a=L[0][1]+(L[1][0]-L[0][1])*i/4;bar([a-.006,115.664],[a+.006,115.664],.30,large.door-.02,.010,dark)}
 // 背面の壁は、金物の高さまで板が続く。段の面も板張り。
 const back=southBoards[4].split('.'),width=(133.346-115.667)/back.length
 for(let i=0;i<back.length;i++){
  const b0=115.667+i*width,b1=Math.min(130.484,b0+width);if(b1<116.09||b0>=130.47)continue
  wall([20.534,Math.max(b0,116.06)],[20.534,b1],3.736,4.62,boards[Number(back[i].at(-1))],30)
 }
 bar([20.534,116.06],[20.534,130.484],4.56,4.66,.106,iron)
 planks(part,[5.783,130.492],[20.534,130.492],southBoards[3],3.69,4.62,31)
 bar([5.80,130.484],[20.55,130.484],4.56,4.66,.10,iron)
 // 街路側の壁だけは上へ立ち上がる。その裏と小口を閉じ、屋根を水平に戻す。
 wall([5.955,116.06],[5.955,130.484],4.58,5.07,shade)
 wall([5.783,130.486],[5.955,130.486],4.60,5.07,boards[2],31)
 bar([5.811,116.06],[5.811,130.46],5.056,5.116,.083,shade)
 polygon([[5.955,115.69,4.60],[5.955,130.46,4.60],[20.51,130.46,4.60],[20.51,115.69,4.60]],shade)
 // 欠き込みの内側と、足元の金物の張り直し。
 wall([6.22,115.667],[6.22,116.06],.02,4.60,boards[3],30);wall([5.783,116.06],[6.22,116.06],.02,4.60,boards[2],31);wall([5.783,116.06],[5.955,116.06],4.60,5.07,boards[2],31)
 wall([20.03,115.667],[20.03,116.06],.02,4.60,boards[2],30);wall([20.03,116.06],[20.534,116.06],.02,4.60,boards[3],31)
 bar([5.807,116.06],[5.807,130.484],-.021,.254,.046,sole);bar([20.510,116.06],[20.510,130.484],-.021,.254,.046,sole)
 // 街路側の先頭の列は、欠き込みの線で終わらせる。
 const front=southBoards[0].split('.'),pitch=(130.484-115.667)/front.length
 for(let i=0;i<front.length;i++){
  const b0=115.667+i*pitch,b1=b0+pitch;if(b1<=116.062||b1>=116.10)continue
  let y=.254;for(let j=0;j<front[i].length;j+=2){const h=.254+(5.078-.254)*(1+parseInt(front[i][j],16))/16;wall([5.783,116.06],[5.783,b1],y,h,boards[Number(front[i][j+1])],30);y=h}
 }
 // 角の二本の柱を地面まで。
 for(const [c,h]of [[[5.988,115.793],4.99],[[20.282,115.793],3.72]]){
  round(c,.0,h,.179,.179,0xbcb7b4,16);round(c,.0,.34,.196,.196,0x928a83,16)
 }
 // 棟を受ける二本の柱と小さい展示室をつなぐ、水平の繋ぎ材。
 bar([-1.24,105],[-1.30,101.56],4.26,4.36,.09,iron);bar([13.159,105],[13.07,101.56],4.26,4.36,.09,iron)
 // 中庭側の壁の換気口三つ。
 for(const a of [16.4,16.9,17.3]){
  const at=(i,b,r)=>[a+r*Math.cos(i*Math.PI/6),b,4.33+r*Math.sin(i*Math.PI/6)]
  for(let j=0;j<12;j++)polygon([at(j,115.664,.10),at(j+1,115.664,.10),at(j+1,115.565,.10),at(j,115.565,.10)],0x847c7a)
  polygon(Array.from({length:12},(_,i)=>at(i,115.565,.10)),0xada9af)
 }
 // 開いた端の扉の、板を張った側。
 for(const l of leaves){
  const w=l.w/2+.002,a=l.p[0]-l.white*w,n=Math.round(Math.abs(l.q[1]-l.p[1])/.1366)
  planks(part,[a,l.p[1]],[a,l.q[1]],southBoards[1].split('.').concat(southBoards[3].split('.')).slice(l.p[0]>10?14:2,(l.p[0]>10?14:2)+n).join('.'),l.y0,l.y1,30)
 }
 return part
}
const knots=(...lists)=>[...new Set(lists.flat().map(v=>Math.round(v*1000)/1000))].sort((a,b)=>a-b)
const run=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
export function pavement(kit){
 // 既存の地盤の測点と扉・壁の線を節にし、その間は約60cmで割る。
 const thin=l=>{const o=[l[0]];for(let i=1;i<l.length;i++){const n=Math.ceil((l[i]-l[i-1])/.66);for(let k=1;k<=n;k++)o.push(l[i-1]+(l[i]-l[i-1])*k/n)}return o}
 const A=thin(knots([-5.2,-4.81,-4,-3.5,-3,-2.6,-2,-1.5,-1.4,-1.2,-.5,0,1,2,2.7,3.5,3.62,5,5.783,8,9.98,11.6,13.092,15.07,17,20.534,22,24]))
 const B=thin(knots([94.05,95,97,99,100.249,101.36,101.54,102,103,104,105,106,107,108,109,111,113,115.667,116.7,117.8,119.1,121,123,125,127,130.484],[extent.north]))
 for(let i=1;i<A.length;i++)for(let j=1;j<B.length;j++){
  const a=[A[i-1],A[i]],b=[B[j-1],B[j]],m=[(a[0]+a[1])/2,(b[0]+b[1])/2]
  if(!paved(...m))continue
  // 端の節は同じ区画の内側の値を使い、壁の線で隣の高さと混ざらないようにする。
  const h=(x,y)=>level(x+(m[0]-x)*.002,y+(m[1]-y)*.002)
  kit.face([[a[0],b[0],h(a[0],b[0])],[a[1],b[0],h(a[1],b[0])],[a[1],b[1],h(a[1],b[1])],[a[0],b[1],h(a[0],b[1])]],0xab947f,BRICK,[0,0,1])
 }
 // 扉の外の溝蓋と、扉のレール。
 const strip=(p,q,w,y,color,kind)=>{const n=Math.ceil((q-p)/.7);for(let i=0;i<n;i++){const a=p+(q-p)*i/n,c=p+(q-p)*(i+1)/n;kit.face([[a,w[0],level(a,w[0])+y],[c,w[0],level(c,w[0])+y],[c,w[1],level(c,w[1])+y],[a,w[1],level(a,w[1])+y]],color,kind,[0,0,1])}}
 strip(3.70,13.05,[101.575,101.665],.004,0x6d6c68,RAIL);strip(3.70,12.97,[101.385,101.43],.005,0xd8d8d4,METAL)
 strip(6.26,15.07,[115.535,115.625],.004,0x6d6c68,RAIL);strip(6.26,15.07,[115.655,115.70],.005,0xd8d8d4,METAL)
}
export function rooms(kit,spots){
 const {wall,sheet,box,block,rod,round,face}=kit
 // 小さい展示室の内壁と天井。
 {const {a0,a1,b0,b1,thick,pier,floor,ceiling:h,door}=small,f=floor-.02
  wall([a0,b0],[a1,b0],f,h,inner,PAINT,[0,1],.55);wall([a0,b0],[a0,thick],f,h,inner,PAINT,[1,0],.6);wall([a1,b0],[a1,b1+.03],f,h,inner,PAINT,[-1,0],.6)
  wall([a0,thick],[pier,thick],f,h,inner,PAINT,[0,-1],.8)
  wall([small.panel[0],b1],[small.panel[1],b1],f,door+.03,white,PAINT,[0,-1],.8);wall([pier,101.38],[a1,101.38],door+.02,h,inner,PAINT,[0,-1],1.6)
  sheet([a0,b0,h],[a1-a0,0,0],[0,101.40-b0,0],ceiling,BOARD,[0,0,-1],1.4)
  // 天井埋込みの空調二台。
  for(const c of [[1.7,98.05],[-.45,95.35]]){block(c,.95,.95,h-.03,h-.002,0xc8c5bd,PAINT);for(const k of [-1,1]){block([c[0],c[1]+k*.36],.62,.055,h-.034,h-.0305,0x2a2926,PAINT);block([c[0]+k*.36,c[1]],.055,.62,h-.034,h-.0305,0x2a2926,PAINT)}}
 }
 // 大きい展示室。扉のない右側は、壁の厚みが柱を包む。
 {const {a0,a1,b0,b1,back,wing,floor,ceiling:h,door}=large,f=floor-.02,L=large.openings
  wall([a0,b0],[a0,b1],f,h,inner,PAINT,[1,0],.6);wall([a0,b1],[a1,b1],f,h,inner,PAINT,[0,-1],.6);wall([a1,back],[a1,b1],f,h,inner,PAINT,[-1,0],.4)
  wall([wing,back],[a1,back],f,h,inner,PAINT,[0,1],.45);wall([wing,115.70],[wing,back],f,h,inner,PAINT,[-1,0],.8)
  wall([L[0][1],b0],[L[1][0],b0],f,door,white,PAINT,[0,1],.7);wall([a0,b0],[wing,b0],door,h,inner,PAINT,[0,1],1.2)
  sheet([a0,b0,h],[a1-a0,0,0],[0,b1-b0,0],ceiling,BOARD,[0,0,-1],1.4)
 }
 // 扉の白い面と小口。
 for(const {p,q,w,y0,y1,white:k}of leaves){
  const a=p[0]+k*w/2;wall([a,p[1]],[a,q[1]],y0,y1,white,PAINT,[k,0],.7)
  const e=Math.sign(q[1]-p[1]);wall([p[0]-w/2,q[1]],[p[0]+w/2,q[1]],y0,y1,alloy,METAL,[0,e]);sheet([p[0]-w/2,p[1],y1],[w,0,0],[0,q[1]-p[1],0],alloy,METAL,[0,0,1],2)
 }
 // 折り畳んだ扉の束。小口は白く、中央に蝶番の線が通る。
 for(const {p,q,w,y0,y1}of stacks){
  const e=Math.sign(q[1]-p[1])
  box(p,q,w,y0,y1,white,PAINT,{step:.8})
  for(const x of [-.037,.037])box([p[0]+x-.003,q[1]+e*.002],[p[0]+x+.003,q[1]+e*.002],.006,y0+.02,y1-.02,0x6f6d6a,METAL)
  for(let y=y0+.12;y<y1;y+=.30)box([p[0]-.011,q[1]+e*.004],[p[0]+.011,q[1]+e*.004],.010,y,y+.075,0xa9a7a2,METAL)
 }
 // 庇の投光器六台。
 for(const [list,b,e,y]of [[[2.07,5.01,7.82],101.54,1,4.05],[[7.14,9.49,11.94],115.667,-1,4.12]])for(const a of list){
  block([a,b+e*.02],.10,.05,y-.05,y+.05,0xb9b6b0,METAL);rod([a,b+e*.04,y],[a,b+e*.15,y],.014,0xa6a39d,METAL)
  for(const k of [-.075,.075]){rod([a+k,b+e*.13,y+.03],[a+k,b+e*.27,y-.055],.052,0xb4b1ab,METAL,8,.058);face(Array.from({length:8},(_,i)=>{const t=i*Math.PI/4;return [a+k+.046*Math.cos(t),b+e*(.272+.018*Math.sin(t)),y-.057+.042*Math.sin(t)]}),0x55524c,METAL)}
 }
 // 棟木と梁の投光器六台、壁の上から屋根裏を照らす小さな灯り八台。
 for(const {p,d}of spots.yard.slice(0,6)){
  const e=p.map((v,i)=>v+d[i]*.10),s=p.map((v,i)=>v-d[i]*.10)
  rod([p[0],p[1],p[2]+.34],[p[0],p[1],p[2]+.05],.018,0x8c8984,METAL);rod(s,e,.095,0x77746f,METAL,8,.115);rod(e,e.map((v,i)=>v+d[i]*.004),.10,0xf4f6ff,LENS,8,.012)
 }
 for(const [b,e,list,y]of [[101.50,1,[-.4,4.4,8.0,11.4],4.62],[115.71,-1,[7.6,10.9,14.2,17.8],4.66]])for(const a of list){block([a,b],.13,.10,y,y+.09,0x6d6a66,METAL);face([[a-.05,b-.035,y+.092],[a+.05,b-.035,y+.092],[a+.05,b+.035,y+.092],[a-.05,b+.035,y+.092]],0xffe6b8,LENS,[0,0,1])}
 // 展示の仕切り。1.5m幅の板を継ぐ。
 for(const {p,q,w,top}of partitions){
  box(p,q,w,large.floor-.01,top,screen,PAINT,{step:.4})
  for(let a=p[0]+1.5;a<q[0]-.1;a+=1.5)for(const e of [-1,1])box([a-.004,p[1]+e*(w/2+.002)],[a+.004,p[1]+e*(w/2+.002)],.006,large.floor,top,0xa3a7aa)
 }
}
// 照明レールと灯具。灯りの位置は焼き付けの計算と共用する。
export function lights(kit,spots){
 const {rod,box}=kit,pale=0xd8d5cd
 const rail=(p,q,h,drop)=>{box(p,q,.034,h-.035,h-.012,pale,METAL);if(drop)box(p,q,.05,h-.012,h,pale,METAL)}
 for(const b of [100.10,98.35,96.60])rail([.6,b],[12.3,b],small.ceiling)
 rail([7.2,117.50],[19.2,117.50],large.ceiling);rail([18.35,117.0],[18.35,128.6],large.ceiling);rail([8.6,119.62],[12.4,119.62],large.ceiling)
 rail([16.2,122.50],[18.35,122.50],large.ceiling);rail([7.4,126.60],[13.2,126.60],large.ceiling);rail([8.0,121.2],[8.0,126.0],large.ceiling)
 for(const [list,h]of [[spots.large,large.ceiling],[spots.small,small.ceiling]])for(const {p,d}of list){
  const e=p.map((v,i)=>v+d[i]*.085),s=p.map((v,i)=>v-d[i]*.085)
  rod([p[0],p[1],h-.03],[p[0],p[1],p[2]],.011,pale,METAL)
  rod(s,e,.036,pale,METAL,8);const t=e.map((v,i)=>v+d[i]*.003);rod(e,t,.030,0xffedc8,GLOW,8,.006)
 }
}
