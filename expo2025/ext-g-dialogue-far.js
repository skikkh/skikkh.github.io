// いのちのあかし（66-2）を離れて見る軽い形。写真の上に、近景と同じ下見板、漆喰、瓦、打ち放しの色と割り付けを張る。
import {reskin,skin} from './ext-common-u-skin.js'
const pale=[.394,.388,.38],dark=[.255,.25,.24],slate=[.58,.62,.635],ash=[.58,.58,.56],conc=[.465,.48,.462],soffit=[.335,.305,.305]
const ridge=-.31 // 南北の棟の棟線の向き
export function dialogueFar(meshes,light){
 let k=0
 for(const m of meshes){
  if(!/^2-/.test(m.userData.label||'')||!m.geometry.attributes.uv)continue
  reskin(m,light,'いのちのあかしの遠景'+(k++),({n,c,venue})=>{
   if(venue!==83)return null
   const mid=c[2]>-23&&c[2]<5&&Math.abs(n[0])>.2&&Math.abs(n[2])<.5
   if(n[1]>.9&&c[1]<7)return {kind:skin.paint,color:conc}
   if(n[1]>.3)return {kind:skin.brick,color:c[2]<5.5?ash:slate,a:.265,b:.235,c:.022,frame:{type:'plan',angle:c[2]<5.5?ridge+Math.PI/2:ridge}}
   if(n[1]<-.3)return {kind:skin.paint,color:soffit}
   const board={kind:skin.brick,color:n[2]>.6?pale:dark,a:3.6,b:.15,c:.012}
   return c[2]<5.5?{kind:skin.concrete,color:conc,a:1.8,b:.9,cut:[4.3,board]}:board
  })
 }
}
