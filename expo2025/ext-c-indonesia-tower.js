// インドネシア館〔Indonesia〕の舳先の両脇。羽根板の一番前の2枚は門形で、その内側に茶色みのガラスが入り、奥に鋼の骨組みが見える。元の3Dはどちらも無く、素通しだった。
// 撮った人の違う来場者の写真4枚（2025年5月17日 曇り、6月20日 晴れ、8月31日 晴れ、9月30日 朝）で確かめた。羽根板の角の座標は元の形の頂点から読んだ。
import {part} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
import {at} from './ext-c-indonesia-yard.js'
// [u, 高さ, d]。u は入口から右、d は前。leg＝外の脚の内側、beam＝上の梁の下、post＝内の脚の下端、roof＝2階の屋根に当たる点、base＝脚の足元、wall＝2階の壁の際。
export const towers=[
 {leg:[-3.93,8.36,59.2],beam:[[-1.93,12.42,60.15],[-1.2,12.55,59.72]],post:[-1.32,10.3,58.05],roof:[-2.7,8.36,57.45],foot:[[-5.5,4.74,58.15],[-5.28,3.2,57.1]],wall:[[-4.35,3.9,57.1],[-4.05,8.3,57.4]],back:[-.42,-.86],bars:[8.95,9.3,10.55,10.9,12.05]},
 {leg:[5.08,8.36,52.72],beam:[[1.97,16.84,54.28],[1.06,16.92,54.04]],post:[1.62,10.2,51.5],roof:[2.6,8.36,51.1],foot:[[5.58,6.86,52.42],[5.84,3.36,51.3]],wall:[[4.75,3.9,51.5],[4.45,8.3,52.5]],back:[.5,-.86],bars:[9.2,10.6,10.95,12.7,13.05,14.9,15.25,16.4]}
]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// 高さ y での、外の脚の点と内の脚（下は屋根まで）の点。
export const span=(t,y)=>{const f=(a,b)=>mix(a,b,(y-a[1])/(b[1]-a[1]));return [f(t.leg,t.beam[0]),y>t.post[1]?f(t.post,t.beam[1]):f(t.roof,t.post)]}
export function indonesiaTower(scene,light,ground){
 const kit=workbench(scene,light,'インドネシア館の舳先のガラス',...at(0,55),16,ground)
 const w=([u,y,d],b=[0,0],k=0)=>{const [x,z]=at(u+b[0]*k,d+b[1]*k);return [x,y,z]}
 for(const t of towers){
  for(const loop of [[t.leg,...t.beam,t.post,t.roof],[t.leg,t.wall[1],t.wall[0],t.foot[1],t.foot[0]]]){
   const p=loop.map(v=>w(v)),F=[];for(let i=1;i<p.length-1;i++)F.push(0,i,i+1)
   // 表と裏を別の面にして、どちらから見ても同じ濃さにする。
   kit.surface(p,F,0x9c8468,'色ガラス');kit.surface(p,F.toReversed(),0x9c8468,'色ガラス')
  }
  // 骨組み。ガラスのすぐ奥と、もう1列奥。横の材と筋かいを、奥行きの材でつなぐ。
  const rows=[.45,1.35].map(k=>t.bars.map(y=>span(t,y).map(v=>w(v,t.back,k))))
  for(const R of rows)R.forEach(([a,b],i)=>{kit.pipe(a,b,.038,0xb5b6b0,'普通',8);if(i&&t.bars[i]-t.bars[i-1]>.6){const [c,d]=R[i-1];kit.pipe(c,b,.024,0xb5b6b0,'普通',6);kit.pipe(d,a,.024,0xb5b6b0,'普通',6)}})
  rows[0].forEach((q,i)=>q.forEach((a,j)=>kit.pipe(a,rows[1][i][j],.03,0xb5b6b0,'普通',6)))
 }
 const item=kit.end()
 item.group.traverse(m=>{if(m.name!=='色ガラス')return
  part(m.material,'色ガラス');m.material.transparent=true;m.castShadow=false})
 return item
}
