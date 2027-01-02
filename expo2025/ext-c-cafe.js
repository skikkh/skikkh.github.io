// オーストラリア館〔Australia〕のカフェの屋根。黒い梁の間に、茶灰色の日よけの板が梁の間ごとに1列ずつ、手前の4列は2枚に分かれて載る。
// もとは白いガラスのままだった。板は2025年7月16日、8月31日、10月6日の資料3種類で確かめ、梁の位置は測量の点と重ねた。
// 座標: u は館の奥（南）へ、v は舞台の側へ。中心と向きは元の梁の形から。
import {part} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
export const O=[-104.72,-263.94],A=[.4219,.9066],B=[-.9066,.4219]
export const at=(u,v)=>[O[0]+A[0]*u+B[0]*v,O[1]+A[1]*u+B[1]*v]
// 梁ごとの [手前の端u, 手前の端v, 舞台側の端u, 舞台側の端v]。元の形の梁の中心。
export const beams=[[-8.15,-2.16,-8.42,2.34],[-6.42,-2.06,-6.60,2.36],[-4.60,-1.98,-4.80,2.42],[-2.62,-1.86,-2.80,2.48],[-.60,-1.76,-.84,2.54],[1.20,-1.66,1.00,2.56],[3.00,-1.56,2.84,2.56],[5.30,-1.46,5.10,1.84],[7.20,-1.36,7.02,1.24],[9.28,-1.26,9.26,.44]]
export const roof={low:3.046,high:3.071,gap:.045,split:.546,halves:4,color:0x7f7874}
// 投光器3台（australia-retail.js）が立つ棒の両端。
export const lamps={bar:[[-2.45,1.02],[-.12,1.02]]}
// 板の四隅。梁の芯から gap ずつ控え、分かれ目は幅2.4cm空ける。
export function boards(){
 const out=[]
 for(let i=0;i<beams.length-1;i++){
  const p=beams[i],q=beams[i+1],cut=i<roof.halves?[[0,roof.split],[roof.split,1]]:[[0,1]]
  // 端の列は先が細くなるので、控えは両端を結ぶ線の上で取る。
  const on=(b,t)=>[b[0]+(b[2]-b[0])*t,b[1]+(b[3]-b[1])*t],edge=(b,c,t)=>{const m=on(b,t),n=on(c,t),k=roof.gap/Math.hypot(n[0]-m[0],n[1]-m[1]);return [m[0]+(n[0]-m[0])*k,m[1]+(n[1]-m[1])*k]}
  for(const [a,b] of cut){const e=a?.0026:0,f=b<1?.0026:0;out.push([edge(p,q,a+e),edge(p,q,b-f),edge(q,p,b-f),edge(q,p,a+e)])}
 }
 return out
}
export function cafeBoards(scene,light,ground){
 const kit=workbench(scene,light,'オーストラリア館のカフェの屋根の板',O[0],O[1],11,ground),black=0x24272a,steel=0xa7adb0
 for(const q of boards())kit.slab(q.map(([u,v])=>at(u,v)),roof.low,roof.high,roof.color,'素地')
 // 北の端の梁と木の格子の間は、配管と箱の入った暗いすき間。白いガラスが残らないよう、暗い底を重ねる。
 kit.slab([[-8.66,-2.20],[-8.20,-2.12],[-8.44,2.28],[-8.66,2.28]].map(([u,v])=>at(u,v)),2.70,2.72,black,'普通')
 const P=(u,v,y)=>{const [x,z]=at(u,v);return [x,y,z]},[a,b]=lamps.bar,top=roof.high
 kit.pipe(P(...a,top+.055),P(...b,top+.055),.024,steel)
 for(const t of [.04,.35,.65,.96]){const u=a[0]+(b[0]-a[0])*t;kit.pipe(P(u,a[1]-.12,top+.02),P(u,a[1]+.12,top+.02),.019,black)}
 // 北の端の梁の上の小さな投光器と、つなぎの箱。
 const [x,z]=at(-8.3,1.35);kit.box(x,3.10,z,.16,.12,.16,Math.atan2(A[1],A[0]),black)
 kit.pipe(P(-8.3,1.35,3.14),P(-8.3,1.35,3.26),.018,black)
 kit.pipe(P(-8.42,1.28,3.20),P(-8.18,1.44,3.38),.075,black,'普通',14)
 const item=kit.end()
 for(const m of item.group.children)if(m.name==='素地')part(m.material,'素地')
 return item
}
