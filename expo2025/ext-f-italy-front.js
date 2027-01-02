// イタリア館の正面、待ち列の上のベージュの角傘。黒い支柱1本に布2枚が付く片持ちの型が、館と平行に2列、計8本16枚。
// 位置は来場者の写真1枚（Wikimedia Commons「イタリアパビリオン2025.jpg」、2025-06-21 11:58、リングの上から）の立ち位置を、館の柱9本と軒の線から解いて読んだ（誤差は横約0.3m、奥行き約0.6m）。
// 型は協会の360度実写 565（会期の終わり、奥の列だけ）と、2025-07-16、2025-09-01 の来場者の写真でも確かめた。以前の八角の中央柱の傘は会期の初めの点群によるもので、形が違う。
// 形と材質は会場共通の片持ち傘（ext-common-p-parasol.js の leaf と post）。布は幅約3.1m、奥行き約3.9m。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {parasols,leafReach} from './ext-common-p-parasol.js'
const C=-.2847362,S=.9586059,turn=Math.atan2(S,C),wide=1.13,deep=1.42,X0=-284.8,Z0=-67.1
// u は館の正面に沿って右、d は館から広場へ
const at=(u,d)=>[-244.877+C*u-S*d,-55.3731+S*u+C*d]
export const italyShades=[[-7.32,38.7],[-2.48,38.7],[2.49,38.7],[7.15,38.7],[-9.17,43],[-2.94,43],[2.79,43],[8.07,43]]
export const italyShadeBlocks=italyShades.map(([u,d])=>({points:[[-.57,-.57],[.57,-.57],[.57,.57],[-.57,.57],[-.57,-.57]].map(([a,b])=>at(u+a,d+b)),h:.24}))
export function italyFront(scene,light,ground){
 const set=workbench(scene,light,'イタリア館の正面の角傘',X0,Z0,16,ground).end()
 // 遠くの傘をまとめて描く束は布が白だけなので、そこへは入れずに自分で描く。式は共通の傘と同じ物になる。
 const own=Object.create(light),posts=[],leaves=[]
 italyShades.forEach(([u,d],n)=>{
  const [x,z]=at(u,d);posts.push([x-X0,ground(x,z),z-Z0,turn,1,1.04])
  for(const side of[1,-1]){
   const [p,q]=at(u+side*leafReach*wide,d+leafReach*deep)
   // 布の(-,-)の隅が支柱へ向く。逆側は90度回すので、幅と奥行きの倍率も入れ替わる。
   leaves.push([p-X0,ground(p,q),q-Z0,turn+(side>0?0:Math.PI/2),side>0?wide:deep,side>0?deep:wide,side>0?1.02:1.055+.01*(n%2)])
  }
 })
 parasols(set.group,own,'post',posts,'イタリア館の正面の傘・支柱と重し')
 const m=parasols(set.group,own,'leaf',leaves.map(v=>v.slice(0,4)),'イタリア館の正面の傘・布と骨'),o=new T.Object3D(),tint=new T.Color(.89,.845,.79)
 leaves.forEach(([x,y,z,a,sx,sz,h],i)=>{o.position.set(x,y,z);o.rotation.y=-a;o.scale.set(sx,h,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,tint)})
 m.computeBoundingSphere()
 return set
}
