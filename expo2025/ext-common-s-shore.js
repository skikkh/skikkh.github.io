// 南の車道の柵の外（X213〜337）、コンクリートの斜面へ垂れる草（S60）。輪郭は区域Hが空中写真から取った `ext-h-shore-tufts.js`。
// 丈は近い写真が無いので近似（0.3〜0.6m）。空中写真に影がほとんど出ない程度の低い草の束にした。色は会場共通の手本のまま。
import {plantBeds} from './ext-common-s-bed.js'
import {depth} from './ext-common-s-nomo-foot.js'
import {tufts,eastTufts} from './ext-h-shore-tufts.js'
export const patches=[...tufts.map(L=>[L,.112]),...eastTufts.map(L=>[L,.02])]
export function shoreRows(){
  let s=60037;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,out=[]
  for(const [L,y] of patches){
    const X=L.map(p=>p[0]),Z=L.map(p=>p[1]),x1=Math.max(...X),z1=Math.max(...Z),step=.44,near=out.length
    let best=null
    for(let x=Math.min(...X);x<x1;x+=step)for(let z=Math.min(...Z);z<z1;z+=step){
      const u=x+step*r(),v=z+step*r(),d=depth(L,u,v),a=r(),h=(.32+.26*a)*Math.min(1,.7+.6*Math.max(0,d)),row=[u,y-.02,v,.24+.12*r(),h,r()*6.283,.84+.22*r(),.95+.1*r()]
      if(!best||d>best[0])best=[d,row]
      if(d>.05)out.push(row)
    }
    if(out.length===near&&best[0]>0)out.push(best[1])
  }
  return out
}
export function shoreGrass(scene,material,skyView,mobile){
  let show=null
  return p=>{
    if(!show){
      if(p.y>60||p.x<150||p.x>400||p.z<215||p.z>400)return
      // 帯が長いので、X方向に30mずつ分けて、離れた組は描かない。
      const parts=new Map();for(const q of shoreRows()){const k=Math.floor(q[0]/30);if(!parts.has(k))parts.set(k,[]);parts.get(k).push(q)}
      show=plantBeds(scene,material,skyView,[...parts].map(([k,rows])=>({name:'南の車道の岸の草 '+k,kind:'sheaf',rows})),mobile,mobile?35:70)
    }
    show(p)
  }
}
