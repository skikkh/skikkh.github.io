// W10 よしもとwaraii myraii館「タマー」。球体の中心を原点に、u=東、v=南（アシタ広場側）で組む。
// 平面は大成建設の平面図（1px=0.0907m、舞台の柱芯で換算）、高さと位置は会期前後の取材・来場者写真の撮影位置を解いて求めた。
export const origin=[-340.44,-123.63],axis=[-.29599941745891967,.95518812014387]
export const floorY=.036
export const roomR=5.49
export const toLocal=(x,z)=>{
  const X=x-origin[0],Z=z-origin[1]
  return [X*axis[1]-Z*axis[0],X*axis[0]+Z*axis[1]]
}
export const toWorld=(u,v)=>[origin[0]+axis[1]*u+axis[0]*v,origin[1]-axis[0]*u+axis[1]*v]
// 西の弧は北端から南端まで。T0は真北からの角。壁の模様はこの弧長[m]で割り付ける。
export const westStart=33.8*Math.PI/180,westEnd=145.7*Math.PI/180
export const westAt=(s,r=roomR)=>{const t=westStart+s/roomR;return [-r*Math.sin(t),-r*Math.cos(t)]}
// 四つの袖。北東だけは管を付けた平らな壁へ折れ、先端が通路へ張り出す。
export const nw={arc:[-3.05,-4.56],inner:[-2.57,-3.73],tip:[-1.79,-4.18],out:[-2.93,-6.62]}
export const sw={arc:[-3.09,4.54],inner:[-2.31,3.33],tip:[-1.72,3.72],out:[-2.90,6.62]}
export const se={arc:[3.12,4.52],inner:[2.25,3.33],tip:[1.58,3.72],out:[2.83,6.62]}
export const ne={nose:[.9,-3.42],fold:[1.775,-3.667],corner:[4.63,-3.15],back:[1.02,-3.98],knee:[1.78,-4.66],out:[2.98,-6.62]}
// 北口の内側に置かれた三脚の送風機
export const fan=[1.40,-4.92]
// 展示と設備の足元。[中心u, 中心v, 半径] と、太さを持つ線分 [u1,v1,u2,v2,半径]。
export const standing=[.05,-.05]
const rounds=[
  [standing[0],standing[1],.62],
  [3.17,-2.96,.43],
  [2.16,-3.30,.30],
  [.61,-.81,.30],
  [fan[0],fan[1],.47],
  [-1.38,3.92,.25]
]
const strips=[
  [-.19,-1.58,-1.46,3.32,.52],
  [-.45,-.90,-2.08,2.18,.52],
  [-.60,-.60,-2.66,1.96,.50],
  [1.35,-3.78,1.62,-4.12,.34],
  [-3.22,2.93,-4.04,4.22,.2]
]
const shell=[
  // 通路の側壁と袖
  [nw.inner,nw.arc],[nw.inner,nw.tip],[nw.tip,nw.out],
  [sw.inner,sw.arc],[sw.inner,sw.tip],[sw.tip,sw.out],
  [se.inner,se.arc],[se.inner,se.tip],[se.tip,se.out],
  [ne.nose,ne.fold],[ne.nose,ne.back],[ne.fold,ne.corner],[ne.back,ne.knee],[ne.knee,ne.out]
].map(([a,b])=>[a[0],a[1],b[0],b[1],.24])
// 西壁沿いの作品と筐体の前面まで。弧長の範囲ごとに壁からの奥行を持つ。
export const cabinets=[
  {s:.95,w:1.06,d:.60,kind:'push'},
  {s:2.25,w:.72,d:.88,kind:'liminal'},
  {s:3.75,w:1.04,d:.54,kind:'steps'},
  {s:5.05,w:.70,d:.88,kind:'interstice'},
  {s:6.15,w:.70,d:.88,kind:'final'},
  {s:7.80,w:.88,d:.86,kind:'monitor'}
]
const segment=(u,v,[a,b,c,d,r])=>{
  const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)))
  return (u-a-t*x)**2+(v-b-t*y)**2<r*r
}
export const limit=6.62
// 開口の外側は既設の床へ渡す。通路の内側と展示室だけを専用に判定し、それ以外の壁内は通さない。
export function hallFloor(x,z,eye){
  if(x< -349||x> -332||z< -132||z> -115)return
  const [u,v]=toLocal(x,z)
  if(Math.abs(v)>limit||Math.abs(u)>8.2)return
  // 球体の上に張り出す手すりの踊り場は既設の丘の側で判定する。
  if(eye-1.67>1.2)return
  const r=Math.hypot(u,v),side=v<0?[nw,ne]:[sw,se]
  if(r>roomR-.24||Math.abs(v)>4.1){
    const p=side[0],q=side[1],at=(a,b)=>a[0]+(b[0]-a[0])*Math.max(0,(v-a[1])/(b[1]-a[1]))
    const l=at(p.tip,p.out),e=v>0?at(q.tip,q.out):v>ne.knee[1]?at(ne.back,ne.knee):at(ne.knee,ne.out)
    if(Math.abs(v)>4.1&&u>l+.24&&u<e-.24)return floorY
    if(r>roomR-.24||Math.abs(v)>4.6)return false
  }
  for(const s of shell)if(segment(u,v,s))return false
  if(u>1.7&&v< -3.667+(u-1.775)*.1811+.24)return false
  for(const [a,b,c]of rounds)if((u-a)**2+(v-b)**2<c*c)return false
  for(const s of strips)if(segment(u,v,s))return false
  if(u<0&&r>roomR-1.15){
    const s=(Math.atan2(-u,-v)-westStart)*roomR
    for(const c of cabinets)if(Math.abs(s-c.s)<c.w*.5+.14&&r>roomR-c.d-.22)return false
  }
  return floorY
}
