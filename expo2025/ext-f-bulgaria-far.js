// ブルガリア館の前庭の、離れて見る形。近い形の前庭（bulgaria-interior.js）が読まれるまでの間だけ、同じ範囲と同じ高さに出す。
// 寸法、高さ、点字の帯の位置は bulgaria-interior.js と exhibit-route.js の値をそのまま使う。
import * as T from './lib/three.module.min.js'
import {bulgariaPose,forecourt} from './exhibit-route.js'
export function bulgariaFarCourt(lo,light,scene){
 const [ox,oz,a,b]=bulgariaPose,P=[],N=[],U=[],C=[],J=[]
 // u は間口、d は建物から外への距離。
 const at=(u,d,y)=>[ox+b*d+a*u,forecourt(u,-d)+y,oz+a*d-b*u]
 const patch=(u0,u1,d0,d1,y,c)=>{const i=P.length/3
  for(const [u,d]of[[u0,d0],[u1,d0],[u1,d1],[u0,d1]]){P.push(...at(u,d,y));N.push(0,1,0);U.push(.3,.3);C.push(...c)}
  J.push(i,i+2,i+1,i,i+3,i+2)}
 const rows=[0,.51,1.42,3.5,5.4,9.22,15.32],white=[.70,.705,.70],gravel=[.31,.315,.325],yellow=[.62,.40,.10]
 for(let i=1;i<rows.length;i++)for(const [l,r]of[[-6.35,-3.56],[-3.56,.14],[.14,3.56],[3.56,6.93]])patch(l,r,rows[i-1],rows[i],0,rows[i]<1.5&&(r<=.14||l>=3.56)?gravel:white)
 for(let i=2;i<rows.length;i++)patch(1.703,2.016,Math.max(.84,rows[i-1]),rows[i],.006,yellow)
 patch(.55,3.13,.51,.84,.007,yellow)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name='ブルガリア館の前庭の離れて見る形';m.userData.group=77
 m.receiveShadow=true;lo.push(m);scene.add(m)
}
