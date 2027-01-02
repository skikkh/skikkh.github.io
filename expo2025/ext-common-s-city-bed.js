// 未来の都市の角の植え床（S47）。平らな緑の円だった所を、低い芝の築山、縁の低木、株立ちの木にする。
// 根拠: 輪郭は大阪市の2025年の空中写真。木と低木の並びは公式VR 265（南西から）と266（南から）の方位の交点。奥の細い木の距離、株1つずつの並び、枝の数、樹種は近似。
// 色は新しく決めていない。芝・低木・草・玉石・木は会場共通の手本のまま。
import {pebbleEdge} from './ext-f-pebbles.js'
import {plant} from './measured-canopy.js'
import {plantBeds} from './ext-common-s-bed.js'
import {within} from './ext-common-s-lawn-isle.js'
import {clump,whip} from './ext-common-s-clump.js'
const N=40
export const rim=[[-660.07,-591.87],[-659.03,-592.29],[-658.06,-592.71],[-657.08,-593.33],[-656.11,-593.54],[-655.14,-593.12],[-653.89,-593.26],[-653.19,-592.64],[-653.4,-592],[-654.17,-591.25],[-654.79,-590.14],[-655.28,-588.89],[-655.97,-587.92],[-656.81,-587.22],[-657.22,-586.39],[-657.64,-585.42],[-658.89,-585],[-660.28,-584.93],[-661.11,-585.28],[-661.32,-586.67],[-661.25,-588.61],[-660.97,-590.28],[-660.56,-591.25]]
// 輪郭までの距離
export const inset=(x,z)=>{let d=99;for(let i=0,j=rim.length-1;i<rim.length;j=i++){const [a,b]=rim[j],u=rim[i][0]-a,v=rim[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t))}return d}
// 植え床の升。芝の丈は15〜27cm、築山は中ほどで約28cm。
export function cityPlot(cells,key){
  for(let v=-2968;v<-2924;v++)for(let u=-3307;u<-3264;u++){
    const x=u/5+.1,z=v/5+.1;if(!within(rim,x,z))continue
    const a=Math.floor(u/N),b=Math.floor(v/N),id=key(a,b);let t=cells.get(id)
    if(!t||t.shadowOnly){t={x:a*8,z:b*8,data:new Uint8Array(6400),contact:t?.contact??new Uint8Array(1600),interior:new Uint8Array(1600)};cells.set(id,t)}
    const i=u-a*N+N*(v-b*N),k=4*i;if(t.data[k]||t.data[k+2]||t.interior?.[i]===2)continue
    const d=inset(x,z),g=(Math.imul(u,73856093)^Math.imul(v,19349663))>>>0,f=.5+.25*Math.sin(x*1.9+z*.7)+.25*Math.sin(z*2.3-x*.6)
    t.data[k]=60<<2|3;t.data[k+1]=Math.round(15+12*f*(.55+.45*(g%97)/96));t.data[k+2]=Math.round(28*Math.min(1,d/1.9)**.8);t.data[k+3]=Math.min(20,Math.max(4,Math.round(100*d)))
    ;(t.interior??=new Uint8Array(1600))[i]=1
  }
}
// 名前、X, Z, 高さ
export const trees=[['未来の都市の角の株立ち',-659.9,-587.1,6.3],['未来の都市の角の細い木',-656.95,-591.2,4.6]]
export function cityTrees(scene,ground){
  const form=[(x,z,h)=>clump(771100,h,{stems:10,foot:.3,spread:1.75,bare:.4}),(x,z,h)=>whip(771101,h,{bare:.3,spread:.7})]
  trees.forEach(([name,x,z,h],i)=>{let tree;plant(scene,{x,y:ground(x,z)-.03,z,name,seed:771100+i,tree:()=>tree??=form[i](x,z,h),trim:null,dry:.12,warm:.15})})
}
// 丈のある株。[X, Z, 半径, 丈, 株の数, 種類]
export const clusters=[
 // 石の隣と、白い膜の側の縁
 [-660.7,-585.75,.34,.85,6,'shrub'],[-660.8,-588.3,.34,.6,6,'shrub'],[-660.5,-589.7,.34,.7,6,'shrub'],[-659.95,-590.95,.38,.8,7,'shrub'],[-658.7,-591.7,.4,.75,7,'shrub'],[-657.3,-592.5,.45,1,8,'shrub'],[-655.9,-592.8,.42,.95,8,'shrub'],[-654.3,-592.5,.42,.8,7,'shrub'],
 // 長椅子の側の縁
 [-654.95,-591.4,.42,.85,7,'shrub'],[-655.6,-590.1,.42,.7,7,'shrub'],[-656.1,-588.9,.4,.65,7,'shrub'],[-656.9,-588,.36,.5,5,'shrub'],
 // 中ほど
 [-658.4,-589.6,.45,.8,7,'shrub'],[-657.1,-590.2,.5,.95,8,'shrub'],[-658.5,-588,.5,.5,8,'grass'],[-659.6,-589.4,.5,.5,8,'grass'],[-656.6,-591.7,.5,.6,8,'grass'],[-659.3,-585.8,.4,.42,6,'grass'],[-658.3,-590.7,.4,.55,7,'grass'],[-655.1,-592.2,.35,.6,5,'grass']]
export function cityRows(ground){
  let s=47013;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,shrub=[],grass=[]
  for(const [x,z,w,h,n,kind] of clusters)for(let i=0;i<n;i++){
    const a=i*2.39996+r(),q=w*Math.sqrt((i+.4)/n),X=x+q*Math.cos(a),Z=z+q*Math.sin(a),tall=h*(.68+.36*r()),wide=kind==='shrub'?Math.min(.42,.2+.22*tall)*(.85+.3*r()):.24+.2*tall*r()
    ;(kind==='shrub'?shrub:grass).push([X,ground(X,Z)-.02,Z,wide,tall,r()*6.283,.86+.24*r(),.95+.12*r()])
  }
  return {shrub,grass}
}
export function cityBeds(scene,light,material,skyView,ground,mobile){
  pebbleEdge(scene,light,ground,[[...rim,rim[0]]],'未来の都市の角の植え床の玉石の縁',.34);let beds=null
  return p=>{
    if(!beds){
      if(p.y>60||Math.hypot(p.x+657,p.z+589)>130)return
      const {shrub,grass}=cityRows(ground)
      beds=plantBeds(scene,material,skyView,[{name:'未来の都市の角の低木',kind:'shrub',rows:shrub},{name:'未来の都市の角の草',kind:'grass',rows:grass}],mobile,mobile?60:120)
    }
    beds(p)
  }
}
