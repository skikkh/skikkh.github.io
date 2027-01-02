// ブルーオーシャン・ドーム（34-1）の西の付属棟。元はぼやけた写真を引き伸ばしたガラスのような面だった。
// 協会の360度実写 961番（南西から見る）では、西の壁はつやの無い青みの灰色の平らな板、上端に淡い灰色の樋、
// 中ほどの屋根は波板の軒先、南の13mは樋の上に暗い灰緑の見切り。奥の設備は淡い灰色の目隠しの板で囲む。
// 壁の印刷（作品の年表と印）は、本人の指示と権利の関係で描かない。板の継ぎ目は写真で読めないので入れない。
import {part,registerPart} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
const WALL=0x95a0a3,GUTTER=0xb5c0cd,BAND=0x4a5752,SHEET=0xa3aebb,SCREEN=0xafb8c6,DARK=0x3b4246
// 半つやの塗装。雨筋はごく淡い。
registerPart('塗り板',`
      base*=(.965+.05*sampleGrit.r)*(1.-.05*smoothstep(.42,.7,texture2D(grain,vec2((P.x+P.z)*.21,P.y*.023)).g));gloss=.09;`)
export function domeWing(scene,light,ground){
 const kit=workbench(scene,light,'ブルーオーシャン・ドームの西の付属棟',-296,-225,150,ground)
 // 西の面。z は北（負）から南へ。x はわずかに傾く。
 // 元の測量の面は Z-229.4 で0.38m食い違う（北側が引っ込む）。二つの直線で合わせる。
 const STEP=-229.4,X=z=>z<=STEP?-297.44-(z+244.9)*.0071:-297.93-(z-STEP)*.00816
 const run=(z1,z2,b,t,o,d,c,k)=>kit.strip([X(z1)-o,z1],[X(z2)-o,z2],b,t,d,c,k)
 const west=(z1,z2,...v)=>{if(z1<STEP&&z2>STEP+.01){run(z1,STEP,...v);run(STEP+.001,z2,...v)}else run(z1,z2,...v)}
 west(-244.95,-204.95,.04,3.20,.05,.12,WALL,'塗り板')
 west(-244.95,-204.95,-.02,.06,.07,.14,DARK)
 // 樋と、樋を受ける金物。南・中・北で高さが少し違う。
 for(const [a,b,y]of [[-218.4,-204.9,3.20],[-228.3,-218.4,3.20],[-245,-228.3,3.14]]){
  west(a,b,y,y+.17,.15,.17,GUTTER);west(a,b,y+.012,y+.06,.243,.012,0xd0d6d8)
  for(let z=a+.6;z<b;z+=1.8)west(z-.02,z+.02,y-.12,y,.12,.03,0x7c868c)
 }
 west(-218.4,-204.9,3.37,3.68,.04,.10,BAND)
 // 波板の軒先。山の間隔0.47m（写真の山の数から）。
 for(let z=-228.05;z<-218.5;z+=.47)west(z-.11,z+.11,3.36,3.46,.20,.42,SHEET)
 west(-228.3,-218.4,3.345,3.375,.19,.44,SHEET)
 // 縦樋。
 for(const z of [-218.4,-228.3,-244.6]){const x=X(z)-.17;kit.pipe([x,.05,z],[x,3.18,z],.045,0x8b959b,'普通',12);for(const y of [.8,2.1])west(z-.07,z+.07,y,y+.03,.12,.12,0x6f7a80)}
 // 南の端。
 kit.strip([-298.2,-204.85],[-292.95,-204.85],.04,3.62,.12,WALL,'塗り板')
 // 屋上の設備を囲む板。
 const box=[[-292.5,-229.3],[-292.5,-239.5],[-295.2,-245.0],[-297.6,-245.0],[-297.6,-229.3]]
 box.forEach((p,i)=>{
  // 南の面は縦の細い格子（2025年8月31日の来場者の写真で118本）、東の面は継ぎ目だけの平らな細目の板。
  if(i===4){
   for(let j=0;j<=118;j++)kit.box(p[0]+(box[0][0]-p[0])*j/118,5.08,p[1],.022,2.88,.05,0,SCREEN)
   for(const y of [3.72,5.1,6.46])kit.box((p[0]+box[0][0])/2,y,p[1]-.05,5.1,.05,.04,0,SCREEN)
   return
  }
  const q=box[(i+1)%box.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/1.9)),at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  kit.strip(p,q,3.64,6.52,.10,SCREEN,'塗り板')
  if(i===0){for(let j=1;j<n;j++){const o=at(j/n);kit.box(o[0]+.055,5.08,o[1],.01,2.86,.018,0,0x99a2a6)}return}
  for(let j=0;j<=n;j++){const o=at(j/n);kit.box(o[0],5.2,o[1],.07,2.66,.16,-Math.atan2(q[1]-p[1],q[0]-p[0]),0x99a2a6)}
  for(const y of [3.66,5.2,6.48])kit.strip(p,q,y,y+.06,.17,0x99a2a6)
 })
 const item=kit.end()
 for(const m of item.group.children)if(m.name==='塗り板'){
  part(m.material,'塗り板')
 }
 return item
}
