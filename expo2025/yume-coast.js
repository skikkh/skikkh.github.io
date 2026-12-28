import * as T from './lib/three.module.min.js'
import {front,southCut,southRim,southQuay} from './south-quay.js'

// PLATEAU 2025 オルソ6図郭。北東は橋の下の水際が読めないため、橋幅内だけ旧取付線を残す。
export const coast=[[-965,-338],[-503,-1032],[678,-1032],[1356,-905],[1359,-926.66],[1404,-918.11],
 // 北東角は 513573 DEM の (1489.40,-879.44)、(1498.35,-872.09) から東端まで斜めに落ちる。
 [1404,-896],[1490,-878.96],[1510,-862.57],[1510,-9],[976,645],[850,794],[784,739],[-413,640],[-587,324]]
// 大阪市PLATEAUの会期中のオルソと協会の環境影響評価・事後調査報告書 p.70 図1の⑦。
// 外周道路の西の水たまり。水際は撮影時の状態。南側の「つながりの海」との間には堤を残す。
const westPool=[
  [-778,-134.4],[-757,-138.55],[-703.4,-134.51],[-687.22,-132.75],
  [-668,-129.34],[-648.8,-126.46],[-633.8,-129.21],[-623.9,-126.64],
  [-610.8,-115.2],[-597.1,-100.39],[-565,-98.44],[-547,-95.3],
  [-482.4,-92.4],[-478,-90.43],[-505.6,-41.42],[-640.7,162],
  [-646.5,163.81],[-651.65,159.24],[-787.1,-88.2],[-788,-103.67],
  [-785.33,-117.63],[-782.1,-129.1]]
export function overWestPool(x,z){
 if(x< -789||x> -477||z< -140||z>165)return false
 let inside=false
 for(let i=0,j=westPool.length-1;i<westPool.length;j=i++){
  const [a,b]=westPool[j],[c,d]=westPool[i]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
  // 岸ぎりぎりで足元から土手が抜けないよう、歩行半径を含める。
  const u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  if((x-a-u*t)**2+(z-b-v*t)**2<.25**2)return true
 }
 return inside
}

