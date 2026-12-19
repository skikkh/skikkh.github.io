// 風の広場の屋外展示。表面の小さい反射や位置の外れた点は重心に使わない。
// 259-1、260-1、261-1、262-2・3。水平と高さは wind-forms と同じ基準。
import * as T from './lib/three.module.min.js'
import {at,buildPart,inside,length,mix,rad,side,site,within} from './wind-forms.js'
import {surfaces,foot,pile} from './wind-survey.js'

// ミリメートルの差分を、XYZ と面の通し番号に戻す。
function restore(s,stride,count){
 const data=atob(s),row=new Int32Array(stride)
 let cursor=0
 const out=new Int32Array(count*stride)
 for(let i=0;i<out.length;i++){
  let d=0,r=0,u
  do{
   if(cursor>=data.length||r>21)throw new Error('風の広場の座標')
   u=data.charCodeAt(cursor++)
   d|=(u&127)<<r;r+=7
  }while(u&128)
  out[i]=row[i%stride]+=(d>>>1)^-(d&1)
 }
 return out
}
function sculpture(mat){
 const points=[],uv=[],idx=[],colors=[]
 for(const [part,[nv,nt,coords,tris]] of surfaces.entries()){
  const first=points.length/3
  const tv=restore(coords,3,nv),ti=restore(tris,1,3*nt)
  for(let i=0;i<tv.length;i+=3){
   const a=tv[i]*.001,h=tv[i+1]*.001,b=tv[i+2]*.001
   points.push(...site(a,b,h))
   uv.push(-3,part+16)
   colors.push(.23,.294,.278)
  }
  for(const i of ti)idx.push(first+i)
 }
 const geom=new T.BufferGeometry()
 geom.setIndex(idx)
 geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geom.computeVertexNormals();geom.computeBoundingSphere()
 const obj=new T.Mesh(geom,mat)
 obj.name='緑色の像と尾・風の広場'
 obj.userData.group=25
 return obj
}
// 石に囲われた下面をつなぐ。石の頂点は点群の局所極大から、見えない面は内側へ収める。
function rockBed(part){
 const {polygon,wall,bar,round}=part
 const p=[-14.111,93.282]
 let r=89
 const unit=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)
 const inner=foot.map(q=>mix(q,p,.155))
 for(let i=0,j=inner.length-1;i<inner.length;j=i++){
  wall(inner[i],inner[j],-.012,.122,0x140e10,18)
  polygon([[...inner[i],.122],[...inner[j],.122],[...p,.287]],0x1e1618,18)
 }
 const v=restore(pile[1],6,pile[0])
 function stone(a,b,h,x,z,t){
  const low=[],top=[],n=7,c=Math.cos(t),s=Math.sin(t)
  const col=[0x2a2324,0x181416,0x272124,0x2c1f1c,0x191615,0x241e20,0x201a18][Math.floor(unit()*7)]
  const off=unit()*.72
  for(let j=0;j<n;j++){
   const w=j*Math.PI*2/n+off+.17*(unit()-.5)
   const i=z*Math.cos(w),k=x*Math.sin(w)
   const u=c*i-s*k,y=s*i+c*k,f=.893+unit()*.211
   low.push([a+u*f,b+y*f,-.006+unit()*.021])
   const e=.54+unit()*.536
   top.push([a+u*e,b+y*e,h*(.492+unit()*.419)])
  }
  for(let i=0,j=n-1;i<n;j=i++){
   polygon([low[j],top[j],top[i],low[i]],col,18)
   polygon([top[i],top[j],[a,b,h]],col,18)
  }
 }
 for(let i=0;i<v.length;i+=6){
  const a=v[i]*.001,b=v[i+1]*.001,h=v[i+2]*.001
  stone(a,b,h,v[i+3]*.001,v[i+4]*.001,v[i+5]*.01)
  if((i%12)===0){
   const [x,z]=mix([a,b],p,.061)
   stone(x-.067,z+.024,h+.026,.088,.127,v[i+5]*.01-.856)
  }
 }
 // 足元の解説板。白地と傾斜枠は測定し、読めない説明文は加えない。
 const sign=(u,v)=>[-12.72+.966*v-.258*u,92.423+.258*v+.966*u]
 const lo=-.198,hi=.229
 for(const d of [lo+.012,hi-.012]){
  bar(sign(d,-.049),sign(d,.169),-.012,.012,.018,0xd4d4da)
  bar(sign(d,.169),sign(d,-.069),-.003,.019,.018,0xcfcfd1,0,.508)
  bar(sign(d,-.066),sign(d,-.071),.009,.507,.015,0x909197)
 }
 const edges=[lo,hi].map(u=>[sign(u,.066),sign(u,-.079)])
 polygon([[...edges[0][0],.229],[...edges[1][0],.229],[...edges[1][1],.49],[...edges[0][1],.49]],0xf5f5fc,19)
 bar(sign(lo,-.081),sign(hi,-.081),.48,.496,.012,0xccccd6)
}
// 259-2、260-0、261-0、262-3・4。図面は判別できる色分けのみ。
// 同一の512角に現地で読めた文字と像の細線を分けて記録し、遠方で縮小されるようにする。
function details(){
 const page=document.createElement('canvas')
 page.width=page.height=512
 const p=page.getContext('2d')
 p.fillStyle='#dddde6'
 p.fillRect(0,0,224,512)
 function shape(path,col,width=0){
  const s=new Path2D(path)
  if(width){p.strokeStyle=col;p.lineWidth=width;p.stroke(s)}
  else{p.fillStyle=col;p.fill(s)}
 }
 p.lineJoin='round'
 p.lineCap='round'
 shape('M39 43V11M24 23L39 11L54 23','#20222c',4.4)
 p.beginPath();p.roundRect(18,52,99,33,16)
 p.fillStyle='#86b654';p.fill()
 p.fillStyle='#fcfffa';p.textAlign='center';p.textBaseline='middle'
 p.font='bold 20px sans-serif';p.fillText('L',36,69)
 p.font='bold 14px sans-serif';p.fillText('02–04',79,69,56)
 // 259-2。上側の細い緑地と下側の楕円、右に水色の折れ、下段の凡例。
 p.fillStyle='#d7d9e3';p.fillRect(16,147,192,289)
 shape('M51 160H105V254H169V305H148V401H48Z','#c5dbb8')
 shape('M57 170H99V213H57ZM59 219H80V246H59ZM86 219H99V252H86ZM109 260H156V288H109Z','#aecd9a')
 shape('M54 215H101V239H84V279H152V302H52V257H84M102 252H166V292M79 283V302M113 281V302M135 286V302','#eef0ec',5)
 shape('M166 229H204V379H165Z','#c4cbd9')
 shape('M169 294V365H201M132 421H203','#a3bfd6',11)
 shape('M51 404H203M51 412H203M51 424H203','#afb6c5',1.5)
 p.fillStyle='#afd39a';p.beginPath();p.ellipse(91,351,39,46,0,0,Math.PI*2);p.fill()
 p.strokeStyle='#dce9c9';p.lineWidth=4;p.stroke()
 shape('M62 343H119V365H62ZM53 354H130M94 310V321M94 382V400','#c9dfad',3)
 shape('M49 187V396M112 177V248M162 258V302M139 304V391H200','#909ba6',1.2)
 p.fillStyle='#bf4052';p.fillRect(54,250,26,13)
 shape('M72 249L78 241L78 251','#bf4052')
 // 正面の3文字状の凹みと、胸飾りの縁。小さい点列や解説板の原文は補完しない。
 p.translate(225,0)
 const marks=[
  'M62 235 Q48 225 58 216 Q69 213 72 223 L72 283 Q72 292 83 288 Q83 280 75 282',
  'M115 249 Q136 228 152 247 L152 289 L130 264 Q116 266 118 277 Q121 284 128 276 M117 247 L116 275',
  'M185 251 Q202 230 221 247 L221 289 M185 251 L191 256 Q183 263 185 289',
  'M0 65 Q126 83 286 55 M117 74 V83 M106 99 Q81 79 92 77 M174 96Q195 77 180 70',
  'M139 98 C107 81 117 68 139 82 C165 61 176 80 139 98Z'
 ]
 for(const s of marks){
  shape(s,'rgba(40,37,43,.92)',5.3)
  p.save();p.translate(1.4,1.2);shape(s,'#bec3bc',1.65);p.restore()
 }
 const tex=new T.CanvasTexture(page)
 tex.anisotropy=2
 return tex
}
const poleAt=[-10.22,91.092],faceAt=[-12.287,86.08]
const spotAt=[-13.666,90.04]
function fixture(part){
 const {polygon,round,wall,bar,pole}=part
 const body=0x171c24,white=0xe6e5ee
 const p=(u,v)=>[faceAt[0]+u+.021*v,faceAt[1]-.021*u+v]
 bar(p(-.56,0),p(.56,0),-.014,.322,.417,0x2a2c35)
 bar(p(-.613,0),p(.613,0),.32,.347,.503,body)
 bar(p(-.594,0),p(.594,0),.347,3.234,.465,white)
 bar(p(-.611,0),p(.611,0),3.234,3.263,.491,body)
 for(const i of [-1,1])for(const j of [-1,1])pole(p(i*.594,j*.231),.341,3.243,.027,body)
 polygon([[...p(-.582,.237),.349],[...p(.582,.237),.349],[...p(.582,.237),3.234],[...p(-.582,.237),3.234]],white,20,1)
 // 円盤頭の柱。旗は測定時のふくらみと両端のずれを保持。
 const C=poleAt
 round(C,-.017,.154,.138,.134,body,16)
 round(C,.135,4.661,.112,.102,body,16)
 round(C,4.653,5.794,.084,.077,body,16)
 round(C,5.76,5.836,.081,.269,0x151b20,24)
 round(C,5.831,5.937,.279,.282,body,24)
 round(C,5.936,5.969,.282,.136,0x31323a,24)
 for(let i=0;i<24;i++){
  const a=Math.PI*i/12,b=Math.PI*(i+1)/12
  polygon([[...at(C,.131,a),5.775],[...at(C,.252,a),5.817],[...at(C,.252,b),5.817],[...at(C,.131,b),5.775]],0xc5c6c5,22)
 }
 bar([-10.514,91.094],[-10.295,91.094],1.263,1.858,.255,body)
 const P=(s,y)=>[C[0]+.092+(.747-.078*(1-y))*s,C[1]-.081*(1-y)-.305*s*(1-y)-.049*Math.sin(s*4.+1.31)*(1-y),2.672+y*1.649]
 for(let i=0;i<7;i++)for(let j=0;j<7;j++){
  const a=i/7,b=(i+1)/7,c=j/7,d=(j+1)/7
  polygon([P(a,c),P(b,c),P(b,d),P(a,d)],white,21)
 }
 for(const h of [2.667,4.337]){
  const A=P(0,h<3?0:1),B=P(1,h<3?0:1)
  bar(A.slice(0,2),B.slice(0,2),h-.012,h+.012,.025,0x474c53)
  round(C,h-.037,h+.032,.117,.117,0x212530,14)
 }
 // 器具の向きと寸法は高さ別の断面と、261-1の側面を使用。
 const base=[-13.552,90.313]
 pole(spotAt,-.006,.798,.169,body,.094)
 round(base,-.005,.034,.174,.171,0x343840)
 const s=side(base,[-14.109,93.318])
 for(const h of [-.116,.116])bar(s(.018,h),s(.044,h),.027,.229,.022,body)
 const point=(u,r,q)=>[...s(.048+.79*u-.613*r*Math.cos(q),r*Math.sin(q)),.222+.613*u+.79*r*Math.cos(q)]
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,b=(i+1)*Math.PI/8
  for(const [u,v,r,g]of [[-.132,.071,.095,.128],[.071,.145,.128,.129]]){
   polygon([point(u,r,a),point(u,r,b),point(v,g,b),point(v,g,a)],body)
  }
  polygon([point(.145,.129,a),point(.145,.129,b),point(.145,.103,b),point(.145,.103,a)],0x1c2023)
  polygon([point(.144,.103,a),point(.144,.103,b),point(.144,0,0)],0xa9aeb9,23)
  polygon([point(-.132,.095,b),point(-.132,.095,a),point(-.132,0,0)],body)
 }
}
// 255-2/3、256-2。移動式送風機の形状は06OC95674A、位置と囲いはVR撮影時。
const cordon=[[-10.407,56.292],[-10.535,54.852],[-11.608,55.016],[-11.576,56.294]]
function cooler(part){
 const {bar,polygon,round}=part
 const dark=0x1c1e25,iron=0x313338,shadow=0x0f1017
 const s=side([-11.452,55.631],[-10.452,55.592])
 // 車輪と樹脂槽。底は細く、蓋から後輪へ向けて後ろへ張り出す。
 for(const u of [.08,.985])for(const v of [-.255,.255]){
  round(s(u,v),.103,.21,.028,.026,iron,6)
  const d=t=>[...s(u+.087*Math.cos(t),v),.087+.087*Math.sin(t)]
  const wheel=[]
  for(let i=0;i<12;i++)wheel.push(d(Math.PI*i/6))
  for(const sign of [-1,1]){
   const r=wheel.map(([x,z,y])=>[x,z+sign*.036,y])
   polygon(r,shadow)
   for(let i=0;i<12;i++){const j=(i+1)%12;polygon([r[i],r[j],wheel[j],wheel[i]],0x171720)}
  }
 }
 let prev
 for(const [y,l,r,v,c]of [[.161,.002,1.117,.321,iron],[.222,-.012,1.116,.343,dark],[.324,-.017,1.097,.378,dark],[.342,-.017,1.104,.38,shadow],[.388,-.016,1.056,.378,dark],[.844,-.042,.934,.383,dark],[.883,-.044,.921,.376,shadow],[.923,-.041,.917,.369,iron],[1.003,-.02,.859,.347,dark],[1.041,.014,.807,.328,iron]]){
  const m=[]
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,w=t=>Math.sign(t)*Math.pow(Math.abs(t),.45)
   m.push([...s((l+r)*.5+(r-l)*.5*w(Math.cos(a)),.02+v*w(Math.sin(a))),y])
  }
  if(prev)for(let i=0;i<16;i++){
   const j=(i+1)%16
   polygon([prev[i],prev[j],m[j],m[i]],c)
  }
  else polygon(m.slice().reverse(),shadow)
  prev=m
 }
 polygon(prev,iron)
 for(const v of [-.232,.232])bar(s(.837,v),s(1.054,v),.879,.916,.037,iron)
 bar(s(1.041,-.251),s(1.041,.251),.879,.92,.039,iron)
 round(s(0,0),1.012,1.197,.049,.057,iron)
 round(s(.15,.18),1.035,1.092,.092,.092,shadow)
 // 筒の内側と両端の保護網。撮影時の作動や噴霧は未確定。
 const ring=(u,r,i)=>[...s(u,r*Math.cos(i*Math.PI/12)),1.509+r*Math.sin(i*Math.PI/12)]
 for(const [l,r,x,y,c]of [[-.307,.277,.342,.338,iron],[-.324,-.288,.356,.356,dark],[.269,.326,.35,.349,dark],[.325,.326,.35,.317,dark],[-.324,-.324,.356,.327,dark],[-.325,.326,.327,.317,shadow],[-.089,-.091,.326,.002,0x161821],[.044,.044,.322,.002,0x11121a]]){
  for(let i=0;i<24;i++)polygon([ring(l,x,i),ring(l,x,i+1),ring(r,y,i+1),ring(r,y,i)],c)
 }
 for(const f of [-1,1]){
  const face=.274*f
  for(let i=0;i<24;i++){
   for(const r of [.104,.171,.24,.301])polygon([ring(face,r,i),ring(face,r,i+1),ring(face,r+.006,i+1),ring(face,r+.006,i)],0x383942)
   if(!(i%2))polygon([ring(face,.077,i),ring(face,.323,i),ring(face,.323,i+.089),ring(face,.077,i+.25)],0x2e3038)
   polygon([ring(face+.003,.095,i),ring(face+.003,.095,i+1),ring(face+.003,0,i)],0x353742)
  }
 }
 for(const v of [-.31,.31]){
  round(s(.177,v),.831,.968,.017,.019,0x555761,6)
  bar(s(.137,v),s(.249,v),.94,.983,.013,0xe4e4dc,0,-.044)
 }
 // 外側の3辺。内側の植込みに新しい横棒を設けない。
 for(let j=0;j<4;j++){
  const p=cordon[j],v=at(p,.169,-.103)
  bar(mix(p,v,-1),v,0,.033,.346,0x222229)
  round(p,.033,.065,.146,.138,0xe8e7e1)
  round(p,.065,.709,.134,.031,0xf5f4f0)
  round(p,.446,.541,.078,.06,0xb52d41)
  round(p,.36,.424,.091,.08,0x224476)
  if(j===3)continue
  const q=cordon[j+1]
  for(let k=0;k<9;k++)bar(mix(p,q,k/9),mix(p,q,(k+1)/9),.591,.62,.029,k%2?0x233983:0xe0e6ec)
 }
}

