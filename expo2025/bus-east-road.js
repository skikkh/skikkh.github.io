// 51357381。黄線の折点を独立させる。外周歩道の内側の端とバス車路は別の曲率。
import {edges} from './outer-line.js'
import {local,dist,lerp,offset,pavement,kit} from './bus-east-parts.js'
export const roadwayLimits=[7,30]
const [begin,end]=roadwayLimits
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
// 駅側の網は外周歩道側の網とは別。写真で支柱が折れ曲がる部分と乗車口を分割する。
export const fence=[
 [78.5,165.67],[92.52,165.56],[97.63,165.16],[101.49,164.02],[105.37,162.12],
 [108.36,159.94],[111.12,157.24],[113.48,154.01],[115.41,150.37],[116.51,146.21],
 [116.94,142.48],[116.94,132.48],[116.94,120.48],[116.07,115.19],[115.12,109.68],
 [114.34,105.1],[113.51,100.31],[111.88,90.52],[110.95,84.9],[110.59,81.11],
 [110.53,74.26],[110.61,63.82],[110.8,56.78]
]
export const gateIndex=14
export const lights=[[116.06,147.7],[116.52,122.95],[112.51,95.88]]
export function eastRoad(section,light){
 section('交通路・駅の裏のバス道路',S=>{
  const F=kit(S,light)
  const asphalt=pavement(S,light,'交通路・構内の曲線と路肩',false,lights)
  const paint=pavement(S,light,'交通路・黄線と両側の区画線',true,lights)
  const boundary=edges.slice(begin,end+1).map(e=>local(e[2],e[3]))
  asphalt.area([...boundary,...outside.slice(1,-1).reverse()],0x555657)
  for(let i=1;i<axis.length;i++){
   asphalt.area([outside[i-1],outside[i],inside[i],inside[i-1]],0x424145)
  }
  // 西行車線の路肩。駅前側の門扉は開口を残す。
  asphalt.area([...inside.slice(1,36),[110.47,55.91],...fence.slice().reverse()],0x565456)
  paint.line(axis,.155,0xe39742)
  paint.line(offset(axis,3.37),.134)
  paint.line(offset(axis,-3.34),.133)
  // 駅前側の白色の停車枠。車両を路面に焼き込まない。
  paint.line([[115.94,112.01],[119.08,111.47]],.14)
  paint.line([[113.74,99.16],[116.85,98.63]],.14)
  // 南側の曲線内側。中心線と異なる半径で広がり、山形の間隔は航空写真上の読取り。
  const fan=[[115.58,41.12],[116.62,37.65],[117.77,34.42],[119.35,31.08],[121.62,27.88],
   [124.69,24.58],[128.12,21.73],[131.12,19.69],[136.19,17.58]]
  asphalt.area([...inside.slice(37,45),...fan.slice().reverse()],0x424145)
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
   for(let j=1;j<n;j++){
    const [x,z]=lerp(p,q,j/n);F.fine(x,z,.027,dd*2,.012,.011,0xa4a5a5,-.169)
   }
  }
 })
}
