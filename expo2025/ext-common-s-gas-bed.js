// ガスパビリオンの前の植え込みの低木（S48）。位置と丈は区域CのC25が公式VR 523・525・667の交点で決めた値のまま、株の形だけを会場共通の低木（S03）に替える。
// 行は [館の座標u始, u終, v, 丈, 広がり]。1株ずつの並びは近似、種類は未確認。色は会場共通のまま。
import {plantBeds} from './ext-common-s-bed.js'
export const shrubs=[[-5.9,-5.1,26.7,1,.4],[-2.7,-1.7,28.8,1,.42],[.2,1.4,28.9,.98,.42],[1.8,3.2,28.85,.95,.42],[-1,-.4,29.3,.42,.25],[3,3.5,29.7,.4,.24],[5.6,6.2,30.12,.45,.26],[7.7,8.3,30.32,.42,.26],[8.4,9.6,28.5,1.58,.46],[11.9,12.5,30.4,.5,.3],[12.3,14,29.2,1.35,.5]]
export const place=(u,v)=>[-125.763+.90649*u+.42223*v,-347.265-.42223*u+.90649*v]
export function gasRows(ground){
  let s=48017;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,rows=[]
  for(const [a,b,v,h,w] of shrubs){
    // 横に長い茂みは、真ん中が高く端が低い山にする。
    const n=Math.max(3,Math.round((b-a+w)*w*22)),mid=(a+b)/2,half=(b-a)/2+w*.45
    for(let i=0;i<n;i++){
      const e=2*(i+.5)/n-1,q=(r()-.5)*w*1.1,u=mid+e*half,V=v+q,[x,z]=place(u,V),tall=h*(1-.42*Math.abs(e)**2.2)*(1-.3*Math.abs(q)/w)*(.84+.22*r())
      rows.push([x,ground(x,z)+.05,z,Math.min(.46,.17+.24*tall)*(.88+.26*r()),tall,r()*6.283,.96+.2*r(),.96+.08*r()])
    }
  }
  return rows
}
export function gasBeds(scene,material,skyView,ground,mobile){
  let beds=null;const [X,Z]=place(4,29)
  return p=>{
    if(!beds){if(p.y>60||Math.hypot(p.x-X,p.z-Z)>130)return;beds=plantBeds(scene,material,skyView,[{name:'ガスパビリオンの前の低木',kind:'shrub',rows:gasRows(ground)}],mobile,mobile?60:120)}
    beds(p)
  }
}
