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
export function shoreline(scene,light){
 const shape=new T.Shape(path(coast))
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
