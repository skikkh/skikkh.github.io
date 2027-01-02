// 台帳202（44-2）西ゲート広場の西端の長い棟。黒い縦波の金属外壁、薄いひさしと吊り材、東寄り二か所の硝子面。
// 協会の360度の実写944〜947（会期中）から、棟の外形を基準に位置を割り出した。寸法と不明点は統合.mdに記録。
// 元の面は濃い黒が青灰色に置き換わり、空を映す硝子として描かれていた。
import * as T from './lib/three.module.min.js'

const X=-694.2,Z=-257.7,nx=.5547,nz=-.832
const L=-27.33,R=27.375,B=-.03,H=5.72,D=4.722,LIP=7.69,EDGE=3.185
const WALL=[.252,.25,.257],post=[.075,.076,.08],black=[.062,.063,.066],line=[.52,.52,.52]
let ribs
// 縦波は面を増やさず、縮小画像を持つ一列の濃淡で描く。遠くでは平均の明るさに収まる。
function ribbing(){
 if(ribs)return ribs
 const n=64,a=new Uint8Array(n*4)
 for(let i=0;i<n;i++){
  const t=i/n
  const v=t<.06?.62:t<.12?.82:t<.52?.98:t<.57?1.07:t<.61?.88:.94
  a.set([v*215,v*215,v*215,255],i*4)
 }
 ribs=new T.DataTexture(a,n,1)
 ribs.wrapS=T.RepeatWrapping
 ribs.magFilter=T.LinearFilter
 ribs.minFilter=T.LinearMipmapLinearFilter
 ribs.generateMipmaps=true
 ribs.anisotropy=8
 ribs.needsUpdate=true
 return ribs
}
function sheet(X,Z,nx,nz){
 const P=[],C=[],U=[],J=[]
 // a,b,c,d は棟の座標（横・高さ・前後）。外から見て反時計回り。
 function quad(rgb,a,b,c,d,width=0){
  const i=P.length/3
  for(const [u,y,v]of [a,b,c,d]){P.push(X+u*nz+v*nx,y,Z-u*nx+v*nz);C.push(...rgb);U.push(width?(width===2?v:u)/.182:0,.5)}
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 function box(rgb,a,e,c,f,g,h,back=false){
  quad(rgb,[a,c,h],[e,c,h],[e,f,h],[a,f,h])
  quad(rgb,[e,c,h],[e,c,g],[e,f,g],[e,f,h]);quad(rgb,[a,c,g],[a,c,h],[a,f,h],[a,f,g])
  quad(rgb,[a,f,h],[e,f,h],[e,f,g],[a,f,g]);quad(rgb,[a,c,g],[e,c,g],[e,c,h],[a,c,h])
  if(back)quad(rgb,[e,c,g],[a,c,g],[a,f,g],[e,f,g])
 }
 // 斜めの細い棒。四角柱で足りる太さ。
 function rod(rgb,u,y,v,Y,V,w){
  const l=Math.hypot(Y-y,V-v),q=w/2,s=(V-v)/l*q,t=-(Y-y)/l*q
  const a=[[-q,s,t],[q,s,t],[q,-s,-t],[-q,-s,-t]]
  for(let i=0;i<4;i++){const j=(i+1)%4,m=a[i],n=a[j]
   quad(rgb,[u+n[0],y+n[1],v+n[2]],[u+m[0],y+m[1],v+m[2]],[u+m[0],Y+m[1],V+m[2]],[u+n[0],Y+n[1],V+n[2]])}
 }
 function mesh(material,name,venue){
  const g=new T.BufferGeometry(),n=P.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(venue),1))
  g.setIndex(J);g.computeVertexNormals()
  const m=new T.Mesh(g,material)
  m.name=name;m.userData.group=44
  return m
 }
 return {quad,box,rod,mesh,data:{P,C,U,J}}
}
function joined(parts,material,name,venue){
 const all=sheet(0,0,0,1),o=all.data
 for(const {data:s}of parts){
  const n=o.P.length/3
  for(const k of ['P','C','U'])for(const v of s[k])o[k].push(v)
  for(const j of s.J)o.J.push(j+n)
 }
 return all.mesh(material,name,venue)
}
export function westHall(meshes,light){
 const name='西ゲート 西端の棟'
 const base=meshes.find(m=>m.userData.label==='3-44-0')
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const {index,attributes:{position:p,venue}}=base.geometry,I=index.array,cut=[]
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1]||I[i]===I[i+2])continue
  let u0=99,u1=-99,v0=99,v1=-99,y1=-99
  for(let k=0;k<3;k++){
   const j=I[i+k],a=p.getX(j)-X,b=p.getZ(j)-Z,u=a*nz-b*nx,v=a*nx+b*nz
   u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);y1=Math.max(y1,p.getY(j))
  }
  if(u0<L-.03||u1>R+.03||v0< -7.66||v1>LIP+.03||y1>H+.02)continue
  // 前の壁とひさし、両端の小口。屋上と裏面は残す。
  if(v0>D-.03||u1-u0<.03&&(u0>27.1||u1<-27.3))cut.push(i)
 }
 // 版が変わって一致しなければ元の外装を残す。
 if(cut.length!==28)return
 const id=venue?venue.getX(I[cut[0]]):0
 const at=[X,Z,nx,nz],clad=sheet(...at),trim=sheet(...at),glass=sheet(...at)
 const wall=WALL,frame=[.56,.54,.51],white=[.70,.70,.69]
 const A=[-26.3,-18.07],E=[-16.87,-8.6],top=2.86
 // 外壁。硝子の両脇と上、ひさしの上、両端の小口。
 for(const [a,e]of [[L,A[0]],[A[1],E[0]],[E[1],R]])clad.quad(wall,[a,B,D],[e,B,D],[e,3.03,D],[a,3.03,D],1)
 for(const [a,e]of [A,E])trim.box(black,a,e,top,3.03,D-.1,D-.004)
 clad.quad(wall,[L,3.03,D],[R,3.03,D],[R,H,D],[L,H,D],1)
 clad.quad(wall,[R,B,D],[R,B,-7.62],[R,H,-7.62],[R,H,D],2)
 clad.quad(wall,[L,B,-7.62],[L,B,D],[L,H,D],[L,H,-7.62],2)
 trim.box(post,L-.012,R+.012,H-.045,H+.008,D-.09,D+.018)
 for(const [a,e]of [[L,A[0]],[A[1],E[0]],[E[1],R]])trim.box([.30,.30,.30],a,e,B,.055,D-.02,D+.012)
 // 薄いひさし。先端だけ細く明るい縁が見え、下面は黒い。
 trim.box(black,L,R,3.012,EDGE-.045,D,LIP-.012,true)
 trim.quad([.16,.162,.168],[L,EDGE,LIP],[R,EDGE,LIP],[R,EDGE+.03,D],[L,EDGE+.03,D])
 trim.box(line,L,R,EDGE-.045,EDGE,LIP-.03,LIP+.004)
 // 吊り材54本。間隔1.013m、受け金具の中心は高さ4.76m。
 for(let i=0;i<54;i++){
  const u=L+.56+1.013*i
  trim.box([.66,.66,.65],u-.095,u+.095,4.665,4.855,D,D+.012)
  trim.box(post,u-.066,u+.066,4.694,4.826,D,D+.05)
  trim.rod(post,u,4.75,D+.03,EDGE+.02,LIP-.16,.042)
 }
 // 黒い縦の柱形。硝子の中の四本も同じ見付けで壁より前に出る。
 for(const u of [-24.42,-19.95,-17.5,-14.93,-10.5,-7.94,-4.85,-1.85,1.15,4.2,7.2,10.15,13.05,16,18.95,21.75,24.5,R-.05])trim.box(post,u-.045,u+.045,B,3.02,D-.09,D+.052)
 // 硝子面。欄間の下端2.42m、中央は両開きの戸。
 for(const [[a,e],bars,[l,m,r]]of [[A,[-25.33,-23.05,-21,-19.02],[-23.05,-22.08,-21]],[E,[-15.88,-13.78,-11.57,-9.52],[-13.78,-12.66,-11.57]]]){
  glass.quad([.10,.105,.118],[a,B,D-.055],[e,B,D-.055],[e,top,D-.055],[a,top,D-.055])
  for(const u of [a+.02,...bars,e-.02])trim.box(frame,u-.022,u+.022,B,top,D-.06,D+.008)
  for(const [y,w]of [[B,.06],[2.40,.045],[top-.04,.04]])trim.box(frame,a,e,y,y+w,D-.058,D+.004)
  // 戸の框と引手
  for(const [s,t]of [[l+.022,m-.004],[m+.004,r-.022]]){
   trim.box(frame,s,t,.012,.37,D-.05,D);trim.box(frame,s,t,2.28,2.40,D-.05,D)
   for(const u of [s,t-.075])trim.box(frame,u,u+.075,.37,2.28,D-.05,D)
  }
  for(const u of [m-.10,m+.075])trim.box([.72,.71,.68],u,u+.025,.86,1.38,D+.02,D+.05,true)
  // 右端の二枚に並ぶ掲示。内容は写さず、紙の並びだけ。
  const q=[bars[3],e-.03]
  for(const [s,t]of [[a===A[0]?-19.88:-10.43,q[0]],[q[0],q[1]]])for(let i=0;i<3;i++)for(let j=0;j<6;j++){
   const w=(t-s-.10)/3,x=s+.05+i*w,y=.42+j*.32,k=.80+.05*((i*5+j*3)%4)/3
   glass.quad([k,k,k-.01],[x+.02,y,D-.05],[x+w-.02,y,D-.05],[x+w-.02,y+.25,D-.05],[x+.02,y+.25,D-.05])
  }
 }
 // 壁の掲示二枚と、足元の小さな受け口。
 trim.box(white,-17.93,-17.61,1.21,1.99,D,D+.012)
 trim.box(white,-7.86,-6.82,1.50,1.96,D,D+.012)
 for(const u of [-5.6,-1.6,2.4,10.95,18.4])trim.box([.60,.60,.58],u-.04,u+.04,.33,.46,D,D+.05)
 meshes.push(
  clad.mesh(light.material(10,ribbing(),[1,1,1],true),name+' 外壁',id),
  trim.mesh(light.material(10,null,[1,1,1],true),name+' 金物',id),
  glass.mesh(light.material(0,null,[1,1,1],true,true,44),name+' 硝子',id))
 for(const i of cut)I[i+2]=I[i+1]=I[i]
 index.needsUpdate=true
}