// 海面のシェーダーを共用する。岸の下まで地山を落とし、覗き込んでも下端から空が見えないようにする。
function westBank(scene,light){
 const pos=[],idx=[],n=westPool.length
 for(let i=0;i<n;i++){
  const [x,z]=westPool[i],[a,b]=westPool[(i+n-1)%n],[c,d]=westPool[(i+1)%n]
  const l=Math.hypot(x-a,z-b),r=Math.hypot(c-x,d-z)
  const dx=(x-a)/l+(c-x)/r,dz=(z-b)/l+(d-z)/r
  const f=Math.min(3.3,.61*l,.61*r)/Math.hypot(dx,dz)
  pos.push(x,0,z,x-dz*f,-2.1,z+dx*f)
  const j=2*i,k=2*((i+1)%n)
  idx.push(j,j+1,k,k,j+1,k+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(5,null,[.455,.427,.352]))
 m.name='西の外周路と水面の間の土手'
 scene.add(m)
}

// 西の倉庫の裏側は道路の海側まで陸。リング前の既存の段床と歩行範囲はそのまま。
const westQuay=[[-536.6,57.6],[-462,80.8],[-328,119.8],[-323,120.3],front(-315)]
const opposite=[[301,313],[301,322],[332,328],
 [129,646],[-359,607],[-385,564],[-407,572],[-422,554],[-629,187]]
const [westLawn,eastLawn,road]=southRim
export const inlet=[...westQuay,...westLawn,...eastLawn,...road,...opposite]
// 斜面を地盤の下に埋めない。車道と芝は southQuay が切り口から護岸までを埋める。
const baseCut=[...westQuay,...southCut,...opposite]

// 護岸と縁石。隣り合う区間が同じ断面を使い、折れの外側が開いたり内側の天端が重なったりしないようにする。
export function edging(lines){
 const pos=[],index=[]
 function quad(a,b,c,d){index.push(a,b,c,a,c,d)}
 for(const {points,width,top,bottom=0,closed=false} of lines){
  const n=points.length,first=pos.length/3
  const normals=points.map(([x,z],i)=>{
   const [u,v]=points[(i+1)%n],r=1/Math.hypot(u-x,v-z)
   return [(z-v)*r,(u-x)*r]
  })
  for(let i=0;i<n;i++){
   const [x,z,h=top]=points[i]
   const [a,b]=normals[!closed&&!i?0:(i+n-1)%n]
   const [c,d]=normals[!closed&&i===n-1?i-1:i]
   const k=width*.5/(1+a*c+b*d),dx=k*(a+c),dz=k*(b+d)
   pos.push(x+dx,h,z+dz,x-dx,h,z-dz,x-dx,bottom,z-dz,x+dx,bottom,z+dz)
   const u=first+4*i,v=i===n-1?first:u+4
   if(!closed&&i===n-1){
    quad(first,first+1,first+2,first+3)
    quad(u+3,u+2,u+1,u)
    break
   }
   for(let j=0;j<4;j++)quad(u+j,v+j,v+(j+1)%4,u+(j+1)%4)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

// 南・南西の明るい帯。砂地やヤード、途中の暗い開口には延ばさない。
// 写真で明暗が切り替わる横断距離を両端で採り、島の面と同じ輪郭で切り分ける。
function strip([x,z],[u,v],from,to,a,b,c,d){
 const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
 const at=(s,q)=>[x+s*dx+q*dz,z+s*dz-q*dx]
 return [at(from,a),at(to,c),at(to,d),at(from,b)]
}
const south=[[-413,640],[784,739]],west=[[-965,-338],[-413,640]]
const crown=[strip(...south,55,1160,17.25,33,18.5,36),
 strip(...west,630,740,18.25,34.25,19.75,34),
 strip(...west,800,1050,18,34,16.5,33.25)]
const path=line=>line.map(([x,z])=>new T.Vector2(x,-z))
// 南西の角。西側の浜に平らな島面を重ねず、車道の天端から外だけを置き換える。
// PLATEAU 513572・513573 の標高と会期の正射。海面が一律 -1.15m のため、
// 道路の標高8.8～9mからの落差は縮める。通行できる側の高さと水面位置は維持する。
function arenaBank(shape,scene,light){
 const length=Math.hypot(378,662),cs=378/length,sn=662/length
 const at=(s,w)=>[-965+cs*s+sn*w,-338+sn*s-cs*w]
 const top=s=>70.74+.493*Math.min(s,154)
 const northLength=Math.hypot(462,694),du=462/northLength,dv=694/northLength
 const bank=(u,v)=>[-965+du*u+dv*v,-338-dv*u+du*v]
 const lip=u=>u<=80?49.05:u<=90?49.05+.045*(u-80):u<=100?49.5+.14*(u-90):u<=180?50.9+.00375*(u-100):u<=232?51.2+.014*(u-180):u<=552?51.928:u<=616?51.928-.28*(u-552):34.008
 // 西端を回る区間も本体から切り欠く。岸の外周から68cmは既存の護岸のまま。
 const edge=[at(4,.68),bank(5,.68),bank(828,.68),...[828,616,552,232,180,100,90,80,64].map(u=>bank(u,lip(u))),
    at(14,top(14)),at(154,top(154)),at(256,top(256)),at(256,.68)]
 shape.holes.push(new T.Path(path(edge)))
 const pos=[],col=[],ix=[]
 function vertex(s,w,h,k,gain=1){
   const [x,z]=at(s,w)
   pos.push(x,h,z)
   col.push(Math.round((k>>16)*gain),Math.round((k>>8&255)*gain),Math.round((k&255)*gain))
 }
 const clip=t=>Math.min(1,Math.max(t,0))
 const ends=s=>clip((s-4)/9)*clip((256-s)/12)
 function ground(s,w){
   // 道路脇の斜面、土の管理路、岸側の溝、護岸の犬走りを順に結ぶ。
   const h=w>45?-.584*clip((top(s)-w)/10.6):
     w>=34?-.882+.298*(w-34)/11:w>20?-.766-.116*(w-20)/14:-.766
   // 西の折れ目は護岸と道路の距離に沿って下げる。二つの斜面の内側に高い畝を作らない。
   const edge=clip((w-.68)/.94)
   if(s>=14)return h*ends(s)*edge
   const t=clip((s-4)/10),[x,z]=at(s,w)
   const u=(x+965)*du-(z+338)*dv,v=(x+965)*dv+(z+338)*du
   const shoulder=clip(Math.hypot(Math.max(0,63.12-u),Math.max(0,47.29-v))/9.2)
   return (t*h-(1-t)*.74*shoulder)*edge
 }
 function grain(x,z){
   const seed=(Math.imul(Math.round(x*31),73856093)^Math.imul(Math.round(z*37),19349663))|0
   const h=Math.imul(seed^(seed>>>16),0x45d9f3b)
   return ((h^(h>>>16)) / 2147483648)*.071+
     Math.sin(.15*x+Math.cos(.27*z)+Math.sin(.11*x-.19*z))*.033+Math.cos(.11*z+Math.sin(.21*x+.122*z))*.039
 }
 const first=[.68,1.62,2.13,3.5,5.6,7.1,9,12.3,14,17,19.65,20.2,22,24.5,27,29,31,34,36,39,42,44,45.2,46.7,47.82,50.72,51.75,53,55]
 const n=first.length+32
 for(let i=0;i<=126;i++){
   const s=4+i*2
   for(let j=0;j<n;j++){
     const w=first[j]??55+(top(s)-55)*(j-first.length+1)/32
     // 西の細長い保守通路と空き地。車窓の14分55秒から15分14秒にも低草と裸地の境が見える。
     const turn=49.22+Math.max(0,35-s)**2*.053
     const road=s>=18&&s<248&&Math.abs(w-turn)<(s<35?2.26:1.78)
     const patch=s>37&&s<96&&w>58+Math.abs(s-55)*.24&&w<74+Math.max(0,s-74)*.91
     const yard=s+w*.46>181&&s+w*.29<214&&w<123&&w>47
     const rough=s>182&&s<249&&w>41&&w<94
     const red=s>206&&s<237&&w>55&&w<87
     const k=w<19.8?(w<5.8?0x898886:w<7.2||w>16?0xaaa69a:0xbeb9a9):
       w<28?(w<24?0x949386:0x676e54):w<40?0x465139:
       road?0x9a9786:red?0x825849:patch||yard?0xada690:rough?0x817f70:
       s>185&&w>103?0xb0a479:w>top(s)-9?0x697743:0x64703e
     const gain=1+grain(s,w)*(w<20?.31:1)
     vertex(s,w,ground(s,w),k,gain)
     if(i&&j){
       const a=(i-1)*n+j-1
       ix.push(a,a+n,a+1,a+1,a+n,a+n+1)
     }
   }
 }
 // 西端からイベント広場の裏。扇形の折れ目では上の斜面の端を同じ順で共有する。
 const base=pos.length/3,join=[bank(5,.68)]
 const shared=j=>j<=n?j-1:(j-n+1)*n-1
 for(let j=0;j<n;j++)join.push(pos.slice(j*3,j*3+3).filter((_,k)=>k!==1))
 for(let i=1;i<=5;i++)join.push(at(4+2*i,top(4+2*i)))
 join.push(bank(64,lip(64)))
 const m=join.length
 for(let i=0;i<=177;i++){
   for(let j=0;j<m;j++){
     const [x,z]=join[j],u0=du*(x+965)-dv*(z+338),v0=dv*(x+965)+du*(z+338)
     const u=i<26?u0+(80-u0)*i/26:i<=102?80+2*(i-26):Math.min(828,232+8*(i-102))
     const v=.68+(v0-.68)*(lip(u)-.68)/(lip(80)-.68)
     const [a,b]=i?bank(u,v):[x,z]
     // 航空写真で読める列の色と位置。構造物の種類・高さは未確定。
     const band=(u>53&&u<109||u>151&&u<226)&&v>=21&&v<=32.8
     const k=v<5.8?0x898886:v<9?0xbdb8a9:u>382&&v<18.9?0x7a8049:
       v<18.6?0xbdb8a9:v<20.5?0xa6a499:u>=232&&v>24&&v<33?0x6e7068:
       band&&u%4.9<1.55?0x804a40:band?0x4d5043:v<35?0x51583f:v<lip(u)-5?0x515d37:0x657444
     const gain=1+grain(a,b)*(v<21?.43:.84)
     const seam=j>0&&j<m-1,idx=seam?shared(j)*3:0
     const f=seam?clip((u-u0)/6):1
     const y=-.74*clip((v-.68)/1.6)*clip((lip(u)-v)/9.2)*clip((828-u)/24)
     pos.push(a,f*y+(1-f)*pos[idx+1],b)
     for(let c=0;c<3;c++)col.push(Math.round(((k>>(16-c*8))&255)*gain*f+col[idx+c]*(1-f)))
     if(i&&j){
       // 同じ頂点番号で接合し、地面の法線もつなげる。
       const p=base+(i-1)*m+j-1
       const q=i===1&&j>1?shared(j-1):p,r=i===1&&j<m-1?shared(j):p+1
       ix.push(q,r,p+m,r,p+m+1,p+m)
     }
   }
 }
 // 海沿いの壁の控えは、航空写真で約4.4m間隔。端を落とし既存の岸壁を貫通しない。
 const face=(a,b,c,d,k)=>{
   const i=pos.length/3
   for(const p of [a,b,c,d])vertex(...p,k)
   ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(let s=14;s<=242;s+=4){
   const u=s+4
   face([s,1.62,-.77],[s,1.62,-.057],[u,1.62,-.057],[u,1.62,-.77],0x878782)
 }
 for(let j=0;j<53;j++){
   const s=16.4+j*4.38,t=s+.32
   const a=q=>[q,1.62,-.757],b=q=>[q,1.62,-.113],c=q=>[q,1.99,-.113],d=q=>[q,3.18,-.757]
   face(a(s),b(s),c(s),d(s),0x747570)
   face(d(t),c(t),b(t),a(t),0x777974)
   face(b(s),b(t),c(t),c(s),0xbbb9af)
   face(c(s),c(t),d(t),d(s),0xaaa99e)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
 g.setIndex(ix);g.computeVertexNormals()
 const mesh=new T.Mesh(g,light.material(5,null,[1,1,1],true))
 mesh.name='アリーナ西側の斜面、管理路と護岸'
 scene.add(mesh)
}
export function shoreline(scene,light){
 const shape=new T.Shape(path(coast))
 arenaBank(shape,scene,light)
 for(const line of [baseCut,westPool,...crown])shape.holes.push(new T.Path(path(line)))
 const slab=new T.Mesh(new T.ShapeGeometry(crown.map(line=>new T.Shape(path(line)))),light.material(5,null,[.793,.786,.743]))
 // ShapeGeometry の世界Xを U.x に渡すと、8m以東が水盤用の濃色石に変わる。
 slab.geometry.deleteAttribute('uv')
 slab.rotateX(-Math.PI/2)
 slab.name='南・南西護岸の天端'
 scene.add(slab)
 westBank(scene,light)
 southQuay(scene,light)
 // 新しい岸壁の両端から従来の岸へつなぐ。観覧席の下だけは天端を低く保つ。
 const rim=[[road.at(-1),...opposite,...westQuay,westLawn[0]],[westLawn.at(-1),eastLawn[0]],[eastLawn.at(-1),road[0]]]
 const wall=light.material(5,null,[.47,.47,.46])
 for(const lines of [[coast],rim]){
  const g=edging(lines.map((points,i)=>({points,width:.28,top:i===1?-.03:.06,bottom:-2.44,closed:points===coast})))
  const edge=new T.Mesh(g,wall)
  edge.name=lines===rim?'内水面の護岸':'夢洲外周の護岸'
  scene.add(edge)
 }
 return shape
}
