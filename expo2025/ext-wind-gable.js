// G棟の北西の妻壁に付く物。庇を吊る斜めの棒、黒い竪樋、高窓、換気フード、室外機、角の投光器、足元の水切り。
// 協会の360度実写 302-1 と 323-1 から。角の高さ5.0m、奥の端q17.17を基準に立ち位置を解き、横の誤差は0.3m、高さは0.2m前後。
// 室外機と換気フードの奥行き、中の羽の数は見えないため近似。奥の端の棒と樋は、手前の間隔をそのまま続けた。
import {toWorld} from './b26-wind-g-plan.js'
const WALL=-17.76
const at=(q,y,out)=>{const [x,z]=toWorld(WALL-out,q);return [x,y,z]}
export function windGable(put){
 // 妻壁に沿う直方体。l<r は q、d<e は壁からの出。
 const box=(c,l,r,b,t,d,e,slope=0)=>{
  const f=(p,k=1)=>put(p,c.map(v=>v*k)),T=t-slope
  f([at(l,b,e),at(l,T,e),at(r,T,e),at(r,b,e)])
  f([at(l,b,d),at(l,t,d),at(l,T,e),at(l,b,e)],.92);f([at(r,b,e),at(r,T,e),at(r,t,d),at(r,b,d)],.92)
  f([at(l,T,e),at(l,t,d),at(r,t,d),at(r,T,e)]);f([at(l,b,d),at(l,b,e),at(r,b,e),at(r,b,d)],.6)
 }
 // 二点を結ぶ八角の棒。
 const rod=(c,a,b,r)=>{
  const D=b.map((v,i)=>v-a[i]),l=Math.hypot(...D);D.forEach((_,i)=>D[i]/=l)
  const X=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  let s=X(D,Math.abs(D[1])>.95?[1,0,0]:[0,1,0]);const n=Math.hypot(...s);s=s.map(v=>v/n);const w=X(D,s)
  const o=(p,i)=>{const h=i*Math.PI/4;return p.map((v,k)=>v+r*(Math.cos(h)*s[k]+Math.sin(h)*w[k]))}
  for(let i=0;i<8;i++)put([o(a,i),o(b,i),o(b,i+1),o(a,i+1)].reverse(),c.map(v=>v*(.9+.1*Math.cos(i*Math.PI/4))))
 }
 const black=[.12,.12,.125],white=[.72,.72,.725],pane=[.70,.70,.69],sash=[.66,.65,.64],steel=[.42,.42,.43]
 // 吊り棒。上は壁の高さ4.33m、下は庇の先。
 for(let q=.99;q<16.8;q+=1.345){
  rod(black,at(q,4.33,.03),at(q,3.17,2.86),.028);box(black,q-.07,q+.07,4.25,4.41,0,.05);box(black,q-.05,q+.05,3.15,3.20,2.78,2.92)
 }
 rod(black,at(.05,4.33,.02),at(-2.82,3.17,2.84),.028)
 // 竪樋。足元で手前へ曲がる。
 for(const q of [2.66,4.94,6.79,9.2,12.54,15.36]){
  rod(black,at(q,3,.09),at(q,.16,.09),.045);rod(black,at(q,.17,.08),at(q,.09,.2),.045)
  for(const y of [.7,1.7,2.7])box(black,q-.065,q+.065,y,y+.035,0,.13)
 }
 for(const [l,r]of [[6.95,8.15],[10.45,11.95]]){
  box(pane,l,r,1.92,2.65,0,.02)
  for(const y of [1.92,2.60])box(sash,l,r,y,y+.05,.02,.06)
  for(const q of [l,(l+r)/2-.025,r-.05])box(sash,q,q+.05,1.97,2.60,.02,.06)
 }
 box([.70,.72,.73],13.6,15.2,2.08,2.72,0,.8,.22)
 // 室外機。前面に二段の丸い吹き出し口。
 box(white,8.5,9.45,.09,1.35,.16,.53);for(const q of [8.56,9.31])box(steel,q,q+.08,0,.09,.12,.57)
 for(const y of [.42,1.0]){
  const c=at(8.9,y,.535),ring=i=>at(8.9+.25*Math.cos(i*Math.PI/8),y+.25*Math.sin(i*Math.PI/8),.535)
  for(let i=0;i<16;i++)put([c,ring(i+1),ring(i)],[.2,.2,.205])
  for(const r of [.09,.17,.25])for(let i=0;i<16;i++){const p=(k,g)=>at(8.9+g*Math.cos(k*Math.PI/8),y+g*Math.sin(k*Math.PI/8),.55);put([p(i,r-.012),p(i+1,r-.012),p(i+1,r),p(i,r)].reverse(),[.6,.6,.605])}
 }
 // 角の上の白い投光器と、角の近くの小さな黒い器具。
 box(white,-.04,.16,4.25,4.45,.02,.62);box(black,.44,.60,2.05,2.19,0,.22)
 box([.3,.3,.305],.02,17.15,0,.07,0,.025)
}
