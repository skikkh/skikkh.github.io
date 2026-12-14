import {ornament} from './ornament.js'
import {V} from './join.js'

// 葉の幅、傾きと向き、先端の反り返し。根元と枝分かれを同じ座標で組む。
export function thicket(S,title='縁取りの植栽',seed=2025){
  const O=ornament(S,title,S.light.material(5,null,[1,1,1],true))
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function leaf(p,t,l,w,angle,bend,color){
    const u=Math.cos(t),v=Math.sin(t)
    const du=u*Math.cos(angle),dv=v*Math.cos(angle),dy=Math.sin(angle)
    const base=.61+rand()*.219
    O.grid(2,2,(x,s)=>{
      const n=(2*x-1),span=n*w*(s===.5?1:.014)
      return [p.x+du*s*l-v*span,p.y+(dy-bend*s)*s*l-.18*Math.abs(span),p.z+dv*s*l+u*span]
    },(x,s)=>color.map(c=>c*(base+s*.305+(x===.5?.042:0))))
  }
  function cluster(x,y,z,w,h,palette,n=12){
    const count=Math.max(4,n|0)
    for(let j=0;j<count;j++){
      const a=j*2.39996+rand()*.82,l=Math.sqrt(rand()),height=h*(.693+.42*rand())*(1.-.461*l*l)
      const f=k=>V(x+Math.cos(a)*w*l*k,y+k*height,z+Math.sin(a)*w*l*k)
      const p=f(.183),e=f(1)
      S.pipe.bar(p,e,.008+.006*rand(),0x573622)
      S.pipe.bar(V(x,y,z),p,.015,0x473122)
      for(let k=0;k<9;k++){
        const pos=f(.381+.075*k)
        const theta=a+2.404*k+.468*rand()
        const c=O.color(palette[Math.floor(rand()*palette.length)])
        leaf(pos,theta,.081+rand()*.115,.026+rand()*.036,.051+rand()*.86,.082+.336*rand(),c)
      }
    }
  }
  return {leaf,cluster,end:O.end}
}