// Kaze-14と17。植樹帯に沿って各席の軸が少しずつ違う。座標は06OC95674A・3A等。
function edgeAxes(u,d,angle){
 const c=Math.cos(rad(angle)),s=Math.sin(rad(angle))
 return (x,y)=>[-u-c*x+s*y,d+s*x+c*y]
}
const seats=[edgeAxes(12.072,81.896,-8.5),edgeAxes(12.167,103.208,-4.5)]
const service=edgeAxes(12.317,99.559,-21.25)
const column=[-12.258,98.769],lamp=[-12.621,98.571]
function walkFittings({bar,wall,polygon,round,pole}){
 for(const f of seats){
  // 淡い板と黒い扁平な脚。板のつなぎは彩度差で示し、細い黒線を並べない。
  const span=.208
  bar(f(0,-.9),f(0,.9),.342,.418,2*span,0xcdb89e)
  for(let j=0;j<4;j++)wall(f(-span+j*.104,-.901),f(-span+(j+1)*.104,-.901),.342,.418,[0xad9882,0xcbb69a,0xb9a184,0xcbb69a][j])
  for(const d of [-.813,.813]){
   for(const h of [0,.311])bar(f(-.19,d),f(.19,d),h,h+(h?.031:.009),.048,0x343135)
   for(const v of [-.178,.178])bar(f(v-.012,d),f(v+.012,d),.009,.311,.048,0x29272a)
  }
 }
 const f=service
 // 用途未特定の筐体。台、扉の周囲、庇の下の黒いすき間。表示は足さない。
 const slab=(w,t,l,h,k)=>bar(f(0,-t/2),f(0,t/2),l,h,w,k)
 slab(.93,1.012,-.003,.145,0xcac6bc)
 slab(.672,.668,.145,.242,0xb2b4b5)
 slab(.699,.69,.242,.842,0x8b9097)
 slab(.71,.706,.842,.878,0x424650)
 slab(.719,.723,.878,.935,0xb8bdc6)
 for(const k of [-1,1]){
  bar(f(k*.351,-.327),f(k*.351,.327),.263,.841,.026,0xb2b6ba)
  bar(f(-.335,k*.35),f(.335,k*.35),.255,.841,.025,0xb0b5bf)
 }
 pole(column,-.003,.783,.176,0x232328,rad(-26.5))
 // 投光器は262-1・2に写る背後側。既設の90m側とは反対。発光強度は未同定。
 const aim=side(lamp,[-14.109,93.318])
 round(lamp,-.004,.028,.126,.122,0x292932,10)
 for(const v of [-.098,.098])bar(aim(-.025,v),aim(.015,v),.025,.187,.016,0x262733)
 const ring=(u,r,i)=>[...aim(.841*u-.541*r*Math.cos(i),r*Math.sin(i)),.176+.541*u+.841*r*Math.cos(i)]
 const center=ring(.106,0,0)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6,b=(j+1)*Math.PI/6
  polygon([ring(-.102,.085,a),ring(-.102,.085,b),ring(.111,.128,b),ring(.111,.128,a)],0x1d1e25)
  polygon([ring(.111,.128,a),ring(.111,.128,b),ring(.106,.099,b),ring(.106,.099,a)],0x17181d)
  polygon([ring(.106,.099,a),ring(.106,.099,b),center],j%2?0x80828b:0x999ca6)
  polygon([ring(-.102,.085,b),ring(-.102,.085,a),ring(-.102,0,0)],0x24232a)
 }
}

