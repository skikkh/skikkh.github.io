// 120 D棟北側。PLATEAU 06OC95783C〜Eの壁面からの相対寸法。建物の上端と両端は既存を維持。
import * as T from './lib/three.module.min.js'
const face=x=>-.666557+.00342322*x
const ground=x=>x< -45?.112:x< -20?.112+(x+45)*.0026:x<18?.184:.184-(x-18)*.0025
// 左右、奥行きの始端・前端、上端（路面補正前）
const screens=[
 [-43.24,-39.2,1.853,1.896,1.91],[-34.76,-30.7,1.848,1.891,1.93],
 [-19.42,-15.36,1.845,1.89,1.96],[-12.08,-10.02,1.831,1.878,1.89]
]
const units=[
 [-60.38,-59.4,.212,.554,1.30],[-59.18,-58.18,.21,.54,1.66],[-57.92,-56.92,.21,.54,1.66],
 [-56.44,-55.72,.21,.538,.805],[-55.08,-54.22,.11,.464,2.022],[-53.56,-51.62,.16,.99,2.028],
 [29.08,30.34,.11,.644,1.87]
]
const racks=[
 [-25.06,-23.77,.38,1.18,3.56],[-23.63,-22.31,.38,1.17,3.56],
 [.54,1.14,.896,1.966,3.59],[1.60,2.24,.89,1.99,2.73],
 [20.61,21.18,.97,2.00,3.57],[21.49,22.10,.945,1.98,3.57],
 [23.1,23.74,.906,1.986,3.57],[25.76,26.38,.646,1.69,3.58]
]
const louvres=[[-4.85,.34,.61,1.46,2.02]]
// 上蓋は左右方向を軸に前下がり。奥端・前端の高さは断面からそれぞれ読む。
const covers=[
 [7.78,10.08,1.27,2.02,1.322,1.071],[10.68,12.98,1.25,2.01,1.319,1.071],
 [16.38,20.48,1.255,2,1.31,1.048],[32.86,34.82,.67,1.42,1.241,.999],
 [38.06,40.34,.265,.864,1.19,1.011]
]
const obstacles=[...units,...racks,...louvres,...screens,...covers]
export function northBlocked(x,z){
 if(x< -56||x>46||z< -395||z> -359)return false
 const a=x+14.19245382,c=z+379.60102827
 const u=-.95836112*a-.28555904*c,d=.28555904*a-.95836112*c-face(u)
 if(d<0||d>2.20)return false
 for(const [l,r,p,f]of obstacles)if(u>l-.14&&u<r+.14&&d>p-.16&&d<f+.16)return true
 return false
}
// 戻り点の帯。開口と判断できない列は奥に一段引いた面まで。
const bays=[
 ...[-62.43,-56.42,-50.64,-47.42].map(x=>[x-.48,x+.48,1.15,2.18,.062,0x979897]),
 ...[[-27.94,-22.28],[-21.66,-15.94],[-11.46,-6.94],[5.34,8],[8.12,12.38],[12.5,13.76],[17.06,18.44],[18.6,19.98],[20.16,22.76],[37.32,38.72],[38.9,40.28]].map(([a,b])=>[a,b,1.83,2.49,.076,0x313843]),
 [32.36,33.26,1.56,2.46,.071,0x39434b],[33.4,34.32,1.58,2.46,.065,0x39434b],
 ...[[-65.38,-63.94],[-63.90,-62.48],[-62.38,-59.46],[-33.94,-31.22],[-9.94,-6.94],[8.04,11.06],[30.56,31.76],[33.56,36.52],[36.58,39.5],[39.56,40.68]].map(([a,b])=>[a,b,6.81,7.41,.063,0x404950]),
 ...[-29.52,2.89,24.49].map(x=>[x-.446,x+.446,.28,2.35,.192,0x252d34])
]
// 高さ3.59〜6.96mの帯から取った折板の凹凸。表面の穴の周りで分割し、折り目を横断させない。
function ribbed(pieces,left,right,b,t,gaps){
 const cols=new Set([left,right])
 for(const [a,r]of gaps){cols.add(a);cols.add(r)}
 for(let i=Math.floor(left*8);i<=Math.floor(right*8);i++)for(const dx of [.016,.063,.099]){
  const x=i*.125+dx
  if(x>left&&x<right)cols.add(x)
 }
 const back=x=>{
  const f=x*8-Math.floor(x*8)
  const p=f<.128?1:f<.504?1-(f-.128)/.376:f<.792?(f-.504)/.288:1
  return face(x)+.008*p-.005
 }
 const pos=[],edges=Array.from(cols).sort((a,b)=>a-b)
 function strip(a,r,l,h){
  if(h<=l)return
  const z=back(a),v=back(r)
  pos.push(a,l,z,r,l,v,r,h,v,a,l,z,r,h,v,a,h,z)
 }
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],r=edges[i]
  let last=b
  for(const [x,X,y,Y]of gaps)if(x<r&&X>a){strip(a,r,last,y);last=Y}
  strip(a,r,last,t)
 }
 // 外装の裏で継ぎ目や取付面が露出しないよう、開口を残して裏を閉じる。
 const tail=Array.from(new Set([left,right,...gaps.flatMap(([a,r])=>[a,r])])).sort((a,b)=>a-b)
 for(let i=1;i<tail.length;i++){
  const a=tail[i-1],r=tail[i],z=face(a)-.029,v=face(r)-.029
  let low=b
  const close=h=>{
   if(h>low)pos.push(a,low,z,a,h,z,r,h,v,a,low,z,r,h,v,r,low,v)
  }
  for(const [x,X,y,Y]of gaps)if(x<r&&X>a){close(y);low=Y}
  close(t)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.computeVertexNormals()
 pieces(9,geo)(0,0,0,1,1,1,0x344455)
}
// 張出しの側面。下部は深さ約47cmの小口、上部は同じ曲面と確認できた部分。
function hood(){
 const outline=new T.Shape()
 outline.moveTo(-.475,0)
 for(const [h,z] of [[.05,.456],[.15,.44],[.22,.418],[.28,.396],[.34,.365],[.40,.321],[.46,.258],[.50,.18],[.54,.02],[.54,-.012],[0,-.012]])outline.lineTo(-z,h)
 outline.closePath()
 const g=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false})
 g.rotateY(Math.PI/2)
 return g
}
export function marketNorth({holes,box,metal,pieces,b}){
 const left=-67.64,right=41.24,top=8.10
 holes.push([left,right,b-.01,top])
 const panel=(a,e,c,f,p,v,color,draw=metal)=>{
  const m=(a+e)/2
  box(a,e,c,f,face(m)+p,face(m)+v,color,draw)
 }
 const gaps=bays.map(([a,r,y,Y])=>[a,r,y-ground((a+r)/2),Y-ground((a+r)/2)]).sort((p,q)=>p[2]-q[2])
 ribbed(pieces,left,right,b,top,gaps)
 for(const x of [left,right-.055])box(x,x+.055,b,top,face(x)-.014,.008,0x384453,metal)
 box(left+.055,right-.055,top-.035,top,face(left)-.016,.004,0x3e4a57,metal)
 for(const [a,r,y,Y,z,color]of bays){
  const h=ground((a+r)/2),l=y-h,t=Y-h,m=(a+r)/2
  const w=z>.15?.059:.036
  for(const x of [a,r-w])box(x,x+w,l,t,face(m)-z-.026,face(m)+.019,0x495358,metal)
  for(const k of [l,t-w])panel(a+w,r-w,k,k+w,-z-.026,.019,0x4d5458)
  panel(a+w,r-w,l+w,t-w,-z-.026,-z,color)
 }
 const shell=pieces(10,hood())
 for(const [a,r,h]of [
  [-54.04,-52.78,7.36],[-44.86,-43.96,7.36],[-18.58,-17.78,7.35],[-2.14,-1.24,7.34],[.86,1.76,7.34],
  [9.84,10.74,7.32],[11.36,12.26,7.32],[18.58,19.48,7.32],[20.36,21.26,7.31],
  [33.88,34.8,7.31],[35.34,36.24,7.31],[36.86,37.76,7.31],[38.36,39.26,7.3],
  [-32.78,-32.06,2.36],[-27.62,-26.74,2.69],[-9.7,-8.68,2.68],[-.7,.3,2.67],
  [6.98,7.64,2.68],[8.48,9.14,2.68],[11.48,12.14,2.67],[17.48,18.14,2.66],[20.48,21.12,2.67],
  [31.22,31.88,2.66],[33.5,34.16,2.66],[39.22,39.9,2.65]
 ]){
  const x=(a+r)/2
  shell(a,h-ground(x),face(x),r-a,1,1,h>6?0x56606b:0x8d9296)
 }
 // 出入口上の細い庇。扉の開閉や内部は判定しない。
 for(const [a,r,h]of [[-45.17,-43.97,2.49],[-30.29,-28.81,2.485],[-15.07,-13.57,2.48],[2.11,3.62,2.47],[23.75,25.17,2.46]]){
  const f=h-ground((a+r)/2)
  panel(a,r,f-.043,f+.026,-.02,.91,0x4b535a)
 }
 // 下端が確認できた段状の部分。
 for(const [a,r,y]of [[-45.17,-43.97,.318],[-30.21,-28.77,.303],[-15.03,-13.59,.292],[2.11,3.69,.298],[23.72,25.09,.279]]){
  panel(a,r,b,y-ground((a+r)/2),-.008,1.035,0x66686a)
 }
 const pipe=pieces(10,new T.CylinderGeometry(.5,.5,1,12))
 const bends=new Map([
  [-52.33,[[-51.31,2.44]]],[-46.54,[[-46.27,2.88],[-46.27,.14]]],
  [-14.82,[[-15.03,2.87]]],[-10.58,[[-10.69,2.72]]],
  [-2.82,[[-3.02,2.79]]],[2.16,[[-1.94,3.47],[-2.56,2.76],[-2.56,2.12]]],
  [5.68,[[5.96,2.90]]],[16.18,[[16.35,2.96]]],
  [29.43,[[30.43,4.13],[30.43,2.94]]],
  [29.93,[[30.68,4.36],[30.68,3.19],[30.90,2.98]]]
 ])
 for(const [x,d,out,start]of [
  [-66.92,.10,.264,.16],[-58.06,.10,.229,.117],[-52.33,.11,.197,2.44],[-48.81,.12,.243,.16],
  [-46.54,.14,.24,3.14],[-43.18,.10,.187,.16],[-39.42,.10,.191,.122],[-35.55,.09,.192,2.67],
  [-30.93,.08,.229,1.04],[-21.82,.10,.183,.21],[-14.82,.10,.187,3.1],[-12.94,.10,.225,.21],
  [-10.58,.10,.193,2.83],[-3.58,.14,.190,2.08],[-2.82,.10,.188,3.06],[2.16,.18,.215,3.47],
  [4.17,.12,.224,.21],[4.67,.13,.222,1.76],[5.68,.14,.233,3.18],[16.18,.10,.193,3.16],
  [22.30,.14,.215,2.81],[29.43,.12,.201,4.13],[29.93,.125,.237,4.36],[32.18,.10,.200,.21],
  [33.27,.16,.175,2.69],[40.93,.12,.256,.18]
 ]){
  const low=Math.max(b,start-ground(x))
  const z=face(x)+out-d/2
  pipe(x,(low+top)/2,z,d,top-low,d,0x70777a)
  let l=x,h=low
  for(const [r,f]of bends.get(x)||[]){
   const t=Math.max(b,f-ground(x))
   pipe((r+l)/2,(t+h)/2,z,d,Math.hypot(r-l,t-h)+d*.32,d,0x70777a,0,0,-Math.atan2(r-l,t-h))
   l=r;h=t
  }
 }
 for(const [a,r,p,v,H]of screens){
  const t=H-ground((a+r)/2)
  panel(a,r,b,t,p,v,0x515457)
  const xs=a< -41?[-43.14,-42.14,-41.16,-40.14]:a< -30?[-34.68,-33.78,-32.8,-31.78]:a< -15?[-19.34,-18.34,-17.38,-16.34]:[-12,-11]
  for(const x of xs)panel(x-.018,x+.018,b,t,p-.034,v+.009,0x44484b)
  const y=(a< -25?.947:.91)-ground(a)
  panel(a,r,y-.013,y+.013,v,v+.008,0x46474a)
 }
 const fan=(x,y,z,d)=>{
  pipe(x,y,z+.012,d,.026,d,0x515458,0,Math.PI/2)
 }
 for(const [i,[a,r,p,v,H]]of units.entries()){
  const x=(a+r)/2,h=ground(x)
  panel(a,r,b,H-h,p,v,i===5?0xb3b6b8:0x8b9092)
  if(i<=3||i===6){
   for(const y of (i===1||i===2?[.64,1.34]:[i===0?.82:i===3?.55:1.08]))fan(x-.052,y-h,face(x)+v,i===3?.41:i===6?.71:.59)
  }
 }
 for(const [i,[a,r,p,v,H]]of racks.entries()){
  const x=(a+r)/2,h=ground(x),c=i<2?0x9d9c97:0x838685
  const w=i<2?.058:.049
  for(const u of [a,r-w])for(const z of [p,v-w])panel(u,u+w,b,2.11-h,z,z+w,0x898d8e)
  for(const y of [.476,2.067])panel(a,r,y-.045-h,y-h,p,v,0x8a8a88)
  for(const [y,Y]of [[.476,1.988],[2.067,H]]){
   const d=i<2?1.052:v-.137
   panel(a+w,r-w,y-h,Y-h,p+w,d,c)
   if(i<2)for(const j of [.376,1.083])fan(x-.08,y+j-h,face(x)+d,.60)
  }
 }
 const solid=[]
 for(const [a,r,p,v,H,F]of covers){
  const h=ground((a+r)/2),t=F-h-.04
  const shape=new T.Shape()
  shape.moveTo(-p,b)
  shape.lineTo(-v,b)
  shape.lineTo(-v,t+.012)
  shape.lineTo(-p,H-h-.028)
  shape.closePath()
  const body=new T.ExtrudeGeometry(shape,{depth:r-a,bevelEnabled:false})
  body.rotateY(Math.PI/2)
  body.translate(a,0,face((a+r)/2))
  for(const pt of body.attributes.position.array)solid.push(pt)
  const dx=v-p,dy=H-F
  metal((a+r)/2,(F+H)*.5-h-.018,(p+v)*.5,r-a,.04,Math.hypot(dx,dy)+.045,0x959a9b,0,Math.atan2(dy,dx))
  for(const x of [a,r-.031])panel(x,x+.031,b,t,v,v+.016,0xa0a2a1)
 }
 const coverMesh=new T.BufferGeometry()
 coverMesh.setAttribute('position',new T.Float32BufferAttribute(solid,3))
 coverMesh.computeVertexNormals()
 pieces(9,coverMesh)(0,0,0,1,1,1,0x818484)
 for(const [a,r,p,v,H]of louvres){
  const t=H-ground((a+r)/2)
  panel(a,r,b,t,p,v,0x575c60)
  for(const h of [.46,.62,.72,.9,1.06,1.19,1.34,1.49,1.57]){
   const y=h-ground(a)
   panel(a,r,y-.013,y+.013,v,v+.014,0x40444a)
  }
  panel(a,r,t-.34,t,v,v+.036,0x999b98)
  for(const x of [-4.76,-3.56,-2.28,-.94,.29])panel(x-.031,x+.031,b,t,v,v+.048,0x858887)
 }
}