// 台帳205・206・207（44-5・44-7・44-8）西ゲートマーケットプレイスの三棟。
// 店の硝子と看板は触らず、上の帯・両端・ひさしの下面だけを実物の黒い縦波と黒い天井に合わせる。
// 実写921〜924・947〜953。元の面の12mm外側に重ねるので、既存の面番号は変えない。
const halls=[
 // 名、X、Z、法線、左右端、前面、背面、上端、ひさしの左右、先端、上面、下面
 ['205',-462.411,-168.344,.14937,-.98878,-27.38,27.38,4.66,-7.62,5.146,-27.21,27.26,7.62,3.345,3.19],
 ['206',-538.737,-179.418,.1479,-.989,-48.1,48.11,5.024,-7.945,5.255,-47.96,47.96,7.945,3.435,3.283],
 ['207',-630.229,-214.599,.55529,-.83166,-48.12,48.12,5.057,-7.98,5.315,-47.94,47.96,7.98,3.495,3.34]
]
export function marketTops(meshes,light){
 const name='西ゲート 店舗棟の上部'
 const base=meshes.find(m=>m.userData.label==='3-44-0')
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const q=.012,P=[]
 for(const [id,x,z,a,b,l,r,d,back,h,L,R,lip,up,low]of halls){
  const clad=sheet(x,z,a,b),trim=sheet(x,z,a,b)
  clad.quad(WALL,[l-q,up,d+q],[r+q,up,d+q],[r+q,h,d+q],[l-q,h,d+q],1)
  clad.quad(WALL,[r+q,-.03,d+q],[r+q,-.03,back],[r+q,h,back],[r+q,h,d+q],2)
  clad.quad(WALL,[l-q,-.03,back],[l-q,-.03,d+q],[l-q,h,d+q],[l-q,h,back],2)
  trim.box(post,l-.025,r+.025,h-.04,h+.01,d-.06,d+.028)
  trim.quad(black,[L,low-q,d-.25],[R,low-q,d-.25],[R,low-q,lip+q],[L,low-q,lip+q])
  trim.quad([.16,.162,.168],[L,up+q,lip],[R,up+q,lip],[R,up+q,d],[L,up+q,d])
  // 先端は上の細い縁だけが明るく、その下は黒い。
  trim.box(black,L-q,R+q,low-q,up-.035,lip-.02,lip+q)
  trim.box(line,L-q,R+q,up-.035,up+q,lip-.02,lip+q+.003)
  for(const e of [L-q,R+q-.004])trim.box(black,e,e+.004,low-q,up,d,lip)
  P.push([clad,trim])
  if(id==='207'){
   // 西端の化粧室まわり。硝子の右から棟の端まで、同じ縦波の壁と細い柱形。
   for(const [s,e]of [[35.72,39.75],[42.65,r]])clad.quad(WALL,[s,.0,d+.03],[e,0,d+.03],[e,low,d+.03],[s,low,d+.03],1)
   clad.quad(WALL,[39.75,2.16,d+.03],[42.65,2.16,d+.03],[42.65,low,d+.03],[39.75,low,d+.03],1)
   const f=d+.03
   for(const u of [37.03,39.38,43.15,44.93,47.41])trim.box(post,u-.04,u+.04,0,low,f-.02,f+.05)
   // 案内板、地図の紙、扉の札は ext-w-gate-market.js。
   trim.box([.03,.03,.032],43.49,44.11,.60,2.15,f,f+.018)
  }
 }
 const id=base.geometry.attributes.venue?.getX(base.geometry.index.array[0])||0
 for(const [i,label,mat]of [[0,' 外壁',light.material(10,ribbing(),[1,1,1],true)],[1,' 金物',light.material(10,null,[1,1,1],true)]])
  meshes.push(joined(P.map(p=>p[i]),mat,name+label,id))
}
export function westGateHalls(meshes,light){westHall(meshes,light);marketTops(meshes,light)}
