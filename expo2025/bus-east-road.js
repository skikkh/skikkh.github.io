// 51357381。黄線の折点を独立させる。外周歩道の内側の端とバス車路は別の曲率。
import {edges} from './outer-line.js'
import {local,dist,lerp,offset,pavement,kit} from './bus-east-parts.js'
import {stationRise} from './bus-east-access.js'
export const roadwayLimits=[3,30]
const begin=7,end=roadwayLimits[1]
function seam(i,d){
 const [x,z,u,v]=edges[i],r=d/Math.hypot(u-x,v-z)
 return local(u+r*(u-x),v+r*(v-z))
}
const axis=[
 seam(begin,3.74),[77,171.17],[92,171.12],[95,170.99],[97.5,170.74],[100,170.27],
 [102.45,169.59],[104.84,168.74],[107.23,167.56],[109.74,166.01],[112.13,164.24],
 [114.15,162.17],[115.76,160],[117.38,157.64],[118.91,155],[120.11,152.52],
 [120.98,150],[121.52,147.6],[121.81,145],[122.06,140],[122.09,135],[122.02,125],
 [122.11,120.33],[121.27,115],[120.43,110],[119.57,105],[118.69,100],[117.78,95],
 [116.96,90],[116.08,85],[115.39,80],[115.28,76],[115.31,70],[115.36,65],
 [115.51,60],[116.23,55],[117.30,50],[119.1,45],[121.33,40.7],[124.3,36.69],
 [127.9,32.71],[131.4,29.62],[135.8,26.35],[140.2,23.32],[145.28,20.57],
 [151.47,17.18],[158.82,13.43],[166.95,9.05],seam(end,3.74)
]
const outside=offset(axis,3.74),inside=offset(axis,-3.71)
outside[0]=seam(begin,0);outside[axis.length-1]=seam(end,0)
inside[0]=seam(begin,7.45);inside[axis.length-1]=seam(end,8.30)
// 最後の折点では幅一定の平行線が歩道へ出る。測線29からは歩道縁を共用する。
outside[axis.length-2]=seam(end-1,0)
// 駅側の網は外周歩道側の網とは別。写真で支柱が折れ曲がる部分と乗車口を分割する。
import {fence} from './terminal-edges.js'
export {fence}
export const gateIndex=14
export const lights=[[116.06,147.7],[116.52,122.95],[112.51,95.88]]
// カルバート端から測線4の手前まで。下の既設平面は測線3で止める。
// 上面と両側のすり付けを別の三角形にし、白線・黄線も同じ勾配に載せる。
function stationLink(S,asphalt,paint){
 const top=[[-18.4,174.42],[-18.4,167.53]],foot=[[1,174.7],[1,167.25]]
 asphalt.area([...top,foot[1],foot[0]],0x424145)
 for(let i=0;i<2;i++)asphalt.area([top[i],[-18.4,foot[i][1]],foot[i]],0x565456)
 const field=(i,d)=>i===3?[1,174.7-d]:seam(i,d)
 for(let i=4;i<=begin;i++){
  asphalt.area([field(i-1,0),field(i,0),field(i,7.45),field(i-1,7.45)],0x424145)
 }
 // 金網の下に既設の車道が残るのは測線3まで。
 asphalt.area([seam(3,0),seam(4,0),foot[0],[seam(3,0)[0],174.7]],0x555657)
 for(const [d,w,color] of [[.17,.134,0xdddcd6],[3.74,.155,0xe39742],[7.02,.133,0xdddcd6]]){
  const edge=(i,k)=>i===2?[-18.4,174.42-(d+k*w/2)*6.89/7.45]:field(i,d+k*w/2)
  for(let i=3;i<=begin;i++){
   paint.area([edge(i-1,-1),edge(i,-1),edge(i,1),edge(i-1,1)],color)
  }
 }
 S.fitFloor=plot=>{
  for(const mesh of plot.children){
   if(!mesh.name.startsWith('交通路・'))continue
   const g=mesh.geometry,p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const h=stationRise(...local(p.getX(i),p.getZ(i)))
    if(h)p.setY(i,p.getY(i)+h)
   }
   g.computeVertexNormals()
  }
 }
}
// 白線の位置は outer-walk.js の band=2 と共通。線の両端も測線の向きに切る。
function stripe(paint,r,width,d,color=0xdddcd6){
 const side=k=>{
  const line=offset(axis,r+k*width/2)
  line[0]=seam(begin,d-k*width/2)
  line[line.length-1]=seam(end,d-k*width/2)
  return line
 }
 const a=side(1),b=side(-1)
 for(let i=1;i<axis.length;i++)paint.area([a[i-1],a[i],b[i],b[i-1]],color)
}
export function eastRoad(section,light){
 section('交通路・駅の裏のバス道路',S=>{
  const F=kit(S,light)
  const asphalt=pavement(S,light,'交通路・構内の曲線と路肩',false,lights)
  const paint=pavement(S,light,'交通路・黄線と両側の区画線',true,lights)
  stationLink(S,asphalt,paint)
  const boundary=edges.slice(begin,end).map(e=>local(e[2],e[3]))
  asphalt.area([...boundary,...outside.slice(1,-2).reverse()],0x555657)
  for(let i=1;i<axis.length;i++){
   asphalt.area([outside[i-1],outside[i],inside[i],inside[i-1]],0x424145)
  }
  // 西行車線の路肩。駅前側の門扉は開口を残す。
  asphalt.area([...inside.slice(1,36),[110.47,55.91],...fence.slice().reverse()],0x565456)
  stripe(paint,0,.155,3.74,0xe39742)
  stripe(paint,3.37,.134,.17)
  stripe(paint,-3.34,.133,7.02)
  // 駅前側の白色の停車枠。車両を路面に焼き込まない。
  paint.line([[115.94,112.01],[119.08,111.47]],.14)
  paint.line([[113.74,99.16],[116.85,98.63]],.14)
  // 南側の曲線内側。中心線と異なる半径で広がり、山形の間隔は航空写真上の読取り。
  const fan=[[115.58,41.12],[116.62,37.65],[117.77,34.42],[119.35,31.08],[121.62,27.88],
   [124.69,24.58],[128.12,21.73],[131.12,19.69],[136.19,17.58]]
  asphalt.area([...inside.slice(37,45),...fan.slice().reverse()],0x424145)
  // 51357381 駅南端。導流帯の裏側から建物際の折れまで濃色の路肩が続く。
  asphalt.area([...inside.slice(35,38),...fan,inside[44],inside[45],
   [143,13.8],[136.4,15.9],[132,15.6],[126.8,17.7],[120,15.8],
   [111.7,16.2],[110.9,54.7],[110.47,55.91]],0x565456)
  paint.line(fan,.147)
  const tips=[[116.46,39.42],[117.31,37.73],[118.08,36.15],[119,34.65],[119.85,33.42],
   [120.73,32.12],[121.69,30.69],[122.77,29.42],[123.85,28.23],[125,27.04],[126.27,25.88],
   [127.62,24.69],[129,23.65],[130.38,22.54],[131.73,21.5],[133.19,20.58],[134.62,19.5]]
  for(let j=0;j<tips.length;j++){
   const [x,q]=tips[j],a=tips[Math.max(0,j-1)],b=tips[Math.min(j+1,tips.length-1)]
   const u=(b[0]-a[0])/dist(a,b),v=(b[1]-a[1])/dist(a,b)
   const w=.33+.857*Math.sin(Math.PI*j/(tips.length-1))
   const wing=k=>[x+.69*u+k*v*w,q+.69*v-k*u*w]
   paint.line([wing(-1),[x,q],wing(1)],.406)
  }
  asphalt.add();paint.add()
  F.lamps(lights,8.35,0)
  for(let i=1;i<fence.length;i++){
   if(i===gateIndex+1)continue
   const p=fence[i-1],q=fence[i],n=Math.ceil(dist(p,q)/2)
   for(let j=0;j<n;j++){
    const u=lerp(p,q,(j+.003)/n),v=lerp(p,q,(j+.997)/n)
    F.along(u,v,.052,.159,.095,0xbab9b7)
   }
  }
  // 地面の側溝と乗車端のグレーチング。梁や柵と同じ実在の側に置く。
  for(const [p,q] of [[[114.38,105.2],[115.12,109.56]],[[115.12,109.67],[115.47,111.68]]]){
   F.along(p,q,.016,.183,.014,0x33383a)
   const n=Math.round(dist(p,q)/.042),dd=.093
   // 乗車口の細い受け縁と、横桟をまたぐ縦材。
   for(const d of [-.101,0,.101]){
    const shift=([x,v])=>[x+d*(q[1]-p[1])/dist(p,q),v-d*(q[0]-p[0])/dist(p,q)]
    F.along(shift(p),shift(q),d?.024:.035,d?.017:.008,d?.024:.005,0x868d90,true)
   }
   for(let j=1;j<n;j++){
    const [x,z]=lerp(p,q,j/n);F.fine(x,z,.027,dd*2,.012,.011,0xa4a5a5,-.169)
   }
  }
 })
}

// 乗車中の車線は路面に引いた黄線と同じ折点を参照。⑤の分岐手前で切り、歩道へ直結しない。
export const stationBusLine=reverse=>offset(axis,reverse?1.82:-1.82).slice(0,39)
