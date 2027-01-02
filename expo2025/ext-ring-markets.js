// 台帳109（1-1）リングサイドマーケットプレイス東、台帳120（3-0）同 西の外壁。
// 協会の360度の実写641・637（東）、758・761（西）で、幕板と壁が黒い縦波の金属板だと確認した。
// 元の面は濃い黒が青灰色に置き換わり、空を映す硝子として描かれていた。形は変えず、立つ面だけを貼り替える。
// 店先・建具・裏の設備など既設の近景には触れない。寸法と不明点は統合.mdに記録。
import * as T from './lib/three.module.min.js'
import {eastToiletSigns} from './ext-w-market-east.js'

const WALL=[1,1,1],PITCH=.182
// 西の棟（3-0）の板。撮影者の違う昼の写真3人分で、紺ではなく灰茶。間隔は2階の窓1つ（.910m）に7.3山。
const west3={pitch:.125,tone:[92,83,80]}
const ribs={}
// 化粧室の奥まった壁の縦の折り目。山の間隔 .137m（来場者の写真 mamamap 107346 を正面へ直して測定）。
const FOLD=.137
// 平均の濃さは実写の日なたと日陰の画素から合わせ、赤と青の差を硝子とみなされる.015より小さく保つ。
function ribbing(key,[r,g,b]=[80,79.5,81.5]){
 if(ribs[key])return ribs[key]
 const n=64,a=new Uint8Array(n*4)
 for(let i=0;i<n;i++){
  const t=i/n,v=t<.06?.62:t<.12?.82:t<.52?.98:t<.57?1.07:t<.61?.88:.94
  a.set([v*r,v*g,v*b,255],i*4)
 }
 const map=ribs[key]=new T.DataTexture(a,n,1)
 map.wrapS=T.RepeatWrapping
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.anisotropy=8
 map.needsUpdate=true
 return map
}
// u は棟に沿って東、v は大屋根リング側。原点と向きは market-bays.js と同じ（東）、棟の壁面から取った値（西）。
const plans={
 '1':{x:182.858,z:-305.846,c:.95794036,s:.28696737,l:-68.6,r:68.5,v0:-15.2,v1:15.4,least:3.3},
 '3':{x:-12.445,z:-371.595,c:.9563,s:.29237,l:-82.6,r:82.6,v0:-8,v1:41.3,least:8.9}
}
function layer(o,pitch=PITCH){
 const P=[],C=[],U=[],V=[],J=[]
 let id=0
 return {
  P,J,U,
  row(n){id=n},
  // 棟の座標（横・高さ・前後）。外から見て反時計回り。
  quad(rgb,a,b,c,d,along=0){
   const i=P.length/3
   for(const [u,y,v]of [a,b,c,d]){
    P.push(o.x+u*o.c-v*o.s,y,o.z+u*o.s+v*o.c);C.push(...rgb);V.push(id)
    U.push(along?(along===2?v:u)/pitch:0,.5)
   }
   J.push(i,i+1,i+2,i,i+2,i+3)
  },
  box(rgb,a,e,c,f,g,h){
   this.quad(rgb,[a,c,h],[e,c,h],[e,f,h],[a,f,h])
   this.quad(rgb,[e,c,h],[e,c,g],[e,f,g],[e,f,h]);this.quad(rgb,[a,c,g],[a,c,h],[a,f,h],[a,f,g])
   this.quad(rgb,[a,f,h],[e,f,h],[e,f,g],[a,f,g]);this.quad(rgb,[a,c,g],[e,c,g],[e,c,h],[a,c,h])
  },
  // 元の三角形を同じ位置で写す。波の向きは壁に沿う長さで決める。
  copy(rgb,t,tx,tz){
   const i=P.length/3
   for(const q of t){P.push(...q);C.push(...rgb);V.push(id);U.push((q[0]*tx+q[2]*tz)/pitch,.5)}
   J.push(i,i+1,i+2)
  },
  mesh(material,name,group){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
   g.setIndex(J);g.computeVertexNormals()
   const m=new T.Mesh(g,material)
   m.name=name;m.userData.group=group
   return m
  }
 }
}
// 西の道路側は market-north.js が中央を作り直し、残した縁を元の絵柄の別の形として棟に付けている。
// その縁だけ、位置は変えずに波の向きと材質をそろえる。再訪で元の材質へ戻されても、もう一度そろう。
function northRemainder(base,metal){
 base.traverse(m=>{
  const g=m.geometry,p=g?.attributes.position
  if(m===base||m.material!==base.material||!p||g.index||p.count%3)return
  g.computeBoundingBox()
  if(g.boundingBox.max.x-g.boundingBox.min.x<120)return
  if(!m.userData.ribbed){
   const uv=new Float32Array(p.count*2)
   for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/west3.pitch;uv[i*2+1]=.5}
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   m.userData.ribbed=true
  }
  m.material=metal
 })
}
export function ringMarkets(key,meshes,light){
 const o=plans[key]
 if(!o)return
 const name='リングサイドの外壁 '+key
 const base=meshes.find(m=>m.userData.label==='3-'+key+'-0')
 if(!base?.geometry.index||!base.geometry.attributes.venue||meshes.some(m=>m.name.startsWith(name)))return
 const {index,attributes:{position:p,venue}}=base.geometry,I=index.array
 // 同じ向き・同じ位置の三角形を一枚の壁として束ね、棟の上端まで届く壁だけを選ぶ。
 const walls=new Map()
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1]||I[i]===I[i+2]||I[i+1]===I[i+2])continue
  const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
  const w=t.map(([x,,z])=>[(x-o.x)*o.c+(z-o.z)*o.s,(z-o.z)*o.c-(x-o.x)*o.s])
  if(w.some(([u,v])=>u<o.l||u>o.r||v<o.v0||v>o.v1))continue
  const a=t[1].map((q,k)=>q-t[0][k]),b=t[2].map((q,k)=>q-t[0][k])
  const nx=a[1]*b[2]-a[2]*b[1],ny=a[2]*b[0]-a[0]*b[2],nz=a[0]*b[1]-a[1]*b[0],l=Math.hypot(nx,ny,nz)
  if(!l||Math.abs(ny)>.2*l)continue
  const h=Math.hypot(nx,nz),turn=Math.round(Math.atan2(nz,nx)*12/Math.PI)
  const q=[venue.getX(I[i]),turn,Math.round((w[0][0]*Math.cos(turn*Math.PI/12-Math.atan2(o.s,o.c))+w[0][1]*Math.sin(turn*Math.PI/12-Math.atan2(o.s,o.c)))*2)].join()
  let e=walls.get(q)
  if(!e)walls.set(q,e={top:-9,list:[]})
  e.top=Math.max(e.top,t[0][1],t[1][1],t[2][1])
  e.list.push({i,t,w,tx:-nz/h,tz:nx/h})
 }
 const clad=layer(o,key==='3'?west3.pitch:PITCH),trim=layer(o),foot=layer(o),cut=[]
 // 東の化粧室の壁は、下で戸口と扉を開けて作り直す。
 const seam=-42.32,face=-3.964,top=4.767
 let stall=0,west=-52.8
 for(const {top:h,list}of walls.values()){
  if(h<o.least)continue
  for(const e of list){
   clad.row(venue.getX(I[e.i]))
   cut.push(e.i)
   if(key==='1'&&e.w.every(([u,v])=>u>-53.9&&u<seam+.03&&Math.abs(v-face)<.05)){stall++;for(const [u]of e.w)west=Math.min(west,u);trim.row(venue.getX(I[e.i]));continue}
   clad.copy(WALL,e.t,e.tx,e.tz)
  }
 }
 if(!cut.length)return
 const metal=light.material(0,key==='3'?ribbing(key,west3.tone):ribbing(key),undefined,false,true,+key)
 if(key==='3')northRemainder(base,metal)
 if(stall){
  // 壁は店先の硝子と同じ面（測量点群で v=-4.53、幕板は -3.97）。幕板だけが .53m 前へ張り出す。
  const v=-4.49,soffit=3.425,head=2.05,dark=[.255,.257,.268],door=[.142,.145,.154],black=[.046,.046,.049],pale=[.60,.575,.53],white=[.82,.82,.81]
  const A=[-51.22,-49.6],E=[-44.03,-42.54],back=-6.127
  // 幕板は店先と同じ高さで続く縦波。その奥の壁も、全面が縦の折り目の板。
  clad.quad(WALL,[west,soffit,face],[seam,soffit,face],[seam,top,face],[west,top,face],1)
  // 幕板の下端の白い水切り、足元の縁、扉の前の段は、夜に建具の灯りの色で光らないよう別の形に分ける。
  foot.quad([.62,.62,.625],[west,soffit-.02,face+.006],[seam,soffit-.02,face+.006],[seam,soffit+.02,face+.006],[west,soffit+.02,face+.006])
  trim.quad(dark,[west,soffit,v],[seam,soffit,v],[seam,soffit,face],[west,soffit,face])
  clad.quad(WALL,[west,-.03,v],[west,-.03,face],[west,soffit,face],[west,soffit,v],2)
  const D=[[-49,-47.95],[-45.68,-44.63]],sill=.10
  const fold=(a,e,y,h)=>{const i=clad.U.length;clad.quad(WALL,[a,y,v],[e,y,v],[e,h,v],[a,h,v],1);for(let k=i;k<clad.U.length;k+=2)clad.U[k]*=PITCH/FOLD}
  for(const [a,e]of [[west,A[0]],[A[1],D[0][0]],[D[0][1],D[1][0]],[D[1][1],E[0]],[E[1],seam]]){
   fold(a,e,sill,head)
   // 足元のコンクリートの縁と、板の下端の水切り
   foot.box([.56,.55,.545],a,e,-.03,sill-.03,v-.02,v+.035);trim.box(dark,a,e,sill-.03,sill+.01,v,v+.028)
  }
  fold(west,seam,head,soffit)
  // 左右の入口。中の部屋（market-rooms.js）は近づくと組まれるので、遠くから見える奥の面はその部屋の外側に置き、通り道をふさがない。
  // [左,右,左の袖壁,その内端,奥の左,奥の右,奥の面]
  for(const [a,e,left,near,l,r,q]of [[A[0],A[1],-52.86,-6.127,-52.86,-49.48,back],[E[0],E[1],-44.09,-6.42,-47.64,-42.22,-13.16]]){
   const wide=[Math.min(a,l),Math.max(e,r)]
   trim.quad(pale,[l,-.03,q],[r,-.03,q],[r,2.62,q],[l,2.62,q])
   trim.quad(pale.map(n=>n*.9),[e+.12,-.03,q],[e+.12,-.03,v-.1],[e+.12,2.62,v-.1],[e+.12,2.62,q])
   trim.quad(pale.map(n=>n*.9),[left,-.03,v-.1],[left,-.03,near],[left,2.62,near],[left,2.62,v-.1])
   trim.quad(pale.map(n=>n*.7),[wide[0],2.62,q],[wide[1],2.62,q],[wide[1],2.62,v],[wide[0],2.62,v])
   trim.quad([.42,.42,.43],[wide[0],-.004,v],[wide[1],-.004,v],[wide[1],-.004,q],[wide[0],-.004,q])
   // 開口の枠の内側。壁の厚み。
   for(const [x,z]of [[a,1],[e,0]])trim.quad(pale,...(z?[[x,-.03,v],[x,-.03,v-.1],[x,head,v-.1],[x,head,v]]:[[x,-.03,v-.1],[x,-.03,v],[x,head,v],[x,head,v-.1]]))
   trim.quad(pale.map(n=>n*.7),[a,head,v-.1],[e,head,v-.1],[e,head,v],[a,head,v])
   const c=a===A[0]?-50.33:-43.15
   trim.box(black,c-.215,c+.215,2.10,2.53,v,v+.03)
  }
  trim.box(black,-50.40,-49.94,1.55,2.01,back+.05,back+.07)
  // 車いす用の扉二枚。壁から .28m 奥（107346）。札の図は ext-w-market-east.js。取っ手は左の扉が左、右の扉が右。
  for(const [a,e]of D){
   const w=v-.28
   trim.quad(door,[a,.01,w],[e,.01,w],[e,head,w],[a,head,w])
   trim.quad(door,[a,.01,v],[a,.01,w],[a,head,w],[a,head,v]);trim.quad(door,[e,.01,w],[e,.01,v],[e,head,v],[e,head,w])
   trim.quad(door,[a,head,w],[e,head,w],[e,head,v],[a,head,v]);foot.quad([.5,.5,.49],[a,.004,v+.03],[e,.004,v+.03],[e,.004,w],[a,.004,w])
   // 開口の細い枠
   for(const x of [a-.035,e])trim.box(dark,x,x+.035,0,head+.035,v,v+.02)
   trim.box(dark,a-.035,e+.035,head,head+.035,v,v+.02)
   const g=a<-47?a+.085:e-.12,p=a<-47?-48.42:-45.17
   trim.box(black,p-.2,p+.2,.905,1.765,w,w+.006)
   trim.box([.62,.62,.61],g,g+.035,.88,1.22,w+.02,w+.045)
  }
  // 男女の案内板の地
  trim.box(black,-47.015,-46.415,.53,2.09,v,v+.035)
  // 壁の小さな白い器具
  trim.box([.74,.74,.73],-52.3,-52.08,.95,1.4,v,v+.07)
  for(const u of [-47.64,-45.78,-46.46])trim.box(white,u-.075,u+.075,1.97,2.10,v,v+(u===-46.46?.075:.06))
  // 消火栓の赤い丸と、軒下の白いカメラ（641）
  {const z=v+.074,x=-52.19,y=1.16,r=.06,k=.025,red=[.55,.05,.04]
   trim.quad(red,[x-r,y-k,z],[x+r,y-k,z],[x+r,y+k,z],[x-r,y+k,z])
   trim.quad(red,[x-r,y+k,z],[x+r,y+k,z],[x+k,y+r,z],[x-k,y+r,z]);trim.quad(red,[x-k,y-r,z],[x+k,y-r,z],[x+r,y-k,z],[x-r,y-k,z])}
  trim.box(white,-52.28,-52.0,2.27,2.39,v+.05,v+.17);trim.box(white,-52.18,-52.1,2.24,2.32,v,v+.05)
  // 店先と同じ断面の日よけ
  const a=-51.4,e=seam+.15,t=v+.2,q=-2.54,rise=3.2,h=2.64
  trim.quad([.80,.804,.816],[a,h,q],[e,h,q],[e,rise,t],[a,rise,t])
  trim.quad([.60,.605,.62],[a,rise-.05,t],[e,rise-.05,t],[e,h-.05,q],[a,h-.05,q])
  trim.quad([.72,.733,.75],[a,h-.18,q],[e,h-.18,q],[e,h,q],[a,h,q]);trim.quad([.72,.733,.75],[e,h-.18,q-.004],[a,h-.18,q-.004],[a,h,q-.004],[e,h,q-.004])
  trim.quad([.5,.5,.52],[e,h-.05,q],[e,rise-.05,t],[e,rise,t],[e,h,q])
  trim.quad([.5,.5,.52],[a,rise-.05,t],[a,h-.05,q],[a,h,q],[a,rise,t])
  // 壁に付く枠（左端の箱、上下の通し材、巻取りの筒）と、折れる腕木3本。位置は107346から。
  const arm=[.60,.60,.59],lo=2.95,hi=3.225
  trim.box(arm,a+.08,a+.13,lo,hi,v,t+.02)
  trim.box(arm,a+.13,e,lo,lo+.045,t-.05,t);trim.box(arm,a+.13,e,hi-.03,hi+.01,t-.06,t)
  trim.box([.40,.41,.43],a+.13,e,3.05,3.14,v+.06,v+.15)
  // 斜めの腕。両端 p、e2 を結ぶ四角い棒。
  const beam=(p,n,r=.022)=>{
   const [x,y,z]=p,[X,Y,Z]=n,l=Math.hypot(X-x,Z-z)||1,ax=-(Z-z)/l*r,az=(X-x)/l*r,s=.032
   trim.quad(arm,[x+ax,y-s,z+az],[X+ax,Y-s,Z+az],[X+ax,Y+s,Z+az],[x+ax,y+s,z+az])
   trim.quad(arm,[X-ax,Y-s,Z-az],[x-ax,y-s,z-az],[x-ax,y+s,z-az],[X-ax,Y+s,Z-az])
   trim.quad(arm,[x-ax,y-s,z-az],[X-ax,Y-s,Z-az],[X+ax,Y-s,Z+az],[x+ax,y-s,z+az])
   trim.quad(arm,[x+ax,y+s,z+az],[X+ax,Y+s,Z+az],[X-ax,Y+s,Z-az],[x-ax,y+s,z-az])
  }
  for(const u of [-50.95,-47.3,-43.75]){
   trim.box(arm,u-.06,u+.06,lo-.02,lo+.09,t-.05,t+.05)
   const m=[u+1.02,2.83,t+.72]
   beam([u,lo+.03,t+.03],m);beam(m,[u+.42,2.59,q-.03])
  }
 }
 // 店内（market-west-visit、hall-n03〜n05）は後から読まれ、元の壁に開口を切る。上張りにも同じ切り込みを入れてもらう。
 const skin=clad.mesh(metal,name+' 縦波',+key)
 meshes.push(skin)
 Object.defineProperty(base.userData,'clad',{value:skin,configurable:true})
 if(trim.P.length)meshes.push(trim.mesh(light.material(0,null,[1,1,1],true,true,+key),name+' 化粧室',+key))
 if(foot.P.length)meshes.push(foot.mesh(light.material(0,null,[1,1,1],false,true,+key),name+' 足元',+key))
 if(stall)meshes.push(eastToiletSigns(light,o,-4.49,-6.127))
 for(const i of cut)I[i+2]=I[i+1]=I[i]
 index.needsUpdate=true
}
