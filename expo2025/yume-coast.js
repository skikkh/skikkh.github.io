import * as T from './lib/three.module.min.js'

// PLATEAU 2025 オルソ6図郭。北東は橋の下の水際が読めないため、橋幅内だけ旧取付線を残す。
export const coast=[[-965,-338],[-503,-1032],[678,-1032],[1356,-905],[1359,-926.66],[1404,-918.11],
 [1404,-896],[1510,-875],[1510,-9],[976,645],[850,794],[784,739],[-413,640],[-587,324]]
// 段床・リング・歩行端と共用する北辺の直線は動かさず、両端で内側の護岸に接続。
const front=x=>[x,12+(x+652)*295/1011]
export const inlet=[front(-529),front(319),[319,312],[301,313],[301,322],[332,328],
 [129,646],[-359,607],[-385,564],[-407,572],[-422,554],[-629,187]]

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
 for(const line of [inlet,...crown])shape.holes.push(new T.Path(path(line)))
 const slab=new T.Mesh(new T.ShapeGeometry(crown.map(line=>new T.Shape(path(line)))),light.material(5,null,[.793,.786,.743]))
 // ShapeGeometry の世界Xを U.x に渡すと、8m以東が水盤用の濃色石に変わる。
 slab.geometry.deleteAttribute('uv')
 slab.rotateX(-Math.PI/2)
 slab.name='南・南西護岸の天端'
 scene.add(slab)
 // 客席の段床と重なる区間だけ従来の高さへ下げる。境で断面同士が重ならないよう1cmでつなぐ。
 const rim=[inlet[0],front(-205.41),[...front(-205.4),-.03],[...front(93.2),-.03],front(93.21),...inlet.slice(1)]
 const wall=light.material(5,null,[.47,.47,.46])
 for(const line of [coast,rim]){
  const g=edging([{points:line,width:.28,top:.06,bottom:-2.44,closed:true}])
  const edge=new T.Mesh(g,wall)
  edge.name=line===coast?'夢洲外周の護岸':'内水面の護岸'
  scene.add(edge)
 }
 return shape
}