// Kaze-25・26。通路側の座3台。植樹帯の折れで向きが変わる。柱の内側は抜く。
const walkSeats=[
 edgeAxes(16.3005,147.3576,21.7651),
 edgeAxes(15.9803,149.9479,-17.2688),
 edgeAxes(16.6204,152.5372,-15.1735)
]
function outerSeats({bar,wall}){
 const pale=[0xd9c6b8,0xd2bfb0,0xdbcabc,0xd5c4b2]
 for(const f of walkSeats){
  // 270-0の上面は4枚、片側の小口では4本が接する。微小な黒の筋を増やさず色と高さを分ける。
  const edge=.166,half=.873,h=.424
  for(let j=0;j<4;j++){
   const x=-edge+.083*(j+.5)
   bar(f(x,-half),f(x,half),.344,h-(j===2?.0015:0),.083,pale[j])
  }
  for(const d of [-.793,.793]){
   bar(f(-.161,d),f(.161,d),-.002,.009,.042,0x343339)
   bar(f(-.161,d),f(.161,d),.32,.344,.047,0x27272b)
   for(const s of [-1,1]){
    const x=.154*s
    bar(f(x-.007,d),f(x+.007,d),.009,.32,.044,0x2d2b32)
   }
  }
 }
}
export function exhibits(mat,light){
 const atlas=details()
 mat.uniforms.tex.value=atlas
 mat.addEventListener('dispose',()=>atlas.dispose())
 const part=buildPart()
 rockBed(part)
 fixture(part)
 cooler(part)
 walkFittings(part)
 const base=part.mesh(mat,'風の広場の機器・解説板と石')
 base.userData.group=25
 const small=buildPart()
 outerSeats(small)
 const seat=small.mesh(mat,'風の広場の機器・白膜側の座3台')
 seat.userData.group=25
 return [sculpture(mat),base,seat]
}
export function exhibitsBlock(a,b){
 if(b>146.2&&b<153.73&&a< -15.29&&a> -17.24){
  for(const f of walkSeats)if(within(a,b,f(0,-.797),f(0,.797),.286))return true
 }
 if(b>54.51&&b<56.66&&a> -11.966&&a< -10.046)return inside(a,b,cordon,.31)
 if(a< -11.47&&a> -13.14&&b>80.74&&b<104.34){
  for(const f of seats)if(within(a,b,f(0,-.811),f(0,.811),.327))return true
  if(b>98.14&&b<100.34&&(within(a,b,column,lamp,.241)||
   inside(a,b,[service(-.465,-.506),service(.465,-.506),service(.465,.506),service(-.465,.506)],.106)))return true
 }
 if(b<85.41||b>95.68||a< -16.36||a> -9.72)return false
 if(Math.abs(a+12.287)<.781&&Math.abs(b-86.08)<.43)return true
 if((a+10.213)**2+(b-91.091)**2<.316**2||Math.abs(a+10.426)<.26&&Math.abs(b-91.093)<.298)return true
 if(within(a,b,spotAt,[-13.555,90.31],.331))return true
 if(b>91.18&&b<95.61&&a> -16.38&&a< -11.9)return inside(a,b,foot,.19)||within(a,b,[-15.69,94.06],[-15.21,94.76],.273)
 return false
}
