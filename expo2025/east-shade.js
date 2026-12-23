// 東ゲートマーケットプレイスの通路。店舗の入れ替えと独立し、一般施設215の解放時に一緒に外す。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {eastLines} from './east-lines.js'
const turn=Math.PI*2, blue=0x125fff, red=0xe33446, black=0x24232c, white=0xf5f9ff
const plus=(a,b,s=1)=>a.map((t,i)=>t+s*b[i])
const diff=(a,b)=>plus(a,b,-1)
const lerp=(a,b,t)=>plus(a,diff(b,a),t)
const unit=v=>v.map(t=>t/Math.hypot(...v))
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const up=[0,1,0],side=[1,0,0]
function pieces(){
 const pos=[],normal=[],color=[],idx=[]
 function point(a,v,c){
  pos.push(...a);normal.push(...v);color.push(c>>16,c>>8&255,c&255)
  return pos.length/3-1
 }
 function quad(a,b,c,d,rgb){
  const v=unit(cross(diff(b,a),diff(d,a)))
  const n=point(a,v,rgb);point(b,v,rgb);point(c,v,rgb);point(d,v,rgb)
  idx.push(n,n+1,n+2,n+2,n+3,n)
 }
 function box(x,y,z,w,h,d,c){
  const P=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*d/2]
  for(const s of [-1,1]){
   quad(P(s,-1,-s),P(s,1,-s),P(s,1,s),P(s,-1,s),c)
   quad(P(-s,s,-1),P(-s,s,1),P(s,s,1),P(s,s,-1),c)
   quad(P(-s,-1,s),P(s,-1,s),P(s,1,s),P(-s,1,s),c)
  }
 }
 // 棒、円筒、円錐台。輪は隣接面で共有し、円周上の法線を保つ。
 function tube(a,b,r,c,n=8,t=r){
  const dir=diff(b,a),h=Math.hypot(...dir),axis=unit(dir)
  const i=unit(cross(axis,Math.abs(axis[1])<.88?up:side)),j=cross(axis,i)
  const start=pos.length/3
  for(let k=0;k<n;k++){
   const q=k/n*turn,rad=i.map((x,o)=>x*Math.cos(q)+j[o]*Math.sin(q)),norm=unit(plus(rad,axis,(r-t)/h))
   point(plus(a,rad,r),norm,c);point(plus(b,rad,t),norm,c)
   const u=start+2*k,v=start+2*((k+1)%n)
   idx.push(u,v,u+1,v,v+1,u+1)
  }
 }
 function cap(x,y,z,r,c,n=8){
  const j=point([x,y,z],up,c)
  for(let k=0;k<n;k++){
   const a=k/n*turn
   point([x+r*Math.cos(a),y,z+r*Math.sin(a)],up,c)
   idx.push(j,j+1+(k+1)%n,j+1+k)
  }
 }
 function build(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(new Uint8Array(color),3,true))
  g.setIndex(idx)
  g.computeBoundingSphere()
  return g
 }
 return {box,tube,cap,quad,build}
}
function coneShape(kind){
 const {box,tube,quad,cap,build}=pieces()
 const shaft=(a,b,r,t,c,n=14)=>tube([0,a,0],[0,b,0],r,c,n,t)
 if(kind===3){
  shaft(.002,.026,.156,.15,black,14)
  shaft(.026,.035,.15,.056,0x3e4045)
  shaft(.035,.893,.017,.017,0x252427,8)
  shaft(.862,.934,.036,.036,black,10);cap(0,.934,0,.036,0x4a494c,10)
  return build()
 }
 const plain=kind===2,body=[blue,red,0xe5e7eb][kind]
 const foot=plain?0xe4e7ec:0x34313b
 for(const [r,t,h,c] of [[.185,.18,.019,plain?0xb5bac7:0x211f25],[.18,.169,.036,foot]]){
  const shape=(s,y)=>[[s,y,s-.026],[s-.026,y,s],[-s+.026,y,s],[-s,y,s-.026],[-s,y,-s+.026],[-s+.026,y,-s],[s-.026,y,-s],[s,y,-s+.026]]
  const p=shape(r,h-.0175),q=shape(t,h)
  for(let j=0;j<8;j++){const k=(j+1)%8;quad(p[j],q[j],q[k],p[k],c);if(h>.03)quad(q[j],plus(q[j],q[j].map((v,k)=>k===1?0:-v),.59),plus(q[k],q[k].map((v,k)=>k===1?0:-v),.59),q[k],c)}
 }
 shaft(.036,.054,.147,.143,body)
 const radius=y=>.149-.181*y
 const parts=plain?[.054,.682]:[.054,.235,.34,.454,.546,.682]
 for(let i=1;i<parts.length;i++){
  const a=parts[i-1],b=parts[i];shaft(a,b,radius(a),radius(b),i%2?body:white)
 }
 shaft(.682,.701,.025,.019,body,10);cap(0,.701,0,.019,body,10)
 if(!plain){
  for(let k=0;k<6;k++){
   const a=k*turn/6,dir=[Math.sin(a),0,Math.cos(a)]
   function at(y,u){
    const d=radius(y)+.0035
    return [dir[0]*d+dir[2]*u,y,dir[2]*d-dir[0]*u]
   }
   for(let j=0;j<6;j++){
    const p=j*Math.PI/6,q=(j+1)*Math.PI/6
    const v=(q,s)=>at(.144+.045*Math.cos(q),s*.023*Math.sin(q))
    // 逆光でも読み取れる底側の抜き。
    if(!j||j===5)continue
    quad(v(p,-1),v(q,-1),v(q,1),v(p,1),0x11223f)
   }
  }
 }
 return build()
}
function poleShape(kind){
 const {box,tube,build}=pieces()
 if(kind===3){
  box(.5,.889,0,1,.046,.004,0x252321)
 }else{
  const n=kind===2?1:9
  for(let k=0;k<n;k++){
   tube([k/n,.595,0],[(k+1)/n,.595,0],.015,k%2===0?0xedf2f8:0x1167c5,6)
  }
  for(const x of [0,1]){
   tube([x,.572,0],[x,.602,0],.031,kind===2?white:0x4269ad,8)
  }
 }
 return build()
}
function posts(add,lines){
 const compose=(x,y,z,a,s=1)=>{
  const m=new T.Matrix4().makeRotationY(a)
  m.scale(new T.Vector3(s,1,1));m.setPosition(x,y,z)
  return m
 }
 // 材質ごとに一式だけ生成する。同じ姿勢やわずかな向きの違いを座標に固定する。
 for(let k=0;k<=3;k++){
  const arr=lines.cones.filter(p=>p[2]===k)
  const cs=arr.map(([x,z])=>compose(x,0,z,.194*Math.cos(713*x+113*z)))
  add(['青い列','赤い目印','白い列','黒い仕切り'][k],coneShape(k),cs)
  const bs=lines.bars.filter(p=>p[2]===k).map(([[x,z],[u,v]])=>compose(x,0,z,Math.atan2(z-v,u-x),Math.hypot(u-x,v-z)))
  if(bs.length)add('連結棒'+k,poleShape(k),bs)
 }
}
function notices(g,{board,signs}){
 const {box,tube}=g
 for(const [x,z] of signs){
  // 札は列に向く。正面通路から見ると小口が手前に来る。
  const a=x< -3?1.228:-.745,sn=Math.sin(a),cs=Math.cos(a)
  function card(u,v,t,w,h,d,c){
   const P=(i,j,k)=>[x+cs*(u+i*w/2)-sn*(t+k*d/2),v+j*h/2,z+sn*(u+i*w/2)+cs*(t+k*d/2)]
   for(const s of [-1,1]){
    g.quad(P(s,-1,-s),P(s,1,-s),P(s,1,s),P(s,-1,s),c)
    g.quad(P(-s,s,-1),P(-s,s,1),P(s,s,1),P(s,s,-1),c)
    g.quad(P(-s,-1,s),P(s,-1,s),P(s,1,s),P(-s,1,s),c)
   }
  }
  tube([x,.66,z],[x,.887,z],.024,0xf0ad44)
  card(0,.967,0,.315,.261,.049,0xffae38)
  card(0,.969,0,.28,.229,.052,0xf4efe7)
  // 156-1の文字は判読できない。欄の大きさと、見えている色面を残す。
  card(-.039,1.06,+.027,.177,.014,.003,0x943035)
  for(let i=0;i<3;i++){
   const y=1.02-.062*i
   card(-.079,y,+.027,.102,.052,.002,0x647ea8)
   for(let j=0;j<3;j++)card(+.051,y+.015-.016*j,+.027,.134-.015*((i+j)%3),.009,.002,j===0?0xc26760:0x827c81)
  }
 }
 const [x,z]=board
 for(const s of [-1,1]){
  for(const q of [-1,1])tube([x+s*.317,0,z+.282*q],[x+s*.317,1.214,z],.017,black,6)
  tube([x+s*.317,.501,z+.172],[x+s*.317,.501,z-.172],.012,black,5)
 }
 const P=(u,t,d)=>[x+u,.178+t,z+.248-.23*t+d]
 g.quad(P(-.303,0,0),P(.303,0,0),P(.303,1,0),P(-.303,1,0),0x494950)
 for(let j=0;j<4;j++){
  const a=.15+j*.18
  g.quad(P(-.244,a,.003),P(.12+(j%2)*.098,a,.003),P(.12+(j%2)*.098,a+.012,.003),P(-.244,a+.012,.003),0xabacb4)
 }
}
// 元の採寸で同じ外周が上下に15cm離れて格納された4枚の膜。
// 下端に対応する上端（誤差1cm以内）だけを動かし、同じ建物でも屋根・窓・柱の高さは保つ。
function cloth(meshes){
 const points=[[-8740,3740,24982],[-8991,3744,25333],[-8988,3755,25115],[-8925,3759,24930],[-8517,3883,22007],[-8720,4855,17459],[-8987,5000,17142],[-8613,4859,17232],[-8988,5020,17026],[-4279,4188,16061],[-5891,3756,19778],[-6794,4242,16947],[-8577,4288,19189],[-7706,3668,22928],[-1282,4722,14740],[-1257,4723,14790],[-8692,4609,13299],[-8988,5008,12358],[-8068,4604,12764],[-8989,5078,12144],[-8784,4100,19266],[-8989,4110,19469],[-8986,4084,19280],[-8893,4070,19122],[-8488,4064,15171],[-5618,3875,13733],[-3594,3636,14317],[-6605,3538,17613],[-4139,3388,15836],[-8595,3704,17882],[-1307,3630,14661],[-1305,3636,14625],[-1541,4387,7756],[-1396,4507,7555],[-1302,4576,7554],[-1613,4278,9184],[-5866,3777,11198],[-8988,3878,9865],[-6476,3928,9536],[-8987,3887,9770],[-4793,3915,9163],[-3653,3942,12448],[-2895,4207,8452],[-1593,4288,12070],[-1965,4317,13762],[-1281,4381,14547],[-1242,4381,14498],[-942,4523,8815],[-1292,4937,7557],[-1046,4863,7740],[-1183,4930,7555],[6811,4195,9823],[7178,4211,9837],[7183,4226,9920],[4315,4319,11002],[-630,4130,10645],[1606,3933,12541],[-983,3776,14466],[-703,3836,13561],[-942,3775,14497],[2178,4231,8995],[-560,4665,8024],[3799,4138,9368],[6663,3857,7497],[6790,3859,7498],[7179,3872,9422],[5635,3841,8486],[7179,3874,9953]]
 const shell=meshes.find(o=>o.userData.label==='3-46-0')
 if(!shell)return
 const p=shell.geometry.attributes.position
 const xs=[]
 for(let j=0;j<p.count;j++){
  const y=p.getY(j)
  if(y<3.53||y>5.245)continue
  const u=p.getX(j)-581.536,v=p.getZ(j)+41.62
  const x=(-.6340814*u+.7732663*v)*1000,z=(-.7732663*u-.6340814*v)*1000
  if(x< -9003||x>7200||z<7440||z>25364)continue
  const ref=points.find(a=>Math.abs(a[0]-x)<10&&Math.abs(a[2]-z)<10&&Math.abs(y*1000-150-a[1])<10)
  if(ref)xs.push([j,ref[1]*.001+.017])
 }
 if(xs.length<56)return
 for(const [j,y]of xs)p.setY(j,y)
 p.needsUpdate=true
 return xs.length
}
function overhead(g){
 const {tube,cap,quad,box}=g
 const gray=0xa5a6aa,fitting=0x46444b,ivory=0xece9e2
 const center=[-1.097,0,14.648],base=[-1.097,.005,14.648]
 const plate=(x,y,z)=>{
  const s=x<0?1:-1
  box(x+s*.059,y,z,.105,.287,.216,0x39363b)
  box(x+s*.134,y,z,.118,.107,.064,0x5c5a5b)
  for(const v of [-1,1])for(const w of [-1,1])box(x+s*.114,y+v*.092,z+w*.069,.026,.022,.022,0xbcb9b7)
 }
 // 下端の保護帯、印刷のない継ぎ目と、張り金具が載る白い円柱。
 const stem=(a,b,r,c)=>tube(plus(center,up,a),plus(center,up,b),r,c,20)
 stem(.002,.054,.258,0x858788)
 stem(.054,5.683,.231,0xd7d8db);cap(base[0],5.683,base[2],.231,0xcacccd,20)
 for(const h of [3.64,3.793,4.39,4.744,5.225]){
  stem(h-.029,h+.027,.24,0xa3a6ad)
  tube([-1.312,h,14.63],[-1.417,h,14.63],.042,fitting)
 }
 for(const [x,y,z]of [[-8.987,3.76,25.22],[-8.987,4.1,19.37],[-8.987,5.01,17.08],[-8.987,5.04,12.25],[-8.987,3.9,9.82],[7.176,4.21,9.88],[7.176,3.9,9.57],[7.176,3.64,13.82],[7.176,4.52,13.82]])plate(x,y,z)
 function tie(a,b,dip=0,width=.019,c=gray){
  let prev=a
  for(let j=1;j<=12;j++){
   const t=j/12,p=lerp(a,b,t);p[1]-=4*t*(1-t)*dip
   tube(prev,p,width,c,5);prev=p
  }
  for(const t of [0,.92])tube(lerp(a,b,t),lerp(a,b,t+.058),.03,fitting,6)
 }
 tie([-8.818,3.779,25.22],[-1.307,5.22,14.74],.155,.024,0xaaa9aa)
 tie([-8.811,4.119,19.38],[-1.31,4.76,14.78],.167)
 tie([-8.824,5.025,17.08],[-1.302,3.668,14.64],.094)
 tie([-8.79,5.04,12.255],[-1.307,4.394,14.56],.118)
 tie([-.893,4.383,14.657],[7.005,3.648,13.821],.126)
 tie([-.881,3.803,14.635],[7.002,4.52,13.821],.135)
 // 155-0の右の白い膜。既存の端部と別の引き点は写真からの近似。
 const a=[-.889,4.363,14.615],b=[7.034,3.648,13.812],c=[7.007,4.193,9.879]
 const at=(t,u)=>{
  const p=lerp(a,lerp(b,c,u),t)
  p[1]-=t*(1-t)*.82+.37*t*u*(1-u)
  p[2]-=t*(1-t)*.99*(1-u)
  p[0]-=t*u*(1-u)*.82
  return p
 }
 const M=10,N=7
 for(let i=0;i<M;i++)for(let j=0;j<N;j++){
  const p=at(i/M,j/N),q=at((i+1)/M,j/N),r=at((i+1)/M,(j+1)/N),s=at(i/M,(j+1)/N)
  if(i)quad(p,q,r,s,ivory)
  else quad(q,r,p,lerp(p,q,.02),ivory)
  if(!j)tube(p,q,.016,0xbabbbd,5)
  if(j===N-1)tube(s,r,.017,0xbabbbd,5)
  if(i===M-1)tube(q,r,.017,0xbabbbd,5)
 }
}
export function eastShade(parent,light,meshes){
 const lines=eastLines()
 function add(name,geometry,poses){
  const material=light.material(0,null,[1,1,1],true)
  let piece
  if(poses){
   piece=new T.InstancedMesh(geometry,material,poses.length)
   poses.forEach((m,i)=>piece.setMatrixAt(i,m))
   piece.computeBoundingSphere()
  }else piece=new T.Mesh(geometry,material)
  piece.name='東の通路・'+name
  attachDetail(parent,piece)
  return piece
 }
 posts(add,lines)
 const g=pieces()
 notices(g,lines);overhead(g)
 const ref=add('支柱と日よけ',g.build())
 ref.userData.membrane=cloth(meshes)||0
}
