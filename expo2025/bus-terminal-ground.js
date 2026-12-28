// 西ゲート座標。51357380、51357381と団体受入マニュアル6頁。
// タクシー専用路と外周道路は各既存面を使う。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const steel=0xb3b5b8,white=0xe8e8e4,paint=0xcbcdc9
function asphalt(group,light,name,points,walks=[],island=[]){
 const geometry=new T.BufferGeometry(),pos=[],indices=[],colors=[]
 const plane=ring=>ring.map(([x,z])=>new T.Vector2(x,z))
 function surface(path,k,hole=[]){
  const base=pos.length/3
  const faces=T.ShapeUtils.triangulateShape(plane(path),hole.length?[plane(hole)]:[])
  for(const [a,b,c] of faces)indices.push(base+a,base+c,base+b)
  for(const [x,z] of path.concat(hole)){
   pos.push(x,.0035,z)
   if(walks.length)colors.push(k,k,k)
  }
 }
 // 既設の歩道色を基準に、オルソで読める車路と待機通路の相対明度だけを反映。
 surface(points,1.30,island)
 for(const walk of walks)surface(walk,1)
 if(island.length)surface(island,1.56)
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 if(colors.length)geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 const m=light.material(17,null,[.249,.255,.267],!!colors.length)
 m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',
  'vec3 base=tint*col*(.785+.242*texture2D(grain,P.xz*.81).g+.174*texture2D(grain,P.xz*2.7).r);')
 const mesh=new T.Mesh(geometry,m)
 mesh.name=name
 group.add(mesh)
}
// 51357380を西ゲート軸に投影。上屋を挟む濃い待機通路と、明るい車路で頂点を共有する。
// 第1の環道側は taxi-access、taxi-dawn-road の出庫端、outer-walk の車道端で切る。
function firstGround(group,light){
 const bays=[
  [-188.4,247.6],[-184.2,242.1],[-179.4,238.26],[48,238.26],[52.35,233.35],
  [52.35,198.55],[47.66,192.68],[-145,192.68],[-151.8,195],[-158.1,201.5],
  [-160,205],[-160.5,211],[-161.7,213.4],[-164.4,214.9],[-167,215.35],
  [-170.3,214.45],[-172.5,211.8],[-174.1,203.6],[-177.5,196.4],
  [-177.8,193.6],[-176.2,190.4],[-168.4,184.2],[-162.2,173.6],[-157.3,170.96],
  [21.35,170.96],[27.8,165.4],[27.8,131.8],[24.3,125.6]
 ]
 const drop=[
  bays.at(-1),[-156.8,125.6],[-160,126.6],[-163.1,129.4],[-195.7,186.4],
  [-199.4,189.5],[-203,190.8],[-207.8606,190.9632]
 ]
 const road=[...bays,...drop.slice(1),[-213.6612,191.96],[-213.6707,209.16],
  [-217.4707,209.1579],[-217.4633,195.8579],[-217.7158,200.2177],[-219.7057,208.6317],
  [-219.8598,225.0313],[-219.8051,240.4298],[-219.2677,246.3767],[-218.1315,255.62],
  [-208.96,255.62],[-207.2,251.31],[-203.8,247.6]]
 // 西端はパネル列の手前まで。第2への黄線 x=55.14 の両側を舗装内に収める。
 const walk=[...bays,[24.3,114.6],[54.6,114.6],[54.6,125.6],[74,125.6],[74,200.4],
  [66.6,200.4],[66.6,250.31],[-179.67,250.31],[-179.67,247.6]]
 const stand=[...drop,[-208.9302,186.8714],[-208.9419,176.7031],[-209.0296,175.9501],
  [-208.8321,175.3834],[-208.1844,175.0166],[-206.5644,174.8029],[-204.1542,174.3962],
  [-202.5563,173.9394],[-201.1977,173.1959],[-200.1988,172.3964],[-199.567,171.5943],
  [-197.8017,168.7102],[-186.0144,148.1493],[-174.8703,128.8334],[-171.4648,122.9821],
  [-170.9179,121.6274],[-164.003,121.63],[-122.751,121.63],
  // 地表シェーダーの X=-421 境界を越えるD列の角まで。
  [-122.751,114.6],[-120.5,114.6],[-120.5,121.63],[24.3,121.63]]
 asphalt(group,light,'乗降場・第1乗車側と中待機列',road,[walk,stand],
  Array.from({length:128},(_,i)=>circle(12.52,i*Math.PI/64)))
}
// オルソ上の環道の明部を同心円に当てはめた値。1画素約0.37～0.44m。線幅は近似。
const circle=(r,a)=>[-197.74+r*Math.cos(a),213.72+r*Math.sin(a)]
function firstPaint(group,material){
 // 塗膜の側面・底面は作らず、環道と中待機列を1回で描く。
 const put=batch(group,material,new T.PlaneGeometry().rotateX(-Math.PI/2))
 function line([x,z],[u,v],w=.15){
  put((x+u)/2,.009,(z+v)/2,Math.hypot(x-u,z-v),1,w,paint,-Math.atan2(v-z,u-x))
 }
 const tau=2*Math.PI
 // 出庫端の既存面は環道の外円に少し入る。白線はその手前で止める。
 const clear=([x,z])=>x> -213.54||z>209.28
 for(const r of [12.52,18.83]){
  for(let i=0;i<128;i++){
   const p=circle(r,tau*i/128),q=circle(r,tau*(i+1)/128)
   if(clear(p)&&clear(q))line(p,q,.19)
  }
 }
 // 半径13～18.5mの各断面で38周期。内側から外側へ約17度進む直線。
 for(let i=0;i<38;i++){
  const a=i*tau/38,p=circle(12.52,a-.06),q=circle(18.83,a+.241)
  if(!clear(q)){
   const t=Math.max((-213.39-p[0])/(q[0]-p[0]),(209.43-p[1])/(q[1]-p[1]))
   q[0]=p[0]+t*(q[0]-p[0]);q[1]=p[1]+t*(q[1]-p[1])
  }
  line(p,q,.46)
 }
 // A/B、C/D間の囲い。斜めの個別枠とD-1～6は既設のまま。
 for(const [lo,hi,z,v] of [[-150.18,36.65,204.75,226.60],[-155.65,11.08,137.20,159.05]]){
  const r=8
  for(const y of [z,v])line([lo+r,y],[hi-r,y])
  for(const x of [lo,hi]){
   line([x,z+r],[x,v-r])
   for(const y of [z,v]){
    const dx=x===lo?r:-r,dz=y===z?r:-r
    const corner=i=>[x+dx*(1-Math.cos(i*tau/48)),y+dz*(1-Math.sin(i*tau/48))]
    for(let i=0;i<12;i++)line(corner(i),corner(i+1))
   }
  }
 }
 // A列端、環道へ入る分岐の山形。先端で解像しない部分は延長しない。
 for(let i=0;i<7;i++){
  const x=-166.6-2.04*i,w=.65+.31*i
  for(const dir of [-1,1])line([x,233.04],[x-w,233.04+dir*w],.39)
 }
 // 第2連絡歩道脇の進入車線。直線で読める導流帯だけ、隣の道路端の手前まで。
 line([-209.22,256.1],[-209.22,436.6],.17)
 line([-213.02,256.1],[-213.02,316.2],.17)
 for(let i=0;i<28;i++){
  const q=258.74+2.065*i
  line([-213.03,q],[-215.65,q-2.62],.43)
 }
 put.add().name='乗降場・環道と待機列の白線'
}
function stroke(put,x,z,u,v,width=.127,k=paint){
 put((x+u)*.5,.011,(z+v)*.5,Math.hypot(x-u,z-v),.011,width,k,-Math.atan2(v-z,u-x))
}
function tent(S,put,x,z){
 // テント4張。軒から棟への勾配。脚を一本ずつ接地させる。
 const width=21.45,depth=21.23,h=3.32,rise=2.16
 const pitch=Math.atan2(rise,depth/2)
 for(const side of [-1,1]){
  const q=z+side*depth/2
  put(x,h+rise/2,z+side*depth/4,width+.24,.048,Math.hypot(depth/2,rise),white,0,side*pitch)
  put(x,h-.079,q,width+.24,.212,.107,white)
  for(let i=0;i<=4;i++){
   const u=x+width*(i/4-.5)
   put(u,h/2,q,.153,h,.156,steel)
   put(u,.07,q,.297,.14,.292,0x85898b)
   put(u,h-.148+rise/2,z+side*depth/4,.136,.176,Math.hypot(depth/2,rise),steel,0,side*pitch)
   put.bar(new T.Vector3(u,h-.86,q),new T.Vector3(u,h+.14,q-side*1.32),.078,steel)
   S.stop(u,q,.298,.291)
  }
 }
 put(x,h+rise-.074,z,width+.24,.199,.194,white)
}
export function terminalGround(S){
 const {light,group}=S
 firstGround(group,light)
 // 第2へは同じゲート座標の別グループを使う。第1の近景を遠くまで表示し続けない。
 const second=new T.Group()
 second.name='乗降場・第2交通ターミナル'
 second.position.copy(group.position);second.rotation.copy(group.rotation);group.parent.add(second)
 asphalt(second,light,'乗降場・団体バス南北',[
  [-18,430.32],[-18,819.04],[-197.63,819.04],[-197.63,430.32]
 ])
 // 連絡歩道の車道側。外周の分岐では、乗降場側の導流帯を越えて延ばさない。
 // 入口で第1に、北寄りで taxi-dawn-road の車道端に合わせる。
 const entry=[[-208.96,255.62],[-218.1315,255.62],[-217.883,257.644],[-216.363,272.158],
  [-216.04,275.591],[-215.938,294.931],[-216.12,305.071],[-216.695,313.875],
  [-217.5,321.02],[-217.5,385.24],[-216.938,386.256],[-216.009,388.135],
  [-215.167,390.046],[-214.406,391.987],[-213.724,393.959],[-213.124,395.966],
  [-212.628,398.075],[-212.329,400.264],[-212.249,402.449],[-212.331,404.566],
  [-212.489,406.601],[-212.654,408.582],[-212.789,410.538],[-212.879,412.483],
  [-212.918,414.43],[-212.921,416.389],[-212.921,440.45],[-208.96,440.45]]
 asphalt(second,light,'乗降場・西ゲート連絡歩道',entry,[[
  [66.6,250.31],[-179.67,250.31],[-179.67,247.6],[-203.8,247.6],[-207.2,251.31],
  [-208.96,255.62],[-208.96,440.45],[-197.63,440.45],[-197.63,430.32],
  [-202.52,430.32],[-202.52,260.1],[-200.02,256.76],[-196.72,254.54],[66.6,254.54]
 ]])
 const material=light.material(17,null,[1,1,1])
 material.polygonOffset=true;material.polygonOffsetFactor=-.22;material.polygonOffsetUnits=-4
 firstPaint(group,material)
 // 進入路から続く舗装は残し、区画線とテントだけを従来の距離で切り替える。
 const detail=new T.Group()
 detail.name='乗降場・第2の区画線とテント'
 second.add(detail)
 const lines=batch(detail,material),frame=batch(detail,light.material(10,null,[1,1,1]))
 for(const x of [-154.2,-180.65])for(const z of [452.88,479.72])tent(S,frame,x,z)
 // 白線は解像した繰返し区間。番号と当日割当ては読めない。端の不整形枠は保留。
 for(const [x,dir,lo,hi,pitch] of [[-32.37,-1,474,746,5],[-76.93,1,478,742,5],[-88.45,-1,464,747,4.75],[-132.82,1,465,748,5]]){
  for(let z=lo;z<hi;z+=pitch){
   const side=x<-80?1:-1
   stroke(lines,x,z,x+dir*8.59,z+side*8.59)
   stroke(lines,x+dir*8.59,z+side*8.59,x+dir*10.55,z+side*6.64)
  }
 }
 for(const x of [-32.37,-51.6,-57.46,-76.93,-88.45,-107.41,-113.62,-132.82]){
  stroke(lines,x,463.4,x,745.4,.107)
 }
 // 南端の横断部と連絡路側に並ぶ点字誘導の黄線。
 for(let k=0;k<8;k++)stroke(lines,-78.4,448.84+.92*k,-88.86,448.84+.92*k,.456)
 for(const x of [-44.4,-63.73,-101.91,-120.93])stroke(lines,x,459.6,x,743.6,.28,0xd4ac58)
 for(const [x,z,u,v] of [[-18.21,435.1,-205.22,435.1],[-205.22,435.1,-205.22,256.59],
  [-205.22,256.59,-201.93,252.07],[-201.93,252.07,55.14,252.07],[55.14,252.07,55.14,190.41]]){
  stroke(lines,x,z,u,v,.293,0xe1b550)
 }
 lines.add().name='乗降場・団体バス枠と横断部'
 frame.add().name='乗降場・団体待機テント4張'
 return (x,z,y)=>{detail.visible=Math.hypot(Math.max(0,x-55,-209-x),Math.max(0,247-z,z-820),y)<554}
}
